import { Machine, PhysicalElementType, Workcenter } from '../types/mes';
import { variantForElementType, variantForMachine } from './machineTypes';
import { MACHINE_V2_CATALOG } from '../components/object-library/machineV2Assets';

/** One short process name per WC cluster (full code stays in tooltip / Detail Panel). */
export function wcShortName(wc: Pick<Workcenter, 'name'>): string {
  const n = wc.name.replace(/\s*\(.*\)\s*$/, '');
  const [head, tail] = n.split(' · ');
  const idx = tail?.match(/#\d+$/)?.[0];
  return idx ? `${head} ${idx}` : head;
}

/** Seat short label: S01, S02… (X01 for supplementary positions). */
export function seatShortName(code: string | undefined): string {
  const tail = (code ?? '').split('_').pop() ?? '';
  return /^[SX]\d+$/.test(tail) ? tail : tail.slice(-4) || 'Seat';
}

/** Readable machine name: drawing label when meaningful, else V2 catalogue name + Seat sequence ("Máy siêu âm 03"). */
export function machineDisplayName(type: PhysicalElementType, seatCode?: string, label?: string): string {
  if (label && !/^(chưa xác định|laser|máy)$/i.test(label.trim())) return label;
  const v = variantForElementType(type);
  const base = MACHINE_V2_CATALOG.find((m) => m.variant === v)?.name ?? 'Máy';
  const seq = (seatCode ?? '').split('_').pop()?.replace(/^[SX]/, '') ?? '';
  return /^\d+$/.test(seq) ? `${base} ${seq.padStart(2, '0')}` : base;
}

/** Readable machine name from the Machine entity (Detail Panel / lists). */
export function machineEntityName(machine: Machine | undefined, seatCode?: string, wc?: Workcenter): string {
  if (!machine) return 'Chưa gán máy';
  const v = variantForMachine(machine, wc);
  const base = MACHINE_V2_CATALOG.find((m) => m.variant === v)?.name;
  const seq = (seatCode ?? '').split('_').pop()?.replace(/^[SX]/, '') ?? '';
  if (base && v !== 'generic') return /^\d+$/.test(seq) ? `${base} ${seq.padStart(2, '0')}` : base;
  return machine.name.replace(/\s*#\d+$/, '') || machine.machineGroup;
}
