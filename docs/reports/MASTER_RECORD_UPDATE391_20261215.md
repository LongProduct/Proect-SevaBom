# UPDATE39.1 — Configuration-driven Master Record Demo

2026-12-15. Scope: SHARED_COMPONENT + Module Component. Ready for UI review:
`http://localhost:5173/#/apps/component/master-record-demo`.

## Result and reuse

Six Primary Tabs now use one `SEVAGO_RECORD.create` engine (`shared-record-v2`),
one field registry and the existing Shared Master Table. There are no six separate
form renderers. Each tab supports actual local Create/View/Edit/Duplicate/Delete,
with list synchronization, persistence and current-tab Reset.

| Record Type | Layout | Sections | Fields | Independent key suffix |
| --- | --- | --- | --- | --- |
| Worker Team | Standard | 2 | 15 | worker-team-v2 |
| Bag | Complex | 5 | 16 | bag-v2 |
| Sản phẩm | Complex | 3 | 15 | product-v2 |
| Nhân viên | Standard | 2 | 14 | employee-v2 |
| Phiếu nhập | Transaction | 2 | 11 | receipt-v2 |
| BOM | Transaction | 4 | 10 | bom-v2 |

Keys have prefix `sevago-component-master-record-`. Each starts with5 Mock records,
initialized only when accessed. Initial page has one adapter/table; up to30 records
after all tabs are visited. Inactive table controllers suspend; inner Related Data
and form tabs mount only when visited. Old UPDATE39 v1 storage remains untouched.

Reused components: Master Shell/Header/Sidebar, Shared Page Header/Primary Tabs/
Master Table, existing Button/`.control` and native selects/inputs, Shared Icons,
Number Formatter, Date Picker, Person, Attachment/Image Preview, Floating Popover,
Modal Portal, Loading and Toast. Only the form-specific field adapters and
configuration support are extended. No new framework, icon/input/button library,
business-module rollout or editable Master Table is introduced.

The28 field adapters cover Text/Long Text/Textarea/Email; Integer/Decimal/Weight/
Currency/Percentage; Single/Multi-select; Radio/Checkbox/Switch; Date/DateTime/Range;
Person/Multiple Persons/Organization; Reference/Record Selector; Image/Attachment/
Upload; Read-only/Calculated/Auto-ID. Default/Filled/Required/Error/Disabled/
Read-only/Overflow use the same registry and existing Hover/Focus states.

Configurations declare sections, layout, default values, visibility/required/
read-only/disabled predicates, validation, permission and Header actions. Custom
slots provide owned content; Related Data reuses read-only Shared Table. Field
visibility changes preserve draft values; errors activate the relevant tab.

Business rules are configuration-owned. Receipt VND quantities/prices/tax and BOM
gram/scrap quantities have distinct columns, formulas, validators and summaries.
The line editor has no domain pricing/workflow. View Mode uses Label + Value.
Saving, Error/retry, unsaved/discard, Delete confirmation, Viewer/locked record,
Loading/Empty/Not Found/Permission and Shared Toast remain functional.

## Fresh verification

`python3 build.py` passed. Syntax9/9 passed for affected runtime/test JavaScript.
Fresh Chrome/Playwright on QA6479 using the documented local runtime:

| Suite | Result |
| --- | --- |
| `tests/master-record-update391.cjs` | 23/23 PASS |
| `tests/shared-attachments-update33.cjs` | 14/14 PASS |
| `tests/shared-attachments-update33-unit.cjs` | 7/7 PASS |
| `tests/master-layout-api.cjs` | 9/9 PASS |
| `tests/grid-adapter.cjs` | 5/5 PASS |
| `tests/grid-ui-refinements.cjs` | 16/16 PASS |
| `tests/module-business-regression.cjs` | 6/6 PASS |

**80/80 PASS**, with no runtime errors in these suites. Existing legacy fixtures
used `SEVAGO_TEST_URL=http://127.0.0.1:6479/?legacy=1`; new Record/Attachment suites
used normal Component routes. Historical result files were preserved via output
redirection. The previous three-tab UPDATE39 acceptance is historical/superseded
by the six-tab suite, not presented as freshly passing.

Checks include complete CRUD in each type, generated IDs/SKU, duplicate line IDs,
raw numbers/booleans/multiple IDs, hidden required fields, disabled/read-only write
protection, Create overwrite rejection, calculated-field recomputation, date/range/
DateTime, actual local upload and Image Preview, permission-restricted/unsupported
files, Related Data, configurable action/slot, actual quota failure/retry, stale
version rejection, and current-tab Reset preserving every other key.

Changing a shared field-render function in the test context reaches all six
configurations. A local schema override changes only its own instance. Two Record
and Transaction instances retain independent drafts and unique accessibility IDs.
Master Table schema/current scenario survive navigation and all Record operations.
Responsive checks cover1440/1024/768/390, both Sidebar states, Header56/Tabs44/
controls32, usable Footer and confined line overflow. Fresh review screenshots
were also captured from dev5173.

The existing Attachment PDF regression had old data-URL/sandbox assertions,
inconsistent with the pre-existing typed-Blob/native-PDF implementation. The test
now waits for Preview readiness and verifies exact PDF bytes/MIME/local Blob and
existing no-referrer behavior. No PDF Preview implementation was changed in this
update. Shared Attachment runtime changes are only the optional adaptive flag and
its two fitting guards; default table behavior remains unchanged.

[Acceptance results](validation/master-record-update391/record/results.json),
[Attachment regression](validation/master-record-update391/attachments/results.json),
[configuration inventory](validation/master-record-update391/review/inventory.json),
[source protection](validation/master-record-update391/source-protection.json).

Review images: [list](validation/master-record-update391/review/list.png),
[Worker Team](validation/master-record-update391/review/worker-team.png),
[Bag](validation/master-record-update391/review/bag.png),
[Product](validation/master-record-update391/review/product.png),
[Employee](validation/master-record-update391/review/employee.png),
[Receipt](validation/master-record-update391/review/receipt.png),
[BOM](validation/master-record-update391/review/bom.png),
[mobile BOM](validation/master-record-update391/review/mobile-bom.png).

## Files and safeguards

- New `src/shared-record-fields.js`: shared field adapters/validation/local-file
  reading over existing UI/format/preview components.
- New `src/modules/record-demo-config.js`: six immutable configurations, catalog
  options, defaults, permissions, independent formulas and lazy seed factories.
- `src/shared-record.js/.css`: generic engine, conditions, sections/actions/slots,
  related lifecycle, responsive fields and shared feedback.
- `src/shared-editable-lines.js`: configured columns/summary/validation and unique
  per-instance accessible errors; independent form DOM.
- `src/modules/record-demo-data.js`, `record-demo-page.js`: lazy typed adapters,
  six-tab controller/CRUD and scoped Reset.
- `src/shared-attachments.js`: optional `adaptive:false` for form presentation;
  original Table callers retain default `true`.
- `build.py` and generated `index.html` / `SEVAGO_Advanced_Data_Table.html`;
  source includes new adapters/configuration, generated HTML not hand-edited.
- Current page specification/checklist, Component README, Shared Components, UI
  Specifications, documentation index, CHANGELOG and this report.
- New `tests/master-record-update391.cjs`; relevant PDF regression assertion updated.

Safe checkpoint recorded in `/tmp/sevago-update391-checkpoint.txt`. Byte comparison
preserves all pre-existing work outside this scope, including Master Table engine/
CSS, Shell/layout, business-module source, assets, required backups and historical
results. No project commit/push/deploy performed. Dev5173 remains available;
disposable QA6479 is stopped after final verification.

## Limits and Handoff gate

No technical blocker for this UI review. Sources and formulas are explicitly Mock.
Person/Organization/Reference/Record Selector use configured native catalog choices,
not server-side search/lookups. Upload stores actual file bytes locally, not to a
backend; default1MiB/file and browser quota apply. Unsupported previews stay truthful
under the existing Shared Attachment capability/permission rules. Frontend roles
are a Demo, not a backend authorization boundary. Native DateTime is local Demo
time, labeled Asia/Ho_Chi_Minh; no production scheduling workflow is inferred.

**Component Handoff waits for user UI approval**, exactly as required by UPDATE39.1.
All existing Handoff sources/generated artifacts/IDs/anchors and the published
Shared Toast hotfix remain unchanged during this task. This is a Component-only
review stage before any business-module rollout.
