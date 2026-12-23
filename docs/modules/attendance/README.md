# HRM — Chấm công (module key `attendance`)

Display name `Chấm công` (Global Header, App Switcher); description `Quản lý chấm công`
(App Switcher tooltip and search). Renamed from "Sevago Attendance" on 2026-12-22; key, URL,
icon and pages are unchanged.

Module ID `attendance` · group HRM · route `#/apps/attendance/<page>` · default page
`standard-calendar`. Added 2026-12-22 (Phase 01).

## Source

| File | Role |
| --- | --- |
| `src/modules/attendance.js` | Module definition: sidebar, routes, "Chưa triển khai" pages (shell `.sm-empty`), `SEVAGO_ATTENDANCE_INSPECT()`, `SEVAGO_ATTENDANCE_OPS_INSPECT(page)` |
| `src/modules/attendance-calendar-data.js` | `SEVAGO_ATTENDANCE_CALENDAR_DATA`: Mock repository (seed, validation, lifecycle, audit) |
| `src/modules/attendance-calendar-page.js` | `SEVAGO_ATTENDANCE_CALENDAR_PAGE`: list, record (create/view/edit/version), dialogs, states |
| `src/modules/attendance-ops-data.js` | `SEVAGO_ATTENDANCE_OPS`: separate Mock service for operations — raw logs, UC-06.1 engine, Bảng 2 rows, requests, roster, transfer, period, RBAC/data scope, audit, notifications |
| `src/modules/attendance-config-data.js` | `SEVAGO_ATTENDANCE_CONFIG`: configuration Mock service — Loại ca versions, Ca làm việc + generated Thiết lập giờ chấm công, Ngày Lễ / Tết, read-only policy view, sample Chuyên cần; engine lookups used by `SEVAGO_ATTENDANCE_OPS` |
| `src/modules/attendance-config-page.js` | `SEVAGO_ATTENDANCE_CONFIG_PAGE`: tab specifications and record openers for the 5 configuration pages, plugged into `SEVAGO_ATTENDANCE_OPS_PAGE` |
| `src/modules/attendance-ops-page.js` | `SEVAGO_ATTENDANCE_OPS_PAGE`: one controller configuring shared Data Page / Master Table / Master Record / Editable Lines / Form Fields / dialogs for the six operational pages |
| `src/modules/attendance.css` | Content arrangement inside shared sections only (`.att-cal-*`); no page padding, header, field or footer style |
| `tests/attendance-standard-calendar.cjs` | E2E TC01…TC24 + layout/keyboard/state checks |
| `tests/attendance-operations.cjs` | TMK-01…TMK-24 + UC/US checks on the Mock engine and shared UI |
| `tests/attendance-configuration.cjs` | US-ST-01/02, UC-01, 7.3.16, policy view, sample Chuyên cần + shared UI checks |
| `tests/attendance-swap.cjs` | 7.3.18 Hoán đổi ngày làm bù: AC-01…07, TC-01…09, engine, permissions, shared UI |

The shell catalog already listed `attendance` ("Chấm công"). `src/shell.js` now registers a
module definition with the same ID instead of the placeholder entry.

## Pages

| Sidebar group | Page | Tabs | Status |
| --- | --- | --- | --- |
| — | Trang chủ | — | Not implemented (no confirmed KPI source) |
| Cấu hình chấm công | [Lịch công chuẩn](standard-calendar/PAGE_SPECIFICATION.md) | — | Implemented (Mock) |
| Cấu hình chấm công | [Loại ca](configuration/PAGE_SPECIFICATION.md#loại-ca) | — | Implemented (Mock) |
| Cấu hình chấm công | [Ca làm việc](configuration/PAGE_SPECIFICATION.md#ca-làm-việc) | — | Implemented (Mock); Thiết lập giờ chấm công generated, read-only |
| Cấu hình chấm công | [Chính sách tính công](configuration/PAGE_SPECIFICATION.md#chính-sách-tính-công) | Theo Loại ca · Thứ tự xử lý | Read-only view of the owners; **not production-ready** (D01) |
| Cấu hình chấm công | Ngày lễ & Làm bù: [Ngày lễ / Tết](configuration/PAGE_SPECIFICATION.md#ngày-lễ--tết), [Hoán đổi ngày làm việc](configuration/SWAP_SPECIFICATION.md) | Ngày lễ / Tết · Hoán đổi ngày làm việc | Implemented (Mock); 7.3.18 added 2026-12-23 |
| Cấu hình chấm công | [Chuyên cần](configuration/PAGE_SPECIFICATION.md#chuyên-cần) | — | Sample policies only, no money; **not production-ready** (D06–D09) |
| — | [Quản lý nhân sự phụ trách](operations/PAGE_SPECIFICATION.md#quản-lý-nhân-sự-phụ-trách-us-05-redesign-2026-12-22) | — | Implemented (Mock); replaces Danh sách quản lý + Danh sách nhân viên, old route `employees` redirects |
| — | Thai sản, con nhỏ | — | Implemented (Mock) |
| — | Phân ca, điều chỉnh ca, OT | Bảng phân ca · Điều chỉnh ca · Đăng ký tăng ca | Implemented (Mock) |
| — | Dữ liệu chấm công | Dữ liệu chấm công · Dữ liệu máy chấm công · Máy chấm công · Nghỉ phép · Công tác · Quên chấm công · Bổ sung chấm công | Implemented (Mock) |
| — | Bảng công, tổng hợp chấm công | Tổng hợp chấm công · Kỳ tính lương | Implemented (Mock) |

Operational pages: [operations/PAGE_SPECIFICATION.md](operations/PAGE_SPECIFICATION.md).
The sidebar structure and order are unchanged; new screens are primary tabs inside existing pages.

Level-1 Sidebar icons (Material Symbols Rounded through the shared registry, 2026-12-23, Draft): Trang chủ `home` ·
Cấu hình chấm công `settings` · Quản lý nhân sự phụ trách `manage_accounts` · Thai sản, con nhỏ `pregnant_woman` ·
Phân ca, điều chỉnh ca, OT `calendar_clock` · Dữ liệu chấm công `fingerprint` · Bảng công, tổng hợp chấm công
`table_chart`. Level-2 items have no icon. See [Icon System](../../components/ICON_SYSTEM.md#attendance-sidebar-icons--2026-12-23-draft-module_only).

## Layout

Content uses the Master Layout: `section.sm-content.sevago-data-content` (padding `0 8px 8px`)
and `.sevago-config-page` per page, the same as Master Table Demo and Master Record Demo.
Status above is team information; it is not shown in the UI.

## Data

All data is Mock (Demo Controls switch role and scenario).

**Demo role (Mock only):** default **Super Admin (Toàn quyền)**, which has every existing function permission
and data scope ALL. Business rules, validation and state checks still apply. The role is one value for the
module, stored in `localStorage` key `sevago-attendance-demo-role-v1`, so it survives page changes and
reloads. Other roles stay for permission tests: HR Manager, C&B, Tổ trưởng, Nhân viên, Không có quyền.
Lịch công chuẩn maps them to its own roles: HR Manager / C&B → C&B / HR Admin; Tổ trưởng → Quản lý bộ phận;
Nhân viên / Không có quyền → Không có quyền. No API, permission service, payroll-period service or
Calendar Engine is connected. See the page specification for the Mock vs API table.
