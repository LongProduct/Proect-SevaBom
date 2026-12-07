/* Real-browser Sidebar V3.1 acceptance; no production menu/permission mutations. */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const url=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6223';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1440,height:900}}),p=await context.newPage(),errors=[],results=[];
 p.on('pageerror',e=>errors.push(e.message));
 const out=process.env.SEVAGO_SIDEBAR_EVIDENCE_DIR||path.join(__dirname,'shared-sidebar-v31-artifacts');fs.mkdirSync(out,{recursive:true});
 const test=async(name,run)=>{try{await run();results.push({name,pass:true});console.log('PASS',name);}catch(e){results.push({name,pass:false,error:e.stack});console.log('FAIL',name,e.stack);}};
 const nav=()=>p.locator('.me-workspace .sevago-shared-sidebar'),config=()=>nav().locator('[data-sidebar-group=configuration]'),toggle=()=>nav().locator('[data-sidebar-collapse]');
 const settle=()=>p.waitForTimeout(230);
 const geometryBaseline=()=>{const file=process.env.SEVAGO_SIDEBAR_BASELINE;if(file)return JSON.parse(fs.readFileSync(file,'utf8'));const official={header:{x:0,y:0,width:1440,height:56},content:{x:214,y:56,width:1226,height:844}};return {bags:official,'factory-layout-2':official};};
 const go=async id=>{await p.evaluate(id=>SEVAGO_SHELL.navigate('manufacturing-execution',id),id);await settle();};
 await p.goto(url+'/#/apps/manufacturing-execution/workers');await nav().waitFor();await p.evaluate(()=>document.fonts.ready);await settle();
 await test('V3.1 dimensions, brand, typography and fixed footer; unchanged header and natural content flow',async()=>{
  assert.equal(await nav().evaluate(e=>e.offsetWidth),214);assert.equal(await config().evaluate(e=>e.offsetHeight),40);assert.equal(await nav().locator('[data-sidebar-page=workers]').evaluate(e=>e.offsetHeight),40);
  assert.equal(await nav().evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(7, 85, 75)');
  assert.equal(await toggle().evaluate(e=>e.offsetHeight),40);assert.equal((await toggle().boundingBox()).y+40,900);
  const baseline=geometryBaseline().bags;
  for(const [selector,key] of [['.app-header','header'],['.me-content','content']]){const rect=await p.locator(selector).boundingBox();assert.deepEqual(rect,baseline[key]);}
  assert.equal(await nav().evaluate(e=>getComputedStyle(e).fontFamily),await p.locator('.workspace').evaluate(e=>getComputedStyle(e).fontFamily));
 });
 await test('Original menu order/labels/routes and six children; empty group hidden; no third level',async()=>{
  assert.deepEqual(await nav().locator('.ss-list>button>.ss-label').allTextContents(),['Danh sách bag','Danh sách Cân Bag','Quản lý từ chối In','Quản lý đổi trả','Quản lý yêu cầu cấp Solder','Quản lý trạng thái máy móc','Đá sổ','Điều chuyển tạm','Layout Nhà máy','Layout Nhà máy 2','Cấu hình','Cân MC']);
  assert.equal(await nav().locator('.ss-child').count(),6);assert.equal(await nav().locator('[data-sidebar-page=reports]').count(),0);assert.equal(await nav().locator('.ss-child [data-sidebar-group]').count(),0);
  assert.equal(await nav().locator('.ss-icon').first().evaluate(e=>e.getBoundingClientRect().width),20);assert.equal(await nav().locator('.ss-icon').first().getAttribute('data-icon-ready'),'true');
 });
 await test('Direct level 2 route highlights child/parent; group toggles without navigation; 160ms submenu',async()=>{
  assert.equal(await config().getAttribute('aria-expanded'),'true');assert.equal(await nav().locator('[data-sidebar-page=workers]').getAttribute('aria-current'),'page');assert(await config().evaluate(e=>e.classList.contains('ss-parent-active')));
  const hash=await p.evaluate(()=>location.hash);await config().click();await settle();assert.equal(await config().getAttribute('aria-expanded'),'false');assert.equal(await p.evaluate(()=>location.hash),hash);assert(await nav().locator('.ss-children').evaluate(e=>e.inert));
  await config().click();await settle();assert.equal(await config().getAttribute('aria-expanded'),'true');assert.equal(await nav().locator('.ss-children').evaluate(e=>getComputedStyle(e).transitionDuration),'0.16s, 0.16s');
  await go('scales');assert.equal(await nav().locator('[data-sidebar-page=scales]').getAttribute('aria-current'),'page');await p.reload();await nav().waitFor();assert.equal(await config().getAttribute('aria-expanded'),'true');
 });
 await test('Level 1 active, hover, rounded indicator and keyboard focus with prescribed timing',async()=>{
  await go('stone-book');const b=nav().locator('[data-sidebar-page=stone-book]');assert.equal(await b.getAttribute('aria-current'),'page');assert.equal(await b.evaluate(e=>getComputedStyle(e).borderRadius),'7px');assert.equal(await b.evaluate(e=>getComputedStyle(e,'::before').width),'3px');assert.equal(await b.evaluate(e=>getComputedStyle(e).transitionDuration),'0.12s, 0.12s');
  const plain=nav().locator('[data-sidebar-page=bags]');const bg=await plain.evaluate(e=>getComputedStyle(e).backgroundColor);await plain.hover();await p.waitForTimeout(140);assert.notEqual(await plain.evaluate(e=>getComputedStyle(e).backgroundColor),bg);await plain.focus();assert.equal(await plain.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
 });
 await test('Truncated level 1 tooltip uses full original label, outside clipping area, no native duplicate',async()=>{
  const b=nav().locator('[data-sidebar-page=solder-requests]');assert(await b.locator('.ss-label').evaluate(e=>e.scrollWidth>e.clientWidth));await b.hover();const tip=p.locator('.ss-tooltip');await tip.waitFor();assert.equal(await tip.textContent(),await b.getAttribute('aria-label'));assert.equal(await b.getAttribute('title'),null);assert.equal(await tip.evaluate(e=>e.parentElement.tagName),'BODY');assert.equal(await tip.evaluate(e=>getComputedStyle(e).whiteSpace),'normal');await p.mouse.move(500,400);assert.equal(await tip.count(),0);
 });
 await test('Collapse retains module state, 56px width, icon-only active and full label tooltip',async()=>{
  await toggle().click();await settle();assert.equal(await nav().evaluate(e=>e.offsetWidth),56);assert.equal(await nav().evaluate(e=>getComputedStyle(e).transitionDuration),'0.2s');assert.equal(await nav().locator('[data-sidebar-page=stone-book]>.ss-label').evaluate(e=>getComputedStyle(e).display),'none');
  await p.evaluate(()=>SEVAGO_SHELL.navigate('workflow'));await go('stone-book');assert.equal(await nav().evaluate(e=>e.offsetWidth),56);const b=nav().locator('[data-sidebar-page=stone-book]');await b.hover();assert.equal(await p.locator('.ss-tooltip').textContent(),'Đá sổ');await p.mouse.move(500,400);
 });
 await test('Collapsed flyout selects child without expanding and active route survives Back/Forward',async()=>{
  await config().click();const fly=p.locator('.ss-flyout');await fly.waitFor();assert.equal(await fly.locator('button').count(),6);assert.equal(await config().getAttribute('aria-expanded'),'true');await fly.locator('[data-sidebar-page=workers]').click();await settle();assert(p.url().endsWith('/workers'));assert.equal(await nav().evaluate(e=>e.offsetWidth),56);assert.equal(await fly.count(),0);await p.goBack();await settle();assert(p.url().endsWith('/stone-book'));await p.goForward();await settle();assert(p.url().endsWith('/workers'));
 });
 await test('Flyout keyboard navigation, Escape focus return, outside click, Tab and resize dismiss',async()=>{
  await config().focus();await p.keyboard.press('Enter');await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.dataset.sidebarPage),'worker-teams');await p.keyboard.press('End');assert.equal(await p.evaluate(()=>document.activeElement.dataset.sidebarPage),'out-qc-kcs');await p.keyboard.press('Escape');assert.equal(await p.locator('.ss-flyout').count(),0);assert.equal(await p.evaluate(()=>document.activeElement.dataset.sidebarGroup),'configuration');assert(await config().evaluate(e=>!!document.getElementById(e.getAttribute('aria-controls'))));
  await p.keyboard.press('Enter');await p.keyboard.press('Tab');assert.equal(await p.evaluate(()=>document.activeElement.dataset.sidebarPage),'worker-teams');await p.keyboard.press('Shift+Tab');assert.equal(await p.locator('.ss-flyout').count(),0);await config().click();await p.locator('.me-content h1:visible').click();assert.equal(await p.locator('.ss-flyout').count(),0);
  await config().click();await p.setViewportSize({width:1439,height:900});await p.waitForTimeout(60);assert.equal(await p.locator('.ss-flyout').count(),0);await p.setViewportSize({width:1440,height:900});
 });
 await test('Footer stays fixed and independent nav scroll dismisses tooltip/flyout',async()=>{
  await p.setViewportSize({width:768,height:400});await config().click();await p.locator('.ss-flyout').waitFor();await nav().locator('.ss-list').evaluate(e=>e.scrollTop=70);await p.waitForTimeout(60);assert.equal(await p.locator('.ss-flyout').count(),0);assert.equal((await toggle().boundingBox()).y+40,400);assert(await nav().locator('.ss-list').evaluate(e=>e.scrollHeight>e.clientHeight));await p.setViewportSize({width:1440,height:900});await nav().locator('.ss-list').evaluate(e=>e.scrollTop=0);await settle();
 });
 await test('Factory layout 2 content/header geometry and iframe instance survive sidebar interactions',async()=>{
  await toggle().click();await settle();await go('factory-layout-2');await p.waitForFunction(()=>!!SEVAGO_FACTORY_MONITOR_2_INSPECT());await p.evaluate(()=>{window.__sidebarFactoryFrame=document.querySelector('[data-me-page=factory-layout-2] iframe');});
  const baseline=geometryBaseline()['factory-layout-2'];assert.deepEqual(await p.locator('.me-content').boundingBox(),baseline.content);assert.deepEqual(await p.locator('.app-header').boundingBox(),baseline.header);
  await toggle().click();await settle();await toggle().click();await settle();assert(await p.evaluate(()=>__sidebarFactoryFrame===document.querySelector('[data-me-page=factory-layout-2] iframe')));await p.screenshot({path:path.join(out,'factory-layout-2.png')});await go('workers');await p.screenshot({path:path.join(out,'expanded-child.png')});
 });
 // Fixture mounts the exact exported shared component. Permission data belongs only to this test.
 await p.evaluate(()=>{window.qaHost=document.createElement('section');qaHost.className='sevago-module-host me-workspace';qaHost.style.cssText='position:fixed;inset:56px 0 0;z-index:100;height:calc(100vh - 56px)';document.body.append(qaHost);window.qaItems=[{id:'root',label:'Trang chính'},{id:'group',label:'Nhóm điều hướng có tên rất dài '.repeat(8),children:[{id:'one',label:'Tên menu con đầy đủ rất dài '.repeat(12)},{id:'two',label:'Menu hai'},{id:'three',label:'Menu ba'}]},{id:'empty',label:'Nhóm rỗng',children:[]},{id:'deep',label:'Nhóm ba cấp',children:[{id:'nested',label:'Cấp hai chứa nhóm',children:[{id:'third',label:'Cấp ba'}]}]}];window.qaCalls=[];window.qaState={active:'one',expanded:{},collapsed:false};window.qaNav=SEVAGO_SHARED_SIDEBAR.create({moduleId:'qa-sidebar',label:'QA Sidebar',items:qaItems,state:qaState,onNavigate:id=>{qaCalls.push(id);qaNav.setActive(id);},access:{status:'loading'}});qaHost.append(qaNav.element);qaNav.restore();});
 const qa=()=>p.locator('[aria-label="QA Sidebar"].sevago-shared-sidebar');
 await test('Initial permission loading renders no unverified menu; no disabled/locked items',async()=>{assert.equal(await qa().locator('[data-sidebar-page]').count(),0);assert.equal(await qa().locator('nav').getAttribute('aria-busy'),'true');assert.match(await qa().locator('[role=status]').textContent(),/Đang tải/);});
 await test('Resolved access hides denied entries, empty groups and third level; one child preserves hierarchy',async()=>{
  await p.evaluate(()=>qaNav.setAccess({status:'ready',canAccess:item=>!['root','two','three'].includes(item.id)}));await settle();assert.deepEqual(await qa().locator('.ss-list>button').evaluateAll(es=>es.map(e=>e.dataset.sidebarPage)),['group']);assert.deepEqual(await qa().locator('.ss-child').evaluateAll(es=>es.map(e=>e.dataset.sidebarPage)),['one']);assert.equal(await qa().locator('[disabled], [aria-disabled=true]').count(),0);assert.equal(await qa().locator('[data-sidebar-page=third]').count(),0);assert.equal(await qa().locator('[data-sidebar-group=group]').getAttribute('aria-expanded'),'true');
 });
 await test('Level 2 and parent full-label tooltips wrap, clamp to viewport and preserve original source',async()=>{
  for(const id of ['group','one']){const b=qa().locator(`[data-sidebar-page=${id}]`);await b.hover();await p.locator('.ss-tooltip').waitFor();assert.equal(await p.locator('.ss-tooltip').textContent(),await b.getAttribute('aria-label'));const r=await p.locator('.ss-tooltip').boundingBox();assert(r.x>=8&&r.x+r.width<=1440-7&&r.y>=8&&r.y+r.height<=900-7);assert(r.height>40);await p.mouse.move(900,100);}
  await qa().locator('[data-sidebar-collapse]').click();await settle();await qa().locator('[data-sidebar-group=group]').click();await p.locator('.ss-flyout button').hover();assert.equal(await p.locator('.ss-tooltip').textContent(),await qa().locator('.ss-child').getAttribute('aria-label'));
 });
 await test('Collapsed flyout uses filtered children; revocation/loading close popup immediately',async()=>{
  assert.equal(await p.locator('.ss-flyout button').count(),1);await p.evaluate(()=>qaNav.setAccess({status:'loading'}));assert.equal(await p.locator('.ss-flyout,.ss-tooltip').count(),0);assert.equal(await qa().locator('[data-sidebar-page]').count(),0);
  await p.evaluate(()=>qaNav.setAccess({status:'ready',canAccess:item=>item.id!=='group'}));assert.equal(await qa().locator('[data-sidebar-page=group]').count(),0);assert.equal(await qa().locator('[data-sidebar-page=one]').count(),0);assert.equal(await qa().locator('[data-sidebar-page=root]').count(),1);
 });
 await test('Denied children hide parent; empty/error/throw/unknown access are fail closed',async()=>{
  for(const expression of ['({status:"ready",canAccess:()=>false})','({status:"error"})','({status:"ready",canAccess:()=>{throw Error("offline")}})','({status:"ready",canAccess:()=>Promise.resolve(true)})','({status:"loading"})']){await p.evaluate(expression=>qaNav.setAccess((0,eval)(expression)),expression);assert.equal(await qa().locator('[data-sidebar-page]').count(),0);assert.equal(await qa().locator('[role=status]').count(),1);}
  await p.evaluate(()=>qaNav.setAccess({status:'ready',canAccess:item=>!['one','two','three'].includes(item.id)}));assert.equal(await qa().locator('[data-sidebar-page=group]').count(),0);await p.evaluate(()=>qaNav.setAccess({status:'ready',canAccess:()=>true}));
 });
 await test('Independent instances, unique controls, retained scroll/active and full callback IDs',async()=>{
  assert.equal(await qa().locator('[data-sidebar-group=group]').getAttribute('aria-expanded'),'false');await qa().locator('[data-sidebar-group=group]').click();await p.locator('.ss-flyout [data-sidebar-page=two]').click();assert.deepEqual(await p.evaluate(()=>qaCalls),['two']);assert.equal(await p.locator('.me-workspace:not([style]) [data-sidebar-page=workers]').getAttribute('aria-current'),'page');
  const ids=await p.locator('.sevago-shared-sidebar [id]').evaluateAll(es=>es.map(e=>e.id));assert.equal(new Set(ids).size,ids.length);assert.equal(await p.locator('#sevago-shared-sidebar-v31-style').count(),1);
 });
 await test('Responsive 320/375/650/768/1024/1440: fixed footer, no Sidebar overflow, clamped flyout/tooltip',async()=>{
  for(const width of [320,375,650,768,1024,1440]){await p.setViewportSize({width,height:650});await settle();assert.equal(await qa().evaluate(e=>e.offsetWidth),56);const group=qa().locator('[data-sidebar-group=group]');await p.mouse.move(width-10,50);await group.hover();let r=await p.locator('.ss-tooltip').boundingBox();assert(r.x>=8&&r.x+r.width<=width-7);await group.click();r=await p.locator('.ss-flyout').boundingBox();assert(r.x>=8&&r.x+r.width<=width-7&&r.y>=8&&r.y+r.height<=643);assert.equal((await qa().locator('[data-sidebar-collapse]').boundingBox()).y+40,650);assert.equal(await qa().evaluate(e=>e.scrollWidth),56);if(width===375)await p.screenshot({path:path.join(out,'collapsed-mobile-flyout.png')});await p.keyboard.press('Escape');}
  await qa().locator('[data-sidebar-collapse]').click();await settle();for(const width of [320,375,768,1440]){await p.setViewportSize({width,height:650});assert.equal(await qa().evaluate(e=>e.offsetWidth),214);assert.equal(await qa().evaluate(e=>e.scrollWidth),214);assert.equal((await qa().locator('[data-sidebar-collapse]').boundingBox()).y+40,650);}
 });
 await test('Reduced motion disables only Sidebar transitions; component disposal removes portals/listeners',async()=>{
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await qa().evaluate(e=>getComputedStyle(e).transitionDuration),'0s');assert.equal(await qa().locator('.ss-children').evaluate(e=>getComputedStyle(e).transitionDuration),'0s');await qa().locator('[data-sidebar-group=group]').hover();await p.evaluate(()=>{qaNav.destroy();qaHost.remove();});assert.equal(await p.locator('.ss-sidebar-portal').count(),0);await p.emulateMedia({reducedMotion:'no-preference'});
 });
 await test('Component Playground consumer shares renderer, collapse works and mounted MES state remains independent',async()=>{
  await p.setViewportSize({width:1440,height:900});await p.evaluate(()=>SEVAGO_SHELL.navigate('component','master-table-demo'));const c=p.locator('.workspace>.sevago-shared-sidebar');await c.waitFor();const before=await c.evaluate(e=>e.offsetWidth);await c.locator('[data-sidebar-collapse]').click();await settle();assert.equal(await c.evaluate(e=>e.offsetWidth),56);await c.locator('[data-sidebar-page=master-table-demo]').hover();assert.equal(await p.locator('.ss-tooltip').textContent(),'Master Table Demo');await go('workers');assert.equal(await p.locator('.ss-tooltip').count(),0);assert.equal(await nav().evaluate(e=>e.offsetWidth),214);assert.equal(before,214);
 });
 await test('No browser JavaScript errors',async()=>assert.deepEqual(errors,[]));
 const report={url,date:new Date().toISOString(),results,errors};fs.writeFileSync(path.join(__dirname,'shared-sidebar-v31-results.json'),JSON.stringify(report,null,2));await browser.close();if(results.some(r=>!r.pass))process.exitCode=1;
})();
