/* Shared Form Fields: one Field Wrapper, one control per interaction, configuration per data type.
   Existing Popover, Date, Number, Person, Attachment, Barcode, Scope and Editable Lines stay the owners. */
window.SEVAGO_FORM_FIELDS=(()=>{
 'use strict';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fold=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLocaleLowerCase('vi');
 const icon=(name,size=16,className='')=>SEVAGO_ICON.create({name,size,className}),svg=(...a)=>icon(...a).outerHTML;
 const NUM=SEVAGO_NUMBER,DATE=SEVAGO_DATE_FILTER,PERSON=SEVAGO_PERSON;let sequence=0;
 const el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;if(tag==='button')n.type='button';return n;};
 const iconButton=(name,label,className='ff-icon-button')=>{const b=el('button',className);b.append(icon(name));b.setAttribute('aria-label',label);b.title=label;return b;};
 // A field may live in the application or in an isolated Table / page frame: popups follow its own document.
 const docOf=n=>n.ownerDocument,winOf=n=>docOf(n).defaultView||window,focused=n=>docOf(n).activeElement===n,layer=n=>n.closest('dialog[open],.popover,.bag-scope-popover,[data-ff-layer]')||docOf(n).body;
 const blank=v=>v==null||v===''||typeof v==='string'&&!v.trim()||Array.isArray(v)&&(!v.length||v.every(x=>x==null||x===''));

 // Type -> shared control + presentation defaults. A new label or data source is configuration, not a new type.
 const TYPES=Object.freeze({
  text:['text'],textarea:['textarea'],password:['text',{mode:'password'}],email:['text',{mode:'email',prefixIcon:'mail'}],phone:['text',{mode:'phone',prefixIcon:'phone'}],search:['text',{mode:'search',prefixIcon:'search'}],code:['text',{mode:'code'}],richtext:['richtext'],
  integer:['number',{numberFormat:{preset:'INTEGER'}}],decimal:['number',{numberFormat:{decimalPlaces:2}}],currency:['number',{numberFormat:{preset:'CURRENCY_VND'}}],percentage:['number',{numberFormat:{preset:'PERCENTAGE',percentageScale:'percent'}}],quantity:['number',{numberFormat:{semanticType:'quantity'},valueType:'number',stepper:true,min:0}],weight:['number',{numberFormat:{preset:'WEIGHT',unit:'g'}}],goldweight:['number',{numberFormat:{semanticType:'goldWeight'}}],goldpurity:['number',{numberFormat:{semanticType:'goldPurity',percentageScale:'percent'}}],customnumber:['number',{numberFormat:{semanticType:'customNumber'}}],numberrange:['numberrange',{numberFormat:{decimalPlaces:2}}],
  select:['picker'],multiselect:['picker',{multiple:true}],searchselect:['picker',{searchable:true}],treeselect:['picker',{tree:true,searchable:true}],cascader:['cascader'],radio:['choice'],checkboxgroup:['choice',{multiple:true}],checkbox:['toggle'],switch:['toggle',{role:'switch'}],
  date:['date'],daterange:['daterange'],time:['time'],datetime:['datetime'],month:['period'],year:['period',{unitOf:'year'}],duration:['duration'],
  record:['picker',{searchable:true,prefixIcon:'link'}],person:['picker',{searchable:true,person:true}],persons:['picker',{searchable:true,person:true,multiple:true}],peoplepicker:['picker',{multiple:true,person:true,dialog:'user'}],entitypicker:['picker',{multiple:true,dialog:'entity'}],department:['picker',{tree:true,searchable:true}],product:['picker',{searchable:true,media:true}],bag:['picker',{searchable:true,prefixIcon:'bag'}],scope:['scope'],
  file:['upload',{maxFiles:1}],files:['upload',{maxFiles:8}],image:['upload',{images:true,maxFiles:1}],images:['upload',{images:true,maxFiles:8}],camera:['upload',{images:true,camera:true,maxFiles:4}],attachment:['upload',{summary:true,maxFiles:8}],
  barcode:['text',{mode:'symbol',symbology:'code128',prefixIcon:'barcode'}],qrcode:['text',{mode:'symbol',symbology:'qrcode',prefixIcon:'grid'}],color:['color'],autocode:['computed',{prefixIcon:'lock',copy:true}],calculated:['computed',{formula:true}],unit:['unit',{numberFormat:{decimalPlaces:2}}],signature:['signature'],
  inputgroup:['group'],multivalue:['multivalue'],repeatable:['repeatable'],table:['table'],fieldset:['fieldset']
 });
 const composite=new Set(['repeatable','table','fieldset']);

 /* ---------- Overflow: one tooltip, one +N rule, one compact path ---------- */
 let openTip=null;
 function overflowTip({host,text,truncated,signal,touch=()=>true,at=()=>host,className=''}){
  let node=null,timer=0;
  const hide=()=>{clearTimeout(timer);node?.remove();node=null;if(openTip===hide)openTip=null;};
  function show(){clearTimeout(timer);if(node||!at()?.isConnected||host.querySelector('[aria-expanded=true]')||!truncated())return;const value=text();if(!value)return;openTip?.();openTip=hide;
   node=el('div','ff-tip '+className,value);node.setAttribute('role','tooltip');layer(host).append(node);const {innerWidth,innerHeight}=winOf(host),r=at().getBoundingClientRect(),b=node.getBoundingClientRect();
   node.style.left=Math.max(8,Math.min(r.left,innerWidth-b.width-8))+'px';node.style.top=(r.top-b.height-4>=8?r.top-b.height-4:Math.min(r.bottom+4,innerHeight-b.height-8))+'px';
   node.addEventListener('pointerenter',()=>clearTimeout(timer));node.addEventListener('pointerleave',later);}
  const soon=()=>{clearTimeout(timer);timer=setTimeout(show,350);},later=()=>{clearTimeout(timer);timer=setTimeout(hide,150);};
  host.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')soon();},{signal});host.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')later();},{signal});
  host.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))soon();},{signal});host.addEventListener('focusout',hide,{signal});
  host.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&touch())soon();},{signal});host.addEventListener('input',hide,{signal});
  host.addEventListener('keydown',e=>{if(e.key==='Escape'&&node){e.stopPropagation();e.preventDefault();}hide();},{signal});
  docOf(host).addEventListener('scroll',e=>{if(node&&!node.contains(e.target))hide();},{capture:true,passive:true,signal});docOf(host).addEventListener('pointerdown',e=>{if(!host.contains(e.target)&&!node?.contains(e.target))hide();},{capture:true,signal});winOf(host).addEventListener('resize',hide,{signal});
  // A shortened value still copies in full. Native inputs and real text selections copy themselves.
  if(!className)host.addEventListener('copy',e=>{if(e.target.closest?.('input,textarea,[contenteditable=true]')||!host.ownerDocument.getSelection().isCollapsed)return;const value=text();if(!value)return;e.clipboardData.setData('text/plain',value);e.preventDefault();},{signal});
  signal.addEventListener('abort',hide);return {hide,soon};
 }
 // Options stay on one line; a cut one shows its full text on hover, touch or keyboard.
 function optionTips(host,signal,selector,text){let row=null;const cut=()=>row&&[...row.querySelectorAll('.clip')].some(clipped);
  const set=r=>{if(r===row)return;tip.hide();row=r;if(r)tip.soon();},tip=overflowTip({host,signal,className:'ff-option-tip',at:()=>row,truncated:cut,text:()=>text(row)});
  for(const name of ['pointermove','pointerdown','focusin'])host.addEventListener(name,e=>{const r=e.target.closest(selector);if(r)set(r);},{signal});return set;}
 const clipped=n=>Boolean(n)&&n.scrollWidth>n.clientWidth+1;
 // Same rule as the Table Multi-tag Cell: whole chips first, then +N; a single long chip is shortened.
 function fitChips(host){
  const chips=[...host.querySelectorAll(':scope>.cell-chip')],badge=host.querySelector(':scope>.tag-count');if(!badge)return;
  for(const c of chips){c.hidden=false;c.style.width='';}badge.hidden=true;const width=host.clientWidth;if(!width||!chips.length)return;
  const gap=parseFloat(getComputedStyle(host).columnGap)||0,sizes=chips.map(c=>c.getBoundingClientRect().width),total=chips.length,sum=n=>sizes.slice(0,n).reduce((a,b)=>a+b,0)+Math.max(0,n-1)*gap;
  const badgeWidth=n=>{if(!n)return 0;badge.hidden=false;badge.textContent='+'+n;return badge.getBoundingClientRect().width+gap;};
  let visible=total;while(visible>0&&sum(visible)+badgeWidth(total-visible)>width)visible--;
  let limit=0;if(!visible){limit=width-badgeWidth(total-1);visible=limit>=40?1:0;}
  chips.forEach((c,i)=>{c.hidden=i>=visible;if(i===0&&limit&&visible)c.style.width=limit+'px';});
  const hidden=total-visible;badge.hidden=!hidden;badge.textContent=hidden?'+'+hidden:'';host.dataset.hiddenTags=String(hidden);host.dataset.truncated=String(Boolean(hidden||limit));
 }
 const chips=(labels,extra='')=>`<span class="ff-chips multi-tags">${labels.map(l=>`<span class="cell-chip clip">${esc(l)}</span>`).join('')}<span class="tag-count" hidden></span>${extra}</span>`;
 // Full path -> drop middle levels one by one -> parent dropped -> last level with ellipsis.
 function pathCandidates(parts){const n=parts.length,sep=' / ',out=[parts.join(sep)];if(n>2)for(let keep=n-2;keep>=1;keep--)out.push([parts[0],'…',...parts.slice(n-keep)].join(sep));if(n>1)out.push(['…',parts[n-1]].join(sep));return [...new Set(out)];}
 function fitPath(node,parts){let full=true;for(const text of pathCandidates(parts)){node.textContent=text;if(!clipped(node)){node.dataset.truncated=String(!full);return;}full=false;}node.textContent=parts.at(-1);node.dataset.truncated='true';}
 function fileName(name){const at=name.lastIndexOf('.'),cut=at>0&&name.length-at<=8?at:name.length;return `<span class="ff-file-name" title="${esc(name)}"><span class="clip">${esc(name.slice(0,cut))}</span><span>${esc(name.slice(cut))}</span></span>`;}

 /* ---------- Values ---------- */
 const numberConfig=f=>({type:'number',numberFormat:f.numberFormat});
 const numeric=text=>{const p=NUM.parse(text);if(p.state!=='valid')return null;const n=Number(p.canonical);return NUM.parse(n).canonical===p.canonical?n:p.canonical;};// exact string when a JS number cannot hold it
 // STD-NUM-001: one validator (SEVAGO_NUMBER.validate). Field limits override the preset; required is checked by the form.
 const numberSchema=f=>({type:'number',numberFormat:f.numberFormat,min:f.min,max:f.max,allowNegative:f.allowNegative});
 function numberError(f,v){const r=NUM.validate(v,numberSchema(f));return r.valid?'':r.message;}
 // Semantic presets keep the exact canonical decimal string; legacy fields keep their Number value (exact string only when a Number cannot hold it).
 // STD-NUM-001 strict input (draft kept, nothing emitted) applies only to fields with a numeric semantic type.
 const strictNumber=f=>{try{return Boolean(NUM.resolve(numberConfig(f)).semantic);}catch{return false;}};
 const exactValue=f=>f.valueType==='string'||f.valueType!=='number'&&Boolean(NUM.resolve(numberConfig(f)).semantic);
 const options=f=>(f.options||[]).map(o=>typeof o==='object'?{...o,value:String(o.value??o.id),label:o.label??(o.person?PERSON.format(o.person):o.name??String(o.value??o.id))}:{value:String(o),label:String(o)});
 function flatten(items,parents=[],out=[]){for(const o of items){const path=[...parents,o.label];out.push({...o,value:String(o.value),path,depth:parents.length,branch:Boolean(o.children?.length)});if(o.children)flatten(o.children,path,out);}return out;}
 const typeOf=f=>f.type||'text',spec=f=>{const t=TYPES[typeOf(f)];if(!t)throw Error('Form Field Type chưa hỗ trợ: '+f.type);return t;};
 const resolve=f=>({...spec(f)[1],...f,control:spec(f)[0]});
 function isEmpty(f,v){const k=resolve(f);if(k.control==='unit')return blank(v?.value);if(k.control==='toggle')return v!==true;if(k.control==='scope')return !v||!Object.values(v).some(Boolean);if(k.control==='group')return !v||f.fields.every(x=>isEmpty(x,v[x.key]));return blank(v);}
 function validate(field,v){
  const f=resolve(field);if(f.disabled||f.readOnly||f.control==='computed')return '';
  if(isEmpty(f,v))return f.required?f.control==='toggle'?'Cần chọn mục này.':'Trường này là bắt buộc.':'';
  if(f.control==='number'){const e=numberError(f,v);if(e)return e;}
  if(f.control==='unit'){const e=numberError(f,v.value);if(e)return e;}
  if(f.control==='numberrange'){if(blank(v[0])||blank(v[1]))return 'Nhập đủ hai giá trị Từ và Đến.';const e=numberError(f,v[0])||numberError(f,v[1]);if(e)return e;if(NUM.compare(v[0],v[1])>0)return 'Giá trị Từ phải nhỏ hơn hoặc bằng Đến.';}
  if(f.control==='date'&&!DATE.valid(v))return 'Ngày không hợp lệ.';
  if(f.control==='daterange'){if(!DATE.valid(v[0])||!DATE.valid(v[1]))return 'Chọn đủ Từ ngày và Đến ngày.';if(v[0]>v[1])return 'Từ ngày phải nhỏ hơn hoặc bằng Đến ngày.';}
  if(f.control==='datetime'&&!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v))return 'Chọn đủ ngày và giờ.';
  if(f.mode==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))return 'Nhập email đúng dạng ten@congty.vn.';
  if(f.mode==='phone'&&!/^(?:0\d{9}|\+\d{8,15})$/.test(v))return 'Nhập 10 số bắt đầu bằng 0, hoặc số quốc tế có dấu +.';
  if(f.mode==='symbol')try{SEVAGO_BARCODE_PREVIEW.generate(String(v),{format:f.symbology});}catch(e){return e.message;}
  if(f.control==='color'&&!/^#[0-9A-F]{6}$/.test(v))return 'Nhập mã màu dạng #RRGGBB.';
  if(f.minLength&&String(v).length<f.minLength)return 'Tối thiểu '+f.minLength+' ký tự.';
  if(f.maxLength&&typeof v==='string'&&(f.control==='richtext'?plain(v):v).length>f.maxLength)return 'Tối đa '+f.maxLength+' ký tự.';
  if(f.maxItems&&Array.isArray(v)&&v.length>f.maxItems)return 'Tối đa '+f.maxItems+' giá trị.';
  if(f.pattern&&!new RegExp(f.pattern).test(v))return f.patternMessage||'Giá trị không đúng định dạng.';
  return '';
 }
 const RICH=new Set(['B','STRONG','I','EM','U','UL','OL','LI','P','DIV','BR']);
 function clean(html){const doc=new DOMParser().parseFromString(String(html??''),'text/html');for(const n of [...doc.body.querySelectorAll('*')].reverse()){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|SVG|MATH|TEMPLATE)$/i.test(n.tagName))n.remove();else if(!RICH.has(n.tagName))n.replaceWith(...n.childNodes);else for(const a of [...n.attributes])n.removeAttribute(a.name);}return doc.body.textContent.trim()?doc.body.innerHTML:'';}
 const plain=html=>new DOMParser().parseFromString(String(html??''),'text/html').body.textContent;

 /* ---------- Control parts ---------- */
 // Every popup of a field lines up with this box, not with the trigger inside it.
 function controlBox(className=''){const b=el('div',('ff-control '+className).trim());b.dataset.popoverReference='';return b;}
 function box(c,{prefix=true,suffix=true}={}){const b=controlBox();c.root.append(b);if(prefix&&c.f.prefixIcon)b.append(icon(c.f.prefixIcon,16,'ff-lead'));if(prefix&&c.f.prefix)b.append(el('span','ff-affix',c.f.prefix));b.finish=()=>{if(suffix&&c.f.suffix)b.append(el('span','ff-affix ff-suffix',c.f.suffix));};return b;}
 function bind(c,node,{id=c.id,label}={}){node.id=id;node.setAttribute('aria-describedby',c.describe);if(label||c.f.ariaLabel)node.setAttribute('aria-label',label||c.f.ariaLabel);else if(node.tagName!=='INPUT'&&node.tagName!=='TEXTAREA')node.setAttribute('aria-labelledby',c.labelId+' '+id);if(c.f.required||c.f.ariaRequired)node.setAttribute('aria-required','true');
  // Locked controls stay focusable so long content can still be read by keyboard and touch.
  if(c.f.disabled)node.setAttribute('aria-disabled','true');if(c.locked&&'readOnly'in node)node.readOnly=true;c.inputs.push(node);return node;}
 function clearButton(c,has,run){if(c.locked||c.f.clearable===false)return null;const b=iconButton('close','Xóa '+(c.f.label||'giá trị'),'ff-icon-button ff-clear');b.hidden=!has();b.onclick=e=>{e.stopPropagation();run();};b.sync=()=>b.hidden=!has();return b;}
 function panel(c,anchor,{width=0,matchWidth=!width,label,className='',onClose,owner=anchor}){
  c.closePanel?.();const p=el('section','ff-panel '+className);p.setAttribute('role','dialog');p.setAttribute('aria-label',label);layer(anchor).append(p);let floating;
  // A popup inside a Table dialog must not look like an edit of that dialog.
  for(const name of ['input','change'])p.addEventListener(name,e=>e.stopPropagation());
  const close=(focus=false)=>{if(c.closePanel!==close)return;c.closePanel=null;floating?.destroy();p.remove();onClose?.();if(focus&&anchor.isConnected)anchor.focus({preventScroll:true});};c.closePanel=close;openTip?.();
  p.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}});
  // Leaving the panel by Tab continues from the field that opened it.
  p.addEventListener('keydown',e=>{if(e.key!=='Tab')return;const nodes=[...p.querySelectorAll('input,button:not(:disabled),[tabindex="0"]')].filter(n=>n.getClientRects().length&&n.tabIndex>=0),edge=e.shiftKey?nodes[0]:nodes.at(-1),now=docOf(p).activeElement;if(!nodes.length||now===edge||!nodes.includes(now)){e.preventDefault();close(true);}});
  return {element:p,close,mount(){floating=SEVAGO_FLOATING_POPOVER.mount({element:p,anchor,reference:owner,width,matchWidth,kind:'form-field',owns:t=>owner.contains(t),close:()=>close()});},update:()=>floating?.update()};
 }

 /* ---------- Controls ---------- */
 function textControl(c){
  const {f}=c,b=box(c),input=bind(c,el('input','ff-input'));let shown=false;
  input.type=f.mode==='password'?'password':f.mode==='email'?'email':f.mode==='phone'?'tel':'text';if(f.mode==='email')input.setAttribute('inputmode','email');input.autocomplete=f.autocomplete||(f.mode==='password'?'new-password':'off');input.placeholder=f.placeholder||'';if(f.mode==='code'||f.mode==='symbol'){input.classList.add('ff-mono');input.spellcheck=false;}
  const pretty=v=>f.mode==='phone'&&/^0\d{9}$/.test(v)?v.replace(/(\d{4})(\d{3})(\d{3})/,'$1 $2 $3'):String(v??'');
  const parse=v=>f.mode==='phone'?v.replace(/[\s.()-]/g,''):f.mode==='code'?v.trim().toLocaleUpperCase('en'):v;
  input.value=pretty(c.value);b.append(input);
  const clear=clearButton(c,()=>Boolean(input.value),()=>{input.value='';c.commit('');sync();input.focus();});if(clear)b.append(clear);
  if(f.maxLength&&!c.locked){const n=el('span','ff-count');n.setAttribute('aria-hidden','true');b.append(n);}
  if(f.mode==='password'&&!f.disabled){const eye=iconButton('eye','Hiện mật khẩu');eye.setAttribute('aria-pressed','false');eye.onclick=()=>{shown=!shown;input.type=shown?'text':'password';eye.replaceChildren(icon(shown?'visibilityOff':'eye'));eye.setAttribute('aria-pressed',shown);eye.title=shown?'Ẩn mật khẩu':'Hiện mật khẩu';eye.setAttribute('aria-label',eye.title);};b.append(eye);}
  if(f.mode==='code')b.append(copyButton(c,()=>c.value));
  if(f.mode==='symbol'){const view=iconButton('external','Xem mã');view.onclick=()=>SEVAGO_BARCODE_PREVIEW.open({value:c.value,fieldLabel:f.label,config:{format:f.symbology},sourceCell:view});view.dataset.symbol='';b.append(view);}
  b.finish();
  function sync(){clear?.sync();const n=b.querySelector('.ff-count');if(n)n.textContent=input.value.length+'/'+f.maxLength;const s=b.querySelector('[data-symbol]');if(s)s.disabled=blank(c.value);}
  input.addEventListener('input',()=>{c.commit(parse(input.value));sync();});
  input.addEventListener('blur',()=>{if(!c.locked)input.value=pretty(c.value);input.scrollLeft=0;c.touch();});
  if(f.mode==='symbol')input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();c.touch();}});// keyboard-wedge scanners end with Enter
  sync();overflowTip({host:b,signal:c.signal,truncated:()=>f.mode!=='password'&&(clipped(input)||[...b.querySelectorAll('.ff-affix')].some(clipped)),text:()=>(f.prefix||'')+input.value+(f.suffix||'')});return {focus:()=>input.focus()};
 }
 function copyButton(c,value){const b=iconButton('copy','Sao chép');b.onclick=async()=>{if(blank(value()))return;try{await navigator.clipboard.writeText(String(value()));SEVAGO_TOAST.show('Đã sao chép '+(c.f.label||'giá trị')+'.',{type:'success'});}catch{SEVAGO_TOAST.show('Trình duyệt chặn sao chép. Chọn giá trị và nhấn Ctrl/Cmd+C.',{type:'error'});}};return b;}
 // Textarea options (2026-12-29, additive): autoResize grows with the content (up to maxHeight, default 240px, then scrolls);
 // plain = no own border / padding / resize handle, for a composite container that owns the border (Comment Composer);
 // counter:false hides the built-in counter when the container shows it elsewhere (maxLength is still enforced).
 function textareaControl(c){const {f}=c,t=bind(c,el('textarea','ff-textarea'));t.rows=f.rows||3;t.placeholder=f.placeholder||'';t.value=c.value??'';if(f.plain)t.classList.add('ff-textarea-plain');if(f.autoResize)t.classList.add('ff-textarea-auto');c.root.append(t);let n=null;if(f.maxLength&&f.counter!==false){n=el('span','ff-count ff-count-below');c.root.append(n);}
  const fit=()=>{if(!f.autoResize||!t.isConnected)return;const max=Number(f.maxHeight)||240;t.style.height='auto';const h=Math.min(t.scrollHeight,max);t.style.height=h+'px';t.style.overflowY=t.scrollHeight>max?'auto':'hidden';};
  const sync=()=>{if(n)n.textContent=t.value.length+'/'+f.maxLength;fit();};t.oninput=()=>{c.commit(t.value);sync();};t.onblur=c.touch;sync();if(f.autoResize)requestAnimationFrame(fit);return {focus:()=>t.focus(),element:t,fit};}
 function richControl(c){
  const {f}=c,wrap=el('div','ff-rich'),bar=el('div','ff-rich-bar'),body=bind(c,el('div','ff-rich-body'));bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Định dạng văn bản');body.setAttribute('role','textbox');body.setAttribute('aria-multiline','true');body.contentEditable=String(!c.locked);body.tabIndex=0;body.dataset.placeholder=f.placeholder||'Nhập nội dung…';body.innerHTML=clean(c.value);
  if(c.locked)body.setAttribute('aria-readonly','true');
  for(const [command,label,text]of [['bold','Đậm','B'],['italic','Nghiêng','I'],['underline','Gạch chân','U'],['insertUnorderedList','Danh sách dấu chấm','• —'],['insertOrderedList','Danh sách đánh số','1. —']]){const b=el('button','ff-rich-tool ff-rich-'+command,text);b.title=label;b.setAttribute('aria-label',label);b.dataset.command=command;b.disabled=c.locked;b.onmousedown=e=>e.preventDefault();b.onclick=()=>{body.focus();document.execCommand(command);save();mark();};bar.append(b);}
  const save=()=>c.commit(clean(body.innerHTML)),mark=()=>{for(const b of bar.children)b.setAttribute('aria-pressed',String(document.activeElement===body&&document.queryCommandState(b.dataset.command)));};
  body.oninput=save;body.onkeyup=body.onmouseup=mark;body.onblur=()=>{c.touch();mark();};body.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'));});body.addEventListener('drop',e=>e.preventDefault());mark();
  wrap.append(bar,body);c.root.append(wrap);return {focus:()=>body.focus()};
 }

 // Numbers are never clipped: when digits do not fit, "####" replaces them and the full value is printed below.
 function numberInput(c,b,{value,onValue,id,label}){
  const {f}=c,cfg=numberConfig(f),input=bind(c,el('input','ff-input ff-number'),{id,label}),mask=el('span','ff-number-mask','####'),unit=NUM.resolve(cfg);let current=value,bad=false;
  mask.setAttribute('aria-hidden','true');mask.hidden=true;input.inputMode=unit.decimalPlaces?'decimal':'numeric';input.autocomplete='off';input.placeholder=f.placeholder||'';
  const show=()=>{const d=NUM.details(current,cfg);if(d.state==='valid'){const p=NUM.parse(current);input.value=p.scale>unit.decimalPlaces?p.canonical:d.number;}else if(!bad)input.value='';};
  input.onfocus=()=>{if(c.locked)return;mask.hidden=true;b.classList.remove('is-number-overflow');if(!bad&&!blank(current))input.value=NUM.parse(current).canonical??String(current);input.select();};
  // Strict parse. A draft that breaks precision or the negative rule stays in the field with its error; nothing new is emitted.
  input.oninput=()=>{if(!strictNumber(f)){const p=NUM.parseDisplay(input.value,cfg);bad=p.state==='invalid';delete input.dataset.ffDraft;current=p.state==='valid'?numeric(p.canonical):null;onValue(current,bad);return;}const p=NUM.parseInput(input.value,cfg);let draft=null;if(p.state==='valid'){const r=NUM.validate(p.canonical,numberSchema(f));if(!r.valid&&(r.code==='precision'||r.code==='negative'))draft=r.message;}
   bad=p.state==='invalid'?true:draft||false;if(bad)input.dataset.ffDraft=bad===true?NUM.validate('x',numberSchema(f)).message:bad;else delete input.dataset.ffDraft;current=p.state==='valid'&&!draft?(exactValue(f)?p.canonical:numeric(p.canonical)):null;onValue(current,bad);};
  input.onblur=()=>{if(!c.locked){show();c.fit();}c.touch();};
  input.onkeydown=e=>{if(c.locked||!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();step(e.key==='ArrowUp'?1:-1);};
  // Decimal-safe step (no float); clamps to min / max and to 0 when negatives are not allowed.
  function step(n){delete input.dataset.ffDraft;const s=NUM.schema(numberSchema(f)),by=String(f.step??s.step??1),base=NUM.parse(current).state==='valid'?current:'0';let next=NUM.calc.add(base,NUM.calc.mul(n,by));
   const low=s.min!=null?s.min:s.allowNegative===false?'0':null;if(low!=null&&NUM.compare(next,low)<0)next=NUM.parse(low).canonical;if(s.max!=null&&NUM.compare(next,s.max)>0)next=NUM.parse(s.max).canonical;
   bad=false;current=exactValue(f)?next:numeric(next);input.value=focused(input)?NUM.parse(next).canonical:NUM.details(next,cfg).number;onValue(current,false);}
  show();const slot=el('span','ff-number-slot');slot.append(input,mask);b.append(slot);
  return {input,step,bad:()=>bad,text:()=>blank(current)?'':NUM.parse(current).scale>unit.decimalPlaces?NUM.parse(current).canonical+(unit.unit?' '+unit.unit:''):NUM.format(current,cfg),fit(){if(focused(input)&&!c.locked)return false;const over=clipped(input);mask.hidden=!over;b.classList.toggle('is-number-overflow',over);return over;}};
 }
 function fullNumber(c,parts){const line=el('p','ff-full-value');line.hidden=true;c.root.append(line);return ()=>{const over=[parts.map(p=>p.fit()).some(Boolean),[...c.root.querySelectorAll('.ff-affix')].some(clipped)].some(Boolean);line.hidden=!over;line.textContent=over?'Giá trị đầy đủ: '+parts.map(p=>p.text()).join(' – '):'';};}
 function numberControl(c){
  const {f}=c,unit=NUM.resolve(numberConfig(f)),b=box(c);if(unit.unit&&unit.unitPosition==='before')b.append(el('span','ff-affix',unit.unit));
  let clear;const part=numberInput(c,b,{value:c.value,onValue:(v,bad)=>{c.invalid=bad;c.commit(v);clear?.sync();}});clear=clearButton(c,()=>Boolean(part.input.value),()=>{part.input.value='';part.input.dispatchEvent(new Event('input'));part.input.focus();clear.sync();});if(clear)b.append(clear);
  if(unit.unit&&unit.unitPosition==='after')b.append(el('span','ff-affix ff-suffix',unit.unit));b.finish();
  if(f.stepper&&!c.locked)for(const [name,n,label]of [['minus',-1,'Giảm'],['plus',1,'Tăng']]){const s=iconButton(name,label+' '+(f.label||''));s.tabIndex=-1;s.onclick=()=>{part.step(n);c.touch();c.fit();clear?.sync();};b.append(s);}
  return {focus:()=>part.input.focus(),fit:fullNumber(c,[part])};
 }
 function rangeNumberControl(c){const {f}=c,v=[...(c.value||[null,null])],bad=[false,false],row=el('div','ff-split');c.root.append(row);const unit=NUM.resolve(numberConfig(f)).unit,parts=[0,1].map(i=>{const b=controlBox();b.append(el('span','ff-affix',i?'Đến':'Từ'));row.append(b);const p=numberInput(c,b,{value:v[i],id:c.id+(i?'-to':''),label:(i?'Đến':'Từ')+' · '+f.label,onValue:(n,x)=>{v[i]=n;bad[i]=x;c.invalid=bad.some(Boolean);c.commit([...v]);}});if(unit)b.append(el('span','ff-affix ff-suffix',unit));return p;});return {focus:()=>parts[0].input.focus(),fit:fullNumber(c,parts)};}
 function unitControl(c){
  const {f}=c,value={value:null,unit:f.units[0],...(c.value||{})},b=box(c),part=numberInput(c,b,{value:value.value,onValue:(n,bad)=>{value.value=n;c.invalid=bad;c.commit({...value});}});
  const s=el('select','ff-unit');s.setAttribute('aria-label','Đơn vị · '+f.label);for(const u of f.units){const o=el('option','',u);o.value=u;o.selected=u===value.unit;s.append(o);}s.disabled=c.locked;s.onchange=()=>{value.unit=s.value;c.commit({...value});c.fit();};b.append(s);
  const text=part.text;part.text=()=>text()+' '+value.unit;return {focus:()=>part.input.focus(),fit:fullNumber(c,[part])};
 }

 /* One picker for Select, Multi Select, Tree, Record, Person, Department, Product and Bag. */
 function pickerControl(c){
  const {f}=c,all=()=>f.tree?flatten(f.options||[]):options(f),known=new Map([...options({options:f.selectedOptions}),...all()].map(o=>[o.value,o]));
  let values=(f.multiple?c.value||[]:blank(c.value)&&!known.has('')?[]:[c.value??'']).map(String),loaded=f.load?null:all(),query='',failed=false,busy=Boolean(f.loading),request=0,active=-1,ui=null,rows=[],timer=0;const collapsed=new Set();
  /* Form Field Trigger (dialog:'user'|'entity' or any picker with `selection`): the field keeps its chips / +N look but
     opens the shared Common Selection Dialog (task-level selection). `selection` = SEVAGO_SELECTION_DIALOG options. */
  const sel=f.dialog||f.selection?{entityType:f.dialog==='user'?'user':f.dialog==='entity'?'entity':undefined,...(f.selection||{})}:null;
  const optionOf=x=>{const id=String(sel.getId?sel.getId(x):x.id??x.value),name=sel.getName?sel.getName(x):x.name??x.label??id,code=sel.getCode?sel.getCode(x):x.code??x.id;return f.person?{value:id,label:name,person:{employeeId:code,fullName:name}}:{value:id,label:code&&code!==name?code+' · '+name:name};};
  if(sel&&Array.isArray(sel.dataSource))for(const x of sel.dataSource){const o=optionOf(x);if(!known.has(o.value))known.set(o.value,o);}
  const b=box(c,{prefix:false}),trigger=bind(c,el('button','ff-trigger')),clear=clearButton(c,()=>values.length>0,()=>{set([]);trigger.focus();});trigger.setAttribute('aria-haspopup',sel?'dialog':'listbox');if(sel)b.dataset.ffSelection=sel.entityType||'entity';trigger.setAttribute('aria-expanded','false');b.append(trigger);if(clear)b.append(clear);
  if(f.loading)b.append(el('span','ff-spinner'));else if(!f.readOnly)b.append(icon(sel?'list_alt':'down',16,'ff-chevron'));b.finish();
  const selected=()=>values.map(v=>known.get(v)||{value:v,label:v}),labelOf=o=>o.path?o.path.join(' / '):o.person?PERSON.format(o.person):o.label,fullText=()=>selected().map(labelOf).join(f.multiple?', ':'');
  const person=o=>PERSON.render(o.person||o.label,{esc,marked:esc,icon:(n,k)=>svg(n,15,'ico '+(k||''))});
  function paint(){const items=selected();clear?.sync();let html='';if(!items.length)html=`<span class="ff-placeholder clip">${esc(f.loading?'Đang tải…':f.placeholder||'Chọn '+String(f.label||'giá trị').toLocaleLowerCase('vi'))}</span>`;else if(f.multiple&&f.display==='count')html=`<span class="clip">Đã chọn ${items.length.toLocaleString('vi-VN')} ${esc(f.noun||sel?.noun||window.SEVAGO_SELECTION_DIALOG?.presets[sel?.entityType]?.noun||'mục')}</span>`;else if(f.multiple)html=chips(items.map(labelOf));else if(f.person)html=person(items[0]);else if(items[0].path)html='<span class="ff-path clip"></span>';else html=(f.media&&items[0].image?`<img class="ff-thumb" src="${esc(items[0].image)}" alt="">`:'')+`<span class="clip">${esc(items[0].label)}</span>`;
   trigger.innerHTML=(f.prefixIcon&&!(items.length&&f.media)?svg(f.prefixIcon,16,'ff-lead'):'')+html;trigger.setAttribute('aria-label',(f.ariaLabel||f.label||'')+': '+(fullText()||'Chưa chọn'));trigger.removeAttribute('aria-labelledby');fit();}
  function fit(){const path=trigger.querySelector('.ff-path');if(path)fitPath(path,selected()[0].path);const tags=trigger.querySelector('.ff-chips');if(tags)fitChips(tags);}
  const truncated=()=>{const tags=trigger.querySelector('.ff-chips'),path=trigger.querySelector('.ff-path');return tags?tags.dataset.truncated==='true':path?path.dataset.truncated==='true'||clipped(path):[...trigger.querySelectorAll('.clip')].some(clipped);};
  function set(next,{keep=false}={}){values=next;c.commit(f.multiple?[...values]:values[0]??'');paint();if(!keep)c.touch();}
  async function load(q){const id=++request;failed=false;busy=true;draw();try{const result=options({options:await f.load(q)});if(id!==request||!ui)return;loaded=result;for(const o of result)known.set(o.value,o);}catch{if(id!==request)return;failed=true;}finally{if(id===request){busy=false;if(ui)draw();}}}
  function visible(){const q=fold(query.trim());let list=loaded||[];if(q&&!f.load)list=list.filter(o=>fold([o.label,o.description,...(o.path||[])].join(' ')).includes(q)||f.tree&&(loaded.some(x=>x.path.length>o.path.length&&o.path.every((p,i)=>x.path[i]===p)&&fold(x.label).includes(q))));else if(f.tree)list=list.filter(o=>!loaded.some(x=>collapsed.has(x.value)&&x.path.length<o.path.length&&x.path.every((p,i)=>o.path[i]===p)));return list;}
  const usable=o=>o&&!o.disabled&&!(f.leafOnly&&o.branch);
  function draw(){
   if(!ui)return;const list=ui.list;rows=visible();const shown=rows.slice(0,200);active=Math.min(active,shown.length-1);list.setAttribute('aria-busy',String(busy));
   if(busy)list.innerHTML=`<div class="ff-state" role="status"><span class="ff-spinner"></span>Đang tải dữ liệu…</div>`;
   else if(failed)list.innerHTML='<div class="ff-state" role="alert">Không tải được danh sách.<button type="button" class="btn" data-ff-retry>Thử lại</button></div>';
   else if(!shown.length)list.innerHTML=`<div class="ff-state" role="status">${query.trim()?'Không tìm thấy “'+esc(query.trim())+'”.':esc(f.emptyText||'Chưa có dữ liệu để chọn.')}</div>`;
   else list.innerHTML=shown.map((o,i)=>{const on=values.includes(o.value);return `<div role="${f.tree?'treeitem':'option'}" id="${c.id}-o${i}" class="ff-option${i===active?' is-active':''}" data-index="${i}" data-value="${esc(o.value)}" aria-selected="${on}"${o.disabled?' aria-disabled="true"':''}${f.tree?` aria-level="${o.depth+1}" style="--ff-depth:${o.depth}"${o.branch?` aria-expanded="${!collapsed.has(o.value)}"`:''}`:''}>${f.tree?o.branch?`<button type="button" class="ff-branch" tabindex="-1" data-branch="${esc(o.value)}" aria-label="Mở hoặc thu gọn ${esc(o.label)}">${svg(collapsed.has(o.value)&&!query?'right':'down')}</button>`:'<span class="ff-branch"></span>':''}${f.multiple?`<span class="ff-check${on?' is-on':''}">${on?svg('check',12):''}</span>`:''}${f.media&&o.image?`<img class="ff-thumb" src="${esc(o.image)}" alt="">`:''}<span class="ff-option-text">${o.person?person(o):`<span class="clip">${esc(o.label)}</span>`}${o.description?`<small class="clip">${esc(o.description)}</small>`:''}</span>${o.status?`<span class="cell-chip ${esc(o.tone||'neutral')}">${esc(o.status)}</span>`:''}${on&&!f.multiple?svg('check',16,'ff-tick'):''}</div>`;}).join('')+(rows.length>200?`<div class="ff-state">Hiển thị 200 / ${rows.length}. Nhập từ khóa để thu hẹp.</div>`:'');
   const target=ui.search||list,on=list.querySelector('.is-active');on?target.setAttribute('aria-activedescendant',on.id):target.removeAttribute('aria-activedescendant');on?.scrollIntoView({block:'nearest'});if(ui.count)ui.count.textContent=values.length+' đã chọn';if(ui.full){const text=fullText();ui.full.hidden=!text||!ui.wasTruncated;ui.full.textContent='Đang chọn: '+text;}
  }
  function choose(i){const o=rows[i];if(!usable(o)){if(o?.branch)toggle(o.value);return;}known.set(o.value,o);if(f.multiple){const next=values.includes(o.value)?values.filter(v=>v!==o.value):[...values,o.value];if(f.maxItems&&next.length>f.maxItems)return SEVAGO_TOAST.show('Chỉ chọn tối đa '+f.maxItems+' mục.',{type:'warning'});set(next,{keep:true});active=i;draw();}else{set([o.value]);ui?.close(true);}}
  function toggle(v){collapsed.has(v)?collapsed.delete(v):collapsed.add(v);draw();}
  function open(){
   if(c.locked||f.loading)return;
   if(sel){if(!window.SEVAGO_SELECTION_DIALOG)return;SEVAGO_SELECTION_DIALOG.open({...sel,selectionMode:f.multiple?'multiple':'single',title:sel.title||(f.label?'Chọn '+String(f.label).toLocaleLowerCase('vi'):undefined),maxSelection:sel.maxSelection??f.maxItems??0,selectedIds:[...values],
    onConfirm(ids,items){items.forEach(x=>{if(x&&!x.__unresolved){const o=optionOf(x);known.set(o.value,o);}});set(ids.map(String));sel.onConfirm?.(ids,items);},onCancel(){c.touch();sel.onCancel?.();}});return;}
   if(ui){ui.close(true);return;}const wasTruncated=truncated(),tips=new AbortController();query='';
   const p=panel(c,trigger,{owner:b,width:f.panelWidth||0,matchWidth:true,label:'Chọn '+(f.label||''),onClose(){ui=null;request++;clearTimeout(timer);tips.abort();c.touch();}});ui=p;ui.wasTruncated=wasTruncated;p.element.innerHTML=`${f.searchable||f.load?`<label class="ff-panel-search">${svg('search')}<input type="text" class="ff-input" role="combobox" aria-expanded="true" aria-controls="${c.id}-list" aria-label="Tìm ${esc(f.label)}" placeholder="Tìm kiếm…" autocomplete="off"></label>`:''}<p class="ff-panel-full" hidden></p><div class="ff-list" id="${c.id}-list" role="${f.tree?'tree':'listbox'}" aria-label="${esc(f.label)}" tabindex="${f.searchable||f.load?-1:0}"${f.multiple?' aria-multiselectable="true"':''}></div>${f.multiple?'<footer class="ff-panel-foot"><span aria-live="polite"></span><button type="button" class="btn" data-ff-none>Bỏ chọn tất cả</button><button type="button" class="primary" data-ff-done>Xong</button></footer>':''}`;
   ui.list=p.element.querySelector('.ff-list');ui.search=p.element.querySelector('.ff-panel-search input');ui.full=p.element.querySelector('.ff-panel-full');ui.count=p.element.querySelector('.ff-panel-foot>span');
   ui.tip=optionTips(ui.list,tips.signal,'.ff-option',row=>{const o=rows[row.dataset.index];return [labelOf(o),o.description].filter(Boolean).join(' · ');});
   active=(loaded||[]).findIndex(o=>values.includes(o.value));if(f.load&&!loaded)load('');else draw();p.mount();draw();(ui.search||ui.list).focus({preventScroll:true});
   p.element.addEventListener('keydown',keys);p.element.addEventListener('click',e=>{const branch=e.target.closest('[data-branch]'),row=e.target.closest('[data-index]');if(e.target.closest('[data-ff-retry]'))load(query);else if(e.target.closest('[data-ff-none]')){set([],{keep:true});draw();}else if(e.target.closest('[data-ff-done]'))ui.close(true);else if(branch)toggle(branch.dataset.branch);else if(row)choose(Number(row.dataset.index));});
   if(ui.search)ui.search.oninput=()=>{query=ui.search.value;active=0;clearTimeout(timer);if(f.load){busy=true;draw();timer=setTimeout(()=>load(query),250);}else{draw();active=rows.findIndex(o=>usable(o)&&fold(o.label).includes(fold(query.trim())));if(active<0)active=rows.length?0:-1;draw();}};
  }
  function keys(e){if(e.target.closest('footer,[data-ff-retry]'))return;const n=Math.min(rows.length,200),o=rows[active],typing=e.target===ui?.search;let next=null;if(e.key==='ArrowDown')next=active+1>=n?0:active+1;else if(e.key==='ArrowUp')next=active<=0?n-1:active-1;else if(e.key==='Home'&&!typing)next=0;else if(e.key==='End'&&!typing)next=n-1;else if(e.key==='Enter'||e.key===' '&&!typing){e.preventDefault();if(o&&!busy)choose(active);return;}else if(f.tree&&o?.branch&&!query&&(e.key==='ArrowRight'&&collapsed.has(o.value)||e.key==='ArrowLeft'&&!collapsed.has(o.value))){e.preventDefault();toggle(o.value);return;}if(next!=null&&n){e.preventDefault();active=next;draw();ui.tip(ui.list.querySelector('.is-active'));}}
  b.addEventListener('click',e=>{if(!e.target.closest('.ff-clear'))open();});trigger.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();if(!ui)open();}});
  paint();overflowTip({host:b,signal:c.signal,truncated,text:fullText,touch:()=>c.locked});return {focus:()=>trigger.focus(),open,fit};
 }
 function cascaderControl(c){
  const {f}=c,all=flatten(f.options||[]),b=box(c),trigger=bind(c,el('button','ff-trigger'));let value=String(c.value??''),ui=null,path=[],cursor=[0,0];trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');b.append(trigger);
  const clear=clearButton(c,()=>Boolean(value),()=>{value='';c.commit('');paint();trigger.focus();});if(clear)b.append(clear);if(!f.readOnly)b.append(icon('down',16,'ff-chevron'));const item=()=>all.find(o=>o.value===value);
  function paint(){const o=item();clear?.sync();trigger.innerHTML=o?'<span class="ff-path clip"></span>':`<span class="ff-placeholder clip">${esc(f.placeholder||'Chọn lần lượt từng cấp')}</span>`;trigger.setAttribute('aria-label',f.label+': '+(o?.path.join(' / ')||'Chưa chọn'));trigger.removeAttribute('aria-labelledby');fit();}
  const fit=()=>{const n=trigger.querySelector('.ff-path');if(n)fitPath(n,item().path);};
  const columns=()=>{const out=[f.options||[]];for(const v of path){const next=out.at(-1).find(o=>String(o.value)===v);if(!next?.children?.length)break;out.push(next.children);}return out;};
  function draw(){const cols=columns();cursor[0]=Math.min(cursor[0],cols.length-1);cursor[1]=Math.max(0,Math.min(cursor[1],cols[cursor[0]].length-1));ui.element.querySelector('.ff-cascade').innerHTML=cols.map((items,x)=>`<div class="ff-cascade-column" role="listbox" aria-label="Cấp ${x+1}">${items.map((o,y)=>`<button type="button" role="option" class="ff-option" data-x="${x}" data-y="${y}" tabindex="${x===cursor[0]&&y===cursor[1]?0:-1}" aria-selected="${path[x]===String(o.value)}"><span class="ff-option-text"><span class="clip">${esc(o.label)}</span></span>${o.children?.length?svg('right'):value===String(o.value)?svg('check'):''}</button>`).join('')}</div>`).join('');}
  const focus=()=>{const n=ui?.element.querySelector(`[data-x="${cursor[0]}"][data-y="${cursor[1]}"]`);n?.focus({preventScroll:true});n?.scrollIntoView({block:'nearest',inline:'nearest'});};
  function pick(x,y){const o=columns()[x][y];path=[...path.slice(0,x),String(o.value)];cursor=[x,y];if(o.children?.length){cursor=[x+1,0];draw();ui.update();focus();}else{value=String(o.value);c.commit(value);paint();ui.close(true);}}
  function open(){if(c.locked)return;if(ui){ui.close(true);return;}path=[];const o=item(),tips=new AbortController();if(o){let list=f.options;for(const label of o.path){const n=list.find(i=>i.label===label);path.push(String(n.value));list=n.children||[];}cursor=[path.length-1,0];}else cursor=[0,0];ui=panel(c,trigger,{owner:b,label:'Chọn '+f.label,width:540,matchWidth:true,onClose(){ui=null;tips.abort();c.touch();}});ui.element.innerHTML=(all.length?'':'<div class="ff-state">Chưa có dữ liệu để chọn.</div>')+'<div class="ff-cascade"></div>';if(o)cursor[1]=Math.max(0,columns()[cursor[0]].findIndex(i=>String(i.value)===path[cursor[0]]));if(all.length)draw();optionTips(ui.element.querySelector('.ff-cascade'),tips.signal,'.ff-option',row=>columns()[row.dataset.x][row.dataset.y].label);ui.mount();focus();
   ui.element.addEventListener('click',e=>{const n=e.target.closest('[data-x]');if(n)pick(+n.dataset.x,+n.dataset.y);});ui.element.addEventListener('keydown',e=>{if(!e.target.dataset.x)return;const [x,y]=cursor,cols=columns(),n=cols[x].length;if(e.key==='ArrowDown')cursor=[x,(y+1)%n];else if(e.key==='ArrowUp')cursor=[x,(y-1+n)%n];else if(e.key==='ArrowLeft'&&x)cursor=[x-1,Math.max(0,cols[x-1].findIndex(o=>String(o.value)===path[x-1]))];else if(e.key==='ArrowRight'&&cols[x][y].children?.length){e.preventDefault();return pick(x,y);}else return;e.preventDefault();draw();focus();});}
  b.addEventListener('click',e=>{if(!e.target.closest('.ff-clear'))open();});paint();overflowTip({host:b,signal:c.signal,touch:()=>c.locked,truncated:()=>{const n=trigger.querySelector('.ff-path');return Boolean(n)&&(n.dataset.truncated==='true'||clipped(n));},text:()=>item()?.path.join(' / ')});return {focus:()=>trigger.focus(),open,fit};
 }
 function choiceControl(c){const {f}=c,g=el('div','ff-choices'),items=options(f);g.setAttribute('role',f.multiple?'group':'radiogroup');g.setAttribute('aria-labelledby',c.labelId);g.setAttribute('aria-describedby',c.describe);c.inputs.push(g);let v=f.multiple?[...(c.value||[])]:c.value;if(!items.length)g.append(el('span','ff-placeholder','Chưa có lựa chọn.'));items.forEach((o,i)=>{const l=el('label','ff-choice'),n=el('input');n.type=f.multiple?'checkbox':'radio';n.name=c.id;if(!i)n.id=c.id;n.value=o.value;n.checked=f.multiple?v.includes(o.value):v===o.value;n.disabled=c.locked||Boolean(o.disabled);n.onchange=()=>{if(f.multiple)v=items.map(x=>x.value).filter(x=>x===o.value?n.checked:v.includes(x));else v=o.value;c.commit(f.multiple?[...v]:v);c.touch();};l.append(n,el('span','',o.label));g.append(l);});c.root.append(g);return {focus:()=>g.querySelector('input')?.focus()};}
 function toggleControl(c){const {f}=c,l=el('label','ff-choice'),n=bind(c,el('input'));n.type='checkbox';if(f.role)n.setAttribute('role',f.role);n.checked=Boolean(c.value);n.disabled=c.locked;const t=el('span','',f.role&&f.offLabel&&!n.checked?f.offLabel:f.onLabel||f.label);n.onchange=()=>{if(f.offLabel)t.textContent=n.checked?f.onLabel||f.label:f.offLabel;c.commit(n.checked);c.touch();};l.append(n,t);c.root.append(l);return {focus:()=>n.focus()};}

 function dateBox(c,host,{value,onValue,id,label}){const b=controlBox('ff-date'),wrap=el('span','date-picker-control'),n=bind(c,el('input','ff-input'),{id,label});n.type='date';n.value=value||'';n.onchange=n.oninput=()=>onValue(n.value);n.onblur=c.touch;wrap.append(n);if(!c.locked){const p=el('button');p.dataset.datePicker='';p.setAttribute('aria-label','Mở lịch · '+(label||c.f.label));p.setAttribute('aria-haspopup','dialog');p.setAttribute('aria-expanded','false');wrap.append(p);}else wrap.append(icon('calendar',16,'ff-trail'));b.append(wrap);host.append(b);return n;}
 function calendar(c){const d=DATE.bind({element:c.root});c.signal.addEventListener('abort',()=>d.destroy());return ()=>c.root.querySelector('[data-date-picker]')?.click();}
 function dateControl(c){let clear;const n=dateBox(c,c.root,{value:c.value,onValue:v=>{c.commit(v);clear?.sync();}});clear=clearButton(c,()=>Boolean(n.value),()=>{n.value='';c.commit('');clear.sync();n.focus();c.touch();});if(clear)c.root.querySelector('.ff-control').prepend(clear);return {focus:()=>n.focus(),open:calendar(c)};}
 function dateRangeControl(c){const v=[...(c.value||['',''])],row=el('div','ff-split');c.root.append(row);const n=[0,1].map(i=>dateBox(c,row,{value:v[i],id:c.id+(i?'-to':''),label:(i?'Đến ngày':'Từ ngày')+' · '+c.f.label,onValue:x=>{v[i]=x;c.commit([...v]);}}));return {focus:()=>n[0].focus(),open:calendar(c)};}
 const parseTime=t=>{const m=/^(\d{1,2})[:hH.]?(\d{2})$/.exec(String(t).trim());return m&&+m[1]<24&&+m[2]<60?m[1].padStart(2,'0')+':'+m[2]:null;};
 function timeBox(c,host,{value,onValue,id,label}){
  const b=controlBox('ff-time'),n=bind(c,el('input','ff-input'),{id,label}),open=iconButton('clock','Mở chọn giờ · '+c.f.label);n.value=value||'';n.placeholder='HH:mm';n.inputMode='numeric';n.autocomplete='off';open.disabled=c.locked;b.append(n,open);host.append(b);let ui=null;
  const apply=t=>{n.value=t;c.invalid=false;onValue(t);};n.oninput=()=>{const t=parseTime(n.value);c.invalid=Boolean(n.value)&&!t;onValue(t||'');};n.onblur=()=>{const t=parseTime(n.value);if(t)n.value=t;c.touch();};
  open.onclick=()=>{if(ui){ui.close(true);return;}const [h,m]=(parseTime(n.value)||':').split(':');ui=panel(c,open,{owner:b,width:176,label:'Chọn giờ',className:'ff-time-panel',onClose(){ui=null;c.touch();}});const chosen=[h,m],every=c.f.minuteStep||5;
   const col=(size,step,x,name)=>`<div class="ff-time-column" role="listbox" aria-label="${name}">${Array.from({length:Math.ceil(size/step)},(_,i)=>String(i*step).padStart(2,'0')).map((t,i)=>`<button type="button" role="option" data-col="${x}" tabindex="${t===chosen[x]||!chosen[x]&&!i?0:-1}" aria-selected="${t===chosen[x]}">${t}</button>`).join('')}</div>`;ui.element.innerHTML=col(24,1,0,'Giờ')+col(60,every,1,'Phút');ui.mount();ui.element.querySelectorAll('[aria-selected=true]').forEach(e=>e.scrollIntoView({block:'nearest'}));(ui.element.querySelector('[aria-selected=true]')||ui.element.querySelector('button')).focus({preventScroll:true});
   ui.element.onclick=e=>{const o=e.target.closest('[data-col]');if(!o)return;chosen[o.dataset.col]=o.textContent;for(const x of o.parentElement.children){x.setAttribute('aria-selected',String(x===o));x.tabIndex=x===o?0:-1;}apply((chosen[0]||'00')+':'+(chosen[1]||'00'));if(o.dataset.col==='1')ui.close(true);else ui.element.querySelector('[data-col="1"][tabindex="0"]')?.focus();};
   ui.element.addEventListener('keydown',e=>{const o=e.target.closest('[data-col]');if(!o)return;const to=e.key==='ArrowDown'?o.nextElementSibling:e.key==='ArrowUp'?o.previousElementSibling:e.key==='ArrowRight'||e.key==='ArrowLeft'?ui.element.querySelector(`[data-col="${e.key==='ArrowRight'?1:0}"][tabindex="0"]`):null;if(to){e.preventDefault();to.focus();to.scrollIntoView({block:'nearest'});}});};
  return {input:n,open:()=>open.click()};
 }
 function timeControl(c){const t=timeBox(c,c.root,{value:c.value,onValue:v=>c.commit(v)});return {focus:()=>t.input.focus(),open:t.open};}
 function dateTimeControl(c){const v=String(c.value||'').split('T'),row=el('div','ff-split');c.root.append(row);const save=()=>c.commit(!v[0]&&!v[1]?'':(v[0]||'')+'T'+(v[1]||'')),d=dateBox(c,row,{value:v[0],label:'Ngày · '+c.f.label,onValue:x=>{v[0]=x;save();}});timeBox(c,row,{value:v[1],id:c.id+'-time',label:'Giờ · '+c.f.label,onValue:x=>{v[1]=x;save();}});return {focus:()=>d.focus(),open:calendar(c)};}
 function periodControl(c){
  const {f}=c,byYear=f.unitOf==='year',b=box(c,{prefix:false}),trigger=bind(c,el('button','ff-trigger'));let v=String(c.value||''),ui=null;trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');b.append(trigger);const clear=clearButton(c,()=>Boolean(v),()=>{v='';c.commit('');paint();trigger.focus();});if(clear)b.append(clear);b.append(icon('calendar',16,'ff-trail'));
  const text=()=>byYear?v:v.split('-').reverse().join('/');function paint(){clear?.sync();trigger.innerHTML=v?`<span class="clip">${esc(text())}</span>`:`<span class="ff-placeholder clip">${esc(f.placeholder||(byYear?'Chọn năm':'Chọn tháng'))}</span>`;trigger.setAttribute('aria-label',f.label+': '+(v?text():'Chưa chọn'));trigger.removeAttribute('aria-labelledby');}
  function open(){if(c.locked)return;if(ui){ui.close(true);return;}const now=new Date().getFullYear();let year=Number(v.slice(0,4))||now;if(byYear)year-=((year%12)+12)%12;ui=panel(c,trigger,{owner:b,width:264,label:'Chọn '+f.label,className:'ff-period-panel',onClose(){ui=null;c.touch();}});
   const draw=(focus)=>{ui.element.innerHTML=`<header><button type="button" class="ff-icon-button" data-shift="-1" aria-label="${byYear?'12 năm trước':'Năm trước'}">${svg('left')}</button><strong aria-live="polite">${byYear?year+' – '+(year+11):year}</strong><button type="button" class="ff-icon-button" data-shift="1" aria-label="${byYear?'12 năm sau':'Năm sau'}">${svg('right')}</button></header><div class="ff-period-grid">${Array.from({length:12},(_,i)=>{const value=byYear?String(year+i):year+'-'+String(i+1).padStart(2,'0');return `<button type="button" data-period="${value}" aria-pressed="${value===v}">${byYear?value:'Tháng '+(i+1)}</button>`;}).join('')}</div>`;if(focus!=null)ui.element.querySelectorAll('[data-period]')[focus]?.focus();};
   draw();ui.mount();(ui.element.querySelector('[aria-pressed=true]')||ui.element.querySelector('[data-period]')).focus({preventScroll:true});
   ui.element.addEventListener('click',e=>{const s=e.target.closest('[data-shift]'),p=e.target.closest('[data-period]');if(s){year+=Number(s.dataset.shift)*(byYear?12:1);draw();ui.element.querySelector(`[data-shift="${s.dataset.shift}"]`).focus();}else if(p){v=p.dataset.period;c.commit(v);paint();ui.close(true);}});
   ui.element.addEventListener('keydown',e=>{if(!ui)return;const list=[...ui.element.querySelectorAll('[data-period]')],i=list.indexOf(e.target),d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];if(i<0||!d)return;e.preventDefault();const n=i+d;if(n<0||n>11){year+=(n<0?-1:1)*(byYear?12:1);draw((n+12)%12);}else list[n].focus();});}
  b.addEventListener('click',e=>{if(!e.target.closest('.ff-clear'))open();});paint();return {focus:()=>trigger.focus(),open};
 }
 function durationControl(c){// value: total minutes
  const {f}=c,b=box(c),total=blank(c.value)?null:Number(c.value),parts=[['giờ','Giờ',total==null?'':Math.floor(total/60)],['phút','Phút',total==null?'':total%60]].map(([unit,label,v],i)=>{const n=bind(c,el('input','ff-input ff-number'),{id:c.id+(i?'-minute':''),label:label+' · '+f.label});n.inputMode='numeric';n.value=v;n.placeholder='0';n.maxLength=5;n.oninput=()=>{const raw=parts.map(x=>x.value.trim());c.invalid=raw.some(x=>x&&!/^\d+$/.test(x))||Number(raw[1])>59;c.commit(c.invalid||raw.every(x=>!x)?null:Number(raw[0]||0)*60+Number(raw[1]||0));};n.onblur=c.touch;b.append(n,el('span','ff-affix ff-suffix',unit));return n;}),line=el('p','ff-full-value');line.hidden=true;c.root.append(line);b.classList.add('ff-duration');
  return {focus:()=>parts[0].focus(),fit(){b.classList.remove('is-compact');if(parts.some(clipped))b.classList.add('is-compact');const over=parts.some(clipped);line.hidden=!over;line.textContent=over?`Giá trị đầy đủ: ${parts[0].value||0} giờ ${parts[1].value||0} phút`:'';}};
 }
 function scopeControl(c){const {f}=c;let applied={...(c.value||{})};const scope=SEVAGO_BAG_SCOPE.create({id:c.id+'-panel',getApplied:()=>applied,onApply:v=>{applied=v;c.commit({...v});queueMicrotask(fit);c.touch();},...(f.scope||{})}),t=bind(c,scope.trigger),wrap=el('div','ff-scope');const parts=()=>(f.scope?.path||SEVAGO_BAG_DATA.path)(applied).split(/\s*(?:\/|→|›|>|·)\s*/),full=()=>(f.scope?.path||SEVAGO_BAG_DATA.path)(applied),fit=()=>{scope.update();t.removeAttribute('title');fitPath(t.querySelector('span'),parts());};
  t.removeAttribute('aria-labelledby');if(c.locked)t.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();},{capture:true});wrap.append(t);c.root.append(wrap);c.signal.addEventListener('abort',()=>scope.destroy());overflowTip({host:wrap,signal:c.signal,touch:()=>c.locked,truncated:()=>t.querySelector('span').dataset.truncated==='true',text:full});return {focus:()=>t.focus(),open:()=>{if(!c.locked)t.click();},fit};}

 function uploadControl(c){
  const {f}=c,A=SEVAGO_ATTACHMENTS,limit=f.maxFiles||8,max=f.maxBytes||5e6,readers=new Set(),accept=f.accept||(f.images?'image/png,image/jpeg,image/webp':'.pdf,.txt,.csv,.xlsx,.docx,.zip,image/*');let files=[...(c.value||[])],busy=Boolean(f.loading),notice='',stream=null;
  const zone=el('div','ff-upload'),input=el('input');input.type='file';input.hidden=true;input.accept=accept;input.multiple=limit>1;zone.setAttribute('role','group');zone.setAttribute('aria-labelledby',c.labelId);zone.setAttribute('aria-describedby',c.describe);c.inputs.push(zone);c.root.append(zone,input);const view=A.create({document,adaptive:false});c.signal.addEventListener('abort',()=>{readers.forEach(r=>r.abort());view.destroy();stop();});
  const preview=(file,source)=>{if(A.kindOf(file.name,file.mimeType||'')==='image')SEVAGO_IMAGE_PREVIEW.open({images:[file.url],sourceCell:source,title:file.name});else list(source,file.name);};
  function list(source,search=''){let floating;c.closePanel?.();const close=()=>{if(c.closePanel!==close)return;c.closePanel=null;floating?.destroy();p.remove();},p=view.list({sourceCell:source,getFiles:()=>A.normalize(files,f.images?'images':'attachment'),close});c.closePanel=close;floating=SEVAGO_FLOATING_POPOVER.mount({element:p,anchor:source,width:360,kind:'attachment',close});const q=p.querySelector('input');if(search){q.value=search;q.dispatchEvent(new Event('input'));}q.focus();}
  function paint(){
   const full=files.length>=limit,add=c.locked?'':`<button type="button" class="${f.images?'ff-image-add':'btn ff-upload-add'}" id="${c.id}" data-add ${busy||full&&limit>1?'disabled':''}>${busy?'<span class="ff-spinner"></span>':svg(f.images?'image':'upload')}<span>${busy?'Đang đọc…':f.images?limit===1&&files.length?'Đổi ảnh':'Thêm ảnh':limit===1&&files.length?'Đổi tệp':'Chọn tệp'}</span></button>`;
   const cameraButton=f.camera&&!c.locked?`<button type="button" class="ff-image-add" data-camera ${busy||full?'disabled':''}>${svg('image')}<span>Chụp ảnh</span></button>`:'';
   if(f.images)zone.innerHTML=`<div class="ff-images">${files.map((x,i)=>`<div class="ff-image"><button type="button" data-view="${i}" aria-label="Xem ${esc(x.name)}" title="${esc(x.name)}"><img src="${esc(A.safeURL(x.thumbnailUrl||x.url))}" alt="${esc(x.name)}"></button>${c.locked?'':`<button type="button" class="ff-image-remove" data-remove="${i}" aria-label="Xóa ${esc(x.name)}">${svg('close',12)}</button>`}</div>`).join('')}${cameraButton}${full&&limit>1?'':add}${c.locked&&!files.length?'<span class="ff-placeholder">Chưa có ảnh.</span>':''}</div>`;
   else if(f.summary)zone.innerHTML=`<div class="ff-control ff-summary" data-popover-reference><button type="button" class="ff-trigger" data-list aria-haspopup="dialog" aria-expanded="false" ${files.length?'':'disabled'}>${svg('attach',16,'ff-lead')}${files.length?`<span class="ff-attachments">${files.length===1?fileName(files[0].name):`<span class="clip">${files.length} tệp đính kèm</span>`}</span>`:'<span class="ff-placeholder clip">Chưa có tệp đính kèm</span>'}</button>${add}</div>`;
   else zone.innerHTML=`<div class="ff-drop">${add}<span class="ff-drop-hint clip">${c.locked?files.length?files.length+' tệp':'Chưa có tệp.':'hoặc kéo thả vào đây'}</span></div>${files.length?`<ul class="ff-files">${files.map((x,i)=>`<li>${svg('file')}${fileName(x.name)}<small>${esc(A.bytes(x.size))}</small><button type="button" class="ff-icon-button" data-view="${i}" aria-label="Xem ${esc(x.name)}" title="Xem">${svg('eye')}</button>${c.locked?'':`<button type="button" class="ff-icon-button" data-remove="${i}" aria-label="Xóa ${esc(x.name)}" title="Xóa">${svg('trash')}</button>`}</li>`).join('')}</ul>`:''}`;
   zone.insertAdjacentHTML('beforeend',c.locked?'':`<p class="ff-upload-note">${esc(`Tối đa ${limit} ${f.images?'ảnh':'tệp'}, ${A.bytes(max)} mỗi ${f.images?'ảnh':'tệp'}.`)}</p>`);
   const e=el('p','ff-message ff-upload-error',notice);e.setAttribute('role','alert');zone.append(e);
  }
  function set(next){files=next;c.commit([...files]);paint();}
  async function add(chosen){notice='';if(!chosen.length)return;const replace=limit===1;if(!replace&&files.length+chosen.length>limit||replace&&chosen.length>1){notice='Chỉ nhận tối đa '+limit+(f.images?' ảnh.':' tệp.');return paint();}
   const allowed=x=>accept.split(',').some(a=>a.startsWith('.')?x.name.toLowerCase().endsWith(a):a.endsWith('/*')?x.type.startsWith(a.slice(0,-1)):x.type===a),bad=chosen.find(x=>!allowed(x)),big=chosen.find(x=>x.size>max);if(bad||big){notice=bad?`“${bad.name}” không đúng định dạng cho phép.`:`“${big.name}” vượt quá ${A.bytes(max)}.`;return paint();}
   busy=true;paint();try{const read=await Promise.all(chosen.map(x=>new Promise((ok,no)=>{const r=new FileReader();readers.add(r);r.onload=()=>{readers.delete(r);ok({id:crypto.randomUUID(),name:x.name,size:x.size,mimeType:x.type||'application/octet-stream',url:r.result});};r.onerror=r.onabort=()=>{readers.delete(r);no(Error('read'));};r.readAsDataURL(x);})));if(c.signal.aborted)return;busy=false;set(replace?read:[...files,...read]);c.touch();}catch{if(c.signal.aborted)return;busy=false;notice='Không đọc được tệp. Hãy chọn lại.';paint();}}
  function stop(){stream?.getTracks().forEach(t=>t.stop());stream=null;}
  async function camera(source){
   const portal=SEVAGO_MODAL_PORTAL.create({className:'ff-camera-modal',labelledBy:c.id+'-camera',html:`<header class="dialog-header"><h2 id="${c.id}-camera">Chụp ảnh</h2><button type="button" data-modal-close aria-label="Đóng">${svg('close')}</button></header><div class="ff-camera-stage"><video playsinline muted hidden></video><p role="status">Đang mở camera…</p></div><footer class="dialog-footer"><button type="button" class="btn" data-camera-file>Chọn ảnh có sẵn</button><button type="button" class="primary" data-shot disabled>Chụp</button></footer>`,onClose(){open=false;stop();setTimeout(()=>portal.element.remove());}}),d=portal.element,video=d.querySelector('video'),text=d.querySelector('p'),shot=d.querySelector('[data-shot]');let open=true;portal.open({sourceCell:source});
   d.querySelector('[data-camera-file]').onclick=()=>{portal.close(true);input.click();};shot.onclick=()=>{const k=document.createElement('canvas');k.width=video.videoWidth;k.height=video.videoHeight;k.getContext('2d').drawImage(video,0,0);const url=k.toDataURL('image/jpeg',.88);portal.close(true);set([...files,{id:crypto.randomUUID(),name:'Anh-chup-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.jpg',size:Math.round((url.length-23)*.75),mimeType:'image/jpeg',url}]);};
   try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!open){s.getTracks().forEach(t=>t.stop());return;}stream=s;video.srcObject=s;await video.play();video.hidden=false;text.hidden=true;shot.disabled=false;}catch{if(open)text.textContent='Không mở được camera. Hãy cấp quyền camera cho trang, hoặc chọn ảnh có sẵn.';}
  }
  input.onchange=()=>{const chosen=[...input.files];input.value='';add(chosen);};
  zone.addEventListener('click',e=>{const t=n=>e.target.closest('['+n+']');if(t('data-add'))input.click();else if(t('data-camera'))camera(t('data-camera'));else if(t('data-list'))list(t('data-list'));else if(t('data-remove')){const i=+t('data-remove').dataset.remove;notice='';set(files.filter((_,x)=>x!==i));c.touch();zone.querySelector('[data-add],[data-remove]')?.focus();}else if(t('data-view'))preview(files[+t('data-view').dataset.view],t('data-view'));});
  if(!c.locked){zone.addEventListener('dragover',e=>{e.preventDefault();zone.classList.add('is-drag');});zone.addEventListener('dragleave',e=>{if(!zone.contains(e.relatedTarget))zone.classList.remove('is-drag');});zone.addEventListener('drop',e=>{e.preventDefault();zone.classList.remove('is-drag');if(!busy)add([...e.dataTransfer.files]);});}
  if(!f.images)overflowTip({host:zone,signal:c.signal,truncated:()=>[...zone.querySelectorAll('.ff-file-name>.clip')].some(clipped),text:()=>files.map(x=>x.name).join('\n')});paint();return {focus:()=>zone.querySelector('button:not(:disabled)')?.focus()};
 }

 function computedControl(c){const {f}=c,b=box(c);b.classList.add('ff-computed');if(f.formula){const fx=el('span','ff-affix','ƒx');fx.setAttribute('aria-hidden','true');b.append(fx);}let part=null,n=null;c.locked=true;if(f.numberFormat){part=numberInput(c,b,{value:c.value,onValue(){}});const u=NUM.resolve(numberConfig(f)).unit;if(u)b.append(el('span','ff-affix ff-suffix',u));}else{n=bind(c,el('input','ff-input'+(f.formula?'':' ff-mono')));n.value=c.value??'';n.placeholder=f.placeholder||'Tự sinh khi lưu';b.append(n);overflowTip({host:b,signal:c.signal,truncated:()=>clipped(n),text:()=>n.value});}
  if(f.copy)b.append(copyButton(c,()=>c.value));if(f.generate&&!f.disabled&&!f.readOnly){const g=iconButton('refresh','Tạo mã khác');g.onclick=()=>{c.value=f.generate();n.value=c.value;c.commit(c.value);};b.append(g);}return {focus:()=>(part?.input||n).focus(),fit:part?fullNumber(c,[part]):undefined};}
 function colorControl(c){const {f}=c,b=box(c),swatch=el('button','ff-swatch'),n=bind(c,el('input','ff-input ff-mono'));let ui=null;n.value=c.value||'';n.placeholder='#RRGGBB';n.maxLength=7;swatch.setAttribute('aria-label','Mở bảng màu · '+f.label);swatch.setAttribute('aria-haspopup','dialog');swatch.setAttribute('aria-expanded','false');if(f.disabled||f.readOnly)swatch.disabled=true;b.append(swatch,n);const paint=()=>swatch.style.setProperty('--ff-color',/^#[0-9A-F]{6}$/.test(c.value||'')?c.value:'transparent'),apply=v=>{c.commit(v.trim().toUpperCase());paint();};n.oninput=()=>apply(n.value);n.onblur=()=>{n.value=c.value||'';c.touch();};
  const clear=clearButton(c,()=>Boolean(c.value),()=>{n.value='';apply('');n.focus();clear.sync();});if(clear)b.append(clear);
  swatch.onclick=()=>{if(ui){ui.close(true);return;}ui=panel(c,swatch,{owner:b,width:232,label:'Bảng màu',className:'ff-color-panel',onClose(){ui=null;c.touch();}});ui.element.innerHTML=`<div class="ff-colors">${(f.palette||['#07554B','#3C9589','#16794A','#946200','#D9930D','#B42318','#E8590C','#175CD3','#316BFF','#6941C6','#C11574','#4C4D4D','#98A2B3','#E4E6E6','#FFFFFF','#000000']).map(x=>`<button type="button" data-color="${x}" style="--ff-color:${x}" aria-label="${x}" title="${x}" aria-pressed="${x===c.value}"></button>`).join('')}</div><label class="ff-color-custom">Màu khác<input type="color" value="${esc(/^#[0-9A-F]{6}$/.test(c.value||'')?c.value:'#07554B')}"></label>`;ui.mount();ui.element.querySelector('button').focus();const pick=v=>{n.value=v.toUpperCase();apply(v);clear?.sync();};ui.element.onclick=e=>{const x=e.target.closest('[data-color]');if(x){pick(x.dataset.color);ui.close(true);}};ui.element.querySelector('input').oninput=e=>pick(e.target.value);};n.addEventListener('input',()=>clear?.sync());paint();return {focus:()=>n.focus(),open:()=>swatch.click()};}
 function signatureControl(c){
  const {f}=c,wrap=el('div','ff-signature'),k=el('canvas'),bar=el('div','ff-signature-bar'),name=el('input','ff-input'),hint=el('span','ff-signature-hint',c.locked?'Chưa có chữ ký':'Ký tại đây');k.width=600;k.height=200;k.setAttribute('role','img');k.setAttribute('aria-labelledby',c.labelId);c.inputs.push(k);const x=k.getContext('2d');x.lineWidth=3;x.lineCap=x.lineJoin='round';x.strokeStyle=x.fillStyle='#07554b';let down=false,drawn=Boolean(c.value);if(c.value&&/^data:image\/png/.test(c.value)){const i=new Image();i.onload=()=>x.drawImage(i,0,0);i.src=c.value;}const sync=()=>hint.hidden=drawn;sync();
  const at=e=>{const r=k.getBoundingClientRect();return [(e.clientX-r.left)*k.width/r.width,(e.clientY-r.top)*k.height/r.height];},save=()=>c.commit(drawn?k.toDataURL('image/png'):'');wrap.append(k,hint);
  if(!c.locked){k.onpointerdown=e=>{e.preventDefault();k.setPointerCapture(e.pointerId);down=true;drawn=true;sync();x.beginPath();x.moveTo(...at(e));x.lineTo(...at(e));x.stroke();};k.onpointermove=e=>{if(down){x.lineTo(...at(e));x.stroke();}};k.onpointerup=k.onpointercancel=()=>{if(down){down=false;save();c.touch();}};
   name.id=c.id;name.placeholder='Hoặc gõ họ tên để ký';name.setAttribute('aria-label','Gõ họ tên để ký · '+f.label);name.maxLength=60;name.oninput=()=>{x.clearRect(0,0,k.width,k.height);let size=72;do x.font=`italic ${size}px "Snell Roundhand","Segoe Script",cursive`;while(x.measureText(name.value).width>560&&(size-=4)>16);x.fillText(name.value,20,125);drawn=Boolean(name.value.trim());sync();save();};const reset=el('button','btn','Ký lại');reset.onclick=()=>{x.clearRect(0,0,k.width,k.height);name.value='';drawn=false;sync();save();c.touch();};bar.append(name,reset);wrap.append(bar);}
  c.root.append(wrap);return {focus:()=>name.focus()};
 }

 /* ---------- Composite ---------- */
 function nested(c,host,f,value,onChange){const child=create({element:host,field:{...f,ariaLabel:f.ariaLabel||f.label,disabled:f.disabled||c.f.disabled,readOnly:f.readOnly||c.f.readOnly},value,onChange,bare:true,onError:()=>c.touch()});c.signal.addEventListener('abort',()=>child.destroy());return child;}
 function groupControl(c){const {f}=c,row=el('div','ff-group'),v={...(c.value||{})},kids=f.fields.map(x=>{const h=el('div','ff-group-item');h.style.flex=x.width?'0 1 '+x.width+'px':'1 1 0';row.append(h);return nested(c,h,x,v[x.key],n=>{v[x.key]=n;c.commit({...v});});});c.root.append(row);return {fit(){row.classList.toggle('is-stacked',row.clientWidth>0&&row.clientWidth<240);},focus:()=>kids.at(-1).focus(),error:()=>kids.map(k=>k.validate({show:false})).find(Boolean)||''};}
 function multiValueControl(c){
  const {f}=c,b=box(c),n=bind(c,el('input','ff-input ff-multi-input'));let values=[...(c.value||[])],ui=null;const list=el('button','ff-multi-list');list.setAttribute('aria-haspopup','dialog');list.setAttribute('aria-expanded','false');n.placeholder=f.placeholder||'Nhập rồi nhấn Enter';b.append(list,n);const clear=clearButton(c,()=>values.length>0,()=>{set([]);n.focus();});if(clear)b.append(clear);
  function set(next){values=next;c.commit([...values]);paint();}const fit=()=>{const h=list.firstElementChild;if(!h)return;const room=Math.max(0,b.clientWidth-(c.locked?18:Math.min(100,b.clientWidth*.5)));h.style.maxWidth=room+'px';h.style.width='max-content';for(const x of h.querySelectorAll('.cell-chip')){x.hidden=false;x.style.width='';}h.style.width=Math.min(h.scrollWidth,room)+'px';fitChips(h);};
  function paint(){list.hidden=!values.length;list.innerHTML=values.length?chips(values):'';list.setAttribute('aria-label',f.label+': '+values.join(', ')+'. Mở danh sách '+values.length+' giá trị');n.placeholder=values.length||c.locked?'':f.placeholder||'Nhập rồi nhấn Enter';clear?.sync();fit();if(ui)drawList();}
  function add(text){const parts=text.split(/[,;\n\t]+/).map(x=>x.trim()).filter(Boolean);if(!parts.length)return;const next=[...new Set([...values,...parts])];n.value='';set(next);}
  function drawList(){ui.element.innerHTML=`<header class="ff-panel-title">${values.length} giá trị</header><ul class="ff-value-list">${values.map((v,i)=>`<li><span>${esc(v)}</span>${c.locked?'':`<button type="button" class="ff-icon-button" data-remove="${i}" aria-label="Xóa ${esc(v)}">${svg('close')}</button>`}</li>`).join('')}</ul>`;}
  const open=()=>{if(ui){ui.close(true);return;}if(!values.length)return;ui=panel(c,list,{owner:b,label:'Giá trị · '+f.label,onClose(){ui=null;}});ui.element.tabIndex=-1;drawList();ui.mount();(ui.element.querySelector('button')||ui.element).focus();ui.element.onclick=e=>{const r=e.target.closest('[data-remove]');if(!r)return;const i=+r.dataset.remove;const p=ui;set(values.filter((_,x)=>x!==i));if(!values.length){p.close();n.focus();}else p.element.querySelectorAll('[data-remove]')[Math.min(i,values.length-1)].focus();};};list.onclick=open;
  n.onkeydown=e=>{if(c.locked)return;if((e.key==='Enter'||e.key===',')&&n.value.trim()){e.preventDefault();add(n.value);}else if(e.key==='Enter')e.preventDefault();else if(e.key==='Backspace'&&!n.value&&values.length)set(values.slice(0,-1));};n.onpaste=e=>{const t=e.clipboardData.getData('text/plain');if(/[,;\n\t]/.test(t)&&!c.locked){e.preventDefault();add(n.value+t);}};n.onblur=()=>{if(!c.locked)add(n.value);c.touch();};paint();
  overflowTip({host:b,signal:c.signal,touch:()=>false,truncated:()=>list.firstElementChild?.dataset.truncated==='true',text:()=>values.join(', ')});return {focus:()=>n.focus(),open,fit};
 }
 function repeatableControl(c){
  const {f}=c,wrap=el('div','ff-repeat');let rows=structuredClone(c.value||[]).map(r=>({id:r.id||crypto.randomUUID(),...r})),forms=[];const min=f.minItems||0,maxItems=f.maxItems||20;c.root.append(wrap);const save=()=>c.commit(rows.map(r=>({...r})));
  function paint(){forms.forEach(x=>x.destroy());forms=[];wrap.replaceChildren();rows.forEach((r,i)=>{const row=el('div','ff-repeat-row'),host=el('div');row.setAttribute('role','group');row.setAttribute('aria-label',(f.itemLabel||'Mục')+' '+(i+1));row.append(el('span','ff-repeat-index',String(i+1)),host);forms.push(form({element:host,fields:f.fields.map(x=>({...x,disabled:c.f.disabled||x.disabled,readOnly:c.f.readOnly||x.readOnly})),values:r,onChange:v=>{Object.assign(r,v);save();}}));if(!c.locked){const d=iconButton('trash','Xóa '+(f.itemLabel||'mục')+' '+(i+1));d.disabled=rows.length<=min;d.onclick=()=>{rows=rows.filter(x=>x!==r);save();paint();(wrap.querySelectorAll('.ff-repeat-row')[Math.min(i,rows.length-1)]?.querySelector('input,button')||wrap.querySelector('[data-repeat-add]')).focus();};row.append(d);}wrap.append(row);});
   if(!rows.length)wrap.append(el('p','ff-state',f.emptyText||'Chưa có mục nào.'));if(!c.locked){const a=el('button','btn');a.dataset.repeatAdd='';a.append(icon('plus'),document.createTextNode('Thêm '+(f.itemLabel||'mục').toLocaleLowerCase('vi')));a.disabled=rows.length>=maxItems;a.onclick=()=>{rows.push({id:crypto.randomUUID()});save();paint();forms.at(-1).focus();};wrap.append(a);}}
  paint();c.signal.addEventListener('abort',()=>forms.forEach(x=>x.destroy()));return {focus:()=>forms[0]?.focus(),error:show=>forms.map(x=>x.validate({show})).every(Boolean)?'':'Kiểm tra lại các mục được đánh dấu.'};
 }
 function tableControl(c){const host=el('div','ff-table');c.root.append(host);const lines=SEVAGO_EDITABLE_LINES.create({element:host,rows:(c.value||[]).map(r=>({...r,id:r.id||crypto.randomUUID()})),configuration:c.f.lines,readOnly:c.locked,onChange:v=>c.commit(v)});c.signal.addEventListener('abort',()=>lines.destroy());return {focus:()=>host.querySelector('input')?.focus(),error(show){if(c.locked)return '';const e=SEVAGO_EDITABLE_LINES.validate(lines.getValue(),c.f.lines);if(show)lines.setErrors(e);return Object.keys(e).length?'Kiểm tra lại các dòng được đánh dấu.':'';}};}
 function fieldsetControl(c){const host=el('div','ff-fieldset');c.root.append(host);const inner=form({element:host,fields:c.f.fields.map(x=>({...x,disabled:c.f.disabled||x.disabled,readOnly:c.f.readOnly||x.readOnly})),values:c.value||{},onChange:v=>c.commit(v)});c.signal.addEventListener('abort',()=>inner.destroy());return {focus:()=>inner.focus(),error:show=>inner.validate({show})?'':'Kiểm tra lại các trường được đánh dấu.'};}
 const CONTROLS={text:textControl,textarea:textareaControl,richtext:richControl,number:numberControl,numberrange:rangeNumberControl,unit:unitControl,picker:pickerControl,cascader:cascaderControl,choice:choiceControl,toggle:toggleControl,date:dateControl,daterange:dateRangeControl,time:timeControl,datetime:dateTimeControl,period:periodControl,duration:durationControl,scope:scopeControl,upload:uploadControl,computed:computedControl,color:colorControl,signature:signatureControl,group:groupControl,multivalue:multiValueControl,repeatable:repeatableControl,table:tableControl,fieldset:fieldsetControl};

 /* ---------- Shared Field Wrapper ---------- */
 function create({element,field,value,onChange,onError,bare=false}){
  let f=resolve(field),current=value,touched=false,shownError='',life=null,ctl=null,c=null,disposed=false;const id='ff-'+(++sequence),labelId=id+'-label',helpId=id+'-help',errorId=id+'-error';
  const root=el('div',bare?'ff-bare':'ff-field'),label=el('div','ff-label'),slot=el('div','ff-slot'),help=el('p','ff-help'),message=el('p','ff-message');help.id=helpId;message.id=errorId;message.setAttribute('aria-live','polite');if(bare)root.append(slot);else root.append(label,slot,help,message);element.append(root);let infoUI=null;
  const fit=()=>{if(!disposed)ctl?.fit?.();},observer=new (winOf(root).ResizeObserver)(()=>requestAnimationFrame(fit));observer.observe(slot);docOf(root).fonts?.ready.then(fit);
  function paintLabel(){if(bare)return;infoUI?.();const single=!['choice','upload','signature','repeatable','table','fieldset','picker','cascader','period','scope','richtext'].includes(f.control),t=el(single?'label':'span','ff-label-text');t.id=labelId;if(single)t.htmlFor=id;t.append(el('span','',f.label));if(f.required&&!f.readOnly){const s=el('span','ff-required','*');s.setAttribute('aria-hidden','true');t.append(s);}label.replaceChildren(t);
   if(f.tooltip){const b=iconButton('info','Giải thích · '+f.label,'ff-info');b.removeAttribute('title');b.setAttribute('aria-expanded','false');b.onclick=()=>{if(infoUI){infoUI();return;}const p=el('div','ff-tip ff-info-tip',f.tooltip);p.setAttribute('role','status');layer(b).append(p);const close=()=>{infoUI=null;pop.destroy();p.remove();},pop=SEVAGO_FLOATING_POPOVER.mount({element:p,anchor:b,width:260,kind:'form-tooltip',close});infoUI=close;};label.append(b);}}
  function paintMessage(text){shownError=text||'';message.textContent=shownError;message.hidden=!shownError;help.textContent=f.help||'';help.hidden=!f.help||Boolean(shownError);root.dataset.ffInvalid=String(Boolean(shownError));for(const n of c?.inputs||[])shownError?n.setAttribute('aria-invalid','true'):n.removeAttribute('aria-invalid');}
  const invalidText=()=>({number:numberError(f,'x'),numberrange:numberError(f,'x'),unit:numberError(f,'x'),time:'Nhập giờ hợp lệ từ 00:00 đến 23:59.',datetime:'Nhập giờ hợp lệ từ 00:00 đến 23:59.',duration:'Giờ và phút là số nguyên; phút từ 0 đến 59.'}[f.control]||'Giá trị không hợp lệ.');
  function check(show=true){return c?.invalid?(typeof c.invalid==='string'?c.invalid:invalidText()):validate(f,current)||(!f.disabled&&!f.readOnly&&ctl?.error?.(show))||(typeof f.validate==='function'&&!isEmpty(f,current)&&!f.disabled&&!f.readOnly?f.validate(current):'')||'';}
  function build(){
   life?.abort();c?.closePanel?.();life=new AbortController();slot.replaceChildren();root.dataset.ffType=typeOf(f);if(f.key)root.dataset.ffField=f.key;root.dataset.ffState=f.disabled?'disabled':f.readOnly?'readonly':f.loading?'loading':'default';f.forceState?root.dataset.ffForce=f.forceState:delete root.dataset.ffForce;root.classList.toggle('ff-wide',Boolean(f.span===2||composite.has(f.control)));
   c={f,id,labelId,describe:bare?f.describedBy||'':helpId+' '+errorId,root:slot,value:current,locked:Boolean(f.disabled||f.readOnly),inputs:[],signal:life.signal,invalid:false,closePanel:null,fit,commit(v){current=v;c.value=v;if(touched||shownError)paintMessage(f.error||check(false));onChange?.(v);},touch(){if(disposed||c.locked)return;touched=true;paintMessage(f.error||check(false));onError?.();}};
   ctl=CONTROLS[f.control](c);paintLabel();paintMessage(f.error||(touched?check(false):''));requestAnimationFrame(fit);
  }
  build();
  return Object.freeze({element:root,getValue:()=>current,getField:()=>({...f}),focus:()=>ctl.focus?.(),open:()=>{if(ctl.open)ctl.open();else ctl.focus?.();},canOpen:()=>Boolean(ctl.open),fit,
   setValue(v){const draft=root.querySelector('[data-ff-draft]');if(draft){root.dataset.ffExternalPending=JSON.stringify(v??null);paintMessage(draft.dataset.ffDraft+' Đã có giá trị mới từ hệ thống ('+(NUM.format(v,numberConfig(f))||'—')+'); bản nháp được giữ.');return;}delete root.dataset.ffExternalPending;current=v;touched=false;build();},/* STD-NUM-001 NUM-23: an external value never silently replaces a number draft. */update(patch,...next){f=resolve({...field,...f,...patch});if(next.length)current=next[0];build();},
   validate({show=true}={}){const e=check(show);if(show){touched=true;paintMessage(f.error||e);}return e;},error:()=>shownError,
   destroy(){if(disposed)return;disposed=true;c.closePanel?.();infoUI?.();life.abort();observer.disconnect();root.remove();}});
 }
 /* Field Schema -> form. visible/options/disabled/required/help accept functions of the record; compute derives a value. */
 function form({element,fields,values={},onChange}){
  const host=el('div','ff-form'),record={...values},items=new Map();element.append(host);const dynamic=['visible','options','disabled','required','readOnly','help','label','loading'];
  const state=f=>{const out={...f};for(const k of dynamic)if(typeof f[k]==='function')out[k]=f[k](record);return out;},signature=f=>JSON.stringify(dynamic.filter(k=>k!=='visible').map(k=>f[k]));
  for(const f of fields)if(f.compute)record[f.key]=f.compute(record);
  for(const f of fields){const s=state(f),slot=el('div',f.span===2||composite.has(spec(f)[0])?'ff-cell ff-wide':'ff-cell');slot.hidden=s.visible===false;host.append(slot);items.set(f.key,{f,slot,sign:signature(s),control:create({element:slot,field:s,value:record[f.key],onChange:v=>{record[f.key]=v;sync(f.key);onChange?.({...record},f.key);}})});}
  function sync(changed){let again=false;for(const [key,item]of items){const {f,control}=item,s=state(f);item.slot.hidden=s.visible===false;
    if(key!==changed&&[].concat(f.dependsOn||[]).includes(changed)){const allowed=typeof f.options==='function'?new Set((f.tree?flatten(s.options||[]):options(s)).map(o=>o.value)):null,v=record[key],next=Array.isArray(v)?v.filter(x=>!allowed||allowed.has(String(x))):!allowed||allowed.has(String(v))?v:'';if(JSON.stringify(next)!==JSON.stringify(v)){record[key]=next;item.sign='';again=key;}}
    if(f.compute){const v=f.compute(record);if(v!==record[key]){record[key]=v;control.setValue(v);}}
    const sign=signature(s);if(key!==changed&&sign!==item.sign){item.sign=sign;if(control.getValue()!==record[key])control.setValue(record[key]);control.update(s);}}
   if(again)sync(again);}
  return Object.freeze({element:host,getValue:()=>({...record}),field:key=>items.get(key)?.control,focus:()=>[...items.values()].find(i=>!i.slot.hidden)?.control.focus(),validate({show=true}={}){let first=null;for(const i of items.values()){if(i.slot.hidden)continue;if(i.control.validate({show})&&!first)first=i.control;}if(show&&first)first.focus();return !first;},destroy(){items.forEach(i=>i.control.destroy());host.remove();}});
 }

 /* ---------- Adoption: screens that already render native controls ----------
    `watch(root)` shows the Shared Field in place of every <select>, number and date-time input under root, now and
    after each re-render. The native element stays in the DOM as value holder and event source, so page logic,
    validation, permissions and test hooks are unchanged. data-ff-skip opts one control out.
    A text input is written as <span class="ff-control" data-ff-text="search"><input class="ff-input"></span>. */
 const NATIVE='select:not([data-ff-skip],.ff-unit),input[type=number]:not([data-ff-skip]),input[type=datetime-local]:not([data-ff-skip])',owners=new WeakMap();
 // Writing an unchanged attribute still notifies observers: only real changes are written.
 const setHidden=(n,v)=>{if(n.hidden!==v)n.hidden=v;};
 const labelText=n=>{if(n.getAttribute('aria-label'))return n.getAttribute('aria-label');const l=n.labels?.[0]?.cloneNode(true);l?.querySelectorAll('select,input,textarea,button,small,.ff-attached').forEach(x=>x.remove());return (l?.textContent||n.title||'giá trị').replace(/\*/g,'').trim();};
 function attach(native,configure){
  if(owners.has(native))return owners.get(native);
  const doc=docOf(native),win=winOf(native),select=native.tagName==='SELECT',number=native.type==='number',proto=Object.getOwnPropertyDescriptor((select?win.HTMLSelectElement:win.HTMLInputElement).prototype,'value'),own=Object.getOwnPropertyDescriptor(native,'value'),held=own||proto;
  const host=doc.createElement('span');host.className='ff-attached';host.dataset.ffFor=[...native.classList].filter(x=>x!=='control').join(' ');owners.set(host,native);
  // Keep the width the screen gave the native control; the shared type size is 14px.
  const css=win.getComputedStyle(native),parent=native.parentElement,box=win.getComputedStyle(parent),room=parent.clientWidth-parseFloat(box.paddingLeft)-parseFloat(box.paddingRight),w=native.offsetWidth;
  if(css.flexGrow>0){host.style.flex=css.flex;host.classList.add('is-fluid');}else if(!w||w>=room-2||native.multiple||/grid/.test(box.display))host.classList.add('is-fluid');else host.style.width=(select?Math.min(parseFloat(css.maxWidth)||Infinity,Math.max(Math.ceil(w*14/(parseFloat(css.fontSize)||14))+12,Math.ceil((w-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight)-20)*14/(parseFloat(css.fontSize)||14))+48)):Math.max(w,72))+'px';
  const items=()=>[...native.options].filter(o=>!o.hidden),empty=()=>select&&!native.multiple?items().find(o=>o.value===''):null,hint=()=>{const o=empty();return o&&(o.disabled||/^(chọn|--|—)/i.test(o.textContent.trim()))?o:null;};
  function field(){
   const base={label:labelText(native),ariaLabel:labelText(native),disabled:native.matches(':disabled'),readOnly:Boolean(native.readOnly),ariaRequired:native.required||native.getAttribute('aria-required')==='true',describedBy:native.getAttribute('aria-describedby')||'',error:native.getAttribute('aria-invalid')==='true'?' ':'',placeholder:native.placeholder||'',clearable:false};
   if(select){const h=hint(),options=items().filter(o=>o!==h).map(o=>({value:o.value,label:o.textContent.trim()||'(Trống)',disabled:o.disabled}));Object.assign(base,{type:native.multiple?'multiselect':'select',options,placeholder:h?.textContent.trim(),clearable:native.multiple||Boolean(h&&!h.disabled),searchable:options.length>8,panelWidth:200});}
   else if(number){const step=native.step==='any'?null:Number(native.step||1),places=step===null?10:NUM.parse(step).scale||0,limit=k=>native[k]===''?undefined:Number(native[k]);Object.assign(base,{type:'decimal',numberFormat:{decimalPlaces:places,trailingZero:false},step:step||1,min:limit('min'),max:limit('max')});
    // A screen may declare the STD-NUM-001 schema on the native input (data-number-format), e.g. Editable Lines.
    if(native.dataset.numberFormat)try{const d=JSON.parse(native.dataset.numberFormat);Object.assign(base,{numberFormat:d.numberFormat,min:d.min,max:d.max,allowNegative:d.allowNegative,step:undefined});}catch{}}
   else base.type='datetime';
   return {...base,...configure?.(native,base)};
  }
  const read=()=>native.multiple?[...native.selectedOptions].map(o=>o.value):number?held.get.call(native)===''?null:numeric(held.get.call(native)):select?held.get.call(native):held.get.call(native).slice(0,16);
  const sign=(f=field())=>JSON.stringify([f,read()]);let last='',control=null,writing=false,disposed=false,changed=false,queued=false;
  const fire=name=>native.dispatchEvent(new win.Event(name,{bubbles:true}));
  function write(v){
   if(native.multiple)for(const o of native.options)o.selected=v.includes(o.value);else proto.set.call(native,number?v==null?'':NUM.parse(v).canonical??'':v);
   // An invalid number draft is not an empty value: the screen can block saving (STD-NUM-001 §5).
   if(number){const d=host.querySelector('[data-ff-draft]')?.dataset.ffDraft;if(d){native.dataset.ffDraftInvalid=d;native.setCustomValidity?.(d);}else{delete native.dataset.ffDraftInvalid;native.setCustomValidity?.('');}}
   const scope=native.getRootNode(),kind=native.tagName,id=native.id,place=[...scope.querySelectorAll(kind)].indexOf(native);last=sign();writing=true;changed=true;
   try{fire('input');if(select)fire('change');}finally{writing=false;}
   // The screen may redraw itself on change: keyboard focus continues on the same control.
   if(!native.isConnected)queueMicrotask(()=>{const next=id&&scope.getElementById?.(id)||scope.querySelectorAll(kind)[place];const now=(next||scope.body||native).ownerDocument.activeElement;if(next&&(!now||now===docOf(next).body))owners.get(next)?.focus();});else if(select)sync();
  }
  function sync(){
   if(disposed||writing)return;if(native.isConnected&&native.nextSibling!==host&&!host.isConnected)native.after(host);setHidden(host,native.hidden);const f=field(),s=sign(f);if(s===last)return;const active=host.contains(docOf(host).activeElement);
   if(active&&!select&&!f.disabled)return;last=s;if(control)control.update(f,read());else control=create({element:host,field:f,value:read(),bare:true,onChange:write,onError(){if(!select&&changed){changed=false;fire('change');}queueMicrotask(sync);}});
   if(active&&!f.disabled)control.focus();
  }
  const later=()=>{if(!queued){queued=true;queueMicrotask(()=>{queued=false;sync();});}};
  const focusedFirst=focused(native);native.after(host);sync();native.dataset.ffNative='';native.setAttribute('aria-hidden','true');const tab=native.getAttribute('tabindex');native.tabIndex=-1;
  // Scripts that assign select.value / input.value keep working and stay visible.
  Object.defineProperty(native,'value',{configurable:true,enumerable:true,get(){return held.get.call(this);},set(v){held.set.call(this,v);later();}});
  const life=new win.AbortController(),{signal}=life;native.addEventListener('focus',()=>control.focus(),{signal});native.addEventListener('change',later,{signal});native.addEventListener('input',later,{signal});
  if(select)host.addEventListener('click',e=>e.preventDefault(),{signal});
  // Screens that commit a value on blur keep working: the native element reports the blur (Enter commits too).
  const left=()=>queueMicrotask(()=>{if(!disposed&&native.isConnected)native.dispatchEvent(new win.FocusEvent('focusout',{bubbles:true}));});
  if(!select){host.addEventListener('focusout',e=>{if(!host.contains(e.relatedTarget))left();},{signal});host.addEventListener('keydown',e=>{if(e.key==='Enter')left();},{signal});}
  if(focusedFirst)control.focus();
  const bridge=Object.freeze({native,element:host,control,sync,focus:()=>control.focus(),destroy(){if(disposed)return;disposed=true;life.abort();owners.delete(native);control.destroy();host.remove();delete native.dataset.ffNative;native.removeAttribute('aria-hidden');tab===null?native.removeAttribute('tabindex'):native.setAttribute('tabindex',tab);own?Object.defineProperty(native,'value',own):delete native.value;}});
  owners.set(native,bridge);return bridge;
 }
 function hydrateText(b){
  if(owners.has(b))return null;const n=b.querySelector('input'),life=new (winOf(b).AbortController)(),{signal}=life,kind=b.dataset.ffText,added=[];b.dataset.popoverReference='';
  if(kind){const lead=icon(kind,16,'ff-lead');b.prepend(lead);added.push(lead);}
  let clear=null;if(b.dataset.ffClear!=='false'){clear=iconButton('close',b.dataset.ffClear||'Xóa '+(n.getAttribute('aria-label')||'nội dung').toLocaleLowerCase('vi'),'ff-icon-button ff-clear');clear.tabIndex=-1;clear.onclick=()=>{Object.getOwnPropertyDescriptor(winOf(b).HTMLInputElement.prototype,'value').set.call(n,'');n.dispatchEvent(new (winOf(b).Event)('input',{bubbles:true}));n.focus();};n.after(clear);added.push(clear);}
  const sync=()=>{if(clear)setHidden(clear,!n.value||n.disabled||n.readOnly);b.dataset.ffState=n.disabled?'disabled':n.readOnly?'readonly':'default';};n.addEventListener('input',sync,{signal});overflowTip({host:b,signal,truncated:()=>clipped(n),text:()=>n.value});sync();
  const bridge={native:n,element:b,sync,destroy(){life.abort();owners.delete(b);added.forEach(x=>x.remove());}};owners.set(b,bridge);return bridge;
 }
 function watch(root,{configure}={}){
  const win=winOf(root),live=new Set();let disposed=false,frame=0;
  function scan(){
   if(disposed)return;for(const x of live)if(!root.contains(x.native)){x.destroy();live.delete(x);}
   for(const n of root.querySelectorAll(NATIVE))if(!n.closest('.ff-attached,.ff-field,.ff-bare')){const known=owners.get(n);known?known.sync():live.add(attach(n,configure));}
   for(const b of root.querySelectorAll('.ff-control[data-ff-text]')){const known=owners.get(b);known?known.sync():live.add(hydrateText(b));}
  }
  const observer=new win.MutationObserver(scan);observer.observe(root,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','readonly','hidden','aria-invalid','aria-label','placeholder','value']});
  // State kept in properties only (for example option.selected) is read back after the interaction.
  const life=new win.AbortController(),soon=()=>{if(!frame)frame=win.requestAnimationFrame(()=>{frame=0;scan();});};for(const name of ['click','change','keyup'])root.addEventListener(name,soon,{signal:life.signal});
  scan();return Object.freeze({scan,destroy(){if(disposed)return;disposed=true;observer.disconnect();life.abort();win.cancelAnimationFrame(frame);live.forEach(x=>x.destroy());live.clear();}});
 }
 const sourceOf=n=>{const h=n?.closest?.('.ff-attached');return h?owners.get(h)||null:null;};
 return Object.freeze({types:Object.freeze(Object.keys(TYPES)),create,form,validate,resolve,isEmpty,fitChips,pathCandidates,attach,watch,sourceOf,
  // Shared Tooltip (additive 2026-12-28): the same .ff-tip surface and delays for any host, e.g. Avatar Group.
  tooltip:({host,text,signal,at,className=''})=>overflowTip({host,text:typeof text==='function'?text:()=>text,truncated:()=>true,signal,at,className})});
})();
