# SEVAGO — Master Dialog & Drawer Standard v1.0

Status: **DRAFT — PENDING PRODUCT DESIGN REVIEW** (2026-12-24). Size tokens and variants are proposals; do not mark
them Released until Product Design accepts the Demo. Handoff not updated.

- Source: `src/shared-master-dialog.js` (`SEVAGO_MASTER_DIALOG`, `version:'1.0-draft'`), `src/shared-master-dialog.css`
- Demo: **Component › Master Dialog & Drawer Demo** — `#/apps/component/dialog-drawer-demo`
  (`src/modules/dialog-drawer-demo-page.js`, `dialog-drawer-demo.css`; test API `window.SEVAGO_DIALOG_DRAWER_DEMO`)
- Test: `tests/master-dialog-drawer.cjs` (MDD-01…MDD-18)
- Related: [Selection Dialog](SELECTION_DIALOG.md), [Selection Pattern](../standards/SELECTION_PATTERN_GUIDELINE.md),
  [Form Fields Guideline](../standards/FORM_FIELDS_GUIDELINE.md), [Shared Components](SHARED_COMPONENTS.md),
  [Adoption Matrix](COMPONENT_ADOPTION_MATRIX.md)

## 1. Architecture

A presentation and interaction layer, **not a new Modal Engine**. One foundation, configurable variants.

| Concern | Owner (reused) |
| --- | --- |
| Lifecycle, one active modal, backdrop, page scroll lock, focus return, close request | `SEVAGO_MODAL_PORTAL` (+ `beforeClose`, `onKeyDown`) |
| Header / Body / Footer | Record Dialog structure: `.sevago-record-dialog`, `.dialog-header`, `.dialog-footer`, `.sr-feedback` |
| Buttons + shortcut badges, modal scope | `SEVAGO_RECORD.button` + `SEVAGO_SHORTCUTS` (Modal rank 6) |
| Inputs | `SEVAGO_FORM_FIELDS.form / create` |
| Read values | `SEVAGO_RECORD_FIELDS.cell` → `SEVAGO_CELL` (Person, Number, Date, Status…) |
| Related data | `SEVAGO_EMBEDDED_TABLE` (read-only context, lean) |
| Selection | `SEVAGO_SELECTION_DIALOG` (unchanged, pass-through) |
| Continuous entry | Embedded Table 1.1 Drawer Entry (unchanged) |
| Loading / toast / icons | `SEVAGO_LOADING`, `SEVAGO_TOAST`, `SEVAGO_ICON` |

```
Master Dialog / Drawer (<dialog> from SEVAGO_MODAL_PORTAL)
├── Header .dialog-header — h2 (labelledby) · close button (aria-label “Đóng”)
├── Feedback .sr-feedback (role=alert; optional “Thử lại”)
├── Body .smd-body — the only scroll area: Form Fields · Record Fields · Embedded Table · custom render
└── Footer .dialog-footer — status / summary (left) · secondary · primary (right)
```

## 2. Inventory (audit 2026-12-24)

| Capability | Before this change | Classification | Result |
| --- | --- | --- | --- |
| Modal lifecycle, one active modal, focus return, scroll lock | `SEVAGO_MODAL_PORTAL` | EXISTING | Reused |
| `beforeClose` close guard | Modal Portal (2026-12-23) | EXISTING | Reused |
| Confirmation dialog | `SEVAGO_RECORD.dialogs().ask` (title, message, confirm label, danger, custom content) | PARTIAL | D-01 adds summary, affected list, Form Fields reason, focus rule; `ask` unchanged |
| Form dialog | Record dialogs + custom `init` per page | MISSING (as a standard) | D-02 |
| Detail / Preview dialog | grid `showDialog` (in-iframe, Bags / Returns / Print rejections / playground); `ask` with “Đóng” | PARTIAL | D-03 |
| Selection dialog | `SEVAGO_SELECTION_DIALOG` 1.1-draft | EXISTING | D-04 = pass-through |
| Data / Report dialog | Embedded Table inside `ask` (Planning `tableDialog`, Phân quyền Lịch sử) | PARTIAL | D-05 |
| Unsaved changes | Selection Dialog inline guard; Record pages `ask` (“Hủy” + Danger “Bỏ thay đổi”); Embedded Drawer closes → asks → reopens | PARTIAL / CONFLICT (labels and styling differ) | D-06 inline guard + page-level `unsaved()`; existing consumers unchanged |
| Right drawer | Embedded Table Drawer Entry only (480px) | PARTIAL | DR-01/02/04 + size tokens; DR-03 reused |
| Size tokens | Record dialog 480px, Selection 960 × 640, image modal fixed | MISSING | Proposed S…3XL / S…L |
| Focus wrap (Tab) | native `showModal` only (Tab could leave to the browser UI) | PARTIAL | Wrap inside Master dialogs |
| Form Fields label in any `<dialog>` | base rule `dialog label{display:grid}` put the required mark on its own line | CONFLICT (bug) | FIX in `shared-form-fields.css` (all dialogs) |

## 3. API (v1.0-draft)

All variants return a `Promise` (resolved on close; `false` = dismissed) with `.controller`.

| Call | Variant | Resolves |
| --- | --- | --- |
| `confirm({title, message, summary:[{label,value}], items:[…], confirmLabel, cancelLabel, danger, reason:{label,required,help}, size})` | D-01 | `{confirmed:true, reason}` / `false` |
| `form({title, mode, fields \| sections:[{title,fields}], values, onSave(values,{mode}), saveLabel, size, presentation})` | D-02 / DR-02 | saved value / `false` |
| `config({…form options})` | DR-04 (drawer M, “Áp dụng”) | applied values / `false` |
| `detail({title, record \| load(), fields \| sections, media:[{src,alt,caption}], openFull:{label,run}, size, presentation})` | D-03 / DR-01 | `'open-full'` / `false` |
| `data({title, table:{schema,data,primaryKey,rowActions…}, load(), summary, embedded, emptyText, size, presentation})` | D-05 | `false` |
| `select(options)` | D-04 | the Selection Dialog API (`.promise`) |
| `unsaved({title, message})` | D-06 (page level) | `true` = discard |
| `open({kind, presentation, size, width, height, title, description, render(body,ctl), actions, isDirty, guardText, focus, cancelableWhileBusy})` | custom | action result |
| `drawer(options)` | `open` with `presentation:'drawer'` | — |
| `sizes`, `active()`, `inspect()`, `version`, `status` | — | — |

Action: `{id, label, kind:'secondary'|'primary'|'danger', icon, shortcut, close, validate(ctl), run(ctl), busyLabel, disabled, disabledReason}`.
`run` returning `false` keeps the dialog open; a value closes it with that value; a rejection shows the error banner
(`error.fields` → inline field errors in `form`) and keeps every value. Controller: `close(value)`, `setError(text,{retry})`,
`setStatus`, `setBusy`, `setBodyState('loading'|'empty'|'error'|'ready',{title,message,retry})`, `setTitle`, `setActions`, `inspect()`.

`onSave` may reject with `{message, fields:{key:error}}`.

## 4. Variants

| ID | Variant | Default size | Rules |
| --- | --- | --- | --- |
| D-01 | Confirmation | S | Dynamic title; clear message; optional summary / affected list (5 + “và n bản ghi khác”); optional required reason (Form Fields textarea); context label, never “OK”; Danger only for destructive impact; focus on Hủy when Danger, else on the primary. No dialog for minor reversible actions |
| D-02 | Form | M (L for long forms) | Form Fields only; create / edit; required + inline validation + summary banner; Ctrl/⌘ + Enter = Lưu; saving: label “Đang lưu…”, all actions disabled, no close; failure keeps values, retry with the same button; dirty guard |
| D-03 | Detail / Preview | L | Record Fields read-only (Person, Number, Date…); no Save, no inputs; optional “Xem chi tiết”; `load()` → Shared Loading / error + Thử lại; images inline, large preview = hand-off to Global Image Preview after closing (no stacking) |
| D-04 | Selection | 2XL (960 × 640) | `SEVAGO_SELECTION_DIALOG` unchanged: People / Entity, single / multiple, list / table / tree, select-all scope, disabled items, independent panels, own Hủy guard |
| D-05 | Data / Report | XL | Embedded Table read-only: no checkbox / Selection Bar / Saved View / toolbar / search / pagination; no row-action control unless configured; compact empty text; max height `min(480, viewport − 300)` so the table, not the body, scrolls; optional summary; load → loading / error + Thử lại. Legitimate export / search stays configurable through `embedded` |
| D-06 | Unsaved / System | S | Inside an open modal: **inline footer state** (status “Có thay đổi chưa lưu. Bỏ thay đổi?” + “Bỏ thay đổi” / “Tiếp tục chỉnh sửa”), body inert, Esc = continue. Page level (no modal open): `unsaved()` dialog. Shown only when `isDirty()` is true |
| DR-01 | View Drawer | M | `detail({presentation:'drawer'})` |
| DR-02 | Create / Edit Drawer | M | `form({presentation:'drawer'})` |
| DR-03 | Continuous Entry Drawer | 480px | Embedded Table 1.1 Drawer Entry: “Thêm vào bảng” / “Cập nhật dòng” / “Thêm & tiếp tục”, keep chosen fields, reset weight / quantity / identifiers, focus first editable field, Mod+Enter / Mod+Shift+Enter. Row-level only: never saves the parent document |
| DR-04 | Configuration Drawer | M | `config()`: grouped sections, Switch / Checkbox / Radio / Select, “Áp dụng” / “Hủy”. A single field-level setting stays a Popover / Dropdown |

## 5. Size tokens (proposed)

| Dialog | Width | Usage | | Drawer | Width |
| --- | ---: | --- | --- | --- | ---: |
| S | 400 | Confirmation / Warning | | S | 360 |
| M | 480 | Simple form (= current Record dialog) | | M | 480 (= Embedded Drawer Entry) |
| L | 640 | Form / Detail | | L | 640 |
| XL | 800 | Complex form / Data | | | |
| 2XL | 960 | Selection Dialog / Data table | | | |
| 3XL | 1200 | Wide data preview | | | |

- Width `min(token, 100vw − 32px)`; drawer `min(token, 100vw)`, height `100dvh`, right-docked, no page layout shift.
- Height hugs content up to `100dvh − 32px`; only the Body scrolls; header, feedback and footer never scroll away.
  `height` is only for variants that need a fixed frame (Selection Dialog keeps its own 960 × 640).
- `width` / existing explicit dimensions stay supported. Existing business dialogs are **not** resized.
- Geometry does not change on scroll, selection or busy state. Motion: Modal Portal 180ms; drawers reuse the
  Embedded Drawer keyframes; `prefers-reduced-motion` disables both.

## 6. Pattern selection

Choose by task complexity, not by field count.

| Pattern | Use for |
| --- | --- |
| Popover / Dropdown | Simple field selection, quick filter, small setting, contextual action |
| Modal Dialog | Confirmation, short form, independent focused task, multi-selection, quick preview, related data |
| Drawer | Contextual record preview, quick create / edit, continuous entry, configuration needing more room |
| Full Page / Master Record | Complex record, several large sections / tables / tabs, long or multi-stage workflow |

Do not turn Create / Edit pages into popups.

## 7. Action standard

Secondary left, primary right. Danger only for destructive actions (`.sr-danger`); normal confirmation = Primary.

| Context | Secondary | Primary |
| --- | --- | --- |
| Create / Edit | Hủy | Lưu |
| Select objects | Hủy | Xác nhận (n) |
| Add / edit table row | Hủy | Thêm vào bảng / Cập nhật dòng |
| Continuous entry | Hủy | Thêm & tiếp tục / Thêm vào bảng |
| Configuration | Hủy | Áp dụng |
| Read-only | Đóng | optional Xem chi tiết |
| Delete | Hủy | Xóa (Danger) |
| Unsaved changes | Bỏ thay đổi | Tiếp tục chỉnh sửa |

When the confirm label itself starts with “Hủy” (e.g. “Hủy chứng từ”), the secondary is “Đóng” (decision for review).
No irrelevant buttons; no success toast for operations that did not happen (Demo toasts say “Mock”).

## 8. Close & dirty state

| Situation | Esc / backdrop / × / Hủy |
| --- | --- |
| No change | Close at once |
| Changed (`isDirty()`) | Inline guard; Esc or “Tiếp tục chỉnh sửa” returns to editing with values and the previous focus; “Bỏ thay đổi” closes and resolves `false` (caller data untouched) |
| Saving (non-cancelable) | Blocked; status “Đang lưu, vui lòng chờ…” |
| Save fails | Banner + inline field errors; values kept; retry |
| Save succeeds | Closes with the saved value (or stays when `run` returns `false`) |

Selection Dialog keeps its own Hủy semantics (“Tiếp tục chọn” / Danger “Bỏ thay đổi”) for existing consumers.

## 9. Keyboard & accessibility

- Modal Portal stops keys at the modal; only Modal-scope shortcuts run (`SEVAGO_SHORTCUTS.handle`). No global listener added.
- Esc: an open Form Fields panel closes first (the panel stops the key), then the dialog / guard.
- Tab / Shift+Tab wrap inside the modal; initial focus: first field (form), Hủy (Danger confirm), primary (confirm), × (read-only).
- Focus returns to the trigger after closing. `aria-labelledby` title, `aria-label` close, `aria-busy` while saving,
  `role=alert` errors; required marks and error text, not color alone. Controls and buttons 32px.

## 10. Responsive

Verified at 1920 × 1080, 1440 × 900, 1366 × 768, 1280 × 720, 1024 × 768, 1024 × 600, 768 × 1024 and 390 × 700:
header / footer / × inside the viewport, no page horizontal overflow, body scroll, stable geometry, dropdown panels
inside the viewport. Below 480px footer buttons share the row. The global shell is not redesigned for mobile.

## 11. Demo route

`#/apps/component/dialog-drawer-demo` — tabs Confirmation · Form · Detail / Preview · Selection · Data / Report ·
Drawer · UI States · Responsive & Stress Test. Data: `SEVAGO_PERMISSION_DATA` (người dùng / nhân viên / chức danh /
phòng ban), `SEVAGO_BAG_DATA` (Bag), `SEVAGO_ATTENDANCE_CALENDAR_DATA` (Lịch công chuẩn), playground images, small
deterministic Sản phẩm / Vật tư / Chứng từ / Lịch sử fixtures. No API; nothing is saved.

## 12. Acceptance checklist

- [x] Reuses Modal Portal; no new modal / form / table engine; `SEVAGO_RECORD.dialogs`, Selection Dialog, Embedded Drawer unchanged.
- [x] Shared Header / Body / Footer, size tokens, semantic buttons, 32px controls, existing spacing (16 / 12 / 8).
- [x] All Demo actions functional; close / cancel / dirty / save / retry; shortcuts scoped; background blocked.
- [x] Header / footer reachable, internal scroll, independent Selection panels, stable geometry (8 viewports).
- [x] Regression: Master Record, Form Fields, Embedded Table, Selection Components, Keyboard Shortcuts and dialog consumers (see Adoption Matrix evidence).
- [ ] Product Design review of sizes, variants and the open decisions below.

## 13. Migration considerations (not started)

Module migration needs separate approval after the Demo is accepted. Candidates (Adoption Matrix, *Dialog & Drawer consumers*):

- Unsaved prompts on Record pages (Chấm công, Kế hoạch sản xuất) use “Hủy” + Danger “Bỏ thay đổi” → `unsaved()`.
- Read-only dialogs built with `ask({confirmLabel:'Đóng'})` show “Hủy” + “Đóng” → `detail()` / `data()`.
- Grid `showDialog` record details (Bags, Cân Bag, Từ chối IN, Trả hàng) → `detail()` (in-iframe dialog today).
- Embedded Drawer dismiss (close → ask → reopen) → inline guard, only if Product Design wants one guard pattern.

Open decisions for Product Design: size tokens; inline guard labels / styling vs Selection Dialog (“Tiếp tục chọn” +
Danger); “Đóng” as secondary when the primary starts with “Hủy”; drawer read-only grid columns (2 ≥ 440px body);
large image preview as a hand-off (one modal at a time); Embedded Table keeps an empty row-action column and link-style
primary key in read-only dialogs (engine behaviour, outside this scope).

## 14. Stacked Detail Dialog + Modal Portal wheel FIX (2026-12-28)

- **ENHANCEMENT (opt-in):** `SEVAGO_MASTER_DIALOG.open({stacked:true})` keeps the active modal open underneath (one level) and
  makes it active again on close. Used only by the Master Record History Detail Dialog over the History Drawer. Without
  `stacked` the rule is unchanged: opening a modal closes the active one. `ctl.setWidth(px)` changes the width at runtime
  (History Drawer expand 480 ↔ 640).
- `SEVAGO_MODAL_PORTAL.open({sourceCell, stack})` + `isOpen()` back the option; Esc / backdrop act on the top modal only.
- **FIX:** the scroll blocker registered on the opener document also blocked wheel / touch inside the modal when the modal was
  opened from a top-document control (e.g. a Page Header button) — the body could not be scrolled with the mouse wheel. Wheel /
  touch inside an open `.sevago-global-modal` is no longer blocked; the page behind stays locked (`overflow:hidden`).
- Spec of the consumer: [MASTER_RECORD_HISTORY.md](MASTER_RECORD_HISTORY.md). Accepted and released 2026-12-28 (Handoff 2026-W53.1, K-01 / K-02 / D-09).
