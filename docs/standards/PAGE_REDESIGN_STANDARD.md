# SEVAGO — Page Redesign Standard

Applies to future ERP/MES page redesigns. Start with [AGENTS.md](../../AGENTS.md)
and this standard, then read the relevant page specification in [modules](../modules/).
Consult only affected sections of [Master Layout](MASTER_LAYOUT.md),
[Shared Components](../components/SHARED_COMPONENTS.md),
[UI Specifications](UI_SPECIFICATIONS.md) and
[Master Table Checklist](../master-table/MASTER_TABLE_CHECKLIST.md) when the task has
that dependency. Do not read every specification/report by default. Explicit user
instructions take precedence; this document does not authorize new shared features.
Every redesign and new module follows [Master Component Governance](COMPONENT_GOVERNANCE.md) and completes its
[compliance checklist](COMPONENT_GOVERNANCE.md#5-compliance-checklist--new-module-or-redesign).

## 1. Audit and scope

Before editing, inspect Git status, the active module/page registration, current
source/schema/data, affected shared APIs and relevant page documentation. Create a safe backup or
checkpoint without discarding existing work. Record which requested features are
EXISTING, PARTIAL, MISSING or CONFLICT; test behavior rather than button presence.

PAGE_ONLY permits page configuration, independent demo data, business callbacks and
approved renderer/slot configuration. MODULE_ONLY permits that module's lifecycle
and navigation. Shared adapter/core/layout changes require the corresponding
explicit scope. Report unsupported requirements before expanding scope. Never copy
an engine/component or introduce a framework/independent HTML replacement.

## 2. Reference and business verification

Use supplied Production screenshots/authorized read-only access to establish field
names/order, tabs, formats, precision, units, roles, action eligibility and export
scope. Do not alter Production data. Screenshots establish visible UI, not hidden
permissions or export rules. Mark unavailable evidence UNVERIFIED; do not invent it.

When independent demo work is authorized, continue using deterministic synthetic
records. Clearly identify demo-only actions, filenames and scope. Do not connect
Production APIs or imply demo roles/values are verified business rules. An unavailable
action must be hidden or disabled with a real explanation, never a fake success.

## 3. One shared architecture

Global Header → Module Sidebar → Main Content → Page Title → optional Primary Tabs
→ optional Secondary Tabs → shared Toolbar → shared Grid → conditional floating
Row Selection Bar → shared Footer/Pagination.

Reuse SEVAGO_SHELL, SEVAGO_SHARED_HEADER and SEVAGO_SHARED_SIDEBAR. Prefer
SEVAGO_UI.defineDataModule for configuration-driven modules; use
SEVAGO_UI.createDataPage + SEVAGO_UI.createTable for existing custom lifecycles.
Change title through page configuration only. No duplicate title inside the table,
legacy long instruction line, new summary bar or unnecessary nested wrapper.

| Element | Current contract |
| --- | --- |
| Header | 56px; preserve launcher/header behavior |
| Sidebar | 220px expanded / 56px collapsed |
| Main content | padding 0 8px 8px, no extra nested padding |
| Page Header / title | 48px, padding 8px 0, vertically centered; title 16px, #303434, shared weight/font; margin 0; Scope / actions 32px |
| Primary tabs | shared 44px, hug content, underline active state |
| Secondary tabs | only when required; 48px total, 8px padding, 32px buttons |
| Absent tabs | no reserved space |
| Toolbar | one shared row; left: filter, sort, group, fixed 320px search; right: columns, views, refresh, more |
| Data rows and leaf headers | fixed 36px |
| STT/Checkbox and Actions | STT fixed 46px; Actions 46 / 76 / 108px from `rowActions`, 46px by default |
| Data columns | minimum 72px, adaptive display widths; no shrinking to fit |
| Cells | existing padding/type sizes, one line, ellipsis, read-only |
| Footer | shared counts, pagination and Show All; range count only when selected |

Do not change design tokens, global CSS, toolbar/footer layout, shared header or
sidebar for a page task. Current MASTER_LAYOUT.md governs remaining dimensions.

### Form fields

Any page with data entry, filters or pickers follows the
[Form Fields Guideline](FORM_FIELDS_GUIDELINE.md). Before coding, map each field to a
sample ID and `type` from Form Fields Demo and record it in the page specification. Use
Master Record Demo for the Create, Edit and Detail layout. Report a missing type; add it to
the shared engine and demo before the page uses it. Never add page-specific controls or
CSS that changes a shared field.

### Selection (Draft)

Choose every multi-selection with the
[Common Selection Pattern Guideline](SELECTION_PATTERN_GUIDELINE.md) (Draft · Pending Handoff): Multi-select
Dropdown for field-level values, the shared Multi-selection Dialog for task-level object selection, opened from a
Form Field Trigger or an Embedded Table Trigger. Record the pattern per field in the page specification.

## 4. Schema, sources and actions

Maintain requested business labels/order, stable field IDs and original record IDs.
STT/Checkbox and Actions come from the engine. Configure grouped headers only when
required. Use existing cell types/renderers: never add avatars to employee codes or
convert identifier strings into numbers. Preserve leading zeroes, decimal precision,
nulls, units and full values for copying/export. Do not invent units or round values.
Numeric fields follow [STD-NUM-001](SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md): declare
`numberFormat.semanticType` only when BA has confirmed the unit and precision; otherwise keep the current format.

Keep status/authorization/Production scope in the page's source selection, independent
of advanced AND/OR filtering. Business eligibility belongs to page callbacks. Toolbar
and row-selection entry points for the same action share its guard. Cell/column
selection must not activate row bulk business actions. Export scope and permission
must be explicit; demo scope is documented separately from unverified Production scope.
Reuse existing export utilities; optional metadata must preserve existing callers.

## 5. Isolation and lifecycle

Give each table its own module/page/table identity, storage key, schema/source and
Saved View configuration. Never share mutable records with another page. Keep
mounted DOM and state on page/module switches; suspend/resume existing instances.
Maintain separate row IDs, column IDs, active cell, range, query/filter/sort/group,
pagination, scroll and popup state. Saved Views store configuration, not business
record copies or transient selection/popups. Manual refresh only.

## 6. Inherited interactions

Use the current shared implementation for adaptive width, resize/auto-fit/reset,
reorder, pin/hide, sticky/grouped headers, selection, keyboard navigation, full-value
copy, advanced filters, sorting/grouping, Saved Views, conditional formatting,
refresh, pagination and virtualization. Do not maintain page-specific engine forks.
Stored base/user widths must not be overwritten by computed adaptive growth.

Cell preview stays a floating overlay of actual cell width, smart vertical placement
and bounded internal scrolling; it must not change row height. Multi-tags use shared
adaptive overflow. Image/barcode previews use shared global modal components. Missing
capabilities are reported separately, not simulated by nonfunctional controls.

Keyboard shortcuts are Button properties of the shared manager, never page listeners:
F2 create, F4 edit, F8 save, Esc close/cancel, Ctrl/⌘+Enter add line. Add one only when the
action exists on screen. See [Shared Keyboard Shortcuts](../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22).

## 7. Acceptance and delivery

1. Run python3 build.py; never hand-edit generated index.html or
   SEVAGO_Advanced_Data_Table.html. Preserve backups/figma-v1 build inputs.
2. Run relevant page and adjacent regression suites on a free local port using
   SEVAGO_TEST_URL. Do not stop unrelated services. Test imports currently depend on
   the documented local Playwright runtime.
3. Inspect actual browser UI and Computed Style: 48px Page Header, 36px rows, header/body
   alignment, adaptive fill, overflow, responsive sidebar/window changes.
4. Verify exact schema/counts/tabs, long/null/decimal data, scope, search/filter/sort,
   checkbox versus range selection, read-only behavior, previews and action outcomes.
5. For form fields, verify validation, keyboard, long content and popup alignment as listed
   in the Form Fields Guideline.
6. Check state persistence, no data/view leakage and no JavaScript errors. Verify real
   download contents if an export is added; do not claim PASS from code alone.
7. Record PASS/FAIL/PARTIAL/MISSING/UNVERIFIED/N/A accurately. Report changed files,
   fresh checks, demo assumptions and unresolved Production business rules. Historical
   results are not fresh verification.

Update page documentation/checklist as appropriate, and the
[Component Adoption Matrix](../components/COMPONENT_ADOPTION_MATRIX.md) rows of the page. Shared specification updates
require an actual authorized shared behavior change; a Shared Component change follows §8. Do not push/publish unless
requested; main is the public GitHub Pages source. Accepted shared changes go to the
[Weekly Release](../handoff/WEEKLY_RELEASE.md) list; the Handoff is not published per change.

## 8. Shared Component lifecycle and synchronization

Mandatory from 2026-12-23 for every new Shared Component and every upgrade of one. The component work itself needs
GLOBAL_SHARED scope; a page redesign that finds a missing capability reports it and starts this workflow instead of
building a page-specific control.

### Workflow

| Step | Output |
| --- | --- |
| 1. Identify & UX Analysis | Need, affected contexts, existing component to extend (never a duplicate), UX risks |
| 2. Design Standardization | Variants, states, tokens, behaviour and the classification below, agreed with Product Design |
| 3. Shared Component Implementation | Source in the shared engine (one component per field / pattern type), additive API, spec section, `CHANGELOG.md` |
| 4. Component Playground Testing | Component Demo / playground with all states and stress data; component test suite; fresh results |
| 5. Component Synchronization & Migration | Impact Analysis and Global Synchronization (below), Adoption Matrix updated. Same task for a component already in use; after Product Designer acceptance for a NEW component or pattern |
| 6. Regression Testing | Component suite + the suites of every Applied / migrated page; record date and result per row |
| 7. Weekly Handoff Update | Entry in the Pending Handoff Changelog; the official Handoff is updated only at the weekly release |

### Update classification

Every change is classified once and the class is written in `CHANGELOG.md`, the Pending Handoff Changelog and the
Adoption Matrix:

| Class | Meaning | Typical synchronization |
| --- | --- | --- |
| FIX | Corrects a Shared Component defect | Inherited by every user; regression of affected pages |
| ENHANCEMENT | Adds capability, backwards compatible | Inherited; pages opt in by configuration only where it fits |
| MIGRATION | Replaces an old component / pattern on suitable pages | Page-by-page change, after context review |
| NEW | Adds a Shared Component | Playground first; adoption page by page |

### Component synchronization

Mandatory for every AI coding agent, including Codex and Claude, from 2026-12-26. A change to a Shared Component already in
use is not done when only the Component Demo works: Impact Analysis, Global Synchronization, Regression Testing and
Documentation Update belong to the same task. Remaining exceptions are reported by page, with the reason.

1. Review every module and page already implemented: whole-source search plus the runtime module registry, not only the
   Adoption Matrix. Look for consumers, wrappers on an old version, opt-outs, hardcoded headers and duplicate copies.
2. Classify each page: **inherits automatically** (shared source, `Migration Required: No`), **needs configuration**
   (`Config`), **needs migration** from the old component (`Yes`), or **not applicable** (reason recorded).
3. Write the impact list (pages, components, risk, tests) before editing; report deep shared impact first (AGENTS.md).
4. Synchronize only the suitable pages, one at a time, preserving business rules, data, permissions, routes and
   existing functions. Do not apply the new component where its context does not fit.
5. Run the regression of each affected page itself, not only of the demo (for the Master Table:
   `tests/column-menu-global-regression.cjs`); set the row to Applied, then Verified only with a fresh passing run.

### Scope protection

- Do not rebuild a completed module or change Master Layout or business rules as part of a sync.
- Do not duplicate a Shared Component or keep a page-specific copy.
- No bulk migration without checking each context.
- Never record Applied or Verified without the real implementation and test.

### Handoff policy

A component may be updated and synchronized in the project right after acceptance. Record it in the
[Pending Handoff Changelog](../handoff/WEEKLY_RELEASE.md#ready-for-release--pending-handoff-changelog); the official
Handoff is compiled and updated only in the weekly cycle, on the Product Design Lead's request. Never publish the
Handoff after an individual component fix.
