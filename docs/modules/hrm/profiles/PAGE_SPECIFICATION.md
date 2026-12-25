# Nhân sự — Danh sách nhân sự (`#/apps/people/hr-profiles`)

Scope: MODULE_ONLY · Draft / Pending Review · 2026-12-25 · Mock (`SEVAGO_HRM_DATA`). Module overview, data ownership,
roles and BA gaps: [HRM README](../README.md).

## Layout

| Zone | Component | Contract |
| --- | --- | --- |
| Overview (tab Danh sách only, top of main content) | see row below | above the Page Header; hidden = no container |
| Page Header | `SEVAGO_UI.createDataPage` | 48px, title 16px “Danh sách nhân sự”; actions in order: Ẩn / Hiện tổng quan (ghost, `leading`) → Xuất Excel → Thêm nhân sự → More (Demo Controls) |
| Primary tabs | Data Page tabs (44px) | Danh sách nhân sự · Nhân viên đã xóa (visible only for Admin) |
| Overview (tab Danh sách only) | `SEVAGO_LIST_OVERVIEW` (Draft), enabled by `HRM_PAGE_CONFIG['hr-profiles'].listOverview` (Contracts / Offboarding: disabled) | 144px, no title row, hidden = no container; cards Đang làm việc · Chính thức · Thử việc · Nghỉ chế độ · Nghỉ không lương · Đã nghỉ việc; donut by Giới tính (default) / Phòng ban / Loại nhân sự / Trạng thái làm việc; scope `SEVAGO_HRM_DATA.list()`; filters in the table filter state |
| Table | `SEVAGO_UI.createTable` (ADT) | 36px rows/header, STT 46, search 320, quick filter Tình trạng làm việc, advanced filter, sort, group, column settings, pagination, export |
| Create / Edit / Detail | `SEVAGO_RECORD.create` (Master Record 2.0) | opened in-page; Back restores list instance, filter, page and scroll |
| Lines / history | `SEVAGO_EMBEDDED_TABLE` + Master Dialog drawer | dependents, education, work history; audit and operations read-only |
| Dialogs | `SEVAGO_MASTER_DIALOG` | export, delete/restore confirm, conversion, transfer, comparison, Demo Controls |

## List columns

MSNV · Nhân viên (Person Cell) · Chức danh · Phòng ban · Pháp nhân · Quản lý trực tiếp (chain tooltip, manual
assignment labelled “Gán thủ công · Chấm công”) · Ngày vào làm · Thâm niên (computed) · Loại nhân viên · Tình trạng làm
việc (badge) · Trạng thái hồ sơ (badge) · Trạng thái tài khoản (badge, read-only from Phân quyền) · Ca hiện tại (from
Chấm công, or Missing mapping) · HĐ chính (status). Status badges are separate columns, never merged.

Row actions: Xem · Sửa · Hợp đồng · Điều chuyển ca (NV001–NV012) · Khai báo nghỉ việc · Xóa (only when `deleteBlock`
returns no reason; otherwise disabled with the reason). Deleted tab: Khôi phục (≤ 30 days, collision check) and Xóa
vĩnh viễn (disabled, Cần BA).

## Record tabs

1. **Thông tin cá nhân** — identity, contact, CCCD, address cascade (Mock catalog), bank, tax, BHXH, dependents lines.
2. **Thông tin làm việc** — MSNV, pháp nhân, phòng ban, chức danh, quản lý, ngày vào làm, loại/tình trạng, 3P cascade.
3. **Hồ sơ sức khỏe** — visible only with the health permission (Admin demo).
4. **Hợp đồng & Lương** — contracts, appendices and salary decisions of the employee (ET, links to Quản lý hợp đồng).
5. **Ca làm việc & Vận hành** — current/main shift, transfers and operations from Chấm công; transfer drawer.
6. **Lịch sử hồ sơ** — audit events, one row per changed field, masked secrets.

Create shows tabs 1–2 only. Detail actions: Sửa · Chuyển chính thức (probation only) · Điều chuyển ca · Khai báo nghỉ việc · Xóa.

## States

Empty, loading, API error (retry), 403 and slow states come from Demo Controls; next-save failure keeps the form open
with the entered values. Stress: 5,000 synthetic rows (+200) render with pagination (measured ≈ 2.5 s, headless).

## Tests

`tests/list-overview.cjs` LOP-01…LOP-07, LOP-11, LOP-12 (overview) · `tests/hrm-module.cjs` HRM-01…HRM-07, HRM-10, HRM-12, HRM-13, HRM-14, HRM-15, HRM-16.
