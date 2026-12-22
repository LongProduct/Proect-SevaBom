# MES — Kế hoạch sản xuất (module key `planning`)

Display name `Kế hoạch sản xuất` · English `Sevago Planning` · group `Vận hành sản xuất` ·
route `#/apps/planning/<page>` · default page `demand`. Added 2026-12-22. It replaces the shell catalog
placeholder with the same ID (`src/shell.js` entry unchanged).

Source of requirements: `SEVAGO_MES_Module_Ke_Hoach_San_Xuat.md` (Phần A redesign spec + Phần B,
246 Confluence pages). Codes `[Sxxx]` in source comments point to Phần B pages. Detailed scope,
Epic/US/CR → screen mapping, statuses and BA issues: [PAGE_SPECIFICATION.md](PAGE_SPECIFICATION.md).

## Source

| File | Role |
| --- | --- |
| `src/modules/planning.js` | Module definition: sidebar (S139 + CR Wax), hidden routes `planning-space` / `wax-space`, "Chưa triển khai" pages with the missing basis, `SEVAGO_PLANNING_INSPECT(page)` |
| `src/modules/planning-data.js` | `SEVAGO_PLANNING`: Mock service — fixtures, RBAC (S244/S238), Demand, Planned Order, MPS + firming/reserve, MO, Wax flow (PO Wax → WO → MO Wax → SD, sync code, allocation S237/S246, auto toggle), MF Temp, Casting Order, configuration; **one** MRP engine and **one** CRP engine reused by every screen |
| `src/modules/planning-page.js` | `SEVAGO_PLANNING_PAGE`: one controller configuring shared Data Page / Master Table / Master Record / Form Fields / record dialogs / toast / loading for all 19 implemented pages |
| `src/modules/planning.css` | Structural flex/hidden rules only (same as the Chấm công pages); no spacing, colour or type overrides |
| `tests/planning.cjs` | AC tests (Demand, Wax US-WAX-01..04, PO, MRP/CRP, MPS, MO, lệnh cấp vàng, cấu hình, trace, Demo Controls, layout, keyboard) |

## Demo Controls

Header button on every page (shared record dialog + Form Fields):

- Vai trò: **Super Admin (Toàn quyền)** (default, Data Scope ALL), Nhân viên P.KHSX (Planner),
  TP.KHSX (Planning Lead), Nhân viên P.Wax, Vai trò khác (Xưởng, Kho, QC — S238 "Ẩn").
  Persisted in `localStorage` key `sevago-planning-demo-role-v1`, shared by every page.
- Trạng thái danh sách: có dữ liệu / không có dữ liệu / đang tải / lỗi tải dữ liệu (+ Thử lại).
- Lỗi lần xử lý tiếp theo: sinh Wax tự động (timeout kho đá) / giữ NVL khi duyệt MPS.
- Đồng bộ đơn hàng: giả lập SO mới được duyệt (applies the Wax toggle at approval time).
- Khôi phục dữ liệu demo ban đầu.

Demo clock: 22/12/2026 08:30 (Thứ Ba). All data is a labelled fixture; nothing is sent to another module.
