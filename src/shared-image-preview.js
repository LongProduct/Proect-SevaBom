/* Shared image viewer content hosted by the top-document modal portal. */
window.SEVAGO_IMAGE_PREVIEW=(()=>{
 const tools=[
  ['zoom-out','zoomOut','Thu nhỏ (−)'],['zoom-in','zoomIn','Phóng to (+)'],
  ['fit','fullscreenExit','Vừa khung (0)'],['actual',null,'Kích thước gốc (100%)'],
  ['rotate-left','rotate','Xoay trái 90°'],['rotate-right','rotate','Xoay phải 90°'],
  ['reset','refresh','Đặt lại'],['fullscreen','fullscreen','Toàn màn hình'],
  ['download','download','Tải ảnh gốc']
 ];
 const minZoom=.1,maxZoom=8,zoomStep=1.25;
 const [zoomOut,,zoomOutLabel]=tools[0];
 const button=(action,label,attrs='')=>`<button type="button" class="image-control" data-image-action="${action}" title="${label}" aria-label="${label}" ${attrs}></button>`;
 const clamp=(value,min,max)=>Math.min(max,Math.max(min,value));
 let portal,dialog,stage,image,loading,error,notice,meta,name,zoomLabel,thumbs,nav,previous,next,downloadButton,fullscreenButton,session=null;
 const pointers=new Map();
 let observer;
 const icon=(name,size=16)=>SEVAGO_ICON.create({name,size});
 function mount(){
  if(portal)return;
  portal=SEVAGO_MODAL_PORTAL.create({
   className:'sevago-image-modal',labelledBy:'global-image-title',
   html:`<div class="image-viewer-shell"><header class="image-header"><h2 id="global-image-title">Xem hình ảnh</h2><span class="image-dimensions"></span>${button('close','Đóng (Esc)','data-image-close data-modal-close')}</header>
    <div class="image-toolbar" role="group" aria-label="Công cụ xem ảnh">
     ${button(zoomOut,zoomOutLabel)}<output class="image-zoom" aria-label="Tỷ lệ phóng to">—</output>${tools.slice(1).map(([action,,label])=>button(action,label)).join('')}
    </div>
    <div class="global-image-media">
     <img id="preview-image" alt="" hidden draggable="false">
     <div class="image-view-state image-loading" role="status" hidden>${SEVAGO_LOADING.markup()}</div>
     <div class="image-view-state image-error" hidden><span class="image-placeholder"></span><p id="global-image-state" role="status">Không thể tải hình ảnh.</p><button type="button" class="btn" data-image-action="retry">Thử lại</button></div>
     <p class="image-notice" role="status" hidden></p>
     <div class="image-preview-nav" hidden>${button('previous','Ảnh trước (←)','id="image-prev"')}${button('next','Ảnh sau (→)','id="image-next"')}</div>
    </div>
    <div class="image-thumbnails" role="group" aria-label="Ảnh thu nhỏ" hidden></div>
    <footer class="global-image-footer">
     <span class="image-shortcuts">Cuộn để zoom · Kéo để di chuyển</span>
     <span id="image-count" aria-live="polite"></span>
     <strong class="image-filename"></strong>
    </footer></div>`,
   onClose(){observer.disconnect();pointers.clear();session=null;image.hidden=true;image.removeAttribute('src');thumbs.replaceChildren();exitFullscreen();},
   onKeyDown:handleKey
  });
  dialog=portal.element;
  const find=selector=>dialog.querySelector(selector), control=action=>find(`[data-image-action="${action}"]`);
  stage=find('.global-image-media');image=find('#preview-image');loading=find('.image-loading');error=find('.image-error');notice=find('.image-notice');
  meta=find('.image-dimensions');name=find('.image-filename');zoomLabel=find('.image-zoom');thumbs=find('.image-thumbnails');nav=find('.image-preview-nav');
  previous=control('previous');next=control('next');downloadButton=control('download');fullscreenButton=control('fullscreen');
  const icons=[...tools,['close','close'],['previous','left'],['next','right']];
  for(const [action,glyph] of icons)if(glyph)control(action).append(icon(glyph));
  control('actual').textContent='1:1';
  find('.image-placeholder').append(icon('image',48));
  observer=new ResizeObserver(()=>{if(session?.ready)draw();});
  dialog.addEventListener('click',event=>{
   const action=event.target.closest('[data-image-action]')?.dataset.imageAction;
   if(!session||dialog.classList.contains('is-closing'))return;
   if(action==='previous')go(session.index-1);
   if(action==='next')go(session.index+1);
   if(action==='retry')load();
   if(action==='fullscreen')toggleFullscreen();
   if(action==='download')download();
   if(!session.ready)return;
   if(action==='zoom-in')zoom(session.scale*zoomStep);
   if(action==='zoom-out')zoom(session.scale/zoomStep);
   if(action==='fit')fit();
   if(action==='actual')zoom(1);
   if(action==='rotate-left')rotate(-90);
   if(action==='rotate-right')rotate(90);
   if(action==='reset'){session.angle=0;fit();}
  });
  stage.addEventListener('wheel',event=>{
   if(!session?.ready)return;
   event.preventDefault();
   zoom(session.scale*(event.deltaY<0?zoomStep:1/zoomStep),point(event));
  },{passive:false});
  stage.addEventListener('dblclick',event=>{
   if(!session?.ready||event.target.closest('button'))return;
   if(session.fitted)zoom(Math.max(1,session.scale*2),point(event));
   else fit();
  });
  stage.addEventListener('pointerdown',startPointer);
  stage.addEventListener('pointermove',movePointer);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,event=>pointers.delete(event.pointerId));
  document.addEventListener('fullscreenchange',updateFullscreen);
 }
 function point(event){
  const rect=stage.getBoundingClientRect();
  return {x:event.clientX-rect.left-rect.width/2,y:event.clientY-rect.top-rect.height/2};
 }
 function startPointer(event){
  if(!session?.ready||event.button!==0||pointers.size>=2||event.target.closest('button'))return;
  pointers.set(event.pointerId,point(event));
  stage.setPointerCapture(event.pointerId);
 }
 function movePointer(event){
  if(!session?.ready||!pointers.has(event.pointerId))return;
  const before=pointers.get(event.pointerId),after=point(event);
  const other=[...pointers].find(([id])=>id!==event.pointerId)?.[1];
  pointers.set(event.pointerId,after);
  if(other){
   const oldDistance=Math.hypot(before.x-other.x,before.y-other.y);
   const newDistance=Math.hypot(after.x-other.x,after.y-other.y);
   if(oldDistance>0)zoom(session.scale*newDistance/oldDistance,
    {x:(before.x+other.x)/2,y:(before.y+other.y)/2},
    {x:(after.x+other.x)/2,y:(after.y+other.y)/2});
  }else if(!session.fitted){
   session.x+=after.x-before.x;
   session.y+=after.y-before.y;
   draw();
  }
 }
 function dimensions(){
  return session.angle%180?[image.naturalHeight,image.naturalWidth]:[image.naturalWidth,image.naturalHeight];
 }
 function draw(){
  const [w,h]=dimensions(),vw=stage.clientWidth,vh=stage.clientHeight;
  if(!vw||!vh)return;
  if(session.fitted)session.scale=Math.min(1,Math.max(1,vw-(nav.hidden?32:104))/w,Math.max(1,vh-32)/h);
  const limitX=Math.max(0,(w*session.scale-vw)/2),limitY=Math.max(0,(h*session.scale-vh)/2);
  session.x=clamp(session.x,-limitX,limitX);
  session.y=clamp(session.y,-limitY,limitY);
  image.style.transform=`translate(${session.x}px,${session.y}px) rotate(${session.angle}deg) scale(${session.scale})`;
  zoomLabel.textContent=Math.round(session.scale*100)+'%';
  stage.classList.toggle('image-pannable',limitX>0||limitY>0);
  dialog.querySelector('[data-image-action="zoom-out"]').disabled=session.scale<=minZoom;
  dialog.querySelector('[data-image-action="zoom-in"]').disabled=session.scale>=maxZoom;
 }
 function fit(){
  Object.assign(session,{fitted:true,x:0,y:0});
  draw();
 }
 function zoom(value,anchor={x:0,y:0},target=anchor){
  const scale=clamp(value,minZoom,maxZoom),ratio=scale/session.scale;
  Object.assign(session,{fitted:false,scale,x:target.x-(anchor.x-session.x)*ratio,y:target.y-(anchor.y-session.y)*ratio});
  draw();
 }
 function rotate(degrees){
  const {x,y}=session;
  Object.assign(session,{angle:(session.angle+degrees)%360,x:-Math.sign(degrees)*y,y:Math.sign(degrees)*x});
  draw();
 }
 function load(){
  const current=session,item=current.images[current.index],request=new Image();
  current.request=request;
  Object.assign(current,{ready:false,angle:0,scale:1,x:0,y:0,fitted:true});
  pointers.clear();
  stage.classList.remove('image-pannable');
  image.hidden=true;image.removeAttribute('src');loading.hidden=false;error.hidden=true;notice.hidden=true;
  name.textContent=name.title=item.name;meta.textContent='';zoomLabel.textContent='—';
  setTools(false);
  request.id='preview-image';request.alt=item.name;request.draggable=false;
  request.onload=()=>{
   if(session!==current||current.request!==request)return;
   if(!request.naturalWidth||!request.naturalHeight){request.onerror();return;}
   image.replaceWith(request);image=request;
   image.style.width=image.naturalWidth+'px';image.style.height=image.naturalHeight+'px';
   loading.hidden=true;current.ready=true;
   meta.textContent=`${image.naturalWidth} × ${image.naturalHeight} px`;
   setTools(true);fit();
  };
  request.onerror=()=>{
   if(session!==current||current.request!==request)return;
   loading.hidden=true;error.hidden=false;
  };
  request.src=item.src;
 }
 function setTools(ready){
  for(const [action] of tools){
   if(action==='fullscreen')continue;
   dialog.querySelector(`[data-image-action="${action}"]`).disabled=!ready;
  }
 }
 function go(index){
  if(index<0||index>=session.images.length||index===session.index)return;
  session.index=index;updateNavigation();load();
 }
 function buildThumbnails(){
  thumbs.replaceChildren();
  nav.hidden=thumbs.hidden=session.images.length<2;
  if(thumbs.hidden)return;
  session.images.forEach((item,index)=>{
   const choice=document.createElement('button'),preview=new Image();
   choice.type='button';choice.className='image-thumbnail';choice.title=item.name;
   choice.setAttribute('aria-label',`Ảnh ${index+1}: ${item.name}`);
   preview.alt='';preview.className='image-thumbnail-pending';preview.loading='lazy';preview.draggable=false;
   const fallback=icon('image');
   preview.onload=()=>{preview.classList.remove('image-thumbnail-pending');fallback.hidden=true;};
   preview.src=item.src;
   choice.append(fallback,preview);choice.onclick=()=>go(index);thumbs.append(choice);
  });
 }
 function updateNavigation(){
  const multiple=session.images.length>1,index=session.index;
  const focused=document.activeElement;
  previous.disabled=index===0;next.disabled=index===session.images.length-1;
  if(multiple&&((focused===previous&&previous.disabled)||(focused===next&&next.disabled)))(previous.disabled?next:previous).focus({preventScroll:true});
  const count=dialog.querySelector('#image-count');
  count.hidden=!multiple;count.textContent=multiple?`${index+1} / ${session.images.length}`:'';
  for(const [i,choice] of [...thumbs.children].entries())choice.setAttribute('aria-current',String(i===index));
  const selected=thumbs.children[index];
  if(selected){
   const strip=thumbs.getBoundingClientRect(),tile=selected.getBoundingClientRect();
   if(tile.left<strip.left)thumbs.scrollLeft+=tile.left-strip.left;
   if(tile.right>strip.right)thumbs.scrollLeft+=tile.right-strip.right;
  }
 }
 function handleKey(event){
  if(!session)return;
  const key=event.key;
  if(key==='Escape'){
   if(isFullscreen()){event.preventDefault();exitFullscreen();}
   return;
  }
  if(['ArrowLeft','ArrowRight'].includes(key)&&session.images.length>1){
   event.preventDefault();go(session.index+(key==='ArrowLeft'?-1:1));
  }
  if(!session.ready)return;
  if(key==='0'){event.preventDefault();fit();}
  if(key==='+'||key==='='){event.preventDefault();zoom(session.scale*zoomStep);}
  if(key==='-'||key==='−'){event.preventDefault();zoom(session.scale/zoomStep);}
 }
 const fullscreenTarget=()=>dialog.firstElementChild;
 const isFullscreen=()=>document.fullscreenElement===fullscreenTarget()||dialog.classList.contains('image-fullscreen');
 function updateFullscreen(){
  const active=isFullscreen(),label=active?'Thoát toàn màn hình (Esc)':'Toàn màn hình';
  fullscreenButton.title=label;fullscreenButton.setAttribute('aria-label',label);
  fullscreenButton.setAttribute('aria-pressed',String(active));
  fullscreenButton.replaceChildren(icon(active?'fullscreenExit':'fullscreen'));
 }
 function exitFullscreen(){
  dialog.classList.remove('image-fullscreen');
  if(document.fullscreenElement===fullscreenTarget())document.exitFullscreen().catch(()=>{});
  updateFullscreen();
 }
 async function toggleFullscreen(){
  if(isFullscreen()){exitFullscreen();return;}
  const current=session;
  try{await fullscreenTarget().requestFullscreen();}
  catch{if(session===current&&dialog.open){dialog.classList.add('image-fullscreen');updateFullscreen();}}
 }
 async function download(){
  const current=session,item=current.images[current.index];
  if(!current.canDownload||!current.ready)return;
  let url;
  try{
   if(/^https?:/i.test(new URL(item.src,document.baseURI).protocol)){
    const response=await fetch(item.src);
    if(!response.ok)throw Error('Download failed');
    url=URL.createObjectURL(await response.blob());
   }
   if(session!==current||current.images[current.index]!==item)return;
   const link=document.createElement('a');
   const extension=image.currentSrc.startsWith('blob:')&&!/\.[a-z0-9]+$/i.test(item.name)?await blobExtension(item.src):'';
   if(session!==current||current.images[current.index]!==item)return;
   link.href=url||item.src;link.download=item.name+extension;dialog.append(link);link.click();link.remove();
  }catch{
   if(session===current&&current.images[current.index]===item){notice.textContent='Không thể tải ảnh gốc.';notice.hidden=false;}
  }finally{if(url)setTimeout(()=>URL.revokeObjectURL(url),1000);}
 }
 async function blobExtension(src){
  const file=await (await fetch(src)).blob();
  const format=file.type.match(/^image\/([a-z0-9]+)/i)?.[1];
  return format?'.'+format:'';
 }
 function normalize(entry,index){
  const value=typeof entry==='string'?entry:entry?.src;
  if(typeof value!=='string'||!value.trim())return null;
  const src=value.trim();
  try{
   const url=new URL(src,document.baseURI);
   if(!['http:','https:','file:','blob:','data:'].includes(url.protocol))return null;
   const filename=['blob:','data:'].includes(url.protocol)?'':url.pathname.split('/').pop();
   const format=src.match(/^data:image\/([a-z0-9]+)/i)?.[1];
   return {src,name:entry?.name|| (filename?decodeURIComponent(filename):`Ảnh ${index+1}${format?'.'+format:''}`)};
  }catch{return null;}
 }
 return Object.freeze({
  open({images,sourceCell,title='Xem hình ảnh',canDownload=false}){
   const items=(Array.isArray(images)?images:[images]).map(normalize).filter(Boolean);
   if(!items.length)return;
   mount();portal.open({sourceCell});
   session={images:items,index:0,canDownload:canDownload===true};
   dialog.querySelector('#global-image-title').textContent=title;
   downloadButton.hidden=!session.canDownload;
   buildThumbnails();updateNavigation();observer.observe(stage);load();
  },
  close(immediate=false){portal?.close(immediate);},
  closeForDocument(owner){portal?.closeForDocument(owner);}
 });
})();
