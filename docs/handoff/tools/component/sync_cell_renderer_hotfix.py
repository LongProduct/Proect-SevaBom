#!/usr/bin/env python3
"""Sync only the C-06 / D-15 specification text for the Shared Cell Renderer hotfix.
The embedded demo app, IDs, anchors and measurements stay byte-identical: cell UI is unchanged."""
from pathlib import Path
import argparse,json
from sync_layout_hotfix import unpack,catalog
FIELDS={'C-06':{'anatomy':'n','rules':'r','accept':'a'},'D-15':{'rules':'r','accept':'a'}}

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);args=p.parse_args()
    html=args.file.read_text();meta,app,(start,end),_=unpack(html)
    ids=[x['id'] for x in meta['components']+meta['features']];assert len(ids)==len(set(ids))
    source=catalog('components.txt');seen=[]
    for item in meta['components']:
        for name,key in FIELDS.get(item['id'],{}).items():
            assert type(item[name]) is type(source[item['id']][key]),(item['id'],name);item[name]=source[item['id']][key]
        if item['id'] in FIELDS:seen.append(item['id'])
    assert sorted(seen)==sorted(FIELDS)
    html=html[:start]+json.dumps(meta,ensure_ascii=False).replace('</','<\\/')+html[end:]
    args.file.write_text(html);print(json.dumps({'components':seen,'preserved_ids':len(ids),'app_hash':meta['hash']}))
if __name__=='__main__':main()
