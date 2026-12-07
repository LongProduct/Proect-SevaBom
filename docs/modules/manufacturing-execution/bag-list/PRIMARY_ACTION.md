# Danh sách bag — Page Header Primary Action

Update 20 · 2026-12-07 · PAGE_ONLY.

- Header: **Thêm bag mới**, Shared Primary Button, Material Symbols Rounded Plus.
- 32px height, padding 6px 12px, brand background #07554B, hug content on desktop.
- Existing Shared responsive behavior remains: icon-only on narrow screens, full accessible name.
- **Creation workflow is MISSING.** `SEVAGO_BAG_DATA` exposes read-only `list()`; no Bag creation form, route or API was found. The new button is disabled with an explicit tooltip / aria-description and no click callback. Shared disabled opacity is retained.
- No ERP/Order creation fallback or export is bound to the new button. Add the real Bag creation workflow only when its business requirements/API are supplied.
- Assignment export: Toolbar **Xuất dữ liệu** → **Xuất Excel phân công bag**. The original function/writer, filename `SEVAGO_Phan_cong_bag.xlsx`, worksheet, 56 fields, source permissions, filters, Scope and search behavior remain unchanged.
- The existing general list Export keeps XLSX/CSV, scope/column choices and its own filename. Page-owned assignment export is added to its existing popover footer; no shared menu/engine implementation is copied or modified.
- The assignment export retains the former button's permission guard; availability is rechecked before export.

Source: `src/modules/bags-page.js`. Existing field specification: [Bag field mapping](BAG_FIELD_MAPPING.html).
[Implementation and fresh checks](../../../reports/BAG_PRIMARY_ACTION_UPDATE_20_20261207.md).
