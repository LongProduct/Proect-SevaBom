/* Master Record History (SEVAGO_RECORD_HISTORY v1.0-draft, 2026-12-28) on Master Record Demo › Detail Layout › Record History.
   node tests/master-record-history.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, MRH_ONLY=<regex>) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-record-history',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,ctx,errors=[];
async function fresh(viewport={width:1440,height:900}){if(ctx)await ctx.close();ctx=await browser.newContext({viewport});p=await ctx.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn,viewport){if(process.env.MRH_ONLY&&!new RegExp(process.env.MRH_ONLY).test(name))return;try{await fresh(viewport);await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const stage=()=>p.locator('[data-record-layout-demo] .rld-stage');
async function openView(view='history',opts){await p.goto(URL+'/#/apps/component/master-record-demo');await p.locator('[data-primary-tab="layouts"]').waitFor();await settle(600);await p.locator('[data-primary-tab="layouts"]').click();await stage().waitFor();
 if(opts)await p.evaluate(o=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions(o),opts);if(view!=='standard')await p.locator(`[data-secondary-tab="${view}"]`).click();await settle(600);}
const drawer=()=>p.locator('dialog.srh-drawer[open]');
const hs=()=>p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller()?.history()?.snapshot()||null);
async function ready(){await p.waitForFunction(()=>{const s=SEVAGO_RECORD_LAYOUT_DEMO.controller()?.history()?.snapshot();return s&&s.state&&s.state!=='loading';});await settle(150);}
async function openDrawer(){const t=stage().locator(':is(.srl-header,.srl-id-titlebar) [data-record-history-trigger]:visible').first();if(await t.count())await t.click();else{await stage().locator(':is(.srl-header,.srl-id-titlebar) .sevago-page-action-overflow:visible').first().click();await p.locator('[role=menu] [data-record-history-trigger]').click();}await drawer().waitFor();await ready();}
const events=()=>drawer().locator('.srh-event');
async function pick(key,label){await drawer().locator(`[data-history-filter="${key}"] .ff-trigger`).click();await settle(200);await p.locator(`[role=option]:has-text("${label}")`).first().click();await settle(500);await ready();}
const noOverflow=()=>p.evaluate(()=>{const d=document.querySelector('dialog.srh-drawer[open]');const ok=n=>!n||n.scrollWidth<=n.clientWidth+1;return ok(d?.querySelector('.srh-scroll'))&&ok(d?.querySelector('.srh-top'))&&ok(d)&&document.documentElement.scrollWidth<=innerWidth+1;});

await test('MRH-01 Record History tab + Trigger: Record Header Page Actions, 32×32 icon, tooltip, no count, all 7 Detail Layout patterns',async()=>{await openView();
 assert.ok(await p.locator('[data-secondary-tab="history"]').count());assert.equal(await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.views.length),13);
 const t=stage().locator('.srl-header [data-record-history-trigger="header"]');assert.equal(await t.count(),1);
 const info=await t.evaluate(b=>({w:b.offsetWidth,h:b.offsetHeight,title:b.title,label:b.getAttribute('aria-label'),text:b.textContent.trim(),icon:b.querySelector('[data-icon-name]')?.dataset.iconName,slot:b.parentElement.className}));
 assert.deepEqual([info.w,info.h,info.title,info.label,info.text,info.icon],[32,32,'Lịch sử thay đổi','Lịch sử thay đổi','','history']);assert.match(info.slot,/sevago-page-actions/);
 for(const v of ['standard','profile','transaction','operational','approval','comparison','split']){await p.evaluate(v=>SEVAGO_RECORD_LAYOUT_DEMO.show(v),v);await settle(400);const s=await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller().snapshot().history);assert.equal(s.trigger,'header',v);assert.ok(s.recordId,v);}
 // no extra header row: header height equals the layout without history
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.show('standard'));await settle(400);const h1=await stage().locator('.srl-header').evaluate(e=>e.offsetHeight);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller().update({history:{enabled:false}}));await settle(300);assert.equal(await stage().locator('[data-record-history-trigger]').count(),0);assert.equal(await stage().locator('.srl-header').evaluate(e=>e.offsetHeight),h1);});

await test('MRH-02 Drawer: Master Drawer 480 right, title 16px, record code, fixed top + independent scroll; Record Detail unchanged; Esc / Close / backdrop restore focus',async()=>{await openView('history',{historyDemo:'purchase'});
 const before=await stage().locator('.srl').evaluate(e=>{const r=e.getBoundingClientRect();return [r.width,r.left,r.height];});await openDrawer();
 const g=await drawer().evaluate(d=>{const r=d.getBoundingClientRect(),h2=d.querySelector('.dialog-header h2');return {w:Math.round(r.width),right:Math.round(r.right),title:h2.textContent,fs:getComputedStyle(h2).fontSize,lh:getComputedStyle(h2).lineHeight,code:d.querySelector('.srh-record-code')?.textContent,scroll:getComputedStyle(d.querySelector('.srh-scroll')).overflowY,kind:d.dataset.smdKind,footer:d.querySelector('[data-smd-footer]').hidden};});
 assert.deepEqual([g.w,g.right,g.title,g.fs,g.lh,g.code,g.scroll,g.footer],[480,1440,'Lịch sử','16px','24px','PR-2026-00128','auto',true]);
 assert.deepEqual(await stage().locator('.srl').evaluate(e=>{const r=e.getBoundingClientRect();return [r.width,r.left,r.height];}),before);
 assert.equal(await p.evaluate(()=>document.activeElement.closest('[data-history-search]')!=null),true,'focus in search');
 await p.keyboard.press('Escape');await settle(400);assert.equal(await drawer().count(),0);assert.equal(await p.evaluate(()=>document.activeElement?.dataset.recordHistoryTrigger),'header');
 await openDrawer();await drawer().locator('.smd-close').click();await settle(400);assert.equal(await drawer().count(),0);
 await openDrawer();await p.mouse.click(200,450);await settle(400);assert.equal(await drawer().count(),0,'backdrop closes');assert.equal(await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller().snapshot().history.open),false);});

await test('MRH-03 Categories by configuration: Nhân sự has no Phê duyệt tab; Mua hàng has 4 tabs with counts; arrow keys switch tabs',async()=>{await openView('history',{historyDemo:'hr'});await openDrawer();
 assert.deepEqual(await drawer().locator('[data-history-tab]').evaluateAll(a=>a.map(x=>x.dataset.historyTab)),['all','changes','activity']);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>{SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyDemo:'purchase'});});await settle(400);await openDrawer();
 assert.deepEqual(await drawer().locator('[data-history-tab]').evaluateAll(a=>a.map(x=>x.dataset.historyTab)),['all','changes','activity','approval']);
 let s=await hs();assert.deepEqual(s.counts,{all:8,changes:6,activity:1,approval:1});
 await drawer().locator('[data-history-tab="approval"]').click();await ready();s=await hs();assert.equal(s.category,'approval');assert.equal(s.items.length,1);assert.equal(await events().first().locator('.srh-action').textContent(),'Gửi phê duyệt');
 await drawer().locator('[data-history-tab="approval"]').focus();await p.keyboard.press('ArrowLeft');await ready();s=await hs();assert.equal(s.category,'activity');assert.equal(s.items.length,1);});

await test('MRH-04 Activity Timeline: newest first, grouped Hôm nay / Hôm qua, one save = one event, unchanged fields not recorded, semantic tones',async()=>{await openView('history',{historyDemo:'hr'});await openDrawer();
 const days=await drawer().locator('.srh-day-label').allTextContents();assert.equal(days[0],'Hôm nay');assert.equal(days[1],'Hôm qua');
 const times=await drawer().locator('.srh-event time').evaluateAll(a=>a.map(x=>x.getAttribute('datetime')));assert.deepEqual(times,[...times].sort().reverse());
 const first=events().first();assert.match(await first.locator('.srh-content').innerText(),/Đã thay đổi 6 trường thông tin/);assert.match(await first.locator('.srh-content').innerText(),/1 thay đổi bị ẩn theo quyền xem/);
 assert.equal(await first.locator('.srh-avatar,.sp-avatar').evaluate(e=>e.getBoundingClientRect().width),32);
 const tones=new Set(await p.evaluate(()=>[...document.querySelectorAll('dialog.srh-drawer .srh-event')].map(e=>e.dataset.tone)));assert.ok(tones.size>=2,'not one colour for every event');
 await first.locator('[data-history-detail]').click();await settle(500);const fields=await p.locator('dialog.smd-dialog:not(.srh-drawer)[open] .srh-diff-table tbody th').allTextContents();
 assert.deepEqual(fields,['Phòng ban','Chức vụ','Ca làm việc','Nhóm','Số người phụ thuộc','Số CCCD']);assert.ok(!fields.includes('Số điện thoại'),'unchanged field not recorded');});

await test('MRH-05 Field Change Diff: Shared Value Renderer, Trước/Sau labels, empty ≠ 0, numeric precision kept, not colour only',async()=>{await openView('history',{historyDemo:'purchase'});await openDrawer();
 const qty=drawer().locator('.srh-event[data-event-id$="p6"] .srh-diff-inline'); assert.deepEqual(await qty.evaluate(e=>[e.querySelector('[data-diff=before] .sr-only').textContent,e.querySelector('[data-diff=after] .sr-only').textContent,getComputedStyle(e.querySelector('.srh-old')).textDecorationLine]),['Trước thay đổi: ','Sau thay đổi: ','line-through']);
 assert.match(await qty.innerText(),/1,000[\s\S]*1,500/);
 assert.match(await drawer().locator('.srh-event[data-event-id$="p5"]').innerText(),/05-01-2027[\s\S]*10-01-2027/);
 await p.keyboard.press('Escape');await settle(300);await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyDemo:'bag'}));await settle(400);await openDrawer();
 await drawer().locator('.srh-event[data-event-id$="b3"] [data-history-detail]').click();await settle(500);const dlg=p.locator('dialog.smd-dialog:not(.srh-drawer)[open]');
 assert.deepEqual(await dlg.locator('.srh-diff-table thead th').allTextContents(),['Trường dữ liệu','Trước thay đổi','Sau thay đổi']);
 const row=k=>dlg.locator(`.srh-diff-table tr[data-field="${k}"]`);
 assert.deepEqual([await row('inputWeight').locator('[data-diff=before]').innerText(),await row('inputWeight').locator('[data-diff=after]').innerText()],['7.5000','7.5250']);
 assert.deepEqual([await row('stoneWeight').locator('[data-diff=before]').innerText(),await row('stoneWeight').locator('[data-diff=after]').innerText()],['0.0000','Trống']);
 assert.equal(await row('stoneWeight').locator('[data-diff=after]').evaluate(e=>getComputedStyle(e).textDecorationLine),'none');
 assert.match(await row('note').locator('[data-diff=after]').innerText(),/kiểm tra phôi 100%/);});

await test('MRH-06 History Detail Dialog: Master Dialog stacked over the Drawer (Drawer stays open), 640 / 960, read-only, Esc returns focus to the same event',async()=>{await openView('history',{historyDemo:'purchase'});await openDrawer();
 const btn=drawer().locator('.srh-event[data-event-id$="p3"] [data-history-detail]');await btn.click();await settle(500);
 let open=await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>[d.classList.contains('srh-drawer'),Math.round(d.getBoundingClientRect().width)]));assert.deepEqual(open,[[true,480],[false,640]]);
 const dlg=p.locator('dialog.smd-dialog:not(.srh-drawer)[open]');assert.deepEqual(await dlg.locator('[data-smd-action]').evaluateAll(a=>a.map(x=>x.dataset.smdAction)),['close']);
 const summary=await dlg.locator('.srh-detail-summary dt').allTextContents();assert.deepEqual(summary,['Loại hành động','Mã bản ghi','Người thực hiện','Thời gian thực hiện']);
 await p.keyboard.press('Escape');await settle(400);assert.equal(await drawer().count(),1,'drawer stays open');assert.equal(await p.evaluate(()=>document.activeElement?.dataset.historyDetail),'PR-2026-00128·p3');
 await drawer().locator('.srh-event[data-event-id$="p4"] [data-history-detail]').click();await settle(500);
 open=await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>Math.round(d.getBoundingClientRect().width)));assert.deepEqual(open,[480,960]);
 await p.locator('dialog.smd-dialog:not(.srh-drawer)[open] [data-smd-action=close]').click();await settle(400);assert.equal(await drawer().count(),1);assert.equal(await p.evaluate(()=>document.activeElement?.dataset.historyDetail),'PR-2026-00128·p4');
 await p.keyboard.press('Escape');await settle(400);assert.equal(await p.locator('dialog[open]').count(),0);});

await test('MRH-07 Table Change Log: stable business keys, rows added/updated/removed, summary for many rows, full list in the Detail Dialog',async()=>{await openView('history',{historyDemo:'purchase'});await openDrawer();
 const p7=drawer().locator('.srh-event[data-event-id$="p7"]');assert.deepEqual(await p7.locator('.srh-row').evaluateAll(a=>a.map(x=>x.dataset.op+':'+x.dataset.rowKey)),['added:VT-0005','updated:VT-0002','removed:VT-0003']);
 assert.match(await p7.innerText(),/Thêm mới[\s\S]*VT-0005 — Đá Zirconia[\s\S]*Cập nhật[\s\S]*VT-0002[\s\S]*Số lượng[\s\S]*100[\s\S]*200[\s\S]*Xóa[\s\S]*VT-0003 — Phụ liệu/);
 const p4=drawer().locator('.srh-event[data-event-id$="p4"]');assert.deepEqual(await p4.locator('.srh-row-summary .srh-op').allInnerTexts(),['Thêm mới: 3 dòng','Cập nhật: 5 dòng','Xóa: 2 dòng']);assert.equal(await p4.locator('.srh-row').count(),0);
 await p4.locator('[data-history-detail]').click();await settle(500);const keys=await p.locator('dialog.smd-dialog:not(.srh-drawer)[open] .srh-row').evaluateAll(a=>a.map(x=>x.dataset.rowKey));assert.equal(keys.length,10);assert.ok(keys.includes('VT-1024')&&keys.includes('VT-1030'));});

await test('MRH-08 Search: actor, field name, content, no diacritics; No Results + Xóa bộ lọc; page state untouched',async()=>{await openView('history',{historyDemo:'purchase'});const page=await p.evaluate(()=>JSON.stringify(SEVAGO_RECORD_LAYOUT_DEMO.snapshot()));await openDrawer();
 const q=async v=>{await drawer().locator('[data-history-search] input').fill(v);await settle(450);await ready();return (await hs()).items.map(x=>x.split('·')[1]);};
 assert.deepEqual(await q('vt-0005'),['p7']);assert.deepEqual(await q('ngay can hang'),['p5']);assert.deepEqual(await q('Võ Thanh Tùng'),['p3','p4']);assert.deepEqual(await q('Zirconia'),['p7']);
 assert.deepEqual(await q('không-tồn-tại'),[]);assert.equal((await hs()).state,'no-results');await drawer().locator('.srh-state [data-history-clear]').click();await ready();
 assert.equal((await hs()).items.length,8);assert.equal(await drawer().locator('[data-history-search] input').inputValue(),'');
 await p.keyboard.press('Escape');await settle(400);assert.equal(await p.evaluate(()=>JSON.stringify(SEVAGO_RECORD_LAYOUT_DEMO.snapshot())),page);});

await test('MRH-09 Filters (Form Fields): actor, action type, source, date range, clear — only inside the Drawer',async()=>{await openView('history',{historyDemo:'bag'});await openDrawer();
 await drawer().locator('[data-history-filter-toggle]').click();await settle(200);assert.equal(await drawer().locator('.srh-filters [data-history-filter]').count(),4);
 await pick('source','Hệ thống');let s=await hs();assert.deepEqual(s.items.map(x=>x.split('·')[1]),['b6','b5','b1']);assert.equal(await drawer().locator('.srh-filter-count').textContent(),'1');
 assert.match(await drawer().locator('.srh-result').innerText(),/3 kết quả/);
 await pick('source','Tất cả');await pick('action','Thay đổi người phụ trách');s=await hs();assert.deepEqual(s.items.map(x=>x.split('·')[1]),['b2']);
 await drawer().locator('.srh-result [data-history-clear]').click();await ready();s=await hs();assert.equal(s.items.length,6);assert.deepEqual(s.filters,{actor:'',action:'',source:'',from:'',to:''});
 await pick('actor','Hệ thống');s=await hs();assert.ok(s.items.length===3);
 // date range through the shared provider contract (filters are passed to provider)
 const r=await p.evaluate(async()=>{const H=SEVAGO_RECORD_HISTORY,HD=SEVAGO_RECORD_HISTORY_DEMO_DATA;const day=HD.ago(1).slice(0,10);const res=await H.memoryProvider(HD.events.bag('BAG-X'),{delay:0})({recordId:'BAG-X',filters:{from:day,to:day}});return res.items.map(x=>x.id.split('·')[1]);});assert.deepEqual(r,['b4']);});

await test('MRH-10 System and approval events: Tự động tag + system icon; Đề xuất shows Khởi tạo, Gửi, Chấp thuận, Từ chối, Yêu cầu chỉnh sửa; Header status matches',async()=>{await openView('history',{historyDemo:'bag'});await openDrawer();
 const sys=drawer().locator('.srh-event[data-source="system"]').first();assert.equal(await sys.locator('.srh-source').textContent(),'Tự động');assert.equal(await sys.locator('.srh-system').count(),1);assert.match(await sys.locator('.srh-actor').textContent(),/Hệ thống/);
 await p.keyboard.press('Escape');await settle(300);await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyDemo:'proposal'}));await settle(400);
 assert.match(await stage().locator('.srl-statuses').innerText(),/Đã từ chối/);await openDrawer();
 const acts=await drawer().locator('.srh-event').evaluateAll(a=>a.map(x=>x.dataset.category+':'+x.querySelector('.srh-action').textContent));
 for(const re of [/activity:Khởi tạo/,/approval:Đã gửi phê duyệt/,/approval:Đã phê duyệt/,/approval:Đã từ chối/,/approval:Yêu cầu chỉnh sửa/])assert.ok(acts.some(x=>re.test(x)),String(re));
 assert.match(await drawer().locator('.srh-event[data-tone=red] .srh-reason').first().innerText(),/Ngân sách quý I/);});

await test('MRH-11 Live approval: Phê duyệt in 05 Approval adds one approval event to the same record history',async()=>{await openView('approval',{role:'approver'});await openDrawer();const before=(await hs()).counts.approval;await p.keyboard.press('Escape');await settle(300);
 await stage().locator('.srl-approval-bar [data-record-action="approve"]').click();await settle(400);await p.locator('[data-smd-action="confirm"]').click();await settle(700);
 await openDrawer();const s=await hs();assert.equal(s.counts.approval,before+1);assert.equal(await events().first().locator('.srh-action').textContent(),'Đã phê duyệt');assert.equal(await events().first().locator('.srh-day-label, time').first().evaluate(e=>e.closest('.srh-day').querySelector('.srh-day-label').textContent),'Hôm nay');});

await test('MRH-12 No mixing between records: Split View switch, programmatic switch closes the Drawer, stale/other-record responses ignored',async()=>{await openView('split');await openDrawer();
 let s=await hs();assert.equal(s.recordId,'DX-2026-00045');assert.ok(s.items.every(x=>x.startsWith('DX-2026-00045·')));
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.split().select('DX-2026-00047'));await settle(400);assert.equal(await drawer().count(),0,'drawer closes when the record changes');
 await openDrawer();s=await hs();assert.equal(s.recordId,'DX-2026-00047');assert.ok(s.items.length&&s.items.every(x=>x.startsWith('DX-2026-00047·')));await p.keyboard.press('Escape');await settle(300);
 const r=await p.evaluate(async()=>{const h=SEVAGO_RECORD_HISTORY.open({recordId:'A',provider:async()=>({recordId:'B',items:[{id:'x',recordId:'B',at:'2026-12-01T08:00',action:'create'}],total:1})});await new Promise(x=>setTimeout(x,200));const out=h.snapshot();h.close();return out;});
 assert.equal(r.state,'loading');assert.deepEqual(r.items,[]);});

await test('MRH-13 100+ events: pages of 20 + Tải thêm, wheel scrolls only the timeline, Header/Tabs/Search stay fixed',async()=>{await openView('history',{historyDemo:'states',historyCount:'120'});await openDrawer();
 let s=await hs();assert.deepEqual([s.items.length,s.total],[20,120]);const top=await drawer().locator('.srh-tabs').evaluate(e=>e.getBoundingClientRect().top);
 await p.mouse.move(1200,650);await p.mouse.wheel(0,900);await settle(400);assert.ok(await drawer().locator('.srh-scroll').evaluate(e=>e.scrollTop)>0,'wheel scrolls the timeline');
 assert.equal(await drawer().locator('.srh-tabs').evaluate(e=>e.getBoundingClientRect().top),top);
 await drawer().locator('[data-history-more]').click();await settle(500);s=await hs();assert.equal(s.items.length,40);assert.match(await drawer().locator('[data-history-more]').textContent(),/80/);});

await test('MRH-14 UI States: 0, 1, Loading, Load Error / Retry, API 403, Restricted Data, no permission hides the Trigger',async()=>{await openView('history',{historyDemo:'states',historyCount:'0'});await openDrawer();
 assert.equal((await hs()).state,'empty');assert.match(await drawer().innerText(),/Chưa có lịch sử/);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyCount:'1'}));await settle(300);await openDrawer();assert.equal((await hs()).items.length,1);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyState:'loading'}));await settle(300);await stage().locator('[data-record-history-trigger]').click();await drawer().waitFor();await settle(400);
 assert.equal(await drawer().locator('[data-history-state="loading"] .sevago-spinner, [data-history-state="loading"]').count()>0,true);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyState:'error'}));await settle(300);await openDrawer();assert.equal((await hs()).state,'error');await drawer().locator('[data-history-retry]').click();await settle(100);assert.equal((await hs()).state,'loading');await ready();assert.equal((await hs()).state,'error');await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyState:'permission'}));await settle(300);await openDrawer();assert.equal((await hs()).state,'permission');assert.match(await drawer().innerText(),/Không có quyền xem lịch sử/);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyState:'ready',historyVisibility:'restricted',historyType:'multi'}));await settle(300);await openDrawer();
 assert.match(await drawer().locator('.srh-notice').innerText(),/bị ẩn theo quyền xem/);await events().first().locator('[data-history-detail]').click();await settle(500);const dlg=p.locator('dialog.smd-dialog:not(.srh-drawer)[open]');
 assert.equal(await dlg.locator('tr[data-field="f1"] .srh-restricted').count(),2);assert.equal(await dlg.locator('tr[data-field="f7"]').count(),0);assert.doesNotMatch(await dlg.innerText(),/Giá trị cũ 2\b|Giá trị mới 2\b/);
 await p.keyboard.press('Escape');await settle(300);await drawer().locator('[data-history-search] input').fill('Giá trị cũ 4');await settle(450);await ready();assert.equal((await hs()).state,'no-results','search ignores restricted values');
 await p.keyboard.press('Escape');await settle(300);await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyVisibility:'none'}));await settle(300);assert.equal(await stage().locator('[data-record-history-trigger]').count(),0);});

await test('MRH-15 Long Text and 20-field change: timeline stays short, details only in the Dialog',async()=>{await openView('history',{historyDemo:'states',historyType:'long',historyCount:'1'});await openDrawer();
 const e=events().first();assert.match(await e.innerText(),/Đã thay đổi Mô tả \(nội dung dài\)/);assert.doesNotMatch(await e.innerText(),/Đá CZ dùng lô/);
 await e.locator('[data-history-detail]').click();await settle(400);assert.match(await p.locator('dialog.smd-dialog:not(.srh-drawer)[open] .srh-long').last().innerText(),/Đá CZ dùng lô/);await p.keyboard.press('Escape');await settle(300);await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyType:'multi',historyCount:'1'}));await settle(300);await openDrawer();assert.equal(await events().count(),1);assert.match(await events().first().innerText(),/Đã thay đổi 20 trường thông tin/);
 assert.ok(await events().first().evaluate(e=>e.offsetHeight)<160,'one compact event');await events().first().locator('[data-history-detail]').click();await settle(400);
 assert.equal(await p.locator('dialog.smd-dialog:not(.srh-drawer)[open] .srh-diff-table tbody tr').count(),20);assert.equal(await p.locator('dialog.smd-dialog:not(.srh-drawer)[open]').evaluate(d=>Math.round(d.getBoundingClientRect().width)),960);});

await test('MRH-16 Configuration: overflow placement (labelled, goes to More when narrow), expand 480 ↔ 640, categories, enabled:false',async()=>{await openView('history',{historyDemo:'purchase',historyPlacement:'overflow',width:'1024'});
 assert.equal(await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller().snapshot().history.trigger),'overflow');await openDrawer();await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.setOptions({historyPlacement:'header',width:'auto',historySize:'L'}));await settle(300);await openDrawer();assert.equal((await hs()).width,640);
 await drawer().locator('[data-history-expand]').click();await settle(300);assert.equal((await hs()).width,480);await drawer().locator('[data-history-expand]').click();await settle(300);assert.equal((await hs()).width,640);assert.equal(await drawer().locator('[data-history-expand]').getAttribute('aria-label'),'Thu hẹp');await p.keyboard.press('Escape');await settle(300);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.controller().update({history:{...SEVAGO_RECORD_LAYOUT_DEMO.controller().snapshot().history,enabled:true,recordId:'PR-2026-00128',categories:['all','approval'],approval:true,provider:SEVAGO_RECORD_HISTORY.memoryProvider(SEVAGO_RECORD_HISTORY_DEMO_DATA.events.purchase('PR-2026-00128'))}}));await settle(300);
 await openDrawer();assert.deepEqual(await drawer().locator('[data-history-tab]').evaluateAll(a=>a.map(x=>x.dataset.historyTab)),['all','approval']);assert.equal((await hs()).items.length,1,'all = allowed categories only');});

await test('MRH-17 Hướng dẫn & Handoff: Master Record History H.1–H.16, Decision Guide, Do & Don’t, live gallery, examples open the Drawer',async()=>{await openView('guide');
 const ids=await stage().locator('[data-guide^="h-"]').evaluateAll(a=>a.map(x=>x.dataset.guide));assert.equal(ids.length,16);for(const k of ['h-overview','h-anatomy','h-layout','h-tokens','h-variants','h-interaction','h-responsive','h-config','h-api','h-permission','h-modules','h-decision','h-dodont','h-live','h-checklist','h-changelog'])assert.ok(ids.includes(k),k);
 assert.equal(await stage().locator('[data-guide="h-dodont"] .rld-dd').count(),6);assert.equal(await stage().locator('[data-guide="h-checklist"] .rld-check-card').count(),4);
 assert.ok(await stage().locator('[data-history-gallery="timeline"] .srh-event').count()>=3);assert.ok(await stage().locator('[data-history-gallery="table"] .srh-diff-table').count()===1);
 assert.equal(await stage().locator('.rld-guide-nav [data-guide-link^="h-"]').count(),16);
 await stage().locator('[data-guide="h-live"] .rld-example').first().click();await drawer().waitFor();await ready();assert.equal((await hs()).recordId,'PR-2026-00128');assert.equal(await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.snapshot().view),'history');});

for(const [w,h] of [[1920,1080],[1440,900],[1366,768],[1024,600]])
 await test(`MRH-18 Responsive ${w}×${h}: Drawer overlay, no horizontal overflow, Record Detail unchanged, filters usable`,async()=>{await openView('history',{historyDemo:'purchase'});const before=await stage().locator('.srl').evaluate(e=>e.getBoundingClientRect().width);await openDrawer();
  assert.equal((await hs()).width,480);assert.ok(await noOverflow());assert.equal(await stage().locator('.srl').evaluate(e=>e.getBoundingClientRect().width),before);
  await drawer().locator('[data-history-filter-toggle]').click();await settle(200);assert.ok(await noOverflow());assert.ok(await drawer().locator('.srh-scroll').evaluate(e=>e.clientHeight)>=(h<=600?100:300));
  assert.ok(await drawer().locator('.srh-actor').first().evaluate(e=>e.scrollWidth<=e.parentElement.clientWidth+1));
  await drawer().locator('.srh-event [data-history-detail]').first().click();await settle(400);assert.ok(await p.locator('dialog.smd-dialog:not(.srh-drawer)[open]').evaluate(d=>d.getBoundingClientRect().right<=innerWidth&&d.scrollWidth<=d.clientWidth+1));},{width:w,height:h});

await test('MRH-19 Typography: Record Title 16px kept, Drawer title 16, body 14, metadata 12, avatar 32, item gap 16',async()=>{await openView('history',{historyDemo:'purchase'});
 assert.equal(await stage().locator('.srl-header .sevago-page-title').evaluate(e=>getComputedStyle(e).fontSize),'16px');await openDrawer();
 const t=await drawer().evaluate(d=>{const cs=s=>getComputedStyle(d.querySelector(s));return [cs('.dialog-header h2').fontSize,cs('.srh-event-body').fontSize,cs('.srh-meta').fontSize,cs('.srh-day-label').fontSize,cs('.srh-events').rowGap,Math.round(d.querySelector('.srh-marker').getBoundingClientRect().width)];});
 assert.deepEqual(t,['16px','14px','12px','12px','16px',32]);});

const file=path.join(out,'master-record-history-results.json');fs.writeFileSync(file,JSON.stringify({at:new Date().toISOString(),url:URL,results},null,2));
const pass=results.filter(r=>r.status==='PASS').length;console.log(`${pass}/${results.length} PASS`);await browser.close();if(pass!==results.length)process.exitCode=1;})();
