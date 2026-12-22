/* SEVAGO Keyboard Shortcuts — one dispatcher per document.
   A shortcut is a property of an existing shared Button: data-shortcut="F2" (several: "F8 Mod+S").
   Pressing it clicks that Button, so click and key share the same handler, permission and validation.
   Scope order: Modal / Popup → Field → Table → Form → Page → Global. */
window.SEVAGO_SHORTCUTS=(()=>{
 'use strict';
 const MAC=/Mac|iPhone|iPad|iPod/.test(navigator.platform||navigator.userAgent||'');
 const RANK=Object.freeze({modal:6,field:5,table:4,form:3,page:2,global:1});
 // Keys the browser or operating system keeps (or that users rely on). A Button cannot claim them.
 const RESERVED=Object.freeze({F1:'Trợ giúp của trình duyệt',F3:'Tìm trong trang',F5:'Tải lại trang',F6:'Thanh địa chỉ',F7:'Caret Browsing',F10:'Menu trình duyệt (Windows)',F11:'Toàn màn hình',F12:'DevTools','Mod+W':'Đóng tab','Mod+T':'Mở tab','Mod+N':'Cửa sổ mới','Mod+R':'Tải lại trang','Mod+L':'Thanh địa chỉ','Mod+D':'Đánh dấu trang','Mod+P':'In trang','Mod+F':'Tìm kiếm (Master Table dùng)','Mod+H':'Lịch sử / ẩn ứng dụng','Mod+Q':'Thoát ứng dụng (macOS)','Mod+Tab':'Chuyển tab','Alt+F4':'Đóng cửa sổ (Windows)','Mod+C':'Sao chép (component tự xử lý)','Mod+V':'Dán (component tự xử lý)','Mod+X':'Cắt','Mod+A':'Chọn tất cả','Mod+Z':'Hoàn tác',Tab:'Chuyển focus',Enter:'Xác nhận giá trị của field'});
 const LAYER='dialog[open],[role=dialog]:not(.sevago-record-layout),[role=alertdialog],[aria-modal=true],.popover,.ff-panel,.bag-scope-popover,.sevago-modal-portal[open]';
 const FORM='.sevago-record-layout,form,[data-shortcut-form]',TABLE='.sevago-editable-lines,[data-shortcut-table]',PAGE='[data-page-id],.sevago-data-page,.sevago-config-page';
 const TEXT=/^(text|search|email|tel|url|password|number|date|datetime-local|month|time|week)$/;
 const state=new WeakMap(),signature=b=>[b.dataset.shortcut,b.dataset.shortcutLabel,b.dataset.showShortcut,b.dataset.tooltip].join('|'),allowedBy=new WeakMap(),warned=new Set(),documents=new WeakSet();

 // "F2", "Mod+Enter", "Shift+F8". Mod = Ctrl on Windows/Linux, Cmd on macOS (both accepted on either).
 function normalize(text){const parts=String(text).split('+').map(s=>s.trim()).filter(Boolean),key=parts.pop()||'',mods=new Set(parts.map(m=>({ctrl:'Mod',control:'Mod',cmd:'Mod',meta:'Mod',command:'Mod',mod:'Mod',shift:'Shift',alt:'Alt',option:'Alt'})[m.toLowerCase()]||m));
  const k={esc:'Escape',escape:'Escape',return:'Enter',enter:'Enter'}[key.toLowerCase()]||(key.length===1?key.toUpperCase():key[0].toUpperCase()+key.slice(1));return [...['Mod','Alt','Shift'].filter(m=>mods.has(m)),k].join('+');}
 const combos=b=>String(b.dataset.shortcut||'').split(/\s+/).filter(Boolean).map(normalize);
 function fromEvent(e){if(['Control','Meta','Shift','Alt','Dead','Process','Unidentified'].includes(e.key))return '';const key=e.key==='Esc'?'Escape':e.key.length===1?e.key.toUpperCase():e.key;return [e.ctrlKey||e.metaKey?'Mod':'',e.altKey?'Alt':'',e.shiftKey?'Shift':'',key].filter(Boolean).join('+');}
 const label=c=>c.split('+').map(p=>p==='Mod'?(MAC?'⌘':'Ctrl'):p==='Escape'?'Esc':p==='Alt'?(MAC?'⌥':'Alt'):p==='Shift'?(MAC?'⇧':'Shift'):p).join(' + ');
 const aria=c=>c.split('+').map(p=>p==='Mod'?(MAC?'Meta':'Control'):p).join('+');
 function check(text){const c=normalize(text);if(RESERVED[c])return {ok:false,combo:c,reason:`${label(c)} được dành cho: ${RESERVED[c]}.`};if(/^(Shift\+)?[A-Z0-9]$/.test(c))return {ok:false,combo:c,reason:'Phím ký tự sẽ chặn việc gõ chữ.'};return {ok:true,combo:c,reason:''};}

 const visible=n=>Boolean(n?.getClientRects().length)&&getComputedStyle(n).visibility!=='hidden';
 function scopeOf(b){const s=b.dataset.shortcutScope;if(s&&RANK[s])return s;if(b.closest(LAYER))return 'modal';if(b.closest(TABLE))return 'table';if(b.closest(FORM))return 'form';if(b.closest(PAGE))return 'page';return 'global';}
 function rootOf(b,scope){if(b.dataset.shortcutRoot)return b.closest(b.dataset.shortcutRoot)||b.ownerDocument.body;return (scope==='modal'?b.closest(LAYER):scope==='table'?b.closest(TABLE):scope==='form'?b.closest(FORM):scope==='page'?b.closest(PAGE):scope==='field'?b.closest('.ff-field,.sr-field,[data-shortcut-field]'):null)||b.ownerDocument.body;}
 // An action moved into the Page Header overflow still exists: it is checked through its header.
 function present(b){if(!b.isConnected||b.closest('[hidden]'))return false;const bank=b.closest('.sevago-page-action-bank');if(bank)return visible(bank.parentElement);return visible(b)&&!b.closest('[inert],[aria-hidden=true]');}
 // The reason a shortcut does not run; '' when it may run.
 function blocked(b){if(!present(b))return 'Action không hiển thị trên trang hiện tại.';if(b.getAttribute('aria-busy')==='true'||'loading' in b.dataset||b.closest('[aria-busy=true]'))return 'Action đang xử lý.';if(b.disabled||b.getAttribute('aria-disabled')==='true'){const own=b.dataset.disabledReason||(b.title&&!b.title.endsWith('('+b.dataset.shortcutText+')')?b.title:'');return own||'Action đang bị vô hiệu hóa.';}const allow=allowedBy.get(b);if(allow&&allow()!==true)return 'Không có quyền thực hiện.';return '';}
 function editable(n){if(!n||n.nodeType!==1)return false;if(n.isContentEditable)return true;if(n.tagName==='TEXTAREA'||n.tagName==='SELECT')return true;if(n.tagName==='INPUT')return TEXT.test(n.type||'text');return /^(combobox|textbox|searchbox|spinbutton)$/.test(n.getAttribute('role')||'');}
 // Open layers nest in document order (a list inside a dialog comes after it): the last visible one is on top.
 function topLayer(doc){return [...doc.querySelectorAll(LAYER)].filter(n=>visible(n)&&!n.closest('.sevago-page-action-bank')).at(-1)||null;}

 function decorate(b){
  if(b.tagName!=='BUTTON'&&b.getAttribute('role')!=='button')return;const list=combos(b),c=list[0];b.querySelectorAll(':scope>.sevago-kbd').forEach(k=>k.remove());state.set(b,{sig:signature(b),badge:false});
  if(!c){b.removeAttribute('aria-keyshortcuts');return;}
  for(const x of list){const r=check(x);if(!r.ok&&!warned.has(x)){warned.add(x);console.warn('[SEVAGO_SHORTCUTS] '+r.reason,b);}}
  const usable=list.filter(x=>check(x).ok);if(!usable.length){b.removeAttribute('aria-keyshortcuts');return;}
  b.setAttribute('aria-keyshortcuts',usable.map(aria).join(' '));
  const text=b.dataset.shortcutLabel||label(usable[0]),name=(b.dataset.tooltip||b.getAttribute('aria-label')||b.textContent).trim();b.dataset.shortcutText=text;
  if(!b.disabled&&!b.dataset.titleOwned){const base=b.dataset.tooltip||b.title.replace(/ \([^()]*\)$/,'')||name;b.title=base?`${base} (${text})`:text;}
  // Icon-only Buttons keep their size: the shortcut is shown in the tooltip only.
  const iconOnly=![...b.childNodes].some(n=>n.nodeType===3?n.textContent.trim():n.nodeType===1&&!n.matches('.sevago-icon,.ico,svg,img')&&n.textContent.trim());
  if(b.dataset.showShortcut==='false'||iconOnly)return;
  state.get(b).badge=true;const k=b.ownerDocument.createElement('kbd');k.className='sevago-kbd';k.setAttribute('aria-hidden','true');k.textContent=text;b.append(k);
  const gap=parseFloat(getComputedStyle(b).columnGap)||0;if(b.isConnected&&gap!==8)k.style.marginLeft=(8-gap)+'px';
 }
 function setLabel(b,text){const n=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim())||[...b.childNodes].find(n=>n.nodeType===1&&!n.matches('.sevago-icon,.ico,.sevago-kbd'));if(n)n.textContent=text;else b.insertBefore(b.ownerDocument.createTextNode(text),b.querySelector('.sevago-kbd'));}

 /* Shared Button properties: shortcut, shortcutLabel, showShortcut, tooltip, scope, allowed(). */
 function configure(b,{shortcut,shortcutLabel,showShortcut=true,tooltip,scope,allowed}={}){
  if(shortcut!==undefined){if(shortcut)b.dataset.shortcut=Array.isArray(shortcut)?shortcut.join(' '):shortcut;else delete b.dataset.shortcut;}
  if(shortcutLabel)b.dataset.shortcutLabel=shortcutLabel;if(showShortcut===false)b.dataset.showShortcut='false';if(tooltip)b.dataset.tooltip=tooltip;if(scope)b.dataset.shortcutScope=scope;if(allowed)allowedBy.set(b,allowed);decorate(b);return b;
 }

 function candidates(doc,combo){return [...doc.querySelectorAll('[data-shortcut]')].filter(b=>combos(b).includes(combo)&&check(combo).ok);}
 function resolve(doc,combo,active=doc.activeElement){
  let list=candidates(doc,combo).map(b=>{const scope=scopeOf(b);return {button:b,scope,root:rootOf(b,scope)};});if(!list.length)return {match:null,reason:'none'};
  const layer=topLayer(doc);if(layer){list=list.filter(x=>layer.contains(x.button));if(!list.length)return {match:null,reason:'layer'};}
  const typing=editable(active)&&active!==doc.body;
  list=list.filter(x=>{if(!present(x.button))return false;if(x.scope==='page'||x.scope==='global')return !typing&&(!active||active===doc.body||!active.closest(FORM+','+TABLE)||x.root.contains(active)||!x.root.querySelector(FORM));
   if(x.scope==='field'||x.scope==='table')return x.root.contains(active);if(x.scope==='form')return x.root.contains(active)||!active||active===doc.body||!active.closest(FORM);return true;});
  if(!list.length)return {match:null,reason:typing?'typing':'scope'};
  const depth=n=>{let d=0;while(n=n.parentElement)d++;return d;};list.sort((a,b)=>RANK[b.scope]-RANK[a.scope]||depth(b.root)-depth(a.root));
  const top=list[0],same=list.filter(x=>x.scope===top.scope&&x.root===top.root);if(same.length>1&&!warned.has('dup:'+combo)){warned.add('dup:'+combo);console.warn(`[SEVAGO_SHORTCUTS] ${label(combo)} được gán cho ${same.length} Button trong cùng phạm vi; dùng Button đầu tiên.`,same.map(x=>x.button));}
  return {match:top,reason:blocked(top.button)};
 }
 const last=new WeakMap();
 function onKeydown(e){
  const doc=e.target?.ownerDocument||e.currentTarget;if(e.defaultPrevented||e.isComposing||e.keyCode===229)return;const combo=fromEvent(e);if(!combo||!doc.querySelector('[data-shortcut]'))return;
  const active=doc.activeElement;
  // Esc leaves the field being edited first: one layer per key press.
  if(combo==='Escape'&&editable(active)&&active.closest(FORM)&&!active.closest(LAYER)){if(candidates(doc,combo).some(b=>active.closest(FORM).contains(b))){e.preventDefault();active.blur();last.set(doc,{combo,result:'field'});}return;}
  const {match,reason}=resolve(doc,combo,active);if(!match){last.set(doc,{combo,result:reason});return;}
  if(e.repeat){e.preventDefault();last.set(doc,{combo,result:'repeat'});return;}
  if(reason){if(combo!=='Escape')e.preventDefault();last.set(doc,{combo,result:'blocked',reason,button:match.button});return;}
  e.preventDefault();e.stopPropagation();last.set(doc,{combo,result:'run',button:match.button,scope:match.scope,time:performance.now()});match.button.click();
 }
 function attach(doc=document){if(documents.has(doc))return;documents.add(doc);doc.addEventListener('keydown',onKeydown);
  // Decorate Buttons as they mount; unmounted Buttons simply stop matching (no listener per Button).
  let frame=0;const run=()=>{frame=0;for(const b of doc.querySelectorAll('[data-shortcut]')){const s=state.get(b);if(!s||s.sig!==signature(b)||s.badge&&!b.querySelector(':scope>.sevago-kbd'))decorate(b);}};
  new (doc.defaultView.MutationObserver)(()=>{if(!frame)frame=doc.defaultView.requestAnimationFrame(run);}).observe(doc.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['data-shortcut','data-shortcut-label','data-show-shortcut','data-tooltip']});run();}
 // Development aid used by the demo and tests: duplicate and reserved shortcuts on the current screen.
 function audit(root=document){const doc=root.ownerDocument||root,out=[];const seen=new Map();for(const b of root.querySelectorAll('[data-shortcut]')){for(const c of combos(b)){const r=check(c);if(!r.ok){out.push({combo:c,problem:'reserved',reason:r.reason,buttons:[b]});continue;}if(!present(b))continue;const scope=scopeOf(b),key=c+'|'+scope+'|'+[...doc.querySelectorAll('*')].indexOf(rootOf(b,scope));seen.set(key,[...(seen.get(key)||[]),b]);}}
  for(const [k,b]of seen)if(b.length>1)out.push({combo:k.split('|')[0],problem:'duplicate',reason:`${b.length} Button cùng phạm vi ${k.split('|')[1]}.`,buttons:b});return out;}
 const api=Object.freeze({handle:onKeydown,mac:MAC,ranks:RANK,reserved:RESERVED,normalize,label,check,configure,decorate,setLabel,attach,audit,resolve:(combo,doc=document)=>resolve(doc,normalize(combo)),blocked,last:(doc=document)=>last.get(doc)||null,scopeOf});
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>attach(document));else attach(document);
 return api;
})();
