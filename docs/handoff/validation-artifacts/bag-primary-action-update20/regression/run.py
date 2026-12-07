import os,subprocess,concurrent.futures,json,pathlib
out=pathlib.Path('/tmp/sevago-action20-regression')
suites=['bags-page','bag-fields','bag-toolbar','bag-nested-tabs','shared-table-export-update16','shared-header-toolbar-update13','print-rejections','returns-page']
def run(s):
 env={**os.environ,'SEVAGO_TEST_URL':'http://127.0.0.1:6420','SEVAGO_RESULT_DIR':str(out),'SEVAGO_LEGACY_UI':'1' if s in ['bags-page','bag-fields','bag-toolbar','bag-nested-tabs'] else '0'}
 cmd=['node','-r','/tmp/sevago-header08-regression/legacy-preload.cjs','-r',str(out/'redirect.cjs'),'tests/'+s+'.cjs']
 try:r=subprocess.run(cmd,env=env,capture_output=True,text=True,timeout=180);code=r.returncode;log=r.stdout+r.stderr
 except subprocess.TimeoutExpired as e:code='TIMEOUT';log=(e.stdout or b'').decode()+(e.stderr or b'').decode()
 (out/(s+'.log')).write_text(log);result={'suite':s,'exit':code,'passed':sum(x.startswith('PASS') for x in log.splitlines()),'failures':[x[:1000] for x in log.splitlines() if x.startswith('FAIL')]};print(json.dumps(result),flush=True);return result
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:r=list(pool.map(run,suites))
(out/'results.json').write_text(json.dumps(r,indent=2))
