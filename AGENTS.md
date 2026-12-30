# SEVAGO — Agent Entry Point

Frontend ERP/MES prototype. User instructions and explicit exceptions take precedence.
Start here; use [Documentation Index](docs/README.md) to find existing specifications.
Do not request a document again without checking the index and repository paths.

## Read only what the task requires

- **PAGE_ONLY:** [Page Redesign Standard](docs/standards/PAGE_REDESIGN_STANDARD.md)
  and the relevant specification under [modules](docs/modules/). Follow linked shared
  references only for the fields/components affected or an unresolved dependency.
- **MODULE_ONLY:** relevant module/page documents under [modules](docs/modules/) and
  [module architecture](docs/modules/MODULE_ARCHITECTURE.md); use the page standard
  when creating/redesigning a page.
- **GLOBAL_SHARED:** affected [component specification](docs/components/SHARED_COMPONENTS.md),
  the affected rows of the [Component Adoption Matrix](docs/components/COMPONENT_ADOPTION_MATRIX.md)
  and relevant sections of [Master Table Checklist](docs/master-table/MASTER_TABLE_CHECKLIST.md).
  Read [Master Layout](docs/standards/MASTER_LAYOUT.md) or
  [UI Specifications](docs/standards/UI_SPECIFICATIONS.md) only when the change touches them.
- **DOCUMENTATION_ONLY:** inspect the affected documents and their incoming/outgoing
  references. Preserve source, generated application files and runtime behavior.
- For implementation/scope/lifecycle/compatibility details, consult the applicable
  section of the [Development Contract](docs/standards/DEVELOPMENT_CONTRACT.md).
  Reports, changelog and backups are historical evidence; do not load them by default.

## Master Component Governance (mandatory)

The Component Module is the Single Source of Truth for SEVAGO UI/UX. Before any screen or feature, check the
Component Demo and Guidelines; reuse real Shared Components; modules configure only data, permissions and business
logic. A missing component is proposed in the Component Module, never built in a module; an approved component is
not changed for one business case. Status: **Draft → In Review → Approved → Ready for Development**; Draft / In Review
are not standards for wide rollout. Rules, status mapping and compliance checklist:
[Component Governance](docs/standards/COMPONENT_GOVERNANCE.md).

## Redesign references

Every redesign reuses three foundations. **One Field Type — One Shared Component.
Configure, Don't Rebuild.**

- **Master Table Demo**: data tables and cells.
- **Master Record Demo**: Create, Edit and Detail layout.
- **Form Fields Demo** (`#/apps/component/form-fields-demo`): the official source for input
  controls. Check it and follow the
  [Form Fields Guideline](docs/standards/FORM_FIELDS_GUIDELINE.md) before designing or
  coding any field, filter or picker. Use `SEVAGO_FORM_FIELDS`; no page-specific controls
  or CSS overrides. Add a missing type to the shared engine and demo first.
- **Numeric Standard** ([STD-NUM-001](docs/standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md),
  live page `#/apps/component/numeric-demo`): semantic type, unit, precision, strict input,
  decimal-safe arithmetic and export for every numeric field. Never guess a unit, scale or
  rounding rule; unverified business fields keep their current format.

- **Master Dialog & Drawer** (Draft, [spec](docs/components/MASTER_DIALOG_DRAWER.md), live page
  `#/apps/component/dialog-drawer-demo`): dialogs and drawers use `SEVAGO_MASTER_DIALOG` on the shared Modal Portal;
  no page-specific modal.

This does not authorize migrating existing modules or changing API, permission or business rules.

## Mandatory safeguards

- Inspect Git status and create a safe checkpoint/backup before edits. Preserve all
  pre-existing modified/untracked files. No destructive reset/clean or automatic commit.
- Reuse the existing shared shell/page/table APIs. No copied engine/components,
  new framework, production-data mutation or invented business actions.
- Respect requested scope; report concrete impact before deep shared changes.
- Preserve read-only data, fixed 36px rows, adaptive widths, full-value copy,
  independent page state and mounted instances. Detailed rules live in the linked
  source specifications rather than being duplicated here.
- Edit source only when authorized; never hand-edit generated HTML. For code changes,
  run `python3 build.py` and relevant tests per the Master Layout verification section.
  Keep `backups/figma-v1/`: it is a required build input.
- Tests accept `SEVAGO_TEST_URL`; use a free port and the documented local Playwright
  runtime. Report actual fresh results and limitations; never present old reports as new.
- No publish/deploy/messages beyond authorization. Pushing `main` publishes GitHub Pages.

## Shared Component Lifecycle (mandatory)

Every new or upgraded Shared Component follows the 7 steps of
[Page Redesign Standard §8](docs/standards/PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization):
Identify & UX Analysis → Design Standardization → Shared Implementation → Playground Testing →
Synchronization & Migration → Regression Testing → Weekly Handoff Update.

- Classify each change as **FIX**, **ENHANCEMENT**, **MIGRATION** or **NEW** (CHANGELOG, Pending Handoff
  Changelog, Adoption Matrix).
- **Definition of Done, every AI coding agent (Codex, Claude, others):** a change to a Shared Component already in use is
  finished only after all four, in the same task: **Impact Analysis** (search the whole source and the runtime module registry,
  not a known list: consumers, wrappers, opt-outs, hardcoded or duplicate copies) → **Global Synchronization** (from the
  shared source; never copy the component into a module) → **Regression Testing** on the real module pages, not only the
  Component Demo → **Documentation Update** (Adoption Matrix per page, CHANGELOG, specification, Pending Handoff Changelog).
- Page code moves to a new component or pattern one page at a time, preserving business rules, API, data, layout, navigation,
  permissions and valid own configuration (e.g. Embedded Table). A business conflict or a NEW component waiting for
  acceptance stays **Pending Review** and is reported. Publishing the Handoff always waits for Product Design.
- Keep the [Component Adoption Matrix](docs/components/COMPONENT_ADOPTION_MATRIX.md) current. Never record
  Applied or Verified without the real implementation and a fresh passing test.
- No rebuild of completed modules, Master Layout or business-rule change, duplicate component or bulk migration
  without a per-context check.

## Component Handoff — Weekly Release

Policy since 2026-12-22; it replaces the earlier rule to publish the Handoff right after
each change. Details: [Weekly Release](docs/handoff/WEEKLY_RELEASE.md).

- A new or changed Component or Guideline (Master Layout, Shared Components, UI
  Specifications, Table Features, Interaction) updates source, Component Demo,
  documentation and `CHANGELOG.md` in the project at once.
- Test and accept it, then add it to the Ready for Release list in
  [Weekly Release](docs/handoff/WEEKLY_RELEASE.md). Prepare the Handoff sync tools and tests.
- **Do not publish or update [SEVAGO Component Handoff](https://longproduct.github.io/sevago-component-handoff/)
  (`LongProduct/sevago-component-handoff`) on your own.** Publish only when the Product
  Design Lead asks for a release (about once a week). A task that asks to "update the
  Handoff" without a release request only prepares the Ready for Release entry.
- Each release lists Version, Release Date, New Components, Improvements, Bug Fixes and
  Breaking Changes (if any).
- The Handoff publishes Module Component only: it embeds `build/component-handoff-app.html` (same shared
  sources, no business modules / Sidebar / unrelated data). The SEVA BOM website keeps the whole project.
- When publishing: preserve all Component/Feature IDs and anchors, no duplicates, change
  only the affected sections with the handoff tools (never hand-edit generated HTML),
  test first, verify the live page, and do not publish unrelated project changes.
