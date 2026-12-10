# UPDATE34 - Date & DateTime Filter System

Fresh verification: 2026-12-10. Scope: date conditions, shared calendar, existing
Column/Advanced Filter integration and the related Component demo only.

## Implementation

- Date, DateTime, CreatedTime and ModifiedTime now use one condition editor in both
  filter surfaces. Date checkbox lists, value search and bulk selectors are removed.
- Eight operators and fourteen time choices (exact plus thirteen relative presets).
  Date ranges include both ends; incomplete, invalid or reversed ranges block Apply.
- Existing `config.filters`, `filterGroups`, evaluator and Saved Views remain the
  single state model. Editing one nested leaf preserves its boolean position.
  Multiple conditions on one column are edited together in Advanced Filter.
- Relative conditions store preset IDs. Evaluation uses the current business date,
  including restored Views and resume/window-focus after a business-day change.
- Shared calendar supports mouse, month/year, arrow/Home/End/PageUp/PageDown and
  Escape. Column320 / Advanced516 / Calendar280px; controls32, gap8, Material
  Symbols16 and floating offset4px. No backdrop; viewport shift/flip and internal scroll.
- Reset is draft-only; Cancel/Escape/outside discard the draft. Other data types
  retain their checkbox filters. Raw records, permissions and page scope are unchanged.

Demo: **Component > Master Table Demo > Table Features > Date Filter**. Fourteen
fixture rows cover Date/DateTime/CreatedTime/ModifiedTime, relative boundaries,
Null and Empty through the existing table renderer.

## Timezone and compatibility

- Default: **Asia/Ho_Chi_Minh**. `column.dateFilter.timeZone` overrides
  `table.dateFilter.timeZone`; no backend timezone/schema migration is performed.
- Offset-bearing timestamps are converted to a business calendar day. Offset-free
  timestamps represent business wall time. Date-only values never shift.
- Weeks run Monday-Sunday. Rolling7/30 windows include today and6/29 adjacent days.
  Before/After exclude the chosen day/range; From/To/Between include their boundaries.
- Existing saved date `in`/`notin`/`neq` expressions remain executable. The editor
  shows a preserved-condition note without a second checkbox mode. Choosing a new
  operator explicitly replaces it; a single-value `in` can normalize to equivalent `eq`.
- Cell date display and sorting remain outside this change. No source values are changed.

## Files

- `src/shared-date-filter.js`, `.css`: date model, timezone comparisons, reusable
  calendar/controls and scoped styles.
- `src/grid.js`: existing evaluator and Column/Advanced Filter integration; calendar
  lifecycle; relative-date refresh on resume/focus after the business date changes.
- `src/modules/playground-data.js`, `playground-page.js`: fixtures and demo scenario.
- `build.py`: bundles the shared module/CSS once. Generated `index.html` and
  `SEVAGO_Advanced_Data_Table.html` are rebuilt, never hand-edited.
- `tests/shared-date-filter-update34*.cjs`: new focused unit/browser coverage.
- `tests/advanced-filter-ui.cjs`, `shared-column-filter-update17.cjs`,
  `shared-toolbar-popover-hotfix272.cjs`: updated516px expectations; date checkbox
  assertions move to UPDATE34 while all other value-filter coverage remains.
- Shared Components, UI Specifications, Master Table Checklist, CHANGELOG and
  matching scoped validation results.

## Fresh tests

Local Playwright/Chrome headless; `SEVAGO_TEST_URL=http://127.0.0.1:6454`.
Date browser tests use America/Los_Angeles against Asia/Ho_Chi_Minh business time.
Units additionally cover America/New_York DST boundaries and year/month rollover.

| Suite | Result |
| --- | --- |
| shared-date-filter-update34-unit.cjs | 6/6 PASS |
| shared-date-filter-update34.cjs | 12/12 PASS |
| advanced-filter-ui.cjs | 10/10 PASS |
| shared-column-filter-update17.cjs | 12/12 PASS |
| shared-toolbar-popover-hotfix272.cjs | 12/12 PASS |
| conditional-formatting.cjs | 10/10 PASS |
| Total | 62/62 PASS |

`python3 build.py`, JS syntax checks and `git diff --check`: PASS. Both generated
application files are identical. Inspected Column/Advanced/Calendar/Demo screenshots.
Validated1440/768/390px bounds, calendar flip,32px controls and36px data rows.
Bag `plannedEnd` Apply/remove, icon/count/Advanced sync, page scope and original
repository equality passed. Date browser tests recorded no uncaught JavaScript errors.
An additional actual390px Component-route check passed: application Portal promotion,
Column320/Calendar280, date Apply, Advanced sync and nested Escape (mobile-portal.json).
This is scoped regression evidence, not a full-project audit.

[Logs, result JSON and screenshots](validation-artifacts/date-filter-update34/).
The Before screenshot uses the pre-UPDATE34 checkpoint and shows the old three-row
date checkbox fixture.

## Safeguards and limitations

A local checkpoint was created before edits. Pre-existing Attachment changes and
pre-existing modified result files are byte-identical to that checkpoint; see
`scope-protection.json`. HTML Handoff is unchanged. No commit, push or deployment.

No implementation blocker in the requested scope. The default timezone and rolling
window conventions above are explicit defaults; other business timezones must be
configured through table/schema options. There is no background midnight polling:
relative conditions recalculate during engine operations, View restore, resume or
window focus. No full audit or HTML Handoff export was performed.
