/* PAGE_ONLY. Loads GitHub Factory Monitor React app (MES-Layout-nh-m-y-Factory-Monitor) via iframe.
   Source: React + TypeScript + Tailwind CSS + motion. MasterLayout/sidebar stripped; FactoryV2Page rendered directly.
   The bundle HTML is served from src/modules/factory-monitor-2-bundle.html alongside the SEVAGO server.
   Requires python3 -m http.server (not the standalone HTML file). */
window.SEVAGO_FACTORY_MONITOR_2_PAGE=Object.freeze({create({section,state,data}){
 state.fm2??={};
 section.innerHTML='';
 // The sm-content parent is display:block, so flex:1 on section collapses to content height.
 // Convert parent to flex column while this page is active so section fills available height.
 const contentEl=section.parentElement;
 let parentModified=false;
 function applyParentFlex(){
  if(contentEl&&!parentModified){
   contentEl._fm2Save={display:contentEl.style.display,flexDirection:contentEl.style.flexDirection,overflow:contentEl.style.overflow};
   contentEl.style.display='flex';contentEl.style.flexDirection='column';contentEl.style.overflow='hidden';
   parentModified=true;
  }
 }
 function restoreParent(){
  if(contentEl&&parentModified){
   const s=contentEl._fm2Save||{};
   contentEl.style.display=s.display||'';contentEl.style.flexDirection=s.flexDirection||'';contentEl.style.overflow=s.overflow||'';
   delete contentEl._fm2Save;parentModified=false;
  }
 }
 applyParentFlex();
 section.style.cssText='display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;padding:0;overflow:hidden;';
 const iframe=document.createElement('iframe');
 iframe.style.cssText='border:0;flex:1;min-height:0;min-width:0;width:100%;';
 iframe.setAttribute('title','Layout nhà máy 2 · Factory Monitor 2D');
 iframe.setAttribute('aria-label','Mặt bằng nhà máy 2D Factory Monitor');
 // Detect server mode vs standalone file mode
 const isServer=location.protocol!=='file:';
 if(isServer){
  const base=location.origin+location.pathname.replace(/\/[^/]*$|#.*/g,'').replace(/\/index\.html$/,'');
  iframe.src=base+'/src/modules/factory-monitor-2-bundle.html';
 } else {
  restoreParent();
  section.innerHTML='<div style="display:flex;flex-direction:column;flex:1;align-items:center;justify-content:center;padding:32px;gap:16px;color:#737676;font-size:13px;text-align:center"><strong style="font-size:14px;color:#303434">Layout nhà máy 2 cần chạy qua HTTP server</strong><p style="max-width:400px;line-height:20px">Trang này tích hợp React app từ GitHub. Mở bằng server local:<br><code style="background:#f4f5f5;padding:4px 8px;border-radius:4px;font-size:12px">python3 -m http.server 6191 --bind 127.0.0.1</code></p></div>';
  return {activate(){},deactivate(){},snapshot:()=>({ready:true,requiresServer:true})};
 }
 section.appendChild(iframe);
 return {
  activate(){applyParentFlex();},
  deactivate(){restoreParent();},
  snapshot:()=>({ready:true,bundleLoaded:true,mode:isServer?'server':'file',parentFixed:parentModified})
 };
}});
