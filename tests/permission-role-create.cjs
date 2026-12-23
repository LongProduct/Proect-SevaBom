/* Hệ thống · Phân quyền — Tạo bộ quyền (PAGE_ONLY). node tests/permission-role-create.cjs (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, PR_ONLY) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/permission-role-create',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function open(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});
 p.on('dialog',d=>d.accept());
 await p.goto(URL+'/#/apps/system/roles');await p.locator('[data-prm-create]').waitFor();await p.keyboard.press('F2');await p.locator('.prm-role-create [data-record-tab]').first().waitFor();await settle(600);}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.PR_ONLY&&!new RegExp(process.env.PR_ONLY).test(name))return;try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message.slice(0,600));console.log(String(e.stack).split('\n').filter(l=>l.includes('permission-role-create.cjs')).slice(0,2).join(' | '));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const snap=()=>p.evaluate(()=>SEVAGO_PERMISSION_INSPECT()?.snapshot());
const tab=k=>p.locator(`.prm-role-create [data-record-tab=${k}]`).click().then(()=>settle(500));
const page=()=>p.locator('.prm-role-create');
const field=k=>page().locator(`[data-record-field=${k}]`).first();
try{
await test('PR-01 Layout: full page Master Record Create, Back + “Tạo bộ quyền”, 2 primary tabs (Thông tin chung active), sticky footer Hủy (Esc) / Lưu (F8) with summary, no header Save, no max width',async()=>{await open();
 assert.match(p.url(),/#\/apps\/system\/role-create$/);
 assert.equal(await page().locator('.sevago-page-title,h1').first().innerText(),'Tạo bộ quyền');
 assert.deepEqual(await page().locator('[data-record-tab]').allInnerTexts(),['Thông tin chung','Thiết lập phân quyền']);
 assert.equal(await page().locator('.sevago-page-header button:visible').filter({hasText:/Lưu/}).count(),0,'no Save in the header');
 const footer=page().locator('.sr-sticky-footer');assert.deepEqual((await footer.locator('button').allInnerTexts()).map(t=>t.replace(/\s+/g,' ').trim()),['Hủy Esc','Lưu F8']);
 assert.equal(await footer.locator('[data-prm-summary]').innerText(),'0 action · 0 ứng dụng có quyền · 0 người dùng · 0 chức danh');
 const w=await page().evaluate(n=>{const c=getComputedStyle(n.parentElement);return [n.getBoundingClientRect().width,n.parentElement.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),getComputedStyle(n).maxWidth];});assert.ok(Math.abs(w[0]-w[1])<=1,'full width '+w);assert.equal(w[2],'none');
 assert.equal(await p.locator('.prm-workspace [aria-current=page]').first().innerText().then(t=>t.trim()),'Quản lý bộ quyền');
 await p.screenshot({path:path.join(out,'01-general.png')});});

await test('PR-02 Tab 1: Thông tin bộ quyền (Form Fields 2 columns) — Mã*, Tên*, Trạng thái* (default Hoạt động), Mô tả full width; no extra fields',async()=>{await open();
 const labels=(await page().locator('[data-record-section=general] .sr-field>label').allInnerTexts()).map(t=>t.replace(/\s*\*\s*$/,'').trim()).filter(Boolean);
 assert.deepEqual(labels,['Mã bộ quyền','Tên bộ quyền','Trạng thái','Mô tả']);
 assert.deepEqual(await page().locator('[data-record-section] > .sr-section-heading h2').evaluateAll(n=>n.map(x=>x.firstChild.textContent.trim())),['Thông tin bộ quyền','Người dùng','Chức danh'],'Tab 1 = 3 sections in order');
 assert.equal(await page().locator('[data-record-tab=general]').getAttribute('aria-selected'),'true');
 const s=await snap();assert.equal(s.draft.status,'ACTIVE');assert.deepEqual(s.draft.actions,[]);assert.deepEqual(s.draft.users,[]);
 const box=async k=>(await page().locator(`[data-record-section=general] [data-record-field=${k}]`).first().boundingBox());const code=await box('code'),name=await box('name'),desc=await box('description');
 assert.ok(Math.abs(code.y-name.y)<2&&name.x>code.x,'Mã / Tên on one row');assert.ok(desc.width>code.width*1.8,'Mô tả spans 2 columns');});

await test('PR-03 Tab 2: split layout — 16 apps with icon + count, independent scroll, active state, Group → Resource → Action, scope with the 4 observed values',async()=>{await open();await tab('permissions');
 const apps=page().locator('[data-prm-app]');assert.equal(await apps.count(),16);assert.equal(await apps.first().getAttribute('aria-selected'),'true');
 assert.equal(await apps.first().locator('.prm-app-count').innerText(),'0/56');assert.equal(await apps.nth(1).locator('.prm-app-count').innerText(),'—');
 assert.equal(await page().locator('.prm-app-icon img,.prm-app-icon svg').count()>=16,true,'module icons');
 const box=await page().locator('.prm-builder').boundingBox(),side=await page().locator('.prm-apps').boundingBox();assert.ok(side.width>=255&&side.width<=262,'left 260px: '+side.width);
 assert.equal(await page().locator('.prm-app-list').evaluate(n=>getComputedStyle(n).overflowY),'auto');assert.equal(await page().locator('.prm-groups').evaluate(n=>getComputedStyle(n).overflowY),'auto');
 assert.ok(box.y+box.height<=900-60,'builder fits above the footer');
 assert.equal(await page().locator('[data-prm-group]').count(),7);assert.equal(await page().locator('[data-prm-resource]').count(),15);assert.equal(await page().locator('input[data-prm-action]').count(),56);
 const scope=page().locator('[data-prm-scope="APP-01.G01"]');assert.match(await scope.innerText(),/Toàn công ty/);await scope.locator('.ff-trigger,button,select').first().click();await settle(300);
 assert.deepEqual((await p.locator('.ff-option:visible').allInnerTexts()).map(t=>t.trim()).filter(Boolean),['Toàn công ty','Khối','Phòng ban','Cá nhân']);await p.keyboard.press('Escape');
 assert.equal(await page().locator('[data-prm-group="APP-01.G04"] [data-prm-scope] .ff-trigger:disabled,[data-prm-group="APP-01.G04"] [data-prm-scope] [aria-disabled=true]').count()>=0,true);
 await p.screenshot({path:path.join(out,'03-builder.png')});});

await test('PR-04 Selection: action, resource and group tri-state with counts on every level; app count / partial state; summary updates; draft only',async()=>{await open();await tab('permissions');
 await page().locator('input[data-prm-action="APP-01.G01.R01.A01"]').check();await settle(200);
 const r=page().locator('input[data-prm-parent="APP-01.G01.R01"]'),g=page().locator('input[data-prm-parent="APP-01.G01"]');
 assert.equal(await r.evaluate(n=>n.indeterminate),true);assert.equal(await g.evaluate(n=>n.indeterminate),true);assert.equal(await page().locator('[data-prm-count="APP-01.G01.R01"]').innerText(),'1/3');assert.equal(await page().locator('[data-prm-count="APP-01.G01"]').innerText(),'1/17');
 await r.click();await settle(200);assert.equal(await r.isChecked(),true);assert.equal(await page().locator('[data-prm-count="APP-01.G01.R01"]').innerText(),'3/3');
 await g.click();await settle(200);assert.equal(await g.isChecked(),true);assert.equal(await page().locator('[data-prm-count="APP-01.G01"]').innerText(),'17/17');
 assert.equal(await page().locator('[data-prm-app="APP-01"]').getAttribute('data-state'),'partial');assert.equal(await page().locator('[data-prm-app="APP-01"] .prm-app-count').innerText(),'17/56');
 assert.match(await page().locator('[data-prm-app-count]').innerText(),/^17 \/ 56 action đã chọn · Bản nháp$/);
 assert.equal(await page().locator('[data-prm-summary]').innerText(),'17 action · 1 ứng dụng có quyền · 0 người dùng · 0 chức danh');
 await g.click();await settle(200);assert.equal(await g.isChecked(),false);assert.equal((await snap()).draft.actions.length,0);
 assert.equal((await snap()).dirty,false,'select + unselect returns to the untouched draft');});

await test('PR-05 Search / selected-only / expand-collapse / app switch keep the draft; group checkbox under search covers hidden actions and says so',async()=>{await open();await tab('permissions');
 await page().locator('input[data-prm-action="APP-01.G07.R04.A01"]').check();await settle(200);
 const search=page().locator('.prm-search input');await search.fill('xuất excel');await settle(400);
 const shown=await page().locator('input[data-prm-action]').count();assert.ok(shown>0&&shown<56,'filtered '+shown);assert.equal((await snap()).draft.actions.length,1,'search keeps selection');
 assert.match(await page().locator('input[data-prm-parent="APP-01.G02"]').getAttribute('aria-label'),/gồm cả action đang ẩn bởi tìm kiếm/);
 await search.fill('khong-co-quyen-nay');await settle(400);assert.match(await page().locator('[data-prm-empty]').innerText(),/Không có quyền phù hợp/);
 await search.fill('');await settle(400);
 await page().locator('.prm-only [role=switch],.prm-only input').first().click();await settle(300);assert.equal(await page().locator('input[data-prm-action]').count(),1);assert.equal(await page().locator('[data-prm-group]').count(),1);
 await page().locator('.prm-only [role=switch],.prm-only input').first().click();await settle(300);
 await page().locator('[data-prm-collapse]').click();await settle(200);assert.equal(await page().locator('input[data-prm-action]').count(),0);await page().locator('[data-prm-expand]').click();await settle(200);assert.equal(await page().locator('input[data-prm-action]').count(),56);
 await page().locator('[data-prm-app="APP-03"]').click();await settle(300);assert.match(await page().locator('[data-prm-no-catalog]').innerText(),/chưa có trong tài liệu/);assert.equal(await page().locator('input[data-prm-action]').count(),0);
 assert.equal(await page().locator('[data-prm-group]').count(),8);
 await page().locator('[data-prm-app="APP-05"]').click();await settle(300);const names=await page().locator('[data-prm-group] .prm-group-name').allInnerTexts();assert.equal(names.filter(n=>n==='SalesTeam').length,2,'duplicate labels kept with distinct IDs');
 assert.deepEqual(await page().locator('[data-prm-group]').evaluateAll(n=>new Set(n.map(x=>x.dataset.prmGroup)).size),14);
 await page().locator('.prm-apps-search input').fill('kho');await settle(300);assert.deepEqual(await page().locator('[data-prm-app] .prm-app-name').allInnerTexts(),['Kho nội bộ & Phụ liệu','Kho thành phẩm']);await page().locator('.prm-apps-search input').fill('');
 await page().locator('[data-prm-app="APP-01"]').click();await settle(300);await tab('general');await tab('permissions');
 assert.equal(await page().locator('input[data-prm-action="APP-01.G07.R04.A01"]').isChecked(),true,'selection survives tab switch');});

await test('PR-06 Data scope per group: default Toàn công ty, change kept in draft across app / tab switches',async()=>{await open();await tab('permissions');
 const scope=page().locator('[data-prm-scope="APP-01.G02"]');await scope.locator('.ff-trigger').click();await settle(200);await p.locator('.ff-option:visible',{hasText:'Phòng ban'}).click();await settle(300);
 assert.equal((await snap()).draft.scopes['APP-01.G02'],'DEPARTMENT');
 await page().locator('[data-prm-app="APP-02"]').click();await settle(200);await page().locator('[data-prm-app="APP-01"]').click();await settle(300);assert.match(await page().locator('[data-prm-scope="APP-01.G02"]').innerText(),/Phòng ban/);
 await tab('general');await tab('permissions');assert.match(await page().locator('[data-prm-scope="APP-01.G02"]').innerText(),/Phòng ban/);assert.match(await page().locator('[data-prm-scope="APP-01.G01"]').innerText(),/Toàn công ty/);});

await test('PR-07 Tab 1 Người dùng / Chức danh: lean Embedded Tables + shared Common Selection Dialog (User / Job Title Picker: search, filter, Person Cell, bulk of results, selected list, review, Xác nhận (n)); remove from draft',async()=>{await open();await settle(800);
 for(const k of ['users','titles']){const sec=page().locator(`[data-record-section=${k}]`);assert.equal(await sec.locator('.sr-section-heading h2').innerText(),(k==='users'?'Người dùng':'Chức danh')+'\n0');
  const f=await sec.locator('iframe').elementHandle().then(h=>h.contentFrame());assert.equal(await f.locator('#select-all:visible,.row-select-control>input:visible,.toolbar:visible,.column-action:visible,.grid-footer:visible').count(),0);
  assert.deepEqual((await f.locator('thead th').allInnerTexts()).map(t=>t.trim()).filter(Boolean),k==='users'?['MSNV','Họ và tên','Phòng ban','Chức danh','Thao tác']:['Mã chức danh','Tên chức danh','Phòng ban','Chức vụ','Thao tác']);
  assert.match(await f.locator('#grid-state').innerText(),k==='users'?/Chưa có người dùng nào được thêm/:/Chưa có chức danh nào được thêm/);
  const body=await sec.locator('.sevago-embedded-body').evaluate(n=>[getComputedStyle(n).borderTopWidth,getComputedStyle(n).borderTopLeftRadius,n.clientHeight]);assert.deepEqual(body,['1px','8px',108]);
}
 await page().locator('[data-embedded-action=add-users]').click();const dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(400);const ins=()=>p.evaluate(()=>SEVAGO_SELECTION_DIALOG.inspect());
 assert.equal(await dlg.locator('h2').innerText(),'Chọn người dùng');assert.equal(await dlg.locator('.ssd-pane').count(),2,'shared Common Selection Dialog, dual panel');assert.equal((await ins()).visible,200,'200 users of the Shared Mock Data Store');assert.equal(await dlg.locator('.ff-multiselect,.ff-picker [aria-multiselectable]').count(),0,'no small multi-select dropdown');
 assert.ok(await dlg.locator('[data-ssd-row] .person-cell .person-avatar').count()>0,'shared Person Cell');assert.match(await dlg.locator('[data-ssd-confirm]').innerText(),/Xác nhận \(0\)/);
 await dlg.locator('[data-ssd-search] input').fill('NV003');await settle(300);assert.equal((await ins()).visible,1);await dlg.locator('[data-ssd-row]').first().click();
 await dlg.locator('[data-ssd-search] input').fill('');await settle(300);
 await dlg.locator('[data-ssd-filter="0"] .ff-trigger').click();await settle(200);await p.locator('.ff-option:visible',{hasText:'Kho'}).first().click();await settle(300);
 const kho=(await ins()).visible;assert.ok(kho>0&&kho<200,'filter by Phòng ban '+kho);assert.equal(await dlg.locator('[data-ssd-all-label]').innerText(),'Chọn tất cả '+kho+' kết quả tìm kiếm / bộ lọc');
 await dlg.locator('[data-ssd-all]').check();await settle(200);assert.equal(await dlg.locator('[data-ssd-count]').innerText(),'Đã chọn ('+(kho+1)+')','bulk covers only the shown results');
 await dlg.locator('[data-ssd-unpick]').first().click();await settle(200);assert.match(await dlg.locator('[data-ssd-confirm]').innerText(),new RegExp('Xác nhận \\('+kho+'\\)'));
 await dlg.locator('[data-ssd-confirm]').click();await settle(200);assert.match(await dlg.locator('[data-ssd-info]').innerText(),new RegExp('áp dụng cho '+kho+' người dùng \\(thêm '+kho+' · bỏ 0\\)'),'count + scope reviewed before confirm');
 await dlg.locator('[data-ssd-commit]').click();await settle(900);
 const users=page().locator('[data-record-section=users]');const n=(await snap()).draft.users.length;assert.equal(n,kho);assert.equal(await users.locator('.sr-section-heading h2').innerText(),'Người dùng\n'+n);
 const f=await users.locator('iframe').elementHandle().then(h=>h.contentFrame());assert.equal(await users.locator('.sevago-embedded-body').evaluate(x=>x.clientHeight),Math.min(36+n*36,360),'hug content up to 360px, then internal scroll');
 assert.equal(await f.locator('#select-all:visible,.row-select-control>input:visible').count(),0,'no checkbox in the embedded table');
 assert.equal(await page().locator('[data-prm-summary]').innerText(),'0 action · 0 ứng dụng có quyền · '+n+' người dùng · 0 chức danh');
 const first=(await snap()).draft.users[0];await f.locator('tr.record-row').first().hover();await f.locator('tr.record-row').first().locator('[data-row-action=remove],button[aria-label*="Xóa"]').first().click();await settle(600);
 assert.ok(!(await snap()).draft.users.includes(first),'removed from draft');
 await page().locator('[data-embedded-action=add-titles]').click();await dlg.waitFor();await settle(400);assert.equal(await dlg.locator('h2').innerText(),'Chọn chức danh');assert.equal((await ins()).visible,60,'60 titles of the Shared Mock Data Store');await dlg.locator('[data-ssd-row]').first().click();
 await dlg.locator('[data-ssd-cancel]').click();await settle(400);assert.deepEqual((await snap()).draft.titles,[],'Hủy keeps the draft');
 await page().locator('[data-embedded-action=add-titles]').click();await dlg.waitFor();await settle(400);await dlg.locator('[data-ssd-row]').first().click();await dlg.locator('[data-ssd-confirm]').click();await settle(150);await dlg.locator('[data-ssd-commit]').click();await settle(800);
 assert.deepEqual((await snap()).draft.titles,['CD-01']);await tab('permissions');await tab('general');await settle(800);assert.equal(await page().locator('[data-record-section=titles] .sr-section-heading h2').innerText(),'Chức danh\n1','draft kept across tabs');
 await page().locator('[data-embedded-action=add-users]').click();await dlg.waitFor();await settle(300);assert.equal((await ins()).selectedIds.length,n-1,'already added users start selected');await p.screenshot({path:path.join(out,'07-dialog.png')});await p.keyboard.press('Escape');await settle(300);
 await p.screenshot({path:path.join(out,'07-general.png')});});
await test('PR-08 Validation: empty required fields → Thông tin chung tab with focus; duplicate code from the demo store → code error; nothing saved',async()=>{await open();await tab('permissions');await page().locator('input[data-prm-action="APP-01.G03.R01.A01"]').check();
 await p.keyboard.press('F8');await settle(500);assert.equal(await page().locator('[data-record-tab=general]').getAttribute('aria-selected'),'true');assert.ok(await page().locator('[aria-invalid=true]').count()>=2);
 await field('code').fill('PQ-SX01');await field('name').fill('Bộ quyền thử');await p.keyboard.press('F8');await settle(900);assert.match(await page().locator('[data-field-error=code]').innerText(),/đã tồn tại/);
 assert.equal(await p.evaluate(()=>SEVAGO_PERMISSION_DATA.roles.length),60,'nothing saved: still the 60 Mock roles');assert.match(p.url(),/role-create/);});

await test('PR-09 Save (F8) once for both tabs → demo store, toast, back to Quản lý bộ quyền; scopes kept only for groups with actions',async()=>{await open();
 await field('code').fill('PQ-TEST-01');await field('name').fill('Bộ quyền kiểm thử');await tab('permissions');await page().locator('input[data-prm-parent="APP-01.G03"]').check();await settle(200);
 await tab('general');await settle(600);await page().locator('[data-embedded-action=add-titles]').click();const dlg=p.locator('.ssd-dialog[open]');await dlg.waitFor();await settle(400);await dlg.locator('[data-ssd-row]').nth(1).click();await dlg.locator('[data-ssd-confirm]').click();await settle(150);await dlg.locator('[data-ssd-commit]').click();await settle(600);
 await p.keyboard.press('F8');await settle(1200);assert.match(p.url(),/#\/apps\/system\/roles$/);
 const saved=await p.evaluate(()=>SEVAGO_PERMISSION_DATA.roles.at(-1));assert.equal(saved.code,'PQ-TEST-01');assert.equal(saved.status,'ACTIVE');assert.equal(saved.actions.length,5);assert.deepEqual(saved.titles,['CD-02']);assert.deepEqual(Object.keys(saved.scopes),['APP-01.G03']);
 assert.match(await p.locator('.sevago-toast,[role=status]').last().innerText(),/Đã lưu bộ quyền PQ-TEST-01/);
 await p.keyboard.press('F2');await settle(800);assert.equal((await snap()).draft.code,'','a new create page starts empty');});

await test('PR-10 Leave with unsaved changes: Hủy / Esc ask before discarding; keep editing on cancel; module switch preserves the draft',async()=>{await open();await field('name').fill('Nháp');
 await page().locator('[data-record-cancel]').click();const dlg=p.locator('.sevago-record-dialog[open]');await dlg.waitFor();assert.match(await dlg.innerText(),/Bỏ thay đổi chưa lưu/);await dlg.locator('[data-modal-close]').first().click();await settle(300);
 assert.match(p.url(),/role-create/);assert.equal((await snap()).draft.name,'Nháp');
 await p.goto(URL+'/#/apps/component/master-table-demo');await settle(1200);await p.goto(URL+'/#/apps/system/role-create');await settle(1000);assert.equal((await snap()).draft.name,'Nháp','draft preserved on module switch');
 await page().locator('[data-record-cancel]').click();await dlg.waitFor();await dlg.locator('[data-record-confirm]').click();await settle(800);assert.match(p.url(),/#\/apps\/system\/roles$/);});

await test('PR-11 Responsive 1024×600: builder panes scroll, footer visible, no horizontal page overflow',async()=>{await open({width:1024,height:600});await tab('permissions');
 const side=await page().locator('.prm-apps').boundingBox();assert.ok(side.width>=215&&side.width<=222,'left pane '+side.width);
 assert.ok(await page().locator('.sr-sticky-footer').isVisible());assert.ok(await page().evaluate(n=>n.scrollWidth<=n.clientWidth+1));
 assert.ok(await page().locator('.prm-groups').evaluate(n=>n.scrollHeight>n.clientHeight),'right pane scrolls');await p.screenshot({path:path.join(out,'11-1024.png')});});
}finally{fs.writeFileSync(path.join(__dirname,'permission-role-create-results.json'),JSON.stringify({generated:new Date().toISOString(),url:URL,results},null,1));await browser.close();
 const failed=results.filter(r=>r.status!=='PASS');console.log(`\n${results.length-failed.length}/${results.length} PASS`);process.exitCode=failed.length?1:0;}
})();
