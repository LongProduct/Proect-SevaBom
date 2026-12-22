# HRM · Lịch công chuẩn (Phase 01) — Implementation Report, 2026-12-22

Scope MODULE_ONLY. Sources: `SEVAGO_HRM_Redesign_Phase_01_Implementation.md`,
`SEVAGO_HRM_Cau_Hinh_Lich_Cong_Chuan.md`. Checkpoint before edits:
`backups/checkpoint-hrm-calendar-20261222/` (git-ignored). Nothing committed or published.

## 1. Files, pages, routes

New: `src/modules/attendance.js`, `attendance-calendar-data.js`, `attendance-calendar-page.js`,
`attendance.css`, `tests/attendance-standard-calendar.cjs`, `docs/modules/attendance/**`, this report.
Changed: `build.py` (new sources), `src/shell.js` (definition replaces catalog entry with the
same ID), `src/shared-record.js` (optional `title`), `CHANGELOG.md`, `docs/README.md`,
`docs/modules/MODULE_ARCHITECTURE.md`, `docs/components/SHARED_COMPONENTS.md`,
`docs/handoff/WEEKLY_RELEASE.md`. Generated: `index.html`, `SEVAGO_Advanced_Data_Table.html`.
Route: `#/apps/attendance/standard-calendar` (default page of module `attendance`).

## 2. Shared components

Reused: Shell + Shared Sidebar, `createDataPage`, `createTable` (Master Table, row actions,
status tag), `SEVAGO_RECORD` (create/view/edit, slots, related tables, sticky footer,
dialogs, states), `SEVAGO_FORM_FIELDS` (customnumber, checkbox, switch, checkboxgroup),
Keyboard Shortcuts (F2, F8, Esc), Toast. Gaps: no Access Denied component, no "Hour"
numeric preset, `onRelated` returning `null` crashes the engine on update (worked around on
the page; documented).

## 3. Test results (fresh run 2026-12-22T07:20Z, http://127.0.0.1:5173, Chrome headless)

`node tests/attendance-standard-calendar.cjs` → **23 PASS / 0 FAIL / 3 NOT RUN**.
Default viewport 1440×900; responsive checks at 1280×720 and 1024×600.

| TC | Result | Evidence |
| --- | --- | --- |
| TC01, TC07, TC09 | PASS | Total 40.0h; V1 SCHEDULED; exemption disabled on 0h days |
| TC02 | PASS | Preview "lần 2, 4" / "lần 2, 5", payload rule `{sun,[2,4],[2,5],8}` |
| TC03 | PASS | Two cards; Saturday 4h, Sunday 8h stored independently |
| TC04 | PASS | Save blocked; error on `rotating_days`, then on `rule_sun_5` |
| TC05 | PASS | 25h and −1h rejected; empty date message |
| TC06 | PASS | `lc-sx01` → "Mã lịch công chuẩn LC-SX01 đã tồn tại" |
| TC08 | PASS | Date 22/12/2026, PN-HCM → ACTIVE |
| TC10, TC23 | PASS | Code/version read-only; 44.0h; date moved to today → ACTIVE |
| TC11 | PASS | Reason required; V1 ACTIVE + V2 SCHEDULED; at V2 date V1 ARCHIVED + V2 ACTIVE |
| TC12 | NOT RUN | Mid-period split by Calendar Engine |
| TC13 | PASS | Removing PN-HN lists LCA-VP-HN |
| TC14 | PASS | Dialog lists LCA-SX-01, LCA-SX-02; LC-BL01 deactivated and reactivated |
| TC15 | PASS | "22/12/2026 đã bị khóa kỳ công … Cần Thơ" |
| TC16 | PASS | LC-SX01 V3 CANCELLED, V2 ACTIVE |
| TC17 | PASS | Direct update of ACTIVE/ARCHIVED → 403 |
| TC18 | NOT RUN | Company-specific period / group fallback (payroll service) |
| TC19 | NOT RUN | Holidays, leap year (Attendance engine) |
| TC20 | PASS | Failed save writes nothing, keeps the draft; retry saves |
| TC21 | PASS | History has 2 entries after edit; Detail shows Lịch sử phiên bản |
| TC22 | PASS | Manager sees PN-HN rows only, no create/edit; `none` → denied state, shell kept |
| TC24 | PASS | + Version on LC-SX01 V2 blocked, opens V3 |

Also PASS: list columns / 36px rows / search, empty and error + retry, F2 / Esc / F8,
no horizontal page scroll and 32px fields at 1280×720 and 1024×600.

Bugs found and fixed during the test: missing icon `block` broke Detail (now `pause`);
rotation hours stored as text (now numbers); empty related table returned `null` (now an object);
no automatic Scheduled → Active transition (Mock `promote()` added).

## 4. Regression (fresh, same server)

master-record-update391 23/23, form-fields-demo 15/15, numeric-components 23/23 PASS.
module-shell, launcher-component, launcher-drawer, app-launcher-hotfix371,
shared-app-launcher-update24, manufacturing-execution fail with the same messages as the
baseline taken before this work (pre-existing; not caused by this change).

## 5. Open items

BA decisions D01–D17: see the page specification §8. Not implemented: Calendar Engine
(CAL-13, TC12, TC18, TC19), real APIs and permission service.

## 6. Handoff

Release Candidate: Master Record optional `title` added to Ready for Release in
`docs/handoff/WEEKLY_RELEASE.md`. Chưa publish, chờ đợt tổng hợp tuần.
