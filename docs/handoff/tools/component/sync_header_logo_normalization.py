#!/usr/bin/env python3
"""Synchronize Header-only normalized assets and A-02/A-03; preserve original Launcher data."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack,catalog
from sync_header_logo_hotfix import patch as patch_renderer
ROOT=Path(__file__).resolve().parents[4];IDS={'A-02','A-03'}
def patch(app):
 token='const SHELL_ASSETS=';a=app.index(token)+len(token);assets,n=json.JSONDecoder().raw_decode(app[a:]);original={k:v for k,v in assets.items() if not k.startswith('header-')}
 manifest=json.loads((ROOT/'assets/launcher/header/manifest.json').read_text())
 for item in manifest['entries']:
  if item['mode']=='normalized-header':assets['header-'+item['id']]='data:image/svg+xml;base64,'+base64.b64encode((ROOT/item['asset']).read_bytes()).decode()
 assert original=={k:v for k,v in assets.items() if not k.startswith('header-')}
 app=app[:a]+json.dumps(assets,ensure_ascii=False)+app[a+n:]
 return patch_renderer(app)
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args();html=args.file.read_text();meta,app,ms,aps=unpack(html);app=patch(app);spec=catalog('components.txt')
 for item in meta['components']:
  if item['id'] in IDS:
   for field,key in [('rules','r'),('accept','a'),('measure','m'),('variants','v')]:
    rows=spec[item['id']].get(key,[]);item[field]=[dict(zip(('label','target'),v.split('=',1))) for v in rows] if key=='m' else rows
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  m=json.loads(args.measurements.read_text());assert m['hash']==meta['hash'] and set(m['items'])==IDS;meta['measurements'].update(m['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS)}))
if __name__=='__main__':main()
