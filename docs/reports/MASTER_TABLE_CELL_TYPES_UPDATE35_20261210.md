# UPDATE35 - Master Table Full Cell Types Demo

Scope: PAGE_ONLY, Component > Master Table Demo > Cell Types. Verified2026-12-10.

## Delivered coverage

All now contains **69 unique columns /35 real shared renderer types**, using the same
**60 record IDs**. No automatic column groups, fake renderer or shared engine change.

| Added or clarified | Implementation |
| --- | --- |
| Number presets | INTEGER, WEIGHT, PURE_GOLD, WEIGHT_LOSS, WEIGHT_RECOVERY, PURITY, KARAT, LOSS_RATE, PERCENTAGE, UNIT_PRICE_VND, CURRENCY_VND, CURRENCY_USD, DIMENSION, CARAT |
| Decimal | Separate Custom Decimal6dp field; original base Decimal format preserved |
| Person | Photo + leading-zero employee ID + full name; missing ID/name/avatar/person and broken-photo fallback |
| Images | Single and Multiple Images through the shared gallery |
| Attachments | Single text/PDF/other file, Multiple Files, Mixed Attachments, unsupported technical/generic files, loading/missing source and independent permissions |
| Dates | Date, DateTime, CreatedTime, ModifiedTime, null and timezone-boundary fixtures; actual UPDATE34 condition filter on Date headers |
| Edge cases | Default, negative, zero, large/small numbers, trailing zero, empty, null, long content/overflow, multiple values, broken media and permission states |

All35 renderer keys were compared to the actual `display()` switch in `src/grid.js`:
text, longtext, number, currency, select, multiselect, person, group, date, datetime,
checkbox, image, images, attachment, url, email, phone, barcode, qrcode, formula,
lookup, relation, oneway, twoway, progress, rating, location, signature, flow, button,
numbering, createdby, modifiedby, createdtime, modifiedtime.

Variable preset precision is explicit Demo configuration: PURITY4, KARAT0,
UNIT_PRICE_VND4 and DIMENSION4. Percentage inputs use percent points. These fixtures
test formatting, not production purity/karat validation or verified business units.

## Missing and partial

- **Missing Shared renderers:** Time, Duration, Multiple Persons, Standalone Icon,
  Hierarchy. Listed in existing Demo Controls; no Text/Person-array substitute.
- Percentage/Decimal are supported Number Format variants, not missing renderers.
- Formula/Lookup display supplied values; no calculation or linked-data resolver.
- Attachment metadata value-list filtering is not name-aware in the current Shared
  Engine. Demo attachment schemas use the supported Advanced Filter `contains` path
  and a schema comparator backed by `SEVAGO_ATTACHMENTS.text` for filename sorting.
  No engine patch or fake checkbox list was added.
- Office/CAD/3D content preview remains unsupported. Attachment recognition,
  metadata and authorized download work through the existing component.
- UPDATE34 added a filter system, not another Cell Type; its controls are available
  on the real Date/DateTime columns rather than represented by an invented renderer.

## Reuse and lifecycle

Basic/Advanced/Overflow share the union fixtures. Empty/Null uses8 targeted records,
Number Format10 and Attachment15 dedicated records; no specialized dataset is appended
to All or stress data. Existing thumbnail preparation is reused. Embedded file sources
become cached Blob URLs, avoiding repeated base64 payloads in the60 records.

Ordinary feature/stress scenarios retain the original50 visible base fields and data.
Specialized schema switches retain one active shared host; `ready` resolves that host.
Mounting is serialized during rapid tab switches to avoid orphan/duplicate iframes.
No new framework, CSS, table engine, production request or business action.

## Files changed by UPDATE35

- `src/modules/playground-data.js`: union schema, Number/Person/Attachment/date fixtures,
  explicit case labels, missing-capability list, attachment filter/sort configuration
  and reusable binary file sources.
- `src/modules/playground-page.js`: Cell Types configuration, existing Demo Controls
  notice, lazy data preparation and current-host lifecycle. No custom `renderCell`.
- `tests/master-table-cell-types-update35.cjs`: new focused coverage.
- `tests/master-table-playground.cjs`: expected schema50 ->69; all former scenarios kept.
- Component README, Master Table Playground specification, CHANGELOG and this report.
- Generated `index.html` / `SEVAGO_Advanced_Data_Table.html` rebuilt with `python3 build.py`.
  They were never hand-edited. `build.py` itself is unchanged for UPDATE35.

## Fresh validation

Chrome headless, existing local Playwright runtime, `SEVAGO_TEST_URL=http://127.0.0.1:6455`.

| Suite | Result |
| --- | --- |
| master-table-cell-types-update35.cjs |9/9 PASS |
| master-table-playground.cjs |10/10 PASS |
| shared-number-format-update30.cjs |14/14 PASS |
| Total |33/33 PASS |

Verified actual shared image/gallery previews, real PDF download bytes, readonly file
list/order/permissions,72/180/340/640px adaptive overflow and actual header drag-resize,
attachment filename filtering/sorting through existing APIs, raw Number filter/sort,
UPDATE34 Date condition UI and full long-content copy/Smart Cell Preview. Copy keeps
the existing TSV rule that replaces embedded tabs/newlines with spaces; no words are
truncated. Verified Empty/Null, all presets and avatar/media fallbacks in rendered cells.

Rows stay36px at desktop/768/390px. Existing stress60/1200/10000 and50-column scenarios,
Saved Views, refresh failure/recovery and module isolation passed the Playground suite.
Rapid Number Format/Attachment/All switching leaves exactly one active iframe. No
uncaught JavaScript errors were recorded. Screenshots All/Formats/Person were inspected.

Build, JS syntax checks and `git diff --check`: PASS. Generated application outputs match.
This is scoped demo regression, not a full-project audit or performance benchmark.

[Inventory, results, logs and screenshots](validation-artifacts/cell-types-update35/).

## Safeguards

A checkpoint captured all pre-existing modified/untracked files before UPDATE35.
Comparing that checkpoint confirms only the two Module Component source files changed.
Shared Engine/CSS/Number/Attachment/Person/Date sources, business module sources and
HTML Handoff are preserved. Earlier validation results remain in the checkpoint;
current relevant test outputs are fresh. No commit, push, deployment or handoff export.

No blocker for the requested page update. Missing renderer capabilities above require
separately authorized shared-component work.
