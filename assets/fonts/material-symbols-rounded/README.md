# Material Symbols Rounded — SEVAGO subset

Official Google font, not the legacy Material Icons font. Apache-2.0 license is
retained in `LICENSE` and also embedded in both standalone HTML distributions.

- Font: `material-symbols-rounded.woff2`, 88,752 bytes, 70 symbols.
- SHA-256: `b93c6263dc2eb4571e27ee3aefe58bcc774c8440f17b53d48cf0025967441170`.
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
