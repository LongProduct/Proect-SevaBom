# Machine Component, Operator Anchor & Motion — 2026-12-02

Scope: PAGE_ONLY, Manufacturing Execution → Layout nhà máy 2. Implemented and first tested in the isolated worktree `/tmp/sevago-machine-anchor-fix`; **integrated into the main workspace on 2026-12-02** after the Navigation Layer V2 work finished (patch hunks merged with the newer Navigation / Grid sources; migration order Machine Grid → Machine Component → Navigation). No commit/push/deploy was performed. Fresh post-integration results are recorded in the page specification.

Preview: http://127.0.0.1:6228/#/apps/manufacturing-execution/factory-layout-2

## Nguyên nhân gốc

1. Builder rendered machine-owned Seat geometry through the generic circular Seat visual. Monitor's companion path hid the avatar on the machine and rendered a separate SeatCard. Data ownership and visual ownership therefore diverged.
2. Monitor recalculated nearest same-WC operator ownership on render instead of honoring persisted companion IDs. Move/Grid transforms could separate the visual and its operator.
3. Motion CSS/keyframes were present and matched the approved reference. Runtime gating disabled all ON motion at SITE/UNIT zoom. Object Library had static aliases without a complete runtime preview.
4. Machine draw/hit geometry previously swapped width/height around quarter turns. Applying another rotation produced wrong anchor/hit geometry; standalone transforms did not project compatibility Seat coordinates.
5. A fourth full-floor backup introduced during this fix hit Chrome localStorage quota during Workstation duplicate regression. This was caught in browser testing and replaced by a reversible metadata journal before acceptance.

## Component đã sửa

- `components/MachineComponent.tsx`: one shared Parent for the approved SVG, ON/OFF, Motion, operator anchor, avatar and Bag count. Used by Monitor, Dispatch, Builder, standalone Playground and mixed Grid Playground.
- `utils/machineComponent.ts`: asset geometry, rotated anchors, persisted one-to-one ownership, compatibility Seat projection, journal/restore and copy detachment.
- `MachineSeatNode.tsx`: thin compatibility adapter to the same renderer.
- `FactoryCanvas2D.tsx`: one visual per machine-owned Seat, suppresses the old independent SeatCard, keeps existing detail/resource/drop callbacks. Unbound HUMAN_MACHINE positions use the same renderer.
- Builder `CanvasEditor`, `LayoutEditorPage`, `MachineOperatorProperties`, `useEditorState`, `existingLayouts` and page-local types: Edit anchors, parent transforms/selection, metadata migration, persisted library machines and safe copy/paste.
- `utils/machineGrid.ts`: common anchor projection for cells, move/resize/rotate/mirror; existing companions cannot receive a duplicate operator Seat; clear/shrink guards recognize companions; duplicates detach assignments.
- `MachinePlayground`, `MachineGridPlayground`, `ObjectLibraryPlayground`: interactive 24-asset ON/OFF/Motion/Worker/Bag/mode/side/size/rotation/zoom controls. All preview data is clearly marked mock.

The 24 approved SVG assets are byte-identical to the checkpoint. Their generated markup (ignoring only the scoped `mv2-` class prefix) and all mechanical keyframes were compared exactly with `/Users/longho04157/Downloads/SEVAGO_Machine_Library_V2.html`. No machine redesign was made. Generic's approved motion is its pulsing status lamp; no mechanical animation was invented.

## Hành vi và dữ liệu

- Default small operator anchor: bottom-right; Left/Right/Top/Bottom supported. Avatar stays 20 screen pixels and upright through zoom/rotation. Bag count is separate; zero Bags never hides an assigned operator.
- Visible ON machines run motion at every semantic tier when enabled. OFF/Edit pause it. Reduced-motion and viewport culling remain effective. The machine displays only ON/OFF; the existing raw `RUNNING`/legacy `SETUP` → ON conversion is retained without rewriting runtime entities.
- Machine and operator remain independently mapped data entities. Existing geometry, IDs, WC mappings, Workers and Bags are preserved on migration. Legacy proximity inference is restricted to migration; runtime never guesses new ownership from distance. Conflicting explicit claims remain unresolved.
- Move/resize/rotation project compatibility Seat coordinates while preserving identity/custody. Grid uses the same geometry and renderer. Duplicate/copy does not retain own/companion Seat assignment or Worker/Bag custody.
- Migration writes an `operator-metadata-v1` backup journal in `sevago_factory2_machine_component_backups_v1` before changing metadata. `restoreMachineOperators` restores the prior fields. Existing full-floor backups remain intact. A backup-write failure stops migration.
- Existing Dispatch and execution rules/callbacks are reused; no new Production business actions or equipment APIs were introduced.

| Actual floor snapshot | Machine drawings | Persisted operator owners | Unmapped |
| --- | ---: | ---: | ---: |
| G | 243 | 241 | 2 |
| L1 | 54 | 28 | 26 |
| L2 | 93 | 77 | 16 |

There are no duplicate ownership claims in these snapshots. The two unmapped G drawings are `g-generic-machine-043` and `g-generic-machine-131`; they require confirmed business mapping rather than fabricated Seats. The remaining 42 unmapped drawings are auxiliary Amano/tank/bomb-cage assets. They keep their existing data and do not fabricate workers, Bags or running state. Full IDs are in `tests/factory-machine-component-data-results.json`.

## Kiểm thử thực tế

Environment: fresh headless installed Chrome via the documented local Playwright runtime; local server port 6228; isolated browser contexts. Fixtures only affect the test browser's localStorage. Production systems and the user's existing browser data were not touched.

- TypeScript check, module build and `python3 build.py`: PASS. Existing Vite native-config and bundle-size warnings remain; no build errors.
- Machine data: 9 groups. All 24 asset/keyframe parity, G/L1/L2 data preservation/idempotence, ownership persistence/conflicts, five sides × five rotations × four scales, standalone/Grid transforms, safe duplicates, no duplicate companion Seats, empty new Seats and backup failure.
- Machine browser: 6 groups. Real plan ownership/geometry/reload; actual animation time and computed SVG styles for 24 ON assets, OFF pause, Generic lamp; 20px upright anchors, zero-Bag worker, all sides/rotations/scales, semantic zoom and reduced-motion; mixed 24-type Grid; real Detail/resource click, properties/save/reload; synthetic 24-type Canvas matrix on all G/L1/L2 with native standalone/Grid move, resize, rotate, duplicate and persistence.
- Original Layout 2 data: 9 groups. Includes Grid cell IDs, geometry, business mapping, copy/shrink guards and migration.
- Builder/Grid browser: 10 groups, including the other session's latest additional Grid tests read into the isolated snapshot. Rows/columns, mixed cells, native drag/drop/swap, transforms, save/reload, empty duplicates, Monitor/Dispatch details and Playground runtime controls.
- Monitor/Dispatch browser: 7 groups. Worker/Machine assign/transfer/remove, Bag dispatch/transfer/custody rejection, execution/persistence, KPI/resource/detail, semantic zoom and responsive panels (desktop/tablet/mobile).
- Workstation V3.2 data: 7 groups. Equipment/Seat expansion, preservation, guarded reductions, special slot custody, empty copies and backup failure.
- Workstation V3.2 browser: 8 groups. All five production families and three special families, native transform/duplicate/save/reload, preview, individual Seat detail and selected-Bag execution.
- Original Layout nhà máy browser: 4 groups. Search, detail, zoom/pan/minimap, read-only Builder, page persistence, responsive/fullscreen and no JS errors. Fresh log: `tests/factory-machine-component-legacy-test.log`.

Machine/browser regression result JSON files include their run timestamps and server URL. Test selectors were updated for the shared Parent/overlay structure, persistent companion projection and the new requirement that ON motion remains available at overview. The Workstation V3.2 browser suite was run unchanged. Twelve protected source hashes (approved machine asset, Workstation visual/base/playground/engines/data, shared grid/person and old layout CSS) are unchanged from the integration checkpoint; see `tests/factory-machine-component-protection-results.json`.

## Bàn giao và giới hạn

Source/test patch and hashes: `docs/handoff/machine-component-fix-20261202/`. Patch application was checked on a disposable integration-base copy and all 21 resulting file hashes matched. The patch excludes the concurrent session's Navigation implementation and additional Grid code/tests. The isolated page specification also documents the new renderer/migration behavior and should be merged during integration.

These are local prototype tests using synthetic demo assignments and fixture layouts, not verification against live equipment, permissions or Production business rules. Latest Navigation functionality is still under development in the other session and has not been certified by this fix. After that session finishes, merge against its latest source, rebuild and rerun regression; do not replace its files or generated bundle wholesale.
