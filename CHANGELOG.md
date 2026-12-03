# Changelog

## Shared Summary Row — 2026-12-03

- Optional Summary Row in the shared Advanced Data Table: `showSummary` default false, `<tfoot>` of the same table (36px, `#E4EEEC`, 600), per-column SUM / COUNT / AVG / MIN / MAX / Custom, explicit Page / Filtered / All scope, source aggregate for partial data, sticky bottom, optional group subtotals.
- Demo: Component → Master Table Demo → Table Features → Summary Row with live Demo Controls; no business page enables it.
- Contract: [Shared Components · Summary Row](docs/components/SHARED_COMPONENTS.md#summary-row--global_shared--table_only-2026-12-03).

## App Launcher / Component module — 2026-12-01

- Figma launcher layout and shared original application icon assets.
- Existing Master Table Demo moved to Component / Setting ERP with non-destructive Saved View migration.
- Manufacturing pages and shared table engine preserved; [validation](docs/reports/APP_LAUNCHER_COMPONENT_REPORT.md).

## Shared Multi-value Search — 2026-12-01

- Clipboard lists with preserved identifiers, OR/exact-code matching and compact value manager.
- Separate value/Cell/record counts; optional Search Menu filtering and cross-page navigation.
- Partial-source safety, cached matching, refresh invalidation and compatible demo export integration.
- Existing layout, read-only interactions and page-owned state retained.

## Master Table v1.2 — 2026-11-30

P0-only upgrade of the existing shared grid; Master Layout remains v1.0.

- Added scoped configuration-only personal Saved Views and current-name View menu.
- Split layout-only reset from full default View reset, preserving page defaults and
  confirming unsaved changes. Added panel count, panel drag and schema column locks.
- Completed keyboard Page/Cmd navigation and native Tab exit; retained keyboard ranges.
- Added typed quick filter, bounded nested AND/OR groups, draft-safe reset, missing
  operators, quick unsort, stable/custom ordering and sort-priority drag.
- Replaced simulated refresh with caller-owned manual reload, deduplication, stable-ID
  selection reconciliation, last-success timestamp and recoverable error state.
- Retained row virtualization; added conservative feature-flagged column windowing with
  real geometry tracks, pinned/grouped compatibility and ID-based selection/copy.
- Added browser acceptance, regression and before/after 60/1,200/10,000-record benchmarks.

No production backend changes, realtime, shared-user Views, inline editing, paste write,
fill handle, custom row density, new framework or duplicate table engine were added.

## Master Table v1.1

Adaptive/base/user width separation, fixed 36px density, column and Shift-column
selection, native header reorder and independent dropdown/resize interactions.

## Smart Expanded Cell Preview

- Exact live-cell width, body-bounded smart up/down placement and configurable 240px cap.
- Wrapped full typed content, preserved newlines, internal contained scrolling and active row.
- Live geometry/scroll synchronization, safe source dismissal and logical selection copy.
- Shared engine only; data rows remain 36px, read-only, with unchanged horizontal sizing.

## Conditional Formatting Rule Manager

- Shared multi-rule editor with stable IDs, scoped cell/row backgrounds, pastel palette,
  draft Smart Color and native panel-only priority drag.
- Typed filter operators reused; validation and optional explicit overdue reference date.
- Background-only rendering with selection precedence and Saved View/legacy migration.
- Read-only records, fixed 36px rows, adaptive width and Master Layout remain intact.

## Compact Advanced Filter Popover

- Lọc bản ghi header/help without X/divider; progressive AND/OR and compact row widths.
- Ghost Add/Reset/Cancel, lightweight nested groups and searchable schema field picker.
- Draft validation, body-only scroll and responsive trigger-anchored placement.
- Existing evaluator, source scope, Saved Views, counts and table geometry retained.
