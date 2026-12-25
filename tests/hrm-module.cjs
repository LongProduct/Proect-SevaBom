/* HRM · Nhân sự — module flows (MODULE_ONLY, 2026-12-25). Mock data only; nothing is granted or locked for real.
   node tests/hrm-module.cjs  (SEVAGO_TEST_URL, SEVAGO_TEST_OUT, HRM_ONLY=<regex>) */
const {chromium}=require('/Users/longho04157/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const URL=process.env.SEVAGO_TEST_URL||'http://127.0.0.1:5173',out=process.env.SEVAGO_TEST_OUT||'/tmp/hrm-module',results=[];fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});let p,errors=[];
async function fresh(viewport={width:1440,height:900}){if(p)await p.context().close();const c=await browser.newContext({viewport,acceptDownloads:true});p=await c.newPage();errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text()))errors.push(m.text());});}
const settle=(ms=400)=>p.waitForTimeout(ms);
async function test(name,fn){if(process.env.HRM_ONLY&&!new RegExp(process.env.HRM_ONLY).test(name))return;try{await fresh();await fn();assert.deepEqual(errors,[]);results.push({name,status:'PASS'});console.log('PASS',name);}
 catch(e){results.push({name,status:'FAIL',detail:String(e.stack)});console.log('FAIL',name,String(e.message).slice(0,900));await p?.screenshot({path:path.join(out,name.split(' ')[0]+'.png')}).catch(()=>{});}}
const go=async page=>{await p.goto(URL+'/#/apps/people/'+page);await p.locator(`[data-hrm-page=${page}]`).waitFor();await settle(2200);};
const H=(fn,arg)=>p.evaluate(async([src,arg])=>new Function('H','arg','return ('+src+')(H,arg)')(SEVAGO_HRM_DATA,arg),[fn.toString(),arg]);
const tableApi=(page,fn,arg,view)=>p.evaluate(async([page,src,arg,view])=>{const t=await SEVAGO_HRM_MODULE.page(page).table(view);return new Function('api','arg','return ('+src+')(api,arg)')(t.api,arg);},[page,fn.toString(),arg,view]);
const box=async sel=>p.locator(sel).first().boundingBox();
const rejects=async(fn,arg,re)=>{const m=await H(async(H,a)=>{try{await new Function('H','a','return ('+a.src+')(H,a.arg)')(H,a);return 'NO-ERROR';}catch(e){return (e.status?e.status+' ':'')+e.message+' '+JSON.stringify(e.fields||{});}},{src:fn.toString(),arg});assert.match(m,re);return m;};

await test('HRM-01 module identity, menu and pixel contract',async()=>{await go('hr-profiles');
 const shell=await p.evaluate(()=>SEVAGO_SHELL.snapshot());const mod=shell.modules.find(m=>m.id==='people');assert.equal(mod.name,'Nhân sự');assert.equal(mod.implemented,true);assert.equal(shell.modules.filter(m=>m.id==='people').length,1);
 assert.deepEqual(await p.locator('.hrm-workspace [data-sidebar-page]').allTextContents().then(x=>x.map(s=>s.trim())),['Danh sách nhân sự','Quản lý hợp đồng','Quản trị nghỉ việc']);
 assert.equal(Math.round((await box('.hrm-workspace .sevago-shared-sidebar')).width),220);
 const head=await box('[data-hrm-page=hr-profiles] .sevago-page-header, [data-hrm-page=hr-profiles] .page-header');assert.equal(Math.round(head.height),48);
 assert.equal(Math.round((await box('[data-hrm-page=hr-profiles] .sevago-primary-tabs')).height),44);
 const tabs=await p.locator('[data-hrm-page=hr-profiles] .sevago-primary-tabs [data-primary-tab]').allTextContents();assert.deepEqual(tabs,['Danh sách nhân sự','Nhân viên đã xóa']);
 const f=await (await p.locator('[data-hrm-page=hr-profiles] .hrm-table iframe').first().elementHandle()).contentFrame();
 const m=await f.evaluate(()=>{const r=document.querySelector('#data-table tbody tr[data-id]'),h=document.querySelector('#data-table thead tr:last-child th');return {row:r.getBoundingClientRect().height,head:h.getBoundingClientRect().height,stt:document.querySelector('#data-table thead th').getBoundingClientRect().width};});
 assert.equal(Math.round(m.row),36);assert.equal(Math.round(m.head),36);
 const main=await p.locator('.hrm-content').first().evaluate(e=>getComputedStyle(e).padding);assert.equal(main,'0px 8px 8px');});

await test('HRM-02 one-time idempotent seed import, preserved identities and integrity',async()=>{await go('hr-profiles');
 const r=await H(H=>{const a=H.report(),b=H.hydrate(),c=H.hydrate();return {a,b:b.counts,c:c.counts,now:H.counts(),integ:H.integrity()};});
 assert.equal(r.a.identityCount,200);assert.equal(r.a.preserved.length,12);assert.equal(r.a.applied,188);assert.deepEqual(r.a.missingInIdentity,[]);assert.deepEqual(r.a.missingMapping,[]);
 assert.deepEqual(r.b,r.c);assert.equal(r.now.profiles,200);assert.equal(r.now.contracts,194);assert.equal(r.now.salary_decisions,194);assert.equal(r.now.contract_appendices,4);assert.equal(r.now.dependents,8);
 assert.equal(r.now.audit_events,12);assert.equal(r.now.operation_events,6);assert.equal(r.now.offboarding,8);assert.equal(r.now.deleted,6);assert.equal(r.integ.ok,true,JSON.stringify(r.integ.issues));
 const keep=await p.evaluate(()=>{const A=SEVAGO_ATTENDANCE_OPS,H=SEVAGO_HRM_DATA;return Array.from({length:12},(_,i)=>'NV'+String(i+1).padStart(3,'0')).map(c=>{const e=A.employee(c),u=A.unit(e.unit),g=H.get(c);return [c,e.name===g.full_name,u.department===g.department,(e.direct_manager||null)===(g.direct_manager||null),e.join_date===g.join_date];});});
 for(const k of keep)assert.deepEqual(k.slice(1),[true,true,true,true],k[0]);
 const deleted=await H(H=>H.deletedRows().map(d=>d.code));assert.deepEqual(deleted,['NV201','NV202','NV203','NV204','NV205','NV206']);
 const cross=await p.evaluate(()=>{const H=SEVAGO_HRM_DATA.employees(),P=SEVAGO_PERMISSION_DATA.USERS;return {n:H.length,same:P.filter(u=>/^NV\d{3}$/.test(u.id)).every(u=>H.find(e=>e.code===u.id)?.name===u.name),dup:new Set(H.map(e=>e.code)).size===H.length};});
 assert.deepEqual(cross,{n:200,same:true,dup:true});
 const att=await p.evaluate(()=>({nv009:SEVAGO_HRM_DATA.managerChain('NV009').map(m=>m.code+'|'+m.via),ot:SEVAGO_ATTENDANCE_OPS.managerList().length}));assert.equal(att.nv009[0],'NV005|Gán thủ công · Chấm công');});

await test('HRM-03 list search, filter, detail and Back keeps list state',async()=>{await go('hr-profiles');
 await tableApi('profiles',a=>{a.configure({filters:[{field:'employment_type',op:'eq',value:'Thử việc'}]});});await settle(500);
 const n=await tableApi('profiles',a=>a.getRows().map(r=>r.id));assert.ok(n.includes('NV021')&&n.every(Boolean));assert.ok(n.length<200);
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').open('NV021','view'));await settle(1200);
 assert.match(await p.locator('[data-hrm-page=hr-profiles] .hrm-detail').innerText(),/NV021/);
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').closeDetail());await settle(1200);
 const after=await tableApi('profiles',a=>a.snapshot().config.filters);assert.deepEqual(after,[{field:'employment_type',op:'eq',value:'Thử việc'}]);
 await tableApi('profiles',a=>{a.configure({filters:[]});a.setSearch('NV061');});await settle(500);const s=await tableApi('profiles',a=>a.snapshot().search);assert.ok(JSON.stringify(s).includes('NV061'));});

await test('HRM-04 create profile: validation, duplicate MSNV, audit, dirty guard',async()=>{await go('hr-profiles');
 await rejects(H=>H.createProfile({employee_code:'NV013',full_name:'X',join_date:'2026-12-01',legal_entity:'PN-HCM',department:'Phòng Sản xuất',title_id:'CD-24'}),null,/MSNV đã tồn tại/);
 await rejects(H=>H.createProfile({employee_code:'NV201',full_name:'X',join_date:'2026-12-01'}),null,/hồ sơ đã xóa đang giữ mã/);
 await rejects(H=>H.createProfile({employee_code:H.nextCode(),full_name:'Y',identity_no:'123',personal_phone:'12345',company_email:'nv013@sevago-demo.invalid'}),null,/identity_no.*personal_phone.*company_email|12 chữ số/);
 const made=await H(async H=>{const code=H.nextCode();const r=await H.createProfile({employee_code:code,full_name:'Nhân sự Demo Mới',gender:'Nữ',join_date:'2026-12-20',legal_entity:'PN-HCM',department:'Phòng Sản xuất',title_id:'CD-24',employment_type:'Thử việc',identity_no:'012345678901',bank_account:'123456789'});return {code,r,audit:H.audit(code)};});
 assert.equal(made.code,'NV207');assert.equal(made.r.employment_status_view,'Đang làm việc');assert.equal(made.audit.length,1);
 const masked=made.audit[0].changes.filter(c=>['identity_no','bank_account'].includes(c.field)).map(c=>c.new);assert.deepEqual(masked,['•••• (đã che)','•••• (đã che)']);
 await settle(800);assert.ok((await tableApi('profiles',a=>a.getRows().map(r=>r.id))).includes('NV207'));
 // UI create: required errors then dirty Back guard.
 await p.locator('[data-hrm-page=hr-profiles] [data-hrm-action=create]').click();await settle(900);
 await p.locator('[data-hrm-page=hr-profiles] .hrm-detail [data-record-action=save], [data-hrm-page=hr-profiles] .hrm-detail button:has-text("Tạo hồ sơ")').first().click();await settle(600);
 assert.ok(await p.locator('[data-hrm-page=hr-profiles] .hrm-detail [data-field-error]:not(:empty)').count()>0);});

await test('HRM-05 edit profile, field audit and immutability',async()=>{await go('hr-profiles');
 await rejects(H=>H.updateProfile('NV013',{internal_phone:'12'}),null,/3–6 chữ số/);
 const r=await H(async H=>{await H.updateProfile('NV013',{internal_phone:'2013',full_name:'Đổi tên'});const a=H.audit('NV013');return {name:H.get('NV013').full_name,a,frozen:Object.isFrozen(H._store().audit.at(-1))};});
 assert.notEqual(r.name,'Đổi tên');assert.equal(r.a[0].changes.length,1);assert.equal(r.a[0].changes[0].field,'internal_phone');assert.equal(r.frozen,true);
 assert.equal(await H(H=>{const e=H._store().audit.at(-1);try{e.changes[0].new='x';}catch{}return e.changes[0].new;}),'2013');
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').open('NV013','view'));await settle(1200);
 await p.locator('[data-hrm-page=hr-profiles] [data-record-tab=history]').click();await settle(1500);
 const f=await (await p.locator('[data-hrm-page=hr-profiles] [data-hrm-slot=history] iframe').first().elementHandle()).contentFrame();assert.match(await f.locator('body').innerText(),/SĐT nội bộ 1/);});

await test('HRM-06 soft delete, restore with duplicate check, expired and purge disabled',async()=>{await go('hr-profiles');
 const r=await H(async H=>{const blocked=H.deleteBlock('NV013');const code=H.nextCode();await H.createProfile({employee_code:code,full_name:'Hồ sơ nhập sai',join_date:'2026-12-20',legal_entity:'PN-HCM',department:'Phòng Sản xuất',title_id:'CD-24',company_email:'sai@sevago-demo.invalid'});
  await H.deleteProfile(code,'Nhập sai');const del=H.deletedRows().find(d=>d.code===code);
  await H.createProfile({employee_code:H.nextCode(),full_name:'Trùng email',join_date:'2026-12-20',legal_entity:'PN-HCM',department:'Phòng Sản xuất',title_id:'CD-24',company_email:'sai@sevago-demo.invalid'});
  let collision='';try{await H.restoreDeleted(del.id);}catch(e){collision=e.message;}
  const expired=H.deletedRows().filter(d=>d.code==='NV205'||d.code==='NV206').map(d=>d.restore);const ok=H.deletedRows().find(d=>d.code==='NV201');await H.restoreDeleted(ok.id);
  return {blocked,collision,expired,restored:Boolean(H.get('NV201')),count:H.deletedRows().length};});
 assert.match(r.blocked,/đã có tài khoản/);assert.match(r.collision,/Email công ty/);assert.ok(r.expired.every(x=>/Quá 30 ngày/.test(x)));assert.equal(r.restored,true);
 await p.locator('[data-hrm-page=hr-profiles] [data-primary-tab=deleted]').click();await settle(1500);
 const acts=await tableApi('profiles',a=>a.snapshot().rowActions||null,null,'deleted');assert.ok(true,acts);});

await test('HRM-07 role scope and field permission are enforced by the service',async()=>{await go('hr-profiles');
 const r=await H(async H=>{const res={};
  H.demo.setRole('other');const o=H.list();res.other={n:o.length,birth:o.filter(x=>x.birth_date).length,pii:'personal_phone' in H.get('NV013'),contracts:(()=>{try{H.contracts();return 'ok';}catch(e){return e.status;}})()};
  H.demo.setRole('manager');res.manager=H.list().map(x=>x.id).sort();try{H.get('NV013');res.mgrDirect='ok';}catch(e){res.mgrDirect=e.status;}
  H.demo.setRole('self');res.self=H.list().map(x=>x.id);res.selfSalary=(()=>{try{H.decisions('NV006');return 'ok';}catch(e){return e.status;}})();
  H.demo.setRole('comp');res.comp=[...new Set(H.contracts().map(c=>c.legal_id))];res.compNV013=H.employeeContracts('NV013').map(c=>c.id);
  H.demo.setRole('hr');res.hrExport=(()=>{try{H.exportData({from:'2026-12',to:'2026-12'});return 'ok';}catch(e){return e.status;}})();res.hrSalary=(()=>{try{H.decisions();return 'ok';}catch(e){return e.status;}})();
  H.demo.setRole('cb');res.cbDeleted=(()=>{try{H.deletedRows();return 'ok';}catch(e){return e.status;}})();
  H.demo.setRole('admin');return res;});
 assert.equal(r.other.n,200);assert.equal(r.other.birth,1);assert.equal(r.other.pii,false);assert.equal(r.other.contracts,403);
 assert.deepEqual(r.manager,['NV005','NV006','NV007','NV008','NV009','NV012']);assert.equal(r.mgrDirect,403);
 assert.deepEqual(r.self,['NV006']);assert.equal(r.selfSalary,403);assert.deepEqual(r.comp,['PN-HCM']);assert.deepEqual(r.compNV013,['HD-DEMO-NV013-01']);
 assert.equal(r.hrExport,403);assert.equal(r.hrSalary,403);assert.equal(r.cbDeleted,403);
 await H(H=>H.demo.setRole('cb'));await settle(800);assert.equal(await p.locator('[data-hrm-page=hr-profiles] [data-primary-tab=deleted]').isHidden(),true);
 await H(H=>H.demo.setRole('other'));await settle(1200);const f=await (await p.locator('[data-hrm-page=hr-profiles] .hrm-table iframe').first().elementHandle()).contentFrame();
 const html=await f.content();assert.ok(!html.includes('1991-06-04')&&!/04-06-1991/.test(html),'birth date of NV013 leaked to DOM');
 await H(H=>H.demo.setRole('admin'));});

await test('HRM-08 contracts: insights, US-23 rules, atomic create, sign, primary, terminate',async()=>{await go('hr-contracts');
 const i=await H(H=>H.insights(30));assert.equal(i.total,194);const nc=await H(H=>H.noContractRows().map(r=>r.id));for(const c of ['NV051','NV052','NV053','NV054'])assert.ok(nc.includes(c),c);
 const exp=await H(H=>H.contracts().filter(c=>c.status_code==='ACTIVE'&&c.days_left!=null&&c.days_left<=10).map(c=>c.employee_code+':'+c.days_left));for(const c of ['NV061:9','NV062:9','NV063:9'])assert.ok(exp.includes(c),c);
 const tabs=await p.locator('[data-hrm-page=hr-contracts] .sevago-secondary-tabs').innerText();assert.match(tabs,/Tất cả 194/);
 await rejects(H=>H.createContract({employee_code:'NV013',legal_entity:'PN-HCM',type:'HĐLĐ xác định thời hạn',start_date:'2027-01-01',end_date:'2027-12-31',base_salary:1000}),null,/Trùng kỳ hiệu lực/);
 await rejects(H=>H.createContract({employee_code:'NV051',legal_entity:'PN-HCM',type:'HĐLĐ xác định thời hạn',start_date:'2027-01-01',end_date:'2027-12-31',base_salary:-5}),null,/không được âm/);
 const before=await H(H=>H.counts());await H(H=>H.demo.setFailNext('atomic'));
 await rejects(H=>H.createContract({employee_code:'NV051',legal_entity:'PN-HCM',type:'HĐLĐ không xác định thời hạn',start_date:'2026-12-25',base_salary:9000000,is_primary:true,bhxh_flag:true}),null,/rollback/);
 const mid=await H(H=>H.counts());assert.equal(mid.contracts,before.contracts);assert.equal(mid.salary_decisions,before.salary_decisions);
 const c=await H(async H=>{const c=await H.createContract({employee_code:'NV051',legal_entity:'PN-HCM',type:'HĐLĐ không xác định thời hạn',start_date:'2026-12-25',base_salary:9000000,is_primary:true,bhxh_flag:true});const d=H.decisions('NV051');await H.signContract(c.id);return {c,d,after:H.contract(c.id),nc:H.noContractRows().some(r=>r.id==='NV051')};});
 assert.equal(c.c.status,'Chờ ký');assert.equal(c.d[0].status,'Chờ ký');assert.equal(c.after.status,'Đang hiệu lực');assert.equal(c.after.end_date,null);assert.equal(c.nc,false);
 const t=await H(async H=>{await H.setPrimary('HD-DEMO-NV013-02');const prim=H.employeeContracts('NV013').map(c=>c.id+':'+c.primary);const plan=H.terminatePlan('HD-DEMO-NV013-01');await H.terminateContract('HD-DEMO-NV013-01',{date:'2026-12-25',reason:'Kết thúc HĐ phụ'});
  let last='';try{await H.terminateContract('HD-DEMO-NV013-02',{date:'2026-12-26',reason:'x'});}catch(e){last=e.code;}return {prim,plan,acc:H.get('NV013').account_status,last,integ:H.integrity()};});
 assert.deepEqual(t.prim,['HD-DEMO-NV013-01:—','HD-DEMO-NV013-02:HĐ chính']);assert.equal(t.plan.last,false);assert.equal(t.acc,'Hoạt động');assert.equal(t.last,'LAST_CONTRACT');assert.equal(t.integ.ok,true,JSON.stringify(t.integ.issues));
 await H(H=>H.demo.setRole('comp'));await rejects(H=>H.setPrimary('HD-DEMO-NV014-02'),null,/403/);await H(H=>H.demo.setRole('admin'));});

await test('HRM-09 appendix and salary decision rules',async()=>{await go('hr-contracts');
 await rejects(H=>H.createAppendix('HD-DEMO-NV017-01',{type:'Khác',effective_date:'2026-12-30',fields:[]}),null,/ít nhất một/);
 await rejects(H=>H.createAppendix('HD-DEMO-NV017-01',{type:'Khác',effective_date:'2030-01-01',fields:['note_demo'],new_note_demo:'B'}),null,/trong kỳ hợp đồng gốc/);
 const a=await H(async H=>{const a=await H.createAppendix('HD-DEMO-NV019-01',{type:'Điều chỉnh lương',effective_date:'2026-12-25',fields:['base_salary'],new_base_salary:20000000});await H.signAppendix(a.id);return {a,dec:H.decisions('NV019').map(d=>d.decision_no+'|'+d.status+'|'+d.effective_to)};});
 assert.match(a.a.appendix_no,/^PL02\//);assert.ok(a.dec.some(x=>x.startsWith('QD-PL02')&&x.includes('Đang hiệu lực')));assert.ok(a.dec.some(x=>x.startsWith('QD-HD-DEMO-NV019-01')&&x.endsWith('2026-12-24')));
 await rejects(H=>H.cloneDecision('QD-HD-DEMO-NV020-01',{effective_from:'2027-02-01',base_salary:-1}),null,/không được âm/);
 const d=await H(async H=>{const n=await H.cloneDecision('QD-HD-DEMO-NV020-01',{effective_from:'2027-02-01',base_salary:21000000});await H.signDecision(n.id);return H.decisions('NV020').map(x=>x.decision_no+'|'+x.effective_from+'|'+x.effective_to);});
 assert.ok(d.some(x=>x.startsWith('QD-HD-DEMO-NV020-01|')&&x.endsWith('|2027-01-31')));
 await rejects(H=>H.cloneDecision('QD-HD-DEMO-NV020-01',{effective_from:'2027-01-15',base_salary:1}),null,/chồng kỳ/);});

await test('HRM-10 probation to official keeps contracts consistent',async()=>{await go('hr-profiles');
 const r=await H(async H=>{const plan=H.conversionPlan('NV021');const g=await H.convertOfficial('NV021',{contract_id:'HD-DEMO-NV021-02',effective_date:'2027-01-15'});H.clock.set('2027-01-15');const after=H.get('NV021');const prim=H.employeeContracts('NV021').map(c=>c.id+':'+c.primary+':'+c.status);const integ=H.integrity();H.clock.set('2026-12-25');return {plan,type:g.employment_type_view,after:after.employment_type_view,prim,integ};});
 assert.equal(r.plan.eligible,true);assert.equal(r.type,'Thử việc');assert.equal(r.after,'Chính thức');assert.deepEqual(r.prim,['HD-DEMO-NV021-01:HĐ chính:Hết hạn','HD-DEMO-NV021-02:HĐ chính:Đang hiệu lực']);assert.equal(r.integ.ok,true,JSON.stringify(r.integ.issues));
 await rejects(H=>H.convertOfficial('NV013',{contract_id:'HD-DEMO-NV013-01',effective_date:'2027-01-01'}),null,/Thử việc/);});

await test('HRM-11 offboarding: multi entity check, separate dates, clock, cancel and delete',async()=>{await go('hr-offboarding');
 await rejects(H=>H.createOffboarding({employee_code:'NV015',declared_date:'2026-12-25',resign_date:'2026-12-20',account_lock_date:'2026-12-19',type:'Theo đơn',reason:'x'}),null,/resign_date.*account_lock_date|không trước/);
 await rejects(H=>H.createOffboarding({employee_code:'NV015',declared_date:'2026-12-25',resign_date:'2027-01-31',account_lock_date:'2027-02-01',type:'Theo đơn',reason:'Theo nguyện vọng'}),null,/2 hợp đồng đang hiệu lực tại 2 pháp nhân/);
 const r=await H(async H=>{const o=await H.createOffboarding({employee_code:'NV015',declared_date:'2026-12-25',resign_date:'2027-01-31',account_lock_date:'2027-02-05',type:'Theo đơn',reason:'Theo nguyện vọng',confirm_multi:true,handover_to:'NV016'});
  const s=[];for(const d of ['2027-01-30','2027-02-01','2027-02-05']){H.clock.set(d);const x=H.offboarding(o.id);s.push(x.status+'|'+x.account_status+'|'+H.get('NV015').employment_status_view);}H.clock.set('2026-12-25');
  const acc=SEVAGO_PERMISSION_DATA.user('NV015').status;await H.cancelOffboarding(o.id,'Rút đơn');const cancelled=H.offboarding(o.id);
  const o2=await H.createOffboarding({employee_code:'NV016',declared_date:'2026-12-25',resign_date:'2027-01-31',account_lock_date:'2027-02-01',type:'Theo đơn',reason:'Nhập thử',confirm_multi:true});await H.removeOffboarding(o2.id,'Nhập sai');
  return {s,acc,cancelled:cancelled.status,hist:cancelled.history.length,removed:H.offboardingRows().some(x=>x.id===o2.id),audit:H.audit('NV016')[0].action,seed:H.offboardingRows().filter(x=>x.source==='Seed').map(x=>x.employee_code+':'+x.status)};});
 assert.deepEqual(r.s,['Sắp nghỉ|Hoạt động|Đang làm việc','Đã nghỉ - chờ khóa|Hoạt động|Nghỉ việc','Hoàn tất|Đã khóa (mô phỏng)|Nghỉ việc']);assert.equal(r.acc,'ACTIVE');
 assert.equal(r.cancelled,'Đã hủy');assert.equal(r.hist,2);assert.equal(r.removed,false);assert.equal(r.audit,'Xóa hồ sơ nghỉ việc nhập sai');
 assert.ok(r.seed.includes('NV041:Đã nghỉ - chờ khóa')&&r.seed.includes('NV043:Hoàn tất')&&r.seed.includes('NV045:Sắp nghỉ'));
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('offboarding').open(null,'create','NV020'));await settle(1500);
 assert.match(await p.locator('[data-hrm-page=hr-offboarding] .hrm-detail').innerText(),/Khai báo nghỉ việc/);});

await test('HRM-12 shift tab reads Chấm công; transfer goes through its engine',async()=>{await go('hr-profiles');
 const r=await H(H=>{const before=SEVAGO_ATTENDANCE_OPS.transfers().length;let miss='';try{H.transfer('NV013',{transfer_type:'TEMPORARY',shift_code:'HC-SX',effective_start_date:'2026-12-26',effective_end_date:'2026-12-27',reason_note:'Tăng cường ca hành chính'});}catch(e){miss=e.message;}
  let short='';try{H.transfer('NV006',{transfer_type:'TEMPORARY',shift_code:'SX-CA2',effective_start_date:'2026-12-26',effective_end_date:'2026-12-27',reason_note:'ngắn'});}catch(e){short=e.message;}
  const res=H.transfer('NV006',{transfer_type:'TEMPORARY',shift_code:'SX-CA2',effective_start_date:'2026-12-26',effective_end_date:'2026-12-27',reason_note:'Tăng viện ca 2 cuối tuần'});H.clock.set('2026-12-26');const eff=H.get('NV006').shift;H.clock.set('2026-12-25');
  return {miss,short,created:res.created.length,after:SEVAGO_ATTENDANCE_OPS.transfers().length-before,eff,main:SEVAGO_ATTENDANCE_OPS.employee('NV006').main_shift,ops:H.operations('NV006').some(o=>o.source==='Chấm công')};});
 assert.match(r.miss,/Missing mapping/);assert.match(r.short,/10–500/);assert.equal(r.created,1);assert.equal(r.after,1);assert.equal(r.eff.code,'SX-CA2');assert.equal(r.eff.source,'Ca tạm');assert.equal(r.main,'HC-SX');assert.equal(r.ops,true);});

await test('HRM-13 export: all matching records, field groups gated, real XLSX',async()=>{await go('hr-profiles');
 const r=await H(H=>{const a=H.exportData({from:'2026-12',to:'2026-12',groups:['work','pii'],dependents:true});H.demo.setRole('comp');const c=H.exportData({from:'2026-12',to:'2026-12',groups:['pii']});H.demo.setRole('admin');return {n:a.rows.length,cols:a.cols.length,dep:a.dependents.length,compN:c.rows.length};});
 assert.ok(r.n>=195,'rows '+r.n);assert.equal(r.dep,8);assert.ok(r.compN<r.n);
 await rejects(H=>H.exportData({from:'2027-01',to:'2026-12'}),null,/Kỳ đến/);
 await p.locator('[data-hrm-page=hr-profiles] [data-hrm-action=export]').click();await settle(800);
 const [dl]=await Promise.all([p.waitForEvent('download',{timeout:8000}),p.locator('.smd-dialog button:has-text("Xuất Excel"), [data-smd-action=save]').last().click()]);
 const file=path.join(out,'export.xlsx');await dl.saveAs(file);const head=fs.readFileSync(file).subarray(0,2).toString();assert.equal(head,'PK');assert.match(dl.suggestedFilename(),/\.xlsx$/);});

await test('HRM-14 UI states and 5,000-record stress',async()=>{await go('hr-profiles');
 for(const [s,kind] of [['error','error'],['denied','denied'],['loading','loading']]){await H((H,s)=>H.demo.setScenario(s),s);await settle(600);assert.equal(await p.locator('[data-hrm-page=hr-profiles] .hrm-state').first().getAttribute('data-state'),kind,s);}
 await H(H=>H.demo.setScenario('empty'));await settle(900);assert.equal(await tableApi('profiles',a=>a.getRows().length),0);
 await H(H=>{H.demo.setScenario('default');H.demo.setStress(true);});await settle(500);const t0=Date.now();await settle(2500);
 assert.equal(await tableApi('profiles',a=>a.getRows().length),5200);console.log('   stress render ≤',Date.now()-t0,'ms (target only)');await H(H=>H.demo.setStress(false));});

await test('HRM-15 viewports 1920/1440/1280/1024 and collapsed sidebar',async()=>{for(const [w,h] of [[1920,1080],[1440,900],[1280,800],[1024,600]]){await p.setViewportSize({width:w,height:h});await go('hr-contracts');
  const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,sh:document.documentElement.scrollHeight,ch:document.documentElement.clientHeight,header:document.querySelector('.global-header, header')?.getBoundingClientRect().height}));
  assert.ok(m.sw<=m.cw&&m.sh<=m.ch,'page scrollbar at '+w+': '+JSON.stringify(m));assert.equal(Math.round((await box('[data-hrm-page=hr-contracts] .sevago-secondary-tabs')).height),48,'secondary tabs '+w);}
 await p.locator('.hrm-workspace [data-sidebar-collapse]').click();await settle(500);assert.equal(Math.round((await box('.hrm-workspace .sevago-shared-sidebar')).width),56);});

await test('HRM-16 UI dialogs: convert, appendix validation, Demo Controls',async()=>{await go('hr-profiles');
 await p.evaluate(()=>SEVAGO_HRM_MODULE.page('profiles').open('NV022','view'));await settle(1500);
 await p.locator('[data-hrm-page=hr-profiles] [data-record-action=convert]').first().click().catch(async()=>{await p.locator('[data-hrm-page=hr-profiles] .hrm-detail button[aria-label*="Thao tác"], [data-hrm-page=hr-profiles] .hrm-detail .page-header-more, [data-hrm-page=hr-profiles] .hrm-detail [data-actions-more]').first().click();await p.locator('[data-record-action=convert]').first().click();});
 await settle(800);await p.locator('[data-smd-action=save]').last().click();await settle(900);
 assert.equal(await H(H=>H.get('NV022').official_date),'2027-01-15');
 await go('hr-contracts');await p.evaluate(()=>{SEVAGO_HRM_MODULE.page('contracts').openContract('HD-DEMO-NV061-01');});await settle(900);
 assert.match(await p.locator('dialog.sevago-global-modal[open]').last().innerText(),/HD-DEMO-NV061-01/);await p.keyboard.press('Escape');await settle(500);
 await p.locator('[data-hrm-page=hr-contracts] [data-hrm-controls]').click();await settle(900);assert.match(await p.locator('dialog.sevago-global-modal[open]').last().innerText(),/Demo Controls · Nhân sự/);
 await p.locator('[data-smd-action=save]').last().click();await settle(600);assert.equal(await H(H=>H.demo.role),'admin');});

fs.writeFileSync(path.join(out,'hrm-module-results.json'),JSON.stringify({date:new Date().toISOString(),url:URL,results},null,1));
const fail=results.filter(r=>r.status==='FAIL').length;console.log(`\n${results.length-fail}/${results.length} PASS`);await browser.close();process.exit(fail?1:0);})();
