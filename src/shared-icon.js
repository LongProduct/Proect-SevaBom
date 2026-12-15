/* UPDATE37: one SVG renderer for approved Seva Line / official Rounded fallback assets. */
(()=>{
 'use strict';
 function createSystem(data){
  const aliases=Object.freeze({...data.aliases}),records=Object.freeze({...data.icons}),sizes=Object.freeze({small:16,default:20,medium:24,large:32,extraLarge:48}),documents=new WeakMap(),bindings=new WeakMap();
  const states=new Set(['default','hover','active','selected','applied']),activeStates=new Set(['active','selected','applied']);
  function resolve(name){if(typeof name!=='string')throw new TypeError('Icon name must be a registry key.');const key=Object.hasOwn(aliases,name)?aliases[name]:name;if(!Object.hasOwn(records,key))throw new RangeError('Unknown/unbundled icon: '+name);return key;}
  function install(doc){if(documents.has(doc))return documents.get(doc);const templates=new Map();documents.set(doc,templates);if(!doc.getElementById('sevago-shared-icon-style')){const style=doc.createElement('style');style.id='sevago-shared-icon-style';style.textContent=`
.sevago-icon{display:inline-block;flex:none;box-sizing:border-box;line-height:1;vertical-align:middle;overflow:visible;pointer-events:none;opacity:1}
.sevago-icon [stroke]:not([stroke="none"]){stroke:currentColor}
.sevago-icon[data-icon-source="seva"][data-icon-style="Line"] [stroke]:not([stroke="none"]){vector-effect:non-scaling-stroke}
:where(.sevago-shared-sidebar,.ss-sidebar-portal,.primary,.danger,.error-text,.readonly-check,.rating,.sevago-image-modal,.sevago-attachment-modal,.sevago-barcode-modal) .sevago-icon[data-icon-color-mode="default"]{--sevago-icon-color:currentColor}
.sevago-icon[data-icon-source="material"]{fill:currentColor}
.sevago-icon[data-icon-source="material"] [fill]:not([fill="none"]){fill:currentColor}
.sevago-icon[data-icon-style="Solid"] [fill]:not([fill="none"]){fill:currentColor}
.sevago-icon[data-icon-disabled="true"],:where(button:disabled,[aria-disabled="true"]) .sevago-icon{color:var(--sevago-icon-disabled-color,var(--text-disabled,#98a2b3))!important}
`;doc.head.append(style);}return templates;}
  function create({name,size=20,color,fill=0,weight=400,grade=0,opticalSize,className='',state='default',disabled=false}={}, {document:doc=document}={}){
   const canonical=resolve(name),base=records[canonical];
   if(!states.has(state))throw new RangeError('Invalid icon interaction state.');
   const record=(activeStates.has(state)||fill===1)&&base.variants?.active?{...base,...base.variants.active}:base;
   size=typeof size==='string'&&Object.hasOwn(sizes,size)?sizes[size]:size;
   if(typeof size!=='number'||!Number.isFinite(size)||size<=0||size>256)throw new RangeError('Invalid icon size.');
   if(fill!==0&&fill!==1)throw new RangeError('Icon fill must be0 or1.');
   if(!Number.isFinite(weight)||weight<100||weight>700||!Number.isFinite(grade)||grade< -50||grade>200)throw new RangeError('Invalid icon weight/grade.');
   opticalSize??=size<=20?20:24;if(opticalSize!==20&&opticalSize!==24)throw new RangeError('Invalid icon opticalSize.');
   const resolvedColor=color===undefined?(activeStates.has(state)?'currentColor':`var(--sevago-icon-color,var(--sevago-icon-default-color,${data.appearance?.defaultColor?.value||'#000000'}))`):color;
   if(typeof className!=='string'||typeof resolvedColor!=='string'||!doc.defaultView.CSS.supports('color',resolvedColor))throw new TypeError('Invalid icon class/color.');
   const templates=install(doc);let template=templates.get(record.asset);
   if(!template){const holder=doc.createElement('template');holder.innerHTML=data.svgAssets[record.asset];template=holder.content.firstElementChild;if(template?.localName!=='svg'||template.querySelector('script,foreignObject'))throw Error('Invalid local SVG asset: '+record.asset);templates.set(record.asset,template);}
   const root=doc.importNode(template,true);root.classList.add('sevago-icon');for(const c of className.split(/\s+/).filter(Boolean))root.classList.add(c);
   root.setAttribute('width',size);root.setAttribute('height',size);root.setAttribute('aria-hidden','true');root.setAttribute('focusable','false');root.style.color=canonical==='keep'&&activeStates.has(state)?'var(--brand,var(--primary,#07554b))':resolvedColor;root.dataset.iconColor=color??'';root.dataset.iconColorMode=color===undefined?'default':'explicit';
   root.dataset.iconName=canonical;root.dataset.iconSource=record.source==='Material Symbols'?'material':'seva';root.dataset.iconStyle=record.style;root.dataset.iconReady='true';root.dataset.iconFill=String(record.fill??(record.style==='Solid'?1:0));root.dataset.iconAsset=record.asset;root.dataset.iconState=state;root.dataset.iconDisabled=String(Boolean(disabled));
   return root;
  }
  function setState(root,{state=root.dataset.iconState||'default',disabled=root.dataset.iconDisabled==='true'}={}){
   if(root.dataset.iconState===state&&root.dataset.iconDisabled===String(Boolean(disabled)))return root;
   const next=create({name:root.dataset.iconName,size:Number(root.getAttribute('width'))||20,color:root.dataset.iconColorMode==='default'?undefined:root.dataset.iconColor||root.style.color||'currentColor',state,disabled},{document:root.ownerDocument});
   if(root.dataset.iconAsset!==next.dataset.iconAsset){
    root.replaceChildren(...next.childNodes);
    for(const key of ['viewBox','fill','stroke','stroke-width','fill-rule','clip-rule','preserveAspectRatio']){const value=next.getAttribute(key);value===null?root.removeAttribute(key):root.setAttribute(key,value);}
   }
   root.style.color=next.style.color;
   for(const key of ['iconStyle','iconFill','iconAsset','iconState','iconDisabled','iconColorMode'])root.dataset[key]=next.dataset[key];
   return root;
  }
  // Explicit control binding only: immediate actions never opt in implicitly.
  // One attribute observer per control, shared by all registered icons; caller releases it.
  function bindState(control,{icons=[...control.querySelectorAll('svg.sevago-icon')]}={}){
   let binding=bindings.get(control);
   if(!binding){
    const refs=new Map(),sync=()=>{const active=control.matches('.active,.selected,.ss-parent-active,[aria-pressed="true"],[aria-pressed="mixed"],[aria-selected="true"],[aria-checked="true"],[aria-current="page"],[aria-expanded="true"]'),disabled=control.matches(':disabled,[aria-disabled="true"]');for(const icon of refs.keys())setState(icon,{state:active?'active':'default',disabled});};
    const observer=new control.ownerDocument.defaultView.MutationObserver(sync);observer.observe(control,{attributes:true,attributeFilter:['class','aria-pressed','aria-selected','aria-checked','aria-current','aria-expanded','aria-disabled','disabled']});
    binding={refs,sync,observer};bindings.set(control,binding);
   }
   for(const icon of icons)binding.refs.set(icon,(binding.refs.get(icon)||0)+1);
   binding.sync();let released=false;
   return ()=>{if(released)return;released=true;for(const icon of icons){const count=binding.refs.get(icon)-1;if(count)binding.refs.set(icon,count);else binding.refs.delete(icon);}if(!binding.refs.size){binding.observer.disconnect();bindings.delete(control);}};
  }
  function hydrate(root){const doc=root.ownerDocument||root;for(const old of root.querySelectorAll('[data-sevago-icon]')){const computed=doc.defaultView.getComputedStyle(old),size=parseFloat(computed.width)||Number(old.getAttribute('width'))||20;const icon=create({name:old.dataset.sevagoIcon,size,className:old.className+' ico'},{document:doc});for(const key of ['display','width','height','position','left','right','top','bottom','transform','transformOrigin','marginLeft','marginRight','flexShrink'])icon.style[key]=computed[key];old.replaceWith(icon);}}
  return Object.freeze({create,setState,bindState,resolve,hydrate,isValid(name){try{resolve(name);return true}catch{return false}},sizes,symbols:Object.freeze(Object.keys(records)),registry:Object.freeze({aliases,sidebar:Object.freeze({...data.sidebar}),icons:records}),ready({document:doc=document}={}){install(doc);return Promise.resolve();},status(){return 'loaded';}});
 }
 globalThis.SEVAGO_CREATE_ICON_SYSTEM=createSystem;
 if(typeof SEVAGO_ICON_DATA!=='undefined'){globalThis.SEVAGO_ICON=createSystem(SEVAGO_ICON_DATA);globalThis.SEVAGO_ICON.hydrate(document);}
})();
