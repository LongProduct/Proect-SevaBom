/* Common Selection Dialog · v1.0 Draft / Pending Review.
   One Base Selection Dialog for every "choose records" flow (people, job titles, departments, products, materials,
   generic master data). Built only from shared parts: Modal Portal (native dialog lifecycle, Esc, backdrop),
   Record dialog header / footer, Form Fields (search, select filters), the shared native checkbox, Person Cell,
   cell chips and the Loading spinner. No entity schema is hard-coded: domain presets only supply wording/defaults.
   Variants: list | table | tree. Modes: single | multiple. Data: local array or server-side { load, resolve, selectAll }.
   Spec: docs/components/SELECTION_DIALOG.md */
window.SEVAGO_SELECTION_DIALOG=(()=>{
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fmt=n=>Number(n||0).toLocaleString('vi-VN');
 const foldChar=c=>c.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
 const fold=v=>Array.from(String(v??''),foldChar).join('');
 const icon=(name,size=16,className='')=>SEVAGO_ICON.create({name,size,className}).outerHTML;
 const PEOPLE=new Set(['user','employee','follower']);
 /* Domain presets: wording and sensible defaults only. Every value can be overridden by the caller. */
 const PRESETS=Object.freeze({
  user:{title:'Chọn người dùng',noun:'người dùng',placeholder:'Tìm tên, MSNV, phòng ban...',searchFields:['code','name','dept','title'],meta:x=>[x.dept,x.title]},
  employee:{title:'Chọn nhân viên',noun:'nhân viên',placeholder:'Tìm tên, MSNV, phòng ban...',searchFields:['code','name','dept','title'],meta:x=>[x.dept,x.title]},
  follower:{title:'Chọn người theo dõi',noun:'người theo dõi',placeholder:'Tìm tên, MSNV...',searchFields:['code','name','dept','title'],meta:x=>[x.dept,x.title]},
  jobTitle:{title:'Chọn chức danh',noun:'chức danh',placeholder:'Tìm mã hoặc tên chức danh...',searchFields:['code','name','dept','job'],meta:x=>[x.dept,x.job]},
  department:{title:'Chọn phòng ban',noun:'phòng ban',placeholder:'Tìm mã hoặc tên phòng ban...',searchFields:['code','name'],variant:'tree'},
  product:{title:'Chọn sản phẩm',noun:'sản phẩm',placeholder:'Tìm mã hoặc tên sản phẩm...',searchFields:['code','name'],variant:'table'},
  material:{title:'Chọn vật tư',noun:'vật tư',placeholder:'Tìm mã hoặc tên vật tư...',searchFields:['code','name'],variant:'table'},
  entity:{title:'Chọn đối tượng',noun:'đối tượng',placeholder:'Tìm kiếm...',searchFields:['code','name']}
 });
 const ROW={list:40,listMeta:52,table:36,tree:36};
 let sequence=0,current=null;

 function open(options={}){
  const preset=PRESETS[options.entityType]||PRESETS.entity;
  const o={selectionMode:'multiple',presentationVariant:preset.variant||'list',allowSelectAll:true,selectAllScope:'results',pageSize:50,
   confirmLabel:null,minSelection:0,maxSelection:0,parentKey:'parentId',...preset,...options};
  o.searchFields=options.searchFields||preset.searchFields;o.noun=options.noun||preset.noun;o.title=options.title||preset.title;
  const multiple=o.selectionMode!=='single',variant=o.presentationVariant,people=PEOPLE.has(o.entityType)&&variant==='list';
  const get=(x,k)=>x==null?'':typeof k==='function'?k(x):x[k];
  const idOf=x=>String(o.getId?o.getId(x):x.id);
  const codeOf=x=>o.getCode?o.getCode(x):x.code??x.id;
  const nameOf=x=>o.getName?o.getName(x):x.name??x.label??'';
  const metaOf=x=>{const m=o.getMeta?o.getMeta(x):o.meta?o.meta(x):x.description;return (Array.isArray(m)?m.filter(Boolean).join(' · '):m)||'';};
  const statusOf=x=>o.getStatus?o.getStatus(x):null;
  const disabledOf=x=>{const d=o.isItemDisabled?.(x);return d?typeof d==='string'?d:'Không được phép chọn':'';};
  const hasMeta=variant==='list'&&(o.getMeta||o.meta||o.itemRenderer);
  const rowH=variant==='table'?ROW.table:variant==='tree'?ROW.tree:hasMeta?ROW.listMeta:ROW.list;
  const server=!Array.isArray(o.dataSource)&&o.dataSource!=null,source=server?(typeof o.dataSource==='function'?{load:o.dataSource}:o.dataSource):null;
  const local=server?[]:o.dataSource||[];
  const known=new Map(local.map(x=>[idOf(x),x]));
  const hay=new Map(local.map(x=>[idOf(x),fold(o.searchFields.map(k=>get(x,k)).join(' '))]));
  /* Tree index (local data only). */
  const kids=new Map(),parentOf=new Map();
  if(variant==='tree'){for(const x of local){const p=x[o.parentKey]!=null&&known.has(String(x[o.parentKey]))?String(x[o.parentKey]):'';parentOf.set(idOf(x),p);if(!kids.has(p))kids.set(p,[]);kids.get(p).push(x);}}
  const expanded=new Set(variant==='tree'?(kids.get('')||[]).map(idOf):[]);
  const initial=(o.selectedIds||[]).map(String);
  const chosen=new Map(initial.map(id=>[id,known.get(id)||{id,name:id,__unresolved:true}]));
  const state={query:String(o.query||''),filters:{},page:1,total:0,items:[],loading:false,error:'',active:0,selQuery:'',guard:'',review:false,notice:'',controller:null,timer:0};
  const fields=[],titleId='ssd-title-'+(++sequence);let settled=false,resolvePromise;
  const promise=new Promise(r=>resolvePromise=r);
  const filterDefs=(o.filters||[]).map(f=>({...f,options:f.options==='auto'||!f.options?[...new Set(local.map(x=>get(x,f.key)).filter(v=>v!==''&&v!=null))].sort((a,b)=>String(a).localeCompare(String(b),'vi')).map(v=>({value:String(v),label:String(v)})):f.options}));
  const confirmText=n=>(o.confirmLabel||(multiple?'Xác nhận':'Chọn'))+(multiple?' ('+fmt(n)+')':'');

  const portal=SEVAGO_MODAL_PORTAL.create({className:'sevago-record-dialog ssd-dialog'+(multiple?'':' is-single'),labelledBy:titleId,beforeClose:guard,
   onClose(){finish(state.result||null);},
   html:`<header class="dialog-header"><h2 id="${titleId}" class="clip">${esc(o.title)}</h2><button type="button" data-modal-close aria-label="Đóng">${icon('close')}</button></header>
   <div class="ssd-body" data-ssd-variant="${esc(variant)}" data-ssd-mode="${multiple?'multiple':'single'}">
    <section class="ssd-pane ssd-source" aria-label="Danh sách ${esc(o.noun)}">
     <div class="ssd-pane-head"><strong data-ssd-total></strong></div>
     <div class="ssd-tools"><div data-ssd-search></div>${filterDefs.map((f,i)=>`<div data-ssd-filter="${i}"></div>`).join('')}</div>
     ${multiple&&o.allowSelectAll?'<div class="ssd-bulk" data-ssd-bulk><label><input type="checkbox" data-ssd-all><span class="clip" data-ssd-all-label></span></label><button type="button" class="ssd-link" data-ssd-all-results hidden></button></div>':''}
     ${variant==='table'?`<div class="ssd-table-head" role="row">${multiple?'<span class="ssd-check-col"></span>':''}${(o.columns||[]).map(c=>`<span class="clip" role="columnheader" style="${c.width?'flex:0 0 '+c.width+'px':'flex:1 1 0'}">${esc(c.label)}</span>`).join('')}</div>`:''}
     <div class="ssd-scroll" data-ssd-list tabindex="0" role="listbox" aria-multiselectable="${multiple}" aria-label="${esc(o.title)}"><div class="ssd-spacer"></div></div>
     <div class="ssd-pager" data-ssd-pager hidden><button type="button" class="btn" data-ssd-prev aria-label="Trang trước">${icon('left',16)}</button><span data-ssd-page></span><button type="button" class="btn" data-ssd-next aria-label="Trang sau">${icon('right',16)}</button></div>
    </section>
    ${multiple?`<section class="ssd-pane ssd-picked" aria-label="Đã chọn">
     <div class="ssd-pane-head"><strong data-ssd-count></strong><button type="button" class="btn ssd-clear" data-ssd-clear>${icon('delete',16)}<span>Bỏ chọn tất cả</span></button></div>
     <div class="ssd-tools"><div data-ssd-sel-search></div></div>
     <div class="ssd-scroll" data-ssd-selected><div class="ssd-spacer"></div></div>
    </section>`:''}
   </div>
   <footer class="dialog-footer ssd-footer"><div class="ssd-footer-info" data-ssd-info aria-live="polite"></div><div class="ssd-footer-actions" data-ssd-actions></div></footer>`});
  const d=portal.element,$=s=>d.querySelector(s),list=$('[data-ssd-list]'),sel=$('[data-ssd-selected]');
  d.style.setProperty('--ssd-row',rowH+'px');

  /* ---------- data ---------- */
  function matches(x){
   if(state.query&&!hay.get(idOf(x))?.includes(fold(state.query)))return false;
   for(const f of filterDefs){const v=state.filters[f.key];if(v&&!(f.match?f.match(x,v):String(get(x,f.key))===v))return false;}
   return true;}
  function treeRows(){
   const out=[],filtering=state.query||Object.values(state.filters).some(Boolean);
   let keep=null;if(filtering){keep=new Set();for(const x of local)if(matches(x)){let id=idOf(x);while(id&&!keep.has(id)){keep.add(id);id=parentOf.get(id);}}}
   const walk=(pid,depth)=>{for(const x of kids.get(pid)||[]){const id=idOf(x);if(keep&&!keep.has(id))continue;const branch=(kids.get(id)||[]).length>0;out.push({item:x,depth,branch,match:!keep||matches(x)});if(branch&&(keep||expanded.has(id)))walk(id,depth+1);}};
   walk('',0);return out;}
  function rows(){
   if(server)return state.items.map(item=>({item,depth:0}));
   if(variant==='tree')return treeRows();
   return local.filter(matches).map(item=>({item,depth:0}));}
  let shown=[];
  async function load(){
   if(!server){shown=rows();state.total=shown.length;return;}
   state.controller?.abort();const ctl=new AbortController();state.controller=ctl;state.loading=true;state.error='';paintList();
   try{const r=await source.load({query:state.query,filters:{...state.filters},page:state.page,pageSize:o.pageSize,signal:ctl.signal});if(ctl.signal.aborted||settled)return;
    state.items=r.items||[];state.total=r.total??state.items.length;for(const x of state.items){const id=idOf(x);known.set(id,x);if(chosen.has(id)&&chosen.get(id).__unresolved)chosen.set(id,x);}}
   catch(e){if(ctl.signal.aborted)return;state.items=[];state.error=e?.message||'Không thể tải dữ liệu.';}
   state.loading=false;shown=rows();}
  async function refresh(resetPage=true){if(resetPage)state.page=1;state.active=0;list.scrollTop=0;await load();if(!settled)paint();}

  /* ---------- rendering ---------- */
  function mark(text){
   const q=fold(state.query).trim(),value=String(text??'');if(!q)return esc(value);
   const chars=Array.from(value),folded=chars.map(foldChar).join(''),at=folded.indexOf(q);
   if(at<0||folded.length!==chars.length)return esc(value);
   return esc(chars.slice(0,at).join(''))+'<mark>'+esc(chars.slice(at,at+q.length).join(''))+'</mark>'+esc(chars.slice(at+q.length).join(''));}
  function content(x,{picked=false}={}){
   const ctx={esc,mark:picked?esc:mark,query:state.query,picked};
   if(x.__unresolved)return `<span class="ssd-line"><span class="clip">${esc(x.id)}</span></span>`;
   if(o.itemRenderer)return o.itemRenderer(x,ctx);
   if(variant==='table'&&!picked)return (o.columns||[]).map(c=>`<span class="ssd-cell clip" style="${c.width?'flex:0 0 '+c.width+'px':'flex:1 1 0'}">${c.render?c.render(x,ctx):ctx.mark(get(x,c.key))}</span>`).join('');
   const status=statusOf(x),meta=metaOf(x);
   const main=people?SEVAGO_PERSON.render({employeeId:codeOf(x),fullName:nameOf(x),avatarUrl:x.avatarUrl},{esc,marked:ctx.mark,icon:(n,k)=>icon(n,15,'ico '+(k||''))})
    :`<span class="ssd-title clip">${codeOf(x)!==''&&codeOf(x)!==nameOf(x)?`<span class="ssd-code">${ctx.mark(codeOf(x))}</span> · `:''}${ctx.mark(nameOf(x))}</span>`;
   return `<span class="ssd-line">${main}${meta&&(hasMeta||picked)?`<small class="clip">${ctx.mark(meta)}</small>`:''}</span>${status?`<span class="cell-chip ${esc(status.tone||'neutral')}">${esc(status.label)}</span>`:''}`;}
  function sourceRow(r,i){
   const x=r.item,id=idOf(x),on=chosen.has(id),off=disabledOf(x);
   const indent=variant==='tree'?`<span class="ssd-indent" style="width:${r.depth*20}px"></span>${r.branch?`<button type="button" class="ssd-branch" tabindex="-1" data-ssd-branch="${esc(id)}" aria-label="Mở hoặc thu gọn">${icon(expanded.has(id)||state.query?'down':'right',16)}</button>`:'<span class="ssd-branch"></span>'}`:'';
   const ctrl=multiple?`<input type="checkbox" tabindex="-1" data-ssd-pick="${esc(id)}"${on?' checked':''}${off?' disabled':''} aria-hidden="true">`:`<span class="ssd-radio${on?' is-on':''}" aria-hidden="true"></span>`;
   return `<div class="ssd-row${on?' is-selected':''}${off?' is-disabled':''}${i===state.active?' is-active':''}${variant==='table'?' is-table':''}${r.match===false?' is-context':''}" role="option" id="${titleId}-o${i}" data-ssd-row="${esc(id)}" data-index="${i}" aria-selected="${on}"${off?` aria-disabled="true" title="${esc(off)}"`:''} style="top:${i*rowH}px">${indent}${ctrl}${content(x)}${off?`<span class="cell-chip neutral ssd-off">${icon('lock',12)}<span>Không được chọn</span></span>`:''}</div>`;}
  function virtual(scroller,count,render,h=rowH){
   const spacer=scroller.querySelector('.ssd-spacer');spacer.style.height=count*h+'px';
   const top=scroller.scrollTop,view=scroller.clientHeight||400,from=Math.max(0,Math.floor(top/h)-6),to=Math.min(count,Math.ceil((top+view)/h)+6);
   let html='';for(let i=from;i<to;i++)html+=render(i);
   scroller.querySelectorAll(':scope>.ssd-row,:scope>.ssd-state').forEach(n=>n.remove());spacer.insertAdjacentHTML('afterend',html);}
  function stateBlock(scroller,html){const spacer=scroller.querySelector('.ssd-spacer');spacer.style.height='0px';scroller.querySelectorAll(':scope>.ssd-row,:scope>.ssd-state').forEach(n=>n.remove());spacer.insertAdjacentHTML('afterend',`<div class="ssd-state">${html}</div>`);}
  function paintList(){
   if(state.loading)return stateBlock(list,`<div class="sevago-loading ssd-loading" role="status">${SEVAGO_LOADING.markup()}</div>`);
   if(state.error)return stateBlock(list,`<p>${icon('warning',18)}<span>${esc(state.error)}</span></p><button type="button" class="btn" data-ssd-retry>${icon('refresh',16)}<span>Thử lại</span></button>`);
   if(!shown.length){const filtering=state.query||Object.values(state.filters).some(Boolean);
    return stateBlock(list,filtering?`<p>Không tìm thấy ${esc(o.noun)} phù hợp.</p><button type="button" class="ssd-link" data-ssd-reset>Xóa tìm kiếm và bộ lọc</button>`:`<p>Chưa có ${esc(o.noun)} nào.</p>`);}
   list.setAttribute('aria-activedescendant',titleId+'-o'+state.active);
   virtual(list,shown.length,i=>sourceRow(shown[i],i));}
  function pickedRows(){const q=fold(state.selQuery);return [...chosen.values()].filter(x=>!q||(hay.get(idOf(x))??fold([codeOf(x),nameOf(x),metaOf(x)].join(' '))).includes(q));}
  function paintSelected(){if(!sel)return;const items=pickedRows();
   if(!items.length)return stateBlock(sel,chosen.size?'<p>Không có mục đã chọn phù hợp.</p>':`<p>Chưa chọn ${esc(o.noun)} nào.</p>`);
   virtual(sel,items.length,i=>{const x=items[i],id=idOf(x);return `<div class="ssd-row ssd-picked-row" data-ssd-picked="${esc(id)}" style="top:${i*rowH}px">${content(x,{picked:true})}${disabledOf(x)?`<span class="cell-chip neutral ssd-off" title="${esc(disabledOf(x))}">${icon('lock',12)}</span>`:''}<button type="button" class="ssd-remove" data-ssd-unpick="${esc(id)}" aria-label="Bỏ chọn ${esc(nameOf(x)||id)}" title="Bỏ chọn">${icon('close',14)}</button></div>`;});}
  /* Select-all scope: never mixes "page", "results" and "eligible" under one label; disabled rows are skipped. */
  function bulkScope(){
   const filtering=state.query||Object.values(state.filters).some(Boolean);
   if(server)return {ids:shown.filter(r=>!disabledOf(r.item)).map(r=>idOf(r.item)),label:n=>'Chọn tất cả '+fmt(n)+' bản ghi trên trang này',scope:'page'};
   if(o.selectAllScope==='eligible')return {ids:local.filter(x=>!disabledOf(x)).map(idOf),label:n=>'Chọn tất cả '+fmt(n)+' bản ghi đủ điều kiện',scope:'eligible'};
   return {ids:shown.filter(r=>r.match!==false&&!disabledOf(r.item)).map(r=>idOf(r.item)),label:n=>filtering?'Chọn tất cả '+fmt(n)+' kết quả tìm kiếm / bộ lọc':variant==='tree'?'Chọn tất cả '+fmt(n)+' mục đang hiển thị':'Chọn tất cả '+fmt(n)+' bản ghi',scope:'results'};}
  function paintBulk(){const bulk=$('[data-ssd-bulk]');if(!bulk)return;const s=bulkScope(),n=s.ids.filter(id=>chosen.has(id)).length,box=$('[data-ssd-all]');
   const skipped=server?shown.filter(r=>disabledOf(r.item)).length:(s.scope==='eligible'?local:shown.map(r=>r.item)).filter(x=>disabledOf(x)).length;
   bulk.hidden=state.loading||!!state.error||!s.ids.length;box.checked=s.ids.length>0&&n===s.ids.length;box.indeterminate=n>0&&n<s.ids.length;
   $('[data-ssd-all-label]').textContent=s.label(s.ids.length)+(skipped?' · bỏ qua '+fmt(skipped)+' không được chọn':'');bulk.dataset.scope=s.scope;
   const more=$('[data-ssd-all-results]');more.hidden=!(server&&source.selectAll&&box.checked&&state.total>shown.length);
   if(!more.hidden)more.textContent='Chọn tất cả '+fmt(state.total)+' kết quả '+(state.query||Object.values(state.filters).some(Boolean)?'tìm kiếm / bộ lọc':'đủ điều kiện');}
  function paintFooter(){
   const n=chosen.size,info=$('[data-ssd-info]'),actions=$('[data-ssd-actions]'),below=multiple&&o.minSelection&&n<o.minSelection;
   if(state.guard){info.innerHTML=`<span class="ssd-warn">${icon('warning',16)}<span>Có thay đổi chưa xác nhận. Bỏ các thay đổi?</span></span>`;
    actions.innerHTML='<button type="button" class="btn" data-ssd-keep>Tiếp tục chọn</button><button type="button" class="btn sr-danger" data-ssd-discard>Bỏ thay đổi</button>';return;}
   if(state.review){const {added,removed}=diff();info.innerHTML=`<span class="ssd-review">${icon('info',16)}<span>${esc(typeof o.review==='function'?o.review({count:n,added:added.length,removed:removed.length,noun:o.noun}):`Áp dụng cho ${fmt(n)} ${o.noun} (thêm ${fmt(added.length)} · bỏ ${fmt(removed.length)}).`)}</span></span>`;
    actions.innerHTML=`<button type="button" class="btn" data-ssd-back>Quay lại</button><button type="button" class="primary" data-ssd-commit>Đồng ý</button>`;return;}
   info.innerHTML=state.notice?`<span class="ssd-warn">${icon('warning',16)}<span>${esc(state.notice)}</span></span>`:below?`<span class="ssd-warn">Cần chọn tối thiểu ${fmt(o.minSelection)} ${esc(o.noun)}.</span>`:multiple?`Đã chọn <strong>${fmt(n)}</strong> ${esc(o.noun)}${o.maxSelection?' / tối đa '+fmt(o.maxSelection):''}`:n?`Đã chọn: <strong>${esc(nameOf([...chosen.values()][0])||[...chosen.keys()][0])}</strong>`:`Chưa chọn ${esc(o.noun)}`;
   actions.innerHTML=`<button type="button" class="btn" data-ssd-cancel>Hủy</button><button type="button" class="primary" data-ssd-confirm${below||!multiple&&!n?' disabled':''}>${esc(confirmText(n))}</button>`;}
  function paint(){
   $('[data-ssd-total]').textContent='Danh sách ('+fmt(server?state.total:variant==='tree'?local.filter(matches).length:shown.length)+')';
   if(sel){$('[data-ssd-count]').textContent='Đã chọn ('+fmt(chosen.size)+')';$('[data-ssd-clear]').disabled=!chosen.size;}
   const pager=$('[data-ssd-pager]'),pages=Math.max(1,Math.ceil(state.total/o.pageSize));pager.hidden=!server||state.total<=o.pageSize;
   if(!pager.hidden){$('[data-ssd-page]').textContent='Trang '+fmt(state.page)+' / '+fmt(pages)+' · '+fmt(state.total)+' bản ghi';$('[data-ssd-prev]').disabled=state.page<=1||state.loading;$('[data-ssd-next]').disabled=state.page>=pages||state.loading;}
   paintList();paintSelected();paintBulk();paintFooter();}

  /* ---------- selection ---------- */
  const diff=()=>({added:[...chosen.keys()].filter(id=>!initial.includes(id)),removed:initial.filter(id=>!chosen.has(id))});
  const dirty=()=>{const {added,removed}=diff();return added.length>0||removed.length>0;};
  function room(n){if(!o.maxSelection||chosen.size+n<=o.maxSelection)return true;state.notice='Chỉ được chọn tối đa '+fmt(o.maxSelection)+' '+o.noun+'.';return false;}
  function toggle(id){
   const x=known.get(id);if(!x||disabledOf(x))return;state.notice='';
   if(!multiple){chosen.clear();chosen.set(id,x);paint();return;}
   if(chosen.has(id))chosen.delete(id);else if(room(1))chosen.set(id,x);paint();}
  function selectIds(ids,on){state.notice='';
   if(!on){ids.forEach(id=>chosen.delete(id));return paint();}
   const fresh=ids.filter(id=>!chosen.has(id));if(!room(fresh.length))return paint();
   fresh.forEach(id=>chosen.set(id,known.get(id)||{id,name:id,__unresolved:true}));paint();}

  /* ---------- lifecycle ---------- */
  function guard(){if(state.guard||!dirty())return true;state.guard='close';paintFooter();$('[data-ssd-keep]')?.focus();return false;}
  function finish(result){if(settled)return;settled=true;clearTimeout(state.timer);state.controller?.abort();fields.forEach(f=>f.destroy?.());d.remove();if(current===api)current=null;
   if(result)o.onConfirm?.(result.ids,result.items);else o.onCancel?.();resolvePromise(result);}
  function commit(){const ids=[...chosen.keys()];state.result={ids,items:ids.map(id=>chosen.get(id))};portal.close();}
  function confirm(){if(multiple&&o.minSelection&&chosen.size<o.minSelection)return;if(!multiple&&!chosen.size)return;
   if(o.review&&dirty()){state.review=true;paintFooter();$('[data-ssd-commit]')?.focus();return;}commit();}

  /* ---------- events ---------- */
  list.addEventListener('scroll',()=>requestAnimationFrame(paintList),{passive:true});sel?.addEventListener('scroll',()=>requestAnimationFrame(paintSelected),{passive:true});
  list.addEventListener('click',e=>{
   const branch=e.target.closest('[data-ssd-branch]');if(branch){const id=branch.dataset.ssdBranch;expanded.has(id)?expanded.delete(id):expanded.add(id);shown=rows();paint();return;}
   if(e.target.closest('[data-ssd-retry]'))return refresh(false);
   if(e.target.closest('[data-ssd-reset]')){state.query='';state.filters={};fields.forEach(f=>f.setValue?.(''));return refresh();}
   const row=e.target.closest('[data-ssd-row]');if(!row)return;if(e.target.matches('input'))e.preventDefault();state.active=Number(row.dataset.index);toggle(row.dataset.ssdRow);});
  list.addEventListener('dblclick',e=>{if(!multiple&&e.target.closest('[data-ssd-row]')&&chosen.size)confirm();});
  list.addEventListener('keydown',e=>{const n=shown.length;if(!n)return;let next=null;
   if(e.key==='ArrowDown')next=Math.min(n-1,state.active+1);else if(e.key==='ArrowUp')next=Math.max(0,state.active-1);else if(e.key==='Home')next=0;else if(e.key==='End')next=n-1;
   else if(e.key===' '||e.key==='Enter'){e.preventDefault();const r=shown[state.active];if(r)toggle(idOf(r.item));return;}
   else if(variant==='tree'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){const r=shown[state.active],id=r&&idOf(r.item);if(r?.branch&&(e.key==='ArrowRight')!==expanded.has(id)){e.preventDefault();e.key==='ArrowRight'?expanded.add(id):expanded.delete(id);shown=rows();paint();}return;}
   if(next==null)return;e.preventDefault();state.active=next;const top=next*rowH;if(top<list.scrollTop)list.scrollTop=top;else if(top+rowH>list.scrollTop+list.clientHeight)list.scrollTop=top+rowH-list.clientHeight;paintList();});
  sel?.addEventListener('click',e=>{const b=e.target.closest('[data-ssd-unpick]');if(b){chosen.delete(b.dataset.ssdUnpick);state.notice='';paint();}});
  $('[data-ssd-clear]')?.addEventListener('click',()=>{chosen.clear();state.notice='';paint();});
  $('[data-ssd-all]')?.addEventListener('change',e=>selectIds(bulkScope().ids,e.target.checked));
  $('[data-ssd-all-results]')?.addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;try{const ids=(await source.selectAll({query:state.query,filters:{...state.filters}})).map(String);if(!settled)selectIds(ids,true);}catch(err){state.notice=err?.message||'Không thể chọn toàn bộ kết quả.';paint();}finally{b.disabled=false;}});
  $('[data-ssd-prev]').onclick=()=>{state.page--;refresh(false);};$('[data-ssd-next]').onclick=()=>{state.page++;refresh(false);};
  d.querySelector('.ssd-footer').addEventListener('click',e=>{
   if(e.target.closest('[data-ssd-cancel]'))portal.close();
   else if(e.target.closest('[data-ssd-confirm]'))confirm();
   else if(e.target.closest('[data-ssd-commit]'))commit();
   else if(e.target.closest('[data-ssd-back]')){state.review=false;paintFooter();}
   else if(e.target.closest('[data-ssd-keep]')){state.guard='';paintFooter();list.focus();}
   else if(e.target.closest('[data-ssd-discard]')){state.guard='';portal.close();}});
  d.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();state.review?commit():confirm();}},true);

  /* ---------- shared Form Fields ---------- */
  const F=SEVAGO_FORM_FIELDS;
  fields.push(F.create({element:$('[data-ssd-search]'),bare:true,field:{key:'ssd-q-'+sequence,type:'search',ariaLabel:'Tìm '+o.noun,placeholder:o.placeholder},value:state.query,
   onChange:v=>{state.query=v||'';if(server){clearTimeout(state.timer);state.timer=setTimeout(()=>refresh(),250);}else refresh();}}));
  filterDefs.forEach((f,i)=>fields.push(F.create({element:$(`[data-ssd-filter="${i}"]`),bare:true,field:{key:'ssd-f-'+sequence+'-'+f.key,type:'select',ariaLabel:f.label,placeholder:f.placeholder||'Tất cả '+String(f.label).toLowerCase(),options:f.options},value:'',
   onChange:v=>{state.filters={...state.filters,[f.key]:v||''};refresh();}})));
  if(sel)fields.push(F.create({element:$('[data-ssd-sel-search]'),bare:true,field:{key:'ssd-s-'+sequence,type:'search',ariaLabel:'Tìm trong danh sách đã chọn',placeholder:'Tìm trong danh sách đã chọn...'},value:'',onChange:v=>{state.selQuery=v||'';sel.scrollTop=0;paintSelected();}}));

  const api=Object.freeze({element:d,promise,close(){portal.close();},
   inspect:()=>({open:!settled,title:o.title,variant,mode:multiple?'multiple':'single',selectedIds:[...chosen.keys()],visible:shown.length,total:server?state.total:shown.length,renderedRows:list.querySelectorAll('.ssd-row').length,page:state.page,loading:state.loading,error:state.error,dirty:dirty()})});
  current?.close();current=api;
  portal.open({sourceCell:document.activeElement});
  (async()=>{
   if(server&&source.resolve){const missing=[...chosen.values()].filter(x=>x.__unresolved).map(x=>x.id);if(missing.length){try{for(const x of await source.resolve(missing)){const id=idOf(x);known.set(id,x);if(chosen.has(id))chosen.set(id,x);}}catch{}}}
   await load();if(!settled){paint();requestAnimationFrame(()=>$('[data-ssd-search] input')?.focus());}})();
  return api;}

 /* Embedded Table Trigger: a Section Header action ("+ Thêm …") that opens the dialog with the current IDs and
    hands the confirmed IDs back; the Embedded Table shows them (no checkbox / bulk / selection toolbar in the table). */
 function embeddedAction({id,label,icon='plus',getIds,onConfirm,...options}){return {id,label,icon,run:()=>open({...options,selectedIds:getIds?.()||[],onConfirm})};}
 return Object.freeze({version:'1.1-draft',presets:PRESETS,open,embeddedAction,
  /* Promise form: resolves { ids, items } on confirm, null on cancel. */
  select:options=>open(options).promise,
  active:()=>current,inspect:()=>current?.inspect()||null});
})();
