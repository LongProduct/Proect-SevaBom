# UPDATE39 — Master Record Demo verification

2026-12-15. Scope: Shared Record Components + Module Component. Ready for UI
review at `http://localhost:5173/#/apps/component/master-record-demo`.

## Result

- New Sidebar entry follows Master Table Demo. Three independent lazy tables:
  Standard7, Complex5, Transaction5 initial records. Existing module landing,
  Master Table Demo schema/scenarios and mounted state preserved.
- All three variants support actual local Create/Read/Update/Delete/Duplicate.
  Records persist across reload. Reset restores only this Demo's namespace.
- One shared Section/Field schema across Create/View/Edit, Label + Value in View,
  responsive form sections, Shared Calendar, sticky actions and validation.
- Complex has three inner tabs and lazy Related Data via Shared Master Table.
  Transaction has separate editable lines, add/remove, validated raw numbers and
  computed Demo VND totals; the Master Table remains read-only.
- Loading/Saving/Success/Error, required/invalid values, unsaved changes, Delete
  confirmation, locked record/Viewer/denied-read, Empty and Not Found are available.
  Demo Controls exposes the states; no production permissions are implied.
- Fixed the initial Transaction fixture's missing required partner and wired both
  input/change events so Shared Calendar selections update the persisted draft.

## Fresh validation

`python3 build.py` passed. Syntax checks passed for all seven affected JavaScript
files (six runtime/integration files plus the acceptance suite). Local Chrome via
the documented Playwright runtime; QA origin `http://127.0.0.1:6477`.

| Suite | Result | Coverage |
| --- | --- | --- |
| `tests/master-record-update39.cjs` | 15/15 PASS | Three-tab CRUD, persistence, schema reuse, real Calendar selection, duplicate IDs/codes/lines, validation, permission, actual quota failure + retry, unsaved/discard, states, isolation, Reset, responsive/overflow |
| `tests/master-layout-api.cjs` | 9/9 PASS | Shared page/table composition, independent roots/data/state, actions, cleanup |
| `tests/grid-adapter.cjs` | 5/5 PASS | Root isolation, checkbox/range/copy/keyboard/filter/resize/sticky/pointer release |
| `tests/grid-ui-refinements.cjs` | 16/16 PASS | Header menus/Pin/Sort, selection/copy/preview, viewport fit and36px rows |
| `tests/module-business-regression.cjs` | 6/6 PASS | Read-only/roles, confirmation, drag/cancel, states/refresh |

Total **51/51 PASS**, no runtime errors in these suites. Existing regression
fixtures run with `SEVAGO_TEST_URL=http://127.0.0.1:6477/?legacy=1`; this intentionally
selects their documented legacy harness. The new page suite runs the normal
Component module/route. Output redirection isolated regression JSON in `/tmp`,
preserving every pre-existing tracked/untracked report. No test source was altered
to change an existing assertion. This is scoped verification, not a claim that
every business-module suite was rerun.

The new suite tests widths1440/1024/768/390 with Sidebar expanded and collapsed,
Header56/Tabs44/controls32, accessible Footer and confined line overflow. Long View
values wrap; query state remains independent across tables. Shared Master Table
rows remain36px. At390px with Sidebar expanded the narrow form intentionally
stacks actions/fields; collapsing Sidebar increases available content space.

[Raw acceptance results](validation/master-record-update39/results.json),
[regression results](validation/master-record-update39/master-layout-api-results.json),
[scope guard](validation/master-record-update39/scope.json).

UI evidence:
[List](validation/master-record-update39/default-list.png),
[Standard View](validation/master-record-update39/default-standard-view.png),
[Complex View](validation/master-record-update39/default-complex-view.png),
[Related Data](validation/master-record-update39/complex-related.png),
[Transaction Edit](validation/master-record-update39/default-transaction-edit.png),
[mobile form](validation/master-record-update39/form-390-true.png),
[mobile lines](validation/master-record-update39/transaction-mobile-overflow.png),
[long View content](validation/master-record-update39/standard-long-view.png).

## Files and protection

New runtime files:

- `src/shared-record.js`, `src/shared-record.css`: schema-driven layout, fields,
  modes, validation, sticky footer and existing Modal Portal composition.
- `src/shared-editable-lines.js`: independent form-only line editor.
- `src/modules/record-demo-data.js`: schemas, seeds and local repository.
- `src/modules/record-demo-page.js`: page configuration, CRUD and state controls.
- `src/modules/component-record-demo.js`: additive lazy page lifecycle adapter.

Minimal integration: `src/modules/playground-page.js` (new Sidebar/route and active
page facade), `src/shared-icon-registry.json` (new Sidebar key reusing existing
description icon), `build.py` (new source inclusion). Generated `index.html` and
`SEVAGO_Advanced_Data_Table.html` rebuilt through the generator only.

Documentation: Component README, new page specification/checklist, Shared Components,
UI Specifications, documentation index, CHANGELOG and this report. Acceptance suite
is `tests/master-record-update39.cjs`; evidence stored alongside this report.

Safe checkpoint: `/tmp/sevago-update39-20261215-150545/checkpoint.tar.gz`. A byte
comparison against it found no changes to existing grid.js/grid.css, shell,
business modules, logo/icon assets, historical results or Handoff files during
this task. Existing work and the required `backups/figma-v1/` remain preserved.
No project commit/push/publish performed. Dev5173 remains available; QA6477 was
used only for tests and is stopped after verification.

## Limits and Handoff gate

This is an independent local prototype, not backend CRUD/security. Line items
currently support the explicitly documented Demo integer/VND schema; general
business precision/column schemas are not rolled out. Read-only Related Data
opens a Demo summary, not an invented document workflow. Local Storage is browser
specific; blocked storage has a disclosed session-only fallback, quota errors keep
the draft, and stale versions are rejected. Demo roles/scenarios are local UI
controls. These limits do not block the requested Component UI review.

**Handoff synchronization/publication is pending user UI approval**, explicitly
required by UPDATE39: “Đồng bộ Shared Record Components và UI Specification vào
SEVAGO Component Handoff sau khi UI được duyệt.” No Handoff sections, IDs, anchors
or published repository were changed for this update. After approval, synchronize
only the affected Record sections using the dedicated Handoff build workflow.
