/* SEVAGO Master Workflow · v1.0-draft (2026-12-30) · DRAFT — PENDING PRODUCT DESIGN REVIEW.
   Multi-step business processes composed from existing shared parts — no second UI system:
   Page Header 48 · Record Identity · Sections · History Drawer = SEVAGO_RECORD_LAYOUT; step forms = SEVAGO_FORM_FIELDS.form;
   step tables = SEVAGO_EMBEDDED_TABLE; confirm / unsaved = SEVAGO_MASTER_DIALOG; feedback = SEVAGO_TOAST.
   NEW in this file only: Workflow Stepper, Workflow Action Bar and the step state model (client-side, Mock persistence via cfg.store).
   No backend workflow engine, no API, no business formula. */
window.SEVAGO_WORKFLOW=(()=>{
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;if(tag==='button')n.type='button';return n;};
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size}).outerHTML;
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
 let seq=0;

 /* ---------- Step states ---------- */
 // pending · progress · done · error · skipped · blocked · waiting · review · conditional. 'viewing' is separate (aria-current).
 const STATE=Object.freeze({pending:'Chưa bắt đầu',progress:'Đang xử lý',done:'Hoàn thành',error:'Có lỗi cần xử lý',skipped:'Bỏ qua',blocked:'Bị khóa',waiting:'Chờ bộ phận khác',review:'Cần kiểm tra lại',conditional:'Có điều kiện'});
 const STATE_ICON={done:'check',error:'error',review:'warning',blocked:'lock',waiting:'schedule',skipped:'minus'};

 /* ---------- Workflow Stepper (horizontal; compact when the row does not fit) ---------- */
 // stepper(element,{items:[{id,label,state,meta,reason,disabled}],viewing,onSelect}) → {update(opts),element,destroy}
 function stepper(element,opts={}){
  let o={...opts};const nav=el('nav','wf-stepper');nav.setAttribute('aria-label',o.label||'Tiến trình xử lý');const ol=el('ol','wf-steps');const status=el('p','wf-step-current');status.setAttribute('aria-live','polite');nav.append(ol,status);element.append(nav);
  function paint(){const items=o.items||[];const total=items.filter(x=>x.state!=='skipped').length;let n=0;
   ol.innerHTML=items.map((x,i)=>{const counted=x.state!=='skipped';if(counted)n++;const num=counted?n:'–',viewing=x.id===o.viewing,tip=[x.label,STATE[x.state]||'',x.reason||''].filter(Boolean).join(' · ');
    return `${i?'<li class="wf-conn" aria-hidden="true" data-before="'+esc(items[i-1].state)+'"></li>':''}<li class="wf-step" data-step="${esc(x.id)}" data-state="${esc(x.state)}"${viewing?' aria-current="step"':''}><button type="button" class="wf-step-btn" data-wf-step="${esc(x.id)}" title="${esc(tip)}" aria-label="${esc('Bước '+num+': '+tip)}"${x.disabled?' aria-disabled="true"':''}><span class="wf-step-ind">${STATE_ICON[x.state]?icon(STATE_ICON[x.state],16):esc(num)}</span><span class="wf-step-text"><span class="wf-step-label">${esc(x.label)}</span>${x.meta?`<small class="wf-step-meta">${esc(x.meta)}</small>`:''}</span></button></li>`;}).join('');
   const v=items.find(x=>x.id===o.viewing),vi=items.filter(x=>x.state!=='skipped').indexOf(v);status.textContent=v?`Bước ${vi+1}/${total} · ${v.label}${v.state?' · '+(STATE[v.state]||''):''}`:'';fit();}
  // Compact: labels collapse to indicators (the viewed step keeps its label + "Bước x/y"); more steps scroll inside the stepper only.
  function fit(){nav.dataset.compact='false';if(ol.scrollWidth>ol.clientWidth+1)nav.dataset.compact='true';if(nav.dataset.compact==='true'){const v=ol.querySelector('[aria-current=step]');if(v&&ol.scrollWidth>ol.clientWidth+1)ol.scrollLeft=Math.max(0,v.offsetLeft-ol.clientWidth/2);}}
  ol.addEventListener('click',e=>{const b=e.target.closest('[data-wf-step]');if(!b||b.getAttribute('aria-disabled')==='true')return;o.onSelect?.(b.dataset.wfStep);});
  const ro=new ResizeObserver(()=>fit());ro.observe(nav);paint();
  return {element:nav,update(next){o={...o,...next};paint();},destroy(){ro.disconnect();nav.remove();}};
 }

 /* ---------- Master Workflow Layout ---------- */
 function create(element,cfg){
  const id='wf-'+(++seq),L=SEVAGO_RECORD_LAYOUT;let state=normalizeState(cfg.state),buffered=false,showErrors=false,viewing=null,editingDone=false,work={},dirty=false,message=null,live=[],tables=[],forms=[],disposed=false;
  const steps=()=>cfg.steps||[];const data=()=>state.data;
  function normalizeState(s={}){return {status:{},data:{},drafts:{},meta:{},completed:false,flags:{},...clone(s)};}
  // Applicability: when(data) → true | false (skipped) | null (not decided yet: shown as Conditional).
  const applies=s=>typeof s.when==='function'?s.when(allData(),state):true;
  const allData=()=>({...Object.assign({},...steps().map(s=>state.data[s.id]||{})),...(state.flags||{})});
  const active=()=>steps().filter(s=>applies(s)!==false);
  const blockedOf=s=>s.blocked?.(allData(),state)||null,waitingOf=s=>s.waiting?.(allData(),state)||null;
  // Processing step = first applicable step that is not Completed (a 'review' step counts as not completed).
  const currentStep=()=>state.completed?null:active().find(s=>state.status[s.id]!=='done')||null;
  const stepById=sid=>steps().find(s=>s.id===sid);
  function stateOf(s){const a=applies(s);if(a===false)return 'skipped';const st=state.status[s.id],cur=currentStep();
   if(st==='done')return 'done';if(st==='review')return 'review';if(s===cur){if(waitingOf(s))return 'waiting';if(blockedOf(s))return 'blocked';return st==='error'?'error':'progress';}
   if(a===null)return 'conditional';return st==='error'?'error':'pending';}
  function canView(s){const k=stateOf(s);return ['done','review','error','progress','waiting','blocked'].includes(k)&&(k!=='error'||s===currentStep()||state.status[s.id]==='error');}
  function meta(s){const m=state.meta[s.id];const k=stateOf(s);if(k==='done'&&m)return [m.at,m.by].filter(Boolean).join(' · ');if(k==='waiting')return waitingOf(s).label;if(k==='skipped')return 'Không áp dụng';if(k==='conditional')return 'Theo kết quả bước trước';if(k==='review')return 'Dữ liệu trước đã đổi';return '';}
  const iso=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;};
  const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;};
  function persist(reason){state.savedAt=now();cfg.store?.save?.(clone(state),reason);dirty=false;buffered=false;}
  function bufferFor(s){return clone(state.drafts[s.id]??state.data[s.id]??s.initial?.(allData())??{});}

  const layout=L.create(element,{});element.classList.add('wf');element.dataset.workflow=cfg.id||id;

  // Step content: 'form' → Form Fields, 'lines' → Embedded Table (editable / read-only), other types → Record Layout sections.
  function formSection(sec,s,mode){if(mode==='view')return {id:sec.id,type:'info',title:sec.title,columns:sec.readColumns,fields:readonlyFields(sec.fields,state.data[s.id]||{})};
   return {id:sec.id,type:'custom',title:sec.title,description:sec.description,render(body){
   const f=SEVAGO_FORM_FIELDS.form({element:body,fields:sec.fields.map(x=>({...x,readOnly:x.readOnly??false})),values:work,onChange:(rec,key)=>{work[key]=rec[key];markDirty();sec.onChange?.(key,rec[key],work);}});body.querySelector('.ff-form')?.classList.add('wf-form');
   if(sec.columns)body.querySelector('.ff-form').dataset.columns=String(sec.columns);forms.push(f);return {destroy(){const i=forms.indexOf(f);if(i>=0)forms.splice(i,1);f.destroy();}};}};}
  function readonlyFields(fields,values){return fields.filter(f=>f.type!=='fieldset').map(f=>{let v=values[f.key];const opts=typeof f.options==='function'?f.options(values):f.options;
   if(opts&&v!=null&&v!==''){const label=x=>{const o=opts.find(o=>String(o.value??o)===String(x));return o?o.label??o:x;};v=Array.isArray(v)?v.map(label).join(', '):label(v);return {key:f.key,label:f.label,type:'text',value:v,span:f.span===2?2:f.readSpan};}
   if(['checkbox','switch'].includes(f.type))return {key:f.key,label:f.label,type:'text',value:v?'Có':'Không',span:f.readSpan};
   if(['textarea','longtext'].includes(f.type))return {key:f.key,label:f.label,type:'longtext',value:v,span:'full'};
   if(['image','images','file','files','attachment','camera'].includes(f.type))return {key:f.key,label:f.label,type:'text',value:Array.isArray(v)?v.map(x=>x?.name||x).join(', '):v?.name||v,span:2};
   return {key:f.key,label:f.label,type:f.type,numberFormat:f.numberFormat,value:v,span:f.span===2?2:f.readSpan};});}
  function linesSection(sec,s,mode){return {id:sec.id,type:'custom',title:sec.title,description:sec.description,render(body){const host=el('div','wf-lines');body.append(host);let ctl=null,dead=false;const heading=body.closest('.srl-section')?.querySelector('.srl-section-heading');
   // Calculated columns (field.compute) are derived on load too, not only after an edit: saved / seeded rows always show them.
   const derive=r=>{const n={...r};for(const f of sec.fields||[])if(typeof f.compute==='function')n[f.key]=f.compute(n);return n;};
   const rows=clone((mode==='view'?state.data[s.id]?.[sec.key]:work[sec.key])||[]).map(derive);
   SEVAGO_EMBEDDED_TABLE.create(host,{id:id+'-'+sec.id,primaryKey:'id',schema:sec.schema,data:rows,moduleId:cfg.moduleId||'component',pageId:cfg.pageId||'master-workflow-demo',userId:cfg.userId||'workflow-demo-user',summary:sec.summary,
    embedded:{context:mode==='view'?'readonly':'edit',headingTarget:heading,count:true,maxHeight:sec.maxHeight??360,emptyText:sec.emptyText||'Chưa có dòng dữ liệu.',...(mode==='view'||sec.readOnly?{}:{editable:{fields:sec.fields,itemLabel:sec.itemLabel||'dòng',addLabel:sec.addLabel||'Thêm dòng',createRow:sec.createRow,validateRow:sec.validateRow,validate:sec.validate,entryMode:sec.entryMode||'dialog',canCreate:sec.canCreate??true,canDelete:sec.canDelete??true,onChange:r=>{work[sec.key]=r;markDirty();}}})}})
    .then(c=>{if(dead){c.destroy();return;}ctl=c;if(mode!=='view'&&!sec.readOnly)tables.push(c);}).catch(e=>{host.innerHTML=`<p class="sr-validation">${esc(e.message)}</p>`;});
   return {destroy(){dead=true;const i=tables.indexOf(ctl);if(i>=0)tables.splice(i,1);ctl?.destroy();},suspend(){ctl?.api?.suspend();},resume(){ctl?.api?.resume();}};}};}
  function mapSection(sec,s,mode){if(sec.type==='form')return formSection(sec,s,mode);if(sec.type==='lines')return linesSection(sec,s,mode);return typeof sec==='function'?sec(mode):sec;}

  function markDirty(){const s=stepById(viewing);dirty=Boolean(s)&&!same(work,state.drafts[s.id]??state.data[s.id]??{});if(message?.kind==='error'){message=null;paintMessage();}}
  let msgHost=null;function paintMessage(){if(!msgHost)return;msgHost.hidden=!message;if(!message)return;msgHost.dataset.kind=message.kind||'info';msgHost.setAttribute('role',message.kind==='error'?'alert':'status');msgHost.innerHTML=`${icon(message.kind==='error'?'error':message.kind==='warning'?'warning':message.kind==='success'?'check_circle':'info',16)}<div><strong>${esc(message.title||'')}</strong>${message.items?.length?`<ul>${message.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:message.text?`<p>${esc(message.text)}</p>`:''}</div>`;}

  // Mode of the viewed step: edit (processing / review / editing a completed step) or view (completed, read-only).
  function modeOf(s){const k=stateOf(s);if(state.completed)return 'view';if(k==='done')return editingDone?'edit':'view';if(k==='blocked'||k==='waiting')return 'locked';return 'edit';}
  function stepperItems(){const cur=currentStep();return steps().map(s=>{const k=stateOf(s),view=canView(s);return {id:s.id,label:s.label,state:k,meta:meta(s),reason:k==='blocked'?blockedOf(s):k==='waiting'?waitingOf(s).reason:!view&&k!=='skipped'?(cur?'Hoàn thành bước “'+cur.label+'” trước.':''):'',disabled:!view};});}

  function actionBar(s,mode){return {id:'wf-actions',type:'custom',title:'',render(body){const sec=body.closest('.srl-section');sec.classList.add('wf-action-section');const bar=el('div','wf-action-bar');bar.setAttribute('role','group');bar.setAttribute('aria-label','Thao tác quy trình');const left=el('div','wf-action-left'),right=el('div','wf-action-right');bar.append(left,right);body.append(bar);
   const btn=(id,label,ic,primary,run,extra={})=>{const b=SEVAGO_RECORD.button(label,ic,primary,extra.shortcut?{shortcut:extra.shortcut}:undefined);b.dataset.workflowAction=id;if(extra.disabled){b.disabled=true;if(extra.reason)b.title=extra.reason;}b.onclick=run;return b;};
   const list=active(),i=list.indexOf(s),prev=list.slice(0,i).reverse().find(canView),next=list.slice(i+1).find(canView),cur=currentStep();
   if(prev)left.append(btn('previous','Bước trước','arrow_left',false,()=>go(prev.id)));
   if(state.completed){}
   else if(mode==='locked'){right.append(btn('save-exit','Lưu & thoát','save',false,()=>exit(true)));}
   else if(stateOf(s)==='done'&&!editingDone){if(flagOf(cfg.canEditDone,s))right.append(btn('edit-step','Chỉnh sửa bước','edit',false,()=>{editingDone=true;work=bufferFor(s);render();}));right.append(btn(cur?'goto-current':'next-view',cur&&(!next||list.indexOf(next)>=list.indexOf(cur))?'Về bước đang xử lý':'Bước tiếp theo','arrow_right',true,()=>go(cur&&(!next||list.indexOf(next)>=list.indexOf(cur))?cur.id:next.id),{disabled:!cur&&!next}));}
   else if(editingDone){right.append(btn('cancel-edit','Hủy','',false,()=>{editingDone=false;work=bufferFor(s);dirty=false;message=null;render();}),btn('save-step','Lưu thay đổi','save',true,()=>saveDone(s)));}
   else{const last=!list.slice(i+1).some(x=>applies(x)!==false)&&applies(s)===true,review=stateOf(s)==='review';
    if(cfg.draft&&!review)right.append(btn('save-draft','Lưu nháp','save',false,()=>saveDraft(s)));
    if(review)right.append(btn('confirm-review','Xác nhận đã kiểm tra','check',true,()=>advance(s,{review:true})));
    else if(last){const open=active().filter(x=>x!==s&&state.status[x.id]!=='done');right.append(btn('complete',cfg.completeLabel||'Hoàn thành','check',true,()=>advance(s,{complete:true}),{disabled:open.length>0,reason:open.length?'Còn bước chưa hoàn thành: '+open.map(x=>x.label).join(', '):''}));}
    else right.append(btn('continue','Tiếp tục','arrow_right',true,()=>advance(s)));}
   if(!left.children.length&&!right.children.length)sec.hidden=true;}};}

  const flagOf=(v,s)=>typeof v==='function'?v(s,state):Boolean(v);
  // Completed: Master Record Detail Read-only — results of every applicable step as sections, a process timeline, no Stepper
  // navigation and no Action Bar. Step audit stays in the shared History Drawer.
  function completedSections(){const out=[];let n=0;for(const s of steps()){if(applies(s)===false)continue;n++;const list=(s.result?.(state.data[s.id]||{},allData(),state)||s.sections({values:state.data[s.id]||{},data:allData(),state,mode:'view',step:s})||[]);
    list.forEach((sec,i)=>{const m=mapSection(sec,s,'view');out.push({...m,id:s.id+'-'+(m.id||i),title:i===0?`${n}. ${s.label}${m.title&&m.title!==s.label?' · '+m.title:''}`:m.title});});}
   out.push({id:'wf-progress',type:'timeline',title:'Tiến trình xử lý',items:steps().filter(s=>applies(s)!==false||state.status[s.id]).map(s=>{const m=state.meta[s.id]||{},skip=applies(s)===false;return {title:s.label,at:skip?'':m.at||'',text:skip?'Không áp dụng theo điều kiện nghiệp vụ.':m.by?'Thực hiện: '+m.by:'',status:skip?{label:'Bỏ qua',tone:'neutral'}:{label:'Hoàn thành',tone:'green'},kind:skip?'info':'success'};})});
   return out;}
  function sectionsFor(s){if(state.completed)return completedSections();const mode=modeOf(s);const out=[{id:'wf-stepper',type:'custom',title:'',render(body){body.closest('.srl-section').classList.add('wf-stepper-section');const st=stepper(body,{items:stepperItems(),viewing:s?.id,onSelect:go});live.push(st);return {destroy(){st.destroy();}};}}];
   out.push({id:'wf-message',type:'custom',title:'',render(body){const sec=body.closest('.srl-section');sec.classList.add('wf-message-section');msgHost=el('div','wf-message');body.append(msgHost);paintMessage();const sync=()=>{sec.hidden=!message;};sync();const mo=new MutationObserver(sync);mo.observe(msgHost,{attributes:true,attributeFilter:['hidden']});return {destroy(){mo.disconnect();msgHost=null;}};}});
   if(!s)return out;
   if(mode==='locked'){const w=waitingOf(s),b=blockedOf(s);out.push({id:'wf-locked',type:'custom',title:s.label,render(body){const box=el('div','wf-locked');box.innerHTML=`${icon(w?'schedule':'lock',20)}<div><strong>${esc(w?w.label:'Bước đang bị khóa')}</strong><p>${esc(w?w.reason:b)}</p>${w?.since?`<small>${esc(w.since)}</small>`:''}</div>`;body.append(box);}});
    for(const sec of s.lockedSections?.(allData(),state)||[])out.push(mapSection(sec,s,'view'));}
   else for(const sec of s.sections({values:mode==='view'?state.data[s.id]||{}:work,data:allData(),state,mode,step:s})||[])out.push(mapSection(sec,s,mode));
   out.push(actionBar(s,mode));return out.map((x,i)=>({...x,id:x.id||'wf-sec-'+i}));}

  function identity(){const i=cfg.identity?.(state,{current:currentStep(),stateOf})||{};return i;}
  function render(){if(disposed)return;tables.splice(0);forms.splice(0);live.splice(0);const s=state.completed?null:stepById(viewing)||currentStep()||null;viewing=s?.id||null;element.dataset.viewing=viewing||'';element.dataset.processing=currentStep()?.id||'';element.dataset.completed=String(Boolean(state.completed));
   const i=identity();layout.update({pattern:'workflow',mode:'view',pageTitle:cfg.pageTitle,header:{pageTitle:cfg.pageTitle,code:i.code,title:i.title,statuses:i.statuses,back:cfg.back===false?false:{label:cfg.back?.label||'Quay lại danh sách',shortcut:cfg.back?.shortcut,run:()=>exit(false)},actions:(cfg.more||[]).map(a=>({...a,more:true,run:()=>a.run?.(api)}))},
    identity:{code:i.code,title:i.title,statuses:i.statuses,facts:i.facts,subtitle:i.subtitle,media:i.media},history:typeof cfg.history==='function'?cfg.history(state):cfg.history,context:cfg.context?.(state)||{enabled:false},
    sections:sectionsFor(s),moduleId:cfg.moduleId||'component',pageId:cfg.pageId||'master-workflow-demo',userId:cfg.userId||'workflow-demo-user'});
   // Field-level errors stay visible after the step re-renders (validation message + red fields together).
   if(showErrors){showErrors=false;forms.forEach(f=>f.validate({show:true}));}
   cfg.onRender?.(api);}

  function go(sid){const s=stepById(sid);if(!s||!canView(s))return;if(s.id===viewing)return;
   // Values typed in the processing step stay in its buffer when the user looks at another step (no data loss, no silent save).
   if(viewing&&!editingDone){const v=stepById(viewing);if(v&&modeOf(v)==='edit'&&dirty){state.drafts[v.id]=clone(work);buffered=true;}}
   if(editingDone&&dirty){SEVAGO_MASTER_DIALOG.unsaved({message:'Thay đổi của bước đang chỉnh sửa chưa được lưu.'}).then(ok=>{if(ok){editingDone=false;dirty=false;open(s);}});return;}
   editingDone=false;open(s);}
  function open(s){viewing=s.id;message=null;work=bufferFor(s);dirty=false;render();layout.element.querySelector('.srl-main')?.scrollTo?.({top:0});}

  function collect(s){for(const t of tables){t.commitEdit?.();}const errors=[];let first=null;
   for(const f of forms){if(!f.validate({show:true}))first??=f;}
   if(first)errors.push('Kiểm tra các trường được đánh dấu đỏ.');
   for(const t of tables){if(!t.validate()){const m=t.getErrors().messages;errors.push(...(m.length?m:['Bảng dữ liệu có dòng chưa hợp lệ.']));}}
   const extra=s.validate?.(work,allData(),state);if(extra)errors.push(...[].concat(extra).filter(Boolean));return errors;}
  async function advance(s,{complete=false,review=false}={}){const errors=collect(s);
   if(errors.length){state.status[s.id]=review?'review':'error';message={kind:'error',title:'Chưa thể '+(complete?'hoàn thành quy trình':'chuyển bước')+': '+s.label,items:[...new Set(errors)]};showErrors=true;render();return false;}
   const risk=complete?cfg.confirmComplete?.(state):s.confirm?.(work,allData());if(risk&&!(await SEVAGO_MASTER_DIALOG.confirm({title:risk.title,message:risk.message,confirmLabel:risk.confirmLabel||'Xác nhận',danger:Boolean(risk.danger),size:'S'})))return false;
   state.data[s.id]=clone(work);delete state.drafts[s.id];state.status[s.id]='done';state.meta[s.id]={at:now(),iso:iso(),by:cfg.user||'Người dùng Demo'};message=null;
   const nxt=currentStep();
   if(complete){state.completed=true;state.completedAt=now();persist('complete');cfg.onComplete?.(clone(state),api);SEVAGO_TOAST.success(cfg.completeText||'Đã hoàn thành quy trình (Mock).',{owner:element});viewing=null;render();return true;}
   persist(review?'review':'step');if(review)SEVAGO_TOAST.success('Đã xác nhận lại bước “'+s.label+'”.',{owner:element});
   viewing=nxt?.id||s.id;work=nxt?bufferFor(nxt):work;render();return true;}
  function saveDraft(s){for(const t of tables)t.commitEdit?.();state.drafts[s.id]=clone(work);persist('draft');SEVAGO_TOAST.success('Đã lưu nháp bước “'+s.label+'” · '+state.savedAt+'.',{owner:element});render();}
  // Editing a completed step: later completed steps that depend on it are marked “Cần kiểm tra lại”; their data is kept, never overwritten.
  async function saveDone(s){const errors=collect(s);if(errors.length){message={kind:'error',title:'Chưa lưu được: '+s.label,items:[...new Set(errors)]};showErrors=true;render();return;}
   const before=state.data[s.id]||{},changed=!same(before,work);editingDone=false;if(!changed){message=null;render();return;}
   state.data[s.id]=clone(work);state.meta[s.id]={at:now(),by:cfg.user||'Người dùng Demo'};const list=steps(),i=list.indexOf(s),deps=(s.affects||list.slice(i+1).map(x=>x.id)).map(stepById).filter(x=>x&&state.status[x.id]==='done'&&applies(x)!==false);
   for(const d of deps)state.status[d.id]='review';persist('edit-step');
   message=deps.length?{kind:'warning',title:'Dữ liệu bước “'+s.label+'” đã thay đổi',text:'Các bước sau cần kiểm tra lại: '+deps.map(d=>d.label).join(', ')+'. Dữ liệu đã nhập của các bước này được giữ nguyên.'}:null;SEVAGO_TOAST.success('Đã lưu thay đổi bước “'+s.label+'”.',{owner:element});render();}
  async function exit(save){if(save){persist('exit');cfg.back?.run?.(api);return;}if(dirty||buffered){if(!await SEVAGO_MASTER_DIALOG.unsaved({message:'Dữ liệu vừa nhập ở bước hiện tại chưa được lưu. Dùng “Lưu nháp” để giữ tiến độ.'}))return;}cfg.back?.run?.(api);}

  const api={element,layout,
   snapshot:()=>({engine:'shared-workflow-v1',id:cfg.id||id,completed:Boolean(state.completed),viewing,processing:currentStep()?.id||null,editingDone,dirty:dirty||buffered,
    steps:steps().map(s=>({id:s.id,state:stateOf(s),viewable:canView(s)})),actions:[...element.querySelectorAll('[data-workflow-action]')].filter(b=>!b.closest('[hidden]')).map(b=>b.dataset.workflowAction),message:message?{kind:message.kind,title:message.title}:null,savedAt:state.savedAt||null,layout:layout.snapshot()}),
   state:()=>clone(state),values:()=>clone(work),setValues(patch){Object.assign(work,patch);markDirty();render();},go,advance:()=>advance(stepById(viewing)),saveDraft:()=>saveDraft(stepById(viewing)),
   setState(next){state=normalizeState(next);viewing=null;editingDone=false;dirty=false;message=null;work=currentStep()?bufferFor(currentStep()):{};render();},
   setFlags(f){state.flags={...state.flags,...f};persist('flags');render();},isDirty:()=>dirty||buffered,
   suspend:()=>layout.suspend(),resume:()=>layout.resume(),destroy(){disposed=true;layout.destroy();element.classList.remove('wf');}};
  work=currentStep()?bufferFor(currentStep()):{};render();return api;
 }
 // summary(steps,state) → list-level progress without mounting a layout (same rules as create()).
 function summary(steps,st={}){const s={status:{},data:{},flags:{},...st},all={...Object.assign({},...steps.map(x=>s.data[x.id]||{})),...(s.flags||{})};const applies=x=>typeof x.when==='function'?x.when(all,s):true;
  const act=steps.filter(x=>applies(x)!==false),cur=s.completed?null:act.find(x=>s.status[x.id]!=='done')||null,waiting=cur?.waiting?.(all,s)||null,blocked=cur?.blocked?.(all,s)||null;
  return {completed:Boolean(s.completed),current:cur?{id:cur.id,label:cur.label}:null,index:cur?act.indexOf(cur)+1:act.length,total:act.length,done:act.filter(x=>s.status[x.id]==='done').length,waiting,blocked,hasDraft:Object.keys(s.drafts||{}).length>0,error:Object.values(s.status).includes('error'),review:Object.values(s.status).includes('review'),started:Object.keys(s.status).length>0||Object.keys(s.drafts||{}).length>0};}
 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',STATE,stepper,create,summary});
})();
