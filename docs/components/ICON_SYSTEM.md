# SEVAGO Shared Icon System — Material Symbols Rounded

Generic UI icons in new Pages and Components must use `SEVAGO_ICON`. Reuse this
implementation; do not copy SVG helpers into modules or add another icon library.
Specialized Machine/Workstation SVGs, illustrations, brand/application logos,
avatars and actual scannable barcode/QR graphics are separate visual assets.

## Standard and integration

- Material **Symbols** Rounded; no legacy Material Icons font or mixed styles.
- Defaults: FILL **0**, weight **400**, grade **0**, optical size **20/24**.
- Color defaults to `currentColor`, inherited from the parent control.
- Sizes: Small 16, Default 20, Medium 24, Large 32, Extra Large 48px.
- Sidebar icons, including chevrons/collapse, are 20px. Sidebar stays 214/56px;
  all Shared Sidebar navigation items remain40px (Update22).
- One application-level script/font registration. Self-hosted official WOFF2
  subset is embedded in each standalone build; there is no runtime Google URL.
- [Google developer documentation](https://developers.google.com/fonts/docs/material_symbols),
  [official variable fonts](https://github.com/google/material-design-icons/tree/master/variablefont),
  [font provenance/license](../../assets/fonts/material-symbols-rounded/README.md).

## Shared component

```js
// The alias resolves through the central registry; a bundled canonical name also works.
const icon = SEVAGO_ICON.create({name: 'search', size: 20});
const button = document.createElement('button');
button.type = 'button';
button.setAttribute('aria-label', 'Tìm kiếm'); // required for an icon-only button
button.append(icon);

// An intentional selected state may opt into fill 1.
const selected = SEVAGO_ICON.create({name: 'star', fill: 1, size: 24});

// Cross-document table/module consumers use the same implementation, not a copy.
const nested = SEVAGO_ICON.create({name: 'search'}, {document: frame.contentDocument});
await SEVAGO_ICON.ready({document: frame.contentDocument});
```

| Property | Default | Accepted values |
| --- | --- | --- |
| `name` | required | Registry alias or bundled canonical Material Symbols name |
| `size` | 20 | 16, 20, 24, 32, 48; or `small`, `default`, `medium`, `large`, `extraLarge` |
| `color` | `currentColor` | Valid CSS color including tokens via `var(...)` |
| `fill` | 0 | 0/1; use 1 only for an intentional selected state/design-system rule |
| `weight` | 400 | Finite number 100–700 |
| `grade` | 0 | Finite number -50–200 |
| `opticalSize` | 20 for size ≤20, otherwise 24 | 20/24 |
| `className` | empty | Additional CSS class names |

API: `create`, `resolve(name)`, `isValid(name)`, `sizes`, `symbols`,
`registry.aliases`, `registry.sidebar`, `ready({document?})`, `status({document?})`.
The optional second argument to `create` selects an owner Document; it is not a
separate renderer. Readiness/status default to the application Document.

Names are checked before creating DOM. Unknown/unbundled names or invalid
properties throw an explicit error rather than producing a missing-glyph icon.
`src/shared-icon-registry.json` is the source of functional aliases and Sidebar
mapping. `manifest.json` is the source of official codepoints for the bundled set.
Aliases cannot shadow a different canonical name (build validates this); for example `tag` is the canonical hash symbol, while alias `tagLabel` resolves to `label`. Add names to the registry and explicitly update the font before using new names.

## Layout, states, accessibility and loading

The returned node is a decorative `span.sevago-icon` with `aria-hidden=true`,
fixed width/height, `flex:none` and `line-height:1`. Its glyph has its own font
family and axes, so selected/bold text does not implicitly change icon weight.
Parent controls own hover/active/disabled/focus/selected colors and focus rings.
The component creates no buttons or tab stops; the owning icon-only button must
provide an accessible label. Text buttons keep their visible labels.

Official private-use codepoints are rendered instead of ASCII ligature names.
Glyphs start hidden and become visible only after the FontFace loads. The fixed
box remains in loading/error states, preventing layout shift and fallback tofu.
Font failure keeps the glyph hidden and marks `data-icon-ready=error`; it never
shows a ligature name. `ready()` rejects on failure; the built-in background load
handles rejection, so it does not generate an unhandled error.

A WeakMap deduplicates FontFace/style installation per Document. Primary app
registration is eager, before Sidebar mounts. Grid iframe templates remain
unchanged and do not include duplicate icon-font payloads. Future iframe consumers
register the same local font through the existing shared API when first needed.

## Migration policy

Phase 1 installs this component and migrates only Shared Sidebar V3.1. Existing
Header, Button/Form/Table/Modal SVG helpers, unicode controls and Factory module
Lucide dependency remain for their current consumers.

[Phase 2 audit and proposed mapping](../reports/ICON_SYSTEM_MIGRATION_AUDIT_20261203.md)
is a review artifact. Broad replacement has not been performed. Review each
control's accessible label, measured geometry, disabled/focus/selected behavior,
iframe ownership and table copy semantics before replacing its old icon.

## Toolbar icon mapping — Update25, 2026-12-08

Shared Master Table Toolbar uses `SEVAGO_ICON.create` and Toolbar-specific registry
aliases (`toolbarFilter`, `toolbarSort`, etc.). Existing generic aliases and Sidebar /
Row Action / menu mappings remain unchanged. All icons are Material Symbols Rounded,
16×16px, FILL0 / weight400 / grade0 / opticalSize20 / currentColor. The existing32px
buttons, labels/tooltips/counts, Left/Right grouping, ordering, gaps/padding, states
and callbacks are retained. No extra text label is added.

| Function | Official Material Symbol |
| --- | --- |
| Bộ lọc | `filter_alt` |
| Sắp xếp | `sort_by_alpha` |
| Nhóm dữ liệu | `list_alt` |
| Quản lý cột | `settings` |
| Chế độ xem | `settings_applications` |
| Tìm kiếm | `search` |
| Làm mới dữ liệu | `refresh` |
| Xuất dữ liệu | `download` |
| Công cụ khác / Search settings | `more_horiz` |
| Dropdown / search-value chip | `keyboard_arrow_down` |
| Xóa tìm kiếm | `close` |

At UPDATE25 the official local WOFF2 subset was74 glyphs (the prior70 plus4 missing glyphs), with
Apache-2.0 and pinned provenance retained. Runtime needs no Google connection. Shared
Toolbar consumers (Component and all configured business pages) use the same mapping;
the isolated legacy debug bootstrap is not a Shared Toolbar consumer. Generic dropdown
menus/row icons keep their earlier aliases through the existing generic icon callback.
[Fresh verification](../reports/TOOLBAR_ICON_UPDATE_25_20261208.md).


## Column Management V2 — UPDATE 27

The same Shared Icon component serves all V2 panel/type/action/menu icons at16px,
FILL0/weight400/grade0/opticalSize20/currentColor. `dragIndicator` adds the official
`drag_indicator` glyph; `columnUp`/`columnDown` reuse existing Rounded chevrons.
The current official local subset contains75 glyphs (94,116 bytes). Existing alias
values and codepoints remain unchanged. Machine/Workstation assets are untouched.
