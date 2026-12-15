#!/usr/bin/env python3
"""Patch only Shared Icon appearance and two default-color consumer callsites."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]
HERE=Path(__file__).resolve().parent
IDS={'C-01','C-14','D-17'}
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
    html=args.file.read_text();meta,app,ms,aps=unpack(html);source=(ROOT/'index.html').read_text()
    a=app.index('const SEVAGO_ICON_DATA=');b=app.index('const SHELL_ASSETS=',a);x=source.index('const SEVAGO_ICON_DATA=');y=source.index('const SHELL_ASSETS=',x);app=app[:a]+source[x:y]+app[b:]
    for patch in json.loads((HERE/'icon_visual_hotfix373_patches.json').read_text()):
        if patch['new'] in app:continue
        assert app.count(patch['old'])==1,patch['source']
        app=app.replace(patch['old'],patch['new'],1)
    specs=catalog('components.txt')
    for item in meta['components']:
        if item['id'] in IDS:
            for field,key in [('rules','r'),('accept','a')]:item[field]=specs[item['id']][key]
    meta['hash']=hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==IDS
        meta['measurements'].update(measured['items'])
    for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
    args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS)}))
if __name__=='__main__':main()
