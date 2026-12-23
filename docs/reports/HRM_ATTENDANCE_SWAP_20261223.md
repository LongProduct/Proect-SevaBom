# Report — Chấm công · 7.3.18 Hoán đổi ngày làm bù, 2026-12-23

Spec: [SWAP_SPECIFICATION](../modules/attendance/configuration/SWAP_SPECIFICATION.md). Mock frontend only.
Checkpoint before edits: `backups/checkpoint-swap-20261223/`.

## Files

- `src/modules/attendance.js` — sidebar label "Ngày lễ & Làm bù".
- `src/modules/attendance-config-data.js` — swap data, validation, soft warning, lifecycle, history,
  `engineSwap`; priority row "Xác lập ca".
- `src/modules/attendance-config-page.js` — tabs, list spec, record, dialogs, Năm filter.
- `src/modules/attendance-ops-data.js` — engine B3 (SHIFT_SWAP + collective layer), `employeesByShiftTypes`,
  `notify` export, warnings in roster check / Điều chuyển ca, roster create fix.
- `src/modules/attendance-ops-page.js` — generic `scope` slot for config tabs, `relatedTable` / `reload`
  passed to config pages, warning toast after Điều chuyển ca.
- `tests/attendance-swap.cjs` (new), `tests/attendance-configuration.cjs` (sidebar label updated).
- Generated `index.html`, `SEVAGO_Advanced_Data_Table.html` by `python3 build.py`.

## Fresh results (2026-12-23, http://127.0.0.1:5173)

- `python3 build.py`: OK.
- `tests/attendance-swap.cjs`: 20 PASS · 0 FAIL · 5 NOT RUN (API server-side, push delivery, Đơn Về sớm,
  Đơn Thay thế ca UI, holiday company scope).
- `tests/attendance-configuration.cjs`: 33 / 0 / 5. `tests/attendance-standard-calendar.cjs`: 25 / 0 / 3.
- `tests/attendance-operations.cjs`: 41 / 1 / 3 — TMK-21 fails identically on the committed HEAD (4adcdf0)
  in a separate worktree: the test resets the Mock before overriding the date, so with the real clock at
  23/12/2026 a row for NV012 on 23/12 has no shift. Pre-existing, date-dependent, not changed here.
- `tests/master-record-update391.cjs`: pass.

No commit, no push, no Handoff update.
