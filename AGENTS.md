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
- **GLOBAL_SHARED:** affected [component specification](docs/components/SHARED_COMPONENTS.md)
  and relevant sections of [Master Table Checklist](docs/master-table/MASTER_TABLE_CHECKLIST.md).
  Read [Master Layout](docs/standards/MASTER_LAYOUT.md) or
  [UI Specifications](docs/standards/UI_SPECIFICATIONS.md) only when the change touches them.
- **DOCUMENTATION_ONLY:** inspect the affected documents and their incoming/outgoing
  references. Preserve source, generated application files and runtime behavior.
- For implementation/scope/lifecycle/compatibility details, consult the applicable
  section of the [Development Contract](docs/standards/DEVELOPMENT_CONTRACT.md).
  Reports, changelog and backups are historical evidence; do not load them by default.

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

## Component Handoff synchronization

For every UPDATE or HOTFIX affecting Master Layout, Shared Components, UI
Specifications, Table Features or Interaction, synchronize the affected sections of
[SEVAGO Component Handoff](https://longproduct.github.io/sevago-component-handoff/).
Update UI Specification and the relevant interactive Component Demo/Variants;
update the Feature Checklist when functionality changes. Preserve all existing
Component/Feature IDs and anchor links; do not create duplicates. Change only the
affected sections, using the handoff sources/build tools rather than hand-editing
generated HTML. Verify the UI and interactions before publishing. After successful
tests, synchronize the dedicated `LongProduct/sevago-component-handoff` GitHub Pages
repository when access is available; do not publish unrelated project changes.
