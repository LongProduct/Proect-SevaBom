/* HRM · Chấm công · Mock service for 7.3.3–7.3.17 (prototype only; no backend, no API success is simulated).
   Source: SEVAGO_HRM_7.3_Quan_Ly_Cham_Cong.md (Part A + UC-06.1 baseline, UC-04, US-05/07/08, UC-SH-01/02/03).
   Configuration that does not exist in this repository yet (Loại ca, Ca làm việc, Thiết lập chấm công, Ngày lễ)
   is a read-only Mock resolver here; it is not a configuration screen and does not replace those modules.
   Lịch công chuẩn is resolved from the real Phase 01 repository (SEVAGO_ATTENDANCE_CALENDAR_DATA) by code + date. */
window.SEVAGO_ATTENDANCE_OPS=(()=>{
 const CAL=window.SEVAGO_ATTENDANCE_CALENDAR_DATA;
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const pad=n=>String(n).padStart(2,'0');
 const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const addDays=(date,n)=>{const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
 const dayKey=date=>['sun','mon','tue','wed','thu','fri','sat'][new Date(date+'T00:00:00').getDay()];
 const dayLabel=date=>({mon:'Thứ 2',tue:'Thứ 3',wed:'Thứ 4',thu:'Thứ 5',fri:'Thứ 6',sat:'Thứ 7',sun:'Chủ nhật'})[dayKey(date)];
 const hm=s=>{const [h,m]=String(s).split(':').map(Number);return h*60+m};
 const fmtMin=m=>m==null?null:pad(Math.floor(((m%1440)+1440)%1440/60))+':'+pad(((m%60)+60)%60);
 const h2=m=>m==null?null:Math.round(m/60*100)/100; // minutes → hours, 2 decimals (US-07 BR-02)
 // Minutes relative to work_date 00:00 from an ISO datetime 'YYYY-MM-DDTHH:mm[:ss]'.
 const rel=(date,dt)=>{if(!dt)return null;const [d,t]=dt.split('T');const days=Math.round((new Date(d+'T00:00:00')-new Date(date+'T00:00:00'))/864e5);const [h,m,s]=t.split(':').map(Number);return days*1440+h*60+m+(s||0)/60};
 const at=(date,minutes)=>{const d=addDays(date,Math.floor(minutes/1440));const r=((minutes%1440)+1440)%1440;return d+'T'+pad(Math.floor(r/60))+':'+pad(Math.floor(r%60))};
 const overlap=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]));
 const sumOverlap=(segs,iv)=>segs.reduce((t,s)=>t+overlap(s,iv),0);
 const minus=(segs,cuts)=>{let out=segs.map(s=>[...s]);for(const c of cuts){const next=[];for(const s of out){if(c[1]<=s[0]||c[0]>=s[1]){next.push(s);continue}if(c[0]>s[0])next.push([s[0],c[0]]);if(c[1]<s[1])next.push([c[1],s[1]])}out=next}return out};
 const len=segs=>segs.reduce((t,s)=>t+s[1]-s[0],0);

 /* ---------- Organisation (6 levels, synthetic) ---------- */
 const ORG={legal:{'PN-HCM':'Pháp nhân Hồ Chí Minh','PN-DN':'Pháp nhân Đà Nẵng'},
  units:[
   {id:'U-VP',legal:'PN-HCM',division:'Khối Văn phòng',department:'Phòng Hành chính Nhân sự',section:'Bộ phận C&B',team:'Nhóm Tiền lương'},
   {id:'U-SXA',legal:'PN-HCM',division:'Khối Sản xuất',department:'Phòng Kỹ thuật Chế tác',section:'Xưởng Đúc',team:'Tổ SX A'},
   {id:'U-SXB',legal:'PN-HCM',division:'Khối Sản xuất',department:'Phòng Kỹ thuật Chế tác',section:'Xưởng Nguội',team:'Tổ SX B'},
   {id:'U-BV',legal:'PN-DN',division:'Khối Bảo vệ',department:'Phòng An ninh',section:'Bộ phận Bảo vệ',team:'Tổ Bảo vệ'}]};
 const unit=id=>ORG.units.find(u=>u.id===id);
 const E=(code,name,unitId,position,shift,extra={})=>({code,name,unit:unitId,position,main_shift:shift,join_date:'2025-01-02',resign_date:null,gender:'',...extra});
 const EMPLOYEES=[
  E('NV001','Nguyễn Minh Anh','U-VP','Chuyên viên C&B','HC-VP',{direct_manager:'NV003'}),
  E('NV002','Trần Thu Hà','U-VP','Chuyên viên Tuyển dụng','HC-VP',{direct_manager:'NV003'}),
  E('NV003','Lê Quốc Bảo','U-VP','Trưởng phòng Nhân sự','HC-VP',{role:'manager',org_level:'department'}),
  E('NV004','Phạm Gia Hân','U-VP','Nhân viên Hành chính','HC-VP',{join_date:'2026-12-01',direct_manager:'NV003'}),
  E('NV005','Võ Thanh Tùng','U-SXA','Tổ trưởng SX A','HC-SX',{role:'lead',direct_manager:'NV003'}),
  E('NV006','Đặng Hữu Phước','U-SXA','Công nhân Đúc','HC-SX',{direct_manager:'NV005'}),
  E('NV007','Bùi Ngọc Lan','U-SXA','Công nhân Đúc','HC-SX',{direct_manager:'NV005'}),
  E('NV008','Huỳnh Văn Nam','U-SXB','Công nhân Nguội','HC-SX',{resign_date:'2026-12-10',direct_manager:'NV005'}),
  E('NV009','Đỗ Thị Mai','U-SXB','Công nhân Nguội','HC-SX'),
  E('NV010','Ngô Đức Long','U-BV','Tổ trưởng Bảo vệ','BV-NGAY',{role:'lead'}),
  E('NV011','Trịnh Văn Khoa','U-BV','Nhân viên Bảo vệ','BV-DEM',{direct_manager:'NV010'}),
  E('NV012','Mai Thị Thu','U-SXB','Công nhân Nguội',null,{direct_manager:'NV005'})];
 const BASE_EMPLOYEES=JSON.parse(JSON.stringify(EMPLOYEES));
 // Mock of Danh mục chức vụ (US-05 AC-01: checkboxes Quản lý / Duyệt OT). Source of truth stays the HR module.
 const BASE_POSITIONS={'Trưởng phòng Nhân sự':{is_manager:true,is_ot_approver:true},'Tổ trưởng SX A':{is_manager:true,is_ot_approver:true},'Tổ trưởng Bảo vệ':{is_manager:true,is_ot_approver:false}};
 let POSITIONS=JSON.parse(JSON.stringify(BASE_POSITIONS));
 /* ---------- Fallback Mock configuration (used only when SEVAGO_ATTENDANCE_CONFIG is not loaded) ---------- */
 // Loại ca policy values are Mock until 7.3.13 exists: late grace (D07) and rounding (D06) are not confirmed.
 const SHIFT_TYPES=[
  {code:'LCA-VP-01',name:'Loại ca Văn phòng',calendar:'LC-VP01',late_grace_seconds:59,late_round_minutes:15,ot_round_minutes:15,ot_min_minutes:30,ot_night:true,ot_noon:false},
  {code:'LCA-SX-01',name:'Loại ca Sản xuất hành chính',calendar:'LC-SX01',late_grace_seconds:59,late_round_minutes:15,ot_round_minutes:15,ot_min_minutes:30,ot_night:true,ot_noon:false},
  {code:'LCA-BV-01',name:'Loại ca Bảo vệ 12h',calendar:'LC-BV01',late_grace_seconds:59,late_round_minutes:15,ot_round_minutes:15,ot_min_minutes:30,ot_night:true,ot_noon:false}];
 const SHIFTS=[
  {code:'HC-VP',name:'Hành chính Văn phòng',type:'LCA-VP-01',start:'08:00',end:'17:00',breaks:[['12:00','13:00']],overnight:false},
  {code:'HC-SX',name:'Hành chính Sản xuất',type:'LCA-SX-01',start:'07:30',end:'16:30',breaks:[['11:30','12:30']],overnight:false},
  {code:'SX-CA2',name:'Sản xuất ca 2',type:'LCA-SX-01',start:'13:30',end:'22:30',breaks:[['17:30','18:30']],overnight:false},
  {code:'BV-NGAY',name:'Bảo vệ ngày',type:'LCA-BV-01',start:'07:00',end:'19:00',breaks:[],overnight:false},
  {code:'BV-DEM',name:'Bảo vệ đêm',type:'LCA-BV-01',start:'19:00',end:'07:00',breaks:[],overnight:true}];
 // Holiday catalog (7.3.16) is not implemented in this repo: Mock rows only for engine checks.
 const HOLIDAYS=[{code:'LE-2027-01',name:'Tết Dương lịch 2027',from:'2027-01-01',to:'2027-01-01',duty_types:['LCA-BV-01']}];
  // Configuration owner: SEVAGO_ATTENDANCE_CONFIG (Loại ca versions by date, Ca làm việc, Ngày Lễ/Tết). Local Mock rows are a fallback only.
 const CFG=()=>window.SEVAGO_ATTENDANCE_CONFIG;
 const shift=code=>CFG()?CFG().engineShift(code):SHIFTS.find(s=>s.code===code)||null;
 const shiftType=(code,date)=>CFG()?CFG().engineShiftType(code,date):SHIFT_TYPES.find(s=>s.code===code)||null;
 const holidayOn=date=>CFG()?CFG().engineHoliday(date):HOLIDAYS.find(h=>date>=h.from&&date<=h.to)||null;
 /* Payroll periods (Mock): 25th → 24th. Status names from US-07 Khóa & Mở khóa. */
 const PERIOD_STATUS=['Chưa áp dụng','Đang áp dụng','Đã Chốt công','Đã tính lương','Mở lại','Đã Khóa'];
 const OPEN=new Set(['Đang áp dụng','Mở lại']);
 /* Standard calendar resolver: version by stable code + work date (never the current version only). */
 function calendarVersion(code,date){return CAL.versions(code).filter(v=>!['CANCELLED'].includes(v.status)&&v.effective_date<=date).sort((a,b)=>b.effective_date.localeCompare(a.effective_date))[0]||null}
 // n-th occurrence of the weekday inside the payroll period and how many times it occurs (4 or 5).
 function occurrence(date,periodStart,periodEnd){const k=dayKey(date);let n=0,total=0;for(let d=periodStart;d<=periodEnd;d=addDays(d,1))if(dayKey(d)===k){total++;if(d<=date)n++}return {n,total}}
 function standardFor(code,date,period){const v=calendarVersion(code,date);if(!v)return null;const k=dayKey(date);let hours=Number(v[k+'_hours']);const rule=v.is_rotating&&(v.rotation_rules||[]).find(r=>r.day===k);if(rule&&period){const o=occurrence(date,period.start,period.end);const weeks=o.total>=5?rule.active_weeks_5:rule.active_weeks_4;hours=weeks.includes(o.n)?Number(rule.rotating_hours):0}return {hours,exempt:Boolean(v[k+'_exempt'])&&hours>0,version:v.calendar_code+' V'+v.version}}

 /* ---------- State ---------- */
 let state,seq,todayOverride=null,failNext=false;
 const today=()=>todayOverride||iso(new Date());
 function seed(){
  const periods=[{id:'2026-11',name:'Kỳ lương 11/2026',start:'2026-10-25',end:'2026-11-24',status:'Đã Chốt công'},{id:'2026-12',name:'Kỳ lương 12/2026',start:'2026-11-25',end:'2026-12-24',status:'Đang áp dụng'},{id:'2027-01',name:'Kỳ lương 01/2027',start:'2026-12-25',end:'2027-01-24',status:'Chưa áp dụng'}].map(p=>({...p,history:[]}));
  const devices=[{code:'MCC-01',name:'MCC Cửa chính HCM',location:'Pháp nhân Hồ Chí Minh',sync_enabled:true,last_sync:'2026-12-22T07:55:00'},{code:'MCC-02',name:'MCC Xưởng Đúc',location:'Pháp nhân Hồ Chí Minh',sync_enabled:true,last_sync:'2026-12-22T07:50:00'},{code:'MCC-03',name:'MCC Cổng Đà Nẵng',location:'Pháp nhân Đà Nẵng',sync_enabled:true,last_sync:'2026-12-22T07:40:00'},{code:'MCC-04',name:'MCC Kho cũ',location:'Pháp nhân Hồ Chí Minh',sync_enabled:false,last_sync:'2026-10-01T08:00:00'}];
  const s={periods,devices,logs:[],requests:[],transfers:[],rosters:[],managers:[],rows:{},audit:[],notifications:[],jobs:new Set()};
  // Deterministic punches for Kỳ 12/2026 up to 2026-12-22 (Mock). Variations exercise UC-06.1 cases.
  let n=0;const punch=(emp,dt,device)=>dt.slice(0,10)<='2026-12-22'&&s.logs.push({log_id:++n,punch_time:dt+':00',employee_code:emp,device_code:device,created_at:dt+':05'});
  const dev=e=>e.unit==='U-BV'?'MCC-03':e.unit==='U-VP'?'MCC-01':'MCC-02';
  for(let d='2026-11-25';d<='2026-12-22';d=addDays(d,1)){
   for(const e of EMPLOYEES){if(d<e.join_date||(e.resign_date&&d>e.resign_date))continue;const sh=shift(e.code==='NV007'&&d>='2026-12-21'&&d<='2026-12-24'?'SX-CA2':e.main_shift);if(!sh)continue;const ty=shiftType(sh.type,d);if(!ty)continue;const st=standardFor(ty.calendar,d,periods[1]);if(!st||st.hours===0)continue;
    const h=(e.code.charCodeAt(4)+Number(d.slice(8)))%11,start=hm(sh.start),end=sh.overnight?hm(sh.end)+1440:hm(sh.end);
    if(e.code==='NV007'&&d==='2026-12-15')continue; // absent, no request → KL
    let inn=start-10-h,out=end+5+h;
    if(e.code==='NV002'&&d==='2026-12-16')inn=start+20; // late 20 minutes
    if(e.code==='NV006'&&d==='2026-12-17')out=null; // missing Out → Quên chấm công
    if(e.code==='NV009'&&d==='2026-12-18')out=end-60; // leaves early without request
    if(e.code==='NV006'&&d==='2026-12-19')out=end+120; // stays late (OT with approved request)
    if(e.code==='NV006'&&d==='2026-12-11')continue; // full-day KL leave, no punches
    if(e.code==='NV001'&&d==='2026-12-15')continue; // supplement ACTUAL_HOURS case uses requests only
    punch(e.code,at(d,inn),dev(e));if(e.code==='NV001'&&d==='2026-12-02')punch(e.code,at(d,inn+20),dev(e));if(out!=null)punch(e.code,at(d,out),dev(e))}}
  punch('NV999','2026-12-22T07:58','MCC-01'); // UC-04 E2: ID not mapped to an employee
  const R=(kind,o)=>s.requests.push({id:kind+'-'+String(s.requests.length+1).padStart(3,'0'),kind,status:'Đã duyệt',source:'Thủ công',created_by:'C&B Admin',created_at:'2026-12-01T09:00:00',note:'',...o});
  R('leave',{employee_code:'NV003',leave_type:'P',from_date:'2026-12-09',to_date:'2026-12-09',full_day:true});
  R('leave',{employee_code:'NV002',leave_type:'P',from_date:'2026-12-10',to_date:'2026-12-10',full_day:false,start:'2026-12-10T08:00',end:'2026-12-10T12:00'});
  R('leave',{employee_code:'NV006',leave_type:'KL',from_date:'2026-12-11',to_date:'2026-12-11',full_day:true});
  R('leave',{employee_code:'NV009',leave_type:'B',from_date:'2026-12-12',to_date:'2026-12-12',full_day:true,status:'Chờ duyệt'});
  R('trip',{employee_code:'NV001',trip_type:'NORMAL',date:'2026-12-08',full_day:true});
  R('trip',{employee_code:'NV005',trip_type:'SPECIAL',date:'2026-12-14',full_day:false,start:'2026-12-14T13:00',end:'2026-12-14T19:00'});
  R('ot',{employee_code:'NV006',ot_type:'Tăng ca chiều',date:'2026-12-19',start:'2026-12-19T16:30',end:'2026-12-19T18:30',hours:2,approver:'NV005',status:'Đã xác nhận'});
  R('ot',{employee_code:'NV007',ot_type:'Tăng ca chiều',date:'2026-12-19',start:'2026-12-19T16:30',end:'2026-12-19T18:30',hours:2,approver:'NV005',status:'Chờ xác nhận'});
  R('forgot',{employee_code:'NV006',date:'2026-12-17',missing:'OUT',check_in:null,check_out:'2026-12-17T16:35',reason:'Quên quẹt thẻ khi ra về',status:'Chờ duyệt'});
  R('supplement',{employee_code:'NV001',date:'2026-12-15',supplement_type:'ACTUAL_HOURS',check_in:'2026-12-15T09:00',check_out:'2026-12-15T15:00',reason:'Làm việc tại chi nhánh không có máy chấm công'});
  R('maternity',{employee_code:'NV009',regime:'CON_NHO',from_date:'2026-12-01',to_date:'2027-05-31'});
  s.transfers.push({id:'DC-001',transfer_type:'TEMPORARY',employee_code:'NV007',shift_code:'SX-CA2',effective_start_date:'2026-12-21',effective_end_date:'2026-12-24',reason_note:'Tăng viện ca 2',status:'APPROVED',source_type:'MANUAL',created_by:'NV005',created_at:'2026-12-20T10:00:00'});
  s.rosters.push({id:'BPC-001',code:'BPC-BV-2026W51',name:'Phân ca Bảo vệ tuần 51',week_start:'2026-12-14',unit:'U-BV',status:'PUBLISHED',cells:{NV010:{},NV011:{}},published_at:'2026-12-12T16:00:00',published_by:'NV010',created_by:'NV010',updated_at:'2026-12-12T16:00:00'});
  for(let i=0;i<7;i++){const d=addDays('2026-12-14',i);s.rosters[0].cells.NV010[d]='BV-NGAY';s.rosters[0].cells.NV011[d]=i===6?'':'BV-DEM'}
  s.rosters.push({id:'BPC-002',code:'BPC-BV-2026W52',name:'Phân ca Bảo vệ tuần 52',week_start:'2026-12-21',unit:'U-BV',status:'DRAFT',cells:{NV010:{},NV011:{}},created_by:'NV010',updated_at:'2026-12-19T16:00:00'});
  for(let i=0;i<7;i++){const d=addDays('2026-12-21',i);s.rosters[1].cells.NV010[d]=i<6?'BV-NGAY':'';s.rosters[1].cells.NV011[d]=i<6?'BV-DEM':''}
  // US-05: auto links from position hierarchy; one manual override.
  // US-05: automatic links come from the HR profile (direct_manager, recursive); manual data below is preserved.
  s.mgr={};s.assign=[{manager:'NV005',employee:'NV009',reason:'Tổ SX B tạm do Tổ trưởng SX A phụ trách',by:'C&B Admin',at:'2026-12-01T09:00:00'}];
  s.manualManagers=[{code:'NV001',ot_required:false,reason:'Ủy quyền đăng ký OT hộ Tổ Bảo vệ',by:'C&B Admin',at:'2026-12-01T09:00:00',assign:['NV011']}];
  return s}
 function reset(){CFG()?.reset?.();EMPLOYEES.splice(0,EMPLOYEES.length,...JSON.parse(JSON.stringify(BASE_EMPLOYEES)));POSITIONS=JSON.parse(JSON.stringify(BASE_POSITIONS));state=seed();seedManagers();seq=1000;todayOverride=null;failNext=false;recalcAll()}

 /* ---------- Effective shift: Ca tạm → Phân ca (published) → Ca chính (UC-06.1 B3) ---------- */
 const employee=code=>EMPLOYEES.find(e=>e.code===code)||null;
 const periodOf=date=>state.periods.find(p=>date>=p.start&&date<=p.end)||null;
 function effectiveShift(code,date){
  const temp=state.transfers.filter(t=>t.employee_code===code&&t.transfer_type==='TEMPORARY'&&t.status==='APPROVED'&&date>=t.effective_start_date&&(!t.effective_end_date||date<=t.effective_end_date)).sort((a,b)=>b.created_at.localeCompare(a.created_at))[0];
  if(temp)return {code:temp.shift_code,source:'Ca tạm',ref:temp.id};
  const roster=state.rosters.find(r=>['PUBLISHED','ACTIVE','EXPIRED'].includes(r.status)&&r.cells[code]&&date in r.cells[code]);
  if(roster){const c=roster.cells[code][date];return c?{code:c,source:'Phân ca',ref:roster.code}:{code:null,source:'Phân ca',ref:roster.code,off:true}}
  const perm=state.transfers.filter(t=>t.employee_code===code&&t.transfer_type==='PERMANENT'&&['APPROVED','COMPLETED'].includes(t.status)&&date>=t.effective_start_date).sort((a,b)=>b.effective_start_date.localeCompare(a.effective_start_date))[0];
  if(perm)return {code:perm.shift_code,source:'Ca chính',ref:perm.id};
  const e=employee(code);return e?.main_shift?{code:e.main_shift,source:'Ca chính'}:null}
 function swapFor(code,date,eff){
  const p=state.requests.find(r=>r.kind==='shift_swap'&&r.employee_code===code&&r.status==='Đã duyệt'&&(r.from_date===date||r.replacement_date===date));
  if(p)return {kind:'personal',role:p.from_date===date?'OFF':'WORK',pair:p.from_date===date?p.replacement_date:p.from_date,ref:p.id,badge:'Thay thế ca'};
  const c0=eff?.code||employee(code)?.main_shift,t=c0&&shift(c0)?.type,c=t&&CFG()?.engineSwap?.(date,t,code);
  return c?{kind:'collective',role:c.role,pair:c.pair,ref:c.id,name:c.name,badge:c.role==='OFF'?'Nghỉ bù':'Làm bù'}:null}
 // 7.3.18 BR-02: evaluated at calculation time (new hires and shift-type moves are covered automatically).
 function employeesByShiftTypes(types,date){return EMPLOYEES.filter(e=>date>=e.join_date&&!(e.resign_date&&date>e.resign_date)).filter(e=>{const eff=effectiveShift(e.code,date),c=eff?.code||e.main_shift,t=c&&shift(c)?.type;return Boolean(t&&types.includes(t))}).map(e=>e.code)}
 const swapNotice=(c,x,code)=>{const sw=code&&CFG()?.engineSwap?.(x,shift(code)?.type,c);return sw?`${c} · ${x.split('-').reverse().join('/')}: thuộc đợt hoán đổi "${sw.name}" (${sw.role==='OFF'?'Ngày nghỉ bù':'Ngày làm bù'}); khi tính công Hoán đổi tập thể được ưu tiên.`:null};
 // Khung ca chuẩn hiệu lực: from Start, accumulate standard minutes skipping configured breaks (BR-04).
 function effectiveWindow(sh,stdMin){const start=hm(sh.start);const breaks=sh.breaks.map(([a,b])=>{let x=hm(a),y=hm(b);if(x<start)x+=1440,y+=1440;return [x,y]}).sort((a,b)=>a[0]-b[0]);const segs=[];let t=start,left=stdMin;for(const b of breaks){if(left<=0)break;if(b[0]>t){const take=Math.min(left,b[0]-t);segs.push([t,t+take]);left-=take;t+=take}if(left>0&&t>=b[0]&&t<b[1])t=b[1]}if(left>0)segs.push([t,t+left]);return {segs,breaks,start,end:segs.length?segs[segs.length-1][1]:start}}
 const approved=(kind,code,date)=>state.requests.filter(r=>r.kind===kind&&r.employee_code===code&&['Đã duyệt','Đã xác nhận'].includes(r.status)&&(r.date?r.date===date:date>=r.from_date&&date<=r.to_date));
 const PAID=['P','PĐX','B','CĐ','BHXH','NB'],LEAVE_COL={P:'leave_p','PĐX':'leave_pdx',B:'leave_b','CĐ':'leave_cd',BHXH:'leave_bhxh',NB:'leave_nb'};
 const BLANK=()=>({tc_hours:0,business_trip_hours:0,is_business_trip:false,holiday_hours:0,c_holiday_hours:0,total_work_hours:0,leave_p:0,leave_pdx:0,leave_b:0,leave_cd:0,leave_bhxh:0,leave_ts:0,leave_nb:0,early_leave_hours:0,kl_hours:0,kl_late_hours:0,late_count:0,is_forgot_punch:false,ot_morning:0,ot_noon:0,ot_afternoon:0,ot_night:0,ot_sun:0,ot_sun_night:0,ot_holiday:0,ot_holiday_night:0});
 /* One employee × one work day. Returns null when no row exists (before join / after resign, UC-06.1 E9). */
 function compute(code,date){
  const e=employee(code);if(!e||date<e.join_date||(e.resign_date&&date>e.resign_date))return null;
  const u=unit(e.unit),period=periodOf(date),badges=[],warnings=[];let eff=effectiveShift(code,date);
  // UC-06.1 B3 + 7.3.18: Đơn Thay thế ca cá nhân → Hoán đổi tập thể (Loại ca trừ ngoại lệ, đè Ca tạm / Phân ca cùng Loại ca) → Ca tạm → Phân ca → Ca chính.
  const swap=swapFor(code,date,eff);
  if(swap?.role==='WORK'){const src=effectiveShift(code,swap.pair);const c=src?.code||e.main_shift;if(c)eff={code:c,source:eff?.source||src?.source||'Ca chính',ref:eff?.ref}}
  if(swap)badges.push(swap.badge);
  const base={id:code+'|'+date,employee_code:code,employee_name:e.name,legal_entity:ORG.legal[u.legal],legal_code:u.legal,unit_id:e.unit,division_name:u.division,department_name:u.department,section_name:u.section,team_name:u.team,position_title:e.position,join_date:e.join_date,resign_date:e.resign_date,work_date:date,day_of_week:dayLabel(date),period_id:period?.id||null,check_in:null,check_out:null,applied_badges:badges,no_shift:false,swap_ref:swap?.ref||null,...BLANK()};
  const finish=(r,nature)=>{r.day_nature=nature;r.total_work_hours=Math.round((r.tc_hours+r.business_trip_hours+r.c_holiday_hours)*100)/100;r.warning_note=warnings.join('; ');return r};
  if(!eff||(!eff.code&&!eff.off)){warnings.push('Thiếu phân ca');return finish({...base,applied_shift_code:null,shift_source:null,shift_type_name:null,effective_window:null,standard_hours:null,calendar_version:null,no_shift:true},'NO_SHIFT')}
  if(eff.off){return finish({...base,applied_shift_code:null,shift_source:eff.source,shift_type_name:null,effective_window:null,standard_hours:0,calendar_version:null},'DAY_OFF')}
  const sh=shift(eff.code),type=sh&&shiftType(sh.type,date);if(!sh||!type){warnings.push(sh?'Thiếu Loại ca hiệu lực':'Thiếu phân ca');return finish({...base,applied_shift_code:eff.code,shift_source:eff.source,shift_type_name:null,effective_window:null,standard_hours:null,calendar_version:null,no_shift:true},'NO_SHIFT')}let st=standardFor(type.calendar,date,period);
  // Ngày nghỉ bù: Công chuẩn = 0h. Ngày làm bù: Công chuẩn của ngày được hoán đổi (pair), khung giờ theo Ca của ngày đó; không tạo ngày Lễ.
  if(swap?.role==='OFF')st={hours:0,exempt:false,version:st?.version||type.calendar};
  else if(swap?.role==='WORK'){const t2=shiftType(sh.type,swap.pair)||type,s2=standardFor(t2.calendar,swap.pair,periodOf(swap.pair));st=s2?{...s2,exempt:false}:null}
  if(eff.source==='Ca tạm')badges.push('Ca tạm');
  if(!st){warnings.push('Thiếu lịch công chuẩn hiệu lực');return finish({...base,applied_shift_code:sh.code,shift_source:eff.source,shift_type_name:type.name,standard_hours:null,calendar_version:null},'NO_SHIFT')}
  const stdMin=Math.round(st.hours*60),win=effectiveWindow(sh,stdMin);
  const r={...base,applied_shift_code:sh.code,shift_source:eff.source,shift_type_name:type.name,shift_type_version:type.version||null,standard_hours:st.hours,calendar_version:st.version,effective_window:stdMin?fmtMin(win.start)+'–'+fmtMin(win.end):null};
  const holiday=holidayOn(date),duty=holiday&&holiday.duty_types.includes(type.code);
  const nature=holiday?(duty?'HOLIDAY_DUTY':'HOLIDAY_OFF'):stdMin===0?'DAY_OFF':'WORK_DAY';
  // Logs: earliest In / latest Out; overnight window [start-3h, end+4h] (BR-03). Raw logs are never modified.
  const lo=sh.overnight?win.start-180:0,hi=sh.overnight?hm(sh.end)+1440+240:1440;
  const mine=state.logs.filter(l=>l.employee_code===code).map(l=>rel(date,l.punch_time.slice(0,16))).filter(m=>m>=lo&&m<hi).sort((a,b)=>a-b);
  let inn=mine.length?mine[0]:null,out=mine.length>1?mine[mine.length-1]:null;
  // 1. Maternity (TS) before holiday and leave (B4).
  const reg=approved('maternity',code,date);const ts=reg.find(x=>x.regime==='TS');
  if(ts){badges.push('Thai sản');if(!holiday&&stdMin>0)r.leave_ts=h2(stdMin);return finish(r,nature)}
  // 2. Day nature.
  const trips=approved('trip',code,date),leaves=approved('leave',code,date);
  if(nature==='HOLIDAY_OFF'){if(trips.length){r.c_holiday_hours=h2(stdMin);r.is_business_trip=true}else r.holiday_hours=h2(stdMin);ot(r,sh,type,win,inn,out,'holiday',date);return finish(r,nature)}
  if(nature==='DAY_OFF'){ot(r,sh,type,win,inn,out,dayKey(date)==='sun'?'sun':'off',date);r.check_in=inn!=null?at(date,inn):null;r.check_out=out!=null?at(date,out):null;return finish(r,nature)}
  if(nature==='HOLIDAY_DUTY'&&!leaves.length&&!inn&&!out){r.holiday_hours=h2(stdMin);warnings.push('Vắng trực Lễ');return finish(r,nature)}
  // 3. Leave (paid > trip > KL) on the effective window.
  let paidMin=0,klReq=0;const paidCuts=[],klCuts=[];
  for(const l of leaves){const iv=l.full_day?[win.start,win.end]:[rel(date,l.start),rel(date,l.end)];const m=sumOverlap(win.segs,iv);if(PAID.includes(l.leave_type)){r[LEAVE_COL[l.leave_type]]=h2(m+Math.round((r[LEAVE_COL[l.leave_type]]||0)*60));paidMin+=m;paidCuts.push(iv)}else{klReq+=m;klCuts.push(iv)}}
  if(paidMin>=stdMin)return finish(r,nature);
  let tripMin=0;const tripCuts=[];
  for(const t of trips){r.is_business_trip=true;if(t.trip_type==='NORMAL'){const iv=t.full_day?[win.start,win.end]:[rel(date,t.start),rel(date,t.end)];const m=sumOverlap(minus(win.segs,paidCuts),iv);tripMin+=m;tripCuts.push(iv)}}
  const special=trips.find(t=>t.trip_type==='SPECIAL');
  const remaining=minus(win.segs,[...paidCuts,...tripCuts]);
  if(special){const iv=[rel(date,special.start),rel(date,special.end)],presence=Math.min(sumOverlap(remaining,iv),stdMin-paidMin-tripMin),outside=Math.min(Math.max(0,iv[1]-iv[0]-presence),1440-presence-paidMin);r.check_in=at(date,iv[0]);r.check_out=at(date,iv[1]);r.tc_hours=h2(presence);r.business_trip_hours=h2(tripMin+outside);r.kl_hours=h2(Math.max(0,stdMin-paidMin-presence-tripMin-outside));return finish(r,nature)}
  r.business_trip_hours=h2(tripMin);
  if(tripMin&&!inn&&!out&&!remaining.length){r.tc_hours=0;return finish(r,nature)}
  // 4. Exempt punch (A9): grant remaining standard hours.
  const required=stdMin-paidMin-klReq-tripMin;
  if(st.exempt){badges.push('Miễn CC');r.tc_hours=h2(Math.max(0,stdMin-paidMin-klReq-tripMin));r.kl_hours=h2(klReq);return finish(r,nature)}
  // 5. Forgot / supplement (approved) fill missing punches (A5, BR-16).
  const forgot=approved('forgot',code,date)[0],supp=approved('supplement',code,date)[0];let noLate=false,actual=false;
  if(forgot){if(inn==null&&forgot.check_in)inn=rel(date,forgot.check_in);if((out==null||out===inn)&&forgot.check_out)out=rel(date,forgot.check_out);badges.push('Quên CC')}
  if(supp){badges.push(supp.supplement_type==='FULL'?'Bổ sung CC':'Tính thực tế');if(supp.supplement_type==='FULL'){inn=supp.check_in?rel(date,supp.check_in):inn;out=supp.check_out?rel(date,supp.check_out):out;noLate=true}else{inn=rel(date,supp.check_in);out=rel(date,supp.check_out);actual=true}}
  r.check_in=inn!=null?at(date,inn):null;r.check_out=out!=null&&out!==inn?at(date,out):null;
  if(required<=0&&inn==null){r.kl_hours=h2(klReq);return finish(r,nature)}
  if(inn==null||out==null||out===inn){if(date<today()){r.is_forgot_punch=true;warnings.push('Quên chấm công')}r.tc_hours=0;if(nature==='HOLIDAY_DUTY'){r.holiday_hours=h2(stdMin-paidMin)}else if(inn==null&&out==null&&date<today())r.kl_hours=h2(Math.max(0,stdMin-paidMin-tripMin)); /* 0 log, no leave: KL by BR-04 formula + Quên CC flag (BA: D15) */
   return finish(r,nature)}
  // 6. Presence inside the remaining window, minus breaks (BR-04 caps).
  const cap=stdMin-paidMin-tripMin;
  let worked=Math.min(sumOverlap(remaining,[inn,out]),cap);
  if(actual){r.tc_hours=h2(worked);return finish(r,nature)} // ACTUAL_HOURS: no KL, late or early leave (BR-16)
  const target=nature==='HOLIDAY_DUTY'?'c_holiday_hours':'tc_hours';
  const firstStart=remaining.length?remaining[0][0]:win.start,lastEnd=remaining.length?remaining[remaining.length-1][1]:win.end;
  let lateMin=0,earlyMin=0;
  const klCover=iv=>klCuts.some(c=>c[0]<=iv[0]&&c[1]>=iv[1]);
  const graceMin=type.late_grace_seconds/60;
  if(!noLate&&inn>firstStart+graceMin&&!klCover([firstStart,inn])){r.late_count=1;lateMin=Math.ceil(sumOverlap(remaining,[firstStart,inn])/type.late_round_minutes)*type.late_round_minutes}
  if(out<lastEnd&&!klCover([out,lastEnd]))earlyMin=sumOverlap(remaining,[out,lastEnd]);
  // Child care / pregnancy: +1.0h up to required hours when actual < required (A4).
  if(reg.some(x=>['CON_NHO','MANG_BAU'].includes(x.regime))&&worked<required){badges.push('Con nhỏ');const add=Math.min(60,required-worked);worked+=add;if(earlyMin)earlyMin=Math.max(0,earlyMin-add);else if(lateMin)lateMin=Math.max(0,lateMin-add)}
  r[target]=h2(worked);r.kl_late_hours=h2(Math.min(lateMin,Math.max(0,cap-worked)));
  const kl=Math.max(0,stdMin-paidMin-worked-tripMin-Math.round(r.kl_late_hours*60));r.kl_hours=h2(kl);
  if(nature==='WORK_DAY')ot(r,sh,type,win,inn,out,dayKey(date)==='sun'?'sun':'work',date);
  return finish(r,nature)}
 /* Đợt 2 — OT engine: approved OT ∩ actual presence outside the effective window (BR-05, BR-12). */
 function ot(r,sh,type,win,inn,out,kind,date){
  const regs=approved('ot',r.employee_code,date);if(!regs.length||inn==null||out==null)return;
  // Night window from the shift-type version (BR-07); BEFORE_NEXT_SHIFT ends at the next day's shift start.
  const nf=type.night_from_min??1320,nt=type.night_to_min??(type.night_from_min==null?360:hm(sh.start)),night=[[nf-1440,nt],[nf,nt+1440]];
  for(const g of regs){const iv=[Math.max(rel(date,g.start),inn),Math.min(rel(date,g.end),out)];if(iv[1]<=iv[0])continue;
   let segs=kind==='work'?minus([iv],[[win.start,win.end]]):[iv];if(!type.ot_noon&&g.ot_type!=='Tăng ca trưa')segs=minus(segs,win.breaks);
   let total=Math.min(len(segs),Math.round(g.hours*60));if(total<type.ot_min_minutes)continue;
   const nightMin=type.ot_night?Math.min(total,segs.reduce((t,s)=>t+night.reduce((u,n)=>u+overlap(s,n),0),0)):0,dayMin=Math.floor((total-nightMin)/type.ot_round_minutes)*type.ot_round_minutes;
   const add=(k,m)=>{r[k]=h2(Math.round(r[k]*60)+m)};
   if(kind==='holiday'){add('ot_holiday',dayMin);add('ot_holiday_night',nightMin)}
   else if(kind==='sun'){add('ot_sun',dayMin);add('ot_sun_night',nightMin)}
   else{add('ot_night',nightMin);const morning=segs.filter(s=>s[1]<=win.start).reduce((t,s)=>t+s[1]-s[0],0);const m=Math.min(dayMin,morning);add('ot_morning',m);add(g.ot_type==='Tăng ca trưa'?'ot_noon':'ot_afternoon',dayMin-m)}}}

 /* ---------- Session, RBAC and Data Scope (frontend demo; every write re-checks here) ---------- */
 const ROLES={superadmin:{label:'Super Admin (Toàn quyền)',scope:'ALL'},hrm:{label:'HR Manager (R3)',scope:'ALL'},cb:{label:'Chuyên viên C&B (R4)',scope:'COMP',legal:'PN-HCM'},lead:{label:'Tổ trưởng / Quản lý',scope:'ORG',as:'NV005'},employee:{label:'Nhân viên',scope:'SELF',as:'NV006'},none:{label:'Không có quyền',scope:'NONE'}};
 const PERM={view:['superadmin','hrm','cb','lead','employee'],recalc:['superadmin','hrm','cb'],edit:['superadmin','hrm','cb'],lock:['superadmin','hrm','cb'],close:['superadmin','hrm'],register:['superadmin','hrm','cb'],confirmOt:['superadmin','hrm','lead'],roster:['superadmin','hrm','lead'],transfer:['superadmin','hrm','cb','lead'],devices:['superadmin','hrm','cb'],logs:['superadmin','hrm','cb'],managers:['superadmin','hrm','cb'],summary:['superadmin','hrm','cb','lead','employee']};
 // Demo-only role: one value for the whole module, kept across page changes and reloads (localStorage).
 // Super Admin = every existing function permission + data scope ALL; business rules and state checks still apply.
 const ROLE_KEY='sevago-attendance-demo-role-v1',LEGACY_ROLE={admin:'hrm',manager:'lead'};
 const loadRole=()=>{try{const v=localStorage.getItem(ROLE_KEY);return ROLES[v]?v:LEGACY_ROLE[v]||'superadmin'}catch{return 'superadmin'}};
 let role=loadRole();
 const fullAccess=(r=role)=>r==='superadmin'||r==='hrm';
 const can=(action,r=role)=>(PERM[action]||[]).includes(r);
 const managed=code=>groupOf(code).map(g=>g.code);
 function inScope(empCode,r=role){const e=employee(empCode),cfg=ROLES[r];if(!cfg||cfg.scope==='NONE')return false;if(cfg.scope==='ALL')return true;if(!e)return cfg.scope==='ALL';if(cfg.scope==='COMP')return unit(e.unit).legal===cfg.legal;if(cfg.scope==='ORG')return empCode===cfg.as||managed(cfg.as).includes(empCode);return empCode===cfg.as}
 const deny=msg=>Object.assign(Error('403 · '+(msg||'Bạn không có quyền thực hiện thao tác này.')),{status:403});
 function guard(action,emps=[]){if(!can(action))throw deny();const out=emps.filter(c=>!inScope(c));if(out.length)throw deny('Ngoài phạm vi dữ liệu: '+out.join(', '))}
 const actor=()=>({superadmin:'Super Admin',hrm:'HR Manager',cb:'C&B Admin',lead:'Võ Thanh Tùng',employee:'Đặng Hữu Phước'})[role]||role;
 const now=()=>today()+'T'+new Date().toTimeString().slice(0,8);
 function audit(entry){state.audit.unshift({id:++seq,at:now(),by:actor(),...entry})}
 /* ---------- Notifications 7.3.17 (queue simulation, dedup; delivery failure never rolls back) ---------- */
 let notifyFail=false;
 function notify(event,{audience,dedup,text,link}){if(dedup&&state.notifications.some(n=>n.dedup_key===dedup))return null;const n={id:++seq,event,audience,text,link,dedup_key:dedup||null,created_at:now(),status:notifyFail?'Lỗi gửi':'Đã gửi',attempts:notifyFail?3:1,read:{web:false,mobile:false}};state.notifications.unshift(n);return n}
 /* ---------- Daily rows (Bảng 2) ---------- */
 const key=(c,d)=>c+'|'+d;
 function recalcAll(){state.rows={};for(const p of state.periods.filter(p=>p.status!=='Chưa áp dụng'))for(let d=p.start;d<=p.end&&d<=today();d=addDays(d,1))for(const e of EMPLOYEES){const r=compute(e.code,d);if(r)state.rows[key(e.code,d)]={...r,record_status:p.status==='Đã Chốt công'?'LOCKED':'AUTO',lock_status:p.status==='Đã Chốt công'?'LOCKED':'ACTIVE',data_source_mode:'AUTO',updated_at:p.end+'T22:15:00',updated_by:'System Engine'}}}
 const rowStatus=r=>r.lock_status==='LOCKED'?'LOCKED':r.data_source_mode;
 const visible=r=>inScope(r.employee_code);
 function rows({period}={}){if(!can('view'))throw deny();return Object.values(state.rows).filter(r=>(!period||r.period_id===period)&&visible(r)).map(r=>clone({...r,record_status:rowStatus(r)})).sort((a,b)=>b.work_date.localeCompare(a.work_date)||a.employee_code.localeCompare(b.employee_code))}
 const periodById=id=>state.periods.find(p=>p.id===id);
 const periodOpen=id=>OPEN.has(periodById(id)?.status);
 // US-08: SELECTED_ROWS / FILTERED / FULL_PERIOD, Data Scope, skip LOCKED and MANUAL_OVERRIDE, no concurrent job.
 function recalc({scope,ids=[],period}){if(!can('recalc'))throw deny();const p=periodById(period);if(!p||!OPEN.has(p.status))throw Error('Kỳ lương '+(p?.name||'')+' đang ở trạng thái '+(p?.status||'không xác định')+'. Không thể tính công.');
  const target=(scope==='FULL_PERIOD'?Object.values(state.rows).filter(r=>r.period_id===period):ids.map(i=>state.rows[i]).filter(Boolean)).filter(visible);
  const jobKey=period+':'+[...new Set(target.map(r=>r.employee_code))].sort().join(',');if(state.jobs.has(jobKey))throw Error('Hệ thống đang xử lý tính công cho phạm vi này, vui lòng đợi hoàn tất.');
  state.jobs.add(jobKey);try{let updated=0,locked=0,manual=0;for(const r of target){if(r.lock_status==='LOCKED'){locked++;continue}if(r.data_source_mode==='MANUAL_OVERRIDE'){manual++;continue}const next=compute(r.employee_code,r.work_date);if(next){Object.assign(r,next,{updated_at:now(),updated_by:'System Engine'});updated++}}
   const result={updated,skipped:locked+manual,locked,manual,message:`Tính công hoàn tất: Đã cập nhật ${updated} dòng; Bỏ qua ${locked+manual} dòng (${locked} dòng đã khóa, ${manual} dòng đã sửa tay).`};audit({action:'Tính công',scope,count:target.length,detail:result.message});return result}finally{state.jobs.delete(jobKey)}}
 const EDITABLE=['check_in','check_out','tc_hours','c_holiday_hours','holiday_hours','leave_p','leave_pdx','leave_b','leave_cd','leave_bhxh','leave_ts','leave_nb','kl_hours','kl_late_hours','early_leave_hours','business_trip_hours','ot_morning','ot_noon','ot_afternoon','ot_night','ot_sun','ot_sun_night','ot_holiday','ot_holiday_night','late_count','is_forgot_punch'];
 const lockReason=r=>r.lock_status==='LOCKED'?'Dòng đã khóa công.':!periodOpen(r.period_id)?'Kỳ lương '+periodById(r.period_id)?.status+'.':'';
 function editRow(id,values,reason){if(!can('edit'))throw deny();const r=state.rows[id];if(!r)throw Error('Không tìm thấy dòng chấm công.');if(!visible(r))throw deny();const block=lockReason(r);if(block)throw Error('Không thể sửa: '+block);
  const errors={};if(!String(reason||'').trim())errors.reason='Vui lòng nhập Lý do chỉnh sửa.';else if(reason.length>255)errors.reason='Lý do tối đa 255 ký tự.';
  const changes={};for(const k of EDITABLE){if(!(k in values))continue;let v=values[k];if(k==='is_forgot_punch')v=Boolean(v);else if(k==='late_count'){v=Number(v);if(!Number.isInteger(v)||v<0)errors[k]='Số lần đi trễ là số nguyên ≥ 0.'}else if(k==='check_in'||k==='check_out')v=v||null;else{v=Math.round(Number(v)*100)/100;if(!Number.isFinite(v)||v<0||v>24)errors[k]='Giá trị từ 0 đến 24.'}if(JSON.stringify(v)!==JSON.stringify(r[k]))changes[k]=[r[k],v]}
  if(!Object.keys(changes).length&&!Object.keys(errors).length)errors._form='Chưa có trường nào thay đổi.';if(Object.keys(errors).length)throw Object.assign(Error(errors._form||'Kiểm tra các trường chưa hợp lệ.'),{fields:errors});
  for(const [k,[,v]] of Object.entries(changes))r[k]=v;r.total_work_hours=Math.round((r.tc_hours+r.business_trip_hours+r.c_holiday_hours)*100)/100;r.data_source_mode='MANUAL_OVERRIDE';r.updated_at=now();r.updated_by=actor();
  audit({action:'Sửa tay',record:id,changes,reason});notify('NTF-BASIC',{audience:'Nhân viên',dedup:'edit:'+id+':'+r.updated_at,text:'Dữ liệu công ngày '+r.work_date+' đã được điều chỉnh.',link:'#/apps/attendance/attendance-data'});return clone(r)}
 function undoManual(ids,reason){if(!can('edit'))throw deny();if(!String(reason||'').trim())throw Object.assign(Error('Vui lòng nhập Lý do hoàn tác.'),{fields:{reason:'Vui lòng nhập Lý do hoàn tác.'}});let done=0,skipped=0;for(const id of ids){const r=state.rows[id];if(!r||!visible(r)||r.data_source_mode!=='MANUAL_OVERRIDE'||lockReason(r)){skipped++;continue}const next=compute(r.employee_code,r.work_date);Object.assign(r,next,{data_source_mode:'AUTO',updated_at:now(),updated_by:actor()});audit({action:'Hoàn tác',record:id,reason});done++}return {done,skipped,message:`Đã hoàn tác ${done} dòng${skipped?`; bỏ qua ${skipped} dòng không đủ điều kiện`:''}.`}}
 function lockRows(ids){if(!can('lock'))throw deny();const target=ids.map(i=>state.rows[i]).filter(r=>r&&visible(r));const missing=target.filter(r=>r.no_shift);if(missing.length)throw Object.assign(Error('Không thể khóa công: có nhân viên chưa có ca làm việc.'),{missing:missing.map(r=>r.employee_code+' · '+r.work_date)});const closed=target.filter(r=>!periodOpen(r.period_id));if(closed.length)throw Error('Kỳ lương không ở trạng thái Đang áp dụng / Mở lại.');let n=0;for(const r of target)if(r.lock_status!=='LOCKED'){r.lock_status='LOCKED';r.locked_by=actor();r.locked_at=now();n++}audit({action:'Khóa công',count:n,records:target.map(r=>r.id)});return {locked:n,message:`Đã khóa công ${n} dòng.`}}
 function unlockRows(ids,reason){if(!can('lock'))throw deny();if(!String(reason||'').trim())throw Object.assign(Error('Vui lòng nhập Lý do mở khóa công.'),{fields:{reason:'Vui lòng nhập Lý do mở khóa công.'}});const target=ids.map(i=>state.rows[i]).filter(r=>r&&visible(r));const p=target.map(r=>periodById(r.period_id)).find(p=>!OPEN.has(p.status));if(p)throw Error(p.status==='Đã Khóa'?'Kỳ lương đang ở trạng thái Đã Khóa. Không thể mở khóa công.':`Kỳ lương đang ở trạng thái ${p.status}. Vui lòng mở lại kỳ lương trước khi mở khóa công.`);let n=0;for(const r of target)if(r.lock_status==='LOCKED'){r.lock_status='ACTIVE';n++}audit({action:'Mở khóa công',count:n,reason,records:target.map(r=>r.id)});return {unlocked:n,message:`Đã mở khóa công ${n} dòng.`}}
 const history=id=>state.audit.filter(a=>a.record===id||(a.records||[]).includes(id)).map(clone);
 /* ---------- Payroll period: Chốt công / Mở lại (US-07 Khóa & Mở khóa AC-05, BR-05) ---------- */
 function closePeriod(id){if(!can('close'))throw deny('Chốt công giới hạn cho HR Manager / BOD.');const p=periodById(id);if(!OPEN.has(p.status))throw Error('Chỉ chốt công khi kỳ Đang áp dụng hoặc Mở lại.');const missing=Object.values(state.rows).filter(r=>r.period_id===id&&r.no_shift);if(missing.length)throw Object.assign(Error('Không thể chốt công: có nhân viên chưa có ca làm việc.'),{missing:missing.map(r=>r.employee_code+' · '+r.work_date)});
  p.status='Đã Chốt công';for(const r of Object.values(state.rows))if(r.period_id===id)r.lock_status='LOCKED';p.history.unshift({at:now(),by:actor(),action:'Chốt công'});audit({action:'Chốt công',period:id});notify('NTF-BASIC',{audience:'C&B, HR Manager',dedup:'close:'+id+':'+p.history.length,text:p.name+' đã chốt công.'});return clone(p)}
 function reopenPeriod(id,reason){if(!can('close'))throw deny('Mở lại kỳ giới hạn cho HR Manager / BOD.');const p=periodById(id);if(!String(reason||'').trim())throw Object.assign(Error('Vui lòng nhập Lý do mở lại kỳ.'),{fields:{reason:'Vui lòng nhập Lý do mở lại kỳ.'}});if(p.status==='Đã Khóa')throw Error('Kỳ lương Đã Khóa: không thể mở lại.');if(!['Đã Chốt công','Đã tính lương'].includes(p.status))throw Error('Chỉ mở lại kỳ ở trạng thái Đã Chốt công.');const current=periodOf(today()),idx=state.periods.indexOf(current),allowed=[current,state.periods[idx-1]].filter(Boolean).map(x=>x.id);if(!allowed.includes(id))throw Error('Chỉ mở lại kỳ hiện tại và 1 kỳ liền trước.');
  p.status='Mở lại';p.history.unshift({at:now(),by:actor(),action:'Mở lại',reason});audit({action:'Mở lại kỳ',period:id,reason});return clone(p)}
 /* ---------- Applications (leave, trip, OT, forgot, supplement, maternity) ---------- */
 const lockedDay=(code,date)=>{const r=state.rows[key(code,date)];const p=periodOf(date);return Boolean(r?.lock_status==='LOCKED'||(p&&!OPEN.has(p.status)&&p.status!=='Chưa áp dụng'))};
 const KIND={leave:'Nghỉ phép',trip:'Công tác',ot:'Tăng ca',forgot:'Quên chấm công',supplement:'Bổ sung chấm công',maternity:'Nghỉ chế độ, thai sản'};
 const datesOf=r=>{if(r.date)return [r.date];const out=[];for(let d=r.from_date;d<=r.to_date&&out.length<400;d=addDays(d,1))out.push(d);return out};
 function validateRequest(kind,r){const e={};if(!r.employee_code)e.employee_code='Chọn nhân viên.';else if(!employee(r.employee_code))e.employee_code='Mã nhân viên không tồn tại.';
  const single=['trip','ot','forgot','supplement'].includes(kind);if(single&&!r.date)e.date='Chọn ngày.';if(!single){if(!r.from_date)e.from_date='Chọn từ ngày.';if(!r.to_date)e.to_date='Chọn đến ngày.';if(r.from_date&&r.to_date&&r.from_date>r.to_date)e.to_date='Đến ngày phải lớn hơn hoặc bằng Từ ngày.'}
  if(kind==='leave'){if(!r.leave_type)e.leave_type='Chọn loại phép.';if(!r.full_day&&(!r.start||!r.end||r.start>=r.end))e.end='Giờ kết thúc phải sau giờ bắt đầu.'}
  if(kind==='trip'){if(!r.trip_type)e.trip_type='Chọn loại công tác.';if((r.trip_type==='SPECIAL'||!r.full_day)&&(!r.start||!r.end||r.start>=r.end))e.end='Giờ kết thúc phải sau giờ bắt đầu.'}
  if(kind==='ot'){if(!r.ot_type)e.ot_type='Chọn loại tăng ca.';const h=Number(r.hours);if(!(h>0))e.hours='Số giờ tăng ca phải lớn hơn 0.';if(!r.start||!r.end||r.start>=r.end)e.end='Giờ kết thúc phải sau giờ bắt đầu.';
   const prev=r.id&&state.requests.find(x=>x.id===r.id);if(!e.employee_code&&(!prev||prev.employee_code!==r.employee_code||prev.approver!==r.approver)){const list=otApprovers(r.employee_code);if(!list.length)e.approver=NO_APPROVER;else if(list.length>1&&!list.some(a=>a.code===r.approver))e.approver=r.approver?'Người duyệt không thuộc danh sách người duyệt OT hợp lệ.':'Chọn người duyệt OT bắt buộc.';else if(list.length===1&&r.approver&&r.approver!==list[0].code)e.approver='Người duyệt OT bắt buộc là '+list[0].code+' · '+list[0].name+'.'}}
  if(kind==='forgot'){if(!r.missing)e.missing='Chọn loại quên chấm công.';if(['IN','BOTH'].includes(r.missing)&&!r.check_in)e.check_in='Nhập giờ vào.';if(['OUT','BOTH'].includes(r.missing)&&!r.check_out)e.check_out='Nhập giờ ra.';if(!String(r.reason||'').trim())e.reason='Nhập lý do.'}
  if(kind==='supplement'){if(!r.supplement_type)e.supplement_type='Chọn loại bổ sung.';if(!r.check_in||!r.check_out||r.check_in>=r.check_out)e.check_out='Giờ ra phải sau giờ vào.';if(!String(r.reason||'').trim())e.reason='Nhập lý do.'}
  if(kind==='maternity'&&!r.regime)e.regime='Chọn chế độ.';
  if(!Object.keys(e).length){const days=datesOf(r);const locked=days.filter(d=>lockedDay(r.employee_code,d));if(locked.length)e[single?'date':'from_date']='Ngày '+locked.map(d=>d.split('-').reverse().join('/')).join(', ')+' thuộc dữ liệu công đã khóa.';
   // Uniqueness per source rules: one OT type / person / day; one trip, forgot, supplement / person / day; leave and maternity no overlap.
   const dup=state.requests.find(x=>x.kind===kind&&x.id!==r.id&&x.employee_code===r.employee_code&&x.status!=='Đã hủy'&&x.status!=='Từ chối'&&datesOf(x).some(d=>days.includes(d))&&(kind!=='ot'||x.ot_type===r.ot_type)&&(kind!=='leave'||x.full_day||r.full_day||(x.start<r.end&&r.start<x.end)));
   if(dup&&!e.date&&!e.from_date)e[single?'date':'from_date']=`Đã có ${KIND[kind].toLowerCase()} ${dup.id} trùng ngày cho nhân viên ${r.employee_code}.`;
   if(kind==='leave'||kind==='trip'){const other=state.requests.find(x=>x.kind===(kind==='leave'?'trip':'leave')&&x.employee_code===r.employee_code&&x.status!=='Từ chối'&&datesOf(x).some(d=>days.includes(d))&&!x.full_day&&!r.full_day&&x.start<r.end&&r.start<x.end);if(other&&!e.end)e.end='Trùng khung giờ với '+KIND[other.kind].toLowerCase()+' '+other.id+'.'}}
  return e}
 function touchDays(r){for(const d of datesOf(r)){const k=key(r.employee_code,d),row=state.rows[k];if(row&&row.lock_status!=='LOCKED'&&row.data_source_mode!=='MANUAL_OVERRIDE'){const next=compute(r.employee_code,d);if(next)Object.assign(row,next,{updated_at:now(),updated_by:'System Engine'})}}}
 const asyncWrite=async fn=>{await new Promise(r=>setTimeout(r,60));if(failNext){failNext=false;throw Error('Không thể kết nối máy chủ. Dữ liệu chưa được lưu; vui lòng thử lại.')}return fn()};
 function saveRequest(kind,draft){if(kind==='ot'&&draft.employee_code){const prev=draft.id&&state.requests.find(x=>x.id===draft.id);if(!prev||prev.employee_code!==draft.employee_code){const l=otApprovers(draft.employee_code);if(l.length===1)draft={...draft,approver:l[0].code}}}const perm=kind==='ot'&&draft.id&&draft.status!==undefined?'register':'register';guard(perm,[draft.employee_code].filter(Boolean));return asyncWrite(()=>{const e=validateRequest(kind,draft);if(Object.keys(e).length)throw Object.assign(Error('Kiểm tra các trường chưa hợp lệ trước khi lưu.'),{fields:e});
  let r=draft.id&&state.requests.find(x=>x.id===draft.id);if(r){if(datesOf(r).some(d=>lockedDay(r.employee_code,d)))throw Error('Đơn thuộc dữ liệu công đã khóa.');const old=datesOf(r);Object.assign(r,clone(draft));touchDays({...r,date:null,from_date:old[0],to_date:old[old.length-1]})}else{r={...clone(draft),id:kind+'-'+String(++seq),kind,status:draft.status||(kind==='ot'?'Chờ xác nhận':'Đã duyệt'),source:'Thủ công',created_by:actor(),created_at:now()};state.requests.unshift(r)}
  touchDays(r);audit({action:(draft.id?'Sửa ':'Tạo ')+KIND[kind],request:r.id});return clone(r)})}
 function bulkCreate(kind,base,employees){guard('register',employees);const result={created:[],failed:[]};for(const code of employees){let b=base;if(kind==='ot'){const l=otApprovers(code);if(l.length===1)b={...base,approver:l[0].code}}const e=validateRequest(kind,{...b,employee_code:code});if(Object.keys(e).length){result.failed.push({employee_code:code,reason:Object.values(e)[0]});continue}const r={...clone(b),employee_code:code,id:kind+'-'+String(++seq),kind,status:kind==='ot'?'Chờ xác nhận':'Đã duyệt',source:'Thủ công',created_by:actor(),created_at:now()};state.requests.unshift(r);touchDays(r);result.created.push(r.id)}audit({action:'Tạo hàng loạt '+KIND[kind],count:result.created.length});return result}
 function removeRequests(ids){const result={done:0,failed:[]};for(const id of ids){const r=state.requests.find(x=>x.id===id);if(!r)continue;try{guard('register',[r.employee_code]);if(datesOf(r).some(d=>lockedDay(r.employee_code,d)))throw Error('thuộc dữ liệu công đã khóa');if(r.kind==='ot'&&r.status==='Đã xác nhận')throw Error('đã xác nhận');state.requests.splice(state.requests.indexOf(r),1);touchDays(r);result.done++}catch(error){result.failed.push({id,reason:error.message.replace(/^403 · /,'')})}}audit({action:'Xóa đơn',count:result.done});return result}
 function bulkUpdate(ids,fields){const result={done:0,failed:[]};for(const id of ids){const r=state.requests.find(x=>x.id===id);if(!r)continue;try{guard('register',[r.employee_code]);if(r.kind==='ot'&&r.status!=='Chờ xác nhận')throw Error('chỉ sửa đơn Chờ xác nhận');const next={...r,...fields};const e=validateRequest(r.kind,next);if(Object.keys(e).length)throw Error(Object.values(e)[0]);Object.assign(r,fields);touchDays(r);result.done++}catch(error){result.failed.push({id,reason:error.message.replace(/^403 · /,'')})}}audit({action:'Sửa hàng loạt',count:result.done,fields:Object.keys(fields)});return result}
 function setRequestStatus(ids,status){const result={done:0,failed:[]};for(const id of ids){const r=state.requests.find(x=>x.id===id);if(!r)continue;try{if(r.kind==='ot'){if(!can('confirmOt'))throw deny();if(!(fullAccess()||managed(ROLES[role].as).includes(r.employee_code)))throw deny('Không phải người quản lý của nhân viên.');if(r.status!=='Chờ xác nhận')throw Error('trạng thái '+r.status)}else guard('register',[r.employee_code]);if(datesOf(r).some(d=>lockedDay(r.employee_code,d)))throw Error('thuộc dữ liệu công đã khóa');r.status=status;r.confirmed_by=actor();r.confirmed_at=now();touchDays(r);result.done++}catch(error){result.failed.push({id,reason:error.message.replace(/^403 · /,'')})}}audit({action:'Cập nhật trạng thái đơn → '+status,count:result.done});return result}
 const requests=kind=>state.requests.filter(r=>r.kind===kind&&(r.employee_code?inScope(r.employee_code):true)).map(r=>({...clone(r),employee_name:employee(r.employee_code)?.name||'',unit_label:employee(r.employee_code)?unit(employee(r.employee_code).unit).team:''}));
 /* ---------- Shift transfer 7.3.5 (PERMANENT / TEMPORARY), shared by roster after publish ---------- */
 function saveTransfer(d,{overwrite=false}={}){const emps=d.employees||[];guard('transfer',emps);const e={};
  if(!d.transfer_type)e.transfer_type='Chọn loại điều chuyển.';if(!emps.length)e.employees='Chọn ít nhất một nhân viên.';if(!d.shift_code)e.shift_code='Chọn ca thay thế.';if(!d.effective_start_date)e.effective_start_date='Chọn hiệu lực từ ngày.';
  if(d.transfer_type==='PERMANENT')d.effective_end_date=null;if(d.effective_end_date&&d.effective_end_date<d.effective_start_date)e.effective_end_date='Đến ngày phải lớn hơn hoặc bằng Từ ngày.';
  if(!Object.keys(e).length){const end=d.effective_end_date||d.effective_start_date;for(const c of emps)for(let x=d.effective_start_date;x<=end;x=addDays(x,1))if(lockedDay(c,x)){e.effective_start_date='Ngày '+x.split('-').reverse().join('/')+' của '+c+' đã khóa công.';break}}
  if(!Object.keys(e).length&&d.transfer_type==='TEMPORARY'){const clash=state.transfers.filter(t=>t.transfer_type==='TEMPORARY'&&t.status==='APPROVED'&&emps.includes(t.employee_code)&&t.effective_start_date<=(d.effective_end_date||'9999-12-31')&&(t.effective_end_date||'9999-12-31')>=d.effective_start_date);if(clash.length&&!overwrite)throw Object.assign(Error('Trùng thời gian với ca tạm '+clash.map(t=>t.id+' ('+t.employee_code+')').join(', ')+'.'),{overlap:clash.map(t=>t.id),fields:{effective_start_date:'Trùng ca tạm đang áp dụng.'}});for(const t of clash){if(t.effective_start_date>=d.effective_start_date)t.status='REPLACED';else t.effective_end_date=addDays(d.effective_start_date,-1)}}
  if(Object.keys(e).length)throw Object.assign(Error('Kiểm tra các trường chưa hợp lệ trước khi lưu.'),{fields:e});
  const created=emps.map(c=>{const t={id:'DC-'+String(++seq),transfer_type:d.transfer_type,employee_code:c,shift_code:d.shift_code,effective_start_date:d.effective_start_date,effective_end_date:d.effective_end_date||null,reason_note:d.reason_note||'',status:'APPROVED',source_type:d.source_type||'MANUAL',created_by:actor(),created_at:now()};state.transfers.unshift(t);return t});
  for(const t of created)refreshRange(t.employee_code,t.effective_start_date,t.effective_end_date||today());
  const affected=state.requests.filter(r=>['leave','ot'].includes(r.kind)&&emps.includes(r.employee_code)&&datesOf(r).some(x=>x>=d.effective_start_date&&x<=(d.effective_end_date||'9999-12-31'))).map(r=>r.id);
  for(const t of created)notify('NTF-BASIC',{audience:'Nhân viên, C&B',dedup:'transfer:'+t.id,text:'Điều chuyển ca '+t.shift_code+' cho '+t.employee_code+' từ '+t.effective_start_date+'.'});
  const warnings=[];if(d.transfer_type==='TEMPORARY')for(const t of created)for(let x=t.effective_start_date;x<=(t.effective_end_date||t.effective_start_date);x=addDays(x,1)){const w=swapNotice(t.employee_code,x,t.shift_code);if(w)warnings.push(w)}
  audit({action:'Điều chuyển ca',count:created.length});return {created:created.map(clone),affected,warnings}}
 function refreshRange(code,from,to){for(let x=from;x<=to&&x<=today();x=addDays(x,1)){const k=key(code,x),row=state.rows[k];if(row&&(row.lock_status==='LOCKED'||row.data_source_mode==='MANUAL_OVERRIDE'))continue;const next=compute(code,x);if(next){const p=periodOf(x);state.rows[k]={...(row||{lock_status:'ACTIVE',data_source_mode:'AUTO'}),...next,updated_at:now(),updated_by:'System Engine'};if(p&&p.status==='Chưa áp dụng')delete state.rows[k]}}}
 function endTemporary(id,end){const t=state.transfers.find(x=>x.id===id);guard('transfer',[t.employee_code]);if(t.transfer_type!=='TEMPORARY'||t.status!=='APPROVED')throw Error('Chỉ kết thúc ca tạm đang áp dụng.');if(!end||end<t.effective_start_date)throw Object.assign(Error('Ngày kết thúc thực tế không hợp lệ.'),{fields:{end:'Ngày kết thúc phải từ ngày bắt đầu trở đi.'}});const old=t.effective_end_date||today();t.effective_end_date=end;t.status='COMPLETED';refreshRange(t.employee_code,end>old?old:end,end>old?end:old);audit({action:'Kết thúc ca tạm',transfer:id});return clone(t)}
 function cancelTransfer(id){const t=state.transfers.find(x=>x.id===id);guard('transfer',[t.employee_code]);if(t.status!=='APPROVED')throw Error('Chỉ hủy lệnh đang áp dụng.');for(let x=t.effective_start_date;x<=(t.effective_end_date||t.effective_start_date);x=addDays(x,1))if(lockedDay(t.employee_code,x))throw Error('Lệnh có ngày đã khóa công.');t.status='CANCELLED';refreshRange(t.employee_code,t.effective_start_date,t.effective_end_date||today());audit({action:'Hủy điều chuyển',transfer:id});return clone(t)}
 const transfers=()=>state.transfers.filter(t=>inScope(t.employee_code)).map(t=>({...clone(t),employee_name:employee(t.employee_code)?.name||''}));
 /* ---------- Roster UC-SH-01/02/03: 8 columns (employee + Mon..Sun) ---------- */
 const rosterStatus=r=>{if(r.status==='DRAFT')return 'DRAFT';const end=addDays(r.week_start,6);return today()>end?'EXPIRED':today()>=r.week_start?'ACTIVE':'PUBLISHED'};
 const weekDays=start=>Array.from({length:7},(_,i)=>addDays(start,i));
 const unitMembers=u=>EMPLOYEES.filter(e=>e.unit===u&&inScope(e.code));
 function createRoster(d){if(!can('roster'))throw deny();const e={};if(!d.name)e.name='Nhập tên bảng phân ca.';if(!d.unit)e.unit='Chọn đơn vị.';if(!d.week_start)e.week_start='Chọn tuần.';else if(new Date(d.week_start+'T00:00:00').getDay()!==1)e.week_start='Tuần bắt đầu từ Thứ 2.';if(Object.keys(e).length)throw Object.assign(Error('Kiểm tra các trường chưa hợp lệ trước khi lưu.'),{fields:e});
  const members=unitMembers(d.unit);if(!members.length)throw Object.assign(Error('Đơn vị không có nhân sự trong phạm vi quản lý.'),{fields:{unit:'Không có nhân sự thuộc phạm vi.'}});
  const prev=d.copy_previous&&state.rosters.filter(r=>r.unit===d.unit&&r.week_start===addDays(d.week_start,-7))[0];
  const cells={};for(const m of members){cells[m.code]={};weekDays(d.week_start).forEach((x,i)=>{cells[m.code][x]=prev?.cells?.[m.code]?.[addDays(prev.week_start,i)]??''})}
  const r={id:'BPC-'+String(++seq),code:'BPC-'+d.unit.replace('U-','')+'-'+d.week_start.replace(/-/g,''),name:d.name,week_start:d.week_start,unit:d.unit,status:'DRAFT',cells,created_by:actor(),updated_at:now()};if(state.rosters.some(x=>x.code===r.code||(x.unit===r.unit&&x.week_start===r.week_start)))throw Object.assign(Error('Đơn vị đã có bảng phân ca cho tuần này.'),{fields:{week_start:'Đã có bảng phân ca '+r.code+'.'}});state.rosters.unshift(r);audit({action:'Tạo bảng phân ca',roster:r.id});return clone(r)}
 function saveRosterCells(id,cells,name){const r=state.rosters.find(x=>x.id===id);if(!can('roster'))throw deny();if(r.status!=='DRAFT'){if(name&&name!==r.name){r.name=name;r.updated_at=now();return clone(r)}throw Error('Bảng đã công bố: thay đổi ca qua Điều chuyển ca.')}for(const [c,days] of Object.entries(cells)){if(!r.cells[c])continue;for(const [x,v] of Object.entries(days))if(x in r.cells[c])r.cells[c][x]=v||''}if(name)r.name=name;r.updated_at=now();return clone(r)}
 // Publish checks (UC-SH-01): one main shift/person/day across rosters, rest ≥ 12h, >6 consecutive days, empty cells.
 function rosterCheck(id){const r=state.rosters.find(x=>x.id===id),errors=[],warnings=[];for(const [c,days] of Object.entries(r.cells)){const list=weekDays(r.week_start);
   for(const x of list){if(!days[x])continue;{const w=swapNotice(c,x,days[x]);if(w)warnings.push(w)}const other=state.rosters.find(o=>o.id!==r.id&&o.status!=='DRAFT'&&o.cells[c]&&o.cells[c][x]);if(other)errors.push(`${c} · ${x.split('-').reverse().join('/')}: đã có ca trong ${other.code}.`);if(lockedDay(c,x))errors.push(`${c} · ${x.split('-').reverse().join('/')}: ngày đã khóa công.`)}
   for(let i=1;i<list.length;i++){const a=shift(days[list[i-1]]),b=shift(days[list[i]]);if(!a||!b)continue;const endA=(a.overnight?hm(a.end)+1440:hm(a.end)),startB=1440+hm(b.start);if(startB-endA<720)errors.push(`${c}: nghỉ giữa ${a.code} (${list[i-1].split('-').reverse().join('/')}) và ${b.code} dưới 12h.`)}
   const worked=list.filter(x=>days[x]).length;if(worked===7)warnings.push(`${c}: làm việc 7 ngày liên tục (hơn 6 ngày).`);const empty=list.filter(x=>!days[x]).length;if(empty)warnings.push(`${c}: ${empty} ngày để trống (nghỉ).`)}
  return {errors,warnings}}
 function publishRoster(id){if(!can('roster'))throw deny();const r=state.rosters.find(x=>x.id===id);if(r.status!=='DRAFT')throw Error('Chỉ công bố bảng Nháp.');const check=rosterCheck(id);if(check.errors.length)throw Object.assign(Error('Không thể công bố bảng phân ca.'),{errors:check.errors});r.status='PUBLISHED';r.published_at=now();r.published_by=actor();r.snapshot_unit=unit(r.unit).team;for(const c of Object.keys(r.cells))refreshRange(c,r.week_start,addDays(r.week_start,6));notify('NTF-BASIC',{audience:'Nhân viên (Web/Mobile), C&B',dedup:'publish:'+r.id,text:'Đã công bố '+r.name+'.',link:'#/apps/attendance/rostering'});audit({action:'Công bố bảng phân ca',roster:id});return {...clone(r),warnings:check.warnings}}
 function deleteRoster(id){if(!can('roster'))throw deny();const r=state.rosters.find(x=>x.id===id);if(r.status!=='DRAFT')throw Error('Chỉ xóa bảng Nháp.');state.rosters.splice(state.rosters.indexOf(r),1);audit({action:'Xóa bảng phân ca nháp',roster:id});return true}
 const rosters=()=>state.rosters.filter(r=>fullAccess()||Object.keys(r.cells).some(c=>inScope(c))).map(r=>({...clone(r),display_status:rosterStatus(r),unit_label:unit(r.unit).team,members:Object.keys(r.cells).length,overlays:state.transfers.filter(t=>t.transfer_type==='TEMPORARY'&&t.status!=='CANCELLED'&&t.status!=='REPLACED'&&r.cells[t.employee_code]&&weekDays(r.week_start).some(x=>x>=t.effective_start_date&&x<=(t.effective_end_date||'9999-12-31'))).map(clone)}));
 /* ---------- US-05 managers / employees ---------- */
 const resigned=e=>Boolean(e?.resign_date&&e.resign_date<today());
 // Group = direct + indirect reports from the HR profile (AUTO) + manual assignments (MANUAL).
 function groupOf(code){const out=[],seen=new Set([code]);const walk=(m,depth)=>{for(const e of EMPLOYEES.filter(x=>x.direct_manager===m&&!seen.has(x.code))){seen.add(e.code);out.push({code:e.code,mode:depth?'INDIRECT':'DIRECT',via:m});walk(e.code,depth+1)}};walk(code,0);
  for(const a of state.assign.filter(a=>a.manager===code&&!seen.has(a.employee))){seen.add(a.employee);out.push({code:a.employee,mode:'MANUAL',reason:a.reason,by:a.by,at:a.at})}return out}
 const mgrHistory=(rec,action,detail)=>rec.history.unshift({at:now(),by:actor(),action,detail:detail||''});
 // AC-01 / AC-02 / AC-05 synchronisation from HR profile + position catalog; manual overrides survive unless position/unit changes.
 function syncManagers(){for(const e of EMPLOYEES){const pos=POSITIONS[e.position]||{},gone=resigned(e),eligible=!gone&&Boolean(pos.is_manager||pos.is_ot_approver);let rec=state.mgr[e.code];
  if(!rec){if(!eligible)continue;rec=state.mgr[e.code]={code:e.code,source:'AUTO',ot_required:Boolean(pos.is_ot_approver),override:false,position:e.position,unit:e.unit,org_level:e.org_level||'team',status:'ACTIVE',reason:'',history:[]};rec.history.push({at:now(),by:'Đồng bộ Hồ sơ nhân sự',action:'Tự động thêm',detail:'Chức vụ '+e.position});continue}
  if(gone){if(rec.status!=='RESIGNED'){rec.status='RESIGNED';rec.ot_required=false;rec.history.unshift({at:now(),by:'Đồng bộ Hồ sơ nhân sự',action:'Nghỉ việc',detail:'Tự động tắt Bắt buộc duyệt OT'})}continue}
  if(rec.position!==e.position||rec.unit!==e.unit||rec.org_level!==(e.org_level||'team')){rec.history.unshift({at:now(),by:'Đồng bộ Hồ sơ nhân sự',action:'Đổi chức vụ / đơn vị',detail:(rec.override?'Gỡ chỉnh tay; ':'')+'khởi tạo lại theo chức vụ '+e.position});Object.assign(rec,{position:e.position,unit:e.unit,org_level:e.org_level||'team',override:false,ot_required:Boolean(pos.is_ot_approver)})}
  else if(!rec.override)rec.ot_required=Boolean(pos.is_ot_approver);
  if(rec.source==='AUTO')rec.status=eligible?'ACTIVE':'REMOVED';else if(rec.status==='RESIGNED')rec.status='ACTIVE'}}
 function seedManagers(){syncManagers();for(const m of state.manualManagers){const e=employee(m.code);state.mgr[m.code]={code:m.code,source:'MANUAL',ot_required:m.ot_required,override:m.ot_required,position:e.position,unit:e.unit,org_level:e.org_level||'team',status:'ACTIVE',reason:m.reason,history:[{at:m.at,by:m.by,action:'Thêm quản lý',detail:m.reason}]};for(const c of m.assign)state.assign.push({manager:m.code,employee:c,reason:m.reason,by:m.by,at:m.at})}delete state.manualManagers}
 const LEVELS=['legal','division','department','section','team'];
 // AC-03: deepest assigned level of the approver covers the employee's unit, or the employee is in the approver's group.
 const covers=(rec,empCode)=>{const a=unit(rec.unit),b=unit(employee(empCode)?.unit);if(!a||!b)return false;const depth=LEVELS.indexOf(rec.org_level||'team');return LEVELS.slice(0,depth+1).every(l=>a[l]===b[l])};
 function otApprovers(empCode){syncManagers();return Object.values(state.mgr).filter(r=>r.status==='ACTIVE'&&r.ot_required&&r.code!==empCode&&!resigned(employee(r.code))&&(covers(r,empCode)||groupOf(r.code).some(g=>g.code===empCode))).map(r=>({code:r.code,name:employee(r.code).name}))}
 const NO_APPROVER='Đơn vị chưa có người bắt buộc duyệt OT. Vui lòng liên hệ Phòng Nhân sự để kiểm tra cấu hình.';
 const mgrVisible=r=>inScope(r.code)||groupOf(r.code).some(g=>inScope(g.code));
 const unitLabel=(rec)=>{const u=unit(rec.unit);if(!u)return '';const depth=LEVELS.indexOf(rec.org_level||'team');return [u.division,u.department,u.section,u.team].slice(0,Math.max(0,depth)).pop()||ORG.legal[u.legal]};
 const MODE={DIRECT:'Tự động · trực tiếp',INDIRECT:'Tự động · gián tiếp',MANUAL:'Thủ công'};
 function managerList(){if(!can('view'))throw deny();syncManagers();return Object.values(state.mgr).filter(r=>r.status!=='REMOVED'&&mgrVisible(r)).map(r=>{const e=employee(r.code),u=unit(e.unit),g=groupOf(r.code).filter(x=>inScope(x.code));return {id:r.code,manager_code:r.code,manager_name:e.name,position:e.position,legal_entity:ORG.legal[u.legal],unit_label:unitLabel(r),source:r.source==='MANUAL'?'Thủ công':'Tự động',employee_count:g.length,ot_required:r.ot_required,override:r.override,reason:r.reason||'',status:r.status==='RESIGNED'||resigned(e)?'Đã nghỉ việc':'Đang làm việc'}}).sort((a,b)=>a.manager_code.localeCompare(b.manager_code))}
 function managerOf(code){syncManagers();const r=state.mgr[code];if(!r||r.status==='REMOVED'||!mgrVisible(r))return null;return {...managerList().find(x=>x.id===code),org_level:r.org_level,history:clone(r.history)}}
 function managerEmployees(code){if(!can('view'))throw deny();return groupOf(code).filter(g=>inScope(g.code)).map(g=>{const e=employee(g.code),u=unit(e.unit);return {id:g.code,code:g.code,name:e.name,legal_entity:ORG.legal[u.legal],unit_label:u.team,position:e.position,main_shift:e.main_shift||'',direct_manager:e.direct_manager?employee(e.direct_manager)?.name||e.direct_manager:'',mode:MODE[g.mode],raw_mode:g.mode,reason:g.reason||'',assigned_by:g.by||'',assigned_at:g.at||null,join_date:e.join_date,resign_date:e.resign_date,status:resigned(e)?'Đã nghỉ việc':'Đang làm việc'}})}
 const reasonError=(msg)=>Object.assign(Error(msg),{fields:{reason:msg}});
 // AC-02 manual manager (ủy quyền); "Bắt buộc duyệt OT" ticked → override flag.
 function addManager({employee_code,ot_required,reason}){guard('managers',[employee_code].filter(Boolean));syncManagers();const e=employee(employee_code);if(!e)throw Object.assign(Error('Chọn nhân sự.'),{fields:{employee_code:'Chọn nhân sự.'}});if(resigned(e))throw Object.assign(Error('Nhân sự đã nghỉ việc.'),{fields:{employee_code:'Nhân sự đã nghỉ việc.'}});
  const old=state.mgr[employee_code];if(old&&old.status!=='REMOVED')throw Object.assign(Error(employee_code+' đã có trong danh sách quản lý.'),{fields:{employee_code:employee_code+' đã có trong danh sách quản lý.'}});if(!String(reason||'').trim())throw reasonError('Nhập lý do ủy quyền.');
  const rec={code:employee_code,source:'MANUAL',ot_required:Boolean(ot_required),override:Boolean(ot_required),position:e.position,unit:e.unit,org_level:e.org_level||'team',status:'ACTIVE',reason:String(reason).trim(),history:old?.history||[]};state.mgr[employee_code]=rec;mgrHistory(rec,'Thêm quản lý',rec.reason+(rec.ot_required?' · Bắt buộc duyệt OT':''));audit({action:'Thêm quản lý thủ công',manager:employee_code,ot_required:rec.ot_required,reason:rec.reason});return clone(rec)}
 function setOtRequired(code,value){guard('managers',[code]);syncManagers();const r=state.mgr[code];if(!r||r.status==='REMOVED')throw Error('Không tìm thấy quản lý.');if(r.status==='RESIGNED'||resigned(employee(code)))throw Error('Nhân sự đã nghỉ việc; không thể bật Bắt buộc duyệt OT.');r.ot_required=Boolean(value);r.override=true;mgrHistory(r,value?'Bật Bắt buộc duyệt OT':'Tắt Bắt buộc duyệt OT','Chỉnh tay (override)');audit({action:'Bắt buộc duyệt OT → '+(value?'Có':'Không'),manager:code});return clone(r)}
 function assignEmployees(manager,codes,reason){guard('managers',codes||[]);syncManagers();const r=state.mgr[manager];if(!r||r.status==='REMOVED')throw Error('Không tìm thấy quản lý.');if(r.status==='RESIGNED')throw Error('Quản lý đã nghỉ việc; không thể gán thêm nhân viên.');if(!(codes||[]).length)throw Object.assign(Error('Chọn ít nhất một nhân viên.'),{fields:{employees:'Chọn ít nhất một nhân viên.'}});if(!String(reason||'').trim())throw reasonError('Nhập lý do gán thủ công.');
  const result={done:0,failed:[]},group=new Set(groupOf(manager).map(g=>g.code));for(const c of codes){const e=employee(c);if(!e){result.failed.push({employee_code:c,reason:'không tồn tại'});continue}if(c===manager){result.failed.push({employee_code:c,reason:'là chính người quản lý'});continue}if(resigned(e)){result.failed.push({employee_code:c,reason:'đã nghỉ việc'});continue}if(group.has(c)){result.failed.push({employee_code:c,reason:'đã thuộc danh sách phụ trách'});continue}
   state.assign.push({manager,employee:c,reason:String(reason).trim(),by:actor(),at:now()});group.add(c);result.done++}
  if(result.done){mgrHistory(r,'Gán nhân viên thủ công',result.done+' nhân viên · '+reason);audit({action:'Gán nhân viên thủ công',manager,count:result.done,reason})}return result}
 function unassignEmployee(manager,code){guard('managers',[code]);const i=state.assign.findIndex(a=>a.manager===manager&&a.employee===code);if(i<0)throw Error('Chỉ gỡ được nhân viên gán thủ công; nhân viên tự động lấy theo Hồ sơ nhân sự.');state.assign.splice(i,1);const r=state.mgr[manager];if(r)mgrHistory(r,'Gỡ gán thủ công',code);audit({action:'Gỡ gán nhân viên thủ công',manager,employee:code});return true}
 // Backward compatible: manual assignment of one employee to a manager (old Danh sách quản lý action).
 function setManager(empCode,manager,reason){if(!String(reason||'').trim())throw reasonError('Nhập lý do phân công thủ công.');if(!employee(manager)||!state.mgr[manager])throw Object.assign(Error('Chọn người quản lý.'),{fields:{manager:'Chọn người quản lý.'}});const res=assignEmployees(manager,[empCode],reason);if(!res.done)throw Error(res.failed[0]?.reason||'Không gán được.');return true}
 // Mock hooks standing in for HR-module / position-catalog events (no HR profile is edited in Chấm công UI).
 function simulateHrChange(code,changes){const e=employee(code);if(!e)throw Error('Không tìm thấy nhân sự.');Object.assign(e,changes);syncManagers();return clone(e)}
 function simulatePositionChange(title,flags){POSITIONS[title]={...(POSITIONS[title]||{}),...flags};syncManagers();return clone(POSITIONS[title])}
 /* ---------- UC-04 raw logs (append-only) and devices ---------- */
 const logs=()=>{if(!can('logs'))throw deny();return state.logs.filter(l=>{const e=employee(l.employee_code);return e?inScope(l.employee_code):fullAccess()||role==='cb'}).map(l=>{const e=employee(l.employee_code),u=e&&unit(e.unit);return {id:'L'+l.log_id,...clone(l),employee_name:e?.name||'[Chưa xác định]',legal_entity:u?ORG.legal[u.legal]:'',division_name:u?.division||'',department_name:u?.department||'',section_name:u?.section||'',team_name:u?.team||'',position_title:e?.position||'',device_name:state.devices.find(d=>d.code===l.device_code)?.name||l.device_code,unmapped:!e}}).sort((a,b)=>b.punch_time.localeCompare(a.punch_time))};
 // Sync: append only punches that the enabled devices hold and that are new (60s same-person dedup, BR-05).
 function syncDevices(pending=[]){if(!can('devices'))throw deny();let added=0,dup=0,skipped=0;for(const p of pending){const d=state.devices.find(x=>x.code===p.device_code);if(!d?.sync_enabled){skipped++;continue}const t=new Date(p.punch_time).getTime();if(state.logs.some(l=>l.employee_code===p.employee_code&&Math.abs(new Date(l.punch_time).getTime()-t)<60000)){dup++;continue}state.logs.push({log_id:state.logs.length+1,punch_time:p.punch_time,employee_code:p.employee_code,device_code:p.device_code,created_at:now()});added++}for(const d of state.devices)if(d.sync_enabled)d.last_sync=now();audit({action:'Đồng bộ máy chấm công',added,dup,skipped});return {added,dup,skipped,message:`Đồng bộ hoàn tất: thêm ${added} lượt quẹt${dup?`, bỏ qua ${dup} lượt quẹt đúp trong 60 giây`:''}${skipped?`, ${skipped} lượt từ máy đang tắt`:''}.`}}
 function setDeviceSync(code,enabled){if(!can('devices'))throw deny();const d=state.devices.find(x=>x.code===code);d.sync_enabled=Boolean(enabled);audit({action:(enabled?'Bật':'Tắt')+' đồng bộ máy',device:code});return clone(d)}
 // Usage of a shift (UC-01 / BRD: delete only when never assigned, rostered or logged).
 function shiftUsage(code){return {assigned:EMPLOYEES.filter(e=>e.main_shift===code).length,rostered:state.rosters.filter(r=>Object.values(r.cells).some(c=>Object.values(c).includes(code))).length,transfers:state.transfers.filter(t=>t.shift_code===code).length,logged:Object.values(state.rows).filter(r=>r.applied_shift_code===code&&(r.check_in||r.check_out)).length}}
 /* ---------- 7.3.4 Summary (reads Bảng 2 only, BR-01) ---------- */
 const SUM_KEYS=['standard_hours','tc_hours','business_trip_hours','holiday_hours','c_holiday_hours','total_work_hours','leave_p','leave_pdx','leave_b','leave_cd','leave_bhxh','leave_ts','leave_nb','kl_hours','kl_late_hours','early_leave_hours','late_count'];
 function summary(periodId){if(!can('summary'))throw deny();const p=periodById(periodId),by={};for(const r of Object.values(state.rows).filter(r=>r.period_id===periodId&&visible(r))){const s=by[r.employee_code]||(by[r.employee_code]={id:r.employee_code,employee_code:r.employee_code,employee_name:r.employee_name,legal_entity:r.legal_entity,division_name:r.division_name,department_name:r.department_name,section_name:r.section_name,team_name:r.team_name,position_title:r.position_title,days:0,forgot_count:0,ot_day:0,ot_day_night:0,ot_sun_day:0,ot_sun_night_sum:0,ot_holiday_day:0,ot_holiday_night_sum:0,...Object.fromEntries(SUM_KEYS.map(k=>[k,0]))});s.days++;for(const k of SUM_KEYS)s[k]=Math.round(((s[k]||0)+(Number(r[k])||0))*100)/100;s.forgot_count+=r.is_forgot_punch?1:0;s.ot_day=Math.round((s.ot_day+r.ot_morning+r.ot_noon+r.ot_afternoon)*100)/100;s.ot_day_night=Math.round((s.ot_day_night+r.ot_night)*100)/100;s.ot_sun_day=Math.round((s.ot_sun_day+r.ot_sun)*100)/100;s.ot_sun_night_sum=Math.round((s.ot_sun_night_sum+r.ot_sun_night)*100)/100;s.ot_holiday_day=Math.round((s.ot_holiday_day+r.ot_holiday)*100)/100;s.ot_holiday_night_sum=Math.round((s.ot_holiday_night_sum+r.ot_holiday_night)*100)/100}
  const label=OPEN.has(p.status)?'Tạm tính':'Đã chốt công';return Object.values(by).map(s=>({...s,summary_status:label}))}
 // Forgot-punch alert: at most once / person / work day (dedup_key), digest of several days (7.3.17).
 function runForgotAlerts(){const out=[];for(const r of Object.values(state.rows).filter(r=>r.is_forgot_punch)){const pending=state.requests.some(x=>['forgot','supplement'].includes(x.kind)&&x.employee_code===r.employee_code&&x.date===r.work_date&&x.status==='Chờ duyệt');if(pending)continue;const n=notify('NTF-ADV',{audience:'Nhân viên',dedup:'forgot:'+r.employee_code+':'+r.work_date,text:'Thiếu dữ liệu chấm công ngày '+r.work_date.split('-').reverse().join('/')+'.'});if(n)out.push(n)}return out}

 reset();
 return Object.freeze({
  ROLES,PERIOD_STATUS,EMPLOYEES:clone(EMPLOYEES),get SHIFTS(){return CFG()?CFG().engineShifts():clone(SHIFTS)},
  shiftUsage,refreshDates(from,to){for(const e of EMPLOYEES)refreshRange(e.code,from,to)},UNITS:clone(ORG.units),LEGAL:clone(ORG.legal),KIND,
  get role(){return role},setRole(r){role=ROLES[r]?r:'superadmin';try{localStorage.setItem(ROLE_KEY,role)}catch{}},can:a=>can(a),inScope:c=>inScope(c),today,setToday(v){todayOverride=v||null},reset,failNextSave(){failNext=true},setNotifyFail(v){notifyFail=Boolean(v)},
  employee:c=>clone(employee(c)),employees:()=>EMPLOYEES.filter(e=>inScope(e.code)).map(e=>({...clone(e),unit_label:unit(e.unit).team,legal_entity:ORG.legal[unit(e.unit).legal]})),unit:id=>clone(unit(id)),shift:c=>clone(shift(c)),
  periods:()=>clone(state.periods),period:id=>clone(periodById(id)),periodOf:d=>clone(periodOf(d)),currentPeriod:()=>clone(periodOf(today())||state.periods[1]),
  compute:(c,d)=>clone(compute(c,d)),effectiveShift:(c,d)=>clone(effectiveShift(c,d)),standardFor:(code,d)=>clone(standardFor(code,d,periodOf(d))),effectiveWindow:(c,m)=>clone(effectiveWindow(shift(c),m)),
  rows,row:id=>clone(state.rows[id]),recalc,editRow,undoManual,lockRows,unlockRows,history,lockReason:id=>state.rows[id]?lockReason(state.rows[id]):'',EDITABLE,
  closePeriod,reopenPeriod,
  requests,request:id=>clone(state.requests.find(r=>r.id===id)),saveRequest,bulkCreate,bulkUpdate,removeRequests,setRequestStatus,validateRequest:(k,r)=>validateRequest(k,r),
  transfers,saveTransfer,endTemporary,cancelTransfer,
  rosters,roster:id=>rosters().find(r=>r.id===id)||null,createRoster,saveRosterCells,publishRoster,deleteRoster,rosterCheck,weekDays,
  managerList,managerOf,managerEmployees,addManager,setOtRequired,assignEmployees,unassignEmployee,setManager,otApprovers,NO_APPROVER,simulateHrChange,simulatePositionChange,positions:()=>clone(POSITIONS),managed:c=>managed(c),
  logs,devices:()=>clone(state.devices),syncDevices,setDeviceSync,
  summary,notifications:()=>clone(state.notifications),notify:(event,o)=>clone(notify(event,o)),employeesByShiftTypes,swapFor:(c,d)=>clone(swapFor(c,d,effectiveShift(c,d))),runForgotAlerts,audit:()=>clone(state.audit),
  addLog(p){state.logs.push({log_id:state.logs.length+1,created_at:now(),...p})},addRequest(r){state.requests.unshift({status:'Đã duyệt',source:'Thủ công',created_by:'Test',created_at:now(),...r})},addHoliday(h){HOLIDAYS.push(h)},
  time:{rel,at,hm,fmtMin,addDays,dayKey}})
})();
