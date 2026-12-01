"""Draw an extracted floor spec on top of its source PDF for visual validation.

Usage: python overlay_check.py <pdf> <spec.json> <out.png> [x0,y0,x1,y1 clip in pt] [dpi]
Colours: bench=blue, seat mapped=green / unmapped=orange, room=purple,
walls=black, equipment=red, line areas=cyan.
"""
import json
import sys

import fitz

pdf, spec_path, out = sys.argv[1:4]
clip = [float(v) for v in sys.argv[4].split(",")] if len(sys.argv) > 4 else None
dpi = int(sys.argv[5]) if len(sys.argv) > 5 else 200
doc = fitz.open(pdf)
page = doc[0]
spec = json.load(open(spec_path))
sh = page.new_shape()
COL = {"bench": (0, 0.3, 1), "lineArea": (0, 0.75, 0.85)}
for o in spec["objects"]:
    r = fitz.Rect(*o["pt"]) * page.derotation_matrix
    if o["kind"] == "seat":
        c = (0, 0.6, 0) if o.get("wcCode") else (1, 0.5, 0)
    elif o["type"] == "ROOM":
        c = (0.55, 0, 0.75)
    elif o["type"] in ("WALL", "PILLAR"):
        c = (0.2, 0.2, 0.2)
    else:
        c = COL.get(o["kind"], (0.9, 0, 0))
    sh.draw_rect(r)
    sh.finish(color=c, width=0.5 if o["kind"] != "lineArea" else 0.9, dashes="[2] 0" if o["kind"] == "lineArea" else None)
sh.commit()
pix = page.get_pixmap(dpi=dpi, clip=fitz.Rect(*clip) if clip else None)
pix.save(out)
print(out, pix.width, pix.height)
