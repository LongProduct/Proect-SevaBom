# UPDATE36 - Priority Cell Color System

Verified2026-12-10. GLOBAL_SHARED, scoped to Priority/opt-in Select tags and their filter presentation.

## Delivered

- Column Schema `tag.colorMap` maps exact stored values/IDs to Red/Amber/Green.
  No label matching in mapped tags. Unknown values are Neutral; Null/Empty use a plain dash.
- Exact reference colors: High #FEECEC/#B42318/#FECACA; Medium #FFF7E0/#946200/#F7D98B;
  Low #E8F5EC/#16794A/#B7DFC4 (background/text/border).
- Existing Shared Tag geometry is preserved:24px height,2px7px padding,4px radius,
  existing font.36px data rows; hug content, max cell width, ellipsis and full-label Preview.
- Cell, Column Filter and Advanced Filter use the same renderer/palette. Advanced
  discrete choices retain the existing native Select/draft values and use a lazy
  Shared Floating Popover for colored choices; single/multiple, keyboard, Escape,
  outside, Cancel/Apply and390px Portal are supported. No backdrop or semantic Cell/Row fill.
- Demo All includes High/Medium/Low, Empty/Null and an unmapped value.
- Bags Priority now delegates to shared rendering. Status/Execution remain on their
  original renderer. Raw values, APIs, permissions and business operations are untouched.

Existing data stores Vietnamese strings, so those actual values are mapped in each
schema. The public API example uses HIGH/MEDIUM/LOW IDs. Tests also use unrelated IDs,
changed labels, zero IDs and an unmapped label resembling Status to prove color is
independent of label text. Bags `Binh thuong`/`Khan` are not silently classified as
Medium/High: their original Vietnamese values remain unchanged and render Neutral
because no mapping was requested for them.

## Changed files

- `src/grid.js`: shared schema-tag presentation and opt-in filter choices. No new
  renderer type or parallel filtering engine.
- `src/grid.css`: scoped semantic palette and mapped-filter presentation; existing
  Status/Select colors and Tag geometry are not overridden.
- `src/modules/playground-data.js`: Priority schema mapping/options and unknown demo case.
- `src/modules/bags-data.js`, `bags-page.js`: schema mapping and removal of the old
  Priority-only label/color override; Status/Execution logic remains identical.
- `tests/shared-priority-update36.cjs` and fresh related test outputs.
- UI Specifications, Shared Components, Master Table Checklist, CHANGELOG and this report.
- Generated `index.html` and `SEVAGO_Advanced_Data_Table.html` rebuilt with `python3 build.py`.

## Fresh checks

Chrome headless/local Playwright, `SEVAGO_TEST_URL=http://127.0.0.1:6456`.

| Suite | Result |
| --- | --- |
| shared-priority-update36.cjs |9/9 PASS |
| advanced-filter-ui.cjs |10/10 PASS |
| shared-column-filter-update17.cjs |12/12 PASS |
| shared-tag-ellipsis-update18.cjs |7/7 PASS |
| Total |38/38 PASS |

Verified exact computed colors, unchanged Tag metrics, no semantic Cell/Row background,
72px ellipsis/Smart Preview, actual drag-resize, raw-ID Copy/Filter/Sort, Saved Views,
single/multiple filter choices, nested Escape, outside/destroy and mobile Portal.
Desktop multi-select stays32px; mobile field/operator/value controls do not overlap.
Compared Demo Status/other Single Select and Bags Status/Execution computed styles to
a browser baseline captured before edits: identical. No uncaught JavaScript errors.
Inspected desktop/mobile filter screenshots after fixing native-list paint/overlap.

Build, JS syntax and `git diff --check`: PASS. Generated outputs match. Source comparison
confirms `matches`, `matchesFilters`, `compareRecords`, `selectedText` and `columnValues`
are byte-identical to the pre-change checkpoint.

[Baseline, logs, results and screenshots](validation-artifacts/priority-update36/).

## Safeguards

A complete local checkpoint preserves all earlier modified/untracked work. No records
were migrated, no backend/route/permission behavior changed, and no other library or
business UI was redesigned. No full audit, handoff export, commit, push or deployment.
No blocker in the requested scope.
