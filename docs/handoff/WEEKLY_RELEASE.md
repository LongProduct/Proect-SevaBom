# SEVAGO Component Handoff — Weekly Release

Policy effective 2026-12-22. It replaces every earlier rule to publish the
[SEVAGO Component Handoff](https://longproduct.github.io/sevago-component-handoff/) right after
an implementation (AGENTS.md, Form Fields Guideline, STD-NUM-001 Phase 6 and older update notes).

## Process

1. **Implement.** A new or changed Component or Guideline updates, in the project, at once:
   source code, Component Demo, documentation and `CHANGELOG.md`.
2. **Test and accept.** Run the build, the component tests and the related regression. Record
   fresh results and the untested parts.
3. **Ready for Release.** After acceptance, add the item to the list below with status
   `READY_FOR_RELEASE`. Prepare the Handoff sync script, catalog entries and tests in
   `docs/handoff/tools/component/` and `tests/`, and try them on a local copy if useful.
4. **Do not publish.** No change is published to the Handoff repository
   (`LongProduct/sevago-component-handoff`) on its own.
5. **Weekly Release.** All accepted items wait in the list until the next release.
6. **Publish only on request.** The Handoff is updated only when the Product Design Lead asks
   for a release. Expected frequency: once a week.
7. **Release notes.** Each release has: Version, Release Date, New Components, Improvements,
   Bug Fixes, Breaking Changes (if any). After publishing, verify the live page and record the
   Handoff commit, then move the items to Release history with status `RELEASED`.

Steps 1–3 are steps 3–7 of the mandatory
[Shared Component lifecycle](../standards/PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization):
after acceptance a component may be synchronized to project pages at once (recorded in the
[Component Adoption Matrix](../components/COMPONENT_ADOPTION_MATRIX.md)); only the Handoff waits for the weekly cycle.

The publishing rules stay the same: preserve every Component/Feature ID and anchor, no
duplicates, change only the affected sections with the sync tools (never hand-edit generated
HTML), test before publishing, verify the live page, and do not publish unrelated changes.

Version format: `YYYY-Www` (ISO week of the release date), for example `2026-W52`.

## Statuses

| Status | Meaning |
| --- | --- |
| `IN_PROGRESS` | Being implemented |
| `READY_FOR_RELEASE` | Accepted in the project; waiting for the next Handoff release |
| `RELEASED` | Published in a Handoff release (see history) |
| `ON_HOLD` | Accepted earlier but held back; reason required |

## Ready for Release — Pending Handoff Changelog

This list is the **Pending Handoff Changelog**: every accepted (or awaiting acceptance) change waiting for the next
weekly Handoff update. New entries state the update class in *Type*: `FIX`, `ENHANCEMENT`, `MIGRATION` or `NEW`
(older entries: Bug Fix = FIX, Improvement = ENHANCEMENT, New Component = NEW, Guideline = documentation).
Page migrations (`MIGRATION`) are listed only when they change what the Handoff documents; otherwise they are
tracked in the Adoption Matrix alone.

| Item | Type | Accepted | Evidence | Handoff sections | Notes |
| --- | --- | --- | --- | --- | --- |
| Shared Form Fields on all running screens | Improvement | 2026-12-21 | [Report](../reports/FORM_FIELDS_MIGRATION_20261221.md) | F-01…F-12, FORM-01…FORM-03 | The field engine source is already embedded since Handoff `e094670`; the F section text does not describe the migration yet |
| Master Record: optional `title(mode, record)` | Improvement | 2026-12-22 | [Report](../reports/HRM_STANDARD_CALENDAR_20261222.md) | Master Record section (F-ID to confirm at release) | Additive; default title unchanged. Found while building HRM Lịch công chuẩn. Not published. |
| Embedded Data Table (Embedded Mode) + engine options `pageSizes` / `pageSize` / `stateText` | New Component + Improvement | — (status `IN_PROGRESS`, chờ Product Design nghiệm thu Component Demo) | [Report](../reports/EMBEDDED_DATA_TABLE_20261223.md), `tests/embedded-table.cjs` | New Table section “Embedded Data Table” (ID assigned at release) | Chỉ chuyển `READY_FOR_RELEASE` sau khi nghiệm thu; không publish Handoff trước Weekly Release |
| Embedded Data Table v1.1 · Data Entry (entryMode inline / lookup / drawer, paste, Bulk Import, Continuous Entry) + engine `api.focusCell` | Improvement | — (status `DRAFT · PENDING_HANDOFF`, chờ Product Design Lead nghiệm thu) | [Report](../reports/EMBEDDED_TABLE_DATA_ENTRY_20261223.md), `tests/embedded-table.cjs` ET-18…ET-33 | Same “Embedded Data Table” section + Data Entry Patterns (ID assigned at release) | Không publish Handoff trước Weekly Release; additive, entryMode mặc định `dialog` giữ nguyên hành vi v1.0 |
| Embedded Data Table · Visual Container Standard (Section-level variant: bordered Table Container, Data Entry Area, empty state with headers) | Improvement | — (status `DRAFT · PENDING_REVIEW`) | `tests/embedded-table.cjs` ET-34 | Same “Embedded Data Table” section | Master Table / Advanced Data Table không đổi; không publish Handoff |
| Embedded Data Table · Context Defaults (Create / Edit / Read-only: no inherited toolbar / header menu / pagination, Compact Empty State, conditional No Search / No Filter Results) | Improvement | — (status `DRAFT · PENDING_REVIEW`) | `tests/embedded-table.cjs` ET-35 | Same “Embedded Data Table” section | Advanced Data Table không đổi; tính năng tùy chọn bật bằng cấu hình; không publish Handoff |
| Embedded Data Table · Lean Defaults (no selection / bulk actions / pagination / pin control by default; STT kept) + Barcode Entry (`entryMode:'barcode'`) | Improvement | — (status `DRAFT · PENDING_REVIEW`) | `tests/embedded-table.cjs` ET-36 | Same “Embedded Data Table” section | Shared Table Core / Master Table / Master Data Selection không đổi; bật lại bằng `embedded.selection` / `embedded.pagination`; không publish Handoff |
| Common Selection Dialog (`SEVAGO_SELECTION_DIALOG`: list / table / tree, single / multiple, presets, select-all scopes) + playground (now “Selection Components”) + Modal Portal `beforeClose` hook | New Component | — (status `DRAFT · PENDING_REVIEW`) | [Spec](../components/SELECTION_DIALOG.md), `tests/selection-dialog.cjs` SD-01…SD-16 | New section “Selection Dialog” (ID assigned at release) | First migration: Tạo bộ quyền. Không publish Handoff trước Weekly Release |
| Common Selection Pattern Guideline (Dropdown vs Dialog, Form Field / Embedded Table Trigger) + Form Fields `peoplepicker` / `entitypicker` + `SEVAGO_SELECTION_DIALOG.embeddedAction` + playground “Selection Components” | Guideline + Improvement | — (status `DRAFT · PENDING_HANDOFF`) | [Guideline](../standards/SELECTION_PATTERN_GUIDELINE.md), `tests/selection-dialog.cjs` SD-17…SD-20 | Form Fields F-07 + new “Selection Dialog” section (IDs at release) | Không thay thế hàng loạt Dropdown; migration theo bảng phân loại; không publish Handoff |
| Master Record tabs · straight active indicator (2px `::after`, radius 0; no rounded Button underline) | Bug Fix | — (status `DRAFT · PENDING_REVIEW`) | `tests/record-tab-indicator.cjs` | Master Record / Tabs section | Height, padding, typography unchanged; Secondary pill tabs unchanged; không publish Handoff |
| Master Record field `selection` → Form Field Trigger (`peoplepicker` / `entitypicker`) for `multiselect` / `persons` | ENHANCEMENT | — (status `DRAFT · PENDING_REVIEW`, with the Selection Pattern) | Adoption Matrix 2026-12-24, Chấm công suites | Master Record fields section; Selection Pattern | Additive; fields without `selection` unchanged. Page migrations of 2026-12-24 (Embedded Table, People Picker) are tracked in the Adoption Matrix only |
| Master Dialog & Drawer Standard v1.0-draft (`SEVAGO_MASTER_DIALOG`: D-01…D-06, DR-01…DR-04, size tokens S…3XL / S…L, inline unsaved guard, saving + retry) + Demo `#/apps/component/dialog-drawer-demo` + FIX Form Fields label in `<dialog>` | NEW · FIX | — (status `DRAFT · PENDING PRODUCT DESIGN REVIEW`) | `tests/master-dialog-drawer.cjs`, [specification](../components/MASTER_DIALOG_DRAWER.md) | New Dialog & Drawer section (ID to assign at release); Form Fields (FIX) | Sizes and variants are proposals; no module migrated; Selection Dialog / Record dialogs / Embedded Drawer unchanged. Not published |
| Hierarchy & Expandable Table v1.0-draft (engine `hierarchy` / `expandable` + `SEVAGO_HIERARCHY_TABLE` recursive levels) + Master Table Demo → Hierarchy & Expandable Rows (8 demos) | ENHANCEMENT · NEW | — (status `DRAFT · PENDING PRODUCT DESIGN REVIEW`) | `tests/hierarchy-expandable-table.cjs`, [specification](../components/SHARED_COMPONENTS.md#hierarchy--expandable-table--v10-draft-2026-12-24) | Master Table / Table Features (F-ID to confirm at release) | Opt-in engine options, no change for existing tables. Not published; waits for Product Design acceptance |

## Release notes template

```markdown
### <Version> — <Release Date>

Handoff commit: <sha> · Live verified: <date, check>

- New Components: <ID — name>
- Improvements: <ID — change>
- Bug Fixes: <ID — fix>
- Breaking Changes: <none | change and migration>
```

## Release history

Released before this policy, each published right after implementation (no version):

| Date | Handoff commit | Content |
| --- | --- | --- |
| 2026-12-22 | `e094670` | New: H-01…H-03 Numeric Components (STD-NUM-001). Improvement: F-04 Number Input gains Gold Weight, Gold Purity, Custom Number (F-04.08–10). Bug fix: Editable Lines number cell input disappeared on typing |
| 2026-12-22 | `15bbc28` | New: G-01…G-03 Keyboard Shortcuts. Improvement: D-01 Button, A-10 Business Action Group, "Phím tắt" view |
| 2026-12-21 | `5c02b10` | New: Form Fields Guideline, 57 cards F-01…F-12 |
