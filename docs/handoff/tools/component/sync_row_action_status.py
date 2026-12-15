#!/usr/bin/env python3
"""Sync only Row Actions by status (C-08 / ADV-06) into an existing Component Handoff."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import HERE,unpack,catalog
FIELDS={'components':('C-08','components.txt',{'variants':'v','rules':'r','accept':'a'}),'features':('ADV-06','features.txt',{'flow':'f','rules':'r','accept':'a'})}

def patch(app):
    for old,new in json.loads((HERE/'row_action_status_patches.json').read_text()):
        if new in app:continue
        assert app.count(old)==(2 if old.startswith('.') else 1),('Unexpected demo source',app.count(old),old[:80]);app=app.replace(old,new)
    return app

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
    html=args.file.read_text();meta,app,ms,aps=unpack(html);ids=[x['id'] for x in meta['components']+meta['features']];assert len(ids)==len(set(ids));app=patch(app)
    for group,(id,file,fields) in FIELDS.items():
        item=next(x for x in meta[group] if x['id']==id);source=catalog(file)[id]
        for name,key in fields.items():
            assert type(item[name]) is type(source[key]),(id,name);item[name]=source[key]
    meta['hash']=hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        data=json.loads(args.measurements.read_text());assert data['hash']==meta['hash'] and set(data['items'])=={'C-08'};meta['measurements'].update(data['items'])
    for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
    args.file.write_text(html);print(json.dumps({'hash':meta['hash'],'preserved_ids':len(ids),'measured':bool(args.measurements)}))
if __name__=='__main__':main()
