/* Shared top-document native dialog lifecycle. Content remains feature-owned. */
window.SEVAGO_MODAL_PORTAL=(()=>{
 let active=null;
 return Object.freeze({create({className,labelledBy,html,onKeyDown,onClose,beforeClose}){
 const dialog=document.createElement('dialog');dialog.className='sevago-global-modal '+className;dialog.setAttribute('aria-labelledby',labelledBy);dialog.innerHTML=html;document.body.append(dialog);
 let session=null,closeTimer;
 function finish(){
  if(!session)return;clearTimeout(closeTimer);const previous=session;session=null;
  dialog.close();dialog.classList.remove('is-closing');if(active===controller)active=previous.parent?.isOpen()?previous.parent:null;onClose?.();
  document.documentElement.style.overflow=previous.htmlOverflow;document.body.style.overflow=previous.bodyOverflow;
  previous.owner?.removeEventListener('wheel',previous.blockScroll,true);
  previous.owner?.removeEventListener('touchmove',previous.blockScroll,true);
  const cell=previous.sourceCell?.isConnected?previous.sourceCell:previous.owner?.getElementById(previous.sourceId),scroll=previous.scroll;
  if(cell?.isConnected&&cell.getClientRects().length){
   const tabindex=cell.getAttribute('tabindex');cell.setAttribute('tabindex','-1');cell.focus({preventScroll:true});
   cell.addEventListener('blur',()=>{if(tabindex===null)cell.removeAttribute('tabindex');else cell.setAttribute('tabindex',tabindex);},{once:true});
  }
  if(scroll?.isConnected){scroll.scrollTop=previous.scrollTop;scroll.scrollLeft=previous.scrollLeft;}
 }
 function close(immediate=false){if(!session)return;if(immediate){finish();return;}if(dialog.classList.contains('is-closing'))return;dialog.classList.add('is-closing');closeTimer=setTimeout(finish,matchMedia('(prefers-reduced-motion: reduce)').matches?0:180);}

 // beforeClose (optional): user-initiated close (Esc, backdrop, [data-modal-close]) asks first; return false to keep it open.
 const request=()=>{if(beforeClose?.()===false)return;close();};
 dialog.addEventListener('cancel',e=>{e.preventDefault();request();});
 let backdropDown=false;const outside=e=>{const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
 dialog.addEventListener('pointerdown',e=>backdropDown=e.target===dialog&&outside(e));
 dialog.addEventListener('click',e=>{if(e.target.closest('[data-modal-close]'))request();else if(backdropDown&&e.target===dialog&&outside(e))request();backdropDown=false;});
 dialog.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();request();}else{onKeyDown?.(e);
   // Keys stop at the modal; its own Buttons still answer their shortcuts (Modal scope).
   window.SEVAGO_SHORTCUTS?.handle(e);}});
 // stack (opt-in, 2026-12-28): keep the active modal open underneath (one level, e.g. Detail Dialog over a Drawer);
 // without it the active modal closes first (unchanged). Wheel/touch inside an open Global Modal is never blocked (FIX:
 // a modal opened from a top-document control could not be scrolled with the wheel).
 const controller=Object.freeze({element:dialog,close,isOpen:()=>Boolean(session),closeForDocument(owner){if(session?.owner===owner)close(true);},open({sourceCell,stack=false}){
  const parent=stack&&active&&active!==controller?active:null;if(!parent)active?.close(true);const owner=sourceCell?.ownerDocument,scroll=owner?.querySelector('#table-scroll'),blockScroll=e=>{if(!e.target?.closest?.('.sevago-global-modal[open]'))e.preventDefault();};
  session={sourceCell,sourceId:sourceCell?.id,owner,scroll,scrollTop:scroll?.scrollTop,scrollLeft:scroll?.scrollLeft,htmlOverflow:document.documentElement.style.overflow,bodyOverflow:document.body.style.overflow,blockScroll,parent};
  active=controller;document.documentElement.style.overflow=document.body.style.overflow='hidden';owner?.addEventListener('wheel',blockScroll,{capture:true,passive:false});owner?.addEventListener('touchmove',blockScroll,{capture:true,passive:false});
  dialog.classList.remove('is-closing');dialog.showModal();dialog.querySelector('[data-modal-close]')?.focus({preventScroll:true});
 }});return controller;
 }});
})();
