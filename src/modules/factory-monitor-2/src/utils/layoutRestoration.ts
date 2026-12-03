/**
 * Factory Layout Restoration v1 (Layout nhà máy 2 · G / L1 / L2).
 *
 * Re-aligns the stored floor documents with the source PDFs using only the
 * components already registered in the Object Library:
 *  1. Equipment identification — Generic Machines whose PDF symbol names a machine
 *     use the matching approved Machine Asset; the rest keep the Generic asset and are
 *     flagged for review (data/actualEquipmentLabels.ts). Presentation only.
 *  2. Tầng trệt in landscape — the G drawing is placed sideways on its PDF page; the
 *     whole floor turns 90° counter-clockwise so the room names read upright, like
 *     L1 / L2. Rigid transform: every Object / Seat / WC / Machine id, mapping and
 *     relative position is kept; tables keep their Seats (Composite anchors), machine
 *     grids transpose rows ↔ columns, walkways rotate with their arrows.
 *  3. Operator positions — a machine operator Seat that would sit on another machine,
 *     table or wall moves to the first free side of its own machine.
 *
 * Runtime, Workers, Bags, Machine entities and business mapping are never touched.
 * A compact before-delta (rollbackRestoration) is written before the stored document
 * is replaced.
 */
import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { PhysicalElementType, Seat } from '../types/mes';
import { equipmentFromPdf, EQUIPMENT_FROM_PDF } from '../data/actualEquipmentLabels';
import { isWorkstationComposite, isComposite, worldFromAnchor } from './workstationRegistry';
import { projectCompositeChildren, compositeBounds } from './compositeWorkstations';
import { isNavObject } from './navigation';
import { gridParams, isMachineGrid, projectMachineGrid, type MachineGridParams } from './machineGrid';
import { machineBindings, machineObjectType, machinePresentation, operatorSide, projectOperatorChanges, type OperatorAnchorSide } from './machineComponent';
import { variantForElementType } from './machineTypes';

/** 1 = equipment + G landscape + operator sides; 2 = + demo table Seats moved off neighbours; 3 = + HTJ Machine. */
export const LAYOUT_RESTORATION_VERSION = 3;
/** Floors drawn sideways on their PDF page: shown in landscape (agreed orientation). */
export const LANDSCAPE_FLOORS = new Set(['fl-hcm-a-g']);

const norm = (deg: number) => ((Math.round(deg) % 360) + 360) % 360;
const src = (o: CanvasObject) => (o.config?.source ?? {}) as Record<string, unknown>;
type Side4 = 'left' | 'right' | 'top' | 'bottom';
/** Direction after a 90° counter-clockwise turn of the floor (screen axes, y down). */
const CCW: Record<Side4, Side4> = { right: 'top', top: 'left', left: 'bottom', bottom: 'right' };
const turnSide = (s: string) => (s in CCW ? CCW[s as Side4] : s);

// ───────────────────────────────────────────────────────── 1. equipment identification
export function identifyEquipment(doc: LayoutDocument): { layout: LayoutDocument; changed: string[] } {
  const changed: string[] = [];
  const objects = doc.objects.map((o) => {
    const s = src(o);
    // Only still-Generic equipment: a machine already typed (by the table or the user) is never re-typed.
    if (o.config?.sourceKind !== 'element' || s.type !== 'GENERIC_MACHINE') return o;
    const e = equipmentFromPdf(o.id);
    if (!e || (s.pdfLabel === e.pdfLabel && o.label === e.label && (e.type ?? 'GENERIC_MACHINE') === 'GENERIC_MACHINE' && s.verify === e.flag)) return o;
    changed.push(o.id);
    return {
      ...o,
      label: e.label,
      config: { ...o.config, source: { ...Object.fromEntries(Object.entries(s).filter(([k]) => k !== 'verify')), type: e.type ?? 'GENERIC_MACHINE', label: e.label, pdfLabel: e.pdfLabel, ...(e.flag ? { verify: e.flag } : {}) } },
    };
  });
  return { layout: changed.length ? { ...doc, objects } : doc, changed };
}
export const EQUIPMENT_TABLE_SIZE = Object.keys(EQUIPMENT_FROM_PDF).length;

// ───────────────────────────────────────────────────────── 2. landscape (90° CCW)
function transposeGrid(p: MachineGridParams): MachineGridParams {
  const at = (a: number[], i: number) => a[i] ?? 0;
  return {
    ...p,
    rows: p.cols, cols: p.rows, cellW: p.cellH, cellH: p.cellW, gapX: p.gapY, gapY: p.gapX,
    operator: CCW[p.operator as Side4] ?? p.operator,
    walkway: { ...p.walkway, axis: p.walkway.axis === 'row' ? 'col' : p.walkway.axis === 'col' ? 'row' : p.walkway.axis },
    // new row i = old column (cols-1-i); new column j = old row j
    rowGaps: Array.from({ length: Math.max(0, p.cols - 1) }, (_, i) => at(p.colGaps, p.cols - 2 - i)),
    colGaps: Array.from({ length: Math.max(0, p.rows - 1) }, (_, j) => at(p.rowGaps, j)),
    cells: p.cells.map((c) => ({ id: c.id, r: p.cols - 1 - c.c, c: c.r })),
  };
}

/** Rotates a whole floor document 90° counter-clockwise (canvas W×H → H×W). */
export function rotateLayoutCCW(doc: LayoutDocument): LayoutDocument {
  const W = doc.canvasWidth;
  const pt = (x: number, y: number) => ({ x: y, y: W - x });
  const swap = <T extends { x: number; y: number; w: number; h: number }>(o: T): T => {
    const c = pt(o.x + o.w / 2, o.y + o.h / 2);
    return { ...o, x: c.x - o.h / 2, y: c.y - o.w / 2, w: o.h, h: o.w };
  };
  const rigid = (o: CanvasObject): CanvasObject => {
    const c = pt(o.x + o.w / 2, o.y + o.h / 2);
    return { ...o, x: c.x - o.w / 2, y: c.y - o.h / 2, rotation: norm(o.rotation - 90) };
  };
  const turnVec = (v: unknown) => (v && typeof v === 'object' && 'x' in v && 'y' in v ? { ...(v as object), x: (v as { y: number }).y, y: -(v as { x: number }).x } : v);
  const composite = new Set(doc.objects.filter(isWorkstationComposite).map((o) => o.id));
  let objects = doc.objects.map((o): CanvasObject => {
    if (o.parentId && composite.has(o.parentId)) return o; // re-projected from its anchor below
    if (composite.has(o.id) || isNavObject(o)) return rigid(o);
    if (isMachineGrid(o)) return { ...swap(o), config: { ...o.config, machineGrid: transposeGrid(gridParams(o)) } };
    let next = swap(o);
    if (machineObjectType(o)) {
      const anchor = o.config?.operatorAnchor as { side?: string } | undefined, s = src(o);
      next = {
        ...next,
        config: {
          ...o.config,
          ...(anchor?.side ? { operatorAnchor: { ...anchor, side: turnSide(anchor.side) } } : {}),
          ...(o.config?.cellOffset ? { cellOffset: turnVec(o.config.cellOffset) } : {}),
          ...(o.config?.seatOffset ? { seatOffset: turnVec(o.config.seatOffset) } : {}),
          ...(s.operatorSide ? { source: { ...s, operatorSide: turnSide(String(s.operatorSide)) } } : {}),
        },
      };
    }
    return next;
  });
  let out: LayoutDocument = {
    ...doc, canvasWidth: doc.canvasHeight, canvasHeight: doc.canvasWidth, objects,
    reference: doc.reference ? { ...swap(doc.reference), rotation: norm(((doc.reference as { rotation?: number }).rotation ?? 0) - 90) } as LayoutDocument['reference'] : doc.reference,
  };
  out = projectCompositeChildren(out);
  for (const g of out.objects.filter(isMachineGrid)) out = projectMachineGrid(out, g.id);
  const seatObjects = new Map(out.objects.filter((o) => o.businessRef?.type === 'SEAT').map((o) => [o.businessRef!.id, o]));
  const force = new Set(out.objects.filter((o) => {
    if (!machineObjectType(o)) return false;
    const id = (src(o).seatId ?? o.config?.companionSeatId) as string | undefined;
    const seat = id ? seatObjects.get(id) : undefined;
    return Boolean(seat && !seat.parentId);
  }).map((o) => o.id));
  out = projectOperatorChanges(out, out, force);
  objects = out.objects;
  return { ...out, objects };
}

// ───────────────────────────────────────────────────────── 3. operator positions
type Box = { x: number; y: number; w: number; h: number };
const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const OPERATOR = 30; // rendered operator node (avatar / empty Seat circle)
export function machineBody(o: CanvasObject): Box {
  const b = machinePresentation(variantForElementType(machineObjectType(o)!), o, operatorSide(o), 1).bounds;
  return { x: o.x + b.x, y: o.y + b.y, w: b.w, h: b.h };
}
export function operatorNode(o: CanvasObject, side: OperatorAnchorSide = operatorSide(o)): Box {
  const a = machinePresentation(variantForElementType(machineObjectType(o)!), o, side, 1).anchor;
  return { x: o.x + a.x - OPERATOR / 2, y: o.y + a.y - OPERATOR / 2, w: OPERATOR, h: OPERATOR };
}
function obstacles(doc: LayoutDocument): { id: string; box: Box }[] {
  const list: { id: string; box: Box }[] = [];
  for (const o of doc.objects) {
    if (o.hidden) continue;
    if (machineObjectType(o)) list.push({ id: o.id, box: machineBody(o) });
    else if (isWorkstationComposite(o)) {
      const r = compositeBounds(o, []);
      list.push({ id: o.id, box: r });
    } else if (src(o).type === 'WALL' || src(o).type === 'PILLAR') list.push({ id: o.id, box: o });
  }
  return list;
}
/**
 * Demo Seats generated for tables the PDF draws without a chair (`seat-builder-workstation-*`)
 * that land on another table / machine move to the first free edge of their own table
 * (custom anchor, same Seat id and membership). Seats at a chair drawn on the PDF never move.
 */
export function resolveDemoSeatOverlaps(doc: LayoutDocument): { layout: LayoutDocument; changed: string[] } {
  const parents = new Map(doc.objects.filter(isComposite).map((o) => [o.id, o]));
  const bodies: { id: string; box: Box }[] = [
    ...doc.objects.filter(isWorkstationComposite).filter((o) => !o.hidden).map((o) => ({ id: o.id, box: compositeBounds(o, []) })),
    ...doc.objects.filter((o) => machineObjectType(o) && !o.hidden).map((o) => ({ id: o.id, box: machineBody(o) })),
    ...doc.objects.filter((o) => src(o).type === 'WALL' || src(o).type === 'PILLAR').map((o) => ({ id: o.id, box: o as Box })),
  ];
  const node = (x: number, y: number): Box => ({ x: x + 7, y: y + 7, w: OPERATOR, h: OPERATOR });
  const seatNodes = new Map(doc.objects.filter((o) => o.businessRef?.type === 'SEAT').map((o) => [o.id, node(o.x, o.y)]));
  const hit = (b: Box, self: string, parent: string) => bodies.filter((x) => x.id !== parent).reduce((s, x) => s + overlap(b, x.box), 0)
    + [...seatNodes].filter(([id]) => id !== self).reduce((s, [, n]) => s + overlap(b, n), 0);
  const patches = new Map<string, CanvasObject>(), changed: string[] = [];
  for (const o of doc.objects) {
    const parent = o.parentId ? parents.get(o.parentId) : undefined;
    if (!parent || !o.seatAnchor || !String(o.businessRef?.id ?? '').startsWith('seat-builder-workstation-')) continue;
    if (hit(node(o.x, o.y), o.id, parent.id) <= OPERATOR * OPERATOR * 0.2) continue;
    const g = 30, w = parent.w, h = parent.h;
    const candidates = [{ x: w / 2, y: h + g }, { x: w / 2, y: -g }, { x: -g, y: h / 2 }, { x: w + g, y: h / 2 }];
    let best: { x: number; y: number } | undefined, bestScore = hit(node(o.x, o.y), o.id, parent.id);
    for (const a of candidates) {
      const p = worldFromAnchor(parent, a), v = hit(node(p.x, p.y), o.id, parent.id);
      if (v < bestScore - 1) { best = a; bestScore = v; }
    }
    if (!best) continue;
    const p = worldFromAnchor(parent, best);
    patches.set(o.id, { ...o, x: p.x, y: p.y, seatAnchor: { ...o.seatAnchor, x: best.x, y: best.y, custom: true } });
    seatNodes.set(o.id, node(p.x, p.y));
    changed.push(o.id);
  }
  return { layout: changed.length ? { ...doc, objects: doc.objects.map((o) => patches.get(o.id) ?? o) } : doc, changed };
}

const SIDES: OperatorAnchorSide[] = ['bottom-right', 'right', 'left', 'bottom', 'top'];
/** Moves a machine operator position off other machines / tables / walls (first free side). */
export function resolveOperatorOverlaps(doc: LayoutDocument, seats: Seat[]): { layout: LayoutDocument; changed: { id: string; from: string; to: string }[] } {
  // Only operator positions owned by the machine; a Seat on a production table stays on its table.
  const seatObj = new Map(doc.objects.filter((o) => o.businessRef?.type === 'SEAT').map((o) => [o.businessRef!.id, o]));
  const all = machineBindings(doc.objects, seats).byMachine;
  const bound = new Map([...all].filter(([, sid]) => !seatObj.get(sid)?.parentId));
  const obs = obstacles(doc), taken: Box[] = [];
  const changed: { id: string; from: string; to: string }[] = [];
  const sideOf = new Map<string, OperatorAnchorSide>();
  const score = (o: CanvasObject, side: OperatorAnchorSide) => {
    const n = operatorNode(o, side);
    return obs.filter((x) => x.id !== o.id).reduce((s, x) => s + overlap(n, x.box), 0) + taken.reduce((s, t) => s + overlap(n, t), 0);
  };
  const machines = doc.objects.filter((o) => machineObjectType(o) && bound.has(o.id) && !o.hidden);
  for (const o of machines) {
    const current = operatorSide(o);
    let best = current, bestScore = score(o, current);
    if (bestScore > OPERATOR * OPERATOR * 0.2) {
      for (const s of SIDES) { const v = score(o, s); if (v < bestScore - 1) { best = s; bestScore = v; } }
    }
    taken.push(operatorNode(o, best));
    if (best !== current) { sideOf.set(o.id, best); changed.push({ id: o.id, from: current, to: best }); }
  }
  if (!changed.length) return { layout: doc, changed };
  const next = { ...doc, objects: doc.objects.map((o) => sideOf.has(o.id) ? { ...o, config: { ...o.config, operatorAnchor: { ...(o.config?.operatorAnchor as object ?? {}), side: sideOf.get(o.id)! } } } : o) };
  return { layout: projectOperatorChanges(doc, next, new Set(sideOf.keys())), changed };
}

// ───────────────────────────────────────────────────────── audit (report + tests)
export interface RestorationAudit {
  canvas: [number, number]; orientation: 'landscape' | 'portrait';
  machines: number; byType: Record<string, number>; generic: number; flagged: Record<string, number>;
  operatorOnMachine: number; machineOnMachine: number; seatsOutsideTable: number; duplicateBoxes: number;
  /** Table Seats whose node lies on another table / machine (PDF chair positions included). */
  tableSeatOnOther: number; demoSeatOnOther: number;
}
export function restorationAudit(doc: LayoutDocument, seats: Seat[]): RestorationAudit {
  const machines = doc.objects.filter((o) => machineObjectType(o) && !o.hidden);
  const byType: Record<string, number> = {}, flagged: Record<string, number> = {};
  for (const m of machines) {
    const t = machineObjectType(m)!; byType[t] = (byType[t] ?? 0) + 1;
    const f = src(m).verify as string | undefined; if (f) flagged[f] = (flagged[f] ?? 0) + 1;
  }
  const bound = machineBindings(doc.objects, seats).byMachine, bodies = machines.map((m) => ({ id: m.id, box: machineBody(m) }));
  const operatorOnMachine = machines.filter((m) => bound.has(m.id)).filter((m) => {
    const n = operatorNode(m); return bodies.some((b) => b.id !== m.id && overlap(n, b.box) > OPERATOR * OPERATOR * 0.2);
  }).length;
  let machineOnMachine = 0;
  for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) {
    const a = bodies[i].box, b = bodies[j].box;
    if (overlap(a, b) > 0.3 * Math.min(a.w * a.h, b.w * b.h)) machineOnMachine++;
  }
  const parents = new Map(doc.objects.filter(isComposite).map((o) => [o.id, o]));
  const seatsOutsideTable = doc.objects.filter((o) => o.parentId && parents.has(o.parentId) && o.businessRef?.type === 'SEAT').filter((o) => {
    const p = compositeBounds(parents.get(o.parentId!)!, []);
    const cx = o.x + o.w / 2, cy = o.y + o.h / 2, d = Math.max(p.x - cx, 0, cx - (p.x + p.w), p.y - cy, 0, cy - (p.y + p.h));
    return d > 60;
  }).length;
  const others = [...doc.objects.filter(isWorkstationComposite).filter((o) => !o.hidden).map((o) => ({ id: o.id, box: compositeBounds(o, []) })), ...bodies];
  const onOther = doc.objects.filter((o) => o.parentId && parents.has(o.parentId) && o.businessRef?.type === 'SEAT')
    .filter((o) => others.some((x) => x.id !== o.parentId && overlap({ x: o.x + 7, y: o.y + 7, w: OPERATOR, h: OPERATOR }, x.box) > OPERATOR * OPERATOR * 0.2));
  const keys = new Map<string, number>();
  for (const o of doc.objects.filter((o) => !o.hidden && !o.parentId && o.businessRef?.type !== 'SEAT')) {
    const k = `${o.typeId}|${src(o).type ?? ''}|${Math.round(o.x)}|${Math.round(o.y)}|${Math.round(o.w)}|${Math.round(o.h)}`; keys.set(k, (keys.get(k) ?? 0) + 1);
  }
  return {
    canvas: [doc.canvasWidth, doc.canvasHeight], orientation: doc.canvasWidth >= doc.canvasHeight ? 'landscape' : 'portrait',
    machines: machines.length, byType, generic: byType.GENERIC_MACHINE ?? 0, flagged,
    operatorOnMachine, machineOnMachine, seatsOutsideTable, tableSeatOnOther: onOther.length,
    demoSeatOnOther: onOther.filter((o) => o.businessRef!.id.startsWith('seat-builder-workstation-')).length, duplicateBoxes: [...keys.values()].filter((n) => n > 1).reduce((s, n) => s + n - 1, 0),
  };
}

// ───────────────────────────────────────────────────────── migration + rollback
export interface RestorationReport { floorId: string; identified: string[]; rotated: boolean; operatorMoves: { id: string; from: string; to: string }[]; seatMoves: string[] }
export function restoreFactoryLayout(doc: LayoutDocument, seats: Seat[]): { layout: LayoutDocument; report: RestorationReport } {
  let layout = doc;
  const id = identifyEquipment(layout); layout = id.layout;
  const rotated = LANDSCAPE_FLOORS.has(doc.floorId) && doc.canvasHeight > doc.canvasWidth;
  if (rotated) layout = rotateLayoutCCW(layout);
  const ops = resolveOperatorOverlaps(layout, seats); layout = ops.layout;
  const demo = resolveDemoSeatOverlaps(layout); layout = demo.layout;
  return { layout: { ...layout, layoutRestorationVersion: LAYOUT_RESTORATION_VERSION }, report: { floorId: doc.floorId, identified: id.changed, rotated, operatorMoves: ops.changed, seatMoves: demo.changed } };
}

const KEYS = ['x', 'y', 'w', 'h', 'rotation', 'label', 'config', 'seatAnchor'] as const;
/** Compact pre-state: only the fields the restoration changed (localStorage-friendly). */
export function restorationDelta(before: LayoutDocument, after: LayoutDocument) {
  const prev = new Map(before.objects.map((o) => [o.id, o]));
  const objects: Record<string, Partial<CanvasObject>> = {};
  for (const o of after.objects) {
    const b = prev.get(o.id); if (!b) continue;
    const d: Record<string, unknown> = {};
    for (const k of KEYS) if (JSON.stringify(b[k]) !== JSON.stringify(o[k])) d[k] = b[k] === undefined ? null : b[k];
    if (Object.keys(d).length) objects[o.id] = d as Partial<CanvasObject>;
  }
  return { kind: 'restoration-delta-v1', canvas: [before.canvasWidth, before.canvasHeight] as [number, number], reference: before.reference ?? null, layoutRestorationVersion: before.layoutRestorationVersion ?? null, objects };
}
export function rollbackRestoration(layout: LayoutDocument, delta: ReturnType<typeof restorationDelta>): LayoutDocument {
  const out: LayoutDocument = { ...layout, canvasWidth: delta.canvas[0], canvasHeight: delta.canvas[1], reference: delta.reference ?? undefined, objects: layout.objects.map((o) => {
    const d = delta.objects[o.id]; if (!d) return o;
    const next = { ...o } as Record<string, unknown>;
    for (const [k, v] of Object.entries(d)) { if (v === null) delete next[k]; else next[k] = v; }
    return next as unknown as CanvasObject;
  }) };
  if (delta.layoutRestorationVersion == null) delete out.layoutRestorationVersion; else out.layoutRestorationVersion = delta.layoutRestorationVersion;
  return out;
}
export type { PhysicalElementType };
