const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert=require('node:assert/strict'),fs=require('node:fs');
// Shared Advanced Data Table — optional Summary Row (GLOBAL_SHARED, TABLE_ONLY).
// Demo: Component → Master Table Demo → Table Features → Summary Row (same shared table).
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1500,height:1000}}),errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6191');await page.evaluate(()=>SEVAGO_PLAYGROUND.ready.then(h=>{window.SEVAGO_PLAYGROUND_API=h.api;}));const frame=page.frames()[1];
async function test(name,fn){try{await fn();results.push({name,status:'PASS'});console.log('PASS',name);}catch(e){results.push({name,status:'FAIL',detail:e.stack});console.log('FAIL',name,e.message);}}
async function scenario(p,s){await page.evaluate(([p,s])=>SEVAGO_PLAYGROUND.selectScenario(p,s),[p,s]);await page.waitForTimeout(150);}
const call=(fn,arg)=>page.evaluate(([fn,arg])=>new Function('api','arg',fn)(window.SEVAGO_PLAYGROUND_API,arg),[fn,arg]);
const summary=()=>call('return api.getSummary()'),rows=()=>call('return api.getRows()');
const panel=page.getByTestId('summary-controls'),ctl=k=>panel.locator(`[data-summary-prop="${k}"]`),col=k=>panel.locator(`[data-summary-column="${k}"]`);
async function demo({show=true,sticky}={}){await scenario('features','summary');if(show){await ctl('show').check();await page.waitForTimeout(80);}if(sticky===false){await ctl('sticky').uncheck();await page.waitForTimeout(60);}}
const geo=()=>frame.evaluate(()=>{const r=e=>e.getBoundingClientRect(),key=e=>e.dataset.key||(e.classList.contains('row-check')?'_select':'_actions');const head=[...document.querySelectorAll('#head-row th')],foot=[...document.querySelectorAll('#summary-rows td')];const s=document.querySelector('#table-scroll');const rs=[...document.querySelectorAll('#body-rows tr.record-row')];
 return {head:head.map(e=>({key:key(e),x:r(e).left,w:r(e).width})),foot:foot.map(e=>({key:key(e),x:r(e).left,w:r(e).width,h:r(e).height,top:r(e).top,bottom:r(e).bottom,text:e.textContent.trim(),title:e.title,type:e.dataset.summaryType})),
  bg:foot[1]&&getComputedStyle(foot[1]).backgroundColor,weight:foot[1]&&getComputedStyle(foot[1]).fontWeight,scroll:{bottom:r(s).top+s.clientHeight,sl:s.scrollLeft},footer:r(document.querySelector('.grid-footer')).top,lastRow:rs.length?r(rs.at(-1)).bottom:null,
  parts:[...document.querySelector('#data-table').children].map(e=>e.tagName),table:document.querySelector('#data-table').className,height:r(document.querySelector('#data-table')).height};});
const aligned=g=>{assert.deepEqual(g.foot.map(f=>f.key),g.head.map(h=>h.key),'same column order / visibility as the header');for(const f of g.foot){const h=g.head.find(h=>h.key===f.key);assert(Math.abs(h.x-f.x)<1&&Math.abs(h.w-f.w)<1,`${f.key}: aligned (${f.x},${f.w}) vs (${h.x},${h.w})`);}};
const num=v=>typeof v==='number'?v:typeof v==='string'&&v.trim()!==''&&Number.isFinite(Number(v))?Number(v):null;
const agg=(rs,key,type)=>{const vals=rs.map(r=>r[key]);if(type==='count')return vals.filter(v=>!(v==null||v===''||(Array.isArray(v)&&!v.length))).length;const n=vals.map(num).filter(v=>v!==null);if(!n.length)return null;if(type==='sum')return n.reduce((a,b)=>a+b,0);if(type==='avg')return n.reduce((a,b)=>a+b,0)/n.length;return type==='min'?Math.min(...n):Math.max(...n);};
const close=(a,b,m)=>assert(Math.abs(a-b)<1e-6*Math.max(1,Math.abs(b)),`${m}: ${a} vs ${b}`);
const scrollTo=(top,left)=>frame.evaluate(([t,l])=>{const s=document.querySelector('#table-scroll');if(t!=null)s.scrollTop=t==='end'?s.scrollHeight:t;if(l!=null)s.scrollLeft=l;},[top,left]).then(()=>page.waitForTimeout(150));

await test('Placement: Table Features → Summary Row; no new primary tab / page; showSummary OFF by default everywhere',async()=>{
 assert.equal(await page.locator('.sevago-primary-tabs button').count(),5);
 for(const [p,s] of [['cells','all'],['features','query'],['layout','pinned'],['stress','60'],['features','summary']]){await scenario(p,s);assert.equal(await frame.locator('#summary-rows').count(),0,p+'/'+s);assert.deepEqual(await summary(),{enabled:false,showSummary:false});}
 assert(await panel.isVisible());assert.equal(await ctl('show').isChecked(),false,'Show Summary Row defaults to OFF');assert.equal(await ctl('label').isDisabled(),true);
 assert.equal(await page.locator('.sevago-secondary-tabs button',{hasText:'Summary Row'}).count(),1);
 await scenario('features','query');assert.equal(await panel.isVisible(),false,'controls only on the Summary Row case');
});
await test('UI standard: under the body, above Pagination; 36px; #E4EEEC; 600; aligned per column; no checkbox / STT / actions; only selected columns aggregate (Number + Currency)',async()=>{
 await demo({sticky:false});let g=await geo();assert.deepEqual(g.parts.slice(-2),['TBODY','TFOOT']);assert(g.foot.every(f=>Math.round(f.h)===36));assert.equal(g.bg,'rgb(228, 238, 236)');assert.equal(g.weight,'600');aligned(g);
 assert.equal(g.foot.find(f=>f.key==='_select').text,'');assert.equal(g.foot.find(f=>f.key==='_actions').text,'');assert.equal(await frame.locator('#summary-rows input,#summary-rows button').count(),0);
 const s=await summary(),rs=await rows();assert.equal(s.scope,'filtered');assert.equal(s.count,rs.length);assert.deepEqual(Object.keys(s.columns).sort(),['c_currency','c_number','large']);
 for(const k of ['c_number','c_currency','large'])close(s.values[k],agg(rs,k,'sum'),k);
 assert.equal(g.foot.find(f=>f.key==='decimal').text,'','unselected Number column is not summed');assert.match(g.foot.find(f=>f.key==='c_currency').text,/₫/,'currency format');const lg=g.foot.find(f=>f.key==='large');assert(lg.title.startsWith(agg(rs,'large','sum').toLocaleString('vi-VN',{maximumFractionDigits:2})+' ₫ · Tổng '),'full value in the tooltip: '+lg.title);assert.match(g.foot.find(f=>f.key==='demoCode').text,/Tổng · Sau lọc/);
 await scrollTo('end');g=await geo();assert(g.foot[1].top>=g.lastRow-0.5,'after the last record');assert(g.foot.at(-1).bottom<=g.footer+0.5,'above Pagination');
});
await test('Sticky Bottom while scrolling vertically; last record never hidden; keyboard focus stays above it',async()=>{
 await demo();await scrollTo(600);let g=await geo();assert(g.table.includes('sticky-summary'));assert(Math.abs(g.foot[1].bottom-g.scroll.bottom)<1.5,'pinned to the viewport bottom');aligned(g);
 await scrollTo('end');g=await geo();assert(g.lastRow<=g.foot[1].top+0.5,'last record above the Summary');
 await scrollTo(0);await frame.locator('td.data-cell').first().click();await frame.locator('#table-scroll').press('ControlOrMeta+ArrowDown');await page.waitForTimeout(150);g=await geo();
 const b=await frame.evaluate(()=>document.querySelector('td.cell-focused')?.getBoundingClientRect().bottom);assert(b<=g.foot[1].top+0.5,`focused ${b} ≤ ${g.foot[1].top}`);
});
await test('Horizontal scroll, Column Pinning, Resize, Reorder and Visibility keep every Summary cell on its column',async()=>{
 await demo();let cfg=(await call('return api.snapshot().config')).columns;const order=['demoCode','ttOrder'];cfg.sort((a,b)=>(order.indexOf(a.key)<0?9:order.indexOf(a.key))-(order.indexOf(b.key)<0?9:order.indexOf(b.key)));for(const c of cfg)c.pinned=order.includes(c.key);
 await call('api.configure({columns:arg})',cfg);await scrollTo(null,2000);let g=await geo();assert(g.scroll.sl>0,'horizontal scroll');aligned(g);for(const k of order)assert.equal(g.foot.find(f=>f.key===k).x,g.head.find(h=>h.key===k).x,'pinned '+k);
 const handle=frame.locator('[data-resize="c_currency"]');await handle.scrollIntoViewIfNeeded();const box=await handle.boundingBox();await page.mouse.move(box.x+3,box.y+10);await page.mouse.down();await page.mouse.move(box.x+73,box.y+10,{steps:5});await page.mouse.up();await page.waitForTimeout(100);aligned(await geo());
 cfg=(await call('return api.snapshot().config')).columns;const i=cfg.findIndex(c=>c.key==='large');const [m]=cfg.splice(i,1);cfg.splice(2,0,m);cfg.find(c=>c.key==='c_number').hidden=true;await call('api.configure({columns:arg})',cfg);await scrollTo(0,0);
 g=await geo();aligned(g);assert(!g.foot.some(f=>f.key==='c_number'),'hidden column has no Summary cell');assert.equal(g.head.findIndex(h=>h.key==='large'),g.foot.findIndex(f=>f.key==='large'));
});
await test('Filter and Search: the Summary follows the filtered and search-filtered record set',async()=>{
 await demo();await call("api.configure({filters:[{field:'decimal',op:'gt',value:'100'}]})");let rs=await rows();assert(rs.length<300&&rs.every(r=>r.decimal>100));close((await summary()).values.large,agg(rs,'large','sum'),'filter');
 await frame.locator('#search-settings').click();await frame.locator('#search-filter-results').check();await call('api.dismissTransient()');
 await frame.locator('#search').fill('PG-001');await page.waitForTimeout(400);rs=await rows();assert(rs.length>0&&rs.every(r=>r.demoCode.includes('PG-001')));const s=await summary();assert.equal(s.count,rs.length);close(s.values.large,agg(rs,'large','sum'),'search filter');
 await frame.locator('#search').fill('');await frame.locator('#search-settings').click();await frame.locator('#search-filter-results').uncheck();await call('api.dismissTransient()');
});
await test('Pagination and Summary Scope: All Filtered is not the page total; Current Page follows the page; All Records ignores filters',async()=>{
 await demo();const all=await rows();assert.equal(all.length,300);close((await summary()).values.large,agg(all,'large','sum'),'filtered');
 await frame.getByRole('button',{name:'Trang 2',exact:true}).click();await page.waitForTimeout(100);close((await summary()).values.large,agg(all,'large','sum'),'same on page 2');
 await ctl('scope').selectOption('page');await page.waitForTimeout(80);const snap=await call('return api.snapshot()');close((await summary()).values.large,agg(all.slice((snap.page-1)*snap.size,snap.page*snap.size),'large','sum'),'current page');assert.match(await frame.locator('#summary-rows').innerText(),/Trang hiện tại/);
 await call("api.configure({filters:[{field:'decimal',op:'gt',value:'200'}]})");await ctl('agg').selectOption('count');await ctl('scope').selectOption('all');await page.waitForTimeout(80);assert.equal((await summary()).values.large,300,'All Records ignores the filter');
});
await test('Group By keeps the Summary on the whole scope; optional group subtotals are inert 36px rows',async()=>{
 await demo();const all=await rows();await call("api.configure({groups:['ttOrder']})");await page.waitForTimeout(80);close((await summary()).values.large,agg(all,'large','sum'),'grouping does not change the total');
 await call("api.setSummary(arg)",{showSummary:true,groupSubtotals:true,columns:{large:'sum'}});await page.waitForTimeout(80);
 const sub=await frame.evaluate(async()=>{const s=document.querySelector('#table-scroll'),seen=new Map();for(let top=0;top<=s.scrollHeight;top+=300){s.scrollTop=top;s.dispatchEvent(new Event('scroll'));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));for(const r of document.querySelectorAll('tr.group-summary-row'))seen.set(r.dataset.groupSummary,{h:r.getBoundingClientRect().height,label:r.textContent,v:r.querySelector('[data-summary-key="large"]').textContent.trim()});}s.scrollTop=0;return [...seen.values()];});
 const groups=[...new Set(all.map(r=>r.ttOrder))];assert.equal(sub.length,groups.length);assert(sub.every(x=>Math.round(x.h)===36));
 for(const g of groups){const row=sub.find(x=>x.label.includes(': '+g));assert(row,g);assert.equal(row.v.replace(/\s*₫$/,''),agg(all.filter(r=>r.ttOrder===g),'large','sum').toLocaleString('vi-VN',{maximumFractionDigits:2}),g);}
 const before=await call('return api.snapshot()');await frame.locator('tr.group-summary-row td[data-summary-key="large"]').first().click();const after=await call('return api.snapshot()');assert.deepEqual([after.selected,after.focus],[before.selected,before.focus]);
});
await test('Demo Controls: Show OFF leaves no space; Sticky; Label; Summary Columns; SUM / COUNT / AVG / MIN / MAX / Custom; Scope',async()=>{
 await demo();const on=(await geo()).height;await ctl('show').uncheck();await page.waitForTimeout(100);assert.equal(await frame.locator('#summary-rows').count(),0);assert.equal(on-(await geo()).height,36,'OFF removes exactly the 36px row');assert.equal(await frame.evaluate(()=>document.querySelector('.grid-region').classList.contains('has-summary')),false);
 await ctl('show').check();await ctl('sticky').uncheck();await page.waitForTimeout(60);assert(!(await geo()).table.includes('sticky-summary'));await ctl('sticky').check();
 await ctl('label').fill('Cộng dồn');await page.waitForTimeout(60);assert.match(await frame.locator('#summary-rows').innerText(),/Cộng dồn · Sau lọc/);
 await col('decimal').check();await col('large').uncheck();await page.waitForTimeout(60);let s=await summary();assert.deepEqual(Object.keys(s.columns).sort(),['c_currency','c_number','decimal']);assert.equal((await geo()).foot.find(f=>f.key==='large').text,'');
 const all=await rows();for(const t of ['count','avg','min','max','sum']){await ctl('agg').selectOption(t);await page.waitForTimeout(60);s=await summary();assert.equal(s.columns.decimal,t);close(s.values.decimal,agg(all,'decimal',t),'decimal '+t);}
 await ctl('agg').selectOption('custom');await page.waitForTimeout(60);assert.match(await frame.locator('#summary-rows [data-summary-key="decimal"]').innerText(),/Dương/);
 for(const [v,label] of [['page','Trang hiện tại'],['all','Tất cả bản ghi'],['filtered','Sau lọc']]){await ctl('scope').selectOption(v);await page.waitForTimeout(60);assert.equal((await summary()).scope,v);assert.match(await frame.locator('#summary-rows').innerText(),new RegExp(label));}
});
await test('Empty and Loading states keep a readable Summary Row above the state message',async()=>{
 await demo();await ctl('state').selectOption('empty');await page.waitForTimeout(120);let g=await geo(),s=await summary();assert.equal(s.count,0);assert.equal(s.values.large,null);assert(g.foot.length);
 let top=await frame.evaluate(()=>document.querySelector('#grid-state').getBoundingClientRect().top);assert(top>=g.foot[1].bottom-0.5,'state message below the Summary');
 await ctl('state').selectOption('loading');await page.waitForTimeout(120);g=await geo();assert.equal(await frame.locator('#summary-rows tr').getAttribute('data-summary-state'),'loading');assert(g.foot.find(f=>f.key==='large').text.includes('…'));
 top=await frame.evaluate(()=>document.querySelector('#grid-state').getBoundingClientRect().top);assert(top>=g.foot[1].bottom-0.5);
 await ctl('state').selectOption('normal');await page.waitForTimeout(120);assert.equal((await summary()).count,300);
});
await test('Row selection, range, copy and keyboard unchanged: Summary cells are never selected or copied',async()=>{
 await demo();await frame.locator('#summary-rows td[data-summary-key="large"]').click();let s=await call('return api.snapshot()');assert.equal(s.range,null);assert.deepEqual(s.selected,[]);
 await frame.locator('[data-select-row]').first().check();assert.equal((await call('return api.snapshot()')).selected.length,1);await frame.locator('[data-select-row]').first().uncheck();
 await frame.locator('td.data-cell[data-key="large"]').first().click();await frame.locator('#table-scroll').press('Shift+ArrowDown');assert.equal(await frame.locator('.cell-selected').count(),2);await frame.locator('#table-scroll').press('ControlOrMeta+c');
 await frame.waitForFunction(()=>document.querySelectorAll('.cell-copied').length===2);assert(!await frame.evaluate(()=>!!document.querySelector('#summary-rows .cell-selected,#summary-rows .cell-copied')));
});
await test('Page Configuration: summary columns alone never render; Manual Refresh recomputes; server-side uses the source aggregate, never the loaded page as the total',async()=>{
 await demo();const before=await summary();await call('return api.refresh()');await page.waitForTimeout(500);const after=await summary();assert.equal(after.state,'ready');close(after.values.large,before.values.large,'refresh');
 const out=await page.evaluate(async()=>{const c=document.createElement('section');c.style.cssText='position:fixed;z-index:200;top:40px;left:40px;width:900px;height:500px;background:white';document.body.append(c);window._calls=[];
  const schema=[{key:'code',label:'Mã',type:'text',width:140},{key:'qty',label:'SL',type:'number',width:120},{key:'value',label:'Giá trị',type:'currency',width:160}],data=Array.from({length:50},(_,i)=>({id:'s'+i,code:'S'+i,qty:i+1,value:(i+1)*1000}));
  const implicit=await SEVAGO_GRID_HOST.create(c,{id:'qa-default-off',schema,primaryKey:'code',data,actions:{selection:false},summary:{columns:{qty:'sum'}}});const off={api:implicit.api.getSummary(),tfoot:!!implicit.iframe.contentDocument.querySelector('#summary-rows')};implicit.destroy();
  const noProvider=await SEVAGO_GRID_HOST.create(c,{id:'qa-server-1',schema,primaryKey:'code',data,totalCount:()=>10000,actions:{selection:false},showSummary:true,summary:{scope:'all',columns:{qty:'sum'}}});const a=noProvider.api.getSummary();noProvider.destroy();
  const provided=await SEVAGO_GRID_HOST.create(c,{id:'qa-server-2',schema,primaryKey:'code',data,totalCount:()=>10000,actions:{selection:false},reloadData:async()=>data,summary:{showSummary:true,scope:'filtered',columns:{qty:'sum',value:'sum'},aggregate:async request=>{_calls.push(request);return {count:10000,values:{qty:50005000,value:50005000000}};}}});
  await new Promise(r=>setTimeout(r,60));const b=provided.api.getSummary(),text=provided.iframe.contentDocument.querySelector('#summary-rows').textContent;await provided.api.refresh();await new Promise(r=>setTimeout(r,60));const calls=_calls.length;
  provided.api.setSummary({showSummary:true,scope:'page',columns:{qty:'sum'}});const pageScope=provided.api.getSummary();provided.destroy();c.remove();return {off,a,b,text,calls,request:_calls[0],pageScope};});
 assert.deepEqual(out.off,{api:{enabled:false,showSummary:false},tfoot:false},'showSummary defaults to false');
 assert.equal(out.a.state,'unavailable');assert.equal(out.a.values.qty,null,'no total from the 50 loaded of 10,000');
 assert.equal(out.b.state,'ready');assert.equal(out.b.values.qty,50005000);assert.equal(out.b.count,10000);assert.match(out.text,/50\.005\.000/);assert.equal(out.request.scope,'filtered');assert.equal(out.calls,2,'refresh asks the source again');assert.equal(out.pageScope.values.qty,1275);
});
await test('Wide table with column virtualization: the Summary uses the same windowed tracks',async()=>{
 const g=await page.evaluate(async()=>{const c=document.createElement('section');c.style.cssText='position:fixed;z-index:200;top:40px;left:40px;width:1200px;height:600px;background:white';document.body.append(c);
  const schema=Array.from({length:60},(_,i)=>({key:'f'+i,label:'Field '+i,type:i%3===0?'number':'text',width:140})),data=Array.from({length:200},(_,r)=>Object.fromEntries([['id','v'+r],...schema.map((f,i)=>[f.key,i%3===0?r+i:'R'+r+'-'+i])]));
  const h=await SEVAGO_GRID_HOST.create(c,{id:'qa-virtual',schema,primaryKey:'f1',data,columnVirtualization:true,actions:{selection:false},showSummary:true,summary:{columns:{f0:'sum',f30:'sum',f57:'max'}}});
  const d=h.iframe.contentDocument,s=d.querySelector('#table-scroll');s.scrollLeft=4000;s.dispatchEvent(new Event('scroll'));await new Promise(r=>setTimeout(r,120));const pos=sel=>[...d.querySelectorAll(sel)].map(e=>({k:e.dataset.key,x:Math.round(e.getBoundingClientRect().left),w:Math.round(e.getBoundingClientRect().width)}));
  const out={virtual:d.querySelector('#data-table').classList.contains('virtual-columns'),head:pos('#head-row th[data-key]'),foot:pos('#summary-rows td[data-key]'),f30:h.api.getSummary().values.f30};h.destroy();c.remove();return out;});
 assert(g.virtual);for(const f of g.foot){const h=g.head.find(h=>h.k===f.k);assert(h,f.k);assert.deepEqual([f.x,f.w],[h.x,h.w],f.k);}assert.equal(g.f30,Array.from({length:200},(_,r)=>r+30).reduce((a,b)=>a+b,0));
});
await scenario('cells','all');assert.equal(await frame.locator('#summary-rows').count(),0);
fs.writeFileSync('tests/summary-row-results.json',JSON.stringify({at:new Date().toISOString(),url:process.env.SEVAGO_TEST_URL||'http://127.0.0.1:6191',results,errors},null,2));
console.log(JSON.stringify({passed:results.filter(r=>r.status==='PASS').length,failed:results.filter(r=>r.status==='FAIL').length,errors}));
await browser.close();if(results.some(r=>r.status==='FAIL')||errors.length)process.exitCode=1;})();
