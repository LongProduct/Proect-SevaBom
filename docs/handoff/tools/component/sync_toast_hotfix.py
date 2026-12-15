#!/usr/bin/env python3
"""Focused Shared Toast sync: D-14 + SEL-106 only; preserve embedded app/other sections."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]
HERE=Path(__file__).resolve().parent
RUNNER="""/* BEGIN SHARED TOAST RUNNER */
actions.toast=async()=>{frame.contentWindow.HF_TOAST=frame.contentWindow.SEVAGO_TOAST_HANDOFF.mount();return frame.contentDocument.querySelector('.sevago-toast');};
/* END SHARED TOAST RUNNER */"""
CLEANUP="w.HF_TOAST?.destroy();w.HF_TOAST=null;w.SEVAGO_TOAST?.clear();"

def block(text,start,end,content,anchor):
    value=start+'\n'+content+'\n'+end
    if start in text:
        a=text.index(start);b=text.index(end,a)+len(end)
        return text[:a]+value+text[b:]
    assert anchor in text
    return text.replace(anchor,value+'\n'+anchor,1)

def patch(app):
    old="let toastTimer;\nfunction toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3200);}"
    new="function toast(message,type='info'){return globalThis.SEVAGO_TOAST.show(message,{type,owner:document});}"
    assert old in app or new in app,'Unknown legacy Toast implementation'
    app=app.replace(old,new).replace("clearTimeout(toastTimer);$('#toast').hidden=true;","globalThis.SEVAGO_TOAST.clear({owner:document});")
    for message in ['Đã sao chép.','Đã cập nhật chế độ xem.','Đã đặt chế độ xem mặc định cá nhân.','Đã lưu tại Detail · Dữ liệu local.','Đã cập nhật dữ liệu.']:
        app=app.replace("toast('"+message+"')","toast('"+message+"','success')")
    for message in ['Không thể lưu: dung lượng trình duyệt không đủ.','Không thể lưu dữ liệu local. Hãy xuất dữ liệu trước.']:
        app=app.replace("toast('"+message+"')","toast('"+message+"','error')")
    app=app.replace("toast('Đồng bộ chế độ xem thất bại: '+error.message)","toast('Đồng bộ chế độ xem thất bại: '+error.message,'error')").replace("toast('Không thể lưu chế độ xem: '+error.message)","toast('Không thể lưu chế độ xem: '+error.message,'error')").replace("toast('Không thể làm mới: '+refreshError+'. Dữ liệu trước được giữ nguyên.')","toast('Không thể làm mới: '+refreshError+'. Dữ liệu trước được giữ nguyên.','error')")
    for message in ['Lựa chọn không còn hợp lệ.','Không được phép sửa bản ghi này.','Mã và tên/nguồn là bắt buộc.','Mã bản ghi đã tồn tại.','Số lượng phải là số nguyên từ 0 đến 1.000.000.','Chỉ Admin cấu hình quy tắc tô màu trong mô phỏng.']:
        app=app.replace("toast('"+message+"')","toast('"+message+"','warning')")
    for a,b in [("giá trị trùng`:''}.`)","giá trị trùng`:''}.`,'success')"),("Order · Mô phỏng local.`)","Order · Mô phỏng local.`,'success')"),("· ${cols.length} cột.`)","· ${cols.length} cột.`,'success')")]:app=app.replace(a,b)
    app=block(app,'/* BEGIN SHARED TOAST CSS */','/* END SHARED TOAST CSS */',(ROOT/'src/shared-toast.css').read_text(),'</style>')
    # Define the service before existing bootstrap; icons resolve lazily on show.
    marker='/* BEGIN SHARED TOAST JS */'
    if marker in app:
        app=block(app,marker,'/* END SHARED TOAST JS */',(ROOT/'src/shared-toast.js').read_text()+'\n'+(HERE/'toast_demo.js').read_text(),'</script>')
    else:app=app.replace('<script>','<script>\n'+marker+'\n'+(ROOT/'src/shared-toast.js').read_text()+'\n'+(HERE/'toast_demo.js').read_text()+'\n/* END SHARED TOAST JS */\n',1)
    return app

def runner(html):
    if '/* BEGIN SHARED TOAST RUNNER */' in html:
        html=re.sub(r'/\* BEGIN SHARED TOAST RUNNER \*/.*?/\* END SHARED TOAST RUNNER \*/',RUNNER,html,flags=re.S)
    else:html=html.replace('let runToken=0;',RUNNER+'\nlet runToken=0;',1)
    if CLEANUP not in html:html=html.replace("$('spot').hidden=true;\n", "$('spot').hidden=true;\n "+CLEANUP+'\n',1)
    return html

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);p.add_argument('--template',action='store_true');args=p.parse_args()
    if args.template:
        args.file.write_text(runner(args.file.read_text()));return
    html=args.file.read_text();meta,app,ms,aps=unpack(html);ids=[x['id'] for x in meta['components']+meta['features']];assert len(ids)==len(set(ids));app=patch(app)
    for name,id in [('components','D-14'),('features','SEL-106')]:
        spec=catalog('components.txt' if name=='components' else 'features.txt')[id];item=next(x for x in meta[name] if x['id']==id)
        if id=='D-14':
            for field,k in [('desc','d'),('anatomy','n'),('states','s'),('variants','v'),('rules','r'),('accept','a'),('ops','x')]:item[field]=spec[k][0] if k=='d' else spec[k]
            item['states']=[dict(zip(('label','target'),v.split('=',1))) for v in spec['s']]
            item['source']='src/shared-toast.js, src/shared-toast.css, src/grid.js'
            item['measure']=[dict(zip(('label','target'),v.split('=',1))) for v in spec['m']]
        else:item['accept']=spec['a']
    meta['hash']=hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        data=json.loads(args.measurements.read_text());assert data['hash']==meta['hash'] and set(data['items'])=={'D-14'};meta['measurements'].update(data['items'])
    for (a,b),v in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:a]+v+html[b:]
    args.file.write_text(runner(html));print(json.dumps({'hash':meta['hash'],'component':'D-14','feature':'SEL-106','preserved_ids':len(ids)}))
if __name__=='__main__':main()
