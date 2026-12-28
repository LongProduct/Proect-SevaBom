/* SEVAGO Master Dialog & Drawer — v1.0-draft (DRAFT · PENDING PRODUCT DESIGN REVIEW).
   One presentation + interaction layer, no new Modal Engine:
   - lifecycle, one active modal, backdrop, scroll lock, focus return: SEVAGO_MODAL_PORTAL (+ beforeClose)
   - Header / Body / Footer: the Record Dialog structure (.sevago-record-dialog .dialog-header / .dialog-footer)
   - content: SEVAGO_FORM_FIELDS (form), SEVAGO_RECORD_FIELDS (read values), SEVAGO_EMBEDDED_TABLE (data),
     SEVAGO_SELECTION_DIALOG (selection, pass-through), SEVAGO_LOADING, SEVAGO_SHORTCUTS (modal scope).
   Variants: confirm · form · detail · data · select · unsaved; presentation 'dialog' | 'drawer'.
   Spec: docs/components/MASTER_DIALOG_DRAWER.md */
window.SEVAGO_MASTER_DIALOG=(()=>{
 'use strict';
 // Proposed tokens (pending Product Design review). Existing dialogs keep their explicit sizes.
 const SIZES=Object.freeze({dialog:Object.freeze({S:400,M:480,L:640,XL:800,'2XL':960,'3XL':1200}),drawer:Object.freeze({S:360,M:480,L:640})});
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=(tag,className,text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size});
 const focusable='button:not([disabled]),[href],input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
 let seq=0,current=null;

 /* ---------- core ---------- */
 // options: presentation, size, width, height, title, description, kind, render(body, ctl) → {destroy, focus},
 // actions [{id,label,kind:'secondary'|'primary'|'danger',icon,shortcut,close,validate(ctl),run(ctl),busyLabel,disabled}],
 // isDirty(), guardText, cancelableWhileBusy, focus ('primary'|'cancel'|'body'|selector), onClose(result).
 // run: return false = stay open; a value (or undefined → action id) closes and resolves with it; a rejection shows the error, keeps all values.
 function open(o={}){
  const presentation=o.presentation==='drawer'?'drawer':'dialog',sizes=SIZES[presentation],size=sizes[o.size]?o.size:'M';
  const id='smd-'+(++seq),titleId=id+'-title',width=Number(o.width)||sizes[size];
  let resolve,result=false,busy=false,guard=false,closed=false,content=null,beforeGuard=null,actions=o.actions||[],error='';
  const promise=new Promise(r=>resolve=r);
  const portal=SEVAGO_MODAL_PORTAL.create({className:'sevago-record-dialog smd-dialog smd-'+presentation,labelledBy:titleId,
   html:`<header class="dialog-header"><h2 id="${titleId}"></h2><button type="button" class="smd-close" data-modal-close aria-label="Đóng"></button></header><div class="sr-feedback smd-feedback" data-smd-feedback data-kind="error" role="alert" hidden></div><div class="smd-body" data-smd-body></div><footer class="dialog-footer" data-smd-footer><span class="smd-status" data-smd-status aria-live="polite"></span><div class="smd-actions" data-smd-actions></div></footer>`,
   beforeClose:request,onClose:finish,onKeyDown:wrapTab});
  const d=portal.element,$=s=>d.querySelector(s),body=$('[data-smd-body]'),footer=$('[data-smd-footer]'),status=$('[data-smd-status]'),bar=$('[data-smd-actions]'),feedback=$('[data-smd-feedback]'),closeBtn=$('.smd-close'),title=$('h2');
  d.dataset.smdKind=o.kind||'custom';d.dataset.smdPresentation=presentation;d.dataset.smdSize=o.width?'custom':size;d.style.setProperty('--smd-width',width+'px');if(o.height)d.style.setProperty('--smd-height',typeof o.height==='number'?o.height+'px':o.height);
  if(o.height)d.classList.add('has-height');
  closeBtn.append(icon('close'));title.textContent=o.title||'';title.title=o.title||'';
  // Esc while a Form Fields panel is open closes the panel only (the panel stops the key); a guard Esc returns to editing.
  function request(){if(closed)return true;if(busy&&!o.cancelableWhileBusy){setStatus(o.busyText||'Đang xử lý, vui lòng chờ…');return false;}
   if(guard){hideGuard();return false;}
   if(o.isDirty?.()){showGuard();return false;}return true;}
  // Focus stays inside the modal: Tab / Shift+Tab wrap between the first and last focusable controls.
  function wrapTab(e){if(e.key!=='Tab')return;const list=[...d.querySelectorAll(focusable)].filter(n=>n.getClientRects().length&&!n.closest('[inert]'));if(!list.length)return;const first=list[0],last=list[list.length-1],a=document.activeElement;
   if(e.shiftKey&&(a===first||a===d)){e.preventDefault();last.focus();}else if(!e.shiftKey&&a===last){e.preventDefault();first.focus();}}
  function finish(){if(closed)return;closed=true;try{content?.destroy?.();}catch(e){console.error(e);}d.remove();if(current===ctl)current=parent?.inspect().open?parent:null;o.onClose?.(result);resolve(result);}
  function close(value){if(closed)return;if(value!==undefined)result=value;portal.close();}
  function setStatus(text,kind=''){status.textContent=text||'';status.dataset.kind=kind;}
  function setError(text,{retry}={}){error=text||'';feedback.hidden=!error;feedback.replaceChildren();if(!error)return;feedback.append(el('span','smd-feedback-text',error));if(retry){const b=SEVAGO_RECORD.button('Thử lại','refresh');b.dataset.smdRetry='';b.onclick=()=>{setError('');retry();};feedback.append(b);}}
  function paintActions(){bar.replaceChildren();for(const a of actions){if(a.visible===false)continue;const primary=a.kind==='primary',b=SEVAGO_RECORD.button(a.label,a.icon||'',primary,a.shortcut?{shortcut:a.shortcut}:undefined);if(a.kind==='danger')b.className='btn sr-danger';b.dataset.smdAction=a.id;if(a.close&&!a.run)b.dataset.modalClose='';b.disabled=busy||(typeof a.disabled==='function'?a.disabled(ctl):Boolean(a.disabled));if(b.disabled&&a.disabledReason)b.title=a.disabledReason;b.onclick=a.close&&!a.run?null:()=>trigger(a,b);bar.append(b);}}
  async function trigger(a,b){if(busy||guard||closed||b.disabled)return;if(a.validate&&a.validate(ctl)===false)return;
   setBusy(true,b,a.busyLabel);let r;try{r=await a.run?.(ctl);}catch(err){if(closed)return;setBusy(false);setError(err?.message||'Không thể thực hiện thao tác.');o.onError?.(err,ctl);return;}
   if(closed)return;setBusy(false);if(r===false)return;close(r===undefined?a.id:r);}
  function setBusy(value,b,label){busy=value;d.setAttribute('aria-busy',String(value));d.dataset.smdState=value?'busy':'ready';body.inert=value;if(!value)setStatus('');
   for(const x of bar.querySelectorAll('button')){const a=actions.find(y=>y.id===x.dataset.smdAction);x.disabled=value||(a&&(typeof a.disabled==='function'?a.disabled(ctl):Boolean(a.disabled)));}
   closeBtn.disabled=value&&!o.cancelableWhileBusy;
   if(b&&value){SEVAGO_SHORTCUTS.setLabel(b,label||'Đang xử lý…');b.dataset.smdBusy='';}
   if(!value)for(const x of bar.querySelectorAll('[data-smd-busy]')){SEVAGO_SHORTCUTS.setLabel(x,actions.find(y=>y.id===x.dataset.smdAction)?.label||'');delete x.dataset.smdBusy;}}
  // Unsaved changes: inline footer state inside the same modal (one active modal; no nested stacking).
  function showGuard(){guard=true;beforeGuard=d.contains(document.activeElement)?document.activeElement:null;d.dataset.smdGuard='true';body.inert=true;
   status.replaceChildren(icon('warning'),el('span','',o.guardText||'Có thay đổi chưa lưu. Bỏ thay đổi?'));status.dataset.kind='warning';
   bar.replaceChildren();const discard=SEVAGO_RECORD.button('Bỏ thay đổi','');discard.dataset.smdDiscard='';discard.onclick=()=>{guard=false;result=false;portal.close();};
   const keep=SEVAGO_RECORD.button('Tiếp tục chỉnh sửa','',true);keep.dataset.smdKeep='';keep.onclick=hideGuard;bar.append(discard,keep);keep.focus();}
  function hideGuard(){if(!guard)return;guard=false;delete d.dataset.smdGuard;body.inert=false;setStatus('');paintActions();const target=beforeGuard?.isConnected&&!beforeGuard.closest('[data-smd-footer]')?beforeGuard:null;beforeGuard=null;if(target)target.focus();else focusStart('body');}
  function focusStart(mode=o.focus){if(closed)return;if(mode==='primary'){const b=bar.querySelector('.primary,.sr-danger');if(b){b.focus();return;}}
   if(mode==='cancel'){const b=bar.querySelector('[data-smd-action=cancel]');if(b){b.focus();return;}}
   if(typeof mode==='string'&&!['primary','cancel','body','close'].includes(mode)){const t=d.querySelector(mode);if(t){t.focus();return;}}
   if(mode==='body'){if(content?.focus){content.focus();if(d.contains(document.activeElement)&&document.activeElement!==d)return;}const t=[...body.querySelectorAll(focusable)].find(n=>n.getClientRects().length);if(t){t.focus();return;}}
   closeBtn.focus({preventScroll:true});}
  const ctl={element:d,body,footer,result:promise,close,setStatus,setError,setBusy:v=>setBusy(Boolean(v)),
   setTitle(t){title.textContent=t;title.title=t;},setWidth(px){d.style.setProperty('--smd-width',Number(px)+'px');d.dataset.smdSize='custom';},setActions(next){actions=next||[];if(!guard)paintActions();},
   setBodyState(kind,{title:t='',message='',retry}={}){body.querySelector(':scope>.smd-state')?.remove();for(const c of body.children)c.hidden=Boolean(kind&&kind!=='ready');if(!kind||kind==='ready')return;const s=el('div','smd-state');s.dataset.smdBodyState=kind;s.setAttribute('role',kind==='error'?'alert':'status');
    if(kind==='loading')s.innerHTML=SEVAGO_LOADING.markup();else{s.append(icon(kind==='error'?'warning':'description',24),el('strong','',t||(kind==='error'?'Không thể tải dữ liệu':'Chưa có dữ liệu')));if(message)s.append(el('p','',message));if(retry){const b=SEVAGO_RECORD.button('Thử lại','refresh');b.dataset.smdRetry='';b.onclick=retry;s.append(b);}}body.append(s);},
   isDirty:()=>Boolean(o.isDirty?.()),isBusy:()=>busy,
   inspect:()=>({open:!closed,kind:d.dataset.smdKind,presentation,size:d.dataset.smdSize,width,title:title.textContent,dirty:Boolean(o.isDirty?.()),busy,guard,error,status:status.textContent,actions:[...bar.querySelectorAll('button')].map(b=>({id:b.dataset.smdAction||(b.matches('[data-smd-discard]')?'discard':b.matches('[data-smd-keep]')?'keep':''),label:b.textContent.trim(),disabled:b.disabled,kind:b.classList.contains('sr-danger')?'danger':b.classList.contains('primary')?'primary':'secondary'})),
    rect:(({width:w,height:h,left,top})=>({width:Math.round(w),height:Math.round(h),left:Math.round(left),top:Math.round(top)}))(d.getBoundingClientRect())})};
  // stacked (opt-in): a Detail Dialog opened from a Drawer keeps the Drawer open; one level only.
  const parent=o.stacked&&current&&!current.stackParent?current:null;ctl.stackParent=parent;if(!parent)current?.close(false);current=ctl;
  if(o.description)body.append(el('p','sr-help smd-description',o.description));
  paintActions();
  portal.open({sourceCell:o.returnFocus||document.activeElement,stack:Boolean(parent)});
  try{content=o.render?.(body,ctl)||null;if(typeof o.html==='string')body.insertAdjacentHTML('beforeend',o.html);}catch(err){console.error(err);ctl.setBodyState('error',{message:err.message});}
  requestAnimationFrame(()=>focusStart());
  return ctl;
 }
 const wrap=ctl=>{const p=ctl.result;p.controller=ctl;return p;};

 /* ---------- shared body parts ---------- */
 function summaryList(items){const dl=el('dl','smd-summary');for(const it of items||[]){const row=el('div','smd-summary-row');row.append(el('dt','',it.label));const dd=el('dd','');if(it.html!=null)dd.innerHTML=it.html;else dd.textContent=it.value??'—';row.append(dd);dl.append(row);}return dl;}
 function affected(list,max=5){const box=el('div','smd-affected');const ul=el('ul','');for(const x of list.slice(0,max))ul.append(el('li','',x));box.append(ul);if(list.length>max)box.append(el('p','smd-more','và '+(list.length-max)+' bản ghi khác'));return box;}
 const RF=()=>window.SEVAGO_RECORD_FIELDS;
 function readSection(record,{title,fields,columns=2}){const s=el('section','smd-section');if(title)s.append(el('h3','smd-section-title',title));const grid=el('div','sr-form-grid smd-grid');grid.style.setProperty('--record-columns',String(columns));
  for(const f of fields){const cell=el('div','sr-field'+(f.span==='full'||f.span===2?' sr-full':''));cell.dataset.smdField=f.key;cell.append(el('span','sr-field-label',f.label));const v=el('div','sr-read-value shared-cell-value expanded-cell-content');v.dataset.readField=f.key;
   v.innerHTML=typeof f.render==='function'?f.render(record):RF().cell({type:'text',...f},record?.[f.key],{record:record||{},mode:'view',schema:{}});cell.append(v);grid.append(cell);}
  s.append(grid);return s;}

 /* ---------- D-01 Confirmation ---------- */
 function confirm({title,message,summary,items,confirmLabel='Xác nhận',cancelLabel='Hủy',danger=false,reason,size='S',width,onConfirm,description}={}){
  let reasonCtl=null,reasonValue='';
  return wrap(open({kind:'confirm',size,width,title,description,focus:danger?'cancel':'primary',
   render(body){if(message)body.append(el('p','smd-message',message));if(summary?.length)body.append(summaryList(summary));if(items?.length)body.append(affected(items));
    if(reason){const host=el('div','smd-reason');body.append(host);reasonCtl=SEVAGO_FORM_FIELDS.create({element:host,field:{key:'reason',label:reason.label||'Lý do',type:'textarea',rows:3,required:reason.required!==false,placeholder:reason.placeholder||'Nhập lý do',maxLength:reason.maxLength||500,help:reason.help},value:'',onChange:v=>{reasonValue=v||'';}});}
    return {destroy(){reasonCtl?.destroy();},focus(){reasonCtl?.focus();}};},
   actions:[{id:'cancel',label:cancelLabel,close:true},{id:'confirm',label:confirmLabel,kind:danger?'danger':'primary',busyLabel:'Đang xử lý…',
    validate(){if(reasonCtl&&reasonCtl.validate({show:true})){reasonCtl.focus();return false;}return true;},
    async run(){const out={confirmed:true,reason:String(reasonValue).trim()};if(onConfirm){const r=await onConfirm(out);if(r===false)return false;}return out;}}]}));
 }

 /* ---------- D-06 Unsaved changes (page level, when no modal is active) ---------- */
 function unsaved({title='Thay đổi chưa lưu',message='Các thay đổi chưa được lưu sẽ bị mất.',size='S'}={}){
  return wrap(open({kind:'unsaved',size,title,focus:'primary',render(body){body.append(el('p','smd-message',message));},
   actions:[{id:'discard',label:'Bỏ thay đổi',run:()=>true},{id:'keep',label:'Tiếp tục chỉnh sửa',kind:'primary',run:()=>'keep'}]})).then(r=>r===true);
 }

 /* ---------- D-02 Form / DR-02 Create-Edit / DR-04 Configuration ---------- */
 // fields (Form Fields schema) or sections [{title, fields}]; onSave(values,{mode}) may reject with {message, fields:{key:error}}.
 function form({title,mode='create',fields,sections,values={},onSave,saveLabel,cancelLabel='Hủy',size='M',width,presentation,description,guardText,kind='form',extraActions=[]}={}){
  const groups=sections||[{fields:fields||[]}],forms=[],serverErrors=new Set();let baseline='';
  const read=()=>Object.assign({},values,...forms.map(f=>f.getValue()));
  const clearServer=()=>{for(const k of serverErrors)for(const f of forms)f.field(k)?.update({error:''});serverErrors.clear();};
  return wrap(open({kind,size,width,title,description,presentation,guardText,focus:'body',isDirty:()=>Boolean(baseline)&&JSON.stringify(read())!==baseline,busyText:'Đang lưu, vui lòng chờ…',
   render(body){for(const g of groups){const s=el('section','smd-section');if(g.title)s.append(el('h3','smd-section-title',g.title));if(g.description)s.append(el('p','sr-help',g.description));const host=el('div','smd-form');s.append(host);body.append(s);forms.push(SEVAGO_FORM_FIELDS.form({element:host,fields:g.fields,values}));}
    baseline=JSON.stringify(read());return {destroy(){forms.forEach(f=>f.destroy());},focus(){forms[0]?.focus();}};},
   actions:[{id:'cancel',label:cancelLabel,close:true},...extraActions,{id:'save',label:saveLabel||(kind==='config'?'Áp dụng':'Lưu'),kind:'primary',shortcut:'Mod+Enter',busyLabel:kind==='config'?'Đang áp dụng…':'Đang lưu…',
    validate(ctl){clearServer();let first=null;for(const f of forms){const ok=f.validate({show:true});if(!ok&&!first)first=f;}if(first){ctl.setError('Kiểm tra các trường được đánh dấu.');first.focus();
      const bad=ctl.body.querySelector('[aria-invalid=true]');bad?.focus();return false;}ctl.setError('');return true;},
    async run(ctl){const v=read();try{const saved=await onSave?.(v,{mode});if(saved===false)return false;baseline=JSON.stringify(read());return saved??v;}
     catch(err){for(const [k,m] of Object.entries(err?.fields||{}))for(const f of forms){const c=f.field(k);if(c){c.update({error:m});serverErrors.add(k);}}throw err;}}}]}));
 }

 /* ---------- D-03 Detail / Preview · DR-01 View Drawer ---------- */
 // fields (Record Field schema: key,label,type,options,render,span) or sections [{title,fields,columns}]; load() → record.
 function detail({title,record,fields,sections,load,openFull,media,size='L',width,presentation,description,closeLabel='Đóng',columns}={}){
  let data=record||null;
  const draw=(body,ctl)=>{ctl.setBodyState('ready');body.querySelectorAll(':scope>.smd-section,:scope>.smd-media').forEach(n=>n.remove());
   if(media?.length){const m=el('div','smd-media');for(const x of media){const fig=el('figure','');const img=el('img','');img.src=x.src;img.alt=x.alt||'';img.loading='lazy';fig.append(img);if(x.caption)fig.append(el('figcaption','',x.caption));m.append(fig);}body.append(m);}
   for(const s of sections||[{fields:fields||[]}])body.append(readSection(data,{...s,columns:s.columns??columns??2}));};
  return wrap(open({kind:'detail',size:presentation==='drawer'&&size==='L'?'M':size,width,title,description,presentation,focus:'close',
   render(body,ctl){const run=()=>{ctl.setBodyState('loading');Promise.resolve(load()).then(r=>{data=r;if(!ctl.inspect().open)return;draw(body,ctl);}).catch(err=>ctl.setBodyState('error',{message:err?.message||'Không thể tải bản ghi.',retry:run}));};
    if(load)run();else draw(body,ctl);return null;},
   actions:[{id:'close',label:closeLabel,close:true},...(openFull?[{id:'open-full',label:openFull.label||'Xem chi tiết',kind:'primary',icon:openFull.icon||'',busy:false,run:async()=>{await openFull.run?.(data);return 'open-full';}}]:[])]}));
 }

 /* ---------- D-05 Data / Report: Embedded Table, lean read-only ---------- */
 function data({title,table,embedded={},load,summary,size='XL',width,presentation,description,closeLabel='Đóng',emptyText,actions:more=[]}={}){
  let et=null;
  return wrap(open({kind:'data',size,width,title,description,presentation,focus:'close',
   render(body,ctl){if(summary?.length)body.append(summaryList(summary));const host=el('div','smd-table');body.append(host);
    const maxHeight=embedded.maxHeight??Math.max(200,Math.min(480,innerHeight-(presentation==='drawer'?220:300)));
    // Lean: no row action column unless the caller configures rowActions / onOpenRecord (no dead “open” control).
    SEVAGO_EMBEDDED_TABLE.create(host,{...table,rowActions:table.rowActions??(table.onOpenRecord?undefined:[]),data:load?[]:table.data||[],embedded:{context:'readonly',count:true,emptyText,maxHeight,...embedded}}).then(c=>{if(!ctl.inspect().open){c.destroy();return;}et=c;ctl.table=c;
     if(!load){if(!(table.data||[]).length)c.setState('empty');return;}
     const run=()=>{ctl.setError('');c.setState('loading');Promise.resolve(load()).then(rows=>{if(!ctl.inspect().open)return;c.setRows(rows||[]);c.setState(rows?.length?'normal':'empty');}).catch(err=>{if(!ctl.inspect().open)return;c.setState('error');ctl.setError(err?.message||'Không thể tải dữ liệu.',{retry:run});});};run();});
    return {destroy(){et?.destroy();et=null;}};},
   actions:[...more,{id:'close',label:closeLabel,close:true}]}));
 }

 /* ---------- D-04 Selection: the Common Selection Dialog itself (unchanged, 960 × 640) ---------- */
 const select=options=>SEVAGO_SELECTION_DIALOG.open(options);

 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',sizes:SIZES,open,confirm,unsaved,form,
  config:o=>form({kind:'config',presentation:'drawer',size:'M',...o}),detail,data,select,
  drawer:o=>wrap(open({presentation:'drawer',...o})),active:()=>current,inspect:()=>current?.inspect()||null});
})();
