# Composite Workstation V3 / V3.1 — implementation and fresh validation

Date: 2026-12-02. Scope: PAGE_ONLY, Manufacturing Execution / Layout nhà máy 2.
Route: `#/apps/manufacturing-execution/factory-layout-2`.

## Result

Seven production families share one registry and composite base: Single, Double,
Assembly, QC, Packing, Sorting and Cutting. Dropping one table creates its real
empty child Seats in the unsaved document. Properties, Playground, Builder and
Monitor use the same registry/geometry. The existing V2 SVG table assets remain
unchanged. Supervisor, Rack and Transfer retain their prior specialised mock flows.

Table Parents own membership; child objects retain independent Seat entity IDs,
WC mapping, Worker/Machine assignment and Bag custody. Relative Seat anchors are
authoritative, with absolute projections retained for existing runtime APIs.
Save validates Parent existence, membership, uniqueness, finite anchors and matching
projections. It rejects orphaned or inconsistent composites.

Properties supports Left/Right/Both, independent counts, Flip, horizontal/vertical,
Auto/Fixed Size, length/depth, Seat centre spacing and table gap. Presets provide
4/6/8/10 Seats; each side permits 0–20. Minimum pitch is 64px, depth 40px; fixed
dimensions clamp to the Seat footprint. Native resize switches to Fixed Size.
Counts/spacing/size changes reflow children; name-only changes preserve legacy/manual
geometry. Flip/orientation transform existing custom anchors without replacing IDs.
Runtime slots stay upright under Parent rotation.

Edit selects the whole cluster, including children in its selection bounds.
Double-click/Edit Seat selects a child. Move/resize/rotate, duplicate, undo/redo,
Save/Reload operate on the cluster. Duplicate creates fresh Parent/Seat IDs and empty
resource/custody records, reusing WC and relative anchors. Child-only duplicate/delete
is refused; membership changes use Seat Count. Removing occupied or locked children
is blocked. Dispatch keeps the existing guarded Worker/Bag execution flow.

## Checkpoint and migration

Before edits, Git status and all tracked/untracked nonignored files were checkpointed
to `/tmp/sevago-composite-v31-20261202-115721/checkpoint.tar.gz`, with original status
and SHA-256 hashes alongside it. All pre-existing unrelated modifications were retained.

Browser migration backs up each V2 document and master/runtime/active storage snapshots
under `sevago_factory2_composite_backups_v31` before writing V3.1. Backup failure stops
migration and exposes a dismissible page error. Historical backup documents are skipped.
Repeated initialisation creates no duplicate children or entities.

| Floor | Migrated Parents | Child Seats | Unresolved Seats |
| --- | ---: | ---: | ---: |
| G | 42 | 81 | 2 |
| L1 | 83 | 381 | 0 |
| L2 | 57 | 364 | 0 |
| Total | 182 | 826 | 2 |

Every original object ID, x/y/w/h/rotation/business mapping and original Seat runtime
record was compared and retained. V3.1 migration adds zero Seat entities. The prior
functional V2 migration's 20 empty mock Seats remain; resulting floor totals remain
330 / 409 / 409. The raw source-data audit, before that layout initialisation, still
reports 330 / 397 / 401.

Unresolved G Seats: **`seat-af-262`**, **`seat-af-263`**. Neither has a qualifying
same-WC table within the migration threshold. They remain independent at their original
positions with their mappings/runtime intact. Builder lists them and can select them.
An artificial equal-distance neighbouring-table test also verifies that an ambiguous
Seat is left unresolved instead of assigned arbitrarily.

## Fresh validation

All runs use disposable Chrome profiles and `SEVAGO_TEST_URL=http://127.0.0.1:6225`.
No prior V2 functional result was counted as fresh V3 evidence.

| Check | Fresh result | Evidence |
| --- | --- | --- |
| TypeScript | PASS | `npm --prefix src/modules/factory-monitor-2 run lint` |
| Isolated bundle and root build | PASS | `python3 scripts/build_factory_monitor_2.py`; `python3 build.py` |
| V3.1 data | 9 groups PASS | [JSON](../../tests/factory-workstation-v31-data-results.json) |
| V3.1 browser | 6 groups PASS | [JSON](../../tests/factory-workstation-v31-results.json) |
| Original data/dispatch guards | 7 groups PASS | [JSON](../../tests/factory-monitor-2-data-results.json) |
| Builder regression | 7 groups PASS | [JSON](../../tests/factory-monitor-2-builder-results.json) |
| Monitor/Dispatch/Machine V2.1 | 7 groups PASS | [JSON](../../tests/factory-monitor-2-results.json) |
| Original factory page | 4 groups PASS | [fresh terminal-run record](../../tests/factory-workstation-v31-legacy-results.json) |
| Protected source/assets | PASS | [SHA-256 comparison](../../tests/factory-workstation-v31-protection-results.json) |

Data coverage includes all-floor preservation, all seven registry entries, staged
creation, 4→6→8→10, unequal sides, fixed minima, anchor transforms, 45° hit-area
separation, occupied ID reuse across placements/Flip/orientation, guarded reduction,
fresh empty duplicate identities, invalid structure rejection, no-reflow legacy
renaming/Flip, ambiguous migration and backup failure.

Browser coverage uses native drag for all seven components and native pointer
move/resize/rotate for a full cluster. It verifies selection/child editing, Auto/Fixed
configuration, duplicate/undo/redo, Save/Reload, assigned Worker and Bag preservation
through Flip/placement/orientation/rotation, guarded occupied reduction, upright CSS
transforms and independent detail clicks. A real Bag is dispatched then executed
ON/OFF/OUT with reload persistence. The shared Playground verifies eight Seats,
placement/rotation/modes, Worker and Bag preview, Flip identity and hidden Edit overlays.

Regression covers Worker assign/move/remove, queue Bag assignment/transfer, custody
guards, simulation, Machine assign/move/remove, all 24 Machine assets, responsive
details, existing Builder flows and original Layout. Browser suites reported no
JavaScript errors. Existing nonfatal Vite config/chunk-size warnings remain.

The Builder regression was updated for automatic composite creation and the V3.1
Playground controls. Its independent generic WC/Seat mapping test now drops an Empty
Seat, retaining coverage of the existing generic mapping API.

## Scope and limits

Hash comparison found no changes to original Layout sources, global shared sources,
MachineV2, Machine assets, MachineSeatNode, machineTypes or the V2 workstation visual
asset relative to the starting checkpoint. Machine-bound/companion Seats retain the
original Machine renderer and runtime interaction path. Root HTML/bundle output was
generated by the build commands, never hand-edited.

This remains a localStorage prototype with synthetic master/runtime data and existing
demo dispatch guards. Preview Worker/Bag data is isolated mock data. BA validation of
production rules, backend persistence/concurrency and browsers other than Chrome were
not tested. Migration intentionally preserves existing custom Seat positions, including
any old tight spacing, until an explicit count/size/layout edit requests auto layout.
There is no server migration or production-data mutation. No commit, push or deployment
was performed for this change.
