# UPDATE37 — Shared Icon System verification

Completed in the existing Shared Icon system. No Icon Library/Showcase, new Page,
Sidebar entry or Module Component scope expansion.

## Source inventory and mapping

- 123 semantic icon records;109 approved Seva Design System Line /14 official Material
  Symbols Rounded fallbacks. These reuse119 unique local SVG files:105 Seva /14 Google.
- 87 existing functional aliases retained;90 former Factory Monitor2 Lucide import
  names mapped through one React adapter.25 React UI files changed imports only;
  65 other React source files were byte-identical to the pre-edit checkpoint.
- Registry owns Semantic Name, Source, Original Name, Style, Local SVG path, SHA256,
  original Figma file/node or pinned Google source URL and reason for fallback.
- Primary source: file `kVKzO1iNWcx05ilnUSRKJU`, section `29064:28`.1,173 Line
  components were inventoried. Assets were exported read-only from the original
  nodes; none were redrawn. The whole-node download endpoint initially included
  ancestor backgrounds; exact node.exportAsync SVG exports avoided that artifact.
- Google fallback SVGs: official Material Symbols Rounded20px, FILL0/weight400/
  grade0; commit `10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7`. Apache-2.0 retained.
- Fallbacks cover print-disabled, industrial machine/factory, First/Last Page,
  barcode, alpha sort, list-alt, settings-applications, drag indicator, flame,
  plain pause, composite shapes and shield-warning. Reasons are recorded per icon.

## Files/components changed

- `src/shared-icon.js`, `src/shared-icon-registry.json`, `assets/icons/`, `build.py`.
- Existing Grid icon helper, group-type semantic icon, sort/rule drag handles,
  Bag Scope/Weighing and existing Image/Barcode/Attachment Preview icon controls.
- Existing factory monitor generic controls; Factory Monitor2's thin React adapter,
  virtual asset-data build integration,25 import callsites and package/lockfile.
  The unused Lucide dependency was removed after verifying no source consumers.
- ICON_SYSTEM, UI_SPECIFICATIONS, SHARED_COMPONENTS, MASTER_TABLE_CHECKLIST,
  Documentation Index, CHANGELOG and affected existing Handoff D-17 sources.
- Focused handoff generator/measurement and icon browser tests; the existing
  `tests/shared-icons.cjs` entry now runs the current SVG contract.

## Renderer and protection

The existing create/resolve/isValid/ready/status API remains. The renderer uses
per-Document cached SVG templates and importNode; assets retain original paths.
CSS currentColor and caller dimensions preserve control states and sizing. The
React adapter calls the same renderer and retains CSS sizing classes and SVG props.
No icon font, runtime Figma API or Google icon CDN is needed. Literal ligature names
cannot appear. Static SVGs retain approved Line geometry; legacy weight/grade
options are validated for API compatibility, not used to redraw the SVG.

Fresh before/after geometry comparison covered Header, Sidebar, Page Header,
Primary/Secondary Tabs, Toolbar tools, pagination/footer and rows. Existing dimensions
and typography matched. Rows36px, Primary44px/padding0 12, Sidebar220/56,
Toolbar controls32px/icons16 and Sidebar icons20 remain.

No data/schema/business callbacks changed. Protected source hashes cover data,
number/person/date adapters, Sidebar/data-page CSS, application icons and scan
encoding code. Table matching/comparison/copy/value-list/numeric algorithms are
unchanged. The Group cell's visual icon was deliberately rebound to Users rather
than data grouping; its value/tag behavior is unchanged. Machine/Workstation visual
logic, illustrations and branding were preserved. Only icon imports changed in
those React UI consumers.

## Fresh verification

- `python3 build.py`: PASS; generated application outputs identical.
- Factory Monitor2 Vite build: PASS; TypeScript `tsc --noEmit`: PASS.
- Master Layout API:9/9 PASS.
- Table UI refinements:16/16 PASS.
- Module business regression:6/6 PASS.
- UPDATE37 SVG/API/source/geometry/React/responsive checks:11/11 PASS.
- Existing local Handoff:6/6 PASS; release Handoff:6/6 PASS, fully offline.
- Total54/54 browser check groups PASS; no missing icons or uncaught errors.
- Source syntax and `git diff --check`: PASS.

The older engine suites initially targeted the new default Component page instead
of their legacy fixture. Their fresh successful runs use `?legacy=1`. Font/glyph-only
assertions belong to the previous contract and were replaced by the SVG tests.

## Handoff synchronization

Only D-17 catalog/specification/measurement and embedded icon payload/helpers changed.
Existing local158 / online156 Component+Feature IDs, all anchors, outer Handoff UI,
other feature entries and measurements remain intact. The existing delivery versions
were retained; unrelated Number/Attachment/Date migrations were not added.
Dedicated Pages release commit: `661f2a6` (index.html only). Main application repository
was not committed/pushed. Deployment and HTTPS check details are in the evidence.

## Limitations and retained assets

No Figma access/export blocker remains. Existing old assets required by historical
backups/font-update tooling remain on disk; current builds do not package unused
legacy icon payloads. Duplicate new SVG files were checked by hash: none remain.

Factory Monitor2 still has pre-existing Google typography-font links. They are
outside the icon migration; no icon depends on them and typography was not redesigned.
The Vite build reports its existing large-chunk advisory; this update does not claim
a full performance audit or code-splitting refactor.

[Evidence](../handoff/validation-artifacts/icons-update37/).
