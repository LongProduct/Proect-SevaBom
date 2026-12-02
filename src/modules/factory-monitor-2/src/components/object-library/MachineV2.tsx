import React from 'react';
import { ObjectFrame } from './ObjectFrame';
import { FactoryObjectBaseProps } from './types';
import { MachineVariant, machineAssetMarkup, machineViewBox } from './machineV2Assets';

/** Library id → V2 variant for every machine component (24). */
export const MACHINE_LIBRARY_VARIANT: Record<string, MachineVariant> = {
  'htj-cnc': 'cnc', 'htj-wire-chain': 'chain', 'wire-drawing': 'wire', 'rolling-mill': 'rolling', 'wire-welder': 'weld',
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
 * Machine Base Component (V2). One SVG = the machine drawing, viewBox cropped to the
 * asset's visual bounds and scaled with `meet` (never stretched). Runtime overlays are
 * screen-space HTML drawn by MachineSeatNode. Motion runs only when `running`.
 */
export const MachineV2Object: React.FC<FactoryObjectBaseProps & {
  variant: MachineVariant;
  running?: boolean;
}> = ({ variant, running = false, ...base }) => (
  <ObjectFrame defaultWidth={130} defaultHeight={136} layer="PRODUCTION" ariaLabel={base.ariaLabel ?? variant} {...base}>
    {({ w, h }) => (
      <svg
        x={0} y={0} width={w} height={h} viewBox={machineViewBox(variant)} preserveAspectRatio="xMidYMid meet" overflow="visible"
        className={running ? 'mv2-running' : 'mv2-stopped'} data-machine-variant={variant}
        dangerouslySetInnerHTML={{ __html: assetOf(variant) }}
      />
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
