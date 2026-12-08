# HOTFIX28.1 — Column Header Icon Alignment

Tiếp tục và kiểm tra mới trên commit `779941d`, ngày2026-12-08.

## Source hiện tại

Bản sửa đã có trong source/commit khi resume, nên không triển khai lại renderer hay
thay đổi business logic. Giữ các cập nhật Header/Toolbar mới hơn trong repository.

- `src/grid.js`: Label độc lập, sau đó một `.column-header-icons` chứa Pin → Filter →
  Sort → Dropdown. Giữ data attributes, handlers, sort priority và filter-applied state.
  Auto-fit có phần chiều rộng dành cho cụm icon.
- `src/grid.css`: cùng một flex row, align-items:center, nowrap, gap4px, icon không
  shrink; bỏ absolute top/bottom của từng icon. Label fill phần còn lại và Ellipsis.
  Dropdown theo hover/focus/open-menu như quy tắc hiện tại; luôn cuối cụm.
- Header một cấp36px; Group23px + Child36px =59px; cột độc lập rowspan2 căn giữa59px.
  Sticky và virtual columns dùng cùng renderer. Data Row36px không đổi.
- UI Specification, HTML Handoff builders và CHANGELOG đã có mục HOTFIX28.1.

## Kết quả mới

| Bộ kiểm tra | PASS | FAIL |
| --- | ---: | ---: |
| Header geometry/hover/pin/filter/sort/keyboard/auto-fit/Mã bag/sticky/virtual |7|0|
| Column Filter |12|0|
| Column Structure/Grouping/Saved Views |21|0|
| Column selection/reorder/resize |15|0|
| Isolated grid adapter |5|0|
| Adaptive column widths |9|0|
| Hai HTML Handoff offline,59px rowspan/4 icons/gap4px/căn giữa |2|0|
| **Tổng** |**71**|**0**|

`python3 build.py`, syntax và `git diff --check`:PASS. Ảnh mới của trang Danh sách bag
đã được xem trực tiếp; label, Pin và Dropdown nằm cùng trục giữa toàn bộ ô59px.
Không dùng báo cáo cũ làm kết quả mới. Bằng chứng và log:
`docs/handoff/validation-artifacts/header-icons-hotfix281-fresh/`.

Runtime source/assets không thay đổi trong lượt xác minh này. Không thay Grouping,
Pin/Sort/Filter/Context Menu logic, schema/data, Machine/Workstation hoặc Header khác.
Không commit/push/deploy mới. Dev hiện tại vẫn chạy tại `http://localhost:5173`.

Giới hạn hiện hành: ở cột tối thiểu72px mà bật cả4 icon, tổng chiều rộng icon có thể
lớn hơn không gian trong ô. Cụm không shrink/không wrap, Dropdown vẫn nằm trong ô;
phần Pin phía trái có thể bị clip, đúng quy tắc đã ghi trong UI Specification.
Không tự nâng minimum width hoặc thay đổi pin/business state ngoài scope.
