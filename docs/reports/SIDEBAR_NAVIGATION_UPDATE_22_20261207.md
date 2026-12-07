# Update22 — Shared Sidebar Navigation Item

2026-12-07 · GLOBAL_SHARED · Shared Sidebar only.

## Result

Every shared `button.nav-item` now uses border-box height/min/max40px, width100%,
padding `0 8px` and flex vertical centering, including level1, level2 and collapse/footer
in expanded/collapsed modes. Default, hover, pressed, selected/current route and active
parent use identical geometry. Level1 changed44→40; children remain40; footer56→40.

Items fill their existing navigation parent:202px expanded /44px collapsed, with the
unchanged6px list insets. Footer fills its Sidebar parent214/56px and stays pinned at
the bottom. The old footer width/margins and collapsed zero-padding override were removed.
Existing typography14/13px, 20px icons, gap10px, colors, radii (including the footer's
existing square corners), selected indicators, focus/hover styling and motion remain.
Flyout buttons are a separate surface without `.nav-item` and are unchanged.

## Files

- `src/shared-sidebar.js`: three component-local CSS rules; no JavaScript navigation changes.
- `docs/standards/MASTER_LAYOUT.md`: authoritative Sidebar dimensions and Update22 contract.
- `docs/components/SHARED_COMPONENTS.md`: current shared item contract.
- `tests/shared-sidebar-update22.cjs`: new before/after state, geometry and responsive checks.
- `tests/shared-sidebar-v31.cjs`, `tests/shared-sidebar-v31-size.cjs`, `tests/shared-icons.cjs`:
  expected item/footer heights updated; test output paths support isolated evidence.
- Generated `index.html`, `SEVAGO_Advanced_Data_Table.html` through `python3 build.py`.
- This report and validation artifacts.

Checkpoint: /tmp/sevago-sidebar22-20261207-164913. Pre-existing changes are retained.
Protection comparison: only `src/shared-sidebar.js` changed among all existing source
files; JavaScript after the style installation is byte-identical to the checkpoint.
Routing, menu configuration, permissions, shell, table engine, page code and assets
are unchanged by this update. No commit, push or deployment.

## Fresh verification

Build and Sidebar JavaScript syntax check: PASS. Scoped `git diff --check`: PASS.
Chrome100%, deviceScaleFactor1; DevTools CDP computed height40px and border-box verified.
Test servers6422(current)/6423(before checkpoint); existing dev5173 retained.

| Suite | Result |
| --- | --- |
| `shared-sidebar-update22.cjs` | 6 PASS |
| `shared-sidebar-v31.cjs` | 20 PASS |
| `shared-sidebar-v31-size.cjs` | 7 PASS |
| `shared-icons.cjs` | 12 PASS |

**45 PASS /0 FAIL.** Default/hover/pressed/selected/active-parent color, font, icon,
label, line-height, gap and radius match the independent before checkpoint. Icon/text
centering, footer fill/pinning, global-button-style isolation, Component/MES use and
Global Header/content geometry were checked. Responsive320/375/650/768/1024/1440,
expanded/collapsed, tooltip/full labels, flyouts, Escape/outside/keyboard, permission
loading/denial/revocation/empty navigation, state retention and Factory2 geometry pass.
Font slow/failure and fully offline file rendering retain icon space and labels.
No uncaught JavaScript errors.

The original HTML reference retains its historical44px level1; Update22 supersedes
that height. The size test distinguishes reference44 from current40 rather than editing
the reference. The first icon-failure test run had one stale expected44px height; its
expectation was updated to40 and the complete12-group icon suite passed on rerun.
Initial and final logs are retained separately. A whole-workspace diff check also reported
whitespace in concurrently edited `tests/summary-row.cjs`, outside this Sidebar update;
that file was preserved, and the files touched by Update22 pass the scoped check.

[Computed styles, before/after states, screenshots, CDP output and full logs](../handoff/validation-artifacts/sidebar-navigation-update22/).
