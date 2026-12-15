# UPDATE38 — Manufacturing Execution Home Dashboard

Implemented `#/apps/manufacturing-execution/home`, H1 Tổng quan sản xuất,first menu
Trang chủ. Manufacturing App Launcher always opens Home. Existing Page URLs and
other module routes remain. Dashboard mounts only on first Home access and retains
its state/DOM on module/page roundtrips.

## Delivered

Shared Dashboard Container/Filter/KPI/Chart/Progress/Action/States with a separate
Manufacturing read model/controller. Production Scope reuses Site→Xưởng→Line→WC;
Today/Yesterday/This Week/This Month/custom inclusive dates use the existing shared
Calendar and Asia/Ho_Chi_Minh. Manual refresh/last update and Loading/Refreshing/
Empty/Error+Retry/Permission supported. No automatic refresh,Shortcut/Showcase,
Factory-layout clone or new chart library.

6 KPIs,Plan/Actual surface,Action Required,Execution Status and Workshop Progress
use the same60 immutable demo Bag records. Counts use bag units,without summing
mixed piece/pair quantities. Current-state metrics ignore period;plans use plannedEnd
within the period. Contextual navigation shares the exact authorized predicate with
Bag source. A dismissible banner exposes context; prior Search/Advanced Filter state
restores on dismissal; columns/pins/order/Views/sort/row grouping remain intact.

## Data limitations

- Actual completion timestamp is absent in current Bag schema. Completed-in-period,
  actual bars and completion ratios show—. The KPI is disabled with an explanation.
  Planned dates,actual quantities or status alone are never substituted. The read
  model supports a future explicitly configured verified completion field.
- Current mock plan dates are November2026: default Today can correctly show0 plans.
  Available schedule range is noted;select November to inspect plan distribution.
- Pending material-request source is missing;no fake count/navigation. Material
  shortage Action uses the existing primary Bag status.
- Factory resource mock hierarchies differ from Bag scope;Workforce/Machine widget
  is hidden. Production role provider and SLA rules remain unverified. Existing
  prototype Site authorization is reused.
- Explicit demo overdue rule: planned completion business day before Today,excluding
  completed,pending-cancellation and cancelled primary statuses. Verify before Production.

## Changed source / build files

- New `src/shared-dashboard.js`, `src/shared-dashboard.css`.
- New `src/modules/production-overview-data.js`, `production-overview-page.js`.
- Integration: `src/modules/manufacturing-execution.js`, `bags-page.js`, `bags-scope.js`,
  `src/shell.js`, `src/shared-icon-registry.json`, `build.py`. Scope adds lifetime-safe
  destroy() while retaining existing Draft/Apply/Cancel behavior.
- Original Figma SVGs: `assets/icons/seva-line/home-01.svg`,
  `assets/icons/seva-solid/home-01.svg`; Seva General/home-01 nodes28723:42336 and
  28723:56244 in filekVKzO1iNWcx05ilnUSRKJU. Other icon records unchanged.
- Root `index.html` / `SEVAGO_Advanced_Data_Table.html` rebuilt.
- Shared/UI/Master Layout/Icon specs,Module Architecture/index,Page Specification,
  Feature Checklist,CHANGELOG and provenance updated.
- Handoff catalog/template/full-build support,focused sync/measurement tools,
  `dashboard_demo.js` and generated local Handoff updated.
- Tests: `tests/production-overview-update38.cjs`, `tests/dashboard-handoff-update38.cjs`.

## Fresh verification

38/38 cases PASS:9 Dashboard source,11 shared icon/before-after layout,6 resize
regressions,6 local Handoff,6 publish-artifact Handoff. Build/JS/Python syntax and
Git whitespace checks PASS. Chrome at1728/1440/1024/768/390px with Sidebar220/56px:
Header56,title16,content16,gap12,radius8 and no overflow verified computed.

Checks include scope Draft/Cancel/all4levels,denied Site,period/custom validation/
calendar,unavailable actuals,completion-capable explicit fixture,nonzero PAUSE/PENDING
drill-down,exact Bag ID equality,Search/Filter restore,column-width/DOM retention,
all UI states,Launcher landing,module return,unchanged raw data and no uncaught
JavaScript errors. Desktop/mobile screenshots inspected.

200 pre-existing source/assets compared byte-for-byte with checkpoint and preserved
except explicitly edited integration files. Master Table JS/CSS,Number/Date engines,
original Bag records,Factory/Brand assets and all existing icons unchanged. Root
generated outputs match. Payload increase47,367 bytes /13,113 bytes gzip;no new
dependency or polling. No full performance/heap/FPS audit claimed.

## Component Handoff

Added E-01…E-07 and DASH-01/02.158 local/156 published existing IDs,metadata and
anchors retained. Existing application bytes preserved except scoped Dashboard/
dependencies/Home icon/Scope lifetime additions. Seven sections freshly measured.
Handoff values are explicit synthetic UI fixtures,not Production metrics. Delivery
uses the focused generator;full-build sources support these same sections.

[Evidence](../handoff/validation-artifacts/dashboard-update38/) includes fresh results,
screenshots,computed measurements and source/Handoff preservation checks.

Published dedicated Handoff commit `f50fa7408c23fe883803a6080988fe7ee68314d8`; Pages reports built.
Live HTTPS350001-byte prefix and embedded hash match the tested artifact.
Full interaction tests ran on the offline artifact;no full live suite claimed.
