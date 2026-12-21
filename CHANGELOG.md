# Changelog

## Shared Form Fields on all running screens, 2026-12-21

- Filters, dialogs, dashboard, production scope, both factory layouts and Master Record now
  use the shared form fields: 32px, Inter 14px, dropdown 4px below the field.
- Native values and events are kept; fields, data, validation and permissions are unchanged.
- Choosing an option inside "Bộ lọc nâng cao" no longer closes that panel.
- Report: `docs/reports/FORM_FIELDS_MIGRATION_20261221.md`.

## Form Fields Demo registered as redesign standard, 2026-12-21

- AGENTS, Page Redesign Standard and the page template now require the new Form Fields
  Guideline: 57 samples with stable IDs, one shared component per field type.
- Every picker option is one line with a full-text tooltip; copy on a shortened field gives
  the full value.
- Handoff shows a specification card and live demo buttons for each sample.
- Page Redesign Standard: Sidebar, content padding and tab sizes corrected to Master Layout.

## HOTFIX — Shared Dropdown position and alignment, 2026-12-21

- Pickers opened 9px to the right with a 3px gap because the popup followed the inner
  trigger. They now follow the input control: same left edge, same width, 4px gap.
- Applies to every form picker, Production Scope and Advanced Filter tag values.
- Person rows stay on one line with a full-name tooltip.
- Fixed a script error when closing the Month or Year panel with Esc.

## Form Fields Demo and overflow standard, 2026-12-21

- Component → Form Fields Demo: 8 tabs (Text, Number, Selection, Date & Time, Reference,
  Upload, Special, Composite), each with Component, Variants & States, Long Content &
  Overflow and Demo Controls.
- New shared engine `SEVAGO_FORM_FIELDS`: one Field Wrapper and one `type` per field. It
  reuses the existing popover, calendar, number, person, attachment and barcode systems.
- Overflow: single-line fields stay 32px; +N, compact path, file extension, full number
  line, and a tooltip for mouse, keyboard and touch.
- Handoff group F. Form Fields (`F-01`–`F-12`, `FORM-01`–`FORM-03`). Record Engine and
  business modules are unchanged.

## Row Actions by status — standard, 2026-12-15

- Actions that an ended status or role can never run are hidden; temporarily blocked ones
  stay disabled with a reason. Column width is unchanged and buttons align right.
- A destructive action on a page with several actions always stays in More.
- Demos: Master Table → Row Actions → Theo trạng thái, and the Master Record Bag tab.
  Record View re-reads permissions after saving. Business pages are unchanged.

## HOTFIX — Shared Cell Renderer Consistency, 2026-12-15

- One registry renders every cell from Schema type / semanticType in Master Table,
  Master Record, detail dialogs and factory panels; page `renderCell` code removed.
- Person fields that were plain text now show Avatar + `[ID] - Name`; missing parts are
  not invented. Print Rejections exports the worker as `[000101]` (was `000101`).
- Rows stay 36px; filters, sorting, records and business actions are unchanged.

## HOTFIX — Shared Page Header Padding, 2026-12-15

- Shared Page Header now hugs content:padding8px0,default48px with32px controls;
  fixed basis/height/min-height removed.
- Removed Record/Dashboard56px/padding12px overrides; existing wrapping,Typography,
  Button dimensions,gaps,alignment and actions retained. Global Header remains56px.
- Master Layout/UI specifications and affected Handoff sections synchronized.

## UPDATE39.1 — Configuration-driven Master Record Demo, 2026-12-15

- Six business-named tabs use one Shared Record Engine/Field registry and independent
  lazy Mock adapters; previous layout types remain configurable variants.
- Added conditional/default/read-only/disabled/validation/permission/action/slot
  configuration and all requested form field categories through existing UI systems.
- Generalized form-only line items; Receipt pricing and BOM quantity summaries have
  separate configurations. Actual local file upload/Preview and scoped Reset.
- Existing v1 Demo data, Master Table engine, business modules and Handoff preserved;
  Handoff sync waits for UI approval. Attachment fitting now optionally disables for
  Form reuse while existing Table defaults remain unchanged.

## HOTFIX — Shared Toast Notification, 2026-12-15

- Standardized the former per-table bottom notification into one shared top-center
  stack: four semantic types,44px offset,max480px,min48px,16px icons,200ms motion.
- Success3s,important Error manual-close,hover/focus/visibility pause,dedup/cooldown,
  scoped cleanup and screen-reader status/alert. No Page layout reservation/backdrop.
- Master Record operation results now use Toast; durable Form validation/errors
  remain inline. CRUD data and business callbacks are unchanged.
- Existing D-14 Toast and SEL-106 clipboard acceptance synchronized in Handoff.

## UPDATE39 — Master Record Demo, 2026-12-15

- Added Component → Master Record Demo beneath the unchanged Master Table Demo;
  Standard/Complex/Transaction have independent lazy read-only Shared Tables.
- Added schema-driven shared Create/View/Edit composition and separate editable
  form line items, reusing Header, buttons, controls, icons, Calendar and Modal Portal.
- Local CRUD/Duplicate persists actual Demo records; scoped Reset, validation,
  saving/error/unsaved/permission/empty/loading states and responsive presentation.
- Business modules and Master Table engine unchanged. Handoff sync/publication
  remains pending UI approval as required by UPDATE39.

## HOTFIX — Module Logo Asset Normalization, 2026-12-15

- Audited all27 module logos:22 include84px effect canvases around60px artwork;
  Header now uses22 derived SVG artboards so the main logo fills32px.5 assets
  already fill their frame and are reused. No CSS scale compensation.
- Original paths/colors/gradients retained,including composite People;outer shadow
  beyond the Header design artboard excluded. Launcher originals/effects unchanged.
- Shared registry API/layout/interaction retained;build verifies provenance hashes.
  Only A-02/A-03 Handoff specs/assets/demo synchronized.

## UPDATE38.2 — Production Dashboard UI V2, 2026-12-15

- Manufacturing Home opts into a scoped Shared Dashboard presentation:Header filters,
 4 overview KPIs + dispatch secondary,4 alerts,7/5 grouped bars/Donut,Workshop table.
- Content0 8px 8px;32px neutral KPIs,16px headings,compact Empty period and
  Information tooltips. Existing source,formulas,permissions,state and drill unchanged.
- Default Dashboard and unrelated Modules/Table Engine retained;E-01…E-07 and
  DASH-01/02 Handoff variants/specifications synchronized without new IDs.

## HOTFIX — Global Header Module Logo, 2026-12-15

- Confirmed Figma Header logo32px; former44.8px image box came from84px export
  effects scaled by32/60. Header now contains the full original asset in32px.
- Fixed32px wrapper/no shrink/no padding; object-fit:contain and no CSS scaling.
- Composite People layers preserved; Launcher60px, assets, Header56px, typography,
  gaps, interaction states and routing unchanged. A-02/A-03 Handoff synchronized.

## HOTFIX37.3 — Icon stroke and contrast, 2026-12-14

- Figma audit traced thin strokes to viewBox scaling (1.4→0.9333/1.12px), pale color
  to inherited #4C4D4D; default opacity was already100%.
- Shared Seva Line keeps original stroke via non-scaling-stroke; default Neutral/950
  #000000. Semantic/active/disabled colors and existing geometry/states retained.
- More Line refreshed from original24px Figma export; Material filled paths unchanged.
- Existing affected Handoff sections synchronized through the focused generator.

## HOTFIX37.2 — Interactive icon states, 2026-12-14

- Original Seva Line/Solid and official Rounded Fill0/Fill1 variants follow existing
  toggle/applied states in shared controls; Pin active uses Primary color.
- Disabled retains variant with scoped Disabled token; immediate actions remain
  Line, and App Launcher remains Solid24px. Observer bindings clean up on unmount.
- Only affected existing Handoff specs/demos/checklist sections synchronized.

## HOTFIX37.1 — App Launcher Solid icon, 2026-12-14

- Existing shared Header trigger uses the original Seva dots-grid Solid24px SVG.
- Other icon styles, Button geometry/colors/states and launcher behavior preserved.
- A-02/D-17 Handoff specs and embedded demo updated through a focused generator;
  existing IDs, anchors and unrelated content retained.

## UPDATE37 — Shared Icon System, 2026-12-14

- 123 semantic mappings use approved local SVGs:109 Seva Line /14 documented official
  Material Symbols Rounded fallbacks, sharing119 unique files with provenance/hashes.
- Existing Shared Icon API now renders SVG; generic legacy helpers and90 Lucide
  import names in25 Factory Monitor2 UI files use that implementation. Old Lucide
  dependency removed after verifying no consumers. Branding/specialized visuals stay.
- Icon/control geometry, currentColor states, read-only data and all business callbacks
  preserved. No Icon Library, Showcase, page or Sidebar entry added.
- Build, Factory build and TypeScript checks passed;54 focused/regression browser
  checks passed. Existing Handoff D-17 and embedded icons updated without changing
  other features or anchors. See the UPDATE37 verification report.


## HOTFIX — Component Handoff layout synchronization, 2026-12-14

- AGENTS.md now requires affected UI specs, demos/variants and applicable feature
  checklists to synchronize with the Component Handoff, preserving IDs/anchors and
  unrelated sections before publishing after successful validation.
- Primary Tabs44px/padding `0 12px`; Sidebar expanded width/max-width220px and
  collapsed56px synchronized into each existing embedded demo version. Scoped
  generator and fresh Computed Style measurements avoid a full handoff rebuild.
- 16/16 focused offline browser checks passed across local/published artifacts;
  IDs, anchors and all unrelated app bytes/catalog sections remain intact.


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


## 2026-12-14 — HOTFIX: Column Resize Handle Height

- Shared resize handle follows the full Header Cell height, including its1px bottom border:36px single/child and59px rowspan2; width7px and hover/resize behavior retained.
- Scoped Component Handoff synchronization updates existing C-03/C-04 and COL-02 without new IDs or unrelated changes.


## 2026-12-14 — UPDATE38 Manufacturing Execution Home Dashboard

- Added lazy `home` / Tổng quan sản xuất as Manufacturing App Launcher landing page
  and first Sidebar item,using original Seva Home Line/Solid assets.
- Added reusable Dashboard UI/Filter/KPI/Chart/Progress/Action/States,using existing
  Bag source,Scope,Shared Header,Number format and Date Picker. No Table engine edits.
- Contextual Bag navigation uses the same authorized scope/predicates; previous
  Search/Advanced Filters restore on context dismissal. Existing routes retained.
- Unknown completion timestamps/rates remain unavailable; resource/material-request
  sources not joined or invented. Workshop/plan counts use bag units.
- Synchronized existing Handoff with7 Dashboard sections/2 features and interactive
  state/responsive fixtures; previous IDs/anchors preserved.
