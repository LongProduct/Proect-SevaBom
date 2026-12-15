/* Focused Header hotfix: original Solid SVG, unchanged geometry/states/navigation. */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const url=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6471';
const handoff=process.argv[2],out=process.env.SEVAGO_TEST_OUTPUT||'/tmp/sevago-hotfix371-tests';
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true}),context=await b.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',offline:!!handoff});
 const p=await context.newPage(),errors=[],requests=[],results=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/figma\.com|fonts\.googleapis.*Material|fonts\.gstatic.*material/.test(r.url()))requests.push(r.url())});
 const test=async(name,fn)=>{try{await fn();results.push({name,pass:true});console.log('PASS',name)}catch(e){results.push({name,pass:false,error:e.message});console.error('FAIL',name,e.message)}};
 try{
  let app=p;
  if(handoff){await p.goto(pathToFileURL(path.resolve(handoff)).href+'#A-02');await p.evaluate(()=>HANDOFF.ready);await p.evaluate(async()=>{HANDOFF.setWidth(1440,900);await HANDOFF.run('A-02',{quick:true})});app=await(await p.locator('#app').elementHandle()).contentFrame()}
  else{await p.goto(url);await p.evaluate(()=>SEVAGO_PLAYGROUND.ready.then(()=>true))}
  await test('Original Seva dots-grid Solid24px asset is rendered through the existing apps API',async()=>{
   const r=JSON.parse(fs.readFileSync('src/shared-icon-registry.json')).icons.apps;
   assert.equal(r.nodeId,'28723:55808');assert.equal(r.style,'Solid');assert.equal(r.sha256,crypto.createHash('sha256').update(fs.readFileSync(r.asset)).digest('hex'));
   const actual=await app.locator('.app-header #apps svg').evaluate(e=>({style:e.dataset.iconStyle,name:e.dataset.iconName,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,viewBox:e.getAttribute('viewBox'),paths:[...e.querySelectorAll('path')].map(n=>n.getAttribute('d')),hidden:e.getAttribute('aria-hidden')}));
   assert.equal(actual.style,'Solid');assert.equal(actual.name,'apps');assert.equal(actual.w,24);assert.equal(actual.h,24);assert.equal(actual.viewBox,'0 0 24 24');assert.equal(actual.hidden,'true');
   const original=[...fs.readFileSync(r.asset,'utf8').matchAll(/<path d="([^"]+)"/g)].map(m=>m[1]);assert.equal(original.length,9);assert.deepEqual(actual.paths,original);
  });
  const read=async(page)=>page.locator('.app-header #apps').evaluate(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect(),svg=e.querySelector('svg'),v=svg.getBoundingClientRect(),shape=svg.querySelector('path,[stroke]'),ss=getComputedStyle(shape);return{button:{x:r.x,y:r.y,w:r.width,h:r.height,padding:s.padding,gap:s.gap,color:s.color,background:s.backgroundColor,border:s.border,outline:s.outline,borderRadius:s.borderRadius,align:s.alignItems,justify:s.justifyContent},icon:{x:v.x,y:v.y,w:v.width,h:v.height},paint:svg.dataset.iconStyle==='Solid'?ss.fill:ss.stroke}});
  if(!handoff){
   const baselineFile=process.env.SEVAGO_BASELINE_HTML;
   assert(baselineFile,'SEVAGO_BASELINE_HTML is required for fresh before/after verification');
   const before=await context.newPage();await before.route('**/__launcher-before__',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync(baselineFile)}));await before.goto(url+'/__launcher-before__');await before.evaluate(()=>SEVAGO_PLAYGROUND.ready.then(()=>true));
   await test('Only the apps mapping changes; all other semantic records and aliases are identical',async()=>{const a=await app.evaluate(()=>({icons:SEVAGO_ICON.registry.icons,aliases:SEVAGO_ICON.registry.aliases})),old=await before.evaluate(()=>({icons:SEVAGO_ICON.registry.icons,aliases:SEVAGO_ICON.registry.aliases}));delete a.icons.apps;delete old.icons.apps;assert.deepEqual(a,old)});
   await test('Button/icon geometry, padding, gap, color and interaction states match the captured baseline',async()=>{
    for(const state of ['default','hover','focus','disabled']){
     for(const page of [before,p]){await page.mouse.move(1400,950);await page.locator('#apps').evaluate(e=>{e.disabled=false;e.blur()});if(state==='hover')await page.locator('#apps').hover();if(state==='focus')await page.locator('#apps').focus();if(state==='disabled')await page.locator('#apps').evaluate(e=>e.disabled=true)}
     assert.deepEqual(await read(p),await read(before),state);
    }
    await p.locator('#apps').evaluate(e=>e.disabled=false);
   });
   await before.close();
   await test('All27 module Headers keep the same Solid24px trigger and launcher interactions',async()=>{
    const modules=await p.evaluate(()=>SEVAGO_SHELL.snapshot().modules);assert.equal(modules.length,27);
    for(const m of modules){await p.evaluate(id=>SEVAGO_SHELL.navigate(id),m.id);assert.equal(await p.locator('#apps svg').getAttribute('data-icon-style'),'Solid');assert.equal((await p.locator('#apps svg').boundingBox()).width,24);await p.locator('#apps').click();await p.waitForFunction(()=>document.querySelector('#sevago-app-launcher').open);assert.equal(await p.locator('#apps').getAttribute('aria-expanded'),'true');await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#sevago-app-launcher').open);assert.equal(await p.locator('#apps').getAttribute('aria-expanded'),'false')}
    await p.evaluate(()=>SEVAGO_SHELL.navigate('component'));await p.evaluate(()=>SEVAGO_PLAYGROUND.ready.then(()=>true));
   });
  }else{
   await test('A-02/D-17 retain existing anchors, IDs and declare the Solid exception',async()=>{const m=await p.evaluate(()=>HANDOFF.meta);const ids=[...m.components,...m.features].map(x=>x.id);assert.equal(new Set(ids).size,ids.length);for(const id of ['A-02','D-17'])assert(m.components.find(c=>c.id===id).rules.join(' ').includes('Solid'));assert(p.url().endsWith('#A-02'))});
  }
  await test('Launcher opens from the trigger, searches and closes with Escape/outside click',async()=>{
   await app.locator('#apps').click();await app.waitForFunction(()=>document.querySelector('#sevago-app-launcher').open);await app.locator('.sl-search input').fill('cham cong');assert.equal(await app.locator('.sl-app').count(),1);assert.equal(await app.locator('.sl-app').getAttribute('data-module'),'attendance');await p.keyboard.press('Escape');await app.waitForFunction(()=>!document.querySelector('#sevago-app-launcher').open);
   await app.locator('#apps').click();await app.waitForTimeout(350);await app.locator('#sevago-app-launcher').evaluate(e=>{const event=new MouseEvent('click',{bubbles:true,clientX:1100,clientY:40});e.dispatchEvent(event)});await app.waitForFunction(()=>!document.querySelector('#sevago-app-launcher').open);
  });
  await test('Solid follows inherited color without resizing; responsive Header remains unchanged',async()=>{
   const colors=await app.locator('#apps').evaluate(e=>{const old=e.style.color;e.style.color='rgb(180,35,24)';const svg=e.querySelector('svg'),fill=getComputedStyle(svg.querySelector('path')).fill;e.style.color=old;return{fill,w:svg.getBoundingClientRect().width,h:svg.getBoundingClientRect().height}});assert.deepEqual(colors,{fill:'rgb(180, 35, 24)',w:24,h:24});
   for(const width of [1440,768,390]){if(handoff)await p.evaluate(w=>HANDOFF.setWidth(w,900),width);else await p.setViewportSize({width,height:900});assert.equal(await app.locator('#apps svg').evaluate(e=>getComputedStyle(e).width),'24px');assert.equal(await app.locator('.app-header').evaluate(e=>e.offsetHeight),56)}
   if(handoff)await p.evaluate(()=>HANDOFF.setWidth(1440,900));else await p.setViewportSize({width:1440,height:1000});await app.locator('.app-header').screenshot({path:path.join(out,'header-solid.png')});
  });
  await test('No runtime icon network dependency or uncaught JavaScript error',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(requests,[])});
 }finally{await b.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({at:new Date().toISOString(),target:handoff||url,results,errors,requests},null,2))}
 if(results.some(r=>!r.pass))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
