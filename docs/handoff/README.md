# SEVAGO — Visual Design & Functional Handoff

Version 1.0 · original delivery 2026-12-02; Updates 01–08, 12–19 and 21 refreshed 2026-12-07.
The handoff builders write documentation only.

**Release policy (2026-12-22):** the Component Handoff is published only in a
[Weekly Release](WEEKLY_RELEASE.md) requested by the Product Design Lead. The sync commands
below prepare and test a release; they are not run against the live repository per change.

Open [SEVAGO_Visual_Design_Functional_Handoff.html](SEVAGO_Visual_Design_Functional_Handoff.html)
directly in Chrome/Edge. All runtime, fonts, photos, icons, source excerpts and
screenshots needed by the portal are embedded. No server/npm/Production API is needed.
Print / Save PDF prints the selected section; use browser print settings for paper size.

## Publish scope — Component Handoff build (2026-12-25)

The Component Handoff publishes Module Component content only: Shared Components, Component Demo pages and their
interactive states, Design Tokens / UI Specifications, Usage Guidelines, Acceptance Checklist and Component Release
Notes. Its embedded application is **`build/component-handoff-app.html`**, written by `python3 build.py` next to the
project build from the same shared sources (no fork, no second engine): Module Component only plus the component
fixtures that Shared Components / Component Demos read (Production Scope data, Excel export, Mock people / calendars /
Bags). No business module page, module definition, business Sidebar or launcher catalog. Business routes open Module
Component. The SEVA BOM website (`index.html`, GitHub Pages of the project) keeps the whole application.

```bash
python3 build.py                                     # index.html + build/component-handoff-app.html
cd docs/handoff/tools/component
python3 sync_component_scope.py FILE.html            # swap the embedded app, keep IDs / anchors / measurements
python3 sync_w53_release.py FILE.html [--measurements JSON]  # 2026-W53 Filter First Column Menu (C-16, C-18, QRY-05, C-02, M-01)
node ../../../../tests/component-handoff-scope.cjs FILE.html BEFORE.html
```

Every later Handoff sync embeds the Component Handoff build (never `SEVAGO_Advanced_Data_Table.html`).

## F. Form Fields — 2026-12-21

Component Handoff only: `F-01`–`F-12`, `FORM-01`–`FORM-03`. The demo mounts the real Form
Fields Demo page. Local and live files embed different application versions, so patch each
copy separately; do not use `publish.sh`, which overwrites live with the local file.

```bash
cd docs/handoff/tools/component
python3 sync_form_fields.py FILE.html
node measure-form-fields.cjs FILE.html /tmp/form.json
python3 sync_form_fields.py FILE.html --measurements /tmp/form.json
node ../../../../tests/form-fields-handoff.cjs FILE.html BEFORE.html
```

Keyboard Shortcuts (2026-12-22, D-01, A-10, G-01…G-03, "Phím tắt" view) use the same flow:

```bash
python3 sync_keyboard_shortcuts.py FILE.html
node measure-keyboard-shortcuts.cjs FILE.html /tmp/keys.json
python3 sync_keyboard_shortcuts.py FILE.html --measurements /tmp/keys.json
node ../../../../tests/keyboard-shortcuts-handoff.cjs FILE.html BEFORE.html
```

## Focused Primary Tabs / Sidebar sync — 2026-12-14

Primary Tabs remains44px with strip padding `0 12px`; Sidebar expanded width and
max-width are220px, collapsed56px. Component IDs `A-12`, `B-04` and feature `LAY-03`
retain their existing anchors. Existing variants, tooltip, flyout and keyboard
behavior are preserved. Only related catalog fields and geometry measurements change.

For this hotfix, preserve each delivery's embedded application version and run the
focused generator rather than rebuilding unrelated sections:

```bash
python3 docs/handoff/tools/component/sync_layout_hotfix.py INPUT.html
node docs/handoff/tools/component/measure-layout-hotfix.cjs INPUT.html /tmp/layout-measurements.json
python3 docs/handoff/tools/component/sync_layout_hotfix.py INPUT.html --measurements /tmp/layout-measurements.json
node tests/component-handoff-layout-hotfix.cjs INPUT.html /tmp/layout-checks
```

[Fresh focused evidence](validation-artifacts/layout-hotfix-20261214/).

## HOTFIX 28.1 — Column Header icon row

Label, Pin, Filter, Sort and Dropdown share one centered row in 36px and 59px headers.
[Evidence](validation-artifacts/header-icons-hotfix281/).
[Fresh71-check verification](../reports/COLUMN_HEADER_ICON_HOTFIX28_1_20261208.md).

## HOTFIX27.1 / UPDATE28 — Shared Column Structure

Column Management and native Header read one view structure. Default Demo is Flat36;
genuine groups use23+36=59 Header with native rowspan/colspan and sticky/virtual tracks.
Real Create/Rename/Ungroup/Add/Move/Remove actions live in V2 menus. Group pinning is
atomic; the narrow app popup can portal without changing Layout. Hidden columns,
Page protections, records,Row Grouping and Saved Views are preserved. The old external
24px band is removed. [Report](../reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md) /
[Evidence](validation-artifacts/column-structure-update28/).

## UPDATE 27 — Column Management V2

Both Handoffs embed the actual shared V2 panel and its existing Column State adapter:
280px/tree groups/Eye/222px More/drag preview/auto-scroll, Rounded16px and local75-glyph
font. Header/Footer remain fixed; column-only edits retain query/filter/sort/group/
selection. Component demo covers4/50/56/grouped/required/pinned schemas.
[Report](../reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md) / [Evidence](validation-artifacts/column-management-update27/).

## Update25 — Toolbar Icon Assets, 2026-12-08

Shared Toolbar tools use the exact Material Symbols Rounded mapping through Shared
Icon,16px / FILL0 / weight400 / grade0 / opticalSize20 / currentColor. The official
local subset adds4 glyphs; controls/layout/states/tooltips/counts and interactions stay
unchanged. Existing Sidebar/menu/Row Action aliases remain unchanged.
[Evidence](validation-artifacts/toolbar-icons-update25/) /
[Report](../reports/TOOLBAR_ICON_UPDATE_25_20261208.md).

## Update24 — App Launcher simplification, 2026-12-08

Application tiles show only the unchanged Icon and centered Title (max2 lines with
ellipsis), gap8px, intrinsic compact item height. Description stays in registry data,
Search and full native Tooltip. The4-column grid, grouping, access/navigation, header,
Search input and footer are preserved. Both handoffs embed the current shared source.
[Evidence](validation-artifacts/app-launcher-update24/) /
[Report](../reports/APP_LAUNCHER_UPDATE_24_20261208.md).

## Update23 — Pagination Button Size, 2026-12-08

Both HTML handoffs use shared24×24px nonshrinking pagination buttons, centered16px
icons/labels,4px gaps and a24px Page Size control with intrinsic/hug width. Footer40px,
padding8px 0 0, radii/colors/states and pagination callbacks remain unchanged. Measured
snapshots now capture the outer Page Size control and individual button/icon geometry.

[Evidence](validation-artifacts/pagination-size-update23/) /
[Implementation report](../reports/PAGINATION_SIZE_UPDATE_23_20261208.md).

## Update 21 — Shared Table Search, 2026-12-07

Search filters records on all pages; pasted lists append and are managed from the chip.
[Evidence](validation-artifacts/table-search-update21/), [report](../reports/TABLE_SEARCH_UPDATE_21_20261207.md).

## Update 19 — Table Loading State, 2026-12-07

One Shared Loading Spinner in the table body; Refreshing keeps the rows.
[Evidence](validation-artifacts/table-loading-update19/), [report](../reports/TABLE_LOADING_UPDATE_19_20261207.md).

## Update 18 — Tag / Badge ellipsis, 2026-12-07

Tags shrink with their column and end with `…` inside full padding.
[Evidence](validation-artifacts/tag-ellipsis-update18/), [report](../reports/TAG_ELLIPSIS_UPDATE_18_20261207.md).

## Updates 16–17 — Table Export and Column Filter, 2026-12-07

Toolbar Export replaces the More entry and the Print Rejections header button. Column Filter
(column menu → Lọc theo [Tên cột]) edits the same conditions as the Advanced Filter; a Primary
icon marks filtered columns only (Update 17.5). Both popovers are captured in the handoffs.
Reports: [Export](../reports/TABLE_EXPORT_UPDATE_16_20261207.md), [Column Filter](../reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Update 15 — Adaptive Row Actions, 2026-12-07

Both handoffs describe the shared Actions column: display rules for 0–many actions, 46 / 76 /
108px widths, per-record rules and the More Menu, with captured component and menu.
[Evidence](validation-artifacts/row-actions-update15/), [report](../reports/ROW_ACTIONS_UPDATE_15_20261207.md).

## Update 14 — Table Footer padding, 2026-12-07

Footer padding is `8px 0 0` (supersedes the 8px of Update 12): Record Count and Pagination
align with the table edges. Height 40px and 24px controls unchanged. Both handoffs refreshed.

## Update 13 — Page Header & Toolbar alignment, 2026-12-07

Page Header is 48px / padding 8px 0 (Update 13; UPDATE 29 briefly used 56px). Component's Demo Controls moved
to the Page Header Action Slot. Toolbar: Left Group (Filter, Sort, Group, divider, Search) and
Right Group (Columns, Saved Views, divider, Refresh, More) flush with the table's right edge.
Rules, measured styles and screenshots are refreshed in both HTML handoffs.
[Evidence](validation-artifacts/page-header-toolbar-update13/),
[report](../reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).

## Updates 06–08 — Shared Toolbar & Page Header, 2026-12-07

Both handoffs use the current shared source. Toolbar: canonical compact order,
independent Saved Views/Refresh, headerless More, existing export/reset handlers.
Date/status shortcuts live in Advanced Filter; roles/states in Component Demo Controls.
Page Header: 48px border-box/padding8/0, semantic Title16/24, optional Scope/actions32,
title–scope gap12/actions gap8. Update 08 supersedes the earlier 40px title-area rule.
Original business buttons move once from Toolbar to Header with callbacks/guards;
Bag Scope moves beside Title. Contextual/row actions stay in place. Component → Layout
Test offers all four Header variants with explicit demo controls. No new business data.

Evidence: [Toolbar](validation-artifacts/toolbar-update06/) /
[Header](validation-artifacts/page-header-update07-08/). Reports:
[Update 06](../reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md) /
[Updates 07/08](../reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md).
Earlier entries describe their own milestones. Footer Update 12 was supplied separately
by concurrent work and is retained; it is not attributed to Updates 06–08.

## Update 12 — Shared Table Footer & Pagination, 2026-12-07

Footer is now 40px border-box with 8px padding and full width; pagination area, page
buttons and Page Size are 24px high and vertically centered. Typography, colors, control
widths, counts and pagination logic are unchanged; the table viewport gains 8px. Footer and
Pagination rules, measured styles and screenshots are refreshed in both HTML handoffs.
[Evidence](validation-artifacts/table-footer-update12/),
[report](../reports/TABLE_FOOTER_UPDATE_12_20261207.md).

## Update 05 — Shared Secondary Tabs padding, 2026-12-07

Secondary container now uses 8px padding and 48px height. Item remains 32px with
unchanged gap 10px, typography, padding, radius and interaction states. Full-width
stretch and Primary Tabs 44px remain unchanged. The following Toolbar has only its
existing 8px content inset; no extra spacer/margin. Both HTML handoffs, Secondary
specification and measured snapshots/styles are refreshed.

[Fresh evidence](validation-artifacts/secondary-tabs-update05/): 24 page/viewport
states, 5 interaction states, 3 tab visibility cases and 107 passing regression groups.
The Bag nested-tabs test now asserts 48px container / 8px padding while retaining
32px item, 10px gap, full-width and keyboard checks. Earlier update entries describe
their own checkpoints. [Report](../reports/SECONDARY_TABS_UPDATE_05_20261207.md).

## Update 04 — Shared Primary Tabs height, 2026-12-07

Shared Primary container/items now use 44px height, item padding `10px 16px` and
unchanged 14px/20px typography, horizontal sizing, colors, active underline and
interaction behavior. Secondary Tabs remains 56px with 32px items / 12px padding.
The current runtime snapshot, Primary specification and measured screenshots/styles
are refreshed in both HTML handoffs.

[Fresh evidence](validation-artifacts/primary-tabs-update04/) covers 24 page/viewport
states, 5 interaction states, 3 visible/hidden tab cases and 107 passing regression
groups. The Bag Toolbar test now asserts the requested 44px instead of its old 48px
fixture. [Report](../reports/PRIMARY_TABS_UPDATE_04_20261207.md).

## Update 03 — Table content and Toolbar spacing, 2026-12-07

Advanced Data Table `.content` uses 8px padding and `.toolbar` uses margin `0 0 8px`.
The engine stylesheet owns both; iframe hosts inherit them and narrow screens use
the same values. Toolbar/Header/Row/Cell metrics are preserved. Both HTML handoffs,
Toolbar specification, runtime snapshot, source manifest and measured evidence are
refreshed. Runtime audit now captures Table Content explicitly.

[Fresh evidence](validation-artifacts/table-spacing-update03/): 21 states at
1440/800/390px. Final shared regression: 157 PASS plus 6 existing legacy assertions
that also fail on the pre-change checkpoint. The old geometry assertion now validates
the requested spacing delta instead of requiring the previous table coordinates.
Portal/interactions: 24 PASS / 0 FAIL. [Report](../reports/TABLE_SPACING_UPDATE_03_20261207.md).

## Update 02 — Shared Page Title / H1, 2026-12-07

At the Update 02 milestone (superseded by Update 08), the title used a fixed 40px container, 16px text,
24px line-height, zero margin/padding and vertical center. Existing font family,
weight and color are unchanged. The H1 component rule, screenshot/computed styles,
embedded runtime, responsive measurements and source excerpts have been refreshed.

[Fresh title evidence](validation-artifacts/page-title-update02/) covers 24 page /
viewport states plus 5 tab/configuration cases and 130 final regression groups.
The initial adaptive-width test measured midway through Sidebar animation; its
existing test now waits for the collapsed width and table fill. Initial logs remain
available. No application animation or table code was changed.

Portal validation: 11/11; interactions: 13/13, including offline demo initialization.
[Update 02 report](../reports/MASTER_LAYOUT_TITLE_UPDATE_02_20261207.md).

## Update 01 — Shared Data Layout padding, 2026-12-07

Both HTML handoffs are regenerated from the current application build. Main Content
specification, embedded runtime, measured snapshots and responsive padding now use
`0 8px 8px` for Shared Data Layout; specialized layouts retain their existing inset.
The visual handoff builder now embeds the avatar assets required by the current
Playground fixture so its standalone demos initialize offline. No fixture/application
runtime was changed for that documentation compatibility fix.

[Fresh before/after evidence](validation-artifacts/main-content-padding/) covers
24 states at 1440/800/390px, 110 regression groups and +16px/+8px table space.
[Implementation report](../reports/MASTER_LAYOUT_PADDING_UPDATE_01_20261207.md).
The original delivery/preservation records below remain historical evidence for
2026-12-02, rather than a claim that the application was unchanged in Update 01.

## Contents

153 individually navigable sections:

- 52 component specifications, including shell, layout, controls, popovers and modals.
- 46 table feature specifications and independent shared-runtime mini demos.
- 35 renderer sections, with raw source references, measured cell styles and fixtures.
- 9 UI state sections; 5 foundation inventories; responsive, source, findings and QC indexes.

Each section distinguishes actual measurements/source behavior from expected behavior.
Do/Don't diagrams are instructional examples, not claims of verified Production defects.
Shell screenshots and cell images are newly captured from this project. Historical
reports remain historical; they are not relabelled as fresh acceptance.

The portal embeds an unmodified shared-runtime snapshot for documentation demos.
It is not an application engine fork and does not replace any project component.
Mini-tables use documentation-only user/module/page/table identities. Shell demo
uses memory-only localStorage and disabled browser-history writes and blocks page/module menu navigation; it permits
launcher search/open/close, sidebar collapse and shell controls without loading
business pages. Demo Reset recreates the isolated demo configuration.

## Evidence and reproducibility

- [runtime-audit.json](runtime-audit.json): fresh Chrome 1440×1000 component screenshots,
  computed styles, cell metrics, four business-page title/padding checks and 800/390px probes.
- [catalog.json](catalog.json): section/token inventory and SHA-256 source manifest.
- [validation.json](validation.json): portal navigation, all section rendering, 35 cell
  demos, basic interactions, gallery geometry, responsive and offline dependencies.
- [interaction-validation.json](interaction-validation.json): real pointer/keyboard,
  query/configuration, export, performance-state and shell interaction checks.
- [validation-artifacts/build.json](validation-artifacts/build.json): isolated build
  output hashes match both existing generated HTML files byte-for-byte.
- [Playground regression](validation-artifacts/master-table-playground-results.json):
  fresh existing suite, 10 PASS; output redirected here to preserve existing test reports.

Tools live under `tools/`. They read application source and write documentation only:

```sh
# Serve the existing project if runtime-audit must be refreshed:
python3 -m http.server 6191 --bind 127.0.0.1
SEVAGO_TEST_URL=http://127.0.0.1:6191 node docs/handoff/tools/audit.cjs
python3 docs/handoff/tools/build_handoff.py
node docs/handoff/tools/validate.cjs
node docs/handoff/tools/interactions.cjs
```

The Node scripts use the documented local Playwright runtime. On another machine,
change that import to its installed Playwright package. HTML consumption needs none
of these tools. Source-file links require the repository; embedded excerpts work offline.
Clipboard permissions depend on the browser/file origin; keyboard copy and a paste
verification area are provided. Acceptance checkboxes are reader notes, not test PASS.

Fresh results: portal **11 PASS / 0 FAIL**, interactions **13 PASS / 0 FAIL**,
Playground regression **10 PASS / 0 FAIL**. These cover the documented test matrix,
not all Production workflows. [Preservation proof](validation-artifacts/preservation.json)
confirms 349 checkpointed files: only the authorized `docs/README.md` index changed.

## Findings / limits requiring follow-up

- Multiple Images is **PARTIAL**: current renderer hardcodes two thumbnails and
  calculates `+length−2`; `+0` / negative counts remain possible. Adaptive behavior
  is presented as expected, not functioning. No engine fix was made.
- Generic Number/Currency formats at most two decimals; no generic precision API.
- Dedicated Percentage, Time/Duration, Multi-user, generic Icon/Hierarchy renderers
  and per-record disabled action support remain missing/partial as catalogued.
- Formula/Lookup/linked references are display capabilities, not backend resolvers.
- Broken thumbnails have no universal fallback; image modal has its own Error state.
- Physical scanner validation, backend permissions, Production export scope and
  completeness of server search are **UNVERIFIED**.
- Some older documents retain Recruitment ownership/search notes superseded by
  Component ownership and optional search filtering. Both are recorded, not silently
  rewritten. Logistics icon retention is explicitly user-approved.
- Factory Monitor/Builder page-owned components are inventoried by source but are
  **not individually visually certified** by this table/design-system handoff. The
  pre-existing in-progress Factory Monitor 2 work is preserved.
- Not every transient/native control has a fresh computed-style capture. Such sections
  explicitly say SOURCE_AUDITED / missing runtime capture instead of inventing values.
- New request had no new reference-image attachments; no new Figma pixel comparison
  or Production validation is claimed. Fresh checks use Chrome only.

## Protection

Checkpoint: `/tmp/sevago-handoff-checkpoint-20261202/` (initial Git status and hashes).
Application source, generated HTML, UI, CSS, routes, tokens, data, business logic and
pre-existing uncommitted changes are preserved. Build was executed with writes routed
to `/tmp/sevago-handoff-isolated-build/`; no application artifact was regenerated in place.
Only `docs/handoff/` and the handoff link in `docs/README.md` belong to this delivery.


## HOTFIX27.2 — Toolbar popovers

Both generated Handoffs embed the same shared Floating Popover and original Toolbar
handlers. Six surfaces use Bottom Start,4px offset, live trigger, Shift/Flip and
available-height internal scrolling. Columns stays280px. No backdrop/layout shift;
active trigger, toggle/outside/Escape and owned submenu behavior are preserved.
[Implementation and verification](../reports/TOOLBAR_POPOVER_HOTFIX_27_2_20261208.md).


## UPDATE29 — Shared Page Header Action System

Current Header48px, Title16px, buttons32px/hug/padding6x12/icons16/gap8.
0/1/2/3/5/Responsive demo cases use original Button nodes and shared Bottom End/4px
Popover; max2 direct/one Primary; Secondary moves into Overflow first. No Table engine
or workflow replacement. [Report](../reports/PAGE_HEADER_ACTION_SYSTEM_UPDATE29_20261208.md).


## Full-cell Column Resize Handle hotfix — 2026-12-14

Existing C-03/C-04 demos and COL-02 keep their IDs/anchors. The same7px handle
follows the full Header Cell (36px single/child,59px rowspan2), including its
existing1px bottom border. Only resize CSS, related rules/variants and measurements
are synchronized; other embedded features remain unchanged.

```bash
python3 docs/handoff/tools/component/sync_resize_handle_height.py INPUT.html
node docs/handoff/tools/component/measure-resize-handle-height.cjs INPUT.html /tmp/resize-measurements.json
python3 docs/handoff/tools/component/sync_resize_handle_height.py INPUT.html --measurements /tmp/resize-measurements.json
SEVAGO_HANDOFF_FILE=INPUT.html node tests/resize-handle-height.cjs
```


## UPDATE38 — Shared Dashboard (2026-12-14)

Seven sections E-01…E-07 and two features DASH-01/02 are added in the existing
Handoff. No application Showcase Page. Demo values are explicit UI fixtures;
production Bag timestamps/permissions are not inferred from them. Existing sections
and anchors remain unchanged. The focused generator updates only Dashboard UI,
its required Number/Date/Scope dependencies,Home icon and its runner/catalog fields.

```bash
python3 docs/handoff/tools/component/sync_dashboard_update38.py INPUT.html
node docs/handoff/tools/component/measure-dashboard-update38.cjs INPUT.html /tmp/dashboard-measurements.json
python3 docs/handoff/tools/component/sync_dashboard_update38.py INPUT.html --measurements /tmp/dashboard-measurements.json
node tests/dashboard-handoff-update38.cjs INPUT.html /tmp/dashboard-checks
```

The existing full-build template also supports these sections; this delivery uses
the scoped generator so unrelated old application/data versions are preserved.


## Shared Toast — HOTFIX 2026-12-15

D-14 keeps its existing ID/anchor; the actual Shared Toast now supports four
semantic types,top44px,max480px,min48px,stack8px,3s Success,manual Error,dedup and
accessible dismissal. SEL-106 adds the corresponding copy-success acceptance.
Only these sections and the Toast runtime/runner extension are synchronized.

```bash
python3 docs/handoff/tools/component/sync_toast_hotfix.py INPUT.html
node docs/handoff/tools/component/measure-toast-hotfix.cjs INPUT.html /tmp/toast-measurements.json
python3 docs/handoff/tools/component/sync_toast_hotfix.py INPUT.html --measurements /tmp/toast-measurements.json
SEVAGO_HANDOFF_FILE=INPUT.html node tests/shared-toast-hotfix.cjs
```

This focused sync does not publish the still-unapproved UPDATE39 Master Record
Handoff. Existing Header/logo/layout/Icon/Dashboard sections remain intact.

## Shared Cell Renderer — HOTFIX 2026-12-15

C-06 and D-15 keep their IDs, anchors, demos and measurements; only their rules and
acceptance text change because the cell UI itself is unchanged.

```bash
python3 docs/handoff/tools/component/sync_cell_renderer_hotfix.py INPUT.html
```

## Row Actions by status — 2026-12-15

C-08 and ADV-06 keep their IDs and anchors. The embedded demo gets the shared rule, right
alignment and the "Theo trạng thái" option; only C-08 is measured again.

```bash
python3 docs/handoff/tools/component/sync_row_action_status.py INPUT.html
node docs/handoff/tools/component/measure-row-action-status.cjs INPUT.html /tmp/row-action.json
python3 docs/handoff/tools/component/sync_row_action_status.py INPUT.html --measurements /tmp/row-action.json
```
