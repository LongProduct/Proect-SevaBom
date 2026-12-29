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

Steps 1–3 are steps 3–7 of the mandatory
[Shared Component lifecycle](../standards/PAGE_REDESIGN_STANDARD.md#8-shared-component-lifecycle-and-synchronization):
after acceptance a component may be synchronized to project pages at once (recorded in the
[Component Adoption Matrix](../components/COMPONENT_ADOPTION_MATRIX.md)); only the Handoff waits for the weekly cycle.

**Publish scope (2026-12-25).** The Handoff contains Module Component content only and embeds the Component Handoff
build (`build/component-handoff-app.html`, see [Handoff README](README.md#publish-scope--component-handoff-build-2026-12-25));
business modules, business Sidebar and unrelated demo data are never published there. The SEVA BOM website keeps
publishing the whole project for UI/UX, Business Flow and Shared Component adoption checks.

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

## Ready for Release — Pending Handoff Changelog

This list is the **Pending Handoff Changelog**: every accepted (or awaiting acceptance) change waiting for the next
weekly Handoff update. New entries state the update class in *Type*: `FIX`, `ENHANCEMENT`, `MIGRATION` or `NEW`
(older entries: Bug Fix = FIX, Improvement = ENHANCEMENT, New Component = NEW, Guideline = documentation).
Page migrations (`MIGRATION`) are listed only when they change what the Handoff documents; otherwise they are
tracked in the Adoption Matrix alone.

| Item | Type | Accepted | Evidence | Handoff sections | Notes |
| --- | --- | --- | --- | --- | --- |
| Master Record Business Demos + guide 11.10 Real-world Application Examples; Record Layout Record Header 48px (2026-12-29, was 56px), section padding 12px, section gap 8px, opt-in `header.back.shortcut` | ENHANCEMENT · MIGRATION (demo pages) | Pending Product Design Review (`IN_PROGRESS` until accepted) | `master-record-business-demos` 19/19, `master-record-layout` 28/28, `master-record-update391` 23/23, `keyboard-shortcuts` 12/12 · 2026-12-28 | N-01 (Layout & Styling values, new Real-world Application Examples) | Not published; prepare the N-01 sync with the handoff tools only after acceptance |
| Master Record UI Standard — root tokens (Header 48, Title 16/24, Section padding 12, gap 8); Record Layout reads them; `SEVAGO_RECORD.create({spacing:'record'})` opt-in, enabled for Master Record Demo | ENHANCEMENT (opt-in) | Pending Product Design Review | `master-record-layout`, `master-record-business-demos` · 2026-12-29 | N-01 (Layout & Styling, tokens), G-02 (form option) | Not published |
| Master Record Approval Detail — Single Page (no tabs) + Approval Participants Panel: section `approvers` (x/y, rank order, *Xem tiến trình phê duyệt* → Master Drawer), NEW Approval Participant Item (status icon, opinions Popover / Drawer), Approval History in Master Record History, Context Panel 320px, icons `circle` / `comment` | ENHANCEMENT + NEW (Approval Participant Item) | Pending Product Design Review | `master-record-layout` 37/37 (MRL-09/10/11/20/22/25–29), `master-record-business-demos` 19/19 · 2026-12-29 | N-01 (05 Approval, 11.11), N-02 (Approval Participant Item) | Not published |
| Master Record Layout · Section Title & Counter: Shared Counter Badge (`.sevago-count-badge` = Embedded Table count) next to the title, gap 8, 20 / 12px; Attachments / Related / Discussion counted; right side = Section Actions; Approval Progress Counter stays right | FIX | Pending Product Design Review | `master-record-layout` MRL-34 · 2026-12-29 | N-01 (Section, 11.4) | Not published |
| Master Record Detail · Record Title Hug Content (no min-width, gap 8 to Status Group, 16/24/600, ellipsis + tooltip); Page Actions opt-in `[data-header-keep]` keeps Back / Code / Status full width | FIX | Pending Product Design Review | `master-record-layout` MRL-33 · 2026-12-29 | N-01 (Record Header, 11.4) | Not published |
| Master Record Demo · Nhân viên synced with the Module Nhân sự profile (6 tabs, 22 groups, 48 fields, 9 tables; synthetic Mock; Detail 02 Profile) — demo configuration only | ENHANCEMENT | Pending Product Design Review | `master-record-employee-hrm` MRE-01…06, `master-record-business-demos`, `master-record-update391`, `shared-cell-renderer-hotfix` · 2026-12-29 | Master Record Demo (Nhân viên tab) | Not published |
| Shared Approval Status Icon · Filled Circle 20px + white glyph (approved / rejected), pulse (current), static Neutral Dot (waiting), slot 20px | ENHANCEMENT | Pending Product Design Review | `master-record-layout` MRL-32, MRL-26, MRL-31 · 2026-12-29 | N-02 (Approval Participant Item), N-01 (11.11) | Not published |
| Approval Participants Panel · Compact Progress Counter (title row, 24 / 12 / radius 4, tooltip) + pulse for Đang đến lượt (dot 10 / box 24, 1800ms ease-out, reduced motion) — `SEVAGO_PEOPLE.progressCounter`, `statusIcon` | ENHANCEMENT | Pending Product Design Review | `master-record-layout` MRL-31, MRL-26 · 2026-12-29 | N-01 (11.11), N-02 (Approval Participant Item) | Not published |
| Master Record Detail Layout · Record List Panel + Context Panel without collapse / expand (no chevron, collapsed state, rail; widths kept; narrow = stack); removed `toggleContext`, `context.collapsed`, `setList` | ENHANCEMENT (behaviour change) | Pending Product Design Review | `master-record-layout` MRL-07, MRL-24 · 2026-12-29 | N-01 (11.2, 11.4, 11.6, 07 Split) | Not published |
| Master Record Layout · Compact Comment Composer (`discussion`: one border, padding 8, min-height 80, auto-resize, counter + Gửi 32 in one row, Ctrl/Cmd+Enter, Reply reuses composer); Form Fields textarea `autoResize` / `maxHeight` / `plain` / `counter:false` (additive) | ENHANCEMENT | Pending Product Design Review | `master-record-layout` MRL-30 · 2026-12-29 | N-01 (11.13, discussion section), F (Textarea options) | Not published |
| Master Record Demo · Danh sách xét duyệt: Proposal List (Shared Advanced Data Table) → Quick Approval Workspace (07 Split) → Back with state restore; `split({back})`, `contextInline` opt-in | FIX + ENHANCEMENT (opt-in) | Pending Product Design Review | `master-record-business-demos` 20/20 (MRB-10/14/15), `master-record-layout` · 2026-12-29 | N-01 (07 Split, 11.10, 11.12) | Not published |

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

### 2026-W53.1 — 28/12/2026

Handoff commit: `1802099` · App: `main` of LongProduct/Proect-SevaBom = `4d9a505` (components) + release documentation commit · Live verified: 28/12/2026 (Playwright, both sites)

Release requested by the Product Design Lead on 28/12/2026 after accepting Master Record Detail Layout, People Components and
Master Record History. Second release of week 53 (2026-W53 shipped the Filter First Column Menu the same day). The values listed as
Product Design decisions in the specifications ship as implemented. Tools: `docs/handoff/tools/component/sync_w53_1_release.py`,
`measure-w53-1.cjs`, catalog `components.txt` (N-01…N-03); test `tests/w53-1-release-handoff.cjs`.

- New Components: N-01 Master Record Detail Layout (`SEVAGO_RECORD_LAYOUT`, 7 patterns) · N-02 People Components
  (`SEVAGO_PEOPLE`) · N-03 Master Record History (`SEVAGO_RECORD_HISTORY`: Trigger, Drawer, Activity Timeline, Event Item, Field
  Change Diff, Table Change Log, Detail Dialog). Each entry has the full guideline (overview, anatomy, variants / decision guide,
  layout & tokens, configuration, API contract, interaction, Do & Don’t, states, acceptance checklist), measured UI
  Specification (1440 × 900) and interactive demo buttons on the real Master Record Demo (section type `rlive`).
- Improvements: K-01 Master Dialog `stacked` + `setWidth` · K-02 Drawer expand 480 ↔ 640 · D-09 Modal Portal `stack` + `isOpen()` ·
  G-02 Record Title = Page Title 16 / 24 #303434, Detail Layout · F-01 `SEVAGO_FORM_FIELDS.tooltip`
- Bug Fixes: D-09 mouse-wheel / touch scrolling inside a modal opened from a page control · Detail Layout guide navigation
  scrolls only the guide content (demo frame)
- Breaking Changes: none (all shared changes are opt-in or additive)

| Item (Pending row) | Type | Released as |
| --- | --- | --- |
| Master Record Detail Layout + People Components (+ `SEVAGO_PERSON.avatarURL`, `SEVAGO_FORM_FIELDS.tooltip`) | NEW · ENHANCEMENT | N-01, N-02, G-02, F-01 |
| Master Record History (+ Master Dialog `stacked`, Modal Portal `stack`, FIX Modal Portal wheel) | NEW · ENHANCEMENT · FIX | N-03, K-01, K-02, D-09 |

Status of every row: `RELEASED`.

### 2026-W53 — 28/12/2026

Handoff commit: `7a7e545` · App: `main` of LongProduct/Proect-SevaBom (commit “Weekly Component Release 2026-W53”) · Live verified: 28/12/2026 (Playwright, both sites)

Release requested by the Product Design Lead on 28/12/2026 for the Filter First Column Menu (UI accepted). The M-01 chip
FIX ships with it by Product Design decision, because the embedded build already contains it. Tools:
`docs/handoff/tools/component/sync_w53_release.py`, `measure-w53.cjs`; test `tests/w53-release-handoff.cjs`.

- New Components: none (the Column Menu entries are updated in place)
- Improvements: C-16 Column Context Menu (Filter First): Filter Area in the menu, collapse, search, select / clear all, counts,
  independent value list scroll, fixed controls, Xóa bộ lọc / Hủy / Áp dụng, full specification and interactive demo ·
  C-18 Column Filter Popover (inside the menu; separate popover only with `filterFirst:false`) · QRY-05 flow · C-02 option
  `columnMenu.filterFirst`
- Bug Fixes: C-16 menu of a visible column before a pinned column · M-01 Active Filter chip removed
- Breaking Changes: “Di chuyển sang trái / phải” and “Tạo nhóm với cột này / Quản lý nhóm” are no longer in the Column Menu;
  use header drag & drop, Quản lý cột and the Toolbar Group By (unchanged). `columnMenu:{filterFirst:false}` restores the
  separate filter popover only, not the removed entries.

| Item (Pending row) | Type | Released as |
| --- | --- | --- |
| Filter First Column Menu + bỏ Di chuyển / Tạo nhóm khỏi Column Menu (+ FIX cột trước cột ghim) | ENHANCEMENT · FIX | C-16, C-18, QRY-05, C-02 |
| List Overview Panel · Active Filter chip removed | FIX | M-01 |

Status of every row: `RELEASED`.

### 2026-W52 — 25/12/2026

Handoff commit: `8906e3c` · App: `main` of LongProduct/Proect-SevaBom (commit “Weekly Component Release 2026-W52”) · Live verified: 25/12/2026 (Playwright, both sites)

Release requested by the Product Design Lead on 25/12/2026; the request counts as acceptance of the
whole Pending Handoff Changelog (14 component items + the HRM module listed for traceability). The embedded
application in the Handoff is the tested W52 build. Tools: `docs/handoff/tools/component/sync_w52_release.py`,
`measure-w52.cjs`; test `tests/w52-release-handoff.cjs`.

- New Components: I-01 Embedded Data Table (Embedded Mode) · I-02 Data Entry Patterns · I-03 Visual Container,
  Context & Lean Defaults · J-01 Common Selection Dialog · J-02 Selection Pattern & Field Triggers · K-01 Master
  Dialog · K-02 Master Drawer · L-01 Inline Hierarchy · L-02 Expandable Row & Multi-level Nested Table · M-01 List
  Overview Panel
- Improvements: A-10 Page Actions `leading` · C-02 engine options (`pageSizes` / `pageSize` / `stateText`,
  `api.focusCell`, `hierarchy` / `expandable`, `onFiltersChange`) · D-01 Button `ghost` · D-09 Modal Portal
  `beforeClose`, Dialog standard → K-01/K-02 · F-01 Form Fields on all running screens · F-07 `peoplepicker` /
  `entitypicker` · G-02 Master Record `title(mode, record)` and field selection → Form Field Trigger
- Bug Fixes: G-02 Master Record active tab indicator (straight 2px, radius 0) · D-09 / K-01 required-field label
  inside `<dialog>` · HRM synthetic gender (Vietnamese `Thị` match; app only, not in Handoff)
- Breaking Changes: none (every option is additive; tables / pages without the option are unchanged)
- Not in Handoff: HRM · Nhân sự module (module page, released in the app only)

| Item (Pending row) | Type | Released as |
| --- | --- | --- |
| Shared Form Fields on all running screens | Improvement | F-01 (W52 section) |
| Master Record: optional `title(mode, record)` | Improvement | G-02 (W52 section) |
| Embedded Data Table + `pageSizes` / `pageSize` / `stateText` | NEW + ENHANCEMENT | I-01, C-02 |
| Embedded Data Table v1.1 · Data Entry + `api.focusCell` | ENHANCEMENT | I-02, C-02 |
| Embedded Data Table · Visual Container Standard | ENHANCEMENT | I-03 |
| HRM · Nhân sự module + Sidebar icons | NEW (module) | App only |
| List Overview Panel + `onFiltersChange` + Page Actions `leading` + Button `ghost` | NEW · ENHANCEMENT | M-01, C-02, A-10, D-01 |
| Embedded Data Table · Context Defaults | ENHANCEMENT | I-03 |
| Embedded Data Table · Lean Defaults + Barcode Entry | ENHANCEMENT | I-03, I-02 |
| Common Selection Dialog + Modal Portal `beforeClose` | NEW | J-01, D-09 |
| Common Selection Pattern Guideline + `peoplepicker` / `entitypicker` + `embeddedAction` | Guideline + ENHANCEMENT | J-02, F-07, J-01 |
| Master Record tabs · straight active indicator | FIX | G-02 |
| Master Record field `selection` → Form Field Trigger | ENHANCEMENT | G-02, J-02 |
| Master Dialog & Drawer v1.0-draft + FIX label in `<dialog>` | NEW · FIX | K-01, K-02, D-09 |
| Hierarchy & Expandable Table v1.0-draft | ENHANCEMENT · NEW | L-01, L-02, C-02 |

Status of every row: `RELEASED`. Component status in the project stays as recorded in the Adoption Matrix
(drafts remain `1.0-draft`; Handoff publication is not a page migration).


Released before this policy, each published right after implementation (no version):

| Date | Handoff commit | Content |
| --- | --- | --- |
| 2026-12-28 | `1802099` | 2026-W53.1 (see above): New N-01 Master Record Detail Layout, N-02 People Components, N-03 Master Record History; Improvements K-01, K-02, D-09, G-02, F-01; FIX D-09 wheel in modal |
| 2026-12-28 | `7a7e545` | 2026-W53 (see above): C-16 Filter First Column Menu, C-18, QRY-05, C-02; FIX M-01 chip |
| 2026-12-25 | `990a051` | Publish scope: embedded app = Component Handoff build (Module Component only; no business modules / Sidebar / catalog); all 196 IDs, anchors, measurements kept. FIX: M-01 chart tooltip (Shared Tooltip, own width) |
| 2026-12-25 | `8906e3c` | 2026-W52 (see above): New I-01…I-03, J-01, J-02, K-01, K-02, L-01, L-02, M-01; Improvements A-10, C-02, D-01, D-09, F-01, F-07, G-02 |
| 2026-12-22 | `e094670` | New: H-01…H-03 Numeric Components (STD-NUM-001). Improvement: F-04 Number Input gains Gold Weight, Gold Purity, Custom Number (F-04.08–10). Bug fix: Editable Lines number cell input disappeared on typing |
| 2026-12-22 | `15bbc28` | New: G-01…G-03 Keyboard Shortcuts. Improvement: D-01 Button, A-10 Business Action Group, "Phím tắt" view |
| 2026-12-21 | `5c02b10` | New: Form Fields Guideline, 57 cards F-01…F-12 |
