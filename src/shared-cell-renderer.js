/* One Cell Renderer Registry: Column Schema -> Data/Semantic Type -> renderer.
   Pages declare types and presentation in Schema; they never own cell markup. */
window.SEVAGO_CELL=(()=>{
 'use strict';
 const PERSON=()=>globalThis.SEVAGO_PERSON,NUM=()=>globalThis.SEVAGO_NUMBER;
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const text=v=>Array.isArray(v)?v.join(', '):typeof v==='boolean'?(v?'Có':'Không'):String(v??'');
 const iconNames=Object.freeze({number:'number',currency:'number',numbering:'number',formula:'number',person:'person',createdby:'person',modifiedby:'person',group:'users',date:'calendar',datetime:'clock',createdtime:'clock',modifiedtime:'clock',image:'image',images:'image',attachment:'file',url:'link',email:'mail',phone:'phone',barcode:'barcode',qrcode:'barcode',select:'tag',multiselect:'tag',relation:'link',oneway:'right',twoway:'link',lookup:'search',progress:'flow',rating:'star',location:'location',signature:'edit',flow:'flow',button:'external',checkbox:'check'});
 // Explicit Schema metadata only. A label is never used to guess a type.
 const semantics=Object.freeze({person:'person',employee:'person',worker:'person',owner:'person',assignee:'person',approver:'person',creator:'createdby',modifier:'modifiedby'});
 const fieldTypes=Object.freeze({textarea:'longtext',integer:'number',decimal:'number',weight:'number',goldweight:'number',goldpurity:'number',percentage:'number',calculated:'number',radio:'select',switch:'checkbox',organization:'relation',reference:'relation','record-selector':'relation',persons:'person',readonly:'text','auto-id':'text',upload:'attachment'});
 const tones=new Set(['red','amber','green','blue','neutral']);
 const empty=v=>v==null||v===''||Array.isArray(v)&&!v.length;
 const blank='<span class="empty-cell" aria-label="Trống">—</span>';
 function typeOf(column={}){
  const semantic=column.semanticType;
  if(semantic!=null){if(!Object.hasOwn(semantics,semantic))throw Error('Semantic Type không hợp lệ: '+semantic+' ('+column.key+')');return column.type==='createdby'||column.type==='modifiedby'?column.type:semantics[semantic];}
  const type=column.type||'text';return Object.hasOwn(fieldTypes,type)?fieldTypes[type]:type;
 }
 // Grid features (search, filter, sort, copy, export) read the same resolved type.
 function column(value){const type=typeOf(value);if(!Object.hasOwn(renderers,type))throw Error('Cell Type chưa có Shared Renderer: '+type+' ('+value.key+')');return type===value.type?value:{...value,type};}
 const tagMap=c=>{const map=c?.tag?.colorMap;return typeOf(c)==='select'&&map&&typeof map==='object'&&!Array.isArray(map)?map:null;};
 function tagLabel(c,value){const option=c?.options?.find?.(o=>o&&typeof o==='object'&&String(o.value??o.key)===String(value));return String(option?.label??value??'');}
 function tag(c,value,label=tagLabel(c,value),mark=escape){
  if(value==null||value==='')return '<span class="empty-cell" data-schema-tag-empty>—</span>';
  const map=tagMap(c),color=map&&Object.hasOwn(map,String(value))?map[String(value)]:null,tone=tones.has(color)?color:'neutral';
  return `<span class="cell-chip${tone==='neutral'?' neutral':''}" data-schema-tag data-tag-tone="${tone}" title="${escape(label)}">${mark(label)}</span>`;
 }
 function number(v,c,mark=escape){
  const n=NUM().details(v,c),unit=n.config?.unit;let body=mark(n.text);
  if(n.state==='valid'&&c.type==='currency'&&unit){const u=`<small data-unit-position="${n.config.unitPosition}">${escape(unit)}</small>`;body=n.config.unitPosition==='before'?u+' '+mark(n.number):mark(n.number)+' '+u;}
  const excess=n.excessPrecision?' · Nhiều chữ số hơn quy chuẩn hiển thị '+n.config.decimalPlaces+'; chưa có quy tắc làm tròn được duyệt':'';
   return `<span class="numeric${c.type==='currency'?' currency':''}" data-number-state="${n.state}"${n.excessPrecision?' data-number-precision="excess"':''} title="${escape(n.error||String(v)+excess+(c.valueNote?' · '+c.valueNote:''))}">${body}</span>`;
 }
 const chip=(s,cl='')=>`<span class="cell-chip ${cl}">${s}</span>`;
 // Read-only surfaces outside the grid have no preview host: same look, no dead button.
 const link=(x,preview,body)=>x.interactive===false?`<span class="cell-link clip">${body}</span>`:`<button class="cell-link clip" data-preview="${preview}">${body}</button>`;
 const open=(x,content)=>x.interactive===false||x.recordId==null?`<span class="clip">${content}</span>`:`<button class="record-link clip" data-open-record="${escape(x.recordId)}">${content}</button>`;
 const person=(v,c,x)=>PERSON().render(v,{esc:escape,marked:x.mark,icon:x.icon,type:typeOf(c)});
 const dated=(v,c,x)=>{const type=typeOf(c),str=text(v),d=str.slice(0,10).split('-').reverse().join('-');return `${x.icon(type==='date'?'calendar':'clock','muted')}<span class="clip">${x.mark(d+(type==='date'?'':' '+str.slice(11,16)))}</span>`;};
 const linked=(v,c,x)=>link(x,'relation',`${x.icon(iconNames[typeOf(c)])}<span class="clip">${x.content}</span>`);
 const contact=(v,c,x)=>link(x,typeOf(c),`${x.icon(iconNames[typeOf(c)])}<span class="clip">${x.content}</span>`);
 const code=(v,c,x)=>x.interactive===false?`<span class="barcode-cell">${x.icon('barcode')}<code class="clip">${x.content}</code></span>`:`<span class="barcode-cell"><button data-preview="barcode" aria-label="Xem mã vạch" title="Xem mã vạch">${x.icon('barcode')}</button><code class="clip">${x.content}</code><button class="barcode-preview-action" data-preview="barcode" aria-label="Xem mã vạch" title="Xem mã vạch">${x.icon('external')}</button></span>`;
 const files=(v,c,x)=>{if(!x.attachments)throw Error('Attachment Renderer cần Shared Attachment view.');return x.attachments();};
 const renderers=Object.freeze({
  text:(v,c,x)=>x.primary||c.link==='record'?open(x,x.content):`<span class="clip">${x.content}</span>`,
  longtext:(v,c,x)=>`<span class="clip long-text">${x.content}</span>`,
  number:(v,c,x)=>number(v,c,x.mark),currency:(v,c,x)=>number(v,c,x.mark),
  select:(v,c,x)=>tagMap(c)?tag(c,v,tagLabel(c,v),x.mark):chip(x.mark(tagLabel(c,v)),/huỷ|lỗi/i.test(v)?'red':/hoàn|đã|18K/i.test(v)?'green':/đang|Sales/i.test(v)?'blue':'neutral'),
  multiselect:(v,c,x)=>{const items=Array.isArray(v)?v:[v];return x.interactive===false?`<span class="expanded-cell-values">${items.map(v=>`<span class="cell-chip">${x.mark(v)}</span>`).join('')}</span>`:`<button class="multi-tags" data-adaptive-tags data-preview="tags">${items.map(v=>`<span class="cell-chip clip">${x.mark(v)}</span>`).join('')}<span class="tag-count" hidden></span></button>`;},
  person,createdby:person,modifiedby:person,
  group:(v,c,x)=>`${x.icon('users')}${chip(x.content,'blue')}`,
  date:dated,datetime:dated,createdtime:dated,modifiedtime:dated,
  checkbox:(v,c,x)=>`<span class="readonly-check ${v?'checked':''}" role="checkbox" aria-checked="${Boolean(v)}" aria-readonly="true" ${x.interactive===false?`aria-label="${escape(c.label||c.key)}" `:''}title="Chỉ xem">${v?x.icon('check'):''}</span>`,
  image:files,images:files,attachment:files,url:contact,email:contact,phone:contact,barcode:code,qrcode:code,
  formula:(v,c,x)=>`<span class="formula-symbol">ƒx</span>`+number(v,c,x.mark),
  lookup:(v,c,x)=>`${x.icon('search','muted')}<span class="lookup clip">${x.content}</span>`,
  relation:linked,oneway:linked,twoway:linked,
  progress:v=>`<span class="progress" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><i style="width:${v}%"></i></span><small>${v}%</small>`,
  rating:(v,c,x)=>`<span class="rating" aria-label="${v} trên 5">${Array.from({length:5},(_,i)=>x.icon('star',i<v?'filled':'')).join('')}</span>`,
  location:(v,c,x)=>link(x,'location',`${x.icon('location')}<span class="clip">${x.content}</span>`),
  signature:(v,c,x)=>`${x.icon('edit','muted')}<span class="signature clip">${x.content}</span>`,
  flow:(v,c,x)=>`${x.icon('flow')}${chip(x.content,'green')}`,
  button:(v,c,x)=>x.interactive===false?`<span class="clip">${x.content}</span>`:`<button class="cell-action" data-open-record="${escape(x.recordId)}">${x.icon('external')}Chi tiết</button>`,
  numbering:(v,c,x)=>`<code class="clip">${x.content}</code>`
 });
 const defaultIcon=(name,cls='')=>globalThis.SEVAGO_ICON.create({name:name==='tag'?'tagLabel':name,size:18,className:'ico '+cls}).outerHTML;
 function render(c,value,context={}){
  const type=typeOf(c),mark=context.mark||escape,x={...context,mark,icon:context.icon||defaultIcon,content:mark(text(value))};
  if(empty(value)){if(tagMap(c))return tag(c,value);return NUM().isNumeric({type})?`<span class="numeric empty-cell" data-number-state="${NUM().parse(value).state}" aria-label="Trống">—</span>`:blank;}
  const renderer=renderers[type];if(!renderer)throw Error('Cell Type chưa có Shared Renderer: '+type+' ('+c.key+')');
  return renderer(value,type===c.type?c:{...c,type},x);
 }
 // Read-only value outside a grid row: record views, detail dialogs and compact panels.
 function view(c,value,context={}){
  const x={...context,interactive:false},type=typeOf(c);
  if(type!=='multiselect'&&Array.isArray(value)&&value.length&&!['image','images','attachment'].includes(type))return `<span class="expanded-cell-values">${value.map(item=>`<span class="expanded-cell-item">${render(c,item,x)}</span>`).join('')}</span>`;
  return render(c,value,x);
 }
 return Object.freeze({types:Object.freeze(Object.keys(renderers)),semantics,fieldTypes,iconNames,typeOf,column,render,view,number,tag,tagMap,tagLabel,text});
})();
