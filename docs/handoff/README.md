# SEVAGO — Visual Design & Functional Handoff

Version 1.0 · updated 2026-12-02 · DOCUMENTATION_ONLY.

Open [SEVAGO_Visual_Design_Functional_Handoff.html](SEVAGO_Visual_Design_Functional_Handoff.html)
directly in Chrome/Edge. All runtime, fonts, photos, icons, source excerpts and
screenshots needed by the portal are embedded. No server/npm/Production API is needed.
Print / Save PDF prints the selected section; use browser print settings for paper size.

## Contents

150 individually navigable sections:

- 49 component specifications, including shell, layout, controls, popovers and modals.
- 46 table feature specifications and independent shared-runtime mini demos.
- 35 renderer sections, with raw source references, measured cell styles and fixtures.
- 9 UI state sections; 5 foundation inventories; responsive, source, findings and QC indexes.

Each section distinguishes actual measurements/source behavior from expected behavior.
Do/Don't diagrams are instructional examples, not claims of verified Production defects.
Shell screenshots and cell images are newly captured from this project. Historical
reports remain historical; they are not relabelled as fresh acceptance.

The portal embeds an unmodified shared-runtime snapshot for documentation demos.
It is not an application engine fork and does not replace any project component.
Mini-tables use documentation-only user/module/page/table identities. Shell demo
uses memory-only localStorage and disabled browser-history writes and blocks page/module menu navigation; it permits
launcher search/open/close, sidebar collapse and shell controls without loading
business pages. Demo Reset recreates the isolated demo configuration.

## Evidence and reproducibility

- [runtime-audit.json](runtime-audit.json): fresh Chrome 1440×1000 component screenshots,
  computed styles, cell metrics, four business-page title/padding checks and 800/390px probes.
- [catalog.json](catalog.json): section/token inventory and SHA-256 source manifest.
- [validation.json](validation.json): portal navigation, all section rendering, 35 cell
  demos, basic interactions, gallery geometry, responsive and offline dependencies.
- [interaction-validation.json](interaction-validation.json): real pointer/keyboard,
  query/configuration, export, performance-state and shell interaction checks.
- [validation-artifacts/build.json](validation-artifacts/build.json): isolated build
  output hashes match both existing generated HTML files byte-for-byte.
- [Playground regression](validation-artifacts/master-table-playground-results.json):
  fresh existing suite, 10 PASS; output redirected here to preserve existing test reports.

Tools live under `tools/`. They read application source and write documentation only:

```sh
# Serve the existing project if runtime-audit must be refreshed:
python3 -m http.server 6191 --bind 127.0.0.1
SEVAGO_TEST_URL=http://127.0.0.1:6191 node docs/handoff/tools/audit.cjs
python3 docs/handoff/tools/build_handoff.py
node docs/handoff/tools/validate.cjs
node docs/handoff/tools/interactions.cjs
```

The Node scripts use the documented local Playwright runtime. On another machine,
change that import to its installed Playwright package. HTML consumption needs none
of these tools. Source-file links require the repository; embedded excerpts work offline.
Clipboard permissions depend on the browser/file origin; keyboard copy and a paste
verification area are provided. Acceptance checkboxes are reader notes, not test PASS.

Fresh results: portal **11 PASS / 0 FAIL**, interactions **13 PASS / 0 FAIL**,
Playground regression **10 PASS / 0 FAIL**. These cover the documented test matrix,
not all Production workflows. [Preservation proof](validation-artifacts/preservation.json)
confirms 349 checkpointed files: only the authorized `docs/README.md` index changed.

## Findings / limits requiring follow-up

- Multiple Images is **PARTIAL**: current renderer hardcodes two thumbnails and
  calculates `+length−2`; `+0` / negative counts remain possible. Adaptive behavior
  is presented as expected, not functioning. No engine fix was made.
- Generic Number/Currency formats at most two decimals; no generic precision API.
- Dedicated Percentage, Time/Duration, Multi-user, generic Icon/Hierarchy renderers
  and per-record disabled action support remain missing/partial as catalogued.
- Formula/Lookup/linked references are display capabilities, not backend resolvers.
- Broken thumbnails have no universal fallback; image modal has its own Error state.
- Physical scanner validation, backend permissions, Production export scope and
  completeness of server search are **UNVERIFIED**.
- Some older documents retain Recruitment ownership/search notes superseded by
  Component ownership and optional search filtering. Both are recorded, not silently
  rewritten. Logistics icon retention is explicitly user-approved.
- Factory Monitor/Builder page-owned components are inventoried by source but are
  **not individually visually certified** by this table/design-system handoff. The
  pre-existing in-progress Factory Monitor 2 work is preserved.
- Not every transient/native control has a fresh computed-style capture. Such sections
  explicitly say SOURCE_AUDITED / missing runtime capture instead of inventing values.
- New request had no new reference-image attachments; no new Figma pixel comparison
  or Production validation is claimed. Fresh checks use Chrome only.

## Protection

Checkpoint: `/tmp/sevago-handoff-checkpoint-20261202/` (initial Git status and hashes).
Application source, generated HTML, UI, CSS, routes, tokens, data, business logic and
pre-existing uncommitted changes are preserved. Build was executed with writes routed
to `/tmp/sevago-handoff-isolated-build/`; no application artifact was regenerated in place.
Only `docs/handoff/` and the handoff link in `docs/README.md` belong to this delivery.
