# Common Selection Dialog — v1.1 Draft / Pending Review (2026-12-23)

`SEVAGO_SELECTION_DIALOG` — one Base Selection Dialog for every "choose records" flow in SEVAGO ERP/MES:
users, employees, followers, job titles, departments, products, materials and generic master data.
Source: `src/shared-selection-dialog.js`, `src/shared-selection-dialog.css`.
Playground: Component › Selection Components `#/apps/component/selection-dialog-demo` ([page](../modules/component/README.md#selection-components--2026-12-23)).
Test: `tests/selection-dialog.cjs` (SD-01 … SD-20). When to use which pattern: [Common Selection Pattern Guideline](../standards/SELECTION_PATTERN_GUIDELINE.md). Status: **DRAFT · PENDING_REVIEW**; SEVAGO Component Handoff is not updated.

## 1. Audit (what is reused, what was missing)

| Shared part | Found | Use in the Selection Dialog |
| --- | --- | --- |
| Dialog / Modal | `SEVAGO_MODAL_PORTAL` (native `<dialog>`, Esc, backdrop, focus return) + Record dialog surface `.sevago-record-dialog` (header / footer) | Reused as is. **Additive hook** `beforeClose()` added to the portal so Esc / backdrop / × can warn about unconfirmed changes (existing callers unaffected). |
| Form Fields | `SEVAGO_FORM_FIELDS.create` (`search`, `select`) | Left search, filters, right "search in selected" — no page controls. |
| Lookup Select / Multi-select | Form Fields `picker` (`multiple`, `tree`, `load`) | Kept for small in-form choices. Not used for bulk selection (a small dropdown cannot show the selected list, scope or count). |
| Person Cell / Avatar | `SEVAGO_PERSON.render` (`.person-cell`, initials / photo) | Default people renderer; no own avatar or employee style. Long text uses the shared `.clip` overflow. |
| Checkbox | native `input[type=checkbox]` styled globally (`accent-color: var(--brand)`) | Row and bulk checkboxes. Single mode uses a radio mark. |
| Search | Form Fields `search` | Diacritic-insensitive match + `<mark>` highlight. |
| Advanced Data Table / Embedded Table | iframe Table Engine | **Not used inside the dialog** (one iframe engine per dialog is too heavy and has its own selection model). The Table variant is a light list with a column header and 36px rows. The Embedded Table stays the place where the confirmed list is shown. |
| Organization Tree | none as a component (only Form Fields `treeselect` data shape) | Tree variant built in the dialog from `parentId` data. |
| Keyboard Shortcuts | `SEVAGO_SHORTCUTS` via Modal Portal (Modal scope) | Arrows / Home / End / Space / Enter in the list; Ctrl/⌘+Enter confirms. |
| Loading | `SEVAGO_LOADING.markup()` | Loading state of server data. |
| Dialog size token | none in the repository | Uses the proposed 960 × 640 (single mode 640 wide). Propose a Dialog Size Token at review. |
| Common Dialog Guidelines | no document in the repository | Unsaved-change warning implemented inline in the footer (Tiếp tục chọn / Bỏ thay đổi). |

## 2. Architecture

- **Base Selection Dialog** → `SEVAGO_SELECTION_DIALOG.open(options)` / `.select(options)` (Promise).
- **Variants** (`presentationVariant`): `list` (default) · `table` (`columns`) · `tree` (`parentKey`, local data).
- **Selection Mode**: `multiple` (dual panel) · `single` (one panel, radio, button "Chọn").
- **Domain Presets** (`entityType`, wording + defaults only, every value overridable):
  `user`, `employee`, `follower` (Person Cell) · `jobTitle` · `department` (tree) · `product`, `material` (table) · `entity` (generic).
  No entity schema of any module is hard-coded.

## 3. Layout (multiple)

Header: dynamic title + ×. Left panel: "Danh sách (n)", search, optional filters, bulk checkbox with an explicit
scope label, list with a checkbox per record. Right panel: "Đã chọn (n)", "Bỏ chọn tất cả", search in selected,
per-row remove. Footer: "Đã chọn n …" (or warning / review line), Hủy, Xác nhận (n).
Desktop 960 × 640 (`min(…, viewport − 32px)`), header / footer fixed, the two lists scroll independently, the size never
changes with the selection. ≤ 760px: panels stack (list 1.8 : selected 1). Lists are virtualised (only visible rows
are in the DOM; fixed row height 40 / 52 with a secondary line / 36 table and tree).

## 4. Interaction rules

- Selecting on the left updates the right at once; removing on the right unticks the left.
- Selection is kept across search, filters, tree expand and server pages; IDs are stable strings, never duplicated.
- `selectedIds` pre-selects; unknown server IDs are resolved with `dataSource.resolve(ids)` when available.
- Disabled records (`isItemDisabled` → `true` or a reason) show a lock chip + reason, cannot be ticked by click,
  keyboard or any select-all, and are visibly different from selected rows.
- **Hủy** closes and returns nothing (the state at open is untouched). **Esc / backdrop / ×** with unconfirmed
  changes show the inline warning first.
- **Xác nhận** returns `{ ids, items }` (`onConfirm(ids, items)`); with `review` a review line shows the count and
  change (thêm / bỏ) before "Đồng ý". The dialog never saves to a backend: in a form it only changes the draft.

## 5. Select All rules

| Scope | Label | When |
| --- | --- | --- |
| page | Chọn tất cả n bản ghi trên trang này | server data (always the page only) |
| results | Chọn tất cả n kết quả tìm kiếm / bộ lọc · (no search: "n bản ghi"; tree: "n mục đang hiển thị") | local data, default |
| eligible | Chọn tất cả n bản ghi đủ điều kiện (ignores search / filters) | local data, `selectAllScope:'eligible'` |
| all results (server) | link "Chọn tất cả N kết quả …" after the page is fully selected | only when `dataSource.selectAll()` exists (API + business rule) |

Disabled records are skipped and counted ("bỏ qua n không được chọn"). `maxSelection` blocks a bulk that would exceed it.

## 6. API

```js
SEVAGO_SELECTION_DIALOG.open({
  title, entityType,                    // preset: user | employee | follower | jobTitle | department | product | material | entity
  selectionMode: 'multiple',            // | 'single'
  presentationVariant: 'list',          // | 'table' | 'tree'
  selectedIds: [],
  dataSource,                           // Array (local) | async load(q) | { load, resolve?, selectAll? }
                                        // load({query, filters, page, pageSize, signal}) → {items, total}
  pageSize: 50, searchFields: ['code','name'], query: '',
  filters: [{ key, label, options: 'auto' | [{value,label}], match?(item, value) }],
  columns: [{ key, label, width?, render?(item, ctx) }],   // table variant
  parentKey: 'parentId',                                    // tree variant
  getId, getCode, getName, getMeta, getStatus,             // accessors (status → {label, tone})
  itemRenderer(item, { esc, mark, query, picked }),        // optional full row content
  isItemDisabled(item) → false | true | 'reason',
  allowSelectAll: true, selectAllScope: 'results',         // | 'eligible' (server: page + optional selectAll)
  minSelection: 0, maxSelection: 0, review: false | true | ({count, added, removed, noun}) → string,
  confirmLabel, onConfirm(ids, items), onCancel()
}) // → { element, promise, close(), inspect() }
SEVAGO_SELECTION_DIALOG.select(options) // → Promise<{ids, items} | null>
```

Not in v1.0 (proposals for review): tree cascade (select a branch with its children), server-side tree, a
"selected only" toggle, Dialog Size Token, nested confirmation dialogs.

## 6a. Triggers (v1.1)

- **Form Field Trigger** — Form Fields `peoplepicker` / `entitypicker` (or any picker + `selection:{…}`): chips / +N /
  `display:'count'`; opens this dialog with the field value; confirm writes the IDs to the field.
- **Embedded Table Trigger** — `SEVAGO_SELECTION_DIALOG.embeddedAction({id, label, icon:'plus', getIds, onConfirm, …options})`
  returns an Embedded Table Section Header action.

## 7. First migration and rollout

1. Done: Hệ thống · Phân quyền · Tạo bộ quyền — "+ Thêm người dùng" (User Picker) and "+ Thêm chức danh"
   (Job Title Picker), with Phòng ban filter and a review line; the confirmed IDs go to the lean Embedded Tables
   (no checkbox / bulk / selection toolbar). Chỉnh sửa bộ quyền reuses the same call (2026-12-23); Người dùng / Chức danh › Thiết lập bộ quyền use
   `embeddedAction` with the `entity` preset to assign roles.
2. After acceptance: Tạo đề xuất, Chấm công and other screens with the same pattern, one by one. No system-wide
   refactor in this release.

## 8. Performance (local data, headless Chrome, indicative)

`tests/selection-dialog.cjs` SD-14 opens, searches and selects all for 10 / 200 / 1.500 / 5.000 records; the list keeps
≤ 30 rows in the DOM. Fresh timings are written to `tests/selection-dialog-results.json` (`perf`).
