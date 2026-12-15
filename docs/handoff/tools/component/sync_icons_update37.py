#!/usr/bin/env python3
"""Update only Shared Icon payload/helpers and D-17 in an existing Handoff snapshot."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4]

def main():
 p=argparse.ArgumentParser();p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html)
 current=(ROOT/'index.html').read_text();a=current.index('const SEVAGO_ICON_DATA=');b=current.index('const SHELL_ASSETS=',a);block=current[a:b]
 start=app.index('const SEVAGO_ICON_DATA=');end=app.index('const SHELL_ASSETS=',start);app=app[:start]+block+app[end:]
 if 'const paths = {' in app:
  start=app.index('const paths = {');end=app.index('const types =',start)
  app=app[:start]+"const icon=(name,cls='')=>globalThis.SEVAGO_ICON.create({name:name==='tag'?'tagLabel':name,size:18,className:'ico '+cls},{document}).outerHTML;\n"+app[end:]
 app=app.replace("group:'group'","group:'users'").replace("case'group':html=`${icon('group')}","case'group':html=`${icon('users')}")
 app=app.replace("globalThis.SEVAGO_ICON?globalThis.SEVAGO_ICON.isValid(a.icon):Boolean(paths[a.icon])","globalThis.SEVAGO_ICON.isValid(a.icon)").replace("return paths[name]?icon(name):''","return globalThis.SEVAGO_ICON.isValid(name)?icon(name):''")
 marker='const location=window.location,history=window.history;'
 if marker+'\nglobalThis.SEVAGO_ICON.hydrate(document);' not in app:app=app.replace(marker,marker+'\nglobalThis.SEVAGO_ICON.hydrate(document);',1)
 registry=json.loads((ROOT/'src/shared-icon-registry.json').read_text());legacy={}
 for file,info in registry['legacyAssets'].items():legacy['data:image/svg+xml;base64,'+base64.b64encode((ROOT/file).read_bytes()).decode()]=info
 def markers(markup):
  def replace(m):
   tag=m[0];source=re.search(r'src="([^"]+)"',tag);entry=legacy.get(source[1]) if source else None
   if entry:return tag.replace(source[0],f'data-sevago-icon="{entry["name"]}" width="{entry["size"]}" height="{entry["size"]}"')
   return tag
  return re.sub(r'<img\b[^>]*>',replace,markup)
 # The iframe template is JSON, so change its decoded HTML and retain the existing adapters.
 token='const SEVAGO_GRID_TEMPLATE=';pos=app.index(token)+len(token);template,n=json.JSONDecoder().raw_decode(app[pos:]);app=app[:pos]+json.dumps(markers(template),ensure_ascii=False)+app[pos+n:];app=markers(app)
 app=re.sub(r'const icon=name=>`<svg[^\n]*?;\n',"const icon=name=>SEVAGO_ICON.create({name,size:18,className:'ico'}).outerHTML;\n",app)
 app=re.sub(r"primaryLabel:'<svg.*?</svg><span>Cân Bag</span>'", "primaryLabel:SEVAGO_ICON.create({name:'scale',size:20,className:'ico'}).outerHTML+'<span>Cân Bag</span>'",app,count=1)
 app=app.replace('>↕</button>',">${globalThis.SEVAGO_ICON.create({name:'dragIndicator',size:16},{document}).outerHTML}</button>")
 for glyph,name in [('✕','close'),('←','arrow_left'),('→','arrow_right')]:app=app.replace('>'+glyph+'</button>',">'+globalThis.SEVAGO_ICON.create({name:'"+name+"',size:16}).outerHTML+'</button>")
 item=next(x for x in meta['components'] if x['id']=='D-17');data=catalog('components.txt')['D-17'];item['desc']=data['d'][0];item['anatomy']=data['n'];item['rules']=data['r'];item['accept']=data['a'];item['limit']='';item['status']='EXISTING'
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measures=json.loads(args.measurements.read_text());assert measures['hash']==meta['hash'];assert set(measures['items'])=={'D-17'};meta['measurements']['D-17']=measures['items']['D-17']
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'component':'D-17'}))
if __name__=='__main__':main()
