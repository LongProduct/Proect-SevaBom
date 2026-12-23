/* Deterministic, page-owned Layout JSON and runtime fixtures. No live API. */
window.SEVAGO_FACTORY_DEMO=(options={})=>{
 const sites=[{id:'site-1',code:'SITE-01',name:'Nhà máy demo 01'},{id:'site-2',code:'SITE-02',name:'Nhà máy demo 02'},{id:'site-empty',code:'SITE-03',name:'Nhà máy demo trống'}];
 const units=[],lines=[],workcenters=[],seats=[],workers=[],machines=[],bags=[];const states=['IN','SETUP','ON','OFF','OUT','PAUSE','PLUGIN','PENDING'];
 for(let s=1;s<=2;s++)for(let u=0;u<3;u++){
  const unitId=`u-${s}-${u}`,siteId=`site-${s}`,unit={id:unitId,siteId,code:`UNIT-${s}${u+1}`,name:['Chế tác','Hoàn thiện','Kiểm tra chất lượng'][u],x:u*780,y:0,w:750,h:590};units.push(unit);
  const line=u<2?{id:`line-${s}-${u}`,unitId,siteId,code:`LINE-${s}${u+1}`,name:`Dây chuyền demo ${u+1}`,x:unit.x+20,y:55,w:710,h:510}:null;if(line)lines.push(line);
  for(let w=0;w<2;w++){
   const wc={id:`wc-${s}-${u}-${w}`,unitId,siteId,lineId:line?.id||null,code:`WC-${s}${u+1}${w+1}`,name:w?'Gia công máy':'Thao tác thủ công',executionMode:w?'HUMAN_MACHINE':'HUMAN_ONLY',parent_type:line?'LINE':'UNIT',parent_id:line?.id||unitId,x:unit.x+35,y:90+w*240,w:680,h:215};workcenters.push(wc);
   for(let n=0;n<6;n++){
    const number=u*12+w*6+n,seat={id:`seat-${s}-${u}-${w}-${n}`,siteId,unitId,lineId:wc.lineId,wcId:wc.id,code:`${wc.code}_S${String(n+1).padStart(2,'0')}`,name:`Vị trí demo ${n+1}`,executionMode:wc.executionMode,configurationStatus:'ACTIVE',x:wc.x+15+(n%3)*220,y:wc.y+45+Math.floor(n/3)*78,w:210,h:68,workerId:null,machineId:null,createdAt:'2026-11-01',createdBy:'Quản trị demo',modifiedAt:'2026-11-20',modifiedBy:'Quản trị demo'};
    if(n!==5&&(!w||(n<4&&states[(u*2+n+w)%states.length]!=='OUT'))){const worker={id:`worker-${s}-${number}`,siteId,unitId,lineId:wc.lineId,wcId:wc.id,seatId:seat.id,code:`NV-${s}${String(number+1).padStart(4,'0')}`,name:`Nhân sự Demo ${s}-${number+1}`,resourceStatus:n===4?'AVAILABLE':'BUSY',waitingDispatch:n===4,idleSince:n===4?'2026-11-30T08:00:00':null,grade:'Bậc demo '+(n%3+1),absent:false};workers.push(worker);seat.workerId=worker.id;}
    if(w&&n!==5){const machine={id:`machine-${s}-${number}`,siteId,unitId,lineId:wc.lineId,wcId:wc.id,seatId:seat.id,code:`MC-${s}${String(number+1).padStart(3,'0')}`,name:`Máy gia công demo ${number+1}`,resourceStatus:n===4?'AVAILABLE':'BUSY',waitingDispatch:n===4,idleSince:n===4?'2026-11-30T08:30:00':null,assetStatus:'ACTIVE',group:'Gia công demo',hoursLabel:'Chưa có dữ liệu'};machines.push(machine);seat.machineId=machine.id;}
    if(n<4){const runtime=w?states[(u*2+n+w)%states.length]:['IN','ON','OFF','OUT'][n%4];bags.push({id:`bag-${seat.id}`,seatId:seat.id,parentId:null,code:`DEMO-BAG-${s}${String(number+1).padStart(4,'0')}`,mo:`MO-${s}${String(u+1).padStart(3,'0')}`,product:'Sản phẩm demo '+(n+1),group:'Nhóm demo',type:'Bag mẹ',status:runtime,quantity:10+n*3,elapsed:'00:'+String(12+n*7).padStart(2,'0')+':00',onSetup:'00:12:00',pause:'00:00:00',pending:'00:00:00'});if(n===1)bags.push({id:`child-${seat.id}`,seatId:seat.id,parentId:`bag-${seat.id}`,code:`DEMO-CHILD-${s}-${number+1}`,mo:`MO-${s}${String(u+1).padStart(3,'0')}`,product:'Sản phẩm demo '+(n+1),group:'Nhóm demo',type:'Bag con',status:runtime,quantity:3,elapsed:'00:19:00',onSetup:'00:12:00',pause:'00:00:00',pending:'00:00:00'});}
    seats.push(seat);
   }
  }
  workers.push({id:`unassigned-worker-${unitId}`,siteId,unitId,lineId:null,wcId:null,seatId:null,code:`NV-NEW-${s}${u}`,name:`Nhân sự Demo chưa gán ${s}-${u+1}`,resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-11-30T07:30:00',grade:'Chưa có dữ liệu',absent:false});
  machines.push({id:`unassigned-machine-${unitId}`,siteId,unitId,lineId:null,wcId:null,seatId:null,code:`MC-NEW-${s}${u}`,name:`Máy Demo chưa gán ${s}-${u+1}`,resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-11-30T07:45:00',assetStatus:'ACTIVE',group:'Demo',hoursLabel:'Chưa có dữ liệu'});
 }
 // Layout Nhà máy V1.5 review fixtures (options.extended): empty Unit, Seat with several parent Bags,
 // long codes/names in an outside-Line WC, an unassigned Seat. The legacy V1 fixture is unchanged without it.
 if(options.extended){
  units.push({id:'u-1-empty',siteId:'site-1',code:'UNIT-14',name:'Xưởng mới · chưa cấu hình Layout',x:2340,y:0,w:400,h:590});
  const host=units.find(u=>u.id==='u-1-2'),wc={id:'wc-1-2-long',unitId:host.id,siteId:'site-1',lineId:null,code:'WC-133-DANHBONG-XIMA-KHU-B-CA-DEM',name:'Đánh bóng & xi mạ hoàn thiện sản phẩm cao cấp khu B (ca đêm)',executionMode:'HUMAN_ONLY',parent_type:'UNIT',parent_id:host.id,x:host.x+35,y:90+2*240,w:680,h:120};workcenters.push(wc);
  [['S01','Vị trí đánh bóng tay khách hàng VIP số 01'],['S02','Vị trí dự phòng chưa gán nhân sự']].forEach(([code,name],n)=>{const seat={id:`seat-1-2-long-${n}`,siteId:'site-1',unitId:host.id,lineId:null,wcId:wc.id,code:`${wc.code}_${code}`,name,executionMode:'HUMAN_ONLY',configurationStatus:'ACTIVE',x:wc.x+15+n*220,y:wc.y+40,w:210,h:68,workerId:null,machineId:null,createdAt:'2026-12-20',createdBy:'Quản trị demo',modifiedAt:'2026-12-22',modifiedBy:'Quản trị demo'};
   if(!n){const worker={id:'worker-1-long',siteId:'site-1',unitId:host.id,lineId:null,wcId:wc.id,seatId:seat.id,code:'NV-10999',name:'Nguyễn Hoàng Bảo Ngọc Minh Thư (Demo tên dài)',resourceStatus:'BUSY',waitingDispatch:false,idleSince:null,grade:'Bậc demo 3',absent:false};workers.push(worker);seat.workerId=worker.id;
    bags.push({id:'bag-seat-1-2-long-0',seatId:seat.id,parentId:null,code:'DEMO-BAG-1-LONG-0001-KHACH-HANG-VIP',mo:'MO-1003',product:'Nhẫn cưới đôi kim cương lab 6ly khắc tên (demo)',group:'Nhóm demo',type:'Bag mẹ',status:'ON',quantity:2,elapsed:'00:41:00',onSetup:'00:12:00',pause:'00:00:00',pending:'00:00:00'});}
   seats.push(seat);});
  const many=seats.find(r=>r.id==='seat-1-0-0-0');['SETUP','PAUSE','ON'].forEach((status,i)=>bags.push({id:`bag-${many.id}-extra-${i}`,seatId:many.id,parentId:null,code:`DEMO-BAG-1EXTRA-${i+1}`,mo:'MO-1001',product:'Sản phẩm demo nhiều Bag '+(i+1),group:'Nhóm demo',type:'Bag mẹ',status,quantity:5+i,elapsed:'00:0'+(5+i)+':00',onSetup:'00:05:00',pause:i===1?'00:03:00':'00:00:00',pending:'00:00:00'}));
 }
 // Persist local coordinates: Seat -> WC; WC -> Line or Unit; Line -> Unit.
 for(const seat of seats){const parent=workcenters.find(r=>r.id===seat.wcId);seat.x-=parent.x;seat.y-=parent.y;}
 for(const wc of workcenters){const parent=wc.parent_type==='LINE'?lines.find(r=>r.id===wc.parent_id):units.find(r=>r.id===wc.parent_id);wc.x-=parent.x;wc.y-=parent.y;}
 for(const line of lines){const parent=units.find(r=>r.id===line.unitId);line.x-=parent.x;line.y-=parent.y;}
 return {schemaVersion:1,coordinateMode:'parent-relative',sites,units,lines,workcenters,seats,workers,machines,bags};
};
