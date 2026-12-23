/* Hệ thống · Phân quyền — Shared Mock Data Store of the module (Draft / Pending Review, MODULE_ONLY).
   One in-session store for every page of the module (Quản lý bộ quyền, Tạo / Chi tiết / Chỉnh sửa bộ quyền,
   Người dùng, Chức danh). Nothing is connected to a backend or grants a real permission.
   Source: SEVAGO_Module_Phan_Quyen_Redesign.md (AS-IS inventory 23/12/2026) §6.1–6.3 (kept outside the repository).
   - 16 applications and their scope groups are the labels observed on staging (kept verbatim).
   - Actions are listed only for Thực thi sản xuất (4 of 7 groups, 56 actions, §6.1). Other groups have no
     action catalog in the documents: they are shown as "chưa có catalog action", never invented. The optional
     stress catalog (> 1.000 actions) is SYNTHETIC MOCK, generated separately and labelled as such.
   - IDs (APP-xx / .Gxx / .Rxx / .Axx, ROLE-xxxx, CD-xx, NVxxx) are DEMO identifiers for stable keys; the real
     catalog and its IDs come from the API. Scope values: only ALL_COMPANY is observed (§6.2); the other three
     codes are demo codes.
   - People: the 12 employees and the organisation of the HRM Mock (SEVAGO_ATTENDANCE_OPS) are reused read-only;
     the other users, titles, roles, assignments and history are synthetic. Counts (actions, applications,
     users, titles) are always computed from the links, never stored.
   - Demo roles, test states and stress options are session-only switches of the Demo Controls. */
window.SEVAGO_PERMISSION_DATA=(()=>{
 'use strict';
 const APPS=[
  ['Thực thi sản xuất','manufacturing-execution',['Sơ đồ chuyền','Báo cáo','Đối soát','Nguyên liệu','Dữ liệu chuẩn','Máy móc','Quản lý túi']],
  ['Quản lý sản phẩm','bom',['Hướng dẫn sử dụng công cụ','Hệ thống','Sketches 2D','Báo cáo','Hướng dẫn kỹ thuật','Thuộc tính sản phẩm','Nhu cầu đơn hàng','Khuôn','Item','Item thành phẩm','Drawing','Yêu cầu thiết kế','Bom/Routing']],
  ['Master Data','data',['Unit','Tax','Language','Example','Currency','Color','BankBranch','Bank']],
  ['Mua hàng','purchase',['Cấu hình','Quản lý nhà cung cấp','Quản lý dịch vụ','Quản lý đề nghị','Quản lý đơn hàng mua','Quản lý chủ trương','Quản lý giá','Quản lý hợp đồng']],
  ['E-Catalogue','sales',['SystemAdmin','SalesTeam','SalesTeam','SaleSalesTeam','ProductManagementAdmin','PlanSale','PlanAdmin','DeliveryPlan','CustomerOrder','CustomerOrderSale','CustomerOrderAdmin','Cấu hình Giới thiệu & Tin tức','BusinessRegion','BaseRequestForm']],
  ['Kho nội bộ & Phụ liệu','warehouse',['Đồng bộ','Báo cáo','Quản lý châm hàng','Quản lý di dời','Kiểm tra chất lượng','Đề xuất','Xuất kho','Ứng dụng di động','Quản lý tồn kho','Nhập kho','Cấu hình']],
  ['Kiểm soát nguyên liệu','manufacturing',['Trạm đồng bộ','Solder','Điều phối','Hàng Repair','Thu hồi','Xử lý nguyên liệu','Cấp nguyên liệu','Thiết lập','Quản lý tồn kho','Nhận NL từ khách','Điều chỉnh']],
  ['Scheduling','booking',['Quản lý lịch']],
  ['Quản lý chất lượng','quality',['QC Hàng hồi','Hệ thống','Báo cáo','Cấu hình','QC sản xuất','QC Nguyên phụ liệu đầu vào']],
  ['Quản lý khuyến mãi','sales',['Quản lý khuyến mãi']],
  ['Manufacturing Plan','planning',['Quản lý lệnh sản xuất / cấp vàng','Production Execute','Danh sách Planned Order','Order Firming & Conversion','MRP','Quản lý MPS','Master Data','Cấu hình hệ thống','Quản lý nhu cầu sản xuất','CRP']],
  ['Kho thành phẩm','warehouse',['Packing','Kho thành phẩm']],
  ['Landing Page','form',['VideoBanner','Value','SeoConfig','Section','Product','Price','Divider','Dashboard','ConsultationRequest','Collection','Cms','Category','Banner','AuditLog','Attribute','ArticleDataScope','Article']],
  ['Inside','inside',['Inside']],
  ['Formula Price','finance',['FormulaPriceQuote','FormulaPriceCustomer','FormulaPriceAdmin']],
  ['Quản lý khách hàng','people',['Quản lý khách hàng']]];
 // §6.1: the only documented action catalog (Thực thi sản xuất). Labels kept as observed.
 const RESOURCES={
  'Sơ đồ chuyền':[['Sơ đồ chuyền (Workflow)',['Xem','Cập nhật','Thêm']],['Công nhân tại node (WorkerNode)',['Xem','Cập nhật','Thông báo đổi trạng thái','Xóa','Thêm']],['Cấu trúc sản xuất (ProductionStructure)',['Xem','Cập nhật','Đồng bộ layout','Xóa','Thêm']],['Node sản xuất (Node)',['Xem','Đồng bộ manager','Gỡ người/máy khỏi seat','Gỡ nhân viên khỏi seat']]],
  'Báo cáo':[['Năng suất công nhân',['Xem','Xuất Excel']],['Năng suất máy',['Xem','Xuất Excel']],['Journal',['Xem','Mở Journal','Xuất Excel','Đóng Journal']]],
  'Đối soát':[['Phiên đối soát',['Xem','Scan túi','Xóa','Tạo','Đóng']]],
  'Quản lý túi':[['Từ chối IN',['Xem','Từ chối','Xuất Excel','Thêm','Phê duyệt']],['Công đoạn túi',['Xem']],['MC cân hộ chờ xác nhận',['Xem','Lưu','Gửi lại tín hiệu']],['Túi sản xuất (BagHeader)',['Xem','Cập nhật','Thêm']],['API tích hợp túi',['Xem','Sửa routing','Cập nhật trạng thái công đoạn cuối','Cập nhật túi','Nộp phiếu khai báo lỗi','Xác nhận cho OUT','Điều chỉnh lịch sử']],['Thành phần túi',['Xem','Cập nhật cấp phát','Chuyển thành phần']],['Phân công túi',['Xem','Xuất Excel','Tự động phân công','Phân công công nhân']]]};
 // SYNTHETIC MOCK (stress test only): generic resources for every group without a documented catalog.
 const SYN_VERBS=['Xem','Thêm','Cập nhật','Xóa','Xuất Excel'];
 const pad=(n,w=2)=>String(n).padStart(w,'0');
 function buildCatalog(synthetic){
  const apps=APPS.map(([name,icon,groups],i)=>{const id='APP-'+pad(i+1);
   return {id,name,icon,groups:groups.map((g,j)=>{const gid=id+'.G'+pad(j+1),list=i===0?RESOURCES[g]||null:null;
    const resources=list?list.map(([r,acts],k)=>{const rid=gid+'.R'+pad(k+1);return {id:rid,name:r,actions:acts.map((a,m)=>({id:rid+'.A'+pad(m+1),name:a}))};})
     :synthetic?[1,2].map(k=>{const rid=gid+'.S'+pad(k);return {id:rid,name:'Tài nguyên '+k+' · Synthetic Mock',synthetic:true,actions:SYN_VERBS.map((a,m)=>({id:rid+'.A'+pad(m+1),name:a}))};}):[];
    return {id:gid,name:g,catalog:resources.length>0,synthetic:!list&&resources.length>0,resources};})};});
  for(const a of apps){a.catalog=a.groups.some(g=>g.catalog);a.synthetic=a.groups.some(g=>g.synthetic);a.actions=a.groups.flatMap(g=>g.resources.flatMap(r=>r.actions.map(x=>x.id)));for(const g of a.groups)g.actions=g.resources.flatMap(r=>r.actions.map(x=>x.id));}
  const appOf=new Map(apps.flatMap(a=>a.actions.map(id=>[id,a.id])));
  return {apps,appOf,total:appOf.size};
 }
 const CATALOG={base:buildCatalog(false),stress:null};
 const SCOPES=[{value:'ALL_COMPANY',label:'Toàn công ty'},{value:'DIVISION',label:'Khối'},{value:'DEPARTMENT',label:'Phòng ban'},{value:'PERSONAL',label:'Cá nhân'}];
 const DEFAULT_SCOPE='ALL_COMPANY'; // §6.2: "Toàn công ty" is shown by default in every observed group.
 const STATUS=[{value:'ACTIVE',label:'Hoạt động'},{value:'INACTIVE',label:'Không hoạt động'}];
 const statusLabel=v=>STATUS.find(s=>s.value===v)?.label||v||'';
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').trim().toLowerCase();
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));

 /* ---------- Organisation: HRM Mock units (read-only) + synthetic departments ---------- */
 const HR=window.SEVAGO_ATTENDANCE_OPS||null;
 const HR_UNITS=HR?.UNITS||[],HR_EMPLOYEES=HR?.EMPLOYEES||[];
 const DEPARTMENTS=[];const addDept=(name,division,source)=>{if(!DEPARTMENTS.some(d=>d.name===name))DEPARTMENTS.push({id:'PB-'+pad(DEPARTMENTS.length+1),name,division,source});};
 for(const u of HR_UNITS)addDept(u.department,u.division,'HRM Mock');
 [['Phòng Hành chính Nhân sự','Khối Văn phòng'],['Phòng Kỹ thuật Chế tác','Khối Sản xuất'],['Phòng An ninh','Khối Bảo vệ'],['Phòng Sản xuất','Khối Sản xuất'],['Phòng Kho vận','Khối Vận hành'],['Phòng Quản lý chất lượng','Khối Sản xuất'],['Phòng Kế hoạch','Khối Vận hành'],['Phòng Công nghệ thông tin','Khối Văn phòng'],['Phòng Kinh doanh','Khối Kinh doanh'],['Phòng Mua hàng','Khối Vận hành'],['Phòng Tài chính Kế toán','Khối Văn phòng']].forEach(([n,d])=>addDept(n,d,'Synthetic'));
 const DEPTS=DEPARTMENTS.map(d=>d.name);
 const divisionOf=name=>DEPARTMENTS.find(d=>d.name===name)?.division||'';

 /* ---------- Chức danh (60): CD-01…CD-12 keep the earlier demo; CD-13…CD-21 are the HRM Mock positions ---------- */
 const P_SX='Phòng Sản xuất',P_KT='Phòng Kỹ thuật Chế tác',P_KHO='Phòng Kho vận',P_QC='Phòng Quản lý chất lượng',P_KH='Phòng Kế hoạch',P_NS='Phòng Hành chính Nhân sự',P_AN='Phòng An ninh',P_IT='Phòng Công nghệ thông tin',P_KD='Phòng Kinh doanh',P_MH='Phòng Mua hàng',P_TC='Phòng Tài chính Kế toán';
 const TITLE_ROWS=[
  ['Quản lý sản xuất',P_SX,'Quản lý'],['Điều phối sản xuất',P_SX,'Chuyên viên'],['Tổ trưởng chuyền',P_SX,'Tổ trưởng'],['Kỹ sư quy trình',P_KT,'Kỹ sư'],['Thủ kho nguyên liệu',P_KHO,'Nhân viên'],['Giám sát kho',P_KHO,'Giám sát'],
  ['Nhân viên QC',P_QC,'Nhân viên'],['Trưởng nhóm QC',P_QC,'Trưởng nhóm'],['Chuyên viên kế hoạch',P_KH,'Chuyên viên'],['Chuyên viên nhân sự',P_NS,'Chuyên viên'],['Quản lý sản xuất',P_KT,'Quản lý'],['Giám đốc vận hành',P_SX,'Giám đốc'],
  ['Chuyên viên C&B',P_NS,'Chuyên viên'],['Chuyên viên Tuyển dụng',P_NS,'Chuyên viên'],['Trưởng phòng Nhân sự',P_NS,'Trưởng phòng'],['Nhân viên Hành chính',P_NS,'Nhân viên'],['Tổ trưởng SX A',P_KT,'Tổ trưởng'],['Công nhân Đúc',P_KT,'Công nhân'],['Công nhân Nguội',P_KT,'Công nhân'],['Tổ trưởng Bảo vệ',P_AN,'Tổ trưởng'],['Nhân viên Bảo vệ',P_AN,'Nhân viên'],
  ['Trưởng phòng Sản xuất',P_SX,'Trưởng phòng'],['Phó phòng Sản xuất',P_SX,'Phó phòng'],['Công nhân lắp ráp',P_SX,'Công nhân'],['Công nhân đánh bóng',P_SX,'Công nhân'],['Công nhân gắn đá',P_SX,'Công nhân'],['Nhân viên thống kê sản xuất',P_SX,'Nhân viên'],
  ['Trưởng phòng Kỹ thuật',P_KT,'Trưởng phòng'],['Kỹ thuật viên khuôn',P_KT,'Kỹ thuật viên'],['Kỹ thuật viên CAD',P_KT,'Kỹ thuật viên'],['Kỹ sư vật liệu',P_KT,'Kỹ sư'],
  ['Trưởng phòng Kho vận',P_KHO,'Trưởng phòng'],['Thủ kho thành phẩm',P_KHO,'Nhân viên'],['Nhân viên xuất nhập kho',P_KHO,'Nhân viên'],['Nhân viên kiểm kê',P_KHO,'Nhân viên'],
  ['Trưởng phòng Quản lý chất lượng',P_QC,'Trưởng phòng'],['Kiểm soát viên đầu vào',P_QC,'Nhân viên'],['Kiểm soát viên thành phẩm',P_QC,'Nhân viên'],['Chuyên viên hệ thống chất lượng',P_QC,'Chuyên viên'],
  ['Trưởng phòng Kế hoạch',P_KH,'Trưởng phòng'],['Chuyên viên MRP',P_KH,'Chuyên viên'],['Chuyên viên điều độ',P_KH,'Chuyên viên'],
  ['Trưởng phòng Công nghệ thông tin',P_IT,'Trưởng phòng'],['Quản trị hệ thống',P_IT,'Chuyên viên'],['Chuyên viên phân quyền',P_IT,'Chuyên viên'],['Lập trình viên',P_IT,'Chuyên viên'],['Nhân viên hỗ trợ IT',P_IT,'Nhân viên'],
  ['Trưởng phòng Kinh doanh',P_KD,'Trưởng phòng'],['Nhân viên kinh doanh',P_KD,'Nhân viên'],['Chuyên viên chăm sóc khách hàng',P_KD,'Chuyên viên'],['Nhân viên quản lý khuyến mãi',P_KD,'Nhân viên'],
  ['Trưởng phòng Mua hàng',P_MH,'Trưởng phòng'],['Chuyên viên mua hàng',P_MH,'Chuyên viên'],['Chuyên viên quản lý nhà cung cấp',P_MH,'Chuyên viên'],
  ['Chuyên viên đào tạo',P_NS,'Chuyên viên'],['Nhân viên lễ tân',P_NS,'Nhân viên'],['Trưởng phòng An ninh',P_AN,'Trưởng phòng'],['Nhân viên giám sát camera',P_AN,'Nhân viên'],
  ['Kế toán trưởng',P_TC,'Kế toán trưởng'],['Kế toán kho',P_TC,'Nhân viên']];
 const INACTIVE_TITLES=new Set(['CD-12','CD-31','CD-47']);
 const TITLES=TITLE_ROWS.map(([name,dept,job],i)=>{const id='CD-'+pad(i+1);return {id,name,dept,division:divisionOf(dept),job,status:INACTIVE_TITLES.has(id)?'INACTIVE':'ACTIVE',source:i>=12&&i<21?'HRM Mock':'Synthetic'};});
 const titleByName=(name,dept)=>TITLES.find(t=>t.name===name&&(!dept||t.dept===dept))||TITLES.find(t=>t.name===name)||null;

 /* ---------- Người dùng (200): NV001…NV012 = HRM Mock employees; NV013…NV200 synthetic ---------- */
 const FAMILY=['Nguyễn','Trần','Lê','Phạm','Hoàng','Huỳnh','Phan','Vũ','Võ','Đặng','Bùi','Đỗ','Hồ','Ngô','Dương','Lý'];
 const MIDDLE=['Văn','Thị','Minh','Thu','Quốc','Ngọc','Hữu','Thanh','Gia','Đức','Hoài','Bảo'];
 const GIVEN=['An','Bình','Châu','Dũng','Giang','Hà','Hải','Hạnh','Hiếu','Hoa','Huy','Khánh','Lan','Linh','Long','Mai','Nam','Nga','Phúc','Quân','Sơn','Tâm','Thảo','Trang','Tuấn','Vy','Yến','Phong','Kiên','Nhung'];
 const nameOf=i=>FAMILY[(i*7)%FAMILY.length]+' '+MIDDLE[(i*5+3)%MIDDLE.length]+' '+GIVEN[(i*11+i%7)%GIVEN.length];
 const HR_STATUS={WORKING:'Đang làm việc',PROBATION:'Thử việc',LEFT:'Đã nghỉ việc'};
 const LEAD=/^(Trưởng|Phó|Giám đốc|Quản lý|Tổ trưởng|Trưởng nhóm|Giám sát|Kế toán trưởng)/;
 // Leadership titles are held by one person each; staff titles share the remaining people in a stable rotation.
 const POOL=[...TITLES.filter(t=>t.status==='ACTIVE'&&LEAD.test(t.name)),...Array.from({length:200},(_,i)=>TITLES.filter(t=>t.status==='ACTIVE'&&!LEAD.test(t.name))).flat()];
 function baseUsers(){
  const out=HR_EMPLOYEES.map(e=>{const u=HR_UNITS.find(x=>x.id===e.unit)||{},t=titleByName(e.position,u.department);
   const left=Boolean(e.resign_date),probation=!left&&e.join_date>='2026-12-01';
   return {id:e.code,name:e.name,dept:u.department||t?.dept||'',division:u.division||'',title:t?.name||e.position,titleId:t?.id||null,hrStatus:left?HR_STATUS.LEFT:probation?HR_STATUS.PROBATION:HR_STATUS.WORKING,status:left?'INACTIVE':'ACTIVE',source:'HRM Mock'};});
  const used=new Set(out.map(u=>u.titleId));let k=0;
  for(let i=out.length+1;i<=200;i++){let t=POOL[k++%POOL.length];while(LEAD.test(t.name)&&used.has(t.id))t=POOL[k++%POOL.length];used.add(t.id);
   const left=i%29===0,probation=!left&&i%17===0,locked=!left&&i%41===0;
   out.push({id:'NV'+pad(i,3),name:nameOf(i),dept:t.dept,division:t.division,title:t.name,titleId:t.id,hrStatus:left?HR_STATUS.LEFT:probation?HR_STATUS.PROBATION:HR_STATUS.WORKING,status:left||locked?'INACTIVE':'ACTIVE',source:'Synthetic'});}
  return out;}
 const BASE_USERS=baseUsers();
 // SYNTHETIC MOCK stress population: 1.800 extra users (SYN0201…SYN2000) → 2.000 users in total.
 let STRESS_USERS=null;
 const stressUsers=()=>STRESS_USERS??=Array.from({length:1800},(_,j)=>{const i=j+201,t=TITLES[(i*13)%TITLES.length];return {id:'SYN'+pad(i,4),name:nameOf(i)+' (Synthetic Mock)',dept:t.dept,division:t.division,title:t.name,titleId:t.id,hrStatus:HR_STATUS.WORKING,status:'ACTIVE',source:'Synthetic Mock (stress)'};});

 /* ---------- Demo roles / switches (Demo Controls, session only; never a real authorization) ---------- */
 const userById=id=>users().find(u=>u.id===id)||null;
 const DEMO_ROLES={
  admin:{label:'Admin – toàn quyền thao tác Demo',user:'NV013',perms:['view','create','edit','delete','history','assign']},
  manager:{label:'Permission Manager – theo quyền đã cấu hình',user:'NV014',perms:['view','create','edit','history','assign']},
  readonly:{label:'Read-only User – chỉ xem',user:'NV015',perms:['view','history']},
  restricted:{label:'Restricted User – không có quyền',user:'NV016',perms:[]}};
 const demo={role:'admin',scenario:'default',failNext:'',stress:{users2000:false,bigCatalog:false,dupNames:false}};
 const can=p=>DEMO_ROLES[demo.role].perms.includes(p);
 const actor=()=>{const u=userById(DEMO_ROLES[demo.role].user)||BASE_USERS[0];return {employeeId:u.id,fullName:u.name};};
 const nowIso=()=>{const d=new Date(),z=n=>pad(n);return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes());};
 const users=()=>demo.stress.users2000?[...BASE_USERS,...stressUsers()]:BASE_USERS;
 const catalog=()=>demo.stress.bigCatalog?CATALOG.stress??=buildCatalog(true):CATALOG.base;

 /* ---------- Bộ quyền (60) + quan hệ bộ quyền – người dùng / chức danh + lịch sử ---------- */
 const app1=CATALOG.base.apps[0],G=n=>app1.groups[n-1];
 const groupActs=(n,level)=>G(n).resources.flatMap(r=>r.actions.filter(a=>level==='view'?a.name==='Xem':level==='operate'?a.name!=='Xóa':true).map(a=>a.id));
 const AREAS=[['SD','Sơ đồ chuyền',1],['BC','Báo cáo',2],['DS','Đối soát',3],['TU','Quản lý túi',7]];
 const LEVELS=[['view','Xem'],['operate','Vận hành'],['admin','Quản trị']];
 const SITES=[['','',''],[' – Pháp nhân HCM','pháp nhân Hồ Chí Minh','DEPARTMENT'],[' – Pháp nhân ĐN','pháp nhân Đà Nẵng','DEPARTMENT'],[' – Ca đêm','ca đêm của xưởng','DIVISION']];
 function seedRoleSpecs(){
  const all=app1.actions;
  const specs=[['PQ-SX01','Quản lý sản xuất','Toàn bộ quyền Thực thi sản xuất cho quản lý sản xuất.',all,''],
   ['PQ-SX02','Điều phối túi','Vận hành Quản lý túi cho điều phối sản xuất.',groupActs(7,'operate'),''],
   ['PQ-BC01','Xem báo cáo','Chỉ xem báo cáo năng suất và Journal.',groupActs(2,'view'),'']];
  const count={};
  for(const [area,label,g] of AREAS)for(const [lv,lvLabel] of LEVELS)for(const [suffix,where,scope] of SITES){
   const n=(count[area]=(count[area]||(area==='BC'?1:0))+1);
   specs.push(['PQ-'+area+pad(n),lvLabel+' '+label+suffix,lvLabel+' '+label.toLowerCase()+(where?' trong phạm vi '+where:' toàn công ty')+'.',groupActs(g,lv),scope]);}
  specs.push(['PQ-TC01','Trưởng ca sản xuất','Vận hành sơ đồ chuyền và quản lý túi trong ca.',[...groupActs(1,'operate'),...groupActs(7,'operate')],''],
   ['PQ-KS01','Kiểm soát đối soát & báo cáo','Đối soát túi và xuất báo cáo kiểm soát.',[...groupActs(3,'admin'),...groupActs(2,'admin')],''],
   ['PQ-TT01','Tổ trưởng chuyền','Xem sơ đồ chuyền, phân công túi cho công nhân.',[...groupActs(1,'view'),...G(7).resources.find(r=>r.name==='Phân công túi').actions.map(a=>a.id)],'DEPARTMENT'],
   ['PQ-QC01','Kiểm soát chất lượng (chưa có catalog)','Ứng dụng Quản lý chất lượng chưa có catalog action — chưa cấu hình được quyền.',[],''],
   ['PQ-KH01','Kế hoạch sản xuất (chưa có catalog)','Ứng dụng Manufacturing Plan chưa có catalog action — chưa cấu hình được quyền.',[],''],
   ['PQ-NS01','Nhân sự xem năng suất','Xem năng suất công nhân và máy.',G(2).resources.slice(0,2).flatMap(r=>r.actions.filter(a=>a.name==='Xem').map(a=>a.id)),''],
   ['PQ-SX03','Quản lý sản xuất – Pháp nhân ĐN','Toàn bộ quyền Thực thi sản xuất tại pháp nhân Đà Nẵng.',all,'DEPARTMENT'],
   ['PQ-IT01','Quản trị hệ thống (Demo)','Bộ quyền Demo của quản trị hệ thống: toàn bộ catalog Thực thi sản xuất.',all,''],
   ['PQ-AD01','Kiểm toán nội bộ','Chỉ xem toàn bộ dữ liệu Thực thi sản xuất.',app1.groups.flatMap(g=>g.catalog?groupActs(app1.groups.indexOf(g)+1,'view'):[]),'']);
  return specs;}
 const ADMINS=['NV013','NV014','NV003','NV043'];
 function seedRoles(){
  const specs=seedRoleSpecs(),active=BASE_USERS.filter(u=>u.status==='ACTIVE'),out=[];
  specs.forEach(([code,name,description,actions,scope],i)=>{
   const id='ROLE-'+pad(i+1,4),day=new Date(Date.UTC(2026,0,6)+i*5*864e5),at=day.toISOString().slice(0,10)+'T'+pad(8+i%9)+':'+pad((i*13)%60);
   const by=userById(ADMINS[i%ADMINS.length]),creator={employeeId:by.id,fullName:by.name};
   const scopes={};for(const a of new Set(actions.map(x=>x.split('.').slice(0,2).join('.'))))scopes[a]=scope||DEFAULT_SCOPE;
   // Roles without a configurable catalog (0 action) are not assigned to anyone yet.
   const uCount=!actions.length?0:i<3?[6,4,9][i]:(i*7)%13,tCount=!actions.length?0:i<3?[1,1,2][i]:(i*3)%5;
   const roleUsers=Array.from({length:uCount},(_,k)=>active[(i*17+k*23)%active.length].id).filter((x,k,a)=>a.indexOf(x)===k);
   const roleTitles=Array.from({length:tCount},(_,k)=>TITLES[(i*11+k*7)%TITLES.length].id).filter((x,k,a)=>a.indexOf(x)===k);
   const history=[{at,by:creator,action:'Tạo bộ quyền',detail:'Tạo '+code+' với '+actions.length+' action, '+roleUsers.length+' người dùng, '+roleTitles.length+' chức danh.'}];
   if(i%3===0)history.push({at:day.toISOString().slice(0,10)+'T16:'+pad(i%60),by:creator,action:'Cập nhật quyền',detail:'Rà soát phạm vi dữ liệu.'});
   if(i%4===1&&roleTitles.length)history.push({at:new Date(day.getTime()+2*864e5).toISOString().slice(0,10)+'T10:15',by:creator,action:'Gán chức danh',detail:'Thêm '+roleTitles.length+' chức danh.'});
   const last=history.at(-1);
   out.push({id,code,name,description,status:i%9===8?'INACTIVE':'ACTIVE',actions:[...actions],scopes,users:roleUsers,titles:roleTitles,createdAt:at,createdBy:creator,updatedAt:last.at,updatedBy:last.by,history,source:'Synthetic'});});
  return out;}
 // SYNTHETIC MOCK (stress): roles with the same name and different codes.
 const dupRoles=()=>Array.from({length:6},(_,i)=>{const by=actor(),at='2026-12-'+pad(10+i)+'T09:00';return {id:'ROLE-D'+pad(i+1,3),code:'PQ-DUP'+pad(i+1),name:i<3?'Quản lý sản xuất':'Xem báo cáo',description:'Synthetic Mock – tên trùng, mã khác.',status:'ACTIVE',actions:i<3?[...app1.actions]:groupActs(2,'view'),scopes:{},users:[],titles:[],createdAt:at,createdBy:by,updatedAt:at,updatedBy:by,history:[{at,by,action:'Tạo bộ quyền',detail:'Synthetic Mock (stress: tên trùng).'}],source:'Synthetic Mock (stress)'};});
 const roles=seedRoles();let seq=roles.length;
 const audit=[];

 /* ---------- Derived views (counts are computed from links) ---------- */
 const role=id=>roles.find(r=>r.id===id)||null;
 const validActions=r=>r.actions.filter(id=>catalog().appOf.has(id));
 const appsOf=r=>{const map=catalog().appOf,ids=new Set(r.actions.map(x=>map.get(x)).filter(Boolean));return catalog().apps.filter(a=>ids.has(a.id)).map(a=>a.name);};
 const rolesOfTitle=tid=>roles.filter(r=>r.titles.includes(tid));
 const rolesOfUser=uid=>roles.filter(r=>r.users.includes(uid));
 const roleRow=r=>({id:r.id,code:r.code,name:r.name,description:r.description||'',apps:appsOf(r),actionCount:validActions(r).length,status:statusLabel(r.status),userCount:r.users.length,titleCount:r.titles.length,createdAt:r.createdAt,createdBy:r.createdBy,updatedAt:r.updatedAt});
 const userRow=u=>{const direct=rolesOfUser(u.id),viaTitle=u.titleId?rolesOfTitle(u.titleId):[];return {id:u.id,code:u.id,name:u.name,dept:u.dept,division:u.division,title:u.title,hrStatus:u.hrStatus,status:statusLabel(u.status),roles:direct.map(r=>r.code+' · '+r.name),roleCount:direct.length,titleRoleCount:viaTitle.length,source:u.source};};
 const titleRow=t=>({id:t.id,code:t.id,name:t.name,dept:t.dept,division:t.division,job:t.job,status:statusLabel(t.status),roleCount:rolesOfTitle(t.id).length,roles:rolesOfTitle(t.id).map(r=>r.code+' · '+r.name),userCount:users().filter(u=>u.titleId===t.id).length,source:t.source});

 /* ---------- Mutations (demo only) ---------- */
 const changed=detail=>document.dispatchEvent(new CustomEvent('sevago:permission-data',{detail}));
 const deny=p=>{if(!can(p)){const e=Error('Vai trò Demo hiện tại không có quyền thực hiện thao tác này.');e.status=403;throw e;}};
 function consumeFailure(){const f=demo.failNext;demo.failNext='';
  if(f==='validation')throw Object.assign(Error('Dữ liệu không hợp lệ (lỗi kiểm tra từ máy chủ giả lập).'),{fields:{name:'Tên bộ quyền bị máy chủ từ chối (Validation Error giả lập).'}});
  if(f==='save')throw Error('Không thể lưu bộ quyền: máy chủ giả lập trả về lỗi 500. Bản nháp được giữ nguyên.');}
 const log=(r,action,detail)=>{const by=actor(),at=nowIso();r.history.push({at,by,action,detail});r.updatedAt=at;r.updatedBy=by;audit.push({at,by,role:r.code,action,detail});};
 const scopesFor=(actions,scopes)=>{const chosen=new Set(actions||[]);return Object.fromEntries(catalog().apps.flatMap(a=>a.groups).filter(g=>g.actions.some(id=>chosen.has(id))).map(g=>[g.id,(scopes||{})[g.id]||DEFAULT_SCOPE]));};
 const diff=(a=[],b=[])=>({added:b.filter(x=>!a.includes(x)),removed:a.filter(x=>!b.includes(x))});
 async function saveRole(draft){await new Promise(r=>setTimeout(r,350));deny('create');consumeFailure();
  if(roles.some(r=>fold(r.code)===fold(draft.code)))throw Object.assign(Error('Mã bộ quyền đã tồn tại (dữ liệu Demo).'),{fields:{code:'Mã bộ quyền đã tồn tại.'}});
  // Scope is saved for every group that has at least one selected action (shown default = ALL_COMPANY).
  const by=actor(),at=nowIso(),id='ROLE-'+pad(++seq,4);
  const saved={...clone(draft),id,code:draft.code.trim(),name:draft.name.trim(),description:String(draft.description||'').trim(),actions:[...(draft.actions||[])],users:[...(draft.users||[])],titles:[...(draft.titles||[])],scopes:scopesFor(draft.actions,draft.scopes),createdAt:at,createdBy:by,updatedAt:at,updatedBy:by,history:[],source:'Demo'};
  saved.history.push({at,by,action:'Tạo bộ quyền',detail:'Tạo '+saved.code+' với '+saved.actions.length+' action, '+saved.users.length+' người dùng, '+saved.titles.length+' chức danh.'});
  roles.push(saved);audit.push({at,by,role:saved.code,action:'Tạo bộ quyền',detail:''});changed({type:'create',id});return clone(saved);}
 async function updateRole(id,draft){await new Promise(r=>setTimeout(r,350));deny('edit');const r=role(id);if(!r)throw Object.assign(Error('Bộ quyền không còn tồn tại.'),{status:404});consumeFailure();
  const name=String(draft.name||'').trim();if(!name)throw Object.assign(Error('Kiểm tra các trường chưa hợp lệ.'),{fields:{name:'Nhập tên bộ quyền.'}});
  const parts=[];if(name!==r.name)parts.push('Tên: '+r.name+' → '+name);if(draft.status!==r.status)parts.push('Trạng thái: '+statusLabel(r.status)+' → '+statusLabel(draft.status));
  if(String(draft.description||'').trim()!==(r.description||''))parts.push('Cập nhật mô tả');
  const a=diff(r.actions,draft.actions||[]),u=diff(r.users,draft.users||[]),t=diff(r.titles,draft.titles||[]),scopes=scopesFor(draft.actions,draft.scopes);
  if(a.added.length||a.removed.length)parts.push('Action: +'+a.added.length+' / −'+a.removed.length);
  if(JSON.stringify(scopes)!==JSON.stringify(scopesFor(r.actions,r.scopes))&&!(a.added.length||a.removed.length))parts.push('Phạm vi dữ liệu');
  if(u.added.length||u.removed.length)parts.push('Người dùng: +'+u.added.length+' / −'+u.removed.length);
  if(t.added.length||t.removed.length)parts.push('Chức danh: +'+t.added.length+' / −'+t.removed.length);
  Object.assign(r,{name,status:draft.status,description:String(draft.description||'').trim(),actions:[...(draft.actions||[])],users:[...(draft.users||[])],titles:[...(draft.titles||[])],scopes});
  log(r,'Cập nhật bộ quyền',parts.join(' · ')||'Không có thay đổi dữ liệu.');changed({type:'update',id});return clone(r);}
 // Demo delete rule (NEEDS BA CONFIRMATION): a role still assigned to users or titles cannot be deleted.
 const deleteBlock=r=>!r?'Bộ quyền không còn tồn tại.':r.users.length||r.titles.length?'Bộ quyền đang được gán cho '+r.users.length+' người dùng và '+r.titles.length+' chức danh. Gỡ gán trước khi xóa (rule Demo, cần BA xác nhận).':'';
 async function deleteRole(id){await new Promise(r=>setTimeout(r,250));deny('delete');const r=role(id),block=deleteBlock(r);if(block)throw Error(block);
  roles.splice(roles.indexOf(r),1);audit.push({at:nowIso(),by:actor(),role:r.code,action:'Xóa bộ quyền',detail:r.name});changed({type:'delete',id});return clone(r);}
 // Thiết lập bộ quyền cho chức danh / người dùng: the relation is stored on the role (one source of truth).
 async function assignRoles(kind,targetId,roleIds){await new Promise(r=>setTimeout(r,300));deny('assign');const key=kind==='title'?'titles':'users';
  const target=kind==='title'?TITLES.find(t=>t.id===targetId):userById(targetId);if(!target)throw Error('Đối tượng không còn tồn tại.');
  const before=roles.filter(r=>r[key].includes(targetId)).map(r=>r.id),{added,removed}=diff(before,roleIds);
  const label=(kind==='title'?'chức danh ':'người dùng ')+target.id+' · '+target.name;
  for(const id of added){const r=role(id);if(!r)continue;r[key].push(targetId);log(r,kind==='title'?'Gán chức danh':'Gán người dùng','Thêm '+label+'.');}
  for(const id of removed){const r=role(id);if(!r)continue;r[key]=r[key].filter(x=>x!==targetId);log(r,kind==='title'?'Gỡ chức danh':'Gỡ người dùng','Bỏ '+label+'.');}
  changed({type:'assign',kind,targetId});return {added:added.length,removed:removed.length};}

 function reset(){roles.splice(0,roles.length,...seedRoles());seq=roles.length;audit.length=0;demo.failNext='';demo.scenario='default';demo.stress={users2000:false,bigCatalog:false,dupNames:false};changed({type:'reset'});}
 function setStress(next){const s={...demo.stress,...next};demo.stress=s;const has=roles.some(r=>r.id.startsWith('ROLE-D'));
  if(s.dupNames&&!has)roles.push(...dupRoles());if(!s.dupNames&&has)roles.splice(0,roles.length,...roles.filter(r=>!r.id.startsWith('ROLE-D')));changed({type:'stress'});}

 return Object.freeze({
  get apps(){return catalog().apps;},get appOf(){return catalog().appOf;},get catalogSize(){return catalog().total;},
  SCOPES,DEFAULT_SCOPE,STATUS,statusLabel,get USERS(){return users();},TITLES,DEPTS,DEPARTMENTS,HR_STATUS,
  roles,role:id=>clone(role(id)),roleByCode:code=>clone(roles.find(r=>fold(r.code)===fold(code))||null),
  roleRows:()=>roles.map(roleRow),userRows:()=>users().map(userRow),titleRows:()=>TITLES.map(titleRow),
  user:id=>clone(userById(id)),title:id=>clone(TITLES.find(t=>t.id===id)||null),
  rolesOfTitle:id=>rolesOfTitle(id).map(roleRow),rolesOfUser:id=>rolesOfUser(id).map(roleRow),usersOfTitle:id=>users().filter(u=>u.titleId===id).map(userRow),
  history:id=>clone(role(id)?.history||[]).reverse(),audit:()=>clone(audit),deleteBlock:id=>deleteBlock(role(id)),
  saveRole,updateRole,deleteRole,assignRoles,fold,
  demo:Object.freeze({ROLES:DEMO_ROLES,get role(){return demo.role;},setRole(r){demo.role=DEMO_ROLES[r]?r:'admin';changed({type:'role'});},can,actor,
   get scenario(){return demo.scenario;},setScenario(s){demo.scenario=['default','empty','loading','error','denied'].includes(s)?s:'default';changed({type:'scenario'});},
   get failNext(){return demo.failNext;},setFailNext(f){demo.failNext=['validation','save'].includes(f)?f:'';},
   get stress(){return {...demo.stress};},setStress,reset,
   counts:()=>({roles:roles.length,users:users().length,titles:TITLES.length,apps:APPS.length,departments:DEPARTMENTS.length,actions:catalog().total,documentedActions:CATALOG.base.total,
    roleUserLinks:roles.reduce((t,r)=>t+r.users.length,0),roleTitleLinks:roles.reduce((t,r)=>t+r.titles.length,0),history:roles.reduce((t,r)=>t+r.history.length,0),hrmUsers:BASE_USERS.filter(u=>u.source==='HRM Mock').length})})});
})();
