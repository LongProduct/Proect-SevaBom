# Changelog

## Master Component Governance, 2026-12-30 (DOCUMENTATION_ONLY · Approved — Product Design Lead directive)

- New [Component Governance](docs/standards/COMPONENT_GOVERNANCE.md): Component Module = Single Source of Truth for
  SEVAGO UI/UX; 10 mandatory rules (check Demo + Guideline first, reuse Shared Components, modules configure only data /
  permissions / business logic, missing components proposed in the Component Module, no change of an approved component
  for a single case, Product Design Lead confirmation for Guideline / Handoff / wide rollout).
- Four statuses **Draft / In Review / Approved / Ready for Development**, mapped to the labels already used
  (`-draft`, Pending Product Design Review, Component accepted, Released in Handoff). Existing entries were not relabelled.
- Demo page and standards-by-topic index; compliance checklist for new modules and redesigns.
- Linked from AGENTS.md, docs index, Page Redesign Standard and the page specification template. No source, build or
  Handoff change.

## Master Record Layout · Section Title & Counter, 2026-12-29 (FIX · Pending Product Design Review)

- Section heading: the title `h2` no longer grows (`flex:1` removed) — the count used to be pushed to the far right
  (e.g. *Hồ sơ đính kèm … 2*). Title text + **Shared Counter Badge** now sit together inside the `h2`, Hug Content,
  gap 8px; badge 20px / 12px. The right side of the heading is only for Section Actions.
- Shared Counter Badge = `.sevago-count-badge`, one CSS rule with the Embedded Table count (`.sevago-embedded-count`,
  `shared-embedded-table.css`) — reused, not a new style. Embedded Table sections keep their own badge in the same title.
- Default counts: Attachments (files), Related Records (items), Discussion (comments + replies, updates after Gửi);
  `count:n` overrides, `count:false` hides. Approval Progress Counter (2/5) stays right-aligned (approved standard).
- All Master Record Demo views (7 Detail Layout patterns, CRUD Detail, Business Demos, Quick Approval Workspace).
  Guide 11.4 / 11.10, MASTER_RECORD_LAYOUT, SHARED_COMPONENTS, Adoption Matrix; test MRL-34.

## Master Record Detail · Record Title sizing = Hug Content, 2026-12-29 (FIX · Pending Product Design Review)

- `h1.sevago-page-title` in the Record Header (`.srl-header`): removed `min-width:min(160px,30%)`, which made short titles
  160px wide and pushed the Status Group away. Title = Hug Content (`flex:0 1 auto`, no width / min-width / grow), gap to the
  Status Group 8px, 16px / 24px / 600, long title = ellipsis + full tooltip.
- `shared-page-actions.js` opt-in `[data-header-keep]`: Record Layout marks Back, Code and Status Group; their full width is
  reserved so Business Actions move to More first and the Status Group never shrinks or overlaps the actions (e.g. Split
  View detail at 1024px: before, the title was 0px and the statuses overlapped the actions by 129px). Headers without the
  marker are unchanged — no module Page Title / Page Header changed.
- Applies to every Detail of Master Record Demo (7 Detail Layout patterns, CRUD Detail, Business Demos, Quick Approval
  Workspace). Guide 11.2 / 11.4, MASTER_RECORD_LAYOUT, SHARED_COMPONENTS, Adoption Matrix; test MRL-33.

## Master Record Demo · Nhân viên synced with Module Nhân sự profile, 2026-12-29 (PAGE_ONLY · ENHANCEMENT · Pending Product Design Review)

- Component → Master Record Demo → Nhân viên: schema, groups and Mock follow the HRM profile — 6 tabs, 22 groups, 48 fields,
  9 repeated / related tables (Người thân, Học vấn & đào tạo, Quá trình công tác, Công việc kiêm nhiệm, Hợp đồng, Lịch sử lương,
  Điều chuyển ca, Lịch sử công việc / Vận hành, Lịch sử hồ sơ), same names, order and data types; catalogs from
  `SEVAGO_HRM_DATA.options`. 5 Mock employees (NV013, NV007, NV001, NV021, NV027) from the HRM seed + synthetic personal data.
- Detail 02 Profile = Shared Information Grid + Value Renderers + Embedded Table + Attachment; Create tabs 1–2, Edit 6 tabs.
  New config file `src/modules/record-demo-employee.js` (build list); no CSS / component; Module Nhân sự untouched.
- Tests: `master-record-employee-hrm` MRE-01…06 (new); `master-record-business-demos` (6 tabs), `master-record-update391`
  (read-only guards on the new fields), `shared-cell-renderer-hotfix` (Quản lý trực tiếp, Email công ty) updated.

## Shared Approval Status Icon · Filled Circle, Pulse, Neutral Dot, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- `SEVAGO_PEOPLE.statusIcon` / `STATUS_ICON` (new `shape`): status slot 20px. Đã phê duyệt / Đã từ chối = Filled Circle 20px
  in the existing semantic tone colour (green #16794a / red #b42318) with a white 14px glyph (Check / X), replacing the outline
  Circle Check / Circle X. Đang đến lượt = pulse dot (box 24, −2px margin). Chưa đến lượt = static Neutral Dot 10px (#8a9090).
  Quá hạn / Yêu cầu bổ sung / Không cần duyệt keep outline icons at 20px. Tooltip and `role="img"` + aria-label unchanged.
- Applies to every Approval Participant Item in Master Record Demo (05 Approval, Comparison, People view, Business Demos,
  Quick Approval Workspace, Xem tất cả list). Guide 11.11 states table + anatomy; MASTER_RECORD_LAYOUT, SHARED_COMPONENTS;
  tests MRL-32 (new), MRL-26 / MRL-31 (slot 20).

## Approval Participants Panel · Compact Progress Counter + Pulse for Đang đến lượt, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- `SEVAGO_PEOPLE.progressCounter(done,total)` (NEW export): Compact Progress Counter with Check Circle icon, height 24,
  font 12/500, radius 4, tooltip / aria *Đã phê duyệt x/y người*. Section `approvers` puts it on the *Người xét duyệt* title
  row (right-aligned) and drops the *x/y đã duyệt* line + progress bar.
- `SEVAGO_PEOPLE.statusIcon('current')`: 10px dot in a 24px box (−4px margin → the 16px status slot and row height are
  unchanged) with a pulse ring scale 1 → 2.4, opacity .45 → 0, 1800ms ease-out, infinite. Only the ring animates (no Avatar /
  Person Row animation); other states stay static; a state change redraws the item with a static icon, so the pulse stops;
  `prefers-reduced-motion: reduce` = static ring. Overdue keeps the static red clock.
- Applies everywhere the shared `approvers` section / Approval Participant Item is used in Master Record Demo: 05 Approval,
  Comparison, People view, Business Demos (Đề xuất mua hàng, Điều chuyển nhân sự), Quick Approval Workspace.
- Guide 11.11 (Counter & Status Motion table, status icon table); MASTER_RECORD_LAYOUT, SHARED_COMPONENTS; test MRL-31,
  MRL-26 updated.

## Master Record Detail Layout · Panels without Collapse / Expand, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- `SEVAGO_RECORD_LAYOUT`: Record List Panel (Split) and Context Panel are always open. Removed: header chevron buttons, the
  collapsed state and the 40px rail of both panels; panel headers keep 16px padding on both sides (no empty icon slot).
- Widths unchanged (Context Panel 320px; Record List 300px / 260px ≤ 1199px); each panel keeps its own scroll.
- Narrow (replaces overlay + rail, which needed the removed button): Context Panel stacks under Main when the record container
  is ≤ 1023px (unless `contextInline`), the record body scrolls; Split list sits above the Detail at ≤ 719px (40% height,
  own scroll). Escape no longer closes the Context Panel.
- Removed API (no consumer outside the demo): `toggleContext`, `context.collapsed`, `onContextToggle`, `split().setList`,
  split `snapshot().list`. Demo Control *Context Panel*: *Thu gọn* option removed.
- Applies to the whole Master Record Demo: Detail Layout 01–07 (incl. 05 Approval, 07 Split), Business Demos and the Quick
  Approval Workspace. Guide 11.2 / 11.4 / 11.5 / 11.6 / 11.8–11.12 text, MASTER_RECORD_LAYOUT; tests MRL-07, MRL-24 (1440 / 1024 / 768).

## Master Record Layout · Compact Comment Composer, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- Section `discussion` (`SEVAGO_RECORD_LAYOUT`): the composer is one container (`.srl-composer-box`) with the only border
  (1px, radius 6, padding 8px, min-height 80px). No “Bình luận” label (textarea keeps `aria-label`). Textarea has no nested
  border and grows with the content (up to 240px, then scrolls).
- Counter `n/1000` and primary **Gửi** (32px) sit in one row, right-aligned inside the container. Gửi is disabled when the
  content is empty / whitespace or over the 1000-character limit (unchanged limit, `maxLength`).
- Ctrl / Cmd + Enter sends; Enter inserts a new line. Comment and Reply flows unchanged; Reply reuses the same composer
  (`data-composer="reply"`, *Trả lời <tên>* + Hủy trả lời in the footer). No toolbar or extra action.
- Shared Form Fields textarea, additive options: `autoResize`, `maxHeight`, `plain`, `counter:false` (defaults off; existing
  textareas unchanged). Form Fields Demo sample *Ghi chú tự giãn (autoResize)*; catalog tool updated.
- Applies to every Master Record Demo screen using `discussion`: 05 Approval, Split / States / Record History demos
  (approval config), Business Demo Đề xuất mua hàng and the Quick Approval Workspace.
- Guide 11.13 (anatomy, spec, Do & Don't); MASTER_RECORD_LAYOUT, SHARED_COMPONENTS, FORM_FIELDS_GUIDELINE; test MRL-30.

## Master Record Demo · Danh sách xét duyệt: Proposal List → Quick Approval Workspace, 2026-12-29 (FIX · Pending Product Design Review)

- The tab no longer opens a Split View by default: it shows **Danh sách đề xuất** on the Shared Advanced Data Table (Toolbar,
  Filter, Search, Sort, Pagination as-is). Columns: STT, Mã đề xuất, Tên đề xuất, Loại đề xuất, Người đề xuất, Phòng ban,
  Ngày đề xuất, Hạn phê duyệt (Mock dates), Người đang xét duyệt (current step), Trạng thái, Thao tác (Mở chi tiết).
- A row opens the **Quick Approval Workspace** = Pattern 07 Split Record View: left = the table's current rows (filter,
  search, sort, all pages), middle = Detail Single Page, right = Approval Participants Panel; the clicked record is active.
- Back (Record Header, Esc) returns to the same table instance: filter / search / sort / page kept, scroll restored.
  Approve / Reject syncs the mini list and the table (business status sync no longer resets the table page); no auto-advance.
- Shared, opt-in: `SEVAGO_RECORD_LAYOUT.split({back})` (Header Back in split mode) and `contextInline` (split default 880px:
  the Context Panel stays inline in the workspace at 1440px; default 1024 unchanged). No new table engine.
- Guide 11.12 (flow, Do & Don't), 11.10 mapping + config; MASTER_RECORD_LAYOUT business table; tests MRB-10 rewritten,
  MRB-14 + workspace, MRB-15 new (state restore, sync, no auto-advance, Esc).

## Master Record Approval Detail · Single Page + Approval Participants Panel, 2026-12-29 (ENHANCEMENT · NEW item · Pending Product Design Review)

- **Single Page (default).** Approval Pattern Detail has no tabs (Nội dung đề xuất / Thảo luận / Lịch sử phê duyệt). Order:
  Thông tin đề xuất → Nội dung nghiệp vụ → Embedded Table (if any) → Tài liệu đính kèm (if any) → Thảo luận; optional
  Chứng từ liên quan / Audit Log follow. Mốc thời gian and Độ ưu tiên moved from the Context Panel into Thông tin đề xuất (05 Approval).
- **Approval Participants Panel (NEW section type `approvers`, `SEVAGO_RECORD_LAYOUT`).** Context Panel = *Người xét duyệt*
  (+ Người theo dõi if configured). No section collapse icon (the whole panel still collapses to the 40px rail and reopens).
  Shows overview *x/y đã duyệt* (display only — completion always comes from the business state), the approvers list
  (max 8, *Xem tất cả* with search) and *Xem tiến trình phê duyệt* → Master Drawer with the full workflow (sequential,
  parallel All / Any / Minimum, conditional, current / waiting / skipped levels). The workflow timeline, duplicate
  *Người xét duyệt* list, *Ý kiến phê duyệt* timeline are no longer shown together in the panel.
- **Approval Participant Item (NEW, `SEVAGO_PEOPLE.approvers / approverItem / statusIcon / byRank / opinions`).** Avatar 32
  (photo `avatarUrl`, initials fallback) · name 14/500 (truncate + Shared Tooltip) · title 12 · comment icon 16 + counter
  (only when > 0, > 99 → 99+, tooltip “Xem n ý kiến phê duyệt”) · status icon 16 (Circle Check success, Clock warning,
  Circle X error, Circle neutral, Return warning; tooltip + aria-label from the existing `APPROVAL` labels — system mapping
  unchanged). Padding 8px 0, gap 8px, height follows the two lines (≈ 54px). No long status badge per person.
- **Opinions per approver.** Click the comment icon → that person's approval opinions (content, author, time, related
  decision): one short opinion → Shared Popover (`SEVAGO_FLOATING_POPOVER`), several / long → Master Drawer. No navigation,
  list layout unchanged, Esc closes and returns focus. Labelled “Ý kiến phê duyệt”, separate from Thảo luận.
- **Sorting.** `rank` (organizational rank from HRM) high → low; same or missing rank keeps the configured order; never by
  approval state; workflow execution order unchanged. Demo rank is a Mock table keyed by the HRM job level (cấp bậc) —
  Pending BA for the real HRM rank field.
- **Approval History → Master Record History** (category Phê duyệt, already fed by the same workflow log). The main-area
  Lịch sử phê duyệt section is removed from 06 Comparison / Điều chuyển nhân sự as well.
- **Shared changes.** Context Panel width 320px at every wide container (the 280px step ≤ 1359px is removed); workflow step
  overflow `+N người` is a button opening the full list; `SEVAGO_PEOPLE.fullList` accepts `render` / `bind` (same dialog for
  Approval Participant Item). Icons: Material Symbols Rounded `circle`, `comment` added (no Seva Line equivalent; registry
  records source + hash). Record Header 48 / Title 16 / buttons 32 / no “Thông tin” button unchanged.
- **Applied:** 05 Approval, 07 Split View detail, UI States (Approval), Record History demo 04, 06 Comparison, Business Demo
  Đề xuất mua hàng, Điều chuyển nhân sự, Danh sách xét duyệt. Approval actions / permissions / workflow model / data unchanged
  (actions hidden without permission or before the user's turn). Demo Control *Ảnh đại diện* (Mock) shows photo + fallback.
- Docs: guide 11.11 (Anatomy, Dimensions, Tokens, Variants & States, Sorting, Interaction, Data Contract, Permission,
  Responsive, Do & Don't, Interactive Examples, Checklist, Changelog), 11.2 / 11.3 / 11.4 / 11.7 / 11.9 / 11.10,
  MASTER_RECORD_LAYOUT, SHARED_COMPONENTS, Adoption Matrix, Weekly Release. Tests: MRL-09 / 10 / 11 / 20 / 22 updated,
  MRL-25…29 new; MRB-07 / 08 / 09 updated.

## Master Record Detail Layout · Context Panel toggle removed from the Record Header, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- Removed the “Thông tin” button (`.srl-context-toggle`, shown in containers ≤ 1023px) from the Record Header of
  `SEVAGO_RECORD_LAYOUT`; Page Actions no longer receive it, so no empty slot is left.
- The Context Panel stays on the right and collapses / expands only from its own header button. Narrow containers (≤ 1023px):
  collapsed = 40px rail kept in the flow (before: hidden, reopenable only from the removed button), open = overlay with the rail
  space reserved; Escape closes the overlay to the rail and focuses the panel button. Wide containers unchanged (rail 40px,
  Main Content grows).
- Shared engine only (`shared-record-layout.js` / `.css`); Master Record Demo tabs and the 7 patterns inherit. Docs: guide 11.2 /
  11.4 / 11.6, MASTER_RECORD_LAYOUT §3 / §5 / §9. Test: MRL-24.

## Master Record Demo · Double padding FIX, 2026-12-29 (FIX · Pending Product Design Review)

- Main Content (`.sm-content`, padding `0 8px 8px`) is the only page inset. Removed `.mr-demo-detail>.mr-demo-view{padding:0 8px}`
  (Detail total 16px → 8px) and the side / bottom padding of the Detail Layout Playground frame `.rld-page` (`12px 16px 16px` →
  `12px 0 0`; ≤ 720px `8px` → `8px 0 0`; total 24px → 8px). Section padding 12px, Section gap 8px, Record Header 48px unchanged.
- Checked at 1920 / 1440 / 1366 / 1024: list, Detail and Edit of Worker Team, Bag, Sản phẩm, Nhân viên, Phiếu nhập, BOM; Đề xuất mua
  hàng, Điều chuyển nhân sự, Danh sách xét duyệt; 7 patterns + Record History (92 checks: 8px each side, aligned with the Page
  Header). Only Master Record Demo CSS (`record-layout-demo.css`); no other module or shared component touched.
- Docs: guide 11.4 (Page inset), MASTER_RECORD_LAYOUT §5.

## Master Record UI Standard · Master Record Demo, 2026-12-29 (ENHANCEMENT opt-in · Pending Product Design Review)

- **Root design tokens** (`:root`, `src/shared-record.css`): `--sevago-record-header-height` 48px, `--sevago-record-title-size` /
  `--sevago-record-title-line` 16px / 24px, `--sevago-record-section-padding` 12px, `--sevago-record-section-gap` 8px.
- **Master Record Detail Layout** (`shared-record-layout.css`) reads the tokens (Record Header, Title, Section padding, Section /
  Main / Context gap) — values unchanged from the previous step (48 / 16 / 12 / 8).
- **SEVAGO_RECORD form engine** (ENHANCEMENT, opt-in): `create({spacing:'record'})` applies the tokens to the form header, title,
  `.sr-form-section` padding and `.sr-record-body` gap. Default (no option) unchanged, so HRM, Phân quyền, Kế hoạch, Chấm công and
  the Embedded Table Demo keep 16px / 12px.
- **Master Record Demo:** the shared controller passes the option once → Create / Edit of Worker Team, Bag, Sản phẩm, Nhân viên,
  Phiếu nhập, BOM (before: section 16px, gap 12px) now match the Detail; later demo tabs inherit. No per-page CSS.
- Docs: guide 11.4 (Design tokens row), MASTER_RECORD_LAYOUT §5, SHARED_COMPONENTS (`spacing` option), PAGE_SPECIFICATION, Adoption
  Matrix, Weekly Release pending row. Test: MRB-04 checks the form tokens.

## Master Record Detail Layout · Record Header 48px + Section padding 12px, 2026-12-29 (ENHANCEMENT · Pending Product Design Review)

- **Record Header** (`.sevago-page-header.srl-header`, `src/shared-record-layout.css`): height 48px (was 56px), padding 8px 0,
  `box-sizing:border-box`, content centred vertically; Back and Action buttons 32px; Record Title unchanged (16px / 24px).
- **Record Section** (`.srl-section.sr-form-section`): padding 12px (was 16px; an 8px step on the same day was revised to 12px by
  Product Design); section gap 8px kept. Audit: no nested wrapper
  padding inside sections (metric tiles, callouts and comparison cells keep their own content padding); Context Panel sections
  unchanged (12px 16px divider list).
- Shared source only. Removed the page override `.mr-demo-detail>.sevago-record-layout>.sevago-page-header{min-height:56px}`
  (Master Record Demo Create / Edit now use the shared 48px Page Header, same as the Detail). Global Header, Sidebar, Master
  Table and Master Layout Page Headers unchanged.
- Applies to the 7 Detail Layout patterns, Record History and every Business Demo (Worker Team, Bag, Sản phẩm, Nhân viên,
  Phiếu nhập, BOM, Đề xuất mua hàng, Điều chuyển nhân sự, Danh sách xét duyệt).
- Docs: guide 11.2 / 11.4 / 11.8, MASTER_RECORD_LAYOUT §3 / §5 / §13, PAGE_SPECIFICATION, SHARED_COMPONENTS, Weekly Release
  pending row. Tests: new MRL-23 (1440, 1024); MRB-02 / MRB-04 expect 48px.

## Master Record Business Demos, 2026-12-28 (MIGRATION demo pages · ENHANCEMENT · Draft · Pending Product Design Review)

- **Scope MODULE_ONLY · Module Component / Master Record Demo.** Read-only Detail of the six CRUD tabs now uses the shared
  `SEVAGO_RECORD_LAYOUT` with the business pattern: Worker Team → 01 Standard, Bag → 04 Operational, Sản phẩm / Nhân viên →
  02 Profile, Phiếu nhập → 03 Transaction, BOM → 01 Standard + Embedded Table. Configuration only
  (`src/modules/record-demo-detail.js`); Create / Edit keep the `SEVAGO_RECORD` form, data adapters, permissions, row actions,
  Demo Controls scenarios and Reset; Save returns to the Detail. Header fields are not repeated in the content.
- **New demo pages** (`src/modules/record-business-demo.js`, Mock, memory only): Đề xuất mua hàng (05 Approval, 7 proposals),
  Điều chuyển nhân sự (06 Comparison, 5 transfers on shared HRM demo data), Danh sách xét duyệt (07 Split Record View, 12
  records). Approve / Reject / Return (required reason) / Recall / Reassign through Master Dialog and Common Selection Dialog;
  *Vai trò phê duyệt* in Demo Controls; Business History = tab *Lịch sử phê duyệt*; Master Record History = Header Trigger.
- **ENHANCEMENT · Shared Record Layout (additive):** Record Header 56px, section / main / context gap 8px (was 12px),
  opt-in `header.back.shortcut` (Read-only; the narrow Context Panel overlay closes first on Esc). Playground uses the same
  engine and shows the new spacing. Master Layout list header unchanged (48px).
- **Handoff guide:** *Hướng dẫn & Handoff → 11.10 Real-world Application Examples* (mapping, 9 visual examples, configuration,
  Do & Don't, BA / Dev guide); Ready for Release entry prepared — **not published** (waits for Product Design acceptance).
- **Tests:** new `tests/master-record-business-demos.cjs` 19/19; regression listed in the Adoption Matrix *Evidence 2026-12-28 ·
  Master Record Business Demos*.

## Weekly Component Release 2026-W53.1, 2026-12-28 (RELEASE)

- Product Design accepted Master Record Detail Layout (`SEVAGO_RECORD_LAYOUT`), People Components (`SEVAGO_PEOPLE`) and Master
  Record History (`SEVAGO_RECORD_HISTORY`). App `main` fast-forwarded to `4d9a505` (GitHub Pages), Component Handoff `1802099`:
  new N-01, N-02, N-03 with full guideline, measurements and live demos; K-01, K-02, D-09, G-02, F-01 extended; 196 existing IDs
  kept (199 total). Tools `sync_w53_1_release.py`, `measure-w53-1.cjs`; test `tests/w53-1-release-handoff.cjs`.
- Regression on `4d9a505` (port 5173): master-record-layout 28/28, master-record-history 22/22, master-record-update391 23,
  master-dialog-drawer 18, selection-dialog 20/20, embedded-table 36/36, global-image-preview 6, fixed-image-modal 4,
  keyboard-shortcuts 12/12, form-fields-demo 15, record-tab-indicator 3/3, person-cell 14, hrm-module 16/16,
  permission-module 11/11, permission-role-create 11/11, attendance-configuration 33, attendance-standard-calendar 25.
  Same failures as the W53 baseline `d90b8d5` (pre-existing, port 5174): form-fields-standard 2, form-fields-migration 3,
  module-business-regression 5, attendance-operations 3.
- Handoff: `w53-1-release-handoff` 44/44 and `component-handoff-scope` 8/8 (199 anchors and demos), local and live.

## Master Record Detail · Hướng dẫn & Handoff navigation, 2026-12-28 (FIX · PAGE_ONLY)

- **FIX:** Section Navigation (11.1–11.9, H.1–H.16) no longer scrolls the document. Cause: `scrollIntoView` scrolled
  every ancestor, and absolutely positioned sr-only labels escaped the stage scroll area, which made the document
  ~12 000 px tall. The guide now fills the preview stage, with Navigation and Content as two independent scroll areas.
  `position:relative` contains the labels, and a click scrolls only `.rld-guide-body`. The active link
  (`aria-current`) follows click and manual scroll and stays visible in the navigation. Example card text wraps
  (no horizontal overflow at 1024 px). Demo frame only: `record-layout-demo-guide.js`, `record-layout-demo.css`.
  Content, typography and Master Record History are unchanged.
- **Tests:** `master-record-layout` 28/28 (new MRL-22 × 1920·1440·1366·1024: 25 links, unique sections, header/tabs
  fixed, document scroll 0, active state), `master-record-history` 22/22.

## Master Record History, 2026-12-28 (NEW · Pending Product Design Review)

- **NEW · `SEVAGO_RECORD_HISTORY` 1.0-draft** (`src/shared-record-history.js` / `.css`): RecordHistoryTrigger (icon 32 × 32,
  tooltip *Lịch sử thay đổi*, no count), RecordHistoryDrawer (Master Drawer 480 / 640, Tabs Tất cả · Thay đổi · Hoạt động ·
  Phê duyệt by configuration, Search + Filters with Form Fields, Load more, states), ActivityTimeline (newest first, Hôm nay /
  Hôm qua / date), HistoryEventItem, FieldChangeDiff (Shared Value Renderer, Trước/Sau labels, empty ≠ 0, no rounding),
  TableChangeLog (business key, summary for many rows), HistoryDetailDialog (Master Dialog 640 / 960, read-only) and
  `memoryProvider` for the proposed API contract. Spec: `docs/components/MASTER_RECORD_HISTORY.md`.
- **ENHANCEMENT (opt-in):** Record Layout `history` (Trigger in the Record Header, Drawer closes on record change);
  Master Dialog `stacked` + `setWidth`; Modal Portal `open({stack})` + `isOpen()`. Defaults unchanged.
- **FIX · Modal Portal:** wheel / touch inside a modal opened from a top-document control was blocked (body not scrollable
  with the mouse wheel). Now allowed inside an open Global Modal; page behind stays locked.
- **FIX (demo data, Detail Layout draft):** Approval preset *rejected / returned* no longer lands on a skipped conditional step.
- Master Record Demo › Detail Layout: new secondary tab **Record History** (Demo 01 Nhân sự, 02 Mua hàng, 03 Bag, 04 Đề xuất,
  05 UI States); History Trigger on all 7 patterns; guide *Master Record History* H.1–H.16 in Hướng dẫn & Handoff.
- Tests (fresh, 2026-12-28): `master-record-history` 22/22, `master-record-layout` 24/24 (MRL-01 / MRL-20 updated for the
  13th view and the appended guide), `master-record-update391` 23, `master-dialog-drawer` 18/0, `selection-dialog` 20/20,
  `embedded-table` 36/36, `global-image-preview` 6, `fixed-image-modal` 4, `keyboard-shortcuts` 12/12, `form-fields-demo` 15,
  `record-tab-indicator` 3/3. Same as the pre-change baseline (pre-existing): `barcode-preview` 3 FAIL, `shared-attachments-update33` 9 FAIL.
  No module migrated; not published.

## Master Record Detail Layout, 2026-12-28 (NEW · Pending Product Design Review)

- **NEW · `SEVAGO_RECORD_LAYOUT` 1.0-draft** (`src/shared-record-layout.js` / `.css`): one Shared Record Layout for Record Detail —
  Header, Highlights, Navigation, Content section registry (info, text, rich, media, table, summary, comparison, related,
  attachments, timeline, approval-history, discussion, audit, people, person-list, participants, workflow, metrics, custom),
  Context Panel (toggle, collapse rail, own scroll, overlay when narrow), Sticky Footer for Create / Edit, states and
  `split()` Record List Panel. Patterns 01 Standard … 07 Split Record View are configurations of the same engine.
- **NEW · `SEVAGO_PEOPLE` 1.0-draft** (`src/shared-people.js` / `.css`): Person List (4 variants), Avatar Group (Stacked / Inline /
  Grid, 24/28/32/40, adaptive +N, full list with search, Add via Common Selection Dialog), Followers Panel, Approval
  Participant List.
- **ENHANCEMENT (additive):** `SEVAGO_PERSON.avatarURL`, `SEVAGO_FORM_FIELDS.tooltip` exported; no behaviour change for consumers.
- Master Record Demo: new primary tab **Detail Layout** (12 views incl. Approval Workflow demo, UI States & Responsive and the
  Handoff guide 11.1–11.9). The six CRUD configurations are unchanged. Spec: `docs/components/MASTER_RECORD_LAYOUT.md`.
- **FIX · Record Title** (Detail Layout, all 7 patterns): the record title now uses the shared Page Title typography —
  16px / 24px, #303434, inherited family and weight. Cause: a scoped 20/28px override in `shared-record-layout.css` and the
  legacy `--text:#000` inherited through `.srl`. Fixed in the new component only; Page Title and global typography unchanged.
- Test `tests/master-record-layout.cjs` (MRL-01…MRL-21). No module migrated; not published (Pending Handoff, Weekly Release).

## Weekly Component Release 2026-W53 · Filter First Column Menu, 2026-12-28 (RELEASE)

- UI accepted by Product Design (release request 28/12/2026): Filter First Column Menu and the shorter Column Menu are
  released as revision **1.0**. No source change in this release; the app on `main` gains the commit of 2026-12-26/27.
- Component Handoff 2026-W53 (`7a7e545`): C-16 Column Context Menu updated in place (specification, interactive demo on the
  real Master Table Demo, measurements), C-18, QRY-05, C-02 (option `columnMenu.filterFirst`); M-01 FIX Active Filter chip
  removed (Product Design decision 28/12/2026). Embedded app = current Component Handoff build; 196 IDs kept, no new component.
- Tools: `docs/handoff/tools/component/sync_w53_release.py`, `measure-w53.cjs`; test `tests/w53-release-handoff.cjs`.
- Fresh regression 2026-12-28: `filter-first-column-menu` 16/16, `column-menu-global-regression` 42 pages PASS; 25 table / module
  suites equal to the `96dc0ba` baseline (pre-existing failures only, see Adoption Matrix *Evidence 2026-12-28*).

## Shared Component Synchronization · Column Menu, 2026-12-26 (FIX · documentation)

- **FIX · `SEVAGO_GRID`** (`src/grid.js`, `positionColumnMenu`): the Column Menu opens for a visible column that stands before a
  pinned column. The full width of all pinned columns was subtracted even when a pinned column was not stuck at the left
  edge yet, so the menu closed at once (example: Nhân sự › Nhân viên đã xóa › Người thao tác). Older than Filter First.
- Impact analysis: every Master Table is created by the shared host; no page copy, own column menu or opt-out exists. All pages
  inherit the new menu, no module code changed. Per-page result and exceptions: Adoption Matrix.
- New `tests/column-menu-global-regression.cjs`: pages from the runtime module registry; Filter, Sort, Group, Pin, Resize, Hide,
  Reorder, Saved View, tabs, record pages, multi-level tables and small viewports on the real pages.
- Rule (AGENTS.md, Page Redesign Standard §8): Impact Analysis, Global Synchronization, Regression Testing and Documentation Update
  are part of every Shared Component change, for every AI coding agent.

## Optimize Master Table Column Menu, 2026-12-26 (ENHANCEMENT, Pending Product Design Review)

- **ENHANCEMENT · `SEVAGO_GRID`** (`src/grid.js`): “Di chuyển sang trái”, “Di chuyển sang phải”, “Tạo nhóm với cột này / Quản lý
  nhóm” and their divider leave the Column Menu. Order: Filter Area → sort → pin → fit, reset width, hide. Only the entries are
  gone: header drag & drop, Quản lý cột (move, column groups), Toolbar Group By and saved configuration are unchanged.
- Filter First is now the shared default, so every table with a column menu inherits it without module code.
  `columnMenu:{filterFirst:false}` keeps the separate filter popover.
- Tests: `tests/filter-first-column-menu.cjs`, `tests/column-menu-global-regression.cjs` (every module page). No Handoff publish.

## Filter First Column Menu, 2026-12-26 (ENHANCEMENT, Pending Product Design Review)

- **ENHANCEMENT · `SEVAGO_GRID`** (`src/grid.js`, `src/grid.css`): renders the existing Column
  Filter inside the Column Menu (header with collapse → filter → all existing actions). Same filter state, conditions and
  position logic; draft until “Áp dụng”. Date uses the shared date conditions, numeric columns the Advanced Filter
  operators with the Shared Number Field, long value lists a virtual scroll.
- Internal reuse: `applyColumnCondition` and `invalidCondition` are shared by the Column and Advanced Filter (no rule changed).
- Demo: Component › Master Table Demo › Table Features › Filter First Column Menu. No Handoff publish.
- Tests: `tests/filter-first-column-menu.cjs`. Older suites that open the separate filter popover in the Master Table Demo
  now use `?columnMenu=classic`.

## List Overview Panel · Filter Indicator removed, 2026-12-25 (FIX)

- **FIX · `SEVAGO_LIST_OVERVIEW`**: the Active Filter chip (“Đang lọc: …” + clear button) in the chart's top row is removed
  (`.lop-indicator` / `.lop-chip` markup and CSS). Unchanged: Card / Segment / Legend click filters the table, the selected
  one is highlighted, a second click removes it, state stays in the Master Table filter engine (clearing filters there
  clears the panel). The Master Table keeps its own indicators: count on the Filter button, filtered Column Header icon.
  `controller.clear()` stays for programmatic use. Layout, spacing, data, chart and rules unchanged (the chip was only
  rendered while filtering).
- Consumers inherit: Component › List Overview Demo, Nhân sự › Danh sách nhân sự.
- Tests: `tests/list-overview.cjs` LOP-02 / 03 / 04 (no chip, Filter button count, header indicator, clear in the table),
  LOP-15 (demo tabs: no chip, highlight, toggle-off, layout unchanged).

## Component Handoff publish scope, 2026-12-25 (FIX · build / release process)

- **Handoff = Module Component only.** `build.py` also writes `build/component-handoff-app.html` (git-ignored) from the
  same shared sources: Shared Components, Component Demo pages, component fixtures (Production Scope data `bags-data` /
  `bags-scope`, Excel export `bags-export`, Mock people / calendars: `permission-data`, `attendance-*-data`, `hrm-data` +
  seed). No business page, module definition, business Sidebar CSS / launcher catalog. The project build (`index.html`)
  is unchanged; `shell.js` skips the launcher catalog only when `SEVAGO_BUILD_PROFILE==='component-handoff'`.
- **Handoff tooling:** `sync_component_scope.py` swaps the embedded app of a Handoff file (IDs, anchors, sections and
  measurements kept; release note + M-01 tooltip FIX version row); `sync_w52_release.py` now embeds the Component build.
  Test `tests/component-handoff-scope.cjs` (module list, no business code, Sidebar / launcher, business routes → Component,
  every one of the 196 IDs opens and runs).
- Docs: AGENTS.md, Handoff README, Weekly Release.

## List Overview Panel · Chart Tooltip overflow, 2026-12-25 (FIX)

- **FIX · `SEVAGO_LIST_OVERVIEW`** (`src/shared-list-overview.js/.css`): the donut / legend tooltip was squeezed to one character
  per line. Cause: it was positioned with `SEVAGO_FLOATING_POPOVER.place()`, which always writes a popup `width` (0px when
  no width is given, e.g. at the pointer), combined with `overflow-wrap:anywhere`. Now it is the Shared Tooltip surface
  (`.ff-tip`: background, radius, z-index) on the overlay layer with its own placement: max-content ≤ 280px / viewport,
  padding 8px 12px, 12px/18px, normal wrapping; line 1 colour + group name, line 2 count · %; above the pointer, flips
  below and stays 8px inside the viewport; `pointer-events:none`. Chart, cards, Master Table, spacing, rules unchanged.
- Consumers inherit (shared source): Component › List Overview Demo, Nhân sự › Danh sách nhân sự.
- Tests: `tests/list-overview.cjs` LOP-14 (long names, 10.000 rows, 40 groups, edges, 1440 / 1024 / 768 / 390).

## Weekly Component Release 2026-W52, 2026-12-25 (Handoff + GitHub Pages)

- **Release** requested by the Product Design Lead; the whole Pending Handoff Changelog is released (see
  [Weekly Release · 2026-W52](docs/handoff/WEEKLY_RELEASE.md#2026-w52--25122026)). Handoff IDs: new I-01…I-03, J-01, J-02,
  K-01, K-02, L-01, L-02, M-01; W52 sections on A-10, C-02, D-01, D-09, F-01, F-07, G-02. All 186 earlier IDs, anchors and
  measurements unchanged; no Breaking Changes.
- **Handoff tooling (NEW):** `docs/handoff/tools/component/sync_w52_release.py` (embeds the tested W52 build plus the earlier
  handoff hosts, adds catalog entries, `plive` live-demo buttons that open real Component pages), `measure-w52.cjs`;
  catalog entries I-01…M-01 in `components.txt`; test `tests/w52-release-handoff.cjs`.
- **Test update:** `tests/form-fields-demo.cjs` expects the Component menu entry *List Overview Demo*.

## List Overview Panel v1.0-draft, 2026-12-25 (GLOBAL_SHARED + MODULE_ONLY Nhân sự; DRAFT · PENDING PRODUCT DESIGN REVIEW)

- **NEW · `SEVAGO_LIST_OVERVIEW`** (`src/shared-list-overview.js/.css`): optional panel above a Master Table — Overview
  Header, Statistic Card (Display Only / Interactive), Distribution Chart (SVG donut), Legend (independent scroll),
  Group By Selector (Form Fields select), Overview Toggle (preference per User + Module + Page), Active Filter
  Indicator. Display `combined` / `cards` / `chart`, interaction on/off, per-page cards and criteria. Table rows
  unchanged (36px).
- **Layout (UI agreement, same day):** panel moved to the top of the main content (Overview → Page Header → Tabs →
  Toolbar → Table → Pagination); title row removed (144px, chart and cards both 120px); Active Filter chip in the
  chart's top row; Overview Toggle moved to the Page Header as the first action (Shared Button ghost, Visibility Off /
  Visibility icons, no chevron); hidden = no container, header and table move up, filters kept.
- **ENHANCEMENT (additive) · Page Actions** `leading:true` (rendered first, outside the single secondary slot) and
  **Shared Button** variant `ghost` (`SEVAGO_RECORD.button(…, {variant:'ghost'})`, `.btn.btn-ghost`). Defaults unchanged.
- **ENHANCEMENT (additive) · Shared Table Engine** (`src/grid.js`): option `onFiltersChange({filters,filterGroups,logic})`
  after a real filter change. Filters of the panel are ordinary conditions in the table filter state (one source with
  the Filter panel / chips / quick filter); no second filter, no new table engine.
- **Optional Component Governance:** Disabled by default — `create()` renders nothing (returns `null`) without
  `enabled:true` + `moduleId` + `pageId` from the page's Page Configuration; enabled per module + page with an
  `approval` note (Nhân sự: `HRM_PAGE_CONFIG`, only `hr-profiles` on). Pages without it keep the plain Master Table.
- **NEW · Demo** Component → *List Overview Demo* (`src/modules/list-overview-demo-page.js`, `list-overview-demo.css`):
  Statistic Cards, Interactive Cards, Distribution Chart, Combined Overview, UI States (9 states), Responsive & Stress
  Test (0 / 1 / 200 / 1.000 / 10.000 rows, 40 groups, long names, container widths), each with a real Master Table.
- **Apply · Nhân sự › Danh sách nhân sự**: 6 cards (Đang làm việc, Chính thức, Thử việc, Nghỉ chế độ, Nghỉ không lương,
  Đã nghỉ việc) and donut by Giới tính / Phòng ban / Loại nhân sự / Trạng thái làm việc over `SEVAGO_HRM_DATA.list()`
  (role scope; deleted profiles excluded; no panel on Nhân viên đã xóa). Refreshes on every data change.
- **FIX · HRM data**: synthetic gender rule used `\bThị\b`, which never matches Vietnamese text, so all 200 profiles
  were “Nam”; now 182 Nam / 18 Nữ (rule unchanged: middle name “Thị” → Nữ, labelled synthetic).
- Tests: `tests/list-overview.cjs` LOP-01…LOP-12 (15 cases incl. 4 viewports). Docs: Shared Components § List Overview
  Panel (API, rules, usage guidelines), UI Specifications § List Overview Panel, Adoption Matrix (register, HRM row,
  Component row, consumer audit — Pending Review only), Weekly Release, HRM docs.
- Not changed: Master Table structure / renderers / 36px rows, Master Layout, Global Header, Sidebar, other modules,
  Shared Dashboard. No dashboard menu, no new employee store, no API. Reference `SEVAGO_HRM_List_Overview_Demo.html`
  was not available. Handoff not updated.

## HRM · Nhân sự (module `people`), 2026-12-25 (MODULE_ONLY + Mock data adapter; DRAFT · PENDING REVIEW)

- **NEW · Module Nhân sự** replaces the launcher placeholder `people` (HRM Blue, same launcher icon / order):
  Danh sách nhân sự (+ Nhân viên đã xóa, Admin), Quản lý hợp đồng (Hợp đồng with insight tabs, Chưa có HĐ, Phụ lục,
  Quyết định lương), Quản trị nghỉ việc. Files `src/modules/hrm-data.js`, `hrm-page.js`, `hrm.js`, `hrm.css`,
  `hrm-seed.json`. Built only from shared Data Page / ADT / Master Record / Embedded Table / Form Fields / Master
  Dialog & Drawer / XLSX writer; no forked component, no shared CSS override.
- **NEW · `SEVAGO_HRM_DATA`** (Mock): canonical employee profile source keyed by MSNV, reading identities from
  `SEVAGO_PERMISSION_DATA` (200) and NV001–NV012 org / manager / shift from `SEVAGO_ATTENDANCE_OPS` without
  overwriting them; one-time idempotent import of `SEVAGO_HRM_Shared_Demo_Seed.json` v1.0 (200 profiles, 194 contracts,
  194 salary decisions, 4 appendices, 8 dependents, 12 audit, 6 operations, 8 offboarding, 6 deleted; 0 Missing
  Mapping); service-side permission gate for 7 demo roles; US-23 multi-contract rules; atomic contract + decision;
  demo clock; integrity report; selectors `employees()` / `person(code)` for People Picker / Person Cell (other
  modules not migrated).
- **Shared (additive):** `build.py` load order; `src/shared-icon-registry.json` Sidebar mappings `hr-profiles`,
  `hr-contracts`, `hr-offboarding` + aliases `users`, `user_minus` for existing icons.
- Tests: `tests/hrm-module.cjs` HRM-01…HRM-16. Docs: `docs/modules/hrm/` (README + 3 page specifications), Adoption
  Matrix section *HRM · Nhân sự*, Weekly Release note.
- Gaps reported, not fixed in shared code: Master Record has no `phone` type and ignores `pattern` (formats validated in
  the service); one toolbar quick filter per table. BA document `SEVAGO_HRM_Module_Ho_So_Nhan_Su.md` was not available:
  BA-dependent rules are demo defaults labelled *Cần BA xác nhận*.
- Not changed: Chấm công, Phân quyền data / rules, Master Layout, Header, other modules. No API, no real account lock,
  no push, Handoff not updated.

## Hierarchy & Expandable Table v1.0-draft, 2026-12-24 (GLOBAL_SHARED + COMPONENT_PLAYGROUND – Shared Table Engine; DRAFT · PENDING PRODUCT DESIGN REVIEW)

- **ENHANCEMENT · Shared Table Engine** (`src/grid.js`, `src/grid.css`), opt-in, no change without the options:
  `hierarchy` (Inline Hierarchy: child records in the same columns, 36px rows, chevron 14px, indent 24px / level,
  dashed guide, STT for roots only, search / filter keep ancestors, `maxLevels` + `onOverflow`) and `expandable`
  (detail row under the data row, persistent host, cleanup, 8px container + 32px indent, sticky-left viewport width).
  API `expandRow / collapseRow / toggleRow / expandAll / collapseAll / getExpanded / getDetailHost / getHierarchy`,
  `onExpandChange`, `snapshot().hierarchy`; ArrowRight / ArrowLeft on the lead column; state keyed by record id,
  pruned on data change; while a detail is open the page renders without row windowing.
- **NEW · `SEVAGO_HIERARCHY_TABLE`** (`src/shared-hierarchy-table.js`): recursive composition of levels (Master Table →
  Embedded Tables), `maxLevels`, per-level schema / load / toolbar (`none · search · actions · search-actions ·
  selection · search-selection`, 48px at level 2, 40px at level ≥ 3) / selection / business actions
  (`requiresSelection`) / row actions / loading · empty · error + Retry. No table algorithm or renderer.
- **NEW · Demo** Master Table Demo → *Hierarchy & Expandable Rows* (8 demos, mock data): Inline Hierarchy, Expandable
  Row, Multi-level Nested Table, Record Detail, Grouped Rows, Search & Business Actions (“Di chuyển sang MPS khác”),
  UI States, Responsive & Stress Test (`src/modules/hierarchy-demo-page.js`, `hierarchy-demo.css`).
- Tests: `tests/hierarchy-expandable-table.cjs` (HX-01…HX-15, computed style at 1920×1080 / 1440×900 / 1280×800 /
  1024×600); `tests/master-table-playground.cjs` expects six primary tabs.
- Docs: Shared Components § Hierarchy & Expandable Table, Master Table Playground, Master Table Checklist, Adoption
  Matrix (register, Component row, *Hierarchy & Expandable Table consumers* — Pending Review only), Component README,
  Weekly Release (Ready for Release row).
- Not changed: Embedded Table source, Master Layout, Sidebar, Global Header, tokens, business modules / rules / API.
  No module migrated. Handoff not updated. Reference `SEVAGO_MPS_Expandable_Table_3_Levels.html` was not available.

## Master Dialog & Drawer Standard v1.0-draft, 2026-12-24 (GLOBAL_SHARED – Shared Dialog & Drawer; DRAFT · PENDING PRODUCT DESIGN REVIEW)

- **NEW · `SEVAGO_MASTER_DIALOG`** (`src/shared-master-dialog.js/.css`): presentation + interaction layer on the existing
  Modal Portal and Record Dialog Header / Body / Footer — no new modal, form or table engine. Variants D-01
  Confirmation (summary, affected list, Form Fields reason), D-02 Form (validation, saving, error + retry, inline field
  errors), D-03 Detail / Preview (Record Fields, `load()`, media), D-04 Selection (= `SEVAGO_SELECTION_DIALOG`,
  unchanged), D-05 Data / Report (lean read-only Embedded Table, loading / error / retry, summary), D-06 Unsaved (inline
  footer guard inside a modal, `unsaved()` at page level); drawers DR-01 View, DR-02 Create / Edit, DR-04 Configuration
  (“Áp dụng”), DR-03 = Embedded Table Drawer Entry (unchanged). Proposed size tokens dialog S 400 · M 480 · L 640 ·
  XL 800 · 2XL 960 · 3XL 1200, drawer S 360 · M 480 · L 640; Tab focus wrap; Esc order dropdown → guard → dialog.
- **NEW · Demo** Component › Master Dialog & Drawer Demo (`#/apps/component/dialog-drawer-demo`), 8 tabs, every
  control live; mock data from `SEVAGO_PERMISSION_DATA`, `SEVAGO_BAG_DATA`, `SEVAGO_ATTENDANCE_CALENDAR_DATA`.
- **FIX · Form Fields in dialogs** (`src/shared-form-fields.css`): the base rule `dialog label{display:grid}` put the
  required mark on its own line for text / textarea / number fields in every dialog and drawer (Embedded Drawer,
  Record dialogs); the Form Fields label now keeps one line everywhere.
- Docs: `docs/components/MASTER_DIALOG_DRAWER.md` (new), Shared Components inventory, Adoption Matrix (register,
  Demo row, *Dialog & Drawer consumers* inventory — Pending Review only), Component README, docs index, AGENTS.md
  reference, Weekly Release (Ready for Release row). Test `tests/master-dialog-drawer.cjs` (18 cases);
  `tests/form-fields-demo.cjs` menu list + new item.
- Not changed: Modal Portal, `SEVAGO_RECORD.dialogs`, Selection Dialog, Embedded Table, Master Layout, sidebar sizing,
  tokens, business modules / rules / API / permissions. No module migrated. Handoff not updated.

## Component Synchronization & Migration — Embedded Table, People Picker, 2026-12-24 (GLOBAL_SHARED – Component Adoption)

- **MIGRATION · Embedded Table.** Tables inside Create / Edit / Detail and record dialogs move from a full Advanced Data
  Table in a fixed 300px slot to the Shared Embedded Table (`SEVAGO_EMBEDDED_TABLE`, read-only context): section
  title + record count from the Master Record heading, hug height (cap 360px), no toolbar / search / filter / row
  checkbox / saved view / pagination; row actions, open-record and all data kept.
  - Chấm công: Lịch công chuẩn (Loại ca liên kết, Lịch sử phiên bản), Loại ca (Lịch sử phiên bản, Ca làm việc liên
    kết, Nhật ký thay đổi), Ca làm việc (Thiết lập giờ chấm công), Chuyên cần (Bảng mức thưởng, Thử nghiệm theo kỳ),
    Hoán đổi ngày (Nhân sự ngoại lệ — search / pagination / export kept per SWAP_SPECIFICATION, Lịch sử thao tác,
    dialog Đơn từ bị ảnh hưởng), Vận hành (Lịch sử chỉnh sửa, Điều chỉnh ca trong tuần, Danh sách nhân viên phụ
    trách + Gỡ gán, Lịch sử thay đổi).
  - Kế hoạch sản xuất: every Record related section and detail dialog table (Export kept as the only tool).
  - Phân quyền: Lịch sử bộ quyền dialog (Export kept).
- **MIGRATION · People Picker.** Chấm công Tạo hàng loạt đơn từ, Điều chuyển ca and Hoán đổi ngày · Nhân sự ngoại lệ
  use the Form Field Trigger; Thêm nhân viên phụ trách opens the Selection Dialog, then the reason dialog. Same
  employee lists and rules; value = employee codes.
- **ENHANCEMENT · Master Record fields (additive).** `multiselect` / `persons` + `selection` → Form Fields
  `peoplepicker` / `entitypicker` (`src/shared-record-fields.js`); other fields unchanged.
- Not migrated: Master Record Demo related table (Pending Review, it is the demo of the Record related slot and
  `master-record-update39/391` assert it); Planning order multi-selects (Pending Review, BA); Quản lý bán hàng /
  Quản lý sản phẩm (no module in the source). No API, permission, route, business rule or Master Layout change.
- Tests: fresh runs listed in `docs/components/COMPONENT_ADOPTION_MATRIX.md`. Handoff not updated.

## Shared Component Lifecycle & Synchronization Standard, 2026-12-23 (Guideline, GLOBAL_SHARED – Development Workflow)

- Mandatory 7-step workflow for every new or upgraded Shared Component (Identify & UX Analysis → Design
  Standardization → Implementation → Playground Testing → Synchronization & Migration → Regression → Weekly Handoff):
  `docs/standards/PAGE_REDESIGN_STANDARD.md` §8, summary in `AGENTS.md`.
- Update classes FIX / ENHANCEMENT / MIGRATION / NEW; synchronization after Product Designer acceptance (impact list:
  inherits / configuration / migration / not applicable), scope protection, weekly-only Handoff.
- New `docs/components/COMPONENT_ADOPTION_MATRIX.md`: component register (revision, latest class, acceptance) and
  module × page adoption with statuses Not Applicable / Pending Review / Migration Required / In Progress / Applied /
  Verified. Baseline: Verified only where a fresh run exists (Phân quyền, component demos); other pages Applied;
  Selection Dialog / Embedded Table candidates marked Migration Required or Pending Review from the Selection Pattern
  inventory.
- `docs/handoff/WEEKLY_RELEASE.md`: the Ready for Release list is the Pending Handoff Changelog (class in *Type*).
- Documentation only: no source, generated HTML, route, API or business rule changed. Handoff not updated.

## Hệ thống · Phân quyền — complete module flows, 2026-12-23 (MODULE_ONLY, Draft / Pending Review)

- Quản lý bộ quyền: the “Chưa triển khai” placeholder is replaced by the Shared Data Page + Advanced Data Table
  (Mã, Tên, Mô tả, Ứng dụng Multi-tag, Số Action, Trạng thái, Ngày tạo, Người tạo Person Cell, Thao tác), F2 Tạo bộ quyền,
  row actions Xem chi tiết / Chỉnh sửa / Lịch sử / Xóa (rule Demo: only unassigned roles).
- Tạo bộ quyền page reused (UI unchanged) for Chi tiết (Read-only Mode) and Chỉnh sửa (Mã read-only); Lịch sử dialog.
- Người dùng / Chức danh: lists + “Thiết lập bộ quyền / quyền” Master Record with Embedded Table and the Common
  Selection Dialog. No route, API or shared component changed.
- Shared Mock Data Store: 60 roles, 200 users (12 from the HRM Mock), 60 titles, 11 departments, links and history;
  counts computed from links. Demo Controls: Admin / Permission Manager / Read-only / Restricted, Empty / Loading /
  API Error / No Permission / Validation Error / Save Error, stress 2.000 users, > 1.000 synthetic actions, duplicate names.
- Tests: new `tests/permission-module.cjs` (PM-01 … PM-11); `tests/permission-role-create.cjs` counts updated to the
  new Mock volumes. Handoff not updated.

## Chấm công · Sidebar icon mapping, 2026-12-23 (MODULE_ONLY, Draft)

- Level-1 icons: Quản lý nhân sự phụ trách `manage_accounts`, Thai sản, con nhỏ `pregnant_woman`, Phân ca, điều chỉnh
  ca `calendar_clock`, Dữ liệu chấm công `fingerprint`, Bảng công `table_chart` (were the default `grid_view`);
  Trang chủ `home` and Cấu hình chấm công `settings` unchanged.
- The 5 glyphs are official Material Symbols Rounded SVGs (Fill0 / Fill1) from the already pinned commit, registered in
  `src/shared-icon-registry.json`; no icon library installed, no Sidebar / renderer / size change. Handoff not updated.

## Common Selection Pattern Standard, 2026-12-23 (Guideline + Improvement, Draft / Pending Handoff, GLOBAL_SHARED)

- New guideline `docs/standards/SELECTION_PATTERN_GUIDELINE.md`: Multi-select Dropdown (field-level) vs
  Multi-selection Dialog (task-level), People / Entity Picker, Form Field Trigger vs Embedded Table Trigger, inventory
  and migration proposal for Chấm công / Kế hoạch sản xuất. Referenced from PAGE_REDESIGN_STANDARD.
- Form Fields: types `peoplepicker` / `entitypicker` and option `selection` (Form Field Trigger: chips / +N /
  `display:'count'`, opens the shared Selection Dialog). Existing types unchanged.
- `SEVAGO_SELECTION_DIALOG.embeddedAction` (Embedded Table Trigger); Tạo bộ quyền uses it (behaviour unchanged).
- Component › “Selection Components” (was Selection Dialog Demo, same route): 7 tabs, all states, 2.000 stress.
- Tests: selection-dialog 20/20. Handoff not published.

## Common Selection Dialog v1.0, 2026-12-23 (New Component, Draft / Pending Review, GLOBAL_SHARED)

- `SEVAGO_SELECTION_DIALOG` (`src/shared-selection-dialog.js/.css`): Base Selection Dialog on the shared Modal Portal
  and Record dialog surface; variants list / table / tree, single / multiple, presets user / employee / follower /
  jobTitle / department / product / material / entity; Person Cell, Form Fields search + filters, shared checkbox,
  Loading; virtual lists; select-all scopes page / results / eligible (+ server "all results" when the API allows);
  disabled items, min / max, review before confirm, unconfirmed-change warning on Esc / backdrop / ×.
- `SEVAGO_MODAL_PORTAL.create` gains an optional `beforeClose()` hook (additive; existing dialogs unchanged).
- Component › Selection Dialog Demo (16 cases). First migration: Phân quyền › Tạo bộ quyền (User / Job Title Picker);
  the page-level dual-panel dialog of the previous update is removed.
- Tests: selection-dialog 16/16, permission-role-create 11/11. Handoff not published.

## Hệ thống · Phân quyền — Tạo bộ quyền update, 2026-12-23 (Draft / Pending Review, PAGE_ONLY)

- 2 tabs: Thông tin chung (Thông tin bộ quyền, Người dùng, Chức danh) and Thiết lập phân quyền (unchanged).
  Draft keys / payload unchanged; the former tab Đối tượng áp dụng is removed.
- Dual-panel Selection Dialog (search, Phòng ban filter, checkboxes, bulk of shown results, selected list,
  Xác nhận (n)) replaces the small multi-select popup. No shared Common Selection Dialog exists yet: composed on
  the page from Modal Portal + Form Fields; proposed for promotion to a shared component.
- Assignee Embedded Tables capped at 360px with internal scroll. Tests: permission-role-create 11/11.

## Shared Master Record tabs · straight active indicator, 2026-12-23 (Bug Fix, Draft / Pending Review)

- Cause: `.sr-record-tabs` tabs are `<button>` elements that inherit the global Button `border-radius:6px`; the active
  underline was an inset `box-shadow`, so it curved with the rounded corners.
- Fix in `src/shared-record.css` only: tabs `border-radius:0`, active indicator is an independent `::after` line
  (2px, full tab width, radius 0, Brand #07554B). Height 44px, padding, typography and behaviour unchanged.
  Applies to every Master Record Create / Edit / Detail (Master Record Demo, Tạo bộ quyền, module records).
- Primary Tabs (`.tab`, already radius 0) and Secondary pill tabs are unchanged. Test `tests/record-tab-indicator.cjs`.

## Hệ thống · Phân quyền — Tạo bộ quyền, 2026-12-23 (Draft / Pending Review, PAGE_ONLY)

- Module `system` (same launcher metadata) with AS-IS sidebar Người dùng / Chức danh / Phân quyền › Quản lý bộ quyền;
  only Tạo bộ quyền is redesigned, other pages show “Chưa triển khai”, the roles page keeps the F2 entry point.
- Tạo bộ quyền: Master Record Create (Back, 3 tabs, sticky Hủy / Lưu with summary), Permission Builder split layout
  (16 apps, search, selected-only, expand / collapse, tri-state, counts, Data Scope 4 values), assignees in lean
  Embedded Tables with the shared multi picker dialog. Demo catalog / users / titles, in-session save only.
- No shared component, Master Table, API or business rule changed. Test `tests/permission-role-create.cjs` (11).

## Embedded Data Table · Lean Defaults + Barcode Entry, 2026-12-23 (Draft · Pending Review)

- Embedded Table is no longer a small Advanced Data Table: row selection checkbox, Select All, multi-select,
  selected highlight, floating bulk bar, selected counter, bulk copy / actions, pin column control and
  pagination are off by default in every context (Read-only included). STT stays (header “STT”). New
  `embedded.selection` (default false); pagination opt-in with `embedded.pagination`. Shared Table Core unchanged.
- New `editable.entryMode:'barcode'` (scan field in the Data Entry Area, Enter adds one row, unknown /
  duplicate code reported in the field) and lookup options `quantity:false`, `onDuplicate:'reject'`.
- Embedded Table Demo: Toolbar reference table lists selection / pagination / pin; Selected, Pagination
  auto / custom and Stress cards marked Optional; Data Entry Patterns adds H · Barcode Entry. Test ET-36.

## Embedded Data Table · Context Defaults Create / Edit / Read-only, 2026-12-23 (Draft · Pending Review)

- Embedded Mode no longer inherits Advanced Data Table features: Search, Filter, Sort, Group By, Saved Views,
  Column Settings, column header menu, Refresh and Export are off by default; pagination off in Create / Edit
  (scroll inside `maxHeight`), `'auto'` in Read-only. New `embedded.context`, `embedded.headerMenu`,
  `embedded.emptyText`; all optional features enabled by configuration. `Mod+F` does not open a disabled search.
- Compact Embedded Empty State (headers + container kept, one short line, no icon / CTA, 72px body).
  No Search Results only with Search enabled; new No Filter Results (“Xóa bộ lọc”) only with active filters.
- Embedded Table Demo: Toolbar tab shows Default Configuration vs Optional Features; UI States split
  Read-only / Create-Edit empty and adds Optional · No Filter Results. Engine unchanged. Test ET-35.

## Embedded Data Table · Visual Container Standard, 2026-12-23 (Draft · Pending Review)

- Section-level variant of the one Table Core: white Section Container, Table Container with 1px border + 8px radius
  holding header / rows / Summary / pagination / horizontal scroll, Data Entry Area (neutral surface, border, radius)
  only for Lookup & Add, empty state keeps column headers with entry-mode guidance. Applied through the Base
  Embedded Table to every Embedded Table Demo tab. Advanced Data Table / Master Table unchanged. Test ET-34.

## Embedded Data Table v1.1 · Data Entry Patterns, 2026-12-23 (Draft · Pending Handoff)

- Same Base Embedded Table, new `editable.entryMode` `'inline' | 'lookup' | 'drawer' | 'none'` (default `'dialog'`
  unchanged): in-cell editing with one shared Form Fields control over the cell (type / Enter / F2 / double click,
  Enter · Tab · Shift+Tab · Esc · Delete), Excel paste, Lookup & Add, Drawer Entry on the shared Modal Portal,
  Continuous Entry (“Thêm & tiếp tục”, user-chosen kept fields), Bulk Import preview (valid / error / duplicate,
  errors per column; `.xlsx` not read — no Shared Import parser), per-cell + per-row validation, dirty tracking,
  F8 / Ctrl+S / Ctrl+Enter forwarded from the table frame. Engine: additive `api.focusCell(id,key)`.
- Embedded Table Demo: new tabs **Product Detail Table – Edit** (Master Record Edit layout) and **Data Entry
  Patterns** (A–G) after Product Detail Table; existing tabs unchanged. Tests ET-18…ET-33.
- Not published to the Component Handoff; waiting for Product Design Lead review.

## MES · Layout Nhà máy UI V1.5, 2026-12-23

- Redesign trang Thực thi sản xuất → Layout Nhà máy trên cùng route (V1.5 là tên nội bộ; không thêm menu/route).
  Tabs Tổng quan | Bản đồ logic, scope panel, inspector Seat (Bag / Nguồn lực / Thông tin), trạng thái
  Loading / Empty / No results / Error / Mất kết nối / No permission. Dữ liệu, KPI, enum trạng thái giữ như V1.
- Fixture `SEVAGO_FACTORY_DEMO({extended:true})` (xưởng rỗng, WC ngoài Line tên dài, Seat chưa gán, Seat nhiều Bag);
  dữ liệu mặc định không đổi. Layout Nhà máy 2 không đổi.
- Rollback: `localStorage['sevago-factory-layout-ui']='v1'`; code V1 giữ nguyên. Test `tests/factory-layout-v15.cjs`.
- Chờ Product Design nghiệm thu; Handoff không cập nhật. Spec: `docs/modules/manufacturing-execution/factory-monitor/LAYOUT_V1_5.md`.

## Embedded Data Table · Embedded Mode of the Table Engine, 2026-12-23

- New shared composition `src/shared-embedded-table.js` (+ `.css`): `SEVAGO_UI.createTable(el,{mode:'embedded'})`
  / `SEVAGO_UI.createEmbeddedTable` / `SEVAGO_EMBEDDED_TABLE.create`. Same `createTable` → `SEVAGO_GRID_HOST` →
  `SEVAGO_GRID`; no second engine, cell markup or engine CSS override.
- Section Header (title, count, business actions, or reuse of an existing section heading), hug-content height with
  optional maxHeight, pagination policy (`auto` 10/20/50 with footer only when needed, `false`, custom), toolbar off by
  default (Views / Export off when on), small-section Loading / Empty / No results / Error, selection strip,
  Editable variant through `SEVAGO_FORM_FIELDS` in the shared Record dialog (row + table validation, read-only, disabled).
- Engine (additive, defaults unchanged): instance options `pageSizes` / `pageSize` and `stateText`.
- Component → new Sidebar item **Embedded Table Demo** (10 demos incl. Product Detail Table on Master Record).
  Existing menus unchanged; no business module migrated. Test: `tests/embedded-table.cjs` (ET-01…ET-17).
- Pending Product Design review; Handoff not updated (Weekly Release, status `IN_PROGRESS`).

## HRM Attendance · 7.3.18 Hoán đổi ngày làm bù, 2026-12-23

- Sidebar item "Ngày Lễ / Tết" renamed **Ngày lễ & Làm bù** (same route and position); the page has two shared
  Primary Tabs, **Ngày lễ / Tết** (unchanged) and **Hoán đổi ngày làm việc**. No new menu.
- Hoán đổi list (STT, Tên đợt, Ngày nghỉ bù, Ngày làm bù, Loại ca áp dụng, Ngoại lệ (SL NV), Trạng thái, row
  actions Xem / Sửa / Xóa đăng ký), Năm filter, full-page Master Record with Lưu hoán đổi (F8) / Hủy (Esc).
- Mock service: hard validation (same date, Ngày Lễ, original standard hours per Loại ca, locked period,
  overlap with an Đang áp dụng swap), soft warning dialog listing affected requests (never edited), NTF-SWAP
  notifications, soft delete, history, reminder to rerun Tính công for past dates.
- Engine B3: Đơn Thay thế ca cá nhân → Hoán đổi tập thể (Loại ca minus exceptions, evaluated at calculation)
  → Ca tạm → Phân ca → Ca chính. Ngày nghỉ bù 0h without KL / Holiday; Ngày làm bù inherits the swapped day.
  Calendar and holiday catalog untouched; LOCKED / MANUAL_OVERRIDE rows kept. Phân ca and Điều chuyển ca warn
  on swap dates.
- Fix: creating a Bảng phân ca without "Sao chép tuần trước" threw an error (`prev?.cells?.[…]`).
- Shared components unchanged; gaps CG-ATT-06..08 and BA points D19–D23 in
  `docs/modules/attendance/configuration/SWAP_SPECIFICATION.md`. Test: `tests/attendance-swap.cjs`. Handoff not updated.

## MES Kế hoạch sản xuất · full module (Mock), 2026-12-22

- The `planning` shell placeholder becomes a working module (sidebar S139 + CR Wax, 19 implemented pages,
  hidden Planning Space / Wax Planning Space routes, 4 "Chưa triển khai" pages with the missing basis).
- Mock service `SEVAGO_PLANNING`: Demand (SO / Sample / Proto / Test / Rework / Recast, edit requests,
  warnings, priority), Planned Order (create gate, decomposition, edit, cancel), MPS (CRUD, add / move PO,
  submit / approve / reject, firming, reserve with idempotent retry), MO (Line check, split without qty loss,
  cancel with dependencies, HTJ), MF Temp, Casting Order, configuration (EPIC 6) and read-only BOM / Routing.
- Wax CR (S214–S246, US-WAX-01..04): X/Y fraction columns, PO Wax, manual and automatic wax plan,
  Wax Planning Space with Line allocation (S246), Wax Order + MO Wax 1:1, sync code `WS-<SO>-NN`, released
  SD, no duplicate on retry, ON/OFF toggle with reason ≥ 10 characters, version check and history.
- One MRP engine (multi-level, wire formula, preview never changes stock) and one CRP engine (WC × Line,
  shift 8h / 12h, Wax / Resin rules) reused by every screen.
- Demo Controls: Super Admin (default, Data Scope ALL), Planner, TP.KHSX, Nhân viên P.Wax, Vai trò khác;
  role persisted; data / empty / loading / error scenarios; failure injection; simulate approved SO; reset.
- Shared components only (Data Page, Master Table, Master Record, dialogs, Form Fields, numeric format);
  no shared component, layout or padding change. Component gaps CG-PLN-01..04 and 15 BA issues logged in
  `docs/modules/planning/PAGE_SPECIFICATION.md`. Test: `tests/planning.cjs`. Handoff not updated.

## HRM Attendance · Quản lý nhân sự phụ trách (US-05 redesign), 2026-12-22

- Sidebar items "Danh sách quản lý" and "Danh sách nhân viên" are merged into one item, **Quản lý nhân sự
  phụ trách**, at the same position (route `managers`; old route `employees` redirects). Other items unchanged.
- One row per manager: Đơn vị, Số lượng nhân viên phụ trách (opens the employee list), Bắt buộc duyệt OT,
  Chỉnh tay. Actions: Thêm quản lý, Thêm nhân viên, Bật / Tắt bắt buộc duyệt OT, Gỡ gán thủ công.
- US-05 AC-01…AC-05 in the Mock: auto sync from HR profile and position flags, direct and indirect reports,
  manual managers and assignments, override kept until a position or unit change, resignation revokes the
  approver while keeping history. The OT form selects the mandatory approver (1 locked, 2 or more to choose,
  0 blocks with the source message).
- Shared components only; no layout, padding or shared component change. Existing manual link preserved.
  Test: `tests/attendance-operations.cjs` (US-05 cases).

## HRM Attendance · Demo role Super Admin, 2026-12-22

- Demo Controls (Mock only) add "Super Admin (Toàn quyền)" as the default role: every existing function
  permission, data scope ALL, on all 12 module pages. Business rules, validation and state checks still apply.
- The demo role is one value for the whole module, stored in `localStorage`
  (`sevago-attendance-demo-role-v1`) and kept across page changes and reloads. Lịch công chuẩn keeps its own
  role list (plus Super Admin) and maps it: C&B / HR Admin ↔ HR Manager, Quản lý bộ phận ↔ Tổ trưởng,
  Nhân viên → Không có quyền on that page.
- Existing roles unchanged. No production permission, UI, layout or shared component changed.
  Test: `tests/attendance-operations.cjs` (DEMO cases).

## HRM Attendance · configuration pages, 2026-12-22

- The 5 remaining configuration pages open real screens instead of "Chưa triển khai": Loại ca,
  Ca làm việc, Chính sách tính công, Ngày Lễ / Tết, Chuyên cần. Sidebar structure, order, routes,
  shell, header and padding unchanged; Lịch công chuẩn unchanged.
- New Mock service `SEVAGO_ATTENDANCE_CONFIG` (`attendance-config-data.js`): Loại ca version
  lifecycle (Nháp / Chờ hiệu lực / Đang áp dụng / Hết hiệu lực / Ngừng dùng, upgrade, publish,
  cancel, lock-date check, calendar coverage), Ca làm việc (UC-01 validation, computed hours,
  conditional delete) with generated read-only Thiết lập giờ chấm công, Ngày Lễ / Tết (overlap,
  duty Loại ca, lock), read-only policy view, sample Chuyên cần tiers (never payroll money).
- `SEVAGO_ATTENDANCE_OPS` engine now resolves Loại ca by work date and version, Ca làm việc and
  Ngày Lễ / Tết from the configuration service; Lịch công chuẩn "Loại ca liên kết" reads it too.
- New `attendance-config-page.js` plugs tab specs into the existing ops page controller (shared
  Data Page, Master Table, Master Record, dialogs). No shared component changed.
- Spec: `docs/modules/attendance/configuration/PAGE_SPECIFICATION.md`. Test:
  `tests/attendance-configuration.cjs`. Report: `docs/reports/HRM_ATTENDANCE_CONFIGURATION_20261222.md`.

## HRM Attendance · operational pages, 2026-12-22

- Six sidebar pages now open real screens instead of "Chưa triển khai": Danh sách quản lý,
  Danh sách nhân viên, Thai sản / con nhỏ, Phân ca / điều chỉnh ca / OT, Dữ liệu chấm công,
  Bảng công / tổng hợp chấm công. Sidebar structure and order unchanged; extra screens are
  primary tabs of the shared Data Page.
- New separate Mock service `SEVAGO_ATTENDANCE_OPS` (`attendance-ops-data.js`): append-only raw
  logs, UC-06.1 engine on Bảng 2, recalc scopes, manual edit/undo with audit, row lock vs period
  close/reopen, requests (leave, trip, OT, forgot, supplement, maternity) with bulk create,
  roster lifecycle and publish checks, shift transfer, RBAC/data scope, notifications with dedup.
- New page controller `attendance-ops-page.js` configures shared Data Page, Master Table, Master
  Record (Editable Lines for the roster grid), Form Fields and dialogs. No shared component changed.
- Lịch công chuẩn and its tests are unchanged.
- Spec: `docs/modules/attendance/operations/PAGE_SPECIFICATION.md`. Test:
  `tests/attendance-operations.cjs`. Report: `docs/reports/HRM_ATTENDANCE_OPERATIONS_20261222.md`.

## HRM Attendance · display name, 2026-12-22

- Module `attendance` is shown as "Chấm công" (was "Sevago Attendance") in the Global Header
  and App Switcher; description "Quản lý chấm công" so the App Switcher tooltip is not repeated.
- Module key, URL, icon, layout, permissions and business logic unchanged. The browser tab
  title is a single static title for the whole app; no module sets it, so it is unchanged.

## HRM Attendance · UI fix, 2026-12-22

- Content now uses the Master Layout class `sevago-data-content`: padding `0 8px 8px`
  (was `0 16px 16px` from the shell default). Copied workspace and placeholder CSS removed.
- Dialog reason and Demo Controls use `SEVAGO_FORM_FIELDS`; switch label no longer repeated.
- Removed BA references (US, D-IDs), "Mock" labels and technical notes from the UI; input
  help only on editable fields. Related table row numbers fixed (1…n).
- Report: `docs/reports/HRM_STANDARD_CALENDAR_UI_FIX_20261222.md`.

## HRM Attendance · Lịch công chuẩn (Phase 01), 2026-12-22

- New module `attendance` (Sevago Attendance, HRM) with its sidebar. Only Lịch công chuẩn is
  implemented; the other pages show "Chưa triển khai · Phase XX".
- Lịch công chuẩn: Master Table list, full-page Create / Detail / Edit (Scheduled only) /
  Nâng phiên bản (reason required), version history, cancel / deactivate / reactivate dialogs,
  loading / empty / error / no-permission states. Weekly hours, exemption and rotation rules
  per payroll period occurrence with a live preview. All data is Mock.
- Shared, additive: `src/shell.js` registers a module definition that shares an ID with a
  catalog entry; `SEVAGO_RECORD` accepts an optional `title(mode, record)`.
- Spec: `docs/modules/attendance/standard-calendar/PAGE_SPECIFICATION.md`. Test:
  `tests/attendance-standard-calendar.cjs`. Report: `docs/reports/HRM_STANDARD_CALENDAR_20261222.md`.

## Component Handoff Weekly Release policy, 2026-12-22

- The Component Handoff is no longer published after each change. Accepted Components and
  Guidelines go to the Ready for Release list in `docs/handoff/WEEKLY_RELEASE.md`.
- The Handoff is published only when the Product Design Lead asks for a release (about weekly),
  with Version, Release Date, New Components, Improvements, Bug Fixes and Breaking Changes.
- Updated: AGENTS.md, Development Contract, Page Redesign Standard, Form Fields Guideline,
  STD-NUM-001 Phase 6, Handoff README, docs index. Nothing was published.

## Numeric Components STD-NUM-001, 2026-12-22

- Standard added: `docs/standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md`.
- `SEVAGO_NUMBER` 2.0: presets by semantic type (gold weight 4 decimals in L, gold purity
  75.00%, quantity, VND, percentage, custom), strict input, exact decimal sums.
  UPDATE30 presets keep their behaviour.
- Form Fields: Gold Weight, Gold Purity, Custom Number. Too many decimals or a forbidden minus
  stays in the field with an error and blocks saving; it is never rounded.
- Editable Lines: fixed a bug where typing in a number cell removed the cell input.
- Business fields are not migrated: units and precision are not yet confirmed by BA.
- New page Component → Numeric Components. Handoff: H-01 to H-03, F-04 extended.
- Report: `docs/reports/NUMERIC_STD_001_20261222.md`.

## Shared Keyboard Shortcuts, 2026-12-22

- One shortcut manager for all of SEVAGO. A key clicks the same Button as the mouse.
- Buttons show a shortcut badge: F2 Thêm mới, F4 Chỉnh sửa, F8 Lưu, Esc Hủy/Đóng,
  Ctrl/⌘+Enter Thêm dòng. Hidden on touch devices.
- Keys do not run while typing (page keys), in a disabled or loading Button, without
  permission, while a key is held, during IME, or outside an open dialog.
- Master Table keeps its own keys; F2/F4 inside the table do not run page actions.
- New page Component → Keyboard Shortcuts Demo.
- Report: `docs/reports/KEYBOARD_SHORTCUTS_20261222.md`.

## Shared Form Fields on all running screens, 2026-12-21

- Filters, dialogs, dashboard, production scope, both factory layouts and Master Record now
  use the shared form fields: 32px, Inter 14px, dropdown 4px below the field.
- Native values and events are kept; fields, data, validation and permissions are unchanged.
- Choosing an option inside "Bộ lọc nâng cao" no longer closes that panel.
- Report: `docs/reports/FORM_FIELDS_MIGRATION_20261221.md`.

## Form Fields Demo registered as redesign standard, 2026-12-21

- AGENTS, Page Redesign Standard and the page template now require the new Form Fields
  Guideline: 57 samples with stable IDs, one shared component per field type.
- Every picker option is one line with a full-text tooltip; copy on a shortened field gives
  the full value.
- Handoff shows a specification card and live demo buttons for each sample.
- Page Redesign Standard: Sidebar, content padding and tab sizes corrected to Master Layout.

## HOTFIX — Shared Dropdown position and alignment, 2026-12-21

- Pickers opened 9px to the right with a 3px gap because the popup followed the inner
  trigger. They now follow the input control: same left edge, same width, 4px gap.
- Applies to every form picker, Production Scope and Advanced Filter tag values.
- Person rows stay on one line with a full-name tooltip.
- Fixed a script error when closing the Month or Year panel with Esc.

## Form Fields Demo and overflow standard, 2026-12-21

- Component → Form Fields Demo: 8 tabs (Text, Number, Selection, Date & Time, Reference,
  Upload, Special, Composite), each with Component, Variants & States, Long Content &
  Overflow and Demo Controls.
- New shared engine `SEVAGO_FORM_FIELDS`: one Field Wrapper and one `type` per field. It
  reuses the existing popover, calendar, number, person, attachment and barcode systems.
- Overflow: single-line fields stay 32px; +N, compact path, file extension, full number
  line, and a tooltip for mouse, keyboard and touch.
- Handoff group F. Form Fields (`F-01`–`F-12`, `FORM-01`–`FORM-03`). Record Engine and
  business modules are unchanged.

## Row Actions by status — standard, 2026-12-15

- Actions that an ended status or role can never run are hidden; temporarily blocked ones
  stay disabled with a reason. Column width is unchanged and buttons align right.
- A destructive action on a page with several actions always stays in More.
- Demos: Master Table → Row Actions → Theo trạng thái, and the Master Record Bag tab.
  Record View re-reads permissions after saving. Business pages are unchanged.

## HOTFIX — Shared Cell Renderer Consistency, 2026-12-15

- One registry renders every cell from Schema type / semanticType in Master Table,
  Master Record, detail dialogs and factory panels; page `renderCell` code removed.
- Person fields that were plain text now show Avatar + `[ID] - Name`; missing parts are
  not invented. Print Rejections exports the worker as `[000101]` (was `000101`).
- Rows stay 36px; filters, sorting, records and business actions are unchanged.

## HOTFIX — Shared Page Header Padding, 2026-12-15

- Shared Page Header now hugs content:padding8px0,default48px with32px controls;
  fixed basis/height/min-height removed.
- Removed Record/Dashboard56px/padding12px overrides; existing wrapping,Typography,
  Button dimensions,gaps,alignment and actions retained. Global Header remains56px.
- Master Layout/UI specifications and affected Handoff sections synchronized.

## UPDATE39.1 — Configuration-driven Master Record Demo, 2026-12-15

- Six business-named tabs use one Shared Record Engine/Field registry and independent
  lazy Mock adapters; previous layout types remain configurable variants.
- Added conditional/default/read-only/disabled/validation/permission/action/slot
  configuration and all requested form field categories through existing UI systems.
- Generalized form-only line items; Receipt pricing and BOM quantity summaries have
  separate configurations. Actual local file upload/Preview and scoped Reset.
- Existing v1 Demo data, Master Table engine, business modules and Handoff preserved;
  Handoff sync waits for UI approval. Attachment fitting now optionally disables for
  Form reuse while existing Table defaults remain unchanged.

## HOTFIX — Shared Toast Notification, 2026-12-15

- Standardized the former per-table bottom notification into one shared top-center
  stack: four semantic types,44px offset,max480px,min48px,16px icons,200ms motion.
- Success3s,important Error manual-close,hover/focus/visibility pause,dedup/cooldown,
  scoped cleanup and screen-reader status/alert. No Page layout reservation/backdrop.
- Master Record operation results now use Toast; durable Form validation/errors
  remain inline. CRUD data and business callbacks are unchanged.
- Existing D-14 Toast and SEL-106 clipboard acceptance synchronized in Handoff.

## UPDATE39 — Master Record Demo, 2026-12-15

- Added Component → Master Record Demo beneath the unchanged Master Table Demo;
  Standard/Complex/Transaction have independent lazy read-only Shared Tables.
- Added schema-driven shared Create/View/Edit composition and separate editable
  form line items, reusing Header, buttons, controls, icons, Calendar and Modal Portal.
- Local CRUD/Duplicate persists actual Demo records; scoped Reset, validation,
  saving/error/unsaved/permission/empty/loading states and responsive presentation.
- Business modules and Master Table engine unchanged. Handoff sync/publication
  remains pending UI approval as required by UPDATE39.

## HOTFIX — Module Logo Asset Normalization, 2026-12-15

- Audited all27 module logos:22 include84px effect canvases around60px artwork;
  Header now uses22 derived SVG artboards so the main logo fills32px.5 assets
  already fill their frame and are reused. No CSS scale compensation.
- Original paths/colors/gradients retained,including composite People;outer shadow
  beyond the Header design artboard excluded. Launcher originals/effects unchanged.
- Shared registry API/layout/interaction retained;build verifies provenance hashes.
  Only A-02/A-03 Handoff specs/assets/demo synchronized.

## UPDATE38.2 — Production Dashboard UI V2, 2026-12-15

- Manufacturing Home opts into a scoped Shared Dashboard presentation:Header filters,
 4 overview KPIs + dispatch secondary,4 alerts,7/5 grouped bars/Donut,Workshop table.
- Content0 8px 8px;32px neutral KPIs,16px headings,compact Empty period and
  Information tooltips. Existing source,formulas,permissions,state and drill unchanged.
- Default Dashboard and unrelated Modules/Table Engine retained;E-01…E-07 and
  DASH-01/02 Handoff variants/specifications synchronized without new IDs.

## HOTFIX — Global Header Module Logo, 2026-12-15

- Confirmed Figma Header logo32px; former44.8px image box came from84px export
  effects scaled by32/60. Header now contains the full original asset in32px.
- Fixed32px wrapper/no shrink/no padding; object-fit:contain and no CSS scaling.
- Composite People layers preserved; Launcher60px, assets, Header56px, typography,
  gaps, interaction states and routing unchanged. A-02/A-03 Handoff synchronized.

## HOTFIX37.3 — Icon stroke and contrast, 2026-12-14

- Figma audit traced thin strokes to viewBox scaling (1.4→0.9333/1.12px), pale color
  to inherited #4C4D4D; default opacity was already100%.
- Shared Seva Line keeps original stroke via non-scaling-stroke; default Neutral/950
  #000000. Semantic/active/disabled colors and existing geometry/states retained.
- More Line refreshed from original24px Figma export; Material filled paths unchanged.
- Existing affected Handoff sections synchronized through the focused generator.

## HOTFIX37.2 — Interactive icon states, 2026-12-14

- Original Seva Line/Solid and official Rounded Fill0/Fill1 variants follow existing
  toggle/applied states in shared controls; Pin active uses Primary color.
- Disabled retains variant with scoped Disabled token; immediate actions remain
  Line, and App Launcher remains Solid24px. Observer bindings clean up on unmount.
- Only affected existing Handoff specs/demos/checklist sections synchronized.

## HOTFIX37.1 — App Launcher Solid icon, 2026-12-14

- Existing shared Header trigger uses the original Seva dots-grid Solid24px SVG.
- Other icon styles, Button geometry/colors/states and launcher behavior preserved.
- A-02/D-17 Handoff specs and embedded demo updated through a focused generator;
  existing IDs, anchors and unrelated content retained.

## UPDATE37 — Shared Icon System, 2026-12-14

- 123 semantic mappings use approved local SVGs:109 Seva Line /14 documented official
  Material Symbols Rounded fallbacks, sharing119 unique files with provenance/hashes.
- Existing Shared Icon API now renders SVG; generic legacy helpers and90 Lucide
  import names in25 Factory Monitor2 UI files use that implementation. Old Lucide
  dependency removed after verifying no consumers. Branding/specialized visuals stay.
- Icon/control geometry, currentColor states, read-only data and all business callbacks
  preserved. No Icon Library, Showcase, page or Sidebar entry added.
- Build, Factory build and TypeScript checks passed;54 focused/regression browser
  checks passed. Existing Handoff D-17 and embedded icons updated without changing
  other features or anchors. See the UPDATE37 verification report.


## HOTFIX — Component Handoff layout synchronization, 2026-12-14

- AGENTS.md now requires affected UI specs, demos/variants and applicable feature
  checklists to synchronize with the Component Handoff, preserving IDs/anchors and
  unrelated sections before publishing after successful validation.
- Primary Tabs44px/padding `0 12px`; Sidebar expanded width/max-width220px and
  collapsed56px synchronized into each existing embedded demo version. Scoped
  generator and fresh Computed Style measurements avoid a full handoff rebuild.
- 16/16 focused offline browser checks passed across local/published artifacts;
  IDs, anchors and all unrelated app bytes/catalog sections remain intact.


## 2026-12-10 - UPDATE36 Priority Cell Color System

- Added schema `tag.colorMap` keyed by stored Value/ID and a scoped red/amber/green
  semantic palette using the existing Shared Tag geometry; unknown values remain Neutral.
- Unified Cell, Column Filter and Advanced Filter tag colors without changing raw
  comparisons, copy or Saved Views. Added a lazy colored value list for mapped selects.
- Demo All covers levels/empty/null/unknown; Bags Priority reuses the shared renderer.
  Status/Execution and other Single Select palettes remain unchanged.
- [Fresh38/38 scoped checks](docs/reports/PRIORITY_CELL_UPDATE36_20261210.md).


## 2026-12-10 - UPDATE35 Full Cell Types Demo (PAGE_ONLY)

- Cell Types All:69 columns /35 real renderers /14 number presets plus Custom Decimal,
  still60 records. Added Single/Multiple/Mixed Attachments and explicit edge-case labels.
- Covered Person identity/avatar missing states, media failures, attachment permissions
  and business-timezone date fixtures using existing shared renderers and filters.
- Reused Blob file sources and lazy specialist datasets; no Shared Engine or business module changes.
- Missing renderers remain explicit in Demo Controls; no fake Time/Duration/Multiple Persons.
- [Coverage, files and fresh tests](docs/reports/MASTER_TABLE_CELL_TYPES_UPDATE35_20261210.md).


## 2026-12-10 — UPDATE34 Date & DateTime Filter

- Replaced date value-checkbox UI with one shared condition editor in Column/Advanced Filter.
- Added8 day operators, dynamic relative presets, business-timezone whole-day comparison
  and reusable280px calendar; existing query engine, draft and Saved Views retained.
- Column320 / Advanced516px,32px controls; other types retain checkbox filtering.
- Added Component Date Filter Demo, focused tests and timezone/legacy compatibility documentation.
- Verification: [UPDATE34 report](docs/reports/DATE_FILTER_UPDATE_34_20261210.md).


## Attachment Cell System — UPDATE 33, 2026-12-09

- Shared `SEVAGO_ATTACHMENTS` adapter for Attachment, Image and Multiple Images: mixed file kinds, 26px lazy thumbnails, 16px file icons, adaptive `+N` by real cell width.
- 320px Attachment List with File Search, Download and Download All by permission; Image/PDF/Video Preview reuse the shared modals. Office and CAD/3D: download only.
- Empty, Loading, Broken Image, Unsupported and no-permission states. Cells stay read-only at 36px.
- Component demo Cell Types → Attachment. [Report](docs/reports/ATTACHMENT_CELL_UPDATE_33_20261209.md).

## Page Header height, 2026-12-08

- Shared Page Header is 48px with padding `8px 0` again on every page. UPDATE 29 had set 56px; its action rules stay.

## Column Header icon alignment — HOTFIX 28.1, 2026-12-08

- Label, Pin, Filter, Sort and Dropdown sit on one centered row in 36px and 59px headers, including sticky and virtual columns. Gap 4px, Dropdown last.
- The Dropdown still appears on hover, focus or while its menu is open; it now takes its own place, so Pin moves left of it instead of being covered.
- Auto-fit reserves room for the icons. Header and row heights are unchanged.
- Shared Floating Popover (Hotfix 27.2): scrolling inside a panel no longer jumps back to the top, e.g. with 14 formatting rules.

## HOTFIX27.1 / UPDATE28 — Column Structure and native multi-level Header, 2026-12-08

- Shared Column Structure drives Header, Column Management and Saved Views. Flat tables no longer infer groups from Cell Types classification; Bags retains its genuine business groups through explicit Page configuration.
- Create/Rename/Ungroup and membership editing/drag in existing V2 More menus, with schema protections and unchanged records/types.
- Native Header36 or23+36=59px, rowspan/colspan,computed child widths,sticky/pin/virtual tracks; Data Rows remain36px. Removed the external24px band.
- Updated specs,Feature Checklist,Component scenarios and HTML Handoffs. [Report](docs/reports/COLUMN_STRUCTURE_UPDATE_28_20261208.md).

## Column Management V2 — UPDATE 27, 2026-12-08

- Shared280px panel with Eye visibility, schema-group tree,222px More menus, width form and global/footer actions. Existing Column State/Saved Views remain authoritative.
- Whole-group/child drag, floating preview, drop feedback and edge auto-scroll; schema locks, minimum72px and viewport pin suspension retained. Column-only edits preserve query/filter/sort/group/selection.
- Material Symbols Rounded16px and one additional official local glyph; Component demo cases4/50/56/grouped/required/pinned.
- Updated Shared/UI specifications, Feature Checklist and HTML Handoffs. [Report](docs/reports/COLUMN_MANAGEMENT_UPDATE_27_20261208.md).

## Shared Toolbar icons — Update25, 2026-12-08

- Official Material Symbols Rounded mapping for all Shared Master Table Toolbar tools and search/dropdown controls, via the existing Shared Icon component.
- Fixed16px / FILL0 / weight400 / grade0 / opticalSize20 / currentColor; existing32px controls, layout, labels, counts, tooltips, states and handlers retained.
- Local official subset extended70→74 glyphs; existing generic aliases, Sidebar/menu/Row Action mappings and font version retained.
- Shared Components, UI Specification and both HTML Handoffs updated. [Report](docs/reports/TOOLBAR_ICON_UPDATE_25_20261208.md).

## App Launcher simplification — Update24, 2026-12-08

- Application items show only their existing icon and centered Title, max2 lines/ellipsis and8px gap, with compact intrinsic height.
- Description stays in registry data for Search and full hover Tooltip; implementation status is retained in Tooltip.
- Existing icon assets/colors, names/groups,4-column grid, access/navigation, header/search/footer and mounted page state are preserved.
- UI Specification and both HTML Handoffs updated. [Report](docs/reports/APP_LAUNCHER_UPDATE_24_20261208.md).

## Shared Table Search — Update 21, 2026-12-07

- Search shows only matching records, on all pages, together (AND) with Column and Advanced Filters. It no longer only highlights; the "Lọc kết quả" option and the Previous / Next buttons are removed.
- Pasted lists append, match exactly (OR) and are managed from the "N giá trị" chip: add, replace, select, delete, delete unmatched, clear, undo.
- Options: Chứa từ khóa / Khớp chính xác / Tìm kiếm nhiều giá trị / scope. New page setting `search.fields`.
- Demo: Component → Master Table Demo → Table Features → Search nhiều giá trị.
- [Report and limits](docs/reports/TABLE_SEARCH_UPDATE_21_20261207.md).

## Shared Table Loading State — Update 19, 2026-12-07

- One 40px circular spinner with "Đang tải dữ liệu...", centered in the table body, on every Master Table page; old icon and simulated-loading text removed.
- Refreshing keeps the current rows and spins the Refresh icon.
- [Report](docs/reports/TABLE_LOADING_UPDATE_19_20261207.md).

## Adaptive Tag / Badge ellipsis — Update 18, 2026-12-07

- Shared Tags shrink with the column and show `…` with full padding instead of cut-off text; shortened Tags open the Smart Preview.
- Demo: Component → Master Table Demo → Table Features → Tag / Badge.
- [Report](docs/reports/TAG_ELLIPSIS_UPDATE_18_20261207.md).

## Column Filter access & active indicator — Update 17.5, 2026-12-07

- The checkbox Column Filter opens from the column menu → "Lọc theo [Tên cột]"; the always visible filter button of Update 17 is removed.
- A Primary filter icon appears beside the label only while a filter is applied to the column, without layout shift.
- [Report](docs/reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Column Filter & Advanced Filter sync — Update 17, 2026-12-07

- Filter icon beside every filterable column label: clear, select all / none, value search, checkboxes with record counts, cancel / apply.
- Same state and engine as the Advanced Filter, synchronized both ways; AND / OR and groups preserved. Value lists now also work for text, number and date conditions.
- [Report](docs/reports/COLUMN_FILTER_UPDATE_17_20261207.md).

## Shared Table Export — Update 16, 2026-12-07

- Toolbar Export button: Excel / CSV; filtered, selected or all permitted records; visible or all permitted columns; configurable per page and role.
- Export removed from More; Print Rejections list export moved from the Page Header. "Xuất Excel phân công bag" stays a business export.
- [Report and limits](docs/reports/TABLE_EXPORT_UPDATE_16_20261207.md).

## Adaptive Row Actions — Update 15, 2026-12-07

- Shared Actions column supports several business actions per page (`rowActions`): 0–2 icons, or 1–2 Primary Actions + More; 46 / 76 / 108px column, 28px buttons, 16px icons.
- Permission, Visible, Disabled and Priority per record; destructive actions last in the menu after a divider.
- Demo: Component → Master Table Demo → Table Features → Row Actions. Business pages keep their single "Mở chi tiết" action and callback.
- [Report](docs/reports/ROW_ACTIONS_UPDATE_15_20261207.md).

## Table Footer padding — Update 14, 2026-12-07

- Shared `grid-footer` padding 8px → `8px 0 0`: Record Count and Pagination align with the table edges; height 40px, full width, 24px controls and all functions unchanged.

## Table Footer & Pagination — Update 12, 2026-12-07

- Shared footer 48px → 40px border-box, pagination controls 24px high, table viewport +8px. [Report](docs/reports/TABLE_FOOTER_UPDATE_12_20261207.md).

## Page Header & Toolbar alignment — Update 13, 2026-12-07

- Shared Page Header 48px, padding 8px 0 (was 56px / 12px 0); Title 16px, Scope / Action 32px and the four variants unchanged.
- Component: Demo Controls moved from the Table Toolbar to the Page Header Action Slot (same button and functions).
- Shared Table Toolbar split into Left Group (Filter, Sort, Group, Search) and Right Group (Columns, Saved Views, Refresh, More) aligned to the table's right edge; existing handlers, icons, menus and engine retained.
- [Report](docs/reports/PAGE_HEADER_TOOLBAR_UPDATE_13_20261207.md).

## Shared Toolbar and Page Header — Updates 06–08, 2026-12-07

- Compact shared toolbar: canonical tool order, independent Saved Views and Refresh; headerless More menu; existing exports, storage and table handlers retained.
- Date/status shortcuts in Advanced Filter; role/display simulation in Component Demo Controls only.
- Shared Page Header 56px (Update 08 supersedes 40px), semantic 16px H1, optional page Scope and existing business actions. Original business button nodes and guards move once; selection/row actions stay unchanged.
- Bag Scope beside title; four Header variants in Component → Layout Test. Primary44/Secondary48, content spacing8 and 36px rows retained.
- Reports: [Toolbar](docs/reports/MASTER_TABLE_TOOLBAR_UPDATE_06_20261207.md), [Header](docs/reports/SHARED_PAGE_HEADER_UPDATE_07_08_20261207.md).

## Shared Summary Row — 2026-12-03

- Optional Summary Row in the shared Advanced Data Table: `showSummary` default false, `<tfoot>` of the same table (36px, `#E4EEEC`, 600), per-column SUM / COUNT / AVG / MIN / MAX / Custom, explicit Page / Filtered / All scope, source aggregate for partial data, sticky bottom, optional group subtotals.
- Demo: Component → Master Table Demo → Table Features → Summary Row with live Demo Controls; no business page enables it.
- Contract: [Shared Components · Summary Row](docs/components/SHARED_COMPONENTS.md#summary-row--global_shared--table_only-2026-12-03).

## App Launcher / Component module — 2026-12-01

- Figma launcher layout and shared original application icon assets.
- Existing Master Table Demo moved to Component / Setting ERP with non-destructive Saved View migration.
- Manufacturing pages and shared table engine preserved; [validation](docs/reports/APP_LAUNCHER_COMPONENT_REPORT.md).

## Shared Multi-value Search — 2026-12-01

- Clipboard lists with preserved identifiers, OR/exact-code matching and compact value manager.
- Separate value/Cell/record counts; optional Search Menu filtering and cross-page navigation.
- Partial-source safety, cached matching, refresh invalidation and compatible demo export integration.
- Existing layout, read-only interactions and page-owned state retained.

## Master Table v1.2 — 2026-11-30

P0-only upgrade of the existing shared grid; Master Layout remains v1.0.

- Added scoped configuration-only personal Saved Views and current-name View menu.
- Split layout-only reset from full default View reset, preserving page defaults and
  confirming unsaved changes. Added panel count, panel drag and schema column locks.
- Completed keyboard Page/Cmd navigation and native Tab exit; retained keyboard ranges.
- Added typed quick filter, bounded nested AND/OR groups, draft-safe reset, missing
  operators, quick unsort, stable/custom ordering and sort-priority drag.
- Replaced simulated refresh with caller-owned manual reload, deduplication, stable-ID
  selection reconciliation, last-success timestamp and recoverable error state.
- Retained row virtualization; added conservative feature-flagged column windowing with
  real geometry tracks, pinned/grouped compatibility and ID-based selection/copy.
- Added browser acceptance, regression and before/after 60/1,200/10,000-record benchmarks.

No production backend changes, realtime, shared-user Views, inline editing, paste write,
fill handle, custom row density, new framework or duplicate table engine were added.

## Master Table v1.1

Adaptive/base/user width separation, fixed 36px density, column and Shift-column
selection, native header reorder and independent dropdown/resize interactions.

## Smart Expanded Cell Preview

- Exact live-cell width, body-bounded smart up/down placement and configurable 240px cap.
- Wrapped full typed content, preserved newlines, internal contained scrolling and active row.
- Live geometry/scroll synchronization, safe source dismissal and logical selection copy.
- Shared engine only; data rows remain 36px, read-only, with unchanged horizontal sizing.

## Conditional Formatting Rule Manager

- Shared multi-rule editor with stable IDs, scoped cell/row backgrounds, pastel palette,
  draft Smart Color and native panel-only priority drag.
- Typed filter operators reused; validation and optional explicit overdue reference date.
- Background-only rendering with selection precedence and Saved View/legacy migration.
- Read-only records, fixed 36px rows, adaptive width and Master Layout remain intact.

## Compact Advanced Filter Popover

- Lọc bản ghi header/help without X/divider; progressive AND/OR and compact row widths.
- Ghost Add/Reset/Cancel, lightweight nested groups and searchable schema field picker.
- Draft validation, body-only scroll and responsive trigger-anchored placement.
- Existing evaluator, source scope, Saved Views, counts and table geometry retained.


## 2026-12-08 — HOTFIX27.2 Toolbar Popover Positioning

- Share one body/application Portal positioning controller across Filter, Sort, Row Group, Columns, Saved Views and More.
- Live Bottom Start anchor,4px gap, Shift/Flip and side-aware max-height/internal scroll; preserve trigger active state and original callbacks.
- Track resize/ancestor scroll/content; preserve owned menu Escape priority and remove observers on suspend/destroy.
- Update shared specification, UI/checklist and generated offline Handoffs.


## 2026-12-08 — UPDATE29 Page Header Action System

- Shared Header56px/Title16px; max2 direct actions/one Primary, priority-controlled Secondary→Primary→Overflow.
- Move original Button nodes into shared Bottom End/4px menu on responsive layouts; retain permission/visibility/disabled state and callbacks.
- Component demos0/1/2/3/5/Responsive; no new production business actions or Table tool movement.
- Keep existing Button/Material Symbols and Floating Popover; synchronize specifications and generated Handoffs.

## 2026-12-09 — UPDATE30 Shared Number Format System

- Reuse Number/Currency/Formula renderers with one codec/formatter,14 schema-driven presets, comma/dot, trailing zero and explicit units/percent conventions.
- Preserve raw data; exact decimal-string comparisons/tokens; raw Clipboard and formatted Preview/Search/Filter labels/Summary.
- Extend existing XLSX writer with numeric cells/styles and precision-safe text fallback; no new export engine.
- Map only verified count fields; unverified weight/purity/dimension precision remains unchanged.
- Add Component Number Format fixtures/Playground, specifications, feature checks and generated Component Handoff.


## 2026-12-09 — UPDATE31: Full Project Performance Audit & Optimization

- Profiled actual Stress Test and implemented MES/Factory routes with Chrome CDP;
  preserved the uncommitted UPDATE30 state in a separate checkpoint.
- Batched adaptive-tag geometry reads, shared column geometry within each render,
  and indexed selection/compute-owned visible IDs without limiting source/Clipboard.
- Added explicit Grid teardown, observer/timer/RAF/global-event cleanup and guards
  against DOM writes from disposed asynchronous Refresh/Summary operations.
- Deduplicated approved Inter/portrait payload in the generated iframe template;
  preserved assets, offline support, all UI and one shared engine.
- Added reproducible benchmark/lifecycle/integrity probes and generated
  `SEVAGO_PERFORMANCE_REPORT.html` with raw evidence and known limits. No deploy.


## 2026-12-14 — HOTFIX: Column Resize Handle Height

- Shared resize handle follows the full Header Cell height, including its1px bottom border:36px single/child and59px rowspan2; width7px and hover/resize behavior retained.
- Scoped Component Handoff synchronization updates existing C-03/C-04 and COL-02 without new IDs or unrelated changes.


## 2026-12-14 — UPDATE38 Manufacturing Execution Home Dashboard

- Added lazy `home` / Tổng quan sản xuất as Manufacturing App Launcher landing page
  and first Sidebar item,using original Seva Home Line/Solid assets.
- Added reusable Dashboard UI/Filter/KPI/Chart/Progress/Action/States,using existing
  Bag source,Scope,Shared Header,Number format and Date Picker. No Table engine edits.
- Contextual Bag navigation uses the same authorized scope/predicates; previous
  Search/Advanced Filters restore on context dismissal. Existing routes retained.
- Unknown completion timestamps/rates remain unavailable; resource/material-request
  sources not joined or invented. Workshop/plan counts use bag units.
- Synchronized existing Handoff with7 Dashboard sections/2 features and interactive
  state/responsive fixtures; previous IDs/anchors preserved.
