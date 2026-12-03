import subprocess,os,json,datetime,pathlib,re
suites=['master-layout-api','grid-ui-refinements','module-business-regression','grid-adapter','module-shell','manufacturing-execution','launcher-drawer','bags-page','bag-nested-tabs','bag-toolbar','bag-fields']
root=pathlib.Path(__file__).resolve().parents[2];os.chdir(root);out=pathlib.Path(__file__).resolve().parent;report={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'url':os.environ.get('SEVAGO_TEST_URL','http://127.0.0.1:6223'),'bootstrap':'Existing ?legacy=1 via shared-sidebar-v31-artifacts/legacy-bootstrap.cjs; original tests unchanged','suites':[]}
for suite in suites:
 env=dict(os.environ,SEVAGO_TEST_URL=report['url'],NODE_OPTIONS='--require='+json.dumps(str(out/'legacy-bootstrap.cjs')))
 try:
  p=subprocess.run(['node',f'tests/{suite}.cjs'],env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=240);text=p.stdout;code=p.returncode
 except subprocess.TimeoutExpired as e:text=(e.stdout or b'').decode() if isinstance(e.stdout,bytes) else e.stdout or '';text+='\nRUNNER TIMEOUT 240s';code=124
 (out/(suite+'.log')).write_text(text);item={'suite':suite,'exitCode':code,'pass':len(re.findall(r'^PASS ',text,re.M)),'fail':len(re.findall(r'^FAIL ',text,re.M)),'log':str(out/(suite+'.log'))};report['suites'].append(item)
 (root/'tests/shared-sidebar-regression-results.json').write_text(json.dumps(report,indent=2));print(json.dumps(item),flush=True)
