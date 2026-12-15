# -*- coding: utf-8 -*-
"""Builds docs/handoff/SEVAGO_COMPONENT_HANDOFF.html. Documentation only: reads the project, embeds the
unmodified index.html and writes one HTML file. Usage: python3 build.py [--measure]
--measure first writes the page without numbers, reads Computed Style from it in Chrome (measure.cjs), then embeds them."""
from pathlib import Path
import base64,datetime,fnmatch,gzip,hashlib,json,re,subprocess,sys
H=Path(__file__).resolve().parent;R=H.parents[3];OUT=R/'docs/handoff/SEVAGO_COMPONENT_HANDOFF.html';AUDIT=H/'measurements.json'
read=lambda p:(R/p).read_text()
split=lambda s:[x.strip() for x in s.split(';;') if x.strip()]

def parse(name,tail):
    items=[]
    for line in (H/name).read_text().splitlines():
        if not line.strip() or line.startswith('#'):continue
        if line.startswith('@'):
            v=line[1:].split('|');items.append(dict(zip(['id','group','name','priority','scenario',tail],v)));continue
        key,value=line.split(' ',1);assert key not in items[-1],(items[-1]['id'],key);items[-1][key]=value
    return items
def entry(x,kind):
    limit=x.get('g','');status=limit.split(':')[0] if limit else 'EXISTING'
    pairs=lambda k:[dict(zip(('label','target'),p.split('=',1))) for p in split(x.get(k,''))]
    return dict(id=x['id'],kind=kind,group=x['group'],name=x['name'],priority=x['priority'],scenario=x['scenario'].split('/'),desc=x['d'],source=x.get('source','src/grid.js'),deps=[d for d in x.get('deps','').split(',') if d],
        anatomy=split(x.get('n','')),measure=pairs('m'),states=pairs('s'),variants=split(x.get('v','')),flow=split(x.get('f','')),rules=split(x.get('r','')),edges=split(x.get('e','')),accept=split(x['a']),ops=split(x.get('x','')),compare=x.get('y',''),
        status='PARTIAL' if status=='BLOCKER' else status,limit=limit)
components=[entry(x,'component') for x in parse('components.txt','source')]
raw=parse('features.txt','deps');features=[entry(x,'feature') for x in raw]

# 35 real renderers. type: (priority, cách hiển thị, giới hạn)
CELLS={
'text':('P0','Một dòng, rút gọn bằng …. Cột khóa chính là link mở chi tiết.',''),'longtext':('P0','Một dòng trong ô; xem đủ, giữ xuống dòng trong Preview.',''),
'number':('P0','Shared Number Format: dấu phẩy hàng nghìn, dấu chấm thập phân;14 preset/precision/unit theo Column Configuration, trailing zero, raw value độc lập.',''),'currency':('P0','Cùng formatter với Number; CURRENCY_VND0 và CURRENCY_USD2 khi khai báo rõ trong Schema; XLSX numeric cells/number masks.',''),
'select':('P0','Một nhãn màu: đỏ, xanh lá, xanh dương hoặc xám theo nội dung.',''),'multiselect':('P1','Nhiều nhãn, phần không vừa gộp thành +N.',''),
'person':('P1','Avatar + [MSNV] - Họ và tên.',''),'group':('P2','Icon nhóm và nhãn xanh.',''),'date':('P0','Icon lịch và ngày dd-mm-yyyy.',''),'datetime':('P1','Icon đồng hồ và dd-mm-yyyy hh:mm.',''),
'checkbox':('P0','Ô Có / Không chỉ xem.',''),'image':('P1','Một ảnh 28px, bấm để xem lớn.','PARTIAL: ảnh lỗi trong ô chưa có hình thay thế.'),
'images':('P2','Hai ảnh 28px và +N.','PARTIAL: luôn hiện 2 ảnh; có 1 ảnh hiện +-1, có 2 ảnh hiện +0; chưa co theo cột.'),'attachment':('P2','Icon tệp và tên tệp, bấm để xem hoặc tải.','PARTIAL: nội dung tệp là dữ liệu Demo.'),
'url':('P2','Icon và địa chỉ, bấm để xem đầy đủ.',''),'email':('P2','Icon và email.',''),'phone':('P2','Icon và số điện thoại, giữ dạng chuỗi.',''),
'barcode':('P1','Icon mã vạch, mã dạng chữ và nút phóng to.','UNVERIFIED: chưa quét bằng thiết bị nhà máy.'),'qrcode':('P1','Như Barcode, phóng to thành QR.','UNVERIFIED: chưa quét bằng thiết bị nhà máy.'),
'formula':('P2','Ký hiệu ƒx và số căn phải.','PARTIAL: chỉ hiển thị kết quả có sẵn, không tính công thức.'),'lookup':('P2','Icon tìm và giá trị tra cứu.','PARTIAL: chỉ hiển thị, không tự tra cứu.'),
'relation':('P2','Link bản ghi liên quan, bấm xem tóm tắt.','PARTIAL: chưa nối quan hệ từ backend.'),'oneway':('P2','Link một chiều.','PARTIAL: chỉ hiển thị.'),'twoway':('P2','Link hai chiều.','PARTIAL: chỉ hiển thị.'),
'progress':('P1','Thanh tiến độ và số phần trăm.',''),'rating':('P2','5 sao chỉ xem.',''),'location':('P2','Icon vị trí và địa điểm.',''),'signature':('P2','Icon và tên người ký.','PARTIAL: chỉ hiển thị chữ, không phải ký điện tử.'),
'flow':('P2','Icon luồng và nhãn bước duyệt.','PARTIAL: chỉ hiển thị, không chạy luồng duyệt.'),'button':('P2','Nút Chi tiết mở bản ghi.','PARTIAL: chưa khóa được theo từng bản ghi; dùng Row Actions khi cần.'),
'numbering':('P2','Mã số dạng code, giữ nguyên chuỗi.',''),'createdby':('P1','Như Person.',''),'modifiedby':('P1','Như Person.',''),'createdtime':('P1','Như DateTime.',''),'modifiedtime':('P1','Như DateTime.','')}
src=read('src/modules/playground-data.js');types=[(m[0],m[1],m[2]) for m in re.findall(r'\["(\w+)", "([^"]+)", "([^"]+)", "\d+"\]',src)]+[(m[0],m[1],m[2]) for m in re.findall(r"types\.push\(\['(\w+)','([^']+)','([^']+)'",src)]
assert {t[0] for t in types}==set(CELLS),set(CELLS)^{t[0] for t in types}
for t,en,vi in types:
    prio,show,limit=CELLS[t];key='c_'+t
    features.append(entry(dict(id='CELL-'+t,group='Bảng · Cell Types',name=f'{en} · {vi}',priority=prio,scenario='cells/all',deps='CORE-02',d=show,
        f=f'Tìm cột "{vi} · {en}" trong Cell Types ;; So dòng có dữ liệu với dòng rỗng ;; Copy ô',r='Chỉ xem, dòng 36px ;; null, undefined, chuỗi rỗng hiển thị — ;; Copy lấy giá trị gốc',e='Giá trị rỗng: mở Cell Types → Empty / Null ;; Cột hẹp 72px ;; Giá trị rất dài',
        a='Hiển thị đúng mô tả ;; Ô rỗng là — ;; Số 0 và false không bị coi là rỗng',x=f'spot t:td[data-key={key}]',**({'g':limit} if limit else {})),'feature'))

missing=[('Time Cell','Chưa có renderer giờ riêng.','P2'),('Duration Cell','Chưa có renderer thời lượng.','P2'),('Multiple Users Cell','Ô Person chỉ hiển thị một người.','P2'),('Icon Cell','Chưa có ô icon tổng quát.','P2'),('Hierarchy Cell','Chưa có ô phân cấp.','P2'),('Tìm kiếm và phân trang từ server','Chưa có Production API; bảng xử lý trên dữ liệu đã tải.','P0')]

# ---- consistency
ids=[x['id'] for x in components+features];assert len(ids)==len(set(ids)),[i for i in ids if ids.count(i)>1]
by={x['id']:x for x in features}
for x in features:
    for d in x['deps']:assert d in by and by[d]['priority']<=x['priority'],('dependency',x['id'],d)
def wave(x,seen=()):
    assert x['id'] not in seen,('cycle',seen);return 1+max([wave(by[d],seen+(x['id'],)) for d in x['deps']] or [0])
for x in features:x['wave']=wave(x)
pg=read('src/modules/playground-page.js');block=pg[pg.index('const scenarios={'):pg.index('const titles=')]
scenarios={g:re.findall(r"\['([^']+)','([^']+)'\]",body) for g,body in re.findall(r"^ (\w+):\[(.*)\],?$",block,re.M)}
for x in components+features:assert x['scenario'][1] in dict(scenarios[x['scenario'][0]]),(x['id'],x['scenario'])
# Every entry of the earlier 318-item audit must be covered.
old=read('docs/handoff/SEVAGO_Master_Table_Handoff.html');i=old.index('const HANDOFF_META=')+19;old_rows=json.JSONDecoder().raw_decode(old[i:].lstrip())[0]['rows']
patterns=[p.strip() for x in raw for p in x.get('k','').split(',') if p.strip()]+['CELL-*','GAP-*','SC-cells-all','SC-cells-basic','SC-cells-advanced','SC-cells-null']
uncovered=[r['id'] for r in old_rows if not any(fnmatch.fnmatchcase(r['id'],p) for p in patterns)];assert not uncovered,uncovered

# Documents that disagree with the running application (measured / read in source during this audit).
diffs=[
['docs/standards/PAGE_REDESIGN_STANDARD.md','Sidebar 240px / 64px','220px / 56px'],['docs/standards/PAGE_REDESIGN_STANDARD.md','Main content padding 0 16px 16px','0 8px 8px'],
['docs/standards/PAGE_REDESIGN_STANDARD.md','Primary Tabs 48px, Secondary Tabs 56px','44px và 48px'],
['docs/master-table/MASTER_TABLE_CHECKLIST.md','P0-09 Quản lý cột: PARTIAL, chưa đổi thứ tự trong panel','Đã có từ UPDATE 27'],
['SEVAGO_Master_Table_Handoff.html · bảng thông số','Sidebar 240 / 64px, Primary 48px, Secondary 56px','220 / 56px, 44px/padding0 12px, 48px'],
['Hộp thoại "Phím tắt và thông tin" (src/grid.js)','Tab di chuyển giữa các ô','Tab rời khỏi bảng; dùng phím mũi tên để di chuyển'],
['docs/standards/UI_SPECIFICATIONS.md · Header','Hiện Dropdown không làm thay đổi bố cục','Độ rộng cột không đổi, nhưng Label co lại và Pin dịch trái (HOTFIX 28.1)']]
tokens=sorted({f'{k}: {v.strip()}' for f in ['backups/figma-v1/styles.css','src/grid.css','src/shell.css'] for rule in re.findall(r':root\{([^}]*)\}',read(f)) for k,v in re.findall(r'(--[\w-]+):([^;]+)',rule)})
updates=re.findall(r'^## (.+)$',read('CHANGELOG.md'),re.M)
# The existing full-build path also supports the new Dashboard sections. Scoped delivery
# updates use sync_dashboard_update38.py to retain unrelated embedded app versions.
app_source=(R/'index.html').read_text()
app_source=app_source.replace('</script>', '\n'+(H/'dashboard_demo.js').read_text()+'\n</script>', 1)
app_source=app_source.replace('</style>', '.sd-handoff-state{display:flex;align-items:center;gap:8px;font-size:11px}.sd-handoff-state select{height:32px;font:inherit;max-width:120px}body:has(.workspace .ss-collapsed) #hf-dashboard{left:56px!important}</style>',1)
app=app_source.encode()
meta=dict(built=datetime.date.today().isoformat(),hash=hashlib.sha256(app).hexdigest(),components=components,features=features,missing=missing,diffs=diffs,tokens=tokens,updates=updates,scenarios=scenarios,measurements={},audited=len(old_rows))
def write():
    safe=json.dumps(meta,ensure_ascii=False).replace('</','<\\/')
    html=(H/'template.html').read_text().replace('/*__META__*/null',safe).replace('__APP__',base64.b64encode(gzip.compress(app,9,mtime=0)).decode());OUT.write_text(html);return len(html)
if '--measure' in sys.argv:write();subprocess.run(['node',str(H/'measure.cjs')],check=True)
audit=json.loads(AUDIT.read_text());assert audit['hash']==meta['hash'],'index.html changed: run with --measure'
meta['measurements']=audit['items'];meta['viewport']=audit['viewport'];size=write()
count=lambda p:sum(x['priority']==p for x in features)
print(json.dumps(dict(file=str(OUT),mb=round(size/1e6,1),components=len(components),features=len(features),P0=count('P0'),P1=count('P1'),P2=count('P2'),component_priority={p:sum(x['priority']==p for x in components) for p in ('P0','P1','P2')},limited=[x['id'] for x in components+features if x['status']!='EXISTING'],missing=len(missing),diffs=len(diffs),accept=sum(len(x['accept']) for x in components+features),audited=len(old_rows)),ensure_ascii=False,indent=1))
