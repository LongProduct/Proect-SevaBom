# Update 12 — Shared Table Footer & Pagination

2026-12-07 · GLOBAL_SHARED · `footer.grid-footer`.

## Implementation

Runtime change: `src/grid.css` only. The existing footer / pagination rules are edited in
place; no page override, markup or JavaScript change.

| Property | Before | After |
| --- | --- | --- |
| Footer height / min-height | 48px | 40px, `box-sizing: border-box` |
| Footer padding | `10px 0 0` | `8px` |
| Footer width | auto (stretch) | 100% |
| Pagination area | 32px | 24px |
| Page buttons | 28×28px | 28×24px (width unchanged) |
| Page Size | 100×28px | 100×24px (width unchanged) |

The footer's horizontal scrollbar is hidden and vertical overflow stays hidden at every
width. It still scrolls horizontally on narrow tables; a classic scrollbar would otherwise
take its height out of the 24px control line.

## Measurements

Chrome headless, 1728 / 1440 / 800 / 390px wide, 1000px high: Master Table Demo, Bags, Bag
Weighing, Print Rejections, Returns and the legacy grid (24 states), old and new CSS built
from the same source snapshot. All checks pass in every state: footer 40px / 8px /
border-box / full width; controls 24px on one vertical center; count left, pagination right;
no vertical overflow; no gap above the footer; footer bottom unmoved; table viewport exactly
+8px with unchanged width and top; typography, colors, counts, page list, Page Size options
and control widths identical; no JavaScript errors.

At 390px the controls do not fit (already true before); the 8px side padding makes that
horizontal scroll range 16px longer.

## Regression

New `tests/shared-footer-update12.cjs`: 8 PASS / 0 FAIL (six pages at three widths; page
navigation, Page Size, record / range count and selection bar; classic scrollbars).

The same 23 existing suites ran on isolated copies with the old and the new CSS: 216 passing
groups on both sides and identical failures:

- `returns-page`, `print-rejections`: stop at a 56px page-title assertion while the snapshot
  used the 40px title of Update 02; unrelated to the footer.
- `launcher-component` (2): same tab / Manufacturing comparison assertions on both copies.
- `module-shell` (2): the geometry case cannot run in an isolated copy (it needs
  `/backups/pre-multi-module`), the second is the standalone `file://` case. Its expected
  footer / table delta was updated (footer -8px, table +8px) and confirmed by measuring both
  pages directly on the real build: table `-4,-12,8,24`, footer `-4,12,8,-8`.

The final repository build was checked again: `shared-footer-update12` 8 / 0; generated
`index.html` and `SEVAGO_Advanced_Data_Table.html` identical. Both HTML handoffs contain the
new footer (runtime audit 40px / 8px / 24px); portal 11 / 0, interactions 13 / 0.

## Limits

No Figma node or image was available for this request; the written values were applied. Page
button width is therefore kept at 28px. Chrome only. No commit, push or deployment.

[Evidence](../handoff/validation-artifacts/table-footer-update12/).
Checkpoint: `backups/checkpoint-footer-update12-20261207-095803`.

## Update 14 — padding

2026-12-07. `.grid-footer` padding 8px → `8px 0 0` in `src/grid.css`; no page override.
Height 40px, width 100% and 24px controls stay. Content is centered in the 32px area below
the top padding; Record Count and Page Size align with the table's left / right edges.
`tests/shared-footer-update12.cjs` (expectations updated): 8 PASS / 0 FAIL. Table viewport
unchanged. Values for padding and insets in the sections above describe Update 12.
