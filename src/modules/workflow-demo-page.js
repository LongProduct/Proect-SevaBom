/* Component › Master Workflow Demo (2026-12-30 · Draft, Pending Product Design Review).
   List = Shared Advanced Data Table per demo; a row opens SEVAGO_WORKFLOW (Record Layout + Stepper + Action Bar) in the same page.
   Demo Controls run test scenarios by real actions; data is Mock, per demo (localStorage), never Production. */
window.SEVAGO_WORKFLOW_DEMO_PAGE=Object.freeze({create({section}){
 const D=SEVAGO_WORKFLOW_DEMO_DATA,W=SEVAGO_WORKFLOW,F=SEVAGO_FORM_FIELDS,store=D.createStore(),DEMOS=D.DEMOS;
 const state={tab:'linear',role:'lead'},tables=new Map();let active=true,disposed=false,wf=null,openRec=null,openKey=null;const cleanups=[];
 section.className='sevago-config-page mwd-page';section.dataset.pageId='master-workflow-demo';
 const list=document.createElement('section');list.className='mwd-list';const detail=document.createElement('section');detail.className='mwd-detail';detail.hidden=true;section.append(list,detail);
 const createBtn=SEVAGO_RECORD.button('Tạo đơn hàng','add',true,{shortcut:'F2'}),resetBtn=SEVAGO_RECORD.button('Reset Demo Data','refresh');createBtn.dataset.workflowCreate='';resetBtn.dataset.workflowReset='';
 const layout=SEVAGO_UI.createDataPage({section:list,title:'Master Workflow Demo',primaryTabs:{label:'Workflow Demo',items:DEMOS.map(d=>({key:d.key,label:d.label})),onChange:k=>select(k)},pageHeader:{actions:[{element:createBtn,primary:true,priority:100},{element:resetBtn,priority:0}]}});
 const scope=document.createElement('span');scope.className='mr-demo-label';scope.textContent='Dữ liệu Mock · Draft';scope.title='Master Workflow Demo: Shared Component Playground, không kết nối API hoặc Database.';layout.header.setScopeSelector(scope);
 const demo=k=>DEMOS.find(d=>d.key===k),steps=(k,r)=>D.STEPS[k](r?.steps),who=id=>SEVAGO_RECORD_LAYOUT_DEMO_DATA.who(id);
 const toast=(t,type='success')=>SEVAGO_TOAST.show(t,{type,owner:section});

 /* ---------- Demo Controls (scenarios run through the real UI / API) ---------- */
 const SCEN=[['new','Workflow mới','linear','TN-2026-0101'],['progress','Workflow đang xử lý','linear','TN-2026-0102'],['draft','Workflow lưu nháp','wizard','DH-NHAP-0401'],['completed','Workflow đã hoàn thành','completed','TN-2026-0090'],
  ['validation','Validation Error','linear','TN-2026-0101'],['conditional','Conditional Step (QC không đạt)','conditional','QC-2026-0202'],['blocked','Blocked Step (lò bảo trì)','multistage','XL-2026-0303'],['waiting','Bước chờ bộ phận khác (QC)','multistage','XL-2026-0302'],
  ['many-steps','Workflow có nhiều bước','multistage','XL-2026-0304'],['many-data','Step có nhiều dữ liệu (40 dòng)','linear','TN-2026-0103']];
 const bar=document.createElement('div');bar.className='mwd-controls';bar.dataset.workflowControls='';const scenHost=document.createElement('div'),roleHost=document.createElement('div'),run=SEVAGO_RECORD.button('Chạy kịch bản','play');run.dataset.workflowScenarioRun='';
 const hint=document.createElement('span');hint.className='mwd-hint';hint.textContent='Kịch bản khôi phục bản ghi Mock tương ứng rồi mở quy trình bằng thao tác thật.';
 let scen='new';const scenCtl=F.create({element:scenHost,field:{key:'scenario',label:'Kịch bản kiểm thử',type:'select',required:true,options:SCEN.map(([value,label])=>({value,label}))},value:scen,onChange:v=>{scen=v||'new';}});
 const roleCtl=F.create({element:roleHost,field:{key:'role',label:'Vai trò Demo',type:'select',required:true,options:[{value:'lead',label:'Trưởng ca · được sửa bước đã hoàn thành'},{value:'staff',label:'Nhân viên · không sửa bước đã hoàn thành'}]},value:state.role,onChange:v=>{state.role=v||'staff';}});
 cleanups.push(()=>scenCtl.destroy(),()=>roleCtl.destroy());bar.append(scenHost,roleHost,run,hint);const mounts=document.createElement('div');mounts.className='mwd-tables';layout.slot.append(bar,mounts);
 run.onclick=()=>scenario(scen);

 async function scenario(id){const s=SCEN.find(x=>x[0]===id);if(!s)return;const [,label,key,rid]=s;const fresh=D.seed(key).find(r=>r.id===rid);if(fresh)store.save(key,rid,fresh.wf);
  await select(key);refresh(key);await open(key,rid);
  if(id==='validation')await wf.advance();
  if(id==='many-data')wf.go('weight');
  toast('Kịch bản: '+label+'.','info');}

 /* ---------- List (Shared Advanced Data Table) ---------- */
 const STATUS={colorMap:{'Mới':'neutral','Đang xử lý':'blue','Có bản nháp':'neutral','Chờ bộ phận khác':'amber','Bị khóa':'red','Cần kiểm tra lại':'amber','Có lỗi':'red','Hoàn thành':'green','Đã tạo đơn':'green'}};
 const COLUMNS=[{key:'code',label:'Mã phiếu',type:'text',width:170},{key:'title',label:'Nội dung',type:'text',width:340},{key:'subject',label:'Khách hàng / Đối tượng',type:'text',width:230},{key:'step',label:'Bước hiện tại',type:'text',width:240},{key:'status',label:'Trạng thái',type:'select',width:170,tag:STATUS},{key:'updated',label:'Lưu lần cuối',type:'text',width:150}];
 function statusOf(k,r){const s=W.summary(steps(k,r),r.wf);return s.completed?(k==='wizard'?'Đã tạo đơn':'Hoàn thành'):s.waiting?'Chờ bộ phận khác':s.blocked?'Bị khóa':s.review?'Cần kiểm tra lại':s.error?'Có lỗi':!s.started?'Mới':s.done===0&&s.hasDraft?'Có bản nháp':'Đang xử lý';}
 function rows(k){return store.list(k).map(r=>{const s=W.summary(steps(k,r),r.wf);return {id:r.id,code:r.orderCode||r.code,title:r.title,subject:r.customer||'',step:s.completed?'Đã hoàn thành '+s.total+'/'+s.total+' bước':s.current?`${s.index}/${s.total} · ${s.current.label}`:'—',status:statusOf(k,r),updated:r.wf.savedAt||'—'};});}
 function refresh(k){tables.get(k)?.table?.api.setData(rows(k),{resetPage:false});}
 async function select(k){if(disposed||!demo(k))return;if(wf&&!(await close()))return;state.tab=k;layout.setTabs({primary:k});section.dataset.workflowTab=k;createBtn.hidden=k!=='wizard';
  for(const [id,m]of tables){m.element.hidden=id!==k;m.table?.api[id===k&&active?'resume':'suspend']?.();}
  let m=tables.get(k);if(!m){const element=document.createElement('div');element.className='mwd-table';element.dataset.workflowList=k;mounts.append(element);m={element,table:null};tables.set(k,m);
   m.table=await SEVAGO_UI.createTable(element,{id:'mwd-'+k,moduleId:'component',pageId:'master-workflow-demo',userId:'workflow-demo-user',schemaVersion:'1',storageKey:'sevago-master-workflow-table-'+k+'-v1',title:demo(k).title+' · Dữ liệu Mock',schema:COLUMNS,primaryKey:'code',data:rows(k),totalCount:()=>store.list(k).length,columnGroups:false,actions:{selection:false},toolIds:['refresh'],toolbar:{features:{date:false,status:false}},reloadData:async()=>rows(k),rowActions:{maxPrimary:1,items:['open']},onOpenRecord:r=>r&&open(k,r.id)});
   if(disposed){m.table?.destroy();return;}if(!active||state.tab!==k||wf)m.table.api.suspend();}}

 /* ---------- Workflow detail ---------- */
 function identity(k,rec){return (st,{current})=>{const s=W.summary(steps(k,rec),st),label=statusOf(k,{...rec,wf:st}),tone=STATUS.colorMap[label]||'neutral';
  if(k==='wizard'){const c=st.data.customer||{},cust=D.CUSTOMERS.find(x=>x.value===c.customer)?.label||'';return {code:rec.orderCode||'',title:rec.orderCode?'Đơn hàng · '+cust:'Đơn hàng mới'+(cust?' · '+cust:''),statuses:[{caption:'Trạng thái',label,tone}],facts:[{label:'Khách hàng',value:cust||'—'},{label:'Ngày giao dự kiến',value:c.deliveryDate?c.deliveryDate.split('-').reverse().join('/'):'—'},{label:'Tiến độ',value:`${s.done}/${s.total} bước`},{label:'Lưu lần cuối',value:st.savedAt||'Chưa lưu'}]};}
  const facts=[{label:k==='multistage'?'Kho / Nguồn':k==='conditional'?'Lô sản phẩm':'Khách hàng',value:rec.customer||'—'},...(rec.receivedDate?[{label:'Ngày tiếp nhận',value:rec.receivedDate}]:[]),{label:'Tiến độ',value:st.completed?'Hoàn thành '+s.total+'/'+s.total+' bước':`${s.done}/${s.total} bước`},{label:st.completed?'Hoàn thành lúc':'Lưu lần cuối',value:(st.completed?st.completedAt:st.savedAt)||'Chưa lưu'}];
  return {code:rec.code,title:rec.title,statuses:[{caption:'Trạng thái',label,tone}],facts};};}
 const toIso=t=>{const m=/^(\d\d)\/(\d\d)\/(\d{4}) (\d\d:\d\d)$/.exec(t||'');return m?`${m[3]}-${m[2]}-${m[1]}T${m[4]}`:null;};
 // Audit stays in the shared History Drawer (one event per completed step + creation / completion), never rendered under the page.
 function history(k,rec){return st=>({enabled:true,recordId:rec.code,recordCode:rec.orderCode||rec.code,recordName:rec.title,placement:'header',size:'M',provider:SEVAGO_RECORD_HISTORY.memoryProvider(()=>{const actor=who('NV018').person,list=steps(k,rec),ev=[];
  const first=Object.values(st.meta||{}).map(m=>m.iso||toIso(m.at)).filter(Boolean).sort()[0];if(first)ev.push({recordId:rec.code,id:rec.code+'·c',source:'user',action:'create',actor,at:first,title:'Tạo phiếu '+(rec.orderCode||rec.code)});
  for(const s of list){const m=st.meta?.[s.id];if(!m)continue;ev.push({recordId:rec.code,id:rec.code+'·'+s.id,source:'user',action:'update',actor,at:m.iso||toIso(m.at),title:'Hoàn thành bước: '+s.label,summary:m.by?'Thực hiện: '+m.by:''});}
  if(st.completed&&st.completedAt)ev.push({recordId:rec.code,id:rec.code+'·done',source:'user',action:'update',actor,at:toIso(st.completedAt)||first,title:k==='wizard'?'Tạo đơn hàng':'Hoàn thành quy trình'});
  return ev.filter(e=>e.at).reverse();},{delay:120})});}
 function moreActions(k,rec){const out=[{id:'print',label:'In phiếu (Mock)',icon:'print',run:()=>toast('In phiếu '+(rec.orderCode||rec.code)+' (Mock).','info')}];
  if(k==='multistage')out.unshift({id:'sim-qc',label:'Mô phỏng: QC xác nhận',icon:'check',run:a=>{a.setFlags({qcApproved:true});refresh(k);toast('Phòng QC đã xác nhận mẫu (Mock).');}},{id:'sim-furnace',label:'Mô phỏng: Lò sẵn sàng',icon:'refresh',run:a=>{a.setFlags({furnaceDown:false});refresh(k);toast('Lò L2 đã sẵn sàng (Mock).');}});
  return out;}
 async function open(k,id){if(wf&&!(await close()))return;let rec=id==null?null:store.get(k,id);
  if(id==null&&k==='wizard'){const n=String(Date.now()).slice(-4);rec={id:'DH-NHAP-'+n,code:'DH-NHAP-'+n,title:'Đơn hàng nháp',customer:'',draftOrder:true,wf:{status:{},data:{},drafts:{},meta:{},flags:{},completed:false}};}
  if(!rec){toast('Không tìm thấy bản ghi Mock '+id+'.','error');return;}
  openRec=rec;openKey=k;list.hidden=true;detail.hidden=false;section.dataset.recordOpen='true';tables.forEach(m=>m.table?.api.suspend());
  const host=document.createElement('div');host.className='mwd-view';detail.replaceChildren(host);const d=demo(k);
  wf=W.create(host,{id:k+':'+rec.id,pageTitle:d.pageTitle,back:{label:'Quay lại danh sách',shortcut:'Escape',run:()=>closeNow()},steps:steps(k,rec),state:rec.wf,draft:d.draft,user:SEVAGO_PEOPLE.nameOf(who('NV018').person)+' (NV018)',
   identity:identity(k,rec),history:history(k,rec),more:moreActions(k,rec),canEditDone:()=>state.role==='lead'&&k!=='multistage',
   completeLabel:k==='wizard'?'Tạo đơn hàng':'Hoàn thành',completeText:k==='wizard'?'Đã tạo đơn hàng (Mock).':'Đã hoàn thành quy trình (Mock).',
   confirmComplete:k==='linear'||k==='completed'?D.linearConfirm:k==='wizard'?()=>({title:'Tạo đơn hàng?',message:'Đơn hàng Mock sẽ được tạo với mã mới; bản nháp chuyển thành đơn hàng.',confirmLabel:'Tạo đơn hàng'}):null,
   // Create Wizard: the order (new code DH-2026-xxxx) exists only after “Tạo đơn hàng”; before that the entry is a wizard draft.
   store:{save(next,reason){if(!store.get(k,rec.id))store.add(k,{...rec,wf:next});
    if(k==='wizard'){const c=D.CUSTOMERS.find(x=>x.value===next.data.customer?.customer)?.label||'';if(reason==='complete'&&!rec.orderCode)rec.orderCode='DH-2026-'+String(410+store.list(k).filter(x=>x.orderCode).length+1).padStart(4,'0');
     rec.customer=c;rec.title=rec.orderCode?'Đơn hàng · '+c:'Đơn hàng nháp'+(c?' · '+c:'');store.patch(k,rec.id,{orderCode:rec.orderCode||null,title:rec.title,customer:c});}
    store.save(k,rec.id,next);refresh(k);}},
   moduleId:'component',pageId:'master-workflow-demo',userId:'workflow-demo-user'});
  section.dataset.workflowOpen=k+':'+rec.id;wf.layout.element.focus?.({preventScroll:true});}
 async function close(){if(!wf)return true;if(wf.isDirty()&&!(await SEVAGO_MASTER_DIALOG.unsaved({message:'Dữ liệu vừa nhập ở bước hiện tại chưa được lưu. Dùng “Lưu nháp” để giữ tiến độ.'})))return false;closeNow();return true;}
 function closeNow(){wf?.destroy();wf=null;openRec=null;detail.replaceChildren();detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';delete section.dataset.workflowOpen;const k=state.tab;refresh(k);tables.get(k)?.table?.api.resume?.();}
 createBtn.onclick=()=>open('wizard',null);
 resetBtn.onclick=async()=>{if(!(await SEVAGO_MASTER_DIALOG.confirm({title:'Reset Demo Data',message:'Khôi phục dữ liệu Mock của cả 5 Workflow Demo về ban đầu. Dữ liệu của các demo khác không bị ảnh hưởng.',confirmLabel:'Khôi phục',danger:true,size:'S'})))return;if(wf)closeNow();store.resetAll();DEMOS.forEach(d=>refresh(d.key));toast('Đã khôi phục dữ liệu Workflow Demo.');};
 const ready=select(state.tab);
 return {ready,select,open,scenario,workflow:()=>wf,
  snapshot:()=>({tab:state.tab,role:state.role,recordOpen:Boolean(wf),record:openRec?{key:openKey,id:openRec.id}:null,workflow:wf?.snapshot()||null,rows:rows(state.tab),table:tables.get(state.tab)?.table?.api.snapshot()||null}),
  activate(){active=true;section.hidden=false;if(wf)wf.resume();else tables.get(state.tab)?.table?.api.resume?.();},deactivate(){active=false;wf?.suspend();tables.forEach(m=>m.table?.api.suspend?.());SEVAGO_TOAST.clear({owner:section});},
  destroy(){disposed=true;wf?.destroy();tables.forEach(m=>m.table?.destroy());cleanups.forEach(f=>f());section.replaceChildren();}};
}});
