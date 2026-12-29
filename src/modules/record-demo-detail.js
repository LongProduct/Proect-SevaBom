/* Master Record Demo › Business Demos · Detail configuration (2026-12-28, Draft · Pending Product Design Review).
   Maps each CRUD Record Configuration + record to a SEVAGO_RECORD_LAYOUT configuration (Read-only Detail).
   Worker Team → 01 Standard · Bag → 04 Operational · Sản phẩm / Nhân viên (HRM structure) → 02 Profile · Phiếu nhập → 03 Transaction ·
   BOM → 01 Standard + Embedded Table. Configuration only: values go through the Shared Record Field renderer
   (SEVAGO_RECORD_FIELDS.cell), tables through the Embedded Table, files through the Attachment contract. Create / Edit keep
   the existing SEVAGO_RECORD form (validation, editable lines, upload). No renderer, storage or business rule lives here. */
window.SEVAGO_RECORD_DEMO_DETAIL=(()=>{
 'use strict';
 const FF=()=>SEVAGO_RECORD_FIELDS;
 // Detail Layout V2: stable Page Title per record type (never the record name / status).
 const PAGE_TITLE=Object.freeze({'worker-team':'Chi tiết Worker Team',bag:'Chi tiết Bag',product:'Chi tiết sản phẩm',employee:'Chi tiết hồ sơ',receipt:'Chi tiết phiếu nhập',bom:'Chi tiết BOM'});
 const PATTERN=Object.freeze({'worker-team':'standard',bag:'operational',product:'profile',employee:'profile',receipt:'transaction',bom:'standard'});
 const FILES=new Set(['image','attachment','upload']);
 const TONES={'Hoạt động':'green','Ngừng':'neutral','Nháp':'neutral','Đã kiểm tra Mock':'green','Hiệu lực Mock':'green'};
 const empty=v=>v==null||v===''||Array.isArray(v)&&!v.length;
 const ctxOf=(schema,record)=>({record,mode:'view',schema});
 const field=(schema,key)=>SEVAGO_RECORD.fields(schema).find(f=>f.key===key);
 const sectionOf=(schema,id)=>schema.sections.find(s=>s.id===id);
 // Plain text of the shared renderer (history before / after, highlights subtitle).
 function text(schema,record,key){const f=field(schema,key);if(!f||empty(record[key]))return '';const box=document.createElement('div');box.innerHTML=FF().cell(f,record[key],ctxOf(schema,record));return box.textContent.replace(/\s+/g,' ').trim();}
 function tone(f,value){return f?.tag?.colorMap?.[value]||TONES[value]||'neutral';}
 const status=(schema,record,key='status')=>record[key]?{label:String(record[key]),tone:tone(field(schema,key),record[key])}:null;

 /* ---------- regions built from the Record Configuration ---------- */
 // Information field: the Shared Record Field renderer (same output as the list cell and the former read view).
 function info(schema,record,f){const ctx=ctxOf(schema,record);if(!FF().visible(f,ctx)||FILES.has(f.type))return null;
  return {key:f.key,label:f.label,hint:f.help,span:f.detailSpan??(f.span===2||['textarea','longtext'].includes(f.type)?'full':undefined),copy:f.key==='code'||f.type==='email',value:record[f.key],render:()=>FF().cell(f,record[f.key],ctx)};}
 // Code, name and status are already in the Record Header: never repeated in the content (Do & Don't 11.7).
 const HEADER_KEYS=['code','name','status'];
 function infoSection(schema,record,s,extra={}){const fields=(s.fields||[]).map(f=>info(schema,record,f)).filter(Boolean).filter(f=>!HEADER_KEYS.includes(f.key)&&!(extra.skip||[]).includes(f.key));if(!fields.length)return null;return {id:s.id,type:'info',title:s.title,fields,...extra,skip:undefined};}
 // Files: Attachment contract; text Mock content becomes a data URL, restricted files keep their permissions.
 function files(record,key){return (record[key]||[]).map(x=>{const p=x.permissions||{};const url=x.url||(x.content!=null?'data:'+(x.mimeType||'text/plain')+';charset=utf-8,'+encodeURIComponent(x.content):'');return {...x,url:p.preview===false&&p.download===false?'':url};});}
 function fileSections(schema,record,s){return (s.fields||[]).filter(f=>FILES.has(f.type)).map(f=>({id:s.id+'-'+f.key,type:'attachments',title:f.label,count:(record[f.key]||[]).length,files:files(record,f.key),emptyText:'Chưa có '+f.label.toLowerCase()+'.'}));}
 // Line items (editable in the form) are a read-only Embedded Table here; computed columns use the configuration's compute().
 function linesSection(schema,record,s,sum){const L=schema.lines,rows=(record.lines||[]).map((r,i)=>{const row={id:r.id||String(i+1),...r};for(const c of L.columns)if(c.compute)row[c.key]=c.compute(row);return row;});
  return {id:s.id,type:'table',title:s.title||L.title,description:L.help,primaryKey:'id',maxHeight:360,emptyText:'Chưa có dòng chi tiết.',schema:L.columns.map(c=>FF().column(c,{width:c.width})),data:rows,summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:sum}};}
 function relatedSection(schema,record,s,onOpen){return {id:s.id,type:'table',title:s.title,primaryKey:'code',maxHeight:280,emptyText:'Không có bản ghi liên quan.',schema:s.related.columns,data:record[s.related.key]||[],onOpenRecord:r=>r&&onOpen?.(r)};}
 // Custom Content Slot: the configuration's own slot function, mounted inside a Custom section.
 function slotSection(schema,record,s){return {id:s.id,type:'custom',title:s.title,render(body){const host=document.createElement('div');host.dataset.recordSlot=s.slot;body.append(host);return schema.slots[s.slot]({element:host,record});}};}
 const auditSection=record=>({id:'audit',type:'info',title:'Thông tin tạo và cập nhật',fields:[{key:'createdAt',label:'Ngày tạo',type:'datetime',value:String(record.createdAt||'').slice(0,16)},{key:'updatedAt',label:'Cập nhật lần cuối',type:'datetime',value:String(record.updatedAt||'').slice(0,16)},{key:'version',label:'Phiên bản dữ liệu',type:'integer',value:record.version}]});

 /* ---------- per pattern ---------- */
 const BUILD={
  // 01 Standard · Worker Team: full width, two information groups + audit, no tab, no Context Panel.
  'worker-team':(schema,r)=>({sections:[infoSection(schema,r,sectionOf(schema,'general')),infoSection(schema,r,sectionOf(schema,'assignment')),auditSection(r)]}),
  // 04 Operational · Bag: production + execution badges, metrics first, execution before master data; small Context Panel.
  bag:(schema,r,o)=>{const exec=r.execution?{label:r.execution,tone:r.execution==='PAUSE'||r.execution==='PENDING'?'amber':r.execution.startsWith('Đang')?'green':'neutral'}:null,st=status(schema,r);
   return {statuses:[st&&{caption:'Sản xuất',...st},exec&&{caption:'Thực thi',...exec}].filter(Boolean),
    notice:r.execution==='PAUSE'?{kind:'warning',title:'Bag đang tạm dừng',text:'Lý do: '+(r.pauseReason||'—')}:null,
    highlights:{subtitle:[text(schema,r,'product'),text(schema,r,'organization')].filter(Boolean).join(' · '),facts:[{label:'Sản phẩm',value:text(schema,r,'product')},{label:'Ngày dự kiến',type:'date',value:r.plannedDate},{label:'Bắt đầu',type:'datetime',value:r.startAt}],
     metrics:[{label:'Đã thực hiện / Kế hoạch',value:`${SEVAGO_NUMBER.format(r.finished||0,{preset:'INTEGER'})} / ${SEVAGO_NUMBER.format(r.quantity||0,{preset:'INTEGER'})}`,progress:r.quantity?Math.min(100,(r.finished||0)/r.quantity*100):0,tone:'blue'},{label:'Tỷ lệ Mock',value:r.progress==null?'—':SEVAGO_NUMBER.format(r.progress,{decimalPlaces:2}),unit:'%'},{label:'Khối lượng (g)',value:r.weight==null?'—':SEVAGO_NUMBER.format(r.weight,{decimalPlaces:4})}]},
    sections:[infoSection(schema,r,sectionOf(schema,'execution'),{skip:['progress']}),slotSection(schema,r,sectionOf(schema,'route')),infoSection(schema,r,sectionOf(schema,'general'),{skip:['leader','organization']}),...fileSections(schema,r,sectionOf(schema,'files')),relatedSection(schema,r,sectionOf(schema,'related'),o.onRelated)],
    context:{enabled:true,title:'Thông tin vận hành',sections:[{id:'owner',type:'person-list',title:'Người phụ trách',variant:'subtitle',items:[{person:FF().cellValue(field(schema,'leader'),r.leader,ctxOf(schema,r))||{fullName:'—'},secondary:text(schema,r,'organization')}]},{id:'dates',type:'info',title:'Mốc thời gian',fields:[{key:'plannedDate',label:'Ngày dự kiến',type:'date',value:r.plannedDate},{key:'startAt',label:'Bắt đầu',type:'datetime',value:r.startAt},{key:'updatedAt',label:'Cập nhật',type:'datetime',value:String(r.updatedAt||'').slice(0,16)}]}]}};},
  // 02 Profile · Sản phẩm — Simple Profile Single Page (Draft 2026-12-29): no tabs. Record Identity = ảnh đại diện (click → Image
  // Preview), mã, tên, SKU, trạng thái; then Thông tin chung · Thông số kỹ thuật · Thông tin giá · Hình ảnh (only when > 1 image) ·
  // Tài liệu. Each value is shown once (SKU only in the identity; mô tả only in Thông tin chung).
  product:(schema,r)=>{const imgs=files(r,'image').filter(x=>x.url),img=imgs[0],num=sectionOf(schema,'numbers'),pick=(id,title,keys)=>({...num,id,title,fields:num.fields.filter(f=>keys.includes(f.key))});
   const general=sectionOf(schema,'general');
   return {highlights:{media:img?{src:img.url,alt:'Ảnh '+r.name}:undefined,title:r.name,facts:[{label:'SKU',value:r.sku}]},
    sections:[infoSection(schema,r,{...general,title:'Thông tin chung',fields:[...general.fields.filter(f=>f.key!=='note'),...num.fields.filter(f=>f.key==='description'),...general.fields.filter(f=>f.key==='note')]},{skip:['sku']}),
     infoSection(schema,r,pick('specification','Thông số kỹ thuật',['weight','dimension'])),
     infoSection(schema,r,pick('pricing','Thông tin giá',['price','discount','netPrice'])),
     imgs.length>1?{id:'gallery',type:'media',title:'Hình ảnh sản phẩm',count:imgs.length,images:imgs.map(x=>({src:x.url,label:x.name}))}:null,
     ...fileSections(schema,r,sectionOf(schema,'media')).filter(s=>!s.id.endsWith('-image'))]};},
  employee:(schema,r)=>{const ctx=ctxOf(schema,r),manager=FF().cellValue(field(schema,'direct_manager'),r.direct_manager,ctxOf(schema,r)),EMP=window.SEVAGO_RECORD_DEMO_EMPLOYEE;
   const st=r.status?{label:r.status,tone:EMP?.WORK_TAGS?.[r.status]||'neutral'}:null;
   const sections=schema.sections.flatMap(s=>{if(!FF().flag(s.visible,{...ctx,mode:'view'},true))return [];
    if(s.table)return [{id:s.id,tab:s.tab,type:'table',title:s.title,description:s.table.description,primaryKey:'id',maxHeight:s.table.maxHeight||320,emptyText:s.table.empty,schema:s.table.columns,data:r[s.table.key]||[]}];
    const own=(s.fields||[]).filter(x=>!FILES.has(x.type)).length?[]:[s.title];
    return [infoSection(schema,r,s),...fileSections(schema,r,s).map(x=>({...x,title:own[0]||x.title}))].filter(Boolean).map(x=>({...x,tab:s.tab}));});
   const counts={contracts:(r.contracts||[]).length,history:(r.audit||[]).length};
   return {statuses:st?[{caption:'Làm việc',...st},{caption:'Tình trạng',label:r.employment_type||'—',tone:r.employment_type==='Thử việc'?'blue':'green'}]:undefined,
    highlights:{media:{person:{employeeId:r.code,fullName:r.name,avatarUrl:''}},title:r.name,subtitle:[text(schema,r,'title_id').split(' · ')[1]||'',r.department].filter(Boolean).join(' · '),
     facts:[{label:'MSNV',value:r.code},{label:'Quản lý trực tiếp',type:'person',value:typeof manager==='object'?manager:null},{label:'Ngày vào làm',type:'date',value:r.join_date},{label:'Thâm niên',value:r.seniority||'—'},{label:'Pháp nhân',value:text(schema,r,'legal_entity')}]},
    tabs:schema.tabs.map(t=>({key:t.key,label:t.label,count:counts[t.key]})),sections:[...sections,{...auditSection(r),tab:'history'}]};},
  // 03 Transaction · Phiếu nhập: header info, lines + summary next to each other, documents.
  receipt:(schema,r)=>({sections:[infoSection(schema,r,sectionOf(schema,'general'),{skip:['total']}),linesSection(schema,r,sectionOf(schema,'lines'),{quantity:'sum',amount:'sum'}),{id:'summary',type:'summary',title:'Tổng hợp giá trị Mock',rows:[{label:'Tạm tính',type:'currency',value:r.subtotal??0},{label:'Thuế suất',type:'percentage',value:r.tax??0},{label:'Tổng sau thuế',type:'currency',value:r.total??0,emphasis:true}]},...fileSections(schema,r,sectionOf(schema,'general'))]}),
  // 01 Standard + Embedded Table · BOM: definition, component table (summary row), documents and notes slot; no tab.
  bom:(schema,r)=>({sections:[infoSection(schema,r,sectionOf(schema,'general')),linesSection(schema,r,sectionOf(schema,'lines'),{requiredQuantity:'sum'}),...fileSections(schema,r,sectionOf(schema,'files')),slotSection(schema,r,sectionOf(schema,'notes'))]})
 };

 /* ---------- Master Record History (Header trigger, opt-in) ---------- */
 // Session log per record: seed "Khởi tạo" event + real updates made in this demo (Mock, memory only).
 const DEMO_USER={employeeId:'DEMO',fullName:'Người dùng Demo'},SYSTEM={fullName:'Hệ thống Demo'};
 const logs=new Map(),stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes());};
 function log(type,record){const k=type+':'+record.id;if(!logs.has(k))logs.set(k,[{recordId:record.id,id:record.id+'·seed',at:String(record.createdAt||stamp()).slice(0,16),actor:SYSTEM,source:'system',action:'create',title:'Khởi tạo bản ghi Mock'}]);return logs.get(k);}
 // record(type, schema, before, after, mode) appends a create / update event with field-level changes (plain values).
 function record(type,schema,before,after,mode){const events=log(type,after);
  if(mode==='create'||!before){events.push({recordId:after.id,id:after.id+'·'+events.length,at:stamp(),actor:DEMO_USER,action:'create',title:mode==='duplicate'?'Sao chép bản ghi':'Tạo bản ghi'});return;}
  const changes=SEVAGO_RECORD.fields(schema).filter(f=>!FILES.has(f.type)&&JSON.stringify(before[f.key]??null)!==JSON.stringify(after[f.key]??null)).map(f=>({key:f.key,label:f.label,before:text(schema,before,f.key),after:text(schema,after,f.key)}));
  const rows=JSON.stringify(before.lines||[])!==JSON.stringify(after.lines||[]),docs=SEVAGO_RECORD.fields(schema).some(f=>FILES.has(f.type)&&JSON.stringify(before[f.key]||[])!==JSON.stringify(after[f.key]||[]));
  if(changes.length)events.push({recordId:after.id,id:after.id+'·'+events.length,at:stamp(),actor:DEMO_USER,action:'update',title:'Chỉnh sửa thông tin',changes});
  if(rows)events.push({recordId:after.id,id:after.id+'·'+events.length,at:stamp(),actor:DEMO_USER,action:'rows',title:'Cập nhật dòng chi tiết'});
  if(docs)events.push({recordId:after.id,id:after.id+'·'+events.length,at:stamp(),actor:DEMO_USER,action:'attachment',title:'Cập nhật tài liệu'});}
 const history=(type,r)=>window.SEVAGO_RECORD_HISTORY?{enabled:true,recordId:r.id,recordCode:r.code,recordName:r.name,placement:'header',size:'M',provider:SEVAGO_RECORD_HISTORY.memoryProvider(()=>log(type,r))}:undefined;

 /* ---------- public: config(type, schema, record, options) → SEVAGO_RECORD_LAYOUT configuration ---------- */
 // options: {permission, actions:{edit, duplicate, delete, info}, onRelated}. Actions follow the existing permission
 // contract: hidden when the role / status can never run them, disabled with the reason while the record is locked.
 function config(type,schema,r,{permission={},actions={},onRelated}={}){const part=BUILD[type](schema,r,{onRelated}),hidden=permission.hidden||[],st=status(schema,r);
  const lock=r.readOnly?'Bản ghi đang bị khóa':'';
  const header={pageTitle:PAGE_TITLE[type]||'Chi tiết bản ghi',back:{shortcut:'Escape'},code:r.code,title:r.name,statuses:part.statuses||(st?[st]:[]),actions:[
   {id:'edit',label:'Chỉnh sửa',icon:'edit',shortcut:'F4',primary:true,priority:100,visible:!hidden.includes('update'),disabled:!permission.update,disabledReason:lock||permission.reason||'Không có quyền chỉnh sửa',run:actions.edit},
   {id:'duplicate',label:'Sao chép bản ghi',icon:'content_copy',priority:20,more:true,visible:!hidden.includes('duplicate'),disabled:!permission.duplicate,run:actions.duplicate},
   {id:'delete',label:'Xóa',icon:'delete',danger:true,priority:10,more:true,visible:!hidden.includes('delete'),disabled:!permission.delete,disabledReason:lock||'Không có quyền xóa',run:actions.delete},
   {id:'schema-info',label:'Thông tin Demo',icon:'info',priority:0,more:true,run:actions.info}]};
  const notice=part.notice||(r.readOnly?{kind:'warning',title:'Bản ghi đang bị khóa',text:'Bản ghi Mock bị khóa tạm thời; Chỉnh sửa và Xóa tạm vô hiệu.'}:permission.reason?{kind:'info',title:'Bản ghi chỉ xem',text:permission.reason}:null);
  return {pattern:PATTERN[type],mode:'view',header,notice,highlights:part.highlights,tabs:part.tabs,tab:part.tabs?.[0]?.key,sections:part.sections.filter(s=>s&&s.type),context:part.context||{enabled:false},history:history(type,r),moduleId:'component',pageId:'master-record-demo',userId:'record-demo-user'};}
 return Object.freeze({PATTERN,config,record,text,logs:()=>logs});
})();
