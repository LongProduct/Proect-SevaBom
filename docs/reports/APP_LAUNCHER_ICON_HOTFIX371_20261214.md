# HOTFIX37.1 — App Launcher Solid icon

Completed 2026-12-14. Scope: Global Header App Launcher only.

## Result

- Existing semantic name `apps` now maps to original Seva `Icon/General/dots-grid`, Style=Solid, node `28723:55808`,24 × 24px.
- Original SVG downloaded from the asset URL returned by Figma design context; path geometry and viewBox retained without redrawing. Provenance/SHA256 recorded in the existing registry.
- Scoped Shared Icon fill rule preserves currentColor for this Solid asset. All122 other semantic mappings, aliases, button dimensions/padding/gap/alignment and interaction styles match the pre-edit checkpoint.
- Application/module/company logos and tile artwork unchanged. Existing unreferenced Line export retained; only referenced SVGs are packaged.

## Files

- `src/shared-icon-registry.json`, `src/shared-icon.js`, `assets/icons/seva-solid/dots-grid.svg`.
- `assets/icons/README.md`, `docs/components/ICON_SYSTEM.md`, `docs/components/APP_LAUNCHER.md`, `docs/components/SHARED_COMPONENTS.md`, `docs/standards/UI_SPECIFICATIONS.md`, `CHANGELOG.md`.
- Handoff `components.txt`, focused `sync_launcher_hotfix371.py` and `measure-launcher-hotfix371.cjs`; generated existing local Handoff and dedicated repository `index.html`.
- `tests/app-launcher-hotfix371.cjs`; existing icon regression assertion updated for the explicit Solid exception.
- `index.html` and `SEVAGO_Advanced_Data_Table.html` regenerated via `python3 build.py`; identical outputs.

## Fresh validation

- Build, JavaScript/Python syntax and `git diff --check`: PASS.
- Focused application suite:7/7 PASS. Original9-path SVG match; other mappings identical; default/hover/focus/disabled geometry/color comparison with captured pre-edit application; trigger opens/closes across all27 modules; search, Escape/outside close; inherited color;1440/768/390px; no uncaught errors/icon-network requests.
- Existing local Handoff:5/5 PASS. Dedicated publish artifact:5/5 PASS. Total17/17 focused browser groups.
- A-02/D-17 measurement refreshed on both snapshots, including Header default/hover/focus. Handoff canvas scaling is accounted for using CSS dimensions inside its iframe; an initial screenshot-space assertion was corrected before the final passing run.
- Existing158 local /156 publish Component+Feature IDs retained in order, with no duplicates. Outer Handoff HTML/anchors unchanged; unrelated catalog and embedded app bytes unchanged after normalizing only the apps record/asset and Solid color rule.
- Evidence: `docs/handoff/validation-artifacts/launcher-hotfix371/`.

## Delivery

Dedicated Component Handoff release: `6d4168b` (only `index.html`). Main project working tree remains uncommitted; prior work preserved. Deployment/live check recorded in `live-results.json` alongside the evidence.

No blocker. No full table audit or unrelated module redesign performed.
