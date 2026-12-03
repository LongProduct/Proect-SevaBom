import { PhysicalElementType, Workcenter, Machine } from '../types/mes';
import type { MachineVariant } from '../components/object-library/machineV2Assets';
import { MACHINE_LIBRARY_VARIANT } from '../components/object-library/MachineV2';

/** Machine Library V2.1 element types (24 V2 + HTJ Machine, catalogue order). */
export const MACHINE_ELEMENT_TYPES: PhysicalElementType[] = [
  'HTJ_CNC', 'HTJ_WIRE_CHAIN', 'HTJ_MACHINE', 'WIRE_DRAWING', 'ROLLING_MILL', 'WIRE_WELDER', 'FORMING_MACHINE',
  'LASER_UNIT', 'PUK_MACHINE', 'POLISHING_MACHINE', 'CUTTING_MACHINE',
  'CASTING_MACHINE', 'WAX_INJECTOR', 'RESIN_PRINTER',
  'ULTRASONIC_UNIT', 'SPRAY_STATION', 'MIXING_UNIT',
  'FURNACE', 'DRYING_UNIT',
  'HOT_WATER_TANK', 'OVERFLOW_TANK', 'STORAGE_TANK', 'AMANO', 'BOMB_CAGE',
  'GENERIC_MACHINE',
];

/** Short Vietnamese display names (canvas label under the machine). */
export const MACHINE_SHORT_NAME: Partial<Record<PhysicalElementType, string>> = {
  HTJ_CNC: 'HTJ CNC', HTJ_WIRE_CHAIN: 'HTJ Dây', HTJ_MACHINE: 'Máy HTJ', WIRE_DRAWING: 'Kéo dây', ROLLING_MILL: 'Cán vàng', WIRE_WELDER: 'Hàn dây',
  FORMING_MACHINE: 'Tạo hình', LASER_UNIT: 'Laser', PUK_MACHINE: 'PUK', POLISHING_MACHINE: 'Đánh bóng',
  CUTTING_MACHINE: 'Cắt ru', CASTING_MACHINE: 'Máy đúc', WAX_INJECTOR: 'Bơm sáp', RESIN_PRINTER: 'Resin',
  ULTRASONIC_UNIT: 'Siêu âm', SPRAY_STATION: 'Xịt', MIXING_UNIT: 'Khuấy', FURNACE: 'Lò nung', DRYING_UNIT: 'Máy sấy',
  HOT_WATER_TANK: 'Bể nước nóng', OVERFLOW_TANK: 'Bồn tràn', STORAGE_TANK: 'Bồn chứa', AMANO: 'Amano', BOMB_CAGE: 'Lồng bom',
  GENERIC_MACHINE: 'Máy',
};

/** Element type → Object Library id of the V2 machine component. */
export const MACHINE_ELEMENT_LIBRARY: Partial<Record<PhysicalElementType, string>> = {
  HTJ_CNC: 'htj-cnc', HTJ_WIRE_CHAIN: 'htj-wire-chain', HTJ_MACHINE: 'htj-machine', WIRE_DRAWING: 'wire-drawing', ROLLING_MILL: 'rolling-mill',
  WIRE_WELDER: 'wire-welder', FORMING_MACHINE: 'forming-machine', LASER_UNIT: 'laser-machine', PUK_MACHINE: 'puk-machine',
  POLISHING_MACHINE: 'polishing-machine', CUTTING_MACHINE: 'cutting-machine', CASTING_MACHINE: 'casting-machine',
  WAX_INJECTOR: 'wax-injector', RESIN_PRINTER: 'resin-printer', ULTRASONIC_UNIT: 'ultrasonic-unit',
  SPRAY_STATION: 'spray-station', MIXING_UNIT: 'mixing-unit', FURNACE: 'furnace', DRYING_UNIT: 'drying-unit',
  HOT_WATER_TANK: 'hot-water-tank', OVERFLOW_TANK: 'overflow-tank', STORAGE_TANK: 'storage-tank', AMANO: 'amano',
  BOMB_CAGE: 'bomb-cage', GENERIC_MACHINE: 'generic-machine',
};

/** Machine status is ON/OFF only (independent of the Worker's IN/ON/OFF/OUT execution). */
export function machineOnOff(runtimeStatus: string | undefined): 'ON' | 'OFF' {
  return runtimeStatus === 'RUNNING' || runtimeStatus === 'SETUP' ? 'ON' : 'OFF';
}

const BY_OPERATION: [RegExp, PhysicalElementType][] = [
  [/siêu âm/i, 'ULTRASONIC_UNIT'],
  [/nung/i, 'FURNACE'],
  [/đúc/i, 'CASTING_MACHINE'],
  [/xịt/i, 'SPRAY_STATION'],
  [/khuấy/i, 'MIXING_UNIT'],
  [/sấy/i, 'DRYING_UNIT'],
  [/^laser|hàn laser/i, 'LASER_UNIT'],
  [/puk/i, 'PUK_MACHINE'],
  [/bơm sáp/i, 'WAX_INJECTOR'],
  [/resin|in sáp 3d/i, 'RESIN_PRINTER'],
  [/^polish|đánh bóng/i, 'POLISHING_MACHINE'],
];

/**
 * A Generic Machine whose type is already known from master data (Machine group or
 * Workcenter operation) is drawn with the matching component; mapping is unchanged.
 * Unknown equipment keeps the Generic Machine fallback.
 */
export function resolveMachineType(type: PhysicalElementType, wc?: Workcenter, machine?: Machine): PhysicalElementType {
  if (type !== 'GENERIC_MACHINE') return type;
  // machine group, then the machine's own name (named after its drawing), then the WC operation
  const hints = [machine?.machineGroup, machine?.name, wc?.operationName].filter(Boolean) as string[];
  for (const h of hints) {
    const hit = BY_OPERATION.find(([re]) => re.test(h));
    if (hit) return hit[1];
  }
  return type;
}

/** V2 variant for an element type (Generic when unknown). */
export function variantForElementType(type: PhysicalElementType): MachineVariant {
  return MACHINE_LIBRARY_VARIANT[MACHINE_ELEMENT_LIBRARY[type] ?? 'generic-machine'] ?? 'generic';
}

/** V2 variant for a Machine entity (machine group / WC operation), Generic when not identifiable. */
export function variantForMachine(machine?: Machine, wc?: Workcenter): MachineVariant {
  return variantForElementType(resolveMachineType('GENERIC_MACHINE', wc, machine));
}

/** Auxiliary equipment drawn by the library but without a production Seat. */
export const AUX_MACHINE_TYPES = new Set<PhysicalElementType>(['HOT_WATER_TANK', 'OVERFLOW_TANK', 'STORAGE_TANK', 'AMANO', 'BOMB_CAGE']);
