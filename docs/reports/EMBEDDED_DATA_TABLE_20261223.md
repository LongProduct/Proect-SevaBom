# Embedded Data Table — Report, 2026-12-23

Scope: GLOBAL_SHARED + Component Demo. Status: **Pending Product Design review** (Weekly Release
status `IN_PROGRESS`; Handoff not updated). Checkpoint: `backups/checkpoint-embedded-20261223/`.

## 1. Existing components audit

| Need | Existing | Decision |
| --- | --- | --- |
| Table engine | `SEVAGO_GRID` via `SEVAGO_UI.createTable` → `SEVAGO_GRID_HOST` (one iframe per instance) | Reused as is; Embedded Mode = composition |
| Cells (Index, Text, Long Text, Reference, Number/Quantity/Currency/Percentage/Gold Weight, Date/DateTime, Status/Tag/Multi-tag, Person, Image/Multiple Images, Attachment, Boolean, Barcode/QR, Action) | `SEVAGO_CELL` registry (35 renderers) | Reused; STT = engine row-number column |
| Numeric | `SEVAGO_NUMBER` STD-NUM-001 | Reused through `numberFormat.semanticType` |
| Summary, Row Actions, Search, Filter, Sort, Group, Columns, copy, resize, pinning, keyboard, virtualization | engine | Reused |
| Image preview | `SEVAGO_IMAGE_PREVIEW` | Reused (no media menu needed) |
| Pagination | engine footer | Page sizes were hard-coded 50/100/all → additive option |
| States | engine `setDisplayState` | Copy hard-coded → additive `stateText` |
| Editing | engine is read-only; `SEVAGO_EDITABLE_LINES` is a separate simple editor | Editable variant uses `SEVAGO_FORM_FIELDS` + shared Record dialog |
| Master Record related table | fixed 300px `.sr-related-slot` | Unchanged; embedded table mounted through `onRelated` |

## 2–4. Reused / extended / new

- Reused: everything above, plus `SEVAGO_RECORD.button`, `SEVAGO_RECORD.dialogs`, `SEVAGO_TOAST`, `SEVAGO_UI.createDataPage`.
- Extended (additive, defaults unchanged): `src/grid.js` options `pageSizes`, `pageSize`, `stateText`;
  `src/shared-data-page.js` `createTable(…,{mode:'embedded'})` delegation and `SEVAGO_UI.createEmbeddedTable`.
- New (mandatory composition, no engine): `src/shared-embedded-table.js`, `src/shared-embedded-table.css`;
  demo `src/modules/embedded-table-demo-page.js`, `embedded-table-demo.css`.

## 5. API

See [SHARED_COMPONENTS.md § Embedded Data Table](../components/SHARED_COMPONENTS.md#embedded-data-table--embedded-mode-2026-12-23).

## 6. Changed files

`src/grid.js`, `src/shared-data-page.js`, `src/shared-embedded-table.{js,css}` (new),
`src/modules/embedded-table-demo-page.js` + `.css` (new), `src/modules/playground-page.js` (menu),
`src/modules/component-record-demo.js` (page registration), `build.py`, generated `index.html` and
`SEVAGO_Advanced_Data_Table.html`, `tests/embedded-table.cjs` (new) + results, `tests/form-fields-demo.cjs`
(menu list expectation), docs: SHARED_COMPONENTS, Component README, Embedded Table Demo page spec,
docs/README, CHANGELOG, WEEKLY_RELEASE, this report.

## 7. Demo cases

Read-only (+ Dialog context), Editable, Summary, Toolbar, Row Actions, Pagination, Product Detail Table,
UI States (11 states), Long Content & Overflow, Responsive & Stress Test — 29 embedded instances.

## 8. Build & regression (fresh, 2026-12-23)

`python3 build.py` OK. `tests/embedded-table.cjs` **17/17 PASS** (ET-01…ET-17: menu, mount, hug height,
numeric, summary, pagination, editable add/edit/delete/validation/read-only, row-action permissions,
11 states, Product Detail + image preview, dialog lifecycle, independent instances, 2,000 rows,
wide h+v scroll with pinning, 1024×600 / 768×1024 / collapsed sidebar, resize, keyboard).

| Suite | Result | Note |
| --- | --- | --- |
| shared-pagination-update23 | 7/7 | with HEAD baseline on :6425 |
| summary-row 12/12, shared-row-actions-update15 11/11, master-table-cell-types-update35 9/9, shared-cell-renderer-hotfix 9/9, master-record-update391 23/23, numeric-components 23/23, form-fields-demo 15/15, form-fields-standard 6/6, shared-loading-update19 7/7, planning 38/38, attendance-configuration 33/33, attendance-swap 20/20, master-table-playground 9/9, keyboard-shortcuts 12/12, global-image-preview 6/6 | PASS | |
| grid-smoke, grid-edge-cases (1/12), grid-row-numbers (0/6), master-layout-api (3/9), module-shell (2/15), shared-search-update21 (13/14), shared-page-header-actions-update29 (9/12), attendance-operations (41/42, TMK-21 real date) | FAIL | identical failures on HEAD 4adcdf0 built in a temporary worktree → pre-existing |

## 9. Known issues

- No inline in-cell editing or paste into rows (engine is read-only); editing is through the Form Fields dialog.
- Row Actions column keeps its configured width when all actions are hidden (read-only / disabled / history tables).
- One iframe per table: many tables on one page cost memory (29 instances in the demo work).
- Summary label shares the first data column; it is truncated when that column is narrow.
- Footer record count repeats the header count when the footer is shown.
- Callers should pass a stable `id`: column configuration is saved per id in localStorage.
- Render 3D / 4-View have no dedicated media type; they appear only as files in the image list.

## 10. Pending Product Design review

Section Header style (16px/600 title + count chip), selection strip (48px), default page sizes 10/20/50,
default maxHeight 560 for `pagination:false`, empty-state copy, dialog-based editing vs inline editing,
destructive action in More menu for editable rows, read-only empty action column.
