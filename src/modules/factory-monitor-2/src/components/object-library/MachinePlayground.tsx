import React, { useMemo, useState } from 'react';
import { MachineComponent } from '../MachineComponent';
import { MachineV2Object, MACHINE_OVERLAY_COLOR } from './MachineV2';
import { MACHINE_V2_CATALOG, MACHINE_VISUAL_BOUNDS, type MachineVariant } from './machineV2Assets';
import { OPERATOR_SIDES, type OperatorAnchorSide } from '../../utils/machineComponent';
import { WORKERS } from '../../data/mockFactoryData';
import { getWorkerInitials } from '../ResourceVisuals';
import { normalizeVietnamese } from '../../utils/vietnameseSearch';
import type { SemanticZoomTier } from '../../types/mes';

const BRAND = '#07554b';
const SVG_W = 160; // .machine svg{max-width:160px} with the reference viewBox 0 0 130 136
const K = SVG_W / 130;

/**
 * Machine Library V2 — the approved SEVAGO_Machine_Library_V2.html layout: toolbar (ON/OFF,
 * Motion, mode, search), 7 category chips, category sections of 4-column white cards
 * (#dce3e9 border, 8px radius, 12px padding), machine visual centred in the reference
 * 130×136 frame, name and "● ON/OFF" underneath, detail block for the selected machine.
 * Each card uses the shared Machine Base Component and its runtime overlay. Preview data
 * (operator initials, Bag count) is local mock and never written to factory data.
 */
export const MachinePlayground: React.FC = () => {
  const [status, setStatus] = useState<'ON' | 'OFF'>('ON');
  const [motion, setMotion] = useState(true);
  const [mode, setMode] = useState<'monitor' | 'edit' | 'asset'>('monitor');
  const [category, setCategory] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<MachineVariant>('cnc');
  const [worker, setWorker] = useState(true);
  const [bags, setBags] = useState(3);
  const groups = useMemo(() => [...new Set(MACHINE_V2_CATALOG.map((m) => m.group))], []);
  const nq = normalizeVietnamese(query.trim());
  const filtered = MACHINE_V2_CATALOG.filter((m) => (category === 'Tất cả' || m.group === category) && (!nq || normalizeVietnamese(m.name).includes(nq)));
  const running = status === 'ON' && motion && mode === 'monitor';
  const btn = (active: boolean) => `h-9 px-3 rounded-md border text-sm ${active ? 'text-white' : 'bg-white text-slate-700 border-[#d4dce4] hover:bg-[#edf4f3]'}`;
  const activeStyle = (active: boolean) => (active ? { background: BRAND, borderColor: BRAND } : undefined);
  const sel = MACHINE_V2_CATALOG.find((m) => m.variant === selected)!;
  const selIndex = MACHINE_V2_CATALOG.indexOf(sel);

  const card = (m: (typeof MACHINE_V2_CATALOG)[number], i: number) => {
    const [bx, by, bw, bh] = MACHINE_VISUAL_BOUNDS[m.variant];
    const w = WORKERS[i % WORKERS.length];
    return (
      <button key={m.variant} type="button" data-machine-preview={m.variant} data-machine-card="" aria-pressed={selected === m.variant}
        onClick={() => setSelected(m.variant)}
        className="bg-white border border-[#dce3e9] rounded-lg p-3 text-center cursor-pointer min-w-0"
        style={selected === m.variant ? { outline: `2px solid ${BRAND}`, outlineOffset: -2 } : undefined}>
        <div className="relative mx-auto" style={{ width: SVG_W, maxWidth: '100%', height: 136 * K }}>
          <div style={{ position: 'absolute', left: bx * K - 4, top: by * K - 4, lineHeight: 0 }}>
            <MachineV2Object variant={m.variant} width={bw * K} height={bh * K} running={running}
              runtime={mode === 'monitor' ? { status, initials: worker ? getWorkerInitials(w.fullName) : undefined, workerName: worker ? w.fullName : undefined, bagCount: bags } : undefined} />
          </div>
        </div>
        <div className="font-semibold text-sm text-[#263746] my-[5px]">{m.name}</div>
        {mode === 'monitor'
          ? <div className="text-xs font-semibold" data-machine-card-state={status} style={{ color: MACHINE_OVERLAY_COLOR[status] }}>● {status}</div>
          : <small className="text-xs text-slate-500">{mode === 'edit' ? 'Editable object' : 'SVG asset'}</small>}
      </button>
    );
  };

  return (
    <section data-testid="machine-playground" className="space-y-4 text-[#263746]">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#163f39]">Machine Library V2</h2>
          <div className="text-[13px] text-slate-500">SEVAGO · Manufacturing Execution · Machine assets · Base Component dùng chung với Builder, Grid, Monitor và Dispatch</div>
        </div>
        <small className="text-slate-500" data-testid="machine-library-count">{filtered.length} / {MACHINE_V2_CATALOG.length} loại thiết bị</small>
      </header>

      <div className="flex flex-wrap items-center gap-2 p-3 bg-white border border-[#dce3e9] rounded-lg">
        <span className="text-sm">Trạng thái máy</span>
        {(['ON', 'OFF'] as const).map((s) => (
          <button key={s} type="button" aria-label={`Máy ${s}`} aria-pressed={status === s} className={btn(status === s)} style={activeStyle(status === s)} onClick={() => setStatus(s)}>{s}</button>
        ))}
        <button type="button" aria-label="Motion" aria-pressed={motion} className={btn(motion)} style={activeStyle(motion)} onClick={() => setMotion((v) => !v)}>{motion ? 'Ⅱ Motion: Bật' : '▷ Motion: Tắt'}</button>
        <select aria-label="Chế độ hiển thị máy" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} className="h-9 px-3 rounded-md border border-[#d4dce4] bg-white text-sm">
          <option value="monitor">Giám sát</option><option value="edit">Chỉnh sửa</option><option value="asset">Chỉ hình máy</option>
        </select>
        <input aria-label="Tìm máy" placeholder="Tìm máy…" value={query} onChange={(e) => setQuery(e.target.value)} className="h-9 px-3 rounded-md border border-[#d4dce4] bg-white text-sm" />
        <span className="text-slate-300">|</span>
        <label className="text-xs flex items-center gap-1"><input aria-label="Preview người vận hành" type="checkbox" checked={worker} onChange={(e) => setWorker(e.target.checked)} /> Người vận hành</label>
        <label className="text-xs flex items-center gap-1">Bag
          <input aria-label="Preview số Bag" type="number" min={0} max={99} value={bags} onChange={(e) => setBags(Math.max(0, Math.min(99, Number(e.target.value) || 0)))} className="w-14 h-8 px-2 rounded border border-[#d4dce4]" /></label>
      </div>

      <div className="flex flex-wrap gap-2" data-testid="machine-categories">
        {['Tất cả', ...groups].map((g) => (
          <button key={g} type="button" data-machine-category-chip={g} aria-pressed={category === g} className={btn(category === g)} style={activeStyle(category === g)} onClick={() => setCategory(g)}>{g}</button>
        ))}
      </div>

      {groups.filter((g) => filtered.some((m) => m.group === g)).map((g) => {
        const items = filtered.filter((m) => m.group === g);
        return (
          <div key={g} data-machine-group={g}>
            <h3 className="flex justify-between text-[15px] font-semibold mt-6 mb-2.5">{g}<small className="font-semibold text-slate-500 text-xs">{items.length} loại</small></h3>
            <div className="grid grid-cols-2 min-[651px]:grid-cols-3 lg:grid-cols-4 gap-3">{items.map((m) => card(m, MACHINE_V2_CATALOG.indexOf(m)))}</div>
          </div>
        );
      })}
      {!filtered.length && <p className="text-sm">Không tìm thấy máy.</p>}

      <p className="text-[13px] text-slate-500">● ON: hoạt động · ● OFF: dừng. IN/ON/OFF/OUT là thao tác thực thi của công nhân, không phải trạng thái máy.</p>
      <div className="bg-white border border-[#dce3e9] rounded-lg p-4" data-testid="machine-library-detail" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div><b>{sel.name} 01</b><div className="text-[13px] text-slate-500">{sel.group} · PREVIEW-M{String(selIndex + 1).padStart(3, '0')}</div></div>
          <b style={{ color: MACHINE_OVERLAY_COLOR[status] }}>● {status}</b>
        </div>
        <div className="grid grid-cols-3 gap-2.5 my-3">
          {[['Bag preview', String(bags)], ['Motion', running ? 'Bật' : 'Dừng'], ['Visual', '2D SVG']].map(([k, v]) => (
            <div key={k} className="p-3 rounded-md bg-[#f5f7fa]"><small className="block mb-1 text-slate-500">{k}</small><b className="text-lg">{v}</b></div>
          ))}
        </div>
        <div className="text-[13px] text-slate-500">Hiệu ứng: {sel.motion}. Dữ liệu preview minh họa, không ghi vào dữ liệu nhà máy.</div>
      </div>

      <CanvasCheck status={status} motion={motion} bags={bags} worker={worker} />
    </section>
  );
};

/** Canvas behaviour of the same component: rotation, size, zoom and semantic zoom (overlays stay upright / readable). */
const CanvasCheck: React.FC<{ status: 'ON' | 'OFF'; motion: boolean; bags: number; worker: boolean }> = ({ status, motion, bags, worker }) => {
  const [mode, setMode] = useState<'MONITOR' | 'DISPATCH' | 'EDIT'>('MONITOR');
  const [side, setSide] = useState<OperatorAnchorSide>('bottom-right');
  const [rotation, setRotation] = useState(0), [width, setWidth] = useState(96), [height, setHeight] = useState(96), [scale, setScale] = useState(1);
  const [tier, setTier] = useState<SemanticZoomTier>('SEAT_DETAIL');
  const control = 'h-8 px-2 border border-[#d4dce4] rounded bg-white text-xs';
  return (
    <details className="bg-white border border-[#dce3e9] rounded-lg" data-testid="machine-canvas-check">
      <summary className="px-4 py-3 cursor-pointer text-sm font-semibold">Kiểm tra trên Canvas · {MACHINE_V2_CATALOG.length} máy (xoay, kích thước, zoom)</summary>
      <div className="px-4 pb-4 space-y-3">
        <div className="flex flex-wrap gap-2 items-center text-xs">
          <select aria-label="Machine mode" className={control} value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>{['MONITOR', 'DISPATCH', 'EDIT'].map((v) => <option key={v}>{v}</option>)}</select>
          <select aria-label="Machine anchor side" className={control} value={side} onChange={(e) => setSide(e.target.value as OperatorAnchorSide)}>{OPERATOR_SIDES.map((v) => <option key={v}>{v}</option>)}</select>
          <label>Rotation <input aria-label="Machine rotation" type="number" min={0} max={359} value={rotation} onChange={(e) => setRotation(Number(e.target.value))} className={`${control} w-16`} /></label>
          <label>W <input aria-label="Machine width" type="number" min={32} max={150} value={width} onChange={(e) => setWidth(Math.max(32, Math.min(150, Number(e.target.value))))} className={`${control} w-16`} /></label>
          <label>H <input aria-label="Machine height" type="number" min={32} max={150} value={height} onChange={(e) => setHeight(Math.max(32, Math.min(150, Number(e.target.value))))} className={`${control} w-16`} /></label>
          <select aria-label="Machine zoom" className={control} value={scale} onChange={(e) => setScale(Number(e.target.value))}>{[0.25, 0.5, 1, 1.5].map((v) => <option key={v} value={v}>{v}×</option>)}</select>
          <select aria-label="Machine semantic zoom" className={control} value={tier} onChange={(e) => setTier(e.target.value as SemanticZoomTier)}>{['SITE_OVERVIEW', 'UNIT_OVERVIEW', 'LINE_WC', 'SEAT_DETAIL'].map((v) => <option key={v}>{v}</option>)}</select>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(190px,1fr))] gap-3">
          {MACHINE_V2_CATALOG.map((m, i) => (
            <div key={m.variant} data-machine-canvas={m.variant} className="relative rounded-lg border border-[#dce3e9] bg-[#f5f7fa] overflow-hidden" style={{ height: 230 }}>
              <div style={{ position: 'absolute', left: '50%', top: 105, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
                <MachineComponent id={`preview-${m.variant}`} variant={m.variant} x={-width / 2} y={-height / 2} w={width} h={height} rotation={rotation} side={side} scale={scale} zoomTier={tier}
                  status={status} mode={mode} worker={worker ? WORKERS[i % WORKERS.length] : undefined} bagCount={bags} motionEnabled={motion} name={m.name} seatId={`preview-seat-${m.variant}`} onSelect={() => undefined} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </details>
  );
};
