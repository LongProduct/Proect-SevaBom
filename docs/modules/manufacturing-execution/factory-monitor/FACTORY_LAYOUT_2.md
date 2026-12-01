# Layout nhà máy 2 — Full mock MES demo

Manufacturing Execution / `factory-layout-2` / PAGE_ONLY.
Route: `#/apps/manufacturing-execution/factory-layout-2`.

This page is the existing isolated React/TypeScript iframe application under
`src/modules/factory-monitor-2/`. It retains the digitised G, L1 and L2 floor plans,
Object Library, Monitor, Dispatch, Builder and motion. It does not use Production
APIs. The older `factory-layout` page and shared shell/table sources are independent.
See the [page standard](../../../standards/PAGE_REDESIGN_STANDARD.md) for host scope.

## Data and ownership

`mockFactoryData.ts` generates the original demo and calls `actualMasterData.ts` to
append deterministic synthetic master/runtime data for the digitised plans.
Original LINE 1–2 identifiers/runtime remain; their drawn operator positions are
supplemented. LINE 7 is not created. Unlabelled ground-floor production clusters
belong directly to Units, rather than inventing Lines.

Every production bench/equipment anchor maps to a WC, and every operator position
has a Seat. Architecture and auxiliary objects expose geometry/details without
production actions. Equipment interpretation and grouping from drawings remain demo
assumptions. Worker names, grades, initials avatars, assignments, Machines, MOs,
parent/child Bags, quantities, elapsed times and statuses are synthetic.

Counts from the fresh baseline data audit (including original entities on these floors):

| Floor | Units | Lines | WCs | Seats | Workers | Machines | Parent Bags | Child Bags |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| G | 2 | 0 | 40 | 330 | 256 | 278 | 716 | 363 |
| L1 | 2 | 6 | 57 | 397 | 342 | 158 | 1,158 | 708 |
| L2 | 2 | 7 | 38 | 401 | 338 | 181 | 764 | 383 |

Worker floor ownership uses assigned WC, including spare workers. Machine floor
ownership uses eligible WCs; these seed Machines have one floor. KPI/Bag counts
are derived from the current scoped runtime, rather than these documentation totals.

## Interaction and dispatch

Line/WC headers expose aggregate detail; Seats expose resources and held Bags.
Clicking a resource glyph opens the resource tab. Empty Seats expose assignment
controls. Physical objects, including library additions, expose object details.
Double-clicking a parent Bag opens its details and child count. Search spans floors
within the selected Site and focuses the saved layout coordinates.

Seat actions and Dispatch-panel actions share `dispatchRules.ts` and the same
App state. Click-to-assign and drag/drop both use Preview → Confirm and recheck
eligibility when executing. Supported actions: Worker/Machine assign, remove and
move; one/multiple queue Bags; parent Bag transfers with child custody preserved.
Successful actions update source Seats, reverse resource assignments, computed
holding counts, queue, Canvas, KPI, panels and activity feed.

Demo guards: same Site/Unit resource assignment, active Seat/WC mapping, matching
operation/mode for queued Bags, machine readiness and unique custody. Manual
Workers cannot leave with IN/SETUP/ON/PAUSE/PENDING/OFF custody. Machine removal or
replacement requires all Bags OUT. Transfers reject ON/SETUP Bags; receiving
resources must satisfy the target mode. Cross-operation transfers explicitly warn
that routing is unverified. These rules require BA validation before Production use.

Simulation starts paused. Demo Settings can enable guarded transfers/status updates
and elapsed ticks; it does not fabricate/remove Bags or silently replace resources.
Motion remains separately controllable. Simulation pauses while Builder or a
confirmation dialog is open.

## Builder and persistence

`existingLayouts.ts` supplies the shared Layout Registry projection for Monitor,
Dispatch and Builder. Edit opens the current floor directly. Properties and Business
use the same scoped Unit/Line/WC/Seat mapping form. It excludes entity mappings
already placed in the same layout and rejects cross-floor references on save.

A newly added physical object can stage a separate mock WC with 1–24 Seats under
an existing same-floor Unit/optional Line. Definitions become master data on Save;
Cancel/Undo before Save does not append live entities. Resources are assigned via
Dispatch. Duplication copies physical geometry without copying business identity.
Save As preserves the original. Unsaved edits prompt before exiting/changing scope.
Pointer move/resize/rotate share one undo transaction per gesture.

Storage is page-owned browser localStorage:

- `sevago_layout_builder_v1`: documents, geometry, mapping, draft definitions/history.
- `sevago_factory2_active_layouts_v1`: selected saved layout per floor.
- `sevago_factory2_master_ext_v1`: appended mock WC/Seat master definitions.
- `sevago_factory2_runtime_v1`: assignment/custody/queue/activity deltas and Bag clocks.

Runtime saves are debounced, flush on page exit, and report storage errors. Reload
restores layout, master definitions and assignments. Confirmed Reset Demo Data
restores generated runtime and queue; it preserves saved Layouts and their master
extensions so references remain valid. Cancel leaves the data intact. Reset suppresses
the outgoing page's save handler to prevent writing the old assignments back.
Browser storage is local to the origin and subject to its storage capacity; this is
not a backend or multi-user persistence system.

## Build and verification

Run from repository root:

```bash
npm --prefix src/modules/factory-monitor-2 run lint
python3 scripts/build_factory_monitor_2.py
python3 build.py
src/modules/factory-monitor-2/node_modules/.bin/tsx tests/factory-monitor-2-data.ts
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor-2.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor-2-builder.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor.cjs
```

Serve the repo on a free local port. The tests use the documented local Playwright
runtime and disposable browser profiles. Result JSONs carry their actual run timestamps;
older unrelated reports are not fresh evidence. Build warnings about the existing
Vite configuration and bundle size are non-fatal.

## Fresh validation — 2026-12-01

PASS: TypeScript (`npm ... run lint`), isolated React/bundle build, and root
`python3 build.py`. Six data-audit groups pass, including mapping/ID/custody
coverage, unchanged source geometry, invalid-assignment guards, draft master
creation and geometry-only duplicates.

Six browser integration groups pass: three-floor counts, cross-floor search,
1366/1440/1600/1920 layouts, sidebar/mounted-page isolation; Worker assign/move/remove;
one/multiple queue Bags, custody rejection, Bag transfer/detail and reload; Machine
assign/move/remove; resource glyph, child Bag detail, simulation conservation and
clock persistence; physical detail and Reset cancel/confirm. Drag/drop paths use
browser DataTransfer events. No JavaScript errors were recorded.

Three Builder groups pass: existing-object position/size/rotation edits through
Properties with undo/redo and Save → Reload → Monitor; library drop and staged
independent WC/Seat creation with persistence; Save As, Cancel, mapping options and
reference-image load. These tests do not exhaustively exercise every pointer gesture
or every physical-object click; data coverage is audited separately.

The original `tests/factory-monitor.cjs` also passes all four regression groups.
Shared shell, launcher, Master Table, original factory page sources and all
pre-existing dirty files outside this page were preserved against the starting
checkpoint. No dependency was added; no commit, push or deployment was performed.
Checkpoint: `/tmp/sevago-session-continue-20261201-171828`.
