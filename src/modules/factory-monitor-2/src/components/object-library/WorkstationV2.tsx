import React, { createContext, useContext, useId } from 'react';
import { ObjectFrame } from './ObjectFrame';
import { FactoryObjectBaseProps } from './types';

/**
 * SEVAGO Factory Workstation Library V2 — 10 production furniture components in the
 * illustrated 2D top-down style of Machine Library V2 (same casing/shadow, white,
 * light grey and blue-grey palette). Drawings are parametric: they are laid out on the
 * real footprint (no viewBox scaling, so aspect ratio and physical size are kept) and
 * auto-orient along the long axis. Furniture has no execution status.
 */

export type WorkstationKind =
  | 'single' | 'double' | 'assembly' | 'supervisor' | 'rack'
  | 'cutting' | 'transfer' | 'sorting' | 'qc' | 'packing';

/** Business capability of a library component (drives Builder/Monitor behaviour). */
export type ObjectCapability = 'PRODUCTION_WORKSTATION' | 'MACHINE_EQUIPMENT' | 'WIP_STORAGE' | 'MANAGEMENT' | 'SUPPORT';

export const CAPABILITY_LABEL: Record<ObjectCapability, string> = {
  PRODUCTION_WORKSTATION: 'Production Workstation',
  MACHINE_EQUIPMENT: 'Machine Equipment',
  WIP_STORAGE: 'WIP Storage',
  MANAGEMENT: 'Management Workstation',
  SUPPORT: 'Phụ trợ',
};

export interface WorkstationInfo { kind: WorkstationKind; id: string; name: string; capability: ObjectCapability; note: string }

/** The 10 components, their library id and capability. */
export const WORKSTATION_V2_CATALOG: WorkstationInfo[] = [
  { kind: 'single', id: 'single-workbench', name: 'Bàn thao tác 1 mặt', capability: 'PRODUCTION_WORKSTATION', note: 'Seat một phía, tham số hóa số Seat / khoảng cách / hướng ngồi.' },
  { kind: 'double', id: 'double-workbench', name: 'Bàn thao tác 2 mặt', capability: 'PRODUCTION_WORKSTATION', note: 'Vách ngăn giữa, Seat hai phía (A/B) tham số hóa.' },
  { kind: 'assembly', id: 'assembly-bench', name: 'Bàn lắp ráp', capability: 'PRODUCTION_WORKSTATION', note: 'Tấm gá và khay linh kiện.' },
  { kind: 'supervisor', id: 'supervisor-desk', name: 'Bàn tổ trưởng', capability: 'MANAGEMENT', note: 'Gán tổ trưởng; không tạo Seat sản xuất.' },
  { kind: 'rack', id: 'bag-storage-rack', name: 'Kệ lưu Bag', capability: 'WIP_STORAGE', note: 'Vị trí Bag & sức chứa (mock, chưa xác minh).' },
  { kind: 'cutting', id: 'cutting-station', name: 'Bàn cắt ru', capability: 'PRODUCTION_WORKSTATION', note: 'Thảm cắt và che lưỡi cắt.' },
  { kind: 'transfer', id: 'transfer-table', name: 'Bàn trung chuyển', capability: 'WIP_STORAGE', note: 'Khay Bag chờ chuyển; không tạo Seat sản xuất.' },
  { kind: 'sorting', id: 'sorting-table', name: 'Bàn lựa hàng SA/B4', capability: 'PRODUCTION_WORKSTATION', note: 'Ngăn phân loại SA / B4 (mock demo).' },
  { kind: 'qc', id: 'qc-workbench', name: 'Bàn QC', capability: 'PRODUCTION_WORKSTATION', note: 'Đèn soi, kính lúp, cân (mock demo).' },
  { kind: 'packing', id: 'packing-table', name: 'Bàn đóng gói', capability: 'PRODUCTION_WORKSTATION', note: 'Hộp, cuộn băng keo, máy in nhãn (mock demo).' },
];
export const WORKSTATION_KIND_BY_ID: Record<string, WorkstationKind> =
  Object.fromEntries(WORKSTATION_V2_CATALOG.map((w) => [w.id, w.kind]));

/** Semantic-zoom detail, provided by the Monitor canvas (library / Builder default to full). */
export const WorkstationDetailContext = createContext<'low' | 'full'>('full');

export interface WorkstationParams {
  /** V3.2 equipment units use the existing motifs at each actual Seat anchor. */
  equipmentZones?: {id:string;side:'A'|'B';front:boolean;along:number;pitch:number}[];
  bothSides?:boolean;
  specialVisualSlots?: {id:string;x:number;y:number;index:number;width:number;height:number;filled?:boolean}[];
  /** Seats on side A (front) — single & double workbench. */
  seatsA?: number;
  /** Seats on side B (back) — double workbench. */
  seatsB?: number;
  /** Which long side the operators sit on (single workbench). */
  facing?: 'A' | 'B';
  /** WIP storage capacity (rack), drawn as slots. */
  capacity?: number;
  /** Bags currently held (WIP storage, only when mapped). */
  bagCount?: number;
  label?: string;
}

// palette (Machine Library V2)
const C = {
  shadow: '#bec9d2', body: '#e4e9ed', inner: '#f1f4f6', line: '#8797a6', dark: '#34485a', blue: '#64798b',
  mat: '#dfe8ee', water: '#b4dce6', mint: '#a6d9c0', gold: '#d9ba69', white: '#ffffff', soft: '#cfd8df',
};

const R = (x: number, y: number, w: number, h: number, fill: string, rx = 2, stroke = C.line, sw = 0.8) =>
  <rect x={x} y={y} width={Math.max(0.5, w)} height={Math.max(0.5, h)} rx={rx} fill={fill} stroke={stroke} strokeWidth={sw} />;

/** Table top with V2 casing look (drop shadow + body + inset). */
function Top({ L, D }: { L: number; D: number }) {
  const s = Math.min(3, D * 0.06);
  return (
    <g>
      {R(s, s * 1.3, L - s, D - s * 1.3, C.shadow, 3)}
      {R(0, 0, L - s, D - s * 1.3, C.body, 3)}
      {R(Math.min(3, L * 0.03), Math.min(3, D * 0.05), L - s - 2 * Math.min(3, L * 0.03), D - s * 1.3 - 2 * Math.min(3, D * 0.05), C.inner, 2, '#b9c4cd')}
    </g>
  );
}

/** Seat notches on a table edge (where operators sit). */
function Notches({ L, y, n, up }: { L: number; y: number; n: number; up: boolean }) {
  if (n <= 0) return null;
  const pitch = L / n;
  const r = Math.min(pitch * 0.22, 7);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = pitch * (i + 0.5);
        return <path key={i} d={`M ${cx - r} ${y} a ${r} ${r} 0 0 ${up ? 1 : 0} ${2 * r} 0`} fill={C.white} stroke={C.line} strokeWidth={0.8} />;
      })}
    </g>
  );
}

/** One operator work zone: mat + tool tray + lamp. */
function Zone({ x, y, w, h, flip, low }: { x: number; y: number; w: number; h: number; flip: boolean; low: boolean }) {
  const mw = w * 0.62, mh = h * 0.5;
  const mx = x + (w - mw) / 2;
  const my = flip ? y + h * 0.1 : y + h * 0.4;
  return (
    <g>
      {R(mx, my, mw, mh, C.mat, 2, '#a9b7c2', 0.6)}
      {!low && (
        <>
          {R(x + w * 0.12, flip ? y + h * 0.66 : y + h * 0.1, w * 0.3, h * 0.18, C.soft, 1, C.line, 0.5)}
          <circle cx={x + w * 0.78} cy={flip ? y + h * 0.76 : y + h * 0.2} r={Math.min(w, h) * 0.08} fill={C.dark} />
          <circle cx={x + w * 0.78} cy={flip ? y + h * 0.76 : y + h * 0.2} r={Math.min(w, h) * 0.035} fill={C.mint} />
        </>
      )}
    </g>
  );
}

function drawHorizontal(kind: WorkstationKind, L: number, D: number, p: WorkstationParams, low: boolean, casing=true): React.ReactNode {
  const top = casing?<Top L={L} D={D} />:null;
  const usableD = D - Math.min(3, D * 0.06) * 1.3;
  switch (kind) {
    case 'single': {
      const n = Math.max(1, p.seatsA ?? 2);
      const front = (p.facing ?? 'A') === 'A';
      const back = usableD * 0.16;
      return (
        <g>{top}
          {R(2, front ? 1 : usableD - back - 1, L - 7, back, C.soft, 1)}
          {Array.from({ length: n }, (_, i) => (
            <g key={i}>
              {i > 0 && !low && <line x1={(L / n) * i} y1={4} x2={(L / n) * i} y2={usableD - 4} stroke="#c6d0d8" strokeWidth={0.6} />}
              <Zone x={(L / n) * i} y={front ? back : 0} w={L / n} h={usableD - back} flip={!front} low={low} />
            </g>
          ))}
          <Notches L={L} y={front ? usableD : 0} n={n} up={!front} />
        </g>
      );
    }
    case 'double': {
      const nA = Math.max(0, p.seatsA ?? 2), nB = Math.max(0, p.seatsB ?? 2);
      const mid = usableD / 2, div = Math.max(1.5, usableD * 0.07);
      return (
        <g>{top}
          {R(2, mid - div / 2, L - 7, div, C.line, 1, C.dark, 0.6)}
          {!low && Array.from({ length: Math.max(nA, nB) }, (_, i) => (
            <circle key={i} cx={(L / Math.max(nA, nB, 1)) * (i + 0.5)} cy={mid} r={div * 0.32} fill={C.mint} />
          ))}
          {Array.from({ length: nB }, (_, i) => <Zone key={`b${i}`} x={(L / nB) * i} y={2} w={L / nB} h={mid - div / 2 - 2} flip low={low} />)}
          {Array.from({ length: nA }, (_, i) => <Zone key={`a${i}`} x={(L / nA) * i} y={mid + div / 2} w={L / nA} h={mid - div / 2 - 1} flip={false} low={low} />)}
          <Notches L={L} y={usableD} n={nA} up={false} />
          <Notches L={L} y={0} n={nB} up />
        </g>
      );
    }
    case 'assembly': {
      const holes = Math.max(2, Math.floor(L * 0.5 / 10));
      return (
        <g>{top}
          {R(L * 0.08, usableD * 0.3, L * 0.5, usableD * 0.55, C.dark, 3)}
          {!low && Array.from({ length: holes }, (_, i) => Array.from({ length: 2 }, (_, j) => (
            <circle key={`${i}-${j}`} cx={L * 0.08 + (L * 0.5 / holes) * (i + 0.5)} cy={usableD * (0.44 + j * 0.25)} r={Math.min(2, usableD * 0.04)} fill={C.soft} />
          )))}
          {Array.from({ length: 4 }, (_, i) => <g key={i}>{R(L * (0.64 + i * 0.08), usableD * 0.12, L * 0.065, usableD * 0.28, i % 2 ? C.water : C.mat, 1)}</g>)}
          {!low && <line x1={L * 0.66} y1={usableD * 0.7} x2={L * 0.9} y2={usableD * 0.6} stroke={C.blue} strokeWidth={Math.max(1.2, usableD * 0.05)} strokeLinecap="round" />}
        </g>
      );
    }
    case 'supervisor': {
      return (
        <g>{top}
          {R(L * 0.68, usableD * 0.08, L * 0.28, usableD * 0.84, C.body, 2)}
          {R(L * 0.3, usableD * 0.1, L * 0.3, usableD * 0.18, C.dark, 1.5)}
          {R(L * 0.32, usableD * 0.12, L * 0.26, usableD * 0.12, C.water, 1, 'none')}
          {!low && (
            <>
              {R(L * 0.3, usableD * 0.42, L * 0.3, usableD * 0.16, C.soft, 1.5)}
              {Array.from({ length: 4 }, (_, i) => <line key={i} x1={L * (0.32 + i * 0.07)} y1={usableD * 0.46} x2={L * (0.32 + i * 0.07)} y2={usableD * 0.54} stroke={C.line} strokeWidth={0.5} />)}
              {R(L * 0.72, usableD * 0.2, L * 0.2, usableD * 0.22, C.white, 1)}
              {R(L * 0.72, usableD * 0.5, L * 0.2, usableD * 0.22, C.mat, 1)}
              <circle cx={L * 0.14} cy={usableD * 0.3} r={Math.min(L, usableD) * 0.07} fill={C.blue} />
            </>
          )}
          <Notches L={L * 0.6} y={usableD} n={1} up={false} />
        </g>
      );
    }
    case 'rack': {
      const rows = usableD > 30 ? 2 : 1;
      // Configured capacity drives the slot count; otherwise slots follow the rack size.
      const cols = p.capacity ? Math.max(1, Math.ceil(p.capacity / rows)) : Math.max(2, Math.round(L / Math.max(14, usableD * 0.6)));
      const cap = p.capacity ?? cols * rows;
      const filled = Math.min(cap, p.bagCount ?? 0);
      const cw = (L - 8) / cols, ch = (usableD - 6) / rows;
      return (
        <g>{top}
          {R(2, 2, L - 7, usableD - 3, 'none', 2, C.dark, 1.2)}
          {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
            const k = r * cols + c;
            if (k >= cap) return null;
            return (
              <g key={k}>
                {R(4 + c * cw, 3 + r * ch, cw - 2, ch - 2, C.white, 1, '#a9b7c2', 0.6)}
                {k < filled && R(4 + c * cw + cw * 0.18, 3 + r * ch + ch * 0.2, cw * 0.55, ch * 0.55, k % 3 === 0 ? C.gold : k % 3 === 1 ? C.water : C.mint, 1.5, C.blue, 0.5)}
              </g>
            );
          }))}
          {p.bagCount != null && !low && (
            <g>
              <rect x={L - 34} y={-7} width={30} height={12} rx={6} fill={C.dark} />
              <text x={L - 19} y={2} textAnchor="middle" fontSize={8} fontWeight={700} fill="#fff">{filled}/{cap}</text>
            </g>
          )}
        </g>
      );
    }
    case 'cutting': {
      const n = Math.max(1, p.seatsA ?? 1);
      return (
        <g>{top}
          {Array.from({ length: n }, (_, i) => {
            const x = (L / n) * i, w = L / n;
            return (
              <g key={i}>
                {R(x + w * 0.08, usableD * 0.2, w * 0.6, usableD * 0.62, '#cfe3d9', 2, '#8fb5a3', 0.6)}
                {!low && Array.from({ length: 3 }, (_, j) => <line key={j} x1={x + w * 0.08} y1={usableD * (0.36 + j * 0.15)} x2={x + w * 0.68} y2={usableD * (0.36 + j * 0.15)} stroke="#8fb5a3" strokeWidth={0.5} />)}
                <circle cx={x + w * 0.82} cy={usableD * 0.45} r={Math.min(w * 0.12, usableD * 0.28)} fill={C.soft} stroke={C.blue} strokeWidth={0.8} />
                {!low && <path d={`M ${x + w * 0.82} ${usableD * 0.45 - Math.min(w * 0.12, usableD * 0.28)} v ${2 * Math.min(w * 0.12, usableD * 0.28)}`} stroke={C.dark} strokeWidth={1} />}
              </g>
            );
          })}
          <Notches L={L} y={usableD} n={n} up={false} />
        </g>
      );
    }
    case 'transfer': {
      const k = Math.max(2, Math.floor(L / Math.max(18, usableD * 0.9)));
      return (
        <g>{top}
          {Array.from({ length: k }, (_, i) => <g key={i}>{R(4 + ((L - 10) / k) * i, usableD * 0.18, (L - 10) / k - 3, usableD * 0.64, i % 2 ? C.mat : C.white, 3, C.blue, 0.6)}</g>)}
          {!low && <path d={`M ${L * 0.2} ${usableD * 0.5} H ${L * 0.78} m -${Math.min(6, usableD * 0.2)} -${Math.min(4, usableD * 0.14)} l ${Math.min(6, usableD * 0.2)} ${Math.min(4, usableD * 0.14)} l -${Math.min(6, usableD * 0.2)} ${Math.min(4, usableD * 0.14)}`}
            stroke={C.blue} strokeWidth={1.2} fill="none" strokeLinecap="round" strokeDasharray="4 3" />}
        </g>
      );
    }
    case 'sorting': {
      const k = Math.max(2, Math.floor(L / Math.max(14, usableD * 0.7)));
      const fs = Math.min(9, usableD * 0.3);
      return (
        <g>{top}
          {Array.from({ length: k }, (_, i) => Array.from({ length: 2 }, (_, j) => (
            <g key={`${i}-${j}`}>{R(4 + ((L - 10) / k) * i, 3 + ((usableD - 6) / 2) * j, (L - 10) / k - 2, (usableD - 6) / 2 - 2, i < k / 2 ? C.white : C.mat, 1, '#a9b7c2', 0.6)}</g>
          )))}
          {!low && fs >= 5 && (
            <>
              <text x={L * 0.25} y={usableD / 2 + fs * 0.35} fontSize={fs} fontWeight={700} fill={C.blue} textAnchor="middle">SA</text>
              <text x={L * 0.72} y={usableD / 2 + fs * 0.35} fontSize={fs} fontWeight={700} fill={C.blue} textAnchor="middle">B4</text>
            </>
          )}
          <line x1={L / 2 - 2} y1={3} x2={L / 2 - 2} y2={usableD - 3} stroke={C.dark} strokeWidth={1} />
        </g>
      );
    }
    case 'qc': {
      const n = Math.max(1, p.seatsA ?? Math.max(1, Math.round(L / Math.max(40, usableD * 2))));
      return (
        <g>{top}
          {Array.from({ length: n }, (_, i) => {
            const x = (L / n) * i, w = L / n, r = Math.min(w * 0.13, usableD * 0.3);
            return (
              <g key={i}>
                {R(x + w * 0.08, usableD * 0.22, w * 0.46, usableD * 0.6, C.mat, 2, '#a9b7c2', 0.6)}
                <circle cx={x + w * 0.74} cy={usableD * 0.45} r={r} fill={C.white} stroke={C.dark} strokeWidth={1.2} />
                <circle cx={x + w * 0.74} cy={usableD * 0.45} r={r * 0.55} fill={C.water} />
                {!low && (
                  <>
                    <circle cx={x + w * 0.3} cy={usableD * 0.52} r={r * 0.5} fill="none" stroke={C.blue} strokeWidth={1} />
                    <line x1={x + w * 0.3 + r * 0.35} y1={usableD * 0.52 + r * 0.35} x2={x + w * 0.3 + r * 0.9} y2={usableD * 0.52 + r * 0.9} stroke={C.blue} strokeWidth={1.2} strokeLinecap="round" />
                  </>
                )}
              </g>
            );
          })}
          <Notches L={L} y={usableD} n={n} up={false} />
        </g>
      );
    }
    case 'packing':
    default: {
      const b = Math.min(usableD * 0.5, L * 0.18);
      return (
        <g>{top}
          {[0, 1].map((i) => (
            <g key={i}>
              {R(L * (0.08 + i * 0.22), usableD * 0.22, b, b, '#e9e2d3', 1, '#b7a98c', 0.7)}
              {!low && <path d={`M ${L * (0.08 + i * 0.22)} ${usableD * 0.22} l ${b} ${b} M ${L * (0.08 + i * 0.22) + b} ${usableD * 0.22} l ${-b} ${b}`} stroke="#c9bb9c" strokeWidth={0.6} />}
            </g>
          ))}
          <circle cx={L * 0.62} cy={usableD * 0.45} r={Math.min(usableD * 0.18, L * 0.07)} fill={C.white} stroke={C.blue} strokeWidth={1.2} />
          <circle cx={L * 0.62} cy={usableD * 0.45} r={Math.min(usableD * 0.08, L * 0.03)} fill={C.soft} />
          {R(L * 0.76, usableD * 0.18, L * 0.16, usableD * 0.5, C.dark, 2)}
          {!low && R(L * 0.79, usableD * 0.24, L * 0.1, usableD * 0.12, C.mint, 1, 'none')}
          <Notches L={L * 0.6} y={usableD} n={1} up={false} />
        </g>
      );
    }
  }
}

/** Parametric Workstation Base Component. */
export const WorkstationV2Object: React.FC<FactoryObjectBaseProps & WorkstationParams & { kind: WorkstationKind }> = ({
  kind, seatsA, seatsB, facing, capacity, bagCount, label, equipmentZones,bothSides,specialVisualSlots, ...base
}) => {
  const clipId=useId().replace(/:/g,'');
  const detail = useContext(WorkstationDetailContext);
  const low = detail === 'low';
  const defaults: Record<WorkstationKind, [number, number]> = {
    single: [108, 48], double: [116, 88], assembly: [136, 64], supervisor: [104, 58], rack: [108, 38],
    cutting: [96, 40], transfer: [52, 130], sorting: [176, 52], qc: [150, 40], packing: [140, 70],
  };
  return (
    <ObjectFrame defaultWidth={defaults[kind][0]} defaultHeight={defaults[kind][1]} layer="PRODUCTION"
      ariaLabel={base.ariaLabel ?? label ?? kind} {...base}>
      {({ w, h }) => {
        const vertical = h > w * 1.15;
        const L = vertical ? h : w, D = vertical ? w : h;
        const fs = Math.min(10, D * 0.24, (L * 0.9) / Math.max(4, (label?.length ?? 0) * 0.58));
        return (
          <g data-workstation-kind={kind}>
            <g transform={vertical ? `translate(${w} 0) rotate(90)` : undefined}>
              {equipmentZones ? <g data-equipment-cluster={kind}>
                <Top L={L} D={D}/>
                <defs><clipPath id={clipId}><rect x={2} y={2} width={Math.max(1,L-7)} height={Math.max(1,D-7)}/></clipPath></defs>
                <g clipPath={`url(#${clipId})`}>
                  {bothSides&&<line x1={3} y1={D/2} x2={L-5} y2={D/2} stroke={C.line} strokeWidth={1.2}/>}
                  {equipmentZones.map(zone=>{
                    const width=Math.min(zone.pitch,L-6),height=Math.max(8,Math.min(bothSides?(D-8)/2:D-8,64));
                    const cy=bothSides?(zone.front?D*.75:D*.25):D/2;
                    return <g key={zone.id} data-equipment-slot={zone.id} data-equipment-side={zone.side} data-equipment-facing={zone.front?'front':'back'}
                      transform={`translate(${zone.along-width/2} ${cy-height/2})`}>
                      <g transform={zone.front?undefined:`translate(${width} ${height}) rotate(180)`}>
                        {drawHorizontal(kind,width,height,{seatsA:1,seatsB:0},low,false)}
                      </g>
                    </g>;
                  })}
                </g>
              </g>:specialVisualSlots?<g data-special-cluster={kind}>
                <Top L={L} D={D}/>
                <defs><clipPath id={clipId}><rect x={2} y={2} width={Math.max(1,L-6)} height={Math.max(1,D-6)}/></clipPath></defs>
                <g clipPath={`url(#${clipId})`}>{specialVisualSlots.map(slot=>{
                  const {width,height}=slot;
                  return <g key={slot.id} data-special-visual-slot={slot.id} data-slot-filled={slot.filled?'true':'false'} transform={`translate(${slot.x-width/2} ${slot.y-height/2})`}>
                    {kind==='supervisor'?drawHorizontal(kind,width,height,{},low,false):<>
                      {R(0,0,width,height,kind==='transfer'?C.mat:C.white,kind==='transfer'?3:1,C.blue,.8)}
                      {slot.filled&&R(width*.22,height*.18,width*.56,height*.6,C.gold,2,C.blue,.6)}
                      {!low&&<text x={width/2} y={height-4} fontSize={7} textAnchor="middle" fill={C.dark}>{slot.index}</text>}
                    </>}
                  </g>;
                })}</g>
              </g>:drawHorizontal(kind, L, D, { seatsA, seatsB, facing, capacity, bagCount }, low)}
              {label && !low && fs >= 5 && (
                <text x={L / 2} y={D * 0.55} textAnchor="middle" dominantBaseline="middle" fontSize={fs} fontWeight={600}
                  fill={C.dark} style={{ paintOrder: 'stroke', stroke: '#ffffff', strokeWidth: 2.5 }}>{label}</text>
              )}
            </g>
          </g>
        );
      }}
    </ObjectFrame>
  );
};

/** Legacy prop names (slotCount / bays / slots / occupiedSlots) map onto the parametric props. */
type Alias = React.FC<FactoryObjectBaseProps & WorkstationParams & { slotCount?: number; bays?: number; slots?: number; occupiedSlots?: number }>;
const alias = (kind: WorkstationKind): Alias => {
  const A: Alias = ({ slotCount, bays, slots, occupiedSlots, seatsA, seatsB, capacity, bagCount, ...p }) => (
    <WorkstationV2Object kind={kind} seatsA={seatsA ?? slotCount ?? bays} seatsB={seatsB ?? bays}
      capacity={capacity ?? slots} bagCount={bagCount ?? occupiedSlots} {...p} />
  );
  A.displayName = `WorkstationV2(${kind})`;
  return A;
};
export const SingleWorkbenchObject = alias('single');
export const DoubleWorkbenchObject = alias('double');
export const AssemblyBenchObject = alias('assembly');
export const SupervisorDeskObject = alias('supervisor');
export const BagStorageRackObject = alias('rack');
export const CuttingStationObject = alias('cutting');
export const TransferTableObject = alias('transfer');
export const SortingTableObject = alias('sorting');
export const QCWorkbenchObject = alias('qc');
export const PackingTableObject = alias('packing');
