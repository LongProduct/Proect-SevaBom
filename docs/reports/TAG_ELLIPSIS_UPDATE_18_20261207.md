# Update 18 — Adaptive Tag / Badge ellipsis

2026-12-07 · GLOBAL_SHARED · Shared Tag / Badge Cell Renderer.

## Cause and change

`.cell-chip` was an `inline-flex` box; CSS does not draw `text-overflow: ellipsis` for the text of a
flex container, so long Tags were cut off. It is now an `inline-block` flex item that may shrink
(`flex: 0 1 auto; min-width: 0; max-width: 100%`). Changed: `src/grid.css`, the Tag check for the
Smart Preview in `src/grid.js`, and the demo. No page renderer was changed.

The preview check measures the real text width, so even a fraction of a missing pixel that shows
`…` also opens the preview. Group / Flow / Lock icons keep their size beside a narrow Tag.

## Verification (Chrome)

- `tests/shared-tag-ellipsis-update18.cjs`: 7 PASS / 0 FAIL.
- `adaptive-multi-tags` 8 / 0, `smart-cell-preview` passes.
- 40 existing suites on the old and new build, no new failure. Failing on both:
  `grid-acceptance`, `grid-edge-cases`, `grid-final`, `manufacturing-execution`,
  `factory-monitor-2`, `launcher-component`, `module-shell`.
- Handoff portal 11 / 0, interactions 13 / 0.

No reference image was attached to the request; the written rules were applied.
Checkpoint: `backups/checkpoint-tag-ellipsis-update18-20261207`. No commit, push or deployment.
[Evidence](../handoff/validation-artifacts/tag-ellipsis-update18/).
