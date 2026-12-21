# Form Fields audit and migration — 2026-12-21

Scope: every running screen. Native values and events are kept, so fields, data, API,
validation, permissions and workflow are unchanged. Checked in Chrome at 1440, 1024 and 768px.

| Module | Screens reviewed | Result |
| --- | --- | --- |
| Master Table (Bag, Cân Bag, Từ chối In, Đổi trả, demo) | Filter, column filter, sort, group, rules, columns, record dialog | Migrated |
| Trang chủ | Period, date range, Production Scope | Migrated |
| Layout nhà máy | Scope, canvas tools, resource panel | Migrated |
| Layout nhà máy 2 | Toolbar, advanced filter, dispatch, builder, Object Library | Migrated: 64 selects, 24 numbers, 20 text boxes, 21 checkboxes |
| Master Record Demo | Create, Edit, dialogs, 3 record types | Migrated |
| Form Fields Demo | All | Already correct |
| Solder requests, machine status, stone book, temporary transfer, configuration, MC weighing, reports | Placeholder pages | No field yet; nothing to check |

## Fixed while migrating

- Choosing an option in "Bộ lọc nâng cao" closed the panel.
- "Ngày tạo" in the Bag filter was still a page control.
- Hidden value holders could make a record page scroll sideways at 768px.

## Kept as is — needs Product Design confirmation

- Missing shared types: range slider (Factory Monitor 2), coloured tag option list (table
  filter), search box with a result list (both factory layouts). Page versions stay for now.
- App Launcher search, table toolbar search, pagination size, row selection and export radios
  belong to other shared components.
- Editable lines keep the 13px table density. The rename box on the builder canvas follows zoom.
- Builder and Object Library panels are 224px wide and keep their small captions.

## Checks

- Build passes. `form-fields-migration.cjs`: 27/27 (9 screens at 3 widths).
- Regression, 40 suites: same failures as before the migration, none new. These already
  failed: bag-nested-tabs, bag-primary-action-update20, bag-toolbar, bag-weighing, bags-page,
  factory-monitor, grid-acceptance, grid-edge-cases, launcher-component, module-shell,
  module-business-regression, shared-app-launcher-update24,
  shared-column-management-update27, shared-pagination-update23, shared-search-update21,
  shared-table-export-update16. The two grid suites and module-shell hit their time limit.
- Factory Monitor 2: builder 14/14, workstation 3.1 6/6, 3.2 8/8, machine 6/6, layout
  restoration 5/5. `factory-monitor-2` and `factory-workstation-functional` fail at the same
  step before and after.
- Some tests now read the shared control instead of the native one; behaviour checks are kept.
- Not checked: Safari, Firefox and real tablets.
