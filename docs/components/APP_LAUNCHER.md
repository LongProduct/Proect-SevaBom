# App Launcher and Application Icons

Updated: 2026-12-08 (Update24). Scope: GLOBAL_SHARED — App Launcher.
Reference: [Menu list](https://www.figma.com/design/kVKzO1iNWcx05ilnUSRKJU/Seva-Design-System--Company-?node-id=30175-32309).

## Ownership

- `src/shell.js`: existing registry, launcher, routing, cached module lifecycle.
- `src/shell.css`: launcher-only presentation and application artwork wrappers.
- `src/application-icons.js`: one Figma icon mapping/composition for launcher,
  global header and pending-module illustration. No table/cell renderer changes.
- `assets/launcher/v2/`: unmodified downloaded Figma SVGs. Provenance and exceptions
  are in its [asset index](../../assets/launcher/v2/README.md).
- `build.py`: embeds icons and the mapping in both generated application files.
  No temporary Figma URLs are runtime dependencies.

## Launcher

Native full-height modal drawer, 604px capped at viewport width. Existing top-layer
backdrop, focus/inertness, slide animations and Escape/outside close behavior remain.
Header/footer stay fixed; only the body scrolls. Header padding 16px, body padding
12px 16px 16px, group gap 16px, title-to-grid gap 12px. Four equal grid columns with
12px gap; tiles use 16px 10px padding and an 8px icon-to-caption gap. Header/footer
are white; body uses the Figma canvas background. Application tiles show only the
existing icon and Title, centered, with8px gap. Titles wrap to at most2 lines with
ellipsis; tile/row heights hug the remaining content without a reserved description row.
Descriptions remain unchanged in registry data and appear in the full native tooltip,
together with the name and existing implementation status. The launcher Header subtitle
is a separate element and stays unchanged.
Search remains accent-insensitive and matches name/description; empty results use
the existing status message. Footer count derives from registry size.

Existing 26 production-prototype application entries, names, descriptions, groups
and routes are preserved. One Component entry is added under Setting ERP: 27 total
in the normal application. The Figma reference's additional business apps and static
"34" count are not copied into the registry. Pending implementation status remains
honest in tooltip and pending page; it is no longer an extra caption line.

## Icons

Call `SEVAGO_APPLICATION_ICONS.markup(moduleId, slotSize)` for visible application
artwork. The same composition serves 60px launcher and 32px header slots. The 84px
SVG exports contain effects around a 60px design slot, and retain their intrinsic
sizes with a -12px offset. Scaling applies to the artwork wrapper, not SVG root
width/height. People uses the six original Figma SVG/mask layers.

Registry enrichment only changes presentation metadata. Manufacturing Execution's
manifest, sidebar, pages, data, routes, table state and business callbacks are not
edited. Other modules without a matching icon keep their existing fallback.

## Validation

`tests/launcher-component.cjs` covers current routes, migration, launcher search,
asset load/geometry, icon parity across 26 mapped entries, cached Demo state,
Manufacturing before/after fixtures, direct links/reload/history, 390px viewport
and JavaScript errors. Historical legacy drawer tests use `?legacy=1`; this debug
bootstrap remains separate from the Component Playground.

## Global Header trigger — HOTFIX37.1

The existing `#apps` button uses shared semantic icon `apps`: original Seva
`Icon/General/dots-grid`, Style=Solid, node28723:55808,24 × 24px. Local SVG;
currentColor, existing Button geometry and interactions unchanged. Application
tile/module/company artwork is unaffected.
