/* Master Record Demo › Nhân viên — schema + Mock synced from Module Nhân sự (2026-12-29, Draft · Pending Product Design Review).
   Source of the structure: SEVAGO_HRM_PAGES profileSchema (6 tabs, 22 groups: same group names, field labels, order,
   data types, repeated lists and related tables) and the SEVAGO_HRM_DATA catalogs (chức danh, phòng ban, pháp nhân,
   địa giới, ngân hàng, 3P). Identities, organisation, contracts, salary decisions, operations, shift transfers and audit
   come from the HRM Mock seed (NV001, NV007, NV013, NV021, NV027). The HRM seed keeps personal data empty
   (pii_fixture_policy: empty_or_synthetic_only), so personal values here are synthetic and visibly fake
   (999… numbers, *.invalid e-mail, "Demo" names). Configuration and Mock only: no renderer, CSS, HRM code or
   business rule lives here; the Module Nhân sự itself is untouched. */
window.SEVAGO_RECORD_DEMO_EMPLOYEE=(()=>{
 'use strict';
 const H=window.SEVAGO_HRM_DATA,O=H?.options,safe=(f,d)=>{try{return f()??d;}catch{return d;}};
 const AS_OF=H?.AS_OF||'2026-12-25';
 const GENDER=[...(H?.GENDER||['Nam','Nữ','Khác'])],EMPLOYMENT_TYPE=[...(H?.EMPLOYMENT_TYPE||['Thử việc','Chính thức'])],EMPLOYMENT_STATUS=[...(H?.EMPLOYMENT_STATUS||['Đang làm việc','Nghỉ chế độ','Nghỉ không lương','Nghỉ việc'])];
 const TITLES=safe(()=>O.titles(),[]),DEPARTMENTS=safe(()=>O.departments(),[]),LEGAL=safe(()=>O.legal(),[{value:'PN-HCM',label:'Pháp nhân Hồ Chí Minh'},{value:'PN-DN',label:'Pháp nhân Đà Nẵng'}]);
 const PLACES=safe(()=>O.places(),[]),BANKS=safe(()=>O.banks(),[]),P3=safe(()=>structuredClone(H.P3),{});
 const DIVISION=Object.fromEntries((window.SEVAGO_PERMISSION_DATA?.DEPARTMENTS||[]).map(d=>[d.name,d.division]));
 const RELATION=['Bố','Mẹ','Vợ','Chồng','Con','Anh / Chị / Em','Khác'],HEALTH=['Loại I','Loại II','Loại III','Loại IV','Loại V'],LEVELS=[0,1,2,3,4,5].map(n=>({value:String(n),label:'Bậc '+n}));
 // Status colours = HRM list badges (WORK_TAGS / CT_TAGS).
 const WORK_TAGS={'Đang làm việc':'green','Nghỉ chế độ':'orange','Nghỉ không lương':'orange','Nghỉ việc':'neutral'};
 const CT_TAGS={'Chờ ký':'orange','Chưa hiệu lực':'blue','Đang hiệu lực':'green','Hết hạn':'red','Đã chấm dứt':'neutral','Đã hủy':'neutral','Missing Mapping':'red'};
 const OPS_TAGS={'Chờ duyệt':'orange','Đã duyệt':'green','Từ chối':'red','Đã hủy':'neutral'},SHIFT_TAGS={'Đang áp dụng':'green','Sắp áp dụng':'blue','Đã kết thúc':'neutral','Đã hủy':'neutral'};
 // People referenced by the Mock (HRM identities). No photo: HRM profiles have no avatar, the Avatar shows initials.
 const PEOPLE=[['NV001','Nguyễn Minh Anh'],['NV003','Lê Quốc Bảo'],['NV005','Võ Thanh Tùng'],['NV007','Bùi Ngọc Lan'],['NV013','Đỗ Gia Nhung'],['NV018','Dương Đức Thảo'],['NV021','Phạm Văn Tâm'],['NV027','Ngô Hữu Dũng']]
  .map(([value,fullName])=>({value,person:{employeeId:value,fullName,avatarUrl:''}})).map(o=>({...o,label:SEVAGO_PERSON.format(o.person)}));
 const nameOf=code=>PEOPLE.find(p=>p.value===code)?.person.fullName||'';
 const ADMIN={employeeId:'',fullName:'Admin Demo'};

 /* ---------- field helpers (Record Field contract; values render through the Shared Value Renderers) ---------- */
 const f=(key,label,type='text',extra={})=>({key,label,type,...extra});
 const sel=(key,label,options,extra)=>f(key,label,'select',{options,...extra});
 const ro=(key,label,extra)=>f(key,label,'readonly',extra);
 const T=(key,label,width=160,extra)=>({key,label,type:'text',width,...extra});
 const DT=(key,label,width=130)=>({key,label,type:'date',width});
 const TAG=(key,label,colors,width=150)=>({key,label,type:'select',width,options:Object.keys(colors),tag:{colorMap:colors}});
 const MONEY=(key,label,width=160)=>({key,label,type:'currency',width,numberFormat:{preset:'CURRENCY_VND'}});
 const PERSON=(key,label,width=200)=>({key,label,type:'person',width});
 const notCreate=(r,c)=>c?.mode!=='create';
 const districts=r=>(PLACES.find(p=>p.value===r.addr_province)?.children||[]).map(d=>({value:d.value,label:d.label}));
 const wards=r=>(PLACES.flatMap(p=>p.children||[]).find(d=>d.value===r.addr_district)?.children||[]).map(w=>({value:w.value,label:w.label}));
 // Repeated list / related table: same columns as the HRM Embedded Tables.
 const table=(id,tab,title,key,columns,empty,extra={})=>({id,tab,title,visible:notCreate,slot:'table-'+id,table:{key,columns,empty,...extra}});

 const TABS=[{key:'personal',label:'Thông tin cá nhân'},{key:'work',label:'Thông tin làm việc'},{key:'health',label:'Hồ sơ sức khỏe',visible:notCreate},{key:'contracts',label:'Hợp đồng & Lương',visible:notCreate},{key:'shift',label:'Ca làm việc & Vận hành',visible:notCreate},{key:'history',label:'Lịch sử hồ sơ',visible:notCreate}];
 const SECTIONS=[
  {id:'basic',tab:'personal',title:'Thông tin cơ bản',columns:3,fields:[f('code','MSNV','auto-id',{required:true}),f('name','Họ và tên','text',{required:true,maxLength:120}),sel('gender','Giới tính',GENDER),f('birth_date','Ngày sinh','date'),f('internal_phone','SĐT nội bộ 1','text',{maxLength:6,help:'Số máy lẻ gồm 3–6 chữ số.'}),f('company_email','Email công ty','email',{maxLength:120}),f('personal_email','Email cá nhân','email',{maxLength:120}),f('personal_phone','SĐT cá nhân','text',{maxLength:16})]},
  {id:'identity',tab:'personal',title:'Định danh',columns:3,fields:[f('identity_no','Số CCCD','text',{maxLength:12}),f('identity_date','Ngày cấp','date'),f('identity_place','Nơi cấp','text',{maxLength:120})]},
  {id:'address',tab:'personal',title:'Địa chỉ',columns:3,fields:[sel('addr_province','Tỉnh / Thành phố',PLACES.map(p=>({value:p.value,label:p.label}))),sel('addr_district','Quận / Huyện',districts,{disabled:(r,c)=>c?.mode!=='view'&&!r.addr_province}),sel('addr_ward','Phường / Xã',wards,{disabled:(r,c)=>c?.mode!=='view'&&!r.addr_district}),f('address_detail','Số nhà, đường','text',{maxLength:200,span:2})]},
  {id:'tax',tab:'personal',title:'Thuế & Bảo hiểm',columns:3,fields:[f('tax_code','Mã số thuế','text',{maxLength:13}),f('bhxh_no','Số sổ BHXH','text',{maxLength:10})]},
  {id:'bank',tab:'personal',title:'Ngân hàng',columns:3,fields:[sel('bank_name','Ngân hàng',BANKS),f('bank_account','Số tài khoản','text',{maxLength:19})]},
  {id:'emergency',tab:'personal',title:'Liên hệ khẩn cấp',columns:3,fields:[f('emergency_name','Người liên hệ','text',{maxLength:120}),sel('emergency_relation','Quan hệ',RELATION),f('emergency_phone','SĐT khẩn cấp','text',{maxLength:16}),f('emergency_contact_note','Ghi chú','textarea',{maxLength:500,span:2})]},
  table('dependents','personal','Người thân','dependents',[T('name','Họ tên',200),T('relationship','Quan hệ',120),DT('birth_date','Ngày sinh'),T('tax_label','Giảm trừ gia cảnh',150),DT('start_date','Từ ngày')],'Chưa có người thân'),
  table('education','personal','Học vấn & đào tạo','education',[T('school','Trường / Đơn vị đào tạo',240),T('degree','Trình độ',150),T('major','Chuyên ngành',180),T('year','Năm tốt nghiệp',130)],'Chưa có dữ liệu học vấn'),
  table('work_history','personal','Quá trình công tác','work_history',[T('company','Đơn vị',220),T('position','Vị trí',180),DT('from','Từ ngày'),DT('to','Đến ngày')],'Chưa có quá trình công tác'),
  {id:'attachments',tab:'personal',title:'Hồ sơ đính kèm',fields:[f('attachments','Tệp đính kèm (Demo, không tải lên máy chủ)','attachment',{span:2,maxBytes:1048576,maxFiles:8})]},
  {id:'role',tab:'work',title:'Vai trò & cấp bậc',columns:3,fields:[sel('title_id','Chức danh',TITLES,{required:true}),sel('employment_type','Tình trạng',EMPLOYMENT_TYPE,{required:true,defaultValue:'Thử việc'}),sel('status','Trạng thái làm việc',EMPLOYMENT_STATUS,{required:true,defaultValue:EMPLOYMENT_STATUS[0],tag:{colorMap:WORK_TAGS}}),ro('account_status','Trạng thái tài khoản (Hệ thống)',{defaultValue:'Chưa có tài khoản'}),f('official_date','Ngày chính thức','date',{readOnly:true,help:'Đổi qua thao tác Chuyển chính thức (Module Nhân sự).'}),f('join_date','Ngày vào làm','date',{required:true,defaultValue:AS_OF}),ro('seniority','Thâm niên',{help:'Tính tự động theo ngày Demo '+AS_OF.split('-').reverse().join('/')+'.'})]},
  {id:'org',tab:'work',title:'Đơn vị',columns:3,fields:[sel('legal_entity','Pháp nhân',LEGAL,{required:true,defaultValue:'PN-HCM'}),sel('department','Phòng ban',DEPARTMENTS,{required:true}),ro('division','Khối',{help:'Theo danh mục phòng ban.'}),f('section','Bộ phận','text',{maxLength:120}),f('team','Nhóm / Tổ','text',{maxLength:120}),f('direct_manager','Quản lý trực tiếp','person',{options:PEOPLE}),ro('manager_chain','Chuỗi quản lý (gần → xa)',{span:2})]},
  table('concurrent','work','Công việc kiêm nhiệm','concurrent_jobs',[T('title_label','Chức danh kiêm nhiệm',260),T('department','Phòng ban',220),DT('from','Từ ngày'),DT('to','Đến ngày')],'Không có công việc kiêm nhiệm'),
  {id:'p3',tab:'work',title:'3P · Công đoạn – Vị trí – Bậc (catalog Mock)',columns:3,fields:[sel('p3_stage','Công đoạn',Object.keys(P3)),sel('p3_position','Vị trí',r=>r.p3_stage?P3[r.p3_stage]||[]:Object.values(P3).flat(),{disabled:(r,c)=>c?.mode!=='view'&&!r.p3_stage}),sel('p3_level','Bậc',LEVELS,{disabled:(r,c)=>c?.mode!=='view'&&!r.p3_position})]},
  {id:'note',tab:'work',title:'Ghi chú',fields:[f('note_demo','Ghi chú','textarea',{maxLength:1000,span:2})]},
  {id:'health',tab:'health',title:'Hồ sơ sức khỏe (quyền riêng)',columns:3,fields:[sel('health_class','Phân loại sức khỏe',HEALTH),f('health_checkup','Ngày khám gần nhất','date'),f('health_note','Ghi chú sức khỏe','textarea',{maxLength:1000,span:2})]},
  table('contracts','contracts','Hợp đồng','contracts',[T('contract_no','Số HĐ',190),T('type','Loại HĐ',220),T('legal_entity','Pháp nhân ký',190),T('primary','HĐ chính',110),TAG('status','Trạng thái',CT_TAGS,140),DT('start_date','Hiệu lực từ'),DT('end_date','Hết hạn'),T('bhxh','BHXH',90),T('tax_relief','Giảm trừ',100)],'Chưa có hợp đồng trong phạm vi được xem',{description:'Tất cả hợp đồng theo quyền, kể cả nhiều HĐ đang hiệu lực ở các pháp nhân; HĐ vô thời hạn hiển thị “—”.'}),
  table('salary','contracts','Lịch sử lương','salary',[T('decision_no','Số QĐ',210),T('basis','Căn cứ',220),T('legal_entity','Pháp nhân',190),MONEY('base_salary','Lương cơ bản (Mock)'),MONEY('allowance','Phụ cấp (Mock)',150),DT('effective_from','Hiệu lực từ'),DT('effective_to','Hiệu lực đến'),TAG('status','Trạng thái',CT_TAGS,140),T('current','Hiện tại',100)],'Chưa có quyết định lương',{description:'Số liệu lương là Mock; không tính bảng lương production.'}),
  {id:'shift',tab:'shift',title:'Lịch làm việc & Ca (nguồn Chấm công)',columns:3,fields:[ro('shift_label','Ca hiện tại'),ro('shift_source','Nguồn ca'),ro('shift_main','Ca chính')]},
  table('transfers','shift','Điều chuyển ca','transfers',[T('id','Mã lệnh',110),T('type_label','Loại',150),T('shift_code','Ca mới',110),DT('effective_start_date','Từ ngày'),DT('effective_end_date','Đến ngày'),TAG('status_label','Trạng thái',SHIFT_TAGS,140),T('reason_note','Lý do',260)],'Chưa có điều chuyển ca'),
  table('operations','shift','Lịch sử công việc / Vận hành','operations',[T('id','Mã',170),T('type','Loại',170),TAG('status','Trạng thái',OPS_TAGS,120),DT('effective_date','Ngày hiệu lực'),PERSON('by','Người thực hiện'),T('summary','Nội dung',300),T('source','Nguồn',110)],'Chưa có lịch sử vận hành'),
  table('history','history','Lịch sử hồ sơ (audit, bất biến)','audit',[{key:'at',label:'Thời gian',type:'datetime',width:160},PERSON('by','Người thực hiện'),T('action','Thao tác',190),T('label','Trường',190),T('old','Giá trị cũ',220),T('new','Giá trị mới',240)],'Chưa có lịch sử thay đổi',{maxHeight:420,description:'Mỗi lần lưu ghi một sự kiện; giá trị bảo mật được che; chỉ hiện trường trong quyền xem.'})];

 /* ---------- derived values (same rules as the HRM profile; display only) ---------- */
 function seniority(join){if(!join)return '';const [y,m,d]=join.split('-').map(Number),[Y,M,D]=AS_OF.split('-').map(Number);let months=(Y-y)*12+(M-m)-(D<d?1:0);if(months<0)return 'Chưa vào làm';const years=Math.floor(months/12);months%=12;return (years?years+' năm ':'')+months+' tháng';}
 function calculate(r){const chain=[];let code=r.direct_manager,guard=0;while(code&&guard++<5){chain.push(code+' · '+nameOf(code));code=MANAGER_OF[code];}
  const out={seniority:seniority(r.join_date),manager_chain:chain.join(' → ')||'—',division:DIVISION[r.department]||r.division||''};
  if(r.addr_district&&!districts(r).some(d=>d.value===r.addr_district))out.addr_district='';
  if(r.addr_ward&&!wards({...r,...out}).some(w=>w.value===r.addr_ward))out.addr_ward='';
  if(r.p3_position&&r.p3_stage&&!(P3[r.p3_stage]||[]).includes(r.p3_position)){out.p3_position='';out.p3_level='';}
  return out;}
 // Format checks of the HRM profile (validateProfile / field patterns).
 const PATTERNS=[['internal_phone',/^\d{3,6}$/,'Số máy lẻ gồm 3–6 chữ số.'],['identity_no',/^\d{12}$/,'Số CCCD gồm đúng 12 chữ số.'],['tax_code',/^\d{10}(\d{3})?$/,'Mã số thuế gồm 10 hoặc 13 chữ số.'],['bhxh_no',/^\d{10}$/,'Số sổ BHXH gồm 10 chữ số.'],['bank_account',/^\d{6,19}$/,'Số tài khoản gồm 6–19 chữ số.']];
 function validate(r){const e={};for(const [k,re,m] of PATTERNS)if(r[k]&&!re.test(String(r[k])))e[k]=m;if(r.birth_date&&r.join_date&&r.birth_date>=r.join_date)e.birth_date='Ngày sinh phải trước Ngày vào làm.';return e;}

 /* ---------- Mock records (HRM identities + synthetic personal data) ---------- */
 const MANAGER_OF={NV001:'NV003',NV007:'NV005',NV005:'NV003',NV013:'NV018'};
 const file=(id,name,content)=>({id,name,mimeType:'text/plain',content});
 const dep=(id,name,relationship,birth_date,tax,start_date)=>({id,name,relationship,birth_date,tax_dependent:tax,tax_label:tax?'Có':'Không',start_date:tax?start_date:''});
 const contract=(no,type,legal,primary,status,start_date,end_date,flags=primary)=>({id:no,contract_no:no,type,legal_entity:legal,primary:primary?'HĐ chính':'—',status,start_date,end_date:end_date||'',bhxh:flags?'Có':'—',tax_relief:flags?'Có':'—'});
 const decision=(no,legal,base,from,to,status,current)=>({id:'QD-'+no,decision_no:'QD-'+no,basis:'Hợp đồng '+no,legal_entity:legal,base_salary:base,allowance:0,effective_from:from,effective_to:to||'',status,current:current?'Hiện tại':'—'});
 const audit=(id,at,action,label,old,next,by=ADMIN)=>({id,at,by,action,label,old,new:next});
 const HCM='Pháp nhân Hồ Chí Minh',DN='Pháp nhân Đà Nẵng';
 // Synthetic personal block: visibly fake identifiers derived from the MSNV number.
 function personal(code,{province='HCM',district='HCM-Q1',ward='HCM-Q1-BN',relation='Vợ'}={}){const n=code.slice(2).padStart(3,'0');return {
  internal_phone:'1'+n,company_email:code.toLowerCase()+'@sevago-demo.invalid',personal_email:code.toLowerCase()+'.canhan@sevago-demo.invalid',personal_phone:'0900000'+n,
  identity_no:'999000000'+n,identity_date:'2021-04-'+String(10+Number(n)%18).padStart(2,'0'),identity_place:'Cơ quan cấp Demo',
  addr_province:province,addr_district:district,addr_ward:ward,address_detail:'Số '+Number(n)+', Đường Demo '+(Number(n)%9+1),
  tax_code:'9990000'+n,bhxh_no:'9990000'+n,bank_name:BANKS[Number(n)%Math.max(1,BANKS.length)]||'',bank_account:'99990000'+n,
  emergency_name:'Người liên hệ Demo '+n,emergency_relation:relation,emergency_phone:'0911000'+n,emergency_contact_note:'Liên hệ ngoài giờ hành chính (Mock).',
  attachments:[file(code+'-cv','Sơ yếu lý lịch Demo.txt','Tài liệu Mock của '+code+'; không phải hồ sơ thực tế.'),file(code+'-id','Bản sao CCCD (Demo).txt','Ảnh chụp giả lập; không chứa dữ liệu định danh thực.')]};}
 const BASE={account_status:'Hoạt động',dependents:[],education:[],work_history:[],concurrent_jobs:[],contracts:[],salary:[],transfers:[],operations:[],audit:[],p3_stage:'',p3_position:'',p3_level:'',official_date:'',status:'Đang làm việc'};
 const RECORDS=[
  // NV013 · nhiều hợp đồng ở hai pháp nhân, quyết định lương, vận hành, audit (HRM seed).
  {...BASE,...personal('NV013'),code:'NV013',name:'Đỗ Gia Nhung',gender:'Nam',birth_date:'1991-06-04',title_id:'CD-01',employment_type:'Chính thức',official_date:'2024-03-15',join_date:'2024-01-15',legal_entity:'PN-HCM',department:'Phòng Sản xuất',section:'Xưởng Đúc',team:'Tổ Đúc 01',direct_manager:'NV018',
   dependents:[dep('dep-13-1','Người thân Demo 01','Con','2019-05-20',true,'2026-01-01'),dep('dep-13-2','Người thân Demo 02','Vợ','1993-02-11',false,'')],
   education:[{id:'edu-13-1',school:'Trường Đại học Demo Kỹ thuật',degree:'Đại học',major:'Công nghệ vật liệu',year:'2013'},{id:'edu-13-2',school:'Trung tâm Đào tạo Demo',degree:'Chứng chỉ',major:'Quản lý sản xuất tinh gọn',year:'2020'}],
   work_history:[{id:'wh-13-1',company:'Công ty Demo Trang sức A',position:'Kỹ thuật viên đúc',from:'2013-08-01',to:'2018-12-31'},{id:'wh-13-2',company:'Công ty Demo Kim hoàn B',position:'Tổ trưởng sản xuất',from:'2019-01-02',to:'2023-12-31'}],
   concurrent_jobs:[{id:'cj-13-1',title_id:'CD-02',title_label:'CD-02 · Điều phối sản xuất',department:'Phòng Kế hoạch',from:'2026-07-01',to:''}],
   p3_stage:'Đúc',p3_position:'Thợ đúc chính',p3_level:'5',note_demo:'Cập nhật dữ liệu minh họa',health_class:'Loại I',health_checkup:'2026-06-18',health_note:'Đủ điều kiện làm việc tại khu vực lò đúc (Mock).',
   contracts:[contract('HD-DEMO-NV013-01','HĐLĐ xác định thời hạn',HCM,true,'Đang hiệu lực','2025-01-01','2027-06-30'),contract('HD-DEMO-NV013-02','HĐLĐ xác định thời hạn',DN,false,'Đang hiệu lực','2026-07-01','2027-06-30')],
   salary:[decision('HD-DEMO-NV013-02',DN,14350000,'2026-07-01','2027-06-30','Đang hiệu lực',true),decision('HD-DEMO-NV013-01',HCM,14350000,'2025-01-01','2027-06-30','Đang hiệu lực',true)],
   shift_label:'Chưa có trong Chấm công',shift_source:'Missing mapping',shift_main:'—',
   operations:[{id:'OPS-DEMO-NV013-01',type:'Điều chuyển',status:'Chờ duyệt',effective_date:'2027-01-01',by:ADMIN,summary:'Minh họa đề xuất vận hành; tham chiếu catalog, không tự thay đổi vị trí',source:'Seed'}],
   audit:[audit('AUD-DEMO-NV013-01-0','2026-12-21T09:30','Cập nhật hồ sơ','Ghi chú Demo','','Cập nhật dữ liệu minh họa'),audit('AUD-DEMO-NV013-01-1','2026-12-21T09:30','Cập nhật hồ sơ','Ghi chú liên hệ khẩn cấp','Chưa cập nhật','Đã rà soát hồ sơ')]},
  // NV007 · công nhân sản xuất có điều chuyển ca tạm (Chấm công) và 3P.
  {...BASE,...personal('NV007',{relation:'Mẹ'}),code:'NV007',name:'Bùi Ngọc Lan',gender:'Nam',birth_date:'1999-12-22',title_id:'CD-18',employment_type:'Chính thức',official_date:'2025-03-02',join_date:'2025-01-02',legal_entity:'PN-HCM',department:'Phòng Kỹ thuật Chế tác',section:'Xưởng Đúc',team:'Tổ SX A',direct_manager:'NV005',
   dependents:[dep('dep-07-1','Người thân Demo 03','Mẹ','1970-09-02',true,'2025-01-01')],education:[{id:'edu-07-1',school:'Trường Trung cấp Demo Nghề',degree:'Trung cấp',major:'Kỹ thuật kim hoàn',year:'2018'}],
   work_history:[{id:'wh-07-1',company:'Xưởng Demo Chế tác C',position:'Thợ phụ đúc',from:'2019-03-01',to:'2024-12-15'}],p3_stage:'Đúc',p3_position:'Phụ đúc',p3_level:'2',note_demo:'',health_class:'Loại II',health_checkup:'2026-05-09',health_note:'Theo dõi thính lực định kỳ (Mock).',
   contracts:[contract('HD-DEMO-NV007-01','HĐLĐ không xác định thời hạn',HCM,true,'Đang hiệu lực','2025-03-02','')],salary:[decision('HD-DEMO-NV007-01',HCM,9200000,'2025-03-02','','Đang hiệu lực',true)],
   shift_label:'HC-SX · Hành chính Sản xuất',shift_source:'Ca tạm · DC-001',shift_main:'HC-SX',
   transfers:[{id:'DC-001',type_label:'Ca tạm',shift_code:'SX-CA2',effective_start_date:'2026-12-21',effective_end_date:'2026-12-24',status_label:'Đang áp dụng',reason_note:'Tăng viện ca 2'}],
   audit:[audit('AUD-DEMO-NV007-0','2025-01-02T08:00','Tạo hồ sơ','—','','Khởi tạo hồ sơ nhân sự')]},
  // NV001 · văn phòng, ca chính từ Chấm công, chuỗi quản lý 1 cấp.
  {...BASE,...personal('NV001',{relation:'Chồng'}),code:'NV001',name:'Nguyễn Minh Anh',gender:'Nam',birth_date:'1982-06-12',title_id:'CD-13',employment_type:'Chính thức',official_date:'2025-03-02',join_date:'2025-01-02',legal_entity:'PN-HCM',department:'Phòng Hành chính Nhân sự',section:'Bộ phận C&B',team:'Nhóm Tiền lương',direct_manager:'NV003',
   education:[{id:'edu-01-1',school:'Trường Đại học Demo Kinh tế',degree:'Đại học',major:'Quản trị nhân lực',year:'2004'},{id:'edu-01-2',school:'Học viện Demo',degree:'Sau đại học',major:'Quản trị kinh doanh',year:'2012'}],
   work_history:[{id:'wh-01-1',company:'Công ty Demo Dịch vụ D',position:'Chuyên viên tiền lương',from:'2005-02-01',to:'2024-12-20'}],note_demo:'Phụ trách bảng lương khối Văn phòng (Mock).',health_class:'Loại I',health_checkup:'2026-04-22',health_note:'',
   contracts:[contract('HD-DEMO-NV001-01','HĐLĐ không xác định thời hạn',HCM,true,'Đang hiệu lực','2025-03-02','')],salary:[decision('HD-DEMO-NV001-01',HCM,15600000,'2025-03-02','','Đang hiệu lực',true)],
   shift_label:'HC-VP · Hành chính Văn phòng',shift_source:'Ca chính',shift_main:'HC-VP',audit:[audit('AUD-DEMO-NV001-0','2025-01-02T08:00','Tạo hồ sơ','—','','Khởi tạo hồ sơ nhân sự')]},
  // NV021 · Thử việc: HĐ thử việc đang hiệu lực + HĐ chính thức chưa hiệu lực.
  {...BASE,...personal('NV021',{relation:'Bố'}),code:'NV021',name:'Phạm Văn Tâm',gender:'Nam',birth_date:'1997-10-08',title_id:'CD-32',employment_type:'Thử việc',join_date:'2026-12-01',legal_entity:'PN-HCM',department:'Phòng Kho vận',section:'Kho nguyên liệu',team:'',direct_manager:'',
   education:[{id:'edu-21-1',school:'Trường Cao đẳng Demo Logistics',degree:'Cao đẳng',major:'Quản trị kho',year:'2018'}],work_history:[{id:'wh-21-1',company:'Công ty Demo Kho vận E',position:'Giám sát kho',from:'2018-09-01',to:'2026-11-15'}],note_demo:'',health_class:'Loại I',health_checkup:'2026-11-25',health_note:'Khám tuyển dụng (Mock).',
   contracts:[contract('HD-DEMO-NV021-01','Thử việc',HCM,true,'Đang hiệu lực','2026-12-01','2027-01-14'),contract('HD-DEMO-NV021-02','HĐLĐ xác định thời hạn',HCM,false,'Chưa hiệu lực','2027-01-15','2028-01-14')],
   salary:[decision('HD-DEMO-NV021-02',HCM,11200000,'2027-01-15','2028-01-14','Chưa hiệu lực',false),decision('HD-DEMO-NV021-01',HCM,11200000,'2026-12-01','2027-01-14','Đang hiệu lực',true)],
   shift_label:'Chưa có trong Chấm công',shift_source:'Missing mapping',shift_main:'—',
   operations:[{id:'OPS-DEMO-NV021-01',type:'Điều chuyển',status:'Chờ duyệt',effective_date:'2027-01-01',by:ADMIN,summary:'Minh họa đề xuất vận hành; tham chiếu catalog, không tự thay đổi vị trí',source:'Seed'}],
   audit:[audit('AUD-DEMO-NV021-01-0','2026-12-21T09:30','Cập nhật hồ sơ','Ghi chú Demo','','Cập nhật dữ liệu minh họa'),audit('AUD-DEMO-NV021-01-1','2026-12-21T09:30','Cập nhật hồ sơ','Ghi chú liên hệ khẩn cấp','Chưa cập nhật','Đã rà soát hồ sơ')]},
  // NV027 · Pháp nhân Đà Nẵng, HĐ không thời hạn, người thân giảm trừ (HRM seed DEP-DEMO-NV027-01).
  {...BASE,...personal('NV027',{province:'DN',district:'DN-HC',ward:'DN-HC-TB'}),code:'NV027',name:'Ngô Hữu Dũng',gender:'Nam',birth_date:'1989-04-18',title_id:'CD-57',employment_type:'Chính thức',official_date:'2024-03-15',join_date:'2024-01-15',legal_entity:'PN-DN',department:'Phòng An ninh',section:'Bộ phận Bảo vệ',team:'Tổ Bảo vệ',direct_manager:'',
   dependents:[dep('DEP-DEMO-NV027-01','Người thân Demo 01','Con','2025-08-15',true,'2026-01-01')],education:[{id:'edu-27-1',school:'Trường Đại học Demo An ninh',degree:'Đại học',major:'Quản lý an ninh',year:'2011'}],
   work_history:[{id:'wh-27-1',company:'Công ty Demo Bảo vệ F',position:'Đội trưởng bảo vệ',from:'2012-01-02',to:'2023-12-31'}],note_demo:'',health_class:'Loại I',health_checkup:'2026-03-30',health_note:'',
   contracts:[contract('HD-DEMO-NV027-01','HĐLĐ không xác định thời hạn',DN,true,'Đang hiệu lực','2025-01-01','')],salary:[decision('HD-DEMO-NV027-01',DN,13900000,'2025-01-01','','Đang hiệu lực',true)],
   shift_label:'Chưa có trong Chấm công',shift_source:'Missing mapping',shift_main:'—'}];

 // HRM → Employee Demo inventory, checked by tests (groups / fields / tables must match the HRM profile).
 const INVENTORY=Object.freeze({tabs:TABS.length,groups:SECTIONS.length,infoGroups:SECTIONS.filter(s=>s.fields).length,tables:SECTIONS.filter(s=>s.table).length,fields:SECTIONS.reduce((n,s)=>n+(s.fields||[]).length,0)});
 return Object.freeze({AS_OF,TABS,SECTIONS,PEOPLE,WORK_TAGS,RECORDS,INVENTORY,calculate,validate,seniority});
})();
