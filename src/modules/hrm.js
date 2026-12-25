/* HRM · Nhân sự (module key people) — Draft / Pending Review, 2026-12-25 (MODULE_ONLY, new module).
   Replaces the launcher placeholder `people` (Sevago People · Hồ sơ nhân sự, group HRM, HRM Blue #2970ff, same icon);
   the display name becomes “Nhân sự” as requested. Launcher count and catalog order are unchanged; no other module,
   Master Layout, Sidebar or Header is modified. Menu: Danh sách nhân sự (tab Danh sách / Nhân viên đã xóa),
   Quản lý hợp đồng, Quản trị nghỉ việc. Data: SEVAGO_HRM_DATA (Mock). */
(()=>{
 const id='people';
 const sidebar=[{id:'hr-profiles',label:'Danh sách nhân sự'},{id:'hr-contracts',label:'Quản lý hợp đồng'},{id:'hr-offboarding',label:'Quản trị nghỉ việc'}];
 const PAGE={'hr-profiles':'profiles','hr-contracts':'contracts','hr-offboarding':'offboarding'},ROUTE=Object.fromEntries(Object.entries(PAGE).map(([k,v])=>[v,k]));
 const pages=sidebar.map(p=>({id:p.id,name:p.label}));
 const mounted=new WeakMap();
 document.addEventListener('sevago:module-change',e=>{if(e.detail.id===id)return;for(const host of document.querySelectorAll('.hrm-workspace'))for(const c of mounted.get(host)?.controllers.values()||[])c.deactivate();});
 const definition={id,name:'Nhân sự',englishName:'Sevago People',description:'Hồ sơ nhân sự',group:'HRM',color:'#2970ff',icon:SHELL_ASSETS['de13a'],implemented:true,defaultPage:'hr-profiles',launcherPage:'hr-profiles',route:`#/apps/${id}/hr-profiles`,sidebar,pages,
  mount({state,navigate}){
   SEVAGO_HRM_DATA.hydrate();
   const host=document.createElement('section');host.className='sevago-module-host hrm-workspace';host.dataset.moduleId=id;host.setAttribute('aria-label','Nhân sự');
   state.navigation??={active:'hr-profiles',expanded:{},collapsed:false};
   const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:id,label:'Điều hướng Nhân sự',items:sidebar,state:state.navigation,onNavigate:page=>navigate(id,page)});
   const content=document.createElement('section');content.className='sm-content sevago-data-content hrm-content';content.setAttribute('aria-label','Nội dung Nhân sự');const containers=new Map();
   for(const page of pages){const section=document.createElement('section');section.className='sevago-config-page hrm-page';section.dataset.hrmPage=page.id;section.hidden=true;content.append(section);containers.set(page.id,section);}
   host.append(nav.element,content);
   const ctx={nav,containers,controllers:new Map(),state,intent:null};
   // Cross-page navigation keeps the context: open a profile / contract or prefill a declaration.
   ctx.go=(page,intent)=>{ctx.intent={page,...intent};navigate(id,ROUTE[page]);};
   mounted.set(host,ctx);nav.restore();return host;
  },
  activate(host,{page}){const ctx=mounted.get(host);if(!ctx)return;if(!ctx.containers.has(page))page='hr-profiles';for(const [key,c] of ctx.containers)c.hidden=key!==page;
   for(const [key,ctl] of ctx.controllers)if(key!==page)ctl.deactivate();
   let ctl=ctx.controllers.get(page);if(!ctl){ctl=SEVAGO_HRM_PAGES[PAGE[page]](ctx.containers.get(page),{navigate:ctx.go});ctx.controllers.set(page,ctl);}ctl.activate();
   const intent=ctx.intent;ctx.intent=null;
   if(intent&&intent.page===PAGE[page]){
    if(intent.open)ctl.open(intent.open,'view');
    if(intent.create&&PAGE[page]==='offboarding')ctl.open(null,'create',intent.create);
    if(intent.create&&PAGE[page]==='profiles')ctl.open(null,'create',intent.create);
    if(intent.contract)ctl.openContract(intent.contract);}
   ctx.state.activePage=page;ctx.nav.setActive(page);ctx.nav.restore();}
 };
 const context=()=>{const host=document.querySelector('.hrm-workspace');return host?mounted.get(host):null;};
 window.SEVAGO_HRM_MODULE=Object.freeze({page:key=>context()?.controllers.get(ROUTE[key]||key)||null,snapshot:()=>{const c=context();return c?Object.fromEntries([...c.controllers].map(([k,v])=>[k,v.snapshot()])):null;}});
 window.SEVAGO_MODULE_DEFINITIONS=[...(window.SEVAGO_MODULE_DEFINITIONS||[]),definition];
})();
