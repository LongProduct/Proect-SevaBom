# Smart Expanded Cell Preview — implementation and verification

2026-11-30 · GLOBAL_SHARED · existing shared engine. No production data or deployment.

## Delivered

Actual computed cell width, vertical-only wrapped expansion, smart down/up/larger-side
placement inside the Body, shared configurable 240px cap, contained internal scrolling,
full typed content and live geometry synchronization. Fully visible values focus without
expansion. Active row receives the existing selection blue without selecting row boxes.
Hidden/removed/occluded sources and range/column/drag/outside/Escape interactions dismiss
safely. Copy remains source/selection-based, including virtualization. Rows remain 36px.

Source changes are limited to src/grid.js and src/grid.css; generated index.html and
SEVAGO_Advanced_Data_Table.html come from python3 build.py. No table/adapter duplication,
page data changes, token updates or layout changes. Source/docs before this change are
backed up at /tmp/sevago-before-smart-preview.tgz, preserving prior uncommitted work.

## Browser acceptance

11/11 real Chrome headless scenarios PASS in tests/smart-cell-preview-results.json:
short value, 3 lines, 30 lines, unbroken 800 characters, tags, multiple references,
custom badges, avatar/person, top/bottom/constrained body, 72px resize, pinned fields,
window/container/manual resize, scroll, hidden/reloaded source, range/column/keyboard/
native header drag, Escape/outside dismissal, exact full copy, configurable 120px cap
and 50-column virtualization. Tests assert live bounding rectangles, no horizontal
overflow, row heights, unchanged table scroll height and internal wheel containment.

Shared regressions rerun during this change: master-table-v12 all (15 scenarios),
grid-ui-refinements, adaptive-width, column-selection, grid-adapter, master-layout-api,
module-shell, manufacturing-execution, launcher-drawer, bags-page, bag-weighing,
bag-nested-tabs, bag-toolbar, bag-fields, grid-row-numbers, module-business-regression.
All final suite runs PASS, no page JavaScript errors. bag-fields had a transient grouped
band alignment failure when many browser suites ran concurrently; its isolated rerun
passed without changing source or assertions. Earlier preview/hover tests were updated
only for the explicitly requested active-row and visible-source retention behavior.

Wide-table benchmark rerun with 60/1,200/10,000 × 50 fields retains 36px rows and windowed
DOM counts; raw results: tests/master-table-benchmark-after.json. This is a local single
run, not a performance guarantee. MASTER_TABLE_V12_REPORT.md contains refreshed metrics.

Visually inspected upward/internal-scroll Preview screenshots and root/tablet screenshots.
No new reference image was attached to this request, so no Lark pixel match is claimed.
Generic ui-ux probe at 1024/1440 reports existing shell differences from that skill's
standard (scrollbars, sidebar gaps, native controls, footer type), existing contrast
warnings on search placeholder/empty marker/header role and a missing favicon resource.
These protected shell/token choices were not changed by this focused component update.
Probe evidence: /tmp/sevago-smart-probe/report.json and images. These warnings are not
represented as new Preview regressions or a full accessibility pass.

## API and limits

See ../components/SHARED_COMPONENTS.md and UI_SPECIFICATIONS.md. maxHeight defaults to 240px and has
36px configuration floor; actual constrained height may be smaller. Custom renderers
that independently truncate values must honor expanded:true or provide renderExpandedCell.
Special image/file/button viewers remain their existing separate actions. An overlay
cannot keep both source edges if the source is partly behind a pinned/action column;
it closes rather than overlapping a neighbour. Menu/sidebar clicks follow outside-click
dismissal. Other browser engines are UNVERIFIED. No business flow or dark-mode redesign.

Build, JavaScript syntax, whitespace and generated-file equality checks completed.
