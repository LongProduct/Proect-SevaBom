# SEVAGO Master Layout v1.0 — Development Contract

This repository is a frontend ERP/MES prototype. This document preserves the detailed
contract previously held in Root AGENTS.md. Start at [AGENTS.md](../../AGENTS.md)
for scope-based reading; consult relevant sections here, not all reports/specifications.
Explicit user instructions and granted exceptions take precedence. Layout details are
owned by [Master Layout](MASTER_LAYOUT.md); component APIs by
[Shared Components](../components/SHARED_COMPONENTS.md).

## Fixed architecture

Global Header → Module Sidebar → Main Content → Page Title → optional Primary
Tabs → optional Secondary Tabs → Toolbar → shared Grid → conditional floating
Selection Bar → Footer/Pagination. Do not insert new wrappers, cards or summary
bars into this hierarchy without a concrete requirement.

Use `SEVAGO_UI.defineDataModule` for new configuration-driven data modules;
`SEVAGO_UI.createDataPage` + `SEVAGO_UI.createTable` for a custom module lifecycle.
Reuse `SEVAGO_SHARED_HEADER`, `SEVAGO_SHARED_SIDEBAR` and `SEVAGO_SHELL`.
Do not copy a table engine, sidebar, tabs, toolbar, footer or launcher into a module.
No new framework, project or independent HTML replacement is needed.

## Scope

- `PAGE_ONLY`: active page configuration, data, business logic, approved renderers/slots.
- `MODULE_ONLY`: active module's independent pages/navigation/business rules.
- `SHARED_ADAPTER`: minimal reuse/initialization adapter, backward compatible.
- `GLOBAL_SHARED`: explicit request/authorization for a core component or layout change.

The standardization task explicitly authorized adapter extraction and documentation.
It did not authorize redesigning existing pages or rewriting grid algorithms.
If a later task requires deep engine/interaction changes, report the concrete
impact before doing them. Do not infer that routine page configuration needs approval.

## Protected behavior and data

- Keep `src/grid.js` algorithms and `src/grid.css` interactions stable.
- 36px rows and leaf headers; read-only grid; full-value copy; ellipsis/overlay preview.
- Primary tabs: hug width, 48px. Secondary: width 100%, padding 12px all sides,
  32px buttons, total 56px; no reserved space when absent.
- Fixed 320px search, one-line toolbar: query tools left, column/view/refresh/More right;
  business actions in the Page Header.
- Preserve launcher 4-column drawer, animation, geometry, header and sidebar.
- Preserve both legacy ERP/Planned Order and Bag data, IDs and schemas.
- Each table owns its root Document, configuration, records, selection and shortcuts.
- Keep mounted DOM/state on module/page switches; no reload or unnecessary resets.
- Business actions, authorization rules and production scope belong to the page/module.
  Never inject Bag/Order-specific filters or records into a shared adapter.
- Do not wire a control to a fake action. Hide unavailable business actions; disabled
  controls must explain their real unavailable state. Frontend permissions are a demo.
- Keep existing IDs/compatibility class hooks until an explicit migration allows removal.

## Work and verification

1. Inspect current components/configuration and Git status. Create a backup or checkpoint.
2. Change only necessary source/configuration. Use shared APIs; do not edit generated HTML.
3. Run `python3 build.py`; it produces `index.html` and `SEVAGO_Advanced_Data_Table.html`.
   `backups/figma-v1/` is a required build input, not disposable history.
4. Run relevant regression suites and compare existing pages before/after any adapter work.
   See the commands and full matrix in `MASTER_LAYOUT.md`.
5. Verify no JS errors, no state/data leakage, no layout shift, and width/row-height alignment.
6. Report changed behavior, checks, and actual limitations. Do not label historical test
   reports as freshly rerun. Keep docs aligned with public configuration APIs.

Tests accept `SEVAGO_TEST_URL`. Use a free local port instead of stopping another app.
Playwright test imports currently use the local development runtime; see docs for portability.
Do not publish/deploy or send messages beyond user authorization. Existing GitHub Pages is
served from `main` at repository root; pushing `main` changes the public prototype.
The Component Handoff is published only in a Weekly Release requested by the Product Design
Lead; see [Weekly Release](../handoff/WEEKLY_RELEASE.md).

## Adaptive width and density (global shared standard)

All shared grids compute display widths to fill the actual container. Stored/configured
widths remain base/user widths; never persist computed growth. Utility columns stay
46px. Schema may set `flexGrow`, `fixedWidth`, `widthLocked`, `minWidth`, `maxWidth`;
instance option `adaptiveWidth.fallbackColumn` selects the last-resort fill column.
See ../components/SHARED_COMPONENTS.md for fallback and constraint behavior. Manual resize/auto-fit
marks a user width; reset restores growth eligibility. Existing saved widths differing
from schema defaults are treated as customized for backward compatibility.

Data rows and body cells MUST render at 36px in every state, including empty/sparse
sources, adaptive growth, resize, selection, hide/show and sidebar/window changes.
No auto row height, wrapping, vertical stretching, density/token/padding changes or
fake rows/columns. Keep existing leaf/group header dimensions and floating previews.
Run `node tests/adaptive-width.cjs` plus the shared regression matrix after width work.

## Column selection and header interactions (global shared standard)

Header content click selects one entire business column; Shift-click selects a
contiguous visible range from the original anchor ID. Header content drag reorders
only its source column. Dropdown and right-edge resize remain independent hit areas;
never add a separate drag handle/icon or change header spacing. A 5px pointer threshold
rejects moved clicks; native HTML drag detection remains the reorder mechanism.

Keep selected column IDs/anchor separate from row IDs and cell ranges. Preserve column
selection through scroll, resize, pin/reorder and mounted page/module switches. Body
cell focus switches to cell selection; Escape clears column selection. Column-only
selection never opens row business actions. Highlight uses existing selection blue,
including empty cells, without opacity/text-color changes or per-cell outlines.
Ctrl/Cmd+C copies visible selected columns in display order for current-page records
(full values, TSV, filtered/sorted page source; Show All means all filtered records).
Keep 36px density, adaptive sizing, utility widths, grouping, menus and previews intact.
Regression: `node tests/column-selection.cjs` plus the shared regression matrix.

## Master Table v1.2 P0 contract

The authorized v1.2 upgrade extends the same engine; it does not authorize P1/P2,
inline editing, new layout rows, polling or production API changes. Keep row/leaf
height 36px, grouped band 24px, minimum data width 72px and utility widths 46px.

- Saved Views are configuration only, scoped by user/module/page/table and schema
  version. Never persist records, row IDs, column selection, focus/ranges or popups.
  Use the shared More/View menu, with the current name on the existing More control.
- Layout reset restores page-configured column defaults only. Full-view reset is a
  separate action; confirm loss of unsaved changes. Never delete records or Saved Views.
- Keyboard navigation runs only in the focused grid, ignores form/dialog controls and
  lets Tab follow native focus order. Preserve mouse/keyboard/column selection rules.
- Filter groups have at most two nested levels, with draft/apply semantics. Keep
  `config.filters` backward compatible. Scope/access must restrict the source before
  advanced AND/OR evaluation. Sort comparators/orders belong to schema, not Bag logic.
- Column panel drag handles and sort-item handles are allowed inside their popovers;
  never add one to a column header. Honor required/hideable/reorderable/resizable and
  fixed/locked-width schema constraints in menus, panel, drag and restored Views.
- Refresh is manual, deduplicated and caller-owned through `reloadData(context)`.
  On failure keep old records and last-success time. Do not clear query/layout state.
- Row virtualization is retained. Column virtualization is configurable and conservative
  by default: >=40 fields, Show All, >=1,000 filtered records. Explicit true/false
  overrides activation. Render only viewport/overscan/pinned/active/drag-source columns
  using real width tracks, without placeholder cells or columns. State/copy use IDs
  and records, not DOM text. Retain native dragged header nodes during horizontal scroll.

See ../master-table/MASTER_TABLE_CHECKLIST.md and ../reports/MASTER_TABLE_V12_REPORT.md for audit, acceptance and
fresh browser/benchmark evidence. Run `node tests/master-table-v12.cjs all`, the shared
regression matrix, `tests/column-selection.cjs`, `tests/adaptive-width.cjs` and
`tests/master-table-benchmark.cjs after` after v1.2 core changes.
