# Component

Group: Setting ERP. Name: Component. Description: Quản lý Component.
Figma icon: purple gear, `30424:1778` / `d1781.svg`.

- Canonical route: `#/apps/component/master-table-demo`.
- Sidebar: Master Table Demo, then Master Record Demo (UPDATE39).
- Page source: existing `src/modules/playground-page.js`.
- Fixtures/schema: `src/modules/playground-data.js` (UPDATE35 Cell Types union).
- [Playground scenarios and supported features](../../master-table/MASTER_TABLE_PLAYGROUND.md).
- [Launcher and icon specification](../../components/APP_LAUNCHER.md).

The existing workspace, shared page and table controller are retained. This is a
module ownership/route change, not a second Playground or a table rebuild. Primary
and secondary tabs, demo records, scenario behavior and read-only interactions are
unchanged. The normal root entry opens this page. Recruitment no longer contains
the Demo menu and retains its existing overview route as an unimplemented business
module. The old explicit Recruitment `master-table-demo` URL redirects here.

Table identity: user `playground-demo-user`, module `component`, page
`master-table-demo`, table `master-table-playground`, schema version `1`. Existing
private `sevago-playground-v1` storage remains. Personal views under the former
Recruitment identity are copied once to Component keys, preserving old keys and
never overwriting existing Component views. Only this exact Playground identity
is migrated. Selection/transient state is never saved as a new business record.

`?legacy=1` intentionally retains the historical ERP bootstrap for regression tests;
it does not mount the Playground. No Manufacturing page is moved into Component.

Summary Row (2026-12-03): **Table Features → Summary Row** demonstrates the shared
table's optional Summary Row (default OFF) with live Demo Controls; no new tab or page.
See [Master Table Playground](../../master-table/MASTER_TABLE_PLAYGROUND.md#table-features--summary-row--2026-12-03).

UPDATE35 (PAGE_ONLY,2026-12-10): Cell Types → All now covers69 columns /35 existing
renderer types /14 number presets plus Custom Decimal, using60 records. Single,
multiple and mixed attachments, Person missing-data states and Update34 date-filter
fixtures use the same shared components. Missing Time/Duration/Multiple Persons/Icon/
Hierarchy remain explicitly reported in Demo Controls.
See [current coverage and evidence](../../reports/MASTER_TABLE_CELL_TYPES_UPDATE35_20261210.md).

## UPDATE39 — Master Record Demo

Route: `#/apps/component/master-record-demo`. The module default remains Master
Table Demo. [Page specification](master-record-demo/PAGE_SPECIFICATION.md) and
[feature checklist](master-record-demo/FEATURE_CHECKLIST.md) govern the new page.
UPDATE39.1 uses six independent configurations: Worker Team, Bag, Sản phẩm,
Nhân viên, Phiếu nhập and BOM, with local Create/Read/Update/Delete/Duplicate.
Standard/Complex/Transaction are layout variants under the same Record Engine. All lists and
Related Data reuse the read-only Shared Master Table; Editable Line Items are a
separate form component. Demo permissions and mutations never reach business data.
The existing Master Table Demo remains mounted, with its schema/scenarios unchanged.
Shared Record components are not rolled out to business modules. Handoff sync is
deferred until the user approves this UI, as explicitly required by UPDATE39.

## Form Fields Demo — 2026-12-21

Route: `#/apps/component/form-fields-demo`, third Sidebar item. The module default is
unchanged. [Page specification](form-fields-demo/PAGE_SPECIFICATION.md). The page only
demonstrates `SEVAGO_FORM_FIELDS`; no business module uses it yet.

## Keyboard Shortcuts Demo — 2026-12-22

Route: `#/apps/component/shortcuts-demo`, fourth Sidebar item. The module default is
unchanged. [Page specification](shortcuts-demo/PAGE_SPECIFICATION.md). Master Record Demo
and Form Fields Demo use the same shortcuts through the shared Record Engine.

## Numeric Components — 2026-12-22

Route: `#/apps/component/numeric-demo`, fifth Sidebar item. Acceptance page for
[STD-NUM-001](../../standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md).
[Page specification](numeric-demo/PAGE_SPECIFICATION.md). Mock data only.

## Embedded Table Demo — 2026-12-23

Route: `#/apps/component/embedded-table-demo`, sixth Sidebar item. Showcase of the
[Embedded Data Table](../../components/SHARED_COMPONENTS.md#embedded-data-table--embedded-mode-2026-12-23)
(Embedded Mode of the one Table Engine). [Page specification](embedded-table-demo/PAGE_SPECIFICATION.md).
Mock data only; no business module is migrated. Pending Product Design review.

## Selection Components — 2026-12-23

Route: `#/apps/component/selection-dialog-demo` (route ID kept), seventh Sidebar item “Selection Components”.
Playground of the [Common Selection Pattern](../../standards/SELECTION_PATTERN_GUIDELINE.md), 7 tabs: Chọn Pattern
(rule table + live Dropdown vs Form Field Trigger) · Multi-select Dropdown (chưa chọn, ít, nhiều +N, tìm kiếm, không có
kết quả, disabled, Loading, API Error, Long Content, 2.000) · Multi-selection Dialog (single / multiple, mở lại, Hủy,
chọn tất cả theo phạm vi, bỏ chọn toàn bộ, không đủ điều kiện, min / max + review, rỗng, không có kết quả, Loading /
API Error / phân trang, 10–5.000 bản ghi, responsive) · People Picker (Long Content, 2.000) · Entity Picker (chức danh,
cây tổ chức, bảng sản phẩm / vật tư) · Form Field Trigger (bắt buộc, ít, +N, số lượng, entity, khóa, API Error, Long
Content, Read-only, 2.000) · Embedded Table Trigger (người dùng, chức danh mở lại, Long Content, 2.000). Every card is
interactive; mock data only. Test: `tests/selection-dialog.cjs`. Status: Draft / Pending Handoff.

## Master Dialog & Drawer Demo — 2026-12-24

Route: `#/apps/component/dialog-drawer-demo`, eighth Sidebar item “Master Dialog & Drawer Demo”. Playground of the
[Master Dialog & Drawer Standard](../../components/MASTER_DIALOG_DRAWER.md) (`SEVAGO_MASTER_DIALOG` v1.0-draft), 8 tabs:
Confirmation (xóa, hủy chứng từ + lý do, ngừng sử dụng, chuyển trạng thái, lý do bắt buộc, thay đổi chưa lưu, thao tác
không cần xác nhận) · Form (tạo, sửa, validation + lỗi API theo trường, form dài, đang lưu, lỗi & thử lại, thay đổi chưa
lưu) · Detail / Preview (nhân viên, sản phẩm, Bag tải chậm + lỗi, nội dung dài, ảnh) · Selection (Selection Dialog
hiện có: single, multiple, People, Entity, table, tree) · Data / Report (lịch sử, bản ghi liên quan, rỗng, 500 dòng,
tóm tắt, Loading / API Error) · Drawer (xem, tạo, sửa, Continuous Entry = Embedded Drawer Entry, cấu hình, ngắn / dài)
· UI States (11 trạng thái) · Responsive & Stress Test (bảng chọn pattern, size S…3XL / S…L, tiêu đề / nhãn dài,
60 trường, 2.000 dòng, 5.000 bản ghi chọn, dropdown sát mép, bàn phím, viewport). Every button opens a real shared
dialog / drawer; mock data only. Test: `tests/master-dialog-drawer.cjs`. Status: Draft · Pending Product Design Review.

## Master Table Demo → Hierarchy & Expandable Rows — 2026-12-24

Sixth primary tab of Master Table Demo (same route `#/apps/component/master-table-demo`; no new Sidebar item or
route). 8 secondary tabs: 01 Inline Hierarchy · 02 Expandable Row · 03 Multi-level Nested Table · 04 Record Detail ·
05 Grouped Rows · 06 Search & Business Actions · 07 UI States · 08 Responsive & Stress Test. Each demo mounts its own
shared table (engine `hierarchy` / `expandable`, `SEVAGO_HIERARCHY_TABLE` levels of Embedded Tables, Grouping Engine);
the playground table is hidden and suspended meanwhile. Mock data only (codes `…-DEMO-…`, badge “Mock data · DEMO”);
the level-3 MPS → Planned Order → đơn hàng nguồn relation is a UI fixture, not a Business Rule. Source
`src/modules/hierarchy-demo-page.js`; scenarios and controls: [Master Table Playground](../../master-table/MASTER_TABLE_PLAYGROUND.md#hierarchy--expandable-rows--2026-12-24);
component: [Shared Components](../../components/SHARED_COMPONENTS.md#hierarchy--expandable-table--v10-draft-2026-12-24).
Test `tests/hierarchy-expandable-table.cjs`. Status: Draft · Pending Product Design Review.

