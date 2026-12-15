import React, { useCallback, useEffect, useState } from 'react';
import { ChevronRight, Eye, EyeOff, Lock, Unlock } from '../../shared-icons';
import { CanvasObject } from './builderTypes';
import { OBJECT_CATALOG } from '../object-library';
import { MACHINE_ELEMENT_TYPES, variantForElementType } from '../../utils/machineTypes';
import { MACHINE_LIBRARY_VARIANT } from '../object-library/MachineV2';
import { MACHINE_V2_CATALOG } from '../object-library/machineV2Assets';
import { canvasDisplayLabel } from './CanvasEditor';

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

const ELEMENT_TYPE_NAME: Record<string, string> = {
  WALL: 'Tường', ROOM: 'Phòng', PILLAR: 'Cột', DOOR: 'Cửa', ROLLER_DOOR: 'Cửa cuốn', SINK: 'Bồn rửa tay', AMANO: 'Amano',
  ARROW_UP: 'Hướng lối đi', DIRECTIONAL_AISLE: 'Hướng lối đi', SUPERVISOR_DESK: 'Bàn tổ trưởng', TRANSFER_TABLE: 'Bàn trung chuyển',
  SORTING_TABLE: 'Bàn lựa hàng', RESTROOM: 'Khu vệ sinh', RACK: 'Kệ / tủ', STAIRS: 'Cầu thang', EMERGENCY_EXIT: 'Cửa thoát hiểm',
  AREA: 'Khu vực', CABINET: 'Tủ', LASER_UNIT: 'Máy Laser', POLISHING_MACHINE: 'Máy đánh bóng', CASTING_MACHINE: 'Máy đúc',
  GENERIC_MACHINE: 'Máy chưa xác định', FURNACE: 'Lò nung', DRYING_UNIT: 'Máy sấy', ULTRASONIC_UNIT: 'Máy siêu âm',
  SPRAY_STATION: 'Trạm xịt', MIXING_UNIT: 'Máy khuấy', HOT_WATER_TANK: 'Bể nước nóng', OVERFLOW_TANK: 'Bồn tràn',
  STORAGE_TANK: 'Bồn chứa', BOMB_CAGE: 'Lồng bom', CUTTING_STATION: 'Bàn cắt ru', QC_WORKBENCH: 'Bàn QC', PACKING_TABLE: 'Bàn đóng gói',
  SINGLE_BENCH: 'Bàn thao tác', DOUBLE_BENCH: 'Bàn đôi', LINE_AREA: 'Khu vực Line', SEAT_SLOT: 'Vị trí Seat',
  HTJ_CNC: 'HTJ CNC', HTJ_WIRE_CHAIN: 'HTJ Dây', WIRE_DRAWING: 'Máy kéo dây', ROLLING_MILL: 'Máy cán vàng',
  WIRE_WELDER: 'Máy hàn dây', FORMING_MACHINE: 'Máy tạo hình', PUK_MACHINE: 'Máy PUK', CUTTING_MACHINE: 'Máy cắt ru',
  WAX_INJECTOR: 'Máy bơm sáp', RESIN_PRINTER: 'Máy Resin',
};
// Machine Library V2 names win for the 24 machine types.
for (const t of MACHINE_ELEMENT_TYPES) {
  const v = variantForElementType(t);
  const info = MACHINE_V2_CATALOG.find((m) => m.variant === v);
  if (info) ELEMENT_TYPE_NAME[t] = info.name;
}
const MACHINE_LIBRARY_IDS = OBJECT_CATALOG.filter((c) => MACHINE_LIBRARY_VARIANT[c.id]);
const KIND_NAME: Record<string, string> = { bench: 'Bàn sản xuất', seat: 'Vị trí Seat', wc: 'Cụm Workcenter', line: 'Khung Line', zone: 'Khu vực' };

function objectTypeName(o: CanvasObject): string {
  const kind = o.config?.sourceKind as string | undefined;
  if (kind === 'element') return ELEMENT_TYPE_NAME[(o.config?.source as { type?: string })?.type ?? ''] ?? 'Vật thể';
  if (kind) return KIND_NAME[kind] ?? kind;
  return OBJECT_CATALOG.find((c) => c.id === o.typeId)?.name ?? o.typeId;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    <div className="text-[10px] font-semibold text-slate-700 uppercase tracking-wide mb-1.5 flex items-center gap-1">
      <ChevronRight className="w-3 h-3" /> {title}
    </div>
    {children}
  </div>
);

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
          <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Thuộc tính</div>
        </div>
        <div className="flex-1 flex items-center justify-center p-4 text-xs text-slate-400 text-center">
          Chọn vật thể để xem thuộc tính
        </div>
      </div>
    );
  }

  const isSingle = selected.length === 1;
  const obj = selected[0];
  const src = obj.config?.source as { type?: string } | undefined;
  const isMachineElement = obj.config?.sourceKind === 'element' && MACHINE_ELEMENT_TYPES.includes(src?.type as never);
  const minX = Math.min(...selected.map(o => o.x));
  const minY = Math.min(...selected.map(o => o.y));
  const allLocked = selected.every(o => o.locked);
  const allHidden = selected.every(o => o.hidden);

  return (
    <div className="w-56 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden" data-testid="properties-panel">
      <div className="px-3 py-2 border-b border-slate-200 shrink-0">
        <div className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide">Thuộc tính</div>
        <div className="text-[10px] text-slate-500 mt-0.5 truncate">
          {isSingle ? objectTypeName(obj) : `${selected.length} vật thể đang chọn`}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto mes-scroll p-3 space-y-4">
        {isSingle && (
          <Section title="Tên hiển thị">
            <TextInput
              label="Tên hiển thị"
              value={obj.displayName ?? canvasDisplayLabel(obj) ?? ''}
              onChange={v => updateOne(obj.id, { displayName: v || undefined })}
            />
            <p className="mt-1 text-[10px] text-slate-400">F2 hoặc double-click trên canvas để đổi nhanh. Không đổi mapping hay mã nghiệp vụ.</p>
          </Section>
        )}

        {isSingle && (
          <Section title="Loại vật thể">
            {isMachineElement ? (
              <label className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-500">Loại máy</span>
                <select
                  aria-label="Loại máy"
                  value={src?.type}
                  onChange={e => updateOne(obj.id, { config: { ...obj.config, source: { ...(obj.config?.source as object), type: e.target.value } } })}
                  className="h-7 px-2 rounded border border-slate-200 bg-white text-xs"
                >
                  {MACHINE_ELEMENT_TYPES.map(t => <option key={t} value={t}>{ELEMENT_TYPE_NAME[t] ?? t}</option>)}
                </select>
                <span className="text-[10px] text-slate-400">Đổi hình máy, giữ nguyên Workcenter / Seat.</span>
              </label>
            ) : MACHINE_LIBRARY_VARIANT[obj.typeId] ? (
              <label className="flex flex-col gap-0.5">
                <span className="text-[10px] text-slate-500">Loại máy</span>
                <select aria-label="Loại máy" value={obj.typeId}
                  onChange={e => updateOne(obj.id, { typeId: e.target.value })}
                  className="h-7 px-2 rounded border border-slate-200 bg-white text-xs">
                  {MACHINE_LIBRARY_IDS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <span className="text-[10px] text-slate-400">Đổi hình máy, giữ nguyên ID và mapping.</span>
              </label>
            ) : (
              <div className="text-xs text-slate-800">{objectTypeName(obj)}</div>
            )}
          </Section>
        )}

        {isSingle && (
          <Section title="Kích thước & góc xoay">
            <div className="grid grid-cols-2 gap-1.5">
              <NumberInput label="Rộng" value={obj.w} min={12} onChange={v => updateOne(obj.id, { w: v })} />
              <NumberInput label="Cao" value={obj.h} min={12} onChange={v => updateOne(obj.id, { h: v })} />
            </div>
            <div className="mt-1.5">
              <NumberInput label="Góc xoay (°)" value={obj.rotation} min={0} max={359} step={5} onChange={v => updateOne(obj.id, { rotation: v })} />
            </div>
          </Section>
        )}

        <Section title="Hiển thị">
          <div className="flex gap-2">
            <button type="button" onClick={() => updateAll({ hidden: !allHidden })}
              className={`flex-1 flex items-center justify-center gap-1 h-7 rounded border text-xs transition-colors ${
                allHidden ? 'border-slate-400 bg-slate-100 text-slate-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
              {allHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {allHidden ? 'Đang ẩn' : 'Đang hiện'}
            </button>
            <button type="button" onClick={() => updateAll({ locked: !allLocked })}
              className={`flex-1 flex items-center justify-center gap-1 h-7 rounded border text-xs transition-colors ${
                allLocked ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}>
              {allLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              {allLocked ? 'Đã khóa' : 'Không khóa'}
            </button>
          </div>
        </Section>

        <details className="group" data-testid="properties-advanced">
          <summary className="cursor-pointer text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Nâng cao</summary>
          <div className="mt-2 space-y-3">
            <div className="grid grid-cols-2 gap-1.5">
              <NumberInput label="X" value={isSingle ? obj.x : minX} min={0}
                onChange={v => (isSingle ? updateOne(obj.id, { x: v }) : onUpdate(selected.map(o => ({ id: o.id, x: o.x + (v - minX) }))))} />
              <NumberInput label="Y" value={isSingle ? obj.y : minY} min={0}
                onChange={v => (isSingle ? updateOne(obj.id, { y: v }) : onUpdate(selected.map(o => ({ id: o.id, y: o.y + (v - minY) }))))} />
            </div>
            {isSingle && (
              <>
                <div className="grid grid-cols-2 gap-1.5">
                  <NumberInput label="Thứ tự lớp (Z)" value={obj.zIndex} min={0} onChange={v => updateOne(obj.id, { zIndex: v })} />
                  <label className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-500">Lớp</span>
                    <select value={obj.layer} aria-label="Lớp"
                      onChange={e => updateOne(obj.id, { layer: e.target.value as CanvasObject['layer'] })}
                      className="h-7 px-2 rounded border border-slate-200 bg-white text-xs">
                      <option value="PHYSICAL">Mặt bằng</option>
                      <option value="PRODUCTION">Sản xuất</option>
                      <option value="RUNTIME">Runtime</option>
                    </select>
                  </label>
                </div>
                <TextInput label="Nhãn nguồn / mã" value={obj.label ?? ''} onChange={v => updateOne(obj.id, { label: v || undefined })} />
                <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1 text-[10px]">
                  <dt className="text-slate-500">ID</dt><dd className="font-mono-tabular text-slate-700 break-all">{obj.id}</dd>
                  <dt className="text-slate-500">Type</dt><dd className="font-mono-tabular text-slate-700 break-all">{obj.typeId}</dd>
                  {obj.businessRef && (<><dt className="text-slate-500">Mapping</dt><dd className="font-mono-tabular text-slate-700 break-all">{obj.businessRef.type}: {obj.businessRef.id}</dd></>)}
                </dl>
              </>
            )}
          </div>
        </details>
      </div>
    </div>
  );
};
