# UPDATE 27 — Column Management V2

Delivered together with HOTFIX27.1 and UPDATE28. The final implementation and fresh
verification are documented in [the combined report](COLUMN_STRUCTURE_UPDATE_28_20261208.md).

The approved HTML V2 was read directly. Its280px panel,32px Search,36px items,28px
icon actions,8px gaps,16px indent and222px owned menus are implemented in the shared
component, using the existing engine state and Shared Icon. Eye/Eye Off replaces
checkboxes; widths live in More; full labels remain in Tooltips; fixed Header/Footer
surround the internally scrolling list. Real drag/preview/indicator/auto-scroll,
visibility,pin,width,fit,reset,global actions and Saved Views work.

HOTFIX27.1 supersedes the first implementation's inference from `schema.group`:
the panel now reads actual Column Structure. UPDATE28 adds group CRUD/membership and
native23+36px Header. The business schema and Table Engine remain shared.

The dedicated UPDATE27 browser suite is maintained against that final contract;
it passed17/17 in the final verification run. [Evidence](../handoff/validation-artifacts/column-management-update27/).
