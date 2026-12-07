# Update 03 — Shared Table Content & Toolbar Spacing

2026-12-07 · GLOBAL_SHARED · Shared Advanced Data Table.

## Result and owning source

`src/grid.css` now owns `.content { padding: 8px; }` and
`.toolbar { margin: 0 0 8px; }`. Removed the old narrow-screen 10px content override
and the redundant 12px override in `src/grid-host.js`. Both iframe-hosted shared
tables and the legacy grid inherit the same rules at all viewport sizes. No page
specificity/override, copied component or Table Engine algorithm change.

Toolbar height remains 32px; leaf Table Header and Data Row remain 36px; footer
remains 48px; Cell padding, typography and existing Toolbar control gaps/sizes remain
unchanged. Main Content padding (Update 01), H1 (Update 02), tabs, Header, Sidebar
and independent Factory canvas remain unchanged.

## Fresh before/after measurements

Chrome headless, 100% zoom; widths 1440 / 800 / 390px, height 1000px.

21 states: Master Table Demo, Bags, Bag Weighing, Print Rejections, Returns,
Factory Monitor 2 and legacy grid at each width. All table states compute content
padding 8px and Toolbar margin `0px 0px 8px`. Existing Toolbar/Header/Row/Footer
height, Cell padding/font/color, shell/title/tabs metrics match the checkpoint.
No new page overflow, header/body misalignment or JavaScript error.

Shared iframe tables gain exactly 8px of horizontal viewport and 16px of vertical
viewport. Their Table Header moves up 12px within the unchanged iframe: 4px less
content top padding plus 8px less Toolbar bottom margin. Few-column tables fill the
available width. At narrow widths base/min column widths remain intact and retain
horizontal scrolling instead of compression. The legacy grid previously used 10px
padding at 800/390px; it now consistently uses 8px, gaining 4px wide / 12px high in
those states. Its outer layout remains unchanged.

## Fresh regression

| Suite | PASS | Known baseline FAIL |
| --- | ---: | ---: |
| master-layout-api | 9 | 0 |
| grid-ui-refinements | 16 | 0 |
| module-business-regression | 6 | 0 |
| grid-adapter | 5 | 0 |
| module-shell | 14 | 1 |
| manufacturing-execution | 3 | 5 |
| launcher-drawer | 6 | 0 |
| bags-page | 16 | 0 |
| bag-nested-tabs | 10 | 0 |
| bag-toolbar | 8 | 0 |
| bag-fields | 7 | 0 |
| adaptive-width | 9 | 0 |
| master-table-playground | 9 | 0 |
| summary-row | 12 | 0 |
| shared-icons | 12 | 0 |
| shared-sidebar-v31-size | 7 | 0 |
| factory-monitor-2 | 8 | 0 |
| **Total** | **157** | **6** |

The six legacy failures were reproduced freshly against the pre-change checkpoint:
module count 27 versus the fixture's 26; launcher intrinsic icon 84 versus 60;
legacy menu/group fixture assumptions; page count 19 versus 18; exact 44px logo
assertion versus 44.8px rasterized geometry. Their failed assertion names/messages
match between before and after. No menu, launcher, routing or permission source was
changed to suppress these failures.

The legacy `module-shell` geometry assertion initially expected every historical
table coordinate to remain identical. It now checks the requested explicit delta
(content inset −4px, Toolbar gap −8px) while preserving outer workspace, Toolbar
height, footer height and DOM/interaction identity. Its rerun passed this assertion;
only the same pre-existing offline module-count assertion remains failed.

Legacy suites use the existing test-only `?legacy=1` bootstrap. Current data pages
and legacy grid were measured directly in the 21-state probe. All original logs,
initial outcomes, rerun, checkpoint baseline and final matrix are retained; this is
not a claim that all historical test fixtures are green.

## Build, documentation and handoff

`python3 build.py` passes; generated `index.html` and
`SEVAGO_Advanced_Data_Table.html` are identical. Master Layout Spec, UI Specification,
shared component contract and feature checklist are synchronized. Both HTML handoffs
are regenerated from source, with new spacing rules, runtime snapshots and source
manifest. Runtime audit now captures `div.content` explicitly (45 components).

Fresh handoff validation: 11 PASS / 0 FAIL, all 150 sections / 35 renderer demos;
interaction validation: 13 PASS / 0 FAIL. Master Table handoff also receives a fresh
offline check for spacing, fixed dimensions and Checklist navigation.

Only `src/grid.css` and `src/grid-host.js` changed among runtime sources relative to
`/tmp/sevago-table-spacing03-20261207-084530/files`. Existing result files, screenshots
and all earlier working changes are preserved. Updated test source:
`tests/module-shell.cjs`. Documentation builder/audit source changes are limited to
Toolbar rule text and capturing the Table Content container.

[Measurements, screenshots, logs and preservation proof](../handoff/validation-artifacts/table-spacing-update03/).
Chrome only; other browsers and Production/backend workflows were not tested.
No commit, push or deployment was performed for Update 03.
