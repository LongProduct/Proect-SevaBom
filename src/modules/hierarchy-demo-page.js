/* Master Table Demo → Hierarchy & Expandable Rows (Component module, COMPONENT_PLAYGROUND).
   Composes only shared parts: SEVAGO_UI.createTable (Master Table), engine `hierarchy` / `expandable`
   options, SEVAGO_HIERARCHY_TABLE (levels of SEVAGO_EMBEDDED_TABLE), Grouping Engine, SEVAGO_RECORD_FIELDS,
   SEVAGO_MASTER_DIALOG, SEVAGO_SELECTION_DIALOG and SEVAGO_TOAST. No cell renderer, table algorithm or engine copy.
   MOCK DATA: every code carries "DEMO". Level 3 (MPS → Planned Order → đơn hàng nguồn) is a UI acceptance
   fixture, not an official Business Rule; nothing is sent to an API. */
window.SEVAGO_HIERARCHY_DEMO=(()=>{
 'use strict';
 const SCENARIOS=[['inline','01. Inline Hierarchy'],['expandable','02. Expandable Row'],['multilevel','03. Multi-level Nested Table'],['record','04. Record Detail'],['grouped','05. Grouped Rows'],['actions','06. Search & Business Actions'],['states','07. UI States'],['stress','08. Responsive & Stress Test']];
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const clone=v=>JSON.parse(JSON.stringify(v));
 const pad=(n,l=3)=>String(n).padStart(l,'0');
 const day=(offset)=>{const d=new Date(Date.UTC(2026,11,1+offset));return d.toISOString().slice(0,10);};
 // Embedded photos as Blob URLs (same approach as the Playground fixtures): large datasets stay compact.
 const blobURL=uri=>{try{const [h,d]=uri.split(',');const bytes=Uint8Array.from(atob(d),c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:h.slice(5,h.indexOf(';'))}));}catch{return '';}};
 const AVATARS=typeof SEVAGO_PLAYGROUND_AVATARS!=='undefined'?SEVAGO_PLAYGROUND_AVATARS.slice(0,2).map(blobURL):[];
 const IMAGES=typeof SEVAGO_PLAYGROUND_IMAGES!=='undefined'?SEVAGO_PLAYGROUND_IMAGES.slice(0,3).map(blobURL):[];
 const PEOPLE=[['00521','Nguyễn Văn An'],['00007','Trần Thị Bình'],['01004','Lê Minh Châu'],['00980','Phạm Hoàng Nguyễn Trần Gia Bảo Minh Anh'],['00312','Đỗ Anh Dũng'],['00145','Vũ Hoàng Giang']];
 const person=i=>{const [employeeId,fullName]=PEOPLE[i%PEOPLE.length];return {employeeId,fullName,...(AVATARS[i%2]&&i%3!==2?{avatarUrl:AVATARS[i%2]}:{})};};
 const opts=list=>list.map(v=>({value:v,label:v}));
 const MPS_STATUS=['Nháp','Chờ duyệt','Đã duyệt','Đang sản xuất'],PO_STATUS=['Mới','Đã phát hành','Đang sản xuất','Hoàn thành'],SO_STATUS=['Đã xác nhận','Chờ xác nhận','Đã giao một phần'];
 const LONG='Nội dung dài để kiểm tra ellipsis, Cell Preview và sao chép đầy đủ giá trị — yêu cầu xi mạ hai màu, kiểm tra đá trước khi đóng gói, ghi chú bổ sung của bộ phận kế hoạch DEMO cho đợt giao cuối năm.';
 const toast=(message,type='success')=>globalThis.SEVAGO_TOAST?.show(message,{type});

 /* ---------- Schemas (shared cell types only) ---------- */
 const MPS_SCHEMA=[
  {key:'code',label:'Mã MPS',type:'text',width:190},{key:'name',label:'Tên MPS',type:'text',width:240},
  {key:'owner',label:'Người lập',type:'person',width:190},{key:'start',label:'Ngày bắt đầu',type:'date',width:130},
  {key:'finish',label:'Ngày kết thúc',type:'date',width:130},{key:'poCount',label:'Số Planned Order',type:'number',width:140,numberFormat:{preset:'INTEGER'}},
  {key:'qty',label:'Tổng SL (pcs)',type:'number',width:130,numberFormat:{semanticType:'quantity'}},{key:'status',label:'Trạng thái',type:'select',width:140,options:opts(MPS_STATUS)},
  {key:'finalized',label:'Đã chốt',type:'checkbox',width:100},{key:'note',label:'Ghi chú',type:'longtext',width:260}];
 const PO_SCHEMA=[
  {key:'code',label:'Mã Planned Order',type:'text',width:200},{key:'image',label:'Ảnh',type:'image',width:72,fixedWidth:true},
  {key:'product',label:'Mã sản phẩm',type:'text',width:170},{key:'qty',label:'SL (pcs)',type:'number',width:100,numberFormat:{semanticType:'quantity'}},
  {key:'due',label:'Ngày cần',type:'date',width:120},{key:'planner',label:'Planner',type:'person',width:180},
  {key:'status',label:'Trạng thái',type:'select',width:140,options:opts(PO_STATUS)},{key:'sourceCount',label:'Số đơn nguồn',type:'number',width:120,numberFormat:{preset:'INTEGER'}},
  {key:'note',label:'Ghi chú',type:'longtext',width:240}];
 const SO_SCHEMA=[
  {key:'code',label:'Mã đơn hàng nguồn',type:'text',width:200},{key:'ref',label:'Tham chiếu',type:'relation',width:160},
  {key:'customer',label:'Khách hàng',type:'text',width:200},{key:'qty',label:'SL phân bổ',type:'number',width:110,numberFormat:{semanticType:'quantity'}},
  {key:'ordered',label:'Ngày đặt',type:'datetime',width:170},{key:'status',label:'Trạng thái',type:'select',width:150,options:opts(SO_STATUS)}];
 const LINE_SCHEMA=[{key:'code',label:'Dòng đơn',type:'text',width:150},{key:'item',label:'Mã item',type:'text',width:170},{key:'qty',label:'SL',type:'number',width:90,numberFormat:{semanticType:'quantity'}}];

 /* ---------- Mock data (deterministic) ---------- */
 function buildMps(count,{po=[2,6],prefix='MPS-DEMO',long=false}={}){
  return Array.from({length:count},(_,i)=>{const n=i+1,code=prefix+'-'+pad(n,4),pos=po[0]+(i*7)%(po[1]-po[0]+1);
   const orders=Array.from({length:pos},(_,j)=>{const pc='PO-DEMO-'+pad(n,4)+'-'+pad(j+1,2),src=1+(i+j)%4;
    return {id:pc,code:pc,image:IMAGES.length&&j%3!==2?IMAGES[(i+j)%IMAGES.length]:'',product:(long&&j===0?'SP-DEMO-NHẪN-KIM-CƯƠNG-HAI-MÀU-PHIÊN-BẢN-GIỚI-HẠN-':'SP-DEMO-')+pad((i*3+j)%97+1),qty:10+(i*13+j*7)%190,due:day(10+(i+j)%20),planner:person(i+j),status:PO_STATUS[(i+j)%4],note:long||j===1?LONG:(j%3===0?'':'Ưu tiên giao trước ngày cần.'),
     sources:Array.from({length:src},(_,k)=>{const sc='SO-DEMO-'+pad(n,4)+'-'+pad(j+1,2)+'-'+(k+1);return {id:sc,code:sc,ref:'KH-DEMO-'+pad((i+k)%40+1),customer:['Jewelry DEMO Co.','Golden Star DEMO','Diamond House DEMO','Khách hàng DEMO có tên rất dài cần kiểm tra ellipsis'][(i+k)%4],qty:5+(k*11+j)%60,ordered:day((i+k)%25)+'T0'+(8+k%2)+':30:00',status:SO_STATUS[(i+j+k)%3],
      lines:Array.from({length:2},(_,m)=>({id:sc+'-L'+(m+1),code:sc+'-L'+(m+1),item:'IT-DEMO-'+pad((i+m)%50+1),qty:1+m}))};})};});
   return {id:code,code,name:(long&&i===0?'Kế hoạch sản xuất tổng thể DEMO cho đợt giao hàng cuối năm có tên rất dài':'Kế hoạch DEMO tuần '+(i%52+1)),owner:person(i),start:day(i%20),finish:day(i%20+14),status:MPS_STATUS[i%4],finalized:i%5===0,note:i%4===0?'':(long?LONG:'Mock data · nghiệm thu UI'),orders};});
 }
 const rowOf=m=>{const {orders,...r}=m;return {...r,poCount:orders.length,qty:orders.reduce((a,o)=>a+o.qty,0)};};
 const poRow=o=>{const {sources,...r}=o;return {...r,sourceCount:sources.length};};
 const soRow=s=>{const {lines,...r}=s;return r;};

 /* ---------- Shared page fragments ---------- */
 const base=(key,extra={})=>({id:'hier-demo-'+key,moduleId:'component',pageId:'master-table-demo',userId:'playground-demo-user',schemaVersion:'1',storageKey:'sevago-hier-demo-'+key+'-v1',primaryKey:'code',columnGroups:false,actions:{selection:false},toolbar:{features:{date:false,status:false,export:false}},defaultPinnedColumns:['code'],...extra});
 const openDrawer=(title,record,schema)=>globalThis.SEVAGO_MASTER_DIALOG?.detail({title,presentation:'drawer',size:'M',record,fields:schema.filter(c=>!['image'].includes(c.type)).map(c=>({key:c.key,label:c.label,type:c.type==='longtext'?'textarea':c.type==='number'?'integer':c.type==='relation'?'reference':c.type,options:c.options,span:c.type==='longtext'?'full':undefined})),columns:1});
 // Levels for the MPS fixtures. levelsFor(store) keeps each demo's data independent.
 function mpsLevels(store,{l2={},l3={},l4=false}={}){
  const find=code=>store.find(m=>m.code===code);
  const levels=[
   {schema:MPS_SCHEMA,data:store.map(rowOf),expandColumn:'code',onOpenRecord:r=>openDrawer('MPS · '+r.code,r,MPS_SCHEMA)},
   {schema:PO_SCHEMA,primaryKey:'code',expandColumn:'code',title:p=>'Planned Orders của '+p.code,searchPlaceholder:'Tìm Planned Order',selectionLabel:'Planned Order',
    load:async p=>{await wait(l2.delay??250);return (find(p.code)?.orders||[]).map(poRow);},rowActions:{items:[]},emptyText:'MPS chưa có Planned Order',...l2},
   {schema:SO_SCHEMA,primaryKey:'code',expandColumn:'code',title:p=>'Đơn hàng nguồn của '+p.code,
    load:async p=>{await wait(l3.delay??200);const m=store.find(x=>x.orders.some(o=>o.code===p.code));return (m?.orders.find(o=>o.code===p.code)?.sources||[]).map(soRow);},
    rowActions:{items:[{id:'open',label:'Xem chi tiết',icon:'external',run:r=>openDrawer('Đơn hàng nguồn · '+r.code,r,SO_SCHEMA)}]},emptyText:'Không có đơn hàng nguồn',...l3}];
  if(l4)levels.push({schema:LINE_SCHEMA,primaryKey:'code',title:p=>'Dòng đơn của '+p.code,load:async p=>{await wait(150);for(const m of store)for(const o of m.orders){const s=o.sources.find(x=>x.code===p.code);if(s)return s.lines;}return [];},rowActions:{items:[]}});
  return levels;
 }

 /* ---------- Host ---------- */
 let host=null,active=null;const mounted=new Map(),registry=new Map();
 function ensureHost(parent,before){if(host)return host;host=document.createElement('div');host.className='hier-demo';host.dataset.hierDemo='';host.hidden=true;parent.insertBefore(host,before);return host;}
 function bar(key,title,text,controls=''){return `<div class="pg-summary-props hier-demo-bar" role="group" aria-label="Demo Controls · ${esc(title)}" data-hier-bar="${key}"><strong>${esc(title)}</strong><span class="hier-demo-text" title="${esc(text)}">${esc(text)}</span>${controls}<span class="hier-demo-mock" title="Dữ liệu giả lập, không phải dữ liệu nghiệp vụ">Mock data · DEMO</span></div>`;}
 const btn=(id,label)=>`<button type="button" class="btn" data-hier-action="${id}">${esc(label)}</button>`;
 const pick=(id,label,options,value)=>`<label class="hier-demo-field">${esc(label)} <select class="control" data-hier-select="${id}">${options.map(([v,l])=>`<option value="${v}"${String(v)===String(value)?' selected':''}>${esc(l)}</option>`).join('')}</select></label>`;
 function trackLevels(scope){return {onLevelChange:e=>registry.set(scope+':'+e.level+':'+e.parent.id,e),onLevelDestroy:e=>registry.delete(scope+':'+e.level+':'+e.parent.id)};}
 async function child(scope,level,parentId,timeout=6000){const t=Date.now();while(Date.now()-t<timeout){const e=registry.get(scope+':'+level+':'+parentId);if(e?.controller&&e.controller.snapshot().state==='normal')return e;await wait(60);}return null;}

 /* ---------- Scenario definitions ---------- */
 const ORG=(()=>{let seq=0;const node=(name,code,children=[],i=seq++)=>({id:code,code,name,manager:person(i),headcount:children.length?0:6+(i*5)%30,status:i%7===3?'Tạm ngưng':'Đang hoạt động',founded:day(i%28),note:i%6===0?LONG:'',children});
  const team=(p,abbr,n)=>Array.from({length:n},(_,k)=>node('Tổ '+p+' '+(k+1),'ORG-DEMO-'+abbr+'-T'+(k+1)));
  const tree=[node('Công ty SEVAGO DEMO','ORG-DEMO-HQ',[
   node('Khối Sản xuất','ORG-DEMO-SX',[node('Phòng Đúc','ORG-DEMO-DUC',team('Đúc','DUC',3)),node('Phòng Nguội','ORG-DEMO-NGUOI',team('Nguội','NGUOI',2)),node('Phòng Xi mạ','ORG-DEMO-XM',[])]),
   node('Khối Kinh doanh','ORG-DEMO-KD',[node('Phòng Bán hàng','ORG-DEMO-BH',team('Bán hàng','BH',2)),node('Phòng Xuất khẩu','ORG-DEMO-XK',[])]),
   node('Khối Hỗ trợ','ORG-DEMO-HT',[node('Phòng Nhân sự','ORG-DEMO-NS',[]),node('Phòng Kế toán','ORG-DEMO-KT',[])])]),
   node('Chi nhánh DEMO Hà Nội','ORG-DEMO-HN',[node('Phòng Bán hàng HN','ORG-DEMO-BHHN',team('HN','HN',2))])];
  const sum=n=>n.children.length?(n.headcount=n.children.reduce((a,c)=>a+sum(c),0)):n.headcount;tree.forEach(sum);return tree;})();
 const ORG_SCHEMA=[{key:'name',label:'Đơn vị',type:'text',width:300},{key:'code',label:'Mã đơn vị',type:'text',width:160},{key:'manager',label:'Trưởng đơn vị',type:'person',width:200},{key:'headcount',label:'Nhân sự',type:'number',width:100,numberFormat:{preset:'INTEGER'}},{key:'status',label:'Trạng thái',type:'select',width:150,options:opts(['Đang hoạt động','Tạm ngưng'])},{key:'founded',label:'Ngày thành lập',type:'date',width:140},{key:'note',label:'Ghi chú',type:'longtext',width:240}];
 const TASKS=Array.from({length:12},(_,i)=>{const code='TASK-DEMO-'+pad(i+1);return {id:code,code,name:['Chuẩn bị NVL','Đúc phôi','Nguội & đánh bóng','Xi mạ','Gắn đá','Kiểm tra QC'][i%6]+' · Lô '+(i+1),assignee:person(i),due:day(i+3),status:PO_STATUS[i%4],done:i%3===0,
  children:i%3===2?[]:Array.from({length:2+i%2},(_,j)=>{const sc=code+'-'+(j+1);return {id:sc,code:sc,name:'Subtask '+(j+1)+' của lô '+(i+1),assignee:person(i+j+1),due:day(i+4+j),status:PO_STATUS[(i+j)%4],done:j===0,children:j===0?[{id:sc+'-a',code:sc+'-a',name:'Việc con cấp 3 (mock)',assignee:person(j),due:day(i+5),status:'Mới',done:false,children:[]}]:[]};})};});
 const TASK_SCHEMA=[{key:'name',label:'Công việc',type:'text',width:300},{key:'code',label:'Mã',type:'text',width:170},{key:'assignee',label:'Người thực hiện',type:'person',width:200},{key:'due',label:'Hạn',type:'date',width:120},{key:'status',label:'Trạng thái',type:'select',width:140,options:opts(PO_STATUS)},{key:'done',label:'Đã xong',type:'checkbox',width:100}];

 const inlineState={dataset:'org',maxLevels:3};
 const recordFields=[{key:'code',label:'Mã nhân viên',type:'text'},{key:'person',label:'Họ và tên',type:'person'},{key:'dept',label:'Phòng ban',type:'text'},{key:'title',label:'Chức danh',type:'text'},{key:'email',label:'Email',type:'email'},{key:'phone',label:'Điện thoại',type:'text'},{key:'joined',label:'Ngày vào làm',type:'date'},{key:'contract',label:'Loại hợp đồng',type:'select',options:opts(['Chính thức','Thử việc','Thời vụ'])},{key:'manager',label:'Quản lý trực tiếp',type:'person'},{key:'note',label:'Ghi chú',type:'textarea',span:'full'}];
 const EMPLOYEES=Array.from({length:40},(_,i)=>{const p=person(i),code='NV-DEMO-'+pad(i+1,4);return {id:code,code,person:p,dept:['Phòng Đúc','Phòng Nguội','Phòng Bán hàng','Phòng Nhân sự'][i%4],title:['Kỹ thuật viên','Tổ trưởng','Chuyên viên','Trưởng phòng'][i%4],email:'nv'+(i+1)+'@example.invalid',phone:i%5===0?'':'0900 000 '+pad(i,3),joined:day(i%28),contract:['Chính thức','Thử việc','Thời vụ'][i%3],manager:person(i+3),note:i%4===0?LONG:''};});
 const EMP_SCHEMA=[{key:'code',label:'Mã nhân viên',type:'text',width:150},{key:'person',label:'Nhân viên',type:'person',width:240},{key:'dept',label:'Phòng ban',type:'text',width:160},{key:'title',label:'Chức danh',type:'text',width:150},{key:'joined',label:'Ngày vào làm',type:'date',width:130},{key:'contract',label:'Loại hợp đồng',type:'select',width:140,options:opts(['Chính thức','Thử việc','Thời vụ'])}];
 const MATERIALS=Array.from({length:120},(_,i)=>{const code='VT-DEMO-'+pad(i+1,4);return {id:code,code,warehouse:['Kho Nguyên liệu DEMO','Kho Bán thành phẩm DEMO','Kho Thành phẩm DEMO'][i%3],type:['Vàng','Đá','Findings','Bao bì'][Math.floor(i/3)%4],name:['Vàng 18K hạt','Đá CZ 2.0mm','Khóa chốt findings','Hộp nhung DEMO'][Math.floor(i/3)%4]+' #'+(i+1),unit:['chỉ','viên','cái','hộp'][Math.floor(i/3)%4],stock:(i*37)%900,updated:day(i%28)+'T10:15:00',keeper:person(i)};});
 const MAT_SCHEMA=[{key:'code',label:'Mã vật tư',type:'text',width:150},{key:'warehouse',label:'Kho',type:'select',width:200,options:opts(['Kho Nguyên liệu DEMO','Kho Bán thành phẩm DEMO','Kho Thành phẩm DEMO'])},{key:'type',label:'Loại vật tư',type:'select',width:140,options:opts(['Vàng','Đá','Findings','Bao bì'])},{key:'name',label:'Tên vật tư',type:'text',width:220},{key:'unit',label:'ĐVT',type:'text',width:80},{key:'stock',label:'Tồn kho',type:'number',width:110,numberFormat:{semanticType:'quantity'}},{key:'updated',label:'Cập nhật',type:'datetime',width:170},{key:'keeper',label:'Thủ kho',type:'person',width:190}];

 function recordDetail({record,container}){
  const grid=container.ownerDocument.createElement('div');grid.className='hier-record sr-form-grid';grid.style.setProperty('--record-columns','3');grid.dataset.hierRecord=record.code;
  grid.innerHTML=recordFields.map(f=>`<div class="sr-field${f.span==='full'?' sr-full':''}" data-record-field-key="${esc(f.key)}"><span class="sr-field-label">${esc(f.label)}</span><div class="sr-read-value shared-cell-value expanded-cell-content" data-read-field="${esc(f.key)}">${SEVAGO_RECORD_FIELDS.cell(f,record[f.key],{record,mode:'view'})}</div></div>`).join('');
  container.append(grid);return ()=>grid.remove();
 }

 // Business Action demo: move selected Planned Orders to another MPS (mock data only).
 async function moveOrders(store,list,ctx,api,scope){
  const source=store.find(m=>m.code===ctx.parent.code);if(!source||!list.length)return;
  const pickResult=await SEVAGO_SELECTION_DIALOG.open({entityType:'entity',selectionMode:'single',title:'Chọn MPS đích',noun:'MPS',placeholder:'Tìm mã hoặc tên MPS',searchFields:['code','name'],dataSource:store.filter(m=>m.code!==source.code).map(m=>({id:m.code,code:m.code,name:m.name})),confirmLabel:'Chọn MPS'}).promise;
  const target=store.find(m=>m.code===pickResult?.ids?.[0]);if(!target)return;
  const ok=await SEVAGO_MASTER_DIALOG.confirm({title:'Di chuyển '+list.length+' Planned Order?',message:'Planned Order được chuyển từ '+source.code+' sang '+target.code+'. Chỉ thay đổi dữ liệu giả lập của Demo.',summary:[{label:'MPS nguồn',value:source.code},{label:'MPS đích',value:target.code},{label:'Số Planned Order',value:String(list.length)}],items:list.map(r=>r.code),confirmLabel:'Di chuyển'});
  if(!ok)return;const ids=new Set(list.map(r=>r.code)),moving=source.orders.filter(o=>ids.has(o.code));
  source.orders=source.orders.filter(o=>!ids.has(o.code));target.orders.push(...moving);
  api.setData(store.map(rowOf),{resetPage:false});ctx.controller.api.clearSelection();await ctx.reload();registry.get(scope+':2:'+target.code)?.reload?.();
  toast('Đã di chuyển '+moving.length+' Planned Order sang '+target.code+' (mock).');
 }

 const DEFS={
  inline:{title:'01. Inline Hierarchy',text:'Dòng cha và dòng con cùng một bảng, cùng cột, row 36px, indent 24px / cấp, đường nối nét đứt. STT chỉ cho dòng gốc; Search giữ nhánh có kết quả.',
   controls:()=>pick('dataset','Dữ liệu',[['org','Cơ cấu tổ chức'],['task','Task → Subtask']],inlineState.dataset)+pick('maxLevels','Số cấp hiển thị',[[2,'2 cấp'],[3,'3 cấp'],[4,'4 cấp']],inlineState.maxLevels)+btn('expand-all','Mở tất cả')+btn('collapse-all','Thu gọn tất cả'),
   mount:slot=>{const org=inlineState.dataset==='org';return SEVAGO_UI.createTable(slot,base('inline-'+inlineState.dataset,{schema:org?ORG_SCHEMA:TASK_SCHEMA,data:clone(org?ORG:TASKS),defaultPinnedColumns:['name'],selectionLabel:org?'đơn vị':'công việc',searchPlaceholder:'Tìm đơn vị / công việc',
    hierarchy:{column:'name',maxLevels:inlineState.maxLevels,expanded:1,onOverflow:r=>SEVAGO_MASTER_DIALOG.data({title:'Cấp tiếp theo của '+r.name,presentation:'drawer',size:'L',table:{schema:org?ORG_SCHEMA:TASK_SCHEMA,primaryKey:'code',data:(r.children||[]).map(({children,...x})=>x)}})},
    selection:{actions:[{id:'demo-export',label:'Xuất mục đã chọn (Demo)',run:list=>toast('Đã chọn '+list.length+' dòng (mock).')}]},onOpenRecord:r=>openDrawer(r.name,r,org?ORG_SCHEMA:TASK_SCHEMA)}));}},
  expandable:{title:'02. Expandable Row',text:'MPS (Master Table) → Planned Orders (Embedded Table, schema riêng, Header 36px). Bảng con ít dòng hug content, không toolbar mặc định. Mở nhiều dòng cùng lúc.',
   controls:()=>btn('expand-page','Mở tất cả trên trang')+btn('collapse-all','Thu gọn tất cả'),
   mount:slot=>{const store=buildMps(30);return SEVAGO_HIERARCHY_TABLE.create(slot,{...base('expandable'),...trackLevels('expandable'),maxLevels:2,levels:mpsLevels(store)});}},
  multilevel:{title:'03. Multi-level Nested Table',text:'Cấp 1 MPS → cấp 2 Planned Orders (Search) → cấp 3 Đơn hàng nguồn (mock, không phải Business Rule). Recursive theo levels[]; cấu hình số cấp hiển thị, khuyến nghị ≤ 3.',
   controls:()=>pick('levels','Số cấp hiển thị',[[2,'2 cấp'],[3,'3 cấp'],[4,'4 cấp (thử recursive)']],multiState.maxLevels)+btn('open-three','Mở 3 cấp')+btn('collapse-all','Thu gọn tất cả'),
   mount:slot=>{const store=buildMps(24);return SEVAGO_HIERARCHY_TABLE.create(slot,{...base('multilevel'),...trackLevels('multilevel'),maxLevels:multiState.maxLevels,levels:mpsLevels(store,{l2:{toolbar:'search'},l4:true})});}},
  record:{title:'04. Record Detail',text:'Dòng cha mở nhóm thông tin chi tiết read-only (Shared Record Fields), không phải bảng. Container 8px, indent 32px.',
   controls:()=>btn('expand-page','Mở tất cả trên trang')+btn('collapse-all','Thu gọn tất cả'),
   mount:slot=>SEVAGO_UI.createTable(slot,base('record',{schema:EMP_SCHEMA,data:clone(EMPLOYEES),defaultPinnedColumns:['code'],expandable:{column:'code',render:recordDetail},onOpenRecord:r=>openDrawer(r.code,r,EMP_SCHEMA)}))},
  grouped:{title:'05. Grouped Rows',text:'Kho → Loại vật tư → Danh sách vật tư bằng Grouping Engine hiện tại (config.groups). Mở / thu gọn nhóm, tổng nhóm trong Toolbar → Nhóm.',
   controls:()=>'',
   mount:slot=>SEVAGO_UI.createTable(slot,base('grouped',{schema:MAT_SCHEMA,data:clone(MATERIALS),config:{groups:['warehouse','type']}}))},
  actions:{title:'06. Search & Business Actions',text:'Search độc lập trong từng bảng con. Chọn Planned Order → “Di chuyển sang MPS khác” (Shared Selection Dialog + Master Dialog), cập nhật số lượng MPS nguồn và đích trên mock data.',
   controls:()=>btn('collapse-all','Thu gọn tất cả'),
   mount:slot=>{const store=buildMps(12,{po:[4,9]});let api=null;const move={id:'move',label:'Di chuyển sang MPS khác',requiresSelection:true,run:ctx=>moveOrders(store,ctx.controller.api.getSelection(),ctx,api,'actions')};
    const levels=mpsLevels(store,{l2:{toolbar:'search-selection',actions:[move],selectionActions:[{id:'move-selected',label:'Di chuyển sang MPS khác',primary:true,run:(list,ctx)=>moveOrders(store,list,ctx,api,'actions')}]}});
    return SEVAGO_HIERARCHY_TABLE.create(slot,{...base('actions'),...trackLevels('actions'),maxLevels:3,levels,selection:{actions:[{id:'mps-only',label:'Thao tác trên MPS (Demo)',run:list=>toast('Thao tác cấp MPS: '+list.length+' MPS (không ảnh hưởng Planned Order).')}]}}).then(t=>{api=t.api;return t;});}},
  states:{title:'07. UI States',text:'Empty / Loading / Error / Retry / No Search Results chỉ xuất hiện trong bảng con bị ảnh hưởng; Master Table không bị thay bằng Error Page.',
   controls:()=>['collapsed:Default Collapsed','single:Single Row Expanded','multiple:Multiple Rows Expanded','three:Three Levels Expanded','empty:Empty Child','loading:Loading Child','error:Child API Error','no-search:No Search Results','readonly:Read-only','editable:Editable + Actions','long:Long Content'].map(x=>{const [k,l]=x.split(':');return `<button type="button" class="btn" data-hier-state="${k}">${esc(l)}</button>`;}).join(''),
   mount:slot=>{const store=buildMps(8,{po:[3,5],long:true}),labels=['Có dữ liệu','Bảng con rỗng','Đang tải (4 giây)','Lỗi API → Thử lại','Không có kết quả tìm kiếm','Read-only','Nội dung dài','Editable + Business Actions'];
    store.forEach((m,i)=>{m.name=labels[i]+' · '+m.code;m.scenario=['data','empty','loading','error','search','readonly','long','editable'][i];if(i===1)m.orders=[];});const failed=new Set();let api=null;
    const levels=mpsLevels(store,{l2:{toolbar:p=>p.scenario==='editable'?'search-selection':p.scenario==='search'?'search':'none',actions:p=>p.scenario==='editable'?[{id:'move',label:'Di chuyển sang MPS khác',requiresSelection:true,run:ctx=>moveOrders(store,ctx.controller.api.getSelection(),ctx,api,'states')}]:[],
     load:async p=>{const m=store.find(x=>x.code===p.code);if(m.scenario==='loading')await wait(4000);else await wait(250);if(m.scenario==='error'&&!failed.has(m.code)){failed.add(m.code);throw Error('API DEMO 503');}return m.orders.map(poRow);}}});
    return SEVAGO_HIERARCHY_TABLE.create(slot,{...base('states'),...trackLevels('states'),maxLevels:3,levels}).then(t=>{api=t.api;stateFailures=failed;return t;});}},
  stress:{title:'08. Responsive & Stress Test',text:'1.000 MPS (phân trang 50), 2–30 Planned Orders mỗi MPS, nhiều cột, ghim cột, cuộn ngang trong vùng bảng. Một vùng cuộn dọc chính.',
   controls:()=>btn('open-10','Mở 10 dòng đầu')+btn('expand-page','Mở tất cả trên trang')+btn('open-three','Mở 3 cấp × 3 dòng')+btn('collapse-all','Thu gọn tất cả')+'<output class="hier-demo-metrics" data-hier-metrics>—</output>',
   mount:slot=>{const store=buildMps(1000,{po:[2,30]});return SEVAGO_HIERARCHY_TABLE.create(slot,{...base('stress'),...trackLevels('stress'),maxLevels:3,levels:mpsLevels(store,{l2:{delay:0,maxHeight:360,toolbar:'search'},l3:{delay:0,toolbar:'search'}})});}}
 };
 const multiState={maxLevels:3};let stateFailures=new Set();

 /* ---------- Lifecycle ---------- */
 async function mountScenario(key){
  const def=DEFS[key];let entry=mounted.get(key);if(entry)return entry;
  const section=document.createElement('div');section.className='hier-demo-scenario';section.dataset.hierScenario=key;
  section.innerHTML=bar(key,def.title,def.text,def.controls())+'<div class="sevago-grid-slot hier-demo-slot" data-hier-slot></div>';host.append(section);
  entry={key,section,slot:section.querySelector('[data-hier-slot]'),table:null,ready:null};mounted.set(key,entry);SEVAGO_FORM_FIELDS?.watch?.(section.querySelector('.hier-demo-bar'));
  section.addEventListener('click',e=>onControl(entry,e));section.addEventListener('change',e=>onSelect(entry,e));
  entry.ready=Promise.resolve(def.mount(entry.slot)).then(t=>{entry.table=t;return entry;});return entry.ready;
 }
 async function remount(entry){const key=entry.key;for(const id of [...registry.keys()])if(id.startsWith(key+':'))registry.delete(id);entry.table?.destroy();entry.section.remove();mounted.delete(key);const next=await mountScenario(key);next.section.hidden=active!==key;return next;}
 function metrics(entry,started){const out=entry.section.querySelector('[data-hier-metrics]');if(!out)return;requestAnimationFrame(()=>{const s=entry.table.api.getHierarchy();out.textContent='Render '+Math.round(performance.now()-started)+' ms · Detail mở: '+s.detailRows+' · Dòng hiển thị: '+s.visibleRows+' · Windowing: '+(s.windowing?'bật':'tắt');});}
 async function openThree(entry,count){const api=entry.table.api,ids=api.getRows().slice(0,count).map(r=>r.id);for(const id of ids)api.expandRow(id,true);for(const id of ids){const c=await child(entry.key,2,id);const first=c?.controller.api.getRows()[0];if(first)c.controller.api.expandRow(first.id,true);}}
 async function onControl(entry,e){const b=e.target.closest('[data-hier-action],[data-hier-state]');if(!b||!entry.table)return;const api=entry.table.api,started=performance.now();
  if(b.dataset.hierState)return applyState(entry,b.dataset.hierState);
  switch(b.dataset.hierAction){
   case 'expand-all':api.expandAll({kind:'tree'});break;
   case 'collapse-all':api.collapseAll();break;
   case 'expand-page':api.expandAll({kind:'detail'});break;
   case 'open-10':api.getRows().slice(0,10).forEach(r=>api.expandRow(r.id,true));break;
   case 'open-three':await openThree(entry,3);break;
  }metrics(entry,started);
 }
 async function onSelect(entry,e){const s=e.target.closest('[data-hier-select]');if(!s)return;const v=s.value;
  if(s.dataset.hierSelect==='dataset')inlineState.dataset=v;if(s.dataset.hierSelect==='maxLevels')inlineState.maxLevels=Number(v);if(s.dataset.hierSelect==='levels')multiState.maxLevels=Number(v);await remount(entry);}
 async function applyState(entry,state){const api=entry.table.api,rows=api.getRows(),code=s=>rows.find(r=>r.scenario===s)?.id||rows[['data','empty','loading','error','search','readonly','long','editable'].indexOf(s)]?.id;
  api.collapseAll();
  const open=s=>api.expandRow(code(s),true);
  switch(state){
   case 'collapsed':return;
   case 'single':open('data');return;
   case 'multiple':open('data');open('readonly');open('long');return;
   case 'three':{open('data');const c=await child('states',2,code('data'));const first=c?.controller.api.getRows()[0];if(first)c.controller.api.expandRow(first.id,true);return;}
   case 'empty':open('empty');return;
   case 'loading':open('loading');return;
   case 'error':stateFailures.delete(code('error'));open('error');return;
   case 'no-search':{open('search');const c=await child('states',2,code('search'));c?.controller.api.setSearch('KHÔNG-TỒN-TẠI-DEMO');return;}
   case 'readonly':open('readonly');return;
   case 'editable':open('editable');return;
   case 'long':open('long');return;
  }
 }
 async function show(key,parent,before){ensureHost(parent,before);if(!DEFS[key])key='inline';active=key;host.hidden=false;
  for(const [k,entry] of mounted){entry.section.hidden=k!==key;entry.table?.api[k===key?'resume':'suspend']?.();}
  const entry=await mountScenario(key);if(active===key){entry.section.hidden=false;entry.table?.api.resume?.();}return entry;}
 function hide(){if(!host)return;host.hidden=true;active=null;for(const entry of mounted.values())entry.table?.api.suspend?.();}
 function snapshot(){return {active,scenarios:SCENARIOS.map(([k])=>k),mounted:[...mounted.keys()],children:[...registry.keys()],hierarchy:active?mounted.get(active)?.table?.api.getHierarchy():null};}
 return Object.freeze({scenarios:SCENARIOS,show,hide,snapshot,table:key=>mounted.get(key)?.table||null,ready:key=>mounted.get(key)?.ready||null,child:(scope,level,parentId)=>registry.get(scope+':'+level+':'+parentId)||null});
})();
