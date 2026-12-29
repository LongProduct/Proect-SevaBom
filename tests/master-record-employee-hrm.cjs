/* Master Record Demo › Nhân viên — HRM sync (PAGE_ONLY, 2026-12-29, Draft · Pending Product Design Review).
   MRE-01…MRE-06: tabs / groups / field labels / repeated tables of the Employee Demo match the Module Nhân sự profile
   (read from the live HRM page, not from a copied list); Detail = 02 Profile with Shared Information Grid, Value Renderers
   and Embedded Tables; Create / Edit keep SEVAGO_RECORD; Mock is synthetic; HRM and other demo pages unchanged.
   node tests/master-record-employee-hrm.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, MRE_ONLY=<regex>) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/master-record-employee-hrm',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[],hrm=null;
async function fresh(){if(p)await p.context().close();const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.MRE_ONLY&&!new RegExp(process.env.MRE_ONLY).test(name))return;try{await fresh();await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const detail=()=>p.locator('.mr-demo-detail'),form=()=>detail().locator('.sevago-record-layout');
async function demo(){await p.goto(URL+'/#/apps/component/master-record-demo');await p.evaluate(()=>localStorage.removeItem('sevago-component-master-record-employee-hrm-v3'));await p.reload();
 await p.locator('.mr-demo-list [data-primary-tab="employee"]').click();await p.waitForFunction(()=>{const s=SEVAGO_RECORD_DEMO.snapshot();return s?.tab==='employee'&&s.table;});await settle(800);}
const frame=async()=>(await p.locator('.mr-demo-table:not([hidden]) iframe').elementHandle()).contentFrame();
async function openEmployee(id='employee-1'){await(await frame()).locator('[data-row-action=open][data-action-row="'+id+'"]').click();await detail().locator('.srl').waitFor();await settle(900);}
// Structure as rendered by a SEVAGO_RECORD form (HRM view and Demo edit share the same engine markup).
const formStructure=root=>root.evaluate(r=>[...r.querySelectorAll('[data-record-section]')].filter(s=>s.offsetParent).map(s=>({group:s.querySelector('.sr-section-heading')?.innerText.split('\n')[0].trim(),fields:[...s.querySelectorAll('.sr-field-label,[data-field-wrapper] label')].filter(x=>x.offsetParent).map(x=>x.innerText.replace(/\s*\*$/,'').trim()),slot:s.querySelectorAll('[data-hrm-lines],[data-hrm-slot],[data-hrm-denied],[data-record-employee-table]').length}))).then(g=>g.map(({slot,...x})=>({...x,table:x.fields.length===0})));
async function tabsOf(root){const out=[];const n=await root.locator('[data-record-tab]').count();for(let i=0;i<n;i++){const t=root.locator('[data-record-tab]').nth(i);await t.click();await settle(900);out.push({tab:(await t.innerText()).split('\n')[0].trim(),groups:await formStructure(root)});}return out;}
// HRM profile NV013 (Admin demo role, every tab visible) — read once from the live Module Nhân sự page.
async function hrmProfile(){if(hrm)return hrm;await p.goto(URL+'/#/apps/people/hr-profiles');await p.locator('[data-hrm-page=hr-profiles]').waitFor();await settle(1800);
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').open('NV013','view'));await settle(1800);hrm=await tabsOf(p.locator('[data-hrm-page=hr-profiles]'));return hrm;}
const count=s=>({tabs:s.length,groups:s.flatMap(t=>t.groups).length,fields:s.flatMap(t=>t.groups).reduce((n,g)=>n+g.fields.length,0),tables:s.flatMap(t=>t.groups).filter(g=>g.table).length});

await test('MRE-01 Employee Demo schema = HRM profile: 6 tabs, 22 groups, 48 fields, 9 repeated/related tables, same names and order',async()=>{
 const h=await hrmProfile();const hc=count(h);assert.deepEqual(hc,{tabs:6,groups:22,fields:48,tables:9},'HRM inventory');
 const inv=await p.evaluate(()=>SEVAGO_RECORD_DEMO_EMPLOYEE.INVENTORY);assert.deepEqual(inv,{tabs:6,groups:22,infoGroups:13,tables:9,fields:48});
 await demo();await openEmployee();await p.keyboard.press('F4');await form().waitFor();await settle(1200);
 const d=await tabsOf(form());assert.deepEqual(d.map(t=>t.tab),h.map(t=>t.tab),'tabs');
 for(let i=0;i<h.length;i++)assert.deepEqual(d[i].groups,h[i].groups,'tab '+h[i].tab);
 fs.writeFileSync(path.join(out,'inventory.json'),JSON.stringify({hrm:hc,demo:count(d),tabs:h.map((t,i)=>({tab:t.tab,groups:t.groups.map(g=>({group:g.group,hrmFields:g.fields.length,demoFields:d[i].groups.find(x=>x.group===g.group)?.fields.length,table:g.table}))}))},null,1));
 await form().locator('[data-record-cancel]').click();});

await test('MRE-02 Detail 02 Profile: Highlights, 6 tabs, every group = Information Grid / Embedded Table with the Mock values',async()=>{await demo();await openEmployee();
 const s=detail().locator('.srl');assert.equal(await s.getAttribute('data-pattern').catch(()=>null)??'profile','profile');
 assert.equal(await s.locator('.srl-identity .sp-avatar').count(),1);assert.match(await s.locator('.srl-identity').innerText(),/Đỗ Gia Nhung[\s\S]*NV013[\s\S]*Quản lý sản xuất · Phòng Sản xuất[\s\S]*Dương Đức Thảo[\s\S]*2 năm 11 tháng/);
 const tabs=(await s.locator('[data-record-tab]').allInnerTexts()).map(t=>t.split('\n')[0].trim());assert.deepEqual(tabs,['Thông tin cá nhân','Thông tin làm việc','Hồ sơ sức khỏe','Hợp đồng & Lương','Ca làm việc & Vận hành','Lịch sử hồ sơ']);
 const want={'Thông tin cá nhân':[['Thông tin cơ bản',6],['Định danh',3],['Địa chỉ',4],['Thuế & Bảo hiểm',2],['Ngân hàng',2],['Liên hệ khẩn cấp',4],['Người thân','T2'],['Học vấn & đào tạo','T2'],['Quá trình công tác','T2'],['Hồ sơ đính kèm','F2']],
  'Thông tin làm việc':[['Vai trò & cấp bậc',6],['Đơn vị',7],['Công việc kiêm nhiệm','T1'],['3P · Công đoạn – Vị trí – Bậc (catalog Mock)',3],['Ghi chú',1]],'Hồ sơ sức khỏe':[['Hồ sơ sức khỏe (quyền riêng)',3]],
  'Hợp đồng & Lương':[['Hợp đồng','T2'],['Lịch sử lương','T2']],'Ca làm việc & Vận hành':[['Lịch làm việc & Ca (nguồn Chấm công)',3],['Điều chuyển ca','T0'],['Lịch sử công việc / Vận hành','T1']],'Lịch sử hồ sơ':[['Lịch sử hồ sơ (audit, bất biến)','T2'],['Thông tin tạo và cập nhật',3]]};
 for(let i=0;i<tabs.length;i++){await s.locator('[data-record-tab]').nth(i).click();await settle(1500);
  const got=await s.evaluate(r=>[...r.querySelectorAll('.srl-section')].filter(x=>x.offsetParent&&!x.closest('.srl-context')).map(x=>({h:x.querySelector('.srl-section-heading')?.innerText.split('\n')[0].trim(),type:x.dataset.sectionType,items:x.querySelectorAll('.srl-info-item').length,empty:[...x.querySelectorAll('.srl-info-item')].filter(i=>/^—?$/.test(i.querySelector('.srl-info-value')?.innerText.trim()||'')).map(i=>i.querySelector('.srl-info-label')?.innerText),files:x.querySelectorAll('[data-file-id],.srl-file,.sevago-attachment-item').length})));
  const exp=want[tabs[i]];assert.deepEqual(got.map(g=>g.h),exp.map(e=>e[0]),tabs[i]);
  for(const [h,n] of exp){const g=got.find(x=>x.h===h);if(typeof n==='number'){assert.equal(g.type,'info',h);assert.equal(g.items,n,h);if(!/^Lịch làm việc/.test(h))assert.deepEqual(g.empty,[],h+' has empty values');}
   else if(n[0]==='T'){assert.equal(g.type,'table',h);const idx=got.indexOf(g),f=await(await s.locator('.srl-section:visible').nth(idx).locator('iframe').elementHandle()).contentFrame();await f.locator('body').waitFor();await settle(300);assert.equal(await f.locator('.record-row').count(),Number(n.slice(1)),h+' rows');}
   else assert.equal(g.type,'attachments',h);}}
 // Shared Value Renderers: email link, date, person, currency, status tag.
 await s.locator('[data-record-tab="personal"]').click();await settle(600);assert.equal(((await s.locator('.srl-section[data-section=basic]').innerText()).match(/@sevago-demo\.invalid/g)||[]).length,2);
 await s.locator('[data-record-tab="contracts"]').click();await settle(1500);const f=await(await s.locator('.srl-section[data-section="salary"] iframe').elementHandle()).contentFrame();assert.match(await f.locator('.record-row').first().innerText(),/14,350,000|14\.350\.000/);});

await test('MRE-03 Create shows tabs 1–2 (HRM create), Edit 6 tabs; HRM format rules, calculated Thâm niên / Khối / Chuỗi quản lý; read-only guards',async()=>{await demo();
 await p.locator('[data-record-create]').click();await form().waitFor();await settle(900);assert.deepEqual((await form().locator('[data-record-tab]').allInnerTexts()).map(t=>t.trim()),['Thông tin cá nhân','Thông tin làm việc']);
 assert.equal(await form().locator('[data-record-employee-table]').count(),0,'create hides repeated tables');await form().locator('[data-record-cancel]').click();await settle(500);
 const c=p.locator('[data-smd-actions] button').last();if(await c.count())await c.click().catch(()=>{});await settle(500);
 await openEmployee();await p.keyboard.press('F4');await form().waitFor();await settle(900);assert.equal(await form().locator('[data-record-tab]').count(),6);
 assert.equal(await form().locator('[data-record-field="account_status"]').count(),0,'readonly is not an input');
 await form().locator('[data-record-field="tax_code"]').fill('12');await form().locator('[data-record-save]').click();await settle(800);assert.match(await form().innerText(),/Mã số thuế gồm 10 hoặc 13 chữ số/);
 await form().locator('[data-record-field="tax_code"]').fill('9990000777');await form().locator('[data-record-save]').click();await detail().locator('.srl').waitFor();await settle(800);
 const r=await p.evaluate(()=>{const a=SEVAGO_RECORD_DEMO_DATA.createStore().adapter('employee'),old=a.get('employee-1');const s=a.save({...old,account_status:'FORGED',seniority:'99 năm',code:'FORGED',department:'Phòng Kho vận'},{role:'editor',mode:'edit'});return [s.tax_code,s.account_status,s.code,s.division,s.seniority,s.manager_chain];});
 assert.deepEqual(r,['9990000777','Hoạt động','NV013','Khối Vận hành','2 năm 11 tháng','NV018 · Dương Đức Thảo']);});

await test('MRE-04 Mock is synthetic only: no real-looking identifiers, *.invalid e-mail, salary marked Mock',async()=>{await demo();
 const rows=await p.evaluate(()=>SEVAGO_RECORD_DEMO_DATA.createStore().adapter('employee').list());assert.equal(rows.length,5);
 for(const r of rows){for(const k of ['identity_no','tax_code','bhxh_no','bank_account'])assert.match(r[k],/^999/,r.code+' '+k);assert.match(r.company_email,/@sevago-demo\.invalid$/);assert.match(r.personal_email,/@sevago-demo\.invalid$/);
  for(const d of r.dependents)assert.match(d.name,/Demo/);assert(r.salary.length>0&&r.contracts.length>0,r.code);}
 assert.deepEqual(rows.map(r=>r.code),['NV013','NV007','NV001','NV021','NV027']);});

await test('MRE-05 No page-specific UI: Detail uses Shared Record Layout / Embedded Table / Attachment only; no employee CSS',async()=>{await demo();await openEmployee();
 const css=await p.evaluate(()=>[...document.styleSheets].flatMap(s=>{try{return [...s.cssRules].map(r=>r.selectorText||'')}catch{return []}}).filter(t=>/employee/i.test(t)).length);
 assert.equal(css,0);assert.equal(await detail().locator('.hrm-lines,[data-hrm-lines],[data-hrm-slot]').count(),0,'HRM UI not copied');
 assert(await detail().locator('.srl-section[data-section-type=table] .sevago-embedded-table').count()>=3);});

await test('MRE-06 Module Nhân sự and other demo pages unchanged: HRM store keeps empty PII; Detail Layout 02 Profile keeps 4 tabs',async()=>{await demo();await openEmployee();
 const h=await p.evaluate(()=>{const g=SEVAGO_HRM_DATA.get('NV013');return [g.full_name,g.identity_no,g.tax_code,g.company_email,SEVAGO_HRM_DATA.list().length];});assert.deepEqual(h,['Đỗ Gia Nhung',null,null,'nv013@sevago-demo.invalid',200]);
 await detail().locator('.srl-back').first().click();await settle(600);await p.locator('.mr-demo-list [data-primary-tab="layouts"]').click();await settle(1500);
 await p.evaluate(()=>SEVAGO_RECORD_LAYOUT_DEMO.show('profile'));await settle(1500);assert.equal(await p.locator('[data-record-layout-demo] .srl [data-record-tab]').count(),4);});

await browser.close();fs.writeFileSync(path.join(__dirname,'master-record-employee-hrm-results.json'),JSON.stringify(results,null,1));
const fail=results.filter(r=>r.status==='FAIL').length;console.log(results.length-fail+'/'+results.length+' PASS');process.exit(fail?1:0);})();
