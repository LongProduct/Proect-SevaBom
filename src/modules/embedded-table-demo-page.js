/* Embedded Table Demo (Component). Every example is SEVAGO_EMBEDDED_TABLE = Embedded Mode of the one
   Table Engine, with the shared Cell Library, Numeric Standard, Image Preview, Form Fields and Master Record.
   Mock data only: no API, business rule, permission model or record of any module is touched.
   Spec: docs/modules/component/embedded-table-demo/PAGE_SPECIFICATION.md */
window.SEVAGO_EMBEDDED_TABLE_DEMO_PAGE=Object.freeze({create({section}){
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const ET=SEVAGO_EMBEDDED_TABLE,F=SEVAGO_FORM_FIELDS,el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const views=[{key:'readonly',label:'Read-only'},{key:'editable',label:'Editable'},{key:'summary',label:'Summary'},{key:'toolbar',label:'Toolbar'},{key:'actions',label:'Row Actions'},{key:'pagination',label:'Pagination'},{key:'product',label:'Product Detail Table'},{key:'product-edit',label:'Product Detail Table – Edit'},{key:'entry',label:'Data Entry Patterns'},{key:'states',label:'UI States'},{key:'overflow',label:'Long Content & Overflow'},{key:'stress',label:'Responsive & Stress Test'}];
 const state={view:'readonly',role:'editor',editRole:'editor'},mounted=new Map(),tables=new Map(),cleanups=[];let disposed=false,record=null,editRecord=null;
 section.dataset.pageId='embedded-table-demo';section.classList.add('sevago-config-page','etd-page');
 const layout=SEVAGO_UI.createDataPage({section,title:'Embedded Table Demo',primaryTabs:{label:'Nhóm Embedded Table Demo',items:views,onChange:key=>show(key)}});
 layout.header?.setScopeSelector?.(el('span','etd-mock','Embedded Mode · Dữ liệu Mock'));
 const body=el('div','etd-body');layout.slot.append(body);
 const dialogs=SEVAGO_RECORD.dialogs();cleanups.push(()=>dialogs.destroy());
 const toast=(text,type='info')=>SEVAGO_TOAST.show(text,{type,owner:section});

 /* Mock media: the repository's embedded product photos, as shared-lifetime Blob URLs. */
 const photos=SEVAGO_PLAYGROUND_IMAGES.map(uri=>{const [h,d]=uri.split(',');return URL.createObjectURL(new Blob([Uint8Array.from(atob(d),c=>c.charCodeAt(0))],{type:h.slice(5,h.indexOf(';'))}));});
 cleanups.push(()=>photos.forEach(u=>URL.revokeObjectURL(u)));
 const VIEW_NAMES=['Mặt chính','Góc nghiêng','Chi tiết đá','Mặt sau','Render 3D'];
 const image=(seed,k)=>({id:'img-'+seed+'-'+k,name:VIEW_NAMES[k%VIEW_NAMES.length]+' '+seed+'.jpg',url:photos[(seed+k)%photos.length],thumbnailUrl:photos[(seed+k)%photos.length],mimeType:'image/jpeg'});
 const broken={id:'img-broken',name:'Ảnh lỗi đường dẫn.jpg',url:'data:image/jpeg;base64,AAAA',thumbnailUrl:'data:image/jpeg;base64,AAAA',mimeType:'image/jpeg'};

 /* Product fixtures: deterministic, long real-looking codes, canonical decimal strings for gold weight. */
 const CATEGORY=[['RING','Nhẫn'],['NECK','Dây chuyền'],['EARR','Bông tai'],['BRAC','Lắc tay'],['PEND','Mặt dây']];
 const PLATING=[['Y','Vàng 18K'],['W','Trắng Rhodium'],['R','Vàng hồng']],STONE=[['CZ','Trắng CZ'],['RB','Đỏ Ruby'],['EM','Xanh Emerald'],['NO','Không đá']];
 const STATUS=[['NEW','Mới tạo','blue'],['DESIGN','Đang thiết kế','amber'],['PROD','Đang sản xuất','blue'],['DONE','Hoàn thành','green'],['HOLD','Tạm dừng','red']];
 const options=list=>list.map(([value,label])=>({value,label}));
 const NOTES=['Giữ nguyên form, tăng độ dày đai thêm 0.2mm.','Đổi đá chủ sang Ruby lab 6ly, giữ ổ chấu 4 chấu theo Drawing REV2; kiểm tra lại độ bóng mặt trong trước khi xi mạ và khắc logo SEVAGO ở mặt trong đai.','','Khách yêu cầu khắc tên “An & Bình” font Script, cao chữ 1.2mm.'];
 function product(i){const [cat]=CATEGORY[i%5],[pl]=PLATING[i%3],[st]=STONE[i%4],imgs=i%7===4?[]:i%6===1?[0,1,2,3,4].map(k=>image(i,k)):i%6===3?[image(i,0),image(i,1)]:[image(i,0)];
  return {id:'P-'+i,code:`SP-${cat}-18K-${String(10240+i*37).padStart(6,'0')}-${pl}${st}`,drawing:`DRW-2026-${cat}-${String(310+i).padStart(4,'0')}-REV${i%3+1}`,category:cat,plating:pl,stone:st,size:cat==='RING'?'Ni '+(8+i%9):cat==='BRAC'?(16+i%3)+' cm':cat==='NECK'?(40+i%3*5)+' cm':null,
   qty:i%9===8?0:1+(i*7)%24,status:STATUS[i%5][0],note:NOTES[i%4],gold:i%11===10?null:i%13===12?'0':(((i*375)%15000)/10000+0.0125).toFixed(4),images:imgs};}
 const products=n=>Array.from({length:n},(_,i)=>product(i));
 const productSchema=[
  {key:'images',label:'Hình ảnh',type:'images',width:132,fixedWidth:true},
  {key:'code',label:'Mã sản phẩm',type:'text',width:250},
  {key:'drawing',label:'Mã Drawing',type:'text',width:210},
  {key:'category',label:'Chủng loại',type:'select',width:130,options:options(CATEGORY)},
  {key:'plating',label:'Màu xi mạ',type:'select',width:140,options:options(PLATING)},
  {key:'stone',label:'Màu đá',type:'select',width:140,options:options(STONE)},
  {key:'size',label:'Size/Ni',type:'text',width:100},
  {key:'qty',label:'SL',type:'number',width:80,numberFormat:{semanticType:'quantity'}},
  {key:'status',label:'Trạng thái SP',type:'select',width:150,options:options(STATUS),tag:{colorMap:Object.fromEntries(STATUS.map(([v,,c])=>[v,c]))}},
  {key:'note',label:'Yêu cầu chỉnh sửa',type:'longtext',width:280},
  {key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}}];
 const productSummary={showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum'}};
 const productDialog=r=>dialogs.ask({title:'Sản phẩm · '+r.code,message:[CATEGORY.find(c=>c[0]===r.category)?.[1],r.size,'SL '+r.qty,'TL vàng '+(r.gold==null?'—':SEVAGO_NUMBER.format(r.gold,{type:'number',numberFormat:{semanticType:'goldWeight'}})+' L')].filter(Boolean).join(' · ')+'. Dữ liệu Mock, chỉ xem.',confirmLabel:'Đóng'});

 /* Material fixtures (Read-only / Summary): STD-NUM-001 semantic types, unit in the header. */
 const MATERIAL=[['VT-AU-9999-001','Vàng 9999 nguyên liệu','Lượng','1.2500','99.99','0','98500000'],['VT-AU-750-014','Hợp kim vàng 18K (75%)','Lượng','2.0450','75','0','71000000'],['VT-AG-925-003','Bạc 925 đúc ổ','Lượng','0.3000','92.5','0','2350000'],['VT-DA-CZ-06','Đá CZ trắng 6ly','Viên',null,null,'120','4500'],['VT-DA-RB-04','Ruby lab 4ly','Viên',null,null,'36','185000'],['VT-HC-RH-01','Dung dịch xi Rhodium','Chai',null,null,'2','6800000']];
 const materials=()=>MATERIAL.map(([code,name,unit,gold,purity,qty,price],i)=>({id:'M-'+i,code,name,unit,gold,purity,qty:qty==null?null:Number(qty),price}));
 const materialSchema=[{key:'code',label:'Mã vật tư',type:'text',width:170},{key:'name',label:'Tên vật tư',type:'text',width:220},{key:'unit',label:'ĐVT',type:'text',width:90},{key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'purity',label:'Tuổi vàng (%)',type:'number',width:130,numberFormat:{semanticType:'goldPurity',percentageScale:'percent'}},{key:'qty',label:'Số lượng',type:'number',width:110,numberFormat:{semanticType:'quantity'}},{key:'price',label:'Đơn giá (VND)',type:'number',width:150,numberFormat:{semanticType:'currencyVND'}}];

 const card=(host,title,hint,id)=>{const c=el('section','etd-card');if(id)c.dataset.etd=id;c.append(el('h2','',title));if(hint)c.append(el('p','etd-hint',hint));host.append(c);return c;};
 // Every table is registered per view so hidden views are suspended and the page destroys them all.
 async function mount(view,key,host,options){const c=await ET.create(host,{moduleId:'component',pageId:'embedded-table-demo',userId:'embedded-demo-user',storageKey:'sevago-embedded-demo-'+key+'-v1',...options,id:'etd-'+key});if(!c)return null;if(disposed){c.destroy();return null;}tables.set(key,{view,controller:c});if(state.view!==view)c.api.suspend();return c;}

 /* 1. Read-only. */
 async function readonly(host){
  const c=card(host,'Read-only · Định mức vật tư','Không Toolbar, không phân trang khi ít dòng, chiều cao ôm nội dung. Copy, xem đầy đủ giá trị, resize cột và Row Action “Xem” là tính năng dùng chung của Table Engine.','readonly');
  await mount('readonly','readonly',c,{title:'Định mức vật tư',schema:materialSchema,primaryKey:'code',data:materials(),rowActions:[{id:'open',label:'Xem'}],onOpenRecord:r=>dialogs.ask({title:'Vật tư · '+r.code,message:r.name+' · ĐVT '+r.unit+'. Dữ liệu Mock, chỉ xem.',confirmLabel:'Đóng'})});
  const d=card(host,'Ngữ cảnh Dialog / Drawer','Cùng Embedded Mode đặt trong Dialog dùng chung (SEVAGO_RECORD.dialogs). Bảng tự đóng và giải phóng khi đóng Dialog.','dialog');
  const open=SEVAGO_RECORD.button('Mở bảng trong Dialog','external');open.dataset.etdOpenDialog='';d.append(open);
  open.onclick=async()=>{let ctl=null;const done=dialogs.ask({title:'Định mức vật tư · Dialog',confirmLabel:'Đóng',content:'<div class="etd-dialog-table" data-etd-dialog-table></div>',init(dialog){ET.create(dialog.querySelector('[data-etd-dialog-table]'),{id:'etd-dialog',storageKey:'sevago-embedded-demo-dialog-v1',schema:materialSchema,primaryKey:'code',data:materials(),embedded:{count:false}}).then(x=>{ctl=x;tables.set('dialog',{view:'readonly',controller:x});});}});await done;ctl?.destroy();tables.delete('dialog');};
 }

 /* 2. Editable: rows edited through the shared Form Fields dialog; validation per row and per table. */
 const lineFields=[{key:'code',label:'Mã sản phẩm',type:'text',required:true,placeholder:'SP-RING-18K-...'},{key:'name',label:'Tên sản phẩm',type:'text',required:true},{key:'qty',label:'Số lượng',type:'quantity',required:true},{key:'gold',label:'TL vàng (L)',type:'goldweight',placeholder:'0.0000'},{key:'note',label:'Yêu cầu chỉnh sửa',type:'textarea'}];
 const lineSchema=[{key:'code',label:'Mã sản phẩm',type:'text',width:230},{key:'name',label:'Tên sản phẩm',type:'text',width:220},{key:'qty',label:'SL',type:'number',width:90,numberFormat:{semanticType:'quantity'}},{key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'note',label:'Yêu cầu chỉnh sửa',type:'longtext',width:260}];
 const lineRows=()=>[{id:'L-1',code:'SP-RING-18K-010240-YCZ',name:'Nhẫn nữ ổ 4 chấu',qty:2,gold:'0.3125',note:'Giữ form chuẩn.'},{id:'L-2',code:'SP-NECK-18K-010277-WRB',name:'Dây chuyền mắt xích',qty:1,gold:'1.0500',note:''},{id:'L-3',code:'SP-EARR-18K-010314-REM',name:'Bông tai giọt nước',qty:4,gold:'0.2000',note:'Khóa bấm, không dùng khóa vặn.'}];
 const lineRules={fields:lineFields,itemLabel:'sản phẩm',addLabel:'Thêm sản phẩm',createRow:()=>({qty:1,gold:null}),
  validateRow:(r,others)=>others.some(o=>String(o.code).trim().toUpperCase()===String(r.code).trim().toUpperCase())?'Mã sản phẩm '+r.code+' đã có trong bảng.':Number(r.qty)<1?'Số lượng phải lớn hơn 0.':'',
  validate:rows=>rows.length?'':'Cần ít nhất 1 sản phẩm.'};
 async function editable(host){
  const c=card(host,'Editable · Danh sách sản phẩm','Thêm / Sửa / Xóa dòng, xóa nhiều dòng đã chọn. Enter hoặc nhấn đúp mở Form sửa (Form Fields dùng chung, kiểm tra chặt số). Mã trùng hoặc SL = 0 bị chặn khi lưu dòng; “Kiểm tra bảng” chạy validate cấp dòng + bảng.','editable');
  const bar=el('div','etd-row'),ro=el('div','etd-switch'),check=SEVAGO_RECORD.button('Kiểm tra bảng','check'),out=el('span','etd-hint');check.dataset.etdValidate='';out.dataset.etdEditableOut='';bar.append(ro,check,out);c.append(bar);
  const host2=el('div');c.append(host2);
  const ctl=await mount('editable','editable',host2,{schema:lineSchema,primaryKey:'code',data:lineRows(),embedded:{title:'Danh sách sản phẩm',editable:{...lineRules,onChange:rows=>{out.textContent=rows.length+' dòng · thay đổi chưa lưu (Mock)';}}}});
  const sw=F.create({element:ro,field:{key:'readonly',label:'Chế độ chỉ xem',type:'switch'},value:false,onChange:v=>ctl?.setReadOnly(v)});cleanups.push(()=>sw.destroy());
  check.onclick=()=>{const ok=ctl.validate();out.textContent=ok?'Hợp lệ: có thể lưu bản ghi.':'Có lỗi: không lưu.';out.className=ok?'etd-ok':'etd-bad';};
 }

 /* 3. Summary: one unit per summed column; mixed-unit columns are never summed. */
 async function summary(host){
  const c=card(host,'Summary · Tổng theo cột cùng đơn vị','Tổng TL vàng (L, 4 số lẻ), Số lượng (số nguyên) và Thành tiền (VND) dùng Summary Row của Engine, cộng số thập phân an toàn. Cột “Định lượng” chứa nhiều đơn vị nên không cấu hình tổng.','summary');
  const rows=materials().map(r=>({...r,amount:r.price==null?null:String(BigInt(r.price)*BigInt(r.qty??1)),measure:r.gold??String(r.qty),measureUnit:r.gold!=null?'L':r.unit}));
  await mount('summary','summary',c,{title:'Chi phí vật tư',schema:[...materialSchema.filter(x=>x.key!=='purity'),{key:'measure',label:'Định lượng',type:'text',width:120},{key:'measureUnit',label:'ĐV định lượng',type:'text',width:130},{key:'amount',label:'Thành tiền (VND)',type:'number',width:170,numberFormat:{semanticType:'currencyVND'}}],primaryKey:'code',data:rows,summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{gold:'sum',qty:'sum',amount:'sum'}}});
 }

 /* 4. Toolbar: off by default; on by configuration (search, filter, sort, group, columns, refresh, more). */
 const FEATURE_ROWS=[['Row Selection / Select All / Multi-select','Tắt','Tắt','Tắt','embedded.selection'],['Selected Highlight · Bulk Action Toolbar · Counter · Bulk Copy','Tắt','Tắt','Tắt','embedded.selection (+ selection.actions)'],['STT','Bật','Bật','Bật','Engine (luôn có)'],['Search','Tắt','Tắt','Tắt','embedded.toolbar.features.search'],['Filter / Advanced Filter','Tắt','Tắt','Tắt','embedded.toolbar.features.filter'],['Sorting','Tắt','Tắt','Tắt','embedded.toolbar.features.sort'],['Group By','Tắt','Tắt','Tắt','embedded.toolbar.features.group'],['Saved Views','Tắt','Tắt','Tắt','embedded.toolbar.features.views'],['Column Settings · menu cột · Pin Column Control','Tắt','Tắt','Tắt','embedded.toolbar.features.columns / embedded.headerMenu'],['Pagination','Tắt (cuộn trong maxHeight)','Tắt (cuộn trong maxHeight)','Tắt (cuộn trong maxHeight)','embedded.pagination'],['Refresh','Tắt','Tắt','Tắt','embedded.toolbar.features.refresh'],['Export','Tắt','Tắt','Tắt','embedded.toolbar.features.export'],
  ['Add Row / Lookup & Add / Barcode / Drawer','Theo entryMode','Theo entryMode','—','editable.entryMode + canCreate'],['Inline Editing','Theo entryMode','Theo entryMode','—','editable.entryMode / inline'],['Delete Row','Bật nếu có quyền','Bật nếu có quyền','—','editable.canDelete'],['Import','Tắt','Tắt','—','editable.allowImport'],['Copy Cell · Full Content / Image Preview','Bật','Bật','Bật','Engine (luôn có)'],['Paste','Tắt','Tắt','—','editable.allowPaste'],['Validation','Bật','Bật','—','fields + validateRow + validate'],['Summary Row','Theo cấu hình','Theo cấu hình','Theo cấu hình','summary']].map(([feature,create,edit,view,config],i)=>({id:'F-'+i,feature,create,edit,view,config}));
 async function toolbar(host){
  const ref=card(host,'Default Configuration theo ngữ cảnh','Embedded Table không phải Advanced Data Table thu nhỏ: không kế thừa mặc định chọn dòng, thao tác hàng loạt, toolbar, menu cột hay phân trang. embedded.context = create | edit | readonly (tự suy ra: có editable và không readOnly → edit). Mọi tính năng ở cột “Bật bằng” là tùy chọn, chỉ bật khi có yêu cầu nghiệp vụ.','toolbar-defaults');
  await mount('toolbar','toolbar-defaults',ref,{title:'Cấu hình mặc định',schema:[{key:'feature',label:'Tính năng',type:'text',width:220},{key:'create',label:'Create',type:'text',width:190},{key:'edit',label:'Edit',type:'text',width:190},{key:'view',label:'Read-only',type:'text',width:150},{key:'config',label:'Bật bằng',type:'text',width:320}],primaryKey:'feature',data:FEATURE_ROWS,embedded:{count:false,pagination:false,maxHeight:null}});
  const d=card(host,'Default · Create / Edit','Bảng nhập 30 dòng với cấu hình mặc định: không checkbox chọn dòng, không Search / Filter / Sort / Group / menu cột / ghim cột / phân trang; cuộn trong Table Container (maxHeight 560 mặc định, ở đây 320). Chỉ có Add Row, Inline Editing, Delete, Validation, Summary.','toolbar-default-edit');
  await mount('toolbar','toolbar-default-edit',d,{schema:lineSchema,primaryKey:'code',data:Array.from({length:30},(_,i)=>({id:'TD-'+i,code:product(i).code,name:'Sản phẩm '+(i+1),qty:1+i%5,gold:product(i).gold,note:''})),summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum'}},embedded:{title:'Danh sách sản phẩm',maxHeight:320,editable:{...lineRules,entryMode:'inline',rowEditor:'dialog'}}});
  const a=card(host,'Optional · Toolbar đầy đủ','embedded.toolbar = true: Search, Filter, Sort, Group, Column Settings (+ menu cột), Refresh, More. Saved Views và Export vẫn tắt (bật bằng features khi nghiệp vụ yêu cầu).','toolbar-full');
  await mount('toolbar','toolbar-full',a,{title:'Sản phẩm trong đơn',schema:productSchema,primaryKey:'code',data:products(40),searchPlaceholder:'Tìm mã sản phẩm, Drawing...',reloadData:async()=>{await new Promise(r=>setTimeout(r,400));return products(40);},embedded:{toolbar:true}});
  const b=card(host,'Optional · chỉ Search','embedded.toolbar = {features:{filter:false, sort:false, group:false, columns:false, more:false, refresh:false}}: chỉ ô tìm kiếm, không menu cột.','toolbar-search');
  await mount('toolbar','toolbar-search',b,{title:'Định mức vật tư',schema:materialSchema,primaryKey:'code',data:materials(),searchPlaceholder:'Tìm vật tư...',embedded:{toolbar:{features:{filter:false,sort:false,group:false,columns:false,more:false,refresh:false}}}});
 }

 /* 5. Row actions with permissions: rules read the demo role and the row status. */
 async function actions(host){
  const c=card(host,'Row Actions · Quyền theo vai trò và trạng thái dòng','Xem luôn hiển thị; Sửa / Xóa chỉ với vai trò Editor; Xóa bị khóa khi sản phẩm Hoàn thành. 3+ thao tác: 1 icon + menu More. Thao tác nguy hiểm luôn nằm cuối.','actions');
  const bar=el('div','etd-row etd-role');c.append(bar);const host2=el('div');c.append(host2);
  const items=[{id:'open',label:'Xem'},{id:'edit',label:'Sửa',icon:'edit',visible:()=>state.role==='editor',run:r=>toast('Mock: mở Form sửa '+r.code+'.')},{id:'copy',label:'Sao chép mã',icon:'copy',run:r=>{navigator.clipboard?.writeText(r.code).catch(()=>{});toast('Đã sao chép '+r.code+'.','success');}},{id:'delete',label:'Xóa',icon:'delete',destructive:true,visible:()=>state.role==='editor',disabled:r=>r.status==='DONE'?'Sản phẩm đã hoàn thành':false,run:r=>toast('Mock: yêu cầu xác nhận xóa '+r.code+'.')}];
  const ctl=await mount('actions','actions',host2,{title:'Sản phẩm',schema:productSchema,primaryKey:'code',data:products(8),rowActions:{items,maxPrimary:1},onOpenRecord:productDialog});
  const role=F.create({element:bar,field:{key:'role',label:'Vai trò Demo',type:'select',required:true,options:[{value:'editor',label:'Editor · Xem / Sửa / Xóa'},{value:'viewer',label:'Viewer · Chỉ xem'}]},value:state.role,onChange:v=>{state.role=v||'viewer';ctl?.api.setRowActions({items,maxPrimary:1});}});cleanups.push(()=>role.destroy());
 }

 /* 6. Pagination policy. */
 async function pagination(host){
  const a=card(host,'Ít dữ liệu · Hug content','Default · 4 dòng: không Footer, không phân trang, không khoảng trắng thừa.','page-few');
  await mount('pagination','page-few',a,{title:'Phụ kiện',schema:materialSchema,primaryKey:'code',data:materials().slice(0,4)});
  const b=card(host,'Optional · Phân trang tự động','37 dòng: embedded.pagination = “auto” (10 / 20 / 50, Pagination dùng chung). Chỉ bật khi nghiệp vụ yêu cầu; mặc định tắt.','page-auto');
  await mount('pagination','page-auto',b,{title:'Sản phẩm',schema:productSchema,primaryKey:'code',data:products(37),embedded:{pagination:'auto'}});
  const c=card(host,'Default · Cuộn trong bảng','Mặc định pagination: false; maxHeight 320: toàn bộ 120 dòng cuộn dọc trong bảng (virtualization của Engine), trang không bị kéo dài.','page-scroll');
  await mount('pagination','page-scroll',c,{title:'Lịch sử cân',schema:productSchema,primaryKey:'code',data:products(120),embedded:{pagination:false,maxHeight:320}});
  const d=card(host,'Optional · Tùy chỉnh kích thước trang','pagination: {pageSizes:[5, 10, "all"], pageSize: 5}.','page-custom');
  await mount('pagination','page-custom',d,{title:'Sản phẩm',schema:productSchema,primaryKey:'code',data:products(18),embedded:{pagination:{pageSizes:[5,10,'all'],pageSize:5}}});
 }

 /* 7. Product Detail: Master Record view + embedded products + history. No extra order business. */
 // Người thực hiện → Employee Cell (Person): same Mock staff as the Sale list (NV001–NV004); “Hệ thống” has no MSNV.
 const STAFF=['Nguyễn Thu Hà','Trần Minh Khoa','Lê Quốc Bảo','Phạm Ngọc Anh'],actor=name=>STAFF.includes(name)?{employeeId:'NV00'+(STAFF.indexOf(name)+1),fullName:name}:{fullName:name};
 const HISTORY=[['2026-12-18T08:42:00','Nguyễn Thu Hà','CREATE','Tạo đơn hàng từ báo giá BG-2026-0912.'],['2026-12-18T14:05:00','Trần Minh Khoa','UPDATE','Cập nhật Drawing REV2 cho SP-RING-18K-010240-YCZ.'],['2026-12-19T09:30:00','Lê Quốc Bảo','APPROVE','Duyệt kỹ thuật, chuyển sản xuất.'],['2026-12-21T16:12:00','Phạm Ngọc Anh','UPDATE','Khách đổi màu đá Ruby → Emerald cho 2 sản phẩm; đã xác nhận qua email ngày 21/12/2026 và đính kèm hình duyệt mẫu.'],['2026-12-22T10:00:00','Hệ thống','SYNC','Đồng bộ trạng thái sản xuất từ MES.']];
 const ACTION=[['CREATE','Tạo mới','blue'],['UPDATE','Cập nhật','amber'],['APPROVE','Duyệt','green'],['SYNC','Đồng bộ','neutral']];
 async function productDetail(host){
  host.classList.add('etd-record-host');const rec=el('section','etd-record');host.append(rec);
  const schema={id:'embedded-demo-order',recordType:'embedded-demo-order',label:'Đơn hàng DH-2026-001248 · Mock',layout:'standard',actions:[],sections:[
   {id:'order',title:'Thông tin đơn hàng',columns:3,fields:[{key:'code',label:'Mã đơn hàng',type:'readonly'},{key:'customer',label:'Khách hàng',type:'text'},{key:'channel',label:'Kênh bán',type:'select',options:[{value:'B2B',label:'Sỉ B2B'},{value:'RETAIL',label:'Bán lẻ'}]},{key:'orderDate',label:'Ngày đặt',type:'date'},{key:'dueDate',label:'Ngày giao dự kiến',type:'date'},{key:'note',label:'Ghi chú',type:'textarea'}]},
   {id:'products',title:'Danh sách sản phẩm',related:{key:'products'}},
   {id:'history',title:'Lịch sử đơn hàng',related:{key:'history'}}]};
  const value={code:'DH-2026-001248',customer:'Công ty TNHH Trang Sức Ánh Dương',channel:'B2B',orderDate:'2026-12-18',dueDate:'2027-01-15',note:'Giao 2 đợt; đợt 1 trước Tết Dương lịch.',products:products(14),history:HISTORY.map(([at,by,action,note],i)=>({id:'H-'+i,at,by:actor(by),action,note}))};
  record=SEVAGO_RECORD.create({section:rec,schema,record:value,mode:'view',onBack:()=>toast('Demo: không có danh sách đơn hàng.'),
   onRelated:async(sectionEl,rows,config)=>{const heading=sectionEl.querySelector('.sr-section-heading'),slot=el('div');sectionEl.append(slot);
    if(config.key==='products')return mount('product','product-items',slot,{schema:productSchema,primaryKey:'code',data:rows,summary:productSummary,rowActions:[{id:'open',label:'Xem'}],onOpenRecord:productDialog,embedded:{headingTarget:heading}});
    return mount('product','product-history',slot,{schema:[{key:'at',label:'Thời gian',type:'datetime',width:170},{key:'by',label:'Người thực hiện',type:'person',width:200},{key:'action',label:'Hành động',type:'select',width:130,options:options(ACTION),tag:{colorMap:Object.fromEntries(ACTION.map(([v,,c])=>[v,c]))}},{key:'note',label:'Nội dung',type:'longtext',width:420}],primaryKey:'id',data:rows,rowActions:[],embedded:{headingTarget:heading}});}});
  cleanups.push(()=>record?.destroy());
 }

 /* 7b. Product Detail Table – Edit: same order, layout and columns as Product Detail Table, on the
    Master Record Edit layout (Back, title, sections, sticky footer Hủy / Lưu, F8 · Ctrl+S · Esc).
    Rows: Lookup from Master Data + inline editing of the permitted cells; history stays read-only. */
 const CATALOG=Array.from({length:30},(_,i)=>product(100+i)),catalogOption=r=>({value:r.code,label:r.code,description:r.drawing+' · '+(CATEGORY.find(c=>c[0]===r.category)?.[1]||'')+' · TL '+(r.gold==null?'—':r.gold)+' L',image:r.images[0]?.thumbnailUrl});
 const fromCatalog=code=>CATALOG.find(r=>r.code===String(code).trim().toUpperCase())||null;
 const EDIT_ROLES=[{value:'editor',label:'Editor · sửa đơn + thuộc tính'},{value:'limited',label:'Hạn chế · không sửa Màu / Size'},{value:'viewer',label:'Chỉ xem · Read-only'}];
 const attrLocked=()=>state.editRole!=='editor';
 const productFields=[
  {key:'images',label:'Hình ảnh',type:'images',maxFiles:8,inline:false,validateInTable:false,help:'Ảnh Mock chỉ lưu tại trình duyệt.'},
  {key:'code',label:'Mã sản phẩm',type:'text',readOnly:true,help:'Mã định danh từ Master Data, không sửa.'},
  {key:'drawing',label:'Mã Drawing',type:'text',readOnly:true},
  {key:'category',label:'Chủng loại',type:'select',options:options(CATEGORY),readOnly:true},
  {key:'plating',label:'Màu xi mạ',type:'select',options:options(PLATING),required:true,readOnly:attrLocked},
  {key:'stone',label:'Màu đá',type:'select',options:options(STONE),required:true,readOnly:attrLocked},
  {key:'size',label:'Size/Ni',type:'text',maxLength:20,readOnly:attrLocked},
  {key:'qty',label:'Số lượng',type:'quantity',required:true},
  {key:'status',label:'Trạng thái SP',type:'select',options:options(STATUS),readOnly:true,help:'Trạng thái hệ thống, không sửa tay.'},
  {key:'note',label:'Yêu cầu chỉnh sửa',type:'textarea',maxLength:500},
  {key:'gold',label:'TL vàng (L)',type:'goldweight',readOnly:true,help:'Theo Master Data; chưa có quy tắc cho phép sửa.'}];
 async function productEdit(host){
  host.classList.add('etd-record-host','etd-edit-host');
  const bar=el('div','etd-edit-bar'),roleHost=el('div','etd-edit-role'),hint=el('p','etd-hint','Dữ liệu Mock. Thêm / Sửa / Xóa dòng chỉ thay đổi bản nháp; chỉ “Lưu thay đổi” (F8 / Ctrl+S) mới lưu chứng từ. Hủy / Quay lại hỏi xác nhận khi có thay đổi.');bar.append(roleHost,hint);
  const rec=el('section','etd-record');host.append(bar,rec);
  let saved={code:'DH-2026-001248',customer:'Công ty TNHH Trang Sức Ánh Dương',channel:'B2B',orderDate:'2026-12-18',dueDate:'2027-01-15',note:'Giao 2 đợt; đợt 1 trước Tết Dương lịch.',products:products(14),history:HISTORY.map(([at,by,action,note],i)=>({id:'H-'+i,at,by:actor(by),action,note}))},items=null,mode='edit';
  const schema={id:'embedded-demo-order-edit',recordType:'embedded-demo-order',label:'Đơn hàng DH-2026-001248 · Mock',layout:'standard',actions:[{id:'edit',label:'Chỉnh sửa',icon:'edit',permission:'update',primary:true,priority:100}],title:m=>(m==='view'?'':'Chỉnh sửa · ')+'Đơn hàng DH-2026-001248 · Mock',sections:[
   {id:'order',title:'Thông tin đơn hàng',columns:3,fields:[{key:'code',label:'Mã đơn hàng',type:'readonly'},{key:'customer',label:'Khách hàng',type:'text',readOnly:true},{key:'channel',label:'Kênh bán',type:'select',required:true,options:[{value:'B2B',label:'Sỉ B2B'},{value:'RETAIL',label:'Bán lẻ'}]},{key:'orderDate',label:'Ngày đặt',type:'date',readOnly:true},{key:'dueDate',label:'Ngày giao dự kiến',type:'date',required:true},{key:'note',label:'Ghi chú',type:'textarea',maxLength:500}]},
   {id:'products',title:'Danh sách sản phẩm',related:{key:'products'}},
   {id:'history',title:'Lịch sử đơn hàng',related:{key:'history'}}],
   validate:v=>v.dueDate&&v.orderDate&&v.dueDate<v.orderDate?{dueDate:'Ngày giao dự kiến không được trước Ngày đặt.'}:{}};
  const dirty=()=>Boolean(editRecord?.isDirty()||items?.isDirty());
  function open(next){mode=next;editRecord?.destroy();items=null;const viewer=state.editRole==='viewer';
   editRecord=SEVAGO_RECORD.create({section:rec,schema,record:saved,mode:viewer?'view':mode,permissions:viewer?{update:false,reason:'Chỉ xem · Vai trò Demo không có quyền sửa đơn hàng.'}:{},
    onEdit:()=>open('edit'),onBack:async({unsaved})=>{if(mode!=='edit'||viewer){toast('Demo: không có danh sách đơn hàng.');return;}if((unsaved||items?.isDirty())&&!await dialogs.ask({title:'Bỏ thay đổi chưa lưu?',message:'Các thay đổi ở Thông tin đơn hàng và Danh sách sản phẩm sẽ bị hủy. Chứng từ đã lưu không thay đổi.',confirmLabel:'Bỏ thay đổi',danger:true}))return;open('view');},
    onSave:async draft=>{items?.commitEdit();if(items&&!items.validate())throw Object.assign(Error('Danh sách sản phẩm có lỗi. Kiểm tra các ô được đánh dấu đỏ.'),{fields:{}});await new Promise(r=>setTimeout(r,500));saved={...draft,products:items?items.getRows():draft.products};items?.markSaved();toast('Đã lưu chứng từ (Mock).','success');return saved;},
    onRelated:async(sectionEl,rows,config)=>{const heading=sectionEl.querySelector('.sr-section-heading'),slot=el('div');sectionEl.append(slot);const editing=sectionEl.closest('[data-record-mode]')?.dataset.recordMode==='edit';
     if(config.key==='products'){const c=await mount('product-edit','product-edit-items',slot,{schema:productSchema,primaryKey:'code',data:rows,summary:productSummary,rowActions:[{id:'open',label:'Xem'}],onOpenRecord:productDialog,embedded:{headingTarget:heading,readOnly:!editing,pagination:false,maxHeight:460,
      editable:{fields:productFields,entryMode:'lookup',rowEditor:'dialog',editLabel:'Sửa chi tiết',itemLabel:'sản phẩm',allowPaste:true,allowImport:true,duplicateKey:r=>r.code,
       createRow:()=>({images:[],code:'',drawing:'',category:'RING',plating:'Y',stone:'NO',size:null,qty:1,status:'NEW',note:'',gold:null}),
       lookup:{label:'Sản phẩm (Master Data)',field:{type:'product',options:CATALOG.map(catalogOption)},quantityLabel:'Số lượng',addLabel:'Thêm sản phẩm',resolve:v=>{const r=fromCatalog(v);return r?{...catalogOption(r),row:r}:null;},toRow:(o,qty)=>({...clone(o.row),id:undefined,qty,status:'NEW',note:''})},
       import:{label:'Import sản phẩm',title:'Import sản phẩm từ Excel',columns:['code','qty','note'],toRow:r=>{const m=fromCatalog(r.code);return m?{...clone(m),id:r.id,code:m.code,qty:r.qty,note:r.note,status:'NEW'}:{error:'Mã sản phẩm “'+(r.code||'')+'” không có trong Master Data.'};}},
       validate:list=>list.length?'':'Cần ít nhất 1 sản phẩm.'}}});if(c&&!editing)c.setReadOnly(true);items=editing?c:null;return c;}
     return mount('product-edit','product-edit-history',slot,{schema:[{key:'at',label:'Thời gian',type:'datetime',width:170},{key:'by',label:'Người thực hiện',type:'person',width:200},{key:'action',label:'Hành động',type:'select',width:130,options:options(ACTION),tag:{colorMap:Object.fromEntries(ACTION.map(([v,,c])=>[v,c]))}},{key:'note',label:'Nội dung',type:'longtext',width:420}],primaryKey:'id',data:rows,rowActions:[],embedded:{headingTarget:heading}});}});}
  const role=F.create({element:roleHost,field:{key:'edit-role',label:'Vai trò Demo',type:'select',required:true,options:EDIT_ROLES},value:state.editRole,onChange:async v=>{const prev=state.editRole;if(dirty()&&!await dialogs.ask({title:'Đổi vai trò Demo?',message:'Thay đổi chưa lưu sẽ bị hủy khi đổi vai trò.',confirmLabel:'Đổi vai trò',danger:true})){role.setValue(prev);return;}state.editRole=v||'viewer';open(state.editRole==='viewer'?'view':'edit');}});cleanups.push(()=>role.destroy());
  open('edit');cleanups.push(()=>editRecord?.destroy());
 }

 /* 7c. Data Entry Patterns: seven independent sections, one Base Embedded Table configured per pattern.
    Every section is a draft of its own document: row-level actions change rows, “Lưu chứng từ” saves. */
 const UNITS=[['L','Lượng'],['CHI','Chỉ'],['VIEN','Viên'],['CAI','Cái']];
 const docBar=(c,ctl,{extra}={})=>{const bar=el('div','etd-doc-bar'),status=el('span','etd-hint');status.dataset.etdDocStatus='';const cancel=SEVAGO_RECORD.button('Hủy thay đổi',''),save=SEVAGO_RECORD.button('Lưu chứng từ','save',true);cancel.dataset.etdDocCancel='';save.dataset.etdDocSave='';
  const paint=()=>{const d=ctl.isDirty();status.textContent=d?'Có thay đổi chưa lưu (bản nháp).':'Đã lưu · không có thay đổi.';status.className=d?'etd-hint etd-bad':'etd-hint';cancel.disabled=!d;};
  cancel.onclick=async()=>{if(!ctl.isDirty())return;if(!await dialogs.ask({title:'Hủy thay đổi?',message:'Bảng quay về lần lưu gần nhất.',confirmLabel:'Hủy thay đổi',danger:true}))return;ctl.setRows(ctl.saved||[]);extra?.reset?.();paint();};
  save.onclick=async()=>{ctl.commitEdit();if(!ctl.validate()){status.textContent='Chưa lưu: kiểm tra các lỗi dưới tiêu đề bảng.';status.className='etd-hint etd-bad';return;}save.disabled=true;await new Promise(r=>setTimeout(r,300));save.disabled=false;ctl.saved=ctl.getRows();ctl.markSaved();paint();toast('Đã lưu chứng từ (Mock).','success');};
  bar.append(status,cancel,save);c.append(bar);return {paint};};
 // Keep the last saved rows on the controller wrapper so “Hủy thay đổi” can restore them.
 const entryTable=async(view,key,host,options,c)=>{let bar=null;const prev=options.embedded.editable.onChange;options.embedded.editable.onChange=(...a)=>{prev?.(...a);bar?.paint();};
  const ctl=await mount(view,key,host,options);if(!ctl)return null;const w=Object.create(ctl);w.saved=ctl.getRows();bar=docBar(c,w);bar.paint();return Object.assign(w,{paint:bar.paint});};
 async function dataEntry(host){
  /* A. Inline Editing. */
  const a=card(host,'A · Inline Editing','Bảng đã có dữ liệu, chỉ sửa SL, TL vàng, Đơn giá, Ghi chú. Gõ để thay thế, Enter / F2 / nhấn đúp để sửa; Enter lưu ô và xuống dòng, Tab / Shift+Tab sang ô sửa được kế tiếp, Esc hủy ô. Delete xóa giá trị. Dán khối ô từ Excel (Ctrl+V). Thành tiền = SL × Đơn giá (Mock), Total Row cập nhật ngay.','entry-inline');
  const aBar=el('div','etd-row');a.append(aBar);const aHost=el('div');a.append(aHost);
  const NAMES=['Nhẫn nữ ổ 4 chấu','Dây chuyền mắt xích','Bông tai giọt nước','Lắc tay charm','Mặt dây trái tim'];
  const priced=n=>Array.from({length:n},(_,i)=>({id:'A-'+i,code:product(i).code,name:NAMES[i%5]+(i%9===4?' — phiên bản khắc tên theo yêu cầu khách hàng VIP, đóng hộp quà cao cấp':''),qty:i%9===8?0:1+(i*7)%24,gold:i%11===10?null:i%13===12?'0':product(i).gold,price:String(1850000+((i*137)%40)*250000),note:i%6===2?NOTES[1]:''}));
  const aFields=[{key:'code',label:'Mã sản phẩm',type:'text',readOnly:true},{key:'name',label:'Tên sản phẩm',type:'text',readOnly:true},{key:'qty',label:'SL',type:'quantity',required:true},{key:'gold',label:'TL vàng (L)',type:'goldweight'},{key:'price',label:'Đơn giá (VND)',type:'currency',required:true},{key:'amount',label:'Thành tiền (VND)',type:'currency',compute:r=>r.qty==null||r.price==null||r.price===''?null:SEVAGO_NUMBER.calc.mul(String(r.qty),String(r.price))},{key:'note',label:'Ghi chú',type:'textarea',maxLength:500}];
  const aSchema=[{key:'code',label:'Mã sản phẩm',type:'text',width:230},{key:'name',label:'Tên sản phẩm',type:'text',width:220},{key:'qty',label:'SL',type:'number',width:90,numberFormat:{semanticType:'quantity'}},{key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'price',label:'Đơn giá (VND)',type:'number',width:150,numberFormat:{semanticType:'currencyVND'}},{key:'amount',label:'Thành tiền (VND)',type:'number',width:170,numberFormat:{semanticType:'currencyVND'}},{key:'note',label:'Ghi chú',type:'longtext',width:260}];
  const withAmount=list=>list.map(r=>({...r,amount:aFields[5].compute(r)}));
  const A=await entryTable('entry','entry-inline',aHost,{schema:aSchema,primaryKey:'code',data:withAmount(priced(10)),summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum',amount:'sum'}},embedded:{title:'Bảng giá sản phẩm',pagination:false,maxHeight:420,editable:{fields:aFields,entryMode:'inline',canCreate:false,canDelete:false,allowPaste:true,itemLabel:'sản phẩm'}}},a);
  const sizes=F.create({element:el('div'),field:{key:'rows',label:'Số dòng dữ liệu',type:'select',required:true,options:[1,10,50,200].map(n=>({value:String(n),label:n+' dòng'}))},value:'10',onChange:v=>{A.setRows(withAmount(priced(Number(v)||10)));A.saved=A.getRows();A.paint();}});aBar.append(sizes.element);cleanups.push(()=>sizes.destroy());
  const roHost=el('div','etd-switch');aBar.append(roHost);const ro=F.create({element:roHost,field:{key:'entry-ro',label:'Quyền Read-only',type:'switch'},value:false,onChange:v=>A.setReadOnly(v)});cleanups.push(()=>ro.destroy());

  /* B. Inline Add Row. */
  const b=card(host,'B · Inline Add Row','“Thêm dòng” thêm dòng trống cuối bảng và focus ô nhập đầu tiên. Tab qua ô cuối của dòng cuối tự thêm dòng mới để nhập liên tục. Lỗi theo ô (đỏ) và theo dòng hiện dưới tiêu đề; dòng trống xóa không cần xác nhận.','entry-add');
  const bFields=[{key:'code',label:'Mã vật tư',type:'text',required:true,maxLength:40},{key:'name',label:'Tên vật tư',type:'text',required:true,maxLength:120},{key:'unit',label:'ĐVT',type:'select',required:true,options:options(UNITS)},{key:'qty',label:'Số lượng',type:'quantity',required:true,min:1},{key:'note',label:'Ghi chú',type:'textarea',maxLength:300}];
  const bSchema=[{key:'code',label:'Mã vật tư',type:'text',width:180},{key:'name',label:'Tên vật tư',type:'text',width:240},{key:'unit',label:'ĐVT',type:'select',width:110,options:options(UNITS)},{key:'qty',label:'Số lượng',type:'number',width:110,numberFormat:{semanticType:'quantity'}},{key:'note',label:'Ghi chú',type:'longtext',width:260}];
  const bHost=el('div');b.append(bHost);
  await entryTable('entry','entry-add',bHost,{schema:bSchema,primaryKey:'code',data:[{id:'B-1',code:'VT-AU-9999-001',name:'Vàng 9999 nguyên liệu',unit:'L',qty:2,note:''},{id:'B-2',code:'VT-DA-CZ-06',name:'Đá CZ trắng 6ly',unit:'VIEN',qty:120,note:'Kiểm màu trước khi nhập.'}],summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{}},embedded:{title:'Phiếu đề nghị vật tư',pagination:false,maxHeight:360,editable:{fields:bFields,entryMode:'inline',itemLabel:'vật tư',addLabel:'Thêm dòng',allowPaste:true,duplicateKey:r=>String(r.code||'').trim().toUpperCase(),
   createRow:()=>({code:'',name:'',unit:'',qty:null,note:''}),validateRow:(r,others)=>{const k=String(r.code||'').trim().toUpperCase();return k&&others.some(o=>String(o.code||'').trim().toUpperCase()===k)?{code:'Mã '+r.code+' đã có trong phiếu.'}:'';},validate:list=>list.length?'':'Cần ít nhất 1 vật tư.'}}},b);

  /* C. Lookup & Add · Bộ mẫu. */
  const c=card(host,'C · Lookup & Add · Bộ mẫu','Chọn mẫu từ Master Data (Lookup Select dùng chung), nhập SL mẫu, “Thêm mẫu” (Ctrl+Enter / Enter ở ô SL). Mẫu đã có được thêm thành dòng riêng, không tự gộp. “Import” nhận Mã Item | SL mẫu | Ghi chú. Sửa trực tiếp SL mẫu và Ghi chú.','entry-lookup');
  const MATERIALS=[['AU750','Vàng 18K · 75%'],['AU585','Vàng 14K · 58.5%'],['AU9999','Vàng 24K · 99.99%'],['AG925','Bạc 925']];
  const SAMPLES=Array.from({length:24},(_,i)=>{const p=product(200+i);return {itemCode:'ITEM-'+p.category+'-'+String(5100+i*13).padStart(6,'0'),drawing:p.drawing,name:NAMES[i%5]+' mẫu '+(i+1)+(i===3?' — bộ sưu tập Xuân 2027 phiên bản giới hạn khắc laser':''),category:p.category,material:MATERIALS[i%4][0],gold:i===5?null:p.gold,images:p.images};});
  const sampleOption=s=>({value:s.itemCode,label:s.itemCode+' · '+s.name,description:s.drawing+' · '+MATERIALS.find(m=>m[0]===s.material)[1],image:s.images[0]?.thumbnailUrl});
  const findSample=code=>SAMPLES.find(s=>s.itemCode===String(code||'').trim().toUpperCase());
  const cFields=[{key:'images',label:'Hình ảnh',type:'images',inline:false,validateInTable:false},{key:'itemCode',label:'Mã Item',type:'text',readOnly:true},{key:'drawing',label:'Mã Drawing',type:'text',readOnly:true},{key:'name',label:'Tên sản phẩm',type:'text',readOnly:true},{key:'category',label:'Chủng loại',type:'select',options:options(CATEGORY),readOnly:true},{key:'material',label:'Chất liệu/Tuổi vàng',type:'select',options:options(MATERIALS),readOnly:true},{key:'qty',label:'SL mẫu',type:'quantity',required:true,min:1},{key:'gold',label:'TL vàng (L)',type:'goldweight',readOnly:true},{key:'note',label:'Ghi chú',type:'textarea',maxLength:300}];
  const cSchema=[{key:'images',label:'Hình ảnh',type:'images',width:120,fixedWidth:true},{key:'itemCode',label:'Mã Item',type:'text',width:200},{key:'drawing',label:'Mã Drawing',type:'text',width:210},{key:'name',label:'Tên sản phẩm',type:'text',width:220},{key:'category',label:'Chủng loại',type:'select',width:120,options:options(CATEGORY)},{key:'material',label:'Chất liệu/Tuổi vàng',type:'select',width:170,options:options(MATERIALS)},{key:'qty',label:'SL mẫu',type:'number',width:100,numberFormat:{semanticType:'quantity'}},{key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'note',label:'Ghi chú',type:'longtext',width:240}];
  const cHost=el('div');c.append(cHost);
  await entryTable('entry','entry-lookup',cHost,{schema:cSchema,primaryKey:'itemCode',data:[{id:'C-1',...clone(SAMPLES[0]),qty:2,note:''},{id:'C-2',...clone(SAMPLES[5]),qty:1,note:'Mẫu chưa có TL vàng trong Master Data.'}],summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum'}},rowActions:[{id:'open',label:'Xem'}],onOpenRecord:r=>dialogs.ask({title:'Mẫu · '+r.itemCode,message:r.name+'. Dữ liệu Mock, chỉ xem.',confirmLabel:'Đóng'}),
   embedded:{title:'Bộ mẫu',pagination:false,maxHeight:400,editable:{fields:cFields,entryMode:'lookup',rowEditor:false,itemLabel:'mẫu',allowPaste:true,allowImport:true,duplicateKey:r=>r.itemCode,createRow:()=>({images:[],itemCode:'',drawing:'',name:'',category:'RING',material:'AU750',qty:1,gold:null,note:''}),
    lookup:{label:'Mẫu (Master Data)',field:{type:'product',options:SAMPLES.map(sampleOption)},quantityLabel:'SL mẫu',addLabel:'Thêm mẫu',resolve:v=>{const s=findSample(v);return s?{...sampleOption(s),sample:s}:null;},toRow:(o,qty)=>({...clone(o.sample),qty,note:''})},
    import:{label:'Import mẫu',title:'Import Bộ mẫu',columns:['itemCode','qty','note'],toRow:r=>{const s=findSample(r.itemCode);return s?{...clone(s),qty:r.qty,note:r.note}:{error:'Mã Item “'+(r.itemCode||'')+'” không có trong Master Data mẫu.'};}}}}},c);

  /* D / E. Drawer Entry and Continuous Entry: Nguyên vật liệu tiếp nhận. */
  const KIND=[['NL','Vàng nguyên liệu'],['TD','Vàng thu đổi'],['TSC','Trang sức cũ'],['PL','Phế liệu']],COND=[['NEW','Mới'],['USED','Đã qua sử dụng'],['BROKEN','Hư hỏng']];
  const metal=r=>r.total==null||r.total===''?null:SEVAGO_NUMBER.calc.sub(String(r.total),String(r.stone??'0'));
  const mFields=[{key:'kind',label:'Phân loại',type:'select',required:true,options:options(KIND)},{key:'condition',label:'Tình trạng',type:'select',required:true,options:options(COND)},{key:'purity',label:'Tuổi vàng (%)',type:'goldpurity',required:true,min:0,max:100},
   {key:'total',label:'TL tổng (L)',type:'goldweight',required:true,min:0},{key:'stone',label:'TL đá (L)',type:'goldweight',min:0,help:'Để trống nếu không có đá.'},
   {key:'metal',label:'TL kim loại (L)',type:'calculated',numberFormat:{semanticType:'goldWeight'},compute:metal,help:'= TL tổng − TL đá (Mock, chờ BA xác nhận).'},
   {key:'converted',label:'TL quy đổi 99.99 (L)',type:'calculated',numberFormat:{semanticType:'goldWeight'},compute:()=>null,help:'Chưa có công thức quy đổi được duyệt: không tự tính.'},
   {key:'note',label:'Ghi chú',type:'textarea',maxLength:300,span:2}];
  const mSchema=[{key:'kind',label:'Phân loại',type:'select',width:160,options:options(KIND)},{key:'condition',label:'Tình trạng',type:'select',width:150,options:options(COND)},{key:'purity',label:'Tuổi vàng (%)',type:'number',width:130,numberFormat:{semanticType:'goldPurity',percentageScale:'percent'}},{key:'total',label:'TL tổng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'stone',label:'TL đá (L)',type:'number',width:120,numberFormat:{semanticType:'goldWeight'}},{key:'metal',label:'TL kim loại (L)',type:'number',width:140,numberFormat:{semanticType:'goldWeight'}},{key:'converted',label:'TL quy đổi 99.99 (L)',type:'number',width:170,numberFormat:{semanticType:'goldWeight'}},{key:'note',label:'Ghi chú',type:'longtext',width:240}];
  const mRule=(r)=>{const out={};if(r.total!=null&&SEVAGO_NUMBER.compare(r.total,'0')<=0)out.total='TL tổng phải lớn hơn 0.';if(r.total!=null&&r.stone!=null&&r.stone!==''&&SEVAGO_NUMBER.compare(r.stone,r.total)>0)out.stone='TL đá không được lớn hơn TL tổng.';return Object.keys(out).length?out:'';};
  const mRows=()=>[{id:'D-1',kind:'NL',condition:'NEW',purity:'99.99',total:'1.2500',stone:null,note:''},{id:'D-2',kind:'TSC',condition:'USED',purity:'75',total:'0.3125',stone:'0.0450',note:'Nhẫn cũ khách đổi, còn đá CZ.'}].map(r=>({...r,metal:metal(r),converted:null}));
  const mSummary={showSummary:true,scope:'all',label:'Tổng cộng',columns:{total:'sum',stone:'sum',metal:'sum'}};
  const d=card(host,'D · Drawer Entry · Nguyên vật liệu tiếp nhận','Nhiều trường + validation: “Thêm nguyên vật liệu” mở Drawer bên phải (Modal Portal + Form Fields + Numeric dùng chung). Drawer chỉ thêm / cập nhật dòng của chứng từ hiện tại. Click ngoài hoặc Esc đóng ngay khi chưa nhập; có thay đổi thì hỏi xác nhận.','entry-drawer');
  const dHost=el('div');d.append(dHost);
  await entryTable('entry','entry-drawer',dHost,{schema:mSchema,primaryKey:'id',data:mRows(),summary:mSummary,embedded:{title:'Nguyên vật liệu tiếp nhận',pagination:false,maxHeight:360,editable:{fields:mFields,entryMode:'drawer',itemLabel:'nguyên vật liệu',addLabel:'Thêm nguyên vật liệu',createRow:()=>({kind:'',condition:'',purity:null,total:null,stone:null,note:''}),validateRow:mRule,drawer:{title:'Thêm nguyên vật liệu tiếp nhận',editTitle:'Cập nhật nguyên vật liệu'}}}},d);
  const e=card(host,'E · Continuous Entry','Drawer có Hủy · Thêm & tiếp tục (Ctrl+Shift+Enter) · Thêm vào bảng (Ctrl+Enter). Chọn trường giữ lại (mặc định Phân loại, Tình trạng); TL tổng, TL đá luôn nhập mới. Sau mỗi lần thêm, form reset và focus trường cần nhập.','entry-continuous');
  const eHost=el('div');e.append(eHost);
  await entryTable('entry','entry-continuous',eHost,{schema:mSchema,primaryKey:'id',data:[],summary:mSummary,embedded:{title:'Phiếu tiếp nhận liên tục',pagination:false,maxHeight:400,editable:{fields:mFields,entryMode:'drawer',itemLabel:'nguyên vật liệu',addLabel:'Nhập liên tục',createRow:()=>({kind:'',condition:'',purity:null,total:null,stone:null,note:''}),validateRow:mRule,drawer:{title:'Nhập nguyên vật liệu liên tục',editTitle:'Cập nhật nguyên vật liệu',continuous:true,keep:['kind','condition','purity'],keepDefault:['kind','condition']}}}},e);

  /* F. Repeatable Form / Schedule Entry. */
  const f=card(host,'F · Repeatable Form / Schedule Entry · Lịch trình','Cùng một bộ dữ liệu, hai chế độ: Embedded Table + Drawer (nhiều bản ghi) hoặc Repeatable Form (ít bản ghi, xem đủ trường). Đến ngày không được trước Từ ngày.','entry-schedule');
  const CUSTOMERS=['Công ty TNHH Trang Sức Ánh Dương','Tiệm vàng Kim Phát','Chuỗi cửa hàng Ngọc Thẩm Luxury — chi nhánh Quận 1 TP. Hồ Chí Minh','Đại lý Bảo Tín Hà Nội'].map((x,i)=>({value:'KH-'+(101+i),label:x})),SALES=STAFF.map((x,i)=>({value:'NV00'+(i+1),label:x,person:{employeeId:'NV00'+(i+1),fullName:x}}));
  const sFields=[{key:'from',label:'Từ ngày',type:'date',required:true},{key:'to',label:'Đến ngày',type:'date',required:true},{key:'customer',label:'Khách hàng',type:'searchselect',required:true,options:CUSTOMERS,span:2},{key:'qty',label:'Số lượng',type:'quantity',min:0},{key:'revenue',label:'Doanh thu (VND)',type:'currency',min:0},{key:'sale',label:'Nhân viên Sale',type:'person',required:true,options:SALES},{key:'purpose',label:'Mục đích ghé thăm',type:'textarea',required:true,maxLength:500,span:2}];
  const sSchema=[{key:'from',label:'Từ ngày',type:'date',width:120},{key:'to',label:'Đến ngày',type:'date',width:120},{key:'customer',label:'Khách hàng',type:'select',width:240,options:CUSTOMERS},{key:'qty',label:'Số lượng',type:'number',width:100,numberFormat:{semanticType:'quantity'}},{key:'revenue',label:'Doanh thu (VND)',type:'number',width:160,numberFormat:{semanticType:'currencyVND'}},{key:'sale',label:'Nhân viên Sale',type:'select',width:160,options:SALES},{key:'purpose',label:'Mục đích ghé thăm',type:'longtext',width:300}];
  const dateRule=r=>r.from&&r.to&&r.to<r.from?{to:'Đến ngày phải sau hoặc bằng Từ ngày.'}:'';
  const sRows=[{id:'S-1',from:'2027-01-05',to:'2027-01-06',customer:'KH-101',qty:40,revenue:'1250000000',sale:'NV001',purpose:'Giới thiệu bộ sưu tập Xuân 2027 và chốt đơn đợt 1.'},{id:'S-2',from:'2027-01-08',to:'2027-01-08',customer:'KH-103',qty:null,revenue:null,sale:'NV003',purpose:'Khảo sát trưng bày, ghi nhận phản hồi về mẫu nhẫn cưới; hẹn lịch đo size cho khách VIP.'}];
  const modeHost=el('div','etd-row');f.append(modeHost);const sHost=el('div'),rHost=el('div','etd-repeat');rHost.hidden=true;f.append(sHost,rHost);const rError=el('p','sr-validation');rError.setAttribute('role','alert');rHost.after(rError);
  const S=await entryTable('entry','entry-schedule',sHost,{schema:sSchema,primaryKey:'id',data:sRows,summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',revenue:'sum'}},embedded:{title:'Lịch trình',pagination:false,maxHeight:360,editable:{fields:sFields,entryMode:'drawer',itemLabel:'lịch trình',addLabel:'Thêm lịch trình',createRow:()=>({from:'',to:'',customer:'',qty:null,revenue:null,sale:'',purpose:''}),validateRow:dateRule,drawer:{title:'Thêm lịch trình',editTitle:'Cập nhật lịch trình',continuous:true,keep:['sale','customer'],keepDefault:['sale']}}}},f);
  let repeat=null;
  const checkRepeat=list=>{const bad=list.map((r,i)=>dateRule(r)?'Lịch trình '+(i+1)+': Đến ngày phải sau hoặc bằng Từ ngày.':'').filter(Boolean);rError.textContent=bad.join(' · ');return !bad.length;};
  const mode=F.create({element:modeHost,field:{key:'schedule-mode',label:'Chế độ hiển thị',type:'radio',options:[{value:'table',label:'Embedded Table + Drawer'},{value:'form',label:'Repeatable Form'}]},value:'table',onChange:v=>{
   if(v==='form'){S.commitEdit();repeat?.destroy();rHost.replaceChildren();repeat=F.create({element:rHost,field:{key:'schedule',label:'Lịch trình',type:'repeatable',itemLabel:'Lịch trình',fields:sFields,maxItems:20},value:S.getRows(),onChange:list=>{S.setRows(list,{dirty:true});checkRepeat(list);S.paint();}});sHost.hidden=true;rHost.hidden=false;checkRepeat(S.getRows());}
   else{repeat?.destroy();repeat=null;rHost.replaceChildren();rHost.hidden=true;rError.textContent='';sHost.hidden=false;S.refit();}
   f.dataset.scheduleMode=v;}});cleanups.push(()=>{mode.destroy();repeat?.destroy();});f.dataset.scheduleMode='table';

  /* G. Bulk Import. */
  const g=card(host,'G · Bulk Import','Import dùng chung: dán từ Excel hoặc chọn tệp CSV / TSV → Xem trước → kiểm tra hợp lệ, phát hiện trùng (trong bảng và trong tệp), lỗi theo dòng + cột. Chỉ dòng hợp lệ được thêm; không ghi đè dòng hiện có. Tệp .xlsx: Shared Import chưa hỗ trợ đọc, dùng dán hoặc CSV.','entry-import');
  const gFields=[{key:'code',label:'Mã vật tư',type:'text',required:true,maxLength:40,pattern:'^[A-Z0-9-]+$',patternMessage:'Chỉ chữ in hoa, số và dấu “-”.'},{key:'name',label:'Tên vật tư',type:'text',required:true,maxLength:120},{key:'unit',label:'ĐVT',type:'select',required:true,options:options(UNITS)},{key:'qty',label:'Số lượng',type:'quantity',required:true,min:1},{key:'gold',label:'TL vàng (L)',type:'goldweight',min:0},{key:'price',label:'Đơn giá (VND)',type:'currency',min:0}];
  const gSchema=[{key:'code',label:'Mã vật tư',type:'text',width:170},{key:'name',label:'Tên vật tư',type:'text',width:220},{key:'unit',label:'ĐVT',type:'select',width:100,options:options(UNITS)},{key:'qty',label:'Số lượng',type:'number',width:110,numberFormat:{semanticType:'quantity'}},{key:'gold',label:'TL vàng (L)',type:'number',width:130,numberFormat:{semanticType:'goldWeight'}},{key:'price',label:'Đơn giá (VND)',type:'number',width:150,numberFormat:{semanticType:'currencyVND'}}];
  const SAMPLE_TSV=['Mã vật tư\tTên vật tư\tĐVT\tSố lượng\tTL vàng (L)\tĐơn giá (VND)','VT-AU-750-020\tHợp kim vàng 18K thanh\tLượng\t3\t2.5000\t71,000,000','VT-DA-RB-08\tRuby lab 8ly\tViên\t24\t\t185000','VT-AU-9999-001\tVàng 9999 nguyên liệu\tLượng\t1\t1.2500\t98500000','VT-HC-01\tDung dịch xi\tChai\t0\t\t6800000','VT-AG-925\tBạc 925 thanh\tKg\t2\t0.12345\t2350000','vt-sai-ma\t\tLượng\tabc\t\t','VT-AU-750-020\tHợp kim vàng 18K thanh (lặp)\tLượng\t1\t0.5000\t71000000'].join('\n');
  const gTools=el('div','etd-row');g.append(gTools);const gHost=el('div');g.append(gHost);
  const G=await entryTable('entry','entry-import',gHost,{schema:gSchema,primaryKey:'code',data:[{id:'G-1',code:'VT-AU-9999-001',name:'Vàng 9999 nguyên liệu',unit:'L',qty:2,gold:'1.2500',price:'98500000'},{id:'G-2',code:'VT-DA-CZ-06',name:'Đá CZ trắng 6ly',unit:'VIEN',qty:120,gold:null,price:'4500'}],summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum'}},
   embedded:{title:'Vật tư nhập kho',pagination:false,maxHeight:400,editable:{fields:gFields,entryMode:'inline',itemLabel:'vật tư',allowPaste:true,allowImport:true,duplicateKey:r=>String(r.code||'').trim().toUpperCase(),createRow:()=>({code:'',name:'',unit:'',qty:null,gold:null,price:null}),
    validateRow:(r,others)=>{const k=String(r.code||'').trim().toUpperCase();return k&&others.some(o=>String(o.code||'').trim().toUpperCase()===k)?{code:'Mã '+r.code+' bị trùng.'}:'';},import:{title:'Import vật tư nhập kho',columns:['code','name','unit','qty','gold','price']}}}},g);
  const sample=SEVAGO_RECORD.button('Mở Import với dữ liệu mẫu (7 dòng: hợp lệ, lỗi, trùng)','upload');sample.dataset.etdImportSample='';sample.onclick=()=>G.openImport({text:SAMPLE_TSV});
  const copy=SEVAGO_RECORD.button('Sao chép dữ liệu mẫu (dán vào bảng)','copy');copy.onclick=()=>{navigator.clipboard?.writeText(SAMPLE_TSV.split('\n').slice(1,3).join('\n')).then(()=>toast('Đã sao chép 2 dòng mẫu. Chọn ô Mã vật tư của một dòng rồi nhấn Ctrl+V.','success')).catch(()=>{});};
  gTools.append(sample,copy);

  /* H. Barcode Entry. */
  const h=card(host,'H · Barcode Entry','Quét mã vạch (máy quét gửi Enter) hoặc gõ mã rồi Enter: tra Master Data → thêm 1 dòng SL 1, con trỏ ở lại ô quét để quét tiếp. Mã không tồn tại hoặc đã có trong bảng: báo lỗi tại ô quét, không thêm dòng. Mã mẫu: '+CATALOG.slice(0,3).map(r=>r.code).join(', ')+'.','entry-barcode');
  const hTools=el('div','etd-row');h.append(hTools);const hHost=el('div');h.append(hHost);
  const H=await entryTable('entry','entry-barcode',hHost,{schema:lineSchema,primaryKey:'code',data:[],summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum'}},
   embedded:{title:'Sản phẩm quét',maxHeight:360,editable:{...lineRules,entryMode:'barcode',rowEditor:false,duplicateKey:r=>String(r.code||'').trim().toUpperCase(),
    lookup:{label:'Quét mã vạch sản phẩm',quantity:false,onDuplicate:'reject',resolve:v=>{const r=fromCatalog(v);return r?{value:r.code,label:r.code,row:r}:null;},toRow:(o,qty)=>({code:o.row.code,name:(CATEGORY.find(c=>c[0]===o.row.category)?.[1]||'Sản phẩm')+' · '+o.row.drawing,qty,gold:o.row.gold,note:''})}}}},h);
  const scan=code=>{const input=h.querySelector('.sevago-embedded-lookup-field input');if(!input)return;input.focus();input.value=code;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));};
  let next=0;const ok=SEVAGO_RECORD.button('Mô phỏng quét mã hợp lệ','barcode');ok.dataset.etdScan='ok';ok.onclick=()=>scan(CATALOG[next++%CATALOG.length].code);
  const bad=SEVAGO_RECORD.button('Mô phỏng mã không tồn tại','barcode');bad.dataset.etdScan='bad';bad.onclick=()=>scan('SP-KHONG-TON-TAI');
  hTools.append(ok,bad);void H;
 }

 /* 8. UI states, each a small embedded section. */
 async function states(host){
  host.classList.add('etd-grid');const few=materials().slice(0,3);
  const s=(id,title,hint)=>{const c=card(host,title,hint,'state-'+id);c.dataset.etdState=id;return c;};
  await mount('states','state-default',s('default','Default · Hover · Focus','Rê chuột: hover dòng. Nhấn ô: Focus (viền ô). Phím mũi tên di chuyển; Enter mở chi tiết.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:few,onOpenRecord:r=>toast('Mở '+r.code)});
  const sel=await mount('states','state-selected',s('selected','Optional · Selected','embedded.selection = true (chỉ khi nghiệp vụ cần thao tác hàng loạt): checkbox ở cột STT, thanh thao tác chọn dùng chung. Mặc định tắt.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:few,embedded:{selection:true}});
  sel?.iframe.contentDocument.querySelector('[data-select-row]')?.click();
  await mount('states','state-editing',s('editing','Editing','Sửa dòng mở Form Fields dùng chung trong Dialog (Engine không sửa trực tiếp trong ô).'),{schema:lineSchema,primaryKey:'code',data:lineRows().slice(0,2),embedded:{title:'Sản phẩm',editable:lineRules}});
  const bad=await mount('states','state-invalid',s('invalid','Validation Error','Lỗi cấp dòng / bảng hiển thị ngay dưới Section Header.'),{schema:lineSchema,primaryKey:'code',data:[...lineRows().slice(0,2),{...lineRows()[0],id:'L-dup',qty:0}],embedded:{title:'Sản phẩm',editable:lineRules}});bad?.validate();
  await mount('states','state-readonly',s('readonly','Read-only','Cấu hình editable nhưng readOnly: ẩn Thêm / Sửa / Xóa; vẫn copy, xem, preview.'),{schema:lineSchema,primaryKey:'code',data:lineRows().slice(0,2),embedded:{title:'Sản phẩm',readOnly:true,editable:lineRules}});
  await mount('states','state-disabled',s('disabled','Disabled','Bản ghi cha đang lưu / bị khóa: bảng hiển thị nhưng không tương tác.'),{schema:lineSchema,primaryKey:'code',data:lineRows().slice(0,2),embedded:{title:'Sản phẩm',disabled:true,editable:lineRules}});
  await mount('states','state-loading',s('loading','Loading','Spinner dùng chung, cao vừa một Section nhỏ.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:[],embedded:{state:'loading'}});
  await mount('states','state-empty',s('empty','Empty Data · Read-only','Compact Empty State: giữ header + Table Container, một dòng ngắn, không icon lớn, không CTA.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:[]});
  await mount('states','state-empty-cta',s('empty-cta','Empty Data · Create / Edit','“Chưa có sản phẩm nào được thêm”. Nút Thêm chỉ ở Section Header (khi có quyền), không lặp CTA trong bảng.'),{schema:lineSchema,primaryKey:'code',data:[],embedded:{title:'Sản phẩm',editable:lineRules}});
  const nr=await mount('states','state-no-results',s('no-results','Optional · No Search Results','Chỉ khi Search được bật và người dùng tìm kiếm. Không có trong luồng Create / Edit mặc định.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:materials(),searchPlaceholder:'Tìm vật tư...',embedded:{toolbar:{features:{filter:false,sort:false,group:false,columns:false,more:false,refresh:false}}}});
  const input=nr?.iframe.contentDocument.querySelector('#search');if(input){input.value='KHONG-TON-TAI';input.dispatchEvent(new Event('input',{bubbles:true}));}
  const nf=await mount('states','state-no-filter',s('no-filter','Optional · No Filter Results','Chỉ khi Filter được bật và có điều kiện lọc: “Xóa bộ lọc” trả lại dữ liệu.'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:materials(),embedded:{toolbar:{features:{search:false,group:false,columns:false,more:false,refresh:false}}}});
  nf?.api.configure({filters:[{field:'code',op:'contains',value:'KHONG-CO'}]});
  await mount('states','state-error',s('error','API Error','Nút Thử lại gọi lại nguồn dữ liệu của Section (Mock: tải lại thành công).'),{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:materials().slice(0,3),stateText:{error:{title:'Không thể tải danh sách',message:'Mất kết nối máy chủ Mock. Dữ liệu bản ghi chưa bị thay đổi.',action:'Thử lại'}},embedded:{state:'error',onRetry:c=>{c.setState('loading');setTimeout(()=>{if(!disposed)c.setState('normal');},700);}}});
 }

 /* 9. Long content & overflow. */
 async function overflow(host){
  const long=products(9).map((r,i)=>({...r,code:i%2?r.code:r.code+'-PHIEN-BAN-DAC-BIET-KHACH-HANG-VIP-2026',note:NOTES[1]+' '+NOTES[3],images:i===0?[...r.images,...[0,1,2,3,4,5].map(k=>image(i+9,k)),broken]:i===2?[broken]:r.images,tags:['Ưu tiên','Khắc tên','Đá lab','Giao đợt 1','Kiểm định GIA'].slice(0,1+i%5)}));
  const schema=[...productSchema.slice(0,3),{key:'tags',label:'Nhãn',type:'multiselect',width:200},...productSchema.slice(3)];
  const a=card(host,'Tiêu đề dài, nhiều thao tác, nội dung dài','Section Header co giãn: tiêu đề cắt “…”, thao tác xuống dòng ở màn hẹp. Ô giữ 36px, giá trị dài cắt và xem đầy đủ khi mở ô; ảnh +N, ảnh lỗi dùng Image Preview dùng chung.','overflow-long');
  await mount('overflow','overflow-long',a,{schema,primaryKey:'code',data:long,summary:productSummary,embedded:{title:'Danh sách sản phẩm cần chỉnh sửa theo yêu cầu khách hàng VIP đợt giao Tết Dương lịch 2027',actions:[{id:'import',label:'Nhập từ Excel',icon:'upload',run:()=>toast('Mock: Nhập từ Excel.')},{id:'print',label:'In danh sách',icon:'print',run:()=>toast('Mock: In danh sách.')}]}});
  const b=card(host,'Section hẹp (360px)','Cùng bảng trong cột hẹp: cuộn ngang trong bảng, trang không tràn.','overflow-narrow');const narrow=el('div','etd-narrow');b.append(narrow);
  await mount('overflow','overflow-narrow',narrow,{schema,primaryKey:'code',data:long.slice(0,4),embedded:{title:'Sản phẩm',actions:[{id:'more',label:'Thêm',icon:'plus',primary:true,run:()=>toast('Mock: Thêm.')}]}});
 }

 /* 10. Responsive & stress: independent instances, large data, wide table, resizable container. */
 async function stress(host){
  const a=card(host,'Nhiều bảng cùng trang · trạng thái độc lập','Optional features bật cho kiểm thử: tìm kiếm, phân trang, chọn dòng và cột của mỗi bảng độc lập.','stress-split');const split=el('div','etd-split');a.append(split);const left=el('div'),right=el('div');split.append(left,right);
  await mount('stress','stress-left',left,{title:'Vật tư',schema:materialSchema,primaryKey:'code',data:materials(),embedded:{selection:true,pagination:'auto',toolbar:{features:{filter:false,group:false,more:false,refresh:false}}}});
  await mount('stress','stress-right',right,{title:'Sản phẩm',schema:productSchema,primaryKey:'code',data:products(26),embedded:{selection:true,pagination:'auto',toolbar:{features:{filter:false,group:false,more:false,refresh:false}}}});
  const b=card(host,'Dữ liệu lớn · 2.000 dòng','Optional: toolbar + pagination auto; search / sort / filter chạy trên toàn bộ dữ liệu của Engine.','stress-large');
  await mount('stress','stress-large',b,{title:'Sản phẩm',schema:productSchema,primaryKey:'code',data:products(2000),summary:productSummary,embedded:{toolbar:true,pagination:'auto'}});
  const wide=Array.from({length:12},(_,i)=>({key:'m'+i,label:'TL công đoạn '+(i+1)+' (L)',type:'number',width:150,numberFormat:{semanticType:'goldWeight'}}));
  const c=card(host,'Bảng rộng · ghim cột · cuộn ngang + dọc · container co giãn','Kéo góc phải dưới khung để đổi độ rộng. Mã sản phẩm ghim trái; 300 dòng cuộn trong maxHeight 360.','stress-wide');const box=el('div','etd-resizable');c.append(box);
  await mount('stress','stress-wide',box,{title:'Hao hụt theo công đoạn',schema:[...productSchema.slice(1,3),...wide],primaryKey:'code',defaultPinnedColumns:['code'],data:products(300).map((r,i)=>({...r,...Object.fromEntries(wide.map((w,k)=>[w.key,(((i+1)*(k+3)*7)%5000/10000).toFixed(4)]))})),embedded:{pagination:false,maxHeight:360}});
 }

 const builders={readonly,editable,summary,toolbar,actions,pagination,product:productDetail,'product-edit':productEdit,entry:dataEntry,states,overflow,stress};
 function show(key){if(!builders[key])return;state.view=key;layout.setTabs?.({primary:key,secondaryItems:[]});body.classList.toggle('etd-fill',key==='product'||key==='product-edit');
  for(const [k,v]of mounted)v.hidden=k!==key;
  if(!mounted.has(key)){const view=el('div','etd-view');view.dataset.etdView=key;body.append(view);mounted.set(key,view);view.ready=builders[key](view).catch(error=>{console.error(error);const p=el('p','sr-validation',error.message);view.append(p);});}
  for(const {view,controller}of tables.values())view===key?controller.api.resume():controller.api.suspend?.();
  if(key==='product')record?.resume?.();else record?.close?.();
  if(key==='product-edit')editRecord?.resume?.();else editRecord?.close?.();
  return mounted.get(key).ready;}
 show(state.view);
 return {activate(){section.hidden=false;show(state.view);},deactivate(){for(const {controller}of tables.values())controller.api.suspend?.();record?.close?.();editRecord?.close?.();dialogs.close?.();SEVAGO_TOAST.clear?.({owner:section});document.dispatchEvent(new PointerEvent('pointerdown'));},show,
  controller:key=>tables.get(key)?.controller||null,
  snapshot:()=>({view:state.view,role:state.role,editRole:state.editRole,editRecord:editRecord?{...editRecord.snapshot(),dirty:editRecord.isDirty()}:null,tables:Object.fromEntries([...tables].map(([k,{view,controller}])=>[k,{view,...controller.snapshot(),table:undefined}]))}),
  destroy(){disposed=true;for(const {controller}of tables.values())controller.destroy();tables.clear();cleanups.forEach(f=>f());layout.destroy?.();}};
}});
