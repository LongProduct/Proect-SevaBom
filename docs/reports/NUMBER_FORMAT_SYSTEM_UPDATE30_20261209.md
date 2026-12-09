# UPDATE30 — Shared Number Format System

Scope:GLOBAL_SHARED, Master Table Number/Currency renderer/formatter. Ngày2026-12-09.

## Triển khai

Tái sử dụng một Table Engine và các renderer đang có. `src/shared-number-format.js`
được bundle một lần trước Grid; Number, Currency, Formula, Summary, Search, Column
Filter và Export cùng dùng codec/formatter này. Renderer không ghi formatted string
vào record. Precision chỉ làm tròn phần trình bày; Copy vẫn lấy đủ raw value.

Default: dấu phẩy hàng nghìn/dấu chấm thập phân, căn phải/tabular numbers,36px/ellipsis
và Smart Cell Preview hiện có.14 preset có trailing zero theo precision; preset cố
định giữ đúng số lẻ, preset range/catalog bắt buộc `decimalPlaces` cụ thể. Không suy
format từ label/key. Trường cũ chưa có metadata giữ tối đa2 số lẻ/không thêm trailing
zero, chỉ đổi separator theo chuẩn mới. Không tự gắn đơn vị hoặc đổi đơn vị.

`numberFormat` là metadata trình bày trong Column Schema hoặc `config.columns`.
Saved Views lưu metadata cùng Column State. Không thêm UI đổi precision tại trang
nghiệp vụ/Column Management. Playground chỉ xuất hiện tại Component→Cell Types→
Number Format, với raw/precision/separator/unit/position/trailing zero/ratio controls.
Mỗi thay đổi dùng cùng Table instance; chỉ đổi sang schema Demo khác mới tạo lại Demo.

Zero/Null/Empty/Missing/Invalid có trạng thái riêng; null/empty không thành0. Decimal
strings được parse/so sánh bằng coefficient/scale, không mất chữ số do `Number(...)`.
Sort, equality/bounds, list tokens, validation và Conditional Formatting dùng raw.
Column Filter hiện formatted label và tooltip raw, không nhập nhằng hai raw value
cùng bị làm tròn thành một chuỗi. Search hỗ trợ raw/canonical/formatted value. Paste
trong scope numeric nhận cả hàng có thousands comma; scope All giữ parser mã/CSV cũ.
Dùng newline/TSV hoặc quoted cells để tránh nhập nhằng comma trong danh sách số.

Summary dùng raw: dữ liệu kiểu JS Number giữ phép toán IEEE754 hiện có; SUM/MIN/MAX
cho decimal strings giữ chính xác. AVG decimal strings tính thêm20 chữ số thập phân
trước khi format (phân số lặp không thể biểu diễn hữu hạn). Custom/source aggregate
vẫn thuộc Page. Không sửa công thức nghiệp vụ hay raw records.

## XLSX

Writer ZIP/SpreadsheetML hiện có được nâng cấp, không thêm thư viện/export engine.
Ô numeric hợp lệ là `t="n"`, `<v>` chứa raw canonical không làm tròn; styles.xml dùng
number format theo Column Configuration. Text/ID giữ inlineStr và leading zeros.
Percentage `ratio` dùng mask% để hiển thị, vẫn lưu0.125; `percent` giữ12.5 và literal%
để không nhân100 hai lần. Null/Empty/Invalid không thành numeric zero. CSV giữ luồng
raw và formula-escape hiện có; CSV không có metadata number format.

Excel có giới hạn15 chữ số chính xác: trường vượt khả năng biểu diễn hoặc underflow
được xuất text raw thay vì âm thầm làm mất chữ số. Nguồn Number đã mất precision từ
upstream không thể khôi phục; dùng decimal string trong hợp đồng JSON hiện tại cho
số lớn chính xác. BigInt không được bổ sung vào Table JSON API. Mặt nạ XLSX là chuẩn
SpreadsheetML; dấu phân cách hiển thị trong Excel còn phụ thuộc regional settings
của máy người mở. Nguồn: [Microsoft precision](https://support.microsoft.com/en-us/excel/format-numbers-as-text),
[Microsoft number formats](https://learn.microsoft.com/en-us/dotnet/api/documentformat.openxml.spreadsheet.numberingformat),
[Excel system separators](https://support.microsoft.com/en-us/excel/change-the-character-used-to-separate-thousands-or-decimals).

## Audit/mapping đã xác minh

| Nguồn | Metadata áp dụng | Căn cứ |
| --- | --- | --- |
| Legacy ERP `tongSL` | INTEGER | Bộ đếm số sản phẩm, fixture integer; không thay dữ liệu |
| Danh sách bag `plannedQuantity`,`actualQuantity`,`remainingQuantity` | INTEGER | Số lượng Cái/Đôi và phép đếm planned/actual/remaining có sẵn |
| Cân Bag `quantity` | INTEGER | Bộ đếm số lượng có sẵn |
| Từ chối IN `quantity` | INTEGER | Bộ đếm số lượng có sẵn |
| Đổi trả `codeCount`,`pieceCount` ở cả2 nguồn | INTEGER | Đếm mã/viên/finding trong source/schema hiện có |
| Module Component14 preset | Explicit metadata riêng Demo | Không phải mapping nghiệp vụ; unit g/mm/ct/K chỉ fixture minh họa |

Chưa xác minh unit/precision: các trường trọng lượng/hao hụt/thu hồi/hàm lượng/Carot
trên Danh sách bag, `weight` tại Cân Bag, `weight`/`length` tại Từ chối IN; giữ fallback
max2, không tự gán WEIGHT4/PURITY4/CARAT4. `materialAge`/`tuoiVang` là Select/Text có
catalog18K/24K, không chuyển thành Number. `purity` tại Đổi trả còn là text kể cả
“Không áp dụng”, giữ nguyên. Currency demo cũ chưa khai báo currency/precision nghiệp
vụ giữ fallback cũ; VND0/USD2 chỉ theo preset explicit. Inventory chi tiết đính kèm
`NUMBER_FORMAT_UPDATE30_SCHEMA_AUDIT.json`.

## Files và bảo toàn

- `src/shared-number-format.js`, `build.py`: một shared number service/bundle.
- `src/grid.js`,`src/grid.css`: presentation/raw comparison/search/filter/summary/XLSX
  bridge/auto-fit; giữ36px, preview/copy, quyền và các API Table.
- `src/modules/bags-export.js`: thêm numeric cells/styles vào writer hiện có.
- `src/modules/bags-data.js`,`bag-weighing-page.js`,`print-rejections-page.js`,
  `returns-page.js`: chỉ format metadata cho các count đã xác minh.
- `src/modules/playground-data.js`,`playground-page.js`,`src/shared-data-page.css`:
  schema/fixtures/controls Number Format riêng Component.
- UI Specification, Shared Components, Feature Checklist, Component Handoff builder/
  descriptors, CHANGELOG; generated application HTML và SEVAGO_COMPONENT_HANDOFF.html.
- Tests mới unit/browser/offline; các assertion locale và XLSX reader trong test cũ
  được cập nhật theo separator/numeric cell chuẩn mới, không bỏ kiểm tra raw dữ liệu.

Checkpoint trước sửa tại `/tmp/sevago-number30-checkpoint-path`. Không sửa API/backend,
Database, business schema keys/types, records/IDs/formulas, Navigation/Sidebar/Header,
Machine/Workstation hoặc Page layout. Không commit/push/deploy trong task này.
Kết quả mới và screenshot tại `docs/handoff/validation-artifacts/number-format-update30/`.


## Kết quả kiểm thử mới

Build `python3 build.py`: PASS. Kiểm tra Node syntax và `git diff --check`: PASS.
Chạy Chrome headless qua local Playwright tại cổng riêng 6443; không dùng kết quả cũ.

| Bộ kiểm thử | PASS | Phạm vi |
| --- | ---: | --- |
| Number Format unit | 9/9 | 14 preset, rounding, trạng thái raw, precision, ratio/percent, compare, aggregate, XLSX |
| Browser Number Format | 14/14 | Renderer thực tế, Playground, sort/filter/search/paste/copy, preview, summary, Saved Views sau reload, MES |
| Hồi quy 9 suite | 95/95 | Column Filter 12, Search 14, Multi-value Search 8, Conditional 10, Summary 12, Export 9, Grid UI 16, Adapter 5, Master Layout API 9 |
| Component Handoff | 11/11 | 66 component/92 feature demo, hash app giống index.html, responsive 1280/860/390, offline |
| Number Format Handoff offline | 3/3 | 14 preset, Playground, raw Clipboard, numeric XLSX; không request mạng/lỗi JavaScript |
| Tổng nhóm kiểm thử | **132/132** | Kết quả mới của lần chạy cuối cho từng suite |

Kiểm tra XML của file XLSX tải từ browser: 41 ô numeric, 31 ô text; có styles/relationships,
raw `1.23444`, percentage raw và mask riêng; decimal lớn giữ text đầy đủ. Đây là kiểm
tra SpreadsheetML thực tế, chưa mở bằng Excel desktop. Screenshot Demo, Playground,
MES và Handoff đã được xem trực tiếp. Row vẫn 36px, số căn phải, preview/copy không
mất precision, Saved View được lưu qua reload và khôi phục khi chọn lại theo lifecycle
Saved Views hiện có; không thay đổi chế độ mặc định cá nhân.

Các assertion cũ dùng locale vi-VN được chuyển sang comma/dot; XLSX test reader được
mở rộng đọc cả numeric `<v>` và inline string. Không bỏ assertion dữ liệu/callback.
Trong lúc bổ sung test reload, fixture được sửa để reload document thật và chọn lại
Saved View đúng lifecycle hiện có; đây không phải thay đổi hành vi sản phẩm.

Đối chiếu checkpoint: chỉ 11 source file thuộc phạm vi cho phép thay đổi. Bốn source
trang MES giống hệt bản trước sau khi bỏ metadata `numberFormat`; records và công
thức không đổi. Tracked Machine/Workstation/Navigation/Header/Sidebar/assets không đổi.
Không tính ignored `node_modules`/`dist` là source audit. Chi tiết và SHA256 tại
[validation-artifacts/number-format-update30](../handoff/validation-artifacts/number-format-update30/manifest.json).

## Giới hạn và việc cần xác nhận nghiệp vụ

Chưa có blocker kỹ thuật trong phạm vi UPDATE30. Cần chủ nghiệp vụ xác nhận unit và
precision cho danh sách trường chưa mapping trong schema audit trước khi áp preset
WEIGHT/PURITY/KARAT/DIMENSION trên dữ liệu thật. Giữ nguyên định dạng cũ của các trường
này là có chủ đích, không áp đồng loạt 4 số lẻ. Giới hạn IEEE754/AVG/Excel và separator
regional được nêu ở trên. Sáu loại cell còn thiếu và các giới hạn khác trong Handoff
là inventory có sẵn ngoài UPDATE30; không được báo là đã triển khai trong task này.

Dev đang chạy: http://localhost:5173/#/apps/component/master-table-demo → Cell Types →
Number Format. Không commit/push/deploy. Server kiểm thử riêng 6443 được dừng khi chốt.
