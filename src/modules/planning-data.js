/* SEVAGO MES · Kế hoạch sản xuất (module key planning) — Mock service SEVAGO_PLANNING.
   Demo fixture only: no backend, no production data. Business rules follow SEVAGO_MES_Module_Ke_Hoach_San_Xuat.md;
   each rule cites its source page [Sxxx]. Quantities and weights are decimal strings; arithmetic uses
   SEVAGO_NUMBER.calc (STD-NUM-001) so no source value is converted or rounded except where a source shows it. */
window.SEVAGO_PLANNING=(()=>{
 const N=()=>SEVAGO_NUMBER.calc;
 const add=(a,b)=>N().add(String(a??0),String(b??0)),mul=(a,b)=>N().mul(String(a??0),String(b??0)),sub=(a,b)=>N().sub(String(a??0),String(b??0));
 const cmp=(a,b)=>N().compare(String(a??0),String(b??0)),sum=list=>list.reduce((t,v)=>add(t,v),'0'),pos=v=>cmp(v,0)>0;
 const trim=v=>{let s=String(v);if(s.includes('.'))s=s.replace(/0+$/,'').replace(/\.$/,'');return s==='-0'?'0':s};
 // [S091] count units (viên/pcs): "10.5 -> làm tròn 11" — the only rounding rule shown by the source.
 const ceilCount=v=>{const s=trim(v);if(!s.includes('.'))return s;const [i,f]=s.split('.');return /[1-9]/.test(f)?String(BigInt(i)+(s.startsWith('-')?0n:1n)):i};
 const clone=v=>JSON.parse(JSON.stringify(v));
 const TODAY='2026-12-22',NOW_MIN=8*60+30; // Demo clock: Thứ Ba 22/12/2026 08:30
 const ROLE_KEY='sevago-planning-demo-role-v1';
 const ROLES={superadmin:{label:'Super Admin (Toàn quyền)',user:'Admin Demo',scope:'ALL'},planner:{label:'Nhân viên P.KHSX (Planner)',user:'Nguyễn Thu Hà'},lead:{label:'TP.KHSX (Planning Lead)',user:'Trần Minh Quân'},wax:{label:'Nhân viên P.Wax',user:'Lê Văn Sáp'},other:{label:'Vai trò khác (Xưởng, Kho, QC)',user:'Phạm Thị Kho'}};
 const K=['superadmin','planner','lead'];
 // [S244] permission matrix (rows 1.x–9.x) + [S238] BR-01 toggle RBAC. Super Admin: every permission, Data Scope ALL.
 const PERM={demand:K,demandAct:K,po:K,mps:K,mpsApprove:['superadmin','lead'],mo:K,cancelApprove:['superadmin','lead'],mf:K,
  casting:[...K,'wax'],castingEdit:[...K,'wax'],castingAct:K,mrp:K,crp:K,config:K,wax:[...K,'wax'],waxPlan:K,waxToggleView:K,waxToggle:['superadmin','lead']};
 let role=(()=>{try{const r=localStorage.getItem(ROLE_KEY);return ROLES[r]?r:'superadmin'}catch{return 'superadmin'}})();
 const can=p=>(PERM[p]||[]).includes(role),me=()=>ROLES[role].user+' ('+ROLES[role].label+')';
 const deny=p=>{if(!can(p)){const e=Error('Vai trò '+ROLES[role].label+' không có quyền thực hiện thao tác này.');e.status=403;throw e}};
 const fail=(message,extra)=>{const e=Error(message);Object.assign(e,extra);throw e};

 /* ---------- Master data (references; KHSX does not edit BOM/Routing — [S134], Phần A §14) ---------- */
 const MAT={
  'ST-CZ15':{name:'Đá CZ 1.5mm trắng',group:'Đá',unit:'viên',ws:true,waste:'0.05',reserve:'0.02'},
  'ST-CZ20':{name:'Đá CZ 2.0mm hồng',group:'Đá',unit:'viên',ws:true,waste:'0.05',reserve:'0.02'},
  'ST-RB30':{name:'Ruby 3.0mm (gắn thường)',group:'Đá',unit:'viên',ws:false,waste:'0.03',reserve:'0'},
  'FD-W08':{name:'Dây 0.8mm',group:'Dây',unit:'m',gold:'18K',waste:'0.05',reserve:'0.02',cut_mm:'0.5',netweight:'0.00002'},
  'FD-B02':{name:'Ball 2mm',group:'Ball',unit:'pcs',gold:'18K',waste:'0.02',reserve:'0.01',netweight:'0.0008'},
  'FD-D01':{name:'DCP khóa chữ D',group:'DCP',unit:'pcs',gold:'18K',waste:'0.01',reserve:'0',netweight:'0.0021'}};
 const WC={
  'WC-0001':{name:'Wax Injection',area:'Wax',inline:true},'WC-0006':{name:'Wax setting',area:'Wax',inline:true},'WC-0007':{name:'Wax Tree',area:'Wax',inline:true},'WC-0009':{name:'Serve Wax',area:'Wax',inline:true},
  'WC-0010':{name:'Resin 3D print',area:'Resin',inline:false},
  'WC-0101':{name:'Đúc',area:'Đúc'},'WC-0201':{name:'Nguội',area:'Sản xuất'},'WC-0301':{name:'Gắn đá',area:'Sản xuất'},'WC-0401':{name:'Đánh bóng',area:'Sản xuất'},'WC-0501':{name:'Đồng bộ',area:'Sản xuất'},'WC-0601':{name:'Kéo dây',area:'Sản xuất'}};
 // Routing: [wc, std minutes / pcs, required level]. Serve Wax is the last step with std_time = 0 [S246 §1].
 const R=(...steps)=>steps.map(([wc,std,level])=>({wc,std,level}));
 const ITEMS={
  'R-1001':{name:'Nhẫn đúc đính đá CZ',cast:true,level:3,bom:[{code:'ST-CZ15',qty:'6'},{code:'ST-RB30',qty:'1'}],routing:R(['WC-0001','0.6',1],['WC-0006','1.2',3],['WC-0007','0.4',2],['WC-0009','0',1],['WC-0101','0.5',2],['WC-0201','2',2],['WC-0301','1.5',3],['WC-0401','1',1],['WC-0501','0.5',1])},
  'E-3001':{name:'Bông tai đúc đính đá',cast:true,level:2,bom:[{code:'ST-CZ20',qty:'4'},{code:'FD-B02',qty:'2'}],routing:R(['WC-0001','0.6',1],['WC-0006','0.8',2],['WC-0007','0.4',1],['WC-0009','0',1],['WC-0101','0.4',2],['WC-0201','1.5',2],['WC-0301','1',2],['WC-0401','0.8',1],['WC-0501','0.5',1])},
  'R-1002':{name:'Nhẫn trơn đúc',cast:true,level:1,bom:[],routing:R(['WC-0001','0.6',1],['WC-0007','0.4',1],['WC-0009','0',1],['WC-0101','0.5',1],['WC-0201','1.5',1],['WC-0401','1',1],['WC-0501','0.5',1])},
  'P-2001':{name:'Mặt dây Resin đính đá',cast:true,resin:true,level:2,bom:[{code:'ST-CZ15',qty:'8'}],routing:R(['WC-0010','2',1],['WC-0006','0.8',2],['WC-0007','0.4',1],['WC-0009','0',1],['WC-0101','0.5',2],['WC-0201','2',2],['WC-0301','1.5',2],['WC-0401','1',1],['WC-0501','0.5',1])},
  'C-4001':{name:'Dây chuyền máy',cast:false,level:2,bom:[{code:'FD-W08',strands:'1',len:'450'},{code:'FD-D01',qty:'1'}],routing:R(['WC-0601','0.5',2],['WC-0201','1',2],['WC-0401','0.5',1],['WC-0501','0.3',1])},
  'B-5001':{name:'Lắc tay bi',cast:false,level:2,bom:[{code:'FD-W08',strands:'2',len:'180'},{code:'FD-B02',qty:'12'},{code:'FD-D01',qty:'1'}],routing:R(['WC-0601','0.6',2],['WC-0201','1.2',2],['WC-0401','0.6',1],['WC-0501','0.3',1])},
  'R-1009':{name:'Nhẫn mẫu mới (chưa có Routing)',cast:true,level:2,bom:[{code:'ST-CZ15',qty:'4'}],routing:[]}};
 // Layout xưởng (Mock): workers per line/team per workcenter with level (bậc nghề) and efficiency %.
 const W=(prefix,names,level)=>names.map((n,i)=>({code:prefix+String(i+1).padStart(2,'0'),name:n,level,eff:100}));
 const WAX_LINES=[{id:'L1',name:'Sáp 1'},{id:'L2',name:'Sáp 2'},{id:'RS',name:'Khu vực Resin'}];
 const LAYOUT={
  L1:{'WC-0001':W('04901',['Bùi Ngọc Trang','Hà A Minh','Lò Thị Hoa'],2),'WC-0006':[...W('04988',['Đỗ Thị Lan','Vũ Thị Mai','Ngô Thu Trang','Trịnh Thị Hồng'],3),...W('01609',['Hà Văn Tú','Phan Thị Yến','Mai Văn Lực'],2)],'WC-0007':W('05101',['Lê Thị Nga','Cao Văn Bình'],2),'WC-0009':W('05201',['Đinh Văn Sơn'],1)},
  L2:{'WC-0001':W('06101',['Nông Thị Huế','Kiều Văn Đạt','Tạ Thị Duyên'],2),'WC-0006':[...W('06201',['Lương Thị Thảo','Triệu Thị Vân'],3),...W('06203',['Âu Thị Hạnh','Hoàng Thị Nhung'],2)],'WC-0007':W('06301',['Quách Văn Hải','Mạc Thị Liên'],2),'WC-0009':W('06401',['Ninh Văn Phúc'],1)},
  RS:{'WC-0010':W('07101',['Đào Minh Khôi','Lưu Thị Ánh'],2)}};
 const TEAMS=[{id:'TA',name:'Tổ A'},{id:'TB',name:'Tổ B'},{id:'TC',name:'Tổ C'}];
 const TEAM_LAYOUT={
  TA:{'WC-0101':W('08101',['Phùng Văn Hậu','Tô Văn Kiên'],2),'WC-0201':W('08201',['Hồ Thị Thu','Võ Văn Nam','Lâm Thị Kim'],3),'WC-0301':W('08301',['Đặng Thị Ngọc','Bế Thị Hằng'],3),'WC-0401':W('08401',['Lý Văn Tài'],2),'WC-0501':W('08501',['Từ Thị Hoà'],2),'WC-0601':W('08601',['Kim Văn Lộc'],2)},
  TB:{'WC-0101':W('09101',['Giang Văn Quý'],2),'WC-0201':W('09201',['Thái Thị Tâm','Ông Văn Khải'],2),'WC-0301':W('09301',['Diệp Thị Loan'],2),'WC-0401':W('09401',['Viên Văn Thịnh','Cù Thị Bông'],1),'WC-0501':W('09501',['Lã Văn Toàn'],1),'WC-0601':W('09601',['Chu Văn Long','Hứa Thị Mến'],2)},
  TC:{'WC-0101':W('10101',['Mẫn Văn Hùng'],1),'WC-0201':W('10201',['Khúc Thị Gấm'],1),'WC-0301':[],'WC-0401':W('10401',['Văn Thị Ly'],1),'WC-0501':W('10501',['Ma Văn Cường'],1),'WC-0601':[]}};
 const STOCK={'ST-CZ15':[['Kho đá trung tâm','900'],['Kho đá Wax','420']],'ST-CZ20':[['Kho đá trung tâm','300']],'ST-RB30':[['Kho đá trung tâm','60']],
  'FD-W08':[['Kho Findings','18.5']],'FD-B02':[['Kho Findings','700'],['Kho WIP HTJ','80']],'FD-D01':[['Kho Findings','95']]};
 const CUSTOMERS={KH001:['Công ty Kim Hoàn Phương Nam','Miền Nam'],KH002:['Tiệm vàng Ngọc Thẩm','Miền Tây'],KH003:['SEVA Retail','Miền Bắc'],NB001:['SEVA R&D (nội bộ)','—']};
 const ORDER_TYPES=[['SO','Sales Order','Module Bán hàng'],['SA','Sample Order','Module Quản lý sản phẩm'],['PT','Proto Order','Module Quản lý sản phẩm'],['TS','Hàng test','Module Quản lý sản phẩm'],['RW','Rework Order','Module Kho nguyên liệu – Hàng chờ xử lý'],['RC','Recast Order','Tự động sinh'],['HJ','HTJ Order','Kế hoạch sản xuất'],['WX','Wax Order','Kế hoạch sản xuất (CR Wax)']];
 const TYPE_NAME=Object.fromEntries(ORDER_TYPES.map(([p,n])=>[p,n]));
 const CANCEL_REASONS=[['KH','Nhóm 1: Lý do từ khách hàng',['Khách hàng yêu cầu hủy','Thay đổi thiết kế','Hủy đơn hàng gốc']],['KT','Nhóm 2: Lý do kỹ thuật',['Xưởng không đủ năng lực','Thiếu thiết bị','Không có nhân công đủ tay nghề']],['SX','Nhóm 3: Lỗi SX – Làm lại toàn bộ',['Lỗi toàn bộ','Lỗi vật liệu','Lỗi khuôn hỏng loạt']]];
 const REJECT_REASONS=['Thiếu nguyên vật liệu','Quá tải năng lực','Sai mốc thời gian','Cần gộp thêm đơn hàng'];

 /* ---------- State ---------- */
 let s,seq,failNext=null;
 const id=(prefix,width=4)=>{seq[prefix]=(seq[prefix]||0)+1;return prefix+String(seq[prefix]).padStart(width,'0')};
 const log=(list,action,detail)=>list.unshift({at:TODAY+'T'+clock(),by:me(),action,detail:detail||''});
 let clockOffset=0;const clock=()=>{const m=NOW_MIN+clockOffset++;return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 const order=oid=>s.orders.find(o=>o.id===oid),line=(o,lid)=>o?.lines.find(l=>l.id===lid);
 function mkOrder(o){const [name,region]=CUSTOMERS[o.customer];return {type:'SO',priority:3,gold:'18K',material:'Vàng',color:'Vàng',note:'',status:'Đã duyệt',created_by:'NV0102 – Phạm Thị Bích',history:[],requests:[],wax_mode:'AUTO',wax_error:null,...o,customer_name:name,region,lines:o.lines.map(([item,qty],i)=>({id:o.id+'-'+(i+1),item,qty:String(qty)}))}}
 function reset(){seq={};clockOffset=0;failNext=null;
  s={toggle:{on:true,version:3,history:[{at:'2026-11-02T09:15',by:'Trần Minh Quân (TP.KHSX)',from:'OFF',to:'ON',reason:'Kích hoạt luồng tự động sau UAT Wax'},{at:'2026-10-30T16:40',by:'Admin Demo (System Admin)',from:'ON',to:'OFF',reason:'Tạm dừng để kiểm tra routing Resin'}]},
   orders:[
    mkOrder({id:'SO-2611142',customer:'KH001',priority:1,due:'2027-01-08',approved_at:'2026-12-22T07:45',lines:[['R-1001',100],['E-3001',60],['R-1002',40],['P-2001',20]],wax_error:'Nghẽn kết nối kho đá khi chạy tự động (timeout) — có thể chạy lại.',note:'Đơn gấp Tết'}),
    mkOrder({id:'SO-2611067',customer:'KH002',priority:2,gold:'14K',due:'2027-01-12',approved_at:'2026-12-22T08:10',wax_mode:'MANUAL',lines:[['R-1002',19]]}),
    mkOrder({id:'SO-2611090',customer:'KH001',priority:3,due:'2027-01-15',approved_at:'2026-12-18T09:00',lines:[['R-1001',30],['C-4001',50]]}),
    mkOrder({id:'SO-2611101',customer:'KH003',priority:2,due:'2027-01-10',approved_at:'2026-12-19T14:20',wax_mode:'MANUAL',lines:[['E-3001',40],['R-1002',25]]}),
    mkOrder({id:'SO-2611120',customer:'KH003',priority:3,gold:'14K',due:'2027-01-20',approved_at:'2026-12-15T10:00',lines:[['C-4001',80],['B-5001',40]]}),
    mkOrder({id:'SO-2611130',customer:'KH002',priority:3,due:'2027-01-18',approved_at:'2026-12-20T09:30',lines:[['R-1002',35]]}),
    mkOrder({id:'SO-2611150',customer:'KH002',priority:2,due:'2027-01-16',approved_at:'2026-12-21T15:10',lines:[['R-1009',12],['R-1001',10]],wax_error:'Thiếu thông tin Routing cho item R-1009 (master data QLSP).'}),
    mkOrder({id:'SO-2611160',customer:'KH001',priority:3,due:'2027-01-25',status:'Chờ duyệt',approved_at:null,wax_mode:null,lines:[['B-5001',20]]}),
    mkOrder({id:'SO-2610950',customer:'KH003',priority:3,due:'2026-12-30',approved_at:'2026-12-05T08:00',lines:[['R-1001',20]]}),
    mkOrder({id:'SO-2611010',customer:'KH003',priority:3,due:'2027-01-05',approved_at:'2026-12-10T11:00',lines:[['C-4001',60]]}),
    mkOrder({id:'SA-2612001',type:'SA',customer:'NB001',gold:'18K',due:'2027-01-05',approved_at:'2026-12-16T10:00',wax_mode:null,lines:[['B-5001',5]],note:'Mẫu chào hàng'}),
    mkOrder({id:'PT-2612002',type:'PT',customer:'NB001',due:'2027-01-30',status:'Nháp',approved_at:null,wax_mode:null,lines:[['C-4001',2]]}),
    mkOrder({id:'RW-2612010',type:'RW',customer:'KH003',due:'2027-01-02',status:'Chờ duyệt',approved_at:null,wax_mode:null,lines:[['C-4001',5]],source_mo:'MO-SO-2612003',note:'QC trả lỗi đánh bóng'}),
    mkOrder({id:'RC-2612020',type:'RC',customer:'KH003',priority:1,due:'2026-12-28',approved_at:'2026-12-21T16:00',wax_mode:null,lines:[['R-1002',4]],source_mo:'MO-SO-2612004',note:'Tự động sinh từ phiếu báo thiếu cast'})],
   pos:[],mps:[],mos:[],wax:{pos:[],wos:[],sds:[]},mf:[],casting:[],reserved:{},edit_requests:[],
   config:{
    orderTypes:ORDER_TYPES.map(([prefix,name,source],i)=>({id:prefix,prefix,name,source,active:true,history:[]})),
    decomposition:[{id:'DR-01',order_type:'SO',max_qty:'50',group_by:'Khách hàng + Tuổi vàng',note:'Wax: PO_SO mirror theo PO Wax (S225), không áp giới hạn.',active:true},{id:'DR-02',order_type:'SA',max_qty:'10',group_by:'Đơn hàng',note:'',active:true},{id:'DR-03',order_type:'PT',max_qty:'5',group_by:'Đơn hàng',note:'',active:true},{id:'DR-04',order_type:'RW',max_qty:'20',group_by:'MO gốc',note:'',active:false}].map(r=>({...r,history:[]})),
    reserve:Object.entries(MAT).map(([code,m])=>({id:code,code,name:m.name,group:m.group,unit:m.unit,reserve:m.reserve,stock_reserve:m.group==='Đá'?'0.02':'0.01',history:[]})),
    variables:[['V_QTY','Số lượng Planned Order','Số'],['V_NORM','Định mức / pcs','Số'],['V_WASTE','Tỷ lệ hao hụt','Tỷ lệ'],['V_RESERVE','Tỷ lệ dự phòng','Tỷ lệ'],['V_STRAND','Số sợi / pcs','Số'],['V_LEN','Chiều dài định mức (mm)','Số'],['V_STD','Thời gian chuẩn (phút/pcs)','Số']].map(([code,name,dtype])=>({id:code,code,name,dtype,active:true,history:[]})),
    formulas:[{id:'F-001',code:'F-001',name:'Nhu cầu định mức đá',expr:'V_QTY * V_NORM',active:true},{id:'F-002',code:'F-002',name:'Nhu cầu định mức dây (mm)',expr:'V_QTY * V_STRAND * V_LEN',active:true},{id:'F-003',code:'F-003',name:'Giờ công cần (phút)',expr:'V_QTY * V_STD',active:true}].map(f=>({...f,history:[]}))},
   ws:{source:'demand',drafts:[]},waxSpace:{sos:[],pos:[],lines:{L1:{on:true,shift:12},L2:{on:true,shift:12},RS:{on:true,shift:12}},plan:null},
   reserveOverride:{},notifyLog:[]};
  for(const code of Object.keys(STOCK))s.reserved[code]='0';
  // Seed history, created through the same engine (no hand-built results).
  const sys=role;role='superadmin';
  for(const so of ['SO-2610950','SO-2611090','SO-2611130'])autoWax(so,{silent:true});
  planWaxManual(['SO-2611101'],{lines:['SO-2611101-1']});
  const mk=(oid,lid,qty)=>createPlannedOrders([{order_id:oid,line_id:lid,qty:String(qty)}],{silent:true}).created;
  const p0=mk('SO-2610950','SO-2610950-1',20),p1=mk('SO-2611010','SO-2611010-1',60);
  const m3=createMps({name:'Kế hoạch T12 đợt 1',dates:{start:'2026-12-12',cast:'2026-12-14',sync:'2026-12-20',finish:'2026-12-26'},po_ids:[...p0,...p1].map(p=>p.id)},{silent:true});
  submitMps([m3.id]);approveMps([m3.id]);
  const mo3=s.mos.filter(m=>m.mps_id===m3.id);mo3[0].status='Đang sản xuất';if(mo3[1])mo3[1].status='Hoàn thành';
  const old=mo3.find(m=>m.item==='C-4001'),sync=mo3.find(m=>m.item==='R-1001');old.status='Hoàn thành';
  order('RW-2612010').source_mo=old.id;order('RC-2612020').source_mo=sync.id;
  const p2=[...mk('SO-2611090','SO-2611090-1',30),...mk('SO-2611090','SO-2611090-2',50)];
  createMps({name:'Kế hoạch tuần 52 – KH001',dates:{start:'2026-12-24',cast:'2026-12-26',sync:'2027-01-04',finish:'2027-01-12'},po_ids:p2.map(p=>p.id)},{silent:true});
  const p3=[...mk('SO-2611120','SO-2611120-1',80),...mk('SO-2611120','SO-2611120-2',40)];
  const m2=createMps({name:'Kế hoạch dây máy T12',dates:{start:'2026-12-23',cast:null,sync:'2027-01-06',finish:'2027-01-14'},po_ids:p3.map(p=>p.id)},{silent:true});submitMps([m2.id]);
  const p4=mk('SO-2611101','SO-2611101-1',40);
  const m4=createMps({name:'Kế hoạch bổ sung KH002',dates:{start:'2026-12-26',cast:'2026-12-28',sync:'2027-01-05',finish:'2027-01-09'},po_ids:p4.map(p=>p.id)},{silent:true});submitMps([m4.id]);rejectMps([m4.id],'Quá tải năng lực','Tổ B quá tải tuần 52, đề nghị dời mốc đồng bộ.');
  const hj=mkMo({id:id('MO-HJ-2612',3),type:'HJ',item:'FD-B02',gold:'18K',qty:'300',status:'Chờ sản xuất',mps_id:m3.id,source:'MRP findings thiếu · '+m3.id});s.mos.push(hj);
  s.mf.push({id:id('MFT-2612',3),mps_id:m3.id,material_type:'AU',material_code:'AU-18K-01',gold:'18K',color:'Vàng',priority:2,gold_weight:'0.2400',mo_ids:[hj.id],send:'Đã gửi',issue:'Đã cấp',cast:'Đang đúc',request_date:'2026-12-14',confirm_date:'2026-12-14',note:'',history:[]});
  s.casting.push({id:id('CO-2612',3),casting_date:'2026-12-15',gold:'18K',mo_ids:[sync.id],qty:sync.qty,wax_weight:'0.0950',gold_weight:'0.8125',status:'Đã cấp vàng',created_by:'Lê Văn Sáp',created_at:'2026-12-14T15:20',note:'',history:[]});
  s.casting.unshift({id:id('CO-2612',3),casting_date:'2026-12-23',gold:'14K',mo_ids:[],qty:'0',wax_weight:null,gold_weight:null,status:'Chờ lên kế hoạch',created_by:'Lê Văn Sáp',created_at:'2026-12-21T16:05',note:'Chờ gom MO SO-2611067',history:[]});
  s.edit_requests.push({id:'ER-0001',order_id:'SO-2611090',field:'Ngày giao hàng yêu cầu',old:'15/01/2027',new:'12/01/2027',requested_by:'NV0201 – Kinh doanh Miền Nam',requested_at:'2026-12-21T10:12',status:'Chờ xử lý',note:'Khách cần hàng sớm',handled_by:null},{id:'ER-0002',order_id:'SO-2611120',field:'Ghi chú',old:'',new:'Đóng gói riêng từng sợi',requested_by:'NV0205 – Kinh doanh Miền Bắc',requested_at:'2026-12-18T09:40',status:'Đã xử lý',note:'',handled_by:'Nguyễn Thu Hà'});
  role=sys;clockOffset=0;
 }

 /* ---------- Derived progress ---------- */
 const castLines=o=>o.lines.filter(l=>ITEMS[l.item]?.cast),wsPer=item=>sum((ITEMS[item]?.bom||[]).filter(b=>MAT[b.code]?.ws).map(b=>b.qty));
 const waxPosOf=(oid,lid)=>s.wax.pos.filter(p=>p.order_id===oid&&(!lid||p.line_id===lid)&&p.status!=='Đã hủy');
 const moWaxOf=p=>s.mos.find(m=>m.source_po===p.id&&m.type==='WX'&&m.status!=='Đã hủy');
 // [S235] BR-01/BR-02: fractions X/Y, never %. Wax = pcs having MO Wax / pcs to cast. WS = released Bag SD stones / stones to issue.
 function waxProgress(o){const cl=castLines(o);if(!cl.length||o.type!=='SO')return null;const need=sum(cl.map(l=>l.qty));
  const done=sum(cl.flatMap(l=>waxPosOf(o.id,l.id).filter(moWaxOf).map(p=>p.qty)));return {done,need,state:cmp(done,0)===0?'none':cmp(done,need)<0?'partial':'full',error:o.wax_error}}
 function wsProgress(o){const cl=castLines(o).filter(l=>pos(wsPer(l.item)));if(!cl.length||o.type!=='SO')return null;const need=sum(cl.map(l=>mul(l.qty,wsPer(l.item))));
  const done=sum(s.wax.sds.filter(d=>d.order_id===o.id&&d.status==='Đã release').map(d=>d.stones));return {done,need,state:cmp(done,0)===0?'none':cmp(done,need)<0?'partial':'full'}}
 const activePos=()=>s.pos.filter(p=>!['Đã hủy','Đã duyệt'].includes(p.status));
 const plannedQty=(oid,lid)=>sum(s.pos.filter(p=>p.order_id===oid&&p.line_id===lid&&p.status!=='Đã hủy').map(p=>p.qty));
 const remaining=(oid,lid)=>{const l=line(order(oid),lid);return l?sub(l.qty,plannedQty(oid,lid)):'0'};
 // [S009] AC 5: planning status from POs assigned to MPS; production status from MO (MO → PO → SO).
 function planStatus(o){const inMps=o.lines.filter(l=>s.pos.some(p=>p.order_id===o.id&&p.line_id===l.id&&p.status!=='Đã hủy'&&p.mps_id)).length;return inMps===0?'Chưa lập kế hoạch':inMps<o.lines.length?'Đã lập kế hoạch một phần':'Đã lập kế hoạch toàn bộ'}
 function prodStatus(o){const mos=s.mos.filter(m=>m.order_id===o.id&&m.type!=='WX'&&!['Đã hủy','Đã tách'].includes(m.status));if(!mos.length)return 'Chờ sản xuất';const done=mos.filter(m=>m.status==='Hoàn thành').length,run=mos.filter(m=>m.status==='Đang sản xuất').length;
  return done===mos.length?'Hoàn thành':done>0?'Hoàn thành một phần':run>0?'Đang sản xuất':'Chờ sản xuất'}

 /* ---------- Shared MRP engine (one engine for Workspace, PO, MPS, MO, Wax) [S091][S092][S230][S094] ---------- */
 const stockOf=code=>(STOCK[code]||[]).map(([wh,qty])=>({wh,qty}));
 const onHand=code=>sum(stockOf(code).map(x=>x.qty));
 const reserveRate=code=>s.reserveOverride[code]??s.config.reserve.find(r=>r.code===code)?.reserve??MAT[code]?.reserve??'0';
 // scope: [{po, order_id, item, qty}] — preview only: never writes stock or reservation.
 function mrp(scope,{wsOnly=false}={}){const rows=new Map(),errors=[];
  for(const x of scope){const it=ITEMS[x.item];if(!it){errors.push({po:x.po,message:'Không tìm thấy BOM cho '+x.item});continue}
   for(const b of it.bom){const m=MAT[b.code];if(wsOnly&&!m.ws)continue;let r=rows.get(b.code);
    if(!r){r={id:b.code,code:b.code,name:m.name,group:m.group,unit:m.unit,gold:m.gold||'',tier:1,norm:'0',norm_mm:'0',strands:'0',cuts:'0',cut_loss:'0',sources:[]};rows.set(b.code,r)}
    if(m.group==='Dây'){const strands=mul(x.qty,b.strands),mm=mul(strands,b.len);r.strands=add(r.strands,strands);r.norm_mm=add(r.norm_mm,mm);r.sources.push({po:x.po,order_id:x.order_id,item:x.item,qty:x.qty,need:trim(mul(mm,'0.001')),unit:'m'})}
    else{const need=mul(x.qty,b.qty);r.norm=add(r.norm,need);r.sources.push({po:x.po,order_id:x.order_id,item:x.item,qty:x.qty,need:trim(need),unit:m.unit})}}}
  const out=[];
  for(const r of rows.values()){const m=MAT[r.code],res=reserveRate(r.code);
   if(m.group==='Dây'){r.cuts=pos(r.strands)?sub(r.strands,'1'):'0'; // [S091] ví dụ: 15 sợi → 14 lần cắt
   r.cut_loss=mul(r.cuts,m.cut_mm);
    const base=add(r.norm_mm,r.cut_loss),waste=add(r.cut_loss,mul(base,m.waste)),reserve=mul(r.norm_mm,res); // [S091] (định mức + hao hụt cắt) × (1+hao hụt SX); [S230] + dự phòng
    r.norm=mul(r.norm_mm,'0.001');r.waste=mul(waste,'0.001');r.reserve=mul(reserve,'0.001')}
   else{r.waste=mul(r.norm,m.waste);r.reserve=mul(r.norm,res)}
   r.actual=add(add(r.norm,r.waste),r.reserve);if(m.unit!=='m')r.actual=ceilCount(r.actual);
   r.reserve_rate=res;r.on_hand=onHand(r.code);r.prior_reserved=s.reserved[r.code]||'0';r.available=sub(r.on_hand,r.prior_reserved);
   r.net=sub(r.available,r.actual);r.status=cmp(r.net,0)<0?'Thiếu':'Đủ';r.shortage=cmp(r.net,0)<0?sub('0',r.net):'0';
   for(const k of ['norm','waste','reserve','actual','net','shortage','available','strands','cuts','cut_loss'])r[k]=trim(r[k]);r.source_count=r.sources.length+' nguồn';out.push(r)}
  // Tier 2 [S091]: gold needed to produce short findings = shortage × netweight (lượng). Wire netweight is per mm.
  for(const r of [...out])if(MAT[r.code].netweight&&pos(r.shortage)){const g=mul(MAT[r.code].unit==='m'?mul(r.shortage,'1000'):r.shortage,MAT[r.code].netweight),code='AU-'+MAT[r.code].gold;
   let t=out.find(x=>x.code===code);if(!t){t={id:code,code,name:'Vàng '+MAT[r.code].gold+' cấp SX findings thiếu',group:'Vàng',unit:'lượng',gold:MAT[r.code].gold,tier:2,norm:'0',waste:'0',reserve:'0',actual:'0',available:null,on_hand:null,prior_reserved:null,net:null,status:'Cần cấp',shortage:'0',sources:[],reserve_rate:null};out.push(t)}
   t.norm=trim(add(t.norm,g));t.actual=t.norm;t.shortage=t.norm;t.sources.push({po:'Tầng 2',order_id:'',item:r.code,qty:r.shortage,need:trim(g),unit:'lượng'});t.source_count=t.sources.length+' nguồn'}
  return {rows:out,errors,at:TODAY+'T'+clock(),scope:scope.length}}

 /* ---------- Shared CRP engine [S104][S106][S245] ---------- */
 const shiftMin=h=>h===8?480:720; // [S237] BR-05: 480 hoặc 720 phút / công nhân
 const qualified=(list,level)=>(list||[]).filter(w=>w.level>=level);
 function crp(scope,{shift=12,area}={}){const rows=new Map(),errors=[];
  for(const x of scope){const it=ITEMS[x.item];if(!it?.routing.length){errors.push({po:x.po,message:'Thiếu Routing cho '+x.item});continue}
   for(const st of it.routing){const w=WC[st.wc];if(area&&!area.includes(w.area))continue;let r=rows.get(st.wc);
    if(!r){r={id:st.wc,wc:st.wc,name:w.name,area:w.area,need:'0',qty:'0',level:st.level,pos:[]};rows.set(st.wc,r)}
    r.need=add(r.need,mul(x.qty,st.std));r.qty=add(r.qty,x.qty);r.level=Math.max(r.level,st.level);r.pos.push({po:x.po,item:x.item,order_id:x.order_id,qty:x.qty,need:trim(mul(x.qty,st.std)),level:st.level})}}
  const out=[...rows.values()].map(r=>{const units=r.area==='Wax'||r.area==='Resin'?WAX_LINES.filter(l=>LAYOUT[l.id][r.wc]):TEAMS;const layout=r.area==='Wax'||r.area==='Resin'?LAYOUT:TEAM_LAYOUT;
   const detail=units.map(u=>{const all=layout[u.id][r.wc]||[],q=qualified(all,r.level),raw=q.length*shiftMin(shift)*(q[0]?.eff??100)/100,cap=r.area==='Wax'||r.area==='Resin'?raw*0.8:raw;return {unit:u.name,workers:all.length,qualified:q.length,capacity:cap}});
   const cap=detail.reduce((t,d)=>t+d.capacity,0),need=Number(r.need);
   return {...r,need:trim(r.need),qty:trim(r.qty),workers:detail.reduce((t,d)=>t+d.workers,0),qualified:detail.reduce((t,d)=>t+d.qualified,0),capacity:String(cap),load:cap?need/cap*100:null,
    status:!cap?'Thiếu dữ liệu năng lực':need>cap?'Quá tải':'Đáp ứng',detail}});
  return {rows:out,errors,shift,at:TODAY+'T'+clock()}}

 /* ---------- Wax allocation [S237 BR-03][S246] ---------- */
 const DAY0=Date.UTC(+TODAY.slice(0,4),+TODAY.slice(5,7)-1,+TODAY.slice(8,10));
 const WIN=day=>{const dow=new Date(DAY0+day*864e5).getUTCDay();return [[420,690],[780,dow===0||dow===6?975:1155]]}; // [S246 §3B]
 function advance(t,dur){let day=Math.floor(t/1440),m=t%1440,left=dur;for(let guard=0;guard<60;guard++){for(const [a,b] of WIN(day)){if(m>=b)continue;if(m<a)m=a;const cap=b-m;if(left<=cap)return day*1440+m+left;left-=cap;m=b}day++;m=0}return day*1440+m}
 const startAt=t=>advance(t,0);
 const fmtTime=t=>{const m=Math.round(t%1440);return new Date(DAY0+Math.floor(t/1440)*864e5).toISOString().slice(0,10)+'T'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 const inlineSteps=item=>ITEMS[item].routing.filter(r=>WC[r.wc].area==='Wax'&&Number(r.std)>0);
 function eligible(lineId,item){const steps=inlineSteps(item);return steps.length>0&&steps.every(st=>qualified(LAYOUT[lineId][st.wc],st.level).length>0)} // [S246 §2] CN đủ bậc
 const lineTime=(lineId,pos)=>pos.reduce((t,p)=>t+inlineSteps(p.item).reduce((a,st)=>a+Number(mul(p.qty,st.std))/qualified(LAYOUT[lineId][st.wc],st.level).length,0),0);
 const resinTime=p=>{const st=ITEMS[p.item].routing.find(r=>r.wc==='WC-0010');return st?Number(mul(p.qty,st.std))/Math.max(1,qualified(LAYOUT.RS['WC-0010'],st.level).length):0};
 function allocate(waxPos,{lines=s.waxSpace.lines}={}){const enabled=WAX_LINES.filter(l=>l.id!=='RS'&&lines[l.id]?.on);const busy=Object.fromEntries(enabled.map(l=>[l.id,startAt(NOW_MIN)]));let resinBusy=startAt(NOW_MIN);
  const bySo=new Map();for(const p of waxPos){if(!bySo.has(p.order_id))bySo.set(p.order_id,[]);bySo.get(p.order_id).push(p)}
  const sos=[...bySo.keys()].map(order).sort((a,b)=>a.priority-b.priority||String(a.due).localeCompare(String(b.due))); // [S237] GẤP → Cao → ngày giao sớm
  const result=[],warnings=[];
  for(const o of sos){const list=bySo.get(o.id),approved=o.approved_at&&o.approved_at.slice(0,10)===TODAY?Number(o.approved_at.slice(11,13))*60+Number(o.approved_at.slice(14,16)):0;
   const base=(approved<600?0:1440)+600; // [S246 §4] trước 10:00 → 10:00 cùng ngày; sau 10:00 → 10:00 hôm sau
   const groups=[...new Set(list.map(p=>p.item))].map(item=>({item,pos:list.filter(p=>p.item===item)}));
   const sim=(assign)=>{const b={...busy},finish={};let rb=resinBusy;for(const g of groups){const lid=assign[g.item];let t=b[lid];for(const p of g.pos)if(ITEMS[p.item].resin){rb=advance(Math.max(rb,startAt(NOW_MIN)),resinTime(p));t=Math.max(t,rb)}const start=t;b[lid]=advance(t,lineTime(lid,g.pos));finish[g.item]={line:lid,start,finish:b[lid]}}return {b,finish,rb,max:Math.max(...Object.values(finish).map(f=>f.finish))}};
   const one=()=>{let best=null;for(const l of enabled){if(!groups.every(g=>eligible(l.id,g.item)))continue;const r=sim(Object.fromEntries(groups.map(g=>[g.item,l.id])));if(!best||r.max<best.max)best=r}return best};
   const multi=()=>{const assign={},b={...busy};const sorted=[...groups].sort((x,y)=>lineTime('L1',y.pos)-lineTime('L1',x.pos));
    for(const g of sorted){let pick=null;for(const l of enabled){if(!eligible(l.id,g.item))continue;const f=advance(b[l.id],lineTime(l.id,g.pos));if(!pick||f<pick.f)pick={id:l.id,f}}if(!pick)return null;assign[g.item]=pick.id;b[pick.id]=pick.f}return sim(assign)};
   let r=null,tier=0;for(const [t,fn,dl] of [[1,one,base],[2,multi,base],[3,one,base+1440],[4,multi,base+1440]]){const x=fn();if(x&&x.max<=dl){r=x;tier=t;break}if(!r&&x&&t===4)r=x}
   if(!r){const x=multi()||one();if(!x){warnings.push(o.id+': không có Line đủ bậc nghề cho các item — không phân bổ.');continue}r=x;tier=5}
   if(tier===5||tier>=3)warnings.push(o.id+(tier===5?': quá tải tất cả Line — vẫn phân bổ theo ưu tiên, T_finish '+fmtTime(r.max).replace('T',' ')+'; cân nhắc tăng ca.':': không kịp mốc 10:00 ngày '+fmtTime(base).slice(0,10)+', dời mốc +1 ngày.'));
   Object.assign(busy,r.b);resinBusy=r.rb;
   for(const g of groups)for(const p of g.pos)result.push({po:p.id,order_id:o.id,item:p.item,qty:p.qty,resin:Boolean(ITEMS[p.item].resin),line:r.finish[g.item].line,t_start:fmtTime(r.finish[g.item].start),t_finish:fmtTime(r.finish[g.item].finish),tier,deadline:fmtTime(base),late:r.finish[g.item].finish>base})}
  return {allocations:result,warnings,lines:clone(lines),at:TODAY+'T'+clock()}}
 // Line × workcenter capacity table [S237 BR-04]: raw minutes = workers × shift minutes (popup lists workers).
 function lineCapacity(lines=s.waxSpace.lines){const rows=[];for(const [wc,w] of Object.entries(WC)){if(w.area!=='Wax'&&w.area!=='Resin')continue;for(const l of WAX_LINES){if(!(wc in LAYOUT[l.id])&&!(l.id==='RS'&&w.area==='Resin'))continue;if(l.id==='RS'&&w.area!=='Resin'||l.id!=='RS'&&w.area==='Resin')continue;const list=LAYOUT[l.id][wc]||[],shift=lines[l.id]?.shift||12;
   rows.push({id:wc+'@'+l.id,wc,wc_name:w.name,inline:w.inline!==false,line:l.id,line_name:l.name,shift,enabled:Boolean(lines[l.id]?.on),workers:list.length,minutes:list.length?String(list.length*shiftMin(shift)):null,label:list.length?null:'không có người',crew:list.map(x=>({...x,capacity:String(shiftMin(shift)*x.eff/100)}))})}}return rows}

 /* ---------- Wax flow: PO Wax → WO → MO Wax → SD [S216–S225][S234–S238] ---------- */
 const busySo=new Set(); // optimistic lock per SO [S236 edge case]
 function genWaxPos(oid,{lines}={}){const o=order(oid);const created=[];
  for(const l of castLines(o)){if(lines&&!lines.includes(l.id))continue;if(waxPosOf(oid,l.id).length)continue; // idempotent: never duplicate on retry
   if(!ITEMS[l.item].routing.length)continue;const p={id:id('PLWX-26',5),order_id:oid,line_id:l.id,item:l.item,qty:l.qty,customer_name:o.customer_name,gold:o.gold,resin:Boolean(ITEMS[l.item].resin),priority:o.priority,due:o.due,status:'Nháp',line:null,wo_id:null,sync_code:null,t_start:null,t_finish:null,created_at:TODAY+'T'+clock(),created_by:me()};s.wax.pos.push(p);created.push(p)}return created}
 function commitWax(plan){const out={wos:[],mos:[],sds:[]};const groups=new Map();
  for(const a of plan.allocations){const key=a.order_id+'|'+(a.resin?'RS':a.line)+'|'+(a.resin?a.po:'');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(a)} // BR6.1/6.2/6.4
  for(const [key,list] of groups){const [oid,lineKey]=key.split('|'),o=order(oid);const wo={id:id('WO-2612',5),order_id:oid,customer_name:o.customer_name,line:lineKey==='RS'?list[0].line:lineKey,resin:lineKey==='RS',t_start:list.map(a=>a.t_start).sort()[0],t_finish:list.map(a=>a.t_finish).sort().at(-1),note:'',created_at:TODAY+'T'+clock(),created_by:me(),history:[]};
   for(const a of list){const p=s.wax.pos.find(x=>x.id===a.po);const n=s.wax.pos.filter(x=>x.order_id===oid&&x.sync_code).length+1;p.sync_code='WS-'+oid.slice(3)+'-'+String(n).padStart(2,'0');
    Object.assign(p,{status:'Đã duyệt',line:a.line,wo_id:wo.id,t_start:a.t_start,t_finish:a.t_finish});
    const stones=mul(p.qty,wsPer(p.item)),sd=pos(stones)?{id:id('SD-2612',4),order_id:oid,po_id:p.id,wo_id:wo.id,sync_code:p.sync_code,stones:trim(stones),status:'Đã release',created_at:TODAY+'T'+clock(),lines:ITEMS[p.item].bom.filter(b=>MAT[b.code].ws).map(b=>({code:b.code,qty:trim(mul(p.qty,b.qty))}))}:null;
    if(sd){s.wax.sds.push(sd);out.sds.push(sd)}
    const mo=mkMo({id:id('MO-WX-2612',3),type:'WX',order_id:oid,item:p.item,gold:o.gold,qty:p.qty,source_po:p.id,wo_id:wo.id,sync_code:p.sync_code,sd_id:sd?.id||null,wax_line:a.line,line:a.line,status:'Đã duyệt',start:a.t_start.slice(0,10),finish:a.t_finish.slice(0,10)});
    s.mos.push(mo);out.mos.push(mo)}
   s.wax.wos.push(wo);out.wos.push(wo)}
  for(const oid of new Set(plan.allocations.map(a=>a.order_id))){const o=order(oid);o.wax_error=null;log(o.history,'Tạo Wax Order',out.wos.filter(w=>w.order_id===oid).map(w=>w.id).join(', '))}
  return out}
 function autoWax(oid,{silent}={}){const o=order(oid);if(busySo.has(oid))fail('Đơn hàng đang được xử lý bởi Planner khác.',{code:'LOCKED'});busySo.add(oid);
  try{const missing=castLines(o).filter(l=>!ITEMS[l.item].routing.length);if(missing.length){o.wax_error='Thiếu thông tin Routing cho item '+missing.map(l=>l.item).join(', ')+' (master data QLSP).';if(!silent)log(o.history,'Chạy lại tự động','Lỗi: '+o.wax_error);return {ok:false,error:o.wax_error}}
   if(failNext==='wax'){failNext=null;o.wax_error='Nghẽn kết nối kho đá khi chạy tự động (timeout) — có thể chạy lại.';return {ok:false,error:o.wax_error}}
   genWaxPos(oid);const open=s.wax.pos.filter(p=>p.order_id===oid&&p.status==='Nháp');const plan=allocate(open,{lines:{L1:{on:true,shift:12},L2:{on:true,shift:12},RS:{on:true,shift:12}}});const out=commitWax(plan);o.wax_error=null;if(!silent)log(o.history,'Sinh Kế hoạch Wax tự động',out.wos.length+' Wax Order');return {ok:true,...out}}
  finally{busySo.delete(oid)}}
 function retryAuto(oid){deny('waxPlan');const o=order(oid);if(!o.wax_error)fail('Đơn hàng không ở trạng thái Lỗi sinh tự động.');if(o.wax_mode!=='AUTO')fail('Đơn hàng được duyệt khi cấu hình Tự động = OFF; dùng + Tạo Kế Hoạch Wax.');return autoWax(oid)}
 function planWaxManual(oids,{lines}={}){deny('waxPlan');const bad=oids.map(order).filter(o=>!o||o.type!=='SO'||o.status!=='Đã duyệt'||!castLines(o).length);if(bad.length)fail('Chỉ chọn Sales Order đã duyệt có chi tiết đúc: '+bad.map(o=>o?.id).join(', ')+'.');
  const created=oids.flatMap(oid=>genWaxPos(oid,{lines}));if(lines){const open=s.wax.pos.filter(p=>oids.includes(p.order_id)&&p.status==='Nháp'&&lines.includes(p.line_id));commitWax(allocate(open,{lines:{L1:{on:true,shift:12},L2:{on:true,shift:12},RS:{on:true,shift:12}}}))}return created}
 // Wax Planning Space session.
 function openWaxSpace(oids){deny('waxPlan');s.waxSpace.sos=[...new Set(oids)];s.waxSpace.plan=null;return waxSpace()}
 function waxSpace(){const sp=s.waxSpace;const pos=s.wax.pos.filter(p=>sp.sos.includes(p.order_id)&&p.status==='Nháp');
  const missing=sp.sos.map(order).flatMap(o=>castLines(o).filter(l=>!ITEMS[l.item].routing.length).map(l=>({order_id:o.id,item:l.item,qty:l.qty})));
  const pending=sp.sos.map(order).flatMap(o=>castLines(o).filter(l=>ITEMS[l.item].routing.length&&!waxPosOf(o.id,l.id).length).map(l=>({id:l.id,order_id:o.id,item:l.item,qty:l.qty,customer_name:o.customer_name,priority:o.priority,due:o.due,resin:Boolean(ITEMS[l.item].resin)})));
  return {sos:[...sp.sos],pos:pos.map(p=>({...p,...(sp.plan?.allocations.find(a=>a.po===p.id)||{})})),pending,missing,lines:clone(sp.lines),plan:sp.plan}}
 function waxSpaceCreatePos(){deny('waxPlan');const out=s.waxSpace.sos.flatMap(oid=>genWaxPos(oid));s.waxSpace.plan=null;return out}
 function waxSpaceLines(lines){deny('waxPlan');for(const [k,v] of Object.entries(lines))s.waxSpace.lines[k]={...s.waxSpace.lines[k],...v};s.waxSpace.plan=null;return clone(s.waxSpace.lines)}
 function waxSpaceCalc(){deny('waxPlan');const pos=waxSpace().pos;if(!pos.length)fail('Chưa có Planned Order Wax. Bấm + Tạo Planned Order trước.');s.waxSpace.plan=allocate(pos);return s.waxSpace.plan}
 function waxSpaceCommit(){deny('waxPlan');const plan=s.waxSpace.plan;if(!plan)fail('Chưa tính toán kế hoạch. Bấm Tính toán kế hoạch trước khi tạo Wax Order.');
  const locked=[...new Set(plan.allocations.map(a=>a.order_id))].filter(oid=>busySo.has(oid));if(locked.length)fail('Đơn hàng đang được xử lý bởi Planner khác: '+locked.join(', ')+'.',{code:'LOCKED'});
  const fresh={...plan,allocations:plan.allocations.filter(a=>s.wax.pos.find(p=>p.id===a.po)?.status==='Nháp')};if(!fresh.allocations.length)fail('Các Planned Order Wax đã được tạo Wax Order trước đó (không tạo trùng).');
  fresh.allocations.forEach(a=>busySo.add(a.order_id));try{const out=commitWax(fresh);s.waxSpace.plan=null;return out}finally{fresh.allocations.forEach(a=>busySo.delete(a.order_id))}}
 function setToggle(on,reason,version){deny('waxToggle');if(String(reason||'').trim().length<10)fail('Lý do tối thiểu 10 ký tự.',{status:400});
  if(version!=null&&version!==s.toggle.version)fail('Cấu hình vừa được cập nhật bởi '+s.toggle.history[0].by+', vui lòng tải lại trang.',{code:'STALE'});if(on===s.toggle.on)return s.toggle;
  s.toggle.history.unshift({at:TODAY+'T'+clock(),by:me(),from:s.toggle.on?'ON':'OFF',to:on?'ON':'OFF',reason:String(reason).trim()});s.toggle.on=on;s.toggle.version++;return clone(s.toggle)}
 // Demo: a Sales Order with cast items arriving from Module Bán hàng — applies the toggle at approval time [S238 BR-04/05].
 function simulateApprovedSO({error}={}){const n=200+s.orders.filter(o=>/^SO-26112\d\d$/.test(o.id)).length;const o=mkOrder({id:'SO-2611'+n,customer:'KH001',priority:2,due:'2027-01-22',approved_at:TODAY+'T'+clock(),wax_mode:s.toggle.on?'AUTO':'MANUAL',lines:[['R-1001',15]],note:'Đồng bộ demo từ Module Bán hàng'});s.orders.unshift(o);
  if(s.toggle.on){if(error)failNext='wax';autoWax(o.id)}return o}

 /* ---------- Demand [S009][S011][S012][S019][S022] ---------- */
 function demand(){return s.orders.map(o=>{const qty=sum(o.lines.map(l=>l.qty)),rem=sum(o.lines.map(l=>remaining(o.id,l.id)));
  return {...o,type_name:TYPE_NAME[o.type],items:o.lines.map(l=>l.item+' × '+trim(l.qty)).join(', '),total_qty:qty,remaining:rem,plan_status:planStatus(o),prod_status:prodStatus(o),wax:waxProgress(o),ws:wsProgress(o),
   warning:sameCustomerOpen(o),open_requests:s.edit_requests.filter(r=>r.order_id===o.id&&r.status==='Chờ xử lý').length}})}
 // [S012] US-003: warn when the same customer still has orders not fully planned.
 function sameCustomerOpen(o){const others=s.orders.filter(x=>x.id!==o.id&&x.customer===o.customer&&x.status==='Đã duyệt'&&x.lines.some(l=>pos(remaining(x.id,l.id))));return others.length?'Cùng khách hàng còn '+others.length+' đơn chưa lập đủ: '+others.map(x=>x.id).join(', '):''}
 function demandLines({source='demand'}={}){if(source==='drafts')return [];return s.orders.filter(o=>o.status==='Đã duyệt').flatMap(o=>o.lines.map(l=>{const it=ITEMS[l.item];const hasWax=waxPosOf(o.id,l.id).some(moWaxOf);
  return {id:l.id,order_id:o.id,type:o.type,type_name:TYPE_NAME[o.type],customer_name:o.customer_name,gold:o.gold,item:l.item,item_name:it?.name||'',qty:l.qty,planned:plannedQty(o.id,l.id),remaining:remaining(o.id,l.id),due:o.due,priority:o.priority,
   cast:Boolean(it?.cast),wax_ready:!it?.cast||o.type!=='SO'?null:hasWax,master:it?.routing.length?'Đủ BOM/Routing':'Thiếu Routing'}})).filter(r=>pos(r.remaining))}
 function setOrderPriority(oid,p){deny('demandAct');const o=order(oid);o.priority=Number(p);log(o.history,'Đổi độ ưu tiên',String(p));return o}
 function reviewRework(oid,approve,reason){deny('demandAct');const o=order(oid);if(o.type!=='RW'||o.status!=='Chờ duyệt')fail('Chỉ duyệt/từ chối Rework Order ở trạng thái Chờ duyệt.');if(!approve&&!String(reason||'').trim())fail('Nhập lý do từ chối.');
  o.status=approve?'Đã duyệt':'Từ chối';if(approve)o.approved_at=TODAY+'T'+clock();log(o.history,approve?'Duyệt Rework':'Từ chối Rework',reason||'');return o}
 function handleRequest(rid,accept,note){deny('demandAct');const r=s.edit_requests.find(x=>x.id===rid);if(r.status!=='Chờ xử lý')fail('Yêu cầu đã được xử lý.');if(!accept&&!String(note||'').trim())fail('Nhập lý do từ chối.');
  r.status=accept?'Đã xử lý':'Từ chối';r.handled_by=ROLES[role].user;r.handled_note=note||'';log(order(r.order_id).history,accept?'Xác nhận yêu cầu chỉnh sửa':'Từ chối yêu cầu chỉnh sửa',r.field+': '+r.old+' → '+r.new);return r}

 /* ---------- Planned Order [S027][S030][S031][S032][S034][S084] ---------- */
 const poView=p=>{const o=order(p.order_id),m=s.mps.find(x=>x.id===p.mps_id);return {...p,order_type:TYPE_NAME[o.type],customer_name:o.customer_name,region:o.region,gold:o.gold,material:o.material,color:o.color,due:o.due,remark:o.note,mps_name:m?.name||'',item_name:ITEMS[p.item]?.name||''}};
 function plannedOrders(){return activePos().map(poView)}
 const maxQty=type=>s.config.decomposition.find(r=>r.order_type===type&&r.active)?.max_qty||null;
 // Validation order [S009 §4]: approved → BOM/Routing → Wax gate [S236 BR-03] → remaining (no duplicate) → decomposition [S120]/mirror [S225].
 function validateLines(lines){const errors=[],gate=[];for(const x of lines){const o=order(x.order_id),l=line(o,x.line_id);if(!o||!l){errors.push(x.line_id+': không tồn tại.');continue}
  if(o.status!=='Đã duyệt'){errors.push(o.id+': đơn hàng chưa duyệt ('+o.status+').');continue}
  if(!ITEMS[l.item]?.routing.length){errors.push(o.id+' · '+l.item+': thiếu BOM/Routing.');continue}
  if(o.type==='SO'&&ITEMS[l.item].cast&&!waxPosOf(o.id,l.id).some(moWaxOf)){gate.push({order_id:o.id,line_id:l.id,item:l.item,qty:l.qty});continue}
  const rem=remaining(o.id,l.id),q=x.qty??rem;if(!pos(q)||cmp(q,rem)>0)errors.push(o.id+' · '+l.item+': số lượng '+trim(q)+' vượt số còn lập được '+trim(rem)+'.')}
  return {errors,gate}}
 function createPlannedOrders(lines,{silent,skipGate}={}){deny('po');const v=validateLines(lines);if(v.errors.length)fail(v.errors.join('\n'),{code:'INVALID',errors:v.errors});
  if(v.gate.length&&!skipGate){const sos=[...new Set(v.gate.map(g=>g.order_id))];fail('LỖI TOÀN VẸN DỮ LIỆU: Đơn hàng '+sos.join(', ')+' có chi tiết đúc nhưng CHƯA ĐƯỢC LẬP KẾ HOẠCH WAX. Theo quy tắc mirror, bắt buộc phải hoàn tất Kế hoạch Wax trước khi đưa vào Kế hoạch Tổng thể (MPS)!',{code:'WAX_GATE',gate:v.gate,orders:sos})}
  const created=[];for(const x of lines){const o=order(x.order_id),l=line(o,x.line_id);if(v.gate.some(g=>g.line_id===l.id))continue;const total=x.qty??remaining(o.id,l.id);
   const mirror=o.type==='SO'&&ITEMS[l.item].cast?waxPosOf(o.id,l.id).filter(moWaxOf):null;let chunks;
   if(mirror){chunks=mirror.map(w=>({qty:w.qty,sync_code:w.sync_code,wax_line:w.line,wax_po:w.id}));if(cmp(sum(chunks.map(c=>c.qty)),total)!==0)chunks=[{qty:total,sync_code:mirror[0].sync_code,wax_line:mirror[0].line,wax_po:mirror[0].id}]}
   else{const max=maxQty(o.type);chunks=[];let left=total;while(pos(left)){const q=max&&cmp(left,max)>0?max:left;chunks.push({qty:q});left=sub(left,q)}}
   for(const c of chunks){const p={id:id('PL-2612',5),order_id:o.id,line_id:l.id,item:l.item,qty:trim(c.qty),priority:o.priority,mps_id:null,status:'Nháp',start:null,cast:null,sync:null,finish:null,sync_code:c.sync_code||null,wax_line:c.wax_line||null,wax_po:c.wax_po||null,line:null,outdated:false,mrp_status:'Thành công',crp_status:'Thành công',created_at:TODAY+'T'+clock(),created_by:me(),history:[]};
    log(p.history,'Tạo Planned Order',o.id+' · '+l.item+' · '+p.qty+' pcs'+(c.sync_code?' · kế thừa Line Wax '+c.wax_line+' / '+c.sync_code:''));s.pos.push(p);created.push(p);if(!silent)s.ws.drafts.push(p.id)}}
  return {created,skipped:v.gate}}
 function updatePlannedOrder(pid,values){deny('po');const p=s.pos.find(x=>x.id===pid);if(p.status!=='Nháp')fail('Chỉ chỉnh sửa Planned Order ở trạng thái Nháp.');
  if(values.qty!=null){const free=add(remaining(p.order_id,p.line_id),p.qty);if(!pos(values.qty)||cmp(values.qty,free)>0)fail('Số lượng phải lớn hơn 0 và không vượt '+trim(free)+' (số còn lập được của item).');if(p.sync_code&&cmp(values.qty,p.qty)!==0)fail('Planned Order mirror theo PO Wax ('+p.sync_code+') không đổi số lượng tại đây.')}
  checkDates(values);const before=JSON.stringify(p);for(const k of ['qty','priority','start','cast','sync','finish'])if(values[k]!==undefined)p[k]=k==='qty'?trim(values[k]):values[k];if(before!==JSON.stringify(p))log(p.history,'Chỉnh sửa',Object.keys(values).join(', '));return p}
 function cancelPlannedOrders(ids){deny('po');const out=[],blocked=[];for(const pid of ids){const p=s.pos.find(x=>x.id===pid);if(!p)continue;
  const m=s.mps.find(x=>x.id===p.mps_id);if(m&&m.status==='Chờ duyệt'){blocked.push(pid+': thuộc '+m.id+' đang Chờ duyệt — Từ chối hoặc chờ kết quả duyệt trước khi hủy.');continue}
  if(p.status==='Đã duyệt'){blocked.push(pid+': đã chuyển thành MO.');continue}
  if(m){m.po_ids=m.po_ids.filter(x=>x!==pid);log(m.history,'Gỡ Planned Order do hủy',pid)}p.status='Đã hủy';p.mps_id=null;log(p.history,'Hủy Planned Order','Item trở về chưa lập kế hoạch');s.ws.drafts=s.ws.drafts.filter(x=>x!==pid);out.push(p)}
  return {cancelled:out,blocked}}
 function setPriority(kind,ids,p){deny(kind==='mo'?'mo':'po');const list=kind==='mo'?s.mos:s.pos;for(const x of list.filter(r=>ids.includes(r.id))){x.priority=Number(p);x.history&&log(x.history,'Đổi độ ưu tiên',String(p))}}
 function checkDates(d){const seqs=[['start','Ngày bắt đầu'],['cast','Ngày đúc'],['sync','Ngày đồng bộ'],['finish','Ngày kết thúc']].filter(([k])=>d?.[k]);for(let i=1;i<seqs.length;i++)if(d[seqs[i][0]]<d[seqs[i-1][0]])fail(seqs[i][1]+' không được trước '+seqs[i-1][1]+'.')}

 /* ---------- MPS [S072–S078][S037][S038] ---------- */
 const mpsView=m=>{const pos=m.po_ids.map(x=>s.pos.find(p=>p.id===x)).filter(Boolean),mos=s.mos.filter(x=>x.mps_id===m.id&&x.type!=='HJ');return {...m,po_count:m.status==='Đã duyệt'?0:pos.length,mo_count:mos.length,total_qty:trim(sum((m.status==='Đã duyệt'?mos:pos).map(x=>x.qty)))}};
 function mpsList(){return s.mps.map(mpsView)}
 function createMps({name,dates={},po_ids=[]},{silent}={}){deny('mps');if(!String(name||'').trim())fail('Nhập tên MPS.');checkDates(dates);
  const bad=po_ids.map(x=>s.pos.find(p=>p.id===x)).filter(p=>!p||p.status!=='Nháp'||p.mps_id);if(bad.length)fail('Chỉ gom Planned Order Nháp chưa thuộc MPS: '+bad.map(p=>p?.id).join(', ')+'.');
  const m={id:id('MPS-2026-',3),name:String(name).trim(),po_ids:[...po_ids],start:dates.start||null,cast:dates.cast||null,sync:dates.sync||null,finish:dates.finish||null,status:'Nháp',created_at:TODAY+'T'+clock(),created_by:ROLES[role].user,approver:null,approved_at:null,reject_reason:null,reservation:null,history:[]};
  for(const x of po_ids){const p=s.pos.find(q=>q.id===x);p.mps_id=m.id;Object.assign(p,{start:p.start||m.start,cast:p.cast||m.cast,sync:p.sync||m.sync,finish:p.finish||m.finish})}
  s.ws.drafts=s.ws.drafts.filter(x=>!po_ids.includes(x));log(m.history,'Tạo MPS',po_ids.length+' Planned Order');s.mps.push(m);return m}
 const draftMps=mid=>{const m=s.mps.find(x=>x.id===mid);if(!m)fail('Không tìm thấy MPS.');if(m.status!=='Nháp')fail(m.id+' không ở trạng thái Nháp.');return m};
 function updateMps(mid,{name,dates}){deny('mps');const m=draftMps(mid);if(name!=null){if(!String(name).trim())fail('Nhập tên MPS.');m.name=String(name).trim()}if(dates){checkDates(dates);Object.assign(m,dates)}log(m.history,'Chỉnh sửa MPS','Tên/mốc thời gian');return m}
 function addToMps(mid,ids){deny('mps');const m=draftMps(mid);const bad=ids.map(x=>s.pos.find(p=>p.id===x)).filter(p=>!p||p.status!=='Nháp'||p.mps_id);if(bad.length)fail('Chỉ thêm Planned Order Nháp chưa thuộc MPS: '+bad.map(p=>p?.id).join(', ')+'.');
  for(const x of ids){s.pos.find(p=>p.id===x).mps_id=m.id;m.po_ids.push(x)}s.ws.drafts=s.ws.drafts.filter(x=>!ids.includes(x));log(m.history,'Thêm Planned Order',ids.join(', '));return m}
 function movePo(ids,target){deny('mps');const t=draftMps(target);for(const x of ids){const p=s.pos.find(q=>q.id===x);const src=s.mps.find(m=>m.id===p?.mps_id);if(!src||src.status!=='Nháp')fail(x+': chỉ chuyển Planned Order thuộc MPS Nháp.');if(src.id===t.id)fail(x+' đã thuộc '+t.id+'.')}
  for(const x of ids){const p=s.pos.find(q=>q.id===x),src=s.mps.find(m=>m.id===p.mps_id);src.po_ids=src.po_ids.filter(y=>y!==x);log(src.history,'Chuyển Planned Order đi',x+' → '+t.id);p.mps_id=t.id;t.po_ids.push(x);log(p.history,'Chuyển MPS',src.id+' → '+t.id)}log(t.history,'Nhận Planned Order',ids.join(', '));return t}
 function removeFromMps(mid,ids){deny('mps');const m=draftMps(mid);m.po_ids=m.po_ids.filter(x=>!ids.includes(x));for(const x of ids){const p=s.pos.find(q=>q.id===x);if(p)p.mps_id=null}log(m.history,'Gỡ Planned Order',ids.join(', '));return m}
 function deleteMps(mid){deny('mps');const m=draftMps(mid);for(const x of m.po_ids){const p=s.pos.find(q=>q.id===x);if(p)p.mps_id=null}s.mps=s.mps.filter(x=>x.id!==mid);return m}
 function submitMps(ids){deny('mps');const out=[];for(const mid of ids){const m=draftMps(mid);if(!m.po_ids.length)fail(m.id+': chưa có Planned Order.');if(!m.start||!m.finish)fail(m.id+': cần Ngày bắt đầu và Ngày kết thúc trước khi gửi duyệt.');
  m.status='Chờ duyệt';for(const x of m.po_ids)s.pos.find(p=>p.id===x).status='Chờ duyệt';log(m.history,'Gửi duyệt','');out.push(m)}return out}
 const scopeOfPos=ids=>ids.map(x=>s.pos.find(p=>p.id===x)).filter(Boolean).map(p=>({po:p.id,order_id:p.order_id,item:p.item,qty:p.qty}));
 function approveMps(ids){deny('mpsApprove');const list=ids.map(x=>s.mps.find(m=>m.id===x));if(list.some(m=>!m||m.status!=='Chờ duyệt'))fail('Chỉ có thể duyệt MPS ở trạng thái Chờ duyệt');const result=[];
  for(const m of list){const scope=scopeOfPos(m.po_ids),plan=mrp(scope);const mos=[];
   for(const x of m.po_ids){const p=s.pos.find(q=>q.id===x),o=order(p.order_id);p.status='Đã duyệt';log(p.history,'Duyệt MPS → tạo MO',m.id);
    const mo=mkMo({id:id('MO-'+o.type+'-2612',3),type:o.type,order_id:o.id,item:p.item,gold:o.gold,qty:p.qty,priority:p.priority,mps_id:m.id,source_po:p.id,sync_code:p.sync_code,wax_line:p.wax_line,start:p.start||m.start,cast:p.cast||m.cast,sync:p.sync||m.sync,finish:p.finish||m.finish,status:'Chờ sản xuất'});s.mos.push(mo);mos.push(mo)}
   Object.assign(m,{status:'Đã duyệt',approver:ROLES[role].user,approved_at:TODAY+'T'+clock()});log(m.history,'Duyệt MPS',mos.length+' Manufacturing Order đã được tạo');
   m.reservation=reserve(m,plan);
   // [S043][S044] findings shortage → MO HTJ Order + MF Temp (Pre-HTJ) with gold to issue (lượng, 4 chữ số thập phân).
   for(const r of plan.rows.filter(r=>r.tier===1&&MAT[r.code].netweight&&pos(r.shortage))){const qty=MAT[r.code].unit==='m'?mul(r.shortage,'1000'):r.shortage;const hj=mkMo({id:id('MO-HJ-2612',3),type:'HJ',item:r.code,gold:MAT[r.code].gold,qty:trim(qty),mps_id:m.id,status:'Chờ sản xuất',source:'MRP findings thiếu · '+m.id,unit:MAT[r.code].unit==='m'?'mm':'pcs'});s.mos.push(hj);
    s.mf.push({id:id('MFT-2612',3),mps_id:m.id,material_type:'AU',material_code:'AU-'+MAT[r.code].gold+'-01',gold:MAT[r.code].gold,color:'Vàng',priority:2,gold_weight:trim(mul(qty,MAT[r.code].netweight)),mo_ids:[hj.id],send:'Chưa gửi',issue:'Chưa cấp',cast:'Chờ đúc',request_date:m.start,confirm_date:null,note:'',history:[]})}
   result.push({id:m.id,name:m.name,mos:mos.length,reservation:m.reservation.status})}
  return result}
 // [S038] Giữ NVL khi duyệt MPS. Idempotent per MPS; partial result is shown, never silently assumed.
 function reserve(m,plan){if(m.reservation?.status==='Đã giữ đủ')return m.reservation;const prev=m.reservation?.lines||[];
  if(failNext==='reserve'){failNext=null;return {status:'Lỗi giữ NVL',lines:prev,message:'Module Kho NVL không phản hồi. Thử lại giữ NVL.'}}
  const lines=plan.rows.filter(r=>r.tier===1).map(r=>{const done=prev.find(x=>x.code===r.code);if(done)return done;const free=sub(onHand(r.code),s.reserved[r.code]||'0'),take=cmp(free,r.actual)<0?(cmp(free,0)>0?free:'0'):r.actual;s.reserved[r.code]=add(s.reserved[r.code]||'0',take);return {code:r.code,name:r.name,unit:r.unit,need:r.actual,reserved:trim(take),missing:trim(sub(r.actual,take))}});
  return {status:lines.some(l=>pos(l.missing))?'Giữ một phần (thiếu NVL)':'Đã giữ đủ',lines,at:TODAY+'T'+clock()}}
 function retryReserve(mid){deny('mpsApprove');const m=s.mps.find(x=>x.id===mid);if(m.status!=='Đã duyệt')fail('Chỉ giữ NVL cho MPS đã duyệt.');if(m.reservation?.status!=='Lỗi giữ NVL')fail('MPS không ở trạng thái Lỗi giữ NVL (không giữ lặp).');
  m.reservation=reserve(m,mrp(s.mos.filter(x=>x.mps_id===m.id&&x.type!=='HJ').map(x=>({po:x.source_po,order_id:x.order_id,item:x.item,qty:x.qty}))));log(m.history,'Thử lại giữ NVL',m.reservation.status);return m.reservation}
 function rejectMps(ids,group,reason){deny('mpsApprove');const text=[group,String(reason||'').trim()].filter(Boolean).join(' · ');if(!text)fail('Lý do từ chối là bắt buộc.');
  for(const mid of ids){const m=s.mps.find(x=>x.id===mid);if(m?.status!=='Chờ duyệt')fail('Chỉ có thể từ chối MPS ở trạng thái Chờ duyệt');m.status='Từ chối';m.reject_reason=text;m.approver=ROLES[role].user;m.approved_at=TODAY+'T'+clock();for(const x of m.po_ids)s.pos.find(p=>p.id===x).status='Từ chối';log(m.history,'Từ chối MPS',text)}}
 function mpsToDraft(mid){deny('mps');const m=s.mps.find(x=>x.id===mid);if(m.status!=='Từ chối')fail('Chỉ chuyển MPS Từ chối về Nháp.');m.status='Nháp';for(const x of m.po_ids)s.pos.find(p=>p.id===x).status='Nháp';log(m.history,'Chuyển về Nháp','Lịch sử từ chối giữ nguyên');return m}
 function scopeOf(kind,ids){if(kind==='mps')return ids.flatMap(mid=>{const m=s.mps.find(x=>x.id===mid);return m.status==='Đã duyệt'?s.mos.filter(x=>x.mps_id===mid&&x.type!=='HJ').map(x=>({po:x.id,order_id:x.order_id,item:x.item,qty:x.qty})):scopeOfPos(m.po_ids)});
  if(kind==='mo')return ids.map(x=>s.mos.find(m=>m.id===x)).filter(m=>m&&ITEMS[m.item]).map(m=>({po:m.id,order_id:m.order_id,item:m.item,qty:m.qty}));return scopeOfPos(ids)}

 /* ---------- Manufacturing Order [S051][S052][S054][S056][S062][S228] ---------- */
 function mkMo(m){const o=m.order_id?order(m.order_id):null;return {priority:3,mps_id:null,order_id:null,mf_temp:null,line:null,wax_line:null,sync_code:null,source_po:null,parent:null,unit:'pcs',start:null,cast:null,sync:null,finish:null,history:[],cancel:null,...m,customer_name:o?.customer_name||'',region:o?.region||'',due:o?.due||null,remark:o?.note||''}}
 function moList(){return s.mos.map(m=>({...m,type_name:TYPE_NAME[m.type]||m.type,mps_name:s.mps.find(x=>x.id===m.mps_id)?.name||'',item_name:ITEMS[m.item]?.name||MAT[m.item]?.name||''}))}
 const moOf=x=>{const m=s.mos.find(y=>y.id===x);if(!m)fail('Không tìm thấy MO.');return m};
 function updateLine(mid,team){deny('mo');const m=moOf(mid);if(m.type==='WX')fail('Line của MO Wax cố định theo Wax Order (S245).');if(m.status!=='Chờ sản xuất')fail('Chỉ cập nhật Line khi MO ở trạng thái Chờ sản xuất.');
  if(!TEAMS.some(t=>t.id===team))fail('Tổ không hợp lệ.');const it=ITEMS[m.item];if(it){const lack=it.routing.filter(st=>WC[st.wc].area==='Sản xuất'&&!qualified(TEAM_LAYOUT[team][st.wc],st.level).length);if(lack.length)fail('Tổ '+team+' không có công nhân đủ bậc tại '+lack.map(x=>x.wc).join(', ')+'.')}
  m.line=team;log(m.history,'Cập nhật Line sản xuất',team+(m.wax_line?' · Line Wax '+m.wax_line+' giữ nguyên (khóa theo sync '+m.sync_code+')':''));return m}
 function splitMo(mid,parts){deny('mo');const m=moOf(mid);if(m.status!=='Chờ sản xuất')fail('Chỉ tách MO ở trạng thái Chờ sản xuất.');const qs=parts.map(trim);if(qs.length<2||qs.some(q=>!pos(q)))fail('Nhập ít nhất 2 phần, mỗi phần lớn hơn 0.');
  if(cmp(sum(qs),m.qty)!==0)fail('Tổng số lượng các phần ('+trim(sum(qs))+') phải bằng số lượng MO ('+trim(m.qty)+') — không làm mất số lượng.');
  const kids=qs.map((q,i)=>mkMo({...clone(m),id:m.id+'-'+(i+1),qty:q,parent:m.id,history:[],cancel:null}));kids.forEach(k=>log(k.history,'Tách từ MO',m.id+' · giữ nguồn, Line, sync'));m.status='Đã tách';log(m.history,'Tách MO',kids.map(k=>k.id+' ('+k.qty+')').join(', '));s.mos.push(...kids);return kids}
 function dependencies(m){const deps=[];for(const c of s.casting.filter(c=>c.mo_ids.includes(m.id)&&!['Chờ lên kế hoạch','Đã hủy'].includes(c.status)))deps.push('Casting Order '+c.id+' ('+c.status+')');
  for(const f of s.mf.filter(f=>f.mo_ids.includes(m.id)&&f.issue==='Đã cấp'))deps.push('MF Temp '+f.id+' đã cấp vàng');if(m.type==='WX'){const so=s.mos.find(x=>x.sync_code===m.sync_code&&x.type==='SO'&&x.status!=='Đã hủy');if(so)deps.push('MO SO '+so.id+' kế thừa sync '+m.sync_code)}return deps}
 function requestCancel(ids,reasons,note){deny('mo');if(!reasons?.length&&!String(note||'').trim())fail('Chọn ít nhất 1 lý do hủy hoặc nhập lý do khác.');const out=[],blocked=[];
  for(const x of ids){const m=moOf(x);if(['Hoàn thành','Đã hủy','Đã tách','Chờ duyệt hủy'].includes(m.status)){blocked.push(m.id+': trạng thái '+m.status+'.');continue}const deps=dependencies(m);if(deps.length){blocked.push(m.id+': còn phụ thuộc '+deps.join('; ')+'.');continue}
   m.cancel={prev:m.status,reasons:[...(reasons||[])],note:String(note||'').trim(),by:ROLES[role].user,at:TODAY+'T'+clock()};m.status='Chờ duyệt hủy';log(m.history,'Gửi yêu cầu hủy',[...(reasons||[]),note].filter(Boolean).join('; '));out.push(m)}return {requested:out,blocked}}
 function reviewCancel(ids,approve,reason){deny('cancelApprove');if(!approve&&!String(reason||'').trim())fail('Nhập lý do từ chối.');for(const x of ids){const m=moOf(x);if(m.status!=='Chờ duyệt hủy')fail(m.id+' không chờ duyệt hủy.');
   if(approve){m.status='Đã hủy';log(m.history,'Duyệt hủy','Kích hoạt thu hồi NVL tại Module Kho NVL (ngoài phạm vi demo)')}else{m.status=m.cancel.prev;log(m.history,'Từ chối hủy',reason)}m.cancel={...m.cancel,result:approve?'Đã duyệt':'Từ chối',reviewer:ROLES[role].user,review_note:reason||''}}}
 function createHtj({item,gold,qty,priority=3,note}){deny('mo');if(!MAT[item]?.netweight)fail('Chọn mã item findings hợp lệ.');if(!pos(qty))fail('Số lượng phải lớn hơn 0.');const m=mkMo({id:id('MO-HJ-2612',3),type:'HJ',item,gold,qty:trim(qty),priority:Number(priority),status:'Chờ sản xuất',source:'Tạo thủ công'+(note?' · '+note:''),unit:MAT[item].unit==='m'?'mm':'pcs'});log(m.history,'Tạo MO HTJ',m.qty+' '+m.unit);s.mos.push(m);return m}
 function woStatus(w){const mos=s.mos.filter(m=>m.wo_id===w.id);if(mos.length&&mos.every(m=>m.status==='Đã hủy'))return 'Đã hủy';if(mos.length&&mos.every(m=>['Hoàn thành','Đã hủy'].includes(m.status)))return 'Hoàn thành';if(mos.some(m=>m.status==='Đang sản xuất'||m.status==='Hoàn thành'))return 'Đang sản xuất';return 'Đã duyệt'} // [S222]

 /* ---------- Lệnh cấp vàng [S046][S047][S041] ---------- */
 function castingCreate({casting_date,gold,mo_ids,note}){deny('castingEdit');if(!casting_date)fail('Chọn Casting Date.');const mos=(mo_ids||[]).map(moOf);if(!mos.length)fail('Chọn ít nhất 1 MO Sales Order.');
  if(mos.some(m=>m.type!=='SO'||m.status==='Đã hủy'))fail('Chỉ gom MO Sales Order chưa hủy.');if(new Set(mos.map(m=>m.gold)).size>1||mos[0].gold!==gold)fail('Các MO trong cây thông phải cùng tuổi vàng '+gold+'.');
  const used=mos.filter(m=>s.casting.some(c=>c.status!=='Đã hủy'&&c.mo_ids.includes(m.id)));if(used.length)fail('MO đã thuộc Casting Order khác: '+used.map(m=>m.id).join(', ')+'.');
  const c={id:id('CO-2612',3),casting_date,gold,mo_ids:mos.map(m=>m.id),qty:trim(sum(mos.map(m=>m.qty))),wax_weight:null,gold_weight:null,status:'Chờ lên kế hoạch',created_by:ROLES[role].user,created_at:TODAY+'T'+clock(),note:note||'',history:[]};log(c.history,'Tạo Casting Order',c.mo_ids.join(', '));s.casting.unshift(c);return c}
 function castingUpdate(cid,values){deny('castingEdit');const c=s.casting.find(x=>x.id===cid);if(!['Chờ lên kế hoạch','Chờ đúc'].includes(c.status))fail('Chỉ chỉnh sửa Casting Order trước khi cấp vàng.');for(const k of ['casting_date','wax_weight','gold_weight','note'])if(values[k]!==undefined)c[k]=values[k]===''?null:values[k];log(c.history,'Chỉnh sửa','');return c}
 function castingSend(ids){deny('castingAct');for(const x of ids){const c=s.casting.find(y=>y.id===x);if(c.status!=='Chờ lên kế hoạch'||!c.wax_weight)fail(c.id+': chỉ gửi khi Chờ lên kế hoạch và đã nhập TL sáp.');c.status='Chờ đúc';log(c.history,'Gửi Chờ đúc','')}}
 function castingCancel(cid,reason){deny('castingAct');const c=s.casting.find(x=>x.id===cid);if(!['Chờ lên kế hoạch','Chờ đúc'].includes(c.status))fail('Không hủy Casting Order đã cấp vàng hoặc đang đúc.');if(!String(reason||'').trim())fail('Nhập lý do hủy.');c.status='Đã hủy';log(c.history,'Hủy',reason);return c}
 function mfUpdate(fid,values){deny('mf');const f=s.mf.find(x=>x.id===fid);if(f.send==='Đã gửi'&&values.priority!==undefined)fail('MF Temp đã gửi chờ đúc.');Object.assign(f,values);log(f.history,'Chỉnh sửa','');return f}
 function mfCancel(fid,reason){deny('mf');const f=s.mf.find(x=>x.id===fid);if(f.issue==='Đã cấp'||f.cast==='Đã hủy')fail('Không hủy MF Temp đã cấp vàng hoặc đã hủy.');if(!String(reason||'').trim())fail('Nhập lý do hủy.');f.cast='Đã hủy';log(f.history,'Hủy',reason);return f}

 /* ---------- Configuration (EPIC 6/7) [S118][S120][S123][S125][S126] ---------- */
 const CFG_KEYS={orderTypes:'prefix',decomposition:'id',reserve:'code',variables:'code',formulas:'code'};
 function cfgList(kind){return s.config[kind].map(r=>({...r}))}
 function validateFormula(expr){const tokens=String(expr||'').match(/[A-Z_][A-Z0-9_]*|\d+(?:\.\d+)?|[()+\-*/]|\S/g)||[];if(!tokens.length)return 'Nhập công thức.';const vars=new Set(s.config.variables.filter(v=>v.active).map(v=>v.code));let depth=0,prev='op';
  for(const t of tokens){if(/^[A-Z_]/.test(t)){if(!vars.has(t))return 'Biến '+t+' không tồn tại hoặc đã vô hiệu.';if(prev==='val')return 'Thiếu phép toán trước '+t+'.';prev='val'}else if(/^\d/.test(t)){if(prev==='val')return 'Thiếu phép toán trước '+t+'.';prev='val'}else if(t==='('){depth++;prev='op'}else if(t===')'){depth--;if(depth<0||prev!=='val')return 'Ngoặc không hợp lệ.'}else if('+-*/'.includes(t)){if(prev!=='val')return 'Phép toán '+t+' đặt sai vị trí.';prev='op'}else return 'Ký tự không hợp lệ: '+t}
  return depth!==0||prev!=='val'?'Công thức chưa hoàn chỉnh.':null}
 function cfgSave(kind,values,existingId){deny('config');const list=s.config[kind],key=CFG_KEYS[kind];const code=String(values[key]??existingId??'').trim();
  if(!code)fail('Nhập mã.');if(list.some(r=>r[key]===code&&r.id!==existingId))fail('Mã '+code+' đã tồn tại.',{field:key});
  if(kind==='formulas'){const e=validateFormula(values.expr);if(e)fail(e,{field:'expr'})}
  if(kind==='decomposition'&&values.max_qty!=null&&values.max_qty!==''&&!pos(values.max_qty))fail('Số lượng tối đa phải lớn hơn 0.',{field:'max_qty'});
  if(kind==='reserve'&&values.reserve!=null&&(cmp(values.reserve,0)<0||cmp(values.reserve,1)>0))fail('Tỷ lệ dự phòng trong khoảng 0–100%.',{field:'reserve'});
  let r=existingId&&list.find(x=>x.id===existingId);if(r){Object.assign(r,values);log(r.history,'Chỉnh sửa',Object.keys(values).join(', '))}else{r={active:true,history:[],...values,id:code,[key]:code};log(r.history,'Tạo mới','');list.push(r)}return {...r}}
 function cfgInUse(kind,rid){if(kind==='orderTypes')return s.orders.some(o=>o.type===rid)||s.mos.some(m=>m.type===rid);if(kind==='variables')return s.config.formulas.some(f=>f.active&&new RegExp('\\b'+rid+'\\b').test(f.expr));return false}
 function cfgToggle(kind,rid,active){deny('config');const r=s.config[kind].find(x=>x.id===rid);if(!active&&kind==='variables'&&cfgInUse(kind,rid))fail('Biến '+rid+' đang được dùng trong công thức đang kích hoạt.');r.active=active;log(r.history,active?'Kích hoạt':'Vô hiệu','');return r}
 function cfgDelete(kind,rid){deny('config');if(cfgInUse(kind,rid))fail(rid+' đang được tham chiếu, không thể xóa. Vô hiệu thay vì xóa.');s.config[kind]=s.config[kind].filter(x=>x.id!==rid)}
 function setReserveOverride(code,rate){deny('mrp');if(rate==null)delete s.reserveOverride[code];else{if(cmp(rate,0)<0||cmp(rate,1)>0)fail('Tỷ lệ dự phòng trong khoảng 0–100%.');s.reserveOverride[code]=String(rate)}}

 reset();
 return Object.freeze({ROLES,TODAY,ITEMS,MAT,WC,TEAMS,WAX_LINES,CANCEL_REASONS,REJECT_REASONS,TYPE_NAME,
  get role(){return role},setRole(r){if(!ROLES[r])return;role=r;try{localStorage.setItem(ROLE_KEY,r)}catch{}},can,me,reset,failNext(kind){failNext=kind},
  toggle:()=>clone(s.toggle),demand,demandLines,order:oid=>{const o=order(oid);return o?demand().find(x=>x.id===oid):null},orderLines:oid=>order(oid)?.lines.map(l=>({...l,item_name:ITEMS[l.item]?.name||'',cast:Boolean(ITEMS[l.item]?.cast),planned:plannedQty(oid,l.id),remaining:remaining(oid,l.id)}))||[],
  editRequests:()=>s.edit_requests.map(r=>({...r})),setOrderPriority,reviewRework,handleRequest,
  plannedOrders,plannedOrder:pid=>{const p=s.pos.find(x=>x.id===pid);return p?poView(p):null},workspaceDrafts:()=>s.ws.drafts.map(x=>s.pos.find(p=>p.id===x)).filter(p=>p&&p.status==='Nháp'&&!p.mps_id).map(poView),
  unassignedDrafts:()=>s.pos.filter(p=>p.status==='Nháp'&&!p.mps_id).map(poView),addToWorkspace(ids){for(const x of ids)if(!s.ws.drafts.includes(x))s.ws.drafts.push(x)},removeFromWorkspace(ids){s.ws.drafts=s.ws.drafts.filter(x=>!ids.includes(x))},
  validateLines,createPlannedOrders,updatePlannedOrder,cancelPlannedOrders,setPriority,
  mpsList,mps:mid=>{const m=s.mps.find(x=>x.id===mid);return m?mpsView(m):null},createMps,updateMps,addToMps,movePo,removeFromMps,deleteMps,submitMps,approveMps,rejectMps,mpsToDraft,retryReserve,
  mrp,crp,scopeOf,stockOf,reserved:code=>s.reserved[code]||'0',setReserveOverride,lineCapacity,
  moList,mo:x=>moList().find(m=>m.id===x)||null,updateLine,splitMo,requestCancel,reviewCancel,createHtj,dependencies:x=>dependencies(moOf(x)),
  waxPos:()=>s.wax.pos.map(p=>({...p,status:p.status,mo_id:moWaxOf(p)?.id||null,sd_id:s.wax.sds.find(d=>d.po_id===p.id)?.id||null})),waxOrders:()=>s.wax.wos.map(w=>({...w,status:woStatus(w),mo_count:s.mos.filter(m=>m.wo_id===w.id).length,total_qty:trim(sum(s.mos.filter(m=>m.wo_id===w.id).map(m=>m.qty))),line_name:WAX_LINES.find(l=>l.id===w.line)?.name||w.line})),
  sds:()=>s.wax.sds.map(d=>({...d})),retryAuto,planWaxManual,openWaxSpace,waxSpace,waxSpaceCreatePos,waxSpaceLines,waxSpaceCalc,waxSpaceCommit,allocate,setToggle,simulateApprovedSO,
  mfTemps:()=>s.mf.map(f=>({...f,mo_count:f.mo_ids.length})),mfUpdate,mfCancel,castings:()=>s.casting.map(c=>({...c,mo_count:c.mo_ids.length})),castingCreate,castingUpdate,castingSend,castingCancel,
  cfgList,cfgSave,cfgToggle,cfgDelete,validateFormula,
  boms:()=>Object.entries(ITEMS).flatMap(([item,it])=>it.bom.map((b,i)=>({id:item+'-'+i,item,item_name:it.name,code:b.code,name:MAT[b.code].name,group:MAT[b.code].group,qty:b.qty||null,strands:b.strands||null,len:b.len||null,unit:MAT[b.code].unit}))),
  routings:()=>Object.entries(ITEMS).flatMap(([item,it])=>it.routing.map((r,i)=>({id:item+'-'+i,item,item_name:it.name,step:i+1,wc:r.wc,wc_name:WC[r.wc].name,area:WC[r.wc].area,std:r.std,level:r.level}))),
  stockSnapshot:()=>Object.fromEntries(Object.keys(STOCK).map(c=>[c,{on_hand:onHand(c),reserved:s.reserved[c]||'0'}])),
  calc:{add,sub,mul,sum,cmp,trim}});
})();
