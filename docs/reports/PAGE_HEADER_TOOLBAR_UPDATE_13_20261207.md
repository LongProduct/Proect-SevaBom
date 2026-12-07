# Update 13 — Page Header & Toolbar alignment

2026-12-07 · GLOBAL_SHARED · Shared Page Header, Shared Table Toolbar.

## Implementation

| File | Change |
| --- | --- |
| `src/shared-data-page.css` | Page Header 56px / `12px 0` → 48px / `8px 0`; on narrow screens three icon actions fit (`max(65%,112px)`) |
| `src/shared-data-page.js` | Toolbar rendered as `.sevago-toolbar-left` and right-aligned `.sevago-toolbar-end`; `demoControls` no longer exempt from the Header Action Slot; a divider with nothing beside it is hidden |
| `src/modules/playground-page.js` | Demo Controls (original button) is the last Header action |

`src/grid.js` (engine, popovers, menus) is unchanged. The Header's 8px goes to the table viewport.

## Decisions

- Demo Controls is hidden in Layout Test → Header · Title Only and Header · Title + Scope,
  because those variants have no Action Slot; it is present in every other scenario.
- Table ≤ 850px wide: view name max 72px; ≤ 600px: Saved Views icon only; ≤ 420px: the whole
  toolbar scrolls as one line, so the Right Group is not pinned there.

## Verification (Chrome)

- `tests/shared-header-toolbar-update13.cjs`: 8 PASS / 0 FAIL. Five pages at
  1728 / 1440 / 1024 / 768px; popovers also at 390px.
- `shared-page-header-v08` 12 / 0, `shared-toolbar-v06` 17 / 0 (expectations updated).
- 31 existing suites on the old and the new build. Remaining failures occur on both:
  `grid-acceptance`, `manufacturing-execution`, `factory-monitor-2` (expects the Bag Scope in
  the Global Header), `launcher-component` (1), `module-shell` (standalone `file://` case).
- `column-selection` and `multi-value-search` failed on both builds because of outdated
  button selectors; selectors corrected, both pass.
- On a 160px-wide table (390px screen, open sidebar) the tall Columns panel covers its
  trigger; it stays inside the viewport. Same engine placement as before.
- Generated `index.html` and `SEVAGO_Advanced_Data_Table.html` identical. Handoff portal
  11 / 0, interactions 13 / 0.

No commit, push or deployment. [Evidence](../handoff/validation-artifacts/page-header-toolbar-update13/).
Checkpoint: `backups/checkpoint-header-toolbar-update13-20261207-102016`.
