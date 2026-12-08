# Material Symbols Rounded — SEVAGO subset

Official Google font, not the legacy Material Icons font. Apache-2.0 license is
retained in `LICENSE` and also embedded in both standalone HTML distributions.

- Font: `material-symbols-rounded.woff2`, 94,116 bytes, 75 symbols.
- SHA-256: `d26c3633e19e63f39d77d8931f6e8e453dbba820c14fe93b8b0b8b602415c804`.
- [Official documentation](https://developers.google.com/fonts/docs/material_symbols).
- [Official variable-font repository](https://github.com/google/material-design-icons/tree/master/variablefont).
- `manifest.json` retains exact Google Fonts CSS/WOFF2 URLs, pinned upstream
  codepoint/license commit, download timestamp, glyphs and checksum.

Default use is FILL 0, weight 400, grade 0 and optical size 20/24. The downloaded
font preserves the native optical axis 20–48; the shared component intentionally
accepts only 20/24 under the SEVAGO standard. The CSS API request, requested ranges
and inspected native axis ranges are recorded separately.

Runtime/build require no Google connection, API key or authentication. The local
WOFF2 is embedded once at application level by `build.py`; the same
`SEVAGO_ICON` implementation can register it once per target Document if needed.

To add a glyph: update `src/shared-icon-registry.json`, explicitly run
`python3 scripts/update-material-symbols.py` with network access, review manifest
and license, then `python3 build.py`. Build validates checksum, Sidebar aliases
and exact registry/subset agreement; it never downloads or updates the font.

Update25 adds four official glyphs for Toolbar-only aliases: `sort_by_alpha`,
`list_alt`, `settings_applications`, `keyboard_arrow_down`. Existing generic/Sidebar
aliases and glyph codepoints are unchanged. Full provenance is in the updated manifest.

UPDATE27 adds the official `drag_indicator` glyph for Shared Column Management V2;
all existing aliases/codepoints are retained. The font manifest records provenance.
