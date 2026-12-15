# SEVAGO Master Layout v1.0

Status: adopted as the shared development baseline. Reference: the existing approved
Advanced Data Table and Bag page, including the latest explicit tab-padding correction.
This is architectural standardization, not a visual redesign. The latest request did
not include new image attachments; the checked-in approved UI is the executable reference.

## Component hierarchy

| Order | Component | Owner / implementation |
| --- | --- | --- |
| 1 | Global Header | Existing shell DOM, `src/shared-header.js` configuration/slot facade |
| 2 | Module Sidebar | `src/shared-sidebar.js`, module menu configuration |
| 3 | Main Content | Existing shell sizing + `.sevago-data-content` for new modules |
| 4 | Shared Page Header | `SEVAGO_UI.createPageHeader` via `createDataPage`: semantic H1 + optional page Scope + existing page Actions |
| 5 | Primary Tabs, optional | Shared data-page composition; module supplies keys/labels |
| 6 | Secondary Tabs, optional | Shared composition; page supplies list and active key |
| 7 | Table Toolbar | Shared adapter reuses the engine's actual controls/listeners |
| 8 | Advanced Data Table | Single `SEVAGO_GRID` factory via isolated DOM host |
| 9 | Contextual Selection Bar | Existing engine bar, optional configured business actions |
| 10 | Footer & Pagination | Existing engine components; shared 40px footer (Update 12) |

Table state/records are not part of global shell state. Shared components do not own
production scope, order validation, status transition rules, or API authorization.

## Stable visual measurements

| Surface | v1.0 baseline |
| --- | --- |
| Brand | Existing `--brand`, #07554B |
| Font | Embedded Inter, existing type scale |
| Global Header | 56px, existing 8px/12px padding and 12px gap; Module Logo optical bounds/wrapper32×32px, normalized Header asset, contain, no shrink (HOTFIX2026-12-15) |
| Sidebar | Shared Sidebar V3.1: expanded width/max-width220px (HOTFIX 2026-12-14), collapsed56px; all shared `button.nav-item`40px, fill parent width, padding `0 8px` (Update22 supersedes the earlier level1 44px / footer56px). Legacy Sidebar unchanged. |
| Shared Data Layout content | Shared padding `0 8px 8px` (top/right/bottom/left: 0/8/8/8), all viewport sizes; specialized layouts retain their existing insets |
| Page Header / Title | Hug height, default48px with32px controls + padding `8px 0`; no fixed height/min-height/flex-basis (HOTFIX2026-12-15); semantic H1 16px/24px, weight/color unchanged; Scope/Actions 32px; title–scope gap 12px / actions gap 8px (Updates 07/08) |
| Primary Tabs | White, hug width, max-width100%,44px, padding `0 12px` (HOTFIX 2026-12-14), top radii8px, active underline (Update04) |
| Primary items | Hug, 10px/16px item padding, 44px height, 14px/20px, weight 500 |
| Secondary Tabs | White, fill width, padding 8px on all sides, 48px total (Update 05) |
| Secondary items | 32px, hug/left, 6px/12px padding, 10px gap, radius 6px |
| Secondary divider | Inset 1px divider; does not add height |
| Table content / Toolbar | Content padding 8px; Toolbar 32px, one row, Left Group / flexible space / Right Group, 8px control gaps; margin `0 0 8px` (Updates 03/13) |
| Search | Fixed 320px in the shared data-page adapter; never the flexible spacer |
| Quick filters | Configured date/status shortcuts in Advanced Filter; original values/handlers retained |
| Grid | 36px rows/leaf headers, 9px horizontal padding, existing grid lines |
| Column Header / UPDATE28 | Single36px; native Group23px + Leaf36px =59px; same Column Structure as Management and Saved Views; no external band |
| Utility columns | Engine STT 46px; Actions 46 / 76 / 108px by page configuration, 46px by default (Update 15) |
| Footer | 40px border-box, padding `8px 0 0`, full width; secondary text, counts left / pagination right at the table edges, controls 24px (Updates 12/14) |
| Pagination | Fixed24×24px buttons, icons16px, gap4px; Page Size outer height24px and hug width (Update23); Footer40px / padding8px 0 0 unchanged |
| Page sizes | 50 default, 100, Show All; virtualization retained |

The secondary item bottom inset is 8px; toolbar uses the shared content's 8px top inset,
with the divider between the two surfaces. No extra margins are inserted.
Primary and secondary tab strips scroll horizontally independently when needed.
No primary/secondary configuration means hidden elements of zero layout height.

## Global shell and extensions

The original header is never replaced. `SEVAGO_SHARED_HEADER.configure` supplies
module name/icon. `setSlot(owner, element)` attaches optional module content next to
the title without adding a wrapper or changing header geometry. Owners hide/close
slot overlays when their page/module deactivates. Bag-owned Production Scope now lives
in the Page Header left slot (Update 08), independently of Advanced Filter;
Layout nhà máy 2 reuses the same control (`SEVAGO_BAG_SCOPE.create` optional `levels`,
`options`, `path`, `id`) for its own Site → Tòa nhà → Tầng slot. Defaults are unchanged.

App Launcher stays in `src/shell.js` / `src/shell.css`: full-height left drawer,
4-column catalog grid, search, categories, active item, 60px normalized icons,
fixed header/footer, scrolling body, 300ms entry/240ms exit. Register catalog metadata
rather than rebuilding its DOM/CSS/animations.

Sidebar menu data contains `id`, `label`, optional `children`/`expandable`. Its state
is per module: active item, expanded groups, collapsed width and scroll position.

## Toolbar order and compatibility

Shared tool order (Updates 06/13). Left Group: Filter → Sort → Group → divider → Search.
Right Group, flush with the right edge of the table: Columns → Saved Views (name +
chevron) → divider → Refresh → Export (when enabled, Update 16) → More. Controls/icons/gap are
32px/16px/8px; dividers 24px. Search remains fixed 320px; on a narrow table the Left Group
scrolls and the Right Group stays in place (table ≤ 850px: shorter view name, ≤ 600px:
Saved Views icon only, ≤ 420px: the whole row scrolls as one line).
More is the shared headerless Dropdown Menu (260px, padding 4px, items 32px, radius 6px),
with conditional formatting, divider and reset table layout.
Outside/Escape close; no backdrop. Views uses existing per-user/page storage and handlers.
Configured date/status shortcuts live in Advanced Filter with draft/Apply semantics;
missing Bag creation date stays explicitly unavailable. Demo roles/display states live
only in Component Demo Controls. Legacy bootstrap retains its existing control layout.

Updates 07/08 move page business buttons into the Page Header right slot. The original
button DOM node, callback and guards are retained (adopted from the table Document),
not cloned. No page action is rendered twice. Selection/row actions remain unchanged;
Since Update 13 Demo Controls uses the same Page Header Action Slot. Pages without actions render no right slot.

## Current architecture audit

- `src/grid.js`: one factory, per-Document instances. No algorithm edits in this task.
- `src/grid.css`: existing interactions/tokens. No edits in this task.
- `src/grid-host.js`: same-origin iframe document isolation, same parent factory; no engine copy.
- `src/shared-data-page.js/.css`: extracted shared page, tabs, toolbar, grouped band,
  selection/action adapters and configuration-driven module helper.
- `src/shared-header.js`: facade over the original global header and optional slots.
- `src/shared-sidebar.js`: existing shared sidebar, unchanged.
- `src/shell.js`: existing routing/catalog/launcher; header updates now use shared facade.
- `src/modules/bags-page.js`: data/filter/scope/business config, custom cells and detail content.
- `src/modules/bags.css`: only production-scope-specific styles remain.
- Bag's 60 IDs, 56 data fields/58 total columns and status distributions are unchanged.

The engine still contains its pre-existing ERP schema/demo fallback for the legacy
bootstrap. This task does not remove that code: doing so would change engine startup
beyond adapter extraction. Custom instances receive explicit schema/data and do not
use that fallback. New module data/business rules must never be added to the engine.

Legacy compatibility surfaces are intentionally retained: the root ERP/Planned Order
page is catalogued under `recruitment`; `planning` remains a placeholder in the existing
catalog. This task does not relabel modules or claim that an unimplemented module exists.
Pending modules keep their existing placeholder presentation; newly implemented data
pages use the shared data-page/module helper. Do not clone the legacy root as a new engine.

## State and filtering

Keep source records separate from view configuration. Each module/page owns its data,
applied/draft scope, active primary/secondary keys and business logic. Each mounted
Table keeps filters, sorts, groups, search, widths/order/pins/hidden columns, page size,
selection and scroll. The module helper retains mounted page DOM and suspends inactive
controllers. No shared record array or singleton active-grid state is introduced.

Bag filter order stays access → applied scope → primary → secondary → advanced filters
→ sort → search → pagination → group/render. Search keeps only matching records (Update 21)
without rewriting them. Changing status resets secondary and pagination and prunes row
selection outside the new source; changing module does not reset table configuration.

## Scope and change control

`PAGE_ONLY`: config/data/business callbacks/renderers of one page.
`MODULE_ONLY`: module-owned navigation/pages/business extensions.
`SHARED_ADAPTER`: minimal configuration/initialization extensions with backward checks.
`GLOBAL_SHARED`: explicitly authorized changes to core layout/components/tokens/behavior.

This v1.0 extraction is authorized by the standardization request. No deep engine
changes are required or performed. Future algorithm changes need an impact report
before implementation. Routine authorized configuration work can proceed directly.

## Regression procedure

Create a Git checkpoint and capture the old UI before shared refactors. Serve the
repository from a free port (for example `python3 -m http.server 6173 --bind 127.0.0.1`).
Run `python3 build.py` after source edits. Existing static HTML continues to run offline.

Set `SEVAGO_TEST_URL=http://127.0.0.1:6173` when testing on a non-default port. The `.cjs`
files currently import Playwright from the local Codex runtime, so another development
machine must update that import to its installed Playwright package. No npm install
is needed to run the application itself. This task does not claim portable CI setup.

Required suites after shared adapter work:

- `node tests/master-layout-api.cjs`: config-only modules/pages, isolated roots/state,
  toolbar defaults, feature flags, actions, optional slots/tabs and cleanup.
- `node tests/grid-ui-refinements.cjs`: focus/range/copy/overflow/header/preview/row geometry.
- `node tests/module-business-regression.cjs`: row checks/Shift/select-all, validation,
  roles, column drag feedback/cancel, loading/empty/error and refresh.
- `node tests/grid-adapter.cjs`: multiple roots, copy/shortcuts, resizing, pointer release.
- `node tests/module-shell.cjs`: routes/Back/Forward, all state persistence, legacy parity,
  show-all/virtualization, launcher and offline standalone HTML.
- `node tests/manufacturing-execution.cjs`: sidebar, all existing pages, module isolation.
- `node tests/launcher-drawer.cjs`: drawer geometry, animation, backdrop, scrolling and tablet.
- `node tests/bags-page.cjs`: source/scope/status/table interactions/export/state preservation.
- `node tests/bag-nested-tabs.cjs`: independent status config, scope/filter combinations,
  footer/selection/reset, keyboard and 48px secondary geometry.
- `node tests/bag-toolbar.cjs`, `node tests/bag-fields.cjs`: toolbar/filters, all verified
  columns, grouped headers, widths, horizontal scrolling and XLSX.

`tests/master-layout-visual.cjs before|after` compares the local ignored checkpoint HTML
with the current artifact in seven states. Wait for font/image decoding, use the same
Chrome/viewport, and inspect any mismatch. Tiny corner raster differences are recorded
explicitly (not hidden by a broad pixel tolerance). Do not recreate the old baseline
from the refactored source. Results/report: `MASTER_LAYOUT_TEST_REPORT.html`.

## Adaptive column width — Flexible Width, Fixed Height

The shared engine computes horizontal display widths independently of records and
stored widths. A real container ResizeObserver updates header/body, pinned offsets and
grouped header measurements. Hidden columns do not consume width. Narrow containers
retain base widths and scroll horizontally; wide containers distribute surplus by
base width × flexGrow. STT/checkbox and Actions remain 46px, with Actions at the right
edge when fill capacity exists. No layout wrappers, spacer columns or fake cells.

User resize and auto-fit retain a separate customized flag. Reset removes that priority;
computed growth is never saved to a View. Legacy widths differing from schema defaults
are conservatively recognized as customized. Fallback may grow a customized column's
display without changing its stored width. Hard fixed/locked widths and maxWidth win;
if every visible column is fixed or capped, filling is mathematically impossible.
Configure a non-fixed fallback with sufficient headroom for pages requiring full fill.

Actual data row/body height stays exactly 36px, leaf headers 36px and optional grouped
native group row23px (multi-level total59px). Content remains one line with ellipsis; full content wraps only in the
existing floating preview. Adaptive width never changes fonts, padding, badges,
avatars, icons, row count, virtualization math or vertical density.

Validation: `tests/adaptive-width.cjs` checks rendered dimensions, base-width isolation,
resize/reset, overflow, hidden/fixed columns, sparse/empty data and grouped bands.

## Column selection and header interaction

The existing header has three independent hit areas: content (click/Shift-click select,
native drag reorder), dropdown (own anchored menu) and right-edge resize. No handle,
leading icon, wrapper, reserved padding or header redesign is introduced. Pointerdown
records the source ID/position; pointerup on the same content selects only if movement
stays below 5px and no drag/resize/control gesture intervenes. Native HTML dragstart
consumes the pending click; drop/end/cancel never issues a trailing column selection.
Focus enters an isolated document before the pending gesture is latched, so its host
pointer-release/blur bridge cannot swallow the first header click.

Column selection uses IDs plus an original anchor ID, independently of row IDs and
cell range state. Shift-click resolves the inclusive visible range in current column
order (both directions). Reorder moves only the dragged column and retains membership
by ID; resizing changes only its user width. Scroll, pin/hide/show and module/page
roundtrips preserve IDs. Hidden selected columns have no highlight/copy output until
shown again. Changing the legacy schema/view clears column selection; page reload does
not persist it. Body cell focus clears column mode; Escape clears it, including when
closing an open menu. Checkbox-selected rows remain independently selected.

Whole-column highlighting affects header and every rendered data cell, including blank
cells and newly virtualized rows. Use --cell-selection-bg; no per-cell border/shadow,
opacity change, text/badge/avatar recoloring or geometry change. Row-only action bars
and footer counting remain unchanged. Selection does not insert fake cells/rows.

Ctrl/Cmd+C copies visible selected IDs in current display order using full raw values
from the filtered/sorted current-page source (without column titles, STT, Actions or
group headings). Group collapse does not remove records from the page source. Show All
copies all filtered page-source records; virtualization never truncates output. Tabs
and newlines inside values use the existing TSV flattening. Cell/range copy is retained.

## Master Table v1.2 — P0 integration

This GLOBAL_SHARED implementation is an authorized extension of the v1.1 engine.
Master Layout v1.0 remains the layout standard. `SEVAGO_GRID.version` is `1.2`;
`SEVAGO_UI.version` stays `1.0` for existing composition clients.

Personalization uses the existing More control/menu; its label displays the current
View name. A nested shared View menu exposes system default, personal Views, new,
update, rename, duplicate, delete and personal default. No new toolbar row is added.
Only this approved More label and popover contents change visually; header, launcher,
sidebar, title/tabs, toolbar/search height/spacing, grid density and footer stay fixed.
Layout-only reset and full-default reset are distinct More actions. Width/order/pins/
hidden defaults come from the page's initial configuration, not only schema widths.

Column management uses the existing Columns popover, now titled Quản lý cột, with
visible count, search, handles inside the panel and full configuration reset. Header
content retains selection/reorder; menu and resize remain independent. Required columns
cannot hide; locked columns cannot move or resize. Layout reset preserves query state.

Query extensions use the same compute pipeline. Flat filters remain valid. Root AND/OR
combines root conditions and nested groups (max 2 levels). Closing the popover cancels
draft edits; reset edits draft only. Page scope/status tabs are never rewritten by the
filter UI. Quick filter opens/focuses a typed condition in that same popover. A 5px
positioned header dot marks active filters without consuming title width. Sorting is
stable, typed, schema-configurable and ordered by explicit priority; the existing
popover supports sort-item drag, without adding any header drag handle.

Refresh reloads only on explicit action/API call, deduplicates requests and preserves
config, valid page/scroll and stable-ID row selection. Failure retains previous data
and timestamp, gives feedback and permits retry. The page owns access/scope filtering.
The generic module helper reloads its spec source; Bag supplies its repository callback.

Wide-table windowing uses the same renderer, conditional CSS grid tracks and original
real column geometry. Unrendered columns are tracks, not spacer DOM columns/cells.
Pinned fields/utility cells stay rendered; grouped bands measure live headers and a
geometry event. Header nodes involved in a native drag remain mounted as the horizontal
window changes. Copy/ranges depend on logical IDs and page-source records, including
cells outside DOM. Row virtualization and the existing vertical overscan remain intact.

Acceptance, feature-by-feature status and benchmark caveats are recorded in
../master-table/MASTER_TABLE_CHECKLIST.md and MASTER_TABLE_V12_REPORT.md. v1.2 adds no backend, realtime,
shared-user Views, inline editor, paste writer, fill handle or custom row density.

## Main Content Padding — GLOBAL_SHARED, Update 01, 2026-12-07

Shared Data Layout content uses `--sevago-main-content-padding: 0 8px 8px`
(top/right/bottom/left: 0/8/8/8) on desktop and narrow screens. The single rule in
`src/shell.css` matches `.sevago-module-host .sm-content.sevago-data-content` and
mixed-content `.sm-content` hosts with a visible direct `.sevago-data-page:not(.fm-page)` child.
This includes Master Table Demo, configuration-driven data modules, Bag, Bag
Weighing, Print Rejections and Returns. It does not require page-specific overrides.

Mixed-content hosts opt out when switching to a specialized canvas or placeholder;
hidden mounted data pages do not retain the data inset. Generic shell content keeps
its existing `0 16px 16px` fallback; Factory Monitor/Builder, fullscreen and other
specialized layouts keep their existing spacing. Do not add compensating nested
padding/margins or alter the grid iframe's internal padding.

The existing ResizeObserver/adaptive-width logic fills the additional 16px of
horizontal space and 8px of vertical space. Base/custom column widths remain state,
computed flexible growth is not persisted. Header, Sidebar, shared titles, tabs,
toolbar, 36px rows, cell padding and footer retain their existing metrics.

Fresh verification and before/after measurements:
[Update 01 implementation report](../reports/MASTER_LAYOUT_PADDING_UPDATE_01_20261207.md).


## Page Title / H1 — GLOBAL_SHARED, Update 02, 2026-12-07

Historical Update 02 milestone, superseded by Update 08: the Page Title used a fixed
40px area and 16px text with 24px line-height. Current Header standard is56px in UPDATE29 below.
`src/shell.css` owns one rule for `.me-workspace .me-page > h1` and
`.sevago-module-host .sevago-data-page > h1`, covering MES, Master Table Demo and
configuration-driven modules. `flex: none`, zero margin/padding and `display: flex;
align-items: center` prevent shrinking, align text vertically and eliminate space
between the title and the following visible Tabs/Table. No page-specific override.

Font family, weight and color are inherited unchanged (currently Inter, 600,
`#303434` in the shared shell). Header, Sidebar, tab heights, Table/Toolbar/Cell styles
and the Update 01 content inset are unchanged. Existing 56px title pages release
16px for their following content. Configuration-driven modules also lose the generic
shell's former 24px H1 bottom margin so they match the same shared contract.

This applies to a specialized page when it uses the shared H1 (legacy Factory
Monitor). Page-owned titles inside independent iframes, such as Factory Monitor 2,
and the legacy root layout do not use this rule and remain unchanged.

Fresh measurements and regression:
[Update 02 report](../reports/MASTER_LAYOUT_TITLE_UPDATE_02_20261207.md).


## Table Content & Toolbar Spacing — GLOBAL_SHARED, Update 03, 2026-12-07

`src/grid.css` owns the Advanced Data Table's `.content { padding: 8px; }` and
`.toolbar { margin: 0 0 8px; }`. Every shared iframe and the legacy grid instance
uses this same engine stylesheet. The iframe host no longer overrides content
padding with 12px; the old narrow-screen 10px override is removed so 8px applies at
all viewport sizes. No per-page override or replacement Table Engine.

Toolbar remains 32px, grouped band 24px, leaf Table Header / Data Row 36px, footer
48px (40px since Update 12). Toolbar control gap/size and Cell padding/typography remain unchanged.
The existing flex/adaptive-width logic fills the extra space. For shared iframe
tables previously padded 12px: +8px horizontal viewport, +16px vertical viewport;
the table begins 12px higher inside the same iframe (4px content + 8px toolbar gap).

Header, Sidebar, Update 01 Main Content inset, Update 02 H1, Tabs and specialized
Factory canvases remain unchanged. This update intentionally includes legacy table
instances using the same grid engine, without changing their outer layout.

[Fresh verification](../reports/TABLE_SPACING_UPDATE_03_20261207.md).


## Primary Tabs Height — GLOBAL_SHARED, Update 04, 2026-12-07

`nav.tabs.sevago-primary-tabs` uses 44px height, min-height and flex-basis in the
single shared stylesheet `src/shared-data-page.css`. Direct `.tab` items also use
44px height/min-height and `10px 16px` padding, retaining 14px/20px Inter, weight 500,
existing text colors, horizontal hug widths/gaps, active underline/border and
interaction handlers. No per-page override or duplicate tab implementation.

At the Update 04 milestone H1 was 40px / 16px (now Header56 per Update 08), with no gap before Primary Tabs. The following visible
Secondary Tabs or grid slot begins immediately below the 44px strip. Secondary Tabs
follows Update 05: 48px container, 32px items and 8px padding; hidden strips reserve zero
height. A visible Primary strip releases 4px for the existing flex table viewport.
Legacy `.tabs` without the shared class and page-owned iframe navigation are unchanged.

[Fresh before/after verification](../reports/PRIMARY_TABS_UPDATE_04_20261207.md).


## Secondary Tabs Padding — GLOBAL_SHARED, Update 05, 2026-12-07

The one `.sevago-data-page .sevago-secondary-tabs` rule in
`src/shared-data-page.css` now uses 8px padding on all sides, 48px height/min-height
and 48px flex-basis. Item height stays 32px, item padding stays `6px 12px`, gap stays
10px, typography 14px/18px / weight 500 and radius 6px. Full-width stretch, border /
inset divider, active/hover/focus styles and all handlers remain unchanged.

No per-page overrides. Primary Tabs remains 44px; H1 and existing shell/Table styles
are unchanged. A visible Secondary strip releases 8px for the existing flex grid;
hidden strips still reserve zero height. Grid slot starts at the Secondary bottom;
Toolbar begins after only the existing 8px Table Content inset, with no extra margin.

[Fresh measurements and regression](../reports/SECONDARY_TABS_UPDATE_05_20261207.md).

## Shared Page Header — Updates 07/08/13, 2026-12-07

HOTFIX2026-12-15 standardizes List/Create/Detail/Edit/Dashboard through one rule:
Hug height, default48px from32px content + padding `8px 0`, border-box, fill width.
No fixed height/min-height/flex-basis or page-specific size override. The semantic H1 is a separate 16px/24px
heading, zero margin/padding, original Inter/600/color. Optional Scope (gap 12px) and
business controls (gap 8px) are 32px and vertically centered. Optional slots are absent
when unconfigured. Long titles truncate with their full native title; controls remain
on one line. Update29 moves lower-priority actions to Overflow on narrow screens, without wrapping the header.

`createDataPage({pageHeader:{scopeSelector,actions}})` exposes `layout.header` with
`setScopeSelector`, `setActions`, `addAction`, `removeAction`. Custom pages own callbacks,
permissions and Scope lifecycle. Config-driven pages may provide `pageHeader` or a
function of `{state,data}`. Existing primary/additional table actions automatically use
the owning page header, including Component's Demo Controls (Update 13). Standalone
engine/host users and specialized Factory2 layout retain their existing behavior.

Component → Master Table Demo → Layout Test contains Header · Title Only / Title +
Actions / Title + Scope / Title + Scope + Actions. Demo controls are explicitly demo UI.
Demo Controls is hidden only in the two variants that have no Action Slot.
[Update 13 report](../reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).
[Toolbar report](../reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md) and
[Header report](../reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md) contain fresh results.
Historical Update 02/04 sections below/above describe their original milestone; this
section and the stable measurement table are the current Header standard.

## Shared Sidebar navigation item — Update 22, 2026-12-07

`SEVAGO_SHARED_SIDEBAR` owns the rule in `src/shared-sidebar.js`; no page overrides.
Every `button.nav-item` uses border-box height/min-height/max-height40px, width100%
and padding `0 8px`, with flex vertical centering. This covers top-level items,
expanded child items and the collapse/footer button in both expanded/collapsed modes.
Default, hover, selected/current-route and active-parent states share these metrics.
Menu items fill their padded navigation parent (202px expanded /44px collapsed).
The footer fills the Sidebar parent (214px /56px) and remains pinned to the bottom.

Sidebar width214/56, colors, typography, 20px icons, gaps, existing item/footer radii,
focus/hover/active styles, tooltips, flyouts, permissions and routing are retained.
Flyout buttons are a separate surface without `.nav-item` and retain their styling.
[Fresh measurements and regression](../reports/SIDEBAR_NAVIGATION_UPDATE_22_20261207.md).


## HOTFIX27.1 / UPDATE28 — Column Header structure

The external24px group band is superseded by native Header rows. Single-level Header
is36px; with any visible genuine group it is23+36=59px, at most2 levels. Ungrouped
fields/utilities use rowspan2; grouped Header width/colspan derive only from visible
child tracks. Both levels are sticky; Data Row remains36px. No other Layout padding,
Header/Sidebar/Title/Tabs/Toolbar/Footer geometry is changed.

Column Management reads the same `config.columnStructure` and `config.columns`.
Ordinary tables remain Flat. Grouping requires explicit Page defaults or a user View
operation; Cell Types classification never creates groups. Groups/columns can move
without rebuilding the table; Saved Views and Reset preserve Page protections.
[Current contract](../components/SHARED_COMPONENTS.md#hotfix-271--update-28--one-column-structure-2026-12-08).


## UPDATE29 — Current Page Header Action Contract

This supersedes the Header geometry/actions in Updates07/08/13. HOTFIX2026-12-15:
Shared Page Header hugs content,default48px,border-box,padding8px 0; semantic H1 font16px/24px; existing family/weight/color.
Scope and actions32px, title/scope gap12px. Buttons hug content, padding6px12px,
icons16px Rounded, action gap8px; Overflow32×32.

0 actions: no group;1: direct;2: Secondary→Primary;3+: max2 direct then Overflow.
At most one Primary; caller-configured priority determines the direct Secondary and
menu order. Responsive allocation moves Secondary first; Primary remains when it
fits. Extreme narrow layouts can move all actions to Overflow, retaining usable
Title/Scope. No wrapping, overlap or layout shift. Overflow is last and never empty.

Business buttons stay in Page Header; Table tools, selection and row actions remain
in place. Same Button DOM/callback/permission/disabled state; Shared Bottom End
Popover,4px gap, Shift/Flip/internal scroll and outside/Escape/keyboard cleanup.
Component Layout Test provides0/1/2/3/5/Responsive cases.
[API and detailed shared contract](../components/SHARED_COMPONENTS.md#update29--shared-page-header-action-system-2026-12-08).


## UPDATE38 — Dashboard layout exception (2026-12-14)

Manufacturing `home` reuses the current shell/Header/Sidebar and standalone Shared
Page Header API. The original56px/padding12px Header brief is superseded by
HOTFIX2026-12-15: shared Hug/default48px Header,padding8px0,H1 16px, content0 16px16px,12-column grid,12px gaps,white cards with16px padding
and8px radius. Sidebar220/56px is unchanged. This exception is scoped to
`.sevago-dashboard-page`; Header sizing now inherits the common shared rule.
Existing Shared Data Layout pages keep default48px Header and
0 8px8px content. No Shared Table geometry or behavior changes.

### UPDATE38.2 Dashboard presentation exception

Manufacturing Home opts into Control Center UI with content0 8px 8px. Existing
Page Header hosts Scope/Date/Refresh (Hug/default48px,padding8px0,wraps on constrained content or
custom range). This supersedes UPDATE38 content16px only for that variant; shell,
Master Table and other Pages retain their geometry and behavior.


## HOTFIX — Shared Page Header Padding, 2026-12-15

All List/Create/Detail/Edit/Dashboard compositions inherit one
`.sevago-page-header` size rule: `padding:8px 0; height:auto; min-height:0;
flex:0 0 auto; align-items:center`. Default32px controls produce48px total height.
Taller or wrapped content increases natural height. No Record/Dashboard-specific
height/min-height/padding override. Existing Dashboard wrap placement remains;
Typography,Button32px,gaps and action allocation/interaction are unchanged.
Global Header remains56px; it is a separate component.
