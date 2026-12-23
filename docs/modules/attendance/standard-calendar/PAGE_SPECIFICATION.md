# HRM · 7.3.12 Lịch công chuẩn — Page Specification (Phase 01)

Route `#/apps/attendance/standard-calendar`. Sources: `SEVAGO_HRM_Cau_Hinh_Lich_Cong_Chuan.md`
(BRD, US-01, US-02, FSD) and `SEVAGO_HRM_Redesign_Phase_01_Implementation.md`.
Scope: MODULE_ONLY. Data: Mock only.

## 1. Screens

| ID | Screen | Implementation |
| --- | --- | --- |
| CAL-LIST | Lịch công chuẩn | `SEVAGO_UI.createDataPage` + `SEVAGO_UI.createTable` (Master Table), table id `attendance-standard-calendar`, storage `sevago-attendance-standard-calendar-v1` |
| CAL-CREATE | Tạo lịch công chuẩn | `SEVAGO_RECORD.create` mode `create`, full page |
| CAL-DETAIL | `CODE · name · Vn` | mode `view` (label/value, no disabled inputs) |
| CAL-EDIT | Chỉnh sửa | mode `edit`, only `SCHEDULED`; code and version read-only |
| CAL-VERSION | Nâng phiên bản | mode `create` with `baseId`; Active only; copies the configuration; reason required (max 255) |
| CAL-HISTORY | Lịch sử phiên bản | related Shared Embedded Table in Detail (read-only context, count in the section title, hug height); row opens that version |
| CAL-CONFIRM | Hủy phiên bản / Ngừng sử dụng / Kích hoạt lại | `SEVAGO_RECORD.dialogs().ask`; optional reason; blocked deactivate lists the linked shift types |
| CAL-STATE | Loading / Empty / Error (Thử lại) / No permission / Validation | Content-level states; shell and sidebar stay |

Header: `Thêm mới` (F2, admin only) and `Demo Controls` (role, scenario, fail next save).
Record footer: `Hủy` (Esc) and `Lưu` / `Xác nhận nâng phiên bản` (F8).

## 2. List columns

| Key | Label | Type |
| --- | --- | --- |
| code | Mã lịch | text, pinned |
| name | Tên lịch công chuẩn | text |
| companies | Pháp nhân áp dụng | multiselect tags |
| blocks | Khối áp dụng | multiselect tags |
| version | Phiên bản | text `Vn` |
| effective | Ngày hiệu lực | date |
| status | Trạng thái | status tag |
| hours | Giờ chuẩn T2–CN | text `8.0 · 8.0 · …` |
| total | Tổng giờ tuần cơ sở | number, 1 decimal |
| rotating | Luân phiên | text `Có · CN` / `Không` |
| linked | Loại ca liên kết | integer |

Row actions by status: Mở chi tiết (all), Chỉnh sửa / Hủy phiên bản (Scheduled),
Nâng phiên bản / Ngừng sử dụng (Active), Kích hoạt lại (Inactive). Destructive actions stay in More.

## 3. Field mapping (data dictionary §6)

| Field | Control | Rule |
| --- | --- | --- |
| `calendar_code` | text, max 20 (D06) | Required; uppercased; `^[A-Z0-9_-]+$`; unique case-insensitive; locked after create |
| `calendar_name` | text, max 150 | Required |
| `applied_company_ids` | multiselect | Required, at least one; narrowing may not drop a linked, non-inactive shift type (BR-03) |
| `target_block` | multiselect | Optional (D07); options filtered by selected companies; invalid blocks are pruned |
| `effective_date` | date | Required; default = next payroll period start from the Mock period service; may not fall in a locked period; in version mode must be after the base version |
| `version_label` / `status_label` | read-only | System |
| `change_reason` | textarea, max 255 | Required in version mode |
| `mon_hours`…`sun_hours` | `customnumber`, 1 decimal, unit `h`, 0–24, step 0.5 (D01, D14) | Required |
| `mon_exempt`…`sun_exempt` | checkbox | Disabled and forced false on a 0h day (BR-12) |
| `is_rotating` | switch | — |
| `rotating_days` | checkbox group | At least one day when rotation is on |
| `rotation_rules[]` | per-day card: hours 0.5–24, `active_weeks_4` (1–4), `active_weeks_5` (1–5) | Each scenario needs at least one occurrence; payload keeps only rules of selected days (D15) |

"Lần" means the n-th occurrence of that weekday **in the payroll period**, not the calendar
week of the month (D04). The page shows "Tổng giờ tuần cơ sở"; it does not compute a period
total (D11).

## 4. Lifecycle (§8) and permissions

| From | Action | To |
| --- | --- | --- |
| — | Create, date in the future | SCHEDULED |
| — | Create, date reached and period open | ACTIVE |
| SCHEDULED | Edit (date moved to an open period) | ACTIVE (previous Active → ARCHIVED) |
| SCHEDULED | Effective date arrives (Mock job `promote()` on read) | ACTIVE (previous Active → ARCHIVED) |
| SCHEDULED | Hủy phiên bản | CANCELLED (kept, not deleted) |
| ACTIVE | Nâng phiên bản | new SCHEDULED/ACTIVE version; at most one Scheduled per code (D08) |
| ACTIVE | Ngừng sử dụng (no Active/Scheduled linked shift type) | INACTIVE |
| INACTIVE | Kích hoạt lại | ACTIVE |

Roles in Demo Controls: `admin` (C&B, full), `manager` (read only, rows of unit PN-HN only),
`none` (no feature permission → content-level denied state). The Mock repository also returns
`403` for writes by non-admin roles and for direct updates of non-Scheduled versions.

## 5. Mock vs API

| Concern | Prototype | Real system |
| --- | --- | --- |
| Calendars, versions, audit | `SEVAGO_ATTENDANCE_CALENDAR_DATA` in memory, reset on reload | Calendar service + Audit Log |
| Companies, blocks | Mock catalog (PN-HCM, PN-HN, PN-DN, CN-CT) | Organisation service |
| Payroll periods / locks | Mock: 25th start, locked up to 2026-11-24 (CN-CT 2026-12-24) | Payroll period service (D10) |
| Linked shift types | Mock list per code | Shift Type service (US-02 architecture, D02) |
| Auto transition | `promote()` on read | Server job |
| Permission | Demo role switch | Permission service; backend must enforce |
| Period calculation, holidays | Not implemented | Calendar Engine / Attendance module |

## 6. Mapping CAL-01…CAL-13

| CAL | Requirement | Status |
| --- | --- | --- |
| CAL-01 | List / detail of calendars and versions | Implemented |
| CAL-02 | Create V1 | Implemented |
| CAL-03 | Weekly hours T2–CN | Implemented |
| CAL-04 | Exemption per day | Implemented |
| CAL-05 | Rotation for one or more days | Implemented |
| CAL-06 | Live rule explanation | Implemented (preview per card) |
| CAL-07 | Edit Scheduled | Implemented |
| CAL-08 | Version an Active calendar | Implemented |
| CAL-09 | Linked shift types and impact | Implemented (Mock data) |
| CAL-10 | Cancel Scheduled | Implemented |
| CAL-11 | Deactivate / reactivate | Implemented |
| CAL-12 | Auto status change, history, audit | Implemented in Mock (`promote()`, `history`) |
| CAL-13 | Period calculation by version and company | Not implemented: Calendar Engine |

## 7. Test mapping TC01…TC24

`tests/attendance-standard-calendar.cjs`. TC12, TC18, TC19 are NOT RUN (engine/service
outside the prototype). Results are written to `tests/attendance-standard-calendar-results.json`.

## 8. BA decisions D01–D17 (prototype choice, not a business rule)

| ID | Question | Prototype |
| --- | --- | --- |
| D01 | 12h (BRD) or 24h (FSD) | 0–24h per FSD |
| D02 | Link via Shift Type or Shift | Via Shift Type (US-02) |
| D03 | Mid-period effective date, recalculation | Allowed if the period is open; no frontend recalculation |
| D04 | Period with fewer than 4 / more than 5 occurrences | Not handled; engine |
| D05 | Exemption on a rotating day with 0h base | Not granted |
| D06 | Code length 20 or 100 | 20 (US-02) |
| D07 | Block optional multi or required | Optional multi (US-01) |
| D08 | Active already has a Scheduled | Blocked; dialog opens the existing Scheduled |
| D09 | Deactivate condition (shift types and/or staff) | Shift types Active/Scheduled only |
| D10 | Default date / company period / fallback | Mock period service; no hard-coded date |
| D11 | Weekly base vs period total | Only "Tổng giờ tuần cơ sở" |
| D12 | Fallback time frame on OFF day | Not implemented |
| D13 | ALL as special value or snapshot | Snapshot of company IDs |
| D14 | Hour step | 0.5 |
| D15 | Keep rules when rotation is toggled | Draft kept on the page; payload sends active rules only |
| D16 | Reason for cancel/deactivate, audit view | Optional reason; history visible in Detail |
| D17 | Modal vs full page | Full page (project design system) |

## 9. UI rules (UI fix, 2026-12-22)

- Layout from Master Layout only: content `0 8px 8px`; Page Header, Table, Form Section and
  Sticky Footer at x=228, width 1204 at 1440×900, footer 8px from the bottom, the same as
  Master Table Demo and Master Record Demo.
- All inputs, including dialog reason and Demo Controls, are `SEVAGO_FORM_FIELDS` (32px).
  Switch uses `onLabel` / `offLabel` so its label is not repeated; the exemption checkbox is `bare`.
- No BA document text, User Story, decision ID or "Mock" label on screen. Input help appears
  only when the field is editable.
- Related tables (Loại ca liên kết, Lịch sử phiên bản) pass `id` per row so row numbers are 1…n.

## 10. Deviations from the HRM document

- Page header 48px / title 16px per the project Master Layout, not 56px / 20px from the HRM
  document.
- No shared Access Denied component exists; a content-level denied state is used.
- No "Hour" numeric preset in STD-NUM-001; `customnumber` (1 decimal, unit `h`) is used.
