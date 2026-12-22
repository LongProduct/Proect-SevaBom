/* Bag page composes the existing table factory. Scope and business data stay here. */
window.SEVAGO_BAG_PAGE=Object.freeze({create({section,state,data}){
 const repository=SEVAGO_BAG_DATA;state.appliedScope??={};state.status??='';state.secondaryStatus??='';
 const secondaryOptions=()=>repository.secondaryByPrimary[state.status]||[];
 const hasSecondary=()=>secondaryOptions().length>0;
 // Creation is not implemented by the Bag repository; never fall back to ERP creation/export.
 const createUnavailable='Chưa có luồng Thêm bag mới trong dự án. Chờ bổ sung nghiệp vụ tạo Bag.';
 const addBag=document.createElement('button');addBag.type='button';addBag.className='primary';addBag.id='manufacturing-execution-bags-primary-action';addBag.dataset.pageAction='primary';addBag.disabled=true;addBag.title=createUnavailable;addBag.setAttribute('aria-label','Thêm bag mới');addBag.setAttribute('aria-description',createUnavailable);
 const addLabel=document.createElement('span');addLabel.textContent='Thêm bag mới';addBag.append(SEVAGO_ICON.create({name:'plus',size:16,className:'ico'}),addLabel);SEVAGO_SHORTCUTS.configure(addBag,{shortcut:'F2'});
 const layout=SEVAGO_UI.createDataPage({section,title:'Danh sách bag',pageHeader:{actions:[addBag]},
  compatibility:{page:'bag-page',panel:'bag-panel',primary:'bag-tabs',secondary:'bag-secondary-tabs',slot:'bag-grid-slot'},
  primaryTabs:{label:'Trạng thái Bag',attribute:'data-bag-status',items:['',...repository.statuses].map(key=>({key,label:key||'Tất cả'})),onChange(key){clearOverview();state.status=key;state.secondaryStatus='';layout.secondary.scrollLeft=0;updateData();}},
  secondaryTabs:{label:'Trạng thái thực thi Bag',attribute:'data-bag-secondary',onChange(key){clearOverview();if(key&&!secondaryOptions().includes(key))return;state.secondaryStatus=key;updateData();}}
 });
 const slot=layout.slot,loading=SEVAGO_LOADING.create();slot.append(loading);
 let host=null,visible=true,ready=false;
 const scope=SEVAGO_BAG_SCOPE.create({getApplied:()=>state.appliedScope,onApply(applied){clearOverview();state.appliedScope={...applied};updateData();}});
 layout.header.setScopeSelector(scope.trigger);
 const authorizedRows=()=>data.records.filter(repository.authorized);
 const scopedRows=()=>authorizedRows().filter(r=>repository.inScope(r,state.appliedScope)&&(!state.status||r.status===state.status)&&(!hasSecondary()||!state.secondaryStatus||r.execution===state.secondaryStatus)&&(!state.overviewContext||SEVAGO_PRODUCTION_OVERVIEW_DATA.matches(r,state.overviewContext,state.overviewContext.now)));
 let overviewBanner=null,previousFilters=null;
 function prepareOverview(){if(!host)return;const snapshot=host.api.snapshot();previousFilters??={filters:snapshot.config.filters,filterGroups:snapshot.config.filterGroups,logic:snapshot.config.logic,query:snapshot.query,search:snapshot.search};host.api.configure({filters:[],filterGroups:[],logic:'and'});host.api.setSearch('');}
 function clearOverview(){if(!state.overviewContext)return;state.overviewContext=null;overviewBanner?.remove();overviewBanner=null;if(host&&previousFilters){host.api.configure({filters:previousFilters.filters,filterGroups:previousFilters.filterGroups,logic:previousFilters.logic});host.api.setSearch(previousFilters.search?.mode==='multi'?previousFilters.search.values:previousFilters.query||'',{match:previousFilters.search?.match||'contains',field:previousFilters.search?.field||'all'});previousFilters=null;}}
 function applyOverview(context){state.overviewContext=JSON.parse(JSON.stringify(context));state.appliedScope={...context.scope};state.status='';state.secondaryStatus='';overviewBanner?.remove();overviewBanner=document.createElement('div');overviewBanner.className='me-overview-context';const label=document.createElement('span');label.textContent='Từ Tổng quan sản xuất · '+context.label;label.title=label.textContent;const clear=document.createElement('button');clear.type='button';clear.className='btn';clear.textContent='Bỏ bộ lọc Tổng quan';clear.onclick=()=>{clearOverview();updateData()};overviewBanner.append(label,clear);layout.header.element.after(overviewBanner);prepareOverview();scope.update();updateData();}
 function updateTabs(){if(state.secondaryStatus&&!secondaryOptions().includes(state.secondaryStatus))state.secondaryStatus='';layout.setTabs({primary:state.status,secondary:state.secondaryStatus,secondaryItems:hasSecondary()?['',...secondaryOptions()].map(key=>({key,label:key||'Tất cả'})):[]});}
 function updateData(){updateTabs();if(host)host.api.setData(scopedRows());}
 scope.trigger.addEventListener('click',()=>host?.api.dismissTransient());
 // Existing assignment workbook; the shared Toolbar also keeps its general list export.
 function exportRows(api){SEVAGO_BAG_EXPORT.download(api.getRows(),repository.schema);}
 // Page configuration only; shared composition owns geometry and component controls.
 function toolbarConfiguration(){const hasCreated=data.records.some(r=>r.created&&Number.isFinite(Date.parse(r.created)));return {
  compatibility:true,label:'Công cụ và bộ lọc Bag',
  quickFilters:[
   {key:'date',disabled:!hasCreated,title:hasCreated?'Lọc theo ngày tạo Bag':'Chưa có dữ liệu Ngày tạo của Bag',description:hasCreated?'':'Chưa có dữ liệu Ngày tạo của Bag. Không dùng ngày dự kiến thay thế.'},
   {key:'status',field:'status',options:repository.statuses,allLabel:'Tất cả trạng thái',getValue:api=>api.snapshot().config.filters.find(f=>f.field==='status'&&f.op==='eq')?.value||'',onChange(value,api){const filters=api.snapshot().config.filters.filter(f=>!(f.field==='status'&&f.op==='eq'));if(value)filters.push({field:'status',op:'eq',value});api.configure({filters});}}
  ]
 };}
 async function initialize(){try{data.records=await repository.list();host=await SEVAGO_UI.createTable(slot,{
  id:'manufacturing-execution-bags',title:'Danh sách Bag · Shared Advanced Data Table',storageKey:'sevago-me-bags-grid-v1',columnGroups:true,schema:repository.schema,primaryKey:'code',data:scopedRows(),reloadData:async()=>{data.records=await repository.list();return scopedRows();},totalCount:()=>authorizedRows().length,selectionLabel:'Bag',searchPlaceholder:'Tìm kiếm Bag / Công nhân…',actions:{selection:false},toolIds:['refresh','rules','states','reset'],export:{filename:'SEVAGO_Danh_sach_bag',sheetName:'Danh sách bag',allRows:authorizedRows},compatibility:true,toolbar:toolbarConfiguration,selection:{copyLabel:'Sao chép mã'},
  onOpenRecord(record,{showDialog,esc,detailHTML}){if(!record)return;showDialog('Thông tin Bag · '+record.code,detailHTML(record,repository.schema,`<div class="field-label wide">Phạm vi sản xuất<div class="detail-value">${esc(repository.path(record))}</div></div>`));}
 });
 // Page-owned named export inside the existing Export area; the shared export engine stays intact.
 const doc=host.iframe.contentDocument,exportTrigger=doc.querySelector('#export-data');
 exportTrigger.addEventListener('click',()=>{
  const panel=doc.querySelector('.popover[aria-label="Xuất dữ liệu"]'),footer=panel?.querySelector('.panel-actions');
  if(!footer||!panel.querySelector('#run-export')||panel.querySelector('[data-bag-assignment-export]'))return;
  const button=doc.createElement('button');button.type='button';button.className='btn';button.dataset.bagAssignmentExport='';button.title='Xuất Excel phân công bag';button.setAttribute('aria-label','Xuất Excel phân công bag');button.disabled=host.primaryActionElement.disabled;
  button.style.cssText='height:32px;min-width:0;flex:1 1 0;padding:6px 12px;overflow:hidden';
  const label=doc.createElement('span');label.textContent='Xuất Excel phân công bag';label.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  button.append(SEVAGO_ICON.create({name:'download',size:16},{document:doc}),label);
  button.onclick=()=>{if(host.primaryActionElement.disabled)return;host.api.dismissTransient();exportRows(host.api);};footer.prepend(button);
 });
 loading.remove();ready=true;if(state.overviewContext)prepareOverview();updateTabs();if(visible){scope.show();host.api.resume();}else host.api.suspend();
 // Close page-owned overlays on interactions in the isolated table document.
 host.iframe.contentDocument.addEventListener('pointerdown',()=>scope.close(),true);
 return host;
 }catch(error){loading.textContent='Không thể tải danh sách Bag. Nhấn để thử lại.';loading.tabIndex=0;loading.onclick=()=>{slot.querySelector('iframe')?.remove();initialize();};return null;}}
 const promise=initialize();
 updateTabs();
 const controller={ready:promise,activate(){visible=true;if(state.pendingOverview){const pending=state.pendingOverview;delete state.pendingOverview;applyOverview(pending)}scope.show();host?.api.resume();},deactivate(){visible=false;scope.hide();host?.api.suspend();},snapshot:()=>({overviewContext:state.overviewContext?JSON.parse(JSON.stringify(state.overviewContext)):null,scope:scope.snapshot(),status:state.status,secondaryStatus:state.secondaryStatus,ready,records:data.records?.length||0,table:host?.api.snapshot()}),getHost:()=>host};
 return controller;
}});
