# Composite Workstation V3.2 — audit and validation

Date: 2026-12-02. Scope: PAGE_ONLY / Manufacturing Execution / Layout nhà máy 2.
Route: `#/apps/manufacturing-execution/factory-layout-2`.

## Audit before implementation

| Requested behavior | V3.1 audit | V3.2 action |
| --- | --- | --- |
| All five production families: independent Seats, Left/Right/Both, unequal counts, Flip, Auto/Fixed Size, spacing/offset | EXISTING | Retained registry, configuration and entity pipeline |
| Parent move/resize/rotate, duplicate with empty assignments, occupancy guards, Save/Reload | EXISTING | Retained V3.1 editor and data functions |
| Worker/Bag/IN/ON/OFF/OUT interaction | EXISTING | Retained shared Dispatch guards and execution state machine |
| Per-Seat equipment on Assembly/Cutting/Sorting/QC/Packing | PARTIAL | Added repeated tool zones at the same Seat anchors |
| Supervisor person and storage Bag demo | EXISTING, single position/capacity | Extended to stable management/storage slot records |
| Special count/grid and parametric footprint | MISSING | Added parameters through the existing registry/axis/editor path |
| Shared interactive Playground | EXISTING for production Seats | Extended equipment, special grids and resize previews |

No V3.1 Seat engine, renderer library or business state machine was recreated.

## Implementation

`workstationRegistry.ts` owns the central ten-family `WORKSTATION_COMPONENT_REGISTRY`,
the compatible seven-family production subset, shared parametric axis, Seat geometry,
equipment projections and special grid projections. `WorkstationBase.tsx` is still
the composite renderer for Builder, Monitor, library and Playground.

The existing procedural `WorkstationV2.tsx` motifs now accept opt-in equipment zones:
one fixture/parts tray, cutting area/tool, SA/B4 tray area, QC inspection area/tool or
packing area per Seat. Zone keys derive from independent Seat IDs, and their positions
derive from the same local anchors, including custom child edits. Left/Right/Both,
unequal counts, Flip and rotation move the appropriate equipment with its position.
The casing grows parametrically and repeats bounded motifs. A fixed SVG is not stretched
to make a longer table. Single/Double rendering retains its existing default path.

Special components use `specialComposite` and `specialSlots` configuration records:

- Supervisor: 1–12 management positions; responsible person per position through
  Dispatch; upright avatar/name badges. This is a separate demo responsibility record,
  not a production Seat or change to a Worker's production assignment.
- Transfer: 1–60 tray slots with Auto/Fixed Size, spacing, orientation and rotation.
- Rack: 1–10 rows and 1–60 columns. Bag demo custody links to stable Slot IDs.
  Expanding columns updates display indices while retaining occupied row/column IDs.

Special Properties and Playground use the same configuration function. Resize uses
the existing editor geometry action, switches to Fixed and clamps minimum dimensions.
Native testing found that resize handles covered tiny tables at overview zoom;
Workstation selection now has a minimum 48px screen footprint, with rotation above
that frame, leaving the table centre available for movement. This applies only to
Workstation composites and preserves Machine/generic object handles.
Reducing occupied management/storage positions and deleting occupied special objects
is blocked. Duplicate creates fresh Slot IDs and clears people/Bag demo assignments.
New special drops create no production Seats or master records. Mapping shows existing
references but does not offer production WC/Seat creation for special components.

The Playground adds real width/height resizing for every family, plus the existing
mode/rotation/native movement and production previews. Its preview remains visible
while the configuration form scrolls. Inserting configuration into Builder creates
empty real positions, carrying no preview assignments.

Primary source changes are contained within the page's registry, composite base,
existing V2 procedural drawing, special slot utility/controls/properties, Playground,
Builder integration and Monitor composite projection. There are no new dependencies,
frameworks, Navigation changes or production API calls.

## Checkpoint and migration

Before edits, all existing tracked/untracked nonignored files, status and SHA-256
hashes were saved to `/tmp/sevago-composite-v32-20261202-131926/`.
The archive is `checkpoint.tar.gz`; unrelated pre-existing changes were retained.

Browser migration writes pre-V3.2 documents and master/runtime/active storage snapshots
to `sevago_factory2_workstation_backups_v32` before updating metadata. It is idempotent,
skips historical backup documents, creates zero production Seat entities and does not
reflow existing layouts. Backup failure stops before replacing the prior document.

| Floor | Production Parents | Existing child Seats | Special Parents | Management/storage Slots |
| --- | ---: | ---: | ---: | ---: |
| G | 42 | 81 | 0 | 0 |
| L1 | 83 | 381 | 9 | 86 |
| L2 | 57 | 364 | 11 | 55 |
| Total | 182 | 826 | 20 | 141 |

Migration checks compare every original object ID, x/y/w/h/rotation, business reference,
parent ID and Seat anchor with its V3.1 backup. Original Seat records, source plans and
production runtime are retained. Existing compact tables/racks keep their footprint;
explicit count/size changes opt into current geometry minima. Legacy 60-slot storage,
assigned supervisor and a stored Bag are covered by a separate preservation test.
Unresolved G Seats `seat-af-262` and `seat-af-263` remain independent as reported by V3.1.

## Fresh validation

Disposable Chrome profiles, local port **6226**, no Production service.

| Check | Result | Evidence |
| --- | --- | --- |
| TypeScript and both builds | PASS | `npm --prefix src/modules/factory-monitor-2 run lint`; `python3 scripts/build_factory_monitor_2.py`; `python3 build.py` |
| V3.2 data | 7 groups PASS | [JSON](../../tests/factory-workstation-v32-data-results.json) |
| V3.2 browser | 8 groups PASS | [JSON](../../tests/factory-workstation-v32-results.json) |
| V3.1 data compatibility | 9 groups PASS | [JSON](../../tests/factory-workstation-v31-data-results.json) |
| V3.1 browser compatibility | 6 groups PASS | [JSON](../../tests/factory-workstation-v31-results.json) |
| Original data and guards | 7 groups PASS | [JSON](../../tests/factory-monitor-2-data-results.json) |
| Builder regression | 7 groups PASS | [JSON](../../tests/factory-monitor-2-builder-results.json) |
| Monitor/Dispatch/Machine V2.1 | 7 groups PASS | [JSON](../../tests/factory-monitor-2-results.json) |
| Original Layout page | 4 groups PASS | [terminal-run record](../../tests/factory-workstation-v32-legacy-results.json) |
| Protected source/assets | PASS | [checkpoint hash comparison](../../tests/factory-workstation-v32-protection-results.json) |

The V3.2 browser suite natively drops all five production families, increases
4→6→8→10, tests unequal sides, all placements, Flip, spacing/offset and minimum size,
and compares motif dimensions while the table grows. It natively moves/resizes/rotates
each family, duplicates and reloads them, verifying fresh empty Seat identities and
one equipment zone per Seat. It checks Worker/Bag/status previews and guarded reductions
for each of the five Playground families, including upright overlays after rotation.

Special coverage exercises every Playground, configuration insertion, native Object
Library drop/move/resize/rotate for all three families, independent management assignment,
stored Bag slots, occupied shrink guards, empty duplicates and Save/Reload. It verifies
zero new production Seats and unchanged production Worker/Seat data during demo storage
and supervisor actions. Every new production family opens the correct Seat detail;
Packing dispatch and ON/OFF/OUT/IN execution changes only its selected Bag and persists
after reload. Full assignment/transfer guards and Machine regression remain covered by
the adjacent suites. No browser JavaScript errors were reported.

The V3.1/Builder scripts only adapt the Playground tab selector to its V3.2 label.
All evidence above was run freshly during this change. Existing Vite config-loader
and bundle-size warnings remain nonfatal. `git diff --check` passes.

## Scope and limits

Hash verification protects Machine V2.1 assets/renderer, original Layout, global shared
components and Navigation against the checkpoint. The V2 workstation source is extended
inside this page to reuse its motifs; it is an intentional page-local change.
Generated bundle/root HTML came from build scripts and was not hand-edited.

The current light UI, typography, form placement and avatar components are retained;
no new brand tokens or dark mode were introduced. Worker/Bag examples and management/
storage records are mock data. Storage demo Bags do not accept or mutate production
Bag custody, and special components have no production execution status.

This remains an origin-local localStorage prototype, with existing demo business guards.
Production routing/permissions, backend/concurrency and browsers other than Chrome are
unverified. Existing compact/manual geometry is preserved even where it predates current
spacing minima. No production data mutation, commit, push or deployment was performed.
