# -*- coding: utf-8 -*-
"""Documentation-only builder. Reads source; writes only docs/handoff artifacts."""
from pathlib import Path
import re,json,hashlib,base64,html,datetime
ROOT=Path(__file__).resolve().parents[3]; OUT=ROOT/'docs/handoff'
def read(p):return (ROOT/p).read_text()
def uri(p):
 import mimetypes
 return 'data:'+('font/woff2' if str(p).endswith('.woff2') else mimetypes.guess_type(str(p))[0])+';base64,'+base64.b64encode((ROOT/p).read_bytes()).decode()
audit=json.loads((OUT/'runtime-audit.json').read_text())
sourcepaths=[p for p in ROOT.rglob('*') if p.is_file() and p.suffix in ['.js','.css','.tsx','.ts','.md','.py','.cjs'] and not any(x in p.parts for x in ['node_modules','.git','backups','handoff','.figma'])]
sources={str(p.relative_to(ROOT)):{'hash':hashlib.sha256(p.read_bytes()).hexdigest(),'lines':len(p.read_text().splitlines())} for p in sourcepaths}
docs={str(p.relative_to(ROOT)):p.read_text() for p in sourcepaths if p.suffix=='.md' and str(p.relative_to(ROOT)).startswith('docs/')}
# Embed the existing shared runtime verbatim from the generated application, not a new engine.
app=read('index.html'); runtime=app[app.index('const PRODUCT='):app.index('const SHELL_ASSETS=')]
runtime=runtime.rstrip().removesuffix('const ')
# Original CSS is embedded in the template; also scope an exact copy inside demo frames.
template_match=re.search(r'const SEVAGO_GRID_TEMPLATE=(.*?);\s*/\* Isolated DOM',runtime,re.S)
template=json.loads(template_match.group(1)); css=re.search(r'<style>(.*?)</style>',template,re.S).group(1)
# The portal parent needs only actual modal styles; no app shell stylesheet leaks into docs.
modalcss='\n'.join(read(p) for p in ['src/shared-image-preview.css','src/shared-modal-portal.css','src/shared-barcode-preview.css'])
fixture="const SEVAGO_PLAYGROUND_IMAGES="+json.dumps([uri('assets/playground/'+x+'.jpg') for x in ['square','landscape','portrait']])+";\nconst SEVAGO_PLAYGROUND_AVATARS="+json.dumps([uri('assets/playground/avatar-'+x+'.jpg') for x in ['craftsman','technician']])+";\n"+read('src/modules/playground-data.js')
# Static source inventory is exhaustive, independent of how many items are documented manually.
csspaths=['backups/figma-v1/styles.css']+[str(p.relative_to(ROOT)) for p in ROOT.glob('src/**/*.css') if 'factory-monitor-2/' not in str(p)]
tokens=[];rules=[]
for path in csspaths:
 text=read(path)
 for m in re.finditer(r'([^{}]+)\{([^{}]*)\}',text):
  line=text.count('\n',0,m.start())+1
  selector=m.group(1).strip();body=m.group(2).strip()
  if selector.startswith('@'):continue
  rules.append({'selector':selector,'declarations':body,'source':path,'line':line})
  for t in re.finditer(r'(--[\w-]+)\s*:\s*([^;]+)',body):tokens.append({'name':t[1],'value':t[2].strip(),'source':path,'line':line,'selector':selector})
sections=[]
def add(id,name,group,kind='feature',**kw):sections.append(dict(id=id,name=name,group=group,kind=kind,**kw))
add('INDEX','Bắt đầu & phạm vi bàn giao','Design Foundation','overview')
for id,name,match in [('COLOR','Color Tokens','color'),('TYPE','Typography','font'),('SPACE','Spacing & Sizing','padding'),('SURFACE','Border, Radius & Shadow','border'),('ICONS','Application Icons','icons')]:add('FD-'+id,name,'Design Foundation','foundation',match=match)
components=[
('header','Global Header','Master Layout','src/shared-header.js','56px; logo slot 32px; gap 12px','App Launcher → Application Icon → Application Title → Notification → Profile'),
('appButton','App Launcher Trigger','Master Layout','src/shell.js','Click mở drawer; ESC/outside đóng','Nút launcher → icon → aria-expanded'),
('applicationIcon','Application Logo / Icon','Master Layout','src/application-icons.js','Slot 32px header / 60px launcher; Logistics giữ icon cũ theo xác nhận','Slot → artwork wrapper → SVG / layers'),
('applicationTitle','Application Title','Master Layout','src/shared-header.js','Đổi theo module; ellipsis, giữ icon đồng nhất','Text title → optional header slot'),
('notification','Notification','Master Layout','src/shared-header.js','Thông báo demo; không phải service Production','Trigger → icon → indicator → popover'),
('profile','User Profile','Master Layout','src/shared-header.js','Role demo không phải phân quyền backend','Avatar → tên → vai trò → menu'),
('sidebar','Sidebar Navigation','Master Layout','src/shared-sidebar.js','240px / collapsed 64px; giữ active và expanded theo module','Menu item → child group → collapse action'),
('main','Main Content Container','Master Layout','src/shell.css','Shared Data Layout padding: 0 8px 8px; layout đặc thù giữ nguyên inset; không override riêng từng page','Page Title → Tabs → Grid slot'),
('pageHeader','Shared Page Header','Master Layout','src/shared-data-page.js','48px border-box; padding 8px 0; max2 direct/one Primary; Secondary→Primary→Overflow; Bottom End4px; title/scope gap 12px; actions gap 8px; controls 32px; four variants','Left: semantic H1 + optional Scope → Right: optional existing Business Actions'),
('pageActions','Page Header Business Action Group / UPDATE29','Shared Components','src/shared-page-actions.js','0/1/2/3/5/Responsive; max2 direct/one Primary; Secondary→Primary→Overflow; buttons32/hug/padding6x12/gap8/icons16; same native button callbacks/permissions/disabled; Bottom End4px','Title/Scope → ordered direct actions → Overflow'),
('pageTitle','Page Title / H1','Master Layout','src/shared-data-page.css','16px / 24px; giữ font family, weight 600 và màu hiện tại; margin/padding 0; nằm trong Page Header48px','Semantic H1 → title string'),
('primaryTabs','Primary Tabs','Master Layout','src/shared-data-page.css','44px strip/items; padding item 10px 16px; typography 14px/20px unchanged; Hug Content; active bottom indicator','Tab strip → title → active indicator'),
('secondaryTabs','Secondary Tabs','Master Layout','src/shared-data-page.css','48px container; 32px item; 8px container padding; gap 10px; full width; item styles unchanged','Secondary strip → selectable items'),
('launcher','App Launcher / Menu List','Master Layout','src/shell.js','604px max viewport; four columns; search name/description; 27 apps','Fixed header → searchable scroll body → fixed footer'),
('launcherTile','Application Tile','Master Layout','src/shell.css','60px existing art; gap8px; centered Title max2 lines/ellipsis; compact intrinsic height; Description only in Search/tooltip','Artwork → name → active state; Description retained in registry/tooltip'),
('toolbar','Shared Table Toolbar','Master Layout','src/grid.css','32px; margin 0 0 8px; Table Content padding 8px; gap 8px; Material Symbols Rounded16px FILL0/wght400/GRAD0/opsz20/currentColor; dividers24px; fixed320px search; Right Group căn sát mép phải Table','Left Group: Filter → Sort → Group → Divider → Search · flexible space · Right Group: Columns → Saved Views → Divider → Refresh → Export → More; icons: filter_alt / sort_by_alpha / list_alt / settings / settings_applications / search / refresh / download / more_horiz; dropdown keyboard_arrow_down / clear close'),
('footer','Table Footer','Master Layout','src/grid.css','40px border-box; padding 8px 0 0; width 100%; controls 24px, vertically centered; record count left, pagination right; range count only when range','Record summary → range count → pagination → page size'),
('rowActions','Shared Row Actions','Shared Components','src/grid.js','Column 46 / 76 / 108px theo cấu hình Page; row 36px; button 28px; icon 16px; gap 4px; inset 8px; 0–2 actions hiện trực tiếp, từ 3 actions: 1 (tối đa 2) Primary + More','Primary Actions → More trigger'),
('rowActionsMenu','Row Actions More Menu','Shared Components','src/grid.js','Shared Dropdown Menu 260px; item 32px; destructive cuối menu sau divider; mở lên/xuống theo viewport; đóng khi cuộn bảng','Icon + label → divider → destructive actions'),
('exportPanel','Table Export Popover','Shared Components','src/grid.js','360px; Excel / CSV; đã lọc / đã chọn / toàn bộ được phép; cột hiển thị / tất cả; mặc định Excel + đã lọc; bật tắt theo Page và quyền','Format → scope → columns → Xuất'),
('columnFilter','Column Filter Popover','Shared Components','src/grid.js','320px; mở từ Column Menu → Lọc theo [Tên cột]; icon Primary 14px cạnh label chỉ khi cột đang có bộ lọc; ghi chung một điều kiện vào Advanced Filter; giữ AND/OR và nhóm','Xóa bộ lọc → search → chọn tất cả → values + count → Hủy / Áp dụng'),
('button','Button / Ghost / Secondary','Shared Components','src/grid.css','Hover/focus/disabled không đổi kích thước','Hit area → optional icon → label'),
('primaryButton','Primary Button','Shared Components','src/grid.css','Business handler do page cung cấp; read-only table','Icon → label → disabled / loading'),
('input','Input','Shared Components','src/grid.css','Native text/number/date controls theo field type','Border → input value → placeholder → focus'),
('control','Select / Typed Control','Shared Components','src/grid.css','32px compact; typed number/date/select/between','Field → value → options → validation'),
('checkbox','Checkbox','Shared Components','src/grid.css','Chỉ row checkbox thay đổi selectedRowIDs; Boolean cell read-only','Input → checked indicator → focus ring'),
('search','Search Control','Shared Components','src/grid.js','320 × 32px; padding 8px; radius 6px; text 13px; icon 16px; viền focus #07554B trên toàn container; Clear chỉ hiện khi có giá trị','Icon → chip N giá trị → input → N kết quả → Clear → Options'),
('filter','Advanced Filter Popover','Shared Components','src/grid.js','640–720px; draft/apply; AND/OR; nested max 2 levels','Header/help → body conditions → footer'),
('toolbarFloating','Toolbar Floating Popover / HOTFIX27.2','Shared Components','src/shared-floating-popover.js','Live trigger; Bottom Start; offset4px; Shift/Flip; available-height internal scroll; body/application Portal; active/toggle/outside/Escape; no backdrop/layout shift','Trigger → anchored floating surface → internally scrolling content'),
('sort','Sorting Popover','Shared Components','src/grid.js','Stable typed multi-sort; item drag priority','Field → direction → remove → apply'),
('group','Grouping Popover','Shared Components','src/grid.js','Giữ phạm vi dữ liệu; groups không phải records','Field → group configuration → apply'),
('searchValues','Search Value List','Shared Components','src/grid.js','340px; token xanh: khớp, xám: bị bộ lọc ẩn, đỏ: không khớp; list cuộn trong 180px; xóa cập nhật ngay, có Hoàn tác','Counts → chọn / xóa đã chọn → tokens → xóa không khớp / tất cả / hoàn tác → textarea → Thay thế / Thêm'),
('searchOptions','Search Options','Shared Components','src/grid.js','340px; phạm vi theo search.fields của Page hoặc các cột hiển thị','Chứa từ khóa / Khớp chính xác → Tìm kiếm nhiều giá trị → Phạm vi'),
('columns','Column Management V2','Shared Components','src/shared-column-management.js','280px; Search32; rows36; controls28; gap8; indent16; More222; shared Column Structure and Saved Views; flat36 or native23+36=59 Header; no backdrop','Fixed Header/Search/count/More → scrollable tree / Eye / per-column More → fixed Show All / Restore footer'),
('views','Saved Views','Shared Components','src/grid.js','Independent icon + current name + chevron; create/manage/reset; original per-user/page storage','Trigger → selected view list → create/manage/reset'),
('refresh','Manual Refresh','Shared Components','src/grid.js','Independent Toolbar control; original deduplicated loader, busy/error/retry and source retention','Button → existing refresh Promise → retained configuration'),
('more','More Menu','Shared Components','src/grid.js','Only conditional formatting, divider and layout reset; 260px / padding 4px / items 32px / radius 6px; no header/X/backdrop','More → shared compact Dropdown Menu → existing handlers'),
('headerCell','Column Header','Advanced Data Table','src/grid.js','36px, hoặc 59px khi rowspan 2; icon gap 4px, căn giữa (HOTFIX 28.1); content/select/reorder, dropdown, resize; threshold 5px','Title content → Pin / Filter / Sort / Dropdown → right resize edge'),
('bodyCell','Data Cell','Advanced Data Table','src/grid.js','Height 36px; one line + ellipsis; min data width 72px','Cell box → inner renderer → selection border'),
('row','Data Row','Advanced Data Table','src/grid.css','Mọi interaction giữ đúng 36px; không wrap/stretch','STT/checkbox → business cells → Actions'),
('table','Table Anatomy / Viewport','Advanced Data Table','src/grid-host.js','Same factory in isolated Document; mounted per page','Toolbar → sticky header → body viewport → footer'),
('pagination','Pagination','Advanced Data Table','src/grid.js','24×24px fixed/nonshrinking buttons; centered labels/icons16px; gap4px; Footer40px padding8px 0 0; 50/100/Show All; query returns page1','First/Previous → pages → Next/Last → page size'),
('pageSize','Page Size / Show All','Advanced Data Table','src/grid.js','24px outer height, hug content width, chevron16px; 50 default /100/all; virtualization keeps36px rows','Select → current value → option list')]
for key,name,g,src,rule,anatomy in components:add('CMP-'+key,name,g,'component',measure=key,source=src,rule=rule,anatomy=anatomy)
extras=[('tag','Tag / Multi-tag Token','src/grid.css','24px; gap 4px; màu sắc giữ nguyên khi selected','Chip surface → label → overflow count'),('badge','Status Badge / Single Select','src/grid.js','Generic badge mapping theo giá trị; page có thể custom status renderer','Background → label → semantic style'),('avatar','Avatar / Initials','src/grid.js','Single Person initials; không giả lập multi-users','Avatar circle → initials → name'),('thumbnail','Image Thumbnail','src/grid.js','28×28px; single line; không tăng row height','Thumbnail → gallery action'),('progress','Progress Indicator','src/grid.js','Read-only percentage + bar; raw source','Track → fill → percentage'),('boolean','Read-only Boolean','src/grid.js','Không thay đổi dữ liệu khi click','Checkbox appearance → aria-readonly'),('loading','Shared Loading Spinner','src/shared-loading.js','40px; stroke 4px round; #07554B / #DCEAE7; 1.2s linear; text 13px; gap 8px; giữa Table Body; Refresh giữ dữ liệu, chỉ xoay Refresh icon','Spinner → Đang tải dữ liệu...'),('emptyState','Empty / No Results','src/grid.js','Header giữ nguyên; không fake row','Status visual → message → recovery'),('errorState','Error / Retry','src/grid.js','Previous data retained khi refresh error','Error message → retry action'),('selectionBar','Contextual Action Bar','src/shared-data-page.js','Chỉ checkbox-selected rows; không range/column selection','Count → page actions → clear'),('expandedPreview','Expanded Cell Preview Surface','src/grid.js','Same actual cell width; max 240px; body-clamped','Full typed content → internal scroll')]
for key,name,src,rule,anatomy in extras:add('CMP-'+key,name,'Shared Components','component',measure=key,source=src,rule=rule,anatomy=anatomy)
for id,name,src,rule in [('modal','Global Modal Portal','src/shared-modal-portal.js','Native top layer, full viewport backdrop, scroll lock, focus restore'),('imageModal','Image Preview Modal','src/shared-image-preview.js','800×640; fixed header/footer64; contain; loading/error'),('barcodeModal','Barcode / QR Preview Modal','src/shared-barcode-preview.js','480×480; SVG from raw; optional actions'),('tooltip','Tooltip / Hover Help','src/grid.css','Native title plus shared tag tooltip; no standalone universal tooltip API'),('toast','Toast / Feedback','src/grid.js','Transient engine feedback; role=status; copy/refresh/errors'),('dropdown','Column Action Dropdown','src/grid.js','Own anchored popup; isolate header selection/reorder/resize')]:add('CMP-'+id,name,'Shared Components','component',measure=id,source=src,rule=rule,anatomy='Trigger → content → interaction boundary',status='SOURCE_AUDITED')
# Each functional item has its own isolated real-engine mini-table, instructions and criteria.
features=[
('WIDTH','Adaptive Column Width','Resize vùng demo; ẩn một cột; so sánh header/body.','Flexible columns nhận phần dư theo base width × flexGrow. Utility 46px không giãn; fixed/max constraints được ưu tiên.','few','width'),
('RESIZE','Manual Column Resize','Kéo cạnh phải header; thử 72px; Auto Fit rồi Reset.','User-defined base width tách computed display width; resize một cột, không đổi row density.','query','resize'),
('AUTOFIT','Auto Fit / Reset Width','Mở dropdown header; chọn Auto Fit; chọn khôi phục độ rộng.','Không lưu computed growth vào Saved View. Min width và schema lock vẫn có hiệu lực.','query','resize'),
('REORDER','Column Reorder','Kéo nội dung header qua cột bên cạnh; thả; kéo ra ngoài để hủy.','Source highlight giữ màu nội dung; blue drop indicator xuyên body; thứ tự chỉ đổi sau drop.','query','reorder'),
('PIN','Pin / Unpin / Sticky Columns','Mở dropdown header; ghim; cuộn ngang; bỏ ghim.','Offset dựa display width thực; pinned columns tồn tại ổn định với virtualization.','wide','pin'),
('VISIBILITY','Show / Hide Columns','Mở Cột; tìm trường; bỏ chọn và chọn lại.','Không ẩn required columns hoặc toàn bộ data columns; state theo ID.','query','columns'),
('COLPANEL','Column Management V2','Mở Cột; Eye/More; tree group; kéo cột hoặc cả nhóm; pin/width/fit/reset; Saved Views.','280px; rows36; controls28; More222; Create/Rename/Ungroup/Add/Move/Remove; same Column Structure; query/filter/sort/row-group/selection giữ nguyên.','query','columns'),
('LAYOUTRESET','Reset Table Layout','Đặt filter rồi thay width; More → Khôi phục cấu hình bảng.','Reset width/order/pin/hidden về page defaults; giữ search/filter/sort/group/rules/views.','query','more'),
('GROUPHEADER','Native Multi-level Header','Tạo/đổi nhóm tại Quản lý cột; resize/pin/visibility/scroll.','Single36; Group23 + Leaf36 =59px; native rowspan/colspan; same Column Structure, no external band.','grouped','grouped'),
('CELL','Active Cell & Active Row','Click một ô; click ô khác; nhấn ESC.','Active row light blue không tích checkbox, không mở row bulk bar.','query','cell'),
('RANGE','Mouse Range Selection','Pointer down trên ô; kéo sang ô khác; copy; ESC.','Range dựa stable record/column IDs; kéo range đóng preview.','query','range'),
('COLUMN','Single Column Selection','Click header content; click header khác; ESC.','Highlight header và mọi body cell kể cả blank; không recolor badge/text.','query','column'),
('MULTICOLUMN','Shift + Click Multi-column','Click header đầu; Shift-click header cuối; thử chiều ngược.','Anchor ID ban đầu; selection theo IDs sau reorder; chỉ kéo cột trực tiếp.','query','column'),
('ROWS','Row Checkbox & Select All','Hover ordinal; tick một row; tick header checkbox; bỏ chọn.','Row IDs riêng với cell/column state; chỉ checkbox kích hoạt contextual bar.','query','rows'),
('CONTEXT','Contextual Selection Bar','Tick hai rows; Copy mã; clear bằng X.','Business action được page cấu hình, cùng validation với toolbar; không xuất hiện cho range/column.','query','rows'),
('KEYBOARD','Keyboard Navigation','Click cell; arrows/Home/End/Cmd-Home/PageDown; Tab thoát.','Focus chỉ trong table; không chiếm input/modal; no inline edit / delete.','query','keyboard'),
('KEYRANGE','Keyboard Range Selection','Focus cell; Shift-arrows để mở/thu range; Ctrl/Cmd-C.','Anchor cố định, end di chuyển; auto-scroll; footer đếm ô; ESC bỏ.','query','keyboard'),
('COPYCELL','Copy Cell / Full Value','Focus ô long text; Ctrl/Cmd-C; dán vào vùng kiểm tra.','Copy từ source raw value; ellipsis/preview không cắt dữ liệu.','overflow','clipboard'),
('COPYRANGE','Copy Range / Excel TSV','Kéo range; Ctrl/Cmd-C; dán kiểm tra.','TSV theo logical rows/columns, xử lý tab/newline bằng flattening hiện tại.','query','clipboard'),
('COPYCOLUMN','Copy Column / Multiple Columns','Click/Shift-click headers; Ctrl/Cmd-C.','Copy visible selected IDs theo display order trong page source, không header/STT/Actions.','query','clipboard'),
('SEARCH','Single Search','Nhập PG-00002; Enter / Shift+Enter; Clear.','Chỉ hiển thị bản ghi khớp trên mọi trang; AND với các bộ lọc; Clear giữ filter/sort/group/columns.','query','search'),
('MULTISEARCH','Multi-value Search','Copy Table A; Paste vào Search Table B; click chip; xóa, hoàn tác, dán tiếp.','Newline/tab/comma/semicolon; trim/dedupe; dán tiếp là Append; exact + OR; giữ 0 đầu.','query','search'),
('SEARCHNAV','Search Match Navigation','Tìm mã có nhiều cell; Enter / Shift+Enter; xem counts riêng.','Values matched, cells matched và records matched là ba số khác nhau; incomplete source không báo not-found.','query','search'),
('FILTER','Advanced Filter / Draft Apply','Mở Bộ lọc; thêm điều kiện; đổi value; Hủy; mở lại và Áp dụng.','Draft riêng applied; outside/ESC hủy; valid mới enable Apply; reset page 1.','query','filter'),
('FILTERLOGIC','AND / OR & Nested Groups','Thêm hai điều kiện; chọn OR; thêm nhóm AND; Áp dụng.','Scope/quyền/status áp độc lập trước filter; OR không vượt scope; nesting max 2.','query','filter'),
('QUICKFILTER','Column Quick Filter','Dropdown header → Lọc theo [Tên cột]; tick giá trị; Áp dụng.','Column Filter dạng checkbox, ghi chung điều kiện với Advanced Filter; icon active không dịch title.','query','quickfilter'),
('SORT','Multi-column Sorting','Mở Sắp xếp; thêm 2 fields; drag item đổi priority; Apply.','Typed stable sort; no duplicate; null/empty last; custom comparator/order theo schema.','query','sort'),
('QUICKSORT','Column Quick Sort','Dropdown → tăng/giảm/bỏ sort trường này.','Giữ các sort khác theo priority; title click dành selection.','query','quicksort'),
('GROUP','Grouping / Collapse','Mở Nhóm; chọn status; Apply; collapse/expand group.','Group không thay source hoặc checkbox IDs; copy không giới hạn DOM.','query','group'),
('VIEWS','Saved Views Lifecycle','Toolbar → Chế độ xem; tạo/lưu; Quản lý → đổi tên/nhân bản/default/xóa personal.','User/module/page/table/view/schema identity; không lưu row/cell/column selection hoặc business data.','query','views'),
('FORMATTING','Conditional Formatting Rule Manager','More → Tô màu; thêm Cell/Row rules; reorder; Hủy hoặc Apply.','First matching rule ưu tiên; 8 pastel colors; selection thắng; reset layout giữ rules.','query','formatting'),
('REFRESH','Manual Refresh / Error / Retry','Toolbar → Làm mới; thử mô phỏng lỗi; retry.','Dedupe requests; preserve valid page/scroll/IDs/config; lastUpdated chỉ khi success; không polling.','query','refresh'),
('PAGE','Pagination / Show All','Chuyển page; đổi 50/100/all; filter thu hẹp kết quả.','Counts theo filtered source; scroll/range reset đúng context; row height 36px.','paged','pagination'),
('VIRTUAL','Row & Column Virtualization','Chọn 1200 hoặc 10000 records; cuộn dọc/ngang; copy non-DOM.','36px math; bounded overscan; optional column tracks; pin/header alignment; không fake cells.','stress','virtual'),
('TAGS','Adaptive Multi-tag Display','Kéo width slider; thay số tags; click +N; resize header.','Đo actual tag/gap/+N; maximum leading items fit; không +0; preview typed full tags.','tags','tags'),
('IMAGES','Multiple Images Overflow','Resize Images column; thử 1/2/3 images; click gallery.','Implementation hiện tại hardcode tối đa 2 thumbnails và in +length−2. Expected adaptive chưa được triển khai.','images','images'),
('PREVIEW01','Smart Preview 01 — Short Value','Click ô ngắn; quan sát active border; không overlay.','All-fit values chỉ focus; không tăng row height.','short','preview'),
('PREVIEW02','Smart Preview 02 — Open Down','Click long text ở dòng đầu.','Top align source; same actual width; pre-wrap / break long string.','overflow','preview'),
('PREVIEW03','Smart Preview 03 — Open Up','Click long text ở cuối viewport hoặc cuộn xuống trước.','Bottom align source nếu phía dưới không đủ, phía trên đủ.','overflow','preview'),
('PREVIEW04','Smart Preview 04 — Internal Scroll','Click nội dung 30 dòng; wheel bên trong preview.','Height=min(natural,240px/config cap,available side); overscroll contain; không horizontal scroll.','overflow','preview'),
('PREVIEW05','Smart Preview 05 — Reposition / Dismiss','Mở preview; resize column; scroll; ẩn source; drag header.','Reposition theo body viewport; source occluded/removed thì close; range/drag/ESC close.','overflow','preview'),
('IMAGE','Image Preview / Fixed Gallery Modal','Click thumbnail; Next/Previous/keyboard qua tỷ lệ khác; ESC.','800×640 max viewport−48; header/footer64; image contain; full backdrop, focus restore.','images','image'),
('BARCODE','Barcode / QR Scannable Preview','Click icon/action; đọc full raw; copy; thử invalid / QR.','Shared 480×480 SVG black/white; quiet zones; invalid/unfittable báo lỗi; physical scanner UNVERIFIED.','barcode','barcode'),
('EXPORT','Table Export / Business Export','Toolbar → Xuất dữ liệu; chọn định dạng, phạm vi, cột.','Shared Export theo Page và quyền frontend; Xuất Excel phân công bag là export nghiệp vụ ở Page Header; XLSX cell dạng text; không server export, không Production API.','query','export'),
('STATE','Independent Table State / Lifecycle','Thay cấu hình trong demo; reset; đối chiếu module/page IDs.','Mounted instance riêng; suspend/resume overlays; no shared data/config singleton.','query','state'),
('READONLY','Read-only Data Protection','Focus ô; nhấn Enter/Delete/Backspace; copy.','No inline edit, paste writer, fill handle, auto refresh, custom row density.','query','readonly')]
for slug,name,steps,rule,scenario,demo in features:
 add('FN-'+slug,name,'Master Table Features',steps=steps.split('; '),rule=rule,scenario=scenario,demo=demo,source='src/grid.js',status='PARTIAL' if slug in ['IMAGES','EXPORT'] else 'SOURCE_AUDITED / BROWSER_DEMO_AVAILABLE')
types=json.loads(re.search(r'const types=(\[.*?\]);',read('src/modules/playground-data.js'),re.S)[1]);types.append(['qrcode','QR Code','Mã QR','170'])
limitations={'number':'Formatter maximumFractionDigits=2; raw giữ precision. Chưa có schema precision API.','currency':'Locale vi-VN, maximum 2 decimals, ₫ suffix cố định. Không tự coi là hỗ trợ multi-currency.','images':'PARTIAL: hardcode 2 thumbnails, +length−2 gây +0/+-1. Chưa adaptive.','person':'Initials mặc định; tenKH dùng avatar tĩnh chung, chưa multi-users.','createdby':'Display metadata; không phải identity backend.','modifiedby':'Display metadata; không phải identity backend.','formula':'Display giá trị đã có; không có calculation engine.','lookup':'Display giá trị đã có; không có resolver.','relation':'Array/text linked display; không backend relationship resolver.','oneway':'Display liên kết; không mutation/resolver.','twoway':'Display liên kết; không mutation/resolver.','image':'Broken image trong cell chưa shared fallback; modal có error state.','button':'Chi tiết record; thiếu per-record disabled API.','progress':'Hiển thị percent + bar; không renderer percentage độc lập.','signature':'Display chuỗi, không ký điện tử.','flow':'Display badge, không workflow mutation.'}
for t,en,label,w in types:add('CELL-'+t,en+' / '+label,'Cell Renderers','cell',type=t,source='src/grid.js',rule=limitations.get(t,'Dùng shared renderer hiện tại; null/undefined/empty → “—”; copy full raw; read-only; row 36px.'),status='PARTIAL' if t in limitations else 'SOURCE_AUDITED',scenario=t)
for slug,name,scenario in [('DEFAULT','Default / Hover / Focus','query'),('LOADING','Loading State','loading'),('REFRESHING','Refreshing State','query'),('EMPTY','Empty State','empty'),('NOSEARCH','No Search Results','query'),('NOFILTER','No Filter Results','query'),('ERROR','Error / Retry','error'),('DISABLED','Disabled / Viewer','viewer'),('SELECTED','Selection States','query')]:add('UI-'+slug,name,'UI States','state',scenario=scenario,source='src/grid.js',rule='Không thay đổi density/geometry. Demo state không đại diện API Production. Reset chỉ khôi phục instance tài liệu.')
add('RESPONSIVE','Desktop / Tablet / Narrow Viewport','Responsive','responsive')
add('PAGES','Redesigned Pages & Module Inventory','Acceptance Checklist','pages')
add('MISSING','Gaps, Conflicts & Unverified','Acceptance Checklist','gaps')
add('ACCEPTANCE','Acceptance & Verification Matrix','Acceptance Checklist','acceptance')
add('SOURCES','Source Index / Offline Evidence','Acceptance Checklist','sources')
data={'sections':sections,'audit':audit,'tokens':tokens,'cssRules':rules,'sources':sources,'docs':docs,'types':types,'limitations':limitations}
# Source text is included for offline drill-down, including configuration APIs and exact line references.
text_sources={str(p.relative_to(ROOT)):p.read_text() for p in sourcepaths if (str(p.relative_to(ROOT)).startswith('src/') and 'factory-monitor-2/' not in str(p)) or str(p.relative_to(ROOT)).startswith('docs/')}
data['shellSnapshot']=app
data['sourceText']=text_sources
data['iconMarkup']=audit.get('iconMarkup',{})
logistics=next((p for p in (ROOT/'assets/launcher').glob('*.svg') if '55b80' in p.name),None)
if logistics:data['logisticsIcon']=uri(str(logistics.relative_to(ROOT)))
data['verification']={p.name:json.loads(p.read_text()) for p in [OUT/'validation.json',OUT/'interaction-validation.json',OUT/'validation-artifacts/build.json',OUT/'validation-artifacts/master-table-playground-results.json'] if p.exists()}
(OUT/'catalog.json').write_text(json.dumps({'sections':sections,'tokens':tokens,'sources':sources},ensure_ascii=False,indent=2))
# Dependencies are embedded; iframe demo document uses the identical runtime snapshot.
assetscript=runtime+'\n'+read('src/shared-data-page.js')+'\n'+fixture+'\n'+read('src/modules/bags-export.js')
shell=(OUT/'tools/portal.html').read_text()
shell=shell.replace('__DATA__',json.dumps(data,ensure_ascii=False).replace('</','<\\/')).replace('__RUNTIME__',assetscript.replace('</script','<\\/script')).replace('__MODALCSS__',modalcss).replace('__FONT__',uri('assets/InterVariable.woff2'))
(OUT/'SEVAGO_Visual_Design_Functional_Handoff.html').write_text(shell)
print('Built documentation:',len(sections),'sections,',len(types),'renderers,',len(tokens),'token declarations,',len(sources),'source files;',round(len(shell)/1e6,2),'MB')
