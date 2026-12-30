# Layout Nhà máy — UI V1.5 (review thử nghiệm)

Brief: SEVAGO MES — Layout Nhà máy V1.5 Implementation (23/12/2026). Status: **chờ Product Design nghiệm thu**;
chưa rollout, không cập nhật SEVAGO Component Handoff, không commit/deploy.

## Scope / route

- PAGE_ONLY. Redesign trực tiếp trang hiện có Thực thi sản xuất → **Layout Nhà máy**,
  route giữ nguyên `#/apps/manufacturing-execution/factory-layout`. V1.5 chỉ là tên phiên bản nội bộ:
  không thêm menu, route, page; tên/icon/vị trí menu và deep link giữ nguyên.
- **Layout Nhà máy 2 (V2)** không bị chạm (không file V2 nào thay đổi; V2 không dùng `SEVAGO_FACTORY_DEMO`).
- Không đổi shared component, API, DB, permission hay business rule.

## Rollback flag

`src/modules/manufacturing-execution.js` chọn UI khi mount trang:

```js
localStorage.setItem('sevago-factory-layout-ui','v1')   // quay về UI V1 cũ cùng route
localStorage.removeItem('sevago-factory-layout-ui')     // UI V1.5 (mặc định)
```

Code V1 (`factory-monitor-page.js`, `factory-monitor.css`) giữ nguyên, không sửa. Nếu bundle không có
`SEVAGO_FACTORY_MONITOR_V15_PAGE` trang tự dùng V1. Rollback toàn phần: bỏ 2 dòng V1.5 trong `build.py`
và dòng `factoryLayoutUI` → build lại.

## UI

- Header: tiêu đề Layout Nhà máy; nút chuyển chế độ (Chỉnh sửa ↔ Giám sát) và Toàn màn hình
  (Shared Page Header Action System chỉ cho 2 action trực tiếp).
- Primary Tabs **Tổng quan | Bản đồ** (mặc định Tổng quan).
- Scope panel (240px, thu gọn được): chọn Site, tìm Unit, cây Unit → Line → WC; demo controls (kịch bản, vai trò).
- Tổng quan: tên khu vực, 5 KPI (Workcenter, Seat, Nhân sự, Máy, Bag mẹ — định nghĩa V1), thẻ
  “Trong Production Line” (Xem trong bản đồ → Bản đồ lọc theo Line), nhóm “Ngoài Production Line”,
  tóm tắt nguồn lực rảnh (quy tắc V1: AVAILABLE + chờ điều phối).
- Bản đồ logic (không XY/CAD/editor): toolbar tìm kiếm (Line/WC/Seat/NV/Máy/Bag/MO, bỏ dấu, 300ms),
  lọc Line/WC/Seat, trạng thái, nguồn lực, đếm n/tổng, Đặt lại lọc ≠ Làm mới, legend, canvas
  Unit → Line → WC → Seat, zoom 50–150%, Vừa màn hình, kéo để pan, minimap.
- Inspector (320px; ≤1279px thành overlay có backdrop): header WC + mã Seat + đóng, tóm tắt,
  tabs Bag (n) / Nguồn lực / Thông tin; null hiển thị “—”, 0 hiển thị 0; Esc/X đóng; Chi tiết Bag mở modal V1.
- Trạng thái riêng: Loading, Empty (xưởng chưa cấu hình), No results (có nút đặt lại), API Error (Thử lại),
  Mất kết nối (banner, giữ dữ liệu), No permission (giữ shell, thông báo trong trang).
- State: đổi scope reset Line/WC/Seat phụ thuộc; inspector đóng khi Seat bị lọc mất; Làm mới giữ lựa chọn còn hợp lệ;
  token chống response cũ. Trạng thái trang giữ khi chuyển trang/tab.
- Responsive kiểm tra: 1920×1080, 1440×900, 768×1024, MES 1024×600.

## Data / fixtures

`SEVAGO_FACTORY_DEMO({extended:true})` (mặc định không đổi: 72 Seat / 6 Unit / 60 Bag). Extended thêm:
Unit rỗng UNIT-14, WC ngoài Line tên/mã rất dài (WC-133-…), Seat chưa gán NV/máy, Bag mã dài,
3 Bag mẹ thêm vào một Seat (Seat nhiều Bag) → 74 Seat / 7 Unit / 64 Bag. KPI tính từ dataset.

## Chưa xác minh / blockers

- Không có ảnh concept, screenshot hay prototype HTML trên máy → bám source V1 + brief.
- V1 không có API thật, permission thật hay deep-link query → kịch bản lỗi/quyền/vai trò chỉ là demo control.
- Chưa có shared Access Denied component → thông báo cục bộ trong trang.
- “Seat rảnh” và trạng thái duyệt Line chưa có định nghĩa nghiệp vụ → không hiển thị.
- Chế độ Chỉnh sửa chỉ hiển thị banner builder như V1; không có mutation.

## Files

- New: `src/modules/factory-monitor-v15-page.js`, `src/modules/factory-monitor-v15.css`,
  `tests/factory-layout-v15.cjs` (FL15-01…16).
- Changed: `src/modules/factory-monitor-data.js` (option `extended`), `src/modules/manufacturing-execution.js`
  (flag), `build.py`, `tests/factory-monitor.cjs` (chạy legacy với flag v1).
- Checkpoint: `backups/checkpoint-factory-v15-20261223/`.

---

## Update 30/12/2026 — Factory Layout V1.5 (Navigation Panel + Factory Canvas)

Brief “UPDATE — FACTORY LAYOUT V1.5”. Status: **UI Demo chờ Product Design review**; chưa cập nhật Guideline,
chưa cập nhật Component Handoff, không commit/push. Cùng menu/route; Layout Nhà máy 2 và V1 legacy không đổi file nào.

- **Bố cục**: Page Header (Chỉnh sửa, Toàn màn hình) · tabs Tổng quan | Bản đồ · Navigation Panel 260px (thu gọn
  thành rail 48px) · Current Scope (breadcrumb, tên Line nổi bật hơn mã, thông tin WC khi chọn WC) + Summary Bar một hàng
  (Workcenter, Seat, Nhân sự, Máy, Bag mẹ, Bag cần cân, Seat cảnh báo) · khoảng cách section 8px.
- **Navigation Panel**: cây Site → Xưởng → Line → WC (WC ngoài Line nằm dưới Xưởng), expand/collapse từng cấp, badge số Seat,
  tìm kiếm bỏ dấu tự mở các cấp cha, Line đang xem = nền + thanh nhấn trái, WC đang chọn = viền riêng (Line cha ở trạng thái
  context), biểu tượng “Line của tôi”. Đây là điều hướng phạm vi chính; dropdown Line/WC/Seat cũ đã bỏ.
- **Tổng quan**: mỗi Xưởng một section với Line Card (tên, mã · Xưởng, WC, Seat, Nhân sự, Máy, Bag mẹ, Bag cần cân, thanh
  + chip số Seat theo trạng thái thực tế, cảnh báo). Click card → Bản đồ, focus + Fit View đúng Line. Nút “Line của tôi”
  lọc card. Không suy diễn Seat/nhân sự rảnh từ số Bag; danh sách rảnh giữ quy tắc V1 (AVAILABLE + chờ điều phối).
- **Factory Canvas**: render theo tọa độ cấu hình (parent-relative Seat → WC → Line/Xưởng → Site, chỉ chiếu sang tọa độ
  tuyệt đối, không sửa nguồn, không dồn/sắp xếp lại). Line có boundary + tiêu đề; WC nhóm trong Line; Seat trong WC.
  Click Line/WC/Xưởng (canvas, cây, breadcrumb) → focus + Fit View phạm vi, highlight, đồng bộ cây; ngoài phạm vi làm mờ.
  Camera (zoom/pan) giữ nguyên khi Làm mới, đổi tab, đổi trang, thu gọn panel, toàn màn hình.
- **Level of detail**: ≥80% thẻ đầy đủ; 36–80% thẻ rút gọn chữ lớn (mã Seat ngắn, trạng thái, tên công nhân, Bag, cảnh báo);
  <36% khối màu trạng thái + chấm đỏ cảnh báo, tiêu đề Xưởng/Line phóng chữ theo zoom.
- **Seat Card 208×132 @100%**: mã Seat + badge trạng thái semantic; avatar + MSNV + họ tên; máy (hoặc “Chưa gán máy” /
  “Thao tác thủ công”); số Bag, thời gian lâu nhất, số Bag cần cân (độc lập trạng thái); dòng cảnh báo. Nền trắng, viền trái
  4px theo trạng thái; “Chưa có Bag” = viền nét đứt; “Chưa có nhân sự” = avatar nét đứt.
- **Trạng thái**: IN, SETUP, ON, OFF, OUT (màu V1); PAUSE, PLUGIN, PENDING giữ nhãn riêng với màu trung tính (BA chưa
  định nghĩa màu); “Nhiều trạng thái” khi Seat có nhiều Bag mẹ khác trạng thái (chưa có quy tắc ưu tiên); “Chưa có Bag”.
- **Toolbar**: tìm kiếm Line/WC/Seat/nhân viên/máy/Bag/MO trên toàn Site (chọn kết quả → đổi phạm vi, mở cây, căn giữa,
  mở chi tiết Seat), một nhóm **Bộ lọc** (Trạng thái sản xuất · Seat: cảnh báo / Bag cần cân / chưa có nhân sự / chưa gán máy ·
  Nguồn lực: Người / Người & máy; OR trong nhóm, AND giữa nhóm), Nguồn lực, Làm mới; đếm n / tổng Seat.
- **Canvas controls**: −, %, +, Fit View, Mini Map (khung viewport, bấm/kéo để định vị), legend dưới canvas; kéo để pan,
  cuộn để pan, Ctrl/⌘ + cuộn để zoom, phím mũi tên / + / − / 0 khi canvas có focus. **Lock/Unlock không có** trong UI hiện
  tại nên không thêm.
- Chi tiết Seat (Bag / Nguồn lực / Thông tin), modal Bag chỉ xem, Chỉnh sửa chỉ xem cấu trúc, các trạng thái Loading /
  Empty / No results / API Error / Mất kết nối / No permission giữ như trước. Không có hành động ghi/điều phối.

### Demo data

`SEVAGO_FACTORY_DEMO_V15()` (`src/modules/factory-monitor-v15-data.js`, file mới; fixture V1 không đổi): Site 01 = 4 Xưởng,
9 Line, 24 WC, 122 Seat; Site 02 = 1 Line 8 Seat + 1 Xưởng chưa cấu hình; Site 03 chưa có Layout (tổng 130 Seat). Có Seat
không nhân sự / không máy / không Bag, đủ trạng thái, Bag con, Bag mẹ nhiều trạng thái. **Bag cần cân và cảnh báo là cờ giả
lập** (gắn nhãn “giả lập”), không suy ra từ quy tắc nghiệp vụ. MC phụ trách Line (demo) để hiển thị “Line của tôi”.

### Chưa xác minh

- Định nghĩa nghiệp vụ “Bag cần cân” và danh mục cảnh báo Seat; màu PAUSE/PLUGIN/PENDING; ưu tiên khi nhiều trạng thái.
- Tọa độ mặt bằng thật cho Layout Nhà máy (demo dùng tọa độ cấu hình giả lập dạng lưới).
- Nguồn “Line của tôi” (MC phụ trách) — demo gán cứng 2 Line cho người dùng demo.

### Test

`tests/factory-layout-v15.cjs` viết lại: FL15-01…18 (route/menu, Tổng quan, Line Card → Bản đồ, Summary theo phạm vi,
Navigation Panel, tọa độ, tìm kiếm/định vị, bộ lọc, canvas controls + LOD + camera, Seat Card, inspector, nguồn lực,
Làm mới giữ camera, trạng thái, Chỉnh sửa, thu gọn panel + fullscreen, responsive, rollback + Layout Nhà máy 2).
Checkpoint: `backups/checkpoint-factory-layout-v15b-20261230/`.

### Update 30/12/2026 — Summary Bar

- Inline text, no segmented button: Workcenter, Seat, Nhân sự, Máy, Bag mẹ use a secondary label and a semibold value, with no border, background or hover. Gap 16px; area height 32px; one row together with Current Scope (wraps only when the workspace is ≤860px).
- Bag cần cân / Seat cảnh báo keep semantic colours. On Bản đồ they toggle the existing Seat filter (`weigh` / `alert`, same state as Bộ lọc): non-matching Seats are dimmed; a second click clears. `aria-pressed` reflects the state. On Tổng quan, or when the count is 0, they are read-only.
- No business-logic change. Test: FL15-04.

### Update 30/12/2026 — Unified View

- Primary Tabs Tổng quan / Bản đồ removed (no `primaryTabs` passed to `SEVAGO_UI.createDataPage`); no replacement View Switcher. The page opens directly on the Factory Canvas; the workspace starts 8px below the Page Header (page-scoped `margin-top`), with no empty tab strip.
- Tổng quan (Line Cards, "Line của tôi" toggle, resource shortcuts) removed from the page. Resource lists remain via toolbar Nguồn lực; "Line của tôi" remains as a marker in the panel, breadcrumb and canvas.
- Phạm vi nhà máy drives navigation: Site = whole site fit; Xưởng = its Lines (node expanded, zone fit); Line = its Workcenters (node expanded, zone fit); Workcenter = its Seats. Summary Bar and Canvas follow the selected scope.
- Search, Filter, Zoom, Mini Map, Nguồn lực, inspector, refresh and fullscreen unchanged. Summary metrics Bag cần cân / Seat cảnh báo are now always interactive in monitor mode (count > 0).
- Tests: FL15-01 (no tabs, 8px), FL15-02 (navigation by level), FL15-03 (Line from panel); 18/18.
