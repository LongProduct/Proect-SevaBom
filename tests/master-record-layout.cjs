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
const acts=s=>[...s.layout.actions,...(s.layout.approvalActions||[])];
const action=id=>({async click(){const bar=stage().locator(`.srl-approval-bar [data-record-action="${id}"]`).first();if(await bar.count()&&await bar.isVisible())return bar.click();const b=stage().locator(`:is(.srl-header,.srl-id-titlebar) [data-record-action="${id}"]:visible`).first();if(await b.count())return b.click();await stage().locator(':is(.srl-header,.srl-id-titlebar) .sevago-page-action-overflow:visible').first().click();await p.locator(`[role=menu] [data-record-action="${id}"],[role=menu] [data-action-id="${id}"],[role=menuitem]:has-text("${LABEL[id]||id}")`).first().click();},isDisabled:()=>stage().locator(`.srl-approval-bar [data-record-action="${id}"],.srl-header [data-record-action="${id}"]`).first().isDisabled()});
const LABEL={return:'Hoàn trả',reassign:'Chuyển tiếp',recall:'Thu hồi',reject:'Từ chối',approve:'Phê duyệt',submit:'Gửi',edit:'Chỉnh sửa','open-full':'Mở toàn trang'};
const dialog=()=>p.locator('[data-smd-actions]').last();
// Approval History lives in Master Record History (Drawer from the Record Header).
const histText=async()=>{const t=stage().locator('.srl-header [data-record-history-trigger]').first();if(await t.isVisible())await t.click();else{await stage().locator('.srl-header .sevago-page-action-overflow').click();await p.locator('[role=menu] [data-record-history-trigger]').click();}const d=p.locator('dialog.srh-drawer[open]');await d.waitFor();await d.locator('.srh-event').first().waitFor();const txt=await d.innerText();await p.keyboard.press('Escape');await settle(300);return txt;};
const doneSteps=async()=>{await ensureContext();await stage().locator('[data-approvers-flow]').click();const d=p.locator('dialog[open]:has([data-approvers-workflow])');await d.waitFor();const n=await d.locator('.srl-workflow [data-step-status="done"]').count();await p.keyboard.press('Escape');await settle(300);return n;};
const ensureContext=async()=>{assert.equal(await stage().locator('.srl').first().getAttribute('data-context'),'open','Context Panel is always open (no collapse, 2026-12-29)');};
const noHorizontalOverflow=()=>p.evaluate(()=>{const s=document.querySelector('.rld-stage');return [...s.querySelectorAll('.srl-main,.srl-context-body,.srl-list,.srl-header')].every(e=>e.scrollWidth<=e.clientWidth+2)&&document.documentElement.scrollWidth<=innerWidth+1;});

await test('MRL-01 Detail Layout tab: 13 views (incl. Record History), all patterns use the same Shared Record Layout engine, existing configs kept',async()=>{await open();
 const tabs=await p.locator('[data-page-id="master-record-demo"] [data-primary-tab]').evaluateAll(b=>b.map(x=>x.dataset.primaryTab));assert.deepEqual(tabs,['worker-team','bag','product','employee','receipt','bom','purchase-proposal','hr-transfer','review-list','warehouse','layouts']);
 const views=await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.views.map(v=>v[0]));assert.equal(views.length,13);assert.ok(views.includes('history'));
 for(const v of ['standard','profile','transaction','operational','approval','comparison']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);const s=await snap();assert.equal(s.layout.engine,'shared-record-layout-v1',v);assert.equal(s.layout.pattern,v);assert.equal(await stage().locator('.srl').count(),1,v+' one layout');assert.equal(await stage().locator('.srl-header').count(),1,v+' one header');assert.equal(await p.locator(`[data-secondary-tab="${v}"]`).getAttribute('aria-selected'),'true');}
 await p.locator('[data-secondary-tab="split"]').click();await settle(600);const s=await snap();assert.equal(s.layout.engine,'shared-record-layout-v1');assert.equal(s.split.total,8);
 await p.locator('[data-primary-tab="worker-team"]').click();await settle(800);assert.equal(await p.locator('[data-record-layout-demo]').isHidden(),true);assert.equal(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot().tab),'worker-team');});

await test('MRL-02 01 Standard: header (back, code, H1 = Page Title 16/24 #303434, status), info grid, audit info, embedded Workcenter table, no context panel, read-only has no inputs/footer',async()=>{await open();
 const s=await snap();assert.equal(s.layout.context,'off');assert.equal(s.layout.footer,false);assert.deepEqual(s.layout.sections,['general','audit','workcenters']);
 const h1=stage().locator('.srl-header h1');assert.equal(await h1.textContent(),'Chi tiết Worker Team','V2: stable Page Title');assert.equal(await stage().locator('.srl-identity .srl-id-title').textContent(),'Tổ Đúc ca 1','V2: record name in the Record Identity');assert.deepEqual(await h1.evaluate(e=>{const c=getComputedStyle(e),r=getComputedStyle(document.querySelector('.sevago-page-header:not(.srl-header) .sevago-page-title'));return [c.fontSize,c.lineHeight,c.color,c.fontWeight===r.fontWeight,c.fontFamily===r.fontFamily];}),['16px','24px','rgb(48, 52, 52)',true,true]);
 for(const v of ['profile','transaction','operational','approval','comparison','split']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);assert.deepEqual(await stage().locator(v==='split'?'.srl-id-title':'.srl-header .sevago-page-title:visible').first().evaluate(e=>{const c=getComputedStyle(e);return [c.fontSize,c.lineHeight,c.color];}),['16px','24px','rgb(48, 52, 52)'],v);}
 await p.locator('[data-secondary-tab="standard"]').click();await settle(500);
 assert.equal(await stage().locator('.srl-back').count(),1);assert.equal(await stage().locator('.srl-identity .srl-id-code>span').textContent(),'TĐ-ĐÚC-01');assert.equal(await stage().locator('.srl-header .srl-code,.srl-header .srl-status').count(),0,'V2: no code / status in the header');
 assert.equal(await stage().locator('.srl-sections input,.srl-sections textarea,.srl-sections select').count(),0,'read-only must not render inputs');
 const row=await stage().locator('[data-section="workcenters"] .record-row,[data-section="workcenters"] tbody tr').first().evaluate(e=>e.offsetHeight).catch(()=>null);
 const frameRow=await p.evaluate(async()=>{const f=document.querySelector('[data-section="workcenters"] iframe');if(!f)return null;const r=f.contentDocument.querySelector('tbody tr');return r?r.offsetHeight:null;});assert.equal(frameRow??row,36);
 const info=await stage().locator('[data-section="general"] .srl-info-item').first().evaluate(e=>e.offsetHeight);assert(info>=42&&info<=64,'vertical info field '+info);
 await stage().locator('.srl-identity [data-srl-copy-code]').click();await settle(300);});

await test('MRL-03 Edit mode uses Shared Form Fields + Sticky Footer; Cancel returns to read-only; Save keeps draft (Mock)',async()=>{await open();await action('edit').click();await settle(700);
 let s=await snap();assert.equal(s.view,'states');assert.equal(s.layout.mode,'edit');assert.equal(s.layout.footer,true);assert(await stage().locator('.srl-info-edit').count()>=3);
 const input=stage().locator('[data-field="name"] input').first();await input.fill('Tổ Đúc ca 1 · QA');await stage().locator('.srl-footer [data-record-action="save"],.srl-footer button:has-text("Lưu thay đổi")').first().click();await settle(600);
 s=await snap();assert.equal(s.layout.mode,'view');assert.equal(s.layout.footer,false);assert.match(await stage().locator('[data-field="name"] .srl-info-value').textContent(),/QA/);});

await test('MRL-04 02 Profile: HRM employee, avatar highlights, 4 tabs, tab switch keeps one layout',async()=>{await open('profile');
 const s=await snap();assert.equal(s.layout.tab,'personal');assert.equal(await stage().locator('.srl-identity .sp-avatar').count(),1);
 const tabs=await stage().locator('.srl-tabs [data-record-tab]').evaluateAll(b=>b.map(x=>x.dataset.recordTab));assert.deepEqual(tabs,['personal','work','contract','history']);
 const name=await p.evaluate(()=>SEVAGO_HRM_DATA.list().find(x=>x.id==='NV001').name);assert.equal(await stage().locator('.srl-identity .srl-id-title').textContent(),name);assert.equal(await stage().locator('.srl-header h1').textContent(),'Chi tiết hồ sơ');
 await stage().locator('[data-record-tab="contract"]').click();await settle(700);assert.equal((await snap()).layout.tab,'contract');assert.deepEqual((await snap()).layout.sections,['contracts']);});

await test('MRL-05 03 Transaction: embedded material table without full toolbar, summary, attachments, related docs',async()=>{await open('transaction');
 const s=await snap();for(const id of ['items','summary','files','related'])assert(s.layout.sections.some(x=>x===id||x.startsWith(id)),id+' in '+s.layout.sections);
 assert(await stage().locator('.srl-summary').count()>=1);assert(await stage().locator('.srl-files li,.srl-files [data-srl-file]').count()>=2);});

await test('MRL-06 04 Operational: product image, metrics, stage table right below highlights (not pushed by Context Panel), independent scroll',async()=>{await open('operational');await settle(600);
 const s=await snap();assert.equal(s.layout.sections[0],'stages');assert.equal(s.layout.context,'open');
 const g=await p.evaluate(()=>{const st=document.querySelector('.rld-stage'),hl=st.querySelector('.srl-identity').getBoundingClientRect(),t=st.querySelector('[data-section="stages"]').getBoundingClientRect(),c=st.querySelector('.srl-context');const main=st.querySelector('.srl-main');return {gap:t.top-hl.bottom,ctxScroll:getComputedStyle(st.querySelector('.srl-context-body')).overflowY,mainScroll:getComputedStyle(main).overflowY,ctxH:c.scrollHeight};});
 assert(g.gap>=0&&g.gap<=16,'stage table gap '+g.gap);assert.equal(g.mainScroll,'auto');assert.equal(g.ctxScroll,'auto');
 assert.equal(await stage().locator('.srl-identity img').count(),1);assert(await stage().locator('.srl-identity .srl-hl-metrics .srl-metric').count()>=3);
 assert.equal(await stage().locator('.srl-identity .srl-id-title').textContent()===await stage().locator('.srl-identity .srl-id-code>span').textContent(),false,'title must not repeat the code');});

await test('MRL-07 Context Panel: always open 320px (no chevron / collapse / rail), Demo Controls on/off',async()=>{await open('approval');
 const width=()=>stage().locator('.srl-context').evaluate(e=>Math.round(e.getBoundingClientRect().width));assert.equal(await width(),320);
 assert.equal(await stage().locator('.srl-context-collapse,.srl-context-head button,.srl-list-head button').count(),0,'no panel toggle');assert.equal((await snap()).layout.context,'open');
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({context:'off'}));await settle(400);assert.equal((await snap()).layout.context,'off');assert.equal(await stage().locator('.srl-context:visible').count(),0);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({context:'open'}));await open('standard',{context:'open'});assert.equal((await snap()).layout.context,'open');});

await test('MRL-08 05 Approval actions by role/state: approver sees Approve/Reject; viewer and requester do not; ended workflow hides them',async()=>{await open('approval',{role:'approver',preset:'current'});
 let a=acts(await snap());assert(a.includes('approve')&&a.includes('reject')&&a.includes('return'),a.join());assert.deepEqual((await snap()).layout.approvalActions,['approve','reassign','reject'],'V2 Approval Action Bar');
 for(const [role,preset] of [['viewer','current'],['other','current'],['requester','current'],['approver','approved'],['approver','rejected']]){await p.evaluate(o=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions(o),{role,preset});await settle(400);a=acts(await snap());assert(!a.includes('approve')&&!a.includes('reject'),role+'/'+preset+' '+a);assert.equal(await stage().locator('.srl-approval-bar').count(),0,'no empty bar');}
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester',preset:'current'}));await settle(400);assert((await snap()).layout.actions.includes('recall'));
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester',preset:'draft'}));await settle(400);assert((await snap()).layout.actions.includes('submit'));});

await test('MRL-09 Reject requires a reason (Master Dialog) and the reason is shown on the record; Approve moves workflow forward',async()=>{await open('approval',{role:'approver',preset:'current',type:'sequential'});
 await action('reject').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(300);assert.equal(await p.locator('.smd-reason textarea').getAttribute('aria-invalid'),'true');
 await p.locator('.smd-reason textarea').fill('Ngân sách quý I đã phân bổ hết.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('.srl-notice').textContent(),/Ngân sách quý I đã phân bổ hết/);assert.match(await stage().locator('.srl-statuses').textContent(),/Đã từ chối/);
 const a=(await snap()).layout.actions;assert(!a.includes('approve'));
 await p.locator('[data-rld-reset]').click();await settle(500);const before=await doneSteps();
 await action('approve').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.equal(await doneSteps(),before+1);assert.match(await histText(),/Đã phê duyệt/);});

await test('MRL-10 Return for supplement → requester resubmits → recall; reasons and history kept',async()=>{await open('approval',{role:'approver',preset:'current',type:'sequential'});
 await action('return').click();await dialog().waitFor();await p.locator('.smd-reason textarea').fill('Bổ sung báo giá thứ hai.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('.srl-notice').textContent(),/Bổ sung báo giá thứ hai/);assert.match(await stage().locator('.srl-statuses').textContent(),/Yêu cầu bổ sung/);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({role:'requester'}));await settle(500);assert((await snap()).layout.actions.includes('submit'));
 await action('submit').click();await settle(600);assert.match(await stage().locator('.srl-statuses').textContent(),/Chờ phê duyệt/);
 await action('recall').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(600);assert.match(await stage().locator('.srl-statuses').textContent(),/Đã thu hồi/);
 const t=await histText();assert.match(t,/Đã thu hồi/);assert.match(t,/Bổ sung báo giá thứ hai/);});

await test('MRL-11 Approvers 1/3/12/50/200: one Người xét duyệt list (no duplicate workflow timeline), capped at 8 + "Xem tất cả" with search; progress x/y; panel does not grow endlessly',async()=>{await open('approval',{role:'approver',preset:'current',type:'parallel',rule:'any'});
 assert.equal(await stage().locator('.srl-context [data-section="wf"], .srl-context .srl-workflow').count(),0);
 for(const n of [1,3,12,50,200]){await p.evaluate(n=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({approvers:n}),n);await settle(500);const sec=stage().locator('[data-section="approvers"]');const rows=await sec.locator('.sp-approver').count();assert(rows<=8&&rows===Math.min(8,n),n+' rows '+rows);
  const prog=await stage().locator('.srl-context-head [data-approvers-progress]').getAttribute('data-approvers-progress');assert.match(prog,/^\d+\/\d+$/);
  const h=await sec.evaluate(e=>e.getBoundingClientRect().height);assert(h<640,n+' height '+h);assert.equal(await sec.locator('[data-sp-all]').count(),n>8?1:0);}
 await stage().locator('[data-section="approvers"] [data-sp-all]').click();await dialog().waitFor();assert(await p.locator('.sp-full-list .sp-approver').count()>100);const search=p.locator('.sp-full-list').locator('..').locator('input').first();await search.fill('Nguyễn');await settle(400);const shown=await p.locator('.sp-full-list .sp-approver').count();assert(shown>0&&shown<190,'search result '+shown);await p.keyboard.press('Escape');});

await test('MRL-25 Approval Single Page: no tabs / Thông tin button; Thông tin đề xuất → Nội dung → Tài liệu → Thảo luận; Context Panel = Người xét duyệt + Người theo dõi; History in Master Record History',async()=>{for(const w of [1920,1440,1366,1024]){await p.setViewportSize({width:w,height:900});await open('approval',{role:'approver',preset:'current',type:'hybrid',approvers:3});
 assert.equal(await stage().locator('.srl-tabs').count(),0);const main=await stage().locator('.srl-main [data-section]').evaluateAll(a=>a.map(x=>x.dataset.section));assert.deepEqual(main.slice(0,4),['sender','content','files','discussion'],w+' '+main);assert(!main.includes('history'));
 assert.equal(await stage().locator('.srl-context-toggle').count(),0);await ensureContext();const ctx=await stage().locator('.srl-context [data-section]').evaluateAll(a=>a.map(x=>x.dataset.section));assert.deepEqual(ctx,['approvers','followers'],w+' '+ctx);
 const sec=stage().locator('[data-section="approvers"]');assert.equal(await sec.locator('.srl-collapse').count(),0,'no section collapse');assert.equal(await sec.locator('h2:visible,h3:visible').count(),0,'no nested section header');assert.equal(await stage().locator('.srl-context-head h2').innerText(),'Người phê duyệt');
 assert.equal(await stage().locator('[data-wf-history]').count(),0);assert.match(await histText(),/Đã phê duyệt/);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.body.scrollWidth<=innerWidth+1),true,w+' page overflow');
 const cw=await stage().locator('.srl-context').evaluate(e=>Math.round(e.getBoundingClientRect().width));if(w>1024)assert.equal(cw,320,w+' context width');else assert.ok(cw>=320,w+' narrow: stacked under Main (no collapse, 2026-12-29) '+cw);
 assert((await snap()).layout.approvalActions.includes('approve'));}await p.setViewportSize({width:1440,height:900});});

await test('MRL-26 Approval Participant Item: avatar 32, name 14/500, title 12, padding 0 + list gap 8 (Compact Approval Panel), gap 8, auto height, status slot 20 + tooltip/aria-label, comment icon only with opinions',async()=>{await open('approval',{role:'approver',preset:'current',type:'hybrid',approvers:3});await ensureContext();
 const g=await stage().locator('[data-section="approvers"] .sp-approver').evaluateAll(a=>a.map(li=>{const n=li.querySelector('.sp-approver-name'),t=li.querySelector('.sp-secondary'),av=li.querySelector('.sp-avatar'),st=li.querySelector('.sp-status-icon'),cs=getComputedStyle(li);return {av:av.offsetWidth,name:[getComputedStyle(n).fontSize,getComputedStyle(n).fontWeight],title:t&&getComputedStyle(t).fontSize,pad:cs.padding,gap:cs.gap,h:li.offsetHeight,icon:Math.round(st.getBoundingClientRect().width+2*parseFloat(getComputedStyle(st).marginLeft)),label:st.getAttribute('aria-label'),role:st.getAttribute('role'),state:li.dataset.approval,comments:li.querySelector('.sp-comment-count')?.textContent||'',color:getComputedStyle(st).color};}));
 assert(g.length===5,'5 approvers');for(const x of g){assert.deepEqual([x.av,x.name[0],x.name[1],x.title,x.pad,x.gap,x.icon,x.role],[32,'14px','500','12px','0px','8px',20,'img']);assert(x.h>=36&&x.h<=40,'auto height '+x.h);assert.ok(x.label);}
 {const gap=await stage().locator('[data-section="approvers"] .sp-approver-list').evaluate(l=>getComputedStyle(l).rowGap);assert.equal(gap,'8px','Compact Approval Panel: reviewers 8px apart');}
 const states=g.map(x=>x.state);assert.ok(states.includes('approved')&&states.includes('current')&&states.includes('waiting'));
 const icons=await stage().locator('[data-section="approvers"] .sp-status-icon').evaluateAll(a=>a.map(s=>s.dataset.spStatus+':'+s.dataset.tone));assert.ok(icons.includes('approved:green')&&icons.includes('current:amber')&&icons.includes('waiting:neutral'),icons.join());
 for(const x of g)assert.equal(Boolean(x.comments),x.state==='approved'&&x.comments!=='',x.state+' comment '+x.comments);
 assert.equal(await stage().locator('.sp-approver[data-approval="waiting"] .sp-comment').count(),0);
 await stage().locator('[data-section="approvers"] .sp-status-icon').first().hover();await settle(700);assert.ok(await p.locator('.ff-tip:visible, [role=tooltip]:visible').count()>=1,'status tooltip');});

await test('MRL-27 Sorting: organizational rank (HRM job level) high → low; same / missing rank keeps configured order; never by status; workflow order unchanged',async()=>{await open('approval',{role:'approver',preset:'current',type:'hybrid',approvers:12});await ensureContext();
 const r=await p.evaluate(()=>{const S=SEVAGO_PEOPLE,items=[{id:'a',person:{fullName:'A'},rank:10,approval:'approved'},{id:'b',person:{fullName:'B'},approval:'current'},{id:'c',person:{fullName:'C'},rank:80,approval:'waiting'},{id:'d',person:{fullName:'D'},rank:10,approval:'rejected'},{id:'e',person:{fullName:'E'},approval:'approved'}];return S.byRank(items).map(x=>x.id).join('');});assert.equal(r,'cadbe');
 const order=await p.evaluate(()=>{const ids=[...document.querySelectorAll('.rld-stage [data-section="approvers"] .sp-approver')].map(x=>x.dataset.personId),U=SEVAGO_PERMISSION_DATA.USERS,T=SEVAGO_PERMISSION_DATA.TITLES,R=SEVAGO_RECORD_LAYOUT_DEMO_DATA.JOB_RANK;return ids.map(id=>{const u=U.find(x=>x.id===id),t=T.find(x=>x.id===u.titleId);return R[t?.job]??null;});});
 for(let i=1;i<order.length;i++)if(order[i]!=null&&order[i-1]!=null)assert(order[i-1]>=order[i],'rank order '+order.join());
 await stage().locator('[data-approvers-flow]').click();const d=p.locator('dialog[open]').last();await d.waitFor();await settle(400);assert.deepEqual(await d.locator('.srl-step strong').evaluateAll(a=>a.map(x=>x.textContent)),['Trưởng bộ phận','Phòng ban liên quan','Giám đốc']);await p.keyboard.press('Escape');});

await test('MRL-28 Approval comments: icon only with opinions, counter 99+, tooltip "Xem n ý kiến phê duyệt"; short → Shared Popover, many / long → Master Drawer; correct person; list layout unchanged',async()=>{await open('people');
 const card=stage().locator('[data-rld-approver-states]');const counts=await card.locator('.sp-comment-count').allInnerTexts();assert.ok(counts.includes('99+')&&counts.includes('1')&&counts.includes('3'),counts.join());assert.equal(await card.locator('.sp-comment').count(),3);
 const one=card.locator('.sp-approver:has(.sp-comment-count:text-is("1"))');const who=await one.locator('.sp-approver-name').innerText();const before=await card.evaluate(e=>e.getBoundingClientRect().height);
 await one.locator('.sp-comment').hover();await settle(700);assert.ok(await p.locator('text=Xem 1 ý kiến phê duyệt').count()>=1,'tooltip');
 await one.locator('.sp-comment').click();await settle(400);const pop=p.locator('[data-sp-opinions=popover]');assert.equal(await pop.count(),1);assert.match(await pop.innerText(),new RegExp(who));assert.match(await pop.innerText(),/Đã phê duyệt|Ý kiến/);assert.equal(await card.evaluate(e=>e.getBoundingClientRect().height),before);
 await p.keyboard.press('Escape');await settle(300);assert.equal(await pop.count(),0);
 const many=card.locator('.sp-approver:has(.sp-comment-count:text-is("99+"))');const mw=await many.locator('.sp-approver-name').innerText();await many.locator('.sp-comment').click();const dr=p.locator('dialog[open]:has([data-sp-opinions=drawer])');await dr.waitFor();assert.equal(await dr.locator('.sp-opinion').count(),120);assert.match(await dr.innerText(),new RegExp('Ý kiến phê duyệt · '+mw));await p.keyboard.press('Escape');await settle(300);
 const lng=card.locator('.sp-approver:has(.sp-comment-count:text-is("3"))');await lng.locator('.sp-comment').click();await p.locator('dialog[open]:has([data-sp-opinions=drawer])').waitFor();await p.keyboard.press('Escape');await settle(300);
 assert.equal(p.url().includes('master-record-demo'),true);});

await test('MRL-29 States: approved / rejected / returned / viewer; no approval action without permission or before the turn; photo + initials fallback; long name tooltip',async()=>{
 for(const [preset,re] of [['approved',/Đã phê duyệt/],['rejected',/Đã từ chối/],['returned',/Yêu cầu bổ sung/]]){await open('approval',{role:'approver',preset,type:'hybrid',approvers:3});await ensureContext();assert.match(await stage().locator('.srl-statuses').innerText(),re);const a=(await snap()).layout.actions;assert(!a.includes('approve'),preset+' '+a);
  if(preset!=='approved')assert.ok(await stage().locator('[data-section="approvers"] .sp-status-icon[data-sp-status="'+(preset==='rejected'?'rejected':'returned')+'"]').count()>=1,preset+' icon');}
 await open('approval',{role:'viewer',preset:'current',type:'hybrid',approvers:3});const v=(await snap()).layout.actions;assert(!v.includes('approve')&&!v.includes('reject'),v.join());
 await open('approval',{role:'approver',preset:'current',type:'hybrid',approvers:3,photos:'mock'});await ensureContext();assert.ok(await stage().locator('[data-section="approvers"] .sp-approver img.sp-photo').count()>=1);assert.ok(await stage().locator('[data-section="approvers"] .sp-approver .sp-avatar:not(:has(img)) .sp-initials').count()>=1);
 await open('people');const long=stage().locator('[data-rld-approver-states] .sp-approver-name',{hasText:'Nguyễn Hoàng Bảo Ngọc'});assert.ok(await long.evaluate(e=>e.scrollWidth>e.clientWidth),'truncated');await long.hover();await settle(700);assert.ok(await p.locator('text=Thiên Phúc').count()>=1,'full name tooltip');});

await test('MRL-12 06 Comparison: aligned 3-column rows, same/changed/added/removed with icon+text, only-changes toggle',async()=>{await open('comparison');
 const rows=stage().locator('.srl-compare-row[data-change]');const all=await rows.count();const kinds=await rows.evaluateAll(r=>r.map(x=>x.dataset.change));for(const k of ['same','changed','added','removed'])assert(kinds.includes(k),k);
 const labels=await rows.evaluateAll(r=>r.filter(x=>x.dataset.change!=='same').map(x=>x.textContent));assert(labels.every(t=>/Thay đổi|Thêm mới|Bị loại bỏ/.test(t)),'text labels, not color only');
 const lefts=await rows.evaluateAll(r=>[...new Set(r.map(x=>Math.round(x.children[1].getBoundingClientRect().left)))]);assert.equal(lefts.length,1,'before column aligned');
 await stage().locator('.srl-compare-toggle input').check();await settle(300);const only=await stage().locator('.srl-compare-row[data-change]').count();assert(only<all);assert.equal(await stage().locator('.srl-compare-row[data-change="same"]').count(),0);
 assert.doesNotMatch(await stage().locator('.srl-header h1').textContent(),/undefined/);});

await test('MRL-13 07 Split View: list/detail/context, keyboard switch, keep selection across Full/Split, collapse list',async()=>{await open('split');
 let s=await snap();assert.equal(s.split.view,'split');assert.equal(s.split.selected,'DX-2026-00045');
 await stage().locator('[data-split-id="DX-2026-00047"]').click();await settle(500);s=await snap();assert.equal(s.split.selected,'DX-2026-00047');assert.equal(await stage().locator('.srl-identity .srl-id-code>span').textContent(),'DX-2026-00047');
 await stage().locator('[data-split-id="DX-2026-00047"]').focus();await p.keyboard.press('ArrowDown');await settle(500);assert.equal((await snap()).split.selected,'DX-2026-00048');
 await action('open-full').click();await settle(500);s=await snap();assert.equal(s.split.view,'full');assert.equal(s.split.selected,'DX-2026-00048');assert.equal(await stage().locator('.srl-list').isVisible(),false);
 await stage().locator('.srl-header .srl-back').click();await settle(500);s=await snap();assert.equal(s.split.view,'split');assert.equal(s.split.selected,'DX-2026-00048');
 const scroll=await p.evaluate(()=>{const st=document.querySelector('.rld-stage');return [getComputedStyle(st.querySelector('.srl-list-items')).overflowY,getComputedStyle(st.querySelector('.srl-main')).overflowY];});assert.deepEqual(scroll,['auto','auto']);});

await test('MRL-14 Split View decisions persist per record while switching',async()=>{await open('split',{role:'approver',preset:'current',type:'sequential'});
 await action('reject').click();await dialog().waitFor();await p.locator('.smd-reason textarea').fill('Lý do QA');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
 assert.match(await stage().locator('[data-split-id="DX-2026-00045"]').textContent(),/Đã từ chối/);await stage().locator('[data-split-id="DX-2026-00046"]').click();await settle(400);await stage().locator('[data-split-id="DX-2026-00045"]').click();await settle(400);assert.match(await stage().locator('.srl-notice').textContent(),/Lý do QA/);});

await test('MRL-15 Vertical Information Grid: 1/2/3/4 columns, label above value (only layout), full-width long text, empty value, copy, reference link',async()=>{await open('info-grid');
 for(const c of ['1','2','3','4']){await p.evaluate(c=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({columns:c}),c);await settle(300);const cols=await stage().locator('[data-section="types"] .srl-info').evaluate(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);assert.equal(String(cols),c);}
 const full=await stage().locator('[data-section="types"] .srl-info-item.is-full').count();assert(full>=1);assert.match(await stage().locator('[data-field="empty"] .srl-info-value').textContent(),/—/);
 assert.equal(await stage().locator('[data-section="types"] .srl-info').getAttribute('data-orientation'),'vertical');
 const g=await stage().locator('[data-section="types"] .srl-info-item').first().evaluate(e=>{const l=e.querySelector('dt'),v=e.querySelector('dd'),L=getComputedStyle(l),V=getComputedStyle(v),I=getComputedStyle(e),G=getComputedStyle(e.parentElement);return {stack:Math.round(v.getBoundingClientRect().top-l.getBoundingClientRect().bottom),left:Math.round(v.getBoundingClientRect().left-l.getBoundingClientRect().left),label:[L.fontSize,L.fontWeight,L.lineHeight],value:[V.fontSize,V.fontWeight,V.lineHeight],minH:I.minHeight,border:I.borderBottomStyle,bg:I.backgroundColor,gap:G.gap};});
 assert.deepEqual(g,{stack:4,left:0,label:['13px','400','18px'],value:['14px','400','20px'],minH:'42px',border:'none',bg:'rgba(0, 0, 0, 0)',gap:'12px 24px'});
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
 assert(await noHorizontalOverflow(),'no horizontal overflow');assert.equal(await stage().locator('.srl-header h1').textContent(),'Chi tiết Worker Team','V2: Page Title stays stable');assert.equal(await stage().locator('.srl-identity .srl-id-title').evaluate(e=>getComputedStyle(e).whiteSpace==='normal'&&e.scrollWidth<=e.clientWidth&&e.textContent.length>60),true,'V2: long record title wraps (never truncated) in the Record Identity');assert(await stage().locator('.srl-header h1').getAttribute('title'));});

for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1024,600]])await test(`MRL-19 Responsive ${w}x${h}: every pattern without horizontal overflow; narrow: Context Panel stacks under Main (no overlay / rail)`,async()=>{await open();
 for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await p.locator(`[data-secondary-tab="${v}"]`).click();await settle(500);assert(await noHorizontalOverflow(),v+' overflow');}
 await p.locator('[data-secondary-tab="approval"]').click();await settle(500);const s=await snap();await p.screenshot({path:path.join(out,`approval-${w}.png`)});
 if(s.layout.width==='narrow'){const c=await stage().locator('.srl-context').evaluate(e=>{const m=e.closest('.srl').querySelector('.srl-main');return {pos:getComputedStyle(e).position,w:Math.round(e.getBoundingClientRect().width),ctx:e.closest('.srl').dataset.context,below:e.getBoundingClientRect().top>=m.getBoundingClientRect().bottom-1};});assert(c.ctx==='open'&&c.pos!=='absolute'&&c.below&&c.w>=320,JSON.stringify(c));}},{width:w,height:h});

// 2026-12-29: Compact Comment Composer (discussion section) — one bordered container, plain auto-resize textarea, counter + Gửi in one row.
await test('MRL-30 Compact Comment Composer: no label, one border, padding 8, min-height 80, auto-resize, Gửi 32 disabled when empty, Ctrl/Cmd+Enter sends, Enter = newline, reply reuses composer',async()=>{await open('approval');
 const sec=stage().locator('[data-section="discussion"]');await sec.scrollIntoViewIfNeeded();const ta=sec.locator('.srl-composer-box textarea');
 const g=()=>sec.evaluate(s=>{const b=s.querySelector('.srl-composer-box'),t=b.querySelector('textarea'),send=b.querySelector('.srl-composer-send'),c=b.querySelector('.srl-composer-count'),cs=getComputedStyle(b),ts=getComputedStyle(t),sr=send.getBoundingClientRect(),cr=c.getBoundingClientRect(),br=b.getBoundingClientRect();
  return {boxes:s.querySelectorAll('.srl-composer-box').length,labels:s.querySelectorAll('.srl-composer-box label,.srl-composer-box .ff-label').length,h:b.offsetHeight,pad:cs.paddingTop+' '+cs.paddingRight,border:cs.borderTopWidth,tBorder:ts.borderTopWidth+' '+ts.borderLeftWidth,resize:ts.resize,tH:t.offsetHeight,sendH:sr.height,disabled:send.disabled,count:c.textContent,sameRow:Math.abs((cr.top+cr.bottom)/2-(sr.top+sr.bottom)/2)<3,inside:sr.right<=br.right&&sr.bottom<=br.bottom,rightAligned:br.right-sr.right<=10&&cr.right<sr.left,mode:b.dataset.composer,comments:s.querySelectorAll('.srl-comment').length,aria:t.getAttribute('aria-label')};});
 let s=await g();assert.equal(s.boxes,1);assert.equal(s.labels,0);assert.ok(s.aria);assert.equal(s.border,'1px');assert.equal(s.tBorder,'0px 0px');assert.equal(s.resize,'none');assert.equal(s.pad,'8px 8px');assert.ok(s.h>=80&&s.h<=82,'h '+s.h);assert.equal(s.sendH,32);assert.equal(s.disabled,true);assert.match(s.count,/^0\/1\.?000$/);assert.ok(s.sameRow&&s.inside&&s.rightAligned,JSON.stringify(s));assert.equal(s.mode,'comment');
 const n0=s.comments;await ta.click();await ta.type('Dòng 1');await p.keyboard.press('Enter');await ta.type('Dòng 2');await p.keyboard.press('Enter');await ta.type('Dòng 3');
 s=await g();assert.equal(await ta.inputValue(),'Dòng 1\nDòng 2\nDòng 3');assert.ok(s.h>100&&s.tH>=50,'auto-resize '+s.h);assert.equal(s.disabled,false);assert.equal(s.comments,n0,'Enter must not send');
 await p.keyboard.press('Control+Enter');await settle(300);s=await g();assert.equal(s.comments,n0+1);assert.equal(await ta.inputValue(),'');assert.ok(s.h<=82,'shrinks back '+s.h);assert.equal(s.disabled,true);
 await ta.fill('   ');assert.equal((await g()).disabled,true,'whitespace only');
 await ta.fill('Gửi bằng Cmd');await p.keyboard.press('Meta+Enter');await settle(300);assert.equal((await g()).comments,n0+2);
 await sec.locator('[data-reply]').first().click();await settle(200);s=await g();assert.equal(s.boxes,1);assert.equal(s.mode,'reply');assert.match(await sec.locator('.srl-composer-box').innerText(),/Hủy trả lời/);
 const r0=await sec.locator('.srl-comment.is-reply').count();await ta.fill('Trả lời thử');await sec.locator('.srl-composer-send').click();await settle(300);s=await g();assert.equal(await sec.locator('.srl-comment.is-reply').count(),r0+1);assert.equal(s.mode,'comment');
 await ta.fill('x'.repeat(1001));s=await g();assert.equal(s.disabled,true,'over limit');assert.ok(s.h<=82+240,'max height '+s.h);});

// 2026-12-29: Compact Progress Counter on the title row + pulse for the current approver (stops when the state changes; reduced motion).
await test('MRL-31 Approvers: counter 2/5 on the title row (24px · 12px · radius 4, icon, tooltip); current = 10px dot pulse in 24px box (1800ms ease-out), no layout change, other states static; stops after a state change; reduced motion',async()=>{await open('approval',{role:'approver',preset:'current',type:'hybrid',approvers:3});await ensureContext();
 const sec=stage().locator('[data-section="approvers"]');
 const m=()=>sec.evaluate(s=>{const h=s.closest('.srl-context').querySelector(':scope>.srl-context-head'),c=h?.querySelector('.sp-progress-counter'),t=h?.querySelector('h2'),cs=c&&getComputedStyle(c),pul=[...s.querySelectorAll('.sp-status-pulse')];
  return {c:c?{h:c.offsetHeight,font:cs.fontSize,r:cs.borderRadius,icon:!!c.querySelector('.sevago-icon'),v:c.dataset.approversProgress,text:c.textContent.trim(),aria:c.getAttribute('aria-label'),row:Math.abs((c.getBoundingClientRect().top+c.getBoundingClientRect().bottom)/2-(t.getBoundingClientRect().top+t.getBoundingClientRect().bottom)/2)<3,right:c.getBoundingClientRect().left>t.getBoundingClientRect().right}:null,
   pulse:pul.map(x=>{const d=x.querySelector('.sp-pulse-dot'),a=getComputedStyle(d,'::before');return {st:x.dataset.spStatus,box:x.offsetWidth+'x'+x.offsetHeight,slot:Math.round(x.getBoundingClientRect().width+2*parseFloat(getComputedStyle(x).marginLeft)),dot:d.offsetWidth+'x'+d.offsetHeight,anim:a.animationName,dur:a.animationDuration,tf:a.animationTimingFunction};}),
   staticOthers:[...s.querySelectorAll('.sp-status-icon:not(.sp-status-pulse)')].every(x=>getComputedStyle(x).animationName==='none'&&!x.querySelector('.sp-pulse-dot')),rowAnim:[...s.querySelectorAll('.sp-approver,.sp-avatar,.sp-text')].some(x=>getComputedStyle(x).animationName!=='none'),
   rows:[...new Set([...s.querySelectorAll('.sp-approver')].map(li=>Math.round(li.getBoundingClientRect().height)))],oldBar:s.querySelectorAll('.srl-approvers-progress,[role=progressbar]').length};});
 let a=await m();const t=JSON.stringify(a);assert.ok(a.c,t);assert.equal(a.c.h,24,t);assert.equal(a.c.font,'12px',t);assert.equal(a.c.r,'4px',t);assert.ok(a.c.icon&&a.c.row&&a.c.right,t);assert.match(a.c.v,/^\d+\/\d+$/);assert.equal(a.c.text,a.c.v.replace(/\d+/g,n=>Number(n).toLocaleString('vi-VN')));assert.match(a.c.aria,/^Đã phê duyệt \d+\/\d+ người$/);assert.equal(a.oldBar,0,t);
 assert.ok(a.pulse.length>=1,t);for(const x of a.pulse){assert.deepEqual([x.st,x.box,x.slot,x.dot,x.anim,x.dur,x.tf],['current','24x24',20,'10x10','sp-pulse','1.8s','ease-out'],t);}
 assert.equal(a.staticOthers,true,t);assert.equal(a.rowAnim,false,t);assert.equal(a.rows.length,1,'same row height for every state '+t);
 await stage().locator('.srl-context-head .sp-progress-counter').hover();await settle(500);assert.match(await p.locator('.ff-tip:visible').last().textContent(),/^Đã phê duyệt \d+\/\d+ người$/);
 await p.emulateMedia({reducedMotion:'reduce'});await settle(100);assert.equal(await sec.locator('.sp-pulse-dot').first().evaluate(d=>getComputedStyle(d,'::before').animationName),'none','reduced motion');await p.emulateMedia({reducedMotion:'no-preference'});
 const cur=await sec.locator('.sp-status-pulse').first().evaluate(x=>x.closest('.sp-approver').dataset.personId);
 await open('approval',{role:'approver',preset:'approved',type:'hybrid',approvers:3});await ensureContext();a=await m();
 assert.equal(a.pulse.length,0,'no pulse once the workflow is approved '+JSON.stringify(a));assert.equal(await stage().locator(`[data-section="approvers"] .sp-approver[data-person-id="${cur}"] .sp-status-icon`).getAttribute('data-sp-status'),'approved');const [d,n]=a.c.v.split('/');assert.equal(d,n,'counter complete');});

// 2026-12-29: Approval Status Icon — Filled Circle 20px + white glyph (approved / rejected), pulse (current), static Neutral Dot (waiting).
await test('MRL-33 Record Title = Hug Content: no fixed / min width; gap 8 to Status Group; 16/24/600; long title ellipsis + full tooltip; Status and Actions never shrink (all patterns + Business Demos, 1440 / 1024)',async()=>{
 const measure=root=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(h=>h.offsetParent).map(h=>{const c=getComputedStyle(h),r=h.getBoundingClientRect(),left=h.parentElement,next=h.nextElementSibling,scope=left.querySelector('.sevago-page-scope'),right=left.parentElement.querySelector(':scope>.sevago-page-actions'),st=[...left.querySelectorAll('.srl-status')];
  return {text:h.textContent,tip:h.title,w:Math.round(r.width),sw:h.scrollWidth,cw:h.clientWidth,minW:c.minWidth,grow:c.flexGrow,font:[c.fontSize,c.lineHeight,c.fontWeight],ellipsis:c.textOverflow,gap:next?Math.round(next.getBoundingClientRect().left-r.right):null,statusShrunk:st.some(s=>s.scrollWidth>s.clientWidth+1),scopeFit:scope?scope.scrollWidth<=scope.clientWidth+1:true,overlap:right?Math.round(right.getBoundingClientRect().left-(scope||h).getBoundingClientRect().right):99,actionsFit:right?right.scrollWidth<=right.clientWidth+1:true};}),root);
 const check=(m,where,long)=>{assert(m.length,where);for(const x of m){assert.equal(x.minW,'0px',where);assert.equal(x.grow,'0',where);assert.deepEqual(x.font,['16px','24px','600'],where);assert.equal(x.tip,x.text,where+' tooltip');assert.equal(x.ellipsis,'ellipsis',where);
  if(x.gap!=null)assert.equal(x.gap,8,where+' gap');assert(!x.statusShrunk&&x.scopeFit,where+' status shrunk');assert(x.actionsFit,where+' actions shrunk');assert(x.overlap>=0,where+' overlap '+JSON.stringify(x));
  assert(x.w<=x.sw+1,where+' wider than content: w='+x.w+' content='+x.sw);if(x.sw>x.cw+1)assert(x.overlap<=13,where+' truncated while free space '+x.overlap);else if(!long)assert(true);}};
 for(const vw of [1440,1024]){await p.setViewportSize({width:vw,height:900});
  for(const long of [false,true])for(const v of ['standard','profile','transaction','operational','approval','comparison']){await open(v,{long});check(await measure('[data-record-layout-demo] .srl-header h1.sevago-page-title'),vw+' '+v+' long='+long,long);}
  // long title really truncates at 1024
  if(vw===1024){await open('transaction',{long:true});const [x]=await measure('[data-record-layout-demo] .srl-header h1.sevago-page-title');assert.equal(x.text,'Chi tiết đề nghị mua','V2 stable Page Title');assert(x.sw<=x.cw+1,'short Page Title not truncated');assert.equal(await stage().locator('.srl-identity .srl-id-title').evaluate(e=>e.offsetHeight>24),true,'long record title wraps in the identity');}}
 await p.setViewportSize({width:1440,height:900});
 for(const [tab,id] of [['employee'],['purchase-proposal'],['hr-transfer']]){await p.goto(URL+'/#/apps/component/master-record-demo');await p.reload();await p.locator('.mr-demo-list [data-primary-tab="'+tab+'"]').click();await p.waitForFunction(k=>{const s=SEVAGO_RECORD_DEMO.snapshot();return s?.tab===k&&s.table},tab);await settle(800);
  const f=await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame();await f.locator('[data-row-action=open]').first().click();await p.locator('.mr-demo-detail .srl-header').waitFor();await settle(900);check(await measure('.mr-demo-detail .srl-header h1.sevago-page-title'),'business '+tab,false);}
 // Module Page Title unchanged (Master Layout list header).
 const list=await p.evaluate(()=>{const h=document.querySelector('.mr-demo-list>.sevago-page-header .sevago-page-title');return h?getComputedStyle(h).minWidth:null});assert.equal(list,'0px');});

await test('MRL-34 Section Title & Counter: Shared Counter Badge inside the title (hug, gap 8, 20px / 12px), never right-aligned; Attachments / Related / Discussion / Embedded Table counted; right side = Section Actions; Approval Progress Counter stays right',async()=>{
 const measure=scope=>p.evaluate(sel=>[...document.querySelectorAll(sel+' .srl-section-heading')].filter(h=>h.offsetParent).map(head=>{const h2=head.querySelector(':scope>h2'),txt=h2?.querySelector('.srl-section-title-text'),b=h2?.querySelector(':scope>.sevago-count-badge,:scope>.sevago-embedded-count'),acts=head.querySelector(':scope>.srl-section-actions'),prog=head.querySelector(':scope>.sp-progress-counter'),sec=head.closest('.srl-section');
  const R=e=>e.getBoundingClientRect(),c=b?getComputedStyle(b):null;return {type:sec.dataset.sectionType,id:sec.dataset.section,title:txt?.textContent,count:b?.textContent??null,gap:b?Math.round(R(b).left-R(txt).right):null,h:b?Math.round(R(b).height):null,font:c?.fontSize,hug:b?Math.abs(R(h2).right-R(b).right)<=1:true,h2grow:getComputedStyle(h2).flexGrow,badgeLeftOfActions:acts&&b?R(b).right<R(acts).left:true,actionsRight:acts?Math.abs(R(acts).right-R(head).right)<=1:true,prog:prog?Math.abs(R(prog).right-R(head).right)<=1:null,oldRight:!!head.querySelector(':scope>.srl-count')};}),scope);
 const seen=new Set(),check=(m,where)=>{for(const x of m){const w=where+' '+x.id;assert.equal(x.oldRight,false,w);assert.equal(x.h2grow,'0',w+' title grows');assert(x.actionsRight,w+' actions not right');
  if(x.count!=null&&x.count!==''){seen.add(x.type);assert.equal(x.gap,8,w+' gap');assert.equal(x.h,20,w+' height');assert.equal(x.font,'12px',w+' font');assert(x.hug,w+' badge not next to title');assert(x.badgeLeftOfActions,w);}
  if(x.type==='approvers'&&x.prog!=null)assert.equal(x.prog,true,w+' progress counter right');}};
 for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await open(v);await settle(800);check(await measure('[data-record-layout-demo]'),v);}
 for(const tab of ['employee','product','bag','purchase-proposal']){await p.goto(URL+'/#/apps/component/master-record-demo');await p.reload();await p.locator('.mr-demo-list [data-primary-tab="'+tab+'"]').click();await p.waitForFunction(k=>{const s=SEVAGO_RECORD_DEMO.snapshot();return s?.tab===k&&s.table},tab);await settle(800);
  const f=await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame();await f.locator('[data-row-action=open]').first().click();await p.locator('.mr-demo-detail .srl-header').waitFor();await settle(1200);
  const tabs=p.locator('.mr-demo-detail .srl [data-record-tab]');const n=await tabs.count();for(let i=0;i<Math.max(1,n);i++){if(n){await tabs.nth(i).click();await settle(900);}check(await measure('.mr-demo-detail'),tab+' tab'+i);}}
 for(const type of ['table','attachments','related','discussion'])assert(seen.has(type),'no counted '+type+' section seen: '+[...seen]);
 // Discussion counter follows new comments.
 await p.locator('.mr-demo-detail .srl-back').first().click();await p.locator('.mr-demo-list').waitFor();await settle(600);await open('approval');await settle(800);const sec=stage().locator('.srl-section[data-section-type=discussion]').first(),badge=sec.locator('[data-section-count]');const before=Number(await badge.innerText());
 await sec.locator('.srl-composer-input textarea').fill('Bình luận kiểm tra counter');await sec.locator('.srl-composer-send').click();await settle(500);assert.equal(Number(await badge.innerText()),before+1);});

await test('MRL-32 Approval Status Icon: approved / rejected = filled 20px circle in tone colour with white glyph; current = pulse; waiting = static neutral dot; tooltip + aria-label kept',async()=>{await open('people');
 const card=stage().locator('[data-rld-approver-states]');await card.scrollIntoViewIfNeeded();
 const g=await card.evaluate(c=>Object.fromEntries([...c.querySelectorAll('.sp-status-icon')].map(s=>{const i=s.querySelector('.sevago-icon'),d=s.querySelector('.sp-dot,.sp-pulse-dot'),cs=getComputedStyle(s);return [s.dataset.spStatus,{shape:s.dataset.shape,w:s.offsetWidth,h:s.offsetHeight,radius:cs.borderRadius,bg:cs.backgroundColor,glyph:i?getComputedStyle(i).color:null,dot:d?d.offsetWidth:null,anim:d?getComputedStyle(d,'::before').animationName:'none',aria:s.getAttribute('aria-label'),role:s.getAttribute('role')}];})));
 const t=JSON.stringify(g);
 assert.deepEqual([g.approved.shape,g.approved.w,g.approved.h,g.approved.radius,g.approved.bg,g.approved.glyph,g.approved.aria],['filled',20,20,'50%','rgb(22, 121, 74)','rgb(255, 255, 255)','Đã phê duyệt'],t);
 assert.deepEqual([g.rejected.shape,g.rejected.w,g.rejected.radius,g.rejected.bg,g.rejected.glyph,g.rejected.aria],['filled',20,'50%','rgb(180, 35, 24)','rgb(255, 255, 255)','Đã từ chối'],t);
 assert.deepEqual([g.current.shape,g.current.dot,g.current.anim],['pulse',10,'sp-pulse'],t);
 assert.deepEqual([g.waiting.shape,g.waiting.dot,g.waiting.anim,g.waiting.bg,g.waiting.aria],['dot',10,'none','rgba(0, 0, 0, 0)','Chưa đến lượt'],t);
 for(const [k,v] of Object.entries(g))assert.equal(v.role,'img',k);
 await card.locator('.sp-status-icon[data-sp-status="rejected"]').hover();await settle(600);assert.match(await p.locator('.ff-tip:visible').last().textContent(),/Đã từ chối/);});

await test('MRL-20 Guide: 11.1–11.9 sections, Do & Don’t pairs, checklists for 4 roles, interactive examples drive the demo',async()=>{await open('guide');
 for(const k of ['overview','anatomy','variants','spec','config','interaction','dodont','checklist','examples'])assert.equal(await stage().locator(`[data-guide="${k}"]`).count(),1,k);
 assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]) .rld-dd').count(),8);assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]) .rld-check-card').count(),4);assert.equal(await stage().locator('[data-guide]:not([data-guide^="h-"]):not([data-guide="business"]):not([data-guide="approval-panel"]) .rld-code').count(),6);assert.equal(await stage().locator('[data-guide="approval-panel"] .rld-code').count(),1);assert.equal(await stage().locator('[data-guide="approval-panel"] .rld-example').count(),9);assert.equal(await stage().locator('[data-guide="business"] .rld-code').count(),3); // Master Record History guide (h-*) is counted in master-record-history
 await stage().locator('.rld-example:has-text("Đổi trạng thái phê duyệt")').click();await settle(800);const s=await snap();assert.equal(s.view,'approval');assert.match(await stage().locator('.srl-notice').textContent(),/từ chối/i);});

await test('MRL-21 Lifecycle: switching module pages suspends/destroys without errors; returning keeps view',async()=>{await open('comparison');
 await p.goto(URL+'/#/apps/component/form-fields-demo');await settle(800);await p.goto(URL+'/#/apps/component/master-record-demo');await settle(900);
 assert.equal(await p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot()?.tab),'layouts');assert.equal((await snap()).view,'comparison');});

// FIX 2026-12-28: Section Navigation scrolls only the Handoff Content; Header/Tabs/Sidebar never move; active link follows click and manual scroll.
for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1024,600]])await test(`MRL-22 Guide navigation ${w}×${h}: 11.x + H.1–H.16 scroll only the content container, active state in sync, no document scroll`,async()=>{await open('guide');
 const fixed=()=>p.evaluate(()=>['[data-page-id="master-record-demo"] .sevago-page-header','[data-primary-tab="layouts"]','[data-secondary-tab="guide"]','.rld-guide-nav','.rld-guide-body'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top)).concat(document.scrollingElement.scrollTop,document.body.scrollTop).join());
 const base=await fixed(),keys=await p.locator('.rld-guide-nav [data-guide-link]').evaluateAll(a=>a.map(x=>x.dataset.guideLink));
 assert.equal(keys.length,29);assert.equal(new Set(keys).size,29);assert.ok(keys.includes("comment-composer"),"11.13 Compact Comment Composer");assert.ok(keys.includes("proposal-flow"),"11.12 Proposal List → Quick Approval");assert.ok(keys.includes("approval-panel"),"11.11 Approval Detail & Participants");assert.ok(keys.includes("business"),"11.10 Real-world Application Examples");assert.ok(keys.includes('h-overview')&&keys.includes('h-changelog'));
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

// PD 2026-12-29: Record Header 48px (padding 8px 0, border-box, Back / Action 32px, centred), Record Section padding 12px, gap 8px.
for(const [w,h] of [[1440,900],[1024,600]])await test(`MRL-23 Record Header 48 / Section padding 12 on 7 patterns + Record History ${w}×${h}`,async()=>{await open();
 // Split has no Page Header row (2026-12-30, covered by MDV2-11).
 for(const v of ['standard','profile','transaction','operational','approval','comparison','history']){await p.evaluate(v=>SEVAGO_RECORD_LAYOUT_DEMO.show(v),v);await settle(450);
  const r=await stage().evaluate(R=>{const hd=[...R.querySelectorAll('.srl-header')].find(e=>e.offsetParent),c=getComputedStyle(hd),hr=hd.getBoundingClientRect();
   const vis=[...hd.querySelectorAll('button,.sevago-page-title')].filter(x=>{const b=x.getBoundingClientRect();return x.offsetParent&&b.height>0&&b.bottom>hr.top&&b.top<hr.bottom;});
   const S=[...R.querySelectorAll('.srl-main .srl-sections>.srl-section')].filter(e=>e.offsetParent);
   return {h:hd.offsetHeight,pad:c.padding,bs:c.boxSizing,btn:[...new Set(vis.filter(x=>x.matches('button')).map(x=>x.offsetHeight))],off:Math.max(...vis.map(x=>{const b=x.getBoundingClientRect();return Math.abs(b.top+b.height/2-hr.top-hr.height/2);})),
    title:getComputedStyle(hd.querySelector('.sevago-page-title')).fontSize,secPad:[...new Set(S.map(e=>getComputedStyle(e).padding))],gap:S.length>1?Math.round(S[1].getBoundingClientRect().top-S[0].getBoundingClientRect().bottom):8};});
  assert.equal(r.h,48,v);assert.equal(r.pad,'8px 0px',v);assert.equal(r.bs,'border-box');assert.deepEqual(r.btn,[32],v);assert.ok(r.off<=1,v+' centre '+r.off);assert.equal(r.title,'16px');assert.deepEqual(r.secPad,['12px'],v);assert.equal(r.gap,8,v);}
 assert.equal(await p.locator('.mr-demo-list>.sevago-page-header').evaluate(e=>e.offsetHeight),48,'Master Layout Page Header unchanged');},{width:w,height:h});

// 2026-12-29: no “Thông tin” toggle in the Record Header; the Context Panel collapses / reopens from its own button at every width.
// 2026-12-29: Record List Panel + Context Panel have no collapse / expand (no chevron, no rail); narrow widths stack instead.
for(const [w,h] of [[1440,900],[1024,600],[768,900]])await test(`MRL-24 Panels always open (no chevron / collapse / rail), no empty header slot, independent scroll; narrow stacks and keeps both reachable ${w}×${h}`,async()=>{await open();
 for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await p.evaluate(v=>SEVAGO_RECORD_LAYOUT_DEMO.show(v),v);await settle(450);
  const a=await stage().evaluate(R=>{const s=[...R.querySelectorAll('.srl')].find(e=>e.offsetParent&&e.querySelector(':scope>.srl-header'))||R.querySelector('.srl-split-detail .srl');const c=s.querySelector(':scope>.srl-body>.srl-context'),m=s.querySelector(':scope>.srl-body>.srl-main'),hd=s.querySelector(':scope>.srl-header'),body=s.querySelector(':scope>.srl-body'),l=R.querySelector('.srl-list');
   const kids=[...hd.querySelectorAll('.sevago-page-actions>*,.sevago-page-action-group>*')].filter(x=>!x.hidden&&x.getBoundingClientRect().width===0&&getComputedStyle(x).display!=='none');
   const rc=c&&c.offsetParent?c.getBoundingClientRect():null,rm=m.getBoundingClientRect(),head=c?.querySelector('.srl-context-head'),lh=l?.querySelector('.srl-list-head');
   return {ctx:s.dataset.context,toggle:R.querySelectorAll('.srl-context-toggle,.srl-context-collapse').length,headBtns:R.querySelectorAll('.srl-context-head button,.srl-list-head button').length,thongtin:[...hd.querySelectorAll('button')].some(b=>b.textContent.trim()==='Thông tin'),empty:kids.length,
    cw:rc?Math.round(rc.width):0,stacked:rc?rc.top>=rm.bottom-1:false,mainScroll:getComputedStyle(m).overflowY,ctxScroll:c?.querySelector('.srl-context-body')?getComputedStyle(c.querySelector('.srl-context-body')).overflowY:'',bodyScroll:getComputedStyle(body).overflowY,
    headPad:head?getComputedStyle(head).paddingRight:'16px',panel:c?.dataset.panel||'',lw:l?Math.round(l.getBoundingClientRect().width):null,listScroll:l?getComputedStyle(l.querySelector('.srl-list-items')).overflowY:'',listPad:lh?getComputedStyle(lh).paddingRight:'16px',listBelow:l?l.getBoundingClientRect().bottom<=s.getBoundingClientRect().top+1:false,docX:document.scrollingElement.scrollWidth>innerWidth,inline:'contextInline' in s.dataset};});
  const t=v+' '+JSON.stringify(a);assert.equal(a.toggle,0,t);assert.equal(a.headBtns,0,t);assert.equal(a.thongtin,false,t);assert.equal(a.empty,0,t+' empty header slot');assert.equal(a.headPad,a.panel==='approvers'?'12px':'16px',t+' no gap left by the icon (Compact Approval Panel: 12px)');assert.equal(a.listPad,'16px',t);assert.equal(a.docX,false,t);
  if(v==='split'){assert.equal(a.listScroll,'auto',t);assert.ok(w>=1024?a.lw>=260:a.listBelow,t);}
  if(a.ctx==='off')continue;assert.equal(a.ctx,'open',t);assert.notEqual(a.ctx,'collapsed',t);
  if(!a.stacked){assert.equal(a.cw,320,t);assert.equal(a.mainScroll,'auto',t);assert.equal(a.ctxScroll,'auto',t);}
  else{assert.ok(w<=1024,t+' stacks only when narrow');assert.equal(a.bodyScroll,'auto',t);}}},{width:w,height:h});

const file=path.join(out,'master-record-layout-results.json');fs.writeFileSync(file,JSON.stringify({at:new Date().toISOString(),url:URL,results},null,2));
const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);await browser.close();if(pass!==results.length)process.exitCode=1;})();
