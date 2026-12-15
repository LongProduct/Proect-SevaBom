# Shared Toast Notification — HOTFIX verification

2026-12-15. Scope: GLOBAL_SHARED, notification rendering and Master Record feedback.
Dev: `http://localhost:5173/#/apps/component/master-record-demo`.

## Result

The former grid-local bottom notification now delegates to one application-level
`SEVAGO_TOAST` service. Tables, form and list operations use the same stack. Existing
callbacks, record data, table algorithms, permissions and navigation are preserved.

Measured at desktop: fixed Top Center/top44px, hug width/max480px, min48px,
padding12px, radius8px, stack/item gap8px, icons16px, font14px/20px, slide/fade200ms.
Four semantic palettes reuse existing status/priority color families. The manual
popover layer has no backdrop/pointer interception or layout reservation; fixed
positioning is retained as a fallback without the Popover API. Narrow messages wrap
inside the viewport; the stack scrolls when taller than available space.

Success closes after3s. Important Error defaults to manual dismissal; Warning6s,
Information5s. Hover/focus/hidden tab pause timing and resume the remaining duration.
Same type/text or key does not stack/extend its timer; a2s post-dismiss cooldown
prevents repeated announcements. Scoped cleanup does not clear another owner.
Status/polite/atomic, Error alert/assertive, accessible close and reduced-motion
are supported. Messages are text, never HTML; arrival does not steal focus.

Master Record Create/Edit/Delete/Duplicate/Reset success now uses floating Toast
instead of inline success below Header. Save failure also uses Error Toast, while
durable Form error/draft and field validation remain inline. The durable error is
not a second live announcement of the same error. Informational permission/Empty
context remains persistent where appropriate.

## Files

- New `src/shared-toast.js`, `src/shared-toast.css`: single shared service/palette,
  stack, timers, deduplication, accessibility and owner lifecycle.
- `src/grid.js`: Toast wrapper, explicit notification severities and scoped cleanup;
  no algorithm/business callback changes.
- `src/shared-record.js`, `src/modules/record-demo-page.js`: operation feedback
  routing; Create/Edit messages are distinct; durable validation/error retained.
- `build.py`: include Shared Toast source/CSS. Generated `index.html` and
  `SEVAGO_Advanced_Data_Table.html` rebuilt through the generator only.
- Shared Components, UI Specifications, Master Record page specification, CHANGELOG
  and Handoff README/catalog/runner updated only in the affected sections.
- New acceptance `tests/shared-toast-hotfix.cjs`; focused Handoff generator
  `sync_toast_hotfix.py`, `toast_demo.js` and `measure-toast-hotfix.cjs`.

## Fresh tests and evidence

`python3 build.py` passed. Chrome/Playwright used the documented local runtime and
QA origin6478; regression JSON redirected to `/tmp` to preserve historical reports.

| Suite | Result |
| --- | --- |
| Shared Toast + Record operations | 10/10 PASS |
| Existing Master Record UPDATE39 acceptance | 15/15 PASS |
| Shared Page/Table API | 9/9 PASS |
| Independent grid adapters | 5/5 PASS |
| Grid UI/selection/copy/preview/resize | 16/16 PASS |
| Read-only/business-state regression | 6/6 PASS |
| Local Handoff Toast | 8/8 PASS |
| Dedicated publish artifact Toast | 8/8 PASS |

Total: **85/85 PASS**, including8/8 fresh checks against the deployed GitHub Pages
site; no runtime/missing-icon errors.
[Online verification](../handoff/validation-artifacts/shared-toast-hotfix/live/results.json).
Acceptance covers geometry, no layout displacement,3s timing, dedup, manual Error,
hover/focus pause, owner isolation, semantic token override, long/literal text,
mobile, Table→application routing, all six Record operations and persistent errors.
Existing Record checks cover independent datasets, storage failure/retry, validation,
permission, unsaved changes, Reset, responsive UI and source isolation.

[Evidence directory](../handoff/validation-artifacts/shared-toast-hotfix/),
[app results](../handoff/validation-artifacts/shared-toast-hotfix/app/results.json),
[four-type UI](../handoff/validation-artifacts/shared-toast-hotfix/app/four-types.png),
[mobile](../handoff/validation-artifacts/shared-toast-hotfix/app/mobile.png),
[Record success](../handoff/validation-artifacts/shared-toast-hotfix/app/record-success.png),
[published artifact measurements](../handoff/validation-artifacts/shared-toast-hotfix/sevago-toast-publish-measurements.json).

## Handoff publication and scope

Published dedicated `LongProduct/sevago-component-handoff` commit
[`417a6f25325a2d14cf9536cc3f71581bd6242eb7`](https://github.com/LongProduct/sevago-component-handoff/commit/417a6f25325a2d14cf9536cc3f71581bd6242eb7).
[Pages deployment](https://github.com/LongProduct/sevago-component-handoff/actions/runs/49500531487)
completed successfully. [Live Toast section](https://longproduct.github.io/sevago-component-handoff/#D-14).
Live embedded app hash matches the tested publish artifact:
`b60fca6681d0f5ee1af28c8497cb2a0a529ac34380e281612d0d31d54107b475`.

The dedicated delivery was patched from its own published baseline rather than
replacing it with the local Handoff version. All165 published IDs/anchors and167
local IDs/anchors retain their order/identity. Only D-14 component metadata and
measurements, SEL-106 clipboard acceptance and the Toast runtime/runner extension
change. Other metadata, sections, logo/icon assets and layout are preserved.
The UPDATE39 Record Handoff remains gated on its separate UI approval; it is not
included in this publication. Main application repository was not committed/pushed.

Safe checkpoint path is retained in `/tmp/sevago-toast-checkpoint.txt`. Existing
modified/untracked files were preserved; only the enumerated notification source,
documentation, generated files and new evidence differ from that checkpoint.
Dev5173 remains running. No technical blocker remains; no business module rollout
or backend behavior was introduced.
