# Keyboard Shortcuts — Report, 2026-12-22

Spec: [Shared Keyboard Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22).
Checkpoint before changes: `backups/checkpoint-shortcuts-20261222` (git-ignored).

## Audit before the change

- Only one page-level shortcut existed: Ctrl/⌘+S inside the Master Record section (own listener).
- Master Table: own keys in its iframe (arrows, Home/End, copy, Tab exit, F2/Delete read-only
  message). Its help text wrongly said Tab moves between cells; corrected (text only).
- Modal portal, form fields and pickers handle Esc/arrows themselves. No Button had a badge.

## Updated

| Area | Change |
| --- | --- |
| Shared Button (`SEVAGO_RECORD.button`, any `<button data-shortcut>`) | Badge, `aria-keyshortcuts`, tooltip, scope, permission |
| Master Record engine (all record pages) | Bottom Action Bar Hủy Esc / Lưu F8 (+Ctrl/⌘+S), View: Chỉnh sửa F4, Back Esc; old Ctrl+S listener removed |
| Editable Detail Table | Thêm dòng Ctrl/⌘+Enter, only with focus in the table |
| Master Record Demo | Thêm mới F2 |
| Form Fields Demo | Private button copy replaced by the shared Button; Kiểm tra dữ liệu F8 |
| Modal portal | Forwards keys to the manager so modal Buttons work |
| Bags page | Thêm Bag F2 (Button stays disabled: no create flow exists, key is blocked the same way) |
| Component → Keyboard Shortcuts Demo | New page, all keys work |

## Not updated (reason)

- Master Table Demo: primary is "Demo Controls", not a create action.
- Master Table toolbar/grid: own document and keys; must not be overridden.
- Factory Monitor 1 / 2, Production Overview, Dashboard: no Create/Edit/Save action in the
  header; FM2 is a separate React iframe. No shortcut imposed.
- Bag Weighing: primary is "Cân Bag" (disabled, not a create action); no mapping in the standard.
- Returns, Print Rejections: no Create/Edit/Save action in the header.

## Tests (fresh, 2026-12-22, local `http://127.0.0.1:5173`, Chrome headless)

- `tests/keyboard-shortcuts.cjs` 12/12: badge spec, F2/F8/Esc in Master Record with validation
  and confirmation, Esc back from View, Ctrl/⌘+Enter only in the table, Master Table F2/F4 not
  overridden, demo F2/F4/permission/disabled/loading/key hold/IME/conflicts, modal scope and focus
  return, page change, tablet touch, 1440/1024/768.
- `form-fields-demo` 15/15 (menu list now includes the new page), `form-fields-standard` 6/6,
  `form-fields-migration` 27/27, `master-record-update391` 23/23.
- Regression 91 suites: 42 pass. All 49 failing suites fail identically on the pre-change
  checkpoint build (same pass/fail counts), so no regression. They are pre-existing.

## Limitations

- Tested in Chrome only (macOS). Safari/Edge/Windows behaviour checked by the reserved-key list,
  not by running those browsers. Vietnamese IME tested by simulated composition events.
- Touch: badges hidden by `hover:none and pointer:coarse`; tested with Playwright touch emulation.

## Component Handoff

Published to `LongProduct/sevago-component-handoff` commit `15bbc28`; live SHA-256 equals the
tested file. Extended D-01 Button and A-10 Business Action Group; added G-01 Keyboard Shortcuts &
Navigation, G-02 Master Record / Bottom Action Bar, G-03 Editable Table / Keyboard Interaction;
the existing "Phím tắt" view gained the application keys (Master Table keys kept).
`tests/keyboard-shortcuts-handoff.cjs`: 10/10 locally and on the live URL.
Pre-existing, not part of this task: `form-fields-handoff` "exact production source" fails on the
live file before and after this sync (Form Fields migration of 2026-12-21 not yet synced).
