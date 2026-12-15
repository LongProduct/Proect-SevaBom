# HOTFIX37.3 — Icon stroke and visual consistency

Completed 2026-12-14. Scope: Shared Icon renderer/assets and default-color consumers.

## Cause and Before / After

Measured at Chrome zoom100%,1440 ×1000, with the same Toolbar16px icon slots.

| Property / target | Before | After |
|---|---|---|
| Default stroke/fill color, all5 target controls | #4C4D4D inherited from muted Toolbar label | Neutral/950 #000000 |
| Settings / Column Management stroke | Original1.4 units ×16/24 =0.9333px | Original1.4px, non-scaling-stroke |
| Refresh stroke | Original1.4 units ×16/20 =1.12px | Original1.4px, non-scaling-stroke |
| Export stroke | Original1.4 units ×16/24 =0.9333px | Original1.4px, non-scaling-stroke |
| More stroke | Original1.4 units ×16/20 =1.12px | Original1.4px, non-scaling-stroke |
| Saved Views | Filled Material path, stroke N/A | Same filled geometry; default color corrected |
| Default icon/path opacity |100% /100% |100% /100% |
| Icon frame / control height |16px /32px |16px /32px |
| More original viewBox |0 0 20 20, older local export |0 0 24 24, current original Figma export |

Figma was inspected directly: Settings frame24/vector20 ×20; Export frame24/vector18 ×18; Refresh frame20/vector15.8333 ×15; current More frame24/vector16 ×2. Each has native stroke1.4 and opacity1. The rendered More vector footprint remains10.6667 ×1.3333 at16px before stroke; icon frame size differs from vector bounds.

Figma Icon/Primary currently aliases Neutral/900 #262727. Neutral/950 was separately resolved to #000000; the user's requested950 takes precedence. Opacity was already correct: pale appearance came from inherited color and scaled strokes.

## Implementation

- Shared Renderer uses non-scaling-stroke only for original stroked Seva Line shapes, retaining each SVG's native stroke width. No blanket stroke-width increment, no redrawing, no strokes added to Solid or filled Material Symbols.
- Default color uses the Neutral950 token hook; explicit colors/currentColor and semantic/inverse contexts retain owner colors. Active Primary, Disabled token and HOTFIX37.2 Line/Solid transitions preserved. Default opacity explicitly1.
- Toolbar and Column Manager stop overriding the shared neutral default with generic muted inheritance. Dropdown intentionally inherits its control color.
- Only More Line asset refreshed from the current original Figma SVG; registry SHA256 updated. Other icon records/aliases unchanged.
- Existing Shared Icon API/state bindings reused. No Button, layout, padding, gap, business logic or data change.

## Files

`src/shared-icon.js`, `src/shared-icon-registry.json`, `src/shared-data-page.js`, one icon-constructor color argument in `src/grid.js`, `assets/icons/seva-line/dots-horizontal.svg`; regenerated Factory Monitor2 bundle and root standalone HTML via build tools.

Affected Icon/Shared/UI specs, Master Table Checklist, icon asset README and CHANGELOG updated. Existing Handoff C-01/C-14/D-17 only, through `sync_icon_visual_hotfix373.py`, two source patches and focused measurement tool. Tests: new `icon-visual-hotfix373.cjs`; existing color-inheritance regression now explicitly requests currentColor.

## Fresh verification

- Pilot on5 Toolbar icons first: native stroke/color measured and screenshot inspected before applying the shared rule.
-7/7 visual checks;13/13 interaction-state regression;10/10 existing icon regression;6/6 local Handoff;6/6 publish-artifact Handoff. Total42/42.
- Build, Factory build, TypeScript, syntax, identical generated root outputs and diff whitespace: PASS. Existing Vite large-chunk advisory remains.
- Verified16/20/24/32px native strokes, default/explicit/semantic/disabled colors, Line/Solid and Cancel restoration, App Launcher Solid, responsive768/390px, retained control/vector footprint and no uncaught errors/icon-network requests.
-158 local /156 publish IDs preserved; outer Handoff UI/anchors, unrelated metadata and embedded app bytes preserved after excluding only the shared icon payload and2 color callsites. Three affected sections remeasured.
-12 protected source files remain byte-identical to the pre-edit checkpoint, including data/format/filter/permission/navigation/other component owners. Only More's hash and appearance metadata change in the registry.

Evidence: `docs/handoff/validation-artifacts/icon-visual-hotfix373/` includes direct Figma properties/token resolution, before/after/pilot metrics and screenshots, results and integrity checks. No blocker.

Only the dedicated Handoff repository is published; main project source remains uncommitted and pre-existing changes preserved. Deployment commit/status and live HTTPS byte check are recorded in `live-results.json`.
