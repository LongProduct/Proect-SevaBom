/* Hệ thống · Phân quyền — Tạo bộ quyền (PAGE_ONLY redesign, Draft / Pending Review); also Chi tiết / Chỉnh sửa (modes view / edit, MODULE_ONLY 2026-12-23).
   Master Record Create Layout (SEVAGO_RECORD): Back + title, 2 primary tabs, one sticky footer Hủy (Esc) / Lưu (F8).
   One draft for both tabs: general fields + hidden draft keys actions / scopes / users / titles that the slots
   change through the Record onChange, so dirty state, unload guard, validation and tab-on-error are the engine's.
   Permission Builder is a business control of this page (split layout); it uses Form Fields for search / switch /
   scope select and native checkboxes for the permission tree. Assignees use the Embedded Table (lean defaults)
   and the shared Common Selection Dialog (SEVAGO_SELECTION_DIALOG) as User / Job Title Picker.
   Nothing is granted before Lưu; the save goes to an in-session demo store (SEVAGO_PERMISSION_DATA). */
window.SEVAGO_PERMISSION_ROLE_CREATE=(()=>{
 'use strict';
 const D=()=>window.SEVAGO_PERMISSION_DATA,F=()=>window.SEVAGO_FORM_FIELDS,esc=v=>SEVAGO_RECORD.escape(v);
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const fmt=n=>Number(n).toLocaleString('en-US');
 // Business rule switch: group / resource checkboxes select every action below them (demo only, NEEDS BA CONFIRMATION).
 const CASCADE=true;

 /* Modes (2026-12-23 continuation): 'create' (unchanged) · 'view' = Chi tiết, Read-only Mode of the same 2 tabs ·
    'edit' = Chỉnh sửa, loads the selected role; Mã bộ quyền is read-only. Same schema, slots and draft model. */
 function create({section,onClose,mode:initialMode='create',recordId=null,onHistory,onDelete}){
  const data=D(),dialogs=SEVAGO_RECORD.dialogs();let record=null,summaryEl=null,disposed=false,mode=initialMode;const origin=initialMode;
  // UI state of the builder survives tab switches (the Record re-renders slots); it never holds permissions.
  const ui={app:data.apps[0].id,appQuery:'',query:'',selectedOnly:false,collapsed:new Set()};
  section.classList.add('prm-role-create');
  const viewActions=[{id:'history',label:'Lịch sử',icon:'clock',permission:'history',priority:20,run:d=>onHistory?.(d.id)},
   {id:'delete',label:'Xóa',icon:'trash',permission:'delete',priority:10,disabled:r=>Boolean(data.deleteBlock(r.id)),disabledReason:'Bộ quyền đang được gán cho người dùng / chức danh: gỡ gán trước khi xóa (rule Demo).',run:d=>onDelete?.(d.id)},
   {id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100}];
  const schema={id:'permission-role',recordType:'permission-role',label:'Bộ quyền',layout:'standard',title:(m,d)=>m==='create'?'Tạo bộ quyền':(m==='edit'?'Chỉnh sửa · ':'')+(d.code||'')+' · '+(d.name||''),labels:{create:'Lưu'},actions:viewActions,
   tabs:[{key:'general',label:'Thông tin chung'},{key:'permissions',label:'Thiết lập phân quyền'}],
   sections:[
    {id:'general',tab:'general',title:'Thông tin bộ quyền',columns:2,fields:[
     {key:'code',label:'Mã bộ quyền',type:'text',required:true,readOnly:(r,c)=>c.mode==='edit'},
     {key:'name',label:'Tên bộ quyền',type:'text',required:true},
     {key:'status',label:'Trạng thái',type:'select',required:true,options:data.STATUS,defaultValue:'ACTIVE'},
     {key:'description',label:'Mô tả',type:'textarea',span:2}]},
    {id:'permissions',tab:'permissions',title:'Quyền theo ứng dụng',slot:'builder',fields:[
     {key:'actions',label:'Action đã chọn',type:'multiselect',visible:false},
     {key:'scopes',label:'Phạm vi dữ liệu',type:'text',visible:false,defaultValue:{}}]},
    {id:'users',tab:'general',title:'Người dùng',slot:'users',fields:[{key:'users',label:'Người dùng',type:'multiselect',visible:false}]},
    {id:'titles',tab:'general',title:'Chức danh',slot:'titles',fields:[{key:'titles',label:'Chức danh',type:'multiselect',visible:false}]}],
   slots:{builder:builderSlot,users:o=>assigneeSlot(o,'users'),titles:o=>assigneeSlot(o,'titles')}};

  // Draft of an existing role: same keys as the create draft (general fields + actions / scopes / users / titles).
  const toDraft=r=>({id:r.id,code:r.code,name:r.name,status:r.status,description:r.description||'',actions:[...r.actions],scopes:{...r.scopes},users:[...r.users],titles:[...r.titles]});
  const demo=()=>data.demo,perms=()=>{const can=p=>demo()?.can?demo().can(p):true;
   return {read:can('view'),create:can('create'),update:can('edit'),delete:can('delete'),history:can('history'),duplicate:false,hidden:['duplicate',...['delete','history','update'].filter(p=>!can(p==='update'?'edit':p))]};};
  function open(next=mode){record?.destroy();record=null;summaryEl=null;mode=next;section.dataset.prmMode=mode;
   const existing=mode==='create'?null:data.role(recordId);
   if(mode!=='create'&&existing&&ui.app===data.apps[0].id&&!ui.query){const first=data.apps.find(a=>a.actions.some(id=>existing.actions.includes(id)));if(first)ui.app=first.id;}
   if(mode==='view')ui.selectedOnly=true;else if(mode==='edit')ui.selectedOnly=false;
   record=SEVAGO_RECORD.create({section,schema,record:existing?toDraft(existing):SEVAGO_RECORD.defaults(schema),mode:existing||mode==='create'?mode:'view',permissions:perms(),
    onBack:async({unsaved})=>{if(unsaved&&!await dialogs.ask({title:'Bỏ thay đổi chưa lưu?',message:mode==='create'?'Thông tin, quyền đã chọn và đối tượng áp dụng trong bản nháp sẽ bị hủy. Chưa có quyền nào được cấp.':'Các thay đổi chưa lưu của bộ quyền sẽ bị hủy. Dữ liệu đã lưu giữ nguyên.',confirmLabel:'Bỏ thay đổi',danger:true}))return;
     if(mode==='edit'&&origin==='view')open('view');else close();},
    onEdit:()=>open('edit'),
    onSave:async draft=>{if(mode==='create'){const saved=await data.saveRole(draft);SEVAGO_TOAST.success('Đã lưu bộ quyền '+saved.code+' (Demo, chưa cấp quyền thật).');queueMicrotask(close);return saved;}
     const saved=await data.updateRole(recordId,draft);mode='view';section.dataset.prmMode=mode;ui.selectedOnly=true;return toDraft(saved);}});
   if(mode!=='create'&&!existing){record.setState('not-found','Không tìm thấy bộ quyền');return;}
   summaryEl=el('div','prm-summary');summaryEl.dataset.prmSummary='';summaryEl.setAttribute('aria-live','polite');section.querySelector('.sr-sticky-footer')?.prepend(summaryEl);paintSummary();}
  function close(){if(disposed)return;record?.destroy();record=null;onClose?.();}
  const draft=()=>record?.getDraft()||{};
  function paintSummary(d=draft()){if(!summaryEl)return;const actions=d.actions||[],apps=new Set(actions.map(id=>data.appOf.get(id)).filter(Boolean));
   summaryEl.textContent=fmt(actions.length)+' action · '+fmt(apps.size)+' ứng dụng có quyền · '+fmt((d.users||[]).length)+' người dùng · '+fmt((d.titles||[]).length)+' chức danh';}

  /* ---------- Tab 2 · Permission Builder ---------- */
  function builderSlot({element,record:initial,onChange,mode:slotMode}){
   const ro=slotMode==='view';let d={actions:new Set(initial.actions||[]),scopes:{...(initial.scopes||{})}};const fields=[];let groupFields=[];
   const root=el('div','prm-builder');root.dataset.prmBuilder='';
   const side=el('div','prm-apps'),sideSearch=el('div','prm-apps-search'),list=el('div','prm-app-list');list.setAttribute('role','listbox');list.setAttribute('aria-label','Ứng dụng');side.append(sideSearch,list);
   const main=el('div','prm-main'),head=el('div','prm-main-head'),titleRow=el('div','prm-main-title'),h=el('h3'),count=el('span','prm-count'),tools=el('div','prm-tools'),groups=el('div','prm-groups');
   count.dataset.prmAppCount='';titleRow.append(h,count);head.append(titleRow,tools);main.append(head,groups);root.append(side,main);element.append(root);
   const searchHost=el('div','prm-search'),onlyHost=el('div','prm-only'),expand=SEVAGO_RECORD.button('Mở tất cả','',false),collapse=SEVAGO_RECORD.button('Thu gọn','',false);
   expand.dataset.prmExpand='';collapse.dataset.prmCollapse='';tools.append(searchHost,onlyHost,expand,collapse);
   fields.push(F().create({element:sideSearch,bare:true,field:{key:'prm-app-search',type:'search',ariaLabel:'Tìm ứng dụng',placeholder:'Tìm ứng dụng...'},value:ui.appQuery,onChange:v=>{ui.appQuery=v||'';paintApps();}}));
   fields.push(F().create({element:searchHost,bare:true,field:{key:'prm-search',type:'search',ariaLabel:'Tìm quyền',placeholder:'Tìm nhóm, chức năng, action...'},value:ui.query,onChange:v=>{ui.query=v||'';paintGroups();}}));
   fields.push(F().create({element:onlyHost,field:{key:'prm-only',label:'Chỉ quyền đã chọn',type:'switch',onLabel:'Chỉ quyền đã chọn'},bare:true,value:ui.selectedOnly,onChange:v=>{ui.selectedOnly=Boolean(v);paintGroups();}}));
   expand.onclick=()=>{ui.collapsed.clear();paintGroups();};collapse.onclick=()=>{app().groups.forEach(g=>ui.collapsed.add(g.id));paintGroups();};
   const app=()=>data.apps.find(a=>a.id===ui.app)||data.apps[0];
   const picked=ids=>ids.filter(id=>d.actions.has(id)).length;
   function commit(){const actions=[...d.actions],scopes={...d.scopes};onChange('actions',actions);onChange('scopes',scopes);paintApps();paintCounts();}
   function paintApps(){const q=data.fold(ui.appQuery);const items=data.apps.filter(a=>data.fold(a.name).includes(q));
    list.replaceChildren(...items.map(a=>{const n=picked(a.actions),b=el('button','prm-app');b.type='button';b.dataset.prmApp=a.id;b.setAttribute('role','option');b.setAttribute('aria-selected',String(a.id===ui.app));
     b.dataset.state=!a.catalog?'unknown':!n?'none':n===a.actions.length?'all':'partial';
     const icon=el('span','prm-app-icon');icon.innerHTML=SEVAGO_APPLICATION_ICONS.has?.(a.icon)?SEVAGO_APPLICATION_ICONS.markup(a.icon,24,{fit:'contain'}):SEVAGO_ICON.create({name:'grid',size:16}).outerHTML;
     const name=el('span','prm-app-name',a.name);name.title=a.name;const c=el('span','prm-app-count',a.catalog?fmt(n)+'/'+fmt(a.actions.length):'—');c.title=a.catalog?n+' / '+a.actions.length+' action đã chọn':'Chưa có catalog action';
     b.append(icon,name,c);b.onclick=()=>{if(ui.app===a.id)return;ui.app=a.id;ui.collapsed.clear();paintApps();paintGroups();groups.scrollTop=0;};return b;}));
    if(!items.length)list.append(el('p','prm-empty','Không tìm thấy ứng dụng.'));}
   function paintCounts(){const a=app();count.textContent=a.catalog?fmt(picked(a.actions))+' / '+fmt(a.actions.length)+' action đã chọn'+(ro?'':' · Bản nháp'):'Chưa có catalog action';
    for(const box of groups.querySelectorAll('input[data-prm-parent]')){const ids=idsOf(box.dataset.prmParent),n=picked(ids);box.checked=ids.length>0&&n===ids.length;box.indeterminate=n>0&&n<ids.length;}
    for(const box of groups.querySelectorAll('input[data-prm-action]'))box.checked=d.actions.has(box.dataset.prmAction);
    for(const c of groups.querySelectorAll('[data-prm-count]')){const ids=idsOf(c.dataset.prmCount);c.textContent=fmt(picked(ids))+'/'+fmt(ids.length);}}
   function idsOf(id){const a=app();const g=a.groups.find(x=>x.id===id);if(g)return g.actions;for(const x of a.groups){const r=x.resources.find(r=>r.id===id);if(r)return r.actions.map(y=>y.id);}return [];}
   function paintGroups(){groupFields.forEach(f=>f.destroy());groupFields=[];const a=app(),q=data.fold(ui.query);h.textContent=a.name;h.title=a.name;groups.replaceChildren();
    if(!a.catalog){const n=el('p','prm-notice','Danh mục action của ứng dụng này chưa có trong tài liệu nghiệp vụ; chưa thể cấu hình quyền. Không suy ra là ứng dụng không có quyền — cần catalog từ API.');n.dataset.prmNoCatalog='';groups.append(n);}
    let shown=0;
    for(const g of a.groups){const gMatch=!q||data.fold(g.name).includes(q);
     const res=g.resources.map(r=>{const rMatch=gMatch||data.fold(r.name).includes(q);return {r,acts:r.actions.filter(x=>(rMatch||data.fold(x.name).includes(q))&&(!ui.selectedOnly||d.actions.has(x.id)))};}).filter(x=>x.acts.length);
     if(g.catalog?!res.length:(!gMatch||ui.selectedOnly))continue;shown++;
     const open=!ui.collapsed.has(g.id)||Boolean(q),card=el('section','prm-group');card.dataset.prmGroup=g.id;
     const gh=el('div','prm-group-head'),toggle=el('button','prm-toggle');toggle.type='button';toggle.dataset.prmToggle=g.id;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',(open?'Thu gọn ':'Mở ')+g.name);toggle.append(SEVAGO_ICON.create({name:open?'down':'right',size:16}));
     toggle.onclick=()=>{ui.collapsed.has(g.id)?ui.collapsed.delete(g.id):ui.collapsed.add(g.id);paintGroups();};
     const name=el('strong','prm-group-name',g.name);name.title=g.name;gh.append(toggle);
     if(g.catalog){gh.append(parentBox(g.id,'nhóm '+g.name),name,countEl(g.id));}else gh.append(name,el('span','prm-muted','Chưa có catalog action'));
     const scopeHost=el('div','prm-scope');scopeHost.dataset.prmScope=g.id;gh.append(scopeHost);
     groupFields.push(F().create({element:scopeHost,bare:true,field:{key:'scope-'+g.id,type:'select',ariaLabel:'Phạm vi dữ liệu · '+g.name,options:data.SCOPES,required:true,clearable:false,disabled:ro||!g.catalog},value:d.scopes[g.id]||data.DEFAULT_SCOPE,onChange:v=>{d.scopes[g.id]=v||data.DEFAULT_SCOPE;commit();}}));
     card.append(gh);
     if(open&&g.catalog){const body=el('div','prm-group-body');
      for(const {r,acts} of res){const row=el('div','prm-resource');row.dataset.prmResource=r.id;const rh=el('div','prm-resource-head'),rn=el('span','prm-resource-name',r.name);rn.title=r.name;rh.append(parentBox(r.id,r.name),rn,countEl(r.id));
       const grid=el('div','prm-actions');for(const x of acts){const l=el('label','prm-action'),box=el('input');box.type='checkbox';box.dataset.prmAction=x.id;box.checked=d.actions.has(x.id);box.disabled=ro;box.onchange=()=>{box.checked?d.actions.add(x.id):d.actions.delete(x.id);commit();};l.append(box,el('span','',x.name));grid.append(l);}
       row.append(rh,grid);body.append(row);}
      card.append(body);}
     groups.append(card);}
    if(!shown&&a.catalog){const p=el('p','prm-empty',ui.selectedOnly&&!q?'Chưa chọn quyền nào trong ứng dụng này.':'Không có quyền phù hợp.');p.dataset.prmEmpty='';groups.append(p);}
    paintCounts();}
   function parentBox(id,label){const box=el('input');box.type='checkbox';box.dataset.prmParent=id;box.disabled=!CASCADE||ro;
    box.setAttribute('aria-label','Chọn toàn bộ '+label+(ui.query?' (gồm cả action đang ẩn bởi tìm kiếm)':''));box.title=ui.query?'Áp dụng cho toàn bộ action của '+label+', kể cả action đang ẩn bởi tìm kiếm.':'Chọn / bỏ chọn toàn bộ '+label;
    box.onchange=()=>{const ids=idsOf(id),all=ids.every(x=>d.actions.has(x));ids.forEach(x=>all?d.actions.delete(x):d.actions.add(x));commit();if(ui.selectedOnly)paintGroups();};return box;}
   function countEl(id){const c=el('span','prm-count-chip');c.dataset.prmCount=id;return c;}
   paintApps();paintGroups();
   return {update(rec){d={actions:new Set(rec.actions||[]),scopes:{...(rec.scopes||{})}};paintApps();paintCounts();paintSummary(rec);},destroy(){fields.forEach(f=>f.destroy());groupFields.forEach(f=>f.destroy());root.remove();}};
  }

  /* ---------- Tab 1 · Người dùng / Chức danh (assignees, draft only) ---------- */
  const KIND={
   users:{label:'người dùng',add:'Thêm người dùng',source:()=>data.USERS,
    columns:[{key:'id',label:'MSNV',type:'text',width:120},{key:'name',label:'Họ và tên',type:'text',width:220},{key:'dept',label:'Phòng ban',type:'text',width:160},{key:'title',label:'Chức danh',type:'text',width:200}]},
   titles:{label:'chức danh',add:'Thêm chức danh',source:()=>data.TITLES,
    columns:[{key:'id',label:'Mã chức danh',type:'text',width:130},{key:'name',label:'Tên chức danh',type:'text',width:220},{key:'dept',label:'Phòng ban',type:'text',width:160},{key:'job',label:'Chức vụ',type:'text',width:140}]}};
  function assigneeSlot({element,record:initial,onChange,mode:slotMode},kind){
   const ro=slotMode==='view';
   const K=KIND[kind],host=el('div','prm-assign');host.dataset.prmAssign=kind;element.append(host);let ids=[...(initial[kind]||[])],ctl=null,gone=false;
   const rows=()=>ids.map(id=>K.source().find(x=>x.id===id)).filter(Boolean).map(x=>({...x}));
   const heading=element.closest('[data-record-section]')?.querySelector('.sr-section-heading');
   SEVAGO_EMBEDDED_TABLE.create(host,{id:'prm-role-'+(slotMode==='create'||!slotMode?'':slotMode+'-')+kind,storageKey:'sevago-permission-role-create-'+kind+'-v1',schema:K.columns,primaryKey:'id',data:rows(),
    rowActions:ro?undefined:[{id:'remove',label:'Xóa khỏi danh sách',icon:'delete',destructive:true,run:r=>{ids=ids.filter(x=>x!==r.id);onChange(kind,[...ids]);}}],
    embedded:{context:ro?'readonly':slotMode==='edit'?'edit':'create',headingTarget:heading,maxHeight:360,emptyText:'Chưa có '+K.label+' nào được '+(ro?'gán':'thêm'),actions:ro?[]:[pick(kind,()=>ids,next=>{ids=next;onChange(kind,[...ids]);})]}})
    .then(c=>{if(gone){c?.destroy();return;}ctl=c;});
   return {update(rec){ids=[...(rec[kind]||[])];ctl?.setRows(rows());paintSummary(rec);},destroy(){gone=true;ctl?.destroy();host.remove();}};
  }
  /* Embedded Table Trigger of the shared Common Selection Dialog (SEVAGO_SELECTION_DIALOG, Draft): People Picker
     (user) / Entity Picker (jobTitle) presets, list variant, multiple mode, Phòng ban filter, explicit select-all scope and a review
     line before confirming (bulk permission assignment). Confirm only replaces the form draft list (no duplicates,
     stable IDs); nothing is granted before Lưu. Inactive items stay selectable (NEEDS BA CONFIRMATION). */
  function pick(kind,getIds,apply){const K=KIND[kind],status=x=>x.status==='ACTIVE'?{label:'Hoạt động',tone:'green'}:{label:'Không hoạt động',tone:'neutral'};
   return SEVAGO_SELECTION_DIALOG.embeddedAction({id:'add-'+kind,label:K.add,getIds,entityType:kind==='users'?'user':'jobTitle',title:kind==='users'?'Chọn người dùng':'Chọn chức danh',selectionMode:'multiple',presentationVariant:'list',
    dataSource:K.source(),getCode:x=>x.id,searchFields:kind==='users'?['id','name','dept','title']:['id','name','dept','job'],
    filters:[{key:'dept',label:'Phòng ban',options:'auto'}],getStatus:status,allowSelectAll:true,selectAllScope:'results',
    review:({count,added,removed,noun})=>`Bộ quyền sẽ áp dụng cho ${fmt(count)} ${noun} (thêm ${fmt(added)} · bỏ ${fmt(removed)}). Chỉ cập nhật bản nháp, quyền được cấp khi bấm Lưu.`,
    onConfirm:ids=>apply(ids)});}

  open();
  return {
   get record(){return record;},
   isDirty:()=>Boolean(record?.isDirty()),
   reopen(){if(!record)open();else record.resume?.();},
   suspend(){record?.close?.();},
   get mode(){return mode;},recordId,
   snapshot:()=>record?{mode,recordId,dirty:record.isDirty(),draft:record.getDraft(),ui:{app:ui.app,query:ui.query,selectedOnly:ui.selectedOnly,collapsed:[...ui.collapsed]},summary:summaryEl?.textContent||''}:null,
   destroy(){disposed=true;record?.destroy();record=null;}};
 }
 return Object.freeze({create});
})();
