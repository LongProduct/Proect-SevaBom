const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6197';
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true}),p=await browser.newPage({viewport:{width:1728,height:1100}}),errors=[],results=[];
p.on('pageerror',e=>errors.push(e.message));
let f;
const frame=async()=>{await p.waitForFunction(()=>document.querySelector('iframe[src*="factory-monitor-2-bundle"]'));f=p.frames().find(x=>x.url().includes('factory-monitor-2-bundle'));await f.waitForFunction(()=>!!window.SEVAGO_FM2_INSPECT);};
const snap=()=>f.evaluate(()=>window.SEVAGO_FM2_INSPECT());
const docs=()=>f.evaluate(()=>JSON.parse(localStorage.getItem('sevago_layout_builder_v1')));
const floorButtons=()=>f.locator('[aria-label="Chọn tầng nhà máy"] button').evaluateAll(bs=>bs.map(b=>b.innerText.split('\n')[0].trim()).filter(Boolean));
const goFloor=async id=>{const label={'fl-hcm-a-g':'G','fl-hcm-a-1':'L1','fl-hcm-a-l2':'L2'}[id];await f.locator('[aria-label="Chọn tầng nhà máy"] button').evaluateAll((bs,l)=>bs.find(b=>b.innerText.split('\n')[0].trim()===l)?.click(),label);await f.waitForFunction(x=>window.SEVAGO_FM2_INSPECT().selectedFloorId===x,id);};
async function test(name,fn){try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.error('FAIL',name,e.message);await p.screenshot({path:'/tmp/fm2-restoration-failure.png'});}}
try{
await p.goto(URL+'/#/apps/manufacturing-execution/factory-layout-2');await frame();
await test('Only G / L1 / L2 in building A (Floor Navigation and Global Header scope); demo T2–T4 not restored',async()=>{
 assert.deepEqual((await floorButtons()).sort(),['G','L1','L2']);
 const s=await snap();assert(!s.seats.some(x=>['fl-hcm-a-2','fl-hcm-a-3','fl-hcm-a-4'].includes(x.floorId)));
 const opts=await p.evaluate(()=>[...document.querySelectorAll('select,[role="option"],option')].map(e=>e.textContent).join('|'));assert(!/T2 ·|T3 ·|T4 ·/.test(opts),'no demo floor option in the header');
});
await test('Tầng trệt in landscape: rooms upright, Phòng xử bottom-right, Monitor canvas wider than tall',async()=>{
 await goFloor('fl-hcm-a-g');const g=(await docs()).find(d=>d.id==='builtin:fl-hcm-a-g');
 assert(g.canvasWidth>g.canvasHeight);assert.equal(g.layoutRestorationVersion,3);assert.equal(g.reference.rotation,270);
 const px=g.objects.find(o=>o.label==='Phòng xử');assert(px.x+px.w/2>g.canvasWidth*0.6&&px.y+px.h/2>g.canvasHeight*0.6);
 await f.getByRole('button',{name:'Fit View',exact:true}).click();await p.waitForTimeout(300);
 const box=await f.locator('[data-machine-component]').evaluateAll(es=>{const r=es.map(e=>e.getBoundingClientRect());return {w:Math.max(...r.map(x=>x.right))-Math.min(...r.map(x=>x.left)),h:Math.max(...r.map(x=>x.bottom))-Math.min(...r.map(x=>x.top))};});
 assert(box.w>box.h,`machines spread horizontally (${Math.round(box.w)}×${Math.round(box.h)})`);
});
await test('Equipment uses the approved asset named on the PDF; flagged items show the PDF name and a review note',async()=>{
 const t=await f.locator('[data-machine-component="g-generic-machine-170"] [title]').first().getAttribute('title');assert.match(t,/Máy nấu kim loại SF8-H5/);
 const tank=await f.locator('[data-machine-component="g-generic-machine-164"] [title]').first().getAttribute('title');assert.match(tank,/Bồn dụng cụ/);
 const wc=await f.locator('[data-machine-component="g-generic-machine-048"] [title]').first().getAttribute('title');assert.match(wc,/Cần xác minh: bản vẽ không ghi là máy/);
 const variants=await f.locator('[data-machine-variant]').evaluateAll(es=>[...new Set(es.map(e=>e.getAttribute('data-machine-variant')))]);assert(variants.length>=10,`${variants.length} asset variants on G`);
});
await test('Builder reference overlay turns with the floor; Edit → Save → Reload keeps the landscape layout and ids',async()=>{
 await f.getByRole('tab',{name:'Chỉnh sửa',exact:true}).click();
 await f.getByRole('button',{name:'Bản vẽ gốc',exact:true}).click();const ref=f.locator('[data-builder-reference]');await ref.waitFor();
 assert.equal(await ref.getAttribute('data-reference-rotation'),'270');assert.match(await ref.evaluate(e=>e.style.transform),/rotate\(-90deg\)/);
 const before=(await docs()).find(d=>d.id==='builtin:fl-hcm-a-g');
 await f.getByRole('button',{name:'Lưu',exact:true}).click();await p.waitForTimeout(300);
 await p.reload();await frame();await goFloor('fl-hcm-a-g');
 const after=(await docs()).find(d=>d.id==='builtin:fl-hcm-a-g');
 assert.deepEqual([after.canvasWidth,after.canvasHeight],[before.canvasWidth,before.canvasHeight]);assert.deepEqual(after.objects.map(o=>o.id),before.objects.map(o=>o.id));
 const restoration=await f.evaluate(()=>JSON.parse(localStorage.getItem('sevago_factory2_restoration_backups_v1')));for(const id of ['builtin:fl-hcm-a-g','builtin:fl-hcm-a-1','builtin:fl-hcm-a-l2'])assert(restoration[id]?.kind==='restoration-delta-v1');
});
await test('Monitor and Dispatch still work on the turned floor (machine click opens its Seat)',async()=>{
 await f.getByRole('tab',{name:'Giám sát',exact:true}).click();await goFloor('fl-hcm-a-g');
 const s=await snap(),seatId=Object.entries(s.seatHosts).find(([id,c])=>c==='MACHINE'&&s.seats.some(x=>x.id===id&&x.floorId==='fl-hcm-a-g'))[0];
 const el=f.locator(`[data-machine-owner-seat="${seatId}"] [data-seat-id]`).first();await el.scrollIntoViewIfNeeded().catch(()=>{});
 await el.dispatchEvent('click');await f.waitForFunction(id=>window.SEVAGO_FM2_INSPECT().selectedSeatId===id,seatId);
 assert.deepEqual(errors,[]);
});
}finally{
 fs.writeFileSync('tests/factory-layout-restoration-results.json',JSON.stringify({at:new Date().toISOString(),url:URL,results,errors},null,2));
 await browser.close();if(results.some(r=>r.status==='FAIL'))process.exitCode=1;
}
})();
