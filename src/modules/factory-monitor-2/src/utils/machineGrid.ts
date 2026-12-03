/**
 * Flexible Machine Grid V3.1 (Parametric Machine Cluster V3).
 *
 * A Machine Grid is a Parent CanvasObject (`typeId: 'machine-grid'`) that owns a
 * structure of Cells with stable ids. Each placed machine is an independent Child
 * CanvasObject (an `existing-element` machine using the Machine V2.1 component) that
 * references its Parent by `clusterId` and its Cell by `cellId`. Children keep their
 * own Object ID, Machine/Seat/WC mapping and runtime: the grid never stores runtime.
 *
 * Child world geometry is a projection of: Parent position/rotation → Cell centre →
 * operator-side shift → optional per-child `cellOffset` (kept by migration so the
 * digitised coordinates are preserved exactly). Machines keep their own w/h (never
 * stretched); Auto Size grows the Cells to fit the largest machine footprint.
 *
 * Independent from the Composite Workstation `parentId/seatAnchor` mechanism.
 */
import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { ExecutionMode, PhysicalElementType, ProductionLine, ProductionUnit, Seat, Workcenter } from '../types/mes';
import { MACHINE_ELEMENT_TYPES, MACHINE_SHORT_NAME, AUX_MACHINE_TYPES } from './machineTypes';
import {projectOperatorChanges} from './machineComponent';

export const MACHINE_GRID_TYPE = 'machine-grid';
export const MACHINE_GRID_VERSION = 3.1;
export type OperatorSide = 'left' | 'right' | 'top' | 'bottom';
export type WalkwayAxis = 'none' | 'row' | 'col';
export interface GridCell { id: string; r: number; c: number }
export interface MachineGridParams {
  rows: number; cols: number;
  cellW: number; cellH: number;
  gapX: number; gapY: number;
  autoSize: boolean;
  operator: OperatorSide;
  mirrorRows: boolean;
  /** A walkway after every `every` rows (axis row) or columns (axis col). */
  walkway: { axis: WalkwayAxis; every: number; width: number };
  /** Extra spacing after row i / column i (individual distance between machine rows). */
  rowGaps: number[]; colGaps: number[];
  cells: GridCell[];
}
export interface GridPreset { id: string; label: string; rows: number; cols: number; mirrorRows?: boolean; walkway?: MachineGridParams['walkway'] }
export const GRID_PRESETS: GridPreset[] = [
  { id: 'single', label: 'Máy đơn 1×1', rows: 1, cols: 1 },
  { id: 'linear', label: 'Dãy thẳng 1×4', rows: 1, cols: 4 },
  { id: 'double', label: 'Dãy đôi 2×4', rows: 2, cols: 4, mirrorRows: true },
  { id: 'grid44', label: 'Lưới 4×4', rows: 4, cols: 4 },
  { id: 'grid46', label: 'Lưới 4×6', rows: 4, cols: 6, walkway: { axis: 'row', every: 2, width: 48 } },
];

const PAD = 6;
const OP = 24; // operator strip reserved on the operator side
const MIN_CELL = 40;
const MIN_FIXED = 16; // fixed cells may hug small digitised machines
export const MAX_GRID = 24;

const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`);
export const newCellId = () => `cell-${uid()}`;

export const isMachineGrid = (o?: CanvasObject) => o?.typeId === MACHINE_GRID_TYPE;
export const gridChildren = (objects: CanvasObject[], gridId: string) => objects.filter((o) => o.clusterId === gridId);
const src = (o: CanvasObject) => (o.config?.source ?? {}) as { type?: PhysicalElementType; seatId?: string; wcId?: string; [k: string]: unknown };
export const childType = (o: CanvasObject) => src(o).type;

export function defaultGridParams(rows = 1, cols = 4, extra: Partial<MachineGridParams> = {}): MachineGridParams {
  const cells: GridCell[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push({ id: newCellId(), r, c });
  return { rows, cols, cellW: 72, cellH: 72, gapX: 12, gapY: 12, autoSize: true, operator: 'bottom', mirrorRows: false,
    walkway: { axis: 'none', every: 1, width: 48 }, rowGaps: [], colGaps: [], cells, ...extra };
}

export function gridParams(o: CanvasObject): MachineGridParams {
  const raw = (o.config?.machineGrid ?? {}) as Partial<MachineGridParams>;
  const base = defaultGridParams(0, 0);
  const p = { ...base, ...raw, walkway: { ...base.walkway, ...raw.walkway } } as MachineGridParams;
  p.rows = clampInt(p.rows, 1, MAX_GRID); p.cols = clampInt(p.cols, 1, MAX_GRID);
  p.cells = (raw.cells ?? []).filter((c) => c.r < p.rows && c.c < p.cols);
  return p;
}
const clampInt = (v: unknown, min: number, max: number) => Math.min(max, Math.max(min, Math.round(Number(v) || min)));

/** Operator side of a row (mirrored rows face the other way). */
export function rowOperator(p: MachineGridParams, r: number): OperatorSide {
  if (!p.mirrorRows || r % 2 === 0) return p.operator;
  return ({ left: 'right', right: 'left', top: 'bottom', bottom: 'top' } as const)[p.operator];
}
const rowTurn = (p: MachineGridParams, r: number) => (p.mirrorRows && r % 2 === 1 ? 180 : 0);
const norm = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;

/** Footprint of a machine child inside its cell (local, unrotated grid frame). */
export function childFootprint(o: CanvasObject, p: MachineGridParams, r: number) {
  const rot = norm(Number(o.config?.cellRotation ?? 0) + rowTurn(p, r));
  return rot % 180 === 90 ? { w: o.h, h: o.w } : { w: o.w, h: o.h };
}

/** Cell size: fixed, or Auto Size from the largest machine footprint + operator strip. */
export function effectiveCellSize(p: MachineGridParams, children: CanvasObject[]) {
  if (!p.autoSize) return { w: Math.max(MIN_FIXED, p.cellW), h: Math.max(MIN_FIXED, p.cellH) };
  const side = p.operator === 'left' || p.operator === 'right' ? 'x' : 'y';
  let w = MIN_CELL, h = MIN_CELL;
  for (const ch of children) {
    const cell = p.cells.find((c) => c.id === ch.cellId);
    if (!cell) continue;
    const f = childFootprint(ch, p, cell.r);
    w = Math.max(w, f.w + (side === 'x' ? OP : 0));
    h = Math.max(h, f.h + (side === 'y' ? OP : 0));
  }
  if (!children.length) return { w: Math.max(MIN_CELL, p.cellW), h: Math.max(MIN_CELL, p.cellH) };
  return { w: Math.ceil(w), h: Math.ceil(h) };
}

export function gridGeometry(p: MachineGridParams, cell: { w: number; h: number }) {
  const colX: number[] = [], rowY: number[] = [];
  let x = PAD;
  for (let c = 0; c < p.cols; c++) {
    colX.push(x);
    x += cell.w + p.gapX + (p.colGaps[c] ?? 0) + (p.walkway.axis === 'col' && (c + 1) % Math.max(1, p.walkway.every) === 0 && c < p.cols - 1 ? p.walkway.width : 0);
  }
  let y = PAD;
  for (let r = 0; r < p.rows; r++) {
    rowY.push(y);
    y += cell.h + p.gapY + (p.rowGaps[r] ?? 0) + (p.walkway.axis === 'row' && (r + 1) % Math.max(1, p.walkway.every) === 0 && r < p.rows - 1 ? p.walkway.width : 0);
  }
  return { colX, rowY, w: colX[p.cols - 1] + cell.w + PAD, h: rowY[p.rows - 1] + cell.h + PAD, cell };
}

/** Machine centre offset from the cell centre: the operator strip sits on the operator side. */
function machineShift(p: MachineGridParams, r: number, cell: { w: number; h: number }, f: { w: number; h: number }) {
  const side = rowOperator(p, r);
  const room = side === 'left' || side === 'right' ? Math.min(OP, Math.max(0, cell.w - f.w)) : Math.min(OP, Math.max(0, cell.h - f.h));
  const d = room / 2;
  return side === 'left' ? { x: d, y: 0 } : side === 'right' ? { x: -d, y: 0 } : side === 'top' ? { x: 0, y: d } : { x: 0, y: -d };
}
/** Default operator Seat centre relative to the machine centre (local frame). */
export function defaultSeatOffset(side: OperatorSide, f: { w: number; h: number }) {
  const g = 14;
  return side === 'left' ? { x: -f.w / 2 - g, y: 0 } : side === 'right' ? { x: f.w / 2 + g, y: 0 } : side === 'top' ? { x: 0, y: -f.h / 2 - g } : { x: 0, y: f.h / 2 + g };
}

function toWorld(parent: { x: number; y: number; w: number; h: number; rotation: number }, lx: number, ly: number) {
  const r = (parent.rotation * Math.PI) / 180, vx = lx - parent.w / 2, vy = ly - parent.h / 2;
  return { x: parent.x + parent.w / 2 + vx * Math.cos(r) - vy * Math.sin(r), y: parent.y + parent.h / 2 + vx * Math.sin(r) + vy * Math.cos(r) };
}
export function toLocal(parent: { x: number; y: number; w: number; h: number; rotation: number }, wx: number, wy: number) {
  const r = (-parent.rotation * Math.PI) / 180, vx = wx - parent.x - parent.w / 2, vy = wy - parent.y - parent.h / 2;
  return { x: parent.w / 2 + vx * Math.cos(r) - vy * Math.sin(r), y: parent.h / 2 + vx * Math.sin(r) + vy * Math.cos(r) };
}

/** Cell rectangles in the parent's local (unrotated) frame. */
export function cellRects(parent: CanvasObject, objects: CanvasObject[]) {
  const p = gridParams(parent), size = effectiveCellSize(p, gridChildren(objects, parent.id)), g = gridGeometry(p, size);
  return p.cells.map((c) => ({ ...c, x: g.colX[c.c], y: g.rowY[c.r], w: size.w, h: size.h }));
}
export function cellAt(parent: CanvasObject, objects: CanvasObject[], wx: number, wy: number) {
  const l = toLocal(parent, wx, wy);
  return cellRects(parent, objects).find((c) => l.x >= c.x && l.x <= c.x + c.w && l.y >= c.y && l.y <= c.y + c.h);
}

const seatObjectOf = (objects: CanvasObject[], child: CanvasObject) => {
  // Own Seat, or the operator Seat standing next to the machine (companion, e.g. L2 Laser).
  const id = src(child).seatId ?? (child.config?.companionSeatId as string | undefined);
  return id ? objects.find((o) => o.businessRef?.type === 'SEAT' && o.businessRef.id === id && !o.parentId) : undefined;
};

/**
 * Re-project one grid: Parent size (Auto Size / cells), Children world geometry and the
 * operator Seat object of machine-bound Seats. The local top-left corner stays fixed.
 */
export function projectMachineGrid(layout: LayoutDocument, gridId: string): LayoutDocument {
  const parent0 = layout.objects.find((o) => o.id === gridId);
  if (!parent0 || !isMachineGrid(parent0)) return layout;
  const p = gridParams(parent0), children = gridChildren(layout.objects, gridId);
  const size = effectiveCellSize(p, children), g = gridGeometry(p, size);
  const tl = toWorld(parent0, 0, 0), rad = (parent0.rotation * Math.PI) / 180;
  const cx = tl.x + (g.w / 2) * Math.cos(rad) - (g.h / 2) * Math.sin(rad), cy = tl.y + (g.w / 2) * Math.sin(rad) + (g.h / 2) * Math.cos(rad);
  const parent: CanvasObject = { ...parent0, x: cx - g.w / 2, y: cy - g.h / 2, w: g.w, h: g.h, config: { ...parent0.config, machineGrid: { ...p, cellW: size.w, cellH: size.h } } };
  const patches = new Map<string, CanvasObject>([[parent.id, parent]]);
  for (const ch of children) {
    const cell = p.cells.find((c) => c.id === ch.cellId);
    if (!cell) continue;
    const f = childFootprint(ch, p, cell.r), shift = machineShift(p, cell.r, size, f);
    const off = (ch.config?.cellOffset ?? { x: 0, y: 0 }) as { x: number; y: number };
    const lx = g.colX[cell.c] + size.w / 2 + shift.x + off.x, ly = g.rowY[cell.r] + size.h / 2 + shift.y + off.y;
    const w = toWorld(parent, lx, ly);
    const rotation = norm(parent.rotation + Number(ch.config?.cellRotation ?? 0) + rowTurn(p, cell.r));
    patches.set(ch.id, { ...ch, x: w.x - ch.w / 2, y: w.y - ch.h / 2, rotation, config: { ...ch.config, source: { ...src(ch), operatorSide: rowOperator(p, cell.r) } } });
    const seat = seatObjectOf(layout.objects, ch);
    if (seat) {
      const so = (ch.config?.seatOffset as { x: number; y: number } | undefined) ?? defaultSeatOffset(rowOperator(p, cell.r), f);
      const sw = toWorld(parent, lx + so.x, ly + so.y);
      patches.set(seat.id, { ...seat, x: sw.x - seat.w / 2, y: sw.y - seat.h / 2 });
    }
  }
  return projectOperatorChanges(layout,{ ...layout, objects: layout.objects.map((o) => patches.get(o.id) ?? o) },new Set(children.map(o=>o.id)));
}

/** Editor hook: after generic updates, Parents that moved / resized / rotated re-project their Children. */
export function applyGridUpdates(previous: LayoutDocument, next: LayoutDocument, updates: (Partial<CanvasObject> & { id: string })[]): LayoutDocument {
  let out = next;
  for(const u of updates){
    const ch=out.objects.find(o=>o.id===u.id);if(!ch?.clusterId||u.w===undefined&&u.h===undefined&&u.rotation===undefined)continue;
    const parent=out.objects.find(o=>o.id===ch.clusterId);if(!parent)continue;
    if(u.rotation!==undefined){const p=gridParams(parent),cell=p.cells.find(c=>c.id===ch.cellId),turn=rowTurn(p,cell?.r??0);out={...out,objects:out.objects.map(o=>o.id===ch.id?{...o,config:{...o.config,cellRotation:norm(u.rotation!-parent.rotation-turn)}}:o)};}
    out=projectMachineGrid(out,parent.id);
  }
  for (const u of updates) {
    const before = previous.objects.find((o) => o.id === u.id);
    if (!before || !isMachineGrid(before)) continue;
    const cur = out.objects.find((o) => o.id === u.id)!;
    if ((u.w !== undefined && u.w !== before.w) || (u.h !== undefined && u.h !== before.h)) {
      // Pointer / Properties resize: Fixed cell size derived from the requested box, never smaller than the machines.
      const p = gridParams(before), kids = gridChildren(out.objects, u.id);
      const fixedX = before.w - p.cols * p.cellW, fixedY = before.h - p.rows * p.cellH;
      const need = effectiveCellSize({ ...p, autoSize: true }, kids);
      const cellW = Math.max(kids.length ? need.w : MIN_CELL, (cur.w - fixedX) / p.cols);
      const cellH = Math.max(kids.length ? need.h : MIN_CELL, (cur.h - fixedY) / p.rows);
      // Keep the dragged edge: start from the previous geometry (x/y of the resize anchor).
      const fixed: CanvasObject = { ...cur, w: before.w, h: before.h, x: cur.x, y: cur.y, config: { ...cur.config, machineGrid: { ...p, autoSize: false, cellW: Math.round(cellW), cellH: Math.round(cellH) } } };
      out = { ...out, objects: out.objects.map((o) => (o.id === u.id ? fixed : o)) };
    }
    out = projectMachineGrid(out, u.id);
  }
  return out;
}

// ── Structure & cell operations (all pure; throw Error with a Vietnamese message) ──

const occupiedSeat = (s?: Seat) => Boolean(s && (s.workerId || s.overlayWorkerId || s.machineId || s.bags.length));
function childGuard(child: CanvasObject, liveSeats: Seat[]): string | null {
  const s = src(child);
  const seatId=s.seatId??child.config?.companionSeatId;
  const seat = seatId ? liveSeats.find((x) => x.id === seatId) : undefined;
  if (occupiedSeat(seat)) return `${child.displayName ?? child.label ?? child.id} đang có nhân viên, máy hoặc Bag`;
  if (seatId || s.wcId) return `${child.displayName ?? child.label ?? child.id} đã mapping Seat / Workcenter`;
  return null;
}
const replaceObjects = (layout: LayoutDocument, patches: CanvasObject[], removeIds: Set<string> = new Set()) => {
  const map = new Map(patches.map((o) => [o.id, o]));
  const existing = new Set(layout.objects.map((o) => o.id));
  return { ...layout, objects: [...layout.objects.filter((o) => !removeIds.has(o.id)).map((o) => map.get(o.id) ?? o), ...patches.filter((o) => !existing.has(o.id))] };
};
const parentOf = (layout: LayoutDocument, gridId: string) => {
  const p = layout.objects.find((o) => o.id === gridId);
  if (!p || !isMachineGrid(p)) throw new Error('Không tìm thấy cụm máy.');
  return p;
};
const withParams = (parent: CanvasObject, p: MachineGridParams): CanvasObject => ({ ...parent, config: { ...parent.config, machineGridVersion: MACHINE_GRID_VERSION, machineGrid: p } });

/** New empty grid Parent (all Cells empty; no machine type required). */
export function createMachineGridObject(base: Pick<CanvasObject, 'id' | 'x' | 'y' | 'zIndex'> & Partial<CanvasObject>, params: Partial<MachineGridParams> = {}): CanvasObject {
  const p = { ...defaultGridParams(params.rows ?? 1, params.cols ?? 4), ...params } as MachineGridParams;
  if (!params.cells) p.cells = defaultGridParams(p.rows, p.cols).cells;
  const g = gridGeometry(p, { w: p.cellW, h: p.cellH });
  return { rotation: 0, locked: false, hidden: false, layer: 'PRODUCTION', displayName: 'Cụm máy', ...base, typeId: MACHINE_GRID_TYPE, w: g.w, h: g.h,
    config: { machineGridVersion: MACHINE_GRID_VERSION, machineGrid: p } };
}

/**
 * Change rows / columns / spacing / options. Growing keeps every existing Cell id and
 * adds empty Cells; shrinking is refused when a removed Cell holds a mapped or occupied
 * machine; unmapped machine drawings in removed Cells are removed with the Cell.
 */
export function updateGridStructure(layout: LayoutDocument, gridId: string, patch: Partial<MachineGridParams>, liveSeats: Seat[]): LayoutDocument {
  const parent = parentOf(layout, gridId), p = gridParams(parent);
  const rows = clampInt(patch.rows ?? p.rows, 1, MAX_GRID), cols = clampInt(patch.cols ?? p.cols, 1, MAX_GRID);
  const keep = p.cells.filter((c) => c.r < rows && c.c < cols), dropped = p.cells.filter((c) => c.r >= rows || c.c >= cols);
  const droppedIds = new Set(dropped.map((c) => c.id));
  const removed = gridChildren(layout.objects, gridId).filter((o) => droppedIds.has(o.cellId ?? ''));
  const blocked = removed.map((o) => childGuard(o, liveSeats)).filter(Boolean);
  if (blocked.length) throw new Error(`Không thể giảm lưới: ${blocked.join('; ')}. Di chuyển máy sang ô khác trước.`);
  const cells = [...keep];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (!cells.some((x) => x.r === r && x.c === c)) cells.push({ id: newCellId(), r, c });
  const next: MachineGridParams = { ...p, ...patch, rows, cols, cells: cells.sort((a, b) => a.r - b.r || a.c - b.c),
    rowGaps: (patch.rowGaps ?? p.rowGaps).slice(0, rows), colGaps: (patch.colGaps ?? p.colGaps).slice(0, cols) };
  let out = replaceObjects(layout, [withParams(parent, next)], new Set(removed.map((o) => o.id)));
  if(patch.operator!==undefined||patch.mirrorRows!==undefined)out={...out,objects:out.objects.map(o=>{
    if(o.clusterId!==gridId)return o;const cell=next.cells.find(c=>c.id===o.cellId);
    return {...o,config:{...o.config,operatorAnchor:{side:rowOperator(next,cell?.r??0)}}};
  })};
  return projectMachineGrid(out, gridId);
}

/** Library id → element type (approved Machine Library V2.1 assets). */
export function elementTypeForLibrary(library: Record<string, string>, typeId: string): PhysicalElementType | undefined {
  return (Object.keys(library) as PhysicalElementType[]).find((t) => library[t] === typeId);
}

/**
 * Place a machine type into Cells (batch). An occupied Cell keeps its Child id, Seat/WC
 * mapping and runtime: only the visual asset changes (Replace Machine).
 */
export function assignMachineToCells(layout: LayoutDocument, gridId: string, cellIds: string[], type: PhysicalElementType, size: { w: number; h: number }): LayoutDocument {
  if (!MACHINE_ELEMENT_TYPES.includes(type)) throw new Error('Loại máy không thuộc Machine Assets đã duyệt.');
  const parent = parentOf(layout, gridId), p = gridParams(parent), kids = gridChildren(layout.objects, gridId);
  const maxZ = Math.max(0, ...layout.objects.map((o) => o.zIndex));
  const patches: CanvasObject[] = [];
  cellIds.forEach((cellId, i) => {
    const cell = p.cells.find((c) => c.id === cellId);
    if (!cell) return;
    const existing = kids.find((o) => o.cellId === cellId);
    const label = MACHINE_SHORT_NAME[type] ?? 'Máy';
    if (existing) {
      patches.push({ ...existing, label: existing.label && src(existing).seatId ? existing.label : label, config: { ...existing.config, source: { ...src(existing), type } } });
      return;
    }
    // Fixed cells: fit the machine uniformly (aspect ratio kept, never stretched).
    const k = p.autoSize ? 1 : Math.min(1, (p.cellW - 4) / size.w, (p.cellH - 4) / size.h);
    const w = Math.max(16, Math.round(size.w * k)), h = Math.max(16, Math.round(size.h * k));
    const id = `el-grid-${uid()}`;
    patches.push({ id, typeId: 'existing-element', x: parent.x, y: parent.y, w, h, rotation: 0, label, locked: false, hidden: false, zIndex: maxZ + 1 + i, layer: 'PHYSICAL',
      clusterId: gridId, cellId, config: { sourceKind: 'element', cellRotation: 0, source: { id, type, x: parent.x, y: parent.y, w, h, label, unmapped: true } } });
  });
  return projectMachineGrid(replaceObjects(layout, patches), gridId);
}

/** Clear Cells. Mapped / occupied machines are protected (never deleted automatically). */
export function clearCells(layout: LayoutDocument, gridId: string, cellIds: string[], liveSeats: Seat[]): LayoutDocument {
  parentOf(layout, gridId);
  const set = new Set(cellIds), victims = gridChildren(layout.objects, gridId).filter((o) => set.has(o.cellId ?? ''));
  const blocked = victims.map((o) => childGuard(o, liveSeats)).filter(Boolean);
  if (blocked.length) throw new Error(`Không thể xóa ô: ${blocked.join('; ')}. Giữ máy đã mapping; di chuyển sang ô khác nếu cần.`);
  return projectMachineGrid(replaceObjects(layout, [], new Set(victims.map((o) => o.id))), gridId);
}

/** Move a machine to another Cell; an occupied target swaps. Ids and mapping are unchanged. */
export function moveCell(layout: LayoutDocument, gridId: string, fromCellId: string, toCellId: string): LayoutDocument {
  if (fromCellId === toCellId) return layout;
  const kids = gridChildren(layout.objects, gridId);
  const a = kids.find((o) => o.cellId === fromCellId), b = kids.find((o) => o.cellId === toCellId);
  const patches: CanvasObject[] = [];
  if (a) patches.push({ ...a, cellId: toCellId, config: { ...a.config, cellOffset: undefined, seatOffset: undefined } });
  if (b) patches.push({ ...b, cellId: fromCellId, config: { ...b.config, cellOffset: undefined, seatOffset: undefined } });
  return projectMachineGrid(replaceObjects(layout, patches), gridId);
}

export function rotateCells(layout: LayoutDocument, gridId: string, cellIds: string[], delta = 90): LayoutDocument {
  const set = new Set(cellIds);
  const patches = gridChildren(layout.objects, gridId).filter((o) => set.has(o.cellId ?? ''))
    .map((o) => ({ ...o, config: { ...o.config, cellRotation: norm(Number(o.config?.cellRotation ?? 0) + delta), cellOffset: undefined, seatOffset: undefined } }));
  return projectMachineGrid(replaceObjects(layout, patches), gridId);
}

/** Align: clear migrated per-machine offsets so every machine sits on its Cell centre. */
export function realignGrid(layout: LayoutDocument, gridId: string): LayoutDocument {
  const patches = gridChildren(layout.objects, gridId).map((o) => ({ ...o, config: { ...o.config, cellOffset: undefined, seatOffset: undefined } }));
  return projectMachineGrid(replaceObjects(layout, patches), gridId);
}

/** Child moved by pointer (Edit, double-click mode): snap to the nearest Cell (move or swap). */
export function snapChildToCell(layout: LayoutDocument, childId: string): LayoutDocument {
  const child = layout.objects.find((o) => o.id === childId);
  if (!child?.clusterId || !child.cellId) return layout;
  const parent = layout.objects.find((o) => o.id === child.clusterId);
  if (!parent) return layout;
  const cx = child.x + child.w / 2, cy = child.y + child.h / 2, l = toLocal(parent, cx, cy);
  const target = cellRects(parent, layout.objects).map((c) => ({ c, d: Math.hypot(c.x + c.w / 2 - l.x, c.y + c.h / 2 - l.y) })).sort((a, b) => a.d - b.d)[0]?.c;
  if (!target || target.id === child.cellId) return projectMachineGrid(layout, parent.id);
  return moveCell(layout, parent.id, child.cellId, target.id);
}

/**
 * Duplicate: new Parent and Cell ids, machine types and structure only. No Seat / WC /
 * Machine / Worker / Bag assignment is copied.
 */
export function duplicateMachineGrid(layout: LayoutDocument, gridId: string, offset = 24): { layout: LayoutDocument; id: string } {
  const parent = parentOf(layout, gridId), p = gridParams(parent);
  const cellMap = new Map(p.cells.map((c) => [c.id, newCellId()]));
  const id = `grid-${uid()}`, maxZ = Math.max(0, ...layout.objects.map((o) => o.zIndex));
  const clone: CanvasObject = { ...parent, id, x: parent.x + offset, y: parent.y + offset, zIndex: maxZ + 1, businessRef: undefined,
    displayName: `${parent.displayName ?? 'Cụm máy'} (bản sao)`, config: { ...parent.config, machineGrid: { ...p, cells: p.cells.map((c) => ({ ...c, id: cellMap.get(c.id)! })) } } };
  const kids = gridChildren(layout.objects, gridId).map((o, i) => {
    const cid = `el-grid-${uid()}`, s = src(o);
    const source = { id: cid, type: s.type, x: o.x, y: o.y, w: o.w, h: o.h, label: MACHINE_SHORT_NAME[s.type as PhysicalElementType] ?? o.label, unmapped: true };
    return { ...o, id: cid, clusterId: id, cellId: cellMap.get(o.cellId!)!, businessRef: undefined, label: source.label, displayName: undefined, zIndex: maxZ + 2 + i,
      config: { sourceKind: 'element', cellRotation: o.config?.cellRotation ?? 0, ...(o.config?.operatorAnchor?{operatorAnchor:{...(o.config.operatorAnchor as object)}}:{}), source } } as CanvasObject;
  });
  return { layout: projectMachineGrid({ ...layout, objects: [...layout.objects, clone, ...kids] }, id), id };
}

/** Delete guard: Parent and its Children together; mapped / occupied machines block. */
export function gridDeleteError(layout: LayoutDocument, ids: string[], liveSeats: Seat[]): string | null {
  for (const id of ids) {
    const o = layout.objects.find((x) => x.id === id);
    if (!o) continue;
    const victims = isMachineGrid(o) ? gridChildren(layout.objects, o.id) : o.clusterId ? [o] : [];
    const blocked = victims.map((v) => childGuard(v, liveSeats)).filter(Boolean);
    if (blocked.length) return `Không thể xóa: ${blocked.join('; ')}. Gỡ mapping / nguồn lực trước.`;
  }
  return null;
}

/**
 * "Tạo vị trí máy": one empty HUMAN_MACHINE Seat for each placed machine that has none.
 * Never creates or assigns a real Machine; Workers / Machines / Bags go through Dispatch.
 */
export function createMachineSeats(layout: LayoutDocument, gridId: string, cellIds: string[],
  target: { wcId: string } | { unit: ProductionUnit; line?: ProductionLine }, workcenters: Workcenter[], seats: Seat[]): LayoutDocument {
  const parent = parentOf(layout, gridId), p = gridParams(parent);
  const set = new Set(cellIds);
  const kids = gridChildren(layout.objects, gridId).filter((o) => set.has(o.cellId ?? '') && !src(o).seatId && !o.config?.companionSeatId && !AUX_MACHINE_TYPES.has(src(o).type as PhysicalElementType));
  if (!kids.length) throw new Error('Chọn ô đã có máy và chưa có Seat.');
  const staged = layout.mockMasterData ?? { workcenters: [], seats: [] };
  const allWcs = [...workcenters, ...staged.workcenters];
  let wc: Workcenter | undefined, newWc: Workcenter | undefined;
  if ('wcId' in target) {
    wc = allWcs.find((w) => w.id === target.wcId && w.floorId === layout.floorId);
    if (!wc) throw new Error('Workcenter không thuộc tầng hiện tại.');
    if (wc.executionMode !== 'HUMAN_MACHINE') throw new Error('Seat máy cần Workcenter có máy (HUMAN_MACHINE).');
  } else {
    const { unit, line } = target;
    if (unit.siteId !== layout.siteId || (line && (line.floorId !== layout.floorId || line.unitId !== unit.id))) throw new Error('Unit / Line không thuộc tầng hiện tại.');
    const suffix = uid();
    const name = parent.displayName ?? 'Cụm máy';
    const mode: ExecutionMode = 'HUMAN_MACHINE';
    newWc = { id: `wc-builder-${suffix}`, code: `MOCK_WC_${suffix.slice(0, 8)}`, name: `${name} (mock)`, parentType: line ? 'LINE' : 'UNIT', parentId: line?.id ?? unit.id,
      unitId: unit.id, siteId: layout.siteId, buildingId: layout.buildingId, floorId: layout.floorId, executionMode: mode, configStatus: 'ACTIVE',
      x: parent.x, y: parent.y, w: parent.w, h: parent.h, columns: Math.max(1, p.cols), operationName: `${name} (demo)` };
    wc = newWc;
  }
  const used = new Set([...seats, ...staged.seats].filter((s) => s.wcId === wc!.id).map((s) => s.code));
  const now = new Date().toISOString(), maxZ = Math.max(0, ...layout.objects.map((o) => o.zIndex));
  const newSeats: Seat[] = [], patches: CanvasObject[] = [];
  kids.forEach((ch, i) => {
    let k = used.size + 1, code = `${wc!.code}_M${String(k).padStart(2, '0')}`;
    while (used.has(code)) code = `${wc!.code}_M${String(++k).padStart(2, '0')}`;
    used.add(code);
    const seat: Seat = { id: `seat-builder-${uid()}`, code, name: `${parent.displayName ?? 'Cụm máy'} · ${ch.label ?? 'Máy'}`, wcId: wc!.id, unitId: wc!.unitId, siteId: layout.siteId,
      buildingId: layout.buildingId, floorId: layout.floorId, configStatus: 'ACTIVE', executionMode: 'HUMAN_MACHINE', x: 0, y: 0, row: i, col: 0,
      workerId: null, machineId: null, overlayWorkerId: null, bags: [], audit: { createdAt: now, updatedAt: now, createdBy: 'Demo Builder', updatedBy: 'Demo Builder' } };
    newSeats.push(seat);
    patches.push({ ...ch, config: { ...ch.config, seatOffset: undefined, source: { ...src(ch), seatId: seat.id, wcId: wc!.id, unmapped: false } } });
    patches.push({ id: `seat:${seat.id}`, typeId: 'existing-seat', x: ch.x, y: ch.y, w: 44, h: 44, rotation: 0, label: code, layer: 'RUNTIME', zIndex: maxZ + 1 + i, locked: false, hidden: false,
      businessRef: { type: 'SEAT', id: seat.id }, config: { sourceKind: 'seat', parentId: wc!.id } });
  });
  let out = replaceObjects(layout, patches);
  const hasWcFrame = out.objects.some((o) => o.businessRef?.type === 'WC' && o.businessRef.id === wc!.id);
  if (!hasWcFrame) out = { ...out, objects: [...out.objects, { id: `wc:${wc.id}`, typeId: 'existing-wc', x: parent.x - 8, y: parent.y - 8, w: parent.w + 16, h: parent.h + 16, rotation: 0,
    label: wc.code, layer: 'PRODUCTION', zIndex: Math.max(0, parent.zIndex - 1), locked: false, hidden: false, businessRef: { type: 'WC', id: wc.id }, config: { sourceKind: 'wc', parentId: wc.parentId } }],
    wcMappings: [...out.wcMappings, { wcId: wc.id, objectId: `wc:${wc.id}` }] };
  out = { ...out, mockMasterData: { ...staged, workcenters: newWc ? [...staged.workcenters, newWc] : staged.workcenters, seats: [...staged.seats, ...newSeats] } };
  return projectMachineGrid(out, gridId);
}

export function validateMachineGrids(layout: LayoutDocument): string | null {
  const grids = new Map(layout.objects.filter(isMachineGrid).map((o) => [o.id, gridParams(o)]));
  const used = new Set<string>();
  for (const [id, p] of grids) {
    if (new Set(p.cells.map((c) => c.id)).size !== p.cells.length || new Set(p.cells.map((c) => `${c.r}:${c.c}`)).size !== p.cells.length) return 'Cụm máy có Cell trùng ID hoặc vị trí.';
    if (p.cells.length !== p.rows * p.cols) return `Cụm máy ${id} thiếu Cell.`;
  }
  for (const o of layout.objects.filter((x) => x.clusterId)) {
    const p = grids.get(o.clusterId!);
    if (!p || !p.cells.some((c) => c.id === o.cellId)) return 'Máy trong cụm tham chiếu Cell không tồn tại.';
    const key = `${o.clusterId}:${o.cellId}`;
    if (used.has(key)) return 'Một Cell chỉ chứa một máy.';
    used.add(key);
    if (o.config?.sourceKind !== 'element' || !MACHINE_ELEMENT_TYPES.includes(src(o).type as PhysicalElementType)) return 'Máy trong cụm phải dùng Machine Assets đã duyệt.';
  }
  return null;
}

// ── Migration: digitised floor machines → Machine Grids (coordinates, ids, mapping unchanged) ──

interface Box { o: CanvasObject; x: number; y: number; w: number; h: number; cx: number; cy: number }
const near = (a: number, b: number, t: number) => Math.abs(a - b) <= t;

/** Maximal runs of equal-size machines along one axis with a regular pitch and small gaps. */
function runs(items: Box[], axis: 'x' | 'y'): Box[][] {
  const out: Box[][] = [];
  const along = (b: Box) => (axis === 'x' ? b.x : b.y), dim = (b: Box) => (axis === 'x' ? b.w : b.h);
  const sorted = [...items].sort((a, b) => along(a) - along(b));
  let cur: Box[] = [];
  const flush = () => { if (cur.length >= 3) out.push(cur); cur = []; };
  for (const b of sorted) {
    if (!cur.length) { cur = [b]; continue; }
    const prev = cur[cur.length - 1], pitch = along(b) - along(prev), gap = pitch - dim(prev);
    const pitch0 = cur.length > 1 ? along(cur[1]) - along(cur[0]) : pitch;
    const gapOk = gap >= -1 && gap <= Math.max(30, dim(prev));
    if (gapOk && near(pitch, pitch0, Math.max(6, pitch0 * 0.06))) { cur.push(b); continue; }
    // A short (<3) prefix with another pitch may still start a regular run at prev.
    if (cur.length >= 3) { flush(); cur = [b]; } else cur = gapOk ? [prev, b] : [b];
  }
  flush();
  return out;
}

/** Compact rollback record of the grid migration (it only adds grid Parents and Cell links). */
export function machineGridDelta(migrated: LayoutDocument) {
  const gridIds = migrated.objects.filter((o) => isMachineGrid(o) && o.config?.migrated).map((o) => o.id);
  return { kind: 'delta' as const, gridIds, children: migrated.objects.filter((o) => o.clusterId && gridIds.includes(o.clusterId)).map((o) => o.id) };
}
export function rollbackMachineGrids(layout: LayoutDocument, delta: ReturnType<typeof machineGridDelta>): LayoutDocument {
  const grids = new Set(delta.gridIds), kids = new Set(delta.children);
  const { machineGridMigration: _m, ...rest } = layout;
  return { ...rest, objects: layout.objects.filter((o) => !grids.has(o.id)).map((o) => {
    if (!kids.has(o.id)) return o;
    const { clusterId: _c, cellId: _cell, ...obj } = o;
    const { cellRotation: _r, cellOffset: _o, seatOffset: _s, companionSeatId: _cs, ...config } = o.config ?? {};
    const { operatorSide: _op, ...source } = (config.source ?? {}) as Record<string, unknown>;
    return { ...obj, config: { ...config, source } };
  }) };
}

export interface GridMigrationReport { grids: number; machines: number; byArea: Record<string, number> }

/**
 * Detect physical machine arrays (same type and area/line, equal size ±4px, aligned row or
 * column with a regular pitch, ≥3 machines, no other machine inside the bounds) and wrap
 * them in a Machine Grid. Children keep their x/y/w/h/rotation, ids, Seat/WC mapping.
 */
export function migrateMachineGrids(input: LayoutDocument, seats: Seat[] = []): { layout: LayoutDocument; report: GridMigrationReport } {
  const report: GridMigrationReport = { grids: 0, machines: 0, byArea: {} };
  const machines = input.objects.filter((o) => o.config?.sourceKind === 'element' && !o.hidden && !o.clusterId && !o.parentId && norm(o.rotation ?? 0) === 0
    && MACHINE_ELEMENT_TYPES.includes(src(o).type as PhysicalElementType));
  const allBoxes: Box[] = machines.map((o) => ({ o, x: o.x, y: o.y, w: o.w, h: o.h, cx: o.x + o.w / 2, cy: o.y + o.h / 2 }));
  const groups = new Map<string, Box[]>();
  for (const b of allBoxes) {
    const s = src(b.o) as { areaLabel?: string; lineLabel?: string; type?: string };
    const key = `${s.type}|${s.areaLabel ?? s.lineLabel ?? ''}`;
    groups.set(key, [...(groups.get(key) ?? []), b]);
  }
  const used = new Set<string>();
  const clusters: { boxes: Box[]; axis: 'x' | 'y'; key: string }[] = [];
  for (const [key, list] of groups) {
    // size buckets (±4px)
    const buckets: Box[][] = [];
    for (const b of list) {
      const bucket = buckets.find((g) => near(g[0].w, b.w, 4) && near(g[0].h, b.h, 4));
      if (bucket) bucket.push(b); else buckets.push([b]);
    }
    for (const bucket of buckets) for (const axis of ['x', 'y'] as const) {
      const lines = new Map<number, Box[]>();
      for (const b of bucket.filter((b) => !used.has(b.o.id))) {
        const k = [...lines.keys()].find((v) => near(v, axis === 'x' ? b.cy : b.cx, 4)) ?? (axis === 'x' ? b.cy : b.cx);
        lines.set(k, [...(lines.get(k) ?? []), b]);
      }
      for (const row of lines.values()) for (const run of runs(row, axis)) {
        const x0 = Math.min(...run.map((b) => b.x)), y0 = Math.min(...run.map((b) => b.y));
        const x1 = Math.max(...run.map((b) => b.x + b.w)), y1 = Math.max(...run.map((b) => b.y + b.h));
        const ids = new Set(run.map((b) => b.o.id));
        const foreign = allBoxes.some((b) => !ids.has(b.o.id) && b.cx > x0 && b.cx < x1 && b.cy > y0 && b.cy < y1);
        if (foreign) continue;
        run.forEach((b) => used.add(b.o.id));
        clusters.push({ boxes: run, axis, key });
      }
    }
  }
  if (!clusters.length) return { layout: { ...input, machineGridMigration: { version: MACHINE_GRID_VERSION, grids: 0 } }, report };
  let maxZ = Math.max(0, ...input.objects.map((o) => o.zIndex));
  const patches = new Map<string, CanvasObject>(), parents: CanvasObject[] = [];
  // Companion operator Seats (same rule as the Monitor: nearest HUMAN_MACHINE Seat of the WC, ≤160px).
  const bound = new Set(input.objects.map((o) => src(o).seatId).filter(Boolean));
  const seatById = new Map(seats.map((x) => [x.id, x]));
  const companion = new Map<string, string>();
  const pairs: { el: string; seat: string; d: number }[] = [];
  for (const cl of clusters) for (const b of cl.boxes) {
    const s = src(b.o);
    if (s.seatId || !s.wcId) continue;
    for (const so of input.objects) {
      const id = so.businessRef?.type === 'SEAT' && !so.parentId ? so.businessRef.id : undefined;
      const seat = id ? seatById.get(id) : undefined;
      if (!seat || seat.wcId !== s.wcId || seat.executionMode !== 'HUMAN_MACHINE' || bound.has(seat.id)) continue;
      const d = Math.hypot(so.x + so.w / 2 - b.cx, so.y + so.h / 2 - b.cy);
      if (d <= 160) pairs.push({ el: b.o.id, seat: seat.id, d });
    }
  }
  const taken = new Set<string>();
  for (const pr of pairs.sort((a, b) => a.d - b.d)) if (!companion.has(pr.el) && !taken.has(pr.seat)) { companion.set(pr.el, pr.seat); taken.add(pr.seat); }
  for (const cl of clusters) {
    const boxes = [...cl.boxes].sort((a, b) => (cl.axis === 'x' ? a.x - b.x : a.y - b.y));
    const n = boxes.length, rows = cl.axis === 'x' ? 1 : n, cols = cl.axis === 'x' ? n : 1;
    const cellW = Math.max(...boxes.map((b) => b.w)), cellH = Math.max(...boxes.map((b) => b.h));
    const pitch = (cl.axis === 'x' ? boxes[n - 1].cx - boxes[0].cx : boxes[n - 1].cy - boxes[0].cy) / (n - 1);
    const gapX = cl.axis === 'x' ? Math.max(0, pitch - cellW) : 12, gapY = cl.axis === 'y' ? Math.max(0, pitch - cellH) : 12;
    const first = boxes[0];
    const gridId = `grid-mig-${first.o.id}`;
    const cells: GridCell[] = boxes.map((_, i) => ({ id: `${gridId}-r${cl.axis === 'x' ? 0 : i}c${cl.axis === 'x' ? i : 0}`, r: cl.axis === 'x' ? 0 : i, c: cl.axis === 'x' ? i : 0 }));
    const p: MachineGridParams = { ...defaultGridParams(0, 0), rows, cols, cellW, cellH, gapX, gapY, autoSize: false, operator: 'bottom', cells };
    const g = gridGeometry(p, { w: cellW, h: cellH });
    // Parent placed so that cell 0's centre sits on the first machine's centre.
    const px = first.cx - (g.colX[0] + cellW / 2), py = first.cy - (g.rowY[0] + cellH / 2);
    const s0 = src(first.o) as { areaLabel?: string; lineLabel?: string; type?: PhysicalElementType };
    const area = s0.areaLabel ?? s0.lineLabel ?? 'Khác';
    const parent: CanvasObject = { id: gridId, typeId: MACHINE_GRID_TYPE, x: px, y: py, w: g.w, h: g.h, rotation: 0, locked: false, hidden: false, layer: 'PRODUCTION',
      zIndex: Math.min(...boxes.map((b) => b.o.zIndex)) - 0.5, displayName: `Cụm ${MACHINE_SHORT_NAME[s0.type!] ?? 'máy'} · ${area}`,
      config: { machineGridVersion: MACHINE_GRID_VERSION, migrated: true, machineGrid: p } };
    parents.push(parent);
    boxes.forEach((b, i) => {
      const cell = cells[i], lcx = g.colX[cell.c] + cellW / 2, lcy = g.rowY[cell.r] + cellH / 2;
      const offset = { x: b.cx - (px + lcx), y: b.cy - (py + lcy) };
      // machine shift for operator 'bottom' with room min(OP, cellH - h)
      const room = Math.min(OP, Math.max(0, cellH - b.h)) / 2;
      offset.y += room;
      const companionSeatId = companion.get(b.o.id);
      const seat = seatObjectOf(input.objects, { ...b.o, config: { ...b.o.config, companionSeatId } });
      const seatOffset = seat ? { x: seat.x + seat.w / 2 - b.cx, y: seat.y + seat.h / 2 - b.cy } : undefined;
      patches.set(b.o.id, { ...b.o, clusterId: gridId, cellId: cell.id, config: { ...b.o.config, cellRotation: 0, cellOffset: offset, seatOffset, ...(companionSeatId ? { companionSeatId } : {}) } });
    });
    report.grids++; report.machines += n; report.byArea[area] = (report.byArea[area] ?? 0) + n;
    maxZ++;
  }
  const layout = { ...input, objects: [...input.objects.map((o) => patches.get(o.id) ?? o), ...parents], machineGridMigration: { version: MACHINE_GRID_VERSION, grids: report.grids } };
  return { layout, report };
}
