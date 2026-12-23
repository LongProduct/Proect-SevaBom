# SEVAGO — Component Adoption Matrix

Living record of which module / page uses which Shared Component, at which revision, and how far each update or
migration has gone. Required by the [Shared Component Lifecycle](../standards/PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization)
(step 5 Synchronization & Migration, step 6 Regression). Update it in the same change as the code; never mark a row
Applied or Verified without the implementation and a fresh test.

Baseline: 2026-12-23, built from the source (`src/modules/*`) and the fresh runs listed under *Regression Test*. Rows
not re-tested in that session are at most **Applied**, even if an older result file exists (`tests/*results.json` are
historical evidence). Synchronization run: 2026-12-24 (see *Change log*). “HEAD = same” means the failing case fails
identically on the unchanged commit `800be20` (pre-existing, not caused by the migration).

## Statuses

| Status | Meaning |
| --- | --- |
| Not Applicable | The component does not fit this context (e.g. a field-level list stays a Multi-select Dropdown); reason in *Exception* |
| Pending Review | Possible fit; context, BA or Product Design confirmation needed before any change |
| Migration Required | Confirmed fit; the page still uses the old pattern / component |
| In Progress | Migration or configuration change being implemented |
| Applied | Implemented in the page source; no fresh regression run recorded for this revision |
| Verified | Implemented and covered by a fresh passing regression run (date + suite in *Regression Test*) |

*Migration Required* column: **Yes** = the page needs a code change to adopt the revision; **Config** = only page
configuration; **No** = the page inherits the revision automatically (shared source).

## Component register

Revision = the `version` exported by the source when it has one; otherwise the dated specification section.
Acceptance follows the [Weekly Release](../handoff/WEEKLY_RELEASE.md) list.

| Component | Source | Revision | Latest change (class) | Acceptance |
| --- | --- | --- | --- | --- |
| Master Layout / Data Page / Page Header | `SEVAGO_UI` (`shared-data-page.js`) | 1.0 | — | Released |
| Advanced Data Table (Master Table, Page Mode) | `SEVAGO_UI.createTable` → `SEVAGO_GRID` | Update 39 / 2026-12-23 options `pageSizes`, `pageSize`, `stateText` | ENHANCEMENT | Options pending (with Embedded Table) |
| Master Record | `SEVAGO_RECORD` | 2.0 (+ `title(mode, record)`; straight tab indicator; field `selection` → Form Field Trigger 2026-12-24) | ENHANCEMENT 2026-12-22 · FIX 2026-12-23 · ENHANCEMENT 2026-12-24 | Ready for Release · Pending Review |
| Form Fields | `SEVAGO_FORM_FIELDS` | 2026-12-21 (+ `peoplepicker` / `entitypicker` 2026-12-23) | ENHANCEMENT | Released (F-01…F-12) · pickers Pending Handoff |
| Embedded Data Table | `SEVAGO_EMBEDDED_TABLE` | 1.1 (Data Entry, Lean / Context Defaults) | NEW · ENHANCEMENT | Draft · Pending Review |
| Common Selection Dialog | `SEVAGO_SELECTION_DIALOG` | 1.1-draft (`embeddedAction`) | NEW · ENHANCEMENT | Draft · Pending Review |
| Keyboard Shortcuts | `SEVAGO_SHORTCUTS` | 2026-12-22 (G-01…G-03) | — | Released |
| Numeric Components (STD-NUM-001) | `SEVAGO_NUMBER_FORMAT` | 2.0 | — | Released (H-01…H-03) |
| Dashboard | `SEVAGO_DASHBOARD` | Update 38 | — | Released |
| Toast / Loading / Modal Portal | `SEVAGO_TOAST`, `SEVAGO_LOADING`, `SEVAGO_MODAL_PORTAL` | Modal Portal + `beforeClose` hook (2026-12-23) | ENHANCEMENT (additive) | Pending (with Selection Dialog) |

## Adoption by module and page

Abbreviations: **ADT** Advanced Data Table (with Data Page), **MR** Master Record, **FF** Form Fields, **ET** Embedded
Data Table, **SD** Common Selection Dialog, **KS** Keyboard Shortcuts.

### Hệ thống · Phân quyền (`system`)

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Quản lý bộ quyền | ADT | 1.0 | Verified | No | `permission-module` PM-01, PM-02 · 2026-12-23 | — |
| Quản lý bộ quyền › Chi tiết / Chỉnh sửa / Lịch sử | MR, FF, ET, SD, KS | MR 2.0 · ET 1.1 · SD 1.1-draft | Verified | No | `permission-module` PM-03…PM-05, PM-09 · 2026-12-24 | Reuses the Tạo bộ quyền page (modes view / edit) |
| Quản lý bộ quyền › dialog Lịch sử bộ quyền | ET (was full ADT in a 300px slot) | ET 1.1 | Verified | No | `permission-module` PM-03, PM-04 · sync UI check · 2026-12-24 | Export kept (only toolbar tool) |
| Tạo bộ quyền | MR, FF, ET, SD, KS | same | Verified | No | `permission-role-create` PR-01…PR-11, `record-tab-indicator` RT-01 · 2026-12-23 | First Selection Dialog migration |
| Người dùng · list + Thiết lập bộ quyền | ADT, MR, ET, SD | same | Verified | No | `permission-module` PM-06, PM-08, PM-10 · 2026-12-23 | — |
| Chức danh · list + Thiết lập quyền | ADT, MR, ET, SD | same | Verified | No | `permission-module` PM-07, PM-08 · 2026-12-23 | — |

### Component (playgrounds and demos)

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Master Record Demo | MR, KS | MR 2.0 | Verified | No | `record-tab-indicator` RT-02, `keyboard-shortcuts` · 2026-12-23 | — |
| Master Record Demo | ET, SD, FF, Numeric | ET 1.1 · SD 1.1-draft | Applied | No | `master-record-update391` 23 PASS · 2026-12-24; `master-record-update39` stops at its first (outdated) case, HEAD = same | Verified needs `update39` fixed |
| Master Record Demo · Related Table (`related` section) | ET | 1.1 | Pending Review | Yes | — | Demo of the Record related slot (ADT); `master-record-update39/391` assert that variant. Migrate only after Product Design decides what the Record demo shows |
| Form Fields Demo | FF; MR tabs (Secondary pill tabs) | 2026-12-23 | Verified | No | `form-fields-demo` 15 PASS · `record-tab-indicator` RT-03 · 2026-12-24 | — |
| Embedded Table Demo | ET | 1.1 | Verified | No | `embedded-table` ET-01…ET-36 · 2026-12-23 | Component itself still Pending Review |
| Selection Components | SD, ET | 1.1-draft | Verified | No | `selection-dialog` SD-01…SD-20 · 2026-12-23 | Component itself still Pending Review |
| Keyboard Shortcuts Demo | KS | 2026-12-22 | Verified | No | `keyboard-shortcuts` · 2026-12-23 | — |
| Numeric Components | Numeric, ADT, Editable Lines | 2.0 | Applied | No | `numeric-components` not re-run | — |
| Master Table Demo / Playground | ADT | Update 39 | Applied | No | `embedded-table` opens it as a regression reference; playground suites not re-run | — |

### Kế hoạch sản xuất (`planning`)

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| All list pages (Danh sách đơn hàng, Planned Order, MO, MPS, Wax, cấu hình) | ADT, FF, KS | 1.0 | Verified | No | `planning` 38 PASS / 0 FAIL / 6 NOT RUN · 2026-12-24 (= HEAD) | NOT RUN = business gaps listed in the suite |
| Record pages (Order, PO, MPS, MO, Casting, config) | MR | 2.0 (tab indicator FIX inherited) | Verified | No | `planning` · 2026-12-24 | — |
| Record related sections (Mã item, Planned Order liên quan / Wax, Yêu cầu chỉnh sửa, MRP, CRP, Routing, Kết quả giữ NVL, MO tách, Phụ thuộc, Biến, Lịch sử thay đổi…) + detail dialogs (`tableDialog`) | ET (was full ADT in a 300px slot) | 1.1 | Verified | No | `planning` · sync UI check (MPS-2026-002) · 2026-12-24 | Read-only context; row actions / open-record kept; **Export kept** as the only toolbar tool (existing function) — Product Design to confirm whether related sections need Export (Pending Review); without it the 40px toolbar strip disappears |
| Planned Order (MPS), MO Sales Order, Sales Order, Planned Order selection | SD (Entity Picker, table variant) | 1.1-draft | Pending Review | Yes | — | Records compared by order / item / quantity / date: confirm with BA / Product Design ([Selection Pattern §6](../standards/SELECTION_PATTERN_GUIDELINE.md#6-current-inventory-2026-12-23-and-migration-proposal)) |
| Lý do (chọn nhiều nhóm) | SD | — | Not Applicable | No | — | Field-level list: Multi-select Dropdown stays (pattern A) |

### HRM · Chấm công (`attendance`)

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Lịch công chuẩn | ADT, MR, FF | MR 2.0 | Verified | No | `attendance-standard-calendar` 25 PASS / 0 FAIL / 3 NOT RUN · 2026-12-24 (= HEAD) | — |
| Lịch công chuẩn · Loại ca liên kết, Lịch sử phiên bản | ET (was full ADT in a 300px slot; empty = plain text) | 1.1 | Verified | No | `attendance-standard-calendar` CAL / TC21 · sync UI check · 2026-12-24 | Row opens the version (kept); empty = Compact Empty State with the old texts |
| Lịch công chuẩn · Pháp nhân / Khối, Thứ áp dụng | SD | — | Not Applicable | No | — | Pattern A, keep dropdown / checkbox group |
| Vận hành (logs, Bảng công, requests, roster, transfer, summary, period) | ADT, MR, FF | MR 2.0 | Verified | No | `attendance-operations` 41 PASS / 1 FAIL / 3 NOT RUN · 2026-12-24 | TMK-21 (Chốt công) fails, HEAD = same: pre-existing, outside this migration |
| Vận hành · Record related tables (Lịch sử chỉnh sửa, Điều chỉnh ca trong tuần, Danh sách nhân viên phụ trách + Gỡ gán thủ công, Lịch sử thay đổi) | ET (was full ADT in a 300px slot) | 1.1 | Verified | No | `attendance-operations` US-05 · sync UI check · 2026-12-24 | Row action Gỡ gán kept (manual rows only) |
| Vận hành · Tạo hàng loạt đơn từ (Nhân viên áp dụng), Điều chuyển ca (Nhân viên) | SD (People Picker, Form Field Trigger via Record field `selection`) | 1.1-draft | Verified | No | sync UI check (required error kept, codes as value) · `attendance-operations` · 2026-12-24 | Same employee list as before; SD itself still Pending Review |
| Vận hành · Thêm nhân viên phụ trách | SD (People Picker) → reason dialog | 1.1-draft | Verified | No | sync UI check (assign +1, reason required) · `attendance-operations` US-05 · 2026-12-24 | Sequential: the Modal Portal keeps one active modal, so SD opens before the reason dialog. Eligibility (active, not in group, not the manager), reason and `assignEmployees` unchanged |
| Vận hành · Nhân viên (đơn đơn lẻ), Thêm quản lý · Nhân sự | SD | — | Not Applicable | No | — | Single selection in a field: Single-select Dropdown stays (pattern A) |
| Cấu hình (Loại ca, Ca làm việc, Ngày lễ / Làm bù, Chính sách, Chuyên cần) | FF (+ ADT / MR via the operations controller) | — | Verified | No | `attendance-configuration` 33 PASS / 0 FAIL / 5 NOT RUN · `attendance-swap` 20 PASS / 0 FAIL / 5 NOT RUN · 2026-12-24 (= HEAD) | — |
| Cấu hình · Record related tables (Loại ca: Lịch sử phiên bản, Ca làm việc liên kết, Nhật ký thay đổi · Ca làm việc: Thiết lập giờ chấm công · Chuyên cần: Bảng mức thưởng, Thử nghiệm theo kỳ · Hoán đổi: Lịch sử thao tác, dialog Đơn từ bị ảnh hưởng) | ET (was full ADT in a 300px slot) | 1.1 | Verified | No | `attendance-configuration`, `attendance-swap` · sync UI check · 2026-12-24 | — |
| Cấu hình hoán đổi ngày · Nhân sự ngoại lệ (Chi tiết) | ET + search / pagination `auto` / export | 1.1 | Verified | No | `attendance-swap` · sync UI check · 2026-12-24 | SWAP_SPECIFICATION requires shared search / pagination / export for this table |
| Cấu hình hoán đổi ngày · Nhân sự ngoại lệ (`exceptions`, form) | SD (People Picker, Form Field Trigger) | 1.1-draft | Verified | No | sync UI check · `attendance-swap` · 2026-12-24 | — |
| Cấu hình · Công ty áp dụng, Loại ca bắt buộc, Loại ca áp dụng | SD | — | Not Applicable | No | — | Pattern A, keep Multi-select Dropdown |

### Thực thi sản xuất (`manufacturing-execution`)

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Danh sách Bag | ADT, KS | 1.0 | Applied | No | `bags-page`, `bag-*` not re-run | Compatibility toolbar mode (`compatibility:true`) kept |
| Cân hộ chờ xác nhận, Từ chối IN, Trả hàng | ADT | 1.0 | Applied | No | `bag-weighing` and page suites not re-run | — |
| Giám sát xưởng, Giám sát xưởng v1.5 | FF, Data Page | — | Applied | No | not re-run | — |
| Tổng quan sản xuất | Dashboard | Update 38 | Applied | No | not re-run | — |
| Giám sát xưởng 2 | — | — | Pending Review | — | — | Static bundle served over HTTP (`factory-monitor-2-bundle.html`); shared components not checked in this context |
| All pages | ET | 1.1 | Not Applicable | No | — | 2026-12-24 review: no table inside Create / Edit / Detail or a record dialog (lists and Bag tabs are page-level ADT) |

### Quản lý bán hàng, Quản lý sản phẩm

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| — | ET, SD | — | Not Applicable | No | — | 2026-12-24: no such module in `src/modules` or the module registry; nothing to migrate. Add rows when the modules are built |

## Change log of this matrix

| Date | Change | Class | Rows |
| --- | --- | --- | --- |
| 2026-12-23 | Baseline created with the Component Lifecycle standard | — | all |
| 2026-12-23 | Phân quyền module completed (lists, Chi tiết / Chỉnh sửa, Thiết lập bộ quyền) | MIGRATION (placeholder → shared ADT / MR / ET / SD) | Hệ thống · Phân quyền |
| 2026-12-24 | Related / dialog tables → Shared Embedded Table (Chấm công `relatedTable` ×2 controllers, Kế hoạch sản xuất `relatedTable` + `tableDialog`, Phân quyền Lịch sử) | MIGRATION | Chấm công, Kế hoạch sản xuất, Phân quyền |
| 2026-12-24 | People Picker in Chấm công (Tạo hàng loạt, Điều chuyển ca, Thêm nhân viên phụ trách, Nhân sự ngoại lệ) | MIGRATION | Chấm công |
| 2026-12-24 | Master Record field `selection` → Form Field Trigger | ENHANCEMENT (additive) | Master Record register |
| 2026-12-24 | Regression on the final build: see *Evidence 2026-12-24* | — | — |

### Evidence 2026-12-24

Fresh runs, Windows Chrome headless, local build of the working tree; baseline = unchanged commit `800be20` served
separately.

| Suite | After migration | HEAD `800be20` | Note |
| --- | --- | --- | --- |
| Sync UI check (scratch script, 10 cases: every migrated table / picker, flows, JS errors) | 10 / 10 PASS | — | Not a repository suite |
| `attendance-standard-calendar` | 25 PASS / 0 FAIL / 3 NOT RUN | same | — |
| `attendance-configuration` | 33 PASS / 0 FAIL / 5 NOT RUN | same | — |
| `attendance-operations` | 41 PASS / 1 FAIL / 3 NOT RUN | same (TMK-21 FAIL) | Pre-existing |
| `attendance-swap` | 20 PASS / 0 FAIL / 5 NOT RUN | same | — |
| `planning` | 38 PASS / 0 FAIL / 6 NOT RUN | same | — |
| `permission-module` | 11 / 11 PASS | — (module not in HEAD) | — |
| `permission-role-create` | 11 / 11 PASS | — | — |
| `master-record-update391` | 23 PASS / 0 FAIL | — | Record fields enhancement regression |
| `master-record-update39` | stops at case 1 (FAIL: Component sidebar list lacks newer demo pages) | same | Pre-existing outdated assertion |
| `form-fields-demo` | 15 PASS / 0 FAIL | — | — |
| `selection-dialog` | 20 / 20 PASS | — | — |
| `embedded-table` | 36 / 36 PASS | — | — |
| `record-tab-indicator` | 3 / 3 PASS | — | — |
| `keyboard-shortcuts` | 12 / 12 PASS | — | — |
| `form-fields-migration` | 24 / 27 (3 FAIL “Layout nhà máy”) | same | Pre-existing |
| `form-fields-standard` | not run | not run | Needs `python3` (not on this machine) |
