import React from 'react';
import { ObjectFrame } from './ObjectFrame';
import { FactoryObjectBaseProps } from './types';
import { MachineVariant, MACHINE_VISUAL_BOUNDS, machineAssetMarkup, machineViewBox } from './machineV2Assets';

/** Library id → V2 variant for every machine component (V2.1: 24 + HTJ Machine). */
export const MACHINE_LIBRARY_VARIANT: Record<string, MachineVariant> = {
  'htj-cnc': 'cnc', 'htj-wire-chain': 'chain', 'htj-machine': 'htj', 'wire-drawing': 'wire', 'rolling-mill': 'rolling', 'wire-welder': 'weld',
  'forming-machine': 'form', 'laser-machine': 'laser', 'puk-machine': 'puk', 'polishing-machine': 'polish',
  'cutting-machine': 'cut', 'casting-machine': 'casting', 'wax-injector': 'wax', 'resin-printer': 'resin',
  'ultrasonic-unit': 'ultra', 'spray-station': 'spray', 'mixing-unit': 'mix', furnace: 'furnace', 'drying-unit': 'dryer',
  'hot-water-tank': 'hotwater', 'overflow-tank': 'overflow', 'storage-tank': 'tank', amano: 'amano', 'bomb-cage': 'drum',
  'generic-machine': 'generic',
};

const markupCache = new Map<MachineVariant, string>();
const assetOf = (v: MachineVariant) => {
  let m = markupCache.get(v);
  if (!m) markupCache.set(v, (m = machineAssetMarkup(v)));
  return m;
};

/**
 * Runtime overlay of the approved Machine Library V2 (SEVAGO_Machine_Library_V2.html), drawn in the
 * machine's own SVG coordinates and anchored to its visual bounds:
 *  - status dot r5.6 at the body's top-right corner (ON #16a34a / OFF #ea580c, white ring);
 *  - operator avatar r12 (#e0f1e9 / #318d78, initials 8.5 bold #07554b) at the bottom-right corner;
 *  - Bag count 25×17 rx7 (#334155, white ring, 10 bold white) at the bottom-left corner, hidden at 0.
 * For the standard body (bounds 14 11 105 106) these are exactly the reference coordinates
 * (115,13) · (111,111) · (8,108). `scales` keeps each overlay at least readable on screen
 * (semantic zoom); `upright` counter-rotates them so text stays readable when the machine rotates.
 */
export interface MachineRuntimeOverlay {
  status?: 'ON' | 'OFF';
  showDot?: boolean;
  initials?: string;
  workerName?: string;
  bagCount?: number;
  scales?: { dot?: number; avatar?: number; bag?: number };
  upright?: number;
  onAvatarClick?: () => void;
}
export const MACHINE_OVERLAY_COLOR = { ON: '#16a34a', OFF: '#ea580c' } as const;
export function machineOverlayPoints(variant: MachineVariant) {
  const [bx, by, bw, bh] = MACHINE_VISUAL_BOUNDS[variant], R = bx + bw, B = by + bh;
  return { dot: { x: R - 4, y: by + 2 }, avatar: { x: R - 8, y: B - 6 }, bag: { x: bx - 6, y: B - 9 } };
}
const MachineOverlay: React.FC<{ variant: MachineVariant; o: MachineRuntimeOverlay }> = ({ variant, o }) => {
  const pt = machineOverlayPoints(variant), rot = o.upright ?? 0;
  const at = (cx: number, cy: number, k = 1) => `translate(${cx} ${cy})${rot ? ` rotate(${-rot})` : ''}${k !== 1 ? ` scale(${k})` : ''} translate(${-cx} ${-cy})`;
  const bags = o.bagCount ?? 0, bw = Math.max(25, 9 + String(bags).length * 6.5), bc = { x: pt.bag.x + 12.5, y: pt.bag.y + 8.5 };
  return (
    <g data-machine-overlay="">
      {o.showDot !== false && o.status && (
        <circle data-machine-dot="" cx={pt.dot.x} cy={pt.dot.y} r={5.6} fill={MACHINE_OVERLAY_COLOR[o.status]} stroke="white" strokeWidth={0.8}
          className={variant === 'generic' ? 'mv2-heat' : undefined} transform={at(pt.dot.x, pt.dot.y, o.scales?.dot)} />
      )}
      {o.initials && (
        <g data-machine-avatar="" data-resource-kind="WORKER" role={o.onAvatarClick ? 'button' : undefined} aria-label={o.workerName ? `Người vận hành: ${o.workerName}` : undefined}
          transform={at(pt.avatar.x, pt.avatar.y, o.scales?.avatar)} style={{ pointerEvents: o.onAvatarClick ? 'auto' : 'none', cursor: o.onAvatarClick ? 'pointer' : undefined }}
          onClick={o.onAvatarClick ? (e) => { e.stopPropagation(); o.onAvatarClick!(); } : undefined}>
          {o.workerName && <title>{o.workerName}</title>}
          <circle cx={pt.avatar.x} cy={pt.avatar.y} r={12} fill="#e0f1e9" stroke="#318d78" strokeWidth={0.8} />
          <text x={pt.avatar.x} y={pt.avatar.y + 3} fontSize={8.5} fontWeight="bold" textAnchor="middle" fill="#07554b" fontFamily="Inter, Arial, sans-serif">{o.initials}</text>
        </g>
      )}
      {bags > 0 && (
        <g data-machine-bags="" transform={at(bc.x, bc.y, o.scales?.bag)}>
          <rect x={bc.x - bw / 2} y={pt.bag.y} width={bw} height={17} rx={7} fill="#334155" stroke="white" strokeWidth={0.8} />
          <text x={bc.x} y={pt.bag.y + 11.7} fontSize={10} fontWeight="bold" fill="white" textAnchor="middle" fontFamily="Inter, Arial, sans-serif">{bags}</text>
        </g>
      )}
    </g>
  );
};

/**
 * Machine Base Component (V2): the one renderer for Object Library, Playgrounds, Builder,
 * Grid, Monitor and Dispatch. The SVG viewBox is cropped to the asset's visual bounds and
 * scaled with `meet` (never stretched). Motion runs only when `running` (machine ON).
 */
export const MachineV2Object: React.FC<FactoryObjectBaseProps & {
  variant: MachineVariant;
  running?: boolean;
  runtime?: MachineRuntimeOverlay;
}> = ({ variant, running = false, runtime, ...base }) => (
  <ObjectFrame defaultWidth={130} defaultHeight={136} layer="PRODUCTION" ariaLabel={base.ariaLabel ?? variant} {...base}>
    {({ w, h }) => (
      <svg
        x={0} y={0} width={w} height={h} viewBox={machineViewBox(variant)} preserveAspectRatio="xMidYMid meet" overflow="visible"
        className={running ? 'mv2-running' : 'mv2-stopped'} data-machine-variant={variant}
      >
        <g data-machine-asset="" dangerouslySetInnerHTML={{ __html: assetOf(variant) }} />
        {runtime && <MachineOverlay variant={variant} o={runtime} />}
      </svg>
    )}
  </ObjectFrame>
);

/** Thin aliases kept for existing imports: every machine renders through the V2 base. */
type Alias = React.FC<FactoryObjectBaseProps & { machineCode?: string; label?: string; unmapped?: boolean }>;
const alias = (variant: MachineVariant): Alias => {
  const C: Alias = ({ machineCode: _code, label: _label, unmapped: _u, ...base }) => <MachineV2Object variant={variant} {...base} />;
  C.displayName = `MachineV2(${variant})`;
  return C;
};
export const HtjCncObject = alias('cnc');
export const HtjWireChainObject = alias('chain');
export const HtjMachineObject = alias('htj');
export const WireDrawingObject = alias('wire');
export const RollingMillObject = alias('rolling');
export const WireWelderObject = alias('weld');
export const FormingMachineObject = alias('form');
export const LaserMachineObject = alias('laser');
export const PUKMachineObject = alias('puk');
export const PolishingMachineObject = alias('polish');
export const CuttingMachineObject = alias('cut');
export const CastingMachineObject = alias('casting');
export const WaxInjectorObject = alias('wax');
export const ResinPrinterObject = alias('resin');
export const UltrasonicUnitObject = alias('ultra');
export const SprayStationObject = alias('spray');
export const MixingUnitObject = alias('mix');
export const FurnaceObject = alias('furnace');
export const DryingUnitObject = alias('dryer');
export const HotWaterTankObject = alias('hotwater');
export const OverflowTankObject = alias('overflow');
export const StorageTankObject = alias('tank');
export const AmanoObject = alias('amano');
export const BombCageObject = alias('drum');
export const GenericMachineObject = alias('generic');
