# Update 04 — Shared Primary Tabs Height

2026-12-07 · GLOBAL_SHARED · `nav.tabs.sevago-primary-tabs`.

## Implementation

Only `src/shared-data-page.css` changes among runtime sources. Primary container
height/min-height and flex-basis are 44px; direct `.tab` items use 44px height /
min-height with `10px 16px` padding. Typography stays 14px/20px Inter, weight 500.
Horizontal widths, positions, control gap, colors, border/underline, radius,
horizontal scrolling and tab event handlers are unchanged. No per-page override.

Secondary Tabs rules are byte-identical to the checkpoint: 56px container, 32px
items, 12px padding. Legacy `.tabs` without the shared class and page-owned iframe
navigation are unchanged. Main Content inset, H1, Table Content/Toolbar spacing,
Table Header/Row/Cell and unrelated runtime sources are preserved.

## Fresh measurements and interactions

Chrome headless, zoom 100%, widths 1440 / 800 / 390px, height 1000px.

- 24 states: Master Table Demo, Bags, Bag Weighing, Print Rejections, Returns,
  legacy Factory Monitor, Factory Monitor 2 and legacy grid at all three widths.
- Every visible shared Primary container/item is exactly 44px. Horizontal item
  widths/positions and typography/colors/borders match the checkpoint.
- Active, inactive, hover, selected and keyboard-selected states preserve computed
  style and label-center offset. Click selection, ArrowRight and Home preserve
  focus and `aria-selected` behavior. No JavaScript error.
- H1 ends where Primary starts; visible Secondary starts at Primary bottom. No
  added gap. Secondary dimensions/styles remain unchanged and shift up only 4px.
- No-tabs, primary-only and both-level cases have zero title/content gap; hidden
  Primary/Secondary reserve 0px. Secondary remains 56px when visible.
- The existing table viewport gains 4px height only when Primary is visible;
  widths, Toolbar/Cell styles and page overflow state remain unchanged.

## Fresh relevant regression

| Suite | PASS | FAIL |
| --- | ---: | ---: |
| master-layout-api | 9 | 0 |
| grid-ui-refinements | 16 | 0 |
| module-business-regression | 6 | 0 |
| grid-adapter | 5 | 0 |
| adaptive-width | 9 | 0 |
| master-table-playground | 9 | 0 |
| bags-page | 16 | 0 |
| bag-nested-tabs | 10 | 0 |
| bag-toolbar | 8 | 0 |
| bag-fields | 7 | 0 |
| summary-row | 12 | 0 |
| **Total** | **107** | **0** |

The initial Bag Toolbar suite correctly reported 44px versus its obsolete 48px
expected value. That assertion and its label are updated to the requested 44px;
its rerun passed all 8 groups. Original logs/outcomes remain in the evidence folder.
No business or navigation code was changed to satisfy tests. Legacy suites use the
existing test-only `?legacy=1` bootstrap; current shared pages and tab interaction
states are also measured directly. This is the relevant 11-suite matrix, not a claim
that broader historical module/menu fixtures from Update 03 have been fixed.

## Build, documentation and handoff

`python3 build.py` passes; both generated application HTML files are identical.
Master Layout Spec, UI Specification, shared component contract, checklist and
Primary Tabs rule in the handoff builder are updated. Both standalone handoffs
are regenerated from source with refreshed runtime audit/screenshots and manifests.

Fresh handoff validation: 11 PASS / 0 FAIL; interactions: 13 PASS / 0 FAIL.
Results are stored in `docs/handoff/validation.json` and `interaction-validation.json`.
The separate Master Table handoff offline smoke check passes 44px Primary, unchanged
56px Secondary / 32px items, zero adjoining gaps and Checklist navigation.

Preservation checkpoint: `/tmp/sevago-primary-tabs04-20261207-085249/files`.
Existing results/screenshots and all earlier uncommitted changes are preserved.
Updated test source: `tests/bag-toolbar.cjs`; only the expected Primary height/text
changes. No test handling or event behavior was changed.

[Before/after measurements, screenshots, logs and preservation proof](../handoff/validation-artifacts/primary-tabs-update04/).
Chrome only; other browser engines and Production/backend workflows were not tested.
No commit, push or deployment was performed for Update 04.
