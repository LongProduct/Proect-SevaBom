const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6197';
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true}),p=await browser.newPage({viewport:{width:1728,height:1100}}),errors=[],results=[];
p.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.message);});
let f;
const frame=async()=>{await p.waitForFunction(()=>document.querySelector('iframe[src*="factory-monitor-2-bundle"]'));f=p.frames().find(x=>x.url().includes('factory-monitor-2-bundle'));await f.waitForFunction(()=>!!window.SEVAGO_FM2_INSPECT);};
const snap=()=>f.evaluate(()=>window.SEVAGO_FM2_INSPECT());
// Floor changes go through the in-page Floor Navigation (Site/Building/Floor selectors moved to the Global Header).
const goFloor=async id=>{const label={'fl-hcm-a-g':'G','fl-hcm-a-1':'L1','fl-hcm-a-l2':'L2'}[id];await f.locator('[aria-label="Chọn tầng nhà máy"] button').evaluateAll((bs,l)=>bs.find(b=>b.innerText.split('\n')[0].trim()===l)?.click(),label);await f.waitForFunction(x=>window.SEVAGO_FM2_INSPECT().selectedFloorId===x,id);};
// Monitor is view-only; Seat dispatch actions live in Dispatch mode (per-resource menus + primary Giao Bag).
async function mode(name){const tab=f.getByRole('tab',{name,exact:true});if(await tab.getAttribute('aria-selected')!=='true')await tab.click();}
async function focus(seat,m='DISPATCH'){await mode('Giám sát');await f.getByLabel('Tìm kiếm xuyên tầng').fill(seat.code);await f.getByRole('listbox').getByRole('button').filter({hasText:seat.code}).first().click();await f.waitForFunction(id=>window.SEVAGO_FM2_INSPECT().selectedSeatId===id,seat.id);await f.getByLabel('Xóa tìm kiếm',{exact:true}).click();
 if(m==='DISPATCH'){assert.equal(await f.getByTestId('seat-actions').count(),0,'Monitor must not show dispatch actions');await mode('Điều phối');await f.waitForFunction(id=>window.SEVAGO_FM2_INSPECT().selectedSeatId===id,seat.id);await f.getByTestId('seat-actions').waitFor();}}
async function menu(trigger,item){await f.getByRole('button',{name:trigger,exact:true}).click();await f.getByRole('menuitem',{name:item,exact:true}).click();}
async function confirm(){await f.getByTestId('dispatch-confirm-button').click();await f.getByTestId('dispatch-confirm').waitFor({state:'detached'});}
async function test(name,fn){try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.error('FAIL',name,e.message);await p.screenshot({path:'/tmp/fm2-failure.png'});throw e;}}
try {
await p.goto(URL+'/#/apps/manufacturing-execution/factory-layout-2');await frame();
await test('Three floors, computed counts, width/sidebar and mounted page isolation',async()=>{
 for(const [id,seats] of [['fl-hcm-a-g',330],['fl-hcm-a-1',409],['fl-hcm-a-l2',409]]){await goFloor(id);assert.equal((await snap()).counts.seats,seats);}
 for(const width of [1366,1440,1600,1920]){await p.setViewportSize({width,height:1000});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.equal(await f.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);}
 await p.locator('[data-sidebar-collapse]:visible').click();
 await p.waitForFunction(()=>document.querySelector('.me-workspace .sevago-shared-sidebar')?.getBoundingClientRect().width===56);
 assert.equal(await p.locator('.sevago-shared-sidebar:visible').evaluate(x=>x.getBoundingClientRect().width),56);
 await p.locator('[data-sidebar-collapse]:visible').click();
 await p.waitForFunction(()=>document.querySelector('.me-workspace .sevago-shared-sidebar')?.getBoundingClientRect().width===214);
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
 await goFloor('fl-hcm-a-g');await focus(target);assert.equal((await snap()).selectedFloorId,'fl-hcm-a-l2');
 await f.getByRole('button',{name:'Gán nhân viên…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(worker.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();
 assert.equal((await snap()).seats.find(x=>x.id===target.id).workerId,null);assert(await f.getByTestId('dispatch-confirm-button').isEnabled());await confirm();assert.equal((await snap()).seats.find(x=>x.id===target.id).workerId,worker.id);
 await menu('Thao tác nhân viên','Chuyển NV sang Seat…');await f.getByLabel('Lọc danh sách').fill(other.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 let next=await snap();assert.equal(next.seats.find(x=>x.id===other.id).workerId,worker.id);assert.equal(next.seats.find(x=>x.id===target.id).workerId,null);assert.equal(next.workers.find(x=>x.id===worker.id).assignedSeatId,other.id);
 await focus(other);await menu('Thao tác nhân viên','Gỡ nhân viên');await confirm();assert.equal((await snap()).workers.find(x=>x.id===worker.id).assignedSeatId,null);
 await focus(target);await f.getByRole('button',{name:'Gán nhân viên…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(worker.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
});
await test('Bag click-to-assign, multi-Bag drop, custody guard, transfer, detail, KPI and persistence',async()=>{
 let s=await snap();let wc=s.workcenters.find(w=>w.id===target.wcId);queueBag=s.queue.find(b=>b.unitId===target.unitId&&b.operationName===wc.operationName);assert(queueBag);
 await f.getByRole('button',{name:'Giao Bag',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(queueBag.code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 s=await snap();assert(s.seats.find(x=>x.id===target.id).bags.some(b=>b.id===queueBag.id));assert(!s.queue.some(b=>b.id===queueBag.id));assert.equal(s.workers.find(w=>w.id===worker.id).holdingBagCount,1);
 await menu('Thao tác nhân viên','Gỡ nhân viên');assert.equal(await f.getByTestId('dispatch-confirm-button').isEnabled(),false);await f.getByRole('button',{name:'Hủy',exact:true}).click();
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
 await focus(dest,'MONITOR');await f.getByText(queueBag.code,{exact:true}).first().dblclick();await f.getByRole('dialog').waitFor();await f.getByRole('dialog').getByRole('button').last().click();
 const before=await snap();await p.waitForTimeout(500);await p.reload();await frame();const after=await snap();
 for(const id of [target.id,dest.id,receiving.id]){const a=before.seats.find(s=>s.id===id),b=after.seats.find(s=>s.id===id);assert.deepEqual(b.bags,a.bags);assert.equal(b.workerId,a.workerId);}
 assert.deepEqual(after.queue,before.queue);assert.deepEqual(after.activity,before.activity);
});
await test('Machine assign, transfer and remove maintain one-to-one mapping',async()=>{
 let s=await snap();
 // Capability registry: machines are assigned only at Machine-hosted positions (never at a table's Worker Seat).
 const free=x=>s.seatHosts[x.id]==='MACHINE'&&x.executionMode==='HUMAN_MACHINE'&&x.configStatus==='ACTIVE'&&!x.machineId&&!x.bags.length;
 const machine=s.machines.find(m=>m.siteId==='site-svg-hcm'&&!m.assignedSeatId&&m.runtimeStatus==='AVAILABLE'&&s.seats.filter(x=>x.unitId===m.unitId&&free(x)).length>=2);assert(machine);
 const targets=s.seats.filter(x=>x.unitId===machine.unitId&&free(x)).slice(0,2);
 await focus(targets[0]);await f.getByRole('button',{name:'Gán máy…',exact:true}).click();await f.getByLabel('Lọc danh sách').fill(machine.assetCode);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 await menu('Thao tác máy','Chuyển máy sang Seat…');await f.getByLabel('Lọc danh sách').fill(targets[1].code);await f.getByTestId('seat-action-candidates').getByRole('button').first().click();await confirm();
 s=await snap();assert.equal(s.seats.filter(x=>x.machineId===machine.id).length,1);assert.equal(s.machines.find(m=>m.id===machine.id).assignedSeatId,targets[1].id);
 await focus(targets[1]);await menu('Thao tác máy','Gỡ máy');await confirm();assert.equal((await snap()).machines.find(m=>m.id===machine.id).assignedSeatId,null);
});
await test('Resource glyph, child Bag detail and guarded simulation keep identity and persist clocks',async()=>{
 let s=await snap();const held=s.seats.find(x=>x.siteId==='site-svg-hcm'&&x.bags.some(b=>b.childBags.length)&&(x.executionMode==='HUMAN_ONLY'?x.workerId:x.machineId));assert(held);
 await focus(held,'MONITOR');const glyph=f.locator(`[data-seat-id="${held.id}"] [data-resource-kind]`).first();if(await glyph.count())await glyph.click();else await f.getByRole('tab',{name:'Nguồn lực',exact:true}).click();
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
await test('Monitor: background objects not selectable, machine drawing opens its Seat; confirmed Reset restores baseline',async()=>{
 await mode('Giám sát');await goFloor('fl-hcm-a-g');
 await f.getByRole('button',{name:'Fit View',exact:true}).click();
 // a room (background) is not interactive: clicking it must not select anything nor open a panel
 await f.locator('[data-layout-object="g-room-001"]').click({force:true});
 assert.equal((await snap()).selectedSeatId,null);assert.equal(await f.getByLabel('Chi tiết khu vực').count(),0);
 assert.equal(await f.locator('[data-layout-object="g-room-001"]').evaluate(e=>getComputedStyle(e).pointerEvents),'none');
 // unified machine component: one node per machine Seat, no SeatCard stacked on the drawing
 const node=f.locator('[data-machine-node]').first();await node.waitFor();const seatId=await node.getAttribute('data-seat-id');
 assert.equal(await f.locator(`[data-seat-id="${seatId}"]`).count(),1);
 await node.click();await f.waitForFunction(id=>window.SEVAGO_FM2_INSPECT().selectedSeatId===id,seatId);
 // Machine Library V2: machine status is ON/OFF only; motion runs only for ON machines at machine-level zoom.
 assert(await f.locator('[data-machine-node][data-machine-running="true"]').count()>0,'ON motion remains available at overview zoom');
 const onNode=f.locator('[data-machine-node][data-machine-status="ON"][data-seat-id]').first();const onId=await onNode.getAttribute('data-seat-id');const onSeat=(await snap()).seats.find(x=>x.id===onId);
 await focus(onSeat,'MONITOR');const focused=f.locator(`[data-machine-node][data-seat-id="${onSeat.id}"]`);
 assert.equal(await focused.getAttribute('data-machine-running'),'true');const drawing=focused.locator('xpath=..');assert.equal(await drawing.locator('svg.mv2-stopped').count(),0);
 const anim=await drawing.evaluate(e=>[...e.querySelectorAll('[class*="mv2-"]')].map(x=>getComputedStyle(x).animationPlayState).filter(Boolean));assert(anim.includes('running'));
 const offNode=f.locator('[data-machine-node][data-machine-status="OFF"]').first();if(await offNode.count()){assert.equal(await offNode.getAttribute('data-machine-running'),'false');}
 await mode('Giám sát');
 await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByTestId('reset-demo-data').click();await f.getByRole('button',{name:'Hủy',exact:true}).click();assert((await snap()).activity.length>0);
 await f.getByRole('button',{name:'Demo Settings',exact:true}).click();await f.getByTestId('reset-demo-data').click();await confirm();await p.waitForTimeout(500);await frame();assert.equal((await snap()).activity.length,0);assert.equal(await f.evaluate(()=>localStorage.getItem('sevago_factory2_runtime_v1')),null);assert(await f.evaluate(()=>!!localStorage.getItem('sevago_layout_builder_v1')));
});
await test('Global Header Production Scope: Site/Tòa nhà/Tầng only in the header, two-way sync, no KPI bar, canvas fills, other pages unaffected',async()=>{
 await mode('Giám sát');const trig=p.locator('[data-fm2-scope]');assert(await trig.isVisible(),'scope selector in the Global Header');
 assert.equal(await f.locator('[aria-label="Chọn Tầng hoặc Tổng quan"],[aria-label="Chọn Site"],[aria-label="Chọn Tòa nhà"]').count(),0,'no duplicate in-page scope selectors');
 assert.equal(await f.getByText('Seat chạy').count(),0);assert.equal(await f.getByRole('button',{name:/Tỷ trọng/}).count(),0,'KPI summary section removed');
 assert((await snap()).counts.seats>0,'KPI data / logic still available');
 const canvasBefore=await f.locator('[aria-label="Chọn tầng nhà máy"]').evaluate(e=>e.closest('.flex-1')?.getBoundingClientRect().height??0);
 await trig.click();const pop=p.locator('#fm2-production-scope');await pop.waitFor();
 assert.equal((await pop.locator('.bag-scope-hierarchy').textContent()).replace(/\s+/g,' ').trim(),'Site → Tòa nhà → Tầng');
 await pop.locator('[data-scope-field="floor"]').click();await p.locator('.bag-scope-options [role=option]').filter({hasText:/^L2/}).click();
 assert.notEqual((await snap()).selectedFloorId,'fl-hcm-a-l2','draft only until Áp dụng');
 await pop.locator('[data-scope-apply]').click();await f.waitForFunction(()=>window.SEVAGO_FM2_INSPECT().selectedFloorId==='fl-hcm-a-l2');
 assert.match(await trig.innerText(),/L2/);
 await goFloor('fl-hcm-a-1');await p.waitForFunction(()=>/L1/.test(document.querySelector('[data-fm2-scope]').textContent));
 await trig.click();await pop.locator('[data-scope-field="floor"]').click();await p.locator('.bag-scope-options [role=option]').filter({hasText:'Tổng quan Tòa nhà'}).click();await pop.locator('[data-scope-apply]').click();
 await f.waitForFunction(()=>window.SEVAGO_FM2_INSPECT().physicalViewMode!=='FLOOR_LAYOUT');assert.match(await trig.innerText(),/Tổng quan Tòa nhà/);
 await goFloor('fl-hcm-a-g');
 const h=await f.evaluate(()=>{const r=document.querySelector('[aria-label="Chọn tầng nhà máy"]').closest('main,section,div.relative')?.getBoundingClientRect();return {bottom:r?.bottom??0,vh:innerHeight};});assert(h.vh-h.bottom<4,'canvas fills the available height');void canvasBefore;
 await p.goto(URL+'/#/apps/manufacturing-execution/bags');await p.waitForTimeout(1500);
 assert.equal(await trig.isVisible(),false,'Layout nhà máy 2 scope hidden on other pages');assert(await p.locator('[data-sevago-header-slot="manufacturing-execution:bags"]').isVisible(),'Bag page keeps its own Production Scope');
 await p.goto(URL+'/#/apps/manufacturing-execution/factory-layout-2');await frame();await p.waitForTimeout(500);assert(await trig.isVisible());
});
await test('Machine V2.1: undistorted 24 assets at several scales, semantic-zoom overlays, independent status, Detail summary and responsive panel',async()=>{
 // 1) all 24 assets in the Playground at 0.75×, 1× and 2×: viewBox = visual bounds, meet (never stretched), no abnormal padding, no clipping
 await mode('Giám sát');await f.getByRole('button',{name:/Object Library/}).first().click();
 for(const sc of ['0.75×','1×','2×']){await f.getByRole('button',{name:sc,exact:true}).first().click();await p.waitForTimeout(150);
  const r=await f.evaluate(()=>[...document.querySelectorAll('svg[data-machine-variant]')].map(svg=>{const vb=svg.viewBox.baseVal,bb=svg.getBBox();return {v:svg.getAttribute('data-machine-variant'),par:svg.getAttribute('preserveAspectRatio'),fill:Math.max(bb.width/vb.width,bb.height/vb.height),inside:bb.x>=vb.x-1&&bb.y>=vb.y-1&&bb.x+bb.width<=vb.x+vb.width+1&&bb.y+bb.height<=vb.y+vb.height+1};}));
  assert.equal(new Set(r.map(x=>x.v)).size,25,'25 machine variants rendered (V2.1 incl. HTJ Machine)');
  for(const x of r){assert.equal(x.par,'xMidYMid meet',x.v);assert(x.fill>=0.97,`${x.v} padding ${x.fill}`);assert(x.inside,`${x.v} clipped`);}}
 await f.getByRole('button',{name:'Quay lại Layout nhà máy',exact:true}).click();
 // 2) semantic zoom on the ground floor: far = drawing + dot, medium = + avatar/Bag count, near = + names; no overlap
 await goFloor('fl-hcm-a-g');await f.getByRole('button',{name:'Fit View',exact:true}).click();await p.waitForTimeout(400);
  // far (fit view): only the ON/OFF dot is drawn on machines
 assert.equal(await f.locator('[data-machine-component] [data-machine-avatar]').count(),0,'no avatars at overview zoom');
 assert(await f.locator('[data-machine-component] [data-machine-dot]').count()>0);
 const s=await snap();const nodeInfo=async()=>f.locator('[data-machine-node][data-seat-id]').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect(),q=s=>e.parentElement.querySelector(s)?.getBoundingClientRect();return{id:e.getAttribute('data-seat-id'),status:e.getAttribute('data-machine-status'),running:e.getAttribute('data-machine-running'),w:r.width,h:r.height,av:q('[data-machine-avatar]'),bag:q('[data-machine-bags]'),labels:(e.getAttribute('data-overlay')||'').includes('labels')}}));
 // undistorted drawn rect: interactive box ratio equals the asset's visual-bounds ratio
 const ratios=await f.locator('[data-machine-node][data-seat-id]').evaluateAll(es=>es.slice(0,60).map(e=>{const svg=e.parentElement.querySelector('svg[data-machine-variant]');const vb=svg.viewBox.baseVal;const r=getComputedStyle(e);return Math.abs(parseFloat(r.width)/parseFloat(r.height)-vb.width/vb.height)/(vb.width/vb.height);}));
 assert(ratios.length>0&&ratios.every(x=>x<0.03),'machine drawn without distortion');
 const overlap=(a,b)=>a&&b&&!(a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top);
 for(const target of ['SEAT_DETAIL']){
  const one=s.seats.find(x=>x.floorId==='fl-hcm-a-g'&&x.executionMode==='HUMAN_MACHINE'&&x.overlayWorkerId&&x.bags.length===0&&s.machines.some(m=>m.id===x.machineId));
  if(one){await focus(one,'MONITOR');const info=(await nodeInfo()).find(n=>n.id===one.id);if(info){assert(info.av,'avatar shows with 0 Bag');assert(!info.bag,'no Bag badge at 0');}}
  const infos=await nodeInfo();assert(infos.every(n=>!overlap(n.av,n.bag)),'avatar and Bag badge never overlap');
  assert(infos.filter(n=>n.running==='true').every(n=>n.status==='ON'),'only ON machines move');}
 // 3) per-machine status, not a global switch
 const st=s.seats.filter(x=>x.floorId==='fl-hcm-a-g'&&x.machineId).map(x=>s.machines.find(m=>m.id===x.machineId)?.runtimeStatus);assert(st.some(v=>v==='RUNNING'||v==='SETUP')&&st.some(v=>v!=='RUNNING'&&v!=='SETUP'));
 // 4) click a machine: Summary visible at once, WC not highlighted together with the machine
 const target=s.seats.find(x=>x.floorId==='fl-hcm-a-g'&&x.executionMode==='HUMAN_MACHINE'&&x.machineId&&!x.overlayWorkerId);await focus(target,'MONITOR');
 await f.locator(`[data-machine-node][data-seat-id="${target.id}"]`).click();
 const sum=f.getByTestId('machine-summary');await sum.waitFor();const txt=await sum.innerText();
 assert(txt.includes('Chưa gán nhân viên'));assert(/Máy (ON|OFF)/.test(await f.getByTestId('summary-status').innerText()));
 assert.equal(await f.getByTestId('summary-bags').innerText(),target.bags.length?`${target.bags.length} Bag`+(target.bags.some(b=>b.childBags.length)?` · ${target.bags.reduce((a,b)=>a+b.childBags.length,0)} con`:''):'Chưa có Bag');
 const m=s.machines.find(x=>x.id===target.machineId);assert(!txt.includes(target.code),'no Seat code in header');assert(!/Overlay/i.test(txt));
 assert.equal(await f.locator('.border-blue-500.border-\\[1\\.5px\\]').count(),0,'WC frame not highlighted together with machine');
 // 5) responsive detail: desktop 360–400, tablet 320–360, mobile bottom sheet; no horizontal overflow; close button visible
 for(const [w,min,max] of [[1900,360,400],[1200,320,360],[760,0,0]]){await p.setViewportSize({width:w,height:900});await p.waitForTimeout(250);
  const r=await f.getByTestId('detail-panel').evaluate(e=>{const b=e.getBoundingClientRect(),c=e.querySelector('[aria-label="Đóng chi tiết Seat"]').getBoundingClientRect();return{w:b.width,vw:innerWidth,overflow:e.scrollWidth>e.clientWidth+1,closeIn:c.right<=innerWidth&&c.top>=0&&c.bottom<=innerHeight};});
  assert(!r.overflow,'no horizontal overflow');assert(r.closeIn,'close button visible');
  if(r.vw>=768)assert(r.w>=(r.vw>=1024?360:320)&&r.w<=(r.vw>=1024?400:360),`panel ${r.w}px at ${r.vw}`);else assert(Math.abs(r.w-r.vw)<2,'mobile sheet spans the width');console.log('detail',w,JSON.stringify(r));}
 await p.setViewportSize({width:1728,height:1100});
});
await p.screenshot({path:'/tmp/sevago-fm2-tested.png'});
assert.deepEqual(errors,[]);
} finally {fs.writeFileSync('tests/factory-monitor-2-results.json',JSON.stringify({at:new Date().toISOString(),url:URL,results,errors},null,2));await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
