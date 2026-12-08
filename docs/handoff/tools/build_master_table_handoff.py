# -*- coding: utf-8 -*-
from pathlib import Path
import json,re,base64,hashlib,datetime
R=Path(__file__).resolve().parents[3];W=R/'docs/handoff/validation-artifacts/person-cell'
read=lambda p:(R/p).read_text()
app=read('index.html');grid=read('src/grid.js');pg=read('src/modules/playground-page.js')
catalog=json.loads(read('docs/handoff/catalog.json'));rows=[]
def add(id,group,name,desc,rule,impl='EXISTING',notes='',source='src/grid.js'):
 if any(x['id']==id for x in rows):raise ValueError('duplicate '+id)
 rows.append(dict(id=id,group=group,name=name,description=desc,rule=rule,implementation=impl,notes=notes,source=source))
for s in catalog['sections']:
 if s['kind']=='feature':
  rule=s['rule'];notes='';impl='PARTIAL' if s['id']=='FN-IMAGES' else 'EXISTING'
  if s['id']=='FN-EXPORT':rule='Toolbar → Xuất dữ liệu: Excel (cell dạng text) hoặc CSV; đã lọc / đã chọn / toàn bộ được phép; cột hiển thị hoặc tất cả. Raw values; CSV: UTF-8 BOM, quote/escape và CRLF; prefix giá trị bắt đầu = + - @ để tránh formula injection.'
  if s['id']=='FN-BARCODE':notes='Software SVG support có trong source; quét bằng thiết bị nhà máy vẫn UNVERIFIED.'
  add(s['id'],'Master Table / '+({'width':'Column','resize':'Column','reorder':'Column','pin':'Column','columns':'Column','column':'Selection','rows':'Selection','cell':'Selection','range':'Selection','keyboard':'Keyboard','clipboard':'Clipboard','search':'Search','filter':'Filter','quickfilter':'Filter','sort':'Sort','quicksort':'Sort','group':'Group','views':'Saved Views','formatting':'Conditional Formatting','refresh':'Refresh','preview':'Preview','image':'Media','images':'Media','tags':'Overflow','barcode':'Media','virtual':'Performance'}.get(s.get('demo'),'Core')),s['name'],' / '.join(s.get('steps',[])),rule,impl,notes)
for s in catalog['sections']:
 if s['kind']=='cell':
  t=s['type'];add(s['id'],'Cell Renderers',s['name'],f"Column Schema type='{t}'. Hiển thị bằng renderer đã có, không dùng renderer tài liệu riêng.",s['rule'],'PARTIAL' if s.get('status')=='PARTIAL' else 'EXISTING','Null / undefined / empty → —; copy full raw value. Xem trường tương ứng trong Cell Types.')
# Source-audited atomic behaviors which are easily missed by a high-level feature list.
def batch(group,prefix,items,source='src/grid.js'):
 for i,item in enumerate(items,1):
  name,desc,rule,*rest=item;add(f'{prefix}-{i:02}',group,name,desc,rule,*(rest or ['EXISTING']),source=source)
batch('Layout & Shell','SHELL',[
('Global Header','Giữ header, logo, tên ứng dụng và các controls hiện tại.','Header 56px; nội dung không thay khi chuyển tab bàn giao.'),
('Application Icon & Title','Component dùng gear tím; tên Component trên header.','Cùng asset registry với App Launcher; icon slot 32px, title actual 16px/600.'),
('App Launcher','Mở menu ứng dụng hiện có, search tên/mô tả.','Drawer604px max viewport; 4 columns; icon+Title only, gap8, max2 lines/ellipsis; Description retained for Search/tooltip; ESC/outside close; same registry.'),
('Application search','Tìm Component và tên ứng dụng có/không dấu.','Accent-insensitive; name + description; count tự tính; empty state rõ.'),
('Notification / Profile','Controls hiện tại mở thông báo môi trường demo.','Không phải notification service hoặc authorization backend.'),
('Sidebar / active page','Sidebar Component chỉ có Master Table Demo.','Giữ active menu và label; không di chuyển page nghiệp vụ khác.'),
('Collapse / Expand Sidebar','Ẩn/mở điều hướng bằng control có sẵn.','240px / 64px; main/table ResizeObserver cập nhật chiều rộng.'),
('Main Content / H1','Container và title dùng shared layout hiện tại.','padding 0 8px 8px; Page Header48px, padding8px 0; semantic H1 font16/24, margin0, weight600; optional scope/actions32.'),
('Primary Tabs','Cell Types / Table Features / UI States / Layout Test / Stress Test.','Shared Primary tabs 44px; active indicator; scenario config trên cùng mounted table.'),
('Secondary Tabs','Scenario phụ theo từng primary.','Container48; item32; padding8; gap10; không thêm toolbar.'),
('Page Header Action System / UPDATE29','0/1/2/3/5/Responsive demos, original business Button nodes.','Header48/Title16/buttons32/hug/padding6x12/icons16/gap8; max2 direct/one Primary; Secondary→Primary→Overflow; Bottom End4px; permission/disabled retained.'),
('Toolbar Floating Popover / HOTFIX27.2','Filter/Sort/Row Group/Columns/Saved Views/More dùng chung floating Portal.','Bottom Start;4px offset; live trigger; Shift/Flip; available-height scroll; Columns280px; active/toggle/outside/Escape; no backdrop/layout shift.'),
('Toolbar order / compact','Giữ controls, labels, search, More; Demo Controls nằm ở Page Header Action Slot.','32px controls; Material Symbols Rounded16px FILL0/wght400/GRAD0/opsz20/currentColor; gap8; trái: Filter/Sort/Group/divider/Search; phải, sát mép Table: Columns/Views/divider/Refresh/Export/More; search320px; không ép search fill toàn toolbar.'),
('Record Count / Footer','Count theo filtered source; range count chỉ khi có range.','Footer 40px, padding 8px 0 0, pagination buttons24×24/icons16/gap4; Page Size24px/hug; count bên trái, pagination bên phải; không thêm metric.'),
('Mounted instance / two handoff tabs','Chuyển Layout Demo ↔ Feature Checklist rồi quay lại.','Không recreate table; giữ filter/sort/selection/scroll trong cùng phiên.')], 'src/modules/playground-page.js')
batch('Column / schema protection','COL',[
('Column Management V2 / UPDATE27–28','Mở Quản lý cột trên Toolbar; cùng Column State, không dựng lại bảng.','280px; Search32; rows36; list4; controls28; gap8; indent16; Rounded16; More222. Real Column Structure/Create/Rename/Ungroup/Add/Move/Remove; Single36 or native23+36=59; query/filter/sort/row-group/selection/Saved Views giữ nguyên.'),
('Fixed / widthLocked','Cột fixed hoặc user locked không nhận auto growth.','Fixed constraints và maxWidth thắng adaptive fill; không ghi computed width vào config.'),
('Flex Grow / fallback','Phân bổ phần dư theo baseWidth × grow.','Ưu tiên flexible chưa custom; fallback có headroom. Nếu mọi cột fixed/capped, không thể fill bằng toán học.'),
('Min / Max width','Tôn trọng schema bounds và user width.','Data min72; utility46; manual max theo schema hoặc1200.'),
('Required / hideable:false','Không cho ẩn required columns.','Không cho ẩn toàn bộ data columns; utility ngoài schema giữ ổn định.'),
('reorderable:false','Không di chuyển locked columns.','Reconcile vị trí mặc định cho locked columns; panel và header cùng quy tắc.'),
('Suspended pin on narrow viewport','Tạm cho cột ghim cuộn khi tổng ghim vượt budget.','Không xóa cấu hình pinned; mở rộng màn hình khôi phục.'),
('Header dropdown hit area','Hover/focus hiển thị menu button ở cuối cụm icon; không đổi độ rộng cột (HOTFIX 28.1).','Dropdown không chọn cột/reorder/resize; anchor đúng header, clamp viewport.'),
('Click vs Drag 5px','Phân biệt pointer click, drag reorder và resize.','Không trailing click sau drag; không header handle mới.'),
('Reorder drag preview / drop indicator','Nguồn highlight; preview và line xanh xuyên body.','Thứ tự chỉ đổi khi drop; cancel/ESC xóa indicator và giữ order.'),
('Hidden selected IDs','Ẩn cột đang được chọn rồi show lại.','Selection theo ID; hidden không highlight/copy, membership giữ cho tới khi context reset.'),
('Header sort priority / filter dot','Hiển thị trạng thái sort/filter tương ứng config.','Pin → Filter → Sort → Dropdown cùng một hàng flex, gap 4px, căn giữa Header 36px / 59px (HOTFIX 28.1); priority index khi multisort.')])
batch('Selection / Clipboard / Keyboard','SEL',[
('Blank cells selected','Chọn cả cột chứa cell rỗng.','Highlight cả ô rỗng và row mới mount; không recolor nội dung.'),
('Original Shift anchor','Shift-click nhiều lần từ cùng anchor.','Hỗ trợ hai chiều, expand/shrink; reorder bám Column IDs.'),
('Independent selection states','Cell/range/columns/rows không dùng chung collection.','Click body chuyển column mode sang cell; chỉ checkbox tạo row bulk bar.'),
('Shift row checkbox','Chọn dải rows bằng checkbox theo anchor.','Không dùng range cell để kích hoạt business action.'),
('Select All / indeterminate','Chọn/bỏ toàn bộ theo engine page/source scope.','Đối chiếu selected stable IDs, checkbox indeterminate và count; không nhầm cell selection.'),
('Full raw TSV copy','Copy raw data theo logical display order.','Tab/newline flatten theo selectedText; không copy +N / ellipsis / DOM-only values.'),
('Column copy current page','Copy một/nhiều selected visible columns.','Không title/STT/Actions; Show All dùng full filtered page source, không giới hạn DOM.'),
('Copy feedback / fallback','Copy success toast hoặc fallback khi Clipboard bị chặn.','Không giả báo thành công; browser permission có thể khác ở file://.'),
('Tab enter / exit','Tab đi vào và ra khỏi vùng table.','Không keyboard trap; không chiếm key khi nhập input/modal.'),
('Home / End / command Home-End','Di chuyển đầu/cuối dòng hoặc toàn page.','Bỏ qua hidden fields; clamp valid row/column; auto-scroll.'),
('Page Up / Down','Di chuyển theo số row vùng nhìn.','36px row math; giữ active cell trong viewport.'),
('Escape context','Đóng transient, preview hoặc bỏ selection/search theo engine.','Overlay/menu đóng theo context; không đổi source business records.'),
('Read-only Enter/Delete/Backspace','Không inline edit/paste/delete vào cell.','Playground onOpenRecord mở JSON Read-only; không business mutation.')])
batch('Search / Multi-value','SEARCH',[
('Clipboard before input sanitation','Đọc text/plain từ paste event trước input single-line.','Newline/tab/comma/semicolon, quoted Excel; trim/empty/dedupe.'),
('Identifier whitespace parsing','Chỉ tách khoảng trắng nếu nhận diện danh sách IDs.','Cụm từ thông thường có khoảng trắng vẫn Single Search.'),
('Exact match / leading zero','Danh sách khớp chính xác trên mọi cột tìm kiếm, giữ raw string.','000001 khác 0000010; không Number() mã tìm kiếm.'),
('OR multiple values','Một trong các giá trị khớp đủ để hiển thị bản ghi.','Một cell có thể khớp nhiều terms nhưng cell count không double-count.'),
('Chip N giá trị','Chip nằm trong Search Container, cạnh input “Dán thêm...”.','Dán tiếp hoặc Enter là Append; 320 × 32px không đổi.'),
('Values popover management','Thêm, thay thế, chọn nhiều, xóa từng / đã chọn / không khớp / tất cả, hoàn tác.','Popover 340px; list cuộn trong 180px, 200 giá trị đầu + Xem thêm; không hỏi xác nhận.'),
('Distinct counts','Đếm matched/unmatched values, cells, records riêng.','Không gộp ba đại lượng; không khớp = không có trong dữ liệu bảng; giá trị bị bộ lọc ẩn được đếm riêng.'),
('Enter / Shift+Enter cross pages','Điều hướng ô khớp qua các trang.','Enter/ShiftEnter; tự page/scroll/focus đúng cell; không chỉ page hiện tại.'),
('Filtered results / Update 21','Chỉ hiển thị bản ghi khớp; AND với Column và Advanced Filter.','Về trang 1; count, pagination, Export đồng bộ; Clear giữ filter/sort/group/columns/view; có No Search Results State.'),
('Search mode / field scope','Chứa từ khóa, Khớp chính xác, nhiều giá trị; phạm vi theo search.fields của Page.','searchable:false bị loại; Page chưa cấu hình dùng các cột hiển thị.'),
('Incomplete source safety','sourceComplete:false không khẳng định mã không tồn tại.','unmatchedValues=null, unverifiedValues có số; global server fetch chưa triển khai.'),
('Search cache invalidation','Manual refresh/data version làm mới hits.','Giữ query, cập nhật counts; kết hợp sort/filter/group/page không stale.')])
# These operator families are directly present in operators()/matches().
families={
 'Text':[('contains','Chứa'),('notcontains','Không chứa'),('eq','Bằng'),('neq','Không bằng'),('starts','Bắt đầu bằng'),('ends','Kết thúc bằng'),('empty','Trống'),('notempty','Không trống')],
 'Number':[('eq','Bằng'),('neq','Không bằng'),('gt','Lớn hơn'),('gte','Lớn hơn hoặc bằng'),('lt','Nhỏ hơn'),('lte','Nhỏ hơn hoặc bằng'),('between','Trong khoảng'),('empty','Trống'),('notempty','Không trống')],
 'Date':[('eq','Là ngày'),('before','Trước ngày'),('after','Sau ngày'),('between','Khoảng thời gian'),('empty','Trống'),('notempty','Không trống')],
 'Select-User':[('eq','Là'),('neq','Không phải'),('in','Thuộc một trong'),('notin','Không thuộc'),('contains','Chứa'),('empty','Trống'),('notempty','Không trống')],
 'Boolean':[('eq','Là'),('neq','Không phải')]}
for family,ops in families.items():
 for op,label in ops:
  add('OP-'+family+'-'+op,'Filter operators / '+family,label+' · '+family,'Lọc theo field type '+family+'; operator '+op+'.','Dùng cùng Advanced Filter engine; typed input; between cần đủ bounds hợp lệ; empty/notempty không cần value; đóng chưa Apply thì hủy draft.')
batch('Advanced Filter','FILTER',[
('Progressive AND/OR UI','Zero / một / nhiều điều kiện.','0 empty+Add;1 ẩn root connector/logic;>=2 show Thỏa mãn AND/OR; giữ state hợp lệ.'),
('Nested groups max2','Thêm/xóa nhóm, AND/OR riêng từng nhóm.','Không vượt scope/quyền/status; compact indentation; empty group invalid.'),
('Draft / Apply / Cancel','Chỉnh điều kiện chưa đổi results cho tới Apply.','ESC/outside/Hủy bỏ draft; Reset chỉ draft defaults; Apply reset page1.'),
('Searchable field picker','Tìm field bằng tên trong selector.','Keyboard arrows/Enter/ESC; không đổi Search state của table.'),
('Typed input / validation','Number/date/bounds/single/multi-select/boolean đúng kiểu.','Không dùng text cho mọi type; invalid value/range disable Apply và giải thích.'),
('Filter count / indicators','Count mọi leaf conditions và quick status/date.','Applied count, header dot, source rows/record count và pagination đồng bộ.'),
('Popover geometry','Neo Filter, adapt640/680/700/720, clamp/flip viewport.','Only body scroll; header/footer stable; controls32; field184/operator112 desktop.')])
batch('Sort & Group','QUERY',[
('Sort priority reorder','Drag item trong sort popover.','No duplicate fields; first item highest priority; không thêm header handle.'),
('Typed / stable / null sort','Number/date/customOrder/customComparator thực tế.','Null/empty cuối; ties giữ stable source order; không mutation original source.'),
('Quick sort remove only field','Dropdown tăng/giảm/bỏ sort một field.','Không xóa sort khác; sync toolbar; page1 sau change.'),
('Group cấp1 / cấp2','Chọn hai field khác nhau để grouping.','Group rows riêng data rows; không tính headings như records.'),
('Expand / collapse group','Mở/thu một hoặc mọi groups.','Copy current page source không bị giới hạn cell đang mount hoặc group collapse.')])
for n,(name,desc) in enumerate([
('Mặc định hệ thống','Luôn tồn tại; không xóa system view.'),('Lưu View mới','Lưu current configuration, không business records.'),('Cập nhật View','Chỉ enabled cho personal view đang tồn tại.'),('Đổi tên View','Tên trim/max80, không rỗng và không trùng.'),('Nhân bản View','Tạo stable View ID mới, giữ cấu hình.'),('Xóa personal View','Confirm; giữ data và views khác; default cá nhân invalid được reconcile.'),('Đặt mặc định cá nhân','Lần load sau áp personal default nếu hợp lệ.'),('Schema migration','Bỏ fieldIDs cũ không còn, giữ new fields an toàn.'),('Scope identity','User/module/page/table/mode/schema; không ảnh hưởng page khác.'),('Transient exclusion','Không lưu row/cell/range/column selection, popup hoặc bản sao data.')],1):add('VIEW-'+str(n).zfill(2),'Saved Views',name,desc,'Dùng More → Chế độ xem và viewConfig/reconcileConfig/persistViews; giữ rule formatting, pageSize và cột/query được hỗ trợ.')
batch('Conditional Formatting','CF',[
('Rule CRUD / stable IDs','Thêm/chỉnh/xóa/xóa tất cả nhiều rules.','Draft only trước Apply; validation field/operator/value, no reload data.'),
('Priority drag first-match','Đổi thứ tự rule bằng handle trong manager.','First matching rule cho mỗi cell; không blend colors hoặc dựa DOM order.'),
('Scope Ô / Dòng','Tô field matching hoặc toàn row khi field matching.','Row áp cả pinned/utility; không tick checkbox hoặc kích hoạt bulk action.'),
('Pastel palette / Smart Color','8 shared pastel colors; tự phân bổ draft colors.','Không màu tùy ý/AI; không đổi field/operator/value/scope.'),
('Selection wins','Active row/range/column/checked row ưu tiên selection color.','Bỏ selection khôi phục conditional background; giữ text/badge/border; preview white.'),
('View integration / layout reset','Rules thuộc Saved View configuration.','Reset layout chỉ cột không xóa rules; restore view dùng rules tương ứng.'),
('Overdue conditional operator','Chỉ hiện khi reference date hợp lệ.','Không tự tạo reference date/business formula nếu chưa cấu hình.')])
batch('Refresh & Data State','REFRESH',[
('Manual / deduplicated request','Nhấn refresh gọi reloadData/dataSource callback hiện tại.','Không polling; không request trùng; Refreshing giữ dữ liệu và xoay Refresh icon; Initial Loading dùng Shared Spinner 40px giữa Table Body.'),
('Success preservation','Success set rows và lastUpdated.','Giữ config, valid page/scroll và valid selected stable IDs; prune deleted IDs.'),
('Error preservation / retry','Lỗi giữ old valid data và last success time.','Toast phù hợp, thử lại được; timestamp không đổi thành thời điểm failure.'),
('Page-size50/100/all','Chọn số record mỗi trang.','Show All vẫn virtualize; đổi page clears focus/range như hiện tại.'),
('Source stability','Stable unique record IDs bắt buộc khi refresh.','Duplicate/missing IDs bị reject; source records tách config.'),
('Read-only demo role','Viewer/editor/admin frontend simulation.','Viewer disabled controls thực tế; không thay thế authorization server.')])
batch('Preview / Media','MEDIA',[
('Preview no-fit detection','Short fitting cell chỉ focus, không overlay.','Truncate/multiline/hidden values mới expand; full raw typed content.'),
('Preview down/up/best-side','Dùng cell rect và body viewport giữa sticky header/footer.','Same actual width; min(content,max240,available side); không ngang che cột khác.'),
('Preview wrap/internal scroll','Giữ newline, break long string, typed full tags/refs.','Vertical overflow auto, horizontal hidden, overscroll contain; row vẫn36.'),
('Preview reposition / dismiss','Resize/sidebar/scroll/pin/hide/source removed.','Source visible: recompute; occluded: close; outside/ESC/range/column drag close.'),
('Multi-tag count','Đo actual chip widths/gaps/+N, preserve order.','Không limit1/2/3; reserve badge; N=total−visible; omit+0; long first ellipsis.'),
('Image fixed stage','Ảnh vuông/ngang/dọc/loading/error cùng frame.','800×640 cap viewport−48; header/footer64; contain; no layout shift.'),
('Image single vs gallery','Một ảnh ẩn nav/count; nhiều ảnh Prev/Next/arrows.','Clamp endpoints; giữ modal/stage/header/footer; current counter đúng.'),
('Modal lifecycle','Full viewport backdrop, ESC/X/outside, scroll lock.','Focus/scroll/active state khôi phục; reduced-motion; one active portal.'),
('Barcode / QR actual SVG','Encoder bwip-js offline theo raw value/schema.','Black/white, quiet zone, no arbitrary stretch; invalid/unfittable rõ.'),
('Barcode actions','Copy exact raw; download/print chỉ opt-in.','Print cần business callback; no new code/mutation; physical scanner UNVERIFIED.'),
('Attachment viewer/download','Tệp demo local theo metadata/raw fixture.','Không file server backend; long filename ellipsis; preview/download source hiện có.'),
('URL/email/phone/reference previews','Click renderer mở read-only preview phù hợp.','Không convert thành inline editor hoặc resolver API mới.'),
('Tag hover tooltip','Hover delayed450ms hiển thị list tags đầy đủ.','Không mở khi menu/drag; viewport clamped; mouseout/cancel hide.')])
batch('Performance / Lifecycle','PERF',[
('Row virtualization overscan','Render chỉ viewport + overscan trên logical page.','36px math; khoảng start−7, thêm16 rows; no stretching hoặc fake data rows.'),
('Column virtualization flag / threshold','Window visible columns khi dataset/wide cần.','Không force tất cả bảng nhỏ; giữ pinned/utility/drag header mounted.'),
('Logical IDs off-DOM','Focus/range/column/copy dựa data IDs và source.','Không giới hạn vào DOM; custom source getCellText có thể giữ full copy.'),
('Geometry sync','ResizeObserver/header/body/group/pinned/overlay.','Header/body aligned; computed widths không ghi đè user base; group band24.'),
('Suspend / resume / destroy','Controller lifecycle đóng transient/drag/modal đúng owner.','Không destroy mounted page khi chỉ đổi module; independent root Document.'),
('60/1200/10000 &50columns','Stress fixtures có thể tái lập.','Bounded DOM, scroll/copy/query vẫn đúng; kiểm perf trên thiết bị mục tiêu.'),
('Public API','snapshot/getRows/getSearchRows/getSelection/setData/configure/refresh/views.','Không truy cập private singleton để sửa business state; root Document độc lập.')])
# Scenario inventory extracted from the actual Playground module, not a hand-authored fixed count.
block=re.search(r'const scenarios=\{(.*?)\n\};',pg,re.S)[1]
for family,body in re.findall(r'(cells|features|states|layout|stress):\[(.*?)\](?=,?\n)',block+'\n',re.S):
 for key,label in re.findall(r"\['([^']+)','([^']+)'\]",'['+body+']'):
  add('SC-'+family+'-'+key,'Playground / '+family,label,'Scenario hiện có trong '+family+'.','Chuyển bằng Primary/Secondary Tabs hoặc Demo Controls; dùng shared table hiện tại, fixture/state riêng; scenario có thể chủ động reset config/transient theo source.',source='src/modules/playground-page.js')
for name,notes in [('Percentage Cell','Progress có phần trăm + bar; chưa standalone percentage.'),('Time Cell','Chưa renderer giờ độc lập.'),('Duration Cell','Chưa renderer thời lượng độc lập.'),('Multiple Users Cell','Person hiện single; chưa adaptive multi-avatar +N.'),('Icon Cell','Có icons trong renderer khác, chưa standalone generic Icon.'),('Hierarchy Cell','Chưa generic hierarchy renderer.'),('Server global Search / Pagination','Không backend API trong prototype; sourceComplete flag chỉ tránh kết luận sai.'),('Physical barcode scan','Chưa quét thực tế với thiết bị nhà máy; software SVG không thay thế test này.')]:add('GAP-'+str(len(rows)+1),'Chưa triển khai / Chưa xác minh',name,'Ghi nhận riêng để Dev/BA/QC quyết định phạm vi tiếp theo.',notes,'UNVERIFIED' if 'Physical' in name else 'MISSING',notes)

batch('Row Actions / Update 15','ROWACT',[
 ('Display rules','0 trống; 1–2 icon trực tiếp; từ 3: 1 Primary + More.','maxPrimary 1 hoặc 2 theo Page; More chỉ hiện khi có overflow.'),
 ('Geometry','Row 36px; button 28px; icon 16px; gap 4px; inset 8px.','Cột 46 / 76 / 108px theo cấu hình, đồng nhất mọi bản ghi; sticky right; không resize/reorder.'),
 ('Record rules','Permission / Visible / Disabled / Priority theo từng record.','Đọc lại rule khi chạy; role chỉ là frontend, backend vẫn phải kiểm tra quyền.'),
 ('More Menu','Shared Dropdown Menu, icon + label.','Destructive cuối menu sau divider; mở theo viewport; đóng khi cuộn, ESC, click ngoài.'),
 ('Selection isolation','Click action không đổi cell / range / column / row selection.','Page không cấu hình rowActions giữ nguyên Mở chi tiết và callback cũ.')])

batch('Column Filter / Update 17','COLFILTER',[
 ('Access & active icon','Mở từ Column Menu → Lọc theo [Tên cột]; icon Primary chỉ hiện khi bộ lọc đã áp dụng.','Không hiện ở default / hover / selected / đang mở; không layout shift; không ảnh hưởng select / resize / reorder / menu.'),
 ('Value list','Xóa, chọn / bỏ chọn tất cả, tìm giá trị, checkbox, record count.','Count theo tab, scope và bộ lọc cột khác; search giá trị không bỏ các lựa chọn đã tick.'),
 ('Two-way sync','Dùng chung filters / filterGroups / logic với Advanced Filter.','Một điều kiện mỗi cột, không trùng; sửa hoặc xóa ở một nơi cập nhật nơi kia.'),
 ('AND / OR safety','OR hiện có được đưa nguyên vẹn vào một nhóm OR.','Điều kiện trong nhóm không bị sửa hoặc xóa từ cột.')])

batch('Tag / Badge / Update 18','TAG',[
 ('Hug and shrink','Tag hug content, tối đa bằng vùng khả dụng của cell.','Không đủ chỗ: tag co lại, text có …, giữ đủ padding hai bên; cập nhật khi resize.'),
 ('Full value','Click tag bị rút gọn mở Smart Preview.','Copy / Search / Filter / Export dùng giá trị đầy đủ; +N của Multi-select giữ nguyên.')])

# PERSON-DISPLAY current source contract supersedes historical Person limitations.
for row in rows:
 if row['id'] in ['CELL-person','CELL-createdby','CELL-modifiedby']:
  row['implementation']='EXISTING'
  row['description']='Shared Person: ảnh đại diện / fallback + mã nhân viên và họ tên từ dữ liệu nguồn.'
  row['rule']='Avatar + [MSNV] - Họ và tên. MSNV là chuỗi giữ số 0 đầu; ưu tiên avatar/code, ellipsis tên; typed Smart Preview; search/filter/copy full canonical label.'
  row['notes']='Thiếu phần nào chỉ hiển thị phần có thật; không tự sinh code/name. Group và Text không áp dụng. Không phải backend employee resolver.'
  row['source']='src/shared-person.js / src/grid.js'
batch('Person Cell / PERSON-DISPLAY','PERSON',[
 ('Canonical display','Avatar + [00521] - Nguyễn Văn An.','person/createdby/modifiedby dùng cùng formatter và renderer.'),
 ('Source data contract','{employeeId, fullName, avatarUrl}; code/name/avatar aliases có tài liệu.','Không lấy generic object.id/record ordinal làm MSNV; không gán avatar tĩnh cho tenKH.'),
 ('Leading zero preservation','00007, 00521, 00000 giữ nguyên.','Không parseInt/pad/generate ID; numeric upstream không thể khôi phục số 0 đã mất.'),
 ('Real avatar / shared fallback','Dùng per-record photo hoặc initials từ chữ trong tên / silhouette.','Slot25px, không fallback bằng số thứ tự hoặc chữ số.'),
 ('Broken avatar recovery','Ảnh lỗi bị ẩn, fallback giữ cùng slot.','Không tăng row hoặc layout shift, không dùng ảnh nhân viên khác.'),
 ('Identity missing parts','Code-only, name-only, null/empty hoặc avatar không identity.','Không tự tạo phần thiếu; code-only [MSNV]; name-only tên; no identity —.'),
 ('Legacy strings','Chuỗi tên cũ hoặc chuỗi [MSNV] - Name.','Giữ tương thích; không suy diễn mã từ chuỗi thường.'),
 ('Name-first ellipsis','MSNV và họ tên cùng dòng, avatar/code ưu tiên.','72px không đủ avatar+code: code ellipsis sau cùng; full raw không mất.'),
 ('Typed Smart Preview','Click Person bị rút gọn mở đầy đủ avatar/code/name.','Same actual width, up/down/internal scroll; active row, no checkbox selection.'),
 ('Search by ID and name','Single substring / multi exact ID, tên hoặc nhãn đầy đủ.','không match005210 khi multi term00521; không [object Object].'),
 ('Typed Person filters','eq/neq/in/notin chấp nhận mã/tên/full label; contains/empty.','Choice labels canonical; không đổi Group/Text filtering.'),
 ('Full identity copy','Cell, range, column và CSV lấy [MSNV] - Họ và tên.','Không copy ảnh/URL, initials, ellipsis hoặc object serialization.'),
 ('Sort/group/formatting','Canonical labels cho sort/group; terms cho conditions.','Selection vẫn thắng conditional background; Source records không mutation.'),
 ('Saved Views isolation','Lưu rules/filters/columns theo identity hiện tại.','Không lưu employee records hoặc photo URLs vào View.'),
 ('Fixed density compatibility','Resize, Auto Fit, adaptive, pin/hide/virtual rows/refresh/keyboard.','Row36px, avatar25px, min data column72px; header/body aligned.'),
 ('Component fixtures','Tên và mã giả lập + ảnh demo local, fallback/broken/missing/long names.','Không sử dụng source nhân viên thật; không đổi data/business logic page khác.'),
 ('Group / Text exclusion','Giữ Group Cell và Text Cell thông thường.','Chỉ ba schema types Person được áp dụng theo type, không dựa vào tên cột.')],source='src/shared-person.js / src/grid.js')

sourcefiles=['src/shared-person.js','src/shared-loading.js','src/grid.js','src/grid.css','src/grid-host.js','src/shared-data-page.js','src/shared-data-page.css','src/shared-header.js','src/shared-sidebar.js','src/shell.js','src/shell.css','src/application-icons.js','src/shared-image-preview.js','src/shared-image-preview.css','src/shared-modal-portal.js','src/shared-barcode-preview.js','src/shared-barcode-preview.css','src/modules/playground-data.js','src/modules/playground-page.js']
manifest={p:hashlib.sha256((R/p).read_bytes()).hexdigest() for p in sourcefiles}
functions=re.findall(r'^(?:async )?function\s+(\w+)\s*\(',grid,re.M)
measurements=json.loads(read('docs/handoff/runtime-audit.json'))['components']
if (R/'tests/person-cell-results.json').exists():measurements.update(json.loads(read('tests/person-cell-results.json')).get('measurements',{}))
meta={'version':'1.1','updated':datetime.date.today().isoformat(),'tableVersion':'1.2','sourceHash':hashlib.sha256(app.encode()).hexdigest(),'sources':manifest,'functions':functions,'rows':rows,'measurements':measurements,'verification':json.loads((W/'verification.json').read_text()) if (W/'verification.json').exists() else {}}
# Entire current app source; no engine rewrite, no isolated mini-table substitute.
payload=base64.b64encode(app.encode()).decode()
html=(R/'docs/handoff/tools/master_table_handoff.template.html').read_text().replace('__PAYLOAD__',payload).replace('__META__',json.dumps(meta,ensure_ascii=False).replace('<','\\u003c'))
out=R/'docs/handoff/SEVAGO_Master_Table_Handoff.html';out.write_text(html)
(W/'checklist.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2));print('Built',out.name,len(rows),'checklist entries;',len(functions),'grid function symbols audited;',len(html),'characters')
