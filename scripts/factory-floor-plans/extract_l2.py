"""Lầu 2 (layout_lau_2_1.pdf, Rev05) → floor spec JSON.

The PDF has no text layer (all lettering is outlined), so objects are found
from vector geometry: rectangles by size family, chairs by clustering the
0.72 pt pen strokes, Amano by their concentric filled-circle symbol. Room
names / line brackets were read from the drawing and are listed explicitly.

Usage: python extract_l2.py <layout_lau_2_1.pdf> <out.json>
"""
import json
import sys
from collections import Counter, defaultdict

from fp_common import Xf, cluster_points, distinct, page_and_matrix, union_touching

PDF, OUT = sys.argv[1], sys.argv[2]
page, M = page_and_matrix(PDF)
drawings = page.get_drawings()

BUILD = (68.7, 115.2, 703.6, 379.6)
# Pillar grid is 7500 mm = 74.45 pt (x 162.7 → 237.2) → 100.74 mm/pt
xf = Xf(7500 / 74.45, (BUILD[0], BUILD[1]))
objs = []
seq = Counter()


def add(kind, typ, b, label=None, **extra):
    seq[typ] += 1
    o = dict(id=extra.pop("id", None) or f"l2-{typ.lower().replace('_', '-')}-{seq[typ]:03d}", kind=kind, type=typ,
             label=label, **xf.box(*b), pt=[round(v, 2) for v in b])
    o.update(extra)
    objs.append(o)
    return o


def inside(a, b, t=0.6):
    return a[0] >= b[0] - t and a[1] >= b[1] - t and a[2] <= b[2] + t and a[3] <= b[3] + t


# ------------------------------------------------------------ rectangles
rects = set()
for d in drawings:
    its = d["items"]
    ks = "".join(i[0] for i in its)
    pts = []
    if ks == "qu":
        q = its[0][1]
        pts = [q.ul, q.ur, q.ll, q.lr]
    elif ks in ("llll", "lllll") or (ks == "lll" and d.get("closePath")):
        pts = [i[1] for i in its] + [its[-1][2]]
    else:
        continue
    pts = [p * M for p in pts]
    xs = distinct([p.x for p in pts], 0.15)
    ys = distinct([p.y for p in pts], 0.15)
    if len(xs) == 2 and len(ys) == 2:
        rects.add((round(xs[0], 1), round(ys[0], 1), round(xs[1], 1), round(ys[1], 1)))
rects = sorted(rects)


def size(b):
    return b[2] - b[0], b[3] - b[1]


# ------------------------------------------------------------- rooms (manual)
ROOMS = [
    ("P.SIÊU ÂM 3", (98.2, 230.7, 162.6, 265.6)),
    ("Phòng QC", (258.7, 230.7, 339.5, 265.6)),
    ("KHO", (348.2, 230.7, 388.6, 265.6)),
    ("Phòng MC", (419.1, 230.7, 521.8, 265.6)),
    ("Phòng Xi", (522.9, 136.8, 664.9, 203.5)),
    ("P.HOÀN THIỆN", (540.4, 203.5, 664.9, 265.6)),
    ("P.Đóng gói", (566.6, 286.2, 627.6, 358.2)),
    ("P.CST", (686.5, 136.8, 702.6, 359.3)),
    ("P.SIÊU ÂM 4", (327.5, 150.0, 385.3, 215.5)),
    ("P.SIÊU ÂM 2", (190.9, 293.8, 228.0, 359.3)),
    ("P.SIÊU ÂM 1", (430.0, 293.8, 466.2, 358.2)),
]
rooms = {}
for name, b in ROOMS:
    rooms[name] = add("element", "ROOM", b, name)
add("element", "AREA", (389.6, 230.7, 410.4, 265.6), "Khu pha cafe")
# Phòng QC / Phòng MC: hatched single-sided benches along both long walls,
# plus the "khung kệ" rack row in the middle of Phòng MC.
for (x0, x1, n, typ, lab) in [(259.5, 338.5, 3, "QC_WORKBENCH", "Bàn QC"), (419.8, 506.5, 4, "SINGLE_BENCH", "Bàn MC")]:
    step = (x1 - x0) / n
    for i in range(n):
        add("element", typ, (x0 + i * step, 231.6, x0 + (i + 1) * step, 236.7), lab, room=lab)
        add("element", typ, (x0 + i * step, 258.4, x0 + (i + 1) * step, 263.6), lab, room=lab, rotation=180)
for i in range(4):
    add("element", "RACK", (421.5 + i * 21.2, 246.4, 421.5 + (i + 1) * 21.2 - 0.6, 249.9), "Khung kệ")
add("element", "STAIRS", (162.6, 230.7, 241.1, 265.6), "Cầu thang")
add("element", "STAIRS", (540.4, 230.7, 598.2, 265.6), "Cầu thang")

# walls (outer shell + corridor walls; room walls are drawn by the ROOM objects)
for b in [(68.7, 115.2, 703.6, 116.2), (68.7, 115.2, 69.7, 379.6), (68.7, 378.6, 703.6, 379.6),
          (702.6, 115.2, 703.6, 379.6), (89.6, 135.1, 702.6, 136.8), (89.6, 359.3, 702.6, 361.5),
          (88.8, 136.0, 91.2, 361.0), (683.5, 136.8, 685.0, 359.3)]:
    add("element", "WALL", b)

# toilets / restrooms / hand basins in the north strip and west strip
for b in [(120.2, 116.2, 163.9, 124.8), (284.7, 116.2, 346.5, 124.9), (489.2, 116.2, 591.0, 124.8),
          (689.7, 116.2, 702.6, 124.8), (69.7, 134.7, 77.5, 178.4)]:
    add("element", "RESTROOM", b, "Khu vệ sinh")
for b in rects:
    w, h = size(b)
    if 15 <= w <= 17 and 4.5 <= h <= 5.5 and b[1] < 118:
        add("element", "SINK", b, "Bồn rửa tay")
add("element", "SINK", (350.0, 116.2, 383.0, 121.2), "Bồn rửa tay")

# pillars on the 7500 mm grid
PILLAR_ROWS = (136.9, 212.7, 284.0, 359.8)
pill = [b for b in rects if 3.5 <= size(b)[0] <= 5.5 and 3.5 <= size(b)[1] <= 5.5
        and any(abs((b[1] + b[3]) / 2 - y) < 1.5 for y in PILLAR_ROWS)]
for cx, cy in cluster_points([((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) for b in pill], 1.5):
    add("element", "PILLAR", (cx - 2.3, cy - 2.3, cx + 2.3, cy + 2.3))

# ------------------------------------------------------------- bench cells
cells = [b for b in rects if 3 <= size(b)[0] <= 7.5 and 12 <= size(b)[1] <= 23
         and not any(inside(b, r["pt"]) for r in rooms.values())]
groups = []
for g in union_touching(cells, 0.6):
    bs = [cells[i] for i in g]
    box = (min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs))
    groups.append((box, len(distinct([b[1] for b in bs])), len(distinct([b[0] for b in bs]))))

# Bench labels read from the drawing, keyed by the bench's left x (pt).
BENCH_LABEL = {
    # north row
    114.6: "PUK", 146.0: "FILLING", 176.1: "SETTING", 205.6: "POLISH", 216.6: "POLISH", 241.3: "SETTING",
    269.4: "FILLING", 300.9: "PUK", 396.7: "POLISH", 421.4: "SETTING", 449.6: "FILLING", 481.2: "PUK",
    # south row
    99.0: "PUK", 128.5: "FILLING", 158.0: "SETTING", 185.5: "POLISH", 228.0: "POLISH", 250.8: "SETTING",
    278.2: "FILLING", 307.8: "PUK", 337.9: "PUK", 367.4: "FILLING", 396.8: "SETTING", 424.4: "POLISH",
    466.5: "POLISH", 489.3: "SETTING", 516.8: "FILLING", 546.3: "PUK",
}
# LINE brackets (dimension chains above/below the plan) → x ranges, adjusted to
# the mirrored module boundaries (each P.SIÊU ÂM room sits between two lines).
LINES = [("LINE 8", 89.6, 214.0, "N"), ("LINE 9", 214.0, 322.0, "N"), ("LINE 10", 388.0, 522.0, "N"),
         ("LINE 11", 89.6, 191.0, "S"), ("LINE 12", 228.0, 334.0, "S"), ("LINE 13", 334.0, 430.0, "S"),
         ("LINE 14", 466.0, 566.0, "S")]


def line_of(x, y):
    band = "N" if y < 225 else "S"
    for name, x0, x1, bd in LINES:
        if bd == band and x0 <= x < x1:
            return name
    return None


bench_objs = []
puk = []
for box, rows, cols in groups:
    lab = BENCH_LABEL.get(round(box[0], 1))
    if not lab:
        continue
    ln = line_of((box[0] + box[2]) / 2, (box[1] + box[3]) / 2)
    o = add("bench", "BENCH", box, lab.title() if lab != "PUK" else "PUK", rows=rows, cols=cols, line=ln)
    bench_objs.append(o)
    if lab == "PUK":
        puk.append(o)

# Bàn MM / Tổ trưởng: rectangles that cap each PUK bench at the top / bottom.
used = set()
for p in puk:
    x0, y0, x1, y1 = p["pt"]
    north = y0 < 225
    for b in rects:
        if b in used or abs(b[0] - x0) > 2.5 or abs(b[2] - x1) > 2.5 or not (3.5 <= size(b)[1] <= 8):
            continue
        if abs(b[3] - y0) < 0.8:      # touching top edge
            used.add(b)
            if north:
                add("bench", "BENCH", b, "MM", rows=1, cols=1, line=p["line"])
            else:
                add("element", "SUPERVISOR_DESK", b, "Tổ trưởng", line=p["line"])
        elif abs(b[1] - y1) < 0.8:    # touching bottom edge
            used.add(b)
            if north:
                add("element", "SUPERVISOR_DESK", b, "Tổ trưởng", line=p["line"])
            else:
                add("bench", "BENCH", b, "MM", rows=1, cols=1, line=p["line"])

# Laser units: end-cap rectangles (2.4 × 5.4 pt); body runs from the cap
# towards the operator chair (≈ 14.4 pt).
caps = [b for b in rects if 2 <= size(b)[0] <= 2.8 and 5 <= size(b)[1] <= 5.8]
LASER_BODY = 14.4
cap_x = defaultdict(list)
for b in caps:
    cap_x[round(b[0])].append(b)
DIRECTION = {111: +1, 315: -1, 495: -1, 95: +1, 321: -1, 560: -1}
for x, bs in cap_x.items():
    d = DIRECTION.get(x, +1)
    for b in bs:
        box = (b[0], b[1], b[2] + LASER_BODY, b[3]) if d > 0 else (b[0] - LASER_BODY, b[1], b[2], b[3])
        add("element", "LASER_UNIT", box, "Laser", line=line_of(b[0], b[1]))
# LINE 13 lasers (cap drawn differently) and the vertical lasers beside POLISH
for y in (330.2, 337.5, 345.0, 352.3):
    add("element", "LASER_UNIT", (335.6, y, 350.4, y + 5.4), "Laser", line="LINE 13")
for (x0, y0, x1, y1) in [(202.8, 138.0, 206.9, 152.9), (218.4, 138.0, 222.6, 152.9), (400.5, 139.0, 403.8, 151.0),
                         (183.3, 339.6, 188.7, 356.0), (231.0, 339.6, 236.7, 356.0), (421.0, 339.6, 426.7, 356.0),
                         (469.5, 339.6, 475.0, 356.0)]:
    add("element", "LASER_UNIT", (x0, y0, x1, y1), "Laser", line=line_of(x0, y0))

# Sorting tables (Bàn lựa hàng) beside each P.SIÊU ÂM room
for b in rects:
    w, h = size(b)
    if 17 <= w <= 18.5 and 5 <= h <= 6 and b[1] > 140:
        add("element", "SORTING_TABLE", b, "Bàn lựa hàng")

# Amano: concentric circle stack (Ø≈4.7 pt) inside a 13 × 8 pt box
am = []
for d in drawings:
    r = d["rect"] * M
    if "".join(i[0] for i in d["items"]) == "cccc" and 4.5 <= r.width <= 4.9 and abs(r.width - r.height) < 0.2:
        am.append(((r.x0 + r.x1) / 2, (r.y0 + r.y1) / 2))
for cx, cy in cluster_points(am, 1.0):
    if cy < 140 or cy > 355:
        add("element", "AMANO", (cx - 6.5, cy - 4.0, cx + 6.5, cy + 4.0), "Amano")

# Equipment with readable labels
add("element", "POLISHING_MACHINE", (362.6, 161.5, 369.9, 177.8), "Máy đánh bóng điện hóa 3 ngăn")
add("element", "GENERIC_MACHINE", (70.8, 247.2, 86.4, 262.8), "Chiller 15kW")
add("element", "STORAGE_TANK", (69.2, 293.4, 73.4, 297.6), "Tank")
add("element", "STORAGE_TANK", (69.2, 298.2, 73.4, 302.4), "RO Tank")

# Unlabelled equipment inside the ultrasonic rooms → Generic Machine (unmapped)
taken = [o["pt"] for o in objs if o["type"] not in ("ROOM", "WALL", "AREA", "STAIRS")]
for name in ("P.SIÊU ÂM 1", "P.SIÊU ÂM 2", "P.SIÊU ÂM 3", "P.SIÊU ÂM 4"):
    rb = rooms[name]["pt"]
    cand = [b for b in rects if inside(b, rb, 0) and 3 <= size(b)[0] <= 20 and 3 <= size(b)[1] <= 20
            and not any(inside(b, t, 0.3) or inside(t, b, 0.3) for t in taken)]
    keep = [b for b in cand if not any(c != b and inside(b, c, 0.2) for c in cand)]
    for b in keep:
        add("element", "GENERIC_MACHINE", b, "Chưa xác định", room=name, unmapped=True)
for (x0, y0) in [(69.6, 183.6), (69.6, 188.4), (69.6, 193.2), (69.6, 198.0)]:
    add("element", "GENERIC_MACHINE", (x0, y0, x0 + 4.6, y0 + 4.6), "Chưa xác định", unmapped=True)

# Doors / sliding doors / aisle markers
for (b, lab) in [((164.7, 126.0, 174.6, 135.8), "Cửa"), ((284.9, 126.0, 296.9, 136.0), "Cửa"),
                 ((375.5, 126.0, 384.2, 136.0), "Cửa"), ((112.4, 361.5, 123.3, 371.0), "Cửa"),
                 ((301.0, 361.5, 311.0, 371.0), "Cửa"), ((358.0, 361.5, 367.8, 371.0), "Cửa"),
                 ((561.0, 361.5, 571.0, 371.0), "Cửa")]:
    add("element", "DOOR", b, lab)
for b in [(93.8, 134.6, 104.7, 137.2), (670.0, 134.6, 682.0, 137.2), (656.0, 358.8, 673.6, 361.6),
          (359.0, 148.8, 369.0, 151.2), (345.0, 214.3, 368.0, 216.7)]:
    add("element", "DOOR", b, "Cửa lùa", sliding=True)
for (cx, cy, ln, rot) in [(204.0, 272.2, 26, 90), (92.7, 248.0, 13, 0), (409.0, 237.5, 11, 0),
                          (453.0, 271.0, 13, 90), (635.0, 270.5, 10, 90), (99.0, 145.0, 10, 0),
                          (676.0, 144.0, 10, 0), (665.0, 352.0, 10, 180)]:
    add("element", "DIRECTIONAL_AISLE", (cx - 3, cy - ln / 2, cx + 3, cy + ln / 2), "Lối đi", rotation=rot)

# ------------------------------------------------------------- chairs → seats
pieces = []
for d in drawings:
    if abs((d.get("width") or 0) - 0.72) > 0.01:
        continue
    r = d["rect"] * M
    if r.width <= 3.6 and r.height <= 3.6:
        pieces.append((r.x0, r.y0, r.x1, r.y1))
grid = defaultdict(list)
for i, r in enumerate(pieces):
    grid[(int(r[0] // 4), int(r[1] // 4))].append(i)
parent = list(range(len(pieces)))


def find(i):
    while parent[i] != i:
        parent[i] = parent[parent[i]]
        i = parent[i]
    return i


for i, r in enumerate(pieces):
    gx, gy = int(r[0] // 4), int(r[1] // 4)
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for j in grid[(gx + dx, gy + dy)]:
                if j > i:
                    q = pieces[j]
                    if r[0] - .35 <= q[2] and q[0] - .35 <= r[2] and r[1] - .35 <= q[3] and q[1] - .35 <= r[3]:
                        parent[find(i)] = find(j)
cl = defaultdict(list)
for i in range(len(pieces)):
    cl[find(i)].append(pieces[i])
restrooms = [o["pt"] for o in objs if o["type"] == "RESTROOM"]
anchors = [o for o in objs if o["kind"] == "bench" or o["type"] in ("LASER_UNIT", "SUPERVISOR_DESK", "SORTING_TABLE")]


def dist_to(b, x, y):
    dx = max(b[0] - x, 0, x - b[2])
    dy = max(b[1] - y, 0, y - b[3])
    return (dx * dx + dy * dy) ** 0.5


for ps in cl.values():
    x0, y0 = min(p[0] for p in ps), min(p[1] for p in ps)
    x1, y1 = max(p[2] for p in ps), max(p[3] for p in ps)
    if len(ps) < 15 or not (4.0 <= x1 - x0 <= 7.2 and 4.0 <= y1 - y0 <= 7.2):
        continue
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    if any(inside((cx, cy, cx, cy), r, 0.5) for r in restrooms) or cx < 78:
        continue
    near = min(anchors, key=lambda o: dist_to(o["pt"], cx, cy))
    add("seat", "SEAT_SLOT", (cx - 2.4, cy - 2.4, cx + 2.4, cy + 2.4), None, cx=xf.x(cx), cy=xf.y(cy),
        line=near.get("line") if dist_to(near["pt"], cx, cy) < 9 else None, near=near["id"])

# line areas = content bbox of each LINE
for name, *_ in LINES:
    mem = [o["pt"] for o in objs if o.get("line") == name]
    if mem:
        b = (min(m[0] for m in mem) - 1.5, min(m[1] for m in mem) - 1.5, max(m[2] for m in mem) + 1.5,
             max(m[3] for m in mem) + 1.5)
        add("lineArea", "LINE_AREA", b, name)

W = xf.x(BUILD[2]) + 60
H = xf.y(BUILD[3]) + 60
spec = dict(floorKey="L2", source="layout_lau_2_1.pdf (LAYOUT MẶT BẰNG BỐ TRÍ KHU SẢN XUẤT LẦU 2 – Rev05)",
            mmPerPt=7500 / 74.45, canvasWidth=W, canvasHeight=H,
            reference=dict(clip=[BUILD[0] - 3, BUILD[1] - 3, BUILD[2] + 3, BUILD[3] + 3],
                           **xf.box(BUILD[0] - 3, BUILD[1] - 3, BUILD[2] + 3, BUILD[3] + 3)),
            objects=objs)
json.dump(spec, open(OUT, "w"), ensure_ascii=False, indent=1)
print("objects", len(objs), Counter(o["type"] for o in objs))
print("seats per line", Counter(o.get("line") for o in objs if o["kind"] == "seat"))
