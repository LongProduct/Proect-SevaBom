/* Hệ thống (module key system) · Phân quyền — MODULE_ONLY continuation (Draft / Pending Review, 2026-12-23).
   Replaces the launcher placeholder with the same name, description, group, icon and color. Routes observed on
   staging map to #/apps/system/users | titles | roles (+ hidden role-create); no route is added.
   - Quản lý bộ quyền: Shared Data Page + Shared Advanced Data Table; Chi tiết / Chỉnh sửa reuse the 2-tab Tạo bộ quyền
     page (SEVAGO_PERMISSION_ROLE_CREATE, modes view / edit) inside the list page; Lịch sử in a shared record dialog.
   - Người dùng / Chức danh: the same list composition; "Thiết lập bộ quyền" is a Master Record (view / edit) with an
     Embedded Table and the shared Common Selection Dialog (bulk assignment, nothing granted for real).
   - One Shared Mock Data Store (SEVAGO_PERMISSION_DATA) for every page; pages reload on 'sevago:permission-data'.
   - Demo Controls (session only): demo role, test states, stress data. Business rules not confirmed by BA are
     labelled "rule Demo" and listed in docs/modules/system/README.md. */
(()=>{
 const id='system';
 const sidebar=[
  {id:'users',label:'Người dùng'},
  {id:'titles',label:'Chức danh'},
  {id:'permission',label:'Phân quyền',children:[{id:'roles',label:'Quản lý bộ quyền'}]}];
 const hidden=[{id:'role-create',label:'Tạo bộ quyền',parent:'roles'}];
 const pages=[...sidebar.flatMap(i=>i.children||[i]),...hidden].map(p=>({id:p.id,name:p.label}));
 const PARENT=Object.fromEntries(hidden.map(h=>[h.id,h.parent]));
 const D=()=>window.SEVAGO_PERMISSION_DATA;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const fmt=n=>Number(n||0).toLocaleString('vi-VN');
 const mounted=new WeakMap();
 document.addEventListener('sevago:module-change',e=>{if(e.detail.id===id)return;for(const host of document.querySelectorAll('.prm-workspace')){const ctx=mounted.get(host);ctx?.create?.suspend();for(const c of ctx?.controllers.values()||[])c.deactivate();}});

 /* ---------- Shared cell vocabularies ---------- */
 const STATUS_TAGS={'Hoạt động':'green','Không hoạt động':'neutral'},HR_TAGS={'Đang làm việc':'green','Thử việc':'blue','Đã nghỉ việc':'neutral'};
 const T=(key,label,width=160,extra)=>({key,label,type:'text',width,...extra});
 const N=(key,label,width=120)=>({key,label,type:'number',width});
 const S=(key,label,colors,width=150)=>({key,label,type:'select',width,options:Object.keys(colors),tag:{colorMap:colors}});
 const M=(key,label,width=240)=>({key,label,type:'multiselect',width});
 const statusOf=x=>x.status==='ACTIVE'||x.status==='Hoạt động'?{label:'Hoạt động',tone:'green'}:{label:'Không hoạt động',tone:'neutral'};

 /* ---------- Demo Controls (one dialog for the module, session only) ---------- */
 async function demoControls(dialogs){const P=D(),c=[],s=P.demo.stress,next={role:P.demo.role,scenario:P.demo.scenario,fail:P.demo.failNext,...s,reset:false},n=P.demo.counts();
  const ok=await dialogs.ask({title:'Demo Controls',confirmLabel:'Áp dụng',
   message:'Dữ liệu Mock trong phiên làm việc, không kết nối API và không cấp quyền thật. Hiện có '+fmt(n.roles)+' bộ quyền · '+fmt(n.users)+' người dùng · '+fmt(n.titles)+' chức danh · '+fmt(n.apps)+' ứng dụng · '+fmt(n.actions)+' action'+(n.actions>n.documentedActions?' ('+fmt(n.documentedActions)+' action có trong tài liệu, phần còn lại là Synthetic Mock)':'')+'.',
   content:'<div class="prm-dialog-fields" data-prm-demo></div>',init:d=>{const host=d.querySelector('[data-prm-demo]');const put=(field,value,set)=>{const box=el('div');host.append(box);c.push(SEVAGO_FORM_FIELDS.create({element:box,field,value,onChange:set}));};
    put({key:'role',label:'Vai trò (giả lập)',type:'select',required:true,clearable:false,options:Object.entries(P.demo.ROLES).map(([value,r])=>({value,label:r.label}))},next.role,v=>next.role=v||'admin');
    put({key:'scenario',label:'Trạng thái kiểm thử',type:'select',required:true,clearable:false,options:[{value:'default',label:'Có dữ liệu'},{value:'empty',label:'Empty'},{value:'loading',label:'Loading'},{value:'error',label:'API Error'},{value:'denied',label:'No Permission'}]},next.scenario,v=>next.scenario=v||'default');
    put({key:'fail',label:'Lần lưu tiếp theo',type:'select',clearable:false,options:[{value:'',label:'Lưu thành công'},{value:'validation',label:'Validation Error (máy chủ từ chối dữ liệu)'},{value:'save',label:'Save Error (lỗi máy chủ)'}]},next.fail,v=>next.fail=v||'');
    put({key:'users2000',label:'Stress test',type:'checkbox',onLabel:'2.000 người dùng (thêm 1.800 Synthetic Mock)'},next.users2000,v=>next.users2000=Boolean(v));
    put({key:'bigCatalog',label:'',type:'checkbox',onLabel:'Catalog lớn > 1.000 action (Synthetic Mock, tách riêng)'},next.bigCatalog,v=>next.bigCatalog=Boolean(v));
    put({key:'dupNames',label:'',type:'checkbox',onLabel:'Bộ quyền trùng tên, khác mã (Synthetic Mock)'},next.dupNames,v=>next.dupNames=Boolean(v));
    put({key:'reset',label:'Dữ liệu',type:'checkbox',onLabel:'Khôi phục dữ liệu Demo ban đầu'},false,v=>next.reset=Boolean(v));}});
  c.forEach(x=>x.destroy?.());if(!ok)return false;
  if(next.reset)P.demo.reset();P.demo.setStress({users2000:next.users2000,bigCatalog:next.bigCatalog,dupNames:next.dupNames});P.demo.setFailNext(next.fail);P.demo.setScenario(next.scenario);P.demo.setRole(next.role);
  SEVAGO_TOAST.show('Demo Controls: '+P.demo.ROLES[next.role].label+'.',{type:'info'});return true;}

 /* ---------- List page: Shared Data Page + Shared Advanced Data Table + in-page record ---------- */
 function listPage(section,spec){
  const P=D(),dialogs=SEVAGO_RECORD.dialogs(),toast=(text,type='success')=>SEVAGO_TOAST.show(text,{type,owner:section});
  section.classList.add('prm-page-host');const list=el('section','prm-list'),detail=el('section','prm-detail');detail.hidden=true;section.append(list,detail);
  const layout=SEVAGO_UI.createDataPage({section:list,title:spec.title});
  const tableHost=el('div','prm-table'),notice=el('div','prm-state');notice.hidden=true;layout.slot.append(tableHost,notice);
  let tablePromise=null,table=null,editor=null,active=false,disposed=false,rows=[];
  const controls=SEVAGO_RECORD.button('Demo Controls','settings');controls.dataset.prmControls='';controls.onclick=()=>demoControls(dialogs).catch(e=>toast(String(e.message||e),'error'));
  const primary=spec.primary?SEVAGO_RECORD.button(spec.primary.label,'plus',true,{shortcut:'F2',scope:'page'}):null;
  if(primary){Object.assign(primary.dataset,spec.primary.data||{});primary.onclick=()=>spec.primary.run();}
  const state=()=>!P.demo.can('view')||P.demo.scenario==='denied'?'denied':P.demo.scenario==='error'?'error':P.demo.scenario==='loading'?'loading':P.demo.scenario==='empty'?'empty':'ok';
  function header(){const out=[];if(primary&&['ok','empty'].includes(state())&&P.demo.can(spec.primary.perm))out.push({element:primary,primary:true,priority:100});out.push({element:controls,priority:10});layout.header.setActions(out);}
  function showState(kind,text,retry){notice.hidden=!kind;tableHost.hidden=Boolean(kind);notice.replaceChildren();notice.dataset.state=kind||'';if(!kind)return;
   if(kind==='loading'){notice.append(SEVAGO_LOADING.create());return;}
   const box=el('div','sr-empty-record');box.append(SEVAGO_ICON.create({name:kind==='denied'?'lock':'error',size:28}),el('h2','',text),el('p','',kind==='denied'?'Vai trò hiện tại không có quyền truy cập chức năng này (403). Liên hệ quản trị để được cấp quyền.':'Dữ liệu chưa tải được (lỗi API giả lập). Thử lại hoặc liên hệ quản trị.'));
   if(retry){const b=SEVAGO_RECORD.button('Thử lại','refresh');b.dataset.prmRetry='';b.onclick=retry;box.append(b);}notice.append(box);}
  const source=()=>state()==='empty'?[]:spec.rows();
  function mount(){return tablePromise??=SEVAGO_UI.createTable(tableHost,{id:'system-'+spec.pageId,moduleId:'system',pageId:spec.pageId,userId:'permission-demo-user',schemaVersion:'1',storageKey:'sevago-system-'+spec.pageId+'-v1',title:spec.title,
    schema:spec.columns,primaryKey:'id',data:rows,totalCount:()=>rows.length,searchPlaceholder:spec.search,columnGroups:false,actions:{selection:false},toolIds:['refresh','export'],
    toolbar:{label:'Công cụ bảng '+spec.title,features:{date:false},quickFilters:[{key:'status',field:spec.statusField||'status',options:spec.statusOptions,allLabel:spec.statusAll||'Tất cả trạng thái',title:spec.statusTitle||'Trạng thái',
     getValue:api=>api.snapshot().config.filters.find(f=>f.field===(spec.statusField||'status')&&f.op==='eq')?.value||'',
     onChange(value,api){const field=spec.statusField||'status',filters=api.snapshot().config.filters.filter(f=>!(f.field===field&&f.op==='eq'));if(value)filters.push({field,op:'eq',value});api.configure({filters});}}]},
    defaultPinnedColumns:spec.pinned,defaultHiddenColumns:spec.hidden||[],reloadData:async()=>{rows=source();return rows;},export:{filename:'SEVAGO_PhanQuyen_'+spec.pageId,sheetName:spec.title.slice(0,31)},
    rowActions:spec.rowActions(api),selection:{copyLabel:'Sao chép mã'},onOpenRecord:r=>r&&spec.open(r.id,'view')})
   .then(t=>{if(disposed){t.destroy();return null;}table=t;if(!active||editor)t.api.suspend();return t;});}
  async function reload(){if(disposed)return;header();const s=state();
   if(s==='denied'){showState('denied','Bạn không có quyền truy cập '+spec.title.toLowerCase());return;}
   if(s==='error'){showState('error','Không thể tải dữ liệu',()=>P.demo.setScenario('default'));return;}
   if(s==='loading'){showState('loading');return;}
   showState(null);rows=source();try{const t=await mount();if(!t)return;t.api.setData(rows);t.api.setRowActions(spec.rowActions(api));if(active&&!editor)t.api.resume();}catch(e){tablePromise=null;showState('error','Không thể tải dữ liệu',()=>reload());}}
  async function openDetail(make){if(editor?.isDirty?.()&&!await dialogs.ask({title:'Bỏ thay đổi chưa lưu?',message:'Bản ghi đang mở có thay đổi chưa lưu.',confirmLabel:'Bỏ thay đổi',danger:true}))return;
   editor?.destroy();editor=null;list.hidden=true;detail.hidden=false;table?.api.suspend();section.dataset.recordOpen='true';editor=make(detail);}
  function closeDetail(){editor?.destroy();editor=null;detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';delete section.dataset.recordId;reload();}
  // No Permission / API Error replace an open record: the record is not shown without access.
  function guard(){if(editor&&['denied','error','loading'].includes(state())){editor.destroy();editor=null;detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';}}
  const onData=()=>{guard();if(!editor)reload();else header();};document.addEventListener('sevago:permission-data',onData);
  const api={P,dialogs,toast,openDetail,closeDetail,reload,section,get editor(){return editor;}};
  return Object.assign(api,{
   activate(){active=true;guard();if(editor){editor.reopen?.();header();return;}reload();},
   deactivate(){active=false;dialogs.close?.();table?.api.suspend();editor?.suspend?.();},
   table:()=>tablePromise,
   snapshot:()=>({page:spec.pageId,state:state(),rows:rows.length,recordOpen:Boolean(editor),record:editor?.snapshot?.()||null,notice:notice.hidden?null:notice.dataset.state}),
   destroy(){disposed=true;document.removeEventListener('sevago:permission-data',onData);editor?.destroy();tablePromise?.then(t=>t?.destroy());layout.destroy();section.replaceChildren();}});
 }

 /* ---------- Quản lý bộ quyền ---------- */
 const ROLE_COLUMNS=[T('code','Mã bộ quyền',140,{link:'record'}),T('name','Tên bộ quyền',240),T('description','Mô tả',280),M('apps','Ứng dụng',220),N('actionCount','Số Action',110),S('status','Trạng thái',STATUS_TAGS,150),
  {key:'createdAt',label:'Ngày tạo',type:'datetime',width:160},{key:'createdBy',label:'Người tạo',type:'createdby',width:240},N('userCount','Số người dùng',130),N('titleCount','Số chức danh',130),{key:'updatedAt',label:'Cập nhật lần cuối',type:'datetime',width:170}];
 function rolesPage(section,{navigate}){let page=null;
  page=listPage(section,{pageId:'roles',title:'Quản lý bộ quyền',columns:ROLE_COLUMNS,pinned:['code'],hidden:['userCount','titleCount','updatedAt'],search:'Tìm mã hoặc tên bộ quyền...',
   statusOptions:['Hoạt động','Không hoạt động'],rows:()=>D().roleRows(),
   primary:{label:'Tạo bộ quyền',perm:'create',data:{prmCreate:''},run:()=>navigate(id,'role-create')},
   open:(rid,mode)=>openRole(rid,mode),
   rowActions:()=>{const can=p=>D().demo.can(p);return {maxPrimary:1,items:[{id:'open',label:'Xem chi tiết',icon:'eye'},
    {id:'edit',label:'Chỉnh sửa / thiết lập',icon:'edit',visible:()=>can('edit'),run:r=>openRole(r.id,'edit')},
    {id:'history',label:'Lịch sử',icon:'clock',visible:()=>can('history'),run:r=>showHistory(r.id)},
    {id:'delete',label:'Xóa',icon:'trash',destructive:true,visible:()=>can('delete'),disabled:r=>D().deleteBlock(r.id)||false,run:r=>removeRole(r.id)}]};}});
  function openRole(rid,mode){section.dataset.recordId=rid;return page.openDetail(host=>SEVAGO_PERMISSION_ROLE_CREATE.create({section:host,mode,recordId:rid,onClose:()=>page.closeDetail(),onHistory:showHistory,onDelete:x=>removeRole(x,true)}));}
  async function showHistory(rid){const P=D(),r=P.role(rid);if(!r)return page.toast('Bộ quyền không còn tồn tại.','error');let t=null;
   const rows=P.history(rid).map((h,i)=>({id:String(i+1),...h}));
   await page.dialogs.ask({title:'Lịch sử · '+r.code,message:r.name+' · '+fmt(rows.length)+' thao tác (dữ liệu Mock, mới nhất trước).',confirmLabel:'Đóng',content:'<div class="prm-history" data-prm-history></div>',
    init:d=>{t=SEVAGO_EMBEDDED_TABLE.create(d.querySelector('[data-prm-history]'),{id:'system-role-history-'+crypto.randomUUID(),moduleId:'system',pageId:'roles',userId:'permission-demo-user',storageKey:'sevago-system-role-history-v1',title:'Lịch sử bộ quyền',
     schema:[{key:'at',label:'Thời gian',type:'datetime',width:160},{key:'by',label:'Người thực hiện',type:'person',width:240},T('action','Thao tác',180),T('detail','Chi tiết',360)],primaryKey:'id',data:rows,toolIds:['export'],
     embedded:{context:'readonly',title:'Lịch sử bộ quyền',maxHeight:420,emptyText:'Chưa có thao tác',toolbar:{features:{search:false,filter:false,sort:false,group:false,columns:false,refresh:false,more:false,export:true}}},export:{filename:'SEVAGO_PhanQuyen_LichSu_'+r.code,sheetName:'Lịch sử'}});}});
   (await t)?.destroy();}
  async function removeRole(rid,fromDetail){const P=D(),r=P.role(rid);if(!r)return;const block=P.deleteBlock(rid);
   if(block){await page.dialogs.ask({title:'Không thể xóa '+r.code,message:block,confirmLabel:'Đã hiểu'});return;}
   if(!await page.dialogs.ask({title:'Xóa bộ quyền '+r.code+'?',message:'Bộ quyền “'+r.name+'” sẽ bị xóa khỏi dữ liệu Demo (không có người dùng / chức danh nào đang được gán). Không thể hoàn tác.',confirmLabel:'Xóa',danger:true}))return;
   try{await P.deleteRole(rid);page.toast('Đã xóa bộ quyền '+r.code+' (Demo).');if(fromDetail)page.closeDetail();}catch(e){page.toast(String(e.message||e),'error');}}
  return Object.assign(page,{openRole,showHistory,removeRole});}

 /* ---------- Người dùng / Chức danh: list + Thiết lập bộ quyền ---------- */
 const ROLE_PICK_COLUMNS=[T('code','Mã bộ quyền',140),T('name','Tên bộ quyền',240),M('apps','Ứng dụng',200),N('actionCount','Số Action',110),S('status','Trạng thái',STATUS_TAGS,140)];
 function assignRecord(section,{kind,targetId,mode:initialMode,onClose}){
  const P=D(),dialogs=SEVAGO_RECORD.dialogs(),isTitle=kind==='title',origin=initialMode;let rec=null,mode=initialMode;
  const noun=isTitle?'chức danh':'người dùng',ro=(key,label)=>({key,label,type:'readonly'});
  const roleRows=ids=>{const map=new Map(P.roleRows().map(r=>[r.id,r]));return ids.map(x=>map.get(x)).filter(Boolean);};
  function embedded(element,{key,columns,rows,readonly,empty,actions,rowActions}){const host=el('div','prm-assign');host.dataset.prmAssign=key;element.append(host);let ctl=null,gone=false;
   const heading=element.closest('[data-record-section]')?.querySelector('.sr-section-heading');
   SEVAGO_EMBEDDED_TABLE.create(host,{id:'prm-'+kind+'-'+key,storageKey:'sevago-permission-'+kind+'-'+key+'-v1',schema:columns,primaryKey:'id',data:rows(),rowActions,
    embedded:{context:readonly?'readonly':'edit',headingTarget:heading,maxHeight:360,emptyText:empty,actions:actions||[]}}).then(c=>{if(gone){c?.destroy();return;}ctl=c;});
   return {set:()=>ctl?.setRows(rows()),destroy(){gone=true;ctl?.destroy();host.remove();}};}
  function rolesSlot({element,record:initial,onChange,mode:m}){let ids=[...(initial.roles||[])];const view=m==='view';
   const t=embedded(element,{key:'roles',columns:ROLE_PICK_COLUMNS,rows:()=>roleRows(ids),readonly:view,empty:view?'Chưa được giao bộ quyền nào':'Chưa có bộ quyền nào được thêm',
    rowActions:view?undefined:[{id:'remove',label:'Bỏ bộ quyền',icon:'delete',destructive:true,run:r=>{ids=ids.filter(x=>x!==r.id);onChange('roles',[...ids]);}}],
    actions:view?[]:[SEVAGO_SELECTION_DIALOG.embeddedAction({id:'add-roles',label:'Thêm bộ quyền',getIds:()=>ids,entityType:'entity',title:'Chọn bộ quyền',selectionMode:'multiple',presentationVariant:'list',
     dataSource:P.roleRows(),getCode:x=>x.code,getName:x=>x.name,getMeta:x=>[x.apps.join(', ')||'Chưa có ứng dụng có quyền',fmt(x.actionCount)+' action'],searchFields:['code','name','description'],
     filters:[{key:'status',label:'Trạng thái',options:'auto'}],getStatus:statusOf,allowSelectAll:true,selectAllScope:'results',
     review:({count,added,removed})=>`${isTitle?'Chức danh':'Người dùng'} sẽ được giao ${fmt(count)} bộ quyền (thêm ${fmt(added)} · bỏ ${fmt(removed)}). Chỉ cập nhật bản nháp, áp dụng khi bấm Lưu.`,
     onConfirm:next=>{ids=[...next];onChange('roles',[...ids]);}})]});
   return {update(r){ids=[...(r.roles||[])];t.set();},destroy:()=>t.destroy()};}
  function membersSlot({element}){const t=embedded(element,{key:'members',readonly:true,empty:'Chưa có người dùng thuộc chức danh này',rows:()=>P.usersOfTitle(targetId),
   columns:[T('code','MSNV',110),T('name','Họ và tên',220),T('dept','Phòng ban',200),S('hrStatus','Tình trạng nhân sự',HR_TAGS,160),S('status','Trạng thái tài khoản',STATUS_TAGS,170)]});return {destroy:()=>t.destroy()};}
  function viaSlot({element,record}){const t=embedded(element,{key:'via-title',readonly:true,empty:'Chức danh chưa được giao bộ quyền nào',rows:()=>record.titleId?P.rolesOfTitle(record.titleId):[],columns:ROLE_PICK_COLUMNS});return {destroy:()=>t.destroy()};}
  const info=isTitle?[ro('code','Mã chức danh'),ro('name','Tên chức danh'),ro('dept','Phòng ban'),ro('division','Khối'),ro('job','Chức vụ'),ro('statusLabel','Trạng thái')]
   :[ro('code','MSNV'),ro('name','Họ và tên'),ro('dept','Phòng ban'),ro('division','Khối'),ro('title','Chức danh'),ro('hrStatus','Tình trạng nhân sự'),ro('statusLabel','Trạng thái tài khoản')];
  const schema={id:'permission-'+kind+'-roles',recordType:'permission-'+kind,label:isTitle?'Chức danh':'Người dùng',layout:'standard',title:(m,d)=>(m==='edit'?'Thiết lập bộ quyền · ':'')+(d.code||'')+' · '+(d.name||''),
   actions:[{id:'edit',label:'Thiết lập bộ quyền',icon:'manage_accounts',permission:'update',primary:true,priority:100}],
   sections:[{id:'info',title:isTitle?'Thông tin chức danh':'Thông tin người dùng',columns:3,fields:info},
    {id:'roles',title:isTitle?'Bộ quyền được giao':'Bộ quyền gán trực tiếp',slot:'roles',fields:[{key:'roles',label:'Bộ quyền',type:'multiselect',visible:false}]},
    isTitle?{id:'members',title:'Người dùng thuộc chức danh',slot:'members'}:{id:'via',title:'Bộ quyền của chức danh (tham khảo, không tính quyền hiệu lực)',slot:'via'}],
   slots:{roles:rolesSlot,members:membersSlot,via:viaSlot}};
  const load=()=>{const x=isTitle?P.title(targetId):P.user(targetId);if(!x)return null;const roles=(isTitle?P.rolesOfTitle(targetId):P.rolesOfUser(targetId)).map(r=>r.id);return {...x,code:x.id,statusLabel:P.statusLabel(x.status),roles};};
  function open(next){rec?.destroy();mode=next;section.dataset.prmMode=mode;const value=load(),can=p=>P.demo.can(p);
   rec=SEVAGO_RECORD.create({section,schema,record:value||{},mode:value?mode:'view',permissions:{read:can('view'),create:false,update:can('assign'),delete:false,duplicate:false,hidden:['duplicate','delete',...(can('assign')?[]:['update'])]},
    onBack:async({unsaved})=>{if(unsaved&&!await dialogs.ask({title:'Bỏ thay đổi chưa lưu?',message:'Danh sách bộ quyền của '+noun+' sẽ giữ nguyên như trước khi thiết lập.',confirmLabel:'Bỏ thay đổi',danger:true}))return;if(mode==='edit'&&origin==='view')open('view');else onClose();},
    onEdit:()=>open('edit'),
    onSave:async draft=>{await P.assignRoles(kind,targetId,draft.roles||[]);mode='view';section.dataset.prmMode=mode;return load();}});
   if(!value)rec.setState('not-found','Không tìm thấy '+noun);}
  open(initialMode);
  return {isDirty:()=>Boolean(rec?.isDirty()),reopen(){rec?.resume?.();},suspend(){rec?.close?.();dialogs.close?.();},snapshot:()=>rec?{kind,targetId,mode,dirty:rec.isDirty(),draft:rec.getDraft()}:null,destroy(){rec?.destroy();rec=null;}};
 }
 function usersPage(section){let page=null;const open=(uid,mode)=>{section.dataset.recordId=uid;return page.openDetail(host=>assignRecord(host,{kind:'user',targetId:uid,mode,onClose:()=>page.closeDetail()}));};
  page=listPage(section,{pageId:'users',title:'Người dùng',search:'Tìm MSNV, họ tên, phòng ban...',pinned:['code'],hidden:['division','titleRoleCount'],statusField:'status',statusOptions:['Hoạt động','Không hoạt động'],statusAll:'Tất cả trạng thái tài khoản',statusTitle:'Trạng thái tài khoản',
   columns:[T('code','MSNV',110,{link:'record'}),T('name','Họ và tên',220),T('dept','Phòng ban',220),T('division','Khối',160),T('title','Chức danh',220),S('hrStatus','Tình trạng nhân sự',HR_TAGS,160),S('status','Trạng thái tài khoản',STATUS_TAGS,170),M('roles','Bộ quyền được gán',260),N('roleCount','Số bộ quyền',120),N('titleRoleCount','Bộ quyền theo chức danh',190)],
   rows:()=>D().userRows(),open,
   rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem chi tiết',icon:'eye'},{id:'assign',label:'Thiết lập bộ quyền',icon:'manage_accounts',visible:()=>D().demo.can('assign'),run:r=>open(r.id,'edit')}]})});
  return Object.assign(page,{open});}
 function titlesPage(section){let page=null;const open=(tid,mode)=>{section.dataset.recordId=tid;return page.openDetail(host=>assignRecord(host,{kind:'title',targetId:tid,mode,onClose:()=>page.closeDetail()}));};
  page=listPage(section,{pageId:'titles',title:'Chức danh',search:'Tìm mã hoặc tên chức danh...',pinned:['code'],hidden:['division','roles'],statusOptions:['Hoạt động','Không hoạt động'],
   columns:[T('code','Mã chức danh',130,{link:'record'}),T('name','Tên chức danh',240),T('dept','Phòng ban',220),T('division','Khối',160),T('job','Chức vụ',150),S('status','Trạng thái',STATUS_TAGS,150),N('roleCount','Số bộ quyền được giao',180),N('userCount','Số người dùng',130),M('roles','Bộ quyền được giao',260)],
   rows:()=>D().titleRows(),open,
   rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem chi tiết',icon:'eye'},{id:'assign',label:'Thiết lập quyền',icon:'manage_accounts',visible:()=>D().demo.can('assign'),run:r=>open(r.id,'edit')}]})});
  return Object.assign(page,{open});}
 const FACTORY={roles:rolesPage,users:usersPage,titles:titlesPage};

 const definition={id,name:'Hệ thống',description:'Cài đặt hệ thống',group:'Data Layer & System',color:'#2970ff',icon:SHELL_ASSETS['d8cdc'],implemented:true,defaultPage:'roles',launcherPage:'roles',route:`#/apps/${id}/roles`,sidebar,pages,
  mount({state,navigate}){
   const host=document.createElement('section');host.className='sevago-module-host prm-workspace';host.dataset.moduleId=id;host.setAttribute('aria-label','Hệ thống · Phân quyền');
   state.navigation??={active:'roles',expanded:{permission:true},collapsed:false};
   const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:id,label:'Điều hướng Hệ thống',items:sidebar,state:state.navigation,onNavigate:page=>navigate(id,page)});
   const content=document.createElement('section');content.className='sm-content sevago-data-content prm-content';content.setAttribute('aria-label','Nội dung Phân quyền');const containers=new Map();
   for(const page of pages){const section=document.createElement('section');section.className='sevago-config-page prm-page';section.dataset.prmPage=page.id;section.hidden=true;content.append(section);containers.set(page.id,section);}
   host.append(nav.element,content);mounted.set(host,{nav,containers,controllers:new Map(),state,create:null,navigate:page=>navigate(id,page),go:navigate});nav.restore();return host;
  },
  activate(host,{page}){const ctx=mounted.get(host);if(!ctx)return;if(!ctx.containers.has(page))page='roles';for(const [key,c] of ctx.containers)c.hidden=key!==page;
   for(const [key,ctl] of ctx.controllers)if(key!==page)ctl.deactivate();
   if(page==='role-create'){if(!ctx.create)ctx.create=SEVAGO_PERMISSION_ROLE_CREATE.create({section:ctx.containers.get('role-create'),onClose:()=>{ctx.create?.destroy();ctx.create=null;ctx.navigate('roles');}});else ctx.create.reopen();}
   else{ctx.create?.suspend();let ctl=ctx.controllers.get(page);if(!ctl){ctl=FACTORY[page](ctx.containers.get(page),{navigate:ctx.go});ctx.controllers.set(page,ctl);}ctl.activate();}
   ctx.state.activePage=page;ctx.nav.setActive(PARENT[page]||page);ctx.nav.restore()}
 };
 const context=()=>{const host=document.querySelector('.prm-workspace');return host?mounted.get(host):null;};
 window.SEVAGO_PERMISSION_INSPECT=()=>context()?.create||null;
 window.SEVAGO_PERMISSION_MODULE=Object.freeze({page:key=>context()?.controllers.get(key)||null,snapshot:()=>{const c=context();return c?Object.fromEntries([...c.controllers].map(([k,v])=>[k,v.snapshot()])):null;}});
 window.SEVAGO_MODULE_DEFINITIONS=[...(window.SEVAGO_MODULE_DEFINITIONS||[]),definition];
})();
