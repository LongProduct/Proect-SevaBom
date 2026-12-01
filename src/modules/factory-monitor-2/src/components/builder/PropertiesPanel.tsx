import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { CanvasObject } from './builderTypes';
import { OBJECT_CATALOG } from '../object-library';

interface Props {
  selected: CanvasObject[];
  onUpdate: (updates: (Partial<CanvasObject> & { id: string })[]) => void;
}

function NumberInput({ label, value, onChange, min, max, step = 1 }: {
  label: string; value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number;
}) {
  const [local, setLocal] = useState(String(Math.round(value)));
  useEffect(() => { setLocal(String(Math.round(value))); }, [value]);
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10px] text-slate-500">{label}</span>
      <input
        type="number"
        value={local}
        min={min}
        max={max}
        step={step}
        onChange={e => setLocal(e.target.value)}
        onBlur={() => {
          const n = Number(local);
          if (!isNaN(n)) {
            const clamped = min !== undefined ? Math.max(min, max !== undefined ? Math.min(max, n) : n) : n;
            onChange(clamped);
          }
        }}
        className="h-7 w-full px-2 rounded border border-slate-200 bg-white text-xs font-mono-tabular"
      />
    </label>
  );
}

function TextInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-0.5">
      <span className="text-[10px] text-slate-500">{label}</span>
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        className="h-7 w-full px-2 rounded border border-slate-200 bg-white text-xs"
      />
    </label>
  );
}

export const PropertiesPanel: React.FC<Props> = ({ selected, onUpdate }) => {
  const updateAll = useCallback((patch: Partial<CanvasObject>) => {
    onUpdate(selected.map(o => ({ ...patch, id: o.id })));
  }, [selected, onUpdate]);

  const updateOne = useCallback((id: string, patch: Partial<CanvasObject>) => {
    onUpdate([{ ...patch, id }]);
  }, [onUpdate]);

  if (selected.length === 0) {
    return (
      <div className="w-56 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
        <div className="px-3 py-2 border-b border-slate-200">
          <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Properties</div>
        </div>
        <div className="flex-1 flex items-center justify-center p-4 text-xs text-slate-400 text-center">
          Chọn object để xem thuộc tính
        </div>
      </div>
    );
  }

  const isSingle = selected.length === 1;
  const obj = selected[0];
  const catalogItem = OBJECT_CATALOG.find(c => c.id === obj.typeId);

  // For multi-select, show aggregated values
  const minX = Math.min(...selected.map(o => o.x));
  const minY = Math.min(...selected.map(o => o.y));
  const allLocked = selected.every(o => o.locked);
  const allHidden = selected.every(o => o.hidden);

  return (
    <div className="w-56 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 shrink-0">
        <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Properties</div>
        {isSingle && catalogItem && (
          <div className="text-[10px] text-slate-500 mt-0.5 truncate">{catalogItem.name}</div>
        )}
        {!isSingle && (
          <div className="text-[10px] text-slate-500 mt-0.5">{selected.length} objects selected</div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto mes-scroll p-3 space-y-4">
        {/* Visibility & Lock */}
        <div>
          <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
            <ChevronRight className="w-3 h-3" /> Hiển thị
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => updateAll({ hidden: !allHidden })}
              className={`flex-1 flex items-center justify-center gap-1 h-7 rounded border text-xs transition-colors ${
                allHidden ? 'border-slate-400 bg-slate-100 text-slate-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {allHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {allHidden ? 'Ẩn' : 'Hiện'}
            </button>
            <button
              type="button"
              onClick={() => updateAll({ locked: !allLocked })}
              className={`flex-1 flex items-center justify-center gap-1 h-7 rounded border text-xs transition-colors ${
                allLocked ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {allLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {allLocked ? 'Khóa' : 'Mở'}
            </button>
          </div>
        </div>

        {/* Position */}
        <div>
          <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
            <ChevronRight className="w-3 h-3" /> Vị trí
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <NumberInput
              label="X"
              value={isSingle ? obj.x : minX}
              min={0}
              onChange={v => {
                if (isSingle) updateOne(obj.id, { x: v });
                else {
                  const dx = v - minX;
                  updateAll({} as Partial<CanvasObject>);
                  onUpdate(selected.map(o => ({ id: o.id, x: o.x + dx })));
                }
              }}
            />
            <NumberInput
              label="Y"
              value={isSingle ? obj.y : minY}
              min={0}
              onChange={v => {
                if (isSingle) updateOne(obj.id, { y: v });
                else {
                  const dy = v - minY;
                  onUpdate(selected.map(o => ({ id: o.id, y: o.y + dy })));
                }
              }}
            />
          </div>
        </div>

        {/* Size (single only) */}
        {isSingle && (
          <div>
            <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> Kích thước
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <NumberInput label="W" value={obj.w} min={12} onChange={v => updateOne(obj.id, { w: v })} />
              <NumberInput label="H" value={obj.h} min={12} onChange={v => updateOne(obj.id, { h: v })} />
            </div>
            <div className="mt-1.5">
              <NumberInput label="Rotation (°)" value={obj.rotation} min={0} max={359} step={5} onChange={v => updateOne(obj.id, { rotation: v })} />
            </div>
          </div>
        )}

        {/* Label (single only) */}
        {isSingle && (
          <div>
            <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> Nhãn
            </div>
            <TextInput
              label="Label"
              value={obj.label ?? ''}
              onChange={v => updateOne(obj.id, { label: v || undefined })}
            />
          </div>
        )}

        {/* Layer / Z-index (single) */}
        {isSingle && (
          <div>
            <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
              <ChevronRight className="w-3 h-3" /> Layer
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <NumberInput label="Z-index" value={obj.zIndex} min={0} onChange={v => updateOne(obj.id, { zIndex: v })} />
              <label className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-500">Layer</span>
                <select
                  value={obj.layer}
                  onChange={e => updateOne(obj.id, { layer: e.target.value as CanvasObject['layer'] })}
                  className="h-7 px-2 rounded border border-slate-200 bg-white text-xs"
                >
                  <option value="PHYSICAL">Physical</option>
                  <option value="PRODUCTION">Production</option>
                  <option value="RUNTIME">Runtime</option>
                </select>
              </label>
            </div>
          </div>
        )}

        {/* Business ref info */}
        {isSingle && obj.businessRef && (
          <div className="p-2 rounded bg-blue-50 border border-blue-200 text-[10px] text-blue-900">
            <div className="font-semibold">Business mapping</div>
            <div className="mt-0.5 text-blue-700">{obj.businessRef.type}: {obj.businessRef.id}</div>
          </div>
        )}
      </div>
    </div>
  );
};
