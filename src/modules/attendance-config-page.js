/* HRM · Chấm công — 5 configuration pages (Loại ca, Ca làm việc, Chính sách tính công, Ngày Lễ / Tết, Chuyên cần).
   Plugs tab specifications and record openers into SEVAGO_ATTENDANCE_OPS_PAGE (shared Data Page, Master Table,
   Master Record, dialogs). Data: SEVAGO_ATTENDANCE_CONFIG (session Mock). Chính sách tính công is a read-only view of
   the owners (D01); Chuyên cần shows sample policies only and never produces payroll money (D06/D07). */
window.SEVAGO_ATTENDANCE_CONFIG_PAGE=Object.freeze({
 PAGES:Object.freeze({
  'shift-types':{title:'Loại ca',tabs:[['types','Loại ca']]},
  shifts:{title:'Ca làm việc',tabs:[['shifts','Ca làm việc']]},
  policies:{title:'Chính sách tính công',tabs:[['policy','Theo Loại ca'],['priority','Thứ tự xử lý']]},
  holidays:{title:'Ngày lễ & Làm bù',tabs:[['holidays','Ngày lễ / Tết'],['swaps','Hoán đổi ngày làm việc']]},
  diligence:{title:'Chuyên cần',tabs:[['diligence','Chính sách chuyên cần']]}}),
 build(x){
  const C=SEVAGO_ATTENDANCE_CONFIG,O=SEVAGO_ATTENDANCE_OPS,{T,N,I,Dt,DT,S,B,dmy,toast,errText,dialogs,openRecord,closeRecord,after,ui,relatedTable,peopleSelection}=x;
  const UNIT=[{value:'MINUTES',label:'Phút'},{value:'HOURS',label:'Giờ'}];
  const ACTION={CREATE:'Tạo mới',UPDATE:'Cập nhật',UPGRADE_VERSION:'Nâng cấp phiên bản',PUBLISH_VERSION:'Áp dụng phiên bản',DEACTIVATE:'Ngừng dùng',REACTIVATE:'Kích hoạt'};
  const SHIFT_TONES={'Đang áp dụng':'green','Ngừng hoạt động':'neutral'};
  const time=(key,label,extra)=>({key,label,type:'text',maxLength:5,help:'HH:mm',...extra});
  // Clock-time hint only while typing; system fields only in view mode.
  const forMode=(mode,sections)=>mode==='view'?sections.map(sec=>sec.fields?{...sec,fields:sec.fields.map(f=>f.help==='HH:mm'?{...f,help:undefined}:f)}:sec):sections.map(sec=>sec.fields?{...sec,fields:sec.fields.filter(f=>!f.system)}:sec);
  const ro=(key,label,extra)=>({key,label,type:'readonly',...extra});
  const on=k=>r=>Boolean(r[k]),fixed=(k,m)=>r=>Boolean(r[k])&&r[m]==='FIXED';
  const pair=(key,label,visible)=>{const unit=key.endsWith('_value')?key.replace(/_value$/,'_unit'):key+'_unit';return [{key,label,type:'integer',min:0,visible},{key:unit,label:'Đơn vị',type:'select',required:true,options:UNIT,visible}]};
  const deny=()=>C.canEdit()?'':'Chỉ xem · Vai trò hiện tại không có quyền cấu hình.';
  const fail=e=>toast(errText(e),'error');
  const later=fn=>setTimeout(fn);

  /* ---------- Loại ca ---------- */
  const typeSections=mode=>forMode(mode,[
   {id:'general',title:'Thông tin chung',columns:3,fields:[
    {key:'code',label:'Mã loại ca',type:'text',required:true,maxLength:30,readOnly:(r,c)=>c.mode!=='create'},
    {key:'name',label:'Tên loại ca',type:'text',required:true,maxLength:150},
    {key:'company_ids',label:'Công ty áp dụng',type:'multiselect',required:true,options:()=>C.companyOptions()},
    {key:'standard_calendar_code',label:'Lịch công chuẩn liên kết',type:'select',required:true,options:r=>{const o=C.calendarOptions(r.company_ids);return r.standard_calendar_code&&!o.some(x=>x.value===r.standard_calendar_code)?[...o,{value:r.standard_calendar_code,label:C.calendarName(r.standard_calendar_code)}]:o}},
    {key:'effective_date',label:'Ngày bắt đầu hiệu lực',type:'date',required:true},
    {key:'pay_3p',label:'Hưởng Lương 3P',type:'checkbox',onLabel:'Có'},
    ro('version_label','Phiên bản',{system:true}),ro('status_label','Trạng thái',{system:true}),{key:'valid_to',label:'Ngày hết hiệu lực',type:'date',readOnly:true,system:true},ro('updated_by','Người sửa',{system:true}),{key:'updated_at',label:'Thời gian sửa',type:'datetime',readOnly:true,system:true}]},
   {id:'conversion',title:'Quy đổi công',columns:3,fields:[
    {key:'interval_value',label:'Khoảng thời gian quy đổi tính công',type:'integer',required:true,min:1,max:1440},
    {key:'interval_unit',label:'Đơn vị tính',type:'select',required:true,options:UNIT,help:'/ 1 lần ghi nhận công'},
    {key:'monthly_leave_hours',label:'Số giờ phép mỗi tháng (giờ)',type:'decimal',required:true,min:0,numberFormat:{decimalPlaces:2}}]},
   {id:'ot-day',title:'OT ban ngày',columns:4,fields:[
    {key:'morning_ot_enabled',label:'Bật OT Sáng',type:'switch',onLabel:'Bật',offLabel:'Tắt'},
    time('morning_from_time','OT Sáng – Từ giờ',{required:on('morning_ot_enabled'),visible:on('morning_ot_enabled')}),
    {key:'morning_to_mode',label:'OT Sáng – Cách xác định Đến giờ',type:'select',required:on('morning_ot_enabled'),visible:on('morning_ot_enabled'),options:[{value:'BEFORE_SHIFT',label:'Trước giờ vào ca'},{value:'FIXED',label:'Mốc giờ cố định'}]},
    time('morning_to_time','OT Sáng – Mốc giờ cố định',{required:fixed('morning_ot_enabled','morning_to_mode'),visible:fixed('morning_ot_enabled','morning_to_mode')}),
    ...pair('morning_min_value','OT Sáng – Tối thiểu OT',on('morning_ot_enabled')),
    {key:'noon_ot_enabled',label:'Bật OT Trưa',type:'switch',onLabel:'Bật',offLabel:'Tắt',help:'Bám giờ nghỉ trưa chuẩn của Ca'},
    ...pair('noon_min_value','OT Trưa – Tối thiểu OT',on('noon_ot_enabled')),
    {key:'afternoon_ot_enabled',label:'Bật OT Chiều',type:'switch',onLabel:'Bật',offLabel:'Tắt'},
    {key:'afternoon_from_mode',label:'OT Chiều – Cách xác định Từ giờ',type:'select',required:on('afternoon_ot_enabled'),visible:on('afternoon_ot_enabled'),options:[{value:'AFTER_SHIFT',label:'Sau giờ kết thúc ca'},{value:'FIXED',label:'Mốc giờ cố định'}]},
    time('afternoon_from_time','OT Chiều – Mốc giờ cố định',{required:fixed('afternoon_ot_enabled','afternoon_from_mode'),visible:fixed('afternoon_ot_enabled','afternoon_from_mode')}),
    time('afternoon_to_time','OT Chiều – Đến giờ',{required:on('afternoon_ot_enabled'),visible:on('afternoon_ot_enabled')}),
    ...pair('afternoon_min_value','OT Chiều – Tối thiểu OT',on('afternoon_ot_enabled')),
    ...pair('min_day_ot_weekend','Nghỉ cuối tuần – Tối thiểu OT'),
    ...pair('min_day_ot_holiday','Ngày Lễ/Tết – Tối thiểu OT')]},
   {id:'ot-night',title:'OT ban đêm',columns:4,fields:[
    {key:'night_ot_enabled',label:'Bật/Tắt tổng OT ban đêm',type:'switch',onLabel:'Bật',offLabel:'Tắt'},
    time('night_from_time','Khung đêm – Từ giờ',{required:on('night_ot_enabled'),visible:on('night_ot_enabled')}),
    {key:'night_to_mode',label:'Khung đêm – Mốc kết thúc',type:'select',required:on('night_ot_enabled'),visible:on('night_ot_enabled'),options:[{value:'FIXED',label:'Đến giờ hôm sau'},{value:'BEFORE_NEXT_SHIFT',label:'Trước giờ vào ca hôm sau'}]},
    time('night_to_time','Khung đêm – Đến giờ hôm sau',{required:fixed('night_ot_enabled','night_to_mode'),visible:fixed('night_ot_enabled','night_to_mode')}),
    ...pair('min_night_ot_normal','Ngày thường – Tối thiểu OT',on('night_ot_enabled')),
    ...pair('min_night_ot_weekend','Nghỉ cuối tuần – Tối thiểu OT',on('night_ot_enabled')),
    ...pair('min_night_ot_holiday','Ngày Lễ/Tết – Tối thiểu OT',on('night_ot_enabled'))]},
   ...(mode==='view'?[
    {id:'versions',title:'Lịch sử phiên bản',related:{key:'versions',title:'Lịch sử phiên bản',open:r=>openType(r.id),columns:[T('version','Phiên bản',100),Dt('effective_date','Ngày hiệu lực'),Dt('valid_to','Ngày hết hiệu lực',140),S('status','Trạng thái',Object.keys(C.ST_TONES),C.ST_TONES),T('updated_by','Người sửa',150),DT('updated_at','Thời gian sửa')]}},
    {id:'shifts',title:'Ca làm việc liên kết',related:{key:'shift_rows',title:'Ca làm việc liên kết',empty:'Chưa có Ca làm việc liên kết.',columns:[T('code','Mã ca',120),T('name','Tên ca',200),T('company_label','Công ty',180),T('time','Giờ làm',140),S('status','Trạng thái',Object.keys(SHIFT_TONES),SHIFT_TONES)]}},
    {id:'audit',title:'Nhật ký thay đổi',related:{key:'audit_rows',title:'Nhật ký thay đổi',columns:[DT('at','Thời gian',170),T('by','Người thực hiện',150),T('action_label','Thao tác',170),T('version','Phiên bản',100),T('diff','Thay đổi',360)]}}]:[])]);
  function openTypeCreate(){if(!C.canEdit()){toast(deny(),'error');return}
   const schema={id:'attendance-shift-type-new',recordType:'attendance-shift-type',label:'Loại ca',layout:'standard',title:()=>'Thêm Loại ca',labels:{create:'Lưu'},sections:typeSections('create'),validate:r=>C.validateType(r,{mode:'create'})};
   openRecord({schema,record:{...C.POLICY_DEFAULTS,code:'',name:'',company_ids:[],standard_calendar_code:'',effective_date:C.lockDate()&&C.lockDate()>=x.today()?null:x.today()},mode:'create',permissions:{create:true},
    onSave:async d=>{const v=C.createType({...d,code:String(d.code||'').trim().toUpperCase()});later(()=>{openType(v.id);toast('Đã tạo Loại ca '+v.code+' · '+C.ST_STATUS[v.status]+'.')});after();return d}})}
  function openType(id,mode='view',opts={}){const v=C.typeVersion(id);if(!v){toast('Không tìm thấy Loại ca.','error');return}
   const readonly=Boolean(opts.readonly),editable=!readonly&&C.canEdit()&&['DRAFT','SCHEDULED'].includes(v.status);if(mode==='edit'&&!editable)mode='view';
   const record={...v,version_label:'v'+v.version,status_label:C.ST_STATUS[v.status],versions:C.typeVersions(v.code),shift_rows:C.listShifts().filter(s=>s.shift_type_code===v.code),audit_rows:C.typeHistory(v.code).map(h=>({...h,action_label:ACTION[h.action]||h.action}))};
   const can=!readonly&&C.canEdit(),st=v.status;
   const actions=readonly?[]:[
    {id:'publish',label:st==='SCHEDULED'?'Áp dụng ngay':'Áp dụng',icon:'play',primary:true,priority:100,permission:'act',visible:()=>['DRAFT','SCHEDULED'].includes(st),run:()=>publishType(id,st==='SCHEDULED')},
    {id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',priority:90,visible:()=>editable},
    {id:'upgrade',label:'Nâng cấp phiên bản',icon:'layers',primary:true,priority:100,permission:'act',visible:()=>st==='ACTIVE',run:()=>upgradeType(v.code)},
    {id:'deactivate',label:'Ngừng dùng',icon:'pause',priority:20,permission:'act',visible:()=>st==='ACTIVE',run:()=>deactivateType(v.code)},
    {id:'reactivate',label:'Kích hoạt',icon:'play',primary:true,priority:100,permission:'act',visible:()=>st==='INACTIVE',run:()=>reactivateType(v.code)},
    {id:'remove',label:st==='SCHEDULED'?'Hủy bản chờ':'Xóa bản nháp',icon:'delete',priority:10,permission:'act',visible:()=>['DRAFT','SCHEDULED'].includes(st),run:()=>removeVersion(id)}];
   const reason=readonly?'Chỉ xem · Chỉnh sửa tại Loại ca.':!C.canEdit()?deny():st==='EXPIRED'?'Chỉ xem · Phiên bản Hết hiệu lực.':st==='ACTIVE'?'Phiên bản Đang áp dụng: thay đổi qua Nâng cấp phiên bản.':'';
   const schema={id:'attendance-shift-type',recordType:'attendance-shift-type',label:'Loại ca',layout:'standard',title:(m,r)=>(m==='edit'?'Chỉnh sửa · ':'')+r.code+' · '+r.name+' · v'+r.version,labels:{save:'Lưu'},onEdit:()=>openType(id,'edit'),
    sections:typeSections(mode),actions,validate:r=>mode==='view'?{}:C.validateType(r,{original:v})};
   openRecord({schema,record,mode,permissions:{update:editable,act:can,hidden:[...(editable?[]:['update']),...(can?[]:['act']),'duplicate','delete'],reason},
    onSave:async d=>{const saved=C.updateType(id,d);later(()=>{openType(id);toast('Đã lưu Loại ca '+saved.code+' v'+saved.version+'.')});after();return d}})}
  async function upgradeType(code){try{const v=C.upgradeType(code);if(x.editor())closeRecord();after();openType(v.id,'edit');toast('Đã tạo bản Nháp v'+v.version+' từ phiên bản đang áp dụng.')}catch(e){if(e.existing&&await dialogs.ask({title:'Đã có bản Nháp',message:e.message+' Mở bản Nháp để tiếp tục chỉnh sửa?',confirmLabel:'Mở bản Nháp'}))openType(e.existing,'edit');else if(!e.existing)fail(e)}}
  async function publishType(id,immediate){const v=C.typeVersion(id);const eff=immediate?x.today():v.effective_date,future=eff>x.today();
   if(!await dialogs.ask({title:(immediate?'Áp dụng ngay':'Áp dụng')+' '+v.code+' v'+v.version+'?',message:future?'Phiên bản chuyển sang Chờ hiệu lực và tự áp dụng lúc 00:00 ngày '+dmy(eff)+'. Phiên bản trước dùng đến '+dmy(prevDay(eff))+'.':'Phiên bản áp dụng từ '+dmy(eff)+'. Phiên bản trước hết hiệu lực từ ngày này; ngày công trong kỳ mở được tính lại theo phiên bản mới.',confirmLabel:immediate?'Áp dụng ngay':'Áp dụng'}))return;
   try{const r=C.publishType(id,{immediate});if(x.editor())closeRecord();after();openType(r.id);toast('Đã áp dụng '+r.code+' v'+r.version+' · '+C.ST_STATUS[r.status]+'.')}catch(e){fail(e)}}
  const prevDay=d=>{const t=new Date(d+'T00:00:00');t.setDate(t.getDate()-1);return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0')};
  async function removeVersion(id){const v=C.typeVersion(id),draft=v.status==='DRAFT';if(!await dialogs.ask({title:(draft?'Xóa bản Nháp ':'Hủy bản Chờ hiệu lực ')+v.code+' v'+v.version+'?',message:draft?'Bản Nháp bị xóa; phiên bản đang áp dụng giữ nguyên.':'Bản chờ bị hủy; phiên bản trước tiếp tục hiệu lực không thời hạn.',confirmLabel:draft?'Xóa':'Hủy bản chờ',danger:true}))return;
   try{const r=C.removeVersion(id);if(x.editor())closeRecord();after();const rep=r.removedCode?null:C.representative(v.code);if(rep)openType(rep.id);toast(draft?'Đã xóa bản Nháp.':'Đã hủy bản Chờ hiệu lực.')}catch(e){fail(e)}}
  async function deactivateType(code){if(!await dialogs.ask({title:'Ngừng dùng Loại ca '+code+'?',message:'Loại ca không dùng cho Ca làm việc mới; dữ liệu lịch sử giữ nguyên.',confirmLabel:'Ngừng dùng',danger:true}))return;
   try{const r=C.deactivateType(code);if(x.editor())closeRecord();after();toast('Đã ngừng dùng '+r.code+'.')}catch(e){fail(e)}}
  async function reactivateType(code){try{const r=C.reactivateType(code);if(x.editor())closeRecord();after();toast('Đã kích hoạt '+r.code+'.')}catch(e){fail(e)}}

  /* ---------- Ca làm việc ---------- */
  const typeCompanies=code=>{const t=code&&C.representative(code);if(!t)return C.companyOptions().filter(o=>o.value!=='ALL');const ids=t.company_ids.includes('ALL')?C.companyOptions().filter(o=>o.value!=='ALL').map(o=>o.value):t.company_ids;return ids.map(v=>({value:v,label:C.companyLabel(v)}))};
  const shiftSections=mode=>forMode(mode,[
   {id:'general',title:'Thông tin chung',columns:3,fields:[
    {key:'code',label:'Mã ca làm việc',type:'text',required:true,maxLength:20,readOnly:(r,c)=>c.mode!=='create'},
    {key:'name',label:'Tên ca làm việc',type:'text',required:true,maxLength:100},
    {key:'shift_type_code',label:'Loại ca làm việc',type:'select',required:true,options:(r,c)=>C.typeOptions(c.mode==='view'||Boolean(r.code&&mode!=='create'))},
    {key:'company_id',label:'Công ty',type:'select',required:true,options:r=>typeCompanies(r.shift_type_code)},
    ro('calendar_label','Lịch công chuẩn liên kết'),
    ro('status_label','Trạng thái',{system:true}),ro('assigned_label','Số người áp dụng',{system:true}),ro('created_by','Người tạo',{system:true}),{key:'created_at',label:'Thời gian tạo',type:'datetime',readOnly:true,system:true},
    {key:'description',label:'Ghi chú',type:'textarea',span:2,maxLength:255}]},
   {id:'time',title:'Khung giờ làm việc',columns:4,fields:[
    time('start_time','Giờ vào ca',{required:true}),time('break_lunch_start','Bắt đầu nghỉ trưa'),time('break_lunch_end','Kết thúc nghỉ trưa'),time('end_time','Giờ hết ca',{required:true}),
    {key:'has_afternoon_break',label:'Có nghỉ ca chiều/tối',type:'switch',onLabel:'Có',offLabel:'Không'},
    time('break_afternoon_start','Bắt đầu nghỉ chiều/tối',{required:on('has_afternoon_break'),visible:on('has_afternoon_break')}),
    time('break_afternoon_end','Kết thúc nghỉ chiều/tối',{required:on('has_afternoon_break'),visible:on('has_afternoon_break')}),
    {key:'is_overnight',label:'Ca làm việc qua đêm',type:'checkbox',onLabel:'Qua đêm'}]},
   {id:'summary',title:'Thời lượng (giờ)',columns:3,fields:[
    {key:'presence_hours',label:'Thời gian hiện diện',type:'decimal',readOnly:true,numberFormat:{decimalPlaces:2}},
    {key:'total_break_hours',label:'Tổng thời gian nghỉ',type:'decimal',readOnly:true,numberFormat:{decimalPlaces:2}},
    {key:'actual_work_hours',label:'Giờ làm thực tế',type:'decimal',readOnly:true,numberFormat:{decimalPlaces:2}}]},
   ...(mode==='view'?[{id:'ranges',title:'Thiết lập giờ chấm công',related:{key:'range_rows',title:'Thiết lập giờ chấm công',empty:'Chưa sinh được dải: Loại ca chưa có phiên bản hiệu lực.',columns:[T('kind','Loại',100),T('from','Từ giờ',110),T('to','Đến giờ',110),B('next_day','Hôm sau',100),N('work_hours','Công ghi nhận (giờ)',160),N('penalty_hours','Giờ phạt (giờ)',130),B('flag','Phạt đi trễ / về sớm',170),T('category','Loại công',120),T('block','Block quy đổi',120),T('version','Phiên bản Loại ca',150)]}}]:[])]);
  const shiftCalc=r=>{const h=C.hoursOf(r),t=r.shift_type_code&&C.representative(r.shift_type_code);return {presence_hours:h.presence,total_break_hours:h.breaks,actual_work_hours:h.actual,calendar_label:t?C.calendarName(t.standard_calendar_code):''}};
  const BLANK_SHIFT={code:'',name:'',shift_type_code:'',company_id:'',start_time:'08:00',end_time:'17:00',break_lunch_start:'12:00',break_lunch_end:'13:00',has_afternoon_break:false,break_afternoon_start:'',break_afternoon_end:'',is_overnight:false,description:''};
  function openShiftCreate(){if(!C.canEdit()){toast(deny(),'error');return}
   const schema={id:'attendance-shift-new',recordType:'attendance-shift',label:'Ca làm việc',layout:'standard',title:()=>'Thêm Ca làm việc',labels:{create:'Lưu'},sections:shiftSections('create'),calculate:shiftCalc,validate:r=>C.validateShift(r,{mode:'create'})};
   openRecord({schema,record:{...BLANK_SHIFT},mode:'create',permissions:{create:true},onSave:async d=>{const s=C.createShift({...d,code:String(d.code||'').trim().toUpperCase()});later(()=>{openShift(s.code);toast('Đã tạo Ca làm việc '+s.code+'.')});after();return d}})}
  function openShift(code,mode='view',opts={}){const s=C.getShift(code);if(!s){toast('Không tìm thấy Ca làm việc.','error');return}const can=!opts.readonly&&C.canEdit();if(mode==='edit'&&!can)mode='view';
   const record={...s,status_label:s.status,assigned_label:String(s.assigned_employees_count),range_rows:C.ranges(code)};
   const actions=opts.readonly?[]:[{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100},
    {id:'deactivate',label:'Ngừng hoạt động',icon:'pause',permission:'act',priority:30,visible:()=>s.raw_status==='ACTIVE',run:()=>setShiftStatus(code,'INACTIVE')},
    {id:'reactivate',label:'Kích hoạt',icon:'play',permission:'act',priority:30,visible:()=>s.raw_status==='INACTIVE',run:()=>setShiftStatus(code,'ACTIVE')},
    {id:'remove',label:'Xóa',icon:'delete',permission:'act',priority:10,run:()=>deleteShift(code)}];
   const schema={id:'attendance-shift',recordType:'attendance-shift',label:'Ca làm việc',layout:'standard',title:(m,r)=>(m==='edit'?'Chỉnh sửa · ':'')+r.code+' · '+r.name,labels:{save:'Lưu'},onEdit:()=>openShift(code,'edit'),
    sections:shiftSections(mode),calculate:shiftCalc,actions,validate:r=>mode==='view'?{}:C.validateShift(r,{original:s})};
   openRecord({schema,record,mode,permissions:{update:can,act:can,hidden:[...(can?[]:['update','act']),'duplicate','delete'],reason:opts.readonly?'Chỉ xem · Chỉnh sửa tại Ca làm việc.':deny()},
    onSave:async d=>{const saved=C.updateShift(code,d);later(()=>{openShift(code);toast('Đã lưu Ca làm việc '+saved.code+'. Ngày công đã tính giữ nguyên; áp dụng khi Tính công.')});after();return d}})}
  async function setShiftStatus(code,status){const off=status==='INACTIVE';if(off&&!await dialogs.ask({title:'Ngừng hoạt động ca '+code+'?',message:'Ca không còn hiển thị khi phân ca mới; lịch sử chấm công giữ nguyên.',confirmLabel:'Ngừng hoạt động',danger:true}))return;
   try{C.setShiftStatus(code,status);if(x.editor())closeRecord();after();toast((off?'Đã ngừng hoạt động ':'Đã kích hoạt ')+code+'.')}catch(e){fail(e)}}
  async function deleteShift(code){if(!await dialogs.ask({title:'Xóa ca làm việc '+code+'?',message:'Chỉ xóa được ca chưa từng gán phân ca và chưa phát sinh dữ liệu chấm công.',confirmLabel:'Xóa',danger:true}))return;
   try{C.deleteShift(code);if(x.editor())closeRecord();after();toast('Đã xóa ca làm việc '+code+'.')}catch(e){fail(e)}}

  /* ---------- Ngày Lễ / Tết ---------- */
  const holidaySections=[{id:'general',title:'Thông tin kỳ lễ',columns:2,fields:[
   {key:'code',label:'Mã kỳ lễ',type:'text',required:true,maxLength:30},
   {key:'name',label:'Tên ngày lễ',type:'text',required:true,maxLength:150},
   {key:'from',label:'Từ ngày',type:'date',required:true},
   {key:'to',label:'Đến ngày',type:'date',required:true},
   {key:'has_duty_types',label:'Có Loại ca bắt buộc đi làm vào ngày Lễ này?',type:'switch',onLabel:'Có',offLabel:'Không'},
   {key:'duty_types',label:'Loại ca bắt buộc đi làm',type:'multiselect',required:on('has_duty_types'),visible:on('has_duty_types'),options:()=>C.typeOptions(true)}]}];
  function openHoliday(id,mode='view'){const h=id?C.holiday(id):{code:'',name:'',from:null,to:null,has_duty_types:false,duty_types:[]};if(id&&!h){toast('Không tìm thấy kỳ lễ.','error');return}
   const locked=Boolean(id&&C.lockDate()&&h.from<=C.lockDate()),can=C.canEdit()&&!locked;if(mode!=='create'&&!can)mode='view';
   const schema={id:'attendance-holiday',recordType:'attendance-holiday',label:'Ngày Lễ / Tết',layout:'standard',title:(m,r)=>m==='create'?'Thêm kỳ lễ':(m==='edit'?'Chỉnh sửa · ':'')+r.code+' · '+r.name,labels:{create:'Lưu',save:'Lưu'},onEdit:()=>openHoliday(id,'edit'),sections:holidaySections,
    actions:[{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100},{id:'remove',label:'Xóa',icon:'delete',permission:'act',priority:10,visible:()=>Boolean(id),run:()=>deleteHoliday(id)}],
    validate:r=>mode==='view'?{}:C.validateHoliday(r,id)};
   openRecord({schema,record:h,mode,permissions:{create:C.canEdit(),update:can,act:can,hidden:[...(can?[]:['update','act']),'duplicate','delete'],reason:locked?'Chỉ xem · Kỳ lễ thuộc kỳ công đã khóa sổ.':deny()},
    onSave:async d=>{const saved=C.saveHoliday({...d,id,code:String(d.code||'').trim().toUpperCase()});later(()=>{closeRecord();toast((id?'Đã lưu ':'Đã tạo ')+'kỳ lễ '+saved.code+'.')});after();return d}})}
  async function deleteHoliday(id){const h=C.holiday(id);if(!await dialogs.ask({title:'Xóa kỳ lễ '+h.code+'?',message:'Ngày công từ '+dmy(h.from)+' đến '+dmy(h.to)+' trong kỳ mở được tính lại như ngày thường.',confirmLabel:'Xóa',danger:true}))return;
   try{C.deleteHoliday(id);if(x.editor())closeRecord();after();toast('Đã xóa kỳ lễ '+h.code+'.')}catch(e){fail(e)}}

  /* ---------- Hoán đổi ngày làm việc (7.3.18) ---------- */
  const empLabel=e=>{const u=O.unit(e.unit)||{};return e.code+' · '+e.name+' · '+(e.legal_entity||'')+' · '+(u.division||'')+' · '+(u.department||'')};
  const exceptionRows=codes=>(codes||[]).map(c=>{const e=O.employee(c),u=e&&O.unit(e.unit)||{};return {id:c,employee_code:c,employee_name:e?.name||'',company:u.legal?O.LEGAL[u.legal]:'',division:u.division||'',department:u.department||''}});
  const swapSections=mode=>forMode(mode,[
   {id:'general',title:'Thông tin đợt hoán đổi',columns:2,fields:[
    {key:'name',label:'Tên đợt hoán đổi',type:'text',required:true,maxLength:200,span:2},
    ro('status_label','Trạng thái',{system:true}),ro('created_by','Người tạo',{system:true}),{key:'created_at',label:'Thời gian tạo',type:'datetime',readOnly:true,system:true},ro('updated_by','Người cập nhật',{system:true}),
    {key:'note',label:'Ghi chú',type:'textarea',span:2,maxLength:500}]},
   {id:'dates',title:'Cặp ngày hoán đổi',columns:2,fields:[
    {key:'off_date',label:'Ngày nghỉ bù',type:'date',required:true,help:'Công chuẩn gốc > 0h'},
    {key:'work_date',label:'Ngày làm bù',type:'date',required:true,help:'Công chuẩn gốc = 0h'}]},
   {id:'scope',title:'Đối tượng áp dụng',columns:2,fields:[
    {key:'shift_type_codes',label:'Loại ca áp dụng',type:'multiselect',required:true,span:2,searchable:true,options:r=>C.swapTypeOptions(r)},
    {key:'exceptions',label:'Nhân sự ngoại lệ không áp dụng',type:'multiselect',span:2,searchable:true,visible:(r,c)=>c.mode!=='view',options:()=>O.employees().map(e=>({value:e.code,label:empLabel(e)})),selection:peopleSelection?.(undefined,'Chọn nhân sự ngoại lệ')}]},
   ...(mode==='view'?[
    {id:'exceptions',title:'Nhân sự ngoại lệ không áp dụng',related:{key:'exception_rows',title:'Nhân sự ngoại lệ không áp dụng',empty:'Không có nhân sự ngoại lệ.',toolbar:{features:{search:true,filter:false,sort:false,group:false,columns:false,refresh:false,more:false,export:true}},pagination:'auto',export:{filename:'SEVAGO_Hoan_doi_ngoai_le',sheetName:'Nhân sự ngoại lệ'},columns:[T('employee_code','MSNV',110),T('employee_name','Họ và tên',180),T('company','Công ty',200),T('division','Khối',160),T('department','Phòng ban',220)]}},
    {id:'history',title:'Lịch sử thao tác',related:{key:'history_rows',title:'Lịch sử thao tác',columns:[DT('at','Thời gian',170),T('by','Người thao tác',150),T('action_label','Hành động',130),T('changes','Nội dung thay đổi',360),T('warning','Kết quả xác nhận cảnh báo',280)]}}]:[])]);
  const swapEditable=s=>Boolean(s&&C.canEdit()&&s.raw_status==='ACTIVE'&&!s.locked);
  const swapReason=s=>!C.canEdit()?deny():s.raw_status==='DELETED'?'Chỉ xem · Đợt hoán đổi đã xóa đăng ký.':s.locked?'Chỉ xem · Có ngày thuộc kỳ công đã khóa sổ.':'';
  // Shared dialog listing affected requests (AC-04 / AC-07); never edits or cancels them.
  async function conflictDialog(rows,{title,message,confirmLabel,cancelLabel,danger}){let table=null;
   const ok=await dialogs.ask({title,message,confirmLabel,danger,init:d=>{const body=d.querySelector('.sr-dialog-content');if(cancelLabel)d.querySelector('.dialog-footer [data-modal-close]').textContent=cancelLabel;if(rows.length&&relatedTable)table=relatedTable(body,rows,{key:'swap-conflicts',title:'Đơn từ bị ảnh hưởng',columns:[T('employee','Nhân sự',200),T('request_id','Mã đơn',120),T('kind_label','Loại đơn',140),Dt('date','Ngày'),T('status','Trạng thái đơn',140)]})}});
   Promise.resolve(table).then(t=>t?.destroy?.());return ok}
  const remindToast=dates=>{if(dates?.length)setTimeout(()=>toast('Nhắc HR: chạy lại [Tính công] cho ngày '+dates.map(dmy).join(', ')+' để đồng bộ Bảng dữ liệu chấm công.','warning'),50)};
  const notifiedText=n=>n?' Đã gửi thông báo tới '+n+' nhân sự có đơn liên quan và quản lý trực tiếp.':'';
  function openSwap(id,mode='view'){const blank={name:'',off_date:null,work_date:null,shift_type_codes:[],exceptions:[],note:''};const s=id?C.swap(id):blank;if(id&&!s){toast('Không tìm thấy đợt hoán đổi.','error');return}
   if(!id&&!C.canEdit()){toast(deny(),'error');return}
   const can=id?swapEditable(s):C.canEdit();if(mode!=='create'&&!can)mode='view';
   const record={...s,status_label:s.status||'',exception_rows:exceptionRows(s.exceptions),history_rows:id?C.swapHistory(id):[]};
   const schema={id:id?'attendance-swap':'attendance-swap-new',recordType:'attendance-swap',label:'Hoán đổi ngày làm việc',layout:'standard',title:(m,r)=>m==='create'?'Thêm hoán đổi ngày':(m==='edit'?'Chỉnh sửa · ':'')+r.name,labels:{create:'Lưu hoán đổi',save:'Lưu hoán đổi'},onEdit:()=>openSwap(id,'edit'),sections:swapSections(mode),
    actions:id?[{id:'edit',label:'Sửa',icon:'edit',permission:'update',primary:true,priority:100},{id:'remove',label:'Xóa đăng ký',icon:'delete',permission:'act',priority:10,run:()=>deleteSwap(id)}]:[],
    validate:r=>mode==='view'?{}:C.validateSwap(r,id)};
   openRecord({schema,record,mode,permissions:{create:C.canEdit(),update:can,act:can,hidden:[...(can?[]:['update','act']),'duplicate','delete'],reason:id?swapReason(s):''},
    onSave:async d=>{const payload={...d,id};let res;
     try{res=C.saveSwap(payload)}catch(e){if(!e.soft)throw e;
      if(!await conflictDialog(e.conflicts,{title:'Cảnh báo: đơn từ bị ảnh hưởng',message:e.message+' Hệ thống không tự động xóa hoặc sửa các đơn này; nhân sự và quản lý trực tiếp sẽ nhận thông báo để chủ động hủy hoặc điều chỉnh.',confirmLabel:'Xác nhận vẫn lưu',cancelLabel:'Quay lại chỉnh sửa'}))throw Object.assign(Error('Chưa lưu · Đã quay lại chỉnh sửa.'),{fields:{}});
      res=C.saveSwap(payload,{confirm:true})}
     later(()=>{openSwap(res.id);toast((id?'Đã lưu ':'Đã tạo ')+'đợt hoán đổi "'+res.name+'" · Đang áp dụng.'+notifiedText(res.notified));remindToast(res.remind)});after();return d}})}
  async function deleteSwap(id){const s=C.swap(id);let conflicts;try{conflicts=C.swapDeleteCheck(id)}catch(e){fail(e);return}
   const ok=await conflictDialog(conflicts,{title:'Xóa đăng ký "'+s.name+'"?',message:(conflicts.length?'Có '+conflicts.length+' đơn từ phát sinh trong Ngày nghỉ bù / Ngày làm bù của nhóm áp dụng. Hệ thống không tự động xóa hay sửa các đơn này. ':'')+'Đợt hoán đổi chuyển sang Đã xóa (lưu vết); lịch gốc được khôi phục khi chạy Tính công.',confirmLabel:'Xác nhận xóa đăng ký',danger:true});if(!ok)return;
   try{const r=C.deleteSwap(id,{confirm:true});if(x.editor())closeRecord();after();toast('Đã xóa đăng ký đợt hoán đổi "'+r.name+'".'+notifiedText(r.notified));remindToast(r.remind)}catch(e){fail(e)}}
  // Năm filter (AC-01) in the shared Page Header scope slot; Loại ca and Trạng thái use the table filters.
  const yearHost=document.createElement('div');yearHost.className='att-ops-period';let yearUI=null;ui.swapYear??='';
  const yearScope=()=>{yearUI?.destroy?.();yearHost.replaceChildren();yearUI=SEVAGO_FORM_FIELDS.create({element:yearHost,bare:true,field:{key:'year',label:'Năm',type:'select',placeholder:'Tất cả năm',options:C.swapYears().map(y=>({value:y,label:'Năm '+y}))},value:ui.swapYear||null,onChange:v=>{ui.swapYear=v||'';x.reload?.('swaps')}});return yearHost};

  /* ---------- Chuyên cần (sample only) ---------- */
  function openDiligence(id){const p=C.listDiligence().find(r=>r.id===id);if(!p){toast('Không tìm thấy chính sách.','error');return}
   const unit=p.absence_unit==='HOURS'?'giờ':'ngày';
   const record={...p,tier_rows:[...p.tiers.map((t,i)=>({id:'T'+i,amount:t.amount,absence:t.absence,late:t.late})),{id:'T-0',amount:0,absence_label:'> '+p.tiers.at(-1).absence,late_label:'> '+p.tiers.at(-1).late}].map(t=>({...t,absence_label:t.absence_label||'≤ '+t.absence,late_label:t.late_label||'≤ '+t.late})),trial_rows:C.trial(id,ui.period)};
   const schema={id:'attendance-diligence',recordType:'attendance-diligence',label:'Chuyên cần',layout:'standard',title:(m,r)=>r.code+' · '+r.name,
    sections:[{id:'general',title:'Thông tin chung',columns:3,fields:[ro('code','Mã chính sách'),ro('name','Tên chính sách'),ro('scope_label','Phạm vi Loại ca'),ro('unit_label','Đơn vị B + KL + PĐX'),ro('status_label','Trạng thái')]},
     {id:'tiers',title:'Bảng mức thưởng (dữ liệu mẫu)',related:{key:'tier_rows',title:'Bảng mức thưởng',columns:[I('amount','Mức (VND)',140),T('absence_label','B + KL + PĐX ('+unit+')',190),T('late_label','Trễ (lần)',120)]}},
     {id:'trial',title:'Thử nghiệm theo kỳ · không dùng tính lương',related:{key:'trial_rows',title:'Thử nghiệm theo kỳ',empty:'Không có nhân viên thuộc phạm vi Loại ca trong kỳ.',columns:[T('employee_code','Mã nhân viên',120),T('employee_name','Họ và tên',180),T('team_name','Tổ / Nhóm',140),N('absence_hours','B + KL + PĐX (giờ)',160),N('absence','Quy đổi ('+unit+')',130),I('late_count','Số lần đi trễ',130),I('amount','Mức thử nghiệm (VND)',170),T('reason','Lý do',300),T('summary_status','Trạng thái công',130)]}}]};
   openRecord({schema,record,mode:'view',permissions:{hidden:['update','duplicate','delete'],reason:'Dữ liệu mẫu · chưa duyệt, không phát sinh tiền.'}})}

  /* ---------- Tab specifications ---------- */
  const view=()=>C.canView();
  const spec={
   types:{perm:view,search:'Tìm mã hoặc tên loại ca...',pinned:['code'],
    columns:[T('code','Mã loại ca',130),T('name','Tên loại ca',220),T('version','Phiên bản',100),T('pending','Phiên bản chờ',150),T('company_label','Công ty áp dụng',200),T('calendar','Lịch công chuẩn',220),I('shifts','Số ca liên kết',130),T('summary','Tóm tắt quy tắc',380),Dt('effective_date','Ngày hiệu lực'),S('status','Trạng thái',Object.keys(C.ST_TONES),C.ST_TONES)],
    rows:()=>C.listTypes(),
    header:()=>C.canEdit()?[{id:'create',label:'Thêm mới',icon:'add',primary:true,shortcut:'F2',run:openTypeCreate}]:[],
    rowActions:()=>({maxPrimary:1,items:['open',
     {id:'edit',label:'Chỉnh sửa',icon:'edit',visible:r=>C.canEdit()&&(['DRAFT','SCHEDULED'].includes(r.raw_status)||Boolean(r.pending_id)),run:r=>openType(['DRAFT','SCHEDULED'].includes(r.raw_status)?r.version_id:r.pending_id,'edit')},
     {id:'upgrade',label:'Nâng cấp phiên bản',icon:'layers',visible:r=>C.canEdit()&&r.raw_status==='ACTIVE',run:r=>upgradeType(r.code)},
     {id:'deactivate',label:'Ngừng dùng',icon:'pause',visible:r=>C.canEdit()&&r.raw_status==='ACTIVE',run:r=>deactivateType(r.code)},
     {id:'reactivate',label:'Kích hoạt',icon:'play',visible:r=>C.canEdit()&&r.raw_status==='INACTIVE',run:r=>reactivateType(r.code)}]}),
    open:r=>openType(r.version_id)},
   shifts:{perm:view,search:'Tìm mã hoặc tên ca...',pinned:['code'],
    columns:[T('code','Mã ca',120),T('name','Tên ca làm việc',200),T('shift_type_code','Loại ca',130),T('company_label','Công ty',180),T('calendar','Lịch công chuẩn',220),T('time','Giờ làm',140),T('breaks','Giờ nghỉ',180),N('presence_hours','Hiện diện (giờ)',130),N('total_break_hours','Nghỉ (giờ)',110),N('actual_work_hours','Làm thực tế (giờ)',150),B('is_overnight','Qua đêm',100),I('assigned_employees_count','Số người áp dụng',150),S('status','Trạng thái',Object.keys(SHIFT_TONES),SHIFT_TONES)],
    rows:()=>C.listShifts(),
    header:()=>C.canEdit()?[{id:'create',label:'Thêm mới',icon:'add',primary:true,shortcut:'F2',run:openShiftCreate}]:[],
    rowActions:()=>({maxPrimary:1,items:['open',
     {id:'edit',label:'Chỉnh sửa',icon:'edit',visible:()=>C.canEdit(),run:r=>openShift(r.code,'edit')},
     {id:'deactivate',label:'Ngừng hoạt động',icon:'pause',visible:r=>C.canEdit()&&r.raw_status==='ACTIVE',run:r=>setShiftStatus(r.code,'INACTIVE')},
     {id:'reactivate',label:'Kích hoạt',icon:'play',visible:r=>C.canEdit()&&r.raw_status==='INACTIVE',run:r=>setShiftStatus(r.code,'ACTIVE')},
     {id:'delete',label:'Xóa',icon:'delete',destructive:true,visible:()=>C.canEdit(),run:r=>deleteShift(r.code)}]}),
    open:r=>openShift(r.code)},
   holidays:{perm:view,search:'Tìm mã hoặc tên kỳ lễ...',pinned:['code'],
    columns:[T('code','Mã kỳ lễ',130),T('name','Tên ngày lễ',220),Dt('from','Từ ngày'),Dt('to','Đến ngày'),I('days','Số ngày',100),B('has_duty_types','Có Loại ca bắt buộc đi làm',210),T('duty_label','Loại ca bắt buộc đi làm',220),T('updated_by','Người cập nhật',150),DT('updated_at','Cập nhật lúc',160)],
    rows:()=>C.listHolidays(),
    header:()=>C.canEdit()?[{id:'create',label:'Thêm mới',icon:'add',primary:true,shortcut:'F2',run:()=>openHoliday(null,'create')}]:[],
    rowActions:()=>({maxPrimary:1,items:['open',
     {id:'edit',label:'Chỉnh sửa',icon:'edit',visible:r=>C.canEdit()&&!r.locked,run:r=>openHoliday(r.id,'edit')},
     {id:'delete',label:'Xóa',icon:'delete',destructive:true,visible:r=>C.canEdit()&&!r.locked,run:r=>deleteHoliday(r.id)}]}),
    open:r=>openHoliday(r.id)},
   swaps:{perm:view,search:'Tìm tên đợt hoán đổi...',pinned:['name'],scope:yearScope,
    columns:[T('name','Tên đợt hoán đổi',280),Dt('off_date','Ngày nghỉ bù',130),Dt('work_date','Ngày làm bù',130),T('types_label','Loại ca áp dụng',240),I('exceptions_count','Ngoại lệ (SL NV)',140),S('status','Trạng thái',Object.keys(C.SWAP_TONES),C.SWAP_TONES)],
    rows:()=>C.listSwaps().filter(r=>!ui.swapYear||r.years.includes(ui.swapYear)),
    header:()=>C.canEdit()?[{id:'create',label:'Thêm hoán đổi ngày',icon:'add',primary:true,shortcut:'F2',run:()=>openSwap(null,'create')}]:[],
    rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem'},
     {id:'edit',label:'Sửa',icon:'edit',visible:r=>swapEditable(r),run:r=>openSwap(r.id,'edit')},
     {id:'delete',label:'Xóa đăng ký',icon:'delete',destructive:true,visible:r=>swapEditable(r),run:r=>deleteSwap(r.id)}]}),
    open:r=>openSwap(r.id)},
   policy:{perm:view,search:'Tìm mã hoặc tên loại ca...',pinned:['code'],
    columns:[T('code','Loại ca',130),T('name','Tên loại ca',200),T('version','Phiên bản hiệu lực',150),Dt('effective_date','Hiệu lực từ'),T('calendar','Lịch công chuẩn',220),T('interval','Block quy đổi',120),T('late','Đi trễ / về sớm',260),T('ot_day','OT ban ngày',300),T('ot_weekend','OT nghỉ cuối tuần',150),T('ot_holiday','OT Lễ/Tết',130),T('ot_night','OT ban đêm',220),T('leave','Phép tháng',110),I('shifts','Số ca đang áp dụng',150)],
    rows:()=>C.policyRows(),
    rowActions:()=>({maxPrimary:1,items:['open']}),
    open:r=>{const v=C.resolveType(r.code,x.today());if(v)openType(v.id,'view',{readonly:true})}},
   priority:{perm:view,search:'Tìm quy tắc...',pinned:['order'],
    columns:[I('order','Thứ tự',90),T('rule','Quy tắc',360),T('owner','Nơi cấu hình / dữ liệu nguồn',360)],
    rows:()=>C.priority()},
   diligence:{perm:view,search:'Tìm mã hoặc tên chính sách...',pinned:['code'],
    columns:[T('code','Mã chính sách',130),T('name','Tên chính sách',260),T('scope_label','Phạm vi Loại ca',200),T('unit_label','Đơn vị B + KL + PĐX',170),T('tiers_label','Số mức thưởng',130),S('status_label','Trạng thái',['Dữ liệu mẫu'],{'Dữ liệu mẫu':'amber'},140)],
    rows:()=>C.listDiligence(),
    rowActions:()=>({maxPrimary:1,items:['open']}),
    open:r=>openDiligence(r.id)}};
  return {spec,api:{openType,openTypeCreate,upgradeType,publishType,removeVersion,openShift,openShiftCreate,deleteShift,setShiftStatus,openHoliday,deleteHoliday,openSwap,deleteSwap,openDiligence}};
 }});
