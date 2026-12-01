import React from 'react';
import { Box, X } from 'lucide-react';
import { Floor, ProductionLine, Seat, Workcenter } from '../../types/mes';

export interface SelectedPhysicalObject {
  id: string;
  kind: 'element' | 'bench' | 'zone' | 'library';
  type: string;
  label?: string;
  x: number; y: number; w: number; h: number;
  rotation?: number;
  areaLabel?: string;
  lineLabel?: string;
  wcId?: string;
  seatId?: string;
  inferredFromArea?: boolean;
  rows?: number;
  cols?: number;
}

const TYPE_LABEL: Record<string, string> = {
  WALL: 'Tường', ROOM: 'Phòng', PILLAR: 'Cột', DOOR: 'Cửa', ROLLER_DOOR: 'Cửa cuốn', SINK: 'Bồn rửa tay', AMANO: 'Amano',
  ARROW_UP: 'Hướng lối đi', DIRECTIONAL_AISLE: 'Hướng lối đi', SUPERVISOR_DESK: 'Bàn tổ trưởng', TRANSFER_TABLE: 'Bàn trung chuyển',
  SORTING_TABLE: 'Bàn lựa hàng', RESTROOM: 'Khu vệ sinh', RACK: 'Kệ / tủ', STAIRS: 'Cầu thang', EMERGENCY_EXIT: 'Cửa thoát hiểm',
  AREA: 'Khu vực', CABINET: 'Tủ', LASER_UNIT: 'Máy Laser', POLISHING_MACHINE: 'Máy đánh bóng', CASTING_MACHINE: 'Máy đúc',
  GENERIC_MACHINE: 'Thiết bị (chưa xác định loại)', FURNACE: 'Lò nung', DRYING_UNIT: 'Máy sấy', ULTRASONIC_UNIT: 'Máy siêu âm',
  SPRAY_STATION: 'Trạm xịt', MIXING_UNIT: 'Máy khuấy', HOT_WATER_TANK: 'Bể nước nóng', OVERFLOW_TANK: 'Bồn tràn',
  STORAGE_TANK: 'Bồn chứa', BOMB_CAGE: 'Lồng bom', CUTTING_STATION: 'Bàn cắt ru', QC_WORKBENCH: 'Bàn QC', PACKING_TABLE: 'Bàn đóng gói',
  SINGLE_BENCH: 'Bàn thao tác', DOUBLE_BENCH: 'Bàn đôi', BENCH: 'Bàn thao tác (bench)',
};

/** Info panel for non-business physical objects (and the production objects behind a WC). */
export const PhysicalObjectDetailPanel: React.FC<{
  object: SelectedPhysicalObject;
  floor: Floor | undefined;
  mmPerPx?: number;
  workcenter: Workcenter | undefined;
  line: ProductionLine | undefined;
  seat: Seat | undefined;
  onOpenWorkcenter: (wc: Workcenter) => void;
  onOpenSeat: (seat: Seat) => void;
  onClose: () => void;
}> = ({ object: o, floor, mmPerPx, workcenter, line, seat, onOpenWorkcenter, onOpenSeat, onClose }) => {
  const mm = (v: number) => mmPerPx ? `${Math.round((v * mmPerPx) / 10) * 10} mm` : `${v} px`;
  const production = Boolean(workcenter);
  return (
    <aside aria-label="Chi tiết vật thể" data-testid="physical-detail"
      className="w-88 bg-white border-l border-slate-200 flex flex-col shrink-0 overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="min-w-0 flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 shrink-0">
            <Box className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-slate-500">Vật thể mặt bằng · {TYPE_LABEL[o.type] ?? o.type}</div>
            <h2 className="text-sm font-display font-semibold text-slate-900 truncate">{o.label || TYPE_LABEL[o.type] || o.type}</h2>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="Đóng chi tiết vật thể" className="p-1.5 rounded hover:bg-slate-100 text-slate-500">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-4 space-y-4 text-xs overflow-y-auto mes-scroll">
        <dl className="grid grid-cols-2 gap-y-2 gap-x-3">
          <dt className="text-slate-500">Mã vật thể</dt><dd className="font-mono-tabular text-right text-slate-900 truncate">{o.id}</dd>
          <dt className="text-slate-500">Tầng</dt><dd className="text-right text-slate-900">{floor ? `${floor.shortLabel} · ${floor.name}` : '—'}</dd>
          <dt className="text-slate-500">Khu vực / Line (bản vẽ)</dt><dd className="text-right text-slate-900">{o.lineLabel ?? o.areaLabel ?? '—'}</dd>
          <dt className="text-slate-500">Kích thước</dt><dd className="font-mono-tabular text-right text-slate-900">{mm(o.w)} × {mm(o.h)}</dd>
          <dt className="text-slate-500">Vị trí canvas</dt><dd className="font-mono-tabular text-right text-slate-900">{o.x}, {o.y}{o.rotation ? ` · ${o.rotation}°` : ''}</dd>
          {o.rows ? (<><dt className="text-slate-500">Ô bàn</dt><dd className="font-mono-tabular text-right text-slate-900">{o.rows} × {o.cols}</dd></>) : null}
        </dl>
        {production ? (
          <div className="p-3 rounded-md border border-slate-200 space-y-2">
            <div className="text-[11px] text-slate-500">Mapping nghiệp vụ</div>
            <button type="button" onClick={() => workcenter && onOpenWorkcenter(workcenter)}
              className="w-full text-left px-2 py-1.5 rounded border border-slate-200 hover:bg-slate-50">
              <div className="font-mono-tabular text-slate-900">{workcenter!.code}</div>
              <div className="text-[11px] text-slate-500">{workcenter!.name}{line ? ` · ${line.name}` : ''} · {workcenter!.executionMode}</div>
            </button>
            {seat && (
              <button type="button" onClick={() => onOpenSeat(seat)}
                className="w-full text-left px-2 py-1.5 rounded border border-slate-200 hover:bg-slate-50">
                <div className="font-mono-tabular text-slate-900">{seat.code}</div>
                <div className="text-[11px] text-slate-500">Seat tại vị trí máy · {seat.bags.length} Bag</div>
              </button>
            )}
          </div>
        ) : (
          <p className="p-3 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
            Vật thể kiến trúc / phụ trợ: chỉ hiển thị thông tin hình học, không áp dụng nghiệp vụ sản xuất (Bag, nhân sự, máy).
          </p>
        )}
        {o.inferredFromArea && (
          <p className="text-[11px] text-amber-700">Loại thiết bị suy ra theo tên khu vực trên bản vẽ, chưa xác minh.</p>
        )}
        <p className="text-[11px] text-slate-400">Dữ liệu master là mock demo, sinh từ mặt bằng PDF.</p>
      </div>
    </aside>
  );
};
