/* Layout Nhà máy — UI V1.5 (internal version name) on the SAME route (#/apps/manufacturing-execution/factory-layout).
   Update 2026-12-30 “Factory Layout V1.5”: Navigation Panel (Site → Xưởng → Line → WC) + Factory Canvas that keeps the
   configured parent-relative coordinates (Site → Xưởng → Line → WC → Seat), Current Scope + compact Summary Bar,
   one Filter group, redesigned Seat Card, Line Cards on Tổng quan. V1 business rules are kept: runtime status enum and
   colours, Bag mẹ KPI, resource lists (AVAILABLE + chờ điều phối), Seat detail, read-only Bag modal.
   Update 2026-12-31 “Layout Editor & Resource Assignment”: Chỉnh sửa = drag & drop of Xưởng / Line / WC / Seat on the
   Canvas (snap to grid, alignment guides, Undo / Redo, overlap check, Hủy restores, Lưu → demo storage) and Seat
   resource actions (gán / thay đổi / điều chuyển / bỏ gán nhân sự, gán / thay đổi / bỏ gán máy) by the FSD UC-05 rules,
   saved only to the demo localStorage store. No Production write, no status change. Layout Nhà máy 2 is not touched. Rollback: localStorage
   'sevago-factory-layout-ui' = 'v1' mounts the untouched legacy page. Spec: docs/modules/manufacturing-execution/
   factory-monitor/LAYOUT_V1_5.md */
window.SEVAGO_FACTORY_MONITOR_V15_PAGE=Object.freeze({create({section,state,data}){
 const STORE=SEVAGO_FACTORY_DEMO_V15_STORE;data.layoutV15??=STORE.apply(SEVAGO_FACTORY_DEMO_V15());const d=data.layoutV15;
 const s=state.v15??={view:'map',mode:'monitor',siteId:'site-1',unitId:'',lineId:'',wcId:'',selected:null,inspectorTab:'bags',cam:null,navOpen:window.innerWidth>1100,navQuery:'',expanded:{'site-1':true},
  filters:{status:[],flags:[],mode:''},mine:false,resources:false,resourceTab:0,resourceSearch:'',connected:true,scenario:'normal',role:'manager'};
 // Floor (2026-12-31, optional level): scope floor, last floor shown per Xưởng and one saved camera per floor.
 s.floorId??='';s.floorView??={};s.floorCams??={};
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
 /* Floor: Site → Xưởng → Floor → Line → WC → Seat. Optional: a Xưởng without Floor records keeps the 5-level hierarchy and
    shows no extra navigation level. Each floor of a Xưởng has its own coordinate space (same origin as the Xưởng); the
    Canvas and Mini Map draw only one floor per Xưởng (the active one), never several floors on top of each other. */
 const floorsOf=uid=>(d.floors||[]).filter(f=>f.unitId===uid).sort((a,b)=>a.order-b.order||a.code.localeCompare(b.code));
 const hasFloors=uid=>floorsOf(uid).length>0;
 function activeFloor(uid){const fs=floorsOf(uid);if(!fs.length)return null;const want=s.unitId===uid&&s.floorId?s.floorId:s.floorView[uid];return fs.find(f=>f.id===want)||fs[0];}
 const onShownFloor=r=>!r.floorId||activeFloor(r.unitId)?.id===r.floorId;
 const floorLabel=id=>byId(d.floors||[],id)?.name||'';
 for(const f of d.floors||[])s.expanded[f.id]??=true;
 /* Scope: Site → Xưởng → Line → WC. WC outside a Line belongs to its Xưởng only (V1 rule). */
 const scoped=r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)&&(!s.floorId||r.floorId===s.floorId)&&(!s.lineId||r.lineId===s.lineId)&&(!s.wcId||r.wcId===s.wcId);
 const scopedWC=w=>w.siteId===s.siteId&&(!s.unitId||w.unitId===s.unitId)&&(!s.floorId||w.floorId===s.floorId)&&(!s.lineId||w.lineId===s.lineId)&&(!s.wcId||w.id===s.wcId);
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
 function rebuildAbs(){abs.clear();
  for(const u of d.units)abs.set(u.id,{x:u.x,y:u.y,w:u.w,h:u.h});
  for(const f of d.floors||[]){const u=abs.get(f.unitId);if(u)abs.set(f.id,{...u});}
  for(const l of d.lines){const p=abs.get(l.unitId);abs.set(l.id,{x:p.x+l.x,y:p.y+l.y,w:l.w,h:l.h});}
  for(const w of d.workcenters){const p=abs.get(w.parent_id);abs.set(w.id,{x:p.x+w.x,y:p.y+w.y,w:w.w,h:w.h});}
  for(const r of d.seats){const p=abs.get(r.wcId);abs.set(r.id,{x:p.x+r.x,y:p.y+r.y,w:r.w,h:r.h});}}
 rebuildAbs();
 /* Layout objects (stable ids). Coordinates stay parent-relative, so moving a parent moves all its children. */
 const OBJ=new Map([...d.units.map(r=>[r.id,{type:'unit',r}]),...d.lines.map(r=>[r.id,{type:'line',r}]),...d.workcenters.map(r=>[r.id,{type:'wc',r}]),...d.seats.map(r=>[r.id,{type:'seat',r}])]);
 const TYPE_LABEL={unit:'Xưởng',line:'Line',wc:'Workcenter',seat:'Seat'},HEAD={unit:48,line:44,wc:36},GRID=8;
 const union=boxes=>{if(!boxes.length)return null;const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));return {x,y,w:Math.max(...boxes.map(b=>b.x+b.w))-x,h:Math.max(...boxes.map(b=>b.y+b.h))-y};};
 const siteBox=()=>union(d.units.filter(u=>u.siteId===s.siteId).map(u=>abs.get(u.id)));
 // Floor scope fits the Lines / WCs of that floor (its own diagram), not the whole Xưởng box.
 const floorBox=fid=>union([...d.lines.filter(l=>l.floorId===fid),...d.workcenters.filter(w=>!w.lineId&&w.floorId===fid)].map(r=>abs.get(r.id)))||abs.get(byId(d.floors,fid)?.unitId);
 const scopeBox=()=>abs.get(s.wcId||s.lineId)||(s.floorId?floorBox(s.floorId):null)||abs.get(s.unitId)||siteBox();

 /* Shell (Compact Header 2026-12-30): no Page Header — the workspace starts 8px below the Global Header. Chỉnh sửa / Giám sát
    and Toàn màn hình (Shared Button) sit at the right end of the Summary Bar row. The shared Data Page is still the container. */
 const layout=SEVAGO_UI.createDataPage({section,title:'Layout Nhà máy'});layout.header.element.remove();
 s.view='map';// Unified View: one workspace (Factory Canvas); no primary tabs / view switcher.
 section.classList.add('fm15-page');section.dataset.fmUi='1.5';
 const headerButtons={monitor:SEVAGO_RECORD.button('Giám sát','eye'),builder:SEVAGO_RECORD.button('Chỉnh sửa','edit'),fullscreen:SEVAGO_RECORD.button('','fullscreen')};
 // Toàn màn hình = Icon Button (32 × 32) + shared Tooltip; accessible name kept.
 headerButtons.fullscreen.classList.add('fm15-icon');headerButtons.fullscreen.setAttribute('aria-label','Toàn màn hình');
 headerButtons.monitor.dataset.mode='monitor';headerButtons.builder.dataset.mode='builder';headerButtons.fullscreen.dataset.fm='fullscreen';
 let headerMode=null;function headerActions(){if(headerMode===s.mode)return;headerMode=s.mode;$('.fm15-scope-actions').replaceChildren(...(s.mode==='monitor'?[headerButtons.builder]:[]),headerButtons.fullscreen);}
 const legend=[...Object.keys(ST).map(k=>`<span style="${toneVars(k)}"><i class="fm15-dot"></i>${k}</span>`),`<span style="${toneVars('PAUSE')}" title="PAUSE / PLUGIN / PENDING: chưa có màu nghiệp vụ riêng"><i class="fm15-dot"></i>PAUSE · PLUGIN · PENDING</span>`,`<span style="${toneVars('MIXED')}"><i class="fm15-dot"></i>Nhiều trạng thái</span>`,`<span><i class="fm15-dot is-none"></i>Chưa có Bag</span>`,`<span class="is-weigh">${icon('scale',14)}Bag cần cân</span>`,`<span class="is-alert">${icon('warning',14)}Cảnh báo</span>`].join('');
 layout.slot.innerHTML=`<div class="fm15-root"><h1 class="fm15-title">Layout Nhà máy</h1>
  <div class="fm15-banner" data-banner="disconnected" role="status" hidden>${icon('wifi_off')}<span>Mất kết nối mô phỏng · Dữ liệu có thể đã trễ. Tự động cập nhật đang tạm dừng.</span><button class="btn" data-fm="reconnect">Thử kết nối lại</button></div>
 <div class="fm15-body">
  <nav class="fm15-nav" aria-label="Điều hướng phạm vi Layout">
   <div class="fm15-panel-head"><span>Phạm vi nhà máy</span><button class="btn fm15-icon" data-fm="nav" aria-label="Thu gọn điều hướng" title="Thu gọn điều hướng">${icon('panel_left')}</button></div>
   <div class="fm15-nav-search"><span class="ff-control" data-ff-text="search"><input class="ff-input" data-nav-search aria-label="Tìm Xưởng, Line, Workcenter" placeholder="Tìm Xưởng, Line, WC…" autocomplete="off"></span></div>
   <div class="fm15-tree" role="tree" aria-label="Site, Xưởng, Line, Workcenter"></div>
   <details class="fm15-demo"><summary>Demo controls</summary><label class="fm15-field">Kịch bản<select data-scenario aria-label="Kịch bản demo"><option value="normal">Demo: bình thường</option><option value="empty">Demo: Site chưa cấu hình</option><option value="disconnected">Demo: mất kết nối</option><option value="error">Demo: lỗi API</option><option value="no-permission">Demo: không có quyền trang</option></select></label><label class="fm15-field">Vai trò demo<select data-role aria-label="Vai trò demo"><option value="manager">Quản lý Layout</option><option value="monitor">Chỉ giám sát</option></select></label><p>Dữ liệu demo · không kết nối Production. Bag cần cân và cảnh báo là dữ liệu giả lập. Layout và gán nguồn lực lưu trong trình duyệt (demo).</p><button class="btn" data-fm="reset-demo">Đặt lại dữ liệu demo</button></details>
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
   <div class="fm15-edit-toolbar" role="toolbar" aria-label="Chỉnh sửa Layout" hidden><span class="fm15-edit-status">${icon('edit',14)}Đang chỉnh sửa</span><span class="fm15-edit-dirty" data-edit-dirty aria-live="polite"></span><span class="fm15-edit-sel fm15-clip" data-edit-sel></span><span class="fm15-edit-invalid" data-edit-invalid hidden></span><span class="fm15-grow"></span><span class="fm15-edit-actions"></span></div>
   <div class="fm15-stage">
    <div class="fm15-state" hidden></div>
    <div class="fm15-map-wrap" data-view-only="map">
     <div class="fm15-floorbar" hidden><span class="fm15-floorbar-label">${icon('layers',16)}Tầng</span><select data-floor-switch aria-label="Chuyển tầng nhanh"></select></div>
     <div class="fm15-canvas" tabindex="0" aria-label="Sơ đồ nhà máy theo tọa độ cấu hình. Kéo để di chuyển, Ctrl + cuộn để thu phóng."><div class="fm15-world"></div></div>
     <div class="fm15-zoom" role="group" aria-label="Điều khiển sơ đồ"><button class="btn fm15-icon" data-fm="zoom-out" aria-label="Thu nhỏ" title="Thu nhỏ">${icon('minus')}</button><span data-zoom aria-live="polite"></span><button class="btn fm15-icon" data-fm="zoom-in" aria-label="Phóng to" title="Phóng to">${icon('plus')}</button><button class="btn fm15-icon" data-fm="fit" aria-label="Vừa khung theo phạm vi" title="Vừa khung theo phạm vi">${icon('fullscreen_exit')}</button></div>
     <svg class="fm15-minimap" role="img" aria-label="Mini map: khung xanh là vùng đang xem; bấm để di chuyển"><g data-mini-nodes></g><rect data-mini-view/></svg>
     <div class="fm15-legend" aria-label="Chú thích trạng thái">${legend}</div>
    </div>
   </div>
   <section class="fm15-resource" hidden aria-label="Nguồn lực"><div class="fm15-panel-head"><span>Nguồn lực <small class="fm15-muted" data-resource-hint></small></span><div class="fm15-resource-filters"><select data-resource-line aria-label="Line nguồn lực"></select><select data-resource-wc aria-label="WC nguồn lực"></select><button class="btn fm15-icon" data-fm="resources" aria-label="Đóng nguồn lực">${icon('close')}</button></div></div><div class="fm15-resource-tabs"></div><div class="fm15-resource-content"></div></section>
  </div>
  <div class="fm15-backdrop" data-fm="close-inspector" hidden></div>
  <section class="fm15-inspector" hidden aria-label="Chi tiết Seat" tabindex="-1"></section>
 </div></div>`;
 const $=q=>section.querySelector(q),$$=q=>[...section.querySelectorAll(q)];
 const watchers=['.fm15-nav','.fm15-toolbar','.fm15-resource','.fm15-floorbar'].map(q=>SEVAGO_FORM_FIELDS.watch($(q)));
 const tipLife=new AbortController();SEVAGO_FORM_FIELDS.tooltip({host:headerButtons.fullscreen,text:'Toàn màn hình',signal:tipLife.signal});
 const canvas=$('.fm15-canvas'),world=$('.fm15-world'),search=$('[data-search]');

 /* Summary (one row) — every number follows the current scope only (filters do not change it). Bag = Bag mẹ (V1 KPI). */
 function summary(){const list=seats(),ids=new Set(list.map(r=>r.id));
  return {workcenters:d.workcenters.filter(scopedWC).length,seats:list.length,workers:d.workers.filter(scoped).length,machines:d.machines.filter(scoped).length,parentBags:d.bags.filter(b=>ids.has(b.seatId)&&!b.parentId).length,weigh:d.bags.filter(b=>ids.has(b.seatId)&&b.needsWeighing).length,alerts:list.filter(r=>r.alerts?.length).length};}
 function renderScope(){const site=byId(d.sites,s.siteId),unit=byId(d.units,s.unitId),floor=byId(d.floors||[],s.floorId),line=byId(d.lines,s.lineId),wc=byId(d.workcenters,s.wcId);
  const crumb=(type,id,text,extra='')=>`<button class="fm15-crumb" data-nav="${type}" data-target="${esc(id)}" title="${esc(text)}">${extra}<span class="fm15-clip">${esc(text)}</span></button>`;
  const parts=[crumb('site',site?.id,site?`${site.code} · ${site.name}`:'—',icon('factory',14))];if(unit)parts.push(crumb('unit',unit.id,unit.name));if(floor&&(line||wc))parts.push(crumb('floor',floor.id,floor.name,icon('layers',14)));
  if(line)parts.push(`<span class="fm15-crumb-current" aria-current="${!wc}"><strong class="fm15-clip" title="${esc(line.name)}">${esc(line.name)}</strong><span class="fm15-code-muted">${esc(line.code)}</span>${isMine(line)?'<span class="fm15-mine">Line của tôi</span>':''}</span>`);
  else if(!wc&&floor)parts.push(`<span class="fm15-crumb-current" aria-current="true" data-crumb-floor>${icon('layers',14)}<strong class="fm15-clip">${esc(floor.name)}</strong><span class="fm15-code-muted">${esc(floor.code)} · ${floorsOf(floor.unitId).length} tầng</span></span>`);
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
 function ensureExpanded(){s.expanded[s.siteId]=true;if(s.unitId)s.expanded[s.unitId]=true;if(s.floorId)s.expanded[s.floorId]=true;if(s.lineId&&s.wcId)s.expanded[s.lineId]=true;}
 function renderTree(){const q=norm(s.navQuery).trim(),hit=r=>!q||norm(r.code+' '+r.name).includes(q),count=f=>d.seats.filter(f).length;
  const node=(type,r,level,{kids=false,open=false,badge=0,extra='',cls=''}={})=>`<div role="treeitem" aria-level="${level}" ${kids?`aria-expanded="${open}"`:''} class="fm15-node ${cls}" data-node="${type}" data-id="${esc(r.id)}" style="--level:${level}">${kids?`<button class="fm15-twisty" data-toggle="${esc(r.id)}" aria-label="${open?'Thu gọn':'Mở rộng'} ${esc(r.name)}" tabindex="-1">${icon(open?'expand_more':'chevron_right',16)}</button>`:'<span class="fm15-twisty" aria-hidden="true"></span>'}<button class="fm15-node-label" data-nav="${type}" data-target="${esc(r.id)}" title="${esc(r.code)} · ${esc(r.name)}">${extra}<span class="fm15-clip">${esc(type==='wc'?`${r.code} · ${r.name}`:r.name)}</span></button><span class="fm15-badge" title="${badge} Seat">${badge}</span></div>`;
  let html='';
  for(const site of d.sites){const us=d.units.filter(u=>u.siteId===site.id);const unitHit=u=>hit(u)||floorsOf(u.id).some(hit)||d.lines.some(l=>l.unitId===u.id&&hit(l))||d.workcenters.some(w=>w.unitId===u.id&&hit(w));
   if(q&&!hit(site)&&!us.some(unitHit))continue;const siteOpen=Boolean(q)||Boolean(s.expanded[site.id]);
   html+=node('site',{...site,name:`${site.code} · ${site.name}`},1,{kids:us.length>0,open:siteOpen,badge:count(r=>r.siteId===site.id),extra:icon('factory',14),cls:s.siteId===site.id&&!s.unitId?'is-active':s.siteId===site.id?'is-context':''});
   if(!siteOpen)continue;
   for(const u of us){if(q&&!hit(site)&&!unitHit(u))continue;const ls=d.lines.filter(l=>l.unitId===u.id),out=d.workcenters.filter(w=>w.unitId===u.id&&!w.lineId),uOpen=Boolean(q)||Boolean(s.expanded[u.id]);
    html+=node('unit',u,2,{kids:ls.length+out.length>0,open:uOpen,badge:count(r=>r.unitId===u.id),cls:s.unitId===u.id&&!s.lineId&&!s.wcId&&!s.floorId?'is-active':s.unitId===u.id?'is-context':''});
    if(!uOpen)continue;
    // Multi-floor Xưởng: Floor nodes (level 3) between the Xưởng and its Lines; single-floor Xưởng: Lines directly (no extra level).
    const fs=floorsOf(u.id),groups=fs.length?fs.map(f=>({f,ls:ls.filter(l=>l.floorId===f.id)})):[{f:null,ls}];
    for(const {f,ls:gl}of groups){const base=f?4:3,go=f?out.filter(w=>w.floorId===f.id):fs.length?out.filter(w=>!w.floorId):out;
     if(f){const fHit=gl.some(l=>hit(l)||d.workcenters.some(w=>w.lineId===l.id&&hit(w)));if(q&&!hit(u)&&!hit(f)&&!fHit)continue;const fOpen=Boolean(q)||Boolean(s.expanded[f.id]);
      html+=node('floor',{...f,name:f.name},3,{kids:gl.length+go.length>0,open:fOpen,badge:count(r=>r.floorId===f.id),extra:icon('layers',14),cls:s.floorId===f.id&&!s.lineId&&!s.wcId?'is-active':s.floorId===f.id?'is-context':''});
      if(!fOpen)continue;if(!gl.length&&!go.length)html+=`<p class="fm15-tree-note" style="--level:4">Tầng chưa có Line</p>`;}
     for(const l of gl){const ws=d.workcenters.filter(w=>w.lineId===l.id);if(q&&!hit(u)&&!(f&&hit(f))&&!hit(l)&&!ws.some(hit))continue;const lOpen=(Boolean(q)&&ws.some(w=>hit(w)&&!hit(l)))||Boolean(s.expanded[l.id]);
      html+=node('line',l,base,{kids:ws.length>0,open:lOpen,badge:count(r=>r.lineId===l.id),extra:isMine(l)?`<span class="fm15-mine-dot" title="Line của tôi">${icon('user_check',14)}</span>`:'',cls:s.lineId===l.id?(s.wcId?'is-context':'is-active'):''});
      if(lOpen)for(const w of ws)if(!q||hit(w)||hit(l)||hit(u))html+=node('wc',w,base+1,{badge:count(r=>r.wcId===w.id),cls:s.wcId===w.id?'is-selected':''});}
     for(const w of go)if(!q||hit(w)||hit(u))html+=node('wc',w,base,{badge:count(r=>r.wcId===w.id),extra:'<span class="fm15-type">Ngoài Line</span>',cls:s.wcId===w.id?'is-selected':''});}
    if(!ls.length&&!out.length)html+=`<p class="fm15-tree-note" style="--level:3">Chưa cấu hình Layout</p>`;}
   if(!us.length&&!q)html+=`<p class="fm15-tree-note" style="--level:2">Site chưa cấu hình Layout</p>`;}
  $('.fm15-tree').innerHTML=html||'<p class="fm15-muted fm15-pad">Không tìm thấy Xưởng, Line hoặc WC phù hợp.</p>';}

 /* Tổng quan: Xưởng sections with Line Cards (V1 KPI definitions; status counts are real runtime statuses, no idle inference). */

 /* Factory Canvas: zones and Seat Cards at their configured coordinates (no re-packing). */
 function seatCard(seat){const st=runtime(seat),bags=seatBags(seat.id),w=worker(seat),m=machine(seat),builder=s.mode==='builder',b=abs.get(seat.id),weigh=weighCount(seat),alerts=seat.alerts||[];
  const longest=bags.map(x=>x.elapsed).sort().at(-1),machineMode=seat.executionMode==='HUMAN_MACHINE';
  const cls=['fm15-seat',edCls(seat.id),!builder&&filtering()&&!matches(seat)?'is-dim':'',focusIds.has(seat.id)?'is-hit':'',s.selected===seat.id?'is-selected':'',!inScopeSeat(seat)?'is-out':'',st==='NONE'?'is-nobag':'',alerts.length?'has-alert':''].filter(Boolean).join(' ');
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
 // Edit mode classes: selected object and objects that overlap a sibling (FSD UC-06: highlight, block save).
 let invalidCache=new Set();
 const edCls=id=>s.mode==='builder'&&s.edit?[s.edit.sel===id?'is-edit-sel':'',invalidCache.has(id)?'is-invalid':''].filter(Boolean).join(' '):'';
 const zone=(type,r,inner,cls='')=>{const b=abs.get(r.id);return `<section class="fm15-z fm15-z-${type} ${cls} ${edCls(r.id)}" data-${type}="${esc(r.id)}" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${inner}</section>`;};
 function renderMap(){renderFloorBar();
  const us=d.units.filter(u=>u.siteId===s.siteId);let html='';const box=siteBox();invalidCache=s.mode==='builder'&&s.edit?invalidIds():new Set();canvas.classList.toggle('is-editing',s.mode==='builder');
  for(const u of us){const ls=d.lines.filter(l=>l.unitId===u.id&&onShownFloor(l)),ws=d.workcenters.filter(w=>w.unitId===u.id&&onShownFloor(w)),af=activeFloor(u.id),nf=floorsOf(u.id).length;
   html+=zone('unit',u,`<button class="fm15-z-head" data-focus="unit" data-target="${esc(u.id)}" title="${esc(u.code)} · ${esc(u.name)}"><strong class="fm15-clip">${esc(u.name)}</strong><span class="fm15-z-meta">${esc(u.code)} · ${d.seats.filter(r=>r.unitId===u.id).length} Seat</span>${af?`<span class="fm15-floor-chip" data-floor-chip="${esc(af.id)}">${icon('layers',14)}${esc(af.name)} · ${nf} tầng</span>`:''}</button>${ws.length?'':'<div class="fm15-z-empty">Xưởng chưa cấu hình Production Line / Workcenter</div>'}`,`${s.unitId&&s.unitId!==u.id?'is-out':''} ${s.unitId===u.id&&!s.lineId&&!s.wcId?'is-active':''}`);
   for(const l of ls)html+=zone('line',l,`<button class="fm15-z-head" data-focus="line" data-target="${esc(l.id)}" title="${esc(l.code)} · ${esc(l.name)}"><strong class="fm15-clip">${esc(l.name)}</strong><span class="fm15-z-meta">${esc(l.code)}</span>${isMine(l)?'<span class="fm15-mine">Line của tôi</span>':''}<span class="fm15-z-meta fm15-z-count">${ws.filter(w=>w.lineId===l.id).length} WC · ${d.seats.filter(r=>r.lineId===l.id).length} Seat</span></button>`,`${(s.unitId&&s.unitId!==u.id)||(s.lineId&&s.lineId!==l.id)||(s.wcId&&byId(d.workcenters,s.wcId)?.lineId!==l.id)?'is-out':''} ${s.lineId===l.id&&!s.wcId?'is-active':''} ${s.lineId===l.id&&s.wcId?'is-context':''}`);
   for(const w of ws)html+=zone('wc',w,`<button class="fm15-z-head" data-focus="wc" data-target="${esc(w.id)}" title="${esc(w.code)} · ${esc(w.name)}"><strong>${esc(w.code)}</strong><span class="fm15-clip">${esc(w.name)}</span>${w.lineId?'':'<span class="fm15-type">Ngoài Line</span>'}<span class="fm15-z-meta fm15-z-count">${d.seats.filter(r=>r.wcId===w.id).length} Seat</span></button>`,`${scopedWC(w)?'':'is-out'} ${s.wcId===w.id?'is-active':''} ${w.lineId?'':'is-outside'}`);}
  html+=d.seats.filter(r=>r.siteId===s.siteId&&onShownFloor(r)).map(seatCard).join('');
  if(s.mode==='builder')html+='<div class="fm15-guides" aria-hidden="true"></div>';
  world.innerHTML=html;if(box){world.style.width=box.x+box.w+'px';world.style.height=box.y+box.h+'px';}
  const list=seats(),shown=list.filter(r=>!filtering()||matches(r)).length;$('[data-result-total]').textContent=`${fmt(shown)} / ${fmt(list.length)} Seat`;
  if(s.selected&&byId(d.seats,s.selected)?.siteId!==s.siteId)closeInspector(false);
  if(!s.cam&&canvas.clientWidth)fitTo(scopeBox());else applyCam();}
 // Quick floor switch: shown only when the Xưởng in scope has several floors (Floor is optional).
 function renderFloorBar(){const bar=$('.fm15-floorbar'),fs=s.unitId?floorsOf(s.unitId):[];bar.hidden=fs.length<2||!permitted();if(bar.hidden)return;const sel=$('[data-floor-switch]'),af=activeFloor(s.unitId);
  const html=fs.map(f=>`<option value="${esc(f.id)}">${esc(f.name)} · ${d.seats.filter(r=>r.floorId===f.id).length} Seat</option>`).join('');if(sel.dataset.html!==html){sel.innerHTML=html;sel.dataset.html=html;}sel.value=af?.id||'';}
 // Switching floor keeps one camera per floor: leaving a floor stores its view; returning restores it, a first visit fits it.
 const camKey=()=>s.floorId||'';
 function rememberCam(){if(s.cam&&camKey())s.floorCams[camKey()]={...s.cam};}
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
 let miniKey='',mapRevision=0;
 function renderMini(){const svg=$('.fm15-minimap'),b=siteBox();if(s.view!=='map'||!b||!s.cam||!canvas.clientWidth){svg.hidden=true;return;}svg.hidden=false;const m=40;svg.setAttribute('viewBox',`${b.x-m} ${b.y-m} ${b.w+m*2} ${b.h+m*2}`);
  const key=[s.siteId,s.unitId,s.floorId,s.lineId,s.wcId,filterCount(),focusIds.size,s.mode,d.units.map(u=>activeFloor(u.id)?.id).join(),mapRevision].join('|');
  if(key!==miniKey){miniKey=key;const r=(id,attrs)=>{const x=abs.get(id);return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" ${attrs}/>`;};
   $('[data-mini-nodes]').innerHTML=d.units.filter(u=>u.siteId===s.siteId).map(u=>r(u.id,'rx="16" fill="#f4f7f6" stroke="#c9d6d0" stroke-width="8"')).join('')+d.lines.filter(l=>l.siteId===s.siteId&&onShownFloor(l)).map(l=>r(l.id,`rx="10" fill="none" stroke="${s.lineId===l.id?'#07554b':'#d5ddd9'}" stroke-width="${s.lineId===l.id?18:6}"`)).join('')
    +d.seats.filter(x=>x.siteId===s.siteId&&onShownFloor(x)).map(x=>r(x.id,`fill="${s.mode==='builder'?NEUTRAL.a:tone(runtime(x)).a}" opacity="${filtering()&&!matches(x)?.25:1}"`)).join('');}
  const c=s.cam,v=$('[data-mini-view]');v.setAttribute('x',-c.tx/c.z);v.setAttribute('y',-c.ty/c.z);v.setAttribute('width',canvas.clientWidth/c.z);v.setAttribute('height',canvas.clientHeight/c.z);}

 /* Seat detail inspector (existing V1 content: Bag (n) / Nguồn lực / Thông tin; Chi tiết Bag opens the read-only modal). */
 const dl=rows=>'<dl class="fm15-dl">'+rows.map(([l,value,type])=>`<dt>${esc(l)}</dt><dd>${type?`<span class="fm15-cell">${SEVAGO_CELL.view({key:l,type},value)}</span>`:value==null||value===''?'—':esc(value)}</dd>`).join('')+'</dl>';
 function bagItem(b,child=false){return `<div class="fm15-bag ${child?'is-child':''}" data-bag="${esc(b.id)}" style="${toneVars(b.status)}"><div class="fm15-bag-head"><strong class="fm15-clip" title="${esc(b.code)}">${esc(b.code)}</strong><span class="fm15-sbadge">${esc(b.status)}</span></div><span class="fm15-muted fm15-clip" title="${esc(b.product)}">MO ${esc(b.mo)} · ${esc(b.product)}</span><span class="fm15-muted">SL ${esc(b.quantity)} · ${esc(b.elapsed)}${b.needsWeighing?' · ':''}${b.needsWeighing?`<span class="fm15-weigh">${icon('scale',12)}Cần cân (giả lập)</span>`:''}</span><button class="btn" data-bag-open="${esc(b.id)}">Chi tiết Bag</button></div>`;}
 function renderInspector(){const panel=$('.fm15-inspector'),seat=byId(d.seats,s.selected);const open=Boolean(seat&&permitted()&&s.mode==='monitor'&&s.view==='map');panel.hidden=!open;$('.fm15-backdrop').hidden=!open;section.classList.toggle('fm15-has-inspector',open);if(!open)return;
  const wc=byId(d.workcenters,seat.wcId),unit=byId(d.units,seat.unitId),line=byId(d.lines,seat.lineId),w=worker(seat),m=machine(seat),bags=seatBags(seat.id),st=runtime(seat),weigh=weighCount(seat);
  const tabs=[['bags',`Bag (${bags.length})`],['resources','Nguồn lực'],['info','Thông tin']];let body='';
  if(s.inspectorTab==='bags')body=bags.length?bags.map(b=>{const kids=children(b.id);return kids.length?`<details class="fm15-bag-group" open><summary>${esc(b.code)} · ${kids.length} Bag con</summary>${bagItem(b)}${kids.map(c=>bagItem(c,true)).join('')}</details>`:bagItem(b);}).join(''):'<div class="fm15-empty-block">Chưa có Bag tại Seat này.</div>';
  else if(s.inspectorTab==='resources')body=`<h4>Người vận hành</h4>${w?dl([['Công nhân',{employeeId:w.code,fullName:w.name},'person'],['Trạng thái',w.resourceStatus],['Chờ điều phối',w.waitingDispatch?'Có':'Không'],['Bậc nghề',w.grade]]):'<p class="fm15-muted">Chưa có nhân sự / không có phiên thực thi.</p>'}<h4>Máy</h4>${m?dl([['Mã tài sản',m.code],['Tên máy',m.name],['Nhóm',m.group],['Tài sản',m.assetStatus],['Giờ/ngày',m.hoursLabel]]):`<p class="fm15-muted">${seat.executionMode==='HUMAN_MACHINE'?'Chưa gán máy.':'Seat thao tác thủ công, không dùng máy.'}</p>`}`;
  else body=dl([['Site',byId(d.sites,seat.siteId)?.code],['Xưởng',unit?`${unit.code} · ${unit.name}`:null],['Tầng',seat.floorId?`${byId(d.floors,seat.floorId)?.code} · ${floorLabel(seat.floorId)}`:'Không phân tầng'],['Line',line?`${line.code} · ${line.name}`:'Ngoài Line'],['Workcenter',wc?`${wc.code} · ${wc.name}`:null],['Seat',seat.code],['Tên Seat',seat.name],['Cấu hình',seat.configurationStatus],['Chế độ',seat.executionMode]])+`<h4>Lịch sử Master Data</h4>`+dl([['Ngày tạo',seat.createdAt,'date'],['Người tạo',seat.createdBy,'createdby'],['Cập nhật',seat.modifiedAt,'date'],['Người sửa',seat.modifiedBy,'modifiedby']]);
  panel.innerHTML=`<header class="fm15-insp-head"><div class="fm15-clip"><small class="fm15-muted fm15-clip" title="${esc(wc?.code)} · ${esc(wc?.name)}">${seat.floorId?esc(floorLabel(seat.floorId))+' · ':''}${esc(line?line.name:'Ngoài Line')} · ${esc(wc?.code)}</small><h3 class="fm15-clip" title="${esc(seat.code)}">${esc(seat.code)} <span class="fm15-sbadge" style="${toneVars(st)}">${esc(label(st))}</span></h3></div><button class="btn fm15-icon" data-fm="close-inspector" aria-label="Đóng chi tiết Seat (Esc)" title="Đóng (Esc)">${icon('close')}</button></header>
   ${seat.alerts?.length?`<div class="fm15-insp-alerts">${seat.alerts.map(a=>`<p>${icon('warning',14)}${esc(a.label)}</p>`).join('')}</div>`:''}
   ${resourceCards(seat)}
   <div class="fm15-insp-summary">${dl([['Tổng Bag mẹ',String(bags.length)],['Bag cần cân',weigh?`${weigh} (giả lập)`:'0']])}</div>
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
  const records=[...(d.floors||[]).filter(site).map(r=>({...r,type:'floor',kind:'Tầng',name:`${r.name} · ${byId(d.units,r.unitId)?.name}`})),...d.lines.filter(site).map(r=>({...r,type:'line',kind:'Line'})),...d.workcenters.filter(site).map(r=>({...r,type:'wc',kind:'WC'})),...d.seats.filter(site).map(r=>({...r,type:'seat',kind:'Seat'})),...d.workers.filter(site).map(r=>({...r,type:'worker',kind:'Nhân sự'})),...d.machines.filter(site).map(r=>({...r,type:'machine',kind:'Máy'})),
   ...d.bags.filter(b=>siteSeats.has(b.seatId)).map(b=>({id:b.id,code:b.code,name:b.product,seatId:b.seatId,type:'bag',kind:'Bag'})),...[...new Set(d.bags.filter(b=>siteSeats.has(b.seatId)).map(b=>b.mo))].map(code=>({id:code,code,type:'mo',kind:'MO'}))];
  searchResults=records.filter(r=>r.type==='mo'?norm(r.code).startsWith(q):norm(r.code+' '+(r.name||'')).includes(q));resultIndex=-1;showResults();}
 function where(r){if(r.type==='floor')return '';const seat=r.type==='seat'?r:r.seatId?byId(d.seats,r.seatId):null;const wc=byId(d.workcenters,seat?.wcId||(r.type==='wc'?r.id:r.wcId)),fid=seat?.floorId||wc?.floorId||r.floorId;return [fid?floorLabel(fid):'',wc?.code,seat&&seat.id!==r.id?seat.code:''].filter(Boolean).join(' · ');}
 function showResults(){const pop=$('.fm15-results');pop.hidden=false;search.setAttribute('aria-expanded','true');pop.innerHTML=searchResults.length?searchResults.slice(0,60).map((r,i)=>`<button role="option" aria-selected="${i===resultIndex}" data-result="${i}"><span class="fm15-clip">${esc(r.code)}${r.name?' · '+esc(r.name):''}</span><small>${r.kind}${(r.type==='worker'||r.type==='machine')&&!r.seatId?' · Chưa gán Seat':where(r)?' · '+esc(where(r)):''}</small></button>`).join(''):'<p>Không có kết quả phù hợp.</p>';$('.fm15-result-nav').hidden=!searchResults.length;$('[data-result-count]').textContent=`${Math.max(0,resultIndex+1)} / ${searchResults.length}`;}
 function chooseResult(index){if(!searchResults.length)return;resultIndex=(index+searchResults.length)%searchResults.length;const r=searchResults[resultIndex];$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');$('[data-result-count]').textContent=`${resultIndex+1} / ${searchResults.length}`;focusTarget(r);}
 function focusTarget(r){let seatId=null;
  if(r.type==='seat')seatId=r.id;else if(r.type==='bag')seatId=r.seatId;else if(r.type==='worker'||r.type==='machine'){seatId=byId(r.type==='worker'?d.workers:d.machines,r.id)?.seatId||null;if(!seatId){s.resourceTab=r.type==='machine'?2:3;s.resources=true;renderResources();announce('Nguồn lực chưa có Seat; xem tại danh sách nguồn lực.');return;}}
  if(seatId){locateSeat(seatId);return;}
  if(r.type==='line'||r.type==='wc'||r.type==='floor'){focusIds.clear();scopeTo(r.type,r.id,{anim:true});return;}
  const list=d.seats.filter(x=>x.siteId===s.siteId&&d.bags.some(b=>b.mo===r.id&&b.seatId===x.id));focusIds=new Set(list.map(x=>x.id));rememberCam();s.unitId=s.floorId=s.lineId=s.wcId='';render();fitTo(union(list.filter(onShownFloor).map(x=>abs.get(x.id))),{anim:true});}
 // Locate a Seat: scope = its Line (or its Xưởng for a WC outside Line), parents expanded, Seat centred and selected.
 function locateSeat(id){const seat=byId(d.seats,id);if(!seat)return;rememberCam();focusIds=new Set([id]);s.siteId=seat.siteId;s.unitId=seat.unitId;s.floorId=seat.floorId||'';if(s.floorId){s.floorView[seat.unitId]=s.floorId;s.expanded[s.floorId]=true;}s.lineId=seat.lineId||'';s.wcId=seat.lineId?'':seat.wcId;s.expanded[seat.unitId]=true;if(seat.lineId)s.expanded[seat.lineId]=true;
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
  const dragOn=canAssign();$('[data-resource-hint]').textContent=dragOn?'· Kéo nhân sự / máy vào Seat để gán':'· Chỉ xem';
  $('.fm15-resource-content').innerHTML=`<span class="ff-control fm15-resource-search" data-ff-text="search"><input class="ff-input" data-resource-search aria-label="Tìm nguồn lực" placeholder="Tìm mã hoặc tên…" value="${esc(s.resourceSearch||'')}"></span>`+(list.length?`<table><thead><tr>${dragOn?'<th aria-label="Kéo"></th>':''}${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr ${dragOn?`draggable="true" data-drag-res="${machines?'machine':'worker'}:${esc(r.id)}" title="Kéo vào Seat để gán"`:''}>${dragOn?`<td class="fm15-drag-cell">${icon('drag_indicator',16)}</td>`:''}${machines?'':'<td>'+person(r)+'</td>'}${[...(machines?[r.code,r.name]:[]),[r.floorId?floorLabel(r.floorId):'',byId(d.workcenters,r.wcId)?.code].filter(Boolean).join(' · ')||'—',r.seatId?`<button class="fm15-link" data-locate-seat="${esc(r.seatId)}">${esc(byId(d.seats,r.seatId)?.code)}</button>`:'Chưa có Seat',...(tab<2?[r.idleSince,...(tab===0?[r.seatId?'Có Seat':'Chưa có Seat']:[])]:tab===4?[r.grade,r.seatId?seatBags(r.seatId).length:0,'Chưa xác minh']:[])].map(v=>`<td>${v===r.idleSince&&v?SEVAGO_CELL.view({key:'idleSince',type:'datetime'},v):String(v).startsWith('<button')?v:esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="fm15-muted">Không có nguồn lực phù hợp.</p>');}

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
  headerButtons.builder.disabled=!canEdit()||!permitted();headerButtons.builder.title=canEdit()?'Chỉnh sửa vị trí Layout (kéo thả)':'Vai trò hiện tại không có quyền Chỉnh sửa Layout (demo).';
  section.dataset.view=s.view;section.dataset.mode=s.mode;section.dataset.nav=s.navOpen?'open':'closed';
  $('[data-banner=disconnected]').hidden=s.connected||!permitted();
  $('[data-scenario]').value=s.scenario;$('[data-role]').value=s.role;$('[data-role]').disabled=!monitor;$('[data-scenario]').disabled=!monitor;
  ensureExpanded();renderTree();renderScope();renderState();renderFilter();
  renderMap();renderEditBar();
  renderInspector();renderResources();}
 // Scope change (Navigation Panel, breadcrumb, canvas header, Line Card): dependents reset (V1 rule), camera fits the scope.
 function scopeTo(type,id,{anim=true}={}){const r=type==='site'?byId(d.sites,id):byId(type==='unit'?d.units:type==='floor'?d.floors||[]:type==='line'?d.lines:d.workcenters,id);if(!r)return;
  const prevFloor=s.floorId;rememberCam();
  if(type==='site'){if(s.siteId!==id){s.cam=null;focusIds.clear();}s.siteId=id;s.unitId=s.floorId=s.lineId=s.wcId='';}
  else{s.siteId=r.siteId;s.unitId=type==='unit'?id:r.unitId;s.lineId=type==='line'?id:type==='wc'?r.lineId||'':'';s.wcId=type==='wc'?id:'';
   // A multi-floor Xưởng is always viewed one floor at a time: Xưởng scope = its active floor, so Summary = Canvas.
   s.floorId=type==='floor'?id:type==='unit'?activeFloor(id)?.id||'':r.floorId||'';if(s.floorId){s.floorView[s.unitId]=s.floorId;s.expanded[s.floorId]=true;}}
  if(s.selected){const seat=byId(d.seats,s.selected);if(!seat||!scoped(seat))s.selected=null;}
  if(type==='line')s.expanded[id]=true;// Line scope lists its Workcenters in Phạm vi nhà máy
  const saved=(type==='floor'||type==='unit')&&s.floorId&&s.floorId!==prevFloor?s.floorCams[s.floorId]:null;
  render();if(saved){s.cam={...saved};applyCam();}else if(canvas.clientWidth)fitTo(scopeBox(),{anim});}
 // Refresh = re-read the same source (demo fixture). Camera, filters and a still-valid selection are kept; stale token ignored.
 function refresh(){const token=++loadToken,scopeKey=JSON.stringify([s.siteId,s.unitId,s.lineId,s.wcId]);loading=true;renderState();$('[data-fm=refresh]').setAttribute('aria-busy','true');
  setTimeout(()=>{if(token!==loadToken)return;loading=false;$('[data-fm=refresh]').removeAttribute('aria-busy');if(JSON.stringify([s.siteId,s.unitId,s.lineId,s.wcId])!==scopeKey){render();return;}
   if(s.selected&&!byId(d.seats,s.selected))s.selected=null;render();announce('Cập nhật '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}));},350);}

 /* ===== Layout Editor (Chỉnh sửa): drag & drop on the Canvas, snap to grid, alignment guides, Undo / Redo, Hủy / Lưu. =====
    Rules (FSD UC-06): coordinates stay parent-relative (a moved parent carries its children); an object never leaves its
    parent (Seat stays in its WC, WC in its Line / Xưởng, Line in its Xưởng) so the business hierarchy never changes;
    overlapping siblings are highlighted in red and block Lưu; other objects never move. */
 const parentOf=(type,r)=>type==='unit'?null:type==='line'?r.unitId:type==='wc'?r.parent_id:r.wcId;
 function siblings(type,r){if(type==='unit')return d.units.filter(u=>u.siteId===r.siteId&&u.id!==r.id);if(type==='seat')return d.seats.filter(x=>x.wcId===r.wcId&&x.id!==r.id);
  // Floors of one Xưởng share its coordinate space but are separate plans: only objects on the same floor collide / align.
  const p=parentOf(type,r),same=x=>(x.floorId||null)===(r.floorId||null);return [...d.lines.filter(l=>l.unitId===p&&l.id!==r.id&&same(l)),...d.workcenters.filter(w=>w.parent_id===p&&w.id!==r.id&&same(w))];}
 const overlaps=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;
 function invalidIds(){const out=new Set(),groups=new Map();
  for(const [id,o]of OBJ){if(o.r.siteId!==s.siteId)continue;const k=o.type==='unit'?'site':o.type==='seat'?'seat|'+o.r.wcId:'p|'+parentOf(o.type,o.r)+'|'+(o.r.floorId||'');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(id);}
  for(const ids of groups.values())for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)if(overlaps(abs.get(ids[i]),abs.get(ids[j]))){out.add(ids[i]);out.add(ids[j]);}return out;}
 function clampPos(type,r,x,y){if(type==='unit')return [Math.max(0,x),Math.max(0,y)];const po=OBJ.get(parentOf(type,r)),p=po.r,head=HEAD[po.type];
  return [Math.min(Math.max(0,x),Math.max(0,p.w-r.w)),Math.min(Math.max(head,y),Math.max(head,p.h-r.h))];}
 const coordsOf=()=>Object.fromEntries([...OBJ].map(([id,o])=>[id,[o.r.x,o.r.y]]));
 const changedIds=()=>s.edit?[...OBJ].filter(([id,o])=>{const b=s.edit.base[id];return b&&(b[0]!==o.r.x||b[1]!==o.r.y);}).map(([id])=>id):[];
 /* Floor edits (mock data): floor list + floor of each Line / WC outside a Line, kept in the same edit session, undo history and save. */
 const placedInUnit=()=>[...d.lines,...d.workcenters.filter(w=>!w.lineId)];
 const floorState=()=>({floors:(d.floors||[]).map(f=>({...f})),place:Object.fromEntries(placedInUnit().map(r=>[r.id,[r.floorId||null,r.x,r.y]]))});
 function normalizeScope(){const wc=byId(d.workcenters,s.wcId),line=byId(d.lines,s.lineId);s.floorId=wc?wc.floorId||'':line?line.floorId||'':s.unitId?(byId(d.floors,s.floorId)?.unitId===s.unitId?s.floorId:activeFloor(s.unitId)?.id||''):'';
  for(const [u,f]of Object.entries(s.floorView))if(!byId(d.floors,f))delete s.floorView[u];if(s.floorId&&s.unitId)s.floorView[s.unitId]=s.floorId;}
 function setFloorState(st){d.floors=st.floors.map(f=>({...f}));for(const [id,[fid,x,y]]of Object.entries(st.place)){const r=OBJ.get(id)?.r;if(r){r.floorId=fid;r.x=x;r.y=y;}}
  STORE.sync(d);for(const f of d.floors)s.expanded[f.id]??=true;rebuildAbs();normalizeScope();}
 function floorDiff(){if(!s.edit?.floorBase)return 0;const b=s.edit.floorBase,bf=new Map(b.floors.map(f=>[f.id,f]));let n=b.floors.filter(f=>!byId(d.floors,f.id)).length;
  for(const f of d.floors){const o=bf.get(f.id);if(!o||o.name!==f.name||o.order!==f.order||o.code!==f.code)n++;}
  for(const [id,[fid]]of Object.entries(b.place))if((OBJ.get(id)?.r.floorId||null)!==fid)n++;return n;}
 const editCount=()=>changedIds().length+floorDiff();
 const editDirty=()=>editCount()>0;
 const editButtons={floors:SEVAGO_RECORD.button('Quản lý tầng','layers'),undo:SEVAGO_RECORD.button('Hoàn tác','undo'),redo:SEVAGO_RECORD.button('Làm lại','redo'),snap:SEVAGO_RECORD.button('Snap lưới','grid_view'),cancel:SEVAGO_RECORD.button('Hủy',''),save:SEVAGO_RECORD.button('Lưu thay đổi','save',true,{shortcut:'Mod+S'})};
 // Mod+Z is reserved by the Shared Shortcuts standard (“component tự xử lý”): the Canvas editor handles Undo / Redo itself.
 editButtons.undo.dataset.edit='undo';editButtons.undo.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');editButtons.undo.title='Hoàn tác (Ctrl/⌘ + Z)';
 editButtons.redo.dataset.edit='redo';editButtons.redo.setAttribute('aria-keyshortcuts','Control+Shift+Z Meta+Shift+Z Control+Y');editButtons.redo.title='Làm lại (Ctrl/⌘ + Shift + Z)';
 editButtons.snap.dataset.edit='snap';editButtons.snap.title='Bắt dính lưới 8 px';editButtons.cancel.dataset.edit='cancel';editButtons.save.dataset.edit='save';editButtons.floors.dataset.edit='floors';
 function renderEditBar(){const bar=$('.fm15-edit-toolbar');bar.hidden=s.mode!=='builder'||!s.edit;if(bar.hidden)return;
  const host=$('.fm15-edit-actions');if(!host.childElementCount)host.append(editButtons.floors,editButtons.snap,editButtons.undo,editButtons.redo,editButtons.cancel,editButtons.save);
  const n=editCount(),inv=invalidCache.size,o=OBJ.get(s.edit.sel),unit=byId(d.units,s.unitId);
  editButtons.floors.disabled=!unit;editButtons.floors.title=unit?`Thêm, đổi tên, sắp xếp tầng và gán Line theo tầng · ${unit.name}`:'Chọn một Xưởng trong Phạm vi nhà máy để quản lý tầng';
  $('[data-edit-dirty]').textContent=n?`${n} thay đổi chưa lưu`:'Chưa có thay đổi';$('[data-edit-dirty]').classList.toggle('is-dirty',Boolean(n));
  $('[data-edit-sel]').textContent=o?`${TYPE_LABEL[o.type]} ${o.r.code} · x ${Math.round(o.r.x)} · y ${Math.round(o.r.y)}`:'Chọn rồi kéo Xưởng, Line, WC hoặc Seat · phím mũi tên để dịch chuyển';
  const invEl=$('[data-edit-invalid]');invEl.hidden=!inv;invEl.textContent=inv?`${inv} đối tượng chồng lấn`:'';
  editButtons.undo.disabled=!s.edit.undo.length;editButtons.redo.disabled=!s.edit.redo.length;editButtons.snap.setAttribute('aria-pressed',String(s.edit.snap));
  editButtons.save.disabled=!n||Boolean(inv);editButtons.save.title=inv?'Sửa các đối tượng chồng lấn (viền đỏ) trước khi lưu':n?'Lưu Layout (Ctrl/⌘ + S)':'Chưa có thay đổi';}
 function enterEdit(){if(!canEdit()||!permitted())return;s.mode='builder';s.edit={base:coordsOf(),floorBase:floorState(),undo:[],redo:[],sel:null,snap:true};closeInspector(false);filterOpen=false;render();requestAnimationFrame(()=>{if(!s.cam)fitTo(scopeBox());else applyCam();});}
 function restoreBase(){if(!s.edit)return;setFloorState(s.edit.floorBase);for(const [id,[x,y]]of Object.entries(s.edit.base)){const o=OBJ.get(id);if(o){o.r.x=x;o.r.y=y;}}rebuildAbs();}
 function exitEdit(){s.edit=null;s.mode='monitor';render();requestAnimationFrame(()=>applyCam());}
 async function cancelEdit(){if(editDirty()&&!await SEVAGO_MASTER_DIALOG.unsaved({title:'Hủy chỉnh sửa Layout?',message:'Các thay đổi vị trí và cấu hình tầng chưa lưu sẽ bị bỏ và Layout trở về trạng thái trước khi chỉnh sửa.'}))return false;restoreBase();exitEdit();return true;}
 function saveEdit(){if(!s.edit||!editDirty()||invalidCache.size||editButtons.save.getAttribute('aria-busy')==='true')return;const b=editButtons.save;b.disabled=true;b.setAttribute('aria-busy','true');b.lastChild.textContent='Đang lưu…';
  setTimeout(()=>{b.removeAttribute('aria-busy');b.lastChild.textContent='Lưu thay đổi';if(!s.edit)return;if(!STORE.saveLayout(d)){toast('Không lưu được Layout vào bộ nhớ demo của trình duyệt. Thay đổi vẫn được giữ để thử lại.','error');renderEditBar();return;}
   const n=editCount();exitEdit();toast(`Đã lưu Layout (${n} đối tượng) · dữ liệu demo, không ghi Production.`);},300);}
 // Quản lý tầng: SEVAGO_MASTER_DIALOG.config (drawer) — rename / reorder floors, add a floor, move Lines between floors.
 async function manageFloors(){const unit=byId(d.units,s.unitId);if(!s.edit||!unit)return;const fs=floorsOf(unit.id),items=placedInUnit().filter(r=>r.unitId===unit.id).sort((a,b)=>(a.lineId?1:0)-(b.lineId?1:0)||a.code.localeCompare(b.code));
  const NEW='__new__',nextOrder=Math.max(0,...fs.map(f=>f.order))+1,floorOpts=[...fs.map(f=>({value:f.id,label:`${f.code} · ${f.name}`})),{value:NEW,label:'Tầng mới (mục Thêm tầng)'}];
  const sections=[];
  if(fs.length)sections.push({title:'Danh sách tầng',description:'Đổi tên và thứ tự hiển thị. Thứ tự quyết định vị trí trong Phạm vi nhà máy và dropdown chuyển tầng.',fields:fs.flatMap((f,i)=>[{key:'n_'+i,label:`Tên tầng · ${f.code}`,type:'text',required:true,maxLength:60},{key:'o_'+i,label:'Thứ tự hiển thị',type:'integer',required:true}])});
  else sections.push({title:'Phân tầng cho Xưởng',description:`${unit.name} chưa phân tầng. Toàn bộ Line / Workcenter hiện có sẽ thuộc tầng gốc dưới đây.`,fields:[{key:'base_code',label:'Mã tầng gốc',type:'text',required:true,maxLength:12},{key:'base_name',label:'Tên tầng gốc',type:'text',required:true,maxLength:60}]});
  sections.push({title:'Thêm tầng',description:'Để trống nếu không thêm tầng. Tầng mới có Canvas và Layout riêng.',fields:[{key:'new_code',label:'Mã tầng',type:'text',maxLength:12,placeholder:fs.length?'VD: F'+fs.length:'VD: F1'},{key:'new_name',label:'Tên tầng',type:'text',maxLength:60,placeholder:fs.length?`VD: Lầu ${fs.length}`:'VD: Lầu 1'},{key:'new_order',label:'Thứ tự hiển thị',type:'integer'}]});
  if(fs.length&&items.length)sections.push({title:'Line theo tầng',description:'Line chuyển tầng được đặt xuống cuối sơ đồ của tầng đích; kiểm tra chồng lấn trước khi lưu.',fields:items.map((r,i)=>({key:'l_'+i,label:r.lineId?`${r.code} · ${r.name}`:`${r.code} · ${r.name} (Ngoài Line)`,type:'select',required:true,options:floorOpts}))});
  const values={new_order:fs.length?nextOrder:2,base_code:'F0',base_name:'Tầng trệt'};fs.forEach((f,i)=>{values['n_'+i]=f.name;values['o_'+i]=f.order;});items.forEach((r,i)=>{values['l_'+i]=r.floorId||fs[0]?.id||'';});
  /* SEVAGO_MASTER_DIALOG.config / form with several sections hands every section the full `values`, so a later section overwrites
     edits made in an earlier one (shared Draft defect, reported — not patched from a module). Same DR-04 drawer via the public
     SEVAGO_MASTER_DIALOG.open + one SEVAGO_FORM_FIELDS.form per section that owns only its own keys. */
  const forms=[],read=()=>Object.assign({},...forms.map(f=>f.getValue()));let baseline='';
  const onSave=v=>{const nk=f=>'n_'+fs.indexOf(f),ok=f=>'o_'+fs.indexOf(f),lk=r=>'l_'+items.indexOf(r),err={},code=x=>String(x||'').trim(),name=x=>String(x||'').trim(),int=x=>Number.isInteger(Number(x))&&Number(x)>=1&&String(x).trim()!=='';
    const nc=code(v.new_code),nn=name(v.new_name),adding=Boolean(nc||nn),codes=new Set(fs.map(f=>f.code.toUpperCase()));if(!fs.length)codes.add(code(v.base_code).toUpperCase());
    if(!fs.length&&!/^[A-Za-z0-9_-]{1,12}$/.test(code(v.base_code)))err.base_code='Mã tầng chỉ gồm chữ, số, - hoặc _ (tối đa 12 ký tự).';
    if(adding){if(!nc)err.new_code='Nhập mã tầng mới.';else if(!/^[A-Za-z0-9_-]{1,12}$/.test(nc))err.new_code='Mã tầng chỉ gồm chữ, số, - hoặc _ (tối đa 12 ký tự).';else if(codes.has(nc.toUpperCase()))err.new_code='Mã tầng đã tồn tại trong Xưởng.';
     if(!nn)err.new_name='Nhập tên tầng mới.';if(!int(v.new_order))err.new_order='Thứ tự là số nguyên ≥ 1.';}
    for(const f of fs)if(!int(v[ok(f)]))err[ok(f)]='Thứ tự là số nguyên ≥ 1.';
    const orders=[...fs.map(f=>[ok(f),Number(v[ok(f)])]),...(adding?[['new_order',Number(v.new_order)]]:[])];for(const [k,o]of orders)if(orders.filter(x=>x[1]===o).length>1&&!err[k])err[k]='Thứ tự hiển thị bị trùng.';
    if(!adding&&items.some(r=>v[lk(r)]===NEW))for(const r of items)if(v[lk(r)]===NEW)err[lk(r)]='Nhập Mã / Tên tầng ở mục Thêm tầng trước khi chọn tầng mới.';
    if(!adding&&!fs.length)err.new_code='Nhập tầng thứ hai để phân tầng Xưởng (một tầng không cần cấp điều hướng Floor).';
    if(Object.keys(err).length)return Promise.reject({message:'Kiểm tra các trường được đánh dấu.',fields:err});
    const before=floorState(),mk=c=>{const stem=`fl-${unit.id.replace(/^u-/,'').toLowerCase()}-${c.toLowerCase()}`;let id=stem,i=2;while(byId(d.floors,id))id=`${stem}-${i++}`;return {id,siteId:unit.siteId,unitId:unit.id,code:c,x:0,y:0,w:unit.w,h:unit.h};};
    const next=before.floors.map(f=>f.unitId!==unit.id?f:{...f,name:name(v[nk(fs.find(x=>x.id===f.id))]),order:Number(v[ok(fs.find(x=>x.id===f.id))])});let base=null,added=null;
    if(!fs.length){base={...mk(code(v.base_code)),name:name(v.base_name),order:1};next.push(base);}
    if(adding){added={...mk(nc),name:nn,order:Number(v.new_order)};next.push(added);}
    const place=JSON.parse(JSON.stringify(before.place)),bottom=fid=>Math.max(HEAD.unit,...items.filter(r=>place[r.id][0]===fid).map(r=>place[r.id][2]+r.h+16));
    for(const r of items){const want=fs.length?(v[lk(r)]===NEW?added.id:v[lk(r)]):base.id;if(place[r.id][0]===want)continue;const y=bottom(want);place[r.id]=[want,place[r.id][1],y+r.h<=unit.h?y:place[r.id][2]];}
    const after={floors:next,place};if(JSON.stringify(after)===JSON.stringify(before))return true;
    rememberCam();setFloorState(after);s.edit.undo.push({kind:'floors',before,after});s.edit.redo=[];s.edit.sel=null;
    if(added&&!fs.length)s.floorId=base.id;normalizeScope();render();fitTo(scopeBox());
    toast(added?`Đã thêm ${added.name} (${added.code}) vào ${unit.name} · nhấn Lưu thay đổi để giữ Layout.`:'Đã cập nhật cấu hình tầng · nhấn Lưu thay đổi để giữ Layout.');return true;};
  await SEVAGO_MASTER_DIALOG.open({kind:'config',presentation:'drawer',size:'M',title:`Quản lý tầng · ${unit.name}`,description:'Dữ liệu demo (mock) — Floor chưa có trong API. Thay đổi chỉ áp dụng khi Lưu thay đổi Layout.',focus:'body',
   isDirty:()=>Boolean(baseline)&&JSON.stringify(read())!==baseline,
   render(body){for(const g of sections){const sec=document.createElement('section');sec.className='smd-section';sec.innerHTML=`<h3 class="smd-section-title">${esc(g.title)}</h3>${g.description?`<p class="sr-help">${esc(g.description)}</p>`:''}<div class="smd-form"></div>`;body.append(sec);
     const keys=new Set(g.fields.map(f=>f.key));forms.push(SEVAGO_FORM_FIELDS.form({element:sec.querySelector('.smd-form'),fields:g.fields,values:Object.fromEntries(Object.entries(values).filter(([k])=>keys.has(k)))}));}
    baseline=JSON.stringify(read());return {destroy(){forms.forEach(f=>f.destroy());},focus(){forms[0]?.focus();}};},
   actions:[{id:'cancel',label:'Hủy',close:true},{id:'save',label:'Áp dụng',kind:'primary',shortcut:'Mod+Enter',busyLabel:'Đang áp dụng…',
    validate(ctl){for(const f of forms)for(const k of Object.keys(f.getValue()))f.field(k)?.update({error:''});let bad=null;for(const f of forms)if(!f.validate({show:true})&&!bad)bad=f;if(bad){ctl.setError('Kiểm tra các trường được đánh dấu.');bad.focus();return false;}ctl.setError('');return true;},
    async run(){try{return await onSave(read());}catch(err){for(const [k,m]of Object.entries(err?.fields||{}))for(const f of forms)f.field(k)?.update({error:m});throw err;}}}]}).result;}
 function move(id,x,y){const o=OBJ.get(id);if(!o)return false;const [nx,ny]=clampPos(o.type,o.r,x,y),from={x:o.r.x,y:o.r.y};if(from.x===nx&&from.y===ny)return false;o.r.x=nx;o.r.y=ny;rebuildAbs();s.edit.undo.push({id,from,to:{x:nx,y:ny}});s.edit.redo=[];return true;}
 function history(dir){const e=s.edit;if(!e)return;const step=(dir<0?e.undo:e.redo).pop();if(!step)return;
  if(step.kind==='floors'){rememberCam();setFloorState(dir<0?step.before:step.after);(dir<0?e.redo:e.undo).push(step);e.sel=null;render();if(s.floorCams[s.floorId]){s.cam={...s.floorCams[s.floorId]};applyCam();}else fitTo(scopeBox());return;}const o=OBJ.get(step.id),p=dir<0?step.from:step.to;o.r.x=p.x;o.r.y=p.y;rebuildAbs();(dir<0?e.redo:e.undo).push(step);e.sel=step.id;renderMap();renderEditBar();}
 const nodeOf=id=>world.querySelector(`.fm15-seat[data-seat="${CSS.escape(id)}"],.fm15-z[data-unit="${CSS.escape(id)}"],.fm15-z[data-line="${CSS.escape(id)}"],.fm15-z[data-wc="${CSS.escape(id)}"]`);
 function selectEdit(id){if(!s.edit||!OBJ.has(id))return;s.edit.sel=id;$$('.is-edit-sel').forEach(n=>n.classList.remove('is-edit-sel'));nodeOf(id)?.classList.add('is-edit-sel');renderEditBar();}
 // During a drag only positions change: zones and Seats are re-positioned from the rebuilt absolute boxes (no re-render).
 function positionNodes(){for(const n of world.querySelectorAll('.fm15-z,.fm15-seat')){const id=n.dataset.seat||n.dataset.unit||n.dataset.line||n.dataset.wc,b=abs.get(id);if(b){n.style.left=b.x+'px';n.style.top=b.y+'px';}}}
 function drawGuides(lines){const host=world.querySelector('.fm15-guides');if(host)host.innerHTML=lines.map(g=>g.v?`<i class="is-v" style="left:${g.at}px;top:${g.a}px;height:${g.b-g.a}px"></i>`:`<i class="is-h" style="top:${g.at}px;left:${g.a}px;width:${g.b-g.a}px"></i>`).join('');}
 // Alignment: edges and centres of the dragged box vs its siblings (threshold 6 screen px). A match snaps and shows a guide.
 function align(o,b){const th=6/(s.cam?.z||1);let bx=null,by=null;
  for(const sib of siblings(o.type,o.r)){const t=abs.get(sib.id);
   for(const [a,ta]of [[b.x,t.x],[b.x,t.x+t.w],[b.x+b.w,t.x+t.w],[b.x+b.w,t.x],[b.x+b.w/2,t.x+t.w/2]]){const dd=ta-a;if(Math.abs(dd)<=th&&(!bx||Math.abs(dd)<Math.abs(bx.d)))bx={d:dd,at:ta,t};}
   for(const [a,ta]of [[b.y,t.y],[b.y,t.y+t.h],[b.y+b.h,t.y+t.h],[b.y+b.h,t.y],[b.y+b.h/2,t.y+t.h/2]]){const dd=ta-a;if(Math.abs(dd)<=th&&(!by||Math.abs(dd)<Math.abs(by.d)))by={d:dd,at:ta,t};}}
  return {bx,by};}
 let objDrag=null;
 function dragObject(e){const g=objDrag,o=g.o,z=s.cam.z;let x=g.from.x+(e.clientX-g.x)/z,y=g.from.y+(e.clientY-g.y)/z;
  if(s.edit.snap){x=Math.round(x/GRID)*GRID;y=Math.round(y/GRID)*GRID;}
  const pb=o.type==='unit'?{x:0,y:0}:abs.get(parentOf(o.type,o.r));
  const {bx,by}=align(o,{x:pb.x+x,y:pb.y+y,w:o.r.w,h:o.r.h});if(bx)x+=bx.d;if(by)y+=by.d;
  [x,y]=clampPos(o.type,o.r,Math.round(x),Math.round(y));o.r.x=x;o.r.y=y;rebuildAbs();positionNodes();
  const b=abs.get(o.r.id),guides=[],near=(v,at)=>Math.abs(v-at)<1;
  if(bx&&[b.x,b.x+b.w/2,b.x+b.w].some(v=>near(v,bx.at)))guides.push({v:true,at:bx.at,a:Math.min(b.y,bx.t.y)-8,b:Math.max(b.y+b.h,bx.t.y+bx.t.h)+8});
  if(by&&[b.y,b.y+b.h/2,b.y+b.h].some(v=>near(v,by.at)))guides.push({v:false,at:by.at,a:Math.min(b.x,by.t.x)-8,b:Math.max(b.x+b.w,by.t.x+by.t.w)+8});
  g.guides=guides.length;drawGuides(guides);renderEditBar();}
 function endObjectDrag(){const g=objDrag;objDrag=null;canvas.classList.remove('is-dragging-object');drawGuides([]);if(!g?.moved)return;
  blockClick=true;setTimeout(()=>{blockClick=false;},0);const r=g.o.r;if(r.x!==g.from.x||r.y!==g.from.y){s.edit.undo.push({id:r.id,from:g.from,to:{x:r.x,y:r.y}});s.edit.redo=[];}renderMap();renderEditBar();}
 // Keyboard alternative to dragging: arrows move the selected object by one grid step (Shift = 5 steps).
 function nudge(e){const map={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},v=map[e.key];if(!v||!s.edit?.sel)return false;const o=OBJ.get(s.edit.sel),k=GRID*(e.shiftKey?5:1);
  e.preventDefault();if(move(o.r.id,o.r.x+v[0]*k,o.r.y+v[1]*k)){renderMap();renderEditBar();const n=nodeOf(o.r.id);(o.type==='seat'?n:n?.querySelector('.fm15-z-head'))?.focus({preventScroll:true});}return true;}
 // Leaving the page with unsaved Layout changes: in-app navigation asks first (Master Dialog unsaved); reload / close uses beforeunload.
 let leaveBypass=false;
 const leaveGuard=async e=>{if(!active||leaveBypass||s.mode!=='builder'||!editDirty())return;const t=e.target.closest?.('a[href],[data-sidebar-page],[data-module-id],[data-app-id]');if(!t||section.contains(t)||t.contains(section)||t.closest('dialog,.sevago-modal-portal'))return;
  e.preventDefault();e.stopImmediatePropagation();if(await SEVAGO_MASTER_DIALOG.unsaved({title:'Rời trang khi chưa lưu Layout?',message:'Các thay đổi vị trí và cấu hình tầng chưa lưu sẽ bị bỏ và Layout trở về trạng thái trước khi chỉnh sửa.'})){restoreBase();s.edit=null;s.mode='monitor';render();leaveBypass=true;try{t.click();}finally{leaveBypass=false;}}};
 const beforeUnload=e=>{if(active&&s.mode==='builder'&&editDirty()){e.preventDefault();e.returnValue='';}};
 document.addEventListener('click',leaveGuard,true);window.addEventListener('beforeunload',beforeUnload);

 /* ===== Resource Assignment (FSD UC-05, demo only) =====
    HUMAN_ONLY Seat: Worker 1:1, no machine. HUMAN_MACHINE Seat: machine only (one Seat per machine in the factory);
    its worker is the run-time overlay and is not assigned on the Layout. A worker leaves a Seat according to the Bag table
    of UC-05; a machine is removed / replaced only when every Bag at the Seat is OUT. Permission: SEAT_ASSIGN_RESOURCE
    (demo role “Quản lý Layout”). Every change asks for confirmation and is stored only in the demo localStorage store. */
 const toast=(text,type='success')=>SEVAGO_TOAST.show(text,{type,owner:section});
 const canAssign=()=>s.role==='manager'&&permitted()&&s.mode==='monitor';
 const nonOut=seatId=>seatBags(seatId).filter(b=>b.status!=='OUT');
 const H_BLOCK=['ON','SETUP','PAUSE','PENDING','OFF','PLUGIN'],M_BLOCK=['ON','SETUP'];
 function leaveRule(w){const seat=byId(d.seats,w?.seatId);if(!seat)return {ok:true,seat:null,carry:[],custody:[]};const bags=nonOut(seat.id),block=bags.find(b=>(seat.executionMode==='HUMAN_ONLY'?H_BLOCK:M_BLOCK).includes(b.status));
  if(block)return {ok:false,seat,reason:`Đang thực hiện Bag ${block.code} (${block.status}) tại ${seat.code}`,carry:[],custody:[]};
  const carry=bags.filter(b=>b.status==='IN');return {ok:true,seat,carry,custody:bags.filter(b=>b.status!=='IN'),sameWC:carry.length?seat.wcId:null};}
 function unassignRule(w){const r=leaveRule(w);if(r.ok&&r.carry.length)return {...r,ok:false,reason:`Còn Bag IN ${r.carry[0].code} tại ${r.seat.code}: chỉ điều chuyển trong cùng WC (Bag đi theo)`};return r;}
 function workerFit(w,t){if(!w||!t)return 'Không hợp lệ';if(t.executionMode!=='HUMAN_ONLY')return 'Seat người & máy: nhân sự theo phiên chạy máy, không gán trên Layout (FSD UC-05)';if(t.configurationStatus!=='ACTIVE')return 'Seat chưa ACTIVE';if(w.absent)return 'Nhân viên vắng mặt';if(w.seatId===t.id)return 'Đang ở Seat này';
  const r=leaveRule(w);if(!r.ok)return r.reason;if(r.sameWC&&r.sameWC!==t.wcId)return `Còn Bag IN tại ${r.seat.code}: chỉ chuyển trong cùng WC`;
  const occ=worker(t);if(occ&&occ.id!==w.id){const u=unassignRule(occ);if(!u.ok)return `Seat đang có ${occ.code}: ${u.reason}`;}return '';}
 function machineFit(m,t){if(!m||!t)return 'Không hợp lệ';if(t.executionMode!=='HUMAN_MACHINE')return 'Seat thao tác thủ công: không gán máy (FSD UC-05)';if(t.configurationStatus!=='ACTIVE')return 'Seat chưa ACTIVE';if(m.assetStatus!=='ACTIVE')return 'Máy không ở trạng thái ACTIVE';if(m.seatId===t.id)return 'Đang ở Seat này';
  if(m.seatId&&nonOut(m.seatId).length)return `Máy đang ở ${byId(d.seats,m.seatId)?.code} còn Bag chưa OUT`;const cur=machine(t);if(cur&&cur.id!==m.id&&nonOut(t.id).length)return 'Seat còn Bag chưa OUT: chưa thay máy';return '';}
 const fitOf=(res,t)=>res.type==='worker'?workerFit(byId(d.workers,res.id),t):machineFit(byId(d.machines,res.id),t);
 const locLabel=r=>{const seat=byId(d.seats,r.seatId);return seat?[seat.floorId?floorLabel(seat.floorId):'',seat.code,byId(d.workcenters,seat.wcId)?.code].filter(Boolean).join(' · '):'Chưa gán Seat';};
 function workerState(w){if(w.absent)return {label:'Vắng mặt',tone:'red'};if(w.seatId&&nonOut(w.seatId).some(b=>['ON','SETUP'].includes(b.status)))return {label:'Đang thực hiện Bag',tone:'blue'};return w.resourceStatus==='AVAILABLE'?{label:'Rảnh',tone:'green'}:{label:'Đang làm việc',tone:'neutral'};}
 const machineState=m=>m.resourceStatus==='AVAILABLE'?{label:'Sẵn sàng',tone:'green'}:{label:'Đang chạy',tone:'blue'};
 const personHtml=w=>SEVAGO_CELL.view({key:'worker',type:'person'},{employeeId:w.code,fullName:w.name});
 const chipHtml=st=>`<span class="cell-chip ${st.tone}">${esc(st.label)}</span>`;
 function afterAssign(message){STORE.sync(d);if(!STORE.saveResources(d))toast('Không lưu được vào bộ nhớ demo của trình duyệt.','error');render();toast(message+' · dữ liệu demo, không ghi Production.');}
 async function pickWorker(t,title){const items=d.workers.filter(w=>w.siteId===t.siteId).map(w=>{const st=workerState(w);return {id:w.id,code:w.code,name:w.name,grade:w.grade,loc:locLabel(w),unit:byId(d.units,w.unitId)?.name||'—',stateLabel:st.label,tone:st.tone,reason:workerFit(w,t),rank:(w.seatId?2:0)+(w.wcId===t.wcId?-1:0)};})
   .sort((a,b)=>Number(Boolean(a.reason))-Number(Boolean(b.reason))||a.rank-b.rank||a.code.localeCompare(b.code));
  const r=await SEVAGO_SELECTION_DIALOG.select({entityType:'employee',selectionMode:'single',title,dataSource:items,searchFields:['code','name'],placeholder:'Tìm MSNV, họ tên…',getMeta:x=>[x.grade,'Vị trí: '+x.loc],getStatus:x=>({label:x.stateLabel,tone:x.tone}),isItemDisabled:x=>x.reason||false,
   filters:[{key:'stateLabel',label:'Trạng thái',options:'auto'},{key:'unit',label:'Xưởng',options:'auto'}],confirmLabel:'Chọn nhân viên'});return r?.items?.[0]?byId(d.workers,r.items[0].id):null;}
 async function pickMachine(t,title){const items=d.machines.filter(m=>m.siteId===t.siteId).map(m=>{const st=machineState(m);return {id:m.id,code:m.code,name:m.name,group:m.group,loc:locLabel(m),stateLabel:st.label,tone:st.tone,reason:machineFit(m,t)};})
   .sort((a,b)=>Number(Boolean(a.reason))-Number(Boolean(b.reason))||Number(a.loc!=='Chưa gán Seat')-Number(b.loc!=='Chưa gán Seat')||a.code.localeCompare(b.code));
  const r=await SEVAGO_SELECTION_DIALOG.select({entityType:'entity',selectionMode:'single',title,noun:'máy',dataSource:items,searchFields:['code','name','group'],placeholder:'Tìm mã tài sản, tên máy…',getMeta:x=>[x.group,'Vị trí: '+x.loc],getStatus:x=>({label:x.stateLabel,tone:x.tone}),isItemDisabled:x=>x.reason||false,
   filters:[{key:'group',label:'Nhóm máy',options:'auto'},{key:'stateLabel',label:'Trạng thái máy',options:'auto'}],confirmLabel:'Chọn máy'});return r?.items?.[0]?byId(d.machines,r.items[0].id):null;}
 async function pickSeat(w,title){const items=d.seats.filter(x=>x.siteId===w.siteId&&x.executionMode==='HUMAN_ONLY'&&x.id!==w.seatId).map(x=>{const occ=worker(x),wc=byId(d.workcenters,x.wcId);return {id:x.id,code:x.code,name:x.name,wc:wc?.code||'',line:[x.floorId?floorLabel(x.floorId):'',byId(d.lines,x.lineId)?.code||'Ngoài Line'].filter(Boolean).join(' · '),occ:occ?`Đang có ${occ.code}`:'Trống',reason:workerFit(w,x),same:x.wcId===w.wcId};})
   .sort((a,b)=>Number(Boolean(a.reason))-Number(Boolean(b.reason))||Number(b.same)-Number(a.same)||Number(a.occ!=='Trống')-Number(b.occ!=='Trống')||a.code.localeCompare(b.code));
  const r=await SEVAGO_SELECTION_DIALOG.select({entityType:'entity',selectionMode:'single',title,noun:'Seat',dataSource:items,searchFields:['code','name','wc'],placeholder:'Tìm mã Seat, WC…',getMeta:x=>[x.line+' · '+x.wc,x.occ],isItemDisabled:x=>x.reason||false,filters:[{key:'line',label:'Line',options:'auto'},{key:'occ',label:'Tình trạng',options:'auto'}],confirmLabel:'Chọn Seat'});
  return r?.items?.[0]?byId(d.seats,r.items[0].id):null;}
 async function placeWorker(w,t,kind){const reason=workerFit(w,t);if(reason){toast(reason,'warning');return false;}const from=byId(d.seats,w.seatId),occ=worker(t),r=leaveRule(w),wc=byId(d.workcenters,t.wcId);
  kind=kind||(occ?'Thay đổi nhân sự':from?'Điều chuyển nhân sự':'Gán nhân sự');const notes=[];
  if(occ&&occ.id!==w.id)notes.push(`${occ.code} · ${occ.name} rời ${t.code} → Chưa gán Seat`);if(from)notes.push(`${from.code} sẽ không còn nhân sự`);
  if(r.carry.length)notes.push(`Bag IN đi cùng nhân sự sang ${t.code}: ${r.carry.map(b=>b.code).join(', ')}`);if(r.custody.length)notes.push(`Bag ở lại Seat máy ${from.code} (máy giữ hàng): ${r.custody.map(b=>`${b.code} (${b.status})`).join(', ')}`);
  const ok=await SEVAGO_MASTER_DIALOG.confirm({title:kind+'?',message:'Kiểm tra thông tin trước khi xác nhận. Dữ liệu demo, không ghi Production.',summary:[{label:'Nhân viên',html:personHtml(w)},{label:'Bậc nghề',value:w.grade},{label:'Trạng thái làm việc',html:chipHtml(workerState(w))},{label:'Vị trí hiện tại',value:locLabel(w)},{label:'Seat đích',value:[t.floorId?floorLabel(t.floorId):'',t.code,wc?.code,wc?.name].filter(Boolean).join(' · ')}],items:notes.length?notes:undefined,confirmLabel:kind});
  if(!ok)return false;if(occ&&occ.id!==w.id)occ.seatId=null;for(const b of r.carry)for(const x of [b,...children(b.id)])x.seatId=t.id;w.seatId=t.id;s.selected=t.id;afterAssign(`${kind}: ${w.code} → ${t.code}`);return true;}
 async function unassignWorker(seat){const w=worker(seat);if(!w)return;const u=unassignRule(w);if(!u.ok){toast(u.reason,'warning');return;}
  const ok=await SEVAGO_MASTER_DIALOG.confirm({title:'Bỏ gán nhân sự?',message:`${w.code} · ${w.name} sẽ rời ${seat.code} và chuyển sang danh sách “Công nhân chưa gán Seat”.`,summary:[{label:'Nhân viên',html:personHtml(w)},{label:'Seat',value:seat.code}],items:u.custody?.length?[`Bag ở lại Seat (máy giữ hàng): ${u.custody.map(b=>b.code).join(', ')}`]:undefined,confirmLabel:'Bỏ gán',danger:true});
  if(!ok)return;w.seatId=null;afterAssign(`Đã bỏ gán ${w.code} khỏi ${seat.code}`);}
 async function placeMachine(m,t){const reason=machineFit(m,t);if(reason){toast(reason,'warning');return false;}const from=byId(d.seats,m.seatId),cur=machine(t),kind=cur?'Thay đổi máy':from?'Chuyển máy':'Gán máy',notes=[];
  if(cur&&cur.id!==m.id)notes.push(`${cur.code} · ${cur.name} rời ${t.code} → Chưa gán Seat`);if(from)notes.push(`${from.code} sẽ không còn máy (mỗi máy chỉ thuộc 1 Seat)`);
  const ok=await SEVAGO_MASTER_DIALOG.confirm({title:kind+'?',message:'Dữ liệu demo, không ghi Production.',summary:[{label:'Máy',value:`${m.code} · ${m.name}`},{label:'Nhóm máy',value:m.group},{label:'Trạng thái máy',html:chipHtml(machineState(m))},{label:'Vị trí hiện tại',value:locLabel(m)},{label:'Seat đích',value:t.code}],items:notes.length?notes:undefined,confirmLabel:kind});
  if(!ok)return false;if(cur&&cur.id!==m.id)cur.seatId=null;m.seatId=t.id;s.selected=t.id;afterAssign(`${kind}: ${m.code} → ${t.code}`);return true;}
 async function unassignMachine(seat){const m=machine(seat);if(!m)return;if(nonOut(seat.id).length){toast('Máy chỉ gỡ khi mọi Bag tại Seat đã OUT.','warning');return;}
  const ok=await SEVAGO_MASTER_DIALOG.confirm({title:'Bỏ gán máy?',message:`${m.code} · ${m.name} sẽ rời ${seat.code} và chuyển sang danh sách “Máy chưa gán Seat”.`,confirmLabel:'Bỏ gán máy',danger:true});if(!ok)return;m.seatId=null;afterAssign(`Đã bỏ gán ${m.code} khỏi ${seat.code}`);}
 function viewWorker(w){const seat=byId(d.seats,w.seatId);SEVAGO_MASTER_DIALOG.detail({title:'Thông tin nhân sự',size:'M',record:{...w},sections:[{fields:[{key:'person',label:'Nhân viên',span:2,render:()=>personHtml(w)},{key:'code',label:'MSNV'},{key:'name',label:'Họ tên'},{key:'grade',label:'Bậc nghề'},{key:'state',label:'Trạng thái làm việc',render:()=>chipHtml(workerState(w))},{key:'loc',label:'Vị trí hiện tại',render:()=>esc(locLabel(w))},{key:'mode',label:'Hình thức',render:()=>seat?.executionMode==='HUMAN_MACHINE'?'Theo phiên chạy máy (overlay)':seat?'Gán Seat thao tác thủ công':'—'},{key:'fit',label:'Workcenter phù hợp',render:()=>'Chưa có dữ liệu'}]}]});}
 function viewMachine(m){SEVAGO_MASTER_DIALOG.detail({title:'Thông tin máy',size:'M',record:{...m},sections:[{fields:[{key:'code',label:'Mã tài sản'},{key:'name',label:'Tên máy'},{key:'group',label:'Nhóm máy'},{key:'state',label:'Trạng thái máy',render:()=>chipHtml(machineState(m))},{key:'assetStatus',label:'Trạng thái tài sản'},{key:'loc',label:'Vị trí hiện tại',render:()=>esc(locLabel(m))},{key:'hoursLabel',label:'Số giờ / ngày'}]}]});}
 async function runAssign(act,seat){const w=worker(seat),m=machine(seat);
  switch(act){case'worker-assign':{const x=await pickWorker(seat,`Gán nhân sự · ${seat.code}`);if(x)await placeWorker(x,seat,'Gán nhân sự');break;}
   case'worker-change':{const x=await pickWorker(seat,`Thay đổi nhân sự · ${seat.code}`);if(x)await placeWorker(x,seat,'Thay đổi nhân sự');break;}
   case'worker-transfer':{const t=await pickSeat(w,`Điều chuyển ${w.code} · ${w.name}`);if(t)await placeWorker(w,t,'Điều chuyển nhân sự');break;}
   case'worker-unassign':await unassignWorker(seat);break;case'worker-view':viewWorker(w);break;
   case'machine-assign':case'machine-change':{const x=await pickMachine(seat,`${act==='machine-assign'?'Gán máy':'Thay đổi máy'} · ${seat.code}`);if(x)await placeMachine(x,seat);break;}
   case'machine-unassign':await unassignMachine(seat);break;case'machine-view':viewMachine(m);break;}}
 // Seat resource cards in the inspector: actions by Seat mode, state and permission; blocked actions stay visible with the reason.
 function actionBtn(act,label,iconName,{primary=false,reason=''}={}){const b=SEVAGO_RECORD.button(label,iconName,primary);b.dataset.assign=act;b.classList.add('fm15-res-btn');if(reason){b.disabled=true;b.title=reason;}return b.outerHTML;}
 function resourceCards(seat){const w=worker(seat),m=machine(seat),H=seat.executionMode==='HUMAN_ONLY',can=canAssign();let wk='',mc='';
  if(w){const leave=leaveRule(w),un=unassignRule(w),st=workerState(w);
   wk=`<div class="fm15-res-person">${personHtml(w)}${chipHtml(st)}</div><p class="fm15-res-meta">${esc(w.grade)}${H?'':' · Theo phiên chạy máy'}</p><div class="fm15-res-actions">${actionBtn('worker-view','Xem thông tin','info')}${H&&can?actionBtn('worker-change','Thay đổi','swap_horiz',{reason:un.ok?'':un.reason})+actionBtn('worker-transfer','Điều chuyển','transfer',{reason:leave.ok?'':leave.reason})+actionBtn('worker-unassign','Bỏ gán','user_minus',{reason:un.ok?'':un.reason}):''}</div>${H&&can&&(!leave.ok||!un.ok)?`<p class="fm15-res-note">${icon('info',14)}<span>${esc((!leave.ok?leave:un).reason)}</span></p>`:''}${H?'':`<p class="fm15-res-note">${icon('info',14)}<span>Seat người & máy: nhân sự hiển thị theo phiên chạy máy, không gán trên Layout (FSD UC-05).</span></p>`}`;}
  else wk=`<p class="fm15-muted">${H?'Chưa có nhân sự.':'Chưa có phiên chạy máy.'}</p>${H&&can?`<div class="fm15-res-actions">${actionBtn('worker-assign','Gán nhân sự','user_plus',{primary:true})}</div>`:''}${H?'':`<p class="fm15-res-note">${icon('info',14)}<span>Seat người & máy: nhân sự hiển thị theo phiên chạy máy, không gán trên Layout (FSD UC-05).</span></p>`}`;
  if(!H){if(m){const block=nonOut(seat.id).length?'Máy chỉ gỡ / thay khi mọi Bag tại Seat đã OUT':'';mc=`<div class="fm15-res-person"><span class="fm15-res-mc">${icon('machine',16)}<span class="fm15-clip"><b>${esc(m.code)}</b> · ${esc(m.name)}</span></span>${chipHtml(machineState(m))}</div><p class="fm15-res-meta">${esc(m.group)} · Tài sản ${esc(m.assetStatus)}</p><div class="fm15-res-actions">${actionBtn('machine-view','Xem thông tin máy','info')}${can?actionBtn('machine-change','Thay đổi máy','swap_horiz',{reason:block})+actionBtn('machine-unassign','Bỏ gán máy','close',{reason:block}):''}</div>${can&&block?`<p class="fm15-res-note">${icon('info',14)}<span>${block}</span></p>`:''}`;}
   else mc=`<p class="fm15-muted">Chưa gán máy.</p>${can?`<div class="fm15-res-actions">${actionBtn('machine-assign','Gán máy','add',{primary:true})}</div>`:''}`;}
  return `<div class="fm15-insp-res"><section class="fm15-res-card" data-res="worker"><h4>Nhân sự</h4>${wk}</section>${H?'':`<section class="fm15-res-card" data-res="machine"><h4>Máy</h4>${mc}</section>`}</div>`;}
 // Resource-first: drag a worker / machine row of the Nguồn lực panel onto a Seat; eligible Seats are highlighted, the drop asks for confirmation.
 let dragRes=null,dropOver=null;// dropOver: last Seat under the pointer; an ineligible one explains the refusal when the drag ends
 function markDrop(on){canvas.classList.toggle('is-dropping',on);for(const n of world.querySelectorAll('.fm15-seat')){const ok=on&&!fitOf(dragRes,byId(d.seats,n.dataset.seat));n.classList.toggle('is-drop-ok',Boolean(on&&ok));n.classList.toggle('is-drop-no',Boolean(on&&!ok));n.classList.remove('is-drop-over');}}
 function resetDemo(){const fresh=SEVAGO_FACTORY_DEMO_V15(),by=new Map([...fresh.units,...fresh.lines,...fresh.workcenters,...fresh.seats].map(r=>[r.id,r]));for(const [id,o]of OBJ){const f=by.get(id);if(f){o.r.x=f.x;o.r.y=f.y;}}
  for(const key of ['workers','machines','bags']){const map=new Map(fresh[key].map(r=>[r.id,r.seatId]));for(const r of d[key])if(map.has(r.id))r.seatId=map.get(r.id);}
  STORE.reset();STORE.sync(d);rebuildAbs();s.edit=null;s.mode='monitor';render();toast('Đã đặt lại dữ liệu demo Layout Nhà máy.','info');}

 /* Events. */
 section.addEventListener('click',e=>{const b=e.target.closest('button,[data-fm=close-inspector]');if(!b||!section.contains(b))return;
  if(b.closest('.fm15-canvas')&&blockClick)return;
  if(s.mode==='builder'&&s.edit&&b.closest('.fm15-canvas')&&(b.dataset.seat||b.dataset.focus)){selectEdit(b.dataset.seat||b.dataset.target);return;}
  if(b.dataset.edit){({undo:()=>history(-1),redo:()=>history(1),snap:()=>{s.edit.snap=!s.edit.snap;renderEditBar();},cancel:cancelEdit,save:saveEdit,floors:manageFloors})[b.dataset.edit]?.();return;}
  if(b.dataset.assign){const seat=byId(d.seats,s.selected);if(seat)runAssign(b.dataset.assign,seat);return;}
  if(b.dataset.seat){selectSeat(b.dataset.seat);return;}
  if(b.dataset.focus){scopeTo(b.dataset.focus,b.dataset.target);return;}
  if(b.dataset.mode){if(b.dataset.mode==='builder')enterEdit();else cancelEdit();return;}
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
   case'reset-demo':resetDemo();break;
   case'reconnect':s.connected=true;s.scenario='normal';render();break;
   case'reset-filters':s.filters={status:[],flags:[],mode:''};resetSearch(false);afterFilter();break;
   case'close-inspector':closeInspector();break;
   case'zoom-in':animate();zoomAt((s.cam?.z||1)*1.25);break;case'zoom-out':animate();zoomAt((s.cam?.z||1)/1.25);break;case'fit':fitTo(scopeBox(),{anim:true});break;
   case'prev':chooseResult(resultIndex-1);break;case'next':chooseResult(resultIndex+1);break;
   case'fullscreen':(async()=>{try{if(document.fullscreenElement===section)await document.exitFullscreen();else await section.requestFullscreen();}catch{announce('Trình duyệt chưa cho phép toàn màn hình.');}})();break;}});
 section.addEventListener('dblclick',e=>{const node=e.target.closest('[data-bag]');if(node)openBag(node.dataset.bag,node);});
 section.addEventListener('change',e=>{const t=e.target;
  if(t.matches('[data-resource-line],[data-resource-wc]')){renderResources();return;}
  if(t.matches('[data-floor-switch]')){if(t.value&&t.value!==s.floorId)scopeTo('floor',t.value);return;}
  if(t.matches('[data-role]')){s.role=t.value;if(!canEdit()&&s.mode==='builder')s.mode='monitor';render();return;}
  if(t.matches('[data-scenario]')){s.scenario=t.value;s.connected=t.value!=='disconnected';if(t.value==='empty'){scopeTo('site','site-empty');}else if(s.siteId==='site-empty')scopeTo('site','site-1');s.selected=null;resetSearch(false);render();}});
 section.addEventListener('input',e=>{if(e.target.matches('[data-nav-search]')){s.navQuery=e.target.value;renderTree();return;}
  if(e.target.matches('[data-resource-search]')){const pos=e.target.selectionStart;s.resourceSearch=e.target.value;renderResources();const input=$('[data-resource-search]');input.focus();input.setSelectionRange(pos,pos);}});
 search.addEventListener('input',()=>{clearTimeout(searchTimer);if(!search.value)resetSearch();else searchTimer=setTimeout(searchNow,300);});
 search.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(!searchResults.length)searchNow();resultIndex=(resultIndex+(e.key==='ArrowDown'?1:-1)+searchResults.length)%Math.max(1,searchResults.length);showResults();}if(e.key==='Enter'){e.preventDefault();if(searchTimer)searchNow();chooseResult(Math.max(0,resultIndex));}});
 const outside=e=>{if(!active)return;if(!e.target.closest?.('.fm15-search')){$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');}if(filterOpen&&!e.target.closest?.('.fm15-filter')){filterOpen=false;renderFilter();}};
 const keyboard=e=>{if(!active||section.closest('[hidden]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&s.view==='map'){e.preventDefault();search.focus();search.select();}
  if(s.mode==='builder'&&s.edit&&(e.ctrlKey||e.metaKey)&&!e.altKey&&!document.querySelector('dialog[open]')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')){const k=e.key.toLowerCase();if(k==='z'||k==='y'){e.preventDefault();history(k==='y'||e.shiftKey?1:-1);return;}}
  if(e.key==='Escape'&&s.mode==='builder'&&s.edit?.sel&&!document.querySelector('dialog[open]')){s.edit.sel=null;$$('.is-edit-sel').forEach(n=>n.classList.remove('is-edit-sel'));renderEditBar();return;}
  if(e.key==='Escape'){if(document.querySelector('.fm-bag-modal[open],dialog[open]'))return;if(filterOpen){filterOpen=false;renderFilter();$('[data-fm=filter]').focus();return;}if(s.selected){closeInspector();return;}if(search.value||focusIds.size)resetSearch();}};
 document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
 // Pan: drag anywhere on the canvas (5px threshold so a click still selects). Wheel pans, Ctrl/⌘ + wheel or pinch zooms.
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!s.cam)return;
  if(s.mode==='builder'&&s.edit){const n=e.target.closest('.fm15-seat,.fm15-z-head'),id=n?.dataset.seat||n?.dataset.target,o=OBJ.get(id);if(o){objDrag={o,x:e.clientX,y:e.clientY,from:{x:o.r.x,y:o.r.y},moved:false,id:e.pointerId};return;}}
  drag={x:e.clientX,y:e.clientY,tx:s.cam.tx,ty:s.cam.ty,moved:false,id:e.pointerId};});
 canvas.addEventListener('pointermove',e=>{if(objDrag){if(!objDrag.moved&&Math.hypot(e.clientX-objDrag.x,e.clientY-objDrag.y)>4){objDrag.moved=true;canvas.setPointerCapture(objDrag.id);canvas.classList.add('is-dragging-object');selectEdit(objDrag.o.r.id);}if(objDrag.moved)dragObject(e);return;}
  if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)>5){drag.moved=true;canvas.setPointerCapture(drag.id);canvas.classList.add('is-panning');}if(drag.moved){s.cam={...s.cam,tx:drag.tx+dx,ty:drag.ty+dy};applyCam();}});
 const endDrag=()=>{if(objDrag){endObjectDrag();return;}if(drag?.moved){blockClick=true;setTimeout(()=>{blockClick=false;},0);}drag=null;canvas.classList.remove('is-panning');};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
 canvas.addEventListener('wheel',e=>{if(!s.cam)return;e.preventDefault();const r=canvas.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(s.cam.z*Math.exp(-e.deltaY*.0025),e.clientX-r.left,e.clientY-r.top);else{s.cam={...s.cam,tx:s.cam.tx-e.deltaX,ty:s.cam.ty-e.deltaY};applyCam();}},{passive:false});
 canvas.addEventListener('keydown',e=>{if(s.mode==='builder'&&s.edit&&nudge(e))return;if(e.target!==canvas||!s.cam)return;const step=60,map={ArrowLeft:[step,0],ArrowRight:[-step,0],ArrowUp:[0,step],ArrowDown:[0,-step]};if(map[e.key]){e.preventDefault();s.cam={...s.cam,tx:s.cam.tx+map[e.key][0],ty:s.cam.ty+map[e.key][1]};applyCam();}else if(e.key==='+'||e.key==='='){zoomAt(s.cam.z*1.25);}else if(e.key==='-'){zoomAt(s.cam.z/1.25);}else if(e.key==='0'){fitTo(scopeBox(),{anim:true});}});
 section.addEventListener('dragstart',e=>{const row=e.target.closest?.('[data-drag-res]');if(!row||!canAssign())return;const [type,id]=row.dataset.dragRes.split(':');dragRes={type,id};e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);markDrop(true);});
 section.addEventListener('dragend',()=>{if(dragRes){dragRes=null;markDrop(false);if(dropOver?.reason)toast(`${dropOver.code}: ${dropOver.reason}`,'warning');}dropOver=null;});
 world.addEventListener('dragover',e=>{const n=e.target.closest('.fm15-seat');if(!dragRes||!n)return;e.preventDefault();const t=byId(d.seats,n.dataset.seat),reason=fitOf(dragRes,t),ok=!reason;dropOver={code:t.code,reason};e.dataTransfer.dropEffect=ok?'move':'none';$$('.is-drop-over').forEach(x=>x!==n&&x.classList.remove('is-drop-over'));n.classList.add('is-drop-over');});
 world.addEventListener('drop',e=>{const n=e.target.closest('.fm15-seat');if(!dragRes||!n)return;e.preventDefault();const res=dragRes,t=byId(d.seats,n.dataset.seat);dragRes=null;dropOver=null;markDrop(false);const reason=fitOf(res,t);if(reason){toast(reason,'warning');return;}
  selectSeat(t.id);if(res.type==='worker')placeWorker(byId(d.workers,res.id),t);else placeMachine(byId(d.machines,res.id),t);});
 const mini=$('.fm15-minimap');let miniDrag=false;
 const miniMove=e=>{if(!s.cam)return;const pt=mini.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(mini.getScreenCTM().inverse());s.cam={...s.cam,tx:canvas.clientWidth/2-p.x*s.cam.z,ty:canvas.clientHeight/2-p.y*s.cam.z};applyCam();};
 mini.addEventListener('pointerdown',e=>{e.stopPropagation();miniDrag=true;mini.setPointerCapture(e.pointerId);miniMove(e);});mini.addEventListener('pointermove',e=>{if(miniDrag)miniMove(e);});mini.addEventListener('pointerup',()=>{miniDrag=false;});
 const observer=new ResizeObserver(()=>{if(!active||s.view!=='map')return;if(!s.cam)fitTo(scopeBox());else scheduleMini();});observer.observe(canvas);
 render();

 return {
  activate(){active=true;render();requestAnimationFrame(()=>{if(s.view==='map'){if(!s.cam)fitTo(scopeBox());else applyCam();}});},
  deactivate(){active=false;bagModal.close(true);clearTimeout(searchTimer);$('.fm15-results').hidden=true;filterOpen=false;},
  destroy(){active=false;tipLife.abort();observer.disconnect();document.removeEventListener('click',leaveGuard,true);window.removeEventListener('beforeunload',beforeUnload);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard);watchers.forEach(w=>w?.destroy?.());bagModal.close(true);layout.destroy();},
  snapshot:()=>Object.defineProperties({ready:true,ui:'1.5',revision:'2026-12-31',view:s.view,mode:s.mode,role:s.role,scenario:s.scenario,state:$('.fm15-state').dataset.state||'',scope:{site:s.siteId,unit:s.unitId,floor:s.floorId,line:s.lineId,wc:s.wcId},floors:s.unitId?floorsOf(s.unitId).map(f=>({id:f.id,code:f.code,name:f.name,order:f.order})):[],floorBar:!$('.fm15-floorbar').hidden,shownFloors:Object.fromEntries(d.units.filter(u=>hasFloors(u.id)).map(u=>[u.id,activeFloor(u.id)?.id])),floorCams:JSON.parse(JSON.stringify(s.floorCams)),selected:s.selected,inspectorTab:s.inspectorTab,inspectorOpen:!$('.fm15-inspector').hidden,
   camera:s.cam?{...s.cam}:null,zoom:s.cam?s.cam.z:null,lod:canvas.dataset.lod||'',connected:s.connected,navOpen:s.navOpen,filters:JSON.parse(JSON.stringify(s.filters)),filterOpen,mine:s.mine,
   counts:summary(),totalSeats:d.seats.length,
   rendered:{seats:world.querySelectorAll('[data-seat]').length,uniqueSeats:new Set([...world.querySelectorAll('[data-seat]')].map(n=>n.dataset.seat)).size,matching:seats().filter(r=>!filtering()||matches(r)).length},
   highlighted:[...focusIds],searchResults:searchResults.length,resources:s.resources,resourceTab:s.resourceTab,mutationsEnabled:false,demoStore:Boolean(STORE.read()),
   edit:s.edit?{dirty:editDirty(),changed:changedIds(),undo:s.edit.undo.length,redo:s.edit.redo.length,sel:s.edit.sel,snap:s.edit.snap,invalid:[...invalidCache]}:null},{// test helpers (non-enumerable, page context only)
   coords:{value:id=>{const o=OBJ.get(id);return o?{x:o.r.x,y:o.r.y,abs:{...abs.get(id)}}:null;}},
   seatResources:{value:id=>{const r=byId(d.seats,id);return r?{workerId:r.workerId,machineId:r.machineId,bags:seatBags(id).map(b=>b.id)}:null;}}})};
}});
