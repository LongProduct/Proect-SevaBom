#!/usr/bin/env python3
"""Update only Header logo rendering and A-02/A-03 specs in an existing Handoff."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]
IDS={'A-02','A-03'}
def patch(app):
 start=app.index('/* Figma application icon registry.')
 end=app.index('/* SEVAGO Master Layout v1.0: configure the existing global header',start)
 app=app[:start]+(ROOT/'src/application-icons.js').read_text()+'\n'+app[end:]
 old='.app-header .sevago-module-logo{width:32px;height:32px;overflow:hidden;display:block}.app-header .sevago-module-logo img{transform:scale(.533333);transform-origin:top left;max-width:none}'
 css=(ROOT/'src/shell.css').read_text();a=css.index('/* Figma Header 3824:38080:');b=css.index('@media(max-width:640px)',a);new=css[a:b].rstrip()
 if new not in app:
  assert old in app,'Unknown Header CSS'
  app=app.replace(old,new,1)
 app=app.replace('.app-header .sevago-module-logo img{width:60px;height:60px;left:0;top:0}\n','').replace('.app-header .app-logo:has(.sevago-app-icon){overflow:visible}\n','')
 old="SEVAGO_APPLICATION_ICONS.markup(module.id,32)";new="SEVAGO_APPLICATION_ICONS.markup(module.id,32,{fit:'contain'})"
 assert app.count(old)+app.count(new)==2,'Unknown Header icon callers'
 return app.replace(old,new)
def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args();html=args.file.read_text();meta,app,ms,aps=unpack(html)
 ids=[i['id'] for i in meta['components']+meta['features']];assert len(ids)==len(set(ids));app=patch(app);spec=catalog('components.txt')
 for item in meta['components']:
  if item['id'] in IDS:
   for field,key in [('rules','r'),('accept','a'),('measure','m'),('variants','v')]:
    rows=spec[item['id']].get(key,[]);item[field]=[dict(zip(('label','target'),v.split('=',1))) for v in rows] if key=='m' else rows
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  m=json.loads(args.measurements.read_text());assert m['hash']==meta['hash'] and set(m['items'])==IDS;meta['measurements'].update(m['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'sections':sorted(IDS),'ids':len(ids)}))
if __name__=='__main__':main()
