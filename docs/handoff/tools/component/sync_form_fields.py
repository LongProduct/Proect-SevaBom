#!/usr/bin/env python3
"""Add group F. Form Fields (F-01…F-12, FORM-01…03) to one existing Component Handoff.

Preserves every other ID, anchor, measurement and the embedded application version.
  python3 sync_form_fields.py FILE
  node measure-form-fields.cjs FILE /tmp/form.json
  python3 sync_form_fields.py FILE --measurements /tmp/form.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
from form_fields_catalog import fields
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
IDS=[f'F-{i:02d}' for i in range(1,13)];FEATURES=['FORM-01','FORM-02','FORM-03'];SOURCE=(ROOT/'src/shared-form-fields.js').read_text()
UPDATE='2026-12-21 — Form Fields và quy chuẩn Long Content & Overflow'
def remove_block(s,start,end):
 if start not in s:return s
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+s[b:]
PAGES={'F-03':'Text Input','F-04':'Number Input','F-05':'Selection','F-06':'Date & Time','F-07':'Reference & Lookup','F-08':'Upload & Media','F-09':'Special Fields','F-10':'Composite Fields'}
def sections():
 X=fields()
 cards={page:[dict(title='Component Specification',intro='Mỗi loại trường có ID, demo thật và đặc tả riêng. Bấm tên để mở.',fields=[x for x in X if x['page']==page])] for page in PAGES}
 out={
 'F-01':[dict(title='Quy tắc bắt buộc khi Redesign',items=['One Field Type — One Shared Component. Configure, Don\'t Rebuild.','Đối chiếu Form Fields Demo trước khi thiết kế hoặc code trường nhập liệu.','Chỉ cấu hình label, placeholder, nguồn dữ liệu, kiểm tra, quyền và quy tắc nghiệp vụ.','Không tạo Input, Select, Picker, Popup riêng và không ghi đè CSS theo trang.','Thiếu loại trường: bổ sung vào Shared Component và Form Fields Demo trước, rồi mới dùng.','Master Table Demo: bảng và ô. Master Record Demo: bố cục Create, Edit, Detail. Form Fields Demo: control nhập liệu.']),
  dict(title='Component Inventory',intro=f'{len(X)} mẫu trong 8 nhóm, chạy trên {len({x["control"] for x in X})} control dùng chung.',head=['ID','Component','Nhóm','type','Control','Mục'],rows=[[x['id'],x['name'],PAGES[x['page']],', '.join(dict.fromkeys(x['types'])),x['control'],x['page']] for x in X]),
  dict(title='Component Preview',items=['Khung demo phía trên là trang Form Fields Demo thật, có 8 Primary Tabs.','Mỗi tab có 4 chế độ: Component, Variants & States, Long Content & Overflow, Demo Controls.','Demo Controls bật tắt thuộc tính và trạng thái, đổi độ dài nội dung và độ rộng khung.','Trong ứng dụng: Component → Form Fields Demo (#/apps/component/form-fields-demo).']),
  dict(title='Implementation Status',head=['ID','Component','Trạng thái','Giới hạn'],rows=[[x['id'],x['name'],x['status'],x['limit'] or '—'] for x in X]),
  dict(title='Phạm vi áp dụng',items=['Đã có trong module Component với dữ liệu Mock.','Chưa thay control trong Record Engine và các module nghiệp vụ.','Chữ ký và tệp lưu trong trình duyệt của Demo, chưa có máy chủ.'])],
 'F-02':[dict(title='Anatomy & Spacing',head=['Phần','Quy chuẩn'],rows=[['Label','12/18px, weight 500, màu #5F6666'],['Required Indicator','Dấu * màu #B42318, cách nhãn 4px; ẩn khi Read-only'],['Tooltip','Nút 18px cạnh nhãn; mở bằng rê chuột, Tab hoặc chạm'],['Control Slot','Size M: 32px; padding 0 8px; gap 8px; radius 5px; viền #CFD4D3'],['Helper Text','12/18px, màu #5F6666, cách control 6px'],['Validation Message','12/18px, màu #B42318; thay chỗ Helper Text'],['Lưới Form','Cột tối thiểu 264px; khoảng cách 16px dọc, 24px ngang']]),
  dict(title='Component Properties',head=['Thuộc tính','Kiểu','Tác dụng'],rows=[['type','string','Chọn loại trường, bắt buộc'],['key','string','Tên giá trị trong Form'],['label, tooltip, help, placeholder','string','Nhãn, Tooltip, dòng hỗ trợ, gợi ý nhập'],['required, disabled, readOnly, loading','boolean hoặc hàm','Trạng thái; hàm nhận giá trị Form'],['clearable','boolean','Hiện nút Clear khi có giá trị'],['error, validate','string, hàm','Lỗi từ máy chủ, kiểm tra tùy chỉnh'],['options, load, selectedOptions','mảng, hàm','Nguồn tĩnh, nguồn tìm kiếm, nhãn của giá trị đang chọn'],['multiple, searchable, tree','boolean','Kiểu Picker'],['numberFormat, min, max, step','object, number','Định dạng và giới hạn số'],['maxFiles, maxBytes, accept','number, string','Giới hạn tệp'],['prefix, suffix, prefixIcon','string','Phần cố định trước và sau'],['fields, visible, dependsOn, compute','mảng, hàm','Trường ghép và phụ thuộc'],['span','2','Chiếm cả hàng của lưới Form']]),
  dict(title='Interaction Guidelines',items=['Tab đi theo thứ tự nhìn thấy; Clear dùng được bằng bàn phím.','Popover: ↑ ↓ di chuyển, Enter chọn, Esc đóng và trả con trỏ về trường.','Bấm ra ngoài đóng popover, giữ giá trị đã chọn.','Kiểm tra dữ liệu đưa con trỏ tới trường lỗi đầu tiên.']),
  dict(title='Usage Guidelines',head=['Nên','Không nên'],rows=[['Đổi type và cấu hình','Tạo component mới chỉ vì khác nhãn hoặc nguồn dữ liệu'],['Radio khi có 2–5 lựa chọn, Select khi nhiều hơn','Radio với danh sách dài'],['Read-only cho giá trị cần đọc','Disabled để hiển thị dữ liệu'],['Helper Text ngắn, nói cách nhập','Đặt quy định dài trong placeholder']]),
  dict(title='Responsive',head=['Màn hình','Hành vi'],rows=[['Desktop 1440px','Lưới 3–4 cột tùy vùng nội dung'],['Tablet 1024 / 768px','Lưới 1–2 cột; control vẫn 32px'],['Cảm ứng','Icon trong control 28px; chạm để xem nội dung đầy đủ'],['Khung dưới 240px','Input Group xếp dọc; danh sách lặp ẩn số thứ tự']])],
 'F-05':[dict(title='Dropdown Position & Alignment',intro='Áp dụng cho Single, Multi, Searchable, Tree Select, Person, Multi Person, Department, Record, Product, Bag và bộ chọn giá trị trong Advanced Filter.',head=['Thuộc tính','Quy chuẩn'],rows=[['Mốc định vị','Khung Input Control; không dùng Field Wrapper hoặc nút bên trong'],['Placement','Bottom-start; tự đổi Top-start khi phía dưới không đủ chỗ'],['Cạnh trái','Trùng cạnh trái Input, lệch 0px'],['Width','Bằng chiều rộng thực tế của Input, cập nhật khi Input đổi kích thước'],['Gap','4px, cả khi mở lên hoặc mở xuống'],['Cách mép màn hình','8px; danh sách dài cuộn bên trong'],['Scroll / Resize','Đi theo Input; Input cuộn khuất thì Dropdown ẩn theo'],['Bố cục Form','Không đổi chiều cao hoặc vị trí trường khi mở'],['Ngoại lệ','Cascading rộng thêm khi có nhiều cột; Lịch, Giờ, Tháng, Màu và Production Scope giữ độ rộng riêng, vẫn thẳng mép trái và cách 4px']])],
 'F-12':[dict(title='Quy chuẩn Overflow theo loại trường',head=['Loại trường','Khi thiếu chỗ','Xem đầy đủ'],rows=[['Text, Email, Code, Search','Cuộn ngang khi nhập; … khi rời trường','Tooltip'],['Single Select, Reference, Person, Product, Bag','Một dòng, …; Avatar, ảnh, icon giữ nguyên','Tooltip; danh sách đầy đủ trong Dropdown'],['Tree Select, Department, Cascading, Production Scope','Đầy đủ → Cấp đầu / … / Cấp cuối → … / Cấp cuối','Tooltip có đường dẫn đủ'],['Multi Select, Multi Person, Multi-value','Chip vừa chỗ + +N; tối thiểu một chip rút gọn','Tooltip; danh sách trong Dropdown'],['Number, Currency, Weight, Range, Calculated','#### thay vì cắt số','Dòng Giá trị đầy đủ ngay dưới trường'],['File, Attachment','Rút gọn giữa tên, giữ phần mở rộng','Tooltip'],['Textarea, Rich Text','Nhiều dòng, tự cuộn bên trong','Kéo cao Textarea']]),
  dict(title='Ma trận kiểm tra',items=['Nội dung: ngắn, dài, rất dài, nhiều giá trị.','Khung: 140, 200, 280, 460px; tính lại ngay khi đổi độ rộng.','Màn hình: Desktop 1440px, Tablet 768px.','Cách xem đầy đủ: rê chuột, Tab, chạm; Esc để đóng.','Copy (Ctrl/Cmd + C) trên trường bị rút gọn lấy giá trị đầy đủ.','Zoom 200%: Dropdown vẫn thẳng mép và trang không cuộn ngang.'])]}
 for page,x in cards.items():out[page]=x+out.get(page,[])
 return out
POPOVER_RULE='Popup của trường nhập liệu lấy mốc theo khung Input Control (data-popover-reference), không theo Field Wrapper hay nút bên trong; Dropdown dùng matchWidth để rộng đúng bằng Input'
def item(id,spec,kind):
 name='components.txt' if kind=='component' else 'features.txt';line=next(x for x in (HERE/name).read_text().splitlines() if x.startswith('@'+id+'|'));v=line[1:].split('|')
 pairs=lambda key:[dict(zip(('label','target'),x.split('=',1))) for x in spec.get(key,[])]
 return dict(id=id,kind=kind,group=v[1],name=v[2],priority=v[3],scenario=v[4].split('/'),desc=' '.join(spec['d']),source=v[5] if kind=='component' else 'src/shared-form-fields.js',deps=[] if kind=='component' else [x for x in v[5].split(',') if x],anatomy=spec.get('n',[]),measure=pairs('m'),states=pairs('s'),variants=spec.get('v',[]),flow=spec.get('f',[]),rules=spec.get('r',[]),edges=spec.get('e',[]),accept=spec.get('a',[]),ops=spec.get('x',[]),compare='',status='EXISTING',limit='',**({} if kind=='component' else {'wave':{'FORM-01':2,'FORM-02':3,'FORM-03':3}[id]}))
def patch_template(html):
 for old in [OLD_EXTRA]:html=html.replace(old,'')
 return add_sections(html)
OLD_EXTRA="${(x.sections||[]).map(s=>s.rows?`<h2>${esc(s.title)}</h2>${s.intro?`<p class=\"lead\">${esc(s.intro)}</p>`:''}${table(s.head.map(esc),s.rows.map(r=>r.map(c=>byId.has(c)?link(c):esc(c))))}`:list(s.title,s.items)).join('')}\n "
def add_sections(html):
 """Item page may carry extra titled tables/lists. Items without `sections` render exactly as before."""
 anchor="${m?.rows.length?`<h2>UI Specification</h2>";extra="${(x.sections||[]).map(s=>s.rows?`<h2>${esc(s.title)}</h2>${s.intro?`<p class=\"lead\">${esc(s.intro)}</p>`:''}${table(s.head.map(esc),s.rows.map(r=>r.map(c=>byId.has(c)?link(c):esc(c))))}`:s.fields?`<h2>${esc(s.title)}</h2><p class=\"lead\">${esc(s.intro)}</p>${s.fields.map(fieldCard).join('')}`:list(s.title,s.items)).join('')}\n "
 if extra in html:return html
 assert html.count(anchor)==1;return html.replace(anchor,extra+anchor,1)
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html);source=(ROOT/'index.html').read_text();before=[x['id'] for x in meta['components']+meta['features']]
 for s,e in [('/* BEGIN FORM FIELDS JS */','/* END FORM FIELDS JS */'),('/* BEGIN FORM FIELDS CSS */','/* END FORM FIELDS CSS */')]:app=remove_block(app,s,e)
 # Shared icon data gains only the glyphs added since the last sync.
 a=app.index('const SEVAGO_ICON_DATA=');b=app.index('const SHELL_ASSETS=',a);x=source.index('const SEVAGO_ICON_DATA=');y=source.index('const SHELL_ASSETS=',x);app=app[:a]+source[x:y]+app[b:]
 # Positioning lives in the shared popover module; replace that module and its Scope caller in place.
 text=(ROOT/'src/shared-floating-popover.js').read_text().strip();a=app.index('/* Shared Toolbar floating surface');b=app.index('})();',app.index('window.SEVAGO_FLOATING_POPOVER=Object.freeze(',a))+5;app=app[:a]+text+app[b:]
 text=(ROOT/'src/modules/bags-scope.js').read_text();text=text[text.index('window.SEVAGO_BAG_SCOPE='):].strip();a=app.index('window.SEVAGO_BAG_SCOPE=');b=app.index('/* Page export:',a);app=app[:a]+text+'\n'+app[b:]
 js=[f for f,g in [('src/shared-attachments.js','window.SEVAGO_ATTACHMENTS='),('src/shared-cell-renderer.js','window.SEVAGO_CELL='),('src/shared-record-fields.js','window.SEVAGO_RECORD_FIELDS='),('src/shared-editable-lines.js','window.SEVAGO_EDITABLE_LINES=')] if g not in app]+['src/shared-form-fields.js','src/modules/form-fields-demo-config.js','src/modules/form-fields-demo-page.js']
 payload='/* BEGIN FORM FIELDS JS */\n'+'\n'.join((ROOT/f).read_text() for f in js)+'\n'+(HERE/'form_fields_demo.js').read_text()+'/* END FORM FIELDS JS */';assert '</script' not in payload.lower()
 at=app.rindex('</script>');app=app[:at]+payload+app[at:]
 lines=[l for l in (ROOT/'src/shared-record.css').read_text().splitlines() if 'editable-lines' in l or 'sr-lines' in l or 'sr-section-heading' in l]
 css='/* BEGIN FORM FIELDS CSS */'+'\n'.join([(ROOT/'src/shared-attachments.css').read_text() if '.attachment-list-row' not in app else '','\n'.join(lines) if '.sevago-editable-lines' not in app else '',(ROOT/'src/shared-form-fields.css').read_text(),(ROOT/'src/modules/form-fields-demo.css').read_text()])+'\n#hf-form-fields{position:fixed;inset:56px 0 0 220px;z-index:50;display:flex;flex-direction:column;box-sizing:border-box;padding:0 8px 8px;background:#f5f6f7;min-width:0}body:has(.workspace .ss-collapsed) #hf-form-fields{left:56px}@media(max-width:700px){#hf-form-fields{left:0}}\n/* END FORM FIELDS CSS */'
 app=app.replace('</style>',css+'</style>',1);extra=sections()
 for name,ids,kind in [('components',IDS,'component'),('features',FEATURES,'feature')]:
  specs=catalog(name+'.txt');index={c['id']:i for i,c in enumerate(meta[name])}
  for id in ids:
   entry=item(id,specs[id],kind)
   if id in extra:entry['sections']=extra[id]
   if id in index:meta[name][index[id]]=entry
   else:meta[name].append(entry)
 popover=next(x for x in meta['components'] if x['id']=='D-07')
 if POPOVER_RULE not in popover['rules']:popover['rules'].append(POPOVER_RULE)
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 after=[x['id'] for x in meta['components']+meta['features']];assert len(after)==len(set(after)) and set(before)<=set(after)
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==set(IDS);meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 html=patch_template(html);html=remove_block(html,'/* BEGIN FORM FIELDS RUNNER */','/* END FORM FIELDS RUNNER */\n')
 action="""/* BEGIN FORM FIELDS RUNNER */
actions.formfields=async a=>{const [tab,view,key]=a.split(' '),w=frame.contentWindow;w.HF_FORM_FIELDS?.destroy();w.HF_FORM_FIELDS=w.SEVAGO_FORM_FIELDS_HANDOFF.mount(tab,view);await wait(120);const root=w.HF_FORM_FIELDS.element;if(!key)return root.querySelector('.ffd-body');if(view==='overflow')return root.querySelector(`[data-ffd-overflow="${key}"]`);if(view!=='fields'){const s=root.querySelector('.ffd-view:not([hidden]) [data-ffd-component]');s.value=key;s.dispatchEvent(new w.Event('change'));return root.querySelector('.ffd-view:not([hidden]) :is(.ffd-states,.ffd-preview)');}const el=root.querySelector(`[data-ff-field="${key}"]`);el?.scrollIntoView({block:'center'});return el;};
// One specification card per field type; its buttons open the same type in the running demo.
const fieldCard=f=>`<details class="ff-card" id="${esc(f.id)}"><summary><b>${esc(f.id)}</b> ${esc(f.name)} ${tag(f.status,'')}</summary><p>${[['fields','Preview'],['states','Variants & States'],...(f.hasOverflow?[['overflow','Overflow']]:[]),['controls','Demo Controls']].map(([v,t])=>`<button class="btn" data-ffgo="${esc([f.tab,v,f.key].join(' '))}">${t}</button>`).join(' ')}</p>${table(['Mục','Đặc tả'],[['type',f.types.map(t=>`<code>${esc(t)}</code>`).join(' ')],['Dùng khi',esc(f.usage)],['Variants & States',esc(f.states.join(' · '))],['Properties',`<code>${esc(f.properties)}</code>`],['Anatomy & Spacing',esc(f.anatomy)+'. Khung và khoảng cách: '+link('F-02')],['Interaction',esc(f.interaction)],['Overflow Behavior',esc(f.overflow)],['Implementation Status',esc(f.status)+(f.limit?'. '+esc(f.limit):'')]])}</details>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-ffgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.formfields(b.dataset.ffgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END FORM FIELDS RUNNER */
"""
 assert html.count('let runToken=0;')==1;html=html.replace('let runToken=0;',action+'let runToken=0;',1)
 cleanup="w.HF_FORM_FIELDS?.destroy();w.HF_FORM_FIELDS=null;";anchor=" const old=d.getElementById('hf-sidebar');"
 if cleanup not in html:assert html.count(anchor)==1;html=html.replace(anchor,' '+cleanup+'\n'+anchor,1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'injected':js,'kept_ids':len(before),'total_ids':len(after)}))
if __name__=='__main__':main()
