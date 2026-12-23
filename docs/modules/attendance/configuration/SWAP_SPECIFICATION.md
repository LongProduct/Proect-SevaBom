# Chấm công · 7.3.18 Hoán đổi ngày làm bù (2026-12-23)

Source: `SEVAGO_HRM_7.3.18_Hoan_Doi_Ngay_Lam_Bu.md` (AC-01…AC-07, BR-01…BR-05, TC-01…TC-09) and
UC-06.1 B3 in `SEVAGO_HRM_7.3_Quan_Ly_Cham_Cong.md`. Frontend Mock only; no API, production permission or
shared component changed. Scope PAGE_ONLY inside the existing Ngày Lễ page, with the engine integration
needed by AC-05 / AC-06.

## Placement

- Sidebar item `holidays` renamed **Ngày lễ & Làm bù** (same route `#/apps/attendance/holidays`, same
  position). No separate menu.
- Page title *Ngày lễ & Làm bù*, shared Primary Tabs: **Ngày lễ / Tết** (unchanged 7.3.16 behaviour) and
  **Hoán đổi ngày làm việc** (`spec.swaps` in `attendance-config-page.js`).

## List (AC-01)

Shared Master Table. Columns: STT (shared row number), Tên đợt hoán đổi, Ngày nghỉ bù, Ngày làm bù, Loại ca
áp dụng, Ngoại lệ (SL NV), Trạng thái (Đang áp dụng / Đã xóa), Thao tác (row actions **Xem**, **Sửa**,
**Xóa đăng ký**; Sửa / Xóa only when Đang áp dụng, not locked and the role can edit).
Filters: **Năm** = Form Fields select in the shared Page Header scope slot (same slot as Kỳ tính lương);
**Loại ca** and **Trạng thái** = shared table filters on their columns. Primary action **Thêm hoán đổi ngày** (F2).

## Create / Edit / Detail (AC-02)

Shared Master Record, full page. Sections:

| Section | Fields |
| --- | --- |
| Thông tin đợt hoán đổi | Tên đợt hoán đổi * (≤ 200), Ghi chú (≤ 500); view mode adds Trạng thái, Người tạo, Thời gian tạo, Người cập nhật |
| Cặp ngày hoán đổi | Ngày nghỉ bù * (help: Công chuẩn gốc > 0h), Ngày làm bù * (help: Công chuẩn gốc = 0h) |
| Đối tượng áp dụng | Loại ca áp dụng * (multiselect, tags with remove, searchable; each option shows company scope and the original standard hours of both dates, e.g. `LCA-VP-01 · Loại ca Văn phòng · Pháp nhân Hồ Chí Minh — Nghỉ bù 14/12: 8h · Làm bù 12/12: 0h`); Nhân sự ngoại lệ không áp dụng (People Picker — Form Field Trigger opening the Common Selection Dialog with search, Phòng ban filter, select all / clear; value = employee codes; 2026-12-24) |
| View only | Nhân sự ngoại lệ không áp dụng table (MSNV, Họ và tên, Công ty, Khối, Phòng ban; Shared Embedded Table with search / pagination `auto` / export enabled for this section) and Lịch sử thao tác (Thời gian, Người thao tác, Hành động, Nội dung thay đổi, Kết quả xác nhận cảnh báo) |

Shared footer: **Hủy** (Esc) and **Lưu hoán đổi** (F8). Record actions in view: Sửa (F4), Xóa đăng ký.

## Validation

Hard blocks (service `SEVAGO_ATTENDANCE_CONFIG.validateSwap`, also re-run by `saveSwap`, shown on the form):

1. Required fields, name ≤ 200, note ≤ 500, at least one Loại ca Đang áp dụng / Chờ hiệu lực.
2. Ngày nghỉ bù = Ngày làm bù.
3. Either date is a declared Ngày Lễ (catalog has no company scope in the Mock → checked for every company).
4. For **each** selected Loại ca (its own version, company scope and linked Lịch công chuẩn on that date):
   Ngày nghỉ bù must be > 0h and Ngày làm bù must be 0h. Example TC-02: "Ngày làm bù 12/12/2026 không phải
   ngày nghỉ (yêu cầu Công chuẩn = 0h; Loại ca Sản xuất hành chính đang là 8h)".
5. Either date in a closed payroll period (lock date = end of the latest closed period). Past dates in an open
   period are allowed (no check against today).
6. Overlap: either date equals a date of another **Đang áp dụng** swap sharing at least one Loại ca. Đã xóa
   swaps never block.

Soft warning (AC-04, AC-07) — shared record dialog with a shared table (Nhân sự, Mã đơn, Loại đơn, Ngày,
Trạng thái đơn). Population = employees whose Loại ca on that date is selected, minus exceptions.

| When | Requests scanned (Chờ duyệt / Đã duyệt; OT Chờ xác nhận / Đã xác nhận) | Buttons |
| --- | --- | --- |
| Create / Edit | Nghỉ phép, Công tác, OT | Quay lại chỉnh sửa · Xác nhận vẫn lưu |
| Xóa đăng ký | + Quên chấm công, Bổ sung chấm công | Hủy · Xác nhận xóa đăng ký |

Requests are never edited, cancelled or deleted. Confirming sends `NTF-SWAP` to the employee and direct
manager (+ C&B on delete); an approved Nghỉ phép on Ngày nghỉ bù adds the reminder to cancel it so the annual
leave balance is restored.

## Lifecycle (state matrix)

| State | Entry | Allowed | Engine |
| --- | --- | --- | --- |
| Đang áp dụng | Immediately on save | Xem, Sửa, Xóa đăng ký while both dates are in open periods; view only otherwise | Applied when [Tính công] runs |
| Đã xóa | Xóa đăng ký (soft delete) | Xem only; no restore | Ignored; original calendar restored when [Tính công] runs |

Create / Edit / Xóa đăng ký on a date ≤ today shows the warning toast "Nhắc HR: chạy lại [Tính công] cho
ngày …". Swaps do not recalculate rows by themselves. Every action writes the swap history and the module
audit (actor, action, time, changed fields, warning result).

## Engine (AC-05, AC-06, BR-01, BR-02, BR-04)

`SEVAGO_ATTENDANCE_OPS.compute()` step B3, per employee and day:

1. **Đơn Thay thế ca cá nhân** (UC-06.1 B3 `SHIFT_SWAP`, approved): fromDate → Công chuẩn 0h;
   replacementDate → Công chuẩn and shift of fromDate. Badge *Thay thế ca*.
2. **Hoán đổi tập thể** (`CONFIG.engineSwap`): Loại ca of the effective shift (Ca tạm / Phân ca / Ca chính) is
   selected and the employee is not an exception → Ngày nghỉ bù: Công chuẩn 0h (DAY_OFF, no KL, no Holiday);
   Ngày làm bù: Công chuẩn and shift of Ngày nghỉ bù (WORK_DAY, presence is normal work, not OT).
   Badges *Nghỉ bù* / *Làm bù*. Overrides Ca tạm and Phân ca of the same Loại ca.
3. Otherwise Ca tạm → Phân ca → Ca chính (unchanged).

Membership is evaluated when calculating, so new hires or employees moved to the Loại ca before the date are
covered without editing the swap. Lịch công chuẩn and the Ngày Lễ catalog are never modified; OT on Ngày
nghỉ bù is normal day-off OT (never OT Holiday). LOCKED and MANUAL_OVERRIDE rows are skipped by
[Tính công]. Phân ca publish check and Điều chuyển ca (ca tạm) show a warning when a cell falls on a swap
date. "Thứ tự xử lý" (Chính sách tính công) shows the order above.

## AC / BR mapping

| Item | Where | Test (`tests/attendance-swap.cjs`) |
| --- | --- | --- |
| AC-01 | Tab, list, filters, actions | AC-01 ×2 |
| AC-02 | Record sections, options with hours | AC-02, UI Tạo qua form |
| AC-03 / BR-03 | `validateSwap` + form errors | AC-03, TC-02, UI Chặn cứng |
| AC-04 / BR-04 | soft dialog on save, notifications | TC-07, UI Cảnh báo mềm |
| AC-05 | engine B3 | TC-03, TC-04 |
| AC-06 / BR-02 | dynamic population, exceptions | TC-05, TC-06 |
| AC-07 / BR-05 | lifecycle, lock, delete warning, reminder, history | TC-08, TC-09, UI Xóa đăng ký |
| BR-01 | no calendar / holiday mutation | TC-01, TC-03 |
| BR-04 (LOCKED / MANUAL_OVERRIDE) | recalc skip | BR-04 |

## Component gaps (not implemented in shared components)

| ID | Component | Gap | Workaround |
| --- | --- | --- | --- |
| CG-ATT-06 | Master Record / Editable Lines | No editable employee table with search picker, "Thêm hàng", "Xóa tất cả" and pagination in edit mode; related tables render once and do not follow draft changes | Edit: searchable multiselect (tags, Bỏ chọn tất cả). View: shared related table with search / pagination |
| CG-ATT-07 | Record dialogs | `ask()` has a fixed "Hủy" cancel label | Label set to "Quay lại chỉnh sửa" in `init` for this dialog only |
| CG-ATT-08 | Master Record save | No silent cancel from `onSave` | "Quay lại chỉnh sửa" keeps the form open with the message "Chưa lưu · Đã quay lại chỉnh sửa." |

## BA points

- **D19** UC-06.1 B3 in the available export does not yet describe the collective layer. Implemented by
  analogy with SHIFT_SWAP (Ngày làm bù inherits Công chuẩn and shift of Ngày nghỉ bù); please confirm, and
  whether the "Miễn chấm công" flag of the original day carries over (currently not).
- **D20** No "Đơn Về sớm" request type exists in the module; AC-04 / AC-07 scan cannot include it.
- **D21** No "Đơn Thay thế ca cá nhân" screen exists; the engine supports approved `shift_swap` requests
  (fixture only, used by TC-06).
- **D22** Ngày Lễ catalog has no company scope; the "same company" condition of AC-03 is applied to all companies.
- **D23** Push channels (Web / Mobile) are outside the Mock; notifications are recorded as `NTF-SWAP`.
