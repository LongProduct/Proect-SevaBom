# Factory Layout 2 - continuation closure, 2026-12-03

Scope: PAGE_ONLY. Current main workspace: `/Users/longho04157/Documents/Project SEVA BOM`, HEAD `5f39f2b` plus its pre-existing working changes. The former isolated Machine Component patch has already been integrated; it was not reapplied.

## Result

**113/113 groups PASS** in this run: 62 data groups and 51 browser groups. TypeScript, the module build and `python3 build.py` also passed. Existing Vite native-config and bundle-size warnings remain non-fatal. Browsers used installed Chrome with disposable Playwright profiles on port 6211; the user browser storage was untouched.

[Open current app](http://127.0.0.1:5173/#/apps/manufacturing-execution/factory-layout-2).

## Work completed in this continuation

The previously failing `factory-workstation-functional-data.ts` transform group was reproduced (`3666 !== 3716` in this run). It chose an already-migrated Composite V3.1 table, then directly called the compatibility-only V2 transform helper. That helper deliberately skips Composite Parents. The actual Builder invokes `updateCompositeGeometry` first and then the compatibility helper. This was an obsolete test path, not a failed runtime Seat move.

Replaced that group with two independent checks:

- A true V2 fixture: concrete numeric move/resize/rotation expectations, explicit child updates preserved, unchanged inputs and runtime.
- Real Composite clusters on G/L1/L2 using the actual Builder transform sequence: exact translation, anchor projection after resize/rotation, unchanged Seat/Parent IDs and mappings, custody, non-members and object counts; no double transform.

All 8 Functional Workstation data groups now pass, including occupied-seat reduction and individual Bag IN/ON/OFF/OUT guards. No renderer, engine, layout geometry, entity or runtime application behavior was changed by this continuation.

## Fresh evidence

| Suite | Groups PASS |
| --- | ---: |
| `factory-workstation-functional-data` | 8 |
| `factory-machine-component-data` | 10 |
| `factory-monitor-2-data` | 12 |
| `factory-workstation-v31-data` | 9 |
| `factory-workstation-v32-data` | 7 |
| `factory-component-capabilities-data` | 4 |
| `factory-layout-restoration-data` | 7 |
| `factory-supervisor-anchor-data` | 5 |
| `factory-machine-component` | 6 |
| `factory-monitor-2-builder` | 14 |
| `factory-layout-restoration` | 5 |
| `factory-monitor-2` | 8 |
| `factory-workstation-v31` | 6 |
| `factory-workstation-v32` | 8 |
| `factory-monitor-original` | 4 |

[Timestamped result matrix](../../tests/factory-continuation-results.json) includes all suite timestamps and protected source hashes. Browser suites reported zero JavaScript errors. Coverage includes the 24 original V2 SVG/motion assets plus the previously added HTJ Machine, actual ON/OFF motion, upright overlays, modes, mixed Machine Grid, native move/resize/rotate/duplicate, Save/Reload, Worker/Machine assignment/transfer/removal, Bag dispatch/transfer and per-Bag execution. Navigation and Supervisor anchors are covered by Builder and their data suites.

## Preservation and limits

Checkpoint: `/tmp/sevago-continue-20261203-121848` (57 modified/untracked files backed up). All 27 pre-existing modified source files match their checkpoint hashes after completion. Other-session changes were preserved. No reset/clean, commit, push or deployment. Changes in this continuation are tests, test results and documentation.

Existing unresolved G parents/mappings and L2 machine companions linked to table Seats remain flagged. No Worker/Bag custody was removed and no business mapping was fabricated to clear those warnings. These require confirmed business mapping; passing prototype tests does not certify live Production equipment or backend rules.

The main workspace already contains Machine Component, Composite Workstation, Navigation and Restoration. Further feature work requires a concrete new brief or confirmed mapping, rather than reimporting the integrated temporary patch.
