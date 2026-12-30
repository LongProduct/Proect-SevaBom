# SEVAGO — Master Component Governance

Status: **Approved** — Product Design Lead directive, 2026-12-30. Applies to every person and every AI coding agent
(Codex, Claude, others) working on SEVAGO ERP/MES screens.

The **Component Module** (`#/apps/component/*`) is the **Single Source of Truth** for the user interface and user
experience of SEVAGO. Modules configure it; they do not redefine it.

This document is the governance entry point. It does not repeat the detailed rules; it points to the approved sources
below. The [Shared Component Lifecycle](PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization)
remains the process for changing a component.

## 1. Mandatory rules

1. **Check before building.** Before implementing any screen or feature, check the existing Component Demo pages
   (§3) and Guidelines (§4) for the fields, tables, records, dialogs and patterns involved.
2. **Reuse real Shared Components.** Use the shared engines (`SEVAGO_*`). Never build a module-specific component
   or a copy when a shared standard exists.
3. **Follow the approved standards** (§4): Layout & Dimensions, Design Tokens, Typography & Spacing, Component
   Anatomy, Interaction & Behavior, Responsive, Loading / Empty / Error States, Keyboard Shortcuts, Data Formatting.
4. **Modules customize configuration only:** data, permissions and their specific business logic.
5. **Missing component or UI pattern:**
   1. check whether an existing component can be extended (additive, opt-in);
   2. propose the addition **in the Component Module** (shared engine + Component Demo), not in the module;
   3. have it reviewed and confirmed (§2) before it becomes a standard;
   4. never create a module-specific standard.
6. **Do not change an approved Shared Component** to satisfy a single business case. Use configuration; if that is
   not enough, raise a proposal (rule 5).
7. **Always state the status** of a component, pattern or guideline (§2).
8. **Experimental components are not standards.** Draft and In Review components may be used only in the Component
   Module playground, or on a page explicitly approved by Product Design. They are not rolled out widely.
9. **Guideline, Handoff and wide rollout** are updated only on request and confirmation of the Product Design Lead
   ([Weekly Release](../handoff/WEEKLY_RELEASE.md)).
10. **New module or redesign:** compare against every related component standard (checklist §5) before and after
    implementation.

## 2. Component status

Every component, pattern and guideline carries one of these four statuses (documentation, CHANGELOG, Pending Handoff
Changelog). The labels already used in the repository map to them as follows:

| Status | Meaning | Allowed use | Existing labels |
| --- | --- | --- | --- |
| **Draft** | Implemented or being implemented in the Component Module; not yet submitted | Component Demo / playground only | `Draft`, `x.y-draft` revision, `In Progress` |
| **In Review** | Submitted to Product Design; awaiting acceptance | Component Demo; a page only if Product Design asks for a trial | `Pending Product Design Review`, `Pending Review` |
| **Approved** | Accepted by the Product Design Lead; specification and Component Demo final | Pages approved one by one; waiting for the weekly Handoff | `Component accepted <date>`, `PD reviewed`, entry in *Ready for Release* |
| **Ready for Development** | Approved, documented, tested (fresh passing suite) and published in the Component Handoff | Standard for new modules and redesigns; migration page by page | `Released (Handoff <week>, <IDs>)` |

- Status moves forward only on Product Design Lead confirmation; a test pass alone does not approve a component.
- *Ready for Release* (Weekly Release list) means "approved, waiting for the next Handoff publish"; it is **not**
  Ready for Development.
- Adoption statuses of a page (Pending Review, Migration Required, Applied, Verified…) stay in the
  [Component Adoption Matrix](../components/COMPONENT_ADOPTION_MATRIX.md); they describe page adoption, not
  component approval.

## 3. Component Module — demo pages

| Area | Live page | Specification |
| --- | --- | --- |
| Master Table (data tables, cells, filters, column menu, hierarchy) | `#/apps/component/master-table-demo` | [Master Table Checklist](../master-table/MASTER_TABLE_CHECKLIST.md), [Playground](../master-table/MASTER_TABLE_PLAYGROUND.md) |
| Master Record (Create / Edit / Detail, Detail Layout patterns, Record History, Business Demos) | `#/apps/component/master-record-demo` | [Master Record Layout](../components/MASTER_RECORD_LAYOUT.md), [Record History](../components/MASTER_RECORD_HISTORY.md), [page spec](../modules/component/master-record-demo/PAGE_SPECIFICATION.md) |
| Form Fields (all input controls, pickers) | `#/apps/component/form-fields-demo` | [Form Fields Guideline](FORM_FIELDS_GUIDELINE.md) |
| Numeric (gold weight, purity, quantity, currency, percentage) | `#/apps/component/numeric-demo` | [STD-NUM-001](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md) |
| Embedded Table | `#/apps/component/embedded-table-demo` | [Shared Components › Embedded](../components/SHARED_COMPONENTS.md#embedded-data-table--embedded-mode-2026-12-23) |
| Selection (Dropdown vs Dialog, pickers) | `#/apps/component/selection-dialog-demo` | [Selection Pattern Guideline](SELECTION_PATTERN_GUIDELINE.md), [Selection Dialog](../components/SELECTION_DIALOG.md) |
| Dialog & Drawer | `#/apps/component/dialog-drawer-demo` | [Master Dialog & Drawer](../components/MASTER_DIALOG_DRAWER.md) |
| Keyboard Shortcuts | `#/apps/component/shortcuts-demo` | [Shared Components › Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22) |
| List Overview Panel | `#/apps/component/list-overview-demo` | [Shared Components](../components/SHARED_COMPONENTS.md) |
| Master Workflow | `#/apps/component/master-workflow-demo` | [Shared Components](../components/SHARED_COMPONENTS.md) |

The current status of each component is in the *Component register* of the
[Component Adoption Matrix](../components/COMPONENT_ADOPTION_MATRIX.md#component-register).

## 4. Approved standards by topic

| Topic | Source |
| --- | --- |
| Layout & Dimensions | [Master Layout](MASTER_LAYOUT.md), [UI Specifications](UI_SPECIFICATIONS.md), [Master Record Layout](../components/MASTER_RECORD_LAYOUT.md) |
| Design Tokens, Typography & Spacing | [UI Specifications](UI_SPECIFICATIONS.md), [Master Layout](MASTER_LAYOUT.md) |
| Component Anatomy | [Shared Components](../components/SHARED_COMPONENTS.md) and the component specifications in `docs/components/` |
| Interaction & Behavior | [UI Specifications](UI_SPECIFICATIONS.md), [Page Redesign Standard §6](PAGE_REDESIGN_STANDARD.md#6-inherited-interactions) |
| Responsive | [Master Layout](MASTER_LAYOUT.md), [Master Record Layout](../components/MASTER_RECORD_LAYOUT.md) |
| Loading, Empty, Error States | [Shared Components](../components/SHARED_COMPONENTS.md) (Toast / Loading / table `stateText`), [Master Record Layout](../components/MASTER_RECORD_LAYOUT.md) |
| Keyboard Shortcuts | [Shared Keyboard Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22) |
| Data Formatting | [STD-NUM-001](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md), [Form Fields Guideline](FORM_FIELDS_GUIDELINE.md) |
| Change process | [Page Redesign Standard §8](PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization), [Weekly Release](../handoff/WEEKLY_RELEASE.md) |

## 5. Compliance checklist — new module or redesign

Complete it in the page specification ([template](../templates/PAGE_REDESIGN_TEMPLATE.md)) before coding and again
before delivery:

- [ ] Component Demo pages and Guidelines checked for every field, table, record view, dialog and pattern used (§3, §4).
- [ ] Each UI element mapped to a Shared Component and its status (§2); Draft / In Review use approved by Product Design.
- [ ] Page code contains configuration only: schema, data, permissions, actions, business logic — no copied HTML/CSS,
      no page-specific control, no CSS override of a shared component.
- [ ] Missing capability recorded as a proposal for the Component Module (rule 5), not solved inside the module.
- [ ] Layout, tokens, typography, spacing, responsive, states, shortcuts and data formats match §4.
- [ ] No approved Shared Component changed for this single case (rule 6).
- [ ] Adoption Matrix row added / updated; Applied or Verified only with real implementation and a fresh passing test.
- [ ] Guideline / Handoff / wide rollout not changed without the Product Design Lead's request (rule 9).
