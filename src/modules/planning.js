/* SEVAGO MES · Kế hoạch sản xuất (module key planning). Sidebar follows S139 (sidebar gốc) plus the approved CR Wax
   entries (S222/S234–S238). Planning Space / Wax Planning Space are hidden routes opened from actions (S139: "Không hiển
   thị mặc định"). Items without a documented basis show an honest "Chưa triển khai" page with the reason. */
(()=>{
 const id='planning';
 const blocked=reason=>({blocked:reason});
 const sidebar=[
  {id:'demand',label:'Danh sách đơn hàng'},
  {id:'planned-orders',label:'Danh sách Planned Order'},
  {id:'wax',label:'Kế hoạch Wax',children:[{id:'wax-po',label:'Planned Order Wax'},{id:'wax-orders',label:'Wax Order'}]},
  {id:'manufacturing-orders',label:'Danh sách Manufacturing Order'},
  {id:'gold-orders',label:'Danh sách Lệnh cấp vàng',children:[{id:'mf-temp',label:'MF Temp (Pre-HTJ Order)'},{id:'casting-orders',label:'Casting Order'}]},
  {id:'mps',label:'Danh sách MPS'},
  {id:'reports',label:'Báo cáo',...blocked('S142 trống; S143–S145, S242 chỉ là ghi chú/biên bản họp, chưa có US báo cáo được duyệt.')},
  {id:'configuration',label:'Cấu hình',children:[
   {id:'wax-settings',label:'Quy tắc Lập KH Wax & Đúc'},
   {id:'decomposition',label:'Cấu hình quy tắc phân rã'},
   {id:'order-types',label:'Cấu hình Order type'},
   {id:'reserve',label:'Cấu hình định mức dự phòng'},
   {id:'waste',label:'Cấu hình hao hụt nguyên vật liệu',...blocked('Chưa có US riêng; S140 đổi tiêu đề sang "Định mức dự phòng" và Phần A §14 yêu cầu không gộp dự phòng với hao hụt — cần BA xác nhận.')},
   {id:'variables',label:'Cấu hình biến'},
   {id:'formulas',label:'Cấu hình công thức'},
   {id:'label-layout',label:'Cấu hình layout label',...blocked('S110 (In label) trống; S108/S109/S117 phụ thuộc mockup hình ảnh không trích xuất được và print workflow dùng chung.')},
   {id:'machines',label:'Cấu hình máy móc',...blocked('S130/S131 cần cấu hình nhóm máy HTJ và điều phối công đoạn (Epic 5/7) — ngoài dữ liệu Layout xưởng hiện có.')},
   {id:'bom',label:'Quản lý BOM'},
   {id:'routing',label:'Quản lý Routing'}]}];
 const hidden=[{id:'planning-space',label:'Planning Space',parent:'planned-orders'},{id:'wax-space',label:'Wax Planning Space',parent:'wax-po'}];
 const leaves=sidebar.flatMap(item=>item.children||[item]);
 const pages=[...leaves,...hidden].map(p=>({id:p.id,name:p.label,blocked:p.blocked}));
 const PARENT=Object.fromEntries(hidden.map(h=>[h.id,h.parent]));
 const mounted=new WeakMap();
 document.addEventListener('sevago:module-change',e=>{if(e.detail.id===id)return;for(const host of document.querySelectorAll('.pln-workspace'))for(const p of mounted.get(host)?.pages.values()||[])p.deactivate()});
 const definition={id,name:'Kế hoạch sản xuất',englishName:'Sevago Planning',description:'Kế hoạch sản xuất',group:'Vận hành sản xuất',color:'#2970ff',icon:SHELL_ASSETS['2874a'],implemented:true,defaultPage:'demand',launcherPage:'demand',route:`#/apps/${id}/demand`,sidebar,pages,
  mount({state,navigate}){
   const host=document.createElement('section');host.className='sevago-module-host pln-workspace';host.dataset.moduleId=id;host.setAttribute('aria-label','Kế hoạch sản xuất');
   state.navigation??={active:'demand',expanded:{wax:true,'gold-orders':true,configuration:false},collapsed:false};
   const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:id,label:'Điều hướng Kế hoạch sản xuất',items:sidebar,state:state.navigation,onNavigate:page=>navigate(id,page)});
   const content=document.createElement('section');content.className='sm-content sevago-data-content pln-content';content.setAttribute('aria-label','Nội dung Kế hoạch sản xuất');const containers=new Map();
   for(const page of pages){const section=document.createElement('section');section.className='sevago-config-page pln-page-host';section.dataset.plnPage=page.id;section.hidden=true;
    if(page.blocked){const header=SEVAGO_UI.createPageHeader({title:page.name});const box=document.createElement('div');box.className='sm-empty';box.innerHTML='<h2>Chưa triển khai</h2><p>'+SEVAGO_RECORD.escape(page.blocked)+'</p>';section.append(header.element,box)}
    content.append(section);containers.set(page.id,section)}
   host.append(nav.element,content);mounted.set(host,{nav,containers,state,pages:new Map(),navigate:page=>navigate(id,page)});nav.restore();return host;
  },
  activate(host,{page}){const ctx=mounted.get(host);if(!ctx)return;if(!ctx.containers.has(page))page='demand';for(const [key,c] of ctx.containers)c.hidden=key!==page;
   for(const [key,p] of ctx.pages)if(key!==page)p.deactivate();
   if(SEVAGO_PLANNING_PAGE.PAGES[page]){let p=ctx.pages.get(page);if(!p){p=SEVAGO_PLANNING_PAGE.create({section:ctx.containers.get(page),pageId:page,navigate:ctx.navigate});ctx.pages.set(page,p)}else p.activate()}
   ctx.state.activePage=page;ctx.nav.setActive(PARENT[page]||page);ctx.nav.restore()}
 };
 window.SEVAGO_PLANNING_INSPECT=page=>{const host=document.querySelector('.pln-workspace');return host?mounted.get(host)?.pages.get(page)||null:null};
 window.SEVAGO_MODULE_DEFINITIONS=[...(window.SEVAGO_MODULE_DEFINITIONS||[]),definition];
})();
