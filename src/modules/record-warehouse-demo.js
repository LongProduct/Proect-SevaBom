/* Master Record Demo › Kho (2026-12-30, Draft · Pending Product Design Review).
   Two read-only record types on 04 Operational Detail Layout: Yêu cầu xuất kho (ODR) and Phiếu xuất kho (GI).
   Independent Mock data — never the Warehouse Production module, API or database. Totals, percentages, statuses and event counts
   are computed from the Mock lines so every number stays consistent. Business events are Mock data, not a required workflow. */
window.SEVAGO_RECORD_WAREHOUSE_DEMO=(()=>{
 const D=()=>SEVAGO_RECORD_LAYOUT_DEMO_DATA,N=()=>SEVAGO_NUMBER;
 const who=id=>D().who(id),person=id=>who(id).person;
 const PALETTE=[['#f6efe0','#b1893c'],['#eef3f8','#5b7fa6'],['#f3eef8','#8a63b8'],['#eef6f1','#3f8f62']];
 const image=(code,i)=>{const [bg,fg]=PALETTE[i%PALETTE.length],src=D().svg(code.slice(-4),bg,fg);return [{id:'img-'+code,name:code+'.png',url:src,thumbnailUrl:src,mimeType:'image/svg+xml'}];};
 // Mock catalogue: code, old code, name, unit, stone, requested-goods type.
 const CATALOG=[
  ['NH-18K-010240','N10240','Nhẫn nữ ổ 4 chấu 18K','Cái','Kim cương tấm','Hàng bán'],['BT-18K-020118','B20118','Bông tai nụ đá CZ 18K','Đôi','CZ trắng','Hàng bán'],
  ['DC-18K-030452','D30452','Dây chuyền mắt xích 18K 45cm','Sợi','Không đá','Hàng bán'],['LT-14K-040077','L40077','Lắc tay charm 14K','Chiếc','Ruby tổng hợp','Hàng trưng bày'],
  ['NC-18K-050310','C50310','Nhẫn cưới trơn 18K','Cặp','Không đá','Hàng bán'],['MD-18K-060021','M60021','Mặt dây cỏ 4 lá 18K','Cái','Ngọc trai','Hàng trưng bày'],
  ['VT-18K-070134','V70134','Vòng tay ximen 18K','Chiếc','CZ trắng','Hàng bán'],['NH-14K-080512','N80512','Nhẫn nam mặt vuông 14K','Cái','Sapphire xanh','Hàng mẫu']];
 const item=i=>{const [code,oldCode,name,unit,stone,goods]=CATALOG[i%CATALOG.length],n=Math.floor(i/CATALOG.length);const c=n?code+'-'+String(n).padStart(2,'0'):code;return {code:c,oldCode:n?oldCode+'.'+n:oldCode,name:n?name+' · mẫu '+(n+1):name,unit,stone,goods,images:image(c,i)};};
 const WH='Kho Thành phẩm Q1',WH2='Kho Hàng mẫu Thủ Đức',LE='Công ty TNHH Trang sức SEVA';
 // ODR: lines = [catalogue index, requested qty]. GI: lines = [catalogue index, requested, buffer, picked, lot].
 const ODRS=[
  {code:'ODR-26120014',title:'Xuất hàng bổ sung Showroom Quận 1',warehouse:WH,legal:LE,issueType:'Xuất chuyển kho',ref:'SO-26120087',createdAt:'2026-12-14T08:30',dept:'Phòng Kinh doanh Bán lẻ',requester:'NV011',allocation:'Đã phân bổ',note:'Ưu tiên hàng bán chạy cho đợt khuyến mãi cuối năm.',
   lines:[[0,12],[1,20],[2,8],[3,6],[4,10],[5,4]],approvers:[['NV003','approved','14/12/2026 09:10'],['NV007','approved','14/12/2026 10:02']],followers:['NV010','NV025'],files:true},
  {code:'ODR-26120011',title:'Xuất hàng trưng bày Hội chợ Trang sức',warehouse:WH2,legal:LE,issueType:'Xuất trưng bày',ref:'EV-2612-HCTS',createdAt:'2026-12-11T14:05',dept:'Phòng Marketing',requester:'NV025',allocation:'Đã phân bổ',note:'',
   lines:[[3,4],[5,6],[7,2]],approvers:[],followers:[]},
  {code:'ODR-26120019',title:'Xuất hàng cho đơn đặt khách sỉ Tiệm vàng Ngọc Thẩm',warehouse:WH,legal:LE,issueType:'Xuất bán',ref:'SO-26120102',createdAt:'2026-12-19T10:40',dept:'Phòng Kinh doanh Sỉ',requester:'NV018',allocation:'Chưa phân bổ',note:'Chờ Trưởng kho duyệt trước khi phân bổ tồn.',
   lines:[[0,30],[6,15]],approvers:[['NV003','current',''],['NV007','waiting','']],followers:['NV011']},
  {code:'ODR-26120022',title:'Xuất hàng mẫu tổng hợp cho Bộ sưu tập Xuân 2027',warehouse:WH2,legal:LE,issueType:'Xuất hàng mẫu',ref:'PRJ-XUAN-2027',createdAt:'2026-12-22T09:00',dept:'Phòng Thiết kế',requester:'NV010',allocation:'Đã phân bổ',note:'',
   lines:Array.from({length:24},(_,i)=>[i,1+(i*5)%7]),approvers:[],followers:[]}];
 const GIS=[
  {code:'GI-26120018',odr:'ODR-26120014',warehouse:WH,legal:LE,kind:'Xuất theo yêu cầu',createdAt:'2026-12-15T08:15',doneAt:'2026-12-16T16:40',receiver:'NV011',ref:'SO-26120087',issueType:'Xuất chuyển kho',picker:'NV007',dept:'Showroom Quận 1',note:'Đã nhận đủ, niêm phong túi số 18.',
   lines:[[0,8,0,8,'LOT-2612-A01'],[1,20,2,20,'LOT-2612-A02'],[2,8,0,8,'LOT-2612-A03'],[4,6,0,6,'LOT-2612-A05']],packs:['PH-26120031','PH-26120032'],done:true,followers:['NV025'],files:true},
  {code:'GI-26120021',odr:'ODR-26120014',warehouse:WH,legal:LE,kind:'Xuất theo yêu cầu',createdAt:'2026-12-18T09:20',doneAt:'',receiver:'NV011',ref:'SO-26120087',issueType:'Xuất chuyển kho',picker:'NV007',dept:'Showroom Quận 1',note:'',
   lines:[[0,4,0,2,'LOT-2612-B01'],[3,6,1,3,'LOT-2612-B04'],[4,4,0,4,'LOT-2612-B05'],[5,4,0,0,'LOT-2612-B06']],packs:[],done:false,followers:[]},
  {code:'GI-26120015',odr:'ODR-26120011',warehouse:WH2,legal:LE,kind:'Xuất trưng bày',createdAt:'2026-12-12T08:00',doneAt:'2026-12-12T15:30',receiver:'NV025',ref:'EV-2612-HCTS',issueType:'Xuất trưng bày',picker:'NV010',dept:'Phòng Marketing',note:'Hàng trưng bày, hoàn kho sau hội chợ.',
   lines:[[3,4,0,4,'LOT-2612-C04'],[5,6,0,6,'LOT-2612-C06'],[7,2,0,2,'LOT-2612-C08']],packs:['PH-26120025'],done:true,followers:[]},
  {code:'GI-26120024',odr:'ODR-26120022',warehouse:WH2,legal:LE,kind:'Xuất hàng mẫu',createdAt:'2026-12-23T08:45',doneAt:'',receiver:'NV010',ref:'PRJ-XUAN-2027',issueType:'Xuất hàng mẫu',picker:'NV018',dept:'Phòng Thiết kế',note:'',
   lines:Array.from({length:24},(_,i)=>[i,1+(i*5)%7,0,0,'LOT-2612-D'+String(i+1).padStart(2,'0')]),packs:[],done:false,followers:[]}];
 const PACK_STATUS={'PH-26120031':['Đã giao','green'],'PH-26120032':['Đã giao','green'],'PH-26120025':['Đã giao','green']};
 const vn=iso=>iso?iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4)+' '+iso.slice(11,16):'';
 const sum=(rows,k)=>rows.reduce((n,r)=>n+Number(r[k]||0),0);
 const pct=(a,b)=>b?Math.round(a/b*10000)/100:0;
 const pctText=v=>N().format(String(v),{semanticType:'percentage',percentageScale:'percent'});
 const qty=v=>N().format(v,{semanticType:'quantity'});
 // Lines (consistent: ODR issued = picked quantity of COMPLETED GI only).
 const giOf=code=>GIS.find(g=>g.code===code),odrOf=code=>ODRS.find(o=>o.code===code),gisOf=odr=>GIS.filter(g=>g.odr===odr);
 function giLines(g){return g.lines.map(([i,req,buf,picked,lot])=>{const it=item(i);return {id:it.code,images:it.images,kind:it.goods,code:it.code,oldCode:it.oldCode,name:it.name,unit:it.unit,lot,requested:req,buffer:buf,pending:Math.max(0,req-picked),picked};});}
 function odrLines(o){const done=gisOf(o.code).filter(g=>g.done);return o.lines.map(([i,req])=>{const it=item(i),issued=done.reduce((n,g)=>n+(giLines(g).find(l=>l.code===it.code)?.picked||0),0);return {id:it.code,images:it.images,code:it.code,oldCode:it.oldCode,name:it.name,unit:it.unit,stone:it.stone,goods:it.goods,requested:req,issued,percent:String(pct(issued,req))};});}
 function odrStatus(o){const l=odrLines(o),req=sum(l,'requested'),iss=sum(l,'issued');return iss>=req&&req?{label:'Hoàn thành',tone:'green',key:'done'}:iss>0?{label:'Đang thực hiện một phần',tone:'blue',key:'partial'}:{label:'Chờ xử lý',tone:'amber',key:'pending'};}
 function giStatus(g){const l=giLines(g),p=sum(l,'picked');return g.done?{label:'Hoàn thành',tone:'green',key:'done'}:p>0?{label:'Đang soạn một phần',tone:'blue',key:'partial'}:{label:'Chờ soạn',tone:'amber',key:'pending'};}
 const pick=(lines,codes,k='requested')=>lines.filter(l=>!codes||codes.includes(l.code)).map(l=>({id:l.code,code:l.code,name:l.name,unit:l.unit,qty:l[k]}));
 // Business events per ODR chain (Mock): only the events that actually happened for these documents.
 function events(o){const ev=[],ol=odrLines(o),add=(id,title,status,iso,actor,doc,items,gi=null)=>ev.push({id,title,status,iso,at:vn(iso),actor:person(actor),doc,docLabel:doc?.startsWith('GI')?'Phiếu xuất kho':doc?.startsWith('PH')?'Phiếu phân hàng':'Yêu cầu xuất kho',items,gi});
  const OK={label:'Hoàn tất',tone:'green'},RUN={label:'Đang thực hiện',tone:'blue'},WAIT={label:'Chờ xử lý',tone:'amber'};
  add(o.code+'-create','Tạo đề nghị xuất',OK,o.createdAt,o.requester,o.code,pick(ol,null));
  if(o.allocation==='Đã phân bổ')add(o.code+'-alloc','Phân bổ tồn',OK,o.createdAt.slice(0,11)+'16:00',o.approvers[0]?.[0]||'NV007',o.code,pick(ol,null));
  else add(o.code+'-alloc','Phân bổ tồn',WAIT,o.createdAt.slice(0,11)+'11:00',o.requester,o.code,[]);
  for(const g of gisOf(o.code)){const gl=giLines(g),picked=gl.filter(l=>l.picked>0),c=g.createdAt;
   add(g.code+'-create','Tạo phiếu xuất kho',OK,c,g.picker,g.code,pick(gl,null),g.code);
   if(picked.length)add(g.code+'-pick','Soạn hàng',g.done||picked.length===gl.length&&gl.every(l=>!l.pending)?OK:RUN,c.slice(0,11)+'11:30',g.picker,g.code,pick(gl,picked.map(l=>l.code),'picked'),g.code);
   if(g.done){add(g.code+'-stage','Đưa hàng vào khu chờ xuất',OK,c.slice(0,11)+'14:00',g.picker,g.code,pick(gl,picked.map(l=>l.code),'picked'),g.code);
    g.packs.forEach((p,k)=>add(p+'-create','Tạo phiếu phân hàng',OK,c.slice(0,11)+'15:'+String(k*10).padStart(2,'0'),g.picker,p,pick(gl,picked.filter((_,i)=>i%g.packs.length===k).map(l=>l.code),'picked'),g.code));
    add(g.code+'-deliver','Xác nhận giao hàng',OK,g.doneAt.slice(0,11)+'10:15',g.receiver,g.code,pick(gl,picked.map(l=>l.code),'picked'),g.code);
    add(g.code+'-done','Hoàn thành',OK,g.doneAt,g.picker,g.code,[],g.code);}}
  if(odrStatus(o).key==='done')add(o.code+'-done','Hoàn thành',OK,gisOf(o.code).map(g=>g.doneAt).sort().pop(),o.requester,o.code,[]);
  return ev;}
 const DOC_LABEL={odr:'Yêu cầu xuất kho',gi:'Phiếu xuất kho',gr:'Phiếu nhập kho'};
 const COLUMNS=[{key:'code',label:'Mã chứng từ',type:'text',width:150},{key:'docType',label:'Loại chứng từ',type:'text',width:160},{key:'title',label:'Diễn giải',type:'text',width:300},{key:'warehouse',label:'Kho',type:'text',width:190},{key:'issueType',label:'Loại nghiệp vụ',type:'text',width:180},{key:'ref',label:'Mã tham chiếu',type:'text',width:150},
  {key:'createdAt',label:'Ngày tạo',type:'datetime',width:150},{key:'owner',label:'Người phụ trách',type:'text',width:200},{key:'lines',label:'Số mặt hàng',type:'number',width:120,numberFormat:{semanticType:'quantity'}},{key:'progress',label:'Hoàn tất',type:'number',width:120,numberFormat:{semanticType:'percentage',percentageScale:'percent'}},
  {key:'status',label:'Trạng thái',type:'select',width:190,tag:{colorMap:{'Chờ xử lý':'amber','Chờ soạn':'amber','Đang thực hiện một phần':'blue','Đang soạn một phần':'blue','Hoàn thành':'green','Chờ nhận':'amber','Đang kiểm hàng':'blue','Đã cất hàng':'green'}}}];
 const label=id=>P().labelOf(who(id)),P=()=>SEVAGO_PEOPLE;
 function rows(){return [...ODRS.map(o=>{const l=odrLines(o);return {id:o.code,code:o.code,docType:DOC_LABEL.odr,title:o.title,warehouse:o.warehouse,issueType:o.issueType,ref:o.ref,createdAt:o.createdAt,owner:label(o.requester),lines:l.length,progress:String(pct(sum(l,'issued'),sum(l,'requested'))),status:odrStatus(o).label};}),
  ...GIS.map(g=>{const l=giLines(g);return {id:g.code,code:g.code,docType:DOC_LABEL.gi,title:'Xuất kho cho '+g.odr+' · '+g.dept,warehouse:g.warehouse,issueType:g.issueType,ref:g.ref,createdAt:g.createdAt,owner:label(g.picker),lines:l.length,progress:String(pct(sum(l,'picked'),sum(l,'requested'))),status:giStatus(g).label};}),
  ...GRS.map(g=>{const l=grLines(g);return {id:g.code,code:g.code,docType:DOC_LABEL.gr,title:'Nhập kho từ '+g.source+' · '+g.asn,warehouse:g.warehouse,issueType:g.receiptType,ref:g.ref,createdAt:g.receivedAt||'2026-12-29T08:00',owner:label(g.receiver),lines:l.length,progress:String(pct(sum(l,'received'),sum(l,'expected'))),status:GR_STATUS[g.status].label};})];}
 const kindOf=code=>odrOf(code)?'odr':giOf(code)?'gi':grOf(code)?'gr':null;
 const q=(key,label,w=110)=>({key,label,type:'number',width:w,numberFormat:{semanticType:'quantity'}});
 const ODR_SCHEMA=[{key:'images',label:'Hình ảnh',type:'images',width:96,fixedWidth:true},{key:'code',label:'Mã hàng',type:'text',width:150},{key:'oldCode',label:'Mã cũ',type:'text',width:100},{key:'name',label:'Tên hàng',type:'text',width:240},{key:'unit',label:'ĐVT',type:'text',width:70},{key:'stone',label:'Loại đá',type:'text',width:140},{key:'goods',label:'Hàng yêu cầu',type:'text',width:140},q('requested','SL yêu cầu'),{key:'percent',label:'% hoàn tất',type:'number',width:110,numberFormat:{semanticType:'percentage',percentageScale:'percent'}}];
 const GI_SCHEMA=[{key:'images',label:'Hình ảnh',type:'images',width:96,fixedWidth:true},{key:'kind',label:'Loại',type:'text',width:130},{key:'code',label:'Mã Item',type:'text',width:150},{key:'oldCode',label:'Mã cũ',type:'text',width:100},{key:'name',label:'Tên Item',type:'text',width:240},{key:'unit',label:'ĐVT',type:'text',width:70},{key:'lot',label:'Mã lô',type:'text',width:130},q('requested','SL yêu cầu'),q('buffer','SL Buffer'),q('pending','SL chờ soạn',120),q('picked','SL đã soạn')];
 const EVENT_ITEMS=[{key:'code',label:'Mã hàng',type:'text',width:140},{key:'name',label:'Tên hàng',type:'text',width:200},{key:'unit',label:'ĐVT',type:'text',width:70},q('qty','Số lượng',100)];
 const docStatus=code=>odrOf(code)?odrStatus(odrOf(code)):giOf(code)?giStatus(giOf(code)):PACK_STATUS[code]?{label:PACK_STATUS[code][0],tone:PACK_STATUS[code][1]}:null;
 const ref=(code,type,title,iso)=>({type,code,title,status:docStatus(code),date:vn(iso).slice(0,10),icon:'description'});
 const files=()=>D().files().slice(0,2);
 function context(o,evs){const sections=[];
  if(o.approvers?.length)sections.push({id:'approvers',type:'approvers',title:'Người phê duyệt',items:o.approvers.map(([id,approval,at])=>({...who(id),approval,at}))});
  if(o.followers?.length)sections.push({id:'followers',type:'people',title:'Người theo dõi',followers:true,readOnly:true,people:o.followers.map(person)});
  sections.push({id:'activity',type:'activity',title:'Hoạt động nghiệp vụ',items:evs,itemSchema:EVENT_ITEMS,itemKey:'id'});
  return {enabled:true,title:'Thông tin vận hành',collapsible:false,compact:true,sections};}
 function history(code,iso,actor){return {enabled:true,recordId:code,placement:'header',size:'M',provider:SEVAGO_RECORD_HISTORY.memoryProvider([{recordId:code,id:code+'-h1',source:'user',action:'create',actor:person(actor),at:iso,title:'Tạo chứng từ',summary:'Tạo '+code+' (Mock).'}])};}
 function odrConfig(code){const o=odrOf(code),l=odrLines(o),st=odrStatus(o),req=sum(l,'requested'),iss=sum(l,'issued'),diff=req-iss,evs=events(o),gis=gisOf(code);
  return {pattern:'operational',header:{pageTitle:'Yêu cầu xuất kho',code:o.code,title:o.title,statuses:[{caption:'Trạng thái',...st},{caption:'Phân bổ',label:o.allocation,tone:o.allocation==='Đã phân bổ'?'green':'neutral'}],actions:[{id:'print',label:'In yêu cầu',icon:'print',priority:5,more:true}]},
   highlights:{metrics:[{label:'Tổng SL yêu cầu',value:qty(req)},{label:'Tổng SL đã xuất',value:qty(iss)+' / '+qty(req),progress:pct(iss,req),tone:st.key==='done'?'green':'blue'},{label:'Tỷ lệ hoàn tất',value:pctText(pct(iss,req))},{label:'Đối chiếu số lượng',value:diff===0?'Khớp':'Thiếu '+qty(diff),tone:diff===0?'green':'amber'}]},
   sections:[{id:'general',type:'info',title:'Thông tin chung',fields:[{key:'warehouse',label:'Kho',value:o.warehouse},{key:'legal',label:'Pháp nhân',value:o.legal},{key:'issueType',label:'Loại xuất kho',value:o.issueType},{key:'ref',label:'Mã tham chiếu',value:o.ref,copy:true},{key:'createdAt',label:'Ngày tạo ODR',type:'datetime',value:o.createdAt},{key:'dept',label:'Phòng ban yêu cầu',value:o.dept},{key:'requester',label:'Người yêu cầu',type:'person',value:person(o.requester)},{key:'allocation',label:'Trạng thái phân bổ',value:o.allocation},{key:'note',label:'Ghi chú',type:'longtext',span:'full',value:o.note}]},
    {id:'items',type:'table',title:'Danh sách mặt hàng',schema:ODR_SCHEMA,data:l,primaryKey:'id',maxHeight:396},
    {id:'related',type:'related',title:'Chứng từ liên quan',items:gis.map(g=>ref(g.code,'Phiếu xuất kho','Xuất cho '+g.dept+' · '+giLines(g).length+' mặt hàng',g.createdAt)),emptyText:'Chưa có phiếu xuất kho.'},
    o.files&&{id:'files',type:'attachments',title:'Tài liệu đính kèm',files:files()}].filter(Boolean),
   context:context(o,evs),history:history(o.code,o.createdAt,o.requester)};}
 function giConfig(code){const g=giOf(code),l=giLines(g),st=giStatus(g),o=odrOf(g.odr),evs=events(o).filter(e=>!e.gi||e.gi===code).filter(e=>!e.id.endsWith('-done')||e.gi===code),req=sum(l,'requested'),pk=sum(l,'picked');
  return {pattern:'operational',header:{pageTitle:'Phiếu xuất kho',code:g.code,title:'Xuất kho cho '+g.odr+' · '+g.dept,statuses:[{caption:'Trạng thái',...st}],actions:[{id:'print',label:'In phiếu xuất',icon:'print',priority:5,more:true}]},
   highlights:{metrics:[{label:'Tổng SL yêu cầu',value:qty(req)},{label:'Tổng SL đã soạn',value:qty(pk)+' / '+qty(req),progress:pct(pk,req),tone:st.key==='done'?'green':'blue'},{label:'SL chờ soạn',value:qty(sum(l,'pending'))},{label:'SL Buffer',value:qty(sum(l,'buffer'))}]},
   sections:[{id:'general',type:'info',title:'Thông tin chung',fields:[{key:'legal',label:'Pháp nhân',value:g.legal},{key:'warehouse',label:'Kho',value:g.warehouse},{key:'kind',label:'Loại',value:g.kind},{key:'createdAt',label:'Ngày tạo',type:'datetime',value:g.createdAt},{key:'doneAt',label:'Ngày hoàn thành',type:'datetime',value:g.doneAt},{key:'receiver',label:'Người nhận hàng',type:'person',value:person(g.receiver)},{key:'ref',label:'Mã tham chiếu',value:g.ref,copy:true},{key:'issueType',label:'Loại xuất kho',value:g.issueType},{key:'odr',label:'Mã ODR',value:g.odr,copy:true},{key:'picker',label:'Người soạn',type:'person',value:person(g.picker)},{key:'dept',label:'Bộ phận nhận',value:g.dept},{key:'note',label:'Ghi chú nhận hàng',type:'longtext',span:'full',value:g.note}]},
    {id:'items',type:'table',title:'Danh sách mặt hàng',schema:GI_SCHEMA,data:l,primaryKey:'id',maxHeight:396},
    {id:'related',type:'related',title:'Chứng từ liên quan',items:[ref(o.code,'Yêu cầu xuất kho',o.title,o.createdAt),...g.packs.map(p=>ref(p,'Phiếu phân hàng','Phân hàng từ '+g.code,g.createdAt.slice(0,11)+'15:00'))]},
    g.files&&{id:'files',type:'attachments',title:'Tài liệu đính kèm',files:files()}].filter(Boolean),
   context:context(g,evs),history:history(g.code,g.createdAt,g.picker)};}

 /* ---------- Phiếu nhập kho (GR · Goods Receipt, 2026-12-30, Draft) — same 04 Operational layout + Business Activity Timeline ---------- */
 const PER=['0.025','0.012','0.150','0.008','0.300','0.045'];
 const GRS=[
  {code:'GR-26120020',status:'done',warehouse:WH,source:'Kho NCC Bình Dương',legal:LE,receiptType:'Nhập mua hàng',asn:'ASN-2612-0088',ref:'PO-26120041',receiver:'NV007',receivedAt:'2026-12-20T09:10',checker:'NV010',checkedAt:'2026-12-20T13:30',putAt:'2026-12-20T16:20',note:'Hàng đủ chứng từ, niêm phong nguyên vẹn.',count:8},
  {code:'GR-26120027',status:'checking',warehouse:WH,source:'Xưởng Gắn đá Thủ Đức',legal:LE,receiptType:'Nhập thành phẩm sản xuất',asn:'ASN-2612-0102',ref:'MO-2027-0004',receiver:'NV018',receivedAt:'2026-12-27T08:40',checker:'NV010',checkedAt:'2026-12-27T14:05',putAt:'',note:'Kiểm 20/32 mặt hàng; còn lại chờ QC đối chiếu TL chuẩn.',count:32,checked:20},
  {code:'GR-26120031',status:'pending',warehouse:WH2,source:'Kho NCC Hà Nội',legal:LE,receiptType:'Nhập mua hàng',asn:'ASN-2612-0115',ref:'PO-26120059',receiver:'NV018',receivedAt:'',checker:'',checkedAt:'',putAt:'',note:'Xe dự kiến đến 31/12/2026 09:00 (Mock).',count:5}];
 const grOf=code=>GRS.find(g=>g.code===code);
 const LINE_STATUS={pending:['Chờ nhận','amber'],received:['Đã nhận','blue'],checked:['Đã kiểm','blue'],stored:['Đã cất','green'],returned:['Trả NCC','red']};
 function grLines(g){return Array.from({length:g.count},(_,i)=>{const it=item(i+3),expected=2+(i*7)%11,got=g.status==='pending'?0:expected-(i%9===4?1:0),returned=got&&i%6===2?1:0,cancelled=got&&i%10===7?1:0,issueNow=got&&i%5===0?1:0,per=PER[i%PER.length];
   const state=g.status==='pending'?'pending':returned===got&&got?'returned':g.status==='done'?'stored':i<(g.checked||0)?'checked':'received';
   const locs=state==='stored'?Array.from({length:1+i%3},(_,k)=>'K1-'+'ABC'[k]+'-'+String(1+i%8).padStart(2,'0')+'-'+String(1+k).padStart(2,'0')):state==='pending'?[]:['STG-01'];
   return {id:it.code,images:it.images,code:it.code,oldCode:it.oldCode,lot:'LOT-'+g.code.slice(3)+'-'+String(i+1).padStart(2,'0'),name:it.name,unit:it.unit,status:LINE_STATUS[state][0],locations:locs,expected,received:got,stone:it.stone,totalStd:N().calc.mul(String(expected),per),perStd:per,issueNow,returned,cancelled};});}
 const GR_STATUS={pending:{label:'Chờ nhận',tone:'amber',key:'pending'},checking:{label:'Đang kiểm hàng',tone:'blue',key:'partial'},done:{label:'Đã cất hàng',tone:'green',key:'done'}};
 const std=(key,label,w)=>({key,label,type:'number',width:w,numberFormat:{semanticType:'customNumber',decimalPlaces:3}}); // precision / unit pending BA (Mock 3 dp, no unit)
 const GR_SCHEMA=[{key:'images',label:'Hình ảnh',type:'images',width:96,fixedWidth:true},{key:'code',label:'Mã hàng',type:'text',width:150},{key:'oldCode',label:'Mã cũ',type:'text',width:100},{key:'lot',label:'Mã lô',type:'text',width:150},{key:'name',label:'Tên hàng',type:'text',width:220},{key:'unit',label:'ĐVT',type:'text',width:70},
  {key:'status',label:'Trạng thái',type:'select',width:120,tag:{colorMap:Object.fromEntries(Object.values(LINE_STATUS).map(([l,t])=>[l,t]))}},{key:'locations',label:'Vị trí lưu kho',type:'multiselect',width:150},
  q('expected','SL dự kiến'),q('received','SL nhận'),{key:'stone',label:'Loại đá',type:'text',width:130},std('totalStd','Tổng TL chuẩn',130),std('perStd','TL chuẩn (1 viên)',140),q('issueNow','SL xuất ngay',120),q('returned','SL trả'),q('cancelled','SL hủy')];
 const toast=t=>SEVAGO_TOAST.show(t,{type:'info'});
 function grEvents(g){const l=grLines(g),ev=[],OK={label:'Hoàn tất',tone:'green'},RUN={label:'Đang thực hiện',tone:'blue'},it=(rows,k='received')=>rows.map(r=>({id:r.code,code:r.code,name:r.name,unit:r.unit,qty:r[k]}));
  const add=(id,title,status,iso,actor,text,items)=>ev.push({id:g.code+'-'+id,title,status,iso,at:vn(iso),actor:person(actor),doc:g.code,docLabel:'Phiếu nhập kho',text,items});
  if(g.status==='pending')return ev;
  const got=l.filter(r=>r.received>0);add('staging','Đã nhận vào staging',OK,g.receivedAt,g.receiver,'Nhận '+qty(sum(l,'received'))+' / '+qty(sum(l,'expected'))+' SL theo '+g.asn+' vào khu STG-01.',it(got));
  const checked=l.filter(r=>['checked','stored','returned'].includes(Object.entries(LINE_STATUS).find(([,v])=>v[0]===r.status)[0]));
  add('check','Đã kiểm hàng',g.status==='done'?OK:RUN,g.checkedAt,g.checker,'Kiểm '+qty(checked.length)+' / '+qty(l.length)+' mặt hàng · trả ngay NCC '+qty(sum(l,'returned'))+' · hủy '+qty(sum(l,'cancelled'))+'.',it(checked));
  if(g.status==='done'){const st=l.filter(r=>r.locations.length&&r.status==='Đã cất');add('store','Đã cất hàng',OK,g.putAt,g.receiver,'Cất '+qty(st.length)+' mặt hàng vào '+qty(new Set(st.flatMap(r=>r.locations)).size)+' vị trí kho.',it(st));}
  return ev;}
 function grConfig(code){const g=grOf(code),l=grLines(g),st=GR_STATUS[g.status],exp=sum(l,'expected'),rec=sum(l,'received'),ret=sum(l,'returned');
  return {pattern:'operational',header:{pageTitle:'Phiếu nhập kho',code:g.code,title:'Nhập kho từ '+g.source+' · '+g.asn,statuses:[{caption:'Trạng thái',...st}],
    actions:[...(g.status==='pending'?[]:[{id:'print-lot',label:'In mã lô',icon:'print',priority:20}]),{id:'print',label:'In phiếu',icon:'print',priority:10}]},
   highlights:{metrics:[{label:'Tổng SL dự kiến',value:qty(exp)},{label:'Tổng SL nhận',value:qty(rec)+' / '+qty(exp),progress:pct(rec,exp),tone:st.key==='done'?'green':'blue'},{label:'Tổng SL trả ngay NCC',value:qty(ret),tone:ret?'amber':'neutral'}]},
   sections:[{id:'general',type:'info',title:'Thông tin chung',fields:[{key:'warehouse',label:'Kho',value:g.warehouse},{key:'source',label:'Kho nguồn',value:g.source},{key:'legal',label:'Pháp nhân',value:g.legal},{key:'receiptType',label:'Loại nhập kho',value:g.receiptType},{key:'asn',label:'Mã kế hoạch ASN',value:g.asn,copy:true},{key:'ref',label:'Mã tham chiếu',value:g.ref,copy:true},{key:'receiver',label:'Người nhận',type:'person',value:person(g.receiver)},{key:'receivedAt',label:'Ngày nhận',type:'datetime',value:g.receivedAt},{key:'checker',label:'Người kiểm hàng',type:'person',value:g.checker?person(g.checker):null},{key:'note',label:'Ghi chú',type:'longtext',span:'full',value:g.note}]},
    {id:'items',type:'table',title:'Danh sách mặt hàng',schema:GR_SCHEMA,data:l,primaryKey:'id',maxHeight:396,rowActions:{maxPrimary:1,items:[{id:'print-lot',label:'In mã lô',icon:'print',visible:r=>r.received>0,run:r=>toast('In mã lô '+r.lot+' (Mock).')}]}}],
   context:context(g,grEvents(g)),history:history(g.code,g.receivedAt||'2026-12-29T08:00',g.receiver)};}
 const config=code=>kindOf(code)==='odr'?odrConfig(code):kindOf(code)==='gi'?giConfig(code):kindOf(code)==='gr'?grConfig(code):null;
 // Consistency helpers for tests / review.
 const summary=code=>{const o=odrOf(code);if(o){const l=odrLines(o);return {kind:'odr',requested:sum(l,'requested'),issued:sum(l,'issued'),status:odrStatus(o).label,events:events(o).length,gis:gisOf(code).map(g=>g.code)};}const r=grOf(code);if(r){const l=grLines(r);return {kind:'gr',lines:l.length,expected:sum(l,'expected'),received:sum(l,'received'),returned:sum(l,'returned'),cancelled:sum(l,'cancelled'),status:GR_STATUS[r.status].label,events:grEvents(r).length};}const g=giOf(code);if(!g)return null;const l=giLines(g);return {kind:'gi',requested:sum(l,'requested'),picked:sum(l,'picked'),pending:sum(l,'pending'),status:giStatus(g).label,odr:g.odr};};
 return Object.freeze({version:'1.0-draft',status:'DRAFT · PENDING PRODUCT DESIGN REVIEW',COLUMNS,rows,config,kindOf,summary,codes:()=>[...ODRS.map(o=>o.code),...GIS.map(g=>g.code),...GRS.map(g=>g.code)]});
})();
