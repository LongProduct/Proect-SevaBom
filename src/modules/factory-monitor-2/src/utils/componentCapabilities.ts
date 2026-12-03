/**
 * Component Capability Registry — the single source of truth for what each Layout
 * component may hold and which resources may be assigned to it. Used by the Monitor /
 * Dispatch renderer, Builder (drop, mapping, Save), Detail Panel / Seat actions,
 * Resource Picker (via dispatchRules) and the Object Library guidelines.
 *
 * Rendering and assignment are decided by the component that hosts a position — never
 * by a Workcenter's execution mode or by an operation name (PUK, Laser, Polish …).
 */
import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { Seat } from '../types/mes';
import { machineBindings, machineObjectType } from './machineComponent';
import { isNavObject } from './navigation';
import { isMachineGrid } from './machineGrid';
import { compositeKind, isWorkstationComposite, specialWorkstationKind } from './workstationRegistry';
import { MACHINE_ELEMENT_LIBRARY, MACHINE_ELEMENT_TYPES } from './machineTypes';
import type { PhysicalElementType } from '../types/mes';

export type ComponentClass =
  | 'PRODUCTION_WORKSTATION' | 'WORKER_SEAT' | 'MACHINE' | 'MACHINE_GRID' | 'SUPERVISOR_DESK'
  | 'STORAGE' | 'TRANSFER_TABLE' | 'ARCHITECTURE' | 'FACILITY' | 'NAVIGATION' | 'FRAME' | 'RUNTIME_OVERLAY';
export type ChildType = 'WORKER_SEAT' | 'OPERATOR_ANCHOR' | 'MACHINE' | 'MANAGEMENT_POSITION' | 'STORAGE_SLOT' | 'EQUIPMENT_ZONE';

export interface ComponentCapabilities {
  label: string;
  allowWorkerAssignment: boolean;
  allowMachineAssignment: boolean;
  allowBagAssignment: boolean;
  allowWorkerExecution: boolean;
  allowSupervisorAssignment: boolean;
  allowStorage: boolean;
  allowMachineMotion: boolean;
  allowedChildTypes: ChildType[];
  /** Runtime visual at the position (Monitor / Dispatch). */
  runtimeVisual: 'WORKER_SEAT' | 'MACHINE' | 'MANAGEMENT' | 'STORAGE' | 'NONE';
  guideline: string;
}

const none = { allowWorkerAssignment: false, allowMachineAssignment: false, allowBagAssignment: false, allowWorkerExecution: false,
  allowSupervisorAssignment: false, allowStorage: false, allowMachineMotion: false, allowedChildTypes: [] as ChildType[], runtimeVisual: 'NONE' as const };

export const CAPABILITY_REGISTRY: Record<ComponentClass, ComponentCapabilities> = {
  PRODUCTION_WORKSTATION: { ...none, label: 'Bàn sản xuất', allowWorkerAssignment: true, allowBagAssignment: true, allowWorkerExecution: true,
    allowedChildTypes: ['WORKER_SEAT', 'EQUIPMENT_ZONE'], runtimeVisual: 'WORKER_SEAT',
    guideline: 'Bàn thao tác 1 mặt / 2 mặt, lắp ráp, cắt ru, lựa hàng SA/B4, QC, đóng gói. Vị trí ngồi chỉ là Worker Seat: gán User, Worker Avatar, Seat trống, số Bag, thực thi IN/ON/OFF/OUT. Không gán Máy, không vẽ Machine Card / icon / trạng thái máy tại Seat.' },
  WORKER_SEAT: { ...none, label: 'Worker Seat', allowWorkerAssignment: true, allowBagAssignment: true, allowWorkerExecution: true, runtimeVisual: 'WORKER_SEAT',
    guideline: 'Vị trí làm việc của công nhân (con của bàn hoặc độc lập). Chỉ gán User và Bag; Máy chỉ gán qua Machine Component.' },
  MACHINE: { ...none, label: 'Máy (Machine V2.1)', allowWorkerAssignment: true, allowMachineAssignment: true, allowBagAssignment: true, allowWorkerExecution: true,
    allowMachineMotion: true, allowedChildTypes: ['OPERATOR_ANCHOR'], runtimeVisual: 'MACHINE',
    guideline: 'Gán thiết bị và người vận hành. Trạng thái máy chỉ ON/OFF; Motion chỉ khi ON. Worker Avatar là Operator Overlay; thực thi của Worker độc lập với trạng thái máy.' },
  MACHINE_GRID: { ...none, label: 'Cụm máy (Grid)', allowedChildTypes: ['MACHINE'],
    guideline: 'Chỉ chứa Machine Components. Không gán Worker, Máy hay Bag trực tiếp vào Grid Container.' },
  SUPERVISOR_DESK: { ...none, label: 'Bàn tổ trưởng', allowSupervisorAssignment: true, allowedChildTypes: ['MANAGEMENT_POSITION'], runtimeVisual: 'MANAGEMENT',
    guideline: 'Capability MANAGEMENT. User Anchor M01… cạnh bàn (mặc định 1, hướng ngồi Trái / Phải / Trên / Dưới), là vị trí con của bàn. Chỉ gán người quản lý (User Picker). Không Machine Picker, không Seat sản xuất, không IN/ON/OFF/OUT, không Bag Count.' },
  STORAGE: { ...none, label: 'Kệ lưu Bag', allowBagAssignment: true, allowStorage: true, allowedChildTypes: ['STORAGE_SLOT'], runtimeVisual: 'STORAGE',
    guideline: 'Chỉ Bag và Storage Slot (demo, khi nghiệp vụ cho phép). Không gán Worker hay Máy.' },
  TRANSFER_TABLE: { ...none, label: 'Bàn trung chuyển', allowBagAssignment: true, allowStorage: true, allowedChildTypes: ['STORAGE_SLOT'], runtimeVisual: 'STORAGE',
    guideline: 'Chỉ Bag / khay trung chuyển (demo). Không gán Worker hay Máy.' },
  ARCHITECTURE: { ...none, label: 'Kiến trúc', guideline: 'Tường, cửa, cột, phòng, cầu thang. Không gán Worker, Máy hoặc Bag.' },
  FACILITY: { ...none, label: 'Tiện ích', guideline: 'WC, bồn rửa, tủ. Không gán Worker, Máy hoặc Bag.' },
  NAVIGATION: { ...none, label: 'Đường đi', guideline: 'Lối đi, nút giao, mũi tên, lối vào/ra. Không gán Worker, Máy hoặc Bag; không chọn được trong Giám sát.' },
  FRAME: { ...none, label: 'Khung Line / WC / Khu vực', guideline: 'Khung nghiệp vụ (mapping Unit / Line / WC). Không gán nguồn lực trực tiếp.' },
  RUNTIME_OVERLAY: { ...none, label: 'Runtime Overlay', guideline: 'Lớp hiển thị runtime (avatar, marker, bộ đếm). Chỉ minh họa; không là đích gán nguồn lực.' },
};

const PRODUCTION_ELEMENTS = new Set(['SINGLE_BENCH', 'DOUBLE_BENCH', 'ASSEMBLY_BENCH', 'CUTTING_STATION', 'SORTING_TABLE', 'QC_WORKBENCH', 'PACKING_TABLE']);
const PRODUCTION_LIBRARY = new Set(['single-workbench', 'double-workbench', 'assembly-bench', 'cutting-station', 'sorting-table', 'qc-workbench', 'packing-table']);
const FACILITY = new Set(['RESTROOM', 'SINK', 'CABINET', 'restroom', 'wash-basin', 'cabinet']);
const RUNTIME = new Set(['worker-avatar', 'machine-marker', 'bag-counter', 'status-marker', 'worker-runtime-overlay', 'transfer-bag']);
const SPECIAL: Record<string, ComponentClass> = { supervisor: 'SUPERVISOR_DESK', rack: 'STORAGE', transfer: 'TRANSFER_TABLE' };
const SPECIAL_ELEMENTS: Record<string, ComponentClass> = { SUPERVISOR_DESK: 'SUPERVISOR_DESK', RACK: 'STORAGE', TRANSFER_TABLE: 'TRANSFER_TABLE' };
const SPECIAL_LIBRARY: Record<string, ComponentClass> = { 'supervisor-desk': 'SUPERVISOR_DESK', 'bag-storage-rack': 'STORAGE', 'transfer-table': 'TRANSFER_TABLE' };

/** Component class of a Library id (Object Library / Playground) or of an element type. */
export function componentClassOfType(typeId: string, elementType?: string): ComponentClass {
  const t = elementType ?? '';
  if (typeId === 'machine-grid') return 'MACHINE_GRID';
  if (Object.values(MACHINE_ELEMENT_LIBRARY).includes(typeId) || MACHINE_ELEMENT_TYPES.includes(t as PhysicalElementType)) return 'MACHINE';
  if (typeId.startsWith('nav-') || t === 'DIRECTIONAL_AISLE' || typeId === 'walkway' || typeId === 'directional-aisle') return 'NAVIGATION';
  if (SPECIAL_LIBRARY[typeId] || SPECIAL_ELEMENTS[t]) return SPECIAL_LIBRARY[typeId] ?? SPECIAL_ELEMENTS[t];
  if (PRODUCTION_LIBRARY.has(typeId) || PRODUCTION_ELEMENTS.has(t)) return 'PRODUCTION_WORKSTATION';
  if (typeId === 'existing-seat' || typeId === 'empty-seat') return 'WORKER_SEAT';
  if (RUNTIME.has(typeId)) return 'RUNTIME_OVERLAY';
  if (FACILITY.has(typeId) || FACILITY.has(t)) return 'FACILITY';
  return 'ARCHITECTURE';
}

/** Component class of a Layout object. */
export function componentClassOf(o: CanvasObject): ComponentClass {
  if (isNavObject(o)) return 'NAVIGATION';
  if (isMachineGrid(o)) return 'MACHINE_GRID';
  if (machineObjectType(o)) return 'MACHINE';
  const special = specialWorkstationKind(o);
  if (special && SPECIAL[special]) return SPECIAL[special];
  if (compositeKind(o)) return 'PRODUCTION_WORKSTATION';
  const kind = String(o.config?.sourceKind ?? '');
  if (kind === 'seat' || o.businessRef?.type === 'SEAT') return 'WORKER_SEAT';
  if (kind === 'bench') return 'PRODUCTION_WORKSTATION';
  if (kind === 'zone' || kind === 'line' || kind === 'wc') return 'FRAME';
  return componentClassOfType(o.typeId, (o.config?.source as { type?: string })?.type);
}
export const capabilitiesOf = (o: CanvasObject) => CAPABILITY_REGISTRY[componentClassOf(o)];

// ── Seat hosts: which component owns a Seat position ─────────────────────────
export type SeatHostClass = 'MACHINE' | 'PRODUCTION_WORKSTATION' | 'WORKER_SEAT';
export interface SeatHost { cls: SeatHostClass; hostId?: string; floorId?: string; issues: string[] }

/**
 * A Seat that is a child of a production table is a Worker Seat, even when a machine
 * also claims it as its operator position (that claim is reported, the table wins).
 * A Seat owned by a Machine (own Seat / persisted companion) is the machine's operator
 * position. Any other Seat object is an independent Worker Seat.
 */
export function seatHostIndex(layout: Pick<LayoutDocument, 'objects' | 'floorId'>, seats: Seat[]): Map<string, SeatHost> {
  const out = new Map<string, SeatHost>();
  const byId = new Map(layout.objects.map((o) => [o.id, o]));
  for (const o of layout.objects) {
    if (o.businessRef?.type !== 'SEAT' || machineObjectType(o)) continue;
    const parent = o.parentId ? byId.get(o.parentId) : undefined;
    const table = parent && isWorkstationComposite(parent) && componentClassOf(parent) === 'PRODUCTION_WORKSTATION';
    out.set(o.businessRef.id, table ? { cls: 'PRODUCTION_WORKSTATION', hostId: parent!.id, floorId: layout.floorId, issues: [] } : { cls: 'WORKER_SEAT', floorId: layout.floorId, issues: [] });
  }
  const bind = machineBindings(layout.objects, seats);
  for (const [seatId, machineId] of bind.bySeat) {
    const cur = out.get(seatId);
    if (cur?.cls === 'PRODUCTION_WORKSTATION') { cur.issues.push(`MACHINE_CLAIMS_TABLE_SEAT:${machineId}`); continue; }
    out.set(seatId, { cls: 'MACHINE', hostId: machineId, floorId: layout.floorId, issues: [] });
  }
  return out;
}
/** Machines whose operator position is a valid machine-hosted Seat (table Seats excluded). */
export function machineOperatorSeats(layout: Pick<LayoutDocument, 'objects' | 'floorId'>, seats: Seat[]) {
  const hosts = seatHostIndex(layout, seats);
  const byMachine = new Map<string, string>(), linkedOnly = new Map<string, string>();
  for (const [machineId, seatId] of machineBindings(layout.objects, seats).byMachine) {
    if (hosts.get(seatId)?.cls === 'MACHINE') byMachine.set(machineId, seatId); else linkedOnly.set(machineId, seatId);
  }
  return { hosts, byMachine, linkedOnly };
}

// ── Global registry used by the dispatch rules (all floors) ─────────────────
let registry = new Map<string, SeatHost>();
export function registerSeatHosts(index: Map<string, SeatHost>) { registry = index; }
export function buildSeatHostRegistry(docs: Pick<LayoutDocument, 'objects' | 'floorId'>[], seats: Seat[]) {
  const all = new Map<string, SeatHost>();
  for (const d of docs) for (const [k, v] of seatHostIndex(d, seats)) all.set(k, v);
  return all;
}
export const seatHost = (seatId: string) => registry.get(seatId);
/** Capabilities of the component hosting a Seat; undefined when no Layout knows the Seat (no restriction). */
export function seatCapabilities(seatId: string): ComponentCapabilities | undefined {
  const h = registry.get(seatId);
  return h ? CAPABILITY_REGISTRY[h.cls] : undefined;
}
export type ResourceKind = 'WORKER' | 'MACHINE' | 'BAG' | 'SUPERVISOR';
const FIELD: Record<ResourceKind, keyof ComponentCapabilities> = { WORKER: 'allowWorkerAssignment', MACHINE: 'allowMachineAssignment', BAG: 'allowBagAssignment', SUPERVISOR: 'allowSupervisorAssignment' };
const NOUN: Record<ResourceKind, string> = { WORKER: 'nhân viên', MACHINE: 'máy', BAG: 'Bag', SUPERVISOR: 'người quản lý' };
/** Shared guard: may this resource kind be assigned to this Seat position? */
export function capabilityCheck(seatId: string, kind: ResourceKind): { ok: true } | { ok: false; reason: string } {
  const h = registry.get(seatId);
  if (!h) return { ok: true };
  const cap = CAPABILITY_REGISTRY[h.cls];
  if (cap[FIELD[kind]]) return { ok: true };
  return { ok: false, reason: `${cap.label} không cho phép gán ${NOUN[kind]}${kind === 'MACHINE' ? ' — vị trí ngồi của bàn chỉ nhận User. Gán máy tại Machine Component.' : '.'}` };
}

/** Machine position = the hosting component allows machine assignment (legacy executionMode only when unknown). */
export function isMachinePosition(seat: { id: string; executionMode: string }) {
  const c = seatCapabilities(seat.id);
  return c ? c.allowMachineAssignment : seat.executionMode === 'HUMAN_MACHINE';
}
/** Existing runtime mapping that the hosting component does not allow (reported; never auto-removed). */
export function machineMappingConflict(seat: { id: string; machineId?: string | null }) {
  const c = seatCapabilities(seat.id);
  return Boolean(c && !c.allowMachineAssignment && seat.machineId);
}

// ── Layout validation & audit ───────────────────────────────────────────────
export interface CapabilityIssue { code: string; objectId: string; seatId?: string; message: string; kind: 'renderer' | 'mapping' }

/** Structural / mapping rules a Layout must satisfy (checked on Save). */
export function capabilityIssues(layout: LayoutDocument, seats: Seat[]): CapabilityIssue[] {
  const issues: CapabilityIssue[] = [];
  const byId = new Map(layout.objects.map((o) => [o.id, o]));
  const hosts = seatHostIndex(layout, seats);
  for (const o of layout.objects) {
    const cls = componentClassOf(o);
    if (o.parentId) {
      const parent = byId.get(o.parentId);
      if (parent && isWorkstationComposite(parent)) {
        const allowed = CAPABILITY_REGISTRY[componentClassOf(parent)].allowedChildTypes;
        if (cls === 'MACHINE' || (o.businessRef?.type === 'SEAT' && !allowed.includes('WORKER_SEAT') && !allowed.includes('MANAGEMENT_POSITION')))
          issues.push({ code: 'INVALID_CHILD', objectId: o.id, message: `${CAPABILITY_REGISTRY[componentClassOf(parent)].label} không chứa ${CAPABILITY_REGISTRY[cls].label}.`, kind: 'mapping' });
      }
    }
    if (o.clusterId && cls !== 'MACHINE') issues.push({ code: 'GRID_NON_MACHINE', objectId: o.id, message: 'Cụm máy chỉ chứa Machine Components.', kind: 'mapping' });
    if (o.businessRef && ['MACHINE_GRID', 'NAVIGATION', 'ARCHITECTURE', 'FACILITY', 'RUNTIME_OVERLAY', 'STORAGE', 'TRANSFER_TABLE', 'SUPERVISOR_DESK'].includes(cls) && o.businessRef.type === 'SEAT')
      issues.push({ code: 'SEAT_ON_NON_SEAT_COMPONENT', objectId: o.id, seatId: o.businessRef.id, message: `${CAPABILITY_REGISTRY[cls].label} không nhận mapping Seat.`, kind: 'mapping' });
    if (cls === 'MACHINE') {
      const own = (o.config?.source as { seatId?: string })?.seatId ?? (o.businessRef?.type === 'SEAT' ? o.businessRef.id : undefined);
      if (own && hosts.get(own)?.cls === 'PRODUCTION_WORKSTATION') issues.push({ code: 'MACHINE_ON_TABLE_SEAT', objectId: o.id, seatId: own, message: 'Máy được mapping vào Worker Seat của bàn sản xuất.', kind: 'mapping' });
      const comp = o.config?.companionSeatId as string | undefined;
      if (comp && hosts.get(comp)?.cls === 'PRODUCTION_WORKSTATION') issues.push({ code: 'MACHINE_COMPANION_TABLE_SEAT', objectId: o.id, seatId: comp, message: 'Máy liên kết người vận hành với Seat của bàn: bàn giữ Worker Seat, máy không hiển thị người vận hành.', kind: 'renderer' });
    }
  }
  return issues;
}
/** Save guard: block mapping issues that the stored version of this Layout did not already have. */
export function newCapabilityErrors(layout: LayoutDocument, seats: Seat[], baseline?: LayoutDocument): CapabilityIssue[] {
  const key = (i: CapabilityIssue) => `${i.code}:${i.objectId}:${i.seatId ?? ''}`;
  const before = new Set(baseline ? capabilityIssues(baseline, seats).map(key) : []);
  return capabilityIssues(layout, seats).filter((i) => i.kind === 'mapping' && !before.has(key(i)));
}

/** Runtime mapping audit (report only — nothing is deleted or changed). */
export function runtimeCapabilityAudit(layout: Pick<LayoutDocument, 'objects' | 'floorId'>, seats: Seat[]) {
  const hosts = seatHostIndex(layout, seats);
  const byId = new Map(seats.map((s) => [s.id, s]));
  const rows: { seatId: string; code: string; host: SeatHostClass; detail: string }[] = [];
  for (const [seatId, h] of hosts) {
    const s = byId.get(seatId);
    if (!s) continue;
    if (h.cls !== 'MACHINE' && s.machineId) rows.push({ seatId, code: 'MACHINE_ASSIGNED_TO_WORKER_SEAT', host: h.cls, detail: `Seat ${s.code} (${CAPABILITY_REGISTRY[h.cls].label}) đang gán máy ${s.machineId}.` });
    else if (h.cls !== 'MACHINE' && s.executionMode === 'HUMAN_MACHINE') rows.push({ seatId, code: 'HUMAN_MACHINE_WORKER_SEAT', host: h.cls, detail: `Seat ${s.code} thuộc WC có máy nhưng là ${CAPABILITY_REGISTRY[h.cls].label}.` });
    for (const i of h.issues) rows.push({ seatId, code: i.split(':')[0], host: h.cls, detail: `Máy ${i.split(':')[1]} liên kết Seat bàn ${s.code}.` });
  }
  return rows;
}
