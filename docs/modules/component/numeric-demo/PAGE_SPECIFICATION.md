# Numeric Components — Page Specification

Route `#/apps/component/numeric-demo`, fifth Component Sidebar item. Mock data only.
Standard: [STD-NUM-001](../../../standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md).
API: [Shared Number Format v2.0](../../../components/SHARED_COMPONENTS.md#std-num-001--numeric-components-v20-2026-12-22).

All controls are the shared ones (`SEVAGO_NUMBER`, `SEVAGO_FORM_FIELDS`, Master Table,
`SEVAGO_EDITABLE_LINES`). The page adds no control of its own; its CSS only lays out cards.

| Tab | Content |
| --- | --- |
| Number Format Guidelines | Format matrix built from the presets, UoM table (TL verified; other codes unverified), rules |
| Input & Display | Gold weight, required gold weight, adjustment (negative allowed, min -1,000), gold purity, quantity, currency VND, percentage, custom number (6 decimals); readout of canonical value, NumberDisplay short/full/none and drafts; Validate button |
| States & Validation | Empty, filled, required, error, disabled, read-only; strict input tester |
| Table Integration | Read-only Master Table (Bag mock: 000123 text code, null rows, 1.123456 excess value, unit in header, exact summary); Editable Detail Table (gold weight, purity, pieces; exact total; save check blocked by drafts) |
| Calculation & Precision | 0.1 + 0.2, sums, division with rounding policy, mixed units, precision layers, Excel format |
| QA Checklist | Unit-level run of NUM-01…NUM-24; E2E items point to `tests/numeric-components.cjs` |

Test hooks: `SEVAGO_NUMERIC_DEMO.snapshot()`, `.show(tab)`, `.setValue(key, value)`, `.validate()`, `.tableApi()`.
