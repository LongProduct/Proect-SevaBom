# Component Handoff layout hotfix sync — 2026-12-14

Scope: Primary Tabs and Shared Sidebar only. AGENTS.md now requires ongoing affected
UI Specification, Component Demo/Variants and applicable feature checklist sync to
https://longproduct.github.io/sevago-component-handoff/, preserving IDs/anchors and
unrelated content, with verification before publishing when access is available.

Changes:
- Primary Tabs44px, border-box strip padding `0 12px`; item `10px 16px` unchanged.
- Sidebar expanded width/max-width220px, min-width0; collapsed56px. Existing item
  padding/gap/icon/font/height, label ellipsis/tooltip, navigation and flyout preserved.
- UI_SPECIFICATIONS, MASTER_LAYOUT and SHARED_COMPONENTS updated in affected sections.
- Existing `A-12`/`B-04` catalog entries and `LAY-03` size acceptance updated. Geometry
  remeasured for `A-01`, `A-12`, `B-04`–`B-08`; only five measurement entries changed.
- Source catalog/build tools updated; focused `sync_layout_hotfix.py` generator and
  `measure-layout-hotfix.cjs` preserve each existing embedded application snapshot.
  No full Handoff rebuild or unrelated feature migration was performed.

Verification:
- 16/16 focused offline-browser checks passed (eight each for local and release HTML):
  actual Computed Style, tabs hover/keyboard/selection and mounted frame retention,
  width/max-width and tooltip, Collapse/Flyout/Escape, Main Content fill at1440/768/
  390px, feature/checklist links, no HTTP requests or uncaught JavaScript errors.
- Source AST/JavaScript syntax checks, `python3 build.py`, matching generated app
  outputs and `git diff --check` passed.
- Scope comparison: original ID sequences retained (local158, release156); outer
  Handoff HTML/runtime including all anchor behavior unchanged; embedded app bytes
  differ only by the two scoped CSS substitutions. Other catalog entries/metadata
  remain unchanged. Earlier uncommitted application CSS hotfixes preserved.

Publish:
- Only dedicated repository `LongProduct/sevago-component-handoff` index.html committed.
- Commit `0e09bada40bcf9bb2d539c6caf2d7ce5a2aca1b1`; GitHub Pages build `built`.
- HTTPS returned200. Received779KB prefix, complete served catalog/measurements and
  expected embedded-app hash match the tested release. Full download timed out
  after30s; full live-file byte equality was not verified.
- Direct headless Chrome online navigation timed out after30s. Offline browser checks
  and partial HTTPS metadata/prefix validation are the fresh evidence; no claim
  is made of a successful direct online Chrome interaction run.
- Main application repository was neither committed nor pushed by this sync.

Evidence: [layout-hotfix-20261214](../handoff/validation-artifacts/layout-hotfix-20261214/).
