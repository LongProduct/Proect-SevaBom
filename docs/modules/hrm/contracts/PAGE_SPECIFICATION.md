# Nhân sự — Quản lý hợp đồng (`#/apps/people/hr-contracts`)

Scope: MODULE_ONLY · Draft / Pending Review · 2026-12-25 · Mock (`SEVAGO_HRM_DATA`). Rules: [HRM README](../README.md#rules-implemented-as-stated-in-the-prompt).

## Layout

| Zone | Component | Contract |
| --- | --- | --- |
| Page Header | Data Page | title “Quản lý hợp đồng”; actions: Tạo hợp đồng, Demo Controls |
| Primary tabs | Data Page tabs | Hợp đồng · Chưa có HĐ · Phụ lục · Quyết định lương |
| Secondary tabs (Hợp đồng) | Data Page secondary tabs (48px) | Tất cả · Có hiệu lực · Sắp hết hạn (≤ N ngày) · Hết hạn chưa tái ký · Chờ ký — counts computed from the store with the demo clock |
| Quick filter | ADT `status` quick filter | window 7 / 10 / 15 / 30 ngày for “Sắp hết hạn” |
| Detail | `SEVAGO_MASTER_DIALOG.detail` | full contract, linked decision/appendices, actions |
| Create | Master Dialog form, 3 steps | employee & entity → terms & flags → salary decision; demo preview labelled “Mẫu minh họa – chưa có template” |

## Columns (Hợp đồng)

Số HĐ · Nhân viên (Person Cell) · Pháp nhân · Loại HĐ · HĐ chính · BHXH · Giảm trừ thuế · Ngày ký · Hiệu lực từ ·
Đến · Ngày kết thúc thực tế · Trạng thái (UI label of the seed enum) · Còn lại (ngày). Secondary active contracts show
“Kiêm nhiệm”; other non-primary rows show “—”.

Row actions: Xem · Xác nhận đã ký (Demo) · Đặt làm HĐ chính · Tạo phụ lục · Chấm dứt · Hủy (only Chờ ký). The last
active contract cannot be terminated here (error `LAST_CONTRACT`, link to Quản trị nghỉ việc). Selection action
“In hợp đồng” opens a preview list only (no print template).

## Other tabs

- **Chưa có HĐ** — employees without any non-cancelled contract (actual: 16 — NV001–NV012, NV051–NV054); action Tạo HĐ.
- **Phụ lục** — appendices; salary-change appendix creates a linked decision when signed.
- **Quyết định lương** — decisions per contract; Nhân bản, Xác nhận ký (closes the previous decision the day
  before), Hủy. Amounts are Mock; hidden without the salary permission.

## Tests

`tests/hrm-module.cjs` HRM-08 (US-23), HRM-09 (appendix / decision), HRM-10 (conversion), HRM-07 (scope).
