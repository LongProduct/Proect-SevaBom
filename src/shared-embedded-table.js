/* Embedded Data Table — the Embedded Mode of the one Table Engine.
   One Table Engine – One Cell Library – Multiple Table Modes:
   Page Mode = Master Data Table (SEVAGO_UI.createTable); Embedded Mode = this composition, which calls the
   same createTable → SEVAGO_GRID_HOST → SEVAGO_GRID. It owns only what a table inside a Create / Edit /
   Detail page, Master Record section or Dialog needs: Section Header, hug-content height, pagination
   policy, small-section states and row editing through the shared Form Fields. No cell markup,
   table algorithm, numeric rule or CSS override of the engine lives here.
   Data entry (v1.1, Draft · Pending Handoff): one Base Embedded Table, configured by editable.entryMode
   'dialog' (default, unchanged) | 'inline' | 'lookup' | 'barcode' | 'drawer' | 'none'. In-cell editing places one shared
   Form Fields control over the engine cell (the engine stays read-only); Excel paste, Import preview,
   Lookup bar and Drawer (shared Modal Portal) only change the draft rows of the parent document.
   Lean defaults (Draft · Pending Review): an Embedded Table is not a small Advanced Data Table. Row selection,
   bulk actions, toolbar features, header menu / pin control and pagination are off unless configured
   (embedded.selection, embedded.toolbar, embedded.headerMenu, embedded.pagination); STT stays.
   Spec: docs/components/SHARED_COMPONENTS.md § Embedded Data Table. */
window.SEVAGO_EMBEDDED_TABLE=(()=>{
 'use strict';
 const clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const same=(a,b)=>JSON.stringify(a??null)===JSON.stringify(b??null);
 const flag=(rule,row,fallback=true)=>{try{return typeof rule==='function'?Boolean(rule(row)):rule??fallback;}catch(error){console.error('Embedded Table rule',error);return false;}};
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').trim().toLocaleLowerCase('vi');
 // Engine presentation for a section (instance hostCSS; the Master Table is untouched).
 const EMBED_CSS='.content{padding:0}body[data-embedded-toolbar=off] .toolbar{display:none!important}body[data-embedded-footer=off] .grid-footer{display:none!important}.grid-state{padding:16px}.grid-state p{max-width:320px}.floating-selection{bottom:6px;left:50%}body[data-embedded-selection=on] .content{padding-bottom:48px}';
 // Editable cells: a quiet affordance in the engine document (instance CSS, scoped to this table).
 // Compact Embedded Empty State: header + container stay; one short line, no large icon, no CTA (Add lives in the Section Header).
 const COMPACT_CSS='body[data-embedded-empty] .grid-state{gap:4px;padding:12px 16px}body[data-embedded-empty] .grid-state>.ico{display:none}body[data-embedded-empty=empty] .grid-state p,body[data-embedded-empty=empty] .grid-state button{display:none}body[data-embedded-empty] .grid-state strong{font-size:14px;line-height:20px;font-weight:500;color:#5f6666}body[data-embedded-empty] .grid-state p{font-size:12px;line-height:18px}';
 // Column menu, header context menu and header drag hidden when no header feature is configured.
 const LOCKED_HEADER_CSS='.column-action,.column-header-icons .pin-icon{display:none!important}';
 // No selection (default): the STT column stays (row number always visible, header “STT”); checkbox, Select All, bulk bar hidden.
 const NO_SELECTION_CSS='.row-select-control>input,#select-all{display:none!important}.record-row .row-number{opacity:1!important}.row-select-control{cursor:default}#selection-toolbar{display:none!important}th.row-check::after{content:"STT";font-size:12px;font-weight:500;color:#5f6666}';
 const COMPACT_BODY=72; // Compact empty / no-result body: two rows high.
 const ENTRY_CSS='body[data-embedded-inline=on] #body-rows tr.record-row td.data-cell.embedded-editable{cursor:cell}';
 // Selection bar: the engine's floating bar gets its own 48px strip under the rows instead of covering them.
 const STATE_BODY=152; // Empty / Loading / Error body: small-section size, not a page-height block.
 const DEFAULT_PAGES=[10,20,50];
 const ENTRY_MODES=['dialog','inline','lookup','barcode','drawer','none'];
 const DYNAMIC=['required','readOnly','disabled','options','visible','help','label','placeholder','min','max'];
 let sequence=0;

 /* Excel / Google Sheets clipboard: TSV with optional quoted cells ("" = quote, newline inside quotes). */
 // Delimiter: tab (Excel) when present; a CSV file passes ',' or ';'; otherwise one column per line.
 function parseTable(text,delimiter){
  const source=String(text??'').replace(/\r\n?/g,'\n'),first=source.split('\n')[0];delimiter??=source.includes('\t')?'\t':first.includes(';')?';':'\t';
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<source.length;i++){const ch=source[i];
   if(quoted){if(ch==='"'){if(source[i+1]==='"'){cell+='"';i++;}else quoted=false;}else cell+=ch;continue;}
   if(ch==='"'&&cell==='')quoted=true;else if(ch===delimiter){row.push(cell);cell='';}else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else cell+=ch;}
  if(cell!==''||row.length)row.push(cell),rows.push(row);
  return rows.filter(r=>r.some(c=>String(c).trim()!==''));
 }
 // A pasted / imported text → the field's canonical value, using the shared Form Fields + STD-NUM-001 rules.
 function parseValue(field,raw){
  const FF=SEVAGO_FORM_FIELDS,f=FF.resolve(field),text=String(raw??'').trim();
  if(!text)return {value:f.control==='number'?null:f.multiple?[]:''};
  if(f.control==='number'){const p=SEVAGO_NUMBER.parseInput(text);if(p.state!=='valid')return {error:'“'+text+'” không phải số hợp lệ (dấu “,” ngăn nghìn, “.” thập phân).'};const value=f.valueType==='number'?Number(p.canonical):p.canonical,e=FF.validate(field,value);return e?{error:e}:{value};}
  if(f.control==='picker'||f.control==='choice'){const list=(Array.isArray(f.options)?f.options:[]),find=t=>list.find(o=>fold(o.value)===fold(t)||fold(o.label)===fold(t));
   if(f.multiple){const parts=text.split(/[;,]/).map(x=>x.trim()).filter(Boolean),found=parts.map(find);if(found.some(x=>!x))return {error:'“'+text+'” không có trong danh sách.'};return {value:found.map(o=>o.value)};}
   const o=find(text);return o?{value:o.value}:{error:'“'+text+'” không có trong danh sách '+(f.label||'')+'.'};}
  if(f.control==='date'){const m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(text),iso=m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):text;return SEVAGO_DATE_FILTER.valid(iso)?{value:iso}:{error:'“'+text+'” không phải ngày hợp lệ (dd/mm/yyyy).'};}
  if(['text','textarea'].includes(f.control)){const e=FF.validate(field,text);return e?{error:e}:{value:text};}
  return {error:(f.label||'Trường')+' không hỗ trợ dán / nhập từ tệp.'};
 }

 async function create(container,options={}){
  if(!container)throw Error('Embedded Table cần container.');
  const {mode:_mode,embedded={},...table}=options;
  const E={count:true,toolbar:false,title:table.title,...embedded},id=table.id||'embedded-table-'+(++sequence);
  // Context (Create / Edit / Read-only) decides the defaults; every feature stays configurable per table.
  // Create / Edit: no Search, Filter, Advanced Filter, Sort, Group, Saved Views, Column Settings, Pagination, Refresh.
  // Read-only (Detail): same. Selection / bulk actions and pagination are off in every context.
  // Enable a feature only for a concrete business need (embedded.selection, toolbar, headerMenu, pagination).
  const CONTEXT=['create','edit','readonly'].includes(E.context)?E.context:E.editable&&!E.readOnly&&!E.disabled?'edit':'readonly';
  if(E.pagination===undefined)E.pagination=false;
  const SELECTION=Boolean(E.selection);
  const ED=E.editable?normalize(E.editable):null;
  if(ED&&!Array.isArray(ED.fields))throw Error('Embedded Table editable cần fields (SEVAGO_FORM_FIELDS).');
  if(ED&&!ENTRY_MODES.includes(ED.entryMode))throw Error('Embedded Table entryMode không hợp lệ: '+ED.entryMode);
  const ENTRY=ED?.entryMode||'none',SCAN=ENTRY==='barcode',INLINE=Boolean(ED&&(ED.inline??['inline','lookup','barcode'].includes(ENTRY))),ROW_EDITOR=ED?(ED.rowEditor??(ENTRY==='drawer'?'drawer':ENTRY==='dialog'?'dialog':false)):false;
  const doc=container.ownerDocument,el=(tag,className,text)=>{const n=doc.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
  let rows=(clone(table.data)||[]).map(withId),state='normal',readOnly=Boolean(E.readOnly),disabled=Boolean(E.disabled),disposed=false,height=0,raf=0,errors=[];
  let baseline=JSON.stringify(rows);const touched=new Set(),cellErrors=new Map(),rowErrors=new Map();const life=new AbortController();

  /* Section Header: title (or the host section's own heading) + count + business actions. */
  const root=el('section','sevago-embedded-table');root.dataset.embeddedTable=id;if(ED){root.dataset.embeddedEntry=ENTRY;root.dataset.shortcutTable='';}
  const target=E.headingTarget||null,ownHead=!target&&(E.title||E.actions?.length||ED);
  const head=target||(ownHead?el('div','sevago-embedded-head'):null);
  let title=null;if(ownHead){title=el('h3','sevago-embedded-title');if(E.title)title.append(el('span','sevago-embedded-title-text',E.title));head.append(title);}
  const countEl=E.count===false?null:el('span','sevago-embedded-count');if(countEl){countEl.dataset.embeddedCount='';(title||target?.querySelector('h1,h2,h3')||head)?.append(countEl);}
  const actionsEl=el('div','sevago-embedded-actions');if(head)head.append(actionsEl);
  const errorEl=el('p','sr-validation sevago-embedded-error');errorEl.setAttribute('role','alert');errorEl.dataset.embeddedErrors='';
  const lookupEl=(ENTRY==='lookup'||SCAN)&&ED.lookup?el('div','sevago-embedded-lookup'):null;if(lookupEl)lookupEl.dataset.embeddedLookup='';
  const body=el('div','sevago-embedded-body');
  if(ownHead)root.append(head);if(lookupEl)root.append(lookupEl);root.append(errorEl,body);container.append(root);
  if(target)root.classList.add('in-section');

  /* Table configuration: Embedded defaults, every engine feature still configurable. */
  const pagination=E.pagination===false?{pageSizes:['all'],pageSize:'all'}:typeof E.pagination==='object'?{pageSizes:E.pagination.pageSizes||DEFAULT_PAGES,pageSize:E.pagination.pageSize}:{pageSizes:DEFAULT_PAGES,pageSize:DEFAULT_PAGES[0]};
  const maxHeight=E.maxHeight??(E.pagination===false?560:null);
  const toolbarOn=Boolean(E.toolbar),toolbarFeatures={search:true,filter:true,sort:true,group:true,columns:true,refresh:true,more:true,...(E.toolbar?.features||{})},
   // Column header menu (sort / filter / group / hide / pin) and header drag belong to the optional toolbar features.
   headerMenu=E.headerMenu??(toolbarOn&&['sort','filter','group','columns'].some(k=>toolbarFeatures[k]!==false)),searchOn=toolbarOn&&toolbarFeatures.search!==false,
   toolbar=toolbarOn?{...(E.toolbar===true?{}:E.toolbar),features:{date:false,status:false,views:false,export:false,...(E.toolbar?.features||{})}}:{features:{date:false,status:false,views:false,export:false}};
  const editActions=ED?[...(ROW_EDITOR?[{id:'edit',label:ED.editLabel||'Sửa',icon:'edit',visible:r=>!locked()&&flag(ED.canUpdate,r),run:r=>editRow(r.id)}]:[]),{id:'delete',label:'Xóa',icon:'delete',destructive:true,visible:r=>!locked()&&flag(ED.canDelete,r),run:r=>remove([r.id])}]:[];
  const baseActions=table.rowActions?Array.isArray(table.rowActions)?{items:table.rowActions}:table.rowActions:null;
  const rowActions=ED?{...baseActions,items:[...(baseActions?.items||[]),...editActions]}:baseActions||undefined;
  const selection=!SELECTION?{actions:[]}:ED?{...table.selection,actions:[...(table.selection?.actions||[]),{id:'embedded-delete',label:'Xóa dòng đã chọn',enabled:list=>!locked()&&list.length>0&&list.every(r=>flag(ED.canDelete,find(r.id))),run:list=>remove(list.map(r=>r.id))}]}:table.selection;
  // Compact Empty State: one short line naming the business object (“Chưa có vật tư nào được thêm”).
  function emptyTitle(){return E.emptyText||(E.editable?'Chưa có '+(E.editable.itemLabel||'dòng')+' nào được thêm':'Chưa có dữ liệu');}
  const created=await SEVAGO_UI.createTable(body,{columnGroups:false,toolIds:[],storageKey:'sevago-embedded-'+id+'-v1',title:E.title||table.title||'Bảng chi tiết',...table,id,data:clone(rows),mode:undefined,...pagination,rowActions,selection,toolbar,
   stateText:{empty:{title:emptyTitle(),message:' ',action:false},...table.stateText},
   onOpenRecord:r=>{if(disabled)return;if(ED&&!locked()&&ROW_EDITOR&&flag(ED.canUpdate,find(r.id)))return editRow(r.id);return table.onOpenRecord?.(r);},
   hostCSS:EMBED_CSS+COMPACT_CSS+(headerMenu?'':LOCKED_HEADER_CSS)+(SELECTION?'':NO_SELECTION_CSS)+(INLINE?ENTRY_CSS:'')+(table.hostCSS||'')});
  if(disposed){created.destroy();return null;}
  const {iframe,api}=created,frame=iframe.contentDocument,win=iframe.contentWindow;
  frame.body.dataset.embeddedToolbar=toolbarOn?'on':'off';frame.body.dataset.embeddedMode='true';frame.body.dataset.embeddedInline=INLINE?'on':'off';
  const invalidStyle=frame.createElement('style');invalidStyle.dataset.embeddedInvalid='';frame.head.append(invalidStyle);
  iframe.title=E.title||table.title||'Bảng chi tiết';
  // Retry in a section belongs to the caller's data source; empty-state reset is the engine's own.
  frame.querySelector('#grid-state').addEventListener('click',e=>{if(e.target.closest('[data-recover-state]')&&state==='error'&&E.onRetry){e.stopImmediatePropagation();E.onRetry(controller);}},true);

  /* Hug content: header + rows + summary + scrollbar + optional toolbar/footer; capped by maxHeight. */
  function fit(){raf=0;if(disposed||!iframe.isConnected||!iframe.clientHeight)return;
   const snap=win.SEVAGO?.snapshot?.()||{},filtered=snap.filtered??rows.length,size=snap.size;
   const footer=E.pagination!==false&&!(typeof size==='number'&&filtered<=size&&(snap.page||1)===1)&&!(size==='all');
   if(frame.body.dataset.embeddedFooter!==(footer?'on':'off')){frame.body.dataset.embeddedFooter=footer?'on':'off';schedule();return;}
   const selecting=SELECTION&&!frame.querySelector('#selection-toolbar').hidden;if(frame.body.dataset.embeddedSelection!==(selecting?'on':'off')){frame.body.dataset.embeddedSelection=selecting?'on':'off';schedule();return;}
   const scroll=frame.querySelector('#table-scroll'),grid=frame.querySelector('#data-table'),stateNode=frame.querySelector('#grid-state');
   // Empty kinds: no rows (compact empty) · search without match (only when Search is on) · filter without match (only when Filter is on).
   const kind=stateNode.hidden||state!=='normal'?'':!(snap.records??rows.length)?'empty':stateNode.querySelector('[data-clear-search]')||frame.querySelector('#search')?.value?'no-search':'no-filter';
   if((frame.body.dataset.embeddedEmpty||'')!==kind){if(kind)frame.body.dataset.embeddedEmpty=kind;else delete frame.body.dataset.embeddedEmpty;}
   if(kind==='no-filter'&&!stateNode.querySelector('[data-embedded-no-filter]'))stateNode.innerHTML='<strong data-embedded-no-filter>Không có dòng phù hợp bộ lọc</strong><p>'+(snap.records??rows.length)+' dòng đang bị ẩn bởi bộ lọc.</p><button class="btn" data-recover-state>Xóa bộ lọc</button>';
   const chrome=iframe.clientHeight-scroll.clientHeight;let content=grid.offsetHeight;
   if(!stateNode.hidden){const css=win.getComputedStyle(stateNode),items=[...stateNode.children],natural=items.reduce((a,c)=>a+c.getBoundingClientRect().height,0)+(parseFloat(css.rowGap)||0)*Math.max(0,items.length-1)+(parseFloat(css.paddingTop)||0)+(parseFloat(css.paddingBottom)||0)+(parseFloat(css.bottom)||0);
    content=Math.max(content,(grid.tHead?.offsetHeight||36)+(grid.tFoot?.offsetHeight||0)+Math.max(kind?COMPACT_BODY:STATE_BODY,Math.ceil(natural)));}
   let next=Math.ceil(chrome+content);if(maxHeight)next=Math.min(next,maxHeight);if(E.minHeight)next=Math.max(next,E.minHeight);
   if(Number.isFinite(next)&&Math.abs(next-height)>.5){height=next;body.style.height=next+'px';}
   if(countEl){const total=rows.length,shown=filtered;countEl.textContent=shown!==total&&snap.records===total?shown+'/'+total:String(total);countEl.title=shown!==total?'Đang hiển thị '+shown+' trên '+total+' dòng':total+' dòng';}
   markEditable();place();
  }
  const schedule=()=>{if(!raf&&!disposed)raf=requestAnimationFrame(fit);};
  const resize=new win.ResizeObserver(schedule),mutation=new win.MutationObserver(schedule);
  resize.observe(frame.querySelector('#data-table'));resize.observe(frame.querySelector('#table-scroll'));resize.observe(frame.querySelector('.content'));
  mutation.observe(frame.querySelector('#grid-state'),{attributes:true,attributeFilter:['hidden']});mutation.observe(frame.querySelector('#selection-toolbar'),{attributes:true,attributeFilter:['hidden']});mutation.observe(frame.querySelector('#body-rows'),{childList:true});mutation.observe(frame.querySelector('#pages'),{childList:true,subtree:true});
  frame.addEventListener('sevago:grid-geometry',schedule);
  const outer=new ResizeObserver(schedule);outer.observe(body);

  /* Business actions (Section Header) + editable add / import. Permissions decide visibility. */
  function renderActions(){
   const list=[...(E.actions||[]).filter(a=>flag(a.visible,null)).map(a=>({...a,run:()=>a.run(controller)}))];
   if(ED&&!locked()&&ED.allowImport&&ENTRY!=='lookup'&&!SCAN)list.push({id:'embedded-import',label:ED.import?.label||'Nhập từ Excel',icon:'upload',run:()=>openImport()});
   if(ED&&!locked()&&flag(ED.canCreate,null)&&ENTRY!=='none'&&ENTRY!=='lookup'&&!SCAN)list.push({id:'embedded-add',label:ED.addLabel,icon:'plus',primary:ED.primaryAdd!==false,shortcut:ED.addShortcut,run:()=>addRow()});
   actionsEl.replaceChildren(...list.map(a=>{const b=SEVAGO_RECORD.button(a.label,a.icon||'',Boolean(a.primary),a.shortcut?{shortcut:a.shortcut,scope:'table'}:undefined);b.dataset.embeddedAction=a.id;b.disabled=disabled||state!=='normal'||flag(a.disabled,null,false);b.onclick=a.run;return b;}));
   actionsEl.hidden=!list.length;if(lookupEl)lookupEl.hidden=locked();
  }

  /* Rows are owned here; every entry path only changes this draft (saved with the parent document). */
  function normalize(x){const o={itemLabel:'dòng',addLabel:'Thêm dòng',entryMode:'dialog',allowPaste:false,allowImport:false,...x};o.canCreate=x.allowAddRow??x.canCreate??true;o.canUpdate=x.allowEdit??x.canUpdate??true;o.canDelete=x.allowDelete??x.canDelete??true;return o;}
  function locked(){return readOnly||disabled;}
  function withId(r){return r&&r.id!=null?r:{...r,id:'ebt-'+(++sequence)};}
  const find=rowId=>rows.find(r=>String(r.id)===String(rowId));
  const fieldOf=key=>ED?.fields.find(f=>f.key===key)||null;
  function fieldFor(f,row){const out={...f};for(const k of DYNAMIC)if(typeof f[k]==='function')out[k]=f[k](row||{});delete out.inline;return out;}
  function computed(row){let next={...row};for(const f of ED?.fields||[])if(typeof f.compute==='function')next[f.key]=f.compute(next);return {...next,...(ED?.compute?.(clone(next))||{})};}
  function cellEditable(row,key){if(!INLINE||locked()||!row||!flag(ED.canUpdate,row))return false;const f=fieldOf(key);if(!f||f.inline===false||f.compute)return false;const s=fieldFor(f,row);return !s.readOnly&&!s.disabled&&s.visible!==false;}
  let dialogs=null;const ask=o=>(dialogs??=SEVAGO_RECORD.dialogs()).ask(o);
  async function openEditor(row){
   if(!ED||locked())return false;let form=null,result=null;
   const values=row?clone(row):withId({...(ED.createRow?.(clone(rows))||{})});
   const ok=await ask({title:(row?'Sửa ':'Thêm ')+ED.itemLabel,confirmLabel:row?'Lưu':'Thêm',content:'<div class="sevago-embedded-form" data-embedded-form></div><p class="sr-validation" data-embedded-form-error role="alert"></p>',init(dialog){
    form=SEVAGO_FORM_FIELDS.form({element:dialog.querySelector('[data-embedded-form]'),fields:ED.fields,values});
    const confirm=dialog.querySelector('[data-record-confirm]'),accept=confirm.onclick;
    confirm.onclick=()=>{if(!form.validate({show:true}))return;const next=computed({...values,...form.getValue()}),message=rowMessage(ED.validateRow?.(next,clone(rows.filter(r=>r.id!==next.id)),{mode:row?'edit':'create'}));dialog.querySelector('[data-embedded-form-error]').textContent=message;if(message)return;result=next;accept();};
    queueMicrotask(()=>form?.focus?.());}});
   form?.destroy();if(!ok||!result)return false;
   rows=row?rows.map(r=>r.id===row.id?result:r):[...rows,result];touched.add(result.id);commit();return true;
  }
  const rowMessage=m=>!m?'':typeof m==='string'?m:Object.values(m).filter(Boolean).join(' ');
  async function remove(ids){
   const list=ids.map(find).filter(r=>r&&flag(ED.canDelete,r));if(!list.length||locked())return false;cancelEdit();
   const blank=list.length===1&&isBlankRow(list[0]);
   const label=list.length===1?String(list[0][table.primaryKey]||ED.itemLabel):list.length+' '+ED.itemLabel;
   if(!blank&&!await ask({title:'Xóa '+ED.itemLabel+'?',message:'Xóa '+label+' khỏi bảng. Thay đổi chỉ được lưu khi lưu bản ghi.',confirmLabel:'Xóa',danger:true}))return false;
   const drop=new Set(list.map(r=>String(r.id)));rows=rows.filter(r=>!drop.has(String(r.id)));drop.forEach(x=>touched.delete(x));api.clearSelection();commit();return true;
  }
  function isBlankRow(r){const base=ED.createRow?.([])||{};return (ED.fields||[]).every(f=>f.compute||same(r[f.key],base[f.key])||r[f.key]==null||r[f.key]===''||Array.isArray(r[f.key])&&!r[f.key].length);}
  function commit({focus=null,resetPage=ENTRY==='dialog'}={}){
   rows=rows.map(computed);api.setData(clone(rows),{resetPage,pruneSelection:true});
   if(errors.length||touched.size&&ENTRY!=='dialog')validate({all:false});
   const dirty=isDirty();root.dataset.embeddedDirty=String(dirty);
   ED?.onChange?.(clone(rows),{dirty});E.onChange?.(clone(rows),{dirty});schedule();
   if(focus)requestAnimationFrame(()=>{if(!disposed)focusCell(focus.id,focus.key);});
  }
  function isDirty(){return JSON.stringify(rows)!==baseline;}
  // Row + table validation. Field rules (required / numbers / length) come from the shared Form Fields;
  // validateRow may return a message or {key: message}. Messages list under the Section Header; invalid
  // cells are marked in the table. Live checks cover touched rows; validate() checks every row.
  function validate(options={}){
   const all=options.all!==false;if(all)rows.forEach(r=>touched.add(r.id));
   cellErrors.clear();rowErrors.clear();const list=[];
   rows.forEach((r,i)=>{if(!touched.has(r.id))return;const label=n=>'Dòng '+(i+1)+(n?' · '+n:'');
    for(const f of ED?.fields||[]){if(f.compute||f.validateInTable===false)continue;const s=fieldFor(f,r);if(s.visible===false)continue;const m=SEVAGO_FORM_FIELDS.validate(s,r[f.key]);if(m){cellErrors.set(r.id+'\u0000'+f.key,m);list.push(label(s.label)+': '+m);}}
    const m=ED?.validateRow?.(r,clone(rows.filter(x=>x.id!==r.id)),{mode:'validate'});
    if(m&&typeof m==='object'){for(const [k,v]of Object.entries(m))if(v){cellErrors.set(r.id+'\u0000'+k,v);list.push(label(fieldOf(k)?.label||k)+': '+v);}}else if(m){rowErrors.set(r.id,m);list.push(label()+': '+m);}});
   const t=(all||touched.size)?(ED?.validate?.(clone(rows))||E.validate?.(clone(rows))):'';if(t)list.push(...(Array.isArray(t)?t:[t]));
   errors=list;const shown=list.slice(0,6);errorEl.textContent=shown.join(' · ')+(list.length>6?' · và '+(list.length-6)+' lỗi khác':'');root.dataset.embeddedInvalid=String(Boolean(list.length));paintInvalid();return !list.length;
  }
  function paintInvalid(){const q=v=>'"'+CSS.escape(String(v))+'"';const parts=[];
   for(const k of cellErrors.keys()){const [rid,key]=k.split('\u0000');parts.push(`#body-rows tr.record-row[data-id=${q(rid)}] td.data-cell[data-key=${q(key)}]`);}
   const rowSel=[...rowErrors.keys()].map(rid=>`#body-rows tr.record-row[data-id=${q(rid)}] td.row-check`);
   invalidStyle.textContent=(parts.length?parts.join(',')+'{background:#fef3f2!important;box-shadow:inset 0 0 0 1px #d92d20}':'')+(rowSel.length?rowSel.join(',')+'{box-shadow:inset 3px 0 0 #d92d20}':'');}
  // Editable cells carry a class + title so pointer users see where typing is possible.
  function markEditable(){if(!INLINE)return;for(const td of frame.querySelectorAll('#body-rows tr.record-row td.data-cell')){const ok=cellEditable(find(td.dataset.row),td.dataset.key);td.classList.toggle('embedded-editable',ok);const m=cellErrors.get(td.dataset.row+'\u0000'+td.dataset.key);if(m)td.title=m;}}
  function setState(next){if(!['normal','empty','loading','error'].includes(next))return;state=next;root.dataset.embeddedState=next;api.setDisplayState(next);renderActions();schedule();}
  function setReadOnly(value){readOnly=Boolean(value);cancelEdit();root.dataset.embeddedReadonly=String(readOnly);api.setRowActions(rowActions);renderActions();schedule();}

  /* ---------- In-cell editing: one shared Form Fields control over the engine cell ---------- */
  const editor=el('div','sevago-embedded-cell-editor');editor.hidden=true;editor.dataset.embeddedCellEditor='';const editorHost=el('div','sevago-embedded-cell-control'),editorError=el('p','sevago-embedded-cell-error');editorError.setAttribute('role','alert');editor.append(editorHost,editorError);root.append(editor);
  let editing=null;
  const columnOrder=()=>{const s=api.snapshot().config?.columns||[];const keys=s.filter(c=>!c.hidden&&c.visible!==false).map(c=>c.key).filter(k=>k&&!String(k).startsWith('_'));return keys.length?keys:(table.schema||[]).map(c=>c.key);};
  const rowOrder=()=>api.getRows().map(r=>r.id);
  const cellNode=(rid,key)=>frame.querySelector(`#body-rows tr.record-row[data-id="${CSS.escape(String(rid))}"] td.data-cell[data-key="${CSS.escape(key)}"]`);
  function focusCell(rid,key){win.focus();return api.focusCell?.(rid,key);}
  function place(){if(!editing)return;const td=cellNode(editing.id,editing.key),scroll=frame.querySelector('#table-scroll');if(!td){editor.style.visibility='hidden';return;}
   const f=iframe.getBoundingClientRect(),r=td.getBoundingClientRect(),view=scroll.getBoundingClientRect(),head=frame.querySelector('#data-table thead')?.getBoundingClientRect().height||36;
   const visible=r.bottom>view.top+head-1&&r.top<view.bottom&&r.right>view.left&&r.left<view.right;editor.style.visibility=visible?'visible':'hidden';
   const width=Math.max(r.width,editing.minWidth);let left=f.left+r.left;left=Math.min(left,Math.max(0,doc.defaultView.innerWidth-width-4));
   Object.assign(editor.style,{left:left+'px',top:f.top+r.top+'px',width:width+'px',height:r.height+'px'});}
  function openCell(rid,key,{text=null}={}){
   if(disposed)return false;if(editing&&!commitEdit())return false;const row=find(rid),f=fieldOf(key);if(!cellEditable(row,key))return false;
   const field={...fieldFor(f,row),label:f.label},resolved=SEVAGO_FORM_FIELDS.resolve(field);editorError.textContent='';delete editor.dataset.invalid;
   editing={id:row.id,key,field,picker:resolved.control==='picker'&&!resolved.multiple,minWidth:resolved.control==='number'&&resolved.stepper?136:resolved.control==='picker'||resolved.control==='date'?180:resolved.control==='textarea'?260:96,ctl:null};
   const current=editing;current.ctl=SEVAGO_FORM_FIELDS.create({element:editorHost,field,value:clone(row[key]),bare:true,onChange:()=>{if(current.picker&&editing===current)queueMicrotask(()=>{if(editing===current)commitEdit({move:'stay'});});}});
   editor.hidden=false;editor.dataset.field=key;root.dataset.embeddedEditing=row.id+':'+key;place();
   const input=editorHost.querySelector('textarea,input:not([type=hidden])');current.ctl.focus();
   if(input&&text!=null&&!current.picker){input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));const end=input.value.length;input.setSelectionRange?.(end,end);}
   else if(input&&!current.picker)input.select?.();
   else if(current.picker&&text==null)current.ctl.open();
   return true;
  }
  function closeEditor(){if(!editing)return;const c=editing;editing=null;c.ctl.destroy();editorHost.replaceChildren();editor.hidden=true;delete root.dataset.embeddedEditing;}
  function cancelEdit({refocus=false}={}){if(!editing)return;const {id:rid,key}=editing;closeEditor();if(refocus)focusCell(rid,key);}
  function commitEdit({move=null,focusTo=null}={}){
   if(!editing)return true;const c=editing,e=c.ctl.validate({show:false});
   if(e){editorError.textContent=e;editor.dataset.invalid='true';c.ctl.focus();return false;}
   const value=c.ctl.getValue(),row=find(c.id);closeEditor();
   const changed=row&&!same(value,row[c.key]);if(changed){rows=rows.map(r=>r.id===row.id?{...r,[c.key]:value}:r);touched.add(row.id);}
   // Keyboard moves keep focus in the table; a click elsewhere keeps the clicked target (focusTo = clicked cell).
   const next=move?neighbour(c.id,c.key,move):null,to=next&&!next.open?{id:next.id,key:next.key}:focusTo;
   if(changed)commit({focus:to,resetPage:false});else if(to)focusCell(to.id,to.key);
   if(next?.open)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!disposed&&!openCell(next.id,next.key))focusCell(next.id,next.key);}));
   if(next?.add)requestAnimationFrame(()=>{if(!disposed)addRow();});
   return true;
  }
  // Enter / Shift+Enter: next / previous row, same column. Tab / Shift+Tab: next / previous editable cell
  // (Tab past the last editable cell adds a row when Inline Add Row is allowed).
  function neighbour(rid,key,move){
   if(move==='stay')return {id:rid,key};const ids=rowOrder(),r=ids.indexOf(rid);
   if(move==='down'||move==='up'){const n=ids[r+(move==='down'?1:-1)];return n!=null?{id:n,key}:{id:rid,key};}
   const cols=columnOrder(),cells=[];ids.forEach(x=>cols.forEach(k=>{if(cellEditable(find(x),k))cells.push({id:x,key:k});}));
   const at=cells.findIndex(c=>c.id===rid&&c.key===key),n=cells[at+(move==='next'?1:-1)];
   if(n)return {...n,open:true};if(move==='next'&&ENTRY==='inline'&&flag(ED.canCreate,null)&&ED.tabAddsRow!==false)return {id:rid,key,add:true};return {id:rid,key};
  }
  editor.addEventListener('keydown',e=>{
   if(!editing)return;const open=editor.querySelector('[aria-expanded="true"]');
   if(open&&['Enter','Escape','ArrowDown','ArrowUp'].includes(e.key))return;
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelEdit({refocus:true});return;}
   if(e.key==='Enter'&&!(e.altKey&&e.target.tagName==='TEXTAREA')&&!e.isComposing){e.preventDefault();e.stopPropagation();commitEdit({move:e.shiftKey?'up':'down'});return;}
   if(e.key==='Tab'){e.preventDefault();e.stopPropagation();commitEdit({move:e.shiftKey?'prev':'next'});return;}
   e.stopPropagation();
  },{signal:life.signal});
  // Leaving the editor commits it (a click on another cell, outside, or a page action).
  const outside=e=>{if(!editing)return;const t=e.target;if(editor.contains(t)||t.closest?.('.ff-panel,.popover,[data-ff-layer],.ff-tip'))return;const td=t.ownerDocument===frame?t.closest?.('#body-rows td.data-cell'):null;commitEdit({focusTo:td?{id:td.dataset.row,key:td.dataset.key}:null});};
  doc.addEventListener('pointerdown',outside,{capture:true,signal:life.signal});frame.addEventListener('pointerdown',outside,{capture:true,signal:life.signal});
  doc.defaultView.addEventListener('scroll',()=>place(),{capture:true,passive:true,signal:life.signal});doc.defaultView.addEventListener('resize',()=>place(),{signal:life.signal});
  frame.querySelector('#table-scroll').addEventListener('scroll',()=>place(),{passive:true,signal:life.signal});

  /* Keys in the engine document: start editing, clear, paste; forward the form's save / add shortcuts. */
  const FORWARD=new Set(['F8','s','Enter']);
  frame.addEventListener('keydown',e=>{
   if(disposed||e.target.closest?.('input,textarea,select,button,[contenteditable="true"],dialog,[role="dialog"],.toolbar'))return;
   const command=e.ctrlKey||e.metaKey;
   if(command&&e.key.toLowerCase()==='f'&&!searchOn){e.stopImmediatePropagation();return;}// Search off: the browser's own find, never a hidden table search.
   if(e.key==='F8'||command&&FORWARD.has(e.key.length===1?e.key.toLowerCase():e.key)&&(e.key!=='Enter'||ED)){const copy=new KeyboardEvent('keydown',{key:e.key,code:e.code,ctrlKey:e.ctrlKey,metaKey:e.metaKey,shiftKey:e.shiftKey,altKey:e.altKey,bubbles:true,cancelable:true});iframe.dispatchEvent(copy);if(copy.defaultPrevented){e.preventDefault();e.stopImmediatePropagation();}return;}
   if(!INLINE||locked())return;const focus=win.SEVAGO?.snapshot?.().focus;if(!focus)return;const row=find(focus.id),ok=cellEditable(row,focus.key);
   if((e.key==='Enter'||e.key==='F2')&&ok&&!command){e.preventDefault();e.stopImmediatePropagation();openCell(focus.id,focus.key);return;}
   // Enter on a read-only cell of an inline table moves down (as in Excel) instead of opening the row editor.
   if(e.key==='Enter'&&!ok&&!command&&!e.altKey){e.preventDefault();e.stopImmediatePropagation();const n=neighbour(focus.id,focus.key,e.shiftKey?'up':'down');focusCell(n.id,n.key);return;}
   if((e.key==='Delete'||e.key==='Backspace')&&ok){e.preventDefault();e.stopImmediatePropagation();const f=SEVAGO_FORM_FIELDS.resolve(fieldOf(focus.key)),empty=f.control==='number'?null:f.multiple?[]:'';if(!same(row[focus.key],empty)){rows=rows.map(r=>r.id===row.id?{...r,[focus.key]:empty}:r);touched.add(row.id);commit({focus,resetPage:false});}return;}
   if(e.key.length===1&&!command&&!e.altKey&&ok){e.preventDefault();e.stopImmediatePropagation();openCell(focus.id,focus.key,{text:e.key});}
  },{capture:true,signal:life.signal});
  if(!headerMenu){const head=frame.querySelector('#data-table thead')||frame;const block=e=>{if(e.target.closest?.('thead')&&(e.type!=='click'||e.target.closest('[data-column-menu]'))){e.preventDefault();e.stopImmediatePropagation();}};
   for(const type of ['contextmenu','click','dragstart'])frame.addEventListener(type,block,{capture:true,signal:life.signal});}
  // Selection off: the STT cell / header checkbox never toggles selection (engine selection API unchanged).
  if(!SELECTION){const stop=e=>{if(e.target.closest?.('.row-select-control,#select-all,th.row-check')){e.preventDefault();e.stopImmediatePropagation();}};
   for(const type of ['click','change','pointerdown'])frame.addEventListener(type,stop,{capture:true,signal:life.signal});}
  frame.addEventListener('dblclick',e=>{const td=e.target.closest?.('#body-rows td.data-cell');if(!td||!cellEditable(find(td.dataset.row),td.dataset.key))return;e.preventDefault();e.stopImmediatePropagation();openCell(td.dataset.row,td.dataset.key);},{capture:true,signal:life.signal});
  frame.addEventListener('paste',e=>{if(!ED?.allowPaste||locked()||e.target.closest?.('input,textarea,.toolbar'))return;e.preventDefault();e.stopImmediatePropagation();pasteText(e.clipboardData?.getData('text/plain')||'');},{capture:true,signal:life.signal});

  // Excel Copy & Paste: values land from the active cell (or the first editable cell); extra lines add rows
  // when adding is allowed. Locked / non-editable / invalid cells are skipped and reported, never forced in.
  function pasteText(text,{at=null}={}){
   if(!ED||locked())return {applied:0,added:0,skipped:[]};const grid=parseTable(text);if(!grid.length)return {applied:0,added:0,skipped:[]};
   const cols=columnOrder(),ids=rowOrder(),focus=at||win.SEVAGO?.snapshot?.().focus,firstKey=cols.find(k=>fieldOf(k)&&fieldOf(k).inline!==false&&!fieldOf(k).compute);
   let r0=focus?ids.indexOf(focus.id):0,c0=focus?cols.indexOf(focus.key):cols.indexOf(firstKey);if(r0<0)r0=0;if(c0<0)c0=0;
   const skipped=[],byId=new Map(rows.map(r=>[r.id,{...r}])),order=[...ids];let applied=0,added=0;
   grid.forEach((line,i)=>{let rid=order[r0+i];
    if(rid==null){if(!flag(ED.canCreate,null)){skipped.push('Dòng dán '+(i+1)+': bảng không cho thêm dòng.');return;}const n=withId({...(ED.createRow?.(clone(rows))||{})});byId.set(n.id,n);order.push(n.id);rid=n.id;added++;}
    const row=byId.get(rid);line.forEach((raw,j)=>{const key=cols[c0+j];if(!key)return;const f=fieldOf(key);
     if(!f||!cellEditable(row,key)){if(String(raw).trim())skipped.push('Dòng '+(order.indexOf(rid)+1)+' · '+(f?.label||table.schema?.find(c=>c.key===key)?.label||key)+': không được sửa.');return;}
     const p=parseValue(fieldFor(f,row),raw);if(p.error){skipped.push('Dòng '+(order.indexOf(rid)+1)+' · '+f.label+': '+p.error);return;}row[key]=p.value;applied++;});
    touched.add(rid);});
   rows=[...rows.map(r=>byId.get(r.id)),...order.filter(x=>!rows.some(r=>r.id===x)).map(x=>byId.get(x))];commit({resetPage:false});
   const msg='Đã dán '+applied+' ô'+(added?' · thêm '+added+' dòng':'')+(skipped.length?' · bỏ qua '+skipped.length+' ô':'')+'.';
   SEVAGO_TOAST.show(msg+(skipped.length?' '+skipped.slice(0,3).join(' '):''),{type:skipped.length?'warning':'success',owner:root});
   lastPaste={applied,added,skipped};return lastPaste;
  }
  let lastPaste=null;

  /* ---------- Add row: inline (empty row + first editable cell) | dialog | drawer ---------- */
  async function addRow(){
   if(!ED||locked()||!flag(ED.canCreate,null))return false;
   if(ENTRY==='drawer')return openDrawer(null);
   if(ENTRY==='inline'){if(!commitEdit())return false;const n=withId({...(ED.createRow?.(clone(rows))||{})});rows=[...rows,n];commit({resetPage:false});
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(disposed)return;const key=columnOrder().find(k=>cellEditable(find(n.id),k));if(key&&!openCell(n.id,key))focusCell(n.id,key);}));return true;}
   return openEditor(null);
  }
  function editRow(rid){const row=find(rid);if(!row)return false;if(ROW_EDITOR==='drawer')return openDrawer(row);return openEditor(row);}

  /* ---------- Lookup & Add: pick a Master Data record + quantity → one new row (never merged) ---------- */
  let lookupCtl=null,qtyCtl=null;
  if(lookupEl){const L=ED.lookup,a=el('div','sevago-embedded-lookup-field'),q=el('div','sevago-embedded-lookup-qty'),buttons=el('div','sevago-embedded-lookup-actions');lookupEl.append(a,q,buttons);
   // Barcode Entry: one scan field (scanner sends Enter) → resolve → add one line; unknown code stays in the field with an error.
   lookupCtl=SEVAGO_FORM_FIELDS.create({element:a,field:SCAN?{key:'lookup',label:L.label||'Quét mã vạch',type:'text',prefixIcon:'barcode',placeholder:'Quét hoặc nhập mã rồi nhấn Enter',...L.field,required:true}:{key:'lookup',label:L.label||'Chọn từ Master Data',type:'searchselect',placeholder:'Tìm mã hoặc tên...',...L.field,required:true},value:null});
   if(SCAN)a.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&!e.ctrlKey&&!e.metaKey){e.preventDefault();e.stopPropagation();const v=(e.target.value??lookupCtl.getValue()??'').trim();lookupAdd(v,qtyCtl?.getValue());}},{signal:life.signal});
   if(L.quantity===false)q.hidden=true;else qtyCtl=SEVAGO_FORM_FIELDS.create({element:q,field:{key:'lookup-qty',label:L.quantityLabel||'Số lượng',type:'quantity',min:1,required:true,...L.quantity},value:L.defaultQuantity??1});
   const add=SEVAGO_RECORD.button(L.addLabel||'Thêm','plus',true,{shortcut:L.shortcut||'Mod+Enter',scope:'table'});add.dataset.embeddedLookupAdd='';add.onclick=()=>lookupAdd();buttons.append(add);
   if(ED.allowImport){const imp=SEVAGO_RECORD.button(ED.import?.label||'Import','upload');imp.dataset.embeddedAction='embedded-import';imp.onclick=()=>openImport();buttons.append(imp);}
   lookupEl.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.closest('.sevago-embedded-lookup-qty')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();lookupAdd();}},{signal:life.signal});}
  function scanError(message,value){lookupCtl.update({error:message},value);requestAnimationFrame(()=>{lookupCtl.focus();lookupEl.querySelector('.sevago-embedded-lookup-field input')?.select?.();});}
  function lookupAdd(value=lookupCtl?.getValue(),qty=qtyCtl?.getValue()){
   if(!ED||locked()||!flag(ED.canCreate,null))return null;const L=ED.lookup;
   if(value==null||value===''){lookupCtl?.validate({show:true});lookupCtl?.focus();return null;}
   if(!qtyCtl)qty=L.defaultQuantity??1;const qe=qtyCtl?SEVAGO_FORM_FIELDS.validate({type:'quantity',min:1,required:true,...L.quantity},qty):'';if(qe){qtyCtl.validate({show:true});qtyCtl.focus();return null;}
   const option=(typeof L.resolve==='function'?L.resolve(value):null)||(L.field?.options||[]).find(o=>String(o.value)===String(value));
   if(!option){if(SCAN)scanError('Không tìm thấy mã “'+value+'” trong Master Data.',value);return null;}
   const n=withId(computed({...(ED.createRow?.(clone(rows))||{}),...L.toRow(option,qty,clone(rows))}));
   const key=ED.duplicateKey,dup=key?rows.findIndex(r=>key(r)===key(n)):-1;
   // Duplicate policy (configuration, no business default change): 'separate' (default, own line + warning) | 'reject'.
   if(dup>=0&&L.onDuplicate==='reject'){if(SCAN)scanError('Mã “'+value+'” đã có ở dòng '+(dup+1)+'.',value);else SEVAGO_TOAST.show('Đã có ở dòng '+(dup+1)+'; không thêm lại.',{type:'warning',owner:root});return null;}
   if(SCAN&&lookupCtl?.error())lookupCtl.update({error:''});
   rows=[...rows,n];touched.add(n.id);commit({resetPage:false,focus:{id:n.id,key:columnOrder().find(k=>cellEditable(n,k))||columnOrder()[0]}});
   SEVAGO_TOAST.show(dup>=0?'Đã thêm thành dòng riêng; mẫu này đã có ở dòng '+(dup+1)+' (không tự gộp).':'Đã thêm '+(option.label||value)+'.',{type:dup>=0?'warning':'success',owner:root});
   lookupCtl?.setValue(null);qtyCtl?.setValue(L.defaultQuantity??1);requestAnimationFrame(()=>lookupCtl?.focus());return n;
  }

  /* ---------- Drawer Entry (+ Continuous Entry): shared Modal Portal on the right, shared Form Fields ---------- */
  let drawer=null,keep=null;
  function openDrawer(row,restore=null){
   if(!ED||locked())return false;if(editing&&!commitEdit())return false;const D=ED.drawer||{},isNew=!row,continuous=isNew&&D.continuous;
   keep??=new Set(D.keepDefault||[]);
   const fields=(D.fields?D.fields.map(k=>typeof k==='string'?fieldOf(k):k):ED.fields).filter(Boolean);
   const values=restore?.values||(row?clone(row):withId({...(ED.createRow?.(clone(rows))||{})}));
   const titleId=id+'-drawer-title';
   if(!drawer){drawer={portal:SEVAGO_MODAL_PORTAL.create({className:'sevago-record-dialog sevago-embedded-drawer',labelledBy:titleId,html:''}),form:null,keepCtl:null,session:null};
    const d=drawer.portal.element;let downOutside=false;
    const outsideOf=e=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
    d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!d.querySelector('[aria-expanded="true"]')){e.preventDefault();e.stopPropagation();dismiss();}},{capture:true,signal:life.signal});
    d.addEventListener('pointerdown',e=>{downOutside=e.target===d&&outsideOf(e);},{capture:true,signal:life.signal});
    d.addEventListener('click',e=>{if(e.target.closest('[data-drawer-dismiss]')||downOutside&&e.target===d&&outsideOf(e)){e.preventDefault();e.stopPropagation();downOutside=false;dismiss();}},{capture:true,signal:life.signal});}
   const d=drawer.portal.element;drawer.form?.destroy();drawer.keepCtl?.destroy();
   d.innerHTML=`<header class="dialog-header"><h2 id="${titleId}"></h2><button type="button" data-drawer-dismiss aria-label="Đóng">${SEVAGO_ICON.create({name:'close',size:16}).outerHTML}</button></header><div class="sevago-embedded-drawer-body"><div data-drawer-form></div><p class="sr-validation" data-drawer-error role="alert"></p><div class="sevago-embedded-drawer-keep" data-drawer-keep hidden></div></div><footer class="dialog-footer"><span class="sevago-embedded-drawer-status" data-drawer-status></span></footer>`;
   d.querySelector('h2').textContent=isNew?(D.title||'Thêm '+ED.itemLabel):(D.editTitle||'Cập nhật '+ED.itemLabel);
   const footer=d.querySelector('footer'),cancel=SEVAGO_RECORD.button('Hủy','');cancel.dataset.drawerDismiss='';footer.append(cancel);
   if(continuous){const more=SEVAGO_RECORD.button('Thêm & tiếp tục','',false,{shortcut:'Mod+Shift+Enter'});more.dataset.drawerContinue='';more.onclick=()=>submit(true);footer.append(more);}
   const ok=SEVAGO_RECORD.button(isNew?'Thêm vào bảng':'Cập nhật dòng','',true,{shortcut:'Mod+Enter'});ok.dataset.drawerSubmit='';ok.onclick=()=>submit(false);footer.append(ok);
   if(restore?.status)d.querySelector('[data-drawer-status]').textContent=restore.status;
   const formHost=d.querySelector('[data-drawer-form]');drawer.form=SEVAGO_FORM_FIELDS.form({element:formHost,fields,values});
   if(continuous&&D.keep?.length){const host=d.querySelector('[data-drawer-keep]');host.hidden=false;drawer.keepCtl=SEVAGO_FORM_FIELDS.create({element:host,field:{key:'keep',label:'Giữ lại cho dòng tiếp theo',type:'checkboxgroup',help:'Chỉ giữ các trường bạn chọn; trọng lượng, số lượng và mã định danh luôn nhập mới.',options:D.keep.map(k=>({value:k,label:fieldOf(k)?.label||k}))},value:[...keep],onChange:v=>{keep=new Set(v||[]);}});}
   drawer.session={row,isNew,baseline:restore?.baseline??JSON.stringify(drawer.form.getValue()),values,added:restore?.added||0};
   if(!d.open)drawer.portal.open({sourceCell:doc.activeElement});
   root.dataset.embeddedDrawer='open';
   requestAnimationFrame(()=>{const k=restore?.focusKey;const target=k&&formHost.querySelector(`[data-ff-field="${CSS.escape(k)}"] input,[data-ff-field="${CSS.escape(k)}"] textarea,[data-ff-field="${CSS.escape(k)}"] button`);if(target)target.focus();else drawer?.form?.focus?.();});
   function submit(again){
    const s=drawer.session,form=drawer.form;if(!form.validate({show:true})){d.querySelector('[data-drawer-error]').textContent='Kiểm tra các trường được đánh dấu.';return;}
    const next=computed({...s.values,...form.getValue()}),msg=rowMessage(ED.validateRow?.(next,clone(rows.filter(r=>r.id!==next.id)),{mode:s.isNew?'create':'edit'}));
    d.querySelector('[data-drawer-error]').textContent=msg;if(msg)return;
    rows=s.isNew?[...rows,next]:rows.map(r=>r.id===next.id?next:r);touched.add(next.id);commit({resetPage:false});
    if(!again){closeDrawer();focusCell(next.id,columnOrder()[0]);SEVAGO_TOAST.show(s.isNew?'Đã thêm vào bảng (chưa lưu chứng từ).':'Đã cập nhật dòng (chưa lưu chứng từ).',{type:'success',owner:root});return;}
    // Continuous: keep only the fields the user chose; identity / weight / quantity always start empty.
    const base=withId({...(ED.createRow?.(clone(rows))||{})});for(const k of keep)if(k in next)base[k]=clone(next[k]);
    const focusKey=fields.find(f=>!keep.has(f.key)&&!f.compute&&!fieldFor(f,base).readOnly)?.key;
    openDrawer(null,{values:base,added:(s.added||0)+1,status:'Đã thêm '+((s.added||0)+1)+' dòng · dòng '+rows.length+' vừa thêm.',focusKey});
   }
  }
  function closeDrawer(){if(!drawer)return;drawer.form?.destroy();drawer.keepCtl?.destroy();drawer.form=drawer.keepCtl=null;drawer.session=null;drawer.portal.close();delete root.dataset.embeddedDrawer;}
  // Outside click, Esc, X or Hủy: close at once when nothing changed; otherwise the system confirmation.
  async function dismiss(){
   if(!drawer?.session)return;const s=drawer.session,values=drawer.form.getValue();
   if(JSON.stringify(values)===s.baseline){closeDrawer();return;}
   const restore={values:{...s.values,...values},baseline:s.baseline,added:s.added,status:drawer.portal.element.querySelector('[data-drawer-status]')?.textContent||''},row=s.row;closeDrawer();
   await new Promise(r=>setTimeout(r,0));
   const leave=await ask({title:'Bỏ thay đổi chưa thêm vào bảng?',message:'Các giá trị vừa nhập trong '+(ED.drawer?.title||ED.itemLabel)+' sẽ không được thêm. Dữ liệu đã có trong bảng không thay đổi.',confirmLabel:'Bỏ thay đổi',danger:true});
   if(!leave&&!disposed)openDrawer(row,restore);
  }

  /* ---------- Bulk Import: Excel paste or CSV / TSV file → preview → only valid rows are added ---------- */
  async function openImport({text:initial=''}={}){
   if(!ED||locked()||!flag(ED.canCreate,null))return false;if(editing&&!commitEdit())return false;
   const I=ED.import||{},keys=(I.columns||ED.fields.filter(f=>!f.compute&&f.inline!==false).map(f=>f.key)),labels=keys.map(k=>fieldOf(k)?.label||k);
   let text='',preview=null,result=[],allowDup=false,area=null,dupCtl=null,fileDelimiter=null,dialogEl=null;
   const ok=await ask({title:I.title||'Nhập dữ liệu hàng loạt',confirmLabel:'Thêm dòng hợp lệ',content:'<div class="sevago-embedded-import" data-embedded-import><p class="sr-help" data-import-columns></p><div data-import-text></div><div class="sevago-embedded-import-tools" data-import-tools></div><p class="sevago-embedded-import-summary" data-import-summary aria-live="polite"></p><div class="sevago-embedded-import-preview" data-import-preview></div></div>',init(dialog){
    dialogEl=dialog;dialog.classList.add('sevago-embedded-import-dialog');
    dialog.querySelector('[data-import-columns]').textContent='Thứ tự cột: '+labels.join(' | ')+'. Dán từ Excel (Ctrl+V) hoặc chọn tệp CSV / TSV. Dòng tiêu đề được tự nhận diện. Dữ liệu lỗi hoặc trùng không được thêm tự động; dữ liệu hiện có không bị ghi đè.';
    area=SEVAGO_FORM_FIELDS.create({element:dialog.querySelector('[data-import-text]'),field:{key:'import-text',label:'Dữ liệu',type:'textarea',placeholder:labels.join('\t'),rows:5},value:'',onChange:v=>{text=v||'';fileDelimiter=null;}});
    const tools=dialog.querySelector('[data-import-tools]'),file=doc.createElement('input');file.type='file';file.accept='.csv,.tsv,.txt,text/csv,text/plain';file.hidden=true;file.dataset.importFile='';
    const pick=SEVAGO_RECORD.button('Chọn tệp CSV / TSV','upload');pick.onclick=()=>file.click();
    const check=SEVAGO_RECORD.button('Xem trước','eye');check.dataset.importPreview='';check.onclick=()=>run();
    file.onchange=async()=>{const f=file.files?.[0];if(!f)return;if(/\.xlsx?$/i.test(f.name)){summary('Tệp Excel (.xlsx) chưa được Shared Import hỗ trợ: mở tệp, chọn vùng dữ liệu và dán (Ctrl+V), hoặc lưu thành CSV.','bad');return;}const raw=await f.text(),first=raw.split(/\r?\n/)[0];area.setValue(raw);text=raw;fileDelimiter=raw.includes('\t')?'\t':first.includes(';')?';':',';run();};
    const dupHost=el('div');dupCtl=SEVAGO_FORM_FIELDS.create({element:dupHost,field:{key:'import-dup',label:'Thêm cả dòng trùng (thành dòng mới, không ghi đè)',type:'checkbox'},value:false,onChange:v=>{allowDup=Boolean(v);sync();}});
    tools.append(pick,check,file,dupHost);
    if(initial){area.setValue(initial);text=initial;queueMicrotask(run);}
    const confirm=dialog.querySelector('[data-record-confirm]'),accept=confirm.onclick;confirm.disabled=true;
    confirm.onclick=()=>{if(!result.some(take))return;accept();};
    function summary(t,kind=''){const s=dialog.querySelector('[data-import-summary]');s.textContent=t;s.dataset.kind=kind;}
    function sync(){const n=result.filter(take).length;confirm.disabled=!n;confirm.textContent=n?'Thêm '+n+' dòng':'Thêm dòng hợp lệ';}
    async function run(){result=analyse(text,keys,fileDelimiter||undefined);const valid=result.filter(r=>r.status==='valid').length,bad=result.filter(r=>r.status==='error').length,dup=result.filter(r=>r.status==='duplicate').length;
     summary(result.length?valid+' hợp lệ · '+bad+' lỗi · '+dup+' trùng · tổng '+result.length+' dòng.':'Không có dữ liệu để xem trước.',bad?'bad':'');sync();
     const data=result.map((r,i)=>({id:'imp-'+i,line:r.line,status:r.status,...Object.fromEntries(keys.map(k=>[k,r.display[k]])),errors:r.errors.join(' ')}));
     if(preview){preview.setRows(data);return;}
     preview=await create(dialog.querySelector('[data-import-preview]'),{id:id+'-import-preview',storageKey:'sevago-embedded-import-'+id+'-v1',primaryKey:'line',data,schema:[{key:'line',label:'Dòng',type:'number',width:72,numberFormat:{semanticType:'quantity'}},{key:'status',label:'Kết quả',type:'select',width:120,options:[{value:'valid',label:'Hợp lệ'},{value:'error',label:'Lỗi'},{value:'duplicate',label:'Trùng'}],tag:{colorMap:{valid:'green',error:'red',duplicate:'amber'}}},...keys.map((k,i)=>({key:k,label:labels[i],type:'text',width:150})),{key:'errors',label:'Lỗi theo cột',type:'longtext',width:320}],embedded:{count:false,pagination:false,maxHeight:300}});}
   }});
   dialogEl?.classList.remove('sevago-embedded-import-dialog');area?.destroy();dupCtl?.destroy();preview?.destroy();
   if(!ok)return false;const take_=result.filter(take);if(!take_.length)return false;
   rows=[...rows,...take_.map(r=>r.row)];take_.forEach(r=>touched.add(r.row.id));commit({resetPage:false});
   SEVAGO_TOAST.show('Đã thêm '+take_.length+' dòng từ Import (chưa lưu chứng từ). '+(result.length-take_.length)+' dòng không thêm.',{type:'success',owner:root});lastImport={added:take_.length,total:result.length};return true;
   function take(r){return r.status==='valid'||allowDup&&r.status==='duplicate';}
  }
  let lastImport=null;
  function analyse(text,keys,delimiter){
   let grid=parseTable(text,delimiter);const labels=keys.map(k=>fold(fieldOf(k)?.label||k));
   if(grid.length&&grid[0].every((c,i)=>!c.trim()||fold(c)===labels[i]||fold(c)===fold(keys[i])))grid=grid.slice(1);
   const accepted=[],dupKey=ED.duplicateKey;
   return grid.map((cells,i)=>{const display={},errs=[];let row=withId({...(ED.createRow?.(clone(rows))||{})});
    keys.forEach((k,j)=>{const raw=cells[j]??'',f=fieldOf(k);display[k]=raw;if(!f)return;const p=parseValue(fieldFor(f,row),raw);if(p.error)errs.push(f.label+': '+p.error);else row[k]=p.value;});
    if(ED.import?.toRow){const r=ED.import.toRow(row,{cells,keys});if(r?.error)errs.push(r.error);else if(r)row={...row,...r};}
    row=computed(row);
    if(!errs.length)for(const f of ED.fields){if(f.compute)continue;const m=SEVAGO_FORM_FIELDS.validate(fieldFor(f,row),row[f.key]);if(m)errs.push(f.label+': '+m);}
    // Duplicates are reported by duplicateKey (status “Trùng”), so the row rule does not see same-key rows.
    const peers=[...rows,...accepted].filter(r=>!dupKey||dupKey(r)!==dupKey(row)),rm=!errs.length&&ED.validateRow?.(row,clone(peers),{mode:'import'});if(rm)errs.push(typeof rm==='string'?rm:Object.entries(rm).map(([k,v])=>(fieldOf(k)?.label||k)+': '+v).join(' '));
    let status=errs.length?'error':'valid';
    if(status==='valid'&&dupKey){const k=dupKey(row),inTable=rows.findIndex(r=>dupKey(r)===k),inFile=accepted.findIndex(r=>dupKey(r)===k);if(inTable>=0||inFile>=0){status='duplicate';errs.push(inTable>=0?'Trùng dòng '+(inTable+1)+' trong bảng.':'Trùng một dòng phía trên trong tệp.');}}
    if(status!=='error')accepted.push(row);return {line:i+1,status,errors:errs,row,display};});
  }

  // Disabled: visible but not interactive (parent form disabled / pending save); Read-only keeps navigation, copy and preview.
  function setDisabled(value){disabled=Boolean(value);cancelEdit();root.dataset.embeddedDisabled=String(disabled);iframe.inert=disabled;iframe.setAttribute('aria-disabled',String(disabled));api.setRowActions(rowActions);renderActions();}
  const unload=e=>{if(ED&&isDirty()&&E.warnUnsaved!==false){e.preventDefault();e.returnValue='';}};doc.defaultView.addEventListener('beforeunload',unload,{signal:life.signal});
  const controller=Object.freeze({id,element:root,iframe,api,getRows:()=>clone(rows),
   setRows(next,{dirty=false}={}){cancelEdit();rows=(clone(next)||[]).map(withId);if(!dirty){baseline=JSON.stringify(rows);touched.clear();}api.setData(clone(rows));if(errors.length||touched.size)validate({all:false});root.dataset.embeddedDirty=String(isDirty());schedule();},
   setState,setReadOnly,setDisabled,validate,refit:()=>{height=0;fit();},addRow,editRow,
   isDirty,markSaved(){commitEdit();baseline=JSON.stringify(rows);root.dataset.embeddedDirty='false';},
   getErrors:()=>({messages:[...errors],cells:Object.fromEntries([...cellErrors].map(([k,v])=>[k.replace('\u0000',':'),v])),rows:Object.fromEntries(rowErrors)}),
   editCell:(rid,key,o)=>openCell(rid,key,o),commitEdit,cancelEdit,pasteText,openDrawer:rid=>openDrawer(rid==null?null:find(rid)),openImport:o=>openImport(o),lookupAdd,
   snapshot:()=>({id,mode:'embedded',state,readOnly,disabled,rows:rows.length,height,maxHeight,footer:frame.body.dataset.embeddedFooter==='on',toolbar:toolbarOn,errors:[...errors],actions:[...root.querySelectorAll('[data-embedded-action]'),...(target?actionsEl.querySelectorAll('[data-embedded-action]'):[])].filter(b=>!b.closest('[hidden]')).map(b=>b.dataset.embeddedAction),
    context:CONTEXT,features:{selection:SELECTION,search:searchOn,headerMenu:Boolean(headerMenu),pagination:E.pagination===false?false:E.pagination,toolbar:toolbarOn},emptyKind:frame.body.dataset.embeddedEmpty||'',entryMode:ENTRY,inline:INLINE,rowEditor:ROW_EDITOR,dirty:ED?isDirty():false,editing:editing?{id:editing.id,key:editing.key}:null,drawerOpen:Boolean(drawer?.session),invalidCells:cellErrors.size,lastPaste,lastImport,table:api.snapshot()}),
   destroy(){if(disposed)return;disposed=true;cancelAnimationFrame(raf);closeEditor();life.abort();resize.disconnect();mutation.disconnect();outer.disconnect();frame.removeEventListener('sevago:grid-geometry',schedule);lookupCtl?.destroy();qtyCtl?.destroy();if(drawer){drawer.form?.destroy();drawer.keepCtl?.destroy();drawer.portal.close(true);drawer.portal.element.remove();drawer=null;}dialogs?.destroy();created.destroy();countEl?.remove();if(target)actionsEl.remove();root.remove();}});
  root.dataset.embeddedState='normal';root.dataset.embeddedReadonly=String(readOnly);root.dataset.embeddedDirty='false';if(disabled)setDisabled(true);
  renderActions();if(E.state&&E.state!=='normal')setState(E.state);fit();schedule();
  return controller;
 }
 return Object.freeze({version:'1.1',mode:'embedded',entryModes:Object.freeze([...ENTRY_MODES]),create,parseTable,parseValue,defaults:Object.freeze({pageSizes:DEFAULT_PAGES,stateBody:STATE_BODY,maxHeightWithoutPagination:560})});
})();
