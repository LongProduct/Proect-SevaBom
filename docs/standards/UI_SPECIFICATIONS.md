# SEVAGO shared table sizing specification

This document supplements MASTER_LAYOUT.md and SHARED_COMPONENTS.md. Existing tokens,
layout and interaction specifications continue to apply to all modules and pages.

- Flexible column width; fixed row height; one shared grid engine.
- Data rows and body cells render at exactly 36px in default, hover, focus, range,
  checkbox selection, search, column resize/reorder/pin/hide and preview states.
- Leaf header stays 36px. Optional grouped header band stays 24px.
- No auto row height, row wrapping, vertical stretch or content-based density changes.
- Text stays on one line with ellipsis. Expanded content uses the current read-only
  floating overlay; it never reflows rows or widens the source column.
- Padding, typography, line height, badge/avatar/image/icon/checkbox sizes stay unchanged.
- Sparse data leaves blank container background below real rows; footer stays in place.
  Empty data retains headers and uses the existing empty component, with no fake rows.
- Horizontal surplus is distributed by base width × flexGrow among eligible columns.
  User base widths remain separate from display widths. STT and Actions stay 46px.
- Oversized tables retain widths and horizontal scroll. Headers/body/sticky positions
  share the same display widths; no spacer/fake columns are permitted.
- ResizeObserver follows actual container size, including sidebar and page transitions.
- Hard fixed/locked/max constraints take priority. Configure a non-fixed fallback with
  available growth capacity when full fill must be guaranteed for all visible sets.

Public sizing options, backward compatibility and fallback policy are documented in
SHARED_COMPONENTS.md. Regression entry point: `tests/adaptive-width.cjs`, followed by
the existing matrix in MASTER_LAYOUT.md. Verify actual rendered heights and alignment,
not only CSS declarations. These rules are mandatory for future modules/pages.

## Header and whole-column selection

| Interaction | Result |
| --- | --- |
| Click header content | Select one business column, replacing previous columns |
| Shift-click header content | Select inclusive visible range from original anchor ID |
| Drag header content | Reorder only the dragged column |
| Drag right resize edge | Resize only that column; preserve selected IDs |
| Click dropdown | Open the existing menu below its own header, viewport-clamped |
| Escape | Clear column selection; close an open transient menu |
| Click/focus a body cell | Switch to existing cell/range selection |
| Ctrl/Cmd+C | Copy current-page source values for selected visible columns |

Header content has no leading/drag icon. A filter icon is shown only while a filter is applied (Update 17.5); icon position: Hotfix 28.1 below. Dropdown
stays hidden except hover, open menu or keyboard focus; revealing it causes no layout
shift. Resize/dropdown hit areas are isolated from column click and native drag.
A 5px threshold rejects moved clicks; native drag handles reordering, with no trailing
click selection. Resize/native drag cancellation never selects an unintended column.

Selected IDs/anchor are separate from row selection and cell ranges. Shift selection
works in both directions and follows current visible order; drag membership stays tied
to IDs after moving a source. Highlight all rendered cells including empty values and
virtualized rows as they appear. Use existing light blue selection background only;
preserve all text, badge, avatar, icon colors/opacity and do not add per-cell outlines.
The row action bar appears only for checkbox-selected rows; footer keeps its current
record count and cell-range-only count. All heights, padding, density, typography,
adaptive widths, fixed utility columns and floating previews remain protected.

## Master Table v1.2 P0 surfaces

| Feature | UI and acceptance |
| --- | --- |
| P0-01 Saved Views | Existing More button shows current name; nested menu has config-only View CRUD/duplicate/personal default; no extra row |
| P0-02 Layout reset | More action resets initial page columns only; confirms unsaved changes. Full View reset is separate |
| P0-03 Keyboard | Arrows/Home/End/Ctrl-or-Cmd/Page keys in focused grid; native Tab exit; no input/modal shortcut capture |
| P0-04 Keyboard range | Retain ID anchor/end, Shift expand/shrink, blue range, full copy and footer count; no row bulk bar |
| P0-05 Quick filter | Header menu opens typed advanced condition; positioned dot indicates applied filter without title movement |
| P0-06 Quick sort | Menu asc/desc/remove; header priority indicator; title click remains column selection |
| P0-07 Multi sort | Existing popover has field/direction/remove and dedicated item drag handle; no duplicate fields |
| P0-08 AND/OR | Root logic plus max two nested group levels; typed operators; draft/apply, cancel and draft reset |
| P0-09 Columns | UPDATE27:280px V2 panel, Eye visibility, tree groups,222px per-column More, real drag/auto-scroll; required/schema locks retained |
| P0-10 Refresh | Existing More action, loading/success/error/retry; last-success tooltip; no polling or extra caption row |
| P0-11 Virtualization | Existing 36px row renderer plus optional wide-column window; sticky/pinned/grouped alignment and logical selection/copy preserved |

All controls reuse current button/input/menu/popover/dialog styling. Drag handles are
allowed only on popover list items. No new handle/type icon is introduced in headers.
The approved More label and popover contents are intentional v1.2 UI additions. Fixed
row/header/group heights, padding, text/badge/avatar/icon sizes, read-only preview,
master shell, tabs, footer and business actions remain unchanged. Virtual mode uses
real geometry tracks, no fake cell/column, and centers checkbox/action controls in 36px.

Validation requires actual browser behavior, not button existence. See the checklist,
`tests/master-table-v12.cjs all`, benchmark JSON files and the v1.2 verification report.

## Smart Expanded Cell Preview

GLOBAL_SHARED; reuse the existing expanded-cell surface. Width equals actual source
cell width, including adaptive/user widths, with both edges aligned. White surface,
existing blue active border, unchanged cell type/font/padding; no title or close button.
Only the overlay wraps (pre-wrap + overflow-wrap:anywhere), with typed full tags and
references. Maximum height defaults to 240px via `expandedCellPreview.maxHeight`.

Placement is relative to the table Body client viewport, below sticky headers and
above footer/pagination. Align source/preview tops when opening down; align bottoms
when opening up. Use min(natural height, cap, available space), choose down if it fits,
otherwise up, otherwise the larger side. Internal vertical scrolling uses overscroll
containment; horizontal scrolling is prohibited. Source rows remain exactly 36px.

Keep the active row light blue and source cell border blue; do not check row boxes or
show a bulk bar. Reposition on actual geometry/scroll changes. Close when the source
is hidden/removed/occluded or selection moves away; range/column drag, outside click
and Escape dismiss. Short fitting values never expand. One preview only. Preserve
full-value selection copy and read-only behavior. Custom renderers may supply
`renderExpandedCell` or use the existing `renderCell` expanded context; project pages use
the [Cell Renderer Registry](../components/SHARED_COMPONENTS.md#shared-cell-renderer-registry--hotfix-2026-12-15) instead.

Acceptance: 11 browser scenarios in `tests/smart-cell-preview-results.json`, plus shared
P0/interaction/density/module regressions; see `../reports/SMART_CELL_PREVIEW_REPORT.md`.

## Conditional Formatting Rule Manager

Reuse More → Tô màu theo điều kiện and the shared popover/controls. Title + priority
help + Màu thông minh in header; independently scrolling rule list; fixed footer with
Xóa tất cả / Hủy / Áp dụng. Desktop rule order: drag, swatch, Ô/Dòng, field, operator,
typed value, delete. All controls align vertically. Drag handles stay inside this panel.
No new toolbar or layout container outside the popover. Narrow roots wrap rule controls
within the popover, which stays bounded and anchored beneath More where space allows.

Use only the eight shared pastel palette surfaces; visually mark the selected swatch.
Smart Color changes draft colors only. All edits/deletes/clear/reorder remain draft
until Apply; invalid conditions disable Apply with an explanation. Outside/X/Escape/Hủy
cancels. Text/number/date/select/membership/Boolean use matching typed controls; valueless
operators omit inputs. Priority help states: the first matching rule paints each cell.

Cell scope paints only its matching field; Row scope paints all data cells including
pinned/utility cells. Only background changes, never renderer text/badge/icon/link colors.
Selection colors and active borders take priority; deselection restores formatting.
Preview remains white/blue. Preserve 36px rows, 72px minimum widths, adaptive fill,
ellipsis, typography/padding, read-only mode, manual refresh and all shell geometry.

API/migration/reference-date behavior: SHARED_COMPONENTS.md. Browser acceptance and
actual limitations: CONDITIONAL_FORMATTING_REPORT.md.

## Advanced Filter Popover — compact UI refinement

The shared Advanced Filter header is **Lọc bản ghi** with a small help tooltip, no X
and no header divider. Escape/outside dismiss the draft; nested field-picker Escape
closes that picker first. The existing applied Filter Engine/AND-OR semantics remain
unchanged. No AI/natural-language input or toolbar/layout changes are introduced.

UPDATE34 sets Advanced Filter width to 516px in every draft state, capped to the
actual viewport. Column Date Filter is 320px and its shared calendar is 280px.
Root padding is 16px horizontally, controls 32px, row gaps 8px. The popover anchors
below Filter, left-aligned where possible, clamps to edges and flips above if needed.
Only Body scrolls; Header and Footer stay visible. Resize repositions the same draft.

A desktop condition is one row: optional connector (24px) → field (128px, 140px
without connector) → operator (112px) → value (remaining space) → neutral 16px X
in a 28px hit area. Date conditions put preset/date controls on a second internal
line, preserving readable 32px controls within the 516px surface. Long labels and
values use ellipsis/title tooltips. Select/input/radius/type/color are the shared
controls. Number bounds share the value region; typed Boolean/select/membership
controls remain in use. In constrained roots widths reduce; below 480px only, the row
wraps internally to keep inputs usable. No table data row height changes.

Zero conditions show a lightweight empty message and ghost Add. One root term hides
the root AND/OR line and root connectors; two or more show `Thỏa mãn [Tất cả điều kiện]`
or `[Một trong các điều kiện]` as an auto-width text select, with Nếu/Và/Hoặc connectors.
Hiding that control never resets its draft logic. A group is one root term; each group
retains its own AND/OR, including when the root has only that group.

Thêm điều kiện and Thêm nhóm are aligned 32px ghost/text actions. Add Group is directly
shown for complex/grouped states; in simple states it is revealed through the adjacent
ellipsis option. Groups use compact neutral backgrounds, indentation and a 2px connector
line, with no heavy card border; the existing two-level nesting cap is unchanged.

The field select opens a searchable list of current schema fields. Support mouse,
search, arrow/Enter selection and Escape, retain existing native `.f-field` change hooks,
and never write into the table's search state. No-result picker state is explicit.

Footer: Đặt lại at left, Hủy + Áp dụng at right, light divider, 10px vertical inset.
Reset edits draft defaults only. Apply is disabled for missing field/operator/value,
invalid numbers/dates/ranges or an empty group; empty whole-filter configuration is
valid. Inline explanation uses the shared error color. Hủy/Escape/outside discard;
Apply uses the same config update, count, source-scope and pagination behavior as before.
Existing selected values absent from current choices remain selectable without a reset.

Evidence: tests/advanced-filter-ui-results.json and ADVANCED_FILTER_UI_REPORT.md.

## Adaptive Multi-tag Display — 2026-11-30

- Multi Select body cells show as many complete leading tags as fit actual content
  width, including the exact space required for the remaining `+N` badge and gaps.
- No hard limit of 1/2/3 tags. Preserve source order. N = total − visible count;
  omit the badge when N=0, and retain the standard empty-value rendering for no tags.
- Preserve 24px tag appearance, existing 4px inter-tag gap, cell padding and 36px
  rows. No wrapping in body cells. A long first tag may ellipsize after badge space
  is reserved; badge-only display is allowed if a tag cannot fit.
- Recalculate immediately through existing geometry/render events, including drag
  resize, Auto Fit, reset, responsive/sidebar/adaptive changes, visibility and Views.
  Do not persist computed tag visibility or alter column bases/data/schema.
- Hidden/truncated tags and badge clicks use Shared Expanded Cell Preview with full
  typed tags, white background, existing active border/row highlight, exact cell
  width, smart vertical positioning and bounded scrolling. All-fit clicks only focus.
- Full-value copy is independent of visible tags and badge text.

Browser acceptance is recorded in `tests/adaptive-multi-tags-results.json`: empty,
1/3/10/25 tags, multilingual/variable lengths, long first/single tags, widths
72/180/350/900px plus a boundary sweep, pointer resize, Auto Fit/reset, responsive
fill, typed preview/internal scroll, full copy, pins, selection, formatting, Views
and virtualization. No page-specific CSS or renderer is introduced.

## Image Modal / Backdrop — 2026-11-30

Shared image preview is in the outer Document's native modal top layer, never in a
table iframe or clipping wrapper. Backdrop: fixed inset 0, entire browser viewport,
rgba(0,0,0,.45) fallback, no blur. It covers header/sidebar/title/tabs/footer and
blocks background input. Gallery is viewport-centered at 800×640px with 48px viewport margins, a fixed
Header/Stage/Footer structure, and object-fit contain; no distorted images.

Single image: no arrows or 1/1 count. Multiple images: previous/next, live current
count and keyboard arrows. X/backdrop/Escape close. Loading/error states are
read-only. Closing restores focus to the source cell and preserves table state and
scroll. Fade backdrop and fade + .98→1 modal scale use 180ms; reduced motion disables
animation. Generic modal/Popover styles, grid density and column widths are unchanged.

Playground fixtures cover square 480×480, landscape 640×360, portrait 320×480,
single/multiple/empty and invalid image data. Photos are local embedded assets, not
Production records or live external requests.

## Fixed Modal Layout – Fixed Image Stage – Adaptive Image Content

This standard supersedes natural-image-driven modal sizing:

- Shared modal: width 800px, height 640px; max width `calc(100vw - 48px)`, max
  height `calc(100dvh - 48px)`, fixed viewport centering, overflow hidden.
- Header and Footer: 64px each, reserved regardless of image state/count.
- Stage: fills remaining grid space, neutral background, centered image, no scroll.
- Image: width/height 100% of the stage content box, object-fit contain,
  object-position center. Intrinsic image dimensions never determine modal geometry.
- Single image: navigation hidden, footer and stage dimensions unchanged.
- Gallery: fixed navigation tracks and counter width; no wrapping at first/last.
  Disable Previous/Next at the corresponding endpoint, retain keyboard focus inside.
- Loading/Error: fixed stage overlay, no shrinking/reflow, remaining images reachable.
- Navigation never animates modal width/height or reopens it. Existing 180ms modal
  open/close animation is unchanged; no image fade is required.

Acceptance: `tests/fixed-image-modal.cjs` measures exact modal/header/stage/footer/
close/navigation rectangles across 1:1, 16:9, 4:3, 2:3, 9:16, panorama, low/high
resolution fixtures; checks rapid navigation and endpoints; holds Loading and
Error; checks widths 1440/1100/650/375px and viewport bounds without scrollbars.
`tests/global-image-preview.cjs` retains real-photo and full-backdrop interaction
regression. Fixture SVGs in the new tests are temporary geometry probes, not changes
to Playground photography or business records.

## Barcode / QR — Compact Cell, Stable Scannable Preview

- One horizontal cell row: barcode icon, ellipsized raw value, reserved preview
  action slot. Action appears on hover/focus with tooltip `Xem mã vạch`; no hover
  layout shift, no technical renderer/type caption in the cell.
- Content click: active cell/row only. Icon/action: shared global preview. Drag:
  existing range selection, no modal. Full-value Copy Cell/Range remains source-based.
- Types `barcode` and `qrcode` share a 480×480px modal. Header/Footer are 64px;
  viewport cap is width/height minus 48px. Title `Xem mã vạch`, close action, field
  label, full code value, centered SVG stage, short scan instruction, copy feedback.
- White barcode background, black foreground, natural integer-scale vector geometry,
  quiet padding. Never apply brand colors, Conditional Formatting or arbitrary
  stretching/shrinking to the symbol. Long/invalid/unfittable codes get a clear error.
- ESC, backdrop/X, focus/active-row/scroll restoration and inert background use the
  same shared portal as Image Preview. Copy is exact and reports success/failure.
- Download/Print are opt-in page/schema actions. Print additionally requires the
  business callback. They are not automatically added to modules.
- No inline editing, new records, label generation or Production updates.

Playground now has 35 renderer types in the same 50-column union, including Barcode
and QR; the redundant empty-text-only field was replaced (empty/null scenario is
retained). Fixtures include short/mixed/numeric/supported symbols, long/unfittable,
invalid Unicode for Code 128, QR including Unicode, empty and null. No business
module schema/data is changed.

Acceptance: `tests/barcode-preview.cjs`, including independent ZXing decoding and
quiet-zone pixel checks; `tests/barcode-preview-results.json`. Physical scanning
on the actual factory device is explicitly UNVERIFIED and is required before
operational acceptance of the page's Production format/scale/printing settings.

## Shared Main Content Padding — Update 01, 2026-12-07

Shared Data Layout content uses `padding: 0 8px 8px` at every viewport size.
`src/shell.css` owns the token on `.sm-content.sevago-data-content` and mixed-content
hosts containing a visible direct `.sevago-data-page:not(.fm-page)`. Master Table Demo and all
shared data pages use this rule; no page-specific or nested spacing compensation.
The generic shell fallback remains `0 16px 16px`; specialized canvases, fullscreen
layouts and placeholders keep their existing insets, including after visiting a data
page in the same mounted host.

Keep Header, Sidebar, shared titles, primary/secondary tabs, toolbar, cell padding,
36px rows and footer unchanged. Adaptive width fills the additional 16px of width
and the flex layout uses the additional 8px of height without storing computed growth.
See [Master Layout](MASTER_LAYOUT.md#main-content-padding--global_shared-update-01-2026-12-07)
for the owning selector and [fresh verification](../reports/MASTER_LAYOUT_PADDING_UPDATE_01_20261207.md).

## Multi-value Search — 2026-12-01

Superseded by [Shared Table Search — Update 21](#shared-table-search--update-21-2026-12-07).

## Person Cell Display — PERSON-DISPLAY / 2026-12-02

`person`, `createdby`, `modifiedby`: **Avatar + [MSNV] - Họ và tên**, read-only.
The complete data/legacy/query contract has one source:
[Shared Person Cell](../components/SHARED_COMPONENTS.md#shared-person-cell--person-display--2026-12-02).

| Element | Actual shared UI rule |
| --- | --- |
| Data row / body cell | Fixed 36px; existing typography, padding and density |
| Avatar slot / image | 25×25px, circular, image object-fit cover; never a row number |
| Avatar fallback | Existing initials surface; Unicode name letters only; shared silhouette when no letters |
| Avatar → identity gap | Existing 7px `.person-cell` gap |
| Employee ID | Brackets retain original source string / leading zeroes; code stays visible ahead of name |
| Separator | Literal ` - ` only when both code and name exist |
| Name | Same horizontal row; flexible region; single line + ellipsis first |
| Extremely narrow column | Keep 25px avatar; code ellipsis only when code itself cannot fit; full preview/copy |
| Created/Modified system icon | Existing 12px icon retained; no change to header icons |
| Empty identity | Existing `—`; no fake employee or empty brackets |
| Expanded Preview | Same actual cell width; typed avatar retained; identity wraps; existing smart up/down/internal scroll |

No change to Group Cell, Text Cell, table engine density, global tokens or page layout.
Real/broken/missing photos use the same reserved slot and cannot shift adjacent content.
Conditional Formatting changes backgrounds only; selection and active borders retain
priority. Resize/adaptive widths/pins/hide/show/virtualization use actual cell geometry.
Regression includes 72/120/180/700px widths, row 36px and full-value copy/filter/search.


## Shared Page Title / H1 — Update 02, 2026-12-07

- Superseded by Updates 07/08/13: shared Page Header48px border-box, padding `8px 0` (48px reconfirmed 2026-12-08); semantic H1 remains 16px/24px and has zero margin/padding.
- Text: 16px, line-height 24px; retain the existing font family, font weight and color.
- Alignment: flex with vertical center; retain the existing left alignment.
- Following visible Primary Tabs/Secondary Tabs/Table begins immediately after H1;
  hidden tabs reserve no height. Primary/Secondary Tab dimensions are unchanged.
- Apply the one shared shell rule to MES, table demo and configuration-driven shared
  pages; no per-page styles. A shared H1 on the legacy Factory Monitor also follows
  the title contract. Independent iframe/page-owned headings remain unchanged.
- Preserve Update 01 `0 8px 8px` data content padding and all Table/Toolbar/Cell styles.

[Owning specification](MASTER_LAYOUT.md#page-title--h1--global_shared-update-02-2026-12-07),
[fresh validation](../reports/MASTER_LAYOUT_TITLE_UPDATE_02_20261207.md).


## Shared Advanced Data Table spacing — Update 03, 2026-12-07

Table `div.content`: padding 8px on all sides. Toolbar `div.toolbar` (including
`.sevago-toolbar`): margin `0 0 8px`; retain 32px height and existing control gaps.
The shared `src/grid.css` owns both rules, with no per-page or iframe-host padding
override and no narrower-screen padding exception.

Keep grouped band 24px, leaf header / data row 36px, footer 48px (40px since Update 12), Cell padding and
all typography/interaction rules unchanged. Existing flexible container sizing and
adaptive column widths fill the additional space; no stored width/schema changes.
Main Content padding, H1, Primary/Secondary Tabs, Header and Sidebar are unchanged.
Specialized Factory canvases do not consume the shared table content rule.

[Specification](MASTER_LAYOUT.md#table-content--toolbar-spacing--global_shared-update-03-2026-12-07),
[fresh measurements and regression](../reports/TABLE_SPACING_UPDATE_03_20261207.md).


## Shared Primary Tabs — Update 04, 2026-12-07

Primary container `nav.tabs.sevago-primary-tabs`: 44px height/min-height/flex-basis,
border-box padding `0 12px` (HOTFIX 2026-12-14).
Direct tab buttons: 44px height/min-height, `10px 16px` padding, unchanged 14px/20px
text, font weight/family/colors and horizontal widths. Label center and active /
inactive / hover / selected / keyboard behavior remain unchanged.

Preserve active underline, border, radius and horizontal scrolling. H1→Primary and
Primary→visible Secondary/Table have no added gap. Visible Primary Tabs releases
4px for content; absent Primary Tabs still reserves 0px. Secondary Tabs retains
48px / 32px items / 8px padding (Update 05). No page-specific styles or JavaScript changes.

[Owning spec](MASTER_LAYOUT.md#primary-tabs-height--global_shared-update-04-2026-12-07),
[fresh evidence](../reports/PRIMARY_TABS_UPDATE_04_20261207.md).

### Shared Sidebar width — HOTFIX 2026-12-14

Shared Sidebar V3.1 expanded width and max-width are `220px`, with `min-width:0`
and `flex:none` so menu labels cannot widen it. Collapsed width remains `56px`.
Labels retain single-line ellipsis and full-label portaled tooltips; menu padding,
gap,20px icons, typography,40px item height and interaction states are unchanged.
Main Content fills the remaining width through the existing flex layout.


## Shared Secondary Tabs — Update 05, 2026-12-07

`nav.sevago-secondary-tabs`: padding 8px, container height/min-height/flex-basis 48px.
Keep full width and stretch behavior, 10px item gap, 32px item height, `6px 12px`
item padding, 14px/18px font / weight 500, radius 6px and all border/color/active /
hover/selected/focus states unchanged. Item labels remain vertically centered.

Visible Secondary Tabs adjoins the following grid slot directly. Toolbar remains
8px below its bottom through the existing Table Content padding; no added spacer,
margin or wrapper. Hidden Secondary reserves zero height. Primary remains 44px;
Main Content/H1/Table/Toolbar/Cell metrics are unchanged. Existing flex/adaptive table
sizing uses the extra 8px of height without changing stored configuration.

[Specification](MASTER_LAYOUT.md#secondary-tabs-padding--global_shared-update-05-2026-12-07),
[fresh evidence](../reports/SECONDARY_TABS_UPDATE_05_20261207.md).


## Shared Table Footer & Pagination — Updates 12/14, 2026-12-07

`footer.grid-footer` (owner: `src/grid.css`, every Master Table instance):

| Property | Value |
| --- | --- |
| Height / min-height | 40px, `box-sizing: border-box` (was 48px) |
| Padding | `8px 0 0` (Update 14; 8px on all sides in Update 12). No horizontal padding |
| Width | 100% of Table Content |
| Pagination area / buttons | 24px high; First / Previous / numbered / Next / Last buttons24×24px, nonshrinking; icons16px and gaps4px (Update23) |
| Page Size | 24px outer control, hug content width, chevron16px; existing options and padding retained (Update23) |
| Alignment | One line, vertically centered in the 32px content area: Record Count at the left table edge, Pagination at the right table edge |

Typography, colors, borders, radius, gaps, Page Size options, Record / Range Count, row
selection bar and pagination logic are unchanged. The released 8px goes to the table
viewport; there is no gap between table and footer. When a narrow table cannot fit the
controls, the footer scrolls horizontally as before without a visible scrollbar, so
classic scrollbars cannot clip the 24px line. No page-specific overrides.

[Fresh verification](../reports/TABLE_FOOTER_UPDATE_12_20261207.md).

## Compact Master Table Toolbar — Update 06, 2026-12-07

Split into two groups by Update 13 below. Order: Filter (icon/text), Sort, Group, divider, Search, Columns, Saved Views
(icon/current name/chevron), divider, Refresh, More. Toolbar/control 32px, icons 16px,
gap 8px, divider 24px, bottom margin 8px. Search 320px; narrow toolbar scrolls without
wrapping. Icon-only tools have full native Tooltip and accessible labels. Active
filter/sort/group/columns/search/format configuration is reflected by its tool.
Simple shared menu: 260px, padding 4px, rows 32px, radius 6px; no title/X/backdrop;
anchored popup clamped to viewport, outside/Escape/keyboard navigation supported.
More includes formatting, separator, layout reset; Export is a toolbar button since Update 16.
Views independently lists saved/current views and create/manage/default reset. Date/status
shortcuts use existing Advanced Filter draft/Apply logic. Demo roles/states remain in
Component Demo Controls; existing export formats/scopes are unchanged.

## Shared Page Header — Updates 07/08, 2026-12-07

Container48px border-box, padding `8px 0` (48px reconfirmed 2026-12-08),
full width; vertically centered Left: semantic H1 (16px/24px, original font,
weight/color), optional page Scope Selector (32px), gap 12px. Right: optional page
business buttons (32px), gap 8px. Existing `.primary`/`.btn` shared buttons are reused;
secondary actions retain outline style. All four variants use the same component and
height. Unconfigured slots do not render. Scope is distinct from Advanced Filter.

Primary Tabs 44px, Secondary Tabs 48px/padding8/items32, content padding8 and Toolbar
margin8 stay unchanged. Header bottom directly adjoins Tabs/panel. Narrow titles and
scope truncate; business icon buttons retain full accessible names/tooltips. Existing
handlers, disabled/permission guards, selection bar and row actions remain intact.

## Page Header & Toolbar alignment — Update 13, 2026-12-07

| Surface | Value |
| --- | --- |
| `div.sevago-page-header` | 48px border-box, padding `8px 0` (48px reconfirmed 2026-12-08); Title 16px, Scope / Action 32px, vertically centered; four variants unchanged |
| Component Demo Controls | Original button, in the Page Header Action Slot (last action); not in the Toolbar |
| Toolbar Left Group | Filter, Sort, Group, divider, Search 320px |
| Toolbar Right Group | Columns, Saved Views, divider, Refresh, More; right edge = table right edge |
| Toolbar | Height 32px, controls 32px, gap 8px, margin-bottom 8px, flexible space between the groups |
| Narrow table | Left Group scrolls, Right Group stays; ≤ 850px view name max 72px; ≤ 600px Saved Views icon only (full name in tooltip); ≤ 420px one scrolling line |
| Popovers | Anchored to their trigger, clamped 8px inside the table viewport |

Update29 briefly used 56px; Header is 48px again (2026-12-08); the table viewport adapts to the available space. Functions, icons, menus and the
table engine are unchanged. [Fresh verification](../reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).

## Shared Row Actions — Update 15, 2026-12-07

| Actions of the record | Display |
| --- | --- |
| 0 | Empty cell |
| 1 / 2 | 1 / 2 icons; with a destructive action: 1 icon + More |
| 3 or more | 1 Primary Action + More; 2 Primary Actions + More with `maxPrimary: 2` |

| Surface | Value |
| --- | --- |
| Row / Button / Icon / Gap | 36px / 28 × 28px / 16px / 4px |
| Cell inset | 8px left and right |
| Column width | 46px (one slot), 76px (two), 108px (three); from the page configuration, the same for every record and unaffected by filters or permissions |
| Column | Sticky right, empty header label (screen-reader text only), no resize, reorder or hide |
| Button | Always visible, native tooltip; hover #E6EEED; disabled 45% opacity with the reason in the tooltip; destructive #B42318 |
| More Menu | Shared Dropdown Menu 260px, rows 32px, icon + label; destructive actions last after a divider; opens down or up inside the viewport; closes on Escape, outside click and table scroll |

More appears only with overflow actions. Buttons align right. On a page with several actions a
destructive action is always in More. Actions an ended status can never run again are hidden;
temporarily blocked ones stay disabled with a reason
([standard](../components/SHARED_COMPONENTS.md#hide-or-disable-by-status--standard-2026-12-15)). Action buttons do not change cell, range, column or row selection.
[Contract](../components/SHARED_COMPONENTS.md#shared-row-actions--update-15),
[fresh verification](../reports/ROW_ACTIONS_UPDATE_15_20261207.md).

## Shared Table Export — Update 16, 2026-12-07

| Surface | Value |
| --- | --- |
| Button | 32 × 32px, Download icon 16px, tooltip "Xuất dữ liệu", between Refresh and More; hidden when the page or role has no export |
| Popover | 360px: format (Excel / CSV), scope (filtered / selected / all permitted) and columns (visible / all permitted), each with its record or column count |
| Defaults | Excel, filtered data, visible columns |
| Unavailable option | Disabled with its reason; an empty filtered result disables export instead of switching scope |

"Dữ liệu đã lọc" also follows an active search. [Verification and limits](../reports/TABLE_EXPORT_UPDATE_16_20261207.md).

## Column Filter — Updates 17 / 17.5, 2026-12-07

| Surface | Value |
| --- | --- |
| Access | Column menu (dropdown or right click) → Lọc theo [Tên cột] |
| Active icon | 14px, filled Primary #07554B, 4px after the label, only while an applied condition uses the column. Never in default, hover, selected-column or open-popover state. An indicator, not a button |
| Layout | The icon sits inside the existing title box: column width, label start, pin, sort and dropdown do not move. A label without enough room is shortened with an ellipsis |
| Non-date Popover | 320px: Xóa bộ lọc khỏi cột, value search, Chọn tất cả / Bỏ chọn tất cả, checked / total, values 28px with record count, Hủy / Áp dụng |
| Value search | Narrows the list only; checked values outside the result stay checked. "Chọn N kết quả" adds the listed values |
| Counts | Records that pass tab, scope and all other filters; the search box is not included |
| Advanced Filter | Value lists ("Thuộc một trong" / "Không thuộc") for text and number, including "(Trống)"; a click toggles one value |

[Verification and rules](../reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Filter First Column Menu — 2026-12-26 (Pending Product Design Review)

Default of every table with a column menu; [behavior](../components/SHARED_COMPONENTS.md#filter-first-column-menu--2026-12-26-enhancement-pending-product-design-review).

| Surface | Value |
| --- | --- |
| Popup | 320px with a Filter Area, 280px without; padding 12px, section gap 8px, dividers 1px |
| Header | 40px: column name, state “Đang lọc” / “Chưa áp dụng”, collapse button 24px |
| Search / number / date controls | 32px Shared Form Fields |
| Value row / action row | 28px / 32px |
| Action list | Sort, divider, pin, fit, reset width, hide. No move or group entry, no divider at the end |
| Value list height | Hugs its values up to a maximum interpolated from the viewport height: 600 → 120, 768 → 160, 900 → 180, 1080 → 240px |
| Overflow | The value list scrolls alone (search and buttons stay); then the action list scrolls alone; when not even two values and two actions fit, the whole menu scrolls with its header and Áp dụng in view |
| Position | Shared Column Menu placement: 4px from the header, opens upwards when there is more room, always inside the table viewport. It keeps its side while the user types and stays open on window resize |
| Long lists | Over 200 values only the visible rows are rendered; no pagination and no value limit |
| Keyboard | Opened by keyboard → focus on the collapse button; arrow keys, Home and End walk through values and actions; Escape returns to the column header. A mouse click does not focus the search box |
| Unchanged | Column Header, icons, rows 36px, minimum column width 72px |

## Tag / Badge ellipsis — Update 18, 2026-12-07

| Surface | Value |
| --- | --- |
| Width | Hugs its content; maximum is the free cell width, following every column resize |
| Not enough room | The Tag shrinks and its text ends with `…`; both 7px paddings and the border stay complete |
| Beside an icon (Group, Flow, Lock) | Only the Tag shrinks |
| Multi-select | Adaptive `+N` unchanged; a single long first Tag uses the same ellipsis |
| Unchanged | Height 24px, row 36px, colors, radius 4px, 12px / 18px text |
| Click on a shortened Tag | Smart Expanded Cell Preview with the full Tag |

Applies to every `.cell-chip`: Status, Priority, Single Select, Label, Group and Multi-select.
Copy, Search, Filter and Export use the record value. [Verification](../reports/TAG_ELLIPSIS_UPDATE_18_20261207.md).

## Shared Table Loading State — Update 19, 2026-12-07

| Surface | Value |
| --- | --- |
| Spinner | 40 × 40px, stroke 4px, round cap; active #07554B (28% of the circle), track #DCEAE7; 360° linear, 1.2s, infinite |
| Text | "Đang tải dữ liệu...", 13px / 400, #737676; gap 8px |
| Position | Centered in the Table Body, below the column header, group band and Summary Row |
| Unchanged while loading | Page Header, Tabs, Toolbar, Column Header, Footer |
| Initial Loading | Table without records |
| Refreshing | Current rows, selection and scroll stay and remain usable; only the Refresh icon spins |
| Reduced motion | No rotation; the text remains |

[Verification](../reports/TABLE_LOADING_UPDATE_19_20261207.md).

## Shared Table Search — Update 21, 2026-12-07

| Surface | Value |
| --- | --- |
| Container | 320 × 32px, padding 0 8px, radius 6px, border #D5D9DC; text 13px, icons 16px |
| Focus / open popover | Border #07554B on the whole container with an inner 1px ring; the input has no outline |
| Content | Search icon, chip, input, "N kết quả" (red at 0), Clear, Options. Everything stays inside 320px |
| Clear | Visible only with an active search |
| Chip | "N giá trị" + chevron, 24px; the input beside it says "Dán thêm..." |
| List popover | 340px: counts, select / deselect all, delete selected, value tokens, delete unmatched, clear, undo, textarea, replace, add |
| Value list | Scrolls inside 180px; first 200 values with "Xem thêm"; a list search appears above 20 values |
| Token colors | Green: matched. Grey: exists but hidden by a filter. Red: not in the data |
| Options popover | 340px: Chứa từ khóa, Khớp chính xác, Tìm kiếm nhiều giá trị, scope (radio up to 6 fields, select above) |
| No Search Results | "Không tìm thấy dữ liệu" with "Xóa tìm kiếm"; filters are kept |

[Behavior and API](../components/SHARED_COMPONENTS.md#shared-table-search--update-21-2026-12-07), [verification](../reports/TABLE_SEARCH_UPDATE_21_20261207.md).

## Shared Table Pagination — Update23, 2026-12-08

All `.pagination button` controls (First, Previous, page numbers, Next, Last) use fixed
24×24px border-box, min/max width and height24px, flex `0 0 24px`, with centered labels
and16px icons. Navigation and pagination groups use4px gaps. Page Size is24px outer
height, nonshrinking, intrinsic/hug width (no fixed100px), with16px chevron. Its native
select retains22px inner height inside the existing1px borders and the current padding.

Footer remains40px with `8px 0 0` padding. Radius, font, colors, hover/active/disabled/
focus styling, page windows/ellipsis, option labels, page reset and all data behavior
are unchanged. Narrow footers retain horizontal scrolling; controls do not compress.
No per-page CSS or renderer override. [Fresh evidence](../reports/PAGINATION_SIZE_UPDATE_23_20261208.md).

## App Launcher application item — Update24, 2026-12-08

Only the existing Application Icon and Title are visible. Icon-to-Title gap8px;
Title centered, up to2 lines with CSS ellipsis (full name remains in the DOM/tooltip).
The caption contains no subtitle/description node and reserves no space for one.
Items hug their icon/title/padding; the existing4-column grid aligns icon and Title
starts consistently, with normal shared row sizing for mixed one/two-line titles.
Existing fonts, icon artwork/slots, colors/radii, grid/group order, drawer header/search/
footer, access rules, navigation, animation and state retention are unchanged.

Description remains registry metadata for the unchanged name/description Search and
full hover tooltip, alongside the existing implementation status. The App Launcher
Header subtitle remains visible. No new UI/permission model or business action.
[Verification](../reports/APP_LAUNCHER_UPDATE_24_20261208.md).

## Toolbar icon mapping — Update25, 2026-12-08

Shared Master Table Toolbar uses `SEVAGO_ICON.create` and Toolbar-specific registry
aliases (`toolbarFilter`, `toolbarSort`, etc.). Existing generic aliases and Sidebar /
Row Action / menu mappings remain unchanged. All icons are Material Symbols Rounded,
16×16px, FILL0 / weight400 / grade0 / opticalSize20 / currentColor. The existing32px
buttons, labels/tooltips/counts, Left/Right grouping, ordering, gaps/padding, states
and callbacks are retained. No extra text label is added.

| Function | Official Material Symbol |
| --- | --- |
| Bộ lọc | `filter_alt` |
| Sắp xếp | `sort_by_alpha` |
| Nhóm dữ liệu | `list_alt` |
| Quản lý cột | `settings` |
| Chế độ xem | `settings_applications` |
| Tìm kiếm | `search` |
| Làm mới dữ liệu | `refresh` |
| Xuất dữ liệu | `download` |
| Công cụ khác / Search settings | `more_horiz` |
| Dropdown / search-value chip | `keyboard_arrow_down` |
| Xóa tìm kiếm | `close` |

The official local WOFF2 subset is74 glyphs (the prior70 plus4 missing glyphs), with
Apache-2.0 and pinned provenance retained. Runtime needs no Google connection. Shared
Toolbar consumers (Component and all configured business pages) use the same mapping;
the isolated legacy debug bootstrap is not a Shared Toolbar consumer. Generic dropdown
menus/row icons keep their earlier aliases through the existing generic icon callback.
[Fresh verification](../reports/TOOLBAR_ICON_UPDATE_25_20261208.md).


## Column Management V2 — UPDATE 27

Source of truth: approved `SEVAGO_Column_Management_V2.html` (visual/interaction only).
The application keeps its current Master Table renderer and state algorithms.

| Property | Value |
|---|---|
| Popover width |280px; viewport margin8px; hug height capped at viewport−16px |
| Header padding |12px |
| Search height |32px |
| List padding / item height |4px /36px |
| Action control / gap |28×28px /8px |
| Group indent |16px |
| Per-column / global More width |222px |
| Icons |Shared Material Symbols Rounded16px,0/400/0/20,currentColor |
| Backdrop |None for panel/child menus |

Row order is Handle / Type / Label / fixed16px Lock/Pin slot / Eye / More. Handles reveal only
on hover/focus, hidden labels and types are gray, full labels remain in native
Tooltips, the indicator slot reserves its width to prevent shifts. Groups have
expand/collapse and partial visibility. Header/Footer stay fixed; the list scrolls.
Width editing is only in More; engine clamps to schema bounds and minimum72px.
Menu actions update the existing table immediately; query/filter/sort/group/selection
are retained. The existing reset-confirmation dialog and full Saved View lifecycle
are retained. Responsive placement must be measured in the actual iframe viewport.
See [Shared Component contract](../components/SHARED_COMPONENTS.md#column-management-v2--update-27-2026-12-08)
and [fresh verification](../reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md).


## HOTFIX 27.1 + UPDATE 28 — Column Structure and native Header

- Column Management and Master Table use the same `config.columnStructure` and
  `config.columns`. Flat Header means Flat List. Only genuine configured groups get
  Tree List; hidden members retain their order/membership. Cell Type categories never
  generate groups. Existing business groups remain unless explicitly ungrouped and
  permitted by Page constraints.
- Header: Single36px; Group Level1=23px; Leaf Level2=36px; Multi total59px; Data Row36px.
  Native rowspan2 for ungrouped columns; visible-child colspan for groups. Group
  titles center vertically/horizontally; child widths sum exactly after resize,
  visibility, pin and reorder. Both levels stick; no external group band.
- Panel V2 remains280px, Search32, rows36, action28, gap8, indent16, More222. Header/
  Footer stay fixed while the list scrolls. Panel placement shrinks the scroll area
  to fit beside its Toolbar trigger instead of covering it.
- Group CRUD and membership actions live in the existing More menus. Name/member
  form uses the same222px owned surface, no backdrop; error/locked states explain
  rejected changes. Collapse changes panel presentation only. Header Context Menu
  uses the same group editor.
- No nested groups beyond2 Header levels. Saved Views save structure/columns; Reset
  restores the Page's explicit genuine defaults. View groups never change schema,
  field type, data, API, permissions or Row Grouping.
- Demo opens Single-level/Flat by default. Component → Table Features → Quản lý cột
  offers Single/Multi,4/50/56 fields,required and pinned cases; all real group actions
  are available through the same panel.

[Shared contract](../components/SHARED_COMPONENTS.md#hotfix-271--update-28--one-column-structure-2026-12-08)
/ [fresh report](../reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md).


UPDATE28 responsive/freeze details: Column Management can portal its280px surface to
the existing application viewport when its iframe is narrower, without changing
Sidebar or Main Content. Full labels,32px Footer actions and owned222px menus remain
usable at390px. Resize keeps the same panel/Search/form. Grouped-column pin actions
state “Ghim cả nhóm / Bỏ ghim cả nhóm”; the group freezes/suspends as a unit. Group
Header typography retains12px/weight500; leaf/body typography stays unchanged.


## HOTFIX 27.2 — Toolbar popover placement

All six Toolbar panels (Filter, Sort, Row Group, Columns, Saved Views, More) use
the shared Floating Popover/Portal. Bottom Start; live trigger;4px offset;8px viewport
safety margin; horizontal Shift and vertical Flip when needed. Height is bounded by
the available space on that side, with scrolling inside. Column Management remains
280px; all other widths, content, typography, spacing and handlers are retained.
No toolbar overlap when opening below, backdrop or flow/layout shift. Trigger remains
active (`aria-expanded=true`); toggle, outside and Escape close. Track resize, viewport
and ancestor scroll, including same-origin application Portal on narrow Table frames.


## UPDATE29 — Page Header UI / Responsive Actions

- Header48px border-box/padding8px 0; semantic Title16px/24px, existing weight/color.
- Shared Buttons32px, hug width, padding6px12px, icons16px Rounded/currentColor, gap8px.
-0: no Action Group.1: direct.2: Secondary→Primary.3+: max2 direct→Overflow.
- Max1 Primary; Overflow32×32 always last and only when it has menu entries.
- Caller priority/permission visibility and native Disabled state apply to both surfaces.
- Responsive: Secondary enters Overflow first; preserve Primary when it fits. At extreme
  widths use Overflow for all actions, preserving readable Title/Scope and full menu labels.
- Shared Popover: Bottom End,4px gap, Shift/Flip/available-height scroll; no backdrop,
  wrapping, trigger occlusion or layout shift. Toggle/outside/Escape/keyboard supported.

Table Toolbar/selection/row action placement is unchanged.
[API/ownership](../components/SHARED_COMPONENTS.md#update29--shared-page-header-action-system-2026-12-08).

## Column Header icon row — HOTFIX 28.1, 2026-12-08

| Property | Value |
| --- | --- |
| Structure | Label, then one `.column-header-icons` flex row: Pin → Filter → Sort → Dropdown |
| Alignment | Vertically centered in the whole cell: 36px, or 59px for a column outside groups (rowspan 2) |
| Icon gap / wrap | 4px / nowrap, icons never shrink |
| Label | Fills the remaining width, Ellipsis |
| Dropdown | On hover, focus or open menu; takes no space otherwise |

When a very narrow column cannot hold every icon, the Dropdown stays visible and the Pin side is clipped.

## UPDATE30 — Numeric presentation

Default number punctuation is comma grouping / decimal dot; no K/M/B/scientific UI.
Precision/trailing zero/unit/position come from Column Configuration, validated by
[Shared Number Format](../components/SHARED_COMPONENTS.md#update30--shared-number-format-system).
Presets use fixed/catalog precision; no blanket4-decimal conversion. Unverified
business fields retain previous max2/no-padding behavior; the report lists them.
Right alignment, Inter tabular numbers,36px rows, ellipsis, full raw copy and existing
Preview are retained. No automatic negative/loss color. Currency keeps small unit
styling before/after the numeric part. Zero, null, empty and invalid are distinct.
All controls for experimenting with precision/units are Component-only; no business
Page receives a new precision action. XLSX stores numeric raw values + number masks,
with documented text fallback for Excel precision limits.

STD-NUM-001 (2026-12-22): fields that declare a numeric semantic type follow
[the numeric standard](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md): Lượng weights 4 fixed
decimals, purity `75.00%`, unit in the column header for a single-unit column ("Tổng TL (L)").
A value with more decimals than allowed is shown in full with a dotted underline (no rounding
rule approved yet). No layout, size or colour token changed.

## Date & DateTime Filter — UPDATE34, 2026-12-10

Date, DateTime, Created Time and Modified Time use a single Date Condition Filter
in both Column Filter and Advanced Filter. No date checkbox/value search/bulk selectors.
Operators: Là, Trước ngày, Sau ngày, Từ ngày, Đến ngày, Từ ngày – Đến ngày,
Trống, Không trống. Exact values use the shared date control; range uses two controls;
relative presets have no date inputs; empty operators have no value controls.

Column320 / Advanced516 / Calendar280px, viewport-capped. Controls32px, gap8px,
new calendar icons Material Symbols Rounded16px, shared floating offset4px, no backdrop.
Only the body scrolls. Calendar mouse/month/keyboard selection uses the same draft;
Escape closes the calendar before its parent. Invalid or inverted ranges disable Apply.
Reset changes the draft, Cancel/Escape/outside discard it; Apply commits to shared config.

Day ranges include both ends. Explicit timestamp offsets are interpreted in business
timezone; offset-free timestamps are business wall time. Date-only values never shift.
Default timezone is Asia/Ho_Chi_Minh; page/schema configuration may override it.
Weeks run Monday–Sunday. Rolling7/30-day windows include today and6/29 adjacent days.
Relative presets remain dynamic in Saved Views and re-evaluate on compute, restored
views, page resume or window focus after the business day changes. No background polling.
See [shared configuration](../components/SHARED_COMPONENTS.md#date--datetime-filter--update34).

## UPDATE36 - Priority Cell Color System

Priority is an opt-in presentation of the existing Single Select/Shared Tag.
Column Schema `tag.colorMap` maps stored values/IDs to `red`, `amber`, `green`
(or Neutral fallback). Labels never determine a mapped column's color.

| Priority | Background | Text | Border |
| --- | --- | --- | --- |
| HIGH | #FEECEC | #B42318 | #FECACA |
| MEDIUM | #FFF7E0 | #946200 | #F7D98B |
| LOW | #E8F5EC | #16794A | #B7DFC4 |
| Unmapped | Existing Neutral Tag | Existing Neutral Tag | Existing Neutral Tag |
| Empty / Null | Transparent | #98A2B3, plain dash | None |

Colors are component-scoped semantic variables on schema-mapped Tags. Existing
Status/other Single Select palettes remain unchanged. Tag geometry stays24px,
padding2px7px, radius4px,12px/18px typography; hug content with max-width100%,
ellipsis and full-label Smart Cell Preview. Data rows stay36px. No semantic Cell/Row fill.

Column Filter uses the same colored Tag beside its existing checkbox/count.
Advanced Filter discrete-value operators use the same tags in the selected-value
preview and a lazy Shared Floating Popover list. The native Select remains the
authoritative draft value and accessible input; multi-selection supports the existing
raw value array. Free-text and Empty/Not Empty operators keep their original controls.
Controls32px, option32px, gap/offset and parent filter dimensions remain unchanged.
Escape closes the value list before its parent; outside, Cancel and Apply retain
existing draft rules.390px application Portal is supported without overlapping
field/operator/value controls or adding a backdrop.

Sort, Filter comparisons and Copy still use the original stored values. Schema
`options` may supply a different display label without changing its mapped tone.
No data/API/permission changes. [Fresh verification](../reports/PRIORITY_CELL_UPDATE36_20261210.md).

## UPDATE37 — Shared generic icons, 2026-12-14

Use Seva Design System **Line** local SVG first; Material Symbols **Rounded** local
SVG only for a documented functional gap. This supersedes older font-only icon
statements. Preserve each caller's current icon/control dimensions, padding, gap,
alignment, typography and state colors. Icons inherit currentColor; decorative SVGs
are aria-hidden and never add focus stops. Icon-only controls retain their labels.
No icon font/Google CDN/Figma runtime dependency. Branding and specialized assets
remain unchanged. The existing Shared Icon API and registry own all generic sources;
no Icon Library, Showcase or new navigation is introduced.
See [Shared Icon contract](../components/ICON_SYSTEM.md).

## HOTFIX37.1 — App Launcher icon exception

Global Header App Launcher: Seva `Icon/General/dots-grid`, **Solid**, original SVG
node28723:55808;24 × 24px, currentColor. Preserve existing Button dimensions,
padding, gap, alignment and default/hover/focus/disabled states. Only this icon is
an exception to the UPDATE37 Line default. Applies across all modules.

## HOTFIX37.2 — Interactive icon variants

Default/Hover: Seva Line (Rounded Fill0 fallback). Active/Selected/Applied: original
Seva Solid (Rounded Fill1 fallback). Disabled retains style and uses the scoped
`--sevago-icon-disabled-color` token, falling back to `--text-disabled`/#98A2B3.
Pin applied: Solid + Primary (`--brand`/`--primary`); unpin returns Line or existing
hidden state. App Launcher stays Solid24px. Add/Copy/Export/Refresh/Edit/Delete do
not switch styles. Preserve all icon/control sizes, visibility, spacing and callbacks.

## HOTFIX37.3 — Icon stroke and contrast

Default icon color: Neutral/950 #000000, opacity100%. Seva Line keeps its original
stroke width in CSS pixels via non-scaling-stroke; no blanket stroke-width override.
Toolbar frame16px/control32px retained. The audited1.4px stroke previously scaled
to0.9333px (24→16) or1.12px (20→16), now remains1.4px. Saved Views is a filled
Material path: no stroke added. Preserve active Primary, Disabled token, inverse
contexts and Line/Solid states. More uses the current original24px Figma export.


## HOTFIX — Column Resize Handle Height (2026-12-14)

Shared `.resize-handle` remains7px wide, with its existing2px brand hover line,
background, col-resize cursor, touch behavior and resize/Auto Fit handlers. It follows
the positioned Header Cell:36px single-level/child,59px ungrouped rowspan2.
`height:calc(100% + 1px)` includes the existing1px bottom border, excluded from the
absolute containing block; no fixed36px handle height or per-page override. Native,
virtualized and sticky headers use the same rule. Header23/36/59px and Data Row36px
remain unchanged.


## UPDATE38 — Reusable Dashboard / Manufacturing Home (2026-12-14)

- Shell remains unchanged; Shared Page Header Hug/default48px, H1 16px, content16px,
  grid12 columns,card gap12px,padding16px,radius8px; white/light-border/no shadow.
- Desktop:6 KPIs; Plan/Actual8 + Action4; Execution5 + Workshop7. Narrow layouts
  stack within the available content width and both220/56px Sidebar states.
- Scope reuses Production Scope Site→Xưởng→Line→WC with Draft/Apply; time offers
  Today/Yesterday/This Week/This Month/Custom inclusive range in Asia/Ho_Chi_Minh.
  Shared Date Picker280px and controls32px. Invalid ranges cannot apply.
- Current-state metrics only use authorization/scope. Period metrics additionally
  use the selected dates; no inferred completion timestamp. Missing actual=—,
  never0; completion ratio unavailable for missing actual or zero planned count.
- KPI/Action/Execution/Plan/Workshop callbacks drill to the same Bag source predicate.
  Dashboard contexts are in-session, dismissible; prior table Search/Advanced Filter
  restored on dismiss, while column/View/Sort/Row Grouping configuration is retained.
- No Quick Access,upload/edit/delete,automatic refresh or new Showcase Page.
- Loading,Empty,Error+Retry,Permission and Refreshing use the shared state surface;
  closing/suspending closes Scope/calendar and destroys owned listeners/timers.
- Home icon is original Seva General/home-01 Line / Solid; other icons unchanged.

[Data limitations and page contract](../modules/manufacturing-execution/production-overview/PAGE_SPECIFICATION.md).

## Global Header Module Logo — HOTFIX 2026-12-15

- Logo and wrapper32×32px, padding0, flex-shrink0; original assets, object-fit:contain.
- Main logo optical bounds32×32px. Header-only SVG derivatives normalize the60px
  design artboard, excluding the84px outer-effect margin; no CSS scale/negative offset.
  Preserve original vector paths,colors,proportions,gradients and all foreground content.
  The outer shadow beyond the design artboard is not part of Header optical bounds.
  People composition retains original layers/masks in a single normalized SVG.
- Global Header56px,8px/12px padding,12px gap, Typography and interactions unchanged.
- App Launcher32px Button /24px Solid icon and Module Title remain vertically centered.
- App Launcher application logos remain60px with original exports/effects;original source SVGs unchanged.
- Figma Header3824:38080 specifies32px;40px was not adopted (user confirmation).

## UPDATE38.2 — opt-in Production Dashboard UI V2

- Applies only to Manufacturing Home and its Handoff variant; other Pages and
  default Shared Dashboard presentation retain their specifications.
- Content0 8px 8px;12-column grid,gap12px,white card padding16px/radius8px.
- Scope,Date,Refresh in Page Header; Hug/default48px,padding8px0,controls32px. Header wraps only
  when available content/custom range needs space; no clipped controls.
- Overview4 KPIs:total/running/waiting/completed;dispatch as secondary link.
- Alerts4:overdue/material/Pause/Pending; existing conditions and semantic colors.
- Analytics grouped bars7/12 + execution Donut5/12; full-width Workshop table below.
- KPI32px/600 neutral;widget heading16px/600;body14px;secondary12px.
- Empty period has Icon/Title/Description/Change Time,without chart height reservation.
  Missing actual=—,genuine Zero=0; no inferred completion/rates.
- Technical/source notes use accessible portal Information tooltips,offset4px,
  max-width320px,viewport shift/flip,no backdrop;cleaned on render/close/destroy.
- Content-width responsive layout supports expanded/collapsed Sidebar;unchanged
  scope/time state,authorization,source IDs,drill predicates and read-only behavior.

## UPDATE39 — Master Record Demo

- New Component page only; existing Master Table Demo and business modules retain
  their current UI. Shared Record composition supports Standard/Complex/Transaction
  with the same field schema across Create/View/Edit.
- Content padding0 8px 8px; shared Page Header Hug/default48px,padding8px0; Sidebar max220px; existing
  Primary Tabs44px. Single-line controls32px; multiline textareas expand normally.
- Header Create primary; row Open + More; View Header Edit primary, Duplicate
  secondary and Delete in More; Cancel/Create/Save at the sticky bottom footer.
  Existing Header overflow allocator handles constrained width.
- White sections/light border/radius8px/padding16px; headings16px, fields14px,
  labels/validation12px. Two-column grid collapses to one; read-only label/value
  wraps full content. No lists of disabled inputs in View Mode.
- Complex Record tabs retain draft across sections; Related Data is the same
  read-only Shared Table. Transaction lines are a separate editable form table,
  with confined horizontal scroll, add/remove and VND integer Demo totals.
- Required/invalid errors appear beside fields; hidden-tab errors activate their
  tab. Saving disables writes; Success returns View; Error retains draft.
- Existing Modal Portal hosts Delete/Reset/Duplicate and Unsaved Changes dialogs.
  Escape/cancel keeps data/draft. Page/module switches retain drafts; unload has
  the browser guard. Loading/Empty/Not Found/Permission are distinct Demo states.
- Existing Master Table rows36px, preview/copy/filter/sort remain read-only.
  The new components have no business module consumers yet.
- Handoff synchronization waits for user approval of this UI (UPDATE39).

[Page specification](../modules/component/master-record-demo/PAGE_SPECIFICATION.md).


## Shared Toast Notification — HOTFIX 2026-12-15

- One application stack, fixed Top Center/top44px, no backdrop or layout reservation.
- Hug content/max480px (viewport minus16px when narrow), min-height48px,
  padding12px, radius8px, gap8px, Shared Icon16px, font14px/20px.
- Semantic Success/Error/Warning/Information colors; white-space wraps long messages.
- Slide Down8px + Fade200ms; respect reduced-motion. Multiple items stack8px apart,
  with bounded viewport scrolling when necessary.
- Success3s; Error important/manual-close; Warning6s and Information5s by default.
  Hover/focus/background tab pauses timing; dismiss control is keyboard accessible.
- Duplicate type/message/key neither stacks nor extends its timeout.2s cooldown
  after dismissal. No focus stealing; status/polite/atomic, Error alert/assertive.
- Master Record Create/Edit/Delete/Duplicate/Reset successes and Save Error use
  shared Toast. Inline success below Header is hidden; field validation and durable
  error/permission/Empty context remain in Form. Inline error is not a second live
  announcement when the Error Toast already announces it.
- Existing Handoff D-14 and clipboard acceptance SEL-106 are synchronized without
  new Component/Feature IDs or changes to unrelated sections.


## UPDATE39.1 — configuration-driven Master Record Demo

- Component page now has Worker Team/Bag/Sản phẩm/Nhân viên/Phiếu nhập/BOM Primary
  Tabs; each list uses Shared Master Table and a lazy independent adapter.
- One shared Record/Field renderer,with Standard/Complex/Transaction selected by
  config. Stable sections/field positions across Create/View/Edit,conditional
  visibility/required/read-only/disabled,defaults,validation,permissions and actions.
- Existing content0 8px 8px/Header Hug48/Sidebar220/Tabs44/single-line controls32 retained.
  Native multi-select104px and textarea minimum88px are multiline exceptions.
- Text/number/select/boolean/date/person/reference/media/read-only/calculated/auto-ID
  adapters reuse existing controls/formatter/Picker/Person/Preview. View label/value;
  editable and disabled states remain distinct. Long values wrap; lines scroll inside.
- Custom slots/Related Table and business-specific line columns/summary are configured,
  not separate form engines. Receipt and BOM have independent labeled Mock formulas.
- Create/Edit/Delete/Duplicate/Reset and save failures use Shared Toast; validation,
  unsaved/delete dialogs,loading/saving/empty/not-found/permission remain supported.
- Upload is actual local-file input,not server upload; selectors use Mock catalogs.
  Reset affects the current type only; old UPDATE39 v1 storage and other types remain.
- No Handoff synchronization/publication until user UI approval of UPDATE39.1.


## Shared Page Header Padding — HOTFIX 2026-12-15

- Common `.sevago-page-header`:padding8px0,Hug height,default48px with32px controls.
- No fixed height/min-height56px or flex basis; no page-specific padding/size rule.
- List/Create/Detail/Edit/Dashboard inherit the same sizing and vertical alignment.
- Taller/wrapped content grows naturally; preserve existing Dashboard filter wrapping.
- Typography,Button32px,padding,gaps and interactions remain; Global Header56px unchanged.

## Form Fields and Long Content Overflow — 2026-12-21

Rules, inventory and process: [Form Fields Guideline](FORM_FIELDS_GUIDELINE.md).

Wrapper: Label 12/18 weight 500 → 6px → Control → 6px → Helper Text or Validation 12/18.
Control size M is 32px high: padding `0 8px`, gap 8px, radius 5px, border `#cfd4d3`, text 14/20.
Form grid: columns from 264px, gap 16px / 24px. Touch icon targets are 28px.

| Field | Too little room | Full content |
| --- | --- | --- |
| Text, Email, Code, Search | Scrolls horizontally while typing; ellipsis after blur | Tooltip |
| Select, Reference, Person, Product, Bag | One line with ellipsis | Tooltip, dropdown |
| Tree, Department, Cascading, Production Scope | Full path → first / … / last → … / last | Tooltip |
| Multi Select, Multi Person, Multi-value | Whole chips then +N, same rule as Table Multi-tag | Tooltip, dropdown |
| Number, Currency, Weight, Range, Calculated | `####`, never a cut number | Line below the field |
| File, Attachment | Middle of the name; extension kept | Tooltip |
| Textarea, Rich Text | Multi-line, scrolls inside | — |

- A single-line control never wraps or grows, at any content length or container width.
- Icon, Avatar, Clear, Chevron keep their size. An affix takes at most 40% of the field.
- The tooltip appears only when content is really cut. Mouse, Tab and touch open it; Esc
  closes it. Locked fields stay focusable for this reason.
- Copy on a shortened field gives the full value.
- Input Group stacks when its container is under 240px.

## Dropdown position and alignment — 2026-12-21

One rule in `src/shared-floating-popover.js` for Select, Multi Select, Searchable, Tree,
Person, Multi Person, Department, Record, Product, Bag and Advanced Filter tag values.

- Reference: the input control box (`data-popover-reference`), never the Field Wrapper or
  the trigger inside it. Start edges match, no horizontal offset.
- Width equals the rendered control width and follows it. Gap is 4px above or below.
- Bottom-start by default; opens upwards when the lower side is too short. Keeps 8px from
  the viewport and scrolls inside.
- Follows scroll, resize and layout changes. It hides while its field is scrolled away.
- Opening never moves or resizes the form.
- Cascading may grow to the right for extra columns. Calendar, Time, Month, Color and
  Production Scope keep their own width with the same start edge and gap.
- Every option is one line. Avatar, image, text and check share one centre line and icons
  never shrink; a cut option shows its full text on hover, touch or the keyboard-active row.

## Keyboard Shortcut Badge — 2026-12-22

Badge inside the existing Button, after the label: 18px high, min 18px wide, 0 4px padding,
3px radius, Inter 10px/500, 8px from the label. Primary `rgba(255,255,255,.16)` / white text;
secondary `#eef0ef` / `#4f5655`. Disabled inherits the Button. Button height stays 32px. Icon-only:
tooltip only. Overflow menu: badge right-aligned. Touch-only devices: hidden.
Behaviour: [Shared Keyboard Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22).

## List Overview Panel — 2026-12-25 (Draft, placement updated)

Order: Global Header → **List Overview Panel** → Page Header → Page Tabs → Toolbar → Table → Pagination. The panel
is the first element of the main content, 8px below its top; the Page Header (48px) follows directly. Outer padding
12px / 16px (incl. 1px border `#e4e6e6`), radius 8px, white, no shadow / gradient, **no title row**. Height **144px**
(body 120). Body: Chart 40% / Cards 60%, 8px gap, both 120px high. Chart: donut 104px (stroke 14), total 20px/600 +
11px label; top row 32px = Group By select (≤ 220px), no Active Filter chip (removed 2026-12-25; active state = highlighted Card / Segment, count on the table Filter button); legend rows 21px, 12px text,
independent scroll. Statistic Card 56px, padding 6px 12px, 8px gap, label 12px `#5f6666` with a 6px semantic dot,
value 20px/600 tabular, hint 12px `#737676` (ellipsis, value never truncated). Cards: ceil(n/2) columns (max 4);
panel width < 720px → body stacks, cards 2 columns. Active: brand `#07554b` border + inset 1px, `#f2f7f6`.
Overview Toggle: Page Header, first action, Shared Button ghost 32px, icon Visibility Off / Visibility 16px + text.
Hidden: no box. Table rows stay 36px.
Chart Tooltip (FIX 2026-12-25): Shared Tooltip `.ff-tip` (background, radius, z-index inherited) on the overlay layer
(`body`, or the open dialog), never inside the chart, so the chart overflow cannot clip it and it never takes a segment's
width. Width max-content, max-width min(280px, 100vw − 16px), padding 8px 12px, 12px / 18px, `white-space: normal`,
`word-break: normal` (words wrap only when needed; one word longer than the box breaks as a last resort). Line 1: group
colour dot + name (600); line 2: count + unit · percentage; “Khác (n nhóm)” adds its members. Placement: 12px above the
pointer (4px above a focused legend row), below when there is no room, kept 8px inside the viewport. Hover segment or
legend shows it, mouse leave / blur hides it; `pointer-events: none` (filter clicks pass through); no layout change. Behaviour:
[List Overview Panel](../components/SHARED_COMPONENTS.md#list-overview-panel--v10-draft-2026-12-25).
