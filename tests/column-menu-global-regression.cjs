/* Global synchronization check of the Shared Column Menu. Pages come from the runtime module registry and tables from the
 * shared host, so a new module, a wrapper or an opt-out is found without a hand-written list. Every page with a Master
 * Table is used for real: Filter, Sort, Group, Pin, Resize, Hide, Reorder, Saved View, small viewports, all tabs, and
 * the tables of its first record page. ONLY=planning/mps limits the run. */
const os=require('node:os'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require(process.env.SEVAGO_PLAYWRIGHT||path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));
// Defects that exist without the Column Menu change; reported, never hidden.
const KNOWN=['planning/planned-orders: Missing Field Type: quantity','planning/decomposition: Missing Field Type: quantity'];
const base=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',only=process.env.ONLY;
const hook=()=>{window.__mods=[];const freeze=Object.freeze;Object.freeze=o=>{if(o&&typeof o==='object'&&typeof o.route==='string'&&Array.isArray(o.pages))window.__mods.push(o);return freeze(o);};
 let host;Object.defineProperty(window,'SEVAGO_GRID_HOST',{configurable:true,get:()=>host,set:v=>{host={create:async(c,o)=>{const t=await v.create(c,o);t.iframe.__api=t.api;t.iframe.__options=o;return t;}};}});};
// Runs in the top page: scrolls to every visible column of one table and checks its menu.
const audit=async el=>{if(!el.contentDocument.querySelector('#table-scroll')?.offsetParent)return null;const d=el.contentDocument,w=el.contentWindow,o=el.__options||{},embedded=d.body.dataset.embeddedMode==='true';
 const off=embedded&&(()=>{const b=d.querySelector('[data-column-menu]');if(!b)return true;b.click();const open=Boolean(d.querySelector('.popover[data-column-key]'));el.__api.dismissTransient();return !open;})();
 const out={id:String(o.id||'').replace(/[0-9a-f-]{36}$/,'*'),hooked:Boolean(el.__api),optOut:o.columnMenu?.filterFirst===false,embedded,off,menus:0,filters:0,bad:[]};if(off)return out;
 const scroll=d.querySelector('#table-scroll'),wait=()=>new Promise(r=>setTimeout(r,40));
 for(const key of el.__api.snapshot().config.columns.filter(c=>!c.hidden).map(c=>c.key)){const at=()=>d.querySelector(`th[data-key="${key}"]`);for(let x=0;!at()&&x<=scroll.scrollWidth;x+=300){scroll.scrollLeft=x;await wait();}
  if(at()&&!at().classList.contains('pinned')){const pins=Math.max(0,...[...d.querySelectorAll('thead .pinned')].map(n=>n.getBoundingClientRect().right));scroll.scrollLeft+=at().getBoundingClientRect().left-pins-4;await wait();}
  const button=d.querySelector(`[data-column-menu="${key}"]`);if(!button){if(at())continue;out.bad.push(key+': column not rendered');continue;}button.click();const m=d.querySelector('.popover[data-column-key]');if(!m){out.bad.push(key+': no menu');continue;}
  const r=m.getBoundingClientRect(),kids=[...m.querySelector('.popover-content').children].map(e=>e.dataset.menu||e.tagName),area=Boolean(m.querySelector('.column-menu-filter'));out.menus++;if(area)out.filters++;
  if(!m.classList.contains('column-menu-first'))out.bad.push(key+': not Filter First');
  if([...m.querySelectorAll('[data-menu]')].some(e=>/Di chuyển sang|Tạo nhóm|Quản lý nhóm/.test(e.textContent)))out.bad.push(key+': removed entry');
  if(kids.filter(k=>k!=='quick-filter').join()!==['asc','desc','unsort','HR','pin','range','unpin','fit','reset','hide'].join())out.bad.push(key+': '+kids);
  if(kids.includes('quick-filter')===area)out.bad.push(key+': filter entry');
  if(r.left<0||r.right>w.innerWidth+.5||r.top<0||r.bottom>w.innerHeight+.5)out.bad.push(key+': outside '+[r.left,r.top,r.right,r.bottom,w.innerWidth,w.innerHeight].map(Math.round));
  el.__api.dismissTransient();}
 scroll.scrollLeft=0;return out;};

async function functions(p,frame,el){
 const res={},snap=()=>el.evaluate(e=>e.__api.snapshot()),cfg=async k=>(await snap()).config.columns.find(c=>c.key===k),api=(code,arg)=>el.evaluate((e,[c,a])=>Function('api','arg',c)(e.__api,a),[code,arg]);
 const start=(await snap()).config,records=(await snap()).records,settle=()=>p.waitForTimeout(80),back=async()=>{await api('api.dismissTransient();api.configure(arg)',start);await settle();};
 const show=k=>frame.locator(`th[data-key="${k}"]`).evaluate(e=>{const s=e.ownerDocument.querySelector('#table-scroll'),r=e.getBoundingClientRect(),pins=[...e.closest('thead').querySelectorAll('.pinned')].reduce((n,x)=>Math.max(n,x.getBoundingClientRect().right),0);if(!e.classList.contains('pinned'))s.scrollLeft+=r.left-pins-4;});
 const open=async k=>{await api('api.dismissTransient()');await show(k);await settle();await frame.locator(`[data-column-menu="${k}"]`).evaluate(e=>e.click());await frame.locator('.column-menu-first').waitFor({timeout:4000});};
 const act=async(k,id)=>{await open(k);const i=frame.locator(`[data-menu=${id}]`);if(await i.isDisabled())return false;await i.evaluate(e=>e.click());await settle();return true;};
 const step=async(name,run)=>{try{res[name]=(await run())||'ok';}catch(e){res[name]='FAIL '+String(e.message).split('\n')[0].slice(0,220);}await back().catch(()=>{});};
 const visible=start.columns.filter(c=>!c.hidden).map(c=>c.key),keys=start.columns.filter(c=>!c.hidden&&!c.pinned).map(c=>c.key).slice(0,8),key=keys[1]||keys[0]||visible[0];
 await step('filter',async()=>{for(const k of [...keys,...visible]){if(!await frame.locator(`[data-column-menu="${k}"]`).count())continue;await open(k);if(!await frame.locator('#column-filter-none').count()||await frame.locator('.column-filter-value').count()<2)continue;
  await frame.locator('#column-filter-none').click();const v=frame.locator('.column-filter-value').first(),n=Number((await v.locator('small').innerText()).replace(/\D/g,''));await v.locator('input').check();await frame.locator('#column-filter-apply').click();await settle();
  const s=await snap();assert.equal(s.filtered,n,k);assert.equal(s.config.filters.at(-1).field,k);await open(k);await frame.locator('#column-filter-clear').click();await settle();assert.equal((await snap()).config.filters.some(f=>f.field===k),false);return 'ok';}
  return 'n/a: fewer than 2 values in every column';});
 await step('sort',async()=>{for(const d of ['asc','desc']){await act(key,d);assert.deepEqual((await snap()).config.sorts.map(s=>[s.field,s.dir]).at(-1),[key,d]);}assert(await act(key,'unsort'));assert.equal((await snap()).config.sorts.some(s=>s.field===key),false);});
 await step('group',async()=>{const g=frame.locator('#group');if(!await g.isVisible())return 'n/a: Group is off on this toolbar';await g.click();const sel=frame.locator('#group-first');await sel.waitFor({state:'attached',timeout:4000});
  const v=await sel.evaluate(e=>[...e.options].map(o=>o.value).filter(Boolean)[0]);await sel.evaluate((e,x)=>{e.value=x;e.dispatchEvent(new Event('change',{bubbles:true}));},v);await frame.locator('#group-second').evaluate(e=>{e.value='';});await frame.locator('#group-apply').click();await settle();
  assert.deepEqual((await snap()).config.groups,[v]);if((await snap()).filtered)assert(await frame.locator('[data-toggle-group]').count()>0,'group rows');});
 await step('pin',async()=>{const was=Boolean((await cfg(key)).pinned);if(!await act(key,'pin'))return 'n/a: pin disabled';assert.equal(Boolean((await cfg(key)).pinned),!was);const stuck=()=>frame.locator(`th[data-key="${key}"]`).evaluate(e=>e.classList.contains('pinned'));if(await stuck()===!was)return 'ok';
  // A pinned group wider than the table is suspended by the engine until there is room.
  await p.setViewportSize({width:1920,height:900});await p.waitForTimeout(300);const wide=await stuck();await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(300);assert.equal(wide,!was,'pinned at 1920');return 'ok (whole group, needs 1920px)';});
 await step('resize',async()=>{await show(key);await settle();const h=frame.locator(`[data-resize="${key}"]`);if(!await h.count())return 'n/a: fixed width';const r=await h.boundingBox(),x=r.x+r.width/2,w=(await cfg(key)).width;
  await p.mouse.move(x,r.y+8);await p.mouse.down();await p.mouse.move(x+20,r.y+8,{steps:3});await p.mouse.move(x+40,r.y+8,{steps:3});await p.mouse.up();await settle();const c=await cfg(key);assert(c.widthCustomized,'not customized');assert.notEqual(c.width,w);
  assert(await act(key,'reset'));assert(!(await cfg(key)).widthCustomized,'reset');assert(await act(key,'fit'));});
 await step('hide',async()=>{if(!await act(key,'hide'))return 'n/a: required column';assert.equal((await cfg(key)).hidden,true);assert.equal(await frame.locator(`th[data-key="${key}"]`).count(),0);});
 await step('reorder',async()=>{const order=async()=>(await snap()).config.columns.map(c=>c.key).join(),[a,c]=keys;if(!a||!c)return 'n/a: fewer than 2 free columns';const before=await order();await show(a);await settle();
  const from=frame.locator(`[data-drag-column="${a}"]`),to=frame.locator(`th[data-key="${c}"]`);if(await from.getAttribute('draggable')==='false')return 'n/a: fixed order';const w=(await to.boundingBox()).width;
  await from.dragTo(to,{sourcePosition:{x:12,y:10},targetPosition:{x:Math.max(5,w-14),y:14}});await settle();assert.notEqual(await order(),before);});
 await step('view',async()=>{await act(key,'desc');if(keys.length>2)await act(keys.at(-1),'hide');const want=(await snap()).config,ui=await frame.locator('#views').isVisible();
  if(ui){await frame.locator('#views').click();await frame.locator('[data-menu=view-new]').click();await frame.locator('#view-form [name=name]').fill('Sync');await frame.locator('#view-form [type=submit]').click();}else await api("api.saveView('Sync')");
  await settle();const id=(await api('return api.getViews()')).views.find(v=>v.name==='Sync').id;await api("api.applyView('default')");if(await frame.locator('#confirm-action').count())await frame.locator('#confirm-action').click();await settle();
  const sorted=c=>c.sorts.some(s=>s.field===key&&s.dir==='desc'),cols=c=>c.columns.map(x=>[x.key,Boolean(x.hidden),Boolean(x.pinned)]);assert.equal(sorted((await snap()).config),sorted(start),'default view');
  await api('api.applyView(arg)',id);await settle();const got=(await snap()).config;assert.deepEqual(got.sorts,want.sorts);assert.deepEqual(cols(got),cols(want));await api("api.applyView('default')");return ui?'ok':'ok (API: no view button)';});
 await step('viewport',async()=>{const covered=[];let opened=0;for(const [width,height]of [[1024,600],[390,800]]){await p.setViewportSize({width,height});const nav=p.getByRole('button',{name:'Ẩn điều hướng'}).first();if(width<600&&await nav.isVisible().catch(()=>false))await nav.click();await p.waitForTimeout(300);if(!await el.isVisible())return 'n/a: table hidden at '+width;
  for(const k of [keys[0],keys.at(-1),start.columns.find(c=>c.pinned&&!c.hidden)?.key].filter(Boolean)){if(!await frame.locator(`[data-column-menu="${k}"]`).count())continue;await api('api.dismissTransient()');await show(k);await settle();
   // A column that the pinned columns cover completely cannot be clicked at this width.
   if(await frame.evaluate(k=>{const e=document.querySelector(`th[data-key="${k}"]`);const r=e.getBoundingClientRect(),edge=e.classList.contains('pinned')?0:Math.max(0,...[...e.closest('thead').querySelectorAll('.pinned')].map(x=>x.getBoundingClientRect()).filter(x=>x.left<=r.left).map(x=>x.right)),end=Math.min(innerWidth,...[...e.closest('thead').querySelectorAll('.right-pinned')].map(x=>x.getBoundingClientRect().left));return Math.min(r.right,end)-Math.max(r.left,edge)<24;},k)){covered.push(width+' '+k);continue;}
   await open(k);await frame.locator('[data-menu=hide]').scrollIntoViewIfNeeded();
   const g=await frame.locator('.column-menu-first').evaluate(m=>{const r=m.getBoundingClientRect(),h=m.querySelector('[data-menu=hide]').getBoundingClientRect();return {ok:r.left>=0&&r.right<=innerWidth+.5&&r.top>=0&&r.bottom<=innerHeight+.5&&h.bottom<=r.bottom+.5&&h.top>=r.top,r:[r.left,r.top,r.right,r.bottom,innerWidth,innerHeight,h.top,h.bottom].map(Math.round)};});assert(g.ok,width+' '+k+' '+g.r);opened++;}}assert(opened>0,'no reachable column');return covered.length?'ok (covered by pinned columns: '+covered.join(', ')+')':'ok';});
 await p.setViewportSize({width:1366,height:768});await p.waitForTimeout(200);assert.equal((await snap()).records,records,'records changed');return res;}

(async()=>{const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],rows=[];
const boot=await b.newPage();await boot.addInitScript(hook);await boot.goto(base);await boot.waitForTimeout(800);
const modules=await boot.evaluate(()=>[...new Map(window.__mods.map(m=>[m.id,m])).values()].map(m=>({id:m.id,implemented:Boolean(m.implemented),pages:m.pages.map(p=>p.id)})));await boot.close();
const real=m=>m.implemented||m.pages.length>1,routes=[...new Set(modules.filter(real).flatMap(m=>m.pages.map(p=>m.id+'/'+p)))].filter(r=>!only||only.split(',').some(o=>r.startsWith(o)));
console.log(modules.length+' registered modules, '+routes.length+' pages; launcher entries without pages: '+modules.filter(m=>!real(m)).map(m=>m.id).join(', '));
const tables=p=>p.locator('iframe.shared-grid-instance:visible'),tabs=p=>p.locator('[role=tab]:visible:not([aria-selected=true]):not([disabled])'),names=async p=>[...new Set((await tabs(p).allInnerTexts()).map(x=>x.trim()).filter(Boolean))].slice(0,16);
const ready=async p=>{if(!await tables(p).first().waitFor({timeout:3500}).then(()=>true,()=>false))return false;await p.waitForTimeout(350);return true;};
const auditAll=async(p,where,row)=>{for(const el of await tables(p).elementHandles()){const a=await el.evaluate(audit).catch(()=>null);if(a)row.tables.push({where,...a});}};
const eachTab=async(p,prefix,row)=>{for(const label of await names(p)){const t=tabs(p).filter({hasText:label.split('\n')[0]}).first();if(!await t.count())continue;await t.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500);await auditAll(p,prefix+label.replace(/\s+/g,' '),row);}};
async function visit(r){const c=await b.newContext({viewport:{width:1366,height:768}}),p=await c.newPage(),row={page:r,status:'',tables:[],functions:null};p.setDefaultTimeout(8000);p.on('pageerror',e=>errors.push(r+': '+e.message));await p.addInitScript(hook);
 try{await p.goto(base+'/#/apps/'+r);const has=await ready(p),at=p.url().split('/apps/')[1]||'';
  if(at!==r){row.status='ALIAS';row.note=at;return;}
  if(!has){row.native=await p.evaluate(()=>[...document.querySelectorAll('table')].filter(t=>t.offsetParent).length);row.status='NO TABLE';return;}
  await auditAll(p,'page',row);
  await eachTab(p,'tab ',row);
  // Functions run on the first tab that has at least two records.
  await p.goto('about:blank');await p.goto(base+'/#/apps/'+r);await ready(p);let main=await tables(p).first().elementHandle();
  if(!await main.evaluate(e=>e.contentDocument.body.dataset.embeddedMode==='true')){const size=()=>main.evaluate(e=>e.__api.snapshot().filtered);
   if(await size()<2)for(const label of await names(p)){const t=tabs(p).filter({hasText:label.split('\n')[0]}).first();if(!await t.count())continue;await t.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(500);if(!await tables(p).count())continue;main=await tables(p).first().elementHandle();if(await size()>1){row.dataTab=label;break;}}
   row.functions=await functions(p,await main.contentFrame(),main);}
  // Multi-level tables: the same functions on every hierarchy scenario of the demo, with one row expanded.
  if(r==='component/master-table-demo'){await p.goto('about:blank');await p.goto(base+'/#/apps/'+r);await ready(p);await tabs(p).filter({hasText:'Hierarchy'}).click();await p.waitForTimeout(1200);
   for(const label of [null,...await names(p)]){if(label){const t=tabs(p).filter({hasText:label.split('\n')[0]}).first();if(!await t.count()||/^(Cell Types|Table Features|UI States|Layout Test|Stress Test)/.test(label))continue;await t.click();await p.waitForTimeout(900);}
    if(!await tables(p).count())continue;const el=await tables(p).first().elementHandle(),f=await el.contentFrame();if(await el.evaluate(e=>e.contentDocument.body.dataset.embeddedMode==='true'))continue;
    const toggle=f.locator('[data-toggle-tree],[data-toggle-detail]').first();if(await toggle.count())await toggle.click().catch(()=>{});await p.waitForTimeout(400);await auditAll(p,'hierarchy '+(label||'default'),row);
    for(const [k,v]of Object.entries(await functions(p,f,el)))row.functions['hierarchy '+(label||'default').replace(/\s+/g,' ')+' · '+k]=v;}}
  // First record page of the list: Embedded Tables keep their own configuration.
  await p.goto('about:blank');await p.goto(base+'/#/apps/'+r);
  if(await ready(p)){const f=await(await tables(p).first().elementHandle()).contentFrame(),link=f.locator('[data-open-record]').first(),url=p.url();
   if(await link.count()){await link.click({timeout:3000}).catch(()=>{});await p.waitForTimeout(900);if(p.url()!==url||!await f.locator('#table-scroll').isVisible().catch(()=>false)){row.record=true;await auditAll(p,'record',row);await eachTab(p,'record › ',row);}}}
  const bad=[...row.tables.flatMap(t=>[...t.bad.map(x=>t.where+' '+x),...(t.hooked?[]:[t.where+' not created by the shared host'])]),...Object.entries(row.functions||{}).filter(x=>x[1].startsWith('FAIL')).map(x=>x.join(' '))];
  row.status=bad.length?'FAIL':row.functions?'PASS':'EMBEDDED';row.note=bad.slice(0,6).join(' | ');
 }catch(e){row.status='FAIL';row.note=String(e.message).split('\n')[0].slice(0,300);}finally{rows.push(row);await c.close();}}
const queue=[...routes];await Promise.all(Array.from({length:Number(process.env.JOBS)||5},async()=>{let r;while((r=queue.shift()))await visit(r);}));
rows.sort((a,c)=>a.page<c.page?-1:1);
for(const r of rows){const on=r.tables.filter(t=>!t.off);console.log(r.status.padEnd(8),r.page,on.length?`${on.length} views, ${on.reduce((n,t)=>n+t.menus,0)} menus`:'',r.tables.length-on.length?`+ ${r.tables.length-on.length} embedded, menu off`:'',Object.entries(r.functions||{}).filter(x=>x[1]!=='ok').map(x=>x.join('=')).join('; '),r.dataTab?'[functions on '+r.dataTab.replace(/\s+/g,' ')+']':'',r.note||'',r.native?r.native+' native table':'');}
const n=s=>rows.filter(r=>r.status===s).length,all=rows.flatMap(r=>r.tables);
console.log(`${n('PASS')} PASS, ${n('FAIL')} FAIL, ${n('EMBEDDED')} embedded only, ${n('NO TABLE')} no table, ${n('ALIAS')} alias; ${all.length} table views, ${all.reduce((x,t)=>x+t.menus,0)} menus, opt-out: ${[...new Set(all.filter(t=>t.optOut).map(t=>t.id))].join()||'none'}`,errors);
if(!only)fs.writeFileSync(path.join(__dirname,'column-menu-global-regression-results.json'),JSON.stringify({at:new Date().toISOString(),modules,rows,errors},null,1));
await b.close();if(n('FAIL')||errors.some(e=>!KNOWN.includes(e))||!n('PASS'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
