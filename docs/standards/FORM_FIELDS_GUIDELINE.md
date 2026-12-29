# SEVAGO — Form Fields Guideline

Version 1.0 · 2026-12-21 · mandatory for every redesign with data entry.
**One Field Type — One Shared Component. Configure, Don't Rebuild.**

This file owns the rules, inventory and process. It does not repeat other sources:

| Need | Source |
| --- | --- |
| Live reference | Component → Form Fields Demo, `#/apps/component/form-fields-demo` |
| API and properties | [Shared Form Fields](../components/SHARED_COMPONENTS.md#shared-form-fields--2026-12-21) |
| Size, spacing, overflow | [Form Fields and Long Content Overflow](UI_SPECIFICATIONS.md#form-fields-and-long-content-overflow--2026-12-21) |
| Popup geometry | [Dropdown position and alignment](UI_SPECIFICATIONS.md#dropdown-position-and-alignment--2026-12-21) |
| Number format | [Numeric presentation](UI_SPECIFICATIONS.md#update30--numeric-presentation) |
| Numeric standard | [STD-NUM-001](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md), live page `#/apps/component/numeric-demo` |
| Per-type specification | [Component Handoff](https://longproduct.github.io/sevago-component-handoff/), group F |

## 1. Three foundations

- **Master Table Demo**: data tables and cells.
- **Master Record Demo**: Create, Edit and Detail layout.
- **Form Fields Demo**: input controls and their interaction.

## 2. Mandatory rules

Scope: Create, Edit, Detail, Modal, Drawer, Filter, Picker, Configuration and Upload.

1. Check the field in Form Fields Demo before designing or coding it.
2. Use the shared control through `SEVAGO_FORM_FIELDS`. Choose `type` from the schema or
   meaning of the data, never from the label.
3. Configure only label, placeholder, data source, validation, permission and business rules.
4. Do not build a page-specific input, select, date picker, person picker or popup when a
   shared one exists. Do not override shared field CSS from a page.
5. Missing type or variant: add it to the shared engine and Form Fields Demo, accept it
   there, add it to the [Weekly Release](../handoff/WEEKLY_RELEASE.md) list, then use it. Report the gap instead of working around it.
6. A UI redesign does not change API, permission, validation rules, workflow or real data.
7. Read-only is for values people must read; Disabled is for actions unavailable now.

## 3. Inventory

57 samples in 8 groups, not 57 separate components. IDs are stable: `F-05.02` is the
second sample of `F-05`.

| Group | Samples (`type`) |
| --- | --- |
| `F-03` Text Input | Text (`text`), Textarea (`textarea`), Password (`password`), Email (`email`), Phone (`phone`), Search (`search`), Code (`code`), Rich Text (`richtext`) |
| `F-04` Number Input | Integer (`integer`), Decimal (`decimal`), Currency (`currency`), Percentage (`percentage`), Quantity (`quantity`), Weight (`weight`), Number Range (`numberrange`) |
| `F-05` Selection | Single Select (`select`), Multi Select (`multiselect`), Searchable Select (`searchselect`), Radio (`radio`), Checkbox (`checkbox`), Checkbox Group (`checkboxgroup`), Switch (`switch`), Tree Select (`treeselect`), Cascading Select (`cascader`) |
| `F-06` Date & Time | Date Picker (`date`), Date Range (`daterange`), Time Picker (`time`), DateTime (`datetime`), Month / Year Picker (`month`, `year`), Duration (`duration`) |
| `F-07` Reference & Lookup | Record (`record`), Person (`person`), Multi Person (`persons`), People Picker trigger (`peoplepicker`, Draft), Entity Picker trigger (`entitypicker`, Draft), Department (`department`), Product (`product`), Bag (`bag`), Production Scope (`scope`) |
| `F-08` Upload & Media | Single File (`file`), Multiple Files (`files`), Single Image (`image`), Multiple Images (`images`), Camera Capture (`camera`), Attachment (`attachment`) |
| `F-09` Special Fields | Barcode (`barcode`), QR Code (`qrcode`), Color Picker (`color`), Auto-generated Code (`autocode`), Unit Input (`unit`), Calculated Field (`calculated`), Signature (`signature`) |
| `F-10` Composite Fields | Input Group (`inputgroup`), Prefix / Suffix (`text`), Dependent Fields (`fieldset`), Repeatable Fields (`repeatable`), Multi-value Fields (`multivalue`), Editable Detail Table (`table`), Dynamic Form Section (`fieldset`) |

## 4. States and interaction

- States: Default, Hover, Focus, Filled, Required, Error, Disabled, Read-only; plus Loading,
  Empty, No Result, API Error with retry, Open, Selected and Clear where they apply.
- Keyboard: Tab, arrows, Home, End, Enter, Esc. Closing a popup returns focus to its field.
- Fields never bind shortcuts. While a field has focus, page keys (F2, F4) do not run; Esc
  first leaves the field, then reaches the form. Form keys (F8) still run.
  [Shared Keyboard Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22).
- Label, required, error and help are linked for screen readers. Colour is never the only cue.
- Copy on a shortened field gives the full value. Full content opens by hover, focus or touch.
- Editable numbers are never rounded. Units and precision stay visible.
- Gold Weight (`goldweight`), Gold Purity (`goldpurity`) and Custom Number (`customnumber`) parse strictly
  ([STD-NUM-001](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md) §6). Too many decimals or a
  forbidden minus stay in the field as a draft with an error; saving is blocked until it is fixed.

## 5. Acceptance

Check short, long and very long content, container resize, scroll, 200% zoom, keyboard,
touch, and 1440 / 1024 / 768px. Run `tests/form-fields-demo.cjs`,
`tests/shared-dropdown-position.cjs` and `tests/form-fields-standard.cjs`.

## 6. Changing a shared field

1. Change the shared source, never one page: `src/shared-form-fields.*` or
   `src/shared-floating-popover.js`.
2. Show the state in Form Fields Demo and run section 5 plus adjacent regressions.
3. Update the owning specification above and
   `docs/handoff/tools/component/form_fields_catalog.py`.
4. Prepare the [Handoff](../handoff/README.md#f-form-fields--2026-12-21) sync with the same source
   and add the change to [Weekly Release](../handoff/WEEKLY_RELEASE.md). Publish only when the
   Product Design Lead asks for a release. Report untested parts and assumptions.

Textarea options `autoResize` / `maxHeight` / `plain` / `counter:false` (2026-12-29, ENHANCEMENT, additive): sample
*Ghi chú tự giãn (autoResize)* in the Text group of Form Fields Demo; first consumer: Master Record Layout Compact Comment
Composer. Existing textareas are unchanged (options default off).

## 7. Adoption status

- In use on every running screen: Master Table panels (filter, sort, rules, columns, record
  dialog), production dashboard, Production Scope, Factory Monitor, Factory Monitor 2, Master
  Record and Demo Controls. Details and exceptions:
  [Migration report](../reports/FORM_FIELDS_MIGRATION_20261221.md).
- `SEVAGO_FORM_FIELDS.watch(root,{configure})` draws the shared control for each native
  `<select>`, number and date-time input under `root`, also after a redraw. The native element
  stays as hidden value holder and event source, so API, validation and workflow do not change.
- Text and search boxes: `<span class="ff-control" data-ff-text="search"><input class="ff-input"></span>`.
  `data-ff-clear="false"` removes the clear button; any other value is its label.
- `data-ff-skip` opts one element out (needs a documented reason). `data-ff-layer` marks a
  page popover that must own its dropdown lists. `sourceOf(node)` returns the native element.
- React (Factory Monitor 2): use `TextBox` and `CheckField` from `shared-fields.tsx`.
- Check with `node tests/form-fields-migration.cjs` (1440, 1024 and 768px).

## 8. Form Field Trigger (Draft, 2026-12-23)

`peoplepicker` / `entitypicker` (or any picker with `selection`) keep the picker look — chips + “+N”, or
`display:'count'` → “Đã chọn n …” — but open the shared
[Common Selection Dialog](../components/SELECTION_DIALOG.md) instead of a dropdown panel (`aria-haspopup="dialog"`).
`selection` takes the dialog options (`dataSource`, `filters`, `isItemDisabled`, `entityType`…); the field value is the
list of confirmed IDs. When to use it: [Common Selection Pattern Guideline](SELECTION_PATTERN_GUIDELINE.md).
