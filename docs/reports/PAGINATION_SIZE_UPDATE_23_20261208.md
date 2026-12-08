# Update23 — Shared Table Pagination size

2026-12-08 · GLOBAL_SHARED · Pagination only.

## Implemented

First, Previous, numbered, Next and Last buttons share24×24px border-box dimensions,
min/max width/height24px and flex `0 0 24px`. Icons are16px, centered in both axes;
labels retain the existing12px typography and are centered. Both navigation and outer
pagination group gaps are4px. Page Size is24px outer height, nonshrinking, with intrinsic
width and16px chevron. The native select keeps22px inner height inside the existing1px
borders and its current padding/options. Current options measure103px outer width;
this is measured intrinsic width, not a new fixed width. A longer option in the test
fixture makes the control grow, confirming hug behavior.

Footer height40px and padding `8px 0 0`, colors, radius6px, hover/active/disabled/focus,
page windows/ellipsis, option labels, callbacks and data behavior remain unchanged.
Narrow footers scroll horizontally; buttons never compress or wrap. Audit also found
that the Page Size image chevron was20px despite an old `.ico` rule: the new scoped rule
covers both the existing image and SVG icon without replacing the approved asset.

## Files

- `src/grid.css`: the existing shared pagination block; no renderer/callback changes.
- `docs/standards/UI_SPECIFICATIONS.md`, `docs/standards/MASTER_LAYOUT.md`,
  `docs/components/SHARED_COMPONENTS.md`, `docs/master-table/MASTER_TABLE_CHECKLIST.md`:
  current dimensions and preserved contract.
- `docs/handoff/tools/build_handoff.py`, `build_master_table_handoff.py`,
  `master_table_handoff.template.html`, `audit.cjs`, `validate.cjs`: new rules,
  individual button/icon and outer Page Size measurements, offline validation.
- `tests/shared-pagination-update23.cjs`: focused cross-page/before-after/interaction tests.
- Generated application HTML, both HTML handoffs, catalogs/audits/checklist and test artifacts.

Checkpoint: /tmp/sevago-pagination23-20261208-083724. Source protection confirms
only `src/grid.css` changed among application sources; `src/grid.js` and all other source
files are unchanged. The Footer declaration itself is byte-identical. No page overrides,
new engine, new library, data mutation, automatic commit, push or deployment.

## Fresh checks

Build, syntax check for the added tests and `git diff --check`: PASS. Chrome100%,
deviceScaleFactor1, current app6424 / independent before-checkpoint6425. User dev5173
retained. Six routes measured: Component, Bag, Weighing, Print Rejections, Returns and
legacy grid. Source/layout protection checks are recorded in the evidence.

| Verification | Result |
| --- | --- |
| Focused Pagination / offline Master HTML Handoff | 7 PASS |
| `shared-footer-update12.cjs` | 8 PASS |
| `master-table-playground.cjs` | 9 PASS |
| `bag-nested-tabs.cjs` | 10 PASS |
| `summary-row.cjs` | 12 PASS |
| `shared-search-update21.cjs` | 14 PASS |
| Visual Handoff validation / offline Pagination | 12 PASS |
| Handoff interaction regression | 13 PASS |

**85 PASS /0 FAIL**. Verified fixed metrics, label/icon centering, before/after state
colors/font/border/radius, endpoints and numbered navigation/ellipsis,50/100/Show All,
empty data, search/filter/page reset and mounted state. Responsive1440/800/390 and
classic scrollbars retain40px Footer,24px controls and access to Page Size. Both HTML
handoffs work offline with actual24px controls; no uncaught JavaScript errors.

The existing Bag nested-tabs fixture expects the legacy bootstrap; its initial normal
bootstrap run selected the wrong iframe. The final recorded10-group run uses the
repository's existing `legacy-bootstrap.cjs` adapter, without changing application code
or test expectations. Initial/final logs are retained separately. Focused tests use the
normal modern application and independently cover actual visible table frames.

Handoff audit:57 components,50 cells,4 business pages, no JavaScript errors. Generated
catalog:159 sections; Master Handoff309 checklist entries. The generated HTML files
were rebuilt from source, never hand-edited.

[Evidence, actual measurements, screenshots and logs](../handoff/validation-artifacts/pagination-size-update23/).
