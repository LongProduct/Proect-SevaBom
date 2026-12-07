# Shared Master Table Toolbar — Update 06 milestone

Historical implementation record, 2026-12-07 morning. Later Updates13/16 supersede
Toolbar grouping, Demo Controls placement and the Export surface. This report closes
the earlier requested implementation record; it is not a fresh claim about the later runtime.

## Implemented at this milestone

Reused `SEVAGO_UI.mountToolbar`, existing engine popup/menu and all original table
handlers. Canonical tools: Filter, Sort, Group, divider, Search, Columns, independent
Saved Views, divider, Refresh, More. Controls32/icons16/gap8/divider24/margin8;
Search320 remains the existing contract. More: formatting/configured existing export/
divider/layout reset; headerless260/padding4/items32/radius6, outside/Escape/keyboard,
no backdrop. Views retained per-user/page storage and create/manage/default reset.
Date/status moved to Advanced Filter with draft/Apply semantics; duplicate mapped
status editor was avoided. Missing Bag creation date stayed unavailable. Role/display
simulation moved to Component Demo Controls. Export callbacks/formats/scopes were retained.

## Files and reuse

`src/shared-data-page.js`, `src/grid.js`, scoped additions to `src/grid.css`;
page binding configuration in `bags-page.js`, `bag-weighing-page.js`,
`print-rejections-page.js`, `returns-page.js`, `playground-page.js`.
New `tests/shared-toolbar-v06.cjs` and relevant existing expectations; shared component,
Master Layout, UI specifications, checklist, handoff source/builders and generated
handoffs were updated at that milestone. No engine/renderer was copied. Captured
protection checks show unchanged row/query/width/copy/storage/export algorithms.

## Recorded verification and limitations

- Build passed. Focused integration: **17 PASS /0 FAIL**, including menus, original
  filter/sort/group/column handlers, view CRUD/persistence, CSV/BOM, XLSX comparison,
  deterministic refresh busy/error/retry, demo guards, responsive1440/1024/768/390,
  mounted instance persistence and no JavaScript errors.
- Final merged broad milestone: **185 PASS /6 FAIL** across19 suites.
  The6 failures were reproduced before the Toolbar change: launcher/logo/menu/catalog
  fixture expectations in module-shell/manufacturing-execution. They were reported
  separately; routes/menus were not changed to make those fixtures pass.
- Handoff portal/interactions passed11/13 groups at that milestone.
- HTML reference read directly: `Downloads/SEVAGO_Toolbar_Demo.html`. Existing fixed320px
  search, current icon library and page business callbacks were retained as required.
- Initial refresh test used a short timing delay; it was replaced by a manually released
  loader promise to verify dedup/busy deterministically. No refresh algorithm change.

Checkpoint: `/tmp/sevago-toolbar06-20261207-091543`. No commit/push/deploy.
[Recorded evidence](../handoff/validation-artifacts/toolbar-update06/).
Current standards and later dated reports take precedence over this historical snapshot.
