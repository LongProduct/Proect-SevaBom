# Hệ thống (module key `system`) · Phân quyền

Status: **Draft / Pending Review** (2026-12-23). Replaces the launcher placeholder `system` with the same
name (Hệ thống), description, group, icon and color; the launcher is unchanged.

Business source: `SEVAGO_Module_Phan_Quyen_Redesign.md` (AS-IS inventory, staging, 23/12/2026) and
`SEVAGO_Phan_Quyen_Redesign_Implementation.md` (kept outside the repository).

| Sidebar (AS-IS IA) | Route | Status |
| --- | --- | --- |
| Người dùng | `#/apps/system/users` (staging `/system/users`) | Chưa triển khai (not in scope) |
| Chức danh | `#/apps/system/titles` (staging `/system/titles`) | Chưa triển khai (not in scope) |
| Phân quyền › Quản lý bộ quyền | `#/apps/system/roles` (staging `/system/permission/management-role`) | List not redesigned: Page Header + “Tạo bộ quyền” (F2) entry point only |
| (hidden) Tạo bộ quyền | `#/apps/system/role-create` | **Redesigned** — [Page Specification](permission/role-create/PAGE_SPECIFICATION.md) |

Sources: `src/modules/permission.js` (module), `src/modules/permission-role-create-page.js` (page),
`src/modules/permission-data.js` (demo catalog / users / titles / in-session store), `src/modules/permission.css`.
Test: `tests/permission-role-create.cjs` (PR-01 … PR-11). Assignee pickers use the shared
[Common Selection Dialog](../../components/SELECTION_DIALOG.md) (first migration).
