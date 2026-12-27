/* SEVAGO grid: one controller; records are separate from view configuration. */
(() => {
'use strict';
const instanceRoots=new WeakMap();
function createTableInstance(instanceOptions={}){
const document=instanceOptions.root||globalThis.document,window=document.defaultView||globalThis.window;
if(document.nodeType!==9)throw new TypeError('Table root phải là Document; dùng SEVAGO_GRID_HOST.create cho DOM container.');
if(instanceRoots.has(document))throw new Error('DOM root này đã có một Table instance.');
const location=window.location,history=window.history;
globalThis.SEVAGO_ICON.hydrate(document);
const lifetime=new window.AbortController();let destroyed=false;
const listen=(target,type,handler,options={})=>target.addEventListener(type,handler,{...(typeof options==='boolean'?{capture:options}:options),signal:lifetime.signal});
const custom=Boolean(instanceOptions.schema);
// Filter First Column Menu: the Column Filter is rendered inside the Column Menu of every table (opt out: filterFirst:false).
const FILTER_FIRST=instanceOptions.columnMenu?.filterFirst!==false;
// Page-size choices are instance configuration (Embedded Mode uses smaller pages); defaults keep 50 / 100 / Tất cả.
const PAGE_SIZES=Array.isArray(instanceOptions.pageSizes)&&instanceOptions.pageSizes.length?instanceOptions.pageSizes.filter(v=>v==='all'||Number.isInteger(v)&&v>0):[50,100,'all'],DEFAULT_PAGE_SIZE=PAGE_SIZES.includes(instanceOptions.pageSize)?instanceOptions.pageSize:PAGE_SIZES.includes(50)?50:PAGE_SIZES[0];
let sourceRecords=instanceOptions.data?JSON.parse(JSON.stringify(instanceOptions.data)):null;
const $ = (s, root=document) => root.querySelector(s), $$ = (s,root=document) => [...root.querySelectorAll(s)];
// Keep the same shared button when its page header adopts it across Documents.
const primaryActionElement=$('#create'),headerRoot=$('#data-table thead');
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = v => JSON.parse(JSON.stringify(v));
const NUM=globalThis.SEVAGO_NUMBER,CELL=globalThis.SEVAGO_CELL;
const attachmentView=globalThis.SEVAGO_ATTACHMENTS.create({document,policy:file=>file.policy||{}});
function attachmentFiles(record,column){const v=value(record,column.key),type=column.type;let files=globalThis.SEVAGO_ATTACHMENTS.normalize(v,type);
 if(column.key==='g_attachment'&&S.mode==='gallery')files=files.map(f=>({...f,mimeType:'text/plain',content:attachmentText(record),size:new TextEncoder().encode(attachmentText(record)).length}));
 return files.map(file=>{const policy={view:true,preview:true,download:true};for(const rule of [instanceOptions.attachments?.permissions,column.attachments?.permissions]){try{const next=typeof rule==='function'?rule(file,{record,column,role:S.role}):rule;if(next===false)policy.view=policy.preview=policy.download=false;else if(next)for(const action of ['view','preview','download'])policy[action]&&=next[action]!==false;}catch{policy.view=policy.preview=policy.download=false;}}return {...file,policy};});
}
function attachmentLabel(record,column){return attachmentFiles(record,column).filter(f=>attachmentView.access(f).view).map(f=>f.name).join('; ');}
const fmt=v=>NUM.format(v);
const icon=(name,cls='',options={})=>globalThis.SEVAGO_ICON.create({name:name==='tag'?'tagLabel':name,size:18,className:'ico '+cls,...options},{document}).outerHTML;

const types = [
 ['text','Text','Văn bản',170],['longtext','Long Text','Ghi chú dài',220],['number','Number','Số lượng',110],['currency','Currency','Giá trị',150],['select','Single Select','Trạng thái',145],['multiselect','Multi Select','Nhiều nhãn',210],['person','Person','Người phụ trách',175],['group','Group','Nhóm phụ trách',170],['date','Date','Ngày',140],['datetime','DateTime','Ngày giờ',180],['checkbox','Checkbox','Đã duyệt',110],['image','Image','Ảnh',100],['images','Multiple Images','Nhiều ảnh',140],['attachment','Attachment','Tệp đính kèm',180],['url','URL','Website',185],['email','Email','Email',185],['phone','Phone','Điện thoại',155],['barcode','Barcode','Mã vạch',170],['qrcode','QR Code','Mã QR',170],['formula','Formula','Thành tiền',160],['lookup','Lookup','Tra cứu',180],['relation','Relation','Bản ghi liên quan',180],['oneway','One-way Link','Liên kết một chiều',180],['twoway','Two-way Link','Liên kết hai chiều',180],['progress','Progress','Tiến độ',150],['rating','Rating','Đánh giá',145],['location','Location','Vị trí',180],['signature','Signature','Chữ ký',180],['flow','Flow','Luồng duyệt',165],['button','Button','Hành động',150],['numbering','Numbering','Số thứ tự',145],['createdby','Created By','Người tạo',175],['modifiedby','Modified By','Người sửa',175],['createdtime','Created Time','Thời gian tạo',180],['modifiedtime','Modified Time','Thời gian sửa',180]
];
const typeIcon=CELL.iconNames;
const ERP_SCHEMA=[
 ['maOrder','Mã Order','text',135],['orderType','Order Type','select',165],['maKH','Mã khách hàng','text',135],['tenKH','Tên khách hàng','person',200],['khuVuc','Khu vực giao hàng','multiselect',190],['tuoiVang','Tuổi vàng','select',105],['maItem','Mã Item','relation',150],['tenItem','Tên Item','text',190],['tongSL','Tổng SL sản phẩm','number',145],['ngayGH','Ngày giao hàng yêu cầu','datetime',190],['ghiChu','Ghi chú','longtext',220],['ttOrder','Trạng thái Order','select',150],['ttKeHoach','Trạng thái kế hoạch','select',165],['ttSanXuat','Trạng thái sản xuất','select',170],['nguoiTao','Người tạo','createdby',175]
].map(([key,label,type,width])=>({key,label,type,width,...(key==='tongSL'?{numberFormat:{preset:'INTEGER'}}:{})}));
const GAL_SCHEMA=[{key:'maOrder',label:'Mã Order',type:'text',width:135},{key:'cellState',label:'Trạng thái Cell',type:'select',width:140},...types.map(([type,en,label,width])=>({key:'g_'+type,label:`${label} · ${en}`,type,width}))];
const RC_SCHEMA=[['maOrder','Mã phiếu nhập','text',140],['tenKH','Nguồn','person',220],['image','Ảnh','image',100],['created','Ngày tạo','date',150],['ttOrder','Trạng thái','select',150],['ghiChu','Ghi chú','longtext',220]].map(([key,label,type,width])=>({key,label,type,width}));
if(instanceOptions.schema)instanceOptions={...instanceOptions,schema:instanceOptions.schema.map(CELL.column)};
const schema = mode => instanceOptions.schema|| (mode==='gallery'?GAL_SCHEMA:mode==='receipts'?RC_SCHEMA:ERP_SCHEMA);
const customers=[['KH-01234','Jewelry Co. Ltd'],['KH-01235','Golden Star Co.'],['KH-01236','Diamond House'],['KH-01237','Luxury Gems Ltd'],['KH-01238','Bright Jewelry']];
const items=[['SP-AU-0012','Nhẫn kim cương'],['SP-AU-0045','Dây chuyền vàng'],['SP-AU-0078','Vòng tay bạc'],['SP-AU-0091','Hoa tai ngọc trai'],['SP-AU-0102','Lắc tay vàng 18K']];
const people=['Nguyễn Văn A','Trần Thị B','Lê Văn C','Phạm Thị D'];
const orderStates=['Mới','Đang xử lý','Hoàn thành','Đã huỷ'];
const tagList=['TP.HCM','Hà Nội','Đà Nẵng','Cần Thơ','Hải Phòng','Đồng Nai','Bình Dương','Khu vực giao hàng có tên rất dài cần kiểm tra và xác nhận','Quảng Ninh','Huế','Nha Trang','Quy Nhơn','Vũng Tàu'];
const STORAGE=instanceOptions.storageKey||'sevago-grid-v2';
function readStore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
let saved=readStore(STORAGE,{});
const dataKey='sevago-records-v2';
function sampleRecords(){return Array.from({length:1200},(_,i)=>{
 const c=customers[i%5],item=items[i%5],n=i+1;
 return {id:`order-${n}`,maOrder:`SO-${String(n).padStart(5,'0')}`,orderType:i%5===0?'Group Purchase Order':'Sales Order',maKH:c[0],tenKH:c[1],khuVuc:tagList.slice(0,[1,2,13,0,10][i%5]),tuoiVang:['18K','14K','24K','10K'][i%4],maItem:item[0],tenItem:item[1],tongSL:i%23===0?0:(i%80)+2,ngayGH:`2026-${String(i%12+1).padStart(2,'0')}-${String(i%28+1).padStart(2,'0')}T09:30`,ghiChu:i%7===0?'Đối chiếu thông số kỹ thuật, kiểm tra bề mặt và trọng lượng vàng trước khi đóng gói. Liên hệ khách hàng để xác nhận địa chỉ giao hàng và thời gian nghiệm thu.':i%3===0?'Giao trước 10h sáng':'',ttOrder:orderStates[i%4],ttKeHoach:i%3?'Chưa lập KH':'Đã lập KH',ttSanXuat:['Chưa SX','Đang SX','Hoàn tất SX'][i%3],nguoiTao:people[i%4],created:'2026-11-01T09:30',modified:'2026-11-25T14:25',locked:i%47===46,category:i%3};
 });}
const initialData=()=>{if(sourceRecords)return JSON.parse(JSON.stringify(sourceRecords));const d=sampleRecords(),custom=readStore(dataKey,[]);if(Array.isArray(custom))custom.forEach(r=>{const idx=d.findIndex(x=>x.id===r.id);if(idx>=0)d[idx]=r;else d.unshift(r);});return d;};
const initialReceipts=()=>{if(custom)return [];const a=readStore('seva-receipts-v1',[]);return Array.isArray(a)?a.map((r,i)=>({...r,id:String(r.id||i).startsWith('receipt-')?r.id:`receipt-${r.id||i}`,maOrder:r.code,tenKH:r.source,ttOrder:r.state,ghiChu:r.note,created:r.created,tongSL:0,receipt:true})):[];};
function defaultConfig(mode){const fields=schema(mode);return {columnStructure:defaultColumnStructure(mode),columns:fields.map(c=>({key:c.key,width:c.width,hidden:Boolean(c.hidden),pinned:c.key===(instanceOptions.primaryKey||'maOrder')})),filters:[],logic:'and',sorts:[],groups:[],rules:[],status:'',statusChip:'',tab:0,date:'',aggregate:mode==='gallery'?'g_number':'tongSL',scope:'filtered'};}
let moduleSuspended=false;
const S={records:initialData(),receipts:initialReceipts(),mode:'erp',config:{...defaultConfig('erp'),...(instanceOptions.config||{})},views:Array.isArray(saved.views)?saved.views:[],viewId:'default',working:{},role:['viewer','editor','admin'].includes(saved.role)?saved.role:'admin',selected:new Set(),selectedColumns:new Set(),columnAnchor:null,anchorRow:null,focus:null,range:null,copied:null,dragging:false,page:1,size:DEFAULT_PAGE_SIZE,collapsed:new Set(),query:'',searchValues:[],searchMode:'contains',searchUndo:null,searchMatches:new Map(),searchField:'all',hits:[],hit:-1,filtered:[],pageRows:[],flat:[],state:'normal',menu:null,detail:null,lastRefresh:new Date().toISOString(),category:0,version:0};
const H={row:36,head:36};
const fields=()=>schema(S.mode),field=k=>fields().find(c=>c.key===k), configCol=k=>S.config.columns.find(c=>c.key===k);
function numberColumn(c){return {...c,numberFormat:configCol(c.key)?.numberFormat??c.numberFormat};}
function formattedNumber(v,c){return NUM.format(v,numberColumn(c));}
const numericHTML=CELL.number;
const initialTableConfig=clone(S.config);
const viewIdentity={userId:instanceOptions.userId||'demo-user',moduleId:instanceOptions.moduleId||'recruitment',pageId:instanceOptions.pageId||instanceOptions.id||'orders',tableId:instanceOptions.id||'legacy-orders',schemaVersion:String(instanceOptions.schemaVersion||'1')};
let viewState={views:[],defaultViewId:'default'},activeViewId='default',toolbarPresentation=null;
const viewStorageKey=()=> 'sevago-views-v12:'+encodeURIComponent(JSON.stringify([viewIdentity.userId,viewIdentity.moduleId,viewIdentity.pageId,viewIdentity.tableId,S.mode]));
const requiredColumn=key=>Boolean(field(key)?.required||field(key)?.hideable===false);
const movableColumn=key=>field(key)?.reorderable!==false;
const resizableColumn=key=>!field(key)?.fixedWidth&&!field(key)?.widthLocked&&field(key)?.resizable!==false;
function defaultTableConfig(){return S.mode==='erp'?clone(initialTableConfig):defaultConfig(S.mode);}
function reconcileConfig(config){
 const defaults=defaultTableConfig(),valid=new Set(fields().map(c=>c.key)),seen=new Set(),columns=[];
 for(const c of [...(Array.isArray(config?.columns)?config.columns:[]),...defaults.columns]){if(!c||!valid.has(c.key)||seen.has(c.key))continue;seen.add(c.key);const d=defaults.columns.find(d=>d.key===c.key);columns.push({...d,...c,width:Math.max(72,Number(c.width)||d.width),hidden:requiredColumn(c.key)?false:Boolean(c.hidden)});}
 for(const [index,c]of defaults.columns.entries())if(!movableColumn(c.key)){const from=columns.findIndex(x=>x.key===c.key);const [locked]=columns.splice(from,1);columns.splice(index,0,locked);}
 if(columns.every(c=>c.hidden)&&columns.length)columns[0].hidden=false;
 const result={...defaults,...clone(config||{}),columns};result.filters=(Array.isArray(result.filters)?result.filters:[]).filter(f=>f&&valid.has(f.field));result.sorts=(Array.isArray(result.sorts)?result.sorts:[]).filter((v,i,a)=>v&&valid.has(v.field)&&a.findIndex(x=>x?.field===v.field)===i);result.groups=(Array.isArray(result.groups)?result.groups:[]).filter(key=>valid.has(key));result.columnStructure=reconcileColumnStructure(config?.columnStructure,columns);const canonical=canonicalColumnConfig(columns,result.columnStructure,defaults);result.columns=canonical.columns;result.columnStructure=reconcileColumnStructure(canonical.groups,canonical.columns);result.rules=normalizeRules(result.rules);result.filterGroups=sanitizeGroups(result.filterGroups||[]);return result;
}
function viewConfig(){const config={};for(const key of ['columns','columnStructure','filters','filterGroups','logic','sorts','groups','rules','date','status','aggregate','scope'])if(S.config[key]!==undefined)config[key]=clone(S.config[key]);return {config,pageSize:S.size};}
function currentViewName(){return viewState.views.find(v=>v.id===activeViewId)?.name||'Mặc định';}
function persistViews(){const payload={...viewState,identity:viewIdentity};try{localStorage.setItem(viewStorageKey(),JSON.stringify(payload));const result=instanceOptions.onViewsChange?.(clone(payload));if(result?.catch)result.catch(error=>toast('Đồng bộ chế độ xem thất bại: '+error.message,'error'));return true;}catch(error){toast('Không thể lưu chế độ xem: '+error.message,'error');return false;}}
function loadViews(){const store=readStore(viewStorageKey(),null);const legacy=!store&&!custom?S.views.filter(v=>v&&v.mode===S.mode).map(v=>({...v,...viewIdentity,config:reconcileConfig(v.config||{}),pageSize:50})):[];viewState=store&&Array.isArray(store.views)?{views:store.views.filter(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&v.config&&typeof v.config==='object'),defaultViewId:store.defaultViewId||'default'}:{views:legacy,defaultViewId:'default'};activeViewId='default';if(viewState.defaultViewId!=='default'&&viewState.views.some(v=>v.id===viewState.defaultViewId))applySavedView(viewState.defaultViewId);}
function clearTransientSelection(){S.selected.clear();S.anchorRow=null;S.range=null;S.focus=null;S.copied=null;clearColumnSelection();}
function applySavedView(id){const view=viewState.views.find(v=>v.id===id);if(id!=='default'&&!view)return;activeViewId=id;const sourceTab=S.config.tab;S.config=reconcileConfig(view?.config||defaultTableConfig());S.config.tab=sourceTab;if(S.searchField!=='all'&&!S.config.columns.some(c=>c.key===S.searchField&&!c.hidden))S.searchField='all';S.size=PAGE_SIZES.includes(view?.pageSize)?view.pageSize:DEFAULT_PAGE_SIZE;clearTransientSelection();$('#table-scroll').scrollTop=0;$('#table-scroll').scrollLeft=0;configChanged();}
function savePersonalView(name,id=null){name=String(name||'').trim().slice(0,80);if(!name)throw Error('Vui lòng nhập tên chế độ xem.');if(viewState.views.some(v=>v.name===name&&v.id!==id))throw Error('Tên chế độ xem đã tồn tại.');const existing=viewState.views.find(v=>v.id===id),view={...viewConfig(),id:existing?.id||'view-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,...viewIdentity};if(existing)Object.assign(existing,view);else viewState.views.push(view);activeViewId=view.id;persistViews();renderToolbar();return clone(view);}
function resetDefaultView(){const baseline=viewState.views.find(v=>v.id===activeViewId)?.config||defaultTableConfig();if(JSON.stringify(reconcileConfig(baseline))!==JSON.stringify(S.config)||S.size!==50)confirmAction('Khôi phục chế độ xem mặc định?','Các thay đổi chưa lưu sẽ mất. Saved Views và dữ liệu được giữ nguyên.',()=>applySavedView('default'));else applySavedView('default');}
function resetTableLayout(confirm=true){const reset=()=>{const defaults=reconcileConfig(defaultTableConfig());S.config.columns=defaults.columns;S.config.columnStructure=defaults.columnStructure;columnLayoutChanged();};const savedColumns=viewState.views.find(v=>v.id===activeViewId)?.config?.columns||defaultTableConfig().columns;if(confirm&&(JSON.stringify(S.config.columns)!==JSON.stringify(savedColumns)||JSON.stringify(S.config.columnStructure)!==JSON.stringify(viewState.views.find(v=>v.id===activeViewId)?.config?.columnStructure||defaultTableConfig().columnStructure)))confirmAction('Khôi phục cấu hình bảng?','Thay đổi cột chưa lưu sẽ mất. Bộ lọc, tìm kiếm và sắp xếp được giữ nguyên.',reset);else reset();}
// Column Structure and Column State are shared by Header, Management and Saved Views.
function defaultColumnStructure(mode){
 if(Array.isArray(instanceOptions.columnStructure))return clone(instanceOptions.columnStructure);
 if(instanceOptions.columnGroups!==true)return [];
 const groups=[];let previous=null;
 for(const c of schema(mode)){const label=typeof c.group==='string'?c.group:'';if(!label){previous=null;continue;}if(!previous||previous.label!==label){previous={id:'schema-'+encodeURIComponent(label)+'-'+groups.length,label,columns:[],source:'schema',required:Boolean(c.groupRequired),locked:Boolean(c.groupLocked)};groups.push(previous);}previous.columns.push(c.key);previous.required||=Boolean(c.groupRequired);previous.locked||=Boolean(c.groupLocked);}
 return groups;
}
function reconcileColumnStructure(proposed,columns){
 const valid=new Set(columns.map(c=>c.key)),defaults=defaultTableConfig().columnStructure||[],used=new Set(),ids=new Set(),result=[];
 const candidates=[...defaults.filter(g=>g.required||g.locked),...(Array.isArray(proposed)?proposed:defaults)];
 for(const item of candidates){if(!item||!Array.isArray(item.columns))continue;const id=String(item.id||'');if(!id||ids.has(id))continue;const baseline=defaults.find(g=>g.id===id),protectedGroup=baseline?.required||baseline?.locked,label=String(protectedGroup?baseline.label:item.label||'').trim();if(!label)continue;
  const keys=(protectedGroup?baseline.columns:item.columns).filter(k=>valid.has(k)&&!used.has(k));if(!keys.length)continue;keys.forEach(k=>used.add(k));ids.add(id);result.push({id,label,columns:columns.filter(c=>keys.includes(c.key)).map(c=>c.key),source:baseline?'schema':'view',required:Boolean(baseline?.required),locked:Boolean(baseline?.locked)});
 }
 return result.sort((a,b)=>columns.findIndex(c=>a.columns.includes(c.key))-columns.findIndex(c=>b.columns.includes(c.key)));
}
function canonicalColumnConfig(columns,groups,defaults){
 const pack=(list,structure)=>columnStructureUnits(list,structure).flatMap(unit=>unit.columns),sameLocks=list=>list.every((c,i)=>movableColumn(c.key)||columns[i]?.key===c.key);
 const packed=pack(columns,groups);if(sameLocks(packed))return {columns:packed,groups};
 // An incompatible old View cannot move a Page-locked field. Retain field state,
 // restore genuine schema structure/order, and discard only invalid view grouping.
 const rank=new Map(defaults.columns.map((c,i)=>[c.key,i])),ordered=columns.slice().sort((a,b)=>(rank.get(a.key)??1e9)-(rank.get(b.key)??1e9));
 return {columns:ordered,groups:reconcileColumnStructure(defaults.columnStructure,ordered)};
}
function columnGroupFor(key,groups=S.config.columnStructure){return (groups||[]).find(g=>g.columns.includes(key))||null;}
function columnStructureUnits(columns=S.config.columns,groups=S.config.columnStructure){
 const units=[],seen=new Set();for(const c of columns){const g=columnGroupFor(c.key,groups);if(g){if(!seen.has(g.id)){seen.add(g.id);units.push({id:g.id,label:g.label,group:g,columns:columns.filter(c=>g.columns.includes(c.key))});}}else units.push({id:c.key,columns:[c]});}return units;
}
const columnManagementCollapsed=new Set();
function columnLayoutChanged(){const structure=reconcileColumnStructure(S.config.columnStructure,S.config.columns),canonical=canonicalColumnConfig(S.config.columns,structure,defaultTableConfig());S.config.columns=canonical.columns;S.config.columnStructure=reconcileColumnStructure(canonical.groups,canonical.columns);S.version++;refresh();}
function validColumnOrder(next){return next.every((c,i)=>movableColumn(c.key)||S.config.columns[i]?.key===c.key);}
function moveColumnItems(keys,targetKeys,after=false,commit=true,options={}){
 const cols=S.config.columns,source=new Set(keys),targets=new Set(targetKeys);if(!source.size||!targets.size||[...source].some(k=>targets.has(k)||!configCol(k)||!movableColumn(k)))return false;
 const sourceGroup=columnGroupFor(keys[0]),targetGroup=columnGroupFor(targetKeys[0]),whole=Boolean(options.wholeGroup);
 if(sourceGroup?.locked)return false;
 const changesGroup=!whole&&sourceGroup?.id!==targetGroup?.id;
 if(changesGroup&&(sourceGroup?.required||sourceGroup?.locked||targetGroup?.required||targetGroup?.locked))return false;
 if(whole&&targetGroup)targetGroup.columns.forEach(k=>targets.add(k));
 if([...source].some(k=>targets.has(k)))return false;
 const moving=cols.filter(c=>source.has(c.key)),rest=cols.filter(c=>!source.has(c.key)),indexes=rest.map((c,i)=>targets.has(c.key)?i:-1).filter(i=>i>=0);if(!indexes.length)return false;
 const at=after?Math.max(...indexes)+1:Math.min(...indexes),next=rest.slice();next.splice(at,0,...moving);if(!validColumnOrder(next))return false;
 if(!changesGroup&&next.every((c,i)=>c===cols[i])&&!options.allowNoop)return false;
 if(commit){if(changesGroup){S.config.columnStructure.forEach(g=>{g.columns=g.columns.filter(k=>!source.has(k));if(g.id===targetGroup?.id)g.columns.push(...keys);});if(targetGroup){const members=next.filter(c=>targetGroup.columns.includes(c.key)),pinned=members.some(c=>c.pinned);members.forEach(c=>c.pinned=pinned);}}S.config.columns=next;columnLayoutChanged();}return true;
}
function moveConfiguredColumn(key,target,after=false){return moveColumnItems([key],[target],after);}
function pinColumnKeys(keys,pinned){const selected=new Set(keys);for(const key of keys){const g=columnGroupFor(key);if(g)g.columns.forEach(k=>selected.add(k));}S.config.columns.forEach(c=>{if(selected.has(c.key))c.pinned=pinned;});columnLayoutChanged();}
function editColumnGroup(id,label,members){
 label=String(label||'').trim();const existing=S.config.columnStructure.find(g=>g.id===id),keys=[...new Set(members||[])].filter(k=>field(k));
 if(!label||!keys.length)return {ok:false,message:'Nhập tên nhóm và chọn ít nhất một cột.'};
 if(existing?.required||existing?.locked)return {ok:false,message:'Nhóm này được khóa theo cấu hình Page.'};
 const oldMembers=new Set(existing?.columns||[]);
 for(const k of keys){const previous=columnGroupFor(k);if((!oldMembers.has(k)&&!movableColumn(k))||previous&&previous.id!==id&&(previous.required||previous.locked))return {ok:false,message:'Không thể chuyển cột hoặc nhóm đang khóa.'};}
 if(existing&&existing.columns.some(k=>!keys.includes(k)&&!movableColumn(k)))return {ok:false,message:'Không thể đưa cột đang khóa ra khỏi nhóm.'};
 const wanted=new Set(keys),ordered=existing?[...existing.columns.filter(k=>wanted.has(k)),...keys.filter(k=>!oldMembers.has(k))]:keys,selected=ordered.map(k=>configCol(k)),first=existing?S.config.columns.findIndex(c=>existing.columns.includes(c.key)):S.config.columns.findIndex(c=>wanted.has(c.key)),rest=S.config.columns.filter(c=>!wanted.has(c.key));let at=S.config.columns.slice(0,first).filter(c=>!wanted.has(c.key)).length;const origin=existing?null:columnGroupFor(keys[0]);if(origin){const last=rest.map((c,i)=>origin.columns.includes(c.key)?i:-1).filter(i=>i>=0);if(last.length)at=Math.max(...last)+1;}const next=rest.slice();next.splice(at,0,...selected);
 if(!validColumnOrder(next))return {ok:false,message:'Không thể di chuyển qua vị trí cột đã khóa.'};
 const groupId=id||'cg-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),groups=S.config.columnStructure.filter(g=>g.id!==id).map(g=>({...g,columns:g.columns.filter(k=>!wanted.has(k))}));
 if(!existing||keys.some(k=>!oldMembers.has(k))||existing.columns.some(k=>!wanted.has(k))){const pinned=selected.some(c=>c.pinned);selected.forEach(c=>c.pinned=pinned);}groups.push({id:groupId,label,columns:keys,source:existing?.source||'view'});S.config.columns=next;S.config.columnStructure=groups;columnLayoutChanged();return {ok:true,id:groupId};
}
function ungroupColumns(id){const g=S.config.columnStructure.find(g=>g.id===id);if(!g||g.required||g.locked||g.columns.some(k=>!movableColumn(k)))return {ok:false,message:'Nhóm hoặc cột đang khóa theo cấu hình Page.'};S.config.columnStructure=S.config.columnStructure.filter(g=>g.id!==id);columnLayoutChanged();return {ok:true};}
function assignColumnGroup(keys,id){
 if(id){const target=S.config.columnStructure.find(g=>g.id===id);if(!target)return {ok:false,message:'Nhóm không còn tồn tại.'};return editColumnGroup(id,target.label,[...target.columns,...keys]);}
 const moving=new Set(keys),groups=clone(S.config.columnStructure);for(const key of keys){const g=columnGroupFor(key);if(!movableColumn(key)||g?.required||g?.locked)return {ok:false,message:'Không thể chuyển cột đang khóa.'};}
 // Removed children land after their former group; other columns keep relative order.
 let next=S.config.columns.slice();for(const key of keys){const g=columnGroupFor(key);if(!g)continue;const c=next.find(c=>c.key===key);next=next.filter(c=>c.key!==key);let at=-1;next.forEach((c,i)=>{if(g.columns.includes(c.key))at=i;});next.splice(at+1,0,c);}
 if(!validColumnOrder(next))return {ok:false,message:'Không thể di chuyển qua cột đã khóa.'};groups.forEach(g=>g.columns=g.columns.filter(k=>!moving.has(k)));S.config.columns=next;S.config.columnStructure=groups;columnLayoutChanged();return {ok:true};
}
// Base/user widths live in config; computed widths exist only in these clones.
function displayColumns(){
 const flexibleTypes=new Set(['text','longtext','person','createdby','modifiedby','relation','oneway','twoway','lookup','url','email','phone','location','attachment','multiselect','group']);
 const columns=S.config.columns.map(c=>({...field(c.key),...c})).filter(c=>field(c.key)&&!c.hidden).map(c=>{
  const definition=field(c.key),min=Math.max(72,Number(c.minWidth)||72),max=Math.max(min,Number(c.maxWidth)||Infinity);
  const width=Math.max(min,Math.min(max,Number(c.width)||definition.width||min));
  return {...c,width,baseWidth:width,userWidth:c.widthCustomized===true||(c.widthCustomized!==false&&c.width!==definition.width),fixedWidth:c.fixedWidth===true||c.widthLocked===true,grow:c.flexGrow===undefined?(flexibleTypes.has(c.type)?(c.type==='longtext'?2:1):0):Math.max(0,Number(c.flexGrow)||0)};
 });
 let extra=Math.max(0,($('#table-scroll')?.clientWidth||0)-46-rowActionsWidth()-columns.reduce((sum,c)=>sum+c.width,0));
 const capacity=c=>Math.max(0,(Number(c.maxWidth)||Infinity)-c.width);
 function distribute(candidates){
  let active=candidates.filter(c=>capacity(c)>0);
  while(extra>0.001&&active.length){const total=active.reduce((sum,c)=>sum+c.baseWidth*(c.grow||1),0),budget=extra;let used=0;
   for(const c of active){const add=Math.min(capacity(c),budget*c.baseWidth*(c.grow||1)/total);c.width+=add;used+=add;}
   extra=Math.max(0,extra-used);if(used<0.001)break;active=active.filter(c=>capacity(c)>0.001);
  }
 }
 distribute(columns.filter(c=>!c.fixedWidth&&!c.userWidth&&c.grow>0));
 // Explicit fallback key wins; otherwise the last non-fixed business column fills.
 // This changes display only, including for customized widths when no grow capacity remains.
 if(extra>0.001){const candidates=columns.filter(c=>!c.fixedWidth),preferred=candidates.find(c=>c.key===instanceOptions.adaptiveWidth?.fallbackColumn);const fallbacks=[...new Set([preferred,...candidates.reverse()].filter(Boolean))];for(const fallback of fallbacks){distribute([fallback]);if(extra<=0.001)break;}}
 return columns;
}
// Geometry is shared only within one synchronous render, never across state changes.
let columnLayoutPass=null;
function withColumnLayout(render){const previous=columnLayoutPass;if(!previous)columnLayoutPass=allColumns();try{return render();}finally{columnLayoutPass=previous;}}
function allColumns(){if(columnLayoutPass)return columnLayoutPass;let fixed=46;const budget=Math.max(46,($('#table-scroll')?.clientWidth||1400)-72-rowActionsWidth()),columns=displayColumns(),groupPins=new Map();
 const base=columns.map(c=>{const g=columnGroupFor(c.key);if(g&&columns.filter(x=>g.columns.includes(x.key)).every(x=>x.pinned)){
   if(!groupPins.has(g.id)){const cost=columns.filter(x=>g.columns.includes(x.key)).reduce((sum,x)=>sum+x.width,0),active=fixed+cost<=budget;groupPins.set(g.id,active);if(active)fixed+=cost;}
   return groupPins.get(g.id)?c:{...c,pinned:false,suspended:true};
  }if(c.pinned){if(fixed+c.width>budget)return {...c,pinned:false,suspended:true};fixed+=c.width;}return c;});return [{key:'_select',width:46,pinned:true,type:'selection',label:''},...base,{key:'_actions',width:rowActionsWidth(),right:true,type:'actions',label:''}];}
let headerWindowSignature='',lastColumnWindow=[],virtualColumnMode=false;
function visibleColumnWindow(){
 const all=allColumns().map((c,i)=>({...c,displayIndex:i+1})),setting=instanceOptions.columnVirtualization,threshold=typeof setting==='object'?setting.threshold||40:40;
 virtualColumnMode=setting!==false&&all.length-2>=threshold&&(setting===true||setting?.enabled===true||(setting?.enabled!==false&&S.size==='all'&&S.filtered.length>=1000));
 if(!virtualColumnMode)return all;
 if(resize&&lastColumnWindow.length)return all.filter(c=>lastColumnWindow.includes(c.key));
 const scroll=$('#table-scroll'),left=scroll.scrollLeft,right=left+scroll.clientWidth,overscan=typeof setting==='object'?(setting.overscan??2):2;let x=0,first=-1,last=-1;
 all.forEach((c,i)=>{if(x+c.width>=left&&x<=right){if(first<0)first=i;last=i;}x+=c.width;});
 return all.filter((c,i)=>c.pinned||c.right||c.key==='_select'||c.key===S.focus?.key||c.key===dragKey||i>=Math.max(0,first-overscan)&&i<=last+overscan);
}
function gridTracks(){const table=$('#data-table'),cols=allColumns();table.classList.toggle('virtual-columns',virtualColumnMode);table.style.setProperty('--grid-columns',cols.map(c=>c.width+'px').join(' '));}
function placeVirtualCells(){if(!virtualColumnMode)return;const indexes=new Map(allColumns().map((c,i)=>[c.key,i+1]));for(const el of $$('th[data-key],td[data-key]'))el.style.gridColumn=String(indexes.get(el.dataset.key));for(const el of $$('.row-check'))el.style.gridColumn='1';for(const el of $$('.right-pinned'))el.style.gridColumn=String(indexes.size);}
const dataColumns=()=>allColumns().filter(c=>!c.key.startsWith('_'));
const recordById=id=>S.recordMap?.get(id)||[...S.records,...S.receipts].find(r=>r.id===id);
function value(r,key){
 if(key.startsWith('g_')&&S.mode==='gallery'&&value(r,'cellState')==='Empty')return '';
 if(!key.startsWith('g_'))return key==='cellState'?['Default','Read-only','Empty','Error','Locked','Loading'][((Number(r.id.split('-').pop())||1)-1)%6]:key==='image'?PRODUCT:r[key];
 const t=key.slice(2),n=Number(r.id.split('-').pop())||1;
 switch(t){case'text':return r.tenItem;case'longtext':return r.ghiChu||'Kiểm tra bề mặt, kích thước và trọng lượng vàng theo tài liệu kỹ thuật trước khi bàn giao sản phẩm cho khách hàng.';case'number':return r.tongSL;case'currency':return 1200000+n%7*345000;case'select':return r.ttOrder;case'multiselect':return tagList.slice(0,[0,1,2,13,10][(n-1)%5]);case'person':case'createdby':return r.nguoiTao;case'modifiedby':return people[n%4];case'group':return ['Xưởng đúc','QC','Chế tác','Đóng gói'][n%4];case'date':return r.ngayGH.slice(0,10);case'datetime':return r.ngayGH;case'createdtime':return r.created;case'modifiedtime':return r.modified;case'checkbox':return n%3===0;case'image':return n%11===0?'':PRODUCT;case'images':return n%11===0?[]:[PRODUCT,PRODUCT,PRODUCT];case'attachment':return `Thong-so-${r.maOrder}.txt`;case'url':return 'https://example.com/orders/'+encodeURIComponent(r.maOrder);case'email':return `order${n}@example.com`;case'phone':return '090'+String(3000000+n*137).slice(-7);case'barcode':return '893'+String(1000000000+n*1997);case'formula':return r.tongSL*(1200000+n%7*345000);case'lookup':return `${r.maKH} · ${r.tenKH}`;case'relation':return `SO-${String(n%1200+1).padStart(5,'0')}`;case'oneway':return `MO-${String(n+3010)}`;case'twoway':return `PO-${String(n+4002)}`;case'progress':return n*17%101;case'rating':return n%6;case'location':return '10.8231, 106.6297 · TP.HCM';case'signature':return 'Đã ký · '+r.nguoiTao;case'flow':return ['Chờ duyệt','Đang duyệt','Đã duyệt'][n%3];case'button':return 'Xem chi tiết';case'numbering':return 'SEQ-'+String(20260000+n);default:return '';}
}
const text=v=>Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Có':'Không'):String(v??'');
const raw=(r,k)=>{const v=value(r,k),t=field(k)?.type;if(SEVAGO_PERSON.isType(t))return SEVAGO_PERSON.format(v);if(t==='image')return v?`Trang-suc-${r.maOrder}.png`:'';if(t==='images')return Array.isArray(v)&&v.length?`${v.length} ảnh · ${r.maOrder}`:'';if(t==='attachment')return attachmentLabel(r,field(k));if(NUM.isNumeric(field(k)))return v==null?'':String(v);return text(v);};
function searchText(r,k){const v=value(r,k),t=field(k)?.type,a=raw(r,k);if(numericTypes.has(t))return a+' '+(NUM.parse(v).canonical||'')+' '+formattedNumber(v,field(k));if(dateTypes.has(t))return a+' '+a.slice(0,10).split('-').reverse().join('-')+' '+a.slice(11,16);return a;}
const numericTypes=new Set(['number','currency','formula','progress','rating']);
const dateTypes=new Set(['date','datetime','createdtime','modifiedtime']);
const DATE=globalThis.SEVAGO_DATE_FILTER;
const dateZone=key=>DATE.zoneName(field(key)?.dateFilter?.timeZone||instanceOptions.dateFilter?.timeZone);
function dateCondition(f){if(['in','notin'].includes(f.op)&&Array.isArray(f.value)&&f.value.length===1)return {...f,op:f.value[0]===''?(f.op==='in'?'empty':'notempty'):f.op==='in'?'eq':'neq',value:f.value[0]};return f;}
const choiceTypes=new Set(['select','multiselect','person','createdby','modifiedby','group']);
// Optional schema colors are keyed by stored values, never inferred from labels.
const tagMap=key=>CELL.tagMap(field(key)),tagLabel=(key,value)=>CELL.tagLabel(field(key),value),schemaTag=(key,value,label=tagLabel(key,value),mark=esc)=>CELL.tag(field(key),value,label,mark);

function baseOperators(k){const t=field(k)?.type,empty=[['empty','Trống'],['notempty','Không trống']];return numericTypes.has(t)?[['eq','Bằng'],['neq','Không bằng'],['gt','Lớn hơn'],['gte','Lớn hơn hoặc bằng'],['lt','Nhỏ hơn'],['lte','Nhỏ hơn hoặc bằng'],['between','Trong khoảng'],...empty]:dateTypes.has(t)?[['eq','Là ngày'],['before','Trước ngày'],['after','Sau ngày'],['between','Trong khoảng thời gian'],...empty]:t==='checkbox'?[['eq','Là'],['neq','Không phải']]:choiceTypes.has(t)?[['eq','Là'],['neq','Không phải'],['in','Thuộc một trong'],['notin','Không thuộc'],['contains','Chứa'],...empty]:[['contains','Chứa'],['notcontains','Không chứa'],['eq','Bằng'],['neq','Không bằng'],['starts','Bắt đầu bằng'],['ends','Kết thúc bằng'],...empty];}
// Filters accept value lists on every list type; conditional formatting keeps its original operators.
function operators(k){if(dateTypes.has(field(k)?.type))return DATE.operators;const list=baseOperators(k);if(field(k)?.type==='checkbox'||list.some(([op])=>op==='in'))return list;const at=list.findIndex(([op])=>op==='empty');return [...list.slice(0,at),['in','Thuộc một trong'],['notin','Không thuộc'],...list.slice(at)];}
// Conditional formatting reuses the typed matcher; only scope/priority and background differ.
const ruleColors=[['red','Đỏ','#fef3f2'],['orange','Cam','#fff4ed'],['yellow','Vàng','#fffaeb'],['green','Xanh lá','#ecfdf3'],['blue','Xanh dương','#eff8ff'],['purple','Tím','#f4f3ff'],['pink','Hồng','#fdf2fa'],['gray','Xám','#f3f3f6']];
const ruleColorAliases={warning:'yellow',success:'green',info:'blue'};
function ruleColor(color){return ruleColors.find(c=>c[0]===(ruleColorAliases[color]||color));}
function validRuleDate(date){return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;}
function ruleReferenceDate(){const date=instanceOptions.conditionalFormatting?.referenceDate;return validRuleDate(date)?date:null;}
function ruleOperators(key){const type=field(key)?.type;if(type==='checkbox')return [['true','Có'],['false','Không']];const ops=baseOperators(key);return dateTypes.has(type)&&ruleReferenceDate()?[...ops,['overdue','Quá hạn']]:ops;}
function ruleError(rule){
 const type=field(rule.field)?.type;if(!type)return 'Chọn trường hợp lệ.';
 if(!ruleOperators(rule.field).some(([op])=>op===rule.op))return 'Chọn toán tử hợp lệ.';
 if(!['cell','row'].includes(rule.scope)||!ruleColor(rule.color))return 'Chọn phạm vi và màu hợp lệ.';
 if(['empty','notempty','true','false','overdue'].includes(rule.op))return '';
 const vals=rule.op==='between'?(Array.isArray(rule.value)?rule.value:[]):['in','notin'].includes(rule.op)?(Array.isArray(rule.value)?rule.value:[]):[rule.value];
 if(!vals.length||rule.op==='between'&&vals.length!==2||vals.some(v=>v==null||String(v).trim()===''))return 'Nhập đủ giá trị điều kiện.';
 if(numericTypes.has(type)&&vals.some(v=>NUM.parse(v).state!=='valid'))return 'Nhập số hợp lệ.';
 if(dateTypes.has(type)&&vals.some(v=>!validRuleDate(v)))return 'Chọn ngày hợp lệ.';
 if(rule.op==='between'&&(dateTypes.has(type)?Date.parse(vals[0])>Date.parse(vals[1]):NUM.compare(vals[0],vals[1])>0))return 'Giá trị bắt đầu phải nhỏ hơn hoặc bằng giá trị kết thúc.';
 return '';
}
function normalizeRules(rules){const ids=new Set();return (Array.isArray(rules)?rules:[]).filter(r=>r&&field(r.field)).map((r,i)=>{let id=typeof r.id==='string'&&r.id?r.id:'rule-'+i;while(ids.has(id))id+='-copy';ids.add(id);const copy={...r,id,scope:r.scope==='row'?'row':'cell',color:ruleColor(r.color)?.[0]||'yellow'};if(['in','notin','between'].includes(r.op)&&!Array.isArray(copy.value))copy.value=String(copy.value??'').split(',').map(v=>v.trim());if(field(r.field)?.type==='checkbox'&&['eq','neq'].includes(r.op)){const yes=r.value===true||['true','Có'].includes(r.value);copy.op=(r.op==='eq'?yes:!yes)?'true':'false';}return copy;});}
function ruleMatches(record,rule){if(ruleError(rule))return false;return matches(record,rule.op==='true'||rule.op==='false'?{...rule,op:'eq',value:rule.op==='true'}:rule.op==='overdue'?{...rule,op:'before',value:ruleReferenceDate()}:rule);}
function formattingAttribute(rule){return rule?` data-rule-id="${esc(rule.id)}"`:'';}
function formattingStyle(rule){return rule?`--conditional-bg:${ruleColor(rule.color)[2]};`:'';}
function filterLeaves(){const leaves=[...(S.config.filters||[])];const walk=groups=>{for(const g of groups||[])for(const c of g.conditions||[]){if(c.conditions)walk([c]);else leaves.push(c);}};walk(S.config.filterGroups);return leaves;}
function sanitizeGroups(groups,depth=1){if(!Array.isArray(groups)||depth>2)return [];return groups.filter(g=>g&&typeof g==='object').map(g=>({logic:g.logic==='or'?'or':'and',conditions:(Array.isArray(g.conditions)?g.conditions:[]).filter(c=>c&&typeof c==='object').flatMap(c=>c.conditions?sanitizeGroups([c],depth+1):field(c.field)?[c]:[])})).filter(g=>g.conditions.length);}
// Value lists compare by type: dates by day, numbers by value, text case-insensitively; '' is an empty value.
const listSets=new WeakMap();
function listToken(type,v){const x=String(v??'');return x===''?'':dateTypes.has(type)?x.slice(0,10):numericTypes.has(type)?NUM.token(v):x.toLocaleLowerCase('vi');}
function listHas(type,values,tokens){let set=Array.isArray(values)&&listSets.get(values);if(!set||set.type!==type){set=new Set((Array.isArray(values)?values:String(values??'').split(',').map(x=>x.trim())).map(v=>listToken(type,v)));set.type=type;if(Array.isArray(values))listSets.set(values,set);}return tokens.some(t=>set.has(t));}
function matches(r,f){if(!field(f.field))return false;if(dateTypes.has(field(f.field).type))return DATE.matches(value(r,f.field),f,{type:field(f.field).type,timeZone:dateZone(f.field)});const v=value(r,f.field),a=raw(r,f.field).toLocaleLowerCase('vi'),b=String(f.value??'').toLocaleLowerCase('vi'),type=field(f.field).type,isEmpty=v==null||a===''||(Array.isArray(v)&&!v.length),vals=Array.isArray(f.value)?f.value:String(f.value??'').split(',').map(x=>x.trim()),rowValues=(SEVAGO_PERSON.isType(type)?SEVAGO_PERSON.terms(v):Array.isArray(v)?v:[v]).map(x=>String(x).toLocaleLowerCase('vi'));switch(f.op){case'empty':return isEmpty;case'notempty':return !isEmpty;case'contains':return a.includes(b);case'notcontains':return !a.includes(b);case'starts':return a.startsWith(b);case'ends':return a.endsWith(b);case'in':case'notin':return listHas(type,f.value,isEmpty?['']:dateTypes.has(type)||numericTypes.has(type)?[listToken(type,numericTypes.has(type)?v:a)]:rowValues)===(f.op==='in');case'eq':case'neq':{const equal=type==='checkbox'?Boolean(v)===(f.value===true||['true','Có'].includes(f.value)):dateTypes.has(type)?a.slice(0,10)===b.slice(0,10):numericTypes.has(type)?!isEmpty&&NUM.compare(v,f.value)===0:SEVAGO_PERSON.isType(type)?rowValues.includes(b):a===b;return f.op==='eq'?equal:!equal;}case'gt':return !isEmpty&&NUM.compare(v,f.value)!==null&&NUM.compare(v,f.value)>0;case'gte':return !isEmpty&&NUM.compare(v,f.value)!==null&&NUM.compare(v,f.value)>=0;case'lt':return !isEmpty&&NUM.compare(v,f.value)!==null&&NUM.compare(v,f.value)<0;case'lte':return !isEmpty&&NUM.compare(v,f.value)!==null&&NUM.compare(v,f.value)<=0;case'before':return !isEmpty&&Date.parse(a)<Date.parse(b);case'after':return !isEmpty&&Date.parse(a.slice(0,10))>Date.parse(b);case'between':return !isEmpty&&vals.length>=2&&(dateTypes.has(type)?Date.parse(a.slice(0,10))>=Date.parse(vals[0])&&Date.parse(a.slice(0,10))<=Date.parse(vals[1]):NUM.compare(v,vals[0])!==null&&NUM.compare(v,vals[1])!==null&&NUM.compare(v,vals[0])>=0&&NUM.compare(v,vals[1])<=0);default:return false;}}
function matchesFilters(r,config=S.config){const evaluate=g=>{const results=(g.conditions||[]).map(c=>c.conditions?evaluate(c):matches(r,c));return !results.length|| (g.logic==='or'?results.some(Boolean):results.every(Boolean));};return evaluate({logic:config.logic,conditions:[...(config.filters||[]),...(config.filterGroups||[])]});}
const textCollator=new Intl.Collator('vi',{numeric:true,sensitivity:'base'});
function compareRecords(a,b){for(const sort of S.config.sorts){const column=field(sort.field);if(!column)continue;const x=value(a,sort.field),y=value(b,sort.field),person=SEVAGO_PERSON.isType(column.type),xe=person?!SEVAGO_PERSON.format(x):x==null||x==='',ye=person?!SEVAGO_PERSON.format(y):y==null||y==='';if(xe||ye){if(xe!==ye)return xe?1:-1;continue;}let cmp=0;if(typeof column.sortComparator==='function')cmp=Number(column.sortComparator(x,y,a,b))||0;else if(Array.isArray(column.sortOrder)){const ix=column.sortOrder.indexOf(x),iy=column.sortOrder.indexOf(y);cmp=(ix<0?column.sortOrder.length:ix)-(iy<0?column.sortOrder.length:iy);}else if(numericTypes.has(column.type)){const xv=NUM.parse(x).state==='valid',yv=NUM.parse(y).state==='valid';if(xv!==yv)return xv?-1:1;cmp=NUM.compare(x,y)||0;}else if(dateTypes.has(column.type)){const dx=Date.parse(x),dy=Date.parse(y);cmp=Number.isNaN(dx)?Number.isNaN(dy)?0:1:Number.isNaN(dy)?-1:dx-dy;}else cmp=textCollator.compare(person?SEVAGO_PERSON.format(x):text(x),person?SEVAGO_PERSON.format(y):text(y));if(cmp)return sort.dir==='desc'?-cmp:cmp;}return 0;}
function quickSort(key,dir){if(!dir)S.config.sorts=S.config.sorts.filter(s=>s.field!==key);else{const existing=S.config.sorts.find(s=>s.field===key);if(existing)existing.dir=dir;else S.config.sorts.unshift({field:key,dir});}configChanged();}
function baseRows(){return S.mode==='receipts'?S.receipts:S.records;}
function scopeRows(){return S.state==='empty'?[]:baseRows().filter(r=>(!S.config.tab||Number(r.category||0)===S.config.tab-1)&&(!S.config.status||r.ttOrder===S.config.status)&&(!S.config.date||(r.created||'').slice(0,10)===S.config.date));}
function relativeDateFilterStamp(){return [...new Set(filterLeaves().filter(f=>dateTypes.has(field(f.field)?.type)&&f.datePreset&&f.datePreset!=='exact'&&!['empty','notempty'].includes(f.op)).map(f=>dateZone(f.field)))].sort().map(zone=>zone+':'+DATE.day(new Date().toISOString(),'datetime',zone)).join('|');}
/* ── Hierarchy & Expandable Rows (opt-in, 2026-12-24 · Draft · Pending Product Design Review) ───────────
 * hierarchy:{childrenKey:'children',column,indent:24,maxLevels:Infinity,expanded:false|true|depth|[ids],onOverflow(record,api)}
 *   Inline Hierarchy: child records share the same columns and 36px rows; only root records get an STT;
 *   filter / search keep the ancestors of matching nodes; sort applies inside each sibling list.
 * expandable:{render({record,container,api,depth,collapse,document}),isExpandable(record),column,indent:32,multiple:true,expanded:[ids]}
 *   Expandable Detail: a separate detail row under the data row (the data row stays 36px). The detail
 *   host persists while open (a nested Embedded Table keeps its own state); render may return a cleanup
 *   function, an object with destroy() or a Promise of one. While a detail is open the page renders
 *   without row windowing (pagination bounds the page). State is per instance, keyed by record id. */
const TREE=instanceOptions.hierarchy?{childrenKey:'children',indent:24,maxLevels:Infinity,expanded:false,...instanceOptions.hierarchy}:null;
const EXPAND=instanceOptions.expandable&&typeof instanceOptions.expandable.render==='function'?{indent:32,multiple:true,...instanceOptions.expandable}:null;
S.treeOpen=new Set();S.detailOpen=new Set((EXPAND&&Array.isArray(EXPAND.expanded)?EXPAND.expanded:[]).map(String));S.detailCount=0;S.treeDirect=null;S.treeHas=null;
let treeInitialised=false;const detailHosts=new Map();
const treeKids=r=>TREE&&Array.isArray(r?.[TREE.childrenKey])?r[TREE.childrenKey]:[];
function treeNodes(list,depth=0,out=[]){for(const r of list||[]){if(!r)continue;out.push(r);r&&depth+1<(TREE?.maxLevels??Infinity)&&treeNodes(treeKids(r),depth+1,out);}return out;}
function sortRecordList(list){return S.config.sorts.length?list.map((record,index)=>({record,index})).sort((a,b)=>compareRecords(a.record,b.record)||a.index-b.index).map(x=>x.record):list.slice();}
function initTree(){if(treeInitialised||!TREE)return;treeInitialised=true;const e=TREE.expanded;if(Array.isArray(e)){e.forEach(id=>S.treeOpen.add(String(id)));return;}if(!e)return;const limit=e===true?Infinity:Number(e)||0;
 const walk=(list,depth)=>{for(const r of list||[])if(treeKids(r).length&&depth<limit){S.treeOpen.add(String(r.id));walk(treeKids(r),depth+1);}};walk(S.records,0);}
// Filter + search run on every node; a root stays when it or a descendant matches.
function treeFilter(roots){
 const nodes=treeNodes(roots),filtering=Boolean(S.config.filters.length||S.config.filterGroups?.length),passed=filtering?nodes.filter(r=>matchesFilters(r)):nodes;
 S.filtered=passed;S.searchBase=passed;searchHits();
 const direct=filtering||S.query?new Set(passed.filter(r=>!S.query||S.searchMatches.has(r.id)).map(r=>String(r.id))):null,memo=new Map();
 const has=r=>{if(!direct)return true;const id=String(r.id);if(memo.has(id))return memo.get(id);memo.set(id,false);const v=direct.has(id)||treeKids(r).some(has);memo.set(id,v);return v;};
 S.treeDirect=direct;S.treeHas=has;S.filtered=sortRecordList(roots.filter(has));
}
const expandableRecord=r=>{if(!EXPAND)return false;try{return typeof EXPAND.isExpandable==='function'?Boolean(EXPAND.isExpandable(r)):true;}catch(error){console.error('expandable.isExpandable',error);return false;}};
function pushRecord(r,depth=0,showAll=false){
 const id=String(r.id),kids=treeKids(r),branch=Boolean(TREE&&kids.length),withinLimit=depth+1<(TREE?.maxLevels??Infinity),self=showAll||!S.treeDirect||S.treeDirect.has(id);
 const forced=Boolean(TREE&&S.treeDirect&&!self),open=branch&&withinLimit&&(S.treeOpen.has(id)||forced),detail=!branch&&expandableRecord(r);
 S.flat.push({kind:'record',r,depth,branch:branch&&withinLimit,overflow:branch&&!withinLimit&&typeof TREE.onOverflow==='function',open,detail,detailOpen:detail&&S.detailOpen.has(id)});
 if(detail&&S.detailOpen.has(id)){S.flat.push({kind:'detail',r,depth});S.detailCount++;}
 if(open)for(const child of sortRecordList(self?kids:kids.filter(S.treeHas)))pushRecord(child,depth+1,self);
}
function pruneHierarchy(){if(!TREE&&!EXPAND)return;for(const set of [S.treeOpen,S.detailOpen])for(const id of [...set])if(!S.recordMap.has(id)&&!S.recordMap.has(Number(id)))set.delete(id);}
function hierRowClass(x){if(!TREE&&!EXPAND)return '';return (x.depth?' hier-child':'')+(x.detailOpen?' detail-open':'')+(x.open?' hier-open':'');}
function hierRowAttrs(x){if(!TREE)return '';return ` aria-level="${(x.depth||0)+1}"${x.branch?` aria-expanded="${x.open}"`:''} data-depth="${x.depth||0}"`;}
function leadColumnKey(){const cols=dataColumns(),want=TREE?.column||EXPAND?.column;return (cols.find(c=>c.key===want)||cols[0])?.key||null;}
function leadHTML(x){
 const r=x.r,id=esc(r.id),code=esc(text(r[instanceOptions.primaryKey||'maOrder']??r.id)),depth=x.depth||0,step=TREE?TREE.indent:0;let h='';
 if(TREE&&depth){let lines='';for(let k=1;k<=depth;k++)lines+=`<i style="left:${(k-1)*step+10}px"></i>`;h+=`<span class="hier-guides" aria-hidden="true" style="width:${depth*step}px">${lines}<i class="hier-elbow" style="left:${(depth-1)*step+10}px"></i></span>`;}
 const chevron=(open,attr,label)=>`<button type="button" class="hier-toggle" ${attr}="${id}" aria-expanded="${open}" aria-label="${open?'Thu gọn':'Mở rộng'} ${label} ${code}" title="${open?'Thu gọn':'Mở rộng'}">${icon(open?'down':'right','',{size:14})}</button>`;
 if(x.branch)h+=chevron(x.open,'data-toggle-tree','dòng con của');
 else if(x.overflow)h+=`<button type="button" class="hier-toggle hier-overflow" data-tree-overflow="${id}" aria-label="Xem cấp tiếp theo của ${code}" title="Xem cấp tiếp theo">${icon('external','',{size:14})}</button>`;
 else if(x.detail)h+=chevron(x.detailOpen,'data-toggle-detail','chi tiết');
 else if(TREE||EXPAND)h+='<span class="hier-toggle-space" aria-hidden="true"></span>';
 return `<span class="hier-lead">${h}</span>`;
}
function flatTop(index){if(!S.detailCount)return index*H.row;const tr=$(`#body-rows tr[data-flat="${index}"]`);return tr?tr.offsetTop-H.head:index*H.row;}
// Cleanup runs before the row leaves the document (a nested table still has its frame); a cleanup that resolves
// later (mount still in progress) belongs to an already removed frame, so its errors are not reported.
function disposeDetail(h){const run=c=>{try{if(typeof c==='function')c();else c?.destroy?.();}catch(error){if(h.host.isConnected)console.error('Expandable detail cleanup',error);}};if(h.settled)run(h.value);else Promise.resolve(h.cleanup).then(run,()=>{});}
function destroyDetail(id){const h=detailHosts.get(id);if(!h)return;detailHosts.delete(id);disposeDetail(h);h.tr.remove();}
function destroyDetails(){[...detailHosts.keys()].forEach(destroyDetail);}
function renderDetailHost(h){if(destroyed||!detailHosts.has(h.id)||h.rendered)return;h.rendered=true;const r=recordById(h.id)??recordById(Number(h.id));if(!r)return;
 try{h.cleanup=EXPAND.render({record:clone(r),container:h.host,api,depth:h.depth,document,collapse:()=>setRowExpanded(h.id,false)});if(h.cleanup&&typeof h.cleanup.then==='function')h.cleanup.then(v=>{h.value=v;h.settled=true;},error=>{if(h.host.isConnected){console.error('Expandable detail render',error);h.host.innerHTML='<p class="sevago-detail-error" role="alert">Không thể hiển thị chi tiết.</p>';}h.settled=true;});else{h.value=h.cleanup;h.settled=true;}}
 catch(error){console.error('Expandable detail render',error);h.host.innerHTML=`<p class="sevago-detail-error" role="alert">Không thể hiển thị chi tiết. ${esc(error?.message||'')}</p>`;}}
// Detail rows keep their DOM (and nested table state): only the rows around them are replaced.
function writeBody(html,colspan){
 const body=$('#body-rows');if(!detailHosts.size&&!S.detailCount){body.innerHTML=html;return;}
 $('#data-table').style.setProperty('--sevago-detail-width',$('#table-scroll').clientWidth+'px');
 const tpl=document.createElement('template');tpl.innerHTML='<table><tbody>'+html+'</tbody></table>';const keep=new Set(),fresh=[];
 const nodes=[...tpl.content.querySelector('tbody').childNodes].map(n=>{if(n.nodeType!==1||n.dataset.detailSlot==null)return n;const id=n.dataset.detailSlot;let h=detailHosts.get(id);
  if(!h){const tr=document.createElement('tr'),td=document.createElement('td'),host=document.createElement('div');tr.className='sevago-detail-row';tr.dataset.detail=id;tr.setAttribute('role','row');td.className='sevago-detail-cell';td.setAttribute('role','gridcell');host.className='sevago-detail-host';host.dataset.detailHost=id;td.append(host);tr.append(td);h={id,tr,td,host,cleanup:null,rendered:false,depth:Number(n.dataset.depth)||0};detailHosts.set(id,h);fresh.push(h);}
  h.td.colSpan=colspan;h.tr.dataset.flat=n.dataset.flat;h.host.style.setProperty('--sevago-detail-indent',(EXPAND.indent+(h.depth*(TREE?.indent||0)))+'px');keep.add(id);return h.tr;});
 for(const id of [...detailHosts.keys()])if(!keep.has(id))destroyDetail(id);
 for(const child of [...body.childNodes])if(!(child.nodeType===1&&child.classList.contains('sevago-detail-row')&&keep.has(child.dataset.detail)))child.remove();
 let cursor=body.firstChild;
 for(const n of nodes){if(n===cursor){cursor=cursor.nextSibling;continue;}if(n.parentNode===body&&typeof body.moveBefore==='function'){try{body.moveBefore(n,cursor);continue;}catch{}}body.insertBefore(n,cursor);}
 if(fresh.length)queueMicrotask(()=>fresh.forEach(renderDetailHost));
}
function hierarchyChanged(){closePopup();cancelExpandedPreview();compute();if(S.focus&&!S.visibleIds.includes(S.focus.id)){S.focus=null;S.range=null;}renderRows(true);paintSelection();syncCheckAll();}
// open: true / false / null (toggle). A record with children toggles its branch; a leaf toggles its detail row.
function setRowExpanded(id,open=null){id=String(id);const r=S.recordMap?.get(id)??S.recordMap?.get(Number(id));if(!r)return false;
 const kind=TREE&&treeKids(r).length?'tree':expandableRecord(r)?'detail':null;if(!kind)return false;const set=kind==='tree'?S.treeOpen:S.detailOpen,next=open==null?!set.has(id):Boolean(open);
 if(next===set.has(id))return next;if(next){if(kind==='detail'&&EXPAND.multiple===false)S.detailOpen.clear();set.add(id);}else set.delete(id);
 hierarchyChanged();try{instanceOptions.onExpandChange?.({id,kind,open:next,record:clone(r)});}catch(error){console.error('onExpandChange',error);}return next;}
// expandAll: every branch of the tree; details only for the records of the current page (bounded).
function setAllExpanded(open,{kind='all'}={}){if(open){if(TREE&&kind!=='detail')treeNodes(S.records).forEach(r=>{if(treeKids(r).length)S.treeOpen.add(String(r.id));});if(EXPAND&&kind!=='tree'&&EXPAND.multiple!==false)treeNodes(S.pageRows).forEach(r=>{if(!treeKids(r).length&&expandableRecord(r))S.detailOpen.add(String(r.id));});}
 else{if(kind!=='detail')S.treeOpen.clear();if(kind!=='tree')S.detailOpen.clear();}hierarchyChanged();return true;}
function hierarchySnapshot(){return TREE||EXPAND?{tree:Boolean(TREE),expandable:Boolean(EXPAND),treeOpen:[...S.treeOpen],detailOpen:[...S.detailOpen],detailRows:S.detailCount,detailHosts:[...detailHosts.keys()],visibleRows:S.visibleIds.length,roots:S.filtered.length,windowing:!S.detailCount,leadColumn:leadColumnKey()}:null;}
function compute(){
 S.dateFilterStamp=relativeDateFilterStamp();
 S.recordMap=new Map((TREE?treeNodes([...S.records,...S.receipts]):[...S.records,...S.receipts]).map(r=>[r.id,r]));initTree();pruneHierarchy();
 let rows=scopeRows();
 if(TREE)treeFilter(rows);else{
 const filters=S.config.filters;
 if(filters.length||S.config.filterGroups?.length)rows=rows.filter(r=>matchesFilters(r));
 S.filtered=S.config.sorts.length?rows.map((record,index)=>({record,index})).sort((a,b)=>compareRecords(a.record,b.record)||a.index-b.index).map(x=>x.record):rows.slice();
 S.searchBase=S.filtered;searchHits();if(S.query)S.filtered=S.filtered.filter(r=>S.searchMatches.has(r.id));}
 const total=Math.max(1,Math.ceil(S.filtered.length/(S.size==='all'?Math.max(1,S.filtered.length):S.size)));S.page=Math.max(1,Math.min(S.page,total));
 S.recordNumbers=new Map(S.filtered.map((r,i)=>[r.id,i+1]));
 S.pageRows=S.size==='all'?S.filtered:S.filtered.slice((S.page-1)*S.size,S.page*S.size);
 S.flat=[];S.detailCount=0;
 function grouped(rows,depth=0,parent='',scope=S.filtered){
  if(depth>=S.config.groups.length){rows.forEach(r=>TREE||EXPAND?pushRecord(r):S.flat.push({kind:'record',r}));return;}
  const k=S.config.groups[depth],buckets=new Map();rows.forEach(r=>{const v=raw(r,k)||'Trống';if(!buckets.has(v))buckets.set(v,[]);buckets.get(v).push(r);});
  for(const [v,rs]of buckets){const id=parent+JSON.stringify([k,v]);const scopeRows=scope.filter(r=>(raw(r,k)||'Trống')===v);S.flat.push({kind:'group',key:id,label:v,field:k,count:rs.length,total:scopeRows.length,depth,rows:rs});if(!S.collapsed.has(id)){grouped(rs,depth+1,id,scopeRows);if(summaryCfg?.groupSubtotals)S.flat.push({kind:'groupSummary',key:id+'#summary',label:v,field:k,depth,rows:summaryCfg.scope==='page'?rs:scopeRows});}}
 }
 grouped(S.pageRows);
 S.visibleIds=S.flat.filter(x=>x.kind==='record').map(x=>x.r.id);
 summaryRevision++;
 syncSearchUI();
}
// One shared search pipeline for typed text and value lists. It filters rows together (AND) with every other filter; IDs remain strings.
const foldSearch=v=>String(v??'').toLocaleLowerCase('vi'),tidySearch=v=>String(v??'').replace(/[\uFEFF\u200B]/g,'').replace(/\s+/g,' ').trim(),exactKey=v=>foldSearch(tidySearch(v)),exactSearch=()=>S.searchValues.length>0||S.searchMode==='exact';
// `search.fields` (page configuration) is the search scope, also for hidden columns; default: visible searchable columns.
function searchFields(){const keys=instanceOptions.search?.fields,columns=Array.isArray(keys)?keys.map(field).filter(Boolean):dataColumns();return columns.filter(c=>field(c.key)?.searchable!==false);}
function searchColumns(){const columns=searchFields();return S.searchField==='all'?columns:columns.filter(c=>c.key===S.searchField);}
function identifierColumn(key){const c=field(key);if(c?.searchMatch)return c.searchMatch==='exact';return c?.identifier===true||key===(instanceOptions.primaryKey||'maOrder')||['barcode','qrcode','numbering'].includes(c?.type)||/^(mã\b|mã\s|code\b|id\b|mo\b|po\b)/iu.test(c?.label||'')||/(?:code|^id$|^ma[A-Z_])/.test(key);}
function uniqueSearchValues(values){const seen=new Set();return values.map(tidySearch).filter(v=>{const key=foldSearch(v);if(!v||seen.has(key))return false;seen.add(key);return true;});}
function parseSearchClipboard(input){
 const col=field(S.searchField);if(NUM.isNumeric(col)){const cells=String(input??'').split(/[\r\n\t;]/).map(s=>s.trim()).filter(Boolean);if(cells.length&&cells.every(v=>NUM.parseDisplay(v,numberColumn(col)).state==='valid'))return uniqueSearchValues(cells);}
 const source=String(input??''),values=[];let value='',quoted=false;
 for(let i=0;i<source.length;i++){const ch=source[i];if(ch==='"'&&(quoted||!value.trim())){if(quoted&&source[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}else if(!quoted&&/[\r\n\t,;]/.test(ch)){values.push(value);value='';}else value+=ch;}values.push(value);
 let result=uniqueSearchValues(values);
 if(result.length===1&&!/[\r\n\t,;]/.test(source)){const parts=result[0].split(/\s+/);if(parts.length>1){const looksLikeCodes=parts.every(v=>/^0\d+$/.test(v)||/^(?=.*\d)(?=.*[\p{L}_/-])[\p{L}\d_./:-]+$/u.test(v));let known=false;if(!looksLikeCodes){const keys=searchColumns().filter(c=>identifierColumn(c.key)||SEVAGO_PERSON.isType(c.type)).map(c=>c.key),ids=new Set();for(const r of baseRows())for(const k of keys){const v=SEVAGO_PERSON.isType(field(k)?.type)?[SEVAGO_PERSON.normalize(value(r,k)).employeeId].filter(Boolean):valueForSearch(r,k);for(const item of v)ids.add(foldSearch(item));}known=parts.every(v=>ids.has(foldSearch(v)));}if(looksLikeCodes||known)result=uniqueSearchValues(parts);}}
 return result;
}
function valueForSearch(record,key){const v=value(record,key);if(SEVAGO_PERSON.isType(field(key)?.type))return SEVAGO_PERSON.terms(v);return (Array.isArray(v)?v:[v]).filter(v=>v!=null).map(v=>String(v).trim());}
// Aho-Corasick: scans text once for all terms, including overlapping values.
function makeSearchMatcher(terms){const nodes=[{next:new Map(),fail:0,out:[]}];terms.forEach((term,id)=>{let node=0;for(let i=0;i<term.length;i++){const ch=term[i];if(!nodes[node].next.has(ch)){nodes[node].next.set(ch,nodes.length);nodes.push({next:new Map(),fail:0,out:[]});}node=nodes[node].next.get(ch);}nodes[node].out.push(id);});const queue=[...nodes[0].next.values()];for(let i=0;i<queue.length;i++){const from=queue[i];for(const [ch,to]of nodes[from].next){queue.push(to);let failure=nodes[from].fail;while(failure&&!nodes[failure].next.has(ch))failure=nodes[failure].fail;nodes[to].fail=nodes[failure].next.get(ch)||0;nodes[to].out=nodes[to].out.concat(nodes[nodes[to].fail].out);}}
 return (text,range=false)=>{let node=0;const found=range?[]:new Set();for(let i=0;i<text.length;i++){const ch=text[i];while(node&&!nodes[node].next.has(ch))node=nodes[node].fail;node=nodes[node].next.get(ch)||0;for(const id of nodes[node].out){if(range)found.push([i-terms[id].length+1,i+1]);else found.add(id);}}return range?found:[...found];};}
let searchCompiled=null,searchCache=null;
function searchPlan(){const values=S.searchValues.length?S.searchValues:S.query?[S.query]:[],signature=JSON.stringify(values);if(searchCompiled?.signature===signature)return searchCompiled;const terms=values.map(foldSearch);return searchCompiled={signature,values,terms,index:new Map(values.map((v,i)=>[exactKey(v),i])),match:makeSearchMatcher(terms),highlights:new Map()};}
// Exact candidates of a Cell: each raw value, its full text and its displayed number / date. Never converted to Number.
function exactCellValues(record,key){const a=raw(record,key),type=field(key)?.type,values=[...valueForSearch(record,key),a];if(numericTypes.has(type)){const d=NUM.details(value(record,key),numberColumn(field(key)));values.push(d.text,d.number||'',d.canonical||'');}if(dateTypes.has(type)&&a){const day=a.slice(0,10).split('-').reverse().join('-');values.push(a.slice(0,10),day,day+' '+a.slice(11,16));}return values.map(exactKey);}
function matchingSearchTerms(record,key,plan=searchPlan()){
 if(!S.query)return [];if(!exactSearch())return foldSearch(searchText(record,key)).includes(plan.terms[0])?[0]:[];
 return [...new Set(exactCellValues(record,key).map(v=>plan.index.get(v)).filter(i=>i!==undefined))];
}
// A value is matched when it exists in the table data, also while a filter hides its records.
function searchSnapshot(){const plan=searchPlan(),stats=S.searchStats||{values:[],records:0},complete=instanceOptions.search?.sourceComplete!==false,missing=stats.values.filter(v=>!v.known).length;return {mode:S.searchValues.length?'multi':'single',match:exactSearch()?'exact':'contains',values:plan.values.slice(),filterResults:true,canUndo:Boolean(S.searchUndo),field:S.searchField,sourceComplete:complete,scope:'filtered-source',matchedValues:stats.values.length-missing,hiddenValues:stats.values.filter(v=>v.known&&!v.records).length,unmatchedValues:complete?missing:null,unverifiedValues:complete?0:missing,matchedCells:S.hits.length,matchedRecords:stats.records,terms:stats.values.map((v,i)=>({value:plan.values[i],...v}))};}
function syncSearchUI(){const multi=S.searchValues.length>0,chip=$('#search-values-chip'),input=$('#search'),count=$('#search-count');$('.search').classList.toggle('search-multi',multi);chip.hidden=!multi;$('span',chip).textContent=`${S.searchValues.length.toLocaleString('vi-VN')} giá trị`;if(multi){const stats=searchSnapshot();chip.title=`${stats.matchedValues} khớp · ${stats.unmatchedValues??stats.unverifiedValues} ${stats.sourceComplete?'không khớp':'chưa xác minh ngoài dữ liệu đã tải'}`;}
 if(multi&&input.dataset.placeholder===undefined){input.dataset.placeholder=input.placeholder;input.placeholder='Dán thêm...';}else if(!multi&&input.dataset.placeholder!==undefined){input.placeholder=input.dataset.placeholder;delete input.dataset.placeholder;}
 const records=S.searchStats?.records||0;count.hidden=!S.query||multi;count.textContent=count.hidden?'':records.toLocaleString('vi-VN')+' kết quả';count.classList.toggle('none',!records);$('#search-close').hidden=!S.query;
}
function searchHits(){const previous=S.hits[S.hit],keys=searchColumns().map(c=>c.key),shown=new Set(dataColumns().map(c=>c.key)),plan=searchPlan(),source=S.searchBase||S.filtered;
 const signature=JSON.stringify([S.version,S.mode,plan.signature,exactSearch(),keys,[...shown],S.config.filters,S.config.filterGroups,S.config.logic,S.config.sorts,S.config.tab,S.config.status,S.config.date]);
 if(searchCache?.signature===signature){S.hits=searchCache.hits;S.searchMatches=searchCache.matches;S.searchStats=searchCache.stats;}else{
 const hits=[],matchesByRow=new Map(),stats=plan.values.map(()=>({cells:0,records:new Set()}));if(S.query)for(const record of source)for(const key of keys){const ids=matchingSearchTerms(record,key,plan);if(!ids.length)continue;if(shown.has(key))hits.push({id:record.id,key});if(!matchesByRow.has(record.id))matchesByRow.set(record.id,new Set());matchesByRow.get(record.id).add(key);for(const id of ids){stats[id].cells++;stats[id].records.add(record.id);}}
 const known=new Set(stats.flatMap((v,i)=>v.cells?[i]:[]));if(S.searchValues.length&&known.size<stats.length&&source.length<baseRows().length){const seen=new Set(source.map(r=>r.id));for(const record of baseRows())if(!seen.has(record.id))for(const key of keys)for(const id of matchingSearchTerms(record,key,plan))known.add(id);}
 S.hits=hits;S.searchMatches=matchesByRow;S.searchStats={records:matchesByRow.size,values:stats.map((v,i)=>({cells:v.cells,records:v.records.size,known:known.has(i)}))};searchCache={signature,hits,matches:matchesByRow,stats:S.searchStats};}
 S.hit=Math.max(-1,Math.min(S.hit,S.hits.length-1));if(previous){const pos=S.hits.findIndex(h=>h.id===previous.id&&h.key===previous.key);if(pos>=0)S.hit=pos;}syncSearchUI();
}
// Every change of the search condition starts again at the first page; sort, groups, columns and filters stay untouched.
function searchChanged(){S.hit=-1;S.page=1;S.focus=null;S.range=null;S.copied=null;cancelExpandedPreview();$('#table-scroll').scrollTop=0;refresh();}
function setSearchText(text){S.searchValues=[];S.query=text.trim();searchChanged();if(S.hits.length)goSearch();}
// `undo` keeps the list before a deletion; adding values ends that undo step.
function setSearchList(values,undo=null){S.searchUndo=undo;S.searchValues=uniqueSearchValues(values);S.query=S.searchValues.join('\n');$('#search').value='';searchChanged();}
function addSearchValues(values){const before=S.searchValues.length;setSearchList([...S.searchValues,...values]);const added=S.searchValues.length-before,repeated=values.length-added;toast(`Đã thêm ${added} giá trị${repeated?` · bỏ qua ${repeated} giá trị trùng`:''}.`,'success');if(!S.menu&&S.hits.length)goSearch();}
function multiSearchPanel(){
 const chip=$('#search-values-chip'),picked=new Set();let show=200,query='';
 const el=popup('Danh sách tìm kiếm',`<p class="search-value-summary" aria-live="polite"></p><div class="search-value-line"><button type="button" class="btn" data-pick-all>Chọn tất cả</button><button type="button" class="btn" data-pick-none>Bỏ chọn</button><button type="button" class="btn search-value-end" data-remove-picked>Xóa đã chọn</button></div>${textBox('<input class="ff-input" type="search" data-value-query placeholder="Tìm trong danh sách…" aria-label="Tìm trong danh sách giá trị" autocomplete="off">',{icon:'search'})}<div class="search-value-list" role="group" aria-label="Giá trị tìm kiếm"></div><div class="search-value-line"><button type="button" class="btn" data-remove-unmatched>Xóa mã không khớp</button><button type="button" class="btn" data-clear-search-values>Xóa tất cả</button><button type="button" class="btn" data-undo-search>Hoàn tác</button></div><textarea class="ff-textarea" data-add-search-values placeholder="Dán thêm mã, mỗi dòng một giá trị..." aria-label="Thêm giá trị tìm kiếm" spellcheck="false"></textarea><div class="search-value-line"><button type="button" class="btn" data-replace-values>Thay thế</button><button type="button" class="primary search-value-end" data-add-values>Thêm giá trị</button></div><p class="muted">Khớp chính xác · Tự loại trùng · Enter trên thanh tìm kiếm để thêm mã.</p>`,chip.hidden?$('#search-settings'):chip,null,340);
 el.classList.add('search-values-popover');const part=selector=>$(selector,el),list=part('.search-value-list'),input=part('[data-add-search-values]');
 const terms=()=>S.searchValues.length?searchSnapshot().terms:[],listed=()=>terms().filter(r=>foldSearch(r.value).includes(exactKey(query)));
 function sync(){const all=terms(),n=all.length,missing=all.filter(r=>!r.known).length,hidden=all.filter(r=>r.known&&!r.records).length,complete=instanceOptions.search?.sourceComplete!==false;
  part('.search-value-summary').textContent=`${n-missing} giá trị khớp · ${missing} ${complete?'không khớp':'chưa xác minh (nguồn chưa tải đủ)'}${hidden?` · ${hidden} đang bị bộ lọc ẩn`:''} · ${picked.size} đã chọn`;
  for(const [name,disabled]of Object.entries({'pick-all':!n,'pick-none':!picked.size,'remove-picked':!picked.size,'remove-unmatched':!complete||!missing,'clear-search-values':!n,'undo-search':!S.searchUndo,'replace-values':!input.value.trim(),'add-values':!input.value.trim()}))part(`[data-${name}]`).disabled=disabled;
  part('[data-value-query]').hidden=n<=20&&!query;}
 function paint(){const rows=listed(),top=list.scrollTop,complete=instanceOptions.search?.sourceComplete!==false;for(const v of picked)if(!S.searchValues.includes(v))picked.delete(v);
  list.innerHTML=rows.slice(0,show).map(r=>{const value=esc(r.value),note=r.records?r.records+' bản ghi':r.known?'Có trong dữ liệu, đang bị bộ lọc ẩn':complete?'Không khớp':'Chưa xác minh';return `<span class="search-value${r.records?'':r.known?' filtered':' missing'}" title="${value} · ${note}"><label><input type="checkbox" value="${value}" aria-label="Chọn ${value} · ${note}"${picked.has(r.value)?' checked':''}><span>${value}</span></label><button type="button" data-remove-search-value="${value}" title="Xóa giá trị" aria-label="Xóa ${value}">${icon('close')}</button></span>`;}).join('')+(rows.length>show?`<button type="button" class="btn" data-more-values>Xem thêm (${rows.length-show})</button>`:'')||`<span class="muted">${S.searchValues.length?'Không có giá trị phù hợp.':'Chưa có giá trị'}</span>`;
  list.scrollTop=top;sync();placeOverlay(el,$('.search'));}
 const remove=test=>setSearchList(S.searchValues.filter(v=>!test(v)),S.searchValues);
 el.addEventListener('click',e=>{const button=e.target.closest('button');if(!button||button.matches('[data-close-pop]'))return;const is=name=>button.matches(`[data-${name}]`),values=()=>parseSearchClipboard(input.value);
  if(is('remove-search-value'))remove(v=>v===button.dataset.removeSearchValue);else if(is('remove-picked'))remove(v=>picked.has(v));
  else if(is('remove-unmatched')){const missing=new Set(terms().filter(r=>!r.known).map(r=>r.value));remove(v=>missing.has(v));}
  else if(is('clear-search-values'))remove(()=>true);else if(is('undo-search'))setSearchList(S.searchUndo);
  else if(is('pick-all'))listed().forEach(r=>picked.add(r.value));else if(is('pick-none'))picked.clear();else if(is('more-values'))show+=200;
  else if(is('add-values')||is('replace-values')){if(!values().length)return;if(is('add-values'))addSearchValues(values());else setSearchList(values(),S.searchValues.length?S.searchValues:null);input.value='';}
  paint();if(!el.contains(document.activeElement)||document.activeElement.disabled)input.focus({preventScroll:true});});
 list.addEventListener('change',e=>{if(e.target.checked)picked.add(e.target.value);else picked.delete(e.target.value);sync();});
 input.oninput=sync;input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();part('[data-add-values]').click();}};
 part('[data-value-query]').oninput=e=>{query=e.target.value;show=200;list.scrollTop=0;paint();};
 paint();input.focus({preventScroll:true});return el;
}

function toast(message,type='info'){return globalThis.SEVAGO_TOAST.show(message,{type,owner:document});}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify({views:S.views,role:S.role}));return true;}catch{toast('Không thể lưu: dung lượng trình duyệt không đủ.','error');return false;}}
function saveRecords(){searchCache=null;const custom=S.records.filter(r=>r.local);try{localStorage.setItem(dataKey,JSON.stringify(custom));localStorage.setItem('seva-receipts-v1',JSON.stringify(S.receipts.map(r=>({...r,code:r.maOrder,source:r.tenKH,state:r.ttOrder,note:r.ghiChu}))));return true;}catch{toast('Không thể lưu dữ liệu local. Hãy xuất dữ liệu trước.','error');return false;}}
function configChanged(){S.version++;S.page=1;S.focus=null;S.range=null;S.copied=null;S.collapsed.clear();closePopup();refresh();}
function remember(){S.working[`${S.mode}:${S.viewId}`]=clone(S.config);}
function switchMode(mode,viewId='default'){
 hideRecordPage();remember();S.selectedColumns.clear();S.columnAnchor=null;S.mode=mode;S.viewId=viewId;const savedView=S.views.find(v=>v.id===viewId&&v.mode===mode);S.config=clone(S.working[`${mode}:${viewId}`]||savedView?.config||defaultConfig(mode));S.page=1;S.collapsed.clear();S.focus=null;S.range=null;S.copied=null;S.state='normal';S.searchField='all';$('#search').value=S.query='';S.searchValues=[];S.searchMode='contains';S.searchUndo=null;S.hit=-1;closePopup();loadViews();refresh();
}
// Additive (List Overview Panel, 2026-12-25): optional onFiltersChange(snapshot) after the filter state really changed.
let filterSignature=null;
function notifyFilters(){if(typeof instanceOptions.onFiltersChange!=='function')return;const payload={filters:S.config.filters||[],filterGroups:S.config.filterGroups||[],logic:S.config.logic||'and'},signature=JSON.stringify(payload);if(signature===filterSignature)return;filterSignature=signature;try{instanceOptions.onFiltersChange(clone(payload));}catch(error){console.warn('[grid] onFiltersChange',error);}}
function refresh(){compute();notifyFilters();renderHeader();renderRows(true);renderFooter();renderSelection();renderToolbar();}

function renderToolbar(){const viewButton=toolbarPresentation?$('#views'):$('#more-tools');let viewLabel=$('.view-current',viewButton);if(!viewLabel){viewLabel=document.createElement('span');viewLabel.className='view-current';viewButton.append(viewLabel);}viewLabel.textContent=currentViewName();$('#more-tools').title=toolbarPresentation?'Công cụ khác':'Công cụ khác · Chế độ xem: '+currentViewName();renderCompactToolbar();const count=filterLeaves().length+Number(Boolean(S.config.status))+Number(Boolean(S.config.date));$('#filter-count').textContent=count;$('#filter-count').hidden=!count;$('#sort-count').textContent=S.config.sorts.length||'';$('#group-count').textContent=S.config.groups.length||'';$('#status').value=S.config.status;$('#date').value=S.config.date;const activeChip=S.config.statusChip||$$('.status').find(b=>(S.mode==='receipts'?(b.dataset.status==='Tất cả'?'':b.dataset.status):b.dataset.value)===S.config.status)?.dataset.status;$$('.status').forEach(b=>b.classList.toggle('active',b.dataset.status===activeChip));$$('.tab').forEach((b,i)=>{const active=i===(S.config.tab||0);b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});primaryActionElement.disabled=S.role==='viewer'&&!instanceOptions.demoControls;$('#quick-create').disabled=S.role==='viewer';primaryActionElement.title=instanceOptions.primaryTitle||(instanceOptions.demoControls?'Demo Controls':S.role==='viewer'?'Viewer chỉ xem dữ liệu':'Mở trang chi tiết để tạo phiếu');}
function offsets(){let left=0;const map=new Map();allColumns().forEach(c=>{if(c.pinned){map.set(c.key,left);left+=c.width;}});return map;}
function filterableColumn(key){const c=field(key);return Boolean(c&&c.filterable!==false&&!['image','images','button'].includes(c.type));}
// Applied filters only. Pin, filter, sort and dropdown share one icon row at the end of the header (Hotfix 28.1).
function columnFiltered(key){return filterLeaves().some(f=>f.field===key);}
function headerCell(c,off){const fixed=c.pinned?' pinned':c.right?' right-pinned':'';const st=c.pinned?`left:${off.get(c.key)}px;`:c.right?'right:0;':'';if(c.key==='_select')return `<th class="row-check pinned" style="left:0" scope="col"><input type="checkbox" id="select-all" aria-label="Chọn tất cả bản ghi đang hiển thị"></th>`;if(c.key==='_actions')return `<th class="right-pinned" style="right:0" scope="col"><span class="sr-only">Thao tác</span></th>`;
 const sort=S.config.sorts.findIndex(s=>s.field===c.key);
 return `<th scope="col" data-key="${c.key}" class="${fixed}${S.selectedColumns.has(c.key)?' column-selected':''}" style="${st}" aria-selected="${S.selectedColumns.has(c.key)}" aria-sort="${sort>=0?(S.config.sorts[sort].dir==='asc'?'ascending':'descending'):'none'}"><div class="th-content" draggable="${movableColumn(c.key)}" tabindex="0" data-drag-column="${c.key}" title="${esc(c.label)} · Click chọn cột · Shift+Click chọn dải · Kéo để đổi thứ tự"><span class="column-title">${esc(c.label)}</span><span class="column-header-icons">${c.pinned?icon('pin','pin-icon',{state:'active'}):''}${columnFiltered(c.key)?`<span class="column-filter-active" role="img" title="Cột đang được lọc" aria-label="Cột đang được lọc">${icon('filter','',{state:'applied'})}</span>`:''}${sort>=0?`<small>${sort+1}${S.config.sorts[sort].dir==='asc'?'↑':'↓'}</small>`:''}<button class="column-action" draggable="false" data-popup-trigger data-column-menu="${c.key}" aria-haspopup="dialog" aria-expanded="false" aria-label="Cài đặt cột ${esc(c.label)}">${icon('down')}</button></span></div>${resizableColumn(c.key)?`<div class="resize-handle" data-resize="${c.key}" title="Kéo đổi độ rộng · Nhấp đúp tự khớp"></div>`:''}</th>`;
}
function renderHeader(){return withColumnLayout(()=>{
 for(const key of S.selectedColumns)if(!field(key))S.selectedColumns.delete(key);if(!field(S.columnAnchor))S.columnAnchor=null;
 const all=allColumns(),cols=visibleColumnWindow(),off=offsets(),table=$('#data-table'),head=$('#head-row'),multi=all.some(c=>columnGroupFor(c.key));
 H.head=multi?59:36;table.classList.toggle('multi-level-header',multi);headerRoot.classList.toggle('multi-level',multi);table.style.width=all.reduce((sum,c)=>sum+c.width,0)+'px';table.style.setProperty('--table-header-height',H.head+'px');$('.grid-region').style.setProperty('--table-header-height',H.head+'px');
 $('#colgroup').innerHTML=all.map(c=>`<col data-col="${c.key}" style="width:${c.width}px">`).join('');
 const old=new Map($$('th[data-key],th.row-check,th.right-pinned',headerRoot).map(n=>[n.dataset.key||(n.classList.contains('row-check')?'_select':'_actions'),n]));
 function cell(c,span=1){let node=dragKey?old.get(c.key):null;if(!node){const temp=document.createElement('table');temp.innerHTML='<thead><tr>'+headerCell(c,off)+'</tr></thead>';node=temp.querySelector('th');}node.rowSpan=span;node.classList.toggle('ungrouped-header',span===2);node.style.gridColumn=String(all.findIndex(x=>x.key===c.key)+1);return node;}
 function sync(row,nodes){const keep=new Set(nodes);for(const child of [...row.children])if(!keep.has(child))child.remove();nodes.forEach((node,i)=>{if(row.children[i]!==node)row.insertBefore(node,row.children[i]||null);});}
 let groupRow=$('#column-group-row');
 if(!multi){groupRow?.remove();sync(head,cols.map(c=>cell(c)));}
 else{
  if(!groupRow){groupRow=document.createElement('tr');groupRow.id='column-group-row';headerRoot.insertBefore(groupRow,head);}
  const rendered=new Set(cols.map(c=>c.key)),segments=[];all.forEach((c,i)=>{const g=columnGroupFor(c.key),zone=c.pinned?'pinned':c.right?'right':'scroll',last=segments.at(-1);if(g&&last?.group?.id===g.id&&last.zone===zone){last.columns.push(c);}else segments.push({group:g,columns:[c],index:i,zone});});
  const top=[],bottom=[];
  for(const segment of segments){const g=segment.group;if(!g){const c=segment.columns[0];if(rendered.has(c.key))top.push(cell(c,2));continue;}
   const th=document.createElement('th');th.className='column-group-header sevago-column-group'+(segment.zone==='pinned'?' pinned':'');th.scope='colgroup';th.colSpan=segment.columns.length;th.dataset.columnGroup=g.id;th.dataset.groupZone=segment.zone;th.title=g.label;th.setAttribute('aria-label',g.label);th.textContent=g.label;th.style.width=segment.columns.reduce((sum,c)=>sum+c.width,0)+'px';th.style.gridColumn=(segment.index+1)+' / span '+segment.columns.length;if(segment.zone==='pinned')th.style.left=off.get(segment.columns[0].key)+'px';top.push(th);
   for(const c of segment.columns)if(rendered.has(c.key))bottom.push(cell(c));
  }
  sync(groupRow,top);sync(head,bottom);
 }
 headerWindowSignature=virtualColumnMode+':'+cols.map(c=>c.key).join(',');lastColumnWindow=cols.map(c=>c.key);gridTracks();placeVirtualCells();syncCheckAll();positionColumnMenu();document.dispatchEvent(new window.Event('sevago:grid-geometry'));positionExpandedCell();
});}
function marked(v){const a=text(v);if(!S.query)return esc(a);const plan=searchPlan();if(plan.highlights.has(a))return plan.highlights.get(a);const lower=foldSearch(a),ranges=exactSearch()?plan.index.has(exactKey(a))?[[0,a.length]]:plan.match(lower,true):(()=>{const result=[],q=plan.terms[0];let i=lower.indexOf(q);while(i>=0){result.push([i,i+q.length]);i=lower.indexOf(q,i+q.length);}return result;})();ranges.sort((x,y)=>x[0]-y[0]||y[1]-x[1]);const merged=[];for(const range of ranges){const last=merged.at(-1);if(last&&range[0]<=last[1])last[1]=Math.max(last[1],range[1]);else merged.push(range.slice());}let out='',pos=0;for(const [start,end]of merged){out+=esc(a.slice(pos,start))+'<mark>'+esc(a.slice(start,end))+'</mark>';pos=end;}out+=esc(a.slice(pos));if(plan.highlights.size<1000)plan.highlights.set(a,out);return out;}

function display(r,c){let v=value(r,c.key);const t=c.type,markCell=v=>exactSearch()&&!S.searchMatches.get(r.id)?.has(c.key)?esc(text(v)):marked(v);const rendered=instanceOptions.renderCell?.(r,c,{value:v,marked:markCell,esc,icon});if(rendered!=null)return rendered;const state=S.mode==='gallery'?value(r,'cellState'):'Default';
 if(c.key.startsWith('g_')&&state==='Empty')v='';
 if(c.key.startsWith('g_')&&state==='Loading')return '<span class="skeleton" aria-label="Đang tải"></span>';
 if(c.key.startsWith('g_')&&state==='Error'&&['text','number','formula'].includes(t))return `<span class="error-text">${icon('alert')}<span class="clip">Giá trị không hợp lệ</span></span>`;
 const html=CELL.render(NUM.isNumeric(c)?numberColumn(c):c,v,{mark:markCell,icon,recordId:r.id,primary:c.key===(instanceOptions.primaryKey||'maOrder'),attachments:()=>attachmentView.render(attachmentFiles(r,c),t)});
 const isEmpty=v==null||v===''||Array.isArray(v)&&!v.length;
 return !isEmpty&&(state==='Locked'||r.locked)&&c.key!=='maOrder'?icon('lock','locked-icon')+html:html;
}
// Detail dialogs reuse the same registry, without highlight or nested actions.
function detailValue(r,c){return CELL.view(NUM.isNumeric(c)?numberColumn(c):c,value(r,c.key),{icon,attachments:()=>attachmentView.render(attachmentFiles(r,c),c.type)});}
const detailHTML=(r,columns=fields(),extra='')=>`<div class="detail-grid">${columns.map(c=>`<div class="field-label">${esc(c.label)}<div class="detail-value shared-cell-value expanded-cell-content" data-detail-key="${esc(c.key)}">${detailValue(r,field(c.key)||CELL.column(c))}</div></div>`).join('')}${extra}</div>`;
// Measure real rendered chip geometry, independent of stored/base column widths.
// Cached per mounted button; virtualization bounds the amount of work and memory.
let adaptiveTagMetrics=new WeakMap();
function fitMultiTags(){
 const buttons=$$('#body-rows [data-adaptive-tags]');if(!buttons.length)return;
 // Read every natural chip/style first; measure all badge counts in one batch.
 const counts=new Set(),measurements=buttons.map(button=>{
  const chips=[...button.querySelectorAll('.cell-chip')];let metrics=adaptiveTagMetrics.get(button);
  if(!metrics){metrics={widths:chips.map(chip=>chip.getBoundingClientRect().width)};adaptiveTagMetrics.set(button,metrics);}
  for(let n=1;n<=chips.length;n++)counts.add(n);
  const style=chips[0]&&window.getComputedStyle(chips[0]);
  return {button,chips,metrics,width:button.clientWidth,gap:parseFloat(window.getComputedStyle(button).columnGap)||0,inset:style?parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth):0};
 });
 const probes=[...counts].map(n=>{const node=document.createElement('span');node.className='tag-count adaptive-tag-measure';node.textContent='+'+n;return {n,node};}),fragment=document.createDocumentFragment();probes.forEach(({node})=>fragment.append(node));document.body.append(fragment);
 const badges=new Map(probes.map(({n,node})=>[n,node.getBoundingClientRect().width]));probes.forEach(({node})=>node.remove());
 for(const {button,chips,metrics,width,gap,inset}of measurements){
  if(width<=0)continue;const badge=button.querySelector('.tag-count'),total=chips.length,sums=[0];metrics.widths.forEach(w=>sums.push(sums.at(-1)+w));let visible=total,limit=null;
  if(sums[total]+Math.max(0,total-1)*gap>width){visible=0;for(let count=total-1;count>=1;count--){if(sums[count]+count*gap+badges.get(total-count)<=width){visible=count;break;}}
   if(!visible){const available=width-(total>1?badges.get(total-1)+gap:0);if(available>inset+1){visible=1;limit=available;}}}
  chips.forEach((chip,index)=>{chip.hidden=index>=visible;chip.style.width=index===0&&limit!==null?limit+'px':'';});const hidden=total-visible;badge.hidden=hidden===0;badge.textContent=hidden?'+'+hidden:'';button.dataset.hiddenTags=String(hidden);button.dataset.truncated=String(limit!==null);
 }
}
listen(document,'sevago:grid-geometry',()=>{fitMultiTags();attachmentView.fit();});
document.fonts?.ready.then(()=>{if(destroyed)return;adaptiveTagMetrics=new WeakMap();for(const chip of $$('#body-rows [data-adaptive-tags] .cell-chip')){chip.hidden=false;chip.style.width='';}fitMultiTags();positionExpandedCell();});
/* ── Shared Row Actions (the fixed right column) ─────────────────────────────────
 * Page Configuration: rowActions:{items,maxPrimary:1|2,width:46|76|108} or an items array.
 * Item: 'open' (the original Record Detail action; {id:'open',...rules} adds rules to it) or {id,label,icon,run(record,api),priority,
 * permission,visible,disabled,destructive}. priority / permission / visible / disabled accept a
 * value or (record,{role})=>value; a permission array lists the allowed roles, a disabled string
 * is the reason. Lower priority comes first. Not configured = ['open'], the original column.
 * 0–2 actions show as icons; 3+ show maxPrimary icons + More. Width depends on the page
 * configuration only, never on the visible records. */
const OPEN_ROW_ACTION=Object.freeze({id:'open',label:'Mở chi tiết',icon:'external',open:true,run:r=>openDetail(r.id)});
let rowActionsCfg=normalizeRowActions(instanceOptions.rowActions),rowIconsReady=false;
const runningRowActions=new Set(),rowIconHTML=new Map();
function normalizeRowActions(config){
 const source=Array.isArray(config)?{items:config}:config||{},ids=new Set();
 const items=(source.items||['open']).map(item=>{const a=item==='open'||item.id==='open'?{...OPEN_ROW_ACTION,...(item==='open'?{}:item)}:{...item};
  if(!a.id||!a.label||typeof a.run!=='function')throw Error('Row action requires id, label and run: '+(a.id||item));
  if(ids.has(a.id))throw Error('Duplicate row action: '+a.id);ids.add(a.id);
  const known=globalThis.SEVAGO_ICON.isValid(a.icon);return {...a,icon:known?a.icon:'info'};});
 const maxPrimary=source.maxPrimary===2?2:1,slots=items.length<2?1:items.length===2?2:maxPrimary+1;
 return {items,maxPrimary,width:[46,76,108].includes(source.width)?source.width:[46,76,108][slots-1]};
}
function rowActionsWidth(){return rowActionsCfg.width;}
function rowActionsFor(r){
 const ctx={role:S.role},read=(rule,fallback)=>typeof rule==='function'?rule(r,ctx):rule??fallback,list=[];
 for(const a of rowActionsCfg.items){
  // A failing page rule hides only its own action; it never exposes it or breaks the table.
  try{const allowed=Array.isArray(a.permission)?a.permission.includes(S.role):read(a.permission,true);if(!allowed||!read(a.visible,true))continue;
   const disabled=read(a.disabled,false);list.push({...a,order:Number(read(a.priority,Infinity)),disabled:Boolean(disabled),title:a.label+(typeof disabled==='string'&&disabled?' · '+disabled:'')});
  }catch(error){console.error('Row action '+a.id,error);}
 }
 return list.sort((a,b)=>Boolean(a.destructive)-Boolean(b.destructive)||(a.order===b.order?0:a.order<b.order?-1:1));
}
// 46 / 76 / 108px hold one / two / three 28px buttons. On a page with several actions a destructive one
// always stays in More, even alone: it must never sit where other rows show More.
function rowActionLayout(r){const actions=rowActionsFor(r),slots=[46,76,108].indexOf(rowActionsCfg.width)+1,risky=rowActionsCfg.items.length>1&&actions.some(a=>a.destructive);if(!risky&&actions.length<=Math.min(2,slots))return {direct:actions,overflow:[]};
 const direct=actions.filter(a=>!a.destructive).slice(0,Math.min(rowActionsCfg.maxPrimary,slots-1));return {direct,overflow:actions.filter(a=>!direct.includes(a))};}
function rowIcon(name){if(!rowIconsReady)return globalThis.SEVAGO_ICON.isValid(name)?icon(name):'';if(!rowIconHTML.has(name))rowIconHTML.set(name,toolbarPresentation.icon(name).outerHTML);return rowIconHTML.get(name);}
function rowActionsHTML(r){
 const {direct,overflow}=rowActionLayout(r),id=esc(r.id),code=esc(r[instanceOptions.primaryKey||'maOrder']);if(!direct.length&&!overflow.length)return '';
 const glyph=name=>`<span class="row-action-icon" data-row-icon="${esc(name)}">${rowIcon(name)}</span>`;
 return `<div class="row-actions${rowActionsCfg.width===46?' single':''}">${direct.map(a=>`<button type="button" class="row-action${a.destructive?' danger':''}" data-row-action="${esc(a.id)}" data-action-row="${id}"${a.open?` data-open-record="${id}"`:''} title="${esc(a.title)}" aria-label="${esc(a.label)} ${code}"${a.disabled?' disabled':''}>${glyph(a.icon)}</button>`).join('')}${overflow.length?`<button type="button" class="row-action" data-row-more data-popup-trigger data-action-row="${id}" title="Thao tác khác" aria-label="Thao tác khác ${code}" aria-haspopup="menu" aria-expanded="false">${glyph('more')}</button>`:''}</div>`;
}
function rowActionsMenu(button){
 if(button.getAttribute('aria-expanded')==='true'){closePopup();return;}
 const r=recordById(button.dataset.actionRow);if(!r)return;
 const {overflow}=rowActionLayout(r),first=overflow.findIndex(a=>a.destructive),items=overflow.map(a=>({id:a.id,label:a.label,icon:a.icon,title:a.title,disabled:a.disabled,danger:a.destructive,run:()=>runRowAction(r.id,a.id)}));
 if(first>0)items.splice(first,0,{line:true});
 menu('Thao tác khác '+text(r[instanceOptions.primaryKey||'maOrder']),items,button,{compact:true}).dataset.rowActions='true';
}
async function runRowAction(id,actionId){
 // Rules are read again: the record or role may have changed since the row was painted.
 const r=recordById(id),a=r&&rowActionsFor(r).find(a=>a.id===actionId),key=JSON.stringify([id,actionId]);if(!a||a.disabled||runningRowActions.has(key))return;
 runningRowActions.add(key);try{await a.run(r,api);}catch(error){showDialog('Không thể thực hiện thao tác',esc(error?.message||error));}finally{runningRowActions.delete(key);}
}
let lastWindow='',raf=0;
function renderRows(force=false){if(destroyed||moduleSuspended)return;return withColumnLayout(()=>{
 const scroll=$('#table-scroll');const viewport=scroll.clientHeight;const fullRows=S.detailCount>0,start=fullRows?0:Math.max(0,Math.floor(Math.max(0,scroll.scrollTop-H.head)/H.row)-7),end=fullRows?S.flat.length:Math.min(S.flat.length,start+Math.ceil(viewport/H.row)+16);const cols=visibleColumnWindow(),signature=virtualColumnMode+':'+cols.map(c=>c.key).join(',');if(signature!==headerWindowSignature&&!resize)renderHeader();const off=offsets(),key=`${start}:${end}:${S.version}:${S.state}:${signature}`;
 if(!force&&key===lastWindow)return;lastWindow=key;const leadKey=TREE||EXPAND?leadColumnKey():null;
 let html=start?`<tr class="spacer" aria-hidden="true"><td colspan="${cols.length}" style="height:${start*H.row}px"></td></tr>`:'';
 for(let i=start;i<end;i++){
  const x=S.flat[i];if(x.kind==='detail'){html+=`<tr data-detail-slot="${esc(x.r.id)}" data-flat="${i}" data-depth="${x.depth||0}"></tr>`;continue;}if(x.kind==='group'){html+=`<tr class="group-row" data-flat="${i}"><td colspan="${cols.length}"><button class="group-toggle" data-toggle-group="${esc(x.key)}" style="padding-left:${x.depth*20+8}px" aria-expanded="${!S.collapsed.has(x.key)}">${icon(S.collapsed.has(x.key)?'right':'down')}<span>${esc(field(x.field)?.label)}: ${esc(x.label)}</span><small title="${x.count} trên trang / ${x.total} sau lọc">${x.count===x.total?x.count:x.count+' / '+x.total} bản ghi</small></button></td></tr>`;continue;}
  if(x.kind==='groupSummary'){html+=`<tr class="group-summary-row" role="row" data-flat="${i}" data-group-summary="${esc(x.key)}">${summaryCellsHTML(cols,summaryGroupResult(x),`Tổng nhóm · ${field(x.field)?.label??''}: ${x.label}`,off)}</tr>`;continue;}
  const r=x.r,sel=S.selected.has(r.id),matchedRules=S.config.rules.filter(rule=>ruleMatches(r,rule));html+=`<tr data-id="${esc(r.id)}" data-flat="${i}" aria-rowindex="${i+2}" class="record-row ${sel?'row-selected':''}${hierRowClass(x)}" aria-selected="${sel}"${hierRowAttrs(x)}>`;
  for(const c of cols){const rule=matchedRules.find(rule=>rule.scope==='row'||rule.field===c.key),pin=c.pinned?'pinned':c.right?'right-pinned':'',style=(c.pinned?`left:${off.get(c.key)}px;`:c.right?'right:0;':'')+formattingStyle(rule),conditional=rule?' conditional-cell':'';
   if(c.key==='_select'){html+=`<td class="row-check pinned${conditional}"${formattingAttribute(rule)} style="${style}"><label class="row-select-control"><span class="row-number" aria-hidden="true">${S.recordNumbers.get(r.id)??''}</span><input type="checkbox" data-select-row="${esc(r.id)}" aria-label="Chọn ${esc(r[instanceOptions.primaryKey||'maOrder'])}" ${sel?'checked':''}></label></td>`;continue;}
   if(c.key==='_actions'){html+=`<td class="right-pinned actions${conditional}"${formattingAttribute(rule)} style="${style}">${rowActionsHTML(r)}</td>`;continue;}
   const found=Boolean(S.query&&S.searchMatches.get(r.id)?.has(c.key));const state=S.mode==='gallery'?value(r,'cellState'):r.locked?'Locked':'Read-only';
   html+=`<td role="gridcell" id="cell-${esc(r.id)}-${c.key}" data-key="${c.key}" data-row="${esc(r.id)}" data-state="${esc(state)}" aria-readonly="true" class="data-cell ${pin} ${found?'search-match':''} ${conditional}"${formattingAttribute(rule)} style="${style}">${c.key===leadKey?`<div class="cell-inner hier-cell">${leadHTML(x)}<span class="hier-value">${display(r,c)}</span></div>`:`<div class="cell-inner">${display(r,c)}</div>`}</td>`;
  }html+='</tr>';
 }
 if(end<S.flat.length)html+=`<tr class="spacer" aria-hidden="true"><td colspan="${cols.length}" style="height:${(S.flat.length-end)*H.row}px"></td></tr>`;
 writeBody(html,cols.length);
 if((S.menu?.dataset.rowActions||S.menu?.dataset.attachmentList)&&!S.menu.popupAnchor?.isConnected)closePopup();
 $('#data-table').setAttribute('aria-rowcount',S.filtered.length+1+(summaryCfg?1:0));$('#data-table').setAttribute('aria-colcount',allColumns().length);
 const mode=S.state==='normal'&&!S.filtered.length?'empty':S.state;$('#grid-state').hidden=mode==='normal';
 $('#grid-state').classList.toggle('sevago-loading',mode==='loading');
 // Keep the running spinner when rows render again while loading.
 if(mode==='loading'){if(!$('#grid-state .sevago-spinner'))$('#grid-state').innerHTML=SEVAGO_LOADING.markup();}
 else if(mode==='empty'&&S.state==='normal'&&S.query&&S.searchBase.length)$('#grid-state').innerHTML=`${icon('search')}<strong>Không tìm thấy dữ liệu</strong><p>Kiểm tra giá trị tìm kiếm hoặc bộ lọc.${instanceOptions.search?.sourceComplete===false?' Nguồn chưa tải đủ: chưa kiểm tra các bản ghi chưa tải.':''}</p><button class="btn" data-clear-search>Xóa tìm kiếm</button>`;
 else if(mode!=='normal'){// stateText (optional instance configuration): {empty|error:{title,message,action:false|label}}; defaults unchanged.
  const copy=instanceOptions.stateText?.[mode]||{},action=copy.action===false?'':`<button class="btn" data-recover-state>${esc(copy.action||(mode==='empty'?'Xóa bộ lọc':'Thử lại'))}</button>`;
  $('#grid-state').innerHTML=`${icon(mode==='error'?'alert':'grid')}<strong>${esc(copy.title||{empty:'Không có bản ghi',error:'Không thể tải dữ liệu'}[mode])}</strong><p>${esc(copy.message||(mode==='empty'?'Thử thay đổi bộ lọc hoặc tạo bản ghi mới.':'Lỗi kết nối mô phỏng. Dữ liệu local vẫn được giữ.'))}</p>${action}`;}
 if(['error','loading'].includes(mode)){destroyDetails();$('#body-rows').innerHTML='';}
 renderSummaryRow(cols);
 gridTracks();placeVirtualCells();fitMultiTags();attachmentView.fit();paintSelection();syncCheckAll();positionExpandedCell();
});}

/* ── Shared Summary Row (optional, off by default) ──────────────────────────────
 * Page Configuration: showSummary (default false) + summary:{showSummary,scope:'page'|'filtered'|'all',sticky,label,
 * columns:{[columnId]:'sum'|'count'|'avg'|'min'|'max'|'none'|{type:'custom',compute,format}},
 * groupSubtotals,aggregate(request)}. Rendered as the <tfoot> of the same table, so every
 * cell shares the column tracks (colgroup / virtual grid), pins, widths, order and
 * visibility. Read-only: no checkbox, row number, actions, selection or copy target.
 * No column is aggregated unless the page configures it. When the loaded records are
 * only part of the source (totalCount > loaded) the filtered / all scopes come only from
 * the page's aggregate(request) provider, never from the loaded subset. */
const SUMMARY_TYPES=new Set(['sum','count','avg','min','max','custom','none']);
const SUMMARY_SCOPES={page:'Trang hiện tại',filtered:'Sau lọc',all:'Tất cả bản ghi'};
const SUMMARY_TYPE_LABEL={sum:'Tổng',count:'Đếm',avg:'Trung bình',min:'Nhỏ nhất',max:'Lớn nhất',custom:'Tùy chỉnh'};
function normalizeSummary(o,pageShow){
 // showSummary defaults to false: only an explicit true (summary.showSummary / legacy enabled / page option) renders it.
 if(!o||typeof o!=='object'||(o.showSummary??o.enabled??pageShow)!==true)return null;
 const columns={};
 for(const [key,raw] of Object.entries(o.columns||{})){const spec=typeof raw==='string'?{type:raw}:raw&&typeof raw==='object'?{...raw}:null;if(!spec)continue;spec.type=String(spec.type||'none').toLowerCase();if(!SUMMARY_TYPES.has(spec.type)||(spec.type==='custom'&&typeof spec.compute!=='function')){console.warn('SEVAGO Summary: cấu hình không hợp lệ cho cột',key);spec.type='none';}columns[key]=spec;}
 return {enabled:true,showSummary:true,sticky:o.sticky!==false,scope:SUMMARY_SCOPES[o.scope]?o.scope:'filtered',label:String(o.label||'Tổng'),columns,groupSubtotals:Boolean(o.groupSubtotals),aggregate:typeof o.aggregate==='function'?o.aggregate:null};
}
let summaryCfg=normalizeSummary(instanceOptions.summary,instanceOptions.showSummary),summaryRevision=0,summaryCache=null,summaryProvider={key:'',state:'idle',values:null,count:null,error:null},lastSummaryHTML='';
const summaryEmpty=v=>v==null||v===''||(Array.isArray(v)&&!v.length);

function aggregateColumn(rows,key,spec,scope){
 const col=field(key);if(!col||spec.type==='none')return null;
 if(spec.type==='custom'){const out=spec.compute(rows,{key,scope,column:clone(col),value:r=>value(r,key)});return out&&typeof out==='object'&&'value' in out?out:{value:out};}
 const values=rows.map(r=>value(r,key));
 if(spec.type==='count')return {value:values.filter(v=>!summaryEmpty(v)).length};
 if((spec.type==='min'||spec.type==='max')&&dateTypes.has(col.type)){const dated=values.filter(v=>!summaryEmpty(v)&&!Number.isNaN(Date.parse(v)));if(!dated.length)return {value:null};return {value:dated.reduce((a,b)=>(Date.parse(b)<Date.parse(a))===(spec.type==='min')?b:a)};}
 return {value:NUM.aggregate(values,spec.type,{exact:(()=>{try{return Boolean(NUM.resolve(numberColumn(col)).semantic);}catch{return false;}})()})};
}
function summaryScopeRows(scope){return scope==='page'?S.pageRows:scope==='all'?(S.state==='empty'?[]:baseRows()):S.filtered;}
function summaryPartial(){const total=Number(instanceOptions.totalCount?.());return Number.isFinite(total)&&total>baseRows().length;}
function summaryResult(){
 if(!summaryCfg)return null;
 const scope=summaryCfg.scope,keys=Object.keys(summaryCfg.columns).filter(k=>summaryCfg.columns[k].type!=='none'&&field(k));
 if(S.state==='loading'||S.state==='error')return {scope,state:S.state,count:null,values:new Map()};
 const useProvider=scope!=='page'&&(summaryCfg.aggregate||summaryPartial());
 const signature=JSON.stringify([summaryRevision,S.version,S.state,scope,S.page,S.size,keys]);
 if(summaryCache?.signature===signature&&!useProvider)return summaryCache.result;
 if(useProvider){
  if(!summaryCfg.aggregate)return {scope,state:'unavailable',count:null,values:new Map()};
  // Build the source request only when the table state changed (not on every scroll frame).
  if(summaryCache?.signature!==signature||!summaryCache.request){const request={scope,columns:keys.map(k=>({key:k,type:summaryCfg.columns[k].type,fieldType:field(k).type})),config:clone(S.config),query:S.query,page:S.page,pageSize:S.size,version:S.version};summaryCache={signature,request,key:JSON.stringify(request)};}
  const {request,key}=summaryCache;
  if(summaryProvider.key!==key){
   summaryProvider={key,state:'pending',values:null,count:null,error:null};
   let pending;try{pending=summaryCfg.aggregate(clone(request));}catch(error){pending=Promise.reject(error);}
   Promise.resolve(pending).then(out=>{if(destroyed||summaryProvider.key!==key)return;const values=out?.values&&typeof out.values==='object'?out.values:out||{};summaryProvider={key,state:'ready',values,count:Number.isFinite(Number(out?.count))?Number(out.count):null,error:null};if(!moduleSuspended)renderSummaryRow();},error=>{if(destroyed||summaryProvider.key!==key)return;summaryProvider={key,state:'error',values:null,count:null,error:String(error?.message||error)};if(!moduleSuspended)renderSummaryRow();});
  }
  const values=new Map();if(summaryProvider.state==='ready')for(const k of keys){const v=summaryProvider.values[k];values.set(k,v&&typeof v==='object'&&'value' in v?v:{value:v??null});}
  return {scope,state:summaryProvider.state==='ready'?'ready':summaryProvider.state==='error'?'error':'pending',count:summaryProvider.count,values,error:summaryProvider.error};
 }
 const rows=summaryScopeRows(scope),values=new Map();
 for(const k of keys){try{values.set(k,aggregateColumn(rows,k,summaryCfg.columns[k],scope));}catch(error){console.warn('SEVAGO Summary: lỗi tính cột',k,error);values.set(k,{value:null,error:true});}}
 const result={scope,state:'ready',count:rows.length,values};summaryCache={signature,result};return result;
}
function summaryGroupResult(entry){
 if(entry.result)return entry.result;const scope=summaryCfg.scope,values=new Map();
 const unavailable=scope!=='page'&&summaryPartial();
 for(const k of Object.keys(summaryCfg.columns)){const spec=summaryCfg.columns[k];if(spec.type==='none'||!field(k))continue;values.set(k,unavailable?null:aggregateColumn(entry.rows,k,spec,scope));}
 return entry.result={scope,state:unavailable?'unavailable':'ready',count:entry.rows.length,values};
}
function summaryValueHTML(col,spec,out){
 if(!out||out.value==null||out.error)return '<span class="empty-cell" aria-label="Không có giá trị">—</span>';
 const v=out.value,prefix=['avg','min','max','count'].includes(spec.type)?`<small class="summary-type">${esc({avg:'TB',min:'Min',max:'Max',count:'SL'}[spec.type])}</small>`:'';
 if(typeof spec.format==='function')return `${prefix}<span class="clip">${esc(spec.format(v,{key:col.key,column:clone(col)}))}</span>`;
 if(out.display!=null)return `${prefix}<span class="clip">${esc(out.display)}</span>`;
 if(spec.type!=='count'&&dateTypes.has(col.type)){const str=text(v),d=str.slice(0,10).split('-').reverse().join('-');return `${prefix}<span class="clip">${esc(d+(col.type==='date'?'':' '+str.slice(11,16)))}</span>`;}
 if(NUM.isNumeric(col)&&NUM.parse(v).state==='valid'){const config=numberColumn(col);if(spec.precision!=null)config.numberFormat={...NUM.resolve(config),preset:undefined,decimalPlaces:spec.precision,trailingZero:true};if(spec.type==='count')config.numberFormat={preset:'INTEGER',unit:''};return prefix+numericHTML(v,config);}
 return `${prefix}<span class="clip">${esc(text(v))}</span>`;
}
function summaryCellsHTML(cols,result,label,off){
 const labelKey=cols.find(c=>!c.key.startsWith('_')&&(summaryCfg.columns[c.key]?.type??'none')==='none')?.key;let html='';
 for(const c of cols){const pin=c.pinned?' pinned':c.right?' right-pinned':'',style=c.pinned?`left:${off.get(c.key)}px;`:c.right?'right:0;':'';
  if(c.key==='_select'){html+=`<td class="row-check pinned summary-cell summary-lead" style="${style}" aria-hidden="true"></td>`;continue;}
  if(c.key==='_actions'){html+=`<td class="right-pinned summary-cell summary-trail" style="${style}" aria-hidden="true"></td>`;continue;}
  const spec=summaryCfg.columns[c.key],type=spec?.type??'none';let content='',title='';
  if(type!=='none'){
   if(result.state==='loading'||result.state==='pending')content='<span class="summary-pending" aria-label="Đang tính">…</span>';
   else if(result.state==='unavailable'||result.state==='error')content='<span class="empty-cell" aria-label="Chưa có tổng">—</span>';
   else content=summaryValueHTML(c,spec,result.values.get(c.key));
   // Full value in the tooltip (cells may truncate with an ellipsis like body cells).
   const full=result.state==='ready'?content.replace(/<small class="summary-type">[^<]*<\/small>/,'').replace(/<[^>]+>/g,'').replace(/&(amp|lt|gt|quot|#39);/g,m=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&#39;':"'"}[m])).trim():'';
   title=`${full&&full!=='—'?full+' · ':''}${SUMMARY_TYPE_LABEL[type]} ${c.label} · ${SUMMARY_SCOPES[result.scope]}${result.count!=null?` · ${fmt(result.count)} bản ghi`:''}${result.state==='unavailable'?' · Cần aggregate từ nguồn dữ liệu (dữ liệu đang tải một phần)':result.state==='error'?' · Không tải được tổng':''}`;
  }else if(c.key===labelKey){content=`<span class="summary-label clip">${esc(label)}</span>`;title=label+(result.count!=null?` · ${fmt(result.count)} bản ghi`:'');}
  html+=`<td role="gridcell" aria-readonly="true" class="summary-cell${pin}" data-key="${c.key}" data-summary-key="${c.key}" data-summary-type="${type}" style="${style}"${title?` title="${esc(title)}"`:''}><div class="cell-inner">${content}</div></td>`;
 }
 return html;
}
function summaryStickyHeight(){return summaryCfg?.sticky?H.row:0;}
function renderSummaryRow(cols=visibleColumnWindow()){
 const table=$('#data-table');let foot=$('#summary-rows');
 const region=table.closest('.grid-region');
 if(!summaryCfg){if(foot)foot.remove();table.classList.remove('has-summary','sticky-summary');region?.classList.remove('has-summary');lastSummaryHTML='';return;}
 if(!foot){foot=document.createElement('tfoot');foot.id='summary-rows';foot.setAttribute('role','rowgroup');table.append(foot);lastSummaryHTML='';}
 table.classList.add('has-summary');table.classList.toggle('sticky-summary',summaryCfg.sticky);region?.classList.add('has-summary');
 const result=summaryResult(),scopeLabel=SUMMARY_SCOPES[result.scope];
 const html=`<tr class="summary-row" role="row" data-summary-scope="${result.scope}" data-summary-state="${result.state}" aria-label="${esc(summaryCfg.label+' · '+scopeLabel)}">${summaryCellsHTML(cols,result,summaryCfg.label+' · '+scopeLabel,offsets())}</tr>`;
 if(html!==lastSummaryHTML){foot.innerHTML=html;lastSummaryHTML=html;placeVirtualCells();}
}
function renderRecordSummary(bounds=rangeBounds()){
 const count=S.query?new Set(S.hits.map(h=>h.id)).size:S.filtered.length;
 const cells=bounds?(bounds.r2-bounds.r1+1)*(bounds.c2-bounds.c1+1):0;
 $('#record-summary').textContent=`${fmt(count)} / ${fmt(instanceOptions.totalCount?.()??baseRows().length)} bản ghi${cells>1?' · '+fmt(cells)+' ô đã chọn':''}`;
}
function renderFooter(){
 renderRecordSummary();
 const total=Math.max(1,Math.ceil(S.filtered.length/(S.size==='all'?Math.max(1,S.filtered.length):S.size)));
 const pageButton=(n,label,content,disabled=false)=>`<button data-page="${n}" aria-label="${label}" ${disabled?'disabled':''} ${n===S.page&&!content?'aria-current="page" class="active"':''}>${content||n}</button>`;
 let nums=total<=7?Array.from({length:total},(_,i)=>i+1):[...new Set([1,Math.max(2,S.page-1),S.page,Math.min(total-1,S.page+1),total])].sort((a,b)=>a-b);let middle='';nums.forEach((n,i)=>{if(i&&n>nums[i-1]+1)middle+='<span class="page-ellipsis">…</span>';middle+=pageButton(n,`Trang ${n}`);});
 $('#pages').innerHTML=pageButton(1,'Trang đầu',icon('first'),S.page===1)+pageButton(S.page-1,'Trang trước',icon('left'),S.page===1)+middle+pageButton(S.page+1,'Trang sau',icon('right'),S.page===total)+pageButton(total,'Trang cuối',icon('last'),S.page===total);
 $('#page-size').value=String(S.size);
}
function visibleRecordIds(){return S.visibleIds;}
function syncCheckAll(){const b=$('#select-all');if(!b)return;const ids=visibleRecordIds(),count=ids.filter(id=>S.selected.has(id)).length;b.checked=ids.length>0&&count===ids.length;b.indeterminate=count>0&&count<ids.length;b.disabled=!ids.length;}
function renderSelection(){if(instanceOptions.actions?.selection===false)$('#planned-order').hidden=true;const bar=$('#selection-toolbar');bar.hidden=S.selected.size===0;$('#selection-count').textContent=`${S.selected.size} ${instanceOptions.selectionLabel||'bản ghi'} đã chọn`;$('#planned-order').disabled=S.role==='viewer'||S.mode==='receipts';syncCheckAll();}
function selectRow(id,checked,shift){const ids=visibleRecordIds(),index=ids.indexOf(id),anchor=ids.indexOf(S.anchorRow);const target=shift&&anchor>=0?ids.slice(Math.min(index,anchor),Math.max(index,anchor)+1):[id];target.forEach(k=>checked?S.selected.add(k):S.selected.delete(k));S.anchorRow=id;$$('.record-row').forEach(tr=>{const checked=S.selected.has(tr.dataset.id);tr.classList.toggle('row-selected',checked);tr.setAttribute('aria-selected',String(checked));$('input',tr).checked=checked;});renderSelection();renderFooter();}
function clearSelection(){S.selected.clear();S.anchorRow=null;renderRows(true);renderSelection();renderFooter();}
function clearColumnSelection(){S.selectedColumns.clear();S.columnAnchor=null;}
function selectColumn(key,extend=false){
 const keys=dataColumns().map(c=>c.key),end=keys.indexOf(key),start=keys.indexOf(S.columnAnchor);if(end<0)return;
 if(extend&&start>=0)S.selectedColumns=new Set(keys.slice(Math.min(start,end),Math.max(start,end)+1));
 else{S.columnAnchor=key;S.selectedColumns=new Set([key]);}
 closePopup();cancelExpandedPreview();S.range=null;S.focus=null;S.copied=null;window.getSelection()?.removeAllRanges();$('#table-scroll').focus({preventScroll:true});paintSelection();
}
function focusCell(id,key,extend=false){const ids=visibleRecordIds(),keys=dataColumns().map(c=>c.key);if(!ids.includes(id)||!keys.includes(key))return;clearColumnSelection();if(extend&&S.range){S.range.end={id,key};}else S.range={start:{id,key},end:{id,key}};S.focus={id,key};$('#table-scroll').setAttribute('aria-activedescendant',`cell-${id}-${key}`);paintSelection();}
function rangeBounds(){if(!S.range)return null;const rows=visibleRecordIds(),cols=dataColumns().map(c=>c.key),a=S.range.start,b=S.range.end,ra=rows.indexOf(a.id),rb=rows.indexOf(b.id),ca=cols.indexOf(a.key),cb=cols.indexOf(b.key);if(Math.min(ra,rb,ca,cb)<0)return null;return {rows,cols,r1:Math.min(ra,rb),r2:Math.max(ra,rb),c1:Math.min(ca,cb),c2:Math.max(ca,cb)};}
function paintSelection(){return withColumnLayout(()=>{
 const b=rangeBounds(),hit=S.hits[S.hit],active=b?S.range.start:S.focus,copy=S.copied;
 const rows=b&&new Map(b.rows.map((id,i)=>[id,i])),cols=b&&new Map(b.cols.map((key,i)=>[key,i])),copyRows=copy&&new Map(copy.rows.map((id,i)=>[id,i])),copyCols=copy&&new Map(copy.cols.map((key,i)=>[key,i]));
 $$('.record-row').forEach(row=>row.classList.toggle('row-active',row.dataset.id===active?.id));
 if(isExpandedPreview()&&(!active||active.id!==S.menu.dataset.sourceRow||active.key!==S.menu.dataset.sourceKey||b&&(b.r1!==b.r2||b.c1!==b.c2)))closePopup();
 $$('th[data-key]',headerRoot).forEach(th=>{const selected=S.selectedColumns.has(th.dataset.key);th.classList.toggle('column-selected',selected);th.setAttribute('aria-selected',String(selected));});
 $$('td.data-cell').forEach(td=>{
  const ri=rows?.get(td.dataset.row)??-1,ci=cols?.get(td.dataset.key)??-1,selected=b&&ri>=b.r1&&ri<=b.r2&&ci>=b.c1&&ci<=b.c2;
  const columnSelected=S.selectedColumns.has(td.dataset.key);td.classList.toggle('column-selected',columnSelected);
  td.classList.toggle('cell-selected',Boolean(selected));
  td.classList.toggle('cell-focused',Boolean(active&&td.dataset.row===active.id&&td.dataset.key===active.key));
  td.classList.toggle('search-current',Boolean(hit&&hit.id===td.dataset.row&&hit.key===td.dataset.key));
  const cr=copyRows?.get(td.dataset.row)??-1,cc=copyCols?.get(td.dataset.key)??-1,copied=cr>=0&&cc>=0;
  td.classList.toggle('cell-copied',copied);
  for(const [edge,on]of Object.entries({top:cr===0,bottom:cr===copy?.rows.length-1,left:cc===0,right:cc===copy?.cols.length-1}))td.classList.toggle('copied-'+edge,copied&&on);
  td.setAttribute('aria-selected',String(Boolean(selected)||columnSelected));
 });
 if(active)$('#table-scroll').setAttribute('aria-activedescendant',`cell-${active.id}-${active.key}`);
 else $('#table-scroll').removeAttribute('aria-activedescendant');
 renderRecordSummary(b);
});}
function selectedColumnKeys(){return dataColumns().filter(c=>S.selectedColumns.has(c.key)).map(c=>c.key);}
function rangeSnapshot(){const b=rangeBounds();return b?{rows:b.rows.slice(b.r1,b.r2+1),cols:b.cols.slice(b.c1,b.c2+1)}:null;}
async function copySelectedRange(){if(S.selectedColumns.size){if(S.pageRows.length&&selectedColumnKeys().length)await copyText(selectedText(),{allowEmpty:true});return;}const snapshot=rangeSnapshot();if(snapshot&&await copyText(selectedText())){S.copied=snapshot;paintSelection();}}

function selectedText(){if(S.selectedColumns.size){const keys=selectedColumnKeys();return keys.length?S.pageRows.map(r=>keys.map(key=>raw(r,key).replace(/[\t\n]/g,' ')).join('\t')).join('\n'):'';}const b=rangeBounds();if(!b)return '';return b.rows.slice(b.r1,b.r2+1).map(id=>b.cols.slice(b.c1,b.c2+1).map(k=>raw(recordById(id),k).replace(/[\t\n]/g,' ')).join('\t')).join('\n');}
async function copyText(t,{allowEmpty=false}={}){if(!t&&!allowEmpty)return;try{await navigator.clipboard.writeText(t);toast('Đã sao chép.','success');return true;}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-10000px';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(ok){toast('Đã sao chép.','success');return true;}else showDialog('Sao chép nội dung',`<textarea class="copy-fallback" readonly rows="8">${esc(t)}</textarea><p>Chọn nội dung và nhấn Ctrl/Cmd+C.</p>`);}}
function ensureVisible(id,key){let index=S.flat.findIndex(x=>x.kind==='record'&&x.r.id===id);if(index<0&&S.config.groups.length){S.collapsed.clear();compute();index=S.flat.findIndex(x=>x.kind==='record'&&x.r.id===id);}const el=$('#table-scroll');if(index>=0){const top=flatTop(index);if(top<el.scrollTop)el.scrollTop=top;else if(top+H.row>el.scrollTop+el.clientHeight-H.head-summaryStickyHeight())el.scrollTop=top+H.row-el.clientHeight+H.head+summaryStickyHeight();}
 const cols=allColumns(),c=cols.find(c=>c.key===key);if(c&&!c.pinned){let x=0;cols.some(col=>{if(col.key===key)return true;x+=col.width;return false;});const frozen=cols.filter(c=>c.pinned).reduce((a,c)=>a+c.width,0);if(x<el.scrollLeft+frozen)el.scrollLeft=Math.max(0,x-frozen);else if(x+c.width>el.scrollLeft+el.clientWidth-rowActionsWidth())el.scrollLeft=x+c.width-el.clientWidth+rowActionsWidth();}renderRows(true);}
function goSearch(step=1){if(!S.hits.length)return;S.hit=(S.hit+step+S.hits.length)%S.hits.length;const h=S.hits[S.hit],index=S.filtered.findIndex(r=>r.id===h.id);S.page=S.size==='all'?1:Math.floor(index/S.size)+1;S.collapsed.clear();compute();renderRows(true);renderFooter();focusCell(h.id,h.key);ensureVisible(h.id,h.key);searchHits();paintSelection();}
function clearSearch(){if(S.searchValues.length)setSearchList([],S.searchValues);else{$('#search').value='';if(S.query)setSearchText('');}$('#search').blur();}
// One overlay manager. Every panel is clamped to the viewport and outside click/Escape closes it.
let expandedPreviewTimer=0;
function cancelExpandedPreview(){clearTimeout(expandedPreviewTimer);expandedPreviewTimer=0;}
function closePopup(){cancelExpandedPreview();if(S.menu){S.menu.formFields?.destroy();S.menu.tagValuePicker?.destroy();S.menu.dateControls?.destroy();S.menu.columnManager?.destroy();S.menu.floatingPopover?.destroy();S.menu.remove();S.menu=null;}hideTooltip();$$('[aria-expanded="true"][data-popup-trigger]').forEach(b=>b.setAttribute('aria-expanded','false'));}
// Resolve the live header on every placement, including sticky and rebuilt headers.
// Filter First: the value list takes its height from the real viewport, then gives way so the actions stay reachable.
const LIST_HEIGHTS=[[600,120],[768,160],[900,180],[1080,240]];
function columnListCap(){const h=Math.max(window.innerHeight,globalThis.innerHeight||0);if(h<=LIST_HEIGHTS[0][0])return LIST_HEIGHTS[0][1];for(let i=1;i<LIST_HEIGHTS.length;i++){const [a,x]=LIST_HEIGHTS[i-1],[b,y]=LIST_HEIGHTS[i];if(h<=b)return Math.round(x+(y-x)*(h-a)/(b-a));}return LIST_HEIGHTS.at(-1)[1];}
function fitFilterList(el,max){const list=$('.column-filter-list',el);if(list)list.style.maxHeight=max+'px';}
function shrinkColumnMenu(el,height,available){
 const list=$('.column-menu-filter:not([hidden]) .column-filter-list',el),actions=$('.popover-content',el),rows=Math.min(actions.offsetHeight,72),listHeight=list?.offsetHeight||0,fixed=height-listHeight-actions.offsetHeight;
 if(list)fitFilterList(el,Math.max(Math.min(listHeight,56),Math.min(listHeight,available-fixed-rows)));
 // Not even two values and two actions fit: the whole menu scrolls, header and Áp dụng stay in view.
 const short=fixed+(list?.offsetHeight||0)+rows>available;el.classList.toggle('is-short',short);if(short&&list)fitFilterList(el,84);
}
function positionColumnMenu({keepSide=false}={}){
 const el=S.menu,key=el?.dataset.columnKey;if(!key)return;
 const header=$$('th[data-key]',headerRoot).find(h=>h.dataset.key===key);
 if(!header){closePopup();return;}
 const b=header.getBoundingClientRect(),grid=$('#table-scroll').getBoundingClientRect(),cols=allColumns(),column=cols.find(c=>c.key===key);
 // Only pinned headers that really stand over or before this column hide it: a column pinned further right is not stuck yet.
 const covered=column?.pinned?0:$$('th.pinned',headerRoot).map(h=>h.getBoundingClientRect()).filter(r=>r.left<=b.left).reduce((edge,r)=>Math.max(edge,r.right),0);
 const leftEdge=Math.max(8,grid.left,covered);
 const rightEdge=Math.min(window.innerWidth-8,grid.right-cols.filter(c=>c.right).reduce((sum,c)=>sum+c.width,0));
 const left=Math.max(b.left,leftEdge),right=Math.min(b.right,rightEdge);
 if(right<=left||b.bottom<0||b.top>window.innerHeight){closePopup();return;}
 const first=Boolean(el.dataset.filterFirst),scrolled=first?[el,...$$('.column-filter-list,.popover-content',el)].map(node=>[node,node.scrollTop]):[];
 el.style.maxHeight=first?'none':'calc(100vh - 16px)';if(first){el.classList.remove('is-short');fitFilterList(el,columnListCap());}
 const width=el.offsetWidth,height=first?el.offsetHeight:el.scrollHeight+2,gap=4;
 let x=left;if(x+width>window.innerWidth-8)x=right-width;
 x=Math.max(8,Math.min(x,window.innerWidth-width-8));
 const below=Math.max(0,window.innerHeight-8-b.bottom-gap),above=Math.max(0,b.top-gap-8);
 // While the user types in the filter the menu may become shorter; it stays on the side where it opened.
 const bottom=first&&keepSide&&el.dataset.direction?el.dataset.direction==='down':height<=below||height>above&&below>=above;
 const available=bottom?below:above;
 if(first){el.dataset.direction=bottom?'down':'up';if(height>available)shrinkColumnMenu(el,height,available);}
 el.style.maxHeight=Math.min(window.innerHeight-16,available)+'px';
 el.style.left=x+'px';el.style.top=(bottom?b.bottom+gap:Math.max(8,b.top-gap-el.offsetHeight))+'px';
 for(const [node,top]of scrolled)if(node.scrollTop!==top)node.scrollTop=top;
 $('[data-column-menu]',header)?.setAttribute('aria-expanded','true');
}
function placeOverlay(el,anchor){if(el.floatingPopover){el.floatingPopover.update();return;}const b=anchor?.getBoundingClientRect?anchor.getBoundingClientRect():{left:anchor?.x||8,bottom:anchor?.y||8,top:anchor?.y||8};el.style.left=Math.max(8,Math.min(b.left,window.innerWidth-el.offsetWidth-8))+'px';let top=b.bottom+5;if(top+el.offsetHeight>window.innerHeight-8)top=Math.max(8,b.top-el.offsetHeight-5);el.style.top=Math.max(8,Math.min(top,window.innerHeight-el.offsetHeight-8))+'px';}
// The expanded cell is a vertical-only overlay, measured inside this table's body.
const expandedPreviewMaxHeight=Math.max(36,Number(instanceOptions.expandedCellPreview?.maxHeight)||240);
function isExpandedPreview(){return Boolean(S.menu?.classList.contains('expanded-cell-preview'));}
// An ellipsis appears from the first missing fraction of a pixel, which scrollWidth rounds away.
function tagTruncated(chip){if(!chip.clientWidth)return false;const range=document.createRange(),style=window.getComputedStyle(chip);range.selectNodeContents(chip);return range.getBoundingClientRect().width>chip.getBoundingClientRect().width-['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].reduce((n,k)=>n+parseFloat(style[k]),0)+.05;}
function isCellTruncated(td){
 if(!td?.isConnected||!td.matches('.data-cell')||td.dataset.state==='Loading'||td.dataset.state==='Empty')return false;
 const c=field(td.dataset.key),r=recordById(td.dataset.row);if(!c||!r)return false;
 if(['image','images','attachment','checkbox','progress','rating','button'].includes(c.type))return false;
 const v=value(r,c.key);
 if(SEVAGO_PERSON.isType(c.type))return [...td.querySelectorAll('.person-code,.person-name')].some(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1);
 if(c.type==='multiselect'){const tags=td.querySelector('[data-adaptive-tags]');if(tags)return Number(tags.dataset.hiddenTags)>0||tags.dataset.truncated==='true';}
 if(/[\r\n]/.test(text(v))||td.querySelector('.tag-count:not([hidden])'))return true;
 if([...td.querySelectorAll('.cell-chip')].some(tagTruncated))return true;
 return [...td.querySelectorAll('.clip,.numeric,code,.record-link')].some(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))||Boolean($('.cell-inner',td)?.scrollWidth>$('.cell-inner',td)?.clientWidth+1);
}
function expandedCellContent(td){
 const r=recordById(td.dataset.row),c=field(td.dataset.key),v=value(r,c.key),context={value:v,marked,esc,icon,expanded:true};
 const custom=instanceOptions.renderExpandedCell?.(r,c,context)??instanceOptions.renderCell?.(r,c,context);
 if(custom!=null)return custom;
 if(c.type==='multiselect')return CELL.view(c,v,{mark:marked,icon});
 if(Array.isArray(v))return `<div class="expanded-cell-values">${v.map(item=>`<span class="expanded-cell-item">${display({...r,[c.key]:item},c)}</span>`).join('')}</div>`;
 return display(r,c);
}
function positionExpandedCell(){
 if(!isExpandedPreview())return;
 const el=S.menu,scroll=$('#table-scroll'),td=$$('td.data-cell').find(td=>td.dataset.row===el.dataset.sourceRow&&td.dataset.key===el.dataset.sourceKey);
 if(!td||!scroll.getClientRects().length||!isCellTruncated(td)){closePopup();return;}
 const b=td.getBoundingClientRect(),g=scroll.getBoundingClientRect(),cols=allColumns(),c=cols.find(c=>c.key===td.dataset.key);
 const left=g.left+scroll.clientLeft,right=Math.min(window.innerWidth,left+scroll.clientWidth),top=Math.max(0,g.top+scroll.clientTop,$('#data-table thead').getBoundingClientRect().bottom),bottom=Math.min(window.innerHeight,g.top+scroll.clientTop+scroll.clientHeight);
 const visibleLeft=left+(c?.pinned?0:cols.filter(c=>c.pinned).reduce((n,c)=>n+c.width,0)),visibleRight=right-cols.filter(c=>c.right).reduce((n,c)=>n+c.width,0);
 // A partly occluded column cannot keep both exact edges without covering a neighbour.
 if(!c||b.width<=0||b.left<visibleLeft-1||b.right>visibleRight+1||b.bottom<=top||b.top>=bottom||bottom<=top){closePopup();return;}
 const down=b.top>=top-0.5?Math.max(0,bottom-b.top):0,up=b.bottom<=bottom+0.5?Math.max(0,b.bottom-top):0;
 const savedScroll=el.scrollTop;el.style.width=b.width+'px';el.style.left=b.left+'px';el.style.maxHeight='none';el.style.height='auto';
 const natural=el.scrollHeight+el.offsetHeight-el.clientHeight,target=Math.min(natural,expandedPreviewMaxHeight),direction=down>=target?'down':up>=target?'up':down>=up?'down':'up',available=direction==='down'?down:up,height=Math.min(natural,expandedPreviewMaxHeight,available);
 if(height<=0){closePopup();return;}
 el.dataset.direction=direction;el.style.maxHeight=Math.min(expandedPreviewMaxHeight,available)+'px';el.style.height=height+'px';el.style.top=(direction==='down'?b.top:b.bottom-height)+'px';el.scrollTop=savedScroll;
}
function openExpandedCell(td){
 if(!isCellTruncated(td))return;
 const c=field(td.dataset.key);closePopup();
 const el=document.createElement('section');el.className='expanded-cell-preview';el.setAttribute('role','dialog');el.setAttribute('aria-label',`Nội dung đầy đủ: ${c.label}`);el.setAttribute('aria-readonly','true');el.dataset.sourceRow=td.dataset.row;el.dataset.sourceKey=td.dataset.key;
 const body=document.createElement('div');body.className='expanded-cell-content';body.innerHTML=expandedCellContent(td);el.append(body);
 document.body.append(el);S.menu=el;el.scrollTop=0;
 // Keep the table's data selection authoritative even after selecting text in the overlay.
 el.addEventListener('copy',e=>{e.preventDefault();e.clipboardData.setData('text/plain',selectedText());});
 el.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'){e.preventDefault();copySelectedRange();}});
 positionExpandedCell();
}
function scheduleExpandedCell(td){cancelExpandedPreview();expandedPreviewTimer=setTimeout(()=>{expandedPreviewTimer=0;const b=rangeBounds();if(!S.dragging&&b&&b.r1===b.r2&&b.c1===b.c2&&S.focus?.id===td.dataset.row&&S.focus?.key===td.dataset.key)openExpandedCell(td);},230);}
// Shared Form Fields own every input look and picker; the panels below keep only their data logic.
const FORM=()=>globalThis.SEVAGO_FORM_FIELDS;
function textBox(input,{icon='',clear=true,hook=''}={}){return `<span class="ff-control" data-ff-text="${icon}"${clear?'':' data-ff-clear="false"'}${hook?` data-ff-for="${hook}"`:''}>${input}</span>`;}
function dateBox(attributes,label){return `<span class="ff-control ff-date" data-popover-reference><span class="date-picker-control"><input class="ff-input" type="date" ${attributes}><button type="button" data-date-picker aria-haspopup="dialog" aria-expanded="false" aria-label="Mở lịch · ${label}"></button></span></span>`;}
function bindDialogFields(host){host.formFields?.destroy();host.dateControls?.destroy();host.dateControls=DATE.bind({element:host});host.formFields=FORM().watch(host);}
function popup(title,content,anchor,init,width=420){closePopup();const el=document.createElement('section');el.className='popover';el.style.width=Math.min(width,window.innerWidth-16)+'px';el.setAttribute('role','dialog');el.setAttribute('aria-label',title);el.innerHTML=`<div class="popover-head"><strong>${esc(title)}</strong><button data-close-pop aria-label="Đóng">${icon('close')}</button></div><div class="popover-content">${content}</div>`;document.body.append(el);S.menu=el;el.popupAnchor=anchor;if(anchor?.matches?.('[data-popup-trigger]'))anchor.setAttribute('aria-expanded','true');$('[data-close-pop]',el).onclick=closePopup;if(anchor?.closest?.('.toolbar')&&['filter','sort','group','columns','views','more-tools'].includes(anchor.id))el.floatingPopover=globalThis.SEVAGO_FLOATING_POPOVER.mount({element:el,anchor,width,close:closePopup,owns:target=>el.columnManager?.owns(target)});init?.(el);el.formFields=FORM().watch(el);placeOverlay(el,anchor);return el;}
function menu(title,items,anchor,{compact=false}={}){return popup(title,items.map(it=>it.line?'<hr role="separator">':`<button class="menu-option ${it.checked?'selected':''}${it.danger?' danger':''}" data-menu="${esc(it.id)}" title="${esc(it.title||(compact?it.label:''))}" ${it.disabled?'disabled':''}>${icon(it.icon||'grid','',{state:it.checked||it.active?'active':'default',disabled:Boolean(it.disabled)})}<span>${esc(it.label)}</span>${it.note?`<small>${esc(it.note)}</small>`:''}</button>`).join(''),anchor,el=>{
 if(compact){el.classList.add('sevago-dropdown-menu');el.setAttribute('role','menu');$('.popover-head',el).remove();$$('[data-menu]',el).forEach(button=>{const item=items.find(x=>x.id===button.dataset.menu);button.setAttribute('role',item.checked!==undefined?'menuitemradio':'menuitem');if(item.checked!==undefined)button.setAttribute('aria-checked',String(item.checked));button.setAttribute('aria-disabled',String(Boolean(item.disabled)));if(toolbarPresentation?.icon){const glyph=toolbarPresentation.icon(item.icon||'grid');globalThis.SEVAGO_ICON.setState(glyph,{state:item.checked||item.active?'active':'default',disabled:Boolean(item.disabled)});button.querySelector('.ico')?.replaceWith(glyph);if(item.checked){const check=toolbarPresentation.icon('check');check.classList.add('menu-check');button.append(check);}}});
  const enabled=()=>$$('[data-menu]:not(:disabled)',el);el.addEventListener('keydown',e=>{const buttons=enabled(),index=buttons.indexOf(el.ownerDocument.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();e.stopPropagation();const n=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[n]?.focus();}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closePopup();anchor?.focus();}else if(e.key==='Tab'){closePopup();anchor?.focus();}});queueMicrotask(()=>{if(S.menu===el)(enabled().find(b=>b.getAttribute('aria-checked')==='true')||enabled()[0])?.focus();});
 }
 el.onclick=e=>{const button=e.target.closest('[data-menu]');if(!button)return;const item=items.find(i=>i.id===button.dataset.menu);if(!item||item.disabled)return;closePopup();if(compact)anchor?.focus();item.run?.();};
 },compact?260:280);}

function options(selected='',includeEmpty=false){return (includeEmpty?'<option value="">Không nhóm</option>':'')+fields().map(c=>`<option value="${c.key}" ${c.key===selected?'selected':''}>${esc(c.label)}</option>`).join('');}
function resizeColumn(key,width,{reset=false}={}){const c=configCol(key),definition=field(key);if(!c||!resizableColumn(key))return;const min=Math.max(72,Number(definition.minWidth)||72),max=Math.max(min,Number(definition.maxWidth)||1200);c.width=Math.max(min,Math.min(max,Math.round(width)));c.widthCustomized=!reset;applyWidths();}
function applyWidths(){return withColumnLayout(()=>{const cols=allColumns(),off=offsets();$('#data-table').style.width=cols.reduce((a,c)=>a+c.width,0)+'px';$$('#colgroup col').forEach(el=>{const c=cols.find(c=>c.key===el.dataset.col);if(c)el.style.width=c.width+'px';});$$('th[data-key],td[data-key]').forEach(el=>{const c=cols.find(c=>c.key===el.dataset.key);el.classList.toggle('pinned',Boolean(c?.pinned));el.style.left=off.has(el.dataset.key)?off.get(el.dataset.key)+'px':'';const pin=$('.pin-icon',el);if(pin)pin.style.display=c?.pinned?'':'none';});gridTracks();placeVirtualCells();document.dispatchEvent(new window.Event('sevago:grid-geometry'));positionExpandedCell();});}
function autoFit(key){const c=field(key);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font='14px Inter, Arial';let width=ctx.measureText(c.label).width+42+(columnFiltered(key)?18:0)+(configCol(key)?.pinned?18:0)+(S.config.sorts.some(s=>s.field===key)?20:0);S.filtered.slice(0,1200).forEach(r=>{width=Math.max(width,ctx.measureText(numericTypes.has(c.type)?formattedNumber(value(r,key),c):raw(r,key)).width+36+(SEVAGO_PERSON.isType(c.type)?32+(c.type==='person'?0:19):0));});resizeColumn(key,Math.min(460,width));}
// Order of a column: drag & drop or Quản lý cột (keyboard included). Column groups: Quản lý cột. Group By: Toolbar.
function columnMenu(key,anchor,{keyboard=false}={}){if(S.menu?.dataset.columnKey===key){closePopup();return;}const c=configCol(key),col=field(key),at=S.config.columns.findIndex(c=>c.key===key),filterArea=FILTER_FIRST&&filterableColumn(key);const el=menu(col.label,[
 {id:'asc',label:'Sắp xếp tăng dần',icon:'sort',run:()=>quickSort(key,'asc')},
 {id:'desc',label:'Sắp xếp giảm dần',icon:'sort',run:()=>quickSort(key,'desc')},
 {id:'unsort',label:'Bỏ sắp xếp theo trường này',icon:'sort',disabled:!S.config.sorts.some(s=>s.field===key),run:()=>quickSort(key,null)},
 ...(filterArea?[]:[{id:'quick-filter',label:'Lọc theo '+col.label,icon:'filter',run:()=>filterableColumn(key)?columnFilterPanel(key):filterPanel($('#filter'),key)}]),
 {line:true},{id:'pin',label:columnGroupFor(key)?(c.pinned?'Bỏ ghim cả nhóm':'Ghim cả nhóm'):(c.pinned?'Bỏ ghim cột':'Ghim cột này'),icon:'pin',active:c.pinned,run:()=>pinColumnKeys([key],!c.pinned)},
 {id:'range',label:'Ghim từ đầu đến cột này',icon:'pin',run:()=>{S.config.columns.forEach(x=>x.pinned=false);pinColumnKeys(S.config.columns.slice(0,at+1).map(c=>c.key),true);}},
 {id:'unpin',label:'Bỏ ghim tất cả',icon:'pin',run:()=>{S.config.columns.forEach(x=>x.pinned=false);columnLayoutChanged();}},
 {id:'fit',label:'Tự khớp độ rộng',icon:'columns',disabled:!resizableColumn(key),run:()=>autoFit(key)},
 {id:'reset',label:'Đặt lại độ rộng cột',icon:'refresh',disabled:!resizableColumn(key),run:()=>resizeColumn(key,col.width,{reset:true})},
 {id:'hide',label:'Ẩn cột',icon:'eye',disabled:requiredColumn(key)||dataColumns().length===1,run:()=>{c.hidden=true;if(S.searchField===key)S.searchField='all';columnLayoutChanged();}}
 ],anchor);el.dataset.columnKey=key;const heading=$('.popover-head',el);heading.style.minHeight=heading.offsetHeight+'px';$('[data-close-pop]',heading).remove();if(FILTER_FIRST)filterFirstMenu(el,key,filterArea,keyboard);positionColumnMenu();}
/* Filter First Column Menu: Column Header → Filter Area → the existing actions. The Filter Area is the Column Filter
 * below (same draft, same conditions); collapsing only hides it, so the draft lives as long as the menu. */
function filterFirstMenu(el,key,filterArea,keyboard){
 const head=$('.popover-head',el),actions=$('.popover-content',el);el.dataset.filterFirst='true';el.classList.add('column-menu-first');head.style.minHeight='';actions.setAttribute('role','group');actions.setAttribute('aria-label','Thao tác cột');
 // Keyboard: arrows move between the actions; Escape closes and returns to the column header.
 actions.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;const list=$$('[data-menu]:not(:disabled)',actions),at=list.indexOf(document.activeElement);if(at<0)return;e.preventDefault();list[e.key==='Home'?0:e.key==='End'?list.length-1:(at+(e.key==='ArrowDown'?1:-1)+list.length)%list.length].focus();});
 el.addEventListener('keydown',e=>{if(e.key!=='Escape'||e.defaultPrevented)return;e.preventDefault();e.stopPropagation();closePopup();const header=$$('[data-drag-column]',headerRoot).find(x=>x.dataset.dragColumn===key);(keyboard&&header||$('#table-scroll')).focus({preventScroll:true});});
 if(filterArea){
  el.style.width=Math.min(320,window.innerWidth-16)+'px';
  const area=document.createElement('div');area.className='column-menu-filter';area.id='column-menu-filter';area.setAttribute('role','group');area.setAttribute('aria-label','Lọc theo '+field(key).label);head.after(area);
  head.insertAdjacentHTML('beforeend',`<small class="column-filter-state" aria-live="polite"></small><button type="button" data-filter-toggle aria-controls="column-menu-filter" aria-expanded="true">${icon('down')}</button>`);
  const toggle=$('[data-filter-toggle]',head),label=()=>{const open=!area.hidden;toggle.setAttribute('aria-expanded',String(open));toggle.title=open?'Thu gọn bộ lọc':'Mở bộ lọc';toggle.setAttribute('aria-label',toggle.title);};label();
  toggle.onclick=()=>{el.dateControls?.close();area.hidden=!area.hidden;label();positionColumnMenu();};
  const embed={menu:el,host:area,place:()=>positionColumnMenu({keepSide:true}),
   state(dirty){const text=dirty?'Chưa áp dụng':columnFiltered(key)?'Đang lọc':'',node=$('.column-filter-state',head);if(node.textContent!==text)node.textContent=text;node.classList.toggle('is-draft',dirty);}};
  columnFilterPanel(key,embed);el.formFields?.scan();
 }
 if(keyboard)($('[data-filter-toggle]',el)||$('[data-menu]:not(:disabled)',actions))?.focus({preventScroll:true});
}
function customize(anchor){
 const el=popup('Quản lý cột','',anchor,null,280);
 const changed=()=>columnLayoutChanged();
 const engine={collapsed:columnManagementCollapsed,structure:()=>clone(S.config.columnStructure),editGroup:editColumnGroup,ungroup:ungroupColumns,assignGroup:assignColumnGroup,
  columns:()=>{const display=new Map(allColumns().map(c=>[c.key,c]));return S.config.columns.map(c=>{const d=field(c.key);return {...c,label:d.label,type:d.type,group:columnGroupFor(c.key)?.id||'',icon:typeIcon[d.type]||'text',required:requiredColumn(c.key),movable:movableColumn(c.key),resizable:resizableColumn(c.key),suspended:Boolean(display.get(c.key)?.suspended),minWidth:Math.max(72,Number(d.minWidth)||72),maxWidth:Math.max(72,Number(d.minWidth)||72,Number(d.maxWidth)||1200)};});},
  canMove:(keys,target,after,options)=>moveColumnItems(keys,target,after,false,options),move:(keys,target,after,options)=>moveColumnItems(keys,target,after,true,options),
  visibility(keys,show){const selected=new Set(keys);for(const c of S.config.columns){if(!selected.has(c.key)||requiredColumn(c.key))continue;if(!show&&S.config.columns.filter(c=>!c.hidden).length===1)continue;c.hidden=!show;}if(S.searchField!=='all'&&configCol(S.searchField)?.hidden)S.searchField='all';changed();},
  pin:pinColumnKeys,
  resize(key,width){resizeColumn(key,width);changed();},autoFit(key){if(resizableColumn(key)){autoFit(key);changed();}},
  resetWidth(key){resizeColumn(key,field(key).width,{reset:true});changed();},
  resetWidths(){for(const c of S.config.columns)if(resizableColumn(c.key)){const d=field(c.key);c.width=Math.max(72,Number(d.minWidth)||72,Math.min(Number(d.maxWidth)||1200,d.width));c.widthCustomized=false;}changed();},
  reset(){resetTableLayout();}
 };
 el.columnManager=globalThis.SEVAGO_COLUMN_MANAGEMENT.mount({element:el,anchor,engine,close:closePopup,createIcon:(name,options={})=>globalThis.SEVAGO_ICON.create({name:name==='tag'?'tagLabel':name,size:16,fill:0,weight:400,grade:0,opticalSize:20,...options},{document})});
 return el;
}
function positionFilterPanel(){const el=S.menu;if(!el?.dataset.filterPanel)return;placeOverlay(el,el.popupAnchor);}
function invalidCondition(f){const type=field(f.field)?.type;if(dateTypes.has(type))return DATE.error(f);const list=['in','notin'].includes(f.op);if(!type||!operators(f.field).some(([op])=>op===f.op))return 'Chọn trường và toán tử hợp lệ.';if(['empty','notempty'].includes(f.op))return '';const vals=list||f.op==='between'?(Array.isArray(f.value)?f.value:[]):[f.value];if(list)return vals.length?'':'Chọn ít nhất một giá trị.';if(!vals.length||f.op==='between'&&vals.length!==2||vals.some(v=>v==null||String(v).trim()===''))return 'Nhập đủ giá trị điều kiện.';if(numericTypes.has(type)&&vals.some(v=>NUM.parse(v).state!=='valid'))return 'Nhập số hợp lệ.';if(dateTypes.has(type)&&vals.some(v=>!validRuleDate(v)))return 'Chọn ngày hợp lệ.';if(f.op==='between'&&(dateTypes.has(type)?Date.parse(vals[0])>Date.parse(vals[1]):NUM.compare(vals[0],vals[1])>0))return 'Giá trị bắt đầu phải nhỏ hơn hoặc bằng giá trị kết thúc.';return '';}
function filterPanel(anchor,quickField=null){
 let draft={filters:clone(S.config.filters),filterGroups:clone(S.config.filterGroups||[])},logic=S.config.logic;
 const normalizeDates=items=>items.forEach((f,i)=>{if(f.conditions)normalizeDates(f.conditions);else if(dateTypes.has(field(f.field)?.type))items[i]=dateCondition(f);});normalizeDates(draft.filters);draft.filterGroups.forEach(g=>normalizeDates(g.conditions));
 const resolve=path=>path.split('.').reduce((obj,key)=>obj[key],draft),addCondition=key=>{key=key||fields()[0]?.key;return key?{field:key,op:operators(key)[0][0],value:field(key)?.type==='checkbox'?'true':''}:null;};
 function choices(key,selected){const schemaOptions=field(key)?.options||toolbarPresentation?.quickFilters?.find(s=>s.field===key)?.options,items=schemaOptions?schemaOptions.map(o=>typeof o==='object'?{value:o.value??o.key,label:o.label??o.value??o.key}:{value:o,label:o}):[...new Set(baseRows().flatMap(r=>{const v=value(r,key);return SEVAGO_PERSON.isType(field(key)?.type)?[SEVAGO_PERSON.format(v)]:Array.isArray(v)?v:[v];}).filter(v=>v!==''&&v!=null))].slice(0,500).map(value=>({value,label:value}));const known=new Set(items.map(o=>String(o.value)));for(const value of selected)if(value!==''&&value!=null&&!known.has(String(value)))items.push({value,label:value});return items;}
 // Number / date / text lists reuse the Column Filter values; every list can contain (Trống).
 function listChoices(key,selected){const type=field(key)?.type;if(choiceTypes.has(type))return [...choices(key,selected),{value:'',label:'(Trống)'}];const items=[...columnValues(key,baseRows(),selected).values()],chosen=new Map(selected.map(v=>[listToken(type,v),v]));return [...items.filter((o,i)=>o.value!==''&&(i<500||chosen.has(o.token))).map(o=>chosen.has(o.token)?{...o,value:chosen.get(o.token)}:o),{value:'',label:'(Trống)'}];}
 function input(f){if(dateTypes.has(field(f.field)?.type))return `<div class="date-condition-value">${DATE.controls(f)}</div>`;if(['empty','notempty'].includes(f.op))return '<span class="condition-value"></span>';const type=field(f.field)?.type;if(f.op==='between')return `<span class="filter-between">${[0,1].map(i=>`<input class="control f-value" data-bound="${i}" aria-label="${i?'Đến':'Từ'}" type="number" step="any" value="${esc(Array.isArray(f.value)?f.value[i]:'')}">`).join('')}</span>`;if(type==='checkbox')return `<select class="control f-value" aria-label="Giá trị"><option value="true" ${f.value===true||f.value==='true'?'selected':''}>Có</option><option value="false" ${f.value===false||f.value==='false'?'selected':''}>Không</option></select>`;const multi=['in','notin'].includes(f.op);if(multi||choiceTypes.has(type)&&!['contains','notcontains'].includes(f.op)){const selected=Array.isArray(f.value)?f.value:multi?[]:[f.value],chosen=new Set(selected.map(String));const select=`<select class="control f-value" ${tagMap(f.field)?'data-ff-skip ':''}${multi?'multiple aria-label="Các giá trị"':'aria-label="Giá trị"'}>${multi?'':'<option value="">Chọn giá trị</option>'}${(multi?listChoices:choices)(f.field,selected).map(o=>`<option value="${esc(o.value)}" ${chosen.has(String(o.value))?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;return tagMap(f.field)?`<span class="filter-tag-control" data-tag-field="${esc(f.field)}">${select}<span class="filter-tag-selection" aria-hidden="true"></span><span class="filter-tag-caret" aria-hidden="true">${globalThis.SEVAGO_ICON.create({name:'down',size:16},{document}).outerHTML}</span></span>`:select;}return numericTypes.has(type)?`<input class="control f-value" type="number" step="any" value="${esc(f.value)}" aria-label="Giá trị">`:textBox(`<input class="ff-input f-value" type="text" value="${esc(f.value)}" aria-label="Giá trị">`,{clear:false,hook:'f-value'});}
 const connector=(index,logic,count)=>count>1?`<span class="filter-connector">${index===0?'Nếu':logic==='or'?'Hoặc':'Và'}</span>`:'';
 function condition(f,path,index,parentLogic,count){return `<div class="condition-row ${count<2?'single-condition':''} ${dateTypes.has(field(f.field)?.type)?'date-condition':''}" data-condition="${index}" data-filter-path="${path}">${connector(index,parentLogic,count)}<select class="control f-field" title="${esc(field(f.field)?.label)}" aria-label="Trường lọc">${options(f.field)}</select><select class="control f-op" aria-label="Toán tử" title="${esc(operators(f.field).find(([v])=>v===f.op)?.[1]||'Chọn toán tử')}">${!operators(f.field).some(([op])=>op===f.op)?`<option value="${esc(f.op)}" selected disabled>Điều kiện ngày đã lưu</option>`:''}${operators(f.field).map(([v,l])=>`<option value="${v}" ${f.op===v?'selected':''}>${l}</option>`).join('')}</select>${input(f)}<button class="filter-delete" data-remove-filter="${path}" aria-label="Xóa điều kiện" title="Xóa điều kiện">${icon('close')}</button></div>`;}
 function group(g,path,depth,index,parentLogic,count){return `<section class="filter-group" data-group-path="${path}" aria-label="Nhóm điều kiện cấp ${depth}"><div class="filter-group-head">${connector(index,parentLogic,count)}<span>Nhóm · Thỏa mãn</span><select class="control" data-group-logic="${path}" aria-label="Logic nhóm"><option value="and" ${g.logic==='and'?'selected':''}>Tất cả điều kiện</option><option value="or" ${g.logic==='or'?'selected':''}>Một trong các điều kiện</option></select><button class="filter-delete" data-remove-filter="${path}" aria-label="Xóa nhóm" title="Xóa nhóm điều kiện">${icon('close')}</button></div>${g.conditions.map((c,i)=>c.conditions?group(c,path+'.conditions.'+i,depth+1,i,g.logic,g.conditions.length):condition(c,path+'.conditions.'+i,i,g.logic,g.conditions.length)).join('')}<div class="filter-add-actions"><button class="btn filter-ghost" data-add-condition="${path}">${icon('plus')}Thêm điều kiện</button>${depth<2?`<button class="btn filter-ghost secondary-add" data-add-group="${path}">Thêm nhóm</button>`:''}</div></section>`;}
 const el=popup('Lọc bản ghi',`<div class="filter-logic-line" id="filter-logic-line"><span>Thỏa mãn</span><select class="control" id="filter-logic" aria-label="Kết hợp điều kiện"><option value="and">Tất cả điều kiện</option><option value="or">Một trong các điều kiện</option></select></div><div id="filter-rows"></div><div class="filter-add-actions"><button class="btn filter-ghost" id="add-filter">${icon('plus')}Thêm điều kiện</button><button class="btn filter-ghost secondary-add" id="add-filter-group">Thêm nhóm điều kiện</button><button class="btn filter-ghost filter-add-more" id="filter-add-more" aria-label="Thêm tùy chọn điều kiện" title="Thêm nhóm điều kiện" aria-expanded="false">${icon('more')}</button></div><p id="filter-error" role="alert" hidden></p>`,anchor,null,516);
 el.classList.add('advanced-filter');el.dataset.filterPanel='true';$('[data-close-pop]',el).remove();$('.popover-head strong',el).insertAdjacentHTML('afterend','<button type="button" class="filter-help" aria-label="Hướng dẫn lọc bản ghi" title="Kết hợp các điều kiện bằng Tất cả (AND) hoặc Một trong (OR). Mỗi nhóm có logic riêng. Thay đổi chỉ có hiệu lực sau khi Áp dụng.">?</button>');
 el.insertAdjacentHTML('beforeend','<div class="filter-footer"><button class="btn filter-ghost" id="clear-filters">Đặt lại</button><button class="btn filter-ghost" id="cancel-filters">Hủy</button><button class="primary" id="apply-filters">Áp dụng</button></div>');
 const shortcuts=[];
 if(toolbarPresentation){const content=$('.popover-content',el),section=document.createElement('div');section.className='sevago-filter-shortcuts';section.setAttribute('aria-label','Trạng thái và ngày tạo');
  for(const spec of toolbarPresentation.quickFilters||[]){const source=spec.node,control=source.cloneNode(true),label=document.createElement('label');control.id='filter-quick-'+spec.key;control.className='control';control.value=String(spec.getValue?spec.getValue():source.value||'');const initial=control.value;label.className='field-label';const text=document.createElement('span');text.textContent=spec.label;label.append(text,control);if(control.type==='date'){const box=document.createElement('span');box.innerHTML=dateBox('',esc(spec.label));const holder=box.firstElementChild,slot=holder.querySelector('.date-picker-control');control.className='ff-input';control.replaceWith(holder);slot.querySelector('input').replaceWith(control);slot.title=label.title||spec.title||'';slot.querySelector('button').disabled=control.disabled;}if(spec.description){const note=document.createElement('small');note.className='muted';note.textContent=spec.description;label.append(note);}label.title=source.title||spec.title||'';section.append(label);shortcuts.push({control,initial,source,label,field:spec.field});}
  if(section.children.length)content.prepend(section);
 }

 function validate(){const walk=items=>{for(const item of items){const error=item.conditions?(!item.conditions.length?'Thêm ít nhất một điều kiện vào nhóm.':walk(item.conditions)):invalidCondition(item);if(error)return error;}return '';},error=walk([...draft.filters,...draft.filterGroups]);$('#apply-filters',el).disabled=Boolean(error);$('#filter-error',el).textContent=error;$('#filter-error',el).hidden=!error;$$('.f-value',el).forEach(input=>input.title=input.tagName==='SELECT'?[...input.selectedOptions].map(o=>o.textContent).join(', '):input.value);return !error;}
 let tagPicker=null,tagPickerFloating=null,tagSelect=null;
 function closeTagPicker(restore=false){tagPickerFloating?.destroy();tagPickerFloating=null;tagPicker?.remove();tagPicker=null;tagSelect?.setAttribute('aria-expanded','false');if(restore&&tagSelect?.isConnected)tagSelect.focus({preventScroll:true});tagSelect=null;}
 function syncTagValues(){for(const wrapper of $$('.filter-tag-control',el)){const select=$('select',wrapper),selected=[...select.selectedOptions].filter(o=>select.multiple||o.value!==''),preview=$('.filter-tag-selection',wrapper);select.setAttribute('aria-haspopup','listbox');preview.innerHTML=selected.length?(selected[0].value===''?`<span class="muted">${esc(selected[0].textContent)}</span>`:schemaTag(wrapper.dataset.tagField,selected[0].value,selected[0].textContent))+(selected.length>1?`<span class="tag-count">+${selected.length-1}</span>`:''):'<span class="muted">Chọn giá trị</span>';}}
 function openTagPicker(select){if(tagSelect===select){closeTagPicker(true);return;}closeTagPicker();el.dateControls.close();tagSelect=select;const doc=el.ownerDocument,key=select.closest('[data-tag-field]').dataset.tagField;tagPicker=doc.createElement('div');tagPicker.className='filter-tag-picker';tagPicker.setAttribute('role','listbox');tagPicker.setAttribute('aria-label','Giá trị '+field(key).label);tagPicker.setAttribute('aria-multiselectable',String(select.multiple));el.append(tagPicker);
  function paint(focusIndex=null){tagPicker.innerHTML=[...select.options].filter(o=>select.multiple||o.value!=='').map(o=>`<button type="button" class="filter-tag-option" role="option" data-tag-value="${esc(o.value)}" aria-selected="${o.selected}" title="${esc(o.textContent)}">${o.value===''?'<span class="muted">(Trống)</span>':schemaTag(key,o.value,o.textContent)}</button>`).join('');tagPickerFloating?.update();const buttons=$$('.filter-tag-option',tagPicker),selected=buttons.findIndex(b=>b.getAttribute('aria-selected')==='true');buttons.forEach((b,i)=>b.tabIndex=i===(focusIndex??Math.max(0,selected))?0:-1);if(focusIndex!==null)buttons[focusIndex]?.focus({preventScroll:true});}
  tagPicker.addEventListener('click',e=>{const b=e.target.closest('[data-tag-value]');if(!b)return;const options=[...select.options],option=options.find(o=>o.value===b.dataset.tagValue),index=$$('.filter-tag-option',tagPicker).indexOf(b);if(select.multiple)option.selected=!option.selected;else select.value=option.value;select.dispatchEvent(new window.Event('change',{bubbles:true}));if(select.multiple)paint(index);else closeTagPicker(true);});
  tagPicker.addEventListener('keydown',e=>{const buttons=$$('.filter-tag-option',tagPicker);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeTagPicker(true);}else if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const at=buttons.indexOf(doc.activeElement),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(at+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons.forEach((b,i)=>b.tabIndex=i===next?0:-1);buttons[next]?.focus();}else if(e.key==='Tab')closeTagPicker(true);});
  paint();tagPickerFloating=globalThis.SEVAGO_FLOATING_POPOVER.mount({element:tagPicker,anchor:select,matchWidth:true,kind:'tag-values',close:()=>closeTagPicker()});tagPicker.querySelector('[tabindex="0"]')?.focus({preventScroll:true});
 }
 el.tagValuePicker={destroy:closeTagPicker};

 function render(){closeTagPicker();el.dateControls?.close();const represented=(items,key)=>items.some(f=>f.conditions?represented(f.conditions,key):f.field===key);for(const shortcut of shortcuts){const hidden=Boolean(shortcut.field&&represented([...draft.filters,...draft.filterGroups],shortcut.field));if(!hidden&&shortcut.label.hidden)shortcut.control.value='';shortcut.label.hidden=hidden;}const shortcutSection=$('.sevago-filter-shortcuts',el);if(shortcutSection)shortcutSection.hidden=shortcuts.every(s=>s.label.hidden);const body=$('#filter-rows',el),scroll=$('.popover-content',el).scrollTop,count=draft.filters.length+draft.filterGroups.length;body.innerHTML=draft.filters.map((f,i)=>condition(f,'filters.'+i,i,logic,count)).join('')+draft.filterGroups.map((g,i)=>group(g,'filterGroups.'+i,1,draft.filters.length+i,logic,count)).join('');if(!body.children.length)body.innerHTML='<p class="filter-empty muted">Chưa có điều kiện lọc.</p>';$('#filter-logic-line',el).hidden=count<2;$('#filter-logic',el).value=logic;$('#add-filter-group',el).hidden=count<2&&!draft.filterGroups.length;$('#filter-add-more',el).hidden=!$('#add-filter-group',el).hidden;$('#add-filter',el).disabled=!fields().length;el.dataset.preferredWidth='516';el.dateControls?.hydrate();syncTagValues();$('.popover-content',el).scrollTop=scroll;validate();positionFilterPanel();}
 function edit(e){const row=e.target.closest('[data-filter-path]');if(!row)return;const f=resolve(row.dataset.filterPath);if(e.target.matches('.f-field')){f.field=e.target.value;f.op=operators(f.field)[0][0];f.value=field(f.field)?.type==='checkbox'?'true':'';delete f.datePreset;render();}else if(e.target.matches('.f-op')){f.op=e.target.value;f.value=field(f.field)?.type==='checkbox'?'true':'';delete f.datePreset;render();}else if(e.target.matches('.f-date-preset')){f.datePreset=e.target.value;f.value='';render();}else if(e.target.matches('.f-value')){if(e.target.dataset.bound!==undefined){if(!Array.isArray(f.value))f.value=['',''];f.value[+e.target.dataset.bound]=e.target.value;}else f.value=e.target.multiple?[...e.target.selectedOptions].map(o=>o.value):e.target.value;}validate();syncTagValues();positionFilterPanel();}
 el.dateControls=DATE.bind({element:el,timeZone:button=>dateZone(resolve(button.closest('[data-filter-path]').dataset.filterPath).field)});
 el.oninput=edit;el.onchange=e=>{if(e.target.dataset.groupLogic){resolve(e.target.dataset.groupLogic).logic=e.target.value;render();}else edit(e);};$('#filter-logic',el).onchange=e=>{logic=e.target.value;render();};
 el.addEventListener('pointerdown',e=>{const mapped=e.target.closest('.filter-tag-control');if(mapped&&e.button===0){e.preventDefault();openTagPicker($('select',mapped));return;}if(tagPicker&&!tagPicker.contains(e.target))closeTagPicker();});
 // A plain click toggles one value of a list instead of replacing the whole selection.
 el.addEventListener('mousedown',e=>{const option=e.target.closest('option'),select=option?.closest('select[multiple]');if(!select||e.button!==0)return;e.preventDefault();const top=select.scrollTop;option.selected=!option.selected;select.focus({preventScroll:true});select.dispatchEvent(new window.Event('change',{bubbles:true}));window.requestAnimationFrame(()=>select.scrollTop=top);});
 el.addEventListener('keydown',e=>{if(e.target.matches('.filter-tag-control select')&&['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();openTagPicker(e.target);}});
 el.addEventListener('click',e=>{const remove=e.target.closest('[data-remove-filter]'),add=e.target.closest('[data-add-condition]'),groupButton=e.target.closest('[data-add-group]');if(remove){const path=remove.dataset.removeFilter.split('.'),index=+path.pop();resolve(path.join('.')).splice(index,1);render();}if(add){const condition=addCondition();if(condition)resolve(add.dataset.addCondition).conditions.push(condition);render();}if(groupButton){const condition=addCondition();if(condition)resolve(groupButton.dataset.addGroup).conditions.push({logic:'and',conditions:[condition]});render();}});
 $('#add-filter',el).onclick=()=>{const condition=addCondition();if(condition)draft.filters.push(condition);render();};$('#add-filter-group',el).onclick=()=>{const condition=addCondition();if(condition)draft.filterGroups.push({logic:'and',conditions:[condition]});render();};$('#filter-add-more',el).onclick=()=>{$('#add-filter-group',el).hidden=false;$('#filter-add-more',el).hidden=true;$('#add-filter-group',el).focus();};
 $('#clear-filters',el).onclick=()=>{const defaults=defaultTableConfig();draft={filters:clone(defaults.filters||[]),filterGroups:clone(defaults.filterGroups||[])};logic=defaults.logic||'and';shortcuts.forEach(x=>x.control.value='');render();};$('#cancel-filters',el).onclick=closePopup;
 $('#apply-filters',el).onclick=()=>{if(!validate())return;const changes=shortcuts.filter(x=>!x.label.hidden&&x.control.value!==x.initial).map(x=>({source:x.source,value:x.control.value}));S.config.filters=draft.filters;S.config.filterGroups=sanitizeGroups(draft.filterGroups);S.config.logic=logic;for(const change of changes){change.source.value=change.value;change.source.dispatchEvent(new window.Event('change',{bubbles:true}));}configChanged();};
 $('.popover-content',el).addEventListener('scroll',()=>{closeTagPicker();el.dateControls.close();},{passive:true});
 if(quickField&&!draft.filters.some(f=>f.field===quickField)){const condition=addCondition(quickField);if(condition)draft.filters.push(condition);}render();if(quickField){const index=draft.filters.findIndex(f=>f.field===quickField);el.querySelector(`[data-filter-path="filters.${index}"] .f-value`)?.focus();}return el;
}
/* ── Column Filter (column menu → Lọc theo …): quick access to the Advanced Filter ──
 * No state or engine of its own. A column owns its top-level conditions when they restrict the
 * table by themselves (AND, or OR with nothing but this column). Conditions inside groups or an OR
 * with other columns are never edited here. Applying replaces the owned conditions with one. */
function valueToken(type,v){return type==='checkbox'?String(v===true||v==='true'||v==='Có'):listToken(type,v);}
function columnItems(r,key){const v=value(r,key),type=field(key)?.type;return type==='checkbox'?[Boolean(v)]:SEVAGO_PERSON.isType(type)?[SEVAGO_PERSON.format(v)]:Array.isArray(v)?(v.length?[...new Map(v.map(x=>[listToken(type,x),x])).values()]:['']):[v];}
function columnValues(key,rows,extra=[]){
 const type=field(key)?.type,options=new Map((field(key)?.options||[]).map(o=>typeof o==='object'?[listToken(type,o.value??o.key),String(o.label??o.value??o.key)]:[listToken(type,o),String(o)])),map=new Map();
 const add=(v,count)=>{const token=valueToken(type,v),item=map.get(token);if(item){item.count+=count;return;}
  const x=String(v??''),label=token===''?'(Trống)':type==='checkbox'?(token==='true'?'Có':'Không'):dateTypes.has(type)?token.split('-').reverse().join('-'):numericTypes.has(type)?(NUM.parse(v).state==='invalid'?x+' · Không hợp lệ':formattedNumber(v,field(key))):options.get(token)||x;map.set(token,{token,value:token===''?'':numericTypes.has(type)?(NUM.parse(v).state==='valid'?token:x):dateTypes.has(type)||type==='checkbox'?token:x,label,raw:x,count});};
 for(const r of rows)for(const x of columnItems(r,key))add(x,1);
 for(const v of extra)if(v!=null)add(v,0);
 const order=field(key)?.sortOrder?.map(v=>listToken(type,v))||(options.size?[...options.keys()]:null),rank=t=>{const i=order?order.indexOf(t):-1;return i<0?Infinity:i;};
 return new Map([...map].sort(([a,x],[b,y])=>(a==='')-(b==='')||(rank(a)===rank(b)?0:rank(a)-rank(b))||(numericTypes.has(type)?(NUM.compare(x.value,y.value)||0):dateTypes.has(type)?(a<b?-1:a>b?1:0):textCollator.compare(x.label,y.label))));
}
function columnConditions(key){const own=S.config.filters.filter(f=>f.field===key),others=S.config.filters.length-own.length+(S.config.filterGroups||[]).length,owned=own.length&&(S.config.logic!=='or'||!others)?own:[];return {owned,others,shared:filterLeaves().filter(f=>f.field===key).length-owned.length};}
/* Date columns edit the very same filter leaf, including a leaf inside an AND/OR group. */
const COLUMN_FILTER_FOOTER='<div class="filter-footer"><button type="button" class="btn filter-ghost" id="column-filter-clear">Xóa bộ lọc</button><button type="button" class="btn filter-ghost" id="column-filter-cancel">Hủy</button><button type="button" class="primary" id="column-filter-apply">Áp dụng</button></div>';
function embeddedFilter(embed,className,content){const el=document.createElement('div');el.className='column-filter-embedded '+className;el.innerHTML=`<div class="column-filter-body">${content}</div>${COLUMN_FILTER_FOOTER}`;embed.host.replaceChildren(el);return el;}
function dateColumnFilterPanel(key,embed=null){
 const anchor=$$('#data-table thead th[data-key]').find(th=>th.dataset.key===key);if(!anchor)return;
 const config=clone({filters:S.config.filters,filterGroups:S.config.filterGroups||[],logic:S.config.logic}),locations=[];
 function find(items){items.forEach((f,index)=>{if(f.conditions)find(f.conditions);else if(f.field===key)locations.push({items,index});});}find(config.filters);config.filterGroups.forEach(g=>find(g.conditions));
 let draft=dateCondition(clone(locations.length===1?locations[0].items[locations[0].index]:{field:key,op:'eq',value:''})),reset=false;
 const el=embed?embeddedFilter(embed,'date-column-filter',''):popup('Lọc '+field(key).label,'',anchor,null,320),before=JSON.stringify(draft);
 if(!embed){el.classList.add('column-filter-popover','date-column-filter');el.dataset.columnKey=key;
 el.floatingPopover=globalThis.SEVAGO_FLOATING_POPOVER.mount({element:el,anchor,width:320,kind:'date-filter',close:closePopup});
 $('[data-close-pop]',el).remove();el.insertAdjacentHTML('beforeend','<div class="filter-footer"><button type="button" class="btn filter-ghost" id="column-filter-clear">Đặt lại</button><button type="button" class="btn filter-ghost" id="column-filter-cancel">Hủy</button><button type="button" class="primary" id="column-filter-apply">Áp dụng</button></div>');}
 const place=()=>embed?embed.place():el.floatingPopover.update();
 const body=$(embed?'.column-filter-body':'.popover-content',el),content=()=>{el.dateControls?.close();const complicated=locations.length>1;body.innerHTML=complicated?'<p>Cột có nhiều điều kiện kết hợp. Chỉnh sửa cùng cấu trúc tại Bộ lọc nâng cao.</p><button type="button" class="btn" data-date-advanced>Mở Bộ lọc nâng cao</button>':`<label class="date-operator-label">Điều kiện<select class="control f-op" aria-label="Điều kiện">${DATE.operators.some(([op])=>op===draft.op)?'':`<option value="${esc(draft.op)}" selected disabled>Điều kiện ngày đã lưu</option>`}${DATE.operators.map(([op,label])=>`<option value="${op}"${op===draft.op?' selected':''}>${label}</option>`).join('')}</select></label><div class="date-condition-value">${DATE.controls(draft)}</div><p class="date-filter-error" role="alert" hidden></p>`;el.dateControls?.hydrate();validate();place();};
 function validate(){const error=locations.length>1?'':reset?'':DATE.error(draft);$('#column-filter-apply',el).disabled=locations.length>1||Boolean(error);const note=$('.date-filter-error',el),dirty=JSON.stringify(draft)!==before;if(note){note.textContent=error;note.hidden=!error||Boolean(embed)&&!dirty;}if(embed){embed.state(dirty);$('#column-filter-clear',el).disabled=!locations.length;}}
 el.dateControls=DATE.bind({element:el,timeZone:dateZone(key)});if(embed)embed.menu.dateControls=el.dateControls;
 el.onchange=e=>{if(e.target.matches('.f-op')){reset=false;draft={field:key,op:e.target.value,value:''};content();}else if(e.target.matches('.f-date-preset')){reset=false;draft.datePreset=e.target.value;draft.value='';content();}else if(e.target.matches('.f-value')){reset=false;if(e.target.dataset.bound!==undefined){if(!Array.isArray(draft.value))draft.value=['',''];draft.value[+e.target.dataset.bound]=e.target.value;}else draft.value=e.target.value;validate();}};
 el.oninput=e=>{if(e.target.matches('.f-value'))el.onchange(e);};
 el.addEventListener('click',e=>{if(e.target.closest('[data-date-advanced]'))filterPanel($('#filter'));});
 $('#column-filter-cancel',el).onclick=closePopup;
 $('#column-filter-clear',el).onclick=()=>{if(locations.length>1){filterPanel($('#filter'));return;}reset=true;draft={field:key,op:'eq',value:''};if(embed)$('#column-filter-apply',el).onclick();else content();};
 $('#column-filter-apply',el).onclick=()=>{if(!reset&&DATE.error(draft)||locations.length>1)return;if(locations.length===1){const {items,index}=locations[0];if(reset)items.splice(index,1);else items[index]=draft;}
  else if(!reset){if(config.logic==='or'&&config.filters.length+config.filterGroups.length>0){const conditions=[...config.filters,...config.filterGroups];if(conditions.some(f=>f.conditions&&f.conditions.some(c=>c.conditions))){filterPanel($('#filter'),key);return;}config.filterGroups=[{logic:'or',conditions}];config.filters=[draft];config.logic='and';}else config.filters.push(draft);}
  S.config.filters=config.filters;S.config.filterGroups=sanitizeGroups(config.filterGroups);S.config.logic=config.logic;configChanged();};
 content();if(!embed)$('.f-op',el)?.focus({preventScroll:true});return el;
}
// Writes one condition for the column (null removes it) into the shared filter state; other columns are never touched.
function applyColumnCondition(condition,{owned,wrap}){const at=owned.length?S.config.filters.indexOf(owned[0]):S.config.filters.length;let filters=S.config.filters.slice();
 // Under OR the existing conditions move, unchanged, into one OR group so the column can narrow them.
 if(condition&&wrap){S.config.filterGroups=[{logic:'or',conditions:[...filters,...(S.config.filterGroups||[])]}];filters=[condition];}
 else{filters=filters.filter(f=>!owned.includes(f));if(condition)filters.splice(at,0,condition);}
 if(condition||!filters.length&&!S.config.filterGroups?.length)S.config.logic='and';S.config.filters=filters;configChanged();$('#table-scroll').focus({preventScroll:true});}
function columnFilterWrap(owned){const wrap=S.config.logic==='or'&&!owned.length&&S.config.filters.length+(S.config.filterGroups||[]).length>1;return {owned,wrap,nested:wrap&&(S.config.filterGroups||[]).some(g=>g.conditions.some(c=>c.conditions))};}
/* Numeric columns inside the Column Menu: the Advanced Filter operators and the Shared Number Field with the column's
 * own unit and precision. "Thuộc một trong" shows the value list, so choosing single values stays possible. */
function numericOperators(key,selected){return `<label class="date-operator-label">Điều kiện<select class="control f-op" aria-label="Điều kiện">${operators(key).filter(([op])=>op!=='notin').map(([op,label])=>`<option value="${op}"${op===selected?' selected':''}>${label}</option>`).join('')}</select></label>`;}
function numericInputFormat(key){const c=numberColumn(field(key)),r=NUM.resolve(c);
 // A stored ratio is compared by its raw value, exactly like the Advanced Filter.
 if(r.percentageScale==='ratio')return {ratio:true,numberFormat:{decimalPlaces:Math.min(20,r.decimalPlaces+2),trailingZero:false}};
 return {numberFormat:c.numberFormat&&!r.sourcePrecision?{...c.numberFormat,...(r.unit&&!r.semantic?{unit:r.unit,unitPosition:r.unitPosition}:{})}:{decimalPlaces:r.decimalPlaces,unit:r.unit,unitPosition:r.unitPosition,trailingZero:false}};}
function numericColumnFilter(key,embed,op=null){
 const {owned,shared}=columnConditions(key),context=columnFilterWrap(owned),current=owned.length===1&&!['in','notin'].includes(owned[0].op)?owned[0]:null;
 if(op==='in'||!op&&owned.length&&!current){columnFilterPanel(key,{...embed,numericList:true});return;}
 const initial=current?clone(current):{field:key,op:'eq',value:''},before=JSON.stringify(initial);let draft=op&&op!==initial.op?{field:key,op,value:op==='between'?['','']:''}:clone(initial);
 const {numberFormat,ratio}=numericInputFormat(key),declared=esc(JSON.stringify({numberFormat,allowNegative:true}));
 const el=embeddedFilter(embed,'numeric-column-filter',''),body=$('.column-filter-body',el),notes=[context.nested&&'Bộ lọc OR đang có nhóm lồng nhau. Hãy thêm điều kiện tại Bộ lọc nâng cao.',shared>0&&'Cột còn nằm trong nhóm hoặc điều kiện OR; chỉnh phần đó tại Bộ lọc nâng cao.',ratio&&'Nhập giá trị gốc: 0.125 tương ứng 12,5%.'].filter(Boolean);
 function box(i,label){return `<label>${label}<input class="control f-value" type="number" step="any"${i==null?'':` data-bound="${i}"`} data-number-format="${declared}" aria-label="${label}" value="${esc(i==null?draft.value:draft.value[i])}"></label>`;}
 function content(){const blank=['empty','notempty'].includes(draft.op);body.innerHTML=numericOperators(key,draft.op)+(blank?'':`<div class="numeric-value-fields">${draft.op==='between'?box(0,'Từ')+box(1,'Đến'):box(null,'Giá trị')}</div>`)+'<p class="date-filter-error" role="alert" hidden></p>'+notes.map(n=>`<p class="muted">${n}</p>`).join('');validate();embed.menu.formFields?.scan();embed.place();}
 function validate(){const invalid=$$('.f-value',el).map(x=>x.dataset.ffDraftInvalid).find(Boolean),error=invalid||invalidCondition(draft),dirty=JSON.stringify(draft)!==before||Boolean(invalid),note=$('.date-filter-error',el),show=Boolean(error)&&dirty&&(Boolean(invalid)||$$('.f-value',el).every(x=>x.value!==''));note.textContent=show?error:'';if(note.hidden===show){note.hidden=!show;embed.place();}
  $('#column-filter-apply',el).disabled=Boolean(error)||context.nested;embed.state(dirty);}
 el.addEventListener('input',e=>{if(!e.target.matches('.f-value'))return;if(e.target.dataset.bound!==undefined)draft.value[+e.target.dataset.bound]=e.target.value;else draft.value=e.target.value;validate();});
 el.addEventListener('change',e=>{if(!e.target.matches('.f-op'))return;const next=e.target.value,single=v=>!['between','empty','notempty'].includes(v);if(next==='in'){numericColumnFilter(key,embed,'in');embed.menu.formFields?.scan();return;}draft={field:key,op:next,value:next==='between'?['','']:single(next)&&single(draft.op)?draft.value:''};content();});
 $('#column-filter-clear',el).disabled=!owned.length;$('#column-filter-clear',el).onclick=()=>applyColumnCondition(null,context);
 $('#column-filter-cancel',el).onclick=()=>{closePopup();$('#table-scroll').focus({preventScroll:true});};
 $('#column-filter-apply',el).onclick=()=>{if($('#column-filter-apply',el).disabled)return;if(JSON.stringify(draft)===before)$('#column-filter-cancel',el).onclick();else applyColumnCondition(draft,context);};
 content();
}
function columnFilterPanel(key,embed=null){
 if(dateTypes.has(field(key)?.type))return dateColumnFilterPanel(key,embed);
 if(embed&&!embed.numericList&&numericTypes.has(field(key)?.type))return numericColumnFilter(key,embed);
 const anchor=$$('#data-table thead th[data-key]').find(th=>th.dataset.key===key);if(!anchor)return;
 const type=field(key).type,person=SEVAGO_PERSON.isType(type),{owned,others,shared}=columnConditions(key),rest={logic:S.config.logic,filters:S.config.filters.filter(f=>!owned.includes(f)),filterGroups:S.config.filterGroups},listed=owned.filter(f=>['in','notin','eq','neq'].includes(f.op)).flatMap(f=>Array.isArray(f.value)?f.value:[f.value]);
 const rows=scopeRows().filter(r=>matchesFilters(r,rest)),terms=new Set(person?rows.flatMap(r=>SEVAGO_PERSON.terms(value(r,key)).map(t=>listToken(type,t))):[]),values=columnValues(key,rows,listed.filter(v=>!terms.has(listToken(type,v)))),all=[...values.values()],multiple=type==='multiselect'||rows.some(r=>Array.isArray(value(r,key)));
 // A value is checked when the current conditions of this column accept it; values without a loaded
 // record come only from the condition itself.
 const accepted=owned.map(f=>{const list=['in','notin'].includes(f.op)&&!person,tokens=list?null:new Set(rows.filter(r=>matches(r,f)).flatMap(r=>columnItems(r,key).map(v=>valueToken(type,v)))),named=new Set((Array.isArray(f.value)?f.value:[f.value]).map(v=>valueToken(type,v)));return v=>list?listHas(type,f.value,[v.token])===(f.op==='in'):v.count?tokens.has(v.token):['in','eq'].includes(f.op)===named.has(v.token);});
 const accepts=v=>!owned.length||(S.config.logic==='or'?accepted.some(test=>test(v)):accepted.every(test=>test(v)));
 const checked=new Set(all.filter(accepts).map(v=>v.token)),starting=new Set(checked);let query='',limit=200;
 const context=columnFilterWrap(owned),{nested}=context,special=owned.length>1||owned.some(f=>!['in','notin','eq','empty','notempty'].includes(f.op));
 const notes=[special&&'Cột đang có điều kiện riêng trong Bộ lọc nâng cao. Đổi lựa chọn sẽ thay bằng danh sách giá trị.',shared>0&&'Cột còn nằm trong nhóm hoặc điều kiện OR; chỉnh phần đó tại Bộ lọc nâng cao.',nested&&'Bộ lọc OR đang có nhóm lồng nhau. Hãy thêm điều kiện tại Bộ lọc nâng cao.',instanceOptions.search?.sourceComplete===false&&'Chỉ gồm giá trị của các bản ghi đã tải.'].filter(Boolean);
 const search=textBox('<input class="ff-input" type="search" id="column-filter-search" placeholder="Tìm kiếm giá trị…" aria-label="Tìm kiếm giá trị" autocomplete="off">',{icon:'search'}),lists=`<div class="column-filter-bulk"><button type="button" id="column-filter-all"></button><button type="button" id="column-filter-none">Bỏ chọn tất cả</button><small aria-live="polite"></small></div><div class="column-filter-list" role="group" aria-label="Giá trị của cột"></div>${notes.map(n=>`<p class="muted">${n}</p>`).join('')}`;
 const el=embed?embeddedFilter(embed,'value-column-filter',(embed.numericList?numericOperators(key,'in'):'')+search+lists):popup('Lọc '+field(key).label,`<button type="button" class="btn filter-ghost" id="column-filter-clear"${owned.length?'':' disabled'}>${icon('close')}Xóa bộ lọc khỏi cột</button>${search}${lists}`,anchor,null,320);
 if(!embed){el.classList.add('column-filter-popover');el.dataset.columnKey=key;el.insertAdjacentHTML('beforeend','<div class="filter-footer"><button type="button" class="btn filter-ghost" id="column-filter-cancel">Hủy</button><button type="button" class="primary" id="column-filter-apply">Áp dụng</button></div>');}
 const found=()=>{const q=foldSearch(query).trim();return q?all.filter(v=>foldSearch(v.label+' '+(v.raw||'')+' '+v.token).includes(q)):all;};
 function sync(){const n=found().length;$('#column-filter-all',el).textContent=query.trim()?`Chọn ${n.toLocaleString('vi-VN')} kết quả`:'Chọn tất cả';$('.column-filter-bulk small',el).textContent=`${checked.size.toLocaleString('vi-VN')} / ${all.length.toLocaleString('vi-VN')}`;$('#column-filter-apply',el).disabled=!checked.size||Boolean(nested);embed?.state(changed());}
 // Filter First list: every value is reachable by scrolling. Long lists render only the visible rows; one row is in the
 // Tab order and the arrow keys walk through all values.
 const ROW=28,people=embed&&person?new Map(rows.map(r=>[listToken(type,SEVAGO_PERSON.format(value(r,key))),value(r,key)])):null;let shown=[],from=-1,cursor=null;
 const changed=()=>checked.size!==starting.size||[...checked].some(t=>!starting.has(t));
 function valueView(v){if(v.token==='')return '<span class="muted">(Trống)</span>';if(person)return SEVAGO_PERSON.render(people.get(v.token)||v.label,{esc,marked:esc,icon});if(tagMap(key))return schemaTag(key,v.value,v.label);return type==='select'?CELL.view(field(key),v.raw,{mark:esc,icon}):esc(v.label.slice(0,300));}
 function paintRows(force=false){const list=$('.column-filter-list',el),virtual=shown.length>200,start=virtual?Math.max(0,Math.min(Math.floor(list.scrollTop/ROW)-10,shown.length-40)):0,end=virtual?Math.min(shown.length,start+40):shown.length;if(!force&&(!virtual||Math.abs(start-from)<5&&start!==0&&end!==shown.length||start===from))return;from=start;
  const slice=shown.slice(start,end),focused=list.contains(document.activeElement),tab=slice.some(v=>v.token===cursor)?cursor:slice[0]?.token;
  list.innerHTML=slice.length?`<div style="padding:${start*ROW}px 0 ${(shown.length-end)*ROW}px">${slice.map(v=>`<label class="column-filter-value"><input type="checkbox" tabindex="${v.token===tab?0:-1}" value="${esc(v.token)}"${checked.has(v.token)?' checked':''}><span title="${esc((numericTypes.has(type)?v.label+' · Raw Value: '+v.raw:v.label).slice(0,1200))}">${valueView(v)}</span><small>${v.count.toLocaleString('vi-VN')}</small></label>`).join('')}</div>`:`<p class="muted column-filter-empty">${all.length?'Không có giá trị phù hợp.':'Cột chưa có giá trị để lọc.'}</p>`;
  if(focused)focusValue(cursor)||list.focus({preventScroll:true});}
 function focusValue(token){const input=$$('.column-filter-list input',el).find(x=>x.value===token);input?.focus({preventScroll:true});return Boolean(input);}
 function moveValue(e){if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key)||!shown.length)return;e.preventDefault();const list=$('.column-filter-list',el),at=Math.max(0,shown.findIndex(v=>v.token===cursor)),next=e.key==='Home'?0:e.key==='End'?shown.length-1:Math.max(0,Math.min(shown.length-1,at+(e.key==='ArrowDown'?1:-1)));cursor=shown[next].token;if(next*ROW<list.scrollTop)list.scrollTop=next*ROW;else if((next+1)*ROW>list.scrollTop+list.clientHeight)list.scrollTop=(next+1)*ROW-list.clientHeight;paintRows();$$('input',list).forEach(x=>x.tabIndex=x.value===cursor?0:-1);focusValue(cursor);}
 function paint(top=false){const items=found();if(embed){const list=$('.column-filter-list',el);shown=items;if(top)list.scrollTop=0;paintRows(true);sync();embed.place();return;}$('.column-filter-list',el).innerHTML=items.slice(0,limit).map(v=>`<label class="column-filter-value"><input type="checkbox" value="${esc(v.token)}"${checked.has(v.token)?' checked':''}><span title="${esc((numericTypes.has(type)?v.label+' · Raw Value: '+v.raw:v.label).slice(0,1200))}">${tagMap(key)&&v.token!==''?schemaTag(key,v.value,v.label):esc(v.label.slice(0,300))}</span><small>${v.count.toLocaleString('vi-VN')}</small></label>`).join('')+(items.length>limit?`<button type="button" class="btn filter-ghost" data-more-values>Hiện thêm (còn ${(items.length-limit).toLocaleString('vi-VN')})</button>`:'')||'<p class="muted">Không có giá trị phù hợp.</p>';sync();positionColumnMenu();}
 const apply=condition=>applyColumnCondition(condition,context);
 const cancel=()=>{closePopup();$('#table-scroll').focus({preventScroll:true});};
 function condition(){const on=all.filter(v=>checked.has(v.token)),off=all.filter(v=>!checked.has(v.token));if(!off.length)return null;if(type==='checkbox')return {field:key,op:'eq',value:on[0].value};
  if(on.length===1&&on[0].token==='')return {field:key,op:'empty',value:''};if(off.length===1&&off[0].token==='')return {field:key,op:'notempty',value:''};
  // Checked values are stored. Only a very long list of single values is stored as its short exclusion.
  const exclude=!multiple&&on.length>500&&off.length<on.length;return {field:key,op:exclude?'notin':'in',value:(exclude?off:on).map(v=>v.value)};}
 $('#column-filter-search',el).oninput=e=>{query=e.target.value;limit=200;paint(true);};
 el.addEventListener('change',e=>{if(e.target.type!=='checkbox')return;e.target.checked?checked.add(e.target.value):checked.delete(e.target.value);sync();});
 el.addEventListener('click',e=>{if(e.target.closest('[data-more-values]')){limit+=500;paint();}});
 if(embed){const list=$('.column-filter-list',el);list.tabIndex=-1;list.addEventListener('scroll',()=>paintRows(),{passive:true});list.addEventListener('keydown',moveValue);list.addEventListener('focusin',e=>{if(e.target.type==='checkbox')cursor=e.target.value;});$('#column-filter-clear',el).disabled=!owned.length;
  if(embed.numericList)$('.f-op',el).onchange=e=>{numericColumnFilter(key,embed,e.target.value);embed.menu.formFields?.scan();};}
 else el.addEventListener('keydown',e=>{if(e.key!=='Escape')return;e.preventDefault();e.stopPropagation();cancel();});
 $('#column-filter-all',el).onclick=()=>{found().forEach(v=>checked.add(v.token));paint();};$('#column-filter-none',el).onclick=()=>{checked.clear();paint();};
 $('#column-filter-clear',el).onclick=()=>apply(null);$('#column-filter-cancel',el).onclick=cancel;
 $('#column-filter-apply',el).onclick=()=>{if(!changed())cancel();else apply(condition());};
 paint();if(!embed)$('#column-filter-search',el).focus({preventScroll:true});
}
function sortPanel(anchor){let draft=clone(S.config.sorts),sortDrag=null;const el=popup('Sắp xếp nhiều cột',`<div id="sort-rows"></div><button class="btn" id="add-sort">${icon('plus')}Thêm cột sắp xếp</button><hr><div class="panel-actions"><button class="btn" id="reset-sort">Đặt lại</button><button class="primary" id="apply-sort">Áp dụng</button></div>`,anchor,null,620);
 function render(){$('#sort-rows',el).innerHTML=draft.map((sort,i)=>`<div class="sort-row" data-sort-row="${i}"><button draggable="true" data-sort-drag="${i}" aria-label="Đổi ưu tiên sắp xếp ${i+1}" class="panel-drag-handle">${globalThis.SEVAGO_ICON.create({name:'dragIndicator',size:16},{document}).outerHTML}</button><small>${i+1}</small><select class="control s-field" aria-label="Trường sắp xếp">${fields().map(c=>`<option value="${c.key}" ${c.key===sort.field?'selected':''} ${draft.some((s,n)=>n!==i&&s.field===c.key)?'disabled':''}>${esc(c.label)}</option>`).join('')}</select><select class="control s-dir" aria-label="Chiều sắp xếp"><option value="asc" ${sort.dir==='asc'?'selected':''}>Tăng dần</option><option value="desc" ${sort.dir==='desc'?'selected':''}>Giảm dần</option></select><button data-remove-sort="${i}" aria-label="Xóa sắp xếp">${icon('close')}</button></div>`).join('')||'<p class="muted">Chưa có sắp xếp.</p>';$('#add-sort',el).disabled=draft.length>=fields().length;placeOverlay(el,anchor);}
 el.onchange=e=>{const row=e.target.closest('[data-sort-row]');if(!row)return;const sort=draft[+row.dataset.sortRow];if(e.target.matches('.s-field')){if(draft.some((s,i)=>i!==+row.dataset.sortRow&&s.field===e.target.value))return;sort.field=e.target.value;render();}else if(e.target.matches('.s-dir'))sort.dir=e.target.value;};el.addEventListener('click',e=>{const remove=e.target.closest('[data-remove-sort]');if(remove){draft.splice(+remove.dataset.removeSort,1);render();}});
 el.addEventListener('dragstart',e=>{const h=e.target.closest('[data-sort-drag]');if(!h)return;sortDrag=+h.dataset.sortDrag;e.dataTransfer.setData('text/plain',String(sortDrag));});el.addEventListener('dragover',e=>{if(sortDrag!==null&&e.target.closest('[data-sort-row]'))e.preventDefault();});el.addEventListener('drop',e=>{const row=e.target.closest('[data-sort-row]');if(row&&sortDrag!==null){e.preventDefault();const [sort]=draft.splice(sortDrag,1);draft.splice(+row.dataset.sortRow,0,sort);sortDrag=null;render();}});el.addEventListener('dragend',()=>sortDrag=null);
 $('#add-sort',el).onclick=()=>{const next=fields().find(c=>!draft.some(s=>s.field===c.key));if(next)draft.push({field:next.key,dir:'asc'});render();};$('#reset-sort',el).onclick=()=>{draft=[];render();};$('#apply-sort',el).onclick=()=>{S.config.sorts=draft.filter((s,i,a)=>a.findIndex(x=>x.field===s.field)===i);configChanged();};render();}
function groupPanel(anchor){popup('Nhóm dữ liệu',`<label class="field-label">Cấp 1<select class="control" id="group-first">${options(S.config.groups[0],true)}</select></label><label class="field-label">Cấp 2<select class="control" id="group-second">${options(S.config.groups[1],true)}</select></label><div class="panel-actions"><button class="btn" id="group-expand">Mở tất cả</button><button class="btn" id="group-collapse">Thu tất cả</button><button class="primary" id="group-apply">Áp dụng</button></div>`,anchor,el=>{$('#group-first',el).value=S.config.groups[0]||'';$('#group-second',el).value=S.config.groups[1]||'';$('#group-apply',el).onclick=()=>{const a=$('#group-first',el).value,b=$('#group-second',el).value;S.config.groups=[a,a&&b!==a?b:''].filter(Boolean);configChanged();};$('#group-expand',el).onclick=()=>{S.collapsed.clear();compute();renderRows(true);closePopup();};$('#group-collapse',el).onclick=()=>{S.collapsed.clear();compute();S.flat.filter(x=>x.kind==='group').forEach(x=>S.collapsed.add(x.key));compute();renderRows(true);closePopup();};});}
function searchPanel(anchor){const fields=searchFields(),scopes=[['all',instanceOptions.search?.fields?'Tất cả trường tìm kiếm':'Tất cả cột hiển thị'],...fields.map(c=>[c.key,field(c.key).label])],radio=(name,value,label,checked)=>`<label class="export-option"><input type="radio" name="${name}" value="${esc(value)}"${checked?' checked':''}><span>${esc(label)}</span></label>`;
 // A few configured Search Fields are listed; a wide table keeps one select.
 const scope=fields.length<=6?`<div id="search-scope">${scopes.map(([k,label])=>radio('search-scope',k,label,k===S.searchField)).join('')}</div>`:`<select class="control" id="search-field" aria-label="Phạm vi tìm kiếm">${scopes.map(([k,label])=>`<option value="${esc(k)}"${k===S.searchField?' selected':''}>${esc(label)}</option>`).join('')}</select>`;
 const el=popup('Tùy chọn tìm kiếm',`<fieldset class="export-group"><legend>Chế độ tìm kiếm</legend>${radio('search-mode','contains','Chứa từ khóa',S.searchMode==='contains')}${radio('search-mode','exact','Khớp chính xác',S.searchMode==='exact')}</fieldset><button type="button" class="btn" id="search-multiple">Tìm kiếm nhiều giá trị</button><fieldset class="export-group"><legend>Phạm vi tìm kiếm</legend>${scope}</fieldset><p class="muted">Nhiều giá trị luôn khớp chính xác.${instanceOptions.search?.sourceComplete===false?' Nguồn chưa tải đủ; chưa thể kết luận giá trị không tồn tại.':''}</p>`,anchor,null,340);
 el.classList.add('search-options-popover');placeOverlay(el,$('.search'));$('#search-multiple',el).onclick=()=>multiSearchPanel();
 el.onchange=e=>{if(e.target.name==='search-mode')S.searchMode=e.target.value;else S.searchField=e.target.value;if(S.query)searchChanged();else refresh();};
}
function viewPanel(anchor){const current=viewState.views.find(v=>v.id===activeViewId);menu('Chế độ xem',[
 {id:'view-default',label:'Mặc định hệ thống',icon:'grid',run:()=>applySavedView('default')},
 ...viewState.views.map(v=>({id:v.id,label:v.name+(v.id===viewState.defaultViewId?' · Mặc định cá nhân':''),icon:'person',run:()=>applySavedView(v.id)})),
 {line:true},{id:'view-new',label:'Lưu chế độ xem mới',icon:'plus',run:()=>nameView('new')},
 {id:'view-save',label:'Cập nhật chế độ xem hiện tại',icon:'save',disabled:!current,run:()=>{savePersonalView(current.name,current.id);toast('Đã cập nhật chế độ xem.','success');}},
 {id:'view-rename',label:'Đổi tên chế độ xem',icon:'edit',disabled:!current,run:()=>nameView('rename')},
 {id:'view-duplicate',label:'Nhân bản chế độ xem',icon:'copy',run:()=>nameView('duplicate')},
 {id:'view-personal-default',label:'Đặt làm mặc định cá nhân',icon:'check',run:()=>{viewState.defaultViewId=activeViewId;persistViews();toast('Đã đặt chế độ xem mặc định cá nhân.','success');}},
 {id:'view-delete',label:'Xóa chế độ xem cá nhân',icon:'trash',disabled:!current,run:()=>confirmAction('Xóa chế độ xem?','Chỉ xóa cấu hình, không xóa dữ liệu.',()=>{viewState.views=viewState.views.filter(v=>v.id!==activeViewId);if(viewState.defaultViewId===activeViewId)viewState.defaultViewId='default';persistViews();applySavedView('default');})}
 ],anchor,{compact:Boolean(toolbarPresentation)});}
function nameView(mode='new'){const current=viewState.views.find(v=>v.id===activeViewId);showDialog(mode==='rename'?'Đổi tên chế độ xem':'Lưu chế độ xem',`<form id="view-form"><label class="field-label">Tên chế độ xem${textBox(`<input class="ff-input" name="name" required maxlength="80" value="${esc(mode==='rename'?current?.name:mode==='duplicate'?currentViewName()+' (bản sao)':'Chế độ xem cá nhân')}">`)}</label><p id="view-error" role="alert"></p><div class="dialog-footer"><button type="button" class="btn" data-close-dialog>Hủy</button><button class="primary" type="submit">Lưu</button></div></form>`,d=>{$('#view-form',d).onsubmit=e=>{e.preventDefault();try{const name=String(new FormData(e.target).get('name')||'').trim().slice(0,80);if(!name)throw Error('Vui lòng nhập tên chế độ xem.');if(mode==='rename'){if(viewState.views.some(v=>v.name===name&&v.id!==current.id))throw Error('Tên chế độ xem đã tồn tại.');current.name=String(name).trim();persistViews();renderToolbar();}else savePersonalView(name);closeDialog();}catch(error){$('#view-error',d).textContent=error.message;}};});}
function showDialog(title,html,init){closePopup();const d=$('#main-dialog');if(d.open)d.close();d.classList.remove('wide-dialog');d.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2><button data-close-dialog aria-label="Đóng">${icon('close')}</button></div><div class="dialog-content">${html}</div>`;d.showModal();d.onclick=e=>{if(e.target.closest('[data-close-dialog]'))closeDialog();if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog();}};init?.(d);bindDialogFields(d);return d;}
function closeDialog(){if($('#main-dialog').open)$('#main-dialog').close();hideRecordPage();S.detail=null;}
function hideRecordPage(updateRoute=true){const page=$('#record-detail-page');if(page){page.hidden=true;$('main').classList.remove('detail-open');}if(updateRoute&&location.hash.startsWith('#record='))history.replaceState(null,'',location.pathname+location.search);S.detail=null;}
function showRecordPage(title,html,init,route){closePopup();if($('#main-dialog').open)$('#main-dialog').close();let page=$('#record-detail-page');if(!page){page=document.createElement('section');page.id='record-detail-page';page.className='record-detail-page';page.setAttribute('aria-label','Record Detail Page');$('main').append(page);}page.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2><button class="btn" data-close-dialog aria-label="Quay lại bảng">${icon('left')}Quay lại bảng</button></div><div class="dialog-content">${html}</div>`;page.hidden=false;$('main').classList.add('detail-open');page.onclick=e=>{if(e.target.closest('[data-close-dialog]'))closeDialog();};const hash='#record='+encodeURIComponent(route);if(location.hash!==hash)history.pushState({record:route},'',hash);init?.(page);bindDialogFields(page);page.scrollTop=0;return page;}
function confirmAction(title,message,run){showDialog(title,`<p>${message}</p><div class="dialog-footer"><button class="btn" data-close-dialog>Hủy</button><button class="primary" id="confirm-action">Xác nhận</button></div>`,d=>{$('#confirm-action',d).onclick=()=>{closeDialog();run();};});}
function plannedOrder(){const rows=[...S.selected].map(recordById).filter(Boolean);const invalid=rows.filter(r=>r.receipt||r.locked||r.ttOrder==='Đã huỷ'||r.ttOrder==='Hoàn thành'||r.ttKeHoach==='Đã lập KH'||!(r.tongSL>0));const allowed=S.role!=='viewer'&&rows.length>0&&invalid.length===0;
 showDialog('Xác nhận tạo Planned Order',`<p>Đã chọn <b>${rows.length}</b> Order · Hợp lệ <b>${rows.length-invalid.length}</b>.</p><p class="muted">Yêu cầu: Order Mới/Đang xử lý, chưa có kế hoạch, số lượng &gt; 0 và không bị khóa. Toàn bộ lựa chọn phải hợp lệ.</p>${invalid.length?`<div class="validation-error">${invalid.slice(0,12).map(r=>esc(r.maOrder)).join(', ')}${invalid.length>12?'…':''}: không đủ điều kiện.</div>`:''}${S.role==='viewer'?'<div class="validation-error">Viewer không được tạo Planned Order.</div>':''}<div class="dialog-footer"><button class="btn" data-close-dialog>Hủy</button><button class="primary" id="confirm-planned" ${allowed?'':'disabled'}>Xác nhận tạo kế hoạch</button></div>`,d=>{$('#confirm-planned',d).onclick=()=>{const current=[...S.selected].map(recordById);if(S.role==='viewer'||current.some(r=>!r||r.receipt||r.locked||['Đã huỷ','Hoàn thành'].includes(r.ttOrder)||r.ttKeHoach==='Đã lập KH'||r.tongSL<=0))return toast('Lựa chọn không còn hợp lệ.','warning');const batch='PO-'+Date.now().toString().slice(-8);current.forEach(r=>{r.ttKeHoach='Đã lập KH';r.plannedOrder=batch;r.local=true;r.modified=new Date().toISOString();});saveRecords();closeDialog();refresh();toast(`Đã tạo ${batch} cho ${current.length} Order · Mô phỏng local.`,'success');};});}
function openDetail(id,isNew=false,kind='order'){if(instanceOptions.onOpenRecord)return instanceOptions.onOpenRecord(recordById(id),{showDialog,esc,icon,detailHTML});const r=isNew?{id:'order-local-'+Date.now(),maOrder:'',orderType:'Sales Order',maKH:'KH-01234',tenKH:'[0000] - SEVAGO',khuVuc:['TP.HCM'],tuoiVang:'18K',maItem:'SP-AU-0012',tenItem:'Nhẫn kim cương',tongSL:1,ngayGH:'2026-12-01T09:30',ttOrder:'Mới',ttKeHoach:'Chưa lập KH',ttSanXuat:'Chưa SX',nguoiTao:'Admin Demo',created:new Date().toISOString(),ghiChu:'',category:0,receipt:kind==='receipt'||S.mode==='receipts'}:recordById(id);if(!r)return;
 if(isNew&&r.receipt){r.ttOrder='Nháp';r.created=new Date().toISOString().slice(0,10);}const allowed=S.role!=='viewer'&&!r.locked&&(S.mode!=='gallery'||isNew),defs=r.receipt?RC_SCHEMA:ERP_SCHEMA;S.detail=r.id;
 const detailTitle=isNew?'Tạo bản ghi tại trang chi tiết':`Chi tiết ${r.maOrder}`;
 showRecordPage(detailTitle,`<p class="detail-meta">${icon('lock')}Table chỉ xem · ${allowed?'Chỉnh sửa tại Detail':'Bản ghi chỉ xem'} · Vai trò ${esc(S.role)}${r.plannedOrder?' · '+esc(r.plannedOrder):''}</p><form id="detail-form"><div class="detail-grid">${defs.map(c=>{let v=value(r,c.key),opts=c.key==='ttOrder'?(r.receipt?['Nháp','Đang tiếp nhận','Đang thực hiện','Hoàn thành','Trả hàng']:orderStates):c.key==='orderType'?['Sales Order','Group Purchase Order']:c.key==='tuoiVang'?['10K','14K','18K','24K']:null;const readonly=!allowed||['ttKeHoach','ttSanXuat','nguoiTao','image'].includes(c.key);let control=readonly?`<div class="detail-value">${esc(text(v))||'—'}</div>`:opts?`<select name="${c.key}" class="control">${opts.map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}</select>`:c.type==='longtext'?`<textarea class="ff-textarea" name="${c.key}" rows="3" maxlength="2000">${esc(v)}</textarea>`:c.type==='date'?dateBox(`name="${c.key}" value="${esc(text(v))}"`,esc(c.label)):numericTypes.has(c.type)||c.type==='datetime'?`<input class="control" name="${c.key}" value="${esc(text(v))}" ${numericTypes.has(c.type)?'type="number" min="0" max="1000000" step="1"':'type="datetime-local"'}>`:textBox(`<input class="ff-input" type="text" name="${c.key}" value="${esc(Array.isArray(v)?v.join(', '):text(v))}" ${c.key==='maOrder'||c.key==='tenKH'?'required':''} maxlength="250">`);return `<label class="field-label ${c.type==='longtext'?'wide':''}">${esc(c.label)}${control}</label>`;}).join('')}</div><div class="dialog-footer"><button class="btn" type="button" data-close-dialog>Đóng</button>${allowed?'<button class="primary" type="submit">Lưu tại Detail</button>':''}</div></form>`,d=>{
 $('#detail-form',d).onsubmit=e=>{e.preventDefault();if(S.role==='viewer'||r.locked||(S.mode==='gallery'&&!isNew))return toast('Không được phép sửa bản ghi này.','warning');const data=Object.fromEntries(new FormData(e.target));if(!String(data.maOrder||'').trim()||!String(data.tenKH||'').trim())return toast('Mã và tên/nguồn là bắt buộc.','warning');const all=[...S.records,...S.receipts];if(all.some(x=>x.id!==r.id&&x.maOrder===data.maOrder.trim()))return toast('Mã bản ghi đã tồn tại.','warning');if('tongSL'in data&&(!Number.isInteger(+data.tongSL)||+data.tongSL<0||+data.tongSL>1000000))return toast('Số lượng phải là số nguyên từ 0 đến 1.000.000.','warning');const next={...r,...data,maOrder:data.maOrder.trim(),tenKH:data.tenKH.trim(),local:true,modified:new Date().toISOString()};if('tongSL'in data)next.tongSL=Number(data.tongSL);if('khuVuc'in data)next.khuVuc=data.khuVuc.split(',').map(s=>s.trim()).filter(Boolean);const arr=r.receipt?S.receipts:S.records,idx=arr.findIndex(x=>x.id===r.id);if(idx>=0)arr[idx]=next;else arr.unshift(next);saveRecords();closeDialog();S.page=1;if(isNew&&r.receipt)switchMode('receipts');else refresh();toast('Đã lưu tại Detail · Dữ liệu local.','success');};
 },isNew?(r.receipt?'new-receipt':'new-order'):r.id);}
let tooltip=null,tooltipTimer;
function hideTooltip(){clearTimeout(tooltipTimer);tooltip?.remove();tooltip=null;}
function tagTooltip(td){hideTooltip();tooltipTimer=setTimeout(()=>{if(S.menu||S.dragging)return;const r=recordById(td.dataset.row),tags=value(r,td.dataset.key);if(!Array.isArray(tags)||!tags.length)return;tooltip=document.createElement('div');tooltip.className='tag-tooltip';tooltip.setAttribute('role','tooltip');tooltip.innerHTML=tags.map(t=>`<div>${esc(t)}</div>`).join('');document.body.append(tooltip);placeOverlay(tooltip,td);},450);}
function attachmentText(r){return `SEVAGO · THÔNG SỐ SẢN PHẨM\nMã Order: ${r.maOrder}\nKhách hàng: ${SEVAGO_PERSON.format(r.tenKH)}\nSản phẩm: ${r.tenItem}\nSố lượng: ${r.tongSL}\nTuổi vàng: ${r.tuoiVang}\nGhi chú: ${r.ghiChu||'Không có'}\n\nTệp mẫu được tạo local để xem trước và tải về.\n`;}
function download(name,body,type='text/plain;charset=utf-8'){const blob=new Blob([body],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function previewCell(td,kind){const r=recordById(td.dataset.row),c=field(td.dataset.key),v=value(r,c.key);if(!r||!c)return;
 if(kind==='barcode'||['barcode','qrcode'].includes(c.type)){globalThis.SEVAGO_BARCODE_PREVIEW.open({value:v,fieldLabel:c.label,config:{format:c.type==='qrcode'?'qrcode':'code128',...instanceOptions.barcode,...c.barcode,...(c.barcodeFormat?{format:c.barcodeFormat}:{})},sourceCell:td});return;}
 if(kind==='tags'){if(isCellTruncated(td))openExpandedCell(td);return;}
 if(kind==='image'||kind==='images'){closePopup();const images=attachmentFiles(r,c).filter(f=>attachmentView.previewable(f)).map(f=>f.previewUrl);globalThis.SEVAGO_IMAGE_PREVIEW.open({images,sourceCell:td,title:'Xem hình ảnh · '+text(r[instanceOptions.primaryKey||'maOrder'])});return;}
 if(kind==='file'){if(S.menu?.dataset.attachmentList&&S.menu.popupAnchor===td){closePopup();return;}closePopup();const el=attachmentView.list({sourceCell:td,getFiles:()=>attachmentFiles(recordById(td.dataset.row)||r,c),close:closePopup});S.menu=el;el.popupAnchor=td;td.setAttribute('tabindex','-1');el.floatingPopover=globalThis.SEVAGO_FLOATING_POPOVER.mount({element:el,anchor:td,width:320,kind:'attachment',close:closePopup});el.querySelector('input').focus({preventScroll:true});return;}
 if(kind==='relation'){let related=S.records.find(x=>x.maOrder===v);popup(c.label,`<div class="preview-value">${esc(v)}</div><p class="muted">${related?esc(related.tenKH)+' · '+esc(related.tenItem):'Chứng từ liên kết mô phỏng, chỉ xem thông tin.'}</p><button class="btn" id="relation-detail">${icon('external')}${related?'Mở bản ghi liên quan':'Xem Order nguồn'}</button>`,td,el=>$('#relation-detail',el).onclick=()=>openDetail((related||r).id));return;}
 popup(c.label,`<div class="preview-value">${esc(text(v))||'Trống'}</div><div class="preview-footer">${esc(c.type)} · Chỉ xem</div><div class="panel-actions"><button class="btn" id="preview-copy">${icon('copy')}Sao chép</button><button class="btn" id="preview-detail">${icon('external')}Mở Record Detail</button></div>`,td,el=>{$('#preview-copy',el).onclick=()=>copyText(text(v));$('#preview-detail',el).onclick=()=>openDetail(r.id);},440);
}
function positionRuleManager(){const el=S.menu;if(!el?.dataset.ruleManager)return;placeOverlay(el,el.popupAnchor);el.repositionRulePalette?.();}
function rulesPanel(anchor){
 if(S.role!=='admin')return toast('Chỉ Admin cấu hình quy tắc tô màu trong mô phỏng.','warning');
 let draft=normalizeRules(clone(S.config.rules)),dragId=null,paletteId=null;
 const el=popup('Tô màu theo điều kiện','',anchor,null,940);el.classList.add('rule-manager');el.dataset.ruleManager='true';el.dateControls=DATE.bind({element:el});
 $('.popover-head strong',el).insertAdjacentHTML('afterend',`<button class="rule-help" type="button" aria-label="Cách áp dụng quy tắc" title="Quy tắc ở trên được ưu tiên. Mỗi ô sử dụng màu nền của quy tắc phù hợp đầu tiên. Màu chọn ô/dòng được ưu tiên hơn màu điều kiện.">?</button><button class="btn rule-smart" id="rule-smart">Màu thông minh</button>`);
 $('.popover-content',el).innerHTML='<div id="rule-list"></div><button class="btn" id="rule-add">'+icon('plus')+'Thêm điều kiện</button><p id="rule-error" role="alert" hidden></p>';
 el.insertAdjacentHTML('beforeend','<div class="rule-manager-footer"><button class="btn" id="rule-clear">Xóa tất cả</button><button class="btn" id="rule-cancel">Hủy</button><button class="primary" id="rule-save">Áp dụng</button></div>');
 function choices(key,selected){const schemaOptions=field(key)?.options,items=schemaOptions?schemaOptions.map(o=>typeof o==='object'?{value:o.value??o.key,label:o.label??o.value??o.key}:{value:o,label:o}):[...new Set(baseRows().flatMap(r=>{const v=value(r,key);return SEVAGO_PERSON.isType(field(key)?.type)?[SEVAGO_PERSON.format(v)]:Array.isArray(v)?v:[v];}).filter(v=>v!==''&&v!=null))].slice(0,500).map(value=>({value,label:value}));for(const v of selected)if(v!==''&&v!=null&&!items.some(o=>String(o.value)===String(v)))items.push({value:v,label:v});return items;}
 function input(rule){if(['empty','notempty','true','false','overdue'].includes(rule.op))return '<span class="rule-value-slot"></span>';const type=field(rule.field)?.type;if(rule.op==='between'){const at=i=>esc(Array.isArray(rule.value)?rule.value[i]:''),name=i=>i?'Đến':'Từ';return `<span class="rule-between">${[0,1].map(i=>dateTypes.has(type)?dateBox(`class="ff-input rule-value" data-bound="${i}" aria-label="${name(i)}" value="${at(i)}"`,name(i)).replace('class="ff-input" ',''):`<input class="control rule-value" data-bound="${i}" aria-label="${name(i)}" type="number" step="any" value="${at(i)}">`).join('')}</span>`;}if(type==='checkbox')return `<select class="control rule-value"><option value="true" ${rule.value===true||rule.value==='true'?'selected':''}>Có</option><option value="false" ${rule.value===false||rule.value==='false'?'selected':''}>Không</option></select>`;if(choiceTypes.has(type)&&!['contains','notcontains'].includes(rule.op)){const multi=['in','notin'].includes(rule.op),selected=Array.isArray(rule.value)?rule.value:[rule.value];return `<select class="control rule-value" aria-label="Giá trị" ${multi?'multiple':''}>${multi?'':'<option value="">Chọn giá trị</option>'}${choices(rule.field,selected).map(o=>`<option value="${esc(o.value)}" ${selected.map(String).includes(String(o.value))?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;}if(dateTypes.has(type))return `<span data-ff-for="rule-value">${dateBox(`class="ff-input rule-value" value="${esc(rule.value)}" aria-label="Giá trị"`,'Giá trị').replace('class="ff-input" ','')}</span>`;return numericTypes.has(type)?`<input class="control rule-value" aria-label="Giá trị" type="number" step="any" value="${esc(rule.value)}">`:textBox(`<input class="ff-input rule-value" aria-label="Giá trị" type="text" value="${esc(rule.value)}">`,{clear:false,hook:'rule-value'});}
 function palette(){$$('[data-rule-color]',el).forEach(button=>button.setAttribute('aria-expanded',String(button.dataset.ruleColor===paletteId)));const host=$('#rule-palette',el);host?.remove();if(!paletteId)return;const button=$$('[data-rule-color]',el).find(b=>b.dataset.ruleColor===paletteId),rule=draft.find(r=>r.id===paletteId);if(!button||!rule){paletteId=null;return;}const box=document.createElement('div');box.id='rule-palette';box.className='rule-palette';box.setAttribute('role','group');box.setAttribute('aria-label','Bảng màu điều kiện');box.innerHTML=ruleColors.map(([id,label,color])=>`<button type="button" data-rule-swatch="${id}" title="${label}" aria-label="${label}" aria-pressed="${rule.color===id}" style="--rule-swatch:${color}">${rule.color===id?icon('check'):''}</button>`).join('');el.append(box);const r=button.getBoundingClientRect(),bounds=el.getBoundingClientRect();box.style.left=Math.max(bounds.left+8,Math.min(r.left,bounds.right-box.offsetWidth-8))+'px';box.style.top=(r.bottom+box.offsetHeight+4<bounds.bottom?r.bottom+4:Math.max(bounds.top+4,r.top-box.offsetHeight-4))+'px';}
 el.repositionRulePalette=palette;
 function validate(){const invalid=draft.find(rule=>ruleError(rule));$('#rule-save',el).disabled=Boolean(invalid);const message=$('#rule-error',el);message.hidden=!invalid;message.textContent=invalid?ruleError(invalid):'';}
 function render(){$('#rule-add',el).disabled=!fields().length;$('#rule-add',el).title=fields().length?'':'Table chưa có trường dữ liệu.';$('#rule-smart',el).disabled=!draft.length;$('#rule-smart',el).title=draft.length?'Phân bổ màu trong bản nháp.':'Thêm quy tắc trước khi phân bổ màu.';const scroll=$('.popover-content',el).scrollTop;$('#rule-list',el).innerHTML=draft.map((rule,i)=>`<div class="rule-row" data-rule-id="${esc(rule.id)}"><button type="button" draggable="true" class="panel-drag-handle" data-rule-drag="${esc(rule.id)}" aria-label="Đổi ưu tiên quy tắc ${i+1}">${globalThis.SEVAGO_ICON.create({name:'dragIndicator',size:16},{document}).outerHTML}</button><button type="button" class="rule-color" data-rule-color="${esc(rule.id)}" aria-label="Màu quy tắc ${i+1}" aria-expanded="${paletteId===rule.id}" style="--rule-swatch:${ruleColor(rule.color)[2]}"><span></span></button><select class="control rule-scope" aria-label="Phạm vi"><option value="cell" ${rule.scope==='cell'?'selected':''}>Ô</option><option value="row" ${rule.scope==='row'?'selected':''}>Dòng</option></select><select class="control rule-field" aria-label="Trường">${options(rule.field)}</select><select class="control rule-op" aria-label="Toán tử">${ruleOperators(rule.field).map(([value,label])=>`<option value="${value}" ${rule.op===value?'selected':''}>${label}</option>`).join('')}</select>${input(rule)}<button type="button" data-rule-remove="${esc(rule.id)}" aria-label="Xóa quy tắc ${i+1}">${icon('close')}</button></div>`).join('')||'<p class="muted rule-empty">Chưa có quy tắc tô màu.</p>';$('.popover-content',el).scrollTop=scroll;validate();positionRuleManager();palette();}
 function edit(e){const row=e.target.closest('.rule-row'),rule=draft.find(r=>r.id===row?.dataset.ruleId);if(!rule)return;if(e.target.matches('.rule-field')){rule.field=e.target.value;rule.op=ruleOperators(rule.field)[0][0];rule.value='';render();}else if(e.target.matches('.rule-scope'))rule.scope=e.target.value;else if(e.target.matches('.rule-op')){rule.op=e.target.value;rule.value='';render();}else if(e.target.matches('.rule-value')){if(e.target.dataset.bound!==undefined){if(!Array.isArray(rule.value))rule.value=['',''];rule.value[+e.target.dataset.bound]=e.target.value;}else rule.value=e.target.multiple?[...e.target.selectedOptions].map(o=>o.value):e.target.value;}validate();}
 el.oninput=edit;el.onchange=edit;
 $('#rule-add',el).onclick=()=>{const key=fields()[0]?.key;if(!key)return;draft.push({id:window.crypto?.randomUUID?.()||'rule-'+Date.now()+'-'+Math.random().toString(36).slice(2),color:ruleColors[draft.length%ruleColors.length][0],scope:'cell',field:key,op:ruleOperators(key)[0][0],value:''});paletteId=null;render();$('.popover-content',el).scrollTop=$('.popover-content',el).scrollHeight;};
 $('#rule-clear',el).onclick=()=>{draft=[];paletteId=null;render();};$('#rule-cancel',el).onclick=closePopup;
 $('#rule-smart',el).onclick=()=>{draft.forEach((rule,i)=>rule.color=ruleColors[i%ruleColors.length][0]);render();};
 $('#rule-save',el).onclick=()=>{validate();if(draft.some(rule=>ruleError(rule)))return;S.config.rules=normalizeRules(clone(draft));S.version++;closePopup();remember();renderRows(true);};
 el.addEventListener('click',e=>{const remove=e.target.closest('[data-rule-remove]'),color=e.target.closest('[data-rule-color]'),swatch=e.target.closest('[data-rule-swatch]');if(remove){draft=draft.filter(r=>r.id!==remove.dataset.ruleRemove);paletteId=null;render();}else if(color){paletteId=paletteId===color.dataset.ruleColor?null:color.dataset.ruleColor;render();}else if(swatch){const rule=draft.find(r=>r.id===paletteId);if(rule)rule.color=swatch.dataset.ruleSwatch;paletteId=null;render();}else if(paletteId&&!e.target.closest('#rule-palette')){paletteId=null;render();}});
 el.addEventListener('dragstart',e=>{const handle=e.target.closest('[data-rule-drag]');if(!handle){e.preventDefault();return;}dragId=handle.dataset.ruleDrag;paletteId=null;palette();e.dataTransfer.setData('text/plain',dragId);});el.addEventListener('dragover',e=>{if(dragId&&e.target.closest('.rule-row'))e.preventDefault();});el.addEventListener('drop',e=>{const row=e.target.closest('.rule-row');if(!row||!dragId)return;e.preventDefault();const from=draft.findIndex(r=>r.id===dragId),to=draft.findIndex(r=>r.id===row.dataset.ruleId);if(from>=0&&to>=0){const [rule]=draft.splice(from,1);draft.splice(to,0,rule);}dragId=null;render();});el.addEventListener('dragend',()=>dragId=null);
 $('.popover-content',el).addEventListener('scroll',()=>{paletteId=null;palette();},{passive:true});
 render();return el;
}
function rolePanel(anchor){popup('Vai trò · Mô phỏng frontend',`<p class="muted">Đây là mô phỏng local, không phải phân quyền backend. Table luôn chỉ xem ở mọi vai trò.</p><label class="field-label">Vai trò<select id="role-select" class="control"><option value="viewer">Viewer · Chỉ xem</option><option value="editor">Editor · Sửa tại Detail</option><option value="admin">Admin · Cấu hình và Detail</option></select></label><p class="muted">Mọi vai trò được lưu View cá nhân. Admin được thiết lập quy tắc tô màu. Editor/Admin được tạo Planned Order khi đủ điều kiện.</p>`,anchor,el=>{$('#role-select',el).value=S.role;$('#role-select',el).onchange=e=>setDemoRole(e.target.value);});}
function setDemoRole(role){if(!['viewer','editor','admin'].includes(role))return false;S.role=role;persist();renderToolbar();renderSelection();renderRows(true);return true;}

let refreshPromise=null,refreshStatus='idle',refreshError=null;
function refreshData(){if(refreshPromise)return refreshPromise;closePopup();const scroll=$('#table-scroll'),place=()=>({top:scroll.scrollTop,left:scroll.scrollLeft,page:S.page});refreshStatus='refreshing';refreshError=null;S.state=baseRows().length?'normal':'loading';compute();renderRows(true);renderCompactToolbar();
 refreshPromise=(async()=>{try{const loader=instanceOptions.reloadData||instanceOptions.dataSource;const records=loader?await loader({config:clone(S.config),page:S.page,pageSize:S.size,query:S.query,search:searchSnapshot()}):await Promise.resolve(initialData());if(destroyed)return false;if(!Array.isArray(records))throw Error('Data Source phải trả về danh sách bản ghi.');const ids=new Set();for(const record of records){if(record.id==null||ids.has(String(record.id)))throw Error('Bản ghi cần ID ổn định và duy nhất.');ids.add(String(record.id));}
  const next=clone(records);searchCache=null;S.records=next;if(custom)sourceRecords=clone(next);else if(!loader)S.receipts=initialReceipts();for(const id of S.selected)if(!ids.has(String(id)))S.selected.delete(id);if(S.anchorRow&&!ids.has(String(S.anchorRow)))S.anchorRow=null;if(S.focus&&!ids.has(String(S.focus.id))||S.range&&(!ids.has(String(S.range.start.id))||!ids.has(String(S.range.end.id)))){S.focus=null;S.range=null;S.copied=null;}
  const position=place();S.state='normal';refreshStatus='success';S.lastRefresh=new Date().toISOString();S.version++;refresh();scroll.scrollTop=position.page===S.page?position.top:0;scroll.scrollLeft=position.left;renderRows(true);toast('Đã cập nhật dữ liệu.','success');return true;
 }catch(error){if(destroyed)return false;const position=place();refreshStatus='error';refreshError=String(error.message||error);S.state=S.records.length?'normal':'error';S.version++;refresh();scroll.scrollTop=position.top;scroll.scrollLeft=position.left;toast('Không thể làm mới: '+refreshError+'. Dữ liệu trước được giữ nguyên.','error');return false;}finally{refreshPromise=null;if(!destroyed)renderCompactToolbar();}})();return refreshPromise;
}
/* ── Shared Table Export (Toolbar → Xuất dữ liệu) ────────────────────────────────
 * Page Configuration: export:false | true | {enabled,permission,formats,scopes,columns,defaults,
 * excludeColumns,allRows,filename,sheetName,note}. permission: allowed roles or ({role})=>boolean;
 * excludeColumns: keys or ({role})=>keys, never exported; allRows()=> every record the user may
 * export (default: the records loaded in this table). Not configured = the earlier More rule
 * (toolIds). Exports run in the browser over loaded records; there is no server export. */
const EXPORT_FORMATS={xlsx:'Excel (.xlsx)',csv:'CSV (.csv)'},EXPORT_SCOPES={filtered:'Dữ liệu đã lọc',selected:'Bản ghi đã chọn',all:'Toàn bộ dữ liệu được phép xuất'},EXPORT_COLUMNS={visible:'Các cột đang hiển thị',all:'Tất cả cột được phép xuất'};
let exportCfg=instanceOptions.export;
function exportConfig(){
 if(exportCfg===false||exportCfg===undefined&&instanceOptions.toolIds&&!instanceOptions.toolIds.includes('export'))return null;
 const c=typeof exportCfg==='object'&&exportCfg?exportCfg:{},read=rule=>typeof rule==='function'?rule({role:S.role}):rule;
 if(read(c.enabled)===false)return null;const allowed=Array.isArray(c.permission)?c.permission.includes(S.role):c.permission===undefined||read(c.permission);
 return allowed?{...c,excluded:new Set(read(c.excludeColumns)||[])}:null;
}
function exportAvailable(){return Boolean(exportCfg===undefined&&toolbarPresentation?.exportAction||exportConfig());}
// "Đã lọc" also follows an active search, as the page exports always did.
function exportRows(scope,cfg){
 if(scope==='all')return cfg.allRows?cfg.allRows():S.records;
 if(scope==='selected'){const inView=S.filtered.filter(r=>S.selected.has(r.id)),seen=new Set(inView.map(r=>r.id));return [...inView,...S.records.filter(r=>S.selected.has(r.id)&&!seen.has(r.id))];}
 return S.query?S.filtered.filter(r=>S.searchMatches.has(r.id)):S.filtered;
}
function exportColumns(kind,cfg){return (kind==='all'?S.config.columns.map(c=>field(c.key)).filter(Boolean):dataColumns()).filter(c=>!cfg.excluded.has(c.key));}
function downloadCSV(name,rows,cols){const quote=s=>'"'+String(s).replace(/"/g,'""')+'"';download(name,'﻿'+[cols.map(c=>quote(c.label)).join(','),...rows.map(r=>cols.map(c=>{let s=raw(r,c.key);if(/^[=+\-@]/.test(s))s="'"+s;return quote(s);}).join(','))].join('\r\n'),'text/csv;charset=utf-8');}
function downloadXLSX(name,rows,cols,sheetName){
 if(rows.length>=1048576)throw Error('Excel chỉ chứa tối đa 1.048.575 bản ghi. Hãy chọn CSV.');
 const clean=s=>s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g,'');
 const values=rows.map(r=>Object.fromEntries(cols.map(c=>{const s=clean(raw(r,c.key));if(s.length>32767)throw Error('Cột "'+c.label+'" có nội dung vượt 32.767 ký tự của Excel. Hãy chọn CSV.');return [c.key,numericTypes.has(c.type)?value(r,c.key):s];})));
 globalThis.SEVAGO_BAG_EXPORT.download(values,cols.map(c=>numberColumn(c)),{numericCells:true,filename:name,sheetName:clean(sheetName).replace(/[\\/?*[\]:]/g,' ').slice(0,31)});
}
function exportPanel(anchor){
 if(exportCfg===undefined&&toolbarPresentation?.exportAction)return toolbarPresentation.exportAction(api);
 const cfg=exportConfig();if(!cfg)return;
 const hasExcel=Boolean(globalThis.SEVAGO_BAG_EXPORT),partial=instanceOptions.search?.sourceComplete===false&&!cfg.allRows,counts={};
 for(const scope of Object.keys(EXPORT_SCOPES)){try{counts[scope]=exportRows(scope,cfg).length;}catch(error){console.error('Export scope '+scope,error);counts[scope]=0;}}
 const columnCounts={visible:exportColumns('visible',cfg).length,all:exportColumns('all',cfg).length};
 const groups=[['format','Định dạng',EXPORT_FORMATS,cfg.formats,id=>id==='xlsx'&&!hasExcel?'Chưa hỗ trợ':''],['scope','Phạm vi dữ liệu',EXPORT_SCOPES,cfg.scopes,id=>id==='all'&&partial?'Nguồn chưa tải đủ':counts[id]?'':'0 bản ghi',id=>counts[id].toLocaleString('vi-VN')+' bản ghi'],['columns','Cột dữ liệu',EXPORT_COLUMNS,cfg.columns,id=>columnCounts[id]?'':'0 cột',id=>columnCounts[id]+' cột']];
 const html=groups.map(([name,label,options,allowed,blocked,note])=>{const ids=Object.keys(options).filter(id=>!allowed||allowed.includes(id)),open=ids.filter(id=>!blocked(id)),preferred=cfg.defaults?.[name],checked=open.includes(preferred)?preferred:name==='scope'&&ids.includes('filtered')&&blocked('filtered')?null:open[0];
  return `<fieldset class="export-group"><legend>${label}</legend>${ids.map(id=>{const reason=blocked(id);return `<label class="export-option${reason?' disabled':''}"><input type="radio" name="export-${name}" value="${id}"${id===checked?' checked':''}${reason?' disabled':''}><span>${name==='scope'&&id==='filtered'&&S.query?'Dữ liệu đã lọc và tìm kiếm':options[id]}</span><small>${reason||(note?note(id):'')}</small></label>`;}).join('')}</fieldset>`;}).join('');
 popup('Xuất dữ liệu',`${html}${cfg.note?`<p class="muted">${esc(cfg.note)}</p>`:''}<p class="export-error" role="alert" hidden></p><div class="panel-actions"><button type="button" class="primary" id="run-export"></button></div>`,anchor,el=>{
  const run=$('#run-export',el),pick=name=>$(`[name=export-${name}]:checked`,el)?.value,fail=$('.export-error',el);
  const sync=()=>{run.disabled=!pick('format')||!pick('scope')||!pick('columns');run.textContent=pick('format')==='csv'?'Xuất CSV':'Xuất Excel';};
  el.addEventListener('change',()=>{fail.hidden=true;sync();});sync();
  run.onclick=async()=>{const format=pick('format'),scope=pick('scope'),columns=pick('columns');run.disabled=true;run.textContent='Đang xuất…';await new Promise(resolve=>setTimeout(resolve,30));
   // Permission is read again: the role may have changed while the popover was open.
   const current=exportConfig();if(!current||S.menu!==el){if(S.menu===el)closePopup();return;}
   try{const rows=exportRows(scope,current),cols=exportColumns(columns,current),name=(current.filename||'sevago-'+(instanceOptions.id||S.mode))+'.'+format;if(format==='xlsx')downloadXLSX(name,rows,cols,current.sheetName||'Dữ liệu');else downloadCSV(name,rows,cols);closePopup();anchor.focus();toast(`Đã xuất ${rows.length.toLocaleString('vi-VN')} bản ghi · ${cols.length} cột.`,'success');}
   catch(error){fail.textContent=String(error.message||error);fail.hidden=false;sync();}};
 },360);
}
function moreTools(anchor){const items=[
 {id:'views',label:'Chế độ xem: '+currentViewName(),icon:'grid',run:()=>viewPanel(anchor)},
 {id:'reset-layout',label:'Khôi phục cấu hình bảng',icon:'columns',run:()=>resetTableLayout()},
 {id:'new-order',label:'Tạo Order tại Detail',icon:'plus',disabled:S.role==='viewer',run:()=>openDetail(null,true,'order')},
 {id:'refresh',label:refreshStatus==='refreshing'?'Đang làm mới…':'Làm mới dữ liệu',title:'Cập nhật lần cuối: '+new Date(S.lastRefresh).toLocaleString('vi-VN'),disabled:refreshStatus==='refreshing',icon:'refresh',run:refreshData},
 {id:'status',label:'Lọc trạng thái / ngày tạo',icon:'filter',run:()=>popup('Trạng thái / Ngày tạo',`<label class="field-label">Trạng thái<select id="more-status" class="control"><option value="">Tất cả trạng thái</option>${[...new Set(baseRows().map(r=>r.ttOrder))].map(v=>`<option ${S.config.status===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="field-label">Ngày tạo${dateBox(`id="more-date" value="${esc(S.config.date)}"`,'Ngày tạo')}</label><div class="panel-actions"><button class="btn" id="more-clear">Xóa</button><button class="primary" id="more-apply">Áp dụng</button></div>`,anchor,el=>{el.dateControls=DATE.bind({element:el});$('#more-apply',el).onclick=()=>{S.config.status=$('#more-status',el).value;S.config.statusChip='';S.config.date=$('#more-date',el).value;configChanged();};$('#more-clear',el).onclick=()=>{S.config.status='';S.config.statusChip='';S.config.date='';configChanged();};})},
 {id:'export',label:'Xuất CSV · Dữ liệu đã lọc',icon:'download',run:()=>downloadCSV('sevago-'+S.mode+'.csv',S.filtered,dataColumns())},
 {id:'rules',label:'Tô màu theo điều kiện',icon:'tag',title:S.role!=='admin'?'Chỉ Admin được cấu hình quy tắc trong mô phỏng frontend.':'',disabled:S.role!=='admin',run:()=>rulesPanel(anchor)},
 {id:'permissions',label:'Vai trò và quyền demo',icon:'lock',run:()=>rolePanel(anchor)},
 {id:'states',label:'Trạng thái hiển thị',icon:'eye',run:()=>popup('Trạng thái bảng',`<label class="field-label">Trạng thái<select id="table-state" class="control"><option value="normal">Bình thường</option><option value="empty">Empty · Không dữ liệu</option><option value="loading">Loading · Đang tải</option><option value="error">Error · Lỗi kết nối</option></select></label><p class="muted">Mô phỏng hiển thị, không xóa dữ liệu. Dùng Refresh để trở lại bình thường.</p>`,anchor,el=>{$('#table-state',el).value=S.state;$('#table-state',el).onchange=e=>{S.state=e.target.value;S.version++;compute();renderRows(true);renderFooter();};})},
 {id:'help',label:'Phím tắt và thông tin',icon:'info',run:()=>showDialog('Tương tác Data Grid',`<dl class="help"><dt>Click / Kéo</dt><dd>Focus / chọn vùng cell</dd><dt>Phím mũi tên</dt><dd>Di chuyển giữa các cell; Shift mở rộng vùng</dd><dt>Tab / Shift+Tab</dt><dd>Rời bảng tới thành phần kế tiếp / trước của trang</dd><dt>F2 / Delete</dt><dd>Bảng chỉ xem: không sửa cell. Phím tắt của trang (F2 Thêm mới, F4 Chỉnh sửa) không chạy khi focus trong bảng</dd><dt>Ctrl/Cmd+C</dt><dd>Sao chép cell / vùng; dữ liệu dạng TSV</dd><dt>Enter / Double-click</dt><dd>Mở Record Detail</dd><dt>Ctrl/Cmd+F</dt><dd>Tìm trong toàn bộ dữ liệu đã lọc, trên mọi trang</dd><dt>Dán nhiều mã vào Search</dt><dd>Lọc theo danh sách; dán tiếp để thêm</dd><dt>Enter / Shift+Enter trong Search</dt><dd>Kết quả tiếp / trước, tự chuyển trang</dd><dt>Esc</dt><dd>Đóng lớp nổi / tìm kiếm / bỏ focus cell</dd></dl><p class="muted">${S.records.length} Order mẫu. Không cập nhật realtime. Lần làm mới: ${esc(new Date(S.lastRefresh).toLocaleString('vi-VN'))}. Phân quyền và nghiệp vụ chỉ mô phỏng trong trình duyệt. Cột ghim vượt bề rộng khả dụng tạm cuộn cùng bảng; cấu hình ghim được giữ khi mở rộng màn hình.</p>`)},
 {id:'reset',label:'Khôi phục chế độ xem mặc định',icon:'refresh',run:resetDefaultView}
 ];const available=items.filter(item=>item.id!=='rules'||instanceOptions.conditionalFormatting?.enabled!==false);
 if(toolbarPresentation){const rules=available.find(i=>i.id==='rules'),reset=available.find(i=>i.id==='reset-layout'),compact=[];if(rules)compact.push(rules);if(compact.length)compact.push({line:true});compact.push(reset);menu('Công cụ khác',compact,anchor,{compact:true});return;}
 menu('Công cụ',instanceOptions.toolIds?available.filter(item=>['views','reset-layout','rules'].includes(item.id)||instanceOptions.toolIds.includes(item.id)):available,anchor);}
function savedViewsMenu(anchor){menu('Chế độ xem',[
 {id:'view-default',label:'Mặc định',icon:'grid',checked:activeViewId==='default',run:()=>applySavedView('default')},
 ...viewState.views.map(v=>({id:v.id,label:v.name,icon:'grid',checked:v.id===activeViewId,run:()=>applySavedView(v.id)})),
 {line:true},{id:'view-new',label:'Tạo chế độ xem',icon:'plus',run:()=>nameView('new')},
 {id:'view-manage',label:'Quản lý chế độ xem',icon:'settings',run:()=>viewPanel(anchor)},
 {id:'reset',label:'Khôi phục chế độ xem mặc định',icon:'refresh',run:resetDefaultView}
 ],anchor,{compact:true});}
function renderCompactToolbar(){if(!toolbarPresentation)return;for(const [id,count]of [['filter',filterLeaves().length+Number(Boolean(S.config.status))+Number(Boolean(S.config.date))],['sort',S.config.sorts.length],['group',S.config.groups.length]]){const button=$('#'+id);button.classList.toggle('active',count>0);button.setAttribute('aria-pressed',String(count>0));button.title=({filter:'Bộ lọc',sort:'Sắp xếp',group:'Nhóm dữ liệu'})[id]+(count?' · '+count:'');}
 const searchOptions=S.searchField!=='all'||S.searchMode==='exact',searching=Boolean(S.query)||searchOptions;$('.search').classList.toggle('active',searching);$('#search-settings').classList.toggle('active',searchOptions);$('#more-tools').classList.toggle('active',S.config.rules.length>0);
 const defaults=reconcileConfig(defaultTableConfig()),changed=JSON.stringify(S.config.columns)!==JSON.stringify(defaults.columns)||JSON.stringify(S.config.columnStructure)!==JSON.stringify(defaults.columnStructure);$('#columns').classList.toggle('active',changed);$('#columns').setAttribute('aria-pressed',String(changed));const views=$('#views');if(views){views.title='Chế độ xem: '+currentViewName();views.setAttribute('aria-label',views.title);views.classList.toggle('active',activeViewId!=='default');}
 const exportButton=$('#export-data');if(exportButton)exportButton.hidden=!exportAvailable();
 const button=$('#refresh-data');if(button){const busy=refreshStatus==='refreshing';button.disabled=busy;button.setAttribute('aria-busy',String(busy));button.title=(busy?'Đang làm mới dữ liệu':'Làm mới dữ liệu')+' · Cập nhật lần cuối: '+new Date(S.lastRefresh).toLocaleString('vi-VN')+(refreshError?' · '+refreshError:'');button.dataset.lastUpdated=S.lastRefresh;button.dataset.refreshState=refreshStatus;}}

// Event delegation: headers, grid and overlays never install per-cell handlers.
let resize=null,dragKey=null,lastPointer=null,autoScrollRaf=0,suppressClick=false;
let headerGesture=null,headerControlGesture=false;const HEADER_DRAG_THRESHOLD=5;
headerRoot.addEventListener('pointerdown',e=>{
 headerGesture=null;headerControlGesture=Boolean(e.target.closest('[data-column-menu],[data-resize],input'));
 if(e.button!==0||headerControlGesture)return;const header=e.target.closest('th[data-key]');if(!header)return;
 // Focus the isolated document before latching the gesture: the host's blur bridge
 // may dispatch a synthetic release while focus first enters this iframe.
 $('#table-scroll').focus({preventScroll:true});
 headerGesture={key:header.dataset.key,x:e.clientX,y:e.clientY,pointerId:e.pointerId,moved:false};
});
headerRoot.addEventListener('keydown',e=>{const content=e.target.closest('[data-drag-column]');if(e.target!==content||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();selectColumn(content.dataset.dragColumn,e.shiftKey);});
headerRoot.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-resize]');if(!h)return;e.preventDefault();e.stopPropagation();if(!isExpandedPreview())closePopup();const key=h.dataset.resize;resize={key,x:e.clientX,width:allColumns().find(c=>c.key===key).width};h.setPointerCapture(e.pointerId);document.body.classList.add('resizing');});
headerRoot.addEventListener('dblclick',e=>{const h=e.target.closest('[data-resize]');if(h){e.preventDefault();autoFit(h.dataset.resize);}});
headerRoot.addEventListener('click',e=>{const b=e.target.closest('[data-column-menu]');if(b){columnMenu(b.dataset.columnMenu,b.closest('th'),{keyboard:e.detail===0});}});
headerRoot.addEventListener('contextmenu',e=>{const h=e.target.closest('th[data-key]');if(h){e.preventDefault();columnMenu(h.dataset.key,h);}});
let columnDropIndicator=null,columnDragPreview=null,columnDragStyle=null,columnDragPointer=null;
function clearColumnDropIndicator(){columnDropIndicator?.remove();columnDropIndicator=null;}
function finishColumnDrag(){headerGesture=null;headerControlGesture=false;clearColumnDropIndicator();columnDragPreview?.remove();columnDragStyle?.remove();columnDragPreview=null;columnDragStyle=null;columnDragPointer=null;dragKey=null;}
function columnDropTarget(e){const header=e.target.closest?.('th[data-key]');if(!header||!dragKey||header.dataset.key===dragKey)return null;const rect=header.getBoundingClientRect(),after=e.clientX>=rect.left+rect.width/2;if(!moveColumnItems([dragKey],[header.dataset.key],after,false,{allowNoop:true}))return null;return {header,rect,after};}
function showColumnDropIndicator(target){
 if(!target){clearColumnDropIndicator();return;}
 const {rect,after,header}=target,scroll=$('#table-scroll'),grid=scroll.getBoundingClientRect(),cols=allColumns(),pinned=header.classList.contains('pinned');
 const left=grid.left+scroll.clientLeft+(pinned?0:cols.filter(c=>c.pinned).reduce((n,c)=>n+c.width,0));
 const right=grid.left+scroll.clientLeft+scroll.clientWidth-cols.filter(c=>c.right).reduce((n,c)=>n+c.width,0),x=after?rect.right:rect.left;
 const top=Math.max(rect.top,grid.top+scroll.clientTop,0),bottom=Math.min(grid.top+scroll.clientTop+scroll.clientHeight,window.innerHeight);
 if(x<left||x>right||bottom<=top){clearColumnDropIndicator();return;}
 if(!columnDropIndicator){columnDropIndicator=document.createElement('div');columnDropIndicator.className='column-drop-indicator';columnDropIndicator.setAttribute('aria-hidden','true');document.body.append(columnDropIndicator);}
 Object.assign(columnDropIndicator.style,{left:(x-1)+'px',top:top+'px',height:(bottom-top)+'px'});
}
function updateColumnDrag(){if(!dragKey||!columnDragPointer)return;const {x,y}=columnDragPointer;showColumnDropIndicator(columnDropTarget({target:document.elementFromPoint(x,y)||document.body,clientX:x}));}
headerRoot.addEventListener('dragstart',e=>{
 const h=e.target.closest('[data-drag-column]');if(!h||!movableColumn(h.dataset.dragColumn)||resize||headerControlGesture||e.target.closest('[data-column-menu], [data-resize]')){e.preventDefault();return;}
 closePopup();finishColumnDrag();dragKey=h.dataset.dragColumn;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragKey);
 columnDragPreview=document.createElement('div');columnDragPreview.className='column-drag-preview';columnDragPreview.textContent=field(dragKey).label;document.body.append(columnDragPreview);e.dataTransfer.setDragImage(columnDragPreview,16,18);
 columnDragStyle=document.createElement('style');columnDragStyle.textContent=`#data-table thead th[data-key="${dragKey}"],#data-table #body-rows tr.record-row td.data-cell[data-key="${dragKey}"]{background:var(--cell-selection-bg,#EBF1FF)!important}`;document.head.append(columnDragStyle);
});
headerRoot.addEventListener('dragover',e=>{if(dragKey){e.preventDefault();e.dataTransfer.dropEffect='move';columnDragPointer={x:e.clientX,y:e.clientY};showColumnDropIndicator(columnDropTarget(e));}});
headerRoot.addEventListener('drop',e=>{
 const target=columnDropTarget(e);e.preventDefault();
 if(target)moveConfiguredColumn(dragKey,target.header.dataset.key,target.after);
 finishColumnDrag();
});
listen(document,'dragover',e=>{if(dragKey){columnDragPointer={x:e.clientX,y:e.clientY};if(!e.target.closest?.('#data-table thead'))clearColumnDropIndicator();}});
listen(document,'drop',finishColumnDrag);
listen(document,'dragend',finishColumnDrag);
listen(document,'keydown',e=>{if(e.key==='Escape')finishColumnDrag();});
headerRoot.addEventListener('dragleave',e=>{if(!e.relatedTarget||!headerRoot.contains(e.relatedTarget))clearColumnDropIndicator();});
function edgeScroll(){if(!S.dragging||!lastPointer)return;const el=$('#table-scroll'),b=el.getBoundingClientRect(),p=lastPointer;let dx=0,dy=0;if(p.x>b.right-rowActionsWidth()+10)dx=18;if(p.x<b.left+50)dx=-18;if(p.y>b.bottom-28)dy=18;if(p.y<b.top+H.head+22)dy=-18;if(dx||dy){el.scrollBy(dx,dy);renderRows();const hit=document.elementFromPoint(Math.max(b.left+48,Math.min(p.x,b.right-rowActionsWidth()-4)),Math.max(b.top+H.head+2,Math.min(p.y,b.bottom-2)))?.closest('td.data-cell');if(hit)focusCell(hit.dataset.row,hit.dataset.key,true);}autoScrollRaf=requestAnimationFrame(edgeScroll);}
$('#body-rows').addEventListener('pointerdown',e=>{const td=e.target.closest('td.data-cell');if(!td||e.button!==0||e.target.closest('input'))return;e.preventDefault();if(!(S.menu?.dataset.attachmentList&&S.menu.popupAnchor===td))closePopup();window.getSelection()?.removeAllRanges();$('#table-scroll').focus({preventScroll:true});S.dragging=true;lastPointer={x:e.clientX,y:e.clientY};S.pointerStart={x:e.clientX,y:e.clientY};focusCell(td.dataset.row,td.dataset.key,e.shiftKey);autoScrollRaf=requestAnimationFrame(edgeScroll);});
$('#body-rows').addEventListener('pointerover',e=>{const td=e.target.closest('td.data-cell');if(!td)return;if(S.dragging){focusCell(td.dataset.row,td.dataset.key,true);return;}if(field(td.dataset.key)?.type==='multiselect')tagTooltip(td);else hideTooltip();});
$('#body-rows').addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('td.data-cell'))hideTooltip();});
let shiftRow=false;
$('#body-rows').addEventListener('click',e=>{
 if(e.target.closest('.sevago-detail-row'))return;
 const cb=e.target.closest('[data-select-row]');if(cb){selectRow(cb.dataset.selectRow,cb.checked,e.shiftKey||shiftRow);return;}
 if(suppressClick){suppressClick=false;return;}
 const hier=e.target.closest('[data-toggle-tree],[data-toggle-detail],[data-tree-overflow]');if(hier){if(hier.dataset.treeOverflow!=null){const r=recordById(hier.dataset.treeOverflow);if(r)TREE.onOverflow(clone(r),api);}else setRowExpanded(hier.dataset.toggleTree??hier.dataset.toggleDetail,null);return;}
 const group=e.target.closest('[data-toggle-group]');if(group){const key=group.dataset.toggleGroup;S.collapsed.has(key)?S.collapsed.delete(key):S.collapsed.add(key);compute();renderRows(true);syncCheckAll();return;}
 const action=e.target.closest('[data-row-action],[data-row-more]');if(action){if(action.dataset.rowAction)runRowAction(action.dataset.actionRow,action.dataset.rowAction);else rowActionsMenu(action);return;}
 const td=e.target.closest('td.data-cell'),open=e.target.closest('[data-open-record]');
 if(!td){if(open)openDetail(open.dataset.openRecord);return;}
 focusCell(td.dataset.row,td.dataset.key,e.shiftKey);
 // Native double-click keeps its Record Detail action; dragging and Shift selection never expand.
 if(e.detail>1||e.shiftKey)return;
 if(['barcode','qrcode'].includes(field(td.dataset.key)?.type)){if(e.target.closest('[data-preview=barcode]'))previewCell(td,'barcode');return;}
 if(field(td.dataset.key)?.type==='attachment'){previewCell(td,'file');return;}
 if(['image','images'].includes(field(td.dataset.key)?.type)){previewCell(td,field(td.dataset.key).type);return;}
 if(isCellTruncated(td)){scheduleExpandedCell(td);return;}
 if(open){openDetail(open.dataset.openRecord);return;}
 const preview=e.target.closest('[data-preview]');if(preview)previewCell(td,preview.dataset.preview);else if(field(td.dataset.key)?.type==='multiselect')previewCell(td,'tags');
});
$('#body-rows').addEventListener('dblclick',e=>{const td=e.target.closest('td.data-cell');if(td&&!e.target.closest('[data-preview]')){e.preventDefault();cancelExpandedPreview();openDetail(td.dataset.row);}});
$('#body-rows').addEventListener('contextmenu',e=>{const td=e.target.closest('td.data-cell');if(!td)return;e.preventDefault();const bounds=rangeBounds();if(!bounds||!bounds.rows.slice(bounds.r1,bounds.r2+1).includes(td.dataset.row)||!bounds.cols.slice(bounds.c1,bounds.c2+1).includes(td.dataset.key))focusCell(td.dataset.row,td.dataset.key);menu(field(td.dataset.key).label,[{id:'copy',label:'Sao chép cell / vùng',icon:'copy',run:()=>copySelectedRange()},{id:'preview',label:'Xem nội dung đầy đủ',icon:'eye',run:()=>previewCell(td,({multiselect:'tags',attachment:'file',image:'image',images:'images',relation:'relation',oneway:'relation',twoway:'relation'})[field(td.dataset.key).type]||'text')},{id:'detail',label:'Mở Record Detail',icon:'external',run:()=>openDetail(td.dataset.row)}],{x:e.clientX,y:e.clientY});});
headerRoot.addEventListener('change',e=>{if(e.target.id!=='select-all')return;visibleRecordIds().forEach(id=>e.target.checked?S.selected.add(id):S.selected.delete(id));renderRows(true);renderSelection();renderFooter();});
$('#body-rows').addEventListener('keydown',e=>{if(e.target.matches('[data-select-row]'))shiftRow=e.shiftKey;});
$('#body-rows').addEventListener('pointerdown',e=>{if(e.target.closest('.row-select-control'))shiftRow=e.shiftKey;});
listen(window,'pointermove',e=>{if(headerGesture&&Math.hypot(e.clientX-headerGesture.x,e.clientY-headerGesture.y)>=HEADER_DRAG_THRESHOLD)headerGesture.moved=true;if(resize){e.preventDefault();resizeColumn(resize.key,resize.width+e.clientX-resize.x);}if(S.dragging){lastPointer={x:e.clientX,y:e.clientY};if(Math.abs(e.clientX-S.pointerStart.x)>4||Math.abs(e.clientY-S.pointerStart.y)>4)suppressClick=true;}});
listen(window,'pointerup',e=>{
 const gesture=headerGesture;headerGesture=null;const header=e.target.closest?.('th[data-key]');
 if(gesture&&!gesture.moved&&!dragKey&&!resize&&!headerControlGesture&&e.button===0&&header?.dataset.key===gesture.key&&!e.target.closest('[data-column-menu],[data-resize],input'))selectColumn(gesture.key,e.shiftKey);
 headerControlGesture=false;const resized=Boolean(resize);resize=null;if(resized&&virtualColumnMode){renderHeader();renderRows(true);}document.body.classList.remove('resizing');S.dragging=false;cancelAnimationFrame(autoScrollRaf);setTimeout(()=>suppressClick=false,0);});
listen(window,'pointercancel',()=>{headerGesture=null;headerControlGesture=false;resize=null;document.body.classList.remove('resizing');S.dragging=false;cancelAnimationFrame(autoScrollRaf);});
listen(window,'blur',()=>{headerGesture=null;headerControlGesture=false;finishColumnDrag();});
$('#table-scroll').addEventListener('scroll',()=>{if(S.menu?.dataset.rowActions||S.menu?.dataset.attachmentList)closePopup();cancelExpandedPreview();hideTooltip();positionColumnMenu();updateColumnDrag();if(!raf)raf=requestAnimationFrame(()=>{renderRows();positionExpandedCell();raf=0;});},{passive:true});
$('#table-scroll').addEventListener('copy',e=>{if(e.target?.closest?.('.sevago-detail-row'))return;const t=selectedText();if(!t&&!(S.selectedColumns.size&&S.pageRows.length&&selectedColumnKeys().length))return;e.preventDefault();e.clipboardData.setData('text/plain',t);S.copied=S.selectedColumns.size?null:rangeSnapshot();paintSelection();});
$('#table-scroll').addEventListener('paste',e=>{if(e.target?.closest?.('.sevago-detail-row'))return;e.preventDefault();toast('Table chỉ xem. Mở Record Detail để chỉnh sửa.');});
$('#table-scroll').addEventListener('keydown',e=>{
 if(moduleSuspended||e.target.closest('input,textarea,select,button,[contenteditable="true"],dialog,[role="dialog"],.sevago-detail-row'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'){e.preventDefault();copySelectedRange();return;}
 if(['Delete','Backspace','F2'].includes(e.key)){e.preventDefault();toast('Table chỉ xem. Không sửa hoặc xóa giá trị cell.');return;}
 if(e.key==='Enter'&&S.focus){e.preventDefault();openDetail(S.focus.id);return;}
 // Tab follows the document's native focus order, including leaving the grid.
 // Hierarchy (treegrid convention): ArrowRight opens / ArrowLeft closes the focused row in the lead column.
 if((TREE||EXPAND)&&S.focus&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&['ArrowRight','ArrowLeft'].includes(e.key)&&S.focus.key===leadColumnKey()){const x=S.flat.find(f=>f.kind==='record'&&f.r.id===S.focus.id),can=x&&(x.branch||x.detail),open=x&&(x.open||x.detailOpen);if(can&&(e.key==='ArrowRight')!==open){e.preventDefault();setRowExpanded(x.r.id,e.key==='ArrowRight');return;}}
 if(e.key==='Tab')return;
 const ids=visibleRecordIds(),keys=dataColumns().map(c=>c.key);if(!ids.length||!keys.length)return;
 let r=S.focus?ids.indexOf(S.focus.id):0,c=S.focus?keys.indexOf(S.focus.key):0;if(r<0)r=0;if(c<0)c=0;
 const pageStep=Math.max(1,Math.floor(($('#table-scroll').clientHeight-H.head)/H.row)-1),command=e.ctrlKey||e.metaKey;
 if(e.key==='ArrowDown')r++;else if(e.key==='ArrowUp')r--;else if(e.key==='ArrowRight')c++;else if(e.key==='ArrowLeft')c--;
 else if(e.key==='Home'){c=0;if(command)r=0;}else if(e.key==='End'){c=keys.length-1;if(command)r=ids.length-1;}
 else if(e.key==='PageUp')r-=pageStep;else if(e.key==='PageDown')r+=pageStep;else return;
 e.preventDefault();r=Math.max(0,Math.min(ids.length-1,r));c=Math.max(0,Math.min(keys.length-1,c));focusCell(ids[r],keys[c],e.shiftKey);ensureVisible(ids[r],keys[c]);
});
listen(document,'keydown',e=>{if(moduleSuspended)return;if(e.key==='Escape'){cancelExpandedPreview();if(S.selectedColumns.size){clearColumnSelection();paintSelection();}if(S.menu){closePopup();return;}if($('#main-dialog').open)return;if($('#record-detail-page')&&!$('#record-detail-page').hidden){hideRecordPage();return;}if(S.query){clearSearch();return;}S.range=null;S.focus=null;S.copied=null;paintSelection();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&!$('#main-dialog').open&&!$('main').classList.contains('detail-open')){e.preventDefault();$('#search').focus();$('#search').select();}});
listen(document,'pointerdown',e=>{cancelExpandedPreview();if(S.menu?.dataset.attachmentList&&S.menu.popupAnchor?.contains(e.target))return;if(S.menu&&!S.menu.contains(e.target)&&!S.menu.columnManager?.owns(e.target)&&!e.target.closest('[data-popup-trigger]')&&!(isExpandedPreview()&&e.target.closest('[data-resize]')))closePopup();},true);
listen(window,'focus',()=>{if(!moduleSuspended&&relativeDateFilterStamp()!==S.dateFilterStamp)refresh();});
listen(window,'resize',()=>{if(moduleSuspended)return;if(!isExpandedPreview()&&!S.menu?.dataset.ruleManager&&!S.menu?.dataset.filterPanel&&!S.menu?.dataset.columnManager&&!S.menu?.floatingPopover&&!S.menu?.dataset.filterFirst)closePopup();renderHeader();renderRows(true);if(S.menu?.dataset.filterFirst)positionColumnMenu();positionExpandedCell();positionRuleManager();positionFilterPanel();});
const searchTrigger=open=>e=>{e.preventDefault();if(e.currentTarget.getAttribute('aria-expanded')==='true')closePopup();else open(e.currentTarget);};$('#search-values-chip').onclick=searchTrigger(multiSearchPanel);
// Pasting always adds: to the list, or to a single value that was itself pasted. Editing typed text stays native.
let pastedSearch='';
$('.search').addEventListener('paste',e=>{const source=e.clipboardData?.getData('text/plain');if(source==null)return;const values=parseSearchClipboard(source),input=$('#search'),whole=input.selectionEnd-input.selectionStart>=input.value.length,previous=!whole&&pastedSearch&&input.value===pastedSearch?[pastedSearch]:[];
 if(!values.length)return;if(S.searchValues.length||values.length>1||previous.length){e.preventDefault();addSearchValues([...previous,...values]);pastedSearch='';if(S.menu?.classList.contains('search-values-popover'))multiSearchPanel();}
 else if(whole){e.preventDefault();input.value=pastedSearch=values[0];setSearchText(values[0]);}});
$('#search').addEventListener('input',e=>{if(!S.searchValues.length)setSearchText(e.target.value);});
$('#search').addEventListener('keydown',e=>{const input=e.currentTarget,multi=S.searchValues.length>0,draft=multi&&input.value.trim();if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(draft)addSearchValues(parseSearchClipboard(draft));else goSearch(e.shiftKey?-1:1);}if(e.key==='Backspace'&&multi&&!input.value){e.preventDefault();multiSearchPanel();}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(S.menu)closePopup();else if(draft)input.value='';else clearSearch();}});
$('#search-close').onclick=clearSearch;$('#search-settings').onclick=searchTrigger(searchPanel);
$('#filter').onclick=e=>filterPanel(e.currentTarget);$('#sort').onclick=e=>sortPanel(e.currentTarget);$('#group').onclick=e=>groupPanel(e.currentTarget);$('#columns').onclick=e=>customize(e.currentTarget);$('#more-tools').onclick=e=>moreTools(e.currentTarget);
$('#pages').onclick=e=>{const b=e.target.closest('[data-page]');if(b&&!b.disabled){S.page=+b.dataset.page;S.range=null;S.focus=null;$('#table-scroll').scrollTop=0;compute();renderRows(true);renderFooter();syncCheckAll();}};
if(instanceOptions.pageSizes){const select=$('#page-size');select.replaceChildren(...PAGE_SIZES.map(v=>{const o=document.createElement('option');o.value=String(v);o.textContent=v==='all'?'Show All':v+' / trang';return o;}));select.value=String(S.size);}
$('#page-size').onchange=e=>{S.size=e.target.value==='all'?'all':+e.target.value;S.page=1;S.range=null;S.focus=null;$('#table-scroll').scrollTop=0;compute();renderRows(true);renderFooter();};

$('#copy-codes').onclick=()=>copyText([...S.selected].map(id=>recordById(id)?.[instanceOptions.primaryKey||'maOrder']).filter(Boolean).join('\n'));$('#clear-selection').onclick=clearSelection;$('#planned-order').onclick=plannedOrder;
primaryActionElement.onclick=()=>{if(instanceOptions.actions?.primary)return instanceOptions.actions.primary(api);if(S.role!=='viewer')openDetail(null,true,'receipt');};$('#quick-create').onclick=primaryActionElement.onclick;
$('#grid-state').onclick=e=>{if(e.target.closest('[data-clear-search]')){clearSearch();return;}if(e.target.closest('[data-recover-state]')){if(refreshStatus==='error'){refreshData();return;}S.state='normal';S.config.filters=[];S.config.status='';S.config.statusChip='';S.config.date='';configChanged();}};
$('#status').onchange=e=>{S.config.status=e.target.value;S.config.statusChip='';configChanged();};$('#date').onchange=e=>{S.config.date=e.target.value;configChanged();};
$$('.status').forEach(b=>b.onclick=()=>{S.config.status=S.mode==='receipts'?(b.dataset.status==='Tất cả'?'':b.dataset.status):b.dataset.value||'';S.config.statusChip=b.dataset.status;configChanged();});
$$('.tab').forEach((b,i)=>b.onclick=()=>{S.config.tab=i;configChanged();});
$('#apps').onclick=()=>$('.workspace').classList.toggle('collapsed');$('#collapse').onclick=$('#apps').onclick;
$('#user').onclick=e=>rolePanel(e.currentTarget);
$('#notifications').onclick=e=>popup('Thông báo',`<div class="notification-item"><strong>Data Grid sẵn sàng</strong><p>${S.records.length} Order mẫu đã được tải. Chỉ cập nhật dữ liệu khi nhấn Refresh.</p></div><button class="btn" id="mark-read">Đánh dấu đã đọc</button>`,e.currentTarget,el=>$('#mark-read',el).onclick=()=>{$('.notification>span').hidden=true;closePopup();});
$$('[data-nav]').forEach(b=>b.onclick=()=>{const name=b.dataset.nav;$$('[data-nav]').forEach(x=>x.classList.toggle('selected',x===b));if(name==='Cấu hình'){rolePanel(b);return;}if(name==='Báo cáo'){showDialog('Báo cáo dữ liệu local',`<p>Order: <b>${S.records.length}</b></p><p>Tổng số lượng: <b>${fmt(S.records.reduce((a,r)=>a+Number(r.tongSL||0),0))}</b></p><p>Đã có kế hoạch: <b>${S.records.filter(r=>r.ttKeHoach==='Đã lập KH').length}</b></p><p>Phiếu nhập: <b>${S.receipts.length}</b></p>`);return;}if(name==='Nhập kho')switchMode('receipts');else if(name==='Đề xuất'){switchMode('erp');S.config.filters=[{field:'ttKeHoach',op:'eq',value:'Chưa lập KH'}];configChanged();}else switchMode('erp');});
// Lifecycle adapter: shell never reads or shares the module's business state.
window.SEVAGO_MODULE=Object.freeze({
 dismissTransient(){closePopup();finishColumnDrag();},
 suspend(){globalThis.SEVAGO_IMAGE_PREVIEW?.closeForDocument(document);globalThis.SEVAGO_BARCODE_PREVIEW?.closeForDocument(document);moduleSuspended=true;attachmentView.suspend();closePopup();finishColumnDrag();cancelExpandedPreview();hideTooltip();globalThis.SEVAGO_TOAST.clear({owner:document});cancelAnimationFrame(raf);raf=0;gridResizeObserver.disconnect();S.dragging=false;cancelAnimationFrame(autoScrollRaf);if($('#main-dialog').open)$('#main-dialog').close();},
 resume(){if(!moduleSuspended||destroyed)return;moduleSuspended=false;gridResizeObserver.observe($('#table-scroll'));if(relativeDateFilterStamp()!==S.dateFilterStamp)refresh();else{renderHeader();renderRows(true);paintSelection();}}
});
listen(document,'error',event=>{if(event.target?.matches?.('img.person-avatar-photo'))event.target.hidden=true;},true);
const api=Object.freeze({
 root:document,
 destroy(){if(destroyed)return;window.SEVAGO_MODULE.suspend();destroyDetails();destroyed=true;attachmentView.destroy();lifetime.abort();gridResizeObserver.disconnect();instanceRoots.delete(document);},
 suspend:()=>window.SEVAGO_MODULE.suspend(),resume:()=>window.SEVAGO_MODULE.resume(),dismissTransient:()=>window.SEVAGO_MODULE.dismissTransient(),
 ownsTransientTarget:target=>Boolean(S.menu?.contains(target)||S.menu?.columnManager?.owns(target)),
 repositionTransient(){if(!S.menu?.floatingPopover)return false;S.menu.floatingPopover.update();return true;},
 snapshot:()=>({...window.SEVAGO.snapshot(),hierarchy:hierarchySnapshot(),query:S.query,search:searchSnapshot(),range:clone(S.range),scroll:{top:$('#table-scroll').scrollTop,left:$('#table-scroll').scrollLeft}}),
 getRows:()=>clone(S.filtered),getSearchRows:()=>clone(S.query?S.filtered.filter(r=>S.searchMatches.has(r.id)):S.filtered),getSelection:()=>clone([...S.selected].map(recordById).filter(Boolean)),
 setData(records,{resetPage=true,pruneSelection=true}={}){sourceRecords=clone(records);S.records=clone(records);if(pruneSelection){const valid=new Set((TREE?treeNodes(records):records).map(r=>r.id));S.selected.forEach(id=>{if(!valid.has(id))S.selected.delete(id);});}if(resetPage)S.page=1;S.focus=null;S.range=null;S.copied=null;S.version++;refresh();},
 configure(config){S.config=reconcileConfig({...S.config,...clone(config)});configChanged();},
 configureColumnStructure(structure){S.config.columnStructure=reconcileColumnStructure(structure,S.config.columns);columnLayoutChanged();},
 // Text, or a list of values (exact match, OR). Replaces the current search and its options.
 setSearch(input='',{match='contains',field:key='all'}={}){closePopup();S.searchMode=match==='exact'?'exact':'contains';S.searchField=key;S.searchUndo=null;if(Array.isArray(input))setSearchList(input);else{$('#search').value=input;setSearchText(String(input));}},
 setDisplayState(state){if(!['normal','empty','loading','error'].includes(state))return;S.state=state;S.version++;refresh();},
 // Additive (Embedded entry, 2026-12-23): put the active cell on a record + column, scroll it into view, keep keyboard focus in the table.
 focusCell(id,key){if(!recordById(id))return false;focusCell(id,key);ensureVisible(id,key);$('#table-scroll').focus({preventScroll:true});return Boolean(S.focus);},
 refresh:refreshData,
 getViews:()=>clone({...viewState,activeViewId,identity:viewIdentity}),saveView:savePersonalView,applyView:applySavedView,resetLayout:resetTableLayout,
 configureToolbar(presentation){toolbarPresentation=presentation;rowIconsReady=false;renderToolbar();presentation?.iconReady?.then(()=>{if(destroyed||toolbarPresentation!==presentation)return;rowIconsReady=true;for(const el of $$('[data-row-icon]'))el.innerHTML=rowIcon(el.dataset.rowIcon);},()=>{});},
 setExport(config){exportCfg=config===null?instanceOptions.export:config;closePopup();renderCompactToolbar();},
 setRowActions(config){rowActionsCfg=normalizeRowActions(config??instanceOptions.rowActions);closePopup();renderHeader();renderRows(true);},
 syncToolbar:renderCompactToolbar,
 openToolbarMenu(name,anchor){if(name==='views')return savedViewsMenu(anchor);if(name==='export')return exportPanel(anchor);if(name==='manage-views')return viewPanel(anchor);},
 getDemoSettings:()=>instanceOptions.demoControls?{role:S.role,state:S.state}:null,
 setDemoRole(role){return instanceOptions.demoControls?setDemoRole(role):false;},
 // Hierarchy & Expandable Rows (opt-in): ids are stable record ids; state belongs to this instance only.
 expandRow:(id,open=true)=>setRowExpanded(id,open),collapseRow:id=>setRowExpanded(id,false),toggleRow:id=>setRowExpanded(id,null),expandAll:options=>setAllExpanded(true,options),collapseAll:options=>setAllExpanded(false,options),
 getExpanded:()=>({tree:[...S.treeOpen],detail:[...S.detailOpen]}),getDetailHost:id=>detailHosts.get(String(id))?.host||null,getHierarchy:hierarchySnapshot,
 clearSelection,showDialog,
 setSummary(config){summaryCfg=normalizeSummary(config,config?.showSummary);summaryCache=null;summaryProvider={key:'',state:'idle',values:null,count:null,error:null};compute();renderRows(true);},
 getSummary(){const result=summaryCfg?summaryResult():null;return clone(summaryCfg?{enabled:true,showSummary:true,scope:summaryCfg.scope,sticky:summaryCfg.sticky,label:summaryCfg.label,groupSubtotals:summaryCfg.groupSubtotals,state:result.state,count:result.count,columns:Object.fromEntries(Object.entries(summaryCfg.columns).map(([k,v])=>[k,v.type])),values:Object.fromEntries(Object.keys(summaryCfg.columns).filter(k=>summaryCfg.columns[k].type!=='none').map(k=>[k,result.values.get(k)?.value??null]))}:{enabled:false,showSummary:false});}
});
// Expose a read-only inspection snapshot for local QA, never mutation APIs.
window.SEVAGO={snapshot:()=>({mode:S.mode,records:S.records.length,filtered:S.filtered.length,selected:[...S.selected],config:clone(S.config),selectedColumns:[...S.selectedColumns],columnAnchor:S.columnAnchor,viewId:activeViewId,viewName:currentViewName(),columnStructure:clone(S.config.columnStructure),header:{levels:H.head===59?2:1,height:H.head},virtualization:{rows:true,columns:virtualColumnMode,renderedColumns:headerRoot.querySelectorAll('th[data-key]').length},summary:summaryCfg?{enabled:true,showSummary:true,scope:summaryCfg.scope,sticky:summaryCfg.sticky}:{enabled:false,showSummary:false},refresh:{state:refreshStatus,lastUpdated:S.lastRefresh,error:refreshError},page:S.page,size:S.size,hits:S.hits.length,search:searchSnapshot(),role:S.role,rendered:$$('.record-row').length,focus:clone(S.focus)})};
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let observedGridWidth=$('#table-scroll').clientWidth;
const gridResizeObserver=new window.ResizeObserver(()=>{if(moduleSuspended||destroyed)return;cancelExpandedPreview();const width=$('#table-scroll').clientWidth;if(width!==observedGridWidth){observedGridWidth=width;finishColumnDrag();renderHeader();}renderRows(true);positionRuleManager();positionFilterPanel();});gridResizeObserver.observe($('#table-scroll'));
S.config=reconcileConfig(S.config);loadViews();refresh();
listen(window,'popstate',()=>{if(custom)return;if(location.hash.startsWith('#/apps/')&&!location.hash.startsWith('#/apps/recruitment/'))return;if(location.hash.startsWith('#record=')){const id=decodeURIComponent(location.hash.slice(8));if(id==='new-receipt'||id==='new-order')openDetail(null,true,id==='new-receipt'?'receipt':'order');else if(recordById(id))openDetail(id);}else hideRecordPage(false);});
if(!custom&&location.hash.startsWith('#record=')){const id=decodeURIComponent(location.hash.slice(8));if(recordById(id))openDetail(id);}
instanceRoots.set(document,api);
return api;
}
window.SEVAGO_GRID=Object.freeze({version:'1.2',create:createTableInstance,mountColumnStructure(root,structure){const api=instanceRoots.get(root);if(!api)throw Error('Table instance chưa sẵn sàng.');const previous=api.snapshot().config.columnStructure;api.configureColumnStructure(structure);return {destroy(){api.configureColumnStructure(previous);}};}});
createTableInstance();
})();
