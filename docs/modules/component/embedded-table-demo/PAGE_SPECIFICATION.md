# Embedded Table Demo — Page Specification

Route `#/apps/component/embedded-table-demo`, sixth Component Sidebar item (after Numeric
Components; module default unchanged). Mock data only. Status: **Pending Product Design review**.
API: [Embedded Data Table](../../../components/SHARED_COMPONENTS.md#embedded-data-table--embedded-mode-2026-12-23).

Every example runs `SEVAGO_EMBEDDED_TABLE` (Embedded Mode of the one Table Engine) with the shared
Cell Library, STD-NUM-001, Image Preview, Summary Row, Row Actions, Form Fields, Record dialog and
Master Record. Source: `src/modules/embedded-table-demo-page.js`; its CSS
(`embedded-table-demo.css`) only lays out showcase cards.

| Tab | Content |
| --- | --- |
| Read-only | Định mức vật tư (6 rows): no toolbar, no footer, hug height; gold weight / purity / quantity / VND, null “—”; Row Action “Xem”. Dialog context: same table inside the shared Record dialog, destroyed on close |
| Editable | Danh sách sản phẩm: Thêm / Sửa / Xóa (row + bulk), Form Fields dialog, duplicate code and SL = 0 blocked, “Kiểm tra bảng” (row + table validation), “Chế độ chỉ xem” switch |
| Summary | Chi phí vật tư: sums for TL vàng (L), Số lượng, Thành tiền (VND); mixed-unit “Định lượng” has no total |
| Toolbar | Default Configuration reference table (Create / Edit / Read-only / Bật bằng), “Default · Create / Edit” table (30 rows, no toolbar / header menu / pagination, inline entry, summary), Optional: full toolbar and search-only toolbar |
| Row Actions | Xem / Sửa / Sao chép mã / Xóa; Demo role Editor / Viewer; delete disabled for “Hoàn thành” rows |
| Pagination | 4 rows (hug, no footer); 37 rows auto 10/20/50; 120 rows `pagination:false` + maxHeight 320; custom 5/10/all |
| Product Detail Table | Master Record view: Thông tin đơn hàng; Danh sách sản phẩm (STT, Hình ảnh, Mã sản phẩm, Mã Drawing, Chủng loại, Màu xi mạ, Màu đá, Size/Ni, SL, Trạng thái SP, Yêu cầu chỉnh sửa, TL vàng (L), summary) in the section's own heading; Lịch sử đơn hàng. No order business action |
| Product Detail Table – Edit | Same order, sections and product columns as Product Detail Table on the Master Record **Edit** layout (Back, title “Chỉnh sửa · …”, sticky footer Hủy (Esc) / Lưu thay đổi (F8 · Ctrl+S)). Editable: Kênh bán, Ngày giao dự kiến, Ghi chú; read-only: Mã đơn hàng, Khách hàng, Ngày đặt. Products: Lookup “Sản phẩm (Master Data)” + Số lượng + Thêm sản phẩm + Import sản phẩm; inline: Màu xi mạ, Màu đá, Size/Ni (Demo role Editor only), Số lượng, Yêu cầu chỉnh sửa; never: Mã sản phẩm, Mã Drawing, Chủng loại, Trạng thái SP, TL vàng; “Sửa chi tiết” dialog manages images; paste; Total Row. History read-only. Demo role Editor / Hạn chế / Chỉ xem (= Detail view). Save validates the table, then returns to Detail; Hủy / Back confirm when dirty |
| Data Entry Patterns | A Inline Editing (Bảng giá: SL, TL vàng, Đơn giá, Ghi chú; Thành tiền = SL × Đơn giá Mock; 1/10/50/200 rows; Read-only switch; paste). B Inline Add Row (Phiếu đề nghị vật tư; Tab past the last cell adds a row; duplicate code per row). C Lookup & Add · Bộ mẫu (Lookup + SL mẫu + Thêm mẫu + Import mẫu; columns STT, Hình ảnh, Mã Item, Mã Drawing, Tên sản phẩm, Chủng loại, Chất liệu/Tuổi vàng, SL mẫu, TL vàng (L), Ghi chú, Thao tác; no merge). D Drawer Entry (Nguyên vật liệu tiếp nhận: Phân loại, Tình trạng, Tuổi vàng, TL tổng, TL đá, TL kim loại = TL tổng − TL đá (Mock), TL quy đổi 99.99 not computed). E Continuous Entry (Thêm & tiếp tục, keep Phân loại / Tình trạng / Tuổi vàng by choice). F Lịch trình in Embedded Table + Drawer or Repeatable Form (same data; Đến ngày ≥ Từ ngày). G Bulk Import (sample with valid / error / duplicate rows, preview, only valid rows added). Each section has its own document bar: Hủy thay đổi / Lưu chứng từ |
| UI States | Default/Hover/Focus, Selected, Editing, Validation Error, Read-only, Disabled, Loading, Empty Data · Read-only and Empty Data · Create / Edit (Compact Empty State, Add only in the Section Header), Optional · No Search Results, Optional · No Filter Results (“Xóa bộ lọc”), API Error with retry |
| Long Content & Overflow | Long title + actions, long codes, multi tags, long text, 12 images (+N) and a broken image; same table in a 360px section |
| Responsive & Stress Test | Two independent tables side by side; 2,000 rows with toolbar; 14-column wide table with pinned code, 300 rows, h + v scroll in a horizontally resizable container |

Media: images are the repository's embedded playground photos (Blob URLs). Render 3D / 4-View
items appear only as files present in the row's image list; no media type is invented.

Test hooks: `SEVAGO_EMBEDDED_TABLE_DEMO.snapshot()`, `.show(tab)`, `.controller(key)`
(key = table id without `etd-`). Acceptance: `tests/embedded-table.cjs` ET-01 … ET-36 (filter with `ET_ONLY=<regex>`).
Visual Container Standard applies to every tab (bordered 8px Table Container, Data Entry Area only for Lookup & Add, empty state keeps headers); ET-34.
Data Entry (v1.1) status: **Draft · Pending Handoff** — Product Design Lead review before the weekly Handoff release.
Context Defaults (Create / Edit / Read-only: toolbar, header menu, pagination off except Read-only pagination auto; compact empty; search / filter states only when enabled); ET-35. There is no “Data Structure Patterns” tab.
Lean defaults (2026-12-23, Draft · Pending Review): no row selection / bulk bar / pagination / pin control by default in any tab; “Optional · Selected”, Pagination “Optional · Phân trang tự động / Tùy chỉnh” and the Stress tab enable them explicitly. Data Entry Patterns adds **H · Barcode Entry** (`entryMode:'barcode'`, mô phỏng quét hợp lệ / không tồn tại); ET-36.
