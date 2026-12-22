#!/usr/bin/env python3
"""Keyboard Shortcuts (2026-12-22) for one existing Component Handoff.

Extends D-01 Button and A-10 Business Action Group, adds G-01…G-03 and extends the existing
"Phím tắt" view (Master Table keys kept). Every other ID, anchor, measurement and the embedded
application version are preserved.
  python3 sync_keyboard_shortcuts.py FILE
  node measure-keyboard-shortcuts.cjs FILE /tmp/keys.json
  python3 sync_keyboard_shortcuts.py FILE --measurements /tmp/keys.json
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
NEW=['G-01','G-02','G-03'];EXTENDED=['D-01','A-10']
UPDATE='2026-12-22 — Keyboard Shortcuts: Shortcut Badge trên Button, phạm vi phím, Bottom Action Bar'
def remove_block(s,start,end):
 if start not in s:return s
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+s[b:]

MAPPING=[['F2','Thêm mới','Page','Page Header Primary'],['F4','Chỉnh sửa','Page','Page Header / Record View, khi có đúng một bản ghi đủ điều kiện'],['F8 (Ctrl/⌘ + S)','Lưu / Xác nhận','Form, Modal','Bottom Action Bar, nút xác nhận trong hộp thoại'],['Esc','Đóng / Hủy / Quay lại','Modal → Field → Form','Lớp trên cùng trước; trong field: rời field trước'],['Ctrl/⌘ + Enter','Thêm dòng','Table','Editable Detail Table, focus trong bảng'],['Ctrl/⌘ + C / V','Sao chép / Dán','Table, Form','Hành vi gốc; Master Table giữ copy riêng'],['Tab / Shift + Tab','Field tiếp theo / trước','Form','Hành vi gốc, không gán'],['Enter','Xác nhận giá trị','Field','Hành vi gốc của trường']]
STATES=[['Default','Badge hiện, phím chạy'],['Hover / Focus','Theo Button; badge không đổi'],['Disabled','Badge mờ theo Button; phím bị chặn, báo lý do'],['Loading (aria-busy)','Phím bị chặn, không chạy lại'],['Không có quyền','Phím bị chặn: "Không có quyền thực hiện."'],['Ẩn / ngoài lớp đang mở','Phím không tìm thấy Button']]
RESPONSIVE=[['Desktop 1440px','Badge hiện; Button giữ 32px'],['Tablet 1024 / 768px có bàn phím','Như Desktop; action vào Overflow vẫn chạy bằng phím, badge căn phải trong menu'],['Tablet / điện thoại chỉ cảm ứng','Ẩn badge (hover: none, pointer: coarse); chạm vẫn chạy action'],['Không có bàn phím vật lý','Mọi action vẫn có nút bấm; phím tắt chỉ là lối tắt']]
def live(title,cards):return dict(title=title,intro='Mở Keyboard Shortcuts Demo thật trong khung phía trên. Bấm vào khung rồi thử phím.',live=cards)
def status(rows):return dict(title='Implementation Status',head=['Phần','Trạng thái','Ghi chú'],rows=rows)
def sections():
 return {
 'D-01':[live('Button / Shortcut · Live Preview',[['buttons','Primary, Secondary, Icon, Disabled, Loading'],['conflict','Shortcut Conflict']]),
  dict(title='Button / Shortcut · Anatomy & Spacing',head=['Phần','Quy chuẩn'],rows=[['Cấu trúc','Leading Icon 16px → Label → Shortcut Badge'],['Shortcut Badge','Cao 18px, rộng tối thiểu 18px, padding 0 4px, radius 3px'],['Chữ badge','Inter 10px / 18px, weight 500, số tabular'],['Khoảng cách','8px từ Label tới badge'],['Primary','Nền rgba(255,255,255,.16), chữ #FFFFFF'],['Secondary','Nền #EEF0EF, chữ #4F5655'],['Button','Giữ nguyên 32px, padding và radius; badge không đổi kích thước Button']]),
  dict(title='Button / Shortcut · Properties',head=['Thuộc tính','Kiểu','Tác dụng'],rows=[['shortcut (data-shortcut)','string','Phím, nhiều phím cách nhau bằng dấu cách: "F8 Mod+S". Mod = Ctrl (Windows) / ⌘ (macOS)'],['shortcutLabel (data-shortcut-label)','string','Chữ trên badge, mặc định tự tạo: F2, Esc, Ctrl + Enter, ⌘ + Enter'],['showShortcut (data-show-shortcut)','boolean','false: phím vẫn chạy, ẩn badge'],['tooltip (data-tooltip)','string','Tooltip; phím được thêm vào: "Lưu (F8)"'],['scope (data-shortcut-scope)','global | page | form | table | modal | field','Mặc định suy ra từ vị trí Button'],['allowed','hàm','Trả false: phím bị chặn vì không có quyền'],['aria-keyshortcuts','tự động','Ví dụ "F8 Control+S"'],['data-disabled-reason','string','Lý do hiển thị khi phím bị chặn vì Disabled']]),
  dict(title='Button / Shortcut · States',head=['Trạng thái','Hành vi'],rows=STATES),
  dict(title='Button / Shortcut · Responsive Behavior',head=['Màn hình','Hành vi'],rows=RESPONSIVE),
  status([['Shared Button (SEVAGO_RECORD.button, mọi <button data-shortcut>)','EXISTING','Không tạo hệ thống Button mới'],['Icon Button','EXISTING','Không có badge; phím trong Tooltip'],['Module nghiệp vụ','PARTIAL','Chỉ gắn khi action có thật: Master Record, Editable Table, Bag (Thêm Bag F2, đang Disabled)']])],
 'A-10':[live('Page Header / Action · Live Preview',[['top','Thêm mới [F2], Chỉnh sửa [F4]']]),
  dict(title='Page Header / Action · Keyboard Mapping',head=['Phím','Action','Điều kiện'],rows=[['F2','Thêm mới (Primary)','Action hiển thị, không Disabled; không đang gõ; focus không ở trong Master Table'],['F4','Chỉnh sửa','Có đúng một bản ghi được chọn và có quyền'],['Overflow','Action trong menu … vẫn chạy bằng phím','Badge căn phải trong menu']]),
  dict(title='Page Header / Action · Interaction Rules',items=['Phím gọi click() của chính Button trên Page Header.','Master Table chạy trong iframe riêng: F2 / F4 trong bảng chỉ hiện thông báo chỉ xem, không chạy action của trang.','Có hộp thoại mở: F2 / F4 không chạy.','Đổi trang: Button cũ bị gỡ nên phím cũ tự hết.']),
  status([['Master Record Demo · Thêm mới F2','EXISTING',''],['Keyboard Shortcuts Demo · F2 / F4','EXISTING','Dữ liệu Mock'],['Bag · Thêm Bag F2','PARTIAL','Nút đang Disabled vì chưa có luồng tạo Bag'],['Master Table Demo','EXISTING','Primary là Demo Controls, không gắn phím']])],
 'G-01':[live('Live Preview',[['list','Danh sách phím tắt'],['modal','Modal Scope'],['focus','Keyboard Focus'],['conflict','Shortcut Conflict'],['device','Desktop / Tablet']]),
  dict(title='Keyboard Mapping',head=['Phím','Action','Phạm vi','Vị trí'],rows=MAPPING),
  dict(title='Thứ tự ưu tiên phạm vi',head=['Thứ tự','Phạm vi','Khi nào active'],rows=[['1','Modal / Popup','Có dialog, popover hoặc dropdown đang mở: chỉ lớp trên cùng'],['2','Field','Focus trong field'],['3','Table','Focus trong Editable Table'],['4','Form','Focus trong form hoặc ngoài mọi form'],['5','Page','Không đang gõ'],['6','Global','Không đang gõ']]),
  dict(title='Phím không được gán',head=['Phím','Lý do'],rows=[['F1, F3, F5, F6, F7, F10, F11, F12','Trình duyệt: trợ giúp, tìm, tải lại, thanh địa chỉ, caret, menu, toàn màn hình, DevTools'],['Ctrl/⌘ + W, T, N, R, L, D, P, F, H, Q, Tab','Tab, cửa sổ, in, tìm, lịch sử, thoát'],['Alt + F4','Windows: đóng cửa sổ'],['Ctrl/⌘ + C, V, X, A, Z','Thao tác soạn thảo gốc'],['Tab, Enter, phím ký tự','Điều hướng và gõ chữ']]),
  dict(title='States',head=['Trạng thái','Hành vi'],rows=STATES),
  dict(title='Responsive Behavior',head=['Màn hình','Hành vi'],rows=RESPONSIVE),
  status([['Bộ quản lý SEVAGO_SHORTCUTS','EXISTING','src/shared-shortcuts.js'],['Modal Portal chuyển phím vào bộ quản lý','EXISTING',''],['Kiểm thử trình duyệt','PARTIAL','Đã chạy trên Chrome (macOS). Safari, Edge, Windows: đối chiếu danh sách phím dành riêng, chưa chạy thật'],['IME tiếng Việt','PARTIAL','Kiểm thử bằng sự kiện composition mô phỏng']])],
 'G-02':[live('Live Preview',[['record','Bottom Action Bar: Hủy [Esc] — Lưu [F8]']]),
  dict(title='Anatomy & Spacing',head=['Phần','Quy chuẩn'],rows=[['Bố cục','Full page; Page Header có Back + Title; Bottom Action Bar cố định cuối trang'],['Thứ tự','Hủy (Secondary) → Lưu (Primary), căn phải'],['Button','32px, badge theo Button / Shortcut'],['Ví dụ','Hủy [Esc] — Lưu [F8]; View: Chỉnh sửa [F4]']]),
  dict(title='Keyboard Mapping',head=['Phím','Action','Ghi chú'],rows=[['F8, Ctrl/⌘ + S','Lưu / Tạo mới','Validation chạy trước; lỗi đưa focus về field đầu tiên'],['Esc (đang trong field)','Rời field',''],['Esc','Hủy','Có thay đổi: hỏi xác nhận'],['Esc (hộp xác nhận)','Đóng hộp xác nhận','Không rời trang'],['F4 (View)','Chỉnh sửa',''],['Esc (View)','Quay lại danh sách','']]),
  dict(title='Properties',head=['Thuộc tính','Tác dụng'],rows=[['SEVAGO_RECORD.button(label, icon, primary, options)','options = shortcut, shortcutLabel, showShortcut, tooltip, scope, allowed'],['actions[].shortcut','Phím của action trong Record View'],['setBusy','Lưu chuyển Loading; phím bị chặn tới khi xong']]),
  dict(title='Responsive Behavior',head=['Màn hình','Hành vi'],rows=[['Desktop / Tablet','Bottom Action Bar cố định cuối trang; nút không xuống dòng'],['Cảm ứng','Ẩn badge, chạm vẫn chạy']]),
  status([['Master Record Engine (mọi trang Record)','EXISTING','Thay listener Ctrl + S riêng bằng bộ quản lý chung'],['Handoff demo','EXISTING','Thẻ editor của Keyboard Shortcuts Demo dùng cùng Button; trang Master Record đầy đủ ở ứng dụng (Master Record Demo)']])],
 'G-03':[live('Live Preview',[['table','Editable Table: Thêm dòng [Ctrl/⌘ + Enter]']]),
  dict(title='Anatomy & Spacing',head=['Phần','Quy chuẩn'],rows=[['Tiêu đề','Tên bảng bên trái, Thêm dòng (Secondary + badge) bên phải'],['Dòng','Field 32px trong ô; Thao tác xóa ở cột cuối'],['Badge','Ctrl + Enter (Windows) / ⌘ + Enter (macOS)']]),
  dict(title='Keyboard Mapping',head=['Phím','Kết quả'],rows=[['Ctrl/⌘ + Enter','Thêm dòng, focus vào ô đầu của dòng mới'],['Tab / Shift + Tab','Ô tiếp theo / trước'],['Enter','Xác nhận giá trị trong ô'],['Ctrl/⌘ + C / V','Sao chép / dán của trường'],['Esc','Đóng lớp nổi của trường; không xóa dòng']]),
  dict(title='Properties',head=['Thuộc tính','Tác dụng'],rows=[['SEVAGO_EDITABLE_LINES.create(...)','Nút Thêm dòng có sẵn data-shortcut="Mod+Enter"'],['readOnly','Không có nút, phím không chạy'],['data-shortcut-table','Đánh dấu vùng bảng tùy chỉnh làm phạm vi Table']]),
  dict(title='Responsive Behavior',head=['Màn hình','Hành vi'],rows=[['Desktop / Tablet','Bảng cuộn ngang bên trong khi hẹp; nút giữ 32px'],['Cảm ứng','Ẩn badge, chạm Thêm dòng']]),
  status([['Editable Lines (Master Record)','EXISTING',''],['Master Table','EXISTING','Chỉ đọc; không thêm dòng, phím riêng giữ nguyên']])],
 }
KEYS_APP="""function KEYS_APP(){return `<p class="lead">Phím tắt dùng chung cho toàn SEVAGO (${link('G-01')}). Phím chạy đúng Button đang hiển thị và đủ điều kiện; chuột và cảm ứng luôn dùng được.</p><h2>Phím tắt ứng dụng</h2>${table(['Phím','Action','Phạm vi','Vị trí'],KEYS_MAP.map(r=>r.map(esc)))}<h2>Quy tắc</h2><ul>${['Ưu tiên: Modal / Popup → Field → Table → Form → Page → Global.','Đang gõ: F2, F4 không chạy. Đang gõ tiếng Việt (IME): không phím nào chạy.','Disabled, Loading, không có quyền: phím bị chặn. Giữ phím không lặp lại.','Có hộp thoại mở: chỉ phím trong hộp thoại chạy. Esc đóng từng lớp và trả focus về chỗ mở.','Master Table chỉ đọc giữ nguyên phím riêng bên dưới; F2 / F4 trong bảng không chạy action của trang.'].map(t=>`<li>${esc(t)}</li>`).join('')}</ul><p>${[['D-01','Button / Shortcut'],['A-10','Page Header / Action'],['G-02','Master Record / Bottom Action Bar'],['G-03','Editable Table']].map(([id,t])=>link(id)+' '+esc(t)).join(' · ')}</p><h2>Master Table</h2>`;}"""
def item(id,spec):
 line=next(x for x in (HERE/'components.txt').read_text().splitlines() if x.startswith('@'+id+'|'));v=line[1:].split('|')
 pairs=lambda key:[dict(zip(('label','target'),x.split('=',1))) for x in spec.get(key,[])]
 return dict(id=id,kind='component',group=v[1],name=v[2],priority=v[3],scenario=v[4].split('/'),desc=' '.join(spec['d']),source=v[5],deps=[],anatomy=spec.get('n',[]),measure=pairs('m'),states=pairs('s'),variants=spec.get('v',[]),flow=spec.get('f',[]),rules=spec.get('r',[]),edges=spec.get('e',[]),accept=spec.get('a',[]),ops=spec.get('x',[]),compare='',status='EXISTING',limit='')
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html);source=(ROOT/'index.html').read_text();before=[x['id'] for x in meta['components']+meta['features']]
 for s,e in [('/* BEGIN KEYBOARD SHORTCUTS JS */','/* END KEYBOARD SHORTCUTS JS */'),('/* BEGIN KEYBOARD SHORTCUTS CSS */','/* END KEYBOARD SHORTCUTS CSS */')]:app=remove_block(app,s,e)
 a=app.index('const SEVAGO_ICON_DATA=');b=app.index('const SHELL_ASSETS=',a);x=source.index('const SEVAGO_ICON_DATA=');y=source.index('const SHELL_ASSETS=',x);app=app[:a]+source[x:y]+app[b:]
 # Modal Portal forwards dialog keys to the shortcut manager: replace that module in place.
 text=(ROOT/'src/shared-modal-portal.js').read_text().strip();a=app.index('/* Shared top-document native dialog lifecycle');b=app.index('})();',app.index('window.SEVAGO_MODAL_PORTAL=',a))+5;app=app[:a]+text+app[b:]
 # Editable Lines gains the Thêm dòng shortcut: replace that module in place.
 text=(ROOT/'src/shared-editable-lines.js').read_text().strip();a=app.index('/* Configured form-only line editor');b=app.index('})();',app.index('window.SEVAGO_EDITABLE_LINES=',a))+5;app=app[:a]+text+app[b:]
 js=['src/shared-shortcuts.js']+(['src/shared-record.js'] if 'window.SEVAGO_RECORD=' not in app else [])+['src/modules/shortcuts-demo-page.js']
 payload='/* BEGIN KEYBOARD SHORTCUTS JS */\n'+'\n'.join((ROOT/f).read_text() for f in js)+'\n'+(HERE/'keyboard_shortcuts_demo.js').read_text()+'/* END KEYBOARD SHORTCUTS JS */';assert '</script' not in payload.lower()
 at=app.rindex('</script>');app=app[:at]+payload+app[at:]
 css='/* BEGIN KEYBOARD SHORTCUTS CSS */'+'\n'.join([(ROOT/'src/shared-shortcuts.css').read_text(),(ROOT/'src/shared-record.css').read_text() if '.sevago-record-layout' not in app else '',(ROOT/'src/modules/shortcuts-demo.css').read_text()])+'\n#hf-shortcuts{position:fixed;inset:56px 0 0 220px;z-index:50;display:flex;flex-direction:column;box-sizing:border-box;padding:0 8px 8px;background:#f5f6f7;color:#303434;min-width:0;overflow:auto}body:has(.workspace .ss-collapsed) #hf-shortcuts{left:56px}@media(max-width:700px){#hf-shortcuts{left:0}}\n/* END KEYBOARD SHORTCUTS CSS */'
 app=app.replace('</style>',css+'</style>',1);extra=sections();specs=catalog('components.txt');index={c['id']:i for i,c in enumerate(meta['components'])}
 for id in EXTENDED:
  c=meta['components'][index[id]];s=specs[id];c.update(desc=' '.join(s['d']),anatomy=s['n'],variants=s['v'],rules=s['r'],accept=s['a'],sections=extra[id])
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
 # Section type "live": buttons that open a card of the real demo.
 old=":s.fields?`<h2>";new=":s.live?liveCard(s):s.fields?`<h2>"
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 # The existing "Phím tắt" view gains the application shortcuts; Master Table keys stay below.
 old="keys:()=>`<h1>Phím tắt và thao tác chuột</h1>${table(";new="keys:()=>`<h1>Phím tắt và thao tác chuột</h1>${KEYS_APP()}${table("
 if new not in html:assert html.count(old)==1;html=html.replace(old,new,1)
 html=remove_block(html,'/* BEGIN KEYBOARD SHORTCUTS RUNNER */','/* END KEYBOARD SHORTCUTS RUNNER */\n')
 action="/* BEGIN KEYBOARD SHORTCUTS RUNNER */\n"+"""actions.shortcuts=async card=>{const w=frame.contentWindow;w.HF_SHORTCUTS?.destroy();w.HF_SHORTCUTS=w.SEVAGO_SHORTCUTS_HANDOFF.mount(card);await wait(120);const el=w.HF_SHORTCUTS.element;return card==='top'?el.querySelector('.sevago-page-actions')||el:el;};
actions.kscroll=async sel=>{const el=await locate('a:'+sel);el.scrollIntoView({block:'center'});await wait(80);return el;};
const KEYS_MAP="""+json.dumps(MAPPING,ensure_ascii=False)+""";
"""+KEYS_APP+"""
const liveCard=s=>`<h2>${esc(s.title)}</h2><p class="lead">${esc(s.intro)}</p><p>${s.live.map(([card,label])=>`<button class="btn" data-ksgo="${esc(card)}">${esc(label)}</button>`).join(' ')}</p>`;
$('doc').addEventListener('click',async e=>{const b=e.target.closest('[data-ksgo]');if(!b)return;try{await ready;runToken++;$('spot').hidden=true;const el=await actions.shortcuts(b.dataset.ksgo);if(el){await wait(120);spotlight(el);}}catch(x){note(x.message);}});
/* END KEYBOARD SHORTCUTS RUNNER */
"""
 assert html.count('let runToken=0;')==1;html=html.replace('let runToken=0;',action+'let runToken=0;',1)
 cleanup="w.HF_SHORTCUTS?.destroy();w.HF_SHORTCUTS=null;";anchor=" const old=d.getElementById('hf-sidebar');"
 if cleanup not in html:assert html.count(anchor)==1;html=html.replace(anchor,' '+cleanup+'\n'+anchor,1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'injected':js,'kept_ids':len(before),'total_ids':len(after)}))
if __name__=='__main__':main()
