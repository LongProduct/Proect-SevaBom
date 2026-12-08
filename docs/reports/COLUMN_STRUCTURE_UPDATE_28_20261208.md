# HOTFIX27.1 + UPDATE28 — Column Structure and native Header

Date:2026-12-08. Scope:GLOBAL_SHARED, Column Management V2 and Master Table Header.
This delivery completes UPDATE27 with the subsequent synchronization/grouping requests.

## Result and root cause

The initial V2 panel inferred groups directly from `schema.group`, including Cell
Types classification, while the Demo's separate group band was hidden. That produced
a Tree List with no corresponding Table Header groups. The final implementation
stores one actual `config.columnStructure` in the existing Table instance. Header,
Column Management and Saved Views read it with the same `config.columns`.

Ordinary tables are Flat by default. Genuine Page defaults require explicit
`columnStructure` or `columnGroups:true`. Master Table Demo keeps its classification
metadata without turning it into groups. Its Single/Multi demo changes real view
structure without recreating the table. Bags explicitly opts into the genuine
business groups that already appeared in its former24px band; those groups are
preserved and rendered as a real two-level Header. Other current Shared Table pages
remain flat where no structure exists.

## Implemented behavior

- Real Create/Rename/Ungroup and Add/Move/Remove Column actions in V2 More menus.
  Header Context Menu opens the same editor. No nested groups and no schema CRUD.
- Group/child native drag, source feedback, floating preview,drop indicator and edge
  auto-scroll. Group membership/order/visibility/pin update the same table immediately.
  Hidden members remain in the structure and management list.
- Native semantic `thead`:Single36px; Group23px + Leaf36px =59px. Ungrouped fields and
  utility headers use rowspan2; groups use visible-child colspan. Header widths come
  from actual computed child tracks. Group typography retains12px/weight500; leaf/
  body typography,padding,borders/colors remain unchanged. Data Rows stay36px.
- Both levels stick in the same scroll surface, including column/row virtualization.
  Pin actions on a grouped field apply to its whole group; membership changes keep
  that group's pin state uniform. A fully pinned group suspends as one unit if it is
  too wide, retaining its stored flags. Legacy mixed-pin configs are preserved via
  aligned display segments with one Group ID and summed visible-child widths.
- Group collapse changes only panel presentation; group visibility derives from child
  visibility. When no grouped fields remain visible, Header returns to36px with no gap.
- Page-required groups and locked columns are protected. Canonical reconciliation packs
  fragmented legacy member order; configurations incompatible with Page locks restore
  genuine defaults/order while retaining widths/visibility/pins and all fields/data.
- Saved Views retain group IDs,names,members,order,visibility,pin and width. Old Views
  lacking structure reconcile to Page defaults. Reset restores both column and group
  defaults, preserving Search/Filter/Sort/Row Grouping/selection. Valid saved structures
  retain their order. Row Grouping remains independent in `config.groups`.
- V2 panel remains280px,Search32px,rows36px,icons16px,actions28px,gap8px,indent16px,
  More222px; no checkbox/width input on the list rows. Names use ellipsis/full Tooltip.
  Header/Footer stay fixed. Menus have no backdrop and obey outside/Escape cleanup.
- On the real390px app, the narrow table iframe is only160px wide. The same panel can
  portal into the existing application Document, retaining280px and usable labels/
  Footer without changing Sidebar or Layout. Owned pointer handling prevents early
  dismissal. Resize retains Search/form state; module navigation cleans up the portal.

The [official Lark/Feishu field-group reference](https://www.feishu.cn/hc/en-US/articles/271416222099-use-field-groups-in-base)
was consulted for grouping/member management/ungroup interactions. SEVAGO's specified
Header dimensions and per-Saved-View ownership take precedence; no demo/Table Engine
code was copied.

## Files and component reuse

Runtime:

- `src/grid.js`: same controller/state;canonical Column Structure,group operations,
  schema protection,view persistence/reset,shared pin policy and native Header rows.
- `src/shared-column-management.js` / `.css`: one shared V2 presentation,menus/forms,
  drag,owned responsive portal; no independent Table Engine or state store.
- `src/shared-data-page.js`: removes automatic external band mounting; preserves the
  explicit compatibility `mountColumnGroups` API by delegating to the same engine.
- `src/grid-host.js`: owned-transient pointer guard for the same original instance.
- `src/grid.css`: native Header23/36/59,sticky/virtual tracks and correct state overlays.
- `src/modules/bags-page.js`: one explicit `columnGroups:true` configuration flag;
  no business data,schema,permissions,routing or handlers changed.
- `src/modules/playground-page.js`: Single/Multi,4/50/56,required/pinned scenarios;
  real panel actions. Only genuinely different demo schemas intentionally replace
  their demo instance; grouping actions and same-schema scenarios do not.
- `src/shared-icon-registry.json`,local font manifest/WOFF2/README: UPDATE27's one
  `drag_indicator` addition,through existing Shared Icon.75 glyphs,94,116 bytes;
  SHA256 `d26c3633e19e63f39d77d8931f6e8e453dbba820c14fe93b8b0b8b602415c804`.
  Official source/license are retained; no runtime Google connection is needed.
- `build.py` plus generated `index.html` / `SEVAGO_Advanced_Data_Table.html`.

Documentation:Shared Components,Icon System,UI Specification,Master Layout,Master Table
Feature Checklist,Handoff builders/templates/runtime audit,both generated HTML Handoffs,
README and CHANGELOG. Generated application/Handoff HTML was rebuilt,not hand-edited.

Tests:new V2/structure/offline suites; shared public-UI gesture helper; existing width/
visibility tests migrated from removed checkbox/inline inputs to Eye/More. Grouped
fixtures opt in explicitly. Native leaf inspection uses logical column tracks across
both semantic rows; no historical business-data baseline was regenerated for this task.

## Fresh verification

Build:`python3 build.py` passed. Syntax and whitespace checks passed. Local Playwright
runtime with Chrome,zoom100%; test servers6437(current) and6438(checkpoint). Real browser
screenshots and measured geometry are included in [evidence](../handoff/validation-artifacts/column-structure-update28/).

| Suite | Result |
|---|---:|
| HOTFIX27.1 / UPDATE28 focused |21/21 PASS |
| UPDATE27 V2 interaction preservation |17/17 PASS |
|13 relevant shared regression suites |139/139 PASS |
| HTML Handoff validation |12/12 PASS |
| HTML Handoff interactions |13/13 PASS |
| Both HTML Handoffs offline |2/2 PASS |
| Total relevant checks |**204 PASS,0 FAIL** |

The139 regression checks cover Master Layout APIs,business behavior,grid UI/adapter,
adaptive widths,column selection,Master Table v1.2,Shared Icons,Column Filter,Search,
Export,Header/Toolbar and Launcher/real MES pages. The Demo Controls lifecycle retry
also passed8/8 after removing an unnecessary classification-metadata rewrite.

Focused tests include genuine groups on all current Shared Table consumers,Bag56,
hidden members,required groups,locked fields,Save/Apply/remount/legacy View/reset,
column widths/pins,21 state scenarios,56-column/1200-row virtualization,and the real
390px portal. Row/schema/data equality,one original Table Document and no business API
writes are asserted. The narrow popup was inspected in the actual app,not only a
full-width test fixture. No uncaught JavaScript errors were found in the final runs.

## Limits and historical regression evidence

No requested group operation remains a mock/stub. Multi-level Header deliberately
stops at2 levels. Saved Views use the prototype's existing local persistence/callbacks;
no new backend or permission system is introduced. Legacy mixed pins keep their stored
values and may use aligned Header projections until an explicit group pin action.

Earlier broad legacy suites contain40 baseline failures in six older suites:module
shell/manufacturing/bags/nested-tabs/Bag Toolbar/Bag Fields. They also fail on the
pre-update `0f02beb` checkpoint (old60-vs84 sample assumptions,18-vs19 menus,obsolete
selectors/geometry). Paired before/after logs are retained separately; those failures
are not presented as a clean full-suite result. Current targeted regression checks
above pass on the final component. The generic full-app UI probe's existing P1–P4
findings concern the Header role badge contrast and Tab overflow hints,outside this
scope; those shared surfaces were preserved.

No changes were made to Machine/Workstation SVGs,Navigation/Sidebar/Header/business
logic or other asset families. Checkpoints were created before UPDATE27 and again
before27.1/28. No commit,push or deployment was performed for this delivery. Dev5173
remains running against the rebuilt local source.
