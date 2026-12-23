/* HRM · 7.3.12 Lịch công chuẩn (Phase 01). One page controller over the shared Master Table,
   Master Record and Form Fields. Mock repository only: SEVAGO_ATTENDANCE_CALENDAR_DATA. */
window.SEVAGO_ATTENDANCE_CALENDAR_PAGE=Object.freeze({create({section}){
 const D=SEVAGO_ATTENDANCE_CALENDAR_DATA,F=SEVAGO_FORM_FIELDS,esc=SEVAGO_RECORD.escape,dialogs=SEVAGO_RECORD.dialogs();
 // Demo role is shared with the module (SEVAGO_ATTENDANCE_OPS, persisted); calendar keeps its own role vocabulary.
 const TO_CAL={superadmin:'superadmin',hrm:'admin',cb:'admin',lead:'manager',employee:'none',none:'none'},TO_MODULE={superadmin:'superadmin',admin:'hrm',manager:'lead',none:'none'};
 const moduleRole=()=>TO_CAL[window.SEVAGO_ATTENDANCE_OPS?.role]||'superadmin',shareRole=r=>window.SEVAGO_ATTENDANCE_OPS?.setRole(TO_MODULE[r]||'superadmin');
 const state={role:moduleRole(),unit:'PN-HN',scenario:'default'};let active=true,disposed=false,editor=null,table=null,token=0,slotErrors={},kind='create';
 section.className='sevago-config-page att-cal-page';section.dataset.pageId='standard-calendar';
 const list=document.createElement('section');list.className='att-cal-list';const detail=document.createElement('section');detail.className='att-cal-detail';detail.hidden=true;section.append(list,detail);
 const create=SEVAGO_RECORD.button('Thêm mới','add',true,{shortcut:'F2'}),controls=SEVAGO_RECORD.button('Demo Controls','settings');create.dataset.calCreate='';controls.dataset.calControls='';
 const layout=SEVAGO_UI.createDataPage({section:list,title:'Lịch công chuẩn',pageHeader:{actions:[{element:controls,priority:10},{element:create,primary:true,priority:100}]}});
 const slot=document.createElement('div');slot.className='att-cal-table';layout.slot.append(slot);const notice=document.createElement('div');notice.className='att-cal-state';notice.hidden=true;layout.slot.append(notice);
 const DAYS=D.DAYS,dayLabel=k=>DAYS.find(d=>d.key===k)?.label||k,h1=v=>v==null||v===''?'—':Number(v).toFixed(1)+'h',dmy=v=>v?v.split('-').reverse().join('/'):'—';
 const companyOptions=D.companies.map(c=>({...c})),companyLabel=id=>D.companies.find(c=>c.value===id)?.label||id;
 const announce=(text,type='success')=>SEVAGO_TOAST.show(text,{type,owner:section});

 // Permissions (frontend demo only; the service must enforce the same rules).
 const role=()=>state.role,admin=()=>role()==='admin'||role()==='superadmin';
 const can=(action,r)=>{if(!admin())return action==='read';const s=r?.status;return {read:true,create:true,update:s==='SCHEDULED',version:s==='ACTIVE',cancel:s==='SCHEDULED',deactivate:s==='ACTIVE',reactivate:s==='INACTIVE'}[action]||false};
 const visibleRows=()=>{const rows=D.list();return role()==='manager'?rows.filter(r=>r.applied_company_ids.includes(state.unit)):rows};
 const preview=r=>!r.is_rotating?'Không':'Có · '+r.rotating_days.map(d=>DAYS.find(x=>x.key===d)?.short).join(', ');
 const listRow=r=>({id:r.id,code:r.calendar_code,name:r.calendar_name,companies:r.applied_company_ids,blocks:r.target_block,version:'V'+r.version,effective:r.effective_date,status:D.label(r.status),hours:DAYS.map(d=>Number(r[d.key+'_hours']).toFixed(1)).join(' · '),total:D.total(r),rotating:preview(r),linked:D.linked(r.calendar_code).length,raw:r.status});
 const columns=[{key:'code',label:'Mã lịch',type:'text',width:120},{key:'name',label:'Tên lịch công chuẩn',type:'text',width:240},{key:'companies',label:'Pháp nhân áp dụng',type:'multiselect',width:240,options:companyOptions},{key:'blocks',label:'Khối áp dụng',type:'multiselect',width:200,options:D.blocks.map(b=>({value:b.value,label:b.label}))},{key:'version',label:'Phiên bản',type:'text',width:96},{key:'effective',label:'Ngày hiệu lực',type:'date',width:130},{key:'status',label:'Trạng thái',type:'select',width:140,options:Object.values(D.STATUS),tag:{colorMap:D.TONES}},{key:'hours',label:'Giờ chuẩn T2 → CN (h)',type:'text',width:250},{key:'total',label:'Tổng giờ tuần cơ sở (h)',type:'number',width:170,numberFormat:{decimalPlaces:1}},{key:'rotating',label:'Luân phiên',type:'text',width:130},{key:'linked',label:'Loại ca liên kết',type:'number',width:140,numberFormat:{preset:'INTEGER'}}];
 const rowActions=()=>({maxPrimary:1,items:['open',
  {id:'edit',label:'Chỉnh sửa',icon:'edit',visible:r=>can('update',D.get(r.id)),run:r=>open(r.id,'edit')},
  {id:'version',label:'Nâng phiên bản',icon:'layers',visible:r=>can('version',D.get(r.id)),run:r=>openVersion(r.id)},
  {id:'cancel',label:'Hủy phiên bản',icon:'close',destructive:true,visible:r=>can('cancel',D.get(r.id)),run:r=>cancelVersion(r.id)},
  {id:'deactivate',label:'Ngừng sử dụng',icon:'pause',destructive:true,visible:r=>can('deactivate',D.get(r.id)),run:r=>deactivate(r.id)},
  {id:'reactivate',label:'Kích hoạt lại',icon:'refresh',visible:r=>can('reactivate',D.get(r.id)),run:r=>reactivate(r.id)}]});

 function showState(kind,text,retry){notice.hidden=!kind;slot.hidden=Boolean(kind);notice.replaceChildren();if(!kind)return;notice.dataset.state=kind;const box=document.createElement('div');box.className='sr-empty-record';box.append(SEVAGO_ICON.create({name:kind==='denied'?'lock':kind==='error'?'error':'description',size:28}));const h=document.createElement('h2');h.textContent=text;const p=document.createElement('p');p.textContent=kind==='denied'?'Liên hệ quản trị để được cấp quyền Cấu hình chấm công. Các trang khác trong ứng dụng vẫn dùng được theo quyền của bạn.':kind==='error'?'Dữ liệu chưa tải được. Thử lại hoặc liên hệ quản trị.':'';box.append(h,p);if(retry){const b=SEVAGO_RECORD.button('Thử lại','refresh');b.dataset.calRetry='';b.onclick=retry;box.append(b)}notice.append(box)}
 async function loadTable(){
  if(role()==='none'){table?.api.suspend();showState('denied','Bạn không có quyền xem Lịch công chuẩn');create.hidden=true;return}
  create.hidden=!admin();if(state.scenario==='error'){showState('error','Không thể tải danh sách Lịch công chuẩn',()=>{state.scenario='default';loadTable()});return}
  showState(null);const rows=state.scenario==='empty'?[]:visibleRows().map(listRow);
  if(table){table.api.setData(rows);table.api.setRowActions(rowActions());if(active&&!editor)table.api.resume();return}
  const loading=SEVAGO_LOADING.create();slot.append(loading);
  try{table=await SEVAGO_UI.createTable(slot,{id:'attendance-standard-calendar',moduleId:'attendance',pageId:'standard-calendar',userId:'attendance-demo-user',schemaVersion:'1',storageKey:'sevago-attendance-standard-calendar-v1',title:'Lịch công chuẩn',schema:columns,primaryKey:'id',data:rows,totalCount:()=>rows.length,selectionLabel:'lịch',searchPlaceholder:'Tìm mã hoặc tên lịch...',columnGroups:false,actions:{selection:false},toolIds:['refresh','export'],toolbar:{features:{date:false,status:false}},defaultPinnedColumns:['code'],reloadData:async()=>state.scenario==='empty'?[]:visibleRows().map(listRow),export:{filename:'SEVAGO_Lich_cong_chuan',sheetName:'Lịch công chuẩn'},rowActions:rowActions(),onOpenRecord:r=>r&&open(r.id,'view')})}
  catch(error){showState('error','Không thể tải danh sách Lịch công chuẩn',loadTable);return}finally{loading.remove()}
  if(disposed){table.destroy();table=null;return}if(!active||editor)table.api.suspend();
 }
 const refresh=()=>{if(table&&!state.scenario.startsWith('e'))table.api.setData(visibleRows().map(listRow))};

 /* ---------- Record configuration ---------- */
 const day=(k,extra)=>({key:k,label:k,type:'text',...extra});
 const model=[...DAYS.flatMap(d=>[{key:d.key+'_hours',label:d.label,type:'decimal'},{key:d.key+'_exempt',label:'Miễn chấm công '+d.label,type:'checkbox'}]),{key:'is_rotating',label:'Kích hoạt làm việc luân phiên',type:'switch'},{key:'rotating_days',label:'Thứ áp dụng luân phiên',type:'multiselect',options:DAYS.map(d=>({value:d.key,label:d.label}))},day('rotation_rules')];
 const hoursField=(key,label,{min=0,error}={})=>({key,label,type:'customnumber',numberFormat:{semanticType:'customNumber',decimalPlaces:1,unit:'h'},min,max:24,step:0.5,required:true,error});
 // Giờ công chuẩn: T2–CN in one row when space allows; 0.0h = Nghỉ; exemption only when hours > 0.
 function hoursSlot({element,record,mode,onChange}){
  const sectionEl=element.closest('.sr-form-section'),heading=sectionEl.querySelector('.sr-section-heading'),totalEl=document.createElement('span');totalEl.className='att-cal-total';totalEl.dataset.calTotal='';heading.append(totalEl);
  const grid=document.createElement('div');grid.className='att-cal-week';element.append(grid);let ui=[],current=record;
  const paintTotal=r=>{const t=D.total(r);totalEl.textContent='Tổng giờ tuần cơ sở: '+(t==null?'—':t.toFixed(1)+'h')};
  function render(r){ui.forEach(x=>x.destroy?.());ui=[];grid.replaceChildren();current=r;
   for(const d of DAYS){const cell=document.createElement('div');cell.className='att-cal-day';cell.dataset.calDay=d.key;grid.append(cell);const v=r[d.key+'_hours'],off=Number(v)===0;
    if(mode==='view'){cell.innerHTML=`<span class="att-cal-day-label">${esc(d.label)}</span><strong class="att-cal-day-value">${off?'0.0h · Nghỉ':esc(h1(v))}</strong><span class="att-cal-day-note">${r[d.key+'_exempt']?'Miễn chấm công':off?'Ngày nghỉ tuần':'Chấm công'}</span>`;continue}
    const host=document.createElement('div');cell.append(host);ui.push(F.create({element:host,field:hoursField(d.key+'_hours',d.label,{error:slotErrors[d.key+'_hours']}),value:v,onChange:x=>{onChange(d.key+'_hours',x);}}));
    const status=document.createElement('span');status.className='att-cal-day-note';status.textContent=off?'Nghỉ':'';cell.append(status);
    const ex=document.createElement('div');cell.append(ex);ui.push(F.create({element:ex,bare:true,field:{key:d.key+'_exempt',label:'Miễn chấm công',type:'checkbox',disabled:off||v==null||v==='',tooltip:off?'Ngày 0.0h là ngày nghỉ: không áp dụng miễn chấm công.':undefined},value:Boolean(r[d.key+'_exempt']),onChange:x=>onChange(d.key+'_exempt',x)}))}
   paintTotal(r)}
  render(record);
  return {update(r){const changed=DAYS.some(d=>(Number(r[d.key+'_hours'])===0)!==(Number(current[d.key+'_hours'])===0)||(r[d.key+'_hours']==null)!==(current[d.key+'_hours']==null));if(changed&&mode!=='view'&&!grid.contains(document.activeElement))render(r);else if(changed&&mode!=='view'){for(const d of DAYS){const cell=grid.querySelector(`[data-cal-day="${d.key}"]`),off=Number(r[d.key+'_hours'])===0;cell.querySelector('.att-cal-day-note').textContent=off?'Nghỉ':'';const cb=cell.querySelector('input[type=checkbox]');if(cb){cb.disabled=off||r[d.key+'_hours']==null;if(off&&cb.checked)cb.checked=false}}current=r}else current=r;paintTotal(r)},destroy(){ui.forEach(x=>x.destroy?.());totalEl.remove()}};
 }
 // Quy tắc luân phiên: one compact card per selected day; preview is generated from the real rule.
 const ord=n=>n.join(', ');
 const previewText=r=>{const d=dayLabel(r.day),h=r.rotating_hours==null||r.rotating_hours===''?'—':Number(r.rotating_hours).toFixed(1)+'h';const p=(n,list)=>list?.length?`Kỳ có ${n} ${d}: làm ${d} lần ${ord([...list].sort((a,b)=>a-b))}, mỗi ngày ${h}; các ${d} còn lại nghỉ (0.0h).`:`Kỳ có ${n} ${d}: chưa chọn lần đi làm.`;return [p(4,r.active_weeks_4),p(5,r.active_weeks_5)]};
 function rotationSlot({element,record,mode,onChange}){
  let ui=[],rules=JSON.parse(JSON.stringify(record.rotation_rules||[])),r=record;const drafts=new Map(rules.map(x=>[x.day,x]));
  const emit=()=>{rules=r.rotating_days.map(day=>drafts.get(day)||{day,active_weeks_4:[],active_weeks_5:[],rotating_hours:8});onChange('rotation_rules',rules)};
  function render(){ui.forEach(x=>x.destroy?.());ui=[];element.replaceChildren();
   if(mode==='view'){const p=document.createElement('div');p.className='att-cal-rotation-view';if(!r.is_rotating){p.textContent='Không áp dụng luân phiên. Các thứ dùng giờ chuẩn tuần.'}else p.innerHTML=(r.rotation_rules||[]).map(x=>`<article class="att-cal-rule" data-cal-rule="${esc(x.day)}"><h3>${esc(dayLabel(x.day))} · ${esc(Number(x.rotating_hours).toFixed(1))}h</h3>${previewText(x).map(t=>`<p>${esc(t)}</p>`).join('')}</article>`).join('');element.append(p);return}
   const top=document.createElement('div');top.className='att-cal-rotation-top';element.append(top);
   const sw=document.createElement('div');top.append(sw);ui.push(F.create({element:sw,field:{key:'is_rotating',label:'Kích hoạt làm việc luân phiên',type:'switch',onLabel:'Đang bật',offLabel:'Đang tắt'},value:Boolean(r.is_rotating),onChange:v=>{onChange('is_rotating',v);if(v&&!r.rotating_days.length)emit()}}));
   if(!r.is_rotating){const p=document.createElement('p');p.className='sr-help';p.textContent='Lịch cố định: các thứ dùng giờ chuẩn tuần ở trên.';element.append(p);return}
   const days=document.createElement('div');top.append(days);ui.push(F.create({element:days,field:{key:'rotating_days',label:'Thứ áp dụng luân phiên',type:'checkboxgroup',required:true,options:DAYS.map(d=>({value:d.key,label:d.short})),error:slotErrors.rotating_days},value:r.rotating_days,onChange:v=>{onChange('rotating_days',v||[])}}));
   const cards=document.createElement('div');cards.className='att-cal-rules';element.append(cards);
   for(const day of r.rotating_days){const rule=drafts.get(day)||{day,active_weeks_4:[],active_weeks_5:[],rotating_hours:8};drafts.set(day,rule);const card=document.createElement('article');card.className='att-cal-rule';card.dataset.calRule=day;card.innerHTML=`<h3>${esc(dayLabel(day))}</h3>`;cards.append(card);
    const put=(key,field,value,set)=>{const host=document.createElement('div');card.append(host);ui.push(F.create({element:host,field:{key,...field,error:slotErrors[key]},value,onChange:v=>{set(v);emit();pv.replaceChildren(...previewText(rule).map(t=>Object.assign(document.createElement('p'),{textContent:t})))}}))};
    put('rule_'+day+'_hours',{...hoursField('rule_'+day+'_hours','Giờ công ngày luân phiên',{min:0.5})},rule.rotating_hours,v=>rule.rotating_hours=v);
    put('rule_'+day+'_4',{label:`Kỳ công có 4 lần ${dayLabel(day)}: đi làm lần`,type:'checkboxgroup',required:true,options:[1,2,3,4].map(n=>({value:String(n),label:'Lần '+n}))},(rule.active_weeks_4||[]).map(String),v=>rule.active_weeks_4=(v||[]).map(Number));
    put('rule_'+day+'_5',{label:`Kỳ công có 5 lần ${dayLabel(day)}: đi làm lần`,type:'checkboxgroup',required:true,options:[1,2,3,4,5].map(n=>({value:String(n),label:'Lần '+n}))},(rule.active_weeks_5||[]).map(String),v=>rule.active_weeks_5=(v||[]).map(Number));
    const pv=document.createElement('div');pv.className='att-cal-preview';pv.dataset.calPreview=day;pv.setAttribute('aria-live','polite');pv.replaceChildren(...previewText(rule).map(t=>Object.assign(document.createElement('p'),{textContent:t})));card.append(pv)}
   const note=document.createElement('p');note.className='sr-help';note.textContent='“Lần” là thứ tự xuất hiện của thứ đó trong kỳ công, không phải tuần của tháng dương lịch. Thứ không luân phiên dùng giờ chuẩn tuần.';element.append(note)}
  render();
  return {update(next){const structural=next.is_rotating!==r.is_rotating||next.rotating_days.join()!==r.rotating_days.join();r=next;if(structural){if(next.is_rotating&&next.rotating_days.join()!==(rules.map(x=>x.day).join()))queueMicrotask(emit);render()}},destroy(){ui.forEach(x=>x.destroy?.())}};
 }
 const related=(title,columns)=>({title,columns});
 function schemaFor(mode,viewMode='create'){const version=mode==='version',editable=viewMode!=='view',codeEditable=viewMode==='create'&&!version;return {id:'standard-calendar',recordType:'standard-calendar',label:'Lịch công chuẩn',layout:'standard',
  title:(m,r)=>m==='create'?(r.baseId?'Nâng phiên bản · '+r.calendar_code+' V'+r.version:'Tạo lịch công chuẩn'):(m==='edit'?'Chỉnh sửa · ':'')+r.calendar_code+' · '+r.calendar_name+' · V'+r.version,
  labels:{create:version?'Xác nhận nâng phiên bản':'Lưu',save:'Lưu'},
  sections:[
   {id:'general',title:'Thông tin chung',columns:2,fields:[
    {key:'calendar_code',label:'Mã lịch công chuẩn',type:'text',required:true,maxLength:20,placeholder:'VD: LC-SX01',readOnly:(r,c)=>c.mode!=='create'||Boolean(r.baseId),help:codeEditable?'Chữ in hoa không dấu, số, “-” hoặc “_”; không trùng mã đã có.':undefined},
    {key:'calendar_name',label:'Tên lịch công chuẩn',type:'text',required:true,maxLength:150},
    {key:'applied_company_ids',label:'Pháp nhân áp dụng',type:'multiselect',required:true,options:companyOptions},
    {key:'target_block',label:'Khối áp dụng',type:'multiselect',options:r=>D.blocksFor(r.applied_company_ids||[]).map(b=>({value:b.value,label:b.label})),help:editable?'Danh sách khối theo pháp nhân đã chọn.':undefined},
    {key:'effective_date',label:'Ngày bắt đầu hiệu lực',type:'date',required:true,help:editable?'Mặc định là ngày đầu kỳ công kế tiếp; không chọn ngày thuộc kỳ công đã khóa.':undefined},
    {key:'version_label',label:'Phiên bản',type:'readonly'},
    {key:'status_label',label:'Trạng thái',type:'readonly',visible:(r,c)=>c.mode!=='create'},
    {key:'change_reason',label:'Lý do điều chỉnh',type:'textarea',span:2,maxLength:255,required:r=>Boolean(r.baseId),visible:(r,c)=>Boolean(r.baseId)||c.mode==='view'&&Boolean(r.change_reason)}]},
   {id:'hours',title:'Giờ công chuẩn',slot:'hours'},
   {id:'rotation',title:'Quy tắc luân phiên',slot:'rotation'},
   {id:'linked',title:'Loại ca liên kết',visible:(r,c)=>Boolean(r.calendar_code)&&(c.mode!=='create'||Boolean(r.baseId)),related:{key:'linked_shift_types',...related('Loại ca liên kết',[{key:'code',label:'Mã loại ca',type:'text',width:130},{key:'name',label:'Tên loại ca',type:'text',width:240},{key:'companyLabel',label:'Pháp nhân',type:'text',width:220},{key:'shifts',label:'Số ca kế thừa',type:'number',width:130,numberFormat:{preset:'INTEGER'}},{key:'status',label:'Trạng thái',type:'select',width:140,options:Object.values(D.STATUS),tag:{colorMap:D.TONES}}])}},
   {id:'history',title:'Lịch sử phiên bản',visible:(r,c)=>c.mode==='view',related:{key:'version_history',...related('Lịch sử phiên bản',[{key:'version',label:'Phiên bản',type:'text',width:100},{key:'effective',label:'Ngày hiệu lực',type:'date',width:130},{key:'status',label:'Trạng thái',type:'select',width:140,options:Object.values(D.STATUS),tag:{colorMap:D.TONES}},{key:'reason',label:'Lý do',type:'text',width:280},{key:'by',label:'Người thay đổi',type:'text',width:160},{key:'at',label:'Thời gian',type:'datetime',width:170}])}},
   {id:'model',title:'Cấu hình',visible:false,fields:model}],
  slots:{hours:hoursSlot,rotation:rotationSlot},
  actions:[{id:'version',label:'Nâng phiên bản',icon:'layers',primary:true,permission:'version',priority:100,visible:r=>r.status==='ACTIVE',run:r=>openVersion(r.id)},{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:90,visible:r=>r.status==='SCHEDULED'},{id:'cancel',label:'Hủy phiên bản',icon:'close',permission:'cancel',priority:20,visible:r=>r.status==='SCHEDULED',run:r=>cancelVersion(r.id)},{id:'deactivate',label:'Ngừng sử dụng',icon:'pause',permission:'deactivate',priority:10,visible:r=>r.status==='ACTIVE',run:r=>deactivate(r.id)},{id:'reactivate',label:'Kích hoạt lại',icon:'refresh',permission:'reactivate',primary:true,priority:80,visible:r=>r.status==='INACTIVE',run:r=>reactivate(r.id)}],
  calculate(r){const ids=r.applied_company_ids||[],allowed=new Set(D.blocksFor(ids).map(b=>b.value));const out={calendar_code:String(r.calendar_code||'').toUpperCase(),version_label:'V'+(r.version||1),status_label:r.status?D.label(r.status):'Tự động sau khi lưu',total_weekly_hours:D.total(r),target_block:(r.target_block||[]).filter(b=>allowed.has(b))};for(const d of DAYS)if(Number(r[d.key+'_hours'])===0&&r[d.key+'_exempt'])out[d.key+'_exempt']=false;return out},
  validate(r,c){const e=D.validate(r,{mode:r.baseId?'version':c.mode,original:r.baseId?D.get(r.baseId):c.mode==='edit'?D.get(r.id):null});slotErrors=e;return e}}}
 const permissionsFor=r=>({read:role()!=='none',create:can('create',r),update:can('update',r),version:can('version',r),cancel:can('cancel',r),deactivate:can('deactivate',r),reactivate:can('reactivate',r),duplicate:false,delete:false,hidden:['version','update','cancel','deactivate','reactivate','duplicate','delete'].filter(a=>!can(a==='update'?'update':a,r)),reason:admin()?(['ARCHIVED','CANCELLED'].includes(r?.status)?'Phiên bản '+D.label(r.status)+': chỉ xem.':r?.status==='ACTIVE'?'Lịch Đang áp dụng không sửa trực tiếp; dùng Nâng phiên bản.':''):'Chỉ xem · Vai trò hiện tại không có quyền cấu hình.'});
 const withRelated=r=>r&&({...r,linked_shift_types:D.linked(r.calendar_code).map(x=>({...x,id:x.code})),version_history:D.versions(r.calendar_code).map(v=>({id:v.id,code:v.id,version:'V'+v.version,effective:v.effective_date,status:D.label(v.status),reason:v.change_reason||'—',by:v.updated_by,at:v.updated_at}))});

 /* ---------- Navigation ---------- */
 function closeRecord(){token++;editor?.destroy();editor=null;slotErrors={};detail.hidden=true;list.hidden=false;section.dataset.recordOpen='false';refresh();if(active)table?.api.resume()}
 async function back({unsaved}){if(unsaved&&!await dialogs.ask({title:'Thay đổi chưa lưu',message:'Rời trang và bỏ các thay đổi chưa lưu?',confirmLabel:'Bỏ thay đổi',danger:true}))return false;closeRecord();return true}
 // Related sections = Shared Embedded Table (read-only context): section title + count from the Record heading, hug height, no toolbar / selection / pagination.
 async function relatedTable(element,rows,config){const host=document.createElement('div');host.className='att-cal-related';element.append(host);const heading=element.querySelector('.sr-section-heading');
  return SEVAGO_EMBEDDED_TABLE.create(host,{id:'attendance-calendar-'+config.key+'-'+crypto.randomUUID(),storageKey:'sevago-attendance-calendar-'+config.key+'-v1',moduleId:'attendance',pageId:'standard-calendar',userId:'attendance-demo-user',title:config.title,schema:config.columns,primaryKey:'code',data:rows,onOpenRecord:config.key==='version_history'?r=>r&&open(r.code,'view'):undefined,
   embedded:{context:'readonly',headingTarget:heading,title:heading?undefined:config.title,maxHeight:360,emptyText:config.key==='linked_shift_types'?'Chưa có Loại ca liên kết với mã lịch này.':'Chưa có lịch sử.'}})}
 function mount(record,mode,schemaMode){kind=schemaMode;editor?.destroy();slotErrors={};editor=SEVAGO_RECORD.create({section:detail,schema:schemaFor(schemaMode,mode),record,mode,permissions:permissionsFor(record.id?record:null),getPermissions:r=>permissionsFor(D.get(r.id)),onBack:back,onEdit:()=>open(record.id,'edit'),onRelated:relatedTable,
  onSave:async(draft,saveMode)=>{try{const saved=draft.baseId?await D.version(draft,role()):saveMode==='create'?await D.create(draft,role()):await D.update(draft,role());if(disposed)throw Error('Trang đã đóng.');refresh();const msg=draft.baseId?`Đã tạo ${saved.calendar_code} V${saved.version} · ${D.label(saved.status)}.`:saveMode==='create'?`Đã tạo ${saved.calendar_code} V1 · ${D.label(saved.status)}.`:`Đã lưu ${saved.calendar_code} V${saved.version}.`;queueMicrotask(()=>{closeRecord();announce(msg)});return withRelated(saved)}catch(error){slotErrors=error.fields||{};throw error}}});
  section.dataset.recordOpen='true';
 }
 async function open(id,mode='view'){if(editor?.isDirty()&&!await dialogs.ask({title:'Thay đổi chưa lưu',message:'Bỏ bản nháp hiện tại?',confirmLabel:'Bỏ thay đổi',danger:true}))return;const record=id?D.get(id):D.newRecord();if(id&&!record){announce('Không tìm thấy lịch công chuẩn.','error');return}if(mode==='edit'&&!can('update',record))mode='view';if(mode==='create'&&!can('create'))return;
  const request=++token;list.hidden=true;detail.hidden=false;table?.api.suspend();mount(withRelated(record),mode,'create');editor.setState('loading','Đang tải…');await new Promise(r=>setTimeout(r,120));if(disposed||request!==token)return;mount(withRelated(record),mode,'create')}
 async function openVersion(id){if(editor?.isDirty()&&!await dialogs.ask({title:'Thay đổi chưa lưu',message:'Bỏ bản nháp hiện tại?',confirmLabel:'Bỏ thay đổi',danger:true}))return;let draft;try{draft=D.draftVersion(id)}catch(error){if(error.scheduledId){if(await dialogs.ask({title:'Đã có phiên bản Chờ hiệu lực',message:error.message,confirmLabel:'Mở phiên bản đang chờ'}))open(error.scheduledId,'view')}else announce(error.message,'error');return}
  token++;list.hidden=true;detail.hidden=false;table?.api.suspend();mount(withRelated(draft),'create','version');editor.message('Phiên bản mới sao chép cấu hình V'+(draft.version-1)+'. V'+(draft.version-1)+' vẫn Đang áp dụng đến hết ngày trước ngày hiệu lực mới.','info')}
 // Optional reason in confirmation dialogs: one shared Form Fields textarea.
 const reasonField=set=>{let ui=null;return {content:'<div class="att-cal-dialog-fields" data-cal-reason></div>',init:d=>{ui=F.create({element:d.querySelector('[data-cal-reason]'),field:{key:'reason',label:'Lý do',type:'textarea',maxLength:255},value:'',onChange:v=>set(v||'')})},destroy:()=>ui?.destroy?.()}};
 async function act(fn,id,done){try{const r=await fn(id);refresh();if(editor){closeRecord();}announce(done(r))}catch(error){announce(error.message,'error')}}
 async function cancelVersion(id){const r=D.get(id);let reason='';const rf=reasonField(v=>reason=v);const okCancel=await dialogs.ask({title:'Hủy phiên bản '+r.calendar_code+' V'+r.version+'?',message:'Chỉ hủy khi chưa phát sinh dữ liệu chấm công. Phiên bản chuyển sang Đã hủy, không bị xóa; phiên bản Đang áp dụng (nếu có) giữ nguyên.',content:rf.content,init:rf.init,confirmLabel:'Hủy phiên bản',danger:true});rf.destroy();if(!okCancel)return;act(x=>D.cancel(x,role(),reason),id,x=>`Đã hủy ${x.calendar_code} V${x.version}.`)}
 async function deactivate(id){const r=D.get(id),blockers=D.blockers(id);if(blockers.length){await dialogs.ask({title:'Không thể ngừng sử dụng '+r.calendar_code,message:'Còn Loại ca Đang áp dụng / Chờ hiệu lực liên kết. Chuyển các Loại ca sau sang lịch khác trước: '+blockers.map(s=>s.code+' · '+s.name).join('; ')+'.',confirmLabel:'Đã hiểu'});return}let reason='';const rf=reasonField(v=>reason=v);const okStop=await dialogs.ask({title:'Ngừng sử dụng '+r.calendar_code+'?',message:'Lịch bị ẩn khỏi lựa chọn phân ca mới; lịch sử được giữ và có thể kích hoạt lại.',content:rf.content,init:rf.init,confirmLabel:'Ngừng sử dụng',danger:true});rf.destroy();if(!okStop)return;act(x=>D.deactivate(x,role(),reason),id,x=>`Đã ngừng sử dụng ${x.calendar_code}.`)}
 async function reactivate(id){const r=D.get(id);if(!await dialogs.ask({title:'Kích hoạt lại '+r.calendar_code+' V'+r.version+'?',message:'Lịch trở lại Đang áp dụng nếu mã này chưa có phiên bản Đang áp dụng khác.',confirmLabel:'Kích hoạt lại'}))return;act(x=>D.reactivate(x,role()),id,x=>`Đã kích hoạt lại ${x.calendar_code}.`)}

 async function demoControls(){let next={...state},fail=false;const ui=[];
  const init=d=>{const host=d.querySelector('[data-cal-demo]');const put=(field,value,set)=>{const el=document.createElement('div');host.append(el);ui.push(F.create({element:el,field,value,onChange:set}))};
   put({key:'role',label:'Vai trò',type:'select',options:[{value:'superadmin',label:'Super Admin (Toàn quyền)'},{value:'admin',label:'C&B / HR Admin'},{value:'manager',label:'Quản lý bộ phận (Hà Nội)'},{value:'none',label:'Không có quyền'}]},state.role,v=>next.role=v||'superadmin');
   put({key:'scenario',label:'Trạng thái danh sách',type:'select',options:[{value:'default',label:'Có dữ liệu'},{value:'empty',label:'Không có dữ liệu'},{value:'error',label:'Lỗi tải dữ liệu'}]},state.scenario,v=>next.scenario=v||'default');
   put({key:'fail',label:'Lần lưu tiếp theo',type:'checkbox',onLabel:'Giả lập lỗi kết nối'},false,v=>fail=Boolean(v))};
  const ok=await dialogs.ask({title:'Demo Controls',message:'Hôm nay: '+dmy(D.today())+'. Kỳ công đã khóa đến 24/11/2026 (Chi nhánh Cần Thơ: 24/12/2026).',content:'<div class="att-cal-dialog-fields" data-cal-demo></div>',confirmLabel:'Áp dụng',init});ui.forEach(x=>x.destroy?.());if(!ok)return;
  Object.assign(state,next);shareRole(state.role);if(fail)D.failNextSave();if(editor)closeRecord();await loadTable();announce(state.role==='none'?'Vai trò: không có quyền.':state.role==='manager'?'Vai trò: Quản lý bộ phận · chỉ xem lịch của đơn vị Hà Nội.':state.role==='superadmin'?'Vai trò: Super Admin (Toàn quyền).':'Vai trò: C&B / HR Admin.','info')}
 create.onclick=()=>open(null,'create');controls.onclick=()=>demoControls().catch(e=>announce(e.message,'error'));
 const ready=loadTable();
 return {ready,
  activate(){active=true;section.hidden=false;const shared=moduleRole();if(shared!==state.role&&!editor){state.role=shared;loadTable();return}if(editor){editor.resume();return}table?.api.resume()},
  deactivate(){active=false;SEVAGO_TOAST.clear({owner:section});dialogs.close();editor?.close();table?.api.suspend()},
  setRole(next,scenario='default'){state.role=next;shareRole(next);state.scenario=scenario;if(editor)closeRecord();return loadTable()},
  open,openVersion,cancelVersion,deactivateCalendar:deactivate,reactivate,
  snapshot:()=>({role:state.role,scenario:state.scenario,recordOpen:!detail.hidden,mode:detail.dataset.recordMode||null,kind,dirty:editor?.isDirty()||false,draft:editor?.getDraft()||null,table:table?.api.snapshot()||null,rows:visibleRows().length,state:notice.hidden?null:notice.dataset.state}),
  destroy(){disposed=true;token++;dialogs.destroy();editor?.destroy();table?.destroy();SEVAGO_TOAST.clear({owner:section});layout.destroy();section.replaceChildren()}};
}});
