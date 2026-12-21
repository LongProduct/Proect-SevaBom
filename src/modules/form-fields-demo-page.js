/* Form Fields Demo page. Reuses the Shared Data Page shell; every field below is the shared control itself. */
window.SEVAGO_FORM_FIELDS_DEMO_PAGE=Object.freeze({create({section}){
 const D=SEVAGO_FORM_FIELDS_DEMO_CONFIG,FF=SEVAGO_FORM_FIELDS,state={tab:'text',view:'fields'},views=new Map(),VIEWS=[['fields','Component'],['states','Variants & States'],['overflow','Long Content & Overflow'],['controls','Demo Controls']];let disposed=false;
 const el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;},button=(label,name,primary)=>{const b=el('button',primary?'primary':'btn');b.type='button';b.append(SEVAGO_ICON.create({name,size:16}),document.createTextNode(label));return b;};
 section.dataset.pageId='form-fields-demo';section.classList.add('sevago-config-page','ffd-page');
 const check=button('Kiểm tra dữ liệu','check',true),reset=button('Đặt lại','refresh');check.dataset.ffdCheck='';reset.dataset.ffdReset='';
 const layout=SEVAGO_UI.createDataPage({section,title:'Form Fields Demo',primaryTabs:{label:'Nhóm Form Fields',items:D.groups.map(g=>({key:g.id,label:g.label})),onChange:k=>select(k,state.view)},secondaryTabs:{label:'Nội dung Demo',onChange:k=>select(state.tab,k)},pageHeader:{actions:[{element:reset,priority:50},{element:check,primary:true,priority:100}]}});
 const note=el('span','ffd-mock','Dữ liệu Mock');layout.header.setScopeSelector(note);const body=el('div','ffd-body');layout.slot.append(body);
 const group=id=>D.groups.find(g=>g.id===id);
 function picker(g,label,onChange){const l=el('label','ffd-tool');l.append(el('span','',label));const s=el('select','control');s.dataset.ffdComponent='';for(const f of g.fields){const o=el('option','',f.label+' · '+f.key);o.value=f.key;s.append(o);}s.onchange=()=>onChange(g.fields.find(f=>f.key===s.value));l.append(s);return l;}
 const kindOf=f=>FF.resolve({type:f.type}).control;

 function fieldsView(host,g){
  const required=new Set(['text','email','integer','select','date','record','person','file','barcode','inputgroup']);
  const form=FF.form({element:host,fields:g.fields.map(f=>D.field(f,{required:required.has(f.key)})),values:Object.fromEntries(g.fields.map(f=>[f.key,D.value(f)]))});
  return {destroy:()=>form.destroy(),validate:()=>form.validate(),form};
 }
 function statesOf(f){
  const kind=kindOf(f),line=['text','textarea','number','numberrange','unit','picker','cascader','date','daterange','time','datetime','period','duration','color','group','multivalue'].includes(kind),filled=D.value(f),empty=kind==='computed'?'':undefined,out=[['Default',{},empty]];
  if(line)out.push(['Hover',{forceState:'hover'},empty],['Focus',{forceState:'focus'},empty]);out.push(['Filled',{},filled]);if(kind==='computed')return [out[0],out.at(-1),['Disabled',{disabled:true},filled]];
  out.push(['Required',{required:true},undefined],['Error',{required:true,error:'Trường này là bắt buộc.'},undefined],['Disabled',{disabled:true},filled],['Read-only',{readOnly:true},filled]);
  if(kind==='picker'){out.push(['Selected + Clear',{clearable:true},filled],['Loading',{loading:true},undefined],['Loading trong Dropdown',{load:()=>new Promise(()=>{}),selectedOptions:[]},undefined],['Empty',{options:[],load:undefined},undefined],['No Result',{load:async()=>[],searchable:true,help:'Mở và nhập từ khóa bất kỳ.'},undefined],['Lỗi tải dữ liệu',{load:async()=>{throw Error('mock')}},undefined]);}
  if(kind==='cascader'||kind==='choice')out.push(['Empty',{options:[]},undefined]);if(kind==='upload')out.push(['Loading',{loading:true},undefined]);if(kind==='multivalue'||kind==='text')out.push(['Clear',{help:'Nút x xuất hiện khi có giá trị.'},filled]);
  if(['number','numberrange','unit'].includes(kind))out.push(['Sai độ chính xác',{help:'Bấm vào ô, thêm chữ số thập phân rồi rời ô.'},filled]);return out;
 }
 function statesView(host,g){
  const tools=el('div','ffd-tools'),grid=el('div','ffd-states');let made=[];host.append(tools,grid);
  const paint=f=>{made.forEach(x=>x.destroy());made=[];grid.replaceChildren();for(const [name,patch,value]of statesOf(f)){const tile=el('section','ffd-tile');tile.dataset.ffdState=name;tile.append(el('h3','',name));grid.append(tile);made.push(FF.create({element:tile,field:D.field(f,patch),value}));}};
  tools.append(picker(g,'Component',paint));paint(g.fields[0]);return {destroy:()=>made.forEach(x=>x.destroy()),validate:()=>made.map(x=>x.validate()).every(x=>!x)};
 }
 function overflowView(host,g){
  let size='long',width=280,made=[];const tools=el('div','ffd-tools'),content=el('label','ffd-tool'),s=el('select','control'),w=el('label','ffd-tool ffd-width'),range=el('input'),shown=el('output','',width+'px'),grid=el('div','ffd-overflow');host.append(tools,grid);
  content.append(el('span','','Nội dung'),s);s.dataset.ffdContent='';for(const [v,t]of [['value','Ngắn'],['long','Dài'],['veryLong','Rất dài / Nhiều giá trị']]){const o=el('option','',t);o.value=v;o.selected=v===size;s.append(o);}
  range.type='range';range.min=140;range.max=640;range.step=10;range.value=width;range.dataset.ffdWidth='';w.append(el('span','','Độ rộng khung'),range,shown);tools.append(content,w,el('p','ffd-hint','Kéo thanh trượt hoặc góc phải dưới của từng khung. Rê chuột, dùng Tab hoặc chạm để xem đầy đủ.'));
  const fields=g.fields.filter(f=>f.long!==undefined||f.veryLong!==undefined),paint=()=>{made.forEach(x=>x.destroy());made=[];grid.replaceChildren();for(const f of fields)for(const readOnly of [false,true]){if(readOnly&&['textarea','richtext','images','calculated','autocode'].includes(f.type))continue;const box=el('div','ffd-resize');box.style.width=width+'px';box.dataset.ffdOverflow=f.key+(readOnly?'-readonly':'');grid.append(box);made.push(FF.create({element:box,field:D.field(f,{help:'',readOnly,label:f.label+(readOnly?' · Chỉ đọc':'')}),value:D.value(f,size)}));}};
  if(!fields.length)grid.append(el('p','ffd-hint','Nhóm này không có nội dung dài.'));s.onchange=()=>{size=s.value;paint();};range.oninput=()=>{width=+range.value;shown.textContent=width+'px';for(const b of grid.children)b.style.width=width+'px';};paint();return {destroy:()=>made.forEach(x=>x.destroy()),validate:()=>made.map(x=>x.validate()).every(x=>!x)};
 }
 function controlsView(host,g){
  const wrap=el('div','ffd-playground'),preview=el('section','ffd-preview'),panel=el('section','ffd-panel'),stage=el('div','ffd-resize ffd-stage'),output=el('pre','ffd-output');preview.append(el('h3','','Xem trước'),stage,el('h3','','Giá trị hiện tại'),output);panel.append(el('h3','','Properties & States'));wrap.append(preview,panel);host.append(wrap);let f=g.fields[0],control=null;
  const p={required:false,disabled:false,readOnly:false,loading:false,clearable:true,tooltip:true,help:true,error:false,content:'value',label:''},flags=[['required','Bắt buộc'],['disabled','Disabled'],['readOnly','Read-only'],['loading','Loading'],['clearable','Cho phép xóa nhanh'],['tooltip','Tooltip'],['help','Helper Text'],['error','Validation Message']];
  const show=()=>{const v=control.getValue();output.textContent=v===undefined?'undefined':JSON.stringify(v,(k,x)=>typeof x==='string'&&x.length>160?x.slice(0,160)+'…':x,2);};
  function paint(){control?.destroy();stage.replaceChildren();control=FF.create({element:stage,field:D.field(f,{label:p.label||f.label,required:p.required,disabled:p.disabled,readOnly:p.readOnly,loading:p.loading,clearable:p.clearable,tooltip:p.tooltip?'Nội dung giải thích cho '+f.label+'.':'',help:p.help?f.config.help||'Nội dung hướng dẫn nhập liệu.':'',error:p.error?'Thông báo kiểm tra dữ liệu.':''}),value:p.content==='empty'?undefined:D.value(f,p.content),onChange:show});open.disabled=!control.canOpen()||p.disabled||p.readOnly||p.loading;show();}
  panel.append(picker(g,'Component',x=>{f=x;paint();}));const name=el('label','ffd-tool'),n=el('input','control');n.placeholder='Giữ Label mặc định';n.dataset.ffdLabel='';n.oninput=()=>{p.label=n.value;paint();};name.append(el('span','','Label'),n);const content=el('label','ffd-tool'),s=el('select','control');s.dataset.ffdContent='';for(const [v,t]of [['value','Ngắn'],['long','Dài'],['veryLong','Rất dài / Nhiều giá trị'],['empty','Trống']]){const o=el('option','',t);o.value=v;s.append(o);}s.onchange=()=>{p.content=s.value;paint();};content.append(el('span','','Nội dung'),s);
  const width=el('label','ffd-tool'),r=el('input');r.type='range';r.min=140;r.max=640;r.step=10;r.value=360;r.dataset.ffdWidth='';stage.style.width='360px';r.oninput=()=>stage.style.width=r.value+'px';width.append(el('span','','Độ rộng khung'),r);panel.append(name,content,width);
  const list=el('div','ffd-flags');for(const [k,t]of flags){const l=el('label'),x=el('input');x.type='checkbox';x.checked=p[k];x.dataset.ffdFlag=k;x.onchange=()=>{p[k]=x.checked;paint();};l.append(x,document.createTextNode(t));list.append(l);}panel.append(list);
  const actions=el('div','ffd-actions'),open=button('Mở Dropdown / Picker','down'),valid=button('Chạy Validation','check');open.dataset.ffdOpen='';open.onclick=()=>control.open();valid.onclick=()=>control.validate();actions.append(open,valid);panel.append(actions);paint();return {destroy:()=>control.destroy(),validate:()=>!control.validate(),get control(){return control;}};
 }
 const render={fields:fieldsView,states:statesView,overflow:overflowView,controls:controlsView};
 // Visited views stay mounted, so typed values survive tab changes.
 function select(tab,view){if(disposed||!group(tab)||!render[view])return;document.activeElement?.blur?.();state.tab=tab;state.view=view;layout.setTabs({primary:tab,secondary:view,secondaryItems:VIEWS.map(([key,label])=>({key,label})),secondaryGroup:'form-fields'});for(const n of section.querySelectorAll('[role=tab][aria-selected=true]'))n.scrollIntoView({block:'nearest',inline:'nearest'});for(const v of views.values())v.host.hidden=true;const key=tab+':'+view;let v=views.get(key);if(!v){const host=el('div','ffd-view');host.dataset.ffdView=key;body.append(host);v={host,api:render[view](host,group(tab))};views.set(key,v);}v.host.hidden=false;body.scrollTop=0;}
 const current=()=>views.get(state.tab+':'+state.view);
 check.onclick=()=>{const ok=current().api.validate();SEVAGO_TOAST.show(ok?'Dữ liệu hợp lệ.':'Có trường cần kiểm tra lại.',{type:ok?'success':'warning',owner:section});};
 reset.onclick=()=>{const v=current();v.api.destroy();v.host.remove();views.delete(state.tab+':'+state.view);select(state.tab,state.view);};
 select('text','fields');
 return {select,activate(){section.hidden=false;layout.header.refreshActions();},deactivate(){document.activeElement?.blur?.();document.dispatchEvent(new PointerEvent('pointerdown'));SEVAGO_TOAST.clear({owner:section});},snapshot:()=>({...state,mounted:[...views.keys()],value:current().api.form?.getValue()??current().api.control?.getValue()}),destroy(){disposed=true;views.forEach(v=>v.api.destroy());views.clear();layout.destroy();}};
}});
