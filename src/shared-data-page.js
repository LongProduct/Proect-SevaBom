/* SEVAGO Master Layout v1.0: composition only; no record state or grid algorithms. */
(()=>{
'use strict';
 function mountColumnGroups(doc,{schema,compatibility=false}){
  const scroll=doc.querySelector('#table-scroll'),region=scroll.parentElement,head=doc.querySelector('#head-row');
  const band=doc.createElement('div');band.className='sevago-column-groups'+(compatibility?' bag-column-groups':'');band.setAttribute('aria-label','Nhóm cột');region.insertBefore(band,scroll);
  const style=doc.createElement('style');style.textContent='.grid-region{flex-direction:column}.sevago-column-groups{position:relative;flex:0 0 24px;height:24px;overflow:hidden;background:#f3f3f6;border-bottom:1px solid var(--grid-border);user-select:none}.sevago-column-group{position:absolute;top:0;height:24px;box-sizing:border-box;border-right:1px solid var(--grid-border);background:#f3f3f6;line-height:24px;font-size:12px;font-weight:500;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:0 8px}.sevago-column-group.pinned{z-index:2}';doc.head.append(style);
  const definitions=new Map(schema.map(c=>[c.key,c]));let raf=0;
  function paint(){raf=0;const origin=band.getBoundingClientRect();band.style.width=scroll.clientWidth+'px';const segments=[];
   for(const th of head.children){const key=th.dataset.key,definition=definitions.get(key),group=definition?.group||'',pin=th.classList.contains('pinned')?'pinned':th.classList.contains('right-pinned')?'right':'normal',r=th.getBoundingClientRect(),last=segments.at(-1);th.setAttribute('aria-label',group?group+' / '+definition.label:definition?.label||(th.classList.contains('row-check')?'Chọn bản ghi':'Thao tác'));if(last&&last.group===group&&last.pin===pin&&Math.abs(last.right-r.left)<2){last.right=r.right;}else segments.push({group,pin,left:r.left,right:r.right});}
   band.replaceChildren(...segments.map(s=>{const el=doc.createElement('div');el.className='sevago-column-group'+(compatibility?' bag-column-group':'')+(s.pin!=='normal'?' pinned':'');el.textContent=s.group;el.title=s.group;el.style.left=(s.left-origin.left)+'px';el.style.width=(s.right-s.left)+'px';return el;}));
  }
  const schedule=()=>{if(!raf)raf=doc.defaultView.requestAnimationFrame(paint);};
  const mutation=new doc.defaultView.MutationObserver(schedule);mutation.observe(head,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
  const resize=new doc.defaultView.ResizeObserver(schedule);resize.observe(scroll);scroll.addEventListener('scroll',schedule,{passive:true});doc.addEventListener('sevago:grid-geometry',schedule);paint();
  return {destroy(){mutation.disconnect();resize.disconnect();scroll.removeEventListener('scroll',schedule);doc.removeEventListener('sevago:grid-geometry',schedule);doc.defaultView.cancelAnimationFrame(raf);band.remove();style.remove();}};
 }

 const DEFAULT_TOOL_ORDER=Object.freeze(['filter','sort','group','query-divider','search','columns','views','actions-divider','refresh','export','more']);
 // Update 13: same order in two groups; everything from Columns on is aligned to the right edge.
 const RIGHT_TOOLS=new Set(DEFAULT_TOOL_ORDER.slice(DEFAULT_TOOL_ORDER.indexOf('columns')));
 function mountToolbar(doc,{api,quickFilters=[],label='Công cụ bảng',features={},compatibility=false,exportAction,exportTitle}={}){
  const toolbar=doc.querySelector('.toolbar'),right=toolbar.querySelector('.toolbar-right'),left=doc.createElement('div'),end=doc.createElement('div'),cleanup=[],originalChildren=[...toolbar.children],restores=[];
  const icon=name=>SEVAGO_ICON.create({name:name==='tag'?'tagLabel':name,size:16},{document:doc});
  const toolbarIcon=name=>SEVAGO_ICON.create({name:'toolbar'+name[0].toUpperCase()+name.slice(1),size:16,fill:0,weight:400,grade:0,opticalSize:20,color:'currentColor'},{document:doc});
  toolbar.classList.add('sevago-toolbar');left.className='sevago-toolbar-left'+(compatibility?' bag-toolbar-left':'');left.setAttribute('role','group');left.setAttribute('aria-label',label);
  end.className='sevago-toolbar-end';end.setAttribute('role','group');end.setAttribute('aria-label','Cột, chế độ xem và thao tác bảng');end.append(right);
  const selectors={filter:'#filter',sort:'#sort',group:'#group',search:'.search',date:'.date',status:'#status',columns:'#columns',more:'#more-tools'};
  const controls=new Map(Object.entries(selectors).map(([key,selector])=>{const node=toolbar.querySelector(selector);return [key,key==='status'?node.closest('label'):node];})),shortcuts=[];
  for(const spec of quickFilters){const node=spec.element||doc.querySelector(spec.selector||'#'+spec.key);if(!node)throw Error('Quick filter control not found: '+spec.key);const control=node.closest('label')||node;controls.set(spec.key,control);
   if(spec.options){node.replaceChildren(...[{key:'',label:spec.allLabel||'Tất cả'},...spec.options.map(x=>typeof x==='string'?{key:x,label:x}:x)].map(item=>{const option=doc.createElement('option');option.value=item.key;option.textContent=item.label;return option;}));}
   if(spec.onChange)node.onchange=()=>spec.onChange(node.value,api);
   if(spec.disabled!==undefined)node.disabled=Boolean(spec.disabled);if(spec.title)control.title=node.title=spec.title;if(spec.description)node.setAttribute('aria-description',spec.description);
   if(spec.getValue){const sync=()=>node.value=spec.getValue(api)||'',observer=new doc.defaultView.MutationObserver(sync);observer.observe(doc.querySelector('#filter-count'),{childList:true,attributes:true,attributeFilter:['hidden']});sync();cleanup.push(()=>observer.disconnect());}
   if(features[spec.key]!==false)shortcuts.push({...spec,node,label:spec.label||(spec.key==='date'?'Ngày tạo':spec.key==='status'?'Trạng thái':control.textContent.trim()||spec.key),getValue:spec.getValue?()=>spec.getValue(api):undefined});
  }
  function remember(node){const children=[...node.childNodes],className=node.className,title=node.getAttribute('title'),aria=node.getAttribute('aria-label'),click=node.onclick;restores.push(()=>{node.replaceChildren(...children);node.className=className;for(const [key,value]of [['title',title],['aria-label',aria]])value==null?node.removeAttribute(key):node.setAttribute(key,value);node.removeAttribute('data-toolbar-tool');node.removeAttribute('aria-pressed');node.onclick=click;});}
  for(const [key,name]of [['filter','Bộ lọc'],['sort','Sắp xếp'],['group','Nhóm dữ liệu'],['columns','Quản lý cột'],['more','Công cụ khác']]){const node=controls.get(key),count=node.querySelector('#filter-count,.toolbar-count');remember(node);node.dataset.toolbarTool=key;node.classList.add('sevago-tool');node.title=name;node.setAttribute('aria-label',name);node.setAttribute('aria-haspopup',key==='more'?'menu':'dialog');node.setAttribute('aria-expanded','false');node.replaceChildren(toolbarIcon(key),...(key==='filter'?[Object.assign(doc.createElement('span'),{textContent:name})]:[]),...(count?[count]:[]));if(key!=='filter')node.classList.add('sevago-icon-tool');const open=node.onclick;node.onclick=e=>{if(node.getAttribute('aria-expanded')==='true'){api.dismissTransient();return;}open?.(e);};}
  const views=doc.createElement('button');views.id='views';views.type='button';views.className='btn sevago-tool sevago-views-tool';views.dataset.popupTrigger='';views.dataset.toolbarTool='views';views.setAttribute('aria-haspopup','menu');views.setAttribute('aria-expanded','false');const name=doc.createElement('span');name.className='view-current';views.append(toolbarIcon('views'),name,toolbarIcon('dropdown'));views.onclick=()=>{if(views.getAttribute('aria-expanded')==='true')api.dismissTransient();else api.openToolbarMenu('views',views);};controls.set('views',views);
  const refresh=doc.createElement('button');refresh.id='refresh-data';refresh.type='button';refresh.className='btn sevago-tool sevago-icon-tool';refresh.dataset.toolbarTool='refresh';refresh.setAttribute('aria-label','Làm mới dữ liệu');refresh.append(toolbarIcon('refresh'));refresh.onclick=()=>api.refresh();controls.set('refresh',refresh);
  const exporter=doc.createElement('button');exporter.id='export-data';exporter.type='button';exporter.className='btn sevago-tool sevago-icon-tool';exporter.dataset.toolbarTool='export';exporter.dataset.popupTrigger='';exporter.title=exportAction&&exportTitle||'Xuất dữ liệu';exporter.setAttribute('aria-label','Xuất dữ liệu');exporter.setAttribute('aria-haspopup','dialog');exporter.setAttribute('aria-expanded','false');exporter.append(toolbarIcon('export'));exporter.onclick=()=>{if(exporter.getAttribute('aria-expanded')==='true')api.dismissTransient();else api.openToolbarMenu('export',exporter);};controls.set('export',exporter);
  for(const key of ['query-divider','actions-divider']){const divider=doc.createElement('span');divider.className='sevago-toolbar-divider';divider.dataset.toolbarTool=key;divider.setAttribute('aria-hidden','true');controls.set(key,divider);}
  const primary=right.querySelector('#create');if(primary&&api.getDemoSettings()){remember(primary);const label=primary.textContent.trim(),text=doc.createElement('span');text.className='sevago-action-label';text.textContent=label;primary.replaceChildren(icon('settings'),text);primary.setAttribute('aria-label',label);}
  const search=controls.get('search');search.dataset.toolbarTool='search';const searchIcon=search.querySelector(':scope>img,:scope>.ico');if(searchIcon){const replacement=toolbarIcon('search');searchIcon.replaceWith(replacement);restores.push(()=>replacement.replaceWith(searchIcon));}
  for(const [id,key]of [['search-values-chip','dropdown'],['search-settings','more'],['search-close','clear']]){const button=doc.querySelector('#'+id),old=button?.querySelector('.ico');if(old){const replacement=toolbarIcon(key);old.replaceWith(replacement);restores.push(()=>replacement.replaceWith(old));}}
  // The compact contract owns ordering. Old per-page order arrays cannot reinsert quick/demo controls.
  for(const key of DEFAULT_TOOL_ORDER){const control=controls.get(key);if(features[key]===false){control.hidden=true;continue;}(RIGHT_TOOLS.has(key)?end:left).append(control);}
  const bank=doc.createElement('div');bank.hidden=true;bank.className='sevago-toolbar-legacy-controls';for(const control of controls.values())if(!left.contains(control)&&!end.contains(control))bank.append(control);
  const owned=new Set(controls.values());for(const control of originalChildren)if(control!==right&&!owned.has(control))right.append(control);
  toolbar.replaceChildren(left,end,bank);const scroll=()=>api.dismissTransient();for(const node of [left,toolbar]){node.addEventListener('scroll',scroll,{passive:true});cleanup.push(()=>node.removeEventListener('scroll',scroll));}
  const style=doc.createElement('style');style.textContent=`
   .toolbar.sevago-toolbar{gap:8px;overflow:visible;align-items:center;flex:0 0 32px;height:32px;min-height:32px;max-height:32px;margin:0 0 8px}
   .sevago-toolbar-left{display:flex;align-items:center;gap:8px;flex:0 1 auto;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;height:32px}
   .sevago-toolbar-left::-webkit-scrollbar{display:none}.sevago-toolbar-left>*{flex-shrink:0}
   .sevago-toolbar-end{display:flex;align-items:center;gap:8px;flex:0 0 auto;height:32px;margin-left:auto}
   .sevago-toolbar .toolbar-right:not(:has(>:not([hidden]))){display:none}
   .sevago-toolbar .sevago-tool{box-sizing:border-box;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;flex:0 0 auto;height:32px;min-height:32px;max-height:32px;padding:0 8px;border:0;border-radius:4px;white-space:nowrap;font:500 14px/20px Inter,Arial,sans-serif;color:var(--muted,#4c4d4d)}
   .sevago-toolbar .sevago-tool:hover{background:#e6eeed}.sevago-toolbar .sevago-tool:is(.active,[aria-expanded=true]){background:#e6eeed;color:var(--brand,#07554b)}
   .sevago-toolbar .sevago-icon-tool{width:32px;min-width:32px;padding:0}.sevago-toolbar #more-tools{width:32px}.sevago-toolbar .toolbar-count{position:absolute;right:0;top:0;line-height:12px;font-size:10px;pointer-events:none}
   .sevago-toolbar .sevago-views-tool .view-current{max-width:130px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
   .sevago-toolbar-divider{height:24px;width:1px;background:#e0e3e5;flex:none}
   .sevago-toolbar-divider:is(:last-child,.toolbar-right+*){display:none}
   .sevago-toolbar .search{box-sizing:border-box;flex:0 0 320px;width:320px;min-width:320px;max-width:320px;height:32px;padding:0 8px;gap:6px}
   .sevago-toolbar .search #search-settings.active{background:#e6eeed;color:var(--brand,#07554b)}
   .sevago-toolbar .search>.sevago-icon{order:-1}.sevago-toolbar .search .ico{width:16px;height:16px}
   .sevago-toolbar .toolbar-right{margin:0;flex:0 0 auto;gap:8px;display:flex;align-items:center;height:32px}.sevago-toolbar .toolbar-right>button{height:32px;min-height:32px;max-height:32px}
   .sevago-toolbar #create{font-size:14px;font-weight:500;padding:6px 12px;gap:8px}.sevago-toolbar #create .ico{width:16px;height:16px}
   .sevago-toolbar-legacy-controls[hidden]{display:none!important}.sevago-toolbar [hidden]{display:none!important}
   .sevago-toolbar #refresh-data[aria-busy=true]>.sevago-icon{animation:sevago-toolbar-spin 1s linear infinite}
   @keyframes sevago-toolbar-spin{to{transform:rotate(360deg)}}
   @media(prefers-reduced-motion:reduce){.sevago-toolbar #refresh-data[aria-busy=true]>.sevago-icon{animation:none}}
   @media(max-width:850px){.sevago-toolbar .sevago-views-tool .view-current{max-width:72px}}
   @media(max-width:600px){.sevago-toolbar .sevago-views-tool{width:32px;min-width:32px;padding:0}.sevago-toolbar .sevago-views-tool>:not(:first-child){display:none}}
   /* Phone-width tables cannot hold both groups: the whole row scrolls, as one line. */
   @media(max-width:420px){.toolbar.sevago-toolbar{overflow-x:auto;overflow-y:hidden;scrollbar-width:none}.toolbar.sevago-toolbar::-webkit-scrollbar{display:none}.sevago-toolbar-left{flex:0 0 auto;overflow:visible}}
   @media(max-width:850px){.sevago-toolbar #create>span:not(.sevago-icon){display:none}.sevago-toolbar #create{width:32px;padding:6px}.sevago-toolbar #create .ico{width:16px;height:16px}}
  `;doc.head.append(style);
  api.configureToolbar({quickFilters:shortcuts,exportAction,exportTitle,icon,iconReady:SEVAGO_ICON.ready({document:doc})});
  doc.addEventListener('sevago:grid-geometry',api.syncToolbar);cleanup.push(()=>doc.removeEventListener('sevago:grid-geometry',api.syncToolbar));
  return {element:toolbar,destroy(){api.dismissTransient();cleanup.forEach(fn=>fn());restores.reverse().forEach(fn=>fn());toolbar.replaceChildren(...originalChildren);api.configureToolbar(null);style.remove();}};
 }
 function mountSelection(doc,{copyLabel,actions=[]}={},api){
  const bar=doc.querySelector('#selection-toolbar'),copy=doc.querySelector('#copy-codes'),clear=doc.querySelector('#clear-selection');
  if(copyLabel)copy.lastChild.textContent=copyLabel;
  const buttons=actions.map(action=>{if(typeof action.run!=='function')throw Error('Selection action requires run: '+action.id);const button=doc.createElement('button');button.type='button';button.className=action.primary?'primary':'btn';button.dataset.selectionAction=action.id;button.textContent=action.label;
   button.onclick=async()=>{button.disabled=true;try{await action.run(api.getSelection(),api);}catch(error){if(action.onError)action.onError(error);else api.showDialog('Không thể thực hiện thao tác',String(error.message||error));}finally{sync();}};bar.insertBefore(button,clear);return {button,action};});
  function sync(){for(const {button,action}of buttons)button.disabled=action.enabled?!action.enabled(api.getSelection(),api):false;}
  const observer=new doc.defaultView.MutationObserver(sync);observer.observe(bar,{attributes:true,attributeFilter:['hidden']});observer.observe(doc.querySelector('#selection-count'),{childList:true});sync();
  return {destroy(){observer.disconnect();buttons.forEach(({button})=>button.remove());}};
 }

 const pageLayouts=new WeakMap();
 function createPageHeader({document:doc=window.document,title,scopeSelector,actions=[]}){
  const element=doc.createElement('div');element.className='sevago-page-header';
  const left=doc.createElement('div');left.className='sevago-page-header-left';
  const heading=doc.createElement('h1');heading.className='sevago-page-title';heading.textContent=title;heading.title=title;
  left.append(heading);element.append(left);let scopeSlot=null,actionSlot=null;
  function setScopeSelector(node){scopeSlot?.remove();scopeSlot=null;if(node){scopeSlot=doc.createElement('div');scopeSlot.className='sevago-page-scope';scopeSlot.append(node);left.append(scopeSlot);}}
  function addAction(node){if(!actionSlot){actionSlot=doc.createElement('div');actionSlot.className='sevago-page-actions';element.append(actionSlot);}actionSlot.append(node);}
  function removeAction(node){if(node.parentElement===actionSlot)node.remove();if(actionSlot&&!actionSlot.children.length){actionSlot.remove();actionSlot=null;}}
  function setActions(nodes=[]){actionSlot?.remove();actionSlot=null;nodes.forEach(addAction);}
  setScopeSelector(scopeSelector);setActions(actions);
  return Object.freeze({element,titleElement:heading,setScopeSelector,setActions,addAction,removeAction,destroy(){element.remove();}});
 }
 function createDataPage({section,title,primaryTabs={},secondaryTabs={},compatibility={},pageHeader={}}){
  const doc=section.ownerDocument;section.classList.add('sevago-data-page');if(compatibility.page)section.classList.add(compatibility.page);section.replaceChildren();
  const header=createPageHeader({document:doc,title,...pageHeader});
  const panel=doc.createElement('section');panel.className='sevago-data-panel'+(compatibility.panel?' '+compatibility.panel:'');
  const primary=doc.createElement('nav');primary.className='tabs sevago-primary-tabs'+(compatibility.primary?' '+compatibility.primary:'');primary.setAttribute('role','tablist');primary.setAttribute('aria-label',primaryTabs.label||'Nhóm dữ liệu');
  const secondary=doc.createElement('nav');secondary.className='sevago-secondary-tabs'+(compatibility.secondary?' '+compatibility.secondary:'');secondary.setAttribute('role','tablist');secondary.setAttribute('aria-label',secondaryTabs.label||'Trạng thái con');
  const slot=doc.createElement('div');slot.className='sevago-grid-slot'+(compatibility.slot?' '+compatibility.slot:'');
  panel.append(primary,secondary,slot);section.append(header.element,panel);let primaryKey='',secondaryKey='',lastGroup=null,lastItems='';
  const primaryAttribute=primaryTabs.attribute||'data-primary-tab',secondaryAttribute=secondaryTabs.attribute||'data-secondary-tab';
  function render(nav,items,attribute,isPrimary=false){nav.replaceChildren(...items.map(item=>{const b=doc.createElement('button');b.type='button';if(isPrimary)b.className='tab';b.setAttribute(attribute,item.key);b.setAttribute('role','tab');b.textContent=item.label;return b;}));}
  function mark(nav,attribute,value){for(const b of nav.children){const active=b.getAttribute(attribute)===value;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));b.tabIndex=active?0:-1;}}
  render(primary,primaryTabs.items||[],primaryAttribute,true);primary.hidden=!primary.children.length;secondary.hidden=true;
  function setTabs({primary:nextPrimary='',secondary:nextSecondary='',secondaryItems=[],secondaryGroup=nextPrimary}={}){primaryKey=nextPrimary;secondaryKey=nextSecondary;const serialized=JSON.stringify(secondaryItems);if(lastGroup!==secondaryGroup||lastItems!==serialized){render(secondary,secondaryItems,secondaryAttribute);lastGroup=secondaryGroup;lastItems=serialized;}secondary.hidden=!secondaryItems.length;mark(primary,primaryAttribute,primaryKey);mark(secondary,secondaryAttribute,secondaryKey);}
  primary.onclick=e=>{const b=e.target.closest('['+primaryAttribute+']');if(b&&b.getAttribute(primaryAttribute)!==primaryKey)primaryTabs.onChange?.(b.getAttribute(primaryAttribute));};
  secondary.onclick=e=>{const b=e.target.closest('['+secondaryAttribute+']');if(b&&!secondary.hidden&&b.getAttribute(secondaryAttribute)!==secondaryKey)secondaryTabs.onChange?.(b.getAttribute(secondaryAttribute));};
  const navigate=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const buttons=[...e.currentTarget.children];if(!buttons.length)return;let index=buttons.indexOf(doc.activeElement);index=e.key==='Home'?0:e.key==='End'?buttons.length-1:(index+(e.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[index].focus();buttons[index].click();buttons[index].scrollIntoView({block:'nearest',inline:'nearest'});};primary.onkeydown=navigate;secondary.onkeydown=navigate;
  const layout=Object.freeze({section,header,panel,primary,secondary,slot,setTabs,destroy(){primary.onclick=secondary.onclick=primary.onkeydown=secondary.onkeydown=null;pageLayouts.delete(section);header.destroy();section.replaceChildren();}});pageLayouts.set(section,layout);return layout;
 }
 const gridPresentationCSS='.toolbar #create{white-space:nowrap}.floating-selection #selection-count{display:flex;gap:6px;align-items:center}.floating-selection #selection-count::before{content:"";width:18px;height:18px;display:inline-block;background:center/18px 18px no-repeat url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2718%27 height=%2718%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2307554b%27 stroke-width=%271.6%27%3E%3Cpath d=%27m5 12 4 4L19 6%27/%3E%3C/svg%3E")}.floating-selection #copy-codes{font-size:13px}.floating-selection #copy-codes .ico{display:inline-block}.grid-footer{white-space:nowrap}.grid-state p{max-width:360px}';
 async function createTable(container,options){
  const config={...options.config},schema=options.schema;
  if(!config.columns&&(options.defaultPinnedColumns||options.defaultHiddenColumns||options.defaultColumnOrder||options.defaultColumnWidths)){
   const order=[...new Set([...(options.defaultColumnOrder||[]),...schema.map(c=>c.key)])];
   config.columns=order.map(key=>schema.find(c=>c.key===key)).filter(Boolean).map(c=>({key:c.key,width:options.defaultColumnWidths?.[c.key]??c.width,hidden:options.defaultHiddenColumns?options.defaultHiddenColumns.includes(c.key):Boolean(c.hidden),pinned:options.defaultPinnedColumns?options.defaultPinnedColumns.includes(c.key):c.key===options.primaryKey}));
  }
  const data=options.dataSource?await options.dataSource():options.data;
  const moduleNode=container.closest('[data-module-id]'),pageNode=container.closest('[data-me-page],[data-page-id]');
  const host=await SEVAGO_GRID_HOST.create(container,{moduleId:moduleNode?.dataset.moduleId,pageId:pageNode?.dataset.mePage||pageNode?.dataset.pageId,...options,data,config,actions:{selection:false,...options.actions},hostCSS:gridPresentationCSS+(options.hostCSS||'')});
  const doc=host.iframe.contentDocument,mounted=[];
  if(!options.actions?.primary)doc.querySelector('#create').hidden=true;
  try{
   if(options.schema?.some(c=>c.group)&&options.columnGroups!==false)mounted.push(mountColumnGroups(doc,{schema:options.schema,compatibility:options.compatibility===true}));
   const toolbar=typeof options.toolbar==='function'?options.toolbar(host.api):options.toolbar||{};
   mounted.push(mountToolbar(doc,{api:host.api,...toolbar}));mounted.push(mountSelection(doc,options.selection,host.api));
   const pageLayout=pageLayouts.get(container.closest('.sevago-data-page'));
   const primaryActionElement=doc.querySelector('#create');
   function placePageAction(button){if(!pageLayout)return;const parent=button.parentElement,next=button.nextSibling,originalId=button.id;if(button===primaryActionElement){button.id=options.id+'-primary-action';button.dataset.pageAction='primary';}if(!button.hasAttribute('aria-label'))button.setAttribute('aria-label',button.textContent.trim());pageLayout.header.addAction(button);mounted.push({destroy(){pageLayout.header.removeAction(button);button.id=originalId;delete button.dataset.pageAction;parent.insertBefore(button,next);}});}
   if(options.actions?.primary)placePageAction(primaryActionElement);
   for(const action of options.additionalActions||[]){if(typeof action.run!=='function')throw Error('Toolbar action requires run: '+action.id);const button=doc.createElement('button');button.type='button';button.className='btn';button.dataset.businessAction=action.id;button.textContent=action.label;button.onclick=()=>action.run(host.api);doc.querySelector('.toolbar-right').append(button);mounted.push({destroy:()=>button.remove()});placePageAction(button);}
   return Object.freeze({...host,primaryActionElement,destroy(){mounted.reverse().forEach(component=>component.destroy());host.destroy();}});
  }catch(error){mounted.reverse().forEach(component=>component.destroy());host.destroy();throw error;}
 }
 function defineDataModule(definition){
  const contexts=new Map(),pages=definition.pages||[];
  if(!pages.length)throw Error('Data module requires pages.');
  const module={...definition,implemented:true,defaultPage:definition.defaultPage||pages[0].id,
   mount({state,data,navigate}){
    const doc=document,host=doc.createElement('section');host.className='sevago-module-host';host.dataset.moduleId=definition.id;
    state.navigation??={active:module.defaultPage,expanded:{},collapsed:false};state.pages??={};data.pages??={};
    const nav=SEVAGO_SHARED_SIDEBAR.create({moduleId:definition.id,label:definition.name,items:definition.sidebar||pages.map(p=>({id:p.id,label:p.title||p.name})),state:state.navigation,onNavigate:id=>navigate(definition.id,id)});
    const content=doc.createElement('section');content.className='sm-content sevago-data-content';const mounted=new Map();
    const context={state,data,content,nav,mounted,active:null,slot:null};
    if(definition.headerSlot){context.slot=definition.headerSlot({state,data});const node=context.slot.element||context.slot;node.hidden=true;SEVAGO_SHARED_HEADER.setSlot(definition.id,node);}
    host.append(nav.element,content);contexts.set(host,context);nav.restore();return host;
   },
   activate(host,{page}){
    const ctx=contexts.get(host),spec=pages.find(p=>p.id===page);if(!ctx||!spec)return;
    if(ctx.active&&ctx.active!==page){const previous=ctx.mounted.get(ctx.active);previous.section.hidden=true;previous.table?.api.suspend();}
    let instance=ctx.mounted.get(page);
    if(!instance){
     const state=ctx.state.pages[page]??={primary:spec.defaultPrimary||'',secondary:''},data=ctx.data.pages[page]??={records:[]};
     const section=document.createElement('section');section.className='sevago-config-page';section.dataset.pageId=page;ctx.content.append(section);
     const primary=spec.tabs?.primary||[],secondary=()=>spec.tabs?.secondaryByPrimary?.[state.primary]||[];
     const rows=()=>spec.selectRows?spec.selectRows(data.records,state):data.records;
     const update=()=>{layout.setTabs({primary:state.primary,secondary:state.secondary,secondaryItems:secondary()});instance.table?.api.setData(rows());};
     const layout=createDataPage({section,title:spec.title||spec.name,pageHeader:typeof spec.pageHeader==='function'?spec.pageHeader({state,data}):spec.pageHeader,primaryTabs:{items:primary,onChange(key){state.primary=key;state.secondary='';layout.secondary.scrollLeft=0;update();}},secondaryTabs:{onChange(key){state.secondary=key;update();}}});
     instance={section,layout,table:null,ready:null};ctx.mounted.set(page,instance);
     const status=SEVAGO_LOADING.create();layout.slot.append(status);
     const load=async()=>{try{data.records=JSON.parse(JSON.stringify(spec.dataSource?await spec.dataSource({state,data}):spec.data||[]));const tableOptions=typeof spec.table==='function'?spec.table({state,data}):spec.table;
       instance.table=await createTable(layout.slot,{...tableOptions,reloadData:tableOptions?.reloadData|| (async()=>{data.records=JSON.parse(JSON.stringify(spec.dataSource?await spec.dataSource({state,data}):spec.data||[]));return rows();}),id:definition.id+'-'+page,storageKey:tableOptions?.storageKey||definition.id+'-'+page+'-v1',data:rows(),totalCount:()=>data.records.length});status.remove();if(ctx.active!==page)instance.table.api.suspend();
      }catch(error){status.textContent='Không thể tải dữ liệu. Nhấn để thử lại.';status.tabIndex=0;status.onclick=()=>{instance.ready=load();};status.onkeydown=e=>{if(e.key==='Enter')status.click();};}
     };
     update();instance.ready=load();
    }
    ctx.active=page;instance.section.hidden=false;instance.table?.api.resume();ctx.nav.setActive(page);ctx.nav.restore();
    if(ctx.slot){const node=ctx.slot.element||ctx.slot;node.hidden=false;ctx.slot.show?.();}
   }
  };
  document.addEventListener('sevago:module-change',e=>{if(e.detail.id===definition.id)return;for(const ctx of contexts.values()){if(ctx.active)ctx.mounted.get(ctx.active)?.table?.api.suspend();if(ctx.slot){ctx.slot.hide?.();(ctx.slot.element||ctx.slot).hidden=true;}}});
  return Object.freeze(module);
 }
 window.SEVAGO_UI=Object.freeze({version:'1.0',DEFAULT_TOOL_ORDER,defineDataModule,createTable,createDataPage,createPageHeader,mountToolbar,mountColumnGroups,mountSelection});

})();
