# HOTFIX37.2 — Interactive icon states

Completed 2026-12-14. Scope: Shared Icon + existing stateful consumers.

## Result

- Default/Hover: original Line. Active/Selected/Applied: original Seva Solid or official Rounded Fill1. Disabled retains its variant and uses `--sevago-icon-disabled-color` → `--text-disabled` → #98A2B3 fallback; no global token change.
-37 semantic mappings gain active variants, sharing36 added local assets:29 Seva Solid SVGs and7 official Rounded Fill1 SVGs. Base icon names/aliases remain unchanged. Original SVG geometry, source node/URL and SHA256 retained; no SVG redrawing or simulated path-fill.
- Pin applied is Solid + Primary, synchronized across Header, Context Menu and Column Manager. Unpin restores Line or removes the indicator according to existing rules.
- Toolbar Filter/Sort/Grouping/Columns/Saved Views/More and Search Options follow existing applied/open state. Visibility controls, checked Saved View rows, Sidebar selection/expanded parents and semantic React mode/panel toggles share the state API.
- Add/Copy/Export/Refresh/Edit/Delete remain immediate Line actions. App Launcher remains original Solid24px.
- `create({state,disabled})`, `setState(svg,options)` and explicit `bindState(control,{icons})` reuse the existing renderer. One attribute observer per bound control, released by toolbar destruction/React cleanup; no document-wide state observer. Existing sizes/classes, alignment, visibility and callbacks retained.

## Files changed

| Area | Files |
|---|---|
| Shared icon source/packaging | `src/shared-icon.js`, `src/shared-icon-registry.json`, `build.py`, `assets/icons/seva-solid/`, `assets/icons/material-rounded/*_fill1.svg` |
| Existing shared consumers | `src/shared-data-page.js`, `src/shared-column-management.js`, `src/shared-sidebar.js`, render-only icon calls in `src/grid.js` |
| Existing React adapter | `shared-icons.tsx`, `vite.config.ts`, semantic aria-pressed attributes in `FactoryHeader.tsx`/`builder/LayoutEditorPage.tsx`; regenerated Factory bundle |
| Specifications | `ICON_SYSTEM.md`, `SHARED_COMPONENTS.md`, `UI_SPECIFICATIONS.md`, `MASTER_TABLE_CHECKLIST.md`, icon asset README and CHANGELOG |
| Handoff | Existing catalog sections B-04/05/06, C-01/03/14/15/21, D-17; COL-05 acceptance; focused generator,13 state-only source patches and measurement tool; existing generated HTML |
| Tests/output | `tests/icon-interaction-hotfix372.cjs`, existing icon regression's Disabled token expectation; regenerated root standalone HTML outputs |

## Fresh verification

- Build, Factory build, TypeScript, JavaScript/Python syntax, identical root outputs and `git diff --check`: PASS. Existing Vite chunk-size advisory remains.
-14/14 focused application checks;12/12 existing local Handoff checks;12/12 dedicated publish-artifact checks;10/10 existing Shared Icon regression checks;12/12 Toolbar Popover regression checks. Total60/60.
- Covered Default/Hover/Active/Selected/Applied/Disabled, token override for nested disabled icons, original asset hashes, Fill0/1, Pin/unpin and visibility synchronization, Filter/Sort/Grouping Apply, Saved View create/default restore, instantaneous action exclusions, App Launcher, observer release, React mode changes, retained geometry/record count,768/390px and no icon-network/uncaught errors.
- Initial test assumptions were corrected: Component Sidebar has no parent chevron; that case is verified on Manufacturing Sidebar. The former disabled-color expectation now follows the requested Disabled token. Final results above are fresh passing runs.
-21 protected data/engine functions or sources are byte-identical to the checkpoint, including raw value/filter/sort/Pin/Saved Views logic, cell renderer and module data sources.
-158 local /156 publish Component+Feature IDs retained in order; no duplicate/new ID or page. Outer Handoff UI/anchors and unrelated metadata/application bytes are unchanged after normalizing the icon payload and13 consumer icon-state patches.9 affected components remeasured.
- Evidence: `docs/handoff/validation-artifacts/icon-state-hotfix372/`.

## Delivery / limits

Dedicated Handoff release: `5f6c8b1` (only `index.html`). Main project source remains uncommitted; pre-existing changes preserved. Pages status/live byte verification is recorded in `live-results.json`.

Google's official `sort_by_alpha` Fill0 and Fill1 exports are byte-identical; the requested Fill1 state is applied without inventing another glyph. No implementation blocker. No new Icon Library/Showcase, table engine, page or business action.
