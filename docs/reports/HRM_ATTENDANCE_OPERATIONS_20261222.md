# HRM · Chấm công — Operational pages (2026-12-22)

Scope MODULE_ONLY. Source: `SEVAGO_HRM_7.3_Quan_Ly_Cham_Cong.md`. Checkpoint before edits:
`backups/checkpoint-hrm-full-20261222/`. Nothing committed, published or pushed.

## Delivered

| Area | Delivered (Mock) |
| --- | --- |
| 02 Attendance data | Raw logs (append-only, default sort newest first, unmapped ID shown), devices (enable/disable sync), manual sync with 60 s dedup, Bảng 2 daily rows with hours / leave / KL / late / forgot / 8 OT columns, effective shift and calendar version |
| 03 Shift management | Roster list, create (copy previous week), 8-column weekly grid (employee + Mon–Sun), save draft, publish checks, delete draft, published read-only with transfer overlay; shift transfer TEMPORARY/PERMANENT, overwrite, end, cancel |
| 04 Registrations | Leave, business trip, OT (manager confirmation), forgot punch, supplement, maternity/child care: create, edit, delete, bulk create, selection delete, export |
| 05 Exceptions | Forgot punch mapping, supplement FULL vs ACTUAL_HOURS, child care +1h, maternity TS |
| 06 Processing | Manual edit with reason, undo with reason, recalc by selection / filter / full period, row lock / unlock, period close / reopen, audit history per row |
| 07 Summary | Per-employee period summary from Bảng 2 (Tạm tính / Đã chốt công), export |
| 08 Permission & notification | Five Mock roles with data scope, 403 denied state, notifications with dedup and failure without rollback |

## Fresh test results (2026-12-22, dev server 127.0.0.1:5173)

| Suite | Result |
| --- | --- |
| `tests/attendance-operations.cjs` | **31 PASS / 0 FAIL / 3 NOT RUN** (TMK-14 import, TMK-18 unit history, TMK-24 legacy data) |
| `tests/attendance-standard-calendar.cjs` | 25 PASS / 0 FAIL / 3 NOT RUN (unchanged) |
| `master-record-update391` | 23 / 23 |
| `form-fields-demo` | 15 / 15 |
| `numeric-components` | 23 / 23 |
| `form-fields-standard` | 6 / 6 |
| `launcher-component` | 6 pass / 3 fail — same as baseline before this task |
| `shared-app-launcher-update24` | 4 / 4 fail — same as baseline |
| `app-launcher-hotfix371`, `manufacturing-execution`, `launcher-drawer` | exit 1 — same as baseline (pre-existing) |

TMK covered: 01–13, 15–17, 19–23 (TMK-10 together with TMK-04). UI checks: Master Layout padding
`0 8px 8px` on all six pages, 36px rows, selection action, Master Record edit with required
reason, F2 / Esc keyboard, roster validation in Editable Lines, empty / error / denied states,
Demo Controls role switch, responsive 1280×720 and 1024×600 without page overflow.

## Component Gaps (not changed; reported for decision)

| ID | Component | Gap | Workaround in module |
| --- | --- | --- | --- |
| CG-ATT-01 | Master Table | No XLSX import reader (export only) | Import not offered |
| CG-ATT-02 | Editable Lines | No select column (all editable cells are text inputs) and no fixed-row mode (Add / Delete row always shown) | Shift codes typed and validated against the shift list; record validation rejects added/removed rows |
| CG-ATT-03 | Shared Header | Notification bell has no module feed / read state | Notifications kept in the Mock service only |
| CG-ATT-04 | Master Record | Read-only fields in edit mode always show help "Chỉ xem" | Accepted (shared behaviour) |

## Open BA points

- Configuration screens (Loại ca, Ca làm việc, Thiết lập chấm công, Ngày Lễ / Tết, Chuyên cần,
  Chính sách tính công) do not exist in this repository although the brief says configuration is
  complete. The engine uses a read-only Mock catalog. Needs a decision.
- D15 (new): 0 punches + no leave → KL = required hours and Quên chấm công flag.
- D07 late boundary, D06 OT rounding, D08 summary columns, D12 device fields, D14 notification
  channels remain unconfirmed; values used are Mock and isolated in the service.

## Limitations

Mock only: no backend, persistence across reloads, payroll or HR master. Demo Controls are
session-only. Trang chủ stays "Chưa triển khai" (no confirmed KPI).
