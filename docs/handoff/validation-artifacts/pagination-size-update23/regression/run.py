import os,subprocess,concurrent.futures,json,pathlib
out=pathlib.Path('/tmp/sevago-pagination23-regression')
suites=['shared-footer-update12','master-table-playground','bag-nested-tabs','summary-row','shared-search-update21']
def run(s):
 env={**os.environ,'SEVAGO_TEST_URL':'http://127.0.0.1:6424','SEVAGO_RESULT_DIR':str(out)}
 r=subprocess.run(['node','-r',str(out/'redirect.cjs'),'tests/'+s+'.cjs'],env=env,capture_output=True,text=True,timeout=180);log=r.stdout+r.stderr;(out/(s+'.log')).write_text(log);d={'suite':s,'exit':r.returncode,'passed':sum(x.startswith('PASS') for x in log.splitlines()),'failures':[x[:1000] for x in log.splitlines() if x.startswith('FAIL')]};print(json.dumps(d),flush=True);return d
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:r=list(pool.map(run,suites))
(out/'matrix.json').write_text(json.dumps(r,indent=2))
