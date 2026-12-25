// Component Handoff publish scope. node tests/component-handoff-scope.cjs FILE_OR_URL BASELINE.html
// The embedded application is the Component Handoff build: Module Component only (no business module, Sidebar or
// launcher catalog), same shared sources. Every Component / Feature ID and anchor of BASELINE exists and runs.
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path=require('path'),{pathToFileURL}=require('url');
const input=process.argv[2],baseline=process.argv[3],href=x=>/^https?:/.test(x)?x:pathToFileURL(path.resolve(x)).href;
const BUSINESS=['SEVAGO_HRM_MODULE','SEVAGO_HRM_PAGES','SEVAGO_PLANNING_PAGE','SEVAGO_ATTENDANCE_OPS_PAGE','SEVAGO_ATTENDANCE_CONFIG_PAGE','SEVAGO_ATTENDANCE_CALENDAR_PAGE','SEVAGO_PERMISSION_MODULE','SEVAGO_PERMISSION_ROLE_CREATE','SEVAGO_BAG_PAGE','SEVAGO_BAG_WEIGHING_PAGE','SEVAGO_RETURNS_PAGE','SEVAGO_PRINT_REJECTIONS_PAGE','SEVAGO_FACTORY_MONITOR_PAGE','SEVAGO_FACTORY_MONITOR_V15_PAGE','SEVAGO_FACTORY_MONITOR_2_PAGE','SEVAGO_PRODUCTION_OVERVIEW_PAGE'];
const SHARED=['SEVAGO_UI','SEVAGO_GRID','SEVAGO_RECORD','SEVAGO_FORM_FIELDS','SEVAGO_EMBEDDED_TABLE','SEVAGO_SELECTION_DIALOG','SEVAGO_MASTER_DIALOG','SEVAGO_HIERARCHY_TABLE','SEVAGO_LIST_OVERVIEW','SEVAGO_SHORTCUTS','SEVAGO_NUMBER','SEVAGO_DASHBOARD','SEVAGO_TOAST','SEVAGO_ICON','SEVAGO_PLAYGROUND'];
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true}),results=[],errors=[];
const test=async(name,fn)=>{try{await fn();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+' — '+String(e.message||e).split('\n')[0].slice(0,400));}};
const ok=(c,m)=>{if(!c)throw new Error(m);};
const base=await b.newPage();await base.goto(href(baseline),{timeout:900000});const before=await base.evaluate(()=>[...HANDOFF.meta.components,...HANDOFF.meta.features].map(x=>x.id));await base.close();
const p=await b.newPage({viewport:{width:1800,height:1200}});p.on('pageerror',e=>errors.push(e.message));await p.goto(href(input),{timeout:900000});await p.evaluate(()=>HANDOFF.ready);await p.evaluate(()=>HANDOFF.setWidth(1440,900));
const app=await(await p.locator('#app').elementHandle()).contentFrame();
await test('SCOPE-01 Embedded app registers Module Component only',async()=>{const s=await app.evaluate(()=>({profile:window.SEVAGO_BUILD_PROFILE,modules:SEVAGO_SHELL.snapshot().modules.map(m=>m.id)}));ok(s.profile==='component-handoff','profile '+s.profile);ok(JSON.stringify(s.modules)==='["component"]','modules '+s.modules);});
await test('SCOPE-02 No business module page or module code embedded',async()=>{const g=await app.evaluate(B=>B.filter(k=>window[k]),BUSINESS);ok(!g.length,'present '+g);});
await test('SCOPE-03 Shared Components come from the current shared sources',async()=>{const g=await app.evaluate(S=>S.filter(k=>!window[k]),SHARED);ok(!g.length,'missing '+g);});
await test('SCOPE-04 Sidebar = Component Demo pages only; launcher lists one application',async()=>{const side=await app.evaluate(()=>[...document.querySelectorAll('.workspace [data-sidebar-page]')].map(x=>x.getAttribute('aria-label')));ok(side.length&&side.every(l=>/Demo|Components|Numeric/.test(l)),'sidebar '+side);
 await app.locator('header button[aria-label="Ứng dụng SEVAGO"]').click();await p.waitForTimeout(400);const n=await app.locator('.sl-app').count();await app.locator('.sl-close').click();ok(n===1,'launcher apps '+n);});
await test('SCOPE-05 Business routes fall back to Module Component',async()=>{for(const r of ['people/hr-profiles','attendance','planning','system','manufacturing']){await app.evaluate(r=>{location.hash='#/apps/'+r;},r);await p.waitForTimeout(400);const s=await app.evaluate(()=>SEVAGO_SHELL.snapshot().active);ok(s==='component',r+' → '+s);}await app.evaluate(()=>SEVAGO_SHELL.navigate('component','master-table-demo'));await p.waitForTimeout(600);});
const ids=await p.evaluate(()=>[...HANDOFF.meta.components,...HANDOFF.meta.features].map(x=>x.id));
await test('SCOPE-06 All Component / Feature IDs of the baseline kept, no duplicates',()=>{const miss=before.filter(x=>!ids.includes(x));ok(!miss.length,'missing '+miss);ok(new Set(ids).size===ids.length,'duplicates');});
const failed=[];
for(const id of ids){try{await p.evaluate(id=>{location.hash=id;},id);await p.waitForTimeout(40);if(!(await p.locator('#doc').innerText()).includes(id))throw new Error('anchor');const e0=errors.length;await p.evaluate(id=>HANDOFF.run(id,{quick:true}),id);await p.waitForTimeout(80);if(errors.length>e0)throw new Error(errors[e0]);}catch(e){failed.push(id+': '+String(e.message).split('\n')[0].slice(0,160));}}
await test(`SCOPE-07 Every anchor opens and every demo runs (${ids.length})`,()=>ok(!failed.length,failed.join(' | ')));
await test('SCOPE-08 No JavaScript errors',()=>ok(!errors.length,[...new Set(errors)].join(' | ')));
await b.close();console.log(results.join('\n'));const f=results.filter(r=>r.startsWith('FAIL')).length;console.log(`${results.length-f} PASS / ${f} FAIL`);process.exit(f?1:0);})().catch(e=>{console.error(e);process.exit(1);});
