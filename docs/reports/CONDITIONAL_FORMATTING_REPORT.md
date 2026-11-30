# Conditional Formatting Rule Manager — delivery and verification

Date: 2026-11-30. Scope GLOBAL_SHARED. Existing shared engine, no production access,
backend/API modification, deploy or push. Source/docs pre-change backup:
`/tmp/sevago-before-rule-manager.tgz`. Prior uncommitted v1.1/v1.2/Preview work preserved.

## Initial audit

| Surface | Initial status | Change |
| --- | --- | --- |
| Typed matching engine | EXISTING | Reused Advanced Filter operators/matches; no parallel matcher engine |
| Multiple rules / draft Apply | PARTIAL | Existing create form + delete list becomes editable manager |
| Cell background | CONFLICT | Existing matching retained; old inner text tint removed to meet background-only/selection protection |
| Row scope | MISSING | Uniform pinned/body/utility/actions backgrounds |
| First-match precedence | PARTIAL | Extended from same-field lookup to ordered row/cell overlaps |
| Rule IDs / priority drag | MISSING | Normalized stable IDs; native panel-only drag |
| Color UI | PARTIAL | Three semantic choices replaced by eight shared pastel swatches |
| Typed values / validation | PARTIAL | Correct inputs/selects, bounds/date/value validation |
| Smart Color | MISSING | Deterministic draft-only palette cycling |
| Saved Views | EXISTING | Existing rules serialization reused; compatible scope/color/ID migration |

Engine impact was reported before editing: keep typed matcher and View store, extend
only rule normalization/scope/priority/background painting and shared popover UI. No
separate table or per-page formatting engine. More now exposes rules as a common display
tool alongside Views/layout reset, including pages with legacy business-tool allowlists;
explicit conditionalFormatting.enabled:false can hide it. The demo Admin gate remains.

## Implementation and API

Manager header: title, priority help and Smart Color; body: multiple editable horizontal
rules + Add, independently scrollable; footer: Clear All, Cancel, Apply. Responsive wrap
is restricted to the popover. Palette and root remain viewport-bounded and anchored to
More. All component styles follow the current controls, typography, spacing and radii.

Rule shape: `{id,field,op,value,scope:'cell'|'row',color}`. Eight allowed pastel color keys:
red/orange/yellow/green/blue/purple/pink/gray. Legacy warning/success/info map to
yellow/green/blue; missing scope defaults to cell. IDs persist through editing/drag.
Shared typed matcher resolves records, not rendered DOM. For each cell, first matching
row-scope or matching-field rule wins. No color blending. Hidden fields remain usable
condition sources; missing fields are removed on config/View reconciliation.

All edits, palette/Smart Color changes, clear/delete and reorder stay draft until valid
Apply. Cancel/X/Escape/outside discard. Apply only updates rules + display, without a
source reload, query reset or selection mutation. Smart Color changes colors only.
Number/date ranges validate order; empty required values are rejected. Boolean true/false
and empty operators omit value. Overdue appears only with a valid explicit
`conditionalFormatting.referenceDate:'YYYY-MM-DD'`; no inferred business deadline/clock.

Configuration/API, migrations, type semantics and limitations: SHARED_COMPONENTS.md.
Visual/interaction specification: UI_SPECIFICATIONS.md. Acceptance: MASTER_TABLE_CHECKLIST.md.

## Fresh browser evidence

10/10 scenarios PASS in `tests/conditional-formatting-results.json` (Chrome headless):

1. Draft validation, cell-only coloring, numeric control and preserved text/link colors.
2. Row scope across pinned/body/utility/actions; first-match overlap and real native drag.
3. Add/edit/delete/clear, Smart Color, palette selected state, Cancel/X/outside discard.
4. Text/number/date-range/overdue/select membership/Boolean; filter state isolation.
5. Active row, range, columns and checkbox precedence; deselection restores exact color;
   Preview stays white/blue, all data rows measured at 36px.
6. Search/filter/sort/group/virtual scroll and layout-only reset retain formatting.
7. Saved View restore, stable IDs/legacy colors, page/user isolation, hidden/removed fields.
8. Desktop single-line rule geometry, 18-rule scroll, palette and bounded tablet resizing.
9. 50-column virtualization: row rule evaluated on field outside DOM; revealed cells keep color.
10. Real Bag weighing More entry works; rules do not leak into the Bags page.

Regression suites freshly rerun during this change, final runs PASS:
master-table-v12 all (15 P0 scenarios), smart-cell-preview (11 scenarios),
grid-ui-refinements, column-selection, adaptive-width, grid-adapter,
master-layout-api, module-shell, manufacturing-execution, launcher-drawer,
bags-page, bag-weighing, bag-nested-tabs, bag-toolbar, bag-fields,
grid-row-numbers, module-business-regression. No page JavaScript errors.

Build: python3 build.py. Source syntax, git diff --check and generated HTML equality
checks pass. Desktop/tablet Rule Manager screenshots were visually inspected. No new
reference images were attached, so no Lark pixel-level equivalence is claimed.

Existing wide-table benchmark rerun (60/1,200/10,000 × 50, no formatting rules) retains
36px rows and windowed DOM counts. At 10,000 records: 35 rendered rows, 525 data cells,
2,264 DOM elements. Raw after JSON and refreshed v1.2 report retain timing/heap caveats.
This is a local descriptive run, not a guarantee or a many-thousand-rule stress benchmark.

Generic ui-ux probe at 1024/1440 reports existing shell/design differences (scrollbar,
sidebar gaps, native controls, footer size), low contrast for search placeholder/empty
marker/header role, and a missing favicon. These protected tokens/shell choices were not
changed by this component task. Evidence: /tmp/sevago-rule-probe/report.json. No full
accessibility or cross-browser PASS is claimed.

## Files changed in this update

- src/grid.js, src/grid.css: manager, normalization and shared background rendering.
- index.html, SEVAGO_Advanced_Data_Table.html: generated artifacts.
- tests/conditional-formatting.cjs and its JSON; freshly regenerated regression/benchmark JSON.
- ../components/SHARED_COMPONENTS.md, ../standards/UI_SPECIFICATIONS.md, ../master-table/MASTER_TABLE_CHECKLIST.md, CHANGELOG.md,
  this report; refreshed benchmark rows in MASTER_TABLE_V12_REPORT.md.

Other modified/untracked files in the working tree include preserved earlier tasks;
they are not attributed to this Rule Manager implementation.

## Actual limitations

Chrome headless verified; other browser engines UNVERIFIED. Frontend Admin role and
LocalStorage Saved Views remain prototype mechanisms. Palette is fixed to eight colors;
more rules reuse colors. Fallback source choices render at most 500 distinct options,
while existing selected values are retained. Overdue requires the explicit valid date
option; no dynamic date inference/timer or AI. Image/file custom viewers and unrelated
business actions remain unchanged. Master Layout, fixed density and data stay protected.
