#!/usr/bin/env python3
"""Weekly Component Release 2026-W53.1 (2026-12-28): Master Record Detail Layout, People Components, Master Record History.

* Replaces the embedded application with the current Component Handoff build (build/component-handoff-app.html, Module
  Component only) and re-attaches the handoff-only hosts, exactly like sync_component_scope.py.
* Adds N-01 Master Record Detail Layout, N-02 People Components, N-03 Master Record History (catalog components.txt) with
  full guideline sections, and W53.1 sections on existing IDs (K-01, K-02, D-09, G-02, F-01). Every existing ID, anchor,
  section and measurement is kept.
* Adds the section type "rlive": buttons that put the real Master Record Demo › Detail Layout into a view / demo state.
  python3 build.py
  python3 sync_w53_1_release.py FILE
  node measure-w53-1.cjs FILE /tmp/w53-1.json
  python3 sync_w53_1_release.py FILE --measurements /tmp/w53-1.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
from sync_w52_release import item,table,version,status,remove_block
from sync_component_scope import component_app
VERSION='2026-W53.1';DATE='28/12/2026'
NEW=['N-01','N-02','N-03']
UPDATE='2026-12-28 — Weekly Release 2026-W53.1: Master Record Detail Layout (N-01, 7 pattern), People Components (N-02), Master Record History (N-03: Trigger, Drawer, Activity Timeline, Field Change Diff, Table Change Log, Detail Dialog); Master Dialog stacked + setWidth (K-01, K-02); Modal Portal stack + FIX cuộn chuột trong modal (D-09); Record Title = Page Title 16/24 (G-02); Form Fields tooltip (F-01)'

def rlive(title,intro,buttons):return dict(title=title,intro=intro,rlive=buttons)
LIVE_INTRO='Chạy trên Master Record Demo thật (Component → Master Record Demo → Detail Layout) trong khung phía trên.'

def n01():
 return [
 rlive('Demo tương tác trực tiếp',LIVE_INTRO,[['standard','01 Standard'],['profile','02 Profile'],['transaction','03 Transaction'],['operational','04 Operational'],['approval','05 Approval'],['comparison','06 Comparison'],['split','07 Split View'],['info-grid','Information Grid'],['workflow','Approval Workflow'],['states','UI States & Responsive'],['guide overview','Hướng dẫn & Handoff 11.1–11.9']]),
 table('Component Overview',['Mục','Nội dung'],[
  ['Global','SEVAGO_RECORD_LAYOUT (1.0) · create(element, config) · split(element, {items, detail(id)})'],
  ['Nguyên tắc','One Master Record — Multiple Layout Patterns — Independent Business Configuration'],
  ['Module khai báo','pattern, mode, header, highlights, tabs, sections, context, footer, history, onAction'],
  ['Engine không chứa','Nghiệp vụ, API, database, quy tắc duyệt'],
  ['API','update(next) · setState(state, text) · setTab(key) · toggleContext(force) · setMode(mode) · getDraft() · snapshot() · openHistory() · suspend() · resume() · destroy(); register(type, render)'],
  ['Tái sử dụng','Page Header + Page Actions, Master Tabs, Shared Value Renderer, Status Badge, Shared Person, Form Fields, Embedded Table, Common Selection Dialog, Master Dialog, Image Preview, Toast, Loading, Sticky Footer, Numeric Standard'],
  ['Nguồn','src/shared-record-layout.js, src/shared-record-layout.css; tài liệu docs/components/MASTER_RECORD_LAYOUT.md'],
  ['Trạng thái','Đã nghiệm thu UI 2026-12-28; chưa migrate module (áp dụng từng trang sau)']]),
 table('Component Anatomy',['Vùng','Bắt buộc','Nội dung','Quy tắc'],[
  ['A Record Header','Có','Back, Mã (click = sao chép), Tên (H1), Status Badges có caption, Business Actions, More','Page Header dùng chung; action phân bổ theo priority; không lặp tiêu đề / action trong Content'],
  ['B Highlights','Không','Avatar hoặc ảnh (mở Image Preview), phụ đề, 3–6 facts, metrics (giá trị, đơn vị, tone, progress)','Không lặp field của Header ngoài mã + tên'],
  ['C Navigation','Không','tabs (đếm), secondaryTabs, sectionNav (true / auto khi ≥ 6 section)','Không tạo tab cho nội dung ngắn'],
  ['D Content','Có','Section theo thứ tự khai báo; collapsible, span full, actions, description, count','Khoảng cách section 12px'],
  ['E Context Panel','Không','people, workflow, timeline, info, related…','Bật / tắt, thu gọn 40px, cuộn riêng; overlay khi container ≤ 1023px'],
  ['F Action Footer','Create / Edit','Hủy, Lưu, hành động đặc biệt','Sticky Footer dùng chung; không có ở Read-only'],
  ['Record List Panel','Split View','Tìm kiếm (Form Fields), danh sách có trạng thái, ↑ ↓ Home End','Thu gọn 40px; Full view ẩn danh sách, giữ lựa chọn']],
  'Section types: info, text, rich, media, table, summary, comparison, related, attachments, timeline, approval-history, discussion, audit, people, person-list, participants, workflow, metrics, custom.'),
 table('Variant Selection Guide',['Pattern','Dùng khi','Không dùng khi','Module'],[
  ['01 Standard','Master data ít field, 1–2 bảng con (Worker Team, Workcenter, Kho)','Hồ sơ định danh, workflow','Danh mục sản xuất, Kho, Hệ thống'],
  ['02 Profile','Đối tượng có định danh và nhiều nhóm (Nhân viên, NCC, Khách hàng, Thiết bị)','Bản ghi ngắn, chứng từ','HRM, CRM, Mua hàng · NCC'],
  ['03 Transaction','Chứng từ có dòng + tổng (Đề nghị mua hàng, Phiếu nhập / xuất)','Không có dòng hàng','Mua hàng, Kho, Bán hàng'],
  ['04 Operational','Đối tượng đang chạy sản xuất (Bag, MO)','Master data tĩnh','Thực thi sản xuất, Kế hoạch, QC'],
  ['05 Approval','Bản ghi trong workflow phê duyệt','Không có workflow','Đề xuất, Mua hàng, Nghỉ phép, Tài chính'],
  ['06 Comparison','Thay đổi trước / sau (Điều chuyển, Điều chỉnh lương, BOM)','Không có trước / sau','HRM, BOM, Giá'],
  ['07 Split Record View','Xử lý tuần tự nhiều bản ghi','Container < 1024px','Đề xuất, Thực thi, CSKH']],
  'Cây quyết định: có workflow → 05 (xử lý hàng loạt → 07) · trước / sau → 06 · đang chạy sản xuất → 04 · dòng + tổng → 03 · định danh nhiều nhóm → 02 · còn lại → 01.'),
 table('Layout & Styling',['Thuộc tính','Giá trị'],[
  ['Record Header','Page Header của Master Layout, hug (48px mặc định)'],
  ['Record Title','16px / 24px · #303434; font family và weight theo Page Title'],
  ['Content padding','16px'],['Section gap / padding','12px / 16px; card radius 8px, viền 1px'],['Section title','16px / 24px · 600'],['Body','14px / 20px'],
  ['Information row','Tối thiểu 32px (Vertical Stacked 52px); cột nhãn minmax(96px, 38%)'],
  ['Information Grid','auto: 3 cột khi container ≥ 1200px, 2 khi ≥ 720px, còn lại 1; columns 1 / 2 / 3 (3 → 2 khi < 960px)'],
  ['Embedded Table','Hàng 36px (Master Table)'],
  ['Context Panel','320px; 280px khi container ≤ 1359px; overlay ≤ 1023px; rail 40px'],
  ['Record List (Split)','300px; 260px ≤ 1199px; rail 40px'],
  ['Màu trạng thái','Tone tag hiện có (green, amber, red, blue, neutral); luôn icon + chữ; không thêm token'],
  ['Đo Computed Style','Bảng UI Specification bên dưới (viewport 1440 × 900px)']]),
 table('Configuration',['Option','Ý nghĩa'],[
  ['pattern','standard · profile · transaction · operational · approval · comparison (Split: SEVAGO_RECORD_LAYOUT.split)'],
  ['mode','view · edit · create'],
  ['header','{code, title, statuses:[{caption, label, tone}], actions:[{id, label, icon, primary, priority, run}], back}'],
  ['highlights','{media:{person|src}, subtitle, facts, metrics}'],
  ['tabs / secondaryTabs / sectionNav','Điều hướng theo cấu hình'],
  ['sections','[{id, tab, type, title, fields | rows | items, collapsible, span, actions}]'],
  ['Information field','{key, label, type, value, span, copy, editable, required, edit, options, visible, locked}; type = mọi type của Record Fields + status, reference, persons'],
  ['context','{enabled, collapsed, title, sections}'],
  ['footer','{actions} — chỉ Create / Edit'],
  ['history','Master Record History (N-03), opt-in'],
  ['onAction(id, payload)','Module xử lý action; engine không tự quyết định nghiệp vụ']],
  'Ví dụ cấu hình đầy đủ cho Nhân sự, Bag, Mua hàng, Đề xuất, Worker Team, Điều chuyển nhân sự: Hướng dẫn & Handoff 11.5 trong demo.'),
 table('Interaction Behavior',['Thao tác','Kết quả'],[
  ['Click mã bản ghi','Sao chép, Toast xác nhận'],['Link tham chiếu','onAction("open-reference")'],
  ['Tabs','Click hoặc ← → Home End'],['Record List (Split)','↑ ↓ Home End, giữ lựa chọn khi đổi Full / Split'],
  ['Context Panel','Nút “Thông tin” bật / tắt; thu gọn rail 40px; Escape đóng overlay và trả focus'],
  ['Long Text','Giới hạn dòng + “Xem thêm”'],['Timeline / danh sách dài','Giới hạn + “Xem đầy đủ” (Master Dialog)'],
  ['Từ chối / Yêu cầu bổ sung','Master Dialog confirm, lý do bắt buộc; lý do hiện ở Notice và Lịch sử phê duyệt'],
  ['Tệp đính kèm','Xem (Image Preview) / Tải']]),
 table('Do & Don’t',['Do','Don’t'],[
  ['Header chứa mã, tên, trạng thái, action','Lặp lại thông tin Header trong Content'],
  ['Context Panel khi cần thông tin phụ','Context Panel cho mọi bản ghi'],
  ['Bảng công đoạn ngay dưới Highlights','Để panel dài đẩy bảng xuống'],
  ['Embedded Table gọn trong section','Mang toolbar đầy đủ của Master Table vào chi tiết'],
  ['Section cho nội dung ngắn','Tạo tab cho nội dung ngắn'],
  ['Ẩn Phê duyệt khi không có quyền','Hiện nút rồi báo lỗi khi bấm'],
  ['Danh sách người duyệt giới hạn + Xem tất cả','Danh sách người duyệt dài vô hạn'],
  ['Read-only hiển thị chữ','Input disabled trên Detail Page']]),
 table('UI States & Responsive',['Trạng thái / viewport','Hành vi'],[
  ['ready · loading · error (Thử lại) · empty · not-found · permission','setState(state, text); Loading dùng Shared Loading'],
  ['Locked','Notice có lý do, khóa các action thay đổi dữ liệu'],
  ['Edit / Create','Form Fields + Sticky Footer'],
  ['Stress','Tên dài, mô tả rất dài, nhiều section, nhiều tab, nhiều bảng, nhiều người duyệt, có / không Context Panel'],
  ['1920 · 1440 · 1366 · 1024','Không tràn ngang; Context Panel overlay khi hẹp; Split thu Record List']]),
 table('Acceptance Checklist',['Vai trò','Kiểm tra'],[
  ['Product Design','Pattern đúng mục đích; Header không lặp; typography Page Title; spacing 12 / 16'],
  ['Frontend','Chỉ dùng SEVAGO_RECORD_LAYOUT + shared components; không CSS riêng trang; snapshot().engine = shared-record-layout-v1'],
  ['BA','Action theo quyền + trạng thái do module cung cấp; Business Status tách Approval Status'],
  ['QC','tests/master-record-layout.cjs (28 ca, gồm 4 viewport)']]),
 status([['SEVAGO_RECORD_LAYOUT','NEW','1.0 · nghiệm thu UI 2026-12-28'],['Master Record Demo › Detail Layout','EXISTING','13 view + Hướng dẫn & Handoff'],['Module nghiệp vụ','PENDING','Chưa migrate; áp dụng từng trang (HRM hồ sơ, Bag, Mua hàng, Đề xuất…)']]),
 version([['1.0-draft','28/12/2026','7 pattern, Information Grid, People, Approval Workflow, UI States, Handoff guide; FIX Record Title = Page Title 16/24 #303434; FIX điều hướng Hướng dẫn & Handoff cuộn riêng vùng nội dung'],[VERSION,DATE,'Nghiệm thu UI, phát hành Handoff']])]

def n02():
 return [
 rlive('Demo tương tác trực tiếp',LIVE_INTRO,[['people','People Components'],['approval','Participants trong 05 Approval'],['workflow','Approval Workflow']]),
 table('API',['Component','API','Ghi chú'],[
  ['Avatar','avatar(person, {size})','Ảnh → chữ viết tắt → icon; hydrate(root) xử lý ảnh lỗi'],
  ['Person List','personList(el, {items, variant: basic | subtitle | status | action, size, maxVisible, action, onAction})','“Xem tất cả n người” → Master Dialog, tìm kiếm khi > 8'],
  ['Avatar Group','avatarGroup(el, {people, layout: stacked | inline | grid, size, maxVisible, maxRows, readOnly, disabled, add, onChange})','+N theo độ rộng (ResizeObserver) hoặc maxVisible; tooltip + danh sách đầy đủ; Thêm → People Picker'],
  ['Followers Panel','followers(el, {people, source, readOnly, layout, size, onChange})','Avatar Group + People Picker'],
  ['Approval Participant List','participants(el, {items:[{…person, approval, meta, note}], maxVisible:5})','waiting, current, approved, rejected, returned, skipped, overdue; icon + chữ']]),
 table('Kích thước',['Phần','Giá trị'],[['Avatar','24 / 28 / 32 / 40px (size)'],['Person List row','48px (basic 40px), tối đa 56px khi có ghi chú'],['Avatar Group stacked','Chồng −8px, +N cùng kích thước avatar'],['Tooltip','Shared Tooltip (.ff-tip), cùng độ trễ với Form Fields']]),
 table('Shared additions (ENHANCEMENT, additive)',['API','Mục đích'],[['SEVAGO_PERSON.avatarURL(person)','Dùng chung URL ảnh với Person Cell'],['SEVAGO_FORM_FIELDS.tooltip({host, text, signal, at})','Shared Tooltip cho host bất kỳ (Avatar Group)']]),
 status([['SEVAGO_PEOPLE','NEW','1.0 · nghiệm thu UI 2026-12-28'],['N-01 Record Layout','EXISTING','people, person-list, participants sections'],['Module nghiệp vụ','PENDING','Chưa migrate']]),
 version([['1.0-draft','28/12/2026','Avatar, Person List, Avatar Group, Followers, Participants'],[VERSION,DATE,'Nghiệm thu UI, phát hành Handoff']])]

def n03():
 return [
 rlive('Demo tương tác trực tiếp',LIVE_INTRO,[['history open historyDemo=hr','Demo 01 · Nhân sự'],['history open historyDemo=purchase','Demo 02 · Mua hàng (bảng)'],['history open historyDemo=bag','Demo 03 · Bag (hệ thống, Numeric)'],['history open historyDemo=proposal','Demo 04 · Đề xuất (phê duyệt)'],['history open historyDemo=states historyCount=120','05 · 120 sự kiện'],['history open historyDemo=states historyCount=0','05 · Empty'],['history open historyDemo=states historyState=loading','05 · Loading'],['history open historyDemo=states historyState=error','05 · Error / Retry'],['history open historyDemo=states historyState=permission','05 · 403'],['history open historyDemo=states historyVisibility=restricted','05 · Bị hạn chế'],['history open historyDemo=hr historySize=L','Drawer 640px'],['history detail historyDemo=purchase','History Detail Dialog'],['guide h-overview','Hướng dẫn H.1–H.16']]),
 table('Component Overview',['Component','API','Tái sử dụng'],[
  ['MasterRecordHistory','SEVAGO_RECORD_LAYOUT config history (Trigger + Drawer; đóng khi đổi bản ghi / suspend / destroy)','Record Layout (N-01), Page Actions'],
  ['RecordHistoryTrigger','trigger({placement: header | overflow, onOpen}) → {element, action}','Shared Button, icon history'],
  ['RecordHistoryDrawer','open(config) → {element, close, reload, snapshot}','Master Drawer 480 / 640 (K-02), Standard Tabs, Form Fields (search, select, daterange), Loading'],
  ['ActivityTimeline','timeline(host, {events, now, onDetail})','People avatar (N-02)'],
  ['HistoryEventItem','eventItem(event, cfg)','—'],
  ['FieldChangeDiff','diff(changes, {layout: auto | inline | table, full})','Shared Value Renderer, Numeric Standard'],
  ['TableChangeLog','tableLog(rows, {limit:3, full})','— (không có Table Engine mới)'],
  ['HistoryDetailDialog','detail(event, cfg)','Master Dialog L 640 / 2XL 960, stacked (K-01)'],
  ['Helpers','normalize, match, searchText, memoryProvider, dayLabel, ACTIONS, CATEGORIES, OPS','—']],
  'Nguồn: src/shared-record-history.js / .css (SEVAGO_RECORD_HISTORY); tài liệu docs/components/MASTER_RECORD_HISTORY.md.'),
 table('Layout, Typography & Tokens',['Phần','Giá trị'],[
  ['Trigger','32 × 32, icon 16; tooltip + aria-label “Lịch sử thay đổi”; không hiện số'],
  ['Drawer','480px (Master Drawer M), mở rộng 640px (L); viewport < 480px: 100vw; overlay, không đổi Record Detail'],
  ['Drawer Header','Master Drawer: padding 16 + nút 32px = 64px (+1px viền)'],
  ['Padding / section gap / item gap','16 / 12 / 16px; vùng cố định phía trên 12 / 16'],
  ['Avatar / icon hệ thống / badge','32 / 32 / 14px'],['Tabs','Standard Tab 44px, padding ngang 12px'],
  ['Tiêu đề Drawer','16px / 24px · 600 · #303434'],['Body / người thực hiện','14px / 20px (người thực hiện 600)'],
  ['Metadata, nhãn ngày','12px / 18px · #5F6666; nhãn ngày dính khi cuộn'],
  ['Lý do / ghi chú','13px / 20px, tối đa 2 dòng, nền #F8F9F9, viền trái #D0D5D5'],
  ['Giá trị trước','#FEF3F2 · #912018 · gạch ngang · nhãn ẩn “Trước thay đổi”; Trống / bị hạn chế: trung tính, không gạch'],
  ['Giá trị sau','#ECFDF3 · #05603A · nhãn ẩn “Sau thay đổi”'],
  ['Tone hành động','green #12B76A / #027A48 · blue #2E90FA / #175CD3 · amber #F79009 / #93370D · red #F04438 / #B42318 · neutral #737676 / #5F6666 (màu tag hiện có, không token mới)'],
  ['Đo Computed Style','Bảng UI Specification bên dưới (viewport 1440 × 900px, Demo 01 Nhân sự)']]),
 table('Categories & Actions',['Category','Tab','Actions'],[
  ['all','Tất cả','Chỉ gồm các category được phép'],
  ['changes','Thay đổi','update · rows · attachment · assign'],
  ['activity','Hoạt động','create · request · forward · cancel · system'],
  ['approval','Phê duyệt (chỉ khi approval:true)','approval-submit · approve · reject · request-changes · return · recall · reassign']]),
 table('Display Rules',['Quy tắc','Chi tiết'],[
  ['Thứ tự','Mới nhất trước; nhóm Hôm nay / Hôm qua / dd/MM/yyyy; đường nối các marker'],
  ['Sự kiện','Một lần lưu = một sự kiện; field before = after bị bỏ; Trống (null, "", []) khác 0'],
  ['Một field ngắn','Diff inline Trước → Sau'],['Field dài (longtext / > 80 ký tự)','“Đã thay đổi X (nội dung dài)”'],
  ['Nhiều field','“Đã thay đổi N trường thông tin” + 3 tên đầu (+N)'],
  ['Dòng bảng','≤ 3 dòng: mỗi dòng một hàng (op · key — nhãn · thay đổi); nhiều hơn: “Thêm mới: N dòng · Cập nhật: N dòng · Xóa: N dòng”'],
  ['Xem chi tiết','≥ 2 field, nội dung dài, có dòng bảng, > 2 tệp hoặc lý do > 140 ký tự'],
  ['Detail Dialog','640px; 960px khi có dòng bảng hoặc > 6 field; chỉ đọc, không khôi phục / sửa / xóa'],
  ['Giá trị','Shared Value Renderer theo type + numberFormat; không đổi đơn vị, không làm tròn (TL IN 7.5000 → 7.5250)'],
  ['Kiểu dữ liệu','text, longtext, number / integer / decimal, currency, goldweight / weight, date, datetime, select, multiselect, status, person, reference, image, attachment, boolean']]),
 table('Interaction & Keyboard',['Thao tác','Kết quả'],[
  ['Click Trigger','Mở Drawer, focus vào Tìm kiếm'],['Esc / Đóng / backdrop','Đóng Drawer, trả focus về Trigger'],
  ['Mở rộng','480 ↔ 640px'],['Tabs','Click hoặc ← → Home End'],
  ['Tìm kiếm','Người thực hiện, tên field, giá trị, tiêu đề, lý do, mã / nhãn dòng, tên tệp; không dấu; debounce 200ms; không khớp giá trị bị hạn chế'],
  ['Bộ lọc','Người thực hiện, Loại hoạt động, Nguồn (Người dùng / Hệ thống), Khoảng thời gian; Xóa bộ lọc; chỉ ảnh hưởng Drawer'],
  ['Xem chi tiết','Detail Dialog chồng lên Drawer; Esc / Đóng trả focus về đúng nút; Drawer vẫn mở'],
  ['Tải thêm','Trang tiếp theo (20)'],['Đổi bản ghi','Đóng Drawer; bỏ phản hồi muộn của request cũ hoặc recordId khác']]),
 table('Configuration',['Option','Mặc định','Ý nghĩa'],[
  ['enabled','—','false hoặc không có history → không có Trigger'],
  ['recordId','record.id → header.code','Khóa cho provider; recordCode, recordName theo Header'],
  ['provider(params)','bắt buộc','{recordId, category, categories, query, filters, cursor, limit, signal} → Promise<{recordId, items, total, nextCursor, counts, facets}>'],
  ['categories / approval','all, changes, activity (+ approval)','Tabs; một category → không có thanh tab'],
  ['placement','header','header: icon 32 × 32 (leading Page Action); overflow: Page Action có nhãn, vào More khi header chật'],
  ['fieldDiff · tableLog · search','true','Ẩn diff inline / dòng bảng / tìm kiếm & bộ lọc'],
  ['size · expandable','M · true','480 hoặc 640; nút mở rộng'],
  ['canView','true','boolean hoặc (ctx) → boolean; false ẩn Trigger'],
  ['fields · fieldAccess(change) · restrictedNotice','—','Allowlist; visible | restricted | hidden; nội dung thông báo'],
  ['pageSize · title','20 · Lịch sử','']]),
 table('Data / API Contract (đề xuất)',['Phần','Định dạng'],[
  ['Endpoint','GET /api/{module}/{entity}/{recordId}/history?category&q&actor&action&source&from&to&cursor&limit'],
  ['Response','{recordId, items:[HistoryEvent], total, nextCursor | null, counts:{all, changes, activity, approval}, facets:{actors, actions}}'],
  ['HistoryEvent','{id, recordId, at, source: user | system, actor:{employeeId, fullName, avatarUrl} | null, action, category?, title?, summary?, reason?, note?, changes:[…], rows:[…], attachments:[…]}'],
  ['Change','{key, label, type, before, after, numberFormat?, options?, restricted?}'],
  ['Row','{table, op: added | updated | removed, key, label, changes:[…]}']]),
 table('Permission & Visibility',['Trường hợp','Hiển thị'],[
  ['canView:false','Không có Trigger'],['HTTP 403','“Không có quyền xem lịch sử”'],
  ['restricted:true (API không trả giá trị)','“Bị hạn chế” + khóa'],['Field bị ẩn (API không trả)','“N thay đổi bị ẩn theo quyền xem”'],
  ['fieldAccess','Lớp UI bổ sung; kiểm soát quyền thuộc backend / API']]),
 table('Decision Guide · History vs Business History',['Module','Master Record History','Approval History','Business History / khác'],[
  ['Nhân sự','Sửa thông tin cá nhân / công việc','—','Quá trình công tác, hợp đồng, điều chuyển'],
  ['Bag','Thông tin Bag, ưu tiên, sự kiện hệ thống','—','IN / ON / OFF / OUT, chuyển Bag'],
  ['Mua hàng','Số lượng, ngày cần, dòng vật tư, tệp','Sự kiện phê duyệt (tab Phê duyệt)','Giao hàng'],
  ['Đề xuất','Nội dung, giá trị, tệp','Ý kiến người duyệt (tab Lịch sử phê duyệt của bản ghi)','Discussion']],
  'Drawer: tra cứu ai đổi gì. Detail Dialog: sự kiện phức tạp. Activity Timeline: sự kiện theo thời gian (giới hạn trong Context Panel). Tab Business History: khi lịch sử là dữ liệu nghiệp vụ xem thường xuyên. Không dùng History cho danh mục tĩnh, nháp không cần audit, audit log chỉ của hệ thống.'),
 table('Do & Don’t',['Do','Don’t'],[
  ['Nút History 32 × 32 trong Record Header','Thêm hàng header riêng hoặc hiện số sự kiện trên nút'],
  ['Drawer bên phải, Record Detail giữ nguyên','Tab lịch sử chiếm vùng nội dung nghiệp vụ'],
  ['Trước / Sau có nhãn, gạch ngang, nền','Chỉ phân biệt bằng màu'],
  ['Tóm tắt khi nhiều field / dòng, chi tiết trong Dialog','Render toàn bộ thay đổi dài trong timeline'],
  ['Tone theo loại hành động','Brand Green cho mọi sự kiện'],
  ['Chỉ đọc','Khôi phục / sửa / xóa từ lịch sử']]),
 table('Shared changes (W53.1)',['Thay đổi','Loại'],[
  ['Master Dialog open({stacked:true}) giữ modal đang mở (1 cấp) — chỉ History Detail Dialog dùng; ctl.setWidth(px)','ENHANCEMENT (opt-in), K-01 / K-02'],
  ['Modal Portal open({stack}) + isOpen(); modal cha active lại khi đóng','ENHANCEMENT (opt-in), D-09'],
  ['Modal Portal: cuộn chuột / chạm bên trong modal mở từ trang chính','FIX, D-09'],
  ['Record Layout history','ENHANCEMENT (opt-in), N-01']]),
 table('Acceptance Checklist',['Vai trò','Kiểm tra'],[
  ['Product Design','Trigger, Drawer 480 / 640, tone, Trước / Sau, Detail Dialog 640 / 960'],
  ['Frontend','Dùng SEVAGO_RECORD_HISTORY + Master Drawer / Dialog; không modal riêng; không Table Engine mới'],
  ['BA','Không có Phê duyệt cho module không workflow; History tách Business History; quyền ở backend'],
  ['QC','tests/master-record-history.cjs (22 ca: MRH-01…MRH-19, MRH-18 × 4 viewport)']]),
 status([['SEVAGO_RECORD_HISTORY','NEW','1.0 · nghiệm thu UI 2026-12-28'],['Detail Layout (7 pattern + Record History)','EXISTING','Trigger trên mọi pattern'],['Module nghiệp vụ','PENDING','Chưa migrate; cần API lịch sử theo hợp đồng trên']]),
 version([['1.0-draft','28/12/2026','Trigger, Drawer, Activity Timeline, Event Item, Field Change Diff, Table Change Log, Detail Dialog; Master Dialog stacked; Modal Portal FIX'],[VERSION,DATE,'Nghiệm thu UI, phát hành Handoff']])]

EXTRA={
 'K-01':table('W53.1 · Stacked Dialog',['Option','Ý nghĩa'],[['open({stacked:true})','Giữ modal đang mở (1 cấp), mở dialog chồng lên; đóng thì modal cha active lại. Không khai báo: vẫn đóng modal cũ trước (mặc định không đổi)'],['ctl.setWidth(px)','Đổi độ rộng dialog / drawer đang mở'],['Dùng bởi','History Detail Dialog (N-03)']]),
 'K-02':table('W53.1 · Drawer mở rộng',['Thay đổi','Chi tiết'],[['Mở rộng 480 ↔ 640px','ctl.setWidth; nút mở rộng trong header của Master Record History Drawer (N-03)'],['Mặc định','Không đổi']]),
 'D-09':table('W53.1 · Modal Portal',['Thay đổi','Loại'],[['open({sourceCell, stack}) + isOpen()','ENHANCEMENT (opt-in)'],['Modal mở từ nút trên trang chính cuộn được bằng con lăn / chạm; trang phía sau vẫn khóa cuộn','FIX']]),
 'G-02':table('W53.1 · Master Record Detail Layout',['Thay đổi','Chi tiết'],[['Detail Layout','Shared Record Layout (N-01) cho trang chi tiết; Master Record Demo có tab Detail Layout'],['Record Title','Typography Page Title 16px / 24px, #303434'],['People / History','N-02, N-03']]),
 'F-01':table('W53.1 · Shared Tooltip',['API','Ý nghĩa'],[['SEVAGO_FORM_FIELDS.tooltip({host, text, signal, at, className})','Cùng bề mặt .ff-tip và độ trễ cho host bất kỳ (Avatar Group, N-02); additive']]),
}

RUNNER="/* BEGIN W53.1 RECORD LAYOUT RUNNER */\n"+r"""actions.rld=async arg=>{const [view,mode,...rest]=arg.split(' '),w=frame.contentWindow,d=frame.contentDocument;
 w.SEVAGO_RECORD_LAYOUT_DEMO?.controller?.()?.history?.()?.close?.();
 if(!/master-record-demo/.test(w.SEVAGO_SHELL.snapshot().route||''))w.SEVAGO_SHELL.navigate('component','master-record-demo');
 (await locate('a:[data-page-id="master-record-demo"] [data-primary-tab="layouts"]')).click();await locate('a:[data-record-layout-demo]');await wait(500);
 const api=w.SEVAGO_RECORD_LAYOUT_DEMO,o={historyDemo:'hr',historyPlacement:'header',historySize:'M',historyCount:'12',historyState:'ready',historyType:'mix',historyVisibility:'full'};
 rest.forEach(t=>{const i=t.indexOf('=');if(i>0)o[t.slice(0,i)]=t.slice(i+1);});
 api.show(view);if(view==='history')api.setOptions(o);await wait(700);
 if(view==='guide'&&mode){const a=await locate(`a:.rld-guide-nav [data-guide-link="${mode}"]`);a.click();await wait(700);return pick(d,`.rld-guide-body [data-guide="${mode}"]`)||a;}
 if(mode==='open'||mode==='detail'){const h=api.openHistory();if(!h)return null;await wait(900);
  if(mode==='detail'){const b=pick(d,'.srh-drawer .srh-detail-btn');if(b){b.click();await wait(700);return pick(d,'dialog.smd-dialog:not(.srh-drawer)[open]')||b;}}
  return pick(d,'.srh-drawer');}
 return pick(d,'[data-record-layout-demo] .rld-stage');};
const rldLive=s=>`<h2>${esc(s.title)}</h2><p class="lead">${esc(s.intro)}</p><p>${s.rlive.map(([go,label])=>`<button class="btn" data-rldgo="${esc(go)}">${esc(label)}</button>`).join(' ')}</p>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-rldgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.rld(b.dataset.rldgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END W53.1 RECORD LAYOUT RUNNER */
"""

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,old_app,ms,aps=unpack(html);before=[x['id'] for x in meta['components']+meta['features']]
 assert len(before)==len(set(before)),'Duplicate existing IDs'
 app=component_app(old_app)
 for need in ['SEVAGO_RECORD_LAYOUT=','SEVAGO_PEOPLE=','SEVAGO_RECORD_HISTORY=','SEVAGO_RECORD_LAYOUT_DEMO_PAGE=']:assert need in app,'Build the project first (python3 build.py): '+need
 specs=catalog('components.txt');secs={'N-01':n01(),'N-02':n02(),'N-03':n03()};index={c['id']:i for i,c in enumerate(meta['components'])}
 for id in NEW:
  entry=item(id,specs[id]);entry['sections']=secs[id]
  if id in index:meta['components'][index[id]]=entry
  else:meta['components'].append(entry)
 for id,sec in EXTRA.items():
  c=meta['components'][index[id]];c['sections']=[s for s in c.get('sections',[]) if s.get('title')!=sec['title']]+[sec]
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 meta['built']='2026-12-28'
 after=[x['id'] for x in meta['components']+meta['features']];assert len(after)==len(set(after)) and [x for x in after if x in set(before)]==before and set(after)-set(before)==set(NEW),'existing IDs or order changed'
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==set(NEW);meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 old=":s.fflive?ffLive(s):";new=":s.rlive?rldLive(s):s.fflive?ffLive(s):"
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 html=remove_block(html,'/* BEGIN W53.1 RECORD LAYOUT RUNNER */','/* END W53.1 RECORD LAYOUT RUNNER */\n')
 assert html.count('let runToken=0;')==1 and '</script' not in RUNNER.lower();html=html.replace('let runToken=0;',RUNNER+'let runToken=0;',1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'kept_ids':len(before),'total_ids':len(after),'new':NEW,'extended':list(EXTRA),'measured':bool(args.measurements)}))
if __name__=='__main__':main()
