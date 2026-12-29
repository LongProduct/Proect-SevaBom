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
| Advanced Data Table (Master Table, Page Mode) | `SEVAGO_UI.createTable` → `SEVAGO_GRID` | Update 39 / 2026-12-23 options `pageSizes`, `pageSize`, `stateText` | ENHANCEMENT | Released (Handoff 2026-W52, C-02) |
| Master Record | `SEVAGO_RECORD` | 2.0 (+ `title(mode, record)`; straight tab indicator; field `selection` → Form Field Trigger 2026-12-24) | ENHANCEMENT 2026-12-22 · FIX 2026-12-23 · ENHANCEMENT 2026-12-24 | Released (Handoff 2026-W52, G-02) |
| Form Fields | `SEVAGO_FORM_FIELDS` | 2026-12-21 (+ `peoplepicker` / `entitypicker` 2026-12-23) | ENHANCEMENT | Released (F-01…F-12; pickers + migration Handoff 2026-W52, F-01 / F-07) |
| Embedded Data Table | `SEVAGO_EMBEDDED_TABLE` | 1.1 (Data Entry, Lean / Context Defaults) | NEW · ENHANCEMENT | Released (Handoff 2026-W52, I-01…I-03) |
| Common Selection Dialog | `SEVAGO_SELECTION_DIALOG` | 1.1-draft (`embeddedAction`) | NEW · ENHANCEMENT | Released (Handoff 2026-W52, J-01, J-02) |
| Keyboard Shortcuts | `SEVAGO_SHORTCUTS` | 2026-12-22 (G-01…G-03) | — | Released |
| Numeric Components (STD-NUM-001) | `SEVAGO_NUMBER_FORMAT` | 2.0 | — | Released (H-01…H-03) |
| Dashboard | `SEVAGO_DASHBOARD` | Update 38 | — | Released |
| Toast / Loading / Modal Portal | `SEVAGO_TOAST`, `SEVAGO_LOADING`, `SEVAGO_MODAL_PORTAL` | Modal Portal + `beforeClose` hook (2026-12-23) | ENHANCEMENT (additive) | Released (Handoff 2026-W52, D-09) |
| Master Dialog & Drawer | `SEVAGO_MASTER_DIALOG` (`shared-master-dialog.js`) | 1.0-draft (2026-12-24) | NEW | Released (Handoff 2026-W52, K-01, K-02) |
| Hierarchy & Expandable Table | `SEVAGO_GRID` options `hierarchy` / `expandable` + `SEVAGO_HIERARCHY_TABLE` (`shared-hierarchy-table.js`) | 1.0-draft (2026-12-24) | ENHANCEMENT (engine, opt-in) · NEW (composition) | Released (Handoff 2026-W52, L-01, L-02) |
| Form Fields · textarea `autoResize` / `maxHeight` / `plain` / `counter:false` | `shared-form-fields.js/.css` | 2026-12-29 | ENHANCEMENT (additive, defaults off) | Pending Product Design Review (first consumer: Record Layout Compact Comment Composer) |
| People · Approval Status Icon (Filled Circle / Pulse / Neutral Dot, 20px) | `SEVAGO_PEOPLE.statusIcon` | 2026-12-29 | ENHANCEMENT | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-32) |
| People · Approval Compact Progress Counter + current-status pulse | `SEVAGO_PEOPLE.progressCounter` / `statusIcon` + Record Layout `approvers` | 2026-12-29 | ENHANCEMENT | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-31) |
| Record Layout · Section Title & Counter (Shared Counter Badge `.sevago-count-badge` inside the title, gap 8, 20 / 12px; default counts Attachments / Related / Discussion) | `SEVAGO_RECORD_LAYOUT` + `shared-embedded-table.css` | 2026-12-29 | FIX | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-34) |
| Record Layout · Record Title Hug Content (no min-width; gap 8; ellipsis + tooltip) + Page Actions opt-in `[data-header-keep]` | `SEVAGO_RECORD_LAYOUT` + `shared-page-actions.js` | 2026-12-29 | FIX (Page Actions change additive, opt-in) | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-33) |
| Record Layout · Panels without collapse (Record List Panel, Context Panel) | `SEVAGO_RECORD_LAYOUT` | 2026-12-29 | ENHANCEMENT (behaviour change; removed `toggleContext` / `context.collapsed` / `setList`) | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-07, MRL-24) |
| Record Layout · Compact Comment Composer (`discussion`) | `SEVAGO_RECORD_LAYOUT` + `SEVAGO_FORM_FIELDS` textarea | 2026-12-29 | ENHANCEMENT | Pending Product Design Review (Master Record Demo only; `master-record-layout` MRL-30) |
| Form Fields · label inside `<dialog>` | `shared-form-fields.css` | 2026-12-24 | FIX (required mark on its own line in every dialog / drawer) | Released (Handoff 2026-W52, D-09 / K-01) |
| List Overview Panel | `SEVAGO_LIST_OVERVIEW` (`shared-list-overview.js`) + `SEVAGO_GRID` option `onFiltersChange` | 1.0-draft (2026-12-25) | NEW · ENHANCEMENT (engine callback, additive) | Released (Handoff 2026-W52, M-01) |
| Page Actions · `leading` item / Shared Button · `ghost` variant | `shared-page-actions.js` / `SEVAGO_RECORD.button` (`shared-record.css`) | 2026-12-25 | ENHANCEMENT (additive, opt-in; used by the Overview Toggle) | Released (Handoff 2026-W52, A-10 / D-01) |
| Filter First Column Menu | `SEVAGO_GRID` option `columnMenu.filterFirst` | 1.0 (accepted 2026-12-28) | ENHANCEMENT (shared default; opt-out `filterFirst:false`) · FIX (menu of a column before a pinned column) | Released (Handoff 2026-W53, C-16, C-18, QRY-05) |
| Shared Record Layout (Master Record Detail Layout) | `SEVAGO_RECORD_LAYOUT` (`shared-record-layout.js`) | 1.0 (accepted 2026-12-28) · 2026-12-28 Business Demos sync: Record Header 56px, section gap 8px, opt-in `header.back.shortcut` | NEW · ENHANCEMENT (2026-12-28 sync, Pending Product Design Review) | Released 1.0 (Handoff 2026-W53.1, N-01; G-02); sync in the Pending Handoff Changelog |
| People Components (Person List, Avatar Group, Followers Panel, Approval Participant List) | `SEVAGO_PEOPLE` (`shared-people.js`) + additive `SEVAGO_PERSON.avatarURL`, `SEVAGO_FORM_FIELDS.tooltip` | 1.0 (accepted 2026-12-28) | NEW · ENHANCEMENT (additive exports) | Released (Handoff 2026-W53.1, N-02; F-01) |
| Master Record History (Trigger, Drawer, Activity Timeline, Event Item, Field Change Diff, Table Change Log, Detail Dialog) | `SEVAGO_RECORD_HISTORY` (`shared-record-history.js`) + Record Layout `history`; Master Dialog `stacked` / Modal Portal `stack` (opt-in) | 1.0 (accepted 2026-12-28) | NEW · ENHANCEMENT (opt-in) · FIX (Modal Portal wheel) | Released (Handoff 2026-W53.1, N-03; K-01, K-02, D-09) |

## Adoption by module and page

Abbreviations: **ADT** Advanced Data Table (with Data Page), **MR** Master Record, **FF** Form Fields, **ET** Embedded
Data Table, **SD** Common Selection Dialog, **KS** Keyboard Shortcuts, **MD** Master Dialog & Drawer, **RD** Record
dialogs (`SEVAGO_RECORD.dialogs().ask`), **GD** grid `showDialog` (in-iframe legacy dialog), **HX** Hierarchy & Expandable Table.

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
| Master Record Demo | ET, SD, FF, Numeric | ET 1.1 · SD 1.1-draft | Applied | No | `master-record-update391` 23 PASS · 2026-12-28 (view assertions now on the Record Layout Detail); `master-record-update39` stops at its first (outdated) case, HEAD `66a22c3` = same | Verified needs `update39` fixed |
| Master Record Demo · Related Table (`related` section) | ET | 1.1 | Pending Review | Yes | — | Detail (Bag) now shows it as a Record Layout `table` section (Embedded Table, 2026-12-28). The Edit form still uses the Record related slot (ADT); migrate only after Product Design decides |
| Master Record Demo · Detail Layout (tab `layouts`) | RL, PPL, FF, ET, SD, MD, Person, Value Renderer, Numeric | RL 1.0-draft · PPL 1.0-draft | Verified | No | `master-record-layout` MRL-01…MRL-22 (28 cases) · 2026-12-28 (re-run after 11.10, header 56 / gap 8) | Component accepted 2026-12-28 (Released 2026-W53.1); Mock data (shared `SEVAGO_HRM_DATA`, `SEVAGO_PERMISSION_DATA`, `SEVAGO_BAG_DATA`); no module migrated |
| Master Record Demo · Business Demos (Detail of the 6 CRUD tabs + Đề xuất mua hàng, Điều chuyển nhân sự, Danh sách xét duyệt) | RL, PPL, RH, ET, MD, SD, FF, Value Renderer, Status Badge, KS | RL 1.0 · RH 1.0 | Verified | Config | `master-record-business-demos` MRB-01…MRB-14 (19 cases) · `master-record-update391` 23 · `keyboard-shortcuts` 12/12 · `record-tab-indicator` 3/3 · 2026-12-28 | Draft · Pending Product Design Review; configuration only (`record-demo-detail.js`, `record-business-demo.js`); Create / Edit keep MR form; Mock data; no business module migrated |
| Master Record Demo · Detail Layout · Record History (tab `history` + Trigger on 7 patterns) | RH, RL, MD (Drawer + stacked Dialog), FF, Value Renderer, Numeric, People | RH 1.0-draft | Verified | No | `master-record-history` MRH-01…MRH-19 (22 cases) · 2026-12-28 | Component accepted 2026-12-28 (Released 2026-W53.1); Mock events; no module migrated |
| Form Fields Demo | FF; MR tabs (Secondary pill tabs) | 2026-12-23 | Verified | No | `form-fields-demo` 15 PASS · `record-tab-indicator` RT-03 · 2026-12-24 | — |
| Embedded Table Demo | ET | 1.1 | Verified | No | `embedded-table` ET-01…ET-36 · 2026-12-23 | Component itself still Pending Review |
| Selection Components | SD, ET | 1.1-draft | Verified | No | `selection-dialog` SD-01…SD-20 · 2026-12-23 | Component itself still Pending Review |
| Master Dialog & Drawer Demo | MD, FF, ET, SD, KS | MD 1.0-draft | Verified | No | `master-dialog-drawer` MDD-01…MDD-18 · 2026-12-24 | Component itself Draft · Pending Product Design Review |
| Master Table Demo · Hierarchy & Expandable Rows | HX, ADT, ET, Grouping, Record Fields, SD, MD | HX 1.0-draft | Verified | No | `hierarchy-expandable-table` HX-01…HX-15 · 2026-12-24 | Component itself Draft · Pending Product Design Review; mock data |
| Keyboard Shortcuts Demo | KS | 2026-12-22 | Verified | No | `keyboard-shortcuts` · 2026-12-23 | — |
| Numeric Components | Numeric, ADT, Editable Lines | 2.0 | Applied | No | `numeric-components` not re-run | — |
| Master Table Demo / Playground | ADT | Update 39 | Verified | No | `master-table-playground` 9 PASS · `summary-row` 12 PASS · 2026-12-24 (both now expect six primary tabs) | Hierarchy tab added; playground table unchanged |
| List Overview Demo | LOP, ADT, FF | LOP 1.0-draft | Verified | No | `list-overview` LOP-08…LOP-10 · 2026-12-25 | Component itself Draft · Pending Product Design Review; data = shared `SEVAGO_HRM_DATA` (+ labelled Synthetic Mock copies for stress) |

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

### HRM · Nhân sự (`people`)

New module 2026-12-25 (Draft / Pending Review). Built on shared components from the start; no migration.

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Danh sách nhân sự, Nhân viên đã xóa, Quản lý hợp đồng (4 tabs + insight secondary tabs), Quản trị nghỉ việc | ADT (Data Page, Person Cell, quick filter, export) | current | Verified | No | `hrm-module` 16/16 PASS · 2026-12-25 | One toolbar quick filter per table (engine limit); other filters via advanced filter |
| Hồ sơ nhân sự (create / edit / detail, 6 tabs), Hồ sơ nghỉ việc | MR, FF | MR 2.0 | Verified | No | `hrm-module` HRM-03…05, HRM-11 · 2026-12-25 | MR has no `phone` type and ignores `pattern`: phone fields are `text`, formats validated in the service (shared gap, not fixed) |
| Hồ sơ · Người thân / Học vấn / Quá trình công tác (editable), Hợp đồng & Lương, Ca & Vận hành, Lịch sử hồ sơ, timeline nghỉ việc | ET (+ MD drawer for line edit) | 1.1 | Verified | No | `hrm-module` HRM-05, HRM-09, HRM-12 · 2026-12-25 | Audit = one row per changed field |
| Export, delete / restore, chuyển chính thức, điều chuyển ca, tạo HĐ (3 bước), phụ lục, QĐ lương, chi tiết HĐ, Demo Controls | MD | 1.0-draft | Verified | No | `hrm-module` HRM-06, HRM-08…10, HRM-13, HRM-16 · 2026-12-25 | MD itself still Pending Review |
| Danh sách nhân sự (tab Danh sách; not on Nhân viên đã xóa) | LOP (List Overview Panel: 6 cards, donut by Giới tính / Phòng ban / Loại nhân sự / Trạng thái làm việc) | 1.0-draft | Verified | No | `list-overview` 15/15 PASS · `hrm-module` 16/16 PASS · 2026-12-25 | Statistics scope = `SEVAGO_HRM_DATA.list()` (role scope, deleted excluded); filters in the table filter state |
| Lịch sử hồ sơ (before / after per event) | HX | 1.0-draft | Pending Review | No | — | Not used until HX is accepted |
| Nhân viên / Người kế nhiệm / Người nhận bàn giao fields | SD (People Picker) | 1.1-draft | Pending Review | No | — | Form Fields `person` (single) fed by `SEVAGO_HRM_DATA.employees()` now; People Picker decision with PD |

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

### Dialog & Drawer consumers (audit 2026-12-24, Master Dialog & Drawer v1.0-draft)

Inventory only. Nothing below was migrated; *Pending Review* = possible fit, needs Product Design acceptance of the
Demo and a per-page check first. Shared fixes reach every row automatically (Form Fields label FIX).

| Page / consumer | Component today | Variant | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| All Form Fields inside any `<dialog>` (Record dialogs, Embedded Drawer / Import, Selection, Camera) | FF | — | Applied | No | `master-dialog-drawer` MDD-05 · regression 2026-12-24 | FIX inherited: label + required mark on one line |
| Chấm công · Lịch công chuẩn, Cấu hình, Vận hành — confirmations (ngừng / kích hoạt, xóa, áp dụng, khóa / mở khóa, chốt công, công bố…) | RD (+ FF reason via `init`) | D-01 | Pending Review | Config | — | Business confirmations already have context labels; adopt D-01 summary / reason only per page |
| Chấm công / Kế hoạch sản xuất · “Thay đổi chưa lưu” on Record pages | RD (“Hủy” + Danger “Bỏ thay đổi”) | D-06 | Pending Review | Yes | — | Differs from the standard (“Bỏ thay đổi” / Primary “Tiếp tục chỉnh sửa”) |
| Kế hoạch sản xuất · 19 confirmations, `tableDialog` related tables | RD, ET | D-01 / D-05 | Pending Review | Yes | — | One generic label “Xác nhận” (chuyển về Nháp); table dialogs show “Hủy” + “Đóng” |
| Phân quyền · confirmations, Lịch sử bộ quyền dialog | RD, ET, SD | D-01 / D-05 / D-04 | Pending Review | Config | — | Lịch sử: read-only dialog with “Hủy” + “Đóng”; Export kept |
| Danh sách Bag, Cân hộ chờ xác nhận, Từ chối IN, Trả hàng · record detail | GD | D-03 | Pending Review | Yes | — | In-iframe grid dialog; Detail variant would move it to the top document |
| Giám sát xưởng / v1.5 · Bag modal | Modal Portal (own markup) | D-03 | Pending Review | Yes | — | Custom content; keep until Factory Monitor review |
| Embedded Table · Drawer Entry / Continuous Entry | ET drawer (Modal Portal) | DR-03 | Verified | No | `embedded-table` · `master-dialog-drawer` MDD-12 · 2026-12-24 | Reused as is; dismiss = close → ask → reopen (differs from the inline guard, decision for Product Design) |
| Common Selection Dialog consumers | SD | D-04 | Verified | No | `selection-dialog` · `master-dialog-drawer` MDD-09, MDD-18 · 2026-12-24 | Unchanged; own guard labels kept |
| Global Image / Barcode preview, Attachments preview, Camera | Modal Portal | — | Not Applicable | No | `global-image-preview`, `fixed-image-modal` · 2026-12-24 | Media viewers keep their fixed modal standard |
| Master Table playground · `showDialog` demos | GD | D-03 | Not Applicable | No | — | Engine playground of the legacy dialog |
| App Launcher drawer | Shell | — | Not Applicable | No | — | Excluded by the standard |

### Hierarchy & Expandable Table consumers (audit 2026-12-24, v1.0-draft)

Inventory only; nothing below was migrated. Existing tables are unchanged (the engine options are opt-in). A row
moves on only after Product Design accepts the Demo and BA confirms the data relation for that page.

| Page / consumer | Component today | Variant | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Kế hoạch sản xuất · Danh sách MPS → Planned Order của MPS | ADT list + MR related section “Planned Order liên quan” (ET) | 02 / 03 | Pending Review | Config | `planning` (unchanged page) | BA: confirm the relation shown inline and whether the level-3 source orders exist in the official rules (the Demo level 3 is mock) |
| Kế hoạch sản xuất · Danh sách MO → MO tách | ADT + MR related “MO tách” (ET) | 01 / 02 | Pending Review | Config | — | Inline Hierarchy (same columns) vs Expandable (own schema): Product Design decision |
| Kế hoạch sản xuất · Kế hoạch Wax (Planned Order Wax → Wax Order) | ADT (two pages) | 02 | Pending Review | Yes | — | Today two separate pages; merging is a page redesign, not a configuration |
| Kế hoạch sản xuất · Quản lý BOM (tham chiếu QLSP) | placeholder page | 01 | Pending Review | Yes | — | Multi-level BOM fits Inline Hierarchy; the page is a reference to Quản lý sản phẩm, no BOM data model in the prototype |
| Kế hoạch sản xuất · Lệnh cấp vàng (MF Temp → Casting Order) | ADT (two pages) | 02 | Pending Review | Yes | — | Same as Wax |
| Thực thi sản xuất · Danh sách Bag, Cân hộ / Từ chối IN / Trả hàng | ADT | — | Pending Review | — | — | No parent / child data today; review when Bag → sub-bag / operation history is specified |
| Kho thành phẩm | — | 05 | Not Applicable | No | — | 2026-12-24: no such module in `src/modules`; Grouped Rows (Kho → Loại → Vật tư) is the expected pattern when it is built |
| Quản lý sản phẩm / BOM | — | 01 | Not Applicable | No | — | No such module yet (BOM page above is a planning reference) |
| Nhân sự · Cơ cấu tổ chức | — (departments exist only as `SEVAGO_PERMISSION_DATA` tree in the Selection Dialog) | 01 | Pending Review | Yes | — | No organization page today; Inline Hierarchy fits a future HRM page |
| Chấm công · Bảng công / Danh sách theo phòng ban | ADT | 05 | Pending Review | Config | — | Grouping already available through the toolbar; a default grouping is a page decision |
| Phân quyền · Thiết lập bộ quyền (nhóm chức năng → quyền) | MR permission matrix | 01 | Pending Review | Yes | — | Matrix has its own layout; confirm whether a tree table replaces it |

### List Overview Panel consumers (audit 2026-12-25, v1.0-draft)

Only Nhân sự › Danh sách nhân sự uses the panel (`HRM_PAGE_CONFIG['hr-profiles'].listOverview.enabled = true`). The panel is
**Disabled by default** and enabled only through each page's Page Configuration after Product Design confirmation.
Candidates below are **Pending Review** (proposals only) — no activation without a per-page check and Product Design
acceptance (`LOP` = List Overview Panel).

| Page | Component | Revision | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- | --- |
| Nhân sự · Quản lý hợp đồng | LOP | 1.0-draft | Pending Review | Config | — | Insight secondary tabs already carry the counts; decide tabs vs panel |
| Nhân sự · Quản trị nghỉ việc | LOP | 1.0-draft | Pending Review | Config | — | Status / type distribution |
| Hệ thống · Phân quyền (Người dùng, Bộ quyền) | LOP | 1.0-draft | Pending Review | Config | — | Account status / role distribution |
| Chấm công · Quản lý nhân sự phụ trách, Dữ liệu chấm công, đơn từ | LOP | 1.0-draft | Pending Review | Config | — | Needs period semantics from BA before counts |
| Kế hoạch sản xuất · danh sách kế hoạch | LOP | 1.0-draft | Pending Review | Config | — | Status distribution |
| Thực thi sản xuất | LOP | — | Not Applicable | No | — | Has the Shared Dashboard (Control Center) |
| Embedded Tables, dialogs, Component demos other than List Overview Demo | LOP | — | Not Applicable | No | — | Panel is for page-level Master Tables only |

### Filter First Column Menu consumers (2026-12-26, released 2026-W53)

Shared default of `SEVAGO_GRID`: pages inherit the menu without module code. The menu has no Move / Group entry; those functions
stay in header drag & drop, Quản lý cột and the Toolbar. UI accepted and released 2026-12-28 (Handoff 2026-W53).

Impact analysis 2026-12-26 (whole `src/` + runtime module registry: 27 modules, 71 pages): one table factory
(`SEVAGO_UI.createTable` → `SEVAGO_GRID_HOST` → `SEVAGO_GRID`); wrappers `SEVAGO_EMBEDDED_TABLE`, `SEVAGO_HIERARCHY_TABLE` and
`SEVAGO_MASTER_DIALOG` call it; no page owns a column menu, copies the engine or opts out. Nothing is *Migration Required*.
Launcher entries without a built module (recruitment, payroll, sales, warehouse…) have no page to synchronize.

**CM-G** = `tests/column-menu-global-regression.cjs`, 42 pages PASS / 0 FAIL · 2026-12-26: menu of every column on every tab and first
record page; Filter, Sort, Group, Pin, Resize, Hide, Reorder, Saved View; 1024×600 and 390×800. Feature suite
`filter-first-column-menu` 16 / 16 (10.000 values).

| Page | Component | Status | Migration Required | Regression Test | Exception / note |
| --- | --- | --- | --- | --- | --- |
| Hệ thống · Tạo bộ quyền (`role-create`) | ET | Not Applicable | No | CM-G · 2 tables with the menu off | Own Embedded Table configuration kept |
| Hệ thống · Quản lý bộ quyền (`roles`) | ADT | Verified | No | CM-G · 1 views, 8 menus | Embedded Tables on the record page keep their menu off |
| Hệ thống · Chức danh (`titles`) | ADT | Verified | No | CM-G · 1 views, 7 menus | Embedded Tables on the record page keep their menu off |
| Hệ thống · Người dùng (`users`) | ADT | Verified | No | CM-G · 1 views, 8 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Quản lý BOM (`bom`) | ADT | Verified | No | CM-G · 1 views, 9 menus | — |
| Kế hoạch sản xuất · Casting Order (`casting-orders`) | ADT | Verified | No | CM-G · 1 views, 12 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Cấu hình quy tắc phân rã (`decomposition`) | ADT | Verified | No | CM-G · 1 views, 6 menus | record form does not open, existing defect (see exceptions) |
| Kế hoạch sản xuất · Danh sách đơn hàng (`demand`) | ADT | Verified | No | CM-G · 6 views, 108 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Cấu hình công thức (`formulas`) | ADT | Verified | No | CM-G · 1 views, 4 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Danh sách Manufacturing Order (`manufacturing-orders`) | ADT | Verified | No | CM-G · 8 views, 169 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · MF Temp (Pre-HTJ Order) (`mf-temp`) | ADT | Verified | No | CM-G · 1 views, 15 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Tạo MPS (`mps`) | ADT | Verified | No | CM-G · 1 views, 16 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Cấu hình Order type (`order-types`) | ADT | Verified | No | CM-G · 1 views, 4 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Danh sách Planned Order (`planned-orders`) | ADT | Verified | No | CM-G · 1 views, 23 menus | record form does not open, existing defect (see exceptions) |
| Kế hoạch sản xuất · Planning Space (`planning-space`) | ADT | Verified | No | CM-G · 4 views, 60 menus | — |
| Kế hoạch sản xuất · Chỉnh % dự phòng (preview) (`reserve`) | ADT | Verified | No | CM-G · 2 views, 15 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Quản lý Routing (`routing`) | ADT | Verified | No | CM-G · 1 views, 8 menus | — |
| Kế hoạch sản xuất · Cấu hình biến (`variables`) | ADT | Verified | No | CM-G · 1 views, 4 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Wax Order (`wax-orders`) | ADT | Verified | No | CM-G · 2 views, 19 menus | Embedded Tables on the record page keep their menu off |
| Kế hoạch sản xuất · Planned Order Wax (`wax-po`) | ADT | Verified | No | CM-G · 1 views, 16 menus | — |
| Kế hoạch sản xuất · Quy tắc Lập KH Wax & Đúc (`wax-settings`) | ADT | Verified | No | CM-G · 1 views, 4 menus | — |
| Kế hoạch sản xuất · Wax Planning Space (`wax-space`) | ADT | Verified | No | CM-G · 6 views, 60 menus | functions run on tab Công đoạn trong Line |
| Kế hoạch sản xuất · `label-layout`, `machines`, `reports`, `waste` | — | Not Applicable | No | CM-G · opened, no Master Table | Placeholder, layout, form or demo page |
| Chấm công · Dữ liệu chấm công (`attendance-data`) | ADT | Verified | No | CM-G · 7 views, 108 menus | functions run on tab Dữ liệu máy chấm công |
| Chấm công · Chuyên cần (`diligence`) | ADT | Verified | No | CM-G · 1 views, 6 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Ngày lễ & Làm bù (`holidays`) | ADT | Verified | No | CM-G · 2 views, 15 menus | — |
| Chấm công · Quản lý nhân sự phụ trách (`managers`) | ADT | Verified | No | CM-G · 1 views, 11 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Thai sản, con nhỏ (`maternity`) | ADT | Verified | No | CM-G · 1 views, 10 menus | filter: n/a: fewer than 2 values in every column |
| Chấm công · Chính sách tính công (`policies`) | ADT | Verified | No | CM-G · 2 views, 16 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Phân ca, điều chỉnh ca, OT (`rostering`) | ADT | Verified | No | CM-G · 3 views, 33 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Loại ca (`shift-types`) | ADT | Verified | No | CM-G · 1 views, 10 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Ca làm việc (`shifts`) | ADT | Verified | No | CM-G · 1 views, 13 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Lịch công chuẩn (`standard-calendar`) | ADT | Verified | No | CM-G · 1 views, 11 menus | Embedded Tables on the record page keep their menu off |
| Chấm công · Bảng công, tổng hợp chấm công (`timesheets`) | ADT | Verified | No | CM-G · 2 views, 39 menus | functions run on tab Kỳ tính lương |
| Chấm công · `home` | — | Not Applicable | No | CM-G · opened, no Master Table | Placeholder, layout, form or demo page |
| Nhân sự · Quản lý hợp đồng (`hr-contracts`) | ADT | Verified | No | CM-G · 4 views, 39 menus | — |
| Nhân sự · Quản trị nghỉ việc (`hr-offboarding`) | ADT | Verified | No | CM-G · 1 views, 10 menus | Embedded Tables on the record page keep their menu off |
| Nhân sự · Danh sách nhân sự (`hr-profiles`) | ADT | Verified | No | CM-G · 2 views, 19 menus | Embedded Tables on the record page keep their menu off |
| Thực thi sản xuất · Danh sách Cân Bag (`bag-weighing`) | ADT | Verified | No | CM-G · 2 views, 18 menus | — |
| Thực thi sản xuất · Danh sách bag (`bags`) | ADT | Verified | No | CM-G · 12 views, 672 menus | pin: ok (whole group, needs 1920px) |
| Thực thi sản xuất · Quản lý từ chối In (`print-rejections`) | ADT | Verified | No | CM-G · 3 views, 54 menus | — |
| Thực thi sản xuất · Quản lý đổi trả (`returns`) | ADT | Verified | No | CM-G · 9 views, 162 menus | — |
| Thực thi sản xuất · `configuration`, `factory-layout`, `factory-layout-2`, `home`, `machine-status`, `mc-owners`, `mc-weighing`, `out-qc-kcs`, `reasons`, `reports`, `scales`, `solder-requests`, `stone-book`, `temporary-transfer`, `worker-teams`, `workers` | — | Not Applicable | No | CM-G · opened, no Master Table | Placeholder, layout, form or demo page |
| Component · Embedded Table Demo (`embedded-table-demo`) | ET | Not Applicable | No | CM-G · 36 tables with the menu off, 5 with a compliant menu | Own Embedded Table configuration kept |
| Component · List Overview Demo (`list-overview-demo`) | ADT | Verified | No | CM-G · 11 views, 88 menus | — |
| Component · Master Record Demo (`master-record-demo`) | ADT | Verified | No | CM-G · 6 views, 32 menus | — |
| Component · Master Table Demo (`master-table-demo`) | ADT | Verified | No | CM-G · 14 views, 180 menus | — |
| Component · `dialog-drawer-demo`, `form-fields-demo`, `numeric-demo`, `selection-dialog-demo`, `shortcuts-demo` | — | Not Applicable | No | CM-G · opened, no Master Table | Placeholder, layout, form or demo page |
| Component · Hierarchy & Expandable Rows (all scenarios) | HX | Verified | No | CM-G, functions on every multi-level scenario | Child tables keep their Embedded configuration |
| Thực thi sản xuất · Layout Nhà máy, Layout Nhà máy 2: resource panel | own small table, no column menu | Pending Review | Yes | — | Not an old Column Menu. Moving it to the Master Table changes the page layout: Product Design decision |
| Thực thi sản xuất · Trang chủ: Dashboard workshop table | Dashboard | Not Applicable | No | — | Part of the Shared Dashboard |
| Master Record · editable lines | `SEVAGO_EDITABLE_LINES` | Not Applicable | No | — | Data entry lines, no column configuration |

Exceptions found, not caused by this change (identical on HEAD `96dc0ba`): `planning/planned-orders` and `planning/decomposition` raise
“Missing Field Type: quantity” when a record is opened from the list; on a phone width with the navigation open, pinned columns
and row actions can cover every other column.

## Change log of this matrix

| Date | Change | Class | Rows |
| --- | --- | --- | --- |
| 2026-12-23 | Baseline created with the Component Lifecycle standard | — | all |
| 2026-12-23 | Phân quyền module completed (lists, Chi tiết / Chỉnh sửa, Thiết lập bộ quyền) | MIGRATION (placeholder → shared ADT / MR / ET / SD) | Hệ thống · Phân quyền |
| 2026-12-24 | Related / dialog tables → Shared Embedded Table (Chấm công `relatedTable` ×2 controllers, Kế hoạch sản xuất `relatedTable` + `tableDialog`, Phân quyền Lịch sử) | MIGRATION | Chấm công, Kế hoạch sản xuất, Phân quyền |
| 2026-12-24 | People Picker in Chấm công (Tạo hàng loạt, Điều chuyển ca, Thêm nhân viên phụ trách, Nhân sự ngoại lệ) | MIGRATION | Chấm công |
| 2026-12-24 | Master Record field `selection` → Form Field Trigger | ENHANCEMENT (additive) | Master Record register |
| 2026-12-24 | Regression on the final build: see *Evidence 2026-12-24* | — | — |
| 2026-12-24 | Master Dialog & Drawer v1.0-draft + Demo; Dialog & Drawer consumer inventory; Form Fields label FIX in dialogs | NEW · FIX | register, Component, Dialog & Drawer consumers |
| 2026-12-24 | Hierarchy & Expandable Table v1.0-draft (engine `hierarchy` / `expandable`, `SEVAGO_HIERARCHY_TABLE`) + Master Table Demo tab; consumer inventory (Pending Review / Not Applicable only) | ENHANCEMENT · NEW | register, Component, Hierarchy & Expandable Table consumers |
| 2026-12-25 | HRM · Nhân sự module (new, shared components; Sidebar icon mappings additive). Regression 18 suites new build = HEAD baseline (pre-existing failures only) | NEW | HRM · Nhân sự |
| 2026-12-25 | List Overview Panel v1.0-draft (`SEVAGO_LIST_OVERVIEW`, engine `onFiltersChange`) + Component › List Overview Demo; applied to Nhân sự › Danh sách nhân sự; consumer audit (Pending Review only) | NEW · ENHANCEMENT | register, HRM · Nhân sự, List Overview Panel consumers |
| 2026-12-25 | Handoff Weekly Release 2026-W52: Acceptance of every register row of the Pending Handoff Changelog → Released (Product Design Lead release request). Component revisions and page statuses unchanged | — (release) | register |
| 2026-12-25 | List Overview Panel Chart Tooltip FIX (Shared Tooltip surface, own width / placement); consumers inherit: List Overview Demo, Nhân sự › Danh sách nhân sự — `list-overview` 20/20, `hrm-module` 16/16 | FIX | List Overview Panel |
| 2026-12-25 | List Overview Panel Active Filter chip removed; consumers inherit (List Overview Demo, Nhân sự › Danh sách nhân sự) — `list-overview` 21/21, `hrm-module` 16/16 | FIX | List Overview Panel |
| 2026-12-28 | Handoff Weekly Release 2026-W53.1: Master Record Detail Layout, People Components, Master Record History accepted by Product Design → Released (N-01…N-03; K-01, K-02, D-09, G-02, F-01 extended). Regression on the release commit `4d9a505` = W53 baseline (pre-existing failures only). No module migrated | — (release) | register |
| 2026-12-26 | Filter First Column Menu 1.0-draft (engine option `columnMenu.filterFirst`), enabled in Master Table Demo only; consumer list Pending Review | ENHANCEMENT | register, Filter First Column Menu consumers |
| 2026-12-26 | Column Menu optimized: Move left / right and group entries removed; Filter First becomes the shared default, all pages inherit | ENHANCEMENT | register, Filter First Column Menu consumers |
| 2026-12-26 | Global synchronization of the Column Menu: per-page rows from the runtime registry (42 pages Verified); FIX menu of a column before a pinned column | FIX | Filter First Column Menu consumers |
| 2026-12-28 | Filter First Column Menu accepted → 1.0, Released (Handoff 2026-W53: C-16, C-18, QRY-05, C-02); List Overview chip FIX Released (M-01). Fresh regression: see *Evidence 2026-12-28* | RELEASE | register, Filter First Column Menu consumers |
| 2026-12-28 | Master Record Business Demos: Detail of Worker Team / Bag / Sản phẩm / Nhân viên / Phiếu nhập / BOM on Shared Record Layout (patterns 01 / 04 / 02 / 02 / 03 / 01 + ET), new Đề xuất mua hàng (05), Điều chuyển nhân sự (06), Danh sách xét duyệt (07); guide 11.10; Record Layout header 56px / gap 8px / back shortcut. Regression: see *Evidence 2026-12-28 · Master Record Business Demos* | MIGRATION (demo pages) · ENHANCEMENT (RL, additive) | register, Component |
| 2026-12-28 | Shared Record Layout + People Components registered (Draft); Master Record Demo › Detail Layout added. Candidate consumers after acceptance (one page at a time, none migrated): HRM Nhân sự (hồ sơ), Thực thi sản xuất (Bag detail), Mua hàng (đề nghị), Đề xuất / phê duyệt, Kế hoạch sản xuất (MO), Hệ thống · Phân quyền (bộ quyền), HRM Chấm công (đơn từ) | NEW | Component register; Component · Master Record Demo |
| 2026-12-29 | Shared Record Layout: Record Header 48px (padding 8px 0, centred, Back / Action 32px) and Record Section padding 12px (gap 8px) from the shared CSS; consumers inherit (7 Detail Layout patterns, Record History, 9 Business Demo pages); page override of the Create / Edit header removed — `master-record-layout` 30/30, `master-record-business-demos` 19/19, `master-record-history` 22/22, `master-record-update391` 23, `keyboard-shortcuts` 12/12, `record-tab-indicator` 3/3 | ENHANCEMENT · Pending Product Design Review | Shared Record Layout, Master Record Demo |
| 2026-12-29 | Master Record UI Standard: root tokens in `shared-record.css`; Record Layout reads them; `SEVAGO_RECORD.create({spacing:'record'})` opt-in, enabled once in the Master Record Demo controller (Create / Edit of 6 tabs: section 16 → 12px, gap 12 → 8px). Consumers without the option unchanged (HRM, Phân quyền, Kế hoạch, Chấm công, Embedded Table Demo) — candidates, Pending Review | ENHANCEMENT (opt-in) · Pending Product Design Review | Shared Record, Shared Record Layout, Master Record Demo |
| 2026-12-29 | Approval Detail Single Page + Approval Participants Panel: Approval configs drop tabs, `workflow` / `participants` / opinions / dates / priority from the Context Panel; new section `approvers` (SEVAGO_RECORD_LAYOUT) on NEW Approval Participant Item (SEVAGO_PEOPLE). Applied: 05 Approval, 07 Split detail, UI States (Approval), Record History demo 04, 06 Comparison, Business Demo Đề xuất mua hàng / Điều chuyển nhân sự / Danh sách xét duyệt. Other consumers: Context Panel 320px everywhere (280px step removed); `workflow` `+N người` button (Approval Workflow tab, Drawer). No business module uses Record Layout yet | ENHANCEMENT + NEW · Pending Product Design Review | Shared Record Layout, Shared People, Shared Icon, Master Record Demo |
| 2026-12-29 | Master Record Demo / Danh sách xét duyệt: Proposal List on Shared Advanced Data Table (`SEVAGO_UI.createTable`, `rowActions open`) → Quick Approval Workspace (`SEVAGO_RECORD_LAYOUT.split` with opt-in `back`, `contextInline:880`). Other `split()` consumer (Detail Layout 07 Split View demo) gets `contextInline` 880 by default (panel inline when ≥ 880px); `create()` default unchanged | FIX + ENHANCEMENT (opt-in) · Pending Product Design Review | Shared Record Layout, Shared Advanced Data Table (reuse), Master Record Demo |

### Evidence 2026-12-28 · Master Record Business Demos (Draft · Pending Product Design Review)

Fresh runs on the working build (`http://127.0.0.1:5173`, Chrome headless); baseline = unchanged `66a22c3` (worktree, port 5174):
`master-record-business-demos` 19/19 (MRB-01…MRB-14: tabs, 6 Detail patterns + metrics 56 / 16 / 8 / 32 / 36, pattern regions,
Edit → Save → Detail + Record History event, locked / ended, Duplicate / Delete, Approval, Reject reason + notice + list, viewer
role, Comparison, Split View + action + Full view, Reset, guide 11.10, Playground 13 views, 1024 / 1366, 0 page errors) ·
`master-record-update391` 23/23 · `master-record-layout` 28/28 · `master-record-history` 22/22 · `keyboard-shortcuts` 12/12 ·
`record-tab-indicator` 3/3 · `embedded-table` 36/36 · `master-dialog-drawer` 18/18 · `selection-dialog` 20/20 ·
`form-fields-demo` 15 · `hrm-module` 16/16 · `person-cell` 14 · `master-table-playground` 9. Same as baseline (pre-existing):
`master-record-update39` (first case). Tests updated for the intended change: `master-record-update391` (view helpers →
Record Layout Detail, tab list, form header 56), `master-record-layout` (tab list, 26 guide links, 11.10 code blocks counted
separately), `keyboard-shortcuts` (Detail mode), `record-tab-indicator` RT-02 (BOM Detail has no tabs now → Sản phẩm).
Component Handoff build: the business tabs run with fixtures only, 0 errors. Not run: `component-handoff-scope`,
`w53-1-release-handoff` (publish tools; need a Handoff baseline, no release requested).

### Evidence 2026-12-28 · Master Record History (v1.0-draft)

Fresh run on a local build: `master-record-history` 22/22 PASS (Trigger, Drawer, tabs, timeline, diff, Detail Dialog stacked,
Table Change Log, search, filters, system/approval events, live approval, record isolation, 120 events + wheel scroll, UI
states, configuration, guide, 4 viewports, typography). Regression results are listed in the CHANGELOG entry of the same date.
Candidate consumers after acceptance (one page at a time, none migrated): HRM Nhân sự (hồ sơ), Mua hàng (đề nghị), Thực thi
sản xuất (Bag), Đề xuất, Kế hoạch sản xuất (MO), Hệ thống · Phân quyền.

### Evidence 2026-12-28 · Master Record Detail Layout (Shared Record Layout + People Components v1.0-draft)

Fresh runs on the dev build (`http://127.0.0.1:5173`), baseline = unchanged `d90b8d5` on 5174:
`master-record-layout` 24/24 (MRL-01…MRL-21 incl. 4 viewports) · `master-record-update391` 23 PASS (tab-label assertion now
includes *Detail Layout*) · `record-tab-indicator` 3/3 · `form-fields-demo` 15 PASS · `embedded-table` 36/36 ·
`selection-dialog` 20/20 · `master-dialog-drawer` 18/0 · `list-overview` 21/21 · `hrm-module` 16/16 · `keyboard-shortcuts`
12/12 · `master-table-playground` 9 PASS · `person-cell` 14 PASS. Same as baseline (pre-existing): `master-record-update39`
(first case, sidebar list), `shared-cell-renderer-hotfix` (Factory resources case), `page-header-padding-hotfix` (30 ≠ 32).
Component Handoff build: Detail Layout runs with fixtures only, no business module global, 0 errors.

### Evidence 2026-12-28

Fresh runs, macOS Chrome headless, build of `04fe576` (rebuilt, identical output); baseline = `96dc0ba` served from a separate worktree.
`filter-first-column-menu` 16/16 · `column-menu-global-regression` 42 PASS / 0 FAIL, 2 embedded only, 26 no table, opt-out none
(known non-menu errors: planning `Missing Field Type: quantity`) · new = baseline (PASS/FAIL): advanced-filter-ui 10/0,
master-table-cell-types-update35 9/0, master-table-v12 15/0, person-cell 14/0, shared-column-filter-update17 12/0,
shared-column-structure-update28 21/0, shared-date-filter-update34 12/0, shared-number-format-update30 14/0,
shared-tag-ellipsis-update18 7/0, master-table-playground 9/0, column-selection 15/0, conditional-formatting 10/0, embedded-table 36/0,
hrm-module 16/0, list-overview 21/0, summary-row 12/0, multi-value-search 8/0, hierarchy-expandable-table 15/0, planning 38/0,
permission-module 11/0; pre-existing failures, identical lines in the baseline: shared-column-management-update27 16/1,
shared-table-export-update16 6/3, attendance-operations 39/3, module-business-regression 1/5, grid-acceptance 1/24.
Not run: `shared-priority-update36` (needs its own earlier baseline file, hangs without it). Handoff: `w53-release-handoff` 24/24,
`component-handoff-scope` 8/8, `w52-release-handoff` 32/32.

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

### Evidence 2026-12-24 · Master Dialog & Drawer v1.0-draft

Fresh runs, macOS Chrome headless, local build of the working tree; baseline = unchanged commit `3880127` served
separately (same suites, same machine).

| Suite | After change | Baseline `3880127` | Note |
| --- | --- | --- | --- |
| `master-dialog-drawer` (new) | 18 / 18 PASS | — | MDD-17 covers 8 viewports |
| `master-record-update391` | 23 / 0 | 23 / 0 | — |
| `form-fields-demo` | 15 / 0 | 15 / 0 | Menu assertion updated for the new Sidebar item |
| `embedded-table` | 36 / 0 | 36 / 0 | — |
| `selection-dialog` | 20 / 0 | 20 / 0 | — |
| `keyboard-shortcuts` | 12 / 0 | 12 / 0 | — |
| `permission-module` | 11 / 0 | 11 / 0 | — |
| `permission-role-create` | 11 / 0 | 11 / 0 | — |
| `record-tab-indicator` | 3 / 0 | 3 / 0 | — |
| `global-image-preview` | 6 / 0 | 6 / 0 | — |
| `fixed-image-modal` | 4 / 0 | 4 / 0 | — |
| `attendance-operations` | 41 / 1 | 41 / 1 | TMK-21 pre-existing |
| `attendance-standard-calendar` | 25 / 0 | 25 / 0 | — |
| `attendance-configuration` | 33 / 0 | 33 / 0 | — |
| Other suites (planning, bags, factory, master table playground…) | NOT RUN | — | Not affected by this change |

### Evidence 2026-12-24 · Hierarchy & Expandable Table v1.0-draft

Fresh runs, Chrome headless (macOS), local build of the working tree (`index.html` 7,129,190 chars). Baseline = the
same working tree without this change (files from `backups/checkpoint-hierarchy-table-20261224/`, built 7,072,214
chars) served separately. “=” = same result as baseline. `grid-*` suites run with `?legacy=1` (root ERP bootstrap).

| Suite | Result | Baseline | Note |
| --- | --- | --- | --- |
| `hierarchy-expandable-table` (new) | 15 PASS / 0 FAIL | — | HX-01…HX-15, px by computed style at 1920×1080, 1440×900, 1280×800, 1024×600, sidebar 220 / 56 |
| `master-table-playground` | 9 PASS / 0 FAIL | 9 / 0 | Test updated: six primary tabs (was 5 → 1 FAIL before the update) |
| `summary-row` | 12 PASS / 0 FAIL | 12 / 0 | Same tab-count update (11 / 1 before it) |
| `embedded-table` | 36 / 0 | = | run twice (before / after the final fast-path tweak) |
| `master-dialog-drawer`, `selection-dialog`, `master-record-update391`, `keyboard-shortcuts`, `form-fields-demo` | 18 / 0 · 20 / 0 · 23 / 0 · 12 / 0 · 15 / 0 | = | build before the final `writeBody` condition tweak (condition only) |
| `shared-row-actions-update15`, `multi-value-search`, `smart-cell-preview`, `shared-column-structure-update28`, `master-table-cell-types-update35`, `row-action-status-standard` | 11 / 0 · 8 / 0 · 11 / 0 · 21 / 0 · 9 / 0 · 8 / 0 | = | — |
| `shared-search-update21` | 13 / 1 | = | “Search UI 320 × 32px…” fails on baseline too (pre-existing) |
| `shared-column-management-update27` | 16 / 1 | = | “Real Master Table Demo: 280px panel…” pre-existing |
| `planning`, `permission-module` | 38 / 0 · 11 / 0 | = | business modules untouched |
| `bags-page` | 15 / 1 | = | “Legacy table data/query…” timeout, pre-existing |
| `module-business-regression`, `master-layout-api` | 1 / 5 · 3 / 6 | = | pre-existing (outdated expectations) |
| `adaptive-width` | aborts at its first assertion | = | pre-existing |
| `grid-final`, `grid-acceptance`, `grid-row-numbers`, `grid-edge-cases` (`?legacy=1`) | 2 / 5 · 9 / 16 · 6 / 0 · 2 / 10 | = | legacy suites, pre-existing failures |

NOT RUN: attendance-*, bag-* (except `bags-page`), factory-*, performance-*, handoff and other suites (not touched by
this change).

