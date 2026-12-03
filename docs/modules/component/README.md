# Component

Group: Setting ERP. Name: Component. Description: Quản lý Component.
Figma icon: purple gear, `30424:1778` / `d1781.svg`.

- Canonical route: `#/apps/component/master-table-demo`.
- Only sidebar page: Master Table Demo.
- Page source: existing `src/modules/playground-page.js`.
- Fixtures/schema: unchanged `src/modules/playground-data.js`.
- [Playground scenarios and supported features](../../master-table/MASTER_TABLE_PLAYGROUND.md).
- [Launcher and icon specification](../../components/APP_LAUNCHER.md).

The existing workspace, shared page and table controller are retained. This is a
module ownership/route change, not a second Playground or a table rebuild. Primary
and secondary tabs, demo records, scenario behavior and read-only interactions are
unchanged. The normal root entry opens this page. Recruitment no longer contains
the Demo menu and retains its existing overview route as an unimplemented business
module. The old explicit Recruitment `master-table-demo` URL redirects here.

Table identity: user `playground-demo-user`, module `component`, page
`master-table-demo`, table `master-table-playground`, schema version `1`. Existing
private `sevago-playground-v1` storage remains. Personal views under the former
Recruitment identity are copied once to Component keys, preserving old keys and
never overwriting existing Component views. Only this exact Playground identity
is migrated. Selection/transient state is never saved as a new business record.

`?legacy=1` intentionally retains the historical ERP bootstrap for regression tests;
it does not mount the Playground. No Manufacturing page is moved into Component.

Summary Row (2026-12-03): **Table Features → Summary Row** demonstrates the shared
table's optional Summary Row (default OFF) with live Demo Controls; no new tab or page.
See [Master Table Playground](../../master-table/MASTER_TABLE_PLAYGROUND.md#table-features--summary-row--2026-12-03).
