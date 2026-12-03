# Icon audit và kế hoạch migration — 03/12/2026

Giai đoạn 1 đã áp dụng Material Symbols Rounded cho Shared Sidebar. Các mapping giai đoạn 2 bên dưới là đề xuất để review trước khi thay thế; không có thay đổi source Header/Table/Form/Modal trong lượt này.

## Inventory hiện tại

| Khu vực | Implementation hiện có | Xử lý |
| --- | --- | --- |
| Shared Sidebar | SVG paths riêng trong `src/shared-sidebar.js` | Đã chuyển sang `SEVAGO_ICON` và registry tập trung. |
| Global Header | SVG/image assets từ Figma; shared-header chỉ cấu hình nội dung | Chỉ audit generic Apps/Bell/Chevron; giữ logo/avatar. |
| Advanced Data Table, Button, Form/type indicators | 44 key SVG trong `src/grid.js`, cùng một helper theo Document | Chưa thay; giữ cấu trúc, 36px rows và hành vi engine. |
| Toolbar template | SVG assets trong `build.py`/Figma template | Chưa thay; cần review measurements/copy/focus ở iframe. |
| Image Preview | Unicode ✕ / ← / → trong `src/shared-image-preview.js` | Chưa thay. |
| Barcode Preview / Modal | Unicode close ở content helper; `SEVAGO_MODAL_PORTAL` sở hữu portal | Chưa thay. Barcode/QR SVG thực để quét giữ nguyên. |
| Factory Layout 2 generic UI | `lucide-react` hiện có, vẫn còn consumer | Không gỡ dependency hoặc sửa Page. |
| Machine, Workstation, Object Library visuals | SVG assets/renderer chuyên biệt | Ngoài phạm vi; không map sang icon font. |
| Application logos, brand, avatars, photos | Figma/image assets | Ngoài phạm vi; giữ nguyên. |

## Mapping Sidebar đã áp dụng

| Menu ID / control | Registry key | Material Symbols Rounded |
| --- | --- | --- |
| `bags` | `bag` | `shopping_bag` |
| `bag-weighing` | `scale` | `scale` |
| `print-rejections` | `reject` | `print_disabled` |
| `returns` | `return` | `assignment_return` |
| `solder-requests` | `request` | `inventory_2` |
| `machine-status` | `machine` | `precision_manufacturing` |
| `stone-book` | `gem` | `diamond` |
| `temporary-transfer` | `transfer` | `swap_horiz` |
| `factory-layout` | `factory` | `factory` |
| `factory-layout-2` | `layout` | `grid_view` |
| `configuration` | `settings` | `settings` |
| `mc-weighing` | `scale` | `scale` |
| `reports` | `report` | `bar_chart` |
| `master-table-demo` | `playground` | `view_quilt` |
| collapse | `collapse` | `keyboard_double_arrow_left` |
| chevron | `chevron` | `chevron_right` |

Menu con tiếp tục không có icon riêng như thiết kế hiện tại. Tất cả icon Sidebar được render ở 20px; fill 0, weight 400, grade 0, optical size 20.

## Giai đoạn 2 — mapping SVG helper Table/Form/Button (chưa áp dụng)

| Key cũ trong `src/grid.js` | Symbol đề xuất |
| --- | --- |
| `filter` | `filter_alt` |
| `sort` | `sort` |
| `group` | `table_rows` |
| `columns` | `view_column` |
| `more` | `more_horiz` |
| `search` | `search` |
| `down` | `expand_more` |
| `up` | `expand_less` |
| `left` | `chevron_left` |
| `right` | `chevron_right` |
| `first` | `first_page` |
| `last` | `last_page` |
| `close` | `close` |
| `plus` | `add` |
| `check` | `check` |
| `copy` | `content_copy` |
| `pin` | `keep` |
| `eye` | `visibility` |
| `refresh` | `refresh` |
| `download` | `download` |
| `save` | `save` |
| `trash` | `delete` |
| `edit` | `edit` |
| `lock` | `lock` |
| `info` | `info` |
| `text` | `title` |
| `number` | `tag` |
| `calendar` | `calendar_today` |
| `person` | `person` |
| `image` | `image` |
| `file` | `description` |
| `link` | `link` |
| `mail` | `mail` |
| `phone` | `call` |
| `tag` | `label` |
| `star` | `star` |
| `location` | `location_on` |
| `flow` | `account_tree` |
| `alert` | `warning` |
| `clock` | `schedule` |
| `barcode` | `barcode` |
| `grid` | `grid_view` |
| `chevrons` | `chevron_right` |
| `external` | `open_in_new` |

## Giai đoạn 2 — control khác (chưa áp dụng)

| Control / nguồn cũ | Symbol đề xuất |
| --- | --- |
| Header Apps grid asset | `apps` |
| Header notification bell asset | `notifications` |
| Header account chevron asset | `expand_more` |
| Launcher help / close controls | `help` / `close` |
| Image Preview ✕ / ← / → | `close` / `chevron_left` / `chevron_right` |
| Barcode/Modal content close ✕ | `close` |
| Generic upload / attachment / print control | `upload` / `attach_file` / `print` |
| Generic zoom / rotation / fullscreen controls | `zoom_in` / `zoom_out` / `rotate_right` / `fullscreen` / `fullscreen_exit` |

Không thay thế các bản vẽ barcode/QR thực bằng symbol `barcode`. Alias `barcode` chỉ dành cho icon chức năng/chỉ báo kiểu dữ liệu. Không dùng Material Symbols để thay logo ứng dụng, avatar hay hình minh họa thiết bị.

## Kiểm tra bắt buộc trước migration diện rộng

- Review mapping theo nghĩa chức năng, không tự đổi action hoặc business state.
- Giữ hit area/control dimensions, typography, row 36px, selection/copy và alignment.
- Gắn accessible label lên icon-only button; glyph trang trí aria-hidden.
- Dùng cùng `SEVAGO_ICON` với đúng owner Document cho iframe; không copy renderer.
- Chỉ xóa helper/dependency cũ khi đã xác minh không còn consumer.
- Rerun shared regression và kiểm tra visual/keyboard/loading/offline cho từng nhóm được duyệt.
