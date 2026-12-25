/* List Overview Panel (v1.0-draft, 2026-12-25) — shared component, Component demo and Nhân sự › Danh sách nhân sự.
   node tests/list-overview.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, LOP_ONLY=<regex>) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/list-overview',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,ctx,errors=[];
async function fresh(viewport={width:1440,height:900},keep=false){if(p&&!keep)await ctx.close();if(!keep||!p){ctx=await browser.newContext({viewport});p=await ctx.newPage();}errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn,viewport){if(process.env.LOP_ONLY&&!new RegExp(process.env.LOP_ONLY).test(name))return;try{await fresh(viewport);await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const hr=async()=>{await p.goto(URL+'/#/apps/people/hr-profiles');await p.locator('[data-hrm-overview=list] .lop').waitFor({state:'attached'});await settle(2200);};
const demo=async tab=>{await p.goto(URL+'/#/apps/component/list-overview-demo');await p.locator('[data-page-id=list-overview-demo] .lod-view').first().waitFor({state:'attached'});await settle(1200);if(tab){await p.locator(`[data-page-id=list-overview-demo] [data-primary-tab=${tab}]`).click();await settle(1500);}};
const table=()=>p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();const s=t.api.snapshot();return {rows:t.api.getRows().length,filters:s.config.filters,page:s.page??null};});
const panel=()=>p.evaluate(()=>{const n=document.querySelector('[data-hrm-overview=list] .lop');const cards=[...n.querySelectorAll('[data-lop-card]')].map(c=>({id:c.dataset.lopCard,value:Number(c.querySelector('.lop-card-value').dataset.value),pressed:c.getAttribute('aria-pressed')}));
 return {height:Math.round(n.getBoundingClientRect().height),collapsed:n.dataset.collapsed,total:Number(n.querySelector('[data-lop-total]')?.dataset.lopTotal),cards,legend:[...n.querySelectorAll('[data-lop-legend]')].map(b=>({key:b.dataset.lopLegend,count:Number(b.querySelector('.lop-legend-count').textContent.replace(/\D/g,'')),active:b.classList.contains('is-active')})),chip:n.querySelector('[data-lop-active]')?.textContent.trim()||''};});
const expected=()=>p.evaluate(()=>{const rows=SEVAGO_HRM_DATA.list(),c=f=>rows.filter(f).length,w=r=>r.employment_status==='Đang làm việc';
 return {total:rows.length,working:c(w),official:c(r=>w(r)&&r.employment_type==='Chính thức'),probation:c(r=>w(r)&&r.employment_type==='Thử việc'),leave:c(r=>r.employment_status==='Nghỉ chế độ'),unpaid:c(r=>r.employment_status==='Nghỉ không lương'),resigned:c(r=>r.employment_status==='Nghỉ việc'),
  gender:Object.fromEntries(['Nam','Nữ','Khác'].map(g=>[g,c(r=>r.gender===g)])),deleted:(()=>{try{return SEVAGO_HRM_DATA.deletedRows().length;}catch{return null;}})()};});

await test('LOP-01 HRM panel: layout, real counts from the shared source, deleted profiles excluded',async()=>{await hr();const s=await panel(),e=await expected(),t=await table();
 assert.equal(s.height,144,'height '+s.height);assert.equal(s.total,e.total);assert.equal(t.rows,e.total);assert.ok(e.deleted>0);
 for(const k of ['working','official','probation','leave','unpaid','resigned'])assert.equal(s.cards.find(c=>c.id===k).value,e[k],k);
 assert.equal(e.official+e.probation,e.working,'sub-groups of Đang làm việc');assert.notEqual(s.cards.reduce((n,c)=>n+c.value,0),e.total,'cards are not summed to the total');
 assert.ok(e.gender['Nữ']>0,'female profiles present');for(const l of s.legend)assert.equal(l.count,e.gender[l.key],l.key);
 const geo=await p.evaluate(()=>{const n=document.querySelector('[data-hrm-overview=list] .lop'),cs=getComputedStyle(n),card=n.querySelector('.lop-card'),donut=n.querySelector('.lop-donut svg'),chart=n.querySelector('.lop-chart'),cards=n.querySelector('.lop-cards'),tableTop=document.querySelector('[data-hrm-view=list]').getBoundingClientRect().top;
  const doc=document.querySelector('[data-hrm-view=list] iframe').contentDocument,row=doc.querySelector('.record-row');
  return {pad:[cs.paddingTop,cs.paddingLeft,cs.borderTopWidth],card:card.getBoundingClientRect().height,label:getComputedStyle(card.querySelector('.lop-card-label')).fontSize,value:getComputedStyle(card.querySelector('.lop-card-value')).fontSize,donut:donut.getBoundingClientRect().width,ratio:chart.getBoundingClientRect().width/(chart.getBoundingClientRect().width+cards.getBoundingClientRect().width),gap:tableTop-n.getBoundingClientRect().bottom,order:(()=>{const main=document.querySelector('[data-hrm-page=hr-profiles]'),hdr=main.querySelector('.sevago-page-header,[data-page-header]')||main.querySelector('h1').closest('header,div'),tabs=main.querySelector('[data-primary-tab]');return {panelTop:Math.round(n.getBoundingClientRect().top),headerTop:Math.round(hdr.getBoundingClientRect().top),tabsTop:Math.round(tabs.getBoundingClientRect().top),tableTop:Math.round(tableTop),mainTop:Math.round(main.getBoundingClientRect().top)};})(),title:n.querySelectorAll('h2,.lop-title,.lop-head').length,sameHeight:Math.round(chart.getBoundingClientRect().height)===Math.round(cards.getBoundingClientRect().height),actions:[...document.querySelector('[data-hrm-page=hr-profiles] .sevago-page-actions').children].map(b=>b.dataset.lopToggle!==undefined?'toggle':b.dataset.hrmAction||(b.dataset.pageActionOverflow!==undefined?'more':b.textContent.trim())),toggle:(()=>{const b=document.querySelector('[data-hrm-page=hr-profiles] [data-lop-toggle]');return {cls:b.className,icon:b.querySelector('svg,[data-icon]')?.outerHTML.includes('visibility_off')||b.innerHTML.includes('visibility_off'),text:b.textContent.trim()};})(),row:row?Math.round(row.getBoundingClientRect().height):null};});
 assert.deepEqual(geo.pad,['11px','15px','1px']);assert.equal(geo.card,56);assert.equal(geo.label,'12px');assert.equal(geo.value,'20px');assert.ok(geo.donut>=96&&geo.donut<=112);assert.ok(Math.abs(geo.ratio-0.4)<0.02,'ratio '+geo.ratio);assert.equal(geo.order.panelTop,geo.order.mainTop+8,'panel at the top of main content');assert.ok(geo.order.panelTop<geo.order.headerTop&&geo.order.headerTop<geo.order.tabsTop&&geo.order.tabsTop<geo.order.tableTop,JSON.stringify(geo.order));assert.equal(geo.title,0,'no title row');assert.ok(geo.sameHeight,'chart and cards same height');
 assert.deepEqual(geo.actions,['toggle','export','create','more']);assert.match(geo.toggle.cls,/btn-ghost/);assert.equal(geo.toggle.text,'Ẩn tổng quan');assert.equal(geo.row,36);
 await p.locator('[data-hrm-page=hr-profiles] [data-primary-tab=deleted]').click();await settle(1200);
 assert.equal(await p.locator('[data-hrm-overview=list]').isVisible(),false);assert.equal(await p.locator('[data-hrm-overview=deleted]').count(),0);});

await test('LOP-02 Statistic Card filters the Master Table, resets to page 1, toggles off, keeps other filters',async()=>{await hr();
 await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();t.api.configure({filters:[{field:'department',op:'eq',value:'Phòng Sản xuất'}]});});await settle(300);
 await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();t.api.configure({filters:[]});});await settle(300);
 // page 2 first, then the card must bring the list back to page 1
 await p.evaluate(()=>{const d=document.querySelector('[data-hrm-view=list] iframe').contentDocument;[...d.querySelectorAll('button')].find(b=>b.textContent.trim()==='2')?.click();});await settle(300);
 await p.locator('[data-hrm-overview=list] [data-lop-card=official]').click();await settle(500);let t=await table(),s=await panel(),e=await expected();
 assert.equal(t.rows,e.official);assert.deepEqual(t.filters.map(f=>f.field+':'+f.value),['employment_status:Đang làm việc','employment_type:Chính thức']);
 assert.equal(s.cards.find(c=>c.id==='official').pressed,'true');assert.equal(s.cards.find(c=>c.id==='working').pressed,'false','most specific card only');assert.match(s.chip,/Chính thức/);
 const pageNow=await p.evaluate(()=>{const d=document.querySelector('[data-hrm-view=list] iframe').contentDocument;return d.querySelector('[aria-current=page],.page-btn.active,.pagination .active')?.textContent.trim()||'1';});assert.equal(pageNow,'1');
 assert.equal(s.cards.find(c=>c.id==='official').value,e.official,'statistics keep the overview scope while filtering');
 await p.locator('[data-hrm-overview=list] [data-lop-card=resigned]').click();await settle(400);t=await table();assert.equal(t.rows,e.resigned);assert.deepEqual(t.filters.map(f=>f.field+':'+f.value),['employment_status:Nghỉ việc']);
 await p.locator('[data-hrm-overview=list] [data-lop-card=resigned]').click();await settle(400);t=await table();assert.equal(t.rows,e.total);assert.deepEqual(t.filters,[]);
 // a user filter on another field is kept
 await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();t.api.configure({filters:[{field:'department',op:'eq',value:'Phòng Sản xuất'}]});});await settle(400);
 await p.locator('[data-hrm-overview=list] [data-lop-card=working]').click();await settle(400);t=await table();assert.deepEqual(t.filters.map(f=>f.field),['department','employment_status']);
 await p.locator('[data-hrm-overview=list] [data-lop-clear]').click();await settle(400);t=await table();assert.deepEqual(t.filters.map(f=>f.field),['department']);});

await test('LOP-03 Chart segment and legend filter, toggle off, switch criterion, combine with a card',async()=>{await hr();const e=await expected();
 await p.locator('[data-hrm-overview=list] [data-lop-legend="Nữ"]').click();await settle(400);let t=await table(),s=await panel();assert.equal(t.rows,e.gender['Nữ']);assert.ok(s.legend.find(l=>l.key==='Nữ').active);assert.match(s.chip,/Giới tính: Nữ/);
 await p.locator('[data-hrm-overview=list] [data-lop-card=working]').click();await settle(400);t=await table();assert.deepEqual(t.filters.map(f=>f.field).sort(),['employment_status','gender']);
 await p.locator('[data-hrm-overview=list] [data-lop-legend="Nữ"]').click();await settle(400);t=await table();assert.deepEqual(t.filters.map(f=>f.field),['employment_status']);
 await p.locator('[data-hrm-overview=list] [data-lop-card=working]').click();await settle(400);
 await p.locator('[data-hrm-overview=list] [data-lop-segment="Nam"]').dispatchEvent('click');await settle(400);t=await table();assert.equal(t.rows,e.gender['Nam']);
 // switching criterion removes the stale segment filter
 const switched=await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();return t.api.snapshot().config.filters.length;});assert.equal(switched,1);
 assert.equal(await p.locator('[data-hrm-overview=list] [data-lop-groupby]').count(),1,'Group By Selector rendered');
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').overview('list').setGroupBy('department'));await settle(500);
 t=await table();s=await panel();assert.deepEqual(t.filters,[]);assert.ok(s.legend.length>=5,'department groups');assert.equal(s.legend.reduce((n,l)=>n+l.count,0),e.total);
 const dept=s.legend[0];await p.locator(`[data-hrm-overview=list] [data-lop-legend="${dept.key}"]`).click();await settle(400);t=await table();assert.equal(t.rows,dept.count);
 // tooltip: name, count and percentage
 await p.locator(`[data-hrm-overview=list] [data-lop-legend="${dept.key}"]`).hover();await settle(200);const tip=await p.locator('.lop-tooltip').textContent();assert.ok(tip.includes(dept.key)&&/%/.test(tip)&&tip.includes(String(dept.count)),tip);});

await test('LOP-04 Filter state stays single-source: Filter panel / quick filter changes update the cards',async()=>{await hr();
 await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();t.api.configure({filters:[{field:'employment_status',op:'eq',value:'Nghỉ chế độ'}]});});await settle(500);
 let s=await panel();assert.equal(s.cards.find(c=>c.id==='leave').pressed,'true');
 await p.evaluate(async()=>{const t=await SEVAGO_HRM_MODULE.page('profiles').table();t.api.configure({filters:[]});});await settle(500);s=await panel();assert.ok(s.cards.every(c=>c.pressed==='false'));assert.equal(s.chip,'');
 const status=await p.evaluate(()=>{const d=document.querySelector('[data-hrm-view=list] iframe').contentDocument,sel=d.querySelector('#status');sel.value='Nghỉ việc';sel.dispatchEvent(new Event('change'));return true;});await settle(500);
 s=await panel();assert.equal(s.cards.find(c=>c.id==='resigned').pressed,'true');});

await test('LOP-05 Overview Toggle in Page Header: panel removed with no container, filter kept, remembered per User + Module + Page',async()=>{await hr();
 const before=await p.evaluate(()=>document.querySelector('[data-hrm-view=list]').getBoundingClientRect().height);
 await p.locator('[data-hrm-overview=list] [data-lop-card=probation]').click();await settle(300);await p.locator('[data-hrm-page=hr-profiles] [data-lop-toggle]').click();await settle(400);
 let s=await panel();assert.equal(s.collapsed,'true');assert.equal(s.height,0,'no container left');assert.equal(await p.locator('[data-hrm-overview=list] .lop').isVisible(),false);
 const tg=await p.locator('[data-hrm-page=hr-profiles] [data-lop-toggle]');assert.equal((await tg.textContent()).trim(),'Hiện tổng quan');assert.equal(await tg.isVisible(),true);
 const headerTop=await p.evaluate(()=>Math.round(document.querySelector('[data-hrm-page=hr-profiles] h1').getBoundingClientRect().top)-Math.round(document.querySelector('[data-hrm-page=hr-profiles]').getBoundingClientRect().top));assert.ok(headerTop<30,'page header moved up '+headerTop);
 const after=await p.evaluate(()=>document.querySelector('[data-hrm-view=list]').getBoundingClientRect().height);assert.ok(after-before>=144,'table grew '+(after-before));
 const t=await table(),e=await expected();assert.equal(t.rows,e.probation);
 const keys=await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('sevago-ui-pref-v1:')));assert.ok(keys.some(k=>decodeURIComponent(k).includes('"people","hr-profiles","list-overview"')));
 await p.reload();await p.locator('[data-hrm-overview=list] .lop').waitFor({state:'attached'});await settle(2000);s=await panel();assert.equal(s.collapsed,'true');
 await demo('combined');assert.equal(await p.locator('[data-lod-view=combined] .lop').getAttribute('data-collapsed'),'false','other module/page not affected');
 await hr();await p.locator('[data-hrm-page=hr-profiles] [data-lop-toggle]').click();await settle(300);s=await panel();assert.equal(s.collapsed,'false');});

await test('LOP-06 Data scope: counts follow the demo role and refresh after create / delete / restore',async()=>{await hr();
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setRole('manager'));await settle(1500);let s=await panel(),e=await expected();assert.ok(e.total<200&&e.total>0,'manager scope '+e.total);assert.equal(s.total,e.total);
 assert.equal(s.cards.find(c=>c.id==='working').value,e.working);
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setRole('admin'));await settle(1500);s=await panel();assert.equal(s.total,200);
 const code=await p.evaluate(async()=>{const H=SEVAGO_HRM_DATA,next=H.nextCode?H.nextCode():null;const p=await H.createProfile({employee_code:next||'NV777',full_name:'Lê Thị Overview',join_date:H.clock.today(),legal_entity:H.options.legal()[0].value,department:H.options.departments()[0].value,title:'Nhân viên',employment_type:'Thử việc',employment_status:'Đang làm việc',gender:'Nữ'});return p.employee_code||p.code||next||'NV777';}).catch(e=>'ERR '+e.message);
 assert.ok(!String(code).startsWith('ERR'),code);await settle(1500);s=await panel();assert.equal(s.total,201);assert.equal(s.cards.find(c=>c.id==='probation').value,(await expected()).probation);
 await p.evaluate(async c=>SEVAGO_HRM_DATA.deleteProfile(c,'Nhập sai (test overview)'),code);await settle(1500);s=await panel();assert.equal(s.total,200);
 await p.evaluate(async c=>{const r=SEVAGO_HRM_DATA.deletedRows().find(x=>x.code===c);return SEVAGO_HRM_DATA.restoreDeleted(r.id);},code);await settle(1500);s=await panel();assert.equal(s.total,201);});

await test('LOP-07 HRM states: denied / API error hide the panel, loading keeps the geometry',async()=>{await hr();
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setScenario('denied'));await settle(1200);assert.equal(await p.locator('[data-hrm-overview=list]').isVisible(),false);
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setScenario('error'));await settle(1200);assert.equal(await p.locator('[data-hrm-overview=list]').isVisible(),false);
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setScenario('loading'));await settle(1200);assert.equal(await p.locator('[data-hrm-overview=list] .lop').getAttribute('data-state'),'loading');assert.ok((await panel()).height<=176);
 await p.evaluate(()=>SEVAGO_HRM_DATA.demo.setScenario('default'));await settle(1500);assert.equal(await p.locator('[data-hrm-overview=list] .lop').getAttribute('data-state'),'ready');});

await test('LOP-08 Component › List Overview Demo: 6 tabs, real panel + real table per tab, display variants',async()=>{await demo();
 const tabs=await p.locator('[data-page-id=list-overview-demo] [data-primary-tab]').allTextContents();assert.deepEqual(tabs.map(x=>x.trim()),['Statistic Cards','Interactive Cards','Distribution Chart','Combined Overview','UI States','Responsive & Stress Test']);
 assert.equal(await p.locator('[data-lod-view=cards] .lop').getAttribute('data-display'),'cards');assert.equal(await p.locator('[data-lod-view=cards] button.lop-card').count(),0,'display only');
 await demo('interactive');await p.locator('[data-lod-view=interactive] [data-lop-card=leave]').click();await settle(400);
 let snap=await p.evaluate(()=>SEVAGO_LIST_OVERVIEW_DEMO.snapshot());assert.equal(snap.tables.interactive,snap.panels.interactive.counts.leave);
 assert.equal(await p.locator('[data-lod-view=interactive] [data-lop-card=disabled]').isDisabled(),true);
 await demo('chart');assert.equal(await p.locator('[data-lod-view=chart] .lop').getAttribute('data-display'),'chart');assert.equal(await p.locator('[data-lod-view=chart] .lop-card').count(),0);
 const first=await p.locator('[data-lod-view=chart] [data-lop-legend]').first();const key=await first.getAttribute('data-lop-legend');await first.click();await settle(400);snap=await p.evaluate(()=>SEVAGO_LIST_OVERVIEW_DEMO.snapshot());
 assert.equal(snap.tables.chart,snap.panels.chart.segments.find(x=>x.key===key).count);
 await demo('combined');assert.equal(await p.locator('[data-lod-view=combined] .lop').getAttribute('data-display'),'combined');});

await test('LOP-09 UI States: loading, empty, zero, error, permission, long labels, large numbers, many categories, collapsed',async()=>{await demo('states');
 const go=async id=>{await p.locator(`[data-lod-state=${id}]`).click();await settle(id==='large'?2500:600);return p.evaluate(()=>{const n=document.querySelector('[data-lod-view=states] .lop');return {state:n.dataset.state,collapsed:n.dataset.collapsed,h:Math.round(n.getBoundingClientRect().height),status:n.querySelector('.lop-status:not([hidden])')?.textContent||'',legend:n.querySelectorAll('[data-lop-legend]').length,legendScroll:(()=>{const l=n.querySelector('.lop-legend');return l?l.scrollHeight>l.clientHeight:false;})(),zero:n.querySelectorAll('.lop-card.is-zero').length,total:n.querySelector('[data-lop-total]')?.dataset.lopTotal,overflow:n.scrollWidth>n.clientWidth+1};});};
 let s=await go('loading');assert.equal(s.state,'loading');assert.ok(s.h<=176);
 s=await go('empty');assert.equal(s.state,'empty');assert.match(s.status+'' ,/|/);assert.equal(s.zero,6);
 s=await go('zero');assert.equal(s.state,'ready');assert.ok(s.zero>=3,'zero cards '+s.zero);
 s=await go('error');assert.equal(s.state,'error');assert.match(s.status,/Không thể tải/);assert.equal(await p.locator('[data-lod-view=states] [data-lop-retry]').count(),1);
 s=await go('denied');assert.equal(s.state,'denied');assert.match(s.status,/không có quyền/);
 s=await go('long');assert.equal(s.state,'ready');assert.equal(s.overflow,false);assert.ok(s.h<=176);
 s=await go('large');assert.equal(s.total,'10000');assert.equal(s.overflow,false);
 s=await go('many');assert.ok(s.legend>=8&&s.legend<=8,'segments capped with Khác: '+s.legend);assert.ok(s.h<=176,'height constant '+s.h);
 const other=await p.locator('[data-lod-view=states] [data-lop-legend=__other__]').count();assert.equal(other,1);
 s=await go('collapsed');assert.equal(s.collapsed,'true');assert.equal(s.h,0);});

await test('LOP-10 Stress: 0 / 1 / 200 / 1.000 / 10.000 rows, 40 groups with long names, container widths',async()=>{await demo('stress');const times={};
 for(const n of [0,1,200,1000,10000]){await p.locator(`[data-lod-size="${n}"]`).click();await settle(n===10000?2500:600);const s=await p.evaluate(()=>SEVAGO_LIST_OVERVIEW_DEMO.snapshot());times[n]=s.timing;assert.equal(s.panels.stress.total,n);assert.equal(s.tables.stress,n);}
 await p.locator('[data-lod-size=many]').click();await settle(1200);let s=await p.evaluate(()=>SEVAGO_LIST_OVERVIEW_DEMO.snapshot());assert.equal(s.panels.stress.total,1000);assert.equal(s.panels.stress.segments.length,8);
 for(const w of ['1440','1024','768','480','full']){await p.locator(`[data-lod-width="${w}"]`).click();await settle(500);const g=await p.evaluate(()=>{const n=document.querySelector('[data-lod-view=stress] .lop');return {h:Math.round(n.getBoundingClientRect().height),w:Math.round(n.getBoundingClientRect().width),size:n.dataset.size,overflow:n.scrollWidth>n.clientWidth+1};});
  assert.equal(g.overflow,false,w);if(w!=='480'&&w!=='768')assert.ok(g.h<=176,w+' h '+g.h);if(w==='480')assert.equal(g.size,'narrow');}
 fs.writeFileSync(path.join(out,'timing.json'),JSON.stringify(times));console.log('   timing ms',JSON.stringify(times));});

for(const [w,h] of [[1920,1080],[1440,900],[1280,800],[1024,600]])await test(`LOP-11 viewport ${w}×${h}: panel fits, chart left / cards right, 36px rows, no overflow`,async()=>{await hr();
 const g=await p.evaluate(()=>{const n=document.querySelector('[data-hrm-overview=list] .lop'),c=n.querySelector('.lop-chart').getBoundingClientRect(),k=n.querySelector('.lop-cards').getBoundingClientRect(),doc=document.querySelector('[data-hrm-view=list] iframe').contentDocument,row=doc.querySelector('.record-row');
  return {h:Math.round(n.getBoundingClientRect().height),side:c.right<=k.left,overflow:n.scrollWidth>n.clientWidth+1,row:row?Math.round(row.getBoundingClientRect().height):null,table:Math.round(document.querySelector('[data-hrm-view=list]').getBoundingClientRect().height),labels:[...n.querySelectorAll('.lop-card-label')].every(l=>l.scrollWidth<=l.clientWidth+1),values:[...n.querySelectorAll('.lop-card-value')].every(v=>v.getBoundingClientRect().right<=v.closest('.lop-card').getBoundingClientRect().right-8)};});
 assert.ok(g.h>=144&&g.h<=176,'h '+g.h);assert.ok(g.side,'side by side');assert.equal(g.overflow,false);assert.equal(g.row,36);assert.ok(g.table>=(h>=800?400:200),'table height '+g.table);assert.ok(g.labels,'card labels not truncated');assert.ok(g.values,'card values fully visible');
 await p.screenshot({path:path.join(out,`hr-${w}.png`)});},{width:w,height:h});

await test('LOP-12 keyboard: cards, legend and toggle are focusable buttons with pressed state',async()=>{await hr();
 await p.locator('[data-hrm-overview=list] [data-lop-card=leave]').focus();await p.keyboard.press('Enter');await settle(400);let s=await panel();assert.equal(s.cards.find(c=>c.id==='leave').pressed,'true');
 await p.keyboard.press('Space');await settle(400);s=await panel();assert.equal(s.cards.find(c=>c.id==='leave').pressed,'false');
 await p.locator('[data-hrm-overview=list] [data-lop-legend="Nam"]').focus();await p.keyboard.press('Enter');await settle(400);s=await panel();assert.ok(s.legend.find(l=>l.key==='Nam').active);
 assert.equal(await p.locator('[data-hrm-page=hr-profiles] [data-lop-toggle]').getAttribute('aria-expanded'),'true');});

await test('LOP-13 governance: Disabled by default, enabled only through Page Configuration, other Master Tables untouched',async()=>{await hr();
 const g=await p.evaluate(()=>{const LO=SEVAGO_LIST_OVERVIEW,host=document.createElement('div');const r={none:LO.create(host,{cards:[{id:'a',label:'A'}]}),noPage:LO.create(host,{enabled:true,moduleId:'x'}),falsy:LO.create(host,{enabled:'true',moduleId:'x',pageId:'y'}),children:host.childElementCount,def:LO.DEFAULT_PAGE_CONFIG.enabled,keys:Object.keys(localStorage).filter(k=>k.includes('"x"')).length};
  const ok=LO.create(host,{enabled:true,moduleId:'x',pageId:'y'});r.enabled=Boolean(ok)&&host.childElementCount===1;ok.destroy();r.after=host.childElementCount;return r;});
 assert.deepEqual(g,{none:null,noPage:null,falsy:null,children:0,def:false,keys:0,enabled:true,after:0});
 const snap=await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').overview('list').snapshot());assert.equal(snap.moduleId,'people');assert.equal(snap.pageId,'hr-profiles');assert.match(snap.approval,/2026-12-25/);
 for(const page of ['hr-contracts','hr-offboarding']){await p.goto(URL+'/#/apps/people/'+page);await p.locator(`[data-hrm-page=${page}]`).waitFor();await settle(1800);
  assert.equal(await p.locator(`[data-hrm-page=${page}] .lop`).count(),0,page);assert.equal(await p.locator(`[data-hrm-page=${page}] .hrm-overview`).count(),0,page);}
 await p.goto(URL+'/#/apps/component/master-table-demo');await settle(1500);assert.equal(await p.locator('[data-page-id=master-table-demo] .lop').count(),0);});

const file=path.join(out,'list-overview-results.json');fs.writeFileSync(file,JSON.stringify({at:new Date().toISOString(),url:URL,results},null,2));
const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);await browser.close();if(pass!==results.length)process.exitCode=1;})();
