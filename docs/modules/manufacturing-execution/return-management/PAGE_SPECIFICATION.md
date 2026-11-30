# Quản lý đổi trả — Page Specification

## Module / Page / Scope

Manufacturing Execution / Thực thi sản xuất; page `returns`, title/sidebar Quản lý đổi trả.
Route `#/apps/manufacturing-execution/returns`. PAGE_ONLY.

## Reference and audit

User-provided Đổi trả đá schema and statuses are the configuration reference. No
Production screenshot/URL or finding-specific specification exists in the repository.
After asking about finding, the user explicitly confirmed “tương tự”: equivalent
schema/filter configuration is authorized for its demo. This is not Production verification.
Existing shared page, tabs, table, Person renderer, filter operators, menus and lifecycle:
EXISTING and reused. Returns page/table/data before this task: MISSING (placeholder).
No shared feature additions or component/engine fork.

## Tabs and counts

Primary: Đổi trả đá (default), Đổi trả finding. Each owns its own status (default Tất cả).
Secondary: Tất cả, Chờ xử lý, Chờ cấp, Đã cấp, Thiếu nguyên liệu, Đang sản xuất,
Hoàn thành, Đã hủy. Counts are computed from each primary's independent demo source:
60 total; first four statuses 9 each, last three 8 each. These are status-scope counts;
advanced filters affect the table footer, not the source-distribution badges.

## Column schema

One leaf header, 18 business fields + shared STT/Checkbox + shared Actions = 20 columns.

| ID | Đổi trả đá label | Cell type |
| --- | --- | --- |
| code | Mã phiếu | Reference |
| status | Trạng thái cấp | Status badge |
| seat | Seat | Text |
| wc | WC | Reference |
| declaredOperation | Công đoạn khai báo | Text |
| line | Line | Text |
| workshop | Xưởng | Text |
| site | Site | Text |
| mo | Mã MO | Reference |
| item | Mã Item | Reference |
| materialType | Loại nguyên liệu | Text |
| purity | Hàm lượng | Reference |
| materialColor | Màu nguyên liệu | Text |
| requiredOperation | Công đoạn cần cấp | Text |
| codeCount | Tổng số mã đá cần đổi | Number |
| pieceCount | Tổng số viên cần đổi | Number |
| declarant | Người khai báo | Shared Person |
| declaredAt | Ngày khai báo | DateTime |

Finding uses the equivalent configuration authorized by “tương tự”, with distinct
schema objects and labels “Tổng số mã finding cần đổi” / “Tổng số finding cần đổi”.
Those exact two finding captions remain demo assumptions pending a Production reference.
No grouped header or duplicated container title/instruction line.

## Filters

Search placeholder: Tìm kiếm mã phiếu...; inherits shared search/highlight behavior.
Shared Advanced Filter exposes Ngày khai báo (datetime), Mã phiếu and Mã MO (text),
Người khai báo (person), Công đoạn cần cấp (text), along with the remaining schema
fields. Uses shared typed operators, draft/apply, AND/OR and existing pagination rules.
Status scope restricts the source before advanced filter logic; OR cannot escape it.
No custom filter engine or new toolbar quick-filter components.

## Business actions and rules

Shared reference/action links open local read-only demo details. Checkbox selection
and copy use shared behavior. No approval, issuance, cancellation, creation or export
action is invented. Actual Production permissions/actions/eligibility remain UNVERIFIED;
unavailable business controls are hidden. No API/Production connection.

Identifiers and purity values are strings, preserving prefixes, leading zeroes and
literal decimal representations. Quantities are integers with zero cases. No new unit
or conversion. Person names are synthetic “Nhân sự Demo NN”, never real staff names.
Hierarchy is encoded consistently in Site → Xưởng → Line → WC paths.

## Demo data and isolation

60 deterministic records per primary (120 total), IDs `return-stone-demo-*` and
`return-finding-demo-*`. Distinct code/item prefixes, material types, full fields,
nullable Seat, zero quantities, long operation descriptions, dates and seven statuses.
Material/purity/operation values illustrate UI only, not validated Production semantics.

Storage: `sevago-me-returns-stone-v1` and `sevago-me-returns-finding-v1`.
Table identity: manufacturing-execution / returns-stone or returns-finding.
Each source has a separate mounted instance of the same shared engine; no engine code
is copied. Lazy mount, suspend/resume and persistent in-session state on primary/page/
module switching. Schemas, records, filters, Saved Views, selection and pagination are
not shared. Same shared page-title/tab container for both primary tabs.

## Validation — 2026-11-30

- `python3 build.py`: PASS.
- `node tests/returns-page.cjs` on port 6191: PASS for 20-column exact stone order,
  finding-specific captions, single-level header, 8 secondary tabs/counts, independent
  60-record sources, all status scopes, five business filter fields, MO filtering,
  Person renderer, identifiers/purity, no unavailable primary action, H1/secondary 56px,
  rows 36px, restored tab/filter/pagination state, two cached table instances,
  Bag isolation, desktop 1440px/tablet 800px, no JavaScript errors.
- Screenshots reviewed: /tmp/sevago-returns-desktop.png and /tmp/sevago-returns-tablet.png.
- Adjacent regression results are recorded below after completion.

## Changed files / checkpoint

New page source `src/modules/returns-page.js`, registration in
`src/modules/manufacturing-execution.js`, build input list in `build.py`, generated
`index.html` and `SEVAGO_Advanced_Data_Table.html`, `tests/returns-page.cjs`, this
specification and documentation indexes. Shared layout, engine, CSS and renderers
unchanged. Backup /tmp/sevago-returns-checkpoint; starting Git status recorded in
/tmp/sevago-returns-git-before.txt. Existing uncommitted changes preserved.
No push, deployment or Production mutation.

Fresh adjacent regressions: `tests/print-rejections.cjs` PASS (including demo XLSX,
filter/state and responsive checks); `tests/bag-weighing.cjs` with legacy URL on
port 6191 PASS (selection guards, source/filter state, mounting and tablet checks).
`git diff --check` PASS. Generated HTML artifacts match byte-for-byte. Existing source
files match the pre-returns checkpoint baseline except authorized Manufacturing page
registration; shared engine/components/CSS and previous page sources unchanged.
