/* Master Dialog & Drawer v1.0-draft (SEVAGO_MASTER_DIALOG) + Demo page. node tests/master-dialog-drawer.cjs (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, MDD_ONLY) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-dialog-drawer',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function open(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});
 await p.goto(URL+'/#/apps/component/dialog-drawer-demo');await p.locator('.mdd-card').first().waitFor();await settle(500);}
const settle=(ms=300)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.MDD_ONLY&&!new RegExp(process.env.MDD_ONLY).test(name))return;try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message.slice(0,700));await p?.screenshot({path:path.join(out,'fail-'+name.slice(0,6)+'.png')}).catch(()=>{});await open().catch(()=>{});}}
const ins=()=>p.evaluate(()=>SEVAGO_MASTER_DIALOG.inspect());
const dlg=()=>p.locator('.smd-dialog[open]');
const view=v=>p.evaluate(v=>SEVAGO_DIALOG_DRAWER_DEMO.show(v),v).then(()=>settle(150));
async function launch(v,key){await view(v);await p.locator(`[data-mdd-open="${key}"]`).click();await dlg().waitFor();await settle(400);}
const result=id=>p.locator(`[data-mdd-result="${id}"]`).innerText();
const closed=async()=>{await settle(350);assert.equal(await p.locator('dialog[open]').count(),0,'no dialog left open');};
const fill=async(key,v)=>{await dlg().locator(`[data-ff-field="${key}"] input, [data-ff-field="${key}"] textarea`).first().fill(v);await settle(120);};
try{
await open();

await test('MDD-01 Component › Master Dialog & Drawer Demo: menu, route, 8 Primary Tabs, every card has a working control',async()=>{
 const menu=await p.locator('.workspace [data-sidebar-page]').evaluateAll(n=>n.map(x=>x.getAttribute('aria-label')));
 assert.ok(menu.includes('Master Dialog & Drawer Demo'));assert.ok(menu.includes('Selection Components'),'existing menu kept');
 const tabs=await p.locator('.mdd-page [role=tab]').evaluateAll(n=>n.map(x=>x.textContent.trim()));
 assert.deepEqual(tabs,['Confirmation','Form','Detail / Preview','Selection','Data / Report','Drawer','UI States','Responsive & Stress Test']);
 const snap=await p.evaluate(()=>SEVAGO_DIALOG_DRAWER_DEMO.snapshot());
 for(const [v,ids] of Object.entries(snap.views))for(const id of ids){if(id==='pattern-guide')continue;const n=await p.locator(`[data-mdd="${id}"] button`).count();assert.ok(n>0,'card '+v+'/'+id+' has a control');}
 assert.ok(Object.values(snap.views).flat().length>=50);
 assert.equal(await p.evaluate(()=>SEVAGO_MASTER_DIALOG.version),'1.0-draft');});

await test('MDD-02 D-01 Delete: S 400px, Danger only on the destructive action, focus on Hủy, Esc closes without change',async()=>{
 await launch('confirm','delete:Xóa sản phẩm');const s=await ins();
 assert.equal(s.kind,'confirm');assert.equal(s.rect.width,400);assert.deepEqual(s.actions.map(a=>[a.label,a.kind]),[['Hủy','secondary'],['Xóa','danger']]);
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.smdAction),'cancel');
 assert.ok(!(await dlg().innerText()).match(/\bOK\b/));
 await p.keyboard.press('Escape');await closed();assert.match(await result('delete'),/không có thay đổi/);
 await launch('confirm','delete:Xóa sản phẩm');await dlg().locator('[data-smd-action=confirm]').click();await closed();assert.match(await result('delete'),/Đã xác nhận/);});

await test('MDD-03 D-01 Required reason (Shared Form Fields): blocked when empty, resolves with the reason; reversible action uses Primary',async()=>{
 await launch('confirm','cancel-doc:Hủy phiếu nhập');assert.deepEqual((await ins()).actions.map(a=>a.label),['Đóng','Hủy chứng từ']);
 await dlg().locator('[data-smd-action=confirm]').click();await settle(200);
 assert.equal((await ins()).open,true);assert.ok(await dlg().locator('[data-ff-field=reason] [aria-invalid=true], [data-ff-field=reason] .ff-error:not(:empty), [data-ff-field=reason] [role=alert]').count()>0,'inline reason error');
 await fill('reason','Khách hàng hủy đơn');await dlg().locator('[data-smd-action=confirm]').click();await closed();assert.match(await result('cancel-doc'),/Lý do: Khách hàng hủy đơn/);
 await launch('confirm','disable:Ngừng sử dụng Lịch công');const s=await ins();assert.equal(s.actions[1].kind,'primary');assert.ok(await dlg().locator('.smd-affected li').count()>0);
 await p.keyboard.press('Escape');await closed();});

await test('MDD-04 D-06 page-level Unsaved dialog: Bỏ thay đổi / Tiếp tục chỉnh sửa; minor reversible action needs no dialog',async()=>{
 await launch('confirm','unsaved:Rời trang có thay đổi');assert.deepEqual((await ins()).actions.map(a=>[a.label,a.kind]),[['Bỏ thay đổi','secondary'],['Tiếp tục chỉnh sửa','primary']]);
 await dlg().locator('[data-smd-action=keep]').click();await closed();assert.match(await result('unsaved'),/Tiếp tục chỉnh sửa/);
 await p.locator('[data-mdd-open="no-confirm:Ghim bộ lọc"]').click();await settle(200);assert.equal(await p.locator('dialog[open]').count(),0);});

await test('MDD-05 D-02 Create Form: validation inline + summary, Ctrl/⌘+Enter saves, busy state blocks repeat / Esc, result returned',async()=>{
 await launch('form','create:Thêm vật tư');let s=await ins();assert.equal(s.rect.width,480);assert.deepEqual(s.actions.map(a=>a.id),['cancel','save']);
 assert.equal(await p.evaluate(()=>document.activeElement.closest('[data-ff-field]')?.dataset.ffField),'code','focus on first field');
 await dlg().locator('[data-smd-action=save]').click();await settle(250);s=await ins();assert.equal(s.open,true);assert.match(s.error,/Kiểm tra/);
 await fill('code','VT-9001');await fill('name','Vàng 24K');
 await dlg().locator('[data-ff-field=unit] button, [data-ff-field=unit] [role=combobox]').first().click();await settle(250);await p.locator('[role=option]:has-text("chỉ")').first().click();await settle(200);
 await p.keyboard.press(process.platform==='darwin'?'Meta+Enter':'Control+Enter');await settle(150);s=await ins();assert.equal(s.busy,true,'saving');
 assert.match(s.actions.find(a=>a.id==='save').label,/Đang lưu/);assert.ok(s.actions.every(a=>a.disabled));
 await p.keyboard.press('Escape');await settle(100);assert.equal((await ins())?.open,true,'Esc blocked while saving');
 await closed().catch(()=>{});await settle(900);assert.equal(await p.locator('dialog[open]').count(),0);assert.match(await result('create'),/VT-9001/);});

await test('MDD-06 D-02 Save error & retry: error banner, values kept, retry succeeds; server field error shown inline',async()=>{
 await launch('form','retry:Mở form lỗi lần đầu');await dlg().locator('[data-smd-action=save]').click();await settle(1100);
 let s=await ins();assert.match(s.error,/503/);assert.equal(s.busy,false);assert.equal(await dlg().locator('[data-ff-field=name] input').inputValue(),'Ruby lab 3mm');
 await dlg().locator('[data-smd-action=save]').click();await settle(1200);assert.equal(await p.locator('dialog[open]').count(),0);assert.match(await result('retry'),/VT-0100/);
 await launch('form','validation:Mở form kiểm tra');await fill('name','Lê Văn Hải');await fill('email','hai@example.com');await dlg().locator('[data-smd-action=save]').click();await settle(1100);
 assert.match(await dlg().locator('[data-ff-field=code]').innerText(),/đã tồn tại/);await dlg().locator('[data-smd-action=save]').click();await settle(1100);assert.equal(await p.locator('dialog[open]').count(),0);});

await test('MDD-07 Close & dirty state: no change → Esc/backdrop/×/Hủy close at once; change → inline guard; continue keeps value + focus; discard closes',async()=>{
 for(const how of ['esc','backdrop','x','cancel']){await launch('form','edit:Chỉnh sửa VT-0001');
  if(how==='esc')await p.keyboard.press('Escape');else if(how==='backdrop')await p.mouse.click(20,880);else if(how==='x')await dlg().locator('.smd-close').click();else await dlg().locator('[data-smd-action=cancel]').click();
  await closed();}
 await launch('form','dirty:Mở form');const name=dlg().locator('[data-ff-field=name] input');await name.fill('Đá CZ 2mm (sửa)');await name.focus();
 await p.keyboard.press('Escape');await settle(200);let s=await ins();assert.equal(s.guard,true);assert.deepEqual(s.actions.map(a=>a.label),['Bỏ thay đổi','Tiếp tục chỉnh sửa']);
 assert.match(s.status,/chưa lưu/);assert.equal(await p.evaluate(()=>document.activeElement.matches('[data-smd-keep]')),true);
 await p.keyboard.press('Escape');await settle(200);s=await ins();assert.equal(s.guard,false,'Esc on the guard returns to editing');
 assert.equal(await name.inputValue(),'Đá CZ 2mm (sửa)');assert.equal(await p.evaluate(()=>document.activeElement.closest('[data-ff-field]')?.dataset.ffField),'name','focus restored');
 await p.mouse.click(20,880);await settle(200);assert.equal((await ins()).guard,true,'backdrop asks too');await dlg().locator('[data-smd-keep]').click();await settle(150);
 await dlg().locator('.smd-close').click();await settle(200);await dlg().locator('[data-smd-discard]').click();await closed();assert.match(await result('dirty'),/không có thay đổi/);});

await test('MDD-08 D-03 Detail: read-only Shared Record Fields (Person Cell), no Save / inputs; loading → error → retry; media hand-off without stacking',async()=>{
 await launch('detail','employee:Xem nhân viên');let s=await ins();assert.equal(s.rect.width,640);assert.deepEqual(s.actions.map(a=>a.label),['Đóng','Xem chi tiết']);
 assert.equal(await dlg().locator('.smd-body input, .smd-body textarea, .smd-body select').count(),0);assert.ok(await dlg().locator('.person-cell, .person-avatar, [class*=person]').count()>0);
 await dlg().locator('[data-smd-action=close]').click();await closed();
 await launch('detail','bag:Xem Bag (lỗi lần đầu)');assert.equal(await dlg().locator('[data-smd-body-state=loading]').count(),1);await settle(900);
 assert.equal(await dlg().locator('[data-smd-body-state=error]').count(),1);await dlg().locator('[data-smd-retry]').click();await settle(1100);
 assert.ok((await dlg().locator('[data-smd-field=code]').innerText()).includes('BAG-'));await p.keyboard.press('Escape');await closed();
 await launch('detail','media:Xem sản phẩm có ảnh');assert.ok(await dlg().locator('.smd-media img').count()>0);await dlg().locator('[data-smd-action=open-full]').click();await settle(700);
 assert.equal(await p.locator('.smd-dialog[open]').count(),0);assert.equal(await p.locator('dialog[open]').count(),1,'only the image preview is open');await p.keyboard.press('Escape');await closed();});

await test('MDD-09 D-04 Selection = Common Selection Dialog unchanged (960 × 640, Hủy / Xác nhận (n)); single / multiple / tree',async()=>{
 for(const key of ['multiple:Chọn người dùng','single:Chọn người phụ trách','tree:Chọn phòng ban','table:Chọn sản phẩm']){await view('selection');await p.locator(`[data-mdd-open="${key}"]`).click();await p.locator('.ssd-dialog[open]').waitFor();await settle(400);
  const r=await p.locator('.ssd-dialog[open]').boundingBox();assert.equal(Math.round(r.width),960);if(!key.startsWith('single'))assert.equal(Math.round(r.height),640);
  assert.equal(await p.locator('.smd-dialog[open]').count(),0);await p.keyboard.press('Escape');await settle(300);if(await p.locator('[data-ssd-discard]:visible').count())await p.locator('[data-ssd-discard]').click();await closed();}
 await view('selection');await p.locator('[data-mdd-open="multiple:Chọn người dùng"]').click();await p.locator('.ssd-dialog[open]').waitFor();await settle(300);
 await p.locator('.ssd-dialog[open] [data-ssd-row]').first().click();await settle(150);await p.locator('.ssd-dialog[open] [data-ssd-confirm]').click();await closed();assert.match(await result('multiple'),/Đã chọn 1/);});

await test('MDD-10 D-05 Data: lean Embedded Table (no checkbox / toolbar / search / pagination / dead open control), empty, loading → error → retry, summary',async()=>{
 await launch('data','history:Lịch sử thay đổi');await settle(800);let s=await ins();assert.equal(s.rect.width,800);assert.deepEqual(s.actions.map(a=>a.label),['Đóng']);
 const et=await p.evaluate(()=>{const c=SEVAGO_MASTER_DIALOG.active().table.snapshot();return {sel:c.features.selection,search:c.features.search,pag:c.features.pagination,toolbar:c.features.toolbar,rows:c.rows,context:c.context};});
 assert.deepEqual(et,{sel:false,search:false,pag:false,toolbar:false,rows:6,context:'readonly'});
 assert.equal(await p.evaluate(()=>[...SEVAGO_MASTER_DIALOG.active().table.iframe.contentDocument.querySelectorAll('[data-row-action],.row-action, input[type=checkbox]')].filter(n=>n.getClientRects().length).length),0,'no visible checkbox / row action');
 await p.keyboard.press('Escape');await closed();
 await launch('data','empty:Chứng từ liên quan');await settle(800);assert.match(await p.evaluate(()=>SEVAGO_MASTER_DIALOG.active().table.iframe.contentDocument.body.innerText),/Chưa có chứng từ liên quan/);await p.keyboard.press('Escape');await closed();
 await launch('data','loading:Mở (lỗi lần đầu)');await settle(1500);s=await ins();assert.match(s.error,/503/);await dlg().locator('[data-smd-retry]').click();await settle(1500);
 assert.equal(await p.evaluate(()=>SEVAGO_MASTER_DIALOG.active().table.snapshot().rows),9);assert.equal((await ins()).error,'');await p.keyboard.press('Escape');await closed();
 await launch('data','summary:Chi tiết xuất kho');assert.equal(await dlg().locator('.smd-summary-row').count(),3);await p.keyboard.press('Escape');await closed();});

await test('MDD-11 Drawers: right-docked 100dvh, tokens S/M/L, Create / Edit save + retry, Configuration “Áp dụng”, no page layout shift',async()=>{
 const before=await p.evaluate(()=>document.querySelector('.mdd-body').getBoundingClientRect().width);
 await launch('drawer','dr-view:Xem nhân viên');let s=await ins();assert.equal(s.presentation,'drawer');assert.deepEqual([s.rect.width,s.rect.height,s.rect.left+s.rect.width,s.rect.top],[480,900,1440,0]);
 assert.equal(await p.evaluate(()=>document.querySelector('.mdd-body').getBoundingClientRect().width),before);await p.keyboard.press('Escape');await closed();
 for(const [k,w] of [['S',360],['M',480],['L',640]]){await launch('stress','drawer-sizes:'+k);assert.equal((await ins()).rect.width,w);await p.keyboard.press('Escape');await closed();}
 await launch('drawer','dr-edit:Chỉnh sửa VT-0003');await dlg().locator('[data-smd-action=save]').click();await settle(1000);assert.match((await ins()).error,/503/);
 await dlg().locator('[data-smd-action=save]').click();await settle(1000);await closed();
 await launch('drawer','dr-config:Cấu hình hiển thị');s=await ins();assert.equal(s.kind,'config');assert.deepEqual(s.actions.map(a=>a.id),['cancel','save']);assert.match(s.actions[1].label,/^Áp dụng/);
 assert.equal(await dlg().locator('.smd-section-title').count(),2);await dlg().locator('[data-smd-action=save]').click();await settle(700);await closed();assert.match(await result('dr-config'),/density/);});

await test('MDD-12 DR-03 Continuous Entry = Embedded Table Drawer Entry: Thêm & tiếp tục keeps chosen fields, resets weight, row-level only',async()=>{
 await view('drawer');const ctl=()=>p.evaluate(()=>SEVAGO_DIALOG_DRAWER_DEMO.controller('continuous').snapshot());
 await p.evaluate(()=>SEVAGO_DIALOG_DRAWER_DEMO.controller('continuous').openDrawer());await p.locator('.sevago-embedded-drawer[open]').waitFor();await settle(400);
 const d=p.locator('.sevago-embedded-drawer[open]');assert.equal(Math.round((await d.boundingBox()).width),480);
 assert.ok(await d.locator('[data-drawer-continue]').count()===1&&await d.locator('[data-drawer-submit]').count()===1);
 await d.locator('[data-ff-field=kind] button, [data-ff-field=kind] [role=combobox]').first().click();await settle(250);await p.locator('[role=option]:has-text("Bạc")').first().click();await settle(150);
 await d.locator('[data-ff-field=weight] input').fill('1.25');await settle(100);await d.locator('[data-drawer-continue]').click();await settle(500);
 assert.equal((await ctl()).rows,1);assert.equal(await d.locator('[data-ff-field=weight] input').inputValue(),'');assert.match(await d.locator('[data-ff-field=kind]').innerText(),/Bạc/);
 assert.equal((await ctl()).dirty,true,'row added, document not saved');await d.locator('[data-drawer-dismiss]').first().click();await settle(400);
 if(await p.locator('dialog[open]').count())await p.locator('dialog[open] [data-record-confirm]').click();await closed();});

await test('MDD-13 Size presets: S 400 · M 480 · L 640 · XL 800 · 2XL 960 · 3XL 1200, clamped to viewport − 32px; short dialogs hug content',async()=>{
 for(const [k,w] of [['S',400],['M',480],['L',640],['XL',800],['2XL',960],['3XL',1200]]){await launch('stress','dialog-sizes:'+k);const s=await ins();assert.equal(s.rect.width,Math.min(w,1440-32),k);assert.ok(s.rect.height<260,'hug '+k);await p.keyboard.press('Escape');await closed();}
 assert.deepEqual(await p.evaluate(()=>SEVAGO_MASTER_DIALOG.sizes),{dialog:{S:400,M:480,L:640,XL:800,'2XL':960,'3XL':1200},drawer:{S:360,M:480,L:640}});});

await test('MDD-14 Keyboard & a11y: focus trapped (Tab / Shift+Tab), background keys blocked + no page scroll, labelled dialog, focus returns to trigger',async()=>{
 await p.evaluate(()=>{window.__mddKeys=0;document.addEventListener('keydown',()=>window.__mddKeys++);});
 await launch('stress','keyboard:Mở form');
 for(let i=0;i<14;i++){await p.keyboard.press('Tab');assert.ok(await p.evaluate(()=>Boolean(document.activeElement.closest('.smd-dialog'))),'Tab stays in modal');}
 for(let i=0;i<6;i++){await p.keyboard.press('Shift+Tab');assert.ok(await p.evaluate(()=>Boolean(document.activeElement.closest('.smd-dialog'))));}
 assert.equal(await p.evaluate(()=>window.__mddKeys),0,'keys stop at the modal');assert.equal(await p.evaluate(()=>document.documentElement.style.overflow),'hidden');
 const a11y=await p.evaluate(()=>{const d=document.querySelector('.smd-dialog[open]');return {label:document.getElementById(d.getAttribute('aria-labelledby'))?.textContent,close:d.querySelector('.smd-close').getAttribute('aria-label')};});
 assert.deepEqual(a11y,{label:'Thêm vật tư',close:'Đóng'});
 await p.keyboard.press('Escape');await closed();assert.equal(await p.evaluate(()=>document.activeElement.dataset.mddOpen),'keyboard:Mở form');});

await test('MDD-15 Dropdown inside a dialog: Esc closes the dropdown first, then the dialog; panel stays inside the viewport near the edge',async()=>{
 await launch('stress','edges:Dialog');const unit=dlg().locator('[data-ff-field=unit] button, [data-ff-field=unit] [role=combobox]').first();await unit.scrollIntoViewIfNeeded();await unit.click();await settle(300);
 const panel=p.locator('.ff-panel:visible').first();assert.equal(await panel.count(),1);const b=await panel.boundingBox();assert.ok(b.y>=0&&b.y+b.height<=900,'panel inside viewport');
 await p.keyboard.press('Escape');await settle(250);assert.equal(await p.locator('.ff-panel:visible').count(),0);assert.equal((await ins())?.open,true,'dialog still open');
 await p.keyboard.press('Escape');await closed();});

await test('MDD-16 UI States: loading, saving, validation, API error, empty, read-only, disabled action with reason, unsaved, success, long content',async()=>{
 await launch('states','st-loading:Mở');assert.equal(await dlg().locator('[data-smd-body-state=loading] .sevago-spinner').count(),1);await settle(2200);assert.equal(await dlg().locator('[data-smd-body-state]').count(),0);await p.keyboard.press('Escape');await closed();
 await launch('states','st-saving:Mở');assert.equal((await ins()).busy,true);await settle(3300);await closed();
 await launch('states','st-validation:Mở');await settle(200);assert.ok(await dlg().locator('[aria-invalid=true]').count()>=2);await p.keyboard.press('Escape');await closed();
 await launch('states','st-api:Mở');await settle(700);assert.match((await ins()).error,/503/);await dlg().locator('[data-smd-action=cancel]').click();await closed();
 await launch('states','st-disabled:Mở');let s=await ins();assert.equal(s.actions[1].disabled,true);assert.match(await dlg().locator('[data-smd-action=confirm]').getAttribute('title'),/chưa có ca/);await p.keyboard.press('Escape');await closed();
 await launch('states','st-unsaved:Mở');await settle(600);assert.equal((await ins()).guard,true);await dlg().locator('[data-smd-discard]').click();await closed();
 await launch('states','st-success:Mở');await dlg().locator('[data-smd-action=save]').click();await settle(800);await closed();assert.match(await p.locator('.sevago-toast-message').last().innerText(),/Mock/);
 await launch('states','st-long:Mở');s=await ins();assert.ok(s.rect.height<=900-32);const scroll=await dlg().locator('.smd-body').evaluate(b=>b.scrollHeight>b.clientHeight);assert.ok(scroll,'body scrolls');
 assert.ok(await dlg().locator('footer').isVisible());await p.keyboard.press('Escape');await closed();});

const VIEWPORTS=[[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[1024,600],[768,1024],[390,700]];
await test('MDD-17 Responsive 8 viewports: header / footer / close reachable, no page overflow, body scrolls, drawer ≤ 100vw, stable geometry',async()=>{
 const rows=[];
 for(const [w,h] of VIEWPORTS){await open({width:w,height:h});
  for(const [v,key] of [['form','form-long:Mở form dài'],['stress','many-fields:Mở 60 trường'],['drawer','dr-create:Thêm vật tư'],['data','long-table:Mở 500 dòng'],['states','st-long:Mở']]){await launch(v,key);await settle(500);
   const g=await p.evaluate(()=>{const d=document.querySelector('.smd-dialog[open]'),r=d.getBoundingClientRect(),f=d.querySelector('footer').getBoundingClientRect(),x=d.querySelector('.smd-close').getBoundingClientRect(),b=d.querySelector('.smd-body');
    return {r:[r.left,r.top,r.right,r.bottom].map(Math.round),footerIn:f.bottom<=innerHeight+0.5&&f.top>=0,closeIn:x.top>=0&&x.right<=innerWidth+0.5,overflow:document.documentElement.scrollWidth>innerWidth,bodyScroll:b.scrollHeight>b.clientHeight+1,fits:r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5&&r.left>=-0.5};});
   rows.push({vp:w+'x'+h,key,...g});assert.ok(g.footerIn&&g.closeIn&&g.fits&&!g.overflow,JSON.stringify({vp:[w,h],key,g}));
   const before=(await ins()).rect;await dlg().locator('.smd-body').evaluate(b=>b.scrollTop=b.scrollHeight);await settle(100);assert.deepEqual((await ins()).rect,before,'geometry stable on scroll');
   if(key.startsWith('many'))assert.ok(g.bodyScroll,'60 fields scroll inside the body');
   await p.keyboard.press('Escape');await closed();}
  await p.screenshot({path:path.join(out,`viewport-${w}x${h}.png`)});}
 fs.writeFileSync(path.join(out,'viewports.json'),JSON.stringify(rows,null,1));});

await test('MDD-18 Shared API compatibility: Modal Portal one active modal, Record dialogs.ask and Selection Dialog Hủy semantics unchanged',async()=>{
 await open();
 const r=await p.evaluate(async()=>{const d=SEVAGO_RECORD.dialogs();const asked=d.ask({title:'Thử',message:'x',confirmLabel:'Đồng ý'});await new Promise(r=>setTimeout(r,250));const w=document.querySelector('.sevago-record-dialog[open]').getBoundingClientRect().width;document.querySelector('.sevago-record-dialog[open] [data-record-confirm]').click();const v=await asked;d.destroy();return {w:Math.round(w),v};});
 assert.deepEqual(r,{w:480,v:true});
 const one=await p.evaluate(async()=>{const a=SEVAGO_MASTER_DIALOG.confirm({title:'A',message:'a',confirmLabel:'A'});await new Promise(r=>setTimeout(r,200));const b=SEVAGO_MASTER_DIALOG.confirm({title:'B',message:'b',confirmLabel:'B'});await new Promise(r=>setTimeout(r,300));const n=document.querySelectorAll('dialog[open]').length;const ra=await a;b.controller.close();await b;return {n,ra};});
 assert.deepEqual(one,{n:1,ra:false});
 await view('selection');await p.locator('[data-mdd-open="multiple:Chọn người dùng"]').click();await p.locator('.ssd-dialog[open]').waitFor();await settle(300);
 await p.locator('.ssd-dialog[open] [data-ssd-row]').first().click();await settle(100);await p.keyboard.press('Escape');await settle(200);
 assert.equal(await p.locator('.ssd-dialog[open] [data-ssd-discard]').count(),1,'Selection Dialog keeps its own guard');await p.locator('[data-ssd-discard]').click();await closed();});

}catch(e){console.error(e);results.push({name:'runner',status:'FAIL',detail:e.stack});}
await browser.close();
const pass=results.filter(r=>r.status==='PASS').length,fail=results.filter(r=>r.status==='FAIL').length;
fs.writeFileSync(path.join(out,'master-dialog-drawer-results.json'),JSON.stringify({date:new Date().toISOString(),url:URL,pass,fail,results},null,1));
console.log(`\n${pass} PASS / ${fail} FAIL`);process.exit(fail?1:0);})();
