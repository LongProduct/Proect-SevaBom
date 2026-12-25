/* HRM · Nhân sự (module key people) — canonical Mock profile store + adapter (Draft / Pending Review, 2026-12-25).
   Source: SEVAGO_HRM_Module_Implementation_Prompt.md Rev 1.0 + SEVAGO_HRM_Shared_Demo_Seed.json v1.0 (SYNTHETIC_DEMO_ONLY).
   The BA document SEVAGO_HRM_Module_Ho_So_Nhan_Su.md was not available in the repository or the session: every rule that
   needs it is labelled "Cần BA xác nhận" and kept as a demo rule, never a production rule.
   Ownership (one source of truth per fact, nothing copied between modules):
   - Identity (MSNV, họ tên, chức danh, phòng ban, trạng thái tài khoản): SEVAGO_PERMISSION_DATA (200 users NV001–NV200).
   - NV001–NV012 profile / org / quản lý trực tiếp / ca: SEVAGO_ATTENDANCE_OPS (read live, never overwritten).
   - Ca, điều chuyển ca, gán quản lý thủ công: Chấm công (read through its API; writes only through saveTransfer).
   - Hồ sơ bổ sung, hợp đồng, phụ lục, quyết định lương, nghỉ việc, audit: this store (Mock, session only).
   Seed import is one-time and idempotent (keys: employee_code / contract_key / decision_key / …). Counts are always
   computed from the store. Nothing here calls a backend, grants a permission or locks a real account. */
window.SEVAGO_HRM_DATA=(()=>{
 'use strict';
 const SEED=window.SEVAGO_HRM_SEED||null;
 const PD=()=>window.SEVAGO_PERMISSION_DATA,ATT=()=>window.SEVAGO_ATTENDANCE_OPS;
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const pad=(n,w=2)=>String(n).padStart(w,'0');
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').trim().toLowerCase();
 const deepFreeze=o=>{if(o&&typeof o==='object'&&!Object.isFrozen(o)){Object.freeze(o);for(const v of Object.values(o))deepFreeze(v);}return o;};
 const AS_OF=SEED?.metadata?.as_of||'2026-12-25';
 /* ---------- Injectable demo clock (never the machine date for fixture checks) ---------- */
 let today=AS_OF;
 const addDays=(date,n)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 const diffDays=(a,b)=>Math.round((new Date(a+'T00:00:00Z')-new Date(b+'T00:00:00Z'))/864e5);
 let tick=0;const stamp=()=>today+'T'+pad(9+Math.floor(tick/60)%9)+':'+pad(tick++%60);
 const changed=detail=>document.dispatchEvent(new CustomEvent('sevago:hrm-data',{detail}));
 const err=(message,extra)=>Object.assign(Error(message),extra||{});
 const deny=msg=>err('403 · '+(msg||'Vai trò Demo hiện tại không có quyền thực hiện thao tác này.'),{status:403});

 /* ---------- Catalogs (existing sources; additions are labelled Mock) ---------- */
 const LEGAL=()=>ATT()?.LEGAL||{'PN-HCM':'Pháp nhân Hồ Chí Minh','PN-DN':'Pháp nhân Đà Nẵng'};
 const legalName=id=>LEGAL()[id]||'';
 const UNITS=()=>ATT()?.UNITS||[];
 const deptLegal=dept=>UNITS().find(u=>u.department===dept)?.legal||'';
 const EMPLOYMENT_STATUS=['Đang làm việc','Nghỉ chế độ','Nghỉ không lương','Nghỉ việc'];
 const EMPLOYMENT_TYPE=['Thử việc','Chính thức'];
 const GENDER=['Nam','Nữ','Khác'];
 const CONTRACT_TYPES=['Thử việc','HĐLĐ xác định thời hạn','HĐLĐ không xác định thời hạn'];
 // UI labels for the seed enum aliases. Mapping only — no production enum is added (Cần BA xác nhận).
 const CONTRACT_STATUS={PENDING_SIGNATURE:'Chờ ký',SCHEDULED:'Chưa hiệu lực',ACTIVE:'Đang hiệu lực',EXPIRED:'Hết hạn',TERMINATED:'Đã chấm dứt',CANCELLED:'Đã hủy',MISSING_MAPPING:'Missing Mapping'};
 const OFF_TYPES=['Theo đơn','Hết hạn hợp đồng','Đơn phương chấm dứt','Nghỉ hưu','Khác'];
 // 3P (công đoạn → vị trí → bậc 0–5): SYNTHETIC MOCK catalog until the production catalog is available.
 const P3={'Đúc':['Thợ đúc chính','Phụ đúc'],'Nguội':['Thợ nguội','Thợ hàn'],'Đánh bóng':['Thợ đánh bóng'],'Gắn đá':['Thợ gắn đá','Thợ chọn đá'],'Kiểm tra chất lượng':['Kiểm tra viên']};
 const BANKS=['Vietcombank','VietinBank','BIDV','Techcombank','ACB','Sacombank'];
 // Administrative units: SYNTHETIC MOCK subset for the cascading address demo.
 const PLACES=[{value:'HCM',label:'TP. Hồ Chí Minh',children:[{value:'HCM-Q1',label:'Quận 1',children:[{value:'HCM-Q1-BN',label:'Phường Bến Nghé'},{value:'HCM-Q1-DK',label:'Phường Đa Kao'}]},{value:'HCM-TD',label:'TP. Thủ Đức',children:[{value:'HCM-TD-AP',label:'Phường An Phú'},{value:'HCM-TD-LT',label:'Phường Linh Trung'}]}]},
  {value:'DN',label:'TP. Đà Nẵng',children:[{value:'DN-HC',label:'Quận Hải Châu',children:[{value:'DN-HC-TB',label:'Phường Thạch Thang'},{value:'DN-HC-HC1',label:'Phường Hải Châu I'}]},{value:'DN-ST',label:'Quận Sơn Trà',children:[{value:'DN-ST-AH',label:'Phường An Hải Bắc'}]}]}];

 /* ---------- Demo roles (session only; never a real authorization). Matrix = demo default, Cần BA xác nhận §6 ---------- */
 const ALL=['view','create','edit','delete','deleted','export','personal','pii','health','contracts','contractWrite','salary','salaryWrite','offboarding','offboardingWrite','convert','roleFilter'];
 const ROLES={
  admin:{label:'Admin – toàn quyền DEMO',scope:'ALL',actor:{employeeId:'',fullName:'Admin Demo'},perms:ALL},
  cb:{label:'C&B – tạo / sửa / xuất theo phạm vi',scope:'ALL',actor:'NV001',perms:['view','create','edit','export','personal','pii','contracts','contractWrite','salary','salaryWrite','offboarding','offboardingWrite','convert']},
  hr:{label:'HR – hồ sơ, không xem lương',scope:'ALL',actor:'NV002',perms:['view','create','edit','personal','pii','contracts','offboarding','offboardingWrite']},
  manager:{label:'Quản lý trực tiếp (NV005 · Tổ SX A)',scope:'ORG',as:'NV005',actor:'NV005',perms:['view','personal']},
  self:{label:'Bản thân (NV006)',scope:'SELF',as:'NV006',actor:'NV006',perms:['view','personal','pii','contracts']},
  other:{label:'Nhân viên khác (NV007 xem danh bạ)',scope:'DIRECTORY',as:'NV007',actor:'NV007',perms:['view']},
  comp:{label:'COMP – Pháp nhân Hồ Chí Minh',scope:'LEGAL',legal:'PN-HCM',actor:'NV001',perms:['view','export','personal','pii','contracts','contractWrite','salary','salaryWrite','offboarding']}};
 const demo={role:'admin',scenario:'default',failNext:'',stress:false};
 const can=(p,r=demo.role)=>(ROLES[r]?.perms||[]).includes(p);

 /* ---------- Store ---------- */
 const S={profiles:new Map(),contracts:[],decisions:[],appendices:[],dependents:[],audit:[],operations:[],offboarding:[],deleted:[],extras:{},report:null,hydrated:false,seq:0,stressRows:null};
 const identities=()=>(PD()?.USERS||[]).filter(u=>/^NV\d{3,}$/.test(u.id)&&!String(u.source).includes('stress'));
 const identity=code=>identities().find(u=>u.id===code)||null;
 const attEmployee=code=>ATT()?.employee?.(code)||null;
 const attUnit=id=>UNITS().find(u=>u.id===id)||null;
 const titleCatalog=()=>(PD()?.TITLES||[]).filter(t=>t.status==='ACTIVE');
 // SYNTHETIC values allowed by pii_fixture_policy "empty_or_synthetic_only": no real identity, phone or bank data.
 const synthBirth=i=>(1975+(i*7)%25)+'-'+pad(1+(i*5)%12)+'-'+pad(1+(i*11)%28);
 const synthGender=name=>/(^|\s)Thị(\s|$)/u.test(String(name||''))?'Nữ':'Nam';
 function deptHead(dept,self){const t=titleCatalog().find(x=>x.dept===dept&&/^Trưởng phòng/.test(x.name));if(!t)return null;const u=identities().find(x=>x.titleId===t.id&&x.id!==self);return u?.id||null;}
 function baseProfile(u,i){
  const e=attEmployee(u.id),unit=e?attUnit(e.unit):null,fromAtt=Boolean(e);
  return {employee_id:'EMP-'+u.id,employee_code:u.id,full_name:u.name,
   gender:fromAtt?(e.gender||synthGender(u.name)):synthGender(u.name),birth_date:synthBirth(i),internal_phone:String(1000+i),
   title_id:u.titleId||null,title:u.title||e?.position||'',
   legal_entity:unit?.legal||deptLegal(u.dept)||'PN-HCM',legal_source:unit?'Chấm công':deptLegal(u.dept)?'Mock bổ sung theo đơn vị Chấm công':'Mock bổ sung (mặc định) · Cần BA xác nhận',
   division:unit?.division||u.division||'',department:unit?.department||u.dept||'',section:unit?.section||'',team:unit?.team||'',
   direct_manager:fromAtt?(e.direct_manager||null):deptHead(u.dept,u.id),manager_source:fromAtt?'Chấm công / hồ sơ gốc':'Mock bổ sung theo Trưởng phòng · Cần BA xác nhận',
   join_date:e?.join_date||null,employment_type:fromAtt?(u.hrStatus==='Thử việc'?'Thử việc':'Chính thức'):null,employment_status:fromAtt?(e.resign_date?'Nghỉ việc':'Đang làm việc'):null,
   official_date:null,company_email:null,personal_email:null,personal_phone:null,addr_province:null,addr_district:null,addr_ward:null,address_detail:null,
   identity_no:null,identity_date:null,identity_place:null,tax_code:null,bhxh_no:null,bank_name:null,bank_account:null,
   emergency_name:null,emergency_phone:null,emergency_relation:null,education:[],work_history:[],attachments:[],concurrent_jobs:[],
   p3_stage:null,p3_position:null,p3_level:null,health_class:null,health_checkup:null,health_note:null,note_demo:'',emergency_contact_note:'',
   source:fromAtt?'Chấm công (giữ nguyên)':'Phân quyền + Seed HRM',identity_source:'Phân quyền',created_at:null,created_by:null};
 }
 const ALIAS={employee_current_legal_entity:p=>p?.legal_entity||'',different_existing_legal_entity:p=>Object.keys(LEGAL()).find(k=>k!==p?.legal_entity)||''};
 const resolveLegal=(ref,code)=>{const f=ALIAS[ref];return f?f(S.profiles.get(code))||'':'';};
 const actorLabel=ref=>ref==='demo_admin'?{employeeId:'',fullName:'Admin Demo'}:ref;

 function hydrate(){
  if(S.hydrated)return clone(S.report);
  const ids=identities(),preserve=new Set(SEED?.identity_source?.preserve_existing_profile_codes||[]),seedCodes=SEED?.identity_source?.employee_codes||[];
  const report={as_of:AS_OF,identityCount:ids.length,seedReferenceCount:seedCodes.length,missingInIdentity:seedCodes.filter(c=>!ids.some(u=>u.id===c)),extraInIdentity:ids.map(u=>u.id).filter(c=>!seedCodes.includes(c)),
   preserved:[],applied:0,skipped:[],statusMismatch:[],accountMismatch:[],missingMapping:[],imported:{},seedAvailable:Boolean(SEED)};
  ids.forEach((u,i)=>{if(!S.profiles.has(u.id))S.profiles.set(u.id,baseProfile(u,i+1));if(preserve.has(u.id))report.preserved.push(u.id);});
  for(const sc of SEED?.profile_scenarios||[]){const p=S.profiles.get(sc.employee_code);
   if(!p||preserve.has(sc.employee_code)){report.skipped.push(sc.employee_code);continue;}
   // Only missing fields are supplemented; identity, org, account and edited values are never overwritten.
   for(const k of ['employment_status','employment_type','join_date','company_email','personal_email','personal_phone'])if(p[k]==null&&sc[k]!=null)p[k]=sc[k];
   if(p.address_detail==null&&sc.address!=null)p.address_detail=sc.address;
   const u=identity(sc.employee_code),idStatus=u?.hrStatus,seedStatus=sc.employment_type==='Thử việc'?'Thử việc':sc.employment_status==='Nghỉ việc'?'Đã nghỉ việc':'Đang làm việc';
   if(idStatus&&idStatus!==seedStatus)report.statusMismatch.push({code:sc.employee_code,permission:idStatus,seed:seedStatus});
   const acc=u?.status==='ACTIVE'?'Hoạt động':'Đã khóa';if(acc!==sc.account_status)report.accountMismatch.push({code:sc.employee_code,permission:acc,seed:sc.account_status});
   report.applied++;}
  for(const p of S.profiles.values()){p.employment_status??='Đang làm việc';p.employment_type??='Chính thức';}
  const add=(list,key,rows,map)=>{let n=0;for(const r of rows||[]){if(list.some(x=>x.key===r[key]))continue;const row=map(r);if(row){list.push(row);n++;}}return n;};
  report.imported.contracts=add(S.contracts,'contract_key',SEED?.contracts,c=>{const legal=resolveLegal(c.legal_entity_ref,c.employee_code);if(!legal)report.missingMapping.push(c.contract_key);
   return {key:c.contract_key,id:c.contract_key,contract_no:c.contract_key,employee_code:c.employee_code,legal_entity:legal||null,legal_ref:c.legal_entity_ref,type:c.contract_type,start_date:c.start_date,end_date:c.end_date||null,actual_end_date:null,
    status:legal?c.status:'MISSING_MAPPING',is_primary:Boolean(c.is_primary),bhxh_flag:Boolean(c.bhxh_flag),tax_relief_flag:Boolean(c.tax_relief_flag),sign_date:null,created_by:actorLabel('demo_admin'),created_at:null,note:'',source:'Seed'};});
  report.imported.salary_decisions=add(S.decisions,'decision_key',SEED?.salary_decisions,d=>({key:d.decision_key,id:d.decision_key,employee_code:d.employee_code,contract_id:d.contract_key,appendix_id:null,legal_entity:resolveLegal(d.legal_entity_ref,d.employee_code)||null,
   effective_from:d.effective_from,effective_to:d.effective_to||null,status:d.status,base_salary:d.base_salary_vnd,allowance:0,amount_is_mock:true,source:'Seed'}));
  report.imported.contract_appendices=add(S.appendices,'appendix_key',SEED?.contract_appendices,a=>({key:a.appendix_key,id:a.appendix_key,contract_id:a.contract_key,employee_code:a.employee_code,legal_entity:resolveLegal(a.legal_entity_ref,a.employee_code)||null,
   type:a.type,effective_date:a.effective_date,status:a.status,changes:clone(a.changed_fields||[]),decision_id:null,created_by:actorLabel('demo_admin'),source:'Seed'}));
  report.imported.dependents=add(S.dependents,'dependent_key',SEED?.dependents,d=>({key:d.dependent_key,id:d.dependent_key,employee_code:d.employee_code,name:d.label,relationship:d.relationship,birth_date:d.birth_date,tax_dependent:Boolean(d.tax_dependent),start_date:d.start_date,end_date:d.end_date,identifier:d.identifier,source:'Seed'}));
  report.imported.audit_events=add(S.audit,'audit_key',SEED?.audit_events,a=>deepFreeze({key:a.audit_key,id:a.audit_key,employee_code:a.employee_code,at:a.timestamp.slice(0,16),by:actorLabel(a.actor_ref),action:'Cập nhật hồ sơ',
   changes:a.changes.map(c=>({field:c.field,label:FIELD_LABEL[c.field]||c.field,old:c.old,new:c.new})),source:'Seed'}));
  report.imported.operation_events=add(S.operations,'operation_key',SEED?.operation_events,o=>({key:o.operation_key,id:o.operation_key,employee_code:o.employee_code,type:o.type,status:o.status,effective_date:o.effective_date,by:actorLabel(o.actor_ref),summary:o.change_summary,before:null,after:null,source:'Seed'}));
  report.imported.offboarding=add(S.offboarding,'offboarding_key',SEED?.offboarding,o=>({key:o.offboarding_key,id:o.offboarding_key,employee_code:o.employee_code,declared_date:o.declared_date,resign_date:o.resign_date,account_lock_date:o.account_lock_date,
   type:o.type,reason:o.reason,handover_status:o.handover_status,handover_to:null,successor:o.successor_ref,cancelled:false,seed_status:o.record_status,seed_account:o.account_status,created_at:o.declared_date+'T09:00',created_by:actorLabel('demo_admin'),
   history:[{at:o.declared_date+'T09:00',by:actorLabel('demo_admin'),action:'Khai báo nghỉ việc',detail:'Seed'}],source:'Seed'}));
  // Soft-deleted scenarios: new MSNV from the generator (never an active identity); tombstones reserve their code.
  report.imported.deleted_record_scenarios=add(S.deleted,'seed_key',SEED?.deleted_record_scenarios,d=>{const code=nextCode();const p={...baseProfile({id:code,name:d.label,title:'',dept:'',division:''},0),employee_id:'EMP-'+code,full_name:d.label,birth_date:null,internal_phone:null,
    company_email:code.toLowerCase()+'@sevago-demo.invalid',source:'Seed (xóa mềm)',identity_source:'Không có tài khoản'};
   return {key:d.seed_key,id:d.seed_key,employee_code:code,profile:p,deleted_at:d.deleted_at,deleted_by:actorLabel(d.actor_ref),restore_case:d.restore_case,role_label:'Không có tài khoản',note:d.notes,source:'Seed'};});
  report.validated=SEED?.validated_counts||null;
  report.counts=counts();report.integrity=integrity();
  S.report=report;S.hydrated=true;return clone(report);
 }
 function nextCode(){const used=new Set([...S.profiles.keys(),...S.deleted.map(d=>d.employee_code),...identities().map(u=>u.id)]);let max=0;for(const c of used){const m=/^NV(\d+)$/.exec(c);if(m)max=Math.max(max,Number(m[1]));}return 'NV'+pad(max+1,3);}

 /* ---------- Labels ---------- */
 const FIELD_LABEL={employee_code:'MSNV',full_name:'Họ và tên',gender:'Giới tính',birth_date:'Ngày sinh',internal_phone:'SĐT nội bộ 1',title_id:'Chức danh',legal_entity:'Pháp nhân',division:'Khối',department:'Phòng ban',section:'Bộ phận',team:'Nhóm / Tổ',
  direct_manager:'Quản lý trực tiếp',join_date:'Ngày vào làm',employment_type:'Tình trạng',employment_status:'Trạng thái làm việc',official_date:'Ngày chính thức',company_email:'Email công ty',personal_email:'Email cá nhân',personal_phone:'SĐT cá nhân',
  addr_province:'Tỉnh / Thành phố',addr_district:'Quận / Huyện',addr_ward:'Phường / Xã',address_detail:'Địa chỉ chi tiết',identity_no:'Số CCCD',identity_date:'Ngày cấp',identity_place:'Nơi cấp',tax_code:'Mã số thuế',bhxh_no:'Số sổ BHXH',bank_name:'Ngân hàng',bank_account:'Số tài khoản',
  emergency_name:'Người liên hệ khẩn cấp',emergency_phone:'SĐT khẩn cấp',emergency_relation:'Quan hệ',p3_stage:'3P · Công đoạn',p3_position:'3P · Vị trí',p3_level:'3P · Bậc',health_class:'Phân loại sức khỏe',health_checkup:'Ngày khám gần nhất',health_note:'Ghi chú sức khỏe',
  note_demo:'Ghi chú Demo',emergency_contact_note:'Ghi chú liên hệ khẩn cấp',concurrent_jobs:'Công việc kiêm nhiệm',education:'Học vấn / đào tạo',work_history:'Quá trình công tác',attachments:'Hồ sơ đính kèm',dependents:'Người thân'};
 const SECRET=new Set(['identity_no','bank_account','tax_code','bhxh_no']);
 const GROUPS={personal:['birth_date','gender','internal_phone'],pii:['personal_email','personal_phone','addr_province','addr_district','addr_ward','address_detail','identity_no','identity_date','identity_place','tax_code','bhxh_no','bank_name','bank_account','emergency_name','emergency_phone','emergency_relation','emergency_contact_note','education','work_history','attachments','dependents'],health:['health_class','health_checkup','health_note']};

 /* ---------- Scope & projection: the service gate, not only the UI ---------- */
 const role=()=>ROLES[demo.role];
 const actor=()=>{const a=role().actor;if(typeof a==='object')return clone(a);const p=S.profiles.get(a);return {employeeId:a,fullName:p?.full_name||a};};
 function managerChain(code,limit=6){const out=[],seen=new Set([code]);let cur=code;
  for(let i=0;i<limit;i++){const p=S.profiles.get(cur);let m=p?.direct_manager,via='';
   if(!m&&ATT()&&attEmployee(cur)){m=(ATT().EMPLOYEES||[]).map(e=>e.code).find(x=>x!==cur&&(ATT().managed(x)||[]).includes(cur)&&!(attEmployee(cur)?.direct_manager))||null;via=m?'Gán thủ công · Chấm công':'';}
   if(!m||seen.has(m))break;seen.add(m);out.push({code:m,name:S.profiles.get(m)?.full_name||identity(m)?.name||m,via});cur=m;}
  return out;}
 const subordinates=code=>[...S.profiles.values()].filter(p=>managerChain(p.employee_code).some(m=>m.code===code)).map(p=>p.employee_code);
 function inScope(code,r=demo.role){const cfg=ROLES[r],p=S.profiles.get(code);if(!cfg||!p)return false;
  if(cfg.scope==='ALL'||cfg.scope==='DIRECTORY')return true;if(cfg.scope==='LEGAL')return p.legal_entity===cfg.legal||contractsOf(code).some(c=>c.legal_entity===cfg.legal);
  if(cfg.scope==='SELF')return code===cfg.as;if(cfg.scope==='ORG')return code===cfg.as||subordinates(cfg.as).includes(code);return false;}
 // Field permission per record: own record sees personal + pii; directory viewers see basic fields only.
 function fieldAccess(code,r=demo.role){const cfg=ROLES[r],own=cfg.as===code,c=p=>can(p,r);
  if(cfg.scope==='DIRECTORY'&&!own)return {personal:false,pii:false,health:false,salary:false,contracts:false};
  if(cfg.scope==='DIRECTORY'&&own)return {personal:true,pii:true,health:false,salary:false,contracts:false};
  return {personal:c('personal'),pii:c('pii')&&(cfg.scope!=='ORG'||own),health:c('health'),salary:c('salary'),contracts:c('contracts')};}
 function project(p){const a=fieldAccess(p.employee_code),out=clone(p);for(const [g,keys] of Object.entries(GROUPS))if(!a[g])for(const k of keys)delete out[k];out._access=a;return out;}
 function guardView(code){if(!can('view'))throw deny();if(!S.profiles.has(code))throw err('Không tìm thấy hồ sơ nhân sự '+code+'.',{status:404});if(!inScope(code))throw deny('Hồ sơ '+code+' nằm ngoài phạm vi dữ liệu của vai trò hiện tại.');}
 function guardWrite(perm,code){if(!can(perm))throw deny();if(code&&!inScope(code))throw deny('Ngoài phạm vi dữ liệu: '+code+'.');}

 /* ---------- Derived profile values ---------- */
 const openOff=code=>S.offboarding.find(o=>o.employee_code===code&&!o.cancelled)||null;
 function employmentStatus(p){const o=openOff(p.employee_code);if(o&&o.resign_date<=today)return 'Nghỉ việc';return p.employment_status;}
 function employmentType(p){return p.employment_type==='Thử việc'&&p.official_date&&p.official_date<=today?'Chính thức':p.employment_type;}
 function accountStatus(code){const u=identity(code);if(!u)return 'Chưa có tài khoản';const o=openOff(code);if(o&&o.account_lock_date<=today)return 'Đã khóa (mô phỏng)';return u.status==='ACTIVE'?'Hoạt động':'Đã khóa';}
 const seniority=p=>{if(!p.join_date||p.join_date>today)return '';const m=Math.max(0,(Number(today.slice(0,4))-Number(p.join_date.slice(0,4)))*12+Number(today.slice(5,7))-Number(p.join_date.slice(5,7))-(today.slice(8)<p.join_date.slice(8)?1:0));return (Math.floor(m/12)?Math.floor(m/12)+' năm ':'')+(m%12)+' tháng';};
 function shiftOf(code){const A=ATT();if(!A||!attEmployee(code))return {label:'Chưa có trong Chấm công',code:null,source:'Missing mapping',known:false};
  const eff=A.effectiveShift(code,today),sh=eff?.code?A.shift(eff.code):null;return {label:sh?sh.code+' · '+sh.name:eff?.off?'Nghỉ theo phân ca':'Chưa gán ca',code:eff?.code||null,source:eff?.source||'',ref:eff?.ref||'',known:true,main:attEmployee(code)?.main_shift||null};}
 function personOf(code){const p=S.profiles.get(code);return p?{employeeId:code,fullName:p.full_name,avatarUrl:''}:{employeeId:code,fullName:identity(code)?.name||''};}
 function row(p){const a=fieldAccess(p.employee_code),chain=managerChain(p.employee_code),sh=shiftOf(p.employee_code);
  return {id:p.employee_code,code:p.employee_code,person:personOf(p.employee_code),name:p.full_name,join_date:p.join_date,employment_type:employmentType(p),shift:sh.label,
   birth_date:a.personal?p.birth_date:null,internal_phone:a.personal?p.internal_phone:null,employment_status:employmentStatus(p),account_status:accountStatus(p.employee_code),
   legal_entity:legalName(p.legal_entity),division:p.division,department:p.department,section:p.section,team:p.team,title:p.title,
   managers:chain.map(m=>m.code+' · '+m.name+(m.via?' ('+m.via+')':'')),role:can('roleFilter')?(PD()?.rolesOfUser?.(p.employee_code)||[]).map(r=>r.code+' · '+r.name):[],
   gender:p.gender,source:p.source};}

 /* ---------- Profiles ---------- */
 function scenarioGate(){if(demo.scenario==='error')throw err('Không thể tải dữ liệu (lỗi API giả lập).',{status:500});if(demo.scenario==='denied')throw deny();}
 function list(){hydrate();scenarioGate();if(!can('view'))throw deny();if(demo.scenario==='empty')return [];
  const out=[...S.profiles.values()].filter(p=>inScope(p.employee_code)).map(row);
  if(demo.stress)out.push(...stressRows());return out;}
 function stressRows(){return S.stressRows??=Array.from({length:5000},(_,i)=>{const code='SYN-HR-'+pad(i+1,4),d=['Phòng Sản xuất','Phòng Kho vận','Phòng Kế hoạch'][i%3];return {id:code,code,person:{employeeId:code,fullName:'Nhân sự Synthetic '+(i+1)},name:'Nhân sự Synthetic '+(i+1),join_date:'2025-0'+(1+i%9)+'-15',employment_type:i%13?'Chính thức':'Thử việc',shift:'Synthetic Mock',birth_date:null,internal_phone:null,employment_status:'Đang làm việc',account_status:'Chưa có tài khoản',legal_entity:legalName('PN-HCM'),division:'Khối Sản xuất',department:d,section:'',team:'',title:'Synthetic Mock (stress)',managers:[],role:[],gender:'',source:'Synthetic Mock (stress)'};});}
 function get(code){hydrate();scenarioGate();guardView(code);const p=S.profiles.get(code),out=project(p);
  return {...out,employment_status_view:employmentStatus(p),employment_type_view:employmentType(p),account_status:accountStatus(code),seniority:seniority(p),managers:managerChain(code),shift:shiftOf(code),legal_name:legalName(p.legal_entity),
   dependents:out._access.pii?S.dependents.filter(d=>d.employee_code===code).map(clone):undefined,has_account:Boolean(identity(code))};}
 function validateProfile(d,mode,code){const e={},others=[...S.profiles.values()].filter(p=>p.employee_code!==code);
  const msnv=String(d.employee_code||'').trim();
  if(mode==='create'){if(!msnv)e.employee_code='Nhập MSNV.';else if(!/^[A-Z]{2,4}\d{3,6}$/.test(msnv))e.employee_code='MSNV gồm 2–4 chữ in hoa và 3–6 chữ số, giữ nguyên số 0 đầu (ví dụ NV207).';
   else if(others.some(p=>fold(p.employee_code)===fold(msnv))||S.deleted.some(x=>fold(x.employee_code)===fold(msnv))||identity(msnv))e.employee_code='MSNV đã tồn tại (kể cả hồ sơ đã xóa đang giữ mã).';}
  if(!String(d.full_name||'').trim())e.full_name='Nhập họ và tên.';
  const mail=String(d.company_email||'').trim().toLowerCase();if(mail&&others.some(p=>String(p.company_email||'').toLowerCase()===mail))e.company_email='Email công ty đã được dùng cho hồ sơ khác.';
  if(d.identity_no&&!/^\d{12}$/.test(d.identity_no))e.identity_no='Số CCCD gồm đúng 12 chữ số.';
  const PHONE=/^(?:0\d{9}|\+\d{8,15})$/;for(const k of ['personal_phone','emergency_phone'])if(d[k]&&!PHONE.test(d[k]))e[k]='Nhập 10 số bắt đầu bằng 0, hoặc số quốc tế có dấu +.';
  if(d.internal_phone&&!/^\d{3,6}$/.test(d.internal_phone))e.internal_phone='Số máy lẻ gồm 3–6 chữ số.';
  if(d.tax_code&&!/^\d{10}(\d{3})?$/.test(d.tax_code))e.tax_code='Mã số thuế gồm 10 hoặc 13 chữ số.';
  if(d.bhxh_no&&!/^\d{10}$/.test(d.bhxh_no))e.bhxh_no='Số sổ BHXH gồm 10 chữ số.';
  if(d.bank_account&&!/^\d{6,19}$/.test(d.bank_account))e.bank_account='Số tài khoản gồm 6–19 chữ số.';
  for(const k of ['company_email','personal_email'])if(d[k]&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d[k]))e[k]='Nhập địa chỉ email hợp lệ.';
  if(d.identity_no&&others.some(p=>p.identity_no&&p.identity_no===d.identity_no))e.identity_no='Số CCCD đã tồn tại ở hồ sơ khác.';
  if(d.birth_date&&d.birth_date>=today)e.birth_date='Ngày sinh phải trước ngày hiện tại.';
  if(d.birth_date&&d.join_date&&d.birth_date>=d.join_date)e.birth_date='Ngày sinh phải trước ngày vào làm.';
  if(d.identity_date&&d.birth_date&&d.identity_date<d.birth_date)e.identity_date='Ngày cấp phải sau ngày sinh.';
  if(d.official_date&&d.join_date&&d.official_date<d.join_date)e.official_date='Ngày chính thức không trước ngày vào làm.';
  if(d.direct_manager&&d.direct_manager===code)e.direct_manager='Không chọn chính nhân sự này làm quản lý.';
  if(d.p3_position&&d.p3_stage&&!(P3[d.p3_stage]||[]).includes(d.p3_position))e.p3_position='Vị trí không thuộc công đoạn đã chọn.';
  if(d.legal_entity&&!LEGAL()[d.legal_entity])e.legal_entity='Pháp nhân không có trong danh mục.';
  if(d.department&&!(PD()?.DEPTS||[]).includes(d.department))e.department='Phòng ban không có trong danh mục.';
  return e;}
 const EDITABLE=Object.keys(FIELD_LABEL).filter(k=>!['employee_code','dependents','employment_status','employment_type','official_date'].includes(k));
 function auditEvent(code,action,changes){const ev=deepFreeze({id:'AUD-'+pad(++S.seq,5),key:null,employee_code:code,at:stamp(),by:actor(),action,changes:changes.map(c=>({...c,old:SECRET.has(c.field)&&c.old?'•••• (đã che)':c.old??'',new:SECRET.has(c.field)&&c.new?'•••• (đã che)':c.new??''})),source:'Demo'});S.audit.push(ev);return ev;}
 const show=v=>Array.isArray(v)?v.map(x=>typeof x==='object'?Object.values(x).filter(Boolean).join(' · '):x).join('; '):v??'';
 function consumeFailure(){const f=demo.failNext;demo.failNext='';if(f==='save')throw err('Không thể lưu: máy chủ giả lập trả về lỗi 500. Bản nháp được giữ nguyên.');}
 async function createProfile(d){await wait();hydrate();guardWrite('create');consumeFailure();const e=validateProfile(d,'create',null);if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const code=d.employee_code.trim(),t=titleCatalog().find(x=>x.id===d.title_id);
  const p={...baseProfile({id:code,name:d.full_name,title:t?.name||'',titleId:t?.id||null,dept:d.department||'',division:''},S.profiles.size+1),birth_date:null,internal_phone:null};
  for(const k of EDITABLE)if(d[k]!==undefined)p[k]=clone(d[k]);
  Object.assign(p,{employee_code:code,employee_id:'EMP-'+code,full_name:d.full_name.trim(),title:t?.name||'',division:(PD()?.DEPARTMENTS||[]).find(x=>x.name===p.department)?.division||'',employment_type:d.employment_type||'Thử việc',employment_status:'Đang làm việc',
   source:'Tạo mới (Demo)',identity_source:'Chưa có tài khoản',legal_source:'Hồ sơ',manager_source:'Hồ sơ',created_at:stamp(),created_by:actor()});
  if(!S.profiles.has(code))S.profiles.set(code,p);
  auditEvent(code,'Tạo hồ sơ',EDITABLE.filter(k=>show(p[k])!==''&&k!=='note_demo').map(k=>({field:k,label:FIELD_LABEL[k],old:'',new:show(p[k])})));
  for(const r of d.dependents||[])S.dependents.push({...clone(r),id:'DEP-'+pad(++S.seq,5),employee_code:code,source:'Demo'});
  changed({type:'create',code});return get(code);}
 async function updateProfile(code,d){await wait();hydrate();guardWrite('edit',code);consumeFailure();const p=S.profiles.get(code);const e=validateProfile({...p,...d},'edit',code);if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const a=fieldAccess(code),blocked=new Set(Object.entries(GROUPS).filter(([g])=>!a[g]).flatMap(([,k])=>k));
  // Identity owned by Hệ thống: the name of an existing account is read-only here.
  if(identity(code))blocked.add('full_name');
  const changes=[];for(const k of EDITABLE){if(blocked.has(k)||d[k]===undefined)continue;if(JSON.stringify(d[k]??null)!==JSON.stringify(p[k]??null)){changes.push({field:k,label:FIELD_LABEL[k],old:show(p[k]),new:show(d[k])});p[k]=clone(d[k]);}}
  if(changes.some(c=>c.field==='title_id')){const t=titleCatalog().find(x=>x.id===p.title_id);p.title=t?.name||p.title;}
  if(changes.some(c=>c.field==='department'))p.division=(PD()?.DEPARTMENTS||[]).find(x=>x.name===p.department)?.division||p.division;
  if(d.dependents&&a.pii){const before=S.dependents.filter(x=>x.employee_code===code),next=d.dependents;if(JSON.stringify(before.map(x=>[x.id,x.name,x.relationship,x.birth_date,x.tax_dependent]))!==JSON.stringify(next.map(x=>[x.id,x.name,x.relationship,x.birth_date,x.tax_dependent]))){
   S.dependents=S.dependents.filter(x=>x.employee_code!==code).concat(next.map(x=>({...clone(x),id:x.id||'DEP-'+pad(++S.seq,5),employee_code:code,source:x.source||'Demo'})));changes.push({field:'dependents',label:FIELD_LABEL.dependents,old:before.length+' người',new:next.length+' người'});}}
  if(changes.length)auditEvent(code,'Cập nhật hồ sơ',changes);changed({type:'update',code});return get(code);}
 // Soft delete — demo rule (Cần BA): only a profile created in HR without an account; never used for offboarding.
 function deleteBlock(code){const p=S.profiles.get(code);if(!p)return 'Hồ sơ không còn tồn tại.';if(identity(code))return 'Nhân sự đã có tài khoản trong Hệ thống. Xóa mềm chỉ áp dụng cho hồ sơ tạo mới bị nhập sai; nghỉ việc dùng Quản trị nghỉ việc (rule Demo, Cần BA xác nhận).';
  if(contractsOf(code).some(c=>['ACTIVE','SCHEDULED','PENDING_SIGNATURE'].includes(c.status)))return 'Hồ sơ đang có hợp đồng; không xóa được (rule Demo).';return '';}
 async function deleteProfile(code,reason){await wait();guardWrite('delete',code);const block=deleteBlock(code);if(block)throw err(block);const p=S.profiles.get(code);S.profiles.delete(code);
  S.deleted.unshift({key:null,id:'DEL-'+pad(++S.seq,5),employee_code:code,profile:p,deleted_at:today,deleted_by:actor(),restore_case:'eligible',role_label:'Chưa có tài khoản',note:reason||'',source:'Demo'});auditEvent(code,'Xóa mềm hồ sơ',[{field:'employee_code',label:'MSNV',old:code,new:'Đã xóa mềm'}]);changed({type:'delete',code});}
 function deletedRows(){hydrate();scenarioGate();if(!can('deleted'))throw deny('Danh sách nhân viên đã xóa chỉ dành cho Root / Admin Office.');
  return S.deleted.map(d=>({id:d.id,code:d.employee_code,person:{employeeId:d.employee_code,fullName:d.profile.full_name},deleted_by:d.deleted_by,deleted_at:d.deleted_at,role:d.role_label,days:diffDays(today,d.deleted_at),restore:restoreBlock(d)||'Có thể khôi phục',note:d.note||''}));}
 function restoreBlock(d){if(diffDays(today,d.deleted_at)>30)return 'Quá 30 ngày kể từ ngày xóa — chính sách quá hạn chưa chốt (Cần BA).';
  if(S.profiles.has(d.employee_code)||identity(d.employee_code))return 'MSNV '+d.employee_code+' đang được dùng bởi hồ sơ hoạt động.';
  const mail=String(d.profile.company_email||'').toLowerCase();if(mail&&[...S.profiles.values()].some(p=>String(p.company_email||'').toLowerCase()===mail))return 'Email công ty '+mail+' đang được dùng bởi hồ sơ hoạt động.';return '';}
 async function restoreDeleted(id){await wait();if(!can('deleted'))throw deny();const d=S.deleted.find(x=>x.id===id);if(!d)throw err('Bản ghi không còn trong danh sách đã xóa.');const b=restoreBlock(d);if(b)throw err(b);
  S.deleted.splice(S.deleted.indexOf(d),1);S.profiles.set(d.employee_code,d.profile);auditEvent(d.employee_code,'Khôi phục hồ sơ',[{field:'employee_code',label:'MSNV',old:'Đã xóa mềm',new:d.employee_code}]);changed({type:'restore',code:d.employee_code});return d.employee_code;}

 /* ---------- Contracts (US-23 rules implemented as stated in the prompt; others Cần BA) ---------- */
 const endOf=c=>c.actual_end_date||c.end_date||'9999-12-31';
 function displayStatus(c){if(['PENDING_SIGNATURE','TERMINATED','CANCELLED','MISSING_MAPPING'].includes(c.status))return c.status;if(c.start_date>today)return 'SCHEDULED';if(endOf(c)<today)return 'EXPIRED';return 'ACTIVE';}
 const contractsOf=code=>S.contracts.filter(c=>c.employee_code===code);
 const activeOf=code=>contractsOf(code).filter(c=>displayStatus(c)==='ACTIVE');
 const contractVisible=c=>{const cfg=role();if(!can('contracts'))return false;if(!inScope(c.employee_code))return false;if(cfg.scope==='LEGAL')return c.legal_entity===cfg.legal;if(cfg.scope==='DIRECTORY')return false;return true;};
 function contractRow(c){const p=S.profiles.get(c.employee_code),st=displayStatus(c),left=c.end_date&&st==='ACTIVE'?diffDays(endOf(c),today):null;
  return {id:c.id,contract_no:c.contract_no,person:personOf(c.employee_code),employee_code:c.employee_code,type:c.type,legal_entity:legalName(c.legal_entity)||'Missing Mapping',legal_id:c.legal_entity,
   primary:c.is_primary?'HĐ chính':'—',concurrent:c.is_primary||st!=='ACTIVE'?'—':'Kiêm nhiệm',status:CONTRACT_STATUS[st],status_code:st,sign_date:c.sign_date,start_date:c.start_date,end_date:c.end_date,end_label:c.end_date?null:'—',days_left:left,
   bhxh:c.bhxh_flag?'Có':'—',tax_relief:c.tax_relief_flag?'Có':'—',department:p?.department||'',division:p?.division||'',created_by:c.created_by,created_at:c.created_at,note:c.note||'',source:c.source};}
 function contracts(){hydrate();scenarioGate();if(!can('contracts'))throw deny();if(demo.scenario==='empty')return [];return S.contracts.filter(contractVisible).map(contractRow);}
 function contract(id){hydrate();const c=S.contracts.find(x=>x.id===id);if(!c)throw err('Không tìm thấy hợp đồng.',{status:404});if(!contractVisible(c))throw deny('Hợp đồng nằm ngoài phạm vi của vai trò hiện tại.');
  const out={...contractRow(c),raw:clone(c),appendices:S.appendices.filter(a=>a.contract_id===id).map(appendixRow),decisions:can('salary')?S.decisions.filter(d=>d.contract_id===id).map(decisionRow):null};return out;}
 function employeeContracts(code){hydrate();guardView(code);if(!fieldAccess(code).contracts)throw deny('Không có quyền xem hợp đồng.');return contractsOf(code).filter(contractVisible).map(contractRow);}
 // Insights: counts by employee (distinct) or contract, always computed and scoped.
 function insights(windowDays=30){hydrate();const rows=S.contracts.filter(contractVisible),cfg=role();
  const people=[...S.profiles.values()].filter(p=>inScope(p.employee_code)&&employmentStatus(p)!=='Nghỉ việc'&&(cfg.scope!=='LEGAL'||p.legal_entity===cfg.legal));
  const active=rows.filter(c=>displayStatus(c)==='ACTIVE');
  return {total:rows.length,active:active.length,activeEmployees:new Set(active.map(c=>c.employee_code)).size,
   noContract:people.filter(p=>!activeOf(p.employee_code).some(c=>cfg.scope!=='LEGAL'||c.legal_entity===cfg.legal)).length,
   expiring:active.filter(c=>c.end_date&&diffDays(endOf(c),today)>=0&&diffDays(endOf(c),today)<=windowDays).length,
   expired:rows.filter(c=>displayStatus(c)==='EXPIRED'&&!contractsOf(c.employee_code).some(n=>n!==c&&['ACTIVE','SCHEDULED','PENDING_SIGNATURE'].includes(displayStatus(n))&&n.legal_entity===c.legal_entity)).length,
   pending:rows.filter(c=>c.status==='PENDING_SIGNATURE').length,windowDays};}
 function noContractRows(){hydrate();scenarioGate();if(!can('contracts'))throw deny();const cfg=role();
  return [...S.profiles.values()].filter(p=>inScope(p.employee_code)&&employmentStatus(p)!=='Nghỉ việc'&&(cfg.scope!=='LEGAL'||p.legal_entity===cfg.legal)&&!activeOf(p.employee_code).some(c=>cfg.scope!=='LEGAL'||c.legal_entity===cfg.legal))
   .map(p=>({id:p.employee_code,person:personOf(p.employee_code),employment_type:employmentType(p),employment_status:employmentStatus(p),legal_entity:legalName(p.legal_entity),department:p.department,title:p.title,join_date:p.join_date,
    pending:contractsOf(p.employee_code).filter(c=>['PENDING_SIGNATURE','SCHEDULED'].includes(displayStatus(c))).map(c=>c.contract_no+' · '+CONTRACT_STATUS[displayStatus(c)])}));}
 const overlaps=(a,b)=>a.start_date<=endOf(b)&&b.start_date<=endOf(a);
 function contractRules(c,{ignore=[]}={}){const e={},same=contractsOf(c.employee_code).filter(x=>x!==c&&!ignore.includes(x.id)&&['ACTIVE','SCHEDULED'].includes(displayStatus(x))&&x.legal_entity===c.legal_entity);
  const clash=same.find(x=>overlaps(x,c));if(clash)e.start_date='Trùng kỳ hiệu lực với '+clash.contract_no+' cùng pháp nhân (tính theo ngày kết thúc thực tế).';
  const live=contractsOf(c.employee_code).filter(x=>x!==c&&!ignore.includes(x.id)&&['ACTIVE','SCHEDULED'].includes(displayStatus(x))&&overlaps(x,c));
  if(c.is_primary&&live.some(x=>x.is_primary))e.is_primary='Đã có HĐ chính trong kỳ ('+live.find(x=>x.is_primary).contract_no+'). Dùng thao tác “Đặt làm HĐ chính” để đổi.';
  if(c.bhxh_flag&&live.some(x=>x.bhxh_flag))e.bhxh_flag='Chỉ một hợp đồng được đóng BHXH trong cùng kỳ.';
  if(c.tax_relief_flag&&live.some(x=>x.tax_relief_flag))e.tax_relief_flag='Chỉ một hợp đồng được giảm trừ gia cảnh trong cùng kỳ.';return e;}
 function validateContract(d){const e={};if(!d.employee_code)e.employee_code='Chọn nhân sự.';else if(!S.profiles.has(d.employee_code))e.employee_code='Nhân sự không tồn tại.';
  if(!d.legal_entity)e.legal_entity='Chọn pháp nhân ký.';if(!d.type)e.type='Chọn loại hợp đồng.';if(!d.start_date)e.start_date='Chọn ngày hiệu lực.';
  const indefinite=d.type==='HĐLĐ không xác định thời hạn';if(!indefinite&&!d.end_date)e.end_date='Chọn ngày hết hạn.';if(d.end_date&&d.start_date&&d.end_date<d.start_date)e.end_date='Ngày hết hạn phải sau ngày hiệu lực.';
  if(d.sign_date&&d.start_date&&d.sign_date>d.start_date)e.sign_date='Ngày ký không sau ngày hiệu lực (rule Demo, Cần BA).';
  if(d.base_salary==null||d.base_salary==='')e.base_salary='Nhập lương cơ bản.';else if(Number(d.base_salary)<0)e.base_salary='Lương không được âm.';if(Number(d.allowance)<0)e.allowance='Phụ cấp không được âm.';
  const cfg=role();if(cfg.scope==='LEGAL'&&d.legal_entity&&d.legal_entity!==cfg.legal)e.legal_entity='Ngoài pháp nhân được cấp.';return e;}
 function nextContractNo(code){let n=contractsOf(code).length+1,no;do no='HD-'+code+'-'+today.slice(0,4)+'-'+pad(n++);while(S.contracts.some(c=>c.contract_no===no));return no;}
 // UC-HĐ-03: contract + salary decision are created atomically (status Chờ ký); any failure rolls both back.
 async function createContract(d){await wait();hydrate();guardWrite('contractWrite',d.employee_code);if(!can('salaryWrite'))throw deny('Tạo hợp đồng cần quyền quyết định lương (rule Demo).');
  const e=validateContract(d);const draft={employee_code:d.employee_code,legal_entity:d.legal_entity,type:d.type,start_date:d.start_date,end_date:d.type==='HĐLĐ không xác định thời hạn'?null:d.end_date,actual_end_date:null,status:'PENDING_SIGNATURE',is_primary:Boolean(d.is_primary),bhxh_flag:Boolean(d.bhxh_flag),tax_relief_flag:Boolean(d.tax_relief_flag)};
  if(!Object.keys(e).length)Object.assign(e,contractRules(draft));if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const snapshot=[S.contracts.length,S.decisions.length],no=nextContractNo(d.employee_code);
  try{const c={...draft,key:null,id:no,contract_no:no,sign_date:d.sign_date||null,created_by:actor(),created_at:stamp(),note:d.note||'',source:'Demo'};S.contracts.push(c);
   if(demo.failNext==='atomic'){demo.failNext='';throw err('Lỗi giả lập khi tạo quyết định lương — hợp đồng đã được hoàn tác (rollback).');}
   consumeFailure();
   S.decisions.push({key:null,id:'QD-'+no,employee_code:d.employee_code,contract_id:no,appendix_id:null,legal_entity:d.legal_entity,effective_from:d.start_date,effective_to:draft.end_date,status:'PENDING_SIGNATURE',base_salary:Number(d.base_salary),allowance:Number(d.allowance||0),amount_is_mock:true,source:'Demo'});
   auditEvent(d.employee_code,'Tạo hợp đồng',[{field:'contract',label:'Hợp đồng',old:'',new:no+' · '+d.type+' · '+legalName(d.legal_entity)+' · Chờ ký'}]);changed({type:'contract-create',id:no});return contract(no);}
  catch(x){S.contracts.length=snapshot[0];S.decisions.length=snapshot[1];throw x;}}
 // "Xác nhận đã ký" simulates the external signature: ACTIVE when effective, otherwise SCHEDULED.
 async function signContract(id){await wait();const c=S.contracts.find(x=>x.id===id);if(!c)throw err('Không tìm thấy hợp đồng.');guardWrite('contractWrite',c.employee_code);if(!contractVisible(c))throw deny();
  if(c.status!=='PENDING_SIGNATURE')throw err('Chỉ xác nhận ký hợp đồng Chờ ký.');const e=contractRules(c);if(Object.keys(e).length)throw err(Object.values(e)[0],{fields:e});
  c.status=c.start_date>today?'SCHEDULED':'ACTIVE';c.sign_date??=today;for(const d of S.decisions.filter(x=>x.contract_id===id&&x.status==='PENDING_SIGNATURE'))applyDecision(d);
  auditEvent(c.employee_code,'Xác nhận ký hợp đồng (Demo)',[{field:'contract',label:'Hợp đồng',old:c.contract_no+' · Chờ ký',new:c.contract_no+' · '+CONTRACT_STATUS[displayStatus(c)]}]);changed({type:'contract-sign',id});return contract(id);}
 async function cancelContract(id,reason){await wait();const c=S.contracts.find(x=>x.id===id);guardWrite('contractWrite',c?.employee_code);if(!c||c.status!=='PENDING_SIGNATURE')throw err('Chỉ hủy hợp đồng Chờ ký.');
  c.status='CANCELLED';c.note=[c.note,'Hủy: '+reason].filter(Boolean).join(' · ');for(const d of S.decisions.filter(x=>x.contract_id===id&&x.status==='PENDING_SIGNATURE'))d.status='CANCELLED';
  auditEvent(c.employee_code,'Hủy hợp đồng',[{field:'contract',label:'Hợp đồng',old:c.contract_no+' · Chờ ký',new:'Đã hủy · '+reason}]);changed({type:'contract-cancel',id});}
 // Primary change needs scope on both legal entities; confirm + audit.
 async function setPrimary(id){await wait();const c=S.contracts.find(x=>x.id===id);if(!c)throw err('Không tìm thấy hợp đồng.');guardWrite('contractWrite',c.employee_code);
  if(displayStatus(c)!=='ACTIVE')throw err('Chỉ hợp đồng Đang hiệu lực được đặt làm HĐ chính.');if(c.is_primary)throw err('Hợp đồng đã là HĐ chính.');
  const old=activeOf(c.employee_code).find(x=>x.is_primary);if(old&&!contractVisible(old))throw deny('Đổi HĐ chính cần quyền trên cả hai pháp nhân.');if(!contractVisible(c))throw deny();
  if(old)old.is_primary=false;c.is_primary=true;auditEvent(c.employee_code,'Đổi HĐ chính',[{field:'primary',label:'HĐ chính',old:old?old.contract_no:'—',new:c.contract_no}]);changed({type:'contract-primary',id});}
 function terminatePlan(id){const c=S.contracts.find(x=>x.id===id);if(!c)return null;const others=activeOf(c.employee_code).filter(x=>x!==c);
  return {last:!others.length,needSuccessor:c.is_primary&&others.length>0,successors:others.map(x=>({value:x.id,label:x.contract_no+' · '+legalName(x.legal_entity)+' · '+x.type}))};}
 async function terminateContract(id,{date,reason,successor}){await wait();const c=S.contracts.find(x=>x.id===id);if(!c)throw err('Không tìm thấy hợp đồng.');guardWrite('contractWrite',c.employee_code);if(!contractVisible(c))throw deny();
  if(displayStatus(c)!=='ACTIVE')throw err('Chỉ chấm dứt hợp đồng Đang hiệu lực.');const plan=terminatePlan(id),e={};
  if(plan.last)throw err('Đây là hợp đồng đang hiệu lực cuối cùng: chấm dứt thực hiện qua Quản trị nghỉ việc (không tự khóa tài khoản).',{code:'LAST_CONTRACT'});
  if(!date)e.date='Chọn ngày chấm dứt.';else if(date<c.start_date||(c.end_date&&date>c.end_date))e.date='Ngày chấm dứt phải nằm trong kỳ hợp đồng.';if(!String(reason||'').trim())e.reason='Nhập lý do.';
  if(plan.needSuccessor&&!successor)e.successor='Chọn HĐ chính kế nhiệm.';if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  c.actual_end_date=date;c.status='TERMINATED';const next=successor?S.contracts.find(x=>x.id===successor):null;if(c.is_primary&&next){c.is_primary=false;next.is_primary=true;}
  for(const d of S.decisions.filter(x=>x.contract_id===id&&x.status==='ACTIVE'))d.effective_to=date;
  auditEvent(c.employee_code,'Chấm dứt hợp đồng',[{field:'contract',label:'Hợp đồng',old:c.contract_no+' · Đang hiệu lực',new:'Đã chấm dứt '+date+' · '+reason},...(next?[{field:'primary',label:'HĐ chính',old:c.contract_no,new:next.contract_no}]:[])]);changed({type:'contract-terminate',id});}

 /* ---------- Appendices (UC-HĐ-04) ---------- */
 const appendixRow=a=>({id:a.id,appendix_no:a.id,contract_no:a.contract_id,person:personOf(a.employee_code),employee_code:a.employee_code,legal_entity:legalName(a.legal_entity),type:a.type,effective_date:a.effective_date,status:CONTRACT_STATUS[a.status]||a.status,status_code:a.status,
  changes:a.changes.map(x=>(FIELD_LABEL[x.field]||APPX_LABEL[x.field]||x.field)+': '+(x.old||'—')+' → '+x.new),decision:a.decision_id||'—',source:a.source});
 const APPX_LABEL={base_salary:'Lương cơ bản',allowance:'Phụ cấp',title:'Chức danh',note_demo:'Ghi chú phúc lợi',workplace:'Địa điểm làm việc'};
 function appendices(){hydrate();scenarioGate();if(!can('contracts'))throw deny();return S.appendices.filter(a=>{const c=S.contracts.find(x=>x.id===a.contract_id);return c&&contractVisible(c);}).map(appendixRow);}
 async function createAppendix(contractId,d){await wait();const c=S.contracts.find(x=>x.id===contractId);if(!c)throw err('Không tìm thấy hợp đồng gốc.');guardWrite('contractWrite',c.employee_code);if(!contractVisible(c))throw deny();
  if(displayStatus(c)!=='ACTIVE')throw err('Chỉ tạo phụ lục từ hợp đồng gốc Đang hiệu lực.');const e={},changes=[];
  if(!d.type)e.type='Chọn loại phụ lục.';if(!d.effective_date)e.effective_date='Chọn ngày hiệu lực.';else if(d.effective_date<c.start_date||d.effective_date>endOf(c))e.effective_date='Ngày hiệu lực phải nằm trong kỳ hợp đồng gốc.';
  const current=S.decisions.filter(x=>x.contract_id===contractId&&x.status==='ACTIVE').sort((a,b)=>b.effective_from.localeCompare(a.effective_from))[0];
  for(const f of d.fields||[]){const nv=d['new_'+f];if(nv==null||nv===''){e['new_'+f]='Nhập giá trị mới.';continue;}if(['base_salary','allowance'].includes(f)&&Number(nv)<0){e['new_'+f]='Không được âm.';continue;}
   const old=f==='base_salary'?current?.base_salary:f==='allowance'?current?.allowance:f==='title'?S.profiles.get(c.employee_code)?.title:'';if(String(old??'')===String(nv)){e['new_'+f]='Giá trị mới trùng giá trị hiện tại.';continue;}changes.push({field:f,old:old==null?'':String(old),new:String(nv)});}
  if(!(d.fields||[]).length)e.fields='Chọn ít nhất một nội dung thay đổi.';if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  if(changes.some(x=>['base_salary','allowance'].includes(x.field))&&!can('salaryWrite'))throw deny('Điều chỉnh lương cần quyền quyết định lương.');
  const n=S.appendices.filter(a=>a.contract_id===contractId).length+1,id='PL'+pad(n)+'/'+c.contract_no;
  const a={key:null,id,contract_id:contractId,employee_code:c.employee_code,legal_entity:c.legal_entity,type:d.type,effective_date:d.effective_date,status:'PENDING_SIGNATURE',changes,decision_id:null,created_by:actor(),source:'Demo'};
  if(changes.some(x=>['base_salary','allowance'].includes(x.field))){const dec={key:null,id:'QD-'+id,employee_code:c.employee_code,contract_id:contractId,appendix_id:id,legal_entity:c.legal_entity,effective_from:d.effective_date,effective_to:c.end_date,status:'PENDING_SIGNATURE',
   base_salary:Number(changes.find(x=>x.field==='base_salary')?.new??current?.base_salary??0),allowance:Number(changes.find(x=>x.field==='allowance')?.new??current?.allowance??0),amount_is_mock:true,source:'Demo'};S.decisions.push(dec);a.decision_id=dec.id;}
  S.appendices.push(a);auditEvent(c.employee_code,'Tạo phụ lục',[{field:'appendix',label:'Phụ lục',old:'',new:id+' · '+d.type+' · Chờ ký'}]);changed({type:'appendix-create',id});return appendixRow(a);}
 async function signAppendix(id){await wait();const a=S.appendices.find(x=>x.id===id);if(!a)throw err('Không tìm thấy phụ lục.');guardWrite('contractWrite',a.employee_code);if(a.status!=='PENDING_SIGNATURE')throw err('Chỉ xác nhận ký phụ lục Chờ ký.');
  a.status='ACTIVE';const d=S.decisions.find(x=>x.id===a.decision_id);if(d)applyDecision(d);auditEvent(a.employee_code,'Xác nhận ký phụ lục (Demo)',[{field:'appendix',label:'Phụ lục',old:id+' · Chờ ký',new:id+' · Đang hiệu lực'}]);changed({type:'appendix-sign',id});}

 /* ---------- Salary decisions (SA-01/02) ---------- */
 function decisionStatus(d){if(['PENDING_SIGNATURE','CANCELLED'].includes(d.status))return d.status;if(d.effective_from>today)return 'SCHEDULED';if(d.effective_to&&d.effective_to<today)return 'EXPIRED';return 'ACTIVE';}
 const decisionRow=d=>({id:d.id,decision_no:d.id,person:personOf(d.employee_code),employee_code:d.employee_code,legal_entity:legalName(d.legal_entity)||'Missing Mapping',basis:d.appendix_id?'Phụ lục '+d.appendix_id:'Hợp đồng '+d.contract_id,
  base_salary:can('salary')?d.base_salary:null,allowance:can('salary')?d.allowance:null,effective_from:d.effective_from,effective_to:d.effective_to,status:CONTRACT_STATUS[decisionStatus(d)],status_code:decisionStatus(d),current:decisionStatus(d)==='ACTIVE'?'Hiện tại':'—',mock:'Số liệu Mock',source:d.source});
 const decisionVisible=d=>{const cfg=role();if(!can('salary')||!inScope(d.employee_code))return false;return cfg.scope!=='LEGAL'||d.legal_entity===cfg.legal;};
 function decisions(code){hydrate();scenarioGate();if(!can('salary'))throw deny('Không có quyền xem quyết định lương.');if(code)guardView(code);return S.decisions.filter(d=>decisionVisible(d)&&(!code||d.employee_code===code)).sort((a,b)=>b.effective_from.localeCompare(a.effective_from)).map(decisionRow);}
 // Activation: the previous decision of the same employee + legal entity ends the day before the new one (prompt rule).
 function applyDecision(d){d.status='ACTIVE';for(const o of S.decisions)if(o!==d&&o.employee_code===d.employee_code&&o.legal_entity===d.legal_entity&&o.status==='ACTIVE'&&o.effective_from<d.effective_from&&(!o.effective_to||o.effective_to>=d.effective_from))o.effective_to=addDays(d.effective_from,-1);}
 async function cloneDecision(id,v){await wait();const src=S.decisions.find(x=>x.id===id);if(!src)throw err('Không tìm thấy quyết định lương.');guardWrite('salaryWrite',src.employee_code);if(!decisionVisible(src))throw deny();const e={};
  if(!v.effective_from)e.effective_from='Chọn ngày hiệu lực.';else if(v.effective_from<=src.effective_from)e.effective_from='Ngày hiệu lực phải sau quyết định gốc ('+src.effective_from+').';
  if(v.base_salary==null||v.base_salary==='')e.base_salary='Nhập lương cơ bản.';else if(Number(v.base_salary)<0)e.base_salary='Lương không được âm.';
  const c=S.contracts.find(x=>x.id===src.contract_id);if(c&&v.effective_from&&(v.effective_from>endOf(c)||displayStatus(c)==='TERMINATED'))e.effective_from='Ngoài kỳ của hợp đồng căn cứ '+c.contract_no+'.';
  if(v.effective_from&&S.decisions.some(o=>o.employee_code===src.employee_code&&o.legal_entity===src.legal_entity&&o.status!=='CANCELLED'&&o.effective_from>=v.effective_from))e.effective_from='Đã có quyết định cùng pháp nhân hiệu lực từ ngày này trở về sau (chống chồng kỳ).';
  if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const n={...clone(src),key:null,id:'QD-'+src.employee_code+'-'+v.effective_from.replace(/-/g,''),effective_from:v.effective_from,effective_to:c?.end_date||null,status:'PENDING_SIGNATURE',base_salary:Number(v.base_salary),allowance:Number(v.allowance??src.allowance??0),source:'Demo'};
  S.decisions.push(n);auditEvent(src.employee_code,'Tạo quyết định lương',[{field:'decision',label:'Quyết định lương',old:'',new:n.id+' · Chờ ký'}]);changed({type:'decision-create',id:n.id});return decisionRow(n);}
 async function signDecision(id){await wait();const d=S.decisions.find(x=>x.id===id);if(!d)throw err('Không tìm thấy quyết định lương.');guardWrite('salaryWrite',d.employee_code);if(d.status!=='PENDING_SIGNATURE')throw err('Chỉ áp dụng quyết định Chờ ký.');
  applyDecision(d);auditEvent(d.employee_code,'Áp dụng quyết định lương (Demo)',[{field:'decision',label:'Quyết định lương',old:id+' · Chờ ký',new:id+' · '+CONTRACT_STATUS[decisionStatus(d)]}]);changed({type:'decision-sign',id});}
 async function cancelDecision(id){await wait();const d=S.decisions.find(x=>x.id===id);guardWrite('salaryWrite',d?.employee_code);if(!d||d.status!=='PENDING_SIGNATURE')throw err('Chỉ hủy quyết định Chờ ký.');d.status='CANCELLED';changed({type:'decision-cancel',id});}

 /* ---------- Probation → official (demo flow; leave quota Cần BA) ---------- */
 function conversionPlan(code){const p=S.profiles.get(code);if(!p)return null;const cur=activeOf(code).find(c=>c.is_primary),next=contractsOf(code).filter(c=>['SCHEDULED','PENDING_SIGNATURE'].includes(displayStatus(c))&&c.type!=='Thử việc');
  return {eligible:employmentType(p)==='Thử việc'&&!p.official_date,current:cur?contractRow(cur):null,candidates:next.map(c=>({value:c.id,label:c.contract_no+' · '+c.type+' · từ '+c.start_date+' · '+CONTRACT_STATUS[displayStatus(c)]})),defaultDate:next[0]?.start_date||cur?.end_date&&addDays(cur.end_date,1)||today};}
 async function convertOfficial(code,{contract_id,effective_date,note}){await wait();guardWrite('convert',code);const p=S.profiles.get(code),plan=conversionPlan(code),e={};
  if(!plan?.eligible)throw err('Chỉ nhân sự đang Thử việc mới chuyển chính thức.');if(!contract_id)e.contract_id='Chọn hợp đồng chính sau chuyển.';if(!effective_date)e.effective_date='Chọn ngày hiệu lực.';
  const c=S.contracts.find(x=>x.id===contract_id);if(c&&effective_date&&effective_date<c.start_date)e.effective_date='Không trước ngày hiệu lực của '+c.contract_no+'.';if(effective_date&&p.join_date&&effective_date<p.join_date)e.effective_date='Không trước ngày vào làm.';
  if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const cur=activeOf(code).find(x=>x.is_primary);p.official_date=effective_date;
  // The probation contract stays primary until it ends; the next contract becomes primary from its effective date.
  if(cur&&cur!==c&&cur.type==='Thử việc'&&(!cur.end_date||cur.end_date>=effective_date))cur.actual_end_date=addDays(effective_date,-1);
  c.is_primary=true;
  auditEvent(code,'Chuyển chính thức',[{field:'employment_type',label:'Tình trạng',old:'Thử việc',new:'Chính thức từ '+effective_date},{field:'primary',label:'HĐ chính',old:cur?.contract_no||'—',new:c.contract_no+(c.status==='PENDING_SIGNATURE'?' (Chờ ký)':'')},...(note?[{field:'note_demo',label:'Ghi chú',old:'',new:note}]:[])]);
  changed({type:'convert',code});return get(code);}

 /* ---------- Offboarding (EPIC 3) ---------- */
 function offStatus(o){if(o.cancelled)return 'Đã hủy';if(today<o.resign_date)return 'Sắp nghỉ';if(today<o.account_lock_date)return 'Đã nghỉ - chờ khóa';return 'Hoàn tất';}
 const offVisible=o=>can('offboarding')&&inScope(o.employee_code)&&(role().scope!=='LEGAL'||S.profiles.get(o.employee_code)?.legal_entity===role().legal);
 function offRow(o){const p=S.profiles.get(o.employee_code)||S.deleted.find(d=>d.employee_code===o.employee_code)?.profile,st=offStatus(o);
  return {id:o.id,person:personOf(o.employee_code),employee_code:o.employee_code,legal_entity:legalName(p?.legal_entity),department:p?.department||'',title:p?.title||'',declared_date:o.declared_date,resign_date:o.resign_date,type:o.type,reason:o.reason,
   account_lock_date:o.account_lock_date,status:st,account_status:o.cancelled?accountStatus(o.employee_code):today>=o.account_lock_date?'Đã khóa (mô phỏng)':'Hoạt động',handover_status:o.handover_status,handover_to:o.handover_to?personOf(o.handover_to):null,successor:o.successor?personOf(o.successor):null,
   created_by:o.created_by,created_at:o.created_at,editable:offEditBlock(o)||'',source:o.source};}
 function offboardingRows(){hydrate();scenarioGate();if(!can('offboarding'))throw deny();if(demo.scenario==='empty')return [];return S.offboarding.filter(offVisible).map(offRow);}
 function offboarding(id){hydrate();const o=S.offboarding.find(x=>x.id===id);if(!o)throw err('Không tìm thấy hồ sơ nghỉ việc.',{status:404});if(!offVisible(o))throw deny();return {...offRow(o),raw:clone(o),history:clone(o.history).reverse(),contracts:contractsOf(o.employee_code).filter(c=>displayStatus(c)==='ACTIVE').map(contractRow)};}
 // Edit for data-entry mistakes within 7 days of the declaration (prompt rule); otherwise read-only.
 function offEditBlock(o){if(o.cancelled)return 'Hồ sơ đã hủy, chỉ xem.';const age=diffDays(today,o.created_at.slice(0,10));if(age>7)return 'Quá 7 ngày kể từ khi khai báo ('+age+' ngày), chỉ xem (rule theo tài liệu, Cần BA xác nhận).';return '';}
 function offPrecheck(code){const act=activeOf(code),entities=[...new Set(act.map(c=>c.legal_entity))];
  return {contracts:act.map(contractRow),entities:entities.map(legalName),multi:entities.length>1,message:act.length?'Nhân sự còn '+act.length+' hợp đồng đang hiệu lực tại '+entities.length+' pháp nhân ('+entities.map(legalName).join(', ')+'). Nghỉ việc toàn tập đoàn cần chấm dứt tất cả hợp đồng (US-23); hệ thống Demo không tự chấm dứt.':'Không còn hợp đồng đang hiệu lực.'};}
 function validateOff(d,{id}={}){const e={};if(!d.employee_code)e.employee_code='Chọn nhân sự.';else{const p=S.profiles.get(d.employee_code);if(!p)e.employee_code='Nhân sự không tồn tại.';else if(S.offboarding.some(o=>o.employee_code===d.employee_code&&!o.cancelled&&o.id!==id))e.employee_code='Nhân sự đã có hồ sơ nghỉ việc đang mở.';else if(p.employment_status==='Nghỉ việc'&&!id)e.employee_code='Nhân sự đã nghỉ việc.';}
  if(!d.declared_date)e.declared_date='Chọn ngày khai báo.';if(!d.resign_date)e.resign_date='Chọn ngày nghỉ việc.';else if(d.declared_date&&d.resign_date<d.declared_date)e.resign_date='Ngày nghỉ không trước ngày khai báo.';
  if(!d.account_lock_date)e.account_lock_date='Chọn ngày khóa tài khoản.';else if(d.resign_date&&d.account_lock_date<d.resign_date)e.account_lock_date='Ngày khóa không trước ngày nghỉ việc.';
  if(!d.type)e.type='Chọn loại nghỉ việc.';if(!String(d.reason||'').trim())e.reason='Nhập lý do.';if(d.successor&&d.successor===d.employee_code)e.successor='Người kế nhiệm phải khác nhân sự nghỉ.';if(d.handover_to&&d.handover_to===d.employee_code)e.handover_to='Người nhận bàn giao phải khác nhân sự nghỉ.';return e;}
 async function createOffboarding(d){await wait();hydrate();guardWrite('offboardingWrite',d.employee_code);consumeFailure();const e=validateOff(d);if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const pre=offPrecheck(d.employee_code);if(pre.multi&&!d.confirm_multi)throw err(pre.message,{fields:{confirm_multi:'Xác nhận đã rà soát hợp đồng ở các pháp nhân.'}});
  const id='OFF-'+d.employee_code+'-'+pad(++S.seq,4),by=actor(),at=stamp();
  const o={key:null,id,employee_code:d.employee_code,declared_date:d.declared_date,resign_date:d.resign_date,account_lock_date:d.account_lock_date,type:d.type,reason:d.reason.trim(),handover_status:d.handover_status||'Chưa bàn giao',handover_to:d.handover_to||null,successor:d.successor||null,cancelled:false,created_at:at,created_by:by,history:[{at,by,action:'Khai báo nghỉ việc',detail:'Ngày nghỉ '+d.resign_date+' · khóa TK '+d.account_lock_date+' (mô phỏng, không khóa thật)'}],source:'Demo'};
  S.offboarding.unshift(o);auditEvent(d.employee_code,'Khai báo nghỉ việc',[{field:'resign_date',label:'Ngày nghỉ việc',old:'',new:d.resign_date},{field:'account_lock_date',label:'Ngày khóa tài khoản',old:'',new:d.account_lock_date}]);changed({type:'off-create',id});return offboarding(id);}
 async function updateOffboarding(id,d){await wait();const o=S.offboarding.find(x=>x.id===id);if(!o)throw err('Không tìm thấy hồ sơ nghỉ việc.');guardWrite('offboardingWrite',o.employee_code);const b=offEditBlock(o);if(b)throw err(b);consumeFailure();
  const e=validateOff({...o,...d,employee_code:o.employee_code},{id});if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});const parts=[];
  for(const k of ['declared_date','resign_date','account_lock_date','type','reason','handover_status','handover_to','successor'])if(d[k]!==undefined&&(d[k]||null)!==(o[k]||null)){parts.push((OFF_LABEL[k]||k)+': '+(o[k]||'—')+' → '+(d[k]||'—'));o[k]=d[k]||null;}
  if(parts.length){o.history.push({at:stamp(),by:actor(),action:'Cập nhật',detail:parts.join(' · ')});auditEvent(o.employee_code,'Cập nhật hồ sơ nghỉ việc',parts.map(x=>({field:'offboarding',label:'Nghỉ việc',old:'',new:x})));}changed({type:'off-update',id});return offboarding(id);}
 const OFF_LABEL={declared_date:'Ngày khai báo',resign_date:'Ngày nghỉ',account_lock_date:'Ngày khóa TK',type:'Loại',reason:'Lý do',handover_status:'Bàn giao',handover_to:'Người nhận bàn giao',successor:'Người kế nhiệm'};
 async function cancelOffboarding(id,reason){await wait();const o=S.offboarding.find(x=>x.id===id);guardWrite('offboardingWrite',o?.employee_code);if(!o||o.cancelled)throw err('Hồ sơ không ở trạng thái hủy được.');if(today>=o.resign_date)throw err('Đã qua ngày nghỉ việc: không rút đơn được (rule Demo, Cần BA).');
  if(!String(reason||'').trim())throw err('Nhập lý do rút đơn.',{fields:{reason:'Nhập lý do rút đơn.'}});o.cancelled=true;o.history.push({at:stamp(),by:actor(),action:'Hủy (rút đơn)',detail:reason});auditEvent(o.employee_code,'Hủy nghỉ việc (rút đơn)',[{field:'offboarding',label:'Nghỉ việc',old:'Sắp nghỉ',new:'Đã hủy · '+reason}]);changed({type:'off-cancel',id});}
 // "Xóa nhập sai" is a different action from cancellation: the record disappears; the profile audit keeps the trace.
 async function removeOffboarding(id,reason){await wait();const o=S.offboarding.find(x=>x.id===id);guardWrite('offboardingWrite',o?.employee_code);if(!o)throw err('Không tìm thấy hồ sơ nghỉ việc.');const b=offEditBlock(o);if(b)throw err(b);
  if(!String(reason||'').trim())throw err('Nhập lý do xóa.',{fields:{reason:'Nhập lý do xóa.'}});S.offboarding.splice(S.offboarding.indexOf(o),1);auditEvent(o.employee_code,'Xóa hồ sơ nghỉ việc nhập sai',[{field:'offboarding',label:'Nghỉ việc',old:o.id,new:'Đã xóa · '+reason}]);changed({type:'off-delete',id});}
 async function completeHandover(id){await wait();const o=S.offboarding.find(x=>x.id===id);guardWrite('offboardingWrite',o?.employee_code);if(!o||o.cancelled)throw err('Hồ sơ không hợp lệ.');if(o.handover_status==='Hoàn tất')throw err('Bàn giao đã hoàn tất.');
  o.handover_status='Hoàn tất';o.history.push({at:stamp(),by:actor(),action:'Hoàn tất bàn giao',detail:o.handover_to?'Người nhận '+o.handover_to:''});changed({type:'off-handover',id});}

 /* ---------- History / operations / shift (read from owners) ---------- */
 function audit(code){hydrate();guardView(code);const a=fieldAccess(code),hide=new Set(Object.entries(GROUPS).filter(([g])=>!a[g]).flatMap(([,k])=>k));
  return S.audit.filter(x=>x.employee_code===code).slice().reverse().map(x=>({id:x.id,at:x.at,by:x.by,action:x.action,changes:x.changes.filter(c=>!hide.has(c.field)).map(c=>({...c})),hidden:x.changes.filter(c=>hide.has(c.field)).length,source:x.source}));}
 function operations(code){hydrate();guardView(code);const out=S.operations.filter(o=>o.employee_code===code).map(o=>({...clone(o),before:o.before,after:o.after}));
  const A=ATT();if(A&&attEmployee(code)){const main=attEmployee(code).main_shift;for(const t of A.transfers().filter(t=>t.employee_code===code))out.push({id:t.id,key:null,employee_code:code,type:t.transfer_type==='TEMPORARY'?'Điều chuyển ca tạm':'Điều chuyển ca chính',status:{APPROVED:'Đang áp dụng',REPLACED:'Bị thay thế',CANCELLED:'Đã hủy',COMPLETED:'Hoàn tất'}[t.status]||t.status,effective_date:t.effective_start_date,by:S.profiles.has(t.created_by)?personOf(t.created_by):{employeeId:'',fullName:String(t.created_by||'')},
   summary:t.reason_note||'',before:{shift:main||'—'},after:{shift:t.shift_code,from:t.effective_start_date,to:t.effective_end_date||'—'},source:'Chấm công'});}
  return out.sort((a,b)=>String(b.effective_date).localeCompare(String(a.effective_date)));}
 function shiftInfo(code){hydrate();guardView(code);const s=shiftOf(code),A=ATT();if(!s.known)return {...s,transfers:[],shifts:[]};
  return {...s,transfers:A.transfers().filter(t=>t.employee_code===code).map(t=>({...t,status_label:{APPROVED:'Đang áp dụng',REPLACED:'Bị thay thế',CANCELLED:'Đã hủy',COMPLETED:'Hoàn tất'}[t.status]||t.status})),shifts:(A.SHIFTS||[]).map(x=>({value:x.code,label:x.code+' · '+x.name}))};}
 // US-09 shortcut: writes only through the Chấm công engine (priority, overlap and swap rules stay there).
 function transfer(code,d){hydrate();guardWrite('edit',code);const A=ATT();if(!A||!attEmployee(code))throw err('Nhân sự chưa có trong dữ liệu Chấm công (Missing mapping).');
  const reason=String(d.reason_note||'').trim();if(reason.length<10||reason.length>500)throw err('Lý do 10–500 ký tự.',{fields:{reason_note:'Lý do 10–500 ký tự.'}});
  const r=A.saveTransfer({transfer_type:d.transfer_type,employees:[code],shift_code:d.shift_code,effective_start_date:d.effective_start_date,effective_end_date:d.transfer_type==='TEMPORARY'?d.effective_end_date:null,reason_note:reason,source_type:'HRM_PROFILE'},{overwrite:Boolean(d.overwrite)});
  auditEvent(code,'Lập điều chuyển ca',[{field:'shift',label:'Ca',old:attEmployee(code).main_shift||'—',new:d.shift_code+' ('+(d.transfer_type==='TEMPORARY'?'tạm':'chính')+') từ '+d.effective_start_date}]);changed({type:'transfer',code});return r;}

 /* ---------- Export (US-3): all matching records, field groups gated by permission ---------- */
 const EXPORT_GROUPS=[{value:'basic',label:'Thông tin cơ bản',perm:'view',fields:[['employee_code','MSNV'],['full_name','Họ và tên'],['gender','Giới tính'],['join_date','Ngày vào làm'],['employment_type','Tình trạng'],['employment_status','Trạng thái làm việc']]},
  {value:'work',label:'Thông tin làm việc',perm:'view',fields:[['legal','Pháp nhân'],['division','Khối'],['department','Phòng ban'],['section','Bộ phận'],['team','Nhóm / Tổ'],['title','Chức danh'],['manager','Quản lý trực tiếp']]},
  {value:'personal',label:'Ngày sinh, SĐT nội bộ',perm:'personal',fields:[['birth_date','Ngày sinh'],['internal_phone','SĐT nội bộ 1']]},
  {value:'pii',label:'Định danh, liên hệ, ngân hàng (PII)',perm:'pii',fields:[['identity_no','Số CCCD'],['tax_code','Mã số thuế'],['bhxh_no','Số sổ BHXH'],['bank_name','Ngân hàng'],['bank_account','Số tài khoản'],['personal_phone','SĐT cá nhân'],['personal_email','Email cá nhân']]},
  {value:'contract',label:'Hợp đồng chính hiện tại',perm:'contracts',fields:[['contract_no','Số HĐ chính'],['contract_type','Loại HĐ'],['contract_end','Ngày hết hạn']]}];
 function exportData({from,to,departments=[],status='',groups=[],dependents=false}){hydrate();if(!can('export'))throw deny('Không có quyền xuất Excel.');const e={};
  if(!from)e.from='Chọn kỳ từ (MM/YYYY).';if(!to)e.to='Chọn kỳ đến (MM/YYYY).';if(from&&to&&from>to)e.to='Kỳ đến phải sau hoặc bằng kỳ từ.';if(Object.keys(e).length)throw err('Kiểm tra các trường chưa hợp lệ.',{fields:e});
  const start=from+'-01',end=addDays((to.slice(5)==='12'?(Number(to.slice(0,4))+1)+'-01':to.slice(0,5)+pad(Number(to.slice(5))+1))+'-01',-1);
  // Semantics (Cần BA): employees whose employment overlaps the chosen period.
  const people=[...S.profiles.values()].filter(p=>inScope(p.employee_code)&&p.join_date&&p.join_date<=end&&!(openOff(p.employee_code)&&openOff(p.employee_code).resign_date<start)&&(!departments.length||departments.includes(p.department))&&(!status||employmentStatus(p)===status));
  const chosen=EXPORT_GROUPS.filter(g=>(g.value==='basic'||groups.includes(g.value))&&can(g.perm));
  const cols=chosen.flatMap(g=>g.fields).map(([key,label])=>({key,label,type:'text'}));
  const rows=people.map(p=>{const a=fieldAccess(p.employee_code),c=activeOf(p.employee_code).find(x=>x.is_primary)||null,v={employee_code:p.employee_code,full_name:p.full_name,gender:p.gender,join_date:p.join_date,employment_type:employmentType(p),employment_status:employmentStatus(p),legal:legalName(p.legal_entity),division:p.division,department:p.department,section:p.section,team:p.team,title:p.title,
   manager:managerChain(p.employee_code)[0]?.code||'',birth_date:a.personal?p.birth_date:'',internal_phone:a.personal?p.internal_phone:'',contract_no:c&&contractVisible(c)?c.contract_no:'',contract_type:c&&contractVisible(c)?c.type:'',contract_end:c&&contractVisible(c)?(c.end_date||'Vô thời hạn'):''};
   for(const k of ['identity_no','tax_code','bhxh_no','bank_name','bank_account','personal_phone','personal_email'])v[k]=a.pii?p[k]||'':'';return v;});
  const dep=dependents&&can('pii')?S.dependents.filter(d=>people.some(p=>p.employee_code===d.employee_code&&fieldAccess(p.employee_code).pii)).map(d=>({employee_code:d.employee_code,name:d.name,relationship:d.relationship,birth_date:d.birth_date,tax_dependent:d.tax_dependent?'Có':'Không',start_date:d.start_date})):null;
  return {cols,rows,period:{from,to,start,end},dependents:dep,dependentCols:[['employee_code','MSNV'],['name','Họ tên người thân'],['relationship','Quan hệ'],['birth_date','Ngày sinh'],['tax_dependent','Giảm trừ'],['start_date','Từ ngày']].map(([key,label])=>({key,label,type:'text'}))};}

 /* ---------- Integrity (tests + Demo Controls report) ---------- */
 function integrity(){const issues=[],codes=new Map();
  for(const p of S.profiles.values()){const k=fold(p.employee_code);if(codes.has(k))issues.push('Trùng MSNV '+p.employee_code);codes.set(k,1);}
  for(const d of S.deleted)if(S.profiles.has(d.employee_code))issues.push('Tombstone trùng hồ sơ hoạt động '+d.employee_code);
  for(const c of S.contracts)if(!S.profiles.has(c.employee_code))issues.push('HĐ '+c.contract_no+' tham chiếu nhân sự không tồn tại');
  for(const d of S.decisions)if(!S.contracts.some(c=>c.id===d.contract_id))issues.push('QĐ '+d.id+' không có HĐ căn cứ');
  for(const a of S.appendices)if(!S.contracts.some(c=>c.id===a.contract_id))issues.push('PL '+a.id+' không có HĐ gốc');
  for(const x of [...S.dependents,...S.operations,...S.offboarding])if(!S.profiles.has(x.employee_code))issues.push('Tham chiếu mồ côi '+x.id);
  const byEmp=new Map();for(const c of S.contracts)if(['ACTIVE','SCHEDULED'].includes(displayStatus(c)))(byEmp.get(c.employee_code)||byEmp.set(c.employee_code,[]).get(c.employee_code)).push(c);
  const warnings=[];for(const [code,list] of byEmp){for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)if(list[i].legal_entity===list[j].legal_entity&&overlaps(list[i],list[j]))issues.push('Chồng kỳ '+list[i].contract_no+' / '+list[j].contract_no);
   const act=list.filter(c=>displayStatus(c)==='ACTIVE'),prim=act.filter(c=>c.is_primary).length;if(prim>1)issues.push(code+' có '+prim+' HĐ chính');if(act.length&&!prim)warnings.push(code+' chưa có HĐ chính đang hiệu lực');
   if(act.filter(c=>c.bhxh_flag).length>1)issues.push(code+' có nhiều cờ BHXH');if(act.filter(c=>c.tax_relief_flag).length>1)issues.push(code+' có nhiều cờ giảm trừ');}
  if(!S.audit.every(Object.isFrozen))issues.push('Audit không bất biến');return {ok:!issues.length,issues,warnings};}
 function counts(){return {identities:identities().length,profiles:S.profiles.size,contracts:S.contracts.length,salary_decisions:S.decisions.length,contract_appendices:S.appendices.length,dependents:S.dependents.length,audit_events:S.audit.length,operation_events:S.operations.length,offboarding:S.offboarding.length,deleted:S.deleted.length};}

 const wait=()=>new Promise(r=>setTimeout(r,demo.scenario==='slow'?900:120));
 // Demo reset: only this module's fixtures; Phân quyền / Chấm công stores are untouched.
 function reset(){S.profiles.clear();for(const k of ['contracts','decisions','appendices','dependents','audit','operations','offboarding','deleted'])S[k]=[];S.hydrated=false;S.report=null;S.seq=0;today=AS_OF;demo.failNext='';demo.scenario='default';demo.stress=false;hydrate();changed({type:'reset'});}
 const options={
  legal:()=>Object.entries(LEGAL()).map(([value,label])=>({value,label})),departments:()=>(PD()?.DEPARTMENTS||[]).map(d=>({value:d.name,label:d.name+' · '+d.division})),
  titles:()=>titleCatalog().map(t=>({value:t.id,label:t.id+' · '+t.name+' · '+t.dept})),
  people:(filter)=>[...S.profiles.values()].filter(p=>(!filter||filter(p))).map(p=>({value:p.employee_code,label:SEVAGO_PERSON.format(personOf(p.employee_code)),person:personOf(p.employee_code)})),
  p3Stages:()=>Object.keys(P3),p3Positions:stage=>stage?P3[stage]||[]:Object.values(P3).flat(),places:()=>clone(PLACES),banks:()=>[...BANKS]};
 return Object.freeze({
  AS_OF,EMPLOYMENT_STATUS,EMPLOYMENT_TYPE,GENDER,CONTRACT_TYPES,CONTRACT_STATUS,OFF_TYPES,P3,FIELD_LABEL,EXPORT_GROUPS,options,legalName,
  hydrate,report:()=>clone(S.report),counts,integrity,
  list,get,createProfile,updateProfile,deleteProfile,deleteBlock,deletedRows,restoreDeleted,validateProfile:(d,m,c)=>validateProfile(d,m,c),nextCode,
  contracts,contract,employeeContracts,insights,noContractRows,createContract,signContract,cancelContract,setPrimary,terminatePlan,terminateContract,validateContract,
  appendices,createAppendix,signAppendix,decisions,cloneDecision,signDecision,cancelDecision,conversionPlan,convertOfficial,
  offboardingRows,offboarding,offPrecheck,createOffboarding,updateOffboarding,cancelOffboarding,removeOffboarding,completeHandover,
  audit,operations,shiftInfo,transfer,exportData,managerChain,
  // Shared selectors (People Picker / Person Cell): same MSNV + name as Phân quyền and Chấm công.
  employees:()=>{hydrate();return [...S.profiles.values()].map(p=>({code:p.employee_code,name:p.full_name,department:p.department,title:p.title,legal_entity:p.legal_entity,status:employmentStatus(p)}));},
  person:code=>personOf(code),
  clock:Object.freeze({today:()=>today,set(v){today=/^\d{4}-\d{2}-\d{2}$/.test(v||'')?v:AS_OF;changed({type:'clock'});},addDays,diffDays}),
  demo:Object.freeze({ROLES,get role(){return demo.role;},setRole(r){demo.role=ROLES[r]?r:'admin';changed({type:'role'});},can:p=>can(p),fieldAccess:c=>fieldAccess(c),inScope:c=>inScope(c),actor,
   get scenario(){return demo.scenario;},setScenario(s){demo.scenario=['default','empty','loading','error','denied','slow'].includes(s)?s:'default';changed({type:'scenario'});},
   get failNext(){return demo.failNext;},setFailNext(f){demo.failNext=['save','atomic'].includes(f)?f:'';},get stress(){return demo.stress;},setStress(v){demo.stress=Boolean(v);changed({type:'stress'});},reset}),
  _store:()=>S});
})();
