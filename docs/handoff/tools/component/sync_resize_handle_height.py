#!/usr/bin/env python3
"""Synchronize only full-cell resize CSS and existing C-03/C-04/COL-02 metadata."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
IDS={'C-03','C-04'}
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html)
 old='.resize-handle{position:absolute;right:0;top:0;width:7px;height:36px;';new=old.replace('height:36px','height:calc(100% + 1px)')
 assert app.count(old)+app.count(new)==2,'Unexpected resize CSS; refuse unrelated modifications'
 app=app.replace(old,new)
 specs=catalog('components.txt')
 for item in meta['components']:
  if item['id'] in IDS:
   for field,key in [('rules','r'),('accept','a'),('measure','m'),('states','s'),('variants','v')]:
    rows=specs[item['id']][key];item[field]=[dict(zip(('label','target'),v.split('=',1))) for v in rows] if key in ['m','s'] else rows
 for item in meta['features']:
  if item['id']=='COL-02':
   for field,key in [('rules','r'),('accept','a')]:item[field]=catalog('features.txt')['COL-02'][key]
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==IDS;meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS),'feature':'COL-02'}))
if __name__=='__main__':main()
