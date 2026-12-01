const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6197';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true}),p=await browser.newPage({viewport:{width:1920,height:1100}}),errors=[],results=[];p.on('pageerror',e=>errors.push(e.message));let f;
const frame=async()=>{await p.waitForFunction(()=>!!document.querySelector('iframe[src*="factory-monitor-2-bundle"]'));f=p.frames().find(f=>f.url().includes('factory-monitor-2-bundle'));await f.waitForFunction(()=>!!window.SEVAGO_FM2_INSPECT);};
const snap=()=>f.evaluate(()=>window.SEVAGO_FM2_INSPECT());
const docs=()=>f.evaluate(()=>JSON.parse(localStorage.getItem('sevago_layout_builder_v1')));
const input=label=>f.getByLabel(label,{exact:true});
async function test(name,fn){try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});await p.screenshot({path:'/tmp/fm2-builder-failure.png'});throw e;}}
try{await p.goto(URL+'/#/apps/manufacturing-execution/factory-layout-2');await frame();
const base=await snap();const seat=base.seats.find(s=>s.floorId==='fl-hcm-a-g'),id=`seat:${seat.id}`;
let original,modified;
await test('Edit existing floor opens full objects; move/resize/rotate, undo/redo and save/reload project to Monitor',async()=>{
 const document=(await docs()).find(d=>d.floorId==='fl-hcm-a-g'&&d.id.startsWith('builtin:'));original=document.objects.find(o=>o.id===id);
 await f.getByRole('tab',{name:'Chỉnh sửa',exact:true}).click();assert.equal(await f.locator('[data-builder-object]').count(),document.objects.length);
 await f.locator(`[data-builder-object="${id}"]`).dispatchEvent('click');
 await input('X').fill(String(original.x+24));await input('X').blur();assert.equal(await input('X').inputValue(),String(original.x+24));
 await f.getByTitle('Undo (Ctrl+Z)',{exact:true}).click();await p.waitForTimeout(100);assert.equal(await input('X').inputValue(),String(original.x));
 await f.getByTitle('Redo (Ctrl+Y)',{exact:true}).click();await p.waitForTimeout(100);assert.equal(await input('X').inputValue(),String(original.x+24));
 await input('W').fill('50');await input('W').blur();await input('H').fill('48');await input('H').blur();await input('Rotation (°)').fill('30');await input('Rotation (°)').blur();
 await f.getByRole('button',{name:'Lưu',exact:true}).click();modified=(await docs()).find(d=>d.id===document.id).objects.find(o=>o.id===id);assert.deepEqual([modified.x,modified.w,modified.h,modified.rotation],[original.x+24,50,48,30]);
 await f.getByRole('button',{name:'Giám sát',exact:true}).last().click();let s=(await snap()).seats.find(s=>s.id===seat.id);assert.equal(s.layoutGeometry.rotation,30);
 await p.reload();await frame();s=(await snap()).seats.find(s=>s.id===seat.id);assert.equal(s.layoutGeometry.w,50);assert.equal(s.layoutGeometry.rotation,30);
});
await test('Library drop, draft-only mock master creation, Save and Reload preserve independent WC/Seat mapping',async()=>{
 await f.getByRole('tab',{name:'Chỉnh sửa',exact:true}).click();const countBefore=await f.locator('[data-builder-object]').count();
 const canvas=f.locator('.cursor-crosshair');const pt=await canvas.evaluate(e=>{const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});
 const transfer=await f.evaluateHandle(()=>{const d=new DataTransfer();d.setData('application/x-factory-object',JSON.stringify({typeId:'single-workbench',defaultW:120,defaultH:80}));return d;});
 await canvas.dispatchEvent('drop',{dataTransfer:transfer,clientX:pt.x,clientY:pt.y});assert.equal(await f.locator('[data-builder-object]').count(),countBefore+1);
 await input('Label').fill('QA mock production position');
 await f.getByText('Tạo vị trí sản xuất mock',{exact:true}).click();const unit=base.workcenters.find(w=>w.floorId==='fl-hcm-a-g').unitId;
 await input('Unit của vị trí mới').selectOption(unit);await input('Số Seat mới').fill('2');await f.getByRole('button',{name:'Tạo WC + Seat riêng',exact:true}).click();
 assert.equal((await snap()).seats.length,base.seats.length);assert.equal(await f.locator('[data-builder-object]').count(),countBefore+4);
 await f.getByRole('button',{name:'Lưu',exact:true}).click();let s=await snap();assert.equal(s.seats.length,base.seats.length+2);assert.equal(s.workcenters.length,base.workcenters.length+1);
 const custom=s.seats.filter(x=>x.id.startsWith('seat-builder-'));assert.equal(custom.length,2);assert.notEqual(custom[0].id,custom[1].id);
 await f.getByRole('button',{name:'Giám sát',exact:true}).last().click();assert.equal((await snap()).counts.seats,332);
 await p.reload();await frame();s=await snap();assert.equal(s.seats.length,base.seats.length+2);assert(s.seats.filter(x=>x.id.startsWith('seat-builder-')).every(x=>!x.layoutGeometry.hidden));
});
await test('Save As preserves original; Cancel discards edits; mapping validates current floor; reference overlay works',async()=>{
 await f.getByRole('tab',{name:'Chỉnh sửa',exact:true}).click();await f.locator(`[data-builder-object="${id}"]`).dispatchEvent('click');
 await f.getByRole('button',{name:'Bản vẽ gốc',exact:true}).click();assert(await f.locator('[data-builder-reference]').isVisible());assert(await f.locator('[data-builder-reference]').evaluate(e=>e.complete&&e.naturalWidth>0));
 const types=await input('Loại mapping').locator('option').allTextContents();assert.deepEqual(types,['UNIT','LINE','WC','SEAT']);
 p.once('dialog',d=>d.accept('QA saved layout copy'));await f.getByRole('button',{name:'Lưu thành bản mới',exact:true}).click();
 const registry=await docs();const copy=registry.find(d=>d.name==='QA saved layout copy');assert(copy);assert.equal(registry.find(d=>d.id==='builtin:fl-hcm-a-g').objects.find(o=>o.id===id).rotation,30);
 await f.locator(`[data-builder-object="${id}"]`).dispatchEvent('click');await input('X').fill('999');await input('X').blur();p.once('dialog',d=>d.accept());await f.getByRole('button',{name:'Hủy',exact:true}).click();assert.equal((await docs()).find(d=>d.id===copy.id).objects.find(o=>o.id===id).x,modified.x);
});
assert.deepEqual(errors,[]);await p.screenshot({path:'/tmp/sevago-fm2-builder-tested.png'});
}finally{fs.writeFileSync('tests/factory-monitor-2-builder-results.json',JSON.stringify({at:new Date().toISOString(),url:URL,results,errors},null,2));await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
