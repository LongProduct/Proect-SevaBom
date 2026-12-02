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

Interaction depends on the page mode:

- **Monitor** is view-only. Only Seats, Workers, Machines and Bags are selectable.
  Walls, doors, columns, stairs, basins, cabinets, rooms, areas and benches are
  background (no pointer events, no Detail Panel); pan/zoom stay on the background.
  Line/WC headers still open their aggregate detail. Double-clicking a parent or
  child Bag opens its detail. No dispatch buttons are shown in Monitor.
- **Dispatch** shows the Seat's actions in the Dispatch panel: one menu per Worker
  and per Machine (assign, replace, move to another Seat, remove — only the actions
  valid for the execution mode) and **Giao Bag** as the primary action, plus Bag
  transfer. Physical-object detail is never opened.
- **Edit** (Builder) can select and edit every physical object; runtime is hidden.

Unified Machine Component: a machine position that owns a Seat is drawn once, by
the machine drawing itself, with an integrated status dot, operator avatar
(initials) and Bag count (hidden at 0); its short name ("Siêu âm 01") appears only
at Line/Seat zoom. No Seat card is stacked on it. A Generic Machine whose type is
known from master data (Machine group / WC operation) uses the matching component;
unknown equipment keeps the Generic fallback. Seats show avatar/initials or a plus
placeholder; codes, full names and elapsed time are in the tooltip/Detail Panel.

### Machine Library V2

`SEVAGO_Machine_Library_V2.html` (approved concept) is the visual source of truth for
all machine components. Its SVG builders and assets are ported verbatim into
`object-library/machineV2Assets.ts` (motion classes prefixed `mv2-`, keyframes in
`index.css`) and rendered by one base component, `MachineV2Object` (`MachineV2.tsx`).
The 24 components — HTJ CNC, HTJ Dây, Máy kéo dây, Máy cán vàng, Máy hàn dây, Máy tạo
hình, Máy Laser, Máy PUK, Máy đánh bóng, Máy cắt ru, Máy đúc, Máy bơm sáp, Máy Resin,
Máy siêu âm, Thiết bị xịt, Máy khuấy, Lò nung, Máy sấy, Bể nước nóng, Bồn tràn, Bồn chứa,
Amano, Lồng bom, Generic — are the Equipment group of the Object Library (with V2
categories) and the Playground; former machine drawings are aliases of the base.

Machine status is ON/OFF only (`RUNNING`/legacy `SETUP` → ON, otherwise OFF),
independent of the Worker's IN/ON/OFF/OUT Bag execution. All visible ON machines
use the approved motion at every semantic tier when Motion is enabled; OFF and
Edit pause it. Viewport culling and prefers-reduced-motion remain effective.
`MachineComponent` owns the approved `MachineV2Object` plus upright HTML overlays.
Its small operator anchor defaults to bottom-right and supports Left/Right/Top/Bottom.
A companion Seat stays in the data layer and is never drawn as a separate chair or
Machine Marker. Ownership is persisted; runtime does not infer it from distance.
Builder edits the Parent and follows the anchor through move, resize and rotation;
it hides runtime and Motion. Generic copies and Grid duplicates detach Seat and
companion ownership, preserving the original assignments.
A Generic Machine uses a typed component only when the Machine group or WC
operation identifies the type; otherwise it stays Generic (e.g. Xưởng HTJ).

### Machine V2.1 — responsive drawing, overlays and Detail summary

Every machine SVG uses its asset's measured visual bounds as viewBox with
`xMidYMid meet`: no stretching, no hidden padding, identical scale for the same type
and footprint. The click area and selection outline follow the drawn machine only;
selecting a machine does not also highlight its Workcenter frame.

Overlays are HTML in screen space (constant pixel size): far zoom shows the drawing
and ON/OFF dot; unit/line zoom adds a 20px operator avatar and Bag count (> 0),
placed outside the drawing. Seat zoom adds upright machine/operator names. Motion
runs for visible ON machines at every tier when enabled.
The avatar depends only on the operator assignment, the badge only on the Bags at
that Seat, the dot only on that machine's own status.

The Seat Detail opens on a fixed summary: thumbnail, readable machine name, machine
code, Máy ON/OFF, worker execution status, location (floor / line or area / S01),
operator (avatar, name, code — or "Chưa gán nhân viên"), total Bags (or "Chưa có Bag")
and run time. WC code, Seat code and machine code details are in the Thông tin tab.
The panel is 380 px on desktop, 340 px on tablet and a bottom sheet on mobile;
header and tabs stay fixed while the tab content scrolls.

Seat actions and Dispatch-panel actions share `dispatchRules.ts` and the same
App state. Click-to-assign and drag/drop both use Preview → Confirm and recheck
eligibility when executing. Supported actions: Worker/Machine assign, replace,
remove and move; one/multiple queue Bags; parent Bag transfers with child custody
preserved. Successful actions update source Seats, reverse resource assignments,
computed holding counts, queue, Canvas, KPI, panels and activity feed.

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

### Workstation Library V2

The 10 production-furniture components are one parametric, Illustrated 2D top-down
component (`object-library/WorkstationV2.tsx`) in the Machine Library V2 palette
(white / light grey / blue-grey). Each drawing shows the real table: top, dividers,
mats, trays, tools, shelves/slots — never an empty rectangle — at the object's true
size and aspect ratio (no stretching; tall footprints are drawn rotated). Far zoom
(site/unit overview) draws a reduced version without labels.

| Component | Library id | Capability |
| --- | --- | --- |
| Bàn thao tác 1 mặt / 2 mặt | `single-workbench` / `double-workbench` | Production Workstation (parametric Seats) |
| Bàn lắp ráp, Bàn cắt ru, Bàn lựa hàng SA/B4, Bàn QC, Bàn đóng gói | `assembly-bench`, `cutting-station`, `sorting-table`, `qc-workbench`, `packing-table` | Production Workstation |
| Bàn tổ trưởng | `supervisor-desk` | Management Workstation |
| Kệ lưu Bag, Bàn trung chuyển | `bag-storage-rack`, `transfer-table` | WIP Storage |

Machines keep the Machine Equipment capability. Rack, transfer table and supervisor
desk never get default production Seats. Storage capacity is drawn only when it is
configured and the Bag count only when it is mapped; no WIP mapping exists in the
master data today, so unverified storage/QC/sorting/packing data stays mock-only.

All seven Production Workstations now use Composite Workstation V3.1 (below).
V2 visual assets remain the source of the table drawings; Seats are independent
entities rendered through the composite base, rather than decorative SVG children.

Interaction: Monitor selects Workers, Machines and Seats only — furniture opens no
Physical Object Detail. Dispatch keeps Seat actions (assign/remove/move Worker,
give Bag). Edit edits every physical object, configures Seats, hides runtime
overlays and shows short names. Furniture has no execution status.

The floor-plan cell grids (`PhysicalBench`, L1 80 / L2 35) and all production table
elements on G/L1/L2 now use functional V2 ownership. Migration preserves every original
object position/id/mapping and every original Seat/resource/Bag record. It adds 20 empty
mock Seats where production furniture had no individual Seat (G +0, L1 +12, L2 +8);
new totals are 330 / 409 / 409. Original source-plan data is unchanged.

Furniture transforms now use the Parent–Child anchors described below. Deleting
occupied furniture or Seat geometry is blocked. Empty original master Seats removed
from a workstation remain as master records; unplaced/hidden geometry is excluded
from Canvas scope, search, dispatch and KPI.

Dispatch → Seat actions now exposes guarded IN/ON/OFF/OUT per parent Bag through
Preview → Confirm, revalidating live custody/resources on execution. Only the selected
Bag changes; sibling/child records remain intact. ON requires no other active Bag at
the Seat; OUT requires stopping ON/SETUP first (demo rules).

The Workstation V3.1 Playground uses the same registry, parameter controls and
composite base as Builder and Monitor. Supervisor responsibility and rack/transfer
compartment Bags remain separately persisted mock records via Canvas badges in
Dispatch; Monitor views them read-only. They never create production Seats, worker
execution status or production Bag custody.
See the [V2 functional audit](../../../reports/FACTORY_WORKSTATION_FUNCTIONAL_REPORT.md).

### Composite Workstation V3.1

`utils/workstationRegistry.ts` registers the seven production families once.
`object-library/WorkstationBase.tsx` draws the unchanged V2 table asset, Seat groups
A/B and independently clickable runtime slots for Builder, Monitor and Playground.
A table is the Parent; child Canvas objects retain Seat IDs and Business Mapping.
`seatAnchor` stores a Seat centre relative to the unrotated Parent. Absolute x/y are
compatibility projections used by existing floor/runtime APIs, validated on Save.

Properties exposes table name, Left/Right/Both, independent A/B counts, Flip,
horizontal/vertical, Auto/Fixed Size, length/depth, centre spacing and table gap.
Vertical A/B means left/right; horizontal A/B means bottom/top. Flip mirrors sides
without changing Seat identity. Worker/avatar/name/Bag overlays stay upright through
Parent rotation. Defaults are 2 Seats for single/other production tables and 2+2 for
Double; presets provide 4/6/8/10, with 0–20 Seats per side and unequal sides supported.
New library drops create real empty child Seats immediately, staged until Save.
They reuse an active same-floor WC, preferring HUMAN_ONLY and nearest geometry.
The Business panel exposes the resulting WC/Seat mappings for inspection.

Auto Size derives length from the largest side. Seat pitch is at least 64px for
44px upright hit areas to remain disjoint at any rotation; depth is at least 40px.
Fixed Size and pointer resize clamp to the minimum required length. Pointer resize
switches to Fixed and reflows anchors. Counts/spacing/gap/size edits reflow children;
name-only edits preserve migrated/manual positions and dimensions, while Flip and
orientation transform their existing relative positions without reflow.

Edit click selects the whole cluster, with selection bounds around the rotated
table and children. Double-click a Seat or use Edit Seat to edit that child; runtime
is hidden and short codes remain. Move/resize/rotate and duplicate/paste operate on
the group in undoable transactions. Child-only duplication/deletion is refused;
use Seat Count to change membership. Locked children protect their group from
removal. Reducing membership rejects Workers, Machines, Bags or active execution.
Increasing counts creates only empty new entities. Left/Right/Both reuse all existing
identities when the total is unchanged. Duplicate creates fresh Parent/Seat IDs,
retains WC and relative anchors, and carries no Worker/Machine/Bag assignments.

Migration covers G/L1/L2 only and skips historical backup documents. Before writing
V3.1 it stores each V2 document plus master/runtime/active-layout storage snapshots in
`sevago_factory2_composite_backups_v31`. A backup failure stops migration and shows a
page error. The migration preserves original geometry, IDs, mappings and runtime,
adds no new Seat entities, and is idempotent. Explicit V2 ownership is trusted; any
otherwise unowned Seat requires an unambiguous same-WC nearby table. Unresolved
Seats stay at their original positions and are listed/selectable in Builder.
Fresh baseline: G 42 Parents/81 children, L1 83/381, L2 57/364. G Seats
`seat-af-262` and `seat-af-263` have no qualifying Parent and remain independent.
Machine-bound/companion Seats keep the Machine V2.1 renderer and interaction path.

The interactive Playground supports all seven families, real parameter/anchor
updates, rotation, modes, Worker/Bag/status previews and native drag with configuration
into Builder. Preview runtime is isolated mock data and does not mutate live assignments.
Full migration evidence, fresh tests and limits are in the
[V3.1 report](../../../reports/FACTORY_WORKSTATION_V31_REPORT.md).

### Composite Workstation V3.2 — equipment and special slots

The V3.1 Seat engine remains in use for all seven production families. Assembly,
Cutting, Sorting SA/B4, QC and Packing now also draw one equipment zone per actual
Seat anchor. `WorkstationBase` supplies these to the existing V2 procedural drawing:
assembly fixture/parts trays, cutting mat/tool, sorting SA/B4 trays, inspection area/
optics, or packing boxes/tape/printer. Zones retain independent Seat-derived keys,
follow Left/Right/Both, unequal counts, Flip, orientation, rotation and custom anchors.
A larger table repeats bounded equipment motifs; it does not scale a fixed SVG over
its length. The existing Single/Double visuals and V3.1 resource/Bag behavior remain.

`WORKSTATION_COMPONENT_REGISTRY` is the central ten-family registration; the seven-entry
`WORKSTATION_REGISTRY` remains the production-compatible subset. Object Library,
Builder, Monitor and Playground share the same composite base. The existing parametric
axis helper now also supports management/storage grids; no independent Auto Layout
engine or copied visual library was introduced.

Supervisor, Transfer and Rack have `specialComposite` parameters and stable
`specialSlots` records, separate from production Seat entities:

- Supervisor: 1–12 management positions, with one responsible person per position.
  Assignment uses the existing separate demo flow in Dispatch and never changes
  a Worker's production Seat assignment. Upright badges show each position's person.
- Transfer: 1–60 trays, Auto/Fixed Size, spacing, orientation and rotation.
- Rack: 1–10 rows × 1–60 columns, with stable Storage Slot IDs. Bag demo records
  reference those IDs; changing columns preserves occupied row/column identity.
  Transfer/Rack never assign a production Worker or Execution Status.

Special Properties exposes count/grid and geometry. At overview zoom the Workstation
selection frame has a minimum 48px screen footprint, leaving the small table centre
clear of resize handles for native dragging. Pointer resize uses the same
editor update path, switches to Fixed and clamps the footprint. Reducing a management
position with a person, or a storage position holding a Bag demo, is refused with a
visible explanation. Deleting occupied special components is also blocked.
Duplicate gets new slot IDs and clears management and Bag demo assignments. Existing
business references are retained and inspectable, while the special Mapping panel
cannot create production WCs/Seats.

V3.2 upgrades only metadata and visual rendering on G/L1/L2: all coordinates, entity
IDs, mappings and production runtime stay unchanged. It backs up pre-upgrade documents
plus master/runtime/active snapshots to `sevago_factory2_workstation_backups_v32`
before saving, skips historical backups and is idempotent. Backup failure stops the
upgrade. Existing compact footprints remain compact until an explicit configuration
or resize requests Auto Layout. Existing special totals: G 0, L1 9 (86 slots), L2 11
(55 slots). The two unresolved G Seats from V3.1 remain unchanged.

The **Workstation V3.2** Playground configures all five equipment families and all
three specials with real count/layout updates, resize, rotation and native movement.
Worker/Bag/execution previews remain isolated mock data. Insertion into Builder
transfers configuration and creates empty positions; it carries no preview assignments.
See the [V3.2 audit/test report](../../../reports/FACTORY_WORKSTATION_V32_REPORT.md).

### Flexible Machine Grid V3.1 (Parametric Machine Cluster V3)

`utils/machineGrid.ts` is the single engine for Builder, Monitor projection and the
Playground. A Machine Grid is a Parent object (`typeId: machine-grid`, Object Library →
Equipment → *Cụm máy (Grid)*) holding only structure: rows, columns, horizontal /
vertical spacing, Auto Size or fixed Cell size, operator side (left/right/top/bottom),
Mirror Rows, a walkway after every N rows or columns, individual extra spacing after
each row, and Cells with stable ids. A new grid is 1×4 with every Cell empty; no
machine type is required. Presets: Single 1×1, Linear 1×4, Double Row 2×4 (mirrored),
Grid 4×4, Grid 4×6 (walkway every 2 rows).

Each placed machine is an independent Child: an ordinary `existing-element` machine
(Machine V2.1 component, one of the 24 approved assets) with its own Object ID,
`clusterId` + `cellId`, optional Seat/WC mapping, ON/OFF, motion, operator and Bags.
The grid stores no runtime. It is independent of the Composite Workstation
`parentId/seatAnchor` mechanism. Child geometry = Parent position/rotation → Cell
centre → operator-strip shift → optional per-child offset (kept by migration so
digitised coordinates stay exact). Machines keep their own size and aspect ratio;
Auto Size grows Cells to the largest footprint, fixed Cells fit new machines uniformly.

Builder (Edit): click selects the whole cluster (move, resize, rotate, duplicate,
delete); a further click on a Cell or machine selects that Cell, Shift adds Cells;
the Properties panel selects rows, columns or all Cells. Actions: place / replace a
machine type in the selected Cells (Replace keeps the Child id and mapping), drag a
machine from the Object Library into a Cell, rotate machines 90°, swap two Cells,
clear Cells, realign to Cell centres. Double-click a machine to edit it alone;
dragging it to another Cell moves or swaps on release. Edit shows the Cell grid,
empty "+" Cells and walkways and no runtime overlays. *Tạo vị trí máy (Seat)* creates
empty HUMAN_MACHINE Seats for placed machines in an existing machine WC of the floor
or in a new mock WC (Unit / optional Line), staged until Save; it never creates or
assigns a real Machine. Workers, Machines and Bags go through Dispatch.

Integrity: growing rows/columns keeps every Cell id; shrinking or clearing is refused
when an affected Cell holds a machine with a Seat/WC mapping or an occupied Seat
(Worker, Machine or Bag); unmapped drawings in removed Cells go with the Cell.
Deleting a cluster is guarded the same way. Duplicate / copy-paste creates new
Parent, Cell and Child ids, copying structure and machine types only, with no Seat,
WC, Worker, Machine or Bag assignment. Save validates unique Cells, one machine per
Cell and approved machine types; Save and Reload keep the full configuration.

Monitor and Dispatch never render the grid, Cells, "+" or cluster frame: machines are
ordinary floor elements, each clickable to its own Seat detail, with its own ON/OFF,
motion, operator and Bag overlays (Machine V2.1). Dispatch business is unchanged.

Migration (G/L1/L2 only, historical backups skipped, idempotent; document backed up
first to `sevago_factory2_machine_grid_backups_v31`): physical machine arrays are wrapped
when ≥3 machines share type and area/line, have equal size (±4px), sit in one aligned
row or column with a regular pitch and small gaps, and no other machine lies inside
the bounds. Coordinates, ids, Seat/WC mapping and runtime are unchanged; bound or
companion operator Seats move with their machine afterwards. Result: G 21 grids /
84 machines (Xưởng HTJ 44, Khu lò nung 20, Khu xịt 7, Khu đúc 6, other 7); L1 none
qualifies (no regular same-type arrays); L2 8 grids / 30 machines (Laser columns of
LINE 8–12 and 14, plus two small generic-machine columns in P.SIÊU ÂM 4 and an unlabelled area). Irregular or mixed groups stay loose
machines and can be grouped manually.

The **Machine Grid V3.1** Playground tab uses the same engine: rows/columns, spacing,
cluster rotation, operator side, Mirror Rows, walkway, Auto/fixed Cells, Cell click /
row / column / all selection, click or drag from the 24-asset palette, drag between
Cells, rotate/swap/clear, Fill mock, Edit vs Monitor preview with per-machine ON/OFF,
motion, operator and Bag previews (isolated mock data).

### Machine Component, Operator Anchor & Motion fix (2026-12-02)

Builder, Monitor, Dispatch and both machine Playgrounds use `MachineComponent`.
The machine Parent preserves the approved SVG; the operator child uses the same
rotated geometry with inverse canvas scaling for upright, constant-size overlays.
Existing Seat ids, assignments, Bags and WC mappings remain independent.

The one-time metadata migration (after Machine Grid, before Navigation) stores a
reversible `operator-metadata-v1` journal in `sevago_factory2_machine_component_backups_v1`
before writing ownership. It backs up only changed fields; backup write failure stops
the migration. `restoreMachineOperators` reverses the journal without touching
geometry or runtime entities. Duplicate explicit claims remain unresolved rather
than assigning one Seat to two Machines. Unmapped equipment does not fabricate
production Seats or runtime data.

`Machine · Motion & Anchor` previews all 24 approved assets with ON/OFF, Motion,
Worker with zero Bags, anchor side, mode, semantic zoom, dimensions and rotation.
Grid preview uses exactly the same component in Edit and Monitor. Preview data is
mock; actual dispatch guards and callbacks are unchanged. Detailed root cause and
evidence: [Machine Component fix report](../../../reports/FACTORY_MACHINE_COMPONENT_FIX_REPORT.md).

### UI update — Global Header Production Scope, no KPI bar (2026-12-02)

Site / Tòa nhà / Tầng moved from the page header to the Global Header Production
Scope (`data-fm2-scope`, slot owner `manufacturing-execution:factory-layout-2`). It
reuses the existing scope control `SEVAGO_BAG_SCOPE` with page-specific levels
(Site → Tòa nhà → Tầng; empty Tòa nhà = Tổng quan Site, empty Tầng = Tổng quan Tòa
nhà), draft-until-Áp dụng behaviour and a compact label (Site code / Building code /
Floor). The slot is visible only while this page is active; the Bag page keeps its
own Production Scope. The embedded React page (`layout-v2/hostScopeBridge.ts`)
publishes options and the applied scope on every change (Floor Navigation, Layout
Explorer, search focus) and applies the header's choice through the existing
scope handlers; with a host scope its own selectors are hidden, standalone it keeps
them. Messages are same-origin `postMessage` only.

The KPI summary row (Seat chạy, Line/WC, NV, Máy, Bag, ON/SETUP/IN/OFF/OUT, Tỷ trọng)
was removed from the UI; its computations remain. The canvas fills the freed height.
The page header now sits above page content (`z-50`) so its menus (Demo Settings …)
are never covered by the Detail Panel.

### Component Capability Registry & resource assignment rules (2026-12-02)

`utils/componentCapabilities.ts` is the single registry used by the Monitor/Dispatch
renderer, Builder (drop, mapping panel, Save), Detail Panel, Seat actions, the
Dispatch target panel, the Resource Picker and drag & drop (all assignment paths go
through `dispatchRules`, which now asks `capabilityCheck` first), and the Object
Library (*Component Guidelines* tab, tile tooltips). Flags: `allowWorkerAssignment`,
`allowMachineAssignment`, `allowBagAssignment`, `allowWorkerExecution`,
`allowSupervisorAssignment`, `allowStorage`, `allowMachineMotion`, `allowedChildTypes`.

| Component | User | Machine | Bag | Execution | Manager | Storage | Motion | Children |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Production table (1/2 mặt, lắp ráp, cắt ru, lựa hàng, QC, đóng gói) | ✓ | — | ✓ | ✓ | — | — | — | Worker Seat |
| Worker Seat (independent) | ✓ | — | ✓ | ✓ | — | — | — | — |
| Machine (24 assets) | ✓ operator | ✓ | ✓ | ✓ | — | — | ✓ ON only | Operator anchor |
| Machine Grid | — | — | — | — | — | — | — | Machine |
| Supervisor desk | — | — | — | — | ✓ | — | — | Management position |
| Rack / Transfer table | — | — | ✓ demo | — | — | ✓ | — | Storage slot |
| Navigation / Architecture / Facility / Frames / Runtime overlays | — | — | — | — | — | — | — | — |

The hosting component decides rendering and assignment — never the Workcenter
execution mode or an operation name. A Seat that is a child of a production table is
a Worker Seat even if a machine links to it; a Seat owned by a Machine (own Seat or
persisted companion) is the machine's operator position; any other Seat object is an
independent Worker Seat. Worker Seats never draw a Machine Card, machine icon or
machine status; machines draw their operator overlay only for positions they host.

Root cause of the PUK / Laser / Polish table issue: the renderer chose
`MachineComponent` for every Seat whose Workcenter is `HUMAN_MACHINE` (table children
and independent Seats) and picked the drawing from the operation name. Detail Panel,
Seat actions and the Dispatch panel likewise keyed machine actions on the execution
mode. All of these now read the registry.

Existing data (audit, nothing changed or deleted; execution modes untouched):

| Floor | Table Seats | Machine-hosted Seats | Worker Seats with a machine assigned | Worker Seats in a HUMAN_MACHINE WC without machine | Machines linked to a table Seat |
| --- | ---: | ---: | ---: | ---: | ---: |
| G | 81 | 241 | 53 | 6 | 0 |
| L1 | 381 | 28 | 126 | 27 | 0 |
| L2 | 364 | 44 | 128 | 18 | 33 |

- Worker Seats with a machine assigned are business-mapping conflicts: the Detail
  Panel shows *Mapping máy cần xử lý* and Dispatch offers *Gỡ máy khỏi Worker Seat*
  (normal unassign guard). No new machine can be assigned there.
- Worker Seats in `HUMAN_MACHINE` Workcenters without a machine cannot receive Bags
  under the existing UC-05 demo rule (machine required). Changing the WC execution
  mode or the rule is a business decision and was not automated.
- Machines linked to a table Seat (L2 Laser companions, presentation metadata) keep
  their ON/OFF status from that Seat's machine but draw no operator; the table keeps
  the Worker Seat. Supervisor desks have no execution Seats; Machine Grids contain only
  machines; no composite has an invalid child.

Builder: dropping a machine onto a production table is refused with a message; mapping
edits that create a capability violation are rejected; Save blocks new violations
while pre-existing, reported ones do not block saving.

### Navigation Layer V2 (Soft Green Walkway)

`utils/navigation.ts` (engine) and `object-library/NavigationObjects.tsx` (drawing).
Style: background `#E5F0EA`, direction arrows `#619781`, dashed centre line `#91B7A5`,
light strokes only, no motion; three equally soft alternative colours (blue, amber,
grey) for Builder use. Object Library → **Navigation** (8): Main Walkway, Secondary
Walkway, Straight Path, Corner Path, T-Junction, Cross Junction, Direction Arrow,
Entrance/Exit. All are one parametric path: length along local +x, width, rotation,
connection arms (N/E/S/W for junctions), arrow direction (none / forward / backward /
both), colour, centre line, entrance type and a demo flag.

Monitor / Dispatch: navigation has its own layer (`FloorLayout.navigation`) drawn after
zones and before machines, furniture, frames and workers, with `pointer-events: none`
(never selectable, no Detail Panel, clicks pass through). Display menu → *Lớp hiển thị*
→ **Đường đi** (also in the compact layer toolbar) toggles it. Semantic zoom: site
overview = walkway background only (arrows hidden), unit overview = + centre line,
line/seat zoom = + arrows; the "demo" tag shows at seat zoom.

Edit: select, move, resize, rotate, and edit path properties in *Đường đi ·
Navigation V2*. On release a moved path snaps its nearest end to another path's end
(≤24px); *Nối với đường gần nhất* connects within 60px and the panel shows the number
of connections. New paths are placed just above floor zones / rooms (under objects).
Save / Reload keep the full configuration.

Floor integration (G/L1/L2, idempotent; nothing existing moves): every PDF aisle arrow
becomes a Direction Arrow at the same place (source *pdf*; the original drawing is
hidden, not deleted). From each arrow a walkway is extended along its axis while the
full width stays clear of walls, room walls (doors keep their opening), machines,
furniture, benches, pillars and Seats; arrows on the same aisle share one walkway, and
aisles ≥45% of the building become Main Walkways. A few long free corridors that are
narrow bands between structures (not open yards or empty halls) become demo Main
Walkways. All inferred routes are `source: demo` and tagged. Result: G 4 demo main
corridors (G has no PDF arrows; includes the 2500 corridor between Xưởng HTJ and the
lower blocks), L1 5 routes + 9 PDF arrows, L2 7 routes + 8 PDF arrows; zero collisions.

Storage: Machine Grid and Navigation migrations are additive, so their rollback records
are compact deltas (`rollbackMachineGrids`, `rollbackNavigation`) instead of full
document copies; earlier full copies are compacted on load. This keeps the page under
the browser storage quota (full copies had pushed it to ~5.1M characters and blocked Save).

## Builder and persistence

`existingLayouts.ts` supplies the shared Layout Registry projection for Monitor,
Dispatch and Builder. Edit opens the current floor directly. Properties and Business
use the same scoped Unit/Line/WC/Seat mapping form. It excludes entity mappings
already placed in the same layout and rejects cross-floor references on save.

A newly added physical object can stage a separate mock WC with 1–24 Seats under
an existing same-floor Unit/optional Line. Definitions become master data on Save;
Cancel/Undo before Save does not append live entities. Resources are assigned via
Dispatch. Generic duplication copies physical geometry without business identity; Composite V3.1 duplication creates empty mapped Seat identities as described above.
Save As preserves the original. Unsaved edits prompt before exiting/changing scope.
Pointer move/resize/rotate share one undo transaction per gesture.

Edit-mode canvas shows short names only: Seats as S01/S02…, one process name per WC
cluster, Line names; benches no longer repeat their label in every cell. Only the
selected object shows its box and handles. Every object has a `displayName`
(F2 or double-click, or Properties → Tên hiển thị) that is separate from the source
label/business code and the entity id, so renaming never changes mapping or ids.
Properties lists display name, object type (machine type can be switched without
losing WC/Seat mapping), size and rotation first; X/Y, Z order, layer, ids and the
source label sit under the collapsed **Nâng cao** section, and Business Mapping is
collapsed by default with readable names before technical codes. The Object Library
groups (Architecture, Equipment, Furniture, Runtime) start collapsed except
Architecture and expand automatically while searching.

Storage is page-owned browser localStorage:

- `sevago_layout_builder_v1`: documents, geometry, mapping, draft definitions/history.
- `sevago_factory2_active_layouts_v1`: selected saved layout per floor.
- `sevago_factory2_master_ext_v1`: appended mock WC/Seat master definitions.
- `sevago_factory2_runtime_v1`: assignment/custody/queue/activity deltas and Bag clocks.
- `sevago_factory2_composite_backups_v31`: pre-migration documents and storage snapshots.
- `sevago_factory2_workstation_backups_v32`: pre-V3.2 documents and storage snapshots.
- `sevago_factory2_machine_grid_backups_v31`: Machine Grid rollback deltas + storage snapshot.
- `sevago_factory2_navigation_backups_v2`: Navigation rollback deltas (added path ids, hidden PDF arrows).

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
src/modules/factory-monitor-2/node_modules/.bin/tsx tests/factory-workstation-v32-data.ts
SEVAGO_TEST_URL=http://127.0.0.1:6226 node tests/factory-workstation-v32.cjs
src/modules/factory-monitor-2/node_modules/.bin/tsx tests/factory-workstation-v31-data.ts
src/modules/factory-monitor-2/node_modules/.bin/tsx tests/factory-monitor-2-data.ts
SEVAGO_TEST_URL=http://127.0.0.1:6225 node tests/factory-workstation-v31.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor-2.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor-2-builder.cjs
SEVAGO_TEST_URL=http://127.0.0.1:6197 node tests/factory-monitor.cjs
```

Serve the repo on a free local port. The tests use the documented local Playwright
runtime and disposable browser profiles. Result JSONs carry their actual run timestamps;
older unrelated reports are not fresh evidence. Build warnings about the existing
Vite configuration and bundle size are non-fatal.

## Fresh validation — Composite Workstation V3.2 (2026-12-02)

PASS: TypeScript and both builds; V3.2 data 7 groups, V3.2 browser 8 groups;
V3.1 data 9 groups and browser 6 groups; original data 7 groups; Builder 7 groups;
Monitor/Dispatch/Machine V2.1 7 groups; original Layout 4 groups. Native drop and
move/resize/rotate cover all five equipment families and all three specials, including
small Workstations at overview zoom. Save/Reload, empty duplication, guarded occupied
reduction, independent Seat detail and Packing Bag execution are exercised.
Disposable Chrome profiles on port 6226; no browser JavaScript errors. Protected
source/assets match the checkpoint. Full evidence and demo limits are in the
[V3.2 report](../../../reports/FACTORY_WORKSTATION_V32_REPORT.md). No commit, push
or deployment.

## Fresh validation — Component capabilities (2026-12-02)

PASS: lint, bundle build, `python3 build.py` (generated HTML unchanged). Data: new
`factory-component-capabilities-data.ts` 4 (registry, actual-floor hosts + audit,
shared assignment guard, Save guard), `factory-monitor-2-data.ts` 12, machine
component 9, Workstation V3.1 9, V3.2 7. Browser: Builder 13 (adds table Worker Seats,
no Machine picker, conflict notice, refused machine drop, Guidelines registry),
Monitor 7 (machine assignment test now targets machine-hosted positions), machine
component 6, original factory regression 4, Workstation V3.1 6, V3.2 8.

## Fresh validation — Machine Component fix integrated (2026-12-02)

The isolated Machine Component / Operator Anchor / Motion fix was merged into the
main workspace after Navigation V2 (19 files applied cleanly; `existingLayouts.ts` and
`builderTypes.ts` merged by hand; migration order Grid → Machine Component →
Navigation). Two of its tests read the former full Machine Grid backup; they now use
the compact rollback deltas (data) or the full pre-V3.2 copy (browser) as baseline.
PASS: lint, bundle build, `python3 build.py` (generated HTML unchanged). Data:
machine component 9, `factory-monitor-2-data.ts` 12, Workstation V3.1 9, V3.2 7.
Browser: machine component 6, Builder 12, Monitor 7, original factory regression 4,
Workstation V3.1 6, V3.2 8. No commit, push or deployment.

## Fresh validation — Navigation Layer V2 (2026-12-02)

PASS: TypeScript lint, bundle build, `python3 build.py` (generated HTML unchanged).
Data `factory-monitor-2-data.ts` 12 groups (adds navigation planning/collisions/demo
marking/idempotence, ports + snapping, delta rollback), Workstation V3.1 data 9, V3.2
data 7. Browser: Builder 12 (adds Navigation Monitor/Dispatch layer order, pass-through,
toggle, far-zoom detail; Edit library, drop, width, arrows, colour, connect, rotate,
Save/Reload), Monitor 7, original factory regression 4, Workstation V3.1 6, V3.2 8.
No commit, push or deployment.

## Fresh validation — Flexible Machine Grid V3.1 (2026-12-02)

PASS: TypeScript lint, bundle build, `python3 build.py` (generated HTML unchanged).
Data: `factory-monitor-2-data.ts` 9 groups (adds grid engine and G/L1/L2 migration),
`factory-workstation-v31-data.ts` 9, `factory-workstation-v32-data.ts` 7. Browser:
Monitor 7, Builder 10 (adds grid create/rows/cols/row placement/drag-drop/swap/move/
rotate/Save/Reload/duplicate, Monitor & Dispatch on migrated machines, Playground),
original factory regression 4, Workstation V3.1 6, Workstation V3.2 8.
Known pre-existing failure: `factory-workstation-functional-data.ts` group 3
(`991 !== 1041`) fails identically on the pre-change checkpoint; it exercises the V2
transform superseded by Composite V3.1. No commit, push or deployment.

## Historical validation — Composite Workstation V3.1 (2026-12-02)

PASS: TypeScript, isolated bundle and root builds; V3.1 data 9 groups; V3.1 browser
6 groups; original data 7 groups; Builder 7 groups; Monitor/Dispatch/Machine V2.1
7 groups; original factory 4 groups. Native drag covers all seven production
components; pointer move/resize/rotate covers a whole composite. Assigned Worker/Bag
custody survives placement/Flip/rotation and reload; occupied reduction is blocked.
No browser JavaScript errors. Chrome profiles were disposable on port 6225.
The [V3.1 report](../../../reports/FACTORY_WORKSTATION_V31_REPORT.md) links fresh
results, migration counts, two unresolved G Seats and protection hashes. No commit,
push or deployment.

## Historical validation — Functional Workstation V2 (2026-12-02)

PASS: TypeScript, bundle/root builds; original data audit 7 groups; functional data
audit 7 groups; functional browser 6 groups with native drag for all 7 production
components and native pointer move/resize/rotate; Monitor/Dispatch/Machine V2.1
7 groups; Builder 7 groups; original factory page 4 groups. No browser JavaScript
errors. Tests use disposable Chrome profiles on port 6224. Full evidence, migration
counts and demo limitations are in the linked functional report above. No commit,
push or deployment.

## Historical validation — visual Workstation Library V2 (2026-12-02)

PASS: TypeScript lint, bundle build, `python3 build.py`; data audit 7 groups
(adds Workstation Seat sync: per-side positions, no duplicates, occupied Seat
protection); Monitor 7 groups; Builder 7 groups (adds Workstation playground with
10 components/capabilities/Seat previews, parametric Double workbench 3+3 → 3+2 with
Save/Reload, furniture non-selectable and no runtime overlays in Edit); original
factory regression 4 groups. No commit, push or deployment.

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
