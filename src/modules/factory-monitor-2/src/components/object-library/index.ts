import { NAV_LIBRARY } from '../../utils/navigation';
import { ObjectCatalogGroup, ObjectCatalogItem } from './types';
import { MACHINE_V2_CATALOG } from './machineV2Assets';
import { MACHINE_LIBRARY_VARIANT } from './MachineV2';
import { WORKSTATION_V2_CATALOG } from './WorkstationV2';
import { WORKSTATION_REGISTRY, compositeGeometry,WORKSTATION_COMPONENT_REGISTRY,specialGeometry,type SpecialParameters,type SpecialWorkstationKind } from '../../utils/workstationRegistry';
export { WORKSTATION_REGISTRY,WORKSTATION_COMPONENT_REGISTRY } from '../../utils/workstationRegistry';
export { WorkstationBase } from './WorkstationBase';

export * from './types';
export { ObjectFrame } from './ObjectFrame';
export {
  WallObject,
  DoorObject,
  ColumnObject,
  StairsObject,
  ElevatorObject,
  WashBasinObject,
  CabinetObject,
  WalkwayObject,
  ZoneObject,
} from './PhysicalObjects';
export {
} from './ProductionObjects';
export {
  RoomContainerObject,
  EmergencyExitObject,
  RestroomObject,
  DirectionalAisleObject,
} from './FactoryFloorObjects';
export {
  MachineV2Object, MACHINE_LIBRARY_VARIANT,
  HtjCncObject, HtjWireChainObject, HtjMachineObject, WireDrawingObject, RollingMillObject, WireWelderObject, FormingMachineObject,
  LaserMachineObject, PUKMachineObject, PolishingMachineObject, CuttingMachineObject,
  CastingMachineObject, WaxInjectorObject, ResinPrinterObject,
  UltrasonicUnitObject, SprayStationObject, MixingUnitObject, FurnaceObject, DryingUnitObject,
  HotWaterTankObject, OverflowTankObject, StorageTankObject, AmanoObject, BombCageObject, GenericMachineObject,
} from './MachineV2';
export { MACHINE_V2_CATALOG } from './machineV2Assets';
export {
  WorkstationV2Object, WORKSTATION_V2_CATALOG, WORKSTATION_KIND_BY_ID, CAPABILITY_LABEL, WorkstationDetailContext,
  SingleWorkbenchObject, DoubleWorkbenchObject, AssemblyBenchObject, SupervisorDeskObject, BagStorageRackObject,
  CuttingStationObject, TransferTableObject, SortingTableObject, QCWorkbenchObject, PackingTableObject,
} from './WorkstationV2';
export type { ObjectCapability, WorkstationKind, WorkstationParams } from './WorkstationV2';
export { renderLibraryObject, LibraryObjectBox } from './renderLibraryObject';
export {
  WorkerAvatarObject,
  MachineMarkerObject,
  EmptySeatObject,
  BagCounterObject,
  StatusMarkerObject,
  WorkerRuntimeOverlayObject,
  TransferBagObject,
  deriveInitials,
} from './RuntimeObjects';

export const OBJECT_CATALOG: ObjectCatalogItem[] = [
  // Physical Objects (9)
  {
    id: 'wall',
    name: 'Wall',
    layer: 'PHYSICAL',
    defaultWidth: 120,
    defaultHeight: 12,
    summary: 'Tường kết cấu / vách ngăn mặt bằng 2D.',
  },
  {
    id: 'door',
    name: 'Door',
    layer: 'PHYSICAL',
    defaultWidth: 56,
    defaultHeight: 56,
    summary: 'Cửa mở quay đơn hoặc đôi kèm cung quét 90°.',
  },
  {
    id: 'column',
    name: 'Column',
    layer: 'PHYSICAL',
    defaultWidth: 26,
    defaultHeight: 26,
    summary: 'Cột chịu lực kiến trúc nhà xưởng.',
  },
  {
    id: 'stairs',
    name: 'Stairs',
    layer: 'PHYSICAL',
    defaultWidth: 96,
    defaultHeight: 60,
    summary: 'Cầu thang bộ với bậc đều và hướng di chuyển.',
  },
  {
    id: 'elevator',
    name: 'Elevator',
    layer: 'PHYSICAL',
    defaultWidth: 68,
    defaultHeight: 68,
    summary: 'Hộp thang máy kỹ thuật và cửa trượt.',
  },
  {
    id: 'wash-basin',
    name: 'Wash Basin',
    layer: 'PHYSICAL',
    defaultWidth: 96,
    defaultHeight: 42,
    summary: 'Khu bồn rửa tay kỹ thuật đơn / đôi.',
  },
  {
    id: 'cabinet',
    name: 'Cabinet',
    layer: 'PHYSICAL',
    defaultWidth: 96,
    defaultHeight: 34,
    summary: 'Tủ dụng cụ, tủ locker chia ngăn.',
  },
  {
    id: 'walkway',
    name: 'Walkway',
    layer: 'PHYSICAL',
    defaultWidth: 140,
    defaultHeight: 38,
    summary: 'Lối đi nội bộ phân xưởng và hướng luồng.',
  },
  {
    id: 'zone',
    name: 'Zone',
    layer: 'PHYSICAL',
    defaultWidth: 160,
    defaultHeight: 96,
    summary: 'Vùng phân khu nền nét đứt tách biệt lớp động.',
  },

  // Production Objects (9)
  {
    id: 'single-workbench',
    name: 'Single Workbench',
    layer: 'PRODUCTION',
    defaultWidth: 108,
    defaultHeight: 48,
    summary: 'Single-sided Bench — bàn thao tác 1 mặt gồm các khoang làm việc.',
  },
  {
    id: 'double-workbench',
    name: 'Double Workbench',
    layer: 'PRODUCTION',
    defaultWidth: 116,
    defaultHeight: 88,
    summary: 'Double-sided Bench — cụm bàn đôi 2 mặt có vách ngăn trung tâm.',
  },
  {
    id: 'assembly-bench',
    name: 'Assembly Bench',
    layer: 'PRODUCTION',
    defaultWidth: 136,
    defaultHeight: 64,
    summary: 'Bàn lắp ráp, lựa hàng và trung chuyển.',
  },
  {
    id: 'laser-machine',
    name: 'Laser Machine',
    layer: 'PRODUCTION',
    defaultWidth: 62,
    defaultHeight: 62,
    summary: 'Máy hàn & khắc Laser nhìn từ trên xuống.',
  },
  {
    id: 'puk-machine',
    name: 'PUK Machine',
    layer: 'PRODUCTION',
    defaultWidth: 56,
    defaultHeight: 56,
    summary: 'Máy hàn vi điểm PUK kèm kính hiển vi đôi.',
  },
  {
    id: 'polishing-machine',
    name: 'Polishing Machine',
    layer: 'PRODUCTION',
    defaultWidth: 76,
    defaultHeight: 50,
    summary: 'Máy đánh bóng 2 trục kèm buồng hút bụi.',
  },
  {
    id: 'casting-machine',
    name: 'Casting Machine',
    layer: 'PRODUCTION',
    defaultWidth: 66,
    defaultHeight: 66,
    summary: 'Máy đúc chân không với buồng nung tròn.',
  },
  {
    id: 'supervisor-desk',
    name: 'Supervisor Desk',
    layer: 'PRODUCTION',
    defaultWidth: 104,
    defaultHeight: 58,
    summary: 'Bàn tổ trưởng kèm vị trí màn hình & ghế.',
  },
  {
    id: 'bag-storage-rack',
    name: 'Bag Storage Rack',
    layer: 'PRODUCTION',
    defaultWidth: 108,
    defaultHeight: 38,
    summary: 'Giá kệ lưu trữ khay Bag WIP theo ngăn.',
  },

  // Factory floor-plan additions (audited 2026-12: only types missing above)
  { id: 'room-container', name: 'Room Container', layer: 'PHYSICAL', group: 'ARCHITECTURE', defaultWidth: 220, defaultHeight: 140, summary: 'Phòng kín có tường bao và tên phòng (MC, KHO, Phòng QC…).' },
  { id: 'partition-wall', name: 'Partition Wall', layer: 'PHYSICAL', group: 'ARCHITECTURE', defaultWidth: 120, defaultHeight: 8, summary: 'Vách ngăn nhẹ — biến thể PARTITION của Wall.' },
  { id: 'emergency-exit', name: 'Emergency Exit', layer: 'PHYSICAL', group: 'ARCHITECTURE', defaultWidth: 24, defaultHeight: 80, summary: 'Cửa thoát hiểm trên tường bao.' },
  { id: 'restroom', name: 'Restroom', layer: 'PHYSICAL', group: 'ARCHITECTURE', defaultWidth: 120, defaultHeight: 56, summary: 'Khối vệ sinh / WC chia buồng.' },
  { id: 'directional-aisle', name: 'Directional Aisle', layer: 'PHYSICAL', group: 'ARCHITECTURE', defaultWidth: 28, defaultHeight: 100, summary: 'Mũi tên hướng lối đi (xoay để đổi hướng).' },
  { id: 'amano', name: 'Amano', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 72, defaultHeight: 40, summary: 'Máy Amano (máy hút bụi / thu hồi) đặt cạnh tường.' },
  { id: 'furnace', name: 'Furnace', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 64, defaultHeight: 64, summary: 'Lò nung.' },
  { id: 'drying-unit', name: 'Drying Unit', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 70, defaultHeight: 56, summary: 'Máy sấy (Sấy lớn).' },
  { id: 'ultrasonic-unit', name: 'Ultrasonic Unit', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 64, defaultHeight: 48, summary: 'Máy / bể siêu âm (SÂ).' },
  { id: 'spray-station', name: 'Spray Station', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 72, defaultHeight: 72, summary: 'Trạm xịt.' },
  { id: 'mixing-unit', name: 'Mixing Unit', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 60, defaultHeight: 60, summary: 'Thiết bị khuấy.' },
  { id: 'hot-water-tank', name: 'Hot Water Tank', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 52, defaultHeight: 52, summary: 'Bể nước nóng.' },
  { id: 'overflow-tank', name: 'Overflow Tank', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 52, defaultHeight: 52, summary: 'Bồn tràn.' },
  { id: 'storage-tank', name: 'Storage Tank', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 52, defaultHeight: 52, summary: 'Bồn chứa / Tank.' },
  { id: 'bomb-cage', name: 'Lồng bom', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 56, defaultHeight: 90, summary: 'Lồng bom (khu CST).' },
  { id: 'cutting-station', name: 'Cutting Station', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 96, defaultHeight: 40, summary: 'Bàn / trạm cắt ru.' },
  { id: 'generic-machine', name: 'Generic Machine', layer: 'PRODUCTION', group: 'EQUIPMENT', defaultWidth: 64, defaultHeight: 48, summary: 'Thiết bị chưa xác định loại — chấm cam = chưa mapping.' },
  { id: 'transfer-table', name: 'Transfer Table', layer: 'PRODUCTION', group: 'FURNITURE', defaultWidth: 52, defaultHeight: 130, summary: 'Bàn trung chuyển.' },
  { id: 'sorting-table', name: 'Sorting Table SA/B4', layer: 'PRODUCTION', group: 'FURNITURE', defaultWidth: 176, defaultHeight: 52, summary: 'Bàn lựa hàng SA/B4.' },
  { id: 'qc-workbench', name: 'QC Workbench', layer: 'PRODUCTION', group: 'FURNITURE', defaultWidth: 150, defaultHeight: 40, summary: 'Bàn kiểm tra QC.' },
  { id: 'packing-table', name: 'Packing Table', layer: 'PRODUCTION', group: 'FURNITURE', defaultWidth: 140, defaultHeight: 70, summary: 'Bàn đóng gói.' },

  // Runtime Objects (7)
  {
    id: 'worker-avatar',
    name: 'Worker Avatar',
    layer: 'RUNTIME',
    defaultWidth: 44,
    defaultHeight: 56,
    summary: 'Avatar công nhân hỗ trợ ảnh thật và fallback initials.',
  },
  {
    id: 'machine-marker',
    name: 'Machine Marker',
    layer: 'RUNTIME',
    defaultWidth: 52,
    defaultHeight: 52,
    summary: 'Marker trạng thái máy tách rời hình học thiết bị.',
  },
  {
    id: 'empty-seat',
    name: 'Empty Seat',
    layer: 'RUNTIME',
    defaultWidth: 44,
    defaultHeight: 44,
    summary: 'Vị trí Seat trống chờ gán công nhân hoặc máy.',
  },
  {
    id: 'bag-counter',
    name: 'Bag Counter',
    layer: 'RUNTIME',
    defaultWidth: 48,
    defaultHeight: 24,
    summary: 'Bộ đếm số lượng Bag sử dụng số thẳng hàng tabular.',
  },
  {
    id: 'status-marker',
    name: 'Status Marker',
    layer: 'RUNTIME',
    defaultWidth: 68,
    defaultHeight: 24,
    summary: 'Thẻ trạng thái thực thi theo màu chuẩn MES.',
  },
  {
    id: 'worker-runtime-overlay',
    name: 'Worker Runtime Overlay',
    layer: 'RUNTIME',
    defaultWidth: 56,
    defaultHeight: 56,
    summary: 'Lớp phủ người vận hành gắn trên trạm máy.',
  },
  {
    id: 'transfer-bag',
    name: 'Transfer Bag',
    layer: 'RUNTIME',
    defaultWidth: 120,
    defaultHeight: 42,
    summary: 'Thẻ Bag và tuyến điều chuyển giữa các vị trí.',
  },
];

/** Panel group for every catalog item (Single/Double Workbench = Single-/Double-sided Bench). */
const GROUP_BY_ID: Record<string, ObjectCatalogGroup> = {
  'single-workbench': 'FURNITURE', 'double-workbench': 'FURNITURE', 'assembly-bench': 'FURNITURE',
  'supervisor-desk': 'FURNITURE', 'bag-storage-rack': 'FURNITURE', cabinet: 'FURNITURE',
  'laser-machine': 'EQUIPMENT', 'puk-machine': 'EQUIPMENT', 'polishing-machine': 'EQUIPMENT', 'casting-machine': 'EQUIPMENT',
};
for (const item of OBJECT_CATALOG) {
  item.group ??= GROUP_BY_ID[item.id] ?? (item.layer === 'PHYSICAL' ? 'ARCHITECTURE' : item.layer === 'RUNTIME' ? 'RUNTIME' : 'EQUIPMENT');
}

/**
 * Machine Library V2.1: the 24 V2 machine components + HTJ Machine. Existing catalog ids keep
 * their id (Layouts and Builder objects reference them); missing ones are added.
 */
for (const m of MACHINE_V2_CATALOG) {
  const id = Object.keys(MACHINE_LIBRARY_VARIANT).find((k) => MACHINE_LIBRARY_VARIANT[k] === m.variant)!;
  const existing = OBJECT_CATALOG.find((c) => c.id === id);
  const patch = { name: m.name, group: 'EQUIPMENT' as const, machineCategory: m.group, summary: `${m.group} · Motion: ${m.motion}.` };
  if (existing) Object.assign(existing, patch);
  else OBJECT_CATALOG.push({ id, layer: 'PRODUCTION', defaultWidth: 72, defaultHeight: 75, ...patch });
}
// "Bàn cắt ru" is a workbench (furniture), distinct from the V2 "Máy cắt ru" machine.
const cuttingBench = OBJECT_CATALOG.find((c) => c.id === 'cutting-station');
if (cuttingBench) Object.assign(cuttingBench, { name: 'Bàn cắt ru', group: 'FURNITURE' as const });
// Keep machines in the approved V2 catalogue order.
const machineOrder = MACHINE_V2_CATALOG.map((m) => Object.keys(MACHINE_LIBRARY_VARIANT).find((k) => MACHINE_LIBRARY_VARIANT[k] === m.variant)!);
const machines = machineOrder.map((id) => OBJECT_CATALOG.find((c) => c.id === id)!);
for (const m of machines) OBJECT_CATALOG.splice(OBJECT_CATALOG.indexOf(m), 1);
OBJECT_CATALOG.splice(OBJECT_CATALOG.findIndex((c) => c.layer === 'RUNTIME'), 0, ...machines);

/** Workstation Library V2: the 10 production furniture components (names + capability). */
for (const w of WORKSTATION_V2_CATALOG) {
  const item = OBJECT_CATALOG.find((c) => c.id === w.id);
  if (item) Object.assign(item, { name: w.name, group: 'FURNITURE' as const, capability: w.capability, summary: `${w.note}` });
  if(item){const entry=WORKSTATION_COMPONENT_REGISTRY[w.id],d=entry.production?compositeGeometry(WORKSTATION_REGISTRY[w.id].defaults):specialGeometry(entry.defaults as SpecialParameters,w.kind as SpecialWorkstationKind);Object.assign(item,{defaultWidth:d.w,defaultHeight:d.h,summary:entry.production?'Composite V3.2 · Seat & dụng cụ theo từng vị trí':'Composite V3.2 · Vị trí quản lý / Storage Slots · không tạo Seat sản xuất'});}
}
/** Flexible Machine Grid V3.1 (Machine Cluster): an Equipment structure reusing the approved machine assets. */
OBJECT_CATALOG.splice(OBJECT_CATALOG.findIndex((c) => c.layer === 'RUNTIME'), 0, {
  id: 'machine-grid', layer: 'PRODUCTION', name: 'Cụm máy (Grid)', group: 'EQUIPMENT', capability: 'MACHINE_EQUIPMENT',
  defaultWidth: 336, defaultHeight: 84,
  summary: 'Flexible Machine Grid V3.1 · tạo ô trước, đặt từng loại máy (Machine Assets đã duyệt) vào ô; mỗi máy độc lập.',
});
/** Factory Navigation Layer V2: eight parametric navigation components. */
for (const n of NAV_LIBRARY) OBJECT_CATALOG.push({ id: n.id, layer: 'PHYSICAL', name: n.name, group: 'NAVIGATION', defaultWidth: n.w, defaultHeight: n.h, summary: n.summary });
const AUX_EQUIPMENT = new Set(['hot-water-tank', 'overflow-tank', 'storage-tank', 'amano', 'bomb-cage']);
for (const item of OBJECT_CATALOG) {
  item.capability ??= item.machineCategory ? (AUX_EQUIPMENT.has(item.id) ? 'SUPPORT' : 'MACHINE_EQUIPMENT')
    : item.layer === 'RUNTIME' ? undefined : 'SUPPORT';
}
