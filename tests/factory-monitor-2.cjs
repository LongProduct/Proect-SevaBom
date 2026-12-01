const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6197';
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true}),p=await browser.newPage({viewport:{width:1728,height:1100}}),errors=[],results=[];
p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
let f;
const frame=async()=>{await p.waitForFunction(()=>document.querySelector('iframe[src*="factory-monitor-2-bundle"]'));f=p.frames().find(x=>x.url().includes('factory-monitor-2-bundle'));await f.waitForFunction(()=>!!window.SEVAGO_FM2_INSPECT);};
const snap=()=>f.evaluate(()=>window.SEVAGO_FM2_INSPECT());
async function focus(seat){await f.getByLabel('Tìm kiếm xuyên tầng').fill(seat.code);await f.getByRole('listbox').getByRole('button').filter({hasText:seat.code}).first().click();await f.waitForFunction(id=>window.SEVAGO_FM2_INSPECT().selectedSeatId===id,seat.id);await f.getByLabel('Xóa tìm kiếm',{exact:true}).click();await f.getByTestId('seat-actions').waitFor();}
async function confirm(){await f.getByTestId('dispatch-confirm-button').click();await f.getByTestId('dispatch-confirm').waitFor({state:'detached'});}
async function test(name,fn){try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.error('FAIL',name,e.message);await p.screenshot({path:'/tmp/fm2-failure.png'});throw e;}}
try {
await p.goto(URL+'/#/apps/manufacturing-execution/factory-layout-2');await frame();
await test('Three floors, computed counts, width/sidebar and mounted page isolation',async()=>{
 for(const [id,seats] of [['fl-hcm-a-g',330],['fl-hcm-a-1',397],['fl-hcm-a-l2',401]]){await f.getByLabel('Chọn Tầng hoặc Tổng quan').selectOption(id);assert.equal((await snap()).counts.seats,seats);}
 for(const width of [1366,1440,1600,1920]){await p.setViewportSize({width,height:1000});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await f.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 await p.locator('[data-sidebar-collapse]:visible').click();assert.equal(await p.locator('.sevago-shared-sidebar:visible').evaluate(x=>x.getBoundingClientRect().width),64);await p.locator('[data-sidebar-collapse]:visible').click();
 await p.setViewportSize({width:1728,height:1100});
 await p.evaluate(()=>window.__factoryFrame=document.querySelector('iframe[src*="factory-monitor-2-bundle"]'));
 await p.evaluate(()=>SEVAGO_SHELL.navigate('manufacturing-execution','bags'));await p.waitForFunction(()=>SEVAGO_BAG_INSPECT()?.ready);
 await p.evaluate(()=>SEVAGO_SHELL.navigate('manufacturing-execution','factory-layout-2'));
 assert(await p.evaluate(()=>window.__factoryFrame===document.querySelector('iframe[src*="factory-monitor-2-bundle"]')));assert.equal((await snap()).selectedFloorId,'fl-hcm-a-l2');
});
let worker,target,other,queueBag;
await test('Cross-floor search, empty Seat detail and Worker assign/move/remove with Preview → Confirm',async()=>{
 const s=await snap();
 target=s.seats.find(x=>x.floorId==='fl-hcm-a-l2'&&x.executionMode==='HUMAN_ONLY'&&x.configStatus==='ACTIVE'&&!x.workerId&&!x.bags.length&&s.workers.some(w=>w.unitId===x.unitId&&!w.assignedSeatId&&!w.isAbsentToday));
 assert(target);worker=s.workers.find(w=>w.unitId===target.unitId&&!w.assignedSeatId&&!w.isAbsentToday);
 other=s.seats.find(x=>x.id!==target.id&&x.unitId===target.unitId&&x.executionMode==='HUMAN_ONLY'&&x.configStatus==='ACTIVE'&&!x.workerId&&!x.bags.length);assert(other);
 await f.getByLabel('Chọn Tầng hoặc Tổng quan').selectOption('fl-hcm-a-g');await focus(target);assert.equal((await snap()).selectedFloorId,'fl-hcm-a-l2');
 await f.getByRole('button',{name:'Gán nhân viên…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(worker.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();
 assert.equal((await snap()).seats.find(x=>x.id===target.id).workerId,null);assert(await f.getByTestId('dispatch-confirm-button').isEnabled());await confirm();assert.equal((await snap()).seats.find(x=>x.id===target.id).workerId,worker.id);
 await f.getByRole('button',{name:'Chuyển NV sang Seat…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(other.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 let next=await snap();assert.equal(next.seats.find(x=>x.id===other.id).workerId,worker.id);assert.equal(next.seats.find(x=>x.id===target.id).workerId,null);assert.equal(next.workers.find(x=>x.id===worker.id).assignedSeatId,other.id);
 await focus(other);await f.getByRole('button',{name:'Gỡ nhân viên',exact:true}).click();await confirm();assert.equal((await snap()).workers.find(x=>x.id===worker.id).assignedSeatId,null);
 await focus(target);await f.getByRole('button',{name:'Gán nhân viên…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(worker.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
});
await test('Bag click-to-assign, multi-Bag drop, custody guard, transfer, detail, KPI and persistence',async()=>{
 let s=await snap();let wc=s.workcenters.find(w=>w.id===target.wcId);queueBag=s.queue.find(b=>b.unitId===target.unitId&&b.operationName===wc.operationName);assert(queueBag);
 await f.getByRole('button',{name:'Giao Bag chờ…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(queueBag.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 s=await snap();assert(s.seats.find(x=>x.id===target.id).bags.some(b=>b.id===queueBag.id));assert(!s.queue.some(b=>b.id===queueBag.id));assert.equal(s.workers.find(w=>w.id===worker.id).holdingBagCount,1);
 await f.getByRole('button',{name:'Gỡ nhân viên',exact:true}).click();assert.equal(await f.getByTestId('dispatch-confirm-button').isEnabled(),false);await f.getByRole('button',{name:'Hủy',exact:true}).click();
 // Fresh multi-Bag batch for a compatible pre-resourced Seat.
 s=await snap();const pair=s.queue.find(b=>s.queue.some(c=>c.id!==b.id&&c.unitId===b.unitId&&c.operationName===b.operationName)&&s.seats.some(x=>x.floorId==='fl-hcm-a-l2'&&x.unitId===b.unitId&&s.workcenters.find(w=>w.id===x.wcId)?.operationName===b.operationName&&(x.executionMode==='HUMAN_ONLY'?x.workerId:x.machineId))); assert(pair);
 const batch=s.queue.filter(b=>b.unitId===pair.unitId&&b.operationName===pair.operationName).slice(0,2);
 const receiving=s.seats.find(x=>x.floorId==='fl-hcm-a-l2'&&x.unitId===pair.unitId&&x.configStatus==='ACTIVE'&&s.workcenters.find(w=>w.id===x.wcId)?.operationName===pair.operationName&&(x.executionMode==='HUMAN_ONLY'?x.workerId:x.machineId));assert(receiving);
 await focus(receiving);const dt=await f.evaluateHandle(bagIds=>{const d=new DataTransfer();d.setData('application/x-sevago-dispatch',JSON.stringify({kind:'BAG',bagIds}));return d;},batch.map(b=>b.id));
 await f.locator(`[data-seat-id="${receiving.id}"]`).dispatchEvent('drop',{dataTransfer:dt});await confirm();s=await snap();assert(batch.every(b=>s.seats.find(x=>x.id===receiving.id).bags.some(x=>x.id===b.id)));
 // Transfer the IN Bag to another eligible, already resourced Seat.
 const dest=s.seats.find(x=>x.id!==target.id&&x.floorId===target.floorId&&x.configStatus==='ACTIVE'&&x.executionMode==='HUMAN_ONLY'&&x.workerId&&x.unitId===target.unitId);assert(dest);
 await focus(target);await f.getByRole('button',{name:'Chuyển Bag…',exact:true}).click();await f.getByText(queueBag.code,{exact:true}).first().locator('..').locator('input[type=checkbox]').check();await f.getByLabel('Lọc danh sách').fill(dest.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 s=await snap();assert(!s.seats.find(x=>x.id===target.id).bags.some(b=>b.id===queueBag.id));assert(s.seats.find(x=>x.id===dest.id).bags.some(b=>b.id===queueBag.id));assert(s.activity.some(e=>e.type==='BAG_TRANSFER'));
 await focus(dest);await f.getByText(queueBag.code,{exact:true}).first().dblclick();await f.getByRole('dialog').waitFor();await f.getByRole('dialog').getByRole('button').last().click();
 const before=await snap();await p.waitForTimeout(500);await p.reload();await frame();const after=await snap();
 for(const id of [target.id,dest.id,receiving.id]){const a=before.seats.find(s=>s.id===id),b=after.seats.find(s=>s.id===id);assert.deepEqual(b.bags,a.bags);assert.equal(b.workerId,a.workerId);}
 assert.deepEqual(after.queue,before.queue);assert.deepEqual(after.activity,before.activity);
});
await test('Machine assign, transfer and remove maintain one-to-one mapping',async()=>{
 let s=await snap();const machine=s.machines.find(m=>m.siteId==='site-svg-hcm'&&!m.assignedSeatId&&m.runtimeStatus==='AVAILABLE'&&s.seats.filter(x=>x.unitId===m.unitId&&x.executionMode==='HUMAN_MACHINE'&&x.configStatus==='ACTIVE'&&!x.machineId&&!x.bags.length).length>=2);assert(machine);
 const targets=s.seats.filter(x=>x.unitId===machine.unitId&&x.executionMode==='HUMAN_MACHINE'&&x.configStatus==='ACTIVE'&&!x.machineId&&!x.bags.length).slice(0,2);
 await focus(targets[0]);await f.getByRole('button',{name:'Gán máy…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(machine.assetCode);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 await f.getByRole('button',{name:'Chuyển máy sang Seat…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(targets[1].code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 s=await snap();assert.equal(s.seats.filter(x=>x.machineId===machine.id).length,1);assert.equal(s.machines.find(m=>m.id===machine.id).assignedSeatId,targets[1].id);
 await focus(targets[1]);await f.getByRole('button',{name:'Gỡ máy',exact:true}).click();await confirm();assert.equal((await snap()).machines.find(m=>m.id===machine.id).assignedSeatId,null);
});
await test('Resource glyph, child Bag detail and guarded simulation keep identity and persist clocks',async()=>{
 let s=await snap();const held=s.seats.find(x=>x.siteId==='site-svg-hcm'&&x.bags.some(b=>b.childBags.length)&&(x.executionMode==='HUMAN_ONLY'?x.workerId:x.machineId));assert(held);
 await focus(held);await f.locator(`[data-seat-id="${held.id}"] [data-resource-kind]`).first().click();
 await f.waitForFunction(()=>[...document.querySelectorAll('[role=tab]')].some(e=>e.textContent.trim()==='Nguồn lực'&&e.getAttribute('aria-selected')==='true'));assert.equal(await f.getByRole('tab',{name:'Nguồn lực',exact:true}).getAttribute('aria-selected'),'true');
 await f.getByRole('tab',{name:/^Bag \(/}).click();const parent=held.bags.find(b=>b.childBags.length),child=parent.childBags[0];
 const card=f.getByText(parent.code,{exact:true}).locator('xpath=ancestor::div[@draggable="true"]');await card.getByLabel('Mở rộng Bag con',{exact:true}).click();await f.getByText(child.code,{exact:true}).dblclick();
 const dialog=f.getByRole('dialog',{name:`Chi tiết Bag ${child.code}`,exact:true});await dialog.waitFor();assert((await dialog.innerText()).includes(`Bag mẹ: ${parent.code}`));await dialog.getByLabel('Đóng hộp thoại',{exact:true}).click();
 const before=await snap();await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByRole('button',{name:/Mô phỏng dữ liệu trực tiếp/}).click();await f.getByRole('button',{name:'Demo Settings',exact:true}).click();
 await p.waitForTimeout(4300);await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByRole('button',{name:/Mô phỏng dữ liệu trực tiếp/}).click();await f.getByRole('button',{name:'Demo Settings',exact:true}).click();
 const after=await snap();const bags=x=>x.seats.flatMap(s=>s.bags).map(b=>b.id).sort();assert.deepEqual(bags(after),bags(before));assert.deepEqual(after.workers.map(w=>[w.id,w.assignedSeatId]),before.workers.map(w=>[w.id,w.assignedSeatId]));
 const clocks=after.seats.flatMap(s=>s.bags).map(b=>[b.id,b.onSetupSeconds,b.pauseSeconds,b.pendingSeconds]);assert.notDeepEqual(clocks,before.seats.flatMap(s=>s.bags).map(b=>[b.id,b.onSetupSeconds,b.pauseSeconds,b.pendingSeconds]));
 await p.waitForTimeout(500);await p.reload();await frame();const restored=await snap();assert.deepEqual(restored.seats.flatMap(s=>s.bags).map(b=>[b.id,b.onSetupSeconds,b.pauseSeconds,b.pendingSeconds]),clocks);
});
await test('Physical object detail and confirmed Reset restore baseline while preserving layouts',async()=>{
 await f.getByLabel('Chọn Tầng hoặc Tổng quan').selectOption('fl-hcm-a-g');
 await f.getByRole('button',{name:'Fit View',exact:true}).click();const object=f.locator('[data-layout-object="g-room-001"]');await object.click();await f.getByTestId('physical-detail').waitFor();assert((await f.getByTestId('physical-detail').innerText()).includes('Phòng xử'));
 await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByTestId('reset-demo-data').click();await f.getByRole('button',{name:'Hủy',exact:true}).click();assert((await snap()).activity.length>0);
 await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByTestId('reset-demo-data').click();await confirm();await p.waitForTimeout(500);await frame();assert.equal((await snap()).activity.length,0);assert.equal(await f.evaluate(()=>localStorage.getItem('sevago_factory2_runtime_v1')),null);assert(await f.evaluate(()=>!!localStorage.getItem('sevago_layout_builder_v1')));
});
await p.screenshot({path:'/tmp/sevago-fm2-tested.png'});
assert.deepEqual(errors,[]);
} finally {fs.writeFileSync('tests/factory-monitor-2-results.json',JSON.stringify({at:new Date().toISOString(),url:URL,results,errors},null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
