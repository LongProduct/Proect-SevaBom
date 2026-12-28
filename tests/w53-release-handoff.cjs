// Component Handoff · Weekly Release 2026-W53 (Filter First Column Menu). node tests/w53-release-handoff.cjs FILE_OR_URL BASELINE.html
// Checks: every ID / anchor kept, no duplicate and no new component, C-16 has the full specification, every demo button puts the
// real Master Table Demo into its state, C-18 / QRY-05 / M-01 updated, removed menu items gone, no JavaScript errors.
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const path=require('path'),{pathToFileURL}=require('url');
const input=process.argv[2],baseline=process.argv[3],href=x=>/^https?:/.test(x)?x:pathToFileURL(path.resolve(x)).href;
const SECTIONS=['Component Overview','Component Anatomy','UI Specification · kích thước thực tế','Interaction Behavior','Filter Area · Expanded / Collapsed','Empty, Loading & No-results States','Long Content & Overflow','Large Dataset & Scroll','Apply / Cancel / Clear','Các menu item đã loại bỏ','Demo tương tác trực tiếp','Acceptance Criteria','Revision History','UI Specification'];
const ACTIONS='asc,desc,unsort,HR,pin,range,unpin,fit,reset,hide';
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true}),results=[],errors=[];
const test=async(name,fn)=>{try{await fn();results.push('PASS '+name);}catch(e){results.push('FAIL '+name+' — '+String(e.message||e).split('\n')[0]);}};
const ok=(c,m)=>{if(!c)throw new Error(m);};
const base=await b.newPage();await base.goto(href(baseline));const before=await base.evaluate(()=>[...HANDOFF.meta.components,...HANDOFF.meta.features].map(x=>x.id));await base.close();
const p=await b.newPage({viewport:{width:1800,height:1200}});p.on('pageerror',e=>errors.push(e.message));await p.goto(href(input));await p.evaluate(()=>HANDOFF.ready);await p.evaluate(()=>HANDOFF.setWidth(1440,900));
const app=await(await p.locator('#app').elementHandle()).contentFrame(),grid=async()=>await(await app.locator('iframe.shared-grid-instance:visible').first().elementHandle()).contentFrame();
const ids=await p.evaluate(()=>[...HANDOFF.meta.components,...HANDOFF.meta.features].map(x=>x.id));
const menuState=async()=>(await grid()).evaluate(()=>{const m=[...document.querySelectorAll('.popover[data-column-key]')].find(e=>e.getClientRects().length);if(!m)return null;const r=m.getBoundingClientRect(),a=m.querySelector('.column-menu-filter');
 return {first:m.classList.contains('column-menu-first'),key:m.dataset.columnKey,area:!!a,areaHidden:a?.hidden,state:m.querySelector('.column-filter-state')?.textContent||'',empty:m.querySelector('.column-filter-empty')?.textContent||'',bulk:m.querySelector('.column-filter-bulk')?.innerText.replace(/\s+/g,' ')||'',
  rows:m.querySelectorAll('.column-filter-value').length,kids:[...m.querySelector('.popover-content').children].map(e=>e.dataset.menu||e.tagName).filter(k=>k!=='quick-filter').join(),quick:!!m.querySelector('[data-menu=quick-filter]'),
  removed:[...m.querySelectorAll('[data-menu]')].some(e=>/Di chuyển sang|Tạo nhóm|Quản lý nhóm/.test(e.textContent)),inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,footer:!!m.querySelector('#column-filter-apply'),date:!!m.querySelector('.ff-date,[data-date-picker]'),number:!!m.querySelector('.ff-number,[inputmode=decimal]'),tag:!!m.querySelector('.column-filter-value .cell-chip'),person:!!m.querySelector('.column-filter-value .person-cell,.column-filter-value [class*=person]')};});
await test('W53-01 Every ID kept in order, no duplicate, no new component',()=>{ok(JSON.stringify(ids)===JSON.stringify(before),'IDs changed');ok(new Set(ids).size===ids.length,'duplicate IDs');});
await test('W53-02 Embedded app is the Component Handoff build with Filter First',async()=>{const g=await app.evaluate(()=>({profile:window.SEVAGO_BUILD_PROFILE,biz:['SEVAGO_HRM_MODULE','SEVAGO_PLANNING_PAGE','SEVAGO_PERMISSION_MODULE','SEVAGO_BAG_PAGE'].filter(k=>window[k])}));ok(g.profile==='component-handoff','profile '+g.profile);ok(!g.biz.length,'business modules '+g.biz);});
await test('W53-03 Release note on home view',async()=>{await p.evaluate(()=>{location.hash='home';});await p.waitForTimeout(200);ok(await p.locator('#doc').getByText('Weekly Release 2026-W53').count(),'no W53 update');});
await test('W53-04 C-16 has every specification section and its measurements',async()=>{await p.evaluate(()=>{location.hash='C-16';});await p.waitForTimeout(250);const h=await p.locator('#doc h2').allInnerTexts();const miss=SECTIONS.filter(s=>!h.includes(s));ok(!miss.length,'missing '+miss);
 const m=await p.evaluate(()=>HANDOFF.meta.measurements['C-16']);ok(m.rows.length===7&&m.rows[0].w===320&&m.rows.find(r=>r.label==='Header').h===40&&m.rows.find(r=>r.label==='Dòng giá trị').h===28&&m.rows.find(r=>r.label==='Dòng thao tác').h===32,JSON.stringify(m.rows.map(r=>[r.label,r.w,r.h])));});
for(const id of ['C-16','C-18','QRY-05'])await test(`W53-05 ${id} demo opens the Filter First menu`,async()=>{await p.evaluate(id=>{location.hash=id;},id);await p.waitForTimeout(200);await p.evaluate(id=>HANDOFF.run(id,{quick:true}),id);await p.waitForTimeout(500);const s=await menuState();ok(s&&s.first&&s.area&&!s.areaHidden,JSON.stringify(s));ok(s.kids===ACTIONS&&!s.removed,'actions '+s.kids);});
const go=async arg=>{await p.evaluate(()=>{location.hash='C-16';});await p.waitForTimeout(150);await p.locator(`#doc [data-ffmgo="${arg}"]`).click();await p.waitForTimeout(arg.startsWith('size')?3200:1400);let s=await menuState();for(let i=0;!s&&i<20;i++){await p.waitForTimeout(250);s=await menuState();}return s;};
const CASES=[
 ['open c_text',s=>s.key==='c_text'&&s.area&&!s.areaHidden&&s.rows>0&&s.footer],
 ['collapse c_text',s=>s.area&&s.areaHidden&&s.kids===ACTIONS],
 ['noresult c_text',s=>s.empty==='Không có giá trị phù hợp.'&&/Chọn 0 kết quả/.test(s.bulk)],
 ['empty',s=>s.empty==='Cột chưa có giá trị để lọc.'],
 ['open ttOrder',s=>s.key==='ttOrder'&&s.rows>0],
 ['open priority',s=>s.key==='priority'&&s.tag],
 ['open c_person',s=>s.key==='c_person'&&s.rows>0],
 ['open c_number',s=>s.key==='c_number'&&s.number],
 ['open c_date',s=>s.key==='c_date'&&s.date],
 ['open c_image',s=>s.key==='c_image'&&!s.area&&s.quick],
 ['applied ttOrder',s=>s.key==='ttOrder'&&s.state==='Đang lọc'],
 ['size 10000 demoCode',s=>/10\.000 \/ 10\.000/.test(s.bulk)&&s.rows<100],
 ['short c_text',s=>s.area&&s.footer],
];
for(const [arg,check] of CASES)await test(`W53-06 Demo button "${arg}"`,async()=>{const s=await go(arg);ok(s&&check(s)&&s.inside&&!s.removed,JSON.stringify(s));});
await test('W53-07 C-18, QRY-05, C-02 and M-01 updated in place',async()=>{const m=await p.evaluate(()=>{const f=id=>[...HANDOFF.meta.components,...HANDOFF.meta.features].find(x=>x.id===id);return {c18:f('C-18').rules.join(' '),c18v:f('C-18').sections.map(s=>s.title),q:f('QRY-05').ops,c02:f('C-02').sections.map(s=>s.title),m01:f('M-01').desc,m01v:f('M-01').sections.find(s=>s.title==='Version').rows.map(r=>r[2]).join(' ')};});
 ok(/Hiện sẵn khi mở menu cột/.test(m.c18)&&m.c18v.includes('Version'),'C-18');ok(!m.q.some(o=>/quick-filter/.test(o)),'QRY-05 ops '+m.q);ok(m.c02.includes('W53 · Column Menu option'),'C-02');ok(/không có chip/.test(m.m01)&&/Bỏ chip/.test(m.m01v),'M-01');});
await test('W53-08 M-01 demo has no Active Filter chip',async()=>{await p.evaluate(()=>HANDOFF.run('M-01',{quick:true}));await p.waitForTimeout(600);ok(await app.locator('[data-lod-view=combined] .lop').filter({visible:true}).count(),'panel');ok(!(await app.locator('.lop-indicator,[data-lop-clear]').count()),'chip present');});
await test('W53-09 Every anchor renders',async()=>{const bad=[];for(const id of ids){await p.evaluate(id=>{location.hash=id;},id);await p.waitForTimeout(30);if(!(await p.locator('#doc').innerText()).includes(id))bad.push(id);}ok(!bad.length,'not rendered '+bad);});
await test('W53-10 No JavaScript errors',()=>ok(!errors.length,errors.join(' | ')));
await b.close();console.log(results.join('\n'));const f=results.filter(r=>r.startsWith('FAIL')).length;console.log(`${results.length-f} PASS / ${f} FAIL`);process.exit(f?1:0);})().catch(e=>{console.error(e);process.exit(1);});
