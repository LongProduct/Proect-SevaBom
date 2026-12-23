# Chấm công · Configuration pages (Loại ca, Ca làm việc, Chính sách tính công, Ngày Lễ / Tết, Chuyên cần)

Source: `SEVAGO_HRM_05_Cau_Hinh_Cham_Cong.md` (7.3.13 / BRD Loại ca / US-ST-01 / US-ST-02,
7.3.1 / BRD ca & thiết lập / UC-01 / US-02, 7.3.16, 7.4.2 UC01). Implemented 2026-12-22 as a **frontend Mock**.
Lịch công chuẩn is unchanged ([spec](../standard-calendar/PAGE_SPECIFICATION.md)).

## Placement

Sidebar group **Cấu hình chấm công**, order unchanged. Routes `#/apps/attendance/shift-types`, `shifts`,
`policies`, `holidays`, `diligence` (IDs already in the sidebar). Each page = shared Data Page + Master Table;
detail / create / edit = shared Master Record; confirmations = shared dialogs; Demo Controls reused from the
operational pages.

| Page | Tabs | Header action | Source file |
| --- | --- | --- | --- |
| Loại ca | — | Thêm mới (F2) | `attendance-config-page.js` → `spec.types` |
| Ca làm việc | — | Thêm mới (F2) | `spec.shifts` |
| Chính sách tính công | Theo Loại ca · Thứ tự xử lý | — (read-only) | `spec.policy`, `spec.priority` |
| Ngày lễ & Làm bù (route `holidays`) | Ngày lễ / Tết · Hoán đổi ngày làm việc | Thêm mới (F2) · Thêm hoán đổi ngày (F2) | `spec.holidays`, `spec.swaps` ([7.3.18](SWAP_SPECIFICATION.md)) |
| Chuyên cần | — | — (sample, read-only) | `spec.diligence` |

Data: `SEVAGO_ATTENDANCE_CONFIG` (`attendance-config-data.js`), session-only. Role comes from the ops Mock:
HR Manager / C&B edit; Tổ trưởng view only; Nhân viên / Không có quyền → 403 state.

## Loại ca

- **List:** one row per code (representative version: Đang áp dụng › Ngừng dùng › Chờ hiệu lực › Nháp) with
  "Phiên bản chờ" (e.g. `Chờ hiệu lực v3`). Columns: code, name, version, pending version, companies, calendar,
  linked shift count, rule summary, effective date, status.
- **Record (4 frames per US-ST-01):** Thông tin chung (code locked after create, name, companies multi/ALL,
  calendar filtered to ACTIVE/SCHEDULED versions covering every company, effective date, Hưởng Lương 3P),
  Quy đổi công (block 1–1440 + Phút/Giờ, monthly leave hours ≥ 0), OT ban ngày (Sáng/Trưa/Chiều switches,
  BEFORE_SHIFT / AFTER_SHIFT or FIXED time shown only when FIXED, weekend / holiday thresholds), OT ban đêm
  (master switch, from, FIXED next-day or BEFORE_NEXT_SHIFT, 3 thresholds). View adds Lịch sử phiên bản
  (row opens that version), Ca làm việc liên kết, Nhật ký thay đổi (diff). Every related table of the configuration
  records (also Thiết lập giờ chấm công, Bảng mức thưởng, Thử nghiệm theo kỳ) is a Shared Embedded Table (read-only
  context, count in the section title, hug height up to 360px, no toolbar / selection / pagination) — 2026-12-24.
- **Lifecycle (US-ST-02 matrix):** Nháp — Chỉnh sửa, Áp dụng, Xóa bản nháp · Chờ hiệu lực — Chỉnh sửa,
  Áp dụng ngay, Hủy bản chờ · Đang áp dụng — Nâng cấp phiên bản, Ngừng dùng · Hết hiệu lực — view only ·
  Ngừng dùng — Kích hoạt (re-checks calendar).
- **Rules:** max 1 Nháp and 1 Chờ hiệu lực per code; effective date after the previous published version
  and after the company lock date (latest closed payroll period end); publishing closes the previous
  version's `valid_to` (future → Chờ hiệu lực; today/past in open period → Đang áp dụng, previous → Hết hiệu lực,
  open-period days recomputed); cancelling a Chờ hiệu lực version reopens the previous `valid_to`; removing a
  company that still has active linked shifts is blocked; deactivate is blocked by active shifts or a pending
  version. Times accept `HH:mm` and `24:00`.
- **Engine (AC-08):** `engineShiftType(code, date)` picks the non-draft version with
  `effective_date ≤ date ≤ valid_to`; block → late / OT rounding, afternoon threshold → OT minimum, night switch
  and window → OT night.

## Ca làm việc

- **List:** code, name, Loại ca, company, calendar (from Loại ca), time (`+1` overnight), breaks, presence /
  break / actual hours (decimal hours, distinct from clock times), overnight, assigned employees, status.
- **Record (UC-01 compact form):** code 3–20 uppercase unique (locked after create), name 3–100, Loại ca
  (ACTIVE/SCHEDULED), company within the Loại ca scope, calendar read-only, Giờ vào ca → Nghỉ trưa (optional) →
  Nghỉ chiều/tối (switch) → Giờ hết ca, Ca làm việc qua đêm, Ghi chú. Hours are calculated live.
  Validation messages follow UC-01 E1–E4.
- **Thiết lập giờ chấm công:** generated, read-only (D02 — no editor, no manual OT ranges). IN: on-time row,
  then late rows every block (`+1 s`); OUT: early rows by block, then on-time row. Break overlap is not counted
  as penalty; overnight rows split at `23:59:59 / 00:00:00` and are flagged Hôm sau. Block and version come
  from the Loại ca version effective today.
- **Actions:** Chỉnh sửa (computed days are kept; applies at next Tính công — D04), Ngừng hoạt động / Kích hoạt
  (needs a live Loại ca; inactive shifts disappear from roster choices), Xóa only when never assigned,
  rostered, transferred or logged.

## Chính sách tính công

Read-only view of the owners (D01 — no second editor, no copied rule store):
- **Theo Loại ca:** per code, the version effective today with block, late/early rule, OT day / weekend /
  holiday / night and monthly leave; opening a row shows that Loại ca version read-only ("Chỉnh sửa tại Loại ca").
- **Thứ tự xử lý:** the 10-step UC-06.1 precedence with the page that owns each input.

## Ngày Lễ / Tết

Since 2026-12-23 the sidebar item is **Ngày lễ & Làm bù** and this list is its first tab **Ngày lễ / Tết**;
the second tab is [Hoán đổi ngày làm việc (7.3.18)](SWAP_SPECIFICATION.md). Behaviour below is unchanged.

List and record: Mã kỳ lễ (unique), Tên ngày lễ, Từ ngày, Đến ngày (inclusive, same day allowed),
switch "Có Loại ca bắt buộc đi làm vào ngày Lễ này?" (default off) and Loại ca bắt buộc đi làm (required when on).
Overlapping ranges and ranges inside the locked period are blocked; locked holidays are view only. Saving or
deleting recomputes open-period days: off → Nghỉ Lễ (Holiday), listed Loại ca → Trực Lễ (C_Holiday, kept
separate — D05). No yearly calendar is seeded from assumptions.

## Chuyên cần

Sample only (status **Dữ liệu mẫu**): CC-12H (hours; 900,000 ≤12h/≤1, 600,000 ≤24h/≤2, 400,000 ≤36h/≤3) and
CC-08H (days at 8h/day; 800,000 0/0, 500,000 1/2, 300,000 2/3) copied from the UC01 images. Both conditions
must hold, else the lower tier. Detail shows the tier table and a trial on the current period's summary
(B + KL + PĐX, late count). **No money is written to Bảng công / summary or payroll.** No create/edit until
D06–D09 are approved.

## Component gaps

| ID | Component | Gap | Workaround |
| --- | --- | --- | --- |
| CG-ATT-05 | Master Record | No `time` field type (Form Fields has one, Master Record does not expose it) | `text` (max 5) + help `HH:mm` + service validation |
| CG-ATT-04 | Master Record | Read-only fields in edit mode show "Chỉ xem" | System fields are hidden in edit mode |

## BA points (D01–D10 + new)

- D01 policy menu = read-only view; D02 no range editor; D03 late grace 59 s kept from the engine; D04 shift
  edits do not rewrite computed days; D05 C_Holiday kept separate; D06–D09 Chuyên cần sample only; D10 7.3.18
  built on 2026-12-23 ([spec](SWAP_SPECIFICATION.md), BA points D19–D23).
- **D16** US-ST-02 BR-09 says "không dùng DRAFT" while AC-06 and the lifecycle matrix use DRAFT: implemented
  with DRAFT per the matrix.
- **D17** `company_id` added to Ca làm việc to enforce BR-08 / AC-02 (company removal check); confirm the field.
- **D18** Engine OT minimum uses the afternoon threshold; per-type thresholds (morning/noon/weekend/holiday/night)
  are stored and shown but not yet split in the engine.

## Tests

`tests/attendance-configuration.cjs`, `tests/attendance-swap.cjs` (7.3.18) — see `docs/reports/HRM_ATTENDANCE_CONFIGURATION_20261222.md`.
