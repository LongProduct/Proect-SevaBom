/* Selection Components (Component › Selection Components). Playground of the Common Selection Pattern:
   Multi-select Dropdown (Form Fields, field-level) · Multi-selection Dialog (SEVAGO_SELECTION_DIALOG, task-level) ·
   People / Entity Picker presets · Form Field Trigger (Form Fields peoplepicker / entitypicker) · Embedded Table
   Trigger (SEVAGO_SELECTION_DIALOG.embeddedAction + SEVAGO_EMBEDDED_TABLE). Every card is interactive.
   Mock data only; no module API, permission rule or record is touched.
   Specs: docs/components/SELECTION_DIALOG.md, docs/standards/SELECTION_PATTERN_GUIDELINE.md */
window.SEVAGO_SELECTION_DIALOG_DEMO_PAGE=Object.freeze({create({section}){
 const S=SEVAGO_SELECTION_DIALOG,button=SEVAGO_RECORD.button,el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const fmt=n=>Number(n).toLocaleString('vi-VN');
 section.dataset.pageId='selection-dialog-demo';section.classList.add('sevago-config-page','sdd-page');
 const VIEWS=[{key:'guide',label:'Chọn Pattern'},{key:'dropdown',label:'Multi-select Dropdown'},{key:'dialog',label:'Multi-selection Dialog'},{key:'people',label:'People Picker'},{key:'entity',label:'Entity Picker'},{key:'field',label:'Form Field Trigger'},{key:'table',label:'Embedded Table Trigger'}];
 const state={view:'guide'};const layout=SEVAGO_UI.createDataPage({section,title:'Selection Components',primaryTabs:{label:'Nhóm Selection Components',items:VIEWS,onChange:key=>show(key)}});
 layout.header?.setScopeSelector?.(el('span','sdd-mock','Common Selection Pattern · Draft · Dữ liệu Mock'));
 const body=el('div','sdd-body');layout.slot.append(body);
 const views=new Map(VIEWS.map(v=>{const h=el('div','sdd-view');h.dataset.sddView=v.key;h.hidden=true;body.append(h);return [v.key,h];}));
 const F=SEVAGO_FORM_FIELDS,cleanups=[];

 /* ---------- deterministic fixtures ---------- */
 const LAST=['Nguyễn','Trần','Lê','Phạm','Hoàng','Võ','Đặng','Bùi','Đỗ','Huỳnh'],MID=['Văn','Thị','Hoàng','Minh','Quốc','Thu','Ngọc','Đức'],FIRST=['An','Mai','Nam','Đức','Bảo','Lan','Hùng','Trang','Khoa','Linh','Phúc','Hà','Tuấn','Vy'];
 const DEPTS=['Sản xuất','Kho','Kế hoạch','Chất lượng','Kỹ thuật','Nhân sự','Kinh doanh','Tài chính'];
 const TITLES=['Quản lý sản xuất','Điều phối sản xuất','Tổ trưởng chuyền','Kỹ sư quy trình','Thủ kho','Nhân viên QC','Chuyên viên kế hoạch','Chuyên viên nhân sự'];
 const avatars=window.SEVAGO_PLAYGROUND_AVATARS||[];
 const people=n=>Array.from({length:n},(_,i)=>({id:'NV'+String(i+1).padStart(5,'0'),code:'NV'+String(i+1).padStart(5,'0'),
  name:LAST[i%10]+' '+MID[(i*3)%8]+' '+FIRST[(i*7)%14]+(i===5?' Nguyễn Hoàng Phương Thảo Tên Rất Dài Để Kiểm Tra Cắt Chữ':''),
  dept:DEPTS[i%8],title:TITLES[(i*5)%8],status:i%17===16?'INACTIVE':'ACTIVE',avatarUrl:i%9===2&&avatars.length?avatars[i%avatars.length]:''}));
 const JOBS=['Trưởng phòng','Phó phòng','Tổ trưởng','Chuyên viên','Nhân viên'];
 const titles=Array.from({length:24},(_,i)=>({id:'CD-'+String(i+1).padStart(2,'0'),name:TITLES[i%8]+(i>=8?' cấp '+(1+Math.floor(i/8)):''),dept:DEPTS[i%8],job:JOBS[i%5],status:i===23?'INACTIVE':'ACTIVE'}));
 const org=[['C','SEVAGO Jewelry',null],['K1','Khối Sản xuất','C'],['K2','Khối Văn phòng','C'],['P1','Phòng Sản xuất','K1'],['P2','Phòng Kế hoạch','K1'],['P3','Phòng Chất lượng','K1'],['T1','Tổ Đúc','P1'],['T2','Tổ Gắn đá','P1'],['T3','Tổ Xi mạ','P1'],['T4','Tổ Đánh bóng','P1'],['P4','Phòng Nhân sự','K2'],['P5','Phòng Tài chính','K2'],['P6','Phòng Kinh doanh','K2'],['T5','Nhóm Kinh doanh Miền Bắc','P6'],['T6','Nhóm Kinh doanh Miền Nam','P6'],['K3','Khối Kho vận (ngừng hoạt động)','C']]
  .map(([id,name,parentId])=>({id,code:id,name,parentId,status:id==='K3'?'INACTIVE':'ACTIVE'}));
 const CAT=['Nhẫn','Dây chuyền','Bông tai','Lắc tay','Mặt dây'],GOLD=['Vàng 18K','Vàng 14K','Vàng 10K'];
 const products=n=>Array.from({length:n},(_,i)=>({id:'SP-'+String(10240+i*37).padStart(6,'0'),code:'SP-'+String(10240+i*37).padStart(6,'0'),name:CAT[i%5]+' '+GOLD[i%3]+' mẫu '+(i+1),category:CAT[i%5],gold:GOLD[i%3],status:i%11===10?'HOLD':'ACTIVE'}));
 const materials=Array.from({length:40},(_,i)=>({id:'VT-'+String(i+1).padStart(4,'0'),code:'VT-'+String(i+1).padStart(4,'0'),name:['Vàng nguyên liệu','Đá CZ','Ruby lab','Bạc 925','Hộp quà'][i%5]+' loại '+(1+i%4),unit:['chỉ','viên','viên','gram','cái'][i%5]}));
 const statusTone=x=>x.status==='ACTIVE'?{label:'Hoạt động',tone:'green'}:{label:'Không hoạt động',tone:'neutral'};

 /* Mock server: delay, page / pageSize, optional failure, resolve(ids) and selectAll for "all results". */
 function mockServer(all,{delay=400,failFirst=false,searchFields=['code','name']}={}){
  let failed=!failFirst;const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
  const filter=(query,filters)=>all.filter(x=>(!query||fold(searchFields.map(k=>x[k]).join(' ')).includes(fold(query)))&&Object.entries(filters||{}).every(([k,v])=>!v||String(x[k])===v));
  const wait=(ms,signal)=>new Promise((r,j)=>{const t=setTimeout(r,ms);signal?.addEventListener('abort',()=>{clearTimeout(t);j(new DOMException('Aborted','AbortError'));});});
  return {async load({query,filters,page,pageSize,signal}){await wait(delay,signal);if(!failed){failed=true;throw new Error('Không thể tải danh sách (Mock API lỗi 503). Dữ liệu đã chọn vẫn được giữ.');}
    const rows=filter(query,filters);return {items:rows.slice((page-1)*pageSize,page*pageSize),total:rows.length};},
   async resolve(ids){await wait(100);const set=new Set(ids);return all.filter(x=>set.has(x.id));},
   async selectAll({query,filters}){await wait(200);return filter(query,filters).filter(x=>x.status==='ACTIVE').map(x=>x.id);}};}

 /* ---------- cards ---------- */

 const SKILLS=['Đúc','Gắn đá','Xi mạ','Đánh bóng','Khắc laser','Hàn','Kiểm định','Đóng gói'].map(v=>({value:v,label:v}));
 const COLORS=['Vàng 18K','Trắng Rhodium','Vàng hồng','Đen Ruthenium'].map(v=>({value:v,label:v}));
 const PRODUCT_TYPES=['Nhẫn','Dây chuyền','Bông tai','Lắc tay','Mặt dây','Kiềng','Vòng tay','Ghim cài'].map(v=>({value:v,label:v}));
 const BLOCKS=Array.from({length:60},(_,i)=>({value:'B'+(i+1),label:['Khối','Bộ phận','Tổ'][i%3]+' '+['Sản xuất','Kho','Kế hoạch','Chất lượng','Kỹ thuật'][i%5]+' '+(i+1)}));
 const WAREHOUSES=['Kho nguyên liệu','Kho thành phẩm','Kho bán thành phẩm','Kho đá quý','Kho hàng lỗi'].map(v=>({value:v,label:v}));
 const LONG_OPTIONS=['Hộp nhung đỏ kèm túi giấy kraft in logo SEVAGO và thẻ bảo hành song ngữ','Hộp gỗ óc chó khắc laser tên khách hàng kèm chứng nhận kiểm định GIA','Túi vải lụa tơ tằm thêu chỉ vàng phiên bản giới hạn Tết Nguyên Đán','Hộp nhựa tiêu chuẩn'].map(v=>({value:v,label:v}));

 /* ---------- cards ---------- */
 const results=new Map(),cards=new Map(),values=new Map(),tables=new Map();
 const frame=(view,id,title,hint)=>{const c=el('section','sdd-card');c.dataset.sdd=id;c.append(el('h2','',title),el('p','sdd-hint',hint));views.get(view).append(c);cards.set(id,c);return c;};
 const show2=(ids,n)=>'Đã xác nhận '+fmt(n)+' ID'+(n?': '+ids.slice(0,6).join(', ')+(n>6?' …':''):'');
 function card(view,id,title,hint,configs){
  const c=frame(view,id,title,hint),actions=el('div','sdd-actions'),out=el('p','sdd-result','Chưa xác nhận lựa chọn.');out.dataset.sddResult=id;
  for(const [label,make,primary] of configs){const b=button(label,'',Boolean(primary));b.dataset.sddOpen=id+':'+label;
   b.onclick=()=>{const cfg=make();S.open({...cfg,selectedIds:cfg.selectedIds??results.get(id)??[],onConfirm(ids){results.set(id,ids);out.textContent=show2(ids,ids.length);out.classList.add('is-set');},onCancel(){out.dataset.cancelled=String(Number(out.dataset.cancelled||0)+1);}});};actions.append(b);}
  c.append(actions,out);return c;}
 /* A live Form Fields control inside a card; the value line shows what the form draft would receive. */
 function fieldCard(view,id,title,hint,field,value,extra){
  const c=frame(view,id,title,hint),host=el('div','sdd-field'),out=el('p','sdd-result');out.dataset.sddValue=id;c.append(host,out);
  const paint=v=>{const list=[].concat(v??[]).filter(x=>x!=='');values.set(id,list);out.textContent=list.length?'Giá trị draft ('+fmt(list.length)+'): '+list.slice(0,6).join(', ')+(list.length>6?' …':''):'Giá trị draft: chưa chọn';out.classList.toggle('is-set',list.length>0);};
  const ctl=F.create({element:host,field:{key:'sdd-'+id,...field},value,onChange:paint});cleanups.push(()=>ctl.destroy?.());paint(value);c.dataset.sddField=id;
  if(extra)extra(c,ctl);return c;}
 /* Embedded Table Trigger: Section Header action → dialog → confirmed IDs → Embedded Table rows (draft only). */
 function tableCard(view,id,title,hint,{source,schema,dialog,initial=[],label}){
  const c=frame(view,id,title,hint),host=el('div','sdd-table');c.querySelector('h2').remove();c.append(host);let ids=[...initial],ctl=null;const byId=new Map(source.map(x=>[x.id,x]));
  const rows=()=>ids.map(i=>byId.get(i)).filter(Boolean).map(x=>({...x}));const sync=()=>{tables.set(id,[...ids]);ctl?.setRows(rows());};tables.set(id,[...ids]);
  SEVAGO_EMBEDDED_TABLE.create(host,{id:'sdd-'+id,storageKey:'sevago-selection-demo-'+id+'-v1',schema,primaryKey:'id',data:rows(),
   rowActions:[{id:'remove',label:'Xóa khỏi danh sách',icon:'delete',destructive:true,run:r=>{ids=ids.filter(x=>x!==r.id);sync();}}],
   embedded:{context:'create',title,maxHeight:300,emptyText:'Chưa có mục nào được thêm',actions:[S.embeddedAction({id:'add-'+id,label,getIds:()=>ids,dataSource:source,...dialog,onConfirm:next=>{ids=next;sync();}})]}})
   .then(t=>{ctl=t;cleanups.push(()=>t?.destroy());});
  return c;}
 const P200=people(200),P2000=people(2000),sizes={10:people(10),200:P200,1500:people(1500),2000:P2000,5000:people(5000)};let size=200;
 const LONG=people(30).map((x,i)=>({...x,name:x.name+(i%2?' Công Tằng Tôn Nữ Hoàng Phương Khánh Linh Thị Ngọc Diễm':''),dept:x.dept+(i%3===0?' – Trung tâm Nghiên cứu Phát triển Sản phẩm Trang sức Cao cấp':''),title:x.title+(i%4===0?' kiêm Điều phối Chất lượng Liên phòng ban':'')}));
 const disabledInactive=x=>x.status!=='ACTIVE'&&'Tài khoản không hoạt động';
 const deptFilter={key:'dept',label:'Phòng ban',options:'auto'};
 const userCols=[{key:'code',label:'MSNV',type:'text',width:110},{key:'name',label:'Họ và tên',type:'text',width:220},{key:'dept',label:'Phòng ban',type:'text',width:160},{key:'title',label:'Chức danh',type:'text',width:180}];
 const titleCols=[{key:'id',label:'Mã chức danh',type:'text',width:120},{key:'name',label:'Tên chức danh',type:'text',width:220},{key:'dept',label:'Phòng ban',type:'text',width:150},{key:'job',label:'Chức vụ',type:'text',width:130}];

 /* 1. Chọn Pattern — the decision rule, with one live example of each pattern side by side. */
 {const c=frame('guide','guide-rules','Quy tắc chọn pattern','Dropdown = nhập liệu (giá trị đơn giản trong Form). Dialog = tác vụ lựa chọn đối tượng (tìm kiếm, đối chiếu nhiều thuộc tính, danh sách lớn). Embedded Table = hiển thị và quản lý danh sách đã chọn.');
  c.classList.add('sdd-wide');const t=el('div','sdd-rules');t.innerHTML=`<table><thead><tr><th>Câu hỏi</th><th>Multi-select Dropdown</th><th>Multi-selection Dialog</th></tr></thead><tbody>
   <tr><td>Bản chất</td><td>Một bước nhập liệu của Form</td><td>Một tác vụ lựa chọn độc lập</td></tr>
   <tr><td>Nhận diện giá trị</td><td>Nhãn ngắn, dễ nhận ra (trạng thái, kỹ năng, màu, loại, pháp nhân, khối)</td><td>Cần đối chiếu nhiều thuộc tính (MSNV, phòng ban, chức danh, trạng thái…)</td></tr>
   <tr><td>Số lượng lựa chọn</td><td>Ít (≈ ≤ 50), không cần rà soát trước khi xác nhận</td><td>Nhiều / danh sách lớn, cần tìm kiếm, lọc, chọn tất cả theo phạm vi</td></tr>
   <tr><td>Hiển thị đã chọn</td><td>Chip + “+N” trong input cao chuẩn</td><td>Panel “Đã chọn” trong dialog; kết quả ở Form Field Trigger (Chip / +N / số lượng) hoặc Embedded Table</td></tr>
   <tr><td>Trigger</td><td>Chính trường đó (dropdown)</td><td>Form Field Trigger (ít thuộc tính) hoặc Embedded Table Trigger (cần xem nhiều thuộc tính)</td></tr>
   <tr><td>Không dùng</td><td>Không mở thêm Dialog khi không cần</td><td>Không đặt Multi-select Dropdown bên trong Dialog để chọn hàng loạt</td></tr></tbody></table>`;c.append(t);}
 fieldCard('guide','guide-dropdown','Ví dụ Dropdown · Kỹ năng','Giá trị đơn giản, chọn ngay trong Form.',{type:'multiselect',label:'Kỹ năng',searchable:true,options:SKILLS},['Đúc','Gắn đá']);
 fieldCard('guide','guide-dialog','Ví dụ Dialog · Người theo dõi','Đối tượng cần đối chiếu: mở People Picker từ trường (Form Field Trigger).',{type:'peoplepicker',label:'Người theo dõi',selection:{dataSource:P200,filters:[deptFilter],getStatus:statusTone}},['NV00001','NV00002']);

 /* 2. Multi-select Dropdown (Form Fields multiselect) — field-level selection states. */
 fieldCard('dropdown','dd-empty','Chưa chọn','Placeholder theo Form Field Standard; chiều cao input giữ nguyên.',{type:'multiselect',label:'Kỹ năng',options:SKILLS},[]);
 fieldCard('dropdown','dd-few','Chọn ít','Chip cho từng giá trị.',{type:'multiselect',label:'Màu xi mạ',options:COLORS},['Vàng 18K','Trắng Rhodium']);
 fieldCard('dropdown','dd-many','Chọn nhiều (+N)','Chip đầu + “+N”; di chuột / chạm để xem đủ.',{type:'multiselect',label:'Loại sản phẩm',options:PRODUCT_TYPES},PRODUCT_TYPES.map(o=>o.value));
 fieldCard('dropdown','dd-search','Tìm kiếm trong Dropdown','searchable: lọc 60 khối / bộ phận ngay trong panel.',{type:'multiselect',label:'Khối áp dụng',searchable:true,options:BLOCKS},[]);
 fieldCard('dropdown','dd-disabled','Giá trị không được chọn','Option disabled hiển thị mờ, không chọn được.',{type:'multiselect',label:'Pháp nhân',options:[{value:'SVG',label:'SEVAGO Jewelry'},{value:'SVG-HN',label:'SEVAGO Hà Nội'},{value:'SVG-OLD',label:'SEVAGO Cần Thơ (đã giải thể)',disabled:true}]},['SVG']);
 fieldCard('dropdown','dd-loading','Loading','Nguồn dữ liệu đang tải: spinner trong input, chưa mở được.',{type:'multiselect',label:'Trạng thái đơn hàng',loading:true,options:[]},[]);
 {let fail=true;fieldCard('dropdown','dd-error','API Error','load() lỗi lần đầu → “Không tải được danh sách” + Thử lại.',{type:'multiselect',label:'Kho áp dụng',searchable:true,load:async q=>{await new Promise(r=>setTimeout(r,400));if(fail){fail=false;throw new Error('Mock API 503');}return WAREHOUSES.filter(o=>!q||o.label.toLowerCase().includes(q.toLowerCase()));}},[]);}
 fieldCard('dropdown','dd-no-results','Tìm kiếm không có kết quả','Gõ từ khóa không khớp: “Không tìm thấy …”.',{type:'multiselect',label:'Kỹ năng',searchable:true,options:SKILLS},[]);
 fieldCard('dropdown','dd-long','Long Content & Overflow','Nhãn dài cắt “…”, chip co giãn, tooltip hiển thị đủ.',{type:'multiselect',label:'Quy cách đóng gói',options:LONG_OPTIONS},LONG_OPTIONS.slice(0,3).map(o=>o.value));
 fieldCard('dropdown','dd-stress','Stress Test 2.000','Dropdown chỉ hiển thị 200 dòng đầu và yêu cầu gõ để thu hẹp — dấu hiệu nên chuyển sang Dialog.',{type:'multiselect',label:'Mã vật tư',searchable:true,options:Array.from({length:2000},(_,i)=>({value:'VT-'+String(i+1).padStart(4,'0'),label:'VT-'+String(i+1).padStart(4,'0')+' · Vật tư '+(i+1)}))},[]);

 /* 3. Multi-selection Dialog — task-level selection, behaviour and states. */
 card('dialog','single','Single Selection','selectionMode: single · Employee Picker. Một panel, chọn một dòng (Enter / nhấp), nút Chọn.',[['Mở Employee Picker',()=>({entityType:'employee',selectionMode:'single',dataSource:P200,filters:[deptFilter]}),true]]);
 card('dialog','multiple','Multiple Selection','selectionMode: multiple · Generic Entity Picker, list variant không có dòng phụ.',[['Mở Generic Entity Picker',()=>({entityType:'entity',title:'Chọn vật tư theo dõi',noun:'vật tư',dataSource:materials}),true]]);
 card('dialog','preselected','Mở lại danh sách đã chọn · Hủy thay đổi','selectedIds có sẵn: mở lại hiển thị đúng các mục đã chọn; Hủy khôi phục trạng thái lúc mở.',[['Mở với 3 mục đã chọn',()=>({entityType:'user',dataSource:P200,selectedIds:results.get('preselected')??['NV00001','NV00003','NV00010']}),true]]);
 card('dialog','select-all','Chọn tất cả theo phạm vi','Phạm vi rõ ràng: “kết quả tìm kiếm / bộ lọc” (results) và “bản ghi đủ điều kiện” (eligible). Bản ghi bị khóa luôn được bỏ qua.',[
  ['Theo kết quả (results)',()=>({entityType:'user',dataSource:P200,isItemDisabled:disabledInactive,filters:[deptFilter],selectAllScope:'results'}),true],
  ['Đủ điều kiện (eligible)',()=>({entityType:'user',dataSource:P200,isItemDisabled:disabledInactive,selectAllScope:'eligible'})]]);
 card('dialog','remove-all','Chọn nhiều · Bỏ chọn toàn bộ','Panel phải: tìm trong danh sách đã chọn, bỏ từng mục, Bỏ chọn tất cả. Thay đổi chưa xác nhận được cảnh báo khi Esc / backdrop / ×.',[['Mở với 40 mục đã chọn',()=>({entityType:'user',dataSource:P200,selectedIds:results.get('remove-all')??P200.slice(0,40).map(x=>x.id)}),true]]);
 card('dialog','disabled','Đối tượng không đủ điều kiện','isItemDisabled: mục không được chọn hiển thị khóa + lý do, không thể tick, không vào Select All.',[['Mở với mục bị khóa',()=>({entityType:'user',dataSource:P200,getStatus:statusTone,isItemDisabled:disabledInactive}),true]]);
 card('dialog','limits','Min / Max · Xem lại trước khi xác nhận','minSelection 1, maxSelection 5 và bước xem lại số lượng (dùng cho cấp quyền hàng loạt).',[['Mở giới hạn 1–5',()=>({entityType:'follower',dataSource:P200,minSelection:1,maxSelection:5,review:true}),true]]);
 card('dialog','empty','Danh sách rỗng','Nguồn dữ liệu rỗng: trạng thái trống gọn trong panel.',[['Mở danh sách rỗng',()=>({entityType:'employee',dataSource:[]}),true]]);
 card('dialog','no-results','Tìm kiếm không có kết quả','Mở sẵn từ khóa không khớp: “Không tìm thấy …” + Xóa tìm kiếm và bộ lọc.',[['Mở với từ khóa không khớp',()=>({entityType:'user',dataSource:P200,query:'KHONG-TON-TAI'}),true]]);
 card('dialog','server','Loading / API Error','Server-side dataSource (Mock): spinner dùng chung khi tải; lần đầu lỗi 503 → Thử lại. Phân trang 50 / trang, lựa chọn giữ qua trang.',[
  ['Mở (lỗi lần đầu)',()=>({entityType:'user',dataSource:mockServer(P200,{delay:600,failFirst:true,searchFields:['code','name','dept']}),filters:[{key:'dept',label:'Phòng ban',options:DEPTS.map(v=>({value:v,label:v}))}]}),true],
  ['Mở (tải chậm 1,5 giây)',()=>({entityType:'user',dataSource:mockServer(P200,{delay:1500})})]]);
 const large=card('dialog','large','Large Dataset · Stress Test','Danh sách ảo hóa (chỉ vẽ các dòng đang thấy). Thử 10 / 200 / 1.500 / 2.000 / 5.000 bản ghi local, hoặc 5.000 bản ghi server-side có “Chọn tất cả kết quả”.',[
  ['Mở local',()=>({entityType:'user',dataSource:sizes[size],filters:[deptFilter]}),true],
  ['Mở server-side 5.000',()=>({entityType:'user',dataSource:mockServer(sizes[5000],{delay:300,searchFields:['code','name','dept']}),pageSize:100,isItemDisabled:disabledInactive})]]);
 const sizeHost=el('div','sdd-size');large.insertBefore(sizeHost,large.querySelector('.sdd-actions'));
 const sizeField=F.create({element:sizeHost,bare:true,field:{key:'sdd-size',type:'select',ariaLabel:'Số bản ghi',clearable:false,options:[10,200,1500,2000,5000].map(v=>({value:String(v),label:fmt(v)+' bản ghi'}))},value:'200',onChange:v=>{size=Number(v)||200;}});cleanups.push(()=>sizeField.destroy?.());
 card('dialog','responsive','Responsive','Desktop 960 × 640, header / footer cố định, hai panel cuộn độc lập. Dưới 760px hai panel xếp dọc. Thu nhỏ cửa sổ rồi mở.',[['Mở People Picker',()=>({entityType:'user',dataSource:P200,filters:[deptFilter]}),true]]);

 /* 4. People Picker preset. */
 card('people','people','People Picker','User Picker: Person Cell + avatar dùng chung, MSNV, Phòng ban · Chức danh, trạng thái, bộ lọc Phòng ban.',[['Mở People Picker',()=>({entityType:'user',dataSource:P200,getStatus:statusTone,filters:[deptFilter]}),true]]);
 card('people','people-long','Long Content & Overflow','Họ tên, phòng ban, chức danh rất dài: cắt “…” theo Person Cell / clip dùng chung, dòng giữ chiều cao cố định.',[['Mở với nội dung dài',()=>({entityType:'employee',dataSource:LONG,getStatus:statusTone,filters:[deptFilter]}),true]]);
 card('people','people-stress','Stress Test 2.000','2.000 nhân viên mock, lọc Phòng ban, chọn tất cả theo kết quả.',[['Mở 2.000 nhân viên',()=>({entityType:'employee',dataSource:P2000,filters:[deptFilter],isItemDisabled:disabledInactive}),true]]);

 /* 5. Entity Picker presets. */
 card('entity','job-title','Job Title Picker','Entity Picker (jobTitle): mã · tên chức danh, Phòng ban · Chức vụ, bộ lọc Phòng ban và Chức vụ.',[['Mở Job Title Picker',()=>({entityType:'jobTitle',dataSource:titles,getStatus:statusTone,filters:[deptFilter,{key:'job',label:'Chức vụ',options:'auto'}]}),true]]);
 card('entity','tree','Organization Tree Picker','Tree variant (Department Picker): mở / thu gọn nhánh, tìm kiếm giữ đường dẫn cha. Chọn từng nút độc lập (không tự chọn nút con).',[['Mở Department Picker',()=>({entityType:'department',dataSource:org,isItemDisabled:x=>x.status!=='ACTIVE'&&'Đơn vị ngừng hoạt động'}),true]]);
 card('entity','table','Product Table Picker','Table variant (Product Picker): cột cố định 36px, giữ lựa chọn khi tìm kiếm / lọc.',[['Mở Product Picker',()=>({entityType:'product',dataSource:products(300),filters:[{key:'category',label:'Chủng loại',options:'auto'}],
  columns:[{key:'code',label:'Mã sản phẩm',width:120},{key:'name',label:'Tên sản phẩm'},{key:'gold',label:'Tuổi vàng',width:90}],getMeta:x=>[x.category,x.gold]}),true],
  ['Material Picker',()=>({entityType:'material',dataSource:materials,columns:[{key:'code',label:'Mã vật tư',width:100},{key:'name',label:'Tên vật tư'},{key:'unit',label:'ĐVT',width:60}]})]]);

 /* 6. Form Field Trigger (Form Fields peoplepicker / entitypicker): chips / +N / count; click opens the dialog. */
 const pp=(extra={})=>({dataSource:P200,filters:[deptFilter],getStatus:statusTone,...extra});
 fieldCard('field','ft-empty','Chưa chọn · bắt buộc','Người theo dõi (bắt buộc). Nhấn “Kiểm tra” để xem lỗi theo Form Field Standard.',{type:'peoplepicker',label:'Người theo dõi',required:true,selection:pp()},[],(c,ctl)=>{const b=button('Kiểm tra','',false);b.dataset.sddValidate='';b.onclick=()=>ctl.validate?.({show:true});c.querySelector('.sdd-field').after(b);});
 fieldCard('field','ft-few','Chọn ít','Người nhận thông báo: Chip cho từng người.',{type:'peoplepicker',label:'Người nhận thông báo',selection:pp()},['NV00001','NV00004']);
 fieldCard('field','ft-many','Chọn nhiều (+N)','Nhân viên áp dụng: Chip đầu + “+N”, mở lại dialog với danh sách đã chọn.',{type:'peoplepicker',label:'Nhân viên áp dụng',selection:pp()},P200.slice(0,25).map(x=>x.id));
 fieldCard('field','ft-count','Hiển thị số lượng','display: count — “Đã chọn n nhân viên” khi danh sách lớn.',{type:'peoplepicker',label:'Nhân viên áp dụng',display:'count',selection:pp({entityType:'employee',selectAllScope:'results'})},P200.slice(0,120).map(x=>x.id));
 fieldCard('field','ft-entity','Entity Picker trong Form','entitypicker: Chức danh áp dụng.',{type:'entitypicker',label:'Chức danh áp dụng',selection:{entityType:'jobTitle',dataSource:titles,getStatus:statusTone,filters:[deptFilter]}},['CD-01']);
 fieldCard('field','ft-disabled','Đối tượng không đủ điều kiện','Nhân sự không hoạt động bị khóa trong dialog.',{type:'peoplepicker',label:'Người phê duyệt',selection:pp({isItemDisabled:disabledInactive})},[]);
 fieldCard('field','ft-server','Loading / API Error','Dialog lấy dữ liệu server-side (Mock): lần đầu lỗi → Thử lại.',{type:'peoplepicker',label:'Người theo dõi',selection:{dataSource:mockServer(P200,{delay:500,failFirst:true})}},[]);
 fieldCard('field','ft-long','Long Content & Overflow','Tên rất dài: chip cắt “…”, +N, tooltip đầy đủ.',{type:'peoplepicker',label:'Người theo dõi',selection:{dataSource:LONG}},LONG.slice(0,6).filter((x,i)=>i%2).map(x=>x.id));
 fieldCard('field','ft-readonly','Read-only','readOnly: chỉ hiển thị, không mở dialog.',{type:'peoplepicker',label:'Người tạo phiếu',readOnly:true,selection:pp()},['NV00002']);
 fieldCard('field','ft-stress','Stress Test 2.000','Trường mở People Picker 2.000 nhân viên; giá trị trả về là danh sách ID.',{type:'peoplepicker',label:'Nhân viên áp dụng',display:'count',selection:{dataSource:P2000,filters:[deptFilter],isItemDisabled:disabledInactive,entityType:'employee'}},[]);

 /* 7. Embedded Table Trigger: “+ Thêm …” in the Section Header, result in a lean Embedded Table. */
 tableCard('table','et-users','Người dùng','Thêm người dùng → People Picker → bảng (STT, MSNV, Họ và tên, Phòng ban, Chức danh). Không checkbox / bulk trong bảng.',{label:'Thêm người dùng',source:P200,schema:userCols,dialog:{entityType:'user',filters:[deptFilter],getStatus:statusTone,isItemDisabled:disabledInactive}});
 tableCard('table','et-titles','Chức danh','Thêm chức danh → Entity Picker; mở lại với 3 chức danh đã có.',{label:'Thêm chức danh',source:titles,schema:titleCols,initial:['CD-01','CD-02','CD-03'],dialog:{entityType:'jobTitle',filters:[deptFilter],getStatus:statusTone}});
 tableCard('table','et-long','Long Content','Nội dung dài trong bảng: ô giữ 36px, xem đầy đủ khi mở ô.',{label:'Thêm nhân viên',source:LONG,schema:userCols,initial:LONG.slice(0,4).map(x=>x.id),dialog:{entityType:'employee'}});
 tableCard('table','et-stress','Stress Test 2.000','Nguồn 2.000 nhân viên; bảng giới hạn chiều cao 300px và cuộn bên trong.',{label:'Thêm nhân viên',source:P2000,schema:userCols,dialog:{entityType:'employee',filters:[deptFilter],isItemDisabled:disabledInactive}});

 function show(key){if(!views.has(key))return;state.view=key;layout.setTabs?.({primary:key,secondaryItems:[]});for(const [k,h]of views)h.hidden=k!==key;}
 return {activate(){section.hidden=false;show(state.view);},deactivate(){S.active()?.close();},show,
  snapshot:()=>({view:state.view,cards:[...cards.keys()],views:Object.fromEntries([...views].map(([k,h])=>[k,[...h.querySelectorAll('[data-sdd]')].map(c=>c.dataset.sdd)])),results:Object.fromEntries(results),values:Object.fromEntries(values),tables:Object.fromEntries(tables),size,dialog:S.inspect()}),
  destroy(){cleanups.forEach(f=>f());section.replaceChildren();}};
}});
