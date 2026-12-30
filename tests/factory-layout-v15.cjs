/* Layout Nhà máy UI V1.5 (update 2026-12-30: Navigation Panel + Factory Canvas) on the existing route
   (Thực thi sản xuất → Layout Nhà máy).   node tests/factory-layout-v15.cjs   (SEVAGO_TEST_URL, SEVAGO_TEST_OUT) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/factory-layout-v15',results=[];fs.mkdirSync(out,{recursive:true});
const ROUTE='/#/apps/manufacturing-execution/factory-layout';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,r,errors=[];
async function open(viewport={width:1440,height:900},init){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});if(init)await p.addInitScript(init);
 await p.goto(URL+ROUTE);await p.waitForFunction(()=>window.SEVAGO_FACTORY_MONITOR_INSPECT?.()?.ready);await p.waitForTimeout(300);r=p.locator('[data-me-page=factory-layout]');}
const snap=()=>p.evaluate(()=>SEVAGO_FACTORY_MONITOR_INSPECT());const wait=ms=>p.waitForTimeout(ms);
const toMap=async()=>{await wait(350);};// Unified View: Canvas is the only workspace
const demo=async()=>{if(!await r.locator('.fm15-demo').evaluate(n=>n.open))await r.locator('.fm15-demo summary').click();};
const select=async(sel,value)=>{await demo();await r.locator(sel).selectOption(value);await wait(200);};
const metrics=()=>r.locator('.fm15-summary>[data-metric]').evaluateAll(n=>Object.fromEntries(n.map(x=>[x.dataset.metric,Number(x.querySelector('.fm15-kpi-val').textContent.replace(/\D/g,''))])));
async function test(name,fn){try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message.slice(0,500));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
// Expected numbers are computed from the same fixture (never hard-coded from screenshots).
const expected=scope=>p.evaluate(sc=>{const d=SEVAGO_FACTORY_DEMO_V15(),f=r=>r.siteId===(sc.site||'site-1')&&(!sc.unit||r.unitId===sc.unit)&&(!sc.line||r.lineId===sc.line)&&(!sc.wc||r.wcId===sc.wc);
 const seats=d.seats.filter(f),ids=new Set(seats.map(s=>s.id)),wcs=d.workcenters.filter(w=>w.siteId===(sc.site||'site-1')&&(!sc.unit||w.unitId===sc.unit)&&(!sc.line||w.lineId===sc.line)&&(!sc.wc||w.id===sc.wc));
 return {workcenters:wcs.length,seats:seats.length,workers:d.workers.filter(f).length,machines:d.machines.filter(f).length,parentBags:d.bags.filter(b=>ids.has(b.seatId)&&!b.parentId).length,weigh:d.bags.filter(b=>ids.has(b.seatId)&&b.needsWeighing).length,alerts:seats.filter(s=>s.alerts.length).length};},scope);
const inView=sel=>p.evaluate(sel=>{const n=document.querySelector(sel),c=document.querySelector('[data-me-page=factory-layout] .fm15-canvas');if(!n)return false;const a=n.getBoundingClientRect(),b=c.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=b.top-1&&a.bottom<=b.bottom+1;},sel);
try{
await test('FL15-01 Same menu/route; Unified View: no primary tabs / view switcher; no Page Header (Compact Header), workspace 8px below the Global Header; Canvas by default; Navigation Panel 260px',async()=>{await open();const s=await snap();assert.equal(s.ui,'1.5');assert.equal(s.view,'map');
 assert.match(p.url(),/#\/apps\/manufacturing-execution\/factory-layout$/);const menu=await p.locator('.me-workspace [data-sidebar-page]').evaluateAll(n=>n.map(x=>x.getAttribute('aria-label')));
 assert.ok(menu.includes('Layout Nhà máy')&&menu.includes('Layout Nhà máy 2'));assert.equal(menu.filter(x=>/1\.5/i.test(x)).length,0);
 assert.equal(await r.locator('h1').innerText(),'Layout Nhà máy');assert.equal(await r.locator('h1').count(),1);
 assert.equal(await r.locator('[data-primary-tab],[data-secondary-tab]').count(),0,'no primary/secondary tabs');assert.equal(await r.locator('.sevago-primary-tabs').isVisible(),false);
 assert.equal(await r.locator('[role=tablist]:visible').evaluateAll(n=>n.filter(x=>!x.closest('.fm15-inspector,.fm15-resource')).length),0,'no view switcher');
 assert.equal(await r.locator('button:visible').evaluateAll(n=>n.filter(x=>/^(Tổng quan|Bản đồ)$/.test(x.textContent.trim())).length),0);assert.equal(await r.locator('.fm15-overview,[data-card]').count(),0);
 // Compact Header (2026-12-30): no Page Header; workspace 8px under the Global Header.
 const g=await r.evaluate(n=>{const h=document.querySelector('.app-header').getBoundingClientRect(),w=n.querySelector('.fm15-body').getBoundingClientRect();return {gap:w.top-h.bottom,header:n.querySelectorAll('.sevago-page-header').length};});assert.deepEqual([Math.round(g.gap),g.header],[8,0],'8px under the Global Header, no Page Header');
 assert.equal(await r.locator('.fm15-canvas').isVisible(),true);assert.ok(s.rendered.seats>0);
 const actions=await r.locator('.fm15-scopebar .fm15-scope-actions button').evaluateAll(n=>n.map(b=>b.getAttribute('aria-label')||b.textContent.trim()));assert.deepEqual(actions,['Chỉnh sửa','Toàn màn hình']);
 assert.equal(Math.round((await r.locator('.fm15-nav').boundingBox()).width),260);assert.equal(await r.locator('.fm15-breadcrumb,.sevago-breadcrumb').count(),0);
 const gap=await r.locator('.fm15-main').evaluate(n=>getComputedStyle(n).rowGap);assert.equal(gap,'8px');});
await test('FL15-02 Phạm vi nhà máy navigates by level: Site = whole site, Xưởng = its Lines, Line = its WCs, WC = its Seats; Canvas + summary follow',async()=>{await open();
 const fit=async sel=>assert.ok(await inView('[data-me-page=factory-layout] '+sel),sel+' fits');
 let s=await snap();assert.deepEqual(s.scope,{site:'site-1',unit:'',line:'',wc:''});for(const u of ['u-unit-11','u-unit-12','u-unit-13','u-unit-14'])await fit(`.fm15-z-unit[data-unit=${u}]`);
 await r.locator('.fm15-tree [data-nav=unit][data-target=u-unit-12]').click();await wait(450);s=await snap();assert.deepEqual(s.scope,{site:'site-1',unit:'u-unit-12',line:'',wc:''});await fit('.fm15-z-unit[data-unit=u-unit-12]');
 assert.equal(s.counts.seats,(await expected({unit:'u-unit-12'})).seats);assert.equal(await r.locator('.fm15-node[data-id=u-unit-12]').getAttribute('aria-expanded'),'true','Xưởng shows its Lines');
 for(const l of ['line-line-21','line-line-22','line-line-23'])assert.equal(await r.locator(`.fm15-tree [data-nav=line][data-target=${l}]`).isVisible(),true);
 await r.locator('.fm15-tree [data-nav=line][data-target=line-line-21]').click();await wait(450);s=await snap();assert.equal(s.scope.line,'line-line-21');await fit('.fm15-z-line[data-line=line-line-21]');
 const wcs=await p.evaluate(()=>SEVAGO_FACTORY_DEMO_V15().workcenters.filter(w=>w.lineId==='line-line-21').map(w=>w.id));for(const w of wcs)assert.equal(await r.locator(`.fm15-tree [data-nav=wc][data-target=${w}]`).isVisible(),true,'Line shows its WCs');
 await r.locator(`.fm15-tree [data-nav=wc][data-target=${wcs[0]}]`).click();await wait(450);s=await snap();assert.equal(s.scope.wc,wcs[0]);await fit(`.fm15-z-wc[data-wc=${wcs[0]}]`);
 assert.equal(s.counts.seats,(await expected({unit:'u-unit-12',line:'line-line-21',wc:wcs[0]})).seats);assert.equal((await metrics()).seats,s.counts.seats);
 await r.locator('.fm15-crumbs [data-nav=site]').click();await wait(450);assert.deepEqual((await snap()).scope,{site:'site-1',unit:'',line:'',wc:''});});
await test('FL15-03 Line from the panel: fit, boundary highlight, Navigation Panel + Current Scope synced',async()=>{await open();
 await r.locator('.fm15-tree [data-toggle=u-unit-12]').click();await r.locator('.fm15-tree [data-nav=line][data-target=line-line-22]').click();await wait(450);const s=await snap();assert.equal(s.view,'map');assert.equal(s.scope.line,'line-line-22');assert.equal(s.scope.unit,'u-unit-12');
 assert.equal(await r.locator('.fm15-z-line.is-active').getAttribute('data-line'),'line-line-22');assert.equal(await r.locator('.fm15-z-line.is-active').count(),1);
 assert.ok(await inView('[data-me-page=factory-layout] .fm15-z-line[data-line=line-line-22]'),'Line fits in the canvas');
 assert.equal(await r.locator('.fm15-node.is-active').getAttribute('data-id'),'line-line-22');
 const crumb=r.locator('.fm15-crumbs');assert.match(await crumb.innerText(),/SITE-01 · Nhà máy demo 01\s*\/\s*Xưởng Hoàn thiện\s*\/\s*Line 22 · Hoàn thiện bông tai\s*LINE-22/);
 const [nameSize,codeSize]=await crumb.locator('.fm15-crumb-current strong, .fm15-crumb-current .fm15-code-muted').evaluateAll(n=>n.map(x=>parseFloat(getComputedStyle(x).fontSize)));assert.ok(nameSize>codeSize,'Line name more prominent than code');
 await r.locator('.fm15-z-line[data-line=line-line-22] [data-focus=line]').click();await wait(300);assert.equal((await snap()).scope.line,'line-line-22','canvas Line head keeps scope');});
await test('FL15-04 Summary Bar (one compact row) matches the dataset for Site, Xưởng, Line and Workcenter',async()=>{await open();await toMap();
 const check=async sc=>{const e=await expected(sc),m=await metrics();for(const k of ['workcenters','seats','workers','machines','parentBags','weigh'])assert.equal(m[k],e[k],JSON.stringify({sc,k,m,e}));if(e.alerts)assert.equal(m.alerts,e.alerts);};
 await check({});await r.locator('.fm15-tree [data-nav=unit][data-target=u-unit-13]').click();await wait(300);await check({unit:'u-unit-13'});
 await r.locator('.fm15-tree [data-nav=line][data-target=line-line-31]').click();await wait(300);await check({unit:'u-unit-13',line:'line-line-31'});
 await r.locator('.fm15-z-wc[data-wc=wc-wc-312] [data-focus=wc]').click();await wait(300);await check({unit:'u-unit-13',line:'line-line-31',wc:'wc-wc-312'});
 const h=await r.locator('.fm15-summary').evaluate(n=>n.getBoundingClientRect().height);assert.equal(h,32,'summary height 32 '+h);
 const plain=await r.locator('.fm15-summary [data-metric=seats]').evaluate(n=>{const c=getComputedStyle(n);return {bw:c.borderTopWidth,bg:c.backgroundColor,tag:n.tagName,lc:getComputedStyle(n.querySelector('.fm15-kpi-label')).color,vw:getComputedStyle(n.querySelector('.fm15-kpi-val')).fontWeight}});
 assert.deepEqual([plain.bw,plain.bg,plain.tag,plain.vw],['0px','rgba(0, 0, 0, 0)','SPAN','600'],JSON.stringify(plain));
 const gap=await r.locator('.fm15-summary').evaluate(n=>getComputedStyle(n).columnGap);assert.equal(gap,'16px');
 const mids=await r.locator('.fm15-scopebar>*').evaluateAll(n=>n.map(x=>{const b=x.getBoundingClientRect();return b.top+b.height/2}));assert.ok(Math.abs(mids[0]-mids[1])<=2,'one row '+mids);assert.equal(await r.locator('.fm15-scopebar').evaluate(n=>n.getBoundingClientRect().height),32);
 // Semantic metric toggles the existing Seat flag filter and highlights matching Seats; click again clears.
 await r.locator('.fm15-crumbs [data-nav=site]').click();await wait(300);
 const w=r.locator('.fm15-summary [data-summary-flag=weigh]');assert.equal(await w.getAttribute('aria-pressed'),'false');await w.click();await wait(250);
 let sn=await snap();assert.deepEqual(sn.filters.flags,['weigh']);assert.equal(await w.getAttribute('aria-pressed'),'true');
 const exp=await r.evaluate(()=>{const s=window.SEVAGO_FACTORY_MONITOR_INSPECT();return s.rendered.matching});assert.ok(exp>0&&exp<sn.rendered.uniqueSeats,'weigh highlights subset '+exp);
 assert.ok(await r.locator('.fm15-seat.is-dim').count()>0,'non-matching seats dimmed');
 await w.click();await wait(250);sn=await snap();assert.deepEqual(sn.filters.flags,[]);assert.equal(await r.locator('.fm15-seat.is-dim').count(),0);
 const al=r.locator('.fm15-summary [data-summary-flag=alert]');await al.click();await wait(250);assert.deepEqual((await snap()).filters.flags,['alert']);await al.click();await wait(250);assert.deepEqual((await snap()).filters.flags,[]);});
await test('FL15-05 Navigation Panel: expand/collapse, Seat counts, search auto-expands parents, WC highlight separate from Line',async()=>{await open();await toMap();
 const unit=r.locator('.fm15-node[data-id=u-unit-11]');assert.equal(await unit.getAttribute('aria-expanded'),'false');await unit.locator('[data-toggle]').click();await wait(100);assert.equal(await unit.getAttribute('aria-expanded'),'true');
 assert.equal(await r.locator('.fm15-node[data-id=line-line-11] .fm15-badge').innerText(),String((await expected({line:'line-line-11'})).seats));
 await unit.locator('[data-toggle]').click();await wait(100);assert.equal(await r.locator('.fm15-node[data-id=line-line-11]').count(),0);
 await r.locator('[data-nav-search]').fill('han laser');await wait(150);assert.equal(await r.locator('.fm15-node[data-node=wc][data-id=wc-wc-122]').count(),1,'accent-insensitive, parents opened');
 assert.equal(await r.locator('.fm15-node[data-id=u-unit-11]').getAttribute('aria-expanded'),'true');assert.equal(await r.locator('.fm15-node[data-node=line]').count(),1);
 await r.locator('.fm15-node[data-id=wc-wc-122] [data-nav]').click();await wait(400);const s=await snap();assert.deepEqual([s.scope.line,s.scope.wc],['line-line-12','wc-wc-122']);
 assert.equal(await r.locator('.fm15-node.is-selected').getAttribute('data-id'),'wc-wc-122');assert.equal(await r.locator('.fm15-node[data-id=line-line-12]').getAttribute('class').then(c=>/is-context/.test(c)),true);
 assert.equal(await r.locator('.fm15-z-wc.is-active').getAttribute('data-wc'),'wc-wc-122');assert.ok(await inView('[data-me-page=factory-layout] .fm15-z-wc[data-wc=wc-wc-122]'));
 assert.match(await r.locator('.fm15-crumb-wc').innerText(),/Hàn laser[\s\S]*WC-122 · Người & máy/);
 await r.locator('[data-nav-search]').fill('khong-co-gi');await wait(100);assert.match(await r.locator('.fm15-tree').innerText(),/Không tìm thấy/);});
await test('FL15-06 Canvas keeps configured coordinates: Seat boxes = projected parent-relative data; no overlap; unchanged by focus',async()=>{await open();await toMap();
 const read=()=>r.locator('.fm15-seat').evaluateAll(n=>n.map(x=>[x.dataset.seat,x.style.left,x.style.top,x.style.width]));const before=await read();
 const exp=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15(),abs={};for(const u of d.units)abs[u.id]=[u.x,u.y];for(const l of d.lines)abs[l.id]=[abs[l.unitId][0]+l.x,abs[l.unitId][1]+l.y];for(const w of d.workcenters)abs[w.id]=[abs[w.parent_id][0]+w.x,abs[w.parent_id][1]+w.y];
  return d.seats.filter(s=>s.siteId==='site-1').map(s=>[s.id,abs[s.wcId][0]+s.x+'px',abs[s.wcId][1]+s.y+'px',s.w+'px']);});
 assert.deepEqual(before,exp);const total=await expected({});assert.equal(before.length,total.seats);assert.ok(total.seats>=100&&total.seats<=150,'demo density 100–150 Seat');
 const overlap=await p.evaluate(()=>{const b=SEVAGO_FACTORY_MONITOR_INSPECT()&&[...document.querySelectorAll('[data-me-page=factory-layout] .fm15-seat')].map(n=>[parseFloat(n.style.left),parseFloat(n.style.top),parseFloat(n.style.width),parseFloat(n.style.height)]);let c=0;for(let i=0;i<b.length;i++)for(let j=i+1;j<b.length;j++){const [x,y,w,h]=b[i],[X,Y,W,H]=b[j];if(x<X+W&&X<x+w&&y<Y+H&&Y<y+h)c++;}return c;});assert.equal(overlap,0);
 await r.locator('.fm15-z-line[data-line=line-line-21] [data-focus=line]').click();await wait(300);await r.locator('.fm15-z-wc[data-wc=wc-wc-212] [data-focus=wc]').click();await wait(300);assert.deepEqual(await read(),before,'focus never re-packs Seats');
 const w=await r.locator('.fm15-seat').first().evaluate(n=>n.offsetWidth);assert.ok(w>=200&&w<=220,'Seat card width at 100% = '+w);});
await test('FL15-07 Search: worker → locates Seat (scope, parents expanded, centred, inspector); MO highlights; Bag; no result; Escape',async()=>{await open();await toMap();
 const target=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15(),w=d.workers.find(w=>w.seatId&&w.lineId==='line-line-33');return {name:w.name,code:w.code,seat:w.seatId};});
 await r.locator('[data-search]').fill(target.code);await wait(450);assert.equal(await r.locator('.fm15-results [data-result]').count(),1);await p.keyboard.press('Enter');await wait(450);
 let s=await snap();assert.equal(s.selected,target.seat);assert.equal(s.inspectorOpen,true);assert.equal(s.scope.line,'line-line-33');assert.deepEqual(s.highlighted,[target.seat]);
 assert.ok(await inView(`[data-me-page=factory-layout] [data-seat="${target.seat}"]`),'located Seat visible');assert.equal(await r.locator('.fm15-node[data-id=u-unit-13]').getAttribute('aria-expanded'),'true');
 assert.equal(await r.locator('.fm15-node.is-active').getAttribute('data-id'),'line-line-33');
 await r.locator('[data-search]').fill('');await wait(100);
 const mo=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15(),m=d.bags.find(b=>b.seatId.startsWith('seat-wc-2')).mo,seats=new Set(d.bags.filter(b=>b.mo===m&&d.seats.find(s=>s.id===b.seatId).siteId==='site-1').map(b=>b.seatId));return {m,n:seats.size};});
 await r.locator('[data-search]').fill(mo.m.toLowerCase());await wait(450);await p.keyboard.press('ArrowDown');const opt=await r.locator('.fm15-results [aria-selected=true]').innerText();assert.match(opt,/MO/);await p.keyboard.press('Enter');await wait(400);s=await snap();assert.equal(s.highlighted.length,mo.n);assert.equal(s.scope.line,'');
 await r.locator('[data-search]').fill('khong ton tai');await wait(450);assert.match(await r.locator('.fm15-results').innerText(),/Không có kết quả/);await p.keyboard.press('Escape');await wait(100);
 const machine=await p.evaluate(()=>SEVAGO_FACTORY_DEMO_V15().machines.find(m=>m.seatId&&m.lineId==='line-line-22'));await r.locator('[data-search]').fill(machine.code);await wait(450);await p.keyboard.press('Enter');await wait(400);assert.equal((await snap()).selected,machine.seatId);
 await r.locator('.fm15-canvas').focus();await p.keyboard.press('Escape');await wait(100);await p.keyboard.press('Escape');await wait(100);s=await snap();assert.equal(s.inspectorOpen,false);assert.deepEqual(s.highlighted,[]);});
await test('FL15-08 One Filter group (status OR, Seat OR, AND across groups); count n / total; reset; no-results state; hidden selection closes',async()=>{await open();await toMap();
 await r.locator('[data-seat="seat-wc-111-1"]').click();await wait(150);assert.equal((await snap()).selected,'seat-wc-111-1');
 await r.locator('[data-fm=filter]').click();await wait(100);assert.equal(await r.locator('.fm15-filter-pop').isVisible(),true);
 await r.locator('[data-filter-group=status][data-filter-key=OFF]').click();await wait(150);
 const e=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15(),st=s=>{const l=[...new Set(d.bags.filter(b=>b.seatId===s.id&&!b.parentId).map(b=>b.status))];return l;};const site=d.seats.filter(s=>s.siteId==='site-1');
  return {off:site.filter(s=>st(s).includes('OFF')).length,offOrOut:site.filter(s=>st(s).some(x=>x==='OFF'||x==='OUT')).length,weighAnd:site.filter(s=>st(s).some(x=>x==='OFF'||x==='OUT')&&d.bags.some(b=>b.seatId===s.id&&b.needsWeighing)).length,total:site.length};});
 let s=await snap();assert.equal(s.rendered.matching,e.off);assert.equal(await r.locator('[data-filter-count]').innerText(),'1');assert.equal(s.inspectorOpen,false,'filtered-out Seat closes inspector');
 await r.locator('[data-filter-group=status][data-filter-key=OUT]').click();await wait(100);assert.equal((await snap()).rendered.matching,e.offOrOut);
 await r.locator('[data-filter-group=flags][data-filter-key=weigh]').click();await wait(100);s=await snap();assert.equal(s.rendered.matching,e.weighAnd);assert.equal(await r.locator('[data-result-total]').innerText(),`${e.weighAnd} / ${e.total} Seat`);
 assert.equal(await r.locator('.fm15-seat.is-dim').count(),e.total-e.weighAnd);
 await r.locator('[data-filter-group=mode][data-filter-key=HUMAN_MACHINE]').click();await r.locator('[data-filter-group=flags][data-filter-key=no-worker]').click();await r.locator('[data-filter-group=flags][data-filter-key=weigh]').click();await r.locator('[data-filter-group=status][data-filter-key=OUT]').click();await r.locator('[data-filter-group=status][data-filter-key=OFF]').click();await r.locator('[data-filter-group=status][data-filter-key=PLUGIN]').click();await wait(150);
 if((await snap()).rendered.matching===0){assert.equal((await snap()).state,'no-results');}
 await r.locator('.fm15-filter-pop [data-fm=reset-filters]').click();await wait(150);s=await snap();assert.deepEqual(s.filters,{status:[],flags:[],mode:''});assert.equal(s.rendered.matching,e.total);assert.equal(await r.locator('[data-filter-count]').isVisible(),false);
 await p.keyboard.press('Escape');await wait(100);assert.equal(await r.locator('.fm15-filter-pop').isVisible(),false);
 assert.equal(await r.locator('.fm15-toolbar select').count(),0,'Line/WC dropdowns replaced by the Navigation Panel');});
await test('FL15-09 Canvas controls: zoom −/+/%, Fit, drag pan, Ctrl+wheel, minimap viewport + click; LOD; camera kept across pages',async()=>{await open();await toMap();
 let s=await snap();const z0=s.zoom;assert.equal(await r.locator('[data-zoom]').innerText(),Math.round(z0*100)+'%');assert.equal(s.lod,z0<.36?'low':z0<.8?'mid':'full');
 await r.locator('[data-fm=zoom-in]').click();await wait(300);assert.ok(Math.abs((await snap()).zoom-z0*1.25)<.001);await r.locator('[data-fm=zoom-out]').click();await r.locator('[data-fm=zoom-out]').click();await wait(300);assert.ok((await snap()).zoom<z0);
 await r.locator('[data-fm=fit]').click();await wait(300);assert.ok(Math.abs((await snap()).zoom-z0)<.001,'Fit returns to scope fit');
 const box=await r.locator('.fm15-canvas').boundingBox(),before=(await snap()).camera;await p.mouse.move(box.x+box.width/2,box.y+120);await p.mouse.down();await p.mouse.move(box.x+box.width/2-150,box.y+60,{steps:6});await p.mouse.up();await wait(100);
 let c=(await snap()).camera;assert.ok(Math.abs(c.tx-(before.tx-150))<2&&Math.abs(c.ty-(before.ty-60))<2,'drag pans');assert.equal((await snap()).selected,null,'drag does not select');
 await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.keyboard.down('Control');await p.mouse.wheel(0,-400);await p.keyboard.up('Control');await wait(150);assert.ok((await snap()).zoom>z0,'ctrl+wheel zooms');
 for(const [z,lod] of [[1,'full'],[.5,'mid'],[.2,'low']]){await r.locator('[data-fm=fit]').click();await wait(260);
  while(Math.abs((await snap()).zoom-z)>.13&&(await snap()).zoom!==undefined){const cur=(await snap()).zoom;await r.locator(cur<z?'[data-fm=zoom-in]':'[data-fm=zoom-out]').click();await wait(40);if(Math.abs((await snap()).zoom-cur)<.0001)break;}
  const now=await snap();assert.equal(now.lod,now.zoom<.36?'low':now.zoom<.8?'mid':'full');}
 assert.equal(await r.locator('.fm15-minimap').isVisible(),true);const vb=await r.locator('[data-mini-view]').evaluate(n=>['x','y','width','height'].map(k=>Number(n.getAttribute(k))));c=(await snap()).camera;
 assert.ok(Math.abs(vb[0]+c.tx/c.z)<1&&Math.abs(vb[2]-(await r.locator('.fm15-canvas').evaluate(n=>n.clientWidth))/c.z)<1,'minimap viewport = camera');
 const mm=await r.locator('.fm15-minimap').boundingBox();await p.mouse.click(mm.x+mm.width*.8,mm.y+mm.height*.8);await wait(100);assert.notDeepEqual((await snap()).camera,c,'minimap click navigates');
 assert.match(await r.locator('.fm15-legend').innerText(),/IN[\s\S]*SETUP[\s\S]*ON[\s\S]*OFF[\s\S]*OUT[\s\S]*Chưa có Bag[\s\S]*Bag cần cân[\s\S]*Cảnh báo/);
 const legendBottom=await r.locator('.fm15-legend').boundingBox(),wrap=await r.locator('.fm15-map-wrap').boundingBox();assert.ok(Math.abs(legendBottom.y+legendBottom.height-(wrap.y+wrap.height))<2,'legend docked under the canvas');
 const cam=(await snap()).camera;
 await p.locator('[data-sidebar-page=bags]').click();await wait(400);await p.locator('[data-sidebar-page=factory-layout]').click();await wait(400);s=await snap();assert.equal(s.view,'map');assert.deepEqual(s.camera,cam);});
await test('FL15-10 Seat Card: priority content, semantic badge on white surface, distinct no-worker / no-machine / no-Bag, weighing + warning independent',async()=>{await open();await toMap();
 const d=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15(),st=s=>[...new Set(d.bags.filter(b=>b.seatId===s.id&&!b.parentId).map(b=>b.status))];const site=d.seats.filter(s=>s.siteId==='site-1');
  return {full:site.find(s=>s.workerId&&s.machineId&&st(s).length===1&&d.bags.some(b=>b.seatId===s.id&&b.needsWeighing)&&s.alerts.length)?.id||site.find(s=>s.workerId&&s.machineId&&st(s).length===1&&d.bags.some(b=>b.seatId===s.id&&b.needsWeighing)).id,noWorker:site.find(s=>!s.workerId).id,noMachine:site.find(s=>s.executionMode==='HUMAN_MACHINE'&&!s.machineId).id,noBag:site.find(s=>!st(s).length&&s.workerId)?.id||site.find(s=>!st(s).length).id,
   worker:Object.fromEntries(site.filter(s=>s.workerId).map(s=>[s.id,d.workers.find(w=>w.id===s.workerId)]))};});
 // Read cards at 100% (full level of detail).
 
 const zoomTo1=async()=>{for(let i=0;i<20&&Math.abs((await snap()).zoom-1)>.13;i++){const z=(await snap()).zoom;await r.locator(z<1?'[data-fm=zoom-in]':'[data-fm=zoom-out]').click();await wait(30);}};await zoomTo1();assert.equal((await snap()).lod,'full');
 const card=r.locator(`[data-seat="${d.full}"]`),text=await card.innerText(),w=d.worker[d.full];
 const code=(await card.getAttribute('title')).split(' · ')[0],order=[text.indexOf(code),text.indexOf(w.code),text.indexOf(w.name),text.indexOf('MC-'),text.indexOf('Bag'),text.indexOf('cần cân')];assert.ok(order.every((v,i)=>v>=0&&(i===0||v>=order[i-1])),'priority order '+JSON.stringify({order,text}));
 assert.equal(await card.locator('.person-avatar').count(),1);const style=await card.evaluate(n=>{const c=getComputedStyle(n),b=getComputedStyle(n.querySelector('.fm15-sbadge'));return {bg:c.backgroundColor,left:c.borderLeftWidth,badge:b.backgroundColor};});
 assert.equal(style.bg,'rgb(255, 255, 255)');assert.equal(style.left,'4px');assert.notEqual(style.badge,'rgb(255, 255, 255)');
 assert.match(await r.locator(`[data-seat="${d.noWorker}"]`).innerText(),/Chưa có nhân sự/);assert.match(await r.locator(`[data-seat="${d.noMachine}"]`).innerText(),/Chưa gán máy/);assert.match(await r.locator(`[data-seat="${d.noBag}"]`).innerText(),/Chưa có Bag/);
 assert.equal(await r.locator(`[data-seat="${d.noBag}"]`).getAttribute('data-status'),'NONE');
 const statuses=await r.locator('.fm15-seat').evaluateAll(n=>[...new Set(n.map(x=>x.dataset.status))].sort());for(const k of ['IN','SETUP','ON','OFF','OUT','PAUSE','PLUGIN','PENDING','MIXED','NONE'])assert.ok(statuses.includes(k),'status present '+k);
 const weighSeat=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15();return d.bags.find(b=>b.needsWeighing&&b.status==='ON').seatId;});assert.equal(await r.locator(`[data-seat="${weighSeat}"]`).getAttribute('data-status'),'ON','weighing does not change the production status');
 assert.match(await r.locator(`[data-seat="${weighSeat}"] .fm15-weigh`).innerText(),/cần cân/);assert.ok(await r.locator('.fm15-seat-alert').count()>0);});
await test('FL15-11 Seat click → inspector (Bag (n) parent/child, Nguồn lực, Thông tin), warnings, Bag modal read-only; Esc returns focus',async()=>{await open();await toMap();
 const id=await p.evaluate(()=>{const d=SEVAGO_FACTORY_DEMO_V15();return d.bags.find(b=>b.parentId&&d.seats.find(s=>s.id===b.seatId).siteId==='site-1').seatId;});
 await r.locator(`[data-seat="${id}"]`).focus();await p.keyboard.press('Enter');await wait(200);let s=await snap();assert.equal(s.selected,id);assert.equal(s.inspectorOpen,true);
 assert.match(await r.locator('.fm15-inspector').innerText(),/Bag \(\d+\)[\s\S]*Bag con/);await r.locator('[data-insp-tab=resources]').click();assert.match(await r.locator('.fm15-insp-body').innerText(),/Người vận hành[\s\S]*Máy/);
 await r.locator('[data-insp-tab=info]').click();assert.match(await r.locator('.fm15-insp-body').innerText(),/Workcenter[\s\S]*Lịch sử Master Data/);await r.locator('[data-insp-tab=bags]').click();
 await r.locator('[data-bag-open]').first().click();await wait(200);assert.equal(await p.locator('.fm-bag-modal[open]').count(),1);assert.match(await p.locator('.fm-bag-modal').innerText(),/Chỉ xem/);await p.keyboard.press('Escape');await wait(200);
 const alertSeat=await p.evaluate(()=>SEVAGO_FACTORY_DEMO_V15().seats.find(s=>s.siteId==='site-1'&&s.alerts.length).id);await r.locator(`[data-seat="${alertSeat}"]`).click();await wait(150);assert.match(await r.locator('.fm15-insp-alerts').innerText(),/giả lập/);
 await r.locator(`[data-seat="${alertSeat}"]`).focus();await p.keyboard.press('Escape');await wait(150);assert.equal((await snap()).inspectorOpen,false);assert.equal(await p.evaluate(()=>document.activeElement?.dataset.seat),alertSeat);
 assert.equal(await r.locator('.fm15-inspector button,.fm15-inspector [role=button]').evaluateAll(n=>n.filter(x=>/Gán|Điều phối|Lưu|Đổi trạng thái/i.test(x.textContent)).length),0,'no write/dispatch action');});
await test('FL15-12 Resource lists (V1 rule) from the toolbar Nguồn lực; Seat link locates the Seat on the map',async()=>{await open();await r.locator('.fm15-toolbar [data-fm=resources]').click();await wait(200);await r.locator('[data-resource-tab="0"]').click().catch(()=>{});await wait(150);
 assert.equal((await snap()).resourceTab,0);const rows=await r.locator('.fm15-resource tbody tr').count();assert.equal(rows,await p.evaluate(()=>SEVAGO_FACTORY_DEMO_V15().workers.filter(w=>w.siteId==='site-1'&&w.waitingDispatch&&w.resourceStatus==='AVAILABLE').length));
 await r.locator('.fm15-resource [data-locate-seat]').first().click();await wait(400);const s=await snap();assert.equal(s.view,'map');assert.ok(s.selected);assert.equal(s.inspectorOpen,true);assert.ok(await inView(`[data-me-page=factory-layout] [data-seat="${s.selected}"]`));});
await test('FL15-13 Refresh keeps zoom, pan, scope and selection; stale response after a scope change is ignored',async()=>{await open();await toMap();
 await r.locator('.fm15-tree [data-toggle=u-unit-12]').click();await r.locator('.fm15-tree [data-nav=line][data-target=line-line-23]').click();await wait(300);await r.locator('[data-fm=zoom-in]').click();await wait(300);
 const id=await r.locator('.fm15-z-line.is-active').evaluate(()=>SEVAGO_FACTORY_DEMO_V15().seats.find(s=>s.lineId==='line-line-23').id);await r.locator(`[data-seat="${id}"]`).click();await wait(100);
 const before=await snap();await r.locator('[data-fm=refresh]').click();await wait(80);await wait(500);const after=await snap();
 assert.deepEqual(after.camera,before.camera);assert.deepEqual(after.scope,before.scope);assert.equal(after.selected,id);assert.equal(after.inspectorOpen,true);assert.match(await r.locator('[data-refreshed]').innerText(),/Cập nhật/);
 await r.locator('[data-fm=refresh]').click();await r.locator('.fm15-tree [data-nav=unit][data-target=u-unit-12]').click();await wait(500);const s=await snap();assert.equal(s.scope.unit,'u-unit-12');assert.equal(s.scope.line,'');});
await test('FL15-14 States: API error + retry, disconnected banner, Site chưa cấu hình (map), small Site with unconfigured Xưởng, no permission',async()=>{await open();
 await select('[data-scenario]','error');assert.equal((await snap()).state,'error');assert.equal(await r.locator('.fm15-summary').isVisible(),false);assert.equal(await r.locator('.fm15-scope-actions [data-fm=fullscreen]').isVisible(),true,'actions stay reachable');await r.locator('[data-fm=retry]').click();await wait(500);let s=await snap();assert.equal(s.state,'');assert.equal(s.mutationsEnabled,false);
 await select('[data-scenario]','disconnected');assert.equal(await r.locator('[data-banner=disconnected]').isVisible(),true);await r.locator('[data-fm=reconnect]').click();assert.equal((await snap()).connected,true);
 await select('[data-scenario]','empty');s=await snap();assert.equal(s.counts.seats,0);assert.equal(s.state,'empty');assert.match(await r.locator('.fm15-state').innerText(),/Site chưa cấu hình Layout/);
 await select('[data-scenario]','normal');await r.locator('.fm15-tree [data-nav=site][data-target=site-2]').click();await wait(400);s=await snap();assert.equal(s.scope.site,'site-2');assert.equal(s.state,'');assert.equal(s.rendered.seats,(await expected({site:'site-2'})).seats);
 assert.match(await r.locator('.fm15-z-unit[data-unit=u-unit-22]').innerText(),/chưa cấu hình/);
 await select('[data-scenario]','no-permission');s=await snap();assert.equal(s.state,'no-permission');assert.match(await r.locator('.fm15-state').innerText(),/Không có quyền xem trang/);assert.equal(await p.locator('.me-workspace [data-sidebar-page]').count()>0,true,'shell kept');
 await select('[data-scenario]','normal');assert.equal((await snap()).state,'');});
await test('FL15-15 Chỉnh sửa (read-only, as before): monitor role disabled; manager sees structure banner and returns to Giám sát',async()=>{await open();
 await select('[data-role]','monitor');assert.equal(await r.locator('.fm15-scope-actions [data-mode=builder]').isDisabled(),true);await select('[data-role]','manager');
 await r.locator('.fm15-scope-actions [data-mode=builder]').click();await wait(300);let s=await snap();assert.equal(s.mode,'builder');assert.equal(s.view,'map');assert.equal(await r.locator('[data-banner=builder]').isVisible(),true);assert.equal(await r.locator('.sevago-primary-tabs').isVisible(),false);
 const zoomed=async()=>{for(let i=0;i<20&&(await snap()).zoom<.85;i++){await r.locator('[data-fm=zoom-in]').click();await wait(30);}};await zoomed();assert.match(await r.locator('.fm15-seat').first().innerText(),/ACTIVE/);
 await r.locator('.fm15-scope-actions [data-mode=monitor]').click();await wait(200);s=await snap();assert.equal(s.mode,'monitor');assert.equal(s.mutationsEnabled,false);});
await test('FL15-21 Compact Header: actions on the Summary Bar row right after Seat cảnh báo, right-aligned, 32px / gap 8; Chỉnh sửa = icon + label, Toàn màn hình = icon button + tooltip; Canvas fills the height without page scroll; narrow → Summary Bar scrolls, never covers the actions',async()=>{
 for(const [w,h] of [[1920,1080],[1440,900],[1280,800],[1024,768],[1024,600]]){await open({width:w,height:h});
  const m=await r.evaluate(n=>{const R=e=>e.getBoundingClientRect(),bar=n.querySelector('.fm15-scopebar'),sum=n.querySelector('.fm15-summary'),act=n.querySelector('.fm15-scope-actions'),bs=[...act.children],last=sum.lastElementChild,body=n.querySelector('.fm15-body');
   return {last:last.textContent.replace(/\s+/g,' ').trim(),order:R(act).left>=R(sum).right-0.5,sameRow:Math.abs((R(act).top+R(act).bottom)/2-(R(sum).top+R(sum).bottom)/2)<=1,right:Math.round(R(bar).right-R(act).right),h:bs.map(b=>b.offsetHeight),gap:getComputedStyle(act).columnGap,
    edit:[Boolean(bs[0].querySelector('svg')),bs[0].textContent.trim()],full:[Boolean(bs[1].querySelector('svg')),bs[1].textContent.trim(),bs[1].getAttribute('aria-label'),bs[1].offsetWidth],sumWrap:getComputedStyle(sum).flexWrap,sumOverflow:getComputedStyle(sum).overflowX,
    fill:Math.round(innerHeight-R(body).bottom),page:[document.scrollingElement.scrollHeight>innerHeight,document.scrollingElement.scrollWidth>innerWidth]};});
  assert.match(m.last,/Seat cảnh báo/);assert.deepEqual([m.order,m.sameRow,m.right,m.h,m.gap,m.edit,m.full,m.sumWrap,m.sumOverflow,m.fill,m.page],[true,true,0,[32,32],'8px',[true,'Chỉnh sửa'],[true,'','Toàn màn hình',32],'nowrap','auto',8,[false,false]],w+'×'+h+' '+JSON.stringify(m));}
 await r.locator('.fm15-scope-actions [data-fm=fullscreen]').hover();await wait(700);assert.ok(await p.locator('.ff-tip:visible').filter({hasText:'Toàn màn hình'}).count(),'shared tooltip');});
await test('FL15-16 Navigation Panel collapses to widen the canvas; camera kept; Fullscreen keeps data, filters and view',async()=>{await open();await toMap();
 await r.locator('[data-fm=filter]').click();await r.locator('[data-filter-group=status][data-filter-key=ON]').click();await p.keyboard.press('Escape');
 const w0=(await r.locator('.fm15-canvas').boundingBox()).width,cam=(await snap()).camera;await r.locator('.fm15-nav [data-fm=nav]').click();await wait(200);
 assert.equal(await r.locator('.fm15-nav').isVisible(),false);const w1=(await r.locator('.fm15-canvas').boundingBox()).width;assert.ok(w1>w0+200,`${w0}→${w1}`);assert.deepEqual((await snap()).camera,cam);
 await r.locator('.fm15-rail [data-fm=nav]').click();await wait(150);assert.equal(await r.locator('.fm15-nav').isVisible(),true);
 const before=await snap();await r.locator('[data-fm=fullscreen]').click();await wait(400);const after=await snap();
 assert.deepEqual(after.filters,before.filters);assert.deepEqual(after.scope,before.scope);assert.equal(after.view,'map');assert.equal(after.rendered.seats,before.rendered.seats);
 if(await p.evaluate(()=>Boolean(document.fullscreenElement)))await p.evaluate(()=>document.exitFullscreen());});
await test('FL15-17 Responsive 1920×1080, 1440×900, tablet 768×1024, MES 1024×600: no page overflow; narrow = overlay panels',async()=>{
 for(const vp of [{width:1920,height:1080},{width:1440,height:900},{width:768,height:1024},{width:1024,height:600}]){await open(vp);await toMap();
  if(vp.width<=1100)assert.equal(await r.locator('.fm15-nav').isVisible(),false,'nav collapsed by default on narrow');
  const seat=await p.evaluate(()=>{const c=document.querySelector('[data-me-page=factory-layout] .fm15-canvas').getBoundingClientRect();return [...document.querySelectorAll('[data-me-page=factory-layout] .fm15-seat')].find(n=>{const b=n.getBoundingClientRect();return b.left>c.left+4&&b.top>c.top+4&&b.right<c.right-200&&b.bottom<c.bottom-160;})?.dataset.seat;});
  assert.ok(seat,'a visible Seat');await r.locator(`[data-seat="${seat}"]`).click();await wait(250);
  const o=await p.evaluate(()=>({doc:document.documentElement.scrollWidth-innerWidth,main:(m=>m.scrollWidth-m.clientWidth)(document.querySelector('[data-me-page=factory-layout] .fm15-main'))}));assert.ok(o.doc<=0&&o.main<=0,JSON.stringify({vp,o}));
  const insp=await r.locator('.fm15-inspector').evaluate(n=>getComputedStyle(n).position);assert.equal(insp,vp.width<1280?'absolute':'static',JSON.stringify(vp));
  assert.equal(await r.locator('[data-search]').isVisible(),true);await p.screenshot({path:path.join(out,`map-${vp.width}x${vp.height}.png`)});
  if(vp.width<1280){await r.locator('.fm15-backdrop').click({position:{x:10,y:10}});await wait(150);assert.equal((await snap()).inspectorOpen,false,'backdrop closes overlay');}}});
await test('FL15-18 Rollback: the internal flag mounts the legacy V1 UI on the same route; Layout Nhà máy 2 untouched',async()=>{await open(undefined,()=>localStorage.setItem('sevago-factory-layout-ui','v1'));const s=await snap();assert.equal(s.ui,undefined);assert.ok(await r.locator('.fm-scope').isVisible());assert.equal(await r.locator('.fm15-root').count(),0);
 await p.evaluate(()=>localStorage.removeItem('sevago-factory-layout-ui'));await p.locator('[data-sidebar-page=factory-layout-2]').click();await wait(800);assert.equal(await p.locator('[data-me-page=factory-layout-2] .fm15-root').count(),0);assert.equal(await p.locator('[data-me-page=factory-layout-2] iframe').count()>=1,true);});
}finally{fs.writeFileSync(path.join(__dirname,'factory-layout-v15-results.json'),JSON.stringify({generated:new Date().toISOString(),url:URL,results},null,1));await browser.close();
 const failed=results.filter(x=>x.status!=='PASS');console.log(`\n${results.length-failed.length}/${results.length} PASS`);process.exitCode=failed.length?1:0;}
})();
