# SEVAGO Documentation Index

Start at [AGENTS.md](../AGENTS.md). Read by task scope, not the whole documentation
set. Source specifications govern current implementation; dated reports are evidence,
not a substitute for fresh checks. Application source/assets/tests remain in place.

## Standards

- [Master Component Governance](standards/COMPONENT_GOVERNANCE.md) (Approved 2026-12-30): Component Module = Single
  Source of Truth; 10 mandatory rules, statuses Draft / In Review / Approved / Ready for Development, demo pages and
  standards by topic, compliance checklist for new modules and redesigns.
- [Page Redesign Standard](standards/PAGE_REDESIGN_STANDARD.md): PAGE_ONLY workflow; §8 mandatory
  [Shared Component lifecycle and synchronization](standards/PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization)
  (7 steps, FIX / ENHANCEMENT / MIGRATION / NEW, weekly Handoff).
- [Master Layout](standards/MASTER_LAYOUT.md): authoritative layout geometry/verification.
- [UI Specifications](standards/UI_SPECIFICATIONS.md): detailed UI behavior.
- [Form Fields Guideline](standards/FORM_FIELDS_GUIDELINE.md): mandatory rules, inventory and
  process for every input control in a redesign.
- [Development Contract](standards/DEVELOPMENT_CONTRACT.md): preserved detailed development,
  isolation and compatibility policies formerly held in AGENTS.md. Read relevant sections.
- [Page specification template](templates/PAGE_REDESIGN_TEMPLATE.md).

## Developer handoff

- [Weekly Release](handoff/WEEKLY_RELEASE.md): Component Handoff release policy, Ready for Release list (Pending Handoff Changelog) and release history.

- [Visual Design & Functional Handoff](handoff/README.md): standalone visual specifications,
  independent interactive demos, measured evidence and known limitations.

## Shared components and Master Table

- [Shared Components](components/SHARED_COMPONENTS.md): composition/configuration APIs.
- [Component Adoption Matrix](components/COMPONENT_ADOPTION_MATRIX.md): module × page × component, revision,
  adoption status, migration need, regression evidence and business exceptions.
- [Shared Form Fields](components/SHARED_COMPONENTS.md#shared-form-fields--2026-12-21) and
  [Form Fields Demo](modules/component/form-fields-demo/PAGE_SPECIFICATION.md): form controls and overflow.
- [Shared Keyboard Shortcuts](components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22) and
  [Keyboard Shortcuts Demo](modules/component/shortcuts-demo/PAGE_SPECIFICATION.md): Button shortcuts, scopes, mapping.
- [Numeric Standard STD-NUM-001](standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md),
  [Shared Number Format v2.0](components/SHARED_COMPONENTS.md#std-num-001--numeric-components-v20-2026-12-22) and
  [Numeric Components page](modules/component/numeric-demo/PAGE_SPECIFICATION.md): gold weight, purity, quantity, currency, percentage.
- **Embedded Data Table (2026-12-23):** [Embedded Mode API](components/SHARED_COMPONENTS.md#embedded-data-table--embedded-mode-2026-12-23) ·
  [Embedded Table Demo page](modules/component/embedded-table-demo/PAGE_SPECIFICATION.md): detail tables inside Create / Edit / Detail, Master Record sections and dialogs.
- **Common Selection Pattern (2026-12-23, Draft):** [guideline — Dropdown vs Dialog, triggers](standards/SELECTION_PATTERN_GUIDELINE.md) ·
  [Selection Dialog API](components/SELECTION_DIALOG.md) · [Selection Components playground](modules/component/README.md#selection-components--2026-12-23).
- **Master Dialog & Drawer Standard (2026-12-24, Draft — Pending Product Design Review):** [specification — variants, size tokens, actions, close / dirty rules](components/MASTER_DIALOG_DRAWER.md) ·
  [Demo](modules/component/README.md#master-dialog--drawer-demo--2026-12-24).
- **Master Record Detail Layout (2026-12-28, v1.0 — Released 2026-W53.1):** [specification + Handoff guidance — patterns, anatomy, People Components, approval workflow](components/MASTER_RECORD_LAYOUT.md) ·
  [Master Record Demo › Detail Layout](modules/component/master-record-demo/PAGE_SPECIFICATION.md#detail-layout--2026-12-28).
- **Master Record History (2026-12-28, v1.0 — Released 2026-W53.1):** [specification — Trigger, Drawer, timeline, diff, table change log, API contract, permission](components/MASTER_RECORD_HISTORY.md)
- [App Launcher and icons](components/APP_LAUNCHER.md): Figma menu and icon registry.
- [Master Table Checklist](master-table/MASTER_TABLE_CHECKLIST.md): feature acceptance/status.
- [Master Table Playground](master-table/MASTER_TABLE_PLAYGROUND.md): test/demo scenarios.
- [Shared Summary Row report](reports/SHARED_SUMMARY_ROW_20261203.md): optional Summary Row audit, contract and verification.

## Modules and pages

- [Interactive Component Handoff](handoff/SEVAGO_COMPONENT_HANDOFF.html): one offline file; rebuild with
  `python3 docs/handoff/tools/component/build.py --measure`, then `node docs/handoff/tools/component/validate.cjs`.
- [Component](modules/component/README.md): Master Table Demo and Master Record Demo ownership/routes.
- [Master Record Demo](modules/component/master-record-demo/PAGE_SPECIFICATION.md): UPDATE39.1: one configured Record Engine, six Mock adapters, field variants and local CRUD.
- [Module architecture](modules/MODULE_ARCHITECTURE.md): lifecycle and historical integration.
- [Manufacturing Execution](modules/manufacturing-execution/README.md): page document index.
- [HRM Attendance](modules/attendance/README.md): module pages and status.
- [HRM Nhân sự](modules/hrm/README.md): employee profile source (Draft), contracts, offboarding, seed report.
- [Lịch công chuẩn](modules/attendance/standard-calendar/PAGE_SPECIFICATION.md): Phase 01, Master Table + Master Record, versions, lifecycle, Mock.
- [Chấm công · operational pages](modules/attendance/operations/PAGE_SPECIFICATION.md): logs, Bảng 2 engine, requests, roster, transfer, summary, period, RBAC, Mock.
- [Chấm công · Hoán đổi ngày làm bù (7.3.18)](modules/attendance/configuration/SWAP_SPECIFICATION.md): tab of Ngày lễ & Làm bù, hard/soft validation, lifecycle, engine B3 layer, Mock.
- [Chấm công · configuration pages](modules/attendance/configuration/PAGE_SPECIFICATION.md): Loại ca versions, Ca làm việc + generated ranges, Ngày Lễ / Tết, policy view, sample Chuyên cần, Mock.
- [Kế hoạch sản xuất (MES)](modules/planning/README.md): module pages, Demo Controls; [specification](modules/planning/PAGE_SPECIFICATION.md) with Epic/US/CR mapping, gaps, BA issues, Mock.
- [Hệ thống · Phân quyền](modules/system/README.md) (Draft / Pending Review): Quản lý bộ quyền, Người dùng, Chức danh, Chi tiết / Chỉnh sửa / Lịch sử, Thiết lập bộ quyền, Shared Mock Data Store, Demo Controls; [Tạo bộ quyền](modules/system/permission/role-create/PAGE_SPECIFICATION.md): Master Record Create, Permission Builder, assignees.

## Reports and retained dependencies

- [App Launcher / Component module](reports/APP_LAUNCHER_COMPONENT_REPORT.md).

- [Documentation organization report](reports/DOCUMENTATION_CLEANUP_REPORT.md).
- [Move manifest](reports/DOCUMENTATION_MOVES.json).
- [Multi-value Search](reports/MULTI_VALUE_SEARCH_REPORT.md).
- [Master Table v1.2](reports/MASTER_TABLE_V12_REPORT.md).
- [Advanced Filter UI](reports/ADVANCED_FILTER_UI_REPORT.md).
- [Conditional Formatting](reports/CONDITIONAL_FORMATTING_REPORT.md).
- [Smart Cell Preview](reports/SMART_CELL_PREVIEW_REPORT.md).
- [Bag fields](reports/BAG_FIELD_TEST_REPORT.html),
  [nested tabs](reports/BAG_NESTED_TABS_TEST_REPORT.html),
  [toolbar](reports/BAG_TOOLBAR_TEST_REPORT.html).
- Fixed generator outputs remain at Root: [TEST_REPORT](../TEST_REPORT.html),
  [MODULE_TEST_REPORT](../MODULE_TEST_REPORT.html),
  [MASTER_LAYOUT_TEST_REPORT](../MASTER_LAYOUT_TEST_REPORT.html).
- Tests consume [bag-field-mapping.json](bag-field-mapping.json) at this exact path.
  [figma-bag-header-tree.json](figma-bag-header-tree.json) stays adjacent as audit input.
- `tests/*results.json` stays beside test scripts; do not move, overwrite or treat old
  outputs as fresh. Vendor/asset READMEs remain with their owners.
- [Root README](../README.md), [Changelog](../CHANGELOG.md).

## Single source of truth

Do not copy layout/table rules into page specifications or the template. Use links to
the owning standard/component. Existing historical summaries remain preserved; known
contradictions are recorded in the organization report, not resolved by behavior changes.

Shared generic UI icons: [Seva Line / Rounded local SVG contract](components/ICON_SYSTEM.md), [phase 2 mapping audit](reports/ICON_SYSTEM_MIGRATION_AUDIT_20261203.md). New Pages/Components use `SEVAGO_ICON`; specialized visuals/brand assets stay outside generic icon migration, and existing generic consumers await phase 2 review.

Shared layout updates 2026-12-07: [Compact Toolbar 06](reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md),
[Page Header 07/08](reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md).

- [UPDATE31 Performance Audit & Optimization](../SEVAGO_PERFORMANCE_REPORT.html): fresh before/after benchmarks, profiler evidence, lifecycle and regression results.

- [Manufacturing Production Overview](modules/manufacturing-execution/production-overview/PAGE_SPECIFICATION.md): UPDATE38, read-only Dashboard and shared Dashboard UI.

- [Row Actions by status](reports/ROW_ACTIONS_STATUS_STANDARD_20261215.md): hide, disable and overflow standard with demos.
- [Shared Cell Renderer hotfix](reports/SHARED_CELL_RENDERER_HOTFIX_20261215.md): one Schema-driven renderer registry for tables, records and module panels.
- [Shared Toast hotfix](reports/SHARED_TOAST_HOTFIX_20261215.md): shared floating feedback, Master Record integration and focused Handoff publish.

- [UPDATE39.1 Record verification](reports/MASTER_RECORD_UPDATE391_20261215.md): six configurations,28 form adapters, local CRUD and source protection.

- [Shared hotfix recovery verification](reports/SHARED_HOTFIX_RESUME_20261217.md): fresh Cell Renderer and Page Header results; focused Handoff publication.

- [Form Fields Demo verification](reports/FORM_FIELDS_DEMO_20261221.md): field engine, overflow standard and Handoff group F.

- [Dropdown position hotfix](reports/DROPDOWN_POSITION_HOTFIX_20261221.md): shared picker geometry and Handoff publish.

- [Form Fields Guideline registration](reports/FORM_FIELDS_STANDARD_20261221.md): standards, catalog, Handoff cards and checks.
