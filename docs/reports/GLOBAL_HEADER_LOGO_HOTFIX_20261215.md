# Global Header Module Logo — 2026-12-15

Scope: Global Header logo containment only. User confirmed32×32px after Figma inspection.

## Cause and Figma reference

[Figma Header3824:38080](https://www.figma.com/design/kVKzO1iNWcx05ilnUSRKJU/?node-id=3824-38080)
measures1440×56px, padding8/12px. Its Logo instance
`I29278:18474;28214:1540` measures32×32px. The3D MES master30419:31546
has a60×60px design frame and84×84px render bounds including effects.
The old Header placed that84px export at−12px inside a60px canvas and
scaled the canvas by32/60, producing a44.8px image element and negative overflow.

Asset inspection found no removable blank12px margin: opacity>0 spans84px;
opacity>127 spans the central60px. The outer region contains the original shadow.
No source asset was cropped, edited, re-exported or replaced.

| Measurement | Before | After |
| --- | --- | --- |
| Global Header |56px |56px |
| Logo wrapper |32×32px; shrink allowed |32×32px; shrink0; padding0 |
| MES image element |44.8×44.8px |32×32px |
| Header artwork canvas transform |scale(32/60) |none |
| Fitting |overflowed design slot |complete export, object-fit:contain |
| Launcher application logo |60px design slot |unchanged |

The full export, including its shadow, now fits inside32px. The opaque central
artwork is consequently smaller than the old overflowing rendering. Composite
People logos retain their original layers and masks, fitted through coordinates;
no CSS scaling is needed on the Header. Launcher rendering retains its previous
composition. App Launcher Button32px, Solid icon24px, title, colors, Header padding,
gaps, navigation and interactions remain unchanged. Existing14/16px responsive
Header typography is preserved.

## Files

Runtime source:
- `src/application-icons.js`: additive `{fit:'contain'}` option on existing markup API;
  original default/Launcher composition retained.
- `src/shell.js`: both Header callers request contain at32px.
- `src/shell.css`: fixed wrapper, zero padding/no shrink, contained images, removes
  old Header scale/negative-position rules.

Documentation: Shared Components, UI Specifications, Master Layout, CHANGELOG and
Handoff catalog A-02/A-03. Generated main HTML outputs were rebuilt using build.py.
Only the existing Handoff payload and affected metadata/measurements were patched,
using `sync_header_logo_hotfix.py` and `measure-header-logo-hotfix.cjs`.
No Feature Checklist changes: no feature or business interaction was added/removed.

## Fresh validation

- `python3 build.py`: PASS; JS syntax/Python compile and git diff --check: PASS.
- `tests/header-logo-hotfix.cjs`:6/6 application checks;5/5 local Handoff;
  5/5 publish-artifact Handoff. Total16/16 PASS, no runtime errors.
- All27 registered modules checked; default/fallback and composite logos fit32px.
- Viewports1728,1440,1024,768,390px;56px Header and center alignment retained.
- Same baseline module asset registry and Header/button/title metrics.
- Launcher60px, search/navigation/ESC/Solid24px verified. Screenshot comparison
  tolerance1/255 per channel accommodates rasterization; original assets preserved.
- Source protection compared all checkpointed src/assets; only the three listed
  runtime files changed. Table Engine, business modules/data and icon assets intact.
- Handoff167local/165published existing IDs and anchors preserved. Metadata outside
  A-02/A-03, features, unrelated measurements and outer HTML bytes preserved.
- No full-project performance audit or unrelated table regression claimed.

Evidence: `docs/handoff/validation-artifacts/header-logo-hotfix/`.
Checkpoint: `/tmp/sevago-header-logo-20261215-100241/checkpoint.tar.gz`.

## Publication

Dedicated Handoff commit: `87b73346c4360f63469ea0ae3df891343e9c9b6b`.
[Global Header Handoff](https://longproduct.github.io/sevago-component-handoff/#A-02)
and [Logo Handoff](https://longproduct.github.io/sevago-component-handoff/#A-03).
Embedded tested publish hash: `fa8c1d0dc4963929eb456c52d655518959ff72e07934bba837047a07b4dbb802`.
Live build/delivery verification is recorded in `live-results.json`.
Main application repository changes remain uncommitted; no main-project push.

No implementation blocker. QA server6474 is temporary; existing dev5173 retained.
