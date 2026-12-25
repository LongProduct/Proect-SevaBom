# Nhân sự — Quản trị nghỉ việc (`#/apps/people/hr-offboarding`)

Scope: MODULE_ONLY · Draft / Pending Review · 2026-12-25 · Mock (`SEVAGO_HRM_DATA`). OFF-UC catalog is incomplete —
Cần BA xác nhận ([HRM README](../README.md#cần-ba-xác-nhận-not-decided-here)).

## Layout

| Zone | Component | Contract |
| --- | --- | --- |
| Page Header | Data Page | title “Quản trị nghỉ việc”; actions: Khai báo nghỉ việc, Demo Controls |
| Table | ADT | MSNV · Nhân viên · Pháp nhân · Loại nghỉ · Ngày nộp · Ngày nghỉ việc · Ngày khóa tài khoản · Trạng thái (Sắp nghỉ / Đã nghỉ – chờ khóa / Hoàn tất / Đã hủy, derived from the demo clock) · Bàn giao · Người khai báo |
| Create / Detail / Edit | Master Record | employee picker (same source), type, dates, reason, handover; impact text; timeline (ET) |

## Rules (demo)

- Resign date and account-lock date are separate; account status shows “Đã khóa (mô phỏng)” only after the lock date —
  Phân quyền is not changed.
- Employee with active contracts in several legal entities: pre-check lists them and saving requires confirmation.
- Sửa / Xóa (data-entry mistake) within 7 days of creation; Hủy (withdrawal) keeps the record and history.
- Hoàn tất bàn giao; Tuyển lại (hồ sơ mới) opens Thêm nhân sự prefilled (new MSNV, no account restored).
- OF-05 (báo cáo tỷ lệ nghỉ) is not built.

## Tests

`tests/hrm-module.cjs` HRM-11.
