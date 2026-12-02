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

Header content keeps existing title geometry and no new leading/drag icon. Dropdown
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
| P0-09 Columns | Existing popover search/count/visibility/pin/width/panel drag/reset; required and schema locks explained |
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
`renderExpandedCell` or use the existing `renderCell` expanded context.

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

Desktop width adapts to content structure: 640px empty, 680px one condition, 700px
multiple root terms and 720px with groups, capped to the actual table-root viewport.
Root padding is 16px horizontally, controls 32px, row gaps 8px. The popover anchors
below Filter, left-aligned where possible, clamps to edges and flips above if needed.
Only Body scrolls; Header and Footer stay visible. Resize repositions the same draft.

A desktop condition is one row: optional connector (32px) → field (184px) → operator
(112px) → value (remaining space) → neutral 16px X in a 28px hit area. Long labels and
values use ellipsis/title tooltips. Select/input/radius/type/color are the shared
controls. Number/date bounds share the value region; typed Boolean/select/membership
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

## Shared Main Content Padding — 2026-11-30

Master Layout main content uses `padding: 0 16px 16px`, provided by
`--sevago-main-content-padding` on `.sevago-module-host` and consumed by `.sm-content`.
Apply the same value on desktop and narrow screens, including Master Table Demo,
Danh sách bag and Danh sách Cân Bag. No page-specific or nested spacing compensation.
Keep 56px titles, primary/secondary tabs, toolbar, cell padding, 36px rows and footer
unchanged. Adaptive width fills the new content width without storing computed growth.

## Multi-value Search — 2026-12-01

Single Search keeps the current input and interactions. Multi-value paste displays
an `N giá trị` chip in the same 320px × 32px control; no new toolbar row or expanded
height. Reuse shared Popover/controls to view/filter/add/remove values and show separate
value, Cell and record counts. The list scrolls internally; values beyond its first
100 UI rows still participate in search. Search Menu adds a `Lọc kết quả` checkbox,
default off. Search does not hide rows unless this option is explicitly enabled.
No changes to 36px rows, header/body geometry, selection colors or existing table
interactions. Full parsing/matching/completeness rules and public APIs have one source:
[Shared Multi-value Search](../components/SHARED_COMPONENTS.md#shared-multi-value-search--search-multi--2026-12-01).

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
