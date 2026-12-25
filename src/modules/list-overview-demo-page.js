/* List Overview Demo (Component › List Overview Demo). Playground of SEVAGO_LIST_OVERVIEW (v1.0-draft):
   Statistic Cards · Interactive Cards · Distribution Chart · Combined Overview · UI States · Responsive & Stress Test.
   Every tab mounts the real shared panel above a real Master Table (SEVAGO_UI.createTable) fed by the same rows.
   Data: the shared employee source SEVAGO_HRM_DATA.list() (read-only, current demo role). Stress / long-label /
   many-category rows are derived copies labelled "Synthetic Mock" and never written back. */
window.SEVAGO_LIST_OVERVIEW_DEMO_PAGE=Object.freeze({create({section}){
 const LO=SEVAGO_LIST_OVERVIEW,button=SEVAGO_RECORD.button;
 const el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 section.dataset.pageId='list-overview-demo';section.classList.add('sevago-config-page','lod-page');
 const VIEWS=[{key:'cards',label:'Statistic Cards'},{key:'interactive',label:'Interactive Cards'},{key:'chart',label:'Distribution Chart'},{key:'combined',label:'Combined Overview'},{key:'states',label:'UI States'},{key:'stress',label:'Responsive & Stress Test'}];
 const state={view:'cards',active:false};
 const layout=SEVAGO_UI.createDataPage({section,title:'List Overview Demo',primaryTabs:{label:'Nhóm List Overview',items:VIEWS,onChange:key=>show(key)}});
 layout.header?.setScopeSelector?.(el('span','lod-mock','v1.0-draft · Pending Product Design Review · Dữ liệu nhân sự dùng chung (Mock)'));
 const body=el('div','lod-body');layout.slot.append(body);
 const demos=new Map();

 /* ---------- data: the shared employee source only ---------- */
 const H=()=>window.SEVAGO_HRM_DATA;
 function baseRows(){try{return H().list().filter(r=>!String(r.id).startsWith('SYN-')).map(r=>({id:r.id,code:r.code,person:r.person,department:r.department,title:r.title,gender:r.gender,employment_type:r.employment_type,employment_status:r.employment_status,legal_entity:r.legal_entity,source:'Nhân sự (SEVAGO_HRM_DATA)'}));}catch(e){return [];}}
 const LONG=['Phòng Kiểm soát chất lượng sản phẩm trang sức và kim loại quý khu vực phía Nam','Ban Điều phối kế hoạch sản xuất liên nhà máy và chuỗi cung ứng nguyên vật liệu'];
 function derive(count,{longLabels=false,categories=0}={}){const base=baseRows();if(!base.length||!count)return [];const out=[];
  for(let i=0;i<count;i++){const b=base[i%base.length],copy=i>=base.length;const r={...b};
   if(copy){r.id='SYN-'+String(i+1).padStart(5,'0');r.code=r.id;r.person={...(b.person||{}),code:r.id};r.source='Synthetic Mock (stress)';}
   if(categories)r.department='Đơn vị '+String(i%categories+1).padStart(2,'0')+(longLabels?' · '+LONG[i%2]:'');else if(longLabels&&i%3===0)r.department=LONG[i%2];
   out.push(r);}return out;}
 const COLS=[{key:'code',label:'MSNV',type:'text',width:120},{key:'person',label:'Nhân sự',type:'person',width:240},{key:'department',label:'Phòng ban',type:'select',width:260},{key:'title',label:'Chức danh',type:'text',width:200},
  {key:'gender',label:'Giới tính',type:'select',width:110,options:['Nam','Nữ','Khác']},{key:'employment_type',label:'Loại nhân sự',type:'select',width:130,options:['Chính thức','Thử việc'],tag:{colorMap:{'Chính thức':'green','Thử việc':'blue'}}},
  {key:'employment_status',label:'Trạng thái làm việc',type:'select',width:170,options:['Đang làm việc','Nghỉ chế độ','Nghỉ không lương','Nghỉ việc'],tag:{colorMap:{'Đang làm việc':'green','Nghỉ chế độ':'orange','Nghỉ không lương':'neutral','Nghỉ việc':'red'}}},
  {key:'source',label:'Nguồn',type:'text',width:220}];
 const WORK={field:'employment_status',op:'eq',value:'Đang làm việc'};
 const CARDS=[{id:'working',label:'Đang làm việc',tone:'success',filter:[WORK]},{id:'official',label:'Chính thức',tone:'brand',filter:[WORK,{field:'employment_type',op:'eq',value:'Chính thức'}]},{id:'probation',label:'Thử việc',tone:'info',filter:[WORK,{field:'employment_type',op:'eq',value:'Thử việc'}]},
  {id:'leave',label:'Nghỉ chế độ',tone:'warning',filter:[{field:'employment_status',op:'eq',value:'Nghỉ chế độ'}]},{id:'unpaid',label:'Nghỉ không lương',tone:'neutral',filter:[{field:'employment_status',op:'eq',value:'Nghỉ không lương'}]},{id:'resigned',label:'Đã nghỉ việc',tone:'danger',filter:[{field:'employment_status',op:'eq',value:'Nghỉ việc'}]}];
 const GROUPS=[{key:'gender',label:'Giới tính',field:'gender',order:['Nam','Nữ','Khác'],colors:{'Nam':'#2970ff','Nữ':'#ee46bc','Khác':'#7a5af8'}},{key:'department',label:'Phòng ban',field:'department'},{key:'type',label:'Loại nhân sự',field:'employment_type',order:['Chính thức','Thử việc']},{key:'status',label:'Trạng thái làm việc',field:'employment_status',order:['Đang làm việc','Nghỉ chế độ','Nghỉ không lương','Nghỉ việc']}];

 /* ---------- one demo = description + shared panel + shared Master Table on the same rows ---------- */
 function demo(key,{hint,panel,rows=()=>baseRows(),tools}){const view=el('div','lod-view');view.dataset.lodView=key;view.hidden=true;body.append(view);
  const intro=el('div','lod-intro');intro.append(el('p','lod-hint',hint));const bar=el('div','lod-tools');if(tools)intro.append(bar);view.append(intro);
  const frame=el('div','lod-frame');view.append(frame);
  // Integration order as on a real page: Overview Panel → Page Header (toggle → secondary → primary → More) → Toolbar → Table.
  const ph=el('div','lod-panel'),pageSection=el('section','lod-page-mock');frame.append(ph,pageSection);
  const pageLayout=SEVAGO_UI.createDataPage({section:pageSection,title:'Danh sách nhân sự (demo)'}),th=el('div','lod-table');pageLayout.slot.append(th);
  const d={key,view,frame,rows:[],panel:null,table:null,tablePromise:null,make:panel,rowsFn:rows,bar,timing:null};
  d.mount=()=>{if(d.panel)return d.tablePromise;d.rows=d.rowsFn();d.panel=LO.create(ph,{enabled:true,approval:'Component Demo',userId:'demo-user',moduleId:'component',pageId:'list-overview-demo',id:key,unit:'nhân sự',totalLabel:'Tổng nhân sự',...d.make(),table:()=>d.table?.api||null});
   d.tablePromise=SEVAGO_UI.createTable(th,{id:'lod-'+key,moduleId:'component',pageId:'list-overview-demo',userId:'demo-user',storageKey:'sevago-lod-'+key+'-v1',title:'Danh sách demo',schema:COLS,primaryKey:'id',data:d.rows,columnGroups:false,toolIds:['refresh'],
    toolbar:{label:'Công cụ bảng '+key,features:{date:false}},defaultPinnedColumns:['person'],searchPlaceholder:'Tìm MSNV hoặc họ tên...',reloadData:async()=>d.rows,onFiltersChange:p=>d.panel?.syncFilters(p)})
    .then(t=>{d.table=t;d.panel.setRows(d.rows);
     const exp=button('Xuất Excel','download'),add=button('Thêm nhân sự','plus',true);exp.onclick=add.onclick=()=>SEVAGO_TOAST.show('Thao tác minh họa trong Demo (không ghi dữ liệu).');
     pageLayout.header.setActions([...(d.panel.toggleButton?[{element:d.panel.toggleButton,leading:true,priority:200}]:[]),{element:exp,priority:60},{element:add,primary:true,priority:100}]);if(state.view!==key||!state.active)t.api.suspend();return t;});return d.tablePromise;};
  d.setRows=rows=>{const t0=performance.now();d.rows=rows;d.table?.api.setData(rows);d.panel?.setRows(rows);d.timing=Math.round(performance.now()-t0);return d.timing;};
  if(tools)tools(d);demos.set(key,d);return d;}

 demo('cards',{hint:'Display Only: Statistic Card chỉ hiển thị số liệu của phạm vi tổng quan, không lọc bảng (interactive: false). Cấu hình display: "cards".',panel:()=>({title:'Tổng quan nhân sự',display:'cards',interactive:false,cards:CARDS,cardColumns:6})});
 demo('interactive',{hint:'Interactive: nhấn Card để áp bộ lọc vào Master Table (đưa về trang 1), nhấn lại hoặc bấm × ở chỉ báo để bỏ lọc. Chính thức / Thử việc là nhóm con của Đang làm việc. Card Disabled: ví dụ "Ứng viên" chưa có nguồn dữ liệu.',
  panel:()=>({title:'Tổng quan nhân sự',display:'cards',cards:[...CARDS,{id:'disabled',label:'Ứng viên (chưa có nguồn)',tone:'neutral',filter:[{field:'employment_status',op:'eq',value:'Ứng viên'}],disabled:'Chưa có nguồn dữ liệu Tuyển dụng (ví dụ Disabled).',share:false}],cardColumns:4})});
 demo('chart',{hint:'Distribution Chart: donut + legend + tooltip (tên nhóm, số lượng, tỷ lệ). Đổi tiêu chí phân loại; nhấn segment hoặc legend để lọc, nhấn lại để bỏ. Legend cuộn độc lập, chiều cao panel không đổi.',panel:()=>({title:'Cơ cấu nhân sự',display:'chart',groupBy:GROUPS,defaultGroupBy:'department'})});
 demo('combined',{hint:'Combined Overview (cấu hình áp dụng cho Nhân sự › Danh sách nhân sự): Chart 40% / Cards 60%, Overview Toggle ghi nhớ theo User + Module + Page. Governance: mặc định Disabled — chỉ render khi Page Configuration có enabled: true + moduleId + pageId (kiểm tra trực tiếp: create() không cấu hình → '+(LO.create(document.createElement('div'),{})===null?'null, không render':'LỖI')+').',panel:()=>({title:'Tổng quan nhân sự',cards:CARDS,groupBy:GROUPS,defaultGroupBy:'gender'})});

 /* ---------- UI States ---------- */
 const STATES=[{id:'ready',label:'Bình thường'},{id:'loading',label:'Loading'},{id:'empty',label:'Empty Data'},{id:'zero',label:'Zero Value'},{id:'error',label:'API Error'},{id:'denied',label:'Permission Restricted'},{id:'long',label:'Long Labels'},{id:'large',label:'Large Numbers'},{id:'many',label:'Many Categories'},{id:'collapsed',label:'Collapsed Overview'}];
 const statesDemo=demo('states',{hint:'Chọn trạng thái để xem panel thật ở từng tình huống. Large Numbers dùng 10.000 bản ghi Synthetic Mock; Many Categories 40 phòng ban.',
  panel:()=>({title:'Tổng quan nhân sự',cards:CARDS,groupBy:GROUPS,defaultGroupBy:'department',onRetry:()=>setDemoState('ready')}),
  tools:d=>{for(const s of STATES){const b=button(s.label);b.dataset.lodState=s.id;b.onclick=()=>setDemoState(s.id);d.bar.append(b);}}});
 async function setDemoState(id){const d=statesDemo;await d.mount();d.state=id;for(const b of d.bar.querySelectorAll('[data-lod-state]'))b.setAttribute('aria-pressed',String(b.dataset.lodState===id));
  if(id!=='collapsed')d.panel.collapse(false);
  if(id==='loading'){d.panel.setState('loading');return;}if(id==='error'){d.panel.setState('error');return;}if(id==='denied'){d.panel.setState('denied');return;}
  d.panel.setState('ready');
  const rows=id==='empty'?[]:id==='zero'?baseRows().filter(r=>r.employment_status==='Đang làm việc'):id==='long'?derive(200,{longLabels:true}):id==='large'?derive(10000):id==='many'?derive(400,{categories:40}):baseRows();
  d.setRows(rows);if(id==='collapsed')d.panel.collapse(true);}

 /* ---------- Responsive & Stress ---------- */
 const SIZES=[0,1,200,1000,10000],WIDTHS=[{id:'full',label:'100%'},{id:'1440',label:'1440px'},{id:'1024',label:'1024px'},{id:'768',label:'768px'},{id:'480',label:'480px'}];
 const stress=demo('stress',{hint:'Số bản ghi 0 / 1 / 200 / 1.000 / 10.000, nhiều nhóm, tên phòng ban dài và độ rộng vùng chứa khác nhau. Thời gian = setData bảng + tính lại panel (đo trên trình duyệt hiện tại).',
  panel:()=>({title:'Tổng quan nhân sự',cards:CARDS,groupBy:GROUPS,defaultGroupBy:'department'}),
  tools:d=>{const out=el('span','lod-timing');out.dataset.lodTiming='';
   for(const n of SIZES){const b=button(n.toLocaleString('vi-VN')+' bản ghi');b.dataset.lodSize=n;b.onclick=async()=>{await d.mount();const t=d.setRows(n===200?baseRows():derive(n));out.textContent=n.toLocaleString('vi-VN')+' bản ghi · '+t+' ms';};d.bar.append(b);}
   const many=button('40 nhóm + tên dài');many.dataset.lodSize='many';many.onclick=async()=>{await d.mount();const t=d.setRows(derive(1000,{categories:40,longLabels:true}));out.textContent='1.000 bản ghi · 40 nhóm · '+t+' ms';};d.bar.append(many);
   for(const w of WIDTHS){const b=button(w.label);b.dataset.lodWidth=w.id;b.onclick=()=>{d.frame.style.maxWidth=w.id==='full'?'':w.id+'px';d.frame.dataset.width=w.id;};d.bar.append(b);}
   d.bar.append(out);}});

 function show(key){if(!demos.has(key))return;state.view=key;layout.setTabs?.({primary:key,secondaryItems:[]});
  for(const [k,d]of demos){d.view.hidden=k!==key;if(k!==key)d.table?.api.suspend();}
  const d=demos.get(key);d.mount().then(t=>{if(state.active&&state.view===key)t?.api.resume();});if(key==='states'&&!d.state)setDemoState('ready');}
 return {activate(){state.active=true;section.hidden=false;show(state.view);},deactivate(){state.active=false;for(const d of demos.values())d.table?.api.suspend();},show,
  demo:key=>demos.get(key)||null,setState:setDemoState,
  snapshot:()=>({view:state.view,panels:Object.fromEntries([...demos].filter(([,d])=>d.panel).map(([k,d])=>[k,d.panel.snapshot()])),tables:Object.fromEntries([...demos].filter(([,d])=>d.table).map(([k,d])=>[k,d.table.api.getRows().length])),timing:stress.timing}),
  destroy(){for(const d of demos.values()){d.panel?.destroy();d.table?.destroy();}section.replaceChildren();}};
}});
