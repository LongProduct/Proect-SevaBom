import React, { useState } from 'react';
import type { CanvasObject, LayoutDocument } from './builderTypes';
import {
  NAV_ID_BY_KIND, NAV_KIND_LABEL, NAV_LIBRARY, NAV_PALETTE, NavArrow, NavColor, NavKind, NavParams, isLinear, navConnected, navParams, snapNavObject,
} from '../../utils/navigation';

const control = 'w-full h-7 rounded border border-slate-200 bg-white px-1.5 text-[11px]';
const ARROW_LABEL: Record<NavArrow, string> = { none: 'Không', forward: 'Thuận (→)', backward: 'Ngược (←)', both: 'Hai chiều (⇄)' };
const ARM_LABEL = { n: 'Bắc', e: 'Đông', s: 'Nam', w: 'Tây' } as const;
const SOURCE_LABEL = { pdf: 'Theo bản vẽ PDF', demo: 'Tuyến demo (chưa xác minh)', user: 'Thêm trong Builder' } as const;

/**
 * Builder Properties for a Navigation Layer V2 object: type, length / width, connection
 * arms, arrow direction, colour, centre line, entrance type, demo flag and "connect to
 * the nearest path". Geometry (move / resize / rotate) also works with the canvas handles.
 */
export const NavigationProperties: React.FC<{
  object: CanvasObject;
  layout: LayoutDocument;
  onUpdate: (patch: Partial<CanvasObject>) => void;
  onReplace: (layout: LayoutDocument) => void;
}> = ({ object, layout, onUpdate, onReplace }) => {
  const p = navParams(object);
  const [msg, setMsg] = useState<string | null>(null);
  const setNav = (patch: Partial<NavParams>, extra: Partial<CanvasObject> = {}) =>
    onUpdate({ ...extra, config: { ...object.config, navigationVersion: 2, nav: { ...p, ...patch } } });
  const width = isLinear(p.kind) || p.kind === 'arrow' || p.kind === 'entrance' ? object.h : p.thickness;
  const setWidth = (n: number) => {
    if (!(n >= 8 && n <= 400)) return;
    if (isLinear(p.kind) || p.kind === 'arrow' || p.kind === 'entrance') setNav({ thickness: n }, { h: n, y: object.y + (object.h - n) / 2 });
    else setNav({ thickness: n }, { w: Math.max(object.w, n), h: Math.max(object.h, n) });
  };
  const connections = navConnected(layout, object.id, 1.5);

  return (
    <section className="p-3 space-y-2 text-[11px] border-t border-slate-100" data-testid="navigation-properties">
      <h3 className="font-semibold text-slate-700 flex items-center gap-1.5">
        <span className="inline-block w-3 h-3 rounded-sm" style={{ background: NAV_PALETTE[p.color].bg, border: `1px solid ${NAV_PALETTE[p.color].line}` }} />
        Đường đi · Navigation V2
      </h3>
      <label className="block">Loại đường đi
        <select aria-label="Loại đường đi" className={control} value={p.kind}
          onChange={(e) => { const k = e.target.value as NavKind; onUpdate({ typeId: NAV_ID_BY_KIND[k], config: { ...object.config, navigationVersion: 2, nav: { ...p, kind: k, arms: undefined } } }); }}>
          {NAV_LIBRARY.map((n) => <option key={n.kind} value={n.kind}>{n.name}</option>)}
        </select></label>
      <div className="grid grid-cols-2 gap-1.5 items-end">
        <label className="block">Chiều dài
          <input aria-label="Chiều dài đường" type="number" min={8} max={9999} className={control} value={Math.round(object.w)}
            onChange={(e) => { const n = Number(e.target.value); if (n >= 8) onUpdate({ w: n }); }} /></label>
        <label className="block">Chiều rộng
          <input aria-label="Chiều rộng đường" type="number" min={8} max={400} className={control} value={Math.round(width)} onChange={(e) => setWidth(Number(e.target.value))} /></label>
      </div>
      {!isLinear(p.kind) && p.kind !== 'arrow' && p.kind !== 'entrance' && (
        <fieldset className="space-y-1">
          <legend className="text-slate-500">Nhánh nối</legend>
          <div className="grid grid-cols-4 gap-1">
            {(Object.keys(ARM_LABEL) as (keyof typeof ARM_LABEL)[]).map((k) => (
              <label key={k} className="flex items-center gap-1"><input type="checkbox" aria-label={`Nhánh ${ARM_LABEL[k]}`} checked={p.arms[k]}
                onChange={(e) => setNav({ arms: { ...p.arms, [k]: e.target.checked } })} />{ARM_LABEL[k]}</label>
            ))}
          </div>
        </fieldset>
      )}
      {p.kind !== 'entrance' && (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-1 items-end">
          <label className="block">Hướng mũi tên
            <select aria-label="Hướng mũi tên" className={control} value={p.arrow} onChange={(e) => setNav({ arrow: e.target.value as NavArrow })}>
              {(Object.keys(ARROW_LABEL) as NavArrow[]).map((a) => <option key={a} value={a}>{ARROW_LABEL[a]}</option>)}
            </select></label>
          <button type="button" className="h-7 px-2 rounded border border-slate-200 bg-white" disabled={p.arrow === 'none' || p.arrow === 'both'}
            onClick={() => setNav({ arrow: p.arrow === 'forward' ? 'backward' : 'forward' })}>Đảo</button>
        </div>
      )}
      {p.kind === 'entrance' && (
        <label className="block">Loại lối
          <select aria-label="Loại lối vào/ra" className={control} value={p.entrance ?? 'both'} onChange={(e) => setNav({ entrance: e.target.value as NavParams['entrance'] })}>
            <option value="in">Lối vào</option><option value="out">Lối ra</option><option value="both">Vào / ra</option>
          </select></label>
      )}
      <label className="block">Màu
        <select aria-label="Màu đường đi" className={control} value={p.color} onChange={(e) => setNav({ color: e.target.value as NavColor })}>
          {(Object.keys(NAV_PALETTE) as NavColor[]).map((c) => <option key={c} value={c}>{NAV_PALETTE[c].label}</option>)}
        </select></label>
      {p.kind !== 'arrow' && p.kind !== 'entrance' && (
        <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Đường tâm" checked={p.centerLine} onChange={(e) => setNav({ centerLine: e.target.checked })} /> Đường tâm nét đứt</label>
      )}
      <div className="pt-1 border-t border-slate-100 space-y-1">
        <div className="text-slate-500">Nguồn: <span className="text-slate-800" data-nav-source-label="">{SOURCE_LABEL[p.source]}</span></div>
        {p.note && <div className="text-[10px] text-slate-400">{p.note}</div>}
        <label className="flex items-center gap-1.5"><input type="checkbox" aria-label="Tuyến demo" checked={p.source === 'demo'}
          onChange={(e) => setNav({ source: e.target.checked ? 'demo' : p.source === 'demo' ? 'user' : p.source })} /> Đánh dấu tuyến demo (chưa xác minh)</label>
      </div>
      {p.kind !== 'arrow' && p.kind !== 'entrance' && (
        <div className="space-y-1">
          <button type="button" className={control} onClick={() => {
            const next = snapNavObject(layout, object.id, 60);
            if (next === layout) setMsg('Không có đầu nối nào trong phạm vi 60px.');
            else { onReplace(next); setMsg('Đã nối với đầu đường gần nhất.'); }
          }}>Nối với đường gần nhất</button>
          <div className="text-[10px] text-slate-500" data-nav-connections={connections}>{connections ? `${connections} điểm nối với đường khác` : 'Chưa nối với đường khác'} · {NAV_KIND_LABEL[p.kind]}</div>
        </div>
      )}
      {msg && <p role="status" className="text-emerald-700">{msg}</p>}
    </section>
  );
};
