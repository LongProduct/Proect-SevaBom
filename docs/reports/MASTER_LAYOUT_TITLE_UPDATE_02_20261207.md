# Update 02 — Shared Page Title / H1

2026-12-07 · GLOBAL_SHARED · Shared Master Layout title component.

## Implemented behavior

One shared rule in `src/shell.css` now sets H1 to a fixed 40px container, 16px text,
24px line-height, zero margin/padding, `flex: none` and flex vertical center.
Font family, weight and color remain inherited and unchanged: Inter, 600 and
`rgb(48, 52, 52)` in the measured shared shell.

The rule covers `.me-workspace .me-page > h1` and
`.sevago-module-host .sevago-data-page > h1`. This includes Master Table Demo,
MES data pages / placeholders, the legacy Factory Monitor's shared H1 and
configuration-driven modules. The config-driven selector also removes the generic
shell's previous 24px H1 bottom margin. No per-page override was introduced.

Factory Monitor 2 renders its own page inside an independent iframe and does not
use this shared H1. Its source and geometry remain unchanged. Header / Sidebar,
Tabs, Table, Toolbar, Cell styles and Update 01 content padding remain unchanged.

## Fresh browser measurements

Chrome headless, 100% zoom, widths 1440 / 800 / 390px, height 1000px.

- 24 before/after page / viewport states: Master Table Demo, Bags, Bag Weighing,
  Print Rejections, Returns, legacy Factory Monitor, Factory Monitor 2 and Workers.
- Shared H1: 40px; text 16px; margin/padding 0; `align-items: center`. Before/after
  family, weight and color match. Header / Sidebar / Main padding metrics match.
- Visible Primary Tabs starts at the H1 bottom with zero gap; tab heights unchanged.
- Five data-page table iframes move up exactly 16px at each viewport width and gain
  16px of scroll viewport height. Table width is unchanged; rows remain 36px and
  header/body columns align. No new document overflow or JavaScript error.
- Five additional cases: few columns, no tabs, primary tabs only, both tab levels,
  and a configuration-driven module. H1 / following visible content gap is 0 in
  every case. The configuration-driven H1 is also 40px / 16px with no bottom margin.

## Regression

| Fresh suite | Final PASS groups | FAIL |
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
| shared-sidebar-v31 | 20 | 0 |
| shared-sidebar-v31-size | 7 | 0 |
| factory-monitor-2 | 8 | 0 |
| **Total** | **130** | **0** |

The initial adaptive-width run and an isolated retry failed the assertion made
100ms after Sidebar collapse, while the shared transition lasts 200ms. The test
now waits for the actual 56px collapsed Sidebar and the table's filled width before
asserting. Its final rerun passed all 9 groups. Original failure logs are retained;
no animation, Table Engine or application behavior was changed to satisfy the test.

Legacy suites use the existing test-only `?legacy=1` bootstrap; current shared pages
and configuration-driven modules are measured directly in the title probes. Existing
result files and all earlier uncommitted work were preserved. `python3 build.py`
passes and both generated application HTML files are identical. Only `src/shell.css`
changed among runtime sources relative to the Update 02 checkpoint.

## Documentation and handoff

Updated Master Layout Spec, UI Specification, shared component title contract,
feature checklist and handoff README. Both standalone handoffs are regenerated
from source with the new H1 rule, refreshed runtime audit/screenshots and source
manifest. No generated HTML was hand-edited.

Fresh visual handoff validation: 11 PASS / 0 FAIL, including all 150 sections and
35 renderer demos. Interaction validation: 13 PASS / 0 FAIL, including offline
initialization and the real shell demo. Master Table handoff's title/spacing and
Checklist navigation are checked separately offline.

Changed application source: `src/shell.css`. Test correction:
`tests/adaptive-width.cjs`. Generated outputs: `index.html`,
`SEVAGO_Advanced_Data_Table.html`, both handoff HTML files and their catalog/audit/
validation artifacts. Documentation: the specifications, shared component contract,
checklist, handoff README and this report. Handoff builder's H1 rule text is updated
in `docs/handoff/tools/build_handoff.py`.

[Measurements, screenshots, logs and preservation proof](../handoff/validation-artifacts/page-title-update02/).
Chrome only; other engines and Production/backend workflows were not tested.
No commit, push or deployment was performed for this update.
