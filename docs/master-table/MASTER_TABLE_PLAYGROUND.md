# Master Table Playground

Updated: 2026-12-10 (UPDATE35 Cell Types coverage). Entry: Component → Master Table Demo.
Module relocation: [Component](../modules/component/README.md); table/scenarios unchanged.

The former recruitment demo now composes the existing shared sidebar, data page,
primary/secondary tabs and `SEVAGO_UI.createTable`. It is not a recruitment business
page. No Production endpoint or business record is used.

## Architecture and configuration

- `src/modules/playground-data.js`: deterministic synthetic fixtures and one union
  schema of69 Cell Types fields, covering all35 registered shared renderer types,
  all14 Number Format presets, a custom Decimal and Single/Multiple/Mixed Attachments.
  Other ordinary feature/stress scenarios keep the original50 visible base fields.
- `src/modules/playground-page.js`: page lifecycle, scenario configuration and
  demo-only controls. One active shared iframe/controller is retained across compatible tabs and module
  switches. Specialist Number Format/Attachment schemas use the existing host lifecycle;
  no parallel table engine is created. `ready` resolves the current active host. Scenarios call existing `configure`, `setData`,
  `setDisplayState` and `refresh` APIs. No custom renderer or stylesheet is added.
- `build.py`: defers the old root auto-bootstrap in the composed output so the
  shared page adapter can initialize instead. `src/grid.js` is unchanged by this
  task. `?legacy=1` retains the former root bootstrap for legacy regression suites.
- Identity: user `playground-demo-user`, module `component`, page
  `master-table-demo`, table `master-table-playground`, schema version `1`, storage
  `sevago-playground-v1`. Saved Views use the engine's identity-scoped storage.
- Scenario switches intentionally restore the selected fixture/configuration and
  clear transient selections. They do not delete Saved Views. Save a personal View
  before changing scenarios to preserve exploratory column/query configuration.
- `SEVAGO_PLAYGROUND.ready` resolves the existing shared host;
  `selectScenario(primary, secondary)` is the page scenario API; `snapshot()` is QA
  inspection. No private engine state is mutated.
- Original ERP markup remains the shared iframe template and legacy QA fixture;
  it is not a second engine or active business data source in Playground.

## Source and documentation audit

Read AGENTS.md, ../standards/MASTER_LAYOUT.md, ../components/SHARED_COMPONENTS.md, ../standards/UI_SPECIFICATIONS.md,
MASTER_TABLE_CHECKLIST.md and CHANGELOG.md; inspected grid factory/renderers,
filter/sort/formatting engines, preview positioning, view persistence, virtualization,
shared host/page/sidebar/header, shell routing, build composition and existing
manufacturing/Bag page APIs. Existing modules remain unchanged.

### Renderer coverage

EXISTING shared renderers, all present in **Cell Types → Tất cả**:

| Family | Existing renderer keys |
| --- | --- |
| Basic | text, longtext, number, currency, date, datetime |
| Choices | select, multiselect, checkbox |
| People | person, group, createdby, modifiedby |
| Media | image, images, attachment |
| Links | url, email, phone, relation, oneway, twoway |
| Derived / display | barcode, qrcode, formula, lookup, progress, rating, numbering |
| Other | location, signature, flow, button, createdtime, modifiedtime |

Additional fixture fields exercise decimals, zero, negative and large numbers,
priority/single-tag via Select, multi-line text, an unbroken 800–899 character string,
multiple references, missing values, fixed width and flexible descriptions.
Rows vary reproducibly by index. Emails/links use example.invalid; Person values use fictional employee identities with string codes and names. Media uses bundled real photo fixtures (square/landscape/portrait), embedded once
and exposed as Blob URLs to keep stress records compact. Broken-image fixtures
are embedded invalid data, requiring no network. See assets/playground/README.md.

### PARTIAL and MISSING findings — separate GLOBAL_SHARED work

| Capability | Audit | Existing limit / proposal |
| --- | --- | --- |
| Decimal | EXISTING (Updates30/35) | Shared Number Format; All includes Custom Decimal6dp. Number Format Playground remains available. |
| Percentage | EXISTING via Number Format | PERCENTAGE2dp and LOSS_RATE4dp with explicit percent-point input convention; separate Progress renderer remains. |
| Time / Duration | MISSING | No dedicated renderer; not fabricated as Text. |
| Priority / single tag | EXISTING via Select | Uses existing badge renderer, not a separate priority engine. |
| Multiple Users +N | MISSING | Person is single-user; no fake array/avatar renderer added. |
| Avatar / Person format | EXISTING | Per-record photo + shared fallback, `[MSNV] - Full Name`; missing identity preserved; see Shared Person Cell contract (2026-12-02). |
| Multiple Images | EXISTING (Update33) | Shared adaptive attachment/image presentation, real gallery and error fallback. |
| Broken Image fallback | EXISTING | Image thumbnail keeps26px fallback; Person recovers to initials/silhouette. All contains both cases. |
| Formula / Lookup | PARTIAL | Display provided values, not a calculation/resolution engine. |
| Reference | PARTIAL | Existing linked-value rendering and full-value preview; no new linked-object resolver. |
| Attachments | EXISTING (Update 33) | Shared Attachment adapter: mixed kinds, adaptive +N, 320px list, preview/download by permission, error states. Office/CAD preview is P2. |
| Icon / Hierarchy | Icon MISSING · Hierarchy EXISTING (Draft, 2026-12-24) | No standalone icon renderer. Hierarchy is a table capability (engine `hierarchy` / `expandable`), not a cell renderer: see *Hierarchy & Expandable Rows*. |
| Disabled row Action | EXISTING (Update 15) | Shared Row Actions support a per-record disabled rule and reason; see Table Features → Row Actions. The Button cell renderer itself is unchanged. |
| Custom renderer API | EXISTING | Used by business modules; no new demo renderer or imported Bag-specific renderer. |
| Invalid data normalization | PARTIAL | Null/missing collapse to empty; malformed numbers/dates do not have a universal fallback. Malformed array shapes are not passed to array renderers. |
| Cell loading/error/locked gallery variants | PARTIAL | Existing legacy gallery-specific states are not exposed as a reusable cell configuration API. Table-level states are demonstrated. |
| Search | EXISTING | Update 21: filters records on all pages; No Search Results state with Xóa tìm kiếm. |
| Permission | EXISTING demo | Viewer/Admin simulation only, not backend authorization. |
| Column virtualization | EXISTING conditional | Uses current engine threshold; 50-column / grouped-pinned stress fixtures use 1,200 rows and Show All to activate it. Small fixtures retain normal rendering. No forced algorithm changes. |

## Scenarios and controls

| Primary | Secondary scenarios |
| --- | --- |
| Cell Types | Tất cả, Basic, Advanced, Overflow, Empty / Null, Number Format, Attachment |
| Table Features | Date Filter (Update34), Quản lý cột, Selection, Clipboard, Search / Filter / Sort / Group, Popover, Saved Views, Tô màu điều kiện, Manual Refresh, Summary Row, Row Actions, Export, Tag / Badge, Search nhiều giá trị |
| UI States | Default, Initial Loading, Refreshing (rows stay, Refresh icon spins), Empty, No Search Results, No Filter Results, Error, Disabled / Viewer, Permission / Viewer, Cell Range, Selected Cell, Selected Row, Selected Column, Expanded Preview |
| Layout Test | Few/many columns, one/three/zero rows, grouped header, pinned, hidden, fixed/flexible, no tabs, primary only, both tab levels |
| Stress Test | 60, 1,200, 10,000 records; 50 columns × 1,200 rows; long content; mixed tags/users/references; grouped header + pinned × 1,200 rows |
| Hierarchy & Expandable Rows | 01 Inline Hierarchy, 02 Expandable Row, 03 Multi-level Nested Table, 04 Record Detail, 05 Grouped Rows, 06 Search & Business Actions, 07 UI States, 08 Responsive & Stress Test (own shared tables, see below) |

Use the existing table toolbar for each feature; feature tabs do not create
replacement implementations. Filter, Sort, Group, Columns, Views, Conditional
Formatting and More use the latest shared popovers. Quick status/date filters are
available in More Actions. Table Features scenarios provide suitable fields for
manual testing; merely selecting a feature tab is not a completed feature test.

**Demo Controls** occupies the existing right action slot. It selects any scenario,
restores demo data/configuration, or triggers a real failed request in the demo
loader. It remains reachable when both tab bars are hidden. Clicking Master Table
Demo in the sidebar restores navigation tabs. The sidebar and launcher are shared.

Loading/error/empty can be held for inspection. Refreshing uses a 1.6-second demo
loader; ordinary refresh uses 300 ms. Failed refresh preserves existing data and
last successful timestamp; a subsequent shared Refresh retries successfully. No
polling, auto-refresh, production requests or business mutations are introduced.

Overflow has 3- and 30-line values, arrays and long filenames. Preview uses the
existing same-width, max-height, smart-positioned overlay; rows remain single line.

## Features available for manual regression

EXISTING, reused: resize/auto-fit/reset, reorder/drop/source highlight, pin/unpin,
hide/show, column management, adaptive width, layout reset, cell/row/column/range
selection, keyboard navigation/range, TSV full-value copy, AND/OR/nested filters,
quick column filter/sort, multi-sort, grouping, personal Saved Views, conditional
formatting, manual refresh, pagination, Show All, row/conditional column virtualization.

Verify mouse gestures, Shift+click, drag thresholds, copy into Excel, overlay
positioning at top/middle/bottom, pinned preview, user resizing to 72px, and persisted
Views after reload when changing the shared component. These interactions are
available here but are not all freshly tested by the Playground-specific suite.
Use the existing feature suites for exhaustive shared behavior regression.

## Verification

Fresh browser results: `tests/master-table-playground-results.json`; executable:
`node tests/master-table-playground.cjs`. It checks all cell scenarios, all layout
variants, UI states, actual 36px DOM row/cell height, header/body alignment, fill
container, window/sidebar resizing, stable host identity, stress/virtualization,
shared popovers, Saved View scope, preview geometry, refresh failure/retry and
manufacturing module switching. A screenshot is written to
`/tmp/sevago-master-table-playground.png`.

Stress timing in the JSON includes scenario setup, data cloning, rendering,
automation and fixed waits/scroll; it is not a pure render-time/FPS/memory benchmark.
This PAGE_ONLY task does not change engine performance, so no before/after engine
improvement is claimed. Use `tests/master-table-benchmark.cjs` for dedicated engine
profiling. Native clipboard/Excel and exhaustive pointer gestures require their
existing suites or manual verification; do not infer PASS from control presence.

Legacy suites expecting the old root ERP demo can run with
`SEVAGO_TEST_URL='http://127.0.0.1:6191/?legacy=1'`. Default URL must be used for
Playground integration checks. Production pages are also checked through default
module navigation by the Playground suite.

Backup before changes: `/tmp/sevago-before-playground.tgz`, plus the previous
standalone build `/tmp/sevago-before-playground.html`. Earlier uncommitted work is
preserved. No GitHub push or publication is part of this task.

### Fresh execution summary

| Suite | Result | Mode |
| --- | --- | --- |
| Playground integration | PASS — 10 checks, no uncaught JS errors | Default page, Chrome headless |
| Adaptive width | PASS | Legacy bootstrap plus shared custom/module instances |
| Module business regression | PASS | Legacy bootstrap |
| Bag weighing | PASS | Legacy bootstrap plus manufacturing navigation |
| Build / syntax / identical standalone outputs | PASS | `python3 build.py`, `node --check`, `cmp` |
| Existing source integrity | PASS | Byte comparison against pre-task archive: no existing `src/` file changed |

Stress observations (single Chrome run, includes automation/waits):

| Scenario | Records | Rendered rows | Rendered columns | Elapsed ms |
| --- | ---: | ---: | ---: | ---: |
| 60 | 60 | 33 | 8 | 281 |
| 1200 | 1200 | 33 | 8 | 312 |
| 10000 | 10000 | 33 | 8 | 609 |
| 50 | 1200 | 33 | 9 | 326 |
| long | 60 | 33 | 8 | 283 |
| mixed | 60 | 33 | 8 | 283 |
| grouped-pinned | 1200 | 32 | 9 | 360 |

Other historical reports were not rerun or relabeled by this task. Native Excel paste, memory/FPS profiling and the exhaustive pointer/conditional-formatting matrix remain UNVERIFIED in this page-only verification pass.

## Page Title parity fix — 2026-11-30

Playground opts into `sevago-master-layout` on its existing root. The existing Bag
content/title CSS rules accept this reusable layout alias; declarations and Bag
selectors retain their original behavior. `SEVAGO_UI.createDataPage({title})`
continues to create the same H1 + panel structure. No title wrapper, inline style,
new H1 component or copied sizing rule is introduced.

Removed the accidental generic shell spacing through reuse of the reference rule:
parent top padding 24px → 0; H1 bottom margin 24px → 0; line height 30px → 24px.
Actual H1 stays 56px high, 20px Inter/600, #303434, vertically centered and fills the
content width. At desktop, Primary Tabs move from y=160 to y=112, directly below H1.
Chrome checks at 1440px and 800px confirm matching Bag title metrics, zero gap to
Primary Tabs and 36px data rows. Screenshot: `/tmp/sevago-title-demo-1440.png`.
Sidebar widths retain their independent existing responsive behavior.

## Image fixture / global preview update — 2026-11-30

Image rows cycle through empty, square, landscape, portrait and broken values;
Multiple Images includes empty, single, three-photo galleries and a broken middle
image. The old PG placeholder is removed. Shared preview opens at the top-document
modal portal, covering the shell as well as the table. Local source photographs
are documented under assets/playground; no Production data or request is used.

## Barcode / QR fixtures — 2026-11-30

The All/Advanced scenarios now include real scannable Barcode and QR preview
controls. Barcode fixtures cycle through short, numeric, alphanumeric, supported
punctuation, overlong, invalid, empty and null values; QR includes Unicode examples.
The redundant empty-text field was replaced to retain a 50-column union and the
Empty / Null scenario. There are now 35 shared renderer types. Production data and
business module schemas are unchanged. Actual symbol generation is lazy/on-preview;
no 10,000-row eager barcode generation or external encoding request is performed.

The shared Barcode modal supports exact source copy and configured SVG/print
callbacks. Factory hardware scanning remains UNVERIFIED; see the master checklist.

## Search nhiều giá trị — Update 21, 2026-12-07

Table Features → Search nhiều giá trị (300 records). The buttons send real paste events: 5 codes, 5 more from
another page, duplicates, unknown code, leading zeros, only unknown codes, 250 codes. The status checkbox
combines a filter. This replaces the filtering notes of the 2026-12-01 section below.

## Multi-value Search regression — 2026-12-01

Use Cell Types / Tất cả to paste PG-00001 through PG-00012 or up to 1,000 codes.
The shared chip opens the value manager; compare value, Cell and record counts.
Unmatched values in this 60-record demo are only unmatched in its current filtered
source. Test optional Search Menu filtering, clear preserving ordinary filters and
Ctrl/Cmd+C / V from column selection. No page-specific search engine or fixture
changes were needed. Full fresh evidence is in
[Multi-value Search report](../reports/MULTI_VALUE_SEARCH_REPORT.md).

## Table Features → Summary Row — 2026-12-03

Location: **Table Features → Summary Row** (no new primary tab, sidebar item or page).
Same shared table instance; the Summary Row is the engine's optional Page Configuration
([contract](../components/SHARED_COMPONENTS.md#summary-row--global_shared--table_only-2026-12-03)).
Every other scenario calls `api.setSummary(null)` and renders exactly as before.

Fixture: 300 demo records, 50 / page, columns Mã Demo, Ghi chú dài, Số lượng (Number),
Giá trị (Currency), Người phụ trách, Ngày, Thập phân, Số âm, Số lớn (Currency), Trạng thái —
wide enough for horizontal scroll.

**Demo Controls** (panel above the table, this case only; reset when the case opens):

| Control | Effect |
| --- | --- |
| Show Summary Row | ON / OFF, default **OFF** (OFF = no row, no space) |
| Sticky Bottom | ON / OFF |
| Summary Label | label shown with the scope, e.g. `Tổng · Sau lọc` |
| Summary Columns | Số lượng, Giá trị, Thập phân, Số âm, Số lớn (default Số lượng, Giá trị, Số lớn) |
| Aggregation | SUM / COUNT / AVG / MIN / MAX / Custom (Custom = page rule "sum of positive values") |
| Summary Scope | Current Page / All Filtered Records / All Records |
| Dữ liệu | data / Empty / Loading |

Scroll, Column Pinning / Resize / Reorder / Visibility, Filter, Search, Group By and
Pagination are tested with the table's own header and toolbar on this case. The panel has
its own small demo-page style (`.pg-summary-props`); the table keeps only shared styles.

## Table Features → Row Actions — 2026-12-07

Records cycle through 0, 1, 2, 3, 4 and 8 actions, a disabled action and a per-record priority.
Controls: page configuration (per record / 0 / 1 / 2 / 3 / 4 / many), maximum Primary Actions
(1 / 2) and the resulting column width. Roles are changed in Demo Controls. Callbacks only open
a demo dialog.

## Table Features → Export — 2026-12-07

Page configurations (full / CSV only / excluded column / Admin only / off) and demo role for the
shared Toolbar export. Files contain demo data only.

## Table Features → Tag / Badge — 2026-12-07

Short and long Tags in Multi-select, Group, Priority, Label and Status columns. Thu nhỏ (72px),
slider and Mở rộng (360px) resize these columns together; manual column resize works as usual.


## Table Features → Filter First Column Menu — 2026-12-26

The menu is the shared default, so every scenario uses it. The scenario
adds a control bar: number of values (60 / 200 / 1.000 / 10.000), column by field type, “Mở menu cột”, a sample applied
filter (Trạng thái + Số lượng) and a real List Overview Panel on the same records. `Mã Demo` is the frozen column with one
value per record; `Image` shows a column without a filter. Collapse, Cancel, Apply and Clear are used in the menu itself.
`?columnMenu=classic` opens the same demo with the former menu, for comparison and regression only.

## UPDATE31 — Performance evidence

Run `tests/performance-update31.cjs before|after` against the preserved baseline and
current build using `SEVAGO_TEST_URL`. Same Chrome/headless/1728×1000, CPU1×, three
trials of actual Stress Test 60/1,200/10,000/50-column/grouped-pinned scenarios; no
feature flag override. Wide stress adds 10,000×56 through the same public Table API.
CDP CPU/timeline/heap/DOM evidence, separate lifecycle and full module navigation
probes live in `docs/handoff/validation-artifacts/performance-update31/`.

FPS is scripted rAF throughput, not hardware FPS; report medians, long tasks and
latency limits honestly. Mounted pages intentionally persist; GC counter plateaus
and disposed callback tests are checked separately from transient per-scenario heap.
No Row/Column virtualization thresholds or dataset sizes were reduced by UPDATE31.

## UPDATE35 - Full Cell Types Demo (PAGE_ONLY)

**All** now contains69 unique columns through35 existing renderer types. It uses
the same60 record IDs; no renderer or Shared Engine change. Basic/Advanced/Overflow
share the union fixtures; Empty/Null uses8 targeted cases. Number Format uses10 and
Attachment15 dedicated cases only on access. No automatic column groups are created.

Added coverage:

- All14 registered number presets: INTEGER, WEIGHT, PURE_GOLD, WEIGHT_LOSS,
  WEIGHT_RECOVERY, PURITY, KARAT, LOSS_RATE, PERCENTAGE, UNIT_PRICE_VND,
  CURRENCY_VND, CURRENCY_USD, DIMENSION, CARAT, plus Custom Decimal6dp.
- Person photo/fallback and leading-zero employee ID/full name; missing ID/name/avatar,
  missing Person and broken photo. Multiple Persons remains Missing, never an array
  passed to the single Person renderer.
- Single Image/Multiple Images, Single File/Multiple Files/Mixed Attachments; PDF,
  spreadsheet, Word, video, audio, archive, technical3D and generic file metadata reuse
  the Update33 adapter and real demo assets. Permission, loading, broken and missing-source
  states are represented. Office/CAD/3D content viewers remain unsupported.
- Date/DateTime/CreatedTime/ModifiedTime, null and business-timezone boundary fixtures.
  Date headers open the actual Update34 condition filter; no fabricated date-filter cell type.
- Case labels: default, negative, zero, large/small/trailing-zero, long/overflow,
  multiple values, empty, null, broken media, unsupported file, permissions and missing data.

Missing Shared renderers are listed in existing Demo Controls: **Time, Duration,
Multiple Persons, Standalone Icon, Hierarchy**. Percentage/Decimal are existing number
formats, not missing renderers. Formula/Lookup remain display-only supplied values.

Attachment metadata for All uses cached Blob URLs for embedded file sources, avoiding
repeated base64 payloads in60 records. Existing image thumbnail preparation is reused.
Deep Number/Attachment case datasets are not appended to All or stress rows. The
base50-field feature/stress visibility and source fixtures remain unchanged.

[Implementation and fresh scoped verification](../reports/MASTER_TABLE_CELL_TYPES_UPDATE35_20261210.md).

UPDATE35 attachment configuration: filename filtering opens the supported Advanced
Filter (`contains`); a Column Schema comparator uses `SEVAGO_ATTACHMENTS.text` for
name sorting. Shared metadata value-list filtering is not name-aware and remains
a reported engine limitation. All's file columns allow actual drag-resize; the
Attachment tab retains its existing width-slider configuration.

## Hierarchy & Expandable Rows — 2026-12-24

Draft · Pending Product Design Review. Primary tab of the same page (no new menu, route or sidebar item); source
`src/modules/hierarchy-demo-page.js` + `hierarchy-demo.css` (demo bar layout only). Specification:
[Shared Components § Hierarchy & Expandable Table](../components/SHARED_COMPONENTS.md#hierarchy--expandable-table--v10-draft-2026-12-24).

- While the tab is active the playground table (`master-table-playground`) is hidden and suspended, not destroyed;
  every demo mounts its own `SEVAGO_UI.createTable` / `SEVAGO_HIERARCHY_TABLE` once and keeps it (state survives tab
  switches). Identity: module `component`, page `master-table-demo`, table ids `hier-demo-*`, storage
  `sevago-hier-demo-*-v1`, user `playground-demo-user`.
- **Mock data**: every code contains `DEMO` and each demo bar shows “Mock data · DEMO”. The level-3 relation MPS →
  Planned Order → đơn hàng nguồn is a UI acceptance fixture, not an official Business Rule. Moving Planned Orders
  only changes the in-memory fixture; no API is called.

| Demo | Content | Controls |
| --- | --- | --- |
| 01 Inline Hierarchy | Cơ cấu tổ chức (4 levels) or Task → Subtask; shared toolbar, selection + selection action, row open → Drawer | Dataset, Số cấp hiển thị (2 / 3 / 4; deeper → overflow icon → Master Dialog data Drawer), Mở / Thu gọn tất cả |
| 02 Expandable Row | 30 MPS → Planned Orders (own schema, no toolbar, hug content) | Mở tất cả trên trang, Thu gọn tất cả |
| 03 Multi-level Nested Table | MPS → Planned Orders (Search, 48px strip) → Đơn hàng nguồn (row action → Drawer) → level 4 Dòng đơn when 4 levels are chosen | Số cấp hiển thị 2 / 3 / 4, Mở 3 cấp, Thu gọn tất cả |
| 04 Record Detail | 40 employees → read-only Shared Record Fields (3 columns) | Mở tất cả trên trang, Thu gọn tất cả |
| 05 Grouped Rows | 120 materials grouped Kho → Loại vật tư (Grouping Engine) | Toolbar → Nhóm (existing) |
| 06 Search & Business Actions | Child Search + selection; “Di chuyển sang MPS khác” (strip button disabled until selection + selection bar) → Shared Selection Dialog (single) → Master Dialog confirm → counts updated at source and target | Thu gọn tất cả |
| 07 UI States | 8 MPS, one per state | Default Collapsed, Single / Multiple / Three Levels Expanded, Empty, Loading (4 s), Child API Error → Thử lại, No Search Results, Read-only, Editable + Actions, Long Content |
| 08 Responsive & Stress Test | 1,000 MPS (page 50) × 2–30 Planned Orders, level-2 `maxHeight` 360 + Search, level-3 Search (40px strip) | Mở 10 dòng, Mở tất cả trên trang, Mở 3 cấp × 3 dòng, Thu gọn tất cả, render metrics |

QA API: `SEVAGO_HIERARCHY_DEMO.snapshot()`, `.table(key)`, `.child(scope, level, parentId)`; `SEVAGO_PLAYGROUND.snapshot().hierarchy`.
Executable: `node tests/hierarchy-expandable-table.cjs` (HX-01…HX-15, results in `SEVAGO_TEST_OUT`).

