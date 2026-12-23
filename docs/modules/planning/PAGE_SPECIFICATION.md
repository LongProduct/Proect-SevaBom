# Kế hoạch sản xuất — Page Specification (2026-12-22)

Scope: MODULE_ONLY. Frontend Mock (`SEVAGO_PLANNING`) — no API, no production data, no other
module mutated. Requirement source: `SEVAGO_MES_Module_Ke_Hoach_San_Xuat.md`; `[Sxxx]` = Phần B page.
Only approved US / CR pages are treated as requirements. Meeting notes (S146–S176), drafts
(S132, S183, S188, S196, S205–S209), old pages marked "(CŨ)", "(xóa)", "(bỏ)", "CẦN XÓA" and
"(ĐỂ SAU)" are not implemented. Gantt (S070/S071 "(xóa)") is not restored.

Status legend: **Done** = implemented and covered by `tests/planning.cjs` · **Partial** = implemented
with a documented limit · **Blocked** = "Chưa triển khai" page / not implemented, BA input needed.
Before 2026-12-22 the module was only a shell placeholder, so every Done/Partial item is new.

## 1. Sidebar and routes (S139 + CR Wax)

| Sidebar item | Route | Page / tabs | Status |
| --- | --- | --- | --- |
| Danh sách đơn hàng | `demand` | Tất cả · Sales Order · Sample/Proto/Test · Rework · Recast · Yêu cầu chỉnh sửa | Done |
| Danh sách Planned Order | `planned-orders` | Planned Order | Done |
| (ẩn) Planning Space | `planning-space` | Nguồn · Bản nháp MPS · MRP · CRP | Done (opened from Demand / PO) |
| Danh sách MPS | `mps` | MPS | Done |
| Danh sách Manufacturing Order | `manufacturing-orders` | Tất cả · SO · SA · PT · WX · HJ · RW · RC | Done |
| Danh sách Lệnh cấp vàng · MF Temp (Pre-HTJ Order) | `mf-temp` | MF Temp Order | Done |
| Danh sách Lệnh cấp vàng · Casting Order | `casting-orders` | Casting Order | Partial (S227) |
| Kế hoạch Wax · Planned Order Wax | `wax-po` | PO Wax | Done |
| Kế hoạch Wax · Wax Order | `wax-orders` | Wax Order · Phiếu cấp đá WS (SD) | Done |
| (ẩn) Wax Planning Space | `wax-space` | Nguồn · PO Wax · Line Wax · Line ngoài · MRP · CRP | Done |
| Báo cáo | `reports` | — | Blocked |
| Cấu hình · Quy tắc Lập KH Wax & Đúc | `wax-settings` | Cấu hình | Done |
| Cấu hình · Cấu hình quy tắc phân rã | `decomposition` | | Done |
| Cấu hình · Cấu hình Order type | `order-types` | | Done |
| Cấu hình · Cấu hình định mức dự phòng | `reserve` | Đá · Findings | Done |
| Cấu hình · Cấu hình biến / Cấu hình công thức | `variables` / `formulas` | | Done |
| Cấu hình · Cấu hình hao hụt nguyên vật liệu | `waste` | — | Blocked |
| Cấu hình · Cấu hình layout label | `label-layout` | — | Blocked |
| Cấu hình · Quản lý BOM / Quản lý Routing | `bom` / `routing` | read-only reference | Done (no duplicate editing) |
| Cấu hình · Cấu hình máy móc | `machines` | — | Blocked |

Hidden routes highlight their parent item and add no sidebar entry.

## 2. Epic / US / CR → screen

| Source | Function | Screen | Status |
| --- | --- | --- | --- |
| S009/S010 US-1.1 | Demand list, detail, line remaining qty | Demand · tabs, Order record | Done |
| S011 US-2.3 | Edit requests: approve / reject, history; source order not overwritten | Demand · Yêu cầu chỉnh sửa | Partial |
| S012 US-003 | Warnings: same customer open orders, missing routing, wax error | Demand row tags + record | Done |
| S013 US-004 / S014 US-008 | Multi filter, saved view | Shared Master Table features | Done (shared) |
| S015–S018 US-009 | Create / view / edit Sample, Proto, Test | Demand · Sample/Proto/Test | Done |
| S019–S021 US-10 | Rework order, review, qty = 0 case | Demand · Rework | Done |
| S022–S024 US-011 | Recast order, stone reserve | Demand · Recast | Partial (routing v2 serve step shown, not generated) |
| S027/S028 US-2.1 | PO list, filter / group | Planned Order | Done |
| S030 US-2.2.1 | Create PO: approved → routing → Wax gate → remaining; decomposition by max qty | Planning Space | Done |
| S031/S032/S033 | Edit / cancel / detail PO; cancel blocked in MPS Chờ duyệt | Planned Order record | Done |
| S034 US-2.3 | Priority PO / MO | Record field | Done |
| S037 US-2.4 / S078 | Submit, approve, reject, back to draft | MPS record | Done |
| S038 US-2.5 | Material reserve on approve, retry without duplicate | MPS record | Done |
| S041/S042/S047 | Casting Order create / edit / send / cancel / detail | Casting Order | Partial |
| S043/S044/S045/S046 | PreHTJ / MF Temp generated on findings shortage, update / cancel | MF Temp | Done |
| S049/S245 | Check / update Line, team level check; MO Wax Line locked | MO record | Done |
| S051/S052 | MO list / detail | Manufacturing Order | Done |
| S053/S054/S055 | Create HTJ MO | MO · HJ | Done |
| S056 US-2.9 / S228 | Split MO, sum must equal qty | MO record | Done |
| S062/S063/S064 | Cancel MO with dependencies, approve / reject | MO record | Partial (approver matrix) |
| S069/S072–S077 | MPS CRUD, add / move / remove PO, detail, recalculate | MPS | Done |
| S079–S083 | 4 MPS dates | MPS record | Partial (order validated, no auto-suggest) |
| S091 US-3.1 / S092 / S230 | Multi-level MRP, wire formula, tier-2 gold; preview does not change stock | MRP tab (shared engine) | Done |
| S094/S095/S097 | Stock / gold / finished goods check | MRP tab | Done (fixture stock) |
| S096 US-3.6 | MRP/CRP for Sample / Proto | Same engine | Done |
| S100/S104/S106 | CRP by WC × Line, shift 8h/12h, status | CRP tab (shared engine) | Done |
| S105 US-4.1.1 | Capacity by team | CRP + MO Line check | Done |
| S216 CR-US-01 / S235 US-WAX-01 | PO Wax from approved SO with cast component; columns Lập KH Wax / Cấp đá WS as X/Y fractions | Demand · Sales Order, PO Wax | Done |
| S217 CR-US-02 | Sync code `WS-<SO>-NN` MO Wax ↔ WS ↔ MO SO | Wax Order, MO | Done |
| S218/S219 CR-US-03 | Wax MRP, stone issue (SD) | Wax Space · MRP, Wax Order · SD | Done |
| S220/S246 CR-US-04 | Allocate PO Wax to Line Wax (windows, 4-tier cascade, 10:00 deadline, single line per item, resin after resin stage) | Wax Space | Done |
| S222/S223 CR-US-06/07 | Wax Order list/detail, MO Wax 1:1 | Wax Order | Done |
| S225 CR-US-09 | PO SO mirrors PO Wax | Planning Space | Done |
| S236 US-WAX-02 | Manual wax plan | Demand · Sales Order action | Done |
| S237 US-WAX-03 | Wax Planning Space, crew dialog, create Wax Order, no duplicate on retry | Wax Space | Done |
| S238 US-WAX-04 | ON/OFF toggle, reason ≥ 10 chars, version check, history | Cấu hình · Quy tắc Lập KH Wax & Đúc | Done |
| S118 US-6.1 / S120–S126 | Order Type, decomposition, reserve, variables, formulas | Cấu hình pages | Done |
| S244 | Permission matrix | Demo Controls roles | Done (Mock) |
| S227 | Partial casting / joined tree / stone offset | — | Blocked |
| S108–S115 Epic 5 | Label, print, dispatch | — | Blocked |
| S241 / S242 | Notifications / Dashboard | — | Blocked (no written US) |
| S129–S137 Epic 7 | Workcenter, machine groups, routing, items | BOM / Routing read-only | Partial |

## 3. Numeric display (STD-NUM-001)

Gold weight (lượng) 4 decimals · gold purity 2 decimals · quantity by unit precision (pcs/viên 0,
m from source precision) · comma thousands, dot decimal, null "—", right aligned. Values are shown
from source, never converted or rounded. Wax fractions are shown as `X/Y pcs|viên`, never %.

## 4. Reused shared components

Master Layout / module shell, Data Page (`SEVAGO_UI.createDataPage`) with Page Header and primary
tabs, Advanced Data Table (`SEVAGO_UI.createTable`, select tags, numberFormat), Master Record
(`SEVAGO_RECORD.create`, related tables, actions, validation, permissions; related tables and detail dialogs are
Shared Embedded Tables in read-only context since 2026-12-24 — count in the section title, hug height, Export kept
as the only toolbar tool), record dialogs
(`SEVAGO_RECORD.dialogs().ask`), Form Fields (`SEVAGO_FORM_FIELDS`: select, multiselect, textarea,
switch, radio, checkbox, quantity, goldweight, percentage, date, readonly), `SEVAGO_NUMBER`, toast,
shared loading / empty / error states. No shared component changed.

## 5. Component gaps (proposals, not implemented)

- CG-PLN-01 — no shared 3-zone workspace (source · draft · MRP/CRP side panel). Primary tabs are used.
- CG-PLN-02 — no cell-level drill-down in matrix tables. CRP rows are WC × Line with a row link.
- CG-PLN-03 — no Data Page banner / notice. The Wax OFF state uses a warning toast on load.
- CG-PLN-04 — no switch with a disabled-reason tooltip in the Page Header slot; the switch is read-only with a `title`.

## 6. BA issues (logged, implementation continued)

1. Casting gold weight: S047 shows 3 decimals, rule requires 4 — 4 used.
2. Shift 12h = 720 min vs S246 window 645 min — CRP uses 480/720, allocation uses S246 windows.
3. Wax capacity × 80% in CRP vs raw minutes in the S237 crew popup (AC-02) — both kept as written.
4. SD released immediately when the Wax Order is created (S237 note ambiguous).
5. Line busy time not read from WIP / existing WO (T_available = demo clock).
6. S091 count units rounded up (ceil) — confirm.
7. Role Nhân viên P.Wax is not in S244 — given view of wax lists + Casting create/edit.
8. MO cancel approver matrix (KD / KHSX) approximated: TP.KHSX / Super Admin approve.
9. PO cancel while MPS is Chờ duyệt is blocked.
10. S057 split SO MO marked "ưu tiên sau" but split per S228 is implemented.
11. 4 MPS dates: ordering only; S079–S083 auto-suggest pending BA reconciliation of v1 vs US-4.2.
12. Hao hụt, Layout label, Máy, Báo cáo, Dashboard, Thông báo: no sufficient US — "Chưa triển khai".
13. S227 partial casting not implemented.
14. Edit requests (US-2.3) record approval but do not overwrite the source order (Sales module owns it).
15. "Vai trò khác" (Xưởng, Kho, QC — S238 "Ẩn") added as a demo role.

## 7. Tests

`tests/planning.cjs` (38 cases + 6 NOT RUN). Run with `SEVAGO_TEST_URL` and optional
`SEVAGO_TEST_OUT`; writes `planning-results.json`.
