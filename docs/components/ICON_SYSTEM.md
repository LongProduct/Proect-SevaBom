# SEVAGO Shared Icon System — UPDATE37

Generic UI icons use the existing `SEVAGO_ICON` API and one Shared SVG Renderer.
Primary source: [Seva Design System, Icons / Style variants](https://www.figma.com/design/kVKzO1iNWcx05ilnUSRKJU/Seva-Design-System--Company-?node-id=29064-28), **Line**.
HOTFIX37.1 exception: only the Global Header App Launcher (`apps`) uses original
`Icon/General/dots-grid`, **Solid**, node28723:55808, at24 × 24px.
Only functions without a matching approved Line asset use official **Material Symbols
Rounded**, FILL0 / weight400 / grade0 / opticalSize20. All assets are local SVGs.
This contract supersedes the earlier font-based generic icon migration policy.

## Registry and sources

`src/shared-icon-registry.json` owns existing functional aliases, Sidebar mappings,
React import-name mappings and semantic records. Every record includes semanticName,
source, originalName, style, local asset path and SHA256; Seva records identify the
original file/node, and fallback records give a reason and pinned official source URL.
There are124 semantic records:110 Seva (109 Line /1 Solid) /14 Rounded, sharing120 base SVG files; registered active variants add37 unique assets (157 referenced SVGs total).
Shared file references avoid duplicate asset copies. SVG exports retain their original
geometry; the renderer applies currentColor and the existing control's dimensions.

- Seva SVGs: `assets/icons/seva-line/`; read-only Figma node exports, no redrawing.
- Seva Solid exception: `assets/icons/seva-solid/dots-grid.svg`; exact original Figma export, currentColor via the shared renderer.
- Rounded SVGs: `assets/icons/material-rounded/`; official `symbols/web/.../materialsymbolsrounded/` exports, Apache-2.0 license retained.
- Logos, Application/Module Icons, Company Logo, portraits, machine/workstation SVGs,
  minimap geometry, barcode/QR encodings and the approved loading spinner are distinct
  visual assets and are not generic icon replacements.

## Existing API

```js
const icon = SEVAGO_ICON.create({name:'search',size:20});
button.setAttribute('aria-label','Tìm kiếm');
button.append(icon);
const nested = SEVAGO_ICON.create({name:'search',size:16},{document:frame.contentDocument});
await SEVAGO_ICON.ready({document:frame.contentDocument});
```

`create`, `resolve`, `isValid`, `sizes`, `symbols`, `registry.aliases`,
`registry.sidebar`, `ready` and `status` remain available. `registry.icons` exposes
provenance. `hydrate(document)` replaces marked legacy image slots through the same
renderer while retaining their computed box and positioning.

The result is a decorative `svg.sevago-icon`, not a font glyph/span. It has
`aria-hidden=true`, `focusable=false`, fixed requested intrinsic size and100% default
opacity. Default color is Neutral/950 (#000000); explicit `color`/`currentColor`,
semantic/inverse component contexts, active Primary and Disabled overrides remain.
The owning control still provides accessible labels, states, events and focus rings.
Named sizes16/20/24/32/48 remain; positive numeric sizes preserve legacy12/18px and
other existing UI slots. CSS sizing classes on React SVGs remain authoritative.

Options `name`, `size`, `color`, `fill`, `weight`, `grade`, `opticalSize`, `className`
remain accepted. Static approved SVG assets do not implement variable-font stroke
axes: weight/grade are validated for caller compatibility, not used to redraw paths.
Default/Hover preserve the original Line variant. Active/Selected/Applied use the
registered original Solid SVG, or official Rounded Fill1 SVG. No path is filled to
simulate another style. App Launcher remains always Solid.
Unknown names and invalid props throw; no ligature text or missing-glyph box appears.
`ready()` installs scoped styles and resolves immediately; no icon font is loaded.

## Shared consumers and packaging

- Shared Sidebar, Header, Toolbar, Table Cell/Header/Filter/Column Management,
  Pagination, Row Actions, Scope controls and Preview close/navigation controls use
  the same renderer; existing generic SVG path helpers are removed.
- Factory Monitor2's90 prior Lucide import names map through a thin React adapter
  (`src/shared-icons.tsx`) that calls this renderer. Existing size/class/color/event
  props remain. No Lucide library implementation is bundled or required.
- Per-document SVG templates are cached in a WeakMap and cloned with `importNode`
  into the requested Document. One scoped style installation per Document.
- `build.py` packages the registry's referenced SVGs. The React build uses the same
  source/registry, with a standalone local-data fallback. No runtime Figma API,
  Google icon CDN or icon font request; no Icon Library/Showcase/menu is added.
- Historical generic image/font assets remain where required by retained backups or
  tooling; unused old icon payloads are not embedded in the current application.

The existing Factory Monitor2 typography Google-font links are unchanged; they are
not an icon dependency and remain outside this icon-only migration.

## Verification and Handoff

[Fresh UPDATE37 verification](../reports/SHARED_ICON_UPDATE37_20261214.md).
Existing Handoff `D-17` and its embedded shared icons are synchronized through the
focused generator; no new page or Feature ID. All unrelated snapshot features remain.

## HOTFIX37.2 — interactive states

`create({name,state,disabled})` supports `default`, `hover`, `active`, `selected`,
`applied`; Disabled is independent and retains the corresponding variant. Existing
`fill:1` selects a registered active variant when supported. `setState(svg,options)`
updates the same SVG element and retains its dimensions/classes/position. Registry
`variants.active` records the original local asset, source, style/fill, node/URL and
SHA256.37 semantic mappings share36 added active assets:29 original Seva Solid SVGs
and7 official Material Symbols Rounded Fill1 SVGs. No invented SVG or icon library.

`bindState(control,{icons})` explicitly follows existing active/selected/pressed/
checked/current/expanded attributes. It shares one attribute observer per control
and returns an idempotent release function. Toolbar destruction/React effect cleanup
release bindings. Immediate Add/Copy/Export/Refresh/Edit/Delete actions do not bind.
Sidebar and Pin/Filter/visibility indicators render directly from their existing state.
Pin active is Solid + `--brand`/`--primary`; unpin restores Line or removes the indicator
under the existing visibility rules. Disabled uses component-scoped
`--sevago-icon-disabled-color` → existing `--text-disabled` → #98A2B3 fallback, without
changing global tokens. Geometry, visibility, callbacks and stored config are untouched.

## HOTFIX37.3 — Figma stroke and appearance

Audit confirmed original Seva Line stroke1.4 on the four target assets. At16px,
24px SVGs rendered0.9333px stroke and20px SVGs1.12px because viewBox scaling also
scaled strokes. Shared Renderer now uses `vector-effect:non-scaling-stroke` only
on Seva Line stroked shapes. It retains each asset's own stroke width, viewBox,
vector/frame distinction and all Solid/Material filled geometry. No global stroke
weight increment or new strokes on filled Material Symbols.

Neutral/950 resolves to #000000 (Figma variable1388:103). Icon/Primary in Figma
currently aliases Neutral/900 #262727; the requested950 default deliberately takes
precedence. Toolbar previously inherited #4C4D4D from its label. Controls now use
the shared neutral default; active/disabled/inverse and explicit custom colors
remain caller-owned. Default opacity was already1 and remains1.

Default token hook: `--sevago-icon-default-color`; semantic context hook:
`--sevago-icon-color`. Omitting `color` uses this neutral default, explicit
`color:'currentColor'` keeps inheritance, and changing an interactive state restores
the appropriate default or active color. Existing Primary/Danger/Error/Sidebar/
Preview contexts preserve their semantic/inverse colors.

The current original More Line node2866:85340 exports24px, vector16 × 2. Its older
local20px export was refreshed from Figma; the rendered16px vector footprint stays
10.6667 × 1.3333 before stroke. Frame size is not vector path size.


## UPDATE38 — Home icon

Manufacturing Home uses original Seva `General/home-01`: Line28723:42336 and
Solid28723:56244 from filekVKzO1iNWcx05ilnUSRKJU. Local home-01.svg files retain
original24px viewBox/path geometry and native1.4 Line stroke; existing Shared Icon
Renderer handles currentColor,Neutral950/non-scaling stroke and Active/Selected Solid.
No other icon/brand asset is replaced.

## Attendance Sidebar icons — 2026-12-23 (Draft, MODULE_ONLY)

Five level-1 Chấm công menus had no matching Seva Line icon and fell back to `grid_view`. Added the official
Material Symbols Rounded 20px SVGs (Fill0 + Fill1 active), downloaded unmodified from the same pinned commit
`10ecc14…` with URL + SHA256 in the registry: `manage_accounts`, `pregnant_woman`, `calendar_clock`, `fingerprint`,
`table_chart` (self-aliases), and Sidebar mappings by page ID: `managers`, `maternity`, `rostering`,
`attendance-data`, `timesheets`. `home` → `home` and `configuration` → `settings` were already mapped. No other icon,
mapping, size, renderer or Sidebar code changed. Handoff not updated.
