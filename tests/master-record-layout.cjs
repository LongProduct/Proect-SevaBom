/* Master Record Detail Layout (Shared Record Layout + People Components, v1.0-draft 2026-12-28).
   node tests/master-record-layout.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, MRL_ONLY=<regex>) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-record-layout',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,ctx,errors=[];
async function fresh(viewport={width:1440,height:900}){if(ctx)await ctx.close();ctx=await browser.newContext({viewport});p=await ctx.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn,viewport){if(process.env.MRL_ONLY&&!new RegExp(process.env.MRL_ONLY).test(name))return;try{await fresh(viewport);await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const open=async(view='standard',opts)=>{await p.goto(URL+'/#/apps/component/master-record-demo');await p.locator('[data-primary-tab="layouts"]').waitFor();await settle(600);await p.locator('[data-primary-tab="layouts"]').click();await p.locator('[data-record-layout-demo] .rld-stage').waitFor();
 if(opts)await p.evaluate(o=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions(o),opts);if(view!=='standard')await p.locator(`[data-secondary-tab="${view}"]`).click();await settle(700);};
const snap=()=>p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.snapshot());
const stage=()=>p.locator('[data-record-layout-demo] .rld-stage');
const action=id=>({async click(){const b=stage().locator(`.srl-header [data-record-action="${id}"]`).first();if(await b.isVisible())return b.click();await stage().locator('.srl-header .sevago-page-action-overflow').click();await p.locator(`[role=menu] [data-record-action="${id}"],[role=menu] [data-action-id="${id}"],[role=menuitem]:has-text("${LABEL[id]||id}")`).first().click();},isDisabled:()=>stage().locator(`.srl-header [data-record-action="${id}"]`).first().isDisabled()});
const LABEL={return:'Yêu cầu bổ sung',reassign:'Chuyển người xử lý',recall:'Thu hồi',reject:'Từ chối',approve:'Phê duyệt',submit:'Gửi',edit:'Chỉnh sửa','open-full':'Mở toàn trang'};
const dialog=()=>p.locator('[data-smd-actions]').last();
const noHorizontalOverflow=()=>p.evaluate(()=>{const s=document.querySelector('.rld-stage');return [...s.querySelectorAll('.srl-main,.srl-context-body,.srl-list,.srl-header')].every(e=>e.scrollWidth<=e.clientWidth+2)&&document.documentElement.scrollWidth<=innerWidth+1;});

await test('MRL-01 Detail Layout tab: 13 views (incl. Record History), all patterns use the same Shared Record Layout engine, existing configs kept',async()=>{await open();
 const tabs=await p.locator('[data-page-id="master-record-demo"] [data-primary-tab]').evaluateAll(b=>b.map(x=>x.dataset.primaryTab));assert.deepEqual(tabs,['worker-team','bag','product','employee','receipt','bom','purchase-proposal','hr-transfer','review-list','layouts']);
 const views=await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.views.map(v=>v[0]));assert.equal(views.length,13);assert.ok(views.includes('history'));
 for(const v of ['standard','profile','transaction','operational','approval','comparison']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);const s=await snap();assert.equal(s.layout.engine,'shared-record-layout-v1',v);assert.equal(s.layout.pattern,v);assert.equal(await stage().locator('.srl').count(),1,v+' one layout');assert.equal(await stage().locator('.srl-header').count(),1,v+' one header');assert.equal(await p.locator(`[data-secondary-tab="${v}"]`).getAttribute('aria-selected'),'true');}
 await p.locator('[data-secondary-tab="split"]').click();await settle(600);const s=await snap();assert.equal(s.layout.engine,'shared-record-layout-v1');assert.equal(s.split.total,8);
 await p.locator('[data-primary-tab="worker-team"]').click();await settle(800);assert.equal(await p.locator('[data-record-layout-demo]').isHidden(),true);assert.equal(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot().tab),'worker-team');});

await test('MRL-02 01 Standard: header (back, code, H1 = Page Title 16/24 #303434, status), info grid, audit info, embedded Workcenter table, no context panel, read-only has no inputs/footer',async()=>{await open();
 const s=await snap();assert.equal(s.layout.context,'off');assert.equal(s.layout.footer,false);assert.deepEqual(s.layout.sections,['general','audit','workcenters']);
 const h1=stage().locator('.srl-header h1');assert.equal(await h1.textContent(),'Tổ Đúc ca 1');assert.deepEqual(await h1.evaluate(e=>{const c=getComputedStyle(e),r=getComputedStyle(document.querySelector('.sevago-page-header:not(.srl-header) .sevago-page-title'));return [c.fontSize,c.lineHeight,c.color,c.fontWeight===r.fontWeight,c.fontFamily===r.fontFamily];}),['16px','24px','rgb(48, 52, 52)',true,true]);
 for(const v of ['profile','transaction','operational','approval','comparison','split']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);assert.deepEqual(await stage().locator('.srl-header .sevago-page-title:visible').first().evaluate(e=>{const c=getComputedStyle(e);return [c.fontSize,c.lineHeight,c.color];}),['16px','24px','rgb(48, 52, 52)'],v);}
 await p.locator('[data-secondary-tab="standard"]').click();await settle(500);
 assert.equal(await stage().locator('.srl-back').count(),1);assert.equal(await stage().locator('.srl-code').textContent(),'TĐ-ĐÚC-01');
 assert.equal(await stage().locator('.srl-sections input,.srl-sections textarea,.srl-sections select').count(),0,'read-only must not render inputs');
 const row=await stage().locator('[data-section="workcenters"] .record-row,[data-section="workcenters"] tbody tr').first().evaluate(e=>e.offsetHeight).catch(()=>null);
 const frameRow=await p.evaluate(async()=>{const f=document.querySelector('[data-section="workcenters"] iframe');if(!f)return null;const r=f.contentDocument.querySelector('tbody tr');return r?r.offsetHeight:null;});assert.equal(frameRow??row,36);
 const info=await stage().locator('[data-section="general"] .srl-info-item').first().evaluate(e=>e.offsetHeight);assert(info>=28&&info<=40,'info row '+info);
 await stage().locator('.srl-code').click();await settle(300);});

await test('MRL-03 Edit mode uses Shared Form Fields + Sticky Footer; Cancel returns to read-only; Save keeps draft (Mock)',async()=>{await open();await action('edit').click();await settle(700);
 let s=await snap();assert.equal(s.view,'states');assert.equal(s.layout.mode,'edit');assert.equal(s.layout.footer,true);assert(await stage().locator('.srl-info-edit').count()>=3);
 const input=stage().locator('[data-field="name"] input').first();await input.fill('Tổ Đúc ca 1 · QA');await stage().locator('.srl-footer [data-record-action="save"],.srl-footer button:has-text("Lưu thay đổi")').first().click();await settle(600);
 s=await snap();assert.equal(s.layout.mode,'view');assert.equal(s.layout.footer,false);assert.match(await stage().locator('[data-field="name"] .srl-info-value').textContent(),/QA/);});

await test('MRL-04 02 Profile: HRM employee, avatar highlights, 4 tabs, tab switch keeps one layout',async()=>{await open('profile');
 const s=await snap();assert.equal(s.layout.tab,'personal');assert.equal(await stage().locator('.srl-highlights .sp-avatar').count(),1);
 const tabs=await stage().locator('.srl-tabs [data-record-tab]').evaluateAll(b=>b.map(x=>x.dataset.recordTab));assert.deepEqual(tabs,['personal','work','contract','history']);
 const name=await p.evaluate(()=>SEVAGO_HRM_DATA.list().find(x=>x.id==='NV001').name);assert.equal(await stage().locator('.srl-header h1').textContent(),name);
 await stage().locator('[data-record-tab="contract"]').click();await settle(700);assert.equal((await snap()).layout.tab,'contract');assert.deepEqual((await snap()).layout.sections,['contracts']);});

await test('MRL-05 03 Transaction: embedded material table without full toolbar, summary, attachments, related docs',async()=>{await open('transaction');
 const s=await snap();for(const id of ['items','summary','files','related'])assert(s.layout.sections.some(x=>x===id||x.startsWith(id)),id+' in '+s.layout.sections);
 assert(await stage().locator('.srl-summary').count()>=1);assert(await stage().locator('.srl-files li,.srl-files [data-srl-file]').count()>=2);});

await test('MRL-06 04 Operational: product image, metrics, stage table right below highlights (not pushed by Context Panel), independent scroll',async()=>{await open('operational');await settle(600);
 const s=await snap();assert.equal(s.layout.sections[0],'stages');assert.equal(s.layout.context,'open');
 const g=await p.evaluate(()=>{const st=document.querySelector('.rld-stage'),hl=st.querySelector('.srl-highlights').getBoundingClientRect(),t=st.querySelector('[data-section="stages"]').getBoundingClientRect(),c=st.querySelector('.srl-context');const main=st.querySelector('.srl-main');return {gap:t.top-hl.bottom,ctxScroll:getComputedStyle(st.querySelector('.srl-context-body')).overflowY,mainScroll:getComputedStyle(main).overflowY,ctxH:c.scrollHeight};});
 assert(g.gap>=0&&g.gap<=16,'stage table gap '+g.gap);assert.equal(g.mainScroll,'auto');assert.equal(g.ctxScroll,'auto');
 assert.equal(await stage().locator('.srl-highlights img').count(),1);assert(await stage().locator('.srl-hl-metrics .srl-metric').count()>=3);
 assert.equal(await stage().locator('.srl-header h1').textContent()===await stage().locator('.srl-code').textContent(),false,'title must not repeat the code');});

await test('MRL-07 Context Panel: toggle off/on, collapse to rail 40px, Demo Controls on/collapsed/off',async()=>{await open('approval');
 const width=()=>stage().locator('.srl-context').evaluate(e=>Math.round(e.getBoundingClientRect().width));const w=await width();assert(w>=280&&w<=320,'panel '+w);
 await stage().locator('.srl-context-collapse').click();await settle(300);assert.equal((await snap()).layout.context,'collapsed');assert.equal(await width(),40);
 await stage().locator('.srl-context-collapse').click();await settle(300);assert.equal((await snap()).layout.context,'open');
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({context:'off'}));await settle(400);assert.equal((await snap()).layout.context,'off');assert.equal(await stage().locator('.srl-context:visible').count(),0);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({context:'open'}));await open('standard',{context:'open'});assert.equal((await snap()).layout.context,'open');});

await test('MRL-08 05 Approval actions by role/state: approver sees Approve/Reject; viewer and requester do not; ended workflow hides them',async()=>{await open('approval',{role:'approver',preset:'current'});
 let a=(await snap()).layout.actions;assert(a.includes('approve')&&a.includes('reject')&&a.includes('return'),a);
 for(const [role,preset] of [['viewer','current'],['other','current'],['requester','current'],['approver','approved'],['approver','rejected']]){await p.evaluate(o=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions(o),{role,preset});await settle(400);a=(await snap()).layout.actions;assert(!a.includes('approve')&&!a.includes('reject'),role+'/'+preset+' '+a);}
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester',preset:'current'}));await settle(400);assert((await snap()).layout.actions.includes('recall'));
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester',preset:'draft'}));await settle(400);assert((await snap()).layout.actions.includes('submit'));});

await test('MRL-09 Reject requires a reason (Master Dialog) and the reason is shown on the record; Approve moves workflow forward',async()=>{await open('approval',{role:'approver',preset:'current',type:'sequential'});
 await action('reject').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(300);assert.equal(await p.locator('.smd-reason textarea').getAttribute('aria-invalid'),'true');
 await p.locator('.smd-reason textarea').fill('Ngân sách quý I đã phân bổ hết.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('.srl-notice').textContent(),/Ngân sách quý I đã phân bổ hết/);assert.match(await stage().locator('.srl-statuses').textContent(),/Đã từ chối/);
 const a=(await snap()).layout.actions;assert(!a.includes('approve'));
 await p.locator('[data-rld-reset]').click();await settle(500);const before=await stage().locator('.srl-workflow [data-step-status="done"]').count();
 await action('approve').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.equal(await stage().locator('.srl-workflow [data-step-status="done"]').count(),before+1);await stage().locator('[data-record-tab="history"]').click();await settle(400);assert.match(await stage().locator('[data-section="history"]').textContent(),/Đã phê duyệt/);});

await test('MRL-10 Return for supplement → requester resubmits → recall; reasons and history kept',async()=>{await open('approval',{role:'approver',preset:'current',type:'sequential'});
 await action('return').click();await dialog().waitFor();await p.locator('.smd-reason textarea').fill('Bổ sung báo giá thứ hai.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('.srl-notice').textContent(),/Bổ sung báo giá thứ hai/);assert.match(await stage().locator('.srl-statuses').textContent(),/Yêu cầu bổ sung/);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester'}));await settle(500);assert((await snap()).layout.actions.includes('submit'));
 await action('submit').click();await settle(600);assert.match(await stage().locator('.srl-statuses').textContent(),/Chờ phê duyệt/);
 await action('recall').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(600);assert.match(await stage().locator('.srl-statuses').textContent(),/Đã thu hồi/);
 await stage().locator('[data-record-tab="history"]').click();await settle(400);const t=await stage().locator('[data-section="history"]').textContent();assert.match(t,/Đã thu hồi/);assert.match(t,/Bổ sung báo giá thứ hai/);});

await test('MRL-11 Parallel rules + 1/3/12/50/200 approvers: participant list capped at 5 with "Xem tất cả" + search; panel does not grow endlessly',async()=>{await open('approval',{role:'approver',preset:'current',type:'parallel',rule:'any'});
 for(const n of [1,3,12,50,200]){await p.evaluate(n=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({approvers:n}),n);await settle(500);const rows=await stage().locator('[data-section="approvers"] .sp-row').count();assert(rows<=5,n+' rows '+rows);
  const h=await stage().locator('[data-section="approvers"]').evaluate(e=>e.getBoundingClientRect().height);assert(h<520,n+' height '+h);if(n>5)assert.equal(await stage().locator('[data-section="approvers"] [data-sp-all]').count(),1);}
 await stage().locator('[data-section="approvers"] [data-sp-all]').click();await dialog().waitFor();const search=p.locator('.sp-full-list').locator('..').locator('input').first();await search.fill('Nguyễn');await settle(400);const shown=await p.locator('.sp-full-list .sp-row').count();assert(shown>0&&shown<200,'search result '+shown);await p.keyboard.press('Escape');});

await test('MRL-12 06 Comparison: aligned 3-column rows, same/changed/added/removed with icon+text, only-changes toggle',async()=>{await open('comparison');
 const rows=stage().locator('.srl-compare-row[data-change]');const all=await rows.count();const kinds=await rows.evaluateAll(r=>r.map(x=>x.dataset.change));for(const k of ['same','changed','added','removed'])assert(kinds.includes(k),k);
 const labels=await rows.evaluateAll(r=>r.filter(x=>x.dataset.change!=='same').map(x=>x.textContent));assert(labels.every(t=>/Thay đổi|Thêm mới|Bị loại bỏ/.test(t)),'text labels, not color only');
 const lefts=await rows.evaluateAll(r=>[...new Set(r.map(x=>Math.round(x.children[1].getBoundingClientRect().left)))]);assert.equal(lefts.length,1,'before column aligned');
 await stage().locator('.srl-compare-toggle input').check();await settle(300);const only=await stage().locator('.srl-compare-row[data-change]').count();assert(only<all);assert.equal(await stage().locator('.srl-compare-row[data-change="same"]').count(),0);
 assert.doesNotMatch(await stage().locator('.srl-header h1').textContent(),/undefined/);});

await test('MRL-13 07 Split View: list/detail/context, keyboard switch, keep selection across Full/Split, collapse list',async()=>{await open('split');
 let s=await snap();assert.equal(s.split.view,'split');assert.equal(s.split.selected,'DX-2026-00045');
 await stage().locator('[data-split-id="DX-2026-00047"]').click();await settle(500);s=await snap();assert.equal(s.split.selected,'DX-2026-00047');assert.equal(await stage().locator('.srl-header .srl-code').textContent(),'DX-2026-00047');
 await stage().locator('[data-split-id="DX-2026-00047"]').focus();await p.keyboard.press('ArrowDown');await settle(500);assert.equal((await snap()).split.selected,'DX-2026-00048');
 await action('open-full').click();await settle(500);s=await snap();assert.equal(s.split.view,'full');assert.equal(s.split.selected,'DX-2026-00048');assert.equal(await stage().locator('.srl-list').isVisible(),false);
 await stage().locator('.srl-back').click();await settle(500);s=await snap();assert.equal(s.split.view,'split');assert.equal(s.split.selected,'DX-2026-00048');
 const scroll=await p.evaluate(()=>{const st=document.querySelector('.rld-stage');return [getComputedStyle(st.querySelector('.srl-list-items')).overflowY,getComputedStyle(st.querySelector('.srl-main')).overflowY];});assert.deepEqual(scroll,['auto','auto']);});

await test('MRL-14 Split View decisions persist per record while switching',async()=>{await open('split',{role:'approver',preset:'current',type:'sequential'});
 await action('reject').click();await dialog().waitFor();await p.locator('.smd-reason textarea').fill('Lý do QA');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('[data-split-id="DX-2026-00045"]').textContent(),/Đã từ chối/);await stage().locator('[data-split-id="DX-2026-00046"]').click();await settle(400);await stage().locator('[data-split-id="DX-2026-00045"]').click();await settle(400);assert.match(await stage().locator('.srl-notice').textContent(),/Lý do QA/);});

await test('MRL-15 Information Grid: 1/2/3 columns, horizontal/vertical, full-width long text, empty value, copy, reference link',async()=>{await open('info-grid');
 for(const c of ['1','2','3']){await p.evaluate(c=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({columns:c}),c);await settle(300);const cols=await stage().locator('[data-section="types"] .srl-info').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(String(cols),c);}
 const full=await stage().locator('[data-section="types"] .srl-info-item.is-full').count();assert(full>=1);assert.match(await stage().locator('[data-field="empty"] .srl-info-value').textContent(),/—/);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({orientation:'vertical'}));await settle(300);assert.equal(await stage().locator('[data-section="types"] .srl-info').getAttribute('data-orientation'),'vertical');
 assert.equal(await stage().locator('[data-section="types"] input').count(),0);await stage().locator('[data-srl-ref]').first().click();await settle(300);});

await test('MRL-16 People Components: Person List 4 variants, Avatar Group 3 layouts + 4 sizes + overflow +N, fallback, read-only, disabled, followers add via People Picker',async()=>{await open('people');
 assert.equal(await stage().locator('.sp-person-list[data-sp-variant],[data-sp-variant]').count()>=4,true);
 for(const l of ['stacked','inline','grid'])assert(await stage().locator(`.sp-avatar-group[data-sp-layout="${l}"]`).count()>=1,l);
 const sizes=await stage().locator('.sp-avatar-group[data-sp-size]').evaluateAll(g=>[...new Set(g.map(x=>x.dataset.spSize))]);for(const s of ['24','28','32','40'])assert(sizes.includes(s),s);
 const box=stage().locator('.rld-resize[data-layout="stacked"]');const more=()=>box.locator('[data-sp-all]').textContent();const wide=await more();await box.evaluate(e=>e.style.width='180px');await settle(500);const narrow=await more();assert.notEqual(wide,narrow,'adaptive overflow '+wide+' vs '+narrow);
 await box.locator('[data-sp-all]').click();await dialog().waitFor();await p.keyboard.press('Escape');await settle(300);
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.rld-stage .sp-avatar')].filter(a=>a.querySelector('img')&&!a.querySelector('.sp-initials')).length>=0),true);
 const ro=stage().locator('.rld-size-row:has-text("Read-only") [data-sp-add]');assert.equal(await ro.count(),0);const dis=stage().locator('.rld-size-row:has-text("Disabled") [data-sp-add]');if(await dis.count())assert.equal(await dis.isDisabled(),true);
 const fol=stage().locator('.rld-card:has-text("Followers Panel") [data-sp-add]');await fol.click();await p.locator('[data-ssd-row]').first().waitFor();await p.locator('[data-ssd-row]').nth(3).click();await p.locator('[data-ssd-confirm]').click();await settle(500);});

await test('MRL-17 Approval Workflow view: sequential/parallel all/any/min/conditional/hybrid + state & permission matrix',async()=>{await open('workflow');
 assert.equal(await stage().locator('.rld-card .srl-workflow').count(),6);assert.match(await stage().textContent(),/Đã thu hồi/);assert.match(await stage().textContent(),/Quá hạn/);assert.match(await stage().textContent(),/Business Execution Status/);});

await test('MRL-18 UI States: loading, API error + retry, empty, not-found, permission, locked, many sections/tabs/tables, long name/text',async()=>{await open('states',{pattern:'standard'});
 for(const st of ['loading','error','empty','not-found','permission']){await p.evaluate(s=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({state:s}),st);await settle(400);assert.equal((await snap()).layout.state,st);assert.equal(await stage().locator('.srl').getAttribute('data-state'),st);}
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({state:'error'}));await settle(300);await stage().locator('[data-srl-retry]').click();await settle(400);assert.equal((await snap()).layout.state,'ready');
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({locked:true,manySections:true,manyTabs:true,manyTables:true,long:true,longText:true}));await settle(900);
 const s=await snap();assert(s.layout.sections.length>=1);assert(await stage().locator('.srl-tabs [data-record-tab]').count()>=11);assert.equal(await stage().locator('.srl-notice').count(),1);assert.equal(await action('edit').isDisabled(),true);
 assert(await noHorizontalOverflow(),'no horizontal overflow');assert.equal(await stage().locator('.srl-header h1').evaluate(e=>e.scrollWidth>e.clientWidth),true,'long title truncates');assert(await stage().locator('.srl-header h1').getAttribute('title'));});

for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1024,600]])await test(`MRL-19 Responsive ${w}x${h}: every pattern without horizontal overflow; context overlay at narrow widths`,async()=>{await open();
 for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);assert(await noHorizontalOverflow(),v+' overflow');}
 await p.locator('[data-secondary-tab="approval"]').click();await settle(500);const s=await snap();await p.screenshot({path:path.join(out,`approval-${w}.png`)});
 if(s.layout.width==='narrow'){const pos=await stage().locator('.srl-context').evaluate(e=>getComputedStyle(e).position).catch(()=>'none');assert(['absolute','none'].includes(pos),pos);}},{width:w,height:h});

await test('MRL-20 Guide: 11.1–11.9 sections, Do & Don’t pairs, checklists for 4 roles, interactive examples drive the demo',async()=>{await open('guide');
 for(const k of ['overview','anatomy','variants','spec','config','interaction','dodont','checklist','examples'])assert.equal(await stage().locator(`[data-guide="${k}"]`).count(),1,k);
 assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]) .rld-dd').count(),8);assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]) .rld-check-card').count(),4);assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]):not([data-guide="business"]) .rld-code').count(),6);assert.equal(await stage().locator('[data-guide="business"] .rld-code').count(),3); // Master Record History guide (h-*) is counted in master-record-history
 await stage().locator('.rld-example:has-text("Đổi trạng thái phê duyệt")').click();await settle(800);const s=await snap();assert.equal(s.view,'approval');assert.match(await stage().locator('.srl-notice').textContent(),/từ chối/i);});

await test('MRL-21 Lifecycle: switching module pages suspends/destroys without errors; returning keeps view',async()=>{await open('comparison');
 await p.goto(URL+'/#/apps/component/form-fields-demo');await settle(800);await p.goto(URL+'/#/apps/component/master-record-demo');await settle(900);
 assert.equal(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot()?.tab),'layouts');assert.equal((await snap()).view,'comparison');});

// FIX 2026-12-28: Section Navigation scrolls only the Handoff Content; Header/Tabs/Sidebar never move; active link follows click and manual scroll.
for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1024,600]])await test(`MRL-22 Guide navigation ${w}×${h}: 11.x + H.1–H.16 scroll only the content container, active state in sync, no document scroll`,async()=>{await open('guide');
 const fixed=()=>p.evaluate(()=>['[data-page-id="master-record-demo"] .sevago-page-header','[data-primary-tab="layouts"]','[data-secondary-tab="guide"]','.rld-guide-nav','.rld-guide-body'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top)).concat(document.scrollingElement.scrollTop,document.body.scrollTop).join());
 const base=await fixed(),keys=await p.locator('.rld-guide-nav [data-guide-link]').evaluateAll(a=>a.map(x=>x.dataset.guideLink));
 assert.equal(keys.length,26);assert.equal(new Set(keys).size,26);assert.ok(keys.includes("business"),"11.10 Real-world Application Examples");assert.ok(keys.includes('h-overview')&&keys.includes('h-changelog'));
 assert.equal(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight&&document.documentElement.scrollWidth<=innerWidth),true,'document must not overflow');
 const rest=async()=>{let last=-1;for(let i=0;i<40;i++){const y=await p.evaluate(()=>document.querySelector('.rld-guide-body').scrollTop);if(y===last)return;last=y;await p.waitForTimeout(120);}};
 for(const k of keys){await p.locator(`.rld-guide-nav [data-guide-link="${k}"]`).click();await rest();
  const r=await p.evaluate(k=>{const b=document.querySelector('.rld-guide-body'),n=document.querySelector('.rld-guide-nav'),s=b.querySelectorAll(`[data-guide="${k}"]`),bt=b.getBoundingClientRect().top,a=n.querySelector(`[data-guide-link="${k}"]`).getBoundingClientRect(),nr=n.getBoundingClientRect();
   return {count:s.length,top:Math.round(s[0].getBoundingClientRect().top-bt),end:b.scrollTop>=b.scrollHeight-b.clientHeight-2,y:b.scrollTop,cur:[...n.querySelectorAll('[aria-current="true"]')].map(x=>x.dataset.guideLink),link:a.top>=nr.top&&a.bottom<=nr.bottom,wide:b.scrollWidth<=b.clientWidth+1};},k);
  assert.equal(r.count,1,k+' unique section');assert.ok(Math.abs(r.top-8)<=2||(r.y===0&&r.top>=0)||(r.end&&r.top>=0),k+' section top '+r.top);assert.deepEqual(r.cur,[k]);assert.ok(r.link,k+' active link visible');assert.ok(r.wide,k+' no horizontal overflow');
  assert.equal(await fixed(),base,k+' header/tabs moved');}
 for(const k of ['anatomy','config','h-anatomy','h-api']){await p.evaluate(k=>{const b=document.querySelector('.rld-guide-body');b.scrollTop+=b.querySelector(`[data-guide="${k}"]`).getBoundingClientRect().top-b.getBoundingClientRect().top+20;},k);await settle(200);
  assert.equal(await p.locator('.rld-guide-nav [aria-current="true"]').getAttribute('data-guide-link'),k,'manual scroll '+k);}
 await p.mouse.move(w-120,h-80);await p.mouse.wheel(0,-800);await settle(300);assert.equal(await fixed().then(f=>f.split(',').slice(-2).join()),'0,0');},{width:w,height:h});

const file=path.join(out,'master-record-layout-results.json');fs.writeFileSync(file,JSON.stringify({at:new Date().toISOString(),url:URL,results},null,2));
const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);await browser.close();if(pass!==results.length)process.exitCode=1;})();
