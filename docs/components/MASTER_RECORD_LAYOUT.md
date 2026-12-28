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
```

API: `update(next) · setState(state, text) · setTab(key) · toggleContext(force) · setMode(mode) · getDraft() · snapshot() ·
suspend() · resume() · destroy()`. `register(type, render)` adds a section type. `snapshot()` returns
`{engine:'shared-record-layout-v1', pattern, mode, state, tab, secondary, context, width, sections, contextSections, actions, footer}`.

## 3. Anatomy (Handoff 11.2)

| Region | Required | Content | Rules |
| --- | --- | --- | --- |
| A Record Header | Yes | Back, Code (click = copy), H1 name, Status Badges (each with optional caption, e.g. *Phê duyệt* / *Thực hiện*), Business Actions, More | Shared Page Header; actions allocated by `priority`; no title or action repeated in Content |
| B Highlights | No | Avatar (`media.person`) or image (`media.src`, opens Image Preview), subtitle, 3–6 facts, metrics (value, unit, tone, progress) | Do not repeat Header fields other than code + name |
| C Navigation | No | `tabs` (Master Tabs, count), `secondaryTabs[tab]`, `sectionNav` (`true` / `'auto'` ≥ 6 sections) | No tab for short content |
| D Content | Yes | Sections in declared order; `collapsible`, `span:'full'`, `actions`, `description`, `count` | Section gap 8px (2026-12-28) |
| E Context Panel | No | `context:{enabled, collapsed, title, sections}` — people, workflow, timeline, info, related… | Toggle, collapse to a 40px rail, own scroll; overlay when the container is ≤ 1023px |
| F Action Footer | Create / Edit only | `footer.actions` (Hủy, Lưu, special) | Shared Sticky Footer; never in Read-only |
| Record List Panel | Split only | Search (Form Fields), list with status, ↑ ↓ Home End | Collapses to 40px; Full view hides it and keeps the selection |

Section types: `info, text, rich, media, table, summary, comparison, related, attachments, timeline, approval-history,
discussion, audit, people, person-list, participants, workflow, metrics, custom`.

## 4. Variant Selection Guide (Handoff 11.3)

| Pattern | Use when | Do not use when | Modules | Pros | Cons |
| --- | --- | --- | --- | --- | --- |
| 01 Standard | Master data with few fields, 1–2 child tables (Worker Team, Workcenter, Kho) | Identity profile, workflow | Danh mục sản xuất, Kho, Hệ thống | Fast, full width | No room for operational/approval info |
| 02 Profile | Entity with identity and many groups (Nhân viên, NCC, Khách hàng, Thiết bị) | Short records; transactions | HRM, CRM, Mua hàng · NCC | Highlights + Tabs | Tabs hide content |
| 03 Transaction | Document with lines + totals (Đề nghị mua hàng, Phiếu nhập/xuất) | No line items | Mua hàng, Kho, Bán hàng | Lines + Summary together | Long tables need `maxHeight` |
| 04 Operational | Object running in production (Bag, MO) | Static master data | Thực thi sản xuất, Kế hoạch, QC | Metrics + stages first | Choose key metrics |
| 05 Approval | Record in an approval workflow | No workflow | Đề xuất, Mua hàng, Nghỉ phép, Tài chính | Workflow, approvers, opinions in Context Panel | Panel must cap lists |
| 06 Comparison | Before/after change (Điều chuyển, Điều chỉnh lương, BOM) | No before/after | HRM, BOM, Giá | Aligned labels, icon + text change | > 30 fields → only-changes toggle |
| 07 Split Record View | Sequential processing of many records | Container < 1024px | Đề xuất, Thực thi, CSKH | Quick switch, keeps selection | Narrower detail; Full/Split toggle |

Decision tree: workflow → 05 (bulk → 07) · before/after → 06 · running in production → 04 · lines + totals → 03 ·
identity with long groups → 02 · otherwise 01.

## 5. Layout & Styling Spec (Handoff 11.4)

| Property | Implemented | Note / to confirm |
| --- | --- | --- |
| Record Header | Shared Page Header with `.srl-header{min-height:56px}`; Back 32 × 32 | 56px per *Update — Master Record Business Demos* (2026-12-28). Record Header only: the Master Layout Page Header (list pages) stays 48px |
| Record Title | 16px / 24px · #303434; font family and weight inherit the shared Page Title | Aligned with Page Title 2026-12-28 (PD decision) |
| Content padding | 16px | |
| Section gap / padding | 8px / 16px (card radius 8, border); Main ↔ Context Panel gap 8px | 12px → 8px on 2026-12-28 (Business Demos guideline sync) |
| Section title | 16px / 24px · 600 | |
| Body | 14px / 20px | |
| Info row | min 32px (Vertical Stacked: 52px); label column `minmax(96px, 38%)` | No fixed label width |
| Information Grid | `auto`: 3 columns ≥ 1200px container, 2 ≥ 720px, else 1; `columns:'1'/'2'/'3'` (3 → 2 under 960px) | |
| Embedded Table row | 36px | Master Table |
| Context Panel | 320px; 280px container ≤ 1359px; overlay ≤ 1023px; rail 40px | **Product Design to confirm** widths |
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
  tabs: [{ key: 'content', label: 'Nội dung' }, { key: 'history', label: 'Lịch sử phê duyệt', count: 4 }],
  sections: [{ id: 'sender', tab: 'content', type: 'info', fields: [{ key: 'req', label: 'Người gửi', type: 'person', value }] }],
  context: { enabled: true, sections: [{ type: 'workflow', steps }, { type: 'participants', items, maxVisible: 5 }] },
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

## 9. Interaction (Handoff 11.6)

Click code = copy (Toast) · reference link = `open-reference` · hover copy button / avatar tooltip / +N tooltip · focus ring,
Escape closes the overlay Context Panel and returns focus · tabs ← → Home End · Record List ↑ ↓ Home End · Long Text clamp
+ “Xem thêm” · Timeline limit + “Xem đầy đủ” · Context toggle (“Thông tin”) and collapse rail · dialogs via Master Dialog ·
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
Viewports verified: 1920×1080, 1440×900, 1366×768, 1024×600 (no horizontal overflow; Context Panel overlay when narrow).

## 13. Pending Product Design decisions

1. ~~Page Header 48px vs 56px~~ — 2026-12-28: Record Header 56px (Record Layout only; Master Layout list header unchanged 48px). 2. ~~Record Title 20px~~ — resolved 2026-12-28: Record Title uses Page Title 16/24, #303434. 3. Context Panel
320/280px and overlay breakpoint. 4. Header status captions (*Phê duyệt*, *Thực hiện*) hidden in narrow containers.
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
| Đề xuất mua hàng (new) | 05 Approval | Badges *Phê duyệt* / *Thực hiện*, Notice, tabs Nội dung / Thảo luận / **Lịch sử phê duyệt** (Business History), Context Panel Tiến trình + Người xét duyệt | 7 Mock proposals, in memory |
| Điều chuyển nhân sự (new) | 06 Comparison | Thông tin điều chuyển, So sánh trước / sau (9 rows, only-changes toggle), Lịch sử phê duyệt; Context Panel Tiến trình | 5 Mock transfers (before = shared `SEVAGO_HRM_DATA`), in memory |
| Danh sách xét duyệt (new) | 07 Split Record View | `split()` list of all 12 proposals + transfers (waiting first); Detail keeps the pattern of each record | Same in-memory store |

Rules applied: configuration only (`src/modules/record-demo-detail.js`, `src/modules/record-business-demo.js`); values go
through `SEVAGO_RECORD_FIELDS.cell` (same renderer as the list); Header fields (code, name, status) are not repeated in the
content; Master Record History is the Header Trigger (`history`), Business History stays a tab / section; Context Panel only on
Bag, Đề xuất, Điều chuyển; Create / Edit keep the existing `SEVAGO_RECORD` form (validation, editable lines, upload, Sticky
Footer) and Save returns to the Detail; actions follow the existing permission contract (hidden when never allowed, disabled
with the reason while locked). Shortcuts kept: F4 Chỉnh sửa, Esc Back (opt-in `header.back.shortcut`, additive engine option;
the narrow Context Panel overlay closes first). Approval decisions use the Detail Layout demo workflow model
(`SEVAGO_RECORD_LAYOUT_DEMO_DATA`), Master Dialog (reason required for Từ chối / Yêu cầu bổ sung) and Common Selection Dialog;
*Vai trò phê duyệt* in Demo Controls; Reset Demo Data restores the in-memory decisions only.

Handoff guide: *Hướng dẫn & Handoff → 11.10 Real-world Application Examples* (mapping table with open buttons, 9 visual examples
for the 7 patterns, three configuration examples, Do & Don't, BA / Dev decision guide). Test: `tests/master-record-business-demos.cjs`
(MRB-01…MRB-14). Not published: waits for Product Design acceptance (Weekly Release).
