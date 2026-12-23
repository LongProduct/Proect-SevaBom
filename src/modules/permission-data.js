/* Hệ thống · Phân quyền — demo data for the Create Role page (Draft / Pending Review).
   Source: SEVAGO_Module_Phan_Quyen_Redesign.md (AS-IS inventory 23/12/2026) §6.1–6.3.
   - 16 applications and their scope groups are the labels observed on staging (kept verbatim).
   - Actions are listed only for Thực thi sản xuất (4 of 7 groups, 56 actions, §6.1). Other groups have no
     action catalog in the documents: they are shown as "chưa có catalog action", never invented.
   - IDs (APP-xx / .Gxx / .Rxx / .Axx) are DEMO identifiers for stable keys; the real catalog and its IDs come
     from the API. Scope values: only ALL_COMPANY is observed (§6.2); the other three codes are demo codes.
   - Users / titles are synthetic. Nothing here is connected to a backend or grants a real permission. */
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
 const pad=n=>String(n).padStart(2,'0');
 const apps=APPS.map(([name,icon,groups],i)=>{const id='APP-'+pad(i+1);
  return {id,name,icon,groups:groups.map((g,j)=>{const gid=id+'.G'+pad(j+1),list=i===0?RESOURCES[g]||null:null;
   return {id:gid,name:g,catalog:Boolean(list),resources:(list||[]).map(([r,acts],k)=>{const rid=gid+'.R'+pad(k+1);return {id:rid,name:r,actions:acts.map((a,m)=>({id:rid+'.A'+pad(m+1),name:a}))};})};})};});
 for(const a of apps){a.catalog=a.groups.some(g=>g.catalog);a.actions=a.groups.flatMap(g=>g.resources.flatMap(r=>r.actions.map(x=>x.id)));for(const g of a.groups)g.actions=g.resources.flatMap(r=>r.actions.map(x=>x.id));}
 const appOf=new Map(apps.flatMap(a=>a.actions.map(id=>[id,a.id])));
 const SCOPES=[{value:'ALL_COMPANY',label:'Toàn công ty'},{value:'DIVISION',label:'Khối'},{value:'DEPARTMENT',label:'Phòng ban'},{value:'PERSONAL',label:'Cá nhân'}];
 const DEFAULT_SCOPE='ALL_COMPANY'; // §6.2: "Toàn công ty" is shown by default in every observed group.
 const STATUS=[{value:'ACTIVE',label:'Hoạt động'},{value:'INACTIVE',label:'Không hoạt động'}];
 const DEPTS=['Sản xuất','Kỹ thuật','Kho','Chất lượng','Kế hoạch','Nhân sự'];
 const TITLES=[['CD-01','Quản lý sản xuất','Sản xuất','Quản lý'],['CD-02','Điều phối sản xuất','Sản xuất','Chuyên viên'],['CD-03','Tổ trưởng chuyền','Sản xuất','Tổ trưởng'],['CD-04','Kỹ sư quy trình','Kỹ thuật','Kỹ sư'],['CD-05','Thủ kho nguyên liệu','Kho','Nhân viên'],['CD-06','Giám sát kho','Kho','Giám sát'],['CD-07','Nhân viên QC','Chất lượng','Nhân viên'],['CD-08','Trưởng nhóm QC','Chất lượng','Trưởng nhóm'],['CD-09','Chuyên viên kế hoạch','Kế hoạch','Chuyên viên'],['CD-10','Chuyên viên nhân sự','Nhân sự','Chuyên viên'],['CD-11','Quản lý sản xuất','Kỹ thuật','Quản lý'],['CD-12','Giám đốc vận hành','Sản xuất','Giám đốc']]
  .map(([id,name,dept,job],i)=>({id,name,dept,job,status:i===11?'INACTIVE':'ACTIVE'}));
 const USERS=Array.from({length:48},(_,i)=>{const t=TITLES[i%11];return {id:'NV'+String(i+1).padStart(5,'0'),name:'Nhân viên Demo '+pad(i+1),dept:t.dept,title:t.name,status:i%17===16?'INACTIVE':'ACTIVE'};});
 // In-session demo store: existing codes are synthetic, used to show the duplicate-code response of a save.
 const roles=[{code:'PQ-SX01',name:'Quản lý sản xuất'},{code:'PQ-SX02',name:'Điều phối túi'},{code:'PQ-BC01',name:'Xem báo cáo'}];
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').trim().toLowerCase();
 async function saveRole(draft){await new Promise(r=>setTimeout(r,350));
  if(roles.some(r=>fold(r.code)===fold(draft.code)))throw Object.assign(Error('Mã bộ quyền đã tồn tại (dữ liệu Demo).'),{fields:{code:'Mã bộ quyền đã tồn tại.'}});
  // Scope is saved for every group that has at least one selected action (shown default = ALL_COMPANY).
  const chosen=new Set(draft.actions||[]),scopes=Object.fromEntries(apps.flatMap(a=>a.groups).filter(g=>g.actions.some(id=>chosen.has(id))).map(g=>[g.id,(draft.scopes||{})[g.id]||DEFAULT_SCOPE]));
  const saved={...draft,code:draft.code.trim(),name:draft.name.trim(),scopes,createdAt:new Date().toISOString()};roles.push(saved);return saved;}
 return Object.freeze({apps,appOf,SCOPES,DEFAULT_SCOPE,STATUS,USERS,TITLES,DEPTS,roles,saveRole,fold});
})();
