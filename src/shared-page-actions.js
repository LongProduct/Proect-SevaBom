/* Page Header action allocation over original shared Button nodes/callbacks. */
(()=>{
'use strict';
function mount({element,left}){
 const doc=element.ownerDocument,win=doc.defaultView,abort=new win.AbortController(),{signal}=abort;
 const bank=doc.createElement('div');bank.className='sevago-page-action-bank';bank.inert=true;bank.setAttribute('aria-hidden','true');element.append(bank);
 let observedParents=false;let entries=[],slot=null,trigger=null,menu=null,floating=null,raf=0,destroyed=false,rendering=false;
 const originals=new WeakMap();
 const setClass=(node,name,on)=>{if(node.classList.contains(name)!==on)node.classList.toggle(name,on);};
 function original(node){if(!originals.has(node))originals.set(node,{primary:node.classList.contains('primary'),btn:node.classList.contains('btn'),role:node.getAttribute('role'),tabindex:node.getAttribute('tabindex')});return originals.get(node);}
 function normal(item,index){const node=item?.nodeType?item:item?.element||item?.node;if(!node||node.tagName!=='BUTTON')throw Error('Page action requires an existing Button element');const saved=original(node);return {node,priority:Number(item?.nodeType?node.dataset.actionPriority:item.priority??node.dataset.actionPriority)||0,primary:item?.nodeType?saved.primary:item.primary??saved.primary,visible:item?.nodeType?true:item.visible??true,leading:item?.nodeType?false:item.leading===true,overflow:item?.nodeType?false:item.overflow===true,index};}
 const available=e=>(typeof e.visible==='function'?e.visible()===true:e.visible!==false)&&!e.node.hidden&&e.node.getAttribute('aria-hidden')!=='true'&&win.getComputedStyle(e.node).display!=='none';
 const ordered=()=>entries.filter(available).sort((a,b)=>b.priority-a.priority||a.index-b.index);
 function restoreRole(node){const s=original(node);for(const [key,value]of [['role',s.role],['tabindex',s.tabindex]])if(value==null){if(node.hasAttribute(key))node.removeAttribute(key);}else if(node.getAttribute(key)!==value)node.setAttribute(key,value);}
 function restore(node){const s=original(node);restoreRole(node);setClass(node,'primary',s.primary);setClass(node,'btn',s.btn);delete node.dataset.headerAction;}
 function close(){if(!menu)return;floating?.destroy();floating=null;for(const e of entries)if(menu.contains(e.node)){restoreRole(e.node);bank.append(e.node);}menu.remove();menu=null;trigger?.setAttribute('aria-expanded','false');}
 function ensureSlot(){if(slot)return;slot=doc.createElement('div');slot.className='sevago-page-actions';slot.setAttribute('role','group');slot.setAttribute('aria-label','Thao tác trang');trigger=doc.createElement('button');trigger.type='button';trigger.className='btn sevago-page-action-overflow';trigger.dataset.pageActionOverflow='';trigger.setAttribute('aria-label','Thao tác khác của trang');trigger.title='Thao tác khác';trigger.setAttribute('aria-haspopup','menu');trigger.setAttribute('aria-expanded','false');trigger.append(SEVAGO_ICON.create({name:'more',size:16,fill:0,weight:400,grade:0,opticalSize:20},{document:doc}));trigger.onclick=()=>menu?close():open();element.append(slot);}
 function open(){render();if(!trigger?.isConnected||!trigger.parentElement||!entries.some(e=>available(e)&&e.node.parentElement===bank))return;
  menu=doc.createElement('section');menu.className='popover sevago-dropdown-menu sevago-page-action-menu';menu.setAttribute('role','menu');menu.setAttribute('aria-label','Thao tác khác của trang');
  const content=doc.createElement('div');content.className='popover-content';menu.append(content);doc.body.append(menu);fillMenu(content);
  menu.addEventListener('click',e=>{const button=e.target.closest('button');if(button&&!button.disabled&&button.getAttribute('aria-disabled')!=='true')close();});
  menu.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;e.preventDefault();const buttons=[...menu.querySelectorAll('button:not(:disabled):not([aria-disabled=true])')],at=buttons.indexOf(doc.activeElement),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:(at+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;buttons[next]?.focus();});
  floating=SEVAGO_FLOATING_POPOVER.mount({element:menu,anchor:trigger,width:260,placement:'bottom-end',kind:'page-actions',close});
  menu.querySelector('button:not(:disabled):not([aria-disabled=true])')?.focus({preventScroll:true});
 }
 function fillMenu(content){const overflow=ordered().filter(e=>e.node.parentElement!==slot);for(const e of entries)if(menu?.contains(e.node)&&!overflow.includes(e)){restoreRole(e.node);bank.append(e.node);}overflow.forEach((e,i)=>{if(e.node.getAttribute('role')!=='menuitem')e.node.setAttribute('role','menuitem');if(content.children[i]!==e.node)content.insertBefore(e.node,content.children[i]||null);});if(!overflow.length)close();}
 function render(){if(destroyed||rendering)return;rendering=true;
  if(!element.getClientRects().length)close();if(element.parentElement&&!observedParents){observedParents=true;for(let n=element.parentElement;n;n=n.parentElement)lifecycle.observe(n,{attributes:true,attributeFilter:['hidden','class']});}
  // Additive (2026-12-25): `leading:true` items (page view controls such as the Overview Toggle) render first and do not
  // take the single secondary slot; without leading items the allocation is unchanged.
  // Additive (2026-12-29, Detail Layout V2): `overflow:true` items always stay in More (never take a direct slot).
  const valid=ordered(),leading=valid.filter(e=>e.leading&&!e.primary),rest=valid.filter(e=>!leading.includes(e)&&!e.overflow),primary=rest.find(e=>e.primary),preferred=[...leading,...(primary?[...rest.filter(e=>e!==primary).slice(0,1),primary]:rest.slice(0,2))];
  for(const e of entries){const node=e.node;setClass(node,'primary',e===primary);setClass(node,'btn',e!==primary);node.dataset.headerAction=e===primary?'primary':'secondary';}
  if(!valid.length){close();for(const e of entries)if(e.node.parentElement!==bank){restoreRole(e.node);bank.append(e.node);}slot?.remove();slot=trigger=null;rendering=false;return;}
  ensureSlot();
  // The bank renders only for intrinsic measurement; inert/aria-hidden/visibility
  // keep it out of navigation and layout. No cloned business action exists.
  const widths=new Map(valid.map(e=>{e.node.dataset.headerMeasuring='';const width=Math.ceil(e.node.getBoundingClientRect().width);delete e.node.dataset.headerMeasuring;return [e,width];}));
  const room=element.clientWidth,scope=left.querySelector('.sevago-page-scope'),scopeWidth=scope&&!scope.hidden?Math.min(96,scope.scrollWidth)+12:0,titleWidth=Math.min(72,left.querySelector('h1')?.scrollWidth||0),keep=[...left.querySelectorAll('[data-header-keep]')].filter(n=>!n.hidden&&n.getClientRects().length),reserve=keep.length?Math.min(keep.reduce((sum,n)=>sum+Math.ceil(n.scrollWidth)+8,0)+titleWidth,Math.max(0,room-40)):Math.min(Math.max(32,titleWidth+scopeWidth),Math.max(0,room-40));
  // Opt-in (2026-12-29, Record Header): elements marked [data-header-keep] (Back, Code, Status Group) never shrink, so their full
  // width is reserved and extra actions move to More first. Headers without the marker keep the reservation above unchanged.
  const direct=[...preferred],needed=()=>direct.reduce((sum,e)=>sum+widths.get(e),0)+Math.max(0,direct.length-1)*8+(valid.length>direct.length?32+(direct.length?8:0):0);
  while(direct.length&&needed()+reserve+12>room){const secondary=direct.findIndex(e=>e!==primary&&!e.leading),lead=direct.findIndex(e=>e.leading);direct.splice(secondary>=0?secondary:lead>=0?lead:0,1);}
  for(const e of entries){const inDirect=direct.includes(e);if(inDirect){restoreRole(e.node);if(e.node.parentElement!==slot)slot.append(e.node);}else if(!menu?.contains(e.node)&&e.node.parentElement!==bank){restoreRole(e.node);bank.append(e.node);}}
  // Reappend only when order changes, retaining focus/DOM during stable renders.
  direct.forEach((e,i)=>{if(slot.children[i]!==e.node)slot.insertBefore(e.node,slot.children[i]||null);});
  if(valid.length>direct.length){if(trigger.parentElement!==slot||slot.lastElementChild!==trigger)slot.append(trigger);}else{close();trigger.remove();}
  if(menu){fillMenu(menu.querySelector('.popover-content'));floating?.update();}
  rendering=false;
 }
 function schedule(){if(destroyed||raf)return;raf=win.requestAnimationFrame(()=>{raf=0;render();});}
 function addAction(item){const e=normal(item,entries.length),existing=entries.findIndex(x=>x.node===e.node);close();if(existing>=0)entries[existing]=e;else entries.push(e);bank.append(e.node);render();observeActions();}
 function removeAction(item){const node=item?.nodeType?item:item?.element||item?.node;if(!entries.some(e=>e.node===node))return;close();entries=entries.filter(e=>e.node!==node);if(node){restore(node);node.remove();}render();observeActions();}
 function setActions(items=[]){close();const next=items.map(normal).filter((e,i,a)=>a.findIndex(x=>x.node===e.node)===i);const keep=new Set(next.map(e=>e.node));for(const e of entries)if(!keep.has(e.node)){restore(e.node);e.node.remove();}entries=next;entries.forEach(e=>bank.append(e.node));render();observeActions();}
 const observer=new win.MutationObserver(schedule),watch={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled','aria-disabled','aria-hidden','class','style']};function observeActions(){observer.disconnect();observer.observe(element,watch);entries.forEach(e=>observer.observe(e.node,watch));}observeActions();
 const resize=new win.ResizeObserver(schedule);resize.observe(element);resize.observe(left);
 // Close portals for hidden mounted pages without discarding their configuration.
 const lifecycle=new win.MutationObserver(()=>{for(let n=element.parentElement;n;n=n.parentElement)if(n.hidden){close();return;}schedule();});
 for(let n=element.parentElement;n;n=n.parentElement)lifecycle.observe(n,{attributes:true,attributeFilter:['hidden','class']});
 doc.addEventListener('sevago:module-change',()=>{const module=element.closest('[data-module-id]');if(module?.hidden||!element.getClientRects().length)close();else schedule();},{signal});
 return Object.freeze({setActions,addAction,removeAction,refresh:render,close,destroy(){if(destroyed)return;destroyed=true;close();abort.abort();observer.disconnect();resize.disconnect();lifecycle.disconnect();win.cancelAnimationFrame(raf);entries.forEach(e=>restore(e.node));slot?.remove();bank.remove();entries=[];}});
}
window.SEVAGO_PAGE_ACTIONS=Object.freeze({mount});
})();
