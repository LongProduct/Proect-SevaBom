# PERSON-DISPLAY — delivery / 2026-12-02

GLOBAL_SHARED. Default Person, Created By and Modified By renderer now uses
Avatar + `[MSNV] - Full Name`. Shared contract:
[Shared Person Cell](../components/SHARED_COMPONENTS.md#shared-person-cell--person-display--2026-12-02).

## Change scope

- `src/shared-person.js`: pure normalization/format/terms/fallback/render helpers.
- `src/grid.js`: existing renderer, raw/copy/query/typed choice/sort/overflow paths use
  those helpers. No replacement engine; records and table states remain independent.
- `src/grid.css`: Person-only avatar/identity layout and typed expanded preview rules.
- `src/modules/playground-data.js`: structured fictional identities, explicit missing
  parts, broken/missing photos, long names. Same 50 field keys / 35 renderer types.
- Two reused local demo portrait assets + provenance in `assets/playground/README.md`.
- `build.py` embeds the helper before the grid and local portraits with fixtures.
  Both generated standalone app files are rebuilt identically.
- Shared Component/UI/checklist/Playground documents and the standalone Developer
  Handoff are updated. Its reproducible builder/template now live in
  `docs/handoff/tools/build_master_table_handoff.py` and
  `docs/handoff/tools/master_table_handoff.template.html`.
- `tests/person-cell.cjs`: targeted behavior/integration suite, not just button checks.
  `tests/returns-page.cjs` only gains visibility/resize settling waits before geometry
  assertions; no application navigation behavior was changed to accommodate the test.

## Fresh browser verification

Chrome headless, local server `http://127.0.0.1:6191`; existing tests use
`SEVAGO_TEST_URL` where their defaults differ. Old column-selection/adaptive suites
use documented `?legacy=1` bootstrap so their first-frame selectors target the
intended fixtures instead of the mounted Playground iframe.

| Suite | Fresh result |
| --- | --- |
| Person Cell | 15 PASS / 0 FAIL |
| Master Table Playground | 10 PASS / 0 FAIL |
| Column Selection | 15 PASS / 0 FAIL |
| Smart Expanded Cell Preview | 11 PASS / 0 FAIL |
| Conditional Formatting | 10 PASS / 0 FAIL |
| Multi-value Search | 8 PASS / 0 FAIL |
| Adaptive Width | 9 scenarios PASS |
| Advanced Filter UI | 10 PASS / 0 FAIL |
| Returns Page | 3 integration groups PASS |
| Standalone Developer Handoff | 17 PASS / 0 FAIL; latest snapshot focused offline recheck PASS |

Named JSON evidence remains under `tests/*-results.json`; Returns logs are from its
fresh runner. Person suite includes real photo load, delegated error fallback,
Unicode initials without ordinal digits, aliases/legacy/missing identity, 72–700px
widths, typed same-width preview, full source copy, search/filter by ID/name,
conditional formatting/group/sort/views, virtual rows, refresh and real business
page inheritance. It verifies print-rejection worker remains ordinary Text.

The new standalone handoff embeds this build, adds 17 Person-specific checklist
items, updates the three Person renderer entries and keeps existing checklist IDs
and browser tick storage. Newly added IDs start unchecked. Standalone/offline checks
are recorded in its embedded audit block, independent of Dev's own checklist marks.

## Preserved behavior / limitations

Rows remain 36px, minimum data width 72px; group/text cells, header/sidebar/tabs,
existing engine interactions and business page records/routes/actions are unchanged.
Old name-only values keep their actual names and a letter/silhouette fallback. They
never acquire a fabricated employee code or name. Backends must supply a string
employee ID to preserve zeroes; a numeric upstream value cannot restore lost digits.

At extremely narrow widths, a complete code plus 25px avatar and padding may not
fit physically. Names truncate first; code ellipsis is the last resort, with full
preview/copy. This does not change the global minimum or row density.

No Production API, real employee directory or identity/permission resolver is added.
Factory Monitor 2 pre-existing/concurrent work is not edited or certified here.
Checkpoint: `/tmp/sevago-person-cell-20261202/` contains initial hashes/status and a
backup of the edited core/doc files. No commit/push/deploy was performed.
