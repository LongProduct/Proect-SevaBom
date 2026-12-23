# Layout nhà máy — Factory Monitor / Phase 1

## Module / Page / Scope

> **UI V1.5 (2026-12-23, review):** cùng route này hiện hiển thị UI V1.5 — xem
> [LAYOUT_V1_5.md](LAYOUT_V1_5.md). UI Phase 1 bên dưới vẫn giữ nguyên và bật lại bằng
> `localStorage['sevago-factory-layout-ui']='v1'`.

Manufacturing Execution / Thực thi sản xuất, `factory-layout`, title Layout nhà máy.
Existing sidebar/menu/route retained: `#/apps/manufacturing-execution/factory-layout`.
PAGE_ONLY, 2D UI foundation. The explicit monitor brief replaces the table-only body
for this page; shared shell, title, components and all other pages remain unchanged.

## Reference / audit

[Business requirements](MES_Layout_Factory_Monitor_Requirements.md) copied without
content changes from the user-provided Downloads file. Read before implementation.
AGENTS and Page Redesign Standard followed. Existing factory page: placeholder,
MISSING. Shared shell/title/layout lifecycle and global modal portal: EXISTING and reused.
Monitor-specific canvas/data/panels: new page-local presentation, not a new shared engine.

## Configuration / hierarchy

Site → Unit → optional Line → WC → Seat. Six Units, four Lines and twelve WCs;
four WCs belong directly to a Unit. A Seat belongs to one WC. Chained scope inputs,
computed KPI counts and Layout Explorer reflect the selected scope. Scope labels use
codes/names; changing a parent clears subordinate scope and selection.

Page header actions: Giám sát, Chỉnh sửa, Toàn màn hình. Builder has a distinct
read-only structure presentation and a persistent Phase 1 explanation; it has no
layout-save, dispatch, assignment, drag mutation or creation controls.

## Layout JSON and semantic zoom

`SEVAGO_FACTORY_DEMO()` creates a deterministic independent source, version 1,
`coordinateMode: parent-relative`. Unit positions are world coordinates, Line
positions relative to Unit, WC relative to Line/Unit, Seat relative to WC. Renderer
projects copies to world coordinates without changing the source JSON.

Semantic presentation changes by zoom, not just CSS scaling:
- Below .65: Site Overview, Unit summary tiles and computed counts.
- .65 to below .9: Unit Overview, Line aggregate / direct-Unit WC aggregate.
- .9 to below 1.1: Line / Workcenter Overview, WC aggregate cards.
- 1.1 and above: compact Seat cards, separate HUMAN_ONLY and HUMAN_MACHINE content.
- Builder: read-only geometry/Seat structure regardless of monitor LOD.

Wheel/zoom buttons, pointer pan, fit-to-view, clickable minimap and explorer/aggregate
drill-down use the same page-owned camera. Zoom .16–2.5. Fullscreen uses the browser
Fullscreen API on this page; failure receives an explanatory status message.

## Seat, status and details

Seat cards show Seat code, Worker name or Machine code, runtime Worker overlay,
parent Bag count, runtime state and supplied demo elapsed time. Neutral/white card
surface; status dot/left border only: IN yellow, SETUP blue, ON green, OFF orange,
OUT gray. PLUGIN/PAUSE/PENDING and mixed/unset runtime use neutral. No new mapping
or multi-Bag priority policy. HUMAN_MACHINE Workers are runtime overlays, not editable
Seat assignments; no Worker overlay after OUT or on an idle empty machine fixture.

Hover is short (Bag code, supplied elapsed, quantity). Click opens the right Seat
Detail panel with scope/configuration, Worker/Machine and Master Data audit fields.
Parent Bag lists expand children only where present. Double-click Bag opens local
read-only Bag details using the existing SEVAGO_MODAL_PORTAL, not a Production route.
Closing overlays keeps selected Seat/camera. Empty Seat/Bag cases are represented.

## Search / filters

US-MS-03: one input, 300ms debounce, case/accent-insensitive matching including đ.
Line/WC/Worker/Machine code/name and Seat code use contains; MO uses exact/prefix.
Search is restricted to current demo scope. Dropdown result click/Enter focuses and
zooms, highlights matching Seats with yellow two-pulse outline and dims others to
20%. Previous/Next and N/total navigate results. Arrow keys navigate suggestions,
Ctrl/Cmd+F focuses input while page is active. Escape/clear resets highlights. Outside
click closes suggestions while preserving highlight per AC04. No results leaves the
camera/existing highlight unchanged. Unassigned resources open the appropriate
resource list instead of fabricating a location.

Status and resource-type filters dim nonmatching Seats. No mutation or business
selection/dispatch is triggered. No production authorization is inferred from filters.

## Resource panel

Closable panel with five actual read-only lists:
1. Công nhân rảnh: demo AVAILABLE + waitingDispatch; code/name, WC, Seat, idle-since,
   presence of Seat. Oldest idle-since first represents descending idle duration.
2. Máy rảnh: same explicit demo eligibility; code/name, Seat/WC, idle-since.
3. Máy chưa gán Seat: Seat null; minimal code/name/WC/Seat columns only.
4. Công nhân chưa gán Seat: Seat null; minimal code/name/WC/Seat columns only.
5. Tất cả công nhân: code order; code/name/WC/Seat, demo grade, Bag count,
   absence shown “Chưa xác minh” rather than deriving an HR attendance policy.

Site/Unit and current page scope apply before list filters. Line supports All,
specific Line and Ngoài Line; WC filter, code/name search and empty result state are
functional. No drag/drop assignment or fake save. Unspecified UC US-10/11 columns
are not invented beyond the identifiers/relationships needed for the demo.

## Demo / analytics / isolation

Three Sites (two populated, one empty), six Units, four Lines, twelve WCs, 72 Seats,
56 fictitious Workers, 36 Machines and 60 Bags (48 parents, 12 children). Counts are
computed from data. No real staff names, records or Production/API connection.
Elapsed/audit/grade values are fixed illustrative fixtures, not inferred business
formulas. Productivity section is explicitly UI concept without a metric/chart formula.

Normal/empty/disconnected scenarios are manually selectable. Disconnected banner and
retry only simulate UI state; no network connection is attempted. Monitor/Builder,
camera, scope, selection and panel state are cached on module/page switches. Search
shortcuts are suspended on page exit. No Master Table or other page state is touched.

## Not implemented / unverified / blockers

No external blocker for the authorized Phase 1 demo. Not implemented: real-time
WebSocket/SSE (<3s SLA), Production data freshness, retry backoff, backend permission
and role-scoped Site/Unit access, configuration creation/edit/save/duplicate/validation,
layout JSON persistence/import/export, resource assignment/unassignment/Swap/Dispatch,
production history and real Bag detail navigation. No business mutation is enabled.

BA questions in the reference remain unchanged: unique/Sequence/Org Unit details,
HUMAN_MACHINE/Swap contradictions, absent attendance derivation, missing US-10/11
columns, and mixed-Bag status priority. Unknown status colors stay neutral. Actual
productivity formulas and HR grades/asset hours require verified sources.

## Fresh validation — 2026-11-30

`python3 build.py`: PASS. `node tests/factory-monitor.cjs` (port 6191): PASS for
source counts, semantic overview/Seat rendering, direct-Unit WC, Seat selection,
Bag mother/child/modal, accent/debounced/keyboard/MO search, no-result preservation,
Escape reset, status dim, zoom/pan/minimap/fit, five resource lists/outside Line,
Builder read-only state, empty/disconnected/reconnect, mounted state, desktop/tablet,
fullscreen and no JS errors. CSS computed checks include shared title 56px and
unclipped 16px Worker row within compact Seat cards.

Fixture assertions: PASS unique Seat IDs, parent-relative coordinates within WC
bounds, four direct-Unit WCs. Screenshots reviewed: /tmp/sevago-factory-overview.png,
/tmp/sevago-factory-seat-detail.png and /tmp/sevago-factory-tablet.png.

Fresh adjacent regressions: returns-page.cjs, print-rejections.cjs, and
bag-weighing.cjs (legacy URL) PASS. No historical test report is claimed as rerun.

## Files / checkpoint

New: src/modules/factory-monitor-data.js, factory-monitor-page.js, factory-monitor.css;
tests/factory-monitor.cjs; this specification and supplied requirements copy.
Modified: build.py page asset/input list, manufacturing-execution.js page lifecycle,
generated index.html / SEVAGO_Advanced_Data_Table.html and module documentation index.
Shared source, engine, component implementations, tokens and previous page code remain
unchanged. Backup: /tmp/sevago-factory-checkpoint. No commit/push/deploy.

Final checks: explicit browser zoom assertions cover all four semantic levels;
PLUGIN/PAUSE/PENDING neutral fallback and unclipped compact card content PASS.
HUMAN_ONLY demo runtime is limited to IN/ON/OFF/OUT per the reference; machine
fixtures also cover SETUP and the unspecified-color states. `git diff --check`, JS
syntax checks, supplied-reference byte comparison, shared/previous page SHA-256
comparison and identical generated HTML comparison PASS.

## Shared Cell Renderer — HOTFIX 2026-12-15

Worker resource lists (Layout 1 and 2) merge code and name into one `Công nhân` Person
Cell. Seat details use Person for worker, creator and modifier. Layout 1 dates use the
shared Date / DateTime cell. Machine lists, filters, sorting and canvas are unchanged.
