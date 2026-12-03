# Sidebar V3.1 — sửa kích thước và spacing, 03/12/2026

Scope: **GLOBAL_SHARED / SIDEBAR_ONLY**. Bộ số trong yêu cầu sửa kích thước mới nhất thay thế các số 240/64px và hàng 50px đã giữ ở lần tích hợp trước.

Đã đọc và mở trực tiếp `/Users/longho04157/Downloads/SEVAGO_Sidebar_V3.1.html` để đối chiếu với ứng dụng. Đo bằng `getComputedStyle`, `getBoundingClientRect` và Chrome DevTools Protocol `CSS.getComputedStyleForNode`, trong Chrome profile mới với browser zoom 100%, device scale 1, visual viewport scale 1 và CSS zoom 1.

| Thuộc tính | HTML/yêu cầu V3.1 | Kết quả thực tế |
| --- | ---: | ---: |
| Sidebar mở rộng | 214px | **214px** |
| Sidebar thu gọn | 56px | **56px** |
| Menu cấp 1 | 202 × 44px | **202 × 44px** |
| Menu cấp 2 | 202 × 40px | **202 × 40px** |
| Font cấp 1 / cấp 2 | 14px / 13px | **14px / 13px** |
| Icon chính | 19 × 19px | **19 × 19px** |
| Padding ngang item mở rộng | 8px | **8px** |
| Padding ngang vùng nav | 6px | **6px** |
| Border radius item | 7px | **7px** |
| Icon–label gap | 10px | **10px** |
| Box sizing | border-box | **border-box** |

Đã kiểm tra toàn bộ 12 item cấp 1 và 6 item cấp 2 trên Manufacturing Execution, gồm item active và nhóm mở. Menu con dùng padding 8px và thêm 28px indentation ở label, giữ đúng vị trí chữ cách mép item 36px như HTML tham chiếu. Item thu gọn là 44 × 44px và giữ cách căn icon của reference.

## Thay đổi và bảo toàn

- `src/shared-sidebar.js`: chỉ sửa CSS kích thước/spacing. Đặt rõ border-box, font size, line-height 20px, height/min-height/max-height 44px hoặc 40px. Footer giữ chiều cao hiện tại 56px. Không sửa cấu trúc DOM hoặc JavaScript.
- `tests/shared-sidebar-v31-size.cjs`: kiểm tra trực tiếp reference và DevTools computed styles; kiểm tra toàn bộ item, responsive và tác động của CSS button toàn cục.
- `tests/shared-sidebar-v31.cjs`, `tests/factory-monitor-2.cjs`: cập nhật kỳ vọng kích thước Sidebar sang 214/56px; giữ nguyên các kiểm tra tương tác/nghiệp vụ.
- `docs/standards/MASTER_LAYOUT.md`: cập nhật duy nhất dòng kích thước Shared Sidebar. Báo cáo tích hợp trước được đánh dấu phần kích thước đã được thay thế.
- `index.html`, `SEVAGO_Advanced_Data_Table.html`: sinh lại bằng `python3 build.py`, không chỉnh HTML thủ công. So sánh xác nhận chỉ phần source Sidebar nhúng trong hai file thay đổi.
- Kết quả và ảnh đối chiếu nằm trong `tests/shared-sidebar-v31-size-results.json`, `tests/shared-sidebar-v31-results.json`, `tests/shared-sidebar-regression-results.json` và `tests/shared-sidebar-v31-artifacts/`.

JavaScript tương tác/phân quyền giống hoàn toàn checkpoint trước sửa. Các khai báo màu, active, hover, transition, animation, SVG stroke và radius được đối chiếu và giữ nguyên. Tooltip đầy đủ tên, hai cấp menu, collapse, flyout và logic ẩn menu giữ nguyên.

145 file source khác đã được kiểm tra hash và không đổi. Header, Main Content, routing, menu configuration, permission configuration, global CSS/tokens và các Page không được chỉnh sửa. Main Content tiếp tục dùng flex layout hiện có theo chiều rộng Sidebar thực tế.

Checkpoint trước sửa: `/tmp/sevago-sidebar-size-20261203-144743`. Mọi thay đổi có sẵn được bảo toàn. Các result file không thuộc Sidebar bị test runner ghi lại đã được phục hồi về đúng nội dung trước lượt sửa, sau khi giữ bằng chứng test mới trong thư mục Sidebar.

## Kết quả test mới

- **7/7 nhóm kích thước PASS**, gồm so sánh trực tiếp HTML, DevTools computed width/height và border-box. Khi thêm CSS button thử nghiệm với height/min-height 90px, padding 30px, font 28px và line-height 90px, item vẫn giữ đúng 202 × 44px / 202 × 40px.
- **20/20 nhóm tương tác Sidebar PASS**: active, submenu, collapse, flyout, tooltip dài, bàn phím, loading/ẩn quyền, nhiều instance, reduced motion và responsive.
- **8/8 nhóm Factory Layout 2 PASS**: G/L1/L2, gán/chuyển công nhân, Bag, máy, persistence, giữ iframe và responsive Detail.
- Đo ở các viewport **320, 375, 768, 1440px** giữ đúng 214/56px và item 202 × 44px. UI probe 375/768/1440px không có horizontal overflow; ảnh Sidebar thật và reference đã được mở kiểm tra.
- Matrix 11 suite shared: **100 PASS, 6 assertion legacy FAIL**, cùng các nhóm lỗi có sẵn trong checkpoint trước sửa; không có nhóm lỗi mới. Chi tiết và giới hạn fixture legacy được giữ trong báo cáo tích hợp và log của từng suite.
- `python3 build.py`, kiểm tra cú pháp JavaScript và whitespace diff: **PASS**. Các bộ kiểm tra Sidebar và Factory không ghi nhận lỗi JavaScript trên browser.

## Bằng chứng và chạy lại

- [Computed styles và số đo reference/app](../../tests/shared-sidebar-v31-size-results.json)
- [Ảnh Sidebar sau sửa](../../tests/shared-sidebar-v31-artifacts/size-expanded.png)
- [Ảnh Sidebar HTML tham chiếu](../../tests/shared-sidebar-v31-artifacts/size-reference.png)
- [Kết quả tương tác](../../tests/shared-sidebar-v31-results.json)
- [Matrix regression](../../tests/shared-sidebar-regression-results.json)
- [Bằng chứng bảo toàn source/JS](../../tests/shared-sidebar-v31-artifacts/size-preservation.json)

```sh
python3 build.py
SEVAGO_TEST_URL=http://127.0.0.1:6223 node tests/shared-sidebar-v31-size.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6223 node tests/shared-sidebar-v31.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6223 node tests/factory-monitor-2.cjs
```

[Ứng dụng dev đang chạy](http://localhost:5173/#/apps/manufacturing-execution/bags). Không commit, push hoặc deploy trong lượt sửa này.
