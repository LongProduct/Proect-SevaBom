import React from 'react';
import { PhysicalElement, PhysicalBench, PhysicalElementType } from '../types/mes';
import { LibraryObjectBox } from './object-library/renderLibraryObject';
import { MACHINE_ELEMENT_LIBRARY } from '../utils/machineTypes';
import { WorkstationV2Object } from './object-library/WorkstationV2';

/** Physical element types drawn by the shared Object Library component. */
export const ELEMENT_LIBRARY_TYPE: Partial<Record<PhysicalElementType, string>> = {
  ROOM: 'room-container', RESTROOM: 'restroom', TRANSFER_TABLE: 'transfer-table',
  SORTING_TABLE: 'sorting-table', ARROW_UP: 'directional-aisle', DIRECTIONAL_AISLE: 'directional-aisle',
  STAIRS: 'stairs', EMERGENCY_EXIT: 'emergency-exit', PARTITION_WALL: 'partition-wall', AREA: 'zone',
  LINE_AREA: 'zone', SEAT_SLOT: 'empty-seat', CABINET: 'cabinet', CUTTING_STATION: 'cutting-station',
  QC_WORKBENCH: 'qc-workbench', PACKING_TABLE: 'packing-table', SINGLE_BENCH: 'single-workbench',
  DOUBLE_BENCH: 'double-workbench', SUPERVISOR_DESK: 'supervisor-desk', RACK: 'bag-storage-rack',
  // all 24 machine types → Machine Library V2
  ...MACHINE_ELEMENT_LIBRARY,
};

/** Seat count drawn on a workbench: explicit Builder config, else one position per ~70 px of length. */
function workstationDefaults(el: PhysicalElement): Record<string, unknown> {
  if (el.workstation) return { ...el.workstation };
  if (el.type === 'SINGLE_BENCH' || el.type === 'QC_WORKBENCH' || el.type === 'CUTTING_STATION' || el.type === 'DOUBLE_BENCH') {
    const n = Math.max(1, Math.round(Math.max(el.w, el.h) / 70));
    return el.type === 'DOUBLE_BENCH' ? { seatsA: n, seatsB: n } : { seatsA: n };
  }
  return {};
}

function elementTitle(el: PhysicalElement): string | undefined {
  const parts = [el.label, el.areaLabel, el.lineLabel].filter(Boolean) as string[];
  if (el.type === 'SEAT_SLOT') parts.unshift('Seat chưa mapping');
  else if (el.unmapped) parts.push('chưa mapping');
  if (el.inferredFromArea) parts.push('loại thiết bị suy ra theo tên khu vực');
  return parts.length ? parts.join(' · ') : undefined;
}
export const PhysicalElementView: React.FC<{
  el: PhysicalElement;
  offsetX: number;
  offsetY: number;
  showDimensions: boolean;
}> = React.memo(({ el, offsetX, offsetY, showDimensions }) => {
  const left = offsetX + el.x;
  const top = offsetY + el.y;

  const libType = ELEMENT_LIBRARY_TYPE[el.type];
  if (libType) {
    const label = el.type === 'LINE_AREA' ? `${el.label ?? 'Line'} · chưa mapping Line` : el.type === 'SEAT_SLOT' ? undefined : el.label;
    return (
      <div style={{ left, top, width: el.w, height: el.h }} className="absolute pointer-events-auto" data-element-type={el.type}>
        <LibraryObjectBox typeId={libType} w={el.w} h={el.h} label={label} title={elementTitle(el)}
          config={{ unmapped: el.unmapped, ...workstationDefaults(el) }} />
      </div>
    );
  }

  switch (el.type) {
    case 'WALL':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute bg-slate-700 pointer-events-none"
        />
      );
    case 'PILLAR':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          title="Cột kết cấu"
          className="absolute bg-slate-400/80 border-[1.5px] border-slate-700 pointer-events-none"
        />
      );
    case 'ROOM':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border-2 border-slate-700 bg-slate-50/70 flex items-center justify-center pointer-events-none"
        >
          {el.label && (
            <span className="font-display font-bold text-2xl tracking-wider text-slate-700">
              {el.label}
            </span>
          )}
        </div>
      );
    case 'ROLLER_DOOR':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute bg-slate-600 border border-slate-800 flex items-center justify-center pointer-events-none"
        >
          {el.label && (
            <span className="absolute top-full mt-0.5 text-[10px] font-medium text-slate-700 whitespace-nowrap">
              {el.label}
            </span>
          )}
        </div>
      );
    case 'DOOR':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute bg-amber-50 border border-slate-700 flex items-center justify-center pointer-events-none"
        >
          {el.label && (
            <span className="text-[10px] font-medium text-slate-700 whitespace-nowrap">
              {el.label}
            </span>
          )}
        </div>
      );
    case 'SINK':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border-[1.5px] border-slate-700 bg-sky-50/60 flex items-center justify-center pointer-events-none"
        >
          <span
            className={`text-[10px] font-medium text-slate-700 whitespace-nowrap ${
              el.orientation === 'VERTICAL' ? '-rotate-90' : ''
            }`}
          >
            {el.label ?? 'Bồn rửa tay'}
          </span>
        </div>
      );
    case 'AMANO':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border border-slate-700 bg-white flex items-center justify-center pointer-events-none"
        >
          <span className="text-[10px] font-medium text-slate-800">{el.label ?? 'Amano'}</span>
        </div>
      );
    case 'RESTROOM':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border border-slate-600 bg-slate-100/80 flex items-center justify-around px-2 pointer-events-none"
        >
          <span className="w-3 h-3 rounded-full border border-slate-500" />
          <span className="w-px h-full bg-slate-400" />
          <span className="w-3 h-3 rounded-full border border-slate-500" />
          <span className="w-px h-full bg-slate-400" />
          <span className="w-3 h-3 rounded-full border border-slate-500" />
        </div>
      );
    case 'ARROW_UP':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute flex items-center justify-center pointer-events-none"
        >
          <svg
            viewBox="0 0 28 100"
            className="w-full h-full text-slate-700"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          >
            <path d="M14 94 V12 M4 24 L14 8 L24 24" />
          </svg>
        </div>
      );
    case 'SUPERVISOR_DESK':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border-[1.5px] border-slate-800 bg-amber-50/70 flex items-center justify-center pointer-events-none"
        >
          <span className="text-[11px] font-medium text-slate-900">
            {el.label ?? 'Bàn tổ trưởng'}
          </span>
        </div>
      );
    case 'TRANSFER_TABLE':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border-[1.5px] border-slate-700 bg-slate-50 flex items-center justify-center pointer-events-none"
        >
          <span className="-rotate-90 text-[10px] text-slate-700 whitespace-nowrap">
            {el.label ?? 'Bàn trung chuyển'}
          </span>
        </div>
      );
    case 'SORTING_TABLE':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border-[1.5px] border-slate-800 bg-white flex items-center justify-center pointer-events-none"
        >
          <span className="text-[10px] font-medium text-slate-800">
            {el.label ?? 'Bàn lựa hàng'}
          </span>
        </div>
      );
    case 'RACK':
      return (
        <div
          style={{ left, top, width: el.w, height: el.h }}
          className="absolute border border-slate-700 bg-slate-100/70 flex items-center justify-center pointer-events-none"
        >
          {el.label && (
            <span className="text-[9px] text-slate-600 text-center px-1">{el.label}</span>
          )}
        </div>
      );
    case 'DIMENSION':
      return null;
    default:
      return null;
  }
});

/**
 * CAD Layer 1 Renderer: Physical Bench / Table divided into CAD rows x cols cells
 */
export const PhysicalBenchView: React.FC<{
  bench: PhysicalBench;
  offsetX: number;
  offsetY: number;
}> = React.memo(({ bench, offsetX, offsetY }) => {
  if (bench.workstation) return <div style={{position:'absolute',left:offsetX+bench.x,top:offsetY+bench.y,pointerEvents:'none'}}>
    <WorkstationV2Object kind={bench.workstation.workstationKind ?? (bench.cols>1?'double':'single')}
      width={bench.w} height={bench.h} seatsA={bench.workstation.seatsA} seatsB={bench.workstation.seatsB} />
  </div>;
  const cells = bench.rows * bench.cols;
  return (
    <div
      style={{
        left: offsetX + bench.x,
        top: offsetY + bench.y,
        width: bench.w,
        height: bench.h,
        gridTemplateColumns: `repeat(${bench.cols}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${bench.rows}, minmax(0, 1fr))`,
      }}
      title={bench.wcId ? bench.label : `${bench.label}${bench.lineLabel ? ` · ${bench.lineLabel}` : ''} · chưa mapping Workcenter`}
      data-bench-unmapped={bench.wcId ? undefined : ''}
      className={`absolute grid border-[1.5px] border-slate-800 bg-white/95 ${bench.wcId ? 'pointer-events-none' : 'pointer-events-auto'}`}
    >
      {Array.from({ length: cells }).map((_, idx) => (
        <div
          key={idx}
          className="border border-slate-400/80 flex items-center justify-center overflow-hidden px-0.5"
        >
          {/* process name is shown once per cluster (WC header); unmapped benches label their first cell only */}
          {!bench.wcId && idx === 0 && (
            <span
              className={`text-[10px] font-medium text-slate-800 leading-none select-none ${
                bench.w < 68 && bench.h > 140 ? '-rotate-90 whitespace-nowrap' : 'truncate'
              }`}
            >
              {bench.label}
            </span>
          )}
        </div>
      ))}
    </div>
  );
});
