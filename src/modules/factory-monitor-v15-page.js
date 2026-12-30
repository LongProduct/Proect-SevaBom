/* Layout Nhà máy — UI V1.5 (internal version name) on the SAME route (#/apps/manufacturing-execution/factory-layout).
   Update 2026-12-30 “Factory Layout V1.5”: Navigation Panel (Site → Xưởng → Line → WC) + Factory Canvas that keeps the
   configured parent-relative coordinates (Site → Xưởng → Line → WC → Seat), Current Scope + compact Summary Bar,
   one Filter group, redesigned Seat Card, Line Cards on Tổng quan. V1 business rules are kept: runtime status enum and
   colours, Bag mẹ KPI, resource lists (AVAILABLE + chờ điều phối), Seat detail, read-only Bag modal, read-only Chỉnh sửa.
   No write / dispatch / status action. Layout Nhà máy 2 is not touched. Rollback: localStorage
   'sevago-factory-layout-ui' = 'v1' mounts the untouched legacy page. Spec: docs/modules/manufacturing-execution/
   factory-monitor/LAYOUT_V1_5.md */
window.SEVAGO_FACTORY_MONITOR_V15_PAGE=Object.freeze({create({section,state,data}){
 data.layoutV15??=SEVAGO_FACTORY_DEMO_V15();const d=data.layoutV15;
 const s=state.v15??={view:'map',mode:'monitor',siteId:'site-1',unitId:'',lineId:'',wcId:'',selected:null,inspectorTab:'bags',cam:null,navOpen:window.innerWidth>1100,navQuery:'',expanded:{'site-1':true},
  filters:{status:[],flags:[],mode:''},mine:false,resources:false,resourceTab:0,resourceSearch:'',connected:true,scenario:'normal',role:'manager'};
 let active=true,searchTimer=null,searchResults=[],resultIndex=-1,focusIds=new Set(),loadToken=0,loading=false,drag=null,blockClick=false,miniFrame=0,filterOpen=false,animTimer=0;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 const fmt=n=>SEVAGO_NUMBER.format(n,{semanticType:'quantity'});
 /* Runtime status: V1 enum and accent colours (IN / SETUP / ON / OFF / OUT). PAUSE / PLUGIN / PENDING keep their own label
    with the neutral colour (no colour defined by BA). MIXED = several parent-Bag statuses (no priority rule), NONE = no Bag. */
 const ST={IN:{a:'#d9a51c',bg:'#fdf6e3',fg:'#7a5600'},SETUP:{a:'#3984e8',bg:'#eaf2fd',fg:'#1f5fb8'},ON:{a:'#32a06a',bg:'#e8f6ee',fg:'#1d7148'},OFF:{a:'#e58b3a',bg:'#fdf0e4',fg:'#9a4d0e'},OUT:{a:'#9ca5a0',bg:'#eff1f0',fg:'#4f5753'}},NEUTRAL={a:'#a3aaa6',bg:'#f1f3f2',fg:'#5f6666'};
 const ORDER=['IN','SETUP','ON','OFF','OUT','PAUSE','PLUGIN','PENDING','MIXED','NONE'],LABEL={MIXED:'Nhiều trạng thái',NONE:'Chưa có Bag'};
 const label=k=>LABEL[k]||k,tone=k=>ST[k]||NEUTRAL,toneVars=k=>{const t=tone(k);return `--fm-a:${t.a};--fm-bg:${t.bg};--fm-fg:${t.fg}`;};
 const FLAGS=[['alert','Có cảnh báo'],['weigh','Có Bag cần cân'],['no-worker','Chưa có nhân sự'],['no-machine','Chưa gán máy']];
 const byId=(list,id)=>list.find(r=>r.id===id);
 const seatBags=id=>d.bags.filter(b=>b.seatId===id&&!b.parentId),children=id=>d.bags.filter(b=>b.parentId===id);
 const worker=seat=>byId(d.workers,seat.workerId),machine=seat=>byId(d.machines,seat.machineId);
 function runtime(seat){const list=[...new Set(seatBags(seat.id).map(b=>b.status))];return list.length===1?list[0]:list.length?'MIXED':'NONE';}
 const weighCount=seat=>d.bags.filter(b=>b.seatId===seat.id&&b.needsWeighing).length;
 const isMine=line=>line?.owner?.employeeId===d.currentUser?.employeeId;
 /* Scope: Site → Xưởng → Line → WC. WC outside a Line belongs to its Xưởng only (V1 rule). */
 const scoped=r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)&&(!s.lineId||r.lineId===s.lineId)&&(!s.wcId||r.wcId===s.wcId);
 const scopedWC=w=>w.siteId===s.siteId&&(!s.unitId||w.unitId===s.unitId)&&(!s.lineId||w.lineId===s.lineId)&&(!s.wcId||w.id===s.wcId);
 const seats=()=>d.seats.filter(scoped);
 function matches(seat){const f=s.filters,st=runtime(seat);
  if(f.status.length&&!f.status.includes(st)&&!(st==='MIXED'&&seatBags(seat.id).some(b=>f.status.includes(b.status))))return false;
  if(f.flags.length&&!f.flags.some(k=>k==='alert'?seat.alerts?.length:k==='weigh'?weighCount(seat):k==='no-worker'?!seat.workerId:seat.executionMode==='HUMAN_MACHINE'&&!seat.machineId))return false;
  if(f.mode&&seat.executionMode!==f.mode)return false;return !focusIds.size||focusIds.has(seat.id);}
 const filterCount=()=>s.filters.status.length+s.filters.flags.length+(s.filters.mode?1:0);
 const filtering=()=>Boolean(filterCount()||focusIds.size);
 const canEdit=()=>s.role==='manager',permitted=()=>s.scenario!=='no-permission';
 /* Absolute world boxes from the configured parent-relative coordinates (read-only projection, source never mutated). */
 const abs=new Map();
 for(const u of d.units)abs.set(u.id,{x:u.x,y:u.y,w:u.w,h:u.h});
 for(const l of d.lines){const p=abs.get(l.unitId);abs.set(l.id,{x:p.x+l.x,y:p.y+l.y,w:l.w,h:l.h});}
 for(const w of d.workcenters){const p=abs.get(w.parent_id);abs.set(w.id,{x:p.x+w.x,y:p.y+w.y,w:w.w,h:w.h});}
 for(const r of d.seats){const p=abs.get(r.wcId);abs.set(r.id,{x:p.x+r.x,y:p.y+r.y,w:r.w,h:r.h});}
 const union=boxes=>{if(!boxes.length)return null;const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));return {x,y,w:Math.max(...boxes.map(b=>b.x+b.w))-x,h:Math.max(...boxes.map(b=>b.y+b.h))-y};};
 const siteBox=()=>union(d.units.filter(u=>u.siteId===s.siteId).map(u=>abs.get(u.id)));
 const scopeBox=()=>abs.get(s.wcId||s.lineId||s.unitId)||siteBox();

 /* Shell (Compact Header 2026-12-30): no Page Header — the workspace starts 8px below the Global Header. Chỉnh sửa / Giám sát
    and Toàn màn hình (Shared Button) sit at the right end of the Summary Bar row. The shared Data Page is still the container. */
 const layout=SEVAGO_UI.createDataPage({section,title:'Layout Nhà máy'});layout.header.element.remove();
 s.view='map';// Unified View: one workspace (Factory Canvas); no primary tabs / view switcher.
 section.classList.add('fm15-page');section.dataset.fmUi='1.5';
 const headerButtons={monitor:SEVAGO_RECORD.button('Giám sát','eye'),builder:SEVAGO_RECORD.button('Chỉnh sửa','edit'),fullscreen:SEVAGO_RECORD.button('','fullscreen')};
 // Toàn màn hình = Icon Button (32 × 32) + shared Tooltip; accessible name kept.
 headerButtons.fullscreen.classList.add('fm15-icon');headerButtons.fullscreen.setAttribute('aria-label','Toàn màn hình');
 headerButtons.monitor.dataset.mode='monitor';headerButtons.builder.dataset.mode='builder';headerButtons.fullscreen.dataset.fm='fullscreen';
 let headerMode=null;function headerActions(){if(headerMode===s.mode)return;headerMode=s.mode;$('.fm15-scope-actions').replaceChildren(s.mode==='monitor'?headerButtons.builder:headerButtons.monitor,headerButtons.fullscreen);}
 const legend=[...Object.keys(ST).map(k=>`<span style="${toneVars(k)}"><i class="fm15-dot"></i>${k}</span>`),`<span style="${toneVars('PAUSE')}" title="PAUSE / PLUGIN / PENDING: chưa có màu nghiệp vụ riêng"><i class="fm15-dot"></i>PAUSE · PLUGIN · PENDING</span>`,`<span style="${toneVars('MIXED')}"><i class="fm15-dot"></i>Nhiều trạng thái</span>`,`<span><i class="fm15-dot is-none"></i>Chưa có Bag</span>`,`<span class="is-weigh">${icon('scale',14)}Bag cần cân</span>`,`<span class="is-alert">${icon('warning',14)}Cảnh báo</span>`].join('');
 layout.slot.innerHTML=`<div class="fm15-root"><h1 class="fm15-title">Layout Nhà máy</h1>
 <div class="fm15-banner" data-banner="builder" hidden>${icon('info')}<span>Chỉnh sửa · Chỉ xem cấu trúc Layout trong giai đoạn này. Chưa hỗ trợ thay đổi vị trí, gán nguồn lực hoặc lưu cấu hình.</span></div>
 <div class="fm15-banner" data-banner="disconnected" role="status" hidden>${icon('wifi_off')}<span>Mất kết nối mô phỏng · Dữ liệu có thể đã trễ. Tự động cập nhật đang tạm dừng.</span><button class="btn" data-fm="reconnect">Thử kết nối lại</button></div>
 <div class="fm15-body">
  <nav class="fm15-nav" aria-label="Điều hướng phạm vi Layout">
   <div class="fm15-panel-head"><span>Phạm vi nhà máy</span><button class="btn fm15-icon" data-fm="nav" aria-label="Thu gọn điều hướng" title="Thu gọn điều hướng">${icon('panel_left')}</button></div>
   <div class="fm15-nav-search"><span class="ff-control" data-ff-text="search"><input class="ff-input" data-nav-search aria-label="Tìm Xưởng, Line, Workcenter" placeholder="Tìm Xưởng, Line, WC…" autocomplete="off"></span></div>
   <div class="fm15-tree" role="tree" aria-label="Site, Xưởng, Line, Workcenter"></div>
   <details class="fm15-demo"><summary>Demo controls</summary><label class="fm15-field">Kịch bản<select data-scenario aria-label="Kịch bản demo"><option value="normal">Demo: bình thường</option><option value="empty">Demo: Site chưa cấu hình</option><option value="disconnected">Demo: mất kết nối</option><option value="error">Demo: lỗi API</option><option value="no-permission">Demo: không có quyền trang</option></select></label><label class="fm15-field">Vai trò demo<select data-role aria-label="Vai trò demo"><option value="manager">Quản lý Layout</option><option value="monitor">Chỉ giám sát</option></select></label><p>Dữ liệu demo · không kết nối Production. Bag cần cân và cảnh báo là dữ liệu giả lập.</p></details>
  </nav>
  <div class="fm15-rail"><button class="btn fm15-icon" data-fm="nav" aria-label="Mở điều hướng phạm vi" title="Mở điều hướng phạm vi">${icon('panel_left')}</button></div>
  <div class="fm15-main">
   <div class="fm15-scopebar"><nav class="fm15-crumbs" aria-label="Phạm vi hiện tại"></nav><div class="fm15-summary" role="group" aria-label="Chỉ số theo phạm vi"></div><div class="fm15-scope-actions" role="group" aria-label="Thao tác Layout"></div></div>
   <div class="fm15-toolbar" data-view-only="map">
    <div class="fm15-search"><span class="ff-control" data-ff-text="search"><input class="ff-input" data-search aria-label="Tìm trong layout" placeholder="Tìm Line, WC, Seat, nhân viên, máy, Bag, MO…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="fm15-results"></span><div class="fm15-results" id="fm15-results" role="listbox" hidden></div></div>
    <div class="fm15-result-nav" hidden><button class="btn fm15-icon" data-fm="prev" aria-label="Kết quả trước">${icon('chevron_left')}</button><span data-result-count></span><button class="btn fm15-icon" data-fm="next" aria-label="Kết quả tiếp">${icon('chevron_right')}</button></div>
    <div class="fm15-filter"><button class="btn" data-fm="filter" aria-label="Bộ lọc" aria-expanded="false" aria-haspopup="dialog">${icon('filter')}<span class="fm15-btn-label">Bộ lọc</span><span class="fm15-count-badge" data-filter-count hidden></span></button><div class="fm15-filter-pop" role="dialog" aria-label="Bộ lọc Seat" hidden></div></div>
    <button class="btn" data-fm="resources" aria-label="Nguồn lực" aria-expanded="false">${icon('users')}<span class="fm15-btn-label">Nguồn lực</span></button>
    <button class="btn" data-fm="refresh" aria-label="Làm mới" title="Tải lại dữ liệu; giữ zoom, vị trí xem và Seat đang chọn">${icon('refresh')}<span class="fm15-btn-label">Làm mới</span></button>
    <span class="fm15-muted fm15-grow" data-refreshed></span><span class="fm15-count" data-result-total></span>
   </div>
   <div class="fm15-stage">
    <div class="fm15-state" hidden></div>
    <div class="fm15-map-wrap" data-view-only="map">
     <div class="fm15-canvas" tabindex="0" aria-label="Sơ đồ nhà máy theo tọa độ cấu hình. Kéo để di chuyển, Ctrl + cuộn để thu phóng."><div class="fm15-world"></div></div>
     <div class="fm15-zoom" role="group" aria-label="Điều khiển sơ đồ"><button class="btn fm15-icon" data-fm="zoom-out" aria-label="Thu nhỏ" title="Thu nhỏ">${icon('minus')}</button><span data-zoom aria-live="polite"></span><button class="btn fm15-icon" data-fm="zoom-in" aria-label="Phóng to" title="Phóng to">${icon('plus')}</button><button class="btn fm15-icon" data-fm="fit" aria-label="Vừa khung theo phạm vi" title="Vừa khung theo phạm vi">${icon('fullscreen_exit')}</button></div>
     <svg class="fm15-minimap" role="img" aria-label="Mini map: khung xanh là vùng đang xem; bấm để di chuyển"><g data-mini-nodes></g><rect data-mini-view/></svg>
     <div class="fm15-legend" aria-label="Chú thích trạng thái">${legend}</div>
    </div>
   </div>
   <section class="fm15-resource" hidden aria-label="Nguồn lực"><div class="fm15-panel-head">Nguồn lực · Chỉ xem<div class="fm15-resource-filters"><select data-resource-line aria-label="Line nguồn lực"></select><select data-resource-wc aria-label="WC nguồn lực"></select><button class="btn fm15-icon" data-fm="resources" aria-label="Đóng nguồn lực">${icon('close')}</button></div></div><div class="fm15-resource-tabs"></div><div class="fm15-resource-content"></div></section>
  </div>
  <div class="fm15-backdrop" data-fm="close-inspector" hidden></div>
  <section class="fm15-inspector" hidden aria-label="Chi tiết Seat" tabindex="-1"></section>
 </div></div>`;
 const $=q=>section.querySelector(q),$$=q=>[...section.querySelectorAll(q)];
 const watchers=['.fm15-nav','.fm15-toolbar','.fm15-resource'].map(q=>SEVAGO_FORM_FIELDS.watch($(q)));
 const tipLife=new AbortController();SEVAGO_FORM_FIELDS.tooltip({host:headerButtons.fullscreen,text:'Toàn màn hình',signal:tipLife.signal});
 const canvas=$('.fm15-canvas'),world=$('.fm15-world'),search=$('[data-search]');

 /* Summary (one row) — every number follows the current scope only (filters do not change it). Bag = Bag mẹ (V1 KPI). */
 function summary(){const list=seats(),ids=new Set(list.map(r=>r.id));
  return {workcenters:d.workcenters.filter(scopedWC).length,seats:list.length,workers:d.workers.filter(scoped).length,machines:d.machines.filter(scoped).length,parentBags:d.bags.filter(b=>ids.has(b.seatId)&&!b.parentId).length,weigh:d.bags.filter(b=>ids.has(b.seatId)&&b.needsWeighing).length,alerts:list.filter(r=>r.alerts?.length).length};}
 function renderScope(){const site=byId(d.sites,s.siteId),unit=byId(d.units,s.unitId),line=byId(d.lines,s.lineId),wc=byId(d.workcenters,s.wcId);
  const crumb=(type,id,text,extra='')=>`<button class="fm15-crumb" data-nav="${type}" data-target="${esc(id)}" title="${esc(text)}">${extra}<span class="fm15-clip">${esc(text)}</span></button>`;
  const parts=[crumb('site',site?.id,site?`${site.code} · ${site.name}`:'—',icon('factory',14))];if(unit)parts.push(crumb('unit',unit.id,unit.name));
  if(line)parts.push(`<span class="fm15-crumb-current" aria-current="${!wc}"><strong class="fm15-clip" title="${esc(line.name)}">${esc(line.name)}</strong><span class="fm15-code-muted">${esc(line.code)}</span>${isMine(line)?'<span class="fm15-mine">Line của tôi</span>':''}</span>`);
  else if(!wc&&unit)parts[parts.length-1]=`<span class="fm15-crumb-current" aria-current="true"><strong class="fm15-clip">${esc(unit.name)}</strong><span class="fm15-code-muted">${esc(unit.code)}</span></span>`;
  if(wc)parts.push(`<span class="fm15-crumb-current fm15-crumb-wc" aria-current="true"><strong class="fm15-clip" title="${esc(wc.code)} · ${esc(wc.name)}">${esc(wc.name)}</strong><span class="fm15-code-muted">${esc(wc.code)} · ${wc.executionMode==='HUMAN_MACHINE'?'Người & máy':'Người'}${wc.lineId?'':' · Ngoài Line'}</span></span>`);
  $('.fm15-crumbs').innerHTML=parts.join(`<span class="fm15-sep" aria-hidden="true">/</span>`);
  const k=summary(),item=(key,l,n)=>`<span class="fm15-kpi" data-metric="${key}"><span class="fm15-kpi-label">${l}</span><span class="fm15-kpi-val">${fmt(n)}</span></span>`;
  // Semantic metrics: click filters + highlights Seats via the existing Seat flags filter (map view only); otherwise read-only.
  const flag=(key,fk,l,n,cls)=>{const on=s.filters.flags.includes(fk),inner=`<span class="fm15-kpi-label">${l}</span><span class="fm15-kpi-val">${fmt(n)}</span>`;
   if(s.view==='map'&&s.mode==='monitor'&&(n||on))return `<button type="button" class="fm15-kpi is-flag ${n?cls:''}${on?' is-on':''}" data-metric="${key}" data-summary-flag="${fk}" aria-pressed="${on}" title="${on?'Bỏ lọc':'Lọc và highlight Seat: '+l}">${inner}</button>`;
   return `<span class="fm15-kpi is-flag is-static ${n?cls:''}" data-metric="${key}">${inner}</span>`;};
  $('.fm15-summary').innerHTML=item('workcenters','Workcenter',k.workcenters)+item('seats','Seat',k.seats)+item('workers','Nhân sự',k.workers)+item('machines','Máy',k.machines)+item('parentBags','Bag mẹ',k.parentBags)+flag('weigh','weigh','Bag cần cân',k.weigh,'is-weigh')+(k.alerts||s.filters.flags.includes('alert')?flag('alerts','alert','Seat cảnh báo',k.alerts,'is-alert'):'');}

 /* Navigation Panel: Site → Xưởng → Line → WC (WC outside Line directly under its Xưởng), Seat counts, search auto-expands parents. */
 function ensureExpanded(){s.expanded[s.siteId]=true;if(s.unitId)s.expanded[s.unitId]=true;if(s.lineId&&s.wcId)s.expanded[s.lineId]=true;}
 function renderTree(){const q=norm(s.navQuery).trim(),hit=r=>!q||norm(r.code+' '+r.name).includes(q),count=f=>d.seats.filter(f).length;
  const node=(type,r,level,{kids=false,open=false,badge=0,extra='',cls=''}={})=>`<div role="treeitem" aria-level="${level}" ${kids?`aria-expanded="${open}"`:''} class="fm15-node ${cls}" data-node="${type}" data-id="${esc(r.id)}" style="--level:${level}">${kids?`<button class="fm15-twisty" data-toggle="${esc(r.id)}" aria-label="${open?'Thu gọn':'Mở rộng'} ${esc(r.name)}" tabindex="-1">${icon(open?'expand_more':'chevron_right',16)}</button>`:'<span class="fm15-twisty" aria-hidden="true"></span>'}<button class="fm15-node-label" data-nav="${type}" data-target="${esc(r.id)}" title="${esc(r.code)} · ${esc(r.name)}">${extra}<span class="fm15-clip">${esc(type==='wc'?`${r.code} · ${r.name}`:r.name)}</span></button><span class="fm15-badge" title="${badge} Seat">${badge}</span></div>`;
  let html='';
  for(const site of d.sites){const us=d.units.filter(u=>u.siteId===site.id);const unitHit=u=>hit(u)||d.lines.some(l=>l.unitId===u.id&&hit(l))||d.workcenters.some(w=>w.unitId===u.id&&hit(w));
   if(q&&!hit(site)&&!us.some(unitHit))continue;const siteOpen=Boolean(q)||Boolean(s.expanded[site.id]);
   html+=node('site',{...site,name:`${site.code} · ${site.name}`},1,{kids:us.length>0,open:siteOpen,badge:count(r=>r.siteId===site.id),extra:icon('factory',14),cls:s.siteId===site.id&&!s.unitId?'is-active':s.siteId===site.id?'is-context':''});
   if(!siteOpen)continue;
   for(const u of us){if(q&&!hit(site)&&!unitHit(u))continue;const ls=d.lines.filter(l=>l.unitId===u.id),out=d.workcenters.filter(w=>w.unitId===u.id&&!w.lineId),uOpen=Boolean(q)||Boolean(s.expanded[u.id]);
    html+=node('unit',u,2,{kids:ls.length+out.length>0,open:uOpen,badge:count(r=>r.unitId===u.id),cls:s.unitId===u.id&&!s.lineId&&!s.wcId?'is-active':s.unitId===u.id?'is-context':''});
    if(!uOpen)continue;
    for(const l of ls){const ws=d.workcenters.filter(w=>w.lineId===l.id);if(q&&!hit(u)&&!hit(l)&&!ws.some(hit))continue;const lOpen=(Boolean(q)&&ws.some(w=>hit(w)&&!hit(l)))||Boolean(s.expanded[l.id]);
     html+=node('line',l,3,{kids:ws.length>0,open:lOpen,badge:count(r=>r.lineId===l.id),extra:isMine(l)?`<span class="fm15-mine-dot" title="Line của tôi">${icon('user_check',14)}</span>`:'',cls:s.lineId===l.id?(s.wcId?'is-context':'is-active'):''});
     if(lOpen)for(const w of ws)if(!q||hit(w)||hit(l)||hit(u))html+=node('wc',w,4,{badge:count(r=>r.wcId===w.id),cls:s.wcId===w.id?'is-selected':''});}
    for(const w of out)if(!q||hit(w)||hit(u))html+=node('wc',w,3,{badge:count(r=>r.wcId===w.id),extra:'<span class="fm15-type">Ngoài Line</span>',cls:s.wcId===w.id?'is-selected':''});
    if(!ls.length&&!out.length)html+=`<p class="fm15-tree-note" style="--level:3">Chưa cấu hình Layout</p>`;}
   if(!us.length&&!q)html+=`<p class="fm15-tree-note" style="--level:2">Site chưa cấu hình Layout</p>`;}
  $('.fm15-tree').innerHTML=html||'<p class="fm15-muted fm15-pad">Không tìm thấy Xưởng, Line hoặc WC phù hợp.</p>';}

 /* Tổng quan: Xưởng sections with Line Cards (V1 KPI definitions; status counts are real runtime statuses, no idle inference). */

 /* Factory Canvas: zones and Seat Cards at their configured coordinates (no re-packing). */
 function seatCard(seat){const st=runtime(seat),bags=seatBags(seat.id),w=worker(seat),m=machine(seat),builder=s.mode==='builder',b=abs.get(seat.id),weigh=weighCount(seat),alerts=seat.alerts||[];
  const longest=bags.map(x=>x.elapsed).sort().at(-1),machineMode=seat.executionMode==='HUMAN_MACHINE';
  const cls=['fm15-seat',!builder&&filtering()&&!matches(seat)?'is-dim':'',focusIds.has(seat.id)?'is-hit':'',s.selected===seat.id?'is-selected':'',!inScopeSeat(seat)?'is-out':'',st==='NONE'?'is-nobag':'',alerts.length?'has-alert':''].filter(Boolean).join(' ');
  const person=w?`<span class="person-avatar" aria-hidden="true"><span class="initials">${esc(SEVAGO_PERSON.initials({fullName:w.name}))}</span></span><span class="fm15-who"><small>${esc(w.code)}</small><span class="fm15-clip">${esc(w.name)}</span></span>`:`<span class="fm15-empty-avatar" aria-hidden="true">${icon('person',14)}</span><span class="fm15-who is-empty">Chưa có nhân sự</span>`;
  const mc=machineMode?(m?`${icon('machine',14)}<span class="fm15-clip"><b>${esc(m.code)}</b> · ${esc(m.name)}</span>`:`${icon('machine',14)}<span class="is-empty">Chưa gán máy</span>`):`${icon('person',14)}<span class="is-muted">Thao tác thủ công</span>`;
  const aria=`Seat ${seat.code} · ${builder?seat.configurationStatus:label(st)} · ${w?w.name:'chưa có nhân sự'} · ${bags.length} Bag mẹ${weigh?` · ${weigh} Bag cần cân`:''}${alerts.length?` · ${alerts.length} cảnh báo`:''}`;
  return `<button class="${cls}" data-seat="${esc(seat.id)}" data-status="${st}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px;${toneVars(builder?'—':st)}" aria-pressed="${s.selected===seat.id}" aria-label="${esc(aria)}" title="${esc(seat.code)} · ${esc(seat.name)}">
   <span class="fm15-seat-head"><b class="fm15-clip fm15-code">${esc(seat.code)}</b><b class="fm15-clip fm15-code-short" aria-hidden="true">${esc(seat.code.split('_').pop())}</b>${builder?`<span class="fm15-tag">${esc(seat.configurationStatus)}</span>`:`<span class="fm15-sbadge">${esc(label(st))}</span>`}</span>
   <span class="fm15-seat-person">${person}</span>
   <span class="fm15-seat-row">${builder?`${icon('settings',14)}<span class="fm15-clip">${esc(seat.executionMode)}</span>`:mc}</span>
   <span class="fm15-seat-foot"><span class="${bags.length?'':'is-empty'}">${icon('bag',14)}${bags.length?`${bags.length} Bag`:'Chưa có Bag'}</span>${longest?`<span class="fm15-time">${icon('clock',14)}${esc(longest)}</span>`:''}${weigh?`<span class="fm15-weigh">${icon('scale',14)}${weigh} cần cân</span>`:''}${alerts.length?`<span class="fm15-foot-alert" aria-hidden="true">${icon('warning',14)}${alerts.length}</span>`:''}</span>
   ${alerts.length?`<span class="fm15-seat-alert">${icon('warning',14)}<span class="fm15-clip">${esc(alerts[0].label)}${alerts.length>1?` +${alerts.length-1}`:''}</span></span>`:''}
  </button>`;}
 const inScopeSeat=r=>scoped(r);
 const zone=(type,r,inner,cls='')=>{const b=abs.get(r.id);return `<section class="fm15-z fm15-z-${type} ${cls}" data-${type}="${esc(r.id)}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${inner}</section>`;};
 function renderMap(){
  const us=d.units.filter(u=>u.siteId===s.siteId);let html='';const box=siteBox();
  for(const u of us){const ls=d.lines.filter(l=>l.unitId===u.id),ws=d.workcenters.filter(w=>w.unitId===u.id);
   html+=zone('unit',u,`<button class="fm15-z-head" data-focus="unit" data-target="${esc(u.id)}" title="${esc(u.code)} · ${esc(u.name)}"><strong class="fm15-clip">${esc(u.name)}</strong><span class="fm15-z-meta">${esc(u.code)} · ${d.seats.filter(r=>r.unitId===u.id).length} Seat</span></button>${ws.length?'':'<div class="fm15-z-empty">Xưởng chưa cấu hình Production Line / Workcenter</div>'}`,`${s.unitId&&s.unitId!==u.id?'is-out':''} ${s.unitId===u.id&&!s.lineId&&!s.wcId?'is-active':''}`);
   for(const l of ls)html+=zone('line',l,`<button class="fm15-z-head" data-focus="line" data-target="${esc(l.id)}" title="${esc(l.code)} · ${esc(l.name)}"><strong class="fm15-clip">${esc(l.name)}</strong><span class="fm15-z-meta">${esc(l.code)}</span>${isMine(l)?'<span class="fm15-mine">Line của tôi</span>':''}<span class="fm15-z-meta fm15-z-count">${ws.filter(w=>w.lineId===l.id).length} WC · ${d.seats.filter(r=>r.lineId===l.id).length} Seat</span></button>`,`${(s.unitId&&s.unitId!==u.id)||(s.lineId&&s.lineId!==l.id)||(s.wcId&&byId(d.workcenters,s.wcId)?.lineId!==l.id)?'is-out':''} ${s.lineId===l.id&&!s.wcId?'is-active':''} ${s.lineId===l.id&&s.wcId?'is-context':''}`);
   for(const w of ws)html+=zone('wc',w,`<button class="fm15-z-head" data-focus="wc" data-target="${esc(w.id)}" title="${esc(w.code)} · ${esc(w.name)}"><strong>${esc(w.code)}</strong><span class="fm15-clip">${esc(w.name)}</span>${w.lineId?'':'<span class="fm15-type">Ngoài Line</span>'}<span class="fm15-z-meta fm15-z-count">${d.seats.filter(r=>r.wcId===w.id).length} Seat</span></button>`,`${scopedWC(w)?'':'is-out'} ${s.wcId===w.id?'is-active':''} ${w.lineId?'':'is-outside'}`);}
  html+=d.seats.filter(r=>r.siteId===s.siteId).map(seatCard).join('');
  world.innerHTML=html;if(box){world.style.width=box.x+box.w+'px';world.style.height=box.y+box.h+'px';}
  const list=seats(),shown=list.filter(r=>!filtering()||matches(r)).length;$('[data-result-total]').textContent=`${fmt(shown)} / ${fmt(list.length)} Seat`;
  if(s.selected&&byId(d.seats,s.selected)?.siteId!==s.siteId)closeInspector(false);
  if(!s.cam&&canvas.clientWidth)fitTo(scopeBox());else applyCam();}
 /* Camera: translate + scale on the world; Fit View fits the current scope. Data refresh never touches the camera. */
 const ZMIN=.12,ZMAX=2;
 function applyCam(){const c=s.cam;if(!c)return;world.style.transform=`translate(${c.tx}px,${c.ty}px) scale(${c.z})`;canvas.dataset.lod=c.z<.36?'low':c.z<.8?'mid':'full';canvas.style.setProperty('--fm-inv',String(Math.min(6,1/c.z)));$('[data-zoom]').textContent=Math.round(c.z*100)+'%';scheduleMini();}
 function animate(){world.classList.add('is-animating');clearTimeout(animTimer);animTimer=setTimeout(()=>world.classList.remove('is-animating'),260);}
 function fitTo(b,{anim=false,pad=24,max=1}={}){if(!b||!canvas.clientWidth)return;const W=canvas.clientWidth,H=canvas.clientHeight-36,z=Math.max(ZMIN,Math.min(max,(W-pad*2)/b.w,(H-pad*2)/b.h));
  s.cam={z,tx:Math.round((W-b.w*z)/2-b.x*z),ty:Math.round(Math.max(pad,(H-b.h*z)/2)-b.y*z)};if(anim)animate();applyCam();}
 function zoomAt(z,px=canvas.clientWidth/2,py=canvas.clientHeight/2){if(!s.cam)return;const c=s.cam,nz=Math.max(ZMIN,Math.min(ZMAX,z)),wx=(px-c.tx)/c.z,wy=(py-c.ty)/c.z;s.cam={z:nz,tx:px-wx*nz,ty:py-wy*nz};applyCam();}
 function centerOn(b,{minZoom=.9,anim=true}={}){if(!b||!canvas.clientWidth)return;if(!s.cam)fitTo(scopeBox());const z=Math.max(s.cam.z,minZoom);s.cam={z,tx:canvas.clientWidth/2-(b.x+b.w/2)*z,ty:(canvas.clientHeight-36)/2-(b.y+b.h/2)*z};if(anim)animate();applyCam();}
 // Mini map: Xưởng / Line boxes and Seat status from the same coordinates; the outlined rect is the current viewport.
 function scheduleMini(){cancelAnimationFrame(miniFrame);miniFrame=requestAnimationFrame(renderMini);}
 let miniKey='';
 function renderMini(){const svg=$('.fm15-minimap'),b=siteBox();if(s.view!=='map'||!b||!s.cam||!canvas.clientWidth){svg.hidden=true;return;}svg.hidden=false;const m=40;svg.setAttribute('viewBox',`${b.x-m} ${b.y-m} ${b.w+m*2} ${b.h+m*2}`);
  const key=[s.siteId,s.unitId,s.lineId,s.wcId,filterCount(),focusIds.size,s.mode].join('|');
  if(key!==miniKey){miniKey=key;const r=(id,attrs)=>{const x=abs.get(id);return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" ${attrs}/>`;};
   $('[data-mini-nodes]').innerHTML=d.units.filter(u=>u.siteId===s.siteId).map(u=>r(u.id,'rx="16" fill="#f4f7f6" stroke="#c9d6d0" stroke-width="8"')).join('')+d.lines.filter(l=>l.siteId===s.siteId).map(l=>r(l.id,`rx="10" fill="none" stroke="${s.lineId===l.id?'#07554b':'#d5ddd9'}" stroke-width="${s.lineId===l.id?18:6}"`)).join('')
    +d.seats.filter(x=>x.siteId===s.siteId).map(x=>r(x.id,`fill="${s.mode==='builder'?NEUTRAL.a:tone(runtime(x)).a}" opacity="${filtering()&&!matches(x)?.25:1}"`)).join('');}
  const c=s.cam,v=$('[data-mini-view]');v.setAttribute('x',-c.tx/c.z);v.setAttribute('y',-c.ty/c.z);v.setAttribute('width',canvas.clientWidth/c.z);v.setAttribute('height',canvas.clientHeight/c.z);}

 /* Seat detail inspector (existing V1 content: Bag (n) / Nguồn lực / Thông tin; Chi tiết Bag opens the read-only modal). */
 const dl=rows=>'<dl class="fm15-dl">'+rows.map(([l,value,type])=>`<dt>${esc(l)}</dt><dd>${type?`<span class="fm15-cell">${SEVAGO_CELL.view({key:l,type},value)}</span>`:value==null||value===''?'—':esc(value)}</dd>`).join('')+'</dl>';
 function bagItem(b,child=false){return `<div class="fm15-bag ${child?'is-child':''}" data-bag="${esc(b.id)}" style="${toneVars(b.status)}"><div class="fm15-bag-head"><strong class="fm15-clip" title="${esc(b.code)}">${esc(b.code)}</strong><span class="fm15-sbadge">${esc(b.status)}</span></div><span class="fm15-muted fm15-clip" title="${esc(b.product)}">MO ${esc(b.mo)} · ${esc(b.product)}</span><span class="fm15-muted">SL ${esc(b.quantity)} · ${esc(b.elapsed)}${b.needsWeighing?' · ':''}${b.needsWeighing?`<span class="fm15-weigh">${icon('scale',12)}Cần cân (giả lập)</span>`:''}</span><button class="btn" data-bag-open="${esc(b.id)}">Chi tiết Bag</button></div>`;}
 function renderInspector(){const panel=$('.fm15-inspector'),seat=byId(d.seats,s.selected);const open=Boolean(seat&&permitted()&&s.mode==='monitor'&&s.view==='map');panel.hidden=!open;$('.fm15-backdrop').hidden=!open;section.classList.toggle('fm15-has-inspector',open);if(!open)return;
  const wc=byId(d.workcenters,seat.wcId),unit=byId(d.units,seat.unitId),line=byId(d.lines,seat.lineId),w=worker(seat),m=machine(seat),bags=seatBags(seat.id),st=runtime(seat),weigh=weighCount(seat);
  const tabs=[['bags',`Bag (${bags.length})`],['resources','Nguồn lực'],['info','Thông tin']];let body='';
  if(s.inspectorTab==='bags')body=bags.length?bags.map(b=>{const kids=children(b.id);return kids.length?`<details class="fm15-bag-group" open><summary>${esc(b.code)} · ${kids.length} Bag con</summary>${bagItem(b)}${kids.map(c=>bagItem(c,true)).join('')}</details>`:bagItem(b);}).join(''):'<div class="fm15-empty-block">Chưa có Bag tại Seat này.</div>';
  else if(s.inspectorTab==='resources')body=`<h4>Người vận hành</h4>${w?dl([['Công nhân',{employeeId:w.code,fullName:w.name},'person'],['Trạng thái',w.resourceStatus],['Chờ điều phối',w.waitingDispatch?'Có':'Không'],['Bậc nghề',w.grade]]):'<p class="fm15-muted">Chưa có nhân sự / không có phiên thực thi.</p>'}<h4>Máy</h4>${m?dl([['Mã tài sản',m.code],['Tên máy',m.name],['Nhóm',m.group],['Tài sản',m.assetStatus],['Giờ/ngày',m.hoursLabel]]):`<p class="fm15-muted">${seat.executionMode==='HUMAN_MACHINE'?'Chưa gán máy.':'Seat thao tác thủ công, không dùng máy.'}</p>`}`;
  else body=dl([['Site',byId(d.sites,seat.siteId)?.code],['Xưởng',unit?`${unit.code} · ${unit.name}`:null],['Line',line?`${line.code} · ${line.name}`:'Ngoài Line'],['Workcenter',wc?`${wc.code} · ${wc.name}`:null],['Seat',seat.code],['Tên Seat',seat.name],['Cấu hình',seat.configurationStatus],['Chế độ',seat.executionMode]])+`<h4>Lịch sử Master Data</h4>`+dl([['Ngày tạo',seat.createdAt,'date'],['Người tạo',seat.createdBy,'createdby'],['Cập nhật',seat.modifiedAt,'date'],['Người sửa',seat.modifiedBy,'modifiedby']]);
  panel.innerHTML=`<header class="fm15-insp-head"><div class="fm15-clip"><small class="fm15-muted fm15-clip" title="${esc(wc?.code)} · ${esc(wc?.name)}">${esc(line?line.name:'Ngoài Line')} · ${esc(wc?.code)}</small><h3 class="fm15-clip" title="${esc(seat.code)}">${esc(seat.code)} <span class="fm15-sbadge" style="${toneVars(st)}">${esc(label(st))}</span></h3></div><button class="btn fm15-icon" data-fm="close-inspector" aria-label="Đóng chi tiết Seat (Esc)" title="Đóng (Esc)">${icon('close')}</button></header>
   ${seat.alerts?.length?`<div class="fm15-insp-alerts">${seat.alerts.map(a=>`<p>${icon('warning',14)}${esc(a.label)}</p>`).join('')}</div>`:''}
   <div class="fm15-insp-summary">${dl([['Người vận hành',w?`${w.code} · ${w.name}`:'Chưa có nhân sự'],['Máy',m?`${m.code} · ${m.name}`:(seat.executionMode==='HUMAN_MACHINE'?'Chưa gán máy':'Không áp dụng')],['Tổng Bag mẹ',String(bags.length)],['Bag cần cân',weigh?`${weigh} (giả lập)`:'0']])}</div>
   <nav class="sevago-secondary-tabs fm15-insp-tabs" role="tablist" aria-label="Chi tiết Seat">${tabs.map(([k,l])=>`<button type="button" role="tab" data-insp-tab="${k}" class="${s.inspectorTab===k?'active':''}" aria-selected="${s.inspectorTab===k}">${l}</button>`).join('')}</nav>
   <div class="fm15-insp-body" role="tabpanel">${body}</div>`;}
 function markSelected(){$$('.fm15-seat').forEach(n=>{const on=n.dataset.seat===s.selected;n.classList.toggle('is-selected',on);n.setAttribute('aria-pressed',String(on));});}
 function selectSeat(id){if(!byId(d.seats,id))return;s.selected=id;markSelected();renderInspector();}
 function closeInspector(restore=true){const was=s.selected;s.selected=null;renderInspector();markSelected();if(restore&&was)world.querySelector(`[data-seat="${CSS.escape(was)}"]`)?.focus({preventScroll:true});}
 const bagModal=SEVAGO_MODAL_PORTAL.create({className:'fm-bag-modal',labelledBy:'fm15-bag-title',html:'<div class="dialog-header"><h2 id="fm15-bag-title">Chi tiết Bag demo</h2><button data-modal-close aria-label="Đóng">'+icon('close')+'</button></div><div class="dialog-content" data-bag-body></div>'});
 function openBag(id,source){const bag=byId(d.bags,id);if(!bag)return;bagModal.element.querySelector('[data-bag-body]').innerHTML='<p>Dữ liệu demo · Chỉ xem</p><dl>'+[['Mã Bag',bag.code],['Mã MO',bag.mo],['Sản phẩm',bag.product],['Loại',bag.type],['Nhóm',bag.group],['Số lượng',bag.quantity],['Thực thi',bag.status],['Elapsed',bag.elapsed],['ON/SETUP',bag.onSetup],['PAUSE',bag.pause],['PENDING',bag.pending],['Cần cân',bag.needsWeighing?'Có (giả lập)':'Không']].map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')+'</dl>';bagModal.open({sourceCell:source});}

 /* Search across the current Site (300ms debounce, accent-insensitive, MO prefix). Choosing a result moves the scope,
    expands the Navigation Panel parents and focuses the canvas on it. */
 function searchNow(){clearTimeout(searchTimer);searchTimer=null;const q=norm(search.value).trim();if(!q){resetSearch();return;}const site=r=>r.siteId===s.siteId,siteSeats=new Set(d.seats.filter(site).map(r=>r.id));
  const records=[...d.lines.filter(site).map(r=>({...r,type:'line',kind:'Line'})),...d.workcenters.filter(site).map(r=>({...r,type:'wc',kind:'WC'})),...d.seats.filter(site).map(r=>({...r,type:'seat',kind:'Seat'})),...d.workers.filter(site).map(r=>({...r,type:'worker',kind:'Nhân sự'})),...d.machines.filter(site).map(r=>({...r,type:'machine',kind:'Máy'})),
   ...d.bags.filter(b=>siteSeats.has(b.seatId)).map(b=>({id:b.id,code:b.code,name:b.product,seatId:b.seatId,type:'bag',kind:'Bag'})),...[...new Set(d.bags.filter(b=>siteSeats.has(b.seatId)).map(b=>b.mo))].map(code=>({id:code,code,type:'mo',kind:'MO'}))];
  searchResults=records.filter(r=>r.type==='mo'?norm(r.code).startsWith(q):norm(r.code+' '+(r.name||'')).includes(q));resultIndex=-1;showResults();}
 function where(r){const seat=r.type==='seat'?r:r.seatId?byId(d.seats,r.seatId):null;const wc=byId(d.workcenters,seat?.wcId||(r.type==='wc'?r.id:r.wcId));return [wc?.code,seat&&seat.id!==r.id?seat.code:''].filter(Boolean).join(' · ');}
 function showResults(){const pop=$('.fm15-results');pop.hidden=false;search.setAttribute('aria-expanded','true');pop.innerHTML=searchResults.length?searchResults.slice(0,60).map((r,i)=>`<button role="option" aria-selected="${i===resultIndex}" data-result="${i}"><span class="fm15-clip">${esc(r.code)}${r.name?' · '+esc(r.name):''}</span><small>${r.kind}${(r.type==='worker'||r.type==='machine')&&!r.seatId?' · Chưa gán Seat':where(r)?' · '+esc(where(r)):''}</small></button>`).join(''):'<p>Không có kết quả phù hợp.</p>';$('.fm15-result-nav').hidden=!searchResults.length;$('[data-result-count]').textContent=`${Math.max(0,resultIndex+1)} / ${searchResults.length}`;}
 function chooseResult(index){if(!searchResults.length)return;resultIndex=(index+searchResults.length)%searchResults.length;const r=searchResults[resultIndex];$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');$('[data-result-count]').textContent=`${resultIndex+1} / ${searchResults.length}`;focusTarget(r);}
 function focusTarget(r){let seatId=null;
  if(r.type==='seat')seatId=r.id;else if(r.type==='bag')seatId=r.seatId;else if(r.type==='worker'||r.type==='machine'){seatId=byId(r.type==='worker'?d.workers:d.machines,r.id)?.seatId||null;if(!seatId){s.resourceTab=r.type==='machine'?2:3;s.resources=true;renderResources();announce('Nguồn lực chưa có Seat; xem tại danh sách nguồn lực.');return;}}
  if(seatId){locateSeat(seatId);return;}
  if(r.type==='line'||r.type==='wc'){focusIds.clear();scopeTo(r.type,r.id,{anim:true});return;}
  const list=d.seats.filter(x=>x.siteId===s.siteId&&d.bags.some(b=>b.mo===r.id&&b.seatId===x.id));focusIds=new Set(list.map(x=>x.id));s.unitId=s.lineId=s.wcId='';render();fitTo(union(list.map(x=>abs.get(x.id))),{anim:true});}
 // Locate a Seat: scope = its Line (or its Xưởng for a WC outside Line), parents expanded, Seat centred and selected.
 function locateSeat(id){const seat=byId(d.seats,id);if(!seat)return;focusIds=new Set([id]);s.siteId=seat.siteId;s.unitId=seat.unitId;s.lineId=seat.lineId||'';s.wcId=seat.lineId?'':seat.wcId;s.expanded[seat.unitId]=true;if(seat.lineId)s.expanded[seat.lineId]=true;
  if(s.view!=='map'){s.view='map';}s.selected=id;render();centerOn(abs.get(id));requestAnimationFrame(()=>world.querySelector(`[data-seat="${CSS.escape(id)}"]`)?.focus({preventScroll:true}));}
 function resetSearch(paint=true){search.value='';searchResults=[];resultIndex=-1;focusIds.clear();$('.fm15-results').hidden=true;$('.fm15-result-nav').hidden=true;search.setAttribute('aria-expanded','false');if(paint&&s.view==='map'){renderMap();renderState();}}
 function announce(text){$('[data-refreshed]').textContent=text;}

 /* Filter group: Trạng thái sản xuất, Seat, Nguồn lực (OR inside a group, AND across groups). */
 function renderFilter(){const pop=$('.fm15-filter-pop'),f=s.filters,n=filterCount();$('[data-filter-count]').hidden=!n;$('[data-filter-count]').textContent=n;$('[data-fm=filter]').setAttribute('aria-expanded',String(filterOpen));$('[data-fm=filter]').classList.toggle('is-applied',Boolean(n));pop.hidden=!filterOpen;if(!filterOpen)return;
  const chip=(group,key,text,on,style='')=>`<button class="fm15-chip-toggle" data-filter-group="${group}" data-filter-key="${key}" aria-pressed="${on}" style="${style}">${group==='status'?`<i class="fm15-dot ${key==='NONE'?'is-none':''}"></i>`:''}${esc(text)}</button>`;
  pop.innerHTML=`<div class="fm15-filter-group"><h4>Trạng thái sản xuất</h4><div>${ORDER.map(k=>chip('status',k,label(k),f.status.includes(k),toneVars(k))).join('')}</div></div>
   <div class="fm15-filter-group"><h4>Seat</h4><div>${FLAGS.map(([k,l])=>chip('flags',k,l,f.flags.includes(k))).join('')}</div></div>
   <div class="fm15-filter-group"><h4>Nguồn lực</h4><div>${[['','Tất cả'],['HUMAN_ONLY','Người'],['HUMAN_MACHINE','Người & máy']].map(([k,l])=>chip('mode',k,l,f.mode===k)).join('')}</div></div>
   <footer><span class="fm15-muted">${fmt(seats().filter(matches).length)} / ${fmt(seats().length)} Seat phù hợp</span><button class="btn" data-fm="reset-filters" ${n||focusIds.size?'':'disabled'}>Đặt lại lọc</button></footer>`;}
 function toggleFilter(group,key){const f=s.filters;if(group==='mode')f.mode=key;else{const list=f[group];const i=list.indexOf(key);i<0?list.push(key):list.splice(i,1);}afterFilter();}
 function afterFilter(){if(s.selected){const seat=byId(d.seats,s.selected);if(seat&&!matches(seat))closeInspector(false);}renderFilter();renderScope();if(s.view==='map')renderMap();renderState();}

 /* Resource panel: the V1 five read-only lists, unchanged rules. */
 const resourceNames=['Công nhân rảnh','Máy rảnh','Máy chưa gán Seat','Công nhân chưa gán Seat','Tất cả công nhân'];
 function options(select,items,value,all){select.innerHTML=(all?`<option value="">${all}</option>`:'')+items.map(r=>`<option value="${esc(r.id)}">${esc(r.code)}${r.name?' · '+esc(r.name):''}</option>`).join('');select.value=value;if(select.value!==value)select.value='';}
 function renderResources(){const panel=$('.fm15-resource');panel.hidden=!s.resources||!permitted();$$('[data-fm=resources]').forEach(b=>b.setAttribute('aria-expanded',String(s.resources)));if(panel.hidden)return;
  const lineSelect=$('[data-resource-line]'),wcSelect=$('[data-resource-wc]'),oldLine=lineSelect.value,oldWC=wcSelect.value;
  options(lineSelect,d.lines.filter(r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)),oldLine,'Tất cả Line');lineSelect.insertAdjacentHTML('beforeend','<option value="none">Ngoài Line</option>');lineSelect.value=oldLine;
  options(wcSelect,d.workcenters.filter(r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)).filter(r=>!oldLine||(oldLine==='none'?!r.lineId:r.lineId===oldLine)),oldWC,'Tất cả WC');
  $('.fm15-resource-tabs').innerHTML=resourceNames.map((n,i)=>`<button class="btn" data-resource-tab="${i}" aria-pressed="${i===s.resourceTab}">${n}</button>`).join('');
  const machines=s.resourceTab===1||s.resourceTab===2,unitScope=r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId);
  let list=(machines?d.machines:d.workers).filter(unitScope).filter(r=>(!lineSelect.value||(lineSelect.value==='none'?!r.lineId:r.lineId===lineSelect.value))&&(!wcSelect.value||r.wcId===wcSelect.value));
  if(s.resourceTab<2)list=list.filter(r=>r.waitingDispatch&&r.resourceStatus==='AVAILABLE').sort((a,b)=>a.idleSince.localeCompare(b.idleSince));else if(s.resourceTab<4)list=list.filter(r=>!r.seatId);else list.sort((a,b)=>a.code.localeCompare(b.code));
  const tab=s.resourceTab,person=r=>SEVAGO_CELL.view({key:'worker',type:'person'},{employeeId:r.code,fullName:r.name});
  const headers=[...(machines?['Mã','Tên']:['Công nhân']),'WC','Seat',...(tab<2?['Bắt đầu rảnh',...(tab===0?['Có/Chưa có Seat']:[])]:tab===4?['Bậc nghề','Bag đang giữ','Vắng mặt']:[])];
  const q=norm(s.resourceSearch);list=list.filter(r=>norm(r.code+' '+r.name).includes(q));
  $('.fm15-resource-content').innerHTML=`<span class="ff-control fm15-resource-search" data-ff-text="search"><input class="ff-input" data-resource-search aria-label="Tìm nguồn lực" placeholder="Tìm mã hoặc tên…" value="${esc(s.resourceSearch||'')}"></span>`+(list.length?`<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr>${machines?'':'<td>'+person(r)+'</td>'}${[...(machines?[r.code,r.name]:[]),byId(d.workcenters,r.wcId)?.code||'—',r.seatId?`<button class="fm15-link" data-locate-seat="${esc(r.seatId)}">${esc(byId(d.seats,r.seatId)?.code)}</button>`:'Chưa có Seat',...(tab<2?[r.idleSince,...(tab===0?[r.seatId?'Có Seat':'Chưa có Seat']:[])]:tab===4?[r.grade,r.seatId?seatBags(r.seatId).length:0,'Chưa xác minh']:[])].map(v=>`<td>${v===r.idleSince&&v?SEVAGO_CELL.view({key:'idleSince',type:'datetime'},v):String(v).startsWith('<button')?v:esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="fm15-muted">Không có nguồn lực phù hợp.</p>');}

 /* States: Loading / Empty (Site chưa cấu hình) / No results / API Error / Disconnected banner / No permission. */
 function renderState(){const el=$('.fm15-state'),empty=!d.units.some(u=>u.siteId===s.siteId);let html='';
  if(!permitted())html=`<div class="fm15-state-box" data-state="no-permission">${icon('shield_alert',28)}<strong>Không có quyền xem trang Layout Nhà máy</strong><p>Tài khoản có quyền module Thực thi sản xuất nhưng chưa được cấp quyền trang này. Liên hệ quản trị hệ thống.</p></div>`;
  else if(loading&&!s.cam&&s.view==='map')html=`<div class="fm15-state-box" data-state="loading">${SEVAGO_LOADING.markup()}<p>Đang tải Layout…</p></div>`;
  else if(s.scenario==='error')html=`<div class="fm15-state-box" data-state="error">${icon('error',28)}<strong>Không thể tải Layout</strong><p>Lỗi API mô phỏng. Thử lại chỉ đọc lại dữ liệu, không gửi thao tác thay đổi.</p><button class="btn" data-fm="retry">Thử lại</button></div>`;
  else if(empty&&s.view==='map')html=`<div class="fm15-state-box" data-state="empty">${icon('factory',28)}<strong>Site chưa cấu hình Layout</strong><p>Chưa có Xưởng, Line hoặc Workcenter để hiển thị trên sơ đồ.</p></div>`;
  else if(s.view==='map'&&s.mode==='monitor'&&seats().length&&filtering()&&!seats().some(matches))html=`<div class="fm15-state-box is-inline" data-state="no-results">${icon('search',24)}<strong>Không có Seat phù hợp</strong><p>Bộ lọc hoặc tìm kiếm không khớp Seat nào trong phạm vi.</p><button class="btn" data-fm="reset-filters">Đặt lại lọc</button></div>`;
  el.innerHTML=html;el.hidden=!html;el.dataset.state=html?el.firstElementChild.dataset.state:(loading?'loading':'');
  const blocking=Boolean(html)&&!html.includes('is-inline');$('.fm15-map-wrap').classList.toggle('is-blocked',blocking);
  const noScope=!permitted()||s.scenario==='error';$('.fm15-crumbs').hidden=noScope;$('.fm15-summary').hidden=noScope;$('.fm15-toolbar').classList.toggle('is-blocked',blocking);}

 function render(){
  const monitor=s.mode==='monitor';if(!monitor)s.view='map';
  headerActions();
  headerButtons.builder.disabled=!canEdit()||!permitted();headerButtons.builder.title=canEdit()?'Xem cấu trúc Layout (chỉ xem)':'Vai trò hiện tại không có quyền Chỉnh sửa Layout (demo).';
  section.dataset.view=s.view;section.dataset.mode=s.mode;section.dataset.nav=s.navOpen?'open':'closed';
  $('[data-banner=builder]').hidden=monitor;$('[data-banner=disconnected]').hidden=s.connected||!permitted();
  $('[data-scenario]').value=s.scenario;$('[data-role]').value=s.role;
  ensureExpanded();renderTree();renderScope();renderState();renderFilter();
  renderMap();
  renderInspector();renderResources();}
 // Scope change (Navigation Panel, breadcrumb, canvas header, Line Card): dependents reset (V1 rule), camera fits the scope.
 function scopeTo(type,id,{anim=true}={}){const r=type==='site'?byId(d.sites,id):byId(type==='unit'?d.units:type==='line'?d.lines:d.workcenters,id);if(!r)return;
  if(type==='site'){if(s.siteId!==id){s.cam=null;focusIds.clear();}s.siteId=id;s.unitId=s.lineId=s.wcId='';}
  else{s.siteId=r.siteId;s.unitId=type==='unit'?id:r.unitId;s.lineId=type==='line'?id:type==='wc'?r.lineId||'':'';s.wcId=type==='wc'?id:'';}
  if(s.selected){const seat=byId(d.seats,s.selected);if(!seat||!scoped(seat))s.selected=null;}
  if(type==='line')s.expanded[id]=true;// Line scope lists its Workcenters in Phạm vi nhà máy
  render();if(canvas.clientWidth)fitTo(scopeBox(),{anim});}
 // Refresh = re-read the same source (demo fixture). Camera, filters and a still-valid selection are kept; stale token ignored.
 function refresh(){const token=++loadToken,scopeKey=JSON.stringify([s.siteId,s.unitId,s.lineId,s.wcId]);loading=true;renderState();$('[data-fm=refresh]').setAttribute('aria-busy','true');
  setTimeout(()=>{if(token!==loadToken)return;loading=false;$('[data-fm=refresh]').removeAttribute('aria-busy');if(JSON.stringify([s.siteId,s.unitId,s.lineId,s.wcId])!==scopeKey){render();return;}
   if(s.selected&&!byId(d.seats,s.selected))s.selected=null;render();announce('Cập nhật '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}));},350);}

 /* Events. */
 section.addEventListener('click',e=>{const b=e.target.closest('button,[data-fm=close-inspector]');if(!b||!section.contains(b))return;
  if(b.closest('.fm15-canvas')&&blockClick)return;
  if(b.dataset.seat){selectSeat(b.dataset.seat);return;}
  if(b.dataset.focus){scopeTo(b.dataset.focus,b.dataset.target);return;}
  if(b.dataset.mode){if(b.dataset.mode==='builder'&&!canEdit())return;s.mode=b.dataset.mode;if(s.mode==='builder')closeInspector(false);render();requestAnimationFrame(()=>{if(!s.cam)fitTo(scopeBox());else applyCam();});return;}
  if(b.dataset.toggle){s.expanded[b.dataset.toggle]=!s.expanded[b.dataset.toggle];renderTree();section.querySelector(`.fm15-node[data-id="${CSS.escape(b.dataset.toggle)}"] .fm15-node-label`)?.focus();return;}
  if(b.dataset.nav){scopeTo(b.dataset.nav,b.dataset.target);if(window.innerWidth<=1100&&b.closest('.fm15-nav')&&b.dataset.nav!=='site'){s.navOpen=false;render();}return;}
  if(b.dataset.openMap){scopeTo(b.dataset.openMap,b.dataset.target,{anim:false});return;}
  if(b.dataset.openResource!==undefined){s.resourceTab=Number(b.dataset.openResource);s.resources=true;renderResources();$('.fm15-resource').scrollIntoView({block:'nearest'});return;}
  if(b.dataset.result!==undefined){chooseResult(Number(b.dataset.result));return;}
  if(b.dataset.summaryFlag){const fk=b.dataset.summaryFlag;toggleFilter('flags',fk);$(`.fm15-summary [data-summary-flag="${fk}"]`)?.focus();return;}
  if(b.dataset.filterGroup){toggleFilter(b.dataset.filterGroup,b.dataset.filterKey);$(`.fm15-filter-pop [data-filter-group="${b.dataset.filterGroup}"][data-filter-key="${b.dataset.filterKey}"]`)?.focus();return;}
  if(b.dataset.inspTab){s.inspectorTab=b.dataset.inspTab;renderInspector();$(`[data-insp-tab="${b.dataset.inspTab}"]`)?.focus();return;}
  if(b.dataset.bagOpen){openBag(b.dataset.bagOpen,b);return;}
  if(b.dataset.resourceTab!==undefined){s.resourceTab=Number(b.dataset.resourceTab);s.resourceSearch='';renderResources();return;}
  if(b.dataset.locateSeat){locateSeat(b.dataset.locateSeat);return;}
  switch(b.dataset.fm){
   case'nav':s.navOpen=!s.navOpen;render();requestAnimationFrame(()=>{applyCam();(s.navOpen?$('[data-nav-search]'):$('.fm15-rail button'))?.focus({preventScroll:true});});break;
   case'filter':filterOpen=!filterOpen;renderFilter();if(filterOpen)$('.fm15-filter-pop button')?.focus();break;
   case'resources':s.resources=!s.resources;renderResources();break;
   case'refresh':refresh();break;
   case'retry':s.scenario='normal';refresh();break;
   case'reconnect':s.connected=true;s.scenario='normal';render();break;
   case'reset-filters':s.filters={status:[],flags:[],mode:''};resetSearch(false);afterFilter();break;
   case'close-inspector':closeInspector();break;
   case'zoom-in':animate();zoomAt((s.cam?.z||1)*1.25);break;case'zoom-out':animate();zoomAt((s.cam?.z||1)/1.25);break;case'fit':fitTo(scopeBox(),{anim:true});break;
   case'prev':chooseResult(resultIndex-1);break;case'next':chooseResult(resultIndex+1);break;
   case'fullscreen':(async()=>{try{if(document.fullscreenElement===section)await document.exitFullscreen();else await section.requestFullscreen();}catch{announce('Trình duyệt chưa cho phép toàn màn hình.');}})();break;}});
 section.addEventListener('dblclick',e=>{const node=e.target.closest('[data-bag]');if(node)openBag(node.dataset.bag,node);});
 section.addEventListener('change',e=>{const t=e.target;
  if(t.matches('[data-resource-line],[data-resource-wc]')){renderResources();return;}
  if(t.matches('[data-role]')){s.role=t.value;if(!canEdit()&&s.mode==='builder')s.mode='monitor';render();return;}
  if(t.matches('[data-scenario]')){s.scenario=t.value;s.connected=t.value!=='disconnected';if(t.value==='empty'){scopeTo('site','site-empty');}else if(s.siteId==='site-empty')scopeTo('site','site-1');s.selected=null;resetSearch(false);render();}});
 section.addEventListener('input',e=>{if(e.target.matches('[data-nav-search]')){s.navQuery=e.target.value;renderTree();return;}
  if(e.target.matches('[data-resource-search]')){const pos=e.target.selectionStart;s.resourceSearch=e.target.value;renderResources();const input=$('[data-resource-search]');input.focus();input.setSelectionRange(pos,pos);}});
 search.addEventListener('input',()=>{clearTimeout(searchTimer);if(!search.value)resetSearch();else searchTimer=setTimeout(searchNow,300);});
 search.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(!searchResults.length)searchNow();resultIndex=(resultIndex+(e.key==='ArrowDown'?1:-1)+searchResults.length)%Math.max(1,searchResults.length);showResults();}if(e.key==='Enter'){e.preventDefault();if(searchTimer)searchNow();chooseResult(Math.max(0,resultIndex));}});
 const outside=e=>{if(!active)return;if(!e.target.closest?.('.fm15-search')){$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');}if(filterOpen&&!e.target.closest?.('.fm15-filter')){filterOpen=false;renderFilter();}};
 const keyboard=e=>{if(!active||section.closest('[hidden]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&s.view==='map'){e.preventDefault();search.focus();search.select();}
  if(e.key==='Escape'){if(document.querySelector('.fm-bag-modal[open],dialog[open]'))return;if(filterOpen){filterOpen=false;renderFilter();$('[data-fm=filter]').focus();return;}if(s.selected){closeInspector();return;}if(search.value||focusIds.size)resetSearch();}};
 document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
 // Pan: drag anywhere on the canvas (5px threshold so a click still selects). Wheel pans, Ctrl/⌘ + wheel or pinch zooms.
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!s.cam)return;drag={x:e.clientX,y:e.clientY,tx:s.cam.tx,ty:s.cam.ty,moved:false,id:e.pointerId};});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>5){drag.moved=true;canvas.setPointerCapture(drag.id);canvas.classList.add('is-panning');}if(drag.moved){s.cam={...s.cam,tx:drag.tx+dx,ty:drag.ty+dy};applyCam();}});
 const endDrag=()=>{if(drag?.moved){blockClick=true;setTimeout(()=>{blockClick=false;},0);}drag=null;canvas.classList.remove('is-panning');};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
 canvas.addEventListener('wheel',e=>{if(!s.cam)return;e.preventDefault();const r=canvas.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(s.cam.z*Math.exp(-e.deltaY*.0025),e.clientX-r.left,e.clientY-r.top);else{s.cam={...s.cam,tx:s.cam.tx-e.deltaX,ty:s.cam.ty-e.deltaY};applyCam();}},{passive:false});
 canvas.addEventListener('keydown',e=>{if(e.target!==canvas||!s.cam)return;const step=60,map={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]};if(map[e.key]){e.preventDefault();s.cam={...s.cam,tx:s.cam.tx+map[e.key][0],ty:s.cam.ty+map[e.key][1]};applyCam();}else if(e.key==='+'||e.key==='='){zoomAt(s.cam.z*1.25);}else if(e.key==='-'){zoomAt(s.cam.z/1.25);}else if(e.key==='0'){fitTo(scopeBox(),{anim:true});}});
 const mini=$('.fm15-minimap');let miniDrag=false;
 const miniMove=e=>{if(!s.cam)return;const pt=mini.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(mini.getScreenCTM().inverse());s.cam={...s.cam,tx:canvas.clientWidth/2-p.x*s.cam.z,ty:canvas.clientHeight/2-p.y*s.cam.z};applyCam();};
 mini.addEventListener('pointerdown',e=>{e.stopPropagation();miniDrag=true;mini.setPointerCapture(e.pointerId);miniMove(e);});mini.addEventListener('pointermove',e=>{if(miniDrag)miniMove(e);});mini.addEventListener('pointerup',()=>{miniDrag=false;});
 const observer=new ResizeObserver(()=>{if(!active||s.view!=='map')return;if(!s.cam)fitTo(scopeBox());else scheduleMini();});observer.observe(canvas);
 render();

 return {
  activate(){active=true;render();requestAnimationFrame(()=>{if(s.view==='map'){if(!s.cam)fitTo(scopeBox());else applyCam();}});},
  deactivate(){active=false;bagModal.close(true);clearTimeout(searchTimer);$('.fm15-results').hidden=true;filterOpen=false;},
  destroy(){active=false;tipLife.abort();observer.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard);watchers.forEach(w=>w?.destroy?.());bagModal.close(true);layout.destroy();},
  snapshot:()=>({ready:true,ui:'1.5',revision:'2026-12-30',view:s.view,mode:s.mode,role:s.role,scenario:s.scenario,state:$('.fm15-state').dataset.state||'',scope:{site:s.siteId,unit:s.unitId,line:s.lineId,wc:s.wcId},selected:s.selected,inspectorTab:s.inspectorTab,inspectorOpen:!$('.fm15-inspector').hidden,
   camera:s.cam?{...s.cam}:null,zoom:s.cam?s.cam.z:null,lod:canvas.dataset.lod||'',connected:s.connected,navOpen:s.navOpen,filters:JSON.parse(JSON.stringify(s.filters)),filterOpen,mine:s.mine,
   counts:summary(),totalSeats:d.seats.length,
   rendered:{seats:world.querySelectorAll('[data-seat]').length,uniqueSeats:new Set([...world.querySelectorAll('[data-seat]')].map(n=>n.dataset.seat)).size,matching:seats().filter(r=>!filtering()||matches(r)).length},
   highlighted:[...focusIds],searchResults:searchResults.length,resources:s.resources,resourceTab:s.resourceTab,mutationsEnabled:false})};
}});
