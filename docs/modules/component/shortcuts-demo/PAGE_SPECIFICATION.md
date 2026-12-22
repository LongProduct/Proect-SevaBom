# Keyboard Shortcuts Demo — Page Specification

Route `#/apps/component/shortcuts-demo`, fourth Component Sidebar item. Mock data only.
Rules and API: [Shared Keyboard Shortcuts](../../../components/SHARED_COMPONENTS.md#shared-keyboard-shortcuts--2026-12-22).

Every key on this page works. The event log shows each key with its result
(`run`, `typing`, `blocked` + reason, `repeat`, `layer`, `field`).

| Card | Content |
| --- | --- |
| Page Header | Thêm mới F2; Chỉnh sửa F4 (needs one selected row and the "Có quyền chỉnh sửa" switch) |
| Button / Shortcut | Primary Lưu F8, Secondary Hủy Esc, Icon Button Ctrl/⌘+Enter, Disabled F9, Loading Shift+F8 |
| Page Header & Bottom Action Bar | Editor with Hủy Esc / Lưu F8; validation and unsaved-change confirmation kept |
| Editable Table | Thêm dòng Ctrl/⌘+Enter, only with focus in the table |
| Modal Scope | Dialog with Xác nhận F8; page keys blocked while it is open; focus returns |
| Keyboard Focus | Current focus and active scope |
| Shortcut Conflict | Browser/OS check table, two Buttons with F9 and the audit result |
| Danh sách phím tắt | Supported mapping |
| Desktop / Tablet | Desktop, tablet with keyboard, tablet touch (badges hidden, tap works) |
