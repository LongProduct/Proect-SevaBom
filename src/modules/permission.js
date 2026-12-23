/* Hệ thống (module key system) · Phân quyền. Replaces the launcher placeholder with the same name, description,
   group, icon and color. Scope of this phase (PAGE_ONLY): Tạo bộ quyền only. Người dùng, Chức danh and the
   Danh sách bộ quyền are not redesigned yet: they show an honest "Chưa triển khai" state; the roles page keeps
   only the entry point "Tạo bộ quyền" (F2) so the redesigned page can be opened. Routes /system/... observed on
   staging map to #/apps/system/users | titles | roles (+ hidden role-create). */
(()=>{
 const id='system';
 const sidebar=[
  {id:'users',label:'Người dùng'},
  {id:'titles',label:'Chức danh'},
  {id:'permission',label:'Phân quyền',children:[{id:'roles',label:'Quản lý bộ quyền'}]}];
 const hidden=[{id:'role-create',label:'Tạo bộ quyền',parent:'roles'}];
 const pages=[...sidebar.flatMap(i=>i.children||[i]),...hidden].map(p=>({id:p.id,name:p.label}));
 const PARENT=Object.fromEntries(hidden.map(h=>[h.id,h.parent]));
 const PENDING={users:'Phân quyền theo người dùng chưa thuộc phạm vi redesign lần này.',titles:'Phân quyền theo chức danh chưa thuộc phạm vi redesign lần này.'};
 const mounted=new WeakMap();
 document.addEventListener('sevago:module-change',e=>{if(e.detail.id===id)return;for(const host of document.querySelectorAll('.prm-workspace'))mounted.get(host)?.create?.suspend()});
 const definition={id,name:'Hệ thống',description:'Cài đặt hệ thống',group:'Data Layer & System',color:'#2970ff',icon:SHELL_ASSETS['d8cdc'],implemented:true,defaultPage:'roles',launcherPage:'roles',route:`#/apps/${id}/roles`,sidebar,pages,
  mount({state,navigate}){
   const host=document.createElement('section');host.className='sevago-module-host prm-workspace';host.dataset.moduleId=id;host.setAttribute('aria-label','Hệ thống · Phân quyền');
   state.navigation??={active:'roles',expanded:{permission:true},collapsed:false};
   const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:id,label:'Điều hướng Hệ thống',items:sidebar,state:state.navigation,onNavigate:page=>navigate(id,page)});
   const content=document.createElement('section');content.className='sm-content sevago-data-content prm-content';content.setAttribute('aria-label','Nội dung Phân quyền');const containers=new Map();
   for(const page of pages){const section=document.createElement('section');section.className='sevago-config-page prm-page';section.dataset.prmPage=page.id;section.hidden=true;
    if(PENDING[page.id])section.append(SEVAGO_UI.createPageHeader({title:page.name}).element,empty(PENDING[page.id]));
    content.append(section);containers.set(page.id,section)}
   // Quản lý bộ quyền: list not redesigned yet; only the create entry point (F2 per Keyboard Shortcuts).
   const add=SEVAGO_RECORD.button('Tạo bộ quyền','plus',true,{shortcut:'F2',scope:'page'});add.dataset.prmCreate='';add.onclick=()=>navigate(id,'role-create');
   containers.get('roles').append(SEVAGO_UI.createPageHeader({title:'Quản lý bộ quyền',actions:[add]}).element,empty('Danh sách bộ quyền chưa thuộc phạm vi redesign lần này. Dùng “Tạo bộ quyền” để mở trang tạo mới (dữ liệu Demo).'));
   host.append(nav.element,content);mounted.set(host,{nav,containers,state,create:null,navigate:page=>navigate(id,page)});nav.restore();return host;
  },
  activate(host,{page}){const ctx=mounted.get(host);if(!ctx)return;if(!ctx.containers.has(page))page='roles';for(const [key,c] of ctx.containers)c.hidden=key!==page;
   if(page==='role-create'){if(!ctx.create)ctx.create=SEVAGO_PERMISSION_ROLE_CREATE.create({section:ctx.containers.get('role-create'),onClose:()=>{ctx.create?.destroy();ctx.create=null;ctx.navigate('roles');}});else ctx.create.reopen();}
   else ctx.create?.suspend();
   ctx.state.activePage=page;ctx.nav.setActive(PARENT[page]||page);ctx.nav.restore()}
 };
 function empty(text){const box=document.createElement('div');box.className='sm-empty';box.innerHTML='<h2>Chưa triển khai</h2><p></p>';box.querySelector('p').textContent=text;return box}
 window.SEVAGO_PERMISSION_INSPECT=()=>{const host=document.querySelector('.prm-workspace');return host?mounted.get(host)?.create||null:null};
 window.SEVAGO_MODULE_DEFINITIONS=[...(window.SEVAGO_MODULE_DEFINITIONS||[]),definition];
})();
