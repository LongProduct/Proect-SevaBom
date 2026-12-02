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
 // Production Scope (Site → Tòa nhà → Tầng) in the Global Header via the existing scope control.
 // The React page publishes options/applied scope and hides its own selectors; Apply sends the
 // new scope back. Page-owned slot: only visible while Layout nhà máy 2 is the active page.
 const scopeState={applied:{site:'',building:'',floor:''},options:{sites:[],buildings:[],floors:[]}};
 const byId=(list,id)=>list.find(x=>x.id===id);
 const scope=SEVAGO_BAG_SCOPE.create({
  id:'fm2-production-scope',
  levels:[['site','Site','Tất cả Site'],['building','Tòa nhà','Tổng quan Site'],['floor','Tầng','Tổng quan Tòa nhà']],
  getApplied:()=>scopeState.applied,
  options:(key,draft)=>{const o=scopeState.options;if(key==='site')return o.sites;if(key==='building')return o.buildings.filter(b=>b.parent===draft.site);return o.floors.filter(f=>f.parent===draft.building);},
  // Compact label: Site code / Building code / Floor (full names stay in the popover and tooltip).
  path:a=>{const o=scopeState.options,code=x=>x&&x.name.split(' · ')[0],floor=byId(o.floors,a.floor),parts=[code(byId(o.sites,a.site)),code(byId(o.buildings,a.building)),floor&&floor.name].filter(Boolean);
   if(!parts.length)return 'Tất cả phạm vi sản xuất';if(!a.building)parts.push('Tổng quan Site');else if(!a.floor)parts.push('Tổng quan Tòa nhà');return parts.join(' / ');},
  onApply(applied){scopeState.applied={site:applied.site||'',building:applied.building||'',floor:applied.floor||''};post({type:'sevago-fm2:set-scope',applied:scopeState.applied});}
 });
 scope.trigger.hidden=true;scope.trigger.dataset.fm2Scope='';SEVAGO_SHARED_HEADER.setSlot('manufacturing-execution:factory-layout-2',scope.trigger);
 let visible=false;
 function post(message){iframe.contentWindow?.postMessage(message,location.origin);}
 window.addEventListener('message',e=>{
  if(e.source!==iframe.contentWindow||e.origin!==location.origin)return;
  const d=e.data||{};
  if(d.type==='sevago-fm2:ready')post({type:'sevago-fm2:host-scope',enabled:true});
  if(d.type==='sevago-fm2:scope'){scopeState.applied={...d.applied};scopeState.options=d.options||scopeState.options;scope.update();}
 });
 iframe.addEventListener('load',()=>{try{iframe.contentDocument.addEventListener('pointerdown',()=>scope.close(),true);}catch{/* cross-origin: popover closes on outside click only */}});
 section.appendChild(iframe);
 return {
  activate(){applyParentFlex();visible=true;scope.show();post({type:'sevago-fm2:host-scope',enabled:true});},
  deactivate(){restoreParent();visible=false;scope.hide();},
  snapshot:()=>({ready:true,bundleLoaded:true,mode:isServer?'server':'file',parentFixed:parentModified,scope:{visible,...scope.snapshot()}})
 };
}});
