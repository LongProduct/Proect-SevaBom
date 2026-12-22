# SEVAGO Component Handoff — Weekly Release

Policy effective 2026-12-22. It replaces every earlier rule to publish the
[SEVAGO Component Handoff](https://longproduct.github.io/sevago-component-handoff/) right after
an implementation (AGENTS.md, Form Fields Guideline, STD-NUM-001 Phase 6 and older update notes).

## Process

1. **Implement.** A new or changed Component or Guideline updates, in the project, at once:
   source code, Component Demo, documentation and `CHANGELOG.md`.
2. **Test and accept.** Run the build, the component tests and the related regression. Record
   fresh results and the untested parts.
3. **Ready for Release.** After acceptance, add the item to the list below with status
   `READY_FOR_RELEASE`. Prepare the Handoff sync script, catalog entries and tests in
   `docs/handoff/tools/component/` and `tests/`, and try them on a local copy if useful.
4. **Do not publish.** No change is published to the Handoff repository
   (`LongProduct/sevago-component-handoff`) on its own.
5. **Weekly Release.** All accepted items wait in the list until the next release.
6. **Publish only on request.** The Handoff is updated only when the Product Design Lead asks
   for a release. Expected frequency: once a week.
7. **Release notes.** Each release has: Version, Release Date, New Components, Improvements,
   Bug Fixes, Breaking Changes (if any). After publishing, verify the live page and record the
   Handoff commit, then move the items to Release history with status `RELEASED`.

The publishing rules stay the same: preserve every Component/Feature ID and anchor, no
duplicates, change only the affected sections with the sync tools (never hand-edit generated
HTML), test before publishing, verify the live page, and do not publish unrelated changes.

Version format: `YYYY-Www` (ISO week of the release date), for example `2026-W52`.

## Statuses

| Status | Meaning |
| --- | --- |
| `IN_PROGRESS` | Being implemented |
| `READY_FOR_RELEASE` | Accepted in the project; waiting for the next Handoff release |
| `RELEASED` | Published in a Handoff release (see history) |
| `ON_HOLD` | Accepted earlier but held back; reason required |

## Ready for Release

| Item | Type | Accepted | Evidence | Handoff sections | Notes |
| --- | --- | --- | --- | --- | --- |
| Shared Form Fields on all running screens | Improvement | 2026-12-21 | [Report](../reports/FORM_FIELDS_MIGRATION_20261221.md) | F-01…F-12, FORM-01…FORM-03 | The field engine source is already embedded since Handoff `e094670`; the F section text does not describe the migration yet |
| Master Record: optional `title(mode, record)` | Improvement | 2026-12-22 | [Report](../reports/HRM_STANDARD_CALENDAR_20261222.md) | Master Record section (F-ID to confirm at release) | Additive; default title unchanged. Found while building HRM Lịch công chuẩn. Not published. |

## Release notes template

```markdown
### <Version> — <Release Date>

Handoff commit: <sha> · Live verified: <date, check>

- New Components: <ID — name>
- Improvements: <ID — change>
- Bug Fixes: <ID — fix>
- Breaking Changes: <none | change and migration>
```

## Release history

Released before this policy, each published right after implementation (no version):

| Date | Handoff commit | Content |
| --- | --- | --- |
| 2026-12-22 | `e094670` | New: H-01…H-03 Numeric Components (STD-NUM-001). Improvement: F-04 Number Input gains Gold Weight, Gold Purity, Custom Number (F-04.08–10). Bug fix: Editable Lines number cell input disappeared on typing |
| 2026-12-22 | `15bbc28` | New: G-01…G-03 Keyboard Shortcuts. Improvement: D-01 Button, A-10 Business Action Group, "Phím tắt" view |
| 2026-12-21 | `5c02b10` | New: Form Fields Guideline, 57 cards F-01…F-12 |
