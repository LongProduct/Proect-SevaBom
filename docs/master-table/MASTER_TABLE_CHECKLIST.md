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
`+-1`/`+0` counter (fixed by Update 33 adaptive `+N`), broken-image fallback, invalid value normalization, attachment viewer (replaced by
the Update 33 Attachment Cell System) and formula/lookup display without calculation. Full details and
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


## Update 01 — Shared Master Layout Padding, 2026-12-07

| Acceptance | Result | Fresh evidence |
| --- | --- | --- |
| Shared Data Layout uses `0 8px 8px` at every breakpoint | PASS | Five data pages × 1440/800/390px; one shared `src/shell.css` rule |
| Table fills the additional space without column-state changes | PASS | Few-column table 1170→1186px; scroll viewport height 648→656px; adaptive suite 9/9 |
| Header, Sidebar, title/tabs, Toolbar and Cell metrics retained | PASS | Before/after computed styles; row height 36px; aligned headers/body |
| Specialized Factory layouts / placeholder preserve their insets | PASS | Both Factory pages and Workers × three widths, after visiting data pages |
| Shared layout/grid/business/Bag/Sidebar/Factory regression | PASS | 12 suites, 110 groups; no failed group |
| Specifications and standalone HTML handoff refreshed | PASS | Master Layout, UI Specifications, shared component contract, generated handoffs and fresh portal validation |

Evidence: [measurements and regression](../handoff/validation-artifacts/main-content-padding/),
[implementation report](../reports/MASTER_LAYOUT_PADDING_UPDATE_01_20261207.md).
Chrome headless only; existing legacy suites use their test-only `?legacy=1` bootstrap.
No API, business-data or page-specific styling changes.


## Update 02 — Shared Page Title / H1, 2026-12-07

Historical Update 02: title area40 / text16, superseded by Header56 in Updates 07/08;
family, weight and color remain unchanged.
Vertically centered, zero margin/padding, no gap to visible Tabs/Table; hidden tabs
reserve no space. Master Table Demo, MES and config-driven shared titles use one
shell rule. Independent iframe/page-owned headings remain unchanged.

Fresh verification: 24 page/viewport states + 5 tab/configuration cases; final
application regression 130 PASS / 0 FAIL; HTML handoff 24 PASS / 0 FAIL. Original
adaptive-width timing failures and the test-wait correction are retained explicitly.
[Report](../reports/MASTER_LAYOUT_TITLE_UPDATE_02_20261207.md),
[evidence](../handoff/validation-artifacts/page-title-update02/).


## Update 03 — Shared Table Content & Toolbar spacing, 2026-12-07

- Content padding: 8px; Toolbar margin: `0 0 8px`; one shared Table Engine stylesheet.
- Toolbar 32px, grouped band 24px, header/row 36px, footer 48px and Cell padding retained.
- Shared iframe tables gain 8px of horizontal viewport and 16px of vertical viewport;
  adaptive widths/flex sizing fill available space without stored-width changes.
- 21 before/after states pass at 1440/800/390px, including legacy grid and Factory 2.
- Fresh matrix: 157 PASS; 6 existing legacy failures match the pre-change checkpoint.
  No new failed assertion after updating the intentional table-spacing geometry check.
- Both HTML handoffs rebuilt; portal/interactions 24 PASS / 0 FAIL.

[Report](../reports/TABLE_SPACING_UPDATE_03_20261207.md),
[evidence](../handoff/validation-artifacts/table-spacing-update03/).


## Update 04 — Shared Primary Tabs height, 2026-12-07

Primary container and items: 44px, item padding `10px 16px`; unchanged font, horizontal
sizing, colors, border, active/hover/selected and keyboard behavior. Secondary Tabs
remains 56px / items 32px. No added H1→Primary→following content gap; hidden tabs
reserve no height. Table viewport gains 4px when Primary is visible.

Fresh measurements: 24 page/viewport states, 5 interaction states, 3 tab visibility
cases. Relevant application regression: 107 PASS / 0 FAIL after updating the old
Bag Toolbar height assertion to the explicitly requested 44px.
[Report](../reports/PRIMARY_TABS_UPDATE_04_20261207.md),
[evidence](../handoff/validation-artifacts/primary-tabs-update04/).


## Update 05 — Shared Secondary Tabs padding, 2026-12-07

Secondary container: 48px / 8px padding; full width. Item: unchanged 32px,
`6px 12px` padding, 10px gap, typography/radius/border/interaction states. Primary
remains 44px. Hidden Secondary reserves 0px; visible Secondary releases 8px for the
table. Toolbar starts after only the existing 8px Table Content inset.

Fresh relevant regression: 107 PASS / 0 FAIL, including updated 48px/8px Bag nested-tab
geometry, retained keyboard/full-width checks, 24 page/viewport states, 5 interaction
states and 3 tab visibility cases.
[Report](../reports/SECONDARY_TABS_UPDATE_05_20261207.md),
[evidence](../handoff/validation-artifacts/secondary-tabs-update05/).


## Update 12 — Shared Table Footer & Pagination, 2026-12-07

| Check | Status |
| --- | --- |
| Footer 40px border-box, padding 8px, full width on every Master Table page and the legacy grid | PASS |
| Pagination area / page buttons / Page Size 24px, all content vertically centered | PASS |
| Record Count left, Pagination right; typography, colors and control widths unchanged | PASS |
| Table viewport +8px; no gap above the footer; nothing clipped | PASS |
| Page navigation, Page Size, Record / Range Count and row selection bar unchanged | PASS |
| 1728 / 1440 / 800 / 390px; classic scrollbars do not clip controls | PASS |

Evidence: `tests/shared-footer-update12.cjs`; [report](../reports/TABLE_FOOTER_UPDATE_12_20261207.md).

## Updates 06–08 — Shared Toolbar and Page Header, 2026-12-07

- [x] Canonical compact tool order; 32px controls, 16px Symbols, gap8, divider24, margin8.
- [x] Separate Saved Views with original storage/create/manage/default safeguards.
- [x] Headerless More: configured formatting/export, divider, table-layout reset only.
- [x] Existing Refresh with busy/error/retry, no configuration/data loss.
- [x] Date/status shortcuts use Advanced Filter Apply/Cancel; missing dates explicit.
- [x] Component-only role/display controls stay in Demo Controls.
- [x] Page business actions moved once, preserving original DOM/callback/guards.
- [x] Shared Page Header Hug/default48,padding8/0 (HOTFIX2026-12-15,one shared size rule), semantic H1 font16/24, Scope/actions32.
- [x] Four optional-slot variants in Component Layout Test; title/scope gap12, actions gap8.
- [x] Bag page Scope beside H1; existing permissions/draft/Apply and authorized data preserved.
- [x] Selection Bar/Row Actions, 36px rows, shared tabs44/48 and spacing8 preserved.

Fresh checks and any baseline failures are recorded in the
[Toolbar implementation report](../reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md)
and [Header implementation report](../reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md).
Update 08 supersedes the earlier title-area40 requirement; historical milestone results
above remain labelled with their original dates.

## Update 13 — Page Header & Toolbar alignment, 2026-12-07

| Check | Status |
| --- | --- |
| Page Header 48px, padding 8px 0, Title 16px, Scope / Action 32px, vertically centered | PASS |
| Four Header variants keep their slots | PASS |
| Demo Controls: one original button in the Header Action Slot, every function works (also as Viewer) | PASS |
| Left Group / Right Group order; Right Group flush with the table edge at 1728 / 1440 / 1024 / 768px | PASS |
| Toolbar 32px, controls 32px, gap 8px, margin-bottom 8px, Search 320px | PASS |
| Filter, Sort, Group, Search, Columns, Saved Views, More, Rule Manager popovers inside the viewport, 1728–390px | PASS |
| Long Saved View name does not push the Right Group out | PASS |

Evidence: `tests/shared-header-toolbar-update13.cjs`; [report](../reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).

## Update 14 — Table Footer padding, 2026-12-07

| Check | Status |
| --- | --- |
| Footer padding `8px 0 0` (supersedes 8px in Update 12), height 40px, full width, every Master Table page and the legacy grid | PASS |
| Record Count at the left table edge, Pagination / Page Size at the right table edge | PASS |
| Content centered in the 32px area; controls 24px; nothing clipped; pagination functions unchanged | PASS |

Evidence: `tests/shared-footer-update12.cjs` (updated), 1440 / 800 / 390px;
[footer report](../reports/TABLE_FOOTER_UPDATE_12_20261207.md#update-14--padding).

## Update 15 — Adaptive Row Actions, 2026-12-07

| Check | Status |
| --- | --- |
| 0 / 1 / 2 / 3 / 4 / many actions; 1 or 2 Primary Actions; More only with overflow | PASS |
| Row 36px, button 28px, icon 16px, gap 4px, inset 8px; width 46 / 76 / 108px, uniform | PASS |
| Sticky right, empty header label, no resize / reorder / column panel entry | PASS |
| Permission, Visible, Disabled and Priority per record; role change applies immediately | PASS |
| More Menu: icon + label, destructive last after divider, keyboard, focus return | PASS |
| Menu inside the viewport at 1440 / 1024 / 768 / 390px, opens upward on the last rows | PASS |
| Cell / range / column / row selection and copy unaffected | PASS |
| 50-column virtualization and Summary Row aligned | PASS |
| Business pages: same single action, width and callback | PASS |

Evidence: `tests/shared-row-actions-update15.cjs`; [report](../reports/ROW_ACTIONS_UPDATE_15_20261207.md).

## Update 16 — Shared Table Export, 2026-12-07

| Check | Status |
| --- | --- |
| Toolbar button 32px / icon 16px between Refresh and More; no export in More | PASS |
| Real XLSX and CSV content for filtered, searched, selected and all records; visible / all columns | PASS |
| Page on / off, role, formats, excluded columns | PASS |
| Print Rejections list export moved from Header to Toolbar, file byte-identical; Bag business export unchanged | PASS |
| Typed Excel cells, server-side export | NOT IMPLEMENTED |

Evidence: `tests/shared-table-export-update16.cjs`; [report](../reports/TABLE_EXPORT_UPDATE_16_20261207.md).

## Updates 17 / 17.5 — Column Filter & Advanced Filter sync, 2026-12-07

| Check | Status |
| --- | --- |
| Opened from the column menu → Lọc theo [Tên cột] (17.5) | PASS |
| Primary icon beside the label only while a filter is applied; none in default, hover, selected or open state (17.5) | PASS |
| Icon causes no column width, label, pin, sort or dropdown shift (17.5) | PASS |
| Cancel, Escape and outside click keep the applied filter | PASS |
| Clear, select all / none, value search, checkbox, record count, cancel / apply | PASS |
| One shared condition per column, no duplicate; count and Advanced Filter updated | PASS |
| Edit / delete in Advanced Filter updates the Column Filter | PASS |
| Several values and columns; clearing one column keeps the others | PASS |
| AND / OR and groups preserved | PASS |
| Empty, date, number, tags, person, checkbox values | PASS |
| Saved Views, record count, pagination, Export; multi-value search unchanged | PASS |
| Column selection, resize, reorder, context menu | PASS |
| Demo, Bags, Bag Weighing, Print Rejections, Returns | PASS |

Evidence: `tests/shared-column-filter-update17.cjs`; [report](../reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Filter First Column Menu, 2026-12-26 (shared default, Released 2026-W53)

| Check | Status |
| --- | --- |
| One click to the filter; Filter Area open by default; sort, pin, fit, reset and hide kept | PASS |
| Draft / applied separated; Apply, Cancel, Escape, outside click, Clear | PASS |
| Collapse and reopen keep the draft; not stored | PASS |
| Text, Status, Person, Boolean, Multi Select, Number, Currency, Date, Date Time; unsupported column | PASS |
| 200 / 1.000 / 10.000 values: wheel scroll, search, selection kept | PASS |
| Sync with Advanced Filter, Saved Views, List Overview; OR groups preserved | PASS |
| 1920 / 1440 / 1366 / 1024×600 / 390: inside the viewport, every action reachable; frozen column | PASS |
| Keyboard and focus return | PASS |
| No move / group entry; one divider, none at the end | PASS |
| Selection, sort, pin, fit, reset, hide, header click; no layout shift | PASS |
| Header drag & drop, move and column group in Quản lý cột, Toolbar Group By | PASS |
| Default on; `filterFirst:false` keeps the former menu | PASS |
| Every module page with a table, its tabs and first record page; multi-level tables | PASS |
| Visible column before a pinned column opens its menu | PASS |

Evidence: `tests/filter-first-column-menu.cjs`, `tests/column-menu-global-regression.cjs` (re-run 2026-12-28 for the W53 release: 16/16, 42 pages PASS). Screen readers and real touch devices were not tested.

## Update 18 — Adaptive Tag / Badge ellipsis, 2026-12-07

| Check | Status |
| --- | --- |
| Status, Priority, Single Select, Label, Group, Multi-select: hug, shrink, ellipsis, full padding at 72–360px | PASS |
| Updates during a column drag, both directions | PASS |
| Shortened Tag opens the Smart Preview; complete Tag does not | PASS |
| Copy, Search, Column Filter and Export use the full value | PASS |
| Tag 24px, row 36px, radius, typography and `+N` unchanged | PASS |
| Bags, Print Rejections, Returns | PASS |

Evidence: `tests/shared-tag-ellipsis-update18.cjs`; [report](../reports/TAG_ELLIPSIS_UPDATE_18_20261207.md).

## Update 19 — Shared Table Loading State, 2026-12-07

| Check | Status |
| --- | --- |
| Spinner 40px / 4px / round cap, colors, 1.2s linear rotation; text 13px / 400; gap 8px | PASS |
| Centered in the Table Body, also with group header, Summary Row, 1024 / 768px and a short table | PASS |
| Page Header, Tabs, Toolbar, Column Header and Footer unchanged while loading | PASS |
| Old icon and "Đang mô phỏng tải dữ liệu local" removed | PASS |
| Refreshing keeps rows, selection and scroll; Refresh icon spins | PASS |
| Table without records: loading, error, retry | PASS |
| Same component on Bags, Bag Weighing, Print Rejections, Returns and configured pages | PASS |

Evidence: `tests/shared-loading-update19.cjs`; [report](../reports/TABLE_LOADING_UPDATE_19_20261207.md).

## Update 21 — Shared Table Search, 2026-12-07

| Check | Status |
| --- | --- |
| 320 × 32px, 13px text, 16px icons, padding 8px, radius 6px; container focus border; no layout shift | PASS |
| Bags: paste 5 → 5, 5 more → 10, duplicates → 10, delete one → 9, delete selected, undo, unknown code, clear | PASS |
| Select / deselect all, replace, delete unmatched, long list scrolls inside | PASS |
| Exact OR, leading zeros, extra spaces, quoted Excel cells | PASS |
| Contains / exact / multiple / scope; configured Search Fields | PASS |
| AND with filters; clear keeps filters, sort, group, columns and view | PASS |
| All pages searched; page 1 after a change; record count, pagination and Export follow | PASS |
| No Search Results State | PASS |
| Paste never changes a Cell | PASS |
| Demo, Bags, Bag Weighing, Print Rejections, Returns; 1440 – 390px | PASS |
| Production multi-value search API | NOT AVAILABLE |

Evidence: `tests/shared-search-update21.cjs`; [report](../reports/TABLE_SEARCH_UPDATE_21_20261207.md). Supersedes the highlight-only rules of SEARCH-MULTI.

## Update23 — Shared Pagination dimensions, 2026-12-08

- [x] First/Previous/page-number/Next/Last fixed24×24px, flex-shrink0, min/max24.
- [x] Icons16px; button and group gaps4px; labels/icons centered both axes.
- [x] Page Size outer24px, hug width, existing50/100/Show All options.
- [x] Footer40px / padding8px 0 0, colors/radii/states and engine callbacks preserved.
- [x] Responsive/overflow, disabled/empty/active, navigation/search/filter and offline handoffs.

[Fresh results and limitations](../reports/PAGINATION_SIZE_UPDATE_23_20261208.md).


## UPDATE 27 — Column Management V2, 2026-12-08

| Acceptance | Validation |
|---|---|
|280px panel,32px Search,36px rows,28px controls,16px symbols,222px More | Computed browser dimensions |
|Eye/Eye Off, no checkbox/inline width;pin/required/type/tooltip states | Actual shared panel and schema fixtures |
|Per-column pin,width,fit,reset,up/down;global/footer actions | Real Column State and Header Context Menu |
|Groups:expand/collapse,partial,show/hide,child reorder,whole-group drag | Immutable schema groups;locked positions retained |
|Native drag preview/drop indicator/source opacity/edge auto-scroll | Playwright mouse/native drag |
|Query/filter/sort/group/page/selection/source preservation | Before/after snapshots and source equality |
|Saved View Save/Apply/remount reconciliation | Existing persistence API |
|4/50/56 columns,required/pinned/fixed cases | Module Component controls and real Bag56 |
|Responsive and owned menu cleanup;offline Handoff |390/768/1024/1440px and local file |

[Fresh results and pre-existing regression limitations](../reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md).


## HOTFIX 27.1 / UPDATE 28 — Column Structure / Multi-level Header

| Acceptance | Fresh coverage |
|---|---|
| Flat Header ↔ Flat List;no Cell Type/category groups | Default Demo and schema metadata opt-out |
| Genuine business groups retained | All Shared Table pages;Bag56 default groups |
| Create/Rename/Ungroup;Add/Move/Remove field | Real More menus and live Header |
| Group/child drag;hidden member positions | Native gestures,canonical structure/order |
| Required groups/fixed column protection | Schema flags and legacy View reconciliation |
| Single36 / Group23+Leaf36=59 / Row36 | Computed geometry,native rowspan/colspan |
| Width/visibility/pin/reorder;sticky and virtual56×1200 | Child-track sums,alignment,scroll/windowing |
| Group collapse independent of Table;all hidden removes Header group | Shared state and59↔36 transitions |
| Search/filter/sort/row grouping/selection/source/schema unchanged | Before/after snapshots and equality |
| Saved Views + Reset | Save/Apply/new instance/legacy View/default restore |
| Responsive/no backdrop;same one Table instance |390/768/1024/1440px |

[Tests and limitations](../reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md).

- Real390px application (expanded Sidebar):280px Column popup and222px group form
  use an owned application portal; labels/Footer usable; create-group works; module
  navigation cleans it up; resizing promotes the same panel and keeps Search.
- Group pin actions and membership keep one frozen group boundary; fully pinned
  groups suspend together when too wide, with stored pins retained.
- Canonical legacy order and the additive shared structure API agree with Header/
  panel; view state is kept separate from unchanged business schema and Row Grouping.


## HOTFIX 27.2 — Toolbar Floating Popover

- [x] One live-anchor placement controller for Filter, Sort, Row Group, Columns, Saved Views, More.
- [x] Bottom Start /4px offset; Shift/Flip; available-height internal scrolling.
- [x]280px Column Management; original dimensions, callbacks and view state.
- [x] Active trigger; toggle/outside/Escape; owned submenu Escape priority; no backdrop/flow shift.
- [x] Desktop/mobile application Portal, resize/content/scroll tracking and suspend cleanup.

Fresh evidence: `tests/shared-toolbar-popover-hotfix272.cjs` and
[report](../reports/TOOLBAR_POPOVER_HOTFIX_27_2_20261208.md).


## UPDATE29 — Page Header Actions

- [x] Header48px, semantic Title16px, controls32px/hug/padding6x12/icons16/gap8.
- [x]0/1/2/3/5 actions; max2 direct and1 Primary; ordered Secondary→Primary→Overflow.
- [x] Original action nodes/callbacks, caller permission visibility and native Disabled state.
- [x] Priority/configurable responsive overflow; no wrap/overlap, no empty group/menu.
- [x] Shared Bottom End Portal,4px gap, keyboard/outside/Escape and cleanup.
- [x] Toolbar tools/row/selection actions preserved; Module Component demos.

Verification: `tests/shared-page-header-actions-update29.cjs`;
[report](../reports/PAGE_HEADER_ACTION_SYSTEM_UPDATE29_20261208.md).

## UPDATE30 — Number Format

- [x] One shared Number/Currency formatter,14 presets, explicit range/catalog/percent conventions.
- [x] Comma/dot, trailing zeros, right/tabular,36px/ellipsis/Preview, no abbreviations.
- [x] Raw/format separation; zero/null/empty/invalid; precise decimal-string comparisons.
- [x] Sort,Column/Advanced Filter,Search/Paste,Clipboard,Conditional,Summary use raw.
- [x] Existing XLSX writer supports numeric cells/masks; IDs/text and precision fallback retained.
- [x] Component Number Format/Playground; no new business precision permissions.
- [x] Verified count mapping only; unknown weight/unit/precision recorded and preserved.
- [x] Build/regression/offline Component Handoff checked with fresh evidence.

[Report and limitations](../reports/NUMBER_FORMAT_SYSTEM_UPDATE30_20261209.md).


## UPDATE31 — Performance verification (2026-12-09)

- Existing row/column virtualization verified with View All,10,000 records and56
  fields; no data cap or feature flag workaround. Copy still emits10,000 full rows.
- Batched tag measurement,per-render column geometry and ID-based selection indexes.
- Suspend/resume observer lifecycle and idempotent permanent Grid teardown; pending
  Refresh/Summary cannot paint a disposed instance.
- Same approved Inter/portrait reused in iframe; no asset/library removal.
- Three-trial before/after timings,CDP profiles,GC/DOM counters,42-suite regression
  matrix and exact screenshot/geometry comparisons in
  [UPDATE31 report](../../SEVAGO_PERFORMANCE_REPORT.html).
- 392 checks PASS;5 legacy MES inventory assertions fail identically in the exact
  checkpoint and After. They remain visible in the report;no historical all-green
  claim. No new failure in the tested current features.

## UPDATE34 — Date & DateTime Filter

- [x] Date/DateTime/CreatedTime/ModifiedTime use one condition UI, no checkbox/search/bulk date values.
- [x] Exact, strict before/after, inclusive from/to/range, empty/notempty and13 relative presets.
- [x] Whole business days, explicit offsets, naive business wall time, null and invalid values.
- [x] Shared Calendar280 / Column320 / Advanced516, controls32 / icons16 / gap8 / offset4.
- [x] Draft Reset/Cancel/Apply, invalid-range gate, calendar keyboard/cleanup and responsive flip.
- [x] Nested leaf sync, OR preservation, dynamic Saved Views/reload and day-change resume.
- [x] Checkbox filters for other types retained; persisted legacy date lists kept executable.
- [x] Component Date Filter Demo and Danh sách bag integration; raw records/scope unchanged.

[Fresh scoped tests](../reports/DATE_FILTER_UPDATE_34_20261210.md). No full-project audit or
HTML handoff export was required for this update.

## UPDATE36 - Priority Tag colors

- [x] HIGH/Red, MEDIUM/Amber, LOW/Green through schema Value/ID mapping.
- [x] Empty/Null plain dash; unknown/invalid color mapping Neutral; zero ID valid.
- [x]24px Tag geometry,36px rows, hug/shrink/ellipsis and full-label Preview.
- [x] Same mapping in Column/Advanced Filter, including keyboard/multiple values/Portal.
- [x] Raw Sort/Filter/Copy and Saved Views unchanged; no Cell/Row semantic fill.
- [x] Demo All levels and Bags shared opt-in; baseline Status/Single Select styles preserved.

[Fresh scoped verification](../reports/PRIORITY_CELL_UPDATE36_20261210.md).

## UPDATE37 — Shared Icon System

- [x] Existing icon API uses local Seva Line SVG / documented Rounded fallback.
- [x] Registry records semantic/source/original/style/asset/hash; unknown names reject.
- [x] Table/Toolbar/Header/Pagination/Sidebar retain their existing control geometry.
- [x] Generic legacy helpers and Factory Monitor2 Lucide imports use the shared renderer.
- [x] Decorative icons inherit state color and do not create focus targets or text glyphs.
- [x] Existing Handoff D-17 reused; no new Icon Library/Showcase/Feature ID.

## HOTFIX37.2 — interactive icon acceptance

- Default/Hover Line; Active/Selected/Applied original Solid/Fill1.
- Pin/unpin and Column Context Menu/Column Manager share the existing state.
- Filter/Sort/Grouping, configured Columns and personal Saved Views retain Applied
  style after closing; open trigger state clears on Cancel/Escape/outside close.
- Disabled keeps its variant and uses the scoped Disabled color token.
- App Launcher Solid24px; immediate actions stay Line; no geometry or data change.

## HOTFIX37.3 — Icon visual validation

- Target Toolbar icons retain16px frames /32px controls and default opacity1.
- Neutral/950 default; explicit/semantic active/disabled/inverse color preserved.
- Original Seva stroke width retained with non-scaling-stroke; Material fill shapes
  unchanged. Frame and vector dimensions measured separately.
- Line/Solid toggle and configuration behavior remain as HOTFIX37.2.


## HOTFIX — Resize Handle Height (2026-12-14)

- Full-cell7px handle: Single/Child36px; rowspan2 59px, including bottom border.
- Validate native and56-column virtual headers, sticky scroll, hover line and lower-edge drag.
- Shared handler/Auto Fit, group structure and36px rows remain unchanged.

Fresh scoped checks:26/26 PASS; build PASS.
[Measured geometry and coverage](../reports/RESIZE_HANDLE_HEIGHT_HOTFIX_20261214.md).

## HOTFIX — Shared Cell Renderer Consistency (2026-12-15)

- [x] Schema type / semanticType selects the renderer; labels do not; unknown types throw.
- [x] No module supplies `renderCell` or Person / Tag / Checkbox markup.
- [x] Same Person, Tag, Number, Date and Relation UI in Master Table, Record list, Record View and MES pages.
- [x] Missing ID, missing name and empty Person values are not fabricated.
- [x] Rows stay 36px; search, filter, copy and Expanded Preview use the same column type.

[Contract](../components/SHARED_COMPONENTS.md#shared-cell-renderer-registry--hotfix-2026-12-15) ·
[Report](../reports/SHARED_CELL_RENDERER_HOTFIX_20261215.md).

## Row Actions by status (2026-12-15)

- [x] Ended status or missing permission hides the action; a temporary lock disables it with a reason.
- [x] 4 → 3 → 2 actions follow the display rules; column 76px and rows 36px stay the same.
- [x] Destructive actions stay in More; buttons align right.
- [x] List, Record View and adapter agree, including right after a status change is saved.

`tests/row-action-status-standard.cjs` · [Standard](../components/SHARED_COMPONENTS.md#hide-or-disable-by-status--standard-2026-12-15)

## Hierarchy & Expandable Table — v1.0-draft (2026-12-24)

Draft · Pending Product Design Review. Fresh browser run `tests/hierarchy-expandable-table.cjs` HX-01…HX-15 (Chrome
headless, local build); values are computed style / geometry, not source reading.
[Specification](../components/SHARED_COMPONENTS.md#hierarchy--expandable-table--v10-draft-2026-12-24).

- [x] Inherits the Shared Table Engine; no duplicate engine (opt-in `hierarchy` / `expandable`; children = Embedded Tables). HX-04, HX-15
- [x] Several rows open / close independently; other branches keep their state (same detail host, child search kept). HX-03, HX-04, HX-06
- [x] Multi-level, recursive levels (2 / 3 / 4 by `maxLevels`), different schema per level. HX-05
- [x] Rows and headers 36px at levels 1–4; STT / checkbox 46px; chevron icon 14px. HX-02, HX-04, HX-05, HX-14
- [x] Indent 24px / level (Inline), detail container 8px + 32px indent; no 16px padding added; content padding stays `0 8px 8px`. HX-02, HX-04, HX-14
- [x] Child table with few rows hugs content (`36 + n × 36`, no toolbar, no min-height). HX-04
- [x] Child toolbar 48px at level 2, 40px at level 3 when enabled; none by default. HX-05, HX-12
- [x] Search independent per child table. HX-06
- [x] Business actions per level; disabled without selection; moves records only on the selected level (mock). HX-07, HX-08
- [x] Selection independent and scoped (parent ↛ child, Select All = this table). HX-07
- [x] Empty / Loading / Error + Retry / No Search Results only in the affected child; Master Table stays. HX-11
- [x] Sticky header above detail rows, pinned column kept, detail host stays in the viewport while scrolling horizontally. HX-12
- [x] No page-level scrollbar at 1920×1080, 1440×900, 1280×800, 1024×600, sidebar 220px and 56px. HX-12, HX-14
- [x] Data change prunes expanded state that is no longer valid; no stray overlay after collapse. HX-13
- [x] Existing Master Table / Embedded Table unchanged — see Adoption Matrix *Evidence 2026-12-24 · Hierarchy & Expandable Table*.
- [x] No business-module UI changed; mock data labelled (`DEMO`, “Mock data · DEMO”). HX-01
