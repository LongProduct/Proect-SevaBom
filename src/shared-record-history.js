/* SEVAGO Master Record History · v1.0-draft (2026-12-28, Pending Product Design Review).
   One shared history for Record Detail: RecordHistoryTrigger · RecordHistoryDrawer · ActivityTimeline · HistoryEventItem ·
   FieldChangeDiff · TableChangeLog · HistoryDetailDialog. Composition only: Master Drawer / Master Dialog (stacked Detail
   Dialog), Shared Button, Standard Tabs (.sr-record-tabs), Form Fields (search + filters), Shared Value Renderer
   (SEVAGO_RECORD_LAYOUT.value → Record Fields / Cell Renderer / Numeric Standard), People avatar, Loading.
   Business data, permissions and the data provider come from the caller; this file holds no module rule.
   Spec: docs/components/MASTER_RECORD_HISTORY.md */
window.SEVAGO_RECORD_HISTORY=(()=>{
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
 const isEmpty=v=>v==null||v===''||Array.isArray(v)&&!v.length;
 const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
 const LONG_TYPES=new Set(['longtext','textarea','richtext']);
 const CATEGORIES=Object.freeze({all:'Tất cả',changes:'Thay đổi',activity:'Hoạt động',approval:'Phê duyệt'});
 // Action registry: label, category, semantic tone (never Brand Green for everything) and icon. Modules may pass their own title.
 const ACTIONS=Object.freeze({
  create:{label:'Tạo bản ghi',category:'activity',tone:'green',icon:'add'},
  update:{label:'Cập nhật thông tin',category:'changes',tone:'blue',icon:'edit'},
  rows:{label:'Cập nhật dữ liệu bảng',category:'changes',tone:'blue',icon:'table_rows'},
  attachment:{label:'Cập nhật tài liệu đính kèm',category:'changes',tone:'neutral',icon:'attach_file'},
  assign:{label:'Thay đổi người phụ trách',category:'changes',tone:'blue',icon:'user_check'},
  request:{label:'Gửi yêu cầu',category:'activity',tone:'blue',icon:'send'},
  forward:{label:'Chuyển tiếp',category:'activity',tone:'neutral',icon:'arrow_right'},
  cancel:{label:'Hủy phiếu',category:'activity',tone:'red',icon:'x_circle'},
  system:{label:'Thao tác hệ thống',category:'activity',tone:'neutral',icon:'cpu'},
  'approval-submit':{label:'Gửi phê duyệt',category:'approval',tone:'blue',icon:'send'},
  'approval-approve':{label:'Chấp thuận',category:'approval',tone:'green',icon:'check_circle'},
  'approval-reject':{label:'Từ chối',category:'approval',tone:'red',icon:'x_circle'},
  'approval-request-changes':{label:'Yêu cầu chỉnh sửa',category:'approval',tone:'amber',icon:'edit'},
  'approval-return':{label:'Hoàn trả',category:'approval',tone:'amber',icon:'undo'},
  'approval-recall':{label:'Thu hồi',category:'approval',tone:'neutral',icon:'redo'},
  'approval-reassign':{label:'Chuyển người duyệt',category:'approval',tone:'neutral',icon:'swap_horiz'}});
 const OPS=Object.freeze({added:{label:'Thêm mới',icon:'add',tone:'green'},updated:{label:'Cập nhật',icon:'edit',tone:'blue'},removed:{label:'Xóa',icon:'delete',tone:'red'}});
 const SOURCES=Object.freeze({user:'Người dùng',system:'Hệ thống'});
 const actionOf=e=>ACTIONS[e.action]||ACTIONS.update;
 const categoryOf=e=>e.category||actionOf(e).category;
 const titleOf=e=>e.title||actionOf(e).label;
 const personName=p=>p?window.SEVAGO_PERSON?.format?.(p)||p.fullName||p.name||p.label||'':'';
 const actorName=e=>e.source==='system'?(e.actorLabel||'Hệ thống'):personName(e.actor)||'Chưa xác định';
 let seq=0;

 /* ---------- dates: grouping Hôm nay / Hôm qua / dd/MM/yyyy (local time) ---------- */
 const pad=n=>String(n).padStart(2,'0');
 const toDate=v=>v instanceof Date?v:new Date(String(v||'').length===10?v+'T00:00':v);
 const dayKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
 const dmy=d=>pad(d.getDate())+'/'+pad(d.getMonth()+1)+'/'+d.getFullYear();
 const hm=d=>pad(d.getHours())+':'+pad(d.getMinutes());
 function dayLabel(at,now=new Date()){const d=toDate(at),t=toDate(now),y=new Date(t);y.setDate(t.getDate()-1);return dayKey(d)===dayKey(t)?'Hôm nay':dayKey(d)===dayKey(y)?'Hôm qua':dmy(d);}
 const fullTime=at=>{const d=toDate(at);return isNaN(d)?String(at||''):dmy(d)+' '+hm(d);};

 /* ---------- normalize: drop unchanged fields, apply field visibility (UI layer only; the API enforces access) ---------- */
 function access(change,cfg){if(change.restricted)return 'restricted';if(cfg.fields&&!cfg.fields.includes(change.key))return 'hidden';return cfg.fieldAccess?.(change)||'visible';}
 function normalize(e,cfg={}){const changes=[],hidden=[];for(const c of e.changes||[]){if(same(c.before,c.after))continue;const a=access(c,cfg);if(a==='hidden')hidden.push(c);else changes.push({...c,restricted:a==='restricted'});}
  const rows=(e.rows||[]).map(r=>({...r,changes:(r.changes||[]).filter(c=>!same(c.before,c.after)).map(c=>{const a=access(c,cfg);return a==='hidden'?null:{...c,restricted:a==='restricted'};}).filter(Boolean)}));
  return {...e,source:e.source==='system'?'system':'user',category:categoryOf(e),changes,rows,attachments:e.attachments||[],hiddenCount:hidden.length+(e.hiddenCount||0)};}

 /* ---------- plain text (search) ---------- */
 function plain(v){if(isEmpty(v))return '';if(Array.isArray(v))return v.map(plain).join(', ');if(typeof v==='object')return v.label||v.name||personName(v)||'';return String(v);}
 function searchText(e){return fold([actorName(e),titleOf(e),e.summary,e.reason,e.note,...(e.changes||[]).flatMap(c=>[c.label,c.restricted?'':plain(c.before),c.restricted?'':plain(c.after)]),...(e.rows||[]).flatMap(r=>[r.table,r.key,r.label,...(r.changes||[]).flatMap(c=>[c.label,plain(c.before),plain(c.after)])]),...(e.attachments||[]).map(a=>a.name)].filter(Boolean).join(' '));}
 // filters: {actor, action, source, from, to} (strings; '' = all). Used by memoryProvider and the API contract example.
 function match(e,{category='all',categories,query='',filters={}}={}){
  if(categories&&!categories.includes(e.category))return false;if(category!=='all'&&e.category!==category)return false;
  if(filters.actor&&actorKey(e)!==filters.actor)return false;
  if(filters.action&&e.action!==filters.action)return false;if(filters.source&&e.source!==filters.source)return false;
  const d=dayKey(toDate(e.at));if(filters.from&&d<filters.from)return false;if(filters.to&&d>filters.to)return false;
  const q=fold(String(query).trim());return !q||searchText(e).includes(q);}
 const actorKey=e=>e.source==='system'?'system':String(e.actor?.employeeId||e.actor?.id||personName(e.actor));

 /* ---------- Mock / client-side provider (same contract as the proposed API) ---------- */
 // events: array or (recordId) → array. Returns provider(params) → Promise<{items,total,nextCursor,counts,facets}>.
 // fieldAccess / fields: applied before search, as an API would (restricted values never searchable, hidden fields never sent).
 function memoryProvider(events,{delay=240,fail=false,deny=false,fieldAccess,fields}={}){
  return ({recordId,category='all',categories,query,filters,cursor=0,limit=20,signal}={})=>new Promise((resolve,reject)=>{const t=setTimeout(()=>{
   if(signal?.aborted)return;const st=typeof fail==='function'?fail():fail;if(typeof deny==='function'?deny():deny){const err=new Error('Bạn không có quyền xem lịch sử của bản ghi này.');err.status=403;reject(err);return;}
   if(st){reject(new Error('Không thể tải lịch sử (Mock API error).'));return;}
   const all=(typeof events==='function'?events(recordId):events).filter(e=>e.recordId==null||e.recordId===recordId).map(e=>fieldAccess||fields?normalize(e,{fieldAccess,fields}):{...e,category:categoryOf(e),source:e.source==='system'?'system':'user'}).sort((a,b)=>toDate(b.at)-toDate(a.at));
   const allowed=all.filter(e=>!categories||categories.includes(e.category)),scoped=allowed.filter(e=>match(e,{categories,query,filters}));
   const items=scoped.filter(e=>category==='all'||e.category===category),start=Number(cursor)||0,page=items.slice(start,start+limit);
   const counts={all:scoped.length};for(const k of Object.keys(CATEGORIES))if(k!=='all')counts[k]=scoped.filter(e=>e.category===k).length;
   const actors=new Map(),actions=new Map();for(const e of allowed){actors.set(actorKey(e),actorName(e));actions.set(e.action,titleOf({action:e.action}));}
   resolve({recordId,items:page,total:items.length,nextCursor:start+limit<items.length?start+limit:null,counts,facets:{actors:[...actors].map(([value,label])=>({value,label})),actions:[...actions].map(([value,label])=>({value,label}))}});},Number(delay)||0);
   signal?.addEventListener('abort',()=>{clearTimeout(t);},{once:true});});}

 /* ---------- FieldChangeDiff ---------- */
 const V=()=>window.SEVAGO_RECORD_LAYOUT;
 function valueHTML(c,v,{full=false}={}){
  if(c.restricted)return `<span class="srh-restricted" title="Bạn không có quyền xem giá trị này">${icon('lock',14)}<span>Bị hạn chế</span></span>`;
  if(isEmpty(v))return '<span class="srh-empty">Trống</span>';
  const type=c.type||'text';
  if(type==='boolean')return `<span>${v?'Có':'Không'}</span>`;
  if(LONG_TYPES.has(type))return full?`<span class="srh-long">${esc(v)}</span>`:`<span class="srh-clamp">${esc(v)}</span>`;
  if(type==='attachment'){const files=Array.isArray(v)?v:[v];return `<span class="srh-files">${files.map(f=>`<span class="srh-file">${icon('attach_file',14)}<span>${esc(f.name||f)}</span></span>`).join('')}</span>`;}
  if(type==='image'){const src=typeof v==='object'?v.src||v.url:v;return src?`<img class="srh-thumb" src="${esc(src)}" alt="${esc(c.label||'Hình ảnh')}" loading="lazy">`:'<span class="srh-empty">Trống</span>';}
  if(type==='multiselect'&&Array.isArray(v))return `<span class="srh-tags">${v.map(x=>`<span class="srh-tag">${esc(plain(x))}</span>`).join('')}</span>`;
  try{return V()?.value?V().value({...c,type},v):esc(plain(v));}catch{return esc(plain(v));}}
 // diff(changes, {layout:'auto'|'inline'|'table'}) → HTML. Inline = one field; table = several fields with Trước / Sau labels.
 function diff(changes,{layout='auto',full=false}={}){const list=changes||[];if(!list.length)return '';
  if(layout==='inline'||layout==='auto'&&list.length===1){const c=list[0];return `<div class="srh-diff-inline" data-field="${esc(c.key)}"><span class="srh-field">${esc(c.label)}:</span> <span class="srh-old" data-diff="before"><span class="sr-only">Trước thay đổi: </span>${valueHTML(c,c.before,{full})}</span><span class="srh-arrow" aria-hidden="true">${icon('arrow_right',14)}</span><span class="srh-new" data-diff="after"><span class="sr-only">Sau thay đổi: </span>${valueHTML(c,c.after,{full})}</span></div>`;}
  return `<div class="srh-table-wrap"><table class="srh-diff-table"><thead><tr><th scope="col">Trường dữ liệu</th><th scope="col">Trước thay đổi</th><th scope="col">Sau thay đổi</th></tr></thead><tbody>${list.map(c=>`<tr data-field="${esc(c.key)}"><th scope="row">${esc(c.label)}</th><td><span class="srh-old" data-diff="before">${valueHTML(c,c.before,{full})}</span></td><td><span class="srh-new" data-diff="after">${valueHTML(c,c.after,{full})}</span></td></tr>`).join('')}</tbody></table></div>`;}

 /* ---------- TableChangeLog: stable row key, never the row position ---------- */
 function rowSummary(rows){const n={added:0,updated:0,removed:0};for(const r of rows)n[r.op]=(n[r.op]||0)+1;return n;}
 function rowLine(r,{full=false}={}){const op=OPS[r.op]||OPS.updated;const inline=(r.changes||[]).map(c=>`<span class="srh-row-change"><span class="srh-field">${esc(c.label)}</span> <span class="srh-old" data-diff="before">${valueHTML(c,c.before,{full})}</span><span class="srh-arrow" aria-hidden="true">${icon('arrow_right',12)}</span><span class="srh-new" data-diff="after">${valueHTML(c,c.after,{full})}</span></span>`).join('');
  return `<li class="srh-row" data-op="${esc(r.op)}" data-row-key="${esc(r.key)}"><span class="srh-op" data-tone="${op.tone}">${icon(op.icon,12)}<span>${op.label}</span></span><span class="srh-row-text"><b>${esc(r.key)}</b>${r.label?` — ${esc(r.label)}`:''}${inline?`<span class="srh-row-changes">${inline}</span>`:''}</span></li>`;}
 function counts(rows){const n=rowSummary(rows);return `<div class="srh-row-summary">${['added','updated','removed'].filter(k=>n[k]).map(k=>`<span class="srh-op" data-tone="${OPS[k].tone}" data-op="${k}">${icon(OPS[k].icon,12)}<span>${OPS[k].label}: ${n[k]} dòng</span></span>`).join('')}</div>`;}
 // tableLog(rows, {limit}) → HTML. More rows than the limit → counts per operation (Thêm mới: 3 dòng …).
 function tableLog(rows,{limit=3,full=false}={}){const list=rows||[];if(!list.length)return '';const groups=new Map();for(const r of list){const k=r.table||'';if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r);}
  return [...groups].map(([table,items])=>`<div class="srh-table-log" data-table="${esc(table)}">${table?`<span class="srh-table-name">${icon('table_rows',14)}${esc(table)}</span>`:''}${!full&&items.length>limit?counts(items):`${full&&items.length>1?counts(items):''}<ul class="srh-rows">${items.map(r=>rowLine(r,{full})).join('')}</ul>`}</div>`).join('');}

 /* ---------- HistoryEventItem ---------- */
 const isLong=c=>LONG_TYPES.has(c.type)||String(plain(c.before)).length+String(plain(c.after)).length>80;
 function hasDetail(e,cfg={}){return Boolean(e.detail)||e.changes.length>=2||e.changes.some(isLong)||cfg.tableLog!==false&&e.rows.length>0||e.attachments.length>2||String(e.reason||'').length>140;}
 function marker(e){const a=actionOf(e);const face=e.source==='system'?`<span class="srh-system" aria-hidden="true">${icon('cpu',16)}</span>`:SEVAGO_PEOPLE.avatar(e.actor||{fullName:'?'},{size:32});return `<span class="srh-marker">${face}<span class="srh-badge" data-tone="${a.tone}" aria-hidden="true">${icon(a.icon,10)}</span></span>`;}
 function content(e,cfg={}){const parts=[],c=e.changes;
  if(e.summary)parts.push(`<p class="srh-summary">${esc(e.summary)}</p>`);
  if(c.length===1&&!isLong(c[0])&&cfg.fieldDiff!==false)parts.push(diff(c,{layout:'inline'}));
  else if(c.length===1)parts.push(`<p class="srh-summary">Đã thay đổi <b>${esc(c[0].label)}</b>${isLong(c[0])?' (nội dung dài)':''}</p>`);
  else if(c.length>1){const names=c.slice(0,3).map(x=>x.label).join(', ')+(c.length>3?' +'+(c.length-3):'');if(!e.summary)parts.push(`<p class="srh-summary">Đã thay đổi ${c.length} trường thông tin</p>`);parts.push(`<p class="srh-fields" title="${esc(c.map(x=>x.label).join(', '))}">${esc(names)}</p>`);}
  if(e.rows.length)parts.push(cfg.tableLog===false?`<p class="srh-summary">Cập nhật ${e.rows.length} dòng dữ liệu</p>`:tableLog(e.rows,{limit:3}));
  if(e.attachments.length){const a=e.attachments;parts.push(a.length>2?`<p class="srh-summary">${icon('attach_file',14)} ${['added','removed'].map(k=>{const n=a.filter(x=>x.op===k).length;return n?(k==='added'?'Thêm ':'Xóa ')+n+' tệp':'';}).filter(Boolean).join(' · ')}</p>`:`<ul class="srh-rows">${a.map(x=>`<li class="srh-row" data-op="${esc(x.op)}"><span class="srh-op" data-tone="${OPS[x.op]?.tone||'neutral'}">${icon(x.op==='removed'?'delete':'attach_file',12)}<span>${x.op==='removed'?'Xóa tệp':'Thêm tệp'}</span></span><span class="srh-row-text">${esc(x.name)}</span></li>`).join('')}</ul>`);}
  if(e.hiddenCount)parts.push(`<p class="srh-muted">${icon('lock',12)} ${e.hiddenCount} thay đổi bị ẩn theo quyền xem</p>`);
  if(e.reason)parts.push(`<p class="srh-reason" title="${esc(e.reason)}"><span>${esc(e.reasonLabel||'Lý do')}:</span> ${esc(e.reason)}</p>`);
  if(e.note)parts.push(`<p class="srh-note" title="${esc(e.note)}">${esc(e.note)}</p>`);
  return parts.join('');}
 // eventItem(event, cfg) → <li> HTML. event must be normalize()d.
 function eventItem(e,cfg={}){const a=actionOf(e),d=toDate(e.at),name=actorName(e);
  return `<li class="srh-event" data-event-id="${esc(e.id)}" data-category="${esc(e.category)}" data-source="${esc(e.source)}" data-tone="${a.tone}">${marker(e)}<div class="srh-event-body">
   <div class="srh-event-head"><strong class="srh-actor" title="${esc(name)}">${esc(name)}</strong>${e.source==='system'?'<span class="srh-source">Tự động</span>':''}</div>
   <div class="srh-meta"><time datetime="${esc(e.at)}" title="${esc(fullTime(e.at))}">${isNaN(d)?'':hm(d)}</time><span aria-hidden="true">·</span><span class="srh-action" data-tone="${a.tone}">${esc(titleOf(e))}</span></div>
   <div class="srh-content">${content(e,cfg)}</div>${hasDetail(e,cfg)?`<button type="button" class="btn btn-ghost srh-detail-btn" data-history-detail="${esc(e.id)}">Xem chi tiết</button>`:''}</div></li>`;}

 /* ---------- ActivityTimeline: newest first, grouped by day ---------- */
 function timelineHTML(events,cfg={}){const groups=new Map();for(const e of events){const k=dayKey(toDate(e.at));if(!groups.has(k))groups.set(k,{label:dayLabel(e.at,cfg.now),items:[]});groups.get(k).items.push(e);}
  return [...groups].map(([k,g])=>`<section class="srh-day" data-day="${k}"><h3 class="srh-day-label">${esc(g.label)}</h3><ol class="srh-events">${g.items.map(e=>eventItem(e,cfg)).join('')}</ol></section>`).join('');}
 // timeline(host, {events, now, fieldDiff, tableLog, onDetail}) → {update(events), destroy()}. Standalone use (e.g. a Context Panel).
 function timeline(host,cfg={}){const life=new AbortController();host.classList.add('srh-timeline');let list=[];
  const paint=events=>{list=(events||[]).map(e=>normalize(e,cfg)).sort((a,b)=>toDate(b.at)-toDate(a.at));host.innerHTML=list.length?timelineHTML(list,cfg):'<p class="srh-muted">Chưa có lịch sử.</p>';SEVAGO_PEOPLE.hydrate(host);};
  host.addEventListener('click',ev=>{const b=ev.target.closest('[data-history-detail]');if(!b)return;const e=list.find(x=>String(x.id)===b.dataset.historyDetail);if(e)(cfg.onDetail||detail)(e,{...cfg,returnFocus:b});},{signal:life.signal});
  paint(cfg.events);return {element:host,update:paint,destroy(){life.abort();host.replaceChildren();host.classList.remove('srh-timeline');}};}

 /* ---------- HistoryDetailDialog (Master Dialog, stacked over the Drawer; read-only, no restore/edit/delete) ---------- */
 function detail(e,cfg={}){const a=actionOf(e),wide=e.rows.length>0||e.changes.length>6;
  return SEVAGO_MASTER_DIALOG.open({kind:'detail',size:wide?'2XL':'L',stacked:true,returnFocus:cfg.returnFocus,title:titleOf(e),focus:'close',
   render(body){body.classList.add('srh-detail');const sum=[['Loại hành động',`<span class="srh-action" data-tone="${a.tone}">${esc(a.label)}</span> · ${esc(CATEGORIES[e.category]||'')}`],['Mã bản ghi',esc(cfg.recordCode||cfg.recordId||'—')],['Người thực hiện',e.source==='system'?`${esc(actorName(e))} <span class="srh-source">Tự động</span>`:esc(actorName(e))],['Thời gian thực hiện',esc(fullTime(e.at))],...(e.reason?[[e.reasonLabel||'Lý do',esc(e.reason)]]:[]),...(e.note?[['Ghi chú',esc(e.note)]]:[])];
    body.insertAdjacentHTML('beforeend',`<dl class="smd-summary srh-detail-summary">${sum.map(([k,v])=>`<div class="smd-summary-row"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
    const sec=(title,html,count)=>{if(!html)return;body.insertAdjacentHTML('beforeend',`<section class="smd-section srh-detail-section"><h3 class="smd-section-title">${esc(title)}${count!=null?` <span class="srh-count">${count}</span>`:''}</h3>${html}</section>`);};
    if(e.summary)sec('Nội dung',`<p class="srh-summary">${esc(e.summary)}</p>`);
    sec('Trường thay đổi',e.changes.length?diff(e.changes,{layout:'table',full:true}):'',e.changes.length||null);
    if(e.hiddenCount)sec('Giới hạn quyền xem',`<p class="srh-muted">${icon('lock',12)} ${e.hiddenCount} thay đổi không hiển thị theo quyền xem của bạn.</p>`);
    sec('Dòng dữ liệu bị ảnh hưởng',e.rows.length?tableLog(e.rows,{full:true}):'',e.rows.length||null);
    sec('Tài liệu đính kèm',e.attachments.length?`<ul class="srh-rows">${e.attachments.map(x=>`<li class="srh-row" data-op="${esc(x.op)}"><span class="srh-op" data-tone="${OPS[x.op]?.tone||'neutral'}">${icon(x.op==='removed'?'delete':'attach_file',12)}<span>${x.op==='removed'?'Xóa tệp':'Thêm tệp'}</span></span><span class="srh-row-text">${esc(x.name)}${x.size?` <span class="srh-muted">${esc(x.size)}</span>`:''}</span></li>`).join('')}</ul>`:'',e.attachments.length||null);
    SEVAGO_PEOPLE.hydrate(body);return null;},
   actions:[{id:'close',label:'Đóng',close:true}]});}

 /* ---------- RecordHistoryTrigger ---------- */
 // trigger({placement:'header'|'overflow', onOpen}) → {element, action} for Page Actions. No count on the button.
 function trigger({placement='header',onOpen,label='Lịch sử thay đổi'}={}){const overflow=placement==='overflow';const b=SEVAGO_RECORD.button(overflow?label:'','history');b.classList.add('srh-trigger');b.dataset.recordHistoryTrigger=placement;if(!overflow){b.classList.add('is-icon');b.setAttribute('aria-label',label);b.title=label;}b.setAttribute('aria-haspopup','dialog');b.onclick=()=>onOpen?.(b);
  return {element:b,action:overflow?{element:b,priority:0}:{element:b,priority:2,leading:true}};}

 /* ---------- RecordHistoryDrawer ---------- */
 // open(config): {recordId, recordCode, recordName, provider, categories, approval, fieldDiff, tableLog, search, size 'M'|'L',
 // expandable, pageSize, fields, fieldAccess, restrictedNotice, now, returnFocus, title}. Returns the drawer controller.
 function open(cfg={}){const id='srh-'+(++seq),cats=(cfg.categories||['all','changes','activity',...(cfg.approval?['approval']:[])]).filter(k=>CATEGORIES[k]&&(k!=='approval'||cfg.approval!==false));
  const allowed=cats.filter(k=>k!=='all'),pageSize=cfg.pageSize||20,base={recordId:cfg.recordId};
  let category=cats[0]||'all',query='',filters={actor:'',action:'',source:'',from:'',to:''},items=[],next=null,total=0,countsBy={},facets={actors:[],actions:[]},token=0,abort=null,closed=false,expanded=cfg.size==='L',filterOpen=false;
  const controls=[];let search=null,filterHost=null,tabsNav=null,scroll=null,result=null,list=null,body=null,ctl=null;
  ctl=SEVAGO_MASTER_DIALOG.drawer({kind:'history',size:expanded?'L':'M',title:cfg.title||'Lịch sử',returnFocus:cfg.returnFocus,focus:'body',actions:[],
   render(b,c){body=b;c.element.classList.add('srh-drawer');c.element.dataset.recordHistory=String(cfg.recordId??'');c.footer.hidden=true;
    if(cfg.expandable!==false){const x=SEVAGO_RECORD.button('','fullscreen');x.classList.add('srh-expand');x.dataset.historyExpand='';const set=()=>{x.setAttribute('aria-label',expanded?'Thu hẹp':'Mở rộng');x.title=x.getAttribute('aria-label');x.setAttribute('aria-pressed',String(expanded));x.innerHTML=icon(expanded?'fullscreen_exit':'fullscreen',16);};set();
     x.onclick=()=>{expanded=!expanded;c.setWidth(SEVAGO_MASTER_DIALOG.sizes.drawer[expanded?'L':'M']);c.element.dataset.historyWidth=expanded?'expanded':'default';set();};c.element.dataset.historyWidth=expanded?'expanded':'default';c.element.querySelector('.smd-close').before(x);}
    const top=el('div','srh-top');
    if(cfg.recordCode||cfg.recordName){const r=el('p','srh-record');r.innerHTML=`${cfg.recordCode?`<span class="srh-record-code">${esc(cfg.recordCode)}</span>`:''}${cfg.recordName?`<span class="srh-record-name" title="${esc(cfg.recordName)}">${esc(cfg.recordName)}</span>`:''}`;top.append(r);}
    if(cats.length>1){tabsNav=el('nav','sr-record-tabs srh-tabs');tabsNav.setAttribute('role','tablist');tabsNav.setAttribute('aria-label','Loại lịch sử');top.append(tabsNav);paintTabs();
     tabsNav.onclick=e=>{const t=e.target.closest('[data-history-tab]');if(t&&t.dataset.historyTab!==category){category=t.dataset.historyTab;paintTabs();load();}};
     tabsNav.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const a=[...tabsNav.querySelectorAll('[data-history-tab]')],i=a.indexOf(document.activeElement),n=e.key==='Home'?0:e.key==='End'?a.length-1:(i+(e.key==='ArrowRight'?1:-1)+a.length)%a.length;category=a[n].dataset.historyTab;paintTabs();load();tabsNav.querySelector(`[data-history-tab="${category}"]`)?.focus();};}
    if(cfg.search!==false){const tools=el('div','srh-tools'),sh=el('div','srh-search');sh.dataset.historySearch='';tools.append(sh);
     search=SEVAGO_FORM_FIELDS.create({element:sh,bare:true,field:{key:'q',label:'Tìm trong lịch sử',type:'search',placeholder:'Tìm người thực hiện, trường, nội dung…'},value:'',onChange:v=>{query=v||'';clearTimeout(sh._t);sh._t=setTimeout(load,200);}});
     const fb=SEVAGO_RECORD.button('Bộ lọc','filter_alt');fb.classList.add('srh-filter-btn');fb.dataset.historyFilterToggle='';fb.setAttribute('aria-expanded','false');fb.setAttribute('aria-controls',id+'-filters');tools.append(fb);top.append(tools);
     filterHost=el('div','srh-filters');filterHost.id=id+'-filters';filterHost.hidden=true;top.append(filterHost);fb.onclick=()=>{filterOpen=!filterOpen;filterHost.hidden=!filterOpen;fb.setAttribute('aria-expanded',String(filterOpen));if(filterOpen)paintFilters();};}
    if(cfg.restrictedNotice){const n=el('p','srh-notice');n.innerHTML=`${icon('lock',14)}<span>${esc(cfg.restrictedNotice)}</span>`;top.append(n);}
    result=el('div','srh-result');result.setAttribute('aria-live','polite');top.append(result);
    scroll=el('div','srh-scroll');scroll.tabIndex=-1;scroll.setAttribute('aria-label','Danh sách lịch sử');list=el('div','srh-list');scroll.append(list);b.append(top,scroll);
    scroll.addEventListener('click',onClick);result.addEventListener('click',onClick);load();
    return {destroy(){closed=true;abort?.abort();search?.destroy();controls.splice(0).forEach(x=>x.destroy());},focus(){(search?.focus?search:null)?.focus();if(!c.element.contains(document.activeElement))c.element.querySelector('.srh-tabs [aria-selected=true]')?.focus();}};},
   onClose:()=>{closed=true;abort?.abort();cfg.onClose?.();}}).controller;
  function paintTabs(){if(!tabsNav)return;tabsNav.innerHTML=cats.map(k=>`<button type="button" role="tab" data-history-tab="${k}" aria-selected="${k===category}" tabindex="${k===category?0:-1}">${esc(CATEGORIES[k])}${countsBy[k]!=null?`<span class="srl-count">${countsBy[k]}</span>`:''}</button>`).join('');}
  const activeFilters=()=>Object.values(filters).filter(Boolean).length;
  function paintFilters(){controls.splice(0).forEach(x=>x.destroy());filterHost.replaceChildren();const grid=el('div','srh-filter-grid');filterHost.append(grid);
   const add=(key,field,value,onChange)=>{const h=el('div','srh-filter');h.dataset.historyFilter=key;grid.append(h);controls.push(SEVAGO_FORM_FIELDS.create({element:h,field:{key,...field},value,onChange}));};
   add('actor',{label:'Người thực hiện',type:'select',clearable:false,options:[{value:'',label:'Tất cả'},...facets.actors]},filters.actor,v=>{filters.actor=v||'';load();});
   add('action',{label:'Loại hoạt động',type:'select',clearable:false,options:[{value:'',label:'Tất cả'},...facets.actions]},filters.action,v=>{filters.action=v||'';load();});
   add('source',{label:'Nguồn thao tác',type:'select',clearable:false,options:[{value:'',label:'Tất cả'},{value:'user',label:SOURCES.user},{value:'system',label:SOURCES.system}]},filters.source,v=>{filters.source=v||'';load();});
   add('range',{label:'Khoảng thời gian',type:'daterange'},[filters.from,filters.to],v=>{const [f,t]=Array.isArray(v)?v:['',''];if(f&&t&&f>t)return;filters.from=f||'';filters.to=t||'';load();});}
  function clearAll(){query='';filters={actor:'',action:'',source:'',from:'',to:''};search?.setValue('');if(filterOpen)paintFilters();load();}
  function onClick(ev){const d=ev.target.closest('[data-history-detail]');if(d){const e=items.find(x=>String(x.id)===d.dataset.historyDetail);if(e)detail(e,{...cfg,returnFocus:d});return;}
   if(ev.target.closest('[data-history-clear]')){clearAll();return;}if(ev.target.closest('[data-history-retry]')){load();return;}if(ev.target.closest('[data-history-more]'))load({more:true});}
  function state(kind,{title,text,retry,clear}={}){list.innerHTML=`<div class="srh-state" data-history-state="${kind}" role="${kind==='error'?'alert':'status'}">${kind==='loading'?SEVAGO_LOADING.markup():`${icon(kind==='error'?'warning':kind==='permission'?'lock':kind==='no-results'?'search':'history',24)}<strong>${esc(title)}</strong>${text?`<p>${esc(text)}</p>`:''}${retry?'<button type="button" class="btn" data-history-retry>Thử lại</button>':''}${clear?'<button type="button" class="btn" data-history-clear>Xóa bộ lọc</button>':''}`}</div>`;list.dataset.state=kind;}
  function paintResult(){const n=activeFilters()+(query.trim()?1:0);const fb=body?.querySelector('[data-history-filter-toggle]');if(fb){fb.querySelector('.srh-filter-count')?.remove();if(activeFilters())fb.insertAdjacentHTML('beforeend',`<span class="srh-filter-count">${activeFilters()}</span>`);}
   result.innerHTML=n&&list.dataset.state==='ready'||n&&list.dataset.state==='no-results'?`<span>${total} kết quả</span><button type="button" class="btn btn-ghost" data-history-clear>Xóa bộ lọc</button>`:'';result.hidden=!result.innerHTML;}
  async function load({more=false}={}){if(closed)return;abort?.abort();abort=new AbortController();const mine=++token,recordId=cfg.recordId;
   if(!more){items=[];next=null;state('loading');scroll.scrollTop=0;}else body.querySelector('[data-history-more]')?.setAttribute('aria-busy','true');
   try{const r=await cfg.provider({...base,recordId,category,categories:allowed,query,filters:{...filters},cursor:more?next:0,limit:pageSize,signal:abort.signal});
    if(closed||mine!==token||r?.recordId!=null&&r.recordId!==recordId)return; // stale or another record: never shown
    const page=(Array.isArray(r)?r:r.items||[]).map(e=>normalize(e,cfg));items=more?[...items,...page]:page;next=Array.isArray(r)?null:r.nextCursor??null;total=Array.isArray(r)?page.length:r.total??items.length;countsBy=r.counts||{};facets=r.facets||facets;paintTabs();
    const filtered=Boolean(query.trim()||activeFilters());
    if(!items.length){if(filtered)state('no-results',{title:'Không tìm thấy lịch sử phù hợp',text:'Thử từ khóa khác hoặc xóa bộ lọc.',clear:true});else state('empty',{title:'Chưa có lịch sử',text:category==='all'?'Bản ghi chưa có thay đổi hoặc hoạt động nào.':'Chưa có sự kiện thuộc nhóm “'+CATEGORIES[category]+'”.'});}
    else{list.dataset.state='ready';list.innerHTML=timelineHTML(items,cfg)+(next!=null?`<div class="srh-more"><button type="button" class="btn" data-history-more>Tải thêm (${total-items.length})</button></div>`:`<p class="srh-end">Đã hiển thị toàn bộ ${total} sự kiện</p>`);SEVAGO_PEOPLE.hydrate(list);}
    if(filterOpen&&!more)paintFilters();paintResult();}
   catch(err){if(closed||mine!==token||err?.name==='AbortError')return;if(err?.status===403)state('permission',{title:'Không có quyền xem lịch sử',text:err.message});else state('error',{title:'Không tải được lịch sử',text:err?.message||'Lỗi kết nối.',retry:true});paintResult();}}
  const api={element:ctl.element,controller:ctl,close:()=>ctl.close(),reload:()=>load(),
   snapshot:()=>({recordId:cfg.recordId,category,categories:cats,query,filters:{...filters},state:list?.dataset.state,items:items.map(x=>x.id),total,counts:{...countsBy},expanded,width:Math.round(ctl.element.getBoundingClientRect().width)})};
  ctl.history=api;return api;}

 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',CATEGORIES,ACTIONS,OPS,
  trigger,open,timeline,eventItem,diff,tableLog,detail,normalize,match,memoryProvider,dayLabel,searchText});
})();
