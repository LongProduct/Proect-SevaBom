# Update 19 — Shared Table Loading State

2026-12-07 · GLOBAL_SHARED · Shared Loading Spinner & Table Loading State.

## Implementation

| File | Change |
| --- | --- |
| `src/shared-loading.js` (new), `build.py` | One spinner + text component, bundled before the table |
| `src/grid.js` | Loading state uses it; Refresh no longer switches a table with records to the loading state |
| `src/grid.css` | Spinner styles; state overlay starts below the group header band |
| `src/shared-data-page.js`, four MES pages | Page loading text replaced by the shared component |
| `src/modules/playground-page.js` | UI States: "Initial Loading" |

Loaders, request de-duplication, error and retry are unchanged. Because the table stays usable while
refreshing, the scroll position is now read when the data arrives instead of when Refresh starts.

## Notes

- The old state overlay (loading, empty, error) covered part of the column header on tables with a
  visible group band; this is fixed for all three states.
- MES pages create their table after the first data request. Until then Page Header and Tabs are
  visible with the spinner at the future table body; Toolbar, Column Header and Footer do not exist yet.
- The legacy bootstrap has no Refresh button, so its refresh shows only the completion message.
- No reference image was received; the written values were applied. Arc length (28%) and text color
  were not specified.

## Verification (Chrome)

- `tests/shared-loading-update19.cjs`: 7 PASS / 0 FAIL.
- __REG__

Checkpoint: `backups/checkpoint-loading-update19-20261207`. No commit, push or deployment.
[Evidence](../handoff/validation-artifacts/table-loading-update19/).
