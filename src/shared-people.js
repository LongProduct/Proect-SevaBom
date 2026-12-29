/* SEVAGO People Components · v1.0-draft (2026-12-28, Pending Product Design Review).
   Built on the Shared Person contract (SEVAGO_PERSON: identity, initials, safe avatar URL) — no second person model.
   - avatar(person,{size})            one Avatar, size is a property (24 | 28 | 32 | 40), photo or initials fallback
   - personList(element,options)      Person List: avatar, primary / secondary label, status, metadata, optional action
   - avatarGroup(element,options)     ONE Avatar Group, layout 'stacked' | 'inline' | 'grid'; adaptive overflow, +N,
                                      tooltip (Shared Tooltip), full list with search, optional Add (People Picker)
   - followers(element,options)       Followers Panel = Avatar Group + People Picker
   - participants(element,options)    Approval Participant List = Person List + approval status + metadata
   - approvers(element,options)       Approvers List = Approval Participant Item (status icon, opinions, rank order)
   Full lists open in the Master Dialog; Add opens SEVAGO_SELECTION_DIALOG (entityType follower / employee).
   Nothing here changes a Master Table row: use these components in records, panels and dialogs. */
window.SEVAGO_PEOPLE=(()=>{
 'use strict';
 const SIZES=Object.freeze([24,28,32,40]),LAYOUTS=Object.freeze(['stacked','inline','grid']),VARIANTS=Object.freeze(['basic','subtitle','status','action']);
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 const P=()=>window.SEVAGO_PERSON;
 const size=v=>SIZES.includes(Number(v))?Number(v):32;
 // Item = a person value ({employeeId, fullName, avatarUrl}, "[NV001] - Tên", …) or {person, …extra}.
 const personOf=item=>item&&typeof item==='object'&&item.person!==undefined?item.person:item;
 const idOf=item=>{const p=P().normalize(personOf(item));return item?.id!=null?String(item.id):p.employeeId||p.fullName;};
 const nameOf=item=>{const p=P().normalize(personOf(item));return p.fullName||p.employeeId||'Chưa xác định';};
 const labelOf=item=>P().format(personOf(item))||'Chưa xác định';
 const tone=t=>['red','amber','green','blue','neutral'].includes(t)?t:'neutral';
 const badge=s=>s?`<span class="cell-chip${tone(s.tone)==='neutral'?' neutral':''}" data-schema-tag data-tag-tone="${tone(s.tone)}" title="${esc(s.label)}">${s.icon?icon(s.icon,14):''}${esc(s.label)}</span>`:'';

 function avatar(person,{size:px=32,label}={}){
  const s=size(px),p=P().normalize(personOf(person)),text=label||labelOf(person),initials=P().initials(personOf(person)),url=P().avatarURL(personOf(person));
  return `<span class="sp-avatar" style="--sp-size:${s}px" data-sp-size="${s}" aria-hidden="true"><span class="sp-initials">${initials?esc(initials):icon('person',Math.round(s*.55))}</span>${url?`<img class="sp-photo" src="${esc(url)}" alt="" decoding="async" loading="lazy">`:''}</span>`;
 }
 // Broken photos fall back to the initials underneath (no empty frame).
 function hydrate(root){for(const img of root.querySelectorAll('img.sp-photo:not([data-sp-ready])')){img.dataset.spReady='';img.addEventListener('error',()=>{img.hidden=true;},{once:true});}}

 function row(item,{variant,size:px,actions}){
  const secondary=item.secondary??[item.title,item.department].filter(Boolean).join(' · '),meta=item.meta||'',status=item.status,action=variant==='action'?item.action||actions:null;
  return `<li class="sp-row" data-sp-variant="${variant}" data-person-id="${esc(idOf(item))}">${avatar(item,{size:px})}<span class="sp-text"><span class="sp-primary" title="${esc(labelOf(item))}">${esc(labelOf(item))}</span>${variant!=='basic'&&secondary?`<span class="sp-secondary" title="${esc(secondary)}">${esc(secondary)}</span>`:''}${item.note?`<span class="sp-note" title="${esc(item.note)}">${esc(item.note)}</span>`:''}</span>${((variant==='status'||variant==='action')&&status)||meta?`<span class="sp-side">${(variant==='status'||variant==='action')&&status?`<span class="sp-status">${badge(status)}</span>`:''}${meta?`<span class="sp-meta" title="${esc(meta)}">${esc(meta)}</span>`:''}</span>`:''}${action&&!item.actionHidden?`<button type="button" class="btn sp-action" data-sp-action="${esc(idOf(item))}" aria-label="${esc((action.label||'Thao tác')+' · '+nameOf(item))}" title="${esc(action.label||'Thao tác')}"${item.actionDisabled?' disabled':''}>${icon(action.icon||'more',16)}</button>`:''}</li>`;
 }

 // Full list: Master Dialog + Form Fields search; every list opens the same way.
 function fullList({title,items,variant='subtitle',size:px=32,actions,onAction,search=true,render=row,bind}){
  let query='',ctl=null;
  return SEVAGO_MASTER_DIALOG.open({kind:'custom',size:'M',title:`${title} (${items.length.toLocaleString('vi-VN')})`,
   render(body){const host=document.createElement('div');host.className='sp-full';const list=document.createElement('ul');list.className='sp-list sp-full-list';list.setAttribute('aria-label',title);const count=document.createElement('p');count.className='sp-count';
    const paint=()=>{const q=fold(query.trim()),shown=q?items.filter(x=>fold(labelOf(x)+' '+(x.secondary||'')+' '+(x.title||'')+' '+(x.department||'')+' '+(x.status?.label||'')).includes(q)):items;
     list.innerHTML=shown.length?shown.map(x=>render(x,{variant,size:px,actions})).join(''):'<li class="sp-empty">Không có người phù hợp.</li>';count.textContent=q?`${shown.length.toLocaleString('vi-VN')} / ${items.length.toLocaleString('vi-VN')} người`:'';hydrate(list);};
    if(search&&items.length>8){const s=document.createElement('div');host.append(s);ctl=SEVAGO_FORM_FIELDS.create({element:s,field:{key:'q',label:'Tìm người',type:'search',placeholder:'Tìm tên, MSNV, chức danh…'},value:'',onChange:v=>{query=v||'';paint();}});}
    host.append(count,list);body.append(host);bind?.(list,items);list.addEventListener('click',e=>{const b=e.target.closest('[data-sp-action]');if(b)onAction?.(items.find(x=>idOf(x)===b.dataset.spAction));});paint();
    return {destroy(){ctl?.destroy();},focus(){ctl?.focus?.();}};},
   actions:[{id:'close',label:'Đóng',close:true}]});
 }

 // Person List. maxVisible caps the rows in place; "Xem tất cả" opens the full list (search from 9 people).
 function personList(element,{items=[],variant='subtitle',size:px=32,maxVisible=0,title='Danh sách người',emptyText='Chưa có người.',action,onAction}={}){
  if(!VARIANTS.includes(variant))throw Error('Person List variant không hợp lệ: '+variant);
  const life=new AbortController();let data=[...items];element.classList.add('sp-person-list');
  function paint(){const shown=maxVisible>0?data.slice(0,maxVisible):data,rest=data.length-shown.length;
   element.innerHTML=data.length?`<ul class="sp-list" aria-label="${esc(title)}">${shown.map(x=>row(x,{variant,size:px,actions:action})).join('')}</ul>${rest>0?`<button type="button" class="btn btn-ghost sp-more" data-sp-all>Xem tất cả ${data.length.toLocaleString('vi-VN')} người</button>`:''}`:`<p class="sp-empty">${esc(emptyText)}</p>`;hydrate(element);}
  element.addEventListener('click',e=>{const a=e.target.closest('[data-sp-action]'),all=e.target.closest('[data-sp-all]');if(a)onAction?.(data.find(x=>idOf(x)===a.dataset.spAction));if(all)fullList({title,items:data,variant,size:px,actions:action,onAction});},{signal:life.signal});
  paint();return {element,setItems(next){data=[...next];paint();},items:()=>[...data],destroy(){life.abort();element.replaceChildren();element.classList.remove('sp-person-list');}};
 }

 // Avatar Group. layout: stacked (overlap) | inline (avatar + name) | grid (tiles). size is a property.
 // maxVisible: fixed cap; otherwise adaptive: as many as fit the width, the rest becomes +N.
 function avatarGroup(element,{people=[],layout='stacked',size:px=28,maxVisible=0,maxRows=2,label='Danh sách người',readOnly=false,disabled=false,add=null,onChange,picker={}}={}){
  if(!LAYOUTS.includes(layout))throw Error('Avatar Group layout không hợp lệ: '+layout);
  const life=new AbortController(),s=size(px);let data=[...people],tipped=new WeakSet(),frame=0;
  element.classList.add('sp-avatar-group');element.dataset.spLayout=layout;element.dataset.spSize=String(px);element.setAttribute('role','group');element.setAttribute('aria-label',label);
  const canAdd=()=>Boolean(add)&&!readOnly&&!disabled;
  function capacity(){if(maxVisible>0)return maxVisible;const w=element.clientWidth;if(!w)return data.length;
   const reserve=(canAdd()?s+8:0)+(s+8);if(layout==='stacked'){const step=Math.round(s*.72);return Math.max(1,Math.floor((w-reserve-s)/step)+1);}
   if(layout==='inline'){const unit=s+96+8;return Math.max(1,Math.floor((w-reserve)/unit));}
   const cols=Math.max(1,Math.floor((w+8)/(168+8)));return Math.max(1,cols*maxRows-1);}
  function paint(){const cap=capacity(),shown=data.length>cap?data.slice(0,Math.max(0,cap)):data,rest=data.length-shown.length;
   element.dataset.spOverflow=String(rest);element.classList.toggle('is-disabled',disabled);
   element.innerHTML=`${shown.map(x=>`<span class="sp-member" tabindex="0" data-person-id="${esc(idOf(x))}" aria-label="${esc(labelOf(x))}">${avatar(x,{size:s})}${layout==='stacked'?'':`<span class="sp-member-text"><span class="sp-primary">${esc(nameOf(x))}</span>${layout==='grid'&&(x.secondary||x.title)?`<span class="sp-secondary">${esc(x.secondary||x.title)}</span>`:''}</span>`}</span>`).join('')}${rest>0?`<button type="button" class="sp-more-badge" style="--sp-size:${s}px" data-sp-all aria-label="Xem tất cả ${data.length} người · còn ${rest} người">+${rest}</button>`:''}${!data.length?'<span class="sp-empty">Chưa có người.</span>':''}${add&&!readOnly?`<button type="button" class="sp-add" style="--sp-size:${s}px" data-sp-add aria-label="${esc(add.label||'Thêm người')}" title="${esc(add.label||'Thêm người')}"${disabled?' disabled':''}>${icon('add',Math.round(s*.55))}</button>`:''}`;
   hydrate(element);for(const m of element.querySelectorAll('.sp-member')){const x=data.find(p=>idOf(p)===m.dataset.personId);SEVAGO_FORM_FIELDS.tooltip({host:m,text:()=>[labelOf(x),x.secondary||x.title].filter(Boolean).join('\n'),signal:life.signal});}
   if(rest>0)SEVAGO_FORM_FIELDS.tooltip({host:element.querySelector('[data-sp-all]'),text:()=>data.slice(shown.length,shown.length+8).map(nameOf).join('\n')+(rest>8?`\n… và ${rest-8} người khác`:''),signal:life.signal});}
  async function addPeople(){if(!canAdd())return;const source=typeof add.source==='function'?await add.source():add.source||[];
   const res=await SEVAGO_SELECTION_DIALOG.select({entityType:add.entityType||'follower',title:add.title||add.label||'Thêm người',selectionMode:'multiple',selectedIds:data.map(idOf),dataSource:source,confirmLabel:'Xác nhận',...picker});
   if(!res)return;const byId=new Map(source.map(x=>[String(x.id),x]));data=res.ids.map(id=>data.find(x=>idOf(x)===String(id))||add.toPerson?.(byId.get(String(id)))||byId.get(String(id))).filter(Boolean);paint();onChange?.([...data]);}
  element.addEventListener('click',e=>{if(e.target.closest('[data-sp-all]'))fullList({title:label,items:data,variant:'subtitle',size:32});if(e.target.closest('[data-sp-add]'))addPeople();},{signal:life.signal});
  element.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.sp-member'))fullList({title:label,items:data,variant:'subtitle',size:32});},{signal:life.signal});
  const ro=maxVisible>0?null:new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint);});ro?.observe(element);paint();
  return {element,setPeople(next){data=[...next];paint();},people:()=>[...data],openAll:()=>fullList({title:label,items:data,variant:'subtitle',size:32}),add:addPeople,snapshot:()=>({layout,size:s,total:data.length,visible:element.querySelectorAll('.sp-member').length,overflow:Number(element.dataset.spOverflow||0)}),destroy(){life.abort();ro?.disconnect();cancelAnimationFrame(frame);element.replaceChildren();}};
 }

 // Followers Panel = Avatar Group + People Picker (Add / remove through the picker; read-only hides Add).
 function followers(element,{people=[],source=[],readOnly=false,layout='stacked',size:px=28,onChange,label='Người theo dõi'}={}){
  return avatarGroup(element,{people,layout,size:px,label,readOnly,add:readOnly?null:{label:'Thêm người theo dõi',entityType:'follower',source,toPerson:x=>x&&({id:x.id,person:{employeeId:x.code||x.id,fullName:x.name},secondary:[x.title,x.dept].filter(Boolean).join(' · ')})},onChange});
 }

 // Approval Participant List: approval status + time / comment per person. maxVisible keeps the panel short.
 const APPROVAL=Object.freeze({waiting:{label:'Chưa đến lượt',tone:'neutral',icon:'clock'},current:{label:'Đang đến lượt',tone:'blue',icon:'arrow_right'},approved:{label:'Đã phê duyệt',tone:'green',icon:'check'},rejected:{label:'Đã từ chối',tone:'red',icon:'close'},returned:{label:'Yêu cầu bổ sung',tone:'amber',icon:'undo'},skipped:{label:'Không cần duyệt',tone:'neutral',icon:'minus'},overdue:{label:'Quá hạn',tone:'red',icon:'warning'}});

 /* Approval Participant Item + Approvers List (2026-12-29, Draft · Pending Product Design Review).
    Item: Avatar 32 · Họ tên 14/500 · Chức danh 12 · Comment icon + counter (only when > 0) · Status icon 16.
    Status icon: shape + colour from the existing tone tokens; label (tooltip + aria-label) from APPROVAL, so the system
    status mapping is not changed. Order: organizational rank (item.rank, higher first) from HRM data; same or missing
    rank keeps the configured order (unranked after ranked). Never reordered by approval state; workflow order unchanged. */
 // shape (2026-12-29): filled = 20px circle in the tone colour + white glyph (approved, rejected); pulse = current; dot = waiting.
 const STATUS_ICON=Object.freeze({approved:{icon:'check',tone:'green',shape:'filled'},current:{icon:'schedule',tone:'amber',shape:'pulse'},overdue:{icon:'schedule',tone:'red',shape:'icon'},rejected:{icon:'close',tone:'red',shape:'filled'},returned:{icon:'undo',tone:'amber',shape:'icon'},waiting:{icon:'circle',tone:'neutral',shape:'dot'},skipped:{icon:'minus',tone:'neutral',shape:'icon'}});
 const statusOf=state=>({...(STATUS_ICON[state]||STATUS_ICON.waiting),label:(APPROVAL[state]||APPROVAL.waiting).label,state:STATUS_ICON[state]?state:'waiting'});
 // Status slot 20px (2026-12-29). current (Đang đến lượt): 10px dot in a 24px box (negative margin → still a 20px slot) with a CSS pulse ring
 // (1800ms ease-out, transform/opacity only, stops when the state changes because the element is redrawn; reduced motion = static).
 const statusIcon=state=>{const s=statusOf(state),inner=s.shape==='pulse'?'<i class="sp-pulse-dot" aria-hidden="true"></i>':s.shape==='dot'?'<i class="sp-dot" aria-hidden="true"></i>':icon(s.icon,s.shape==='filled'?14:20);
  return `<span class="sp-status-icon${s.shape==='pulse'?' sp-status-pulse':''}" role="img" data-tone="${s.tone}" data-shape="${s.shape}" data-sp-status="${esc(s.state)}" aria-label="${esc(s.label)}">${inner}</span>`;};
 // Compact Progress Counter (2026-12-29): "✓ 2/5" chip, 24px · 12px · radius 4; tooltip = number of people who approved.
 const counterTip=(done,total)=>`Đã phê duyệt ${Number(done).toLocaleString('vi-VN')}/${Number(total).toLocaleString('vi-VN')} người`;
 function progressCounter(done,total,{signal}={}){const c=document.createElement('span');c.className='sp-progress-counter';c.dataset.approversProgress=`${done}/${total}`;c.dataset.complete=String(total>0&&done>=total);c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label',counterTip(done,total));
  c.innerHTML=`${icon('check_circle',14)}<span class="sp-progress-value">${Number(done).toLocaleString('vi-VN')}/${Number(total).toLocaleString('vi-VN')}</span>`;
  window.SEVAGO_FORM_FIELDS?.tooltip?.({host:c,text:()=>counterTip(done,total),signal});return c;}
 const byRank=list=>list.map((x,i)=>({x,i,r:Number.isFinite(Number(x?.rank))&&x?.rank!==null&&x?.rank!==''?Number(x.rank):null})).sort((a,b)=>a.r===null&&b.r===null?a.i-b.i:a.r===null?1:b.r===null?-1:(b.r-a.r)||(a.i-b.i)).map(o=>o.x);
 const countLabel=n=>n>99?'99+':String(n);
 function approverItem(x){const n=(x.comments||[]).length,title=x.title??x.secondary??'',id=esc(idOf(x));
  return `<li class="sp-approver" data-person-id="${id}" data-approval="${esc(statusOf(x.approval).state)}">${avatar(x,{size:32})}<span class="sp-text"><span class="sp-primary sp-approver-name">${esc(nameOf(x))}</span>${title?`<span class="sp-secondary">${esc(title)}</span>`:''}</span><span class="sp-approver-side">${n?`<button type="button" class="sp-comment" data-sp-comments="${id}" aria-label="Xem ${n} ý kiến phê duyệt · ${esc(nameOf(x))}">${icon('comment',16)}<span class="sp-comment-count">${countLabel(n)}</span></button>`:''}${statusIcon(x.approval)}</span></li>`;}
 // Approval opinions of ONE person: Shared Popover for one short opinion, Master Drawer for several or long ones.
 let opinionUI=null;
 function opinionHTML(list){return list.map(c=>`<article class="sp-opinion"><header class="sp-opinion-head">${c.actor?avatar(c.actor,{size:24}):''}<span class="sp-opinion-who"><strong>${esc(c.actor?nameOf(c.actor):'—')}</strong><span class="sp-secondary">${esc(c.at||'')}</span></span>${c.status?badge(c.status):''}</header><p class="sp-opinion-text">${esc(c.text||c.reason||c.comment||'')}</p></article>`).join('');}
 function opinions(anchor,person,list){
  if(opinionUI?.anchor===anchor){opinionUI.close();return null;}opinionUI?.close();
  const items=[...list],title='Ý kiến phê duyệt · '+nameOf(person),short=items.length===1&&String(items[0].text||items[0].reason||items[0].comment||'').length<=160;
  if(!short||!window.SEVAGO_FLOATING_POPOVER)return SEVAGO_MASTER_DIALOG.drawer({kind:'custom',size:'M',title,description:`${items.length} ý kiến · tách biệt với Thảo luận`,render(body){const box=document.createElement('div');box.className='sp-opinions';box.dataset.spOpinions='drawer';box.innerHTML=opinionHTML(items);hydrate(box);body.append(box);},actions:[{id:'close',label:'Đóng',close:true}]});
  const doc=anchor.ownerDocument,pop=doc.createElement('div');pop.className='sp-opinion-pop';pop.dataset.spOpinions='popover';pop.setAttribute('role','dialog');pop.setAttribute('aria-label',title);
  pop.innerHTML=`<div class="sp-opinion-pop-title">Ý kiến phê duyệt</div>${opinionHTML(items)}`;hydrate(pop);(anchor.closest('dialog[open]')||doc.body).append(pop);
  const esc=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();anchor.focus({preventScroll:true});}};doc.addEventListener('keydown',esc,true);
  const close=()=>{if(opinionUI?.pop!==pop)return;opinionUI=null;doc.removeEventListener('keydown',esc,true);anchor.setAttribute('aria-expanded','false');floating.destroy();pop.remove();},floating=SEVAGO_FLOATING_POPOVER.mount({element:pop,anchor,width:300,placement:'bottom-end',kind:'approval-opinion',close});
  opinionUI={anchor,pop,close};return {close};
 }
 function bindApprovers(root,data,signal){
  hydrate(root);
  for(const li of root.querySelectorAll('.sp-approver')){const x=data.find(p=>idOf(p)===li.dataset.personId);if(!x)continue;
   const name=li.querySelector('.sp-approver-name');SEVAGO_FORM_FIELDS.tooltip({host:name,text:()=>[labelOf(x),x.title??x.secondary].filter(Boolean).join('\n'),signal});
   const st=li.querySelector('.sp-status-icon');SEVAGO_FORM_FIELDS.tooltip({host:st,text:()=>statusOf(x.approval).label,signal});
   const cm=li.querySelector('.sp-comment');if(cm){cm.setAttribute('aria-haspopup','dialog');cm.setAttribute('aria-expanded','false');SEVAGO_FORM_FIELDS.tooltip({host:cm,text:()=>`Xem ${(x.comments||[]).length} ý kiến phê duyệt`,signal});}}
  root.addEventListener('click',e=>{const b=e.target.closest('[data-sp-comments]');if(!b)return;const x=data.find(p=>idOf(p)===b.dataset.spComments);if(x)opinions(b,x,x.comments||[]);},{signal});
 }
 function approvers(element,{items=[],title='Người xét duyệt',maxVisible=0,emptyText='Chưa có người xét duyệt.',sort=true}={}){
  const life=new AbortController();let data=sort?byRank(items):[...items];element.classList.add('sp-approvers');
  function paint(){const shown=maxVisible>0?data.slice(0,maxVisible):data,rest=data.length-shown.length;
   element.innerHTML=data.length?`<ul class="sp-list sp-approver-list" aria-label="${esc(title)}">${shown.map(approverItem).join('')}</ul>${rest>0?`<button type="button" class="btn btn-ghost sp-more" data-sp-all>Xem tất cả ${data.length.toLocaleString('vi-VN')} người</button>`:''}`:`<p class="sp-empty">${esc(emptyText)}</p>`;
   bindApprovers(element.querySelector('.sp-approver-list')||element,data,life.signal);}
  element.addEventListener('click',e=>{if(e.target.closest('[data-sp-all]'))fullList({title,items:data,render:approverItem,bind:(list,all)=>bindApprovers(list,all,life.signal)});},{signal:life.signal});
  paint();return {element,items:()=>[...data],setItems(next){data=sort?byRank(next):[...next];paint();},destroy(){life.abort();opinionUI?.close();element.replaceChildren();element.classList.remove('sp-approvers');}};
 }
 function participants(element,{items=[],maxVisible=5,title='Người xét duyệt',size:px=32}={}){
  // Narrow Context Panel: step / time replace the job title on line 2; status is the only trailing element (row 48–56px).
  return personList(element,{items:items.map(x=>({...x,status:APPROVAL[x.approval]||x.status,secondary:[x.meta||x.at,x.secondary??x.title].filter(Boolean).join(' · '),meta:''})),variant:'status',size:px,maxVisible,title});
 }
 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',SIZES,LAYOUTS,VARIANTS,APPROVAL,STATUS_ICON,avatar,hydrate,personList,avatarGroup,followers,participants,approvers,approverItem,statusIcon,progressCounter,byRank,opinions,fullList,idOf,labelOf,nameOf,badge});
})();
