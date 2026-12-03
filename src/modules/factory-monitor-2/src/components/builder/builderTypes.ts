/** Canvas object types for the Layout Builder. Independent from runtime Monitor state. */

export type CanvasLayer = 'PHYSICAL' | 'PRODUCTION' | 'RUNTIME';
export type LayoutStatus = 'DRAFT' | 'PUBLISHED';

export interface CanvasObject {
  /** Presentation owner only; Seat business identity/mapping remain independent. */
  operatorMachineId?:string;
  /** V3 composite ownership; x/y remain a compatibility projection of this local anchor. */
  parentId?: string;
  seatAnchor?: { x:number; y:number; side:'A'|'B'; index:number; custom?:boolean };
  /** Flexible Machine Grid V3.1: Parent grid id and stable Cell id of a machine Child. */
  clusterId?: string;
  cellId?: string;
  id: string;
  typeId: string; // from OBJECT_CATALOG
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number; // degrees
  /** Label/business code coming from the source data (bench label, WC code, Seat code…). */
  label?: string;
  /** Editable display name (F2 / double-click). Never changes businessRef, entity id or business code. */
  displayName?: string;
  locked: boolean;
  hidden: boolean;
  zIndex: number;
  layer: CanvasLayer;
  config?: Record<string, unknown>;
  /** Business entity mapping (does NOT create or delete entities) */
  businessRef?: {
    type: 'UNIT' | 'LINE' | 'WC' | 'SEAT';
    id: string;
  };
}

export interface WcMapping {
  wcId: string;
  objectId: string;
  seatCount?: number;
}

export interface LayoutVersion {
  version: number;
  savedAt: string;
  label: string;
  objects: CanvasObject[];
  wcMappings: WcMapping[];
}

export interface LayoutDocument {
  machineComponentVersion?:number;
  /** Supervisor desk User Anchors: seating side chosen for existing desks. */
  managementAnchorVersion?:number;
  workstationEnhancementVersion?:3.2;
  machineGridMigration?: { version: number; grids: number };
  /** Factory Navigation Layer V2 migration marker. */
  navigationVersion?: number;
  workstationMigration?: { version:3.1; unresolved:{seatId:string;reason:string;candidates:string[]}[] };
  /** Draft definitions become master data only after the layout is saved. */
  mockMasterData?: { workcenters: import('../../types/mes').Workcenter[]; seats: import('../../types/mes').Seat[]; removedSeatIds?: string[] };
  id: string;
  name: string;
  version: number;
  status: LayoutStatus;
  floorId: string;
  buildingId: string;
  siteId: string;
  canvasWidth: number;
  canvasHeight: number;
  objects: CanvasObject[];
  wcMappings: WcMapping[];
  history: LayoutVersion[];
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  /** Version of the built-in seed this document was created from (built-in layouts only). */
  seedVersion?: number;
  /** Optional source drawing for the Builder reference overlay (not shown in Monitor). */
  /** rotation: the drawing is shown turned (deg, e.g. 270 = G landscape, 90° counter-clockwise). */
  reference?: { src: string; x: number; y: number; w: number; h: number; source: string; rotation?: number };
  /** Factory Layout Restoration (PDF alignment, equipment identification, G landscape). */
  layoutRestorationVersion?: number;
}

export type ResizeHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w';

export interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
}

export interface EditorState {
  layout: LayoutDocument;
  selectedIds: string[];
  clipboard: CanvasObject[];
  isDirty: boolean;
}

export type EditorAction =
  | { type: 'SET_LAYOUT'; layout: LayoutDocument }
  | { type: 'REPLACE_LAYOUT'; layout: LayoutDocument }
  | { type: 'ADD_OBJECT'; object: CanvasObject }
  | { type: 'UPDATE_OBJECTS'; updates: Partial<CanvasObject> & { id: string }[] }
  | { type: 'DELETE_SELECTED' }
  | { type: 'SELECT'; ids: string[] }
  | { type: 'DESELECT_ALL' }
  | { type: 'SET_CLIPBOARD'; objects: CanvasObject[] }
  | { type: 'SET_WC_MAPPING'; mapping: WcMapping }
  | { type: 'REMOVE_WC_MAPPING'; wcId: string }
  | { type: 'MARK_CLEAN' };

export function newLayoutId(): string {
  return `layout-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function newObjectId(): string {
  return `obj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
