/* One generic UI icon implementation. Data/font are embedded once by build.py.
 * Material Symbols Rounded only. Specialized illustrations/brand assets stay separate.
 */
(()=>{
 'use strict';
 const FAMILY='Material Symbols Rounded',styleId='sevago-shared-icon-style';
 const aliases=Object.freeze({...SEVAGO_ICON_DATA.aliases}),sidebar=Object.freeze({...SEVAGO_ICON_DATA.sidebar}),glyphs=Object.freeze({...SEVAGO_ICON_DATA.glyphs});
 const sizes=Object.freeze({small:16,default:20,medium:24,large:32,extraLarge:48});
 const fontStates=new WeakMap();
 function resolve(name){
  if(typeof name!=='string')throw new TypeError('Icon name must be a registry key or Material Symbols name.');
  const canonical=Object.hasOwn(aliases,name)?aliases[name]:name;
  if(!Object.hasOwn(glyphs,canonical))throw new RangeError('Unknown/unbundled Material Symbol: '+name);
  return canonical;
 }
 function install(doc){
  if(doc.getElementById(styleId))return;
  const style=doc.createElement('style');style.id=styleId;style.textContent=`
.sevago-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;box-sizing:border-box;line-height:1;vertical-align:middle;overflow:hidden;pointer-events:none}
.sevago-icon>.sevago-icon-glyph{display:block;font-family:'Material Symbols Rounded';font-style:normal;font-weight:400;font-synthesis:none;font-optical-sizing:none;line-height:1;letter-spacing:normal;text-transform:none;white-space:nowrap;word-wrap:normal;direction:ltr;visibility:hidden}
`;doc.head.append(style);
 }
 function ensureFont(doc){
  install(doc);if(fontStates.has(doc))return fontStates.get(doc);
  const entry={face:null,status:'loading',promise:null};fontStates.set(doc,entry);
  try{
   entry.face=new doc.defaultView.FontFace(FAMILY,`url("${SEVAGO_ICON_FONT_URL}") format("woff2")`,{style:'normal',weight:'100 700',display:'block'});
   doc.fonts.add(entry.face);entry.promise=entry.face.load().then(()=>{entry.status='loaded';return entry.face;},error=>{entry.status='error';throw error;});
  }catch(error){entry.status='error';entry.promise=Promise.reject(error);}
  // A failed optional font never produces an unhandled rejection or fallback text.
  entry.promise.catch(()=>{});return entry;
 }
 function range(value,min,max,label){if(typeof value!=='number'||!Number.isFinite(value)||value<min||value>max)throw new RangeError(`Invalid icon ${label}: ${value}`);return value;}
 function create({name,size=20,color='currentColor',fill=0,weight=400,grade=0,opticalSize,className=''}={}, {document:doc=document}={}){
  const canonical=resolve(name);size=typeof size==='string'&&Object.hasOwn(sizes,size)?sizes[size]:size;
  if(!Object.values(sizes).includes(size))throw new RangeError('Icon size must be 16, 20, 24, 32 or 48.');
  if(fill!==0&&fill!==1)throw new RangeError('Icon fill must be 0 or 1.');
  range(weight,100,700,'weight');range(grade,-50,200,'grade');opticalSize??=size<=20?20:24;
  if(opticalSize!==20&&opticalSize!==24)throw new RangeError('Icon opticalSize must be 20 or 24.');
  if(typeof className!=='string')throw new TypeError('Icon className must be a string.');
  if(typeof color!=='string'||!doc.defaultView.CSS.supports('color',color))throw new TypeError('Invalid icon color.');
  const root=doc.createElement('span');root.className='sevago-icon'+(className?' '+className:'');root.dataset.iconName=canonical;root.dataset.iconReady='loading';root.setAttribute('aria-hidden','true');
  // Inline geometry also protects the icon from legacy .nav-item > span rules.
  Object.assign(root.style,{display:'inline-flex',flex:'none',boxSizing:'border-box',width:size+'px',height:size+'px',fontSize:size+'px',lineHeight:'1',color});
  const glyph=doc.createElement('span');glyph.className='sevago-icon-glyph';glyph.textContent=String.fromCodePoint(parseInt(glyphs[canonical],16));glyph.style.fontSize=size+'px';glyph.style.fontVariationSettings=`'FILL' ${fill}, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${opticalSize}`;root.append(glyph);
  const font=ensureFont(doc),show=()=>{root.dataset.iconReady='true';glyph.style.visibility='visible';};
  if(font.status==='loaded')show();else font.promise.then(show,()=>{root.dataset.iconReady='error';});
  return root;
 }
 window.SEVAGO_ICON=Object.freeze({create,resolve,isValid(name){try{resolve(name);return true;}catch{return false;}},sizes,registry:Object.freeze({aliases,sidebar}),symbols:Object.freeze(Object.keys(glyphs)),ready({document:doc=document}={}){return ensureFont(doc).promise;},status({document:doc=document}={}){return fontStates.get(doc)?.status||'unloaded';}});
 // One eagerly loaded, self-hosted font at application level; no Google requests.
 ensureFont(document);
})();
