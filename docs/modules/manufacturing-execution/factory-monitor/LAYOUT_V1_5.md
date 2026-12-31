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

## Update 31/12/2026 — Layout Editor & Resource Assignment (Demo, pending Product Design review)

Scope: Layout Nhà máy V1.5 only (`factory-monitor-v15-page.js`, `factory-monitor-v15.css`, `factory-monitor-v15-data.js`).
Layout Nhà máy 2, the legacy V1 page, `manufacturing-execution.js` and all shared components are unchanged.
Runtime status logic (IN / SETUP / ON / OFF / OUT …) and the data structure are unchanged.

### Layout Editing Mode
- **Chỉnh sửa** (role “Quản lý Layout”) opens edit mode. The read-only banner is removed; a compact **Edit Toolbar**
  (36px, replaces the monitor toolbar row) shows: Đang chỉnh sửa · n thay đổi chưa lưu · selected object (type, code, x, y)
  · overlap count · Snap lưới · Hoàn tác · Làm lại · Hủy · Lưu thay đổi. No extra Page Header; the Giám sát button is
  hidden (edit mode ends through Hủy or Lưu).
- Drag & drop on the Canvas: drag a Xưởng / Line / WC by its header, a Seat by its card. Coordinates are parent-relative
  (FSD UC-06), so a moved parent carries all children; other objects never move. Screen delta ÷ zoom = world delta, so
  dragging is exact at any zoom / pan.
- An object is clamped inside its parent (Seat in its WC, WC in its Line or Xưởng, Line in its Xưởng): the business
  hierarchy never changes; a Seat cannot be dropped into another WC.
- Snap to grid 8px (toggle, default on); alignment guides (edges / centres vs siblings, 6 screen px) snap and show a pink
  guide while dragging; selected object outlined blue; overlapping siblings outlined red and **block Lưu** (FSD UC-06).
- Keyboard: arrow keys move the selected object by 8px (Shift = 40px); Ctrl/⌘ + Z = Hoàn tác, Ctrl/⌘ + Shift + Z or
  Ctrl + Y = Làm lại (Mod+Z is reserved in Shared Shortcuts as “component tự xử lý”, so the Canvas handles it);
  Ctrl/⌘ + S = Lưu (Shared Shortcut on the Save button); Esc clears the selection.
- **Hủy**: with changes → Master Dialog `unsaved()` (“Bỏ thay đổi” / “Tiếp tục chỉnh sửa”), then the Layout before
  editing is restored. **Lưu**: busy state → demo store → Toast → back to monitor mode. Leaving the page (sidebar / app
  links) with unsaved changes asks first; reload / close uses `beforeunload`. Demo role / scenario controls are locked
  while editing.

### Resource Assignment (FSD UC-05, demo rules)
- Permission: SEAT_ASSIGN_RESOURCE → demo role “Quản lý Layout”; role “Chỉ giám sát” sees only “Xem thông tin”.
- **HUMAN_ONLY Seat**: worker 1:1, no machine. Actions: Gán nhân sự (empty), Xem thông tin, Thay đổi, Điều chuyển, Bỏ gán.
- **HUMAN_MACHINE Seat**: machine only (one Seat per machine in the factory). The worker shown is the run-time overlay
  and is not assigned on the Layout (UC-05 BR3 / history v1.6; open BA point: BR4 still describes several workers).
  Actions: Gán máy, Xem thông tin máy, Thay đổi máy, Bỏ gán máy. Machine status and worker status are separate.
- Worker leaving a Seat (UC-05 Bag table): HUMAN_ONLY — ON / PAUSE / PENDING / OFF block (SETUP / PLUGIN “không áp dụng”
  → blocked conservatively); IN → only to a Seat of the same WC, the IN Bag goes with the worker; OUT / no Bag → free.
  HUMAN_MACHINE overlay — ON / SETUP block; PLUGIN / PAUSE / PENDING / OFF may leave (Bag stays, machine custody).
  A worker is never moved automatically; Bỏ gán is blocked while an IN Bag remains (use Điều chuyển).
- Machine: removed / replaced only when every Bag at the Seat is OUT; assigning a machine that sits on another Seat moves
  it (that Seat loses its machine) and is allowed only when that Seat's Bags are all OUT.
- Seat-first: Seat → inspector resource card → action → `SEVAGO_SELECTION_DIALOG` (single; search MSNV / họ tên; avatar,
  bậc nghề, vị trí hiện tại, trạng thái; ineligible rows disabled with the reason; filters Trạng thái / Xưởng) →
  `SEVAGO_MASTER_DIALOG.confirm` (Nhân viên, Bậc nghề, Trạng thái làm việc, Vị trí hiện tại, Seat đích + consequences).
- Resource-first: Nguồn lực panel rows are draggable (role with permission); eligible Seats highlighted green, others
  dimmed; drop → the same confirmation; an ineligible drop is refused with the reason (Toast).
- Xem thông tin: `SEVAGO_MASTER_DIALOG.detail`. “Workcenter phù hợp” shows “Chưa có dữ liệu” (no skill / Org Unit
  mapping in the demo data).

### Demo persistence
`SEVAGO_FACTORY_DEMO_V15_STORE` (localStorage key `sevago-factory-layout-v15-demo`): saved Layout coordinates and the
Seat links of workers, machines and Bags that differ from the fixture. Applied on load, so Layout and assignments survive a
reload. Demo controls → “Đặt lại dữ liệu demo” clears it. No Production API call.

### Component Governance check
| Need | Shared Component (status) | Use |
| --- | --- | --- |
| Buttons, Save shortcut | `SEVAGO_RECORD.button` + `SEVAGO_SHORTCUTS` (Released) | Edit Toolbar, resource actions |
| Pick worker / machine / Seat | `SEVAGO_SELECTION_DIALOG` (Released, J-01) | single, list, filters, disabled reason |
| Confirm, unsaved, detail | `SEVAGO_MASTER_DIALOG` (Released, K-01/K-02) | confirm / unsaved / detail |
| Feedback | `SEVAGO_TOAST` (Released) | success / warning / error |
| Person display | `SEVAGO_CELL` person / `SEVAGO_PERSON` (Released) | avatar + MSNV + họ tên |
| Embedded Table | not used | the V1 resource list stays a plain table because HTML5 drag onto the Canvas cannot cross the Embedded Table iframe — proposal for review, no page-specific table engine added |
| Undo / Redo keys | page-handled (Mod+Z reserved in Shared Shortcuts) | documented above |
Canvas drag & drop, guides and grid are page-specific Canvas interactions (no shared Canvas component exists).

### Tests
`tests/factory-layout-v15.cjs` FL15-15 (Edit Toolbar), FL15-22 (drag Xưởng, grid, zoom, Undo/Redo), FL15-23 (Line / WC /
Seat inside parent, guides, overlap, nudge), FL15-24 (Lưu / reload / Hủy / leave guard / Ctrl+S / reset), FL15-25
(Seat-first), FL15-26 (rules + permission + machine), FL15-27 (Resource-first drag), FL15-28 (Edit Toolbar responsive).

## Update 31/12/2026 — Floor Management (Draft, pending PD review)

**Nguồn dữ liệu.** FSD (`MES_Layout_Factory_Monitor_Requirements.md`) và API hiện tại **không có khái niệm Floor**. Floor được
triển khai bằng **mock data** trong `SEVAGO_FACTORY_DEMO_V15()` / `SEVAGO_FACTORY_DEMO_V15_STORE` để review; không đổi API, không
đụng Layout Nhà máy 2 (prototype React có sơ đồ G/L1/L2 riêng).

| Hạng mục | Hành vi |
|---|---|
| Cấp bậc | Site → Xưởng → **Floor** → Line → Workcenter → Seat. Floor: `id, unitId, code` (Mã tầng), `name` (Tên tầng), `order` (Thứ tự hiển thị). |
| Tùy chọn | Floor là cấp tùy chọn. Xưởng không có bản ghi Floor giữ nguyên 5 cấp: không có node Floor, không dropdown, không crumb Tầng. Demo: Xưởng Hoàn thiện (2 tầng), Xưởng Xi mạ & Đánh bóng (3 tầng). |
| Tọa độ | Mỗi tầng là một mặt bằng riêng dùng chung gốc tọa độ với Xưởng (Line vẫn tương đối theo Xưởng). Canvas và Mini Map chỉ vẽ **một tầng / Xưởng** (tầng đang xem), không vẽ chồng. Chồng lấn, căn chỉnh và guide chỉ tính trong cùng tầng. |
| Phạm vi | Chọn Xưởng nhiều tầng = tầng đang xem của Xưởng đó (Summary Bar = đúng những gì Canvas vẽ). Ở cấp Site mỗi Xưởng hiển thị tầng xem gần nhất (mặc định tầng có thứ tự nhỏ nhất); Summary cấp Site tính toàn Site. |
| Hiển thị | Phạm vi nhà máy (node Tầng cấp 3 + số Seat), Current Scope (`Site / Xưởng / Tầng / Line / WC`), chip `Tầng · n tầng` ở đầu Xưởng trên Canvas, kết quả tìm kiếm, header + tab Thông tin của Seat, vị trí nhân sự / máy (Selection Dialog, chi tiết, xác nhận), cột WC của Nguồn lực. |
| Chuyển tầng | Dropdown `Tầng` (Form Fields select) góc trên-trái Canvas, chỉ khi Xưởng trong phạm vi có ≥ 2 tầng. Chuyển tầng: Summary Bar, Navigation Panel, crumb, Mini Map cập nhật; lần đầu Fit View theo mặt bằng tầng, các lần sau khôi phục camera riêng của tầng; nút Fit luôn fit tầng hiện tại. |
| Tìm kiếm | Tìm nhân sự / máy / Seat / Bag ở tầng khác → tự chuyển sang tầng đó và định vị. Tìm được cả bản ghi Tầng (loại “Tầng”). |
| Chỉnh sửa | Edit Toolbar thêm **Quản lý tầng** (drawer DR-04): đổi tên, thứ tự hiển thị, thêm tầng (Mã / Tên / Thứ tự; Xưởng chưa phân tầng → tạo tầng gốc chứa nội dung hiện có + tầng mới), gán Line (và WC ngoài Line) theo tầng. Áp dụng = một bước Hoàn tác / Làm lại; Lưu thay đổi lưu Layout từng tầng + cấu hình tầng vào bộ nhớ demo; Hủy khôi phục. Chưa hỗ trợ xóa tầng (không yêu cầu). |

**Validation (giả định để review).** Mã tầng: chữ / số / `-` / `_`, ≤ 12 ký tự, duy nhất trong Xưởng; Tên bắt buộc; Thứ tự là số
nguyên ≥ 1, không trùng trong Xưởng. Line chuyển tầng được đặt dưới cùng mặt bằng tầng đích nếu còn chỗ, ngược lại giữ tọa độ (có
thể báo chồng lấn, chặn Lưu).

**Component Governance.** Reuse: Form Fields (`select` dropdown tầng, `text` / `integer` / `select` trong drawer), `SEVAGO_MASTER_DIALOG`
(drawer cấu hình, unsaved), `SEVAGO_RECORD.button`, `SEVAGO_TOAST`, icon `layers`. Không thêm Page Header / Primary Tabs.
*Deviation:* drawer Quản lý tầng dùng `SEVAGO_MASTER_DIALOG.open` + một `SEVAGO_FORM_FIELDS.form` / section thay vì
`SEVAGO_MASTER_DIALOG.config`: `form()` nhiều section truyền toàn bộ `values` cho mọi section nên section sau ghi đè giá trị đã sửa
ở section trước (lỗi Shared Draft, **chưa sửa** — cần task FIX riêng cho Master Dialog, ảnh hưởng cả demo Long Form).

**Tests.** `tests/factory-layout-v15.cjs` FL15-29 … FL15-33 (cấp tùy chọn, chuyển tầng + camera, tìm kiếm khác tầng, Quản lý tầng,
mặt bằng tách biệt khi chỉnh sửa); FL15-02/03/04/06/08 cập nhật theo phạm vi tầng.
