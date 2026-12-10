# Changelog

## 2026-12-10 - UPDATE36 Priority Cell Color System

- Added schema `tag.colorMap` keyed by stored Value/ID and a scoped red/amber/green
  semantic palette using the existing Shared Tag geometry; unknown values remain Neutral.
- Unified Cell, Column Filter and Advanced Filter tag colors without changing raw
  comparisons, copy or Saved Views. Added a lazy colored value list for mapped selects.
- Demo All covers levels/empty/null/unknown; Bags Priority reuses the shared renderer.
  Status/Execution and other Single Select palettes remain unchanged.
- [Fresh38/38 scoped checks](docs/reports/PRIORITY_CELL_UPDATE36_20261210.md).


## 2026-12-10 - UPDATE35 Full Cell Types Demo (PAGE_ONLY)

- Cell Types All:69 columns /35 real renderers /14 number presets plus Custom Decimal,
  still60 records. Added Single/Multiple/Mixed Attachments and explicit edge-case labels.
- Covered Person identity/avatar missing states, media failures, attachment permissions
  and business-timezone date fixtures using existing shared renderers and filters.
- Reused Blob file sources and lazy specialist datasets; no Shared Engine or business module changes.
- Missing renderers remain explicit in Demo Controls; no fake Time/Duration/Multiple Persons.
- [Coverage, files and fresh tests](docs/reports/MASTER_TABLE_CELL_TYPES_UPDATE35_20261210.md).


## 2026-12-10 — UPDATE34 Date & DateTime Filter

- Replaced date value-checkbox UI with one shared condition editor in Column/Advanced Filter.
- Added8 day operators, dynamic relative presets, business-timezone whole-day comparison
  and reusable280px calendar; existing query engine, draft and Saved Views retained.
- Column320 / Advanced516px,32px controls; other types retain checkbox filtering.
- Added Component Date Filter Demo, focused tests and timezone/legacy compatibility documentation.
- Verification: [UPDATE34 report](docs/reports/DATE_FILTER_UPDATE_34_20261210.md).


## Attachment Cell System — UPDATE 33, 2026-12-09

- Shared `SEVAGO_ATTACHMENTS` adapter for Attachment, Image and Multiple Images: mixed file kinds, 26px lazy thumbnails, 16px file icons, adaptive `+N` by real cell width.
- 320px Attachment List with File Search, Download and Download All by permission; Image/PDF/Video Preview reuse the shared modals. Office and CAD/3D: download only.
- Empty, Loading, Broken Image, Unsupported and no-permission states. Cells stay read-only at 36px.
- Component demo Cell Types → Attachment. [Report](docs/reports/ATTACHMENT_CELL_UPDATE_33_20261209.md).

## Page Header height, 2026-12-08

- Shared Page Header is 48px with padding `8px 0` again on every page. UPDATE 29 had set 56px; its action rules stay.

## Column Header icon alignment — HOTFIX 28.1, 2026-12-08

- Label, Pin, Filter, Sort and Dropdown sit on one centered row in 36px and 59px headers, including sticky and virtual columns. Gap 4px, Dropdown last.
- The Dropdown still appears on hover, focus or while its menu is open; it now takes its own place, so Pin moves left of it instead of being covered.
- Auto-fit reserves room for the icons. Header and row heights are unchanged.
- Shared Floating Popover (Hotfix 27.2): scrolling inside a panel no longer jumps back to the top, e.g. with 14 formatting rules.

## HOTFIX27.1 / UPDATE28 — Column Structure and native multi-level Header, 2026-12-08

- Shared Column Structure drives Header, Column Management and Saved Views. Flat tables no longer infer groups from Cell Types classification; Bags retains its genuine business groups through explicit Page configuration.
- Create/Rename/Ungroup and membership editing/drag in existing V2 More menus, with schema protections and unchanged records/types.
- Native Header36 or23+36=59px, rowspan/colspan,computed child widths,sticky/pin/virtual tracks; Data Rows remain36px. Removed the external24px band.
- Updated specs,Feature Checklist,Component scenarios and HTML Handoffs. [Report](docs/reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md).

## Column Management V2 — UPDATE 27, 2026-12-08

- Shared280px panel with Eye visibility, schema-group tree,222px More menus, width form and global/footer actions. Existing Column State/Saved Views remain authoritative.
- Whole-group/child drag, floating preview, drop feedback and edge auto-scroll; schema locks, minimum72px and viewport pin suspension retained. Column-only edits preserve query/filter/sort/group/selection.
- Material Symbols Rounded16px and one additional official local glyph; Component demo cases4/50/56/grouped/required/pinned.
- Updated Shared/UI specifications, Feature Checklist and HTML Handoffs. [Report](docs/reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md).

## Shared Toolbar icons — Update25, 2026-12-08

- Official Material Symbols Rounded mapping for all Shared Master Table Toolbar tools and search/dropdown controls, via the existing Shared Icon component.
- Fixed16px / FILL0 / weight400 / grade0 / opticalSize20 / currentColor; existing32px controls, layout, labels, counts, tooltips, states and handlers retained.
- Local official subset extended70→74 glyphs; existing generic aliases, Sidebar/menu/Row Action mappings and font version retained.
- Shared Components, UI Specification and both HTML Handoffs updated. [Report](docs/reports/TOOLBAR_ICON_UPDATE_25_20261208.md).

## App Launcher simplification — Update24, 2026-12-08

- Application items show only their existing icon and centered Title, max2 lines/ellipsis and8px gap, with compact intrinsic height.
- Description stays in registry data for Search and full hover Tooltip; implementation status is retained in Tooltip.
- Existing icon assets/colors, names/groups,4-column grid, access/navigation, header/search/footer and mounted page state are preserved.
- UI Specification and both HTML Handoffs updated. [Report](docs/reports/APP_LAUNCHER_UPDATE_24_20261208.md).

## Shared Table Search — Update 21, 2026-12-07

- Search shows only matching records, on all pages, together (AND) with Column and Advanced Filters. It no longer only highlights; the "Lọc kết quả" option and the Previous / Next buttons are removed.
- Pasted lists append, match exactly (OR) and are managed from the "N giá trị" chip: add, replace, select, delete, delete unmatched, clear, undo.
- Options: Chứa từ khóa / Khớp chính xác / Tìm kiếm nhiều giá trị / scope. New page setting `search.fields`.
- Demo: Component → Master Table Demo → Table Features → Search nhiều giá trị.
- [Report and limits](docs/reports/TABLE_SEARCH_UPDATE_21_20261207.md).

## Shared Table Loading State — Update 19, 2026-12-07

- One 40px circular spinner with "Đang tải dữ liệu...", centered in the table body, on every Master Table page; old icon and simulated-loading text removed.
- Refreshing keeps the current rows and spins the Refresh icon.
- [Report](docs/reports/TABLE_LOADING_UPDATE_19_20261207.md).

## Adaptive Tag / Badge ellipsis — Update 18, 2026-12-07

- Shared Tags shrink with the column and show `…` with full padding instead of cut-off text; shortened Tags open the Smart Preview.
- Demo: Component → Master Table Demo → Table Features → Tag / Badge.
- [Report](docs/reports/TAG_ELLIPSIS_UPDATE_18_20261207.md).

## Column Filter access & active indicator — Update 17.5, 2026-12-07

- The checkbox Column Filter opens from the column menu → "Lọc theo [Tên cột]"; the always visible filter button of Update 17 is removed.
- A Primary filter icon appears beside the label only while a filter is applied to the column, without layout shift.
- [Report](docs/reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Column Filter & Advanced Filter sync — Update 17, 2026-12-07

- Filter icon beside every filterable column label: clear, select all / none, value search, checkboxes with record counts, cancel / apply.
- Same state and engine as the Advanced Filter, synchronized both ways; AND / OR and groups preserved. Value lists now also work for text, number and date conditions.
- [Report](docs/reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Shared Table Export — Update 16, 2026-12-07

- Toolbar Export button: Excel / CSV; filtered, selected or all permitted records; visible or all permitted columns; configurable per page and role.
- Export removed from More; Print Rejections list export moved from the Page Header. "Xuất Excel phân công bag" stays a business export.
- [Report and limits](docs/reports/TABLE_EXPORT_UPDATE_16_20261207.md).

## Adaptive Row Actions — Update 15, 2026-12-07

- Shared Actions column supports several business actions per page (`rowActions`): 0–2 icons, or 1–2 Primary Actions + More; 46 / 76 / 108px column, 28px buttons, 16px icons.
- Permission, Visible, Disabled and Priority per record; destructive actions last in the menu after a divider.
- Demo: Component → Master Table Demo → Table Features → Row Actions. Business pages keep their single "Mở chi tiết" action and callback.
- [Report](docs/reports/ROW_ACTIONS_UPDATE_15_20261207.md).

## Table Footer padding — Update 14, 2026-12-07

- Shared `grid-footer` padding 8px → `8px 0 0`: Record Count and Pagination align with the table edges; height 40px, full width, 24px controls and all functions unchanged.

## Table Footer & Pagination — Update 12, 2026-12-07

- Shared footer 48px → 40px border-box, pagination controls 24px high, table viewport +8px. [Report](docs/reports/TABLE_FOOTER_UPDATE_12_20261207.md).

## Page Header & Toolbar alignment — Update 13, 2026-12-07

- Shared Page Header 48px, padding 8px 0 (was 56px / 12px 0); Title 16px, Scope / Action 32px and the four variants unchanged.
- Component: Demo Controls moved from the Table Toolbar to the Page Header Action Slot (same button and functions).
- Shared Table Toolbar split into Left Group (Filter, Sort, Group, Search) and Right Group (Columns, Saved Views, Refresh, More) aligned to the table's right edge; existing handlers, icons, menus and engine retained.
- [Report](docs/reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).

## Shared Toolbar and Page Header — Updates 06–08, 2026-12-07

- Compact shared toolbar: canonical tool order, independent Saved Views and Refresh; headerless More menu; existing exports, storage and table handlers retained.
- Date/status shortcuts in Advanced Filter; role/display simulation in Component Demo Controls only.
- Shared Page Header 56px (Update 08 supersedes 40px), semantic 16px H1, optional page Scope and existing business actions. Original business button nodes and guards move once; selection/row actions stay unchanged.
- Bag Scope beside title; four Header variants in Component → Layout Test. Primary44/Secondary48, content spacing8 and 36px rows retained.
- Reports: [Toolbar](docs/reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md), [Header](docs/reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md).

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


## 2026-12-08 — HOTFIX27.2 Toolbar Popover Positioning

- Share one body/application Portal positioning controller across Filter, Sort, Row Group, Columns, Saved Views and More.
- Live Bottom Start anchor,4px gap, Shift/Flip and side-aware max-height/internal scroll; preserve trigger active state and original callbacks.
- Track resize/ancestor scroll/content; preserve owned menu Escape priority and remove observers on suspend/destroy.
- Update shared specification, UI/checklist and generated offline Handoffs.


## 2026-12-08 — UPDATE29 Page Header Action System

- Shared Header56px/Title16px; max2 direct actions/one Primary, priority-controlled Secondary→Primary→Overflow.
- Move original Button nodes into shared Bottom End/4px menu on responsive layouts; retain permission/visibility/disabled state and callbacks.
- Component demos0/1/2/3/5/Responsive; no new production business actions or Table tool movement.
- Keep existing Button/Material Symbols and Floating Popover; synchronize specifications and generated Handoffs.

## 2026-12-09 — UPDATE30 Shared Number Format System

- Reuse Number/Currency/Formula renderers with one codec/formatter,14 schema-driven presets, comma/dot, trailing zero and explicit units/percent conventions.
- Preserve raw data; exact decimal-string comparisons/tokens; raw Clipboard and formatted Preview/Search/Filter labels/Summary.
- Extend existing XLSX writer with numeric cells/styles and precision-safe text fallback; no new export engine.
- Map only verified count fields; unverified weight/purity/dimension precision remains unchanged.
- Add Component Number Format fixtures/Playground, specifications, feature checks and generated Component Handoff.


## 2026-12-09 — UPDATE31: Full Project Performance Audit & Optimization

- Profiled actual Stress Test and implemented MES/Factory routes with Chrome CDP;
  preserved the uncommitted UPDATE30 state in a separate checkpoint.
- Batched adaptive-tag geometry reads, shared column geometry within each render,
  and indexed selection/compute-owned visible IDs without limiting source/Clipboard.
- Added explicit Grid teardown, observer/timer/RAF/global-event cleanup and guards
  against DOM writes from disposed asynchronous Refresh/Summary operations.
- Deduplicated approved Inter/portrait payload in the generated iframe template;
  preserved assets, offline support, all UI and one shared engine.
- Added reproducible benchmark/lifecycle/integrity probes and generated
  `SEVAGO_PERFORMANCE_REPORT.html` with raw evidence and known limits. No deploy.
