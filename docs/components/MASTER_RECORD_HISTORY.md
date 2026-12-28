# Master Record History — v1.0-draft (2026-12-28)

**Status:** NEW · v1.0 — **Accepted by Product Design 2026-12-28 · Released (Handoff 2026-W53.1, N-03)**. Scope GLOBAL_SHARED.
**Source:** `src/shared-record-history.js` / `.css` (`SEVAGO_RECORD_HISTORY`). **Live:** Component → Master Record Demo →
**Detail Layout → Record History** (`#/apps/component/master-record-demo`), Trigger also on all 7 Detail Layout patterns.
**Guide:** Detail Layout → *Hướng dẫn & Handoff* → *Master Record History* (H.1–H.16). **Test:** `tests/master-record-history.cjs`.

History appears only when the user asks for it. Record Detail keeps its whole space for business data; a Trigger in the
Record Header opens a right Drawer. Configure, Don't Rebuild: modules pass a configuration and a data provider per record ID.

## 1. Components

| Component | API | Reuses |
|---|---|---|
| MasterRecordHistory | `SEVAGO_RECORD_LAYOUT` config `history` (Trigger + Drawer, closes when the record changes / layout suspends or is destroyed) | Record Layout, Page Actions |
| RecordHistoryTrigger | `trigger({placement:'header'|'overflow', onOpen})` → `{element, action}` | Shared Button, icon `history` |
| RecordHistoryDrawer | `open(config)` → `{element, close, reload, snapshot}` | Master Drawer (`SEVAGO_MASTER_DIALOG.drawer`, 480 / 640), Standard Tabs, Form Fields (search, select, daterange), Loading |
| ActivityTimeline | `timeline(host, {events, now, onDetail})` | People avatar |
| HistoryEventItem | `eventItem(event, cfg)` (normalised event) | — |
| FieldChangeDiff | `diff(changes, {layout:'auto'|'inline'|'table', full})` | Shared Value Renderer (`SEVAGO_RECORD_LAYOUT.value` → Record Fields, Cell Renderer, Numeric Standard) |
| TableChangeLog | `tableLog(rows, {limit:3, full})` | — (no Table Engine) |
| HistoryDetailDialog | `detail(event, cfg)` | Master Dialog L 640 / 2XL 960, `stacked:true` |
| Helpers | `normalize`, `match`, `searchText`, `memoryProvider(events, {delay, fail, deny, fieldAccess, fields})`, `dayLabel`, `ACTIONS`, `CATEGORIES`, `OPS` | — |

## 2. Anatomy

Drawer: ① Header *Lịch sử* · ② Expand 480 ↔ 640 · ③ Close · ④ record code + name · ⑤ Tabs (configured) · ⑥ Search ·
⑦ Filters (count of active filters) · optional restricted notice · result line (*N kết quả · Xóa bộ lọc*) · ⑧ Timeline
(own scroll, sticky day labels) · ⑨ *Tải thêm (N)* / *Đã hiển thị toàn bộ N sự kiện*. Footer of the Master Drawer is hidden.
Event: avatar 32 or System icon 32 + action badge 14 · actor (+ *Tự động*) · `HH:mm · action` (tone) · content (inline diff /
*Đã thay đổi N trường thông tin* + field names / row lines or row summary / files) · hidden-by-permission line · reason or note
(2 lines) · *Xem chi tiết*.

## 3. Layout, typography, tokens

| Item | Value | Note |
|---|---|---|
| Drawer | 480px (Master Drawer M); expanded 640px (L); < 480px viewport: 100vw | overlay, Record Detail width/position unchanged |
| Header | Master Drawer actual: padding 16 + 32px button = **64px** (+1px border) | request 56px → **Product Design to confirm** |
| Content padding / section gap / item gap | 16 / 12 / 16px | fixed top uses 12 / 16 |
| Avatar / System icon / badge | 32 / 32 / 14px | |
| Trigger | 32 × 32, icon 16 | tooltip and aria-label *Lịch sử thay đổi*; never a count |
| Tabs | Standard Tab 44px, horizontal padding 12px in the Drawer | |
| Drawer title | 16px / 24px · 600 · #303434 (Master Dialog h2) | |
| Body / actor | 14px / 20px (actor 600) | |
| Metadata, day label | 12px / 18px · #5F6666 | |
| Reason / note | 13px / 20px, max 2 lines, #F8F9F9, left border #D0D5D5 | |
| Before value | #FEF3F2 · #912018 · strike-through · label *Trước thay đổi* | empty / restricted: neutral, no strike |
| After value | #ECFDF3 · #05603A · label *Sau thay đổi* | |
| Tones | green #12B76A/#027A48 · blue #2E90FA/#175CD3 · amber #F79009/#93370D · red #F04438/#B42318 · neutral #737676/#5F6666 | existing tag / Record Layout colours; no new typography token |

## 4. Categories and actions

`CATEGORIES`: `all` *Tất cả* · `changes` *Thay đổi* · `activity` *Hoạt động* · `approval` *Phê duyệt*. Default tabs: all, changes,
activity, plus approval only with `approval:true`. A module without workflow never shows *Phê duyệt*; *Tất cả* contains
only allowed categories.

| action | Label | Category | Tone |
|---|---|---|---|
| create | Tạo bản ghi | activity | green |
| update · rows · attachment · assign | Cập nhật thông tin · Cập nhật dữ liệu bảng · Cập nhật tài liệu đính kèm · Thay đổi người phụ trách | changes | blue / blue / neutral / blue |
| request · forward · cancel · system | Gửi yêu cầu · Chuyển tiếp · Hủy phiếu · Thao tác hệ thống | activity | blue / neutral / red / neutral |
| approval-submit · approve · reject · request-changes · return · recall · reassign | Gửi phê duyệt · Chấp thuận · Từ chối · Yêu cầu chỉnh sửa · Hoàn trả · Thu hồi · Chuyển người duyệt | approval | blue / green / red / amber / amber / neutral / neutral |

An event may override `title` (e.g. *Cập nhật thông tin nhân sự*) and `category`.

## 5. Display rules

- Newest first; grouped by day: *Hôm nay*, *Hôm qua*, `dd/MM/yyyy` (local time). Timeline line connects markers.
- One save = one event. Unchanged fields (`before` equals `after`) are dropped. Empty (`null`, `''`, `[]`) shows *Trống*, distinct from `0`.
- One short field → inline diff. One long field (longtext / > 80 chars) → *Đã thay đổi X (nội dung dài)*. Several → count + first
  3 names (+N). Rows ≤ 3 → one line each (`op · key — label · changes`); more → *Thêm mới: N dòng · Cập nhật: N dòng · Xóa: N dòng*.
- *Xem chi tiết* when ≥ 2 fields, long text, any row, > 2 files or reason > 140 chars. Detail Dialog: 640px, 960px when rows exist
  or > 6 fields. Read-only — no restore, edit or delete.
- Values via the Shared Value Renderer by `type` + `numberFormat` (STD-NUM-001): no conversion or rounding (e.g. TL IN `7.5000 → 7.5250`).
  Supported types: text, longtext, number/integer/decimal, currency, goldweight/weight, date, datetime, select, multiselect, status,
  person, reference, image, attachment, boolean.
- Row changes are identified by a stable `key` (business key / row ID), never by position.

## 6. Interaction and keyboard

Trigger click → Drawer, focus in Search. Esc / Close / backdrop → closes, focus back to the Trigger. Tabs: click or ← → Home End.
Search: actor, field label, values, title, reason, row key/label, file name; accent-insensitive; 200ms debounce. Filters (Form
Fields): Người thực hiện, Loại hoạt động, Nguồn (Người dùng / Hệ thống), Khoảng thời gian; *Xóa bộ lọc*. Filters act only in the
Drawer (no page, table or Record Layout state). *Xem chi tiết* → Detail Dialog stacked over the Drawer; Esc / Đóng returns focus
to the same button; the Drawer stays open. *Tải thêm* loads the next page (20). Changing record closes the Drawer; late responses
of a previous request or another `recordId` are discarded.

## 7. Configuration (`history` in `SEVAGO_RECORD_LAYOUT`, or `SEVAGO_RECORD_HISTORY.open`)

| Option | Default | Meaning |
|---|---|---|
| `enabled` | — | `false` or no `history` → no Trigger |
| `recordId` | `record.id` → `header.code` | provider key; also `recordCode`, `recordName` (default header code / title) |
| `provider(params)` | required | `{recordId, category, categories, query, filters:{actor, action, source, from, to}, cursor, limit, signal}` → `Promise<{recordId, items, total, nextCursor, counts, facets}>` (an array is accepted) |
| `categories` / `approval` | all, changes, activity (+ approval) | tabs; one category → no tab bar |
| `placement` | `header` | `header`: 32 × 32 icon (leading Page Action); `overflow`: labelled Page Action, moves to *More* when the header is crowded |
| `fieldDiff` · `tableLog` · `search` | true | hide inline diff / row lines / search & filters |
| `size` · `expandable` | `M` · true | 480 or 640; expand button |
| `canView` | true | boolean or `(ctx) → boolean`; false hides the Trigger |
| `fields` · `fieldAccess(change)` · `restrictedNotice` | — | allowlist; `visible | restricted | hidden`; notice text |
| `pageSize` | 20 | |
| `title` | *Lịch sử* | |

Record Layout API: `openHistory()`, `history()`, `snapshot().history = {trigger, open, recordId}`.

## 8. Data contract (proposed API)

```
GET /api/{module}/{entity}/{recordId}/history?category&q&actor&action&source&from&to&cursor&limit
→ {recordId, items:[HistoryEvent], total, nextCursor|null, counts:{all,changes,activity,approval}, facets:{actors,actions}}
HistoryEvent {id, recordId, at, source:'user'|'system', actor:{employeeId, fullName, avatarUrl}|null, actorLabel?, action,
  category?, title?, summary?, reason?, reasonLabel?, note?,
  changes:[{key,label,type,before,after,numberFormat?,options?,restricted?}],
  rows:[{table, op:'added'|'updated'|'removed', key, label, changes:[…]}], attachments:[{op, name, size}]}
```

## 9. Permission and data visibility

`canView:false` hides the Trigger; HTTP 403 (`err.status === 403`) shows *Không có quyền xem lịch sử*. Restricted values: the API
returns `restricted:true` without values → *Bị hạn chế* with a lock; hidden fields are not returned → *N thay đổi bị ẩn theo quyền
xem*. `fieldAccess` is an additional UI layer only; access control belongs to the backend/API. Search never matches restricted values.

## 10. History vs Business History

| Module | Master Record History | Approval History | Business History tab / other |
|---|---|---|---|
| Nhân sự | edits of personal / work information | — | quá trình công tác, hợp đồng, điều chuyển |
| Bag | Bag information, priority, system events | — | IN / ON / OFF / OUT, chuyển Bag |
| Mua hàng | quantity, required date, item rows, files | approval events (tab *Phê duyệt*) | giao hàng |
| Đề xuất | content, value, files | approver opinions (record tab *Lịch sử phê duyệt*) | Discussion Component |

Decision guide: Drawer for who-changed-what lookup; Detail Dialog for a complex event; Activity Timeline for chronological events
(limited in a Context Panel); Business History tab when the history is itself business data viewed often; no History for static
catalogues, drafts without audit, or system-only audit logs.

## 11. Shared changes made for this component

- **ENHANCEMENT (opt-in) · Master Dialog `stacked`:** `open({stacked:true})` keeps the active modal (one level) — used only by the
  History Detail Dialog. Without it the active modal still closes first. `ctl.setWidth(px)` added (Drawer expand).
- **ENHANCEMENT (opt-in) · Modal Portal `open({stack})`** + `isOpen()`; parent becomes active again on close.
- **FIX · Modal Portal wheel blocking:** a modal opened from a top-document control could not be scrolled with the mouse wheel
  (the document-level wheel/touch blocker also caught events inside the modal). Wheel/touch inside an open Global Modal is now
  allowed; page scroll behind stays locked.
- **ENHANCEMENT (opt-in) · Record Layout `history`** (Draft component, no module consumer).
- Demo-data FIX: Approval demo preset *rejected/returned* decided on a skipped conditional step (state stayed *Chờ phê duyệt*).

## 12. Pending Product Design decisions

1. Drawer Header 64px (Master Drawer) vs 56px requested. 2. Trigger placement: leading icon before Page Actions (moves into *More*
on very narrow headers per Page Actions allocation). 3. Drawer tab *Phê duyệt* (events) next to the record *Lịch sử phê duyệt*
tab (opinions) — keep both or hide one per module. 4. Actor label uses the shared Person format `[MSNV] - Họ tên`. 5. Before/after
colours and the action tone table. 6. Detail Dialog sizes 640 / 960 (no fullscreen variant yet). 7. Page size 20 + *Tải thêm*
(button, not infinite scroll). 8. Stacked Detail Dialog over the Drawer (Master Dialog rule “one active modal” relaxed by opt-in).

## 13. Changelog

| Version | Date | Change |
|---|---|---|
| 1.0-draft | 2026-12-28 | NEW — Trigger, Drawer, Activity Timeline, Event Item, Field Change Diff, Table Change Log, Detail Dialog; Record Layout `history`; Master Dialog `stacked`; Modal Portal FIX. No module migrated. |
| 2026-W53.1 | 2026-12-28 | Accepted by Product Design; released in the Component Handoff (N-03). Values of §12 kept as implemented. |
