/* HRM · Chấm công — configuration Mock service (SEVAGO_ATTENDANCE_CONFIG).
   Loại ca (7.3.13, US-ST-01/02), Ca làm việc + Thiết lập giờ chấm công (7.3.1, UC-01, BRD BR-09..12),
   Ngày Lễ/Tết (7.3.16), read-only policy view and sample Chuyên cần policies (7.4.2 UC01, not approved).
   Session-only data. Lịch công chuẩn stays owned by SEVAGO_ATTENDANCE_CALENDAR_DATA; periods, role and
   usage come from SEVAGO_ATTENDANCE_OPS (read lazily). No backend. */
window.SEVAGO_ATTENDANCE_CONFIG=(()=>{
 const clone=x=>x==null?x:JSON.parse(JSON.stringify(x));
 const CAL=()=>window.SEVAGO_ATTENDANCE_CALENDAR_DATA,OPS=()=>window.SEVAGO_ATTENDANCE_OPS;
 const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 const addDays=(s,n)=>{const d=new Date(s+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
 const dmy=s=>s?s.split('-').reverse().join('/'):'';
 const today=()=>OPS()?.today()||CAL()?.today()||iso(new Date());
 const role=()=>OPS()?.role||'superadmin';
 const canEdit=()=>['superadmin','hrm','cb'].includes(role()),canView=()=>['superadmin','hrm','cb','lead'].includes(role());
 const deny=()=>Object.assign(Error('403 · Bạn không có quyền thực hiện thao tác này.'),{status:403});
 const guardEdit=()=>{if(!canEdit())throw deny()},guardView=()=>{if(!canView())throw deny()};
 const actor=()=>({superadmin:'Super Admin',hrm:'HR Manager',cb:'C&B Admin',lead:'Võ Thanh Tùng'})[role()]||role();
 const now=()=>today()+'T'+new Date().toTimeString().slice(0,8);
 const fail=(message,fields)=>Object.assign(Error(message),{fields:fields||{}});
 const COMPANIES=()=>CAL()?.companies||[];
 const companyLabel=id=>id==='ALL'?'Toàn tập đoàn':COMPANIES().find(c=>c.value===id)?.label||id;
 const expand=ids=>(ids||[]).includes('ALL')?COMPANIES().map(c=>c.value):ids||[];
 // Company-wide lock (US-ST-02 BR-09): latest end of a closed payroll period.
 const lockDate=()=>{const ps=OPS()?.periods()||[];return ps.filter(p=>!['Đang áp dụng','Mở lại','Chưa áp dụng'].includes(p.status)).map(p=>p.end).sort().pop()||null};
 const TIME=/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/;
 const hm=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
 const fmt=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 const hms=s=>{const d=((s%86400)+86400)%86400;return [Math.floor(d/3600),Math.floor(d/60)%60,d%60].map(x=>String(x).padStart(2,'0')).join(':')};
 const toMin=(v,u)=>Math.round(Number(v||0)*(u==='HOURS'?60:1));

 /* ---------- Loại ca: one row per version ---------- */
 const ST_STATUS={DRAFT:'Nháp',SCHEDULED:'Chờ hiệu lực',ACTIVE:'Đang áp dụng',EXPIRED:'Hết hiệu lực',INACTIVE:'Ngừng dùng'};
 const ST_TONES={'Nháp':'amber','Chờ hiệu lực':'blue','Đang áp dụng':'green','Hết hiệu lực':'neutral','Ngừng dùng':'red'};
 const policyDefaults={interval_value:15,interval_unit:'MINUTES',monthly_leave_hours:8,pay_3p:false,
  morning_ot_enabled:true,morning_from_time:'06:00',morning_to_mode:'BEFORE_SHIFT',morning_to_time:'08:00',morning_min_value:0,morning_min_unit:'MINUTES',
  noon_ot_enabled:false,noon_min_value:0,noon_min_unit:'MINUTES',
  afternoon_ot_enabled:true,afternoon_from_mode:'AFTER_SHIFT',afternoon_from_time:'17:30',afternoon_to_time:'22:00',afternoon_min_value:0,afternoon_min_unit:'MINUTES',
  min_day_ot_weekend:0,min_day_ot_weekend_unit:'MINUTES',min_day_ot_holiday:0,min_day_ot_holiday_unit:'MINUTES',
  night_ot_enabled:true,night_from_time:'22:00',night_to_mode:'FIXED',night_to_time:'06:00',min_night_ot_normal:0,min_night_ot_normal_unit:'MINUTES',min_night_ot_weekend:0,min_night_ot_weekend_unit:'MINUTES',min_night_ot_holiday:0,min_night_ot_holiday_unit:'MINUTES'};
 const POLICY_KEYS=Object.keys(policyDefaults);
 let state,seq;
 function seed(){
  const V=(code,version,status,o)=>({id:code+'@'+version,code,version,status,parent_version_id:version>1?code+'@'+(version-1):null,valid_to:null,inactive_at:null,updated_by:'C&B Admin',updated_at:'2026-12-01T09:00:00',...policyDefaults,...o});
  const types=[
   V('LCA-VP-01',1,'ACTIVE',{name:'Loại ca Văn phòng',company_ids:['PN-HCM'],standard_calendar_code:'LC-VP01',effective_date:'2026-01-01',afternoon_min_value:30}),
   V('LCA-VP-01',2,'DRAFT',{name:'Loại ca Văn phòng',company_ids:['PN-HCM'],standard_calendar_code:'LC-VP01',effective_date:'2027-01-25',interval_value:30,afternoon_min_value:30}),
   V('LCA-SX-01',1,'ACTIVE',{name:'Loại ca Sản xuất hành chính',company_ids:['PN-HCM'],standard_calendar_code:'LC-SX01',effective_date:'2026-01-01',afternoon_min_value:30}),
   V('LCA-SX-02',1,'EXPIRED',{name:'Loại ca Sản xuất 2 ca',company_ids:['PN-HCM'],standard_calendar_code:'LC-SX01',effective_date:'2026-01-01',valid_to:'2026-12-14'}),
   V('LCA-SX-02',2,'ACTIVE',{name:'Loại ca Sản xuất 2 ca',company_ids:['PN-HCM'],standard_calendar_code:'LC-SX01',effective_date:'2026-12-15',valid_to:'2027-01-24',interval_value:30}),
   V('LCA-SX-02',3,'SCHEDULED',{name:'Loại ca Sản xuất 2 ca',company_ids:['PN-HCM'],standard_calendar_code:'LC-SX01',effective_date:'2027-01-25',interval_value:30,night_from_time:'21:00',night_to_time:'05:00'}),
   V('LCA-VP-HN',1,'SCHEDULED',{name:'Loại ca Văn phòng HN',company_ids:['PN-HN'],standard_calendar_code:'LC-VP01',effective_date:'2027-01-01'}),
   V('LCA-BV-01',1,'ACTIVE',{name:'Loại ca Bảo vệ 12h',company_ids:['PN-DN'],standard_calendar_code:'LC-BV01',effective_date:'2026-01-01',afternoon_to_time:'24:00',afternoon_min_value:30}),
   V('LCA-ALL-01',1,'ACTIVE',{name:'Loại ca Toàn tập đoàn',company_ids:['ALL'],standard_calendar_code:'LC-HC01',effective_date:'2026-01-01'}),
   V('LCA-OLD-01',1,'INACTIVE',{name:'Loại ca đã ngừng',company_ids:['PN-HN'],standard_calendar_code:'LC-TV01',effective_date:'2025-01-01',inactive_at:'2026-06-30'})];
  for(const t of types)t.history=[{at:t.updated_at,by:t.updated_by,action:t.version===1?'CREATE':'UPGRADE_VERSION',version:t.version,diff:''}];
  const S=(code,name,type,company,start,end,o={})=>({code,name,shift_type_code:type,company_id:company,start_time:start,end_time:end,break_lunch_start:'',break_lunch_end:'',has_afternoon_break:false,break_afternoon_start:'',break_afternoon_end:'',is_overnight:false,description:'',status:'ACTIVE',created_by:'C&B Admin',created_at:'2026-01-02T09:00:00',...o});
  const shifts=[
   S('HC-VP','Hành chính Văn phòng','LCA-VP-01','PN-HCM','08:00','17:00',{break_lunch_start:'12:00',break_lunch_end:'13:00'}),
   S('HC-SX','Hành chính Sản xuất','LCA-SX-01','PN-HCM','07:30','16:30',{break_lunch_start:'11:30',break_lunch_end:'12:30'}),
   S('SX-CA2','Sản xuất ca 2','LCA-SX-01','PN-HCM','13:30','22:30',{has_afternoon_break:true,break_afternoon_start:'17:30',break_afternoon_end:'18:30'}),
   S('CA-SX-12H','Sản xuất 3 buổi 12 tiếng','LCA-SX-02','PN-HCM','06:00','20:00',{break_lunch_start:'11:30',break_lunch_end:'12:30',has_afternoon_break:true,break_afternoon_start:'16:30',break_afternoon_end:'17:00'}),
   S('CA-SANG-T7','Ca sáng Thứ 7','LCA-VP-01','PN-HCM','08:00','12:00'),
   S('BV-NGAY','Bảo vệ ngày','LCA-BV-01','PN-DN','07:00','19:00'),
   S('BV-DEM','Bảo vệ đêm','LCA-BV-01','PN-DN','19:00','07:00',{is_overnight:true}),
   S('CA-HN-01','Hành chính Hà Nội','LCA-VP-HN','PN-HN','08:00','17:00',{break_lunch_start:'12:00',break_lunch_end:'13:00'}),
   S('CA-CU-01','Ca cũ đã ngừng','LCA-OLD-01','PN-HN','08:00','17:00',{break_lunch_start:'12:00',break_lunch_end:'13:00',status:'INACTIVE'})];
  for(const s of shifts)s.history=[{at:s.created_at,by:s.created_by,action:'CREATE'}];
  // 7.3.16: Mock rows only (no yearly calendar is seeded from assumptions).
  const holidays=[
   {id:'H-1',code:'LE-2026-09',name:'Quốc khánh 2026',from:'2026-09-01',to:'2026-09-02',has_duty_types:true,duty_types:['LCA-BV-01'],updated_by:'C&B Admin',updated_at:'2026-08-01T09:00:00'},
   {id:'H-2',code:'LE-2027-01',name:'Tết Dương lịch 2027',from:'2027-01-01',to:'2027-01-01',has_duty_types:true,duty_types:['LCA-BV-01'],updated_by:'C&B Admin',updated_at:'2026-12-01T09:00:00'}];
  // 7.4.2 UC01 historical matrices: sample data, not approved, never produce money (D06/D07).
  const diligence=[
   {id:'CC-12H',code:'CC-12H',name:'Chuyên cần ca 12h (mẫu UC01)',shift_type_codes:['LCA-SX-02','LCA-BV-01'],absence_unit:'HOURS',status:'SAMPLE',tiers:[{amount:900000,absence:12,late:1},{amount:600000,absence:24,late:2},{amount:400000,absence:36,late:3}]},
   {id:'CC-08H',code:'CC-08H',name:'Chuyên cần ca 8h (mẫu UC01)',shift_type_codes:['LCA-VP-01','LCA-SX-01'],absence_unit:'DAYS',status:'SAMPLE',tiers:[{amount:800000,absence:0,late:0},{amount:500000,absence:1,late:2},{amount:300000,absence:2,late:3}]}];
  // 7.3.18: Mock rows. SW-1 = TC-01 example (kỳ đã khóa sổ → chỉ xem); SW-3 = soft-deleted history.
  const W=(id,name,off,work,types,exceptions,status,o={})=>({id,name,off_date:off,work_date:work,shift_type_codes:types,exceptions,note:'',status,created_by:'C&B Admin',created_at:'2026-08-10T09:00:00',updated_by:'C&B Admin',updated_at:'2026-08-10T09:00:00',...o});
  const swaps=[
   W('SW-1','Làm bù nghỉ Lễ Quốc khánh 02/09/2026','2026-08-31','2026-08-29',['LCA-VP-01'],[],'ACTIVE',{note:'Khối Văn phòng làm bù Thứ 7 29/08, nghỉ bù Thứ 2 31/08.'}),
   W('SW-2','Hoán đổi ngày làm việc dịp Tết Dương lịch 2027','2027-01-04','2027-01-09',['LCA-VP-01'],['NV002'],'ACTIVE',{note:'Nghỉ liền Thứ 6 01/01 → Thứ 2 04/01; làm bù Thứ 7 09/01.',created_at:'2026-12-10T09:00:00',updated_at:'2026-12-10T09:00:00'}),
   W('SW-3','Hoán đổi 26/12 – 28/12 (hủy kế hoạch)','2026-12-28','2026-12-26',['LCA-VP-01'],[],'DELETED',{created_at:'2026-12-05T09:00:00',updated_at:'2026-12-08T10:00:00',deleted_by:'C&B Admin',deleted_at:'2026-12-08T10:00:00'})];
  for(const s of swaps)s.history=[...(s.status==='DELETED'?[{at:s.deleted_at,by:s.deleted_by,action:'DELETE',changes:'Trạng thái: Đang áp dụng → Đã xóa',warning:'Không có đơn bị ảnh hưởng'}]:[]),{at:s.created_at,by:s.created_by,action:'CREATE',changes:'',warning:'Không có đơn bị ảnh hưởng'}];
  return {types,shifts,holidays,diligence,swaps,audit:[]};
 }
 function reset(){state=seed();seq=100}
 const audit=e=>state.audit.unshift({id:++seq,at:now(),by:actor(),...e});

 /* Version clock: SCHEDULED becomes ACTIVE at 00:00 of its date; the previous ACTIVE expires. */
 function promote(){const t=today();for(const v of state.types.filter(v=>v.status==='SCHEDULED'&&v.effective_date<=t)){for(const o of state.types.filter(o=>o.code===v.code&&o.status==='ACTIVE')){o.status='EXPIRED';o.valid_to=o.valid_to||addDays(v.effective_date,-1)}v.status='ACTIVE'}}
 const versionsOf=code=>state.types.filter(v=>v.code===code).sort((a,b)=>b.version-a.version);
 const representative=code=>{const vs=versionsOf(code);return vs.find(v=>v.status==='ACTIVE')||vs.find(v=>v.status==='INACTIVE')||vs.find(v=>v.status==='SCHEDULED')||vs.find(v=>v.status==='DRAFT')||vs[0]};
 const codes=()=>[...new Set(state.types.map(v=>v.code))];
 const typeStatus=code=>{const r=representative(code);return r?.status};
 const activeShifts=code=>state.shifts.filter(s=>s.shift_type_code===code&&s.status==='ACTIVE');
 // Calendar coverage (BR-02/BR-08): ACTIVE/SCHEDULED version of the code covering every company.
 function calendarOk(code,ids,effective){const all=expand(ids);const vs=(CAL()?.list()||[]).filter(c=>c.calendar_code===code&&['ACTIVE','SCHEDULED'].includes(c.status));if(!vs.length)return 'Lịch công chuẩn phải ở trạng thái Đang áp dụng hoặc Chờ hiệu lực.';if(!vs.some(c=>all.every(id=>c.applied_company_ids.includes(id))))return 'Lịch công chuẩn không bao phủ toàn bộ công ty đã chọn.';if(effective&&!vs.some(c=>c.effective_date<=effective))return 'Lịch công chuẩn liên kết phải có ngày hiệu lực trước hoặc bằng ngày hiệu lực Loại ca.';return ''}
 const calendarOptions=ids=>{const all=expand(ids||[]);const seen=new Map();for(const c of (CAL()?.list()||[]).filter(c=>['ACTIVE','SCHEDULED'].includes(c.status)&&all.every(id=>c.applied_company_ids.includes(id))))if(!seen.has(c.calendar_code))seen.set(c.calendar_code,{value:c.calendar_code,label:c.calendar_code+' · '+c.calendar_name});return [...seen.values()]};
 const calendarName=code=>{const c=(CAL()?.list()||[]).find(x=>x.calendar_code===code&&x.status==='ACTIVE')||(CAL()?.list()||[]).find(x=>x.calendar_code===code);return c?c.calendar_code+' · '+c.calendar_name:code};
 function validateType(d,{mode,original}={}){const e={};const code=String(d.code||'').trim();
  if(mode==='create'){if(!code)e.code='Vui lòng nhập Mã loại ca.';else if(!/^[A-Z0-9_-]{1,30}$/.test(code))e.code='Mã loại ca tối đa 30 ký tự, in hoa, không dấu, không khoảng trắng.';else if(codes().includes(code))e.code='Mã loại ca '+code+' đã tồn tại. Vui lòng nhập mã khác.'}
  if(!String(d.name||'').trim())e.name='Vui lòng nhập Tên loại ca.';else if(d.name.length>150)e.name='Tên loại ca tối đa 150 ký tự.';
  const ids=d.company_ids||[];if(!ids.length)e.company_ids='Vui lòng chọn Công ty áp dụng.';else if(ids.includes('ALL')&&ids.length>1)e.company_ids='Chọn Toàn tập đoàn hoặc từng công ty, không chọn cả hai.';
  if(!d.effective_date)e.effective_date='Vui lòng chọn Ngày hiệu lực.';
  if(!d.standard_calendar_code)e.standard_calendar_code='Vui lòng chọn Lịch công chuẩn liên kết.';else if(ids.length&&!e.company_ids){const m=calendarOk(d.standard_calendar_code,ids,d.effective_date);if(m)e.standard_calendar_code=m}
  const iv=Number(d.interval_value);if(!Number.isInteger(iv)||iv<=0||iv>1440)e.interval_value='Khoảng thời gian quy đổi tính công phải lớn hơn 0 (1–1440).';
  if(!(Number(d.monthly_leave_hours)>=0))e.monthly_leave_hours='Số giờ phép mỗi tháng phải ≥ 0.';
  const t=(k,on=true)=>{if(on&&!TIME.test(String(d[k]||'')))e[k]='Nhập giờ HH:mm (00:00–23:59 hoặc 24:00).'};
  if(d.morning_ot_enabled){t('morning_from_time');if(d.morning_to_mode==='FIXED')t('morning_to_time')}
  if(d.afternoon_ot_enabled){if(d.afternoon_from_mode==='FIXED')t('afternoon_from_time');t('afternoon_to_time')}
  if(d.night_ot_enabled){t('night_from_time');if(d.night_to_mode==='FIXED')t('night_to_time')}
  for(const k of ['morning_min_value','noon_min_value','afternoon_min_value','min_day_ot_weekend','min_day_ot_holiday','min_night_ot_normal','min_night_ot_weekend','min_night_ot_holiday'])if(!(Number(d[k]??0)>=0))e[k]='Ngưỡng tối thiểu phải ≥ 0.';
  // BR-02/BR-08: cannot drop a company that still has ACTIVE shifts linked.
  if(original&&ids.length&&!ids.includes('ALL')){const drop=activeShifts(original.code).filter(s=>!ids.includes(s.company_id));if(drop.length){const names=[...new Set(drop.map(s=>companyLabel(s.company_id)))];e.company_ids='Không thể bỏ công ty '+names.join(', ')+' vì đang có Ca làm việc liên kết ('+drop.map(s=>s.code).join(', ')+'). Vui lòng chuyển các Ca liên kết sang Loại ca khác trước.'}}
  return e}
 const lockMessage=d=>{const l=lockDate();return l&&d<=l?'Ngày hiệu lực không được nằm trong kỳ lương đã khóa. Vui lòng chọn ngày sau ngày '+dmy(l)+'.':''};
 const pick=d=>{const o={name:String(d.name||'').trim(),company_ids:[...(d.company_ids||[])],standard_calendar_code:d.standard_calendar_code,effective_date:d.effective_date};for(const k of POLICY_KEYS)o[k]=d[k]??policyDefaults[k];for(const k of ['interval_value','monthly_leave_hours','morning_min_value','noon_min_value','afternoon_min_value','min_day_ot_weekend','min_day_ot_holiday','min_night_ot_normal','min_night_ot_weekend','min_night_ot_holiday'])o[k]=Number(o[k]||0);for(const k of ['morning_ot_enabled','noon_ot_enabled','afternoon_ot_enabled','night_ot_enabled','pay_3p'])o[k]=Boolean(o[k]);return o};
 const diff=(a,b)=>Object.keys(b).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>k+': '+JSON.stringify(a[k])+' → '+JSON.stringify(b[k])).join('; ');
 const lastPublished=(code,except)=>versionsOf(code).filter(v=>v.id!==except&&!['DRAFT'].includes(v.status)).sort((a,b)=>b.effective_date.localeCompare(a.effective_date))[0];
 const closePrevious=(v)=>{for(const o of versionsOf(v.code))if(o.id!==v.id&&['ACTIVE','SCHEDULED','EXPIRED'].includes(o.status)&&o.effective_date<v.effective_date&&(!o.valid_to||o.valid_to>=v.effective_date)){o.valid_to=addDays(v.effective_date,-1);if(v.status==='ACTIVE'&&o.status==='ACTIVE')o.status='EXPIRED'}};
 function createType(d){guardEdit();promote();const e=validateType(d,{mode:'create'});const lm=lockMessage(d.effective_date||'');if(lm&&!e.effective_date)e.effective_date=lm;if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);
  const code=String(d.code).trim(),v={id:code+'@1',code,version:1,parent_version_id:null,valid_to:null,inactive_at:null,...pick(d),status:d.effective_date>today()?'SCHEDULED':'ACTIVE',updated_by:actor(),updated_at:now()};v.history=[{at:v.updated_at,by:v.updated_by,action:'CREATE',version:1,diff:''}];state.types.push(v);audit({action:'CREATE',shift_type_code:code,version_number:1,effective_date:v.effective_date});return clone(v)}
 function updateType(id,d){guardEdit();promote();const v=state.types.find(x=>x.id===id);if(!v)throw fail('Không tìm thấy Loại ca.');if(!['DRAFT','SCHEDULED'].includes(v.status))throw fail('Chỉ sửa trực tiếp phiên bản Nháp hoặc Chờ hiệu lực. Phiên bản Đang áp dụng dùng Nâng cấp phiên bản.');
  const e=validateType({...d,code:v.code},{original:v});if(v.status==='SCHEDULED'){const lm=lockMessage(d.effective_date);if(lm)e.effective_date=lm;const prev=lastPublished(v.code,v.id);if(prev&&d.effective_date<=prev.effective_date)e.effective_date='Ngày hiệu lực phải sau ngày hiệu lực phiên bản v'+prev.version+' ('+dmy(prev.effective_date)+').';if(d.effective_date<=today()&&!e.effective_date)e.effective_date='Phiên bản Chờ hiệu lực cần ngày hiệu lực sau hôm nay; dùng Áp dụng ngay để áp dụng từ hôm nay.'}
  if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);const next=pick(d),changes=diff(v,next);Object.assign(v,next,{updated_by:actor(),updated_at:now()});if(v.status==='SCHEDULED'){const prev=lastPublished(v.code,v.id);if(prev)prev.valid_to=addDays(v.effective_date,-1)}
  v.history.unshift({at:v.updated_at,by:v.updated_by,action:'UPDATE',version:v.version,diff:changes});audit({action:'UPDATE',shift_type_code:v.code,version_number:v.version,effective_date:v.effective_date,diff:changes});return clone(v)}
 function upgradeType(code){guardEdit();promote();const vs=versionsOf(code),active=vs.find(v=>v.status==='ACTIVE');if(!active)throw fail('Chỉ nâng cấp từ phiên bản Đang áp dụng.');const draft=vs.find(v=>v.status==='DRAFT');if(draft)throw Object.assign(fail('Loại ca '+code+' đã có bản Nháp v'+draft.version+'. Mỗi Loại ca chỉ có tối đa 1 bản Nháp.'),{existing:draft.id});
  const n=Math.max(...vs.map(v=>v.version))+1,l=lockDate(),base=[today(),l?addDays(l,1):today()].sort().pop();const v={...clone(active),id:code+'@'+n,version:n,status:'DRAFT',parent_version_id:active.id,valid_to:null,inactive_at:null,effective_date:addDays(base,1),updated_by:actor(),updated_at:now()};v.history=[{at:v.updated_at,by:v.updated_by,action:'UPGRADE_VERSION',version:n,diff:'Sao chép từ v'+active.version}];state.types.push(v);audit({action:'UPGRADE_VERSION',shift_type_code:code,version_number:n});return clone(v)}
 // Áp dụng phiên bản (DRAFT) / Áp dụng ngay (SCHEDULED → today).
 function publishType(id,{immediate=false}={}){guardEdit();promote();const v=state.types.find(x=>x.id===id);if(!v||!['DRAFT','SCHEDULED'].includes(v.status))throw fail('Chỉ áp dụng phiên bản Nháp hoặc Chờ hiệu lực.');
  const eff=immediate?today():v.effective_date,e={};const lm=lockMessage(eff);if(lm)e.effective_date=lm;const prev=lastPublished(v.code,v.id);if(prev&&eff<=prev.effective_date&&!e.effective_date)e.effective_date='Ngày hiệu lực phải sau ngày hiệu lực phiên bản v'+prev.version+' ('+dmy(prev.effective_date)+').';
  const other=versionsOf(v.code).find(o=>o.id!==v.id&&o.status==='SCHEDULED');if(eff>today()&&other&&!e.effective_date)e.effective_date='Loại ca đã có phiên bản Chờ hiệu lực v'+other.version+'. Mỗi Loại ca chỉ có tối đa 1 bản Chờ hiệu lực.';
  const ve=validateType({...v,effective_date:eff},{original:v});delete ve.code;Object.assign(e,ve);if(Object.keys(e).length)throw fail(e.effective_date&&Object.keys(e).length===1?e.effective_date:'Kiểm tra các trường chưa hợp lệ trước khi áp dụng.',e);
  v.effective_date=eff;v.status=eff>today()?'SCHEDULED':'ACTIVE';v.valid_to=null;closePrevious(v);v.updated_by=actor();v.updated_at=now();v.history.unshift({at:v.updated_at,by:v.updated_by,action:'PUBLISH_VERSION',version:v.version,diff:'Áp dụng từ '+dmy(eff)});audit({action:'PUBLISH_VERSION',shift_type_code:v.code,version_number:v.version,effective_date:eff});if(v.status==='ACTIVE')OPS()?.refreshDates?.(eff,today());return clone(v)}
 // Xóa bản Nháp / Hủy bản Chờ hiệu lực: previous version's valid_to reopens to NULL (BR-09).
 function removeVersion(id){guardEdit();const v=state.types.find(x=>x.id===id);if(!v||!['DRAFT','SCHEDULED'].includes(v.status))throw fail('Chỉ xóa bản Nháp hoặc hủy bản Chờ hiệu lực.');const only=versionsOf(v.code).length===1;if(only&&state.shifts.some(s=>s.shift_type_code===v.code))throw fail('Loại ca đang có Ca làm việc liên kết; không thể hủy.');
  state.types.splice(state.types.indexOf(v),1);if(v.status==='SCHEDULED'){const prev=lastPublished(v.code);if(prev&&prev.valid_to===addDays(v.effective_date,-1))prev.valid_to=null}audit({action:v.status==='DRAFT'?'DELETE_DRAFT':'CANCEL_SCHEDULED',shift_type_code:v.code,version_number:v.version});return {removedCode:only?v.code:null}}
 function deactivateType(code){guardEdit();promote();const vs=versionsOf(code);if(vs.some(v=>v.status==='SCHEDULED'))throw fail('Loại ca đang có phiên bản Chờ hiệu lực. Hủy bản chờ trước khi ngừng dùng.');const a=vs.find(v=>v.status==='ACTIVE');if(!a)throw fail('Chỉ ngừng dùng Loại ca Đang áp dụng.');const blockers=activeShifts(code);if(blockers.length)throw Object.assign(fail('Không thể ngừng dùng: còn Ca làm việc đang hoạt động liên kết ('+blockers.map(s=>s.code).join(', ')+').'),{blockers:blockers.map(s=>s.code)});
  a.status='INACTIVE';a.inactive_at=today();a.updated_by=actor();a.updated_at=now();a.history.unshift({at:a.updated_at,by:a.updated_by,action:'DEACTIVATE',version:a.version,diff:''});audit({action:'DEACTIVATE',shift_type_code:code,version_number:a.version});return clone(a)}
 function reactivateType(code){guardEdit();const a=versionsOf(code).find(v=>v.status==='INACTIVE');if(!a)throw fail('Loại ca không ở trạng thái Ngừng dùng.');const m=calendarOk(a.standard_calendar_code,a.company_ids);if(m)throw fail('Không thể kích hoạt: '+m.charAt(0).toLowerCase()+m.slice(1));a.status='ACTIVE';a.inactive_at=null;a.updated_by=actor();a.updated_at=now();a.history.unshift({at:a.updated_at,by:a.updated_by,action:'REACTIVATE',version:a.version,diff:''});audit({action:'REACTIVATE',shift_type_code:code,version_number:a.version});return clone(a)}
 const otSummary=v=>{const min=(x,u)=>Number(x)?` ≥${x}${u==='HOURS'?'h':'p'}`:'';const parts=[];if(v.morning_ot_enabled)parts.push('Sáng '+v.morning_from_time+'→'+(v.morning_to_mode==='FIXED'?v.morning_to_time:'trước ca')+min(v.morning_min_value,v.morning_min_unit));if(v.noon_ot_enabled)parts.push('Trưa (nghỉ trưa ca)');if(v.afternoon_ot_enabled)parts.push('Chiều '+(v.afternoon_from_mode==='FIXED'?v.afternoon_from_time:'sau ca')+'→'+v.afternoon_to_time+min(v.afternoon_min_value,v.afternoon_min_unit));return parts.join(' · ')||'Không OT ban ngày'};
 const nightSummary=v=>v.night_ot_enabled?'Đêm '+v.night_from_time+'→'+(v.night_to_mode==='FIXED'?v.night_to_time+' hôm sau':'trước ca hôm sau'):'Không tách OT đêm';
 const intervalLabel=v=>v.interval_value+(v.interval_unit==='HOURS'?' giờ':' phút');
 function typeRow(code){const r=representative(code),vs=versionsOf(code),pending=vs.find(v=>v.status==='SCHEDULED'&&v.id!==r.id)||vs.find(v=>v.status==='DRAFT'&&v.id!==r.id);
  return {id:code,code,name:r.name,version:'v'+r.version,pending:pending?ST_STATUS[pending.status]+' v'+pending.version:'',companies:r.company_ids,company_label:r.company_ids.map(companyLabel).join(', '),calendar:calendarName(r.standard_calendar_code),shifts:state.shifts.filter(s=>s.shift_type_code===code).length,summary:'Quy đổi '+intervalLabel(r)+' · '+otSummary(r)+' · '+nightSummary(r),effective_date:r.effective_date,status:ST_STATUS[r.status],raw_status:r.status,version_id:r.id,pending_id:pending?.id||null}}
 function listTypes(){guardView();promote();return codes().map(typeRow)}
 function typeVersion(id){promote();const v=state.types.find(x=>x.id===id);return v?clone(v):null}
 const typeVersions=code=>{promote();return versionsOf(code).map(v=>({id:v.id,version:'v'+v.version,effective_date:v.effective_date,valid_to:v.valid_to,status:ST_STATUS[v.status],raw_status:v.status,updated_by:v.updated_by,updated_at:v.updated_at}))};
 const typeHistory=code=>versionsOf(code).flatMap(v=>v.history.map((h,i)=>({id:v.id+'#'+i,...h,version:'v'+h.version}))).sort((a,b)=>String(b.at).localeCompare(String(a.at)));
 // Engine lookup (AC-08): non-DRAFT version with effective_date ≤ date ≤ valid_to; INACTIVE only before inactive_at.
 function resolveType(code,date){promote();return versionsOf(code).filter(v=>v.status!=='DRAFT'&&(v.status!=='INACTIVE'||!v.inactive_at||date<v.inactive_at)&&v.effective_date<=date&&(!v.valid_to||date<=v.valid_to)).sort((a,b)=>b.effective_date.localeCompare(a.effective_date))[0]||null}
 function engineShiftType(code,date){const v=resolveType(code,date||today());if(!v)return null;const block=toMin(v.interval_value,v.interval_unit);
  return {code:v.code,name:v.name,version:'v'+v.version,version_id:v.id,calendar:v.standard_calendar_code,late_grace_seconds:59,late_round_minutes:block,ot_round_minutes:block,ot_min_minutes:toMin(v.afternoon_min_value,v.afternoon_min_unit),ot_night:v.night_ot_enabled,ot_noon:v.noon_ot_enabled,night_from_min:hm(v.night_from_time||'22:00'),night_to_min:v.night_to_mode==='FIXED'?hm(v.night_to_time||'06:00'):null}}

 /* ---------- Ca làm việc (UC-01) ---------- */
 const SHIFT_STATUS={ACTIVE:'Đang áp dụng',INACTIVE:'Ngừng hoạt động'};
 // Minutes on a shift timeline: anything before start belongs to the next day on overnight shifts (BR-10).
 const onLine=(s,t)=>{if(!t)return null;let m=hm(t);if(s.is_overnight&&m<=hm(s.start_time))m+=1440;return m};
 function breaksOf(s){const out=[];if(s.break_lunch_start&&s.break_lunch_end&&s.break_lunch_start!==s.break_lunch_end)out.push([onLine(s,s.break_lunch_start),onLine(s,s.break_lunch_end)]);if(s.has_afternoon_break&&s.break_afternoon_start&&s.break_afternoon_end)out.push([onLine(s,s.break_afternoon_start),onLine(s,s.break_afternoon_end)]);return out}
 function hoursOf(s){const st=hm(s.start_time),en=onLine(s,s.end_time);if(st==null||en==null||!TIME.test(s.start_time)||!TIME.test(s.end_time))return {presence:null,breaks:null,actual:null,lunch:null,afternoon:null};const lunch=s.break_lunch_start&&s.break_lunch_end&&TIME.test(s.break_lunch_start)&&TIME.test(s.break_lunch_end)?Math.max(0,onLine(s,s.break_lunch_end)-onLine(s,s.break_lunch_start)):0,aft=s.has_afternoon_break&&TIME.test(s.break_afternoon_start||'')&&TIME.test(s.break_afternoon_end||'')?Math.max(0,onLine(s,s.break_afternoon_end)-onLine(s,s.break_afternoon_start)):0;const presence=en-st;return {presence:presence/60,breaks:(lunch+aft)/60,actual:(presence-lunch-aft)/60,lunch:lunch/60,afternoon:aft/60}}
 function validateShift(d,{mode,original}={}){const e={},code=String(d.code||'').trim();
  if(mode==='create'){if(!code)e.code='Vui lòng nhập Mã ca làm việc.';else if(!/^[A-Z0-9_-]{3,20}$/.test(code))e.code='Mã ca 3–20 ký tự, in hoa, không dấu, không khoảng trắng.';else if(state.shifts.some(s=>s.code===code))e.code='Mã ca làm việc '+code+' đã tồn tại. Vui lòng nhập mã khác.'}
  const name=String(d.name||'').trim();if(!name)e.name='Vui lòng nhập Tên ca làm việc.';else if(name.length<3||name.length>100)e.name='Tên ca làm việc 3–100 ký tự.';
  if(!d.shift_type_code)e.shift_type_code='Vui lòng chọn Loại ca làm việc.';else{const st=typeStatus(d.shift_type_code);if(!['ACTIVE','SCHEDULED'].includes(st)&&(mode==='create'||d.shift_type_code!==original?.shift_type_code))e.shift_type_code='Loại ca phải đang áp dụng hoặc chờ hiệu lực.'}
  if(!d.company_id)e.company_id='Vui lòng chọn Công ty.';else if(d.shift_type_code&&!e.shift_type_code){const ids=expand(representative(d.shift_type_code)?.company_ids);if(!ids.includes(d.company_id))e.company_id='Công ty không thuộc phạm vi của Loại ca đã chọn.'}
  for(const k of ['start_time','end_time'])if(!TIME.test(String(d[k]||''))||d[k]==='24:00')e[k]='Nhập giờ HH:mm (00:00–23:59).';
  const lunchSet=Boolean(d.break_lunch_start||d.break_lunch_end);if(lunchSet)for(const k of ['break_lunch_start','break_lunch_end'])if(!TIME.test(String(d[k]||'')))e[k]='Nhập giờ HH:mm.';
  if(d.has_afternoon_break)for(const k of ['break_afternoon_start','break_afternoon_end'])if(!TIME.test(String(d[k]||'')))e[k]='Nhập giờ HH:mm.';
  if(d.description&&d.description.length>255)e.description='Ghi chú tối đa 255 ký tự.';
  if(Object.keys(e).length)return e;
  if(!d.is_overnight&&hm(d.end_time)<=hm(d.start_time))e.end_time="Giờ hết ca phải lớn hơn giờ vào ca. Nếu là ca qua đêm, vui lòng tích chọn cờ 'Ca làm việc qua đêm'.";
  if(d.is_overnight&&hm(d.end_time)>hm(d.start_time))e.end_time='Ca qua đêm cần giờ hết ca nhỏ hơn hoặc bằng giờ vào ca (thuộc ngày hôm sau).';
  if(e.end_time)return e;
  const st=hm(d.start_time),en=onLine(d,d.end_time);
  if(lunchSet){const a=onLine(d,d.break_lunch_start),b=onLine(d,d.break_lunch_end);if(b<=a)e.break_lunch_end='Thời gian kết thúc nghỉ phải sau thời gian bắt đầu nghỉ!';else if(a<=st||b>=en)e.break_lunch_start='Nghỉ trưa phải nằm trong ca (sau giờ vào ca, trước giờ hết ca).'}
  if(d.has_afternoon_break&&!e.break_lunch_end&&!e.break_lunch_start){const a=onLine(d,d.break_afternoon_start),b=onLine(d,d.break_afternoon_end);if(b<=a)e.break_afternoon_end='Thời gian kết thúc nghỉ phải sau thời gian bắt đầu nghỉ!';else if(a<=st||b>=en)e.break_afternoon_start='Nghỉ chiều phải nằm trong ca.';else if(lunchSet&&a<onLine(d,d.break_lunch_end))e.break_afternoon_start='Nghỉ chiều phải bắt đầu từ sau khi kết thúc nghỉ trưa.'}
  return e}
 const shiftFields=['name','shift_type_code','company_id','start_time','end_time','break_lunch_start','break_lunch_end','has_afternoon_break','break_afternoon_start','break_afternoon_end','is_overnight','description'];
 const usage=code=>OPS()?.shiftUsage?.(code)||{assigned:0,rostered:0,transfers:0,logged:0};
 function createShift(d){guardEdit();const e=validateShift(d,{mode:'create'});if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);const s={code:String(d.code).trim(),status:'ACTIVE',created_by:actor(),created_at:now()};for(const k of shiftFields)s[k]=d[k]??(k==='has_afternoon_break'||k==='is_overnight'?false:'');if(!s.has_afternoon_break){s.break_afternoon_start='';s.break_afternoon_end=''}s.history=[{at:s.created_at,by:s.created_by,action:'CREATE'}];state.shifts.push(s);audit({action:'CREATE_SHIFT',shift_code:s.code});return clone(s)}
 function updateShift(code,d){guardEdit();const s=state.shifts.find(x=>x.code===code);if(!s)throw fail('Không tìm thấy Ca làm việc.');const e=validateShift({...d,code},{original:s});if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);const next={};for(const k of shiftFields)next[k]=d[k]??(k==='has_afternoon_break'||k==='is_overnight'?false:'');if(!next.has_afternoon_break){next.break_afternoon_start='';next.break_afternoon_end=''}const changes=diff(s,next);Object.assign(s,next);s.history.unshift({at:now(),by:actor(),action:'UPDATE',diff:changes});audit({action:'UPDATE_SHIFT',shift_code:code,diff:changes});return clone(s)}
 function setShiftStatus(code,status){guardEdit();const s=state.shifts.find(x=>x.code===code);if(!s)throw fail('Không tìm thấy Ca làm việc.');if(status==='ACTIVE'&&!['ACTIVE','SCHEDULED'].includes(typeStatus(s.shift_type_code)))throw fail('Loại ca '+s.shift_type_code+' đang ngừng dùng. Kích hoạt Loại ca trước.');s.status=status;s.history.unshift({at:now(),by:actor(),action:status==='ACTIVE'?'REACTIVATE':'DEACTIVATE'});audit({action:status==='ACTIVE'?'REACTIVATE_SHIFT':'DEACTIVATE_SHIFT',shift_code:code});return clone(s)}
 function deleteShift(code){guardEdit();const s=state.shifts.find(x=>x.code===code);if(!s)throw fail('Không tìm thấy Ca làm việc.');const u=usage(code);if(u.assigned||u.rostered||u.transfers||u.logged)throw fail('Ca '+code+' đã được gán phân ca hoặc phát sinh dữ liệu chấm công; không thể xóa. Chỉ cho phép Ngừng hoạt động.');state.shifts.splice(state.shifts.indexOf(s),1);audit({action:'DELETE_SHIFT',shift_code:code});return true}
 const shiftRow=s=>{const h=hoursOf(s),t=representative(s.shift_type_code),u=usage(s.code);return {id:s.code,code:s.code,name:s.name,shift_type_code:s.shift_type_code,shift_type_name:t?.name||'',company_id:s.company_id,company_label:companyLabel(s.company_id),calendar:t?calendarName(t.standard_calendar_code):'',time:s.start_time+' – '+s.end_time+(s.is_overnight?' (+1)':''),breaks:breaksOf(s).map(b=>fmt(b[0])+'–'+fmt(b[1])).join(', '),presence_hours:h.presence,total_break_hours:h.breaks,actual_work_hours:h.actual,is_overnight:s.is_overnight,assigned_employees_count:u.assigned,status:SHIFT_STATUS[s.status],raw_status:s.status,created_by:s.created_by,created_at:s.created_at}};
 const listShifts=()=>{guardView();return state.shifts.map(shiftRow)};
 const getShift=code=>{const s=state.shifts.find(x=>x.code===code);return s?{...clone(s),...shiftRow(s)}:null};
 const engineShift=code=>{const s=state.shifts.find(x=>x.code===code);if(!s)return null;return {code:s.code,name:s.name,type:s.shift_type_code,start:s.start_time,end:s.end_time,breaks:breaksOf(s).map(b=>[fmt(b[0]),fmt(b[1])]),overnight:s.is_overnight,status:s.status}};
 const engineShifts=()=>state.shifts.filter(s=>s.status==='ACTIVE').map(s=>engineShift(s.code));
 /* Thiết lập giờ chấm công (BRD 4.2, UC-01 BR-09..BR-12): generated, read-only, never typed.
    IN rows: on-time row, then late rows every block until end; OUT rows: early rows backwards by block.
    Overnight rows split at 23:59:59 / 00:00:00 and are marked next day (+24h internally). */
 function ranges(code,date){const s=state.shifts.find(x=>x.code===code);if(!s)return [];const type=engineShiftType(s.shift_type_code,date||today())||engineShiftType(s.shift_type_code,representative(s.shift_type_code)?.effective_date);if(!type)return [];
  const B=type.late_round_minutes*60,st=hm(s.start_time)*60,en=onLine(s,s.end_time)*60,brk=breaksOf(s).map(b=>[b[0]*60,b[1]*60]),std=hoursOf(s).actual;
  const inBreak=(a,b)=>brk.reduce((t,[x,y])=>t+Math.max(0,Math.min(b,y)-Math.max(a,x)),0),rows=[];let n=0;
  const push=(kind,from,to,lateS,flag)=>{const parts=[];if(s.is_overnight&&from<86400&&to>=86400)parts.push([from,86399],[86400,to]);else parts.push([from,to]);for(const [a,b] of parts){const h=Math.round(lateS/36)/100;rows.push({id:'R'+(++n),kind,from:hms(a),to:hms(b),next_day:a>=86400,work_hours:Math.round((std-h)*100)/100,penalty_hours:h,flag,category:'Công chuẩn'})}};
  push('Vào ca',s.is_overnight?st-3*3600:0,st,0,false);
  for(let a=st;a<en;a+=B){const b=Math.min(a+B,en);push('Vào ca',a+1,b,(b-st)-inBreak(st,b),true)}
  for(let b=en;b>st;b-=B){const a=Math.max(b-B,st);push('Ra ca',a,b-1,(en-a)-inBreak(a,en),true)}
  push('Ra ca',en,s.is_overnight?en+4*3600:86399,0,false);
  return rows.map(r=>({...r,block:type.late_round_minutes+' phút',version:type.version}))}

 /* ---------- Ngày Lễ / Tết (7.3.16) ---------- */
 const lockedDays=(from,to)=>{const l=lockDate();return l&&from<=l};
 function validateHoliday(d,id){const e={},code=String(d.code||'').trim();if(!code)e.code='Vui lòng nhập Mã kỳ lễ.';else if(!/^[A-Z0-9_-]{1,30}$/.test(code))e.code='Mã kỳ lễ in hoa, không dấu, không khoảng trắng.';else if(state.holidays.some(h=>h.code===code&&h.id!==id))e.code='Mã kỳ lễ '+code+' đã tồn tại.';
  if(!String(d.name||'').trim())e.name='Vui lòng nhập Tên ngày lễ.';else if(d.name.length>150)e.name='Tên tối đa 150 ký tự.';
  if(!d.from)e.from='Vui lòng chọn Từ ngày.';if(!d.to)e.to='Vui lòng chọn Đến ngày.';if(d.from&&d.to&&d.to<d.from)e.to='Đến ngày không được trước Từ ngày.';
  if(d.has_duty_types&&!(d.duty_types||[]).length)e.duty_types='Chọn ít nhất 1 Loại ca bắt buộc đi làm.';
  if(!e.from&&!e.to){const o=state.holidays.find(h=>h.id!==id&&h.from<=d.to&&d.from<=h.to);if(o)e.from='Trùng khoảng ngày với kỳ lễ '+o.code+' ('+dmy(o.from)+' – '+dmy(o.to)+').';else if(lockedDays(d.from,d.to))e.from='Ngày áp dụng thuộc kỳ công đã khóa sổ (đến '+dmy(lockDate())+').'}
  return e}
 const holidayPick=d=>({code:String(d.code).trim(),name:String(d.name).trim(),from:d.from,to:d.to,has_duty_types:Boolean(d.has_duty_types),duty_types:d.has_duty_types?[...(d.duty_types||[])]:[]});
 function saveHoliday(d){guardEdit();const old=d.id?state.holidays.find(h=>h.id===d.id):null;if(d.id&&!old)throw fail('Không tìm thấy kỳ lễ.');if(old&&lockedDays(old.from,old.to))throw fail('Kỳ lễ thuộc kỳ công đã khóa sổ; không thể chỉnh sửa.');const e=validateHoliday(d,d.id);if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);
  let h;if(old){h=old;Object.assign(h,holidayPick(d))}else{h={id:'H-'+(++seq),...holidayPick(d)};state.holidays.push(h)}h.updated_by=actor();h.updated_at=now();audit({action:old?'UPDATE_HOLIDAY':'CREATE_HOLIDAY',holiday:h.code});OPS()?.refreshDates?.(h.from,h.to);return clone(h)}
 function deleteHoliday(id){guardEdit();const h=state.holidays.find(x=>x.id===id);if(!h)throw fail('Không tìm thấy kỳ lễ.');if(lockedDays(h.from,h.to))throw fail('Kỳ lễ thuộc kỳ công đã khóa sổ; không thể xóa.');state.holidays.splice(state.holidays.indexOf(h),1);audit({action:'DELETE_HOLIDAY',holiday:h.code});OPS()?.refreshDates?.(h.from,h.to);return true}
 const listHolidays=()=>{guardView();return state.holidays.map(h=>({...clone(h),days:Math.round((new Date(h.to)-new Date(h.from))/864e5)+1,duty_label:h.has_duty_types?h.duty_types.join(', '):'Không',locked:Boolean(lockedDays(h.from,h.to))})).sort((a,b)=>b.from.localeCompare(a.from))};
 const engineHoliday=date=>{const h=state.holidays.find(x=>date>=x.from&&date<=x.to);return h?{code:h.code,name:h.name,from:h.from,to:h.to,duty_types:h.has_duty_types?[...h.duty_types]:[]}:null};

 /* ---------- Hoán đổi ngày làm việc (7.3.18): collective day-specific override ---------- */
 const SWAP_STATUS={ACTIVE:'Đang áp dụng',DELETED:'Đã xóa'},SWAP_TONES={'Đang áp dụng':'green','Đã xóa':'neutral'};
 const SWAP_ACTION={CREATE:'Tạo mới',UPDATE:'Sửa',DELETE:'Xóa đăng ký'};
 // AC-04 (tạo / sửa): Nghỉ phép, Công tác, OT, Về sớm. AC-07 (xóa đăng ký): + Quên chấm công, Bổ sung chấm công.
 // The Mock has no separate "Về sớm" request kind; early leave is a computed column only (BA gap).
 const SAVE_KINDS=['leave','trip','ot'],DELETE_KINDS=['leave','trip','ot','forgot','supplement'];
 const OPEN_REQ=['Chờ duyệt','Đã duyệt','Chờ xác nhận','Đã xác nhận'];
 const typeName=code=>representative(code)?.name||code;
 const hoursText=h=>h==null?'chưa có lịch':(Math.round(h*100)/100)+'h';
 function typeStandard(code,date){if(!date)return null;const v=resolveType(code,date);if(!v)return null;const s=OPS()?.standardFor(v.standard_calendar_code,date);return s?{hours:s.hours,calendar:v.standard_calendar_code}:null}
 // AC-02: option label shows the original standard hours of both dates.
 const swapTypeOptions=(r={})=>codes().map(representative).filter(v=>['ACTIVE','SCHEDULED'].includes(v.status)).map(v=>{const a=typeStandard(v.code,r.off_date),b=typeStandard(v.code,r.work_date);const parts=[];if(r.off_date)parts.push('Nghỉ bù '+dmy(r.off_date).slice(0,5)+': '+hoursText(a?.hours));if(r.work_date)parts.push('Làm bù '+dmy(r.work_date).slice(0,5)+': '+hoursText(b?.hours));return {value:v.code,label:v.code+' · '+v.name+' · '+v.company_ids.map(companyLabel).join(', ')+(parts.length?' — '+parts.join(' · '):'')}});
 const swapLocked=s=>{const l=lockDate();return Boolean(l&&[s.off_date,s.work_date].some(d=>d&&d<=l))};
 function validateSwap(d,id){const e={},name=String(d.name||'').trim(),types=d.shift_type_codes||[];
  if(!name)e.name='Vui lòng nhập Tên đợt hoán đổi.';else if(name.length>200)e.name='Tên đợt hoán đổi tối đa 200 ký tự.';
  if(d.note&&String(d.note).length>500)e.note='Ghi chú tối đa 500 ký tự.';
  if(!d.off_date)e.off_date='Vui lòng chọn Ngày nghỉ bù.';if(!d.work_date)e.work_date='Vui lòng chọn Ngày làm bù.';
  if(!types.length)e.shift_type_codes='Chọn ít nhất 1 Loại ca áp dụng.';else{const bad=types.filter(c=>!['ACTIVE','SCHEDULED'].includes(typeStatus(c)));if(bad.length)e.shift_type_codes='Loại ca không còn hoạt động: '+bad.join(', ')+'.'}
  const unknown=(d.exceptions||[]).filter(c=>!OPS()?.employee(c));if(unknown.length)e.exceptions='Không tìm thấy nhân sự: '+unknown.join(', ')+'.';
  if(e.off_date||e.work_date)return e;
  if(d.off_date===d.work_date){e.work_date='Ngày làm bù phải khác Ngày nghỉ bù.';return e}
  const L={off_date:'Ngày nghỉ bù',work_date:'Ngày làm bù'},l=lockDate();
  for(const k of ['off_date','work_date']){const h=state.holidays.find(x=>d[k]>=x.from&&d[k]<=x.to);
   if(h)e[k]=L[k]+' '+dmy(d[k])+' trùng Ngày Lễ '+h.name+' ('+h.code+'). Hoán đổi không tạo hoặc thay thế ngày Lễ.';
   else if(l&&d[k]<=l)e[k]=L[k]+' '+dmy(d[k])+' thuộc kỳ công đã khóa sổ (đến '+dmy(l)+').'}
  // BR-03: every selected Loại ca (its own company scope and calendar): Nghỉ bù > 0h, Làm bù = 0h.
  if(types.length&&!e.shift_type_codes){const m=[];for(const c of types){const a=typeStandard(c,d.off_date),b=typeStandard(c,d.work_date);
   if(!a)m.push(typeName(c)+' chưa có phiên bản / Lịch công chuẩn hiệu lực ngày '+dmy(d.off_date)+'.');else if(!(a.hours>0))m.push('Ngày nghỉ bù '+dmy(d.off_date)+' không phải ngày làm việc (yêu cầu Công chuẩn > 0h; '+typeName(c)+' đang là 0h).');
   if(!b)m.push(typeName(c)+' chưa có phiên bản / Lịch công chuẩn hiệu lực ngày '+dmy(d.work_date)+'.');else if(b.hours>0)m.push('Ngày làm bù '+dmy(d.work_date)+' không phải ngày nghỉ (yêu cầu Công chuẩn = 0h; '+typeName(c)+' đang là '+hoursText(b.hours)+').')}
   if(m.length)e.shift_type_codes=m.join(' ')}
  // AC-03: no overlap with another Đang áp dụng swap sharing a Loại ca.
  if(!e.off_date&&!e.work_date&&!e.shift_type_codes){const dates=[d.off_date,d.work_date];const o=state.swaps.find(s=>s.id!==id&&s.status==='ACTIVE'&&s.shift_type_codes.some(c=>types.includes(c))&&[s.off_date,s.work_date].some(x=>dates.includes(x)));
   if(o){const k=[o.off_date,o.work_date].includes(d.off_date)?'off_date':'work_date';e[k]='Chồng lấn với đợt hoán đổi đang áp dụng "'+o.name+'" ('+dmy(o.off_date)+' ↔ '+dmy(o.work_date)+') có cùng Loại ca.'}}
  return e}
 const swapPick=d=>({name:String(d.name).trim(),off_date:d.off_date,work_date:d.work_date,shift_type_codes:[...(d.shift_type_codes||[])],exceptions:[...new Set(d.exceptions||[])],note:String(d.note||'')});
 // Affected employees = Loại ca at that date − ngoại lệ (BR-02), evaluated now.
 const population=(s,date)=>(OPS()?.employeesByShiftTypes(s.shift_type_codes||[],date)||[]).filter(c=>!(s.exceptions||[]).includes(c));
 function swapConflicts(s,kinds){const O=OPS();if(!O)return [];const out=[];
  for(const date of [s.off_date,s.work_date]){const pop=new Set(population(s,date));for(const k of kinds)for(const r of O.requests(k))if(pop.has(r.employee_code)&&OPEN_REQ.includes(r.status)&&(r.date?r.date===date:date>=r.from_date&&date<=r.to_date))
   out.push({id:r.id+'@'+date,request_id:r.id,employee_code:r.employee_code,employee_name:r.employee_name,employee:r.employee_code+' · '+r.employee_name,kind:k,kind_label:O.KIND[k],date,day_role:date===s.off_date?'Ngày nghỉ bù':'Ngày làm bù',status:r.status,leave_type:r.leave_type||null})}
  return out}
 function notifyConflicts(s,conflicts,deleting){const O=OPS();if(!O)return 0;let n=0;const by=new Map();for(const c of conflicts){if(!by.has(c.employee_code))by.set(c.employee_code,[]);by.get(c.employee_code).push(c)}
  for(const [emp,list] of by){const mgr=O.employee(emp)?.direct_manager,leaveOff=list.some(c=>c.kind==='leave'&&c.day_role==='Ngày nghỉ bù'&&c.status==='Đã duyệt');
   const text=(deleting?'Đợt hoán đổi "'+s.name+'" đã bị xóa đăng ký; lịch gốc được khôi phục khi Tính công. ':'Đợt hoán đổi "'+s.name+'" ('+dmy(s.off_date)+' nghỉ bù ↔ '+dmy(s.work_date)+' làm bù) ảnh hưởng đơn của bạn. ')+'Đơn: '+list.map(c=>c.request_id+' ('+c.kind_label+', '+dmy(c.date)+')').join(', ')+'. Vui lòng chủ động hủy hoặc điều chỉnh.'+(leaveOff?' Hủy Đơn Nghỉ phép đã duyệt rơi vào Ngày nghỉ bù để hoàn lại quỹ phép năm.':'');
   if(O.notify('NTF-SWAP',{audience:'Nhân viên '+emp+(mgr?', Quản lý trực tiếp '+mgr:'')+(deleting?', C&B':''),dedup:'swap:'+s.id+':'+s.history.length+':'+emp,text,link:'#/apps/attendance/holidays'}))n++}
  return n}
 const remindFor=dates=>dates.filter(Boolean).filter(d=>d<=today()).sort();
 function saveSwap(d,{confirm=false}={}){guardEdit();const old=d.id?state.swaps.find(s=>s.id===d.id):null;if(d.id&&!old)throw fail('Không tìm thấy đợt hoán đổi.');
  if(old&&old.status!=='ACTIVE')throw fail('Đợt hoán đổi đã xóa đăng ký; chỉ xem.');if(old&&swapLocked(old))throw fail('Đợt hoán đổi có ngày thuộc kỳ công đã khóa sổ; chỉ xem.');
  const e=validateSwap(d,d.id);if(Object.keys(e).length)throw fail('Kiểm tra các trường chưa hợp lệ trước khi lưu.',e);
  const next=swapPick(d),conflicts=swapConflicts(next,SAVE_KINDS);
  if(conflicts.length&&!confirm)throw Object.assign(fail('Có '+conflicts.length+' đơn từ đã tạo rơi vào Ngày nghỉ bù / Ngày làm bù.'),{soft:true,conflicts});
  const before=old?[old.off_date,old.work_date]:[];let s;const at=now(),warning=conflicts.length?'Xác nhận vẫn lưu · '+conflicts.length+' đơn bị ảnh hưởng':'Không có đơn bị ảnh hưởng';
  if(old){s=old;const changes=diff(old,next);Object.assign(s,next,{updated_by:actor(),updated_at:at});s.history.unshift({at,by:actor(),action:'UPDATE',changes,warning})}
  else{s={id:'SW-'+(++seq),...next,status:'ACTIVE',created_by:actor(),created_at:at,updated_by:actor(),updated_at:at};s.history=[{at,by:actor(),action:'CREATE',changes:'',warning}];state.swaps.push(s)}
  audit({action:old?'UPDATE_SWAP':'CREATE_SWAP',swap:s.id,warning});const notified=notifyConflicts(s,conflicts,false);
  return {...clone(s),conflicts,notified,remind:[...new Set(remindFor([s.off_date,s.work_date,...before]))]}}
 function swapDeleteCheck(id){guardEdit();const s=state.swaps.find(x=>x.id===id);if(!s)throw fail('Không tìm thấy đợt hoán đổi.');if(s.status!=='ACTIVE')throw fail('Đợt hoán đổi đã xóa đăng ký.');if(swapLocked(s))throw fail('Đợt hoán đổi có ngày thuộc kỳ công đã khóa sổ; không thể xóa đăng ký.');return swapConflicts(s,DELETE_KINDS)}
 function deleteSwap(id,{confirm=false}={}){const conflicts=swapDeleteCheck(id),s=state.swaps.find(x=>x.id===id);
  if(conflicts.length&&!confirm)throw Object.assign(fail('Có '+conflicts.length+' đơn từ phát sinh trong 2 ngày hoán đổi.'),{soft:true,conflicts});
  const at=now(),warning=conflicts.length?'Xác nhận xóa đăng ký · '+conflicts.length+' đơn bị ảnh hưởng':'Không có đơn bị ảnh hưởng';
  s.status='DELETED';s.deleted_by=actor();s.deleted_at=at;s.updated_by=actor();s.updated_at=at;s.history.unshift({at,by:actor(),action:'DELETE',changes:'Trạng thái: Đang áp dụng → Đã xóa',warning});
  audit({action:'DELETE_SWAP',swap:id,warning});const notified=notifyConflicts(s,conflicts,true);return {...clone(s),conflicts,notified,remind:remindFor([s.off_date,s.work_date])}}
 const swapRow=s=>({id:s.id,name:s.name,off_date:s.off_date,work_date:s.work_date,shift_type_codes:[...s.shift_type_codes],types_label:s.shift_type_codes.map(typeName).join(', '),exceptions_count:(s.exceptions||[]).length,status:SWAP_STATUS[s.status],raw_status:s.status,locked:swapLocked(s),note:s.note,years:[...new Set([s.off_date.slice(0,4),s.work_date.slice(0,4)])],created_by:s.created_by,created_at:s.created_at,updated_by:s.updated_by,updated_at:s.updated_at});
 const listSwaps=()=>{guardView();return state.swaps.map(swapRow).sort((a,b)=>b.off_date.localeCompare(a.off_date))};
 const swap=id=>{const s=state.swaps.find(x=>x.id===id);return s?{...clone(s),...swapRow(s)}:null};
 const swapHistory=id=>(state.swaps.find(x=>x.id===id)?.history||[]).map((h,i)=>({id:id+'#'+i,...h,action_label:SWAP_ACTION[h.action]||h.action}));
 // Engine lookup (BR-01/BR-02): day-specific layer; ignores Đã xóa; exceptions keep the original calendar.
 const engineSwap=(date,typeCode,emp)=>{const s=state.swaps.find(s=>s.status==='ACTIVE'&&(s.off_date===date||s.work_date===date)&&s.shift_type_codes.includes(typeCode)&&!(s.exceptions||[]).includes(emp));return s?{id:s.id,name:s.name,role:s.off_date===date?'OFF':'WORK',pair:s.off_date===date?s.work_date:s.off_date}:null};
 const swapYears=()=>[...new Set(state.swaps.flatMap(s=>[s.off_date.slice(0,4),s.work_date.slice(0,4)]))].sort().reverse();

 /* ---------- Chính sách tính công: read-only view of the owners (D01) ---------- */
 const PRIORITY=[['LOCKED / MANUAL_OVERRIDE','Dữ liệu chấm công (khóa công, sửa tay)'],['Xác lập ca: Đơn Thay thế ca cá nhân → Hoán đổi ngày làm việc tập thể → Ca tạm → Phân ca → Ca chính','Đơn Thay thế ca · Ngày lễ & Làm bù · Điều chỉnh ca · Phân ca'],['Thai sản (TS)','Thai sản, con nhỏ'],['Ngày Lễ / Tết','Ngày Lễ / Tết'],['Nghỉ phép hưởng lương (P, PĐX, B, CĐ, BHXH, Nghỉ bù)','Nghỉ phép'],['Miễn chấm công / Công tác','Lịch công chuẩn · Công tác'],['Nghỉ không lương (KL)','Nghỉ phép'],['Log máy + Bổ sung / Quên chấm công','Dữ liệu máy chấm công · Quên / Bổ sung chấm công'],['Con nhỏ 1h / Về sớm','Thai sản, con nhỏ'],['Thiết lập giờ chấm công','Ca làm việc · Loại ca']];
 const priority=()=>{guardView();return PRIORITY.map(([rule,owner],i)=>({id:'P'+(i+1),order:i+1,rule,owner}))};
 function policyRows(date){guardView();const d=date||today();return codes().map(code=>{const v=resolveType(code,d);if(!v)return null;return {id:code,code,name:v.name,version:'v'+v.version,effective_date:v.effective_date,calendar:calendarName(v.standard_calendar_code),interval:intervalLabel(v),late:'Dải đi trễ / về sớm theo block '+intervalLabel(v),ot_day:otSummary(v),ot_weekend:(v.min_day_ot_weekend?'≥'+v.min_day_ot_weekend+(v.min_day_ot_weekend_unit==='HOURS'?'h':'p'):'Không chặn ngưỡng'),ot_holiday:(v.min_day_ot_holiday?'≥'+v.min_day_ot_holiday+(v.min_day_ot_holiday_unit==='HOURS'?'h':'p'):'Không chặn ngưỡng'),ot_night:nightSummary(v),leave:v.monthly_leave_hours+'h / tháng',shifts:state.shifts.filter(s=>s.shift_type_code===code&&s.status==='ACTIVE').length}}).filter(Boolean)}

 /* ---------- Chuyên cần (sample, never money) ---------- */
 const listDiligence=()=>{guardView();return state.diligence.map(p=>({...clone(p),scope_label:p.shift_type_codes.join(', '),unit_label:p.absence_unit==='HOURS'?'Giờ':'Ngày (8h/ngày)',status_label:'Dữ liệu mẫu',tiers_label:p.tiers.length+' mức'}))};
 // Both conditions must hold; otherwise the lower tier applies (UC01). Comparison operator "≤" is the documented reading.
 function evaluate(id,absenceHours,lateCount){const p=state.diligence.find(x=>x.id===id);if(!p)throw fail('Không tìm thấy chính sách.');const absence=p.absence_unit==='DAYS'?Math.round(absenceHours/8*100)/100:absenceHours;const tiers=[...p.tiers].sort((a,b)=>b.amount-a.amount);const hit=tiers.find(t=>absence<=t.absence&&lateCount<=t.late);
  const unit=p.absence_unit==='DAYS'?' ngày':'h';return {amount:hit?hit.amount:0,absence,late:lateCount,reason:hit?`B+KL+PĐX ${absence}${unit} ≤ ${hit.absence}${unit} và trễ ${lateCount} ≤ ${hit.late} lần`:`Vượt mức thấp nhất (${tiers.at(-1).absence}${unit} / ${tiers.at(-1).late} lần)`,policy:p.code}}
 function trial(id,period){guardView();const p=state.diligence.find(x=>x.id===id);if(!p)return [];const O=OPS();if(!O)return [];let rows=[];try{rows=O.summary(period||O.currentPeriod().id)}catch{return []}
  return rows.filter(r=>{const e=O.employee(r.employee_code);const sh=e?.main_shift&&engineShift(e.main_shift);return sh&&p.shift_type_codes.includes(sh.type)}).map(r=>{const abs=Math.round(((r.leave_b||0)+(r.kl_hours||0)+(r.leave_pdx||0))*100)/100,res=evaluate(id,abs,r.late_count||0);return {id:r.employee_code,employee_code:r.employee_code,employee_name:r.employee_name,team_name:r.team_name,absence_hours:abs,absence:res.absence,late_count:r.late_count||0,amount:res.amount,reason:res.reason,summary_status:r.summary_status}})}

 /* ---------- Calendar integration (Lịch công chuẩn "Loại ca liên kết") ---------- */
 const CAL_STATUS={ACTIVE:'Đang áp dụng',SCHEDULED:'Chờ hiệu lực',INACTIVE:'Ngừng dùng',DRAFT:'Nháp',EXPIRED:'Hết hiệu lực'};
 const linkedForCalendar=calendarCode=>codes().map(representative).filter(v=>v.standard_calendar_code===calendarCode).flatMap(v=>(v.company_ids.includes('ALL')?['ALL']:v.company_ids).map(company=>({code:v.code,name:v.name,company,calendar:v.standard_calendar_code,shifts:state.shifts.filter(s=>s.shift_type_code===v.code).length,status:CAL_STATUS[v.status]})));

 reset();
 return Object.freeze({reset,canEdit,canView,lockDate,companyLabel,companyOptions:()=>[{value:'ALL',label:'Toàn tập đoàn'},...COMPANIES().map(c=>({value:c.value,label:c.label}))],
  ST_STATUS,ST_TONES,SHIFT_STATUS,POLICY_DEFAULTS:clone(policyDefaults),
  listTypes,typeVersion,typeVersions,typeHistory,representative:code=>clone(representative(code)),validateType,createType,updateType,upgradeType,publishType,removeVersion,deactivateType,reactivateType,calendarOptions,calendarName,resolveType:(c,d)=>clone(resolveType(c,d)),typeOptions:(all=false)=>codes().map(representative).filter(v=>all||['ACTIVE','SCHEDULED'].includes(v.status)).map(v=>({value:v.code,label:v.code+' · '+v.name})),
  listShifts,getShift,validateShift,createShift,updateShift,setShiftStatus,deleteShift,hoursOf,ranges,
  listHolidays,holiday:id=>clone(state.holidays.find(h=>h.id===id)),validateHoliday,saveHoliday,deleteHoliday,
  priority,policyRows,listDiligence,diligence:id=>clone(state.diligence.find(p=>p.id===id)),evaluate,trial,
  SWAP_STATUS,SWAP_TONES,listSwaps,swap,swapHistory,swapYears,swapTypeOptions,validateSwap,saveSwap,swapDeleteCheck,deleteSwap,swapConflicts:(d,mode)=>swapConflicts(swapPick({name:'',...d}),mode==='delete'?DELETE_KINDS:SAVE_KINDS),swapPopulation:(d,date)=>population(d,date),typeStandard,engineSwap,
  engineShiftType,engineShift,engineShifts,engineHoliday,linkedForCalendar,audit:()=>clone(state.audit),promote});
})();
