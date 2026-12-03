# SEVAGO Master Table v1.2 — P0 audit and acceptance

Scope: GLOBAL_SHARED. Baseline: working v1.1 including column selection (uncommitted
changes preserved in `/tmp/sevago-before-v12.tgz` and `backups/pre-master-table-v12`).
No prior MASTER_TABLE_CHECKLIST.md existed. This checklist derives from the user's
11-item P0 contract; no P1/P2 features are included.

## Pre-implementation audit

| ID | Feature | Initial classification | Evidence / missing behavior |
| --- | --- | --- | --- |
| P0-01 | Saved Views | PARTIAL | Legacy viewPanel/nameView code exists but no reachable selector; no scoped identities, duplicate/default/schema reconciliation or page size |
| P0-02 | Reset layout | CONFLICT | Existing reset replaces entire config, deleting filters/sorts/groups; separate layout reset required |
| P0-03 | Keyboard navigation | PARTIAL | Arrows/Home/End exist; missing PageUp/Down, Cmd support and Tab exit; descendant input guard incomplete |
| P0-04 | Keyboard range | EXISTING | ID anchor/end, Shift arrows, copy and footer already implemented; retain and regress |
| P0-05 | Column quick filter | MISSING | No header filter action or indicator |
| P0-06 | Column quick sort | PARTIAL | Asc/desc exist; no remove-sort, custom comparator/order or explicit date/null policy |
| P0-07 | Multi sort | PARTIAL | Draft add/remove/apply exists; no priority drag; duplicate choices possible |
| P0-08 | Advanced filters | PARTIAL | Flat AND/OR only; incomplete type operators, no nested groups; draft reset mutates applied quick filters |
| P0-09 | Column management | PARTIAL | Search/show/hide/pin/width exist; no panel reorder/count/required locks or full reset |
| P0-10 | Refresh | CONFLICT | Timer clones initial data rather than reloading page source; no request guard/error preservation |
| P0-11 | Row/column virtualization | PARTIAL | Row virtualization exists; all visible fields rendered horizontally. Benchmark required before column changes |

Phase sequence: A configuration/personalization → B keyboard → C query → D refresh →
E benchmark-driven performance. Run phase-specific browser tests before advancing.

## Final browser acceptance — 2026-11-30

| ID | Final result | Browser acceptance / phase |
| --- | --- | --- |
| P0-01 | PASS | A: full personal View lifecycle, scoped identities, schema migration, transient exclusions |
| P0-02 | PASS | A: layout reset preserves query/filter/sort/group; separate default View reset |
| P0-03 | PASS | B: navigation keys, viewport scroll, input exclusion, native Tab exit |
| P0-04 | PASS | B/E: anchor expansion/contraction, full-value copy including non-DOM cells |
| P0-05 | PASS | C: typed quick filter, shared draft/apply, header indicator |
| P0-06 | PASS | C: quick sort/remove, types/custom order, other conditions retained |
| P0-07 | PASS | C: duplicate prevention, priority drag, comparator, null/stable ties |
| P0-08 | PASS | C: nested AND/OR, typed operators, scope-safe source, draft cancellation |
| P0-09 | PASS | A: search/count/show/hide/pin/reorder/reset and schema locks |
| P0-10 | PASS | D: deduplication, retention, stable IDs, error/retry/last success |
| P0-11 | PASS | E: 10,000 × 50, grouped/pinned, off-DOM copy, drag across windows, flags |

All 15 scenarios in `tests/master-table-v12-all-results.json` were run against the
final build in Chrome headless. PASS applies to this prototype and tested matrix;
production backend integration and other browser engines are UNVERIFIED.

Configuration API and interaction rules: `../components/SHARED_COMPONENTS.md` (v1.2 section).
UI acceptance: `../standards/UI_SPECIFICATIONS.md`. Full regression, measurements and limitations:
`../reports/MASTER_TABLE_V12_REPORT.md`. No historical visual-result JSON is represented as a
fresh v1.2 screenshot comparison.

## Smart Expanded Cell Preview — acceptance extension

| Feature | Result | Real browser evidence |
| --- | --- | --- |
| Fitting value / active row only | PASS | No overlay, checkbox selection or bulk bar |
| Newlines and 2–3 lines | PASS | Full source, down alignment, unchanged scroll/row geometry |
| 30 lines / internal scroll | PASS | 240px cap, wheel containment, direction and active row retained |
| Bottom / constrained body | PASS | Up alignment and larger-side/capped scroll |
| Typed tags/references/custom badges | PASS | All values, no +N subset, custom renderer retained |
| 72px / unbroken text / copy | PASS | Exact width, no horizontal overflow, full 800 characters |
| Dynamic window/container/manual resize | PASS | Live source alignment, visible-source retention |
| Pinned/source hidden | PASS | Scroll alignment; safe dismissal on hiding/removal |
| Range/keyboard/column/outside/Escape | PASS | Correct dismissal, no row actions |
| Shared max height | PASS | 120px option and source reload |
| 50-column virtualization | PASS | Logical source alignment then occlusion dismissal |

Run: `SEVAGO_TEST_URL=http://127.0.0.1:6191 node tests/smart-cell-preview.cjs`.
Shared API/rules: ../components/SHARED_COMPONENTS.md; visual criteria: UI_SPECIFICATIONS.md.
No claim of a new Lark screenshot pixel comparison: this request supplied no new image.

## Conditional Formatting Rule Manager — acceptance extension

| Feature | Result | Browser acceptance |
| --- | --- | --- |
| Typed rule editor / validation / cell-only background | PASS | Number input, required-value validation, unchanged number/link colors |
| Row scope and first-match priority | PASS | Pinned/body/utility/actions; native rule drag changes precedence by stable ID |
| Draft management / palette / Smart Color | PASS | Add/edit/delete/clear, cancel/X/outside, eight swatches and selected state |
| Text / Number / Date / Select / Boolean | PASS | Starts/bounds/overdue/membership/true; invalid reference date hides overdue |
| Selection and Preview | PASS | Active row/range/column/checkbox precedence; exact restoration; white Preview; 36px rows |
| Query and view configuration | PASS | Search/filter/sort/group/scroll preserve rules; layout reset preserves rules |
| Saved Views / migration / isolation | PASS | IDs/colors restored; page/user isolation; hidden fields work; removed fields dropped |
| Popover responsiveness | PASS | Horizontal desktop rows, scrolling body, bounded tablet viewport and fixed footer |
| Column virtualization | PASS | Row rule evaluates field outside DOM; horizontally revealed cell receives same color |
| Common More entry and page isolation | PASS | Rule Manager on Bag weighing; no rule leaks to Bags |

Fresh evidence: tests/conditional-formatting-results.json (10 scenarios, Chrome headless).
Shared matcher retained; no production action/data changes. Cross-browser results remain
UNVERIFIED. See ../reports/CONDITIONAL_FORMATTING_REPORT.md for audit, files and regression evidence.

## Advanced Filter compact popover — UI acceptance extension

| Feature | Result | Fresh browser evidence |
| --- | --- | --- |
| Header / empty / single condition | PASS | Lọc bản ghi, help, no X/divider; no full-width AND/OR or connector for one term |
| Row proportions and progressive logic | PASS | 184px field / 112px operator / fill value, 32px controls aligned; If/AND/OR connectors update and preserve logic |
| Searchable schema fields | PASS | Mouse/search/arrow/Enter/Escape; native hooks retained; grid Search unaffected |
| Nested groups | PASS | Add Group reachable from simple state; compact indentation; independent logic, depth 2; result count unchanged |
| Typed values and Apply validation | PASS | Numeric/date ranges, select membership/Boolean, required values and inverted bounds |
| Draft reset / cancel / counts / Saved Views | PASS | Draft-only reset, Hủy/Escape/outside discard, existing config/count/page restore |
| Column Quick Filter / table geometry | PASS | Shared surface and focused typed value, unchanged row boxes/formatting, 36px rows |
| Many conditions / responsive bounds | PASS | 16-condition Body-only scrolling, stable footer and tablet width/height clamp |
| Near-bottom positioning | PASS | Upward fallback and short-viewport resize bounds |
| Real Bags page | PASS | Searchable assigned-worker field + operation condition; Cancel preserves page scope/status/state |

Evidence: tests/advanced-filter-ui-results.json (10 scenarios, Chrome headless).
The existing operators/matches/matchesFilters/sanitizeGroups/compute functions were
compared against the pre-change archive and remain byte-identical. Regression details:
ADVANCED_FILTER_UI_REPORT.md. No new logic engine or production change.

## Playground audit — 2026-11-30

`MASTER_TABLE_PLAYGROUND.md` records the PAGE_ONLY showcase, fixtures and fresh test
results. Master Table Demo now belongs to [Component](../modules/component/README.md); legacy ERP bootstrap
remains available with `?legacy=1` for old regression suites. One shared controller
is retained across five primary scenario groups. No engine/renderer change.

Newly recorded gaps (not implemented in this scope): standalone Percentage, Time,
Duration, Multiple Users, Icon, Hierarchy and per-row Disabled Action renderers.
Partial findings: 2-decimal numeric display, static avatar image, Multiple Images
`+-1`/`+0` counter, broken-image fallback, invalid value normalization, fixture-based
attachment viewer and formula/lookup display without calculation. Full details and
manual regression cases are in the Playground document. Search is a find/highlight
feature, so no-hit state must not be confused with filter-empty state.

## Adaptive Multi-tag Display — 2026-11-30

Feature ID: CELL-MULTI-ADAPTIVE. Shared renderer: `multiselect`.

- EXISTING / upgraded: real rendered chip/gap/badge measurements replace the old
  fixed first-tag +N rendering. Maximum fitting ordered prefix; correct remaining
  count; no +0; optional long-first-tag ellipsis or badge-only fallback.
- State: ephemeral per-mounted-cell geometry only. No changes to data/schema,
  Saved View format, filters, selection or clipboard source.
- UI: existing tag/badge design and single-line 36px density retained. Preview
  reuses same-width smart typed overlay only for hidden/truncated contents.
- Verification: `tests/adaptive-multi-tags.cjs` and its JSON results cover widths,
  tag count/content edges, real resize, Auto Fit/reset, responsive fill, preview,
  copy, pin/selection/formatting, hide/show, View restore and virtual row recycling.
  Shared preview, conditional formatting, Playground, adaptive width, column
  selection, business and Bag weighing suites are also rerun; see their result files.
- Native Excel application paste and subjective flicker/FPS profiling are not
  claimed as verified by these automated browser checks.

Fresh result: Adaptive Multi-tag 9/9 PASS, Smart Preview 11/11 PASS,
Conditional Formatting 10/10 PASS, Playground 10/10 PASS. Adaptive Width,
Column Selection, Module Business Regression and Bag Weighing also PASS.
Tests use Chrome headless; legacy-root suites use `?legacy=1`, while the adaptive
tag and Playground suites run against the default Playground page. Backup:
`/tmp/sevago-before-adaptive-tags.tgz`. Generated standalone outputs rebuilt and
byte-identical. No module data/schema/page-specific renderer or CSS was changed.

## IMAGE-GLOBAL-PREVIEW — 2026-11-30

Global shared image/gallery portal replaces iframe-local image dialogs. Verify:
full-viewport backdrop including shell, viewport centering, background inert/scroll
lock, aspect ratio and responsive bounds, single-image hidden navigation, multi-image
buttons/arrows/count, X/backdrop/Escape, source focus + active row + scroll restore,
loading/broken image recovery, reduced motion and suspend/destroy cleanup.

Browser suite: `tests/global-image-preview.cjs`, results in the matching JSON.
Additional fresh checks: Playground, Adaptive Multi-tag and Smart Cell Preview.
The historical `grid-acceptance.cjs` was attempted but stopped: it contains obsolete
assumptions (Status filter is a text input, fixed old gallery search counts,
`.tags-preview` popup and old View trigger). It is not reported as PASS. These
unrelated controls/engines are unchanged in this fix; targeted current feature
suites cover their supported replacements. Do not confuse this legacy suite with
the new global image acceptance suite.

Fresh results: Global Image Preview 7/7 PASS (Chrome), Playground 10/10 PASS,
Adaptive Multi-tag 9/9 PASS, Smart Preview 11/11 PASS. Native modal appearance
inspected in `/tmp/sevago-global-image-modal.png`; top-layer backdrop includes the
entire shell. Backup: `/tmp/sevago-before-image-modal.tgz`. Build/syntax checks pass;
`index.html` and `SEVAGO_Advanced_Data_Table.html` remain byte-identical.

## IMAGE-FIXED-LAYOUT — 2026-11-30

Shared modal upgrade: fixed 800×640px responsive frame, 48px viewport margins,
64px Header/Footer, fill neutral Image Stage and contained/centered image. Single,
multiple, Loading and Error use identical layout. Footer space persists when its
navigation is hidden. Counter and navigation tracks are fixed to avoid numeral
width shifts. Arrow/button navigation clamps to endpoints; disabled-button focus
is retained inside the dialog.

Acceptance suite: `tests/fixed-image-modal.cjs` + JSON, comparing exact bounding
rectangles rather than control presence. Regression: `tests/global-image-preview.cjs`
+ JSON, with its old intrinsic-image-box assertion updated to the new contain-stage
contract. No table, schema, data, thumbnail or selection changes. Backup:
`/tmp/sevago-before-fixed-image-modal.tgz`.

Fresh verification: fixed-layout suite 5/5 PASS, global image interaction suite
7/7 PASS (Chrome headless). Rectangles remain identical across all eight ratio /
resolution fixtures and Loading/Error; viewport resizing alone changes the frame.
No horizontal/vertical modal overflow at 1440/1100/650/375px widths. Screenshot:
`/tmp/sevago-fixed-image-modal.png`. Build, JS syntax and identical standalone HTML
checks PASS. No changes to grid algorithms, thumbnails or module fixture data.

## CELL-BARCODE-SCANNABLE — 2026-11-30

- IMPLEMENTED: compact Barcode and QR cell controls, reserved hover action,
  content-only focus, range drag suppression, raw full copy, 36px/72px geometry.
- IMPLEMENTED: schema/table format configuration, offline value-driven SVG encoder,
  white/black symbol, quiet padding, input/format/size errors and no arbitrary scaling.
- IMPLEMENTED: shared 480×480px global preview, exact copy/feedback, opt-in SVG export,
  opt-in caller-owned print callback, no automatic Production/print workflow.
- IMPLEMENTED: common modal portal extracted from Image Preview; native backdrop,
  inert background, scroll lock, close and source state restoration shared by both.
- Software verification: `tests/barcode-preview.cjs` + matching result JSON.
  Independent ZXing round trips Code 128/QR pixels to exact original values and
  checks padding; pointer selection, fixed layout, invalid/empty/long values, SVG
  download, explicit print callback, modal exclusivity and lifecycle are exercised.
- Physical factory scanner: UNVERIFIED. Required manual acceptance: scan the actual
  page payloads/format on the deployed monitor/device at its operational distance,
  orientation, browser zoom, brightness and scanner configuration; confirm exact
  values including leading zeroes. Do not label software decoder success as this test.
- Dependency/source/license/test-decoder setup: `src/vendor/README.md`.
- Backup before implementation: `/tmp/sevago-before-barcode.tgz`.

Fresh browser results: Barcode Preview 7/7 PASS; Global Image Preview 7/7 PASS;
Fixed Image Modal 5/5 PASS; Playground 10/10 PASS; Adaptive Multi-tag 9/9 PASS;
Column Selection 15/15 PASS; Bag Weighing 4/4 PASS; Smart Cell Preview 11/11 PASS.
Decoder cases include Code 128 leading zeroes/punctuation and Unicode QR, with
actual rasterized SVG quiet padding inspected. Actual factory hardware remains
UNVERIFIED. Build, JS syntax and identical standalone HTML checks PASS. Screenshots:
`/tmp/sevago-barcode-preview.png`, `/tmp/sevago-qrcode-preview.png`.

## Multi-value Search — SEARCH-MULTI / 2026-12-01

| Acceptance | Fresh result | Evidence |
| --- | --- | --- |
| Single phrase and 1/12/100/1000 values | PASS | Shared browser suite; scalar UI unchanged |
| CR/LF/tab/comma/semicolon, quoted Excel cells, dedup/trim | PASS | ClipboardEvent captured before input sanitation |
| Leading-zero IDs and exact identifier matches | PASS | 000001 differs from 0000010 in multi mode |
| Value / Cell / record counts and overlapping terms | PASS | Same Cell can satisfy several values, counted once |
| Chip/add/remove/list search/100-row list window | PASS | Real Popover controls, all values remain active |
| Default highlight versus optional result filter | PASS | Explicit menu checkbox; clear preserves other filters |
| Search + filters/sort/group/page navigation | PASS | Crosses page 1 → 24 → 25 using complete source |
| Native Master Table clipboard TSV | PASS | Ctrl/Cmd+C then actual Ctrl/Cmd+V |
| Manual refresh updates cached matches | PASS | Query retained; changed source invalidates hits |
| Searchable column configuration | PASS | Explicit field and searchable:false honored |
| Partial-source missing-value safety | PASS | Unknown terms marked unverified, missing count null |
| Server-side global pagination/search | N/A | No existing server API; remote fetch not implemented |
| Existing demo export integration | PASS | Multi-search exports matching rows; existing permission/scope retained |
| Density/layout and shared interactions | PASS | 32px Search, 36px rows; adaptive/column/v1.2/Playground regression |

Source: [Shared Search specification](../components/SHARED_COMPONENTS.md#shared-multi-value-search--search-multi--2026-12-01).
Fresh evidence: `tests/multi-value-search.cjs` and `tests/multi-value-search-results.json`
(repository-relative paths); [report](../reports/MULTI_VALUE_SEARCH_REPORT.md).
Prior notes describing Search as highlight-only remain historical; optional result
filtering is now an explicit menu choice, with highlight-only still the default.

## PERSON-DISPLAY — Shared Person Cell / 2026-12-02

Scope GLOBAL_SHARED; types Person / Created By / Modified By only. Configuration/data
contract: [Shared Person Cell](../components/SHARED_COMPONENTS.md#shared-person-cell--person-display--2026-12-02).

| Acceptance | Status / fresh evidence |
| --- | --- |
| Avatar + `[MSNV] - Full Name`, source string IDs with leading zeroes | PASS — person-cell suite |
| Per-record photo, Unicode name initials, generic-person fallback, broken-photo recovery | PASS — no row number fallback |
| Name ellipsis before code, avatar retained; 72/120/180/700px, rows 36px | PASS |
| Missing code/name/identity and legacy formatted/plain strings without fabrication | PASS |
| Same-width typed Smart Preview, including a name with zero visible width | PASS |
| Search by name/ID; multi-ID exactness; no object serialization | PASS |
| Typed filter equality/membership/contains/empty and option labels | PASS |
| Cell/range/column full-value copy | PASS |
| Sort/group/Conditional Formatting/Saved View integration | PASS |
| Manual resize/Auto Fit/keyboard/pins/virtualization/refresh | PASS |
| Group and ordinary Text remain excluded | PASS |
| Complete Component fixtures and missing-data/photo edge cases | PASS |
| Upstream API employee identity completeness | UNVERIFIED — no Production API changed |

Runner and fresh results: `tests/person-cell.cjs`, `tests/person-cell-results.json`.
Developer handoff: `docs/handoff/SEVAGO_Master_Table_Handoff.html` has matching Person
rules/checklist entries and embeds the newly built current app. Existing Dev tick
state remains identity-keyed; newly added checklist entries start unchecked.

## SUMMARY-ROW — Shared Summary Row / 2026-12-03

Audit: no Summary / total row existed in the shared engine; only unused legacy config keys
`aggregate` / `scope` (never rendered) and group-row counts. Implemented once in
`src/grid.js` + `src/grid.css`; no second table, no page-specific logic.

| Check | Status |
| --- | --- |
| `showSummary` default false; `summary` alone / Number columns never show it; existing pages unchanged (no tfoot / class / space) | PASS |
| `<tfoot>` under body, above Pagination; 36px; `#E4EEEC`; 600 | PASS |
| Cells keyed by Column ID; aligned with header after resize / reorder / hide / pin / virtual columns | PASS |
| No checkbox, row number, actions; not selectable / copyable; keyboard stays on records | PASS |
| SUM / COUNT / AVG / MIN / MAX / Custom / None; no implicit numeric sum | PASS |
| Scope Page / Filtered / All stated in label and titles | PASS |
| Partial (server-side) data: provider aggregate only, else `—` | PASS |
| Filter, Search, Group By, Pagination, Manual Refresh recompute | PASS |
| Sticky Bottom; last record not hidden; focused row scrolled above | PASS |
| Empty / Loading readable above the state message | PASS |
| Master Table Demo → Table Features → Summary Row with Demo Controls (Show default OFF / Sticky / Label / Summary Columns / Aggregation / Scope / Empty-Loading); 5 primary tabs unchanged | PASS |
| OFF removes the row with no leftover space (−36px exactly) | PASS |

Evidence: `tests/summary-row.cjs` → `tests/summary-row-results.json`.
