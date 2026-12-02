/**
 * Factory Navigation Layer V2 — parametric walkways, junctions, direction arrows and
 * entrances. One engine for the Object Library, Builder, Monitor and the floor-plan
 * migration (paths derived from the PDF aisle arrows, checked against obstacles).
 *
 * Local frame of every path: length along +x ("forward"), width across y. A Straight /
 * Main / Secondary walkway is a box whose height is the walkway width. Junctions
 * (Corner / T / Cross) draw arms of `thickness` from the box centre to the enabled edges.
 */
import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';

export type NavKind = 'main' | 'secondary' | 'straight' | 'corner' | 'tee' | 'cross' | 'arrow' | 'entrance';
export type NavArrow = 'none' | 'forward' | 'backward' | 'both';
export type NavColor = 'green' | 'blue' | 'amber' | 'grey';
export type NavSource = 'pdf' | 'demo' | 'user';
export interface NavParams {
  kind: NavKind;
  thickness: number;
  arms: { n: boolean; e: boolean; s: boolean; w: boolean };
  arrow: NavArrow;
  color: NavColor;
  centerLine: boolean;
  /** pdf = drawn from the source plan; demo = unverified route; user = added in Builder. */
  source: NavSource;
  entrance?: 'in' | 'out' | 'both';
  note?: string;
}

/** Soft Green Walkway (default) and three equally soft alternatives. */
export const NAV_PALETTE: Record<NavColor, { bg: string; arrow: string; line: string; label: string }> = {
  green: { bg: '#E5F0EA', arrow: '#619781', line: '#91B7A5', label: 'Xanh lá nhạt (mặc định)' },
  blue: { bg: '#E4EEF5', arrow: '#5F87A6', line: '#97B6CC', label: 'Xanh dương nhạt' },
  amber: { bg: '#F5EEDD', arrow: '#A88743', line: '#D3BC88', label: 'Vàng nhạt' },
  grey: { bg: '#ECEFF2', arrow: '#7A8794', line: '#AEB8C2', label: 'Xám nhạt' },
};

export const NAV_LIBRARY: { id: string; kind: NavKind; name: string; w: number; h: number; summary: string }[] = [
  { id: 'nav-main-walkway', kind: 'main', name: 'Lối đi chính', w: 320, h: 56, summary: 'Main Walkway · nền xanh nhạt, đường tâm, mũi tên hướng đi.' },
  { id: 'nav-secondary-walkway', kind: 'secondary', name: 'Lối đi phụ', w: 240, h: 36, summary: 'Secondary Walkway · hẹp hơn lối đi chính.' },
  { id: 'nav-straight-path', kind: 'straight', name: 'Đoạn thẳng', w: 200, h: 44, summary: 'Straight Path · chỉnh dài, rộng, hướng và nối đầu.' },
  { id: 'nav-corner-path', kind: 'corner', name: 'Góc rẽ', w: 120, h: 120, summary: 'Corner Path · hai nhánh vuông góc.' },
  { id: 'nav-t-junction', kind: 'tee', name: 'Ngã ba (T)', w: 160, h: 120, summary: 'T-Junction · ba nhánh.' },
  { id: 'nav-cross-junction', kind: 'cross', name: 'Ngã tư', w: 160, h: 160, summary: 'Cross Junction · bốn nhánh.' },
  { id: 'nav-direction-arrow', kind: 'arrow', name: 'Mũi tên hướng đi', w: 80, h: 36, summary: 'Direction Arrow · mũi tên độc lập.' },
  { id: 'nav-entrance-exit', kind: 'entrance', name: 'Lối vào / ra', w: 96, h: 44, summary: 'Entrance / Exit · đánh dấu cửa vào, cửa ra.' },
];
export const NAV_KIND_BY_ID: Record<string, NavKind> = Object.fromEntries(NAV_LIBRARY.map((n) => [n.id, n.kind]));
export const NAV_ID_BY_KIND = Object.fromEntries(NAV_LIBRARY.map((n) => [n.kind, n.id])) as Record<NavKind, string>;
export const NAV_KIND_LABEL: Record<NavKind, string> = Object.fromEntries(NAV_LIBRARY.map((n) => [n.kind, n.name])) as Record<NavKind, string>;
export const isNavObject = (o?: { typeId?: string }) => Boolean(o?.typeId && NAV_KIND_BY_ID[o.typeId]);
export const isLinear = (k: NavKind) => k === 'main' || k === 'secondary' || k === 'straight';

const DEFAULT_ARMS: Record<NavKind, NavParams['arms']> = {
  main: { n: false, e: true, s: false, w: true }, secondary: { n: false, e: true, s: false, w: true }, straight: { n: false, e: true, s: false, w: true },
  corner: { n: false, e: true, s: true, w: false }, tee: { n: false, e: true, s: true, w: true }, cross: { n: true, e: true, s: true, w: true },
  arrow: { n: false, e: false, s: false, w: false }, entrance: { n: false, e: false, s: false, w: false },
};
export function defaultNavParams(kind: NavKind): NavParams {
  const lib = NAV_LIBRARY.find((n) => n.kind === kind)!;
  return { kind, thickness: isLinear(kind) ? lib.h : kind === 'arrow' || kind === 'entrance' ? lib.h : 44, arms: { ...DEFAULT_ARMS[kind] },
    arrow: kind === 'arrow' || kind === 'main' || kind === 'secondary' || kind === 'straight' ? 'forward' : 'none', color: 'green',
    centerLine: kind !== 'arrow' && kind !== 'entrance', source: 'user', ...(kind === 'entrance' ? { entrance: 'both' as const } : {}) };
}
export function navParams(o: Pick<CanvasObject, 'typeId' | 'h' | 'config'>): NavParams {
  const kind = NAV_KIND_BY_ID[o.typeId] ?? 'straight';
  const raw = (o.config?.nav ?? {}) as Partial<NavParams>;
  const p = { ...defaultNavParams(kind), ...raw, kind, arms: { ...DEFAULT_ARMS[kind], ...raw.arms } };
  if (isLinear(kind)) p.thickness = o.h; // the walkway width is the box height
  return p;
}

// ── Ports (connection points) ─────────────────────────────────────────────
type Box = { x: number; y: number; w: number; h: number; rotation: number };
function toWorld(b: Box, lx: number, ly: number) {
  const r = (b.rotation * Math.PI) / 180, vx = lx - b.w / 2, vy = ly - b.h / 2;
  return { x: b.x + b.w / 2 + vx * Math.cos(r) - vy * Math.sin(r), y: b.y + b.h / 2 + vx * Math.sin(r) + vy * Math.cos(r) };
}
/** Arm-end connection points in world coordinates. */
export function navPorts(o: CanvasObject): { x: number; y: number }[] {
  const p = navParams(o);
  if (p.kind === 'arrow' || p.kind === 'entrance') return [];
  const pts: [number, number][] = [];
  if (p.arms.w) pts.push([0, o.h / 2]);
  if (p.arms.e) pts.push([o.w, o.h / 2]);
  if (p.arms.n) pts.push([o.w / 2, 0]);
  if (p.arms.s) pts.push([o.w / 2, o.h]);
  return pts.map(([x, y]) => toWorld(o, x, y));
}
/** "Nối đường": move a path so its nearest port meets another path's port (within `tol`). */
export function snapNavObject(layout: LayoutDocument, id: string, tol = 24): LayoutDocument {
  const o = layout.objects.find((x) => x.id === id);
  if (!o || !isNavObject(o)) return layout;
  const mine = navPorts(o);
  let best: { dx: number; dy: number; d: number } | undefined;
  for (const other of layout.objects) {
    if (other.id === id || !isNavObject(other) || other.hidden) continue;
    for (const a of mine) for (const b of navPorts(other)) {
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d <= tol && d > 0.01 && (!best || d < best.d)) best = { dx: b.x - a.x, dy: b.y - a.y, d };
    }
  }
  if (!best) return layout;
  return { ...layout, objects: layout.objects.map((x) => (x.id === id ? { ...x, x: x.x + best!.dx, y: x.y + best!.dy } : x)) };
}
export function navConnected(layout: LayoutDocument, id: string, tol = 1): number {
  const o = layout.objects.find((x) => x.id === id);
  if (!o) return 0;
  const mine = navPorts(o);
  return layout.objects.filter((x) => x.id !== id && isNavObject(x)).reduce((n, x) => n + navPorts(x).filter((b) => mine.some((a) => Math.hypot(a.x - b.x, a.y - b.y) <= tol)).length, 0);
}

// ── Obstacles ─────────────────────────────────────────────────────────────
export interface Rect { x: number; y: number; w: number; h: number; id: string; kind: string }
const OPENINGS = new Set(['DOOR', 'ROLLER_DOOR', 'EMERGENCY_EXIT']);
const NOT_OBSTACLE = new Set(['AREA', 'DIRECTIONAL_AISLE', 'LINE_AREA', 'SEAT_SLOT', 'DIMENSION', ...OPENINGS]);
const aabb = (o: Box) => {
  const q = Math.round((((o.rotation ?? 0) % 180) + 180) % 180 / 90) % 2 === 1;
  return q ? { x: o.x + o.w / 2 - o.h / 2, y: o.y + o.h / 2 - o.w / 2, w: o.h, h: o.w } : { x: o.x, y: o.y, w: o.w, h: o.h };
};
/**
 * Walls, room walls (room borders, doors keep their opening), machines, furniture,
 * benches, pillars, sanitary/storage objects and Seats. Frames (Line/WC), zones,
 * area labels, navigation and Machine Grid structure are not obstacles.
 */
export function navObstacles(layout: LayoutDocument): { rects: Rect[]; openings: Rect[]; bounds?: { x: number; y: number; w: number; h: number } } {
  const rects: Rect[] = [], openings: Rect[] = [];
  const walls: Rect[] = [];
  for (const o of layout.objects) {
    if (o.hidden || isNavObject(o) || o.typeId === 'machine-grid') continue;
    const kind = String(o.config?.sourceKind ?? '');
    const type = String((o.config?.source as { type?: string })?.type ?? o.typeId);
    const b = { ...aabb(o), id: o.id, kind: type };
    if (kind === 'zone' || kind === 'line' || kind === 'wc') continue;
    if (OPENINGS.has(type)) { openings.push(b); continue; }
    if (NOT_OBSTACLE.has(type)) continue;
    if (type === 'ROOM') {
      const t = 6;
      rects.push({ ...b, h: t, kind: 'ROOM_WALL' }, { ...b, y: b.y + b.h - t, h: t, kind: 'ROOM_WALL' }, { ...b, w: t, kind: 'ROOM_WALL' }, { ...b, x: b.x + b.w - t, w: t, kind: 'ROOM_WALL' });
      continue;
    }
    if (type === 'WALL') walls.push(b);
    rects.push(b);
  }
  const bounds = walls.length ? (() => { const x = Math.min(...walls.map((r) => r.x)), y = Math.min(...walls.map((r) => r.y)); return { x, y, w: Math.max(...walls.map((r) => r.x + r.w)) - x, h: Math.max(...walls.map((r) => r.y + r.h)) - y }; })() : undefined;
  return { rects, openings, bounds };
}
const overlap = (a: { x: number; y: number; w: number; h: number }, b: { x: number; y: number; w: number; h: number }, m = 0) =>
  a.x < b.x + b.w + m && a.x + a.w > b.x - m && a.y < b.y + b.h + m && a.y + a.h > b.y - m;

/** Collisions of the walkable part of navigation objects with walls / objects (arrows and entrances excluded). */
export function navCollisions(layout: LayoutDocument): { navId: string; obstacleId: string; kind: string }[] {
  const { rects, openings } = navObstacles(layout);
  const out: { navId: string; obstacleId: string; kind: string }[] = [];
  for (const o of layout.objects.filter((x) => isNavObject(x) && !x.hidden)) {
    const p = navParams(o);
    if (p.kind === 'arrow' || p.kind === 'entrance') continue;
    const boxes = navWalkBoxes(o, p);
    for (const r of rects) {
      // Passing a wall through a door / roller door / exit is allowed: only the part inside the opening may overlap.
      const hit = boxes.some((b) => {
        if (!overlap(b, r)) return false;
        const ix = Math.max(b.x, r.x), iy = Math.max(b.y, r.y), iw = Math.min(b.x + b.w, r.x + r.w) - ix, ih = Math.min(b.y + b.h, r.y + r.h) - iy;
        if (iw <= 0 || ih <= 0) return false;
        const walls = r.kind === 'WALL' || r.kind === 'ROOM_WALL';
        return !(walls && openings.some((d) => ix >= d.x - 3 && iy >= d.y - 3 && ix + iw <= d.x + d.w + 3 && iy + ih <= d.y + d.h + 3));
      });
      if (hit) out.push({ navId: o.id, obstacleId: r.id, kind: r.kind });
    }
  }
  return out;
}
/** World AABBs of the walkable strips (quarter-turn rotations). */
export function navWalkBoxes(o: CanvasObject, p = navParams(o)) {
  const local: { x: number; y: number; w: number; h: number }[] = [];
  if (isLinear(p.kind)) local.push({ x: 0, y: 0, w: o.w, h: o.h });
  else {
    const t = p.thickness, cx = o.w / 2, cy = o.h / 2;
    local.push({ x: cx - t / 2, y: cy - t / 2, w: t, h: t });
    if (p.arms.w) local.push({ x: 0, y: cy - t / 2, w: cx, h: t });
    if (p.arms.e) local.push({ x: cx, y: cy - t / 2, w: o.w - cx, h: t });
    if (p.arms.n) local.push({ x: cx - t / 2, y: 0, w: t, h: cy });
    if (p.arms.s) local.push({ x: cx - t / 2, y: cy, w: t, h: o.h - cy });
  }
  return local.map((l) => {
    const a = toWorld(o, l.x, l.y), b = toWorld(o, l.x + l.w, l.y + l.h);
    return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
  });
}

// ── Planner: PDF arrows → walkways (+ demo main corridors) ──────────────────
const CELL = 4;
class Raster {
  w: number; h: number; d: Uint8Array;
  constructor(width: number, height: number) { this.w = Math.ceil(width / CELL) + 1; this.h = Math.ceil(height / CELL) + 1; this.d = new Uint8Array(this.w * this.h); }
  mark(r: { x: number; y: number; w: number; h: number }, v = 1) {
    const x0 = Math.max(0, Math.floor(r.x / CELL)), y0 = Math.max(0, Math.floor(r.y / CELL));
    const x1 = Math.min(this.w - 1, Math.ceil((r.x + r.w) / CELL)), y1 = Math.min(this.h - 1, Math.ceil((r.y + r.h) / CELL));
    for (let y = y0; y < y1; y++) this.d.fill(v, y * this.w + x0, y * this.w + x1);
  }
  free(r: { x: number; y: number; w: number; h: number }) {
    if (r.x < 0 || r.y < 0) return false;
    const x0 = Math.floor(r.x / CELL), y0 = Math.floor(r.y / CELL), x1 = Math.ceil((r.x + r.w) / CELL), y1 = Math.ceil((r.y + r.h) / CELL);
    if (x1 >= this.w || y1 >= this.h) return false;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (this.d[y * this.w + x]) return false;
    return true;
  }
}

export interface PlannedNav { object: CanvasObject; from?: string }
const navObject = (id: string, kind: NavKind, box: { x: number; y: number; w: number; h: number; rotation: number }, nav: Partial<NavParams>, z: number): CanvasObject => ({
  id, typeId: NAV_ID_BY_KIND[kind], ...box, locked: false, hidden: false, layer: 'PHYSICAL', zIndex: z,
  displayName: nav.source === 'demo' ? `${NAV_KIND_LABEL[kind]} (demo)` : NAV_KIND_LABEL[kind],
  config: { navigationVersion: 2, nav: { ...defaultNavParams(kind), ...nav } },
});

/**
 * Plan the navigation of one floor document:
 *  1. every PDF aisle arrow becomes a Direction Arrow (source pdf) at the same place;
 *  2. from each arrow a Secondary Walkway is extended along its axis while the full
 *     width stays free of walls / room walls / objects / Seats (route extent inferred → demo);
 *  3. a few long free corridors inside the building become Main Walkways (demo).
 * Nothing existing is moved; arrows replace the PDF arrow drawings 1:1.
 */
export function planNavigation(layout: LayoutDocument, opts: { mainWidth?: number; secondaryWidth?: number; maxMain?: number } = {}): { objects: CanvasObject[]; hideIds: string[] } {
  const { rects, openings, bounds } = navObstacles(layout);
  const W = layout.canvasWidth, H = layout.canvasHeight;
  const raster = new Raster(W, H);
  const clearance = 6;
  for (const r of rects) raster.mark({ x: r.x - clearance, y: r.y - clearance, w: r.w + clearance * 2, h: r.h + clearance * 2 });
  for (const d of openings) raster.mark({ x: d.x - 2, y: d.y - 2, w: d.w + 4, h: d.h + 4 }, 0); // doors keep room walls open
  const inB = (r: { x: number; y: number; w: number; h: number }) => !bounds || (r.x >= bounds.x && r.y >= bounds.y && r.x + r.w <= bounds.x + bounds.w && r.y + r.h <= bounds.y + bounds.h);
  const zBase = Math.max(0, ...layout.objects.filter((o) => o.config?.sourceKind === 'zone' || ['ROOM', 'AREA'].includes(String((o.config?.source as { type?: string })?.type))).map((o) => o.zIndex));
  const out: CanvasObject[] = [], hideIds: string[] = [];
  const floor = layout.floorId.replace(/^fl-/, '');
  const taken: { x: number; y: number; w: number; h: number }[] = [];
  const arrows = layout.objects.filter((o) => !o.hidden && (o.config?.source as { type?: string })?.type === 'DIRECTIONAL_AISLE');
  const sw = opts.secondaryWidth ?? 40;
  arrows.forEach((a, i) => {
    const rot = ((Math.round((a.rotation ?? 0) / 90) * 90) % 360 + 360) % 360;
    const vertical = rot % 180 === 0;
    const c = { x: a.x + a.w / 2, y: a.y + a.h / 2 };
    const len = Math.max(a.w, a.h);
    // 1) arrow: local +x forward; PDF arrow points up at rotation 0
    out.push(navObject(`nav-${floor}-pdf-arrow-${String(i + 1).padStart(2, '0')}`, 'arrow',
      { x: c.x - len / 2, y: c.y - 18, w: len, h: 36, rotation: (rot + 270) % 360 }, { source: 'pdf', arrow: 'forward', note: `PDF ${a.id}` }, zBase + 0.6 + i * 0.001));
    hideIds.push(a.id);
    // 2) walkway along the arrow axis
    const strip = (s: number, e: number) => (vertical ? { x: c.x - sw / 2, y: s, w: sw, h: e - s } : { x: s, y: c.y - sw / 2, w: e - s, h: sw });
    const centre = vertical ? c.y : c.x;
    if (!raster.free(strip(centre - 4, centre + 4))) return;
    let s = centre - 4, e = centre + 4;
    while (raster.free(strip(s - CELL, e)) && inB(strip(s - CELL, e))) s -= CELL;
    while (raster.free(strip(s, e + CELL)) && inB(strip(s, e + CELL))) e += CELL;
    if (e - s < len) return;
    const box = strip(s, e);
    // Several PDF arrows on one aisle share a single walkway.
    if (taken.some((t) => overlap(box, t) && Math.min(box.w, box.h) <= Math.min(t.w, t.h) + 8
      && (vertical ? Math.abs((t.x + t.w / 2) - c.x) < sw : Math.abs((t.y + t.h / 2) - c.y) < sw))) return;
    taken.push(box);
    // walkway length along local x: vertical paths are rotated 90°
    const L = e - s;
    const world = vertical ? { x: c.x - L / 2, y: (s + e) / 2 - sw / 2, w: L, h: sw, rotation: 90 } : { x: s, y: c.y - sw / 2, w: L, h: sw, rotation: 0 };
    // Long aisles (≥ 45 % of the building) are main walkways. Direction is shown by the PDF arrows themselves.
    const span = bounds ? (vertical ? bounds.h : bounds.w) : vertical ? H : W;
    const kind: NavKind = L >= span * 0.45 ? 'main' : 'secondary';
    out.push(navObject(`nav-${floor}-aisle-${String(i + 1).padStart(2, '0')}`, kind, world, { source: 'demo', arrow: 'none', note: `Kéo dài theo mũi tên PDF ${a.id}; phạm vi tuyến suy ra, chưa xác minh.` }, zBase + 0.5 + i * 0.001));
  });
  // 3) main corridors (demo): longest free strips inside the building, few per axis
  const mw = opts.mainWidth ?? 52, maxMain = opts.maxMain ?? 3;
  const area = bounds ?? { x: 0, y: 0, w: W, h: H };
  for (const axis of ['x', 'y'] as const) {
    const runs: { x: number; y: number; w: number; h: number; L: number }[] = [];
    const across = axis === 'x' ? area.h : area.w, along = axis === 'x' ? area.w : area.h;
    const minLen = Math.max(360, along * 0.3);
    for (let t = 0; t + mw <= across; t += 8) {
      let start = -1;
      for (let u = 0; u <= along; u += CELL) {
        const r = axis === 'x' ? { x: area.x + u, y: area.y + t, w: CELL, h: mw } : { x: area.x + t, y: area.y + u, w: mw, h: CELL };
        const ok = u < along && raster.free(r);
        if (ok && start < 0) start = u;
        if (!ok && start >= 0) {
          const L = u - start;
          if (L >= minLen) runs.push(axis === 'x' ? { x: area.x + start, y: area.y + t, w: L, h: mw, L } : { x: area.x + t, y: area.y + start, w: mw, h: L, L });
          start = -1;
        }
      }
    }
    runs.sort((a, b) => b.L - a.L);
    let n = 0;
    // A corridor is a narrow free band between structures: open yards / empty halls are not routes.
    const bandFree = (r: { x: number; y: number; w: number; h: number }) => {
      let lo = 0, hi = 0;
      const probe = (d: number) => (axis === 'x' ? { x: r.x, y: r.y + d, w: r.w, h: r.h } : { x: r.x + d, y: r.y, w: r.w, h: r.h });
      while (lo < 240 && raster.free(probe(-(lo + 8)))) lo += 8;
      while (hi < 240 && raster.free(probe(hi + 8))) hi += 8;
      return lo + hi + mw;
    };
    for (const r of runs) {
      if (n >= maxMain) break;
      if (taken.some((t) => overlap(r, t, 120))) continue;
      if (bandFree(r) > mw * 3.2) continue;
      taken.push(r); n++;
      const world = axis === 'x' ? { x: r.x, y: r.y, w: r.w, h: mw, rotation: 0 } : { x: r.x + mw / 2 - r.h / 2, y: r.y + r.h / 2 - mw / 2, w: r.h, h: mw, rotation: 90 };
      out.push(navObject(`nav-${floor}-main-${axis}${n}`, 'main', world, { source: 'demo', arrow: 'both', note: 'Hành lang trống dài nhất trong tòa nhà; tuyến demo, chưa xác minh.' }, zBase + 0.4 + n * 0.001));
    }
  }
  return { objects: out, hideIds };
}

export const NAVIGATION_VERSION = 2;
/** Compact rollback record of the navigation migration (it only adds paths and hides PDF arrow drawings). */
export function navigationDelta(migrated: LayoutDocument) {
  const prefix = `nav-${migrated.floorId.replace(/^fl-/, '')}-`;
  return { kind: 'delta' as const, added: migrated.objects.filter((o) => isNavObject(o) && o.id.startsWith(prefix)).map((o) => o.id),
    hidden: migrated.objects.filter((o) => o.config?.replacedBy === 'navigation-v2').map((o) => o.id) };
}
export function rollbackNavigation(layout: LayoutDocument, delta: ReturnType<typeof navigationDelta>): LayoutDocument {
  const added = new Set(delta.added), hidden = new Set(delta.hidden);
  const { navigationVersion: _v, ...rest } = layout;
  return { ...rest, objects: layout.objects.filter((o) => !added.has(o.id)).map((o) => {
    if (!hidden.has(o.id)) return o;
    const { replacedBy: _r, ...config } = o.config ?? {};
    return { ...o, hidden: false, config };
  }) };
}
/** Migration: add the planned navigation and hide (not delete) the replaced PDF arrow drawings. Idempotent. */
export function migrateNavigation(layout: LayoutDocument): LayoutDocument {
  if (layout.navigationVersion === NAVIGATION_VERSION) return layout;
  if (layout.objects.some((o) => isNavObject(o) && o.id.startsWith(`nav-${layout.floorId.replace(/^fl-/, '')}-`))) return { ...layout, navigationVersion: NAVIGATION_VERSION };
  const { objects, hideIds } = planNavigation(layout);
  const hide = new Set(hideIds);
  return { ...layout, navigationVersion: NAVIGATION_VERSION,
    objects: [...layout.objects.map((o) => (hide.has(o.id) ? { ...o, hidden: true, config: { ...o.config, replacedBy: 'navigation-v2' } } : o)), ...objects] };
}
