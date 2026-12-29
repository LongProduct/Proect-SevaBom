# SEVAGO Shared Components v1.0

This API is a composition layer around the existing stable components. It does not
replace the grid renderer, algorithms, event dispatch, record model or global shell.
Visual and interaction rules are in `../standards/MASTER_LAYOUT.md`; scope rules are in `AGENTS.md`.

Current launcher/icon contract: [App Launcher and Application Icons](APP_LAUNCHER.md).

## Inventory

| Component | Implementation | Supported extension |
| --- | --- | --- |
| Header | `SEVAGO_SHARED_HEADER` | name, icon, iconSize, optional slot node |
| App Launcher / router | `SEVAGO_SHELL` | registerModule metadata, navigate, route/page config |
| Shared Icon | `SEVAGO_ICON.create` | name, size, color, fill, weight, grade, opticalSize, className; [contract](ICON_SYSTEM.md) |
| Sidebar | `SEVAGO_SHARED_SIDEBAR.create` | menu, active/expanded/collapsed state, onNavigate |
| Page Header | `SEVAGO_UI.createPageHeader` | title, optional Scope node and existing business button nodes; four variants |
| Page / title / tabs | `SEVAGO_UI.createDataPage` | title, pageHeader, tab keys/labels/callbacks, optional tabs |
| Data-module lifecycle | `SEVAGO_UI.defineDataModule` | pages, independent sources, selectRows callbacks |
| Table host | `SEVAGO_UI.createTable` → `SEVAGO_GRID_HOST.create` | schema, source, config, toolbar, actions |
| Embedded Data Table | `SEVAGO_UI.createTable(el,{mode:'embedded'})` = `SEVAGO_EMBEDDED_TABLE.create` → same `createTable` | Section Header, hug height, pagination policy, states, editable rows; [§ Embedded Data Table](#embedded-data-table--embedded-mode-2026-12-23) |
| Toolbar | `SEVAGO_UI.mountToolbar` | canonical tools, Advanced Filter shortcut bindings, feature visibility |
| Native Column Header | same `SEVAGO_GRID` / `Column Structure` | Single36px or Group23px + Leaf36px; max2 levels |
| Selection Bar | `SEVAGO_UI.mountSelection` + existing engine | copy label, selection label, actions |
| Form Fields | `SEVAGO_FORM_FIELDS.create / form` | type, label, options/load, validation, states; [guideline](../standards/FORM_FIELDS_GUIDELINE.md) |
| Common Selection Dialog (Draft) | `SEVAGO_SELECTION_DIALOG.open / select` | list / table / tree, single / multiple, domain presets, local or server data; [specification](SELECTION_DIALOG.md) |
| Master Dialog & Drawer (Draft) | `SEVAGO_MASTER_DIALOG.confirm / form / config / detail / data / select / unsaved / open` on `SEVAGO_MODAL_PORTAL` | dialog / drawer, size tokens S…3XL / S…L, dirty guard, saving + retry; [specification](MASTER_DIALOG_DRAWER.md) |
| Hierarchy & Expandable Table (Draft) | engine options `hierarchy` / `expandable` on `SEVAGO_UI.createTable`; levels via `SEVAGO_HIERARCHY_TABLE.create / expandable` (Embedded Tables) | Inline Hierarchy, Expandable Detail, Multi-level (recursive, `maxLevels`), Record Detail, Grouped Rows (Grouping Engine); [§ Hierarchy & Expandable Table](#hierarchy--expandable-table--v10-draft-2026-12-24) |
| Floating Popover | `SEVAGO_FLOATING_POPOVER.mount / place` | anchor, reference, width, matchWidth, placement |
| Grid + Footer + Pagination | existing `SEVAGO_GRID.create` | existing instance options / public controller |
| Dialog/Popover/Tooltip/Checkbox | existing engine component system | public callbacks/renderers only |

No new modal, pagination, checkbox, table engine or launcher is created by v1.0.
All adapter-managed selectors/styles are shared or scoped to an isolated table Document.
Bag compatibility class hooks/attributes remain available for existing tests/integrations.

## Shared table spacing — Update 03

Advanced Data Table's `.content` has 8px padding; `.toolbar` has margin `0 0 8px`.
Both are owned by `src/grid.css` for iframe-hosted and legacy grid instances.
`SEVAGO_GRID_HOST.create` inherits the engine's content spacing without overriding it.
`SEVAGO_UI.mountToolbar` retains control order/gaps, 32px height and existing handlers.
Header/Row/Cell metrics and all public APIs are unchanged. Adaptive/flex sizing fills
the available width/height; no page-specific CSS is required.

## Add a data module using configuration

Call this after shared helpers load, before shell startup via
`SEVAGO_MODULE_DEFINITIONS`, or register the returned definition at runtime using
`SEVAGO_SHELL.registerModule`. Do not add this example as real business data.

```js
const definition = SEVAGO_UI.defineDataModule({
  id: 'example-module',
  name: 'Tên ứng dụng',
  description: 'Tên nghiệp vụ',
  group: 'Vận hành sản xuất',
  icon: moduleIconDataURL,
  sidebar: [{id: 'records', label: 'Danh sách'}],
  pages: [{
    id: 'records', name: 'Danh sách', title: 'Danh sách',
    // Fetch once on first mount; no realtime polling.
    dataSource: async () => repository.list(),
    tabs: {
      primary: [{key: '', label: 'Tất cả'}, {key: 'waiting', label: 'Chờ xử lý'}],
      secondaryByPrimary: {
        waiting: [{key: '', label: 'Tất cả'}, {key: 'assigned', label: 'Đã điều phối'}]
      }
    },
    // Data policy belongs here, not in a shared widget or engine.
    selectRows: (records, state) => records.filter(record =>
      (!state.primary || record.status === state.primary) &&
      (!state.secondary || record.execution === state.secondary)),
    table: {
      primaryKey: 'code',
      schema: [
        {key: 'code', label: 'Mã', type: 'text', width: 150},
        {key: 'status', label: 'Trạng thái', type: 'select', width: 150, group: 'Thông tin'}
      ],
      defaultPinnedColumns: ['code'],
      defaultHiddenColumns: [],
      toolbar: {features: {group: true}},
      export: {filename: 'SEVAGO_Danh_sach', sheetName: 'Danh sách'},
      selection: {copyLabel: 'Sao chép mã', actions: []}
    }
  }]
});
window.SEVAGO_MODULE_DEFINITIONS = [
  ...(window.SEVAGO_MODULE_DEFINITIONS || []), definition
];
```

Each definition owns its navigation state and a separate page state/data context.
Each page source is cloned into its own records; each table is a separate Document/root.
Switching primary resets secondary; a module/page roundtrip preserves active tabs and
table state because the DOM/controller stays mounted. Page-specific state can be added
to the supplied state object. Loading/error/retry stay local to the page. Placeholders
and non-table pages can continue using an independent custom `mount` lifecycle while
reusing the global Header/Sidebar and design system.

Module `headerSlot({state,data})` can return an element or `{element, show, hide}`.
The helper attaches it with `SEVAGO_SHARED_HEADER.setSlot`, shows it while that module
is active, and hides it on module exit. Complex page-specific availability (as with Bag
scope) stays in that module's custom lifecycle.

## Compose a page in an existing module

`SEVAGO_UI.createDataPage({section, title, primaryTabs, secondaryTabs, compatibility})`
returns `section`, `panel`, `primary`, `secondary`, `slot`, `setTabs`, `destroy`.

- Tab item: `{key, label}`. Primary items are configured once on creation.
- Shared Primary strip/items:44px; strip padding `0 12px` (HOTFIX 2026-12-14), item padding `10px 16px`, unchanged14px/20px
  typography and active/hover/keyboard behavior (Update 04). Secondary uses 48px
  with 32px items and 8px container padding (Update 05); item gap/style stays unchanged. All sizing belongs to `shared-data-page.css`.
- Tab options: `{items, label, attribute, onChange}`; `attribute` is an optional
  compatibility data attribute, not a new grid identifier.
- `setTabs({primary, secondary, secondaryItems, secondaryGroup})` paints state only.
  Filtering and business state changes remain caller-owned.
- `secondaryItems: []` hides the entire secondary area. No primary items hides primary.
- Horizontal keyboard navigation uses arrows/Home/End, one tab stop per active strip.
- `compatibility` can retain legacy page/panel/primary/secondary/slot classes. New pages
  should use the canonical `.sevago-*` classes rather than copying Bag classes.

```js
const page = SEVAGO_UI.createDataPage({
  section, title: 'Danh sách',
  primaryTabs: {items: [{key: '', label: 'Tất cả'}], onChange: applyPrimary},
  secondaryTabs: {onChange: applySecondary}
});
page.setTabs({primary: '', secondary: '', secondaryItems: []});
const table = await SEVAGO_UI.createTable(page.slot, tableOptions);
// On module/page exit: table.api.suspend(); on return: table.api.resume().
// On permanent removal: table.destroy(); page.destroy().
```

## Table composition options

`await SEVAGO_UI.createTable(container, options)` returns the original host shape
`{iframe, api, destroy}` with composed-adapter cleanup. It uses exactly the existing
`SEVAGO_GRID` factory, once per isolated Document. Do not instantiate another engine
or duplicate grid source in the child document.

Existing options are forwarded: `id`, `title`, `storageKey`, `schema`, `primaryKey`,
`data`, `config`, `totalCount`, `selectionLabel`, `searchPlaceholder`, `primaryTitle`,
`primaryLabel`, `actions`, `toolIds`, `renderCell`, `onOpenRecord`, `hostCSS`,
`summary` (optional Summary Row, off by default — see [Summary Row](#summary-row--global_shared--table_only-2026-12-03)).

Additional composition options:

| Option | Meaning |
| --- | --- |
| `dataSource()` | Optional async initial source; caller may instead supply `data` |
| `defaultColumnOrder` | Ordered field keys; missing schema fields appended |
| `defaultColumnWidths` | Object keyed by field key |
| `defaultPinnedColumns` | Field keys; utility columns keep engine behavior |
| `defaultHiddenColumns` | Field keys hidden initially |
| `config.columns` | Existing complete column config wins over the above defaults |
| `columnGroups: true` | Explicitly declare genuine default groups from schema `group`; default is flat |
| `columnStructure` | Explicit group definitions `{id,label,columns,required?,locked?}` for Page defaults |
| `toolbar` | Toolbar config or function of `api` returning config |
| `selection` | Copy label and configured selection business actions |
| `additionalActions` | Optional right-side actions `{id,label,run(api)}` |
| `compatibility` | Retain legacy grouped-header selector hooks when true |
| `mode: 'embedded'` | Embedded Mode of the same engine (section composition) — see [Embedded Data Table](#embedded-data-table--embedded-mode-2026-12-23) |
| `pageSizes`, `pageSize` | Engine page-size choices (positive integers and/or `'all'`) and the initial size; default `[50,100,'all']` / 50 unchanged (2026-12-23) |
| `stateText` | `{empty|error:{title,message,action:false|label}}` replaces the default state copy; default text unchanged (2026-12-23) |

`schema` entries keep existing `{key,label,type,width,hidden,group}`. `type` selects the
existing shared cell display; see [Cell Renderer Registry](#shared-cell-renderer-registry--hotfix-2026-12-15).
Project pages must not supply `renderCell`: it remains only for API compatibility. It may return custom
markup for a specific field or `null` to retain the standard renderer. It must stay
read-only and fit a 36px row. Escape untrusted values with supplied helpers. `group`
is presentation metadata, not the engine's record-grouping configuration.

`config` supports the engine's existing `columns`, `filters`, `logic`, `sorts`, `groups`,
`rules` etc. Filter/sort entries use `field`, not `key`. Numeric/date values must have
correct source types. Do not hide columns just to make the grid fit the viewport.

The returned controller retains existing `snapshot`, `getRows`, `getSelection`, `setData`,
`configure`, `setDisplayState`, `clearSelection`, `showDialog`, `dismissTransient`,
`suspend`, `resume`. `setData` defaults to resetting page and pruning row selection
outside the new source, while preserving table configuration. It does not persist
records to a backend or turn on realtime updates. Source refresh/API integration is
owned by the caller. State persists in the mounted instance across navigation; full
reload persistence remains limited to the engine's existing localStorage behavior.

No primary callback means no primary business button in new composed tables. Shared
composition disables legacy Planned Order selection action by default. A page must
supply its own business actions rather than inheriting an unrelated module's action.
The root legacy page retains its own original behavior unchanged.

## Toolbar configuration

```js
{
  label: 'Công cụ bảng',
  // Canonical order is shared, not overridden per page (Update 06).
  features: {sort: true, group: true, columns: true, more: true},
  quickFilters: [{
    key: 'status', field: 'status', options: [{key: 'open', label: 'Đang mở'}],
    allLabel: 'Tất cả trạng thái',
    getValue: api => getStatusFromConfig(api.snapshot().config),
    onChange: (value, api) => applyStatusConfig(value, api),
    disabled: false, title: 'Trạng thái'
  }]
}
```

Controls keep original IDs and event handlers. Generic engine controls are not
reimplemented. Keys `filter/sort/group/search/date/status/columns/more` refer to the
existing engine DOM. Quick filters may identify an existing control by `selector` or
provide an extension `element`, and support `options`, `allLabel`, `getValue`,
`onChange`, `disabled`, `title`, `description`. An extension must provide real binding;
there is no inferred business filter. The default native date control uses engine
`config.date` against record `created`; do not substitute another date field.

`features` controls toolbar visibility only. v1.0 does not introduce switches that
rewrite/disable grid algorithms or security guarantees. Permissions must be checked
by business handlers; UI disable/hide is not backend authorization.

Update 06 uses the same canonical order for Bag and other shared pages. Quick filters
appear inside Advanced Filter, with Apply/Cancel semantics. A mapped `field` uses the
existing Advanced condition editor when present, avoiding contradictory duplicate fields.
Missing Bag creation dates remain disabled
with their explanation; this task does not invent metadata or change demo records.

## Grouped Header adapter

Native Header now reads the same `config.columnStructure` and `config.columns` as
Column Management. Single-level is36px; actual groups add a23px Level1 above36px
leaf headers (59px total). Ungrouped fields/utilities use native `rowspan=2`; groups
use visible-child `colspan`. Both levels stick within the same table scroll surface.
There is no external24px group band. `mountColumnGroups(doc,{schema})` remains as an
explicit compatibility API delegating to `SEVAGO_GRID.mountColumnStructure`; it does
not mount another renderer or infer groups while a panel is opened.

## Contextual selection actions

```js
selection: {
  copyLabel: 'Sao chép mã',
  actions: [{
    id: 'validate', label: 'Xác nhận', primary: true,
    enabled: rows => rows.length > 0 && canConfirm(rows),
    run: async (rows, api) => confirmThenExecute(rows, api),
    onError: error => showBusinessError(error)
  }]
}
```

The engine owns visibility: checkbox-selected records show the bar, cell/range-only
selection does not. Actions receive only that instance's selected records. Page
handlers own confirmations, eligibility checks and effects. Do not treat the example
as authorization to add a new business operation. Existing Bag currently has only
copy/deselect, while legacy Planned Order behavior remains protected.

## Header API

`configure({name,icon,iconSize,logoHTML,legacy})` changes only title/logo content in the
existing header. `logoHTML/legacy` support the preserved original shell; new modules
should provide `icon`/`iconSize`. `setSlot(owner,element)`, `getSlot(owner)` and
`clearSlot(owner)` manage optional content with no wrapper. Slot content must fit the
fixed 56px header, truncate long paths and own its overlay dismissal/lifecycle.

## Extension boundaries

New module files supply independent repository/data access, business rules, approved
custom cells, routing/menu metadata and page configuration. Shared files must not
import module repositories, status lists, source records or Planned Order/Bag logic.
Default layout/style values come from the existing design system; no new token values
or frameworks were introduced. Existing compatibility roots are not silently migrated
through a new renderer. Use the regression matrix before changing public adapters.

## Adaptive column sizing (default for all shared grid instances)

No page opt-in is required. `config.columns[].width` remains the base/user width.
The engine creates computed display widths in memory and uses them for colgroup,
header/body geometry, sticky offsets, scroll navigation and drag/preview positioning.
Data and business callbacks are unchanged. ResizeObserver handles real container size
changes; resume/configuration changes recompute from the current container.

Optional schema fields:

| Field | Meaning |
| --- | --- |
| `flexGrow` | Nonnegative weight; extra space uses base width × weight |
| `fixedWidth: true` | Never grow this column automatically |
| `widthLocked: true` | Never grow this locked column automatically |
| `minWidth` | Lower width bound; at least the existing 72px manual minimum |
| `maxWidth` | Upper bound for computed growth and manual resizing |

Text/reference/person/link/tag fields grow by default with weight 1; longtext uses 2.
Number/status/date/media and other types use 0 unless explicitly configured.
`config.columns[].widthCustomized` tracks manual resize/auto-fit (true) or reset
(false). Missing legacy flags infer customization when width differs from the schema.
This flag survives View save/load along with the base width. Computed values never do.

Surplus first goes to growing, non-fixed, non-customized columns, respecting caps and
redistributing unused shares. Remaining surplus uses `adaptiveWidth: {fallbackColumn:
'fieldKey'}` passed to `createTable`; when absent/unavailable the last visible non-fixed
business column is the default fallback. If it reaches its cap, remaining non-fixed
columns are tried from right to left. A fallback can grow a customized width or a
zero-weight type in display only, but cannot override fixed/locked/max constraints.
If every column is fixed/capped there is no legal fill solution; configure an uncapped,
non-fixed fallback to guarantee fill. Utility columns are never fallback candidates.

Reset restores the schema base and growth eligibility. Drag resize starts from the
actual rendered width, avoiding a jump on an expanded column. Width calculations never
read record contents or change 36px row/leaf-header heights, 23px native group row /59px total multi-level Header,
cell padding, typography, one-line ellipsis or floating expanded preview behavior.

## Column selection and header gestures

Every engine instance supports column selection without page configuration. No new
engine/adapter or module business callback is required. Existing `data-drag-column`,
`data-column-menu` and `data-resize` hooks remain; no separate drag handle is added.
Header content is keyboard-focusable: Enter/Space selects, Shift+Enter/Space extends.
Dropdown visibility retains hover, open-menu and keyboard-focus accessibility states.
Menus resolve the current live header after scrolling, pinning or rebuilding it.

- Header click selects one business column; Shift-click replaces the range using the
  original anchor ID and current visible order. Releasing Shift retains the selection.
- Native header drag reorders one source column using the same current Column Structure, retaining selected IDs (UPDATE 28). Resize and
  dropdown gestures never start column selection/reorder. Moved pointer clicks (5px)
  are rejected; dragend/cancel does not generate another selection.
- `api.snapshot()` exposes additive `selectedColumns` (IDs) and `columnAnchor` fields.
  These represent instance UI state, not config/record fields or stored View widths.
- `api.getSelection()` and `clearSelection()` remain row-only business APIs. A
  column-only selection never drives `selection.actions` or the floating row toolbar.
- Body cell focus clears column mode; Escape clears it. Hidden selected IDs remain in
  memory, but only visible IDs are painted/copied. Removed schema IDs are pruned.
- `setData`, `configure`, suspend/resume and page/module roundtrips retain valid IDs.
  Switching the legacy schema/view clears column mode; full reload starts unselected.

Copy uses selected visible column IDs in current display order and current-page source
records after filter/sort/pagination. It includes non-rendered virtual rows and blank
values; Show All includes all filtered records. Collapsed group records are still in
that page source; group headings/utility columns are excluded. No header row is added.
Native copy and Ctrl/Cmd+C share the same serializer, preserving full values and the
existing tab/newline flattening. Cell/range copy is unchanged when column mode is off.
A page with no records or no selected visible fields produces no column-copy data.

Selected headers/cells expose `aria-selected` and `.column-selected`. Style changes
background only with `--cell-selection-bg`; all data/leaf rows stay 36px. Adaptive
computed/base widths, sticky offsets, grouped bands and preview behavior are unchanged.

## Master Table v1.2 configuration API

These options are forwarded to the existing single engine by `createTable`. The
adapter infers module/page IDs from the owning module and page DOM when available.
Explicit values win. Standalone callers must provide stable identities.

| Option | Contract |
| --- | --- |
| `userId` | Account scope; prototype fallback `demo-user` |
| `moduleId`, `pageId`, `id` | Module, page and table identities |
| `schemaVersion` | String version metadata, default `1`; restore reconciles actual field IDs |
| `onViewsChange(envelope)` | Optional notification hook for future account persistence; receives config/identity only. LocalStorage remains the prototype store |
| `reloadData({config,page,pageSize,query})` | Async manual source reload returning records with stable unique IDs; no overlapping requests. `dataSource()` is a fallback when provided |
| `columnVirtualization` | `false`, `true`, or `{enabled,threshold,overscan}`; defaults below |

Saved Views key by user/module/page/table plus legacy mode. Each personal View stores
ID/name/schemaVersion and allowed config (columns, filters/groups, sorts, groups, rules,
quick date/status and supported display settings) plus page size (50/100/all). It does
not store search text, tab scope, source records, row selection, active/range/column
selection, popup or scroll. Applying a View clears transient selections, starts on page
1, preserves current source/tab scope and reconciles removed/new schema fields. Existing
legacy personal Views are imported for the legacy root without rewriting the old store.
Personal default loads on table initialization. Missing/corrupt store reads fail safely;
no cross-user/page fallback is used. There is no server View API configured in this repo.

Additional controller methods:

- `getViews()` returns a cloned `{views,defaultViewId,activeViewId,identity}` envelope.
- `saveView(name, existingId?)` creates or updates a config-only personal View.
- `applyView(id)` applies a personal ID or `default` system configuration.
- `resetLayout(confirm = true)` restores initial page columns only, preserving filters,
  sorts/groups/search/page-size; UI confirms unsaved column changes.
- `refresh()` returns the shared pending Promise and then a success boolean. Snapshot
  `refresh` contains `{state,lastUpdated,error}`; state is idle/refreshing/success/error.
- Snapshot also adds `viewId`, `viewName` and `virtualization` inspection fields.

Full-view default reset is a separate More action, confirming unsaved config changes;
it does not delete Views or business records. UI supplies rename/duplicate/default/
delete actions through the same menu. System default cannot be deleted. LocalStorage
availability and quotas still apply; `onViewsChange` is not a backend authorization API.

### Column schema extensions

`required: true` / `hideable: false` prevent hide. `reorderable: false` locks its initial
position and blocks other columns crossing it. `resizable: false`, `fixedWidth: true`
or `widthLocked: true` prevent manual resize and auto-fit, as well as their existing
adaptive-growth restrictions where applicable. These constraints apply to header/menu,
panel and reconciled saved config. Utility columns remain implicit and fixed.
`sortOrder: [value,...]` orders enum/priority values without hardcoded module lists.
`sortComparator(a,b,recordA,recordB)` supplies an optional numeric comparator. Null/empty
sort last in either direction; ties retain original source order. Numeric values use
numeric comparison, Date/DateTime use parsed timestamps, text uses a Vietnamese numeric
collator. Quick sort inserts a new criterion first; updating an existing criterion keeps
its priority; unsort removes only that field. The toolbar draft supports priority drag.

### Filter compatibility and operators

Existing `config.filters: [{field,op,value}]` and `logic: 'and'|'or'` continue to work.
`filterGroups: [{logic,conditions:[condition|group,...]}]` adds groups under the root
logic, with at most two group levels. Unknown fields are discarded on configuration/
View restore. Empty groups are ignored. Reset/cancel cannot mutate applied scope.

Operators: text contains/notcontains/eq/neq/starts/ends/empty/notempty; number
 eq/neq/gt/gte/lt/lte/between/empty/notempty; date eq/before/after/between/empty/notempty;
select/person/group eq/neq/in/notin/contains/empty/notempty; checkbox eq/neq. `between`
uses `[from,to]`, `in/notin` uses an array. Date equality uses calendar date and ranges
are inclusive. Schema `options` supplies `{value|key,label}` choices; otherwise options
come from the page-owned source (at most 500 choices rendered in the popover). The
logical filter API is not capped at 500 values. Filtered counts count all leaf conditions.
Permissions/scope must be enforced before passing records to this engine; frontend
filters are never authorization. Header quick filter shares the exact advanced engine.

### Virtualization and keyboard

Column virtualization defaults to auto only with >=40 visible data fields, Show All
and >=1,000 filtered records. `true` enables it for >=40 fields at any record count;
`false` disables it. An object can set `threshold` and column `overscan` (default 2).
Pinned/utility/active/drag-source columns remain rendered. Real CSS tracks preserve
widths/offsets, including grouped headers, without fake cells/columns. Snapshot exposes
whether column windowing is active and how many fields are rendered. Row virtualization
continues with 36px rows and its existing overscan. `sevago:grid-geometry` is an internal
Document event used by the shared grouped-header adapter after geometry changes.

Arrow/Home/End/Ctrl-or-Cmd+Home/End/PageUp/PageDown navigate only inside the focused grid,
skipping hidden fields. Shift extends the existing ID-based range. Tab is native and
can leave the table; input/select/textarea/contenteditable/dialog controls are excluded.
Existing Enter opens read-only grid detail behavior; Delete/Backspace do not mutate data.
No server-side pagination/filter/sort adapter is activated; reload context is available
for future callers, but they must explicitly implement such a contract with a backend.

## Smart Expanded Cell Preview — GLOBAL_SHARED

The existing overlay is shared by every grid, including custom roots and virtualized
rows/columns. Configure `expandedCellPreview: {maxHeight: 240}` in `createTable` options;
240px is the default, with a 36px configuration floor. No page-specific popup is needed.

A single-cell click schedules expansion only for rendered overflow, preserved newlines
or hidden `+N` values. Fitting values receive focus and active-row highlighting only.
Image/file/rating/progress/checkbox/button-specific viewers keep their existing actions.
Double-click and Enter retain the existing Record Detail behavior. Text/number/date/
user/badge/reference renderers are reused; multiselect expands every chip and array
references render every member. For custom linked objects or renderers that limit their
own output, implement `renderExpandedCell(record, column, context)` (HTML string), or
honor `context.expanded === true` in the existing `renderCell` callback. Context also
contains `value`, `marked`, `esc`, `icon`. Custom HTML must remain read-only and render
full source values; never return a clipped/+N subset in expanded mode.

The preview measures the live cell rect after adaptive growth/manual resize. Both
horizontal edges exactly match that cell: no min-width, horizontal growth or side clamp.
Only the overlay wraps; data rows/cells remain 36px and ellipsized. It uses the existing
white/blue tokens, 9px total content inset (border + padding), cell type colors/font,
no title/X/shadow, and no horizontal scrollbar. Newlines are preserved; unbroken words
wrap. Badges/links keep their types while fitting the narrow overlay.

Placement uses `#table-scroll` client area excluding scrollbars and the actual sticky
leaf header bottom; external grouped bands are already outside that area. The body
bottom excludes footer/pagination. Downward placement aligns tops; upward placement
aligns bottoms. Prefer down when the capped natural height fits; otherwise up if it
fits; otherwise the larger side. Height is min(natural content, configured cap,
available space). Content scrolls vertically with overscroll containment and starts
at the beginning. Scrolling inside the preview neither moves the table nor changes
placement; geometry updates retain its internal scroll position.

Table/window/container resize, column resizing/geometry changes and both scroll axes
resolve the live source again by row ID + column ID. Keep the overlay aligned while
its source is visible. Close if the source disappears, becomes fitting/hidden, or is
horizontally occluded by the viewport/pinned/action columns (exact width cannot be
clamped without breaking alignment). Partly clipped vertical sources may use the
remaining legal anchor direction. Range/column selection, a different active cell,
column drag, outside pointerdown and Escape close it safely. Menu interactions retain
the ordinary outside-click dismissal rule. One shared overlay manager prevents duplicates.
Copy remains based on the current logical selection/source, including off-DOM records.

Active cell paints its full rendered row using `--cell-selection-bg`, without checking
row boxes or activating row business actions. Selection, focus and utility dimensions
remain unchanged. Preview has no influence on table scroll height or row layout.

Browser acceptance: `node tests/smart-cell-preview.cjs` and the shared regression matrix.
Detailed results: `../reports/SMART_CELL_PREVIEW_REPORT.md`.

## Conditional Formatting Rule Manager — GLOBAL_SHARED

Open the existing More → Tô màu theo điều kiện action. Like Views/layout reset, this
is now a common display tool even when a page has a legacy business `toolIds` whitelist.
Set `conditionalFormatting.enabled: false` to explicitly hide its UI. The existing demo Admin gate
is preserved; this is frontend role simulation, not backend authorization. The same
shared popover contains a title, priority help tooltip, Màu thông minh, scrollable
rule list, Thêm điều kiện and fixed Xóa tất cả / Hủy / Áp dụng footer. Desktop rules
stay in one horizontal row: panel-only drag handle, color swatch, Ô/Dòng scope, schema
field, typed operator, typed value and delete. Narrow table-root viewports may wrap
inside the popover. The popover is below the original More trigger when space permits,
otherwise above; dimensions and palette are clamped to that table Document's viewport.
No toolbar row or column-header drag handle is added.

`config.rules` remains the View configuration API, now with normalized stable IDs:

```js
{
  id: 'amount-warning',
  field: 'amount',
  op: 'gt',
  value: 10,
  scope: 'cell', // 'cell' (default) or 'row'
  color: 'yellow'
}
```

Allowed shared pastel palette keys: red, orange, yellow, green, blue, purple, pink,
gray. They reuse the system's pale semantic surfaces; no arbitrary/custom CSS color
input is accepted. Legacy warning/success/info migrate to yellow/green/blue, missing
scope becomes cell, and missing/duplicate IDs receive deterministic unique IDs during
configuration reconciliation. Legacy Boolean eq/neq converts to true/false operators.
Legacy comma-separated membership/range values migrate to arrays. Unknown schema
fields are removed safely when configuration/Saved Views are restored. Hidden fields
remain valid condition sources; a hidden target cell has no painted DOM until shown.

Rule operators reuse Advanced Filter's typed operator catalog and matcher. Text and
numeric/date bounds use the same semantics. Value inputs are text/number/date, single
select or multi select as appropriate; membership/ranges use arrays. Boolean rules
use `true` (Có) / `false` (Không) without a value input. Empty/notempty also hide value.
Date `overdue` is exposed only when the instance has a valid explicit calendar date:

```js
conditionalFormatting: { referenceDate: '2026-11-30' }
```

No date is inferred from business meaning, and no timer/auto-refresh is introduced.
Overdue delegates to the existing before-date matcher. Invalid/missing values, invalid
operators/fields, non-finite numbers, invalid calendar dates and inverted ranges block
Apply. Existing invalid rules never paint data until corrected. Select choices come
from schema options or the page-owned source (up to 500 rendered distinct choices),
retaining already configured values even when absent from the current scope.

Editing, palette selection, drag reorder, Smart Color and clear-all are draft-only.
Cancel, Escape, X or outside dismissal discard draft. Apply replaces only config.rules,
rerenders display and preserves query/filter/sort/group/page/selection/scroll/source.
No data reload occurs. Smart Color cycles the eight palette colors, changing no other
rule property and inventing no business conditions. Rule IDs remain unchanged while
editing or reordering. More than eight rules necessarily reuse colors.

For every data record, collect matching rules in configuration order using the existing
matcher. Each cell receives the first rule whose scope is row or whose field is that
cell's field. This handles overlap between row and cell rules consistently, including
pinned fields and utility/Actions cells. Group header rows are not data rows and are
not painted. Only the background changes: text, badges, avatar, icons and links retain
renderer colors. Active row/cell, cell range, column selection and checked rows override
formatting through existing selection tokens; clearing selection restores the rule's
background. Hover cannot erase applied formatting. Preview stays white with blue border.
Logical records/field IDs determine formatting, independent of rendered DOM/windowing.

Saved Views already serialize rules and isolate user/module/page/table identities.
Layout-only reset preserves rules. Full/default View restore uses that View's rules.
Each table retains its own configuration; no module-specific rules enter the shared
engine. Test: `node tests/conditional-formatting.cjs`; acceptance/report in
`../reports/CONDITIONAL_FORMATTING_REPORT.md` and MASTER_TABLE_CHECKLIST.md.

## Compact Advanced Filter UI

The existing `filterPanel`/config.filters/filterGroups contract and evaluator are retained.
This is shared presentation plus draft validation: no new Filter Engine/schema/API.
The root popover has `.advanced-filter`, `data-filter-panel`, a searchable schema field
picker, progressive root logic and compact nested group surfaces. Existing hooks
`.f-field`, `.f-op`, `.f-value`, `#filter-logic`, `#add-filter`, `#add-filter-group`,
`#clear-filters`, `#apply-filters` and group-path selectors remain supported.

For UI automation, simple-state Add Group is reached via `#filter-add-more`, then
`#add-filter-group`; the latter is directly visible for >=2 root terms or existing
groups. Field selection supports the original native select change events and a
mouse/keyboard search picker (`#filter-field-search`, `[data-filter-field]`). The picker
is inside the same overlay lifecycle and never alters grid Search. Its Escape restores
focus to the field; another Escape closes the outer popover. Footer Hủy uses
`#cancel-filters`. Header X intentionally no longer exists on Advanced Filter.

Root logic is hidden for fewer than two root terms, without changing its stored value.
Groups count as terms and keep separate logic. Typed draft validation blocks incomplete
conditions and empty groups, while whole-filter [] is valid. Available source choices
retain already configured values. Reset/cancel do not touch applied data, production
scope, status tabs, sorting/grouping or Saved Views; Apply follows existing semantics.
Detailed dimensions, responsive behavior and acceptance live in UI_SPECIFICATIONS.md.

### Shared Data Layout content inset — Update 01

The shared shell rule in `src/shell.css` sets `--sevago-main-content-padding: 0 8px 8px`
for `.sm-content.sevago-data-content` and mixed-content hosts with a visible direct
`.sevago-data-page` child. No page override is needed. Hidden mounted data pages do
not change specialized layouts in the same host. Generic shell content retains its
existing inset. Title/tabs/toolbar/grid APIs and internal spacing are unchanged;
the existing adaptive grid fills the expanded content area.
See [Master Layout](../standards/MASTER_LAYOUT.md#main-content-padding--global_shared-update-01-2026-12-07).

### Root-page title layout reuse

The root Playground uses `sevago-master-layout` with the existing
`sevago-data-content` / `sevago-data-page` composition. This opt-in aliases the
shared content/title rules. Page titles come from `createDataPage({title})`; the
shared Page Header also covers configuration-driven modules and MES. Updates 07/08/13:
Hug/default48px header container,padding8px0 (HOTFIX2026-12-15), 16px/24px semantic H1, zero title margin/padding, original
font/weight/color, centered vertically with no flex shrink. Following visible tabs/table have no gap. Do not add
page-specific title sizing or spacing overrides.

## Adaptive Multi-tag Cell — GLOBAL_SHARED, 2026-11-30

The shared `multiselect` renderer displays the maximum complete leading sequence
of tags fitting its actual content width. The existing cell padding is already
excluded by `.cell-inner`; the button's real width, computed gap, natural chip
bounding widths and measured `+N` badge width determine the result. No character
estimate or fixed tag-count limit is used. All-fit and empty values have no badge.

`fitMultiTags()` runs synchronously after body/virtual track layout and on the
existing grid-geometry event, covering manual resize, auto-fit/reset, adaptive
container sizing, pin/reorder, hide/show and Saved View restoration. Per-mounted
button WeakMap metrics cache natural widths; initial font readiness invalidates
measurements. One off-flow same-style badge probe honors its actual minimum width.
Computed presentation never changes records, schema or persisted column widths.

Long first tags truncate only after reserving the real overflow badge. If chip
padding cannot fit, show only `+N`. Visible tags remain in source order. Body tags
remain one line, 24px high with unchanged padding/font/color/radius; data rows/cells
stay 36px. Hidden tag nodes remain scoped to rendered/overscan rows, not all records.

Only hidden/truncated content opens the existing typed Expanded Cell Preview.
Badge clicks use that same overlay, with full-value tags, cell-matched width,
wrapping, smart direction and internal scrolling. Fitting cells only focus; no
separate fixed-size tag popup is opened. Selection, formatting, pinning and data
copy remain owned by the existing shared engine. Copy reads complete source values.

Regression: `node tests/adaptive-multi-tags.cjs` (Chrome, Playground instance;
independent temporary test data, no production or module fixture modification).

## Global Image Preview / Gallery — 2026-11-30

`SEVAGO_IMAGE_PREVIEW` is one shared top-document native `<dialog>` portal, using
the same top-layer pattern as existing shell dialogs. Image/Multiple Images cells
only delegate to `open({images, sourceCell, title})`. No table/query/selection
algorithm or other renderer/Popover changes. It works for isolated iframe tables
and the legacy root table. `closeForDocument(document)` handles suspend/destroy.

Native `showModal()` makes the shell and all background iframe content inert.
The fixed full-viewport backdrop uses `--modal-backdrop` when available, otherwise
rgba(0,0,0,.45); no blur. Image-only styles are scoped to `.sevago-image-modal`.
Images keep intrinsic aspect ratio inside a fixed modal stage with contain; the modal no longer sizes itself to image content.
Single-image previews hide navigation and count; galleries support buttons and
Left/Right arrows. Empty values do not open; broken images show an error and the
remaining gallery remains navigable.

Backdrop click, X and Escape close with a 180ms fade/scale (reduced-motion honored).
Scroll is locked through close animation. Restore logical source-cell focus without
scrolling and retain active cell/row, selection and table scroll. Focus-only tabindex
is removed on blur; detached cells are resolved by stable element ID if rerendered.
Compatibility IDs `preview-image`, `image-prev`, `image-next`, `image-count` remain.

Playground sample JPEGs are embedded once and use shared-lifetime Blob URLs so
10,000-row fixtures stay compact and offline. Asset source URLs are documented in
`assets/playground/README.md`. Only demo image values are changed.

### Fixed Image Modal standard — 2026-11-30 (supersedes intrinsic modal sizing)

One shared image/gallery layout: 800×640px, capped at `100vw - 48px` and
`100dvh - 48px`, centered in the viewport. Only viewport changes resize the modal.
Grid rows are Header 64px / Image Stage minmax(0,1fr) / Footer 64px. The neutral
stage has 16px inset and no intrinsic sizing or overflow. The image fills the stage
content box with width/height 100%, object-fit contain and centered object position.
Only the painted image content changes with aspect ratio; no crop or distortion.

The footer wrapper always occupies its grid row, including single-image mode;
only its navigation child is hidden. Navigation uses fixed 40px / 80px / 40px
tracks and tabular counter numerals, keeping both button positions stable as the
counter changes. Previous is disabled at index zero, Next at the last index;
keyboard movement clamps instead of wrapping. When a focused button becomes
disabled, focus transfers to the other enabled navigation button so keyboard
navigation continues inside the modal.

Loading/error status is an overlay inside the same fixed stage. Gallery changes
update only image source, status, counter and endpoint disabled state; they never
close/reopen or animate modal dimensions. Existing backdrop, open/close fade/scale,
focus return, scroll restoration, reduced motion and source lifecycle cleanup remain.
No Table Engine, thumbnail, schema, data or non-image component changes in this fix.

## Barcode / QR Cell and Preview — GLOBAL_SHARED, 2026-11-30

Cell types: `barcode`, `qrcode`. Body cells show an icon, source value with ellipsis
and a reserved 22px trailing preview action (`Xem mã vạch`) visible on hover/focus.
Content click only focuses/highlights; icon/action click opens preview. Existing
pointer drag suppression prevents modal opening after range selection. Row height
remains 36px and minimum data width 72px. Source values, full-value clipboard,
column/row/range selection and schema business rules are unchanged.

Both Barcode and Image content use `SEVAGO_MODAL_PORTAL.create(...)`, extracted
from the existing Image Modal lifecycle. It owns one active native top-layer modal,
full-viewport backdrop, inert background, scroll lock, ESC/backdrop/X closing,
180ms fade/scale, reduced motion and logical source-cell focus/scroll restoration.
Feature content remains separate; no modal is created per page or cell type.
Suspend/destroy closes portals owned by that Document. Existing Image Modal fixed
layout/IDs/controls remain unchanged and are covered by regression tests.

### Configuration API

```js
{
  key: 'bagCode', label: 'Mã Bag', type: 'barcode', width: 180,
  barcode: {
    format: 'code128', // explicit production format; qrcode for QR
    scale: 2,         // integer bwip-js scale, 2–8; never CSS-resized to fit
    actions: { copy: true, download: false, print: false },
    onPrint: async ({value, format, svg}) => {
      // Caller-owned authorized label workflow. No default global printing.
    }
  }
}
```

Table option `barcode` supplies defaults; `column.barcode` overrides them;
`column.barcodeFormat` is an optional explicit format alias with final precedence.
`type: 'qrcode'` defaults to QR; `barcode` defaults to Code 128 in the prototype.
Do not infer or migrate Production formats. Supported configured encoder IDs:
code128, qrcode, code39, ean13, ean8, upca, interleaved2of5. Unknown formats fail
explicitly instead of falling back. Actual Production symbology/settings must be
provided by the page/business configuration and accepted on the factory scanner.

`SEVAGO_BARCODE_PREVIEW.generate(value, config)` returns `{svg,width,height,format,
scale}` for a nonempty string. Preview consumes the current record's exact scalar
text, never the rendered ellipsis, example bitmap or display badge.

Copy is enabled by default and may be disabled. Download is opt-in, exporting the
unscaled SVG. Print is shown only with both explicit `actions.print: true` and an
`onPrint` business callback. The shared component does not call `window.print`,
create labels, send data, or change existing printing workflows. Page code owns
permissions/authorization; invalid/oversized preview symbols disable SVG actions.

### Rendering and validation

Pinned bwip-js 4.7.0 is vendored with license and embedded offline (see
`src/vendor/README.md`). SVG generation occurs only when opening preview.
Black bars/modules on a white background; no inherited Conditional Formatting.
At default scale 2, Code 128 uses 2px narrow bars with 24px horizontal quiet padding
(12 modules); QR uses a 4px module grid with 16px quiet padding (4 modules).
No browser CSS scaling/stretching is applied. Other configured formats receive
conservative horizontal padding and the encoder's own validation.

Preview has a stable 480×480px frame, capped at viewport minus 48px, Header/Footer
64px, bounded full-value area and fixed remaining symbol stage. Field label,
complete source value and a short scanner instruction are shown. Invalid input,
unsupported formats, values over 1,024 characters or a symbol larger than the stage
show an error rather than squeezing/clipping a supposedly scannable code. Resizing
the viewport reevaluates fit. Long complete values remain scrollable/copyable.

Validation evidence: independent ZXing decoder reads rasterized SVGs back to exact
Code 128 and QR payloads, including leading zeroes, supported punctuation and QR
Unicode. Software checks also inspect quiet padding. This does **not** certify
factory device/display/scanner compatibility: physical scanning is UNVERIFIED.

## Summary Row — GLOBAL_SHARED / TABLE_ONLY, 2026-12-03

Optional dòng tổng hợp cuối bảng of the single shared engine (`src/grid.js`).
**`showSummary` defaults to `false`**: the row renders only when the Page Configuration
explicitly sets `showSummary: true` (option or `summary.showSummary`; legacy alias
`summary.enabled`) — never because a table has Number columns, and never on existing
pages. A `summary` object alone does not show it. Off = no `<tfoot>`, no class, no
reserved space. Runtime: `api.setSummary(config | null)` with the same contract.

```js
summary: {
  showSummary: true,             // required to render; default false (also accepted as a top-level option)
  scope: 'filtered',             // 'page' | 'filtered' (default) | 'all'
  sticky: true,                  // Sticky Bottom (default true)
  label: 'Tổng',                 // shown with the scope in the first non-aggregated column
  groupSubtotals: false,         // optional subtotal row after each expanded group
  columns: {                     // keyed by Column ID — never by position
    qty: 'sum', price: 'avg', created: 'max', owner: 'count',
    status: { type: 'custom', compute: (rows, ctx) => ({ value, display }), format?: v => text },
    note: 'none'                 // default for every column not listed
  },
  aggregate: async request => ({ count, values: { qty: 123 } }) // server / source aggregate
}
```

| Rule | Contract |
| --- | --- |
| Placement | `<tfoot>` of the same table: under the body, above Pagination; shares colgroup / virtual grid tracks, so widths, order, visibility, pins and horizontal scroll always match the header. No separate summary table |
| Style | 36px, background `#E4EEEC`, font weight 600; values reuse the shared number / currency (₫) / date formats; AVG / MIN / MAX / COUNT carry a small TB / Min / Max / SL prefix; numeric values right-aligned like body cells |
| Content | No checkbox, row number or row actions (lead / trail cells empty). Read-only: summary cells are not data cells, so selection, range, copy, preview, double-click detail and keyboard navigation never target them |
| Aggregation | `sum`, `count` (non-empty values), `avg`, `min`, `max` (numbers; dates for date types), `custom` (`compute(rows, {key, scope, column, value})`), `none`. Nothing is summed unless configured; invalid entries fall back to `none` with a console warning |
| Scope | `page` = current page rows; `filtered` = all records after tab / quick filters / filters / search-filter; `all` = all loaded records. The label states it (`Tổng · Sau lọc`) and each cell title states type, scope and record count |
| Server-side | When `totalCount()` exceeds the loaded records, `filtered` / `all` come only from `aggregate(request)` (`request = {scope, columns, config, query, page, pageSize, version}`); without it the cells show `—` (state `unavailable`) — the loaded page is never presented as the total. A provider, when supplied, is used for `filtered` / `all`; `page` is computed from the loaded page |
| Sync | Recomputed on filter, search, sort, group, pagination, page size, data replacement and Manual Refresh (provider is asked again); follows column resize (live), reorder, pin, hide and column virtualization |
| Sticky | `position: sticky; bottom: 0`; the last record remains reachable above it and keyboard focus scrolls rows above it |
| States | Loading → `…`; Empty → COUNT 0, other values `—`; the Empty / Loading / Error message starts below the Summary Row |
| Group By | The main Summary ignores grouping. `groupSubtotals` adds a 36px subtotal row after each expanded group (page rows for `page` scope, filtered group rows otherwise); inert like the main row |

Controller: `setSummary(config | null)`, `getSummary()` → `{enabled, scope, sticky, state,
count, columns, values}`; `snapshot().summary`. Business rules (which column, what
custom value) belong to the page configuration, never to the shared engine.
Demo: Component → Master Table Demo → **Table Features → Summary Row** — the same
shared table (no extra page, tab, renderer or table). **Demo Controls**: Show Summary Row
(default OFF), Sticky Bottom, Summary Label, Summary Columns (Number / Currency fields),
Aggregation SUM / COUNT / AVG / MIN / MAX / Custom, Summary Scope (Current Page / All
Filtered Records / All Records) and data state (data / Empty / Loading), each calling
`api.setSummary()` live; the table's own toolbar and headers exercise scroll, pin, resize,
reorder, visibility, filter / search, Group By and pagination. Tooltips carry the full
value when a summary cell truncates.

## Shared Multi-value Search — SEARCH-MULTI / 2026-12-01

Superseded by Update 21 below. Original evidence: [report](../reports/MULTI_VALUE_SEARCH_REPORT.md).

## Shared Table Search — Update 21, 2026-12-07

One search pipeline in `src/grid.js`, for typed text and value lists, inside the existing filter
computation: scope / tab → filters → sort → **search** → pagination → groups. No page has its own matcher.

### Matching

| Input | Rule |
| --- | --- |
| Typed text | Contains, case-insensitive; "Khớp chính xác" compares the whole value |
| List | Exact in every searched column, OR between values. Person: employee ID, name or full label; arrays: each item; number / date: source or displayed form |
| Codes | Always strings: `007`, `7` and `0070` differ |
| Columns | `search.fields` of the page, also when hidden; without it, the visible columns. `searchable: false` excludes a field. The user can narrow to one field |

`identifier` / `searchMatch` only help to split a pasted line at spaces; they no longer relax list matching.

### Paste

Newline, tab, comma and semicolon separate values; quoted Excel cells are supported. A line with spaces is
split only when all parts are codes. Extra spaces, empty values and case-insensitive duplicates are dropped.
Pasting appends to the list. A single pasted value is a normal search; pasting another one makes a list of
both. In list mode, typed text is a draft until Enter, and Backspace in the empty input opens the list.
Enter / Shift+Enter still visit matching Cells; typing still scrolls to the first match.

### List

- A value is **matched** when it exists in the table data, even if a filter hides its records. "Xóa mã không khớp" therefore never removes a value that is only filtered out.
- Deleting or replacing updates the table at once, without confirmation. Undo restores the list before the last deletion; adding values ends that undo step. Clear (×) and Escape are also undoable from Options → Tìm kiếm nhiều giá trị.
- A list with one value stays exact.

### State and API

Every change goes to page 1. Clearing keeps filters, sort, groups, columns and view. Search is not stored in Saved Views.

- `createTable(..., {search: {fields: ['code', 'worker'], sourceComplete: false}})`; both optional.
- `api.setSearch(text | values, {match, field})` replaces the search.
- `api.snapshot().search`: `mode`, `match`, `values`, `field`, `matchedValues`, `hiddenValues`, `unmatchedValues`, `unverifiedValues`, `matchedRecords`, `matchedCells`, `canUndo`, `terms`.
- `api.getRows()` and `api.getSearchRows()` both return the searched records.

### Partial sources

All current pages load their complete source. No Production API for multi-value search exists. A
server-paged page must query the whole permitted source with the `search` object passed to its loader, and
set `sourceComplete: false` until it does: unknown values then read "chưa xác minh" and cannot be deleted as unmatched.

## Shared Person Cell — PERSON-DISPLAY / 2026-12-02

Applies to schema types `person`, `createdby`, `modifiedby` in the existing shared
renderer. Labels such as Người phụ trách / Công nhân / Người khai báo do not change
this contract; `semanticType` in Schema selects it. `group`, ordinary `text` and page-specific business data are excluded.

### Data contract and compatibility

Canonical value (employee identity is source data, not a row ordinal):

```js
{ employeeId: '00521', fullName: 'Nguyễn Văn An', avatarUrl: '/avatars/demo.jpg' }
```

- `src/shared-person.js` exposes stateless `SEVAGO_PERSON.isType`, `normalize`,
  `format`, `terms`, `initials` and `render`; `build.py` loads it before the existing grid.
- Supported aliases: `employeeCode` / `msnv` / `code`; `name`; `avatar`.
  Generic object `id` is deliberately not inferred to be MSNV.
- Preserve IDs as strings. A numeric upstream ID cannot recover already-lost leading
  zeroes; the renderer never pads/generates a code or substitutes a record ID.
- Complete identity formats as **`[00521] - Nguyễn Văn An`**. Code-only becomes
  `[00521]`; name-only remains its actual name; no identity becomes the existing `—`.
  An orphan avatar without identity is empty, not an invented employee.
- Legacy plain strings remain name/label-only. Explicit `[MSNV] - Name` strings are
  parsed; no MSNV is guessed from a plain name or a digit-only legacy label.
- The old `tenKH` fixed brand-avatar exception is removed for Person cells. Avatar
  now comes from the actual Person value, never a global/static substitute.

### Display, fallback and preview

Use one 25×25px circular avatar slot with the existing avatar/fallback surface.
A real per-record image overlays initials derived only from supplied name letters;
without letters use the shared person silhouette. Digits/row numbers never become
initials. A delegated captured image-error handler hides a broken photo to reveal
that same fallback; image loading/error does not change geometry.

Avatar → `[MSNV]` → ` - ` → full name occupy one line. Name flexes/ellipsizes first;
code retains its intrinsic width while space permits. If even avatar + code cannot
fit (for example a 72px cell with 18px horizontal padding), code ellipsis is the last
resort; do not overflow into adjacent cells, shrink the avatar, invent a shorter ID,
change minimum column width or increase row height. Preview/copy retain full data.

Smart Expanded Cell Preview uses the same typed avatar/identity renderer, exact
source-cell width, wrapped name/code, existing body-viewport positioning and max-height
configuration. Overflow detection includes a name reduced to zero visible width.
Active row/cell, selection colors and read-only behavior remain those of the grid.

### Query, clipboard and configuration

- `raw()` uses the same `SEVAGO_PERSON.format` for Search, full cell/range/column copy,
  CSV, grouping and label-based sort. No `[object Object]` text or avatar URL is copied.
- Search includes source employee ID and name. Single Search retains substring rules;
  multi-value Search matches employee ID exactly and permits name matching. Explicit
  schema `searchMatch` / `identifier` policy remains authoritative.
- Person equality/membership accepts the supplied ID, name or complete formatted label;
  contains operates on the complete label. Filter/formatting choice lists
  derive canonical labels from values. Old scalar saved conditions remain usable.
- Empty identity matches Empty. Sorting compares canonical labels unless a schema
  comparator is supplied. Conditional Formatting uses the same typed match function.
- Saved Views store configuration, not Person records/photos. No schema keys, page
  identities, source records or business permissions are changed by this migration.

Demo fixtures in `src/modules/playground-data.js` contain fictional string IDs,
Vietnamese names, reused local demo portraits, missing/broken photos, missing identity
parts and long names for all three Person types. Business-page sources remain intact;
name-only existing pages intentionally do not acquire fabricated employee IDs.

Fresh acceptance: `tests/person-cell.cjs` / `tests/person-cell-results.json`.
See [UI specification](../standards/UI_SPECIFICATIONS.md#person-cell-display--person-display--2026-12-02)
and [feature checklist](../master-table/MASTER_TABLE_CHECKLIST.md#person-display--shared-person-cell--2026-12-02).

## Compact Toolbar — Update 06

`DEFAULT_TOOL_ORDER`: filter, sort, group, query-divider, search, columns, views,
actions-divider, refresh, export, more. Shared adapter owns order and 32px controls/16px icons/
8px gaps; native tooltips and ARIA labels are kept. Original search/filter/sort/group,
columns, view persistence, export and reset handlers are reused. `toolbar.exportAction`
and `exportTitle` still run a page-owned export directly from the Export button when the table
has no `export` option; absent capability is not fabricated. More: rules/divider/reset-layout; independent Views: current
and saved list/create/manage/reset default. Simple menus reuse engine popup lifecycle,
260px/4px padding/32px items/6px radius; outside/Escape close and keyboard navigation.

Additive controller presentation hooks: `configureToolbar`, `syncToolbar`,
`openToolbarMenu`; `getDemoSettings`/`setDemoRole` only expose simulation for an instance
configured `demoControls:true`. Normal business pages do not render Demo roles/states.
Date/status shortcut originals remain engine-compatible endpoints in a hidden bank;
visible Advanced Filter editors stage values until Apply. Original data/query engines
and Saved View store/identity are unchanged. Refresh reflects the existing loader's
busy/error/retry and last-updated status.

## Shared Page Header — Updates 07/08

```js
const page = SEVAGO_UI.createDataPage({
  section, title: 'Page Title',
  pageHeader: {scopeSelector: optionalPageOwnedControl, actions: existingButtonNodes}
});
page.header.setScopeSelector(optionalControlOrNull);
page.header.setActions(existingButtonNodes); // [] removes the optional slot
```

All four optional Scope/Actions combinations inherit Hug/default48px,padding8px0.
HOTFIX2026-12-15 removes fixed height/min-height/flex-basis and page size overrides.
H1 remains semantic, 16px/24px, original typography/color; Scope and shared `.primary`
/ `.btn` controls are 32px, gaps 12px (title/scope) and 8px (actions). Header is a div,
not the H1 itself. `createPageHeader` also supports standalone shared composition and
returns `element`, `titleElement`, `setScopeSelector`, `setActions`, `addAction`,
`removeAction`, `destroy`. Scope handlers/permissions/lifecycle belong to the page.
Config-driven module pages accept `pageHeader` or a `{state,data}` factory.

`createTable` automatically adopts its original configured primary/additional business
buttons into its nearest owning shared page Header. It returns `primaryActionElement`:
the same DOM button, with existing callback/disabled/ARIA guards. The controller keeps
a reference across Documents. A unique page-prefixed DOM ID avoids collisions between
mounted pages; `data-page-action="primary"` identifies its header role. No clone or
second rendered button is created. Destroy restores the original node/id/document
before Toolbar/host cleanup. No owner means existing standalone host behavior.
Component's Demo Controls uses the same slot (Update 13). Selection/row actions stay in place.

Toolbar (Update 13): `mountToolbar` renders `DEFAULT_TOOL_ORDER` in `.sevago-toolbar-left`
(Filter … Search) and `.sevago-toolbar-end` (Columns … More, right aligned). Business buttons of
a standalone table without a Page Header sit at the start of the right group.

Bag reuses its existing `SEVAGO_BAG_SCOPE` trigger in the left slot, instead of Global
Header. Factory2's specialized Global Header Scope stays unchanged. Existing Bag and
Print exports move to right slot with identical XLSX handlers (Print Rejections: Toolbar Export since Update 16); Cân Bag moves with its
existing disabled workflow guard, including the separate contextual action guard.
No actions/scopes are invented on Returns or unimplemented pages. Four explicit UI
demo variants live in Component → Layout Test; no business records are modified.

## Shared Row Actions — Update 15

```js
SEVAGO_UI.createTable(slot, {
  ...,
  rowActions: {
    maxPrimary: 1,            // 1 (default) or 2; used when a record has 3+ actions
    // width: 46 | 76 | 108,  // optional; default follows items.length and maxPrimary
    items: [
      'open',                 // original Record Detail action; {id: 'open', visible: …} adds rules
      {id: 'edit', label: 'Chỉnh sửa', icon: 'edit', priority: 1,
       permission: ['editor', 'admin'],
       visible: record => record.status !== 'done',
       disabled: record => record.locked && 'Bản ghi đã khóa',
       run: (record, api) => editRecord(record)},
      {id: 'delete', label: 'Xóa', icon: 'trash', destructive: true, run: removeRecord}
    ]
  }
});
```

- `priority`, `permission`, `visible`, `disabled` take a value or `(record, {role}) => value`.
  Lower `priority` comes first; without it the configured order follows. A `permission` array
  lists allowed roles. A `disabled` string is the reason shown in the tooltip. `role` is the
  frontend role only; the backend must still authorize every action.
- Rules are read again when the action runs. The same action cannot start twice on one record
  while its promise is pending; a thrown error opens the shared dialog. A rule that throws hides
  only its own action.
- `icon` is a Shared Icon registry name. Without `rowActions` a table keeps the single
  "Mở chi tiết" action, its 46px column and its existing callback.
- A width with too few slots keeps every action reachable through More.
- `api.setRowActions(config)` changes the configuration at runtime; `null` restores the page's.

### Hide or disable by status — standard, 2026-12-15

| Situation of the record | Rule | Example |
| --- | --- | --- |
| Ended status; the action can never run again | Hide with `visible` | Hoàn thành / Đã hủy: no Chỉnh sửa, Xóa |
| Role has no permission | Hide with `permission` or `visible` | Viewer |
| Temporarily blocked, can be unblocked | Keep, `disabled` returns the reason | Bản ghi đang bị khóa |
| Read-only action | Always show | Mở chi tiết |

- Hiding is per record; the page configuration keeps every action. Count what is left, then
  apply the 4 / 3 / 2 / 1 / 0 display rules. Disabled actions count.
- The column width never changes. Buttons align right; an empty record leaves an empty cell.
- On a page with several actions a `destructive` action always stays in More, even when it is
  one of two or the last one. A page configured with a single action shows it directly.
- Record View hides the same actions and states the reason. `SEVAGO_RECORD.create` accepts
  `permissions.hidden` (action keys), `permissions.reason`, and `getPermissions(record)`, which
  is read again after a save.
- Which status ends a record is a page rule confirmed by BA. The backend must enforce it too.

## Shared Table Export — Update 16

```js
SEVAGO_UI.createTable(slot, {
  ...,
  export: {                        // false: off; true: all defaults
    permission: ['editor', 'admin'], // or ({role}) => boolean; enabled: boolean or function
    formats: ['xlsx', 'csv'], scopes: ['filtered', 'selected', 'all'], columns: ['visible', 'all'],
    defaults: {format: 'xlsx', scope: 'filtered', columns: 'visible'},
    excludeColumns: ['cost'],      // never exported; or ({role}) => keys
    allRows: () => authorizedRows, // default: the records loaded in this table
    filename: 'SEVAGO_Danh_sach', sheetName: 'Danh sách', note: 'Shown in the popover'
  }
});
```

Omitted `export` keeps the earlier rule: on when `toolIds` is absent or contains `export`.
`api.setExport(config)` changes it at runtime, `null` restores the page's. Values are the same raw
values as copy. `permission` controls the interface only; a backend must authorize the data.
Exports by template or business document stay page actions in the Page Header.

## Column Filter — Updates 17 / 17.5

No page configuration is needed. Column menu → Lọc theo [Tên cột] opens it; image, images, button
and `filterable: false` columns open the Advanced Filter instead. The popover reads and writes
`config.filters` / `filterGroups` / `logic`, so Saved Views, counts, pagination and Export follow.
Non-date programmatic filters may use `in` / `notin` with an array; `''` means empty,
dates compare by day and numbers by value.

## Filter First Column Menu — 2026-12-26 (ENHANCEMENT, Released 2026-W53)

UI accepted by Product Design and released in the Component Handoff 2026-W53 (28/12/2026): C-16 Column Context Menu
(full specification, interactive demo), C-18, QRY-05. No new Handoff component.

The Column Menu with the Column Filter rendered inside it: one click reaches the filter. Shared default of every
`SEVAGO_GRID` table with a column menu; a page needs no option. `columnMenu:{filterFirst:false}` keeps the former menu with
“Lọc theo [Tên cột]” and its separate popover.

- Order: Column Header (name, state, collapse) → Filter Area → Sorting (tăng dần, giảm dần, bỏ sắp xếp) → Column Pinning
  (ghim cột, ghim từ đầu đến cột này, bỏ ghim tất cả) → Column Display (tự động vừa nội dung, đặt lại độ rộng, ẩn cột).
- Not in this menu: moving a column (drag the header, or Quản lý cột, also by keyboard), column header groups (Quản lý cột) and
  Group By records (Toolbar). Do not add these entries back in a page.
- “Lọc theo [Tên cột]” is hidden only while the Filter Area is shown; a column without filter support has no
  Filter Area and keeps that entry (it opens the Advanced Filter).
- One filter state: the Filter Area is the Column Filter above (`columnFilterPanel`) and writes the same
  `config.filters` / `filterGroups` / `logic`. Advanced Filter, count, header icon, Saved Views, Export and
  `onFiltersChange` (List Overview Panel) follow without extra code. Do not keep a second filter state in a page.
- Draft: nothing is applied before “Áp dụng”. Hủy, Escape, outside click and any column action discard the draft.
  Collapse only hides the area; the draft lives as long as the menu and is never stored in a Saved View.
- “Xóa bộ lọc” removes the condition of this column at once. Conditions in groups or an OR with other columns stay
  in the Advanced Filter, as before.
- Renderers: text, select, multi-select, person, boolean and links → value list (schema Tag / Person renderer);
  date types → `SEVAGO_DATE_FILTER`; numeric types → Advanced Filter operators + Shared Number Field with the unit and
  precision of the column. “Thuộc một trong” shows the value list of a numeric column.
- Values come from all loaded records in scope, never from the current page. Long lists render only visible rows.
- The menu opens for every column the user can see. It closes only when pinned columns or the row actions cover the column
  completely; a pinned column further right that is not stuck yet does not count (FIX 2026-12-26).
- Embedded Tables keep their own setting: no column menu unless `embedded.headerMenu` or a sort / filter / group / columns tool is on.

## Shared Tag / Badge — Update 18

Page renderers return `<span class="cell-chip [color]">text</span>` directly inside the cell. The
shared class owns shrinking, ellipsis and padding; do not set `display`, width or a nested flex box on it.

## Shared Loading — Update 19

`SEVAGO_LOADING` (`src/shared-loading.js`) is the only table loading UI. The engine shows it for
display state `loading`. Until a table is mounted, a page appends `SEVAGO_LOADING.create()` to its
`.sevago-grid-slot` and removes it when ready; do not create page-specific loading text.

A page with a slow first request can keep Toolbar, Column Header and Footer visible with the
existing API: create the table with `data: []`, call `api.setDisplayState('loading')`, then
`api.setData(rows)` and `api.setDisplayState('normal')`.

## Shared Sidebar item sizing — Update 22

The existing `SEVAGO_SHARED_SIDEBAR` component applies height/min/max40px, width100%
and padding `0 8px` to every `button.nav-item`, including level1, level2 and the
collapse/footer button, in expanded/collapsed and all interaction states. Border-box
and flex centering prevent global button styles from inflating items. The navigation
list keeps its existing6px horizontal insets; footer fills the Sidebar parent. Colors,
typography, icons, radii and all navigation/permission/flyout/tooltip APIs stay unchanged.

Expanded Sidebar width/max-width is220px, min-width0, flex:none (HOTFIX 2026-12-14).
Collapsed width remains56px; full-label tooltips and ellipsis prevent long labels
from changing the Sidebar width. Main Content continues to fill the remaining space.

## Shared Pagination sizing — Update23

The existing engine pagination renderer and handlers are reused unchanged. Shared
`src/grid.css` owns24×24px fixed/nonshrinking buttons,16px icons,4px gaps and a24px
outer Page Size control with intrinsic width. Labels/icons center on both axes. First,
Previous, numbered, Next and Last buttons share the same dimensions in all states.
Footer40px / padding8px 0 0, Page Size options, radii, colors and all state/page logic
are retained. Overflow scrolls rather than squeezing controls.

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


## Column Management V2 — UPDATE 27, 2026-12-08

`SEVAGO_COLUMN_MANAGEMENT.mount` in `src/shared-column-management.js` is the one
Shared Column Management presentation. The existing `customize()` entry point in
`src/grid.js` supplies a live adapter over **the same** `S.config.columns`, schema
constraints, `resizeColumn`, `autoFit`, layout reset and Saved Views. It does not own
another config store or table renderer. `build.py` includes its scoped CSS and JS;
all Shared Toolbar consumers and the compatibility bootstrap reuse it.

- Panel 280px, viewport-constrained intrinsic height; header padding12px, Search32px,
  internal list padding4px/rows36px, group indent16px, gap8px, controls28×28px.
  Header/Footer are fixed in the flex surface while only the list scrolls.
- Row anatomy: hover/focus Drag Handle → Data Type → ellipsized full-tooltip Label →
  one fixed16px indicator slot (Lock takes priority, otherwise Pin only when applicable) → Eye/Eye Off → More.
  Required fields cannot hide; schema reorder/resize locks remain authoritative.
- More is a viewport-positioned222px child menu portalled to this Document body:
  Pin/Unpin, Width form, Auto-fit, Reset Width, Move Up/Down. No row width input or
  visibility checkbox. All icons use the existing Shared Icon, Rounded16px,
  FILL0/wght400/GRAD0/opsz20/currentColor. The official local subset adds `drag_indicator`.
- The panel reads the actual `config.columnStructure`; it never groups by data type
  or Cell Types classification. UPDATE28 adds Create/Rename/Ungroup and membership
  editing. Business schema stays immutable; view groups live only in display config.
- Native handle drag has a floating preview, source opacity.35, insertion indicator,
  edge auto-scroll and cleanup on end/cancel/close. Search does not drop hidden
  columns from the state; moving a visible group moves all members, including matches
  omitted by the Search. Group collapse is instance-local presentation state.
- Header Global More: Show All / Reset All Widths / Unpin All / Restore Column Config.
  Footer: Show All / Restore Defaults. Column-only edits do not clear query,
  filters/sorts/record groups, page, checked rows, column IDs or cell focus/range.
  Full View apply/reset retains its existing intentional selection-reset behavior.
- Saved View persistence and public table APIs are unchanged. Page schema bounds and
  fixed/resizable locks apply to width edits; minimum data width remains72px. Existing
  viewport pin suspension is retained; a suspended pin explains its state in Tooltip.
- Owned child menus have no backdrop; outside/Escape close them, viewport resize
  repositions them, and root close/suspend/destroy cleans up listeners/drag state.

Component → Master Table Demo → Table Features → Quản lý cột exposes demo-only
schema cases (few/flat4, many/flat50,56, grouped, required/locked, pinned/fixed). Only
switching to a different demo schema intentionally recreates that demo instance;
column operations never recreate it. No business schema/data is modified; Bags explicitly opts into its pre-existing genuine schema groups.
[Verification report](../reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md).


## HOTFIX 27.1 / UPDATE 28 — One Column Structure, 2026-12-08

This section supersedes UPDATE27 restrictions on group CRUD and cross-group movement.

### Page/default configuration and view state

```js
// Classification metadata alone does not create Column Groups.
columnGroups: false,
// Genuine Page defaults can be explicit, including protected business groups:
columnStructure: [
  {id: 'business-status', label: 'Trạng thái',
   columns: ['status', 'execution'], required: true, locked: true}
]
// Alternatively columnGroups:true opts into contiguous schema.group declarations.
```

The engine initializes those defaults into `config.columnStructure`, an array of
`{id,label,columns,source,required,locked}`. `config.columns` remains authoritative
for field order, width, hidden and pin. Member order is reconciled from that order;
all hidden members remain in the structure. Field IDs/types/business schema are never
edited. Ordinary tables are Flat unless an actual structure is provided; Master Table
Demo opts out of its Cell Type categories. Bags explicitly preserves its previously
rendered business groups. No hardcoded Basic/Advanced/Overflow/Định danh groups exist
in the panel or Header engine.

### Interaction

- Global More and Column More create a named group and choose fields. Group More
  renames, edits membership and ungroups. Column More adds/moves/removes membership.
  Ungroup removes only the display group, retaining fields, data and order.
- Native group/child drag shares the same movement validator as Header drag. Groups
  move as complete units; children can move between groups or out. No nested groups.
  Non-adjacent selected fields become a contiguous group without scrambling other
  fields; protected group membership and fixed column positions block invalid moves.
- Collapse is only panel presentation state; it does not change Table visibility.
  Group Eye derives all/none/partial from child visibility. Hiding every child removes
  that Group Header and, when no groups remain visible, restores36px Single Header.
- Page `required`/`locked` group flags cannot be forged by Saved View state. Required
  defaults survive reconciliation; protected groups cannot be renamed/ungrouped or
  lose members. `reorderable:false` columns retain their configured position.
- Header Context Menu opens the same group editor. Column edits preserve Search,
  Filter, Sort, Row Grouping, checked IDs, cell focus/range and Page state. Row Grouping
  remains `config.groups`, independent of `config.columnStructure`.

### Native Header and persistence

The actual `<thead>` has at most2 rows. Group row23px; leaf row36px; total59px; data
rows36px. Ungrouped headers use `rowspan=2`, group cells use visible-member `colspan`.
Widths use computed child tracks after adaptive sizing/resize/hide/reorder. Both
levels are sticky. Pin/unpin from a grouped column applies to the whole group. Membership changes
keep group pin state uniform; a fully pinned group exceeds the viewport budget only
as a whole unit, so its display pins suspend together without changing stored flags.
Legacy mixed-pin configs remain intact and are projected into aligned pinned/scroll
segments sharing one Group ID; widths/colspans still sum to visible members. This never creates another group in Column Structure. Column
virtualization uses the same tracks and semantic rows, with no spacer/fake fields.

Saved Views store structure together with columns; old Views lacking it reconcile to
Page defaults. Layout reset restores both defaults while preserving query/filter/
sort/row grouping/selection. `api.configureColumnStructure()` is an additive shared
view-configuration API; Backend/API/permission contracts are unchanged.

[Implementation and fresh verification](../reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md).


#### Narrow application viewport and reconciliation

When the table iframe is too narrow for280px plus margins, only this popover/owned
menus are portalled to the existing application Document. The same Table instance,
Column State, schema and handlers remain in its original Document. Coordinates track
the real Toolbar button; pointer ownership prevents the host from dismissing a menu
while it is being used. Resize can promote an already-open panel without losing its
Search/form state. Close, outside/Escape, module suspend and destroy remove it and
owned listeners. Header/Sidebar/content structure and CSS are unchanged.

Legacy fragmented column order is packed into contiguous groups using the same
canonical state shown by Header/panel. A config incompatible with a Page-locked field
restores genuine default order/structure while retaining field widths/hidden/pins;
no column or record is deleted. Valid saved structures retain their exact order.


## HOTFIX 27.2 — Shared Toolbar Floating Popover (2026-12-08)

Filter, Sort, Row Group, Column Management, Saved Views and More share
`SEVAGO_FLOATING_POPOVER.mount` (`src/shared-floating-popover.js`). The surface is
portalled to its Document body; an application-hosted iframe narrower than296px
promotes the same surface to the existing application Document. Content, handlers,
Table instance and state remain unchanged; no backdrop or new layout wrapper.

Placement uses the live trigger rectangle, Bottom Start, offset4px, viewport margin8px.
Shift horizontally; flip above when content cannot fit below and above has more
space. Max-height is the available space on the chosen side, with internal scrolling;
never pull a tall panel over its trigger to force it into the viewport. Existing
preferred widths remain unchanged, including Column Management280px. Native
visualViewport, resize, ancestor scroll and content/size changes recompute placement.
Promoted coordinates account for the iframe's location, border and scale.

`aria-expanded=true` keeps the original Toolbar active appearance for the entire open
lifetime. Trigger click toggles; outside pointer/Escape closes. Owned Column Management
submenus stay interactive; their Escape closes the child first. Destroy/suspend removes
surfaces, observers and listeners. No business actions, Table state, routing or Page
layout changes.

Toolbar adapter calls the additive `repositionTransient()` API on horizontal scroll;
non-floating surfaces retain their previous dismiss behavior.


## UPDATE29 — Shared Page Header Action System (2026-12-08)

This supersedes the Header geometry/action treatment in Updates07/08/13.
Header48px border-box, padding8px 0; semantic H1 font16px/24px, existing family,
weight/color; Scope/control32px; title–scope gap12px. Shared `.btn`/`.primary`
actions use hug width, padding6px12px, gap8px and Rounded Symbols16px.

`createPageHeader` retains existing node APIs and accepts either Button nodes or
`{element,priority,primary,visible}` entries. Higher numeric priority wins, original
array order breaks ties. `visible` is a caller-resolved boolean/predicate; no role
or permission rules are invented here. Native hidden/display/ARIA visibility and
Disabled states remain authoritative. `refreshActions()` reevaluates a predicate;
native state/label changes are observed. An unresolved predicate (undefined/null) stays
hidden until it returns true, preventing a permission-loading flash. At most one effective Primary: choose the
highest-priority visible primary candidate; additional candidates use Secondary UI.

0 visible actions: no Action Group.1: direct.2: Secondary→Primary.3+: at most two
business actions, Secondary→Primary→Overflow. Without a Primary, highest-priority
Secondary actions use the available direct slots. Overflow32×32 is always last and
only exists when there are entries inside. Same original Button nodes move between
Header and the menu; callbacks/listeners/disabled/permission state are not copied.

When space is insufficient, move Secondary into Overflow first, keeping Primary
whenever it fits. Full button labels are retained; there is no icon-only substitution
or wrapping. At extremely narrow widths where even Primary plus the required Overflow
cannot fit beside a minimal title/scope area, all actions remain reachable in Overflow.
Title/scope truncate inside the left slot; no overlap or page-wide overflow.

Overflow reuses Shared Floating Popover with Bottom End,4px offset, Shift/Flip and
available-height scroll. No backdrop/layout shift. Trigger toggle, outside (including
isolated Table iframes), Escape, menu keyboard navigation and suspend/destroy cleanup.
Table tools stay in Toolbar; selection/row actions remain untouched. Only configured
business buttons are displayed; no new production workflow.

Component→Master Table Demo→Layout Test exposes Actions0/1/2/3/5/Responsive, alongside
existing Scope variants. Demo actions are explicitly labelled, run real demo handlers
and never modify production records.

## UPDATE30 — Shared Number Format System

`SEVAGO_NUMBER` is the single parser/formatter/number-mask registry, loaded once.
Existing Number/Currency/Formula/Summary renderers and the XLSX writer reuse it.

```js
{key:'mass', type:'number', numberFormat:{preset:'WEIGHT',unit:'g'}}
{key:'amount', type:'currency', numberFormat:{preset:'CURRENCY_USD'}}
{key:'purity', type:'number', numberFormat:{preset:'PURITY',decimalPlaces:4}}
{key:'price', type:'number', numberFormat:{preset:'UNIT_PRICE_VND',decimalPlaces:2}}
{key:'ratio', type:'number', numberFormat:{preset:'PERCENTAGE',percentageScale:'ratio'}}
// Same metadata can be supplied in config.columns and survives Saved Views.
```

API: `parse`, `resolve`, `details`, `format`, `compare`, `token`, `parseDisplay`,
`aggregate`, `excel`, `presets`. `details` distinguishes valid/zero, null, empty,
missing, invalid and invalid-config; numeric null/empty never coerce to0. Compare
uses raw coefficient/scale; no calculation uses displayed strings. Native Number
aggregates retain existing arithmetic; decimal-string SUM/MIN/MAX are exact and
AVG retains20 extra fractional digits before formatting.

Presets: INTEGER0; WEIGHT/PURE_GOLD/WEIGHT_LOSS/WEIGHT_RECOVERY/CARAT4; PURITY2–4;
KARAT by catalog; LOSS_RATE4; PERCENTAGE2; UNIT_PRICE_VND0–4; CURRENCY_VND0;
CURRENCY_USD2; DIMENSION2–4. Range/catalog presets require explicit decimalPlaces.
Fixed preset precision is validated; choose a custom format to test another precision.

Configuration: `preset`, `decimalPlaces` (custom0–20), `thousandsSeparator` (`,` or
empty), `trailingZero` boolean, `unit`, `unitPosition` before/after. Decimal dot is
the standard. Percent presets require `percentageScale:'ratio'|'percent'` explicitly.
No unit conversion/inference from labels; units only come from Schema/explicit preset.
New preset formatting pads zeros. Unverified existing fields keep max2/no padding,
with the required comma/dot separators. Number/currency remain right aligned,
tabular,36px/ellipsis; currency keeps its existing small-unit typography.

Sort/Filter/Conditional/Summary use raw values; numeric Filter labels keep raw tooltips.
Search accepts raw/canonical/formatted variants. Numeric-scoped multiline paste
supports grouped numbers; All-fields identifier paste retains existing delimiters.
Clipboard stays full raw; Smart Preview uses the same renderer. Auto-fit measures
formatted numeric width without changing stored data or width bounds.

XLSX: typed numeric cells + custom masks for representable numeric values; text IDs
remain inline strings. Ratio% uses the original fractional value; percent-point%
uses a literal unit. Excel precision/underflow exceptions use raw text fallback.
No business precision editor is introduced. Component→Cell Types→Number Format
provides14 presets,10 raw states and a real Column Configuration Playground.
[Audit/mapping/testing](../reports/NUMBER_FORMAT_SYSTEM_UPDATE30_20261209.md).

### STD-NUM-001 — Numeric Components v2.0, 2026-12-22

Standard: [STD-NUM-001](../standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md).
`SEVAGO_NUMBER` (now `version:'2.0'`) stays the only engine; UPDATE30 presets and behaviour are unchanged.

- Semantic presets: `GOLD_WEIGHT`, `METAL_WEIGHT`, `CONVERTED_STONE_WEIGHT`, `GOLD_EQUIVALENT_9999`,
  `MATERIAL_LOSS`, `RECOVERY_WEIGHT` (4 decimals, unit TL/L), `GOLD_PURITY` (2 decimals, `75.00%`),
  `QUANTITY`, `CURRENCY_VND`, `PERCENTAGE`, `CUSTOM`. Declared with `numberFormat.semanticType`
  (`goldWeight`, `metalWeight`, `convertedStoneWeight`, `goldEquivalent9999`, `materialLoss`,
  `recoveryWeight`, `goldPurity`, `quantity`, `currencyVND`, `percentage`, `customNumber`).
  Options: `unitDisplay` none/short/full, `roundingPolicy` half-up/half-even.
- `parseInput(text)` strict (no `12,34`, exponent, unit text, NaN/Infinity); `validate(value, column,
  {required})` returns `{valid, code, message, canonical}`; required does not treat 0 as empty.
- `calc.add/sub/mul/div/compare/sum` are decimal-string exact. `div` needs precision and a rounding
  policy. `sum` skips null, returns `empty` when all are null and `mixed-unit` instead of adding units.
- `display(value, column)` / `displayHTML` give the NumberDisplay span (right aligned, raw value in
  `title`, `data-number-state`). `column(def)` with `unitInHeader` puts the unit in the header label.
- Extra decimals on a semantic column are shown in full and flagged (`data-number-precision="excess"`),
  never rounded until a rounding rule is approved. Excel keeps every digit. Summary SUM is exact.
- Form Fields types `goldweight`, `goldpurity`, `customnumber`; `quantity` uses the quantity preset.
  Invalid drafts stay in the field; Record submit and Editable Lines (`drafts()`) block saving.
- Live page: Component → Numeric Components. Styles: `src/shared-number-format.css`.


## UPDATE31 — Performance / lifecycle contract (2026-12-09)

The same Shared Grid retains 36px rows and all existing state/data APIs. Column
geometry is reused only within one synchronous render/width/selection pass; no
geometry survives a configuration or viewport change. Adaptive tags batch natural
chip/style/badge reads before visibility writes. Selection uses ID index Maps and
compute-owned visible IDs; Clipboard/export continue to read the complete source.

`table.api.destroy()` is a permanent, idempotent teardown. `SEVAGO_GRID_HOST.destroy()`
calls it after composed adapters clean up. Suspend disconnects the grid ResizeObserver,
cancels transient timers/RAF and closes overlays; resume reconnects observation while
retaining mounted state. Permanent destroy additionally aborts document/window event
handlers and removes root registration. Pending Refresh/Summary completions cannot
write DOM after permanent disposal. No production request is cancelled or changed.

The generated iframe template reuses the original Inter source and portrait from
the application CSS/DOM; assets and licenses stay intact and standalone/offline still
work. Full audit, raw benchmarks and limitations: [Performance Report](../../SEVAGO_PERFORMANCE_REPORT.html).

## UPDATE33 — Attachment Cell System

`SEVAGO_ATTACHMENTS` (`src/shared-attachments.js/.css`) is the single value adapter for
`attachment`, `image` and `images`. The Grid stays the renderer owner; Image and Multiple
Images remain separate cell types. Shared Floating Popover, Shared Image Preview Modal and
the Shared Modal Portal are reused; no new renderer or engine.

```js
{key:'files', type:'attachment'}
// value: string | file | file[] | {files:[...], status?, permissions?}
// file: {id, name, url, mimeType, size, thumbnailUrl, previewUrl, status:'loading'|'error',
//        permissions:{view, preview, download}}
```

- Kinds: image, pdf, sheet, document, presentation, video, audio, archive, cad, other.
  Image shows a 26×26 lazy thumbnail; other kinds show a 16px icon and the file name
  (one file) or extension chip (several). Gap 4px, row 36px, original order kept.
- Adaptive `+N` uses the cell's real width after every resize; it never hides a file
  that fits.
- Cell or `+N` opens a 320px Attachment List (no backdrop, internal scroll, File Search,
  Download All) with icon/thumbnail, name, size, Preview and Download per permission.
- Preview: Image reuses the Shared Image Modal; PDF and Video open in the shared
  full-viewport modal (video loads only on click and starts paused). Office and CAD/3D are
  recognised and downloadable; their preview is P2 and shown as unavailable.
- States: Empty `—`, Loading, Broken Image, Unsupported, no permission. Permissions combine
  restrictively (envelope + file + page policy) and are re-checked on every action.
- Safe URLs only (http/https/blob and typed data:). A filename with no source stays metadata;
  no fake download. Clipboard copies permitted full file names only.
- Read-only: no Upload, Delete or Edit inside the cell.
- Demo: Component → Master Table Demo → Cell Types → Attachment (15 cases, width slider
  72–640px, real PDF/XLSX/DOCX/WEBM/WAV/ZIP/STL fixtures in `assets/attachments/`).
- Tests: `tests/shared-attachments-update33.cjs`, `tests/shared-attachments-update33-unit.cjs`.

## Date & DateTime Filter — UPDATE34

`src/shared-date-filter.js` supplies the shared date condition model, calendar picker
and typed matcher used by the existing `src/grid.js` engine. Its scoped CSS lives in
`src/shared-date-filter.css`; it adds no table engine or per-page filter implementation.

```js
SEVAGO_UI.createTable(slot, {
  // Existing options…
  dateFilter: {timeZone: 'Asia/Ho_Chi_Minh'},
  schema: [{key: 'due', label: 'Ngày hoàn thành', type: 'datetime', width: 180,
            dateFilter: {timeZone: 'Asia/Ho_Chi_Minh'}}]
});
// Same shape in config.filters or a filterGroups condition:
{field: 'due', op: 'eq', value: '2026-12-10'}
{field: 'due', op: 'between', value: ['2026-12-01', '2026-12-10']}
{field: 'due', op: 'eq', datePreset: 'past-7', value: ''}
```

- Eight operator IDs: `eq`, `before`, `after`, `gte`, `lte`, `between`, `empty`, `notempty`.
- Preset IDs: `exact`, `today`, `yesterday`, `tomorrow`, `this-week`, `last-week`,
  `next-week`, `this-month`, `last-month`, `next-month`, `past-7`, `next-7`, `past-30`,
  `next-30`. Non-exact presets store their ID, never resolved dates.
- Column timezone overrides table timezone; default/fallback is `Asia/Ho_Chi_Minh`.
  Date-only and offset-free datetime are business dates/wall time. Offset-bearing
  datetime is converted into the business date before comparing. No source mutation.
- Before/After exclude the selected day/range; From/To and Between include boundaries.
  Relative weeks are Monday–Sunday. Rolling windows include today.
- One existing condition is edited at its original path, including inside a group.
  Multiple conditions on a column open Advanced Filter to retain their boolean structure.
  New Column conditions narrow an existing OR expression through the existing group model.
- Previous persisted date `in`/`notin`/`neq` conditions remain executable and visible as
  a preserved-condition note, with no second mode or checkbox editor. Selecting a new
  operator explicitly replaces them. Single-value `in` can normalize to equivalent `eq`.
- Draft Reset/Cancel/Apply, filter count, header indicators, Saved Views and table records
  all use the original config and evaluator. Other types keep their checkbox filter.
- Calendar280, Column320, Advanced516px; controls32, gap8, icons16, offset4. Picker uses
  the existing floating surface and is destroyed with its parent (suspend/destroy included).

Demo: Component → Master Table Demo → Table Features → Date Filter.
[Fresh verification and limitations](../reports/DATE_FILTER_UPDATE_34_20261210.md).

## UPDATE36 - Schema-mapped Priority Tags

Use the existing `type:'select'`; do not add a dedicated Priority renderer or infer
priority from field/option labels. Mapping belongs to the Column Schema:

```js
{key:'priority', label:'Ưu tiên', type:'select', width:120,
 options:[{value:'HIGH',label:'Cao'}, {value:'MEDIUM',label:'Trung bình'},
          {value:'LOW',label:'Thấp'}],
 tag:{colorMap:{HIGH:'red', MEDIUM:'amber', LOW:'green'}}}
```

Keys are exact stored values/IDs; supported tones are `red`, `amber`, `green`, with
Neutral for absent/invalid entries. Zero IDs are not empty. Null/empty render a plain
dash. For existing string-valued schemas, map those strings explicitly; no raw-value
migration is required. `options` provides labels, while comparisons/copy keep raw values.

One `schemaTag` helper and the existing `.cell-chip` render Cell/Preview, Column Filter
and Advanced Filter choices. Priority-specific semantic color variables are scoped to
`[data-schema-tag]`; legacy red/green/neutral classes are not redefined. The Advanced
Filter retains its real `.f-value` Select/event/draft API and mounts a colored choice
list through the existing Shared Floating Popover only when opened. Multi-selection,
keyboard, nested Escape, portal/outside and destroy cleanup are supported.

Current opt-ins: Component Demo and Bags Priority. Bags Status/Execution still use
their previous renderer. Existing Bags values `Bình thường` and `Khẩn` have no mapping
to the three requested levels and therefore render Neutral; they are not silently
reclassified or renamed.

[UI palette](../standards/UI_SPECIFICATIONS.md#update36---priority-cell-color-system),
[implementation and scoped tests](../reports/PRIORITY_CELL_UPDATE36_20261210.md).

## UPDATE37 — Shared Icon SVG migration

Existing `SEVAGO_ICON.create` now instantiates approved Seva Line local SVGs, with
14 documented official Rounded fallbacks.123 semantic records share119 SVG assets;
90 Factory Monitor2 import names use the same renderer through its React adapter.
Sizes, currentColor, interaction states, caller events and accessibility labels stay
owned by existing controls. No new UI component catalog/menu is added.
[Current API, provenance and packaging](ICON_SYSTEM.md).

## HOTFIX37.1 — Global Header App Launcher

Existing `apps` semantic name resolves to original Seva `Icon/General/dots-grid`,
Style=Solid, node28723:55808, local SVG at24 × 24px. Other functional icons retain
their current style. Button geometry, inherited color, states and launcher events
remain unchanged; no application artwork is replaced.

## HOTFIX37.2 — Icon interaction states

Shared Icon state API renders original Line (Default/Hover), Solid or Rounded Fill1
(Active/Selected/Applied), with independent Disabled color and retained variant.
Toolbar/Pin/Filter/Column Manager/Saved Views/Sidebar and semantic React toggles reuse
existing state. Immediate business actions do not opt in; App Launcher remains Solid.
Bindings are released on destroy/unmount. See [ICON_SYSTEM](ICON_SYSTEM.md).

## HOTFIX37.3 — Shared Icon appearance

Default Neutral/950 #000000, opacity1. Seva Line uses its original per-asset stroke
with non-scaling-stroke; Solid and Material filled geometry remain intact. Explicit
currentColor and semantic/active/disabled/inverse contexts retain their colors.
See [Icon contract](ICON_SYSTEM.md). Icon/control geometry and HOTFIX37.2 states stay.


## Column Resize Handle — full Header Cell height (2026-12-14)

Shared `.resize-handle` remains7px wide, with its existing2px brand hover line,
background, col-resize cursor, touch behavior and resize/Auto Fit handlers. It follows
the positioned Header Cell:36px single-level/child,59px ungrouped rowspan2.
`height:calc(100% + 1px)` includes the existing1px bottom border, excluded from the
absolute containing block; no fixed36px handle height or per-page override. Native,
virtualized and sticky headers use the same rule. Header23/36/59px and Data Row36px
remain unchanged.


## Shared Dashboard UI — UPDATE38 (2026-12-14)

`src/shared-dashboard.js/.css` exports `SEVAGO_DASHBOARD.create()` and reused Card,
KPI,Chart,Action List,Status and Progress builders. No Manufacturing repository or
calculation is embedded in the UI. The caller provides a read-only view model,
existing page-owned Scope control,time configuration and callbacks:

```js
const ui = SEVAGO_DASHBOARD.create({
  section, title, scopeControl, time,
  onTimeChange(time) {}, onRefresh() {}, onNavigate(id, model) {}
});
ui.render({kpis, plan, actions, execution, workshops, time, updatedAt, sourceNote});
ui.setState('loading'); // ready / empty / error / permission / refreshing
ui.close(); // transient calendar and Header actions
ui.destroy(); // removes owned handlers and Calendar/Header lifecycle
```

Card/Filter/state anatomy is shared; business predicates/permission/data loading
live in `production-overview-data.js` and `production-overview-page.js`. Data is
read-only,fixtures immutable by UI,charts HTML/CSS with accessible native tooltips
and callback buttons; no new dependency. Number presentation reuses SEVAGO_NUMBER
and date controls reuse SEVAGO_DATE_FILTER. Unsupported actuals remain null/—.
Progress entity/unit/running labels are configurable.

Production Scope gains an additive `destroy()` using AbortSignal for its existing
Document/Window listeners. Existing Draft/Apply/Reset/Cancel semantics unchanged.
Dashboard is cached/lazily mounted on `home`; no Component Showcase/Sidebar added.
Handoff E-01…E-07 and DASH-01/02 use explicit synthetic UI fixtures and the same UI;
all previous Component/Feature IDs and anchors retained.

### Global Header module logo — HOTFIX 2026-12-15

The logo wrapper is32×32px, padding0, flex-shrink0, vertically centered with
App Launcher and Module Title inside the unchanged56px Header. The Header uses
`SEVAGO_APPLICATION_ICONS.markup(id,32,{fit:'contain'})`; existing calls without
`fit` retain the original Launcher60px design-slot composition. Header fitting uses Header-only normalized SVG artboards so the main logo is32px,
with object-fit:contain and no CSS transform.22 Header variants use the original60px
design artboard instead of the84px outer-effect canvas; all original paths,colors,
gradients and inner effects remain. Exterior shadow beyond that artboard is excluded
only on Header. Composite People retains its original six source layers/masks.
Five existing full-frame assets need no normalization. Original Launcher assets and
60px composition remain untouched. `tools/normalize_header_logos.py` regenerates
`assets/launcher/header/`;manifest hashes guard source/derivative freshness at build.
Figma Header3824:38080 / LogoI29278:18474;28214:1540 is32px; user confirmed32px.
The former44.8px image box was84×32/60, from a60px design slot with84px effects.

## Dashboard Control Center variant — UPDATE38.2

`SEVAGO_DASHBOARD.create({variant:'control-center', ...existingOptions})` is an
opt-in presentation variant. Default callers retain UPDATE38 rendering. The
Manufacturing Page maps its existing read model to4 display KPIs,secondaryKpis
and ordered alert items without modifying the source model or drill predicates.
Header hosts the original Scope/Date/Refresh controls. V2 renders grouped bars,
execution Donut with every distinct source state,Workshop summary table and
compact period Empty UI. Source/technical notes use the existing Shared Floating
Popover via Information controls (hover/focus/click,ESC/outside,viewport fit).
`sourceLabel` supplies a short data label; no business repository/formula in UI.
Existing render/state/close/destroy APIs and default presentation remain intact.

## Shared Record composition — UPDATE39

### UPDATE39.1 — configuration-driven engine v2

`src/shared-record.js/.css` exports one `SEVAGO_RECORD` renderer; initially only
Component → Master Record Demo adopts it. Six Record Types use that same function,
not six renderers. Business modules and the read-only Master Table remain unchanged.

```js
const config = {
  id:'example', recordType:'example', label:'Example', layout:'complex',
  tabs:[{key:'general',label:'General'}],
  sections:[{id:'info',tab:'general',title:'Information',columns:2,fields:[
    {key:'name',label:'Name',type:'text',required:true,maxLength:120},
    {key:'note',label:'Note',type:'textarea',span:2,
      visible:record=>record.name!==''}
  ]}],
  actions:SEVAGO_RECORD.defaultActions,
  calculate(record) { return {}; }, // caller-owned derived fields
  validate(record,context) { return {}; } // field-key → error
};
const record = SEVAGO_RECORD.create({section, schema:config,
  record:adapter.newRecord(), mode:'create', permissions:currentPermissions,
  onSave:async(draft,mode)=>adapter.save(draft,{mode}),
  onBack:async({unsaved})=>confirmAndNavigate(unsaved),
  onEdit(){}, onDuplicate(){}, onDelete(){}, onRelated(){}, onAction(){}
});
record.getDraft(); record.isDirty(); record.snapshot();
record.message('Đã lưu','success'); record.setState('loading');
record.close(); record.resume(); record.destroy();
```

**Master Record UI Standard (2026-12-29, opt-in):** `SEVAGO_RECORD.create({…, spacing:'record'})` sets
`data-record-spacing="record"` and applies the root tokens of `src/shared-record.css` (`:root`): `--sevago-record-header-height` 48px · `--sevago-record-title-size` / `--sevago-record-title-line` 16px / 24px · `--sevago-record-section-padding` 12px · `--sevago-record-section-gap` 8px.
The Master Record Detail Layout (`SEVAGO_RECORD_LAYOUT`) always reads the same tokens. Master Record Demo passes the option once in
its shared controller (`record-demo-page.js`), so every current and future tab follows it. Forms without the option (HRM, Phân quyền,
Kế hoạch, Chấm công, Embedded Table Demo) keep 16px section padding and 12px gap — candidates for a per-page migration.

- `create/view/edit` share Section/Field Schema and ordering. View is label/value.
  Header, controls, Date Picker, Modal Portal and Sticky Footer retain the existing
  systems. Saving/reading files disables relevant controls; failure retains draft.
- `SEVAGO_RECORD.defaults(config,context)`, `calculate`, `validate`, `fields` and
  `assertConfig` are shared with the caller's data adapter. Field defaults can be
  constants or functions of the supplied default context. Configurations are not
  mutable record storage. Duplicate IDs/unsupported field types fail explicitly.
- Field/Section/Tab visibility and field required/read-only/disabled accept booleans
  or `(record,context)=>boolean`. Predicate changes refresh the affected presentation,
  retaining values. Visible editable fields validate; hidden/read-only/disabled do
  not receive editable-field errors. Business validation remains `config.validate`.
- `sections[].related` supplies source key/columns/title to caller `onRelated`.
  `sections[].slot` resolves `config.slots[name]({element,record,mode,schema,onChange})`.
  A slot uses owned DOM, returns optional `update(record,mode)`/`destroy()` and must
  not mutate another module's data. Section IDs and field keys remain stable.
- `config.actions` declares ID/label/icon/permission/priority/primary/modes plus
  visible/disabled predicates and optional callback. Core actions delegate to caller;
  extra actions delegate once to their own callback or `onAction`. Footer labels are
  configurable; default Cancel/Create/Save placement is retained.
- Record tabs (`.sr-record-tabs`, Create / Edit / Detail) are Standard Tabs, not Buttons: height 44px, padding and
  typography unchanged, `border-radius:0`; the active tab has Brand text (#07554B) and its own straight indicator
  `::after` (2px, full tab width, radius 0). No inset shadow / border-bottom that follows a rounded Button (fix
  2026-12-23, Draft / Pending Review; `tests/record-tab-indicator.cjs`). Primary Tabs keep their straight
  `.tab` underline; Secondary Tabs remain the intentional 32px pill buttons.
- Optional `config.title(mode, record)` (added 2026-12-22 for HRM Lịch công chuẩn) returns
  the Page Header title, for example `CODE · name · V2`. If it is missing or returns an
  empty value, the default title is used, so existing Record Types are unchanged.
- An `onRelated` callback must return an object (at least `{destroy(){}}`), not `null`:
  the engine calls `update`/`suspend` on every returned child.
- `permissions` is an explicit caller-provided read/create/update/delete/duplicate
  profile; data adapters must also enforce their own rules. This frontend API is not
  a backend security boundary. Page/module switches preserve draft; Cancel/Back
  uses caller confirmation, unload uses the native unsaved guard.

`src/shared-record-fields.js` provides one registry over existing `.control`, native
select/input/checkbox/radio, Shared Date Picker, Number formatter, Person and
Attachment presentation/Preview. Types: text/longtext/textarea/email; integer/
 decimal/weight/currency/percentage; select/multiselect; radio/checkbox/switch;
 date/datetime/daterange; person/persons/organization/reference/record-selector;
 image/attachment/upload; readonly/calculated/auto-id. Native multi-select and
textarea retain their natural expanded height; single-line controls remain32px.
Selectors use configured ID/label catalogs; server lookup is adapter-owned and not
invented. `numberFormat`, min/max/precision/pattern and custom validation configure
presentation and constraints. Uploaded file bytes are read locally, cancellable and
size/count/MIME limited; the caller owns persistence and any future backend upload.

Selection Pattern B in a Record (2026-12-24, ENHANCEMENT, additive): a `multiselect` / `persons` field with
`selection:{…SEVAGO_SELECTION_DIALOG options}` (or `selection(record, ctx)`) is shown as the Form Fields **Form Field
Trigger** — `peoplepicker`, or `entitypicker` with `picker:'entity'` — and opens the Common Selection Dialog. `options`
still lists the valid IDs; the value stays an array of IDs, so validation, `required` and saving are unchanged. Fields
without `selection` are unchanged (Multi-select Dropdown, pattern A). The Modal Portal keeps one active modal: do not
open a Selection Dialog from inside `dialogs().ask`; open it before / after that dialog (Chấm công · Thêm nhân viên
phụ trách: People Picker → reason dialog).

`SEVAGO_EDITABLE_LINES.create({element,rows,configuration,record,readOnly,onChange})`
uses explicit `configuration.columns`, `createRow`, `summary`, `validateRow` and
`validate`. A column can provide `compute(row,record)` and number format. The UI owns
add/remove/input/validation/scrolling; it contains no Receipt/BOM pricing/workflow.
Receipt VND arithmetic and BOM gram/scrap rules are separate Demo configurations.
Methods: getValue/setErrors/setBusy/refreshSummary/destroy. No editable Master Table.

`SEVAGO_ATTACHMENTS.create({document,adaptive:false})` reuses its renderer/list/
Preview/download outside Table while skipping table-cell fitting/font callbacks.
The default remains adaptive=true and table interaction/geometry is unchanged.

[Current page/configuration contract](../modules/component/master-record-demo/PAGE_SPECIFICATION.md).


## Shared Toast Notification — HOTFIX 2026-12-15

`src/shared-toast.js/.css` exports one application-level `SEVAGO_TOAST` service.
It replaces the old per-table single bottom toast. Existing Table notifications
forward to this service with the root Document as owner; algorithms and business
callbacks are unchanged. Master Record Demo uses the same service.

```js
SEVAGO_TOAST.success('Tạo mới thành công.'); // fixed3s
SEVAGO_TOAST.error('Không thể lưu. Vui lòng thử lại.'); // manual close
SEVAGO_TOAST.warning('Kiểm tra dữ liệu.'); //6s
SEVAGO_TOAST.info('Thông tin đã cập nhật.'); //5s
const scope = SEVAGO_TOAST.scope(pageElement);
const id = scope.show('Thông báo', {type:'info'});
SEVAGO_TOAST.dismiss(id);
scope.clear(); // only this owner, not another page/table
```

Top Center44px; hug/max480px; min-height48px; padding12px; radius8px; gap8px;
Shared Icon16px; typography14px/20px. Uses shared semantic success/error/warning/info
surface/text/border tokens. One manual popover hosts the fixed stack without
backdrop/focus capture or layout space; fixed positioning also works without the
Popover API. Each item is independently dismissible. Errors default to no timeout;
other non-success durations can be configured. Hover/focus/hidden tab pause the timer
and resume its remaining duration. Reduced motion removes the200ms slide/fade.

Same type/text (or explicit key) is deduplicated without extending the timer;
2s cooldown after dismissal prevents immediate repeated announcements. Different
owners of a deduplicated item retain it until all owners clear it. Each Toast uses
role=status/polite/atomic; Error uses alert/assertive. Content is text, never HTML.
Success/CRUD results occupy no Page layout. Required validation and durable Form
errors remain inline; save errors also notify through Toast without a second live
announcement of the same error. D-14 Handoff retains its ID/anchor and now demonstrates
four types, stack and dedup using this actual renderer.


### Shared Page Header Hug sizing — HOTFIX 2026-12-15

One `.sevago-page-header` rule owns padding8px0,height:auto,min-height0 and
flex-basis:auto.32px content gives48px default. Record List/Create/View/Edit and
both Shared Dashboard variants inherit it; no scoped size override remains.
Dashboard may wrap its original filters and naturally grow. Existing Header API,
Typography/Button/gap/alignment/action callbacks are unchanged; Global Header56px
is separate. [Master Layout](../standards/MASTER_LAYOUT.md#hotfix--shared-page-header-padding-2026-12-15).

## Shared Cell Renderer Registry — HOTFIX 2026-12-15

`src/shared-cell-renderer.js` (`SEVAGO_CELL`) is the only owner of cell markup:
**Column Schema → Data Type / Semantic Type → Shared Cell Renderer → UI**. Master Table,
Master Record list/view/lines, detail dialogs and factory resource panels call it.

| Schema | Effect |
| --- | --- |
| `type` | One of `SEVAGO_CELL.types`. Record Field types map through `fieldTypes` (decimal → number, organization → relation, persons → person, radio → select, switch → checkbox…) |
| `semanticType` | `person`, `employee`, `worker`, `owner`, `assignee`, `approver` → Person; `creator` → Created By; `modifier` → Modified By. Takes precedence over `type` |
| `link: 'record'` | Text opens the existing Record Detail of its row |
| `tag.colorMap` | Select value → `red` / `amber` / `green` / `blue` / `neutral` |
| `valueNote` | Extra tooltip text for a number, e.g. an unverified unit |
| `numberFormat: {sourcePrecision: true}` | Keeps every supplied digit when precision is unverified |

- A label never selects a type. An unknown `type` or `semanticType` throws.
- `render(column, value, context)` is the grid renderer. `view(column, value)` is the same
  look outside a grid row: no dead buttons, and every item of an array is shown.
- `onOpenRecord(record, api, {detailHTML})` supplies `detailHTML(record, columns, extra)` for dialogs.
- Person styles are in `src/shared-person.css`, also imported by the Factory Monitor 2 bundle.
- New type: add one entry to the registry. Do not add markup to a page.
- Limits: the grid has no multi-person column; Record View shows every person. Factory
  canvas seats, pickers and dispatch cards are not data cells and keep their own UI.

Acceptance: `tests/shared-cell-renderer-hotfix.cjs`.

## Shared Form Fields — 2026-12-21

`src/shared-form-fields.js` (`SEVAGO_FORM_FIELDS`): **type → shared control → Field Wrapper**.
A different label or data source is configuration, never a new component. Mandatory rules and
inventory: [Form Fields Guideline](../standards/FORM_FIELDS_GUIDELINE.md).

```js
const form = SEVAGO_FORM_FIELDS.form({element, fields: [
  {key: 'owner', type: 'person', label: 'Phụ trách', required: true, load: q => search(q)},
  {key: 'total', type: 'calculated', label: 'Tổng', compute: row => row.qty * row.price}
], values, onChange: (values, key) => {}});
form.validate(); form.getValue(); form.destroy();
```

| Property | Effect |
| --- | --- |
| `type`, `key`, `label`, `tooltip`, `help`, `placeholder`, `span: 2` | Identity and wrapper |
| `required`, `disabled`, `readOnly`, `loading`, `visible` | Boolean, or a function of the form values inside `form()` |
| `error`, `validate(value, row)`, `clearable` | Server error, custom rule, Clear button |
| `options`, `load(q)`, `selectedOptions`, `multiple`, `searchable`, `tree` | Picker source and mode |
| `numberFormat`, `min`, `max`, `step` | Shared Number Format configuration |
| `maxFiles`, `maxBytes`, `accept` | Upload limits |
| `fields`, `dependsOn`, `compute` | Composite, dependent and calculated fields |
| `rows`, `maxLength`, `autoResize`, `maxHeight`, `plain`, `counter: false` (textarea, 2026-12-29, additive) | `autoResize` grows with the content up to `maxHeight` (default 240px) then scrolls; `plain` drops the textarea's own border / padding / resize handle for a composite container that owns the border (Compact Comment Composer); `counter:false` hides the built-in counter when the container shows it. `maxLength` stays a validation rule |

- `create({element, field, value, onChange, onError, bare})` mounts one field.
- Values are raw: dates `YYYY-MM-DD`, month `YYYY-MM`, time `HH:mm`, duration in minutes,
  numbers as Number, or an exact string beyond JavaScript precision. No automatic rounding.
- An unknown `type` throws. Hidden and locked fields are not validated as required.
- Always call `destroy()`; it closes popovers, timers, file readers and the camera.
- Master Record keeps its own field registry until a separate rollout is requested.

Sizing and overflow: [UI Specifications](../standards/UI_SPECIFICATIONS.md#form-fields-and-long-content-overflow--2026-12-21).

### Floating Popover geometry — 2026-12-21

`SEVAGO_FLOATING_POPOVER.mount({element, anchor, reference, width, matchWidth, …})`:
`anchor` owns focus and `aria-expanded`; `reference` owns geometry. When omitted, the
closest `[data-popover-reference]` is used, else the anchor. `matchWidth: true` uses the
reference width; with `width`, a panel may extend right into free space. `place()` applies
the same rule to a caller with its own lifecycle (Production Scope). Do not add offsets or
widths per field. Acceptance: `tests/shared-dropdown-position.cjs`.
[Rule](../standards/UI_SPECIFICATIONS.md#dropdown-position-and-alignment--2026-12-21).

## Shared Keyboard Shortcuts — 2026-12-22

`src/shared-shortcuts.js` (`SEVAGO_SHORTCUTS`) + `src/shared-shortcuts.css`. One manager for
all of SEVAGO. A shortcut is a property of the existing Button, not a new Button. The key runs
`button.click()`, so mouse, touch and keyboard share one handler, validation and confirmation.

### Button properties

| Attribute / `configure()` key | Meaning |
| --- | --- |
| `data-shortcut` / `shortcut` | Combo(s), space-separated: `F8 Mod+S`. `Mod` = Ctrl (Windows) / ⌘ (macOS). The first one is shown. |
| `data-shortcut-label` / `shortcutLabel` | Badge text override. Default: `F2`, `Esc`, `Ctrl + Enter`, `⌘ + Enter`. |
| `data-show-shortcut="false"` / `showShortcut` | Key works, badge hidden. Icon-only Buttons never show a badge; the key is in the tooltip. |
| `data-tooltip` / `tooltip` | Tooltip base text; the shortcut is appended: `Lưu (F8)`. |
| `data-shortcut-scope` / `scope` | `global`, `page`, `form`, `table`, `modal`, `field`. Inferred from ancestors when absent. |
| `allowed` (configure only) | Function; `false` blocks the key with "Không có quyền thực hiện." Mouse permission stays with the page. |
| `data-disabled-reason` | Reason reported when the Button is disabled. |

`aria-keyshortcuts` is set automatically (`F8 Control+S` / `Meta+S`). `SEVAGO_RECORD.button(label,
name, primary, options)` accepts the same options. Badge: 18px high, 10px/500 Inter, 4px horizontal
padding, 3px radius, 8px from the label. Primary: white 16%; secondary: neutral `#eef0ef`.
Disabled inherits the Button opacity. Button height and padding never change. Badges are hidden
on touch-only devices (`hover:none` and `pointer:coarse`).

### Mapping

| Key | Action | Scope / where |
| --- | --- | --- |
| F2 | Thêm mới | Page Header primary |
| F4 | Chỉnh sửa | Record View / Page action with one eligible row |
| F8 (also Ctrl/⌘+S) | Lưu / Xác nhận | Master Record Bottom Action Bar, modal confirm |
| Esc | Đóng / Hủy / Quay lại | Top layer first, then field (leave the field), form, record view |
| Ctrl/⌘ + Enter | Thêm dòng | Editable Detail Table, focus inside the table |
| Ctrl/⌘ + C / V | Copy / paste | Native; Master Table keeps its own copy |
| Tab / Shift+Tab, Enter | Next/previous field, confirm value | Native, never bound |

Reserved (rejected with a console warning): F1, F3, F5, F6, F7, F10, F11, F12, Alt+F4,
Ctrl/⌘ + W/T/N/R/L/D/P/F/H/Q/Tab/C/V/X/A/Z, Tab, Enter, single characters.

### Resolution rules

- Priority Modal → Field → Table → Form → Page → Global; inside one scope the deepest root wins.
  Two Buttons with one key in one scope: the first wins, `audit()` reports it.
- An open dialog/popover/dropdown is the only active layer; keys outside it never run.
- While typing in a field, Page/Global keys do not run; Table/Field keys need focus inside their root.
- Not run: hidden, disabled, `aria-busy`/loading, no permission, key held (`repeat`), IME
  composition (`isComposing`, keyCode 229), or an event already handled.
- Esc in a field of a form with an Esc action leaves the field first; the next Esc acts.
  Layers close one at a time and focus returns to the opener.
- Master Table runs in its own iframe document: F2/F4 there do not reach the page. The table keeps
  its arrows, copy, Tab exit and read-only message.

### Lifecycle

One `keydown` listener per document (`attach(doc)`; the main document is automatic). Candidates are
read from the DOM at key time, so unmounted pages and closed modals need no unregister. A
MutationObserver decorates new Buttons. `SEVAGO_MODAL_PORTAL` forwards dialog keys to the manager.
Debug: `SEVAGO_SHORTCUTS.last()`, `audit(root)`, `resolve(combo)`.
Demo: [Keyboard Shortcuts Demo](../modules/component/shortcuts-demo/PAGE_SPECIFICATION.md).
Acceptance: `tests/keyboard-shortcuts.cjs`.

## Embedded Data Table — Embedded Mode, 2026-12-23

**One Table Engine – One Cell Library – Multiple Table Modes.** Page Mode is the Master Data
Table (`SEVAGO_UI.createTable`). Embedded Mode is the same engine placed inside a Create / Edit /
Detail page, a Master Record section, a Form Section or a Dialog/Drawer. There is no second
engine: `src/shared-embedded-table.js` composes `createTable` → `SEVAGO_GRID_HOST` → `SEVAGO_GRID`
and owns only the section composition. Cells (`SEVAGO_CELL`), numbers (`SEVAGO_NUMBER`,
STD-NUM-001), Image Preview, Summary Row, Row Actions, Search, Filter, Sort, Group, Column
Management, copy, resize, pinning, keyboard and virtualization are the engine's own.
Live demo: Component → **Embedded Table Demo** (`#/apps/component/embedded-table-demo`).

```js
const table=await SEVAGO_UI.createTable(container,{mode:'embedded',      // or SEVAGO_EMBEDDED_TABLE.create(container,{...})
 id:'order-items',schema,primaryKey:'code',data:rows,                     // every createTable option still applies
 summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum'}},
 rowActions:[{id:'open',label:'Xem'}],onOpenRecord:row=>{},stateText:{error:{title,message,action}},
 embedded:{title:'Danh sách sản phẩm',count:true,actions:[{id,label,icon,primary,visible,disabled,run(controller)}],
  headingTarget:null,          // an existing heading (e.g. Master Record .sr-section-heading): count + actions go there, no second title
  toolbar:false,               // true | {features:{...}}; Embedded defaults date/status/views/export = false
  context:undefined,           // 'create' | 'edit' | 'readonly' (inferred); headerMenu, emptyText optional
  selection:false,             // row checkbox / select all / bulk bar; STT stays
  pagination:undefined,        // default false in every context; 'auto' = 10/20/50, footer only when rows exceed one page | false (all rows, scroll) | {pageSizes,pageSize}
  maxHeight:null,              // px cap; pagination:false defaults to 560
  minHeight:null,state:'normal',readOnly:false,disabled:false,onRetry(controller){},
  editable:{fields,createRow,validateRow(row,others,{mode}),validate(rows),canCreate,canUpdate,canDelete,itemLabel,addLabel,onChange(rows)}}});
```

| Area | Behaviour |
| --- | --- |
| Section Header | Title left (ellipsis), record count chip (`shown/total` while searching), business actions right via `SEVAGO_RECORD.button`. Without title/actions/editable no header is rendered. `headingTarget` reuses the host section's own title — never a duplicate title between header and toolbar. |
| Layout | Width 100% of the container; height hugs header + rows + summary + scrollbar (+ toolbar / footer when shown); optional `maxHeight` then vertical scroll inside the table. Engine `.content` padding is 0 in this mode; no wrapper card, border, shadow or margin. Rows stay 36px; minimum column width and adaptive widths are the engine's. |
| Toolbar | Off by default in every context (see Context Defaults). `toolbar:true` shows Search, Filter, Sort, Group, Column Settings, Refresh, More; Saved Views and Export only when `features` enables them. |
| Pagination | Off by default (`false`: all rows, internal scroll). Optional `'auto'` (10/20/50) hides the footer while all rows fit one page; `false` shows all rows with internal scroll; object for custom sizes. Uses the shared Pagination through the additive engine options `pageSizes` / `pageSize` (default 50 / 100 / Tất cả unchanged for Page Mode). |
| States | `setState('normal'|'loading'|'empty'|'error')` → engine `setDisplayState`; No Search Results is the engine's. The state body is sized for a small section (min 152px, grows to fit its content). Empty has no CTA by default; a create CTA appears only in the Section Header when `editable.canCreate` allows it. Error retry calls `embedded.onRetry`. Text is configurable through the additive engine option `stateText`. |
| Selection | Off by default (`embedded.selection:false`: STT only, no checkbox / bulk bar). When enabled: engine selection (row number = STT) and floating selection bar; in Embedded Mode the bar gets its own 48px strip under the rows instead of covering them. |
| Editable | Rows are owned by the controller. Add (Section Header), Edit / Delete (row actions, Enter / double click opens edit), bulk delete (selection action). Editing uses `SEVAGO_FORM_FIELDS.form` in the shared Record dialog; the dialog stays open on field errors or `validateRow` errors. `validate()` runs row + table rules and lists messages under the Section Header. `readOnly` hides editing but keeps copy / preview / navigation; `disabled` makes the table inert. |
| Permissions | `visible` / `disabled` / `permission` rules of the shared Row Actions; header actions accept `visible` / `disabled` functions. No permission model is added. |
| Numeric | Columns declare `numberFormat:{semanticType}` (goldWeight 4 decimals, goldPurity 2, quantity integer, currencyVND integer). Null shows “—”, zero gold weight 0.0000; unit in the header. Summary is configured only for same-unit columns. |

Controller: `{id, element, iframe, api, getRows, setRows, setState, setReadOnly, setDisabled,
validate, refit, addRow, editRow, snapshot, destroy}`. `api` is the engine controller
(`suspend` / `resume` work with Master Record `related` sections and module lifecycles).

Extension boundaries: the engine itself stays read-only (Page Mode unchanged); Embedded Mode edits
through Form Fields — in a dialog, a drawer or (v1.1) one Form Fields control placed over the cell.
Do not copy the engine, add cell markup or override engine CSS from a module.
Tests: `tests/embedded-table.cjs` (ET-01 … ET-36).

### Visual Container Standard (2026-12-23) — Draft · Pending Review

Two presentation variants of the one Table Core (no duplicated core, cell renderer or interaction):
**Advanced Data Table — Page-level** (Master Table; unchanged) and **Embedded Data Table — Section-level**.

Structure: Section Container → Section Header (title, count, actions) → Data Entry Area (optional) →
Table Container (column header, rows, Summary Row, pagination, toolbar when enabled, horizontal scroll).

| Element | Rule |
| --- | --- |
| Section Container | `.sevago-embedded-table`, white background, no padding, no shadow. Inside a Master Record / Form Section it reuses that section's white card (no second card). |
| Table Container | `.sevago-embedded-body`: 1px `var(--border)` (#e4e6e6), radius 8px (`--embedded-radius`, the Form Section value — no CSS radius token exists), `overflow:hidden` so sticky columns and scroll keep the radius; header, rows (36px), summary and footer live in the engine frame inside it. The container height hugs content; the border is outside that height. |
| Data Entry Area | `.sevago-embedded-lookup`: rendered only for `entryMode:'lookup'` / `'barcode'` (Lookup Select or scan field + Quantity + Add [+ Import]); `var(--surface)` (#f5f6f7), 1px border, 8px radius, 12px padding; hidden when read-only / disabled. |
| Conditional | Read-only: no Data Entry Area, no Add / Delete without permission. Inline: Cell Editor, no Data Entry Area. Drawer: Add in the Section Header, no empty entry area. |
| Empty State | Table Container and column headers stay; Compact Embedded Empty State (see Context Defaults below). |

### Context Defaults — Create / Edit / Read-only (2026-12-23) — Draft · Pending Review

Core principle: an Embedded Table is a child table for display, data entry, statistics and totals inside a
Form, Detail Page or Business Transaction — **not a small Advanced Data Table**. Embedded Mode does **not**
inherit row selection, bulk actions, toolbar, header-menu or pagination features by default.
`embedded.context: 'create' | 'edit' | 'readonly'` (inferred when omitted: `editable` and not `readOnly` /
`disabled` → `edit`, otherwise `readonly`). Every optional feature stays available through configuration;
nothing is removed from the engine.

| Feature | Create | Edit | Read-only | Enable with |
| --- | --- | --- | --- | --- |
| Row Selection checkbox, Select All, Multi-select, Selected Row Highlight, Floating Bulk Action Toolbar, Selected Record Counter, Bulk Copy / Bulk Actions | Off | Off | Off | `embedded.selection:true` (+ `selection.actions`; editable tables add “Xóa dòng đã chọn”) |
| STT (row number) | On | On | On | engine; with selection off the STT cell never toggles selection and the header shows “STT” |
| Search, Filter / Advanced Filter, Sorting, Group By, Saved Views, Column Settings, Refresh, Export | Off | Off | Off | `embedded.toolbar:{features:{search,filter,sort,group,views,columns,refresh,export}}` |
| Column header menu (sort / filter / group / hide / pin), Pin Column Control / pin indicator, right-click, drag reorder | Off | Off | Off | `embedded.headerMenu:true` (on automatically when the toolbar enables sort / filter / group / columns) |
| Pagination | Off (rows scroll inside `maxHeight`, default 560) | Off | Off | `embedded.pagination:'auto'` or `{pageSizes,pageSize}` |
| Inline Editing / Inline Add Row / Lookup & Add / Barcode Entry / Drawer / Continuous Entry | per `editable.entryMode` + `canCreate` / `canUpdate` | same | — | `editable` |
| Delete Row, Import, Paste, Validation | per permission / `allowImport` / `allowPaste` / rules | same | — | `editable` |
| Copy Cell Value, Full Content Preview, Image Preview, Shared Cell Renderers | On | On | On | engine |
| Total Row, Row Detail Action | per configuration | same | same | `summary` (same-unit columns only) / `rowActions` |

**Shared Counter Badge** (2026-12-29): the Record Count is `.sevago-embedded-count`, one rule with the reusable
`.sevago-count-badge` (20px, 12px / 500, radius 10, min-width 20, tabular numerals, empty = hidden). It sits inside the
section title, gap 8px, Hug Content; Master Record Layout section counts (Attachments, Related, Discussion) use the same badge.

Read-only shows only Section Title, Record Count, header, STT, rows (shared renderers, copy, preview) and the
optional Total Row / Row Detail Action. Layout: height hugs content, no strip reserved for a disabled
selection bar or pagination footer, no outer padding; rows stay 36px.

- `Mod+F` does not open a table search unless Search is enabled. Search stays inside the Lookup Select /
  Master Data picker of the Data Entry Area.
- **Compact Embedded Empty State**: column headers + Table Container (border, radius) kept; one short line,
  no icon, no CTA (Add stays in the Section Header), body 72px. Text: `embedded.emptyText`, otherwise
  “Chưa có {editable.itemLabel} nào được thêm” (Create / Edit) or “Chưa có dữ liệu” (Read-only).
- **No Search Results** only when Search is enabled and a keyword is applied (engine state, “Xóa tìm kiếm”).
  **No Filter Results** only when filters are enabled and active: “Không có dòng phù hợp bộ lọc” + hidden-row
  count + “Xóa bộ lọc”. Neither appears in the default Create / Edit configuration.
- Controller `snapshot()` adds `context`, `features {selection, search, headerMenu, pagination, toolbar}` and
  `emptyKind ('' | 'empty' | 'no-search' | 'no-filter')`. Tests ET-35, ET-36.

### Data Entry (v1.1, 2026-12-23) — Draft · Pending Handoff

One Base Embedded Table; the entry pattern is configuration (`editable.entryMode`), never a second
table component. Rows are the draft of the parent document: **row level** = Thêm vào bảng / Cập nhật
dòng / Thêm & tiếp tục / cell commit / paste / import; **document level** = Hủy / Lưu chứng từ of the
host (Master Record sticky footer or the page's own save). Nothing is persisted by the table.

```js
embedded:{editable:{
 fields,                       // SEVAGO_FORM_FIELDS fields shared by cell editor, dialog and drawer (validationSchema)
 entryMode:'dialog',           // 'dialog' (default, v1.0 behaviour) | 'inline' | 'lookup' | 'barcode' | 'drawer' | 'none'
 inline,                       // in-cell editing; default true for 'inline' / 'lookup'
 rowEditor,                    // Row Action "Sửa": 'dialog' | 'drawer' | false (default drawer for 'drawer', dialog for 'dialog')
 canCreate, canUpdate, canDelete,  // aliases allowAddRow / allowEdit / allowDelete; boolean or (row)=>boolean
 allowPaste:false, allowImport:false, tabAddsRow:true, duplicateKey:row=>key,
 createRow, compute(row), validateRow(row, others, {mode}) → '' | message | {key: message}, validate(rows),
 lookup:{label, field:{type:'product'|'searchselect', options}, quantity (false = no quantity field), onDuplicate:'separate'|'reject', quantityLabel, defaultQuantity, addLabel, resolve(value), toRow(option, qty)},
 drawer:{title, editTitle, fields:[keys], continuous:false, keep:[keys], keepDefault:[keys]},
 import:{label, title, columns:[keys], toRow(row) → patch | {error}},
 itemLabel, addLabel, editLabel, onChange(rows, {dirty})}}
```

| Area | Behaviour |
| --- | --- |
| Inline cell editing | Editable cell = field present, `inline!==false`, not `compute`, not `readOnly` / `disabled` for the row, `canUpdate`, table not read-only. Start: type (replace), Enter, F2, double click. Enter / Shift+Enter commit + next / previous row; Tab / Shift+Tab commit + next / previous editable cell (past the last cell of the last row adds a row when `entryMode:'inline'` and creation is allowed); Esc cancels; Delete / Backspace clears; a click elsewhere commits. Pickers commit on choose. Invalid input keeps the editor open with the Form Fields message. Row stays 36px; the editor is the unchanged shared control over the cell. Read-only cells (identity, system status, Master Data) never open an editor; Enter there moves down. |
| Validation | Field rules from Form Fields (required, STD-NUM-001 precision / sign / range, length, pattern) + `validateRow` + `validate`. Live for touched rows, full on `validate()` (document save). Invalid cells are outlined red (title = message); row messages mark the STT cell; messages list under the Section Header (first 6 + count). |
| Copy & Paste | Copy is the engine's. Paste (TSV from Excel / Sheets, quoted cells supported) lands from the active cell; extra lines add rows when creation is allowed. Locked / non-editable / invalid cells are skipped and reported in a toast + `snapshot().lastPaste`. |
| Lookup & Add | Lookup Select (required) + Quantity + “Thêm” (Mod+Enter, Enter in quantity) + optional Import. Each add is a new row; an existing match is reported, never merged. |
| Barcode Entry | `entryMode:'barcode'` uses the same Data Entry Area with one scan field (Form Fields text, barcode icon). A scanner's Enter (or typed code + Enter) → `lookup.resolve` → one row (default quantity, or the quantity field when configured); focus stays in the scan field. Unknown code or (with `onDuplicate:'reject'`) an existing code: error under the scan field, text selected, no row added. Inline editing on by default. |
| Drawer Entry | Shared Modal Portal docked right (100dvh, ≤ 480px, slide-in), Record dialog header/footer, Form Fields form, row-level actions Hủy · [Thêm & tiếp tục] · Thêm vào bảng / Cập nhật dòng (Mod+Enter, Mod+Shift+Enter). Esc / backdrop / X close at once when nothing changed; otherwise the system confirmation (Record dialog) and “keep editing” restores the values. |
| Continuous Entry | `drawer.continuous`: after each add the form resets; only the fields the user ticks in “Giữ lại cho dòng tiếp theo” (`keep`, default `keepDefault`) are carried; weights, quantities and identities are always entered again; focus goes to the first field to enter. |
| Bulk Import | Paste from Excel or a CSV / TSV file → Xem trước (Embedded preview table: Dòng, Kết quả Hợp lệ / Lỗi / Trùng, values, Lỗi theo cột) → “Thêm n dòng” adds valid rows only (duplicates optional, as new rows). Header row auto-detected. Existing rows are never overwritten. `.xlsx` is not read (no Shared Import parser): the dialog says so. |
| Dirty / unsaved | `isDirty()`, `markSaved()`, `data-embedded-dirty` (count chip shows “· chưa lưu”), `beforeunload` warning while dirty. Hosts combine it with their own dirty state for Hủy / Back. |
| Keyboard bridge | F8, Mod+S and Mod+Enter pressed inside the table frame are forwarded to the host page so the documented Save / Add shortcuts work while a cell is active. |
| Numeric | Values stay canonical (STD-NUM-001): quantity integer, gold weight 4 dp, purity 2 dp, VND integer; `compute` uses `SEVAGO_NUMBER.calc` (decimal-safe). No conversion formula is applied without an approved rule. |

Controller additions: `isDirty, markSaved, getErrors, editCell(id,key), commitEdit, cancelEdit,
pasteText(text,{at}), openDrawer(rowId?), openImport({text}), lookupAdd(value,qty)`; snapshot adds
`entryMode, inline, rowEditor, dirty, editing, drawerOpen, invalidCells, lastPaste, lastImport`.
Engine (additive): `api.focusCell(id,key)`. Statics: `SEVAGO_EMBEDDED_TABLE.parseTable`, `.parseValue`,
`.entryModes`, `version:'1.1'`. Live demo: Embedded Table Demo → *Product Detail Table – Edit* and
*Data Entry Patterns* (A Inline Editing, B Inline Add Row, C Lookup & Add, D Drawer Entry,
E Continuous Entry, F Repeatable Form / Schedule, G Bulk Import).

## Hierarchy & Expandable Table — v1.0-draft, 2026-12-24

Status: **Draft · Pending Product Design Review** (class **ENHANCEMENT** of the Shared Table Engine + **NEW**
composition). Demo: Component → Master Table Demo → *Hierarchy & Expandable Rows* (8 demos,
[playground](../master-table/MASTER_TABLE_PLAYGROUND.md#hierarchy--expandable-rows--2026-12-24)). Reference
`SEVAGO_MPS_Expandable_Table_3_Levels.html` was not available in the repository or the session attachments; the
UI follows this specification and the existing Master / Embedded Table visuals. No business module is migrated.

**One Table Engine.** Nothing is copied: Inline Hierarchy and Expandable Detail are opt-in options of
`SEVAGO_GRID` (no option = unchanged behavior); child tables are `SEVAGO_EMBEDDED_TABLE` instances (each its own
engine instance) mounted in the engine's detail rows by `SEVAGO_HIERARCHY_TABLE` (`src/shared-hierarchy-table.js`,
composition only). Grouped Rows are the existing Grouping Engine (`config.groups`). Cells are the shared renderers.

### Variants

| Variant | Configuration | Behavior |
| --- | --- | --- |
| 01 Inline Hierarchy | `hierarchy:{childrenKey:'children',column,indent:24,maxLevels,expanded,onOverflow}` | Child records share the columns and 36px rows; chevron 14px + 24px indent / level + dashed guide in the lead column; no extra header / card / section; STT only for root records |
| 02 Expandable Detail | `expandable:{render,isExpandable,column,indent:32,multiple,expanded}` | A separate detail row under the data row (the data row stays 36px); `render({record,container,api,depth,collapse,document})` returns a cleanup function, `{destroy}` or a Promise of one |
| 03 Multi-level | `SEVAGO_HIERARCHY_TABLE.create(container,{levels:[L1,L2,L3,…],maxLevels:3})` or `expandable: SEVAGO_HIERARCHY_TABLE.expandable(levels,{maxLevels})` on any table | Recursive over `levels` (any length); each level its own schema, toolbar, selection, actions, loading / error; `maxLevels` caps inline levels (UX ≤ 3; deeper → Drawer / Detail Page) |
| 04 Record Detail | `expandable.render` with `SEVAGO_RECORD_FIELDS.cell` read-only markup (`.sr-form-grid`) | Detail fields, not a table |
| 05 Grouped Rows | `config.groups:['warehouse','type']` | Existing group rows, toggle, subtotals; no new engine |

Level options (`levels[n]`, n ≥ 1): `schema`, `primaryKey`, `load(parent,{level})` (Promise; or `childrenKey` on the
parent record), `toolbar` `'none'` (default) · `'search'` · `'actions'` · `'search-actions'` · `'selection'` ·
`'search-selection'` (value or `parent => value`), `actions:[{id,label,primary,requiresSelection,disabled(list,ctx),run(ctx)}]`,
`selectionActions:[{id,label,primary,enabled(list,ctx),run(list,ctx)}]`, `rowActions`, `searchPlaceholder`,
`selectionLabel`, `emptyText`, `maxHeight` (default `0` = hug, the parent scrolls), `pagination` (default off),
`expandColumn`, `isExpandable(record)`, `title` (iframe accessible name), `onOpenRecord`. Composition callbacks:
`onLevelChange({level,parent,rows,controller,reload})`, `onLevelDestroy({level,parent})`. `ctx` = `{parent, level,
controller, api, selection, reload}`.

Engine API (additive): `expandRow(id, open=true)`, `collapseRow(id)`, `toggleRow(id)`, `expandAll({kind:'tree'|'detail'|'all'})`
(details only for the current page), `collapseAll()`, `getExpanded()`, `getDetailHost(id)`, `getHierarchy()`; option
`onExpandChange({id,kind,open,record})`; `snapshot().hierarchy`.

### Sizes (measured, see Master Table Checklist)

Rows / headers 36px at every level; STT / checkbox 46px; chevron icon 14px (22px hit area, shared icon `right` /
`down`); Inline indent 24px / level; detail container padding 8px, Embedded indent 32px / level (cumulative through
nesting); child toolbar strip 48px at level 2, 40px at level ≥ 3 when enabled (search + actions in the engine
toolbar, no Section Header); level 1 keeps the shared toolbar. Detail background `#f8faf9` with a dashed guide;
no card in card, no min-height (an empty child is the compact Embedded empty line). No new global token.

### Behavior rules

- **State per instance, keyed by record id** (never the row index): expanded tree / detail rows, selection, search,
  filters, sort, pagination, loading / error and columns. Each child table is a separate instance; its state stays
  while the row is open, also when other rows open / close or the parent re-renders. Data changes prune expanded
  and selected ids that no longer exist. Collapsing destroys only that detail (popover / preview closed).
- **Selection** is per table: a parent checkbox never selects children and vice versa; Select All = the visible
  rows of the current page of *that* table; selection survives search / paging inside that table and the action
  receives exactly `api.getSelection()` of that table (the confirm lists the records). Business actions with
  `requiresSelection` are disabled until a row is selected; the selection bar shows “n {selectionLabel} đã chọn”.
- **Search / filter in Inline Hierarchy** run on every shown node; a root stays when it or a descendant matches;
  ancestors of matches open automatically while searching; nodes deeper than `maxLevels` are not searched.
- **Scroll**: the Master Table keeps one main vertical scroll; children hug (`maxHeight:0`) or scroll internally only
  when configured (`maxHeight`). The detail host is sticky-left with the viewport width, so a child never widens
  the page; horizontal scroll stays inside each table; sticky header z-index (5) stays above detail rows (0).
- **Performance**: while a detail row is open, the page renders without row windowing (bounded by pagination);
  without open details the existing windowing is unchanged.
- **States** (loading / empty / error + Retry / no search result) are the Embedded Table states of the affected child
  only; the Master Table is never replaced by an error page.
- **Keyboard**: chevrons are buttons (`aria-expanded`); on the lead column ArrowRight opens, ArrowLeft closes
  (treegrid convention); other keys, copy and Tab order are unchanged. Tree rows carry `aria-level`.

### Known limitations

- Detail rows keep their DOM when the parent re-renders; when the parent order changes (sort) a moved child keeps
  its state only where `Element.moveBefore` exists (current Chrome / Edge); elsewhere that child reloads.
- Child tables are iframes (one engine instance each): 50 open children ≈ 6.5 s to mount in headless Chrome.
- Inline Hierarchy combined with Expandable Detail opens the detail only on leaf rows.
- The engine still reserves the row-action column when a level has no row actions (existing behavior).


## List Overview Panel — v1.0-draft, 2026-12-25

Status: **Draft · Pending Product Design Review** (class **NEW** + additive engine callback). Source
`src/shared-list-overview.js` / `.css` → `SEVAGO_LIST_OVERVIEW` (version `1.0-draft`). Demo: Component → **List Overview
Demo** (`#/apps/component/list-overview-demo`, 6 tabs). First consumer: Nhân sự → Danh sách nhân sự. Reference
`SEVAGO_HRM_List_Overview_Demo.html` was not available in the repository or the session; the UI follows this
specification and the existing SEVAGO visuals. **Optional UX Enhancement**: not required on every Master Table page,
not a Dashboard, not a table engine.

**Reuse first.** Counts are plain JavaScript over the rows the page already gives the table; filters are the Master
Table's own filter state (`api.configure({filters})` — the same conditions as the Filter panel, chips and quick filter);
Group By uses `SEVAGO_FORM_FIELDS` (select); the chart tooltip is the Shared Tooltip surface (`.ff-tip`, on the overlay layer) with its own placement (FIX 2026-12-25: `SEVAGO_FLOATING_POPOVER.place` forced a popup width and squeezed it to one character per line); numbers use
`SEVAGO_NUMBER` (`INTEGER`); icons `SEVAGO_ICON`. Why not `SEVAGO_DASHBOARD`: its KPI / donut builders are
page-dashboard sized (KPI 28px value, donut 160px, `conic-gradient` without per-segment interaction) and are kept
unchanged for Sản xuất; the panel needs a compact, interactive variant that filters a list.

### Parts

| Part | Behavior |
| --- | --- |
| Statistic Card · Display Only | Label + value (+ share of total); `interactive:false` or a card without `filter` |
| Statistic Card · Interactive | Button, `aria-pressed`; click applies its conditions, click again removes them |
| Distribution Chart | SVG donut (96–112px, default 104) with the total in the centre; segments clickable |
| Chart Legend | Name + count per group, buttons, scrolls independently (panel height constant) |
| Group By Selector | Form Fields select “Theo …” when more than one `groupBy` is configured |
| Overview Toggle | Shared Button `ghost` returned as `controller.toggleButton`; the page places it in its **Page Header** as a `leading` Page Action. Visibility Off + “Ẩn tổng quan” / Visibility + “Hiện tổng quan” (no chevron). Remembered per User + Module + Page |
| Active filter state | No chip or clear button in the panel (FIX 2026-12-25: the “Đang lọc: …” chip was removed). The highlighted Card / Segment / Legend row is the panel's indicator; click it again to remove that filter. The Master Table shows the condition count on its Filter button and the filtered Column Header; clearing filters there removes the panel's active state. `controller.clear()` stays for programmatic use |

### API

```js
const overview = SEVAGO_LIST_OVERVIEW.create(host, {
  id: 'hr-profiles', title: 'Tổng quan nhân sự', userId, moduleId, pageId,   // preference identity
  display: 'combined' | 'cards' | 'chart', interactive: true, collapsible: true, defaultCollapsed: false,
  unit: 'nhân sự', totalLabel: 'Tổng nhân sự', cardColumns, maxSegments: 8, donutSize: 104,
  cards: [{ id, label, tone: 'brand|success|info|warning|danger|neutral', filter: [{ field, op: 'eq'|'in'|'empty', value }],
            hint(count, state), share: true, description, disabled: 'reason' | fn, interactive: true }],
  groupBy: [{ key, label, field, filterField, order: [...], colors: { value: '#hex' }, emptyLabel, maxSegments }],
  defaultGroupBy, table: () => tableApi, onRetry, onFilterChange, onToggle
});
overview.setRows(rows); overview.setState('ready'|'loading'|'error'|'denied', message);
overview.syncFilters(payload); overview.setGroupBy(key); overview.collapse(bool); overview.clear();
overview.toggleCard(id); overview.toggleSegment(key); overview.snapshot(); overview.destroy();
```

Wiring on a page: create the table with `onFiltersChange: p => overview.syncFilters(p)` and call
`overview.setRows(rows)` with the same rows after every `api.setData(rows)`.

### Placement (UI agreement 2026-12-25)

Order of the main content: **List Overview Panel → Page Header → Page Tabs → Master Table Toolbar → Master Table →
Pagination Footer**. The panel host is the first child of the page's list section (above the Data Page), 8px from the
top of the main content. No title row inside the panel: chart left, cards right, same 120px height. The toggle is
not inside the panel:

```js
layout.header.setActions([
  { element: overview.toggleButton, leading: true, priority: 200 },   // Ẩn / Hiện tổng quan
  { element: exportButton, priority: 60 },                             // Xuất Excel
  { element: createButton, primary: true, priority: 100 }              // Thêm …  (+ More Actions)
]);
```

Hidden: the panel element gets `hidden` (no container, no margin); the Page Header and the table move up; the toggle
stays in the Page Header; filters are unchanged. Additive shared support used by this placement:

- **Page Actions** (`shared-page-actions.js`) item option `leading: true`: rendered first and not counted in the
  single secondary slot (default allocation “1 secondary + primary + More” unchanged without it); on narrow headers
  the ordinary secondary moves to More first, then the leading item.
- **Page Actions** opt-in `[data-header-keep]` (2026-12-29, Record Header only): header-left elements with the marker
  (Back, Code, Status Group of `SEVAGO_RECORD_LAYOUT`) are reserved at full width plus a title of up to 72px, so actions
  move to More instead of letting those elements shrink or overlap. Headers without the marker keep the original
  reservation (min(96, scope) + min(72, title)); no module Page Header is affected.
- **Shared Button** `SEVAGO_RECORD.button(label, icon, false, {variant:'ghost'})` → `.btn.btn-ghost` (same 32px
  geometry, transparent until hover `#f3f3f6`, 2px brand focus ring).

**Engine (additive, ENHANCEMENT):** `SEVAGO_GRID` option `onFiltersChange({filters, filterGroups, logic})`, called
after `refresh()` only when the filter state really changed. No option = unchanged behavior.

### Data and filter rules

- Statistics scope = the rows given to `setRows` (the page's permission-scoped source), never the current page and
  not narrowed by search or by the panel's own filter: the counts stay visible while the list is filtered.
- Cards and segments evaluate the **same conditions** they apply (`eq` / `in` / `empty`, case-insensitive like the
  engine), so a count always equals the rows the table shows for it.
- One source of truth: active state is derived from the table's filter state on every `onFiltersChange`; a quick
  filter or Filter-panel change that matches a card makes it active; removing it there clears the card.
- Applying a card replaces the previous card, applying a segment replaces the previous segment (one card and one
  segment may combine); conditions on the same field are replaced; other user filters are kept. The engine resets to
  page 1 (`configure`).
- Most specific card wins: a card whose conditions are a strict subset of another active card (Đang làm việc vs
  Chính thức) is not shown active; cards are never summed into a total.
- Group By change removes a segment filter of the previous criterion. More than `maxSegments` groups → the smallest
  are merged into “Khác (n nhóm)” (filter `in`; tooltip lists the members).
- Preference key `sevago-ui-pref-v1:["<user>","<module>","<page>","list-overview","<id>"]` (`collapsed`, `groupBy`) —
  same localStorage convention as table views; never shared between modules / pages.

### States

Default · Hover · Focus (2px brand outline) · Active (brand border + `#f2f7f6`) · Disabled (reason in tooltip) ·
Loading (same geometry, value placeholders) · Zero Value (grey value) · Empty Data (chart hidden, cards 0) · API Error
(message + Thử lại when `onRetry`) · Permission Restricted · Hidden (no box; toggle stays in the Page Header).

### Optional Component Governance

- **Disabled by default** (`SEVAGO_LIST_OVERVIEW.DEFAULT_PAGE_CONFIG = {enabled:false}`). `create()` returns `null` and
  renders nothing unless the options carry `enabled: true` (strict boolean) **and** `moduleId` + `pageId`.
- Activated only through the page's **Page Configuration**, independently per module and page (e.g.
  `HRM_PAGE_CONFIG['hr-profiles'].listOverview = {enabled, approval}` in `hrm-page.js`); `approval` records the
  Product Design confirmation and is exposed by `snapshot()`.
- Never rendered automatically on a Master Table; the table engine has no knowledge of the panel (only the generic
  `onFiltersChange` callback). When not enabled the Master Table keeps its full layout and behavior.
- Use only where it supports the business task. AI agents may analyse and **propose** pages (Adoption Matrix,
  Pending Review) but must not enable a page before Product Design confirms.
- On enabled pages users can hide / show the panel (Overview Toggle, remembered per User + Module + Page).

### Usage guidelines

Use when a list page benefits from a quick distribution or from one-click status filters (≤ 6–8 cards, ≤ 4 criteria).
Do not use: on Embedded Tables / dialogs, when the numbers need a period or a calculation the list cannot provide (use
a Dashboard), when no grouping criterion fits (`display:'cards'`), or to replace secondary tabs that already carry
the same counts. Never compute numbers from a separate store; never hard-code values; keep cards to fields that exist
in the table schema (hidden columns allowed) so the filter is visible in the Filter panel.
Placement is fixed for every consumer: panel first in the main content, toggle as the first Page Header action
(see *Placement*); do not put the panel between the tabs and the table or inside the toolbar.

## Master Record Detail Layout — Shared Record Layout + People Components, v1.0-draft, 2026-12-28

Status: **v1.0 · NEW · Accepted 2026-12-28 · Released (Handoff 2026-W53.1, N-01 / N-02)**. Full specification and Handoff
guidance (11.1–11.9): [MASTER_RECORD_LAYOUT.md](MASTER_RECORD_LAYOUT.md). Live: Component → **Master Record Demo** →
primary tab **Detail Layout** (patterns 01–07, Information Grid, People Components, Approval Workflow, UI States &
Responsive, Hướng dẫn & Handoff).

- `SEVAGO_RECORD_LAYOUT` (`src/shared-record-layout.js` / `.css`): one engine for Record Detail regions A Header · B Highlights ·
  C Navigation · D Content (section registry) · E Context Panel · F Action Footer, plus `split()` Record List Panel. Patterns
  Standard, Profile, Transaction, Operational, Approval, Comparison and Split Record View are configurations, not renderers.
  Approval uses the Single Page Layout (no tabs) and the Approval Participants Panel: section type `approvers` (x/y đã duyệt,
  Approval Participant Item, *Xem tiến trình phê duyệt* → Master Drawer); Approval History lives in Master Record History. Context Panel 320px.
- `SEVAGO_PEOPLE` (`src/shared-people.js` / `.css`): Avatar, Person List (Basic / With Subtitle / With Status / With Action),
  Approval Participant Item / Approvers List (2026-12-29, Draft): `approvers(el,{items,title,maxVisible,sort})`, `approverItem`,
  `statusIcon(state)` (20px slot + tooltip + aria-label; approved / rejected = Filled Circle 20px in the tone colour with a
  white 14px glyph, waiting = static Neutral Dot 10px, overdue / returned / skipped = outline icon 20, 2026-12-29; `current` = 10px pulse dot in a 24px box, 1800ms ease-out,
  reduced motion static, 2026-12-29), `progressCounter(done,total)` (Compact Progress Counter 24px / 12px / radius 4 + tooltip,
  2026-12-29), `byRank` (HRM rank desc, stable), `opinions` (Shared Popover /
  Master Drawer); `fullList` accepts `render` / `bind`.
  Avatar Group (Stacked / Inline / Grid, 24/28/32/40, adaptive overflow, +N, Add via Common Selection Dialog, read-only,
  disabled), Followers Panel, Approval Participant List.
- Additive exports (ENHANCEMENT, no behaviour change): `SEVAGO_PERSON.avatarURL`, `SEVAGO_FORM_FIELDS.tooltip` (Shared Tooltip `.ff-tip`).
- Coexists with `SEVAGO_RECORD` 2.0 (CRUD Master Record engine): the existing six Master Record configurations are unchanged;
  `SEVAGO_RECORD_LAYOUT` reuses its section card, tabs, button and Sticky Footer classes. No module migrated.
- **2026-12-28 Business Demos (Draft · Pending Product Design Review):** the Read-only Detail of the six Master Record Demo
  configurations and three new demo pages (Đề xuất mua hàng, Điều chuyển nhân sự, Danh sách xét duyệt) use
  `SEVAGO_RECORD_LAYOUT`; Create / Edit stay on `SEVAGO_RECORD`. Engine ENHANCEMENT (additive): Record Header 48px (2026-12-29, was 56px), section gap
  8px, section padding 12px, opt-in `header.back.shortcut`. Guide 11.10 Real-world Application Examples. Details: MASTER_RECORD_LAYOUT.md §16.

## Master Record History — `SEVAGO_RECORD_HISTORY` v1.0-draft, 2026-12-28

Status: **v1.0 · NEW · Accepted 2026-12-28 · Released (Handoff 2026-W53.1, N-03)**. Specification: [MASTER_RECORD_HISTORY.md](MASTER_RECORD_HISTORY.md).
Live: Component → **Master Record Demo** → **Detail Layout** → **Record History** (Demo 01 Nhân sự · 02 Mua hàng · 03 Bag ·
04 Đề xuất · 05 UI States) and the History Trigger on all 7 Detail Layout patterns; guide H.1–H.16 in *Hướng dẫn & Handoff*.

- Components: RecordHistoryTrigger (`trigger`), RecordHistoryDrawer (`open`, Master Drawer 480 / 640), ActivityTimeline
  (`timeline`), HistoryEventItem (`eventItem`), FieldChangeDiff (`diff`, Shared Value Renderer), TableChangeLog (`tableLog`),
  HistoryDetailDialog (`detail`, Master Dialog stacked); `memoryProvider` implements the proposed API contract for Mock data.
- Record Layout: opt-in `history` configuration (Trigger in the Record Header Page Actions; Drawer closes on record change).
- Shared changes: Master Dialog `stacked` + `setWidth` (ENHANCEMENT, opt-in), Modal Portal `stack` (ENHANCEMENT, opt-in) and
  wheel-inside-modal FIX. No new Dialog/Drawer/Table engine, no backend audit service, no module migrated.
