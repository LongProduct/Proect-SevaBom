/* Figma application icon registry. Artwork remains unmodified, shared across surfaces. */
window.SEVAGO_APPLICATION_ICONS=(()=>{
 const icons={
  recruitment:['2a830',84,'30419:31460'],people:['people',60,'30419:31463'],
  attendance:['37f13',84,'30419:31492'],payroll:['db23c',84,'30419:31477'],
  project:['750d8',84,'30419:31495'],request:['f66ce',84,'30419:31498'],
  workflow:['08611',84,'30419:31501'],process:['e5f63',84,'30419:31504'],
  message:['f2a6c',84,'30419:31509'],training:['1d6a1',84,'30419:31512'],
  form:['0fd2a',84,'30419:31515'],inside:['cb2df',84,'30419:31518'],
  booking:['636fc',60,'30419:31534'],manufacturing:['d3432',84,'30419:31540'],
  planning:['ac80d',84,'30419:31600'],quality:['b16e5',84,'30419:31605'],
  bom:['01cad',84,'30419:31582'],purchase:['41b95',84,'30419:31562'],
  warehouse:['c3a83',84,'30419:31632'],sales:['ab92f',84,'30419:31565'],
  finance:['a17bb',60,'30419:31636'],accounting:['86aa7',60,'30419:31651'],
  data:['880cf',84,'30419:31592'],system:['623d2',84,'30419:31589'],
  'manufacturing-execution':['bd2d9',84,'30419:31546'],component:['d1781',60,'30424:1778']
 };
 const src=key=>SHELL_ASSETS['v2-'+key];
 const image=(key,w,h,left,top,extra='')=>`<img src="${src(key)}" width="${w}" height="${h}" alt="" style="left:${left}px;top:${top}px;${extra}">`;
 function artwork(id){const spec=icons[id];if(!spec)return '';const [key,size]=spec;
  if(key==='people')return image('1ff68',84,84,-12,-12)+image('4dd09',38,38,11,11)+`<span class="sevago-app-icon-mask" style="left:28.539px;top:23.25755px;width:13.522px;height:15.1449px;mask-image:url('${src('6251d')}');mask-position:-.052px 0">${image('8bed1',13.522,15.1449,0,0)}</span><span class="sevago-app-icon-mask" style="left:17.9466px;top:21.74305px;width:16.5268px;height:18.1739px;mask-image:url('${src('6e29c')}');mask-position:-.063px 0">${image('18306',16.5268,18.1739,0,0)}</span>`;
  return image(key,size,size,size===84?-12:0,size===84?-12:0);
 }
 return Object.freeze({has:id=>Boolean(icons[id]),url:id=>icons[id]?src(icons[id][0]==='people'?'1ff68':icons[id][0]):undefined,
  markup(id,size=60){if(!icons[id])return '';return `<span class="sevago-app-icon" data-application-icon="${id}" aria-hidden="true" style="width:${size}px;height:${size}px"><span class="sevago-app-icon-art" style="transform:scale(${size/60})">${artwork(id)}</span></span>`;},
  snapshot:()=>Object.entries(icons).map(([id,[asset,intrinsicWidth,nodeId]])=>({id,asset,intrinsicWidth,nodeId}))
 });
})();
