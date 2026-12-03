import React, { useMemo, useRef, useState } from 'react';
import type { CanvasObject, LayoutDocument } from '../builder/builderTypes';
import type { Machine, PhysicalElement, PhysicalElementType, Seat } from '../../types/mes';
import { MACHINES, SEATS, WORKERS } from '../../data/mockFactoryData';
import {
  GRID_PRESETS, MachineGridParams, OperatorSide, WalkwayAxis, assignMachineToCells, cellAt, childType, clearCells,
  createMachineGridObject, gridChildren, gridParams, moveCell, projectMachineGrid, rotateCells, updateGridStructure,
} from '../../utils/machineGrid';
import { MACHINE_ELEMENT_LIBRARY, MACHINE_ELEMENT_TYPES, MACHINE_SHORT_NAME, AUX_MACHINE_TYPES } from '../../utils/machineTypes';
import { MachineGridFrame } from './MachineGridFrame';
import { MachineV2Object, MACHINE_LIBRARY_VARIANT } from './MachineV2';
import { MachineSeatNode } from '../MachineSeatNode';
import {MachineComponent} from '../MachineComponent';
import {operatorSide} from '../../utils/machineComponent';
import { machineDefaultSize } from '../builder/MachineGridProperties';

type Preview = { on: boolean; worker: boolean; bags: number };
const ORIGIN = 60;
const BAG_SAMPLE = SEATS.flatMap((s) => s.bags).slice(0, 12);

function emptyDoc(): LayoutDocument {
  const now = new Date().toISOString();
  const grid = createMachineGridObject({ id: 'pg-grid', x: ORIGIN, y: ORIGIN, zIndex: 1, displayName: 'Cụm máy preview' }, { rows: 2, cols: 4 });
  return { id: 'pg-machine-grid', name: 'Playground', version: 1, status: 'DRAFT', floorId: 'playground', buildingId: '', siteId: '', canvasWidth: 2000, canvasHeight: 2000,
    objects: [grid], wcMappings: [], history: [], createdAt: now, updatedAt: now };
}

/**
 * Interactive Playground for the Flexible Machine Grid V3.1. Uses the same engine as the
 * Builder (cells, layout, operations) and the same Machine V2.1 runtime component as the
 * Monitor. Preview runtime (ON/OFF, operator, Bags) is isolated mock data.
 */
export const MachineGridPlayground: React.FC = () => {
  const [doc, setDoc] = useState<LayoutDocument>(emptyDoc);
  const [sel, setSel] = useState<string[]>([]);
  const [mode, setMode] = useState<'EDIT' | 'MONITOR'>('EDIT');
  const [motion, setMotion] = useState(true);
  const [preview, setPreview] = useState<Record<string, Preview>>({});
  const [focus, setFocus] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [type, setType] = useState<PhysicalElementType>('HTJ_CNC');
  const canvasRef = useRef<HTMLDivElement>(null);
  const grid = doc.objects.find((o) => o.id === 'pg-grid')!;
  const p = gridParams(grid);
  const kids = gridChildren(doc.objects, grid.id);
  const byCell = new Map(kids.map((k) => [k.cellId, k]));

  const run = (fn: (d: LayoutDocument) => LayoutDocument) => { try { setDoc((d) => fn(d)); setMsg(null); } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); } };
  // updateGridStructure may throw: evaluate eagerly so the error is shown, not swallowed by setState.
  const apply = (fn: (d: LayoutDocument) => LayoutDocument) => { try { const next = fn(doc); setDoc(next); setMsg(null); } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); } };
  const structure = (patch: Partial<MachineGridParams>) => apply((d) => updateGridStructure(d, grid.id, patch, []));
  const place = (cellIds: string[], t: PhysicalElementType) => cellIds.length && apply((d) => assignMachineToCells(d, grid.id, cellIds, t, machineDefaultSize(t)));
  const setRotation = (deg: number) => apply((d) => projectMachineGrid({ ...d, objects: d.objects.map((o) => (o.id === grid.id ? { ...o, rotation: ((deg % 360) + 360) % 360 } : o)) }, grid.id));
  const cells = [...p.cells].sort((a, b) => a.r - b.r || a.c - b.c);

  const fillMock = () => {
    const types = MACHINE_ELEMENT_TYPES;
    let d = doc;
    p.cells.forEach((c, i) => { if (!byCell.has(c.id)) d = assignMachineToCells(d, grid.id, [c.id], types[i % types.length], machineDefaultSize(types[i % types.length])); });
    const next: Record<string, Preview> = {};
    gridChildren(d.objects, grid.id).forEach((k, i) => { next[k.id] = { on: i % 3 !== 2, worker: i % 4 !== 3, bags: i % 5 }; });
    setDoc(d); setPreview(next); setMsg(null);
  };

  // Bounding box of the rotated grid and its machines (canvas size).
  const bounds = useMemo(() => {
    const boxes = [grid, ...kids];
    const r = (grid.rotation * Math.PI) / 180, cx = grid.x + grid.w / 2, cy = grid.y + grid.h / 2;
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => ({ x: cx + (sx * grid.w / 2) * Math.cos(r) - (sy * grid.h / 2) * Math.sin(r), y: cy + (sx * grid.w / 2) * Math.sin(r) + (sy * grid.h / 2) * Math.cos(r) }));
    const xs = [...corners.map((c) => c.x), ...boxes.map((b) => b.x + b.w)], ys = [...corners.map((c) => c.y), ...boxes.map((b) => b.y + b.h)];
    return { w: Math.max(...xs) + ORIGIN, h: Math.max(...ys) + ORIGIN, minX: Math.min(...corners.map((c) => c.x), ...boxes.map((b) => b.x)), minY: Math.min(...corners.map((c) => c.y), ...boxes.map((b) => b.y)) };
  }, [grid, kids]);
  // Keep the rotated grid inside the canvas: shift everything by the negative overflow.
  const shift = { x: Math.max(0, 24 - bounds.minX), y: Math.max(0, 24 - bounds.minY) };

  const toCanvas = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left - shift.x, y: clientY - rect.top - shift.y };
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const pt = toCanvas(e.clientX, e.clientY), cell = cellAt(grid, doc.objects, pt.x, pt.y);
    if (!cell) return;
    const t = e.dataTransfer.getData('application/x-grid-machine') as PhysicalElementType;
    const from = e.dataTransfer.getData('application/x-grid-cell');
    if (t) place([cell.id], t);
    else if (from) apply((d) => moveCell(d, grid.id, from, cell.id));
    setSel([cell.id]);
  };

  const mockSeat = (k: CanvasObject, i: number): { seat: Seat; machine: Machine; worker?: (typeof WORKERS)[number] } => {
    const pv = preview[k.id] ?? { on: false, worker: false, bags: 0 };
    const base = SEATS[i % SEATS.length];
    const worker = pv.worker ? WORKERS[i % WORKERS.length] : undefined;
    const machine = { ...MACHINES[i % MACHINES.length], runtimeStatus: pv.on ? 'RUNNING' : 'IDLE' } as Machine;
    const seat = { ...base, id: `pg-seat-${k.id}`, code: `${MACHINE_SHORT_NAME[childType(k) as PhysicalElementType] ?? 'Máy'} ${i + 1}`, workerId: worker?.id ?? null, overlayWorkerId: null,
      machineId: machine.id, bags: BAG_SAMPLE.slice(0, pv.bags) } as Seat;
    return { seat, machine, worker };
  };

  const control = 'h-7 px-1.5 rounded border border-slate-200 bg-white text-xs w-full';
  const num = (label: string, value: number, set: (n: number) => void, min = 0, max = 400) => (
    <label className="flex flex-col gap-0.5 text-[11px] text-slate-600">{label}
      <input aria-label={label} type="number" min={min} max={max} value={Math.round(value)} className={control}
        onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= min && n <= max) set(n); }} />
    </label>
  );
  const focused = focus ? kids.find((k) => k.id === focus) : undefined;

  return (
    <section className="space-y-3" data-testid="machine-grid-playground">
      <div>
        <h2 className="text-sm font-display font-semibold text-slate-900">Flexible Machine Grid V3.1</h2>
        <p className="text-[11px] text-slate-500">Tạo cấu trúc ô trước, sau đó đặt từng loại máy ({MACHINE_ELEMENT_TYPES.length} Machine Assets đã duyệt) vào ô. Mỗi máy là đối tượng độc lập: ON/OFF, motion, người vận hành và Bag riêng. Dữ liệu runtime ở đây là mock, không ảnh hưởng dữ liệu thật.</p>
      </div>
      <div className="grid lg:grid-cols-[260px_minmax(0,1fr)] gap-3">
        <div className="space-y-2 p-3 rounded-md border border-slate-200 bg-white text-[11px]">
          <label className="flex flex-col gap-0.5 text-slate-600">Mẫu bố trí
            <select aria-label="Mẫu bố trí" className={control} value="" onChange={(e) => {
              const pr = GRID_PRESETS.find((x) => x.id === e.target.value);
              if (pr) structure({ rows: pr.rows, cols: pr.cols, mirrorRows: Boolean(pr.mirrorRows), walkway: pr.walkway ?? { ...p.walkway, axis: 'none' } });
            }}>
              <option value="">Chọn mẫu…</option>{GRID_PRESETS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
            </select></label>
          <div className="grid grid-cols-2 gap-2">
            {num('Số hàng', p.rows, (n) => structure({ rows: n }), 1, 24)}
            {num('Số cột', p.cols, (n) => structure({ cols: n }), 1, 24)}
            {num('Khoảng cách ngang', p.gapX, (n) => structure({ gapX: n }))}
            {num('Khoảng cách dọc', p.gapY, (n) => structure({ gapY: n }))}
            {num('Xoay cụm (°)', grid.rotation, setRotation, 0, 359)}
            <label className="flex flex-col gap-0.5 text-slate-600">Người vận hành
              <select aria-label="Vị trí người vận hành" className={control} value={p.operator} onChange={(e) => structure({ operator: e.target.value as OperatorSide })}>
                <option value="left">Trái</option><option value="right">Phải</option><option value="top">Trên</option><option value="bottom">Dưới</option>
              </select></label>
          </div>
          <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Tự động kích thước ô" checked={p.autoSize} onChange={(e) => structure({ autoSize: e.target.checked })} /> Auto Size theo máy</label>
          {!p.autoSize && <div className="grid grid-cols-2 gap-2">{num('Rộng ô', p.cellW, (n) => structure({ cellW: n }), 16, 600)}{num('Cao ô', p.cellH, (n) => structure({ cellH: n }), 16, 600)}</div>}
          <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Đảo hướng các dãy" checked={p.mirrorRows} onChange={(e) => structure({ mirrorRows: e.target.checked })} /> Đảo hướng dãy (Mirror Rows)</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-0.5 text-slate-600 col-span-2">Lối đi
              <select aria-label="Lối đi" className={control} value={p.walkway.axis} onChange={(e) => structure({ walkway: { ...p.walkway, axis: e.target.value as WalkwayAxis } })}>
                <option value="none">Không</option><option value="row">Giữa các hàng</option><option value="col">Giữa các cột</option></select></label>
            {p.walkway.axis !== 'none' && <>{num('Sau mỗi', p.walkway.every, (n) => structure({ walkway: { ...p.walkway, every: n } }), 1, 24)}{num('Rộng lối đi', p.walkway.width, (n) => structure({ walkway: { ...p.walkway, width: n } }), 0, 400)}</>}
          </div>
          <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-1.5">
            <button type="button" className={control} onClick={fillMock}>Fill mock máy & người</button>
            <button type="button" className={control} onClick={() => { setDoc(emptyDoc()); setPreview({}); setSel([]); setFocus(null); }}>Làm mới</button>
          </div>
          {msg && <p role="alert" className="text-red-700">{msg}</p>}
        </div>

        <div className="space-y-2 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <div role="tablist" aria-label="Chế độ preview" className="flex p-0.5 rounded border border-slate-200 bg-slate-100">
              {(['EDIT', 'MONITOR'] as const).map((m) => (
                <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                  className={`px-2 py-1 rounded ${mode === m ? 'bg-white shadow-xs text-slate-900' : 'text-slate-600'}`}>{m === 'EDIT' ? 'Chỉnh sửa' : 'Giám sát'}</button>
              ))}
            </div>
            <label className="flex items-center gap-1"><input type="checkbox" aria-label="Motion" checked={motion} onChange={(e) => setMotion(e.target.checked)} /> Motion</label>
            {mode === 'EDIT' && <>
              <span className="text-slate-400">|</span>
              {Array.from({ length: p.rows }, (_, r) => <button key={`r${r}`} type="button" aria-label={`Chọn hàng ${r + 1}`} className="px-1.5 py-0.5 rounded border border-slate-200 bg-white" onClick={() => setSel(cells.filter((c) => c.r === r).map((c) => c.id))}>H{r + 1}</button>)}
              {Array.from({ length: p.cols }, (_, c) => <button key={`c${c}`} type="button" aria-label={`Chọn cột ${c + 1}`} className="px-1.5 py-0.5 rounded border border-slate-200 bg-white" onClick={() => setSel(cells.filter((x) => x.c === c).map((x) => x.id))}>C{c + 1}</button>)}
              <button type="button" className="px-1.5 py-0.5 rounded border border-slate-200 bg-white" onClick={() => setSel(cells.map((c) => c.id))}>Tất cả</button>
              <span className="text-slate-500" data-testid="grid-selection-count">{sel.length} ô chọn</span>
            </>}
          </div>

          {mode === 'EDIT' && (
            <div className="flex flex-wrap items-end gap-1.5 text-[11px]">
              <label className="flex flex-col gap-0.5 text-slate-600 w-40">Loại máy
                <select aria-label="Loại máy cho ô đã chọn" className={control} value={type} onChange={(e) => setType(e.target.value as PhysicalElementType)}>
                  {MACHINE_ELEMENT_TYPES.map((t) => <option key={t} value={t}>{MACHINE_SHORT_NAME[t]}</option>)}</select></label>
              <button type="button" className="h-7 px-2 rounded bg-slate-900 text-white disabled:opacity-40" disabled={!sel.length} onClick={() => place(sel, type)}>Gán / thay máy</button>
              <button type="button" className="h-7 px-2 rounded border border-slate-200 bg-white disabled:opacity-40" disabled={!sel.length} onClick={() => run((d) => rotateCells(d, grid.id, sel, 90))}>Xoay máy 90°</button>
              <button type="button" className="h-7 px-2 rounded border border-slate-200 bg-white disabled:opacity-40" disabled={sel.length !== 2} onClick={() => apply((d) => moveCell(d, grid.id, sel[0], sel[1]))}>Hoán đổi 2 ô</button>
              <button type="button" className="h-7 px-2 rounded border border-slate-200 bg-white text-red-700 disabled:opacity-40" disabled={!sel.length} onClick={() => apply((d) => clearCells(d, grid.id, sel, []))}>Xóa ô</button>
            </div>
          )}

          <div className="rounded-md border border-slate-200 bg-white overflow-auto" style={{ backgroundImage: 'radial-gradient(#E2E8F0 1px, transparent 1px)', backgroundSize: '16px 16px', maxHeight: 560 }}>
            <div ref={canvasRef} className="relative" data-grid-preview={mode} style={{ width: bounds.w + shift.x, height: bounds.h + shift.y, minHeight: 220 }}
              onDragOver={(e) => { e.preventDefault(); }} onDrop={onDrop}>
              <div style={{ position: 'absolute', left: shift.x, top: shift.y, width: 0, height: 0 }}>
                {mode === 'EDIT' && (
                  <div style={{ position: 'absolute', left: grid.x, top: grid.y, width: grid.w, height: grid.h, transform: grid.rotation ? `rotate(${grid.rotation}deg)` : undefined }}>
                    <MachineGridFrame parent={grid} objects={doc.objects} selectedCellIds={sel}
                      onCellClick={(cellId, e) => setSel((s) => (e.shiftKey || e.ctrlKey || e.metaKey ? (s.includes(cellId) ? s.filter((x) => x !== cellId) : [...s, cellId]) : [cellId]))} />
                  </div>
                )}
                {kids.map((k, i) => {
                  const t = childType(k) as PhysicalElementType;
                  if (mode === 'EDIT') {
                    const variant = MACHINE_LIBRARY_VARIANT[MACHINE_ELEMENT_LIBRARY[t] ?? 'generic-machine'];
                    return (
                      <div key={k.id} draggable data-grid-machine={k.id} title={MACHINE_SHORT_NAME[t]}
                        onDragStart={(e) => e.dataTransfer.setData('application/x-grid-cell', k.cellId!)}
                        onClick={(e) => setSel((s) => (e.shiftKey ? [...new Set([...s, k.cellId!])] : [k.cellId!]))}
                        style={{ position: 'absolute', left: k.x, top: k.y, width: k.w, height: k.h, cursor: 'grab', lineHeight: 0 }}>
                        <MachineComponent id={k.id} variant={variant} x={0} y={0} w={k.w} h={k.h} rotation={k.rotation} side={operatorSide(k)} mode="EDIT"/>
                      </div>
                    );
                  }
                  const { seat, machine, worker } = mockSeat(k, i);
                  const el = { id: k.id, type: t, x: k.x, y: k.y, w: k.w, h: k.h, rotation: k.rotation, label: MACHINE_SHORT_NAME[t], operatorSide:operatorSide(k) } as PhysicalElement;
                  return (
                    <MachineSeatNode key={k.id} el={el} type={t} seat={seat} worker={worker} machine={machine} zoomTier="SEAT_DETAIL" scale={1}
                      displayMode="EXECUTION_STATUS" motionEnabled={motion} isSelected={focus === k.id} isDimmed={false} isPulsing={false}
                      isDispatchMode={false} isDispatchHighlighted={false} onSelect={() => setFocus(k.id)} />
                  );
                })}
              </div>
            </div>
          </div>

          {mode === 'MONITOR' && focused && (() => {
            const pv = preview[focused.id] ?? { on: false, worker: false, bags: 0 };
            const set = (patch: Partial<Preview>) => setPreview((x) => ({ ...x, [focused.id]: { ...pv, ...patch } }));
            return (
              <div className="flex flex-wrap items-center gap-2 p-2 rounded border border-slate-200 bg-white text-[11px]" data-testid="grid-machine-detail">
                <span className="font-semibold">{MACHINE_SHORT_NAME[childType(focused) as PhysicalElementType]}</span>
                <span className="text-slate-500">ID {focused.id.slice(0, 16)}…</span>
                <button type="button" aria-label="Bật / tắt máy" className="h-7 px-2 rounded border border-slate-200" onClick={() => set({ on: !pv.on })}>Máy {pv.on ? 'ON' : 'OFF'}</button>
                <button type="button" aria-label="Người vận hành preview" className="h-7 px-2 rounded border border-slate-200" onClick={() => set({ worker: !pv.worker })}>{pv.worker ? 'Có người vận hành' : 'Chưa có người'}</button>
                <button type="button" aria-label="Thêm Bag preview" className="h-7 px-2 rounded border border-slate-200" onClick={() => set({ bags: Math.min(BAG_SAMPLE.length, pv.bags + 1) })}>+ Bag ({pv.bags})</button>
                <button type="button" aria-label="Bớt Bag preview" className="h-7 px-2 rounded border border-slate-200" onClick={() => set({ bags: Math.max(0, pv.bags - 1) })}>− Bag</button>
              </div>
            );
          })()}

          <div className="space-y-1">
            <div className="text-[11px] font-semibold text-slate-700">{MACHINE_ELEMENT_TYPES.length} Machine Assets · kéo vào ô hoặc click để gán vào ô đang chọn</div>
            <div className="grid grid-cols-4 sm:grid-cols-6 xl:grid-cols-8 gap-1">
              {MACHINE_ELEMENT_TYPES.map((t) => (
                <button key={t} type="button" draggable data-grid-palette={t} title={MACHINE_SHORT_NAME[t]}
                  onDragStart={(e) => e.dataTransfer.setData('application/x-grid-machine', t)}
                  onClick={() => { setType(t); if (sel.length) place(sel, t); }}
                  className={`flex flex-col items-center gap-0.5 p-1 rounded border text-[9px] ${type === t ? 'border-blue-400 bg-blue-50/50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                  <MachineV2Object variant={MACHINE_LIBRARY_VARIANT[MACHINE_ELEMENT_LIBRARY[t]!]} width={34} height={34} />
                  <span className="truncate w-full text-center">{MACHINE_SHORT_NAME[t]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
