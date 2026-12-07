# Shared Summary Row — implementation report (2026-12-03)

Scope: GLOBAL_SHARED – TABLE_ONLY (Shared Advanced Data Table) + its demo in Component →
Master Table Demo. Contract: [Shared Components · Summary Row](../components/SHARED_COMPONENTS.md#summary-row--global_shared--table_only-2026-12-03).
Demo: [Table Features → Summary Row](../master-table/MASTER_TABLE_PLAYGROUND.md#table-features--summary-row--2026-12-03).
Checkpoint: `backups/checkpoint-adt-summary-row-20261203-165123` (engine, styles, host, page
adapter, playground, build artifacts, docs and prior test results).

## Audit

- No Summary / total row existed. Only two legacy config keys (`aggregate`, `scope`) remained
  in `defaultConfig`/`viewConfig` without any renderer; group rows show counts only.
- The engine renders one `<table>` (colgroup + thead + virtualized tbody) per isolated iframe;
  every row / cell / copy / selection handler is bound to `#body-rows` and `td.data-cell`.
- Pages configure tables through `SEVAGO_UI.createTable` / `SEVAGO_GRID_HOST.create`
  options, forwarded unchanged to the single engine.

## Implementation

- `src/grid.js`: optional Summary Row = a `<tfoot>` of the same table, created only when the
  Page Configuration sets `showSummary: true` (default false). Cells keyed by Column ID from
  the same visible column window (pins, widths, order, visibility, virtual tracks). SUM /
  COUNT / AVG / MIN / MAX / Custom / None per column; scope Page / Filtered / All stated in
  the label; source `aggregate(request)` for partial (server-side) data, never the loaded page;
  loading / empty states; optional group subtotal rows; `setSummary`, `getSummary`,
  `snapshot().summary`; sticky rows never hide the focused / last record.
- `src/grid.css`: 36px, `#E4EEEC`, 600, sticky bottom, pinned cells, virtual-column grid,
  state overlay starts below the row.
- `src/modules/playground-page.js`: Table Features → **Summary Row** case with Demo Controls
  (Show default OFF, Sticky Bottom, Label, Summary Columns, Aggregation, Scope, data state).
- No other page, Master Layout, Sidebar, host adapter or shared component changed; no
  business page enables the row. `build.py` (concurrently edited by another session for the
  icon system) was not modified.

## Verification (fresh, Chrome headless)

New: `tests/summary-row.cjs` **12/12** on the final build (placement / default OFF, UI
standard and alignment, sticky + last row + keyboard, horizontal scroll / pin / resize /
reorder / visibility, filter + search, pagination + scope, Group By + subtotals, Demo
Controls incl. OFF = −36px, empty / loading, selection / range / copy unchanged, default-off
Page Configuration + refresh + source aggregate, column virtualization).

Regression — every suite run on the old build (baseline) and the new build gave the same
result except where the test was intentionally updated:

| Suite | Baseline | After |
| --- | --- | --- |
| grid-ui-refinements, grid-row-numbers, grid-adapter, module-business-regression (legacy) | 16, 6, 5, 6 pass | same |
| master-table-playground | 9/9 | 9/9 (5 primary tabs kept) |
| master-table-v12 | 15/15 | 15/15 (one flaky Saved View click on a single run, 15/15 on two reruns) |
| conditional-formatting, smart-cell-preview, advanced-filter-ui | 10, 11, 10 | same |
| adaptive-multi-tags, person-cell, multi-value-search, fixed-image-modal | 8, 14, 8, 4 | same |
| print-rejections, returns-page, shared-icons | 2, 3, 12 | same |
| grid-smoke, grid-acceptance, grid-edge-cases, grid-final, column-selection, adaptive-width, barcode-preview, global-image-preview, master-layout-api, module-shell, manufacturing-execution, bags-page, bag-fields, bag-nested-tabs, bag-toolbar, bag-weighing, launcher-component | pre-existing failures | identical counts |

Built `index.html` and `SEVAGO_Advanced_Data_Table.html` are byte-identical to the tested
candidate. No commit, push or deployment.
