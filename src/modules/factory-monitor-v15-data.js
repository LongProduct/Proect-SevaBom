/* Layout Nhà máy V1.5 — deterministic, page-owned demo dataset (no live API, no Production data).
   Same schema as SEVAGO_FACTORY_DEMO (parent-relative coordinates: Seat → WC → Line/Unit → Unit → Site),
   denser for review: Site 01 has 4 Xưởng, 2–3 Line each, 2–3 WC per Line, 128 Seat; Site 02 is a small layout
   with one unconfigured Xưởng; Site 03 has no Layout. Bag “cần cân” and Seat warnings are SIMULATED demo flags
   (no business rule derives them). The legacy V1 fixture (factory-monitor-data.js) is untouched. */
window.SEVAGO_FACTORY_DEMO_V15=()=>{
 const SEAT={w:208,h:132,gap:8},WC_HEAD=36,WC_PAD=8,LINE_HEAD=44,LINE_PAD=12,UNIT_HEAD=48,UNIT_PAD=16,GAP=16;
 const sites=[{id:'site-1',code:'SITE-01',name:'Nhà máy demo 01'},{id:'site-2',code:'SITE-02',name:'Nhà máy demo 02'},{id:'site-empty',code:'SITE-03',name:'Nhà máy demo 03 · chưa cấu hình'}];
 const units=[],lines=[],workcenters=[],seats=[],workers=[],machines=[],bags=[];
 // Unit → Line → WC plan: [wcName, mode, seatCount]. M = HUMAN_MACHINE, H = HUMAN_ONLY.
 const H='HUMAN_ONLY',M='HUMAN_MACHINE';
 const PLAN=[
  {site:'site-1',code:'UNIT-11',name:'Xưởng Chế tác',col:0,row:0,lines:[
   {code:'LINE-11',name:'Line 11 · Chế tác nhẫn',wcs:[['Thao tác thủ công',H,6],['Gia công máy',M,6],['Gắn đá',H,4]]},
   {code:'LINE-12',name:'Line 12 · Chế tác dây chuyền',wcs:[['Thao tác thủ công',H,6],['Hàn laser',M,4],['Gắn đá',H,4]]}]},
  {site:'site-1',code:'UNIT-12',name:'Xưởng Hoàn thiện',col:1,row:0,lines:[
   {code:'LINE-21',name:'Line 21 · Hoàn thiện nhẫn cưới',wcs:[['Nguội & làm sạch',H,6],['Đánh bóng máy',M,6]]},
   {code:'LINE-22',name:'Line 22 · Hoàn thiện bông tai',wcs:[['Nguội & làm sạch',H,6],['Đánh bóng máy',M,4],['Khắc laser',M,4]]},
   {code:'LINE-23',name:'Line 23 · Hoàn thiện mặt dây',wcs:[['Nguội & làm sạch',H,6],['Đánh bóng máy',M,4]]}]},
  {site:'site-1',code:'UNIT-13',name:'Xưởng Xi mạ & Đánh bóng',col:0,row:1,lines:[
   {code:'LINE-31',name:'Line 31 · Xi mạ vàng',wcs:[['Chuẩn bị bề mặt',H,6],['Bể xi mạ',M,6],['Sấy & kiểm',H,4]]},
   {code:'LINE-32',name:'Line 32 · Xi mạ rhodium',wcs:[['Chuẩn bị bề mặt',H,6],['Bể xi mạ',M,4]]},
   {code:'LINE-33',name:'Line 33 · Đánh bóng tinh',wcs:[['Đánh bóng tay',H,6],['Đánh bóng máy',M,6]]}]},
  {site:'site-1',code:'UNIT-14',name:'Xưởng Kiểm tra chất lượng',col:1,row:1,lines:[
   {code:'LINE-41',name:'Line 41 · Kiểm tra thành phẩm',wcs:[['Kiểm ngoại quan',H,6],['Đo & cân kiểm',M,6]]}],
   outside:[['WC-140','Khu chờ QC tạm',H,4],['WC-149-KIEMTRA-DACBIET-KHACH-VIP','Kiểm tra đặc biệt đơn khách hàng VIP (ca đêm)',H,2]]},
  {site:'site-2',code:'UNIT-21',name:'Xưởng Lắp ráp',col:0,row:0,lines:[{code:'LINE-51',name:'Line 51 · Lắp ráp mẫu',wcs:[['Lắp ráp',H,4],['Kiểm tra nhanh',M,4]]}]},
  {site:'site-2',code:'UNIT-22',name:'Xưởng mới · chưa cấu hình Layout',col:1,row:0,lines:[]}
 ];
 const FAMILY=['Lê','Nguyễn','Trần','Phạm','Hoàng','Võ','Đặng','Bùi','Đỗ','Huỳnh','Ngô','Dương'],MID=['Thị','Văn','Ngọc','Minh','Thanh','Quốc','Hoài','Gia'],GIVEN=['An','Bình','Châu','Dũng','Giang','Hà','Hạnh','Khoa','Lan','Linh','Long','Mai','Nam','Nhung','Phúc','Quân','Sơn','Tâm','Thảo','Trang','Tú','Vy','Yến','Hải','Hưng'];
 const MACHINE={'Gia công máy':'Máy CNC mini','Hàn laser':'Máy hàn laser','Đánh bóng máy':'Máy đánh bóng','Khắc laser':'Máy khắc laser','Bể xi mạ':'Bể xi mạ điện phân','Đo & cân kiểm':'Cân phân tích','Kiểm tra nhanh':'Máy soi kiểm'};
 const PRODUCTS=['Nhẫn cưới vàng 18K','Dây chuyền bạc Ý','Bông tai kim cương lab','Mặt dây chuyền ngọc trai','Lắc tay vàng trắng','Nhẫn nữ đính đá CZ','Vòng cổ vàng hồng'];
 // Status mix per Seat (index-driven, deterministic). null = no Bag at Seat; 'MIX' = two parent Bags with different statuses.
 const MIX=['ON','ON','SETUP','IN','ON','OFF',null,'ON','OUT','IN','ON','PAUSE','SETUP','ON','MIX','PENDING','ON','OFF','PLUGIN','IN',null,'ON','SETUP','ON'];
 const ALERTS=[{code:'OVERTIME',label:'Vượt thời gian định mức (giả lập)'},{code:'MACHINE_FAULT',label:'Máy báo lỗi (giả lập)'},{code:'WEIGH_OVERDUE',label:'Bag chờ cân quá lâu (giả lập)'}];
 const pad=(n,l)=>String(n).padStart(l,'0'),time=m=>`${pad(Math.floor(m/60),2)}:${pad(m%60,2)}:00`;
 let seq=0,bagSeq=0,mcSeq=0,nvSeq=0;
 const person=i=>`${FAMILY[i%FAMILY.length]} ${MID[(i*3)%MID.length]} ${GIVEN[(i*7)%GIVEN.length]}`;
 const seatsWide=n=>n>=6?3:2,wcSize=n=>{const c=seatsWide(n),r=Math.ceil(n/c);return {w:c*SEAT.w+(c-1)*SEAT.gap+WC_PAD*2,h:WC_HEAD+r*SEAT.h+(r-1)*SEAT.gap+WC_PAD};};
 function buildWC({site,unit,line,code,name,mode,count,x,y,parent}){
  const size=wcSize(count),wc={id:'wc-'+code.toLowerCase(),siteId:site,unitId:unit.id,lineId:line?.id||null,code,name,executionMode:mode,parent_type:line?'LINE':'UNIT',parent_id:line?.id||unit.id,x,y,w:size.w,h:size.h};workcenters.push(wc);
  const cols=seatsWide(count);
  for(let n=0;n<count;n++){const i=seq++,id=`seat-${code.toLowerCase()}-${n+1}`;
   const seat={id,siteId:site,unitId:unit.id,lineId:wc.lineId,wcId:wc.id,code:`${code}_S${pad(n+1,2)}`,name:`Vị trí ${n+1} · ${name}`,executionMode:mode,configurationStatus:'ACTIVE',
    x:WC_PAD+(n%cols)*(SEAT.w+SEAT.gap),y:WC_HEAD+Math.floor(n/cols)*(SEAT.h+SEAT.gap),w:SEAT.w,h:SEAT.h,workerId:null,machineId:null,alerts:[],createdAt:'2026-11-01',createdBy:'Quản trị demo',modifiedAt:'2026-12-20',modifiedBy:'Quản trị demo'};
   const status=MIX[i%MIX.length],noWorker=i%11===7||(status==null&&i%2===0),noMachine=mode===M&&i%9===4;
   if(!noWorker){const k=nvSeq++,w={id:`worker-${id}`,siteId:site,unitId:unit.id,lineId:wc.lineId,wcId:wc.id,seatId:id,code:`NV${pad(10021+k*7,5)}`,name:person(k),resourceStatus:i%13===5?'AVAILABLE':'BUSY',waitingDispatch:i%13===5,idleSince:i%13===5?`2026-12-30T0${7+(k%3)}:${pad((k*7)%60,2)}:00`:null,grade:'Bậc '+(k%4+2),absent:false};workers.push(w);seat.workerId=w.id;}
   if(mode===M&&!noMachine){const k=mcSeq++,m={id:`machine-${id}`,siteId:site,unitId:unit.id,lineId:wc.lineId,wcId:wc.id,seatId:id,code:`MC-${pad(101+k,3)}`,name:MACHINE[name]||'Máy gia công',resourceStatus:i%13===5?'AVAILABLE':'BUSY',waitingDispatch:i%13===5,idleSince:i%13===5?`2026-12-30T08:${pad((k*11)%60,2)}:00`:null,assetStatus:'ACTIVE',group:MACHINE[name]||'Gia công',hoursLabel:'Chưa có dữ liệu'};machines.push(m);seat.machineId=m.id;}
   const mo=`MO-2612${pad(31+(i%9),3)}`,product=PRODUCTS[i%PRODUCTS.length];
   const addBag=(st,extra={})=>{const b=bagSeq++,bag={id:`bag-${id}-${b}`,seatId:id,parentId:null,code:`BAG-26${pad(4100+b,5)}`,mo,product,group:'Trang sức demo',type:'Bag mẹ',status:st,quantity:4+(b*5)%17,elapsed:time(6+(b*13)%95),onSetup:time(4+(b%9)),pause:st==='PAUSE'?time(3+(b%5)):'00:00:00',pending:st==='PENDING'?time(5+(b%7)):'00:00:00',needsWeighing:false,...extra};bags.push(bag);return bag;};
   if(status&&!(noWorker&&mode===H)){
    const sts=status==='MIX'?['ON','SETUP']:[status];
    sts.forEach((st,k)=>{const bag=addBag(st,{needsWeighing:(i%7===3&&k===0)||(st==='OUT'&&i%2===0)});if(i%6===1&&k===0){bags.push({...bag,id:bag.id+'-c1',parentId:bag.id,code:bag.code+'-C1',type:'Bag con',quantity:2,needsWeighing:false});}});
    if(i%10===2)addBag(sts[0]);}
   // Simulated warnings (demo only) on a few Seats; never derived from status or Bag count.
   if(i%17===4)seat.alerts.push(ALERTS[0]);if(mode===M&&seat.machineId&&i%19===9)seat.alerts.push(ALERTS[1]);if(i%23===12)seat.alerts.push(ALERTS[2]);
   seats.push(seat);}
  return wc;}
 const unitCursor={};
 for(const u of PLAN){
  const unit={id:'u-'+u.code.toLowerCase(),siteId:u.site,code:u.code,name:u.name,x:0,y:0,w:0,h:0};units.push(unit);
  let y=UNIT_HEAD,maxW=0;
  for(const l of u.lines){const line={id:'line-'+l.code.toLowerCase(),unitId:unit.id,siteId:u.site,code:l.code,name:l.name,x:UNIT_PAD,y,w:0,h:0};lines.push(line);
   let x=LINE_PAD,maxH=0;l.wcs.forEach(([name,mode,count],k)=>{const wc=buildWC({site:u.site,unit,line,code:`WC-${l.code.slice(5)}${k+1}`,name,mode,count,x,y:LINE_HEAD,parent:line});x+=wc.w+GAP;maxH=Math.max(maxH,wc.h);});
   line.w=x-GAP+LINE_PAD;line.h=LINE_HEAD+maxH+LINE_PAD;y+=line.h+GAP;maxW=Math.max(maxW,line.w);}
  if(u.outside){let x=UNIT_PAD,maxH=0;for(const [code,name,mode,count]of u.outside){const wc=buildWC({site:u.site,unit,line:null,code,name,mode,count,x,y});x+=wc.w+GAP;maxH=Math.max(maxH,wc.h);}maxW=Math.max(maxW,x-GAP-UNIT_PAD);y+=maxH+GAP;}
  unit.w=Math.max(maxW+UNIT_PAD*2,u.lines.length?0:560);unit.h=Math.max(y-GAP+UNIT_PAD,u.lines.length?0:320);unitCursor[unit.id]=u;}
 // Xưởng are laid out on a 2-column site grid with 48px aisles (physical-like demo coordinates; renderer never re-packs them).
 for(const site of sites){const list=units.filter(u=>u.siteId===site.id);const colW=[0,1].map(c=>Math.max(0,...list.filter(u=>unitCursor[u.id].col===c).map(u=>u.w))),rowH=[0,1].map(r=>Math.max(0,...list.filter(u=>unitCursor[u.id].row===r).map(u=>u.h)));
  for(const u of list){const p=unitCursor[u.id];u.x=p.col?colW[0]+48:0;u.y=p.row?rowH[0]+48:0;}}
 // Unassigned resources per Xưởng (V1 resource lists: AVAILABLE + waiting for dispatch, no Seat).
 for(const u of units.filter(u=>unitCursor[u.id].lines.length)){const k=nvSeq++;workers.push({id:`unassigned-worker-${u.id}`,siteId:u.siteId,unitId:u.id,lineId:null,wcId:null,seatId:null,code:`NV${pad(10021+k*7,5)}`,name:person(k),resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-12-30T07:30:00',grade:'Bậc 2',absent:false});
  machines.push({id:`unassigned-machine-${u.id}`,siteId:u.siteId,unitId:u.id,lineId:null,wcId:null,seatId:null,code:`MC-${pad(101+mcSeq++,3)}`,name:'Máy dự phòng',resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-12-30T07:45:00',assetStatus:'ACTIVE',group:'Dự phòng',hoursLabel:'Chưa có dữ liệu'});}
 // MC phụ trách (demo): the signed-in demo user owns two Lines so “Line của tôi” can be located quickly.
 const me={employeeId:'NV10014',fullName:'Trần Minh Khoa'};
 for(const l of lines)l.owner=['LINE-12','LINE-22'].includes(l.code)?me:{employeeId:`NV${pad(10100+lines.indexOf(l),5)}`,fullName:person(lines.indexOf(l)+40)};
 return {schemaVersion:1,coordinateMode:'parent-relative',currentUser:me,sites,units,lines,workcenters,seats,workers,machines,bags};
};
