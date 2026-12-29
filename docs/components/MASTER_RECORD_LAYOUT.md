# SEVAGO — Master Record Detail Layout (Shared Record Layout + People Components)

Status: **v1.0 · NEW · Accepted by Product Design 2026-12-28 · Released (Handoff 2026-W53.1, N-01 / N-02)**.
Live page: `#/apps/component/master-record-demo` → primary tab **Detail Layout** (Playground, 13 secondary tabs) and the
**Business Demos** (the other nine primary tabs, §16).
Principle: **One Master Record — Multiple Layout Patterns — Independent Business Configuration.**

Not migrated to any module yet (one page at a time after this release). Published: GitHub Pages (`main` 4d9a505) and Component Handoff 2026-W53.1.

## 1. Sources

| Part | Source | Global |
| --- | --- | --- |
| Shared Record Layout (engine) | `src/shared-record-layout.js`, `src/shared-record-layout.css` | `SEVAGO_RECORD_LAYOUT` (version `1.0-draft`) |
| People Components | `src/shared-people.js`, `src/shared-people.css` | `SEVAGO_PEOPLE` (version `1.0-draft`) |
| Additive exports | `SEVAGO_PERSON.avatarURL`, `SEVAGO_FORM_FIELDS.tooltip` | ENHANCEMENT (additive, no behaviour change) |
| Demo (configuration + Mock data only) | `src/modules/record-layout-demo-data.js`, `record-layout-demo-guide.js`, `record-layout-demo-page.js`, `record-layout-demo.css` | `SEVAGO_RECORD_LAYOUT_DEMO` (page API) |
| Test | `tests/master-record-layout.cjs` (MRL-01…MRL-21) | — |

Reused (not copied): Master Layout Page Header + Page Actions allocation (`SEVAGO_UI.createPageHeader`), Master Tabs /
Secondary Tabs, Shared Value Renderer (`SEVAGO_RECORD_FIELDS` + `SEVAGO_CELL`), Status Badge (cell tag tones), Person
Renderer (`SEVAGO_PERSON`), Form Fields (`SEVAGO_FORM_FIELDS`, edit mode, search, Demo Controls), Embedded Table
(`SEVAGO_UI.createTable` mode `embedded`), Common Selection Dialog (People Picker), Master Dialog (confirm with required
reason, full lists), Image Preview, Attachments normalize, Toast, Loading, Sticky Footer (`.sr-sticky-footer`),
Section card (`.sr-form-section`), Numeric Standard (`SEVAGO_NUMBER`).

## 2. Overview & Architecture (Handoff 11.1)

`SEVAGO_RECORD_LAYOUT.create(element, config)` renders one record detail. A *pattern* only sets defaults for the regions;
modules declare fields, sections, actions, permissions and data. The engine has no business rule, API or database access.

```
Page (module) ── config ──► SEVAGO_RECORD_LAYOUT ──► A Header (Page Header + Page Actions)
                                                   ├► B Highlights      ├► E Context Panel (own scroll)
                                                   ├► C Navigation      └► F Action Footer (Create/Edit)
                                                   └► D Content: section registry (info, table, comparison, …)
SEVAGO_RECORD_LAYOUT.split(element, {items, detail(id)→config}) = Record List Panel + the same create() as detail.
Opt-in (2026-12-29): `back:{label, run, shortcut}` = Record Header Back in split mode (e.g. Workspace → Proposal List);
`contextInline` (split default 880) = container width from which the Context Panel stays beside Main instead of stacking under it
(`create(el,{contextInline})`, default 1024 = unchanged behaviour).
```

API: `update(next) · setState(state, text) · setTab(key) · setMode(mode) · getDraft() · snapshot() ·
suspend() · resume() · destroy()`. `register(type, render)` adds a section type. `snapshot()` returns
`{engine:'shared-record-layout-v1', pattern, mode, state, tab, secondary, context, width, sections, contextSections, actions, footer}`.

## 3. Anatomy (Handoff 11.2)

| Region | Required | Content | Rules |
| --- | --- | --- | --- |
| A Record Header | Yes | Back, Code (click = copy), H1 name, Status Badges (each with optional caption, e.g. *Phê duyệt* / *Thực hiện*), Business Actions, More | Shared Page Header; actions allocated by `priority`; no title or action repeated in Content |
| B Highlights | No | Avatar (`media.person`) or image (`media.src`, opens Image Preview), subtitle, 3–6 facts, metrics (value, unit, tone, progress) | Do not repeat Header fields other than code + name |
| C Navigation | No | `tabs` (Master Tabs, count), `secondaryTabs[tab]`, `sectionNav` (`true` / `'auto'` ≥ 6 sections) | No tab for short content |
| D Content | Yes | Sections in declared order; `collapsible`, `span:'full'`, `actions`, `description`, `count` (badge next to the title; `false` hides) | Section gap 8px (2026-12-28) |
| E Context Panel | No | `context:{enabled, title, sections}` — people, workflow, timeline, info, related… | Always open, 320px, own scroll. No collapse / expand, no chevron, no 40px rail (2026-12-29; `collapsed` and `toggleContext` removed). Container ≤ 1023px (unless `contextInline`): stacks under Main, the body scrolls |
| F Action Footer | Create / Edit only | `footer.actions` (Hủy, Lưu, special) | Shared Sticky Footer; never in Read-only |
| Record List Panel | Split only | Search (Form Fields), list with status, ↑ ↓ Home End | Always visible, own scroll, no collapse / chevron / rail (2026-12-29; `setList` removed); split container ≤ 719px: list above the Detail (40% height); Full view hides it and keeps the selection |

Section types: `info, text, rich, media, table, summary, comparison, related, attachments, timeline, approval-history,
discussion, audit, people, person-list, participants, approvers, workflow, metrics, custom`.

## 4. Variant Selection Guide (Handoff 11.3)

| Pattern | Use when | Do not use when | Modules | Pros | Cons |
| --- | --- | --- | --- | --- | --- |
| 01 Standard | Master data with few fields, 1–2 child tables (Worker Team, Workcenter, Kho) | Identity profile, workflow | Danh mục sản xuất, Kho, Hệ thống | Fast, full width | No room for operational/approval info |
| 02 Profile | Entity with identity and many groups (Nhân viên, NCC, Khách hàng, Thiết bị) | Short records; transactions | HRM, CRM, Mua hàng · NCC | Highlights + Tabs | Tabs hide content |
| 03 Transaction | Document with lines + totals (Đề nghị mua hàng, Phiếu nhập/xuất) | No line items | Mua hàng, Kho, Bán hàng | Lines + Summary together | Long tables need `maxHeight` |
| 04 Operational | Object running in production (Bag, MO) | Static master data | Thực thi sản xuất, Kế hoạch, QC | Metrics + stages first | Choose key metrics |
| 05 Approval | Record in an approval workflow | No workflow | Đề xuất, Mua hàng, Nghỉ phép, Tài chính | **Single Page** (no tabs); Context Panel *Người xét duyệt* (`approvers`: x/y, status icons, opinions, rank order) → *Xem tiến trình phê duyệt* (Drawer); history in Master Record History | Panel must cap lists |
| 06 Comparison | Before/after change (Điều chuyển, Điều chỉnh lương, BOM) | No before/after | HRM, BOM, Giá | Aligned labels, icon + text change | > 30 fields → only-changes toggle |
| 07 Split Record View | Sequential processing of many records | Container < 1024px | Đề xuất, Thực thi, CSKH | Quick switch, keeps selection | Narrower detail; Full/Split toggle |

Decision tree: workflow → 05 (bulk → 07) · before/after → 06 · running in production → 04 · lines + totals → 03 ·
identity with long groups → 02 · otherwise 01.

## 5. Layout & Styling Spec (Handoff 11.4)

| Property | Implemented | Note / to confirm |
| --- | --- | --- |
| Record Header | `.sevago-page-header.srl-header`: height 48px, padding 8px 0, `box-sizing:border-box`, content centred vertically; Back and Action buttons 32px | 48px per PD 2026-12-29 (replaces 56px of 2026-12-28). Record Header only: the Master Layout Page Header (list pages) is unchanged; the Create / Edit form header of Master Record Demo uses the shared Page Header (48px) without a page override |
| Record Title | 16px / 24px · weight 600 · #303434; **Hug Content**: `flex:0 1 auto`, no width / min-width / flex-grow; gap to Code / Status Group 8px (header-left gap); a long title truncates with ellipsis and the full text in the tooltip (`title`) | Aligned with Page Title 2026-12-28 (PD decision). FIX 2026-12-29: removed `min-width:min(160px,30%)` (short titles took 160px and pushed the Status Group away). Back, Code and Status Group carry `data-header-keep`: the shared Page Actions reserve their full width, so extra Business Actions move to More before the title is cut and the Status Group never shrinks or overlaps the actions. Page Titles of other modules unchanged |
| Design tokens | `--sevago-record-header-height` 48px · `--sevago-record-title-size` / `--sevago-record-title-line` 16px / 24px · `--sevago-record-section-padding` 12px · `--sevago-record-section-gap` 8px (`:root`, `src/shared-record.css`) | Master Record UI Standard 2026-12-29: one source for the Detail (Record Layout) and the Create / Edit form of Master Record Demo (`SEVAGO_RECORD.create({spacing:'record'})`) |
| Page inset | 8px each side = Main Content (`.sm-content`) padding `0 8px 8px`; Detail and Playground wrappers add no padding | FIX 2026-12-29: `.mr-demo-detail>.mr-demo-view` added `0 8px` (16px total) and `.rld-page` `12px 16px 16px` (24px) — removed |
| Section gap / padding | 8px / 12px (card radius 8, border); Main ↔ Context Panel gap 8px | Gap 12 → 8px on 2026-12-28; padding 16 → 12px on 2026-12-29 (PD). No nested wrapper padding inside a section (content elements such as metrics, callouts and comparison cells keep their own padding). Context Panel sections keep 12px 16px (divider list) |
| Section title | 16px / 24px · 600 | |
| Section Title & Counter | Title text + **Shared Counter Badge** (`.sevago-count-badge`, same rule as the Embedded Table count: 20px high, 12px / 500, radius 10, min-width 20) inside the `h2`, both Hug Content, gap 8px; no `justify-between`; the right side of the heading is only for Section Actions. Counted by default: `attachments` (files), `related` (items), `discussion` (comments + replies, live); `table` uses the Embedded Table count in the same title; `count:n` sets it, `count:false` hides it | 2026-12-29 (FIX). Exception: the Approval Progress Counter (2/5) of `approvers` stays right-aligned (approved standard) |
| Body | 14px / 20px | |
| Info row | min 32px (Vertical Stacked: 52px); label column `minmax(96px, 38%)` | No fixed label width |
| Information Grid | `auto`: 3 columns ≥ 1200px container, 2 ≥ 720px, else 1; `columns:'1'/'2'/'3'` (3 → 2 under 960px) | |
| Embedded Table row | 36px | Master Table |
| Context Panel | 320px (2026-12-29: 280px step removed); ≤ 1023px: open = overlay, collapsed = 40px rail kept in the flow (always reopenable); rail 40px | **Product Design to confirm** widths |
| Record List | 300px; 260px ≤ 1199px; rail 40px | |
| Avatar | 24 / 28 / 32 / 40px | `size` property |
| Person List row | 48px (Basic 40px), 56px max with note | |
| Status colours | Existing cell tag tones (green, amber, red, blue, neutral) | Always icon + text; no new tokens |

## 6. Component Configuration (Handoff 11.5)

Examples in the live guide (tab *Hướng dẫn & Handoff* → 11.5) for Nhân sự, Bag, Mua hàng, Đề xuất, Worker Team and
Điều chuyển nhân sự. Minimal:

```js
SEVAGO_RECORD_LAYOUT.create(el, {
  pattern: 'approval', mode: 'view',
  header: { code: 'DX-2026-00045', title: 'Đề xuất mua thiết bị',
    statuses: [{ caption: 'Phê duyệt', label: 'Chờ phê duyệt', tone: 'blue' }, { caption: 'Thực hiện', label: 'Chưa thực hiện' }],
    actions: can.approve ? [{ id: 'approve', label: 'Phê duyệt', icon: 'check', primary: true, run }] : [] },
  notice: state === 'rejected' ? { kind: 'error', title: 'Đề xuất đã bị từ chối', text: 'Lý do: …' } : null,
  // Single Page Layout: no tabs
  sections: [{ id: 'sender', type: 'info', fields: [{ key: 'req', label: 'Người gửi', type: 'person', value }] },
    { id: 'files', type: 'attachments', files }, { id: 'discussion', type: 'discussion', comments }],
  context: { enabled: true, sections: [{ type: 'workflow', steps, maxPeople: 4,
    history: { label: 'Xem lịch sử phê duyệt', title: 'Lịch sử phê duyệt', items } }] },
  onAction(id, payload) {}
});
```

Information field: `{key, label, type, value, span:'full', copy, editable, required, edit:{type}, options, visible, locked}`;
types = every `SEVAGO_RECORD_FIELDS` type plus `status` `{label, tone}`, `reference` `[{id,label}]` (→ `onAction('open-reference')`)
and `persons`. Read-only renders text through the Shared Value Renderer — never disabled inputs.

## 7. People Components (`SEVAGO_PEOPLE`)

| Component | API | Notes |
| --- | --- | --- |
| Avatar | `avatar(person, {size})` | Photo with initials / icon fallback (`hydrate(root)` handles broken images) |
| Person List | `personList(el, {items, variant:'basic'|'subtitle'|'status'|'action', size, maxVisible, action, onAction})` | “Xem tất cả n người” → Master Dialog list, search when > 8 |
| Avatar Group | `avatarGroup(el, {people, layout:'stacked'|'inline'|'grid', size, maxVisible, maxRows, readOnly, disabled, add, onChange})` | Adaptive overflow (ResizeObserver) or `maxVisible`; +N with tooltip and full list; Add → Common Selection Dialog; does not grow a 36px table row (`maxRows`) |
| Followers Panel | `followers(el, {people, source, readOnly, layout, size, onChange})` | Avatar Group + People Picker |
| Approval Participant List | `participants(el, {items:[{…person, approval, meta, note}], maxVisible:5})` | States `waiting, current, approved, rejected, returned, skipped, overdue` with icon + text; tested with 1/3/12/50/200 people |

## 8. Approval Workflow (demo model, not a company process)

Types Sequential, Parallel (All / Any / Minimum Required), Conditional, Hybrid. Approval states: Nháp, Chờ phê duyệt,
Đang đến lượt, Chưa đến lượt, Đã phê duyệt, Đã từ chối, Yêu cầu bổ sung, Đã thu hồi, Đã hủy, Quá hạn. Business Execution
Status is a separate header badge. Actions (Gửi phê duyệt, Phê duyệt, Từ chối, Yêu cầu bổ sung, Thu hồi, Chuyển người xử lý)
come from the module per state and role; the demo matrix is in the *Approval Workflow* tab. Approve / Reject are hidden
without permission or when the workflow ended. Reject and Return use `SEVAGO_MASTER_DIALOG.confirm` with a required reason;
the reason is shown in the record Notice and in Approval History. Discussion, Approval History and Audit Log are separate
sections; the Context Panel shows only recent opinions with “Xem đầy đủ”.

**Panels without collapse (2026-12-29, ENHANCEMENT · behaviour change, Draft · pending PD review).** Record List Panel
(Split) and Context Panel are always open: the header chevron, collapsed state and 40px rail are removed and the header keeps
16px padding on both sides (no empty slot). Widths unchanged (Context 320px; list 300 / 260px), each panel scrolls
independently. Narrow: Context Panel stacks under Main (container ≤ 1023px unless `contextInline`; the record body scrolls),
Split list goes above the Detail at ≤ 719px (40% height, own scroll). Removed API: `toggleContext`, `context.collapsed`,
`onContextToggle`, `split().setList`, `snapshot().list` of the split. Demo Control *Context Panel* has no *Thu gọn*. Applies
to every Master Record Demo screen (Detail Layout 01–07, Business Demos, Quick Approval Workspace). Tests MRL-07, MRL-24.

**Compact Comment Composer (2026-12-29, ENHANCEMENT, Draft · pending PD review).** The `discussion` section has one
composer for comments and replies: no “Bình luận” label (textarea keeps `aria-label`); one container `.srl-composer-box`
owns the only border (1px, radius 6, padding 8px, min-height 80px, focus-within brand border); the textarea is
`SEVAGO_FORM_FIELDS` textarea with `plain` (no nested border / resize handle), `autoResize` (grows to 240px, then scrolls)
and `counter:false`. Footer inside the container, right-aligned in one row: counter `n/1000` (red when over) + primary
**Gửi** 32px, disabled when empty / whitespace or over the limit (`maxLength`, default 1000). Ctrl / Cmd + Enter sends,
Enter inserts a new line. Reply mode reuses the same composer (`data-composer="reply"`, *Trả lời <tên>* + Hủy trả lời in
the footer). No formatting toolbar, mention or attachment action. Guide 11.13; test MRL-30.

**Approval Detail · Single Page + Approval Participants Panel (2026-12-29, ENHANCEMENT + NEW item, Draft · pending PD review).**
Approval Detail has no tabs. Main order: Thông tin đề xuất → Nội dung nghiệp vụ → Embedded Table (optional) → Tài liệu
đính kèm (optional) → Thảo luận (then optional Chứng từ liên quan / Audit Log). Context Panel (320px) shows only the section
type **`approvers`** (*Người xét duyệt*, never collapsible, always visible) and Người theo dõi when configured:

```js
{ type: 'approvers', title: 'Người xét duyệt',
  steps,                                  // same workflow steps; participants: {id, person{employeeId, fullName, avatarUrl}, title, rank, approval, at}
  comments: log,                          // approval opinions [{actor, at, text|reason, status}] grouped per person (≠ Thảo luận)
  maxVisible: 8, workflowTitle, sort: true }
```

It renders the Compact Progress Counter *✓ x/y* on the *Người xét duyệt* title row, right-aligned (2026-12-29: 24px, 12px,
radius 4, tooltip *Đã phê duyệt x/y người*; replaces the *x/y đã duyệt* line + bar; display only — workflow completion comes
from the business state). Status slot 20px: *Đã phê duyệt* / *Đã từ chối* = Filled Circle 20px in the semantic tone colour (green #16794a / red
#b42318) with a white 14px glyph; *Chưa đến lượt* = static Neutral Dot 10px; Quá hạn / Yêu cầu bổ sung / Không cần duyệt =
outline icon 20px. *Đang đến lượt* shows a 10px dot in a 24px box (−2px margin, 20px slot) with a pulse ring
(1800ms ease-out, transform / opacity only; Avatar and row static; other states static; stops when the item is redrawn with
another state; `prefers-reduced-motion` = static). Then the Approval Participant
Item list (`SEVAGO_PEOPLE.approvers`) and *Xem tiến trình phê duyệt* → Master Drawer (size M) with the `workflow` renderer
(sequential, parallel All / Any / Minimum, conditional, current / waiting / skipped). Item: Avatar 32 (photo or initials),
name 14/500 + Shared Tooltip, title 12 secondary, comment icon 16 + counter (only > 0, 99+), status icon 16 (approved
Circle Check green · current Clock amber · overdue Clock red · rejected Circle X red · waiting Circle neutral · returned
Return amber · skipped Minus neutral; labels from `SEVAGO_PEOPLE.APPROVAL`). Padding 8px 0, gap 8px, auto height.
Comment icon → opinions of that person: one short → Shared Popover, several / long → Master Drawer. Order: `rank` desc,
same / missing rank keeps configured order, never by state. Approval History = category Phê duyệt of Master Record History.
Approval actions, permissions and the workflow model are unchanged. Live guide: 11.11.

## 9. Interaction (Handoff 11.6)

Click code = copy (Toast) · reference link = `open-reference` · hover copy button / avatar tooltip / +N tooltip · focus ring,
Escape no longer closes the Context Panel (no overlay; used by Back when configured) · tabs ← → Home End · Record List ↑ ↓ Home End · Long Text clamp
+ “Xem thêm” · Timeline limit + “Xem đầy đủ” · Record List Panel and Context Panel always open (no collapse, 2026-12-29; the Record Header “Thông tin” toggle was removed the same day) · dialogs via Master Dialog ·
attachments Xem (Image Preview) / Tải · avatar overflow adaptive.

## 10. Do & Don't (Handoff 11.7)

Live side-by-side wireframes in the guide: no repeated header info · Context Panel only when needed · stage table not pushed
down by a long panel · Embedded Table without the full Master Table toolbar · no tab for short content · no approve button
without permission · no endless reviewer list · no disabled inputs for a Detail Page.

## 11. Acceptance Checklist (Handoff 11.8)

Product Design, Frontend, BA and QC lists in the guide (11.8). QC items are automated in `tests/master-record-layout.cjs`.

## 12. UI States & Responsive

States `ready, loading, error (Thử lại), empty, not-found, permission`; Locked notice disables changing actions with the
reason; Editable mode shows Form Fields + Sticky Footer. Stress options: long name, very long description, many sections
(Section Navigation), many tabs, many related tables, many approvers, with / without Context Panel, workflow presets.
Viewports verified: 1920×1080, 1440×900, 1366×768, 1024×600 (no horizontal overflow; narrow: Context Panel stacks under Main, 2026-12-29). MRL-24 also checks 768×900.

## 13. Pending Product Design decisions

1. ~~Page Header 48px vs 56px~~ — 2026-12-28: Record Header 56px; **2026-12-29: Record Header 48px** (padding 8px 0, buttons 32px, centred; Record Layout only). 2. ~~Record Title 20px~~ — resolved 2026-12-28: Record Title uses Page Title 16/24, #303434. 3. Context Panel
320px and the narrow stacking breakpoint (1023px; split list 719px). 4. Header status captions (*Phê duyệt*, *Thực hiện*) hidden in narrow containers.
5. Avatar Group stacked overlap (−8px) and +N tooltip content. 6. Participant row shows step · time instead of job title.
7. Loading state = shared Loading markup (no skeleton). 8. Whether Split View stays a pattern or becomes a page mode.

## 14. Lifecycle

Classification: **NEW** (`SEVAGO_RECORD_LAYOUT`, `SEVAGO_PEOPLE`), **ENHANCEMENT** additive (`SEVAGO_PERSON.avatarURL`,
`SEVAGO_FORM_FIELDS.tooltip`), demo-only change on Master Record Demo. Adoption: Component Adoption Matrix (register +
Component section). No module migrated. Candidate modules after acceptance (one page at a time): HRM Nhân sự (hồ sơ),
Thực thi sản xuất (Bag detail), Mua hàng (đề nghị), Đề xuất / phê duyệt, Kế hoạch (MO), Hệ thống · Phân quyền (role detail),
HRM Chấm công (requests).

## 15. Master Record History (2026-12-28)

Opt-in `history` configuration adds the History Trigger to the Record Header (Page Actions) and opens the Master Record History
Drawer. Specification: [MASTER_RECORD_HISTORY.md](MASTER_RECORD_HISTORY.md). API additions: `openHistory()`, `history()`,
`snapshot().history`. The Drawer closes when the record changes, on `suspend()` and on `destroy()`.

## 16. Business Demos · Real-world Application Examples (2026-12-28 · Draft · Pending Product Design Review)

Scope MODULE_ONLY (Module Component / Master Record Demo). The Business Demos apply the patterns to the demo pages so Product
Design, BA, Dev and QC see the component in business use. **No business module is migrated**; global layout and Design System
are unchanged. Detail Layout Playground (component, configuration, variants, states, responsive) is kept as is; both areas
call the same `SEVAGO_RECORD_LAYOUT`.

| Primary tab | Pattern | Detail regions | Data |
| --- | --- | --- | --- |
| Worker Team | 01 Standard | Thông tin nhóm · Phân công · Thông tin tạo và cập nhật; no tab, no Context Panel | CRUD Mock adapter (unchanged) |
| Bag | 04 Operational | Badges *Sản xuất* / *Thực thi*, Highlights + 3 metrics, PAUSE Notice, execution first, Custom Slot, files, related Embedded Table; Context Panel (Người phụ trách, Mốc thời gian) | CRUD Mock adapter |
| Sản phẩm | 02 Profile | Image Highlights (SKU, khối lượng, giá, trạng thái), tabs Thông tin chung / Thông số / Hình ảnh & Tệp (Media Gallery + Attachments) | CRUD Mock adapter |
| Nhân viên | 02 Profile | Avatar Highlights (MSNV, quản lý, ngày tham gia), tabs Hồ sơ / Thông tin bổ sung | CRUD Mock adapter |
| Phiếu nhập | 03 Transaction | Thông tin phiếu, Dòng hàng (Embedded Table + total row), Tổng hợp giá trị (Summary), chứng từ | CRUD Mock adapter |
| BOM | 01 Standard + Embedded Table | Định nghĩa BOM, Thành phần (Embedded Table + total row), tài liệu, Ghi chú cấu hình (Custom Slot); no tab | CRUD Mock adapter |
| Đề xuất mua hàng (new) | 05 Approval | Badges *Phê duyệt* / *Thực hiện*, Notice, **Single Page** (Thông tin đề xuất, Danh sách hàng, Tài liệu, Thảo luận), Context Panel *Người xét duyệt* (`approvers`) + *Xem tiến trình phê duyệt*; Lịch sử phê duyệt in Master Record History | 7 Mock proposals, in memory |
| Điều chuyển nhân sự (new) | 06 Comparison | Thông tin điều chuyển, So sánh trước / sau (9 rows, only-changes toggle), Context Panel Người xét duyệt (`approvers`); Lịch sử phê duyệt in Master Record History | 5 Mock transfers (before = shared `SEVAGO_HRM_DATA`), in memory |
| Danh sách xét duyệt (new; FIX 2026-12-29) | Proposal List → 07 Split Record View | Default = **Danh sách đề xuất** on the Shared Advanced Data Table (STT, Mã, Tên, Loại, Người đề xuất, Phòng ban, Ngày đề xuất, Hạn phê duyệt, Người đang xét duyệt, Trạng thái, Mở chi tiết; dates Mock). A row opens the **Quick Approval Workspace**: `split()` over the table's current rows (`getSearchRows`: filter, search, sort), the clicked record active, Detail Single Page + Approval Participants Panel (inline from 880px via `contextInline`). Back / Esc returns to the same table instance (filter, search, sort, page kept; scroll restored). Decisions sync the mini list and the table; no auto-advance | Same in-memory store |

Rules applied: configuration only (`src/modules/record-demo-detail.js`, `src/modules/record-business-demo.js`); values go
through `SEVAGO_RECORD_FIELDS.cell` (same renderer as the list); Header fields (code, name, status) are not repeated in the
content; Master Record History is the Header Trigger (`history`), Business History stays a tab / section; Context Panel only on
Bag, Đề xuất, Điều chuyển; Create / Edit keep the existing `SEVAGO_RECORD` form (validation, editable lines, upload, Sticky
Footer) and Save returns to the Detail; actions follow the existing permission contract (hidden when never allowed, disabled
with the reason while locked). Shortcuts kept: F4 Chỉnh sửa, Esc Back (opt-in `header.back.shortcut`, additive engine option;
no Context Panel overlay since 2026-12-29). Approval decisions use the Detail Layout demo workflow model
(`SEVAGO_RECORD_LAYOUT_DEMO_DATA`), Master Dialog (reason required for Từ chối / Yêu cầu bổ sung) and Common Selection Dialog;
*Vai trò phê duyệt* in Demo Controls; Reset Demo Data restores the in-memory decisions only.

Handoff guide: *Hướng dẫn & Handoff → 11.10 Real-world Application Examples* (mapping table with open buttons, 9 visual examples
for the 7 patterns, three configuration examples, Do & Don't, BA / Dev decision guide). Test: `tests/master-record-business-demos.cjs`
(MRB-01…MRB-14). Not published: waits for Product Design acceptance (Weekly Release).
