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
