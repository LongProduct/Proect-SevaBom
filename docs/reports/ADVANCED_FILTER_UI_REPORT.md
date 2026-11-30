# Advanced Filter Popover — compact UI refinement

2026-11-30 · GLOBAL_SHARED. UI refinement in the existing shared engine. No production
API/data actions, deploy or push. Before-edit source/docs backup:
`/tmp/sevago-before-filter-refinement.tgz`; prior uncommitted work remains preserved.

## Audit and changes

The prior popover always rendered a full-width logic control, equally flexible field/
operator/value controls, large outlined Add/Group actions, bordered group cards, header
X/divider and an Apply-only footer. The existing typed matcher and draft/group pipeline
were already working and were retained.

New surface: Lọc bản ghi + help; no header X/divider. Compact row: optional connector,
184px schema field, 112px operator, remaining-width value, neutral delete icon. Controls
are 32px with 8px gaps, existing shared fonts/radii/colors. Root logic is progressive;
a single condition has neither connectors nor AND/OR control. Groups keep independent
logic and two-level nesting, with indentation and light neutral lines/backgrounds.
Add/Group/Reset/Cancel are ghost actions. Simple-state Add Group is reached through an
ellipsis disclosure. Footer is reset left, cancel/apply right, separated by one light
border. Only the Body scrolls.

Schema fields have a searchable dropdown using mouse and keyboard. Existing native
`.f-field` selection/change hooks remain usable. Choice labels and full current values
appear in tooltips; source values absent from current choices are retained. No query is
written into the grid's Search. Nested picker Escape closes that picker first and
restores field focus; another Escape closes the outer draft.

Widths adapt from 640 to 720px by structure and clamp to the actual table Document.
Placement prefers Filter-trigger left/below, flips above when necessary and repositions
on resize. Table/toolbar geometry does not move. Narrow roots reduce field/operator
widths, with internal wrapping only below 480px to retain usable inputs.

Only UI-level draft validation was added: required values, finite numbers, valid calendar
dates, ordered ranges, field/operator validity and non-empty groups. Empty whole-filter
configuration is valid. Draft reset/cancel never mutates the applied configuration.
Apply uses the same config update/count/pagination path. Matching functions `operators`,
`matches`, `matchesFilters`, `sanitizeGroups` and `compute` were compared byte-for-byte
with the pre-edit archive: all unchanged. There is no new Filter Engine or API schema.

## Fresh browser acceptance

`SEVAGO_TEST_URL=http://127.0.0.1:6191 node tests/advanced-filter-ui.cjs`

10 scenarios PASS in tests/advanced-filter-ui-results.json, Chrome headless:

1. Empty/single states, title/help, no X/full-width logic/connector, ghost Add.
2. 32px alignment and exact desktop widths; AND/OR connectors and hidden logic retention.
3. Mouse/search/arrow/Enter/Escape field picker; original Select hooks.
4. Group creation from simple state, compact two-level indentation, independent OR,
   unchanged expected result count (21 of 60 fixture records).
5. Number/date range, membership and Boolean controls; invalid/missing values disable
   Apply; full display-label tooltips; draft does not change the 60-record result.
6. Draft Reset, Hủy, Escape/outside cancellation; count, Saved Views and page restoration.
7. Column Quick Filter shares the compact surface and focuses its typed value;
   formatting and table row boxes stay unchanged, with 36px rows.
8. 16 conditions, Body-only scrolling, stable footer, left trigger alignment and tablet
   viewport bounds/resize.
9. Near-bottom trigger opens upward, including a shorter viewport resize.
10. Actual Danh sách bag: searchable assigned-worker field + operation condition;
    Hủy preserves the complete page snapshot, scope and status.

Visually inspected screenshots: /tmp/sevago-filter-single.png,
/tmp/sevago-filter-groups.png, /tmp/sevago-filter-tablet.png and the real page capture
/tmp/sevago-filter-bags.png. Image #1 was treated as current SEVAGO UI; Image #2 as a
layout/interaction reference. SEVAGO branding/components are retained. The Lark AI input
was not copied, as explicitly excluded by the request. No pixel-identical Lark claim.

## Regression and build

Fresh final runs passed: master-table-v12 all (15 scenarios), conditional-formatting
(10), smart-cell-preview (11), grid-ui-refinements, column-selection, adaptive-width,
grid-adapter, master-layout-api, module-business-regression, module-shell,
manufacturing-execution, launcher-drawer, bags-page, bag-weighing, bag-nested-tabs,
bag-toolbar, bag-fields and grid-row-numbers. No page JavaScript errors reported.

The P0 nested-group test now reveals Add Group via the new simple-state ellipsis before
clicking the retained #add-filter-group control; no expected query results were changed.
No old test snapshots are presented as new pixel comparisons. This task does not rerun
or claim new render-performance benchmark gains: compute/render algorithms are unchanged.

Generic UI probe ran at 1024/1440. It still reports existing protected shell/style issues
(scrollbar, sidebar gap, native controls, footer font), search-placeholder/empty-marker/
header-role contrast warnings, and a favicon 404. These were not changed in this focused
popover update. Probe report/images: /tmp/sevago-filter-probe/. These findings do not
constitute a new filter regression or an accessibility PASS.

Build: python3 build.py. Source syntax, whitespace and equality of the two generated
HTML files passed. All data rows remain 36px, widths remain adaptive and read-only.

## Files and limits

- src/grid.js, src/grid.css: shared filter UI, picker, placement and draft validation.
- index.html, SEVAGO_Advanced_Data_Table.html: generated build artifacts.
- tests/advanced-filter-ui.cjs and its JSON; tests/master-table-v12.cjs UI interaction
  adjustment; freshly generated regression JSON.
- ../standards/UI_SPECIFICATIONS.md, ../master-table/MASTER_TABLE_CHECKLIST.md, ../components/SHARED_COMPONENTS.md, CHANGELOG.md
  and this report.

Other working-tree modifications belong to preserved earlier work. No page/module data
or business source files were edited here. Other browser engines are UNVERIFIED. Native
calendar/multi-select controls retain existing browser behavior; the native multi-select
is compact 32px with internal scrolling. Source choice UI retains the existing 500-value
limit plus currently selected values; field-schema search itself is not truncated.
