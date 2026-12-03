# Factory Layout Restoration — Before / After report

- **Module / Page:** Manufacturing Execution · Layout nhà máy 2 (PAGE_ONLY)
- **Date:** 2026-12-03 · restoration version 2 (`utils/layoutRestoration.ts`)
- **Sources:** `layout_tang_tret.pdf`, `layout_lau_1.pdf`, `layout_lau_2_1.pdf` (Downloads/ERP),
  Machine Library V2, Component Registry / Capability Registry.
- **Checkpoint before edits:** `backups/checkpoint-fm2-restructure-20261203-110928`
- **In-browser backup:** `sevago_factory2_restoration_backups_v1` (compact before-delta per
  document, `rollbackRestoration`).
- Numbers below come from `tests/factory-layout-restoration-data-results.json` (fresh run).

## 1. Audit findings (before)

| Finding | G | L1 | L2 |
| --- | --- | --- | --- |
| Orientation | portrait 2592×5278 (drawing sideways on the PDF page) | landscape | landscape |
| Generic "?" machines | 199 / 243 | 11 / 54 | 37 / 93 |
| Operator Seat on another machine / table | 11 | 1 | 0 |
| Table Seat on a neighbouring table / machine | 0 | 8 (7 demo Seats) | 3 (3 demo Seats) |
| Demo floors in building A | T2, T3, T4 visible in Floor Navigation | | |

The digitised geometry itself (rooms, walls, tables, machines, Seat slots) matched the
PDFs when overlaid on the reference drawing; no duplicated geometry (same type and box) and
no machine-on-machine overlap was found on G/L1; L2 has 4 pairs of touching machines drawn
that way on the PDF.

## 2. Changes

1. **Only G, L1, L2** in building A. T2–T4 archived (`ARCHIVED_DEMO_FLOORS`), not deleted;
   other ids and seeded runtime unchanged.
2. **G landscape:** 90° counter-clockwise rigid turn → 5278×2592; room names upright; Builder
   reference drawing turned with it. All 713 object ids, business mapping, Seat anchors on
   tables and Machine Grid cells preserved (21 grids transposed rows ↔ columns).
3. **Equipment named on the PDF:** each Generic Machine symbol was read from a thin-stroke
   re-render and mapped to an approved asset only when the PDF names the machine kind.
4. **Operator / demo Seats** moved off neighbours (free side of their own machine / table).

## 3. After

| Metric | G before → after | L1 before → after | L2 before → after |
| --- | --- | --- | --- |
| Canvas | 2592×5278 → **5278×2592** | 4713×2055 (same) | 4917×2118 (same) |
| Machines (count unchanged) | 243 | 54 | 93 |
| Generic "?" machines | 199 → **51** (all flagged) | 11 → 11 (all flagged) | 37 → **19** (all flagged) |
| Operator Seat on another object | 11 → **1** | 1 → **0** | 0 → 0 |
| Table Seat on another object | 0 → 0 | 8 → **1** (PDF chair) | 3 → **0** |
| Seats / WCs / ids / mapping | unchanged | unchanged | unchanged |

Equipment identified on G (asset → count): Lò nung 33 (lò ủ, máy nấu kim loại SF8-H5, bếp
nấu vàng…), HTJ Dây 47 (máy đan / bện / kéo dây chuyền), Cắt 17 (máy cắt bi OMPAR / FAIMOND,
cưa vòng…), Tạo hình 15 (dập bi, vê bi, dập khoen…), Đánh bóng 14 (máy quay kim, đánh bóng từ
tính PM2), Bồn chứa 9 (bồn dụng cụ 700×700×900), CNC 8, Kéo dây 7, Cán 7, Hàn dây 4, Sấy 3,
Khuấy +1, Siêu âm +1, Bồn xả tràn 1, Laser 1. L2: Siêu âm 7, Sấy 7, Bồn xả tràn 4.

Note on Phòng xử (G): the column of small units alternates **Máy nấu kim loại SF8-H5**
(45×45, now Lò nung) and **Bồn dụng cụ 700×700×900** (45×52, now Bồn chứa); the large
134×134 corner object is a **Kệ giày dép** (flagged NOT_MACHINE).

## 4. Components used (after)

| Floor | Production Workstation (Composite) | Machines (approved assets) | Grid | Special | Navigation | Architecture / Facility |
| --- | --- | --- | --- | --- | --- | --- |
| G | Bàn thao tác 33, Bàn cắt ru 9 | 243 (16 asset types + Generic 51) | 21 | — | Main walkway 4 | Room 11, Area 2, Wall 17, WC 2 |
| L1 | Double 33, Single 47, Bàn lựa hàng 3 | 54 (Amano, Siêu âm, Sấy, Xịt, bồn… + Generic 11) | 0 | Supervisor 2, Transfer 7 | Aisle 9, Arrow 9, Main 2, Secondary 3 | Wall 57, Pillar 28, Room 7, Door 6, Roller door 5, Stairs 2, Exit 1, WC 5, Sink 9, Cabinet 2 |
| L2 | Double 21, Single 22, QC 6, Bàn lựa hàng 8 | 93 (Laser 39, Amano 14, Siêu âm 7, Sấy 7… + Generic 19) | 8 | Supervisor 7, Rack 4 | Aisle 8, Arrow 8, Main 4, Secondary 3 | Pillar 40, Door 12, Room 11, Wall 8, Stairs 2, WC 5, Sink 9 |

Worker Seats: G 330, L1 409, L2 409 (unchanged).

## 5. Open deviations (need BA / PDF confirmation — not guessed)

- **NOT_MACHINE (37):** the PDF names a non-machine object at a position that carries a
  production Seat — G: bồn cầu WC ×4, khung kệ ×11, tủ đồ nhân viên ×3, tủ hóa chất, tủ sắt,
  pallet ×2, kệ giày dép, bàn máy tính, bàn để khuôn, bàn hóa chất, bàn nguội, khu làm nguội,
  khung để cốc, chiller (30); L2: bồn cầu WC ×4, bàn vật dụng ×2, chiller (7). Kept with the
  Generic asset and a review note because removing the Seat would delete master data.
- **UNCLEAR (44):** name not legible or no matching approved asset — G 21 (e.g. máy ép thạch
  cao ×3, máy rung giũ thạch cao, máy mài dao, máy đo Gamma, mirrored labels), L1 11 (3-tank
  symbols without text), L2 12 (MF-1400 ×5, round drums ×5, 2 symbols).
- **PDF chair positions kept:** 4 G table Seats and 1 L1 table Seat sit on a neighbouring
  table, and 39 table Seats (mostly L2 MM benches next to stacked Lasers) stand > 60 px from
  their table, exactly where the PDF draws the chair. Membership was not changed.
- **Navigation:** G walkways are the previously generated demo routes (marked "chưa xác
  minh"); they turned with the floor and still avoid walls/objects.
- **L2:** 4 machine pairs touch as drawn on the PDF.

## 6. Verification (fresh)

- TypeScript, React bundle, root `python3 build.py` (index.html / ADT byte-identical).
- Data: restoration 6/6, Factory Monitor 2 12/12, capabilities 4/4, Supervisor anchors 5/5,
  Machine Component 9/9, V3.1 9/9, V3.2 7/7. `factory-workstation-functional-data` stops at
  the legacy V2 group 3 as before (pre-existing).
- Browser (Chrome, port 6197): restoration 5/5 (scope, landscape, PDF names, reference
  overlay + Save/Reload, Monitor click), Monitor 8/8, Builder 14/14, Machine Component 6/6,
  V3.1 6/6, V3.2 8/8, original Layout 4/4; no JavaScript errors.
- Rollback: deleting the restored document state is not needed — `rollbackRestoration` with
  the stored delta rebuilds the exact pre-restoration document (tested).

No commit, push or deployment.

## 7. Update — HTJ Machine (restoration v3)

Machine Library V2.1 now has 25 assets (HTJ Machine from `SEVAGO_HTJ_Machine.html`).
G after v3: Generic 51 → **44**; HTJ Machine 5 (073, 075, 096, 143, 186); HTJ Dây +2
(059/060 Máy làm dây Omega); 056 Bàn phó xưởng flagged NOT_MACHINE; 072 "SFIL MEE" stays
UNCLEAR (label has no machine kind). Flag totals: NOT_MACHINE 38 (G 31, L2 7), UNCLEAR 36 (G 13, L1 11, L2 12).
