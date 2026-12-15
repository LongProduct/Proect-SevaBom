#!/usr/bin/env python3
"""Synchronize only interactive icon assets/bindings and existing affected catalog IDs."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]
HERE=Path(__file__).resolve().parent
IDS={'C-01','C-03','C-14','C-15','C-21','B-04','B-05','B-06','D-17'}

def patch_app(app):
    current=(ROOT/'index.html').read_text()
    start=app.index('const SEVAGO_ICON_DATA=');end=app.index('const SHELL_ASSETS=',start)
    a=current.index('const SEVAGO_ICON_DATA=');b=current.index('const SHELL_ASSETS=',a)
    app=app[:start]+current[a:b]+app[end:]
    patches=json.loads((HERE/'icon_state_hotfix372_patches.json').read_text())
    for p in patches:
        if p['new'] in app:continue
        if app.count(p['old'])!=1:raise ValueError('Unexpected icon consumer source: '+p['source']+' '+p['old'][:100])
        app=app.replace(p['old'],p['new'],1)
    return app

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
    html=args.file.read_text();meta,app,ms,aps=unpack(html);app=patch_app(app)
    specs=catalog('components.txt');features=catalog('features.txt')
    for item in meta['components']:
        if item['id'] in IDS:
            for field,key in [('rules','r'),('accept','a'),('variants','v')]:
                if key in specs[item['id']]:item[field]=specs[item['id']][key]
    for item in meta['features']:
        if item['id']=='COL-05':item['accept']=features['COL-05']['a']
    meta['hash']=hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==IDS
        meta['measurements'].update(measured['items'])
    for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
    args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS)}))
if __name__=='__main__':main()
