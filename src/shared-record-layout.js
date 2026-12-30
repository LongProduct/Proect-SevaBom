/* SEVAGO Master Record Detail Layout · v1.0-draft (2026-12-28, Pending Product Design Review).
   One Master Record — Multiple Layout Patterns — Independent Business Configuration.
   Regions (all optional except Header + Content): Record Header · Notice · Highlights · Navigation (Primary / Secondary
   Tabs, Section Navigation) · Content (section registry) · Context Panel · Action Footer (Create / Edit only).
   split(): Record List Panel + the same create() detail (no second Record Detail renderer).
   Composition only: Page Header (SEVAGO_UI.createPageHeader + Page Actions), Standard Tabs (.sr-record-tabs), Secondary
   Tabs, Form Section surface, Shared Cell / Record Field renderers, Status Tag, Embedded Table, Attachments, Image
   Preview, People Components, Form Fields, Master Dialog, Master Record History (opt-in), Toast and Loading. Business data, permissions and workflow
   rules come from the caller's configuration; this file contains none. Spec: docs/components/MASTER_RECORD_LAYOUT.md */
window.SEVAGO_RECORD_LAYOUT=(()=>{
 'use strict';
 const PATTERNS=Object.freeze(['standard','profile','transaction','operational','approval','comparison']);
 const STATES=Object.freeze(['ready','loading','error','empty','not-found','permission']);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 const fmt=n=>Number(n||0).toLocaleString('vi-VN');
 const flag=(v,ctx,fallback=true)=>v===undefined?fallback:typeof v==='function'?Boolean(v(ctx)):Boolean(v);
 const empty=v=>v==null||v===''||Array.isArray(v)&&!v.length;
 const tag=(label,tone='neutral',extra='')=>label?SEVAGO_CELL.tag({type:'select',key:'status',tag:{colorMap:{[label]:tone}}},label).replace('<span ','<span '+extra+' '):'';
 let seq=0;
 const SECTIONS=new Map();

 /* ---------- value renderer: the Shared Cell registry through the Record Field column contract ---------- */
 function value(f,v){
  if(f.render)return f.render(v);
  if(f.type==='status')return empty(v)?'<span class="empty-cell" aria-label="Trống">—</span>':tag(typeof v==='object'?v.label:v,typeof v==='object'?v.tone:(f.tones?.[v]||'neutral'));
  if(f.type==='reference'){if(empty(v))return '<span class="empty-cell" aria-label="Trống">—</span>';const items=Array.isArray(v)?v:[v];return items.map(x=>{const r=typeof x==='object'?x:{label:x};return `<button type="button" class="srl-link" data-srl-ref="${esc(r.id||r.label)}" title="Mở ${esc(r.label)}">${icon('open_in_new',14)}<span>${esc(r.label)}</span></button>`;}).join('');}
  if(f.type==='persons'&&Array.isArray(v))return v.length?`<span class="srl-persons">${v.map(p=>SEVAGO_CELL.view({key:f.key,type:'person'},p)).join('')}</span>`:'<span class="empty-cell" aria-label="Trống">—</span>';
  const column=SEVAGO_RECORD_FIELDS.supported.includes(f.type||'text')?SEVAGO_RECORD_FIELDS.column({...f,type:f.type||'text'}):{key:f.key,type:f.type||'text',numberFormat:f.numberFormat};
  return SEVAGO_CELL.view(column,v);
 }
 const plain=(f,v)=>{if(empty(v))return '';if(typeof v==='object'&&!Array.isArray(v))return v.label||SEVAGO_PERSON.format(v)||'';if(Array.isArray(v))return v.map(x=>typeof x==='object'?x.label||SEVAGO_PERSON.format(x):x).join(', ');if(f.numberFormat||['currency','decimal','integer','weight','goldweight','percentage'].includes(f.type))try{return SEVAGO_NUMBER.format(v,SEVAGO_RECORD_FIELDS.column(f).numberFormat||{})}catch{return String(v)}return String(v);};
 async function copy(text,owner){try{await navigator.clipboard.writeText(text);SEVAGO_TOAST.success('Đã sao chép: '+text,{owner});}catch{SEVAGO_TOAST.show('Trình duyệt không cho phép sao chép.',{type:'error',owner});}}

 /* ---------- section registry ---------- */
 // register(type, render(body, section, ctx) → {destroy, suspend, resume, update}?). ctx = {record, mode, layout, owner, action(id,payload)}.
 function register(type,render){if(SECTIONS.has(type))throw Error('Section type đã tồn tại: '+type);SECTIONS.set(type,render);}

 // Information Grid: horizontal (label | value) or vertical (label over value); 1 / 2 / 3 columns or 'auto'.
 register('info',(body,s,ctx)=>{
  // Vertical Information Grid (Draft 2026-12-29): Label above Value is the only layout (no horizontal 38/62 variant); columns follow the
  // real section width (container query), `columns` caps them; field `span` 1 | 2 | 3 | 'full' is set by the business config.
  const editing=ctx.mode!=='view',grid=el('dl','srl-info');grid.dataset.orientation='vertical';grid.dataset.columns=String(s.columns||'auto');const controls=[];
  for(const f of s.fields||[]){if(!flag(f.visible,ctx))continue;const v=f.key in (ctx.record||{})?ctx.record[f.key]:f.value,item=el('div','srl-info-item'+(f.span==='full'?' is-full':''));item.dataset.field=f.key;if([2,3,'2','3'].includes(f.span))item.dataset.span=String(f.span);
   const dt=el('dt','srl-info-label',f.label);if(f.hint)dt.title=f.hint;const dd=el('dd','srl-info-value');item.append(dt,dd);grid.append(item);
   if(editing&&f.editable&&!flag(f.locked,ctx,false)){const host=el('div','srl-info-edit');dd.append(host);controls.push(SEVAGO_FORM_FIELDS.create({element:host,bare:true,field:{key:f.key,label:f.label,type:f.edit?.type||f.type||'text',required:f.required,options:f.options,placeholder:f.placeholder,rows:f.rows},value:ctx.draft[f.key]??v,onChange:x=>ctx.change(f.key,x)}));dt.textContent=f.label+(f.required?' *':'');continue;}
   dd.innerHTML=`<span class="srl-value shared-cell-value">${value(f,v)}</span>`;
   if(f.copy&&!empty(v)){const b=el('button','srl-copy');b.type='button';b.innerHTML=icon('content_copy',14);b.title='Sao chép '+f.label;b.setAttribute('aria-label','Sao chép '+f.label);b.onclick=()=>copy(plain(f,v),ctx.owner);dd.append(b);}}
  body.append(grid);grid.addEventListener('click',e=>{const r=e.target.closest('[data-srl-ref]');if(r)ctx.action('open-reference',{id:r.dataset.srlRef,section:s.id});});
  return {destroy(){controls.forEach(c=>c.destroy());}};
 });
 // Long Text: paragraphs, clamped to `clamp` lines with Xem thêm / Thu gọn when longer.
 register('text',(body,s)=>{const box=el('div','srl-text');box.style.setProperty('--srl-clamp',String(s.clamp||6));const text=String(s.text??'');
  if(!text.trim()){box.innerHTML='<p class="srl-muted">Chưa có nội dung.</p>';body.append(box);return;}
  box.innerHTML=text.split(/\n{2,}/).map(p=>`<p>${esc(p)}</p>`).join('');body.append(box);
  requestAnimationFrame(()=>{if(box.scrollHeight>box.clientHeight+2){box.classList.add('is-clamped');const more=el('button','btn btn-ghost srl-more','Xem thêm');more.type='button';more.setAttribute('aria-expanded','false');more.onclick=()=>{const open=box.classList.toggle('is-open');more.textContent=open?'Thu gọn':'Xem thêm';more.setAttribute('aria-expanded',String(open));};body.append(more);}});});
 // Rich Content: structured blocks only (h / p / ul / ol / quote / note); no raw HTML from data.
 register('rich',(body,s)=>{const box=el('div','srl-rich');box.innerHTML=(s.blocks||[]).map(b=>b.h?`<h3>${esc(b.h)}</h3>`:b.ul?`<ul>${b.ul.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:b.ol?`<ol>${b.ol.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:b.quote?`<blockquote>${esc(b.quote)}</blockquote>`:b.note?`<p class="srl-callout">${icon('info',16)}<span>${esc(b.note)}</span></p>`:`<p>${esc(b.p)}</p>`).join('');body.append(box);});
 // Media Gallery: Shared Image Preview.
 register('media',(body,s)=>{const images=(s.images||[]).filter(x=>x?.src);const g=el('div','srl-media');
  g.innerHTML=images.length?images.map((x,i)=>`<button type="button" class="srl-media-item" data-srl-image="${i}" aria-label="Xem ${esc(x.label||'hình ảnh '+(i+1))}"><img src="${esc(x.src)}" alt="" loading="lazy"><span>${esc(x.label||'')}</span></button>`).join(''):'<p class="srl-muted">Chưa có hình ảnh.</p>';body.append(g);
  g.addEventListener('click',e=>{const b=e.target.closest('[data-srl-image]');if(b){const i=Number(b.dataset.srlImage);SEVAGO_IMAGE_PREVIEW.open({images:[...images.slice(i),...images.slice(0,i)].map(x=>x.src),sourceCell:b,title:s.title||'Hình ảnh'});}});});
 // Embedded Table: the Master Table engine in Embedded Mode; the section title is the table heading (no duplicate).
 register('table',(body,s,ctx)=>{const host=el('div','srl-table');body.append(host);let table=null,dead=false;const heading=body.closest('.srl-section')?.querySelector('.srl-section-heading');
  SEVAGO_UI.createTable(host,{mode:'embedded',id:'srl-'+(s.id||'table')+'-'+(++seq),primaryKey:s.primaryKey||'id',schema:s.schema,data:s.data||[],summary:s.summary,rowActions:s.rowActions,onOpenRecord:s.onOpenRecord,moduleId:ctx.moduleId,pageId:ctx.pageId,userId:ctx.userId,
   embedded:{context:ctx.mode==='view'?'readonly':ctx.mode,headingTarget:heading,count:true,toolbar:s.toolbar||false,pagination:s.pagination??false,maxHeight:s.maxHeight??360,emptyText:s.emptyText||'Chưa có dữ liệu.',...(s.embedded||{})}})
   .then(t=>{if(dead)t.destroy();else{table=t;if(s.state)t.setState(s.state);}}).catch(e=>{host.innerHTML=`<p class="sr-validation">${esc(e.message)}</p>`;});
  return {destroy(){dead=true;table?.destroy();},suspend(){table?.api?.suspend();},resume(){table?.api?.resume();},get table(){return table;}};});
 // Summary Table: label / value rows, the last (or emphasis) row is the total.
 register('summary',(body,s)=>{const t=el('dl','srl-summary');t.innerHTML=(s.rows||[]).map(r=>`<div class="${r.emphasis?'is-total':''}"><dt>${esc(r.label)}</dt><dd class="shared-cell-value">${value(r,r.value)}</dd></div>`).join('');body.append(t);});
 // Before / After Comparison: one row per field so labels stay aligned; change kind has text + icon (not colour only).
 const CHANGE=Object.freeze({same:{label:'Giữ nguyên',icon:'minus'},changed:{label:'Thay đổi',icon:'swap_horiz'},added:{label:'Thêm mới',icon:'add'},removed:{label:'Bị loại bỏ',icon:'close'}});
 const kindOf=(a,b)=>empty(a)&&empty(b)?'same':empty(a)?'added':empty(b)?'removed':JSON.stringify(a)===JSON.stringify(b)?'same':'changed';
 register('comparison',(body,s)=>{const rows=(s.fields||[]).map(f=>({f,kind:kindOf(f.before,f.after)})),changed=rows.filter(r=>r.kind!=='same').length;let only=Boolean(s.onlyChanges);
  const bar=el('div','srl-compare-bar');bar.innerHTML=`<span class="srl-muted">${fmt(changed)} / ${fmt(rows.length)} trường thay đổi</span><span class="srl-compare-legend">${Object.entries(CHANGE).map(([k,c])=>`<span data-change="${k}">${icon(c.icon,14)}${c.label}</span>`).join('')}</span>`;
  const toggle=el('label','srl-compare-toggle');toggle.innerHTML='<input type="checkbox"> Chỉ hiện trường thay đổi';toggle.querySelector('input').checked=only;bar.append(toggle);
  const grid=el('div','srl-compare');grid.setAttribute('role','table');grid.setAttribute('aria-label',s.title||'So sánh trước và sau');
  const paint=()=>{grid.innerHTML=`<div class="srl-compare-row is-head" role="row"><span role="columnheader">Trường thông tin</span><span role="columnheader">${esc(s.beforeTitle||'Thông tin hiện tại')}</span><span role="columnheader">${esc(s.afterTitle||'Thông tin sau thay đổi')}</span></div>`+rows.filter(r=>!only||r.kind!=='same').map(({f,kind})=>`<div class="srl-compare-row" role="row" data-change="${kind}"><span class="srl-compare-label" role="rowheader">${esc(f.label)}</span><span class="srl-compare-before shared-cell-value" role="cell"><small class="srl-compare-cap">${esc(s.beforeTitle||'Hiện tại')}</small>${value(f,f.before)}</span><span class="srl-compare-after shared-cell-value" role="cell"><small class="srl-compare-cap">${esc(s.afterTitle||'Sau thay đổi')}</small>${value(f,f.after)}<span class="srl-change" data-change="${kind}">${icon(CHANGE[kind].icon,14)}${CHANGE[kind].label}</span></span></div>`).join('');};
  toggle.querySelector('input').onchange=e=>{only=e.target.checked;paint();};paint();body.append(bar,grid);return {snapshot:()=>({rows:rows.length,changed})};});
 // Related Records.
 register('related',(body,s,ctx)=>{const items=s.items||[];const list=el('ul','srl-related');
  list.innerHTML=items.length?items.map(r=>`<li><span class="srl-related-type">${icon(r.icon||'description',16)}${esc(r.type||'')}</span><button type="button" class="srl-link" data-srl-ref="${esc(r.code)}">${esc(r.code)}</button><span class="srl-related-title" title="${esc(r.title||'')}">${esc(r.title||'')}</span>${r.status?tag(r.status.label,r.status.tone):''}<span class="srl-muted">${esc(r.date||'')}</span></li>`).join(''):`<li class="srl-muted">${esc(s.emptyText||'Không có chứng từ liên quan.')}</li>`;
  body.append(list);list.addEventListener('click',e=>{const r=e.target.closest('[data-srl-ref]');if(r)ctx.action('open-reference',{id:r.dataset.srlRef,section:s.id});});});
 // Attachments: Shared Attachment value contract (kind, size, permissions); images open the Shared Image Preview.
 register('attachments',(body,s,ctx)=>{const files=SEVAGO_ATTACHMENTS.normalize(s.files||[],'attachment'),meta=s.files||[];const list=el('ul','srl-files');
  list.innerHTML=files.length?files.map((f,i)=>`<li data-kind="${f.kind}"><span class="srl-file-icon" data-kind="${f.kind}">${icon(f.kind==='image'?'image':f.kind==='sheet'?'grid':'file',18)}</span><span class="srl-file-text"><span class="srl-file-name" title="${esc(f.name)}">${esc(f.name)}</span><span class="srl-muted">${esc([SEVAGO_ATTACHMENTS.bytes(f.size),meta[i]?.by,meta[i]?.at].filter(Boolean).join(' · '))}</span></span><button type="button" class="btn btn-ghost srl-icon-btn" data-srl-file="${i}" title="Xem ${esc(f.name)}" aria-label="Xem ${esc(f.name)}">${icon('visibility',16)}</button><button type="button" class="btn btn-ghost srl-icon-btn" data-srl-download="${i}" title="Tải xuống" aria-label="Tải ${esc(f.name)}"${f.url&&f.permissions.download!==false?'':' disabled'}>${icon('download',16)}</button></li>`).join(''):`<li class="srl-muted">${esc(s.emptyText||'Chưa có tài liệu đính kèm.')}</li>`;
  body.append(list);list.addEventListener('click',e=>{const v=e.target.closest('[data-srl-file]'),d=e.target.closest('[data-srl-download]');const f=files[Number((v||d)?.dataset.srlFile??(v||d)?.dataset.srlDownload)];if(!f)return;
   if(v){if(f.kind==='image'&&f.previewUrl)SEVAGO_IMAGE_PREVIEW.open({images:[f.previewUrl],sourceCell:v,title:f.name});else if(f.url)window.open(f.url,'_blank','noopener');else SEVAGO_TOAST.show('Tệp Mock không có nội dung để xem.',{owner:ctx.owner});}
   if(d&&f.url){const a=document.createElement('a');a.href=f.url;a.download=f.name;a.click();}});});
 // Activity Timeline (recent in the Context Panel, full list in a dialog).
 const timelineItems=items=>items.map(x=>`<li data-kind="${esc(x.kind||'info')}"><span class="srl-dot" aria-hidden="true"></span><div class="srl-tl-body"><div class="srl-tl-head">${x.actor?SEVAGO_PEOPLE.avatar(x.actor,{size:24}):''}<strong>${esc(x.actor?SEVAGO_PEOPLE.nameOf(x.actor):x.title||'')}</strong>${x.status?tag(x.status.label,x.status.tone):''}<time class="srl-muted">${esc(x.at||'')}</time></div>${x.text?`<p>${esc(x.text)}</p>`:''}${x.reason?`<p class="srl-reason">${icon('warning',14)}<span><b>Lý do:</b> ${esc(x.reason)}</span></p>`:''}</div></li>`).join('');
 function fullDialog(title,html){return SEVAGO_MASTER_DIALOG.open({kind:'custom',size:'L',title,render(b){const box=el('div','srl-dialog-scroll');box.innerHTML=html;SEVAGO_PEOPLE.hydrate(box);b.append(box);},actions:[{id:'close',label:'Đóng',close:true}]});}
 register('timeline',(body,s)=>{const items=s.items||[],limit=s.limit||0,shown=limit?items.slice(0,limit):items;const list=el('ol','srl-timeline');list.innerHTML=shown.length?timelineItems(shown):`<li class="srl-muted">${esc(s.emptyText||'Chưa có hoạt động.')}</li>`;body.append(list);SEVAGO_PEOPLE.hydrate(list);
  if(limit&&items.length>limit){const b=el('button','btn btn-ghost srl-more',`Xem đầy đủ (${fmt(items.length)})`);b.type='button';b.onclick=()=>fullDialog(s.fullTitle||s.title||'Hoạt động',`<ol class="srl-timeline">${timelineItems(items)}</ol>`);body.append(b);}});
 // Business Activity Timeline (2026-12-30, NEW · Draft, pending PD): compact business events, newest first — title, status, time,
 // actor, related document (→ open-reference) and the number of affected items; "Xem n mặt hàng" opens a Master Dialog with the
 // Shared Embedded Table (no large table inside the timeline). Events are Mock/config data, never a required workflow order.
 // Separate from Audit History (Master Record History drawer). items: [{id,title,status:{label,tone},at,iso,actor,text,doc,docLabel,items:[]}]
 register('activity',(body,s,ctx)=>{const ev=[...(s.items||[])];if(s.sort!==false)ev.sort((a,b)=>String(b.iso||'').localeCompare(String(a.iso||'')));
  const list=el('ol','srl-activity');list.setAttribute('aria-label',s.title||'Hoạt động nghiệp vụ');
  list.innerHTML=ev.length?ev.map((x,i)=>{const n=(x.items||[]).length;return `<li data-tone="${esc(x.status?.tone||'neutral')}" data-activity="${esc(x.id??i)}"><span class="srl-dot" aria-hidden="true"></span><div class="srl-act-body"><div class="srl-act-head"><strong class="srl-act-title">${esc(x.title)}</strong>${x.status?tag(x.status.label,x.status.tone):''}</div>`
   +(x.text?`<p class="srl-act-text">${esc(x.text)}</p>`:'')+`<div class="srl-act-meta srl-muted">${x.at?`<time${x.iso?` datetime="${esc(x.iso)}"`:''}>${esc(x.at)}</time>`:''}${x.actor?`<span>${esc(SEVAGO_PEOPLE.nameOf(x.actor))}</span>`:''}</div>`
   +(x.doc||n?`<div class="srl-act-refs">${x.doc?`<button type="button" class="srl-link" data-srl-ref="${esc(x.doc)}" title="${esc(x.docLabel?x.docLabel+' · '+x.doc:x.doc)}">${esc(x.doc)}</button>`:''}${n?`<button type="button" class="btn btn-ghost srl-act-items" data-activity-items="${i}" aria-label="Xem ${fmt(n)} mặt hàng · ${esc(x.title)}">${icon('visibility',14)}<span>${fmt(n)} mặt hàng</span></button>`:''}</div>`:'')+`</div></li>`;}).join(''):`<li class="srl-muted">${esc(s.emptyText||'Chưa có hoạt động nghiệp vụ.')}</li>`;
  body.append(list);
  list.addEventListener('click',e=>{const r=e.target.closest('[data-srl-ref]');if(r){ctx.action('open-reference',{id:r.dataset.srlRef,section:s.id});return;}const b=e.target.closest('[data-activity-items]');if(!b)return;const x=ev[Number(b.dataset.activityItems)];
   SEVAGO_MASTER_DIALOG.data({title:x.title+(x.doc?' · '+x.doc:''),description:[x.at,x.actor?SEVAGO_PEOPLE.nameOf(x.actor):''].filter(Boolean).join(' · '),size:s.itemsSize||'L',table:{schema:s.itemSchema,primaryKey:s.itemKey||'id',data:x.items},emptyText:'Không có mặt hàng.'});});
  return {snapshot:()=>({events:ev.length,order:ev.map(x=>x.id)})};});
 // Approval History: who, decision, time, comment, rejection reason. Separate from Discussion and Audit Log.
 register('approval-history',(body,s,ctx)=>SECTIONS.get('timeline')(body,{...s,emptyText:s.emptyText||'Chưa có lịch sử phê duyệt.',items:(s.items||[]).map(x=>({...x,text:x.comment}))},ctx));
 // Discussion: comments, replies, attachments. Local to the record controller (the caller persists via onComment).
 register('discussion',(body,s,ctx)=>{let comments=structuredClone(s.comments||[]),reply=null,composer=null,text='';const box=el('div','srl-discussion'),list=el('ol','srl-comments'),form=el('div','srl-composer');
  const one=(c,child=false)=>`<li class="srl-comment${child?' is-reply':''}" data-comment="${esc(c.id)}">${SEVAGO_PEOPLE.avatar(c.author,{size:child?24:28})}<div class="srl-comment-body"><div class="srl-tl-head"><strong>${esc(SEVAGO_PEOPLE.nameOf(c.author))}</strong><time class="srl-muted">${esc(c.at||'')}</time></div><p>${esc(c.text)}</p>${(c.files||[]).length?`<p class="srl-comment-files">${icon('attach_file',14)}${c.files.map(f=>esc(f.name||f)).join(', ')}</p>`:''}${!child&&s.canComment!==false?`<button type="button" class="btn btn-ghost srl-reply" data-reply="${esc(c.id)}">${icon('undo',14)}Trả lời</button>`:''}${(c.replies||[]).length?`<ol class="srl-comments">${c.replies.map(r=>one(r,true)).join('')}</ol>`:''}</div></li>`;
  const total=l=>(l||[]).reduce((n,c)=>n+1+total(c.replies),0);
  const paint=()=>{list.innerHTML=comments.length?comments.map(c=>one(c)).join(''):'<li class="srl-muted">Chưa có bình luận.</li>';SEVAGO_PEOPLE.hydrate(list);const b=body.closest('.srl-section')?.querySelector(':scope>.srl-section-heading [data-section-count]');if(b)b.textContent=fmt(total(comments));};
  // Compact Comment Composer (2026-12-29): ONE bordered container = auto-resize textarea (Form Fields, bare + plain) + footer
  // row right-aligned [reply hint · Hủy trả lời] counter · Gửi 32px. No label. Ctrl/Cmd + Enter sends, Enter = new line.
  // The same composer serves Comment and Reply (reply mode only adds the hint + Hủy trả lời). Limit 1000 characters.
  const LIMIT=s.maxLength||1000;
  function mountComposer(){composer?.destroy();form.replaceChildren();if(s.canComment===false){form.innerHTML='<p class="srl-muted">Bạn không có quyền bình luận.</p>';return;}
   const target=reply?comments.find(c=>c.id===reply):null,label=target?'Trả lời '+SEVAGO_PEOPLE.nameOf(target.author):'Bình luận';
   const box=el('div','srl-composer-box'),host=el('div','srl-composer-input'),foot=el('div','srl-composer-foot'),count=el('span','srl-composer-count'),send=el('button','primary srl-composer-send');
   box.dataset.composer=target?'reply':'comment';send.type='button';send.innerHTML=icon('send',16)+'<span>Gửi</span>';send.disabled=true;send.title='Gửi (Ctrl/Cmd + Enter)';count.setAttribute('aria-live','polite');
   const update=()=>{const n=text.length;count.textContent=fmt(n)+'/'+fmt(LIMIT);count.dataset.over=String(n>LIMIT);send.disabled=!text.trim()||n>LIMIT;};
   if(target){const hint=el('span','srl-composer-hint',label);const cancel=el('button','btn btn-ghost srl-composer-cancel','Hủy trả lời');cancel.type='button';cancel.onclick=()=>{reply=null;text='';mountComposer();};foot.append(hint,cancel);}
   foot.append(count,send);box.append(host,foot);form.append(box);
   composer=SEVAGO_FORM_FIELDS.create({element:host,bare:true,field:{key:'comment',label,ariaLabel:label,type:'textarea',rows:1,maxLength:LIMIT,counter:false,plain:true,autoResize:true,maxHeight:240,placeholder:target?'Nhập trả lời…':'Nhập bình luận…'},value:'',onChange:v=>{text=v||'';update();}});
   const submit=()=>{if(send.disabled)return;const c={id:'c'+Date.now(),author:s.me,at:'Vừa xong',text:text.trim()};if(reply)comments.find(x=>x.id===reply).replies=[...(comments.find(x=>x.id===reply).replies||[]),c];else comments.unshift(c);text='';reply=null;paint();mountComposer();s.onComment?.(c);};
   send.onclick=submit;host.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();e.stopPropagation();submit();}});
   box.addEventListener('mousedown',e=>{if(e.target===box||e.target===foot)queueMicrotask(()=>composer?.focus?.());});update();}
  list.addEventListener('click',e=>{const b=e.target.closest('[data-reply]');if(b){reply=b.dataset.reply;mountComposer();composer?.focus?.();}});
  paint();mountComposer();box.append(form,list);body.append(box);return {destroy(){composer?.destroy();},snapshot:()=>({comments:comments.length})};});
 // Audit Log: field changes in an Embedded Table (who / when / field / before / after).
 register('audit',(body,s,ctx)=>SECTIONS.get('table')(body,{...s,primaryKey:'id',maxHeight:s.maxHeight??280,emptyText:'Chưa có thay đổi.',schema:[{key:'at',label:'Thời gian',type:'datetime',width:150},{key:'actor',label:'Người thực hiện',type:'person',width:200},{key:'field',label:'Trường thay đổi',type:'text',width:160},{key:'before',label:'Giá trị trước',type:'text',width:180},{key:'after',label:'Giá trị sau',type:'text',width:180}],data:(s.items||[]).map((x,i)=>({id:String(i+1),...x}))},ctx));
 // People: Avatar Group (Followers Panel when `followers`), Person List, Approval Participant List.
 register('people',(body,s)=>{const host=el('div');body.append(host);return s.followers?SEVAGO_PEOPLE.followers(host,s):SEVAGO_PEOPLE.avatarGroup(host,s);});
 register('person-list',(body,s)=>{const host=el('div');body.append(host);return SEVAGO_PEOPLE.personList(host,s);});
 register('participants',(body,s)=>{const host=el('div');body.append(host);return SEVAGO_PEOPLE.participants(host,s);});
 // Approval Workflow (Tiến trình xử lý): steps are configuration; this only renders them.
 const RULE={all:'Tất cả phải phê duyệt',any:'Một người phê duyệt là đủ',min:n=>'Tối thiểu '+n+' người phê duyệt'};
 const STEP={done:{label:'Hoàn tất',icon:'check'},current:{label:'Đang xử lý',icon:'arrow_right'},waiting:{label:'Chưa đến lượt',icon:'clock'},rejected:{label:'Từ chối',icon:'close'},returned:{label:'Trả về',icon:'undo'},skipped:{label:'Bỏ qua',icon:'minus'}};
 register('workflow',(body,s)=>{const steps=s.steps||[];const ol=el('ol','srl-workflow');ol.dataset.compact=String(Boolean(s.compact));
  ol.innerHTML=steps.map((st,i)=>{const p=st.participants||[],ok=p.filter(x=>x.approval==='approved').length,status=STEP[st.status]||STEP.waiting;
   return `<li class="srl-step" data-step-status="${esc(st.status||'waiting')}"><span class="srl-step-mark" aria-hidden="true">${st.status==='waiting'?i+1:icon(status.icon,14)}</span><div class="srl-step-body"><div class="srl-step-head"><strong>${esc(st.name)}</strong><span class="srl-step-state">${esc(status.label)}</span></div><div class="srl-step-rule srl-muted">${esc(st.mode==='parallel'?'Song song · '+(st.rule==='min'?RULE.min(st.min):RULE[st.rule||'all']):st.mode==='conditional'?'Có điều kiện':'Tuần tự')}${p.length>1?` · ${ok}/${p.length} đã duyệt`:''}</div>${st.condition?`<div class="srl-step-condition" data-met="${st.condition.met}">${icon(st.condition.met?'check':'minus',14)}Điều kiện: ${esc(st.condition.label)} · ${st.condition.met?'Áp dụng':'Không áp dụng'}</div>`:''}${s.compact?'':`<ul class="srl-step-people">${p.slice(0,s.maxPeople||6).map(x=>`<li title="${esc(SEVAGO_PEOPLE.labelOf(x)+' · '+(SEVAGO_PEOPLE.APPROVAL[x.approval]?.label||''))}">${SEVAGO_PEOPLE.avatar(x,{size:24})}<span>${esc(SEVAGO_PEOPLE.nameOf(x))}</span>${SEVAGO_PEOPLE.badge(SEVAGO_PEOPLE.APPROVAL[x.approval])}</li>`).join('')}${p.length>(s.maxPeople||6)?`<li><button type="button" class="btn btn-ghost srl-step-more" data-wf-step="${i}">+${fmt(p.length-(s.maxPeople||6))} người</button></li>`:''}</ul>`}</div></li>`;}).join('')||'<li class="srl-muted">Chưa cấu hình quy trình.</li>';
  body.append(ol);SEVAGO_PEOPLE.hydrate(ol);
  // The step overflow opens every participant of the step (Master Dialog + search).
  ol.addEventListener('click',e=>{const b=e.target.closest('[data-wf-step]');if(!b)return;const st=steps[Number(b.dataset.wfStep)];SEVAGO_PEOPLE.fullList({title:st.name,variant:'status',items:(st.participants||[]).map(x=>({...x,status:x.status||SEVAGO_PEOPLE.APPROVAL[x.approval],meta:x.meta||x.at||'',note:x.note??(['rejected','returned'].includes(x.approval)?(x.reason||x.comment||''):'')}))});});
});
 // Approvers (Approval Participants Panel, 2026-12-29, Draft): one list of approvers (Approval Participant Item, rank order),
 // overview "x/y đã duyệt" (display only — workflow completion comes from the business state, never from this count) and
 // "Xem tiến trình phê duyệt" → Master Drawer with the full workflow (steps, rules, conditions, skipped levels).
 // comments: approval opinions [{actor, at, text|reason, status}] grouped per person; separate from Thảo luận.
 register('approvers',(body,s)=>{const steps=s.steps||[],P=SEVAGO_PEOPLE,seen=new Map();
  for(const st of steps)for(const x of st.participants||[]){const id=P.idOf(x);if(!seen.has(id))seen.set(id,{...x,step:x.step||st.name});}
  const ops=new Map();for(const c of s.comments||[]){if(!c?.actor||!(c.text||c.reason||c.comment))continue;const id=P.idOf(c.actor);if(!ops.has(id))ops.set(id,[]);ops.get(id).push(c);}
  const people=(s.items||[...seen.values()]).map(x=>({...x,comments:x.comments||ops.get(P.idOf(x))||[]}));
  const counted=people.filter(x=>x.approval!=='skipped'),done=counted.filter(x=>x.approval==='approved').length;
  // Compact Progress Counter on the section title row (2026-12-29; replaces the "x/y đã duyệt" line + bar).
  const life=new AbortController(),headRow=s.panelHead?body.closest('.srl-context')?.querySelector(':scope>.srl-context-head'):body.closest('.srl-section')?.querySelector(':scope>.srl-section-heading');
  if(people.length){const c=P.progressCounter(done,counted.length,{signal:life.signal});if(headRow){headRow.hidden=false;headRow.append(c);}else body.append(c);}
  const host=el('div','srl-approvers');body.append(host);const list=P.approvers(host,{items:people,title:s.panelTitle||s.title||'Người phê duyệt',maxVisible:s.maxVisible??8,sort:s.sort!==false});
  if(steps.length&&s.workflow!==false){const b=el('button','btn btn-ghost srl-more srl-approvers-flow');b.type='button';b.dataset.approversFlow='';b.setAttribute('aria-haspopup','dialog');b.innerHTML=`${icon('account_tree',16)}<span>${esc(s.workflowLabel||'Xem tiến trình phê duyệt')}</span>`;
   b.onclick=()=>SEVAGO_MASTER_DIALOG.drawer({kind:'custom',size:'M',title:s.workflowTitle||'Tiến trình phê duyệt',description:s.workflowDescription||'',render(d){const box=el('div','srl-flow-drawer');box.dataset.approversWorkflow='';SECTIONS.get('workflow')(box,{steps,maxPeople:s.flowMaxPeople||6});d.append(box);},actions:[{id:'close',label:'Đóng',close:true}]});body.append(b);}
  return {destroy(){life.abort();list.destroy();}};});
 // KPI / operational metrics.
 register('metrics',(body,s)=>{const g=el('div','srl-metrics');g.innerHTML=(s.items||[]).map(m=>`<div class="srl-metric" data-tone="${esc(m.tone||'neutral')}"><span class="srl-metric-label">${esc(m.label)}</span><strong class="srl-metric-value">${esc(m.value)}${m.unit?`<small>${esc(m.unit)}</small>`:''}</strong>${m.hint?`<span class="srl-muted">${esc(m.hint)}</span>`:''}${m.progress!=null?`<span class="progress" aria-label="${esc(m.progress)}%"><i style="width:${Math.max(0,Math.min(100,m.progress))}%"></i></span>`:''}</div>`).join('');body.append(g);});
 register('custom',(body,s,ctx)=>s.render?.(body,ctx));

 /* ---------- layout ---------- */
 function create(element,initial={}){
  const id='srl-'+(++seq),life=new AbortController(),signal=life.signal;let idActs=null,idItems=[];let config={},children=[],panes=new Map(),draft={},disposed=false,active=true,observer=null,contextOpen=null;
  element.classList.add('srl');element.dataset.recordLayout='shared-record-layout-v1';element.tabIndex=-1;
  const header=SEVAGO_UI.createPageHeader({title:''});header.element.classList.add('srl-header');const left=header.element.querySelector('.sevago-page-header-left');
  const back=SEVAGO_RECORD.button('','arrow_left');back.classList.add('srl-back');back.setAttribute('aria-label','Quay lại danh sách');
  // Detail Layout V2 (Draft 2026-12-29): the Page Header holds Back + a stable Page Title only. Code, name and Status Groups
  // live in the Record Identity (first section of Main); approval actions live in the Approval Action Bar under it.
  left.prepend(back);back.dataset.headerKeep='';
  const notice=el('div','srl-notice');notice.hidden=true;notice.setAttribute('role','status');
  const body=el('div','srl-body'),main=el('div','srl-main'),aside=el('aside','srl-context'),footer=el('footer','sr-sticky-footer srl-footer');aside.id=id+'-context';
  main.setAttribute('aria-label','Nội dung bản ghi');aside.setAttribute('aria-label','Thông tin bổ sung');body.append(main,aside);element.replaceChildren(header.element,body,footer);
  // Context Panel is always open: no collapse / expand, no chevron, no 40px rail (2026-12-29). Below the inline width it stacks under Main.
  const ctx=()=>({record:config.record||{},mode:config.mode||'view',draft,owner:element,layout:api,moduleId:config.moduleId,pageId:config.pageId,userId:config.userId,change(key,v){draft[key]=v;element.dataset.dirty='true';config.onChange?.(key,v,{...draft});},action:(id,payload)=>config.onAction?.(id,payload,api)});
  // contextInline (opt-in, 2026-12-29): container width from which the Context Panel stays inline (default 1024). Split View uses 880
  // so the Quick Approval Workspace keeps list · detail · Approval Participants Panel side by side at 1440px.
  const inlineMin=()=>Math.min(1024,Number(config.contextInline)||1024);
  function syncInline(){if(inlineMin()<1024&&element.clientWidth>=inlineMin())element.dataset.contextInline='';else delete element.dataset.contextInline;}
  function clear(){idActs?.destroy();idActs=null;observer?.disconnect();observer=null;children.forEach(c=>c?.destroy?.());children=[];panes=new Map();main.replaceChildren();aside.replaceChildren();}
  const commentTotal=list=>(list||[]).reduce((n,c)=>n+1+commentTotal(c.replies),0);
  const AUTO_COUNT={attachments:s=>(s.files||[]).length,related:s=>(s.items||[]).length,discussion:s=>commentTotal(s.comments)};
  function renderSection(s,host){if(!flag(s.visible,ctx()))return;const render=SECTIONS.get(s.type);const box=el('section','srl-section sr-form-section');box.dataset.section=s.id;box.dataset.sectionType=s.type;if(s.span)box.dataset.span=s.span;box.id=id+'-'+s.id;
   const head=el('div','srl-section-heading sr-section-heading');const h=el('h2');h.append(el('span','srl-section-title-text',s.title||''));h.id=box.id+'-title';box.setAttribute('aria-labelledby',h.id);
   if(s.collapsible){const t=el('button','srl-collapse');t.type='button';t.setAttribute('aria-expanded',String(!s.collapsed));t.setAttribute('aria-controls',box.id+'-body');t.innerHTML=icon('expand_more',16);t.title=s.collapsed?'Mở rộng':'Thu gọn';t.onclick=()=>{const open=box.classList.toggle('is-collapsed');t.setAttribute('aria-expanded',String(!open));t.title=open?'Mở rộng':'Thu gọn';};head.prepend(t);if(s.collapsed)box.classList.add('is-collapsed');}
   head.prepend(h);
   // Section Title & Counter (2026-12-29): the count is a Shared Counter Badge INSIDE the title (Hug Content, gap 8px) — never
   // pushed to the right; the right side is reserved for Section Actions. Attachments / Related / Discussion count by default
   // (`count:false` hides it); tables get the Embedded Table's own badge in the same title; approvers keep the right-aligned
   // Approval Progress Counter.
   const n=s.count===false||s.type==='table'?null:s.count??AUTO_COUNT[s.type]?.(s);if(n!=null){const c=el('span','sevago-count-badge srl-section-count',fmt(n));c.dataset.sectionCount='';h.append(c);}
   const actions=el('div','srl-section-actions');for(const a of s.actions||[]){if(!flag(a.visible,ctx()))continue;const b=SEVAGO_RECORD.button(a.label,a.icon,Boolean(a.primary),a.ghost?{variant:'ghost'}:undefined);b.dataset.sectionAction=a.id;b.disabled=flag(a.disabled,ctx(),false);if(b.disabled&&a.disabledReason)b.title=a.disabledReason;b.onclick=()=>a.run?a.run(api):ctx().action(a.id,{section:s.id});actions.append(b);}if(actions.children.length)head.append(actions);
   if(!s.title&&!actions.children.length&&s.type!=='table')head.hidden=true;
   const content=el('div','srl-section-body');content.id=box.id+'-body';box.append(head,content);host.append(box);
   if(s.description){const d=el('p','sr-help',s.description);content.append(d);}
   if(!render){content.innerHTML=`<p class="sr-validation">Missing Section Type: ${esc(s.type)}</p>`;return;}
   try{const r=render(content,s,ctx());if(r)children.push(r);}catch(e){content.innerHTML=`<p class="sr-validation">${esc(e.message)}</p>`;}}
  function tabs(){return (config.tabs||[]).filter(t=>flag(t.visible,ctx()));}
  function tabNav(){const list=tabs();if(!list.length)return null;if(!list.some(t=>t.key===config.tab))config.tab=list[0].key;const nav=el('nav','sr-record-tabs srl-tabs');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Các phần của bản ghi');
   nav.innerHTML=list.map(t=>`<button type="button" role="tab" data-record-tab="${esc(t.key)}" aria-selected="${t.key===config.tab}" tabindex="${t.key===config.tab?0:-1}">${esc(t.label)}${t.count!=null?`<span class="srl-count">${fmt(t.count)}</span>`:''}</button>`).join('');
   nav.onclick=e=>{const b=e.target.closest('[data-record-tab]');if(b)setTab(b.dataset.recordTab);};nav.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const a=[...nav.children],i=a.indexOf(document.activeElement),n=e.key==='Home'?0:e.key==='End'?a.length-1:(i+(e.key==='ArrowRight'?1:-1)+a.length)%a.length;setTab(a[n].dataset.recordTab);main.querySelector(`[data-record-tab="${a[n].dataset.recordTab}"]`)?.focus();};return nav;}
  function secondaryNav(){const items=config.secondaryTabs?.[config.tab];if(!items?.length)return null;if(!items.some(x=>x.key===config.secondary))config.secondary=items[0].key;const nav=el('nav','sevago-secondary-tabs srl-secondary');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Nhóm con');
   nav.innerHTML=items.map(x=>`<button type="button" role="tab" data-secondary-tab="${esc(x.key)}" class="${x.key===config.secondary?'active':''}" aria-selected="${x.key===config.secondary}" tabindex="${x.key===config.secondary?0:-1}">${esc(x.label)}</button>`).join('');nav.onclick=e=>{const b=e.target.closest('[data-secondary-tab]');if(b){config.secondary=b.dataset.secondaryTab;paintMain();}};return nav;}
  function sectionNav(list){const auto=config.sectionNav==='auto'?list.length>=6:Boolean(config.sectionNav);if(!auto)return null;const nav=el('nav','srl-section-nav');nav.setAttribute('aria-label','Đi tới mục');
   nav.innerHTML=list.map(s=>`<button type="button" data-srl-jump="${esc(s.id)}">${esc(s.title||s.id)}</button>`).join('');nav.onclick=e=>{const b=e.target.closest('[data-srl-jump]');if(b){main.querySelector(`[data-section="${CSS.escape(b.dataset.srlJump)}"]`)?.scrollIntoView({block:'start',behavior:'smooth'});}};return nav;}
  const MODE={automatic:['Tự động','refresh'],manual:['Thủ công','open_in_new'],scheduled:['Theo lịch','schedule']};
  const recordCode=()=>String((config.identity||{}).code??config.header?.code??'');
  // Approval Action Bar: header actions with placement 'approval' (approve / forward / reject …). Never shown in the header.
  const approvalList=()=>(config.mode||'view')!=='view'?[]:(config.header?.actions||[]).filter(a=>a.placement==='approval'&&flag(a.visible,ctx()));
  const statusHtml=list=>list.map(x=>`<span class="srl-status" data-kind="${esc(x.kind||'record')}">${x.caption?`<small>${esc(x.caption)}</small>`:''}${tag(x.label,x.tone)}</span>`).join('');
  // Record Identity (V2): media · title (16/600/24, Hug Content, wraps) · copyable code · Status Groups · subtitle · key facts ·
  // metrics · Approval Action Bar · Post-Approval Actions. One section card; renders only the parts that have data.
  function identity(){const o=config.identity;if(o===false)return null;const h=config.header||{},hl=config.highlights||{},id=o||{},m=config.mode||'view';
   const code=recordCode(),name=String(id.title??(h.title||hl.title||'')),title=name&&name!==code?name:'',statuses=(id.statuses??h.statuses??[]).filter(x=>x&&x.label),media=id.media??hl.media,subtitle=id.subtitle??hl.subtitle??'';
   const facts=(id.facts??hl.facts??[]).filter(f=>f&&f.value!=null&&f.value!==''&&String(f.value)!==code),metrics=id.metrics??hl.metrics??[],approval=approvalList(),post=m==='view'&&config.postApproval?.items?.length?config.postApproval:null;
   // Status Message (opt-in noticePlacement:'identity', 2026-12-30): reason / overdue / business warning under the Status Row, inside
   // the identity — no banner above it. The title is not repeated (the Status Badge says it); rendered only when there is content.
   const n=config.notice,msg=inIdentity()&&n&&(n.text||n.meta)?n:null;
   if(!code&&!title&&!statuses.length&&!media&&!facts.length&&!metrics.length&&!approval.length&&!post&&!msg)return null;
   const box=el('section','srl-identity');box.setAttribute('aria-label','Thông tin bản ghi');box.dataset.recordIdentity='';
   const copyBtn=code?`<button type="button" class="srl-id-code${title?'':' is-icon'}" data-srl-copy-code title="Sao chép mã ${esc(code)}" aria-label="Sao chép mã ${esc(code)}">${title?`<span>${esc(code)}</span>`:''}${icon('content_copy',14)}</button>`:'';
   box.innerHTML=`<div class="srl-id-top">${media?.person?`<span class="srl-hl-media is-avatar">${SEVAGO_PEOPLE.avatar(media.person,{size:40})}</span>`:media?.src?`<button type="button" class="srl-hl-media" data-srl-hl-image aria-label="Xem ${esc(media.alt||'ảnh')}"><img src="${esc(media.src)}" alt=""></button>`:''}<div class="srl-id-main"><div class="srl-id-head"><h2 class="srl-id-title">${esc(title||code)}</h2>${copyBtn}</div>${statuses.length?`<div class="srl-statuses srl-id-statuses" aria-label="Trạng thái">${statusHtml(statuses)}</div>`:''}${msg?`<div class="srl-id-message" data-kind="${esc(msg.kind||'info')}" role="${msg.kind==='error'?'alert':'status'}" data-status-message>${icon(msg.kind==='error'?'error':msg.kind==='warning'?'warning':'info',16)}<div class="srl-id-message-body">${msg.text?`<p>${esc(msg.text)}</p>`:''}${msg.meta?`<small>${esc(msg.meta)}</small>`:''}</div></div>`:''}${subtitle?`<p class="srl-id-subtitle">${esc(subtitle)}</p>`:''}${facts.length?`<dl class="srl-hl-facts">${facts.map(f=>`<div><dt>${esc(f.label)}</dt><dd class="shared-cell-value">${value(f,f.value)}</dd></div>`).join('')}</dl>`:''}</div>${metrics.length?`<div class="srl-hl-metrics">${metrics.map(x=>`<div class="srl-metric" data-tone="${esc(x.tone||'neutral')}"><span class="srl-metric-label">${esc(x.label)}</span><strong class="srl-metric-value">${esc(x.value)}${x.unit?`<small>${esc(x.unit)}</small>`:''}</strong>${x.progress!=null?`<span class="progress"><i style="width:${Math.max(0,Math.min(100,x.progress))}%"></i></span>`:''}</div>`).join('')}</div>`:''}</div>`;
   if(!box.querySelector('.srl-id-main').textContent.trim()&&!copyBtn)box.querySelector('.srl-id-main').remove();
   SEVAGO_PEOPLE.hydrate(box);box.querySelector('[data-srl-hl-image]')?.addEventListener('click',e=>SEVAGO_IMAGE_PREVIEW.open({images:[media.src],sourceCell:e.currentTarget,title:media.alt||'Hình ảnh'}));
   if(media?.person){const a=box.querySelector('.sp-avatar');a?.style.setProperty('--sp-size','64px');}
   box.querySelector('[data-srl-copy-code]')?.addEventListener('click',()=>copy(code,element));
   if(approval.length){const bar=el('div','srl-approval-bar');bar.setAttribute('role','group');bar.setAttribute('aria-label','Thao tác phê duyệt');bar.dataset.count=approval.length;
    for(const a of approval){const variant=a.variant||(a.primary?'primary':a.danger?'danger':'secondary');const b=SEVAGO_RECORD.button(a.label,a.icon,variant==='primary',a.shortcut?{shortcut:a.shortcut}:undefined);b.dataset.recordAction=a.id;b.dataset.approvalAction=a.id;b.dataset.variant=variant;b.disabled=flag(a.disabled,ctx(),false);if(b.disabled&&a.disabledReason)b.title=a.disabledReason;b.onclick=()=>a.run?a.run(api):ctx().action(a.id,{});bar.append(b);}
    box.append(bar);}
   if(post){const wrap=el('div','srl-post-approval');wrap.dataset.postApproval='';wrap.innerHTML=`<div class="srl-post-head"><h3>${esc(post.title||'Tác vụ sau phê duyệt')}</h3><span class="sevago-count-badge">${fmt(post.items.length)}</span>${post.description?`<span class="srl-muted">${esc(post.description)}</span>`:''}</div><ul class="srl-post-list"></ul>`;
    const ul=wrap.querySelector('ul');for(const it of post.items){const md=MODE[it.mode]||MODE.manual,li=el('li','srl-post-item');li.dataset.postAction=it.id;li.dataset.mode=it.mode||'manual';
     li.innerHTML=`<span class="srl-post-icon">${icon(it.icon||md[1],16)}</span><div class="srl-post-main"><span class="srl-post-label">${esc(it.label)}</span><small>${esc(md[0])}${it.meta?' · '+esc(it.meta):''}</small></div>${it.status?tag(it.status.label,it.status.tone):''}`;
     if(it.actionLabel){const b=SEVAGO_RECORD.button(it.actionLabel,it.actionIcon,Boolean(it.primary));b.dataset.postRun=it.id;b.disabled=Boolean(it.disabled);if(b.disabled&&it.disabledReason)b.title=it.disabledReason;b.onclick=()=>it.run?it.run(api,it):ctx().action('post:'+it.id,{item:it});li.append(b);}ul.append(li);}
    box.append(wrap);}
   return box;}
  function visibleSections(){const tab=tabs().length?config.tab:null,sec=config.secondaryTabs?.[config.tab]?.length?config.secondary:null;return (config.sections||[]).filter(s=>flag(s.visible,ctx())&&(!tab||!s.tab||s.tab===tab)&&(!sec||!s.secondary||s.secondary===sec));}
  function paintMain(){observer?.disconnect();for(const c of children.splice(0))c?.destroy?.();idActs?.destroy();idActs=null;main.replaceChildren();const idn=identity();if(idn){main.append(idn);mountIdentityActions(idn);}const nav=tabNav();if(nav)main.append(nav);const sub=secondaryNav();if(sub)main.append(sub);
   const list=visibleSections(),jump=sectionNav(list);if(jump)main.append(jump);const grid=el('div','srl-sections');main.append(grid);for(const s of list)renderSection(s,grid);
   if(!list.length){grid.innerHTML='<div class="sr-empty-record"><h2>Không có nội dung</h2><p>Tab này chưa có dữ liệu liên quan.</p></div>';}
   if(jump){observer=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){for(const b of jump.children)b.classList.toggle('active',b.dataset.srlJump===e.target.dataset.section);}},{root:main,rootMargin:'0px 0px -70% 0px'});grid.querySelectorAll('.srl-section').forEach(s=>observer.observe(s));}
   paintContext();}
  function paintContext(){aside.replaceChildren();const c=config.context;const on=Boolean(c?.enabled&&(c.sections||[]).length);element.dataset.context=on?'open':'off';if(!on)return;
   // context.collapsible:false = sections always open (no chevron); context.compact = section padding 12, 8px between sections (2026-12-30).
   // Compact Approval Panel (2026-12-30): a panel led by an `approvers` section drops the extra "Phê duyệt" header — the section
   // title (default "Người phê duyệt") and its Progress Counter become the Panel Header (40px); the section renders without its own
   // heading, so there is one divider and no nested Section Header.
   const lead=c.sections[0]?.type==='approvers'?c.sections[0]:null;aside.dataset.panel=lead?'approvers':'';aside.dataset.compact=String(Boolean(c.compact));
   const head=el('div','srl-context-head');const title=el('h2','',lead?lead.title||'Người phê duyệt':c.title||'Thông tin bổ sung');head.append(title);
   const list=el('div','srl-context-body');list.id=aside.id+'-body';aside.append(head,list);for(const s of c.sections)renderSection(s===lead?{...s,title:'',panelTitle:title.textContent,panelHead:true,collapsible:false}:{...s,collapsible:s.collapsible??(c.collapsible===false?false:s.type!=='approvers')},list);}
  const inIdentity=()=>(config.noticePlacement||config.notice?.placement)==='identity'&&config.identity!==false&&(config.mode||'view')==='view';
  const compact=()=>Boolean(config.compactHeader)&&(config.mode||'view')==='view'&&(config.state||'ready')==='ready'&&config.identity!==false;
  // Identity title row = [title + code] … [History] [Mở toàn trang] [More]: the shared Page Actions allocation, mounted on the row.
  function mountIdentityActions(box){if(!compact()||!idItems.length)return;const head=box.querySelector('.srl-id-head');const row=el('div','srl-id-titlebar');
   if(head){head.replaceWith(row);row.append(head);}else box.prepend(row);row.dataset.identityActions='';idActs=SEVAGO_PAGE_ACTIONS.mount({element:row,left:head||row});idActs.setActions(idItems);}
  const pageTitle=()=>{const h=config.header||{};return h.pageTitle||config.pageTitle||'Chi tiết bản ghi';};
  function paintHeader(){const h=config.header||{},m=config.mode||'view',t=pageTitle();header.titleElement.textContent=t;header.titleElement.title=t;
   back.hidden=h.back===false;back.onclick=()=>h.back?.run?h.back.run(api):config.onBack?.(api);if(h.back?.label)back.setAttribute('aria-label',h.back.label);
   // Opt-in keyboard shortcut for Back in Read-only mode (e.g. header.back.shortcut 'Escape'); none by default (2026-12-28).
   window.SEVAGO_SHORTCUTS?.configure?.(back,{shortcut:m==='view'&&!back.hidden&&h.back?.shortcut?h.back.shortcut:''});
   // Contextual Business Actions: ≤1 Primary + ≤1 Secondary direct; `more:true` (Sao chép, Xuất, Xóa …) always goes to More.
   // compactHeader (opt-in, 2026-12-30, Split Record View): no Page Header row; the Record Identity title row carries the
   // `leading` actions (History, Mở toàn trang; `iconOnly` → 32×32 + tooltip) and every other contextual action goes to More.
   const c=compact();header.element.hidden=c;element.dataset.header=c?'identity':'page';
   const actions=m==='view'?(h.actions||[]).filter(a=>a.placement!=='approval'&&flag(a.visible,ctx())).map(a=>{const icon1=a.iconOnly&&a.icon;const b=SEVAGO_RECORD.button(icon1?'':a.label,a.icon,Boolean(a.primary)&&!c,a.shortcut?{shortcut:a.shortcut}:undefined);if(icon1){b.classList.add('srl-icon-action');b.setAttribute('aria-label',a.label);b.title=a.label;}b.dataset.recordAction=a.id;b.disabled=flag(a.disabled,ctx(),false);if(b.disabled&&a.disabledReason)b.title=a.disabledReason;if(a.danger)b.classList.add('sr-danger');b.onclick=()=>a.run?a.run(api):ctx().action(a.id,{});return c?{element:b,priority:a.priority??(a.primary?100:10),leading:Boolean(a.leading),overflow:!a.leading}:{element:b,priority:a.priority??(a.primary?100:10),primary:Boolean(a.primary),overflow:Boolean(a.more)};}):[];
   const hist=m==='view'?historyAction():null;element.dataset.history=hist?config.history.placement||'header':'off';
   if(c){header.setActions([]);idItems=[...actions,...(hist?[hist.leading?hist:{...hist,overflow:true}]:[])];}else{idItems=[];header.setActions([...actions,...(hist?[hist]:[])]);}
   const n=config.notice;notice.hidden=!n||inIdentity();if(n){notice.dataset.kind=n.kind||'info';notice.setAttribute('role',n.kind==='error'?'alert':'status');notice.innerHTML=`${icon(n.kind==='error'?'error':n.kind==='warning'?'warning':'info',18)}<div><strong>${esc(n.title||'')}</strong>${n.text?`<p>${esc(n.text)}</p>`:''}${n.meta?`<small>${esc(n.meta)}</small>`:''}</div>`;}
   if(!notice.isConnected)header.element.after(notice);}
  function paintFooter(){const m=config.mode||'view',f=config.footer;footer.replaceChildren();footer.hidden=m==='view'||!f;if(footer.hidden)return;
   for(const a of f.actions||[{id:'cancel',label:'Hủy'},{id:'save',label:m==='create'?'Tạo mới':'Lưu thay đổi',icon:'save',primary:true}]){const b=SEVAGO_RECORD.button(a.label,a.icon,Boolean(a.primary));b.dataset.footerAction=a.id;b.onclick=()=>a.run?a.run(api,{...draft}):ctx().action(a.id,{draft:{...draft}});footer.append(b);}}
  function paintState(){const s=config.state||'ready';element.dataset.state=s;if(s==='ready')return false;clear();header.setActions([]);footer.hidden=true;notice.hidden=true;element.dataset.context='off';
   const msg=config.stateText?.[s]||{loading:['Đang tải bản ghi…',''],error:['Không tải được bản ghi','Lỗi kết nối API (Mock). Dữ liệu chưa thay đổi; thử lại sau.'],empty:['Bản ghi chưa có dữ liệu','Các trường thông tin và dữ liệu liên quan đang trống.'],'not-found':['Không tìm thấy bản ghi','Bản ghi không còn tồn tại. Quay lại danh sách để tiếp tục.'],permission:['Không có quyền xem bản ghi','Liên hệ quản trị để được cấp quyền. Không có thao tác nào khả dụng.']}[s];
   if(s==='loading'){main.innerHTML=`<div class="srl-skeleton" aria-busy="true" aria-label="${esc(msg[0])}">${SEVAGO_LOADING.markup()}</div>`;header.titleElement.textContent=config.header?.pageTitle||msg[0];return true;}
   main.innerHTML=`<div class="sr-empty-record srl-state" data-state="${s}">${icon(s==='permission'?'lock':s==='error'?'error':'description',28)}<h2>${esc(msg[0])}</h2><p>${esc(msg[1])}</p>${s==='error'?'<button type="button" class="btn" data-srl-retry>Thử lại</button>':''}</div>`;main.querySelector('[data-srl-retry]')?.addEventListener('click',()=>config.onRetry?.(api));if(s==='permission')header.titleElement.textContent=msg[0];return true;}
  // Master Record History (opt-in `history` config): trigger in the Record Header, Drawer over the page (layout unchanged).
  let historyCtl=null;const historyId=()=>{const h=config.history||{};return h.recordId??config.record?.id??config.header?.code??null;};
  function historyAction(){const h=config.history;if(!h||h.enabled===false||!window.SEVAGO_RECORD_HISTORY||!flag(h.canView,ctx(),true))return null;return SEVAGO_RECORD_HISTORY.trigger({placement:h.placement||'header',onOpen:b=>openHistory(b)}).action;}
  function openHistory(b){historyCtl?.close();const h=config.history;historyCtl=SEVAGO_RECORD_HISTORY.open({...h,recordId:historyId(),recordCode:h.recordCode??config.header?.code,recordName:h.recordName??config.header?.title,returnFocus:b,onClose(){historyCtl=null;h.onClose?.();}});config.onHistoryOpen?.(historyCtl);return historyCtl;}
  function render(){if(disposed)return;element.dataset.pattern=config.pattern||'standard';element.dataset.mode=config.mode||'view';draft=config.mode==='view'?{}:{...(config.draft||config.record||{})};element.dataset.dirty='false';
   syncInline();paintHeader();if(paintState())return;paintFooter();clear();paintMain();}
  function setTab(key){if(config.tab===key)return;config.tab=key;config.secondary=null;paintMain();config.onTabChange?.(key);}
  const ro=new ResizeObserver(()=>{element.dataset.width=element.clientWidth>=1360?'wide':element.clientWidth>=1024?'medium':'narrow';syncInline();});ro.observe(element);
  const api={element,
   update(next={}){const before=historyId();config={...config,...next};if(historyCtl&&(historyId()!==before||config.history?.enabled===false))historyCtl.close();render();return api;},
   openHistory:()=>{const b=element.querySelector('[data-record-history-trigger]');return element.dataset.history&&element.dataset.history!=='off'?openHistory(b):null;},history:()=>historyCtl,
   setState(state){config.state=STATES.includes(state)?state:'ready';render();},setTab,
   setMode(mode){config.mode=mode;render();},getDraft:()=>({...draft}),
   snapshot:()=>({engine:'shared-record-layout-v1',pattern:config.pattern||'standard',mode:config.mode||'view',state:config.state||'ready',tab:config.tab||null,secondary:config.secondary||null,context:element.dataset.context,width:element.dataset.width,sections:[...main.querySelectorAll('.srl-sections>.srl-section')].map(s=>s.dataset.section),history:{trigger:element.dataset.history||'off',open:Boolean(historyCtl),recordId:historyId()},contextSections:[...aside.querySelectorAll('.srl-section')].map(s=>s.dataset.section),actions:[...element.querySelectorAll('[data-record-action]:not([data-approval-action])')].map(b=>b.dataset.recordAction),header:element.dataset.header||'page',pageTitle:header.element.hidden?'':header.titleElement.textContent,statusMessage:(()=>{const m=main.querySelector('[data-status-message]');return m?{kind:m.dataset.kind,text:m.innerText.trim()}:!notice.hidden&&config.notice?{kind:config.notice.kind||'info',text:notice.innerText.trim(),banner:true}:null;})(),identity:main.querySelector('.srl-identity')?{code:recordCode(),title:main.querySelector('.srl-id-title')?.textContent||'',statuses:[...main.querySelectorAll('.srl-identity .srl-status')].map(x=>x.textContent.trim())}:null,approvalActions:[...main.querySelectorAll('[data-approval-action]')].map(b=>b.dataset.approvalAction),postActions:[...main.querySelectorAll('[data-post-action]')].map(x=>x.dataset.postAction),footer:!footer.hidden}),
   suspend(){active=false;historyCtl?.close();children.forEach(c=>c?.suspend?.());header.closeActions();idActs?.close();},resume(){active=true;children.forEach(c=>c?.resume?.());},
   destroy(){disposed=true;historyCtl?.close();idActs?.destroy();idActs=null;life.abort();ro.disconnect();clear();header.destroy();SEVAGO_TOAST.clear({owner:element});element.replaceChildren();element.classList.remove('srl');}};
  config={...initial};render();return api;
 }

 /* ---------- Split Record View: Record List Panel + the same create() detail ---------- */
 // items [{id, code, title, subtitle, status:{label,tone}, meta}], detail(id) → create() config, view 'split' | 'full'.
 // back (opt-in, 2026-12-29): Back in the List Panel header (2026-12-30) in split mode, e.g. Quick Approval Workspace → Proposal List.
 // fullPage:false (2026-12-30) drops the 'Mở toàn trang' action entirely (not moved to More); title row keeps History + More.
 function split(element,{items=[],selectedId,detail,view='split',listTitle='Danh sách',searchPlaceholder='Tìm mã, tên…',onSelect,onViewChange,back=null,fullPage=true,contextInline=880}={}){
  const life=new AbortController();let data=[...items],current=selectedId||data[0]?.id,mode=view,query='',search=null;
  element.classList.add('srl-split');element.dataset.view=mode;
  const list=el('aside','srl-list'),head=el('div','srl-list-head'),title=el('h2','',listTitle),count=el('span','srl-count');
  const searchHost=el('div','srl-list-search'),ul=el('ul','srl-list-items'),host=el('div','srl-split-detail');ul.setAttribute('role','listbox');ul.setAttribute('aria-label',listTitle);const listBack=back?SEVAGO_RECORD.button('','arrow_left'):null;
  // Split Record View header (2026-12-30): Back lives in the List Panel header [Back] [Title] [Count]; the detail has no Page Header row.
  if(listBack){const l=back.label||'Quay lại';listBack.classList.add('srl-back','srl-list-back');listBack.setAttribute('aria-label',l);listBack.title=l;listBack.dataset.splitBack='';listBack.onclick=()=>back.run?.();head.append(listBack);}
  head.append(title,count);list.append(head,searchHost,ul);element.replaceChildren(list,host);
  search=SEVAGO_FORM_FIELDS.create({element:searchHost,bare:true,field:{key:'q',label:'Tìm kiếm',type:'search',placeholder:searchPlaceholder},value:'',onChange:v=>{query=v||'';paintList();}});
  const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
  function paintList(){const q=fold(query.trim()),shown=q?data.filter(x=>fold(x.code+' '+x.title+' '+(x.subtitle||'')).includes(q)):data;count.textContent=q?`${shown.length}/${data.length}`:String(data.length);
   ul.innerHTML=shown.map(x=>`<li role="option" tabindex="${x.id===current?0:-1}" aria-selected="${x.id===current}" data-split-id="${esc(x.id)}"><div class="srl-list-top"><span class="srl-list-code">${esc(x.code)}</span>${x.status?tag(x.status.label,x.status.tone):''}</div><span class="srl-list-title" title="${esc(x.title)}">${esc(x.title)}</span><span class="srl-muted">${esc([x.subtitle,x.meta].filter(Boolean).join(' · '))}</span></li>`).join('')||'<li class="srl-muted">Không có bản ghi phù hợp.</li>';}
  const layout=create(host,{});
  function show(id){current=id;paintList();const cfg=detail(id);layout.update({...cfg,contextInline:cfg.contextInline??contextInline,compactHeader:mode==='split',header:{...cfg.header,back:mode==='full'?{label:'Quay lại Split View',run:()=>setView('split')}:false,actions:[...(cfg.header?.actions||[]),...(mode==='split'&&fullPage?[{id:'open-full',label:'Mở toàn trang',icon:'fullscreen',iconOnly:true,leading:true,priority:1,run:()=>setView('full')}]:[])]}});if(listBack)window.SEVAGO_SHORTCUTS?.configure?.(listBack,{shortcut:mode==='split'&&back?.shortcut?back.shortcut:''});ul.querySelector('[aria-selected=true]')?.scrollIntoView({block:'nearest'});onSelect?.(id);}
  function setView(next){mode=next==='full'?'full':'split';element.dataset.view=mode;show(current);onViewChange?.(mode);}
  ul.addEventListener('click',e=>{const li=e.target.closest('[data-split-id]');if(li&&li.dataset.splitId!==current)show(li.dataset.splitId);},{signal:life.signal});
  ul.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End','Enter'].includes(e.key))return;e.preventDefault();const a=[...ul.querySelectorAll('[data-split-id]')],i=a.findIndex(x=>x.dataset.splitId===current);const n=e.key==='Home'?0:e.key==='End'?a.length-1:e.key==='Enter'?i:Math.max(0,Math.min(a.length-1,i+(e.key==='ArrowDown'?1:-1)));if(a[n]){show(a[n].dataset.splitId);ul.querySelector(`[data-split-id="${CSS.escape(current)}"]`)?.focus();}},{signal:life.signal});
  paintList();if(current)show(current);
  return {element,layout,select:show,setView,setItems(next){data=[...next];paintList();},snapshot:()=>({view:mode,selected:current,total:data.length,detail:layout.snapshot()}),suspend:()=>layout.suspend(),resume:()=>layout.resume(),destroy(){life.abort();search?.destroy();layout.destroy();element.replaceChildren();element.classList.remove('srl-split');}};
 }
 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',PATTERNS,STATES,sectionTypes:()=>[...SECTIONS.keys()],register,create,split,value,CHANGE});
})();
