/* Master Workflow Demo · Mock data and workflow configurations (2026-12-30 · Draft, Pending Product Design Review).
   Five independent demos, each with its own localStorage key; no Production API or database. Business formulas are NOT defined here:
   “Chênh lệch” is a plain Mock subtraction (actual − declared, decimal-safe via SEVAGO_NUMBER.calc) for illustration only. */
window.SEVAGO_WORKFLOW_DEMO_DATA=(()=>{
 'use strict';
 const N=()=>SEVAGO_NUMBER,clone=v=>v==null?v:JSON.parse(JSON.stringify(v));
 const DEMOS=Object.freeze([
  {key:'linear',label:'01 Linear Workflow',title:'Tiếp nhận nguyên liệu',pageTitle:'Chi tiết tiếp nhận nguyên liệu',draft:true},
  {key:'conditional',label:'02 Conditional Workflow',title:'Kiểm tra chất lượng QC',pageTitle:'Chi tiết kiểm tra chất lượng',draft:true},
  {key:'multistage',label:'03 Multi-stage Operation',title:'Xử lý nguyên liệu',pageTitle:'Chi tiết xử lý nguyên liệu',draft:true},
  {key:'wizard',label:'04 Create Wizard',title:'Tạo đơn hàng',pageTitle:'Tạo đơn hàng',draft:true},
  {key:'completed',label:'05 Completed Workflow',title:'Phiếu tiếp nhận đã hoàn thành',pageTitle:'Chi tiết tiếp nhận nguyên liệu',draft:false}]);
 const USER='Dương Đức Thảo (NV018)';
 const sum=(rows,key)=>(rows||[]).reduce((a,r)=>r[key]==null||r[key]===''?a:N().calc.add(a,String(r[key])),'0');
 const diff=r=>r.actual==null||r.actual===''||r.declared==null||r.declared===''?null:N().calc.sub(String(r.actual),String(r.declared));
 const opt=list=>list.map(([value,label])=>({value,label}));

 /* ---------- 01 Linear · Tiếp nhận nguyên liệu từ khách hàng ---------- */
 const PACK=opt([['intact','Nguyên vẹn'],['torn','Rách / thủng'],['dented','Móp méo'],['seal','Niêm phong lỗi']]);
 const MATERIAL=opt([['au24','Vàng 24K'],['au18','Vàng 18K'],['wg14','Vàng trắng 14K'],['ag925','Bạc 925']]);
 const COLOR=opt([['yellow','Vàng'],['white','Trắng'],['rose','Hồng']]);
 const materialSchema=[{key:'material',label:'Loại nguyên liệu',type:'select',width:170,options:MATERIAL},{key:'color',label:'Màu',type:'select',width:110,options:COLOR},{key:'purity',label:'Tuổi',type:'number',width:110,numberFormat:{semanticType:'goldPurity',percentageScale:'percent'}},
  {key:'declared',label:'TL khách báo',type:'number',width:140,numberFormat:{semanticType:'goldWeight'}},{key:'actual',label:'TL thực tế',type:'number',width:140,numberFormat:{semanticType:'goldWeight'}},{key:'diff',label:'Chênh lệch (Mock)',type:'number',width:150,numberFormat:{decimalPlaces:4}}];
 const materialFields=[{key:'material',label:'Loại nguyên liệu',type:'select',required:true,options:MATERIAL},{key:'color',label:'Màu nguyên liệu',type:'select',required:true,options:COLOR},{key:'purity',label:'Tuổi nguyên liệu',type:'goldpurity',required:true},
  {key:'declared',label:'Trọng lượng khách báo',type:'goldweight',required:true},{key:'actual',label:'Trọng lượng thực tế',type:'goldweight',required:true},{key:'diff',label:'Chênh lệch (Mock)',type:'calculated',numberFormat:{decimalPlaces:4},compute:diff,help:'Tự tính = TL thực tế − TL khách báo (Mock), không nhập tay.'}];
 // Embedded Table Integration (2026-12-30): totals live in the Embedded Table Summary Row (Embedded Table Demo D), not in a separate
 // summary card. Σ Chênh lệch = Σ(thực tế − khách báo) = Σ thực tế − Σ khách báo (both weights are required on every row).
 const weightTotals={showSummary:true,scope:'all',label:'Tổng cộng',columns:{declared:'sum',actual:'sum',diff:'sum'}};
 const linearSteps=()=>[
  {id:'packaging',label:'Xác nhận bao bì',initial:()=>({packageStatus:'',declaredGross:null,actualGross:null,note:''}),
   sections:({values})=>[{id:'pack',type:'form',title:'Tình trạng bao bì',fields:[{key:'packageStatus',label:'Tình trạng bao bì',type:'radio',required:true,options:PACK,span:2},
    {key:'declaredGross',label:'Trọng lượng gồm bao bì khách báo',type:'goldweight',required:true},{key:'actualGross',label:'Trọng lượng gồm bao bì thực tế',type:'goldweight',required:true},
    {key:'photos',label:'Ảnh bao bì (Mock)',type:'images',span:2},{key:'note',label:'Ghi chú',type:'textarea',span:2,required:r=>Boolean(r.packageStatus)&&r.packageStatus!=='intact',help:'Bắt buộc khi bao bì không nguyên vẹn.'}]}],
   validate:v=>v.packageStatus&&v.packageStatus!=='intact'&&!String(v.note||'').trim()?'Bao bì không nguyên vẹn: cần ghi chú tình trạng.':''},
  {id:'weight',label:'Kiểm tra trọng lượng',initial:()=>({lines:[]}),
   sections:({values,mode})=>[{id:'lines',type:'lines',title:'Danh sách nguyên liệu tiếp nhận',key:'lines',schema:materialSchema,fields:materialFields,itemLabel:'nguyên liệu',addLabel:'Thêm nguyên liệu',createRow:()=>({material:'',color:'',purity:null,declared:null,actual:null}),summary:weightTotals,
     validate:rows=>rows.length?'':'Cần ít nhất 1 dòng nguyên liệu.'}],
   validate:v=>(v.lines||[]).length?'':'Danh sách nguyên liệu đang trống.'},
  {id:'process',label:'Xử lý từng loại',initial:()=>({spectro:'',stamp:[],codeCheck:'',stoneWeight:null,diffHandling:'',diffNote:''}),
   sections:({data})=>[{id:'checks',type:'form',title:'Kiểm tra theo loại',fields:[{key:'spectro',label:'Đo quang phổ',type:'radio',required:true,options:opt([['pass','Đạt'],['fail','Không đạt'],['pending','Chưa đo']])},
    {key:'codeCheck',label:'Kiểm mã hàng',type:'select',required:true,options:opt([['match','Khớp phiếu khách'],['mismatch','Không khớp']])},{key:'stamp',label:'Kiểm tem / Tính đá',type:'checkboxgroup',options:opt([['stamp','Tem hợp lệ'],['stone','Có đá cần tính']]),span:2},
    {key:'stoneWeight',label:'Trọng lượng đá (Mock)',type:'goldweight',visible:r=>(r.stamp||[]).includes('stone'),required:r=>(r.stamp||[]).includes('stone')}]},
    {id:'diff',type:'form',title:'Xử lý chênh lệch',fields:[{key:'diffHandling',label:'Phương án xử lý',type:'select',required:true,options:opt([['none','Không chênh lệch'],['customer','Khách hàng xác nhận chênh lệch'],['record','Lập biên bản chênh lệch']])},
     {key:'diffNote',label:'Nội dung biên bản',type:'textarea',span:2,visible:r=>r.diffHandling==='record',required:r=>r.diffHandling==='record'}]}],
   validate:v=>v.spectro==='pending'?'Đo quang phổ chưa thực hiện: không thể chuyển bước.':''}];
 const linearConfirm=()=>({title:'Hoàn thành tiếp nhận nguyên liệu?',message:'Phiếu sẽ chuyển sang chế độ chỉ xem. Chỉnh sửa sau khi hoàn thành cần quy trình điều chỉnh riêng (Mock).',confirmLabel:'Hoàn thành'});

 /* ---------- 02 Conditional · Kiểm tra chất lượng sản phẩm QC ---------- */
 const DEFECT=opt([['scratch','Trầy xước'],['stone','Rơi / lỏng đá'],['solder','Lỗi hàn'],['size','Sai kích thước'],['polish','Đánh bóng chưa đạt']]);
 const conditionalSteps=()=>[
  {id:'receive',label:'Tiếp nhận sản phẩm',initial:()=>({product:'',lot:'',qty:null,receivedAt:''}),
   sections:()=>[{id:'receive',type:'form',title:'Thông tin sản phẩm',fields:[{key:'product',label:'Sản phẩm',type:'select',required:true,options:opt([['ring','Nhẫn nữ ổ 4 chấu 18K'],['neck','Dây chuyền mắt xích 18K'],['earr','Bông tai giọt nước 14K']])},{key:'lot',label:'Mã lô',type:'text',required:true,placeholder:'LO-2026-...'},{key:'qty',label:'Số lượng kiểm',type:'quantity',required:true},{key:'receivedAt',label:'Thời điểm nhận',type:'datetime',required:true}]}]},
  {id:'inspect',label:'Kiểm tra chất lượng',initial:()=>({criteria:[],result:'',defects:[],defectQty:null}),
   sections:()=>[{id:'inspect',type:'form',title:'Kết quả kiểm tra',fields:[{key:'criteria',label:'Tiêu chí đã kiểm',type:'checkboxgroup',required:true,options:opt([['look','Ngoại quan'],['size','Kích thước'],['weight','Trọng lượng'],['stone','Gắn đá']]),span:2},
    {key:'result',label:'Kết quả',type:'radio',required:true,options:opt([['pass','Đạt'],['fail','Không đạt']]),span:2},{key:'defects',label:'Lỗi phát hiện',type:'multiselect',options:DEFECT,visible:r=>r.result==='fail',required:r=>r.result==='fail'},{key:'defectQty',label:'Số lượng lỗi',type:'quantity',visible:r=>r.result==='fail',required:r=>r.result==='fail'}]}]},
  // Conditional: decided by the inspection result. Undecided → “Có điều kiện”; Đạt → Bỏ qua; Không đạt → required.
  {id:'fix',label:'Xử lý lỗi',when:d=>!d.result?null:d.result==='fail',initial:()=>({fixAction:'',owner:'',due:'',fixNote:''}),
   sections:()=>[{id:'fix',type:'form',title:'Phương án xử lý lỗi',fields:[{key:'fixAction',label:'Phương án',type:'radio',required:true,options:opt([['rework','Sửa lại'],['replace','Đổi sản phẩm mới'],['scrap','Hủy sản phẩm']]),span:2},
    {key:'owner',label:'Bộ phận xử lý',type:'select',required:true,options:opt([['finish','Tổ Nguội'],['polish','Tổ Đánh bóng'],['setting','Tổ Gắn đá']])},{key:'due',label:'Hạn xử lý',type:'date',required:true},{key:'fixNote',label:'Mô tả xử lý',type:'textarea',required:true,span:2}]}]},
  {id:'confirm',label:'Xác nhận kết quả',initial:()=>({finalResult:'',confirmNote:''}),
   sections:({data})=>[{id:'recap',type:'info',title:'Tóm tắt kiểm tra',fields:[{key:'r',label:'Kết quả kiểm tra',type:'status',value:data.result==='fail'?{label:'Không đạt',tone:'red'}:data.result==='pass'?{label:'Đạt',tone:'green'}:null},{key:'d',label:'Lỗi phát hiện',value:(data.defects||[]).map(x=>DEFECT.find(o=>o.value===x)?.label||x).join(', ')||'—'},{key:'f',label:'Phương án xử lý',value:data.result==='fail'?({rework:'Sửa lại',replace:'Đổi sản phẩm mới',scrap:'Hủy sản phẩm'}[data.fixAction]||'—'):'Không áp dụng'}]},
    {id:'final',type:'form',title:'Xác nhận',fields:[{key:'finalResult',label:'Kết luận',type:'radio',required:true,options:opt(data.result==='fail'?[['passAfterFix','Đạt sau xử lý'],['fail','Không đạt']]:[['pass','Đạt'],['fail','Không đạt']]),span:2},{key:'confirmNote',label:'Ghi chú',type:'textarea',span:2}]}]}];

 /* ---------- 03 Multi-stage · Xử lý nguyên liệu (nhiều phiên làm việc) ---------- */
 function multiSteps(count=4){const base=[
  {id:'receive',label:'Tiếp nhận',initial:()=>({lot:'',inputWeight:null,material:''}),sections:()=>[{id:'receive',type:'form',title:'Tiếp nhận lô nguyên liệu',fields:[{key:'lot',label:'Mã lô',type:'text',required:true},{key:'material',label:'Loại nguyên liệu',type:'select',required:true,options:MATERIAL},{key:'inputWeight',label:'Trọng lượng đầu vào',type:'goldweight',required:true}]}]},
  {id:'check',label:'Kiểm tra',initial:()=>({sample:'',sentQc:false}),sections:()=>[{id:'check',type:'form',title:'Kiểm tra trước xử lý',fields:[{key:'sample',label:'Mã mẫu gửi QC',type:'text',required:true},{key:'sentQc',label:'Đã gửi mẫu cho phòng QC',type:'checkbox',required:true,span:2}]}],validate:v=>v.sentQc?'':'Cần gửi mẫu cho phòng QC trước khi chuyển giai đoạn.'},
  // Waiting for another department (flag qcApproved) and a blocking condition (flag furnaceDown): not editable, tooltip + panel explain why.
  {id:'process',label:'Xử lý',waiting:d=>d.qcApproved?null:{label:'Chờ phòng QC',reason:'Phòng QC đang kiểm tra mẫu. Giai đoạn Xử lý mở khi QC xác nhận (Demo Controls → “QC xác nhận”).',since:'Gửi mẫu: 29/12/2026 15:20 · Nguyễn Minh Anh'},
   blocked:d=>d.furnaceDown?'Lò nung L2 đang bảo trì: chưa đủ điều kiện xử lý (Demo Controls → “Lò sẵn sàng”).':null,
   initial:()=>({furnace:'',temperature:null,duration:null,operator:''}),sections:()=>[{id:'process',type:'form',title:'Thông số xử lý',fields:[{key:'furnace',label:'Lò xử lý',type:'select',required:true,options:opt([['L1','Lò L1'],['L2','Lò L2']])},{key:'operator',label:'Người vận hành',type:'person',required:true,options:opt([['NV021','Lê Quốc Bảo'],['NV030','Đặng Hữu Phước']]).map(o=>({...o,person:{employeeId:o.value,fullName:o.label}}))},{key:'temperature',label:'Nhiệt độ (°C, Mock)',type:'integer',required:true},{key:'duration',label:'Thời gian (phút)',type:'integer',required:true}]}]},
  {id:'reconcile',label:'Đối soát kết quả',initial:d=>({outputs:[{id:'o1',material:d.material||'au18',color:'yellow',purity:null,declared:d.inputWeight??null,actual:null}]}),
   sections:({values})=>[{id:'outputs',type:'lines',title:'Kết quả sau xử lý',key:'outputs',schema:materialSchema.map(c=>c.key==='declared'?{...c,label:'TL đầu vào'}:c.key==='actual'?{...c,label:'TL đầu ra'}:c),fields:materialFields.map(f=>f.key==='declared'?{...f,label:'TL đầu vào'}:f.key==='actual'?{...f,label:'TL đầu ra'}:f.key==='diff'?{...f,help:'Tự tính = TL đầu ra − TL đầu vào (Mock), không nhập tay.'}:f),itemLabel:'kết quả',addLabel:'Thêm kết quả',createRow:()=>({material:'',color:'',purity:null,declared:null,actual:null}),summary:weightTotals,validate:r=>r.length?'':'Cần ít nhất 1 dòng kết quả.'}]}];
  if(count<=4)return base;const extra=['Phân loại','Làm sạch','Sấy khô','Cân lại','Đóng gói','Lưu kho'].slice(0,count-4).map((label,i)=>({id:'extra'+(i+1),label,initial:()=>({done:false,note:''}),sections:()=>[{id:'e',type:'form',title:label,fields:[{key:'done',label:'Đã thực hiện '+label.toLowerCase(),type:'checkbox',required:true,span:2},{key:'note',label:'Ghi chú',type:'textarea',span:2}]}],validate:v=>v.done?'':'Cần xác nhận đã thực hiện “'+label+'”.'}));
  return [...base.slice(0,3),...extra,base[3]];}

 /* ---------- 04 Create Wizard · Tạo đơn hàng phức tạp ---------- */
 const CUSTOMERS=opt([['KH-0012','Công ty TNHH Kim Hoàn Việt'],['KH-0045','Tiệm vàng Ngọc Thẩm'],['KH-0107','Chuỗi trang sức An Phú']]);
 const PRODUCTS=opt([['SP-RING-18K-010240','Nhẫn nữ ổ 4 chấu 18K'],['SP-NECK-18K-010277','Dây chuyền mắt xích 18K'],['SP-EARR-14K-010314','Bông tai giọt nước 14K'],['SP-BRAC-18K-010400','Lắc tay trơn 18K']]);
 const orderSchema=[{key:'product',label:'Sản phẩm',type:'select',width:240,options:PRODUCTS},{key:'qty',label:'SL',type:'number',width:80,numberFormat:{semanticType:'quantity'}},{key:'gold',label:'TL vàng',type:'number',width:120,numberFormat:{semanticType:'goldWeight'}},{key:'price',label:'Đơn giá (Mock)',type:'number',width:150,numberFormat:{preset:'CURRENCY_VND'}},{key:'amount',label:'Thành tiền (chưa thuế)',type:'number',width:190,numberFormat:{preset:'CURRENCY_VND'}}];
 const orderFields=[{key:'product',label:'Sản phẩm',type:'select',required:true,options:PRODUCTS},{key:'qty',label:'Số lượng',type:'quantity',required:true},{key:'gold',label:'TL vàng',type:'goldweight'},{key:'price',label:'Đơn giá (Mock)',type:'currency',required:true},{key:'amount',label:'Thành tiền',type:'calculated',numberFormat:{preset:'CURRENCY_VND'},compute:r=>r.qty&&r.price!=null&&r.price!==''?N().calc.mul(String(r.qty),String(r.price)):null,help:'Tự tính = Số lượng × Đơn giá (Mock), không nhập tay.'}];
 const total=rows=>(rows||[]).reduce((a,r)=>r.amount==null?a:N().calc.add(a,String(r.amount)),'0');
 const orderTotals={showSummary:true,scope:'all',label:'Tổng cộng',columns:{qty:'sum',gold:'sum',amount:'sum'}};
 const customerFields=[{key:'customer',label:'Khách hàng',type:'select',required:true,options:CUSTOMERS},{key:'contact',label:'Người liên hệ',type:'text',required:true},{key:'phone',label:'Số điện thoại',type:'phone'},{key:'deliveryDate',label:'Ngày giao dự kiến',type:'date',required:true},{key:'channel',label:'Kênh đặt hàng',type:'radio',options:opt([['direct','Trực tiếp'],['phone','Điện thoại'],['online','Online']]),span:2},{key:'address',label:'Địa chỉ giao hàng',type:'textarea',span:2}];
 const wizardSteps=()=>[
  {id:'customer',label:'Thông tin khách hàng',initial:()=>({customer:'',contact:'',phone:'',deliveryDate:'',channel:'direct',address:''}),sections:()=>[{id:'customer',type:'form',title:'Khách hàng',fields:customerFields}]},
  {id:'products',label:'Danh sách sản phẩm',initial:()=>({items:[]}),sections:({values})=>[{id:'items',type:'lines',title:'Sản phẩm đặt hàng',key:'items',schema:orderSchema,fields:orderFields,itemLabel:'sản phẩm',addLabel:'Thêm sản phẩm',createRow:()=>({product:'',qty:1,gold:null,price:null}),summary:orderTotals,
    validateRow:(r,others)=>others.some(o=>o.product&&o.product===r.product)?'Sản phẩm đã có trong đơn; sửa số lượng ở dòng hiện có.':'',validate:r=>r.length?'':'Đơn hàng cần ít nhất 1 sản phẩm.'}],validate:v=>(v.items||[]).length?'':'Đơn hàng chưa có sản phẩm.'},
  {id:'review',label:'Kiểm tra thông tin',initial:()=>({checked:false}),sections:({data,mode})=>[{id:'c',type:'info',title:'Khách hàng',fields:customerFields.map(f=>({key:f.key,label:f.label,type:f.options?'text':f.type==='textarea'?'longtext':f.type==='date'?'date':'text',span:f.type==='textarea'?'full':undefined,value:f.options?(f.options.find(o=>o.value===data[f.key])?.label||''):data[f.key]}))},
   {id:'p',type:'table',title:'Sản phẩm',schema:orderSchema,data:data.items||[],summary:orderTotals,maxHeight:280},
   {id:'chk',type:'form',title:'Xác nhận kiểm tra',fields:[{key:'checked',label:'Tôi đã kiểm tra thông tin khách hàng và danh sách sản phẩm',type:'checkbox',required:true,span:2}]}],validate:v=>v.checked?'':'Cần xác nhận đã kiểm tra thông tin đơn hàng.'},
  {id:'confirm',label:'Xác nhận tạo đơn',initial:()=>({priority:'normal',note:''}),sections:()=>[{id:'confirm',type:'form',title:'Thông tin tạo đơn',fields:[{key:'priority',label:'Độ ưu tiên',type:'radio',required:true,options:opt([['normal','Bình thường'],['high','Cao'],['urgent','Khẩn']]),span:2},{key:'note',label:'Ghi chú cho sản xuất',type:'textarea',span:2}]}]}];

 const STEPS={linear:linearSteps,conditional:conditionalSteps,multistage:multiSteps,wizard:wizardSteps,completed:linearSteps};

 /* ---------- Seeds (independent per demo) ---------- */
 const at=(d,t)=>({at:d+' '+t,by:USER});
 const lines=n=>Array.from({length:n},(_,i)=>{const m=MATERIAL[i%MATERIAL.length].value,dec=(1+((i*37)%90)/10).toFixed(4),act=(Number(dec)-((i%4)-1)*0.0125).toFixed(4);return {id:'L'+(i+1),material:m,color:COLOR[i%3].value,purity:m==='ag925'?'92.5':m==='au24'?'99.99':m==='wg14'?'58.5':'75',declared:dec,actual:act,diff:N().calc.sub(act,dec)};});
 const packDone={packageStatus:'intact',declaredGross:'25.4500',actualGross:'25.4380',note:'Túi niêm phong số 0098 còn nguyên.'};
 const weightDone=n=>({lines:lines(n)});
 const processDone={spectro:'pass',codeCheck:'match',stamp:['stamp'],stoneWeight:null,diffHandling:'customer',diffNote:''};
 function seed(demo){const R=(code,title,extra,wf)=>({id:code,code,title,...extra,wf:{status:{},data:{},drafts:{},meta:{},flags:{},completed:false,...wf}});
  if(demo==='linear')return [
   R('TN-2026-0101','Tiếp nhận nguyên liệu · Tiệm vàng Ngọc Thẩm',{customer:'Tiệm vàng Ngọc Thẩm',receivedDate:'30/12/2026'},{}),
   R('TN-2026-0102','Tiếp nhận nguyên liệu · Kim Hoàn Việt',{customer:'Công ty TNHH Kim Hoàn Việt',receivedDate:'30/12/2026'},{status:{packaging:'done'},data:{packaging:packDone},meta:{packaging:at('30/12/2026','08:40')},savedAt:'30/12/2026 08:40'}),
   R('TN-2026-0103','Tiếp nhận nguyên liệu · Chuỗi An Phú (nhiều dữ liệu)',{customer:'Chuỗi trang sức An Phú',receivedDate:'29/12/2026'},{status:{packaging:'done',weight:'done'},data:{packaging:packDone,weight:weightDone(40)},drafts:{process:{spectro:'pass',codeCheck:'',stamp:['stamp','stone'],stoneWeight:'0.1250',diffHandling:'',diffNote:''}},meta:{packaging:at('29/12/2026','14:05'),weight:at('29/12/2026','15:30')},savedAt:'29/12/2026 16:10'})];
  if(demo==='conditional')return [
   R('QC-2026-0201','QC · Nhẫn nữ ổ 4 chấu 18K',{customer:'Lô LO-2026-1204'},{}),
   R('QC-2026-0202','QC · Dây chuyền mắt xích 18K (Không đạt)',{customer:'Lô LO-2026-1188'},{status:{receive:'done',inspect:'done'},data:{receive:{product:'neck',lot:'LO-2026-1188',qty:12,receivedAt:'2026-12-29T09:30'},inspect:{criteria:['look','size','stone'],result:'fail',defects:['solder','polish'],defectQty:3}},meta:{receive:at('29/12/2026','09:35'),inspect:at('29/12/2026','10:50')},savedAt:'29/12/2026 10:50'}),
   R('QC-2026-0203','QC · Bông tai giọt nước 14K (Đạt)',{customer:'Lô LO-2026-1210'},{status:{receive:'done',inspect:'done'},data:{receive:{product:'earr',lot:'LO-2026-1210',qty:20,receivedAt:'2026-12-30T08:10'},inspect:{criteria:['look','size','weight'],result:'pass',defects:[],defectQty:null}},meta:{receive:at('30/12/2026','08:15'),inspect:at('30/12/2026','09:00')},savedAt:'30/12/2026 09:00'})];
  if(demo==='multistage')return [
   R('XL-2026-0301','Xử lý nguyên liệu · Lô VL-1201',{customer:'Kho NVL chính',steps:4},{status:{receive:'done'},data:{receive:{lot:'VL-1201',material:'au18',inputWeight:'120.5000'}},meta:{receive:at('28/12/2026','08:00')},savedAt:'28/12/2026 08:00'}),
   R('XL-2026-0302','Xử lý nguyên liệu · Lô VL-1188 (chờ QC)',{customer:'Kho NVL chính',steps:4},{status:{receive:'done',check:'done'},data:{receive:{lot:'VL-1188',material:'au24',inputWeight:'85.2500'},check:{sample:'MQ-1188',sentQc:true}},meta:{receive:at('29/12/2026','08:30'),check:at('29/12/2026','15:20')},savedAt:'29/12/2026 15:20'}),
   R('XL-2026-0303','Xử lý nguyên liệu · Lô VL-1175 (lò bảo trì)',{customer:'Kho NVL phụ',steps:4},{status:{receive:'done',check:'done'},data:{receive:{lot:'VL-1175',material:'wg14',inputWeight:'40.0000'},check:{sample:'MQ-1175',sentQc:true}},flags:{qcApproved:true,furnaceDown:true},meta:{receive:at('27/12/2026','09:00'),check:at('27/12/2026','11:00')},savedAt:'27/12/2026 11:00'}),
   R('XL-2026-0304','Xử lý nguyên liệu mở rộng · Lô VL-1150 (nhiều bước)',{customer:'Kho NVL chính',steps:10},{status:{receive:'done',check:'done'},data:{receive:{lot:'VL-1150',material:'au18',inputWeight:'60.0000'},check:{sample:'MQ-1150',sentQc:true}},flags:{qcApproved:true},meta:{receive:at('26/12/2026','08:00'),check:at('26/12/2026','10:00')},savedAt:'26/12/2026 10:00'})];
  if(demo==='wizard')return [
   R('DH-NHAP-0401','Đơn hàng nháp · Kim Hoàn Việt',{customer:'Công ty TNHH Kim Hoàn Việt',draftOrder:true},{status:{customer:'done'},data:{customer:{customer:'KH-0012',contact:'Phạm Thu Trang',phone:'0903 112 233',deliveryDate:'2027-01-20',channel:'phone',address:'12 Lê Lợi, Q.1, TP.HCM'}},drafts:{products:{items:[{id:'i1',product:'SP-RING-18K-010240',qty:10,gold:'0.3125',price:'4500000',amount:'45000000'}]}},meta:{customer:at('30/12/2026','09:10')},savedAt:'30/12/2026 09:12'})];
  if(demo==='completed'){const all=['packaging','weight','process'];return [
   R('TN-2026-0090','Tiếp nhận nguyên liệu · Tiệm vàng Ngọc Thẩm',{customer:'Tiệm vàng Ngọc Thẩm',receivedDate:'26/12/2026'},{status:Object.fromEntries(all.map(k=>[k,'done'])),data:{packaging:packDone,weight:weightDone(6),process:{...processDone,diffHandling:'record',diffNote:'Chênh lệch dòng 3 do bụi bám (Mock); khách đã ký biên bản.'}},meta:{packaging:at('26/12/2026','08:20'),weight:at('26/12/2026','09:05'),process:at('26/12/2026','10:40')},completed:true,completedAt:'26/12/2026 10:42',savedAt:'26/12/2026 10:42'}),
   R('TN-2026-0091','Tiếp nhận nguyên liệu · Kim Hoàn Việt',{customer:'Công ty TNHH Kim Hoàn Việt',receivedDate:'27/12/2026'},{status:Object.fromEntries(all.map(k=>[k,'done'])),data:{packaging:{...packDone,packageStatus:'dented',note:'Hộp móp một góc, niêm phong còn nguyên.'},weight:weightDone(3),process:processDone},meta:{packaging:at('27/12/2026','13:00'),weight:at('27/12/2026','13:40'),process:at('27/12/2026','14:30')},completed:true,completedAt:'27/12/2026 14:31',savedAt:'27/12/2026 14:31'})];}
  return [];}

 /* ---------- Store: one localStorage key per demo (independent data) ---------- */
 function createStore(){const key=d=>'sevago-master-workflow-demo-'+d+'-v1',cache={};
  const load=d=>{if(cache[d])return cache[d];let v=null;try{v=JSON.parse(localStorage.getItem(key(d))||'null');}catch{}cache[d]=Array.isArray(v)?v:seed(d);return cache[d];};
  const write=d=>{try{localStorage.setItem(key(d),JSON.stringify(cache[d]));}catch{}};
  return {list:d=>clone(load(d)),get:(d,id)=>clone(load(d).find(r=>r.id===id)||null),
   save(d,id,wf){const r=load(d).find(x=>x.id===id);if(!r)return;r.wf=clone(wf);write(d);},
   add(d,record){load(d).unshift(clone(record));write(d);},
   patch(d,id,patch){const r=load(d).find(x=>x.id===id);if(!r)return;Object.assign(r,clone(patch));write(d);},
   reset(d){cache[d]=seed(d);try{localStorage.removeItem(key(d));}catch{}},
   resetAll(){DEMOS.forEach(x=>this.reset(x.key));}};}
 return Object.freeze({DEMOS,USER,STEPS,CUSTOMERS,seed,createStore,linearConfirm,total});
})();
