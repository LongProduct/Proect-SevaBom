/* One application-level notification stack. Tables and pages share this renderer. */
window.SEVAGO_TOAST=(()=>{
 const entries=new Map(),recent=new Map(),kinds={success:{icon:'check_circle',duration:3000},error:{icon:'x_circle',duration:0},warning:{icon:'warning',duration:6000},info:{icon:'info',duration:5000}};
 let stack=null,sequence=0;
 function mount(){
  if(stack?.isConnected)return stack;
  stack=document.getElementById('toast')||document.createElement('div');
  stack.id='toast';stack.className='sevago-toast-stack';stack.removeAttribute('role');stack.removeAttribute('aria-live');stack.setAttribute('aria-label','Thông báo');stack.setAttribute('popover','manual');stack.hidden=true;
  if(!stack.isConnected)document.body.append(stack);
  return stack;
 }
 function present(){const el=mount();el.hidden=false;if(el.showPopover&&!el.matches(':popover-open'))el.showPopover();}
 function pause(entry,reason){if(!entry.duration)return;entry.paused.add(reason);clearTimeout(entry.timer);if(entry.started){entry.remaining=Math.max(0,entry.remaining-(performance.now()-entry.started));entry.started=0}}
 function schedule(entry){clearTimeout(entry.timer);if(!entry.duration||entry.paused.size||!entries.has(entry.id))return;entry.started=performance.now();entry.timer=setTimeout(()=>dismiss(entry.id),entry.remaining)}
 function resume(entry,reason){entry.paused.delete(reason);if(!entry.paused.size)schedule(entry)}
 function dismiss(id){const entry=entries.get(id);if(!entry)return;clearTimeout(entry.timer);entry.life.abort();entries.delete(id);recent.set(entry.key,Date.now()+2000);const focused=entry.element.contains(document.activeElement);entry.element.remove();if(focused){const next=[...entries.values()].at(-1)?.element.querySelector('button');if(next)next.focus({preventScroll:true});else if(entry.origin?.isConnected)entry.origin.focus({preventScroll:true})}if(!entries.size&&stack){if(stack.hidePopover&&stack.matches(':popover-open'))stack.hidePopover();stack.hidden=true}}
 function show(message,options={}){
  const text=String(message??'').trim();if(!text)return null;
  const type=options.type==='information'?'info':options.type||'info';if(!kinds[type])throw new TypeError('Toast type không hợp lệ: '+type);
  const key=options.key||type+':'+text;for(const e of entries.values())if(e.key===key){e.owners.add(options.owner);return e.id}
  const now=Date.now();for(const [k,until]of recent)if(until<=now)recent.delete(k);if(recent.has(key))return null;
  const id='sevago-toast-'+(++sequence),element=document.createElement('div'),life=new AbortController(),icon=SEVAGO_ICON.create({name:kinds[type].icon,size:16}),label=document.createElement('span'),close=document.createElement('button');
  element.className='sevago-toast';element.dataset.toastType=type;element.dataset.toastId=id;element.setAttribute('role',type==='error'?'alert':'status');element.setAttribute('aria-live',type==='error'?'assertive':'polite');element.setAttribute('aria-atomic','true');
  label.className='sevago-toast-message';icon.classList.add('sevago-toast-icon');close.className='icon-button sevago-toast-close';close.type='button';close.setAttribute('aria-label','Đóng thông báo');close.append(SEVAGO_ICON.create({name:'close',size:16}));element.append(icon,label,close);
  const duration=type==='success'?3000:options.duration===undefined?kinds[type].duration:Math.max(0,Number(options.duration)||0),entry={id,key,element,life,duration,remaining:duration,started:0,paused:new Set(),owners:new Set([options.owner]),origin:document.activeElement,timer:0};entries.set(id,entry);present();stack.append(element);
  const {signal}=life;close.addEventListener('click',()=>dismiss(id),{signal});element.addEventListener('pointerenter',()=>pause(entry,'hover'),{signal});element.addEventListener('pointerleave',()=>resume(entry,'hover'),{signal});element.addEventListener('focusin',()=>pause(entry,'focus'),{signal});element.addEventListener('focusout',e=>{if(!element.contains(e.relatedTarget))resume(entry,'focus')},{signal});
  if(document.hidden)entry.paused.add('hidden');
  requestAnimationFrame(()=>{if(!entries.has(id))return;label.textContent=text;schedule(entry)});
  return id;
 }
 function clear(options={}){for(const e of [...entries.values()]){if('owner'in options){e.owners.delete(options.owner);if(e.owners.size)continue}dismiss(e.id)}}
 document.addEventListener('visibilitychange',()=>{for(const e of entries.values())document.hidden?pause(e,'hidden'):resume(e,'hidden')});
 const api={show,dismiss,clear};for(const type of Object.keys(kinds))api[type]=(message,options={})=>show(message,{...options,type});
 api.scope=owner=>Object.freeze({show:(message,options={})=>show(message,{...options,owner}),clear:()=>clear({owner})});
 return Object.freeze(api);
})();
