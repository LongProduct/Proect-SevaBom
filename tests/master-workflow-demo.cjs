/* Component › Master Workflow Demo (2026-12-30 · Draft, Pending Product Design Review).
   MWD-01…MWD-14: menu, anatomy and sizes, linear flow with validation / save per step / back / complete, draft + exit + resume,
   editing a completed step (review marks), conditional step, waiting / blocked stages, many steps (compact stepper), create wizard,
   completed read-only detail + History Drawer, responsive, Demo Controls scenarios, Reset + per-demo data independence. */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-workflow-demo',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,ctx,errors=[];
 async function fresh(viewport){if(ctx)await ctx.close();ctx=await browser.newContext({viewport,reducedMotion:'reduce'});p=await ctx.newPage();errors=[];p.on('pageerror',e=>errors.push(e.message));}
 async function test(name,fn,viewport={width:1440,height:900}){try{await fresh(viewport);await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
  catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
 const settle=(ms=300)=>p.waitForTimeout(ms);
 const home=async({clear=true}={})=>{await p.goto(URL+'/#/apps/component/master-workflow-demo');if(clear){await p.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.startsWith('sevago-master-workflow'))localStorage.removeItem(k);});await p.reload();}await p.waitForFunction(()=>window.SEVAGO_WORKFLOW_DEMO?.snapshot()?.table);await settle(300);};
 const snap=()=>p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.snapshot()),wf=async()=>(await snap()).workflow;
 const tab=async k=>{await p.locator('.mwd-list [data-primary-tab="'+k+'"]').click();await p.waitForFunction(k=>{const s=SEVAGO_WORKFLOW_DEMO.snapshot();return s.tab===k&&s.table},k);await settle(250);};
 const frame=async()=>await(await p.locator('.mwd-table:not([hidden]) iframe').elementHandle()).contentFrame();
 const openRow=async id=>{await(await frame()).locator('[data-row-action=open][data-action-row="'+id+'"]').click();await p.waitForFunction(()=>SEVAGO_WORKFLOW_DEMO.snapshot().recordOpen);await settle(500);};
 const D='.mwd-detail',act=id=>p.locator(D+' [data-workflow-action="'+id+'"]');
 const setValues=v=>p.evaluate(v=>SEVAGO_WORKFLOW_DEMO.page().workflow().setValues(v),v);
 const radio=async(key,label)=>{await p.locator(D+' [data-ff-field="'+key+'"] label.ff-choice').filter({hasText:new RegExp('^\\s*'+label.replace(/[()\/]/g,'\\$&')+'\\s*$')}).click();};
 const num=async(key,v)=>{const i=p.locator(D+' [data-ff-field="'+key+'"] input.ff-number');await i.fill(String(v));await i.press('Tab');};
 const confirmDialog=async()=>{const d=p.locator('[data-smd-actions]').last();await d.waitFor();await d.locator('[data-smd-action="confirm"]').click();await settle(400);};
 const frameTexts=()=>Promise.all(p.frames().map(f=>f.evaluate(()=>document.body?.innerText||'').catch(()=>'')));
 const stepState=async()=>Object.fromEntries((await wf()).steps.map(s=>[s.id,s.state]));
 try{

 await test('MWD-01 Menu: Master Workflow Demo under Master Record Demo; 5 demos; Master Record Demo unchanged',async()=>{await home();
  const items=await p.locator('aside [data-sidebar-item],aside [data-page-id],aside nav a,aside nav button').allInnerTexts().catch(()=>[]);const txt=items.map(x=>x.trim()).filter(Boolean);const i=txt.indexOf('Master Record Demo');assert.ok(i>=0,JSON.stringify(txt));assert.equal(txt[i+1],'Master Workflow Demo');
  assert.deepEqual(await p.locator('.mwd-list [data-primary-tab]').allInnerTexts(),['01 Linear Workflow','02 Conditional Workflow','03 Multi-stage Operation','04 Create Wizard','05 Completed Workflow']);
  assert.equal(await p.locator('.mwd-list>.sevago-page-header').evaluate(e=>e.offsetHeight),48);
  await p.goto(URL+'/#/apps/component/master-record-demo');await p.waitForFunction(()=>window.SEVAGO_RECORD_DEMO?.snapshot()?.table);assert.equal(await p.locator('.mr-demo-list [data-primary-tab]').count(),11,'Master Record Demo tabs unchanged (+ Kho 2026-12-30)');});

 await test('MWD-02 Anatomy & sizes: Page Header 48 [Back][Title] … [History][More]; Record Identity; Stepper under identity (28 · 16 · 14 · gap 8 · padding 12 · min 48); Action Bar 32 / gap 8 / one primary; spacing 8 / 12 / 8',async()=>{await home();await openRow('TN-2026-0102');
  const a=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),d=document.querySelector('.mwd-detail'),srl=d.querySelector('.srl'),h=srl.querySelector(':scope>.srl-header'),back=h.querySelector('.srl-back'),title=h.querySelector('.sevago-page-title'),acts=[...h.querySelectorAll('.sevago-page-actions>button')];
   const secs=[...srl.querySelectorAll('.srl-sections>.srl-section')].filter(s=>s.offsetParent),idn=srl.querySelector('.srl-identity'),st=srl.querySelector('.wf-stepper'),stSec=st.closest('.srl-section'),ind=st.querySelector('.wf-step-ind'),lab=st.querySelector('.wf-step-label'),btn=st.querySelector('.wf-step-btn'),bar=srl.querySelector('.wf-action-bar'),bb=[...bar.querySelectorAll('button')];
   const main=d.closest('main'),mr=R(main),sr=R(srl);
   return {header:h.offsetHeight,back:[back.offsetWidth,back.offsetHeight],title:title.textContent,headActs:acts.map(b=>b.matches('[data-record-history-trigger]')?'history':b.matches('.sevago-page-action-overflow')?'more':b.dataset.recordAction),headerText:h.innerText,
    idTitle:idn.querySelector('.srl-id-title').textContent,idCode:idn.querySelector('.srl-id-code>span')?.textContent,idStatus:[...idn.querySelectorAll('.srl-status')].map(x=>x.innerText.replace(/\s+/g,' ').trim()),order:[secs[0]?.contains(st)],stepperAfterIdentity:R(stSec).top>R(idn).bottom,
    ind:[ind.offsetWidth,ind.offsetHeight],icon:(()=>{const i=st.querySelector('[data-state=done] .wf-step-ind svg');return i?[Math.round(R(i).width),Math.round(R(i).height)]:null;})(),label:getComputedStyle(lab).fontSize,gap:getComputedStyle(btn).columnGap,stPad:getComputedStyle(stSec).padding,stH:st.offsetHeight,stBg:getComputedStyle(stSec).backgroundColor,stepCards:st.querySelectorAll('.wf-step.srl-section,.wf-step.sr-form-section').length,
    bar:bb.map(b=>[b.dataset.workflowAction,b.offsetHeight,b.classList.contains('primary')]),barGap:getComputedStyle(bar.querySelector('.wf-action-right')).columnGap,secGap:Math.round(R(secs[1]).top-R(secs[0]).bottom),secPad:[...new Set(secs.filter(s=>!s.classList.contains('wf-action-section')).map(s=>getComputedStyle(s).padding))],
    pad:[Math.round(sr.left-mr.left),Math.round(mr.right-sr.right),Math.round(mr.bottom-sr.bottom)],overflow:document.scrollingElement.scrollWidth>innerWidth};});
  assert.equal(a.header,48);assert.deepEqual(a.back,[32,32]);assert.equal(a.title,'Chi tiết tiếp nhận nguyên liệu');assert.deepEqual(a.headActs,['history','more']);assert.ok(!/TN-2026-0102|Đang xử lý/.test(a.headerText),'no code / status in the Page Header');
  assert.equal(a.idTitle,'Tiếp nhận nguyên liệu · Kim Hoàn Việt');assert.equal(a.idCode,'TN-2026-0102');assert.match(a.idStatus.join(),/Đang xử lý/);assert.ok(a.stepperAfterIdentity);
  assert.deepEqual(a.ind,[28,28]);assert.deepEqual(a.icon,[16,16]);assert.equal(a.label,'14px');assert.equal(a.gap,'8px');assert.equal(a.stPad,'12px');assert.ok(a.stH>=48);assert.equal(a.stBg,'rgb(255, 255, 255)','no coloured Stepper background');assert.equal(a.stepCards,0);
  assert.deepEqual(a.bar,[['previous',32,false],['save-draft',32,false],['continue',32,true]]);assert.equal(a.barGap,'8px');assert.equal(a.secGap,8);assert.deepEqual(a.secPad,['12px']);assert.deepEqual(a.pad,[8,8,8]);assert.equal(a.overflow,false);
  assert.deepEqual(await stepState(),{packaging:'done',weight:'progress',process:'pending'});
  const pend=p.locator(D+' [data-wf-step="process"]');assert.equal(await pend.getAttribute('aria-disabled'),'true');assert.match(await pend.getAttribute('title'),/Hoàn thành bước “Kiểm tra trọng lượng” trước/);
  await pend.click({force:true});await settle(200);assert.equal((await wf()).viewing,'weight','cannot jump over a required step');
  await p.screenshot({path:path.join(out,'anatomy-1440.png')});});

 await test('MWD-03 Linear: validation (error state + field errors) → fill → Continue saves the step → Back reviews read-only (Completed kept) → step 3 rule → Complete (confirm) → read-only',async()=>{await home();await openRow('TN-2026-0101');
  await act('continue').click();await settle(300);let w=await wf();assert.equal(w.message.kind,'error');assert.equal((await stepState()).packaging,'error');assert.ok(await p.locator(D+' [data-ff-field="packageStatus"][data-ff-invalid="true"]').count(),'field error visible');
  await radio('packageStatus','Rách / thủng');await num('declaredGross','25.45');await num('actualGross','25.438');await act('continue').click();await settle(300);w=await wf();assert.equal(w.viewing,'packaging','note required when the package is damaged');assert.match(JSON.stringify(await p.locator(D+' .wf-message').innerText()),/ghi chú/i);
  await p.locator(D+' [data-ff-field="note"] textarea').fill('Túi rách nhỏ ở góc, niêm phong còn.');await act('continue').click();await settle(500);
  w=await wf();assert.equal(w.viewing,'weight');assert.deepEqual(await stepState(),{packaging:'done',weight:'progress',process:'pending'});
  let stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('sevago-master-workflow-demo-linear-v1')).find(r=>r.id==='TN-2026-0101').wf);assert.equal(stored.status.packaging,'done');assert.equal(stored.data.packaging.packageStatus,'torn');
  await act('previous').click();await settle(300);w=await wf();assert.equal(w.viewing,'packaging');assert.equal((await stepState()).packaging,'done','reviewing keeps Completed');assert.equal(w.processing,'weight');
  assert.equal(await p.locator(D+' .srl-sections input:not([type=hidden]),'+D+' .srl-sections textarea').count(),0,'completed step is read-only (no disabled inputs)');assert.match(await p.locator(D+' .srl-sections').innerText(),/Rách \/ thủng/);
  assert.equal(await p.locator(D+' [data-wf-step="packaging"]').evaluate(e=>e.closest('.wf-step').getAttribute('aria-current')),'step');
  await act('goto-current').click();await settle(400);assert.equal((await wf()).viewing,'weight');
  await setValues({lines:[{id:'a',material:'au18',color:'yellow',purity:'75',declared:'10.0000',actual:'9.9875',diff:'-0.0125'},{id:'b',material:'ag925',color:'white',purity:'92.5',declared:'15.0000',actual:'15.0000',diff:'0.0000'}]});await settle(800);
  await act('continue').click();await settle(600);assert.equal((await wf()).viewing,'process');
  await radio('spectro','Chưa đo');await setValues({spectro:'pending',codeCheck:'match',diffHandling:'customer'});await settle(300);await act('complete').click();await settle(300);assert.match(await p.locator(D+' .wf-message').innerText(),/quang phổ/);
  await setValues({spectro:'pass'});await settle(300);await act('complete').click();await confirmDialog();await settle(400);
  w=await wf();assert.equal(w.completed,true);assert.deepEqual(w.actions,[],'no Action Bar after completion');assert.equal(await p.locator(D+' .wf-stepper').count(),0,'no step-by-step navigation');assert.equal(await p.locator(D+' .srl-sections input,'+D+' .srl-sections textarea').count(),0);
  assert.ok(w.layout.sections.includes('wf-progress'));assert.match(await p.locator(D+' .srl-identity').innerText(),/Hoàn thành/);
  await p.locator(D+' .srl-back').click();await settle(500);assert.match(JSON.stringify((await snap()).rows.find(r=>r.id==='TN-2026-0101')),/Hoàn thành/);await p.screenshot({path:path.join(out,'linear-completed-list.png')});});

 await test('MWD-04 Draft & resume: unsaved warning on exit; Lưu nháp keeps values; exit + reopen restores the same step and values; reload restores (persistence)',async()=>{await home();await openRow('TN-2026-0102');
  await setValues({lines:[{id:'x',material:'au24',color:'yellow',purity:'99.99',declared:'5.0000',actual:'5.0000',diff:'0.0000'}]});await settle(600);assert.equal((await wf()).dirty,true);
  await p.locator(D+' .srl-back').click();await settle(300);const dlg=p.locator('[data-smd-actions]').last();assert.equal(await dlg.isVisible(),true,'unsaved warning');await dlg.locator('[data-smd-action="keep"]').click();await settle(300);assert.equal((await snap()).recordOpen,true);
  await act('save-draft').click();await settle(400);assert.equal((await wf()).dirty,false);await p.locator(D+' .srl-back').click();await settle(400);assert.equal((await snap()).recordOpen,false,'no warning after save');
  await openRow('TN-2026-0102');let w=await wf();assert.equal(w.viewing,'weight');assert.equal((await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().values())).lines.length,1,'draft values restored');
  await p.reload();await p.waitForFunction(()=>window.SEVAGO_WORKFLOW_DEMO?.snapshot()?.table);await settle(300);await openRow('TN-2026-0102');assert.equal((await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().values())).lines.length,1,'persisted across reload');
  // Values typed in the processing step survive looking at a previous step.
  await setValues({lines:[]});await settle(300);await act('previous').click();await settle(300);await act('goto-current').click();await settle(500);assert.equal((await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().values())).lines.length,0);});

 await test('MWD-05 Edit a completed step (Trưởng ca): later completed steps → “Cần kiểm tra lại” (data kept) → Xác nhận đã kiểm tra; Nhân viên cannot edit',async()=>{await home();await openRow('TN-2026-0103');
  assert.deepEqual(await stepState(),{packaging:'done',weight:'done',process:'progress'});await p.locator(D+' [data-wf-step="packaging"]').click();await settle(300);
  await act('edit-step').click();await settle(300);assert.ok(await p.locator(D+' [data-ff-field="actualGross"] input').count());await num('actualGross','25.40');await act('save-step').click();await settle(500);
  const st=await stepState();assert.equal(st.packaging,'done');assert.equal(st.weight,'review');let w=await wf();assert.equal(w.message.kind,'warning');assert.equal(w.processing,'weight','processing returns to the step to re-check');
  const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('sevago-master-workflow-demo-linear-v1')).find(r=>r.id==='TN-2026-0103').wf);assert.equal(stored.data.weight.lines.length,40,'later step data kept, never overwritten');assert.equal(stored.drafts.process.stoneWeight,'0.1250','draft of the processing step kept');
  await p.locator(D+' [data-wf-step="weight"]').click();await settle(800);assert.ok((await wf()).actions.includes('confirm-review'));await act('confirm-review').click();await settle(600);assert.equal((await stepState()).weight,'done');
  await p.locator(D+' .srl-back').click();await settle(300);await p.locator('[data-workflow-controls] [data-ff-field="role"]').click();await p.locator('[role=option]:has-text("Nhân viên"),.ff-option:has-text("Nhân viên")').first().click();await settle(200);
  await openRow('TN-2026-0103');await p.locator(D+' [data-wf-step="packaging"]').click();await settle(300);assert.ok(!(await wf()).actions.includes('edit-step'),'no edit permission');});

 await test('MWD-06 Conditional: undecided → Có điều kiện; Không đạt → Xử lý lỗi required; Đạt → Bỏ qua; editing the result updates the Stepper; completed steps unchanged when reviewed',async()=>{await home();await tab('conditional');
  await openRow('QC-2026-0201');assert.equal((await stepState()).fix,'conditional');await p.locator(D+' .srl-back').click();await settle(300);
  await openRow('QC-2026-0202');let st=await stepState();assert.deepEqual(st,{receive:'done',inspect:'done',fix:'progress',confirm:'pending'});assert.equal((await wf()).viewing,'fix');
  await act('continue').click();await settle(300);assert.equal((await stepState()).fix,'error');await setValues({fixAction:'rework',owner:'polish',due:'2027-01-05',fixNote:'Đánh bóng lại 3 sản phẩm.'});await settle(300);await act('continue').click();await settle(500);
  st=await stepState();assert.equal(st.fix,'done');assert.equal((await wf()).viewing,'confirm');assert.match(await p.locator(D+' .srl-sections').innerText(),/Đạt sau xử lý/);
  await p.locator(D+' [data-wf-step="inspect"]').click();await settle(300);assert.equal((await stepState()).inspect,'done','viewing does not change Completed');
  await act('edit-step').click();await settle(300);await radio('result','Đạt');await act('save-step').click();await settle(500);st=await stepState();assert.equal(st.fix,'skipped','pass → error handling skipped');
  await p.locator(D+' .srl-back').click();await settle(300);await openRow('QC-2026-0203');st=await stepState();assert.equal(st.fix,'skipped');assert.equal((await wf()).processing,'confirm');
  assert.match(await p.locator(D+' [data-wf-step="fix"]').getAttribute('title'),/Bỏ qua/);await p.screenshot({path:path.join(out,'conditional-pass.png')});});

 await test('MWD-07 Multi-stage: waiting for QC (no inputs, Lưu & thoát, tooltip) → Mô phỏng QC xác nhận → editable; blocked stage (lò bảo trì) → Lò sẵn sàng; stage results viewable with time + performer',async()=>{await home();await tab('multistage');
  await openRow('XL-2026-0302');let st=await stepState();assert.equal(st.process,'waiting');let w=await wf();assert.deepEqual(w.actions,['previous','save-exit']);assert.equal(await p.locator(D+' .wf-locked').count(),1);assert.equal(await p.locator(D+' .srl-sections input').count(),0);
  assert.match(await p.locator(D+' [data-wf-step="process"]').getAttribute('title'),/Phòng QC đang kiểm tra mẫu/);assert.match(await p.locator(D+' [data-wf-step="check"]').innerText(),/29\/12\/2026 15:20/);
  await p.locator(D+' .srl-header .sevago-page-action-overflow').click();await p.locator('[role=menu] [data-record-action="sim-qc"]').click();await settle(500);assert.equal((await stepState()).process,'progress');assert.ok((await wf()).actions.includes('continue'));
  await act('save-draft').click();await settle(300);await p.locator(D+' .srl-back').click();await settle(400);assert.match(JSON.stringify((await snap()).rows.find(r=>r.id==='XL-2026-0302')),/3\/4 · Xử lý/);
  await openRow('XL-2026-0303');assert.equal((await stepState()).process,'blocked');assert.match(await p.locator(D+' .wf-locked').innerText(),/Lò nung L2 đang bảo trì/);
  await p.locator(D+' .srl-header .sevago-page-action-overflow').click();await p.locator('[role=menu] [data-record-action="sim-furnace"]').click();await settle(500);assert.equal((await stepState()).process,'progress');
  await p.locator(D+' [data-wf-step="receive"]').click();await settle(300);assert.match(await p.locator(D+' .srl-sections').innerText(),/VL-1175/);});

 for(const width of [1440,1024])await test('MWD-08 Many steps ('+width+'): 10-stage workflow fits the content container (compact when needed), “Bước x/y” kept, no page overflow',async()=>{await home();await tab('multistage');await openRow('XL-2026-0304');
  const a=await p.evaluate(()=>{const st=document.querySelector('.mwd-detail .wf-stepper'),ol=st.querySelector('.wf-steps'),sec=st.closest('.srl-section');return {n:st.querySelectorAll('.wf-step').length,compact:st.dataset.compact,inside:st.getBoundingClientRect().right<=sec.getBoundingClientRect().right+0.5,overflow:document.scrollingElement.scrollWidth>innerWidth,current:st.querySelector('.wf-step-current').textContent,viewLabel:getComputedStyle(st.querySelector('[aria-current=step] .wf-step-text')).display};});
  assert.equal(a.n,10);assert.equal(a.overflow,false);assert.ok(a.inside);assert.notEqual(a.viewLabel,'none','viewed step keeps its name');if(width===1024){assert.equal(a.compact,'true');assert.match(a.current,/^Bước 3\/10 · Xử lý/);}
  await p.screenshot({path:path.join(out,'many-steps-'+width+'.png')});},{width,height:900});

 await test('MWD-09 Create Wizard: required per step, lines add/edit/delete via Embedded Table, data kept on Back, review read-only, Tạo đơn hàng creates the Mock order only at the end; draft resumes at step 2',async()=>{await home();await tab('wizard');
  const before=(await snap()).rows.length;await p.locator('[data-workflow-create]').click();await settle(500);assert.equal((await wf()).viewing,'customer');
  await act('continue').click();await settle(300);assert.ok(await p.locator(D+' [data-ff-field="customer"][data-ff-invalid="true"]').count());
  await setValues({customer:'KH-0045',contact:'Lý Ngọc Thẩm',deliveryDate:'2027-01-25'});await settle(300);await act('continue').click();await settle(600);assert.equal((await wf()).viewing,'products');
  await act('continue').click();await settle(300);assert.equal((await stepState()).products,'error');
  await p.locator(D+' [data-embedded-action="add"],'+D+' button:has-text("Thêm sản phẩm")').first().click();await settle(400);const dlg=p.locator('dialog[open],.smd-dialog,[data-embedded-form]').last();assert.ok(await dlg.count(),'row editor opens (Embedded Table)');await p.keyboard.press('Escape');await settle(300);
  await setValues({items:[{id:'i1',product:'SP-RING-18K-010240',qty:5,gold:'0.3125',price:'4500000',amount:'22500000'},{id:'i2',product:'SP-BRAC-18K-010400',qty:2,gold:'1.2000',price:'9800000',amount:'19600000'}]});await settle(800);
  await act('previous').click();await settle(300);assert.match(await p.locator(D+' .srl-sections').innerText(),/Lý Ngọc Thẩm/);await act('goto-current').click();await settle(800);assert.equal((await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().values())).items.length,2,'data kept on Back');
  await act('continue').click();await settle(800);assert.equal((await wf()).viewing,'review');assert.match(await p.locator(D+' .srl-sections').innerText(),/Tiệm vàng Ngọc Thẩm/);
  // 2026-12-30 Embedded Table Integration: the order total is the Summary Row of the product table (no separate summary card).
  assert.ok((await frameTexts()).some(t=>/Tổng cộng[\s\S]*42,100,000/.test(t)),'review: Summary Row total 42,100,000');
  assert.equal((await snap()).rows.filter(r=>/^DH-2026-/.test(r.code)).length,0,'no order before the end');
  await setValues({checked:true});await settle(300);await act('continue').click();await settle(500);assert.equal((await wf()).viewing,'confirm');await act('complete').click();await confirmDialog();await settle(500);
  const w=await wf();assert.equal(w.completed,true);assert.match(await p.locator(D+' .srl-identity').innerText(),/DH-2026-0411[\s\S]*Đã tạo đơn/);await p.locator(D+' .srl-back').click();await settle(400);
  const rows=(await snap()).rows;assert.equal(rows.length,before+1);assert.ok(rows.some(r=>r.code==='DH-2026-0411'&&r.status==='Đã tạo đơn'));
  await openRow('DH-NHAP-0401');assert.equal((await wf()).viewing,'products');assert.equal((await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().values())).items.length,1,'draft resumes');});

 await test('MWD-10 Completed Workflow (data of Demo 01): Master Record Detail read-only, Vertical Information Grid, results per step, result table, timeline; History Drawer holds the audit',async()=>{await home();await tab('completed');await openRow('TN-2026-0090');
  const a=await p.evaluate(()=>{const d=document.querySelector('.mwd-detail');return {grids:[...d.querySelectorAll('.srl-info')].map(g=>g.dataset.orientation),titles:[...d.querySelectorAll('.srl-sections>.srl-section .srl-section-title-text')].map(x=>x.textContent),inputs:d.querySelectorAll('.srl-sections input,.srl-sections textarea,.srl-sections select').length,stepper:d.querySelectorAll('.wf-stepper').length,bar:d.querySelectorAll('.wf-action-bar').length,tables:d.querySelectorAll('.srl-sections iframe').length};});
  assert.ok(a.grids.length>=3&&a.grids.every(x=>x==='vertical'));assert.equal(a.inputs,0);assert.equal(a.stepper,0);assert.equal(a.bar,0);assert.ok(a.tables>=1,'result table');
  assert.deepEqual(a.titles.filter(t=>/^\d\./.test(t)),['1. Xác nhận bao bì · Tình trạng bao bì','2. Kiểm tra trọng lượng · Danh sách nguyên liệu tiếp nhận','3. Xử lý từng loại · Kiểm tra theo loại']);assert.ok(a.titles.includes('Tiến trình xử lý'));
  assert.match(await p.locator(D+' .srl-sections').innerText(),/Lập biên bản chênh lệch/);
  await p.locator(D+' .srl-header [data-record-history-trigger]').click();await settle(600);const drawer=p.locator('.srh-drawer,[data-record-history-drawer],.smd-drawer').last();assert.ok(await drawer.isVisible());assert.match(await drawer.innerText(),/Hoàn thành bước: Xác nhận bao bì/);
  await p.screenshot({path:path.join(out,'completed-1440.png')});});

 for(const [width,height] of [[1920,1000],[1440,900],[1280,800],[1024,768]])await test('MWD-11 Responsive '+width+': header 48, stepper inside the container, no page overflow; tables scroll on their own',async()=>{await home();await openRow('TN-2026-0103');await p.locator(D+' [data-wf-step="weight"]').click();await settle(900);
  const a=await p.evaluate(()=>{const d=document.querySelector('.mwd-detail'),st=d.querySelector('.wf-stepper'),sec=st.closest('.srl-section');return {h:d.querySelector('.srl-header').offsetHeight,inside:st.getBoundingClientRect().right<=sec.getBoundingClientRect().right+0.5,overflow:document.scrollingElement.scrollWidth>innerWidth,mainX:d.querySelector('.srl-main').scrollWidth>d.querySelector('.srl-main').clientWidth+1};});
  assert.equal(a.h,48);assert.ok(a.inside);assert.equal(a.overflow,false);assert.equal(a.mainX,false);await p.screenshot({path:path.join(out,'responsive-'+width+'.png')});},{width,height});

 await test('MWD-12 Demo Controls: every scenario opens the expected record and state by real actions',async()=>{await home();
  const run=async id=>{await p.evaluate(id=>SEVAGO_WORKFLOW_DEMO.page().scenario(id),id);await settle(900);return await snap();};
  let s=await run('new');assert.equal(s.record.id,'TN-2026-0101');assert.equal(s.workflow.viewing,'packaging');
  s=await run('validation');assert.equal(s.workflow.message.kind,'error');
  s=await run('conditional');assert.equal(s.workflow.viewing,'fix');
  s=await run('blocked');assert.equal(s.workflow.steps.find(x=>x.id==='process').state,'blocked');
  s=await run('waiting');assert.equal(s.workflow.steps.find(x=>x.id==='process').state,'waiting');
  s=await run('many-steps');assert.equal(s.workflow.steps.length,10);
  s=await run('many-data');assert.equal(s.workflow.viewing,'weight');
  s=await run('draft');assert.equal(s.record.id,'DH-NHAP-0401');
  s=await run('completed');assert.equal(s.workflow.completed,true);
  // the UI path: select + Chạy kịch bản
  await p.locator('.mwd-detail .srl-back').click();await settle(300);await p.locator('[data-workflow-scenario-run]').click();await settle(900);assert.equal((await snap()).record.id,'TN-2026-0101');});

 await test('MWD-13 Reset Demo Data restores all 5 demos; demos keep independent data (Demo 01 changes do not touch Demo 05)',async()=>{await home();await openRow('TN-2026-0101');await radio('packageStatus','Nguyên vẹn');await num('declaredGross','1');await num('actualGross','1');await act('continue').click();await settle(500);await p.locator(D+' .srl-back').click();await settle(300);
  assert.match(JSON.stringify((await snap()).rows[0]),/2\/3/);await tab('completed');assert.equal((await snap()).rows.length,2,'Demo 05 untouched');
  await p.locator('[data-workflow-reset]').click();await confirmDialog();await tab('linear');assert.match(JSON.stringify((await snap()).rows[0]),/1\/3 · Xác nhận bao bì/);});

 // Row editor popup (FIX 2026-12-30): Thêm / Sửa dialogs of every Embedded Table in the workflow fit the shared record dialog.
 await test('MWD-15 Thêm / Sửa popups (Thêm nguyên liệu, Thêm sản phẩm, Sửa sản phẩm): 560px centred, max calc(100vw - 32px), 2 columns minmax(0,1fr) gap 12, input 32, padding 16, nothing clipped; 1 column when narrow',async()=>{
  const measure=()=>p.evaluate(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop(),R=d.getBoundingClientRect(),ff=d.querySelector('[data-embedded-form] .ff-form'),cs=getComputedStyle(ff),cols=cs.gridTemplateColumns.split(' ').length;
   return {title:d.querySelector('h2').textContent,w:Math.round(R.width),center:Math.abs((R.left+R.right)/2-innerWidth/2)<=1,maxOk:R.width<=innerWidth-32+0.5,cols,gap:[cs.columnGap,cs.rowGap],h:[...d.querySelectorAll('.ff-control')].every(c=>c.offsetHeight===32),
    pad:[getComputedStyle(d.querySelector('.dialog-header')).paddingLeft,getComputedStyle(d.querySelector('.sr-dialog-content')).padding,getComputedStyle(d.querySelector('.dialog-footer')).paddingRight],
    clip:[...d.querySelectorAll('h2,.ff-label-text,.ff-control,.ff-cell')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>R.right-16+0.5||r.left<R.left+16-0.5);}).length,over:d.scrollWidth>d.clientWidth,formOver:ff.scrollWidth>ff.clientWidth};});
  const check=async(title,w)=>{const m=await measure();assert.equal(m.title,title);const dw=Math.min(560,w-32);
   assert.deepEqual([m.w,m.center,m.maxOk,m.cols,m.gap,m.h,m.pad,m.clip,m.over,m.formOver],[dw,true,true,dw-34>=420?2:1,['12px','12px'],true,['16px','16px','16px'],0,false,false],title+' @'+w+' '+JSON.stringify(m));};
  const editRow=async()=>{for(const fr of p.frames()){const b=fr.locator('[data-row-action="edit"],[data-embedded-action="edit"]');if(await b.count().catch(()=>0)){await b.first().click();return;}}throw Error('no edit action');};
  await home();await tab('linear');await openRow('TN-2026-0102');if((await wf()).viewing!=='weight')await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().go('weight'));await settle(600);
  await p.locator(D+' button:has-text("Thêm nguyên liệu")').first().click();await settle(500);await check('Thêm nguyên liệu',1440);await p.keyboard.press('Escape');await settle(300);
  await tab('wizard').catch(()=>{});await home();await tab('wizard');await p.locator('[data-workflow-create]').click();await settle(500);await setValues({customer:'KH-0045',contact:'Lý Ngọc Thẩm',deliveryDate:'2027-01-25'});await settle(300);await act('continue').click();await settle(700);
  await p.locator(D+' button:has-text("Thêm sản phẩm")').first().click();await settle(500);for(const w of [1440,1024,600,375]){await p.setViewportSize({width:w,height:900});await settle(300);await check('Thêm sản phẩm',w);}
  await p.setViewportSize({width:1440,height:900});await p.keyboard.press('Escape');await settle(300);
  await setValues({items:[{id:'i1',product:'SP-RING-18K-010240',qty:5,gold:'0.3125',price:'4500000',amount:'22500000'}]});await settle(800);await editRow();await settle(500);await check('Sửa sản phẩm',1440);
  await p.keyboard.press('Escape');await settle(300);});

 // Embedded Table Integration (2026-12-30): same configuration as Embedded Table Demo — Summary Row inside the table, calculated
 // columns read-only and derived on load, row editor = shared Record Dialog + Form Fields + Numeric; related table in the Record form.
 await test('MWD-16 Embedded Table Integration: Chênh lệch / Thành tiền read-only calculated (ƒx) in Thêm / Sửa, derived on load; Summary Row replaces the summary card; Bag form related = Embedded Table',async()=>{
  await home();await openRow('TN-2026-0102');if((await wf()).viewing!=='weight')await p.evaluate(()=>SEVAGO_WORKFLOW_DEMO.page().workflow().go('weight'));await settle(600);
  assert.ok(!/Tổng hợp trọng lượng/.test(await p.locator(D+' .srl-sections').innerText()),'no separate summary card');
  await setValues({lines:[{id:'a',material:'au24',color:'yellow',purity:'99.99',declared:'1.0000',actual:'1.0125'},{id:'b',material:'ag925',color:'white',purity:'92.5',declared:'15.0000',actual:'14.9875'}]});await settle(900);
  const t=(await frameTexts()).find(x=>/Chênh lệch/.test(x))||'';assert.match(t,/0\.0125/,'diff derived on load');assert.match(t,/-0\.0125/);assert.match(t,/Tổng cộng[\s\S]*16\.0000 L[\s\S]*16\.0000 L[\s\S]*0\.0000/,'Summary Row');
  await p.locator(D+' button:has-text("Thêm nguyên liệu")').first().click();await settle(500);const dlg='dialog[open]';
  const diff=await p.locator(dlg+' [data-ff-field="diff"]').evaluate(f=>({computed:Boolean(f.querySelector('.ff-computed')),editable:[...f.querySelectorAll('input,textarea')].some(i=>!i.readOnly&&!i.disabled)}));assert.deepEqual(diff,{computed:true,editable:false});
  for(const [k,v] of [['declared','2'],['actual','2.0125']]){const i=p.locator(dlg+' [data-ff-field="'+k+'"] input.ff-number');await i.fill(v);await i.press('Tab');}await settle(200);
  assert.match(await p.locator(dlg+' [data-ff-field="diff"]').evaluate(f=>f.querySelector('input')?.value||f.textContent),/0[.,]0125/,'diff recalculated in the dialog');
  await p.keyboard.press('Escape');await settle(300);
  await home();await tab('wizard');await p.locator('[data-workflow-create]').click();await settle(500);await setValues({customer:'KH-0045',contact:'Lý Ngọc Thẩm',deliveryDate:'2027-01-25'});await settle(300);await act('continue').click();await settle(700);
  await p.locator(D+' button:has-text("Thêm sản phẩm")').first().click();await settle(500);
  assert.deepEqual(await p.locator('dialog[open] [data-ff-field="amount"]').evaluate(f=>({computed:Boolean(f.querySelector('.ff-computed')),editable:[...f.querySelectorAll('input')].some(i=>!i.readOnly&&!i.disabled)})),{computed:true,editable:false});await p.keyboard.press('Escape');await settle(300);
  await p.goto(URL+'/#/apps/component/master-record-demo');await p.waitForFunction(()=>window.SEVAGO_RECORD_DEMO?.snapshot()?.table);await p.locator('.mr-demo-list [data-primary-tab="bag"]').click();await settle(800);
  const f=await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame();await f.locator('[data-row-action=open]').first().click();await p.waitForFunction(()=>document.querySelector('.mr-demo-detail')?.dataset.recordView==='ready');
  await p.keyboard.press('F4');await p.waitForFunction(()=>document.querySelector('.mr-demo-detail')?.dataset.recordMode==='edit');await p.locator('.mr-demo-detail .sr-record-tabs [role=tab]').last().click();await settle(1000);
  const r=await p.evaluate(()=>{const x=document.querySelector('.mr-demo-related');return x?{embedded:Boolean(x.querySelector('iframe')),count:x.closest('section')?.querySelector('.sr-section-heading')?.innerText.replace(/\s+/g,' ').trim(),legacy:document.querySelectorAll('.sr-related-slot').length}:null;});
  assert.deepEqual(r,{embedded:true,count:'Bản ghi liên quan Mock 1',legacy:0});});

 await test('MWD-14 Isolation: no Production module touched; Master Record Demo Split View and Detail still render',async()=>{await home();
  await p.goto(URL+'/#/apps/component/master-record-demo');await p.waitForFunction(()=>window.SEVAGO_RECORD_DEMO?.snapshot()?.table);await p.locator('.mr-demo-list [data-primary-tab="purchase-proposal"]').click();await settle(800);
  const f=await(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame();await f.locator('[data-row-action=open][data-action-row="DXMH-2026-0101"]').click();await p.waitForFunction(()=>document.querySelector('.mr-demo-detail')?.dataset.recordView==='ready');assert.equal(await p.locator('.mr-demo-detail .srl-header').evaluate(e=>e.offsetHeight),48);});

 }finally{await browser.close();const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);fs.writeFileSync(path.join(__dirname,'master-workflow-demo-results.json'),JSON.stringify({generatedAt:new Date().toISOString(),url:URL,results},null,2));process.exit(pass===results.length?0:1);}
})();
