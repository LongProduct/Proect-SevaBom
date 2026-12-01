/**
 * Adapter between the generated PDF floor-plan data and the Factory Monitor
 * model. Physical objects stay separate from business entities: only the
 * existing LINE 1 / LINE 2 Workcenters & Seats are re-positioned; everything
 * else is drawn as physical geometry flagged "chưa mapping".
 */
import { FloorReferenceImage, PhysicalBench, PhysicalElement, PhysicalElementType } from '../types/mes';
import { ACTUAL_FLOOR_PLANS, ActualFloorPlan, ActualPlanObject } from './actualFloorPlans.generated';

export type ActualFloorKey = 'G' | 'L1' | 'L2';
export const ACTUAL_FLOOR_ID: Record<ActualFloorKey, string> = { G: 'fl-hcm-a-g', L1: 'fl-hcm-a-1', L2: 'fl-hcm-a-l2' };
/** Bump when the digitised plans change: stored built-in layouts are backed up and refreshed. */
export const ACTUAL_PLAN_SEED_VERSION = 3; // 3 = mock master data mapped onto the plans

export function actualPlan(key: ActualFloorKey): ActualFloorPlan {
  return ACTUAL_FLOOR_PLANS[key];
}

export function actualReference(key: ActualFloorKey): FloorReferenceImage {
  const p = ACTUAL_FLOOR_PLANS[key];
  return { ...p.reference, source: p.source };
}

export function toElement(o: ActualPlanObject): PhysicalElement {
  return {
    id: o.i,
    type: o.t as PhysicalElementType,
    x: o.x, y: o.y, w: o.w, h: o.h,
    label: o.l,
    rotation: o.r || undefined,
    orientation: o.orientation,
    unmapped: o.unmapped || o.k === 's' || o.t === 'LINE_AREA' || undefined,
    areaLabel: o.area ?? o.room,
    lineLabel: o.line,
    inferredFromArea: o.inferredFromArea || undefined,
  };
}

export function toBench(o: ActualPlanObject, wcId = ''): PhysicalBench {
  return {
    id: o.i, wcId, label: o.l ?? '', x: o.x, y: o.y, w: o.w, h: o.h,
    rows: o.rows ?? 1, cols: o.cols ?? 1, lineLabel: wcId ? undefined : o.line,
    rotation: o.r || undefined,
  };
}

type Box = { x: number; y: number; w: number; h: number };
export function bboxOf(items: Box[]): Box {
  const x0 = Math.min(...items.map((b) => b.x));
  const y0 = Math.min(...items.map((b) => b.y));
  const x1 = Math.max(...items.map((b) => b.x + b.w));
  const y1 = Math.max(...items.map((b) => b.y + b.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/**
 * Re-position the Seats of one existing Workcenter onto the operator positions
 * drawn in the PDF. Old seat coordinates are projected through the old→new
 * bench bounding box, then matched to the nearest PDF slot (global greedy).
 * Returns the new top-left seat coordinates (44 px nodes) in the same order.
 */
export function placeSeatsOnSlots(
  oldBenches: Box[],
  newBenches: Box[],
  oldSeatTopLeft: { x: number; y: number }[],
  slots: ActualPlanObject[],
  consumed: Set<string>,
  node = 44,
): { x: number; y: number; slotId?: string }[] {
  const ob = bboxOf(oldBenches);
  const nb = bboxOf(newBenches);
  const sx = ob.w > 0 ? nb.w / ob.w : 1;
  const sy = ob.h > 0 ? nb.h / ob.h : 1;
  const predicted = oldSeatTopLeft.map((p) => ({
    x: nb.x + (p.x + node / 2 - ob.x) * sx,
    y: nb.y + (p.y + node / 2 - ob.y) * sy,
  }));
  const free = slots.filter((s) => !consumed.has(s.i));
  const pairs: { si: number; slot: ActualPlanObject; d: number }[] = [];
  predicted.forEach((p, si) => free.forEach((slot) => {
    const d = Math.hypot(slot.x + slot.w / 2 - p.x, slot.y + slot.h / 2 - p.y);
    pairs.push({ si, slot, d });
  }));
  pairs.sort((a, b) => a.d - b.d);
  const result: { x: number; y: number; slotId?: string }[] = predicted.map((p) => ({
    x: Math.round(p.x - node / 2), y: Math.round(p.y - node / 2),
  }));
  const seatDone = new Set<number>();
  for (const { si, slot } of pairs) {
    if (seatDone.has(si) || consumed.has(slot.i)) continue;
    seatDone.add(si);
    consumed.add(slot.i);
    result[si] = {
      x: Math.round(slot.x + slot.w / 2 - node / 2),
      y: Math.round(slot.y + slot.h / 2 - node / 2),
      slotId: slot.i,
    };
  }
  return result;
}

/**
 * Physical layer of a digitised floor: every element, every bench (unmapped
 * ones get wcId '') and every Seat slot that is not occupied by a real Seat.
 */
export function actualPhysicalLayer(
  key: ActualFloorKey,
  opts: { benchWc?: Map<string, string>; consumedSlots?: Set<string>; skipLineAreas?: Set<string>; skipBenches?: Set<string> } = {},
): { elements: PhysicalElement[]; benches: PhysicalBench[] } {
  const elements: PhysicalElement[] = [];
  const benches: PhysicalBench[] = [];
  for (const o of ACTUAL_FLOOR_PLANS[key].objects) {
    if (o.k === 'b') {
      if (opts.skipBenches?.has(o.i)) continue;
      benches.push(toBench(o, opts.benchWc?.get(o.i) ?? ''));
    } else if (o.k === 's') {
      if (!opts.consumedSlots?.has(o.i)) elements.push(toElement(o));
    } else if (o.k === 'l') {
      if (!opts.skipLineAreas?.has(o.l ?? '')) elements.push(toElement(o));
    } else {
      elements.push(toElement(o));
    }
  }
  // Large containers first so equipment and seats stay on top.
  const order = (e: PhysicalElement) =>
    e.type === 'AREA' ? 0 : e.type === 'LINE_AREA' ? 1 : e.type === 'ROOM' ? 2 : e.type === 'WALL' ? 4 : e.type === 'SEAT_SLOT' ? 6 : 3;
  elements.sort((a, b) => order(a) - order(b));
  return { elements, benches };
}

export function l1ObjectsForWc(code: string) {
  const objs = ACTUAL_FLOOR_PLANS.L1.objects;
  return {
    benches: objs.filter((o) => o.k === 'b' && o.wcCode === code),
    slots: objs.filter((o) => o.k === 's' && o.wcCode === code),
  };
}

export function l1LineArea(name: string): Box | undefined {
  const o = ACTUAL_FLOOR_PLANS.L1.objects.find((x) => x.k === 'l' && x.l === name);
  return o && { x: o.x, y: o.y, w: o.w, h: o.h };
}
