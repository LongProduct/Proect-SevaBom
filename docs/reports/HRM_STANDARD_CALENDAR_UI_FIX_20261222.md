# HRM · Quản lý chấm công — UI fix report, 2026-12-22

Scope MODULE_ONLY. Reference: Master Table Demo, Master Record Demo, Form Fields Demo.
Checkpoint: `backups/checkpoint-hrm-uifix-20261222/`. No shared component, business rule,
API, permission or Handoff change. Nothing committed or published.

## Root cause of the padding

`src/modules/attendance.js` created `section.sm-content.att-content` without the Master
Layout class. `src/shell.css` then applied the shell default
`--sevago-main-content-padding: 0 16px 16px` (rule `.sevago-module-host .sm-content`). Master
Table Demo and Master Record Demo use `.sm-content.sevago-data-content`, which sets `0 8px 8px`
(`src/shell.css`, rule `.sm-content:is(.sevago-data-content,…)`). Fix: add
`sevago-data-content` and use `.sevago-config-page` for each page; no padding in module CSS.

## Before / After (computed, 1440×900)

| Item | Before | After | Master Demo |
| --- | --- | --- | --- |
| `.sm-content` class | `sm-content att-content` | `sm-content sevago-data-content att-content` | `sm-content sevago-data-content` |
| `.sm-content` padding | `0 16px 16px` | `0 8px 8px` | `0 8px 8px` |
| `.sm-content` display | block | flex | flex |
| Page Header x / width | 236 / 1188 | 228 / 1204 | 228 / 1204 |
| Title | 16px / 600 / 24px | same | same |
| Table x / width | 236 / 1188 | 228 / 1204 | 228 / 1204 |
| Form Section x / width | 236 / 1188 | 228 / 1204 | 228 / 1204 |
| Sticky Footer y / height / bottom gap | 826 / 58 / 16px | 834 / 58 / 8px | 834 / 58 / 8px |
| Field control height | 32 | 32 | 32 |
| Switch label | shown twice | once (`onLabel` / `offLabel`) | once |
| Dialog reason, Demo Controls | raw `textarea.control`, `select.control` | `SEVAGO_FORM_FIELDS` | `SEVAGO_FORM_FIELDS` |
| Related table row numbers | `2, 2` / `3, 3, 3` | `1, 2` / `1, 2, 3` | `1…n` |
| BA / technical text on UI | US-01/02, D06, D07, D09, D16, "Dữ liệu Mock", "Mock" in data labels | none | none |
| Input help on read-only fields | shown in Detail / Version | only on editable fields | — |
| Module CSS | copied workspace, sidebar and placeholder rules | content arrangement only | — |

1280×720 and 1024×600 (expanded and collapsed sidebar 56px): padding `0 8px 8px`, no page or
content horizontal scroll, controls 32px, footer 8px from the bottom.

## Files

`src/modules/attendance.js`, `src/modules/attendance.css`, `src/modules/attendance-calendar-page.js`,
`src/modules/attendance-calendar-data.js` (display labels only), `tests/attendance-standard-calendar.cjs`,
docs (module README, page specification, CHANGELOG), generated HTML via `python3 build.py`.

## Tests (fresh)

- `tests/attendance-standard-calendar.cjs` at 2026-12-22T07:32Z: **25 PASS / 0 FAIL / 3 NOT RUN**
  (TC12, TC18, TC19 need Calendar Engine / payroll service). Two new UI tests: Master Layout
  geometry; Form Fields labels, no BA/Mock text, related row numbers, dialog fields.
- Regression: master-record-update391 23/23, form-fields-demo 15/15 PASS. launcher-component
  and shared-app-launcher-update24 fail with the same results as the baseline before HRM work.
- Visual check of every page at 1440×900, 1280×720, 1024×600 (list, create, rotation,
  multiselect dropdown, validation, detail, linked, history, edit, version, dialogs, placeholder,
  collapsed sidebar).

## Remaining notes

- Required selects in Demo Controls show the shared clear button (Form Fields behaviour).
- Code column is plain text like the other business lists; Master Table Demo styles its demo
  code as a link. Not changed.
