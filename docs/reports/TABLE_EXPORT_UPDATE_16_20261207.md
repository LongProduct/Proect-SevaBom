# Update 16 — Shared Table Export

2026-12-07 · GLOBAL_SHARED · Master Table Toolbar.

## Page review

| Page | Before | Now |
| --- | --- | --- |
| Master Table Demo | More → CSV | Toolbar Export |
| Quản lý từ chối In | Header "Xuất Excel từ chối IN" + More | Toolbar Export (plain list, same 18 columns) |
| Danh sách bag | Header "Xuất Excel phân công bag" + More | Header button kept as a named business export; Toolbar Export for the list |
| Cân Bag, Đổi trả | No export | Still off; no verified export requirement |

The Bag business export currently writes the same 56 list columns. No template was found in the
repository, so whether it is a plain list export needs business confirmation.

## Implementation

`src/grid.js` (`export` option, popover, `api.setExport`), `src/shared-data-page.js` (button),
`src/grid.css`, the two pages and the demo. The existing XLSX writer and CSV code are reused. The
legacy bootstrap without the shared toolbar keeps CSV in More.

## Verification (Chrome)

- `tests/shared-table-export-update16.cjs`: 9 PASS / 0 FAIL; file contents are parsed.
- Print Rejections and Bag business files before / after, with and without search: byte-identical.

## Not implemented

- XLSX cells are text (leading zeros safe); numbers and dates are not typed cells.
- No server-side export: only records loaded in the browser. "All" is disabled for a partial source.
- 10,000 × 50 cells took about 3 seconds and 76 MB (uncompressed writer); the page waits meanwhile.
- CSV still prefixes values starting with `= + - @` with an apostrophe, including negative numbers.

Checkpoint: `backups/checkpoint-table-export-update16-20261207-113009`. No commit, push or deployment.
[Evidence](../handoff/validation-artifacts/table-export-update16/).
