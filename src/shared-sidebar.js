/* Shared Sidebar V3.1. Menu/routes and retained state remain caller-owned.
 * access, when supplied by an authorization owner, is {status, canAccess(item)}.
 * Only explicit true is visible while ready; loading/error fail closed. The
 * current prototype has no navigation permission provider (see implementation report).
 */
(()=>{
 const styleId='sevago-shared-sidebar-v31-style';
 function installStyles(){
  if(document.getElementById(styleId))return;
  const style=document.createElement('style');style.id=styleId;
  // Component-local styles: do not edit shell/global tokens or page CSS.
  style.textContent=`
.sevago-shared-sidebar[data-sidebar-version="3.1"]{box-sizing:border-box;width:220px;max-width:220px;min-width:0;height:100%;min-height:0;flex:none;display:flex;flex-direction:column;overflow:hidden;background:var(--brand,#07554b);color:#fff;transition:width 200ms cubic-bezier(.2,.7,.2,1)}
.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed{width:56px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list{box-sizing:border-box;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:10px 6px;scrollbar-width:thin;scrollbar-color:transparent transparent}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list:hover,.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list:focus-within{scrollbar-color:#ffffff38 transparent}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list::-webkit-scrollbar{width:4px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list::-webkit-scrollbar-thumb{background:transparent;border-radius:4px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-list:hover::-webkit-scrollbar-thumb{background:#ffffff38}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item{box-sizing:border-box;position:relative;isolation:isolate;display:flex;align-items:center;width:100%;min-width:0;height:40px;min-height:40px;max-height:40px;flex-shrink:0;gap:10px;padding:0 8px;border:0;border-radius:7px;background:transparent;color:#eaf5f2;text-align:left;font:inherit;font-size:14px;line-height:20px;letter-spacing:.15px;white-space:nowrap;cursor:pointer;transition:background 120ms ease,color 120ms ease}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item:hover{background:#ffffff13;color:#fff}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item.selected{background:#ffffff23;color:#fff;font-weight:600}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item.selected::before{content:'';position:absolute;left:0;top:10px;bottom:10px;width:3px;border-radius:3px;background:#a5ead5}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item.ss-parent-active:not(.selected){background:#ffffff0d;color:#fff;font-weight:600}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item>.ss-label{display:block;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-icon{box-sizing:border-box;width:20px;height:20px;flex:none}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-chevron{display:inline-flex;width:20px;height:20px;flex:none;margin-left:auto;opacity:.7;transition:transform 160ms ease}
.sevago-shared-sidebar[data-sidebar-version="3.1"] [data-sidebar-group][aria-expanded=true]>.nav-chevron{transform:rotate(90deg)}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-children{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows 160ms ease,opacity 160ms ease}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-children.ss-open{grid-template-rows:1fr;opacity:1}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-children-inner{min-height:0;overflow:hidden;background:#003c3329;border-radius:7px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-open>.ss-children-inner{margin:2px 0 4px;padding:2px 0 4px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-child{height:40px;min-height:40px;max-height:40px;padding:0 8px;font-size:13px;color:#d8e9e5}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-child>.ss-label{margin-inline-start:28px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-child::after{content:'';position:absolute;left:17px;top:0;bottom:0;border-left:1px solid #ffffff29}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-child.selected{background:#ffffff20}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-child.selected::before{left:17px;width:2px;top:0;bottom:0;border-radius:0}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .collapse{flex:none;margin:0;border-top:1px solid #ffffff20;border-radius:0;color:#d8e9e5}
.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .nav-item{justify-content:center}
.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .nav-item>.ss-label,.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .nav-chevron,.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .ss-children{display:none}
.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .nav-chevron{display:none!important}
.sevago-shared-sidebar[data-sidebar-version="3.1"].ss-collapsed .collapse>.ss-icon{transform:rotate(180deg)}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .nav-item:focus-visible,.ss-sidebar-portal.ss-flyout button:focus-visible{outline:2px solid #a5ead5;outline-offset:-3px}
.sevago-shared-sidebar[data-sidebar-version="3.1"] .ss-message{margin:8px;padding:8px;color:#d8e9e5;font:inherit;font-size:13px;line-height:20px;overflow-wrap:anywhere}
.ss-sidebar-portal{position:fixed;box-sizing:border-box;z-index:1200;font-family:inherit;font-size:13px;line-height:1.45}
.ss-sidebar-portal.ss-tooltip{max-width:min(360px,calc(100vw - 16px));padding:8px 12px;border-radius:6px;background:#233b36;color:#fff;border:0;box-shadow:0 4px 12px #102d2526;white-space:normal;overflow-wrap:anywhere;pointer-events:none}
.ss-sidebar-portal.ss-flyout{width:min(220px,calc(100vw - 16px));max-height:calc(100dvh - 16px);overflow:auto;overscroll-behavior:contain;padding:6px;background:#fff;color:#243a35;border:1px solid #dfe8e4;border-radius:10px;box-shadow:0 8px 24px #102d2520;scrollbar-width:thin}
.ss-sidebar-portal.ss-flyout strong{display:block;padding:10px;font-size:13px;color:var(--brand,#07554b);font-weight:600;overflow-wrap:anywhere}
.ss-sidebar-portal.ss-flyout button{position:relative;display:block;width:100%;min-width:0;min-height:40px;border:0;background:#fff;padding:10px;border-radius:6px;text-align:left;color:#243a35;font:inherit;cursor:pointer;transition:background 120ms ease,color 120ms ease}
.ss-sidebar-portal.ss-flyout button>span{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ss-sidebar-portal.ss-flyout button:hover,.ss-sidebar-portal.ss-flyout button[aria-current=page]{background:#e4f2ed;color:var(--brand,#07554b)}
.ss-sidebar-portal.ss-flyout button[aria-current=page]{font-weight:600}
@media(prefers-reduced-motion:reduce){.sevago-shared-sidebar[data-sidebar-version="3.1"],.sevago-shared-sidebar[data-sidebar-version="3.1"] *,.ss-sidebar-portal,.ss-sidebar-portal *{transition:none!important;animation:none!important}}
`;
  document.head.append(style);
 }
 function icon(key,chevron=false,active=false){return SEVAGO_ICON.create({name:chevron?'chevron':key,size:20,className:'ss-icon'+(chevron?' nav-chevron':''),state:active?'selected':'default'});}
 let instanceId=0;
 window.SEVAGO_SHARED_SIDEBAR=Object.freeze({create({moduleId,label,items,state,onNavigate,access}){
  installStyles();const uid=`ss-${++instanceId}`;
  const sidebar=document.createElement('aside');sidebar.className='sevago-shared-sidebar';sidebar.dataset.sidebarVersion='3.1';sidebar.setAttribute('aria-label',label);
  const list=document.createElement('nav');list.className='ss-list';list.setAttribute('aria-label',label);sidebar.append(list);
  state.expanded??={};state.collapsed??=false;
  const panels=new Map();
  let visibleItems=[],tip=null,tipOwner=null,flyout=null,flyoutOwner=null,destroyed=false;
  const group=item=>Array.isArray(item.children)||item.expandable===true;
  function allowed(item){if(access===undefined)return true;if(access?.status!=='ready'||typeof access.canAccess!=='function')return false;try{return access.canAccess(item)===true;}catch{return false;}}
  function filteredItems(){return items.flatMap(item=>{if(!allowed(item))return [];if(!group(item))return [item];const children=(item.children||[]).filter(child=>!group(child)&&allowed(child));return children.length?[{...item,children}]:[];});}
  function closeTip(){if(tipOwner)tipOwner.removeAttribute('aria-describedby');tip?.remove();tip=null;tipOwner=null;}
  function syncIcon(b){const glyph=b?.querySelector('.ss-icon:not(.nav-chevron)');if(glyph)SEVAGO_ICON.setState(glyph,{state:b.matches('.selected,.ss-parent-active,[aria-expanded="true"]')?'active':'default'});}
  function closeFlyout(restoreFocus=false){const owner=flyoutOwner;owner?.setAttribute('aria-expanded','false');syncIcon(owner);if(owner)owner.setAttribute('aria-controls',panels.get(owner.dataset.sidebarGroup).id);flyout?.remove();flyout=null;flyoutOwner=null;if(restoreFocus&&owner?.isConnected)owner.focus({preventScroll:true});}
  function dismiss(){closeTip();closeFlyout();}
  function position(node,owner){const rect=owner.getBoundingClientRect(),view=window.visualViewport;const left=view?.offsetLeft||0,top=view?.offsetTop||0,width=view?.width||innerWidth,height=view?.height||innerHeight;node.style.maxWidth=`${Math.max(0,width-16)}px`;node.style.maxHeight=`${Math.max(0,height-16)}px`;node.style.left=`${left+8}px`;node.style.top=`${top+8}px`;const r=node.getBoundingClientRect();node.style.left=`${Math.max(left+8,Math.min(rect.right+8,left+width-r.width-8))}px`;node.style.top=`${Math.max(top+8,Math.min(rect.top,top+height-r.height-8))}px`;}
  function showTip(b,fullLabel,force=false){closeTip();const text=b.querySelector('.ss-label');if(!force&&(!text||text.scrollWidth<=text.clientWidth))return;tip=document.createElement('div');tip.className='ss-sidebar-portal ss-tooltip';tip.id=uid+'-tooltip';tip.setAttribute('role','tooltip');tip.textContent=fullLabel;document.body.append(tip);tipOwner=b;b.setAttribute('aria-describedby',tip.id);position(tip,b);}
  function tooltip(b,fullLabel,collapsed=false){b.addEventListener('mouseenter',()=>showTip(b,fullLabel,collapsed&&state.collapsed));b.addEventListener('focus',()=>showTip(b,fullLabel,collapsed&&state.collapsed));b.addEventListener('mouseleave',closeTip);b.addEventListener('blur',closeTip);}
  function activate(item){dismiss();onNavigate(item.id);}
  function openFlyout(item,owner){if(flyoutOwner===owner){closeFlyout();return;}dismiss();flyout=document.createElement('div');flyout.className='ss-sidebar-portal ss-flyout';flyout.id=uid+'-flyout';flyout.setAttribute('role','region');flyout.setAttribute('aria-label',item.label);const heading=document.createElement('strong');heading.textContent=item.label;flyout.append(heading);
   for(const child of item.children){const b=document.createElement('button');b.type='button';b.dataset.sidebarPage=child.id;b.setAttribute('aria-label',child.label);const text=document.createElement('span');text.className='ss-label';text.textContent=child.label;b.append(text);if(child.id===state.active)b.setAttribute('aria-current','page');tooltip(b,child.label);b.onclick=()=>activate(child);flyout.append(b);}
   flyout.addEventListener('scroll',closeTip);document.body.append(flyout);flyoutOwner=owner;owner.setAttribute('aria-controls',flyout.id);owner.setAttribute('aria-expanded','true');syncIcon(owner);position(flyout,owner);
  }
  function updateGroup(b,panel,item){const open=Boolean(state.expanded[item.id])&&!state.collapsed;b.setAttribute('aria-expanded',String(open));syncIcon(b);panel.classList.toggle('ss-open',open);panel.inert=!open;panel.setAttribute('aria-hidden',String(!open));}
  function button(item,depth=0){const b=document.createElement('button');b.type='button';b.className='nav-item'+(depth?' ss-child':'');b.dataset.sidebarPage=item.id;b.setAttribute('aria-label',item.label);if(!depth)b.append(icon(SEVAGO_ICON.registry.sidebar[item.id]||(group(item)?'settings':'layout'),false,item.id===state.active||item.children?.some(c=>c.id===state.active)));const text=document.createElement('span');text.className='ss-label';text.textContent=item.label;b.append(text);
   if(item.id===state.active){b.classList.add('selected');b.setAttribute('aria-current','page');}else if(item.children?.some(c=>c.id===state.active))b.classList.add('ss-parent-active');
   if(!depth&&group(item)){b.dataset.sidebarGroup=item.id;b.setAttribute('aria-controls',uid+'-'+item.id+'-children');b.setAttribute('aria-expanded','false');b.append(icon(null,true));b.onclick=()=>{closeTip();if(state.collapsed)openFlyout(item,b);else{state.expanded[item.id]=!state.expanded[item.id];updateGroup(b,panels.get(item.id),item);}};}else b.onclick=()=>activate(item);
   tooltip(b,item.label,!depth);return b;
  }
  const footer=document.createElement('button');footer.type='button';footer.className='nav-item collapse';footer.dataset.sidebarCollapse='';footer.append(icon('collapse'));const footerText=document.createElement('span');footerText.className='ss-label';footerText.textContent='Ẩn điều hướng';footer.append(footerText);sidebar.append(footer);footer.addEventListener('mouseenter',()=>showTip(footer,footer.getAttribute('aria-label'),state.collapsed));footer.addEventListener('focus',()=>showTip(footer,footer.getAttribute('aria-label'),state.collapsed));footer.addEventListener('mouseleave',closeTip);footer.addEventListener('blur',closeTip);
  function updateToggle(){sidebar.classList.toggle('ss-collapsed',state.collapsed);sidebar.closest('.sevago-module-host, .workspace')?.classList.toggle('collapsed',state.collapsed);footer.setAttribute('aria-label',state.collapsed?'Mở điều hướng':'Ẩn điều hướng');footer.setAttribute('aria-expanded',String(!state.collapsed));for(const item of visibleItems.filter(group)){const b=[...list.querySelectorAll('[data-sidebar-group]')].find(b=>b.dataset.sidebarGroup===item.id);if(b)updateGroup(b,panels.get(item.id),item);}}
  function render(active,expandActive=true){dismiss();state.active=active;const saved=list.scrollTop,focused=document.activeElement,listHadFocus=list.contains(focused),focusId=focused?.dataset?.sidebarPage;visibleItems=filteredItems();panels.clear();list.replaceChildren();list.setAttribute('aria-busy',String(access!==undefined&&access?.status==='loading'));
   for(const item of visibleItems){if(item.children?.some(c=>c.id===active)&&expandActive)state.expanded[item.id]=true;const b=button(item);list.append(b);if(group(item)){const panel=document.createElement('div');panel.id=uid+'-'+item.id+'-children';panel.className='ss-children';panels.set(item.id,panel);const inner=document.createElement('div');inner.className='ss-children-inner';for(const child of item.children)inner.append(button(child,1));panel.append(inner);list.append(panel);updateGroup(b,panel,item);}}
   if(!visibleItems.length){const message=document.createElement('p');message.className='ss-message';message.setAttribute('role','status');message.textContent=access?.status==='loading'?'Đang tải quyền truy cập…':access!==undefined&&access?.status!=='ready'?'Chưa xác thực quyền truy cập.':'Không có mục điều hướng khả dụng.';list.append(message);}
   updateToggle();list.scrollTop=saved;if(listHadFocus){const target=[...list.querySelectorAll('button')].find(b=>b.dataset.sidebarPage===focusId);if(target&&!target.closest('[inert]'))target.focus({preventScroll:true});else footer.focus({preventScroll:true});closeTip();}
  }
  footer.onclick=()=>{dismiss();state.collapsed=!state.collapsed;updateToggle();};
  const outside=e=>{if(flyout&&!sidebar.contains(e.target)&&!flyout.contains(e.target))dismiss();};
  const keydown=e=>{if(e.key==='Escape'&&(flyout||tip)){e.preventDefault();closeTip();closeFlyout(true);}else if(flyout&&(flyout.contains(e.target)||e.target===flyoutOwner)){
   const buttons=[...flyout.querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();const target=e.key==='Home'?0:e.key==='End'?buttons.length-1:e.key==='ArrowDown'?(index+1)%buttons.length:(index<0?buttons.length-1:(index+buttons.length-1)%buttons.length);buttons[target]?.focus();}else if(e.key==='Tab'&&e.target===flyoutOwner&&!e.shiftKey){e.preventDefault();buttons[0]?.focus();}else if(e.key==='Tab'&&flyout.contains(e.target)&&((index===buttons.length-1&&!e.shiftKey)||(index===0&&e.shiftKey))){e.preventDefault();const owner=flyoutOwner;dismiss();owner?.focus();if(!e.shiftKey){const next=[...list.querySelectorAll(':scope>button'),footer];next[next.indexOf(owner)+1]?.focus();}}}
  };
  const focusOutside=e=>{if(flyout&&!flyout.contains(e.target)&&e.target!==flyoutOwner)dismiss();};
  list.addEventListener('scroll',dismiss);document.addEventListener('pointerdown',outside);document.addEventListener('keydown',keydown);document.addEventListener('focusin',focusOutside);document.addEventListener('sevago:module-change',dismiss);window.addEventListener('resize',dismiss);window.visualViewport?.addEventListener('resize',dismiss);window.visualViewport?.addEventListener('scroll',dismiss);
  render(state.active);return {element:sidebar,setActive(active){if(!destroyed)render(active);},restore(){if(!destroyed){dismiss();updateToggle();}},setAccess(nextAccess){if(!destroyed){access=nextAccess;render(state.active);}},destroy(){destroyed=true;dismiss();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',keydown);document.removeEventListener('focusin',focusOutside);document.removeEventListener('sevago:module-change',dismiss);window.removeEventListener('resize',dismiss);window.visualViewport?.removeEventListener('resize',dismiss);window.visualViewport?.removeEventListener('scroll',dismiss);list.removeEventListener('scroll',dismiss);sidebar.remove();}};
 }});
})();
