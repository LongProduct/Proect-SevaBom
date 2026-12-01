/**
 * Browser persistence for the demo runtime (resource assignments, Bag custody,
 * dispatch queue, activity feed). Only entities that differ from the generated
 * baseline are stored, so the payload stays small next to the Layout Registry.
 * Uses the same localStorage mechanism as the Layout Registry.
 */
import { BagItem, DispatchPendingBag, Machine, RuntimeActivityEvent, Seat, Worker } from '../types/mes';

const KEY = 'sevago_factory2_runtime_v1';
/** Bump when the generated mock dataset changes shape; stale snapshots are ignored. */
const DATA_VERSION = 'af-2026-12-01-1';

interface SeatDelta { workerId: string | null; machineId: string | null; overlayWorkerId: string | null; bags: BagItem[] }
type WorkerDelta = Pick<Worker, 'status' | 'assignedSeatId' | 'assignedWcId' | 'assignedLineId' | 'holdingBagCount'>;
type MachineDelta = Pick<Machine, 'assignedSeatId' | 'runtimeStatus'>;

interface Snapshot {
  version: string;
  savedAt: string;
  seats: Record<string, SeatDelta>;
  workers: Record<string, WorkerDelta>;
  machines: Record<string, MachineDelta>;
  bagClocks?: Record<string, [number, number, number]>;
  queue: DispatchPendingBag[] | null;
  activity: RuntimeActivityEvent[];
}

function read(): Snapshot | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw) as Snapshot;
    return snap.version === DATA_VERSION && snap.seats && snap.workers && snap.machines && Array.isArray(snap.activity) ? snap : null;
  } catch {
    return null;
  }
}

const snapshot = read();

export const runtimeRestoredAt: string | null = snapshot?.savedAt ?? null;

export function hydrateSeats(base: Seat[]): Seat[] {
  if (!snapshot) return base;
  return base.map((s) => {
    const d = snapshot.seats[s.id];
    const seat = d ? { ...s, ...d } : s;
    return {...seat,bags:seat.bags.map(b=>{const c=snapshot.bagClocks?.[b.id];return c?{...b,onSetupSeconds:c[0],pauseSeconds:c[1],pendingSeconds:c[2]}:b;})};
  });
}
export function hydrateWorkers(base: Worker[]): Worker[] {
  if (!snapshot) return base;
  return base.map((w) => (snapshot.workers[w.id] ? { ...w, ...snapshot.workers[w.id] } : w));
}
export function hydrateMachines(base: Machine[]): Machine[] {
  if (!snapshot) return base;
  return base.map((m) => (snapshot.machines[m.id] ? { ...m, ...snapshot.machines[m.id] } : m));
}
export function hydrateQueue(base: DispatchPendingBag[]): DispatchPendingBag[] {
  return snapshot?.queue ?? base;
}
export function hydrateActivity(): RuntimeActivityEvent[] {
  return snapshot?.activity ?? [];
}

const bagKey = (bags: BagItem[]) => JSON.stringify(bags, (key, value) => ['onSetupSeconds','pauseSeconds','pendingSeconds'].includes(key) ? undefined : value);

export function saveRuntime(params: {
  baseSeats: Seat[]; seats: Seat[];
  baseWorkers: Worker[]; workers: Worker[];
  baseMachines: Machine[]; machines: Machine[];
  baseQueue: DispatchPendingBag[]; queue: DispatchPendingBag[];
  activity: RuntimeActivityEvent[];
}): boolean {
  const seatBase = new Map(params.baseSeats.map((s) => [s.id, s]));
  const seats: Record<string, SeatDelta> = {};
  for (const s of params.seats) {
    const b = seatBase.get(s.id);
    if (!b) continue;
    if (b.workerId !== s.workerId || b.machineId !== s.machineId || (b.overlayWorkerId ?? null) !== (s.overlayWorkerId ?? null) || bagKey(b.bags) !== bagKey(s.bags)) {
      seats[s.id] = { workerId: s.workerId, machineId: s.machineId, overlayWorkerId: s.overlayWorkerId ?? null, bags: s.bags };
    }
  }
  const wBase = new Map(params.baseWorkers.map((w) => [w.id, w]));
  const workers: Record<string, WorkerDelta> = {};
  for (const w of params.workers) {
    const b = wBase.get(w.id);
    if (b && (b.status !== w.status || b.assignedSeatId !== w.assignedSeatId || b.assignedWcId !== w.assignedWcId || b.holdingBagCount !== w.holdingBagCount)) {
      workers[w.id] = { status: w.status, assignedSeatId: w.assignedSeatId, assignedWcId: w.assignedWcId, assignedLineId: w.assignedLineId, holdingBagCount: w.holdingBagCount };
    }
  }
  const mBase = new Map(params.baseMachines.map((m) => [m.id, m]));
  const machines: Record<string, MachineDelta> = {};
  for (const m of params.machines) {
    const b = mBase.get(m.id);
    if (b && (b.assignedSeatId !== m.assignedSeatId || b.runtimeStatus !== m.runtimeStatus)) {
      machines[m.id] = { assignedSeatId: m.assignedSeatId, runtimeStatus: m.runtimeStatus };
    }
  }
  const queueChanged = JSON.stringify(params.queue) !== JSON.stringify(params.baseQueue);
  const baseBags = new Map(params.baseSeats.flatMap(s=>s.bags).map(b=>[b.id,b]));
  const bagClocks:Record<string,[number,number,number]>={};
  for (const s of params.seats) for (const b of s.bags) {
    const old=baseBags.get(b.id);
    if (!old || old.onSetupSeconds!==b.onSetupSeconds || old.pauseSeconds!==b.pauseSeconds || old.pendingSeconds!==b.pendingSeconds) bagClocks[b.id]=[b.onSetupSeconds,b.pauseSeconds,b.pendingSeconds];
  }
  const empty = !Object.keys(seats).length && !Object.keys(workers).length && !Object.keys(machines).length && !Object.keys(bagClocks).length && !queueChanged && params.activity.length === 0;
  try {
    if (empty) {
      localStorage.removeItem(KEY);
      return true;
    }
    const snap: Snapshot = {
      version: DATA_VERSION, savedAt: new Date().toISOString(), seats, workers, machines, bagClocks,
      queue: queueChanged ? params.queue : null, activity: params.activity.slice(0, 36),
    };
    localStorage.setItem(KEY, JSON.stringify(snap));
    return true;
  } catch {
    return false; // quota exceeded: keep running in memory
  }
}

/** Keys owned by Layout nhà máy 2 demo data (Layouts are kept: they have their own manager). */
export const DEMO_DATA_KEYS = [KEY];

export function resetDemoData(): void {
  for (const k of DEMO_DATA_KEYS) {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  }
}
