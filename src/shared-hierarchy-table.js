/* Hierarchy & Expandable Table — composition of the one Table Engine (v1.0-draft, 2026-12-24 ·
   Draft · Pending Product Design Review). Spec: docs/components/SHARED_COMPONENTS.md § Hierarchy & Expandable Table.
   - Inline Hierarchy and Grouped Rows are engine configuration (`hierarchy`, Grouping Engine); nothing here.
   - Expandable Detail / Multi-level: level 1 is any Master or Embedded Table; each level n+1 is an
     Embedded Table (SEVAGO_EMBEDDED_TABLE → SEVAGO_UI.createTable → SEVAGO_GRID) mounted in the engine's
     expandable detail row of level n. Recursive over `levels` (any length); `maxLevels` caps what is
     shown inline (UX: ≤ 3; deeper levels → `onOverflow`, e.g. Drawer / Detail Page).
   No table algorithm, cell renderer, CSS override of cells or engine copy lives here. Each child table is
   its own engine instance, so search, selection, sort, loading / error and columns are independent. */
window.SEVAGO_HIERARCHY_TABLE=(()=>{
 'use strict';
 // Child toolbar strip (search / actions) when enabled: level 2 = 48px, level ≥ 3 = 40px. Level 1 = shared toolbar.
 const TOOLBAR_HEIGHT=level=>level<=2?48:40;
 const TOOLBARS=['none','search','actions','search-actions','selection','search-selection'];
 let sequence=0;
 const safe=v=>String(v??'').replace(/[^\w-]/g,'_');

 // Expandable configuration for the table of levels[index-1] whose rows open levels[index].
 function expandable(levels,options={},index=1){
  if(!Array.isArray(levels)||index>=levels.length)return undefined;
  const limit=Math.max(1,Number(options.maxLevels)||3);
  if(index>=limit)return undefined;
  const level=levels[index],owner=levels[index-1]||{};
  return {indent:32,multiple:options.multiple!==false,column:owner.expandColumn,
   isExpandable:r=>{try{return level.isExpandable?Boolean(level.isExpandable(r)):true;}catch(error){console.error('Hierarchy isExpandable',error);return false;}},
   render:({record,container})=>mount(levels,index,record,container,options)};
 }

 // Level-n child table inside a detail row. Returns a Promise of {destroy}; the engine disposes it on collapse.
 async function mount(levels,index,parent,container,options){
  // toolbar / actions / selectionActions may depend on the parent record (e.g. read-only vs editable branch).
  const L=levels[index],level=index+1,read=v=>typeof v==='function'?v(parent):v,requested=read(L.toolbar),toolbar=TOOLBARS.includes(requested)?requested:'none';
  const selectionActions=read(L.selectionActions)||[];
  const search=toolbar.includes('search'),selection=toolbar.includes('selection'),actionsOn=toolbar.includes('actions')||selection;
  const id=(options.id||'hierarchy-'+(++sequence))+'-l'+level+'-'+safe(parent.id);
  const actionList=read(L.actions)||[],title=read(L.title)||'Bảng cấp '+level;
  let ctl=null,disposed=false,loadToken=0,observer=null;
  const context=()=>({parent,level,controller:ctl,api:ctl?.api,selection:ctl?ctl.api.getSelection():[],reload});
  const strip=TOOLBAR_HEIGHT(level),hasToolbar=search||actionsOn&&actionList.length;
  const hostCSS=hasToolbar?`body .content>.toolbar,body .toolbar{height:${strip}px;min-height:${strip}px;margin:0;padding:${(strip-32)/2}px 8px;box-sizing:border-box;align-items:center;border-bottom:1px solid var(--grid-border)}`:'';
  ctl=await SEVAGO_EMBEDDED_TABLE.create(container,{
   id,storageKey:'sevago-hierarchy-'+safe(options.id||'demo')+'-l'+level+'-v1',
   schema:L.schema,primaryKey:L.primaryKey,data:[],rowActions:L.rowActions,searchPlaceholder:L.searchPlaceholder,selectionLabel:L.selectionLabel,
   selection:selection?{actions:selectionActions.map(a=>({...a,enabled:list=>a.enabled?a.enabled(list,context()):list.length>0,run:list=>a.run(list,context())}))}:undefined,
   additionalActions:actionsOn?actionList.map(a=>({id:a.id,label:a.label,run:()=>a.run(context())})):[],
   expandable:expandable(levels,options,index+1),onOpenRecord:L.onOpenRecord?r=>L.onOpenRecord(r,context()):undefined,
   hostCSS,
   embedded:{context:'readonly',count:false,toolbar:hasToolbar?{features:{search,filter:false,sort:false,group:false,columns:false,refresh:false,more:false}}:false,
    selection,maxHeight:L.maxHeight??0,pagination:L.pagination??false,emptyText:L.emptyText,state:'loading',onRetry:()=>reload()}});
  if(!ctl)return {destroy(){}};
  if(disposed){ctl.destroy();return {destroy(){}};}
  const frame=ctl.iframe.contentDocument;ctl.iframe.title=title;
  ctl.element.dataset.hierarchyLevel=String(level);ctl.element.dataset.hierarchyParent=String(parent.id);
  // Business actions in the strip: disabled until rows are selected when requiresSelection (never act on the wrong level).
  function syncActions(){if(disposed)return;const list=ctl.api.getSelection();for(const a of actionList){const b=frame.querySelector(`[data-business-action="${CSS.escape(a.id)}"]`);if(!b)continue;b.className=a.primary?'primary':'btn';const off=a.requiresSelection&&!list.length||typeof a.disabled==='function'&&Boolean(a.disabled(list,context()));b.disabled=off;b.title=off&&a.requiresSelection&&!list.length?'Chọn ít nhất một dòng':'';}}
  if(actionsOn&&actionList.length){observer=new frame.defaultView.MutationObserver(syncActions);observer.observe(frame.querySelector('#selection-count'),{childList:true,characterData:true,subtree:true});syncActions();}
  async function reload(){if(disposed)return;const token=++loadToken;ctl.setState('loading');
   try{const rows=await (typeof L.load==='function'?L.load(parent,{level}):(parent[L.childrenKey||'children']||[]));if(disposed||token!==loadToken)return;ctl.setRows(rows||[]);ctl.setState('normal');syncActions();options.onLevelChange?.({level,parent,rows:rows||[],controller:ctl,reload});}
   catch(error){if(disposed||token!==loadToken)return;console.warn('Hierarchy level '+level,error);ctl.setState('error');}}
  await reload();
  return {controller:ctl,reload,destroy(){if(disposed)return;disposed=true;observer?.disconnect();options.onLevelDestroy?.({level,parent});ctl.destroy();}};
 }

 // Level 1 Master Table (Page Mode) with levels 2…n. levels[0] holds the Master Table options.
 async function create(container,{levels,maxLevels=3,id,multiple,onLevelChange,...rest}={}){
  if(!Array.isArray(levels)||!levels.length)throw Error('Hierarchy Table cần levels.');
  const options={id:id||'hierarchy-'+(++sequence),maxLevels,multiple,onLevelChange,onLevelDestroy:rest.onLevelDestroy};delete rest.onLevelDestroy;
  const {expandColumn:_expandColumn,isExpandable:_isExpandable,load:_load,toolbar:_toolbar,...first}=levels[0];
  return SEVAGO_UI.createTable(container,{...rest,...first,id:options.id,expandable:expandable(levels,options,1)});
 }
 return Object.freeze({version:'1.0-draft',toolbars:Object.freeze([...TOOLBARS]),toolbarHeight:TOOLBAR_HEIGHT,expandable,create});
})();
