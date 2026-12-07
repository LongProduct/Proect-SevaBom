# Updates 17 / 17.5 — Column Filter & Advanced Filter sync

**Update 17.5 supersedes the always visible filter button of Update 17.** The checkbox filter opens
from the column menu → "Lọc theo [Tên cột]"; that item previously opened the Advanced Filter. The
header shows a Primary icon only while an applied condition uses the column, including conditions
inside groups. Without a filter the header is the same as before Update 17.

2026-12-07 · GLOBAL_SHARED · Shared Column Header & Filter Engine.

## Rules

- The Column Filter has no state or engine: it edits the Advanced Filter configuration.
- Applying writes one condition per column ("Thuộc một trong"; "Trống" / "Không trống" when only
  the empty value is chosen or removed; "Là" for checkboxes) and replaces that column's previous
  top-level conditions. Checking every value removes it.
- A list of more than 500 checked single values is stored as its shorter "Không thuộc" list.
- Other operators (contains, greater than…) are shown as checked values and kept until the
  selection changes; the popover says so.
- With OR between conditions, the existing conditions move unchanged into one OR group and the
  column condition is added with AND. Conditions inside groups or OR are never edited or cleared
  from the column; the popover points to the Advanced Filter.
- If that OR already contains nested groups, the two-level limit prevents this, so Apply is
  disabled with an explanation.

## Implementation

`src/grid.js`, `src/grid.css`. Value-list operators now cover text, number and date columns.
Conditional formatting keeps its original operators. The 5px header dot is replaced by the active icon.

## Verification (Chrome)

- `tests/shared-column-filter-update17.cjs`: 12 PASS / 0 FAIL.
- 10,000 unique values: open 0.15–0.35 s, apply about 0.15 s.
- 37 existing suites on the old and new build. Same seven failing suites on both:
  `grid-acceptance`, `grid-edge-cases`, `grid-final`, `manufacturing-execution`,
  `factory-monitor-2`, `launcher-component`, `module-shell`. `column-selection` and `person-cell`
  needed new pointer positions for the Update 17 header; both pass.
- Handoff portal 11 / 0, interactions 13 / 0 (same pointer adjustment).

Update 17.5 (fresh): the suite above was updated, 12 PASS / 0 FAIL; the same 37 suites were run
again with the same seven failing suites as the previous build. `advanced-filter-ui`,
`master-table-v12` and `person-cell` expectations follow the new menu target.

## Limits

A filtered column can shorten its label by up to 38px; the full label stays in the tooltip.
Value counts ignore the main search box. Values come from loaded records only.

Checkpoint: `backups/checkpoint-column-filter-update17-20261207-114936`. No commit, push or deployment.
[Evidence](../handoff/validation-artifacts/column-filter-update17/).
