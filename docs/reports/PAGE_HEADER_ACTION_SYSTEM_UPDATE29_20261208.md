# UPDATE29 — Page Header Action System

Ngày2026-12-08; GLOBAL_SHARED, Shared Page Header và Business Action Group.

## Kết quả triển khai

Nâng cấp trực tiếp `SEVAGO_UI.createPageHeader`, không tạo Page Header thứ hai.
Header56px/padding12px0, semantic H1 font16px và giữ family/weight/color. Shared
`.btn`/`.primary`32px, hug width/padding6px12px, gap8px, Material Symbols Rounded16px.

0 action không có group;1 trực tiếp;2 Secondary→Primary;3+ tối đa2 business buttons
rồi Overflow32×32 ở cuối. Priority cấu hình theo Page; tối đa1 Primary. Khi input có
nhiều Primary, chọn candidate ưu tiên cao nhất, các nút còn lại dùng Secondary UI.
Không tạo thêm action nghiệp vụ. Table tools/selection/row actions giữ nguyên vị trí.

Giữ nguyên các Button DOM, native handlers/listeners/callback/Disabled state, chuyển
chính node vào menu khi cần. Không clone hoặc dựng callback proxy. API nhận node cũ
hoặc `{element,priority,primary,visible}`; caller cung cấp permission visibility đã xử
lý, không hardcode role. Native hidden/display/ARIA và Disabled được giữ; predicate
visibility có `refreshActions()` và giữ ẩn khi kết quả chưa xác thực (undefined/null). Menu đang mở cũng đồng bộ khi quyền/state thay đổi.

Tái sử dụng Shared Floating Popover với Bottom End/offset4px, Shift/Flip, internal
scroll, no backdrop/flow shift. Toggle/outside/Escape và keyboard hỗ trợ; click trong
Table iframe cũng đóng menu Header. Cleanup khi đổi page/module hoặc destroy.

Responsive chuyển Secondary vào Overflow trước. Primary được giữ khi còn đủ chỗ.
Ở vùng cực hẹp, nếu Primary + Overflow không thể vừa cạnh vùng Title/Scope tối thiểu,
đưa toàn bộ action vào Overflow; giữ nguyên label đầy đủ trong menu, không đổi thành
icon-only hoặc xuống dòng. Đây là fallback theo chiều rộng thực của Header, không
thay đổi responsive Sidebar/Master Layout structure.

Module Component→Master Table Demo→Layout Test bổ sung Actions0/1/2/3/5/Responsive.
Demo có callback thật, ghi rõ Demo và không tạo nghiệp vụ/dữ liệu sản xuất.

## File/source

- `src/shared-data-page.js`: Page Header hiện có dùng một action allocator; API cũ
  add/remove/setActions và adoption của table button được giữ; thêm refresh/close API.
- `src/shared-page-actions.js`: allocation/priority/visibility/overflow over original nodes.
- `src/shared-data-page.css`: chỉ Page Header/action group/menu,56px và button spacing.
- `src/shared-floating-popover.js`: thêm optional Bottom End/kind; default Toolbar
  Bottom Start không đổi. Header menu nhận outside/Escape từ isolated Table Documents.
- `src/modules/playground-page.js`: demo0/1/2/3/5/Responsive; một Primary, callback thật.
- `src/modules/bag-weighing-page.js`: chỉ thêm `primaryIcon:'scale'` để shared adapter
  dùng Material Symbol đúng ngữ nghĩa; workflow/guard/callback không đổi.
- `build.py`: bundle allocator dùng chung một lần; application HTML sinh từ source.
- `tests/shared-page-header-actions-update29.cjs`: functional/geometry/responsive checks.
- `tests/shared-page-header-actions-handoff-update29.cjs`: hai offline Handoff, Header56,
  Bottom End4px và callback gốc.
- `docs/handoff/tools/audit.cjs` và `portal.html`: capture action group/menu thực,
  section Header/Actions tự mở demo5 actions từ ứng dụng nhúng, không có renderer giả.
- `tests/shared-header-toolbar-update13.cjs`, `tests/launcher-component.cjs`: cập nhật56px/12px cho quy chuẩn mới.
- `tests/shared-toolbar-v06.cjs`: đối chiếu Header Primary theo UPDATE20 (disabled Thêm bag mới),
  giữ so sánh workbook phân công qua Export hiện có; locator Portal phù hợp HOTFIX27.2.
- Shared Components, MASTER_LAYOUT, UI Specifications, Feature Checklist, Handoff
  builders/README, CHANGELOG; hai offline HTML Handoff sinh lại.

Checkpoint đầy đủ trước sửa: `/tmp/sevago-header29-checkpoint-path`.
Các sửa đổi27/27.1/27.2/28 có trước được bảo toàn. Không commit/push/deploy trong task.

## Kiểm tra và giới hạn

Bằng chứng/kết quả mới tại `docs/handoff/validation-artifacts/page-header-actions-update29/`.
Bao gồm0/1/2/3/5;4 Scope variants;1440/1024/768/390px; priority; responsive live resize;
identity/callback once; permission loading/hidden/disabled; outside/keyboard/iframe;
5 Page thực tế; Toolbar/Popover regression; generated offline Handoff.

Không sửa API/Database, business records/schema, Route Guard, permission config,
Global Header/Sidebar, Machine/Workstation hoặc table engine/row36px. Chỉ đổi geometry
Page Header theo UPDATE29, nên vùng Table giảm8px so với Header48px cũ và tự fill.

Luồng “Thêm bag mới” vẫn disabled vì repository chưa có luồng tạo Bag; guard này có
sẵn trước UPDATE29 và được giữ nguyên. “Cân Bag” vẫn giữ workflow guard hiện tại.
Không bổ sung các luồng ngoài yêu cầu. Các test lịch sử dùng label/cấu trúc trước
UPDATE20 không đại diện acceptance hiện tại; chỉ báo cáo các kiểm tra mới liên quan.


## Kết quả kiểm tra cuối

| Bộ kiểm tra mới | PASS | FAIL |
| --- | ---: | ---: |
| UPDATE29:action allocation,permission/disabled,identity/callback,responsive,5 pages |12|0|
| Shared API/adapter/business,Header/Toolbar,Export,Launcher,Popover27.2 |75|0|
| Handoff validation/interactions |25|0|
| Hai offline Handoff:Column Management và Header Actions |4|0|
| **Tổng** |**116**|**0**|

Build `python3 build.py`, syntax và `git diff --check`:PASS. Fresh runtime audit:
59 components/50 cells/4 pages, không JavaScript errors. Ảnh desktop/menu/mobile đã
được xem trực tiếp; không thay đổi density/geometry khác ngoài Header56px theo yêu cầu.

Hai test cũ đã được cập nhật theo contract hiện hành trước khi chạy lại: Launcher
vẫn assert Header48px; Toolbar06 vẫn click Header để export Bag từ trước UPDATE20.
Kết quả cuối dùng lần chạy mới đã sửa expectation; không tính các lần thử cũ thành PASS
và không cộng trùng test rerun. Không có blocker trong phạm vi UPDATE29.
