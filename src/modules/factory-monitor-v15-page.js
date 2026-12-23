/* Layout Nhà máy — UI V1.5 (internal version name). Replaces the V1 monitoring UI on the SAME route
   (#/apps/manufacturing-execution/factory-layout); no menu, route or page is added. V1 business data,
   scope rules (Site → Unit → Line → WC → Seat, WC outside Line), KPI definitions, runtime status enum,
   search, filters, resource lists, Seat detail and Bag modal are kept; only the presentation changes:
   scope panel + Tổng quan / Bản đồ logic + docked inspector. No XY floor plan, editor or new engine.
   Rollback: localStorage 'sevago-factory-layout-ui' = 'v1' mounts the untouched legacy page.
   Spec: docs/modules/manufacturing-execution/factory-monitor/LAYOUT_V1_5.md */
window.SEVAGO_FACTORY_MONITOR_V15_PAGE=Object.freeze({create({section,state,data}){
 data.layout??=SEVAGO_FACTORY_DEMO({extended:true});const d=data.layout;
 const s=state.v15??={view:'overview',mode:'monitor',siteId:'site-1',unitId:'',lineId:'',wcId:'',seatId:'',statusFilter:'',resourceFilter:'',selected:null,inspectorTab:'bags',zoom:1,scrollLeft:0,scrollTop:0,scopeOpen:true,collapsed:{},resources:false,resourceTab:0,resourceSearch:'',connected:true,scenario:'normal',role:'manager',unitQuery:''};
 if(s.scopeOpen===true&&!s.scopeInitialized){s.scopeOpen=window.innerWidth>1100;s.scopeInitialized=true;}
 let active=true,searchTimer=null,searchResults=[],resultIndex=-1,focusIds=new Set(),loadToken=0,loading=false,drag=null,dragMoved=false,miniFrame=0,lastSeatButton=null;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 // Runtime status enum and colours are the V1 source (IN / SETUP / ON / OFF / OUT); everything else is neutral “Khác”.
 const colors={IN:'#d9a51c',SETUP:'#3984e8',ON:'#32a06a',OFF:'#e58b3a',OUT:'#9ca5a0'},NEUTRAL='#a3aaa6',STATUSES=['IN','SETUP','ON','OFF','OUT','PLUGIN','PAUSE','PENDING'];
 const statusLabel=v=>colors[v]?v:v==='—'?'Chưa có Bag':'Khác';
 const byId=(list,id)=>list.find(r=>r.id===id);
 const seatBags=id=>d.bags.filter(b=>b.seatId===id&&!b.parentId),children=id=>d.bags.filter(b=>b.parentId===id);
 const worker=seat=>byId(d.workers,seat.workerId),machine=seat=>byId(d.machines,seat.machineId);
 function runtime(seat){const list=[...new Set(seatBags(seat.id).map(b=>b.status))];return list.length===1?list[0]:list.length?'MIXED':'—';}
 // Scope rules are the V1 rules verbatim: '' = all; Line '' also covers WC outside Line.
 function scoped(r){return r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId||r.id===s.unitId)&&(!s.lineId||r.lineId===s.lineId||r.id===s.lineId)&&(!s.wcId||r.wcId===s.wcId||r.id===s.wcId)&&(!s.seatId||r.id===s.seatId||r.seatId===s.seatId);}
 const units=()=>d.units.filter(u=>u.siteId===s.siteId&&(!s.unitId||u.id===s.unitId));
 const lines=()=>d.lines.filter(l=>l.siteId===s.siteId&&(!s.unitId||l.unitId===s.unitId)&&(!s.lineId||l.id===s.lineId));
 const wcs=()=>d.workcenters.filter(w=>w.siteId===s.siteId&&(!s.unitId||w.unitId===s.unitId)&&(!s.lineId||w.lineId===s.lineId)&&(!s.wcId||w.id===s.wcId));
 const seats=()=>d.seats.filter(scoped);
 function matches(seat){return (!s.statusFilter||seatBags(seat.id).some(b=>b.status===s.statusFilter))&&(!s.resourceFilter||(s.resourceFilter==='empty'?!seat.workerId&&!seat.machineId:seat.executionMode===s.resourceFilter))&&(!focusIds.size||focusIds.has(seat.id));}
 const filtering=()=>Boolean(s.statusFilter||s.resourceFilter||focusIds.size);
 const canEdit=()=>s.role==='manager';const permitted=()=>s.scenario!=='no-permission';

 /* Shell: shared Page Header (title, Giám sát / Chỉnh sửa / Toàn màn hình) + shared primary tabs Tổng quan | Bản đồ. */
 const layout=SEVAGO_UI.createDataPage({section,title:'Layout Nhà máy',primaryTabs:{label:'Chế độ hiển thị giám sát',items:[{key:'overview',label:'Tổng quan'},{key:'map',label:'Bản đồ'}],onChange:key=>setView(key,{fromTab:true})}});
 section.classList.add('fm15-page');section.dataset.fmUi='1.5';
 const headerButtons={monitor:SEVAGO_RECORD.button('Giám sát','eye'),builder:SEVAGO_RECORD.button('Chỉnh sửa','edit'),fullscreen:SEVAGO_RECORD.button('Toàn màn hình','fullscreen')};
 headerButtons.monitor.dataset.mode='monitor';headerButtons.builder.dataset.mode='builder';headerButtons.fullscreen.dataset.fm='fullscreen';
 // Shared Page Header rule (≤ 2 direct actions): the mode button shows the other mode (Chỉnh sửa ↔ Giám sát).
 let headerMode=null;function headerActions(){const monitor=s.mode==='monitor';if(headerMode===s.mode)return;headerMode=s.mode;layout.header.setActions([{element:monitor?headerButtons.builder:headerButtons.monitor,priority:2},{element:headerButtons.fullscreen,priority:1}]);}
 const scopeOptions=['siteId','unitId','lineId','wcId','seatId'];
 layout.slot.innerHTML=`<div class="fm15-root">
 <div class="fm15-banner" data-banner="builder" hidden>Chỉnh sửa · Chỉ xem cấu trúc Layout trong giai đoạn này (như V1). Chưa hỗ trợ thay đổi vị trí, gán nguồn lực hoặc lưu cấu hình.</div>
 <div class="fm15-banner" data-banner="disconnected" role="status" hidden><span>Mất kết nối mô phỏng · Dữ liệu có thể đã trễ. Tự động cập nhật đang tạm dừng.</span><button class="btn" data-fm="reconnect">Thử kết nối lại</button></div>
 <div class="fm15-body">
  <section class="fm15-scope" aria-label="Phạm vi Layout">
   <div class="fm15-panel-head"><span>Phạm vi</span><button class="btn fm15-icon" data-fm="scope" aria-label="Thu gọn phạm vi" title="Thu gọn phạm vi">${icon('left')}</button></div>
   <div class="fm15-scope-fields"><label class="fm15-field">Site<select data-scope="siteId" aria-label="Site"></select></label>
    <span class="ff-control" data-ff-text="search"><input class="ff-input" data-unit-search aria-label="Tìm Production Unit" placeholder="Tìm xưởng, Line, WC…" autocomplete="off"></span></div>
   <div class="fm15-tree" role="tree" aria-label="Layout Explorer"></div>
   <details class="fm15-demo"><summary>Demo controls</summary><label class="fm15-field">Kịch bản<select data-scenario aria-label="Kịch bản demo"><option value="normal">Demo: bình thường</option><option value="empty">Demo: trống</option><option value="disconnected">Demo: mất kết nối</option><option value="error">Demo: lỗi API</option><option value="no-permission">Demo: không có quyền trang</option></select></label><label class="fm15-field">Vai trò demo<select data-role aria-label="Vai trò demo"><option value="manager">Quản lý Layout</option><option value="monitor">Chỉ giám sát</option></select></label><p>Dữ liệu demo · không kết nối Production.</p></details>
  </section>
  <button class="btn fm15-scope-open" data-fm="scope" aria-label="Mở phạm vi" title="Mở phạm vi" hidden>${icon('right')}</button>
  <div class="fm15-main">
   <div class="fm15-kpis" aria-label="Chỉ số theo phạm vi"></div>
   <div class="fm15-tools"><div class="fm15-toolbar" data-view-only="map">
    <div class="fm15-search"><span class="ff-control" data-ff-text="search"><input class="ff-input" data-search aria-label="Tìm trong layout" placeholder="Tìm Line, WC, Seat, NV, máy, MO…" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="fm15-results"></span><div class="fm15-results" id="fm15-results" role="listbox" hidden></div></div>
    <div class="fm15-result-nav" hidden><button class="btn fm15-icon" data-fm="prev" aria-label="Kết quả trước">${icon('left')}</button><span data-result-count></span><button class="btn fm15-icon" data-fm="next" aria-label="Kết quả tiếp">${icon('right')}</button></div>
    <select data-scope="lineId" aria-label="Production Line"></select><select data-scope="wcId" aria-label="Workcenter"></select><select data-scope="seatId" aria-label="Seat"></select>
    <select data-status-filter aria-label="Lọc trạng thái"><option value="">Mọi trạng thái</option>${STATUSES.map(x=>`<option>${x}</option>`).join('')}</select>
    <select data-resource-filter aria-label="Lọc nguồn lực"><option value="">Mọi nguồn lực</option><option value="HUMAN_ONLY">Người</option><option value="HUMAN_MACHINE">Người & máy</option><option value="empty">Seat chưa gán</option></select>
   </div>
   <div class="fm15-actions-row"><span class="fm15-count" data-view-only="map" data-result-total></span><button class="btn" data-fm="reset-filters" data-view-only="map" title="Xóa tìm kiếm và bộ lọc Line / WC / Seat / trạng thái / nguồn lực">Đặt lại lọc</button><button class="btn" data-fm="resources" aria-expanded="false">${icon('users')}Nguồn lực</button><button class="btn" data-fm="refresh" title="Tải lại dữ liệu theo phạm vi; giữ Seat đang chọn nếu còn hợp lệ">${icon('refresh')}Làm mới</button><span class="fm15-muted" data-refreshed></span></div></div>
   <div class="fm15-stage">
    <div class="fm15-state" hidden></div>
    <div class="fm15-overview" data-view-only="overview" tabindex="-1"></div>
    <div class="fm15-map-wrap" data-view-only="map">
     <div class="fm15-canvas" tabindex="0" aria-label="Bản đồ logic: Unit, Line, Workcenter, Seat. Kéo nền để di chuyển."><div class="fm15-map"></div></div>
     <div class="fm15-zoom"><button class="btn fm15-icon" data-fm="zoom-out" aria-label="Thu nhỏ">${icon('minus')}</button><span data-zoom></span><button class="btn fm15-icon" data-fm="zoom-in" aria-label="Phóng to">${icon('plus')}</button><button class="btn" data-fm="fit">Vừa khung</button></div>
     <svg class="fm15-minimap" role="img" aria-label="Minimap bản đồ logic"><g data-mini-nodes></g><rect data-mini-view fill="#316bff14" stroke="#316bff" stroke-width="2"/></svg>
    </div>
   </div>
   <div class="fm15-legend" data-view-only="map">${Object.entries(colors).map(([k,c])=>`<span style="--fm-status:${c}"><i class="fm15-dot"></i>${k}</span>`).join('')}<span><i class="fm15-dot"></i>Khác / chưa xác minh</span><span class="fm15-muted">Viền trái = trạng thái thực thi của Bag tại Seat</span></div>
   <section class="fm15-resource" hidden aria-label="Nguồn lực"><div class="fm15-panel-head">Nguồn lực · Chỉ xem<div class="fm15-resource-filters"><select data-resource-line aria-label="Line nguồn lực"></select><select data-resource-wc aria-label="WC nguồn lực"></select><button class="btn fm15-icon" data-fm="resources" aria-label="Đóng nguồn lực">${icon('close')}</button></div></div><div class="fm15-resource-tabs"></div><div class="fm15-resource-content"></div></section>
  </div>
  <div class="fm15-backdrop" data-fm="close-inspector" hidden></div>
  <section class="fm15-inspector" hidden aria-label="Chi tiết Seat" tabindex="-1"></section>
 </div></div>`;
 const $=q=>section.querySelector(q),$$=q=>[...section.querySelectorAll(q)];
 const watchers=['.fm15-scope','.fm15-toolbar','.fm15-resource'].map(q=>SEVAGO_FORM_FIELDS.watch($(q)));
 const canvas=$('.fm15-canvas'),map=$('.fm15-map'),search=$('[data-search]');

 /* Scope controls and Layout Explorer (one tree: Unit → Line → WC, including WC directly under a Unit). */
 function options(select,items,value,all){select.innerHTML=(all?`<option value="">${all}</option>`:'')+items.map(r=>`<option value="${esc(r.id)}">${esc(r.code)}${r.name?' · '+esc(r.name):''}</option>`).join('');select.value=value;if(select.value!==value)select.value='';}
 function scopeControls(){options($('[data-scope=siteId]'),d.sites,s.siteId);
  options($('[data-scope=lineId]'),d.lines.filter(r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)),s.lineId,'Tất cả / WC ngoài Line');
  options($('[data-scope=wcId]'),d.workcenters.filter(r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)&&(!s.lineId||r.lineId===s.lineId)),s.wcId,'Tất cả WC');
  options($('[data-scope=seatId]'),d.seats.filter(r=>r.siteId===s.siteId&&(!s.unitId||r.unitId===s.unitId)&&(!s.lineId||r.lineId===s.lineId)&&(!s.wcId||r.wcId===s.wcId)),s.seatId,'Tất cả Seat');
  $('[data-status-filter]').value=s.statusFilter;$('[data-resource-filter]').value=s.resourceFilter;$('[data-scenario]').value=s.scenario;$('[data-role]').value=s.role;}
 function renderTree(){const q=norm(s.unitQuery).trim(),all=d.units.filter(u=>u.siteId===s.siteId);
  const hit=r=>!q||norm(r.code+' '+(r.name||'')).includes(q);
  const node=(r,type,level,extra='')=>{const current=type==='unit'?s.unitId===r.id&&!s.lineId&&!s.wcId:type==='line'?s.lineId===r.id&&!s.wcId:s.wcId===r.id;
   return `<button role="treeitem" aria-level="${level}" class="fm15-node" data-tree="${type}" data-target="${esc(r.id)}" aria-current="${current}" title="${esc(r.code)}${r.name?' · '+esc(r.name):''}" style="--level:${level}">${extra}<span class="fm15-clip">${esc(r.code)}${r.name?' · '+esc(r.name):''}</span></button>`;};
  let html=`<button role="treeitem" aria-level="1" class="fm15-node" data-tree="all" aria-current="${!s.unitId}" style="--level:1"><span class="fm15-clip">Tất cả Unit</span><span class="fm15-badge">${all.length}</span></button>`;
  for(const u of all){const ls=d.lines.filter(l=>l.unitId===u.id),ws=d.workcenters.filter(w=>w.unitId===u.id),open=s.unitId===u.id||Boolean(q);
   const childHits=[...ls,...ws].filter(hit);if(q&&!hit(u)&&!childHits.length)continue;
   html+=node(u,'unit',1).replace('</button>',`<span class="fm15-badge" title="Seat trong xưởng">${d.seats.filter(r=>r.unitId===u.id).length}</span></button>`);
   if(!open)continue;
   for(const l of ls){if(q&&!hit(l)&&!ws.some(w=>w.lineId===l.id&&hit(w)))continue;html+=node(l,'line',2);for(const w of ws.filter(w=>w.lineId===l.id&&hit(w)))html+=node(w,'wc',3);}
   for(const w of ws.filter(w=>!w.lineId&&hit(w)))html+=node(w,'wc',2,'<span class="fm15-type">Ngoài Line</span>');}
  $('.fm15-tree').innerHTML=all.length?html:'<p class="fm15-muted fm15-pad">Site chưa có khu vực được cấp quyền.</p>';}

 /* KPI: the five V1 indicators, same definitions and scope (Bag mẹ = parent Bags at Seats in scope). */
 function kpis(){const list=seats(),ids=new Set(list.map(r=>r.id));return {workcenters:wcs().length,seats:list.length,workers:d.workers.filter(scoped).length,machines:d.machines.filter(scoped).length,parentBags:d.bags.filter(b=>ids.has(b.seatId)&&!b.parentId).length};}
 function renderKpis(){const k=kpis();$('.fm15-kpis').innerHTML=[['Workcenter',k.workcenters],['Seat',k.seats],['Nhân sự',k.workers],['Máy',k.machines],['Bag mẹ',k.parentBags]].map(([l,n])=>`<div class="fm15-kpi"><span>${l}</span><strong>${n}</strong></div>`).join('');}
 const statusChips=list=>{const counts={};for(const seat of list){const r=runtime(seat);if(r==='—')continue;const k=colors[r]?r:'Khác';counts[k]=(counts[k]||0)+1;}const keys=[...Object.keys(colors),'Khác'].filter(k=>counts[k]);return keys.length?`<span class="fm15-chips">${keys.map(k=>`<span class="fm15-chip" style="--fm-status:${colors[k]||NEUTRAL}" title="${counts[k]} Seat ${k}"><i class="fm15-dot"></i>${k} ${counts[k]}</span>`).join('')}</span>`:'<span class="fm15-muted">Chưa có Bag tại Seat</span>';};

 /* View A — Tổng quan. */
 function renderOverview(){const host=$('.fm15-overview'),us=units();
  const scopeTitle=s.unitId?`${esc(byId(d.units,s.unitId).code)} · ${esc(byId(d.units,s.unitId).name)}`:`Tất cả Unit · ${esc(byId(d.sites,s.siteId)?.code||'')}`;
  const card=(kind,r,list,extra='')=>{const ws=kind==='line'?d.workcenters.filter(w=>w.lineId===r.id):[r],bags=list.reduce((n,x)=>n+seatBags(x.id).length,0);
   return `<article class="fm15-card" data-card="${kind}" data-id="${esc(r.id)}"><div class="fm15-card-head"><span class="fm15-clip" title="${esc(r.code)} · ${esc(r.name)}"><strong>${esc(r.code)}</strong> · ${esc(r.name)}</span>${extra}</div>
    <dl class="fm15-facts">${kind==='line'?`<div><dt>Workcenter</dt><dd>${ws.length}</dd></div>`:''}<div><dt>Seat</dt><dd>${list.length}</dd></div><div><dt>Nhân sự</dt><dd>${d.workers.filter(w=>list.some(x=>x.id===w.seatId)).length}</dd></div><div><dt>Bag mẹ</dt><dd>${bags}</dd></div></dl>
    ${statusChips(list)}<button class="btn" data-open-map="${kind}" data-target="${esc(r.id)}">${icon('map')}Xem trong bản đồ</button></article>`;};
  let html=`<div class="fm15-ov-head"><div><h2>${scopeTitle}</h2><span class="fm15-type">${s.unitId?'Production Unit':'Site'}</span></div>${idleSummary()}</div>`;
  if(!us.length)html+=`<div class="fm15-empty-block">Site chưa có khu vực trong phạm vi được cấp quyền.</div>`;
  for(const u of us){const ls=d.lines.filter(l=>l.unitId===u.id),outside=d.workcenters.filter(w=>w.unitId===u.id&&!w.lineId);
   html+=`<section class="fm15-ov-unit" data-unit="${esc(u.id)}">${s.unitId?'':`<div class="fm15-ov-unit-head"><h3 class="fm15-clip" title="${esc(u.code)} · ${esc(u.name)}">${esc(u.code)} · ${esc(u.name)}</h3><button class="btn" data-open-map="unit" data-target="${esc(u.id)}">${icon('map')}Xem xưởng trong bản đồ</button></div>`}`;
   if(!ls.length&&!outside.length){html+=`<div class="fm15-empty-block">Xưởng chưa có Production Line / Workcenter.</div></section>`;continue;}
   html+=`<h4>Trong Production Line <span class="fm15-badge">${ls.length}</span></h4>`+(ls.length?`<div class="fm15-cards">${ls.map(l=>card('line',l,d.seats.filter(r=>r.lineId===l.id))).join('')}</div>`:`<p class="fm15-muted">Không có Production Line trong xưởng này.</p>`);
   html+=`<h4>Ngoài Production Line <span class="fm15-badge">${outside.length}</span></h4>`+(outside.length?`<div class="fm15-cards">${outside.map(w=>card('wc',w,d.seats.filter(r=>r.wcId===w.id),'<span class="fm15-type">Trực thuộc Unit</span>')).join('')}</div>`:`<p class="fm15-muted">Không có Workcenter ngoài Line.</p>`);
   html+='</section>';}
  host.innerHTML=html;}
 // “Danh sách rảnh” = the V1 resource rule (AVAILABLE + waitingDispatch); opens the same lists.
 function idleSummary(){const w=d.workers.filter(r=>scoped(r)&&r.waitingDispatch&&r.resourceStatus==='AVAILABLE').length,m=d.machines.filter(r=>scoped(r)&&r.waitingDispatch&&r.resourceStatus==='AVAILABLE').length;
  return `<div class="fm15-idle"><span class="fm15-muted">Rảnh chờ điều phối</span><button class="btn" data-open-resource="0">${w} công nhân</button><button class="btn" data-open-resource="1">${m} máy</button></div>`;}

 /* View B — Bản đồ logic: Unit → Line → WC → Seat (WC outside Line in its own group). Stable keys = real IDs. */
 function seatCard(seat){const status=runtime(seat),bags=seatBags(seat.id),w=worker(seat),m=machine(seat),builder=s.mode==='builder';
  const color=builder?NEUTRAL:colors[status]||NEUTRAL,who=seat.executionMode==='HUMAN_MACHINE'?(m?.code||'Chưa gán máy'):(w?.name||'Chưa gán người');
  const sub=seat.executionMode==='HUMAN_MACHINE'?(w?.name||'Không có phiên Worker'):'Người vận hành';
  return `<button class="fm15-seat ${!builder&&filtering()&&!matches(seat)?'is-dim':''} ${focusIds.has(seat.id)?'is-hit':''} ${s.selected===seat.id?'is-selected':''}" data-seat="${esc(seat.id)}" style="--fm-status:${color}" aria-pressed="${s.selected===seat.id}" aria-label="Seat ${esc(seat.code)} · ${esc(builder?seat.configurationStatus:statusLabel(status))} · ${bags.length} Bag mẹ" title="${esc(seat.code)} · ${esc(seat.name)}&#10;${esc(who)} · ${bags.length} Bag mẹ">
   <span class="fm15-seat-top"><span class="fm15-clip fm15-code">${esc(seat.code)}</span>${builder?`<span class="fm15-tag">${esc(seat.configurationStatus)}</span>`:`<span class="fm15-status"><i class="fm15-dot"></i>${esc(statusLabel(status))}</span>`}</span>
   <span class="fm15-seat-who fm15-clip ${(seat.executionMode==='HUMAN_MACHINE'?m:w)?'':'is-empty'}">${seat.executionMode==='HUMAN_MACHINE'?'▣ ':'● '}${esc(who)}</span>
   <span class="fm15-seat-bottom"><span class="fm15-clip">${esc(builder?seat.executionMode:sub)}</span><strong>${bags.length} Bag</strong></span></button>`;}
 function renderMap(){const list=seats(),ids=new Set(list.map(r=>r.id));let html='';
  for(const u of units()){const uw=wcs().filter(w=>w.unitId===u.id),useats=list.filter(r=>r.unitId===u.id);if(!uw.length&&(s.lineId||s.wcId))continue;
   html+=`<section class="fm15-unit" data-unit="${esc(u.id)}"><header class="fm15-group-head"><strong class="fm15-clip" title="${esc(u.code)} · ${esc(u.name)}">${esc(u.code)} · ${esc(u.name)}</strong><span class="fm15-muted">${uw.length} WC · ${useats.length} Seat</span></header>`;
   if(!uw.length){html+=`<div class="fm15-empty-block">Xưởng chưa có Production Line / Workcenter.</div></section>`;continue;}
   const groups=[...lines().filter(l=>l.unitId===u.id).map(l=>({id:l.id,key:'line',title:`${l.code} · ${l.name}`,wcs:uw.filter(w=>w.lineId===l.id)})),{id:'outside-'+u.id,key:'outside',title:'Ngoài Production Line',wcs:uw.filter(w=>!w.lineId)}].filter(g=>g.wcs.length);
   for(const g of groups){const gseats=list.filter(r=>g.wcs.some(w=>w.id===r.wcId)),closed=Boolean(s.collapsed[g.id]);
    html+=`<section class="fm15-line ${g.key==='outside'?'is-outside':''}" data-line="${esc(g.id)}"><header class="fm15-group-head"><button class="fm15-toggle" data-collapse="${esc(g.id)}" aria-expanded="${!closed}" aria-label="${closed?'Mở':'Thu gọn'} ${esc(g.title)}">${icon(closed?'chevron_right':'expand_more')}</button><strong class="fm15-clip" title="${esc(g.title)}">${esc(g.title)}</strong><span class="fm15-muted">${g.wcs.length} WC · ${gseats.length} Seat</span>${statusChips(gseats)}</header>`;
    if(!closed)html+=`<div class="fm15-wcs">${g.wcs.map(w=>{const ws=list.filter(r=>r.wcId===w.id);return `<section class="fm15-wc" data-wc="${esc(w.id)}"><header><span class="fm15-clip" title="${esc(w.code)} · ${esc(w.name)}"><strong>${esc(w.code)}</strong> · ${esc(w.name)}</span><span class="fm15-muted">${ws.length} Seat</span></header><div class="fm15-seats">${ws.map(seatCard).join('')||'<p class="fm15-muted">Không có Seat.</p>'}</div></section>`;}).join('')}</div>`;
    html+='</section>';}
   html+='</section>';}
  map.innerHTML=html;map.style.zoom=s.zoom;$('[data-zoom]').textContent=Math.round(s.zoom*100)+'%';
  const shown=list.filter(r=>!filtering()||matches(r)).length;$('[data-result-total]').textContent=`${shown} / ${list.length} vị trí`;
  if(s.selected&&!ids.has(s.selected))closeInspector(false);
  scheduleMini();}
 // Minimap: boxes measured from the rendered logical map (no coordinates are stored or invented).
 function scheduleMini(){cancelAnimationFrame(miniFrame);miniFrame=requestAnimationFrame(renderMini);}
 function renderMini(){const svg=$('.fm15-minimap');if(s.view!=='map'||!canvas.clientWidth){return;}const W=Math.max(1,canvas.scrollWidth),H=Math.max(1,canvas.scrollHeight),base=canvas.getBoundingClientRect();
  svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.hidden=H<=canvas.clientHeight+4&&W<=canvas.clientWidth+4;
  const box=n=>{const r=n.getBoundingClientRect();return {x:r.left-base.left+canvas.scrollLeft,y:r.top-base.top+canvas.scrollTop,w:r.width,h:r.height};};
  $('[data-mini-nodes]').innerHTML=[...map.querySelectorAll('.fm15-unit,.fm15-wc')].map(n=>{const b=box(n),unit=n.classList.contains('fm15-unit');return `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${unit?8:4}" fill="${unit?'#eef3f1':'#dfe8e3'}" stroke="#b9cbc2" stroke-width="${unit?3:2}"/>`;}).join('');
  const v=$('[data-mini-view]');v.setAttribute('x',canvas.scrollLeft);v.setAttribute('y',canvas.scrollTop);v.setAttribute('width',canvas.clientWidth);v.setAttribute('height',canvas.clientHeight);}
 function setZoom(z){const cx=(canvas.scrollLeft+canvas.clientWidth/2)/s.zoom,cy=(canvas.scrollTop+canvas.clientHeight/2)/s.zoom;s.zoom=Math.round(Math.max(.5,Math.min(1.5,z))*100)/100;map.style.zoom=s.zoom;$('[data-zoom]').textContent=Math.round(s.zoom*100)+'%';canvas.scrollLeft=cx*s.zoom-canvas.clientWidth/2;canvas.scrollTop=cy*s.zoom-canvas.clientHeight/2;scheduleMini();}
 function fit(){map.style.zoom=1;const h=map.scrollHeight,w=map.scrollWidth;const z=Math.min(1,(canvas.clientHeight-8)/Math.max(1,h),(canvas.clientWidth-8)/Math.max(1,w));s.zoom=Math.round(Math.max(.5,z)*100)/100;map.style.zoom=s.zoom;canvas.scrollTop=canvas.scrollLeft=0;$('[data-zoom]').textContent=Math.round(s.zoom*100)+'%';scheduleMini();}
 function reveal(node,{center=true}={}){if(!node)return;const b=canvas.getBoundingClientRect(),r=node.getBoundingClientRect();if(center){canvas.scrollLeft+=r.left-b.left-(b.width-r.width)/2;canvas.scrollTop+=r.top-b.top-(b.height-Math.min(r.height,b.height))/2;}else node.scrollIntoView({block:'nearest',inline:'nearest'});scheduleMini();}

 /* Detail inspector (docked on desktop, overlay drawer on narrow viewports). */
 const dl=rows=>'<dl class="fm15-dl">'+rows.map(([label,value,type])=>`<dt>${esc(label)}</dt><dd>${type?`<span class="fm15-cell">${SEVAGO_CELL.view({key:label,type},value)}</span>`:value==null||value===''?'—':esc(value)}</dd>`).join('')+'</dl>';
 function bagItem(b,child=false){return `<div class="fm15-bag ${child?'is-child':''}" data-bag="${esc(b.id)}" style="--fm-status:${colors[b.status]||NEUTRAL}"><div class="fm15-bag-head"><strong class="fm15-clip" title="${esc(b.code)}">${esc(b.code)}</strong><span class="fm15-status"><i class="fm15-dot"></i>${esc(b.status)}</span></div><span class="fm15-muted fm15-clip" title="${esc(b.product)}">MO ${esc(b.mo)} · ${esc(b.product)}</span><span class="fm15-muted">SL ${esc(b.quantity)} · ${esc(b.elapsed)}</span><button class="btn" data-bag-open="${esc(b.id)}">Chi tiết Bag</button></div>`;}
 function renderInspector(){const panel=$('.fm15-inspector'),seat=byId(d.seats,s.selected);const open=Boolean(seat&&permitted()&&s.mode==='monitor');panel.hidden=!open;$('.fm15-backdrop').hidden=!open;section.classList.toggle('fm15-has-inspector',open);if(!open)return;
  const wc=byId(d.workcenters,seat.wcId),unit=byId(d.units,seat.unitId),line=byId(d.lines,seat.lineId),w=worker(seat),m=machine(seat),bags=seatBags(seat.id),status=runtime(seat);
  const tabs=[['bags',`Bag (${bags.length})`],['resources','Nguồn lực'],['info','Thông tin']];
  let body='';
  if(s.inspectorTab==='bags')body=bags.length?bags.map(b=>{const kids=children(b.id);return kids.length?`<details class="fm15-bag-group" open><summary>${esc(b.code)} · ${kids.length} Bag con</summary>${bagItem(b)}${kids.map(c=>bagItem(c,true)).join('')}</details>`:bagItem(b);}).join(''):'<div class="fm15-empty-block">Chưa có Bag tại Seat này.</div>';
  else if(s.inspectorTab==='resources')body=`<h4>Người vận hành</h4>${w?dl([['Công nhân',{employeeId:w.code,fullName:w.name},'person'],['Trạng thái',w.resourceStatus],['Chờ điều phối',w.waitingDispatch?'Có':'Không'],['Bậc nghề',w.grade]]):'<p class="fm15-muted">Chưa gán Worker / không có phiên thực thi.</p>'}<h4>Máy</h4>${m?dl([['Mã tài sản',m.code],['Tên máy',m.name],['Nhóm',m.group],['Tài sản',m.assetStatus],['Giờ/ngày',m.hoursLabel]]):'<p class="fm15-muted">Không có máy tại Seat.</p>'}`;
  else body=dl([['Site',byId(d.sites,seat.siteId)?.code],['Xưởng',unit?`${unit.code} · ${unit.name}`:null],['Line',line?`${line.code} · ${line.name}`:'Ngoài Line'],['Workcenter',wc?`${wc.code} · ${wc.name}`:null],['Seat',seat.code],['Tên Seat',seat.name],['Cấu hình',seat.configurationStatus],['Chế độ',seat.executionMode]])+`<h4>Lịch sử Master Data</h4>`+dl([['Ngày tạo',seat.createdAt,'date'],['Người tạo',seat.createdBy,'createdby'],['Cập nhật',seat.modifiedAt,'date'],['Người sửa',seat.modifiedBy,'modifiedby']]);
  panel.innerHTML=`<header class="fm15-insp-head"><div class="fm15-clip"><small class="fm15-muted fm15-clip" title="${esc(wc?.code)} · ${esc(wc?.name)}">${esc(wc?.code)} · ${esc(wc?.name)}</small><h3 class="fm15-clip" title="${esc(seat.code)}">${esc(seat.code)}</h3></div><button class="btn fm15-icon" data-fm="close-inspector" aria-label="Đóng chi tiết Seat (Esc)" title="Đóng (Esc)">${icon('close')}</button></header>
   <div class="fm15-insp-summary">${dl([['Line',line?line.code:'Ngoài Line'],['Người vận hành',w?w.name:null],['Máy',m?m.code:(seat.executionMode==='HUMAN_MACHINE'?'Chưa gán máy':'Không áp dụng')],['Tổng Bag mẹ',String(bags.length)],['Trạng thái',statusLabel(status)]])}</div>
   <nav class="sevago-secondary-tabs fm15-insp-tabs" role="tablist" aria-label="Chi tiết Seat">${tabs.map(([k,l])=>`<button type="button" role="tab" data-insp-tab="${k}" class="${s.inspectorTab===k?'active':''}" aria-selected="${s.inspectorTab===k}">${l}</button>`).join('')}</nav>
   <div class="fm15-insp-body" role="tabpanel">${body}</div>`;}
 function selectSeat(id,{focusPanel=false}={}){const seat=byId(d.seats,id);if(!seat)return;s.selected=id;lastSeatButton=id;renderMap();renderInspector();if(focusPanel)$('.fm15-inspector').focus({preventScroll:true});}
 function closeInspector(restore=true){const was=s.selected;s.selected=null;renderInspector();$$('.fm15-seat.is-selected').forEach(n=>{n.classList.remove('is-selected');n.setAttribute('aria-pressed','false');});if(restore&&was)map.querySelector(`[data-seat="${CSS.escape(was)}"]`)?.focus({preventScroll:true});}
 const bagModal=SEVAGO_MODAL_PORTAL.create({className:'fm-bag-modal',labelledBy:'fm15-bag-title',html:'<div class="dialog-header"><h2 id="fm15-bag-title">Chi tiết Bag demo</h2><button data-modal-close aria-label="Đóng">'+icon('close')+'</button></div><div class="dialog-content" data-bag-body></div>'});
 function openBag(id,source){const bag=byId(d.bags,id);if(!bag)return;bagModal.element.querySelector('[data-bag-body]').innerHTML='<p>Dữ liệu demo · Chỉ xem</p><dl>'+[['Mã Bag',bag.code],['Mã MO',bag.mo],['Sản phẩm',bag.product],['Loại',bag.type],['Nhóm',bag.group],['Số lượng',bag.quantity],['Thực thi',bag.status],['Elapsed',bag.elapsed],['ON/SETUP',bag.onSetup],['PAUSE',bag.pause],['PENDING',bag.pending]].map(([k,v])=>`<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')+'</dl>';bagModal.open({sourceCell:source});}

 /* Search (V1 behaviour: 300ms debounce, accent-insensitive, MO prefix, highlight + dim, Previous / Next). */
 function searchNow(){clearTimeout(searchTimer);searchTimer=null;const q=norm(search.value).trim();if(!q){resetSearch();return;}
  const records=[...lines().map(r=>({...r,type:'line',kind:'Line'})),...wcs().map(r=>({...r,type:'wc',kind:'WC'})),...seats().map(r=>({...r,type:'seat',kind:'Seat'})),...d.workers.filter(scoped).map(r=>({...r,type:'worker',kind:'Nhân sự'})),...d.machines.filter(scoped).map(r=>({...r,type:'machine',kind:'Máy'})),
   ...d.bags.filter(b=>seats().some(r=>r.id===b.seatId)).map(b=>({id:b.id,code:b.code,name:b.product,seatId:b.seatId,type:'bag',kind:'Bag'})),...[...new Set(d.bags.filter(b=>seats().some(r=>r.id===b.seatId)).map(b=>b.mo))].map(code=>({id:code,code,type:'mo',kind:'MO'}))];
  searchResults=records.filter(r=>r.type==='mo'?norm(r.code).startsWith(q):norm(r.code+' '+(r.name||'')).includes(q));resultIndex=-1;showResults();}
 function showResults(){const pop=$('.fm15-results');pop.hidden=false;search.setAttribute('aria-expanded','true');pop.innerHTML=searchResults.length?searchResults.slice(0,60).map((r,i)=>`<button role="option" aria-selected="${i===resultIndex}" data-result="${i}"><span class="fm15-clip">${esc(r.code)}${r.name?' · '+esc(r.name):''}</span><small>${r.kind}${r.seatId===null?' · Chưa gán Seat':''}</small></button>`).join(''):'<p>Không có kết quả phù hợp.</p>';$('.fm15-result-nav').hidden=!searchResults.length;$('[data-result-count]').textContent=`${Math.max(0,resultIndex+1)} / ${searchResults.length}`;}
 function chooseResult(index){if(!searchResults.length)return;resultIndex=(index+searchResults.length)%searchResults.length;const r=searchResults[resultIndex];$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');$('[data-result-count]').textContent=`${resultIndex+1} / ${searchResults.length}`;focusTarget(r);}
 function focusTarget(r){let seatId=null;
  if(r.type==='seat')seatId=r.id;else if(r.type==='bag')seatId=r.seatId;else if(r.type==='worker'||r.type==='machine'){seatId=byId(r.type==='worker'?d.workers:d.machines,r.id)?.seatId||null;if(!seatId){s.resourceTab=r.type==='machine'?2:3;s.resources=true;renderResources();announce('Nguồn lực chưa có Seat; xem tại danh sách nguồn lực.');return;}}
  if(seatId){focusIds=new Set([seatId]);openGroupsFor(seatId);selectSeat(seatId);reveal(map.querySelector(`[data-seat="${CSS.escape(seatId)}"]`));return;}
  const list=seats().filter(x=>r.type==='mo'?d.bags.some(b=>b.mo===r.id&&b.seatId===x.id):r.type==='line'?x.lineId===r.id:x.wcId===r.id);focusIds=new Set(list.map(x=>x.id));list.forEach(x=>openGroupsFor(x.id));renderMap();reveal(map.querySelector(r.type==='line'?`[data-line="${CSS.escape(r.id)}"]`:r.type==='wc'?`[data-wc="${CSS.escape(r.id)}"]`:`[data-seat="${CSS.escape(list[0]?.id||'')}"]`));}
 function openGroupsFor(seatId){const seat=byId(d.seats,seatId);if(!seat)return;delete s.collapsed[seat.lineId||'outside-'+seat.unitId];}
 function resetSearch(render=true){search.value='';searchResults=[];resultIndex=-1;focusIds.clear();$('.fm15-results').hidden=true;$('.fm15-result-nav').hidden=true;search.setAttribute('aria-expanded','false');if(render&&s.view==='map')renderMap();}
 function announce(text){$('[data-refreshed]').textContent=text;}

 /* Resource panel: the V1 five read-only lists, unchanged rules. */
 const resourceNames=['Công nhân rảnh','Máy rảnh','Máy chưa gán Seat','Công nhân chưa gán Seat','Tất cả công nhân'];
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
  $('.fm15-resource-content').innerHTML=`<span class="ff-control fm15-resource-search" data-ff-text="search"><input class="ff-input" data-resource-search aria-label="Tìm nguồn lực" placeholder="Tìm mã hoặc tên…" value="${esc(s.resourceSearch||'')}"></span>`+(list.length?`<table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${list.map(r=>`<tr>${machines?'':'<td>'+person(r)+'</td>'}${[...(machines?[r.code,r.name]:[]),byId(d.workcenters,r.wcId)?.code||'—',r.seatId?`<button class="fm15-link" data-locate-seat="${esc(r.seatId)}">${esc(byId(d.seats,r.seatId)?.code)}</button>`:'Chưa có Seat',...(tab<2?[r.idleSince,...(tab===0?[r.seatId?'Có Seat':'Chưa có Seat']:[])]:tab===4?[r.grade,r.seatId?seatBags(r.seatId).length:0,'Chưa xác minh']:[])].map((v,i)=>`<td>${v===r.idleSince&&v?SEVAGO_CELL.view({key:'idleSince',type:'datetime'},v):String(v).startsWith('<button')?v:esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'<p class="fm15-muted">Không có nguồn lực phù hợp.</p>');}

 /* States: Loading / Empty / No results / API Error / Partial (disconnected banner) / No permission — kept separate. */
 function renderState(){const el=$('.fm15-state');let html='';
  if(!permitted())html=`<div class="fm15-state-box" data-state="no-permission">${icon('alert',28)}<strong>Không có quyền xem trang Layout Nhà máy</strong><p>Tài khoản có quyền module Thực thi sản xuất nhưng chưa được cấp quyền trang này. Liên hệ quản trị hệ thống.</p></div>`;
  else if(loading)html=`<div class="fm15-state-box" data-state="loading">${SEVAGO_LOADING.markup()}<p>Đang tải Layout…</p></div>`;
  else if(s.scenario==='error')html=`<div class="fm15-state-box" data-state="error">${icon('alert',28)}<strong>Không thể tải Layout</strong><p>Lỗi API mô phỏng. Thử lại chỉ đọc lại dữ liệu, không gửi thao tác thay đổi.</p><button class="btn" data-fm="retry">Thử lại</button></div>`;
  else if(s.view==='map'&&seats().length&&s.mode==='monitor'&&filtering()&&!seats().some(matches))html=`<div class="fm15-state-box is-inline" data-state="no-results">${icon('search',24)}<strong>Không có vị trí phù hợp</strong><p>Bộ lọc hoặc tìm kiếm không khớp Seat nào trong phạm vi.</p><button class="btn" data-fm="reset-filters">Đặt lại lọc</button></div>`;
  el.innerHTML=html;el.hidden=!html;el.dataset.state=html?el.firstElementChild.dataset.state:'';
  const blocking=Boolean(html)&&!html.includes('is-inline');$('.fm15-overview').classList.toggle('is-blocked',blocking);$('.fm15-map-wrap').classList.toggle('is-blocked',blocking);
  $('.fm15-kpis').hidden=!permitted()||s.scenario==='error';}

 function render(){
  const monitor=s.mode==='monitor';if(!monitor)s.view='map';
  layout.setTabs({primary:s.view});layout.primary.hidden=!monitor;
  headerActions();
  headerButtons.builder.disabled=!canEdit()||!permitted();headerButtons.builder.title=canEdit()?'Xem cấu trúc Layout (chỉ xem, như V1)':'Vai trò hiện tại không có quyền Chỉnh sửa Layout (demo).';
  section.dataset.view=s.view;section.dataset.mode=s.mode;
  $('[data-banner=builder]').hidden=monitor;$('[data-banner=disconnected]').hidden=s.connected||!permitted();
  $('.fm15-scope').hidden=!s.scopeOpen;$('.fm15-scope-open').hidden=s.scopeOpen;
  scopeControls();renderTree();renderKpis();renderState();
  if(s.view==='overview')renderOverview();else renderMap();
  renderInspector();renderResources();}
 function setView(view,{fromTab=false,line='',wc='',unit}={}){if(s.mode!=='monitor')return;s.view=view;
  if(view==='map'){if(unit!==undefined)s.unitId=unit;s.lineId=line;s.wcId=wc;s.seatId='';if(fromTab){s.lineId=s.wcId='';}resetSearch(false);}
  render();if(view==='map')requestAnimationFrame(()=>{if(line||wc)reveal(map.querySelector(wc?`[data-wc="${CSS.escape(wc)}"]`:`[data-line="${CSS.escape(line)}"]`),{center:false});else{canvas.scrollTop=s.scrollTop;canvas.scrollLeft=s.scrollLeft;}scheduleMini();});}
 // Scope change: reset dependents (V1 rule), drop search/selection that may belong to another scope.
 function setScope(key,value){s[key]=value;for(const k of scopeOptions.slice(scopeOptions.indexOf(key)+1))s[k]='';resetSearch(false);
  if(s.selected){const seat=byId(d.seats,s.selected);if(!seat||!scoped(seat))s.selected=null;}
  if(key==='seatId'&&value){s.selected=value;}
  render();if(s.view==='map'&&key==='seatId'&&value)requestAnimationFrame(()=>reveal(map.querySelector(`[data-seat="${CSS.escape(value)}"]`)));}
 // Refresh = re-read the same source (demo: local fixture). Token guards stale responses after a scope change.
 function refresh(){const token=++loadToken,scopeKey=JSON.stringify([s.siteId,s.unitId]);loading=true;renderState();
  setTimeout(()=>{if(token!==loadToken)return;loading=false;if(JSON.stringify([s.siteId,s.unitId])!==scopeKey){render();return;}
   if(s.selected&&!byId(d.seats,s.selected))s.selected=null;render();announce('Cập nhật '+new Date().toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit',second:'2-digit'}));},350);}

 /* Events. */
 section.addEventListener('click',e=>{const b=e.target.closest('button,[data-fm=close-inspector]');if(!b||!section.contains(b))return;
  if(b.dataset.seat){if(!dragMoved)selectSeat(b.dataset.seat);return;}
  if(b.dataset.mode){if(b.dataset.mode==='builder'&&!canEdit())return;s.mode=b.dataset.mode;if(s.mode==='builder')closeInspector(false);render();return;}
  if(b.dataset.tree){if(b.dataset.tree==='all'){s.unitId=s.lineId=s.wcId=s.seatId='';s.selected=null;resetSearch(false);render();return;}
   if(b.dataset.tree==='unit'){setScope('unitId',b.dataset.target);return;}
   const r=byId(b.dataset.tree==='line'?d.lines:d.workcenters,b.dataset.target);s.unitId=r.unitId;setView('map',{line:b.dataset.tree==='line'?r.id:(r.lineId||''),wc:b.dataset.tree==='wc'?r.id:''});return;}
  if(b.dataset.openMap){const kind=b.dataset.openMap,id=b.dataset.target;if(kind==='unit')setView('map',{unit:id});else if(kind==='line')setView('map',{line:id});else{const w=byId(d.workcenters,id);setView('map',{line:w.lineId||'',wc:id});}return;}
  if(b.dataset.openResource!==undefined){s.resourceTab=Number(b.dataset.openResource);s.resources=true;renderResources();$('.fm15-resource').scrollIntoView({block:'nearest'});return;}
  if(b.dataset.collapse){s.collapsed[b.dataset.collapse]=!s.collapsed[b.dataset.collapse];renderMap();return;}
  if(b.dataset.result!==undefined){chooseResult(Number(b.dataset.result));return;}
  if(b.dataset.inspTab){s.inspectorTab=b.dataset.inspTab;renderInspector();$(`[data-insp-tab="${b.dataset.inspTab}"]`)?.focus();return;}
  if(b.dataset.bagOpen){openBag(b.dataset.bagOpen,b);return;}
  if(b.dataset.resourceTab!==undefined){s.resourceTab=Number(b.dataset.resourceTab);s.resourceSearch='';renderResources();return;}
  if(b.dataset.locateSeat){const seat=byId(d.seats,b.dataset.locateSeat);if(seat){s.unitId=seat.unitId;setView('map',{unit:seat.unitId});openGroupsFor(seat.id);selectSeat(seat.id);requestAnimationFrame(()=>reveal(map.querySelector(`[data-seat="${CSS.escape(seat.id)}"]`)));}return;}
  switch(b.dataset.fm){
   case'scope':s.scopeOpen=!s.scopeOpen;render();break;
   case'resources':s.resources=!s.resources;renderResources();break;
   case'refresh':refresh();break;
   case'retry':s.scenario='normal';refresh();break;
   case'reconnect':s.connected=true;s.scenario='normal';render();break;
   case'reset-filters':s.lineId=s.wcId=s.seatId='';s.statusFilter=s.resourceFilter='';resetSearch(false);render();break;
   case'close-inspector':closeInspector();break;
   case'zoom-in':setZoom(s.zoom+.1);break;case'zoom-out':setZoom(s.zoom-.1);break;case'fit':fit();break;
   case'prev':chooseResult(resultIndex-1);break;case'next':chooseResult(resultIndex+1);break;
   case'fullscreen':(async()=>{try{if(document.fullscreenElement===section)await document.exitFullscreen();else await section.requestFullscreen();}catch{announce('Trình duyệt chưa cho phép toàn màn hình.');}})();break;}});
 section.addEventListener('dblclick',e=>{const node=e.target.closest('[data-bag]');if(node)openBag(node.dataset.bag,node);});
 section.addEventListener('change',e=>{const t=e.target,key=t.dataset.scope;
  if(key){setScope(key,t.value);return;}
  if(t.matches('[data-status-filter]')){s.statusFilter=t.value;afterFilter();return;}
  if(t.matches('[data-resource-filter]')){s.resourceFilter=t.value;afterFilter();return;}
  if(t.matches('[data-resource-line],[data-resource-wc]')){renderResources();return;}
  if(t.matches('[data-role]')){s.role=t.value;if(!canEdit()&&s.mode==='builder')s.mode='monitor';render();return;}
  if(t.matches('[data-scenario]')){s.scenario=t.value;s.connected=t.value!=='disconnected';if(t.value==='empty')s.siteId='site-empty';else if(s.siteId==='site-empty')s.siteId='site-1';
   if(t.value==='empty'){s.unitId=s.lineId=s.wcId=s.seatId='';}s.selected=null;resetSearch(false);render();}});
 // A filter that hides the selected Seat closes the inspector (no stale panel).
 function afterFilter(){if(s.selected){const seat=byId(d.seats,s.selected);if(seat&&!matches(seat))closeInspector(false);}renderMap();renderState();}
 section.addEventListener('input',e=>{if(e.target.matches('[data-unit-search]')){s.unitQuery=e.target.value;renderTree();return;}
  if(e.target.matches('[data-resource-search]')){const pos=e.target.selectionStart;s.resourceSearch=e.target.value;renderResources();const input=$('[data-resource-search]');input.focus();input.setSelectionRange(pos,pos);}});
 search.addEventListener('input',()=>{clearTimeout(searchTimer);if(!search.value)resetSearch();else searchTimer=setTimeout(searchNow,300);});
 search.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(!searchResults.length)searchNow();resultIndex=(resultIndex+(e.key==='ArrowDown'?1:-1)+searchResults.length)%Math.max(1,searchResults.length);showResults();}if(e.key==='Enter'){e.preventDefault();if(searchTimer)searchNow();chooseResult(Math.max(0,resultIndex));}});
 const outside=e=>{if(!active)return;if(!e.target.closest?.('.fm15-search')){$('.fm15-results').hidden=true;search.setAttribute('aria-expanded','false');}};
 const keyboard=e=>{if(!active||section.closest('[hidden]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='f'&&s.view==='map'){e.preventDefault();search.focus();search.select();}
  if(e.key==='Escape'){if(document.querySelector('.fm-bag-modal[open],dialog[open]'))return;if(s.selected){closeInspector();return;}if(search.value||focusIds.size)resetSearch();}};
 document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keyboard);
 // Pan by dragging the map background (scroll only; no coordinate changes). Ctrl/⌘ + wheel zooms.
 canvas.addEventListener('pointerdown',e=>{if(e.button!==0||e.target.closest('button'))return;drag={x:e.clientX,y:e.clientY,l:canvas.scrollLeft,t:canvas.scrollTop};dragMoved=false;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)dragMoved=true;if(dragMoved){canvas.scrollLeft=drag.l-dx;canvas.scrollTop=drag.t-dy;}});
 const endDrag=()=>{drag=null;setTimeout(()=>{dragMoved=false;},0);};canvas.addEventListener('pointerup',endDrag);canvas.addEventListener('pointercancel',endDrag);
 canvas.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();setZoom(s.zoom*(e.deltaY<0?1.1:.9));},{passive:false});
 canvas.addEventListener('scroll',()=>{s.scrollLeft=canvas.scrollLeft;s.scrollTop=canvas.scrollTop;scheduleMini();},{passive:true});
 $('.fm15-minimap').addEventListener('pointerdown',e=>{const r=e.currentTarget.getBoundingClientRect(),vb=e.currentTarget.viewBox.baseVal;const sc=Math.min(r.width/vb.width,r.height/vb.height),ox=(r.width-vb.width*sc)/2,oy=(r.height-vb.height*sc)/2;canvas.scrollLeft=(e.clientX-r.left-ox)/sc-canvas.clientWidth/2;canvas.scrollTop=(e.clientY-r.top-oy)/sc-canvas.clientHeight/2;scheduleMini();});
 const observer=new ResizeObserver(()=>{if(active)scheduleMini();});observer.observe(canvas);
 render();

 return {
  activate(){active=true;render();requestAnimationFrame(()=>{if(s.view==='map'){canvas.scrollTop=s.scrollTop;canvas.scrollLeft=s.scrollLeft;}scheduleMini();});},
  deactivate(){active=false;bagModal.close(true);clearTimeout(searchTimer);$('.fm15-results').hidden=true;},
  destroy(){active=false;observer.disconnect();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keyboard);watchers.forEach(w=>w?.destroy?.());bagModal.close(true);layout.destroy();},
  snapshot:()=>({ready:true,ui:'1.5',view:s.view,mode:s.mode,role:s.role,scenario:s.scenario,state:$('.fm15-state').dataset.state||'',scope:{site:s.siteId,unit:s.unitId,line:s.lineId,wc:s.wcId,seat:s.seatId},selected:s.selected,inspectorTab:s.inspectorTab,inspectorOpen:!$('.fm15-inspector').hidden,zoom:s.zoom,connected:s.connected,
   counts:{seats:seats().length,workcenters:wcs().length,workers:d.workers.filter(scoped).length,machines:d.machines.filter(scoped).length,parentBags:kpis().parentBags},totalSeats:d.seats.length,
   rendered:{seats:map.querySelectorAll('[data-seat]').length,uniqueSeats:new Set([...map.querySelectorAll('[data-seat]')].map(n=>n.dataset.seat)).size,matching:seats().filter(r=>!filtering()||matches(r)).length},
   highlighted:[...focusIds],searchResults:searchResults.length,resources:s.resources,resourceTab:s.resourceTab,mutationsEnabled:false})};
}});
