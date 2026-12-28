#!/usr/bin/env python3
"""Weekly Component Release 2026-W53 (2026-12-28): Filter First Column Menu, for one existing Component Handoff.

* Replaces the embedded application with the current Component Handoff build (build/component-handoff-app.html, publish
  scope 2026-12-25) and re-attaches the handoff-only hosts, exactly like sync_component_scope.py.
* Updates the existing Column Menu entries in place (no new component, every ID and anchor kept):
  C-16 Column Context Menu (catalog + full specification sections), C-18 Column Filter Popover (catalog), QRY-05 (flow
  and demo from features.txt), C-02 (option columnMenu.filterFirst), M-01 (FIX: Active Filter chip removed).
* Adds the section type "fflive": buttons that put the real Master Table Demo into a Filter First state.
  python3 build.py
  python3 sync_w53_release.py FILE
  node measure-w53.cjs FILE /tmp/w53.json
  python3 sync_w53_release.py FILE --measurements /tmp/w53.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
from sync_w52_release import item,table,version,status,remove_block
from sync_component_scope import component_app,HOST_JS
HERE=Path(__file__).resolve().parent
VERSION='2026-W53';DATE='28/12/2026'
UPDATE='2026-12-28 — Weekly Release 2026-W53: Filter First Column Menu (C-16, C-18, QRY-05; option C-02): Filter Area hiện sẵn trong menu cột, bỏ Di chuyển sang trái / phải và Tạo nhóm khỏi menu; FIX menu của cột đứng trước cột ghim. M-01: FIX bỏ chip “Đang lọc”'
MEASURED=['C-16','C-18']

def fflive(title,intro,buttons):return dict(title=title,intro=intro,fflive=buttons)
def lst(title,items):return dict(title=title,items=items)

def c16():
 return [
 table('Component Overview',['Mục','Nội dung'],[
  ['Thuộc','Shared Advanced Data Table (SEVAGO_GRID), mọi Master Table'],
  ['Mục đích','Lọc một cột ngay khi mở Column Menu, không qua “Lọc theo…” và popover thứ hai'],
  ['Mặc định','Bật cho mọi bảng có Column Menu; trang không cần khai báo option'],
  ['Opt-out','columnMenu:{filterFirst:false} giữ menu cũ với “Lọc theo [Tên cột]” và popover riêng (C-18)'],
  ['Embedded Table','Giữ cấu hình riêng: không có Column Menu trừ khi bật embedded.headerMenu hoặc công cụ sort / filter / group / columns'],
  ['Nguồn','src/grid.js (columnMenu, columnFilterPanel, positionColumnMenu), src/grid.css (.column-menu-first, .column-menu-filter)'],
  ['Trạng thái','Đã nghiệm thu UI 2026-12-28; đồng bộ mọi module (xem Adoption Matrix)']]),
 table('Component Anatomy',['#','Vùng','Thành phần'],[
  ['1','Header (cố định)','Tên cột (ellipsis) · trạng thái “Đang lọc” / “Chưa áp dụng” · nút thu gọn 24px'],
  ['2','Filter Area','Ô Tìm kiếm giá trị (32px) · Chọn tất cả / Bỏ chọn tất cả + “đã chọn / tổng” · danh sách giá trị: checkbox, giá trị theo renderer của cột (Tag, Person…), số lần xuất hiện'],
  ['3','Filter Footer','Xóa bộ lọc · Hủy · Áp dụng (primary)'],
  ['4','Sorting','Sắp xếp tăng dần · Sắp xếp giảm dần · Bỏ sắp xếp theo trường này'],
  ['—','Divider','1px'],
  ['5','Column Pinning','Ghim cột này / Bỏ ghim cột · Ghim từ đầu đến cột này · Bỏ ghim tất cả'],
  ['6','Column Display','Tự khớp độ rộng · Đặt lại độ rộng cột · Ẩn cột (không có divider ở cuối)']]),
 table('UI Specification · kích thước thực tế',['Phần','Giá trị'],[
  ['Popup','320px có Filter Area, 280px khi cột không hỗ trợ lọc; radius 8px, viền 1px, shadow Shared Popover'],
  ['Padding / khoảng cách','12px; giữa các vùng 8px; divider 1px'],
  ['Header','Cao 40px, padding 0 12px, gap 8px; nút thu gọn 24px'],
  ['Tìm kiếm · Number · Date','Control 32px của Shared Form Fields'],
  ['Dòng giá trị','28px; số lần xuất hiện căn phải'],
  ['Dòng thao tác','32px, padding 0 8px, icon + nhãn, nhãn dài ellipsis'],
  ['Chiều cao danh sách giá trị','Ôm theo số giá trị, tối đa theo chiều cao viewport: 600 → 120px, 768 → 160px, 900 → 180px, 1080 → 240px'],
  ['Vị trí','Cách header 4px, mở lên trên khi phía trên rộng hơn, luôn nằm trong viewport của bảng; giữ phía khi gõ, không đóng khi resize cửa sổ'],
  ['Không đổi','Column Header, icon, hàng bảng 36px, độ rộng cột tối thiểu 72px'],
  ['Đo Computed Style','Bảng UI Specification bên dưới (viewport 1440 × 900px)']],'Giá trị theo docs/standards/UI_SPECIFICATIONS.md › Filter First Column Menu.'),
 table('Interaction Behavior',['Thao tác','Kết quả'],[
  ['Bấm nút Dropdown hoặc chuột phải trên header','Mở menu, Filter Area mở sẵn. Mở bằng chuột không focus ô tìm kiếm'],
  ['Mở bằng bàn phím','Focus vào nút thu gọn; mũi tên, Home, End đi qua giá trị và thao tác; Escape đóng và trả focus về header'],
  ['Gõ tìm kiếm','Lọc danh sách giá trị, giữ các giá trị đã chọn trước đó'],
  ['Chọn tất cả / Bỏ chọn tất cả','Chỉ tác động lên kết quả tìm kiếm đang hiện (“Chọn n kết quả”)'],
  ['Tick giá trị','Thay đổi draft; header hiện “Chưa áp dụng”'],
  ['Sort / Pin / Resize / Hide','Thực hiện ngay như trước; draft lọc chưa áp dụng bị bỏ'],
  ['Cuộn ngang bảng','Menu bám theo header; đóng khi cột bị cột ghim hoặc cột thao tác che hoàn toàn']]),
 table('Filter Area · Expanded / Collapsed',['Trạng thái','Hiển thị','Ghi chú'],[
  ['Expanded (mặc định)','Header + Filter Area + Footer + thao tác cột','Nút thu gọn aria-expanded=true, title “Thu gọn bộ lọc”'],
  ['Collapsed','Header + thao tác cột','Chỉ ẩn Filter Area; draft và lựa chọn giữ tới khi đóng menu; title “Mở bộ lọc”'],
  ['Lần mở sau','Luôn Expanded','Trạng thái thu gọn không lưu vào Saved View']]),
 table('Empty, Loading & No-results States',['Trạng thái','Hiển thị','Hành vi'],[
  ['Empty · cột chưa có giá trị','“Cột chưa có giá trị để lọc.”, bộ đếm 0 / 0','Thao tác cột vẫn dùng được'],
  ['No results · tìm không khớp','“Không có giá trị phù hợp.”; nút đổi thành “Chọn 0 kết quả”','Lựa chọn trước đó giữ nguyên; xóa từ khóa để hiện lại danh sách'],
  ['Loading','Không có trạng thái loading riêng','Giá trị tính từ các bản ghi đã tải lúc mở menu (không gọi API); khi chưa có bản ghi thì hiện Empty'],
  ['Đang lọc','Header: “Đang lọc”; icon lọc trên Column Header','Theo điều kiện đã áp dụng'],
  ['Chưa áp dụng','Header: “Chưa áp dụng”','Draft khác điều kiện đang áp dụng'],
  ['Number / Date chưa hợp lệ','Áp dụng bị khóa, thông báo lỗi dưới control','Không báo lỗi trước khi người dùng nhập']]),
 table('Long Content & Overflow',['Trường hợp','Hành vi'],[
  ['Tên cột dài','Ellipsis trong Header; tooltip tên đầy đủ'],
  ['Giá trị dài (Long Text)','Một dòng, ellipsis; title hiện tối đa 1.200 ký tự; số lần xuất hiện không bị đẩy ra ngoài'],
  ['Number / Currency','Hiện theo đơn vị và độ chính xác của cột; title có Raw Value'],
  ['Nhãn thao tác dài','Ellipsis, icon giữ nguyên'],
  ['Viewport thấp','Danh sách giá trị co lại trước, sau đó danh sách thao tác cuộn; khi không đủ chỗ cho 2 giá trị + 2 thao tác thì cả menu cuộn, Header và Áp dụng luôn thấy']]),
 table('Large Dataset & Scroll',['Số giá trị','Hành vi','Thời gian mở (Playwright, máy dev)'],[
  ['≤ 200','Render toàn bộ dòng','10 ms (200 giá trị)'],
  ['1.000','Virtual list: chỉ render dòng đang thấy','11 ms'],
  ['10.000','Virtual list, không phân trang, không giới hạn số giá trị; lựa chọn giữ khi cuộn','24 ms; 10.000 Long Text: 38 ms'],
  ['Cuộn','Danh sách giá trị cuộn độc lập (overscroll contain); Header, tìm kiếm, Chọn tất cả và Footer cố định','—']],'Số đo từ tests/filter-first-column-menu.cjs FFM-10 (2026-12-28).'),
 table('Apply / Cancel / Clear',['Nút / thao tác','Kết quả'],[
  ['Áp dụng','Ghi điều kiện của cột vào bộ lọc bảng (config.filters), về trang 1, đóng menu; draft không đổi thì chỉ đóng'],
  ['Hủy','Bỏ draft, đóng menu, dữ liệu không đổi'],
  ['Escape / click ngoài','Như Hủy'],
  ['Xóa bộ lọc','Bỏ ngay điều kiện của cột này; khóa khi cột chưa có điều kiện'],
  ['Điều kiện trong nhóm / Hoặc với cột khác','Không sửa ở menu; giữ nguyên trong Bộ lọc nâng cao']]),
 table('Các menu item đã loại bỏ',['Menu item cũ','Thay thế'],[
  ['Di chuyển sang trái','Kéo thả Column Header; Quản lý cột (cả bằng bàn phím)'],
  ['Di chuyển sang phải','Kéo thả Column Header; Quản lý cột'],
  ['Tạo nhóm với cột này / Quản lý nhóm','Quản lý cột → Tạo nhóm cột (COL-08)'],
  ['Divider cuối menu','Bỏ'],
  ['Lọc theo [Tên cột]','Ẩn khi có Filter Area; còn cho cột không hỗ trợ lọc (mở Bộ lọc nâng cao)'],
  ['Group By bản ghi','Không có trong menu; dùng Group By trên Toolbar (không đổi)']]),
 fflive('Demo tương tác trực tiếp','Chạy trên Master Table Demo thật (Table Features → Filter First Column Menu) trong khung phía trên.',[
  ['open c_text','Mở menu · Text'],['collapse c_text','Filter Area thu gọn'],['noresult c_text','No results'],['empty','Empty'],
  ['open ttOrder','Status'],['open priority','Tag màu'],['open c_person','Person'],['open c_number','Number'],['open c_date','Date'],
  ['open c_image','Cột không hỗ trợ lọc'],['applied ttOrder','Đang lọc'],['size 10000 demoCode','10.000 giá trị'],['short c_text','Viewport thấp']]),
 status([['SEVAGO_GRID (Shared)','EXISTING','Mặc định Filter First'],['Mọi module có Master Table','Đã đồng bộ','42 trang có bảng, không opt-out, không bản sao (tests/column-menu-global-regression.cjs)'],['Embedded Table','Không áp dụng','Không có Column Menu theo cấu hình riêng']]),
 version([['UPDATE 17','07/12/2026','Column Filter Popover mở từ “Lọc theo…”'],
  ['Filter First 1.0-draft','26/12/2026','Filter Area trong Column Menu, virtual list; bỏ Di chuyển sang trái / phải và Tạo nhóm; FIX menu của cột đứng trước cột ghim'],
  [VERSION,DATE,'Nghiệm thu UI, phát hành Handoff (cập nhật C-16, C-18, QRY-05; không thêm component)']])|{'title':'Revision History'}]

EXTRA={
 'C-02':table('W53 · Column Menu option',['Option','Ý nghĩa'],[['columnMenu.filterFirst','Mặc định true: Filter Area trong Column Menu (C-16)'],['columnMenu:{filterFirst:false}','Giữ menu cũ và popover lọc riêng (C-18)'],['Không khai báo','Filter First']]),
 'C-18':version([['UPDATE 17','07/12/2026','Popover lọc nhanh theo danh sách giá trị'],[VERSION,DATE,'Hiện trong Column Menu (Filter First, C-16); popover riêng chỉ còn khi filterFirst:false']]),
}
M01_ROW=['1.0-draft · FIX','28/12/2026 (W53)','Bỏ chip “Đang lọc: …” và nút xóa ở hàng trên biểu đồ; trạng thái lọc = Card / Segment được highlight, số trên nút Bộ lọc và icon Column Header']

RUNNER="/* BEGIN W53 FILTER FIRST RUNNER */\n"+r"""actions.ffm=async arg=>{const [mode,a,b]=arg.split(' '),w=frame.contentWindow,d=frame.contentDocument;
 if(window.__ffShort){window.__ffShort=false;HANDOFF.setWidth(1440,900);await wait(300);}
 if(!/master-table-demo/.test(w.SEVAGO_SHELL.snapshot().route||''))w.SEVAGO_SHELL.navigate('component','master-table-demo');const pg=await w.SEVAGO_PLAYGROUND.ready;
 if(mode==='empty'){await w.SEVAGO_PLAYGROUND.selectScenario('states','empty');await wait(500);const g=tableFrame().contentDocument;g.querySelector('th[data-key] [data-column-menu]').click();await wait(300);return pick(g,'.popover[data-column-key]');}
 await w.SEVAGO_PLAYGROUND.selectScenario('features','filter-first');await wait(300);const sel=(q,v)=>{const s=d.querySelector(q);if(s.value!==v){s.value=v;s.dispatchEvent(new w.Event('change',{bubbles:true}));return true;}return false;};
 const size=mode==='size'?a:'60',key=mode==='size'?b:a;if(sel('[data-ff-size]',size))await wait(1800);
 pg.api.configure({filters:[],filterGroups:[],logic:'and'});if(mode==='applied')d.querySelector('[data-ff-applied]').click();
 if(mode==='short'){window.__ffShort=true;HANDOFF.setWidth(1280,600);await wait(400);}
 sel('[data-ff-column]',key);await wait(60);d.querySelector('[data-ff-open]').click();await wait(400);const g=tableFrame().contentDocument,menu=pick(g,'.popover[data-column-key]');if(!menu)return null;
 if(mode==='collapse'){menu.querySelector('[data-filter-toggle]').click();await wait(150);}
 if(mode==='noresult'){const i=menu.querySelector('#column-filter-search');i.value='không-có-giá-trị';i.dispatchEvent(new (g.defaultView.Event)('input',{bubbles:true}));await wait(200);}
 return menu;};
const ffLive=s=>`<h2>${esc(s.title)}</h2><p class="lead">${esc(s.intro)}</p><p>${s.fflive.map(([go,label])=>`<button class="btn" data-ffmgo="${esc(go)}">${esc(label)}</button>`).join(' ')}</p>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-ffmgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.ffm(b.dataset.ffmgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END W53 FILTER FIRST RUNNER */
"""

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,old_app,ms,aps=unpack(html);before=[x['id'] for x in meta['components']+meta['features']]
 assert len(before)==len(set(before)),'Duplicate existing IDs'
 app=component_app(old_app);assert 'column-menu-first' in app and 'filterFirst' in app,'Build the project first (python3 build.py)'
 specs=catalog('components.txt');feats=catalog('features.txt');index={c['id']:i for i,c in enumerate(meta['components'])}
 for id in ['C-16','C-18']:
  old=meta['components'][index[id]];entry=item(id,specs[id]);entry.update(deps=old['deps'],status=old['status'],limit=old['limit'],compare=old['compare'])
  entry['sections']=c16() if id=='C-16' else [s for s in old.get('sections',[]) if s.get('title')!='Version']
  meta['components'][index[id]]=entry
 for id,sec in EXTRA.items():
  c=meta['components'][index[id]];c['sections']=[s for s in c.get('sections',[]) if s.get('title')!=sec['title']]+[sec]
 q=next(f for f in meta['features'] if f['id']=='QRY-05');q['flow']=feats['QRY-05']['f'];q['ops']=feats['QRY-05']['x']
 m01=meta['components'][index['M-01']];m01['desc']=' '.join(specs['M-01']['d'])
 ver=next(s for s in m01['sections'] if s.get('title')=='Version')
 if M01_ROW not in ver['rows']:ver['rows'].append(M01_ROW)
 feat=meta['scenarios']['features']
 if not any(s[0]=='filter-first' for s in feat):feat.insert(0,['filter-first','Filter First Column Menu'])
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 meta['built']='2026-12-28'
 after=[x['id'] for x in meta['components']+meta['features']];assert after==before,'IDs or order changed'
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==set(MEASURED);meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 old=":s.plive?pageLive(s):";new=":s.fflive?ffLive(s):s.plive?pageLive(s):"
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 html=remove_block(html,'/* BEGIN W53 FILTER FIRST RUNNER */','/* END W53 FILTER FIRST RUNNER */\n')
 assert html.count('let runToken=0;')==1 and '</script' not in RUNNER.lower();html=html.replace('let runToken=0;',RUNNER+'let runToken=0;',1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'ids':len(after),'updated':['C-16','C-18','QRY-05','C-02','M-01'],'measured':bool(args.measurements)}))
if __name__=='__main__':main()
