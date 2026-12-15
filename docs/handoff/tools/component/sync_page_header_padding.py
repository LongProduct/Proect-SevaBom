#!/usr/bin/env python3
"""Focused common Page Header Hug sizing; preserve each Handoff's app/catalog version."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]
IDS={'A-07',*[f'E-0{i}' for i in range(1,8)]}

def patch(app):
    rule=re.search(r'\.sevago-page-header\{[^{}]+\}',(ROOT/'src/shared-data-page.css').read_text()).group()
    roots=set(re.findall(r'\.sevago-page-header\{[^{}]+\}',app));assert roots,'Shared Page Header not found'
    for old in roots:
        # Modify only size/padding fields; all typography/alignment/gap declarations stay.
        old_props=dict(x.split(':',1) for x in old[old.index('{')+1:-1].split(';') if x)
        new_props=dict(x.split(':',1) for x in rule[rule.index('{')+1:-1].split(';') if x)
        assert {k:v for k,v in old_props.items() if k not in ['height','min-height','flex','padding']}=={k:v for k,v in new_props.items() if k not in ['height','min-height','flex','padding']}
        app=app.replace(old,rule)
    app=re.sub(r'\.sevago-dashboard-page \.sd-page-header\{height:56px;min-height:56px;flex-basis:56px;padding:12px 0\}\n?', '',app)
    app=app.replace('.sd-v2 .sd-page-header{height:auto;min-height:56px;flex-basis:auto;padding:12px 0;gap:12px;flex-wrap:wrap}', '.sd-v2 .sd-page-header{flex-wrap:wrap}')
    app=app.replace('.mr-demo-list>.sevago-page-header,.sevago-record-layout>.sevago-page-header{height:56px;min-height:56px;flex:0 0 56px;padding:12px 0}','')
    return app

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
    html=args.file.read_text();meta,app,ms,aps=unpack(html);before_ids=[x['id'] for x in meta['components']+meta['features']];assert len(before_ids)==len(set(before_ids));app=patch(app)
    components=catalog('components.txt');features=catalog('features.txt')
    for item in meta['components']:
        if item['id']=='A-07':item['rules']=components['A-07']['r'];item['accept']=components['A-07']['a']
        if item['id']=='E-01':item['rules']=components['E-01']['r']
    for item in meta['features']:
        if item['id']=='LAY-04':item['rules']=features['LAY-04']['r']
    meta['hash']=hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        data=json.loads(args.measurements.read_text());assert data['hash']==meta['hash'] and set(data['items'])==IDS;meta['measurements'].update(data['items'])
    for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
    args.file.write_text(html);print(json.dumps({'hash':meta['hash'],'preserved_ids':len(before_ids),'components':['A-07','E-01'],'features':['LAY-04'],'remeasured':sorted(IDS) if args.measurements else []}))
if __name__=='__main__':main()
