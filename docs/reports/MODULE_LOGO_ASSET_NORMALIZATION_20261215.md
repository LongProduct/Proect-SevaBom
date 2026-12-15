# Module Logo Asset Normalization — 2026-12-15

Scope: Global Header module logos only. All27 registered modules audited.

## Cause / result

22 logos (21 single exports + composite People) use84px effect canvases around
60px main artwork. The margins are not entirely transparent: they contain the
original exterior drop shadow. Fitting the whole84px canvas into32px made the main
logo approximately22.86px.5 other assets already fill their60px frame.

The Header now uses22 derived SVG artboards corresponding to the original60px
design area; the main logo occupies32×32px.5 full-frame original assets are reused.
No CSS scale compensation,stretching,recoloring,rasterization or new logo drawing.
Wrapper/image remain32px,object-fit:contain,flex-shrink0. Header56px,gaps,title,
buttons,App Launcher Solid24px icon and interactions remain unchanged.

Exterior shadow outside the60px design artboard is excluded only on Header. This
is the visual change needed to make the main shape fill32px. Original foreground
geometry,proportions,colors,gradients and inner effects remain. Vector bounding
boxes fit the artboard; no foreground content is cropped. All original Launcher
exports remain untouched,including their exterior effects and60px composition.

## Changed files

- `src/application-icons.js`:existing contain branch selects a normalized Header
  asset when available;default Launcher branch,registry URLs/API and composition retained.
- `build.py`:distinct Header asset keys and manifest freshness checks.
- `tools/normalize_header_logos.py`:deterministic source-to-Header asset generator.
- `assets/launcher/header/`:22 generated SVGs,source/hash/artboard manifest and README.
 21 exports retain their entire original body byte-for-byte;only root viewport
  metadata changes. People retains original six SVG layers/masks and placements,
  with internal IDs namespaced;original path data and color tokens verified.
- Shared Components,UI Specifications,Master Layout Header specification,CHANGELOG.
- Handoff A-02/A-03 catalog and generated artifact;focused sync generator
  `docs/handoff/tools/component/sync_header_logo_normalization.py`.
- `tests/header-logo-asset-normalization.cjs` and related validation evidence.
- Main HTML outputs regenerated with `python3 build.py`.

No CSS,shell,page,Dashboard,Master Table,original asset or business-data files changed.
Only original-source changes were application-icons.js and build.py;new Header
assets/tools/tests/docs are additive. Pre-existing modified/untracked work preserved.

## Fresh validation

| Suite | PASS |
| --- | ---: |
| Application Header/Launcher/baseline/assets |7/7 |
| Local Handoff |6/6 |
| Publish-artifact Handoff |6/6 |
| Total |19/19 |

- Build,JS syntax,Python compilation,git diff --check:PASS.
- All27 module logos raster-check32×32px optical bounds at alpha>127.
- All22 normalized SVGs have foreground geometry inside their logical artboards.
-21 single assets preserve source body exactly;People preserves every original
  vector path and color token. Original-source hashes match the manifest.
- Generator rerun is deterministic;build rejects stale source/derivative hashes.
- Desktop/tablet/mobile1728/1440/1024/768/390. Header/button/title metrics match
  checkpoint;no CSS transforms or image overflow. Launcher60px/search/navigation/
  ESC and original assets retained. Screenshot comparison allows1/255 rasterization
  tolerance;no layout/typography/color-state changes. No runtime errors.
- Source protection compared checkpointed src/assets/build input:all prior files
  except application-icons.js/build.py are byte-identical. No table audit performed.
-167local/165published Handoff IDs/anchors preserved. Only A-02/A-03 metadata/
  measurements updated;all unrelated sections,features,outer document bytes and
  original Launcher asset-map entries preserved. Generator is idempotent.

Evidence:`docs/handoff/validation-artifacts/logo-asset-normalization/`.
Checkpoint:`/tmp/sevago-logo-normalization-20261215-103837/checkpoint.tar.gz`.
Output delta:+136,216raw bytes /+27,270gzip bytes;no new dependency.

## Publication / status

Dedicated Handoff commit:`2489e93763f0dcddf8969df29fe5a4b3c9f8e09d`.
Tested embedded hash:`685eb84bab24186c01ee02f6b93cdd3956f799bb9bc6500f8970259e59e3a886`.
[Logo Handoff](https://longproduct.github.io/sevago-component-handoff/#A-03).
Live build/delivery check is recorded in `live-results.json`.

No blocker. Main project remains uncommitted;no main-project push.
Temporary QA6476 stopped after validation;existing dev5173 retained.
