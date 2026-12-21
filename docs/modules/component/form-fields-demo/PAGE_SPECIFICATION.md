# Form Fields Demo — Page Specification

Route `#/apps/component/form-fields-demo`. Mock data only; nothing is saved.
API and rules: [Shared Form Fields](../../../components/SHARED_COMPONENTS.md#shared-form-fields--2026-12-21).

## Layout

Shared Data Page: Page Header (Đặt lại, Kiểm tra dữ liệu) → Primary Tabs → Secondary Tabs → body.

| Primary Tab | Types |
| --- | --- |
| Text Input | text, textarea, password, email, phone, search, code, richtext |
| Number Input | integer, decimal, currency, percentage, quantity, weight, numberrange |
| Selection | select, multiselect, searchselect, radio, checkbox, checkboxgroup, switch, treeselect, cascader |
| Date & Time | date, daterange, time, datetime, month, year, duration |
| Reference & Lookup | record, person, persons, department, product, bag, scope |
| Upload & Media | file, files, image, images, camera, attachment |
| Special Fields | barcode, qrcode, color, autocode, unit, calculated, signature |
| Composite Fields | inputgroup, text with prefix/suffix, multivalue, fieldset (dependent), repeatable, table, fieldset (dynamic) |

| Secondary Tab | Content |
| --- | --- |
| Component | Working form of the group |
| Variants & States | Every applicable state of one component |
| Long Content & Overflow | Short / long / very long content, frame 140–640px, editable and read-only |
| Demo Controls | Live properties, states, content length, width, open and validate |

Visited views stay mounted, so typed values survive tab changes. Đặt lại resets only the
current view. Leaving the page closes open popovers.

## Source

- `src/shared-form-fields.js`, `src/shared-form-fields.css`: shared engine.
- `src/modules/form-fields-demo-config.js`: groups, Mock options, long content.
- `src/modules/form-fields-demo-page.js`, `.css`: page.
- `src/modules/component-record-demo.js`: mounts Master Record Demo and this page.

## Limits

- Barcode and QR accept a keyboard-wedge scanner; there is no camera scanning.
- Native date inputs show day/month order in the browser language.
- Changing the unit does not convert the value.
- Camera needs HTTPS or localhost and permission; otherwise an image file can be chosen.

Acceptance: `tests/form-fields-demo.cjs`. Handoff: `tests/form-fields-handoff.cjs`.
