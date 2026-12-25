/* HRM · Nhân sự — pages (Draft / Pending Review, 2026-12-25, MODULE_ONLY).
   Composition only: Shared Data Page + Shared Advanced Data Table (list), Master Record (create / edit / detail),
   Embedded Table (lines inside a record), Master Dialog & Drawer (forms, confirmations, comparisons), Form Fields,
   Person Cell, Toast. Data and every permission check come from SEVAGO_HRM_DATA (Mock). No engine is copied. */
window.SEVAGO_HRM_PAGES=(()=>{
 const D=()=>window.SEVAGO_HRM_DATA,MD=()=>window.SEVAGO_MASTER_DIALOG;
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const fmt=n=>Number(n||0).toLocaleString('vi-VN');
 const dmy=iso=>iso?String(iso).slice(0,10).split('-').reverse().join('/'):'—';
 const msg=e=>String(e?.message||e||'');
 const toast=(text,type='success')=>SEVAGO_TOAST.show(text,{type});
 const T=(key,label,width=160,extra)=>({key,label,type:'text',width,...extra});
 const DT=(key,label,width=130)=>({key,label,type:'date',width});
 const S=(key,label,colors,width=150)=>({key,label,type:'select',width,options:Object.keys(colors),tag:{colorMap:colors}});
 const P=(key,label,width=260)=>({key,label,type:'person',width});
 const MONEY=(key,label,width=150)=>({key,label,type:'number',width,numberFormat:{preset:'CURRENCY_VND'}});
 const TYPE_TAGS={'Thử việc':'blue','Chính thức':'green'};
 const WORK_TAGS={'Đang làm việc':'green','Nghỉ chế độ':'orange','Nghỉ không lương':'orange','Nghỉ việc':'neutral'};
 const ACC_TAGS={'Hoạt động':'green','Đã khóa':'neutral','Đã khóa (mô phỏng)':'neutral','Chưa có tài khoản':'orange'};
 const CT_TAGS={'Chờ ký':'orange','Chưa hiệu lực':'blue','Đang hiệu lực':'green','Hết hạn':'red','Đã chấm dứt':'neutral','Đã hủy':'neutral','Missing Mapping':'red'};
 const OFF_TAGS={'Sắp nghỉ':'orange','Đã nghỉ - chờ khóa':'blue','Hoàn tất':'neutral','Đã hủy':'neutral'};
 const NEEDS_BA='Cần BA xác nhận';
 let uid=0;const nextId=p=>p+'-'+(++uid);

 /* ---------- Demo Controls (Master Dialog · Configuration Drawer, session only) ---------- */
 async function demoControls(){const H=D(),n=H.counts(),r=H.report(),i=H.integrity();
  const v=await MD().config({title:'Demo Controls · Nhân sự',description:'Dữ liệu Mock trong phiên, không kết nối API, không cấp quyền thật, không khóa tài khoản thật. Hiện có '+fmt(n.profiles)+' hồ sơ ('+fmt(n.identities)+' danh tính từ Phân quyền) · '+fmt(n.contracts)+' HĐ · '+fmt(n.salary_decisions)+' QĐ lương · '+fmt(n.offboarding)+' hồ sơ nghỉ việc · '+fmt(n.deleted)+' hồ sơ đã xóa. Toàn vẹn dữ liệu: '+(i.ok?'đạt':i.issues.length+' lỗi')+(i.warnings.length?' · '+i.warnings.length+' cảnh báo':'')+'. Chênh lệch tình trạng Phân quyền ↔ Seed: '+(r?.statusMismatch?.length||0)+' mã (báo cáo, không tự sửa).',
   sections:[{title:'Vai trò & thời điểm',fields:[{key:'role',label:'Vai trò (giả lập)',type:'select',required:true,clearable:false,options:Object.entries(H.demo.ROLES).map(([value,x])=>({value,label:x.label}))},
     {key:'today',label:'Ngày Demo (đồng hồ giả lập)',type:'date',required:true,help:'Mặc định '+dmy(H.AS_OF)+' theo seed; không dùng ngày máy.'}]},
    {title:'Trạng thái kiểm thử',fields:[{key:'scenario',label:'Trạng thái dữ liệu',type:'select',clearable:false,options:[{value:'default',label:'Có dữ liệu'},{value:'empty',label:'Empty'},{value:'loading',label:'Loading'},{value:'error',label:'API Error'},{value:'denied',label:'No Permission'},{value:'slow',label:'Phản hồi chậm'}]},
     {key:'fail',label:'Lần lưu tiếp theo',type:'select',clearable:false,options:[{value:'',label:'Lưu thành công'},{value:'save',label:'Save Error (máy chủ lỗi)'},{value:'atomic',label:'Lỗi khi tạo QĐ lương (kiểm tra rollback HĐ)'}]},
     {key:'stress',label:'Stress test',type:'checkbox',onLabel:'Thêm 5.000 hồ sơ Synthetic Mock vào danh sách'},{key:'reset',label:'Dữ liệu',type:'checkbox',onLabel:'Khôi phục fixture Nhân sự ban đầu (không ảnh hưởng Phân quyền / Chấm công)'}]}],
   values:{role:H.demo.role,today:H.clock.today(),scenario:H.demo.scenario,fail:H.demo.failNext,stress:H.demo.stress,reset:false}});
  if(!v)return false;if(v.reset)H.demo.reset();H.clock.set(v.today);H.demo.setStress(v.stress);H.demo.setFailNext(v.fail);H.demo.setScenario(v.scenario);H.demo.setRole(v.role);
  toast('Demo Controls: '+H.demo.ROLES[v.role].label+' · ngày '+dmy(v.today)+'.','info');return true;}

 /* ---------- Generic list workspace: one Data Page, one lazily created table per view ---------- */
 function workspace(section,spec){
  section.classList.add('hrm-page-host');const list=el('section','hrm-list'),detail=el('section','hrm-detail');detail.hidden=true;section.append(list,detail);
  const views=spec.views,byKey=new Map(views.map(v=>[v.key,{...v,host:null,notice:null,tablePromise:null,table:null,rows:[],secondary:v.defaultSecondary||''}]));
  const layout=SEVAGO_UI.createDataPage({section:list,title:spec.title,primaryTabs:{label:spec.title,items:views.length>1?views.map(v=>({key:v.key,label:v.label})):[],onChange:k=>show(k)},secondaryTabs:{label:'Lọc nhanh',onChange:k=>{cur().secondary=k;reload();}}});
  let active=false,disposed=false,editor=null,currentKey=views[0].key,scroll=null;
  const cur=()=>byKey.get(currentKey);
  const controls=SEVAGO_RECORD.button('Demo Controls','settings');controls.dataset.hrmControls='';controls.onclick=()=>demoControls().catch(e=>toast(msg(e),'error'));
  const buttons=(spec.actions||[]).map(a=>{const b=SEVAGO_RECORD.button(a.label,a.icon,Boolean(a.primary),a.shortcut?{shortcut:a.shortcut,scope:'page'}:undefined);b.dataset.hrmAction=a.id;b.onclick=()=>a.run(api);return {a,b};});
  const state=v=>{const H=D();if(H.demo.scenario==='denied'||!H.demo.can(v.perm||'view')||(v.visible&&!v.visible()))return 'denied';return {error:'error',loading:'loading'}[H.demo.scenario]||'ok';};
  function header(){const v=cur(),s=state(v),out=[];for(const {a,b} of buttons)if((!a.views||a.views.includes(currentKey))&&s==='ok'&&D().demo.can(a.perm||'view'))out.push({element:b,primary:Boolean(a.primary),priority:a.priority??50});const tog=v.overviewCtl?.toggleButton;if(tog&&s==='ok')out.push({element:tog,leading:true,priority:200});
   out.push({element:controls,priority:10});layout.header.setActions(out);
   for(const x of views){const b=layout.primary.querySelector('[data-primary-tab="'+x.key+'"]');if(b)b.hidden=Boolean(x.visible&&!x.visible());}}
  function ensureHosts(v){if(v.host)return;v.host=el('div','hrm-table');v.host.dataset.hrmView=v.key;v.notice=el('div','hrm-state');v.notice.hidden=true;
   // List Overview Panel (optional, shared SEVAGO_LIST_OVERVIEW): same rows and filter state as the table of this view.
   const ov=v.overview?.(api);if(window.SEVAGO_LIST_OVERVIEW?.isEnabled(ov)){v.overviewHost=el('div','hrm-overview');v.overviewHost.dataset.hrmOverview=v.key;
    // Layout order (UI agreement 2026-12-25): Overview → Page Header → Tabs → Toolbar → Table. Top of the list section.
    list.prepend(v.overviewHost);v.overviewCtl=SEVAGO_LIST_OVERVIEW.create(v.overviewHost,{...ov,table:()=>v.table?.api||null});}
   layout.slot.append(v.host,v.notice);}
  function showState(v,kind,text,retry){for(const x of byKey.values())if(x.host&&x!==v){x.host.hidden=true;x.notice.hidden=true;if(x.overviewHost)x.overviewHost.hidden=true;}
   if(v.overviewHost){v.overviewHost.hidden=kind==='denied'||kind==='error';if(kind==='loading')v.overviewCtl.setState('loading');}v.notice.hidden=!kind;v.host.hidden=Boolean(kind);v.notice.replaceChildren();v.notice.dataset.state=kind||'';if(!kind)return;
   if(kind==='loading'){v.notice.append(SEVAGO_LOADING.create());return;}
   const box=el('div','sr-empty-record');box.append(SEVAGO_ICON.create({name:kind==='denied'?'lock':'error',size:28}),el('h2','',text),el('p','',kind==='denied'?'Vai trò hiện tại không có quyền truy cập chức năng này (403). Đổi vai trò trong Demo Controls hoặc liên hệ quản trị.':'Dữ liệu chưa tải được (lỗi API giả lập). Thử lại hoặc liên hệ quản trị.'));
   if(retry){const b=SEVAGO_RECORD.button('Thử lại','refresh');b.dataset.hrmRetry='';b.onclick=retry;box.append(b);}v.notice.append(box);}
  const source=v=>{const rows=v.rows_();return v.filter?v.filter(rows,v.secondary):rows;};
  function mount(v){return v.tablePromise??=SEVAGO_UI.createTable(v.host,{id:'people-'+spec.pageId+'-'+v.key,moduleId:'people',pageId:spec.pageId,userId:'hrm-demo-user',schemaVersion:'1',storageKey:'sevago-people-'+spec.pageId+'-'+v.key+'-v1',title:v.label,
    schema:v.columns,primaryKey:'id',data:v.rows,totalCount:()=>v.rows.length,searchPlaceholder:v.search,columnGroups:false,actions:{selection:Boolean(v.selection)},toolIds:v.toolIds||['refresh','export'],
    toolbar:{label:'Công cụ bảng '+v.label,features:{date:false},quickFilters:v.quickFilters||[]},defaultPinnedColumns:v.pinned,defaultHiddenColumns:v.hidden||[],reloadData:async()=>{v.rows=source(v);return v.rows;},
    export:{filename:'SEVAGO_NhanSu_'+spec.pageId+'_'+v.key,sheetName:v.label.slice(0,31)},rowActions:v.rowActions(),selection:v.selection||{copyLabel:'Sao chép mã'},onOpenRecord:r=>r&&v.open?.(r),onFiltersChange:v.overviewCtl?p=>v.overviewCtl.syncFilters(p):undefined})
   .then(t=>{if(disposed){t.destroy();return null;}v.table=t;if(!active||editor||currentKey!==v.key)t.api.suspend();return t;});}
  function secondaryItems(v){return v.secondaryTabs?v.secondaryTabs():[];}
  async function reload(){if(disposed)return;const v=cur();ensureHosts(v);header();const items=secondaryItems(v);if(items.length&&!items.some(i=>i.key===v.secondary))v.secondary=items[0].key;layout.setTabs({primary:views.length>1?currentKey:'',secondary:v.secondary,secondaryItems:items,secondaryGroup:currentKey});
   const s=state(v);if(s==='denied'){showState(v,'denied','Bạn không có quyền truy cập '+v.label.toLowerCase());return;}
   if(s==='error'){showState(v,'error','Không thể tải dữ liệu',()=>{D().demo.setScenario('default');});return;}if(s==='loading'){showState(v,'loading');return;}
   showState(v,null);try{v.rows=source(v);const t=await mount(v);if(!t||disposed)return;t.api.setData(v.rows,{resetPage:false});v.overviewCtl?.setRows(v.rows);t.api.setRowActions(v.rowActions());if(active&&!editor&&currentKey===v.key)t.api.resume();}
   catch(e){if(e?.status!==403)console.warn("[hrm] table",v.key,e);v.tablePromise=null;showState(v,e?.status===403?'denied':'error',e?.status===403?msg(e):'Không thể tải dữ liệu',()=>reload());}}
  function show(key){if(!byKey.has(key))return;cur().table?.api.suspend();currentKey=key;reload();}
  const scrollEl=()=>cur().table?.api.root?.querySelector('#table-scroll');
  async function openDetail(make){if(editor?.isDirty?.()&&!await MD().unsaved({title:'Bỏ thay đổi chưa lưu?',message:'Bản ghi đang mở có thay đổi chưa lưu.'}))return false;
   if(!editor){const s=scrollEl();scroll=s?{top:s.scrollTop,left:s.scrollLeft}:null;}
   editor?.destroy();editor=null;list.hidden=true;detail.hidden=false;cur().table?.api.suspend();section.dataset.recordOpen='true';editor=make(detail);return true;}
  async function closeDetail(){editor?.destroy();editor=null;detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';delete section.dataset.recordId;await reload();
   // Back keeps filter, sort, page and scroll of the list (the table instance stays mounted).
   requestAnimationFrame(()=>{const s=scrollEl();if(s&&scroll){s.scrollTop=scroll.top;s.scrollLeft=scroll.left;}});}
  function guard(){if(editor&&['denied','error','loading'].includes(state(cur()))){editor.destroy();editor=null;detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';}}
  const onData=()=>{guard();if(!editor)reload();else{header();editor.refresh?.();}};document.addEventListener('sevago:hrm-data',onData);
  const api={section,layout,openDetail,closeDetail,reload,show,get editor(){return editor;},view:k=>byKey.get(k),get current(){return currentKey;}};
  for(const v of byKey.values())v.rows_=()=>v.rows_fn(api);
  return Object.assign(api,{
   activate(){active=true;guard();if(editor){editor.reopen?.();header();return;}reload();},
   deactivate(){active=false;MD().active?.()?.close?.(false);for(const v of byKey.values())v.table?.api.suspend();editor?.suspend?.();},
   table:k=>byKey.get(k||currentKey)?.tablePromise||null,overview:k=>byKey.get(k||currentKey)?.overviewCtl||null,
   snapshot:()=>({page:spec.pageId,view:currentKey,secondary:cur().secondary,state:state(cur()),rows:cur().rows.length,recordOpen:Boolean(editor),record:editor?.snapshot?.()||null,notice:cur().notice&&!cur().notice.hidden?cur().notice.dataset.state:null}),
   destroy(){disposed=true;document.removeEventListener('sevago:hrm-data',onData);editor?.destroy();for(const v of byKey.values())v.tablePromise?.then(t=>t?.destroy());layout.destroy();section.replaceChildren();}});
 }

 /* ---------- Embedded lines (người thân, kiêm nhiệm, học vấn, quá trình công tác) ---------- */
 function linesSlot({key,title,columns,fields,empty,source}){
  return ({element,record,mode,onChange})=>{let rows=(source?source(record):record[key]||[]).map(r=>({...r,id:r.id||nextId(key)}));const view=mode==='view',host=el('div','hrm-lines');host.dataset.hrmLines=key;element.append(host);let ctl=null,gone=false;
   const heading=element.closest('[data-record-section]')?.querySelector('.sr-section-heading');
   const push=()=>{ctl?.setRows(rows);onChange(key,rows.map(r=>({...r})));};
   async function form(row){const v=await MD().form({title:(row?'Sửa ':'Thêm ')+title.toLowerCase(),mode:row?'edit':'create',fields,values:row||{},presentation:'drawer',saveLabel:row?'Cập nhật dòng':'Thêm vào bảng',
     onSave:x=>{const e={};for(const f of fields)if(f.validateWith){const m=f.validateWith(x[f.key],x);if(m)e[f.key]=m;}if(Object.keys(e).length)throw Object.assign(Error('Kiểm tra các trường chưa hợp lệ.'),{fields:e});return x;}});
    if(!v)return;if(row)rows=rows.map(r=>r.id===row.id?{...r,...v}:r);else rows=[...rows,{...v,id:nextId(key)}];push();}
   SEVAGO_EMBEDDED_TABLE.create(host,{id:'hrm-'+key+'-'+(++uid),storageKey:'sevago-people-lines-'+key+'-v1',schema:columns,primaryKey:'id',data:rows,
    rowActions:view?undefined:[{id:'edit',label:'Sửa dòng',icon:'edit',run:r=>form(rows.find(x=>x.id===r.id))},{id:'remove',label:'Xóa dòng',icon:'delete',destructive:true,run:r=>{rows=rows.filter(x=>x.id!==r.id);push();}}],
    embedded:{context:view?'readonly':'edit',headingTarget:heading,maxHeight:320,emptyText:empty,actions:view?[]:[{id:'add-'+key,label:'Thêm '+title.toLowerCase(),icon:'plus',run:()=>form(null)}]}}).then(c=>{if(gone){c?.destroy();return;}ctl=c;});
   return {update(r){if(!source){rows=(r[key]||[]).map(x=>({...x,id:x.id||nextId(key)}));ctl?.setRows(rows);}},destroy(){gone=true;ctl?.destroy();host.remove();}};};}
 // Read-only Embedded Table inside a record (contracts, salary, transfers, history…).
 function tableSlot({key,columns,rows,empty,rowActions,actions,maxHeight=360,note}){return ({element})=>{const host=el('div','hrm-lines');host.dataset.hrmSlot=key;let ctl=null,gone=false,data=[],error='';
   try{data=rows();}catch(e){error=msg(e);}
   if(note){const p=el('p','sr-help',note());element.append(p);}
   if(error){const p=el('p','sr-help',error);p.dataset.hrmDenied=key;element.append(p);return {destroy(){p.remove();}};}
   element.append(host);const heading=element.closest('[data-record-section]')?.querySelector('.sr-section-heading');
   SEVAGO_EMBEDDED_TABLE.create(host,{id:'hrm-'+key+'-'+(++uid),storageKey:'sevago-people-slot-'+key+'-v1',schema:columns,primaryKey:'id',data,rowActions:rowActions?.(),
    embedded:{context:'readonly',headingTarget:heading,maxHeight,emptyText:empty,actions:actions?.()||[]}}).then(c=>{if(gone){c?.destroy();return;}ctl=c;});
   return {refresh(){try{ctl?.setRows(rows());}catch{}},destroy(){gone=true;ctl?.destroy();host.remove();}};};}

 /* ---------- Profile (Master Record: create / edit / detail, one schema) ---------- */
 const CONTRACT_COLS=[T('contract_no','Số HĐ',190),T('type','Loại HĐ',200),T('legal_entity','Pháp nhân ký',190),T('primary','HĐ chính',110),S('status','Trạng thái',CT_TAGS,140),DT('start_date','Hiệu lực từ'),{key:'end_date',label:'Hết hạn',type:'date',width:130},T('bhxh','BHXH',90),T('tax_relief','Giảm trừ',100)];
 const DECISION_COLS=[T('decision_no','Số QĐ',210),T('basis','Căn cứ',220),T('legal_entity','Pháp nhân',190),MONEY('base_salary','Lương cơ bản (Mock)'),MONEY('allowance','Phụ cấp (Mock)',140),DT('effective_from','Hiệu lực từ'),DT('effective_to','Hiệu lực đến'),S('status','Trạng thái',CT_TAGS,140),T('current','Hiện tại',100)];
 function profileSchema(code,mode,access,ctx){const H=D(),O=H.options,ro=(key,label,extra)=>({key,label,type:'readonly',...extra}),pii=()=>access.pii,personal=()=>access.personal;
  const created=mode==='create';const levels=[0,1,2,3,4,5].map(n=>({value:String(n),label:'Bậc '+n}));
  return {id:'people-profile',recordType:'hrm-profile',label:'Hồ sơ nhân sự',layout:'complex',labels:{create:'Tạo hồ sơ',save:'Lưu thay đổi'},
   title:(m,d)=>m==='create'?'Thêm nhân sự':(m==='edit'?'Chỉnh sửa · ':'')+(d.employee_code||'')+' · '+(d.full_name||''),
   tabs:[{key:'personal',label:'Thông tin cá nhân'},{key:'work',label:'Thông tin làm việc'},{key:'health',label:'Hồ sơ sức khỏe',visible:()=>!created&&access.health},
    {key:'contracts',label:'Hợp đồng & Lương',visible:()=>!created&&access.contracts},{key:'shift',label:'Ca làm việc & Vận hành',visible:()=>!created},{key:'history',label:'Lịch sử hồ sơ',visible:()=>!created}],
   actions:[{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100},
    {id:'convert',label:'Chuyển chính thức',icon:'check_circle',priority:60,visible:r=>r.employment_type_view==='Thử việc'&&!r.official_date&&H.demo.can('convert'),run:()=>ctx.convert()},
    {id:'transfer',label:'Lập điều chuyển ca',icon:'swap_horiz',priority:40,visible:()=>H.demo.can('edit'),disabled:r=>!r.shift_known,disabledReason:'Nhân sự chưa có trong dữ liệu Chấm công (Missing mapping).',run:()=>ctx.transfer()},
    {id:'offboard',label:'Khai báo nghỉ việc',icon:'user_minus',priority:30,visible:r=>H.demo.can('offboardingWrite')&&r.employment_status_view!=='Nghỉ việc',run:()=>ctx.offboard()},
    {id:'delete',label:'Xóa',icon:'delete',permission:'delete',priority:0,disabled:()=>Boolean(H.deleteBlock(code)),disabledReason:H.deleteBlock(code)||''}],
   sections:[
    {id:'basic',tab:'personal',title:'Thông tin cơ bản',columns:3,fields:[
     created?{key:'employee_code',label:'MSNV',type:'text',required:true,maxLength:10,help:'Gợi ý mã kế tiếp từ bộ sinh mã; giữ nguyên số 0 đầu.'}:ro('employee_code','MSNV'),
     {key:'full_name',label:'Họ và tên',type:'text',required:true,maxLength:120,readOnly:r=>Boolean(r.has_account)&&!created,help:mode==='edit'?'Tên của nhân sự có tài khoản do Hệ thống quản lý (chỉ xem tại đây).':''},
     {key:'gender',label:'Giới tính',type:'select',options:H.GENDER},
     {key:'birth_date',label:'Ngày sinh',type:'date',visible:personal},{key:'internal_phone',label:'SĐT nội bộ 1',type:'text',maxLength:6,pattern:'^\\d{3,6}$',patternMessage:'Số máy lẻ gồm 3–6 chữ số.',visible:personal},
     {key:'company_email',label:'Email công ty',type:'email',maxLength:120},{key:'personal_email',label:'Email cá nhân',type:'email',maxLength:120,visible:pii},{key:'personal_phone',label:'SĐT cá nhân',type:'text',maxLength:16,visible:pii}]},
    {id:'identity',tab:'personal',title:'Định danh',columns:3,visible:pii,fields:[{key:'identity_no',label:'Số CCCD',type:'text',maxLength:12,pattern:'^\\d{12}$',patternMessage:'Số CCCD gồm đúng 12 chữ số.'},{key:'identity_date',label:'Ngày cấp',type:'date'},{key:'identity_place',label:'Nơi cấp',type:'text',maxLength:120}]},
    {id:'address',tab:'personal',title:'Địa chỉ',columns:3,visible:pii,fields:[{key:'addr_province',label:'Tỉnh / Thành phố',type:'select',options:O.places().map(p=>({value:p.value,label:p.label}))},
     {key:'addr_district',label:'Quận / Huyện',type:'select',options:r=>(O.places().find(p=>p.value===r.addr_province)?.children||[]).map(d=>({value:d.value,label:d.label})),disabled:(r,c)=>c?.mode!=='view'&&!r.addr_province},
     {key:'addr_ward',label:'Phường / Xã',type:'select',options:r=>(O.places().flatMap(p=>p.children).find(d=>d.value===r.addr_district)?.children||[]).map(w=>({value:w.value,label:w.label})),disabled:(r,c)=>c?.mode!=='view'&&!r.addr_district},
     {key:'address_detail',label:'Số nhà, đường',type:'text',maxLength:200,span:2}]},
    {id:'tax',tab:'personal',title:'Thuế & Bảo hiểm',columns:3,visible:pii,fields:[{key:'tax_code',label:'Mã số thuế',type:'text',maxLength:13,pattern:'^\\d{10}(\\d{3})?$',patternMessage:'Mã số thuế gồm 10 hoặc 13 chữ số.'},{key:'bhxh_no',label:'Số sổ BHXH',type:'text',maxLength:10,pattern:'^\\d{10}$',patternMessage:'Số sổ BHXH gồm 10 chữ số.'}]},
    {id:'bank',tab:'personal',title:'Ngân hàng',columns:3,visible:pii,fields:[{key:'bank_name',label:'Ngân hàng',type:'select',options:O.banks()},{key:'bank_account',label:'Số tài khoản',type:'text',maxLength:19,pattern:'^\\d{6,19}$',patternMessage:'Số tài khoản gồm 6–19 chữ số.'}]},
    {id:'emergency',tab:'personal',title:'Liên hệ khẩn cấp',columns:3,visible:pii,fields:[{key:'emergency_name',label:'Người liên hệ',type:'text',maxLength:120},{key:'emergency_relation',label:'Quan hệ',type:'select',options:['Bố','Mẹ','Vợ','Chồng','Con','Anh / Chị / Em','Khác']},{key:'emergency_phone',label:'SĐT khẩn cấp',type:'text',maxLength:16},{key:'emergency_contact_note',label:'Ghi chú',type:'textarea',maxLength:500,span:2}]},
    {id:'dependents',tab:'personal',title:'Người thân',visible:pii,slot:'dependents',fields:[{key:'dependents',label:'Người thân',type:'multiselect',visible:false}]},
    {id:'education',tab:'personal',title:'Học vấn & đào tạo',visible:pii,slot:'education',fields:[{key:'education',label:'Học vấn',type:'multiselect',visible:false}]},
    {id:'work_history',tab:'personal',title:'Quá trình công tác',visible:pii,slot:'work_history',fields:[{key:'work_history',label:'Quá trình công tác',type:'multiselect',visible:false}]},
    {id:'attachments',tab:'personal',title:'Hồ sơ đính kèm',visible:pii,fields:[{key:'attachments',label:'Tệp đính kèm (Demo, không tải lên máy chủ)',type:'attachment',span:2,maxBytes:1048576,maxFiles:8}]},
    {id:'role',tab:'work',title:'Vai trò & cấp bậc',columns:3,fields:[{key:'title_id',label:'Chức danh',type:'select',required:true,options:O.titles()},
     created?{key:'employment_type',label:'Tình trạng',type:'select',required:true,options:H.EMPLOYMENT_TYPE}:ro('employment_type_view','Tình trạng',{help:'Đổi qua thao tác Chuyển chính thức.'}),
     ...(created?[]:[ro('employment_status_view','Trạng thái làm việc'),ro('account_status','Trạng thái tài khoản (Hệ thống)'),ro('official_date_view','Ngày chính thức')]),
     {key:'join_date',label:'Ngày vào làm',type:'date',required:true},...(created?[]:[ro('seniority','Thâm niên',{help:'Tính tự động theo ngày Demo.'})])]},
    {id:'org',tab:'work',title:'Đơn vị',columns:3,fields:[{key:'legal_entity',label:'Pháp nhân',type:'select',required:true,options:O.legal()},{key:'department',label:'Phòng ban',type:'select',required:true,options:O.departments()},ro('division','Khối',{help:'Theo danh mục phòng ban.'}),
     {key:'section',label:'Bộ phận',type:'text',maxLength:120},{key:'team',label:'Nhóm / Tổ',type:'text',maxLength:120},{key:'direct_manager',label:'Quản lý trực tiếp',type:'person',options:O.people(p=>p.employee_code!==code)},...(created?[]:[ro('manager_chain','Chuỗi quản lý (gần → xa)',{span:2})])]},
    {id:'concurrent',tab:'work',title:'Công việc kiêm nhiệm',slot:'concurrent',fields:[{key:'concurrent_jobs',label:'Kiêm nhiệm',type:'multiselect',visible:false}]},
    {id:'p3',tab:'work',title:'3P · Công đoạn – Vị trí – Bậc (catalog Mock)',columns:3,fields:[{key:'p3_stage',label:'Công đoạn',type:'select',options:O.p3Stages()},
     {key:'p3_position',label:'Vị trí',type:'select',options:r=>O.p3Positions(r.p3_stage),disabled:(r,c)=>c?.mode!=='view'&&!r.p3_stage},{key:'p3_level',label:'Bậc',type:'select',options:levels,disabled:(r,c)=>c?.mode!=='view'&&!r.p3_position}]},
    {id:'note',tab:'work',title:'Ghi chú',fields:[{key:'note_demo',label:'Ghi chú',type:'textarea',maxLength:1000,span:2}]},
    {id:'health',tab:'health',title:'Hồ sơ sức khỏe (quyền riêng)',columns:3,fields:[{key:'health_class',label:'Phân loại sức khỏe',type:'select',options:['Loại I','Loại II','Loại III','Loại IV','Loại V']},{key:'health_checkup',label:'Ngày khám gần nhất',type:'date'},{key:'health_note',label:'Ghi chú sức khỏe',type:'textarea',maxLength:1000,span:2}]},
    {id:'contracts',tab:'contracts',title:'Hợp đồng',slot:'contracts'},{id:'salary',tab:'contracts',title:'Lịch sử lương',visible:()=>access.salary,slot:'salary'},
    {id:'shift',tab:'shift',title:'Lịch làm việc & Ca (nguồn Chấm công)',columns:3,fields:[ro('shift_label','Ca hiện tại'),ro('shift_source','Nguồn ca'),ro('shift_main','Ca chính')]},
    {id:'transfers',tab:'shift',title:'Điều chuyển ca',slot:'transfers'},{id:'operations',tab:'shift',title:'Lịch sử công việc / Vận hành',slot:'operations'},
    {id:'history',tab:'history',title:'Lịch sử hồ sơ (audit, bất biến)',slot:'history'}],
   calculate:r=>{const out={};const places=O.places(),prov=places.find(p=>p.value===r.addr_province),dist=prov?.children.find(d=>d.value===r.addr_district);
    if(r.addr_district&&!dist)out.addr_district='';if(r.addr_ward&&!(dist?.children||[]).some(w=>w.value===r.addr_ward))out.addr_ward='';
    if(r.p3_position&&!O.p3Positions(r.p3_stage).includes(r.p3_position)){out.p3_position='';out.p3_level='';}
    const dep=(window.SEVAGO_PERMISSION_DATA?.DEPARTMENTS||[]).find(d=>d.name===r.department);if(dep)out.division=dep.division;return out;},
   validate:r=>H.validateProfile(r,mode,code),
   slots:{
    dependents:linesSlot({key:'dependents',title:'Người thân',empty:'Chưa có người thân',columns:[T('name','Họ tên',200),T('relationship','Quan hệ',120),DT('birth_date','Ngày sinh'),T('tax_label','Giảm trừ gia cảnh',150),DT('start_date','Từ ngày')],
     source:r=>(r.dependents||[]).map(d=>({...d,tax_label:d.tax_dependent?'Có':'Không'})),
     fields:[{key:'name',label:'Họ tên',type:'text',required:true,maxLength:120},{key:'relationship',label:'Quan hệ',type:'select',required:true,options:['Con','Vợ','Chồng','Bố','Mẹ','Khác']},{key:'birth_date',label:'Ngày sinh',type:'date',required:true},{key:'tax_dependent',label:'Giảm trừ gia cảnh',type:'switch'},{key:'start_date',label:'Giảm trừ từ ngày',type:'date',visible:r=>Boolean(r.tax_dependent),required:r=>Boolean(r.tax_dependent)}]}),
    education:linesSlot({key:'education',title:'Học vấn',empty:'Chưa có dữ liệu học vấn',columns:[T('school','Trường / Đơn vị đào tạo',240),T('degree','Trình độ',150),T('major','Chuyên ngành',180),T('year','Năm tốt nghiệp',130)],
     fields:[{key:'school',label:'Trường / Đơn vị đào tạo',type:'text',required:true,maxLength:200},{key:'degree',label:'Trình độ',type:'select',required:true,options:['THPT','Trung cấp','Cao đẳng','Đại học','Sau đại học','Chứng chỉ']},{key:'major',label:'Chuyên ngành',type:'text',maxLength:120},{key:'year',label:'Năm tốt nghiệp',type:'text',maxLength:4,pattern:'^(19|20)\\d{2}$',patternMessage:'Năm gồm 4 chữ số.'}]}),
    work_history:linesSlot({key:'work_history',title:'Quá trình công tác',empty:'Chưa có quá trình công tác',columns:[T('company','Đơn vị',220),T('position','Vị trí',180),DT('from','Từ ngày'),DT('to','Đến ngày')],
     fields:[{key:'company',label:'Đơn vị',type:'text',required:true,maxLength:200},{key:'position',label:'Vị trí',type:'text',required:true,maxLength:120},{key:'from',label:'Từ ngày',type:'date',required:true},{key:'to',label:'Đến ngày',type:'date',validateWith:(v,x)=>v&&x.from&&v<x.from?'Đến ngày phải sau Từ ngày.':''}]}),
    concurrent:linesSlot({key:'concurrent_jobs',title:'Công việc kiêm nhiệm',empty:'Không có công việc kiêm nhiệm',columns:[T('title_label','Chức danh kiêm nhiệm',260),T('department','Phòng ban',220),DT('from','Từ ngày'),DT('to','Đến ngày')],
     source:r=>(r.concurrent_jobs||[]).map(j=>({...j,title_label:O.titles().find(t=>t.value===j.title_id)?.label||j.title_id})),
     fields:[{key:'title_id',label:'Chức danh kiêm nhiệm',type:'select',required:true,options:O.titles()},{key:'department',label:'Phòng ban',type:'select',required:true,options:O.departments()},{key:'from',label:'Từ ngày',type:'date',required:true},{key:'to',label:'Đến ngày',type:'date',validateWith:(v,x)=>v&&x.from&&v<x.from?'Đến ngày phải sau Từ ngày.':''}]}),
    contracts:tableSlot({key:'contracts',columns:CONTRACT_COLS,empty:'Chưa có hợp đồng trong phạm vi được xem',rows:()=>H.employeeContracts(code),note:()=>'Tất cả hợp đồng theo quyền, kể cả nhiều HĐ đang hiệu lực ở các pháp nhân; HĐ vô thời hạn hiển thị “—”. Cùng nguồn với Quản lý hợp đồng.',
     rowActions:()=>[{id:'open',label:'Mở trong Quản lý hợp đồng',icon:'open_in_new',run:r=>ctx.openContract(r.id)}]}),
    salary:tableSlot({key:'salary',columns:DECISION_COLS,empty:'Chưa có quyết định lương',rows:()=>H.decisions(code),note:()=>'Số liệu lương là Mock (amount_is_mock); không tính bảng lương production.'}),
    transfers:tableSlot({key:'transfers',columns:[T('id','Mã lệnh',110),T('type_label','Loại',150),T('shift_code','Ca mới',110),DT('effective_start_date','Từ ngày'),DT('effective_end_date','Đến ngày'),T('status_label','Trạng thái',140),T('reason_note','Lý do',260)],
     empty:'Chưa có điều chuyển ca',rows:()=>{const s=H.shiftInfo(code);if(!s.known)throw Error('Nhân sự chưa có trong dữ liệu Chấm công (Missing mapping) — không hiển thị ca, không tự tạo dữ liệu ca.');return s.transfers.map(t=>({...t,type_label:t.transfer_type==='TEMPORARY'?'Ca tạm':'Ca chính',end_label:t.effective_end_date?dmy(t.effective_end_date):'—'}));},
     actions:()=>H.demo.can('edit')?[{id:'transfer',label:'Lập điều chuyển ca',icon:'swap_horiz',run:()=>ctx.transfer()}]:[]}),
    operations:tableSlot({key:'operations',columns:[T('id','Mã',170),T('type','Loại',170),T('status','Trạng thái',120),DT('effective_date','Ngày hiệu lực'),{key:'by',label:'Người thực hiện',type:'person',width:200},T('summary','Nội dung',300),T('source','Nguồn',110)],
     empty:'Chưa có lịch sử vận hành',rows:()=>H.operations(code),rowActions:()=>[{id:'compare',label:'So sánh trước / sau',icon:'swap_horiz',run:r=>ctx.compare(r)}]}),
    history:tableSlot({key:'history',columns:[{key:'at',label:'Thời gian',type:'datetime',width:160},{key:'by',label:'Người thực hiện',type:'person',width:200},T('action','Thao tác',190),T('label','Trường',190),T('old','Giá trị cũ',220),T('new','Giá trị mới',240)],maxHeight:420,
     empty:'Chưa có lịch sử thay đổi',rows:()=>H.audit(code).flatMap(ev=>(ev.changes.length?ev.changes:[{label:ev.hidden?'('+ev.hidden+' trường ngoài quyền xem)':'—',old:'',new:''}]).map((c,i)=>({id:ev.id+'-'+i,at:ev.at,by:ev.by,action:ev.action,label:c.label,old:c.old,new:c.new}))),
     note:()=>'Mỗi lần lưu ghi một sự kiện; giá trị bảo mật được che; chỉ hiện trường trong quyền xem. (Expandable rows sẽ dùng khi Hierarchy Table được nghiệm thu.)'})}};}
 function profileValue(p){const s=p.shift||{};return {...p,full_name:p.full_name,official_date_view:p.official_date?dmy(p.official_date):'—',manager_chain:(p.managers||[]).map(m=>m.code+' · '+m.name+(m.via?' ('+m.via+')':'')).join(' → ')||'—',
  shift_label:s.label,shift_source:s.known?(s.source||'—')+(s.ref?' · '+s.ref:''):'Missing mapping',shift_main:s.main||'—',shift_known:Boolean(s.known),dependents:p.dependents||[]};}
 function profileRecord(section,{code,mode:initialMode,onClose,prefill,ctx}){
  const H=D();let rec=null,mode=initialMode,current=code,origin=initialMode;
  const access=()=>current?H.demo.fieldAccess(current):{personal:true,pii:H.demo.can('pii'),health:false,contracts:false,salary:false};
  const actions={convert:()=>ctx.convert(current),transfer:()=>ctx.transfer(current),offboard:()=>ctx.offboard(current),openContract:id=>ctx.openContract(id),compare:r=>ctx.compare(r)};
  function open(next){rec?.destroy();mode=next;section.dataset.hrmMode=mode;let value=null,error=null;
   if(mode==='create')value={...SEVAGO_RECORD.defaults(profileSchema(null,'create',access(),actions)),employee_code:H.nextCode(),employment_type:'Thử việc',join_date:H.clock.today(),legal_entity:'PN-HCM',...(prefill||{})};
   else try{value=profileValue(H.get(current));}catch(e){error=e;}
   const schema=profileSchema(current,mode,access(),actions),can=p=>H.demo.can(p);
   rec=SEVAGO_RECORD.create({section,schema,record:value||{},mode:value?mode:'view',
    permissions:{read:can('view'),create:can('create'),update:can('edit')&&H.demo.inScope(current||''),delete:can('delete'),duplicate:false,hidden:['duplicate',...(can('delete')?[]:['delete']),...(can('edit')?[]:['update'])]},
    onBack:async({unsaved})=>{if(unsaved&&!await MD().unsaved({title:'Bỏ thay đổi chưa lưu?',message:mode==='create'?'Hồ sơ đang nhập sẽ không được tạo.':'Các thay đổi của hồ sơ '+current+' sẽ bị bỏ.'}))return;if(mode==='edit'&&origin==='view')open('view');else onClose();},
    onEdit:()=>open('edit'),onDelete:()=>ctx.remove(current),
    onSave:async draft=>{const saved=mode==='create'?await H.createProfile(draft):await H.updateProfile(current,draft);current=saved.employee_code;section.dataset.recordId=current;toast(mode==='create'?'Đã tạo hồ sơ '+current+' (Demo).':'Đã lưu hồ sơ '+current+' (Demo).');
     setTimeout(()=>open('view'));return profileValue(saved);}});
   if(error)rec.setState(error.status===403?'permission':'not-found',msg(error));}
  open(initialMode);
  return {isDirty:()=>Boolean(rec?.isDirty()),reopen(){rec?.resume?.();},refresh(){if(rec&&!rec.isDirty()&&mode==='view')open('view');},suspend(){rec?.close?.();},snapshot:()=>rec?{code:current,mode,dirty:rec.isDirty(),record:rec.snapshot()}:null,get code(){return current;},destroy(){rec?.destroy();rec=null;}};}

 /* ---------- Shared process dialogs (profile list + detail) ---------- */
 const processes={
  async convert(code){const H=D(),plan=H.conversionPlan(code);if(!plan?.eligible)return toast('Chỉ nhân sự đang Thử việc mới chuyển chính thức.','error');
   const v=await MD().form({title:'Chuyển chính thức · '+code,description:'HĐ hiện tại: '+(plan.current?plan.current.contract_no+' · '+plan.current.type+' · hết hạn '+dmy(plan.current.end_date):'không có HĐ chính đang hiệu lực')+'. Quỹ phép: chưa có service Phép trong repo — không cộng phép ('+NEEDS_BA+').',
    fields:[{key:'contract_id',label:'Hợp đồng chính sau chuyển',type:'select',required:true,options:plan.candidates,help:plan.candidates.length?'HĐ kế tiếp đã lập (Chờ ký / Chưa hiệu lực).':'Chưa có HĐ kế tiếp: tạo HĐ trong Quản lý hợp đồng trước.'},
     {key:'effective_date',label:'Ngày hiệu lực chính thức',type:'date',required:true},{key:'note',label:'Ghi chú',type:'textarea',maxLength:500}],values:{effective_date:plan.defaultDate,contract_id:plan.candidates[0]?.value||''},saveLabel:'Xác nhận chuyển chính thức',
    onSave:x=>H.convertOfficial(code,x)});if(v)toast('Đã chuyển chính thức '+code+' (mô phỏng).');},
  async transfer(code){const H=D();let info;try{info=H.shiftInfo(code);}catch(e){return toast(msg(e),'error');}if(!info.known)return toast('Nhân sự chưa có trong dữ liệu Chấm công (Missing mapping).','error');
   const p=H.get(code);const v=await MD().form({title:'Lập điều chuyển ca · '+code,presentation:'drawer',description:'Ghi qua engine Chấm công (ưu tiên Ca tạm → Phân ca → Ca chính, kiểm tra trùng và hoán đổi ca giữ nguyên). Ca tạm không ghi đè ca chính.',
    sections:[{title:'Nhân sự (khóa)',fields:[{key:'who',label:'Nhân sự',type:'text',readOnly:true},{key:'dept',label:'Phòng ban',type:'text',readOnly:true},{key:'main',label:'Ca chính',type:'text',readOnly:true}]},
     {title:'Điều chuyển',fields:[{key:'transfer_type',label:'Loại điều chuyển',type:'radio',required:true,options:[{value:'TEMPORARY',label:'Ca tạm'},{value:'PERMANENT',label:'Ca chính (dài hạn)'}]},
      {key:'effective_start_date',label:'Từ ngày',type:'date',required:true},{key:'effective_end_date',label:'Đến ngày',type:'date',visible:r=>r.transfer_type==='TEMPORARY',required:r=>r.transfer_type==='TEMPORARY'},
      {key:'shift_code',label:'Ca mới',type:'select',required:true,options:info.shifts},{key:'reason_note',label:'Lý do',type:'textarea',required:true,minLength:10,maxLength:500}]}],
    values:{who:code+' · '+p.full_name,dept:p.department,main:info.main||'—',transfer_type:'TEMPORARY',effective_start_date:H.clock.today()},saveLabel:'Lưu điều chuyển',
    onSave:async x=>{try{return H.transfer(code,x);}catch(e){if(e.overlap&&await MD().confirm({title:'Trùng ca tạm đang áp dụng',message:msg(e)+' Ghi đè theo quy tắc Chấm công?',confirmLabel:'Ghi đè'}))return H.transfer(code,{...x,overwrite:true});throw e;}}});
   if(v){toast('Đã lập điều chuyển ca cho '+code+' (Chấm công Mock).');for(const w of v.warnings||[])toast(String(w.text||w),'info');}},
  async compare(r){await MD().detail({title:'So sánh trước / sau · '+r.id,description:r.type+' · '+(r.source||''),sections:[{title:'Trước',fields:[{key:'b',label:'Giá trị',type:'readonly'}]},{title:'Sau',fields:[{key:'a',label:'Giá trị',type:'readonly'}]}],
   record:{b:r.before?Object.entries(r.before).map(([k,v])=>k+': '+v).join(' · '):'Seed không có dữ liệu trước thay đổi',a:r.after?Object.entries(r.after).map(([k,v])=>k+': '+v).join(' · '):r.summary||'—'}});}};

 /* ---------- Danh sách nhân sự (+ Nhân viên đã xóa) ---------- */
 const PROFILE_COLS=[P('person','Nhân sự',260),DT('join_date','Ngày vào làm'),S('employment_type','Tình trạng',TYPE_TAGS,130),T('shift','Ca',200),DT('birth_date','Ngày sinh'),T('internal_phone','SĐT nội bộ 1',130),
  S('employment_status','Trạng thái',WORK_TAGS,160),S('account_status','Trạng thái tài khoản',ACC_TAGS,180),T('legal_entity','Pháp nhân',190),T('division','Khối',150),{key:'department',label:'Phòng ban',type:'select',width:210},T('section','Bộ phận',150),T('team','Nhóm / Tổ',140),{key:'title',label:'Chức vụ',type:'select',width:200},
  {key:'managers',label:'Quản lý trực tiếp (gần → xa)',type:'multiselect',width:300},{key:'gender',label:'Giới tính',type:'select',width:110,options:['Nam','Nữ','Khác']},{key:'role',label:'Vai trò (Admin)',type:'multiselect',width:220},T('code','MSNV',110)];
 /* Page Configuration of the optional List Overview Panel, per page of this module. Default Disabled; switch
    `enabled` off to return the page to the plain Master Table (no other change needed). */
 const HRM_PAGE_CONFIG=Object.freeze({
  'hr-profiles':{listOverview:{enabled:true,approval:'Yêu cầu triển khai List Overview Panel 2026-12-25 (áp dụng Nhân sự › Danh sách nhân sự) · chờ Product Design nghiệm thu giao diện'}},
  'hr-contracts':{listOverview:{enabled:false,approval:null}},
  'hr-offboarding':{listOverview:{enabled:false,approval:null}}});
 /* List Overview Panel config for Danh sách nhân sự. Statistics scope = H.list() (role scope; deleted profiles excluded,
    they live in the Nhân viên đã xóa tab). Conditions use the real row fields / values of SEVAGO_HRM_DATA.row(). */
 function profileOverview(H){const WORK={field:'employment_status',op:'eq',value:'Đang làm việc'};
  const ofWorking=(n,st)=>{const w=st.counts.working||0;return w?(Math.round(n/w*1000)/10).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})+'% đang làm':'';};
  // Page Configuration (Optional Component Governance): enabled only for this module + page.
  return {enabled:HRM_PAGE_CONFIG['hr-profiles'].listOverview.enabled,approval:HRM_PAGE_CONFIG['hr-profiles'].listOverview.approval,id:'hr-profiles',title:'Tổng quan nhân sự',userId:'hrm-demo-user',moduleId:'people',pageId:'hr-profiles',unit:'nhân sự',totalLabel:'Tổng nhân sự',
   cards:[{id:'working',label:'Đang làm việc',tone:'success',filter:[WORK]},
    {id:'official',label:'Chính thức',tone:'brand',filter:[WORK,{field:'employment_type',op:'eq',value:'Chính thức'}],hint:ofWorking,description:'Nhóm con của Đang làm việc'},
    {id:'probation',label:'Thử việc',tone:'info',filter:[WORK,{field:'employment_type',op:'eq',value:'Thử việc'}],hint:ofWorking,description:'Nhóm con của Đang làm việc'},
    {id:'leave',label:'Nghỉ chế độ',tone:'warning',filter:[{field:'employment_status',op:'eq',value:'Nghỉ chế độ'}]},
    {id:'unpaid',label:'Nghỉ không lương',tone:'neutral',filter:[{field:'employment_status',op:'eq',value:'Nghỉ không lương'}]},
    {id:'resigned',label:'Đã nghỉ việc',tone:'danger',filter:[{field:'employment_status',op:'eq',value:'Nghỉ việc'}]}],
   groupBy:[{key:'gender',label:'Giới tính',field:'gender',order:H.GENDER,colors:{'Nam':'#2970ff','Nữ':'#ee46bc','Khác':'#7a5af8'}},
    {key:'department',label:'Phòng ban',field:'department'},
    {key:'type',label:'Loại nhân sự',field:'employment_type',order:H.EMPLOYMENT_TYPE,colors:{'Chính thức':'#07554b','Thử việc':'#2970ff'}},
    {key:'status',label:'Trạng thái làm việc',field:'employment_status',order:H.EMPLOYMENT_STATUS,colors:{'Đang làm việc':'#027a48','Nghỉ chế độ':'#f79009','Nghỉ không lương':'#737676','Nghỉ việc':'#b42318'}}],
   defaultGroupBy:'gender'};}
 function profilesPage(section,{navigate}){const H=D();let ws=null;
  const open=(code,mode)=>{section.dataset.recordId=code||'';return ws.openDetail(host=>profileRecord(host,{code,mode,ctx,onClose:()=>ws.closeDetail(),prefill:open.prefill}));};
  const ctx={...processes,convert:c=>processes.convert(c),transfer:c=>processes.transfer(c),offboard:c=>navigate('offboarding',{create:c}),openContract:id=>navigate('contracts',{contract:id}),remove:c=>remove(c)};
  async function remove(code){const block=H.deleteBlock(code);if(block)return MD().confirm({title:'Không thể xóa '+code,message:block,confirmLabel:'Đã hiểu'});
   const r=await MD().confirm({title:'Xóa mềm hồ sơ '+code+'?',message:'Hồ sơ chuyển sang tab Nhân viên đã xóa, khôi phục được trong 30 ngày. Không dùng để nghỉ việc.',danger:true,confirmLabel:'Xóa',reason:{label:'Lý do xóa (nhập sai)',required:true}});if(!r)return;
   try{await H.deleteProfile(code,r.reason);toast('Đã xóa mềm hồ sơ '+code+'.');if(ws.editor)ws.closeDetail();}catch(e){toast(msg(e),'error');}}
  async function restore(row){const r=await MD().confirm({title:'Khôi phục hồ sơ '+row.code+'?',message:'Kiểm tra trùng MSNV / email công ty trước khi khôi phục.',confirmLabel:'Khôi phục'});if(!r)return;try{await H.restoreDeleted(row.id);toast('Đã khôi phục '+row.code+'.');}catch(e){toast(msg(e),'error');}}
  async function exportDialog(){if(!H.demo.can('export'))return toast('403 · Không có quyền xuất Excel.','error');const now=H.clock.today().slice(0,7);
   const groups=H.EXPORT_GROUPS.filter(g=>g.value!=='basic').map(g=>({value:g.value,label:g.label+(H.demo.can(g.perm)?'':' (không có quyền)'),disabled:!H.demo.can(g.perm)}));
   const v=await MD().form({title:'Xuất Excel hồ sơ nhân sự',size:'L',description:'Xuất toàn bộ bản ghi khớp bộ lọc của hộp thoại (không phụ thuộc trang hiện tại), theo phạm vi vai trò. Kỳ MM/YYYY: nhân sự có thời gian làm việc giao với kỳ ('+NEEDS_BA+'; US-2/US-3 mâu thuẫn — ưu tiên US-3).',
    sections:[{title:'Kỳ và bộ lọc (độc lập với danh sách)',fields:[{key:'from',label:'Kỳ từ',type:'month',required:true},{key:'to',label:'Kỳ đến',type:'month',required:true},{key:'departments',label:'Phòng ban',type:'multiselect',options:H.options.departments().map(o=>o.value)},{key:'status',label:'Trạng thái làm việc',type:'select',options:H.EMPLOYMENT_STATUS}]},
     {title:'Nhóm trường',fields:[{key:'basic',label:'Luôn xuất',type:'checkbox',onLabel:'MSNV, Họ và tên và thông tin cơ bản (khóa)',readOnly:true},{key:'groups',label:'Nhóm trường bổ sung',type:'checkboxgroup',options:groups},{key:'dependents',label:'Người thân',type:'checkbox',onLabel:'Xuất người thân thành file riêng',disabled:!H.demo.can('pii')}]}],
    values:{from:now,to:now,basic:true,groups:['work'],departments:[],status:'',dependents:false},saveLabel:'Xuất Excel',
    onSave:x=>{const out=H.exportData({...x,groups:(x.groups||[]).filter(g=>groups.find(o=>o.value===g&&!o.disabled))});if(!out.rows.length)throw Object.assign(Error('Không có nhân sự khớp kỳ và bộ lọc.'),{fields:{}});
     const stamp=x.from.replace('-','')+'_'+x.to.replace('-','');SEVAGO_BAG_EXPORT.download(out.rows,out.cols,{filename:'SEVAGO_NhanSu_HoSo_'+stamp+'.xlsx',sheetName:'Hồ sơ nhân sự'});
     if(out.dependents)SEVAGO_BAG_EXPORT.download(out.dependents,out.dependentCols,{filename:'SEVAGO_NhanSu_NguoiThan_'+stamp+'.xlsx',sheetName:'Người thân'});return out;}});
   if(v)toast('Đã xuất '+fmt(v.rows.length)+' hồ sơ'+(v.dependents?' và '+fmt(v.dependents.length)+' người thân (file riêng)':'')+'.');}
  ws=workspace(section,{pageId:'profiles',title:'Danh sách nhân sự',
   actions:[{id:'create',label:'Thêm nhân sự',icon:'plus',primary:true,shortcut:'F2',perm:'create',views:['list'],priority:100,run:()=>{open.prefill=null;open(null,'create');}},{id:'export',label:'Xuất Excel',icon:'download',perm:'export',views:['list'],priority:60,run:()=>exportDialog()}],
   views:[{key:'list',label:'Danh sách nhân sự',columns:PROFILE_COLS,pinned:['person'],hidden:['legal_entity','section','team','gender','role','code'],search:'Tìm MSNV hoặc họ tên...',toolIds:['refresh'],
     rows_fn:()=>H.list(),overview:()=>profileOverview(H),open:r=>r.id.startsWith('SYN-')?toast('Bản ghi Synthetic Mock (stress) không có hồ sơ chi tiết.','info'):open(r.id,'view'),
     quickFilters:[{key:'status',field:'employment_status',options:H.EMPLOYMENT_STATUS,allLabel:'Tất cả trạng thái',title:'Trạng thái',getValue:api=>api.snapshot().config.filters.find(f=>f.field==='employment_status'&&f.op==='eq')?.value||'',onChange(value,api){const filters=api.snapshot().config.filters.filter(f=>!(f.field==='employment_status'&&f.op==='eq'));if(value)filters.push({field:'employment_status',op:'eq',value});api.configure({filters});}}],
     rowActions:()=>({maxPrimary:2,items:[{id:'open',label:'Xem hồ sơ',icon:'eye'},{id:'edit',label:'Chỉnh sửa',icon:'edit',visible:()=>H.demo.can('edit'),disabled:r=>r.id.startsWith('SYN-')?'Synthetic Mock':false,run:r=>open(r.id,'edit')},
      {id:'convert',label:'Chuyển chính thức',icon:'check_circle',visible:()=>H.demo.can('convert'),disabled:r=>r.employment_type!=='Thử việc'?'Chỉ áp dụng cho nhân sự Thử việc.':false,run:r=>processes.convert(r.id)},
      {id:'transfer',label:'Lập điều chuyển ca',icon:'swap_horiz',visible:()=>H.demo.can('edit'),disabled:r=>/^Chưa có trong Chấm công|^Synthetic/.test(r.shift)?'Nhân sự chưa có trong dữ liệu Chấm công (Missing mapping).':false,run:r=>processes.transfer(r.id)},
      {id:'offboard',label:'Khai báo nghỉ việc',icon:'user_minus',visible:()=>H.demo.can('offboardingWrite'),disabled:r=>r.employment_status==='Nghỉ việc'?'Nhân sự đã nghỉ việc.':false,run:r=>navigate('offboarding',{create:r.id})},
      {id:'delete',label:'Xóa',icon:'delete',destructive:true,visible:()=>H.demo.can('delete'),disabled:r=>H.deleteBlock(r.id)||false,run:r=>remove(r.id)}]})},
    {key:'deleted',label:'Nhân viên đã xóa',perm:'deleted',visible:()=>H.demo.can('deleted'),columns:[{key:'deleted_by',label:'Người thao tác',type:'person',width:220},DT('deleted_at','Ngày xóa'),P('person','Nhân sự',260),T('role','Vai trò',170),{key:'days',label:'Số ngày đã xóa',type:'number',width:140,numberFormat:{preset:'INTEGER'}},T('restore','Khôi phục',320),T('note','Ghi chú',240)],
     pinned:['person'],search:'Tìm MSNV hoặc họ tên...',rows_fn:()=>H.deletedRows(),open:r=>MD().detail({title:'Hồ sơ đã xóa · '+r.code,record:r,fields:[{key:'code',label:'MSNV',type:'readonly'},{key:'deleted_at',label:'Ngày xóa',type:'date'},{key:'restore',label:'Khôi phục',type:'readonly',span:2}]}),
     rowActions:()=>({maxPrimary:2,items:[{id:'open',label:'Xem',icon:'eye'},{id:'restore',label:'Khôi phục',icon:'undo',disabled:r=>r.restore==='Có thể khôi phục'?false:r.restore,run:r=>restore(r)},
      {id:'purge',label:'Xóa vĩnh viễn',icon:'delete',destructive:true,disabled:()=>'Chính sách xóa vĩnh viễn / lưu trữ chưa chốt ('+NEEDS_BA+'). Demo không xóa dữ liệu.',run:()=>{}}]})}]});
  return Object.assign(ws,{open:(code,mode='view',prefill)=>{open.prefill=prefill||null;return open(code,mode);},exportDialog,remove,restore});}

 /* ---------- Quản lý hợp đồng (+ Phụ lục, Quyết định lương) ---------- */
 function contractsPage(section,{navigate}){const H=D();let ws=null,windowDays=30;
  const CT_COLS=[T('contract_no','Số HĐ',200,{link:'record'}),P('person','Nhân sự',250),T('type','Loại HĐ',210),{key:'legal_entity',label:'Pháp nhân ký',type:'select',width:200},T('primary','HĐ chính',110),T('concurrent','Kiêm nhiệm',120),S('status','Trạng thái',CT_TAGS,140),
   DT('sign_date','Ngày ký'),DT('start_date','Hiệu lực từ'),DT('end_date','Ngày hết hạn'),{key:'days_left',label:'Còn lại (ngày)',type:'number',width:130,numberFormat:{preset:'INTEGER'}},{key:'department',label:'Phòng ban',type:'select',width:200},T('division','Khối',150),
   {key:'created_by',label:'Người tạo',type:'createdby',width:200},{key:'created_at',label:'Ngày tạo',type:'datetime',width:160},T('note','Ghi chú',220),T('bhxh','Đóng BHXH',110),T('tax_relief','Giảm trừ',100)];
  const filterContracts=(rows,k)=>{const t=H.clock.today();if(k==='active')return rows.filter(r=>r.status_code==='ACTIVE');if(k==='expiring')return rows.filter(r=>r.status_code==='ACTIVE'&&r.days_left!=null&&r.days_left>=0&&r.days_left<=windowDays);
   if(k==='expired')return rows.filter(r=>r.status_code==='EXPIRED');if(k==='pending')return rows.filter(r=>r.status_code==='PENDING_SIGNATURE');return rows;};
  const insightTabs=()=>{let i;try{i=H.insights(windowDays);}catch{return [];}return [{key:'all',label:'Tất cả '+fmt(i.total)},{key:'active',label:'Có hiệu lực '+fmt(i.active)},{key:'expiring',label:'Sắp hết hạn ≤ '+windowDays+' ngày '+fmt(i.expiring)},{key:'expired',label:'Hết hạn chưa tái ký '+fmt(i.expired)},{key:'pending',label:'Chờ ký '+fmt(i.pending)}];};
  async function openContract(id){let c;try{c=H.contract(id);}catch(e){return toast(msg(e),'error');}
   const actions=contractActions(c);const r=await MD().detail({title:'Hợp đồng '+c.contract_no,description:c.status+(c.primary==='HĐ chính'?' · HĐ chính':' · Kiêm nhiệm')+' · '+c.legal_entity,size:'L',
    sections:[{title:'Thông tin hợp đồng',columns:3,fields:[{key:'person',label:'Nhân sự',type:'person'},{key:'type',label:'Loại',type:'readonly'},{key:'legal_entity',label:'Pháp nhân ký',type:'readonly'},{key:'start_date',label:'Hiệu lực từ',type:'date'},{key:'end_view',label:'Hết hạn',type:'readonly'},{key:'sign_date',label:'Ngày ký',type:'date'},
     {key:'primary',label:'HĐ chính',type:'readonly'},{key:'bhxh',label:'Đóng BHXH',type:'readonly'},{key:'tax_relief',label:'Giảm trừ gia cảnh',type:'readonly'},{key:'note',label:'Ghi chú',type:'readonly',span:2}]},
     {title:'Phụ lục ('+c.appendices.length+')',fields:[{key:'appx',label:'Phụ lục',type:'readonly',span:2}]},...(c.decisions?[{title:'Quyết định lương (Mock)',fields:[{key:'dec',label:'Quyết định',type:'readonly',span:2}]}]:[])],
    record:{...c,end_view:c.end_date?dmy(c.end_date):'— (vô thời hạn)',appx:c.appendices.map(a=>a.appendix_no+' · '+a.status+' · '+a.changes.join('; ')).join('\n')||'Chưa có phụ lục',dec:(c.decisions||[]).map(d=>d.decision_no+' · '+fmt(d.base_salary)+' đ · '+dmy(d.effective_from)+' → '+dmy(d.effective_to)+' · '+d.status).join('\n')||'—'},
    openFull:actions.length?{label:'Thao tác…',run:()=>{}}:null});if(r==='open-full')chooseAction(c);}
  async function chooseAction(c){const list=contractActions(c);if(!list.length)return;const v=await MD().form({title:'Thao tác · '+c.contract_no,fields:[{key:'action',label:'Thao tác',type:'radio',required:true,options:list.map(a=>({value:a.id,label:a.label}))}],values:{action:list[0].id},saveLabel:'Tiếp tục',onSave:x=>x});if(v)list.find(a=>a.id===v.action)?.run(c);}
  const canW=()=>H.demo.can('contractWrite');
  function contractActions(c){const out=[];if(!canW())return out;const st=c.status_code;
   if(st==='PENDING_SIGNATURE')out.push({id:'sign',label:'Xác nhận đã ký (Demo)',run:r=>act(()=>H.signContract(r.id),'Đã xác nhận ký '+r.contract_no+'.')},{id:'cancel',label:'Hủy hợp đồng chờ ký',run:r=>cancel(r)});
   if(st==='ACTIVE'){if(r0(c).primary!=='HĐ chính')out.push({id:'primary',label:'Đặt làm HĐ chính',run:r=>primary(r)});out.push({id:'appendix',label:'Tạo phụ lục',run:r=>appendix(r)},{id:'terminate',label:'Chấm dứt hợp đồng',run:r=>terminate(r)});}
   return out;}
  const r0=c=>c;
  async function act(fn,ok){try{await fn();toast(ok);}catch(e){toast(msg(e),'error');}}
  async function cancel(r){const x=await MD().confirm({title:'Hủy hợp đồng '+r.contract_no+'?',message:'Hợp đồng và quyết định lương Chờ ký đi kèm chuyển sang Đã hủy. Lịch sử được giữ.',danger:true,confirmLabel:'Hủy hợp đồng',reason:{label:'Lý do hủy',required:true}});if(x)act(()=>H.cancelContract(r.id,x.reason),'Đã hủy '+r.contract_no+'.');}
  async function primary(r){const x=await MD().confirm({title:'Đặt '+r.contract_no+' làm HĐ chính?',message:'HĐ chính hiện tại của '+r.employee_code+' sẽ chuyển thành kiêm nhiệm. Cần quyền trên cả hai pháp nhân; thao tác được ghi audit.',confirmLabel:'Đổi HĐ chính'});if(x)act(()=>H.setPrimary(r.id),'Đã đổi HĐ chính sang '+r.contract_no+'.');}
  async function terminate(r){const plan=H.terminatePlan(r.id);if(plan.last){const go=await MD().confirm({title:'Không chấm dứt tại đây',message:'Đây là hợp đồng đang hiệu lực cuối cùng của '+r.employee_code+'. Chấm dứt thực hiện qua Quản trị nghỉ việc; hệ thống không tự khóa tài khoản.',confirmLabel:'Mở Quản trị nghỉ việc'});if(go)navigate('offboarding',{create:r.employee_code});return;}
   const v=await MD().form({title:'Chấm dứt '+r.contract_no,description:'HĐ phụ chấm dứt không khóa tài khoản. '+(plan.needSuccessor?'Đây là HĐ chính: chọn HĐ kế nhiệm làm HĐ chính.':''),fields:[{key:'date',label:'Ngày chấm dứt',type:'date',required:true},{key:'reason',label:'Lý do',type:'textarea',required:true,maxLength:500},...(plan.needSuccessor?[{key:'successor',label:'HĐ chính kế nhiệm',type:'select',required:true,options:plan.successors}]:[])],
    values:{date:H.clock.today()},saveLabel:'Chấm dứt',onSave:x=>H.terminateContract(r.id,x)});if(v!==false&&v!==undefined)toast('Đã chấm dứt '+r.contract_no+' (Demo).');}
  async function appendix(r){const v=await MD().form({title:'Tạo phụ lục · '+r.contract_no,size:'L',description:'HĐ gốc bất biến; pháp nhân kế thừa '+r.legal_entity+'. Chọn ít nhất một nội dung thay đổi; ngày hiệu lực nằm trong kỳ HĐ gốc. Điều chỉnh lương tạo QĐ lương liên kết (Chờ ký).',
    fields:[{key:'type',label:'Loại phụ lục',type:'select',required:true,options:['Điều chỉnh lương','Thay đổi phúc lợi','Thay đổi chức danh','Khác']},{key:'effective_date',label:'Ngày hiệu lực',type:'date',required:true},
     {key:'fields',label:'Nội dung thay đổi',type:'checkboxgroup',required:true,options:[{value:'base_salary',label:'Lương cơ bản'},{value:'allowance',label:'Phụ cấp'},{value:'title',label:'Chức danh'},{value:'note_demo',label:'Ghi chú phúc lợi'}]},
     {key:'new_base_salary',label:'Lương cơ bản mới (VND, Mock)',type:'currency',visible:x=>(x.fields||[]).includes('base_salary'),required:x=>(x.fields||[]).includes('base_salary'),min:0},{key:'new_allowance',label:'Phụ cấp mới (VND, Mock)',type:'currency',visible:x=>(x.fields||[]).includes('allowance'),required:x=>(x.fields||[]).includes('allowance'),min:0},
     {key:'new_title',label:'Chức danh mới',type:'select',options:H.options.titles().map(t=>t.label.split(' · ')[1]),visible:x=>(x.fields||[]).includes('title'),required:x=>(x.fields||[]).includes('title')},{key:'new_note_demo',label:'Ghi chú phúc lợi mới',type:'textarea',maxLength:500,visible:x=>(x.fields||[]).includes('note_demo'),required:x=>(x.fields||[]).includes('note_demo')}],
    values:{effective_date:H.clock.today(),fields:[]},saveLabel:'Tạo phụ lục',onSave:x=>H.createAppendix(r.id,x)});if(v)toast('Đã tạo '+v.appendix_no+' (Chờ ký).');}
  async function createContract(prefillCode){const people=H.options.people(p=>H.demo.inScope(p.employee_code));
   const v=await MD().form({title:'Tạo hợp đồng',size:'L',description:'Bước 1 Thông tin HĐ → bước 2 Lương & phụ cấp → bước 3 Xem trước. HĐ và QĐ lương được tạo đồng thời ở trạng thái Chờ ký (rollback nếu lỗi); áp dụng sau khi ký ngoài hệ thống.',
    sections:[{title:'1 · Thông tin hợp đồng',fields:[{key:'employee_code',label:'Nhân sự',type:'person',required:true,options:people},{key:'legal_entity',label:'Pháp nhân ký',type:'select',required:true,options:H.options.legal()},{key:'type',label:'Loại hợp đồng',type:'select',required:true,options:H.CONTRACT_TYPES},
      {key:'sign_date',label:'Ngày ký (dự kiến)',type:'date'},{key:'start_date',label:'Hiệu lực từ',type:'date',required:true},{key:'end_date',label:'Ngày hết hạn',type:'date',visible:x=>x.type!=='HĐLĐ không xác định thời hạn',required:x=>x.type!=='HĐLĐ không xác định thời hạn'},
      {key:'is_primary',label:'HĐ chính',type:'switch'},{key:'bhxh_flag',label:'Đóng BHXH theo HĐ này',type:'switch'},{key:'tax_relief_flag',label:'Giảm trừ gia cảnh theo HĐ này',type:'switch'},{key:'note',label:'Ghi chú',type:'textarea',maxLength:500}]},
     {title:'2 · Lương & phụ cấp (Mock, không thay đổi công thức lương / thuế)',fields:[{key:'base_salary',label:'Lương cơ bản (VND)',type:'currency',required:true,min:0},{key:'allowance',label:'Phụ cấp (VND)',type:'currency',min:0}]},
     {title:'3 · Xem trước',description:'Chưa có mẫu PDF hợp đồng trong repo: bản xem trước là bản Demo được dán nhãn, không phải hợp đồng ký thật.',fields:[{key:'preview',label:'Bản xem trước (Demo)',type:'textarea',readOnly:true,span:2,compute:x=>'[BẢN XEM TRƯỚC DEMO — KHÔNG PHẢI HỢP ĐỒNG THẬT]\nNhân sự: '+(x.employee_code||'…')+'\nPháp nhân: '+(H.legalName(x.legal_entity)||'…')+'\nLoại: '+(x.type||'…')+'\nHiệu lực: '+dmy(x.start_date)+' → '+(x.type==='HĐLĐ không xác định thời hạn'?'—':dmy(x.end_date))+'\nLương cơ bản: '+(x.base_salary!=null&&x.base_salary!==''?fmt(x.base_salary)+' đ':'…')}]}],
    values:{employee_code:prefillCode||'',legal_entity:prefillCode?H.get(prefillCode).legal_entity:'',type:'HĐLĐ xác định thời hạn',start_date:H.clock.today(),is_primary:true,bhxh_flag:true,tax_relief_flag:true,allowance:0},saveLabel:'Tạo hợp đồng (Chờ ký)',
    onSave:x=>H.createContract(x)});if(v)toast('Đã tạo '+v.contract_no+' và QĐ lương (Chờ ký).');}
  async function cloneDecision(r){const v=await MD().form({title:'Nhân bản quyết định lương · '+r.decision_no,description:'QĐ mới ở trạng thái Chờ ký; khi áp dụng, QĐ cũ hiệu lực đến ngày trước QĐ mới. Chặn lương âm và chồng kỳ cùng pháp nhân.',
    fields:[{key:'effective_from',label:'Hiệu lực từ',type:'date',required:true},{key:'base_salary',label:'Lương cơ bản (VND, Mock)',type:'currency',required:true,min:0},{key:'allowance',label:'Phụ cấp (VND, Mock)',type:'currency',min:0}],
    values:{base_salary:r.base_salary,allowance:r.allowance||0},saveLabel:'Tạo quyết định',onSave:x=>H.cloneDecision(r.id,x)});if(v)toast('Đã tạo '+v.decision_no+' (Chờ ký).');}
  async function printSelected(list){await MD().data({title:'In hợp đồng (bản Demo)',description:'Mẫu in thật chưa có trong repo — danh sách xem trước, không tạo file in.',table:{schema:[T('contract_no','Số HĐ',200),P('person','Nhân sự',240),T('type','Loại',200),S('status','Trạng thái',CT_TAGS,140)],data:list,primaryKey:'id'}});}
  ws=workspace(section,{pageId:'contracts',title:'Quản lý hợp đồng',
   actions:[{id:'create-contract',label:'Tạo hợp đồng',icon:'plus',primary:true,shortcut:'F2',perm:'contractWrite',views:['contracts','no-contract'],priority:100,run:()=>H.demo.can('salaryWrite')?createContract():toast('Tạo hợp đồng cần quyền quyết định lương (rule Demo).','error')}],
   views:[{key:'contracts',label:'Hợp đồng',perm:'contracts',columns:CT_COLS,pinned:['contract_no'],hidden:['division','created_at','note','bhxh','tax_relief','sign_date'],search:'Tìm số HĐ, MSNV, họ tên...',rows_fn:()=>H.contracts(),
     secondaryTabs:insightTabs,defaultSecondary:'all',filter:filterContracts,open:r=>openContract(r.id),
     quickFilters:[{key:'status',field:'_window',options:['7','10','15','30'].map(x=>x+' ngày'),allLabel:'Cửa sổ sắp hết hạn: 30 ngày',title:'Sắp hết hạn trong',getValue:()=>windowDays===30?'':windowDays+' ngày',onChange(value){windowDays=Number(String(value||'30').split(' ')[0]);ws.reload();}}],
     selection:{copyLabel:'Sao chép số HĐ',actions:[{id:'print',label:'In hợp đồng',primary:true,enabled:()=>H.demo.can('contracts'),run:list=>printSelected(list)}]},
     rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem chi tiết',icon:'eye'},
      {id:'sign',label:'Xác nhận đã ký (Demo)',icon:'check_circle',visible:canW,disabled:r=>r.status_code!=='PENDING_SIGNATURE'?'Chỉ áp dụng cho HĐ Chờ ký.':false,run:r=>act(()=>H.signContract(r.id),'Đã xác nhận ký '+r.contract_no+'.')},
      {id:'primary',label:'Đặt làm HĐ chính',icon:'star',visible:canW,disabled:r=>r.status_code!=='ACTIVE'?'Chỉ HĐ Đang hiệu lực.':r.primary==='HĐ chính'?'Đã là HĐ chính.':false,run:r=>primary(r)},
      {id:'appendix',label:'Tạo phụ lục',icon:'file_plus',visible:canW,disabled:r=>r.status_code!=='ACTIVE'?'Chỉ từ HĐ gốc Đang hiệu lực.':false,run:r=>appendix(r)},
      {id:'terminate',label:'Chấm dứt',icon:'x_circle',destructive:true,visible:canW,disabled:r=>r.status_code!=='ACTIVE'?'Chỉ HĐ Đang hiệu lực.':false,run:r=>terminate(r)},
      {id:'cancel',label:'Hủy HĐ chờ ký',icon:'delete',destructive:true,visible:canW,disabled:r=>r.status_code!=='PENDING_SIGNATURE'?'Chỉ HĐ Chờ ký.':false,run:r=>cancel(r)},
      {id:'profile',label:'Mở hồ sơ nhân sự',icon:'person',run:r=>navigate('profiles',{open:r.employee_code})}]})},
    {key:'no-contract',label:'Chưa có HĐ',perm:'contracts',columns:[P('person','Nhân sự',260),S('employment_type','Tình trạng',TYPE_TAGS,130),S('employment_status','Trạng thái',WORK_TAGS,160),T('legal_entity','Pháp nhân',190),{key:'department',label:'Phòng ban',type:'select',width:210},T('title','Chức danh',200),DT('join_date','Ngày vào làm'),{key:'pending',label:'HĐ đang lập',type:'multiselect',width:260}],
     pinned:['person'],search:'Tìm MSNV hoặc họ tên...',rows_fn:()=>H.noContractRows(),open:r=>navigate('profiles',{open:r.id}),
     rowActions:()=>({maxPrimary:1,items:[{id:'create',label:'Tạo hợp đồng',icon:'plus',visible:canW,run:r=>createContract(r.id)},{id:'profile',label:'Mở hồ sơ',icon:'person',run:r=>navigate('profiles',{open:r.id})}]})},
    {key:'appendices',label:'Phụ lục',perm:'contracts',columns:[T('appendix_no','Số phụ lục',230),T('contract_no','HĐ gốc',190),P('person','Nhân sự',240),T('legal_entity','Pháp nhân',190),T('type','Loại',170),DT('effective_date','Hiệu lực'),S('status','Trạng thái',CT_TAGS,140),{key:'changes',label:'Nội dung thay đổi',type:'multiselect',width:320},T('decision','QĐ lương liên kết',200)],
     pinned:['appendix_no'],search:'Tìm số phụ lục, HĐ gốc...',rows_fn:()=>H.appendices(),open:r=>openContract(r.contract_no),
     rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem HĐ gốc',icon:'eye'},{id:'sign',label:'Xác nhận đã ký (Demo)',icon:'check_circle',visible:canW,disabled:r=>r.status_code!=='PENDING_SIGNATURE'?'Chỉ phụ lục Chờ ký.':false,run:r=>act(()=>H.signAppendix(r.id),'Đã xác nhận ký '+r.appendix_no+'.')}]})},
    {key:'decisions',label:'Quyết định lương',perm:'salary',columns:[T('decision_no','Số QĐ',220),P('person','Nhân sự',240),T('legal_entity','Pháp nhân',190),T('basis','Căn cứ',220),MONEY('base_salary','Lương cơ bản (Mock)'),MONEY('allowance','Phụ cấp (Mock)',140),DT('effective_from','Hiệu lực từ'),DT('effective_to','Hiệu lực đến'),S('status','Trạng thái',CT_TAGS,140),T('current','Hiện tại',100)],
     pinned:['decision_no'],search:'Tìm số QĐ, MSNV...',rows_fn:()=>H.decisions(),
     rowActions:()=>({maxPrimary:1,items:[{id:'clone',label:'Nhân bản',icon:'content_copy',visible:()=>H.demo.can('salaryWrite'),disabled:r=>['CANCELLED','PENDING_SIGNATURE'].includes(r.status_code)?'Chỉ nhân bản QĐ đã áp dụng.':false,run:r=>cloneDecision(r)},
      {id:'sign',label:'Áp dụng (đã ký, Demo)',icon:'check_circle',visible:()=>H.demo.can('salaryWrite'),disabled:r=>r.status_code!=='PENDING_SIGNATURE'?'Chỉ QĐ Chờ ký.':false,run:r=>act(()=>H.signDecision(r.id),'Đã áp dụng '+r.decision_no+'.')},
      {id:'cancel',label:'Hủy',icon:'delete',destructive:true,visible:()=>H.demo.can('salaryWrite'),disabled:r=>r.status_code!=='PENDING_SIGNATURE'?'Chỉ QĐ Chờ ký.':false,run:r=>act(()=>H.cancelDecision(r.id),'Đã hủy '+r.decision_no+'.')}]})}]});
  return Object.assign(ws,{openContract,createContract,setWindow(n){windowDays=n;ws.reload();}});}

 /* ---------- Quản trị nghỉ việc ---------- */
 function offboardingPage(section,{navigate}){const H=D();let ws=null;
  const OFF_COLS=[P('person','Nhân sự',250),T('legal_entity','Pháp nhân',180),{key:'department',label:'Đơn vị',type:'select',width:200},T('title','Chức danh',190),DT('declared_date','Ngày khai báo'),DT('resign_date','Ngày nghỉ'),{key:'type',label:'Loại',type:'select',width:150},T('reason','Lý do',220),
   DT('account_lock_date','Ngày khóa TK'),S('status','Trạng thái hồ sơ',OFF_TAGS,170),S('account_status','Trạng thái tài khoản',ACC_TAGS,180),T('handover_status','Bàn giao',140),{key:'handover_to',label:'Người nhận bàn giao',type:'person',width:220},{key:'successor',label:'Người kế nhiệm',type:'person',width:220},{key:'created_by',label:'Người lập',type:'createdby',width:200}];
  function offSchema(mode,id){const O=H.options,people=O.people(p=>H.demo.inScope(p.employee_code));
   return {id:'people-offboarding',recordType:'hrm-offboarding',label:'Hồ sơ nghỉ việc',layout:'standard',labels:{create:'Khai báo nghỉ việc',save:'Lưu thay đổi'},
    title:(m,d)=>m==='create'?'Khai báo nghỉ việc':(m==='edit'?'Chỉnh sửa · ':'')+(d.employee_code||'')+' · '+(d.person_name||''),
    actions:[{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100,disabled:r=>Boolean(r.editable),disabledReason:'Chỉ sửa lỗi nhập trong 7 ngày kể từ khai báo; hồ sơ đã hủy chỉ xem.'},
     {id:'handover',label:'Hoàn tất bàn giao',icon:'check_circle',priority:60,visible:r=>H.demo.can('offboardingWrite')&&r.handover_status!=='Hoàn tất'&&r.status!=='Đã hủy',run:()=>ctxOff.handover(id)},
     {id:'cancel',label:'Hủy (rút đơn)',icon:'undo',priority:40,visible:r=>H.demo.can('offboardingWrite')&&r.status==='Sắp nghỉ',run:()=>ctxOff.cancel(id)},
     {id:'remove',label:'Xóa (nhập sai)',icon:'delete',priority:0,visible:()=>H.demo.can('offboardingWrite'),disabled:r=>Boolean(r.editable),disabledReason:'Chỉ xóa hồ sơ nhập sai trong 7 ngày.',run:()=>ctxOff.remove(id)},
     {id:'rehire',label:'Tuyển lại (hồ sơ mới)',icon:'user_plus',priority:20,visible:r=>r.status==='Hoàn tất'&&H.demo.can('create'),run:()=>ctxOff.rehire(id)}],
    sections:[{id:'who',title:'Nhân sự',columns:3,fields:[mode==='create'?{key:'employee_code',label:'Nhân sự',type:'person',required:true,options:people.filter(o=>H.get(o.value).employment_status_view!=='Nghỉ việc')}:{key:'person_label',label:'Nhân sự',type:'readonly'},
      {key:'legal_name',label:'Pháp nhân',type:'readonly'},{key:'department',label:'Đơn vị',type:'readonly'},{key:'title',label:'Chức danh',type:'readonly'},{key:'precheck',label:'Hợp đồng đang hiệu lực (US-23)',type:'readonly',span:2}]},
     {id:'dates',title:'Mốc thời gian (ngày nghỉ và ngày khóa tài khoản là hai mốc riêng)',columns:3,fields:[{key:'declared_date',label:'Ngày khai báo',type:'date',required:true},{key:'resign_date',label:'Ngày nghỉ việc',type:'date',required:true},{key:'account_lock_date',label:'Ngày khóa tài khoản',type:'date',required:true,help:'Mô phỏng theo ngày Demo; không khóa tài khoản thật, không chạy job.'},
      ...(mode==='create'?[]:[{key:'status',label:'Trạng thái hồ sơ',type:'readonly'},{key:'account_status',label:'Trạng thái tài khoản',type:'readonly'}])]},
     {id:'reason',title:'Loại & lý do',columns:3,fields:[{key:'type',label:'Loại nghỉ việc',type:'select',required:true,options:H.OFF_TYPES,help:'Danh mục Demo · '+NEEDS_BA},{key:'reason',label:'Lý do',type:'textarea',required:true,maxLength:1000,span:2}]},
     {id:'handover',title:'Bàn giao & kế nhiệm (không cấp quyền thật)',columns:3,fields:[{key:'handover_status',label:'Tình trạng bàn giao',type:'select',options:['Chưa bàn giao','Đang bàn giao','Hoàn tất']},{key:'handover_to',label:'Người nhận bàn giao',type:'person',options:people},{key:'successor',label:'Người kế nhiệm',type:'person',options:people}]},
     ...(mode==='create'?[{id:'confirm',title:'Xác nhận',fields:[{key:'confirm_multi',label:'Đa pháp nhân',type:'checkbox',onLabel:'Đã rà soát hợp đồng ở tất cả pháp nhân (bắt buộc khi còn HĐ ở nhiều pháp nhân)'}]}]:[]),
     ...(mode==='create'?[]:[{id:'impact',title:'Tác động liên module (contract / preview)',fields:[{key:'impact',label:'Tín hiệu',type:'readonly',span:2}]},{id:'timeline',title:'Dòng thời gian & audit',slot:'timeline'}])],
    calculate:r=>{if(mode!=='create'||!r.employee_code)return {};try{const p=H.get(r.employee_code),pre=H.offPrecheck(r.employee_code);return {legal_name:p.legal_name,department:p.department,title:p.title,precheck:pre.message};}catch{return {};}},
    validate:r=>{const e={};if(mode==='create'&&r.employee_code&&H.offPrecheck(r.employee_code).multi&&!r.confirm_multi)e.confirm_multi='Xác nhận đã rà soát hợp đồng ở các pháp nhân.';return e;},
    slots:{timeline:tableSlot({key:'timeline',columns:[{key:'at',label:'Thời gian',type:'datetime',width:160},{key:'by',label:'Người thực hiện',type:'person',width:200},T('action','Thao tác',180),T('detail','Chi tiết',360)],empty:'Chưa có thao tác',rows:()=>H.offboarding(id).history.map((h,i)=>({id:String(i),...h}))})}};}
  const offValue=o=>({...o,employee_code:o.employee_code,person_name:o.person.fullName,person_label:SEVAGO_PERSON.format(o.person),legal_name:o.legal_entity,precheck:H.offPrecheck(o.employee_code).message,handover_to:o.raw.handover_to||'',successor:o.raw.successor||'',
   impact:'Chấm công: giữ nguyên OT đã duyệt, gán quản lý thủ công và dữ liệu lịch sử (chưa gửi tín hiệu giảm). Lương / BHXH / Thuế / Công đoàn: chưa có module — chỉ ở mức contract ('+NEEDS_BA+').'});
  function record(host,{id,mode:initialMode,prefill}){let rec=null,mode=initialMode,current=id,origin=initialMode;
   function open(next){rec?.destroy();mode=next;host.dataset.hrmMode=mode;let value,error=null;
    if(mode==='create'){const t=H.clock.today();value={employee_code:prefill||'',declared_date:t,resign_date:H.clock.addDays(t,30),account_lock_date:H.clock.addDays(t,31),handover_status:'Chưa bàn giao',confirm_multi:false};}
    else try{value=offValue(H.offboarding(current));}catch(e){error=e;value=null;}
    const can=p=>H.demo.can(p),schema=offSchema(mode,current);
    rec=SEVAGO_RECORD.create({section:host,schema,record:value?SEVAGO_RECORD.calculate(schema,value):{},mode:value?mode:'view',permissions:{read:can('offboarding'),create:can('offboardingWrite'),update:can('offboardingWrite'),delete:false,duplicate:false,hidden:['duplicate','delete',...(can('offboardingWrite')?[]:['update'])]},
     onBack:async({unsaved})=>{if(unsaved&&!await MD().unsaved({title:'Bỏ thay đổi chưa lưu?',message:'Thông tin nghỉ việc đang nhập sẽ không được lưu.'}))return;if(mode==='edit'&&origin==='view')open('view');else ws.closeDetail();},onEdit:()=>open('edit'),
     onSave:async d=>{const saved=mode==='create'?await H.createOffboarding(d):await H.updateOffboarding(current,d);current=saved.id;host.dataset.recordId=current;toast(mode==='create'?'Đã khai báo nghỉ việc '+saved.employee_code+' (Demo, không khóa tài khoản thật).':'Đã cập nhật hồ sơ nghỉ việc.');setTimeout(()=>open('view'));return offValue(saved);}});
    if(error)rec.setState(error.status===403?'permission':'not-found',msg(error));}
   open(initialMode);return {isDirty:()=>Boolean(rec?.isDirty()),reopen(){rec?.resume?.();},refresh(){if(rec&&!rec.isDirty()&&mode==='view')open('view');},suspend(){rec?.close?.();},snapshot:()=>rec?{id:current,mode,dirty:rec.isDirty(),record:rec.snapshot()}:null,destroy(){rec?.destroy();rec=null;}};}
  const ctxOff={async handover(id){try{await H.completeHandover(id);toast('Đã hoàn tất bàn giao.');}catch(e){toast(msg(e),'error');}},
   async cancel(id){const r=await MD().confirm({title:'Hủy hồ sơ nghỉ việc (rút đơn)?',message:'Hồ sơ chuyển sang Đã hủy; lịch sử được giữ nguyên.',danger:true,confirmLabel:'Hủy hồ sơ',reason:{label:'Lý do rút đơn',required:true}});if(!r)return;try{await H.cancelOffboarding(id,r.reason);toast('Đã hủy hồ sơ nghỉ việc.');}catch(e){toast(msg(e),'error');}},
   async remove(id){const r=await MD().confirm({title:'Xóa hồ sơ nhập sai?',message:'Khác với Hủy (rút đơn): hồ sơ bị xóa khỏi danh sách; dấu vết vẫn nằm trong lịch sử hồ sơ nhân sự.',danger:true,confirmLabel:'Xóa',reason:{label:'Lý do xóa',required:true}});if(!r)return;try{await H.removeOffboarding(id,r.reason);toast('Đã xóa hồ sơ nghỉ việc nhập sai.');ws.closeDetail();}catch(e){toast(msg(e),'error');}},
   rehire(id){const o=H.offboarding(id);navigate('profiles',{create:{full_name:o.person.fullName,note_demo:'Tuyển lại từ '+o.employee_code+' (MSNV và tài khoản mới; không khôi phục tài khoản cũ).'}});}};
  const open=(id,mode,prefill)=>{section.dataset.recordId=id||'';return ws.openDetail(host=>record(host,{id,mode,prefill}));};
  ws=workspace(section,{pageId:'offboarding',title:'Quản trị nghỉ việc',
   actions:[{id:'create-off',label:'Khai báo nghỉ việc',icon:'plus',primary:true,shortcut:'F2',perm:'offboardingWrite',priority:100,run:()=>open(null,'create')}],
   views:[{key:'list',label:'Quản trị nghỉ việc',perm:'offboarding',columns:OFF_COLS,pinned:['person'],hidden:['legal_entity','title','reason','successor','created_by'],search:'Tìm MSNV hoặc họ tên...',rows_fn:()=>H.offboardingRows(),open:r=>open(r.id,'view'),
    quickFilters:[{key:'status',field:'status',options:['Sắp nghỉ','Đã nghỉ - chờ khóa','Hoàn tất','Đã hủy'],allLabel:'Tất cả trạng thái',title:'Trạng thái hồ sơ',getValue:api=>api.snapshot().config.filters.find(f=>f.field==='status'&&f.op==='eq')?.value||'',onChange(value,api){const filters=api.snapshot().config.filters.filter(f=>!(f.field==='status'&&f.op==='eq'));if(value)filters.push({field:'status',op:'eq',value});api.configure({filters});}}],
    rowActions:()=>({maxPrimary:1,items:[{id:'open',label:'Xem chi tiết',icon:'eye'},{id:'edit',label:'Chỉnh sửa',icon:'edit',visible:()=>H.demo.can('offboardingWrite'),disabled:r=>r.editable||false,run:r=>open(r.id,'edit')},
     {id:'handover',label:'Hoàn tất bàn giao',icon:'check_circle',visible:()=>H.demo.can('offboardingWrite'),disabled:r=>r.handover_status==='Hoàn tất'?'Bàn giao đã hoàn tất.':r.status==='Đã hủy'?'Hồ sơ đã hủy.':false,run:r=>ctxOff.handover(r.id)},
     {id:'cancel',label:'Hủy (rút đơn)',icon:'undo',destructive:true,visible:()=>H.demo.can('offboardingWrite'),disabled:r=>r.status!=='Sắp nghỉ'?'Chỉ rút đơn trước ngày nghỉ.':false,run:r=>ctxOff.cancel(r.id)},
     {id:'profile',label:'Mở hồ sơ nhân sự',icon:'person',run:r=>navigate('profiles',{open:r.employee_code})}]})}]});
  return Object.assign(ws,{open,ctx:ctxOff});}

 return Object.freeze({profiles:profilesPage,contracts:contractsPage,offboarding:offboardingPage,demoControls});
})();
