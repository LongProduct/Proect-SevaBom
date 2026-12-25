#!/usr/bin/env python3
"""Weekly Component Release 2026-W52 (2026-12-25) for one existing Component Handoff.

* Replaces the embedded application with the current tested build (SEVAGO_Advanced_Data_Table.html): one engine,
  every new component runs its real Component page. The handoff-only hosts of earlier releases (Dashboard, Toast,
  Form Fields, Keyboard Shortcuts, Numeric) are re-attached from tools/component/*_demo.js with their host CSS.
* Adds I-01…I-03, J-01…J-02, K-01…K-02, L-01…L-02, M-01 (catalog components.txt) and W52 sections on existing
  IDs (A-10, C-02, D-01, D-09, F-01, F-07, G-02). Every existing ID, anchor, section and measurement is kept.
  python3 sync_w52_release.py FILE
  node measure-w52.cjs FILE /tmp/w52.json
  python3 sync_w52_release.py FILE --measurements /tmp/w52.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
VERSION='2026-W52';DATE='25/12/2026'
NEW=['I-01','I-02','I-03','J-01','J-02','K-01','K-02','L-01','L-02','M-01']
UPDATE='2026-12-25 — Weekly Release 2026-W52: Embedded Data Table (I-01…I-03), Selection Components (J-01, J-02), Master Dialog & Drawer (K-01, K-02), Hierarchy & Expandable Table (L-01, L-02), List Overview Panel (M-01); cải tiến A-10, C-02, D-01, D-09, F-01, F-07, G-02'
HOSTS=['toast_demo.js','dashboard_demo.js','form_fields_demo.js','keyboard_shortcuts_demo.js','numeric_demo.js']
# Host CSS that earlier releases appended after their shared CSS (the shared CSS itself is in the new build).
HOST_CSS_START={'UPDATE38 DASHBOARD':'.sd-handoff-state','FORM FIELDS':'#hf-form-fields','KEYBOARD SHORTCUTS':'#hf-shortcuts','NUMERIC STD':'#hf-numeric'}

def remove_block(s,start,end):
 if start not in s:return s
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+s[b:]
def host_css(old_app):
 out=[]
 for name,first in HOST_CSS_START.items():
  s='/* BEGIN '+name+' CSS */';e='/* END '+name+' CSS */'
  if s not in old_app:continue
  blk=old_app[old_app.index(s)+len(s):old_app.index(e)];i=blk.find(first);assert i>=0,name;out.append(blk[i:].strip())
 return '\n'.join(out)
def new_app(old_app):
 app=(ROOT/'build/component-handoff-app.html').read_text()  # Component Handoff build (publish scope 2026-12-25)
 assert 'SEVAGO_LIST_OVERVIEW' in app and 'SEVAGO_MASTER_DIALOG' in app and 'SEVAGO_HIERARCHY_TABLE' in app,'Build the project first (python3 build.py)'
 js='/* BEGIN HANDOFF HOSTS JS */\n'+'\n'.join((HERE/f).read_text() for f in HOSTS)+'\n/* END HANDOFF HOSTS JS */';assert '</script' not in js.lower()
 at=app.rindex('</script>');app=app[:at]+js+app[at:]
 css='/* BEGIN HANDOFF HOSTS CSS */'+host_css(old_app)+'/* END HANDOFF HOSTS CSS */';assert '</style' not in css.lower()
 at=app.rindex('</style>',0,app.index('<script'));return app[:at]+css+app[at:]  # the document style, not a template string

def item(id,spec):
 line=next(x for x in (HERE/'components.txt').read_text().splitlines() if x.startswith('@'+id+'|'));v=line[1:].split('|')
 pairs=lambda key:[dict(zip(('label','target'),x.split('=',1))) for x in spec.get(key,[])]
 return dict(id=id,kind='component',group=v[1],name=v[2],priority=v[3],scenario=v[4].split('/'),desc=' '.join(spec['d']),source=v[5],deps=[],anatomy=spec.get('n',[]),measure=pairs('m'),states=pairs('s'),variants=spec.get('v',[]),flow=spec.get('f',[]),rules=spec.get('r',[]),edges=spec.get('e',[]),accept=spec.get('a',[]),ops=spec.get('x',[]),compare='',status='EXISTING',limit='')
def live(page,tabs,intro='Mở trang Component thật trong khung phía trên (ứng dụng nhúng là bản build W52 đã kiểm thử).'):return dict(title='Live Demo',intro=intro,plive=[[page,t,l] for t,l in tabs])
def table(title,head,rows,intro=''):return dict(title=title,head=head,rows=rows,**({'intro':intro} if intro else {}))
def version(rows):return table('Version',['Phiên bản','Ngày','Nội dung'],rows)
def status(rows):return table('Implementation Status',['Phần','Trạng thái','Ghi chú'],rows)

def sections():
 return {
 'I-01':[live('embedded-table-demo',[['readonly','Read-only'],['editable','Editable'],['summary','Summary'],['toolbar','Toolbar'],['actions','Actions'],['pagination','Pagination'],['product','Sản phẩm'],['overflow','Overflow'],['stress','Stress']]),
  table('API',['Option','Tác dụng'],[['SEVAGO_UI.createTable(host,{mode:"embedded",…})','Embedded Mode qua cùng Table Engine'],['embedded.context','create · edit · readonly'],['embedded.headingTarget / actions','Tiêu đề Section và Section Actions'],['embedded.maxHeight','0 = cao theo nội dung'],['embedded.emptyText / stateText','Chữ trạng thái theo ngữ cảnh'],['pageSizes / pageSize','Engine option phân trang (mặc định không đổi)']]),
  status([['Shared Table Engine','EXISTING','Options additive'],['Chấm công, Kế hoạch sản xuất, Phân quyền (related tables)','MIGRATION','Đã áp dụng 2026-12-24'],['Nhân sự (hồ sơ, hợp đồng, lịch sử)','EXISTING','Dùng từ đầu']]),
  version([['Embedded Data Table 1.0','23/12/2026','Embedded Mode + pageSizes / pageSize / stateText'],['1.1','23–24/12/2026','Data Entry, Visual Container, Context / Lean Defaults, Barcode'],[VERSION,DATE,'Phát hành Handoff']])],
 'I-02':[live('embedded-table-demo',[['entry','Data Entry'],['editable','Editable'],['product-edit','Sản phẩm chỉnh sửa']]),
  table('entryMode',['Giá trị','Dùng khi'],[['dialog (mặc định)','Hành vi v1.0, form dòng trong hộp thoại'],['inline','Sửa trực tiếp trên ô, Enter / Tab di chuyển'],['lookup','Chọn bản ghi tham chiếu rồi điền dòng'],['drawer','Form dòng nhiều trường'],['barcode','Quét mã: cộng số lượng, không tạo dòng trùng']]),
  version([['1.1','23/12/2026','Data Entry + api.focusCell'],[VERSION,DATE,'Phát hành Handoff']])],
 'I-03':[live('embedded-table-demo',[['states','UI States'],['readonly','Read-only'],['entry','Data Entry Area']]),
  table('Mặc định theo ngữ cảnh',['Ngữ cảnh','Toolbar','Menu cột','Phân trang','Selection'],[['Create','Không','Không','Không','Không'],['Edit','Không','Không','Không','Không'],['Read-only','Không','Không','Không','Không'],['Bật lại','embedded.toolbar','—','embedded.pagination','embedded.selection']]),
  version([['Visual Container · Context · Lean Defaults','24/12/2026','Section-level container, Compact Empty State, Barcode Entry'],[VERSION,DATE,'Phát hành Handoff']])],
 'J-01':[live('selection-dialog-demo',[['dialog','Selection Dialog'],['people','People Picker'],['entity','Entity Picker'],['table','Embedded Table Trigger']]),
  table('API',['Hàm / option','Tác dụng'],[['SEVAGO_SELECTION_DIALOG.open({mode,items|columns|tree,multiple,value,presets})','Mở hộp thoại chọn'],['selectAll: page · filtered · all','Phạm vi chọn tất cả'],['embeddedAction(table,{…})','Nút chọn trên Embedded Table'],['Modal Portal beforeClose','Xác nhận khi có thay đổi chưa áp dụng']]),
  version([['1.0','23/12/2026','List / table / tree, single / multiple'],['1.1-draft','23/12/2026','embeddedAction, peoplepicker / entitypicker'],[VERSION,DATE,'Phát hành Handoff']])],
 'J-02':[live('selection-dialog-demo',[['guide','Selection Pattern Guideline'],['dropdown','Dropdown (pattern A)'],['dialog','Dialog (pattern B)'],['field','Form Field Trigger']]),
  table('Chọn pattern',['Điều kiện','Pattern'],[['≤ 15 lựa chọn, một thuộc tính','A · Dropdown / Multi-select Dropdown'],['Danh sách dài, cần tìm / nhiều cột / cây','B · Selection Dialog qua Form Field Trigger'],['Chọn nhiều dòng vào bảng con','Embedded Table Trigger'],['Nhân sự','peoplepicker (People Picker)']]),
  version([['Selection Pattern Guideline','23/12/2026','Dropdown vs Dialog, Trigger'],['Master Record field selection','24/12/2026','multiselect / persons → Form Field Trigger'],[VERSION,DATE,'Phát hành Handoff']])],
 'K-01':[live('dialog-drawer-demo',[['confirm','Confirmation'],['form','Form'],['detail','Detail / Preview'],['selection','Selection'],['data','Data / Report'],['states','UI States'],['stress','Responsive & Stress']]),
  table('Size token',['Token','Dialog','Drawer'],[['S','400px','360px'],['M','560px','480px'],['L','720px','640px'],['XL','960px','—'],['2XL','1200px','—'],['3XL','calc(100vw − 64px)','—']],'Giá trị theo docs/components/MASTER_DIALOG_DRAWER.md; đo thực tế ở mục UI Specification.'),
  table('API',['Hàm','Kết quả'],[['confirm({title,message,danger,reason})','{confirmed, reason}'],['form({title,fields|sections,values,onSave,size})','Giá trị đã lưu hoặc null'],['detail({sections,record,openFull})','"open-full" hoặc null'],['data({table})','Bảng Embedded trong dialog'],['unsaved()','Hỏi bỏ thay đổi']]),
  version([['1.0-draft','24/12/2026','D-01…D-06 (Dialog), size S…3XL, saving + retry, unsaved guard; FIX nhãn bắt buộc trong dialog'],[VERSION,DATE,'Phát hành Handoff (ID Handoff K-01; mã biến thể nội bộ D-xx của spec không trùng ID Handoff)']])],
 'K-02':[live('dialog-drawer-demo',[['drawer','Drawer'],['form','Form trong Drawer'],['states','UI States']]),
  table('Khi nào dùng',['Pattern','Dùng cho'],[['Popover / Dropdown','Chọn đơn giản, lọc nhanh, thiết lập nhỏ'],['Modal Dialog','Xác nhận, form ngắn, chọn nhiều, xem nhanh'],['Drawer','Xem nhanh theo ngữ cảnh, tạo / sửa nhanh, nhập liên tục, cấu hình'],['Full Page / Master Record','Bản ghi nghiệp vụ phức tạp, nhiều section / tab']]),
  version([['1.0-draft','24/12/2026','DR-01…DR-04, size S · M · L'],[VERSION,DATE,'Phát hành Handoff']])],
 'L-01':[table('Engine option hierarchy',['Option','Ý nghĩa'],[['childrenKey','Trường chứa dòng con (mặc định children)'],['column','Cột hiển thị chevron'],['indent','24px mỗi cấp'],['maxLevels / onOverflow','Giới hạn cấp và xử lý khi vượt'],['expanded','Trạng thái mở ban đầu'],['api.expandRow / collapseRow / toggleRow / expandAll / collapseAll','Điều khiển theo id bản ghi']],'Demo: Component → Master Table Demo → Hierarchy & Expandable Rows (khung phía trên đã mở 01. Inline Hierarchy).'),
  version([['1.0-draft','24/12/2026','Engine opt-in, không option = không đổi'],[VERSION,DATE,'Phát hành Handoff']])],
 'L-02':[table('SEVAGO_HIERARCHY_TABLE',['Option cấp','Ý nghĩa'],[['levels[n].schema / load(parent)','Cột và dữ liệu từng cấp'],['toolbar','none · search · actions · search-actions · selection · search-selection'],['actions (requiresSelection)','Hành động nghiệp vụ theo lựa chọn'],['maxHeight','0 = cao theo nội dung'],['maxLevels','Giới hạn số cấp']],'Demo: Component → Master Table Demo → Hierarchy & Expandable Rows (02 Expandable Row … 08 Responsive & Stress).'),
  version([['1.0-draft','24/12/2026','Expandable Detail + composition nhiều cấp'],[VERSION,DATE,'Phát hành Handoff']])],
 'M-01':[live('list-overview-demo',[['cards','Statistic Cards'],['interactive','Interactive Cards'],['chart','Distribution Chart'],['combined','Combined Overview'],['states','UI States'],['stress','Responsive & Stress']]),
  table('Thứ tự bố cục',['#','Vùng'],[['1','Global Header'],['2','List Overview Panel (144px, ẩn = không còn khung)'],['3','Page Header: Ẩn / Hiện tổng quan → Xuất Excel → Thêm → More'],['4','Page Tabs'],['5','Master Table Toolbar'],['6','Master Table (hàng 36px)'],['7','Pagination Footer']]),
  table('API',['Hàm / option','Tác dụng'],[['SEVAGO_LIST_OVERVIEW.create(host,{enabled,moduleId,pageId,cards,groupBy,table})','Trả null nếu chưa bật (mặc định Disabled)'],['controller.toggleButton','Nút ghost đặt vào Page Header (leading)'],['setRows(rows) · syncFilters(p)','Cùng nguồn dữ liệu và bộ lọc với Master Table'],['SEVAGO_GRID option onFiltersChange','Đồng bộ trạng thái lọc (additive)']]),
  status([['Nhân sự › Danh sách nhân sự','EXISTING','Bật qua HRM_PAGE_CONFIG'],['Các trang khác','PENDING_REVIEW','Chỉ đề xuất trong Adoption Matrix, chưa bật']]),
  version([['1.0-draft','25/12/2026','Panel, demo 6 tab, governance Disabled mặc định, vị trí trên Page Header'],[VERSION,DATE,'Phát hành Handoff']])],
 }
EXTRA={
 'A-10':table('W52 · Page Actions leading',['Thay đổi','Chi tiết'],[['Option leading: true (ENHANCEMENT, additive)','Hiện đầu tiên, không chiếm chỗ nút phụ duy nhất; không có leading thì phân bổ "1 phụ + chính + More" giữ nguyên'],['Màn hình hẹp','Nút phụ thường vào More trước, sau đó mới tới leading'],['Ví dụ','Ẩn / Hiện tổng quan (M-01) → Xuất Excel → Thêm nhân sự → More']]),
 'C-02':table('W52 · Engine options',['Option','Phiên bản'],[['pageSizes / pageSize / stateText','23/12/2026 (Embedded Table)'],['api.focusCell','23/12/2026 (Data Entry)'],['hierarchy / expandable + expandRow…getHierarchy','24/12/2026 (L-01, L-02)'],['onFiltersChange','25/12/2026 (M-01)'],['Mặc định','Không khai báo option thì bảng không đổi']]),
 'D-01':table('W52 · Button variant ghost',['Thuộc tính','Giá trị'],[['API','SEVAGO_RECORD.button(label, icon, false, {variant:"ghost"})'],['Class','.btn.btn-ghost'],['Hình học','Giữ 32px, padding và font như .btn'],['Trạng thái','Trong suốt; hover #f3f3f6; focus viền 2px #07554b']]),
 'D-09':table('W52 · Dialog / Modal',['Thay đổi','Chi tiết'],[['Chuẩn mới','Hộp thoại và Drawer dùng Master Dialog & Drawer (K-01, K-02)'],['Modal Portal beforeClose','Hook xác nhận trước khi đóng (Selection Dialog)'],['FIX Form Fields trong <dialog>','Dấu bắt buộc nằm cùng dòng nhãn riêng ở mọi dialog / drawer']]),
 'F-01':table('W52 · Áp dụng trên màn hình đang chạy',['Phạm vi','Trạng thái'],[['Form Fields trên mọi màn hình đang chạy','Đã áp dụng 21/12/2026 (báo cáo FORM_FIELDS_MIGRATION_20261221)'],['peoplepicker / entitypicker','Mới (J-02)'],['Nhãn trong dialog','FIX (D-09)']]),
 'F-07':table('W52 · Reference & Lookup Triggers',['Type','Mô tả'],[['peoplepicker','Chips nhân sự + mở People Picker (J-01)'],['entitypicker','Chips bản ghi + mở Selection Dialog dạng bảng'],['Master Record selection','multiselect / persons mở Trigger thay cho Dropdown khi khai báo']]),
 'G-02':table('W52 · Master Record',['Thay đổi','Loại'],[['title(mode, record) tùy chọn','ENHANCEMENT (22/12/2026)'],['Tab đang chọn: gạch chân thẳng 2px, radius 0','FIX'],['Field selection → Form Field Trigger','ENHANCEMENT (24/12/2026)']]),
}

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,old_app,ms,aps=unpack(html);before=[x['id'] for x in meta['components']+meta['features']]
 assert len(before)==len(set(before)),'Duplicate existing IDs'
 app=old_app if 'BEGIN HANDOFF HOSTS JS' in old_app else new_app(old_app)
 specs=catalog('components.txt');extra=sections();index={c['id']:i for i,c in enumerate(meta['components'])}
 for id in NEW:
  entry=item(id,specs[id]);entry['sections']=extra[id]
  if id in index:meta['components'][index[id]]=entry
  else:meta['components'].append(entry)
 for id,sec in EXTRA.items():
  c=meta['components'][index[id]];c['sections']=[s for s in c.get('sections',[]) if s.get('title')!=sec['title']]+[sec]
 # Scenario group used by L-01/L-02 (labels = Hierarchy & Expandable Rows tabs, src/modules/hierarchy-demo-page.js).
 meta['scenarios']['hierarchy']=[['inline','01. Inline Hierarchy'],['expandable','02. Expandable Row'],['multilevel','03. Multi-level Nested Table'],['record','04. Record Detail'],['grouped','05. Grouped Rows'],['actions','06. Search & Business Actions'],['states','07. UI States'],['stress','08. Responsive & Stress Test']]
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 meta['built']='2026-12-25'
 after=[x['id'] for x in meta['components']+meta['features']];assert len(after)==len(set(after)) and set(before)<=set(after)
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==set(NEW);meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 # Section type "plive": buttons that open a tab of a real Component page in the embedded application.
 old=":s.nlive?numLive(s):";new=":s.plive?pageLive(s):s.nlive?numLive(s):"
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 html=remove_block(html,'/* BEGIN W52 RUNNER */','/* END W52 RUNNER */\n')
 runner="/* BEGIN W52 RUNNER */\n"+r"""actions.page=async arg=>{const [page,tab]=arg.split(' '),w=frame.contentWindow,d=frame.contentDocument;w.SEVAGO_SHELL.navigate('component',page);await locate(`a:[data-page-id="${page}"]`);await wait(500);if(tab){(await locate(`a:[data-page-id="${page}"] [data-primary-tab="${tab}"]`)).click();await wait(900);}return pick(d,`[data-page-id="${page}"] [data-etd-view]:not([hidden]),[data-page-id="${page}"] [data-sdd-view]:not([hidden]),[data-page-id="${page}"] [data-mdd-view]:not([hidden]),[data-page-id="${page}"] [data-lod-view]:not([hidden])`)||pick(d,`[data-page-id="${page}"]`);};
const pageLive=s=>`<h2>${esc(s.title)}</h2><p class="lead">${esc(s.intro)}</p><p>${s.plive.map(([page,tab,label])=>`<button class="btn" data-pgo="${esc(page+' '+tab)}">${esc(label)}</button>`).join(' ')}</p>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-pgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.page(b.dataset.pgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END W52 RUNNER */
"""
 assert html.count('let runToken=0;')==1;html=html.replace('let runToken=0;',runner+'let runToken=0;',1)
 # Every run starts on Master Table Demo (W52 sections navigate to other Component pages).
 reset="if(w.SEVAGO_SHELL.snapshot().active==='component'&&!/master-table-demo/.test(w.SEVAGO_SHELL.snapshot().route||''))w.SEVAGO_SHELL.navigate('component','master-table-demo');"
 anchor=" const old=d.getElementById('hf-sidebar');"
 if reset not in html:assert html.count(anchor)==1;html=html.replace(anchor,' '+reset+'\n'+anchor,1)
 # Component pages outside Master Table Demo have no table frame after the run.
 mo='w.HANDOFF_MEASURE=tableFrame().contentWindow.HANDOFF_MEASURE=measure;';mn='w.HANDOFF_MEASURE=measure;if(tableFrame())tableFrame().contentWindow.HANDOFF_MEASURE=measure;'
 if mn not in html:assert html.count(mo)==1;html=html.replace(mo,mn,1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'kept_ids':len(before),'total_ids':len(after),'new':NEW,'extended':list(EXTRA)}))
if __name__=='__main__':main()
