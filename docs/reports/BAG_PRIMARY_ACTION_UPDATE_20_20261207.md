# Update 20 — Danh sách bag Primary Action

2026-12-07 · PAGE_ONLY · Thực thi sản xuất / Danh sách bag.

## Result and missing workflow

Header action is now **Thêm bag mới** with Plus, reusing Shared `.primary` styling:
32px, padding 6px 12px, CSS background #07554B, hug width on desktop. Existing Shared
responsive behavior and disabled styling are retained; no page override changes them.

**Bag creation is MISSING**, not a completed interaction. Audit found only a read-only
`SEVAGO_BAG_DATA.list()` repository, record viewing and dispatch/demo flows in the separate
Factory module; none is a Bag creation form, route or API for this page. The new button
is disabled with an explanatory tooltip / aria-description and **no callback**. It cannot
export or open an unrelated ERP creation flow. A real creation workflow needs its own
business specification/API before enabling it.

The original assignment export is available at Toolbar → **Xuất dữ liệu** →
**Xuất Excel phân công bag**. A page-owned secondary button is added to the existing
Export popover footer. General list export formats/scopes/column choices remain intact.
The original assignment function and XLSX writer are unchanged, including filename,
worksheet, 56 columns, authorized source, status/Scope/filter/search behavior and its
previous disabled/permission guard. The guard is checked again at execution.

## Files for this update

- `src/modules/bags-page.js`: page Header config, disabled creation action, named assignment export binding.
- `tests/bag-primary-action-update20.cjs`: before/after files, UI, guard, state and responsive checks.
- `tests/bags-page.cjs`, `tests/bag-fields.cjs`, `tests/bag-toolbar.cjs`, `tests/shared-table-export-update16.cjs`: Bag-specific expectations/selectors for the moved export and new action.
- `docs/modules/manufacturing-execution/bag-list/PRIMARY_ACTION.md`, module document index, this report and validation artifacts.
- Generated `index.html`, `SEVAGO_Advanced_Data_Table.html` via `python3 build.py`.

Checkpoint: /tmp/sevago-bag-action20-20261207-150106. All pre-existing changes
were preserved. Source protection comparison checks every other source file against
this checkpoint: no Shared Component, other page, routing, permission, factory asset,
Bag repository or XLSX writer change from Update 20. No commit, push or deployment.

## Fresh verification

`python3 build.py`, JavaScript syntax check and `git diff --check`: PASS.
Chrome headless, browser zoom100%, local runtime from the documented Playwright installation.
App served on6420; independent before-checkpoint served on6421. User dev on5173 was checked and restarted after its previous process stopped; test servers6420/6421 were closed.

- `tests/bag-primary-action-update20.cjs`: **8 PASS / 0 FAIL**.
- Assignment XLSX is **byte-identical** before/after for full list, search, Advanced Filter and Production Scope.
- General list XLSX is byte-identical before/after; XLSX/CSV, all scope/column options and filename remain unchanged.
- Missing creation: disabled/no callback, no download or data mutation, stays disabled after refresh/tab/module roundtrip.
- Viewer: previous assignment-export guard retained; independently permitted general list export still available.
- 1440 /1024 /768 /390px: 32px action, no additional overflow, existing Header/Toolbar heights unchanged; full accessible label on icon-only mobile control.
- Popover opens with one assignment entry, Escape/outside closes, no duplicated controls; other MES page Header actions unchanged.
- No uncaught JavaScript errors.

| Regression suite | Fresh result |
| --- | --- |
| bags-page | 16 PASS |
| bag-fields | 7 PASS |
| bag-toolbar | 8 PASS |
| bag-nested-tabs | 10 PASS |
| shared-table-export-update16 | 9 PASS |
| shared-header-toolbar-update13 | 8 PASS |
| print-rejections | 2 PASS |
| returns-page | 3 PASS |

**63 regression PASS + 8 focused PASS = 71 PASS / 0 FAIL.** Existing fixture suites that
assume the legacy root use the recorded preload to add the legacy query without changing
backup/file URLs. The focused Update20 suite tests the normal modern app. Initial focused
harness failures (wrong icon attribute and same-URL navigation retaining earlier state)
were corrected in the test; the final independent run is the reported result.

[Evidence, computed styles, screenshots, workbook files and logs](../handoff/validation-artifacts/bag-primary-action-update20/).
This is a fresh Update20 report; earlier Update06/08 evidence remains historical and is
not presented as a fresh validation of today's later shared changes.
