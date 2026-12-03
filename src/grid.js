/* SEVAGO grid: one controller; records are separate from view configuration. */
(() => {
'use strict';
const instanceRoots=new WeakMap();
function createTableInstance(instanceOptions={}){
const document=instanceOptions.root||globalThis.document,window=document.defaultView||globalThis.window;
if(document.nodeType!==9)throw new TypeError('Table root phải là Document; dùng SEVAGO_GRID_HOST.create cho DOM container.');
if(instanceRoots.has(document))throw new Error('DOM root này đã có một Table instance.');
const location=window.location,history=window.history;
const custom=Boolean(instanceOptions.schema);
let sourceRecords=instanceOptions.data?JSON.parse(JSON.stringify(instanceOptions.data)):null;
const $ = (s, root=document) => root.querySelector(s), $$ = (s,root=document) => [...root.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone = v => JSON.parse(JSON.stringify(v));
const fmt = v => Number(v).toLocaleString('vi-VN',{maximumFractionDigits:2});
const paths = {
 filter:'<path d="M4 4h16l-6 7v7l-4 2v-9z"/>', sort:'<path d="M8 4v16m-3-3 3 3 3-3M15 4h5m-5 5h4m-4 5h3m-3 5h2"/>',group:'<rect x="3" y="3" width="18" height="6" rx="1"/><rect x="3" y="13" width="7" height="8" rx="1"/><rect x="14" y="13" width="7" height="8" rx="1"/>',
 columns:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m6-16v16"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',down:'<path d="m6 9 6 6 6-6"/>',up:'<path d="m6 15 6-6 6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',first:'<path d="m17 6-6 6 6 6M6 6v12"/>',last:'<path d="m7 6 6 6-6 6M18 6v12"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 4 4L19 6"/>',copy:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',pin:'<path d="m16 3 5 5-4 1-4 5-1 4-3-3-5 5m5-5-3-3 4-1 5-4z"/>',eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',refresh:'<path d="M20 7V3l-4 4A8 8 0 1 0 3 12M20 3v5h-5"/>',download:'<path d="M12 3v12m-4-4 4 4 4-4M4 17v4h16v-4"/>',save:'<path d="M5 3h12l4 4v14H3V3h2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',edit:'<path d="m16 3 5 5-12 12-6 1 1-6Z M14 5l5 5"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',text:'<path d="M4 5h16M8 5v14m8-14v14M5 19h6m2 0h6"/>',number:'<path d="m10 3-4 18M18 3l-4 18M3 8h18M2 16h18"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18"/>',person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',file:'<path d="M14 2H4v20h16V8Z M14 2v6h6M8 13h8m-8 4h6"/>',link:'<path d="m10 13 4-4M8 16l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m4 0 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0" transform="translate(1 0)"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',phone:'<path d="M5 3h4l2 6-3 2a12 12 0 0 0 5 5l2-3 6 2v4c0 2-2 2-3 2A19 19 0 0 1 3 6c0-1 0-3 2-3Z"/>',tag:'<path d="M3 3h8l10 10-8 8L3 11Z"/><circle cx="7" cy="7" r="1"/>',star:'<path d="m12 3 3 6 6 1-4 5 1 7-6-3-6 3 1-7-4-5 6-1Z"/>',location:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',flow:'<rect x="8" y="2" width="8" height="5" rx="1"/><rect x="2" y="17" width="7" height="5" rx="1"/><rect x="15" y="17" width="7" height="5" rx="1"/><path d="M12 7v5H5v5m7-5h7v5"/>',alert:'<path d="m12 3 10 18H2Z M12 9v5m0 3h.01"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',barcode:'<path d="M3 4v16m4-16v16m3-16v16m4-16v16m3-16v16m4-16v16"/>',grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/>',chevrons:'<path d="m8 5 7 7-7 7"/>',external:'<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>'
};
const icon=(name,cls='')=>`<svg class="ico ${cls}" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.text}</svg>`;
const types = [
 ['text','Text','Văn bản',170],['longtext','Long Text','Ghi chú dài',220],['number','Number','Số lượng',110],['currency','Currency','Giá trị',150],['select','Single Select','Trạng thái',145],['multiselect','Multi Select','Nhiều nhãn',210],['person','Person','Người phụ trách',175],['group','Group','Nhóm phụ trách',170],['date','Date','Ngày',140],['datetime','DateTime','Ngày giờ',180],['checkbox','Checkbox','Đã duyệt',110],['image','Image','Ảnh',100],['images','Multiple Images','Nhiều ảnh',140],['attachment','Attachment','Tệp đính kèm',180],['url','URL','Website',185],['email','Email','Email',185],['phone','Phone','Điện thoại',155],['barcode','Barcode','Mã vạch',170],['qrcode','QR Code','Mã QR',170],['formula','Formula','Thành tiền',160],['lookup','Lookup','Tra cứu',180],['relation','Relation','Bản ghi liên quan',180],['oneway','One-way Link','Liên kết một chiều',180],['twoway','Two-way Link','Liên kết hai chiều',180],['progress','Progress','Tiến độ',150],['rating','Rating','Đánh giá',145],['location','Location','Vị trí',180],['signature','Signature','Chữ ký',180],['flow','Flow','Luồng duyệt',165],['button','Button','Hành động',150],['numbering','Numbering','Số thứ tự',145],['createdby','Created By','Người tạo',175],['modifiedby','Modified By','Người sửa',175],['createdtime','Created Time','Thời gian tạo',180],['modifiedtime','Modified Time','Thời gian sửa',180]
];
const typeIcon={number:'number',currency:'number',numbering:'number',formula:'number',person:'person',createdby:'person',modifiedby:'person',group:'group',date:'calendar',datetime:'clock',createdtime:'clock',modifiedtime:'clock',image:'image',images:'image',attachment:'file',url:'link',email:'mail',phone:'phone',barcode:'barcode',qrcode:'barcode',select:'tag',multiselect:'tag',relation:'link',oneway:'right',twoway:'link',lookup:'search',progress:'flow',rating:'star',location:'location',signature:'edit',flow:'flow',button:'external',checkbox:'check'};
const ERP_SCHEMA=[
 ['maOrder','Mã Order','text',135],['orderType','Order Type','select',165],['maKH','Mã khách hàng','text',135],['tenKH','Tên khách hàng','person',200],['khuVuc','Khu vực giao hàng','multiselect',190],['tuoiVang','Tuổi vàng','select',105],['maItem','Mã Item','relation',150],['tenItem','Tên Item','text',190],['tongSL','Tổng SL sản phẩm','number',145],['ngayGH','Ngày giao hàng yêu cầu','datetime',190],['ghiChu','Ghi chú','longtext',220],['ttOrder','Trạng thái Order','select',150],['ttKeHoach','Trạng thái kế hoạch','select',165],['ttSanXuat','Trạng thái sản xuất','select',170],['nguoiTao','Người tạo','createdby',175]
].map(([key,label,type,width])=>({key,label,type,width}));
const GAL_SCHEMA=[{key:'maOrder',label:'Mã Order',type:'text',width:135},{key:'cellState',label:'Trạng thái Cell',type:'select',width:140},...types.map(([type,en,label,width])=>({key:'g_'+type,label:`${label} · ${en}`,type,width}))];
const RC_SCHEMA=[['maOrder','Mã phiếu nhập','text',140],['tenKH','Nguồn','person',220],['image','Ảnh','image',100],['created','Ngày tạo','date',150],['ttOrder','Trạng thái','select',150],['ghiChu','Ghi chú','longtext',220]].map(([key,label,type,width])=>({key,label,type,width}));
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
function defaultConfig(mode){const fields=schema(mode);return {columns:fields.map(c=>({key:c.key,width:c.width,hidden:Boolean(c.hidden),pinned:c.key===(instanceOptions.primaryKey||'maOrder')})),filters:[],logic:'and',sorts:[],groups:[],rules:[],status:'',statusChip:'',tab:0,date:'',aggregate:mode==='gallery'?'g_number':'tongSL',scope:'filtered'};}
let moduleSuspended=false;
const S={records:initialData(),receipts:initialReceipts(),mode:'erp',config:{...defaultConfig('erp'),...(instanceOptions.config||{})},views:Array.isArray(saved.views)?saved.views:[],viewId:'default',working:{},role:['viewer','editor','admin'].includes(saved.role)?saved.role:'admin',selected:new Set(),selectedColumns:new Set(),columnAnchor:null,anchorRow:null,focus:null,range:null,copied:null,dragging:false,page:1,size:50,collapsed:new Set(),query:'',searchValues:[],searchFilter:false,searchMatches:new Map(),searchField:'all',hits:[],hit:-1,filtered:[],pageRows:[],flat:[],state:'normal',menu:null,detail:null,lastRefresh:new Date().toISOString(),category:0,version:0};
const H={row:36,head:36};
const fields=()=>schema(S.mode),field=k=>fields().find(c=>c.key===k), configCol=k=>S.config.columns.find(c=>c.key===k);
const initialTableConfig=clone(S.config);
const viewIdentity={userId:instanceOptions.userId||'demo-user',moduleId:instanceOptions.moduleId||'recruitment',pageId:instanceOptions.pageId||instanceOptions.id||'orders',tableId:instanceOptions.id||'legacy-orders',schemaVersion:String(instanceOptions.schemaVersion||'1')};
let viewState={views:[],defaultViewId:'default'},activeViewId='default';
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
 const result={...defaults,...clone(config||{}),columns};result.filters=(Array.isArray(result.filters)?result.filters:[]).filter(f=>f&&valid.has(f.field));result.sorts=(Array.isArray(result.sorts)?result.sorts:[]).filter((v,i,a)=>v&&valid.has(v.field)&&a.findIndex(x=>x?.field===v.field)===i);result.groups=(Array.isArray(result.groups)?result.groups:[]).filter(key=>valid.has(key));result.rules=normalizeRules(result.rules);result.filterGroups=sanitizeGroups(result.filterGroups||[]);return result;
}
function viewConfig(){const config={};for(const key of ['columns','filters','filterGroups','logic','sorts','groups','rules','date','status','aggregate','scope'])if(S.config[key]!==undefined)config[key]=clone(S.config[key]);return {config,pageSize:S.size};}
function currentViewName(){return viewState.views.find(v=>v.id===activeViewId)?.name||'Mặc định';}
function persistViews(){const payload={...viewState,identity:viewIdentity};try{localStorage.setItem(viewStorageKey(),JSON.stringify(payload));const result=instanceOptions.onViewsChange?.(clone(payload));if(result?.catch)result.catch(error=>toast('Đồng bộ chế độ xem thất bại: '+error.message));return true;}catch(error){toast('Không thể lưu chế độ xem: '+error.message);return false;}}
function loadViews(){const store=readStore(viewStorageKey(),null);const legacy=!store&&!custom?S.views.filter(v=>v&&v.mode===S.mode).map(v=>({...v,...viewIdentity,config:reconcileConfig(v.config||{}),pageSize:50})):[];viewState=store&&Array.isArray(store.views)?{views:store.views.filter(v=>v&&typeof v.id==='string'&&typeof v.name==='string'&&v.config&&typeof v.config==='object'),defaultViewId:store.defaultViewId||'default'}:{views:legacy,defaultViewId:'default'};activeViewId='default';if(viewState.defaultViewId!=='default'&&viewState.views.some(v=>v.id===viewState.defaultViewId))applySavedView(viewState.defaultViewId);}
function clearTransientSelection(){S.selected.clear();S.anchorRow=null;S.range=null;S.focus=null;S.copied=null;clearColumnSelection();}
function applySavedView(id){const view=viewState.views.find(v=>v.id===id);if(id!=='default'&&!view)return;activeViewId=id;const sourceTab=S.config.tab;S.config=reconcileConfig(view?.config||defaultTableConfig());S.config.tab=sourceTab;if(S.searchField!=='all'&&!S.config.columns.some(c=>c.key===S.searchField&&!c.hidden))S.searchField='all';S.size=[50,100,'all'].includes(view?.pageSize)?view.pageSize:50;clearTransientSelection();$('#table-scroll').scrollTop=0;$('#table-scroll').scrollLeft=0;configChanged();}
function savePersonalView(name,id=null){name=String(name||'').trim().slice(0,80);if(!name)throw Error('Vui lòng nhập tên chế độ xem.');if(viewState.views.some(v=>v.name===name&&v.id!==id))throw Error('Tên chế độ xem đã tồn tại.');const existing=viewState.views.find(v=>v.id===id),view={...viewConfig(),id:existing?.id||'view-'+Date.now()+'-'+Math.random().toString(36).slice(2,7),name,...viewIdentity};if(existing)Object.assign(existing,view);else viewState.views.push(view);activeViewId=view.id;persistViews();renderToolbar();return clone(view);}
function resetDefaultView(){const baseline=viewState.views.find(v=>v.id===activeViewId)?.config||defaultTableConfig();if(JSON.stringify(reconcileConfig(baseline))!==JSON.stringify(S.config)||S.size!==50)confirmAction('Khôi phục chế độ xem mặc định?','Các thay đổi chưa lưu sẽ mất. Saved Views và dữ liệu được giữ nguyên.',()=>applySavedView('default'));else applySavedView('default');}
function resetTableLayout(confirm=true){const reset=()=>{S.config.columns=clone(defaultTableConfig().columns);configChanged();};const savedColumns=viewState.views.find(v=>v.id===activeViewId)?.config?.columns||defaultTableConfig().columns;if(confirm&&JSON.stringify(S.config.columns)!==JSON.stringify(savedColumns))confirmAction('Khôi phục cấu hình bảng?','Thay đổi cột chưa lưu sẽ mất. Bộ lọc, tìm kiếm và sắp xếp được giữ nguyên.',reset);else reset();}
function moveConfiguredColumn(key,target,after=false){if(!movableColumn(key))return false;const cols=S.config.columns,from=cols.findIndex(c=>c.key===key),to=cols.findIndex(c=>c.key===target);if(from<0||to<0||from===to)return false;if(cols.slice(Math.min(from,to),Math.max(from,to)+1).some(c=>!movableColumn(c.key)))return false;const [column]=cols.splice(from,1),at=cols.findIndex(c=>c.key===target);cols.splice(at+(after?1:0),0,column);configChanged();return true;}
// Base/user widths live in config; computed widths exist only in these clones.
function displayColumns(){
 const flexibleTypes=new Set(['text','longtext','person','createdby','modifiedby','relation','oneway','twoway','lookup','url','email','phone','location','attachment','multiselect','group']);
 const columns=S.config.columns.map(c=>({...field(c.key),...c})).filter(c=>field(c.key)&&!c.hidden).map(c=>{
  const definition=field(c.key),min=Math.max(72,Number(c.minWidth)||72),max=Math.max(min,Number(c.maxWidth)||Infinity);
  const width=Math.max(min,Math.min(max,Number(c.width)||definition.width||min));
  return {...c,width,baseWidth:width,userWidth:c.widthCustomized===true||(c.widthCustomized!==false&&c.width!==definition.width),fixedWidth:c.fixedWidth===true||c.widthLocked===true,grow:c.flexGrow===undefined?(flexibleTypes.has(c.type)?(c.type==='longtext'?2:1):0):Math.max(0,Number(c.flexGrow)||0)};
 });
 let extra=Math.max(0,($('#table-scroll')?.clientWidth||0)-92-columns.reduce((sum,c)=>sum+c.width,0));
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
function allColumns(){let fixed=46;const budget=Math.max(46,($('#table-scroll')?.clientWidth||1400)-118);const base=displayColumns().map(c=>{if(c.pinned){if(fixed+c.width>budget)return {...c,pinned:false,suspended:true};fixed+=c.width;}return c;});return [{key:'_select',width:46,pinned:true,type:'selection',label:''},...base,{key:'_actions',width:46,right:true,type:'actions',label:''}];}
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
 if(!key.startsWith('g_'))return key==='cellState'?['Default','Read-only','Empty','Error','Locked','Loading'][((Number(r.id.split('-').pop())||1)-1)%6]:key==='image'?PRODUCT:r[key]??'';
 const t=key.slice(2),n=Number(r.id.split('-').pop())||1;
 switch(t){case'text':return r.tenItem;case'longtext':return r.ghiChu||'Kiểm tra bề mặt, kích thước và trọng lượng vàng theo tài liệu kỹ thuật trước khi bàn giao sản phẩm cho khách hàng.';case'number':return r.tongSL;case'currency':return 1200000+n%7*345000;case'select':return r.ttOrder;case'multiselect':return tagList.slice(0,[0,1,2,13,10][(n-1)%5]);case'person':case'createdby':return r.nguoiTao;case'modifiedby':return people[n%4];case'group':return ['Xưởng đúc','QC','Chế tác','Đóng gói'][n%4];case'date':return r.ngayGH.slice(0,10);case'datetime':return r.ngayGH;case'createdtime':return r.created;case'modifiedtime':return r.modified;case'checkbox':return n%3===0;case'image':return n%11===0?'':PRODUCT;case'images':return n%11===0?[]:[PRODUCT,PRODUCT,PRODUCT];case'attachment':return `Thong-so-${r.maOrder}.txt`;case'url':return 'https://example.com/orders/'+encodeURIComponent(r.maOrder);case'email':return `order${n}@example.com`;case'phone':return '090'+String(3000000+n*137).slice(-7);case'barcode':return '893'+String(1000000000+n*1997);case'formula':return r.tongSL*(1200000+n%7*345000);case'lookup':return `${r.maKH} · ${r.tenKH}`;case'relation':return `SO-${String(n%1200+1).padStart(5,'0')}`;case'oneway':return `MO-${String(n+3010)}`;case'twoway':return `PO-${String(n+4002)}`;case'progress':return n*17%101;case'rating':return n%6;case'location':return '10.8231, 106.6297 · TP.HCM';case'signature':return 'Đã ký · '+r.nguoiTao;case'flow':return ['Chờ duyệt','Đang duyệt','Đã duyệt'][n%3];case'button':return 'Xem chi tiết';case'numbering':return 'SEQ-'+String(20260000+n);default:return '';}
}
const text=v=>Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Có':'Không'):String(v??'');
const raw=(r,k)=>{const v=value(r,k),t=field(k)?.type;if(SEVAGO_PERSON.isType(t))return SEVAGO_PERSON.format(v);if(t==='image')return v?`Trang-suc-${r.maOrder}.png`:'';if(t==='images')return Array.isArray(v)&&v.length?`${v.length} ảnh · ${r.maOrder}`:'';return text(v);};
function searchText(r,k){const v=value(r,k),t=field(k)?.type,a=raw(r,k);if(numericTypes.has(t))return a+' '+fmt(v);if(dateTypes.has(t))return a+' '+a.slice(0,10).split('-').reverse().join('-')+' '+a.slice(11,16);return a;}
const numericTypes=new Set(['number','currency','formula','progress','rating']);
const dateTypes=new Set(['date','datetime','createdtime','modifiedtime']);
const choiceTypes=new Set(['select','multiselect','person','createdby','modifiedby','group']);
function operators(k){const t=field(k)?.type,empty=[['empty','Trống'],['notempty','Không trống']];return numericTypes.has(t)?[['eq','Bằng'],['neq','Không bằng'],['gt','Lớn hơn'],['gte','Lớn hơn hoặc bằng'],['lt','Nhỏ hơn'],['lte','Nhỏ hơn hoặc bằng'],['between','Trong khoảng'],...empty]:dateTypes.has(t)?[['eq','Là ngày'],['before','Trước ngày'],['after','Sau ngày'],['between','Trong khoảng thời gian'],...empty]:t==='checkbox'?[['eq','Là'],['neq','Không phải']]:choiceTypes.has(t)?[['eq','Là'],['neq','Không phải'],['in','Thuộc một trong'],['notin','Không thuộc'],['contains','Chứa'],...empty]:[['contains','Chứa'],['notcontains','Không chứa'],['eq','Bằng'],['neq','Không bằng'],['starts','Bắt đầu bằng'],['ends','Kết thúc bằng'],...empty];}
// Conditional formatting reuses the typed matcher; only scope/priority and background differ.
const ruleColors=[['red','Đỏ','#fef3f2'],['orange','Cam','#fff4ed'],['yellow','Vàng','#fffaeb'],['green','Xanh lá','#ecfdf3'],['blue','Xanh dương','#eff8ff'],['purple','Tím','#f4f3ff'],['pink','Hồng','#fdf2fa'],['gray','Xám','#f3f3f6']];
const ruleColorAliases={warning:'yellow',success:'green',info:'blue'};
function ruleColor(color){return ruleColors.find(c=>c[0]===(ruleColorAliases[color]||color));}
function validRuleDate(date){return typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&!Number.isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date;}
function ruleReferenceDate(){const date=instanceOptions.conditionalFormatting?.referenceDate;return validRuleDate(date)?date:null;}
function ruleOperators(key){const type=field(key)?.type;if(type==='checkbox')return [['true','Có'],['false','Không']];const ops=operators(key);return dateTypes.has(type)&&ruleReferenceDate()?[...ops,['overdue','Quá hạn']]:ops;}
function ruleError(rule){
 const type=field(rule.field)?.type;if(!type)return 'Chọn trường hợp lệ.';
 if(!ruleOperators(rule.field).some(([op])=>op===rule.op))return 'Chọn toán tử hợp lệ.';
 if(!['cell','row'].includes(rule.scope)||!ruleColor(rule.color))return 'Chọn phạm vi và màu hợp lệ.';
 if(['empty','notempty','true','false','overdue'].includes(rule.op))return '';
 const vals=rule.op==='between'?(Array.isArray(rule.value)?rule.value:[]):['in','notin'].includes(rule.op)?(Array.isArray(rule.value)?rule.value:[]):[rule.value];
 if(!vals.length||rule.op==='between'&&vals.length!==2||vals.some(v=>v==null||String(v).trim()===''))return 'Nhập đủ giá trị điều kiện.';
 if(numericTypes.has(type)&&vals.some(v=>!Number.isFinite(Number(v))))return 'Nhập số hợp lệ.';
 if(dateTypes.has(type)&&vals.some(v=>!validRuleDate(v)))return 'Chọn ngày hợp lệ.';
 if(rule.op==='between'&&(dateTypes.has(type)?Date.parse(vals[0])>Date.parse(vals[1]):Number(vals[0])>Number(vals[1])))return 'Giá trị bắt đầu phải nhỏ hơn hoặc bằng giá trị kết thúc.';
 return '';
}
function normalizeRules(rules){const ids=new Set();return (Array.isArray(rules)?rules:[]).filter(r=>r&&field(r.field)).map((r,i)=>{let id=typeof r.id==='string'&&r.id?r.id:'rule-'+i;while(ids.has(id))id+='-copy';ids.add(id);const copy={...r,id,scope:r.scope==='row'?'row':'cell',color:ruleColor(r.color)?.[0]||'yellow'};if(['in','notin','between'].includes(r.op)&&!Array.isArray(copy.value))copy.value=String(copy.value??'').split(',').map(v=>v.trim());if(field(r.field)?.type==='checkbox'&&['eq','neq'].includes(r.op)){const yes=r.value===true||['true','Có'].includes(r.value);copy.op=(r.op==='eq'?yes:!yes)?'true':'false';}return copy;});}
function ruleMatches(record,rule){if(ruleError(rule))return false;return matches(record,rule.op==='true'||rule.op==='false'?{...rule,op:'eq',value:rule.op==='true'}:rule.op==='overdue'?{...rule,op:'before',value:ruleReferenceDate()}:rule);}
function formattingAttribute(rule){return rule?` data-rule-id="${esc(rule.id)}"`:'';}
function formattingStyle(rule){return rule?`--conditional-bg:${ruleColor(rule.color)[2]};`:'';}
function filterLeaves(){const leaves=[...(S.config.filters||[])];const walk=groups=>{for(const g of groups||[])for(const c of g.conditions||[]){if(c.conditions)walk([c]);else leaves.push(c);}};walk(S.config.filterGroups);return leaves;}
function sanitizeGroups(groups,depth=1){if(!Array.isArray(groups)||depth>2)return [];return groups.filter(g=>g&&typeof g==='object').map(g=>({logic:g.logic==='or'?'or':'and',conditions:(Array.isArray(g.conditions)?g.conditions:[]).filter(c=>c&&typeof c==='object').flatMap(c=>c.conditions?sanitizeGroups([c],depth+1):field(c.field)?[c]:[])})).filter(g=>g.conditions.length);}
function matches(r,f){if(!field(f.field))return false;const v=value(r,f.field),a=raw(r,f.field).toLocaleLowerCase('vi'),b=String(f.value??'').toLocaleLowerCase('vi'),type=field(f.field).type,isEmpty=v==null||a===''||(Array.isArray(v)&&!v.length),vals=Array.isArray(f.value)?f.value:String(f.value??'').split(',').map(x=>x.trim()),rowValues=(SEVAGO_PERSON.isType(type)?SEVAGO_PERSON.terms(v):Array.isArray(v)?v:[v]).map(x=>String(x).toLocaleLowerCase('vi'));switch(f.op){case'empty':return isEmpty;case'notempty':return !isEmpty;case'contains':return a.includes(b);case'notcontains':return !a.includes(b);case'starts':return a.startsWith(b);case'ends':return a.endsWith(b);case'in':return vals.some(x=>rowValues.includes(String(x).toLocaleLowerCase('vi')));case'notin':return !vals.some(x=>rowValues.includes(String(x).toLocaleLowerCase('vi')));case'eq':case'neq':{const equal=type==='checkbox'?Boolean(v)===(f.value===true||['true','Có'].includes(f.value)):dateTypes.has(type)?a.slice(0,10)===b.slice(0,10):numericTypes.has(type)?!isEmpty&&Number(v)===Number(f.value):SEVAGO_PERSON.isType(type)?rowValues.includes(b):a===b;return f.op==='eq'?equal:!equal;}case'gt':return !isEmpty&&Number(v)>Number(f.value);case'gte':return !isEmpty&&Number(v)>=Number(f.value);case'lt':return !isEmpty&&Number(v)<Number(f.value);case'lte':return !isEmpty&&Number(v)<=Number(f.value);case'before':return !isEmpty&&Date.parse(a)<Date.parse(b);case'after':return !isEmpty&&Date.parse(a.slice(0,10))>Date.parse(b);case'between':return !isEmpty&&vals.length>=2&&(dateTypes.has(type)?Date.parse(a.slice(0,10))>=Date.parse(vals[0])&&Date.parse(a.slice(0,10))<=Date.parse(vals[1]):Number(v)>=Number(vals[0])&&Number(v)<=Number(vals[1]));default:return false;}}
function matchesFilters(r){const evaluate=g=>{const results=(g.conditions||[]).map(c=>c.conditions?evaluate(c):matches(r,c));return !results.length|| (g.logic==='or'?results.some(Boolean):results.every(Boolean));};return evaluate({logic:S.config.logic,conditions:[...(S.config.filters||[]),...(S.config.filterGroups||[])]});}
const textCollator=new Intl.Collator('vi',{numeric:true,sensitivity:'base'});
function compareRecords(a,b){for(const sort of S.config.sorts){const column=field(sort.field);if(!column)continue;const x=value(a,sort.field),y=value(b,sort.field),person=SEVAGO_PERSON.isType(column.type),xe=person?!SEVAGO_PERSON.format(x):x==null||x==='',ye=person?!SEVAGO_PERSON.format(y):y==null||y==='';if(xe||ye){if(xe!==ye)return xe?1:-1;continue;}let cmp=0;if(typeof column.sortComparator==='function')cmp=Number(column.sortComparator(x,y,a,b))||0;else if(Array.isArray(column.sortOrder)){const ix=column.sortOrder.indexOf(x),iy=column.sortOrder.indexOf(y);cmp=(ix<0?column.sortOrder.length:ix)-(iy<0?column.sortOrder.length:iy);}else if(numericTypes.has(column.type))cmp=Number(x)-Number(y);else if(dateTypes.has(column.type)){const dx=Date.parse(x),dy=Date.parse(y);cmp=Number.isNaN(dx)?Number.isNaN(dy)?0:1:Number.isNaN(dy)?-1:dx-dy;}else cmp=textCollator.compare(person?SEVAGO_PERSON.format(x):text(x),person?SEVAGO_PERSON.format(y):text(y));if(cmp)return sort.dir==='desc'?-cmp:cmp;}return 0;}
function quickSort(key,dir){if(!dir)S.config.sorts=S.config.sorts.filter(s=>s.field!==key);else{const existing=S.config.sorts.find(s=>s.field===key);if(existing)existing.dir=dir;else S.config.sorts.unshift({field:key,dir});}configChanged();}
function baseRows(){return S.mode==='receipts'?S.receipts:S.records;}
function compute(){
 S.recordMap=new Map([...S.records,...S.receipts].map(r=>[r.id,r]));
 let rows=S.state==='empty'?[]:baseRows().filter(r=>(!S.config.tab||Number(r.category||0)===S.config.tab-1)&&(!S.config.status||r.ttOrder===S.config.status)&&(!S.config.date||(r.created||'').slice(0,10)===S.config.date));
 const filters=S.config.filters;
 if(filters.length||S.config.filterGroups?.length)rows=rows.filter(matchesFilters);
 S.filtered=S.config.sorts.length?rows.map((record,index)=>({record,index})).sort((a,b)=>compareRecords(a.record,b.record)||a.index-b.index).map(x=>x.record):rows.slice();
 S.searchBase=S.filtered;searchHits();if(S.searchFilter&&S.query)S.filtered=S.filtered.filter(r=>S.searchMatches.has(r.id));
 const total=Math.max(1,Math.ceil(S.filtered.length/(S.size==='all'?Math.max(1,S.filtered.length):S.size)));S.page=Math.max(1,Math.min(S.page,total));
 S.recordNumbers=new Map(S.filtered.map((r,i)=>[r.id,i+1]));
 S.pageRows=S.size==='all'?S.filtered:S.filtered.slice((S.page-1)*S.size,S.page*S.size);
 S.flat=[];
 function grouped(rows,depth=0,parent='',scope=S.filtered){
  if(depth>=S.config.groups.length){rows.forEach(r=>S.flat.push({kind:'record',r}));return;}
  const k=S.config.groups[depth],buckets=new Map();rows.forEach(r=>{const v=raw(r,k)||'Trống';if(!buckets.has(v))buckets.set(v,[]);buckets.get(v).push(r);});
  for(const [v,rs]of buckets){const id=parent+JSON.stringify([k,v]);const scopeRows=scope.filter(r=>(raw(r,k)||'Trống')===v);S.flat.push({kind:'group',key:id,label:v,field:k,count:rs.length,total:scopeRows.length,depth,rows:rs});if(!S.collapsed.has(id)){grouped(rs,depth+1,id,scopeRows);if(summaryCfg?.groupSubtotals)S.flat.push({kind:'groupSummary',key:id+'#summary',label:v,field:k,depth,rows:summaryCfg.scope==='page'?rs:scopeRows});}}
 }
 grouped(S.pageRows);
 summaryRevision++;
 syncSearchUI();
}
// One shared search pipeline for scalar and clipboard lists. IDs remain strings.
const foldSearch=v=>String(v??'').toLocaleLowerCase('vi');
function searchColumns(){const columns=dataColumns().filter(c=>field(c.key)?.searchable!==false);return S.searchField==='all'?columns:columns.filter(c=>c.key===S.searchField);}
function identifierColumn(key){const c=field(key);if(c?.searchMatch)return c.searchMatch==='exact';return c?.identifier===true||key===(instanceOptions.primaryKey||'maOrder')||['barcode','qrcode','numbering'].includes(c?.type)||/^(mã\b|mã\s|code\b|id\b|mo\b|po\b)/iu.test(c?.label||'')||/(?:code|^id$|^ma[A-Z_])/.test(key);}
function uniqueSearchValues(values){const seen=new Set();return values.map(v=>String(v).replace(/^\uFEFF/,'').trim()).filter(v=>{const key=foldSearch(v);if(!v||seen.has(key))return false;seen.add(key);return true;});}
function parseSearchClipboard(input){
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
function searchPlan(){const values=S.searchValues.length?S.searchValues:S.query?[S.query]:[],signature=JSON.stringify(values);if(searchCompiled?.signature===signature)return searchCompiled;const terms=values.map(foldSearch);return searchCompiled={signature,values,terms,index:new Map(terms.map((t,i)=>[t,i])),match:makeSearchMatcher(terms),highlights:new Map()};}
function matchingSearchTerms(record,key,plan=searchPlan()){
 if(!S.query)return [];if(!S.searchValues.length)return foldSearch(searchText(record,key)).includes(plan.terms[0])?[0]:[];
 if(SEVAGO_PERSON.isType(field(key)?.type)&&field(key)?.searchMatch!=='contains'&&!identifierColumn(key)){const p=SEVAGO_PERSON.normalize(value(record,key)),exact=[p.employeeId,SEVAGO_PERSON.format(value(record,key))].filter(Boolean).map(v=>plan.index.get(foldSearch(v))).filter(i=>i!==undefined);return [...new Set([...exact,...plan.match(foldSearch(p.fullName))])];}
 if(identifierColumn(key))return [...new Set(valueForSearch(record,key).map(v=>plan.index.get(foldSearch(v))).filter(i=>i!==undefined))];
 return plan.match(foldSearch(searchText(record,key)));
}
function searchSnapshot(){const plan=searchPlan(),stats=S.searchStats||{values:[],records:0},complete=instanceOptions.search?.sourceComplete!==false;return {mode:S.searchValues.length?'multi':'single',values:plan.values.slice(),filterResults:S.searchFilter,field:S.searchField,sourceComplete:complete,scope:'filtered-source',matchedValues:stats.values.filter(v=>v.cells>0).length,unmatchedValues:complete?stats.values.filter(v=>!v.cells).length:null,unverifiedValues:complete?0:stats.values.filter(v=>!v.cells).length,matchedCells:S.hits.length,matchedRecords:stats.records,terms:stats.values.map((v,i)=>({value:plan.values[i],cells:v.cells,records:v.records}))};}
function syncSearchUI(){const multi=S.searchValues.length>0,chip=$('#search-values-chip');$('.search').classList.toggle('search-multi',multi);$('#search').hidden=multi;chip.hidden=!multi;chip.textContent=`${S.searchValues.length} giá trị`;if(multi){const stats=searchSnapshot();chip.title=`${stats.matchedValues} tìm thấy · ${stats.unmatchedValues??stats.unverifiedValues} ${stats.sourceComplete?'không khớp trong phạm vi đã lọc':'chưa xác minh ngoài dữ liệu đã tải'}`;}
 $('#search-count').textContent=S.query?`${S.hit<0?0:S.hit+1} / ${S.hits.length}`:'';$('#search-count').hidden=!S.query;$('#search-count').title='Vị trí Cell hiện tại / tổng số Cell khớp';['#search-prev','#search-next','#search-close'].forEach(selector=>$(selector).hidden=!S.query);
}
function searchHits(){const previous=S.hits[S.hit],keys=searchColumns().map(c=>c.key),plan=searchPlan(),source=S.searchBase||S.filtered;
 const signature=JSON.stringify([S.version,S.mode,plan.signature,keys,S.config.filters,S.config.filterGroups,S.config.logic,S.config.sorts,S.config.tab,S.config.status,S.config.date]);
 if(searchCache?.signature===signature){S.hits=searchCache.hits;S.searchMatches=searchCache.matches;S.searchStats=searchCache.stats;}else{
 const hits=[],matchesByRow=new Map(),stats=plan.values.map(()=>({cells:0,records:new Set()}));if(S.query)for(const record of source)for(const key of keys){const ids=matchingSearchTerms(record,key,plan);if(!ids.length)continue;hits.push({id:record.id,key});if(!matchesByRow.has(record.id))matchesByRow.set(record.id,new Set());matchesByRow.get(record.id).add(key);for(const id of ids){stats[id].cells++;stats[id].records.add(record.id);}}
 S.hits=hits;S.searchMatches=matchesByRow;S.searchStats={records:matchesByRow.size,values:stats.map(v=>({cells:v.cells,records:v.records.size}))};searchCache={signature,hits,matches:matchesByRow,stats:S.searchStats};}
 S.hit=Math.max(-1,Math.min(S.hit,S.hits.length-1));if(previous){const pos=S.hits.findIndex(h=>h.id===previous.id&&h.key===previous.key);if(pos>=0)S.hit=pos;}syncSearchUI();
}
function applySearchValues(values,{navigate=true}={}){const cleaned=uniqueSearchValues(values);S.searchValues=cleaned.length>1?cleaned:[];S.query=cleaned.join('\n');S.hit=-1;S.page=1;$('#search').value=cleaned.length===1?cleaned[0]:'';cancelExpandedPreview();refresh();if(navigate&&S.hits.length)goSearch();}
function multiSearchPanel(anchor){let show=100,query='';const el=popup('Giá trị tìm kiếm','<div data-search-values-body></div>',anchor,null,460);el.classList.add('search-values-popover');
 function paint(){const stats=searchSnapshot(),terms=stats.terms.map((r,i)=>({...r,index:i})).filter(r=>foldSearch(r.value).includes(foldSearch(query)));$('[data-search-values-body]',el).innerHTML=`<p class="search-value-summary">${stats.values.length} giá trị · ${stats.matchedValues} tìm thấy · ${stats.unmatchedValues??stats.unverifiedValues} ${stats.sourceComplete?'không tìm thấy trong phạm vi đã lọc':'chưa xác minh'}<br>${stats.matchedCells} Cell · ${stats.matchedRecords} bản ghi khớp</p>${!stats.sourceComplete?'<p class="muted">Nguồn chưa đầy đủ: chưa kiểm tra các bản ghi chưa tải.</p>':''}<input class="control" data-value-query placeholder="Tìm trong danh sách giá trị…" value="${esc(query)}" aria-label="Tìm giá trị trong danh sách"><div class="search-value-list">${terms.slice(0,show).map(r=>`<div class="search-value-row"><span title="${esc(r.value)}">${esc(r.value)}</span><small>${r.cells?'✓ '+r.cells+' ô / '+r.records+' dòng':stats.sourceComplete?'Không khớp':'Chưa xác minh'}</small><button data-remove-search-value="${r.index}" title="Xóa giá trị" aria-label="Xóa ${esc(r.value)}">${icon('close')}</button></div>`).join('')||'<p class="muted">Không có giá trị.</p>'}</div>${terms.length>show?`<button class="btn" data-more-values>Xem thêm (${terms.length-show})</button>`:''}<label class="field-label">Thêm giá trị<textarea class="control" data-add-search-values rows="3" placeholder="Dán mã từ Excel hoặc nhập từng giá trị…"></textarea></label><div class="panel-actions"><button class="btn" data-clear-search-values>Xóa tất cả</button><button class="primary" data-add-values>Thêm giá trị</button></div>`;}
 el.onclick=e=>{const remove=e.target.closest('[data-remove-search-value]');if(remove){const values=searchPlan().values.slice();values.splice(Number(remove.dataset.removeSearchValue),1);applySearchValues(values);paint();}if(e.target.closest('[data-add-values]')){const values=parseSearchClipboard($('[data-add-search-values]',el).value);if(values.length){applySearchValues([...searchPlan().values,...values]);paint();}}if(e.target.closest('[data-clear-search-values]')){clearSearch();closePopup();}if(e.target.closest('[data-more-values]')){show+=100;paint();}};
 el.oninput=e=>{if(e.target.matches('[data-value-query]')){const pos=e.target.selectionStart;query=e.target.value;show=100;paint();const input=$('[data-value-query]',el);input.focus();input.setSelectionRange(pos,pos);}};paint();return el;
}

let toastTimer;
function toast(message){$('#toast').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,3200);}
function persist(){try{localStorage.setItem(STORAGE,JSON.stringify({views:S.views,role:S.role}));return true;}catch{toast('Không thể lưu: dung lượng trình duyệt không đủ.');return false;}}
function saveRecords(){searchCache=null;const custom=S.records.filter(r=>r.local);try{localStorage.setItem(dataKey,JSON.stringify(custom));localStorage.setItem('seva-receipts-v1',JSON.stringify(S.receipts.map(r=>({...r,code:r.maOrder,source:r.tenKH,state:r.ttOrder,note:r.ghiChu}))));return true;}catch{toast('Không thể lưu dữ liệu local. Hãy xuất dữ liệu trước.');return false;}}
function configChanged(){S.version++;S.page=1;S.focus=null;S.range=null;S.copied=null;S.collapsed.clear();closePopup();refresh();}
function remember(){S.working[`${S.mode}:${S.viewId}`]=clone(S.config);}
function switchMode(mode,viewId='default'){
 hideRecordPage();remember();S.selectedColumns.clear();S.columnAnchor=null;S.mode=mode;S.viewId=viewId;const savedView=S.views.find(v=>v.id===viewId&&v.mode===mode);S.config=clone(S.working[`${mode}:${viewId}`]||savedView?.config||defaultConfig(mode));S.page=1;S.collapsed.clear();S.focus=null;S.range=null;S.copied=null;S.state='normal';S.searchField='all';$('#search').value=S.query='';S.searchValues=[];S.searchFilter=false;S.hit=-1;closePopup();loadViews();refresh();
}
function refresh(){compute();renderHeader();renderRows(true);renderFooter();renderSelection();renderToolbar();}

function renderToolbar(){let viewLabel=$('.view-current',$('#more-tools'));if(!viewLabel){viewLabel=document.createElement('span');viewLabel.className='view-current';$('#more-tools').append(viewLabel);}viewLabel.textContent=currentViewName();$('#more-tools').title='Công cụ khác · Chế độ xem: '+currentViewName();const count=filterLeaves().length+Number(Boolean(S.config.status))+Number(Boolean(S.config.date));$('#filter-count').textContent=count;$('#filter-count').hidden=!count;$('#sort-count').textContent=S.config.sorts.length||'';$('#group-count').textContent=S.config.groups.length||'';$('#status').value=S.config.status;$('#date').value=S.config.date;const activeChip=S.config.statusChip||$$('.status').find(b=>(S.mode==='receipts'?(b.dataset.status==='Tất cả'?'':b.dataset.status):b.dataset.value)===S.config.status)?.dataset.status;$$('.status').forEach(b=>b.classList.toggle('active',b.dataset.status===activeChip));$$('.tab').forEach((b,i)=>{const active=i===(S.config.tab||0);b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});$('#create').disabled=S.role==='viewer';$('#quick-create').disabled=S.role==='viewer';$('#create').title=instanceOptions.primaryTitle||(S.role==='viewer'?'Viewer chỉ xem dữ liệu':'Mở trang chi tiết để tạo phiếu');}
function offsets(){let left=0;const map=new Map();allColumns().forEach(c=>{if(c.pinned){map.set(c.key,left);left+=c.width;}});return map;}
function headerCell(c,off){const fixed=c.pinned?' pinned':c.right?' right-pinned':'';const st=c.pinned?`left:${off.get(c.key)}px;`:c.right?'right:0;':'';if(c.key==='_select')return `<th class="row-check pinned" style="left:0" scope="col"><input type="checkbox" id="select-all" aria-label="Chọn tất cả bản ghi đang hiển thị"></th>`;if(c.key==='_actions')return `<th class="right-pinned" style="right:0" scope="col"><span class="sr-only">Thao tác</span></th>`;
 const sort=S.config.sorts.findIndex(s=>s.field===c.key);
 return `<th scope="col" data-key="${c.key}" class="${fixed}${S.selectedColumns.has(c.key)?' column-selected':''}" style="${st}" aria-selected="${S.selectedColumns.has(c.key)}" aria-sort="${sort>=0?(S.config.sorts[sort].dir==='asc'?'ascending':'descending'):'none'}"><div class="th-content" draggable="${movableColumn(c.key)}" tabindex="0" data-drag-column="${c.key}" title="${esc(c.label)} · Click chọn cột · Shift+Click chọn dải · Kéo để đổi thứ tự"><span class="column-title">${esc(c.label)}</span>${c.pinned?icon('pin','pin-icon'):''}${filterLeaves().some(f=>f.field===c.key)?'<span class="header-filter-indicator" title="Cột đang có bộ lọc" aria-label="Cột đang có bộ lọc"></span>':''}${sort>=0?`<small>${sort+1}${S.config.sorts[sort].dir==='asc'?'↑':'↓'}</small>`:''}<button class="column-action" draggable="false" data-popup-trigger data-column-menu="${c.key}" aria-haspopup="dialog" aria-expanded="false" aria-label="Cài đặt cột ${esc(c.label)}">${icon('down')}</button></div>${resizableColumn(c.key)?`<div class="resize-handle" data-resize="${c.key}" title="Kéo đổi độ rộng · Nhấp đúp tự khớp"></div>`:''}</th>`;
}
function renderHeader(){for(const key of S.selectedColumns)if(!field(key))S.selectedColumns.delete(key);if(!field(S.columnAnchor))S.columnAnchor=null;const all=allColumns(),cols=visibleColumnWindow(),off=offsets(),w=all.reduce((s,c)=>s+c.width,0);$('#data-table').style.width=w+'px';$('#colgroup').innerHTML=all.map(c=>`<col data-col="${c.key}" style="width:${c.width}px">`).join('');const head=$('#head-row');if(dragKey&&virtualColumnMode){const keys=cols.map(c=>c.key);for(const node of [...head.children]){const key=node.dataset.key||(node.classList.contains('row-check')?'_select':'_actions');if(!keys.includes(key))node.remove();}cols.forEach((c,index)=>{let node=[...head.children].find(node=>(node.dataset.key||(node.classList.contains('row-check')?'_select':'_actions'))===c.key);if(!node){const template=document.createElement('template');template.innerHTML='<table><thead><tr>'+headerCell(c,off)+'</tr></thead></table>';node=template.content.querySelector('th');}if(head.children[index]!==node)head.insertBefore(node,head.children[index]||null);});}else head.innerHTML=cols.map(c=>headerCell(c,off)).join('');headerWindowSignature=virtualColumnMode+':'+cols.map(c=>c.key).join(',');lastColumnWindow=cols.map(c=>c.key);gridTracks();placeVirtualCells();syncCheckAll();positionColumnMenu();document.dispatchEvent(new window.Event('sevago:grid-geometry'));positionExpandedCell();}
function marked(v){const a=text(v);if(!S.query)return esc(a);const plan=searchPlan();if(plan.highlights.has(a))return plan.highlights.get(a);const lower=foldSearch(a),ranges=S.searchValues.length?plan.match(lower,true):(()=>{const result=[],q=plan.terms[0];let i=lower.indexOf(q);while(i>=0){result.push([i,i+q.length]);i=lower.indexOf(q,i+q.length);}return result;})();ranges.sort((x,y)=>x[0]-y[0]||y[1]-x[1]);const merged=[];for(const range of ranges){const last=merged.at(-1);if(last&&range[0]<=last[1])last[1]=Math.max(last[1],range[1]);else merged.push(range.slice());}let out='',pos=0;for(const [start,end]of merged){out+=esc(a.slice(pos,start))+'<mark>'+esc(a.slice(start,end))+'</mark>';pos=end;}out+=esc(a.slice(pos));if(plan.highlights.size<1000)plan.highlights.set(a,out);return out;}

function display(r,c){let v=value(r,c.key),t=c.type;const markCell=v=>S.searchValues.length&&!S.searchMatches.get(r.id)?.has(c.key)?esc(text(v)):marked(v);const rendered=instanceOptions.renderCell?.(r,c,{value:v,marked:markCell,esc,icon});if(rendered!=null)return rendered;const state=S.mode==='gallery'?value(r,'cellState'):'Default';
 if(c.key.startsWith('g_')&&state==='Empty')v='';
 const isEmpty=v==null||v===''||(Array.isArray(v)&&v.length===0);
 if(c.key.startsWith('g_')&&state==='Loading')return '<span class="skeleton" aria-label="Đang tải"></span>';
 if(c.key.startsWith('g_')&&state==='Error'&&['text','number','formula'].includes(t))return `<span class="error-text">${icon('alert')}<span class="clip">Giá trị không hợp lệ</span></span>`;
 if(isEmpty)return '<span class="empty-cell" aria-label="Trống">—</span>';
 const content=markCell(v),chip=(s,cl='')=>`<span class="cell-chip ${cl}">${s}</span>`;
 let html='';
 switch(t){
 case'text':html=c.key===(instanceOptions.primaryKey||'maOrder')?`<button class="record-link clip" data-open-record="${esc(r.id)}">${content}</button>`:`<span class="clip">${content}</span>`;break;
 case'longtext':html=`<span class="clip long-text">${content}</span>`;break;
 case'number':html=`<span class="numeric">${markCell(fmt(v))}</span>`;break;
 case'currency':html=`<span class="numeric currency">${markCell(fmt(v))}<small> ₫</small></span>`;break;
 case'select':html=chip(content,/huỷ|lỗi/i.test(v)?'red':/hoàn|đã|18K/i.test(v)?'green':/đang|Sales/i.test(v)?'blue':'neutral');break;
 case'multiselect':{const tags=Array.isArray(v)?v:[v];html=`<button class="multi-tags" data-adaptive-tags data-preview="tags">${tags.map(tag=>`<span class="cell-chip clip">${markCell(tag)}</span>`).join('')}<span class="tag-count" hidden></span></button>`;break;}
 case'person':case'createdby':case'modifiedby':html=SEVAGO_PERSON.render(v,{esc,marked:markCell,icon,type:t});break;
 case'group':html=`${icon('group')}${chip(content,'blue')}`;break;
 case'date':case'datetime':case'createdtime':case'modifiedtime':{const str=text(v),d=str.slice(0,10).split('-').reverse().join('-');html=`${icon(t==='date'?'calendar':'clock','muted')}<span class="clip">${markCell(d+(t==='date'?'':' '+str.slice(11,16)))}</span>`;break;}
 case'checkbox':html=`<span class="readonly-check ${v?'checked':''}" role="checkbox" aria-checked="${Boolean(v)}" aria-readonly="true" title="Chỉ xem">${v?icon('check'):''}</span>`;break;
 case'image':html=`<button class="image-cell" data-preview="image" aria-label="Xem ảnh"><img src="${esc(v)}" alt="Ảnh trang sức" width="28" height="28"></button>`;break;
 case'images':html=`<button class="image-cell" data-preview="images" aria-label="Xem ${v.length} ảnh">${v.slice(0,2).map(src=>`<img src="${esc(src)}" alt="Trang sức" width="28" height="28">`).join('')}<span class="tag-count">+${v.length-2}</span></button>`;break;
 case'attachment':html=`<button class="cell-link clip" data-preview="file">${icon('file')}<span class="clip">${content}</span></button>`;break;
 case'url':case'email':case'phone':html=`<button class="cell-link clip" data-preview="${t}">${icon(typeIcon[t])}<span class="clip">${content}</span></button>`;break;
 case'barcode':case'qrcode':html=`<span class="barcode-cell"><button data-preview="barcode" aria-label="Xem mã vạch" title="Xem mã vạch">${icon('barcode')}</button><code class="clip">${content}</code><button class="barcode-preview-action" data-preview="barcode" aria-label="Xem mã vạch" title="Xem mã vạch">${icon('external')}</button></span>`;break;
 case'formula':html=`<span class="formula-symbol">ƒx</span><span class="numeric">${markCell(fmt(v))}</span>`;break;
 case'lookup':html=`${icon('search','muted')}<span class="lookup clip">${content}</span>`;break;
 case'relation':case'oneway':case'twoway':html=`<button class="cell-link clip" data-preview="relation">${icon(typeIcon[t])}<span class="clip">${content}</span></button>`;break;
 case'progress':html=`<span class="progress" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%"></i></span><small>${v}%</small>`;break;
 case'rating':html=`<span class="rating" aria-label="${v} trên 5">${Array.from({length:5},(_,i)=>icon('star',i<v?'filled':'')).join('')}</span>`;break;
 case'location':html=`<button class="cell-link clip" data-preview="location">${icon('location')}<span class="clip">${content}</span></button>`;break;
 case'signature':html=`${icon('edit','muted')}<span class="signature clip">${content}</span>`;break;
 case'flow':html=`${icon('flow')}${chip(content,'green')}`;break;
 case'button':html=`<button class="cell-action" data-open-record="${esc(r.id)}">${icon('external')}Chi tiết</button>`;break;
 case'numbering':html=`<code class="clip">${content}</code>`;break;
 default:html=`<span class="clip">${content}</span>`;
 }
 if((state==='Locked'||r.locked)&&c.key!=='maOrder')html=icon('lock','locked-icon')+html;
 return html;
}
// Measure real rendered chip geometry, independent of stored/base column widths.
// Cached per mounted button; virtualization bounds the amount of work and memory.
let adaptiveTagMetrics=new WeakMap();
function fitMultiTags(){
 const buttons=$$('#body-rows [data-adaptive-tags]');if(!buttons.length)return;
 // Read natural widths in one batch before applying any visibility changes.
 const measurements=buttons.map(button=>{
  let metrics=adaptiveTagMetrics.get(button);
  if(!metrics){metrics={widths:[...button.querySelectorAll('.cell-chip')].map(chip=>chip.getBoundingClientRect().width),badges:new Map()};adaptiveTagMetrics.set(button,metrics);}
  return {button,metrics,width:button.clientWidth,gap:parseFloat(window.getComputedStyle(button).columnGap)||0};
 });
 // One off-flow probe uses the very same Badge class/font, never a character estimate.
 const probe=document.createElement('span');probe.className='tag-count adaptive-tag-measure';document.body.append(probe);
 for(const {button,metrics,width,gap}of measurements){
  if(width<=0)continue;
  const chips=[...button.querySelectorAll('.cell-chip')],badge=button.querySelector('.tag-count'),total=chips.length;
  const sums=[0];metrics.widths.forEach(w=>sums.push(sums.at(-1)+w));
  const badgeWidth=n=>{if(!metrics.badges.has(n)){probe.textContent='+'+n;metrics.badges.set(n,probe.getBoundingClientRect().width);}return metrics.badges.get(n);};
  let visible=total,limit=null;
  if(sums[total]+Math.max(0,total-1)*gap>width){
   visible=0;
   for(let count=total-1;count>=1;count--){if(sums[count]+count*gap+badgeWidth(total-count)<=width){visible=count;break;}}
   // A long first tag may truncate, but must reserve the actual remaining badge.
   if(!visible){const available=width-(total>1?badgeWidth(total-1)+gap:0),style=window.getComputedStyle(chips[0]),inset=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth);
    if(available>inset+1){visible=1;limit=available;}}
  }
  chips.forEach((chip,index)=>{chip.hidden=index>=visible;chip.style.width=index===0&&limit!==null?limit+'px':'';});
  const hidden=total-visible;badge.hidden=hidden===0;badge.textContent=hidden?'+'+hidden:'';
  button.dataset.hiddenTags=String(hidden);button.dataset.truncated=String(limit!==null);
 }
 probe.remove();
}
document.addEventListener('sevago:grid-geometry',fitMultiTags);
document.fonts?.ready.then(()=>{adaptiveTagMetrics=new WeakMap();for(const chip of $$('#body-rows [data-adaptive-tags] .cell-chip')){chip.hidden=false;chip.style.width='';}fitMultiTags();positionExpandedCell();});
let lastWindow='',raf=0;
function renderRows(force=false){
 const scroll=$('#table-scroll');const viewport=scroll.clientHeight;const start=Math.max(0,Math.floor(Math.max(0,scroll.scrollTop-H.head)/H.row)-7),end=Math.min(S.flat.length,start+Math.ceil(viewport/H.row)+16);const cols=visibleColumnWindow(),signature=virtualColumnMode+':'+cols.map(c=>c.key).join(',');if(signature!==headerWindowSignature&&!resize)renderHeader();const off=offsets(),key=`${start}:${end}:${S.version}:${S.state}:${signature}`;
 if(!force&&key===lastWindow)return;lastWindow=key;
 let html=start?`<tr class="spacer" aria-hidden="true"><td colspan="${cols.length}" style="height:${start*H.row}px"></td></tr>`:'';
 for(let i=start;i<end;i++){
  const x=S.flat[i];if(x.kind==='group'){html+=`<tr class="group-row" data-flat="${i}"><td colspan="${cols.length}"><button class="group-toggle" data-toggle-group="${esc(x.key)}" style="padding-left:${x.depth*20+8}px" aria-expanded="${!S.collapsed.has(x.key)}">${icon(S.collapsed.has(x.key)?'right':'down')}<span>${esc(field(x.field)?.label)}: ${esc(x.label)}</span><small title="${x.count} trên trang / ${x.total} sau lọc">${x.count===x.total?x.count:x.count+' / '+x.total} bản ghi</small></button></td></tr>`;continue;}
  if(x.kind==='groupSummary'){html+=`<tr class="group-summary-row" role="row" data-flat="${i}" data-group-summary="${esc(x.key)}">${summaryCellsHTML(cols,summaryGroupResult(x),`Tổng nhóm · ${field(x.field)?.label??''}: ${x.label}`,off)}</tr>`;continue;}
  const r=x.r,sel=S.selected.has(r.id),matchedRules=S.config.rules.filter(rule=>ruleMatches(r,rule));html+=`<tr data-id="${esc(r.id)}" data-flat="${i}" aria-rowindex="${i+2}" class="record-row ${sel?'row-selected':''}" aria-selected="${sel}">`;
  for(const c of cols){const rule=matchedRules.find(rule=>rule.scope==='row'||rule.field===c.key),pin=c.pinned?'pinned':c.right?'right-pinned':'',style=(c.pinned?`left:${off.get(c.key)}px;`:c.right?'right:0;':'')+formattingStyle(rule),conditional=rule?' conditional-cell':'';
   if(c.key==='_select'){html+=`<td class="row-check pinned${conditional}"${formattingAttribute(rule)} style="${style}"><label class="row-select-control"><span class="row-number" aria-hidden="true">${S.recordNumbers.get(r.id)}</span><input type="checkbox" data-select-row="${esc(r.id)}" aria-label="Chọn ${esc(r[instanceOptions.primaryKey||'maOrder'])}" ${sel?'checked':''}></label></td>`;continue;}
   if(c.key==='_actions'){html+=`<td class="right-pinned actions${conditional}"${formattingAttribute(rule)} style="${style}"><button data-open-record="${esc(r.id)}" aria-label="Mở chi tiết ${esc(r[instanceOptions.primaryKey||'maOrder'])}">${icon('external')}</button></td>`;continue;}
   const found=Boolean(S.query&&S.searchMatches.get(r.id)?.has(c.key));const state=S.mode==='gallery'?value(r,'cellState'):r.locked?'Locked':'Read-only';
   html+=`<td role="gridcell" id="cell-${esc(r.id)}-${c.key}" data-key="${c.key}" data-row="${esc(r.id)}" data-state="${esc(state)}" aria-readonly="true" class="data-cell ${pin} ${found?'search-match':''} ${conditional}"${formattingAttribute(rule)} style="${style}"><div class="cell-inner">${display(r,c)}</div></td>`;
  }html+='</tr>';
 }
 if(end<S.flat.length)html+=`<tr class="spacer" aria-hidden="true"><td colspan="${cols.length}" style="height:${(S.flat.length-end)*H.row}px"></td></tr>`;
 $('#body-rows').innerHTML=html;
 $('#data-table').setAttribute('aria-rowcount',S.filtered.length+1+(summaryCfg?1:0));$('#data-table').setAttribute('aria-colcount',allColumns().length);
 const mode=S.state==='normal'&&!S.filtered.length?'empty':S.state;$('#grid-state').hidden=mode==='normal';
 if(mode!=='normal'){$('#grid-state').innerHTML=`${icon(mode==='error'?'alert':mode==='loading'?'refresh':'grid',mode==='loading'?'spin':'')}<strong>${{empty:'Không có bản ghi',error:'Không thể tải dữ liệu',loading:'Đang tải dữ liệu…'}[mode]}</strong><p>${mode==='empty'?'Thử thay đổi bộ lọc hoặc tạo bản ghi mới.':mode==='error'?'Lỗi kết nối mô phỏng. Dữ liệu local vẫn được giữ.':'Đang mô phỏng tải dữ liệu local.'}</p>${mode==='loading'?'':`<button class="btn" data-recover-state>${mode==='empty'?'Xóa bộ lọc':'Thử lại'}</button>`}`;}
 if(['error','loading'].includes(mode))$('#body-rows').innerHTML='';
 renderSummaryRow(cols);
 gridTracks();placeVirtualCells();fitMultiTags();paintSelection();syncCheckAll();positionExpandedCell();
}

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
const summaryNumber=v=>{if(typeof v==='number')return Number.isFinite(v)?v:null;if(typeof v==='string'&&v.trim()!==''&&Number.isFinite(Number(v)))return Number(v);return null;};
function aggregateColumn(rows,key,spec,scope){
 const col=field(key);if(!col||spec.type==='none')return null;
 if(spec.type==='custom'){const out=spec.compute(rows,{key,scope,column:clone(col),value:r=>value(r,key)});return out&&typeof out==='object'&&'value' in out?out:{value:out};}
 const values=rows.map(r=>value(r,key));
 if(spec.type==='count')return {value:values.filter(v=>!summaryEmpty(v)).length};
 if((spec.type==='min'||spec.type==='max')&&dateTypes.has(col.type)){const dated=values.filter(v=>!summaryEmpty(v)&&!Number.isNaN(Date.parse(v)));if(!dated.length)return {value:null};return {value:dated.reduce((a,b)=>(Date.parse(b)<Date.parse(a))===(spec.type==='min')?b:a)};}
 const nums=values.map(summaryNumber).filter(v=>v!==null);
 if(!nums.length)return {value:null};
 if(spec.type==='sum')return {value:nums.reduce((a,b)=>a+b,0)};
 if(spec.type==='avg')return {value:nums.reduce((a,b)=>a+b,0)/nums.length};
 return {value:spec.type==='min'?Math.min(...nums):Math.max(...nums)};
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
   Promise.resolve(pending).then(out=>{if(summaryProvider.key!==key)return;const values=out?.values&&typeof out.values==='object'?out.values:out||{};summaryProvider={key,state:'ready',values,count:Number.isFinite(Number(out?.count))?Number(out.count):null,error:null};renderSummaryRow();},error=>{if(summaryProvider.key!==key)return;summaryProvider={key,state:'error',values:null,count:null,error:String(error?.message||error)};renderSummaryRow();});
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
 if(typeof v==='number'){const n=spec.precision!=null?Number(v).toLocaleString('vi-VN',{maximumFractionDigits:spec.precision,minimumFractionDigits:spec.precision}):fmt(v);return spec.type!=='count'&&col.type==='currency'?`${prefix}<span class="numeric currency">${esc(n)}<small> ₫</small></span>`:`${prefix}<span class="numeric">${esc(n)}</span>`;}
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
function visibleRecordIds(){return S.flat.filter(x=>x.kind==='record').map(x=>x.r.id);}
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
function focusCell(id,key,extend=false){const ids=S.flat.filter(x=>x.kind==='record').map(x=>x.r.id),keys=dataColumns().map(c=>c.key);if(!ids.includes(id)||!keys.includes(key))return;clearColumnSelection();if(extend&&S.range){S.range.end={id,key};}else S.range={start:{id,key},end:{id,key}};S.focus={id,key};$('#table-scroll').setAttribute('aria-activedescendant',`cell-${id}-${key}`);paintSelection();}
function rangeBounds(){if(!S.range)return null;const rows=S.flat.filter(x=>x.kind==='record').map(x=>x.r.id),cols=dataColumns().map(c=>c.key),a=S.range.start,b=S.range.end,ra=rows.indexOf(a.id),rb=rows.indexOf(b.id),ca=cols.indexOf(a.key),cb=cols.indexOf(b.key);if(Math.min(ra,rb,ca,cb)<0)return null;return {rows,cols,r1:Math.min(ra,rb),r2:Math.max(ra,rb),c1:Math.min(ca,cb),c2:Math.max(ca,cb)};}
function paintSelection(){
 const b=rangeBounds(),hit=S.hits[S.hit],active=b?S.range.start:S.focus,copy=S.copied;
 $$('.record-row').forEach(row=>row.classList.toggle('row-active',row.dataset.id===active?.id));
 if(isExpandedPreview()&&(!active||active.id!==S.menu.dataset.sourceRow||active.key!==S.menu.dataset.sourceKey||b&&(b.r1!==b.r2||b.c1!==b.c2)))closePopup();
 $$('th[data-key]',$('#head-row')).forEach(th=>{const selected=S.selectedColumns.has(th.dataset.key);th.classList.toggle('column-selected',selected);th.setAttribute('aria-selected',String(selected));});
 $$('td.data-cell').forEach(td=>{
  const ri=b?.rows.indexOf(td.dataset.row),ci=b?.cols.indexOf(td.dataset.key),selected=b&&ri>=b.r1&&ri<=b.r2&&ci>=b.c1&&ci<=b.c2;
  const columnSelected=S.selectedColumns.has(td.dataset.key);td.classList.toggle('column-selected',columnSelected);
  td.classList.toggle('cell-selected',Boolean(selected));
  td.classList.toggle('cell-focused',Boolean(active&&td.dataset.row===active.id&&td.dataset.key===active.key));
  td.classList.toggle('search-current',Boolean(hit&&hit.id===td.dataset.row&&hit.key===td.dataset.key));
  const cr=copy?.rows.indexOf(td.dataset.row)??-1,cc=copy?.cols.indexOf(td.dataset.key)??-1,copied=cr>=0&&cc>=0;
  td.classList.toggle('cell-copied',copied);
  for(const [edge,on]of Object.entries({top:cr===0,bottom:cr===copy?.rows.length-1,left:cc===0,right:cc===copy?.cols.length-1}))td.classList.toggle('copied-'+edge,copied&&on);
  td.setAttribute('aria-selected',String(Boolean(selected)||columnSelected));
 });
 if(active)$('#table-scroll').setAttribute('aria-activedescendant',`cell-${active.id}-${active.key}`);
 else $('#table-scroll').removeAttribute('aria-activedescendant');
 renderRecordSummary(b);
}
function selectedColumnKeys(){return dataColumns().filter(c=>S.selectedColumns.has(c.key)).map(c=>c.key);}
function rangeSnapshot(){const b=rangeBounds();return b?{rows:b.rows.slice(b.r1,b.r2+1),cols:b.cols.slice(b.c1,b.c2+1)}:null;}
async function copySelectedRange(){if(S.selectedColumns.size){if(S.pageRows.length&&selectedColumnKeys().length)await copyText(selectedText(),{allowEmpty:true});return;}const snapshot=rangeSnapshot();if(snapshot&&await copyText(selectedText())){S.copied=snapshot;paintSelection();}}

function selectedText(){if(S.selectedColumns.size){const keys=selectedColumnKeys();return keys.length?S.pageRows.map(r=>keys.map(key=>raw(r,key).replace(/[\t\n]/g,' ')).join('\t')).join('\n'):'';}const b=rangeBounds();if(!b)return '';return b.rows.slice(b.r1,b.r2+1).map(id=>b.cols.slice(b.c1,b.c2+1).map(k=>raw(recordById(id),k).replace(/[\t\n]/g,' ')).join('\t')).join('\n');}
async function copyText(t,{allowEmpty=false}={}){if(!t&&!allowEmpty)return;try{await navigator.clipboard.writeText(t);toast('Đã sao chép.');return true;}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-10000px';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(ok){toast('Đã sao chép.');return true;}else showDialog('Sao chép nội dung',`<textarea class="copy-fallback" readonly rows="8">${esc(t)}</textarea><p>Chọn nội dung và nhấn Ctrl/Cmd+C.</p>`);}}
function ensureVisible(id,key){let index=S.flat.findIndex(x=>x.kind==='record'&&x.r.id===id);if(index<0&&S.config.groups.length){S.collapsed.clear();compute();index=S.flat.findIndex(x=>x.kind==='record'&&x.r.id===id);}const el=$('#table-scroll');if(index>=0){const top=index*H.row;if(top<el.scrollTop)el.scrollTop=top;else if(top+H.row>el.scrollTop+el.clientHeight-H.head-summaryStickyHeight())el.scrollTop=top+H.row-el.clientHeight+H.head+summaryStickyHeight();}
 const cols=allColumns(),c=cols.find(c=>c.key===key);if(c&&!c.pinned){let x=0;cols.some(col=>{if(col.key===key)return true;x+=col.width;return false;});const frozen=cols.filter(c=>c.pinned).reduce((a,c)=>a+c.width,0);if(x<el.scrollLeft+frozen)el.scrollLeft=Math.max(0,x-frozen);else if(x+c.width>el.scrollLeft+el.clientWidth-46)el.scrollLeft=x+c.width-el.clientWidth+46;}renderRows(true);}
function goSearch(step=1){if(!S.hits.length)return;S.hit=(S.hit+step+S.hits.length)%S.hits.length;const h=S.hits[S.hit],index=S.filtered.findIndex(r=>r.id===h.id);S.page=S.size==='all'?1:Math.floor(index/S.size)+1;S.collapsed.clear();compute();renderRows(true);renderFooter();focusCell(h.id,h.key);ensureVisible(h.id,h.key);searchHits();paintSelection();}
function clearSearch(){S.query='';S.searchValues=[];S.hit=-1;$('#search').value='';refresh();$('#search').blur();}
// One overlay manager. Every panel is clamped to the viewport and outside click/Escape closes it.
let expandedPreviewTimer=0;
function cancelExpandedPreview(){clearTimeout(expandedPreviewTimer);expandedPreviewTimer=0;}
function closePopup(){cancelExpandedPreview();if(S.menu){S.menu.remove();S.menu=null;}hideTooltip();$$('[aria-expanded="true"][data-popup-trigger]').forEach(b=>b.setAttribute('aria-expanded','false'));}
// Resolve the live header on every placement, including sticky and rebuilt headers.
function positionColumnMenu(){
 const el=S.menu,key=el?.dataset.columnKey;if(!key)return;
 const header=$$('th[data-key]',$('#head-row')).find(h=>h.dataset.key===key);
 if(!header){closePopup();return;}
 const b=header.getBoundingClientRect(),grid=$('#table-scroll').getBoundingClientRect(),cols=allColumns(),column=cols.find(c=>c.key===key);
 const pinnedWidth=cols.filter(c=>c.pinned).reduce((sum,c)=>sum+c.width,0);
 const leftEdge=Math.max(8,grid.left+(column?.pinned?0:pinnedWidth));
 const rightEdge=Math.min(window.innerWidth-8,grid.right-cols.filter(c=>c.right).reduce((sum,c)=>sum+c.width,0));
 const left=Math.max(b.left,leftEdge),right=Math.min(b.right,rightEdge);
 if(right<=left||b.bottom<0||b.top>window.innerHeight){closePopup();return;}
 el.style.maxHeight='calc(100vh - 16px)';
 const width=el.offsetWidth,height=el.scrollHeight+2,gap=4;
 let x=left;if(x+width>window.innerWidth-8)x=right-width;
 x=Math.max(8,Math.min(x,window.innerWidth-width-8));
 const below=Math.max(0,window.innerHeight-8-b.bottom-gap),above=Math.max(0,b.top-gap-8);
 const bottom=height<=below||height>above&&below>=above;
 const available=bottom?below:above;
 el.style.maxHeight=Math.min(window.innerHeight-16,available)+'px';
 el.style.left=x+'px';el.style.top=(bottom?b.bottom+gap:Math.max(8,b.top-gap-el.offsetHeight))+'px';
 $('[data-column-menu]',header)?.setAttribute('aria-expanded','true');
}
function placeOverlay(el,anchor){const b=anchor?.getBoundingClientRect?anchor.getBoundingClientRect():{left:anchor?.x||8,bottom:anchor?.y||8,top:anchor?.y||8};el.style.left=Math.max(8,Math.min(b.left,window.innerWidth-el.offsetWidth-8))+'px';let top=b.bottom+5;if(top+el.offsetHeight>window.innerHeight-8)top=Math.max(8,b.top-el.offsetHeight-5);el.style.top=Math.max(8,Math.min(top,window.innerHeight-el.offsetHeight-8))+'px';}
// The expanded cell is a vertical-only overlay, measured inside this table's body.
const expandedPreviewMaxHeight=Math.max(36,Number(instanceOptions.expandedCellPreview?.maxHeight)||240);
function isExpandedPreview(){return Boolean(S.menu?.classList.contains('expanded-cell-preview'));}
function isCellTruncated(td){
 if(!td?.isConnected||!td.matches('.data-cell')||td.dataset.state==='Loading'||td.dataset.state==='Empty')return false;
 const c=field(td.dataset.key),r=recordById(td.dataset.row);if(!c||!r)return false;
 if(['image','images','attachment','checkbox','progress','rating','button'].includes(c.type))return false;
 const v=value(r,c.key);
 if(SEVAGO_PERSON.isType(c.type))return [...td.querySelectorAll('.person-code,.person-name')].some(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1);
 if(c.type==='multiselect'){const tags=td.querySelector('[data-adaptive-tags]');if(tags)return Number(tags.dataset.hiddenTags)>0||tags.dataset.truncated==='true';}
 if(/[\r\n]/.test(text(v))||td.querySelector('.tag-count:not([hidden])'))return true;
 return [...td.querySelectorAll('.clip,.numeric,.cell-chip,code,.record-link')].some(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1))||Boolean($('.cell-inner',td)?.scrollWidth>$('.cell-inner',td)?.clientWidth+1);
}
function expandedCellContent(td){
 const r=recordById(td.dataset.row),c=field(td.dataset.key),v=value(r,c.key),context={value:v,marked,esc,icon,expanded:true};
 const custom=instanceOptions.renderExpandedCell?.(r,c,context)??instanceOptions.renderCell?.(r,c,context);
 if(custom!=null)return custom;
 if(c.type==='multiselect')return `<div class="expanded-cell-values">${(Array.isArray(v)?v:[v]).map(item=>`<span class="cell-chip">${marked(item)}</span>`).join('')}</div>`;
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
function popup(title,content,anchor,init,width=420){closePopup();const el=document.createElement('section');el.className='popover';el.style.width=Math.min(width,window.innerWidth-16)+'px';el.setAttribute('role','dialog');el.setAttribute('aria-label',title);el.innerHTML=`<div class="popover-head"><strong>${esc(title)}</strong><button data-close-pop aria-label="Đóng">${icon('close')}</button></div><div class="popover-content">${content}</div>`;document.body.append(el);S.menu=el;$('[data-close-pop]',el).onclick=closePopup;init?.(el);placeOverlay(el,anchor);return el;}
function menu(title,items,anchor){return popup(title,items.map(it=>it.line?'<hr>':`<button class="menu-option" data-menu="${it.id}" title="${esc(it.title||'')}" ${it.disabled?'disabled':''}>${icon(it.icon||'grid')}<span>${esc(it.label)}</span>${it.note?`<small>${esc(it.note)}</small>`:''}</button>`).join(''),anchor,el=>{el.onclick=e=>{const b=e.target.closest('[data-menu]');if(!b)return;const item=items.find(i=>i.id===b.dataset.menu);closePopup();if(!item?.disabled)item?.run?.();};},280);}
function options(selected='',includeEmpty=false){return (includeEmpty?'<option value="">Không nhóm</option>':'')+fields().map(c=>`<option value="${c.key}" ${c.key===selected?'selected':''}>${esc(c.label)}</option>`).join('');}
function resizeColumn(key,width,{reset=false}={}){const c=configCol(key),definition=field(key);if(!c||!resizableColumn(key))return;const min=Math.max(72,Number(definition.minWidth)||72),max=Math.max(min,Number(definition.maxWidth)||1200);c.width=Math.max(min,Math.min(max,Math.round(width)));c.widthCustomized=!reset;applyWidths();}
function applyWidths(){const cols=allColumns(),off=offsets();$('#data-table').style.width=cols.reduce((a,c)=>a+c.width,0)+'px';$$('#colgroup col').forEach(el=>{const c=cols.find(c=>c.key===el.dataset.col);if(c)el.style.width=c.width+'px';});$$('th[data-key],td[data-key]').forEach(el=>{const c=cols.find(c=>c.key===el.dataset.key);el.classList.toggle('pinned',Boolean(c?.pinned));el.style.left=off.has(el.dataset.key)?off.get(el.dataset.key)+'px':'';const pin=$('.pin-icon',el);if(pin)pin.style.display=c?.pinned?'':'none';});gridTracks();placeVirtualCells();document.dispatchEvent(new window.Event('sevago:grid-geometry'));positionExpandedCell();}
function autoFit(key){const c=field(key);const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font='14px Inter, Arial';let width=ctx.measureText(c.label).width+18+(configCol(key)?.pinned?17:0)+(S.config.sorts.some(s=>s.field===key)?20:0);S.filtered.slice(0,1200).forEach(r=>{width=Math.max(width,ctx.measureText(raw(r,key)).width+36+(SEVAGO_PERSON.isType(c.type)?32+(c.type==='person'?0:19):0));});resizeColumn(key,Math.min(460,width));}
function columnMenu(key,anchor){if(S.menu?.dataset.columnKey===key){closePopup();return;}const c=configCol(key),col=field(key),at=S.config.columns.findIndex(c=>c.key===key);const el=menu(col.label,[
 {id:'asc',label:'Sắp xếp tăng dần',icon:'sort',run:()=>quickSort(key,'asc')},
 {id:'desc',label:'Sắp xếp giảm dần',icon:'sort',run:()=>quickSort(key,'desc')},
 {id:'unsort',label:'Bỏ sắp xếp theo trường này',icon:'sort',disabled:!S.config.sorts.some(s=>s.field===key),run:()=>quickSort(key,null)},
 {id:'quick-filter',label:'Lọc theo '+col.label,icon:'filter',run:()=>filterPanel($('#filter'),key)},
 {line:true},{id:'pin',label:c.pinned?'Bỏ ghim cột':'Ghim cột này',icon:'pin',run:()=>{c.pinned=!c.pinned;configChanged();}},
 {id:'range',label:'Ghim từ đầu đến cột này',icon:'pin',run:()=>{S.config.columns.forEach((x,i)=>x.pinned=i<=at);configChanged();}},
 {id:'unpin',label:'Bỏ ghim tất cả',icon:'pin',run:()=>{S.config.columns.forEach(x=>x.pinned=false);configChanged();}},
 {id:'fit',label:'Tự khớp độ rộng',icon:'columns',run:()=>autoFit(key)},
 {id:'reset',label:'Đặt lại độ rộng cột',icon:'refresh',run:()=>resizeColumn(key,col.width,{reset:true})},
 {id:'hide',label:'Ẩn cột',icon:'eye',disabled:requiredColumn(key)||dataColumns().length===1,run:()=>{c.hidden=true;if(S.searchField===key)S.searchField='all';configChanged();}},
 {id:'left',label:'Di chuyển sang trái',icon:'left',disabled:!movableColumn(key)||at===0,run:()=>{moveConfiguredColumn(key,S.config.columns[at-1].key,false);}},
 {id:'right',label:'Di chuyển sang phải',icon:'right',disabled:!movableColumn(key)||at===S.config.columns.length-1,run:()=>{moveConfiguredColumn(key,S.config.columns[at+1].key,true);}}
 ],anchor);el.dataset.columnKey=key;const heading=$('.popover-head',el);heading.style.minHeight=heading.offsetHeight+'px';$('[data-close-pop]',heading).remove();positionColumnMenu();}
function customize(anchor){popup('Quản lý cột',`<input class="control" id="column-query" placeholder="Tìm tên cột"><p id="column-count" class="muted"></p><div id="column-list"></div><div class="panel-actions"><button class="btn" id="show-columns">Hiện tất cả</button><button class="btn" id="reset-widths">Đặt lại độ rộng</button><button class="btn" id="reset-columns">Khôi phục cấu hình cột</button></div>`,anchor,el=>{
 const render=()=>{$('#column-count',el).textContent=dataColumns().length+' / '+fields().length+' cột đang hiển thị';$('#column-list',el).innerHTML=S.config.columns.filter(c=>field(c.key).label.toLocaleLowerCase('vi').includes($('#column-query',el).value.toLocaleLowerCase('vi'))).map(c=>`<div class="column-option" data-column-option="${c.key}"><button class="panel-drag-handle" draggable="${movableColumn(c.key)}" data-panel-drag="${c.key}" aria-label="Đổi vị trí ${esc(field(c.key).label)}" ${movableColumn(c.key)?'':'disabled title="Cột đã khóa thứ tự"'}>↕</button><label><input type="checkbox" data-show-col="${c.key}" ${requiredColumn(c.key)?'disabled title="Cột bắt buộc"':''} ${!c.hidden?'checked':''}>${icon(typeIcon[field(c.key).type]||'text')}<span class="clip">${esc(field(c.key).label)}</span></label><input type="number" class="column-width" data-width-col="${c.key}" aria-label="Độ rộng ${esc(field(c.key).label)}" value="${c.width}" min="72" max="1200" ${resizableColumn(c.key)?'':'disabled title="Chiều rộng cố định"'}><button data-pin-col="${c.key}" class="${c.pinned?'active':''}" aria-label="Ghim ${esc(field(c.key).label)}">${icon('pin')}</button></div>`).join('');};render();$('#column-query',el).oninput=render;
 el.onchange=e=>{const key=e.target.dataset.showCol||e.target.dataset.widthCol;if(!key)return;const c=configCol(key);if(e.target.dataset.showCol){if(requiredColumn(key))return;if(!e.target.checked&&dataColumns().length===1){e.target.checked=true;return toast('Cần giữ ít nhất một cột hiển thị.');}c.hidden=!e.target.checked;if(c.hidden&&S.searchField===key)S.searchField='all';}else resizeColumn(key,Number(e.target.value)||72);compute();renderHeader();renderRows(true);renderFooter();$('#column-count',el).textContent=dataColumns().length+' / '+fields().length+' cột đang hiển thị';};
 let panelDrag=null;el.addEventListener('dragstart',e=>{const h=e.target.closest('[data-panel-drag]');if(!h||!movableColumn(h.dataset.panelDrag)){e.preventDefault();return;}panelDrag=h.dataset.panelDrag;e.dataTransfer.setData('text/plain',panelDrag);});el.addEventListener('dragover',e=>{if(panelDrag&&e.target.closest('[data-column-option]'))e.preventDefault();});el.addEventListener('drop',e=>{const row=e.target.closest('[data-column-option]');if(!row||!panelDrag)return;e.preventDefault();moveConfiguredColumn(panelDrag,row.dataset.columnOption,e.clientY>row.getBoundingClientRect().top+row.offsetHeight/2);panelDrag=null;render();});el.addEventListener('dragend',()=>panelDrag=null);
 $('#reset-columns',el).onclick=()=>resetTableLayout();
 el.addEventListener('click',e=>{const p=e.target.closest('[data-pin-col]');if(p){configCol(p.dataset.pinCol).pinned=!configCol(p.dataset.pinCol).pinned;renderHeader();renderRows(true);render();}});
 $('#show-columns',el).onclick=()=>{S.config.columns.forEach(c=>c.hidden=false);render();compute();renderHeader();renderRows(true);};$('#reset-widths',el).onclick=()=>{S.config.columns.forEach(c=>{c.width=field(c.key).width;c.widthCustomized=false;});render();applyWidths();};
 },480);}
function positionFilterPanel(){const el=S.menu;if(!el?.dataset.filterPanel)return;const trigger=$('#filter'),b=trigger.getBoundingClientRect(),margin=8,width=Number(el.dataset.preferredWidth)||680;el.style.width=Math.min(width,window.innerWidth-16)+'px';const below=window.innerHeight-margin-b.bottom-5,above=b.top-margin-5,down=below>=Math.min(360,el.scrollHeight)||below>=above;el.style.maxHeight=Math.max(0,down?below:above)+'px';el.style.left=Math.max(margin,Math.min(b.left,window.innerWidth-el.offsetWidth-margin))+'px';el.style.top=(down?b.bottom+5:Math.max(margin,b.top-5-el.offsetHeight))+'px';el.dataset.direction=down?'down':'up';el.positionFilterFieldPicker?.();}
function filterPanel(anchor,quickField=null){
 let draft={filters:clone(S.config.filters),filterGroups:clone(S.config.filterGroups||[])},logic=S.config.logic,pickerPath=null;
 const resolve=path=>path.split('.').reduce((obj,key)=>obj[key],draft),addCondition=key=>{key=key||fields()[0]?.key;return key?{field:key,op:operators(key)[0][0],value:field(key)?.type==='checkbox'?'true':''}:null;};
 function choices(key,selected){const schemaOptions=field(key)?.options,items=schemaOptions?schemaOptions.map(o=>typeof o==='object'?{value:o.value??o.key,label:o.label??o.value??o.key}:{value:o,label:o}):[...new Set(baseRows().flatMap(r=>{const v=value(r,key);return SEVAGO_PERSON.isType(field(key)?.type)?[SEVAGO_PERSON.format(v)]:Array.isArray(v)?v:[v];}).filter(v=>v!==''&&v!=null))].slice(0,500).map(value=>({value,label:value}));for(const value of selected)if(value!==''&&value!=null&&!items.some(o=>String(o.value)===String(value)))items.push({value,label:value});return items;}
 function input(f){if(['empty','notempty'].includes(f.op))return '<span class="condition-value"></span>';const type=field(f.field)?.type;if(f.op==='between')return `<span class="filter-between">${[0,1].map(i=>`<input class="control f-value" data-bound="${i}" aria-label="${i?'Đến':'Từ'}" type="${dateTypes.has(type)?'date':'number'}" value="${esc(Array.isArray(f.value)?f.value[i]:'')}">`).join('')}</span>`;if(type==='checkbox')return `<select class="control f-value" aria-label="Giá trị"><option value="true" ${f.value===true||f.value==='true'?'selected':''}>Có</option><option value="false" ${f.value===false||f.value==='false'?'selected':''}>Không</option></select>`;if(choiceTypes.has(type)&&!['contains','notcontains'].includes(f.op)){const multi=['in','notin'].includes(f.op),selected=Array.isArray(f.value)?f.value:[f.value];return `<select class="control f-value" ${multi?'multiple aria-label="Các giá trị"':'aria-label="Giá trị"'}>${multi?'':'<option value="">Chọn giá trị</option>'}${choices(f.field,selected).map(o=>`<option value="${esc(o.value)}" ${selected.map(String).includes(String(o.value))?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;}return `<input class="control f-value" type="${numericTypes.has(type)?'number':dateTypes.has(type)?'date':'text'}" value="${esc(f.value)}" aria-label="Giá trị">`;}
 const connector=(index,logic,count)=>count>1?`<span class="filter-connector">${index===0?'Nếu':logic==='or'?'Hoặc':'Và'}</span>`:'';
 function condition(f,path,index,parentLogic,count){return `<div class="condition-row ${count<2?'single-condition':''}" data-condition="${index}" data-filter-path="${path}">${connector(index,parentLogic,count)}<select class="control f-field" title="${esc(field(f.field)?.label)}" aria-label="Trường lọc" aria-haspopup="listbox" aria-expanded="false">${options(f.field)}</select><select class="control f-op" aria-label="Toán tử" title="${esc(operators(f.field).find(([v])=>v===f.op)?.[1]||'Chọn toán tử')}">${operators(f.field).map(([v,l])=>`<option value="${v}" ${f.op===v?'selected':''}>${l}</option>`).join('')}</select>${input(f)}<button class="filter-delete" data-remove-filter="${path}" aria-label="Xóa điều kiện" title="Xóa điều kiện">${icon('close')}</button></div>`;}
 function group(g,path,depth,index,parentLogic,count){return `<section class="filter-group" data-group-path="${path}" aria-label="Nhóm điều kiện cấp ${depth}"><div class="filter-group-head">${connector(index,parentLogic,count)}<span>Nhóm · Thỏa mãn</span><select class="control" data-group-logic="${path}" aria-label="Logic nhóm"><option value="and" ${g.logic==='and'?'selected':''}>Tất cả điều kiện</option><option value="or" ${g.logic==='or'?'selected':''}>Một trong các điều kiện</option></select><button class="filter-delete" data-remove-filter="${path}" aria-label="Xóa nhóm" title="Xóa nhóm điều kiện">${icon('close')}</button></div>${g.conditions.map((c,i)=>c.conditions?group(c,path+'.conditions.'+i,depth+1,i,g.logic,g.conditions.length):condition(c,path+'.conditions.'+i,i,g.logic,g.conditions.length)).join('')}<div class="filter-add-actions"><button class="btn filter-ghost" data-add-condition="${path}">${icon('plus')}Thêm điều kiện</button>${depth<2?`<button class="btn filter-ghost secondary-add" data-add-group="${path}">Thêm nhóm</button>`:''}</div></section>`;}
 const el=popup('Lọc bản ghi',`<div class="filter-logic-line" id="filter-logic-line"><span>Thỏa mãn</span><select class="control" id="filter-logic" aria-label="Kết hợp điều kiện"><option value="and">Tất cả điều kiện</option><option value="or">Một trong các điều kiện</option></select></div><div id="filter-rows"></div><div class="filter-add-actions"><button class="btn filter-ghost" id="add-filter">${icon('plus')}Thêm điều kiện</button><button class="btn filter-ghost secondary-add" id="add-filter-group">Thêm nhóm điều kiện</button><button class="btn filter-ghost filter-add-more" id="filter-add-more" aria-label="Thêm tùy chọn điều kiện" title="Thêm nhóm điều kiện" aria-expanded="false">${icon('more')}</button></div><p id="filter-error" role="alert" hidden></p>`,anchor,null,680);
 el.classList.add('advanced-filter');el.dataset.filterPanel='true';$('[data-close-pop]',el).remove();$('.popover-head strong',el).insertAdjacentHTML('afterend','<button type="button" class="filter-help" aria-label="Hướng dẫn lọc bản ghi" title="Kết hợp các điều kiện bằng Tất cả (AND) hoặc Một trong (OR). Mỗi nhóm có logic riêng. Thay đổi chỉ có hiệu lực sau khi Áp dụng.">?</button>');
 el.insertAdjacentHTML('beforeend','<div class="filter-footer"><button class="btn filter-ghost" id="clear-filters">Đặt lại</button><button class="btn filter-ghost" id="cancel-filters">Hủy</button><button class="primary" id="apply-filters">Áp dụng</button></div>');
 function invalidCondition(f){const type=field(f.field)?.type;if(!type||!operators(f.field).some(([op])=>op===f.op))return 'Chọn trường và toán tử hợp lệ.';if(['empty','notempty'].includes(f.op))return '';const vals=['in','notin','between'].includes(f.op)?(Array.isArray(f.value)?f.value:[]):[f.value];if(!vals.length||f.op==='between'&&vals.length!==2||vals.some(v=>v==null||String(v).trim()===''))return 'Nhập đủ giá trị điều kiện.';if(numericTypes.has(type)&&vals.some(v=>!Number.isFinite(Number(v))))return 'Nhập số hợp lệ.';if(dateTypes.has(type)&&vals.some(v=>!validRuleDate(v)))return 'Chọn ngày hợp lệ.';if(f.op==='between'&&(dateTypes.has(type)?Date.parse(vals[0])>Date.parse(vals[1]):Number(vals[0])>Number(vals[1])))return 'Giá trị bắt đầu phải nhỏ hơn hoặc bằng giá trị kết thúc.';return '';}
 function validate(){const walk=items=>{for(const item of items){const error=item.conditions?(!item.conditions.length?'Thêm ít nhất một điều kiện vào nhóm.':walk(item.conditions)):invalidCondition(item);if(error)return error;}return '';},error=walk([...draft.filters,...draft.filterGroups]);$('#apply-filters',el).disabled=Boolean(error);$('#filter-error',el).textContent=error;$('#filter-error',el).hidden=!error;$$('.f-value',el).forEach(input=>input.title=input.tagName==='SELECT'?[...input.selectedOptions].map(o=>o.textContent).join(', '):input.value);return !error;}
 function closeFieldPicker(restore=false){const trigger=$$('.f-field',el).find(select=>select.closest('[data-filter-path]').dataset.filterPath===pickerPath);$('#filter-field-picker',el)?.remove();trigger?.setAttribute('aria-expanded','false');pickerPath=null;if(restore)trigger?.focus();}
 function positionFieldPicker(){const box=$('#filter-field-picker',el);if(!box||!pickerPath)return;const select=$$('.f-field',el).find(select=>select.closest('[data-filter-path]').dataset.filterPath===pickerPath);if(!select){closeFieldPicker();return;}const r=select.getBoundingClientRect(),bounds=el.getBoundingClientRect(),content=$('.popover-content',el).getBoundingClientRect();if(r.bottom<=content.top||r.top>=content.bottom){closeFieldPicker();return;}box.style.width=Math.min(280,window.innerWidth-16)+'px';box.style.left=Math.max(8,Math.min(r.left,window.innerWidth-box.offsetWidth-8))+'px';const below=Math.max(0,Math.min(window.innerHeight-8,bounds.bottom)-r.bottom-4),above=Math.max(0,r.top-Math.max(8,bounds.top)-4),down=below>=Math.min(240,box.scrollHeight)||below>=above;box.style.maxHeight=Math.min(300,down?below:above)+'px';box.style.top=(down?r.bottom+4:Math.max(8,r.top-4-box.offsetHeight))+'px';}
 function openFieldPicker(select){const path=select.closest('[data-filter-path]').dataset.filterPath;if(pickerPath===path){closeFieldPicker(true);return;}closeFieldPicker();pickerPath=path;select.setAttribute('aria-expanded','true');const box=document.createElement('div');box.id='filter-field-picker';box.className='filter-field-picker';box.innerHTML='<input class="control" type="search" id="filter-field-search" placeholder="Tìm trường…" aria-label="Tìm trường"><div id="filter-field-options" role="listbox" aria-label="Trường lọc"></div>';el.append(box);const search=$('#filter-field-search',box);let current=0;
  const paint=()=>{const query=search.value.toLocaleLowerCase('vi'),items=fields().filter(field=>field.label.toLocaleLowerCase('vi').includes(query));current=0;$('#filter-field-options',box).innerHTML=items.map((field,i)=>`<button type="button" role="option" data-filter-field="${esc(field.key)}" aria-selected="${field.key===select.value}" tabindex="${i===0?0:-1}" title="${esc(field.label)}">${esc(field.label)}</button>`).join('')||'<p class="muted">Không tìm thấy trường.</p>';positionFieldPicker();};
  search.oninput=e=>{e.stopPropagation();paint();};box.addEventListener('change',e=>e.stopPropagation());box.addEventListener('click',e=>{const option=e.target.closest('[data-filter-field]');if(!option)return;const key=option.dataset.filterField;select.value=key;closeFieldPicker();select.dispatchEvent(new window.Event('change',{bubbles:true}));const live=$$('.f-field',el).find(s=>s.closest('[data-filter-path]').dataset.filterPath===path);live?.focus();});
  box.addEventListener('keydown',e=>{const buttons=$$('[data-filter-field]',box);if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeFieldPicker(true);}else if(['ArrowDown','ArrowUp'].includes(e.key)&&buttons.length){e.preventDefault();current=Math.max(0,Math.min(buttons.length-1,(e.target===search?(e.key==='ArrowDown'?0:buttons.length-1):buttons.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1))));buttons.forEach((button,i)=>button.tabIndex=i===current?0:-1);buttons[current].focus();}else if(e.key==='Enter'&&e.target===search&&buttons.length){e.preventDefault();buttons[0].click();}});paint();search.focus();
 }
 el.positionFilterFieldPicker=positionFieldPicker;
 function render(){closeFieldPicker();const body=$('#filter-rows',el),scroll=$('.popover-content',el).scrollTop,count=draft.filters.length+draft.filterGroups.length;body.innerHTML=draft.filters.map((f,i)=>condition(f,'filters.'+i,i,logic,count)).join('')+draft.filterGroups.map((g,i)=>group(g,'filterGroups.'+i,1,draft.filters.length+i,logic,count)).join('');if(!body.children.length)body.innerHTML='<p class="filter-empty muted">Chưa có điều kiện lọc.</p>';$('#filter-logic-line',el).hidden=count<2;$('#filter-logic',el).value=logic;$('#add-filter-group',el).hidden=count<2&&!draft.filterGroups.length;$('#filter-add-more',el).hidden=!$('#add-filter-group',el).hidden;$('#add-filter',el).disabled=!fields().length;el.dataset.preferredWidth=draft.filterGroups.length?'720':count>1?'700':count?'680':'640';$('.popover-content',el).scrollTop=scroll;validate();positionFilterPanel();}
 function edit(e){const row=e.target.closest('[data-filter-path]');if(!row)return;const f=resolve(row.dataset.filterPath);if(e.target.matches('.f-field')){f.field=e.target.value;f.op=operators(f.field)[0][0];f.value=field(f.field)?.type==='checkbox'?'true':'';render();}else if(e.target.matches('.f-op')){f.op=e.target.value;f.value=field(f.field)?.type==='checkbox'?'true':'';render();}else if(e.target.matches('.f-value')){if(e.target.dataset.bound!==undefined){if(!Array.isArray(f.value))f.value=['',''];f.value[+e.target.dataset.bound]=e.target.value;}else f.value=e.target.multiple?[...e.target.selectedOptions].map(o=>o.value):e.target.value;}validate();positionFilterPanel();}
 el.oninput=edit;el.onchange=e=>{if(e.target.dataset.groupLogic){resolve(e.target.dataset.groupLogic).logic=e.target.value;render();}else edit(e);};$('#filter-logic',el).onchange=e=>{logic=e.target.value;render();};
 el.addEventListener('pointerdown',e=>{if(e.target.matches('.f-field')&&e.button===0){e.preventDefault();openFieldPicker(e.target);}else if(pickerPath&&!e.target.closest('#filter-field-picker'))closeFieldPicker();});
 el.addEventListener('keydown',e=>{if(e.target.matches('.f-field')&&['Enter',' ','ArrowDown'].includes(e.key)){e.preventDefault();openFieldPicker(e.target);}});
 el.addEventListener('click',e=>{const remove=e.target.closest('[data-remove-filter]'),add=e.target.closest('[data-add-condition]'),groupButton=e.target.closest('[data-add-group]');if(remove){const path=remove.dataset.removeFilter.split('.'),index=+path.pop();resolve(path.join('.')).splice(index,1);render();}if(add){const condition=addCondition();if(condition)resolve(add.dataset.addCondition).conditions.push(condition);render();}if(groupButton){const condition=addCondition();if(condition)resolve(groupButton.dataset.addGroup).conditions.push({logic:'and',conditions:[condition]});render();}});
 $('#add-filter',el).onclick=()=>{const condition=addCondition();if(condition)draft.filters.push(condition);render();};$('#add-filter-group',el).onclick=()=>{const condition=addCondition();if(condition)draft.filterGroups.push({logic:'and',conditions:[condition]});render();};$('#filter-add-more',el).onclick=()=>{$('#add-filter-group',el).hidden=false;$('#filter-add-more',el).hidden=true;$('#add-filter-group',el).focus();};
 $('#clear-filters',el).onclick=()=>{const defaults=defaultTableConfig();draft={filters:clone(defaults.filters||[]),filterGroups:clone(defaults.filterGroups||[])};logic=defaults.logic||'and';render();};$('#cancel-filters',el).onclick=closePopup;
 $('#apply-filters',el).onclick=()=>{if(!validate())return;S.config.filters=draft.filters;S.config.filterGroups=sanitizeGroups(draft.filterGroups);S.config.logic=logic;configChanged();};
 $('.popover-content',el).addEventListener('scroll',()=>closeFieldPicker(),{passive:true});
 if(quickField&&!draft.filters.some(f=>f.field===quickField)){const condition=addCondition(quickField);if(condition)draft.filters.push(condition);}render();if(quickField){const index=draft.filters.findIndex(f=>f.field===quickField);el.querySelector(`[data-filter-path="filters.${index}"] .f-value`)?.focus();}return el;
}
function sortPanel(anchor){let draft=clone(S.config.sorts),sortDrag=null;const el=popup('Sắp xếp nhiều cột',`<div id="sort-rows"></div><button class="btn" id="add-sort">${icon('plus')}Thêm cột sắp xếp</button><hr><div class="panel-actions"><button class="btn" id="reset-sort">Đặt lại</button><button class="primary" id="apply-sort">Áp dụng</button></div>`,anchor,null,620);
 function render(){$('#sort-rows',el).innerHTML=draft.map((sort,i)=>`<div class="sort-row" data-sort-row="${i}"><button draggable="true" data-sort-drag="${i}" aria-label="Đổi ưu tiên sắp xếp ${i+1}" class="panel-drag-handle">↕</button><small>${i+1}</small><select class="control s-field" aria-label="Trường sắp xếp">${fields().map(c=>`<option value="${c.key}" ${c.key===sort.field?'selected':''} ${draft.some((s,n)=>n!==i&&s.field===c.key)?'disabled':''}>${esc(c.label)}</option>`).join('')}</select><select class="control s-dir" aria-label="Chiều sắp xếp"><option value="asc" ${sort.dir==='asc'?'selected':''}>Tăng dần</option><option value="desc" ${sort.dir==='desc'?'selected':''}>Giảm dần</option></select><button data-remove-sort="${i}" aria-label="Xóa sắp xếp">${icon('close')}</button></div>`).join('')||'<p class="muted">Chưa có sắp xếp.</p>';$('#add-sort',el).disabled=draft.length>=fields().length;placeOverlay(el,anchor);}
 el.onchange=e=>{const row=e.target.closest('[data-sort-row]');if(!row)return;const sort=draft[+row.dataset.sortRow];if(e.target.matches('.s-field')){if(draft.some((s,i)=>i!==+row.dataset.sortRow&&s.field===e.target.value))return;sort.field=e.target.value;render();}else if(e.target.matches('.s-dir'))sort.dir=e.target.value;};el.addEventListener('click',e=>{const remove=e.target.closest('[data-remove-sort]');if(remove){draft.splice(+remove.dataset.removeSort,1);render();}});
 el.addEventListener('dragstart',e=>{const h=e.target.closest('[data-sort-drag]');if(!h)return;sortDrag=+h.dataset.sortDrag;e.dataTransfer.setData('text/plain',String(sortDrag));});el.addEventListener('dragover',e=>{if(sortDrag!==null&&e.target.closest('[data-sort-row]'))e.preventDefault();});el.addEventListener('drop',e=>{const row=e.target.closest('[data-sort-row]');if(row&&sortDrag!==null){e.preventDefault();const [sort]=draft.splice(sortDrag,1);draft.splice(+row.dataset.sortRow,0,sort);sortDrag=null;render();}});el.addEventListener('dragend',()=>sortDrag=null);
 $('#add-sort',el).onclick=()=>{const next=fields().find(c=>!draft.some(s=>s.field===c.key));if(next)draft.push({field:next.key,dir:'asc'});render();};$('#reset-sort',el).onclick=()=>{draft=[];render();};$('#apply-sort',el).onclick=()=>{S.config.sorts=draft.filter((s,i,a)=>a.findIndex(x=>x.field===s.field)===i);configChanged();};render();}
function groupPanel(anchor){popup('Nhóm dữ liệu',`<label class="field-label">Cấp 1<select class="control" id="group-first">${options(S.config.groups[0],true)}</select></label><label class="field-label">Cấp 2<select class="control" id="group-second">${options(S.config.groups[1],true)}</select></label><div class="panel-actions"><button class="btn" id="group-expand">Mở tất cả</button><button class="btn" id="group-collapse">Thu tất cả</button><button class="primary" id="group-apply">Áp dụng</button></div>`,anchor,el=>{$('#group-first',el).value=S.config.groups[0]||'';$('#group-second',el).value=S.config.groups[1]||'';$('#group-apply',el).onclick=()=>{const a=$('#group-first',el).value,b=$('#group-second',el).value;S.config.groups=[a,a&&b!==a?b:''].filter(Boolean);configChanged();};$('#group-expand',el).onclick=()=>{S.collapsed.clear();compute();renderRows(true);closePopup();};$('#group-collapse',el).onclick=()=>{S.collapsed.clear();compute();S.flat.filter(x=>x.kind==='group').forEach(x=>S.collapsed.add(x.key));compute();renderRows(true);closePopup();};});}
function searchPanel(anchor){popup('Phạm vi tìm kiếm',`<label class="field-label">Tìm trong cột<select class="control" id="search-field"><option value="all">Tất cả cột hiển thị</option>${dataColumns().filter(c=>field(c.key)?.searchable!==false).map(c=>`<option value="${c.key}" ${c.key===S.searchField?'selected':''}>${esc(c.label)}</option>`).join('')}</select></label><label class="panel-line"><input type="checkbox" id="search-filter-results" ${S.searchFilter?'checked':''}> Lọc kết quả</label><p class="muted">Mặc định chỉ tìm và highlight. Enter: tiếp · Shift+Enter: trước.<br>Tìm trong toàn bộ nguồn đã lọc, gồm các trang đã tải.${instanceOptions.search?.sourceComplete===false?' Nguồn chưa đầy đủ; không kết luận mã không tồn tại.':''}</p>`,anchor,el=>{$('#search-field',el).value=S.searchField;$('#search-field',el).onchange=e=>{S.searchField=e.target.value;S.hit=-1;S.page=1;refresh();if(S.hits.length)goSearch();};$('#search-filter-results',el).onchange=e=>{S.searchFilter=e.target.checked;S.page=1;refresh();};});}
function viewPanel(anchor){const current=viewState.views.find(v=>v.id===activeViewId);menu('Chế độ xem',[
 {id:'view-default',label:'Mặc định hệ thống',icon:'grid',run:()=>applySavedView('default')},
 ...viewState.views.map(v=>({id:v.id,label:v.name+(v.id===viewState.defaultViewId?' · Mặc định cá nhân':''),icon:'person',run:()=>applySavedView(v.id)})),
 {line:true},{id:'view-new',label:'Lưu chế độ xem mới',icon:'plus',run:()=>nameView('new')},
 {id:'view-save',label:'Cập nhật chế độ xem hiện tại',icon:'save',disabled:!current,run:()=>{savePersonalView(current.name,current.id);toast('Đã cập nhật chế độ xem.');}},
 {id:'view-rename',label:'Đổi tên chế độ xem',icon:'edit',disabled:!current,run:()=>nameView('rename')},
 {id:'view-duplicate',label:'Nhân bản chế độ xem',icon:'copy',run:()=>nameView('duplicate')},
 {id:'view-personal-default',label:'Đặt làm mặc định cá nhân',icon:'check',run:()=>{viewState.defaultViewId=activeViewId;persistViews();toast('Đã đặt chế độ xem mặc định cá nhân.');}},
 {id:'view-delete',label:'Xóa chế độ xem cá nhân',icon:'trash',disabled:!current,run:()=>confirmAction('Xóa chế độ xem?','Chỉ xóa cấu hình, không xóa dữ liệu.',()=>{viewState.views=viewState.views.filter(v=>v.id!==activeViewId);if(viewState.defaultViewId===activeViewId)viewState.defaultViewId='default';persistViews();applySavedView('default');})}
 ],anchor);}
function nameView(mode='new'){const current=viewState.views.find(v=>v.id===activeViewId);showDialog(mode==='rename'?'Đổi tên chế độ xem':'Lưu chế độ xem',`<form id="view-form"><label class="field-label">Tên chế độ xem<input class="control" name="name" required maxlength="80" value="${esc(mode==='rename'?current?.name:mode==='duplicate'?currentViewName()+' (bản sao)':'Chế độ xem cá nhân')}"></label><p id="view-error" role="alert"></p><div class="dialog-footer"><button type="button" class="btn" data-close-dialog>Hủy</button><button class="primary" type="submit">Lưu</button></div></form>`,d=>{$('#view-form',d).onsubmit=e=>{e.preventDefault();try{const name=String(new FormData(e.target).get('name')||'').trim().slice(0,80);if(!name)throw Error('Vui lòng nhập tên chế độ xem.');if(mode==='rename'){if(viewState.views.some(v=>v.name===name&&v.id!==current.id))throw Error('Tên chế độ xem đã tồn tại.');current.name=String(name).trim();persistViews();renderToolbar();}else savePersonalView(name);closeDialog();}catch(error){$('#view-error',d).textContent=error.message;}};});}
function showDialog(title,html,init){closePopup();const d=$('#main-dialog');if(d.open)d.close();d.classList.remove('wide-dialog');d.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2><button data-close-dialog aria-label="Đóng">${icon('close')}</button></div><div class="dialog-content">${html}</div>`;d.showModal();d.onclick=e=>{if(e.target.closest('[data-close-dialog]'))closeDialog();if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeDialog();}};init?.(d);return d;}
function closeDialog(){if($('#main-dialog').open)$('#main-dialog').close();hideRecordPage();S.detail=null;}
function hideRecordPage(updateRoute=true){const page=$('#record-detail-page');if(page){page.hidden=true;$('main').classList.remove('detail-open');}if(updateRoute&&location.hash.startsWith('#record='))history.replaceState(null,'',location.pathname+location.search);S.detail=null;}
function showRecordPage(title,html,init,route){closePopup();if($('#main-dialog').open)$('#main-dialog').close();let page=$('#record-detail-page');if(!page){page=document.createElement('section');page.id='record-detail-page';page.className='record-detail-page';page.setAttribute('aria-label','Record Detail Page');$('main').append(page);}page.innerHTML=`<div class="dialog-header"><h2>${esc(title)}</h2><button class="btn" data-close-dialog aria-label="Quay lại bảng">${icon('left')}Quay lại bảng</button></div><div class="dialog-content">${html}</div>`;page.hidden=false;$('main').classList.add('detail-open');page.onclick=e=>{if(e.target.closest('[data-close-dialog]'))closeDialog();};const hash='#record='+encodeURIComponent(route);if(location.hash!==hash)history.pushState({record:route},'',hash);init?.(page);page.scrollTop=0;return page;}
function confirmAction(title,message,run){showDialog(title,`<p>${message}</p><div class="dialog-footer"><button class="btn" data-close-dialog>Hủy</button><button class="primary" id="confirm-action">Xác nhận</button></div>`,d=>{$('#confirm-action',d).onclick=()=>{closeDialog();run();};});}
function plannedOrder(){const rows=[...S.selected].map(recordById).filter(Boolean);const invalid=rows.filter(r=>r.receipt||r.locked||r.ttOrder==='Đã huỷ'||r.ttOrder==='Hoàn thành'||r.ttKeHoach==='Đã lập KH'||!(r.tongSL>0));const allowed=S.role!=='viewer'&&rows.length>0&&invalid.length===0;
 showDialog('Xác nhận tạo Planned Order',`<p>Đã chọn <b>${rows.length}</b> Order · Hợp lệ <b>${rows.length-invalid.length}</b>.</p><p class="muted">Yêu cầu: Order Mới/Đang xử lý, chưa có kế hoạch, số lượng &gt; 0 và không bị khóa. Toàn bộ lựa chọn phải hợp lệ.</p>${invalid.length?`<div class="validation-error">${invalid.slice(0,12).map(r=>esc(r.maOrder)).join(', ')}${invalid.length>12?'…':''}: không đủ điều kiện.</div>`:''}${S.role==='viewer'?'<div class="validation-error">Viewer không được tạo Planned Order.</div>':''}<div class="dialog-footer"><button class="btn" data-close-dialog>Hủy</button><button class="primary" id="confirm-planned" ${allowed?'':'disabled'}>Xác nhận tạo kế hoạch</button></div>`,d=>{$('#confirm-planned',d).onclick=()=>{const current=[...S.selected].map(recordById);if(S.role==='viewer'||current.some(r=>!r||r.receipt||r.locked||['Đã huỷ','Hoàn thành'].includes(r.ttOrder)||r.ttKeHoach==='Đã lập KH'||r.tongSL<=0))return toast('Lựa chọn không còn hợp lệ.');const batch='PO-'+Date.now().toString().slice(-8);current.forEach(r=>{r.ttKeHoach='Đã lập KH';r.plannedOrder=batch;r.local=true;r.modified=new Date().toISOString();});saveRecords();closeDialog();refresh();toast(`Đã tạo ${batch} cho ${current.length} Order · Mô phỏng local.`);};});}
function openDetail(id,isNew=false,kind='order'){if(instanceOptions.onOpenRecord)return instanceOptions.onOpenRecord(recordById(id),{showDialog,esc,icon});const r=isNew?{id:'order-local-'+Date.now(),maOrder:'',orderType:'Sales Order',maKH:'KH-01234',tenKH:'[0000] - SEVAGO',khuVuc:['TP.HCM'],tuoiVang:'18K',maItem:'SP-AU-0012',tenItem:'Nhẫn kim cương',tongSL:1,ngayGH:'2026-12-01T09:30',ttOrder:'Mới',ttKeHoach:'Chưa lập KH',ttSanXuat:'Chưa SX',nguoiTao:'Admin Demo',created:new Date().toISOString(),ghiChu:'',category:0,receipt:kind==='receipt'||S.mode==='receipts'}:recordById(id);if(!r)return;
 if(isNew&&r.receipt){r.ttOrder='Nháp';r.created=new Date().toISOString().slice(0,10);}const allowed=S.role!=='viewer'&&!r.locked&&(S.mode!=='gallery'||isNew),defs=r.receipt?RC_SCHEMA:ERP_SCHEMA;S.detail=r.id;
 const detailTitle=isNew?'Tạo bản ghi tại trang chi tiết':`Chi tiết ${r.maOrder}`;
 showRecordPage(detailTitle,`<p class="detail-meta">${icon('lock')}Table chỉ xem · ${allowed?'Chỉnh sửa tại Detail':'Bản ghi chỉ xem'} · Vai trò ${esc(S.role)}${r.plannedOrder?' · '+esc(r.plannedOrder):''}</p><form id="detail-form"><div class="detail-grid">${defs.map(c=>{let v=value(r,c.key),opts=c.key==='ttOrder'?(r.receipt?['Nháp','Đang tiếp nhận','Đang thực hiện','Hoàn thành','Trả hàng']:orderStates):c.key==='orderType'?['Sales Order','Group Purchase Order']:c.key==='tuoiVang'?['10K','14K','18K','24K']:null;const readonly=!allowed||['ttKeHoach','ttSanXuat','nguoiTao','image'].includes(c.key);let control=readonly?`<div class="detail-value">${esc(text(v))||'—'}</div>`:opts?`<select name="${c.key}" class="control">${opts.map(o=>`<option ${o===v?'selected':''}>${esc(o)}</option>`).join('')}</select>`:c.type==='longtext'?`<textarea class="control" name="${c.key}" rows="3" maxlength="2000">${esc(v)}</textarea>`:`<input class="control" name="${c.key}" value="${esc(Array.isArray(v)?v.join(', '):text(v))}" ${c.key==='maOrder'||c.key==='tenKH'?'required':''} type="${numericTypes.has(c.type)?'number':c.type==='datetime'?'datetime-local':c.type==='date'?'date':'text'}" ${numericTypes.has(c.type)?'min="0" max="1000000" step="1"':''} maxlength="250">`;return `<label class="field-label ${c.type==='longtext'?'wide':''}">${esc(c.label)}${control}</label>`;}).join('')}</div><div class="dialog-footer"><button class="btn" type="button" data-close-dialog>Đóng</button>${allowed?'<button class="primary" type="submit">Lưu tại Detail</button>':''}</div></form>`,d=>{
 $('#detail-form',d).onsubmit=e=>{e.preventDefault();if(S.role==='viewer'||r.locked||(S.mode==='gallery'&&!isNew))return toast('Không được phép sửa bản ghi này.');const data=Object.fromEntries(new FormData(e.target));if(!String(data.maOrder||'').trim()||!String(data.tenKH||'').trim())return toast('Mã và tên/nguồn là bắt buộc.');const all=[...S.records,...S.receipts];if(all.some(x=>x.id!==r.id&&x.maOrder===data.maOrder.trim()))return toast('Mã bản ghi đã tồn tại.');if('tongSL'in data&&(!Number.isInteger(+data.tongSL)||+data.tongSL<0||+data.tongSL>1000000))return toast('Số lượng phải là số nguyên từ 0 đến 1.000.000.');const next={...r,...data,maOrder:data.maOrder.trim(),tenKH:data.tenKH.trim(),local:true,modified:new Date().toISOString()};if('tongSL'in data)next.tongSL=Number(data.tongSL);if('khuVuc'in data)next.khuVuc=data.khuVuc.split(',').map(s=>s.trim()).filter(Boolean);const arr=r.receipt?S.receipts:S.records,idx=arr.findIndex(x=>x.id===r.id);if(idx>=0)arr[idx]=next;else arr.unshift(next);saveRecords();closeDialog();S.page=1;if(isNew&&r.receipt)switchMode('receipts');else refresh();toast('Đã lưu tại Detail · Dữ liệu local.');};
 },isNew?(r.receipt?'new-receipt':'new-order'):r.id);}
let tooltip=null,tooltipTimer;
function hideTooltip(){clearTimeout(tooltipTimer);tooltip?.remove();tooltip=null;}
function tagTooltip(td){hideTooltip();tooltipTimer=setTimeout(()=>{if(S.menu||S.dragging)return;const r=recordById(td.dataset.row),tags=value(r,td.dataset.key);if(!Array.isArray(tags)||!tags.length)return;tooltip=document.createElement('div');tooltip.className='tag-tooltip';tooltip.setAttribute('role','tooltip');tooltip.innerHTML=tags.map(t=>`<div>${esc(t)}</div>`).join('');document.body.append(tooltip);placeOverlay(tooltip,td);},450);}
function attachmentText(r){return `SEVAGO · THÔNG SỐ SẢN PHẨM\nMã Order: ${r.maOrder}\nKhách hàng: ${SEVAGO_PERSON.format(r.tenKH)}\nSản phẩm: ${r.tenItem}\nSố lượng: ${r.tongSL}\nTuổi vàng: ${r.tuoiVang}\nGhi chú: ${r.ghiChu||'Không có'}\n\nTệp mẫu được tạo local để xem trước và tải về.\n`;}
function download(name,body,type='text/plain;charset=utf-8'){const blob=new Blob([body],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function previewCell(td,kind){const r=recordById(td.dataset.row),c=field(td.dataset.key),v=value(r,c.key);if(!r||!c)return;
 if(kind==='barcode'||['barcode','qrcode'].includes(c.type)){globalThis.SEVAGO_BARCODE_PREVIEW.open({value:v,fieldLabel:c.label,config:{format:c.type==='qrcode'?'qrcode':'code128',...instanceOptions.barcode,...c.barcode,...(c.barcodeFormat?{format:c.barcodeFormat}:{})},sourceCell:td});return;}
 if(kind==='tags'){if(isCellTruncated(td))openExpandedCell(td);return;}
 if(kind==='image'||kind==='images'){closePopup();globalThis.SEVAGO_IMAGE_PREVIEW.open({images:v,sourceCell:td,title:'Xem hình ảnh · '+text(r[instanceOptions.primaryKey||'maOrder'])});return;}
 if(kind==='file'){showDialog(text(v),`<pre class="file-preview">${esc(attachmentText(r))}</pre><div class="dialog-footer"><button class="btn" data-close-dialog>Đóng</button><button class="primary" id="download-file">${icon('download')}Tải tệp</button></div>`,d=>$('#download-file',d).onclick=()=>download(text(v),attachmentText(r)));return;}
 if(kind==='relation'){let related=S.records.find(x=>x.maOrder===v);popup(c.label,`<div class="preview-value">${esc(v)}</div><p class="muted">${related?esc(related.tenKH)+' · '+esc(related.tenItem):'Chứng từ liên kết mô phỏng, chỉ xem thông tin.'}</p><button class="btn" id="relation-detail">${icon('external')}${related?'Mở bản ghi liên quan':'Xem Order nguồn'}</button>`,td,el=>$('#relation-detail',el).onclick=()=>openDetail((related||r).id));return;}
 popup(c.label,`<div class="preview-value">${esc(text(v))||'Trống'}</div><div class="preview-footer">${esc(c.type)} · Chỉ xem</div><div class="panel-actions"><button class="btn" id="preview-copy">${icon('copy')}Sao chép</button><button class="btn" id="preview-detail">${icon('external')}Mở Record Detail</button></div>`,td,el=>{$('#preview-copy',el).onclick=()=>copyText(text(v));$('#preview-detail',el).onclick=()=>openDetail(r.id);},440);
}
function positionRuleManager(){const el=S.menu;if(!el?.dataset.ruleManager)return;const trigger=$('#more-tools'),b=trigger.getBoundingClientRect(),margin=8;el.style.width=Math.min(940,window.innerWidth-16)+'px';const below=window.innerHeight-margin-b.bottom-5,above=b.top-margin-5,down=below>=Math.min(420,el.scrollHeight)||below>=above;el.style.maxHeight=Math.max(0,down?below:above)+'px';el.style.left=Math.max(margin,Math.min(b.left,window.innerWidth-el.offsetWidth-margin))+'px';el.style.top=(down?b.bottom+5:Math.max(margin,b.top-5-el.offsetHeight))+'px';el.dataset.direction=down?'down':'up';el.repositionRulePalette?.();}
function rulesPanel(anchor){
 if(S.role!=='admin')return toast('Chỉ Admin cấu hình quy tắc tô màu trong mô phỏng.');
 let draft=normalizeRules(clone(S.config.rules)),dragId=null,paletteId=null;
 const el=popup('Tô màu theo điều kiện','',anchor,null,940);el.classList.add('rule-manager');el.dataset.ruleManager='true';
 $('.popover-head strong',el).insertAdjacentHTML('afterend',`<button class="rule-help" type="button" aria-label="Cách áp dụng quy tắc" title="Quy tắc ở trên được ưu tiên. Mỗi ô sử dụng màu nền của quy tắc phù hợp đầu tiên. Màu chọn ô/dòng được ưu tiên hơn màu điều kiện.">?</button><button class="btn rule-smart" id="rule-smart">Màu thông minh</button>`);
 $('.popover-content',el).innerHTML='<div id="rule-list"></div><button class="btn" id="rule-add">'+icon('plus')+'Thêm điều kiện</button><p id="rule-error" role="alert" hidden></p>';
 el.insertAdjacentHTML('beforeend','<div class="rule-manager-footer"><button class="btn" id="rule-clear">Xóa tất cả</button><button class="btn" id="rule-cancel">Hủy</button><button class="primary" id="rule-save">Áp dụng</button></div>');
 function choices(key,selected){const schemaOptions=field(key)?.options,items=schemaOptions?schemaOptions.map(o=>typeof o==='object'?{value:o.value??o.key,label:o.label??o.value??o.key}:{value:o,label:o}):[...new Set(baseRows().flatMap(r=>{const v=value(r,key);return SEVAGO_PERSON.isType(field(key)?.type)?[SEVAGO_PERSON.format(v)]:Array.isArray(v)?v:[v];}).filter(v=>v!==''&&v!=null))].slice(0,500).map(value=>({value,label:value}));for(const v of selected)if(v!==''&&v!=null&&!items.some(o=>String(o.value)===String(v)))items.push({value:v,label:v});return items;}
 function input(rule){if(['empty','notempty','true','false','overdue'].includes(rule.op))return '<span class="rule-value-slot"></span>';const type=field(rule.field)?.type;if(rule.op==='between')return `<span class="rule-between">${[0,1].map(i=>`<input class="control rule-value" data-bound="${i}" aria-label="${i?'Đến':'Từ'}" type="${dateTypes.has(type)?'date':'number'}" value="${esc(Array.isArray(rule.value)?rule.value[i]:'')}">`).join('')}</span>`;if(type==='checkbox')return `<select class="control rule-value"><option value="true" ${rule.value===true||rule.value==='true'?'selected':''}>Có</option><option value="false" ${rule.value===false||rule.value==='false'?'selected':''}>Không</option></select>`;if(choiceTypes.has(type)&&!['contains','notcontains'].includes(rule.op)){const multi=['in','notin'].includes(rule.op),selected=Array.isArray(rule.value)?rule.value:[rule.value];return `<select class="control rule-value" aria-label="Giá trị" ${multi?'multiple':''}>${multi?'':'<option value="">Chọn giá trị</option>'}${choices(rule.field,selected).map(o=>`<option value="${esc(o.value)}" ${selected.map(String).includes(String(o.value))?'selected':''}>${esc(o.label)}</option>`).join('')}</select>`;}return `<input class="control rule-value" aria-label="Giá trị" type="${numericTypes.has(type)?'number':dateTypes.has(type)?'date':'text'}" value="${esc(rule.value)}">`;}
 function palette(){$$('[data-rule-color]',el).forEach(button=>button.setAttribute('aria-expanded',String(button.dataset.ruleColor===paletteId)));const host=$('#rule-palette',el);host?.remove();if(!paletteId)return;const button=$$('[data-rule-color]',el).find(b=>b.dataset.ruleColor===paletteId),rule=draft.find(r=>r.id===paletteId);if(!button||!rule){paletteId=null;return;}const box=document.createElement('div');box.id='rule-palette';box.className='rule-palette';box.setAttribute('role','group');box.setAttribute('aria-label','Bảng màu điều kiện');box.innerHTML=ruleColors.map(([id,label,color])=>`<button type="button" data-rule-swatch="${id}" title="${label}" aria-label="${label}" aria-pressed="${rule.color===id}" style="--rule-swatch:${color}">${rule.color===id?icon('check'):''}</button>`).join('');el.append(box);const r=button.getBoundingClientRect(),bounds=el.getBoundingClientRect();box.style.left=Math.max(bounds.left+8,Math.min(r.left,bounds.right-box.offsetWidth-8))+'px';box.style.top=(r.bottom+box.offsetHeight+4<bounds.bottom?r.bottom+4:Math.max(bounds.top+4,r.top-box.offsetHeight-4))+'px';}
 el.repositionRulePalette=palette;
 function validate(){const invalid=draft.find(rule=>ruleError(rule));$('#rule-save',el).disabled=Boolean(invalid);const message=$('#rule-error',el);message.hidden=!invalid;message.textContent=invalid?ruleError(invalid):'';}
 function render(){$('#rule-add',el).disabled=!fields().length;$('#rule-add',el).title=fields().length?'':'Table chưa có trường dữ liệu.';$('#rule-smart',el).disabled=!draft.length;$('#rule-smart',el).title=draft.length?'Phân bổ màu trong bản nháp.':'Thêm quy tắc trước khi phân bổ màu.';const scroll=$('.popover-content',el).scrollTop;$('#rule-list',el).innerHTML=draft.map((rule,i)=>`<div class="rule-row" data-rule-id="${esc(rule.id)}"><button type="button" draggable="true" class="panel-drag-handle" data-rule-drag="${esc(rule.id)}" aria-label="Đổi ưu tiên quy tắc ${i+1}">↕</button><button type="button" class="rule-color" data-rule-color="${esc(rule.id)}" aria-label="Màu quy tắc ${i+1}" aria-expanded="${paletteId===rule.id}" style="--rule-swatch:${ruleColor(rule.color)[2]}"><span></span></button><select class="control rule-scope" aria-label="Phạm vi"><option value="cell" ${rule.scope==='cell'?'selected':''}>Ô</option><option value="row" ${rule.scope==='row'?'selected':''}>Dòng</option></select><select class="control rule-field" aria-label="Trường">${options(rule.field)}</select><select class="control rule-op" aria-label="Toán tử">${ruleOperators(rule.field).map(([value,label])=>`<option value="${value}" ${rule.op===value?'selected':''}>${label}</option>`).join('')}</select>${input(rule)}<button type="button" data-rule-remove="${esc(rule.id)}" aria-label="Xóa quy tắc ${i+1}">${icon('close')}</button></div>`).join('')||'<p class="muted rule-empty">Chưa có quy tắc tô màu.</p>';$('.popover-content',el).scrollTop=scroll;validate();positionRuleManager();palette();}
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
function rolePanel(anchor){popup('Vai trò · Mô phỏng frontend',`<p class="muted">Đây là mô phỏng local, không phải phân quyền backend. Table luôn chỉ xem ở mọi vai trò.</p><label class="field-label">Vai trò<select id="role-select" class="control"><option value="viewer">Viewer · Chỉ xem</option><option value="editor">Editor · Sửa tại Detail</option><option value="admin">Admin · Cấu hình và Detail</option></select></label><p class="muted">Mọi vai trò được lưu View cá nhân. Admin được thiết lập quy tắc tô màu. Editor/Admin được tạo Planned Order khi đủ điều kiện.</p>`,anchor,el=>{$('#role-select',el).value=S.role;$('#role-select',el).onchange=e=>{S.role=e.target.value;persist();renderToolbar();renderSelection();};});}
let refreshPromise=null,refreshStatus='idle',refreshError=null;
function refreshData(){if(refreshPromise)return refreshPromise;closePopup();const scroll=$('#table-scroll'),position={top:scroll.scrollTop,left:scroll.scrollLeft,page:S.page};refreshStatus='refreshing';refreshError=null;S.state='loading';renderRows(true);
 refreshPromise=(async()=>{try{const loader=instanceOptions.reloadData||instanceOptions.dataSource;const records=loader?await loader({config:clone(S.config),page:S.page,pageSize:S.size,query:S.query,search:searchSnapshot()}):await Promise.resolve(initialData());if(!Array.isArray(records))throw Error('Data Source phải trả về danh sách bản ghi.');const ids=new Set();for(const record of records){if(record.id==null||ids.has(String(record.id)))throw Error('Bản ghi cần ID ổn định và duy nhất.');ids.add(String(record.id));}
  const next=clone(records);searchCache=null;S.records=next;if(custom)sourceRecords=clone(next);else if(!loader)S.receipts=initialReceipts();for(const id of S.selected)if(!ids.has(String(id)))S.selected.delete(id);if(S.anchorRow&&!ids.has(String(S.anchorRow)))S.anchorRow=null;if(S.focus&&!ids.has(String(S.focus.id))||S.range&&(!ids.has(String(S.range.start.id))||!ids.has(String(S.range.end.id)))){S.focus=null;S.range=null;S.copied=null;}
  S.state='normal';refreshStatus='success';S.lastRefresh=new Date().toISOString();S.version++;refresh();scroll.scrollTop=position.page===S.page?position.top:0;scroll.scrollLeft=position.left;renderRows(true);toast('Đã cập nhật dữ liệu.');return true;
 }catch(error){refreshStatus='error';refreshError=String(error.message||error);S.state=S.records.length?'normal':'error';S.version++;refresh();scroll.scrollTop=position.top;scroll.scrollLeft=position.left;toast('Không thể làm mới: '+refreshError+'. Dữ liệu trước được giữ nguyên.');return false;}finally{refreshPromise=null;}})();return refreshPromise;
}
function moreTools(anchor){const items=[
 {id:'views',label:'Chế độ xem: '+currentViewName(),icon:'grid',run:()=>viewPanel(anchor)},
 {id:'reset-layout',label:'Khôi phục cấu hình bảng',icon:'columns',run:()=>resetTableLayout()},
 {id:'new-order',label:'Tạo Order tại Detail',icon:'plus',disabled:S.role==='viewer',run:()=>openDetail(null,true,'order')},
 {id:'refresh',label:refreshStatus==='refreshing'?'Đang làm mới…':'Làm mới dữ liệu',title:'Cập nhật lần cuối: '+new Date(S.lastRefresh).toLocaleString('vi-VN'),disabled:refreshStatus==='refreshing',icon:'refresh',run:refreshData},
 {id:'status',label:'Lọc trạng thái / ngày tạo',icon:'filter',run:()=>popup('Trạng thái / Ngày tạo',`<label class="field-label">Trạng thái<select id="more-status" class="control"><option value="">Tất cả trạng thái</option>${[...new Set(baseRows().map(r=>r.ttOrder))].map(v=>`<option ${S.config.status===v?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label class="field-label">Ngày tạo<input type="date" id="more-date" class="control" value="${esc(S.config.date)}"></label><div class="panel-actions"><button class="btn" id="more-clear">Xóa</button><button class="primary" id="more-apply">Áp dụng</button></div>`,anchor,el=>{$('#more-apply',el).onclick=()=>{S.config.status=$('#more-status',el).value;S.config.statusChip='';S.config.date=$('#more-date',el).value;configChanged();};$('#more-clear',el).onclick=()=>{S.config.status='';S.config.statusChip='';S.config.date='';configChanged();};})},
 {id:'export',label:'Xuất CSV · Dữ liệu đã lọc',icon:'download',run:()=>{const cols=dataColumns(),quote=s=>'"'+String(s).replace(/"/g,'""')+'"';download('sevago-'+S.mode+'.csv','\uFEFF'+[cols.map(c=>quote(c.label)).join(','),...S.filtered.map(r=>cols.map(c=>{let s=raw(r,c.key);if(/^[=+\-@]/.test(s))s="'"+s;return quote(s);}).join(','))].join('\r\n'),'text/csv;charset=utf-8');}},
 {id:'rules',label:'Tô màu theo điều kiện',icon:'tag',title:S.role!=='admin'?'Chỉ Admin được cấu hình quy tắc trong mô phỏng frontend.':'',disabled:S.role!=='admin',run:()=>rulesPanel(anchor)},
 {id:'permissions',label:'Vai trò và quyền demo',icon:'lock',run:()=>rolePanel(anchor)},
 {id:'states',label:'Trạng thái hiển thị',icon:'eye',run:()=>popup('Trạng thái bảng',`<label class="field-label">Trạng thái<select id="table-state" class="control"><option value="normal">Bình thường</option><option value="empty">Empty · Không dữ liệu</option><option value="loading">Loading · Đang tải</option><option value="error">Error · Lỗi kết nối</option></select></label><p class="muted">Mô phỏng hiển thị, không xóa dữ liệu. Dùng Refresh để trở lại bình thường.</p>`,anchor,el=>{$('#table-state',el).value=S.state;$('#table-state',el).onchange=e=>{S.state=e.target.value;S.version++;compute();renderRows(true);renderFooter();};})},
 {id:'help',label:'Phím tắt và thông tin',icon:'info',run:()=>showDialog('Tương tác Data Grid',`<dl class="help"><dt>Click / Kéo</dt><dd>Focus / chọn vùng cell</dd><dt>Phím mũi tên, Tab</dt><dd>Di chuyển giữa các cell; Shift mở rộng vùng</dd><dt>Ctrl/Cmd+C</dt><dd>Sao chép cell / vùng; dữ liệu dạng TSV</dd><dt>Enter / Double-click</dt><dd>Mở Record Detail</dd><dt>Ctrl/Cmd+F</dt><dd>Tìm toàn bảng đã lọc</dd><dt>Enter / Shift+Enter trong Search</dt><dd>Kết quả tiếp / trước, tự chuyển trang</dd><dt>Esc</dt><dd>Đóng lớp nổi / tìm kiếm / bỏ focus cell</dd></dl><p class="muted">${S.records.length} Order mẫu. Không cập nhật realtime. Lần làm mới: ${esc(new Date(S.lastRefresh).toLocaleString('vi-VN'))}. Phân quyền và nghiệp vụ chỉ mô phỏng trong trình duyệt. Cột ghim vượt bề rộng khả dụng tạm cuộn cùng bảng; cấu hình ghim được giữ khi mở rộng màn hình.</p>`)},
 {id:'reset',label:'Khôi phục chế độ xem mặc định',icon:'refresh',run:resetDefaultView}
 ];const available=items.filter(item=>item.id!=='rules'||instanceOptions.conditionalFormatting?.enabled!==false);menu('Công cụ',instanceOptions.toolIds?available.filter(item=>['views','reset-layout','rules'].includes(item.id)||instanceOptions.toolIds.includes(item.id)):available,anchor);}
// Event delegation: headers, grid and overlays never install per-cell handlers.
let resize=null,dragKey=null,lastPointer=null,autoScrollRaf=0,suppressClick=false;
let headerGesture=null,headerControlGesture=false;const HEADER_DRAG_THRESHOLD=5;
$('#head-row').addEventListener('pointerdown',e=>{
 headerGesture=null;headerControlGesture=Boolean(e.target.closest('[data-column-menu],[data-resize],input'));
 if(e.button!==0||headerControlGesture)return;const header=e.target.closest('th[data-key]');if(!header)return;
 // Focus the isolated document before latching the gesture: the host's blur bridge
 // may dispatch a synthetic release while focus first enters this iframe.
 $('#table-scroll').focus({preventScroll:true});
 headerGesture={key:header.dataset.key,x:e.clientX,y:e.clientY,pointerId:e.pointerId,moved:false};
});
$('#head-row').addEventListener('keydown',e=>{const content=e.target.closest('[data-drag-column]');if(e.target!==content||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopPropagation();selectColumn(content.dataset.dragColumn,e.shiftKey);});
$('#head-row').addEventListener('pointerdown',e=>{const h=e.target.closest('[data-resize]');if(!h)return;e.preventDefault();e.stopPropagation();if(!isExpandedPreview())closePopup();const key=h.dataset.resize;resize={key,x:e.clientX,width:allColumns().find(c=>c.key===key).width};h.setPointerCapture(e.pointerId);document.body.classList.add('resizing');});
$('#head-row').addEventListener('dblclick',e=>{const h=e.target.closest('[data-resize]');if(h){e.preventDefault();autoFit(h.dataset.resize);}});
$('#head-row').addEventListener('click',e=>{const b=e.target.closest('[data-column-menu]');if(b){columnMenu(b.dataset.columnMenu,b.closest('th'));}});
$('#head-row').addEventListener('contextmenu',e=>{const h=e.target.closest('th[data-key]');if(h){e.preventDefault();columnMenu(h.dataset.key,h);}});
let columnDropIndicator=null,columnDragPreview=null,columnDragStyle=null,columnDragPointer=null;
function clearColumnDropIndicator(){columnDropIndicator?.remove();columnDropIndicator=null;}
function finishColumnDrag(){headerGesture=null;headerControlGesture=false;clearColumnDropIndicator();columnDragPreview?.remove();columnDragStyle?.remove();columnDragPreview=null;columnDragStyle=null;columnDragPointer=null;dragKey=null;}
function columnDropTarget(e){const header=e.target.closest?.('th[data-key]');if(!header||!dragKey||header.dataset.key===dragKey)return null;const rect=header.getBoundingClientRect();return {header,rect,after:e.clientX>=rect.left+rect.width/2};}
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
$('#head-row').addEventListener('dragstart',e=>{
 const h=e.target.closest('[data-drag-column]');if(!h||!movableColumn(h.dataset.dragColumn)||resize||headerControlGesture||e.target.closest('[data-column-menu], [data-resize]')){e.preventDefault();return;}
 closePopup();finishColumnDrag();dragKey=h.dataset.dragColumn;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',dragKey);
 columnDragPreview=document.createElement('div');columnDragPreview.className='column-drag-preview';columnDragPreview.textContent=field(dragKey).label;document.body.append(columnDragPreview);e.dataTransfer.setDragImage(columnDragPreview,16,18);
 columnDragStyle=document.createElement('style');columnDragStyle.textContent=`#data-table #head-row th[data-key="${dragKey}"],#data-table #body-rows tr.record-row td.data-cell[data-key="${dragKey}"]{background:var(--cell-selection-bg,#EBF1FF)!important}`;document.head.append(columnDragStyle);
});
$('#head-row').addEventListener('dragover',e=>{if(dragKey){e.preventDefault();e.dataTransfer.dropEffect='move';columnDragPointer={x:e.clientX,y:e.clientY};showColumnDropIndicator(columnDropTarget(e));}});
$('#head-row').addEventListener('drop',e=>{
 const target=columnDropTarget(e);e.preventDefault();
 if(target)moveConfiguredColumn(dragKey,target.header.dataset.key,target.after);
 finishColumnDrag();
});
document.addEventListener('dragover',e=>{if(dragKey){columnDragPointer={x:e.clientX,y:e.clientY};if(!e.target.closest?.('#head-row'))clearColumnDropIndicator();}});
document.addEventListener('drop',finishColumnDrag);
document.addEventListener('dragend',finishColumnDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')finishColumnDrag();});
$('#head-row').addEventListener('dragleave',e=>{if(!e.relatedTarget||!$('#head-row').contains(e.relatedTarget))clearColumnDropIndicator();});
function edgeScroll(){if(!S.dragging||!lastPointer)return;const el=$('#table-scroll'),b=el.getBoundingClientRect(),p=lastPointer;let dx=0,dy=0;if(p.x>b.right-36)dx=18;if(p.x<b.left+50)dx=-18;if(p.y>b.bottom-28)dy=18;if(p.y<b.top+H.head+22)dy=-18;if(dx||dy){el.scrollBy(dx,dy);renderRows();const hit=document.elementFromPoint(Math.max(b.left+48,Math.min(p.x,b.right-50)),Math.max(b.top+H.head+2,Math.min(p.y,b.bottom-2)))?.closest('td.data-cell');if(hit)focusCell(hit.dataset.row,hit.dataset.key,true);}autoScrollRaf=requestAnimationFrame(edgeScroll);}
$('#body-rows').addEventListener('pointerdown',e=>{const td=e.target.closest('td.data-cell');if(!td||e.button!==0||e.target.closest('input'))return;e.preventDefault();closePopup();window.getSelection()?.removeAllRanges();$('#table-scroll').focus({preventScroll:true});S.dragging=true;lastPointer={x:e.clientX,y:e.clientY};S.pointerStart={x:e.clientX,y:e.clientY};focusCell(td.dataset.row,td.dataset.key,e.shiftKey);autoScrollRaf=requestAnimationFrame(edgeScroll);});
$('#body-rows').addEventListener('pointerover',e=>{const td=e.target.closest('td.data-cell');if(!td)return;if(S.dragging){focusCell(td.dataset.row,td.dataset.key,true);return;}if(field(td.dataset.key)?.type==='multiselect')tagTooltip(td);else hideTooltip();});
$('#body-rows').addEventListener('pointerout',e=>{if(!e.relatedTarget?.closest?.('td.data-cell'))hideTooltip();});
let shiftRow=false;
$('#body-rows').addEventListener('click',e=>{
 const cb=e.target.closest('[data-select-row]');if(cb){selectRow(cb.dataset.selectRow,cb.checked,e.shiftKey||shiftRow);return;}
 if(suppressClick){suppressClick=false;return;}
 const group=e.target.closest('[data-toggle-group]');if(group){const key=group.dataset.toggleGroup;S.collapsed.has(key)?S.collapsed.delete(key):S.collapsed.add(key);compute();renderRows(true);syncCheckAll();return;}
 const td=e.target.closest('td.data-cell'),open=e.target.closest('[data-open-record]');
 if(!td){if(open)openDetail(open.dataset.openRecord);return;}
 focusCell(td.dataset.row,td.dataset.key,e.shiftKey);
 // Native double-click keeps its Record Detail action; dragging and Shift selection never expand.
 if(e.detail>1||e.shiftKey)return;
 if(['barcode','qrcode'].includes(field(td.dataset.key)?.type)){if(e.target.closest('[data-preview=barcode]'))previewCell(td,'barcode');return;}
 if(isCellTruncated(td)){scheduleExpandedCell(td);return;}
 if(open){openDetail(open.dataset.openRecord);return;}
 const preview=e.target.closest('[data-preview]');if(preview)previewCell(td,preview.dataset.preview);else if(field(td.dataset.key)?.type==='multiselect')previewCell(td,'tags');
});
$('#body-rows').addEventListener('dblclick',e=>{const td=e.target.closest('td.data-cell');if(td&&!e.target.closest('[data-preview]')){e.preventDefault();cancelExpandedPreview();openDetail(td.dataset.row);}});
$('#body-rows').addEventListener('contextmenu',e=>{const td=e.target.closest('td.data-cell');if(!td)return;e.preventDefault();const bounds=rangeBounds();if(!bounds||!bounds.rows.slice(bounds.r1,bounds.r2+1).includes(td.dataset.row)||!bounds.cols.slice(bounds.c1,bounds.c2+1).includes(td.dataset.key))focusCell(td.dataset.row,td.dataset.key);menu(field(td.dataset.key).label,[{id:'copy',label:'Sao chép cell / vùng',icon:'copy',run:()=>copySelectedRange()},{id:'preview',label:'Xem nội dung đầy đủ',icon:'eye',run:()=>previewCell(td,({multiselect:'tags',attachment:'file',image:'image',images:'images',relation:'relation',oneway:'relation',twoway:'relation'})[field(td.dataset.key).type]||'text')},{id:'detail',label:'Mở Record Detail',icon:'external',run:()=>openDetail(td.dataset.row)}],{x:e.clientX,y:e.clientY});});
$('#head-row').addEventListener('change',e=>{if(e.target.id!=='select-all')return;visibleRecordIds().forEach(id=>e.target.checked?S.selected.add(id):S.selected.delete(id));renderRows(true);renderSelection();renderFooter();});
$('#body-rows').addEventListener('keydown',e=>{if(e.target.matches('[data-select-row]'))shiftRow=e.shiftKey;});
$('#body-rows').addEventListener('pointerdown',e=>{if(e.target.closest('.row-select-control'))shiftRow=e.shiftKey;});
window.addEventListener('pointermove',e=>{if(headerGesture&&Math.hypot(e.clientX-headerGesture.x,e.clientY-headerGesture.y)>=HEADER_DRAG_THRESHOLD)headerGesture.moved=true;if(resize){e.preventDefault();resizeColumn(resize.key,resize.width+e.clientX-resize.x);}if(S.dragging){lastPointer={x:e.clientX,y:e.clientY};if(Math.abs(e.clientX-S.pointerStart.x)>4||Math.abs(e.clientY-S.pointerStart.y)>4)suppressClick=true;}});
window.addEventListener('pointerup',e=>{
 const gesture=headerGesture;headerGesture=null;const header=e.target.closest?.('th[data-key]');
 if(gesture&&!gesture.moved&&!dragKey&&!resize&&!headerControlGesture&&e.button===0&&header?.dataset.key===gesture.key&&!e.target.closest('[data-column-menu],[data-resize],input'))selectColumn(gesture.key,e.shiftKey);
 headerControlGesture=false;const resized=Boolean(resize);resize=null;if(resized&&virtualColumnMode){renderHeader();renderRows(true);}document.body.classList.remove('resizing');S.dragging=false;cancelAnimationFrame(autoScrollRaf);setTimeout(()=>suppressClick=false,0);});
window.addEventListener('pointercancel',()=>{headerGesture=null;headerControlGesture=false;resize=null;document.body.classList.remove('resizing');S.dragging=false;cancelAnimationFrame(autoScrollRaf);});
window.addEventListener('blur',()=>{headerGesture=null;headerControlGesture=false;finishColumnDrag();});
$('#table-scroll').addEventListener('scroll',()=>{cancelExpandedPreview();hideTooltip();positionColumnMenu();updateColumnDrag();if(!raf)raf=requestAnimationFrame(()=>{renderRows();positionExpandedCell();raf=0;});},{passive:true});
$('#table-scroll').addEventListener('copy',e=>{const t=selectedText();if(!t&&!(S.selectedColumns.size&&S.pageRows.length&&selectedColumnKeys().length))return;e.preventDefault();e.clipboardData.setData('text/plain',t);S.copied=S.selectedColumns.size?null:rangeSnapshot();paintSelection();});
$('#table-scroll').addEventListener('paste',e=>{e.preventDefault();toast('Table chỉ xem. Mở Record Detail để chỉnh sửa.');});
$('#table-scroll').addEventListener('keydown',e=>{
 if(moduleSuspended||e.target.closest('input,textarea,select,button,[contenteditable="true"],dialog,[role="dialog"]'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='c'){e.preventDefault();copySelectedRange();return;}
 if(['Delete','Backspace','F2'].includes(e.key)){e.preventDefault();toast('Table chỉ xem. Không sửa hoặc xóa giá trị cell.');return;}
 if(e.key==='Enter'&&S.focus){e.preventDefault();openDetail(S.focus.id);return;}
 // Tab follows the document's native focus order, including leaving the grid.
 if(e.key==='Tab')return;
 const ids=S.flat.filter(x=>x.kind==='record').map(x=>x.r.id),keys=dataColumns().map(c=>c.key);if(!ids.length||!keys.length)return;
 let r=S.focus?ids.indexOf(S.focus.id):0,c=S.focus?keys.indexOf(S.focus.key):0;if(r<0)r=0;if(c<0)c=0;
 const pageStep=Math.max(1,Math.floor(($('#table-scroll').clientHeight-H.head)/H.row)-1),command=e.ctrlKey||e.metaKey;
 if(e.key==='ArrowDown')r++;else if(e.key==='ArrowUp')r--;else if(e.key==='ArrowRight')c++;else if(e.key==='ArrowLeft')c--;
 else if(e.key==='Home'){c=0;if(command)r=0;}else if(e.key==='End'){c=keys.length-1;if(command)r=ids.length-1;}
 else if(e.key==='PageUp')r-=pageStep;else if(e.key==='PageDown')r+=pageStep;else return;
 e.preventDefault();r=Math.max(0,Math.min(ids.length-1,r));c=Math.max(0,Math.min(keys.length-1,c));focusCell(ids[r],keys[c],e.shiftKey);ensureVisible(ids[r],keys[c]);
});
document.addEventListener('keydown',e=>{if(moduleSuspended)return;if(e.key==='Escape'){cancelExpandedPreview();if(S.selectedColumns.size){clearColumnSelection();paintSelection();}if(S.menu){closePopup();return;}if($('#main-dialog').open)return;if($('#record-detail-page')&&!$('#record-detail-page').hidden){hideRecordPage();return;}if(S.query){clearSearch();return;}S.range=null;S.focus=null;S.copied=null;paintSelection();}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&!$('#main-dialog').open&&!$('main').classList.contains('detail-open')){e.preventDefault();if(S.searchValues.length)$('#search-values-chip').focus();else{$('#search').focus();$('#search').select();}}});
document.addEventListener('pointerdown',e=>{cancelExpandedPreview();if(S.menu&&!S.menu.contains(e.target)&&!e.target.closest('[data-popup-trigger]')&&!(isExpandedPreview()&&e.target.closest('[data-resize]')))closePopup();},true);
window.addEventListener('resize',()=>{if(moduleSuspended)return;if(!isExpandedPreview()&&!S.menu?.dataset.ruleManager&&!S.menu?.dataset.filterPanel)closePopup();renderHeader();renderRows(true);positionExpandedCell();positionRuleManager();positionFilterPanel();});
const searchChip=document.createElement('button');searchChip.id='search-values-chip';searchChip.type='button';searchChip.className='search-values-chip';searchChip.hidden=true;searchChip.setAttribute('aria-label','Quản lý giá trị tìm kiếm');$('#search').after(searchChip);searchChip.onclick=e=>{e.preventDefault();multiSearchPanel(searchChip);};
$('.search').addEventListener('paste',e=>{const source=e.clipboardData?.getData('text/plain');if(source==null)return;const values=parseSearchClipboard(source);if(values.length>1||/[\r\n\t,;]/.test(source)){e.preventDefault();applySearchValues(values);}});
$('#search').addEventListener('input',e=>{S.searchValues=[];S.query=e.target.value;S.hit=-1;refresh();if(S.hits.length)goSearch();});
$('#search').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();goSearch(e.shiftKey?-1:1);}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();clearSearch();}});
$('#search-prev').onclick=()=>goSearch(-1);$('#search-next').onclick=()=>goSearch(1);$('#search-close').onclick=clearSearch;$('#search-settings').onclick=e=>searchPanel(e.currentTarget);
$('#filter').onclick=e=>filterPanel(e.currentTarget);$('#sort').onclick=e=>sortPanel(e.currentTarget);$('#group').onclick=e=>groupPanel(e.currentTarget);$('#columns').onclick=e=>customize(e.currentTarget);$('#more-tools').onclick=e=>moreTools(e.currentTarget);
$('#pages').onclick=e=>{const b=e.target.closest('[data-page]');if(b&&!b.disabled){S.page=+b.dataset.page;S.range=null;S.focus=null;$('#table-scroll').scrollTop=0;compute();renderRows(true);renderFooter();syncCheckAll();}};
$('#page-size').onchange=e=>{S.size=e.target.value==='all'?'all':+e.target.value;S.page=1;S.range=null;S.focus=null;$('#table-scroll').scrollTop=0;compute();renderRows(true);renderFooter();};

$('#copy-codes').onclick=()=>copyText([...S.selected].map(id=>recordById(id)?.[instanceOptions.primaryKey||'maOrder']).filter(Boolean).join('\n'));$('#clear-selection').onclick=clearSelection;$('#planned-order').onclick=plannedOrder;
$('#create').onclick=()=>{if(instanceOptions.actions?.primary)return instanceOptions.actions.primary(api);if(S.role!=='viewer')openDetail(null,true,'receipt');};$('#quick-create').onclick=$('#create').onclick;
$('#grid-state').onclick=e=>{if(e.target.closest('[data-recover-state]')){if(refreshStatus==='error'){refreshData();return;}S.state='normal';S.config.filters=[];S.config.status='';S.config.statusChip='';S.config.date='';configChanged();}};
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
 suspend(){globalThis.SEVAGO_IMAGE_PREVIEW?.closeForDocument(document);globalThis.SEVAGO_BARCODE_PREVIEW?.closeForDocument(document);moduleSuspended=true;closePopup();finishColumnDrag();cancelExpandedPreview();S.dragging=false;cancelAnimationFrame(autoScrollRaf);if($('#main-dialog').open)$('#main-dialog').close();},
 resume(){if(!moduleSuspended)return;moduleSuspended=false;renderHeader();renderRows(true);paintSelection();}
});
document.addEventListener('error',event=>{if(event.target?.matches?.('img.person-avatar-photo'))event.target.hidden=true;},true);
const api=Object.freeze({
 root:document,
 suspend:()=>window.SEVAGO_MODULE.suspend(),resume:()=>window.SEVAGO_MODULE.resume(),dismissTransient:()=>window.SEVAGO_MODULE.dismissTransient(),
 snapshot:()=>({...window.SEVAGO.snapshot(),query:S.query,search:searchSnapshot(),range:clone(S.range),scroll:{top:$('#table-scroll').scrollTop,left:$('#table-scroll').scrollLeft}}),
 getRows:()=>clone(S.filtered),getSearchRows:()=>clone(S.query?S.filtered.filter(r=>S.searchMatches.has(r.id)):S.filtered),getSelection:()=>clone([...S.selected].map(recordById).filter(Boolean)),
 setData(records,{resetPage=true,pruneSelection=true}={}){sourceRecords=clone(records);S.records=clone(records);if(pruneSelection){const valid=new Set(records.map(r=>r.id));S.selected.forEach(id=>{if(!valid.has(id))S.selected.delete(id);});}if(resetPage)S.page=1;S.focus=null;S.range=null;S.copied=null;S.version++;refresh();},
 configure(config){S.config=reconcileConfig({...S.config,...clone(config)});configChanged();},
 setDisplayState(state){if(!['normal','empty','loading','error'].includes(state))return;S.state=state;S.version++;refresh();},
 refresh:refreshData,
 getViews:()=>clone({...viewState,activeViewId,identity:viewIdentity}),saveView:savePersonalView,applyView:applySavedView,resetLayout:resetTableLayout,
 clearSelection,showDialog,
 setSummary(config){summaryCfg=normalizeSummary(config,config?.showSummary);summaryCache=null;summaryProvider={key:'',state:'idle',values:null,count:null,error:null};compute();renderRows(true);},
 getSummary(){const result=summaryCfg?summaryResult():null;return clone(summaryCfg?{enabled:true,showSummary:true,scope:summaryCfg.scope,sticky:summaryCfg.sticky,label:summaryCfg.label,groupSubtotals:summaryCfg.groupSubtotals,state:result.state,count:result.count,columns:Object.fromEntries(Object.entries(summaryCfg.columns).map(([k,v])=>[k,v.type])),values:Object.fromEntries(Object.keys(summaryCfg.columns).filter(k=>summaryCfg.columns[k].type!=='none').map(k=>[k,result.values.get(k)?.value??null]))}:{enabled:false,showSummary:false});}
});
// Expose a read-only inspection snapshot for local QA, never mutation APIs.
window.SEVAGO={snapshot:()=>({mode:S.mode,records:S.records.length,filtered:S.filtered.length,selected:[...S.selected],config:clone(S.config),selectedColumns:[...S.selectedColumns],columnAnchor:S.columnAnchor,viewId:activeViewId,viewName:currentViewName(),virtualization:{rows:true,columns:virtualColumnMode,renderedColumns:$('#head-row').querySelectorAll('th[data-key]').length},summary:summaryCfg?{enabled:true,showSummary:true,scope:summaryCfg.scope,sticky:summaryCfg.sticky}:{enabled:false,showSummary:false},refresh:{state:refreshStatus,lastUpdated:S.lastRefresh,error:refreshError},page:S.page,size:S.size,hits:S.hits.length,search:searchSnapshot(),role:S.role,rendered:$$('.record-row').length,focus:clone(S.focus)})};
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
let observedGridWidth=$('#table-scroll').clientWidth;
new ResizeObserver(()=>{if(moduleSuspended)return;cancelExpandedPreview();const width=$('#table-scroll').clientWidth;if(width!==observedGridWidth){observedGridWidth=width;finishColumnDrag();renderHeader();}renderRows(true);positionRuleManager();positionFilterPanel();}).observe($('#table-scroll'));
S.config=reconcileConfig(S.config);loadViews();refresh();
window.addEventListener('popstate',()=>{if(custom)return;if(location.hash.startsWith('#/apps/')&&!location.hash.startsWith('#/apps/recruitment/'))return;if(location.hash.startsWith('#record=')){const id=decodeURIComponent(location.hash.slice(8));if(id==='new-receipt'||id==='new-order')openDetail(null,true,id==='new-receipt'?'receipt':'order');else if(recordById(id))openDetail(id);}else hideRecordPage(false);});
if(!custom&&location.hash.startsWith('#record=')){const id=decodeURIComponent(location.hash.slice(8));if(recordById(id))openDetail(id);}
instanceRoots.set(document,api);
return api;
}
window.SEVAGO_GRID=Object.freeze({version:'1.2',create:createTableInstance});
createTableInstance();
})();
