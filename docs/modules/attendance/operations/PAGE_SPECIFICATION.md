# Chấm công — Operational pages (7.3.1–7.3.11, 7.3.14, 7.3.17, US-05/07/08)

Scope: MODULE_ONLY. Source document: `SEVAGO_HRM_7.3_Quan_Ly_Cham_Cong.md` (business analysis 7.3).
Implementation date: 2026-12-22. All data is **Mock** (`SEVAGO_ATTENDANCE_OPS`). No backend, API,
payroll, HR master or notification service is connected, and the UI never claims one is.

## Placement (sidebar unchanged)

| Sidebar page | Primary tabs (shared Data Page tabs) |
| --- | --- |
| Quản lý nhân sự phụ trách | — (US-05; merged Danh sách quản lý + Danh sách nhân viên on 2026-12-22, see below) |
| Thai sản, con nhỏ | — (7.3.14) |
| Phân ca, điều chỉnh ca, OT | Bảng phân ca (UC-SH-01/02/03) · Điều chỉnh ca (7.3.5) · Đăng ký tăng ca (7.3.6) |
| Dữ liệu chấm công | Dữ liệu chấm công (Bảng 2, UC-06.1, US-07/08) · Dữ liệu máy chấm công (UC-04) · Máy chấm công · Nghỉ phép · Công tác · Quên chấm công · Bổ sung chấm công |
| Bảng công, tổng hợp chấm công | Tổng hợp chấm công (7.3.4) · Kỳ tính lương (chốt / mở lại) |

## Shared components used (configured, not rebuilt)

`SEVAGO_UI.createDataPage` (Page Header, primary tabs) · `SEVAGO_UI.createTable` (Master Table:
search, filter, sort, group, pagination, export, selection actions, row actions, 36px rows) ·
`SEVAGO_RECORD.create` (create/view/edit, related tables, `content:'lines'`) ·
`SEVAGO_EDITABLE_LINES` (roster grid via Master Record `schema.lines`) · `SEVAGO_FORM_FIELDS`
(period selector, dialog fields, Demo Controls) · `SEVAGO_RECORD.dialogs()` · `SEVAGO_TOAST` ·
`SEVAGO_LOADING` · `SEVAGO_ICON`. Module CSS adds flex fill rules only (`.att-ops-*`).

## Business rules implemented in the Mock engine

- **Effective shift (UC-06.1 B3):** Đơn Thay thế ca cá nhân (SHIFT_SWAP, approved) → Hoán đổi ngày làm việc tập thể ([7.3.18](../configuration/SWAP_SPECIFICATION.md)) → Ca tạm → published roster → permanent transfer → main shift;
  no shift → row `NO_SHIFT` with warning "Thiếu phân ca" (E3).
- **Standard hours:** resolved per date from Lịch công chuẩn versions (`SEVAGO_ATTENDANCE_CALENDAR_DATA`),
  including rotation by occurrence in the payroll period; never hard-coded.
- **Raw logs:** append-only; no edit/delete API. Earliest In / latest Out; overnight shift window
  [start − 3h, end + 4h] booked to day D (BR-03).
- **Priority (BR-02):** locked/manual → transfer → TS → holiday → paid leave → exempt/trip → KL →
  logs + forgot/supplement → child care → attendance settings.
- **BR-04:** presence cap = standard − paid leave − normal trip; KL formula; Tổng công =
  presence + trip + C_Holiday.
- **Late:** grace and rounding read from the shift-type Mock (59 s, 15 min); KL_Late and count.
- **Supplement FULL vs ACTUAL_HOURS** kept distinct (A5); approved forgot-punch fills In/Out.
- **OT (B8):** only approved/confirmed OT intersected with actual time outside the effective
  window, minus breaks, capped at registered hours, minimum 30 min, night 22–06 split.
- **Holiday (A8):** duty group → C_Holiday; others → Holiday; overnight shift into a holiday stays on D.
- **Bảng 2 operations:** recalc by selected rows / current filter / full period (US-08), skips
  LOCKED and MANUAL_OVERRIDE, blocks concurrent jobs on the same scope; manual edit with reason
  (US-07, 0–24h, integer late count, ≤255 chars, at least one change), undo with reason, audit.
- **Row lock vs period lock** are separate: row lock/unlock (reason required to unlock); period
  close (HR Manager only, blocked if any NO_SHIFT row) and reopen (reason, current or previous
  period, never from Đã Khóa); reopening does not unlock rows.
- **Requests:** required fields, date order, locked days, duplicates per kind (OT per type),
  leave/trip time overlap; bulk create reports per-employee failures; confirmed OT cannot be
  deleted; OT confirmation only by the employee's manager or HR Manager.
- **Roster:** Draft → Published → Active → Expired; one roster per unit/week; publish blocked by
  rest < 12h, locked days or another roster's cell; warnings for 7 consecutive days and empty
  cells; published roster is read-only, changes go through Điều chỉnh ca (overlay keeps original).
- **Transfer:** TEMPORARY needs an end date; overlap with another temporary transfer requires
  explicit overwrite (old order cut or replaced); PERMANENT has no end date; locked days blocked.
- **RBAC / data scope (Mock roles):** HR Manager (ALL), C&B (legal entity), Tổ trưởng (own +
  managed staff), Nhân viên (self), Không có quyền (403 state).
- **Notifications (7.3.17):** queued with dedup key; delivery failure is recorded and never rolls
  back data.

## Quản lý nhân sự phụ trách (US-05, redesign 2026-12-22)

One sidebar item replaces "Danh sách quản lý" and "Danh sách nhân viên" at the same position. The page ID and
route stay `managers`; the old route `#/apps/attendance/employees` is an alias that redirects to it.

- **Main table (one row per manager):** Mã nhân viên, Người quản lý, Chức danh, Pháp nhân, Đơn vị (deepest
  assigned org level), Nguồn (Tự động / Thủ công), **Số lượng nhân viên phụ trách** (record link), Bắt buộc
  duyệt OT, Chỉnh tay (override), Lý do ủy quyền, Trạng thái. Header primary action **Thêm quản lý** (F2).
  Row actions: Xem, Thêm nhân viên, Bật / Tắt bắt buộc duyệt OT (permission `managers`).
- **Employee list:** clicking the count, or opening the row, shows the manager record (shared Master Record).
  It reuses the old employee-list columns plus Cách phân công (Tự động · trực tiếp / Tự động · gián tiếp /
  Thủ công), Lý do gán, Người / Thời gian gán. Actions: **Thêm nhân viên** (manual assignment, reason required)
  and **Gỡ gán thủ công** (manual rows only). A Lịch sử thay đổi table follows. HR profiles are never edited here.
  Both tables are Shared Embedded Tables (read-only context: section title + count, hug height, no toolbar /
  selection / pagination; Gỡ gán stays a row action). **Thêm nhân viên** (2026-12-24) opens the People Picker
  (Common Selection Dialog: active employees outside the group, not the manager; at least one), then the reason
  dialog that names the chosen employees; the same `assignEmployees` rule runs.
- **People Picker (2026-12-24):** Tạo hàng loạt đơn từ (Nhân viên áp dụng) and Điều chuyển ca (Nhân viên) use the
  Form Field Trigger over the same employee list (value = employee codes, still required). Related tables of the
  operation records (Lịch sử chỉnh sửa, Điều chỉnh ca trong tuần…) are Shared Embedded Tables.
- **Data:** auto managers come from the HR profile and the position catalog Mock (Quản lý / Duyệt OT flags).
  Their employees come from `direct_manager`, applied recursively for indirect reports. Manual managers and
  manual assignments are stored separately. The previous manual link NV009 → NV005 is preserved.
- **AC-01:** active staff whose position has Quản lý or Duyệt OT are listed; Bắt buộc duyệt OT starts from the
  Duyệt OT flag.
- **AC-02:** a manual toggle sets the override flag. Re-syncing from the position catalog, or an HR update that
  does not change position or unit, keeps the override.
- **AC-03:** the OT form field "Người duyệt OT bắt buộc" lists active approvers with Bắt buộc duyệt OT whose
  deepest org level covers the employee's unit, or whose group contains the employee. With exactly 1, it is
  filled and locked; with 2 or more, the user must choose from that list.
- **AC-04:** with 0 approvers, saving is blocked with the source message "Đơn vị chưa có người bắt buộc duyệt
  OT. Vui lòng liên hệ Phòng Nhân sự để kiểm tra cấu hình." (bulk: that employee fails).
- **AC-05:** on resignation, the flag turns off and history and approved requests are kept. On a position or
  unit change, the override is removed and the flag is re-initialised from the new position.
- OT confirmation rights are unchanged (Không mặc định ai có quyền xem cũng có quyền xác nhận).
- Mock hooks `simulateHrChange` and `simulatePositionChange` stand in for HR-module events in tests; there is no UI
  for them.

## Configuration dependency

Since 2026-12-22 the engine reads the configuration Mock service `SEVAGO_ATTENDANCE_CONFIG`
(see [configuration spec](../configuration/PAGE_SPECIFICATION.md)): Loại ca resolved **by work date and
version** (block, OT thresholds, night window), Ca làm việc (times, breaks, overnight) and Ngày Lễ / Tết.
A work date without an effective Loại ca version is recorded as Thiếu phân ca ("Thiếu Loại ca hiệu lực").
The local `SHIFT_TYPES` / `SHIFTS` / `HOLIDAYS` arrays in `attendance-ops-data.js` remain only as a
fallback when the configuration service is not loaded. Chính sách tính công and Chuyên cần do not feed
the engine (D01, D06–D09).

## Not implemented / blocked

| Item | Reason |
| --- | --- |
| Excel import (leave, trip, OT, supplement, roster) | Component Gap CG-ATT-01: shared table has XLSX export only |
| Trang chủ dashboard | No confirmed KPI definition and data source |
| Device CRUD (add/edit device) | D12: device fields not confirmed; only enable/disable sync |
| Notification inbox / read sync Web–Mobile | CG-ATT-03: global bell is a shared header component |
| Probation/official split in summary | D08 not confirmed |
| Sunday-3rd coefficient (A7 x2 → x1) | Payroll coefficient belongs to the Payroll module |
| Base leave sync | No backend |
| Employee unit transfer history (TMK-18) | Needs HR master history |

## Decisions / BA points

D01–D14 from the source document are referenced in the code comments where they apply.
New: **D15** — a work day with 0 punches and no leave is recorded as KL = required hours and
flagged Quên chấm công (BR-04 formula + line 9568 "xử lý KL / Quên chấm công như ngày thường");
a single missing head keeps KL = 0 until a forgot-punch request is decided (A5). Confirm with BA.

## Tests

`tests/attendance-operations.cjs` — see the report `docs/reports/HRM_ATTENDANCE_OPERATIONS_20261222.md`.
