#!/usr/bin/env python3
"""Component Handoff publish scope (2026-12-25): the Handoff embeds the Component Handoff build, not the project app.

`python3 build.py` writes build/component-handoff-app.html from the same shared sources: Module Component only (Shared
Components, Component Demo pages, component fixtures). No business page, module definition, business Sidebar or launcher
catalog. This tool swaps it into an existing Handoff file and re-attaches the handoff-only hosts (Dashboard, Toast, Form
Fields, Keyboard Shortcuts, Numeric) with their host CSS. Every META entry, ID, anchor and measurement is kept; one release
note line and the M-01 tooltip FIX version row are added.
  python3 build.py
  python3 sync_component_scope.py FILE
"""
from pathlib import Path
import argparse,base64,gzip,hashlib,json
from sync_layout_hotfix import unpack
from sync_w52_release import HOSTS,host_css
ROOT=Path(__file__).resolve().parents[4];HERE=Path(__file__).resolve().parent
BUILD=ROOT/'build/component-handoff-app.html'
UPDATE='2026-12-25 — Phạm vi Handoff: ứng dụng nhúng là bản build Component Handoff (chỉ Module Component: Shared Components, Component Demo, fixtures); không còn module nghiệp vụ, Sidebar nghiệp vụ hay danh mục ứng dụng. M-01: FIX tooltip biểu đồ (Shared Tooltip, rộng theo nội dung)'
M01_ROW=['1.0-draft · FIX','25/12/2026','Tooltip biểu đồ: Shared Tooltip (.ff-tip), max-content ≤ 280px, không xuống dòng từng ký tự, tự đổi vị trí ở mép viewport']
HOST_JS=('/* BEGIN HANDOFF HOSTS JS */','/* END HANDOFF HOSTS JS */');HOST_CSS=('/* BEGIN HANDOFF HOSTS CSS */','/* END HANDOFF HOSTS CSS */')

def old_host_css(app):
 if HOST_CSS[0] in app:return app[app.index(HOST_CSS[0])+len(HOST_CSS[0]):app.index(HOST_CSS[1])]
 return host_css(app)  # Handoff files before W52 keep the CSS in per-release blocks
def component_app(old_app):
 app=BUILD.read_text()
 assert "window.SEVAGO_BUILD_PROFILE='component-handoff'" in app,'Run python3 build.py first'
 for gone in ['SEVAGO_HRM_MODULE=','SEVAGO_PLANNING_PAGE=','SEVAGO_ATTENDANCE_OPS_PAGE=','SEVAGO_PERMISSION_MODULE=','SEVAGO_BAG_PAGE=','SEVAGO_FACTORY_MONITOR_PAGE=','SEVAGO_PRODUCTION_OVERVIEW_PAGE=']:
  assert gone not in app,'business module in the Component Handoff build: '+gone
 js=HOST_JS[0]+'\n'+'\n'.join((HERE/f).read_text() for f in HOSTS)+'\n'+HOST_JS[1];assert '</script' not in js.lower()
 at=app.rindex('</script>');app=app[:at]+js+app[at:]
 css=HOST_CSS[0]+old_host_css(old_app)+HOST_CSS[1];assert '</style' not in css.lower()
 at=app.rindex('</style>',0,app.index('<script'));return app[:at]+css+app[at:]

def main():
 p=argparse.ArgumentParser(description=__doc__);p.add_argument('file',type=Path);args=p.parse_args()
 html=args.file.read_text();meta,old_app,ms,aps=unpack(html);same=lambda m:json.dumps({**{k:v for k,v in m.items() if k not in ('hash','updates','built','components')},'components':[c for c in m['components'] if c['id']!='M-01']},sort_keys=True);before=same(meta)
 ids=[x['id'] for x in meta['components']+meta['features']]
 app=component_app(old_app)
 m01=next(c for c in meta['components'] if c['id']=='M-01');ver=next(s for s in m01['sections'] if s.get('title')=='Version')
 if M01_ROW not in ver['rows']:ver['rows'].append(M01_ROW)
 if UPDATE not in meta['updates']:meta['updates'].append(UPDATE)
 meta['hash']=hashlib.sha256(app.encode()).hexdigest()
 after=[x['id'] for x in meta['components']+meta['features']];assert after==ids and len(set(ids))==len(ids)
 assert same(meta)==before,'only the app, hash, release note and M-01 version change'
 for (start,end),value in sorted([(ms,json.dumps(meta,ensure_ascii=False).replace('</','<\\/')),(aps,base64.b64encode(gzip.compress(app.encode(),9,mtime=0)).decode())],reverse=True):html=html[:start]+value+html[end:]
 args.file.write_text(html);print(json.dumps({'file':str(args.file),'hash':meta['hash'],'ids':len(ids),'app_chars':len(app)}))
if __name__=='__main__':main()
