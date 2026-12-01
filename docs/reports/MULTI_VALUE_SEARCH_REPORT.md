# Shared Multi-value Search — implementation and verification

Date: 2026-12-01. Scope GLOBAL_SHARED; test page Master Table Demo.

## Audit and change

Existing Search found/highlighted Cells over the entire ordinary-filtered client-side source, not just current pagination page. Clipboard copied full values as TSV. Browser single-line input discarded row separators before the prior input handler. Search had one scalar query, visible-column/field scope, cross-page hit navigation and no result-filter option.

Extended the same shared pipeline: clipboard parser, string-preserving OR search, exact identifier matching, compiled multi-pattern text matching/cache, compact chip/value manager and optional Search Menu result filtering. Default scalar/highlight behavior retained. Saved Views and row/cell/column selections remain separate.

Scope clarification: client-side source completeness is explicit. No existing server-pagination API was found. A partial-source flag reports unobserved values as unverified; it does not implement remote page fetching or claim global server search. No Production API or backend changes.

## Changed files

- src/grid.js: shared Search pipeline, query state, match cache, source-refresh invalidation, metrics, Popover, keyboard/clipboard integration and read-only getSearchRows API.
- src/grid.css: compact chip and value-manager styles only, no density/layout/token changes.
- src/modules/bags-page.js and print-rejections-page.js: tiny export compatibility branches use getSearchRows only in multi mode. Existing single export logic, eligibility and business scope preserved.
- tests/multi-value-search.cjs and results JSON; existing regression result JSONs updated by actual executions.
- Shared Components, UI Specifications, Master Table Checklist, Playground documentation, docs index, Changelog and this report.
- Generated index.html and SEVAGO_Advanced_Data_Table.html rebuilt by build.py. build.py itself was not edited by this task.

## Fresh browser validation

- PASS: Playground: 1/12/100/1000 clipboard values, fixed search height, OR and distinct metrics
- PASS: Popover manages values, per-value/cell/record metrics, paging and optional filtering
- PASS: Identifier exactness/leading zeroes, duplicate cells/records, delimiters, overlaps and phrases
- PASS: Previous/Next crosses pagination; filter/sort/group and clear preserve ordinary filters
- PASS: Native Master Table copy/paste and 1000-code performance across all loaded pages
- PASS: Manual refresh invalidates cached search matches without clearing the query
- PASS: Partial-source safety reports unknown instead of nonexistent
- PASS: Existing demo export scope consumes multi-search matches only

Actual XLSX ZIP/XML validated: one header plus exactly DEMO-TCIN-00001 and DEMO-TCIN-00002 after multi-search. Native Master Table copy/paste and native single-value paste tested with Chrome clipboard. Excel-style quoted TSV/CSV tested via ClipboardEvent data; the Excel application itself was not controlled.

Manual screenshots reviewed: /tmp/sevago-search-playground-multi.png, /tmp/sevago-search-values.png. Search remains 320px × 32px; data rows 36px. Popover is the existing shared anchored component.

## Performance measurements

Chrome headless on the development machine. Single fresh wall-clock Playwright measurement per case, including event handling/render/navigation and browser protocol overhead; not a hardware-independent SLA or pure CPU benchmark.

| Source / scope | Values | End-to-end ms |
| --- | ---: | ---: |
| Playground 60 rows / 50 columns | 12 | 241 |
| Playground 60 rows / 50 columns | 100 | 238 |
| Playground 60 rows / 50 columns | 1000 | 288 |
| 1202 rows / code column | 1 | 16 |
| 1202 rows / code column | 12 | 17 |
| 1202 rows / code column | 100 | 17 |
| 1202 rows / code column | 1000 | 20 |

Before-upgrade 1000-value benchmark: N/A (feature absent). No fabricated before/after speedup. A compiled Aho-Corasick text matcher plus exact-value lookup avoids scanning each Cell once per value. Pagination navigation reuses cached results. This does not benchmark an unknown remote source.

## Fresh regression results

- python3 build.py: PASS; generated standalone files identical.
- master-table-playground.cjs: PASS (including 60/1200/10000 and 50-column existing scenarios).
- adaptive-width.cjs: PASS.
- column-selection.cjs: PASS.
- master-table-v12.cjs all: PASS (15 P0 cases); phase D rerun after cache refresh integration: PASS.
- returns-page.cjs and print-rejections.cjs: PASS.
- module-business-regression.cjs: PASS (including Planned Order and legacy detail/read-only behavior).
- grid-ui-refinements.cjs: PASS (16 cases).
- Legacy suites use SEVAGO_TEST_URL=http://127.0.0.1:6191/?legacy=1; current-page suites use the default entry on port 6191.

## Preservation / limitations

Task-start modified build.py, manufacturing-execution.js, generated artifacts and untracked factory-monitor-2 source files were preserved. build.py and manufacturing-execution.js match the task-start backup byte-for-byte. Factory Monitor 2 files were not edited. Existing generated outputs necessarily include these pre-existing local build inputs; they were not reverted.

Backup: /tmp/sevago-multi-search-checkpoint/. No commit, push or deployment.

Server-side global source querying remains N/A until an API is supplied. Integrators must pass search.sourceComplete=false for incomplete sources and implement global authorized search before marking a missing value as checked. “Not found” in the complete prototype is scoped to the currently filtered/page-authorized source, not existence elsewhere in Production.

Reference/API source: [Shared Components](../components/SHARED_COMPONENTS.md#shared-multi-value-search--search-multi--2026-12-01).
