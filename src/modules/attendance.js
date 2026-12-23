/* HRM · Chấm công (module key attendance). Lịch công chuẩn (7.3.12), the 5 configuration pages and the operational
   pages (SEVAGO_ATTENDANCE_OPS_PAGE) are implemented; items with a phase show an honest "Chưa triển khai" page. */
(()=>{
 const id='attendance';
 const soon=phase=>({phase});
 const sidebar=[
  {id:'home',label:'Trang chủ',...soon('08')},
  {id:'configuration',label:'Cấu hình chấm công',children:[
   {id:'standard-calendar',label:'Lịch công chuẩn'},
   {id:'shift-types',label:'Loại ca'},
   {id:'shifts',label:'Ca làm việc'},
   {id:'policies',label:'Chính sách tính công'},
   {id:'holidays',label:'Ngày lễ & Làm bù'},
   {id:'diligence',label:'Chuyên cần'}]},
  {id:'managers',label:'Quản lý nhân sự phụ trách'},
  {id:'maternity',label:'Thai sản, con nhỏ'},
  {id:'rostering',label:'Phân ca, điều chỉnh ca, OT'},
  {id:'attendance-data',label:'Dữ liệu chấm công'},
  {id:'timesheets',label:'Bảng công, tổng hợp chấm công'}
 ];
 const pages=sidebar.flatMap(item=>[...(item.children?[]:[item]),...(item.children||[])]).map(p=>({id:p.id,name:p.label,phase:p.phase}));
 // Old route kept as an alias only (US-05 redesign merged Danh sách nhân viên into Quản lý nhân sự phụ trách).
 const ALIASES={employees:'managers'},routes=[...pages,...Object.keys(ALIASES).map(id=>({id,name:pages.find(p=>p.id===ALIASES[id]).name,alias:ALIASES[id]}))];
 const mounted=new WeakMap(),OPS_PAGES=new Set(['shift-types','shifts','policies','holidays','diligence','managers','maternity','rostering','attendance-data','timesheets']);
 document.addEventListener('sevago:module-change',e=>{if(e.detail.id===id)return;for(const host of document.querySelectorAll('.att-workspace')){const ctx=mounted.get(host);ctx?.calendar?.deactivate();for(const p of ctx?.ops.values()||[])p.deactivate()}});
 const definition={id,name:'Chấm công',englishName:'Sevago Attendance',description:'Quản lý chấm công',group:'HRM',color:'#13A879',icon:SHELL_ASSETS['55b80'],implemented:true,defaultPage:'standard-calendar',launcherPage:'standard-calendar',route:`#/apps/${id}/standard-calendar`,sidebar,pages:routes,
  mount({state,navigate}){
   const host=document.createElement('section');host.className='sevago-module-host att-workspace';host.dataset.moduleId=id;host.setAttribute('aria-label','Quản lý chấm công');
   state.navigation??={active:'standard-calendar',expanded:{configuration:true},collapsed:false};
   const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:id,label:'Điều hướng Quản lý chấm công',items:sidebar,state:state.navigation,onNavigate:page=>navigate(id,page)});
   const content=document.createElement('section');content.className='sm-content sevago-data-content att-content';content.setAttribute('aria-label','Nội dung Quản lý chấm công');const containers=new Map();
   for(const page of pages){const section=document.createElement('section');section.className='sevago-config-page att-page';section.dataset.attPage=page.id;section.hidden=true;
    if(page.phase){const header=SEVAGO_UI.createPageHeader({title:page.name});const box=document.createElement('div');box.className='sm-empty';box.innerHTML='<h2>Chưa triển khai</h2><p>Chức năng '+page.name+' sẽ được bổ sung trong giai đoạn tiếp theo.</p>';section.append(header.element,box)}
    content.append(section);containers.set(page.id,section)}
   host.append(nav.element,content);mounted.set(host,{nav,content,containers,state,calendar:null,ops:new Map()});nav.restore();return host;
  },
  activate(host,{page}){const ctx=mounted.get(host);if(!ctx)return;if(ALIASES[page]){page=ALIASES[page];history.replaceState(history.state,'',`#/apps/${id}/${page}`)}if(!ctx.containers.has(page))page='standard-calendar';for(const [key,c]of ctx.containers)c.hidden=key!==page;
   if(page==='standard-calendar'){ctx.calendar??=SEVAGO_ATTENDANCE_CALENDAR_PAGE.create({section:ctx.containers.get(page)});ctx.calendar.activate()}else ctx.calendar?.deactivate();
   for(const [key,p] of ctx.ops)if(key!==page)p.deactivate();
   if(OPS_PAGES.has(page)){let p=ctx.ops.get(page);if(!p){p=SEVAGO_ATTENDANCE_OPS_PAGE.create({section:ctx.containers.get(page),pageId:page});ctx.ops.set(page,p)}else p.activate()}
   ctx.state.activePage=page;ctx.nav.setActive(page);ctx.nav.restore()}
 };
 window.SEVAGO_ATTENDANCE_INSPECT=()=>{const host=document.querySelector('.att-workspace');return host?mounted.get(host)?.calendar||null:null};
 window.SEVAGO_ATTENDANCE_OPS_INSPECT=page=>{const host=document.querySelector('.att-workspace');return host?mounted.get(host)?.ops.get(page)||null:null};
 window.SEVAGO_MODULE_DEFINITIONS=[...(window.SEVAGO_MODULE_DEFINITIONS||[]),definition];
})();
