/* Hệ thống · Phân quyền — end-to-end module flows (MODULE_ONLY continuation, 2026-12-23).
   node tests/permission-module.cjs (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, PM_ONLY). Demo data only; nothing is granted. */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/permission-module',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function fresh(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});p.on('dialog',d=>d.accept());}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.PM_ONLY&&!new RegExp(process.env.PM_ONLY).test(name))return;try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message.slice(0,700));console.log(String(e.stack).split('\n').filter(l=>l.includes('permission-module.cjs')).slice(0,2).join(' | '));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const go=async page=>{await p.goto(URL+'/#/apps/system/'+page);await p.locator(`[data-prm-page=${page}]`).waitFor();await settle(1800);};
const sec=page=>p.locator(`[data-prm-page=${page}]`);
const frame=async page=>(await sec(page).locator('.prm-list iframe').first().elementHandle()).contentFrame();
const api=(page,fn,arg)=>p.evaluate(async([page,src,arg])=>{const t=await SEVAGO_PERMISSION_MODULE.page(page).table();return new Function('api','arg','return ('+src+')(api,arg)')(t.api,arg);},[page,fn.toString(),arg]);
const rows=page=>api(page,a=>a.getRows());
const store=(fn,arg)=>p.evaluate(([src,arg])=>new Function('D','arg','return ('+src+')(D,arg)')(SEVAGO_PERMISSION_DATA,arg),[fn.toString(),arg]);
const rec=()=>p.locator('[data-prm-page=roles] .prm-detail');
const field=(scope,k)=>scope.locator(`[data-record-field=${k}]`).first();
async function rowAction(page,code,label){const f=await frame(page);await api(page,(a,c)=>a.setSearch(c),code);await settle(500);const row=f.locator('tr.record-row').first();await row.hover();
 const direct=row.locator(`[data-row-action][aria-label^="${label}"]`);if(await direct.count()){await direct.first().click();return;}
 await row.locator('[data-row-more]').click();await settle(200);await f.locator('[role=menuitem]',{hasText:label}).first().click();}
async function demo(set){await p.evaluate(s=>{const d=SEVAGO_PERMISSION_DATA.demo;if(s.reset)d.reset();if(s.stress)d.setStress(s.stress);if(s.fail!==undefined)d.setFailNext(s.fail);if(s.scenario)d.setScenario(s.scenario);if(s.role)d.setRole(s.role);},set);await settle(700);}
async function pick(dlg,terms){for(const t of terms){await dlg.locator('[data-ssd-search] input').fill(t);await settle(300);await dlg.locator('[data-ssd-row]').first().click();}await dlg.locator('[data-ssd-search] input').fill('');await settle(200);
 await dlg.locator('[data-ssd-confirm]').click();await settle(150);await dlg.locator('[data-ssd-commit]').click();await settle(700);}
try{
await test('PM-01 Quản lý bộ quyền: Shared Advanced Data Table (no placeholder), 60 Mock roles, requested columns, Tạo bộ quyền F2 + Demo Controls in the Page Header',async()=>{await fresh();await go('roles');
 assert.equal(await p.locator('.prm-workspace').getByText('Chưa triển khai').count(),0,'no placeholder');
 assert.deepEqual((await sec('roles').locator('.sevago-page-header button').allInnerTexts()).map(t=>t.replace(/\s+/g,' ').trim()),['Demo Controls','Tạo bộ quyền F2']);
 const f=await frame('roles');assert.deepEqual((await f.locator('thead th').allInnerTexts()).map(t=>t.trim()).filter(Boolean),['Mã bộ quyền','Tên bộ quyền','Mô tả','Ứng dụng','Số Action','Trạng thái','Ngày tạo','Người tạo','Thao tác']);
 assert.equal((await rows('roles')).length,60);assert.match(await f.locator('#record-summary').innerText(),/60 \/ 60/);
 const h=await f.locator('tr.record-row').first().evaluate(n=>n.getBoundingClientRect().height);assert.equal(h,36,'36px rows');
 const first=(await rows('roles'))[0];assert.equal(first.code,'PQ-SX01');assert.deepEqual(first.apps,['Thực thi sản xuất']);assert.equal(first.actionCount,56,'computed from the linked catalog');assert.equal(first.createdBy.employeeId.length>0,true);
 assert.ok(await f.locator('tr.record-row').first().locator('.multi-tags,.cell-chip').count()>0,'Multi-tag cell');assert.ok(await f.locator('tr.record-row').first().locator('.person-cell').count()>0,'Person cell');
 const counts=await store(D=>D.demo.counts());assert.deepEqual([counts.roles,counts.users,counts.titles,counts.apps,counts.hrmUsers],[60,200,60,16,12]);
 const codes=await store(D=>D.roles.map(r=>r.code));assert.equal(new Set(codes).size,codes.length,'unique codes');
 await p.screenshot({path:path.join(out,'01-roles.png')});});

await test('PM-02 Search (mã / tên), status filter, sort and pagination on the roles list',async()=>{await fresh();await go('roles');
 await api('roles',a=>a.setSearch('PQ-TU'));await settle(400);const tu=await rows('roles');assert.equal(tu.length,12);assert.ok(tu.every(r=>r.code.startsWith('PQ-TU')));
 await api('roles',a=>a.setSearch('Xem báo cáo'));await settle(400);assert.ok((await rows('roles')).some(r=>r.code==='PQ-BC01'),'search by name');
 await api('roles',a=>a.setSearch(''));await api('roles',a=>a.configure({filters:[{field:'status',op:'eq',value:'Không hoạt động'}]}));await settle(400);
 const off=await rows('roles');assert.ok(off.length>0&&off.every(r=>r.status==='Không hoạt động'),'status filter '+off.length);
 await api('roles',a=>a.configure({filters:[],sorts:[{field:'actionCount',dir:'desc'}]}));await settle(400);const sorted=await rows('roles');assert.ok(sorted[0].actionCount>=sorted.at(-1).actionCount,'sorted by Số Action');
 const f=await frame('roles');assert.equal(await f.locator('#pages button',{hasText:'2'}).count(),1,'2 pages at 50 / page');await f.locator('#pages button',{hasText:'2'}).click();await settle(400);assert.match(await f.locator('#record-summary').innerText(),/60/);
 await api('roles',a=>a.configure({sorts:[]}));});

await test('PM-03 End-to-end: Tạo → Lưu → Danh sách → Chi tiết (đúng ID, read-only) → Chỉnh sửa (mã chỉ đọc) → cập nhật danh sách → Lịch sử',async()=>{await fresh();await go('roles');
 await p.keyboard.press('F2');await p.locator('.prm-role-create [data-record-tab]').first().waitFor();await settle(700);const cp=p.locator('[data-prm-page=role-create]');
 await field(cp,'code').fill('PQ-E2E-01');await field(cp,'name').fill('Bộ quyền E2E');await field(cp,'description').fill('Tạo bởi kiểm thử end-to-end');
 await cp.locator('[data-record-tab=permissions]').click();await settle(500);await cp.locator('input[data-prm-parent="APP-01.G03"]').check();await settle(200);
 await cp.locator('[data-record-tab=general]').click();await settle(700);
 await cp.locator('[data-embedded-action=add-users]').click();let dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(300);await pick(dlg,['NV003','NV020']);
 await p.keyboard.press('F8');await settle(1500);assert.match(p.url(),/#\/apps\/system\/roles$/);
 const saved=await store(D=>D.roleByCode('PQ-E2E-01'));assert.ok(saved?.id?.startsWith('ROLE-'));assert.deepEqual(saved.users,['NV003','NV020']);assert.equal(saved.actions.length,5);
 assert.equal((await rows('roles')).length,61,'list refreshed');const row=(await rows('roles')).find(r=>r.code==='PQ-E2E-01');assert.equal(row.actionCount,5);assert.deepEqual(row.apps,['Thực thi sản xuất']);assert.equal(row.createdBy.employeeId,'NV013','Admin demo actor');
 // Chi tiết: the same 2 tabs, read-only, of the ID just created.
 await rowAction('roles','PQ-E2E-01','Xem chi tiết');await rec().locator('[data-record-tab]').first().waitFor();await settle(900);
 assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record.recordId),saved.id);
 assert.deepEqual(await rec().locator('[data-record-tab]').allInnerTexts(),['Thông tin chung','Thiết lập phân quyền']);assert.match(await rec().locator('.sevago-page-title').innerText(),/PQ-E2E-01 · Bộ quyền E2E/);
 assert.equal(await rec().locator('input[data-record-field],textarea[data-record-field]').count(),0,'read-only fields');assert.equal(await rec().locator('.sr-sticky-footer:visible').count(),0);
 assert.equal(await rec().locator('[data-embedded-action]').count(),0,'no add in read-only');assert.equal(await rec().locator('[data-record-section=users] .sr-section-heading h2').innerText(),'Người dùng\n2');
 await rec().locator('[data-record-tab=permissions]').click();await settle(600);assert.equal(await rec().locator('input[data-prm-action]').count(),5,'selected-only by default in detail');assert.equal(await rec().locator('input[data-prm-action]:disabled').count(),5,'checkboxes read-only');
 assert.ok(await rec().locator('[data-prm-scope] .ff-trigger[disabled],[data-prm-scope] [aria-disabled=true],[data-prm-scope] :disabled').count()>0,'scope read-only');
 await p.screenshot({path:path.join(out,'03-detail.png')});
 // Chỉnh sửa (F4): loads the same role; code read-only; change name + one more action + scope.
 await p.keyboard.press('F4');await settle(900);assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record.mode),'edit');
 await rec().locator('[data-record-tab=general]').click();await settle(500);assert.equal(await rec().locator('input[data-record-field=code]').count(),0,'Mã bộ quyền read-only in edit');assert.match(await rec().locator('[data-read-field=code],.sr-form-grid').first().innerText(),/PQ-E2E-01/);
 await field(rec(),'name').fill('Bộ quyền E2E (đã sửa)');await rec().locator('[data-record-tab=permissions]').click();await settle(500);
 await rec().locator('input[data-prm-action="APP-01.G02.R01.A01"]').check().catch(async()=>{await rec().locator('[data-prm-app="APP-01"]').click();await settle(200);await rec().locator('input[data-prm-action="APP-01.G02.R01.A01"]').check();});await settle(200);
 await p.keyboard.press('F8');await settle(1500);assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record.mode),'view','back to Chi tiết after save');
 const upd=await store(D=>D.roleByCode('PQ-E2E-01'));assert.equal(upd.id,saved.id,'same ID');assert.equal(upd.name,'Bộ quyền E2E (đã sửa)');assert.equal(upd.actions.length,6);assert.equal(upd.code,'PQ-E2E-01');
 await rec().locator('[data-record-action=history]').click();const hd=p.locator('.sevago-record-dialog[open]');await hd.waitFor();await settle(1500);
 const hf=await hd.locator('iframe').elementHandle().then(h=>h.contentFrame());const hist=await hf.locator('tr.record-row').allInnerTexts();assert.equal(hist.length,2);assert.match(hist[0],/Cập nhật bộ quyền/);assert.match(hist[0],/Action: \+1/);assert.match(hist[1],/Tạo bộ quyền/);
 await p.screenshot({path:path.join(out,'03-history.png')});await hd.locator('[data-record-confirm]').click();await settle(400);
 await rec().locator('.sevago-page-header button[aria-label="Quay lại danh sách"]').click();await settle(1200);
 const listed=(await rows('roles')).find(r=>r.code==='PQ-E2E-01');assert.equal(listed.name,'Bộ quyền E2E (đã sửa)');assert.equal(listed.actionCount,6,'list updated');});

await test('PM-04 Lịch sử and Chỉnh sửa from the row actions; Hủy in edit returns without saving',async()=>{await fresh();await go('roles');
 await rowAction('roles','PQ-SX01','Lịch sử');const hd=p.locator('.sevago-record-dialog[open]');await hd.waitFor();await settle(1500);assert.match(await hd.locator('h2').first().innerText(),/Lịch sử · PQ-SX01/);
 const hf=await hd.locator('iframe').elementHandle().then(h=>h.contentFrame());assert.ok(await hf.locator('tr.record-row').count()>=1);await hd.locator('[data-record-confirm]').click();await settle(300);
 await rowAction('roles','PQ-SX02','Chỉnh sửa');await rec().locator('[data-record-tab]').first().waitFor();await settle(800);assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record.mode),'edit');
 assert.equal(await field(rec(),'name').inputValue(),'Điều phối túi','edit loads the selected role');await field(rec(),'name').fill('Không lưu');
 await rec().locator('[data-record-cancel]').click();const dlg=p.locator('.sevago-record-dialog[open]');await dlg.waitFor();await dlg.locator('[data-record-confirm]').click();await settle(1000);
 assert.equal((await store(D=>D.roleByCode('PQ-SX02'))).name,'Điều phối túi','nothing saved');assert.equal(await rec().isHidden(),true,'back to the list');});

await test('PM-05 Xóa (rule Demo): disabled with a reason while assigned; an unassigned role is deleted after confirmation',async()=>{await fresh();await go('roles');
 const f=await frame('roles');await api('roles',a=>a.setSearch('PQ-SX01'));await settle(400);const row=f.locator('tr.record-row').first();await row.hover();await row.locator('[data-row-more]').click();await settle(200);
 const del=f.locator('[role=menuitem]',{hasText:'Xóa'}).first();assert.equal(await del.getAttribute('aria-disabled'),'true','assigned role cannot be deleted');await p.keyboard.press('Escape');
 const free=await store(D=>D.roles.find(r=>!r.users.length&&!r.titles.length)?.code);assert.ok(free,'an unassigned seed role exists');
 await rowAction('roles',free,'Xóa');const dlg=p.locator('.sevago-record-dialog[open]');await dlg.waitFor();assert.match(await dlg.innerText(),new RegExp('Xóa bộ quyền '+free));await dlg.locator('[data-record-confirm]').click();await settle(900);
 assert.equal(await store((D,c)=>D.roleByCode(c),free),null);await api('roles',a=>a.setSearch(''));await settle(300);assert.equal((await rows('roles')).length,59);});

await test('PM-06 Người dùng: 200 users (12 from the HRM Mock), columns, Thiết lập bộ quyền with the Common Selection Dialog → saved → reflected in the role detail',async()=>{await fresh();await go('users');
 const f=await frame('users');assert.deepEqual((await f.locator('thead th').allInnerTexts()).map(t=>t.trim()).filter(Boolean),['MSNV','Họ và tên','Phòng ban','Chức danh','Tình trạng nhân sự','Trạng thái tài khoản','Bộ quyền được gán','Số bộ quyền','Thao tác']);
 const all=await rows('users');assert.equal(all.length,200);const hrm=all.find(u=>u.code==='NV008');assert.equal(hrm.hrStatus,'Đã nghỉ việc','HRM Mock resign date');assert.equal(hrm.status,'Không hoạt động');
 await rowAction('users','NV150','Thiết lập bộ quyền');const r=p.locator('[data-prm-page=users] .prm-detail');await r.locator('[data-record-section]').first().waitFor();await settle(900);
 assert.match(await r.locator('.sevago-page-title').innerText(),/Thiết lập bộ quyền · NV150/);const before=(await store(D=>D.rolesOfUser('NV150').map(x=>x.code))).length;
 await r.locator('[data-embedded-action=add-roles]').click();const dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(400);assert.equal(await dlg.locator('.ssd-pane').count(),2,'dual panel');
 await dlg.locator('[data-ssd-search] input').fill('PQ-BC01');await settle(300);await dlg.locator('[data-ssd-row]').first().click();await dlg.locator('[data-ssd-search] input').fill('PQ-DS05');await settle(300);await dlg.locator('[data-ssd-row]').first().click();
 await dlg.locator('[data-ssd-search] input').fill('');await settle(300);assert.equal(await dlg.locator('[data-ssd-count]').innerText(),'Đã chọn ('+(before+2)+')','selection kept across search');
 await dlg.locator('[data-ssd-confirm]').click();await settle(150);await dlg.locator('[data-ssd-commit]').click();await settle(700);
 await p.keyboard.press('F8');await settle(1400);const codes=await store(D=>D.rolesOfUser('NV150').map(x=>x.code));assert.ok(codes.includes('PQ-BC01')&&codes.includes('PQ-DS05'));assert.equal(codes.length,before+2);
 assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('users').snapshot().record.mode),'view');await p.screenshot({path:path.join(out,'06-user.png')});
 await r.locator('.sevago-page-header button[aria-label="Quay lại danh sách"]').click();await settle(1000);assert.equal((await rows('users')).find(u=>u.code==='NV150').roleCount,before+2,'users list updated');
 await go('roles');await rowAction('roles','PQ-DS05','Xem chi tiết');await rec().locator('[data-record-section=users]').waitFor();await settle(1200);
 const uf=await rec().locator('[data-record-section=users] iframe').elementHandle().then(h=>h.contentFrame());assert.ok((await uf.locator('tr.record-row').allInnerTexts()).some(t=>t.includes('NV150')),'role detail lists the user');
 const hist=await store(D=>D.history(D.roleByCode('PQ-DS05').id)[0]);assert.equal(hist.action,'Gán người dùng');});

await test('PM-07 Chức danh: 60 titles, Thiết lập quyền shows the title and its roles; bulk assignment updates the count and the role',async()=>{await fresh();await go('titles');
 const f=await frame('titles');assert.deepEqual((await f.locator('thead th').allInnerTexts()).map(t=>t.trim()).filter(Boolean),['Mã chức danh','Tên chức danh','Phòng ban','Chức vụ','Trạng thái','Số bộ quyền được giao','Số người dùng','Thao tác']);
 assert.equal((await rows('titles')).length,60);const t=(await rows('titles')).find(x=>x.code==='CD-45');
 await rowAction('titles','CD-45','Thiết lập quyền');const r=p.locator('[data-prm-page=titles] .prm-detail');await r.locator('[data-record-section=roles]').waitFor();await settle(1000);
 assert.deepEqual(await r.locator('.sr-section-heading h2').evaluateAll(n=>n.map(x=>x.firstChild.textContent.trim())),['Thông tin chức danh','Bộ quyền được giao','Người dùng thuộc chức danh']);
 assert.match(await r.locator('[data-record-section=info]').innerText(),/Chuyên viên phân quyền/);
 await r.locator('[data-embedded-action=add-roles]').click();const dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(400);
 await dlg.locator('[data-ssd-search] input').fill('PQ-TU');await settle(300);await dlg.locator('[data-ssd-all]').check();await settle(200);await dlg.locator('[data-ssd-search] input').fill('');await settle(200);
 await dlg.locator('[data-ssd-confirm]').click();await settle(150);assert.match(await dlg.locator('[data-ssd-info]').innerText(),/Chức danh sẽ được giao \d+ bộ quyền \(thêm 12/);await dlg.locator('[data-ssd-commit]').click();await settle(800);
 await p.keyboard.press('F8');await settle(1400);await r.locator('.sevago-page-header button[aria-label="Quay lại danh sách"]').click();await settle(1000);
 const after=(await rows('titles')).find(x=>x.code==='CD-45');assert.equal(after.roleCount,t.roleCount+12);assert.ok((await store(D=>D.roleByCode('PQ-TU01'))).titles.includes('CD-45'));});

await test('PM-08 Demo Controls roles: Read-only hides Tạo / Chỉnh sửa / Xóa / Thiết lập; Restricted → No Permission on every page; Admin restores everything',async()=>{await fresh();await go('roles');
 await sec('roles').locator('[data-prm-controls]').click();const dlg=p.locator('.sevago-record-dialog[open]');await dlg.waitFor();assert.match(await dlg.innerText(),/60 bộ quyền · 200 người dùng · 60 chức danh · 16 ứng dụng · 56 action/);
 await dlg.locator('[data-modal-close]').first().click();await settle(300);
 await demo({role:'readonly'});assert.equal(await sec('roles').locator('[data-prm-create]:visible').count(),0,'no create button');
 const f=await frame('roles');await api('roles',a=>a.setSearch('PQ-SX01'));await settle(400);const row=f.locator('tr.record-row').first();await row.hover();
 const direct=(await row.locator('[data-row-action]').evaluateAll(n=>n.map(x=>x.getAttribute('aria-label')))).map(t=>t.replace(/\s\S+$/,'').trim());
 if(await row.locator('[data-row-more]').count()){await row.locator('[data-row-more]').click();await settle(200);}
 const items=[...direct,...(await f.locator('[role=menuitem]').allInnerTexts()).map(t=>t.trim())];assert.ok(items.includes('Lịch sử')&&!items.some(t=>/Chỉnh sửa|Xóa/.test(t)),'menu '+items);await p.keyboard.press('Escape');
 await rowAction('roles','PQ-SX01','Xem chi tiết');await rec().locator('[data-record-tab]').first().waitFor();await settle(800);assert.equal(await rec().locator('[data-record-action=edit],[data-record-action=delete]').count(),0);assert.equal(await rec().locator('[data-record-action=history]').count(),1);
 await rec().locator('.sevago-page-header button[aria-label="Quay lại danh sách"]').click();await settle(600);
 await go('users');await rowAction('users','NV150','Xem chi tiết');await settle(900);assert.equal(await sec('users').locator('[data-record-action=edit]').count(),0,'no Thiết lập for Read-only');
 await demo({role:'restricted'});for(const page of ['users','titles','roles']){await go(page);assert.equal(await sec(page).locator('.prm-state').getAttribute('data-state'),'denied',page);assert.match(await sec(page).locator('.prm-state').innerText(),/không có quyền/i);}
 await p.screenshot({path:path.join(out,'08-denied.png')});await p.goto(URL+'/#/apps/system/role-create');await settle(1200);assert.match(await p.locator('[data-prm-page=role-create]').innerText(),/Không có quyền/);
 await demo({role:'admin'});await go('roles');assert.equal(await sec('roles').locator('[data-prm-create]:visible').count(),1);assert.equal(await sec('roles').locator('.prm-state').isHidden(),true);});

await test('PM-09 Test states: Empty, Loading, API Error (+ Thử lại), Validation Error and Save Error on save keep the draft',async()=>{await fresh();await go('roles');
 await demo({scenario:'empty'});assert.equal((await rows('roles')).length,0);const f=await frame('roles');assert.equal(await f.locator('#grid-state').isVisible(),true,'shared empty state');
 await demo({scenario:'loading'});assert.equal(await sec('roles').locator('.prm-state').getAttribute('data-state'),'loading');
 await demo({scenario:'error'});assert.equal(await sec('roles').locator('.prm-state').getAttribute('data-state'),'error');await sec('roles').locator('[data-prm-retry]').click();await settle(900);assert.equal((await rows('roles')).length,60,'retry restores');
 await demo({fail:'validation'});await rowAction('roles','PQ-BC01','Chỉnh sửa');await rec().locator('[data-record-tab]').first().waitFor();await settle(800);await field(rec(),'name').fill('Xem báo cáo (sửa)');
 await p.keyboard.press('F8');await settle(1200);assert.match(await rec().locator('[data-field-error=name]').innerText(),/máy chủ từ chối/);assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record.mode),'edit');
 await demo({fail:'save'});await p.keyboard.press('F8');await settle(1200);assert.match(await rec().locator('.sr-feedback').innerText(),/lỗi 500/);assert.equal(await field(rec(),'name').inputValue(),'Xem báo cáo (sửa)','draft kept');
 await p.keyboard.press('F8');await settle(1400);assert.equal((await store(D=>D.roleByCode('PQ-BC01'))).name,'Xem báo cáo (sửa)','next save succeeds');});

await test('PM-10 Stress: 2.000 users (list + dialog), catalog > 1.000 Synthetic Mock actions in the builder, same-name roles with different codes',async()=>{await fresh();await go('users');
 await demo({stress:{users2000:true,bigCatalog:true,dupNames:true}});assert.equal((await rows('users')).length,2000);const f=await frame('users');assert.match(await f.locator('#record-summary').innerText(),/2[.,]?000/);
 const t0=Date.now();await api('users',a=>a.setSearch('Synthetic'));await settle(300);assert.equal((await rows('users')).length,1800);assert.ok(Date.now()-t0<3000,'search time '+(Date.now()-t0));await api('users',a=>a.setSearch(''));
 assert.ok(await store(D=>D.catalogSize)>1000,'> 1.000 actions');
 await go('roles');assert.equal((await rows('roles')).length,66);const dup=(await rows('roles')).filter(r=>r.name==='Quản lý sản xuất');assert.ok(dup.length>=4&&new Set(dup.map(r=>r.code)).size===dup.length,'same name, distinct codes');
 await p.keyboard.press('F2');await p.locator('.prm-role-create [data-record-tab]').first().waitFor();await settle(700);const cp=p.locator('[data-prm-page=role-create]');
 await cp.locator('[data-record-tab=permissions]').click();await settle(500);await cp.locator('[data-prm-app="APP-13"]').click();await settle(400);assert.match(await cp.locator('[data-prm-app-count]').innerText(),/0 \/ 170 action/);assert.match(await cp.locator('.prm-groups').innerText(),/Synthetic Mock/);
 await cp.locator('[data-record-tab=general]').click();await settle(600);await cp.locator('[data-embedded-action=add-users]').click();const dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(500);assert.equal(await p.evaluate(()=>SEVAGO_SELECTION_DIALOG.inspect().visible),2000);
 await p.screenshot({path:path.join(out,'10-stress-dialog.png')});await dlg.locator('[data-ssd-cancel]').click();await settle(300);
 await demo({stress:{users2000:false,bigCatalog:false,dupNames:false}});assert.equal(await store(D=>D.USERS.length),200);});

await test('PM-11 Mock data persists across pages and modules; module pages keep their state; no "Chưa triển khai" in the module',async()=>{await fresh();await go('roles');
 await p.evaluate(()=>SEVAGO_PERMISSION_DATA.demo.setRole('admin'));await rowAction('roles','PQ-SX01','Xem chi tiết');await rec().locator('[data-record-tab]').first().waitFor();await settle(600);
 await p.goto(URL+'/#/apps/component/master-table-demo');await settle(1200);await p.goto(URL+'/#/apps/system/roles');await settle(1200);
 assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_MODULE.page('roles').snapshot().record?.recordId),await store(D=>D.roleByCode('PQ-SX01').id),'open record kept on module switch');
 for(const page of ['users','titles','roles'])await go(page);assert.equal(await p.locator('.prm-workspace').getByText('Chưa triển khai').count(),0);
 for(const w of [1024,1280]){await p.setViewportSize({width:w,height:700});await settle(500);const o=await p.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);assert.ok(o<=0,'no horizontal overflow at '+w);}});
}finally{fs.writeFileSync(path.join(out,'permission-module-results.json'),JSON.stringify({url:URL,date:new Date().toISOString(),results},null,1));await browser.close();
 const failed=results.filter(r=>r.status==='FAIL').length;console.log(`\n${results.length-failed}/${results.length} PASS`);process.exitCode=failed?1:0;}
})();
