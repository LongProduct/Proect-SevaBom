# HOTFIX27.2 — Toolbar Popover Positioning

Ngày:2026-12-08. Scope:GLOBAL_SHARED, Shared Toolbar Popover.

## Nguyên nhân và sửa đổi

`placeOverlay`, Advanced Filter và Column Management có các phép tính vị trí riêng,
đang dùng offset5px. `placeOverlay` đo panel cao rồi clamp tọa độ top vào viewport,
có thể kéo panel đè Toolbar. Column Management còn định vị lại sau khi panel đã được
đặt. Adapter Toolbar cũ cũng tự dismiss khi cuộn ngang, khiến panel mất khi resize
hoặc đưa trigger vào vùng nhìn thấy.

Dùng chung `SEVAGO_FLOATING_POPOVER.mount` cho Filter, Sort, Row Group, Columns,
Saved Views và More (cả các panel con dùng cùng trigger). Mỗi lần đặt lại lấy rectangle
thực của trigger; Bottom Start, offset4px, viewport margin8px. Shift ngang; Flip lên
khi không đủ phía dưới và phía trên có nhiều không gian hơn. Max-height theo phía đã
chọn; nội dung cuộn trong panel. Không clamp panel cao vượt qua trigger.

Portal đặt trên Document body, tránh overflow của Table Container. Khi iframe ứng
dụng nhỏ hơn296px, cùng DOM panel chuyển sang application Document, giữ280px của
Column Management và các handler/state hiện có. Bám iframe location/border/scale,
visualViewport, scroll, resize và thay đổi kích thước/nội dung. Menu con của Columns
được định vị lại cùng parent. Toolbar scroll cập nhật vị trí thay cho đóng panel.

`aria-expanded=true` giữ Active State tới khi đóng. Click trigger lần nữa, outside
pointer hoặc Escape đóng; Escape trong menu con vẫn đóng menu con trước. Không có
backdrop, không thay đổi flow/layout. Suspend/destroy dọn surface, observer/listener.

## File thay đổi trong HOTFIX này

- `src/shared-floating-popover.js`: controller dùng chung mới, không có Table state.
- `src/grid.js`: nối controller vào popup/cleanup; Filter/Rule Manager dùng chung anchor;
  viewport/focus đúng Document khi Portal; thêm `repositionTransient()` cho adapter.
- `src/shared-column-management.js`: bỏ công thức placement riêng, dùng controller chung;
  giữ toàn bộ engine adapter, form, drag/drop và callback.
- `src/shared-data-page.js`: Toolbar scroll gọi API định vị thay vì dismiss surface đang bám trigger.
- `src/grid.css`: CSS scope cho floating Toolbar content scroll và Active trigger.
- `build.py`: bundle helper một lần, trước controller UI/table.
- `tests/shared-toolbar-popover-hotfix272.cjs`: đo hình học và tương tác thật trên browser100%.
- `tests/shared-header-toolbar-update13.cjs`: locator nhận cùng popup đã Portal ở mobile.
- Shared Components, UI Specifications, Master Table Checklist, Handoff README/builders,
  CHANGELOG; application HTML và hai offline Handoff được sinh từ source.

Checkpoint đầy đủ trước sửa: đường dẫn trong `/tmp/sevago-popover272-checkpoint-path`.
Giữ các thay đổi UPDATE27/27.1/28 có trước. Không commit/push/deploy bản mới.

## Kiểm thử mới

Kết quả cuối và ảnh đo ở `docs/handoff/validation-artifacts/toolbar-popover-hotfix272/`.

- Sáu popover trên Component Master Table Demo, Danh sách bag, Cân bag,
  Quản lý từ chối in, Quản lý đổi trả;1440/768/390px:4px gap, viewport bounds,
  trigger Active, không layout shift. Columns280px; rows36px được bảo toàn.
- Flip phía trên, panel cao/cuộn nội bộ, Header/Footer cố định của Columns.
- Retoggle, outside ở cả iframe/application, Escape và child Escape priority.
- Live resize/Portal giữ Search và cùng DOM panel; scroll bám trigger.
- Filter draft/Apply, Sort, Row Group, Saved Views, More reset, column width và picker.
- Cleanup khi đổi module; không JavaScript error. Regression V2/Column Structure,
  API/adapter, Column Filter, Search, Export, Header/Toolbar; offline Handoff.

Không thay đổi business schema/data, Search/Filter/Sort/Group algorithms, Saved Views
storage, permissions, routing, Global Header/Sidebar, Machine hoặc Workstation.
Kiểm thử giới hạn ở các shared contracts liên quan; không tuyên bố chạy sạch mọi test
lịch sử ngoài phạm vi. Dev hiện có tại `http://localhost:5173` được giữ chạy.


## Kết quả cuối

| Nhóm kiểm tra mới | PASS | FAIL |
| --- | ---: | ---: |
| HOTFIX27.2:90 trạng thái vị trí/5 page và các tương tác/width/resize/collision |12|0|
| Column Management V2 |17|0|
| Column Structure/UPDATE28 |21|0|
| API/adapter, Column Filter, Search, Export, Header/Toolbar |57|0|
| HTML Handoff validation / interactions / offline |27|0|
| **Tổng** |**134**|**0**|

`python3 build.py`, JavaScript syntax và `git diff --check`:PASS.
Filter giữ nguyên preferred widths640/680/700/720px theo bản nháp; Column Management280px.
Ảnh desktop/mobile đã được xem trực tiếp; geometry đo ở browser100%.
Không có blocker trong phạm vi HOTFIX27.2. Báo cáo này chỉ tính lần chạy mới cuối của mỗi
nhóm test, không cộng các lần thử/rerun trước đó. Các bộ hồi quy lịch sử ngoài scope
không được tính là đã pass trong134 checks này.
