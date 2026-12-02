import React, { useEffect, useMemo, useState } from 'react';
import type { CanvasObject, LayoutDocument } from './builderTypes';
import type { PhysicalElementType, ProductionLine, ProductionUnit, Seat, Workcenter } from '../../types/mes';
import {
  GRID_PRESETS, MAX_GRID, MachineGridParams, OperatorSide, WalkwayAxis, assignMachineToCells, childType, clearCells, createMachineSeats,
  gridChildren, gridParams, moveCell, realignGrid, rotateCells, updateGridStructure, projectMachineGrid,
} from '../../utils/machineGrid';
import { MACHINE_ELEMENT_LIBRARY, MACHINE_ELEMENT_TYPES, MACHINE_SHORT_NAME } from '../../utils/machineTypes';
import { OBJECT_CATALOG } from '../object-library';

const control = 'w-full h-7 rounded border border-slate-200 bg-white px-1.5 text-[11px]';
const primary = 'w-full h-7 rounded border border-slate-900 bg-slate-900 text-white px-1.5 text-[11px] font-medium';
const OPERATOR_LABEL: Record<OperatorSide, string> = { left: 'Trái', right: 'Phải', top: 'Trên', bottom: 'Dưới' };

/** Catalogue size of a machine component (machines are never stretched to the Cell). */
export function machineDefaultSize(type: PhysicalElementType) {
  const item = OBJECT_CATALOG.find((c) => c.id === MACHINE_ELEMENT_LIBRARY[type]);
  return { w: item?.defaultWidth ?? 72, h: item?.defaultHeight ?? 72 };
}

/**
 * Builder Properties for a Flexible Machine Grid V3.1: structure (rows, columns, spacing,
 * Auto Size / Cell size, walkway, operator side, mirrored rows) and Cell operations
 * (select Cells / rows / columns, place / replace / rotate / swap / clear machines,
 * create empty machine Seats). Runtime is never edited here.
 */
export const MachineGridProperties: React.FC<{
  object: CanvasObject;
  layout: LayoutDocument;
  liveSeats: Seat[];
  workcenters: Workcenter[];
  units: ProductionUnit[];
  lines: ProductionLine[];
  selectedCells: string[];
  onSelectCells: (ids: string[]) => void;
  onReplace: (layout: LayoutDocument) => void;
}> = ({ object, layout, liveSeats, workcenters, units, lines, selectedCells, onSelectCells, onReplace }) => {
  const p = gridParams(object);
  const kids = gridChildren(layout.objects, object.id);
  const byCell = new Map(kids.map((k) => [k.cellId, k]));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [type, setType] = useState<PhysicalElementType>('HTJ_CNC');
  const [wcId, setWcId] = useState('');
  const [unitId, setUnitId] = useState('');
  const [lineId, setLineId] = useState('');
  useEffect(() => setMsg(null), [object.id]);

  const run = (fn: () => LayoutDocument, ok?: string) => {
    try { onReplace(fn()); setMsg(ok ? { ok: true, text: ok } : null); }
    catch (e) { setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) }); }
  };
  const structure = (patch: Partial<MachineGridParams>, ok?: string) => run(() => updateGridStructure(layout, object.id, patch, liveSeats), ok);
  const num = (label: string, value: number, onCommit: (n: number) => void, min = 0, max = 999) => (
    <label className="block">{label}
      <input aria-label={label} type="number" min={min} max={max} className={control} value={Math.round(value)}
        onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n) && n >= min && n <= max) onCommit(n); }} />
    </label>
  );
  const cells = [...p.cells].sort((a, b) => a.r - b.r || a.c - b.c);
  const sel = selectedCells.filter((id) => p.cells.some((c) => c.id === id));
  const floorWcs = useMemo(() => [...workcenters, ...(layout.mockMasterData?.workcenters ?? [])].filter((w) => w.floorId === layout.floorId && w.executionMode === 'HUMAN_MACHINE'), [workcenters, layout]);
  const floorLines = lines.filter((l) => l.floorId === layout.floorId);
  const floorUnits = units.filter((u) => u.siteId === layout.siteId && ([...workcenters].some((w) => w.floorId === layout.floorId && w.unitId === u.id)));
  const pickRow = (r: number) => onSelectCells(cells.filter((c) => c.r === r).map((c) => c.id));
  const pickCol = (c: number) => onSelectCells(cells.filter((x) => x.c === c).map((x) => x.id));

  return (
    <section className="p-3 space-y-2 text-[11px] border-t border-slate-100" data-testid="machine-grid-properties">
      <h3 className="font-semibold text-slate-700">Cụm máy · Flexible Grid V3.1</h3>
      <label className="block">Tên cụm
        <input aria-label="Tên cụm" className={control} value={object.displayName ?? ''} placeholder="Cụm máy"
          onChange={(e) => onReplace({ ...layout, objects: layout.objects.map((o) => (o.id === object.id ? { ...o, displayName: e.target.value || undefined } : o)) })} />
      </label>
      <label className="block">Mẫu bố trí
        <select aria-label="Mẫu bố trí" className={control} value="" onChange={(e) => {
          const preset = GRID_PRESETS.find((x) => x.id === e.target.value);
          if (preset) structure({ rows: preset.rows, cols: preset.cols, mirrorRows: Boolean(preset.mirrorRows), walkway: preset.walkway ?? { ...p.walkway, axis: 'none' } }, `Đã áp dụng ${preset.label}.`);
        }}>
          <option value="">Chọn mẫu (Single / Linear / Double Row / Grid)…</option>
          {GRID_PRESETS.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-1.5 items-end">
        {num('Số hàng', p.rows, (n) => structure({ rows: n }), 1, MAX_GRID)}
        {num('Số cột', p.cols, (n) => structure({ cols: n }), 1, MAX_GRID)}
        {num('Khoảng cách ngang', p.gapX, (n) => structure({ gapX: n }), 0, 400)}
        {num('Khoảng cách dọc', p.gapY, (n) => structure({ gapY: n }), 0, 400)}
      </div>

      <details className="rounded border border-slate-100 bg-slate-50/50" data-testid="machine-grid-layout-options">
        <summary className="px-2 py-1 cursor-pointer font-medium text-slate-600">Bố trí nâng cao</summary>
        <div className="p-2 space-y-1.5">
          <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Tự động kích thước ô" checked={p.autoSize} onChange={(e) => structure({ autoSize: e.target.checked })} /> Auto Size theo máy</label>
          {!p.autoSize && (
            <div className="grid grid-cols-2 gap-1.5">
              {num('Rộng ô', p.cellW, (n) => structure({ cellW: n }), 16, 600)}
              {num('Cao ô', p.cellH, (n) => structure({ cellH: n }), 16, 600)}
            </div>
          )}
          <label className="block">Vị trí người vận hành
            <select aria-label="Vị trí người vận hành" className={control} value={p.operator} onChange={(e) => run(() => realignSeats(updateGridStructure(layout, object.id, { operator: e.target.value as OperatorSide }, liveSeats), object.id))}>
              {(Object.keys(OPERATOR_LABEL) as OperatorSide[]).map((k) => <option key={k} value={k}>{OPERATOR_LABEL[k]}</option>)}
            </select></label>
          <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Đảo hướng các dãy" checked={p.mirrorRows} onChange={(e) => run(() => realignSeats(updateGridStructure(layout, object.id, { mirrorRows: e.target.checked }, liveSeats), object.id))} /> Đảo hướng dãy (Mirror Rows)</label>
          <div className="grid grid-cols-3 gap-1.5 items-end">
            <label className="block col-span-3">Lối đi
              <select aria-label="Lối đi" className={control} value={p.walkway.axis} onChange={(e) => structure({ walkway: { ...p.walkway, axis: e.target.value as WalkwayAxis } })}>
                <option value="none">Không</option><option value="row">Giữa các hàng</option><option value="col">Giữa các cột</option>
              </select></label>
            {p.walkway.axis !== 'none' && <>
              <div className="col-span-1">{num('Sau mỗi', p.walkway.every, (n) => structure({ walkway: { ...p.walkway, every: n } }), 1, MAX_GRID)}</div>
              <div className="col-span-2">{num('Rộng lối đi', p.walkway.width, (n) => structure({ walkway: { ...p.walkway, width: n } }), 0, 600)}</div>
            </>}
          </div>
          {p.rows > 1 && p.rows <= 12 && (
            <div className="space-y-1" data-testid="machine-grid-row-gaps">
              <div className="text-slate-500">Khoảng cách riêng sau hàng</div>
              <div className="grid grid-cols-3 gap-1">
                {Array.from({ length: p.rows - 1 }, (_, r) => (
                  <input key={r} aria-label={`Khoảng cách sau hàng ${r + 1}`} type="number" min={0} max={600} className={control} value={p.rowGaps[r] ?? 0}
                    onChange={(e) => { const n = Number(e.target.value); if (n >= 0) { const g = [...p.rowGaps]; while (g.length < p.rows - 1) g.push(0); g[r] = n; structure({ rowGaps: g }); } }} />
                ))}
              </div>
            </div>
          )}
          <button type="button" className={control} onClick={() => run(() => realignGrid(layout, object.id), 'Đã căn chỉnh máy vào tâm ô.')}>Căn chỉnh lại theo ô</button>
        </div>
      </details>

      <div className="pt-1 border-t border-slate-100 space-y-1.5" data-testid="machine-grid-cells">
        <div className="flex items-center justify-between font-semibold text-slate-700">
          <span>Ô máy ({kids.length}/{p.cells.length})</span>
          <span className="flex gap-1 font-normal">
            <button type="button" className="text-blue-700" onClick={() => onSelectCells(cells.map((c) => c.id))}>Tất cả</button>
            <button type="button" className="text-slate-500" onClick={() => onSelectCells([])}>Bỏ chọn</button>
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="border-separate" style={{ borderSpacing: 2 }}>
            <thead><tr><th />{Array.from({ length: p.cols }, (_, c) => (
              <th key={c}><button type="button" aria-label={`Chọn cột ${c + 1}`} className="w-7 text-[9px] text-slate-500 hover:text-blue-700" onClick={() => pickCol(c)}>C{c + 1}</button></th>
            ))}</tr></thead>
            <tbody>{Array.from({ length: p.rows }, (_, r) => (
              <tr key={r}>
                <th><button type="button" aria-label={`Chọn hàng ${r + 1}`} className="text-[9px] text-slate-500 hover:text-blue-700 pr-0.5" onClick={() => pickRow(r)}>H{r + 1}</button></th>
                {cells.filter((c) => c.r === r).map((c) => {
                  const k = byCell.get(c.id), t = k ? childType(k) : undefined, on = sel.includes(c.id);
                  return (
                    <td key={c.id}>
                      <button type="button" data-cell-pick={c.id} aria-pressed={on} aria-label={`Ô hàng ${r + 1} cột ${c.c + 1}`}
                        title={t ? MACHINE_SHORT_NAME[t as PhysicalElementType] ?? t : 'Ô trống'}
                        onClick={(e) => onSelectCells(e.shiftKey || e.ctrlKey || e.metaKey ? (on ? sel.filter((x) => x !== c.id) : [...sel, c.id]) : on && sel.length === 1 ? [] : [c.id])}
                        className={`w-7 h-6 rounded text-[8px] leading-none truncate border ${on ? 'border-blue-600 bg-blue-100 text-blue-900' : k ? 'border-slate-300 bg-slate-100 text-slate-700' : 'border-dashed border-slate-300 bg-white text-slate-400'}`}>
                        {t ? (MACHINE_SHORT_NAME[t as PhysicalElementType] ?? 'Máy').slice(0, 4) : '+'}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}</tbody>
          </table>
        </div>
        <p className="text-[10px] text-slate-500">Click ô trên canvas khi cụm đang chọn (Shift để chọn nhiều) hoặc kéo máy từ thư viện thả vào ô.</p>
        <label className="block">Loại máy
          <select aria-label="Loại máy cho ô đã chọn" className={control} value={type} onChange={(e) => setType(e.target.value as PhysicalElementType)}>
            {MACHINE_ELEMENT_TYPES.map((t) => <option key={t} value={t}>{MACHINE_SHORT_NAME[t] ?? t}</option>)}
          </select></label>
        <div className="grid grid-cols-2 gap-1">
          <button type="button" className={`${primary} disabled:opacity-40`} disabled={!sel.length}
            onClick={() => run(() => assignMachineToCells(layout, object.id, sel, type, machineDefaultSize(type)), `Đã đặt ${MACHINE_SHORT_NAME[type]} vào ${sel.length} ô.`)}>Gán / thay máy</button>
          <button type="button" className={`${control} disabled:opacity-40`} disabled={!sel.some((id) => byCell.has(id))}
            onClick={() => run(() => rotateCells(layout, object.id, sel, 90))}>Xoay máy 90°</button>
          <button type="button" className={`${control} disabled:opacity-40`} disabled={sel.length !== 2}
            onClick={() => run(() => moveCell(layout, object.id, sel[0], sel[1]), 'Đã hoán đổi 2 ô.')}>Hoán đổi 2 ô</button>
          <button type="button" className={`${control} text-red-700 disabled:opacity-40`} disabled={!sel.some((id) => byCell.has(id))}
            onClick={() => run(() => clearCells(layout, object.id, sel, liveSeats), 'Đã xóa máy khỏi ô.')}>Xóa ô</button>
        </div>
      </div>

      <details className="rounded border border-slate-100" data-testid="machine-grid-seats">
        <summary className="px-2 py-1 cursor-pointer font-medium text-slate-600">Tạo vị trí máy (Seat)</summary>
        <div className="p-2 space-y-1.5">
          <p className="text-[10px] text-slate-500">Tạo Seat trống (HUMAN_MACHINE) cho máy đã đặt trong ô đang chọn. Không tạo hay gán thiết bị thật; người, máy và Bag gán qua Điều phối.</p>
          <label className="block">Workcenter
            <select aria-label="Workcenter của Seat máy" className={control} value={wcId} onChange={(e) => setWcId(e.target.value)}>
              <option value="">Tạo Workcenter mock mới…</option>
              {floorWcs.map((w) => <option key={w.id} value={w.id}>{w.name} · {w.code}</option>)}
            </select></label>
          {!wcId && <>
            <label className="block">Unit<select aria-label="Unit của WC máy mới" className={control} value={unitId} onChange={(e) => { setUnitId(e.target.value); setLineId(''); }}>
              <option value="">Chọn Unit…</option>{floorUnits.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.code}</option>)}</select></label>
            <label className="block">Line<select aria-label="Line của WC máy mới" className={control} value={lineId} onChange={(e) => setLineId(e.target.value)}>
              <option value="">Ngoài Line</option>{floorLines.filter((l) => l.unitId === unitId).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
          </>}
          <button type="button" className={`${control} disabled:opacity-40`} disabled={!sel.length}
            onClick={() => run(() => {
              const unit = units.find((u) => u.id === unitId);
              if (!wcId && !unit) throw new Error('Chọn Workcenter có máy hoặc Unit để tạo Workcenter mock.');
              return createMachineSeats(layout, object.id, sel, wcId ? { wcId } : { unit: unit!, line: floorLines.find((l) => l.id === lineId) }, workcenters, liveSeats);
            }, 'Đã tạo Seat máy trống (lưu Layout để ghi master data).')}>Tạo Seat cho ô đã chọn</button>
        </div>
      </details>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'text-emerald-700' : 'text-red-700'}>{msg.text}</p>}
    </section>
  );
};

/** Operator side / mirror changes re-place every operator Seat on its new side. */
function realignSeats(layout: LayoutDocument, gridId: string): LayoutDocument {
  return projectMachineGrid({ ...layout, objects: layout.objects.map((o) => (o.clusterId === gridId ? { ...o, config: { ...o.config, seatOffset: undefined } } : o)) }, gridId);
}

/** Properties of one machine inside a grid (double-click on canvas). */
export const MachineGridChildPanel: React.FC<{
  object: CanvasObject; layout: LayoutDocument; liveSeats: Seat[];
  onReplace: (layout: LayoutDocument) => void; onSelectGrid: (gridId: string) => void;
}> = ({ object, layout, liveSeats, onReplace, onSelectGrid }) => {
  const parent = layout.objects.find((o) => o.id === object.clusterId);
  const [err, setErr] = useState<string | null>(null);
  if (!parent) return null;
  const cell = gridParams(parent).cells.find((c) => c.id === object.cellId);
  const s = (object.config?.source ?? {}) as { seatId?: string; wcId?: string };
  const run = (fn: () => LayoutDocument) => { try { onReplace(fn()); setErr(null); } catch (e) { setErr(e instanceof Error ? e.message : String(e)); } };
  return (
    <section className="p-3 space-y-1.5 text-[11px] border-t border-slate-100" data-testid="machine-grid-child">
      <h3 className="font-semibold text-slate-700">Máy trong cụm</h3>
      <p className="text-slate-600">{parent.displayName ?? 'Cụm máy'} · ô hàng {(cell?.r ?? 0) + 1}, cột {(cell?.c ?? 0) + 1}</p>
      <p className="text-[10px] text-slate-500">{s.seatId ? `Seat ${s.seatId} · WC ${s.wcId}` : 'Vị trí máy chưa gán Seat.'} Kéo máy sang ô khác để di chuyển / hoán đổi.</p>
      <div className="grid grid-cols-2 gap-1">
        <button type="button" className={control} onClick={() => run(() => rotateCells(layout, parent.id, [object.cellId!], 90))}>Xoay máy 90°</button>
        <button type="button" className={control} onClick={() => onSelectGrid(parent.id)}>Chọn cả cụm</button>
      </div>
      <button type="button" className={`${control} text-red-700`} onClick={() => run(() => clearCells(layout, parent.id, [object.cellId!], liveSeats))}>Xóa máy khỏi ô</button>
      {err && <p role="alert" className="text-red-700">{err}</p>}
    </section>
  );
};
