/* List Overview Panel (v1.0-draft, 2026-12-25) — optional UX enhancement above a Master Table.
   Overview Header · Statistic Card (display / interactive) · Distribution Chart (donut) · Chart Legend ·
   Group By Selector · Overview Toggle · Active Filter Indicator.
   It owns no data and no table engine: the page passes the rows of the statistics scope (same source as the
   table, already permission-scoped) and the Master Table api. Interactive filters are plain conditions in the
   table's own filter state (api.configure({filters})), so the Filter panel, chips and the panel stay in sync
   (engine hook onFiltersChange → controller.syncFilters). Spec: docs/components/SHARED_COMPONENTS.md
   § List Overview Panel. */
window.SEVAGO_LIST_OVERVIEW=(()=>{
 'use strict';
 const PALETTE=['#07554b','#2970ff','#f79009','#7a5af8','#ee46bc','#0e9384','#b42318','#6172f3','#ca8504','#737676'];
 const TONES={brand:'#07554b',success:'#027a48',info:'#175cd3',warning:'#b54708',danger:'#b42318',neutral:'#4c4d4d'};
 const OTHER='__other__',EMPTY='__empty__';
 const el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const fmt=v=>window.SEVAGO_NUMBER?SEVAGO_NUMBER.format(v,{preset:'INTEGER'}):Number(v).toLocaleString('vi-VN');
 const pct=(n,total)=>total?(Math.round(n/total*1000)/10).toLocaleString('vi-VN',{minimumFractionDigits:1,maximumFractionDigits:1})+'%':'0,0%';
 const icon=(name,size=16)=>window.SEVAGO_ICON?SEVAGO_ICON.create({name,size}):el('span');
 const norm=v=>String(v??'').trim().toLocaleLowerCase('vi');
 const same=(a,b)=>a.field===b.field&&a.op===b.op&&JSON.stringify(Array.isArray(a.value)?[...a.value].map(norm).sort():norm(a.value))===JSON.stringify(Array.isArray(b.value)?[...b.value].map(norm).sort():norm(b.value));
 // Local evaluation of the same simple conditions the table applies (eq / in / empty), for the counts.
 function test(row,c){const v=row?.[c.field],empty=v==null||v===''||(Array.isArray(v)&&!v.length);
  switch(c.op){case'empty':return empty;case'notempty':return !empty;case'in':return (Array.isArray(c.value)?c.value:[c.value]).map(norm).includes(norm(v));case'neq':return norm(v)!==norm(c.value);default:return !empty&&norm(v)===norm(c.value);}}
 const all=(row,conditions)=>conditions.every(c=>test(row,c));
 const prefKey=id=>'sevago-ui-pref-v1:'+encodeURIComponent(JSON.stringify([id.userId||'demo-user',id.moduleId||'module',id.pageId||'page','list-overview',id.id||'default']));
 const readPref=key=>{try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}};
 const writePref=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};

 /* Optional Component Governance: Disabled by default. A page activates the panel only through its Page Configuration
    ({enabled:true, approval:'…'} per module + page, after Product Design confirmation). Without it nothing is rendered,
    no DOM / listener / preference is created, and the Master Table keeps its layout and behavior (create returns null). */
 const DEFAULT_PAGE_CONFIG=Object.freeze({enabled:false});
 function isEnabled(pageConfig){return Boolean(pageConfig&&pageConfig.enabled===true&&pageConfig.moduleId&&pageConfig.pageId);}
 function create(host,options={}){
  if(!isEnabled(options))return null;
  if(!host)throw Error('List Overview Panel requires a host element.');
  const o={title:'Tổng quan',unit:'bản ghi',totalLabel:'Tổng',display:'combined',interactive:true,collapsible:true,maxSegments:8,...options};
  const cards=(o.cards||[]).map(c=>({interactive:true,tone:'neutral',...c,conditions:c.filter||[]}));
  const groups=o.groupBy||[];
  const key=prefKey(o),pref=readPref(key);
  const state={rows:[],status:'ready',message:'',collapsed:o.collapsible&&(pref.collapsed??Boolean(o.defaultCollapsed)),group:groups.some(g=>g.key===pref.groupBy)?pref.groupBy:(o.defaultGroupBy||groups[0]?.key||''),filters:[],segments:[],total:0,counts:{}};
  const showCards=o.display!=='chart'&&cards.length>0,showChart=o.display!=='cards'&&groups.length>0;
  const lifetime=new AbortController(),on=(node,type,fn)=>node.addEventListener(type,fn,{signal:lifetime.signal});
  const root=el('section','lop');root.dataset.listOverview=o.id||'';root.setAttribute('aria-label',o.title);
  root.dataset.display=showCards&&showChart?'combined':showChart?'chart':'cards';
  // No title row (UI agreement 2026-12-25): the title is the accessible name only. The Active Filter Indicator sits in
  // the chart's top row; the Overview Toggle is a Shared Button (ghost) that the page places in its Page Header
  // (controller.toggleButton, Page Actions `leading:true`), so a hidden panel leaves no container behind.
  const indicator=el('div','lop-indicator');
  const toggle=window.SEVAGO_RECORD?SEVAGO_RECORD.button('','',false,{variant:'ghost'}):Object.assign(el('button','btn btn-ghost'),{type:'button'});
  toggle.dataset.lopToggle=o.id||'';toggle.classList.add('lop-toggle');if(o.id)toggle.setAttribute('aria-controls','lop-'+o.id);if(o.id)root.id='lop-'+o.id;
  const body=el('div','lop-body'),chart=el('div','lop-chart'),grid=el('div','lop-cards'),status=el('div','lop-status');status.hidden=true;
  if(showChart)body.append(chart);if(showCards)body.append(grid);body.append(status);
  root.append(body);host.append(root);
  // Shared Tooltip surface (.ff-tip: background, radius, z-index) on the overlay layer, never inside the chart.
  const tooltip=el('div','ff-tip lop-tooltip');tooltip.setAttribute('role','tooltip');tooltip.hidden=true;
  let groupField=null;

  /* ---------- filter bridge (single source: the table's filter state) ---------- */
  const tableApi=()=>typeof o.table==='function'?o.table():o.table||null;
  const currentFilters=()=>{const api=tableApi();try{return api?api.snapshot().config.filters||[]:state.filters;}catch{return state.filters;}};
  const covered=c=>c.conditions.length&&c.conditions.every(x=>state.filters.some(f=>same(f,x)));
  // Most specific card wins: "Đang làm việc" is not shown active while its sub-group "Chính thức" is the filter.
  const activeCards=()=>{const on=cards.filter(covered);return on.filter(c=>!on.some(d=>d!==c&&d.conditions.length>c.conditions.length&&c.conditions.every(x=>d.conditions.some(y=>same(x,y)))));};
  function selectionConditions(){const out=[];for(const c of activeCards())out.push({kind:'card',id:c.id,label:c.label,conditions:c.conditions});
   const g=group();if(g)for(const s of state.segments)if(s.condition&&state.filters.some(f=>same(f,s.condition)))out.push({kind:'segment',id:s.key,label:g.label+': '+s.label,conditions:[s.condition]});return out;}
  function apply(conditions,kind){const api=tableApi();if(!api||!o.interactive)return false;
   const fields=new Set(conditions.map(c=>c.field)),mine=kind==='segment'?state.segments.map(s=>s.condition).filter(Boolean):cards.flatMap(c=>c.conditions);
   // One card and one chart segment may combine (e.g. Đang làm việc + Phòng ban X). A new card replaces the previous card,
   // a new segment the previous segment; conditions on the same field are replaced; other user filters stay.
   const kept=currentFilters().filter(f=>!fields.has(f.field)&&!mine.some(m=>same(m,f)));
   api.configure({filters:[...kept,...conditions.map(c=>({...c}))]});state.filters=currentFilters();render();o.onFilterChange?.(snapshot());return true;}
  function remove(conditions){const api=tableApi();if(!api)return false;api.configure({filters:currentFilters().filter(f=>!conditions.some(c=>same(c,f)))});state.filters=currentFilters();render();o.onFilterChange?.(snapshot());return true;}
  function toggleConditions(conditions,card){const active=card?activeCards().includes(card):conditions.length&&conditions.every(c=>state.filters.some(f=>same(f,c)));return active?remove(conditions):apply(conditions,card?'card':'segment');}
  function clearAll(){const sel=selectionConditions();if(sel.length)remove(sel.flatMap(s=>s.conditions));}

  /* ---------- computation (statistics scope = all rows given, never the current page) ---------- */
  function group(){return groups.find(g=>g.key===state.group)||null;}
  function compute(){const rows=state.rows;state.total=rows.length;state.counts=Object.fromEntries(cards.map(c=>[c.id,c.count?c.count(rows):c.conditions.length?rows.filter(r=>all(r,c.conditions)).length:rows.filter(r=>c.match?.(r)).length]));
   const g=group();state.segments=[];if(!g)return;const field=g.filterField||g.field,map=new Map();
   for(const r of rows){const raw=typeof g.value==='function'?g.value(r):r[g.field];const k=raw==null||raw===''?EMPTY:String(raw);map.set(k,(map.get(k)||0)+1);}
   let list=[...map].map(([k,count])=>({key:k,label:k===EMPTY?(g.emptyLabel||'Chưa xác định'):k,count,condition:k===EMPTY?{field,op:'empty'}:{field,op:'eq',value:k}}));
   const order=g.order||[];list.sort((a,b)=>{const ia=order.indexOf(a.key),ib=order.indexOf(b.key);if(ia>=0||ib>=0)return (ia<0?1e9:ia)-(ib<0?1e9:ib);return b.count-a.count||a.label.localeCompare(b.label,'vi');});
   const max=Math.max(2,g.maxSegments||o.maxSegments);
   if(list.length>max){const head=list.slice(0,max-1),rest=list.slice(max-1),values=rest.filter(s=>s.key!==EMPTY).map(s=>s.key);
    list=[...head,{key:OTHER,label:'Khác ('+rest.length+' nhóm)',count:rest.reduce((n,s)=>n+s.count,0),condition:values.length&&values.length===rest.length?{field,op:'in',value:values}:null,members:rest.map(s=>s.label)}];}
   list.forEach((s,i)=>s.color=g.colors?.[s.key]||(s.key===OTHER||s.key===EMPTY?'#98a2b3':PALETTE[i%PALETTE.length]));
   state.segments=list;groupField=field;}

  /* ---------- rendering ---------- */
  function renderHeader(){const sel=selectionConditions();indicator.replaceChildren();indicator.hidden=!sel.length;
   if(sel.length){const chip=el('span','lop-chip');chip.dataset.lopActive=sel.map(s=>s.id).join(',');chip.append(icon('filter',14),el('span','lop-chip-label','Đang lọc: '+sel.map(s=>s.label).join(' · ')));
    const x=el('button','lop-chip-clear');x.type='button';x.title='Bỏ lọc tổng quan';x.setAttribute('aria-label','Bỏ lọc tổng quan');x.dataset.lopClear='';x.append(icon('close',14));on(x,'click',clearAll);chip.append(x);indicator.append(chip);}
   const label=state.collapsed?'Hiện tổng quan':'Ẩn tổng quan';toggle.replaceChildren(icon(state.collapsed?'visibility':'visibility_off',16),document.createTextNode(label));toggle.setAttribute('aria-expanded',String(!state.collapsed));toggle.title=label;
   root.dataset.collapsed=String(Boolean(state.collapsed));root.hidden=Boolean(state.collapsed);}
  function cardNode(c){const n=state.counts[c.id]??0,interactive=o.interactive&&c.interactive&&c.conditions.length>0,disabled=typeof c.disabled==='function'?c.disabled(state):c.disabled;
   const node=el(interactive?'button':'div','lop-card');node.dataset.lopCard=c.id;node.dataset.tone=c.tone;node.style.setProperty('--lop-tone',TONES[c.tone]||c.tone);
   if(interactive){node.type='button';const active=activeCards().includes(c);node.setAttribute('aria-pressed',String(active));node.classList.toggle('is-active',active);if(disabled){node.disabled=true;node.title=String(disabled);}else{node.title=c.description||('Lọc danh sách: '+c.label);on(node,'click',()=>toggleConditions(c.conditions,c));}}
   else{node.classList.add('is-static');if(c.description)node.title=c.description;}
   if(!n)node.classList.add('is-zero');
   const top=el('span','lop-card-top');top.append(el('span','lop-card-label',c.label));if(c.icon)top.append(icon(c.icon,16));
   const bottom=el('span','lop-card-bottom');const value=el('strong','lop-card-value',fmt(n));value.dataset.value=String(n);bottom.append(value);
   const hint=c.hint?c.hint(n,state):(c.share!==false&&state.total?pct(n,state.total):'');if(hint)bottom.append(el('span','lop-card-hint',hint));
   node.append(top,bottom);node.setAttribute('aria-label',c.label+': '+fmt(n)+(hint?' ('+hint+')':''));return node;}
  function renderCards(){grid.replaceChildren(...cards.map(cardNode));grid.style.setProperty('--lop-cols',String(Math.min(o.cardColumns||Math.ceil(cards.length/2)||1,4)));}
  function arc(cx,cy,r,a0,a1){const p=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)],[x0,y0]=p(a0),[x1,y1]=p(a1);return `M${x0} ${y0}A${r} ${r} 0 ${a1-a0>Math.PI?1:0} 1 ${x1} ${y1}`;}
  function renderChart(){chart.replaceChildren();const g=group(),size=o.donutSize||104,ns='http://www.w3.org/2000/svg';
   const donut=el('div','lop-donut');donut.style.setProperty('--lop-donut',size+'px');
   const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('width',size);svg.setAttribute('height',size);svg.setAttribute('role','img');
   svg.setAttribute('aria-label',(g?g.label+': ':'')+state.segments.map(s=>s.label+' '+fmt(s.count)).join(', '));
   const track=document.createElementNS(ns,'circle');track.setAttribute('cx',50);track.setAttribute('cy',50);track.setAttribute('r',40);track.setAttribute('class','lop-track');svg.append(track);
   let a=-Math.PI/2;const sel=new Set(selectionConditions().filter(s=>s.kind==='segment').map(s=>s.id));
   for(const s of state.segments){if(!s.count||!state.total)continue;const span=s.count/state.total*Math.PI*2,path=document.createElementNS(ns,s.count===state.total?'circle':'path');
    if(s.count===state.total){path.setAttribute('cx',50);path.setAttribute('cy',50);path.setAttribute('r',40);}else path.setAttribute('d',arc(50,50,40,a+0.012,a+span-0.012));
    path.setAttribute('class','lop-seg'+(sel.has(s.key)?' is-active':'')+(sel.size&&!sel.has(s.key)?' is-dim':''));path.setAttribute('stroke',s.color);path.dataset.lopSegment=s.key;
    bindTip(path,s);if(o.interactive&&s.condition)on(path,'click',()=>toggleConditions([s.condition]));else path.classList.add('is-static');svg.append(path);a+=span;}
   const center=el('div','lop-donut-center');center.append(el('strong','',fmt(state.total)),el('span','',o.totalLabel));center.dataset.lopTotal=String(state.total);
   donut.append(svg,center);
   const side=el('div','lop-chart-side'),top=el('div','lop-chart-top');
   if(groups.length>1){const box=el('div','lop-groupby');box.dataset.lopGroupby='';
    if(window.SEVAGO_FORM_FIELDS){const field=SEVAGO_FORM_FIELDS.create({element:box,bare:true,field:{key:'groupBy',label:'Phân loại theo',type:'select',required:true,options:groups.map(x=>({value:x.key,label:'Theo '+x.label.toLocaleLowerCase('vi')}))},value:state.group,onChange:v=>{if(v)setGroupBy(v);}});cleanupFields.push(field);}
    top.append(box);}
   else if(g)top.append(el('div','lop-groupby-label','Theo '+g.label.toLocaleLowerCase('vi')));
   top.append(indicator);side.append(top);
   const legend=el('ul','lop-legend');legend.setAttribute('aria-label','Chú giải '+(g?.label||''));
   for(const s of state.segments){const li=el('li'),b=el(o.interactive&&s.condition?'button':'span','lop-legend-item');if(b.tagName==='BUTTON'){b.type='button';b.setAttribute('aria-pressed',String(sel.has(s.key)));on(b,'click',()=>toggleConditions([s.condition]));}
    b.dataset.lopLegend=s.key;b.classList.toggle('is-active',sel.has(s.key));b.classList.toggle('is-dim',sel.size>0&&!sel.has(s.key));
    const dot=el('i','lop-dot');dot.style.background=s.color;b.append(dot,el('span','lop-legend-label',s.label),el('strong','lop-legend-count',fmt(s.count)));bindTip(b,s);li.append(b);legend.append(li);}
   if(!state.segments.length)legend.append(el('li','lop-legend-empty','Chưa có dữ liệu phân loại'));
   side.append(legend);chart.append(donut,side);}
  const cleanupFields=[];
  function bindTip(node,s){const showTip=e=>{const head=el('span','lop-tip-head'),dot=el('i','lop-dot');dot.style.background=s.color;head.append(dot,el('strong','',s.label));
    tooltip.replaceChildren(head,el('span','lop-tip-value',fmt(s.count)+' '+o.unit+' · '+pct(s.count,state.total)));if(s.members)tooltip.append(el('span','lop-tip-members',s.members.join(', ')));
    const layer=node.closest('dialog[open],[data-ff-layer]')||node.ownerDocument.body;if(tooltip.parentNode!==layer)layer.append(tooltip);tooltip.hidden=false;placeTip(e,node);};
   on(node,'mouseenter',showTip);on(node,'mousemove',showTip);on(node,'focus',showTip);on(node,'mouseleave',hideTip);on(node,'blur',hideTip);}
  // Own size (max-content ≤ 280px / viewport); above the pointer, below when there is no room; kept 8px inside the viewport.
  function placeTip(e,node){const pointer=e?.clientX!=null&&e.type!=='focus',r=pointer?{left:e.clientX,right:e.clientX,top:e.clientY,bottom:e.clientY}:node.getBoundingClientRect(),gap=pointer?12:4,
    d=node.ownerDocument.documentElement,vw=d.clientWidth,vh=d.clientHeight,b=tooltip.getBoundingClientRect(),
    x=Math.max(8,Math.min(pointer?r.left+gap:r.left,vw-8-b.width)),above=r.top-gap-b.height,y=above>=8?above:Math.max(8,Math.min(r.bottom+gap,vh-8-b.height));
   tooltip.style.left=x+'px';tooltip.style.top=y+'px';}
  function hideTip(){tooltip.hidden=true;}
  function renderStatus(){const kind=state.status,ready=kind==='ready'&&state.total>0;chart.hidden=grid.hidden=false;status.hidden=true;root.dataset.state=kind==='ready'&&!state.total?'empty':kind;
   if(kind==='loading'){for(const n of [chart,grid])n.classList.add('is-loading');return;}
   chart.classList.remove('is-loading');grid.classList.remove('is-loading');if(ready)return;
   if(kind==='ready'&&!state.total){chart.hidden=true;if(showCards)return;}
   if(kind==='error'||kind==='denied'){chart.hidden=grid.hidden=true;}
   status.hidden=false;status.replaceChildren(icon(kind==='denied'?'lock':kind==='error'?'error':'info',20),el('span','',state.message||({error:'Không thể tải số liệu tổng quan.',denied:'Bạn không có quyền xem số liệu tổng quan trong phạm vi này.'}[kind]||'Không có dữ liệu trong phạm vi tổng quan.')));
   if(kind==='error'&&o.onRetry){const b=el('button','btn','Thử lại');b.type='button';b.dataset.lopRetry='';on(b,'click',()=>o.onRetry());status.append(b);}}
  // Re-rendering replaces the buttons: keep keyboard focus on the same card / legend / segment control.
  function focusToken(){const a=document.activeElement;if(!a||!root.contains(a))return null;for(const k of ['lopCard','lopLegend','lopClear'])if(a.dataset[k]!==undefined)return [k,a.dataset[k]];return null;}
  function restoreFocus(t){if(!t)return;const attr='data-'+t[0].replace(/[A-Z]/g,m=>'-'+m.toLowerCase());const n=[...root.querySelectorAll('['+attr+']')].find(x=>x.dataset[t[0]]===t[1]);n?.focus({preventScroll:true});}
  function render(){const focus=focusToken();renderInner();restoreFocus(focus);}
  function renderInner(){hideTip();cleanupFields.splice(0).forEach(f=>f.destroy?.());compute();renderHeader();if(showChart)renderChart();if(showCards)renderCards();renderStatus();}

  /* ---------- controller ---------- */
  function setRows(rows){state.rows=Array.isArray(rows)?rows:[];if(state.status!=='denied'&&state.status!=='error')state.status='ready';state.filters=currentFilters();render();}
  function setState(kind,message=''){state.status=['ready','loading','error','denied'].includes(kind)?kind:'ready';state.message=message;render();}
  function setGroupBy(k){if(!groups.some(g=>g.key===k)||k===state.group)return;const old=state.segments.map(s=>s.condition).filter(Boolean),stale=state.filters.filter(f=>old.some(c=>same(c,f)));state.group=k;writePref(key,{...readPref(key),groupBy:k});
   // A segment filter of the previous criterion is removed so the active state never points to a hidden chart.
   if(stale.length&&tableApi())remove(stale);else render();}
  function collapse(value=!state.collapsed){if(!o.collapsible)return;state.collapsed=Boolean(value);writePref(key,{...readPref(key),collapsed:state.collapsed});hideTip();renderHeader();o.onToggle?.(state.collapsed);}
  on(toggle,'click',()=>collapse());
  function syncFilters(payload){state.filters=(payload?.filters||currentFilters()).slice();render();}
  function snapshot(){return {id:o.id,moduleId:o.moduleId,pageId:o.pageId,approval:o.approval||null,display:root.dataset.display,state:root.dataset.state,collapsed:Boolean(state.collapsed),groupBy:state.group,total:state.total,counts:{...state.counts},segments:state.segments.map(s=>({key:s.key,label:s.label,count:s.count})),active:selectionConditions().map(s=>({kind:s.kind,id:s.id})),preferenceKey:key,height:Math.round(root.getBoundingClientRect().height)};}
  const sizeObserver=new ResizeObserver(()=>{const w=root.clientWidth;if(w)root.dataset.size=w<720?'narrow':w<1100?'medium':'wide';});sizeObserver.observe(root);
  render();
  return Object.freeze({element:root,toggleButton:o.collapsible?toggle:null,setRows,setState,setGroupBy,syncFilters,collapse,clear:clearAll,toggleCard:id=>{const c=cards.find(x=>x.id===id);return c?toggleConditions(c.conditions,c):false;},toggleSegment:k=>{const s=state.segments.find(x=>x.key===k);return s?.condition?toggleConditions([s.condition]):false;},snapshot,
   destroy(){lifetime.abort();sizeObserver.disconnect();toggle.remove();cleanupFields.splice(0).forEach(f=>f.destroy?.());tooltip.remove();root.remove();}});
 }
 return Object.freeze({version:'1.0-draft',DEFAULT_PAGE_CONFIG,isEnabled,create,evaluate:all});
})();
