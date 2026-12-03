import type { CanvasObject } from '../components/builder/builderTypes';
export type ConfigStatus = 'DRAFT' | 'ACTIVE' | 'INACTIVE';

export type ExecutionMode = 'HUMAN_ONLY' | 'HUMAN_MACHINE';

export type ProductionUnitType = 'PRODUCTION' | 'QC' | 'STORAGE' | 'SUPPORT';

export type ProductionLineType = 'LINE' | 'TEAM' | 'DEPARTMENT' | 'MIXED';

/**
 * Verified execution status color mapping from MES spec:
 * IN -> Yellow, SETUP -> Blue, ON -> Green, OFF -> Orange, OUT -> Gray
 * Unverified (neutral fallback in Phase 1): PLUGIN, PAUSE, PENDING
 */
export type BagExecutionStatus =
  | 'IN'
  | 'SETUP'
  | 'ON'
  | 'OFF'
  | 'OUT'
  | 'PLUGIN'
  | 'PAUSE'
  | 'PENDING';

export type VerifiedBagStatus = 'IN' | 'SETUP' | 'ON' | 'OFF' | 'OUT';

export type WorkerRuntimeStatus = 'WORKING' | 'AVAILABLE' | 'IDLE' | 'ABSENT';

export type MachineRuntimeStatus = 'RUNNING' | 'SETUP' | 'AVAILABLE' | 'MAINTENANCE' | 'OFFLINE';

export interface ChildBag {
  id: string;
  code: string;
  moCode: string;
  productName: string;
  quantity: number;
  targetQty: number;
  status: BagExecutionStatus;
  elapsedSeconds: number;
}

export interface BagItem {
  id: string;
  code: string;
  moCode: string;
  group: string;
  type: 'STANDARD' | 'REWORK' | 'SAMPLE';
  productName: string;
  quantity: number;
  targetQty: number;
  status: BagExecutionStatus;
  /** Elapsed active ON/SETUP time at current Workcenter Seat (seconds) */
  onSetupSeconds: number;
  /** Elapsed PAUSE time at current Workcenter Seat (seconds) */
  pauseSeconds: number;
  /** Elapsed PENDING time at current Workcenter Seat (seconds) */
  pendingSeconds: number;
  startedBy?: string;
  stoppedBy?: string;
  childBags: ChildBag[];
  /** Origin of the Bag (demo data: warehouse, previous WC, rework…). */
  source?: string;
}

export interface Worker {
  id: string;
  code: string;
  fullName: string;
  orgUnit: string;
  jobTitle: string;
  skillLevel: string; // HRM skill grade
  status: WorkerRuntimeStatus;
  idleSince?: string; // ISO string or HH:mm
  idleMinutes?: number;
  assignedSeatId: string | null;
  assignedWcId: string | null;
  assignedLineId: string | null;
  unitId: string;
  siteId: string;
  isAbsentToday: boolean;
  holdingBagCount: number;
}

export interface Machine {
  id: string;
  assetCode: string;
  name: string;
  machineGroup: string;
  mode: 'AUTO' | 'SEMI_AUTO' | 'MANUAL';
  assetStatus: 'OPERATIONAL' | 'MAINTENANCE_DUE' | 'STANDBY';
  runtimeStatus: MachineRuntimeStatus;
  hoursPerDay: number;
  idleSince?: string;
  idleMinutes?: number;
  assignedSeatId: string | null;
  eligibleWcIds: string[];
  unitId: string;
  siteId: string;
}

export interface SeatAuditInfo {
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface Seat {
  layoutGeometry?: { w:number; h:number; rotation:number; hidden:boolean };
  id: string;
  code: string;
  name: string;
  description?: string;
  wcId: string;
  unitId: string;
  siteId: string;
  /** Optional physical hierarchy mapping (independent from business hierarchy) */
  buildingId?: string;
  floorId?: string;
  physicalZoneId?: string;
  configStatus: ConfigStatus;
  executionMode: ExecutionMode;
  /** Relative grid coordinates inside Workcenter (px in 2D floorplan space) */
  x: number;
  y: number;
  row: number;
  col: number;
  workerId: string | null;
  machineId: string | null;
  /** When HUMAN_MACHINE is executing, worker overlay actor */
  overlayWorkerId?: string | null;
  bags: BagItem[];
  audit: SeatAuditInfo;
}

export interface Workcenter {
  id: string;
  code: string;
  name: string;
  parentType: 'UNIT' | 'LINE';
  parentId: string;
  unitId: string;
  siteId: string;
  /** Optional physical hierarchy mapping */
  buildingId?: string;
  floorId?: string;
  physicalZoneId?: string;
  executionMode: ExecutionMode;
  configStatus: ConfigStatus;
  x: number;
  y: number;
  w: number;
  h: number;
  columns: number;
  operationName: string;
}

export interface ProductionLine {
  id: string;
  code: string;
  name: string;
  type: ProductionLineType;
  unitId: string;
  siteId: string;
  /** Optional physical hierarchy mapping */
  buildingId?: string;
  floorId?: string;
  physicalZoneId?: string;
  configStatus: ConfigStatus;
  color: string;
  orgUnits: string[];
  managers: string[];
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ProductionUnit {
  id: string;
  code: string;
  name: string;
  type: ProductionUnitType;
  siteId: string;
  configStatus: ConfigStatus;
  color: string;
  managers: string[];
  description?: string;
  canvasWidth: number;
  canvasHeight: number;
}

export interface Site {
  id: string;
  code: string;
  name: string;
  location: string;
  configStatus: ConfigStatus;
}

/**
 * Independent Physical Hierarchy: Site -> Building -> Floor -> Physical Zone
 * Optional configuration layered cleanly without altering business hierarchy.
 */
export interface Building {
  id: string;
  code: string;
  name: string;
  siteId: string;
  description?: string;
  configStatus: ConfigStatus;
  floorIds: string[];
}

export interface Floor {
  id: string;
  code: string;
  shortLabel: string;
  name: string;
  levelIndex: number;
  buildingId: string;
  siteId: string;
  canvasWidth: number;
  canvasHeight: number;
  configStatus: ConfigStatus;
  description?: string;
  unitIds: string[];
  isClonedTemplate?: boolean;
}

export interface PhysicalZone {
  id: string;
  code: string;
  name: string;
  floorId: string;
  buildingId: string;
  siteId: string;
  unitId?: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  lineIds: string[];
  wcIds: string[];
}

export interface FloorLayout {
  extraObjects?: CanvasObject[];
  /** Navigation Layer V2 paths (drawn under machines / furniture / workers, never interactive in Monitor). */
  navigation?: CanvasObject[];
  floorId: string;
  canvasWidth: number;
  canvasHeight: number;
  zones: PhysicalZone[];
  elements: PhysicalElement[];
  benches: PhysicalBench[];
  lineFrames: Record<string, { x: number; y: number; w: number; h: number; rotation?: number; hidden?: boolean }>;
  wcFrames: Record<string, { x: number; y: number; w: number; h: number; rotation?: number; hidden?: boolean }>;
  /** Optional source drawing shown only as a Builder reference layer (never in Monitor). */
  reference?: FloorReferenceImage;
}

export interface FloorReferenceImage {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
  source: string;
  /** Drawing shown turned by this angle (deg) inside the box, e.g. 270 for the landscape G floor. */
  rotation?: number;
}

export type PhysicalViewMode = 'SITE_OVERVIEW' | 'BUILDING_OVERVIEW' | 'FLOOR_LAYOUT';

export type SemanticZoomTier = 'SITE_OVERVIEW' | 'UNIT_OVERVIEW' | 'LINE_WC' | 'SEAT_DETAIL';

export type SearchResultType =
  | 'LINE'
  | 'WORKCENTER'
  | 'SEAT'
  | 'WORKER'
  | 'MACHINE'
  | 'MO'
  | 'BAG';

export interface SearchResultItem {
  id: string;
  type: SearchResultType;
  code: string;
  title: string;
  subtitle: string;
  targetSeatId?: string;
  targetWcId?: string;
  targetLineId?: string;
  siteId: string;
  unitId: string;
  buildingId?: string;
  floorId?: string;
  buildingCode?: string;
  floorCode?: string;
  floorName?: string;
  /** Bounding box in target Floor canvas space for zoom-to-target */
  focusBox: { x: number; y: number; w: number; h: number };
}

export interface ManufacturingOrder {
  id: string;
  code: string;
  productName: string;
  productCategory: 'Nhẫn' | 'Dây chuyền' | 'Bông tai' | 'Lắc tay' | 'Mặt dây chuyền';
  material: string;
  targetQty: number;
  siteId: string;
}

export type DisplayMode = 'EXECUTION_STATUS' | 'BAG_WORKLOAD' | 'PHYSICAL_LAYOUT';

export type PhysicalElementType =
  | 'WALL'
  | 'ROOM'
  | 'PILLAR'
  | 'ROLLER_DOOR'
  | 'DOOR'
  | 'SINK'
  | 'AMANO'
  | 'ARROW_UP'
  | 'SUPERVISOR_DESK'
  | 'TRANSFER_TABLE'
  | 'SORTING_TABLE'
  | 'RESTROOM'
  | 'RACK'
  | 'DIMENSION'
  // Digitised factory floor plans (rendered through the shared Object Library)
  | 'STAIRS'
  | 'EMERGENCY_EXIT'
  | 'DIRECTIONAL_AISLE'
  | 'PARTITION_WALL'
  | 'AREA'
  | 'LINE_AREA'
  | 'SEAT_SLOT'
  | 'CABINET'
  | 'LASER_UNIT'
  | 'POLISHING_MACHINE'
  | 'CASTING_MACHINE'
  | 'HTJ_MACHINE'
  | 'GENERIC_MACHINE'
  | 'FURNACE'
  | 'DRYING_UNIT'
  | 'ULTRASONIC_UNIT'
  | 'SPRAY_STATION'
  | 'MIXING_UNIT'
  | 'HOT_WATER_TANK'
  | 'OVERFLOW_TANK'
  | 'STORAGE_TANK'
  | 'BOMB_CAGE'
  | 'CUTTING_STATION'
  | 'QC_WORKBENCH'
  | 'PACKING_TABLE'
  | 'SINGLE_BENCH'
  | 'DOUBLE_BENCH'
  // Machine Library V2 types without an earlier element type
  | 'HTJ_CNC'
  | 'HTJ_WIRE_CHAIN'
  | 'WIRE_DRAWING'
  | 'ROLLING_MILL'
  | 'WIRE_WELDER'
  | 'FORMING_MACHINE'
  | 'PUK_MACHINE'
  | 'CUTTING_MACHINE'
  | 'WAX_INJECTOR'
  | 'RESIN_PRINTER';

export interface PhysicalElement {
  operatorSide?:'bottom-right'|'left'|'right'|'top'|'bottom';
  rotation?: number;
  hidden?: boolean;
  id: string;
  type: PhysicalElementType;
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  /** Optional dimension text in mm (e.g. "11400", "4800") */
  dimensionText?: string;
  orientation?: 'HORIZONTAL' | 'VERTICAL';
  /** Physical object not linked to any business entity (Line/WC/Seat) yet. */
  unmapped?: boolean;
  /** Physical context read from the source drawing (area/room/line label). Not a business code. */
  areaLabel?: string;
  lineLabel?: string;
  /** Equipment type derived from the named process area, not from the symbol itself. */
  inferredFromArea?: boolean;
  /** Workcenter this physical production object belongs to (mock master data mapping). */
  wcId?: string;
  /** Seat created for this machine position (machines without a drawn chair). */
  seatId?: string;
  /** Parametric workstation drawing (Builder: seats per side, facing, capacity). */
  workstation?: { seatsA?: number; seatsB?: number; facing?: 'A' | 'B'; capacity?: number };
}

export interface PhysicalBench {
  workstation?: { workstationKind?: import('../components/object-library/WorkstationV2').WorkstationKind; seatsA?: number; seatsB?: number };
  rotation?: number;
  hidden?: boolean;
  id: string;
  wcId: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Grid cells inside the physical bench (e.g. 4 rows x 1 col for Laser, 5x2 for Setting) */
  rows: number;
  cols: number;
  subLabels?: string[];
  /** Physical line label from the drawing when the bench has no Workcenter mapping (wcId === ''). */
  lineLabel?: string;
}

export interface UnitPhysicalLayout {
  unitId: string;
  elements: PhysicalElement[];
  benches: PhysicalBench[];
}

export interface UnitCanvasFrame {
  unit: ProductionUnit;
  offsetX: number;
  offsetY: number;
}

export type DemoScenario = 'LIVE' | 'DISCONNECTED' | 'EMPTY_LAYOUT';

export type PageMode = 'MONITOR' | 'DISPATCH' | 'BUILDER';

export interface DispatchPendingBag {
  id: string;
  code: string;
  moCode: string;
  group: string;
  type: 'STANDARD' | 'REWORK' | 'SAMPLE';
  productName: string;
  quantity: number;
  targetQty: number;
  operationName: string;
  requiredMode: ExecutionMode;
  priority: 'URGENT' | 'HIGH' | 'NORMAL';
  siteId: string;
  unitId: string;
  waitingMinutes: number;
}

export interface DispatchTargetEligibility {
  eligible: boolean;
  reason: string;
  warning?: string;
}

export type ResourceTabKey =
  | 'IDLE_WORKERS'
  | 'IDLE_MACHINES'
  | 'UNASSIGNED_MACHINES'
  | 'UNASSIGNED_WORKERS'
  | 'ALL_WORKERS';

export interface BagTransferEvent {
  id: string;
  bagCode: string;
  fromSeatId: string;
  toSeatId: string;
  fromSeatCode: string;
  toSeatCode: string;
  fromWcId: string;
  toWcId: string;
  unitId: string;
  isCrossFloor: boolean;
  fromFloorId?: string;
  toFloorId?: string;
  fromFloorCode?: string;
  toFloorCode?: string;
  fromBuildingCode?: string;
  toBuildingCode?: string;
  timestamp: number;
}

export type RuntimeActivityType =
  | 'BAG_TRANSFER'
  | 'STATUS_CHANGE'
  | 'BAG_COUNT'
  | 'RESOURCE_ASSIGN';

export interface RuntimeActivityEvent {
  id: string;
  type: RuntimeActivityType;
  title: string;
  detail: string;
  seatId?: string;
  wcId?: string;
  unitId: string;
  buildingId?: string;
  floorId?: string;
  fromFloorLabel?: string;
  toFloorLabel?: string;
  statusColor: string;
  timestampLabel: string;
  createdAt: number;
}
