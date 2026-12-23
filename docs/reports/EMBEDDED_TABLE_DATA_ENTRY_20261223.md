# Embedded Data Table v1.1 · Data Entry Patterns — 2026-12-23

Status: **Draft · Pending Handoff** (Product Design Lead review). SEVAGO Component Handoff not updated.
Scope: GLOBAL_SHARED (Embedded Table composition) + Component Demo. No business module migrated.

## Files

- `src/shared-embedded-table.js` (+ `.css`): v1.1 entry modes, cell editor, paste, lookup, drawer, import, dirty.
- `src/grid.js`: additive `api.focusCell(id,key)` (no change to Page Mode behaviour).
- `src/modules/embedded-table-demo-page.js` (+ `.css`): tabs *Product Detail Table – Edit*, *Data Entry Patterns*.
- `tests/embedded-table.cjs`: ET-01/02 updated (12 tabs, 38 tables), ET-18…ET-33 new, `ET_ONLY` filter.
- Docs: `docs/components/SHARED_COMPONENTS.md` § Data Entry (v1.1), demo `PAGE_SPECIFICATION.md`,
  `docs/handoff/WEEKLY_RELEASE.md` (Ready for Release row, status DRAFT · PENDING_HANDOFF), `CHANGELOG.md`.
- Checkpoint: `backups/checkpoint-embedded-entry-20261223/`.

## Reused shared components

Table Engine (`createTable` → `SEVAGO_GRID_HOST` → `SEVAGO_GRID`), Cell Library, Summary Row, Row Actions,
Image Preview, Form Fields (text, textarea, select, searchselect, product lookup, quantity, goldweight,
goldpurity, currency, date, calculated, images upload, checkbox / checkboxgroup / radio / switch, repeatable),
STD-NUM-001 (`SEVAGO_NUMBER.parseInput / calc / compare`), Master Record (Edit layout, sticky footer,
dialogs), Modal Portal (drawer), Keyboard Shortcuts, Toast. No new table, field or numeric engine.

## Not confirmed (business rules pending BA / Product)

- Product Edit: which order fields are editable (Khách hàng, Ngày đặt kept read-only); “Kênh bán” kept as the
  existing label (brief says “Loại đơn hàng”); who may change Màu xi mạ / Màu đá / Size (Demo role only);
  delete of products already in production; SL = 0 allowed (existing data has 0).
- TL vàng of a product / sample is Master Data and read-only; Bộ mẫu total weight (SL × TL) not summed.
- TL kim loại = TL tổng − TL đá (Mock); TL quy đổi 99.99 not computed (no approved formula).
- Thành tiền = SL × Đơn giá (Mock). Duplicate merging: never automatic.
- Image management permission; Import of `.xlsx` (no Shared Import parser — paste / CSV only).
- Audit history entries on save are not invented (history stays read-only, unchanged).
