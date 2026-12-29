# UPDATE37 — approved generic SVG assets

Seva Line assets are exact read-only SVG exports from the user-provided Seva Design
System Figma file, section29064:28. Original component names/node IDs and per-file
SHA256 are recorded in `src/shared-icon-registry.json`. They were not redrawn.

Rounded fallback SVGs come from Google's official `material-design-icons` repository,
`symbols/web/<name>/materialsymbolsrounded/<name>_20px.svg`, pinned at commit
10ecc14790612ca8fd164e3f4ffe9c16fc50d5b7. Their Original Name, URL, default axes,
SHA256 and reason for fallback are in the same registry. Apache-2.0 is retained at
`material-rounded/LICENSE`. This is Material Symbols, not legacy Material Icons.

The build reads only referenced assets; repeated semantic uses share one file.
Logos, application illustrations, machines/workstations and scan symbols are separate.

HOTFIX37.1: `seva-solid/dots-grid.svg` is the unmodified original Figma export of
Icon/General/dots-grid, Style=Solid (28723:55808),24 × 24px, used only by the Global
Header App Launcher. All other functional icon mappings retain their styles.

HOTFIX37.2 adds original Seva Solid and official Rounded Fill1 pairs only for the
existing interactive controls. `variants.active` in the shared registry owns exact
provenance/hashes; base records and App Launcher exception remain unchanged.

HOTFIX37.3 refreshes only More Line (node2866:85340) from the current original24px
Figma export. Native stroke widths remain in SVGs; the Shared Renderer controls
stroke scaling, not path edits or a blanket stroke-weight increment.

UPDATE38 adds original Seva General/home-01 Line (28723:42336) and Solid (28723:56244), exported read-only from the same Design System file. Registry hashes/source IDs track both; no artwork redrawn.

Attendance Sidebar (2026-12-23) adds official Rounded Fill0 / Fill1 pairs `manage_accounts`, `pregnant_woman`,
`calendar_clock`, `fingerprint`, `table_chart` from the same pinned commit; hashes and URLs are in the registry.

Approval Participants (2026-12-29, Pending Product Design Review) adds official Rounded Fill0 `circle` (status Chưa đến lượt)
and `comment` (approval comment indicator) from the same pinned commit: the supplied Seva section has no equivalent Line icon.
Hashes and URLs are in the registry.
