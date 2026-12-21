# Shared Dropdown Position Hotfix — 2026-12-21

Cause: popups were anchored to the trigger inside the control (8px padding + 1px border),
so every form picker opened 9px right with a 3px gap. Geometry now follows the control box.

- `tests/shared-dropdown-position.cjs`: 6/6 in the app at 1440, 1024 and 768px; 4/4 in the Handoff.
- `tests/form-fields-demo.cjs` 15/15; `tests/form-fields-handoff.cjs` 9/9 on both Handoff copies.
- 16 other regression suites: 10 pass. Column Management 27, Bag Nested Tabs, Bag Toolbar,
  Table Export 16 and Bags Page fail (Page Header Actions 29 too) with the same cases as before.
- Not covered: the Advanced Filter field picker keeps its own 280px width by design.
