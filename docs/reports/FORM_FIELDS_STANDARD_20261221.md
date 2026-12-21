# Form Fields Guideline Registration — 2026-12-21

| Check | Result |
| --- | --- |
| `python3 build.py` | Pass |
| `tests/form-fields-standard.cjs` (documents, catalog, source) | 6/6 |
| `tests/form-fields-demo.cjs` | 15/15 |
| `tests/shared-dropdown-position.cjs` (1440, 1024, 768px, 200% zoom, copy, one-line options) | 9/9 |
| `tests/form-fields-handoff.cjs`, both Handoff copies | 12/12 |
| 12 adjacent regression suites | 9 pass |

Bag Toolbar, Bags Page and Table Export 16 fail with the same cases as before this work.
Factory Monitor and Manufacturing Execution suites were not run. No physical touch device
or screen reader was used; touch was tested by browser emulation.

Shared changes: one-line options with tooltip for every picker; full-value copy. No module
migration, API, permission or business rule changed. Open item: Master Record Demo still
uses its own field registry; see the guideline, section 7.
