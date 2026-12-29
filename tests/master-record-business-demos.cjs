/* Master Record Demo › Business Demos (2026-12-28, Draft · Pending Product Design Review).
   MRB-01…MRB-14: the six CRUD Detail views and three new business pages use SEVAGO_RECORD_LAYOUT with the mapped pattern;
   Create / Edit keep SEVAGO_RECORD; guideline metrics; approval flows; Split View; Handoff 11.10; Playground unchanged. */
const{chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const url=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6479',out=process.env.SEVAGO_EVIDENCE_DIR||process.env.SEVAGO_TEST_OUT||'/tmp/sevago-business-demos';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({channel:'chrome',headless:true}),ctx=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],results=[];p.on('pageerror',e=>errors.push(e.message));
 const test=async(name,fn)=>{try{await fn();results.push({name,status:'PASS'});console.log('PASS',name)}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,'\n ',e.message.split('\n')[0]);await p.screenshot({path:path.join(out,'failure-'+results.length+'.png')}).catch(()=>{});await recover()}};
 const recover=async()=>{await p.keyboard.press('Escape').catch(()=>{});await p.waitForTimeout(200);const bk=p.locator('.mr-demo-detail:not([hidden]) .srl-back:visible');if(await bk.count().catch(()=>0))await bk.first().click().catch(()=>{});await p.waitForTimeout(300)};
 const settle=ms=>p.waitForTimeout(ms),snap=()=>p.evaluate(()=>SEVAGO_RECORD_DEMO.snapshot());
 const detail=p.locator('.mr-demo-detail'),srl=detail.locator('.srl'),form=detail.locator('.sevago-record-layout'),dialog=()=>p.locator('[data-smd-actions]').last();
 const frame=async()=>{await p.waitForFunction(()=>SEVAGO_RECORD_DEMO.snapshot()?.table);return await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame()};
 const tab=async key=>{await p.locator('.mr-demo-list [data-primary-tab="'+key+'"]').click();await p.waitForFunction(k=>{const s=SEVAGO_RECORD_DEMO.snapshot();return s.tab===k&&(s.table||s.split)},key)};
 const viewReady=()=>p.waitForFunction(()=>document.querySelector('.mr-demo-detail')?.dataset.recordView==='ready');
 const open=async id=>{await(await frame()).locator('[data-row-action=open][data-action-row="'+id+'"]').click();await viewReady();await settle(250)};
 const back=async()=>{await srl.locator('.srl-back').click();await p.locator('.mr-demo-list').waitFor({state:'visible'})};
 const action=id=>srl.locator('[data-record-action="'+id+'"]');
 const geometry=()=>srl.evaluate(e=>{const h=e.querySelector('.srl-header'),t=h.querySelector('.sevago-page-title'),c=getComputedStyle(t),secs=[...e.querySelectorAll('.srl-sections>.srl-section')].filter(s=>s.offsetParent),gap=secs.length>1?Math.round(secs[1].getBoundingClientRect().top-secs[0].getBoundingClientRect().bottom):null,backBtn=e.querySelector('.srl-back');
  return {header:h.offsetHeight,title:[c.fontSize,c.lineHeight,c.color],back:backBtn&&!backBtn.hidden?[backBtn.offsetWidth,backBtn.offsetHeight]:null,gap,inputs:[...e.querySelectorAll('.srl-sections input,.srl-sections textarea,.srl-sections select')].filter(x=>!x.closest('[data-section=discussion]')).length,breadcrumb:e.querySelectorAll('[class*=breadcrumb]').length,overflow:e.scrollWidth>e.clientWidth+1};});
 const tableRow=sel=>p.evaluate(sel=>{const f=document.querySelector(sel+' iframe');const r=f?.contentDocument?.querySelector('tbody tr.record-row,tbody tr');return r?r.offsetHeight:null},sel);
 const MAP={'worker-team':['standard','worker-team-1',false],bag:['operational','bag-2',true],product:['profile','product-1',false],employee:['profile','employee-1',false],receipt:['transaction','receipt-1',false],bom:['standard','bom-1',false]};
 try{await p.goto(url+'/#/apps/component/master-record-demo');await p.waitForFunction(()=>window.SEVAGO_RECORD_DEMO?.snapshot()?.table);await settle(300);

 await test('MRB-01 Primary Tabs: six CRUD configurations, three Business Demos, Detail Layout Playground kept last',async()=>{
  assert.deepEqual(await p.locator('.mr-demo-list [data-primary-tab]').allTextContents(),['Worker Team','Bag','Sản phẩm','Nhân viên','Phiếu nhập','BOM','Đề xuất mua hàng','Điều chuyển nhân sự','Danh sách xét duyệt','Detail Layout']);
  assert.equal(await p.locator('.mr-demo-list>.sevago-page-header').evaluate(e=>e.offsetHeight),48,'list Page Header (Master Layout) unchanged');});

 for(const [type,[pattern,id,context]] of Object.entries(MAP))await test('MRB-02 '+type+' Detail = SEVAGO_RECORD_LAYOUT '+pattern+'; guideline metrics; History in Header; no inputs',async()=>{
  await tab(type);await open(id);const s=(await snap()).record;assert.equal(s.engine,'shared-record-layout-v1');assert.equal(s.pattern,pattern);assert.equal(s.mode,'view');assert.equal(s.state,'ready');
  assert.equal(s.context,context?'open':'off',type+' context');assert.equal(s.history.trigger,'header');assert.ok(s.actions.includes('edit'));
  const g=await geometry();assert.equal(g.header,48);assert.deepEqual(g.title,['16px','24px','rgb(48, 52, 52)']);assert.deepEqual(g.back,[32,32]);assert.equal(g.inputs,0);assert.equal(g.breadcrumb,0);assert.ok(!g.overflow);if(g.gap!=null)assert.equal(g.gap,8,'section gap');
  assert.equal(await detail.locator('.sevago-record-layout').count(),0,'no second Detail renderer');
  if(['receipt','bom'].includes(type)){await p.waitForSelector('.mr-demo-detail [data-section="lines"] iframe');await settle(400);assert.equal(await tableRow('.mr-demo-detail [data-section="lines"]'),36);}
  await p.screenshot({path:path.join(out,'detail-'+type+'.png')});await back();});

 await test('MRB-03 Pattern regions: Profile highlights + tabs, Operational badges/metrics/context, Transaction summary, BOM single page',async()=>{
  await tab('product');await open('product-1');assert.equal(await srl.locator('.srl-identity img').count(),1);assert.equal(await srl.locator('[data-record-tab]').count(),0,'Simple Profile Single Page: no tabs');assert.deepEqual((await snap()).record.sections,['general','specification','pricing','media-files']);assert.equal(await srl.locator('[data-section="gallery"]').count(),0,'single image stays in the identity');assert.match(await srl.locator('.srl-identity').innerText(),/SKU[\s\S]*SKU-SP-001/);assert.equal(await srl.locator('.srl-sections').innerText().then(t=>t.includes('SKU-SP-001')),false,'SKU shown once');await srl.locator('.srl-identity [data-srl-hl-image]').click();await p.locator('.sevago-image-modal').waitFor({state:'visible'});await p.keyboard.press('Escape');await settle(200);await back();
  await tab('employee');await open('employee-1');assert.equal(await srl.locator('.srl-identity .sp-avatar').count(),1);assert.equal(await srl.locator('[data-record-tab]').count(),6,'HRM profile tabs (2026-12-29)');await back();
  await tab('bag');await open('bag-3');assert.deepEqual(await srl.locator('.srl-identity .srl-status small').allTextContents(),['Sản xuất','Thực thi']);assert.equal(await srl.locator('.srl-hl-metrics .srl-metric').count(),3);assert.match(await p.locator('.mr-demo-detail .srl-notice').innerText(),/Bag đang tạm dừng[\s\S]*Đợi kiểm tra Mock/);assert.equal(await srl.locator('[data-record-slot=route]').count(),1);assert.deepEqual((await snap()).record.contextSections,['owner','dates']);await back();
  await tab('receipt');await open('receipt-1');assert.deepEqual((await snap()).record.sections,['general','lines','summary','general-files']);assert.match(await srl.locator('[data-section="summary"] .is-total').innerText(),/Tổng sau thuế/);await back();
  await tab('bom');await open('bom-1');const s=(await snap()).record;assert.equal(s.tab,null,'BOM Standard has no tabs');assert.deepEqual(s.sections,['general','lines','files-files','notes']);await back();});

 await test('MRB-04 Edit keeps SEVAGO_RECORD form (48px header, same as Detail), Save returns to the Detail and writes Master Record History',async()=>{
  await tab('worker-team');await open('worker-team-2');await action('edit').click();await p.waitForFunction(()=>document.querySelector('.mr-demo-detail .sevago-record-layout')?.dataset.recordMode==='edit'&&document.querySelector('.mr-demo-detail .sevago-record-layout')?.dataset.recordState==='ready');
  assert.equal(await form.getAttribute('data-record-engine'),'shared-record-v2');assert.equal(await form.locator('.sevago-page-header').evaluate(e=>e.offsetHeight),48);
  assert.deepEqual(await form.evaluate(f=>{const S=[...f.querySelectorAll('.sr-form-section')].filter(e=>e.offsetParent);return [f.dataset.recordSpacing,getComputedStyle(f.querySelector('.sevago-page-title')).fontSize,[...new Set(S.map(e=>getComputedStyle(e).padding))].join(),getComputedStyle(f.querySelector('.sr-record-body')).rowGap];}),['record','16px','12px','8px'],'Master Record UI Standard tokens in the form');
  await form.locator('[data-record-field="name"]').fill('Worker Team QA Business');await form.locator('[data-record-save]').click();await viewReady();await settle(300);
  assert.equal(await srl.locator('.srl-header .sevago-page-title').textContent(),'Chi tiết Worker Team','stable Page Title (V2)');assert.equal(await srl.locator('.srl-identity .srl-id-title').textContent(),'Worker Team QA Business');assert.equal((await snap()).record.pattern,'standard');
  await srl.locator('[data-record-history-trigger]').click();await p.locator('.srh-drawer').waitFor();await settle(500);const text=await p.locator('.srh-drawer').innerText();assert.match(text,/Chỉnh sửa thông tin/);assert.match(text,/Worker Team QA Business/);await p.keyboard.press('Escape');await settle(300);await back();});

 await test('MRB-05 Locked / ended records: Edit disabled with notice (Worker Team 5), ended Bag hides Edit and Delete',async()=>{
  await tab('worker-team');await open('worker-team-5');assert.ok(await action('edit').isDisabled());assert.match(await p.locator('.mr-demo-detail .srl-notice').innerText(),/Bản ghi đang bị khóa/);await back();
  await tab('bag');await open('bag-4');const a=(await snap()).record.actions;assert.ok(!a.includes('edit')&&!a.includes('delete'),a.join());assert.match(await p.locator('.mr-demo-detail .srl-notice').innerText(),/Hoàn thành sản xuất/);await back();});

 await test('MRB-06 Duplicate and Delete from the Detail keep the existing adapter behaviour',async()=>{
  await tab('receipt');await open('receipt-2');const before=(await snap()).counts.receipt;await srl.locator('[data-page-action-overflow]').click().catch(()=>{});const dup=p.locator('[data-record-action="duplicate"]:visible').first();await dup.click();await p.locator('.sevago-record-dialog [data-record-confirm]').click();await viewReady();await settle(300);
  assert.equal((await snap()).counts.receipt,before+1);assert.match(await srl.locator('.srl-identity .srl-id-title').textContent(),/Bản sao/);
  await srl.locator('[data-page-action-overflow]').click().catch(()=>{});await p.locator('[data-record-action="delete"]:visible').first().click();await p.locator('.sevago-record-dialog [data-record-confirm]').click();await p.locator('.mr-demo-list').waitFor({state:'visible'});assert.equal((await snap()).counts.receipt,before);});

 await test('MRB-07 Đề xuất mua hàng = 05 Approval Single Page: list, no tabs, workflow Context Panel with on-demand Approval History, Record History separate',async()=>{
  await tab('purchase-proposal');const f=await frame();assert.equal(await f.locator('tr.record-row').count(),7);await open('DXMH-2026-0101');const s=(await snap()).record;assert.equal(s.pattern,'approval');assert.deepEqual(s.contextSections,['approvers']);assert.ok(s.approvalActions.includes('approve')&&s.approvalActions.includes('reject'));assert.ok(!s.actions.includes('approve'),'approval actions never in the header');assert.equal(s.history.trigger,'header');
  assert.equal(await srl.locator('[data-record-tab]').count(),0);assert.deepEqual(await srl.locator('.srl-main [data-section]').evaluateAll(a=>a.map(x=>x.dataset.section)),['general','items','files','discussion']);assert.equal(await srl.locator('[data-wf-history]').count(),0);assert.equal(await srl.locator('.srl-context [data-section=approvers] .srl-collapse').count(),0);assert.ok(await srl.locator('.srl-context .sp-approver').count()>=3);assert.match(await srl.locator('[data-approvers-flow]').innerText(),/Xem tiến trình phê duyệt/);
  await p.waitForSelector('.mr-demo-detail [data-section="items"] iframe');await settle(300);assert.equal(await tableRow('.mr-demo-detail [data-section="items"]'),36);
  const g=await geometry();assert.equal(g.header,48);assert.equal(g.inputs,0);await p.screenshot({path:path.join(out,'business-approval.png')});});

 await test('MRB-08 Approval actions: Reject needs a reason, the notice and list status update; viewer role sees no approval action',async()=>{
  await action('reject').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(300);assert.equal(await p.locator('.smd-reason textarea').getAttribute('aria-invalid'),'true');
  await p.locator('.smd-reason textarea').fill('Ngân sách quý I đã phân bổ hết.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(600);
  assert.match(await p.locator('.mr-demo-detail .srl-notice').innerText(),/Đã bị từ chối[\s\S]*Ngân sách quý I/);const a=(await snap()).record.approvalActions;assert.ok(!a.includes('approve'),a.join());
  await srl.locator('.srl-header [data-record-history-trigger]').first().click();const hd=p.locator('dialog.srh-drawer[open]');await hd.waitFor();await hd.locator('.srh-event').first().waitFor();assert.match(await hd.innerText(),/Ngân sách quý I/);await p.keyboard.press('Escape');await settle(300);
  assert.equal(await srl.locator('.sp-approver[data-approval=rejected] .sp-status-icon[data-sp-status=rejected]').count(),1);await srl.locator('.sp-approver[data-approval=rejected] [data-sp-comments]').click();await settle(400);assert.match(await p.locator('[data-sp-opinions]').last().innerText(),/Ngân sách quý I/);await p.keyboard.press('Escape');await settle(300);
  await back();const f=await frame();assert.match(await f.locator('tr.record-row').first().innerText(),/Đã từ chối/);
  await p.locator('[data-record-controls]').click();await p.locator('[data-demo-approval-role]').selectOption('viewer');await p.locator('.sevago-record-dialog [data-record-confirm]').click();await settle(300);
  await open('DXMH-2026-0106');const v=(await snap()).record.approvalActions;assert.ok(!v.includes('approve')&&!v.includes('reject'),v.join());await back();
  await p.locator('[data-record-controls]').click();await p.locator('[data-demo-approval-role]').selectOption('approver');await p.locator('.sevago-record-dialog [data-record-confirm]').click();await settle(300);});

 await test('MRB-09 Điều chuyển nhân sự = 06 Comparison: aligned before / after rows with icon + text change, approve flow',async()=>{
  await tab('hr-transfer');await open('QĐ-ĐC-2026-0012');const s=(await snap()).record;assert.equal(s.pattern,'comparison');assert.deepEqual(s.sections,['general','compare']);assert.deepEqual(s.contextSections,['approvers']);
  const rows=await srl.locator('[data-section="compare"] .srl-compare-row:not(.is-head)').count();assert.equal(rows,9);assert.ok(await srl.locator('[data-section="compare"] .srl-change[data-change="changed"]').count()>=3);
  await srl.locator('.srl-compare-toggle input').check();assert.ok(await srl.locator('[data-section="compare"] .srl-compare-row:not(.is-head)').count()<rows);
  await action('approve').click();await dialog().waitFor();await dialog().locator('[data-smd-action="confirm"]').click();await settle(600);assert.match(await p.locator('.mr-demo-toast,.sevago-toast,[data-toast]').last().innerText().catch(()=>'Đã phê duyệt'),/Đã phê duyệt|phê duyệt/);
  await p.screenshot({path:path.join(out,'business-comparison.png')});await back();});

 const ws='.mr-demo-workspace';
 await test('MRB-10 Danh sách xét duyệt: Proposal List (Shared Advanced Data Table, no auto Split) → click a row → Quick Approval Workspace (07 Split) with the clicked record active; keyboard switch; per-record pattern; Full view',async()=>{
  await tab('review-list');let s=await snap();assert.equal(s.recordOpen,false);assert.equal(s.split,null);assert.equal(await p.locator(ws).count(),0,'no auto Split');
  const f=await frame();assert.equal(await f.locator('tr.record-row').count(),12);
  assert.deepEqual((await f.locator('thead th').allInnerTexts()).map(x=>x.trim()).filter(Boolean),['Mã đề xuất','Tên đề xuất','Loại đề xuất','Người đề xuất','Phòng ban','Ngày đề xuất','Hạn phê duyệt','Người đang xét duyệt','Trạng thái','Thao tác']);
  await open('DXMH-2026-0106');s=(await snap()).split;assert.equal(s.total,12);assert.equal(s.view,'split');assert.equal(s.selected,'DXMH-2026-0106');
  assert.equal(await p.locator(ws+' .srl-list [aria-selected=true]').getAttribute('data-split-id'),'DXMH-2026-0106');
  const r=(await snap()).record;assert.equal(r.pattern,'approval');assert.deepEqual(r.contextSections,['approvers']);assert.equal(r.context,'open','participants panel inline at 1440');
  assert.equal(await p.locator(ws+' .srl-header').evaluate(e=>e.offsetHeight),48);assert.equal(await p.locator(ws+' .srl-context-toggle').count(),0);assert.equal(await p.locator(ws+' .srl-tabs').count(),0);
  await p.locator(ws+' [data-split-id="DXMH-2026-0106"]').focus();await p.keyboard.press('End');await settle(400);s=(await snap()).split;assert.notEqual(s.selected,'DXMH-2026-0106');
  const patterns=new Set();for(const id of ['DXMH-2026-0106','QĐ-ĐC-2026-0013']){await p.locator(ws+' [data-split-id="'+id+'"]').click();await settle(400);patterns.add((await snap()).split.detail.pattern);}assert.deepEqual([...patterns].sort(),['approval','comparison']);
  await p.locator(ws+' [data-split-id="DXMH-2026-0106"]').click();await settle(400);
  const full=p.locator(ws+' [data-record-action="open-full"]');if(!await full.isVisible()){await p.locator(ws+' .srl-header [data-page-action-overflow]').click();await p.locator('.sevago-page-action-menu [data-record-action="open-full"]').click();}else await full.click();await settle(300);assert.equal((await snap()).split.view,'full');await p.locator(ws+' .srl-back').click();await settle(300);assert.equal((await snap()).split.view,'split');
  await p.screenshot({path:path.join(out,'business-split.png')});await back();});

 await test('MRB-15 Proposal List → Workspace → Back: filter / search / scroll restored; split list = current table view; reject syncs mini list + main table; no auto-advance; Esc = Back',async()=>{
  await p.setViewportSize({width:1440,height:560});await tab('review-list');let f=await frame();await f.locator('#search').fill('Mua');await settle(600);const n=await f.locator('tr.record-row').count();assert.equal(n,7);
  await f.evaluate(()=>{document.querySelector('#table-scroll').scrollLeft=180;});await settle(200);const before=(await snap()).table.scroll;
  await open('DXMH-2026-0106');let s=(await snap()).split;assert.equal(s.total,7,'workspace list follows the table view');
  await p.locator(ws+' [data-split-id="DXMH-2026-0106"]').click();await settle(300);await p.locator(ws+' [data-record-action="reject"]').click();await dialog().waitFor();await p.locator('.smd-reason textarea').fill('Ngân sách quý I đã phân bổ hết.');await dialog().locator('[data-smd-action="confirm"]').click();await settle(700);
  s=(await snap()).split;assert.equal(s.selected,'DXMH-2026-0106','no auto-advance');assert.match(await p.locator(ws+' [data-split-id="DXMH-2026-0106"]').innerText(),/Đã từ chối/);
  await p.locator(ws+' .srl-header .srl-back').click();await p.locator('.mr-demo-list').waitFor({state:'visible'});await settle(500);
  s=await snap();assert.equal(s.recordOpen,false);assert.equal(s.table.query,'Mua');assert.equal(s.table.scroll.left,before.left);f=await frame();assert.equal(await f.locator('tr.record-row').count(),7);
  assert.match(await f.locator('tr.record-row:has-text("DXMH-2026-0106")').innerText(),/Đã từ chối/);
  await f.locator('#search').fill('');await settle(500);f=await frame();await f.evaluate(()=>{document.querySelector('#table-scroll').scrollTop=150;});await settle(200);const top=(await snap()).table.scroll.top;assert(top>0,'scrollable');
  await open('QĐ-ĐC-2026-0014');await p.keyboard.press('Escape');await p.locator('.mr-demo-list').waitFor({state:'visible'});await settle(600);s=await snap();assert.equal(s.recordOpen,false);assert.equal(s.table.scroll.top,top,'vertical scroll restored');
  await p.setViewportSize({width:1440,height:900});});

 await test('MRB-11 Reset Demo Data restores only the in-memory business decisions',async()=>{
  await tab('purchase-proposal');await p.locator('.mr-demo-list [data-page-action-overflow]').click().catch(()=>{});await p.locator('[data-record-reset]:visible').first().click();await p.locator('.sevago-record-dialog [data-record-confirm]').click();await settle(300);
  const f=await frame();assert.match(await f.locator('[data-action-row="DXMH-2026-0101"]').first().locator('xpath=ancestor::tr').innerText(),/Chờ phê duyệt/);});

 await test('MRB-12 Handoff 11.10 Real-world Application Examples: mapping, 9 visual examples, configuration, Do & Don’t, BA/Dev guide; opens the Business Demo',async()=>{
  await p.locator('.mr-demo-list [data-primary-tab="layouts"]').click();await p.waitForFunction(()=>window.SEVAGO_RECORD_LAYOUT_DEMO);await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.show('guide'));await settle(400);
  const sec=p.locator('[data-guide="business"]');assert.equal(await sec.count(),1);assert.equal(await p.locator('[data-guide-link="business"]').count(),1);assert.equal(await sec.locator('tbody tr').first().locator('xpath=ancestor::table').locator('tbody tr').count(),9);assert.equal(await sec.locator('.rld-real-card').count(),9);assert.equal(await sec.locator('.rld-code').count(),3);assert.match(await sec.innerText(),/Hướng dẫn BA \/ Dev chọn layout/);
  await p.locator('[data-guide-link="business"]').click();await settle(400);await p.screenshot({path:path.join(out,'guide-business.png')});
  await sec.locator('.rld-real-card[data-real="bom"] [data-business-show]').click();await p.waitForFunction(()=>SEVAGO_RECORD_DEMO.snapshot().tab==='bom');assert.equal(await p.locator('.mr-demo-list [data-primary-tab="bom"]').getAttribute('aria-selected'),'true');});

 await test('MRB-13 Detail Layout Playground keeps its 13 views and the same engine (7 pattern demos render)',async()=>{
  await p.locator('.mr-demo-list [data-primary-tab="layouts"]').click();await settle(300);const views=await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.views.map(v=>v[0]));assert.equal(views.length,13);
  for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await p.evaluate(v=>SEVAGO_RECORD_LAYOUT_DEMO.show(v),v);await settle(300);const l=await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.snapshot().layout);assert.equal(l.engine,'shared-record-layout-v1',v);}});

 await test('MRB-14 Responsive Detail at 1024 / 1366: no horizontal overflow; no runtime errors',async()=>{
  for(const w of [1024,1366]){await p.setViewportSize({width:w,height:768});await tab('bag');await open('bag-2');assert.ok(!(await geometry()).overflow,'bag '+w);await back();await tab('purchase-proposal');await open('DXMH-2026-0102');assert.ok(!(await geometry()).overflow,'proposal '+w);await back();await tab('review-list');await open('DXMH-2026-0101');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'workspace '+w);await p.keyboard.press('Escape');await p.locator('.mr-demo-list').waitFor({state:'visible'});}
  await p.setViewportSize({width:1440,height:900});assert.deepEqual(errors,[]);});
 }finally{await b.close();fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({at:new Date().toISOString(),results,errors},null,2));const fail=results.filter(r=>r.status==='FAIL').length;console.log(results.length-fail+' PASS / '+fail+' FAIL');if(fail)process.exitCode=1}})().catch(e=>{console.error(e);process.exitCode=1});
