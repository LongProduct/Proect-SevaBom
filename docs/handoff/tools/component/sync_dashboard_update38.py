#!/usr/bin/env python3
"""Add only Shared Dashboard components/demos/dependencies. Preserve existing handoff IDs/application version."""
from pathlib import Path
import argparse,base64,gzip,hashlib,json,re
from sync_layout_hotfix import unpack,catalog
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
IDS={f'E-0{i}' for i in range(1,8)};FEATURES={'DASH-01','DASH-02'}
def remove_block(s,start,end):
 if start not in s:return s
 a=s.index(start);b=s.index(end,a)+len(end);return s[:a]+s[b:]
def item(id,spec,kind):
 # Parse the existing catalog entry with the same field contract as the main builder.
 name='components.txt' if kind=='component' else 'features.txt';line=next(x for x in (HERE/name).read_text().splitlines() if x.startswith('@'+id+'|'));v=line[1:].split('|')
 pairs=lambda key:[dict(zip(('label','target'),x.split('=',1))) for x in spec.get(key,[])]
 result=dict(id=id,kind=kind,group=v[1],name=v[2],priority=v[3],scenario=v[4].split('/'),desc=' '.join(spec['d']),source=v[5] if kind=='component' else 'src/shared-dashboard.js',deps=[] if kind=='component' else v[5].split(','),anatomy=spec.get('n',[]),measure=pairs('m'),states=pairs('s'),variants=spec.get('v',[]),flow=spec.get('f',[]),rules=spec.get('r',[]),edges=spec.get('e',[]),accept=spec.get('a',[]),ops=spec.get('x',[]),compare='',status='EXISTING',limit='')
 if kind=='feature':result['wave']=2 if id=='DASH-01' else 3
 return result

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);p.add_argument('--measurements',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,app,ms,aps=unpack(html);source=(ROOT/'index.html').read_text()
 app=remove_block(app,'/* BEGIN UPDATE38 DASHBOARD DEPENDENCIES */','/* END UPDATE38 DASHBOARD DEPENDENCIES */')
 # Only the icon runtime/data block gains Home Line/Solid; existing glyphs unchanged.
 a=app.index('const SEVAGO_ICON_DATA=');b=app.index('const SHELL_ASSETS=',a);x=source.index('const SEVAGO_ICON_DATA=');y=source.index('const SHELL_ASSETS=',x);app=app[:a]+source[x:y]+app[b:]
 # Same reused scope control, now has AbortSignal lifetime/destroy. No page/business code replaced.
 a=app.index('window.SEVAGO_BAG_SCOPE=');b=app.index('/* Page export:',a);scope=(ROOT/'src/modules/bags-scope.js').read_text();scope=scope[scope.index('window.SEVAGO_BAG_SCOPE='):];app=app[:a]+scope+'\n'+app[b:]
 files=[]
 if 'window.SEVAGO_NUMBER=' not in app:files.append('src/shared-number-format.js')
 if 'window.SEVAGO_DATE_FILTER=' not in app:files.append('src/shared-date-filter.js')
 files.append('src/shared-dashboard.js')
 payload='/* BEGIN UPDATE38 DASHBOARD DEPENDENCIES */\n'+'\n'.join((ROOT/f).read_text() for f in files)+'\n'+(HERE/'dashboard_demo.js').read_text()+'\n/* END UPDATE38 DASHBOARD DEPENDENCIES */'
 app=app.replace('</script>',payload+'</script>',1)
 app=remove_block(app,'/* BEGIN UPDATE38 DASHBOARD CSS */','/* END UPDATE38 DASHBOARD CSS */')
 date=(ROOT/'src/shared-date-filter.css').read_text();calendar=date[date.index('.date-filter-calendar{'):date.index('@media(max-width:520px)')]
 picker=date[date.index('.date-picker-control{'):date.index('.date-filter-error{')]
 css='/* BEGIN UPDATE38 DASHBOARD CSS */'+(ROOT/'src/shared-dashboard.css').read_text()+picker+calendar+'\n.sd-handoff-state{display:flex;align-items:center;gap:8px;font-size:11px}.sd-handoff-state select{height:32px;font:inherit;max-width:120px}body:has(.workspace .ss-collapsed) #hf-dashboard{left:56px!important}\n/* END UPDATE38 DASHBOARD CSS */'
 app=app.replace('</style>',css+'</style>',1)
 for name,ids in [('components',IDS),('features',FEATURES)]:
  specs=catalog('components.txt' if name=='components' else 'features.txt');existing={c['id'] for c in meta[name]}
  for id in sorted(ids):
   entry=item(id,specs[id],'component' if name=='components' else 'feature')
   if id in existing:meta[name][next(i for i,x in enumerate(meta[name]) if x['id']==id)]=entry
   else:meta[name].append(entry)
 allids=[x['id'] for x in meta['components']+meta['features']];assert len(allids)==len(set(allids))
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 if args.measurements:
  measured=json.loads(args.measurements.read_text());assert measured['hash']==meta['hash'] and set(measured['items'])==IDS;meta['measurements'].update(measured['items'])
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 html=remove_block(html,'/* BEGIN UPDATE38 DASHBOARD RUNNER */','/* END UPDATE38 DASHBOARD RUNNER */')
 action="""/* BEGIN UPDATE38 DASHBOARD RUNNER */
// Existing Handoff hosts the real shared UI; no new application page/showcase.
actions.dashboard=async mode=>{frame.contentWindow.HF_DASHBOARD?.destroy();frame.contentWindow.HF_DASHBOARD=frame.contentWindow.SEVAGO_DASHBOARD_HANDOFF.mount(mode);return frame.contentWindow.HF_DASHBOARD.element;};
/* END UPDATE38 DASHBOARD RUNNER */"""
 html=html.replace('let runToken=0;',action+'let runToken=0;',1)
 cleanup="w.HF_DASHBOARD?.destroy();w.HF_DASHBOARD=null;"
 anchor=" const old=d.getElementById('hf-sidebar');"
 if cleanup not in html:assert html.count(anchor)==1;html=html.replace(anchor,' '+cleanup+'\n'+anchor,1)
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'new_sections':sorted(IDS),'features':sorted(FEATURES)}))
if __name__=='__main__':main()
