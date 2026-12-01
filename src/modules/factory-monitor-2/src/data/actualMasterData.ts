/**
 * Mock Master Data + Runtime for the three digitised floors (Tầng trệt, Lầu 1,
 * Lầu 2). Runs once after the base dataset is generated and only APPENDS:
 * existing LINE 1–2 / demo-floor entities and their runtime are untouched.
 *
 * Every id uses an "-af-" infix (actual floor) so it can never collide with the
 * base generator (unit-*, line-*, wc-N, seat-N, worker-N, machine-N, bag-N).
 *
 * Demo rules (not verified business rules — documented for BA review):
 *  - Line structure only where the drawing labels a LINE (L1: 3–6, L2: 8–14).
 *    Ground floor and rooms use standalone Workcenters (parent = Unit).
 *  - Line WCs are grouped by bench family: Laser/PUK/MM, Setting, Filling/Fil,
 *    Polish (+ adjacent vertical lasers), STAMP. Area WCs are spatial chunks.
 *  - Every operator position drawn in the PDF becomes a Seat; every machine
 *    without a drawn chair becomes a HUMAN_MACHINE Seat at the machine.
 *  - Operations marked "(demo)" do not exist in the base operation catalogue.
 */
import {
  BagExecutionStatus, BagItem, ChildBag, ExecutionMode, Floor, FloorLayout, Machine, ManufacturingOrder,
  PhysicalBench, PhysicalElement, PhysicalElementType, PhysicalZone, ProductionLine, ProductionUnit, Seat,
  Workcenter, Worker,
} from '../types/mes';
import { ACTUAL_FLOOR_ID, ActualFloorKey } from './actualFloorPlans';

interface Dataset {
  units: ProductionUnit[];
  lines: ProductionLine[];
  workcenters: Workcenter[];
  seats: Seat[];
  workers: Worker[];
  machines: Machine[];
  manufacturingOrders: ManufacturingOrder[];
  floors: Floor[];
  floorLayouts: Record<string, FloorLayout>;
  physicalZones: PhysicalZone[];
}

const SITE_ID = 'site-svg-hcm';
const BUILDING_ID = 'bld-hcm-a';
const NODE = 44;

function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = createRng(20261201);
const randInt = (min: number, max: number) => Math.floor(rng() * (max - min + 1)) + min;

type Box = { x: number; y: number; w: number; h: number };
const center = (b: Box) => ({ x: b.x + b.w / 2, y: b.y + b.h / 2 });
function distToBox(b: Box, x: number, y: number) {
  const dx = Math.max(b.x - x, 0, x - (b.x + b.w));
  const dy = Math.max(b.y - y, 0, y - (b.y + b.h));
  return Math.hypot(dx, dy);
}
function boxGap(a: Box, b: Box) {
  const dx = Math.max(0, Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w));
  const dy = Math.max(0, Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h));
  return Math.hypot(dx, dy);
}
function bbox(items: Box[]): Box {
  const x0 = Math.min(...items.map((b) => b.x));
  const y0 = Math.min(...items.map((b) => b.y));
  const x1 = Math.max(...items.map((b) => b.x + b.w));
  const y1 = Math.max(...items.map((b) => b.y + b.h));
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

/** Physical element types that are production equipment / workplaces. */
const MACHINE_TYPES = new Set<PhysicalElementType>([
  'LASER_UNIT', 'POLISHING_MACHINE', 'CASTING_MACHINE', 'GENERIC_MACHINE', 'FURNACE', 'DRYING_UNIT',
  'ULTRASONIC_UNIT', 'SPRAY_STATION', 'MIXING_UNIT',
]);
const WORKPLACE_TYPES = new Set<PhysicalElementType>(['CUTTING_STATION', 'SINGLE_BENCH', 'QC_WORKBENCH', 'PACKING_TABLE']);

type Anchor = {
  kind: 'bench' | 'element';
  ref: PhysicalBench | PhysicalElement;
  box: Box;
  group: string;
  category: string;
  machine: boolean;
};

interface OperationSpec { name: string; mode: ExecutionMode; machineGroup: string; prefix: string; demo?: boolean }
const OPS: Record<string, OperationSpec> = {
  LASER_PUK: { name: 'Laser · Hàn & Khắc Laser', mode: 'HUMAN_MACHINE', machineGroup: 'Máy hàn Laser Rofin', prefix: 'M-LSR' },
  POLISH: { name: 'Polish · Đánh bóng hoàn thiện', mode: 'HUMAN_MACHINE', machineGroup: 'Máy đánh bóng kim hoàn', prefix: 'M-POL' },
  SETTING: { name: 'Setting · Gắn đá & Chấu', mode: 'HUMAN_ONLY', machineGroup: 'Bàn gắn đá kính hiển vi', prefix: 'SCOPE' },
  FILLING: { name: 'Filling · Giũa & Nguội tinh', mode: 'HUMAN_ONLY', machineGroup: 'Bàn nguội kim hoàn', prefix: 'BENCH' },
  STAMP: { name: 'STAMP · Đóng dấu tuổi & Logo', mode: 'HUMAN_ONLY', machineGroup: 'Bàn đóng dấu kiểm định', prefix: 'STMP' },
  CAST: { name: 'Đúc chân không & Cắt ti', mode: 'HUMAN_MACHINE', machineGroup: 'Máy đúc chân không Yasui', prefix: 'M-CAST' },
  FURNACE: { name: 'Nung khuôn thạch cao (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Lò nung khuôn', prefix: 'M-FUR', demo: true },
  SPRAY: { name: 'Xịt rửa khuôn (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Trạm xịt', prefix: 'M-SPR', demo: true },
  MIX: { name: 'Khuấy thạch cao (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Máy khuấy', prefix: 'M-MIX', demo: true },
  CUT: { name: 'Cắt ru (demo)', mode: 'HUMAN_ONLY', machineGroup: 'Bàn cắt ru', prefix: 'CUT', demo: true },
  TREAT: { name: 'Xử lý bề mặt (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Thiết bị xử lý', prefix: 'M-TRT', demo: true },
  MC: { name: 'MC · Gia công MC (demo)', mode: 'HUMAN_ONLY', machineGroup: 'Bàn MC', prefix: 'MC', demo: true },
  HTJ: { name: 'HTJ · Gia công máy (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Máy gia công HTJ', prefix: 'M-HTJ', demo: true },
  ULTRA: { name: 'Siêu âm làm sạch (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Máy siêu âm', prefix: 'M-SA', demo: true },
  QC: { name: 'Kiểm định Quang phổ XRF & QC', mode: 'HUMAN_ONLY', machineGroup: 'Bàn KCS trang sức', prefix: 'QC' },
  SUPPORT: { name: 'Phụ trợ sản xuất (demo)', mode: 'HUMAN_MACHINE', machineGroup: 'Thiết bị phụ trợ', prefix: 'M-SUP', demo: true },
};

function benchCategory(label: string): string {
  const l = label.toLowerCase();
  if (l.startsWith('laser') || l.startsWith('puk') || l === 'mm') return 'LASER_PUK';
  if (l.startsWith('setting')) return 'SETTING';
  if (l.startsWith('fil')) return 'FILLING';
  if (l.startsWith('polish')) return 'POLISH';
  if (l.startsWith('stamp')) return 'STAMP';
  return 'SUPPORT';
}

function areaOperation(floor: ActualFloorKey, area: string): string {
  const a = area.toLowerCase();
  if (a.includes('lò nung')) return 'FURNACE';
  if (a.includes('đúc')) return 'CAST';
  if (a.includes('xịt')) return 'SPRAY';
  if (a.includes('khuấy')) return 'MIX';
  if (a.includes('cắt ru')) return 'CUT';
  if (a.includes('xử')) return 'TREAT';
  if (a.includes('mc')) return 'MC';
  if (a.includes('htj') || a.includes('siêu âm') && floor === 'G') return 'HTJ';
  if (a.includes('siêu âm')) return 'ULTRA';
  if (a.includes('qc')) return 'QC';
  return 'SUPPORT';
}

const LAST = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Huỳnh', 'Phan', 'Vũ', 'Võ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương', 'Lý', 'Mai', 'Trương'];
const MID = ['Văn', 'Thị', 'Minh', 'Quốc', 'Thanh', 'Ngọc', 'Hoàng', 'Anh', 'Thu', 'Hữu', 'Gia', 'Kim', 'Đức', 'Phương', 'Bảo', 'Khánh'];
const FIRST = ['An', 'Bình', 'Châu', 'Dũng', 'Đông', 'Hạnh', 'Hiền', 'Hưng', 'Kiệt', 'Lâm', 'Loan', 'Lộc', 'My', 'Nga', 'Nhân', 'Phong', 'Phượng', 'Quý', 'Sang', 'Tài', 'Thịnh', 'Thư', 'Tiến', 'Toàn', 'Trâm', 'Vy', 'Yến'];
const BAG_SOURCES = ['Kho bán thành phẩm', 'Chuyển từ công đoạn trước', 'Kho NVL vàng', 'Rework từ QC', 'Lệnh sản xuất mới'];
const STATUS_POOL: BagExecutionStatus[] = ['ON', 'ON', 'ON', 'SETUP', 'IN', 'IN', 'OFF', 'OUT', 'PAUSE', 'PENDING'];

export interface ActualFloorSummary {
  floorKey: ActualFloorKey;
  units: number; lines: number; workcenters: number; seats: number; workers: number; machines: number;
  parentBags: number; childBags: number;
}
export const ACTUAL_FLOOR_SUMMARY: ActualFloorSummary[] = [];

const UNIT_DEFS: Record<ActualFloorKey, { id: string; code: string; name: string; color: string; match: (g: string) => boolean }[]> = {
  G: [
    { id: 'unit-af-g-htj', code: 'MOCK_UNIT_G_HTJ', name: 'Xưởng HTJ · Tầng trệt (mock)', color: '#0F766E', match: (g) => /htj|siêu âm|phụ trợ/i.test(g) },
    { id: 'unit-af-g-duc', code: 'MOCK_UNIT_G_DUC', name: 'Xưởng Đúc & Xử lý · Tầng trệt (mock)', color: '#B45309', match: () => true },
  ],
  L1: [
    { id: 'unit-af-l1-sx', code: 'MOCK_UNIT_L1_SX', name: 'Xưởng Sản xuất Lầu 1 · LINE 3–6 (mock)', color: '#7C3AED', match: () => true },
  ],
  L2: [
    { id: 'unit-af-l2-sx', code: 'MOCK_UNIT_L2_SX', name: 'Xưởng Sản xuất Lầu 2 · LINE 8–14 (mock)', color: '#DB2777', match: (g) => /^LINE /.test(g) },
    { id: 'unit-af-l2-qc', code: 'MOCK_UNIT_L2_QC', name: 'Khối Siêu âm, QC & MC · Lầu 2 (mock)', color: '#0369A1', match: () => true },
  ],
};

let wcSeq = 0;
let seatSeq = 0;
let workerSeq = 0;
let machineSeq = 0;
let bagSeq = 0;
let childSeq = 0;

export function extendDatasetWithActualFloors(ds: Dataset): void {
  if (ds.workcenters.some((w) => w.id.startsWith('wc-af-'))) return; // idempotent
  const mos = ds.manufacturingOrders.filter((m) => m.siteId === SITE_ID);
  (['G', 'L1', 'L2'] as ActualFloorKey[]).forEach((key) => buildFloor(ds, key, mos.length ? mos : ds.manufacturingOrders));
}

function buildFloor(ds: Dataset, key: ActualFloorKey, mos: ManufacturingOrder[]) {
  const floorId = ACTUAL_FLOOR_ID[key];
  const layout = ds.floorLayouts[floorId];
  const floor = ds.floors.find((f) => f.id === floorId);
  if (!layout || !floor) return;
  const before = { lines: ds.lines.length, wcs: ds.workcenters.length, seats: ds.seats.length, workers: ds.workers.length, machines: ds.machines.length };
  let parentBags = 0;
  let childBags = 0;

  // ---------------------------------------------------------------- anchors
  const anchors: Anchor[] = [];
  const outsideGroup = key === 'G' ? 'Khu phụ trợ tầng trệt' : key === 'L1' ? 'Khu ngoài Line · Lầu 1' : 'Khu phụ trợ · Lầu 2';
  for (const b of layout.benches) {
    if (b.wcId) continue; // existing LINE 1–2 mapping is preserved
    const group = b.lineLabel ?? outsideGroup;
    anchors.push({ kind: 'bench', ref: b, box: b, group, category: benchCategory(b.label), machine: false });
  }
  for (const e of layout.elements) {
    const isMachine = MACHINE_TYPES.has(e.type);
    if (!isMachine && !WORKPLACE_TYPES.has(e.type)) continue;
    const group = e.lineLabel ?? e.areaLabel ?? outsideGroup;
    let category = e.lineLabel ? (e.type === 'LASER_UNIT' ? 'LASER_PUK' : 'SUPPORT') : areaOperation(key, group);
    anchors.push({ kind: 'element', ref: e, box: e, group, category, machine: isMachine });
  }
  // Objects drawn inside a LINE frame but without a line tag (L1 equipment rooms) join that LINE.
  const lineAreaBoxes = layout.elements.filter((e) => e.type === 'LINE_AREA');
  for (const a of anchors) {
    if (/^LINE \d+/.test(a.group)) continue;
    const c = center(a.box);
    const la = lineAreaBoxes.find((l) => c.x >= l.x && c.x <= l.x + l.w && c.y >= l.y && c.y <= l.y + l.h);
    if (la?.label) {
      a.group = la.label;
      if (a.kind === 'element') a.category = (a.ref as PhysicalElement).type === 'LASER_UNIT' ? 'LASER_PUK' : 'SUPPORT';
    }
  }
  // Vertical lasers standing beside a Polish bench belong to that Polish WC.
  for (const a of anchors) {
    if (a.kind !== 'element' || (a.ref as PhysicalElement).type !== 'LASER_UNIT') continue;
    const near = anchors
      .filter((b) => b.kind === 'bench' && b.group === a.group)
      .sort((p, q) => boxGap(p.box, a.box) - boxGap(q.box, a.box))[0];
    if (near && boxGap(near.box, a.box) < 30) a.category = near.category;
  }

  // ------------------------------------------------------------------ WCs
  type WcDraft = { anchors: Anchor[]; group: string; category: string; seats: { x: number; y: number; machineAnchor?: Anchor }[] };
  const drafts: WcDraft[] = [];
  const groups = [...new Set(anchors.map((a) => a.group))];
  for (const g of groups) {
    const ga = anchors.filter((a) => a.group === g);
    const isLine = /^LINE \d+/.test(g);
    if (isLine || (g === outsideGroup && key === 'L1')) {
      // bench-family WCs, split into spatially separate clusters
      for (const cat of [...new Set(ga.map((a) => a.category))]) {
        const items = ga.filter((a) => a.category === cat);
        const comp: Anchor[][] = [];
        for (const it of items) {
          const hit = comp.filter((c) => c.some((o) => boxGap(o.box, it.box) <= 46));
          if (hit.length === 0) comp.push([it]);
          else {
            const merged = hit.flat().concat(it);
            hit.forEach((c) => comp.splice(comp.indexOf(c), 1));
            comp.push(merged);
          }
        }
        comp.forEach((c) => drafts.push({ anchors: c, group: g, category: cat, seats: [] }));
      }
    } else {
      // area WCs: row-major spatial chunks of ≤ 8 anchors
      const sorted = [...ga].sort((p, q) => {
        const rp = Math.floor(center(p.box).y / 220), rq = Math.floor(center(q.box).y / 220);
        return rp - rq || center(p.box).x - center(q.box).x;
      });
      for (let i = 0; i < sorted.length; i += 8) {
        drafts.push({ anchors: sorted.slice(i, i + 8), group: g, category: sorted[i].category, seats: [] });
      }
    }
  }
  if (drafts.length === 0) return;

  // ---------------------------------------------------------------- seats
  const slotEls = layout.elements.filter((e) => e.type === 'SEAT_SLOT');
  const anchorDraft = new Map<Anchor, WcDraft>();
  drafts.forEach((d) => d.anchors.forEach((a) => anchorDraft.set(a, d)));
  const anchorHasSeat = new Set<Anchor>();
  // Benches already mapped to existing WCs (LINE 1–2): extra operator positions drawn
  // next to them become additional Seats of that existing WC (existing Seats untouched).
  const existingBenches = layout.benches.filter((b) => b.wcId && !b.wcId.startsWith('wc-af-'));
  const extraForExisting = new Map<string, { x: number; y: number }[]>();
  for (const s of slotEls) {
    const c = center(s);
    const sameGroup = anchors.filter((a) => (s.lineLabel ? a.group === s.lineLabel : true));
    const pool = sameGroup.length ? sameGroup : anchors;
    const near = pool.reduce((best, a) => (distToBox(a.box, c.x, c.y) < distToBox(best.box, c.x, c.y) ? a : best), pool[0]);
    const nearExisting = existingBenches.reduce<PhysicalBench | undefined>(
      (best, b) => (!best || distToBox(b, c.x, c.y) < distToBox(best, c.x, c.y) ? b : best), undefined);
    const pt = { x: Math.round(c.x - NODE / 2), y: Math.round(c.y - NODE / 2) };
    if (nearExisting && (!near || distToBox(nearExisting, c.x, c.y) < distToBox(near.box, c.x, c.y))) {
      const list = extraForExisting.get(nearExisting.wcId) ?? [];
      list.push(pt);
      extraForExisting.set(nearExisting.wcId, list);
      continue;
    }
    anchorDraft.get(near)!.seats.push(pt);
    if (distToBox(near.box, c.x, c.y) < 60) anchorHasSeat.add(near);
  }
  for (const a of anchors) {
    if (!a.machine || anchorHasSeat.has(a)) continue;
    const c = center(a.box);
    anchorDraft.get(a)!.seats.push({ x: Math.round(c.x - NODE / 2), y: Math.round(c.y - NODE / 2), machineAnchor: a });
  }
  // a WC must have at least one Seat: workplaces without chairs get one at the bench
  for (const d of drafts) {
    if (d.seats.length === 0) {
      const c = center(d.anchors[0].box);
      d.seats.push({ x: Math.round(c.x - NODE / 2), y: Math.round(c.y - NODE / 2) });
    }
  }
  const zone = ds.physicalZones.find((z) => z.floorId === floorId);

  // ---------------------------------------------------------- units / lines
  const unitsById = new Map<string, ProductionUnit>();
  const unitOf = (group: string) => {
    const def = UNIT_DEFS[key].find((u) => u.match(group))!;
    let u = unitsById.get(def.id);
    if (!u) {
      u = {
        id: def.id, code: def.code, name: def.name, type: 'PRODUCTION', siteId: SITE_ID, configStatus: 'ACTIVE',
        color: def.color, managers: [`${LAST[unitsById.size + 3]} ${MID[unitsById.size + 5]} ${FIRST[unitsById.size + 7]}`],
        description: `Mock master data sinh từ mặt bằng ${floor.shortLabel} (demo, chưa xác minh với BA).`,
        canvasWidth: layout.canvasWidth, canvasHeight: layout.canvasHeight,
      };
      unitsById.set(def.id, u);
      ds.units.push(u);
    }
    return u;
  };
  const lineByGroup = new Map<string, ProductionLine>();
  const lineAreaEls = layout.elements.filter((e) => e.type === 'LINE_AREA');
  for (const g of groups.filter((x) => /^LINE \d+/.test(x)).sort((a, b) => parseInt(a.slice(5)) - parseInt(b.slice(5)))) {
    const n = parseInt(g.slice(5), 10);
    const unit = unitOf(g);
    const area = lineAreaEls.find((e) => e.label === g);
    const box = area ?? bbox(drafts.filter((d) => d.group === g).flatMap((d) => d.anchors.map((a) => a.box)));
    const line: ProductionLine = {
      id: `line-af-${key.toLowerCase()}-${n}`, code: `MOCK_${key}_LINE_${String(n).padStart(2, '0')}`, name: g, type: 'LINE',
      unitId: unit.id, siteId: SITE_ID, buildingId: BUILDING_ID, floorId, physicalZoneId: zone?.id, configStatus: 'ACTIVE',
      color: unit.color, orgUnits: [`Tổ ${g}`], managers: [`${LAST[n % LAST.length]} ${MID[(n * 3) % MID.length]} ${FIRST[(n * 5) % FIRST.length]}`],
      x: box.x, y: box.y, w: box.w, h: box.h,
    };
    ds.lines.push(line);
    lineByGroup.set(g, line);
    layout.lineFrames[line.id] = { x: box.x, y: box.y, w: box.w, h: box.h };
  }
  // line areas are now real Lines → drop the "chưa mapping" placeholders
  layout.elements = layout.elements.filter((e) => e.type !== 'LINE_AREA' && e.type !== 'SEAT_SLOT');

  // ------------------------------------------------------------ WCs + seats
  const catCount = new Map<string, number>();
  for (const d of drafts) {
    const line = lineByGroup.get(d.group);
    const unit = unitOf(d.group);
    const op = OPS[d.category] ?? OPS.SUPPORT;
    const scope = line ? `${key}_L${line.name.slice(5).padStart(2, '0')}` : `${key}_${slug(d.group)}`;
    const k = `${scope}_${d.category}`;
    catCount.set(k, (catCount.get(k) ?? 0) + 1);
    wcSeq++;
    const wcId = `wc-af-${wcSeq}`;
    const code = `WC_${scope}_${d.category}_${String(catCount.get(k)).padStart(2, '0')}`;
    const frame = bbox([...d.anchors.map((a) => a.box), ...d.seats.map((s) => ({ x: s.x, y: s.y, w: NODE, h: NODE }))]);
    const wcBox = { x: frame.x - 6, y: frame.y - 6, w: frame.w + 12, h: frame.h + 12 };
    const wc: Workcenter = {
      id: wcId, code, name: `${op.name.split(' · ')[0].replace(' (demo)', '')} · ${line ? line.name : d.group}${catCount.get(k)! > 1 ? ` #${catCount.get(k)}` : ''}`,
      parentType: line ? 'LINE' : 'UNIT', parentId: line ? line.id : unit.id, unitId: unit.id, siteId: SITE_ID,
      buildingId: BUILDING_ID, floorId, physicalZoneId: zone?.id, executionMode: op.mode, configStatus: 'ACTIVE',
      ...wcBox, columns: 2, operationName: op.name,
    };
    ds.workcenters.push(wc);
    layout.wcFrames[wcId] = { ...wcBox };
    for (const a of d.anchors) {
      if (a.kind === 'bench') (a.ref as PhysicalBench).wcId = wcId;
      else Object.assign(a.ref as PhysicalElement, { wcId, unmapped: undefined });
    }

    d.seats.sort((p, q) => p.y - q.y || p.x - q.x).forEach((pt, i) => {
      seatSeq++;
      const seat: Seat = {
        id: `seat-af-${seatSeq}`, code: `${code}_S${String(i + 1).padStart(2, '0')}`,
        name: pt.machineAnchor ? `${(pt.machineAnchor.ref as PhysicalElement).label ?? 'Máy'} · ${wc.name}` : `${wc.name} · Vị trí ${i + 1}`,
        description: `Seat mock sinh từ vị trí ${pt.machineAnchor ? 'máy' : 'ghế công nhân'} trên mặt bằng ${floor.shortLabel}.`,
        wcId, unitId: unit.id, siteId: SITE_ID, buildingId: BUILDING_ID, floorId, physicalZoneId: zone?.id,
        configStatus: 'ACTIVE', executionMode: op.mode, x: pt.x - wcBox.x, y: pt.y - wcBox.y, row: i, col: pt.x > wcBox.x + wcBox.w / 2 ? 1 : 0,
        workerId: null, machineId: null, overlayWorkerId: null, bags: [],
        audit: { createdAt: '2026-12-01 09:00', createdBy: 'mock.generator@sevago.vn', updatedAt: '2026-12-01 09:00', updatedBy: 'mock.generator@sevago.vn' },
      };
      if (pt.machineAnchor) (pt.machineAnchor.ref as PhysicalElement).seatId = seat.id;
      ds.seats.push(seat);

      // ------------------------------------------------------ runtime
      const actorName = () => { workerSeq++; const n = workerSeq + 37; return `${LAST[n % LAST.length]} ${MID[(n * 7) % MID.length]} ${FIRST[(n * 11) % FIRST.length]}`; };
      const newWorker = (status: Worker['status'], onSeat: boolean): Worker => {
        const name = actorName();
        const w: Worker = {
          id: `worker-af-${workerSeq}`, code: `SVG-${String(1000 + workerSeq).padStart(4, '0')}`, fullName: name,
          orgUnit: line ? `Tổ ${line.name} · ${unit.code}` : `Nhóm ${d.group}`,
          jobTitle: op.mode === 'HUMAN_MACHINE' ? 'Kỹ thuật viên vận hành máy' : 'Thợ kim hoàn chế tác',
          skillLevel: `Bậc ${randInt(2, 6)}/7`, status,
          idleSince: status === 'AVAILABLE' ? `0${randInt(7, 9)}:${String(randInt(10, 55)).padStart(2, '0')}` : undefined,
          idleMinutes: status === 'AVAILABLE' ? randInt(10, 140) : undefined,
          assignedSeatId: onSeat ? seat.id : null, assignedWcId: wcId, assignedLineId: line?.id ?? null,
          unitId: unit.id, siteId: SITE_ID, isAbsentToday: status === 'ABSENT', holdingBagCount: 0,
        };
        ds.workers.push(w);
        return w;
      };
      const r = rng();
      let actor: Worker | undefined;
      let machine: Machine | undefined;
      if (op.mode === 'HUMAN_MACHINE') {
        if (r < 0.88) {
          machineSeq++;
          const label = pt.machineAnchor ? (pt.machineAnchor.ref as PhysicalElement).label : undefined;
          const st = rng();
          machine = {
            id: `machine-af-${machineSeq}`, assetCode: `${op.prefix}-${key}${String(machineSeq).padStart(4, '0')}`,
            name: `${label && label !== 'Chưa xác định' ? label : op.machineGroup} #${machineSeq}`, machineGroup: op.machineGroup,
            mode: st < 0.3 ? 'AUTO' : st < 0.85 ? 'SEMI_AUTO' : 'MANUAL', assetStatus: 'OPERATIONAL',
            runtimeStatus: st < 0.62 ? 'RUNNING' : st < 0.78 ? 'SETUP' : 'AVAILABLE', hoursPerDay: Number((6 + rng() * 12).toFixed(1)),
            assignedSeatId: seat.id, eligibleWcIds: [wcId], unitId: unit.id, siteId: SITE_ID,
          };
          ds.machines.push(machine);
          seat.machineId = machine.id;
          if (rng() < 0.78) { actor = newWorker('WORKING', true); seat.overlayWorkerId = actor.id; }
        }
      } else if (r < 0.84) {
        actor = newWorker(rng() < 0.1 ? 'AVAILABLE' : 'WORKING', true);
        seat.workerId = actor.id;
      }

      // bags: 0 – many per occupied Seat
      if (!actor && !machine) return;
      const roll = rng();
      const count = roll < 0.14 ? 0 : roll < 0.56 ? 1 : roll < 0.95 ? randInt(2, 5) : randInt(9, 14);
      const uniform = rng() < 0.5; // half of multi-Bag Seats hold Bags in one status (clear colour)
      for (let b = 0; b < count; b++) {
        bagSeq++;
        const mo = mos[(bagSeq * 7) % mos.length];
        const firstStatus = seat.bags[0]?.status;
        let status = uniform && firstStatus && firstStatus !== 'ON' && firstStatus !== 'SETUP'
          ? firstStatus
          : STATUS_POOL[(bagSeq + i) % STATUS_POOL.length];
        if (op.mode === 'HUMAN_ONLY' && status === 'SETUP') status = 'ON';
        if (b > 0 && (status === 'ON' || status === 'SETUP')) status = uniform ? 'IN' : b % 2 ? 'IN' : 'PENDING'; // one active execution per Seat
        const targetQty = randInt(10, 70);
        const qty = status === 'OUT' || status === 'OFF' ? targetQty : status === 'IN' || status === 'PENDING' ? randInt(0, Math.floor(targetQty * 0.2)) : randInt(Math.floor(targetQty * 0.3), targetQty - 1);
        const who = actor ? `${actor.code} · ${actor.fullName}` : undefined;
        const bag: BagItem = {
          id: `bag-af-${bagSeq}`, code: `BAG-${key}-${String(bagSeq).padStart(5, '0')}`, moCode: mo.code, group: mo.productCategory,
          type: bagSeq % 17 === 0 ? 'REWORK' : bagSeq % 29 === 0 ? 'SAMPLE' : 'STANDARD', productName: mo.productName,
          quantity: qty, targetQty, status, onSetupSeconds: status === 'IN' ? 0 : randInt(120, 8400),
          pauseSeconds: status === 'PAUSE' ? randInt(60, 1500) : randInt(0, 180), pendingSeconds: status === 'PENDING' ? randInt(90, 2100) : 0,
          startedBy: status === 'IN' ? undefined : who, stoppedBy: status === 'OFF' || status === 'OUT' ? who : undefined,
          childBags: [], source: bagSeq % 17 === 0 ? 'Rework từ QC' : BAG_SOURCES[bagSeq % BAG_SOURCES.length],
        };
        if (bagSeq % 5 === 0) {
          const n = randInt(2, 3);
          for (let c = 0; c < n; c++) {
            childSeq++;
            const ct = Math.max(3, Math.floor(targetQty / n));
            const child: ChildBag = {
              id: `cbag-af-${childSeq}`, code: `${bag.code}-C${c + 1}`, moCode: bag.moCode, productName: `${bag.productName} (Kiện con #${c + 1})`,
              quantity: Math.min(ct, Math.floor(qty / n)), targetQty: ct, status: c === 0 ? status : STATUS_POOL[(childSeq + c) % 6],
              elapsedSeconds: randInt(60, 3000),
            };
            bag.childBags.push(child);
            childBags++;
          }
        }
        seat.bags.push(bag);
        parentBags++;
        if (actor && status !== 'OUT') actor.holdingBagCount++;
      }
    });
  }

  for (const [wcId, pts] of extraForExisting) {
    const wc = ds.workcenters.find((w) => w.id === wcId);
    if (!wc) continue;
    const own = ds.seats.filter((s) => s.wcId === wcId);
    const absOld = own.map((s) => ({ s, x: wc.x + s.x, y: wc.y + s.y }));
    const nb = bbox([{ x: wc.x, y: wc.y, w: wc.w, h: wc.h }, ...pts.map((p) => ({ x: p.x - 6, y: p.y - 6, w: NODE + 12, h: NODE + 12 }))]);
    Object.assign(wc, nb);
    absOld.forEach(({ s, x, y }) => { s.x = x - wc.x; s.y = y - wc.y; }); // absolute positions unchanged
    layout.wcFrames[wcId] = { ...layout.wcFrames[wcId], x: nb.x, y: nb.y, w: nb.w, h: nb.h };
    pts.sort((p, q) => p.y - q.y || p.x - q.x).forEach((pt, i) => {
      seatSeq++;
      ds.seats.push({
        id: `seat-af-${seatSeq}`, code: `${wc.code}_X${String(i + 1).padStart(2, '0')}`, name: `${wc.name} · Vị trí bổ sung ${i + 1}`,
        description: 'Seat bổ sung (mock) cho vị trí công nhân có trên PDF nhưng chưa có trong master data LINE 1–2.',
        wcId, unitId: wc.unitId, siteId: wc.siteId, buildingId: BUILDING_ID, floorId, physicalZoneId: wc.physicalZoneId,
        configStatus: 'ACTIVE', executionMode: wc.executionMode, x: pt.x - wc.x, y: pt.y - wc.y, row: own.length + i, col: 0,
        workerId: null, machineId: null, overlayWorkerId: null, bags: [],
        audit: { createdAt: '2026-12-01 09:00', createdBy: 'mock.generator@sevago.vn', updatedAt: '2026-12-01 09:00', updatedBy: 'mock.generator@sevago.vn' },
      });
    });
  }

  // spare resources per unit (available / absent workers, standby / maintenance machines)
  for (const unit of unitsById.values()) {
    const unitWcs = ds.workcenters.filter((w) => w.unitId === unit.id);
    const seatsInUnit = ds.seats.filter((s) => s.unitId === unit.id).length;
    for (let i = 0; i < Math.max(4, Math.round(seatsInUnit * 0.08)); i++) {
      const wc = unitWcs[i % unitWcs.length];
      workerSeq++;
      const n = workerSeq + 37;
      const absent = i % 4 === 3;
      ds.workers.push({
        id: `worker-af-${workerSeq}`, code: `SVG-${String(1000 + workerSeq).padStart(4, '0')}`,
        fullName: `${LAST[n % LAST.length]} ${MID[(n * 7) % MID.length]} ${FIRST[(n * 11) % FIRST.length]}`,
        orgUnit: `Nhân sự dự bị · ${unit.code}`, jobTitle: absent ? 'Thợ kim hoàn (nghỉ phép)' : 'Thợ kim hoàn dự bị',
        skillLevel: `Bậc ${randInt(1, 5)}/7`, status: absent ? 'ABSENT' : 'AVAILABLE',
        idleSince: absent ? undefined : `0${randInt(7, 9)}:${String(randInt(5, 55)).padStart(2, '0')}`, idleMinutes: absent ? undefined : randInt(15, 200),
        assignedSeatId: null, assignedWcId: wc?.id ?? null, assignedLineId: wc?.parentType === 'LINE' ? wc.parentId : null,
        unitId: unit.id, siteId: SITE_ID, isAbsentToday: absent, holdingBagCount: 0,
      });
    }
    const hmWcs = unitWcs.filter((w) => w.executionMode === 'HUMAN_MACHINE');
    for (let i = 0; i < Math.min(6, hmWcs.length); i++) {
      const wc = hmWcs[(i * 3) % hmWcs.length];
      const op = Object.values(OPS).find((o) => o.name === wc.operationName) ?? OPS.SUPPORT;
      machineSeq++;
      const maint = i % 3 === 2;
      ds.machines.push({
        id: `machine-af-${machineSeq}`, assetCode: `${op.prefix}-${key}${String(machineSeq).padStart(4, '0')}`,
        name: `${op.machineGroup} dự phòng #${machineSeq}`, machineGroup: op.machineGroup, mode: 'SEMI_AUTO',
        assetStatus: maint ? 'MAINTENANCE_DUE' : 'STANDBY', runtimeStatus: maint ? 'MAINTENANCE' : 'AVAILABLE',
        hoursPerDay: maint ? 1 : 0, idleMinutes: maint ? undefined : randInt(30, 240), assignedSeatId: null,
        eligibleWcIds: [wc.id], unitId: unit.id, siteId: SITE_ID,
      });
    }
  }

  floor.unitIds = [...new Set([...floor.unitIds, ...unitsById.keys()])];
  if (zone) {
    zone.lineIds = [...zone.lineIds, ...[...lineByGroup.values()].map((l) => l.id)];
    zone.wcIds = [...zone.wcIds, ...ds.workcenters.slice(before.wcs).map((w) => w.id)];
  }
  ACTUAL_FLOOR_SUMMARY.push({
    floorKey: key, units: unitsById.size, lines: ds.lines.length - before.lines, workcenters: ds.workcenters.length - before.wcs,
    seats: ds.seats.length - before.seats, workers: ds.workers.length - before.workers, machines: ds.machines.length - before.machines,
    parentBags, childBags,
  });
}

function slug(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'D').replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_|_$/g, '').toUpperCase().slice(0, 14);
}
