# Quản lý từ chối In — independent demo

Route: `#/apps/manufacturing-execution/print-rejections`.
Scope: PAGE_ONLY. Uses `SEVAGO_UI.createDataPage` and `SEVAGO_UI.createTable` without shared engine, renderer, layout or stylesheet changes.

## Configuration

18 business fields in requested order, plus shared row-number/checkbox and Actions (20 leaf columns). No grouped or secondary header. Status scope is applied to the independent source before advanced filtering: Đang chờ xử lý (30), Đã duyệt (20), Đã từ chối (10). Default: Đang chờ xử lý. Existing shared badge styling uses warning/success/error backgrounds. The warning palette reuses existing grid warning colors through the page renderer.

60 deterministic fictitious records. Worker codes are strings with leading zeroes, without avatars. Site/workshop/line/workcenter paths are consistent. Weight and length use decimal strings and page-owned numeric display to preserve every supplied digit, including trailing zeroes. No Production unit or precision is claimed. Nulls, zero quantity, long text and multiline reasons are included. PO/Bag/WC/operation/product links and Actions open read-only demo details only.

State, storage, Saved Views and source are isolated under manufacturing-execution / print-rejections. Existing manual refresh reloads the current demo status scope. Page/module switching suspends and resumes the same mounted table.

## Unverified dependencies

`../../../standards/PAGE_REDESIGN_STANDARD.md` has now been created from the existing contracts and public APIs; AGENTS.md requires it for future redesigns. No Production URL or screenshot for this page was available. Export permission, export scope, measurement units and operational approval/rejection actions are UNVERIFIED. The requested “Xuất Excel từ chối IN” control now exports DEMO data only, as explicitly authorized. Its tooltip identifies the scope: current status tab, applied filters and search, all pagination pages, all 18 business fields, regardless of checkbox/column selection or hidden columns. Filename: SEVAGO_Tu_choi_IN_DEMO.xlsx; worksheet: Từ chối IN - DEMO. Empty results export headers only. No approval workflow is enabled. No Production data was accessed or changed.

## Fresh verification — 2026-11-30

`python3 build.py`: PASS.
`node tests/print-rejections.cjs` against port 6191: PASS: exact 18-field order / 20 columns, status counts, badge colors, leading zeroes, decimal display, no worker avatar, title 56px, no secondary tabs, row 36px, enabled demo export with explicit scope tooltip, checkbox pruning on tab change, advanced filter empty result, mounted state preservation, Bag data independence, desktop 1440px and tablet 800px, no JavaScript errors.

Screenshots: `/tmp/sevago-print-rejections-desktop.png`, `/tmp/sevago-print-rejections-tablet.png`. Screenshots reviewed visually. Production validation remains UNVERIFIED. Demo XLSX download verified through browser and ZIP/XML inspection: 18 fields, 30 pending records plus header; filtered empty export contains header only. Worker leading zeroes and exact decimal strings survive as Excel text cells, avoiding numerical precision loss.

Safety checkpoint: `/tmp/sevago-print-rejections-checkpoint/` contains pre-edit module registration and build configuration. Existing uncommitted work preserved. No commit, push or deployment performed.

Fresh adjacent regressions: `tests/bag-weighing.cjs` (legacy entry on port 6191): PASS including disabled guards, selection, filter, mounted state and tablet geometry. `tests/master-table-playground.cjs` (default entry on port 6191): PASS in the preceding page implementation; not rerun for this export-only update. The new export control includes an icon to remain identifiable under the shared compact toolbar breakpoint.

## Export update — 2026-11-30

Existing XLSX writer reused via optional filename/sheetName metadata in bags-export.js; default Bag filename and sheet unchanged. No table/shared layout changes. Updated files: ../../../standards/PAGE_REDESIGN_STANDARD.md (new), AGENTS.md, src/modules/bags-export.js, src/modules/print-rejections-page.js, tests/print-rejections.cjs, this report, generated index.html and SEVAGO_Advanced_Data_Table.html.

Remaining business evidence needed: actual export authorization and data scope, Production units/precision, workflow eligibility, approval/rejection rights, foreign-record destinations and real source/API mapping. Demo details links remain local and read-only. These do not block the authorized demo.

Safety backup for this update: /tmp/sevago-print-export-checkpoint/. No Production API, push or deployment.

## Export update — Update 16, 2026-12-07

The list export moved from the Page Header to the shared Toolbar Export (default: Excel, filtered
data, all 18 columns). File name, sheet and content are unchanged. An empty result can no longer be
exported. Export permission is still UNVERIFIED.

## Shared Cell Renderer — HOTFIX 2026-12-15

Supersedes "without avatars" above. `Công nhân` is Shared Person (`semanticType: worker`)
with the known code and no name: `[000101]` and the default avatar. No name is invented.
Copy and XLSX export therefore contain `[000101]` instead of `000101`; search by `000101`
still works. Status colors, links and weight digits are declared in Schema.
