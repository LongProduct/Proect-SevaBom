/* Shared Image Preview content hosted by the common global modal portal. */
window.SEVAGO_IMAGE_PREVIEW=(()=>{
 let dialog,portal,session=null;
 function mount(){if(portal)return;portal=SEVAGO_MODAL_PORTAL.create({className:'sevago-image-modal',labelledBy:'global-image-title',html:'<div class="dialog-header"><h2 id="global-image-title">Xem hình ảnh</h2><button type="button" data-image-close data-modal-close aria-label="Đóng">'+globalThis.SEVAGO_ICON.create({name:'close',size:16}).outerHTML+'</button></div><div class="global-image-media"><img id="preview-image" alt=""><p role="status" id="global-image-state"></p></div><div class="global-image-footer"><div class="image-preview-nav"><button type="button" class="btn" id="image-prev" aria-label="Ảnh trước">'+globalThis.SEVAGO_ICON.create({name:'arrow_left',size:16}).outerHTML+'</button><span id="image-count" aria-live="polite"></span><button type="button" class="btn" id="image-next" aria-label="Ảnh sau">'+globalThis.SEVAGO_ICON.create({name:'arrow_right',size:16}).outerHTML+'</button></div></div>',onClose(){session=null;},onKeyDown(e){if(session?.images.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowLeft'?-1:1);}}});dialog=portal.element;
 dialog.querySelector('#image-prev').onclick=()=>move(-1);dialog.querySelector('#image-next').onclick=()=>move(1);
 }
 function move(delta){if(!session||dialog.classList.contains('is-closing'))return;const next=Math.max(0,Math.min(session.images.length-1,session.index+delta));if(next===session.index)return;session.index=next;paint();}
 function paint(){
  const current=session,image=dialog.querySelector('img'),state=dialog.querySelector('#global-image-state');
  image.hidden=true;state.hidden=false;state.textContent='Đang tải ảnh…';
  image.onload=()=>{if(session!==current)return;image.hidden=false;state.hidden=true;};
  image.onerror=()=>{if(session!==current)return;image.hidden=true;state.hidden=false;state.textContent='Không thể tải hình ảnh.';};
  image.alt=current.title+' · Ảnh '+(current.index+1);image.src=current.images[current.index];
  const multiple=current.images.length>1;dialog.querySelector('.image-preview-nav').hidden=!multiple;
  const previous=dialog.querySelector('#image-prev'),next=dialog.querySelector('#image-next'),focused=document.activeElement;
  previous.disabled=current.index===0;next.disabled=current.index===current.images.length-1;
  // A newly disabled focused button must not drop keyboard focus outside the dialog.
  if((focused===previous&&previous.disabled)||(focused===next&&next.disabled))(previous.disabled?next:previous).focus({preventScroll:true});
  dialog.querySelector('#image-count').textContent=multiple?(current.index+1)+' / '+current.images.length:'';
 }

 return Object.freeze({open({images,sourceCell,title='Xem hình ảnh'}){
  images=(Array.isArray(images)?images:[images]).filter(src=>typeof src==='string'&&src.trim());if(!images.length)return;
  mount();portal.open({sourceCell});session={images,index:0,title};dialog.querySelector('#global-image-title').textContent=title;paint();
 },close(immediate=false){portal?.close(immediate);},closeForDocument(owner){portal?.closeForDocument(owner);}});
})();
