# Update 15 — Adaptive Row Actions

2026-12-07 · GLOBAL_SHARED · Shared Row Actions Cell.

## Implementation

| File | Change |
| --- | --- |
| `src/grid.js` | `rowActions` configuration, rendering, More Menu and `api.setRowActions`; fixed 46px assumptions replaced by the configured width |
| `src/grid.css` | Row action button and destructive menu item styles |
| `src/shared-data-page.js` | Shared icons made available to the Actions column |
| `src/modules/playground-page.js` | Table Features → Row Actions demo |

The existing Dropdown Menu is reused. No business page configures `rowActions`, so each keeps
its "Mở chi tiết" action and callback; its icon is now the 16px shared icon (was an 18px SVG).

## Decisions

- Width follows the page configuration, not the visible records, so filters, paging or
  permissions never move the column.
- With fewer actions than slots, icons start from the left so the first action stays aligned.
- A destructive action is never a Primary Action when More is shown.
- The More Menu closes when the table scrolls, because its row moves away.

## Verification (Chrome)

- `tests/shared-row-actions-update15.cjs`: 11 PASS / 0 FAIL.
- 35 existing suites, old and new build: 319 passing groups on both, same failures on both:
  `grid-acceptance`, `grid-edge-cases`, `grid-final`, `manufacturing-execution`,
  `factory-monitor-2`, `launcher-component`, `module-shell`.
- Generated HTML files identical; handoff portal 11 / 0, interactions 13 / 0.

No commit, push or deployment. [Evidence](../handoff/validation-artifacts/row-actions-update15/).
Checkpoint: `backups/checkpoint-row-actions-update15-20261207-111002`.
