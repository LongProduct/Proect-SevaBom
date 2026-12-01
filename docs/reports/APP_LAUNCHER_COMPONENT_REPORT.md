# App Launcher / Component module validation

Date: 2026-12-01. Scope: GLOBAL_SHARED launcher/icons + Component MODULE_ONLY.
Reference: Figma `kVKzO1iNWcx05ilnUSRKJU`, Menu list `30175:32309`.

## Delivered

- Existing launcher refined to Figma spacing/background/4-column layout. Catalog
  retains its original 26 entries and adds Component under Setting ERP (27 total).
- 26 application IDs map to original Figma artwork; launcher, header and pending
  module illustration use the same composition. 38 SVG source assets have a local
  dimensions/checksum manifest; no runtime Figma download URLs.
- Purple Component gear and canonical `#/apps/component/master-table-demo` route.
- One existing Playground workspace/table, with unchanged schema/data/scenarios,
  moved from Recruitment. No new shared table/cell renderer/layout engine.
- Personal Saved Views migrate only the exact old Playground identity, retain old
  storage keys, and never overwrite existing Component views.
- Explicit old Recruitment Demo route redirects to Component. Recruitment no longer
  exposes that menu. Historical ERP debug bootstrap remains available via `?legacy=1`.

## Actual fresh verification

Chrome headless / local server `http://127.0.0.1:6191`:

| Check | Result |
| --- | --- |
| `python3 build.py` | PASS; both generated HTML files identical |
| `node --check` changed JavaScript | PASS |
| `tests/launcher-component.cjs` | 9 PASS, 0 FAIL |
| `tests/master-table-playground.cjs` | 10 PASS, 0 FAIL |
| `tests/print-rejections.cjs` | PASS; columns/status/selection/filter/demo XLSX/state/responsive |
| `tests/returns-page.cjs` | PASS; both schemas/status/filter/state/isolation/responsive |
| `tests/bag-weighing.cjs`, legacy test URL | PASS; schema/selection/search/filter/state/responsive |
| `tests/bags-page.cjs`, legacy test URL | 16 PASS, 0 FAIL |
| `tests/launcher-drawer.cjs`, legacy test URL | 6 PASS, 0 FAIL |
| Default-app Manufacturing before/after fixture | PASS: four business pages, header/sidebar/routes/tabs/cells/36px rows |
| Uncaught JavaScript errors | None in completed suites |

The old Bag/Weighing scripts assume the first iframe is their business table and
an original Recruitment ERP workspace. An initial run against the normal Playground
bootstrap selected the hidden Demo frame. They were then run against their documented
legacy bootstrap; no application code was changed to accommodate this test assumption.
The new launcher suite scopes frames by owning page and checks the normal app.

Visual inspection: `/tmp/sevago-launcher-new-top.png`,
`/tmp/sevago-launcher-new-bottom.png`, `/tmp/sevago-launcher-mobile.png`,
`/tmp/sevago-component-module.png`. Desktop 1500×1000 and mobile 390×844 checked.
Artwork load, intrinsic sizes, header/launcher parity, wrapping, body-only scroll,
search, keyboard/outside dismissal and route history/reload verified.

## Preservation and limitations

Checkpoint: ignored `backups/pre-launcher-component-update/` preserved source,
standalone output, initial Git status and hashes before this task's edits.
`tests/launcher-component-source-audit.json` records byte-identical shared grid/CSS,
Manufacturing manifest and business page/data sources, and Playground fixtures.

The Factory Monitor 2 bundle was already modified at task start and changed again
concurrently outside this task. It is recorded as EXTERNAL_CHANGE, not reverted,
rebuilt, committed, or attributed to launcher work. Its ongoing Builder/floor-plan
work is not certified by this launcher task. `.gitignore`, `scripts/`, Factory 2
source/reference directories and that bundle are preserved as separate ongoing work.

**Unverified asset:** Logistics/Giao nhận has no explicit matching variant in the
provided menu/icon-set metadata. Its prior icon remains consistently in launcher
and header pending the user's mapping. No invented icon or business behavior.

No production API/data mutation, permissions expansion, table engine/cell renderer
change, design token change, commit, push or deployment in this task.
