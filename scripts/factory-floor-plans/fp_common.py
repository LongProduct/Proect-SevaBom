"""Shared helpers for digitising the SEVAGO factory floor-plan PDFs.

Requires PyMuPDF (``pip install pymupdf``). All geometry is read from the PDF
vector data; nothing is traced from raster pixels.  Every extractor returns a
plain JSON "floor spec" that ``generate_ts.py`` turns into the TypeScript data
module consumed by Layout nhà máy 2.
"""
from __future__ import annotations

import math
from dataclasses import dataclass

import fitz  # PyMuPDF

# Canvas scale shared by all floors: 0.075 canvas px per millimetre.
# (Matches the existing LINE 1–2 layout: 4800 mm Laser bench ≈ 360 px.)
PX_PER_MM = 0.075


@dataclass
class Seg:
    x0: float
    y0: float
    x1: float
    y1: float
    w: float

    @property
    def horizontal(self) -> bool:
        return abs(self.y0 - self.y1) < 0.35

    @property
    def vertical(self) -> bool:
        return abs(self.x0 - self.x1) < 0.35


def page_and_matrix(path: str):
    page = fitz.open(path)[0]
    # get_drawings() returns unrotated coordinates; map them into the visible page.
    return page, page.rotation_matrix


def collect_segments(page, matrix, min_len=0.6, skip_widths=()):
    segs: list[Seg] = []
    for d in page.get_drawings():
        w = round(d.get("width") or 0, 2)
        if w in skip_widths:
            continue
        for it in d["items"]:
            pts = []
            if it[0] == "l":
                pts = [(it[1], it[2])]
            elif it[0] == "qu":
                q = it[1]
                pts = [(q.ul, q.ur), (q.ur, q.lr), (q.lr, q.ll), (q.ll, q.ul)]
            elif it[0] == "re":
                r = it[1]
                pts = [(r.tl, r.tr), (r.tr, r.br), (r.br, r.bl), (r.bl, r.tl)]
            for a, b in pts:
                a = a * matrix
                b = b * matrix
                s = Seg(min(a.x, b.x), min(a.y, b.y), max(a.x, b.x), max(a.y, b.y), w)
                if (s.horizontal or s.vertical) and max(s.x1 - s.x0, s.y1 - s.y0) >= min_len:
                    segs.append(s)
    return segs


class SegIndex:
    def __init__(self, segs):
        self.h = [s for s in segs if s.horizontal]
        self.v = [s for s in segs if s.vertical]

    def enclosing(self, cx, cy, max_d=60.0, tol=0.25):
        """Ray-cast from (cx, cy) to the nearest wall in each direction."""
        left = right = up = down = None
        for s in self.v:
            if s.y0 - tol <= cy <= s.y1 + tol:
                if s.x0 < cx and cx - s.x0 <= max_d and (left is None or s.x0 > left):
                    left = s.x0
                if s.x0 > cx and s.x0 - cx <= max_d and (right is None or s.x0 < right):
                    right = s.x0
        for s in self.h:
            if s.x0 - tol <= cx <= s.x1 + tol:
                if s.y0 < cy and cy - s.y0 <= max_d and (up is None or s.y0 > up):
                    up = s.y0
                if s.y0 > cy and s.y0 - cy <= max_d and (down is None or s.y0 < down):
                    down = s.y0
        if None in (left, right, up, down):
            return None
        return (left, up, right, down)


def text_lines(page):
    out = []
    for b in page.get_text("dict")["blocks"]:
        for ln in b.get("lines", []):
            t = "".join(s["text"] for s in ln["spans"]).strip()
            if not t:
                continue
            x0, y0, x1, y1 = ln["bbox"]
            out.append(dict(text=t, x0=x0, y0=y0, x1=x1, y1=y1, cx=(x0 + x1) / 2, cy=(y0 + y1) / 2,
                            vertical=abs(ln["dir"][0]) < 0.5, size=ln["spans"][0]["size"]))
    return out


def cluster_points(points, radius):
    """Greedy clustering; returns cluster centroids."""
    clusters: list[list[tuple[float, float]]] = []
    for p in sorted(points):
        for c in clusters:
            cx = sum(q[0] for q in c) / len(c)
            cy = sum(q[1] for q in c) / len(c)
            if math.hypot(p[0] - cx, p[1] - cy) <= radius:
                c.append(p)
                break
        else:
            clusters.append([p])
    return [(sum(q[0] for q in c) / len(c), sum(q[1] for q in c) / len(c)) for c in clusters]


def union_touching(boxes, gap=0.8):
    """Group boxes whose edges touch/overlap (within gap). Returns list of index lists."""
    n = len(boxes)
    parent = list(range(n))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(n):
        a = boxes[i]
        for j in range(i + 1, n):
            b = boxes[j]
            if a[0] - gap <= b[2] and b[0] - gap <= a[2] and a[1] - gap <= b[3] and b[1] - gap <= a[3]:
                parent[find(i)] = find(j)
    groups: dict[int, list[int]] = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)
    return list(groups.values())


def distinct(values, tol=1.0):
    out: list[float] = []
    for v in sorted(values):
        if not out or abs(v - out[-1]) > tol:
            out.append(v)
    return out


class Xf:
    """PDF point → canvas px transform."""

    def __init__(self, mm_per_pt: float, origin: tuple[float, float], margin: float = 60):
        self.k = mm_per_pt * PX_PER_MM
        self.ox, self.oy = origin
        self.margin = margin

    def x(self, v):
        return round((v - self.ox) * self.k + self.margin)

    def y(self, v):
        return round((v - self.oy) * self.k + self.margin)

    def box(self, x0, y0, x1, y1):
        X0, Y0 = self.x(min(x0, x1)), self.y(min(y0, y1))
        X1, Y1 = self.x(max(x0, x1)), self.y(max(y0, y1))
        return dict(x=X0, y=Y0, w=max(2, X1 - X0), h=max(2, Y1 - Y0))

    def len(self, v):
        return round(v * self.k)
