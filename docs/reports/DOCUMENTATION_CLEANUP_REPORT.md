# Documentation Cleanup — 2026-11-30

Scope: DOCUMENTATION_ONLY. No source, UI, data or business behavior changes.

## Before / after

Before: 11 movable Markdown specifications/reports at Root, three fixed Root HTML report outputs; docs/ held architecture, Bag HTML reports and mapping inputs together.

After: docs/README.md → standards/, components/, master-table/, modules/manufacturing-execution/{bag-list,bag-weighing,print-rejections,return-management}/, reports/, templates/. Root retains AGENTS.md, README.md, CHANGELOG.md and fixed report outputs. No duplicate component or application architecture created.

## Moved documents

| Before (repository relative) | After (repository relative) |
| --- | --- |
| `MASTER_LAYOUT.md` | `docs/standards/MASTER_LAYOUT.md` |
| `UI_SPECIFICATIONS.md` | `docs/standards/UI_SPECIFICATIONS.md` |
| `PAGE_REDESIGN_STANDARD.md` | `docs/standards/PAGE_REDESIGN_STANDARD.md` |
| `SHARED_COMPONENTS.md` | `docs/components/SHARED_COMPONENTS.md` |
| `MASTER_TABLE_CHECKLIST.md` | `docs/master-table/MASTER_TABLE_CHECKLIST.md` |
| `MASTER_TABLE_PLAYGROUND.md` | `docs/master-table/MASTER_TABLE_PLAYGROUND.md` |
| `PRINT_REJECTIONS_PAGE.md` | `docs/modules/manufacturing-execution/print-rejections/PRINT_REJECTIONS_PAGE.md` |
| `ADVANCED_FILTER_UI_REPORT.md` | `docs/reports/ADVANCED_FILTER_UI_REPORT.md` |
| `CONDITIONAL_FORMATTING_REPORT.md` | `docs/reports/CONDITIONAL_FORMATTING_REPORT.md` |
| `MASTER_TABLE_V12_REPORT.md` | `docs/reports/MASTER_TABLE_V12_REPORT.md` |
| `SMART_CELL_PREVIEW_REPORT.md` | `docs/reports/SMART_CELL_PREVIEW_REPORT.md` |
| `docs/MODULE_ARCHITECTURE.md` | `docs/modules/MODULE_ARCHITECTURE.md` |
| `docs/BAG_FIELD_MAPPING.html` | `docs/modules/manufacturing-execution/bag-list/BAG_FIELD_MAPPING.html` |
| `docs/BAG_FIELD_TEST_REPORT.html` | `docs/reports/BAG_FIELD_TEST_REPORT.html` |
| `docs/BAG_NESTED_TABS_TEST_REPORT.html` | `docs/reports/BAG_NESTED_TABS_TEST_REPORT.html` |
| `docs/BAG_TOOLBAR_TEST_REPORT.html` | `docs/reports/BAG_TOOLBAR_TEST_REPORT.html` |

All sixteen existing files moved without deleting their content. Documentation path references were updated where affected. Original files and starting Git status/hashes are backed up outside the repository at `/tmp/sevago-doc-cleanup-20261130/`. Existing modified and untracked work is preserved.

## New documentation / reading guidance

- docs/README.md: task-based index, authoritative document owners and retained dependencies.
- docs/standards/DEVELOPMENT_CONTRACT.md: complete pre-cleanup detailed AGENTS contract retained as its source; introductory reading guidance updated only. Root AGENTS.md now provides minimal mandatory safeguards and scoped reading links.
- docs/templates/PAGE_REDESIGN_TEMPLATE.md: page-specific fields only, no copied layout/table specification.
- Module/page directory indexes added for Manufacturing Execution, Bag weighing and return management. Return management has no existing spec; its index explicitly says so.
- docs/reports/DOCUMENTATION_MOVES.json: exact move mapping; this cleanup report.

AGENTS.md, Root README.md, the relocated Page Redesign Standard and affected Markdown cross-references now use the new paths. PAGE_ONLY reads the page standard plus page spec; GLOBAL_SHARED reads affected component sections; MODULE_ONLY reads its module documents. Reports/backups/changelog are not mandatory context.

## Kept in place for dependencies / ownership

- TEST_REPORT.html, MODULE_TEST_REPORT.html, MASTER_LAYOUT_TEST_REPORT.html: tests/build_report.py, tests/build_module_report.py and tests/build_master_report.py generate these exact Root paths. Scripts untouched.
- docs/bag-field-mapping.json: tests/bags-page.cjs and tests/bag-fields.cjs read this exact path. docs/figma-bag-header-tree.json stays adjacent as related audit input.
- tests/*results.json: test-owned outputs retained byte-for-byte. No result migration or historical report overwrite.
- src/vendor/README.md and assets/playground/README.md remain with their owning source/assets.
- src/, assets/, tests/, previews/, backups/, .figma/, app.js, asset-manifest.js, build.py, index.html, SEVAGO_Advanced_Data_Table.html, styles.css and .gitignore untouched in content/location (where present).

## Existing inconsistencies — no policy or behavior change

- Root README has historical descriptions of one-tag +N display, older preview close behavior and always-enabled virtualization; current component/UI specifications document newer behavior. Historical text preserved; use owning component/current UI spec rather than README history for implementation.
- docs/modules/MODULE_ARCHITECTURE.md includes earlier phases describing other Manufacturing pages as placeholders. These are historical integration notes; the print-rejections page document records its later implementation.
- Existing layout/table summaries occur in several historical standards/contracts. They were preserved rather than silently rewritten. Index defines Master Layout as geometry source, Shared Components as API source, UI Specifications as interaction detail and Master Table Checklist as acceptance/status. New page template and AGENTS do not duplicate those specifications.

## Fresh validation

- Before moves: python3 build.py PASS; node tests/print-rejections.cjs PASS.
- After moves: python3 build.py PASS; node tests/print-rejections.cjs PASS; bag-weighing.cjs with legacy entry on port 6191 PASS.
- Browser smoke: Bag list, Bag weighing, print rejections and Playground; title/row geometry and JS errors checked separately. See final verification below.
- SHA-256 comparison against task-start manifest: protected non-documentation files unchanged, including source, CSS, build/test scripts, assets/data and both generated HTML files. Builds emitted byte-identical artifacts.
- Local Markdown link targets and non-documentation incoming references checked. Fixed dependencies kept in place; no script path changes.
- No Git reset/clean/commit/push, dependency install, API call or deployment.

Final verification: browser smoke PASS for Bag list, Bag weighing, print rejections
(title 56px, rows 36px) and Playground title; no JavaScript errors. All 62 local
Markdown link file targets resolve; the retained README heading anchor matches its
existing section. All 16 move destinations exist and old locations are absent.
Non-Markdown moved HTML documents are byte-identical. All original files outside the
authorized documentation changes match the starting SHA-256 manifest. Existing
Modified/Untracked status is retained; Git may display moved modified files as
Deleted + Untracked until a future user-authorized staging/commit.
