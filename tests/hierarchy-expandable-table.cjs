/* Hierarchy & Expandable Table (engine `hierarchy` / `expandable` + SEVAGO_HIERARCHY_TABLE) — Component →
   Master Table Demo → Hierarchy & Expandable Rows. Browser measurements (computed style / geometry), no source reading.
   node tests/hierarchy-expandable-table.cjs   (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, HX_ONLY=regex) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/hierarchy-expandable-table',results=[],measures={};fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p=null,errors=[];
async function open(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});
 await p.goto(URL+'/#/apps/component/master-table-demo');await p.waitForFunction(()=>window.SEVAGO_PLAYGROUND&&window.SEVAGO_HIERARCHY_DEMO);await p.evaluate(()=>SEVAGO_PLAYGROUND.ready);}
async function show(key){await p.evaluate(k=>SEVAGO_PLAYGROUND.selectScenario('hierarchy',k),key);await p.waitForFunction(k=>SEVAGO_HIERARCHY_DEMO.table(k)&&SEVAGO_HIERARCHY_DEMO.snapshot().active===k,key,{timeout:30000});await p.waitForTimeout(400);}
const l1=async key=>(await p.evaluateHandle(k=>SEVAGO_HIERARCHY_DEMO.table(k).iframe,key)).asElement().contentFrame();
async function child(scope,level,id){await p.waitForFunction(([s,l,i])=>SEVAGO_HIERARCHY_DEMO.child(s,l,i)?.controller.snapshot().state==='normal',[scope,level,id],{timeout:15000});return (await p.evaluateHandle(([s,l,i])=>SEVAGO_HIERARCHY_DEMO.child(s,l,i).controller.iframe,[scope,level,id])).asElement().contentFrame();}
const api=(key,fn,arg)=>p.evaluate(([k,f,a])=>{const t=SEVAGO_HIERARCHY_DEMO.table(k).api;return new Function('api','a','return ('+f+')(api,a)')(t,a);},[key,fn.toString(),arg]);
const capi=(scope,level,id,fn,arg)=>p.evaluate(([s,l,i,f,a])=>{const c=SEVAGO_HIERARCHY_DEMO.child(s,l,i).controller;return new Function('c','a','return ('+f+')(c,a)')(c,a);},[scope,level,id,fn.toString(),arg]);
const settle=(ms=500)=>p.waitForTimeout(ms);
const geometry=frame=>frame.evaluate(()=>{const rows=[...document.querySelectorAll('#body-rows tr.record-row')].map(r=>Math.round(r.getBoundingClientRect().height)),th=document.querySelector('#data-table th');return {rows,head:Math.round(th.getBoundingClientRect().height),theads:document.querySelectorAll('#data-table thead').length};});
async function test(name,fn){if(process.env.HX_ONLY&&!new RegExp(process.env.HX_ONLY).test(name))return;try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(error){results.push({name,status:'FAIL',error:String(error.message||error).slice(0,600)});console.log('FAIL',name,'\n ',String(error.message||error).slice(0,600));try{await p.screenshot({path:path.join(out,name.slice(0,6)+'.png')});}catch{}await open();}}
try{
await open();
await test('HX-01 Master Table Demo: primary tab Hierarchy & Expandable Rows with 8 demos; no new sidebar menu or route',async()=>{
 const before=await p.locator('.sevago-shared-sidebar [data-sidebar-item],.sevago-shared-sidebar .nav-item:not(.collapse)').count();
 await show('inline');assert.match(p.url(),/#\/apps\/component\/master-table-demo$/);
 const primary=await p.locator('.sevago-primary-tabs [data-primary-tab],.sevago-primary-tabs button').allInnerTexts();assert.ok(primary.some(t=>t.includes('Hierarchy & Expandable Rows')),primary.join('|'));
 const secondary=(await p.locator('.sevago-secondary-tabs button,.sevago-secondary-tabs [data-secondary-tab]').allInnerTexts()).map(t=>t.trim()).filter(Boolean);
 assert.deepEqual(secondary,['01. Inline Hierarchy','02. Expandable Row','03. Multi-level Nested Table','04. Record Detail','05. Grouped Rows','06. Search & Business Actions','07. UI States','08. Responsive & Stress Test']);
 assert.equal(await p.locator('.sevago-shared-sidebar [data-sidebar-item],.sevago-shared-sidebar .nav-item:not(.collapse)').count(),before);
 assert.equal(await p.locator('.sevago-grid-slot:not(.hier-demo-slot)').evaluate(n=>getComputedStyle(n).display),'none');
 for(const k of ['inline','expandable','multilevel','record','grouped','actions','states','stress'])assert.ok(await p.locator(`[data-hier-scenario=${k}] .hier-demo-mock`).count()<=1);
 assert.equal(await p.locator('[data-hier-scenario=inline] .hier-demo-mock').innerText(),'Mock data · DEMO');});

await test('HX-02 Inline Hierarchy: same columns, one header, 36px rows, 24px indent / level, 14px chevron, STT only for roots',async()=>{await show('inline');const f=await l1('inline');
 await f.locator('[data-toggle-tree="ORG-DEMO-SX"]').click();await settle(300);
 const g=await geometry(f);assert.equal(g.head,36);assert.equal(g.theads,1);assert.ok(g.rows.length>=9&&g.rows.every(h=>h===36),JSON.stringify(g));
 const m=await f.evaluate(()=>{const row=id=>document.querySelector(`tr[data-id="${id}"]`);const lead=id=>row(id).querySelector('.hier-lead').getBoundingClientRect().width;
  const value=id=>row(id).querySelector('.hier-value').getBoundingClientRect().left;const svg=row('ORG-DEMO-HQ').querySelector('.hier-toggle svg,.hier-toggle .ico');
  return {indent1:value('ORG-DEMO-SX')-value('ORG-DEMO-HQ'),indent2:value('ORG-DEMO-DUC')-value('ORG-DEMO-SX'),guides:getComputedStyle(row('ORG-DEMO-DUC').querySelector('.hier-guides>i')).borderLeftStyle,icon:[svg.getBoundingClientRect().width,svg.getBoundingClientRect().height],
   stt:[...document.querySelectorAll('#body-rows tr.record-row')].map(r=>r.querySelector('.row-number')?.textContent.trim()||''),levels:[row('ORG-DEMO-HQ').getAttribute('aria-level'),row('ORG-DEMO-DUC').getAttribute('aria-level')],expanded:row('ORG-DEMO-SX').getAttribute('aria-expanded'),cardsInTable:document.querySelectorAll('#body-rows .sevago-embedded-table,#body-rows section').length};});
 measures.inline=m;assert.equal(Math.round(m.indent1),24);assert.equal(Math.round(m.indent2),24);assert.equal(m.guides,'dashed');assert.deepEqual(m.icon.map(Math.round),[14,14]);
 assert.deepEqual(m.stt.filter(Boolean),['1','2']);assert.deepEqual(m.levels,['1','3']);assert.equal(m.expanded,'true');assert.equal(m.cardsInTable,0);});

await test('HX-03 Inline: branches toggle independently; search keeps ancestors; maxLevels limits depth with overflow → Drawer',async()=>{await show('inline');const f=await l1('inline');
 await api('inline',a=>a.collapseAll());await api('inline',a=>{a.expandRow('ORG-DEMO-HQ');a.expandRow('ORG-DEMO-HN');a.expandRow('ORG-DEMO-SX');});await settle(200);
 await f.locator('[data-toggle-tree="ORG-DEMO-HN"]').click();await settle(200);
 let h=await api('inline',a=>a.getHierarchy());assert.ok(h.treeOpen.includes('ORG-DEMO-HQ')&&h.treeOpen.includes('ORG-DEMO-SX')&&!h.treeOpen.includes('ORG-DEMO-HN'),JSON.stringify(h.treeOpen));
 assert.equal(await f.locator('tr[data-id="ORG-DEMO-BHHN"]').count(),0);assert.equal(await f.locator('tr[data-id="ORG-DEMO-DUC"]').count(),1);
 // Search covers the shown levels (maxLevels 3): a depth-2 match keeps its ancestors, the rest is pruned.
 await api('inline',a=>a.setSearch('Phòng Đúc'));await settle(300);
 const ids=await f.evaluate(()=>[...document.querySelectorAll('#body-rows tr.record-row')].map(r=>r.dataset.id));assert.deepEqual(ids,['ORG-DEMO-HQ','ORG-DEMO-SX','ORG-DEMO-DUC']);
 assert.equal(await f.locator('#body-rows tr[data-id="ORG-DEMO-DUC"] .search-match').count()>=1,true);
 await api('inline',a=>a.setSearch(''));await settle(300);h=await api('inline',a=>a.getHierarchy());assert.ok(!h.treeOpen.includes('ORG-DEMO-HN'));
 await p.selectOption('[data-hier-scenario=inline] [data-hier-select=maxLevels]','2');await p.waitForFunction(()=>SEVAGO_HIERARCHY_DEMO.table('inline')?.api.getHierarchy());await settle(400);
 const f2=await l1('inline');await api('inline',a=>a.expandAll({kind:'tree'}));await settle(200);
 assert.equal(await f2.locator('tr[aria-level="3"]').count(),0);assert.ok(await f2.locator('[data-tree-overflow="ORG-DEMO-SX"]').count()===1);
 await f2.locator('[data-tree-overflow="ORG-DEMO-SX"]').click();await p.waitForSelector('.smd-drawer',{timeout:5000});assert.match(await p.locator('.smd-drawer h2').innerText(),/Khối Sản xuất/);
 await p.keyboard.press('Escape');await settle(300);await p.selectOption('[data-hier-scenario=inline] [data-hier-select=maxLevels]','3');await settle(800);});

await test('HX-04 Expandable Row: child Embedded Table with own schema; data row stays 36px; 8px container + 32px indent; child hugs content; multiple rows open',async()=>{await show('expandable');const f=await l1('expandable');
 const ids=await api('expandable',a=>a.getRows().slice(0,2).map(r=>r.id));
 await f.locator(`[data-toggle-detail="${ids[0]}"]`).click();await f.locator(`[data-toggle-detail="${ids[1]}"]`).click();
 const c0=await child('expandable',2,ids[0]),c1=await child('expandable',2,ids[1]);await settle(300);
 const g1=await geometry(f),g2=await geometry(c0);assert.ok(g1.rows.every(h=>h===36));assert.equal(g2.head,36);assert.ok(g2.rows.every(h=>h===36),JSON.stringify(g2));
 const m=await f.evaluate(id=>{const host=document.querySelector(`[data-detail-host="${id}"]`),cs=getComputedStyle(host),row=document.querySelector(`tr[data-id="${id}"]`);return {pad:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft],row:row.getBoundingClientRect().height,detailRowAfter:row.nextElementSibling.classList.contains('sevago-detail-row'),bg:getComputedStyle(host.parentElement).backgroundColor};},ids[0]);
 measures.detail=m;assert.deepEqual(m.pad,['8px','8px','8px','32px']);assert.equal(m.row,36);assert.ok(m.detailRowAfter);
 const hug=await capi('expandable',2,ids[0],c=>({rows:c.getRows().length,body:c.element.querySelector('.sevago-embedded-body').clientHeight,toolbar:c.snapshot().toolbar}));
 assert.equal(hug.toolbar,false);assert.equal(hug.body,36+hug.rows*36,JSON.stringify(hug));
 const schema=await c0.evaluate(()=>[...document.querySelectorAll('#data-table th[data-key]')].map(t=>t.dataset.key));assert.ok(schema.includes('product')&&schema.includes('planner')&&!schema.includes('owner'),schema.join());
 assert.equal((await api('expandable',a=>a.getHierarchy())).detailRows,2);
 // collapsing one keeps the other mounted (same DOM host)
 await f.evaluate(id=>{window.__keep=document.querySelector(`[data-detail-host="${id}"]`);},ids[1]);await f.locator(`[data-toggle-detail="${ids[0]}"]`).click();await settle(300);
 assert.equal(await f.evaluate(id=>window.__keep===document.querySelector(`[data-detail-host="${id}"]`)&&window.__keep.isConnected,ids[1]),true);
 assert.equal(await f.locator(`[data-detail-host="${ids[0]}"]`).count(),0);assert.ok(c1);await api('expandable',a=>a.collapseAll());});

await test('HX-05 Multi-level: 3 levels with independent schemas; level-2 toolbar 48px; recursive levels (maxLevels 2 / 3 / 4)',async()=>{await show('multilevel');
 await p.click('[data-hier-scenario=multilevel] [data-hier-action=open-three]');const first=(await api('multilevel',a=>a.getRows()[0].id));const f2=await child('multilevel',2,first);
 const po=await capi('multilevel',2,first,c=>c.getRows()[0].id);const f3=await child('multilevel',3,po);await settle(400);
 const g3=await geometry(f3);assert.equal(g3.head,36);assert.ok(g3.rows.every(h=>h===36));
 const tb2=await f2.evaluate(()=>Math.round(document.querySelector('.toolbar').getBoundingClientRect().height));assert.equal(tb2,48);
 assert.equal(await f3.evaluate(()=>getComputedStyle(document.querySelector('.toolbar')).display),'none');
 const keys=await f3.evaluate(()=>[...document.querySelectorAll('#data-table th[data-key]')].map(t=>t.dataset.key));assert.ok(keys.includes('customer')&&keys.includes('ordered'),keys.join());
 assert.equal(await f3.locator('[data-toggle-detail]').count(),0,'level 3 is the last shown level at maxLevels 3');
 const opened=await p.evaluate(()=>SEVAGO_HIERARCHY_DEMO.snapshot().children.filter(k=>k.startsWith('multilevel:')));assert.ok(opened.filter(k=>k.includes(':3:')).length>=3,opened.join());
 await p.selectOption('[data-hier-scenario=multilevel] [data-hier-select=levels]','4');await p.waitForFunction(()=>SEVAGO_HIERARCHY_DEMO.table('multilevel')?.api.getHierarchy());await settle(300);
 await api('multilevel',(a,id)=>a.expandRow(id),first);await child('multilevel',2,first);await capi('multilevel',2,first,(c,id)=>c.api.expandRow(id),po);const f3b=await child('multilevel',3,po);
 const so=await capi('multilevel',3,po,c=>c.getRows()[0].id);assert.equal(await f3b.locator(`[data-toggle-detail="${so}"]`).count(),1);await f3b.locator(`[data-toggle-detail="${so}"]`).click();const f4=await child('multilevel',4,so);
 assert.ok((await geometry(f4)).rows.length>=1);
 await p.selectOption('[data-hier-scenario=multilevel] [data-hier-select=levels]','2');await p.waitForFunction(()=>SEVAGO_HIERARCHY_DEMO.table('multilevel')?.api.getHierarchy());await settle(300);
 await api('multilevel',(a,id)=>a.expandRow(id),first);const f2c=await child('multilevel',2,first);assert.equal(await f2c.locator('[data-toggle-detail]').count(),0);
 await p.selectOption('[data-hier-scenario=multilevel] [data-hier-select=levels]','3');await settle(800);});

await test('HX-06 Child search is independent per child table; state of other branches is kept (expand / collapse / parent sort)',async()=>{await show('multilevel');
 await api('multilevel',a=>a.collapseAll());const [a,b]=await api('multilevel',x=>x.getRows().slice(0,2).map(r=>r.id));await api('multilevel',(x,ids)=>ids.forEach(id=>x.expandRow(id)),[a,b]);
 await child('multilevel',2,a);await child('multilevel',2,b);const target=await capi('multilevel',2,a,c=>c.getRows()[1].code);
 await capi('multilevel',2,a,(c,q)=>c.api.setSearch(q),target);await settle(300);
 const count=(id)=>capi('multilevel',2,id,c=>c.api.snapshot().filtered);
 assert.equal(await count(a),1);const nb=await capi('multilevel',2,b,c=>c.getRows().length);assert.equal(await count(b),nb);
 await api('multilevel',(x,id)=>{x.collapseRow(id);x.expandRow(id);},b);await settle(200);await child('multilevel',2,b);
 assert.equal(await count(a),1,'search of A kept when B is toggled');
 await api('multilevel',x=>x.configure({sorts:[{field:'code',dir:'desc'}]}));await settle(500);
 const keepA=await capi('multilevel',2,a,c=>({q:c.api.snapshot().query,filtered:c.api.snapshot().filtered}));
 await api('multilevel',x=>x.configure({sorts:[]}));await settle(300);
 assert.equal(keepA.filtered,1,'child state after parent sort '+JSON.stringify(keepA));});

await test('HX-07 Selection is independent per table and scoped; Business Action disabled until selection; count shown',async()=>{await show('actions');const f=await l1('actions');
 const [a]=await api('actions',x=>x.getRows().slice(0,1).map(r=>r.id));await f.locator(`[data-toggle-detail="${a}"]`).click();const c=await child('actions',2,a);
 const move=c.locator('[data-business-action="move"]');assert.equal(await move.isDisabled(),true);
 await f.locator(`input[data-select-row="${a}"]`).check();await settle(200);
 assert.equal(await capi('actions',2,a,x=>x.api.getSelection().length),0,'parent checkbox does not select children');
 await c.locator('#select-all').check();await settle(300);const n=await capi('actions',2,a,x=>x.getRows().length);
 assert.equal(await capi('actions',2,a,x=>x.api.getSelection().length),n,'select all = this child table only');
 assert.equal(await api('actions',x=>x.getSelection().map(r=>r.id).join()),a,'child selection does not change parent selection');
 assert.equal(await move.isDisabled(),false);assert.match(await c.locator('#selection-count').innerText(),new RegExp('^'+n+' Planned Order đã chọn'));
 assert.match(await f.locator('#selection-count').innerText(),/^1 /);
 await c.locator('#select-all').uncheck();await f.locator(`input[data-select-row="${a}"]`).uncheck();await settle(200);assert.equal(await move.isDisabled(),true);});

await test('HX-08 Business Action “Di chuyển sang MPS khác”: Shared Selection Dialog + confirm, mock counts updated at source and target',async()=>{await show('actions');const f=await l1('actions');
 await api('actions',x=>x.collapseAll());const [a,b]=await api('actions',x=>x.getRows().slice(0,2).map(r=>r.id));await api('actions',(x,ids)=>ids.forEach(id=>x.expandRow(id)),[a,b]);
 const c=await child('actions',2,a);await child('actions',2,b);
 const before=await api('actions',(x,ids)=>ids.map(id=>x.getRows().find(r=>r.id===id).poCount),[a,b]);const ids=await capi('actions',2,a,x=>x.getRows().slice(0,2).map(r=>r.id));
 for(const id of ids)await c.locator(`input[data-select-row="${id}"]`).check();await settle(200);
 await c.locator('[data-business-action="move"]').click();await p.waitForSelector('.ssd-dialog [data-ssd-row]',{timeout:5000});assert.equal(await p.locator(`.ssd-dialog [data-ssd-row="${a}"]`).count(),0,'source MPS is not a target');
 await p.locator(`.ssd-dialog [data-ssd-row="${b}"]`).click();await settle(200);
 await p.locator('.ssd-dialog [data-ssd-confirm]').click();
 await p.waitForSelector('.smd-dialog',{timeout:5000});assert.match(await p.locator('.smd-dialog h2').innerText(),/Di chuyển 2 Planned Order/);
 await p.locator('.smd-dialog [data-smd-action="confirm"]').click();await settle(900);
 const after=await api('actions',(x,ids)=>ids.map(id=>x.getRows().find(r=>r.id===id).poCount),[a,b]);assert.deepEqual(after,[before[0]-2,before[1]+2]);
 await child('actions',2,a);assert.equal(await capi('actions',2,a,x=>x.getRows().length),before[0]-2);
 await child('actions',2,b);assert.equal(await capi('actions',2,b,(x,ids)=>x.getRows().filter(r=>ids.includes(r.id)).length,ids),2);
 assert.match(await p.locator('.sevago-toast-message').last().innerText(),/Đã di chuyển 2 Planned Order/);});

await test('HX-09 Record Detail: read-only Shared Record Fields in a detail row (no inputs), 3 columns, data row 36px',async()=>{await show('record');const f=await l1('record');
 const id=await api('record',a=>a.getRows()[0].id);await f.locator(`[data-toggle-detail="${id}"]`).click();await settle(300);
 const m=await f.evaluate(id=>{const host=document.querySelector(`[data-detail-host="${id}"]`);return {values:host.querySelectorAll('.sr-read-value').length,inputs:host.querySelectorAll('input,select,textarea').length,cols:getComputedStyle(host.querySelector('.sr-form-grid')).gridTemplateColumns.split(' ').length,row:document.querySelector(`tr[data-id="${id}"]`).getBoundingClientRect().height,person:Boolean(host.querySelector('.person-name,.person-code'))};},id);
 assert.equal(m.values,10);assert.equal(m.inputs,0);assert.equal(m.cols,3);assert.equal(m.row,36);assert.ok(m.person);
 // keyboard: Arrow keys on the lead column toggle (treegrid convention)
 const second=await api('record',a=>a.getRows()[1].id);await api('record',(a,id)=>a.focusCell(id,'code'),second);await f.locator('#table-scroll').press('ArrowRight');await settle(200);
 assert.ok((await api('record',a=>a.getExpanded().detail)).includes(second));await f.locator('#table-scroll').press('ArrowLeft');await settle(200);assert.ok(!(await api('record',a=>a.getExpanded().detail)).includes(second));
 assert.equal(await f.locator(`[data-toggle-detail="${id}"]`).getAttribute('aria-expanded'),'true');});

await test('HX-10 Grouped Rows reuse the Grouping Engine (Kho → Loại vật tư), groups collapse / expand',async()=>{await show('grouped');const f=await l1('grouped');
 const g=await f.evaluate(()=>({groups:[...document.querySelectorAll('#body-rows tr.group-row')].length,first:document.querySelector('#body-rows tr.group-row .group-toggle')?.textContent,h:document.querySelector('#body-rows tr.group-row').getBoundingClientRect().height,hier:document.querySelectorAll('.hier-lead').length}));
 assert.ok(g.groups>=4);assert.match(g.first,/Kho: Kho/);assert.equal(Math.round(g.h),36);assert.equal(g.hier,0);
 const n=await f.locator('#body-rows tr.record-row').count();await f.locator('#body-rows tr.group-row .group-toggle').first().click();await settle(200);assert.ok(await f.locator('#body-rows tr.record-row').count()<n);
 await f.locator('#body-rows tr.group-row .group-toggle').first().click();});

await test('HX-11 UI States: Empty / Loading / Error → Retry / No Search Results only inside the affected child table',async()=>{await show('states');const f=await l1('states');
 const st=async(k,wait=true)=>{await p.click(`[data-hier-scenario=states] [data-hier-state="${k}"]`);if(wait)await settle(700);};
 const code=i=>p.evaluate(i=>SEVAGO_HIERARCHY_DEMO.table('states').api.getRows()[i].id,i);
 await st('empty');let id=await code(1);await child('states',2,id);let s=await capi('states',2,id,c=>c.snapshot());assert.equal(s.emptyKind,'empty');
 assert.match(await (await child('states',2,id)).locator('#grid-state').innerText(),/MPS chưa có Planned Order/);
 assert.equal(await f.locator('#grid-state').isVisible(),false,'Master Table not replaced');
 await st('loading',false);id=await code(2);await p.waitForFunction(i=>SEVAGO_HIERARCHY_DEMO.table('states').api.getDetailHost(i)?.querySelector('iframe'),id);await settle(600);
 const loading=await p.evaluate(i=>{const host=SEVAGO_HIERARCHY_DEMO.table('states').api.getDetailHost(i),d=host.querySelector('iframe').contentDocument;return {spinner:Boolean(d.querySelector('#grid-state .sevago-spinner')),state:host.querySelector('[data-embedded-state]').dataset.embeddedState};},id);
 assert.deepEqual(loading,{spinner:true,state:'loading'});assert.ok((await f.locator('#body-rows tr.record-row').count())===8);
 await st('error',false);id=await code(3);await p.waitForFunction(i=>SEVAGO_HIERARCHY_DEMO.table('states').api.getDetailHost(i)?.querySelector('[data-embedded-state="error"]'),id,{timeout:5000});
 const ef=await (await p.evaluateHandle(i=>SEVAGO_HIERARCHY_DEMO.table('states').api.getDetailHost(i).querySelector('iframe'),id)).asElement().contentFrame();
 assert.match(await ef.locator('#grid-state').innerText(),/Không thể tải dữ liệu/);await ef.locator('[data-recover-state]').click();await child('states',2,id);assert.ok((await capi('states',2,id,c=>c.getRows().length))>0);
 await st('no-search');id=await code(4);await settle(500);const ns=await child('states',2,id);assert.match(await ns.locator('#grid-state').innerText(),/Không tìm thấy|Không có/);
 await st('readonly');id=await code(5);const ro=await child('states',2,id);assert.equal(await ro.evaluate(()=>getComputedStyle(document.querySelector('.toolbar')).display),'none');assert.equal(await capi('states',2,id,c=>c.snapshot().features.selection),false);
 await st('editable');id=await code(7);const ed=await child('states',2,id);assert.equal(await ed.locator('[data-business-action="move"]').isDisabled(),true);assert.equal(await capi('states',2,id,c=>c.snapshot().features.selection),true);
 await st('three');id=await code(0);await child('states',2,id);const po=await capi('states',2,id,c=>c.getRows()[0].id);await child('states',3,po);
 await st('multiple');assert.equal((await api('states',a=>a.getHierarchy())).detailRows,3);
 await st('long');id=await code(6);const lf=await child('states',2,id);assert.ok(await lf.locator('td[data-key="note"] .cell-inner').first().evaluate(n=>n.scrollWidth>n.clientWidth||n.querySelector('.clip')?.scrollWidth>n.querySelector('.clip')?.clientWidth));
 await st('collapsed');assert.equal((await api('states',a=>a.getHierarchy())).detailRows,0);});

await test('HX-12 Stress: 1,000 MPS paged 50, expand page (50 child tables), sticky header and pinned column, no page-level horizontal scrollbar',async()=>{await show('stress');const f=await l1('stress');
 const t0=Date.now();await p.click('[data-hier-scenario=stress] [data-hier-action=expand-page]');await p.waitForFunction(()=>SEVAGO_HIERARCHY_DEMO.snapshot().children.filter(k=>k.startsWith('stress:2:')).length>=50,null,{timeout:30000});
 measures.stressExpandMs=Date.now()-t0;const h=await api('stress',a=>a.getHierarchy());assert.equal(h.detailRows,50);assert.equal(h.roots,1000);assert.equal(h.windowing,false);
 const sc=await f.evaluate(()=>{const s=document.querySelector('#table-scroll');s.scrollTop=1500;s.scrollLeft=400;return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>{const th=document.querySelector('#data-table th[data-key="name"]'),host=document.querySelector('.sevago-detail-host'),pin=document.querySelector('#body-rows tr.record-row td.pinned.data-cell'),sb=s.getBoundingClientRect();
  const hostVisible=[...document.querySelectorAll('.sevago-detail-host')].find(n=>{const b=n.getBoundingClientRect();return b.bottom>sb.top+40&&b.top<sb.bottom;});
  r({thTop:Math.round(th.getBoundingClientRect().top-sb.top),thZ:Number(getComputedStyle(th).zIndex),hostLeft:Math.round(hostVisible.getBoundingClientRect().left-sb.left),hostZ:getComputedStyle(hostVisible).zIndex,pinLeft:Math.round(pin.getBoundingClientRect().left-sb.left),scrollW:s.scrollWidth>s.clientWidth});})));});
 measures.stressScroll=sc;assert.equal(sc.thTop,0,'sticky header');assert.ok(sc.thZ>Number(sc.hostZ||0));assert.equal(sc.hostLeft,0,'detail stays in viewport');assert.ok(sc.pinLeft<=46,'pinned column stays');assert.ok(sc.scrollW,'horizontal scroll inside table');
 const pageScroll=await p.evaluate(()=>({x:document.documentElement.scrollWidth>document.documentElement.clientWidth,y:document.documentElement.scrollHeight>document.documentElement.clientHeight}));assert.deepEqual(pageScroll,{x:false,y:false});
 const c=await child('stress',2,await api('stress',a=>a.getRows()[0].id));assert.ok(await capi('stress',2,await api('stress',a=>a.getRows()[0].id),x=>x.element.querySelector('.sevago-embedded-body').clientHeight)<=360);
 await p.click('[data-hier-scenario=stress] [data-hier-action=collapse-all]');await settle(400);assert.equal((await api('stress',a=>a.getHierarchy())).detailHosts.length,0);
 await p.click('[data-hier-scenario=stress] [data-hier-action=open-three]');const first=await api('stress',a=>a.getRows()[0].id);await child('stress',2,first);const po=await capi('stress',2,first,x=>x.getRows()[0].id);const f3=await child('stress',3,po);
 assert.equal(await f3.evaluate(()=>Math.round(document.querySelector('.toolbar').getBoundingClientRect().height)),40,'level-3 toolbar 40px');assert.ok(c);
 await p.click('[data-hier-scenario=stress] [data-hier-action=collapse-all]');});

await test('HX-13 Data change prunes invalid expanded / selection state; collapse leaves no overlay',async()=>{await show('expandable');
 const ids=await api('expandable',a=>a.getRows().slice(0,3).map(r=>r.id));await api('expandable',(a,ids)=>ids.forEach(id=>a.expandRow(id)),ids);await settle(400);
 await api('expandable',(a,ids)=>{a.setData(a.getRows().filter(r=>r.id!==ids[1]),{resetPage:false});},ids);await settle(300);
 const h=await api('expandable',a=>a.getHierarchy());assert.ok(!h.detailOpen.includes(ids[1])&&h.detailOpen.includes(ids[0])&&h.detailOpen.includes(ids[2]),JSON.stringify(h));assert.equal(h.detailHosts.length,2);
 assert.equal(await p.locator('.sevago-floating-popover:visible,.smd-dialog:visible').count(),0);await api('expandable',a=>a.collapseAll());});

const VIEWPORTS=[[1920,1080],[1440,900],[1280,800],[1024,600]];
await test('HX-14 Viewports 1920×1080 / 1440×900 / 1280×800 / 1024×600, sidebar expanded and collapsed: px measured by computed style',async()=>{measures.viewports=[];
 for(const [width,height]of VIEWPORTS){await open({width,height});await show('multilevel');await api('multilevel',a=>a.expandRow(a.getRows()[0].id));const first=await api('multilevel',a=>a.getRows()[0].id);await child('multilevel',2,first);
  for(const collapsed of [false,true]){if(collapsed){await p.click('.sevago-shared-sidebar [data-sidebar-collapse]');await settle(500);}
   const f=await l1('multilevel');const m=await p.evaluate(()=>{const main=document.querySelector('main.sm-content'),cs=getComputedStyle(main),side=document.querySelector('.sevago-shared-sidebar'),title=document.querySelector('.sevago-page-header h1,.sevago-data-page h1'),tabs=document.querySelector('.sevago-primary-tabs');
    return {sidebar:Math.round(side.getBoundingClientRect().width),padding:cs.padding,title:title?getComputedStyle(title).fontSize:null,tabs:tabs?Math.round(tabs.getBoundingClientRect().height):null,pageX:document.documentElement.scrollWidth>document.documentElement.clientWidth,pageY:document.documentElement.scrollHeight>document.documentElement.clientHeight};});
   const t=await f.evaluate(()=>{const th=document.querySelector('#data-table th'),row=document.querySelector('#body-rows tr.record-row'),host=document.querySelector('.sevago-detail-host'),s=document.querySelector('#table-scroll');return {row:row.getBoundingClientRect().height,head:th.getBoundingClientRect().height,indent:getComputedStyle(host).paddingLeft,container:getComputedStyle(host).paddingTop,hostW:Math.round(host.getBoundingClientRect().width),viewW:s.clientWidth,check:Math.round(document.querySelector('th.row-check').getBoundingClientRect().width)};});
   const row={viewport:width+'×'+height,collapsed,...m,...t};measures.viewports.push(row);
   assert.equal(m.sidebar,collapsed?56:220,JSON.stringify(row));assert.equal(m.padding,'0px 8px 8px',JSON.stringify(row));assert.equal(m.pageX,false,JSON.stringify(row));assert.equal(m.pageY,false,JSON.stringify(row));
   assert.equal(t.row,36);assert.equal(t.head,36);assert.equal(t.indent,'32px');assert.equal(t.container,'8px');assert.equal(t.check,46);assert.ok(Math.abs(t.hostW-t.viewW)<=1,JSON.stringify(row));}
  await p.screenshot({path:path.join(out,`viewport-${width}x${height}.png`)});}});

await test('HX-15 Regression: leaving the tab restores the Master Table playground (no hierarchy config on it)',async()=>{await open();await show('inline');await p.evaluate(()=>SEVAGO_PLAYGROUND.selectScenario('cells','all'));await settle(800);
 const s=await p.evaluate(()=>SEVAGO_PLAYGROUND.snapshot());assert.equal(s.current.primary,'cells');assert.equal(s.table.hierarchy,null);assert.equal(s.hierarchy.active,null);
 assert.equal(await p.locator('.hier-demo').isVisible(),false);assert.notEqual(await p.locator('.sevago-grid-slot:not(.hier-demo-slot)').evaluate(n=>getComputedStyle(n).display),'none');
 const f=(await p.locator('.sevago-grid-slot:not(.hier-demo-slot) iframe').elementHandle()).contentFrame;const frame=await (await p.locator('.sevago-grid-slot:not(.hier-demo-slot) iframe').elementHandle()).contentFrame();
 assert.equal(await frame.locator('.hier-lead,.sevago-detail-row').count(),0);const g=await geometry(frame);assert.ok(g.rows.length>0&&g.rows.every(h=>h===36));assert.ok(f);});
}finally{
 fs.writeFileSync(path.join(out,'hierarchy-expandable-table-results.json'),JSON.stringify({url:URL,date:new Date().toISOString(),results,measures},null,1));
 const pass=results.filter(r=>r.status==='PASS').length;console.log(`\n${pass}/${results.length} PASS`);console.log('MEASURES',JSON.stringify(measures));await browser.close();process.exitCode=pass===results.length?0:1;}
})();
