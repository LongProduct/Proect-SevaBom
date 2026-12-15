# Row Actions by status — standard, 2026-12-15

Contract: [Hide or disable by status](../components/SHARED_COMPONENTS.md#hide-or-disable-by-status--standard-2026-12-15).

- Shared table: destructive actions stay in More on pages with several actions; buttons align right.
- Demos: Master Table → Row Actions → Theo trạng thái; Master Record → Bag (Mock rules).
- Record View hides the same actions, shows the reason and re-reads permissions after a save.
- Handoff C-08 and ADV-06 synchronized, including the interactive demo.

Checks: `row-action-status-standard` 8/8, `shared-row-actions-update15` 11/11,
`master-record-update391` 23/23 (Viewer assertion changed from disabled to hidden),
`row-action-status-handoff` 2/2. `print-rejections` failed once, then passed 4/4; the
pre-change copy fails intermittently too (row height read right after a window resize).

Limits: business pages still configure only Mở chi tiết. Their status rules need BA confirmation
and backend enforcement.
