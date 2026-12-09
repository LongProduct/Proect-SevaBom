# UPDATE 33 — Attachment Cell System (2026-12-09)

Scope: GLOBAL_SHARED, Master Table Attachment / Image / Multiple Images renderers.
Specification: [Shared Components → UPDATE33](../components/SHARED_COMPONENTS.md).

## Changes

- New `src/shared-attachments.js` and `src/shared-attachments.css`, loaded once by
  `build.py`. The Grid (`src/grid.js`, `src/grid-host.js`) is still the renderer owner and
  calls the adapter. Image and Multiple Images reuse it for adaptive `+N`, which replaces
  the fixed thumbnail count and the old `+-1` / `+0` counter.
- Reused: Shared Floating Popover (Attachment List), Shared Image Preview Modal, Shared
  Modal Portal (PDF/Video preview with full-viewport backdrop).
- Demo: Component → Master Table Demo → Cell Types → Attachment, 15 cases with a
  72–640px width slider (`src/modules/playground-data.js`, `playground-page.js`). Small
  real fixtures in `assets/attachments/` are embedded by `build.py`.

## Priority coverage

| Priority | Item | Status |
|---|---|---|
| P0 | Renderer, Mixed Attachments, Adaptive Overflow, Attachment List, Download, Error and Permission | Done |
| P1 | Image / PDF / Video Preview, Download All, File Search | Done |
| P2 | Office and CAD/3D Preview | Not built: recognised and downloadable; preview marked unavailable |

## Verification (fresh, 2026-12-09)

- `python3 build.py`: build matches source.
- `tests/shared-attachments-update33.cjs`: 14/14 PASS.
- `tests/shared-attachments-update33-unit.cjs`: 3/3 PASS.
- `tests/global-image-preview.cjs`: 6/6 PASS. The last case failed before this update
  too (it navigated to Recruitment, which no longer hosts a table); the test now returns
  to the Component module.
- `tests/fixed-image-modal.cjs`: 4/4 PASS.
- Related suites PASS: smart-cell-preview 11, adaptive-multi-tags 8, shared-tag-ellipsis-update18 7,
  master-table-playground 9, column-selection 15, shared-number-format-update30 14,
  performance-integrity-update31 4.
- Pre-existing, unchanged by this update (same result on commit `72d66d3`):
  barcode-preview 4 PASS / 2 FAIL (test-only `@zxing/library` not installed; one modal
  assertion), grid-acceptance with `?legacy=1` 9 PASS / 16 FAIL (old legacy assertions).

## Limits

- No file backend: permissions and URLs come from row data; the demo uses local fixtures.
- Office and CAD/3D preview (P2) are not implemented.
- The HTML Handoff was not re-exported, as requested.
