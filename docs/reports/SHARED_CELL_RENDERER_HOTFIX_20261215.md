# HOTFIX — Shared Cell Renderer Consistency, 2026-12-15

Scope GLOBAL_SHARED. Contract: [Cell Renderer Registry](../components/SHARED_COMPONENTS.md#shared-cell-renderer-registry--hotfix-2026-12-15).

## Result

- `src/shared-cell-renderer.js` owns all cell markup; the grid, Master Record, detail
  dialogs and factory panels call it. No module supplies `renderCell` any more.
- Plain-text people are now Person Cells: Record lists and views, Print Rejections,
  and worker lists / Seat details in both factory layouts.
- Status colors, record links, unverified-unit notes and source precision are Schema.

## Visible changes to know about

- Print Rejections worker: `[000101]` with default avatar, also in copy and XLSX (was `000101`).
- Worker Team, Bag, Phiếu nhập and Nhân viên lists gained person columns derived from existing fields.
- Factory worker lists merge code and name into one column.

## Fresh checks

- `tests/shared-cell-renderer-hotfix.cjs`: 9/9. Factory 2 typecheck and both builds pass.
- 21 regression suites against the pre-change copy: no new failure remains. Four suites had
  assertions describing the old plain text / old source location and were updated:
  person-cell, print-rejections, master-table-cell-types-update35, shared-table-export-update16.
- `conditional-formatting` failed once in the full run, then passed 3/3 on both copies.

## Failing before and after this change

bag-weighing (selection count 4 ≠ 3), manufacturing-execution (missing order-2 row),
shared-table-export-update16 (3 cases), factory-monitor (24 ≠ 56), factory-monitor-2 (timeout).
shared-priority-update36 cannot run: its `/tmp` baseline file is missing.
factory-workstation-v32 reached 7 passes on both copies, then hit the 85 s limit used here.

## Limits

- The grid has no multi-person column; Members / Reviewers appear only in Record View.
- Factory canvas seats, pickers and dispatch cards are not data cells and are unchanged.
- Handoff: only C-06 and D-15 text was synchronized; the embedded demo app is unchanged.
