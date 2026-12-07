# Update 21 — Master Table Search Optimization

2026-12-07 · GLOBAL_SHARED · Shared Table Search.
Reference: the approved `SEVAGO_Search_Optimization_Demo_v2.html`.
Rules and API: [Shared Table Search](../components/SHARED_COMPONENTS.md#shared-table-search--update-21-2026-12-07).

## Implementation

| File | Change |
| --- | --- |
| `src/grid.js` | Search always filters; exact value lists with append, management and undo; Options; No Search Results; `search.fields`; `api.setSearch` |
| `build.py`, `src/grid.css`, `src/shared-data-page.js` | Search container markup and styles; Previous / Next buttons removed |
| `src/modules/bags-page.js` | Assignment export uses the table's searched records instead of its own second text match |
| `src/modules/playground-page.js` | Table Features → Search nhiều giá trị |

No second search engine and no page override. Source records are never changed.

## Differences from the demo

- Width stays 320px at every size, as the written specification says; the demo narrows to 280px.
- Values that exist but are hidden by a filter are grey and counted separately.
- Lists above 20 values get a search inside the popover. "Thay thế" can be undone.
- Pasting a second single code after a first one creates a list of both.
- Typing still scrolls to the first matching Cell, as before.

## Limits

- **Blocker:** no Production API for multi-value search exists. All current pages search their complete loaded source, on every page of the table. A future server-paged page must search on the server; until then `sourceComplete: false` shows "chưa xác minh" instead of "không khớp".
- No page configures `search.fields` yet, so each page searches its visible columns, as before. The Bags placeholder names only Bag / Công nhân; limiting the scope to those fields is a product decision.
- Search works inside the selected tab and Production Scope. A code outside them reads "không khớp" where the page itself supplies only the records of that tab.

## Verification (Chrome)

- `python3 build.py`: PASS.
- `tests/shared-search-update21.cjs`: 14 PASS / 0 FAIL, including every acceptance criterion on the real Bags page.
- `tests/bag-primary-action-update20.cjs`: 8 PASS; the assignment XLSX is byte-identical to the version before Update 20, also with a search.
- Regression compared with a copy of the code before this update: no new failure in 42 other suites.
- Suites that expected highlight-only search, Cell counts or a jump to another page were updated: `multi-value-search`, `person-cell`, `bags-page`, `bag-fields`, `bag-weighing`, `grid-adapter`, `grid-row-numbers`, `grid-ui-refinements`, `master-layout-api`, `master-table-playground`, `summary-row`, `shared-column-filter-update17`.
- Failing identically before and after, not caused by this update: `grid-acceptance`, `grid-edge-cases`, `grid-final`, `grid-smoke`, `manufacturing-execution`, `module-shell` (1), `barcode-preview` (2), `global-image-preview` (1), `shared-page-header-v08` (4), `shared-toolbar-v06`.
- Not run: Factory Layout, launcher, sidebar, visual and benchmark suites.

Checkpoint: `backups/checkpoint-search-update21-20261207`. No commit, push or deployment.
[Evidence](../handoff/validation-artifacts/table-search-update21/).
