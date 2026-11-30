# Master Table v1.2 — implementation and verification

Date: 2026-11-30. Scope GLOBAL_SHARED, P0 only. No deployment/push performed.

## Audit and implementation

The initial audit is retained in MASTER_TABLE_CHECKLIST.md. Keyboard range selection
and row virtualization already existed and were reused. Existing keyboard navigation,
column management, filters, sorts and unreachable legacy Views were extended. Quick
filter, scoped personal Views, layout-only reset, true manual-source refresh and
conditional horizontal virtualization complete the missing behavior. All code remains
in the original shared engine; module adapters only supply identities and data reloads.

Before implementation the working tree (including unfinished v1.1 column selection)
was preserved in `/tmp/sevago-before-v12.tgz`; the browser baseline is
`backups/pre-master-table-v12/index.html`. Neither backup is a portable Git checkpoint.

Engine impact was reported before Phase E: window only rendered columns while retaining
logical ID selection, full source copy, all width tracks and grouped/pinned geometry.
No framework or engine replacement. Page/module configuration and business scopes remain
owned by the page. Local UI filters are not an authorization system.

## Browser regression

Final P0 suite: **15 PASS, 0 FAIL** across phases A–E. Phase-specific regressions were
run before continuing. Fresh regression suites during this task:

- master-layout-api, grid-adapter, grid-ui-refinements, adaptive-width, column-selection.
- bags-page, bag-fields, bag-toolbar, bag-nested-tabs, bag-weighing, grid-row-numbers.
- module-shell, module-business-regression, manufacturing-execution, launcher-drawer.

These cover original master grid, Bags, Bag weighing, empty/sparse/wide data, grouped
headers, pinned/hidden columns, persistence/module switches and resize/selection. Browser
checks reported no JavaScript errors. The final P0 suite includes actual native drag,
keyboard/copy, error/retry, View lifecycle and off-DOM selection, not button existence.
36px rows are measured in DOM; adaptive-width tests check header/body/sticky alignment
and sidebar/window changes. Actual Bag weighing desktop/tablet screenshots and wide-grid
screenshot were visually inspected. No fresh pixel-identical whole-page comparison is
claimed: the approved current View name changes the existing More control.

## Performance benchmark

Chrome headless, 1,728 × 1,000 viewport; fixture 1,300px wide, 50 fields, grouped header,
pinned first field. Row virtualization is enabled in both builds; after uses the explicit
columnVirtualization flag to exercise all three record counts. Default auto gating is
separately tested. Times in milliseconds, single local run (not a performance guarantee).

| Records | Mount before→after | Show All | Scroll sample | Resize | Reorder | DOM elements | Data cells |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 60 | 97.3 → 56.9 | 11.4 → 6.8 | 39.9 → 31.9 | 8.8 → 9.2 | 18.4 → 7.4 | 4753 → 1776 | 1300 → 390 |
| 1,200 | 92.9 → 49.3 | 7.8 → 6.3 | 37.2 → 31.2 | 11.6 → 11.4 | 20.4 → 9.8 | 6186 → 2264 | 1750 → 525 |
| 10,000 | 126.2 → 94.0 | 12.5 → 8.2 | 38.8 → 31.4 | 12.6 → 14.3 | 22.2 → 10.7 | 6186 → 2264 | 1750 → 525 |

Scroll samples include two requestAnimationFrame waits, so they are not FPS. At 10,000
records, rendered data cells fall 70% (1,750→525), and total DOM falls about 63%.
Row heights are [36] in every sample. Mount/reorder/scroll improve in this run; resize
is slightly slower. Heap estimates are whole-page, non-isolated and do not establish
a reliable memory improvement. The after measurements were refreshed after the Conditional
Formatting Rule Manager change on the same fixtures. Raw results:
`tests/master-table-benchmark-before.json` and `tests/master-table-benchmark-after.json`.

## Changed files

- Core: src/grid.js, src/grid.css (also retain prior uncommitted v1.1 selection work).
- Adapters: src/shared-data-page.js; page reload provider: src/modules/bags-page.js.
- Generated build: index.html, SEVAGO_Advanced_Data_Table.html.
- Specifications: AGENTS.md, ../standards/MASTER_LAYOUT.md, ../components/SHARED_COMPONENTS.md,
  ../standards/UI_SPECIFICATIONS.md, ../master-table/MASTER_TABLE_CHECKLIST.md, CHANGELOG.md and this report.
- Tests: master-table-v12.cjs, master-table-benchmark.cjs and generated JSON results;
  bag-nested-tabs.cjs now uses the supported contains operator for a value absent from
  the current scoped Select choices; grid-row-numbers.cjs acknowledges reset confirmation.
- Fresh regression JSON is updated. Earlier column-selection test additions and visual
  reports remain preserved; historical visual reports are not new v1.2 evidence.

## Limits and integration boundaries

Personal Views use LocalStorage and demo user identity unless a real userId is supplied.
An optional persistence notification and data reload callback are available; account API,
server query/pagination, multi-user sharing and production reload are not configured.
The filter UI supports two nested group levels and renders at most 500 distinct choices;
logical filter values are not capped. Virtualization keeps complete in-memory records;
it reduces DOM work rather than data transfer. Native header drag across horizontal
windows is tested; no new automatic edge-scroll gesture was added. Other browser engines,
production permissions, scale/device connectivity and exact production weight formats
remain UNVERIFIED. Bag weighing business actions remain unavailable pending the separate
production/business specification; no fictitious weighing flow was introduced.

Build: python3 build.py. Source syntax and git diff whitespace checks passed; generated
HTML files are identical. Commands use SEVAGO_TEST_URL=http://127.0.0.1:6191 and the
existing local Playwright runtime. See ../standards/MASTER_LAYOUT.md for the regression commands.
