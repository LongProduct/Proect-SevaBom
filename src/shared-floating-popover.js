/* Shared Toolbar floating surface: one anchor/viewport calculation, no table state. */
(()=>{
'use strict';
const MARGIN=8,GAP=4;
// The only position rule: 4px gap, start edge on the reference, flip up when the
// lower side is too short. matchWidth: exactly the reference width; a larger `width`
// may extend only into the free space after the start edge, so x never shifts.
function place({element:el,rect:r,width=0,matchWidth=false,placement='bottom-start',win}){
 const write=(key,value)=>{if(el.style[key]!==value)el.style[key]=value;};
 const viewport=win.visualViewport,left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0,vw=viewport?.width||win.innerWidth,vh=viewport?.height||win.innerHeight,own=r.right-r.left;
 const wanted=matchWidth?Math.max(own,Math.min(width,left+vw-MARGIN-r.left)):width;
 write('width',Math.max(0,Math.min(wanted,vw-MARGIN*2))+'px');
 // Measure unconstrained content, then constrain on the chosen side. Never clamp
 // its top across the trigger merely to fit a tall panel into the viewport.
 // Measuring taller for a moment must not reset a list the user has scrolled.
 const scrolled=[el,...el.querySelectorAll('*')].filter(node=>node.scrollTop).map(node=>[node,node.scrollTop]);
 write('maxHeight',Math.max(0,vh-MARGIN*2)+'px');
 const natural=el.getBoundingClientRect().height,below=Math.max(0,top+vh-MARGIN-r.bottom-GAP),above=Math.max(0,r.top-GAP-top-MARGIN),down=natural<=below||below>=above;
 write('maxHeight',(down?below:above)+'px');
 for(const [node,scrollTop]of scrolled)if(node.scrollTop!==scrollTop)node.scrollTop=scrollTop;
 const box=el.getBoundingClientRect(),end=placement.endsWith('-end'),x=Math.max(left+MARGIN,Math.min(end?r.right-box.width:r.left,left+vw-MARGIN-box.width));
 write('left',x+'px');write('top',(down?r.bottom+GAP:r.top-GAP-box.height)+'px');
 el.dataset.placement=(down?'bottom-':'top-')+(end?'end':'start');el.dataset.direction=down?'down':'up';
}
// `anchor` owns focus and aria-expanded. `reference` owns geometry: a control box marked
// data-popover-reference is used automatically, so inner padding never offsets a popup.
function mount({element:el,anchor,reference=anchor.closest('[data-popover-reference]')||anchor,width=0,matchWidth=false,close,owns=()=>false,placement='bottom-start',kind='toolbar'}){
 const hosted=reference!==anchor;
 const sourceDoc=anchor.ownerDocument,sourceWin=sourceDoc.defaultView,frame=sourceWin.frameElement;
 const applicationDoc=frame?.ownerDocument.defaultView.SEVAGO_SHELL?frame.ownerDocument:null;
 const abort=new sourceWin.AbortController(),{signal}=abort;
 let doc=sourceDoc,win=sourceWin,disposed=false,raf=0,placing=false;
 if(kind==='toolbar')el.dataset.toolbarPopover=anchor.id;else el.dataset.floatingPopover=kind;el.style.position='fixed';
 function rect(){const r=reference.getBoundingClientRect();if(doc===sourceDoc)return r;const f=frame.getBoundingClientRect(),sx=f.width/frame.offsetWidth||1,sy=f.height/frame.offsetHeight||1;return {left:f.left+(frame.clientLeft+r.left)*sx,right:f.left+(frame.clientLeft+r.right)*sx,top:f.top+(frame.clientTop+r.top)*sy,bottom:f.top+(frame.clientTop+r.bottom)*sy};}
 // A field scrolled out of its container takes its popup with it; focus is kept.
 function conceal(){const r=reference.getBoundingClientRect();let out=false;for(let n=reference.parentElement;n&&n!==sourceDoc.body&&!out;n=n.parentElement){if(!/auto|scroll|hidden/.test(sourceWin.getComputedStyle(n).overflowY))continue;const c=n.getBoundingClientRect();out=r.bottom<=c.top||r.top>=c.bottom;}el.style.opacity=out?'0':'';el.style.pointerEvents=out?'none':'';}
 function listen(targetDoc){const targetWin=targetDoc.defaultView;
  targetDoc.addEventListener('pointerdown',e=>{if(disposed||el.contains(e.target)||owns(e.target)||anchor.contains(e.target)||(kind==='toolbar'&&e.target.closest?.('[data-popup-trigger]'))||e.target===frame)return;close();},{capture:true,signal});
  targetDoc.addEventListener('keydown',e=>{if(!disposed&&!e.defaultPrevented&&e.key==='Escape'){e.preventDefault();close();anchor.focus({preventScroll:true});}},{signal});
  targetDoc.addEventListener('scroll',e=>{if(!el.contains(e.target))schedule();},{capture:true,passive:true,signal});targetWin.addEventListener('resize',schedule,{signal});targetWin.visualViewport?.addEventListener('resize',schedule,{signal});targetWin.visualViewport?.addEventListener('scroll',schedule,{signal});
 }
 function update(){if(disposed||placing||!el.isConnected)return;placing=true;
  if(applicationDoc&&doc===sourceDoc&&sourceWin.innerWidth<296){doc=applicationDoc;win=doc.defaultView;doc.body.append(el);el.dataset.toolbarPortal='application';if(anchor.id==='columns')el.dataset.columnPortal='application';el.onFloatingPortal?.();}
  const r=rect();place({element:el,rect:r,width:Number(el.dataset.preferredWidth)||width,matchWidth,placement,win});
  if(hosted)conceal();
  anchor.setAttribute('aria-expanded','true');placing=false;el.onFloatingPosition?.();
 }
 function schedule(){if(disposed||raf)return;raf=sourceWin.requestAnimationFrame(()=>{raf=0;update();});}
 listen(sourceDoc);if(applicationDoc)listen(applicationDoc);
 if(kind==='page-actions'){const seen=new WeakSet(),bind=frame=>{try{const child=frame.contentDocument;if(child&&!seen.has(child)){seen.add(child);listen(child);}}catch{}};sourceDoc.querySelectorAll('iframe.shared-grid-instance').forEach(bind);sourceDoc.addEventListener('load',e=>{if(e.target.matches?.('iframe.shared-grid-instance'))bind(e.target);},{capture:true,signal});}
 const resize=new sourceWin.ResizeObserver(schedule);resize.observe(reference);resize.observe(el);
 // Layout around a field can move it without resizing it.
 if(hosted)for(let n=reference.parentElement;n&&n!==sourceDoc.body;n=n.parentElement)resize.observe(n);
 const mutation=new sourceWin.MutationObserver(schedule);mutation.observe(el,{childList:true,subtree:true,characterData:true});
 update();
 return Object.freeze({update,destroy(){if(disposed)return;disposed=true;abort.abort();sourceWin.cancelAnimationFrame(raf);resize.disconnect();mutation.disconnect();anchor.setAttribute('aria-expanded','false');delete el.onFloatingPortal;delete el.onFloatingPosition;}});
}
window.SEVAGO_FLOATING_POPOVER=Object.freeze({mount,place});
})();
