#!/usr/bin/env python3
"""STD-NUM-001 Numeric Components (2026-12-22) for one existing Component Handoff.

Adds H-01…H-03 (Numeric Components), appends the semantic number types to F-04 and replaces the
shared numeric modules in place with the project source. Every other ID, anchor, measurement and
the rest of the embedded application are preserved.
  python3 sync_numeric_std.py FILE
  node measure-numeric-std.cjs FILE /tmp/numeric.json
  python3 sync_numeric_std.py FILE --measurements /tmp/numeric.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
from form_fields_catalog import fields as form_fields
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
NEW=['H-01','H-02','H-03'];EXTENDED=['F-04']
UPDATE='2026-12-22 — STD-NUM-001 Numeric Components: Gold Weight, Gold Purity, Quantity, Currency, Percentage, Custom Number'
# Shared modules replaced in place (each one is present once in the embedded application).
MODULES=['src/shared-number-format.js','src/shared-cell-renderer.js','src/shared-record-fields.js','src/shared-editable-lines.js','src/shared-record.js','src/shared-form-fields.js','src/modules/form-fields-demo-config.js']
def remove_block(s,start,end):
 if start not in s:return s
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+s[b:]
def heads():
 out={}
 for f in list((ROOT/'src').glob('*.js'))+list((ROOT/'src/modules').glob('*.js')):
  t=f.read_text().strip()
  if len(t)>80:out[str(f.relative_to(ROOT))]=t[:60]
 return out
def replace_module(app,name,known):
 head=known[name];assert app.count(head)==1,name;start=app.index(head)
 stops=[app.index(h) for f,h in known.items() if f!=name and app.count(h)==1]+[m.start() for m in re.finditer(r'/\* (BEGIN|END) [A-Z0-9 ]+ (JS|CSS) \*/|</script>',app)]
 end=min(p for p in stops if p>start);old=app[start:end];tail=old[len(old.rstrip()):]
 return app[:start]+(ROOT/name).read_text().strip()+tail+app[end:]

FORMAT=[['Gold Weight · goldWeight','GOLD_WEIGHT','4','TL / L','1,250.1234 L'],['Metal Weight · metalWeight','METAL_WEIGHT','4','TL / L','12.3500 L'],['Converted Stone Weight · convertedStoneWeight','CONVERTED_STONE_WEIGHT','4','TL / L','0.2000 L'],['Gold Equivalent 99.99 · goldEquivalent9999','GOLD_EQUIVALENT_9999','4','TL / L','9.2625 L'],['Material Loss · materialLoss','MATERIAL_LOSS','4','TL / L','0.0012 L'],['Recovery Weight · recoveryWeight','RECOVERY_WEIGHT','4','TL / L','0.0500 L'],['Gold Purity · goldPurity','GOLD_PURITY','2','%','75.00%'],['Quantity · quantity','QUANTITY','0','—','1,250'],['Currency VND · currencyVND','CURRENCY_VND','0','₫','12,500,000 ₫'],['Percentage · percentage','PERCENTAGE','2','%','12.50%'],['Custom Number · customNumber','CUSTOM','khai báo 0–20','tùy cấu hình','1.123456']]
QA=[['NUM-01','0, 1, 1.5 → 0.0000 / 1.0000 / 1.5000','PASS'],['NUM-02','1250.1234 và 1,250.1234 → 1,250.1234','PASS'],['NUM-03','null / rỗng → —, không thành 0','PASS'],['NUM-04','Bắt buộc rỗng lỗi; bắt buộc = 0 hợp lệ','PASS'],['NUM-05','-0.0012: lỗi mặc định; trường cho phép âm nhận','PASS'],['NUM-06','1.12345: giữ bản nháp, báo lỗi, không làm tròn','PASS'],['NUM-07','12,34; 1..2; abc; 1e3; NaN; Infinity: không hợp lệ','PASS'],['NUM-08','Dán " 1,234.0000 " → 1234','PASS'],['NUM-09','Tuổi vàng 75 → 75.00%','PASS'],['NUM-10','Quantity 1,250; 1.5 lỗi; VND 12,500,000','PASS'],['NUM-11','min / max / required / disabled / read-only','PASS'],['NUM-12 / 13','0.1 + 0.2 = 0.3000; 12.3500 + 8.1200 = 20.4700','PASS'],['NUM-14','Sort 2, 10, 100; filter > 2 theo raw','PASS'],['NUM-15','Khác đơn vị không cộng','PASS'],['NUM-16','1.123456 ở cột 4 chữ số: giữ raw, hiện đủ, đánh dấu','PASS'],['NUM-17','Copy raw; Master Table chỉ xem; dán sai chỉ lỗi một ô','PASS'],['NUM-18','000123 giữ là chữ','PASS'],['NUM-19','SUM bỏ qua null; tất cả null là —','PASS'],['NUM-20','MES 1024×600: không cuộn ngang, field 32px, dòng 36px','PASS'],['NUM-21','Gõ nhanh, Tab / Enter / Esc, IME, submit bản nháp lỗi','PASS (IME mô phỏng bằng sự kiện)'],['NUM-22','Excel giữ mọi chữ số và định dạng số','PASS'],['NUM-23','Giá trị mới từ hệ thống không ghi đè bản nháp','PASS'],['NUM-24','Màn hình cũ (Bag, Master Record Demo) giữ nguyên','PASS']]
MIGRATION=[['Shared engine SEVAGO_NUMBER v2.0','EXISTING','Preset UPDATE30 giữ nguyên hành vi'],['Form Fields: goldweight, goldpurity, customnumber, quantity','EXISTING','Trường cũ không khai báo semantic giữ cách nhập cũ'],['Master Record / Editable Lines','EXISTING','Bản nháp lỗi chặn Lưu'],['Master Table: summary, excess, Excel','EXISTING',''],['Bag, Bag Weighing, Print Rejections, Returns','NOT_MIGRATED','Chưa có đơn vị / độ chính xác do BA xác nhận; giữ định dạng hiện tại'],['Report / Print','NOT_STARTED','Chưa có màn hình in trong dự án'],['Quy tắc làm tròn, thang tuổi vàng, quy đổi UoM','NOT_VERIFIED','Chờ BA / Tech xác nhận']]
def live(title,cards):return dict(title=title,intro='Mở trang Numeric Components thật trong khung phía trên.',nlive=cards)
def status(rows):return dict(title='Implementation Status',head=['Phần','Trạng thái','Ghi chú'],rows=rows)
def sections():
 return {
 'H-01':[live('Live Preview',[['guide','Number Format Guidelines'],['qa','QA Checklist']]),
  dict(title='Numeric Format Matrix',head=['Semantic type','Preset','Số chữ số thập phân','Đơn vị','Ví dụ'],rows=FORMAT),
  dict(title='Đơn vị đo (UoM)',head=['Mã','Tên','Ký hiệu','Trạng thái'],rows=[['TL','Lượng','L','Theo BA (chưa đối chiếu Confluence)'],['—','Gram','g','Chưa xác minh mã'],['—','Kilogram','kg','Chưa xác minh mã'],['—','Carat','ct','Chưa xác minh mã'],['—','Chiếc / Mét','—','Chưa xác minh mã']]),
  dict(title='API',head=['Hàm','Tác dụng'],rows=[['numberFormat.semanticType','Chọn preset theo loại dữ liệu'],['parseInput(text)','Parse chặt, trả chuỗi decimal canonical'],['validate(value, column, {required})','{valid, code, message, canonical}'],['format / display / displayHTML','Chuỗi hiển thị / NumberDisplay'],['column(def) · unitInHeader','Đơn vị lên tiêu đề cột'],['calc.add / sub / mul / div / sum / compare','Tính decimal chính xác; div cần precision + roundingPolicy'],['aggregate(values, type, {exact})','Summary chính xác'],['excel(value, column)','Định dạng Excel giữ đủ chữ số']]),
  dict(title='QA · NUM-01…NUM-24',head=['ID','Tình huống','Kết quả'],rows=QA),
  status(MIGRATION),
  dict(title='Version',head=['Phiên bản','Ngày','Nội dung'],rows=[['STD-NUM-001 v1.1 · SEVAGO_NUMBER 2.0','22/12/2026','Triển khai Common Numeric Components; 24 test case PASS; quy tắc nghiệp vụ mở chờ BA']])],
 'H-02':[live('Live Preview',[['inputs','Input & Display'],['states','States & Validation']]),
  dict(title='Properties',head=['Thuộc tính','Kiểu','Tác dụng'],rows=[['type','goldweight / goldpurity / quantity / currency / percentage / customnumber','Loại trường số'],['numberFormat.semanticType','string','Loại dữ liệu theo STD-NUM-001'],['numberFormat.decimalPlaces','0–20','Bắt buộc với customnumber'],['numberFormat.unitDisplay','none / short / full','Ẩn đơn vị, L, Lượng'],['allowNegative','boolean','Mặc định false'],['min / max','string decimal','Giới hạn; báo lỗi, không tự sửa'],['required','boolean','0 vẫn là giá trị'],['disabled / readOnly','boolean','Read-only vẫn đọc và copy được']]),
  dict(title='Interaction',head=['Thao tác','Kết quả'],rows=[['Focus','Hiện số gốc, bỏ dấu phẩy, chọn toàn bộ'],['Gõ','Không chèn dấu phẩy, không di chuyển con trỏ'],['Blur / Enter','Kiểm tra; hợp lệ thì thêm dấu phẩy và số 0'],['Sai','Giữ bản nháp, báo lỗi ngay dưới trường, không emit'],['Mũi tên lên / xuống','Tăng giảm theo step bằng decimal, dừng ở min / max'],['Dán','Bỏ khoảng trắng và dấu phẩy nhóm nghìn hợp lệ'],['Esc','Theo phạm vi hiện có; không đóng trang']]),
  dict(title='States',head=['Trạng thái','Hành vi'],rows=[['Default','Ô trống, đơn vị bên phải'],['Filled','1,250.1234 L'],['Required','Dấu *; trống thì lỗi khi kiểm tra'],['Error','Viền đỏ, thông báo bên dưới'],['Draft không hợp lệ','Giữ chữ đã gõ; Form và Editable Lines không cho Lưu'],['Disabled','Không thao tác'],['Read-only','Đọc và copy được, không sửa']]),
  status([['Form Fields Demo · Number Input','EXISTING','Thêm Gold Weight, Gold Purity, Custom Number'],['Master Record Engine','EXISTING','Chặn Lưu khi có bản nháp lỗi'],['Trường nghiệp vụ hiện có','NOT_MIGRATED','Chờ BA xác nhận đơn vị / độ chính xác']])],
 'H-03':[live('Live Preview',[['calc','Calculation & Precision'],['tables','Editable Detail Table']]),
  dict(title='Table Rules',head=['Quy tắc','Cách làm'],rows=[['Đơn vị','Cột cùng một đơn vị: lên tiêu đề "Tổng TL (L)", ô chỉ hiện số'],['Căn chỉnh','Phải, tabular numbers, dòng 36px'],['Sort / Filter','Theo raw decimal, không theo chuỗi hiển thị'],['Copy','Raw value đầy đủ'],['Master Table','Chỉ xem: F2 / Delete / dán không sửa ô'],['Editable Lines','Number Input dùng chung; dán sai chỉ ô đó lỗi'],['Excel','Số thật + định dạng số; giữ mọi chữ số'],['Mã như 000123','Giữ là chữ']]),
  dict(title='Decimal Calculation',head=['Phép tính','Kết quả'],rows=[['0.1 + 0.2','0.3000 (JavaScript: 0.30000000000000004)'],['12.3500 + 8.1200','20.4700'],['SUM có null','Bỏ qua null; tất cả null → —'],['Khác đơn vị','Không cộng, trạng thái mixed-unit'],['Chia','Bắt buộc precision và quy tắc làm tròn (half-up / half-even)']]),
  dict(title='Precision Layers',head=['Lớp','Quy tắc'],rows=[['Input','Theo preset; thừa chữ số là lỗi'],['Storage / API','Chuỗi decimal canonical; chờ hợp đồng API'],['Calculation','Decimal chính xác, không làm tròn giữa chừng'],['Display','Theo preset; giá trị thừa chữ số hiện đủ và đánh dấu']]),
  status([['Master Table Summary','EXISTING','SUM chính xác cho cột có semantic type. Trong Handoff, bảng Master Table dùng engine cũ nên chỉ xem được ở ứng dụng'],['Excel export','EXISTING',''],['Bulk paste nhiều ô từ Excel vào Editable Lines','NOT_STARTED','Cần BA chọn atomic hay partial'],['Report / Print','NOT_STARTED','']])],
 }
F04=dict(title='STD-NUM-001 · Semantic Number Types',head=['Type','Semantic type','Hiển thị','Ghi chú'],rows=[['goldweight','goldWeight','1,250.1234 L','4 chữ số; giữ bản nháp khi sai'],['goldpurity','goldPurity','75.00%','Thang 0–100'],['quantity','quantity','1,250','Số nguyên, min 0, trả về số'],['customnumber','customNumber','1.123456','Khai báo decimalPlaces'],['integer / decimal / currency / percentage / weight','—','Như cũ','Chưa khai báo semantic: giữ cách nhập UPDATE30']])
def item(id,spec):
 line=next(x for x in (HERE/'components.txt').read_text().splitlines() if x.startswith('@'+id+'|'));v=line[1:].split('|')
 pairs=lambda key:[dict(zip(('label','target'),x.split('=',1))) for x in spec.get(key,[])]
 return dict(id=id,kind='component',group=v[1],name=v[2],priority=v[3],scenario=v[4].split('/'),desc=' '.join(spec['d']),source=v[5],deps=[],anatomy=spec.get('n',[]),measure=pairs('m'),states=pairs('s'),variants=spec.get('v',[]),flow=spec.get('f',[]),rules=spec.get('r',[]),edges=spec.get('e',[]),accept=spec.get('a',[]),ops=spec.get('x',[]),compare='',status='EXISTING',limit='')
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html);before=[x['id'] for x in meta['components']+meta['features']]
 for s,e in [('/* BEGIN NUMERIC STD JS */','/* END NUMERIC STD JS */'),('/* BEGIN NUMERIC STD CSS */','/* END NUMERIC STD CSS */')]:app=remove_block(app,s,e)
 known=heads()
 for name in MODULES:app=replace_module(app,name,known)
 # Older embedded grid: SUM of a column with a numeric semantic type is exact (same rule as src/grid.js).
 old="if(spec.type==='sum')return {value:nums.reduce((a,b)=>a+b,0)};"
 new="if(spec.type==='sum'){let exact=false;try{exact=Boolean(SEVAGO_NUMBER.resolve({...col,numberFormat:col.numberFormat||{}}).semantic);}catch{}if(exact)return {value:SEVAGO_NUMBER.aggregate(values,'sum',{exact:true})};return {value:nums.reduce((a,b)=>a+b,0)};}"
 if new not in app:assert app.count(old)==1;app=app.replace(old,new,1)
 payload='/* BEGIN NUMERIC STD JS */\n'+(ROOT/'src/modules/numeric-demo-page.js').read_text()+'\n'+(HERE/'numeric_demo.js').read_text()+'/* END NUMERIC STD JS */';assert '</script' not in payload.lower()
 at=app.rindex('</script>');app=app[:at]+payload+app[at:]
 css='/* BEGIN NUMERIC STD CSS */'+'\n'.join([(ROOT/'src/shared-number-format.css').read_text(),(ROOT/'src/shared-form-fields.css').read_text(),(ROOT/'src/modules/numeric-demo.css').read_text()])+'\n#hf-numeric{position:fixed;inset:56px 0 0 220px;z-index:50;display:flex;flex-direction:column;box-sizing:border-box;padding:0 8px 8px;background:#f5f6f7;min-width:0;overflow:auto}body:has(.workspace .ss-collapsed) #hf-numeric{left:56px}@media(max-width:700px){#hf-numeric{left:0}}\n/* END NUMERIC STD CSS */'
 app=app.replace('</style>',css+'</style>',1);extra=sections();specs=catalog('components.txt');index={c['id']:i for i,c in enumerate(meta['components'])}
 # F-04 keeps its cards and sections; it gains the new number cards and one STD-NUM-001 section.
 c=meta['components'][index['F-04']];s=specs['F-04'];c.update(desc=' '.join(s['d']),variants=s['v'])
 spec=next(x for x in c['sections'] if x.get('fields') is not None);have={x['id'] for x in spec['fields']}
 spec['fields']+=[x for x in form_fields() if x['page']=='F-04' and x['id'] not in have]
 c['sections']=[x for x in c['sections'] if x.get('title')!=F04['title']]+[F04]
 for id in NEW:
  entry=item(id,specs[id]);entry['sections']=extra[id]
  if id in index:meta['components'][index[id]]=entry
  else:meta['components'].append(entry)
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 after=[x['id'] for x in meta['components']+meta['features']];assert len(after)==len(set(after)) and set(before)<=set(after)
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==set(NEW);meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 # Section type "nlive": buttons that open a tab of the real Numeric Components page.
 old=":s.live?liveCard(s):";new=":s.nlive?numLive(s):s.live?liveCard(s):"
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 html=remove_block(html,'/* BEGIN NUMERIC STD RUNNER */','/* END NUMERIC STD RUNNER */\n')
 action="/* BEGIN NUMERIC STD RUNNER */\n"+"""actions.numeric=async view=>{const w=frame.contentWindow;if(w.HF_NUMERIC)w.HF_NUMERIC.show(view);else w.HF_NUMERIC=w.SEVAGO_NUMERIC_HANDOFF.mount(view);await wait(view==='tables'?600:160);return w.HF_NUMERIC.element.querySelector(`[data-nmd-view="${view}"]`)||w.HF_NUMERIC.element;};
const numLive=s=>`<h2>${esc(s.title)}</h2><p class="lead">${esc(s.intro)}</p><p>${s.nlive.map(([view,label])=>`<button class="btn" data-nmgo="${esc(view)}">${esc(label)}</button>`).join(' ')}</p>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-nmgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.numeric(b.dataset.nmgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END NUMERIC STD RUNNER */
"""
 assert html.count('let runToken=0;')==1;html=html.replace('let runToken=0;',action+'let runToken=0;',1)
 cleanup="w.HF_NUMERIC?.destroy();w.HF_NUMERIC=null;";anchor=" const old=d.getElementById('hf-sidebar');"
 if cleanup not in html:assert html.count(anchor)==1;html=html.replace(anchor,' '+cleanup+'\n'+anchor,1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'replaced':MODULES,'kept_ids':len(before),'total_ids':len(after)}))
if __name__=='__main__':main()
