# Production Overview — UPDATE38

Module: Manufacturing Execution. Route: `#/apps/manufacturing-execution/home`.
Menu: Trang chủ,first item. H1: Tổng quan sản xuất. App Launcher always opens Home
for this module; direct/legacy page URLs and other module landing behavior remain.

## Audit / availability

| Requirement | Status / source |
|---|---|
| Master shell/Page Header/Sidebar/Icons/Scope/Date/Number | EXISTING,reused |
| Home + Dashboard UI | NEW,lazy cached module page |
| Current Bag status,execution,scope,plannedEnd | EXISTING,60 synthetic Bag IDs from SEVAGO_BAG_DATA |
| Plan count by period | EXISTING,distinct Bags by plannedEnd date,not mixed quantity units |
| Actual completion timestamp | MISSING; never inferred from plannedEnd,actualQuantity or status alone |
| Completed-in-period / actual bars / ratio | PARTIAL; UI/read model supported,source unavailable→null/— |
| Workforce/Machine/Workcenter live totals | UNVERIFIED across independent Factory/Bag mock hierarchies; widget hidden |
| Pending material requests | MISSING; existing solder page is placeholder; no fake request count/navigation |
| Production role provider/API | UNVERIFIED; current prototype Site authorization reused,not claimed Production RBAC |

## Ownership / predicates

Shared UI: SEVAGO_DASHBOARD with CSS scoped to Dashboard. Module data/calculations:
production-overview-data.js. Module loading/lifecycle: production-overview-page.js.
Read model receives copies from the existing Bag repository and never mutates source.

Current-state cards: primary status Chờ sản xuất / Đang sản xuất; execution Chờ điều
phối / PAUSE / PENDING. Execution distribution remains a distinct field from primary
status,using current source values. Missing materials uses primary Thiếu nguyên liệu.
Demo overdue definition is explicit: planned completion calendar date before the
snapshot's business Today; exclude Hoàn thành sản xuất,Chờ hủy,Đã hủy. This is a demo
rule to verify with business owners before Production,not a newly asserted SLA.

Scope applies before aggregates and matches detail source exactly. Current counts
ignore period. Plans count Bags whose plannedEnd business date is in the inclusive
period; dates use Asia/Ho_Chi_Minh. Actuals require an explicitly configured verified
completion field (none in current schema); ratio only when actual exists and planned
count>0. DateTime/source raw values remain unchanged. Default Today can have0 plans
because the existing mock schedules are November2026; selecting that period shows
the actual mock plan distribution. No synthetic current-day completions are added.

## Drill-down / state

KPI,Action,Execution,Plan-bin and Workshop pass module-owned context to Bags.
The same matcher gates Dashboard counts and Bag source. A dismissible banner makes
context visible. Incoming contexts clear conflicting Search/Advanced Filters while
backing them up once; dismiss restores prior search mode/values/field and filters.
Columns,pins,widths,Saved Views,sort and Row Grouping are preserved. Contexts are
in-session; no new route syntax/backend API is introduced. Unknown actual KPI is
disabled with a reason. No direct Dashboard business-data edits.

## UI / lifecycle

Shared shell unchanged; Sidebar220/56. Dashboard only: Header Hug48,padding8px0,H1 16;
content0/8/8,grid12,gap12,card padding16/radius8 (UPDATE38.2). Existing Data Layout stays unchanged.
UPDATE38.2 opts into Shared Dashboard `variant:'control-center'` on this page only.
Scope,period,manual refresh,last update live inside the existing Page Header.
Row1: total scoped Bags,running,waiting,completed-in-period; dispatch secondary link.
Row2: compact overdue,material shortage,Pause,Pending cards (same predicates).
Row3: Plan/Actual7 columns + distinct execution Donut5 columns.
Row4: full-width Workshop summary table and progress bars; same drill context.
Numbers32px/600,widget titles16px/600,body14px,secondary12px. Normal KPI values
neutral; alerts/statuses use their existing semantic mapping. No status merging.
Zero and missing remain distinct; all-zero period renders compact Icon/Title/
Description/Change Time state instead of an empty chart frame. Source/technical
notes move into accessible shared floating Information tooltips. Custom time opens
as a draft; only valid Apply updates the existing time state. Header defaults56px,
wraps controls at narrow content widths/custom range; no global Header override.
No Quick Access/Shortcut,Factory layout clone,chart dependency or Component Showcase.
Native responsive Grid; content scrolls,Sidebar state respected. Charts expose full
values through tooltip/accessible labels and button callbacks.

Only first Home access creates the controller; module/page transitions retain model,
scope,time,DOM and scroll. Deactivate closes Scope/Calendar. Manual refresh only;
loading/race tokens,Empty,Error+Retry,Permission and Refreshing supported. Destroy
removes owned listeners/timers. Site selection excludes restricted sites and shared
authorization gates records.

Shared Page Header height/padding is governed by the global2026-12-15 hotfix: Hug/default48px,padding8px0; existing narrow/custom-range wrapping remains.
