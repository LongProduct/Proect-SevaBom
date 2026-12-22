/* Numeric Components (STD-NUM-001). Every example runs the shared sources: SEVAGO_NUMBER, SEVAGO_FORM_FIELDS,
   the shared Master Table and SEVAGO_EDITABLE_LINES. Mock data only; no API, business rule or record is touched.
   Standard: docs/standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md */
window.SEVAGO_NUMERIC_DEMO_PAGE=Object.freeze({create({section}){
 const N=SEVAGO_NUMBER,F=SEVAGO_FORM_FIELDS,el=(tag,className='',text)=>{const n=document.createElement(tag);if(className)n.className=className;if(text!=null)n.textContent=text;return n;};
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const views=[{key:'guide',label:'Number Format Guidelines'},{key:'inputs',label:'Input & Display'},{key:'states',label:'States & Validation'},{key:'tables',label:'Table Integration'},{key:'calc',label:'Calculation & Precision'},{key:'qa',label:'QA Checklist'}];
 const state={view:'guide',values:{},qa:[]},mounted=new Map(),cleanups=[];let disposed=false,table=null,lines=null;
 section.dataset.pageId='numeric-demo';section.classList.add('sevago-config-page','nmd-page');
 const layout=SEVAGO_UI.createDataPage({section,title:'Numeric Components',primaryTabs:{label:'Nhóm Numeric Components',items:views,onChange:key=>show(key)}});
 layout.header?.setScopeSelector?.(el('span','nmd-mock','STD-NUM-001 · Dữ liệu Mock'));
 const body=el('div','nmd-body');layout.slot.append(body);
 const card=(host,title,hint,id)=>{const c=el('section','nmd-card');if(id)c.dataset.nmd=id;c.append(el('h2','',title));if(hint)c.append(el('p','nmd-hint',hint));host.append(c);return c;};
 const tableOf=(head,rows,cls='nmd-table')=>{const t=el('table',cls);t.innerHTML=`<thead><tr>${head.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`;return t;};
 const nf=numberFormat=>({type:'number',numberFormat});

 /* 1. Guidelines: matrix generated from the shared presets, so the page can never disagree with the code. */
 const matrix=[['goldWeight','1250.1234'],['metalWeight','12.35'],['convertedStoneWeight','0.125'],['goldEquivalent9999','9.1134'],['materialLoss','0.0025'],['recoveryWeight','0.035'],['goldPurity','75',{percentageScale:'percent'}],['percentage','2.5',{percentageScale:'percent'}],['quantity','1250'],['currencyVND','12500000'],['customNumber','12.345678',{decimalPlaces:6}]];
 function guide(host){
  const m=card(host,'Numeric Format Matrix','Sinh trực tiếp từ preset dùng chung (SEVAGO_NUMBER). Dấu “,” ngăn hàng nghìn, dấu “.” thập phân; không theo locale hệ điều hành.','matrix');
  m.append(tableOf(['Semantic type','Preset','Display / Input','Unit','Số âm','Ví dụ'],matrix.map(([type,v,extra={}])=>{const c=N.schema(nf({semanticType:type,...extra}));return [`<code>${type}</code>`,`<code>${c.preset}</code>`,c.decimalPlaces+' / '+c.decimalPlaces,c.unitId?esc(`${N.units[c.unitId].code||'—'} · ${N.units[c.unitId].label} · ${N.units[c.unitId].symbol}`):'Theo nghiệp vụ',c.allowNegative?'Cho phép':'Không (mặc định)',N.displayHTML(v,nf({semanticType:type,...extra}))];})));
  const u=card(host,'Đơn vị đo lường (UoM)','Giá trị số và đơn vị là hai dữ liệu riêng. Mã Master Data chưa xác minh để trống; không tự quy đổi gram / carat / kg sang Lượng.','uom');
  u.append(tableOf(['ID','Code','Label','Symbol','Nhóm','Nguồn'],Object.entries(N.units).map(([id,x])=>[`<code>${id}</code>`,x.code?esc(x.code):'<span class="nmd-muted">Chưa xác minh</span>',esc(x.label),esc(x.symbol),esc(x.group),esc(x.source||'Master Data thực tế — chưa xác minh')])));
  const r=card(host,'Quy tắc chung','Tham chiếu: STD-NUM-001.','rules');const ul=el('ul','nmd-list');for(const t of ['Hiển thị đủ số lẻ quy định: 0 → 0.0000, 1.5 → 1.5000 với goldWeight.','Null / undefined hiển thị —; field trống không tự gán 0; 0 là giá trị hợp lệ.','Số âm chỉ khi field bật allowNegative; dữ liệu âm không bị đổi dấu hay ép 0.','Không làm tròn khi chưa có quy tắc được duyệt: giá trị có nhiều chữ số hơn quy chuẩn hiển thị đủ chữ số và được đánh dấu.','Tuổi vàng: schema phải khai báo percentageScale (percent 0–100 hoặc ratio 0–1); không đoán theo độ lớn.','Bảng cùng đơn vị: đơn vị lên tiêu đề cột, ví dụ “Tổng TL (L)”.','Mã Bag, mã nhân viên, PO, barcode là chuỗi: 000123 giữ nguyên.'])ul.append(el('li','',t));r.append(ul);
 }

 /* 2. Inputs and NumberDisplay. Readouts show the committed canonical value, never the formatted text. */
 const inputFields=[
  {key:'goldWeight',label:'Trọng lượng vàng (goldWeight)',type:'goldweight',placeholder:'0.0000',help:'4 số lẻ, đơn vị L (Lượng). Không cho số âm.'},
  {key:'goldWeightRequired',label:'Trọng lượng bắt buộc',type:'goldweight',required:true,placeholder:'0.0000',help:'Bắt buộc kiểm tra thiếu giá trị; 0 là hợp lệ.'},
  {key:'adjustment',label:'Điều chỉnh chênh lệch (cho phép âm)',type:'goldweight',allowNegative:true,min:'-1000',placeholder:'0.0000',help:'Ví dụ field điều chỉnh: allowNegative và min do nghiệp vụ duyệt.'},
  {key:'goldPurity',label:'Tuổi vàng (goldPurity, scale 0–100)',type:'goldpurity',placeholder:'0.00'},
  {key:'quantity',label:'Số lượng sản phẩm rời (quantity)',type:'quantity'},
  {key:'currency',label:'Thành tiền (currencyVND)',type:'decimal',numberFormat:{semanticType:'currencyVND'}},
  {key:'percentage',label:'Tỷ lệ (percentage)',type:'decimal',numberFormat:{semanticType:'percentage',percentageScale:'percent'}},
  {key:'custom',label:'Hệ số Custom (6 số lẻ)',type:'customnumber',numberFormat:{semanticType:'customNumber',decimalPlaces:6}}];
 const formatOf=f=>({goldweight:{semanticType:'goldWeight'},goldpurity:{semanticType:'goldPurity',percentageScale:'percent'},quantity:{semanticType:'quantity'}})[f.type]||f.numberFormat;
 function inputs(host){
  const c=card(host,'Number Input','Gõ, dán hoặc dùng ↑ ↓. Khi rời trường: kiểm tra chặt, đủ số lẻ và nhóm hàng nghìn. Sai định dạng: giữ nguyên bản nháp và báo lỗi.','inputs');
  const formHost=el('div','nmd-form');c.append(formHost);const readout=el('div','nmd-readout');c.append(readout);
  const form=F.form({element:formHost,fields:inputFields,values:{goldWeight:'1250.1234',quantity:1250,currency:'12500000',goldPurity:'75',percentage:'2.5',custom:'12.345678'},onChange:v=>{state.values=v;paint();}});cleanups.push(()=>form.destroy());state.values=form.getValue();state.form=form;
  function paint(){readout.replaceChildren(tableOf(['Field','Giá trị canonical (emit)','NumberDisplay · short','full','none','Nháp lỗi'],inputFields.map(f=>{const v=state.values[f.key],fmt=formatOf(f),draft=formHost.querySelector(`[data-ff-field="${f.key}"] [data-ff-draft]`)?.dataset.ffDraft;return [esc(f.label),`<code data-nmd-value="${f.key}">${esc(v==null?'null':JSON.stringify(v))}</code>`,N.displayHTML(v,nf({...fmt,unitDisplay:'short'})),N.displayHTML(v,nf({...fmt,unitDisplay:'full'})),N.displayHTML(v,nf({...fmt,unitDisplay:'none'})),draft?`<span class="nmd-bad" data-nmd-draft="${f.key}">${esc(draft)}</span>`:'—'];}),'nmd-table nmd-readout-table'));}
  formHost.addEventListener('input',()=>queueMicrotask(paint));paint();
  const actions=el('div','nmd-row'),check=SEVAGO_RECORD.button('Kiểm tra dữ liệu','check',true),result=el('span','nmd-hint');check.dataset.nmdValidate='';check.onclick=()=>{const ok=form.validate();result.textContent=ok?'Hợp lệ: có thể lưu.':'Có trường chưa hợp lệ: không lưu, không gửi giá trị cũ.';result.className=ok?'nmd-ok':'nmd-bad';result.dataset.nmdResult=String(ok);};actions.append(check,result);c.append(actions);
  const d=card(host,'Number Display','Một renderer cho Detail, Dashboard và dòng tổng: căn phải, số tabular, tiêu đề (title) chứa giá trị gốc đầy đủ.','display');
  d.append(tableOf(['Giá trị gốc','goldWeight','goldPurity','quantity','currencyVND'],[[0],[1],[1.5],['1250.1234'],[null],[''],['1.123456'],['abc'],['-0.0012']].map(([v])=>[`<code>${esc(v===null?'null':JSON.stringify(v))}</code>`,N.displayHTML(v,nf({semanticType:'goldWeight'})),N.displayHTML(v,nf({semanticType:'goldPurity',percentageScale:'percent'})),N.displayHTML(v,nf({semanticType:'quantity'})),N.displayHTML(v,nf({semanticType:'currencyVND'}))])));
  d.append(el('p','nmd-hint','1.123456 có nhiều chữ số hơn 4: giữ đủ và gạch chân chấm để kiểm tra, vì chưa có quy tắc làm tròn được BA duyệt. Âm hoặc sai định dạng không bị sửa thành 0.'));
  return form;
 }

 /* 3. States: the shared Field Wrapper states, plus the strict validation tester. */
 function states(host){
  const s=card(host,'State inventory','Default, Focus, Filled, Empty, Error, Disabled, Read-only, Loading; Required là thuộc tính kết hợp.','states');const h=el('div','nmd-form');s.append(h);
  const f=F.form({element:h,fields:[{key:'empty',label:'Empty',type:'goldweight',placeholder:'0.0000'},{key:'filled',label:'Filled',type:'goldweight'},{key:'required',label:'Required (trống)',type:'goldweight',required:true},{key:'error',label:'Error (từ máy chủ Mock)',type:'goldweight',error:'Trọng lượng vượt tồn kho Mock.'},{key:'disabled',label:'Disabled',type:'goldweight',disabled:true},{key:'readonly',label:'Read-only',type:'goldweight',readOnly:true},{key:'loading',label:'Loading',type:'goldweight',loading:true}],values:{filled:'12.35',error:'99.5',disabled:'8.12',readonly:'20.47'}});cleanups.push(()=>f.destroy());
  const t=card(host,'Kiểm tra nhập liệu chặt','Nhập chuỗi để xem cách mỗi preset xử lý: không đoán locale, không nhận exponent, chữ hay đơn vị lẫn trong số.','tester');const th=el('div','nmd-form');t.append(th);const out=el('div');t.append(out);
  const tf=F.form({element:th,fields:[{key:'text',label:'Chuỗi nhập / dán',type:'text',placeholder:'Ví dụ 1,250.1234'}],values:{text:'1,250.1234'},onChange:v=>run(v.text)});cleanups.push(()=>tf.destroy());
  function run(text){const presets=[['goldWeight',{}],['goldPurity',{percentageScale:'percent'}],['quantity',{}],['currencyVND',{}],['customNumber',{decimalPlaces:6}]];
   out.replaceChildren(tableOf(['Preset','Parse','Canonical','Kiểm tra','Hiển thị'],presets.map(([type,extra])=>{const col=nf({semanticType:type,...extra}),p=N.parseInput(text,col),r=p.state==='valid'?N.validate(p.canonical,col):{valid:p.state!=='invalid',message:p.state==='invalid'?'Không hợp lệ':'Trống'};return [`<code>${type}</code>`,esc(p.state),`<code>${esc(p.canonical??'—')}</code>`,r.valid?'<span class="nmd-ok">Hợp lệ</span>':`<span class="nmd-bad">${esc(r.message)}</span>`,r.valid&&p.canonical!=null?N.displayHTML(p.canonical,col):'—'];})));}
  run('1,250.1234');
 }

 /* 4. Shared Master Table (read-only) and Editable Detail Table. */
 const bagRows=[{id:'b1',code:'BAG001',total:'12.35',stone:'0.2',metal:'12.15',qty:2},{id:'b2',code:'BAG002',total:'8.12',stone:'0.01',metal:'8.11',qty:10},{id:'b3',code:'000123',total:'1.123456',stone:null,metal:null,qty:100},{id:'b4',code:'BAG004',total:null,stone:null,metal:null,qty:null}];
 const bagSchema=[{key:'code',label:'Mã Bag',type:'text',width:140},N.column({key:'total',label:'Tổng TL',type:'number',width:150,numberFormat:{semanticType:'goldWeight',unitInHeader:true}}),N.column({key:'stone',label:'TL đá quy đổi',type:'number',width:170,numberFormat:{semanticType:'convertedStoneWeight',unitInHeader:true}}),N.column({key:'metal',label:'TL kim loại',type:'number',width:160,numberFormat:{semanticType:'metalWeight',unitInHeader:true}}),{key:'qty',label:'Số lượng',type:'number',width:120,numberFormat:{semanticType:'quantity'}}];
 async function tables(host){
  const t=card(host,'Advanced Data Table · read-only','Bảng dùng chung, chỉ xem: sort / lọc theo giá trị gốc, dòng tổng cộng bằng decimal chính xác trên toàn bộ dữ liệu. Đơn vị nằm ở tiêu đề cột.','master');const slot=el('div','nmd-grid');t.append(slot);
  const loading=SEVAGO_LOADING.create();slot.append(loading);
  table=await SEVAGO_UI.createTable(slot,{id:'component-numeric-demo',moduleId:'component',pageId:'numeric-demo',storageKey:'sevago-component-numeric-demo-v1',title:'Numeric Components · Mock',schema:bagSchema,primaryKey:'code',data:bagRows,reloadData:async()=>bagRows,totalCount:()=>bagRows.length,selectionLabel:'Bag',searchPlaceholder:'Tìm mã Bag...',columnGroups:false,actions:{selection:false},toolIds:['refresh','export','reset'],toolbar:{features:{date:false,status:false}},summary:{showSummary:true,scope:'all',label:'Tổng cộng',columns:{total:'sum',stone:'sum',metal:'sum',qty:'sum'}},onOpenRecord(){}});
  loading.remove();if(disposed){table.destroy();table=null;return;}
  const e=card(host,'Editable Detail Table','Ô số dùng Number Input dùng chung: cùng kiểm tra, cùng định dạng. Giá trị dòng là chuỗi decimal canonical. Tổng tính bằng decimal chính xác; khác đơn vị thì không cộng.','lines');const lh=el('div');e.append(lh);
  const columns=[{key:'code',label:'Mã vật tư',type:'text',required:true,width:140},{key:'weight',label:'Trọng lượng (L)',type:'goldweight',required:true,width:170},{key:'purity',label:'Tuổi vàng (%)',type:'goldpurity',width:150},{key:'pieces',label:'Số lượng',type:'integer',min:0,width:120}];
  lines=SEVAGO_EDITABLE_LINES.create({element:lh,rows:[{id:'l1',code:'VT-001',weight:'12.35',purity:'75',pieces:2},{id:'l2',code:'VT-002',weight:'8.12',purity:'58.5',pieces:1}],configuration:{title:'Dòng nguyên liệu Mock',help:'Mock: tổng trọng lượng = tổng các dòng (decimal chính xác).',columns,createRow:()=>({code:'',weight:null,purity:null,pieces:null}),summary:rows=>{const s=N.calc.sum(rows.map(r=>r.weight));return [{key:'weight-total',label:'Tổng trọng lượng',value:s.state==='valid'?s.value:null,numberFormat:nf({semanticType:'goldWeight'})}];}}});
  const watch=F.watch(lh);cleanups.push(()=>{watch.destroy();lines?.destroy();});
  const row=el('div','nmd-row'),save=SEVAGO_RECORD.button('Kiểm tra trước khi lưu','check',true),msg=el('span','nmd-hint');save.dataset.nmdLinesSave='';save.onclick=()=>{const drafts=lines.drafts(),errors=drafts.length?{}:SEVAGO_EDITABLE_LINES.validate(lines.getValue(),{columns});if(!drafts.length)lines.setErrors(errors);const ok=!drafts.length&&!Object.keys(errors).length;msg.className=ok?'nmd-ok':'nmd-bad';msg.textContent=ok?'Hợp lệ: '+lines.getValue().map(r=>r.weight).join(' + ')+' L':drafts.length?'Ô đang nhập chưa hợp lệ: '+drafts.map(d=>d.message).join('; '):'Có dòng chưa hợp lệ.';msg.dataset.nmdLinesResult=String(ok);};row.append(save,msg);e.append(row);
 }

 /* 5. Calculation: decimal-safe results next to what native JavaScript floats would give. */
 function calc(host){
  const c=card(host,'Tính toán decimal chính xác','SEVAGO_NUMBER.calc: cộng, trừ, nhân, so sánh chính xác trên chuỗi decimal; phép chia bắt buộc precision và quy tắc làm tròn đã duyệt.','calc');
  const tryIt=f=>{try{return esc(f());}catch(e){return `<span class="nmd-bad">${esc(e.message)}</span>`;}},gw=v=>N.formatGoldWeight(v);
  c.append(tableOf(['Phép tính','SEVAGO_NUMBER','JavaScript Number'],[
   ['0.1 + 0.2 (goldWeight)',tryIt(()=>gw(N.calc.add('0.1','0.2'))),esc(String(0.1+0.2))],
   ['12.3500 + 8.1200',tryIt(()=>gw(N.calc.add('12.35','8.12'))),esc(String(12.35+8.12))],
   ['20.4700 − 0.2100',tryIt(()=>gw(N.calc.sub('20.47','0.21'))),esc(String(20.47-0.21))],
   ['1.1 × 3',tryIt(()=>N.calc.mul('1.1','3')),esc(String(1.1*3))],
   ['1 ÷ 3 (chưa có quy tắc)',tryIt(()=>N.calc.div('1','3')),esc(String(1/3))],
   ['1 ÷ 3 (precision 4, half-up — ví dụ, chưa duyệt)',tryIt(()=>N.calc.div('1','3',{precision:4,roundingPolicy:'half-up'})),'—'],
   ['Tổng 12.35 L + 3.5 g',tryIt(()=>JSON.stringify(N.calc.sum(['12.35','3.5'],{units:['TL','GRAM']}))),esc(String(12.35+3.5))+' (sai: khác đơn vị)'],
   ['Tổng [null, null]',tryIt(()=>JSON.stringify(N.calc.sum([null,null]))),'0 (sai: thiếu dữ liệu thành 0)'],
   ['Tổng [1.5, null] · missing skip / strict',tryIt(()=>JSON.stringify(N.calc.sum(['1.5',null]))+' / '+JSON.stringify(N.calc.sum(['1.5',null],{missing:'strict'}))),'—'],
   ['Sort 2, 10, 100 theo giá trị',tryIt(()=>['10','100','2'].sort(N.compare).join(', ')),esc(['10','100','2'].sort().join(', '))+' (sai: theo chuỗi)']]));
  const p=card(host,'Precision 4 lớp','Input, Display, Storage và Calculation là 4 precision khác nhau.','precision');
  p.append(tableOf(['Lớp','Quy định trong SEVAGO hiện tại'],[['Input','Theo preset (goldWeight 4); vượt quá thì báo lỗi, không cắt hay làm tròn.'],['Display','Theo preset; dữ liệu có nhiều chữ số hơn hiển thị đủ và đánh dấu khi chưa có quy tắc làm tròn.'],['Storage / API','Chưa xác minh hợp đồng API: Form semantic phát chuỗi canonical "1250.1234"; Record engine Mock vẫn dùng Number.'],['Calculation','Decimal chính xác (BigInt); không làm tròn giữa chừng; phép chia cần quy tắc được duyệt.']].map(r=>r.map(esc))));
  const x=card(host,'Copy, paste, Excel','Copy lấy giá trị gốc đầy đủ; paste qua kiểm tra chặt; Excel giữ giá trị số và mã định dạng tương ứng.','clipboard');
  x.append(tableOf(['Giá trị','Excel value','Number format'],[['1250.1234',{semanticType:'goldWeight'}],['1.123456',{semanticType:'goldWeight'}],['75',{semanticType:'goldPurity',percentageScale:'percent'}],['12345678901234567.89',{semanticType:'customNumber',decimalPlaces:2}]].map(([v,f])=>{const e=N.excel(v,nf(f));return [`<code>${esc(v)}</code>`,esc(e?.value??e?.text??'—')+(e?.precisionFallback?' <span class="nmd-hint">(text: vượt 15 chữ số Excel)</span>':''),`<code>${esc(e?.formatCode||'—')}</code>`];})));
 }

 /* 6. QA: the 24 acceptance cases. Unit-level cases run here; interaction cases point to the end-to-end test. */
 function qaRun(){
  const gw=nf({semanticType:'goldWeight'}),t=(id,name,fn)=>{let ok=false,detail='';try{const r=fn();ok=r===true||r?.ok===true;detail=r?.detail??'';}catch(e){detail=e.message;}return {id,name,ok,detail,kind:'unit'};},e2e=(id,name)=>({id,name,ok:null,detail:'Kiểm thử thao tác thật: tests/numeric-components.cjs',kind:'e2e'});
  const d=v=>N.details(v,gw).number,same=(a,b)=>({ok:JSON.stringify(a)===JSON.stringify(b),detail:JSON.stringify(a)});
  return [
   t('NUM-01','goldWeight 0, 1, 1.5',()=>same([0,1,1.5].map(d),['0.0000','1.0000','1.5000'])),
   t('NUM-02','1250.1234 / 1,250.1234',()=>same([d('1250.1234'),N.parseInput('1,250.1234').canonical],['1,250.1234','1250.1234'])),
   t('NUM-03','null, undefined, rỗng',()=>same([null,undefined,''].map(v=>N.format(v,gw)),['—','—','—'])),
   t('NUM-04','Bắt buộc: trống lỗi, 0 hợp lệ',()=>same([N.validate(null,gw,{required:true}).code,N.validate(0,gw,{required:true}).valid],['required',true])),
   t('NUM-05','-0.0012',()=>same([N.validate('-0.0012',gw).code,N.validate('-0.0012',{...gw,allowNegative:true,min:'-1'}).valid],['negative',true])),
   t('NUM-06','1.12345 ở precision 4',()=>same(N.validate('1.12345',gw).code,'precision')),
   t('NUM-07','12,34; 1..2; abc; 1e3; NaN; Infinity',()=>same(['12,34','1..2','abc','1e3','NaN','Infinity'].map(v=>N.parseInput(v).state),Array(6).fill('invalid'))),
   t('NUM-08','Dán 1,234.0000',()=>same(N.parseInput(' 1,234.0000 ').canonical,'1234')),
   t('NUM-09','goldPurity 75 (scale 0–100)',()=>same([N.formatGoldPurity(75),N.format(0.75,nf({semanticType:'goldPurity',percentageScale:'ratio'}))],['75.00%','75.00%'])),
   t('NUM-10','quantity 1250 / 1.5; VND 12500000',()=>same([N.format(1250,nf({semanticType:'quantity'})),N.validate(1.5,nf({semanticType:'quantity'})).code,N.formatCurrency(12500000)],['1,250','precision','12,500,000 ₫'])),
   e2e('NUM-11','min, max, required, disabled, readOnly'),
   t('NUM-12','0.1 + 0.2',()=>same(d(N.calc.add('0.1','0.2')),'0.3000')),
   t('NUM-13','12.3500 + 8.1200',()=>same(d(N.calc.add('12.35','8.12')),'20.4700')),
   t('NUM-14','Sort 2, 10, 100; lọc > 2',()=>same([['100','2','10'].sort(N.compare),['2','10','100'].filter(v=>N.compare(v,'2')>0)],[['2','10','100'],['10','100']])),
   t('NUM-15','Tổng khác đơn vị',()=>same(N.calc.sum(['1','2'],{units:['TL','GRAM']}).state,'mixed-unit')),
   t('NUM-16','raw 1.123456, display 4',()=>{const x=N.details('1.123456',gw);return same([x.canonical,x.number,x.precisionPolicy],['1.123456','1.123456','unapproved']);}),
   e2e('NUM-17','Copy / paste, ô lỗi, Master Table chỉ xem'),
   t('NUM-18','000123 là mã Bag',()=>same([N.isNumeric(bagSchema[0]),bagRows[2].code],[false,'000123'])),
   t('NUM-19','Nhiều null / toàn null',()=>same([N.calc.sum([null,null]).state,N.calc.sum(['1',null]).value,N.aggregate([null,null],'sum',{exact:true})],['empty','1',null])),
   e2e('NUM-20','1024×600, resize, pin, giá trị dài, tooltip, Tab'),
   e2e('NUM-21','Nhập nhanh, Tab / Enter / Esc, paste, IME, lưu khi nháp lỗi'),
   t('NUM-22','Excel: không mất chữ số',()=>same([N.excel('1250.1234',gw).value,N.excel('12345678901234567.89',nf({semanticType:'customNumber',decimalPlaces:2})).precisionFallback],['1250.1234',true])),
   e2e('NUM-23','Lỗi lưu / đổi giá trị từ ngoài'),
   e2e('NUM-24','Module cũ trước / sau')];
 }
 function qa(host){
  const c=card(host,'Acceptance matrix NUM-01 … NUM-24','Kết quả chạy trực tiếp trên mã nguồn dùng chung khi mở trang. Trường hợp cần thao tác thật được kiểm thử tự động bằng trình duyệt.','qa');const out=el('div');c.append(out);
  const paint=()=>{state.qa=qaRun();out.replaceChildren(tableOf(['ID','Tình huống','Kết quả','Chi tiết'],state.qa.map(x=>[`<b>${x.id}</b>`,esc(x.name),x.ok===null?'<span class="nmd-muted">E2E</span>':x.ok?'<span class="nmd-ok" data-nmd-qa="pass">PASS</span>':'<span class="nmd-bad" data-nmd-qa="fail">FAIL</span>',esc(x.detail)])));};
  const b=SEVAGO_RECORD.button('Chạy lại','refresh');b.onclick=paint;c.append(b);paint();
 }

 const builders={guide,inputs,states,tables,calc,qa};
 function show(key){state.view=key;layout.setTabs?.({primary:key,secondaryItems:[]});for(const [k,v]of mounted)v.hidden=k!==key;
  if(!mounted.has(key)){const v=el('div','nmd-view');v.dataset.nmdView=key;body.append(v);mounted.set(key,v);builders[key](v);}
  if(key==='tables')table?.api.resume();else table?.api.suspend?.();}
 layout.setTabs?.({primary:'guide',secondaryItems:[]});show('guide');
 return {setValue(key,value){state.form?.field(key)?.setValue(value);state.values=state.form?.getValue()||state.values;},validate:()=>state.form?.validate({show:true}),activate(){section.hidden=false;if(state.view==='tables')table?.api.resume();},deactivate(){table?.api.suspend?.();document.dispatchEvent(new PointerEvent('pointerdown'));},show,
  tableApi:()=>table?.api||null,
  snapshot:()=>({view:state.view,values:{...state.values},qa:state.qa.map(x=>({id:x.id,ok:x.ok})),table:table?.api.snapshot?.()||null,lines:lines?.getValue()||null,drafts:lines?.drafts()||[]}),
  destroy(){disposed=true;cleanups.forEach(f=>f());table?.destroy();layout.destroy?.();}};
}});
