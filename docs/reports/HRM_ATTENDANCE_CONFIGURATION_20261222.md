# HRM Chấm công — 5 configuration pages (2026-12-22)

Source: `SEVAGO_HRM_05_Cau_Hinh_Cham_Cong.md`. Scope: MODULE_ONLY, frontend Mock. Checkpoint before edits:
`backups/checkpoint-hrm-config-20261222/`. Nothing committed; Component Handoff not touched.

## Delivered

| Page | Status |
| --- | --- |
| Loại ca | List (1 row / code), create, version lifecycle (upgrade, edit draft/scheduled, publish, publish now, delete draft, cancel scheduled, deactivate, reactivate), history, linked shifts |
| Ca làm việc | List, create/edit (UC-01), live hours, generated read-only Thiết lập giờ chấm công, deactivate/activate, conditional delete |
| Ngày Lễ / Tết | List, create/edit/delete, duty Loại ca switch, overlap and lock checks, open-period recompute |
| Chính sách tính công | Read-only: per Loại ca version effective today + UC-06.1 precedence (D01) — **not production-ready** |
| Chuyên cần | Sample UC01 tiers + trial on current period, no money written anywhere (D06–D09) — **not production-ready** |

Engine integration: `SEVAGO_ATTENDANCE_OPS` resolves Loại ca per work date/version, shifts and holidays from
`SEVAGO_ATTENDANCE_CONFIG`; Lịch công chuẩn "Loại ca liên kết" reads the same service.

## Files

- New: `src/modules/attendance-config-data.js`, `src/modules/attendance-config-page.js`,
  `tests/attendance-configuration.cjs`, `docs/modules/attendance/configuration/PAGE_SPECIFICATION.md`, this report.
- Changed: `src/modules/attendance-ops-data.js` (config delegation, versioned type lookup, `shiftUsage`,
  `refreshDates`, reset), `src/modules/attendance-ops-page.js` (config tab hook, function permissions, related
  table open), `src/modules/attendance-calendar-data.js` (linked types), `src/modules/attendance.js` (5 pages
  wired, placeholders removed), `build.py` (2 module files), docs README / module README / ops spec / CHANGELOG.
- No shared component, shell, sidebar order, padding or route changed.

## Test results (fresh run 2026-12-22, `http://127.0.0.1:5173`, Chrome headless)

| Suite | Result |
| --- | --- |
| `attendance-configuration.cjs` | 33 PASS / 0 FAIL / 5 NOT RUN |
| `attendance-operations.cjs` | 31 PASS / 0 FAIL / 3 NOT RUN |
| `attendance-standard-calendar.cjs` | 25 PASS / 0 FAIL / 3 NOT RUN |
| `master-record-update391.cjs` | 23 / 23 |
| `form-fields-demo.cjs` | 15 / 15 |
| `form-fields-standard.cjs` | 6 / 6 |
| `numeric-components.cjs` | 23 / 23 |

NOT RUN (configuration): server-side RBAC, 00:00 scheduler job, D02 manual OT ranges, D06/D07 Chuyên cần money,
D08 pro-rata / probation / security rules.

## Open decisions

D01–D10 from the source, plus D16 (DRAFT vs BR-09), D17 (`company_id` on Ca làm việc), D18 (per-type OT
thresholds not split in engine). Component gap CG-ATT-05 (no Master Record `time` field type).
