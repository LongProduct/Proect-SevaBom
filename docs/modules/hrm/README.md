# HRM · Nhân sự (module key `people`)

Status: **Draft / Pending Review** (2026-12-25, MODULE_ONLY — new module + Mock data adapter). Mock only: no API,
no real permission, no real account lock, nothing published.

Source: `SEVAGO_HRM_Module_Implementation_Prompt.md` Rev 1.0 (25/12/2026) and `SEVAGO_HRM_Shared_Demo_Seed.json` v1.0
(`SYNTHETIC_DEMO_ONLY`, copied to `src/modules/hrm-seed.json`). **The BA document `SEVAGO_HRM_Module_Ho_So_Nhan_Su.md`
was not available** (not in the repository, Downloads or the session): every US/AC/BR reference below comes from the
prompt; anything that needs the BA text is labelled *Cần BA xác nhận* and implemented as a demo rule only.

## Identity and navigation

- Replaces the launcher placeholder `people` (Sevago People · Hồ sơ nhân sự, group HRM, HRM Blue `#2970ff`, same
  launcher icon). Display name **Nhân sự**. Catalog order and launcher count unchanged.
- Sidebar (Shared Sidebar; icons from the registry: `users`, `file`, `user_minus`):

| Route | Page | Tabs |
| --- | --- | --- |
| `#/apps/people/hr-profiles` (default) | Danh sách nhân sự | Danh sách nhân sự · Nhân viên đã xóa (Root/Admin only) |
| `#/apps/people/hr-contracts` | Quản lý hợp đồng | Hợp đồng (insights as secondary tabs) · Chưa có HĐ · Phụ lục · Quyết định lương |
| `#/apps/people/hr-offboarding` | Quản trị nghỉ việc | — |

Create / Edit / Detail open in-page (Master Record) and Back returns to the same list instance (filter, sort, page and
scroll kept). Cross-page links keep context (profile ↔ contract ↔ offboarding).

## Source files

| File | Role |
| --- | --- |
| `src/modules/hrm-data.js` | `SEVAGO_HRM_DATA`: canonical profile store + adapter, seed import, rules, permission gate, export, integrity |
| `src/modules/hrm-page.js` | `SEVAGO_HRM_PAGES`: the three pages (Data Page + ADT, Master Record, Embedded Table, Master Dialog & Drawer) |
| `src/modules/hrm.js` | Module definition, sidebar, routing, cross-page intents (`SEVAGO_HRM_MODULE`) |
| `src/modules/hrm.css` | Host layout only (same pattern as Phân quyền); no shared CSS override |
| `src/modules/hrm-seed.json` | Seed v1.0, embedded at build time as `window.SEVAGO_HRM_SEED` |
| `tests/hrm-module.cjs` | HRM-01…HRM-16 |

Shared files touched: `build.py` (load order) and `src/shared-icon-registry.json` (3 sidebar mappings + aliases
`users`, `user_minus` for existing icons). No shared component, engine, Master Layout, Header or other module changed.

## Data ownership (one source of truth, nothing copied)

| Fact | Owner | How HRM reads it |
| --- | --- | --- |
| MSNV, họ tên, chức danh, phòng ban, trạng thái tài khoản, bộ quyền | `SEVAGO_PERMISSION_DATA` (200 users NV001–NV200) | identity list; account status read-only; name of an existing account read-only in HRM |
| NV001–NV012 org, quản lý trực tiếp, ngày vào làm, ca chính | `SEVAGO_ATTENDANCE_OPS` | read live, never overwritten |
| Ca hiện tại, ca tạm, điều chuyển, gán quản lý thủ công (NV009 → NV005), OT | Chấm công | `effectiveShift`, `transfers`, `managed`; writes only through `saveTransfer` |
| Hồ sơ bổ sung, hợp đồng, phụ lục, QĐ lương, người thân, nghỉ việc, audit, hồ sơ đã xóa | `SEVAGO_HRM_DATA` (session Mock) | — |

Selectors for People Picker / Person Cell: `SEVAGO_HRM_DATA.employees()` and `person(code)` return the same MSNV + name
as Phân quyền and Chấm công (tested for all 200). Other modules are **not** migrated to these selectors.

## Seed import (one time, idempotent) — actual results 2026-12-25

`hydrate()` runs once per session (re-calls return the same report, keys: `employee_code`, `contract_key`, …).

| Item | Seed | In store |
| --- | --- | --- |
| Identities (from Phân quyền) | 200 reference codes | 200 profiles, 0 missing, 0 extra |
| NV001–NV012 preserved | 12 | 12 (no seed scenario applied) |
| Profile scenarios NV013–NV200 | 188 | 188 applied (only missing fields) |
| Contracts / salary decisions / appendices | 194 / 194 / 4 | 194 / 194 / 4 |
| Dependents / audit / operations / offboarding | 8 / 12 / 6 / 8 | 8 / 12 / 6 / 8 |
| Deleted scenarios | 6 | 6 tombstones NV201–NV206 (next codes from the generator; reserved) |
| `legal_entity_ref` alias resolution | — | 0 Missing Mapping |

Reported, not changed:

- **27** codes where `hrStatus` in Phân quyền (synthetic rule) differs from the seed employment status/type; HRM uses
  the seed (HR owns employment status). **12** codes where account status differs; the account owner (Phân quyền) wins.
- NV001–NV012 have no contracts in the seed → they appear in *Chưa có HĐ* (16 in total with NV051–NV054).
- Legal entity of NV013–NV200 is not in any source: supplemented from the Chấm công unit of the same department,
  otherwise `PN-HCM` (`legal_source` = “Mock bổ sung … Cần BA xác nhận”). Only the 2 existing entities are used.
- Direct manager of NV013–NV200: supplemented with the holder of “Trưởng phòng <department>” (labelled Mock).
- Birth date / internal extension / gender of NV013–NV200 are synthetic placeholders (gender: middle name “Thị” → Nữ; fixed 2026-12-25, 182 Nam / 18 Nữ) (policy
  `empty_or_synthetic_only`); CCCD, bank, personal phone and address stay empty. E-mails use `.invalid`.
- NV013–NV200 are not in Chấm công: the shift column shows “Chưa có trong Chấm công” (Missing mapping) and the
  transfer shortcut is disabled — no shift data is invented.

## Screen mapping

| ID (prompt) | Screen | Implementation | Components | Status |
| --- | --- | --- | --- | --- |
| HR-01 | Danh sách nhân sự | `hr-profiles` › list | List Overview Panel (Draft), ADT, Person Cell, quick filter Trạng thái, advanced filter on typed columns | Done |
| HR-02 | Nhân viên đã xóa | tab, Root/Admin only | ADT, MD confirm | Done (purge disabled — Cần BA) |
| HR-03/04 | Tạo / Sửa hồ sơ | Master Record, one schema | MR, FF, ET lines, MD drawer | Done |
| HR-05 | Chi tiết hồ sơ | Master Record, 6 tabs | MR, ET | Done |
| HR-06 | Lịch sử hồ sơ (audit) | tab Lịch sử hồ sơ | ET (one row per changed field) | Done (expandable rows wait for HX acceptance) |
| HR-07 | Lịch làm việc & Ca + điều chuyển (US-09) | tab Ca làm việc & Vận hành, drawer | MR, ET, MD drawer → Chấm công engine | Done for NV001–NV012 |
| HR-08 | Lịch sử vận hành | same tab, comparison dialog | ET, MD detail | Done (seed has no before/after values) |
| HR-09 | Chuyển chính thức | MD form | MD | Done (leave quota Cần BA) |
| HR-10 | Xuất Excel (US-3) | MD form → real XLSX | MD, FF, `SEVAGO_BAG_EXPORT` | Done |
| CT-01 | Danh sách HĐ + insights | `hr-contracts` › Hợp đồng | ADT, secondary tabs with computed counts, quick filter 7/10/15/30 ngày | Done |
| CT-02 | Chi tiết HĐ | MD detail (+ actions) | MD | Done |
| CT-03 | Tạo HĐ (UC-HĐ-03) | MD form 3 steps, atomic HĐ + QĐ | MD, FF | Done (PDF template missing → labelled preview) |
| CT-04 | Phụ lục (UC-HĐ-04) | MD form + tab Phụ lục | MD, ADT | Done |
| CT-05 | Chấm dứt / đổi HĐ chính / hủy / xác nhận ký | row actions + MD | MD | Done |
| CT-06 | In hàng loạt | selection action | ADT selection, MD data | Preview only (no print template) |
| SA-01/02 | Quyết định lương | tab + profile tab | ADT, ET, MD | Done (Mock amounts) |
| OF-01 | Danh sách nghỉ việc | `hr-offboarding` | ADT | Done |
| OF-02/03 | Khai báo / Chi tiết / Sửa | Master Record | MR, FF, ET timeline | Done |
| OF-04 | Export | ADT export of the filtered list | ADT | Done |
| OF-05 | Báo cáo tỷ lệ nghỉ | — | — | Not built (GĐ 2, no business definition) |

Page details: [profiles](profiles/PAGE_SPECIFICATION.md) · [contracts](contracts/PAGE_SPECIFICATION.md) ·
[offboarding](offboarding/PAGE_SPECIFICATION.md).

## Demo roles (Demo Controls, session only) — matrix is a demo default, Cần BA xác nhận (§6 BA)

| Role | Scope | Profiles | PII / personal | Health | Contracts | Salary | Write | Export | Deleted tab |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Admin (DEMO, default) | all | ✓ | ✓ | ✓ | ✓ | ✓ | all | ✓ | ✓ |
| C&B | all | ✓ | ✓ | — | ✓ | ✓ | profile, contract, salary, offboarding | ✓ | — |
| HR | all | ✓ | ✓ | — | view | — | profile, offboarding | — | — |
| Quản lý trực tiếp (NV005) | NV005 + reports (incl. manual NV009) | ✓ | personal only | — | — | — | — | — | — |
| Bản thân (NV006) | own record | ✓ | ✓ | — | own, view | — (default deny) | — | — | — |
| Nhân viên khác (NV007) | directory | basic fields; own record full | own only | — | — | — | — | — | — |
| COMP – Pháp nhân HCM | PN-HCM | ✓ | ✓ | — | PN-HCM only | PN-HCM only | contract, salary | ✓ | — |

The gate is in the service (`list`, `get`, `contracts`, `decisions`, `exportData`, every write): hidden fields are
removed from the returned object, not only from the UI; out-of-scope direct access throws 403 and the page shows the
shared 403 state. Demo Controls also set the demo clock (default 2026-12-25), test state (empty, loading, API error,
403, slow), next-save failure (incl. HĐ–QĐ rollback) and a 5,000-record stress list.

## Rules implemented (as stated in the prompt)

- MSNV text with leading zeros, unique incl. tombstones; company e-mail and CCCD unique; phone / CCCD / MST / BHXH /
  account formats; dates ordered; address and 3P cascades; seniority read-only; one audit event per save (secret values
  masked, events frozen).
- Soft delete only for a profile created in HR without an account and without contracts (demo rule); restore ≤ 30 days
  with MSNV / e-mail collision check; permanent delete disabled.
- US-23: several ACTIVE contracts in different legal entities; no overlap ACTIVE/SCHEDULED for the same employee +
  entity (uses `actual_end_date` first); one ACTIVE primary; one BHXH flag and one tax-relief flag per period; primary
  change needs scope on both entities, confirm + audit; terminating a secondary contract never locks the account; a
  primary with other active contracts needs a successor; the last active contract goes to Quản trị nghỉ việc.
- Contract + salary decision created atomically (Chờ ký) with rollback; “Xác nhận đã ký (Demo)” → ACTIVE / SCHEDULED;
  new decision closes the previous one the day before; negative salary blocked; decision overlap blocked.
- Offboarding: resign date and account-lock date are separate milestones derived from the demo clock; multi-entity
  check before saving; edit / delete of a data-entry mistake within 7 days; cancellation (withdrawal) keeps history;
  rehire opens a new profile (new MSNV, no account restored). Nothing in Chấm công or Phân quyền is changed.

## Cần BA xác nhận (not decided here)

Required set of US-1 BR-04 vs UC-02 (only structural fields are required now: MSNV, Họ tên, Ngày vào làm, Pháp nhân,
Phòng ban, Chức danh, Tình trạng) · permission matrix for contract / salary / health / PII / legal entity · past/future
effective dates and appendix lifecycle · multi-contract vs account lock · probation conversion conditions and leave
quota · export MM/YYYY semantics (implemented: employment overlaps the period) · retention / permanent delete ·
complete OFF-UCs and offboarding type catalog · status enums (labels are UI mapping of the seed aliases) · Base/Winform
data · BHXH / Thuế / Công đoàn / Lương impacts (contract-level text only).

## Shared component gaps found (reported, not worked around in shared code)

- Master Record has no `phone` field type and does not apply `pattern`: phone / CCCD / MST / BHXH / account formats are
  validated in the service (`validateProfile`) and shown inline through the record `validate` hook.
- Master Table toolbar supports one quick filter (`#status`) per table: other filters use the advanced filter.
- Hierarchy & Expandable Table is still Pending Review: audit history uses one Embedded Table row per field change.
