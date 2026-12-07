# Shared Page Header — Updates07/08 milestone

Historical implementation record, 2026-12-07 morning. Update08 superseded the earlier
40px requirement with56px. Later Update13 changed Header height to48px and moved
Demo Controls into Header; the current runtime must follow that later specification.
This report records the original milestone, not a fresh test of today's shared source.

## Implemented at this milestone

Added `SEVAGO_UI.createPageHeader` inside the existing shared composition: div container,
semantic H1, optional page Scope/actions. Four variants shared56px border-box,
padding12/0, H1font16/24 with original font/weight/color, controls32, gaps12/8.
Optional slots were absent when unconfigured; responsive titles/scopes truncate and
icon actions retain accessible labels. Component Layout Test received all four variants.

Existing business button DOM nodes were adopted into Header (no clone), preserving
callbacks, guards and mounted state. The controller retains its primary button reference
across Documents; unique page IDs avoid collisions. Destroy restores its original node,
id and document. Bag Scope reused its existing trigger beside Title; Factory2's specialized
Global Header Scope was unchanged. Bag/Print exports and guarded Cân Bag moved; selection/
row actions stayed in place. Demo Controls initially remained in Toolbar per Update07.

## Files and shared APIs

`src/shared-data-page.js/.css`, removal of the old direct-H1 rule in `src/shell.css`,
controller button references in `src/grid.js`; page bindings in Bag/Weighing/Print,
MES placeholders and Component variants. Existing Shared `.primary`/`.btn` styles,
Bag Scope helper, page callbacks, engine/table host and lifecycle were reused.
Shared Component, Master Layout, UI specifications, feature checklist and handoff
source/builders were updated. `tests/shared-page-header-v08.cjs` exercises the new API.

## Recorded verification

- Build passed; focused Header integration **12 PASS /0 FAIL**, four variants at
  1440/1024/768/390, keyboard/Enter, optional slots, actual button identity and cleanup,
  real Viewer guards, Scope draft/Apply/authorized data, disabled weighing, XLSX export,
  module roundtrip and no JavaScript errors.
- Toolbar integration **17 PASS /0 FAIL** at the Header integration milestone.
- Handoff audit captured49 components,50 cells,4 business pages, no JavaScript errors;
  portal validation11 and interaction validation13 passed at that checkpoint.
- Protection comparison: query/row/width/copy/storage/refresh functions and both export
  function bodies unchanged; shell routing/sidebar/Global Header/Bag Scope/repository
  unchanged;105 tracked Factory/Workstation source files unchanged.
- Broader runs retained old launcher/menu/catalog fixture failures. The initial old
  tests also assumed direct-H1 height56; affected Header assertions were updated to
  measure the separate container. Root legacy fixture suites require legacy bootstrap.
  These historical results are not promoted to a claim that all current suites pass.

Checkpoint: `/tmp/sevago-page-header08-20261207-095709`. No commit/push/deploy.
[Recorded evidence](../handoff/validation-artifacts/page-header-update07-08/).
Current standards and later dated reports supersede this snapshot.
