# Phân quyền · Tạo bộ quyền — Page Specification

Scope: PAGE_ONLY · Status: **Draft / Pending Review** · 2026-12-23 · Handoff not updated.

Update 2026-12-23 (MODULE_ONLY continuation): the same page also serves **Chi tiết** (`mode:'view'`, Read-only Mode)
and **Chỉnh sửa** (`mode:'edit'`, Mã bộ quyền read-only) of a role from Quản lý bộ quyền — see the
[module README](../../README.md#chi-tiết--chỉnh-sửa). The create layout, tabs and builder below are unchanged.

## Layout (Master Record Create Layout — `SEVAGO_RECORD`, mode `create`)

- Full page in the module content area; Page Header = Back + “Tạo bộ quyền”; no Save in the header.
- 2 primary tabs (free switching, one draft; Standard Tab with straight indicator): **Thông tin chung** (default) · **Thiết lập phân quyền**.
  Update 2026-12-23: the former tab Đối tượng áp dụng is merged into Thông tin chung; data keys and payload unchanged.
- Sticky footer: left summary `n action · n ứng dụng có quyền · n người dùng · n chức danh`; right Hủy (Esc), Lưu (F8 / Mod+S).
- Full width, no max width; spacing is the Record engine's.

## Draft model

One Record draft: `code, name, status, description` + hidden draft keys `actions[]` (action IDs), `scopes{groupId: scope}`,
`users[]`, `titles[]`. Slots change them through the Record `onChange`, so dirty state, unload guard, validation and
tab-on-error are the shared engine's. Builder UI state (active app, searches, selected-only, collapsed groups) is
page state and survives tab switches; it never changes permissions. Nothing is granted before Lưu.

## Tab 1 · Thông tin chung

Three Form Sections in order: **Thông tin bộ quyền** (Form Fields, 2 columns), **Người dùng (n)**, **Chức danh (n)**.

### Section 1 · Thông tin bộ quyền

| Field | Form Fields type | Rule |
| --- | --- | --- |
| Mã bộ quyền * | `text` | required; uniqueness checked by the save (demo store). Format / length: backend rule, UNVERIFIED |
| Tên bộ quyền * | `text` | required |
| Trạng thái * | `select` (Hoạt động / Không hoạt động) | required, default Hoạt động (AS-IS create) |
| Mô tả | `textarea`, span 2 | optional |

## Tab 2 · Thiết lập phân quyền (Permission Builder, split layout)

- Left 260px (220px ≤1100px; stacked ≤760px), own scroll: search (`search`), 16 applications (AS-IS §6.3 order and
  labels), application icon, `selected/total` action count, active state, state marker none / partial (half) / all
  (filled) / unknown (dashed, no catalog).
- Right, own scroll: application title + `n / N action đã chọn · Bản nháp`; search (group / resource / action, 320px),
  switch “Chỉ quyền đã chọn”, Mở tất cả, Thu gọn.
- Hierarchy Application → Group → Resource → Action. Group header: expand/collapse, tri-state checkbox, name,
  `n/N`, Data Scope (`select`, 4 values Toàn công ty / Khối / Phòng ban / Cá nhân, default Toàn công ty).
  Resource: tri-state checkbox, name, `n/N`; actions as labelled checkboxes that wrap (no CRUD matrix).
- Search / selected-only / app switch only change visibility. A group or resource checkbox applies to all its
  actions; under an active search its label and tooltip say it includes actions hidden by the search.
- Applications without a documented action catalog show “chưa có catalog action” (groups listed, scope disabled);
  they are not treated as “no permission”.

### Sections 2–3 · Người dùng / Chức danh

Each section is an Embedded Table (lean defaults: no search / filter / sort / checkbox / select all / bulk /
floating bar / pagination; bordered 8px container, 36px rows, hug height up to 360px then internal scroll, compact
empty state) with the count in the section heading and the add action in the section header:

| Section | Columns | Add | Row action |
| --- | --- | --- | --- |
| Người dùng (n) | STT, MSNV, Họ và tên, Phòng ban, Chức danh | + Thêm người dùng | Xóa khỏi danh sách (draft only) |
| Chức danh (n) | STT, Mã chức danh, Tên chức danh, Phòng ban, Chức vụ | + Thêm chức danh | Xóa khỏi danh sách (draft only) |

Selection Dialog (pattern B, Embedded Table Trigger via `SEVAGO_SELECTION_DIALOG.embeddedAction`; see the
[Selection Pattern Guideline](../../../../standards/SELECTION_PATTERN_GUIDELINE.md)): the shared [Common Selection Dialog](../../../../components/SELECTION_DIALOG.md)
(`SEVAGO_SELECTION_DIALOG`, presets `user` / `jobTitle`, list variant, multiple mode, 960 × 640):
- Left: search (MSNV / mã, tên, phòng ban, chức danh / chức vụ), Phòng ban filter, Person Cell rows (users) with
  status chip, bulk checkbox with explicit scope ("Chọn tất cả n bản ghi" / "… kết quả tìm kiếm / bộ lọc").
- Right: "Đã chọn (n)", search in selected, per-item remove, Bỏ chọn tất cả.
- Footer: Hủy, Xác nhận (n) → review line "Bộ quyền sẽ áp dụng cho n … (thêm a · bỏ b). Chỉ cập nhật bản nháp, quyền
  được cấp khi bấm Lưu." → Đồng ý. Already-added items start selected; the confirmed IDs replace the draft list
  (existing order kept, new items appended). Hủy keeps the draft; Esc / backdrop / × warn about unconfirmed changes.
- Inactive users / titles remain selectable and show "Không hoạt động" (NEEDS BA CONFIRMATION).

## Validation and leaving

- Lưu validates all tabs; the first error opens its tab and focuses the field. Duplicate code returns a field error.
- Hủy / Back / Esc with changes ask “Bỏ thay đổi chưa lưu?”; browser unload uses the engine guard. Switching module
  or page keeps the draft (cached page), it is not discarded silently.
- Save (demo): in-session store, toast “Đã lưu bộ quyền … (Demo, chưa cấp quyền thật)”, back to Quản lý bộ quyền.
  Scopes are stored for groups that have at least one selected action.

## Demo data and assumptions

- Action catalog only for Thực thi sản xuất (Sơ đồ chuyền, Báo cáo, Đối soát, Quản lý túi: 56 actions, AS-IS §6.1).
- IDs `APP-xx.Gxx.Rxx.Axx` are demo keys; duplicate labels (E-Catalogue “SalesTeam” ×2) keep distinct IDs.
- Scope codes: only `ALL_COMPANY` observed; `DIVISION`, `DEPARTMENT`, `PERSONAL` are demo codes.
- Application icon mapping (launcher icons) is a display proposal for Product Design review.
- Users (200, NV001–NV012 from the HRM Mock) and titles (60) come from the module's Shared Mock Data Store
  (`SEVAGO_PERMISSION_DATA`); see the [module README](../../README.md#shared-mock-data-store-sevago_permission_data-srcmodulespermission-datajs).

## Needs BA confirmation

Cascade of group / resource checkboxes and tri-state calculation; dependency on “Xem”; scope at group vs. resource
level and meaning of Khối / Phòng ban / Cá nhân; whether a role needs ≥1 action or assignee; code format / uniqueness;
assigning inactive users / titles; granting beyond the admin's own rights and self-lockout; concurrent edit;
effective / inherited permissions (not computed here); real catalog and IDs from the API.

## Acceptance

`tests/permission-role-create.cjs` PR-01 … PR-11 (layout, fields, builder, tri-state, search / selected-only,
scope, assignees + dual-panel dialog, validation, save, unsaved guard, 1024×600); `tests/record-tab-indicator.cjs`.
