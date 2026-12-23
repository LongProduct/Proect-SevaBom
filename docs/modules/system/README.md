# Hệ thống (module key `system`) · Phân quyền

Status: **Draft / Pending Review** (2026-12-23, MODULE_ONLY continuation). Replaces the launcher placeholder `system`
with the same name (Hệ thống), description, group, icon and color; the launcher is unchanged. Handoff not updated.

Business source: `SEVAGO_Module_Phan_Quyen_Redesign.md` (AS-IS inventory, staging, 23/12/2026) and
`SEVAGO_Phan_Quyen_Redesign_Implementation.md` (kept outside the repository; not available in the 2026-12-23
continuation session — requirements of that session come from the task prompt, rules not in it are UNVERIFIED).

| Sidebar (AS-IS IA) | Route | Status |
| --- | --- | --- |
| Người dùng | `#/apps/system/users` (staging `/system/users`) | **Implemented** — list + Chi tiết / Thiết lập bộ quyền |
| Chức danh | `#/apps/system/titles` (staging `/system/titles`) | **Implemented** — list + Chi tiết / Thiết lập quyền |
| Phân quyền › Quản lý bộ quyền | `#/apps/system/roles` (staging `/system/permission/management-role`) | **Implemented** — list, Chi tiết, Chỉnh sửa, Lịch sử, Xóa |
| (hidden) Tạo bộ quyền | `#/apps/system/role-create` | **Redesigned** — [Page Specification](permission/role-create/PAGE_SPECIFICATION.md) |

No route was added: Chi tiết / Chỉnh sửa / Thiết lập open inside their list page (list hidden, record shown; the
list keeps its table state), like the Kế hoạch sản xuất pages.

## Quản lý bộ quyền

Shared Data Page + Shared Advanced Data Table (`SEVAGO_UI.createTable`, storage `sevago-system-roles-v1`).

- Page Header: title, **Demo Controls**, **Tạo bộ quyền (F2)** (hidden without the demo permission `create`).
- Columns: STT / Checkbox (engine) · Mã bộ quyền (pinned) · Tên bộ quyền · Mô tả · Ứng dụng (Multi-tag +N) ·
  Số Action (Numeric) · Trạng thái (Status tag) · Ngày tạo (DateTime) · Người tạo (Person Cell) · Thao tác.
  Hidden by default (Column Settings): Số người dùng, Số chức danh, Cập nhật lần cuối.
- Search (placeholder “Tìm mã hoặc tên bộ quyền...”; engine search, field choice in its settings). Quick filter
  Trạng thái; Ứng dụng / Người tạo / any column through the shared Bộ lọc (column filters). Sort, group, pagination,
  Saved Views, export: shared engine.
- Row actions: Xem chi tiết · Chỉnh sửa / thiết lập · Lịch sử · Xóa (each hidden without its demo permission).
- Counts are computed from the links: Ứng dụng = applications of the role's actions that exist in the current
  catalog; Số Action = those actions.

### Chi tiết / Chỉnh sửa

The 2-tab page of Tạo bộ quyền (`SEVAGO_PERMISSION_ROLE_CREATE.create({mode:'view'|'edit', recordId})`) — same schema,
slots, Permission Builder, Embedded Tables and Selection Dialog:

- **Chi tiết** (Read-only Mode): title `Mã · Tên`; no footer; fields as text; builder checkboxes and Data Scope
  disabled, “Chỉ quyền đã chọn” on by default, first application with actions selected; Embedded Tables read-only
  (no add / remove). Header actions: Lịch sử, Xóa, **Chỉnh sửa (F4)**.
- **Chỉnh sửa**: loads the selected role; **Mã bộ quyền read-only**; one draft across both tabs; validation of
  the whole form; Lưu (F8) → back to Chi tiết; Hủy (Esc) → Chi tiết (or the list when opened from the list).
- Lịch sử: shared record dialog with a Shared Table (Thời gian, Người thực hiện, Thao tác, Chi tiết), newest first.
  Every create / update / assignment change / delete of the Mock store is logged with the demo actor.

## Người dùng / Chức danh

Same list composition (`sevago-system-users-v1`, `sevago-system-titles-v1`), Trạng thái quick filter.

| Page | Columns | Row actions |
| --- | --- | --- |
| Người dùng | MSNV, Họ và tên, Phòng ban, (Khối), Chức danh, Tình trạng nhân sự, Trạng thái tài khoản, Bộ quyền được gán (Multi-tag), Số bộ quyền, (Bộ quyền theo chức danh) | Xem chi tiết · Thiết lập bộ quyền |
| Chức danh | Mã chức danh, Tên chức danh, Phòng ban, (Khối), Chức vụ, Trạng thái, Số bộ quyền được giao, Số người dùng, (Bộ quyền được giao) | Xem chi tiết · Thiết lập quyền |

(…) = hidden by default. **Thiết lập bộ quyền / quyền** is a Master Record (view → edit F4 → Lưu F8):

- Section 1 Thông tin người dùng / chức danh (read-only).
- Section 2 Bộ quyền gán trực tiếp / được giao: Embedded Table (Mã, Tên, Ứng dụng, Số Action, Trạng thái) +
  **Thêm bộ quyền** → shared Common Selection Dialog (entity preset, list, multiple, search mã / tên / mô tả,
  Trạng thái filter, select-all of results, review line). Remove per row. Nothing is applied before Lưu.
- Section 3 Người dùng thuộc chức danh (title) / Bộ quyền của chức danh (user, reference only — effective /
  inherited permissions are not computed).

The relation is stored once, on the role (`role.users`, `role.titles`); saving an assignment adds a history entry to
each role that gained or lost the user / title.

## Shared Mock Data Store (`SEVAGO_PERMISSION_DATA`, `src/modules/permission-data.js`)

| Data | Count | Source |
| --- | --- | --- |
| Bộ quyền | 60 (`ROLE-0001…`, unique codes; PQ-SX01 / PQ-SX02 / PQ-BC01 kept) | Synthetic |
| Người dùng | 200 (`NV001…NV200`) | NV001–NV012 = HRM Mock (`SEVAGO_ATTENDANCE_OPS`, read-only); others synthetic |
| Chức danh | 60 (`CD-01…CD-60`) | CD-13–CD-21 = HRM Mock positions; others synthetic |
| Phòng ban | 11 (+ Khối) | 3 from the HRM Mock units; 8 synthetic |
| Ứng dụng / catalog | 16 apps; 56 documented actions (Thực thi sản xuất, AS-IS §6.1) | AS-IS |
| Quan hệ, lịch sử | role ↔ user, role ↔ title, history per role, audit | Synthetic, deterministic |

Roles without a configurable catalog (0 action) are not assigned. Persistence: in-session (kept across page and module
navigation, reset on reload or by Demo Controls).

## Demo Controls (session only, never a real authorization)

| Control | Values |
| --- | --- |
| Vai trò | Admin (view, create, edit, delete, history, assign) · Permission Manager (no delete) · Read-only (view, history) · Restricted (none → No Permission) |
| Trạng thái kiểm thử | Có dữ liệu · Empty · Loading · API Error (Thử lại) · No Permission |
| Lần lưu tiếp theo | Validation Error (field error from the “server”) · Save Error (500, draft kept) |
| Stress (Synthetic Mock) | 2.000 users (+1.800 `SYN0201…`) · catalog > 1.000 actions (2 synthetic resources × 5 actions per undocumented group) · 6 roles with duplicate names / distinct codes |
| Dữ liệu | Khôi phục dữ liệu Demo ban đầu |

The Permission Manager permissions are a fixed demo set: the catalog has no “Hệ thống” action to configure them from.

## Business rules / API still missing (NEEDS BA CONFIRMATION)

- Delete rule — demo: a role still assigned to users or titles cannot be deleted; deletion is permanent.
- Action catalog and IDs of the 15 other applications; meaning of Khối / Phòng ban / Cá nhân; scope level.
- Who may manage roles / assign them (Permission Manager rights), granting beyond one's own rights, self-lockout.
- User fields beyond the prompt (AS-IS list of Người dùng), account status values, assigning inactive users / titles.
- Effective permission = direct roles + title roles? Conflict / precedence rules. Not computed here.
- Code format / uniqueness rule (demo: case- and diacritic-insensitive unique), concurrent edit, audit retention.
- APIs: list / detail / create / update / delete role, assign role to user / title, history, catalog.

Sources: `src/modules/permission.js` (module, list pages, Thiết lập records, Demo Controls),
`src/modules/permission-role-create-page.js` (Tạo / Chi tiết / Chỉnh sửa), `src/modules/permission-data.js`,
`src/modules/permission.css`. Tests: `tests/permission-module.cjs` (PM-01 … PM-11, end-to-end),
`tests/permission-role-create.cjs` (PR-01 … PR-11), `tests/record-tab-indicator.cjs`.
