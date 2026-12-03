# Factory floor plans → Layout nhà máy 2

Digitises the three factory PDFs into editable Layout data for Factory Monitor 2.
Geometry comes from the PDF vector data (rectangles, wall lines, text, worker
icons, chair strokes); nothing is traced from pixels.

| PDF | Floor | Floor id | Extractor |
| --- | --- | --- | --- |
| `layout_tang_tret.pdf` | Tầng trệt (G) | `fl-hcm-a-g` | `extract_g.py` |
| `layout_lau_1.pdf` (Option chính thức) | Lầu 1 (L1) | `fl-hcm-a-1` | `extract_l1.py` |
| `layout_lau_2_1.pdf` (Rev05) | Lầu 2 (L2) | `fl-hcm-a-l2` | `extract_l2.py` |

```bash
pip install pymupdf            # any venv
python extract_g.py  <pdf_dir>/layout_tang_tret.pdf   <specs>/G.json
python extract_l1.py <pdf_dir>/layout_lau_1.pdf       <specs>/L1.json
python extract_l2.py <pdf_dir>/layout_lau_2_1.pdf     <specs>/L2.json
python overlay_check.py <pdf> <specs>/L1.json /tmp/l1.png   # visual check on top of the PDF
python generate_ts.py <specs> <pdf_dir>                      # TS data + reference PNGs
cd ../.. && python3 scripts/build_factory_monitor_2.py && python3 build.py
```

Outputs:

- `src/modules/factory-monitor-2/src/data/actualFloorPlans.generated.ts` (do not edit by hand)
- `src/modules/factory-monitor-2-reference/{g,l1,l2}.png` (Builder "Bản vẽ gốc" overlay only)

When the plans change, bump `ACTUAL_PLAN_SEED_VERSION` in
`src/modules/factory-monitor-2/src/data/actualFloorPlans.ts`; browsers that stored
the previous built-in layout get a `backup:<floorId>:v<n>` copy before refresh.

Mapping rules: only the existing LINE 1 / LINE 2 Workcenters and their 82 Seats
are re-positioned (by line + bench label). Every other bench, line area and
operator position stays physical and is flagged "chưa mapping". Equipment
without readable symbol text is a Generic Machine; inside named process areas
on the ground floor (lò nung, xịt, đúc, khuấy, cắt ru) the area's component is
used and flagged `inferredFromArea`.

Equipment names: the PDFs draw symbol names as CAD stroke text, so the extractor keeps
those symbols as Generic Machines. Their names were read by hand from thin-stroke
re-renders and live in `src/modules/factory-monitor-2/src/data/actualEquipmentLabels.ts`
(applied by the Layout restoration, presentation only). The G drawing is sideways on its
page; the app shows G in landscape (90° CCW) via the restoration, not by regenerating data.
