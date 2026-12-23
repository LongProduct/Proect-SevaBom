# SEVAGO — Common Selection Pattern Guideline

Status: **DRAFT · PENDING_HANDOFF** (2026-12-23). This is a proposed SEVAGO UX standard, not yet in the official
Component Handoff. Playground: `#/apps/component/selection-dialog-demo` (Component › Selection Components).
Test: `tests/selection-dialog.cjs` SD-01…SD-20.

**Principle.** Dropdown = nhập liệu. Dialog = lựa chọn đối tượng. Embedded Table = hiển thị và quản lý chi tiết danh
sách đối tượng đã chọn. Every redesign picks one of the patterns below; no screen invents its own picker.

```
Common Selection Components
├── Multi-select Dropdown ............ Form Fields `multiselect` / `persons` / `treeselect` (field-level)
└── Multi-selection Dialog ........... SEVAGO_SELECTION_DIALOG (task-level, dual panel)
    ├── People Picker ................ entityType user / employee / follower (Person Cell)
    └── Entity Picker ................ jobTitle / department (tree) / product, material (table) / entity
        ├── Form Field Trigger ....... Form Fields `peoplepicker` / `entitypicker` (or any picker + `selection`)
        └── Embedded Table Trigger ... SEVAGO_SELECTION_DIALOG.embeddedAction → SEVAGO_EMBEDDED_TABLE
```

## 1. Decide the pattern

| Question | Multi-select Dropdown (A) | Multi-selection Dialog (B) |
| --- | --- | --- |
| Nature | One step of filling a form | An independent selection task |
| Values | Short, self-explanatory labels (trạng thái, kỹ năng, màu sắc, loại sản phẩm, pháp nhân, khối đơn giản) | Records that must be compared on several attributes (MSNV, phòng ban, chức danh, trạng thái, mã…) |
| Volume | Small list (about ≤ 50 options); no review before confirming | Large or growing list; search, filters, select-all by scope, review |
| Selected display | Chips + “+N” inside a standard-height input | “Đã chọn” panel in the dialog; result in a Form Field Trigger or an Embedded Table |
| Avoid | Opening a dialog without need | A dialog that only wraps a Multi-select Dropdown |

Signal to move from A to B: the dropdown shows “Hiển thị 200 / N. Nhập từ khóa để thu hẹp.”, options need a second line
to be recognisable, or users must check who/what is selected before saving.

## 2. A · Multi-select Dropdown (field-level)

Use the Form Fields types (`multiselect`, `searchselect` with `multiple`, `persons`, `treeselect`, `checkboxgroup` for
≤ 5 visible choices). Chips + “+N”, full value on hover / focus / touch, input height per Form Field Standard, search
inside the panel when `searchable`, disabled options, loading, API error + Thử lại. No extra dialog.

## 3. B · Multi-selection Dialog (task-level)

The shared [Common Selection Dialog](../components/SELECTION_DIALOG.md): left list (count, search, filters, checkbox,
select-all with explicit scope), right “Đã chọn” (count, search, remove one / all), independent scroll, fixed header /
footer, Hủy / Xác nhận (n). Selection survives search, filters and pages; stable IDs, no duplicates; disabled
records are explained and never selected. **Xác nhận only updates the form draft** — it never saves a record or grants
a permission; that happens on the page's Lưu.

## 4. Triggers

| Trigger | Shows the result as | Use when | API |
| --- | --- | --- | --- |
| Form Field Trigger | Chips + “+N” or “Đã chọn n …” (`display:'count'`) in a standard Form Field; click / Enter / ↓ opens the dialog with the current IDs | Few attributes are enough to recognise the choice: người theo dõi, người nhận thông báo, nhân viên áp dụng | `type:'peoplepicker'` / `'entitypicker'`, `selection:{…dialog options}` |
| Embedded Table Trigger | Rows in a lean Embedded Table (no checkbox, bulk actions or selection toolbar; remove per row) | Several attributes of each chosen object must stay visible: người dùng / chức danh của bộ quyền, nhân viên của phiếu | `embedded.actions:[SEVAGO_SELECTION_DIALOG.embeddedAction({id,label,getIds,onConfirm,…})]` |

Both triggers reopen the dialog with the current selection; Hủy leaves the field / table unchanged; read-only fields
do not open the dialog.

## 5. Rules for redesign

- Reuse Form Fields, Modal Portal / Record dialog, shared checkbox, Person Cell / Avatar, chips, Button and Embedded
  Table. No forked picker, page CSS or new size outside the Design System.
- Do not mass-replace Multi-select Dropdowns that fit pattern A. Classify first (see §6), then migrate one page at a
  time after acceptance. No API, database, permission logic or business-rule change.
- Record the chosen pattern and trigger for every selection field in the page specification.

## 6. Current inventory (2026-12-23) and migration proposal

| Page / field | Current | Classification | Proposal |
| --- | --- | --- | --- |
| Phân quyền › Tạo bộ quyền · Người dùng / Chức danh | Selection Dialog + Embedded Table Trigger | B | **Applied** (first migration) |
| Chấm công › Cấu hình · Công ty áp dụng (`company_ids`) | multiselect | A | Keep |
| Chấm công › Cấu hình · Loại ca bắt buộc đi làm (`duty_types`) | multiselect | A | Keep |
| Chấm công › Cấu hình hoán đổi ngày · Đối tượng áp dụng · Loại ca áp dụng (`shift_type_codes`) | multiselect | A | Keep |
| Chấm công › Cấu hình hoán đổi ngày · Đối tượng áp dụng · Nhân sự ngoại lệ (`exceptions`) | Form Field Trigger (People Picker) | B | **Applied** 2026-12-24 (Record field `selection`) |
| Chấm công › Lịch công chuẩn · Pháp nhân / Khối áp dụng (filter + form) | multiselect | A | Keep |
| Chấm công › Lịch công chuẩn · Thứ áp dụng luân phiên, lần / tuần | multiselect / checkboxgroup | A | Keep |
| Chấm công › Vận hành · Tạo hàng loạt đơn từ (Nhân viên áp dụng), Điều chuyển ca, Thêm nhân viên phụ trách | People Picker: Form Field Trigger (Tạo hàng loạt, Điều chuyển ca); Selection Dialog → reason dialog (Thêm nhân viên phụ trách) | B | **Applied** 2026-12-24; same employee lists, value = employee codes. Single-employee selects (`employee_code`, Thêm quản lý) stay Dropdowns (pattern A) |
| Kế hoạch sản xuất · Planned Order (MPS), MO Sales Order, Sales Order, Planned Order | multiselect of order records | B (records compared by order, item, quantity, date) | Propose Entity Picker, table variant; confirm with BA / Product Design |
| Kế hoạch sản xuất · Lý do (chọn nhiều nhóm) | multiselect | A | Keep |
| Embedded Table · Bulk Import field mapping | checkboxgroup | A | Keep |

Tạo đề xuất (Proposal) is not in the repository yet; it will use pattern B when built.
