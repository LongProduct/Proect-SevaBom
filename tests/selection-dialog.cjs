/* Common Selection Pattern (Draft): Selection Dialog + Dropdown + Form Field / Embedded Table Triggers. node tests/selection-dialog.cjs (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, SD_ONLY) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/selection-dialog',results=[],perf=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function open(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});
 await p.goto(URL+'/#/apps/component/selection-dialog-demo');await p.locator('.sdd-card').first().waitFor();await settle(500);}
const settle=(ms=300)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.SD_ONLY&&!new RegExp(process.env.SD_ONLY).test(name))return;try{await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message.slice(0,600));}}
const dlg=()=>p.locator('.ssd-dialog[open]');
const ins=()=>p.evaluate(()=>SEVAGO_SELECTION_DIALOG.inspect());
const view=card=>p.evaluate(id=>{const c=document.querySelector('[data-sdd="'+id+'"]');SEVAGO_SELECTION_DIALOG_DEMO.show(c.closest('[data-sdd-view]').dataset.sddView);},card).then(()=>settle(150));
async function launch(card,label){await view(card);await p.locator(`[data-sdd-open="${card}:${label}"]`).click();await dlg().waitFor();await settle(350);}
const result=card=>p.locator(`[data-sdd-result="${card}"]`).innerText();
const search=async(v,sel='[data-ssd-search]')=>{await dlg().locator(sel+' input').fill(v);await settle(300);};
const row=i=>dlg().locator('[data-ssd-row]').nth(i);
try{
await test('SD-01 Component › Selection Components: 7 pattern tabs and every requested case with a real action',async()=>{await open();
 assert.ok((await p.locator('.workspace [data-sidebar-page]').evaluateAll(n=>n.map(x=>x.getAttribute('aria-label')))).includes('Selection Components'));
 assert.deepEqual(await p.locator('.sdd-page [data-primary-tab]').allInnerTexts(),['Chọn Pattern','Multi-select Dropdown','Multi-selection Dialog','People Picker','Entity Picker','Form Field Trigger','Embedded Table Trigger']);
 const v=(await p.evaluate(()=>SEVAGO_SELECTION_DIALOG_DEMO.snapshot())).views;
 assert.deepEqual(v.dialog,['single','multiple','preselected','select-all','remove-all','disabled','limits','empty','no-results','server','large','responsive']);
 assert.deepEqual(v.dropdown,['dd-empty','dd-few','dd-many','dd-search','dd-disabled','dd-loading','dd-error','dd-no-results','dd-long','dd-stress']);
 assert.deepEqual(v.field,['ft-empty','ft-few','ft-many','ft-count','ft-entity','ft-disabled','ft-server','ft-long','ft-readonly','ft-stress']);
 assert.deepEqual(v.table,['et-users','et-titles','et-long','et-stress']);assert.deepEqual(v.people,['people','people-long','people-stress']);assert.deepEqual(v.entity,['job-title','tree','table']);
 await p.screenshot({path:path.join(out,'01-guide.png')});});

await test('SD-02 Layout: shared Record dialog, 960×640, dual panel, fixed header / footer, independent scroll, size unchanged by selection, Person Cell, no multi-select dropdown',async()=>{await open();await launch('people','Mở People Picker');
 const box=await dlg().boundingBox();assert.deepEqual([box.width,box.height],[960,640]);assert.ok(await dlg().evaluate(n=>n.classList.contains('sevago-record-dialog')));
 assert.deepEqual(await dlg().locator('.ssd-pane-head strong').allInnerTexts(),['Danh sách (200)','Đã chọn (0)']);
 assert.equal(await dlg().locator('[data-ssd-row] .person-cell .person-avatar').count()>0,true);assert.equal(await dlg().locator('[aria-multiselectable=true][role=listbox]').count(),1);assert.equal(await dlg().locator('.ff-picker-panel,.ff-panel').count(),0);
 const scrollers=await dlg().locator('.ssd-scroll').evaluateAll(n=>n.map(x=>getComputedStyle(x).overflowY));assert.deepEqual(scrollers,['auto','auto']);
 for(let i=0;i<12;i++)await row(i).click();await dlg().locator('[data-ssd-list]').evaluate(n=>n.scrollTop=2000);await settle(200);
 const box2=await dlg().boundingBox();assert.deepEqual([box2.width,box2.height],[960,640],'size unchanged');
 const head=await dlg().locator('.dialog-header').boundingBox(),foot=await dlg().locator('.ssd-footer').boundingBox();assert.ok(head.y>=box.y&&foot.y+foot.height<=box.y+box.height+1,'header and footer stay inside');
 assert.ok(await dlg().locator('[data-ssd-selected]').evaluate(n=>n.scrollHeight>n.clientHeight),'right panel scrolls on its own');
 await p.screenshot({path:path.join(out,'02-people.png')});});

await test('SD-03 Interaction: left ↔ right sync, search / filter keep selection, stable IDs without duplicates, Xác nhận returns IDs',async()=>{await open();await launch('people','Mở People Picker');
 await row(0).click();await row(2).click();assert.deepEqual((await ins()).selectedIds,['NV00001','NV00003']);assert.equal(await dlg().locator('[data-ssd-picked]').count(),2);
 await dlg().locator('[data-ssd-unpick="NV00001"]').click();await settle(150);assert.equal(await row(0).locator('input').isChecked(),false,'right remove unticks left');
 await search('NV00003');assert.equal((await ins()).visible,1);assert.equal(await row(0).locator('input').isChecked(),true);assert.match(await row(0).innerHTML(),/<mark>NV00003<\/mark>/);
 await row(0).click();await row(0).click();await search('');assert.deepEqual((await ins()).selectedIds,['NV00003'],'no duplicates');
 await dlg().locator('[data-ssd-filter="0"] .ff-trigger').click();await settle(200);await p.locator('.ff-option:visible',{hasText:'Kho'}).first().click();await settle(300);assert.equal((await ins()).visible,25);
 await row(0).click();await search('Trần',"[data-ssd-sel-search]");assert.ok(await dlg().locator('[data-ssd-picked]').count()>=1);
 const ids=(await ins()).selectedIds;await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.equal(await dlg().count(),0);assert.match(await result('people'),new RegExp('Đã xác nhận '+ids.length+' ID: '+ids.join(', ')));});

await test('SD-04 Preselected + Hủy restores the state at open; reopening shows the confirmed selection',async()=>{await open();await launch('preselected','Mở với 3 mục đã chọn');
 assert.deepEqual((await ins()).selectedIds,['NV00001','NV00003','NV00010']);await dlg().locator('[data-ssd-clear]').click();await settle(150);assert.equal((await ins()).selectedIds.length,0);
 await dlg().locator('[data-ssd-cancel]').click();await settle(400);assert.equal(await result('preselected'),'Chưa xác nhận lựa chọn.');
 await launch('preselected','Mở với 3 mục đã chọn');assert.deepEqual((await ins()).selectedIds,['NV00001','NV00003','NV00010'],'Hủy restored');
 await dlg().locator('[data-ssd-unpick="NV00003"]').click();await dlg().locator('[data-ssd-confirm]').click();await settle(400);
 await launch('preselected','Mở với 3 mục đã chọn');assert.deepEqual((await ins()).selectedIds,['NV00001','NV00010']);await p.keyboard.press('Escape');await settle(300);assert.equal(await dlg().count(),0,'clean Esc closes at once');});

await test('SD-05 Unconfirmed changes: Esc, backdrop and × warn; Tiếp tục chọn keeps them, Bỏ thay đổi closes without result',async()=>{await open();await launch('people','Mở People Picker');await row(1).click();
 await p.keyboard.press('Escape');await settle(200);assert.equal(await dlg().count(),1);assert.match(await dlg().locator('[data-ssd-info]').innerText(),/Có thay đổi chưa xác nhận/);
 await dlg().locator('[data-ssd-keep]').click();await settle(150);assert.deepEqual((await ins()).selectedIds,['NV00002']);
 await p.mouse.click(20,450);await settle(200);assert.equal(await dlg().count(),1,'backdrop guarded');await dlg().locator('[data-ssd-keep]').click();
 await dlg().locator('[data-modal-close]').click();await settle(200);assert.equal(await dlg().count(),1,'× guarded');await p.screenshot({path:path.join(out,'05-guard.png')});
 await dlg().locator('[data-ssd-discard]').click();await settle(400);assert.equal(await dlg().count(),0);assert.equal(await result('people'),'Chưa xác nhận lựa chọn.');});

await test('SD-06 Select All scopes: results vs search / filter vs eligible, disabled rows skipped, page scope + all results on server data',async()=>{await open();await launch('select-all','Theo kết quả (results)');
 assert.equal(await dlg().locator('[data-ssd-all-label]').innerText(),'Chọn tất cả 189 bản ghi · bỏ qua 11 không được chọn');
 await search('Kho');const shown=(await ins()).visible;assert.match(await dlg().locator('[data-ssd-all-label]').innerText(),/^Chọn tất cả \d+ kết quả tìm kiếm \/ bộ lọc/);
 await dlg().locator('[data-ssd-all]').check();await settle(150);const n=(await ins()).selectedIds.length;assert.ok(n>0&&n<=shown);
 await search('');assert.equal((await ins()).selectedIds.length,n,'selection kept after clearing search');await dlg().locator('[data-ssd-all]').evaluate(b=>{if(!b.indeterminate)throw new Error('expected partial');});
 await dlg().locator('[data-ssd-cancel]').click();await settle(300);
 await launch('select-all','Đủ điều kiện (eligible)');await search('Kho');assert.equal(await dlg().locator('[data-ssd-all-label]').innerText(),'Chọn tất cả 189 bản ghi đủ điều kiện · bỏ qua 11 không được chọn','eligible ignores search');
 await dlg().locator('[data-ssd-all]').check();await settle(150);assert.equal((await ins()).selectedIds.length,189);await dlg().locator('[data-ssd-cancel]').click();await settle(300);
 await launch('large','Mở server-side 5.000');await settle(500);assert.equal(await dlg().locator('[data-ssd-all-label]').innerText(),'Chọn tất cả 95 bản ghi trên trang này · bỏ qua 5 không được chọn');
 await dlg().locator('[data-ssd-all]').check();await settle(150);assert.equal((await ins()).selectedIds.length,95);const more=dlg().locator('[data-ssd-all-results]');assert.equal(await more.innerText(),'Chọn tất cả 5.000 kết quả đủ điều kiện');
 await more.click();await settle(600);assert.equal((await ins()).selectedIds.length,5000-Math.floor(5000/17),'API select-all skips inactive');await dlg().locator('[data-ssd-cancel]').click();await settle(300);});

await test('SD-07 Disabled items: lock + reason, not selectable by click, keyboard or bulk',async()=>{await open();await launch('disabled','Mở với mục bị khóa');
 await search('NV00017');const r=row(0);assert.equal(await r.getAttribute('aria-disabled'),'true');assert.equal(await r.getAttribute('title'),'Tài khoản không hoạt động');assert.match(await r.innerText(),/Không được chọn/);
 await r.click({force:true});await dlg().locator('[data-ssd-list]').focus();await p.keyboard.press('Space');await settle(150);assert.deepEqual((await ins()).selectedIds,[]);await dlg().locator('[data-ssd-cancel]').click();await settle(300);});

await test('SD-08 Single Selection: one panel, radio rows, Chọn disabled until a choice, returns one ID',async()=>{await open();await launch('single','Mở Employee Picker');
 assert.equal(await dlg().locator('.ssd-pane').count(),1);assert.equal(await dlg().locator('[data-ssd-row] input[type=checkbox]').count(),0);assert.equal(await dlg().locator('[data-ssd-all]').count(),0);
 assert.equal(await dlg().locator('[data-ssd-confirm]').isDisabled(),true);await row(3).click();await row(5).click();assert.deepEqual((await ins()).selectedIds,['NV00006']);
 assert.equal(await dlg().locator('[data-ssd-confirm]').innerText(),'Chọn');const box=await dlg().boundingBox();assert.equal(box.width,640);
 await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.equal(await result('single'),'Đã xác nhận 1 ID: NV00006');});

await test('SD-09 Organization Tree Picker: expand / collapse, search keeps ancestors, independent node selection, disabled branch',async()=>{await open();await launch('tree','Mở Department Picker');
 assert.equal((await ins()).visible,4);await dlg().locator('[data-ssd-branch="K1"]').click();await settle(150);assert.equal((await ins()).visible,7);
 await search('Gắn đá');assert.deepEqual(await dlg().locator('[data-ssd-row]').evaluateAll(n=>n.map(x=>x.dataset.ssdRow)),['C','K1','P1','T2']);
 assert.equal(await dlg().locator('[data-ssd-row="P1"]').evaluate(n=>n.classList.contains('is-context')),true);await dlg().locator('[data-ssd-row="T2"]').click();assert.deepEqual((await ins()).selectedIds,['T2'],'parent not auto-selected');
 await search('');assert.equal(await dlg().locator('[data-ssd-row="K3"]').getAttribute('aria-disabled'),'true');await p.screenshot({path:path.join(out,'09-tree.png')});
 await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.equal(await result('tree'),'Đã xác nhận 1 ID: T2');});

await test('SD-10 Product Table Picker: column header, 36px rows, selection kept across search / filter',async()=>{await open();await launch('table','Mở Product Picker');
 assert.deepEqual(await dlg().locator('.ssd-table-head [role=columnheader]').allInnerTexts(),['Mã sản phẩm','Tên sản phẩm','Tuổi vàng']);
 assert.equal(await row(0).evaluate(n=>n.getBoundingClientRect().height),36);await row(0).click();await search('Bông tai');await row(0).click();await search('');
 assert.equal((await ins()).selectedIds.length,2);assert.match(await dlg().locator('[data-ssd-picked]').first().innerText(),/Nhẫn · Vàng 18K/);await p.screenshot({path:path.join(out,'10-table.png')});await dlg().locator('[data-ssd-confirm]').click();await settle(300);});

await test('SD-11 Min / Max + review: below min blocks confirm, max blocks more, review shows count and change before confirming',async()=>{await open();await launch('limits','Mở giới hạn 1–5');
 assert.equal(await dlg().locator('[data-ssd-confirm]').isDisabled(),true);assert.match(await dlg().locator('[data-ssd-info]').innerText(),/tối thiểu 1/);
 for(let i=0;i<6;i++)await row(i).click();assert.equal((await ins()).selectedIds.length,5);assert.match(await dlg().locator('[data-ssd-info]').innerText(),/tối đa 5/);
 await dlg().locator('[data-ssd-confirm]').click();await settle(150);assert.match(await dlg().locator('[data-ssd-info]').innerText(),/Áp dụng cho 5 người theo dõi \(thêm 5 · bỏ 0\)/);
 await dlg().locator('[data-ssd-back]').click();await settle(100);assert.equal(await dlg().count(),1);await dlg().locator('[data-ssd-confirm]').click();await dlg().locator('[data-ssd-commit]').click();await settle(400);assert.match(await result('limits'),/Đã xác nhận 5 ID/);});

await test('SD-12 Empty state and no search results (reset clears search and filters)',async()=>{await open();await launch('empty','Mở danh sách rỗng');
 assert.match(await dlg().locator('[data-ssd-list] .ssd-state').innerText(),/Chưa có nhân viên nào/);assert.equal(await dlg().locator('[data-ssd-bulk]').isHidden(),true);await p.keyboard.press('Escape');await settle(300);
 await launch('no-results','Mở với từ khóa không khớp');assert.match(await dlg().locator('[data-ssd-list] .ssd-state').innerText(),/Không tìm thấy người dùng phù hợp/);
 await dlg().locator('[data-ssd-reset]').click();await settle(300);assert.equal((await ins()).visible,200);assert.equal(await dlg().locator('[data-ssd-search] input').inputValue(),'');await p.keyboard.press('Escape');await settle(300);});

await test('SD-13 Loading / API Error / Retry and server pagination keeping the selection',async()=>{await open();await launch('server','Mở (lỗi lần đầu)');
 assert.equal(await dlg().locator('.ssd-loading .sevago-spinner').count(),1,'shared spinner while loading');await settle(800);
 assert.match(await dlg().locator('[data-ssd-list] .ssd-state').innerText(),/Mock API lỗi 503/);await dlg().locator('[data-ssd-retry]').click();await settle(900);
 assert.equal((await ins()).total,200);assert.match(await dlg().locator('[data-ssd-page]').innerText(),/Trang 1 \/ 4/);await row(0).click();
 await dlg().locator('[data-ssd-next]').click();await settle(900);await row(0).click();assert.deepEqual((await ins()).selectedIds,['NV00001','NV00051']);
 await dlg().locator('[data-ssd-prev]').click();await settle(900);assert.equal(await row(0).locator('input').isChecked(),true,'kept across pages');
 await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.match(await result('server'),/NV00001, NV00051/);});

await test('SD-14 Large dataset 10 / 200 / 1.500 / 2.000 / 5.000: virtual list, open + search + select all timings',async()=>{await open();await view('large');
 for(const n of [10,200,1500,2000,5000]){await p.locator('.sdd-size .ff-trigger').click();await settle(150);await p.locator('.ff-option:visible',{hasText:new RegExp('^'+n.toLocaleString('vi-VN')+' bản ghi')}).first().click();await settle(150);
  const t0=Date.now();await launch('large','Mở local');const openMs=Date.now()-t0-350-150;const s=await ins();assert.equal(s.visible,n);assert.ok(s.renderedRows<=30,'virtualised '+s.renderedRows);
  const t1=Date.now();await search('Nguyễn');const searchMs=Date.now()-t1-300;const t2=Date.now();await search('');await dlg().locator('[data-ssd-all]').check();await settle(50);const allMs=Date.now()-t2-350;
  assert.equal((await ins()).selectedIds.length,n);await dlg().locator('[data-ssd-selected]').evaluate(x=>x.scrollTop=x.scrollHeight);await settle(100);assert.ok(await dlg().locator('[data-ssd-picked]').count()<=30);
  perf.push({records:n,openMs,searchMs,selectAllMs:allMs});await dlg().locator('[data-ssd-cancel]').click();await settle(300);}
 console.log('perf',JSON.stringify(perf));});

await test('SD-15 Responsive 700×640: panels stack, dialog fits the viewport, footer visible',async()=>{await open({width:700,height:640});await view('responsive');await p.locator('[data-sdd-open="responsive:Mở People Picker"]').scrollIntoViewIfNeeded();await launch('responsive','Mở People Picker');
 const box=await dlg().boundingBox();assert.ok(box.width<=700-32+1&&box.height<=640-32+1,'fits '+JSON.stringify(box));const [a,b]=await dlg().locator('.ssd-pane').evaluateAll(n=>n.map(x=>x.getBoundingClientRect().top));assert.ok(b>a+50,'stacked');
 assert.ok(await dlg().locator('[data-ssd-confirm]').isVisible());await p.screenshot({path:path.join(out,'15-responsive.png')});await p.keyboard.press('Escape');});

await test('SD-16 Keyboard: arrows move, Space toggles, Ctrl+Enter confirms; Modal Portal keeps keys inside the dialog',async()=>{await open();await launch('people','Mở People Picker');
 await dlg().locator('[data-ssd-list]').focus();await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowDown');await p.keyboard.press('Space');await p.keyboard.press('End');await p.keyboard.press('Space');await settle(150);
 assert.deepEqual((await ins()).selectedIds,['NV00003','NV00200']);await p.keyboard.press('Control+Enter');await settle(400);assert.equal(await dlg().count(),0);assert.match(await result('people'),/NV00003, NV00200/);});
const ff=id=>p.locator(`.ff-field[data-ff-field="sdd-${id}"]`);const draft=id=>p.evaluate(id=>SEVAGO_SELECTION_DIALOG_DEMO.snapshot().values[id],id);
await test('SD-17 Multi-select Dropdown (field-level): placeholder, chips +N, search / no results, disabled option, loading, API error + retry, 2.000 stress — never opens a dialog',async()=>{await open();await view('dd-empty');
 assert.match(await ff('dd-empty').locator('.ff-trigger').innerText(),/Chọn kỹ năng/);assert.equal(await ff('dd-many').locator('.tag-count').count(),1,'+N');
 const h=await ff('dd-empty').locator('.ff-box,.ff-control').first().evaluate(n=>n.getBoundingClientRect().height);assert.ok(h>=30&&h<=36,'input height '+h);
 await ff('dd-search').locator('.ff-trigger').click();await settle(200);await p.locator('.ff-panel-search input').fill('Kho');await settle(200);assert.ok(await p.locator('.ff-panel .ff-option').count()>0);await p.locator('.ff-panel .ff-option').first().click();await p.keyboard.press('Escape');await settle(150);
 assert.equal((await draft('dd-search')).length,1);assert.equal(await p.locator('.ssd-dialog[open]').count(),0,'no dialog for field-level selection');
 await ff('dd-no-results').locator('.ff-trigger').click();await settle(150);await p.locator('.ff-panel-search input').fill('zzz');await settle(150);assert.match(await p.locator('.ff-panel .ff-state').innerText(),/Không tìm thấy/);await p.keyboard.press('Escape');await settle(150);
 await ff('dd-disabled').locator('.ff-trigger').click();await settle(150);await p.locator('.ff-panel .ff-option[aria-disabled=true]').click({force:true});await p.keyboard.press('Escape');await settle(150);assert.deepEqual(await draft('dd-disabled'),['SVG']);
 assert.equal(await ff('dd-loading').locator('.ff-spinner').count(),1);
 await ff('dd-error').locator('.ff-trigger').click();await settle(700);assert.match(await p.locator('.ff-panel .ff-state').innerText(),/Không tải được danh sách/);await p.locator('[data-ff-retry]').click();await settle(700);assert.equal(await p.locator('.ff-panel .ff-option').count(),5);await p.keyboard.press('Escape');await settle(150);
 await ff('dd-stress').locator('.ff-trigger').click();await settle(300);assert.match(await p.locator('.ff-panel').innerText(),/Hiển thị 200 \/ 2000/);await p.keyboard.press('Escape');await settle(150);
 await p.screenshot({path:path.join(out,'17-dropdown.png')});});

await test('SD-18 Form Field Trigger: chips / +N / count, click opens the Selection Dialog with the current IDs, confirm updates the draft, Hủy keeps it, required, read-only, entity, 2.000 stress',async()=>{await open();await view('ft-few');
 const t=id=>ff(id).locator('.ff-trigger');assert.equal(await t('ft-few').getAttribute('aria-haspopup'),'dialog');
 await t('ft-few').click();await dlg().waitFor();await settle(300);assert.equal(await dlg().locator('h2').innerText(),'Chọn người nhận thông báo');assert.deepEqual((await ins()).selectedIds,['NV00001','NV00004'],'reopens with the field value');
 await row(2).click();await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.deepEqual(await draft('ft-few'),['NV00001','NV00004','NV00003']);assert.match(await t('ft-few').innerText(),/Nguyễn Văn An/);
 await t('ft-few').click();await dlg().waitFor();await settle(300);await dlg().locator('[data-ssd-clear]').click();await dlg().locator('[data-ssd-cancel]').click();await settle(400);assert.equal((await draft('ft-few')).length,3,'Hủy keeps the draft');
 assert.equal(await t('ft-count').innerText(),'Đã chọn 120 nhân viên');assert.equal(await ff('ft-many').locator('.tag-count').count(),1);
 await p.locator('[data-sdd=ft-empty] [data-sdd-validate]').click();await settle(150);assert.match(await ff('ft-empty').innerText(),/bắt buộc/);
 await t('ft-readonly').click({force:true});await settle(300);assert.equal(await dlg().count(),0,'read-only never opens');
 await t('ft-entity').click();await dlg().waitFor();await settle(300);assert.equal(await dlg().locator('h2').innerText(),'Chọn chức danh áp dụng');await row(1).click();await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.deepEqual(await draft('ft-entity'),['CD-01','CD-02']);
 await t('ft-server').click();await dlg().waitFor();await settle(800);assert.match(await dlg().locator('[data-ssd-list] .ssd-state').innerText(),/lỗi 503/);await dlg().locator('[data-ssd-retry]').click();await settle(800);await row(0).click();await dlg().locator('[data-ssd-confirm]').click();await settle(400);assert.deepEqual(await draft('ft-server'),['NV00001']);
 await t('ft-stress').click();await dlg().waitFor();await settle(300);assert.equal((await ins()).visible,2000);await dlg().locator('[data-ssd-all]').check();await settle(200);await dlg().locator('[data-ssd-confirm]').click();await settle(400);
 assert.equal((await draft('ft-stress')).length,2000-Math.floor(2000/17));assert.equal(await t('ft-stress').innerText(),'Đã chọn '+(2000-Math.floor(2000/17)).toLocaleString('vi-VN')+' nhân viên');
 await p.screenshot({path:path.join(out,'18-field-trigger.png')});});

await test('SD-19 Embedded Table Trigger: “+ Thêm …” opens the dialog, rows land in the lean Embedded Table, reopen preselected, remove row, no checkbox / bulk, 2.000 stress capped height',async()=>{await open();await view('et-users');
 const tables=()=>p.evaluate(()=>SEVAGO_SELECTION_DIALOG_DEMO.snapshot().tables);const card=id=>p.locator(`[data-sdd="${id}"]`);await settle(1200);
 await card('et-users').locator('[data-embedded-action=add-et-users]').click();await dlg().waitFor();await settle(300);await row(0).click();await row(1).click();await dlg().locator('[data-ssd-confirm]').click();await settle(900);
 assert.deepEqual((await tables())['et-users'],['NV00001','NV00002']);const f=await card('et-users').locator('iframe').elementHandle().then(h=>h.contentFrame());assert.equal(await f.locator('tr.record-row').count(),2);
 assert.equal(await f.locator('#select-all:visible,.row-select-control>input:visible,.toolbar:visible').count(),0,'no checkbox / bulk / toolbar');
 await card('et-titles').locator('[data-embedded-action=add-et-titles]').click();await dlg().waitFor();await settle(300);assert.deepEqual((await ins()).selectedIds,['CD-01','CD-02','CD-03']);await dlg().locator('[data-ssd-unpick="CD-02"]').click();await dlg().locator('[data-ssd-confirm]').click();await settle(900);assert.deepEqual((await tables())['et-titles'],['CD-01','CD-03']);
 await f.locator('tr.record-row').first().hover();await f.locator('tr.record-row').first().locator('[data-row-action=remove],button[aria-label*="Xóa"]').first().click();await settle(600);assert.deepEqual((await tables())['et-users'],['NV00002']);
 await card('et-stress').scrollIntoViewIfNeeded();await card('et-stress').locator('[data-embedded-action=add-et-stress]').click();await dlg().waitFor();await settle(300);await dlg().locator('[data-ssd-all]').check();await settle(200);await dlg().locator('[data-ssd-confirm]').click();await settle(1500);
 assert.equal((await tables())['et-stress'].length,2000-Math.floor(2000/17));assert.ok(await card('et-stress').locator('.sevago-embedded-body').evaluate(n=>n.clientHeight)<=302,'capped height');
 await p.screenshot({path:path.join(out,'19-table-trigger.png')});});

await test('SD-20 Chọn Pattern: rule table + one live Dropdown and one live Form Field Trigger side by side',async()=>{await open();
 assert.equal(await p.locator('[data-sdd=guide-rules] tbody tr').count(),6);assert.equal(await ff('guide-dropdown').locator('.ff-trigger').getAttribute('aria-haspopup'),'listbox');assert.equal(await ff('guide-dialog').locator('.ff-trigger').getAttribute('aria-haspopup'),'dialog');
 await ff('guide-dialog').locator('.ff-trigger').click();await dlg().waitFor();await settle(300);assert.equal((await ins()).mode,'multiple');await p.keyboard.press('Escape');await settle(300);});
}finally{fs.writeFileSync(path.join(__dirname,'selection-dialog-results.json'),JSON.stringify({generatedAt:new Date().toISOString(),url:URL,results,perf},null,1));
 console.log(results.filter(r=>r.status==='PASS').length+'/'+results.length+' PASS');await browser.close();}
})();
