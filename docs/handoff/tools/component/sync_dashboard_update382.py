#!/usr/bin/env python3
"""Patch only opt-in Dashboard V2 UI/fixture and existing E-01..07 / DASH-01..02 metadata."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
from sync_dashboard_update38 import item
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
IDS={f'E-0{i}' for i in range(1,8)};FEATURES={'DASH-01','DASH-02'}
def patch(app):
 a=app.index('/* BEGIN UPDATE38 DASHBOARD DEPENDENCIES */');start=app.index('/* Reusable Dashboard UI.',a);end=app.index('/* END UPDATE38 DASHBOARD DEPENDENCIES */',start)
 app=app[:start]+(ROOT/'src/shared-dashboard.js').read_text()+'\n'+(HERE/'dashboard_demo.js').read_text()+'\n'+app[end:]
 a=app.index('/* BEGIN UPDATE38 DASHBOARD CSS */')+len('/* BEGIN UPDATE38 DASHBOARD CSS */');end=app.index('\n.date-picker-control{',a)
 app=app[:a]+(ROOT/'src/shared-dashboard.css').read_text().rstrip()+app[end:]
 return app

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args();html=args.file.read_text();meta,app,ms,aps=unpack(html);app=patch(app)
 for name,ids in [('components',IDS),('features',FEATURES)]:
  specs=catalog('components.txt' if name=='components' else 'features.txt')
  for i,old in enumerate(meta[name]):
   if old['id'] in ids:meta[name][i]=item(old['id'],specs[old['id']],'component' if name=='components' else 'feature')
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  m=json.loads(args.measurements.read_text());assert m['hash']==meta['hash'] and set(m['items'])==IDS;meta['measurements'].update(m['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS),'features':sorted(FEATURES)}))
if __name__=='__main__':main()
