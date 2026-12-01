"""Lầu 1 (layout_lau_1.pdf, "Option chính thức") → floor spec JSON.

The PDF keeps real text, so bench cells, rooms and equipment are located by
ray-casting from each label to the enclosing vector lines. Worker icons are
raster images placed on the PDF; their centres become Seat slots.

Usage: python extract_l1.py <layout_lau_1.pdf> <out.json>
"""
import json
import re
import sys

from fp_common import SegIndex, Xf, cluster_points, collect_segments, distinct, page_and_matrix, text_lines, union_touching

PDF, OUT = sys.argv[1], sys.argv[2]
page, M = page_and_matrix(PDF)
segs = collect_segments(page, M)
idx = SegIndex(segs)
labels = text_lines(page)

# Column grid is 7500 mm = 88.0 pt  →  85.23 mm/pt.
BUILD = (71.6, 116.0, 790.2, 418.7)  # outer wall (thick polyline)
xf = Xf(7500 / 88.0, (BUILD[0], BUILD[1]))
objs = []
seq = {}


def oid(prefix):
    seq[prefix] = seq.get(prefix, 0) + 1
    return f"l1-{prefix}-{seq[prefix]:03d}"


def add(kind, typ, box_pt, label=None, **extra):
    o = dict(id=extra.pop("id", None) or oid(typ.lower().replace("_", "-")), kind=kind, type=typ, label=label,
             **xf.box(*box_pt), pt=[round(v, 2) for v in box_pt])
    o.update(extra)
    objs.append(o)
    return o


# ---------------------------------------------------------------- bench cells
CELL_LABELS = {"Setting", "Filling", "Fil", "Polish", "Laser", "PUK", "MM", "STAMP"}
cells = []  # (box, label)
for t in labels:
    words = t["text"].split()
    if t["text"] in ("LaserLaser", "Laser Laser"):
        # two side-by-side Laser cells described by one text run
        b1 = idx.enclosing(t["x0"] + 2, t["cy"], 20)
        b2 = idx.enclosing(t["x1"] - 2, t["cy"], 20)
        for b in (b1, b2):
            if b:
                cells.append((b, "Laser"))
        continue
    if words and all(w == "Laser" for w in words) and len(words) > 2:
        n = len(words)
        step = (t["y1"] - t["y0"]) / n
        for i in range(n):
            b = idx.enclosing(t["cx"], t["y0"] + step * (i + 0.5), 20)
            if b:
                cells.append((b, "Laser"))
        continue
    if t["text"] in CELL_LABELS:
        b = idx.enclosing(t["cx"], t["cy"], 25)
        if b:
            cells.append((b, t["text"]))

# de-duplicate identical cells
uniq = {}
for b, lab in cells:
    uniq[(round(b[0], 1), round(b[1], 1), round(b[2], 1), round(b[3], 1))] = (b, lab)
cells = list(uniq.values())

benches = []
for lab in sorted({c[1] for c in cells}):
    group = [c[0] for c in cells if c[1] == lab]
    for g in union_touching(group, gap=0.6):
        bs = [group[i] for i in g]
        x0, y0 = min(b[0] for b in bs), min(b[1] for b in bs)
        x1, y1 = max(b[2] for b in bs), max(b[3] for b in bs)
        cols = len(distinct([b[0] for b in bs], 1.0))
        rows = len(distinct([b[1] for b in bs], 1.0))
        benches.append(dict(label=lab, box=(x0, y0, x1, y1), rows=rows, cols=cols))

# ------------------------------------------------------------- line areas
# LINE 1 / LINE 2 extents come from the 11400 mm dimension chains (top);
# LINE 3–6 extents are inferred from the LINE labels under the bottom row.
LINES = [
    ("LINE 1", (98.5, 132.4, 232.0, 240.0)),
    ("LINE 2", (232.0, 132.4, 365.0, 240.0)),
    ("LINE 3", (98.5, 300.0, 274.0, 404.7)),
    ("LINE 4", (274.0, 300.0, 440.0, 404.7)),
    ("LINE 5", (440.0, 300.0, 560.0, 404.7)),
    ("LINE 6", (560.0, 300.0, 657.0, 404.7)),
]


def line_of(box):
    cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    for name, (x0, y0, x1, y1) in LINES:
        if x0 <= cx < x1 and y0 <= cy <= y1:
            return name
    return None


# Existing business WCs (LINE 1 & 2 + STAMP) – mapped by line + bench label.
WC_RULES = {
    ("LINE 1", "Laser"): "WC_L1_LASER_PUK", ("LINE 1", "PUK"): "WC_L1_LASER_PUK",
    ("LINE 1", "Setting"): "WC_L1_SETTING_MM", ("LINE 1", "MM"): "WC_L1_SETTING_MM",
    ("LINE 1", "Filling"): "WC_L1_FILLING", ("LINE 1", "Fil"): "WC_L1_FILLING",
    ("LINE 1", "Polish"): "WC_L1_POLISH",
    ("LINE 2", "Filling"): "WC_L2_FILLING", ("LINE 2", "Fil"): "WC_L2_FILLING",
    ("LINE 2", "Setting"): "WC_L2_SETTING_MM", ("LINE 2", "MM"): "WC_L2_SETTING_MM",
    ("LINE 2", "Laser"): "WC_L2_LASER_PUK", ("LINE 2", "PUK"): "WC_L2_LASER_PUK",
}

bench_objs = []
for b in sorted(benches, key=lambda b: (b["box"][0], b["box"][1])):
    ln = line_of(b["box"])
    wc = WC_RULES.get((ln, b["label"]))
    # LINE 1 double Laser below Polish belongs to the Polish WC (existing master data)
    if ln == "LINE 1" and b["label"] == "Laser" and b["box"][0] > 220:
        wc = "WC_L1_POLISH"
    if b["label"] == "STAMP":
        cx = (b["box"][0] + b["box"][2]) / 2
        cy = (b["box"][1] + b["box"][3]) / 2
        if cy < 240 and cx < 130:
            wc = "WC_UNIT_STAMP_L"
        elif cy < 240 and 330 < cx < 370:
            wc = "WC_UNIT_STAMP_R"
    o = add("bench", "BENCH", b["box"], b["label"], rows=b["rows"], cols=b["cols"], line=ln, wcCode=wc)
    bench_objs.append(o)

# ---------------------------------------------------------- labelled objects
SIMPLE = [
    (r"^Bàn trung chuyển$", "TRANSFER_TABLE", 25),
    (r"^Bàn tổ trưởng$", "SUPERVISOR_DESK", 25),
    (r"^Bàn lựa hàng SA/B4$", "SORTING_TABLE", 30),
    (r"^Amano$", "AMANO", 15),
    (r"^Bồn chứa$", "STORAGE_TANK", 20),
    (r"^Lồng bom$", "BOMB_CAGE", 20),
    (r"^BỂ NƯỚC NÓNG$", "HOT_WATER_TANK", 20),
    (r"^SẤY - SIÊU ÂM$", "ULTRASONIC_UNIT", 20),
    (r"^Sấy lớn$", "DRYING_UNIT", 15),
    (r"^SÂ$", "ULTRASONIC_UNIT", 10),
    (r"^(xịt|XỊT)$", "SPRAY_STATION", 10),
    (r"^Bồn [tT]ràn$", "OVERFLOW_TANK", 15),
]
NICE = {"SÂ": "Siêu âm", "xịt": "Xịt", "XỊT": "Xịt", "Bồn tràn": "Bồn tràn", "Bồn Tràn": "Bồn tràn",
        "BỂ NƯỚC NÓNG": "Bể nước nóng", "SẤY - SIÊU ÂM": "Sấy - Siêu âm"}
for t in labels:
    for pat, typ, md in SIMPLE:
        if re.match(pat, t["text"]):
            b = idx.enclosing(t["cx"], t["cy"], md)
            if b is None:
                pad = 1.5
                b = (t["x0"] - pad, t["y0"] - pad, t["x1"] + pad, t["y1"] + pad)
            add("element", typ, b, NICE.get(t["text"], t["text"]),
                rotation=0, vertical=t["vertical"])
            break

# Hand basins (labels sometimes cover two basins)
for t in labels:
    if t["text"].startswith("Bồn rửa tay"):
        n = t["text"].count("Bồn rửa tay")
        if t["vertical"]:
            step = (t["y1"] - t["y0"]) / n
            pts = [(t["cx"], t["y0"] + step * (i + 0.5)) for i in range(n)]
        else:
            step = (t["x1"] - t["x0"]) / n
            pts = [(t["x0"] + step * (i + 0.5), t["cy"]) for i in range(n)]
        for cx, cy in pts:
            b = idx.enclosing(cx, cy, 25) or (cx - 9, cy - 2.5, cx + 9, cy + 2.5)
            add("element", "SINK", b, "Bồn rửa tay", orientation="VERTICAL" if t["vertical"] else "HORIZONTAL")

# Rooms (explicit boxes read from the vector walls; labels confirm the names)
ROOMS = [
    ("MC", (272.0, 237.9, 340.0, 282.2)),
    ("KHO", (450.3, 237.6, 485.4, 282.2)),
    ("FINDING", (485.4, 237.6, 612.0, 282.2)),
    ("CST", (383.4, 153.4, 430.2, 222.4)),
    ("PHÒNG KTSX", (657.6, 167.6, 705.7, 237.9)),
    ("PHÒNG KTCT", (705.7, 133.5, 790.0, 378.3)),
    ("PHÒNG ÉP KHUÔN", (705.7, 378.3, 790.0, 395.9)),
]
for name, b in ROOMS:
    add("element", "ROOM", b, name)

# Staircases (two cores) and restroom blocks on the north side
add("element", "STAIRS", (189.0, 240.0, 253.0, 282.0), "Cầu thang")
add("element", "STAIRS", (638.0, 240.0, 704.0, 280.0), "Cầu thang")
# Toilet blocks between the outer and inner north wall (no text in the PDF).
for b in [(103.4, 116.0, 161.0, 130.0), (313.0, 116.0, 366.5, 130.0), (562.0, 116.0, 605.0, 130.0),
          (643.0, 116.0, 706.0, 130.0), (72.0, 133.0, 96.0, 186.0)]:
    add("element", "RESTROOM", b, "Khu vệ sinh")

# Unlabelled geometry: shown as-is, never typed by guesswork.
for b in [(347.2, 164.2, 354.2, 190.0), (98.5, 189.8, 105.6, 215.6)]:
    add("element", "CABINET", b, "Tủ 3 ngăn")
for b in [(658.0, 132.8, 683.8, 141.0), (684.4, 132.9, 704.4, 141.0), (680.5, 158.1, 698.1, 167.6),
          (100.0, 259.7, 108.2, 279.6), (100.0, 239.2, 120.0, 247.4), (120.4, 239.2, 146.2, 247.4),
          (239.1, 394.5, 258.9, 402.8), (515.0, 394.6, 534.9, 402.8), (495.4, 378.2, 503.6, 404.0),
          (495.6, 350.7, 503.7, 376.5), (386.5, 347.7, 393.6, 360.5)]:
    add("element", "GENERIC_MACHINE", b, "Chưa xác định", unmapped=True)

# Doors / roller doors / emergency exit (positioned on the wall nearest the label)
for t in labels:
    if t["text"] == "Cửa cuốn":
        wy = 130.0 if t["cy"] < 200 else 404.7
        add("element", "ROLLER_DOOR", (t["x0"], wy - 1.2, t["x1"], wy + 1.2), "Cửa cuốn")
    elif t["text"] == "Cửa thoát hiểm":
        add("element", "EMERGENCY_EXIT", (94.0, t["y0"], 98.5, t["y1"]), "Cửa thoát hiểm")
    elif t["text"] == "Cửa":
        add("element", "DOOR", (t["x0"] - 1, t["y0"] - 0.5, t["x1"] + 1, t["y1"] + 0.5), "Cửa")

# Structural columns = 4.7 pt thick squares; walls = 1.08 pt lines.
import fitz  # noqa: E402

pillars = []
walls = []
for d in page.get_drawings():
    if round(d.get("width") or 0, 2) != 1.08:
        continue
    r = d["rect"] * M
    ks = "".join(i[0] for i in d["items"])
    if ks == "qu" and r.width < 6 and r.height < 6:
        pillars.append((r.x0, r.y0, r.x1, r.y1))
for (cx, cy) in cluster_points([((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) for b in pillars], 1.5):
    add("element", "PILLAR", (cx - 2.35, cy - 2.35, cx + 2.35, cy + 2.35))

wall_segs = [s for s in segs if s.w == 1.08 and max(s.x1 - s.x0, s.y1 - s.y0) > 6]
# merge parallel double lines (≤ 3 pt apart) into one wall band
used = [False] * len(wall_segs)
for i, a in enumerate(wall_segs):
    if used[i]:
        continue
    used[i] = True
    band = [a]
    for j in range(i + 1, len(wall_segs)):
        b = wall_segs[j]
        if used[j] or a.horizontal != b.horizontal:
            continue
        if a.horizontal and abs(a.y0 - b.y0) <= 3 and min(a.x1, b.x1) - max(a.x0, b.x0) > 0.7 * min(a.x1 - a.x0, b.x1 - b.x0):
            band.append(b); used[j] = True
        elif a.vertical and abs(a.x0 - b.x0) <= 3 and min(a.y1, b.y1) - max(a.y0, b.y0) > 0.7 * min(a.y1 - a.y0, b.y1 - b.y0):
            band.append(b); used[j] = True
    x0, y0 = min(s.x0 for s in band), min(s.y0 for s in band)
    x1, y1 = max(s.x1 for s in band), max(s.y1 for s in band)
    if a.horizontal:
        y0, y1 = min(y0, (y0 + y1) / 2 - 0.6), max(y1, (y0 + y1) / 2 + 0.6)
    else:
        x0, x1 = min(x0, (x0 + x1) / 2 - 0.6), max(x1, (x0 + x1) / 2 + 0.6)
    walls.append((x0, y0, x1, y1))
for w in walls:
    add("element", "WALL", w)

# Flow arrows in the central aisle (→) and the two vertical arrows.
# Directional aisle arrows: centre, length, rotation (0 = up). Box is the
# unrotated (vertical) footprint; the canvas rotates it around its centre.
for (cx, cy, ln, rot) in [(151, 297, 18, 90), (285, 297, 24, 90), (416, 297, 24, 90), (539, 297, 24, 90),
                          (664, 297, 18, 90), (119, 154, 28, 0), (438, 191, 27, 0), (270.5, 242, 30, 180),
                          (679, 359.5, 23, 180)]:
    add("element", "DIRECTIONAL_AISLE", (cx - 3.5, cy - ln / 2, cx + 3.5, cy + ln / 2), None, rotation=rot)

# ----------------------------------------------------------------- seats
icons = cluster_points([((i["bbox"][0] + i["bbox"][2]) / 2, (i["bbox"][1] + i["bbox"][3]) / 2)
                        for i in page.get_image_info()], 2.8)


def dist_to(box, x, y):
    dx = max(box[0] - x, 0, x - box[2])
    dy = max(box[1] - y, 0, y - box[3])
    return (dx * dx + dy * dy) ** 0.5


anchor_objs = [o for o in objs if o["kind"] == "bench" or o["type"] in ("SUPERVISOR_DESK", "TRANSFER_TABLE", "SORTING_TABLE", "ROOM", "STAIRS")]
S = 2.6  # icon footprint in pt
for (x, y) in icons:
    near = min(anchor_objs, key=lambda o: dist_to(o["pt"], x, y))
    wc = near.get("wcCode") if near["kind"] == "bench" else None
    if near["type"] == "SUPERVISOR_DESK":
        # supervisor seat belongs to the WC of the closest bench
        nb = min(bench_objs, key=lambda o: dist_to(o["pt"], x, y))
        wc = nb.get("wcCode")
    add("seat", "SEAT_SLOT", (x - S / 2, y - S / 2, x + S / 2, y + S / 2), None,
        cx=xf.x(x), cy=xf.y(y), wcCode=wc, line=line_of((x, y, x, y)), near=near["id"])

for name, b in LINES:
    add("lineArea", "LINE_AREA", b, name)

W = xf.x(BUILD[2]) + 60
H = xf.y(BUILD[3]) + 60
spec = dict(floorKey="L1", source="layout_lau_1.pdf (MẶT BẰNG LẦU 1 – Option chính thức)",
            mmPerPt=7500 / 88.0, canvasWidth=W, canvasHeight=H,
            reference=dict(clip=[BUILD[0] - 4, BUILD[1] - 4, BUILD[2] + 4, BUILD[3] + 4],
                           **xf.box(BUILD[0] - 4, BUILD[1] - 4, BUILD[2] + 4, BUILD[3] + 4)),
            objects=objs)
json.dump(spec, open(OUT, "w"), ensure_ascii=False, indent=1)
from collections import Counter  # noqa: E402
print("objects", len(objs), Counter(o["type"] for o in objs))
print("icons", len(icons), "mapped", Counter(o.get("wcCode") for o in objs if o["kind"] == "seat"))
