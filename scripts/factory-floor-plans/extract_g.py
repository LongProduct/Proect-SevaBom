"""Tầng trệt (layout_tang_tret.pdf) → floor spec JSON.

No text layer and no Line structure: every equipment outline is detected from
the vector rectangles (outer border of double-stroked symbols), chairs from
the 0.72 pt pen strokes. Area names were read from the drawing. Equipment
whose own symbol text is unreadable stays a Generic Machine; inside clearly
named process areas (Khu lò nung / xịt / đúc / khuấy / cắt ru) the matching
library component is used and flagged ``inferredFromArea``.

Usage: python extract_g.py <layout_tang_tret.pdf> <out.json>
"""
import json
import sys
from collections import Counter, defaultdict

from fp_common import Xf, distinct, page_and_matrix

PDF, OUT = sys.argv[1], sys.argv[2]
page, M = page_and_matrix(PDF)
drawings = page.get_drawings()

BUILD = (141.1, 63.9, 493.6, 799.3)
# 26890 + 6000 mm bottom dimension chain spans 141.9 → 493.6 pt → 93.5 mm/pt
xf = Xf(32890 / (493.6 - 141.9), (BUILD[0], BUILD[1]))
objs = []
seq = Counter()


def add(kind, typ, b, label=None, **extra):
    seq[typ] += 1
    o = dict(id=f"g-{typ.lower().replace('_', '-')}-{seq[typ]:03d}", kind=kind, type=typ, label=label,
             **xf.box(*b), pt=[round(v, 2) for v in b])
    o.update(extra)
    objs.append(o)
    return o


def inside(a, b, t=0.6):
    return a[0] >= b[0] - t and a[1] >= b[1] - t and a[2] <= b[2] + t and a[3] <= b[3] + t


def size(b):
    return b[2] - b[0], b[3] - b[1]


# ---------------------------------------------------------------- areas
AREAS = [  # (name, box, element type, equipment type used inside)
    ("Xưởng HTJ", (141.1, 63.9, 385.6, 511.0), "AREA", None),
    ("Phòng xử", (143.3, 538.0, 208.4, 698.6), "ROOM", None),
    ("Phòng MC", (208.4, 538.0, 243.0, 698.6), "ROOM", None),
    ("Khu xịt", (300.3, 538.0, 387.6, 639.0), "ROOM", "SPRAY_STATION"),
    ("Khu đúc", (279.6, 639.0, 398.6, 697.2), "ROOM", "CASTING_MACHINE"),
    ("Khu lò nung", (254.0, 698.6, 399.5, 751.2), "ROOM", "FURNACE"),
    ("Khu vực nhiệt thu hồi", (142.5, 698.6, 428.5, 798.3), "AREA", None),
    ("Khu khuấy 49m²", (428.5, 622.5, 493.6, 709.7), "ROOM", "MIXING_UNIT"),
    ("Khu cắt ru", (428.5, 736.0, 493.6, 798.3), "ROOM", "CUTTING_STATION"),
]
area_objs = {}
for name, b, typ, _ in AREAS:
    area_objs[name] = add("element", typ, b, name)
# unnamed rooms read from the drawing (dimension-only)
add("element", "ROOM", (243.8, 538.8, 280.4, 622.5), "Phòng 7620 (chưa ghi tên)")
add("element", "ROOM", (243.8, 639.0, 279.6, 680.6), "Phòng 3660 (chưa ghi tên)")
add("element", "ROOM", (428.5, 709.7, 493.6, 736.0), "Phòng làm việc (chưa ghi tên)")
add("element", "ROOM", (295.6, 65.6, 383.9, 97.0), "Phòng máy siêu âm")
add("element", "RESTROOM", (431.5, 466.5, 472.8, 497.5), "WC nữ")
add("element", "RESTROOM", (431.5, 497.5, 472.8, 528.2), "WC nam")

for b in [  # walls: HTJ shell + partitions, lower block shell, east corridor block
    (141.1, 63.9, 385.6, 65.6), (141.1, 63.9, 142.8, 511.0), (383.9, 63.9, 385.6, 511.0),
    (141.1, 509.3, 385.6, 511.0), (143.3, 217.3, 295.6, 219.5), (294.5, 66.0, 296.7, 218.4),
    (237.7, 218.4, 239.9, 313.5), (143.3, 312.4, 238.8, 314.6), (300.0, 96.0, 378.7, 98.0),
    (141.1, 537.0, 398.6, 538.8), (141.1, 537.0, 142.5, 799.3), (141.1, 797.6, 493.6, 799.3),
    (492.0, 622.5, 493.6, 799.3), (403.5, 449.8, 405.5, 605.5), (403.5, 604.5, 472.8, 606.5),
    (471.8, 400.0, 473.8, 605.5), (386.0, 169.0, 472.6, 171.0)]:
    add("element", "WALL", b)

# ------------------------------------------------------------- rectangles
rects = set()
for d in drawings:
    its = d["items"]
    ks = "".join(i[0] for i in its)
    if ks == "qu":
        q = its[0][1]
        pts = [q.ul, q.ur, q.ll, q.lr]
    elif ks in ("llll", "lllll") or (ks == "lll" and d.get("closePath")):
        pts = [i[1] for i in its] + [its[-1][2]]
    else:
        continue
    xs = distinct([p.x for p in pts], 0.15)
    ys = distinct([p.y for p in pts], 0.15)
    if len(xs) == 2 and len(ys) == 2:
        b = (round(xs[0], 1), round(ys[0], 1), round(xs[1], 1), round(ys[1], 1))
        if 3 <= size(b)[0] <= 130 and 3 <= size(b)[1] <= 130 and inside(b, BUILD, 0):
            rects.add(b)
rects = sorted(rects, key=lambda b: -(size(b)[0] * size(b)[1]))
room_boxes = [o["pt"] for o in objs if o["type"] in ("ROOM", "RESTROOM")]
top = []
for b in rects:
    # skip room/area outlines themselves and anything nested inside an equipment outline
    if any(abs(b[0] - r[0]) < 2 and abs(b[1] - r[1]) < 2 and abs(b[2] - r[2]) < 2 and abs(b[3] - r[3]) < 2 for r in room_boxes):
        continue
    if size(b)[0] * size(b)[1] > 1500:
        continue
    if any(inside(b, t, 0.3) for t in top):
        continue
    top.append(b)

# ---------------------------------------------------------------- chairs
pieces = []
for d in drawings:
    if abs((d.get("width") or 0) - 0.72) > 0.01:
        continue
    r = d["rect"]
    if r.width <= 3.6 and r.height <= 5.2:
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
                    if r[0] - .4 <= q[2] and q[0] - .4 <= r[2] and r[1] - .4 <= q[3] and q[1] - .4 <= r[3]:
                        parent[find(i)] = find(j)
cl = defaultdict(list)
for i in range(len(pieces)):
    cl[find(i)].append(pieces[i])
chairs = []
for ps in cl.values():
    x0, y0 = min(p[0] for p in ps), min(p[1] for p in ps)
    x1, y1 = max(p[2] for p in ps), max(p[3] for p in ps)
    w, h = x1 - x0, y1 - y0
    if 5 <= len(ps) <= 70 and 1.5 <= min(w, h) and max(w, h) <= 7.5 and max(w, h) >= 4.0:
        chairs.append(((x0 + x1) / 2, (y0 + y1) / 2))


def area_of(b):
    cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
    best = None
    for name, ab, typ, eq in AREAS:
        if ab[0] <= cx <= ab[2] and ab[1] <= cy <= ab[3]:
            if best is None or (ab[2] - ab[0]) * (ab[3] - ab[1]) < (best[1][2] - best[1][0]) * (best[1][3] - best[1][1]):
                best = (name, ab, typ, eq)
    return best


def chair_near(b, d=3.5):
    return any(b[0] - d <= x <= b[2] + d and b[1] - d <= y <= b[3] + d for x, y in chairs)




def is_ultrasonic(b):
    # four labelled "máy siêu âm" units along the north wall of the HTJ annex room
    return 295 <= b[0] <= 350 and b[1] < 70 and 10 <= size(b)[0] <= 14.5 and 5 <= size(b)[1] <= 9
for b in top:
    w, h = size(b)
    a = area_of(b)
    aname = a[0] if a else None
    if is_ultrasonic(b):
        add("element", "ULTRASONIC_UNIT", b, "Máy siêu âm", area=aname)
        continue
    thin = min(w, h) <= 8.5 and max(w, h) >= 1.8 * min(w, h)
    if thin and chair_near(b):
        typ = "CUTTING_STATION" if aname == "Khu cắt ru" else "SINGLE_BENCH"
        add("element", typ, b, "Bàn cắt ru" if typ == "CUTTING_STATION" else "Bàn thao tác", area=aname,
            inferredFromArea=typ == "CUTTING_STATION")
        continue
    eq = a[3] if a else None
    if eq and not (eq == "SPRAY_STATION" and w * h < 300):
        add("element", eq, b, None, area=aname, inferredFromArea=True, unmapped=True)
    else:
        add("element", "GENERIC_MACHINE", b, "Chưa xác định", area=aname, unmapped=True)

for x, y in chairs:
    a = area_of((x, y, x, y))
    add("seat", "SEAT_SLOT", (x - 2.4, y - 2.4, x + 2.4, y + 2.4), None, cx=xf.x(x), cy=xf.y(y), area=a[0] if a else None)

W = xf.x(BUILD[2]) + 60
H = xf.y(BUILD[3]) + 60
spec = dict(floorKey="G", source="layout_tang_tret.pdf (Mặt bằng Tầng trệt)", mmPerPt=32890 / (493.6 - 141.9),
            canvasWidth=W, canvasHeight=H,
            reference=dict(clip=[BUILD[0] - 3, BUILD[1] - 3, BUILD[2] + 3, BUILD[3] + 3],
                           **xf.box(BUILD[0] - 3, BUILD[1] - 3, BUILD[2] + 3, BUILD[3] + 3)),
            objects=objs)
json.dump(spec, open(OUT, "w"), ensure_ascii=False, indent=1)
print("objects", len(objs), Counter(o["type"] for o in objs))
print("seats by area", Counter(o.get("area") for o in objs if o["kind"] == "seat"))
