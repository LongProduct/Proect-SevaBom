/* Independent demo data for Layout nhà máy 2. No shared state with factory-monitor-data.js. */
window.SEVAGO_FACTORY_2_DEMO=()=>{
 const sites=[{id:'s2-1',code:'NM-BD',name:'Nhà máy Bình Dương'},{id:'s2-2',code:'NM-DN',name:'Nhà máy Đồng Nai'},{id:'s2-e',code:'NM-LD',name:'Nhà máy Long An (trống)'}];
 const units=[],lines=[],workcenters=[],seats=[],workers=[],machines=[],bags=[];
 const statuses=['IN','SETUP','ON','OFF','OUT','PAUSE','PLUGIN','PENDING'];
 for(let s=1;s<=2;s++)for(let u=0;u<3;u++){
  const uid=`s2-u${s}-${u}`,sid=`s2-${s}`;
  const unit={id:uid,siteId:sid,code:`NM${s}-PX${u+1}`,name:['Kim hoàn','Hoàn thiện','Kiểm tra CL'][u],x:u*820,y:0,w:790,h:590};units.push(unit);
  const line=u<2?{id:`s2-ln${s}-${u}`,unitId:uid,siteId:sid,code:`NM${s}-LINE-${['A','B'][u]}`,name:`Dây chuyền ${['A','B'][u]}`,x:unit.x+20,y:55,w:750,h:510}:null;if(line)lines.push(line);
  for(let w=0;w<2;w++){
   const wcId=`s2-wc${s}-${u}-${w}`,isHM=!!w;
   const wc={id:wcId,unitId:uid,siteId:sid,lineId:line?.id||null,code:`NM${s}-WC${u+1}${w+1}`,name:isHM?'Gia công CNC':'Thủ công chính xác',executionMode:isHM?'HUMAN_MACHINE':'HUMAN_ONLY',parent_type:line?'LINE':'UNIT',parent_id:line?.id||uid,x:unit.x+35,y:90+w*245,w:720,h:220};workcenters.push(wc);
   for(let n=0;n<6;n++){
    const num=u*12+w*6+n;
    const seat={id:`s2-seat${s}-${u}-${w}-${n}`,siteId:sid,unitId:uid,lineId:wc.lineId,wcId:wcId,code:`${wc.code}_S${String(n+1).padStart(2,'0')}`,name:`Vị trí ${n+1}`,executionMode:wc.executionMode,configurationStatus:'ACTIVE',x:wc.x+15+(n%3)*235,y:wc.y+45+Math.floor(n/3)*80,w:225,h:70,workerId:null,machineId:null,createdAt:'2026-10-10',createdBy:'Admin BD',modifiedAt:'2026-11-25',modifiedBy:'Admin BD'};
    if(n!==5&&(!isHM||(n<4&&statuses[(u*2+n+w)%statuses.length]!=='OUT'))){
     const wk={id:`s2-wk${s}-${num}`,siteId:sid,unitId:uid,lineId:wc.lineId,wcId:wcId,seatId:seat.id,code:`NV-BD${s}${String(num+1).padStart(4,'0')}`,name:`Nhân sự BD ${s}-${num+1}`,resourceStatus:n===4?'AVAILABLE':'BUSY',waitingDispatch:n===4,idleSince:n===4?'2026-11-30T08:10:00':null,grade:'Bậc '+(n%4+1),absent:false};workers.push(wk);seat.workerId=wk.id;
    }
    if(isHM&&n!==5){
     const mc={id:`s2-mc${s}-${num}`,siteId:sid,unitId:uid,lineId:wc.lineId,wcId:wcId,seatId:seat.id,code:`CNC-BD${s}${String(num+1).padStart(3,'0')}`,name:`Máy CNC BD ${num+1}`,resourceStatus:n===4?'AVAILABLE':'BUSY',waitingDispatch:n===4,idleSince:n===4?'2026-11-30T08:35:00':null,assetStatus:'ACTIVE',group:'CNC chính xác',hoursLabel:'8.5 h/ngày'};machines.push(mc);seat.machineId=mc.id;
    }
    if(n<4){
     const st=isHM?statuses[(u*2+n+w)%statuses.length]:['IN','ON','OFF','OUT'][n%4];
     bags.push({id:`s2-bag-${seat.id}`,seatId:seat.id,parentId:null,code:`BD-${s}-BAG-${String(num+1).padStart(4,'0')}`,mo:`MO-BD${s}${String(u+1).padStart(3,'0')}`,product:`SP Vàng BD ${n+1}`,group:'Kim cương',type:'Bag mẹ',status:st,quantity:6+n*5,elapsed:`0${1+n}:${String(8+n*7).padStart(2,'0')}:00`,onSetup:'00:10:00',pause:'00:00:00',pending:'00:00:00'});
     if(n===2)bags.push({id:`s2-child-${seat.id}`,seatId:seat.id,parentId:`s2-bag-${seat.id}`,code:`BD-${s}-CHILD-${num+1}`,mo:`MO-BD${s}${String(u+1).padStart(3,'0')}`,product:`SP Vàng BD ${n+1}`,group:'Kim cương',type:'Bag con',status:st,quantity:4,elapsed:'00:25:00',onSetup:'00:10:00',pause:'00:00:00',pending:'00:00:00'});
    }
    seats.push(seat);
   }
  }
  workers.push({id:`s2-wu-${uid}`,siteId:sid,unitId:uid,lineId:null,wcId:null,seatId:null,code:`NV-BD-FREE${s}${u}`,name:`Nhân sự chưa gán BD ${s}-${u+1}`,resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-11-30T06:50:00',grade:'Chưa xác định',absent:false});
  machines.push({id:`s2-mu-${uid}`,siteId:sid,unitId:uid,lineId:null,wcId:null,seatId:null,code:`CNC-BD-FREE${s}${u}`,name:`Máy chưa gán BD ${s}-${u+1}`,resourceStatus:'AVAILABLE',waitingDispatch:true,idleSince:'2026-11-30T07:15:00',assetStatus:'ACTIVE',group:'CNC chính xác',hoursLabel:'Chưa có dữ liệu'});
 }
 for(const seat of seats){const p=workcenters.find(r=>r.id===seat.wcId);seat.x-=p.x;seat.y-=p.y;}
 for(const wc of workcenters){const p=wc.parent_type==='LINE'?lines.find(r=>r.id===wc.parent_id):units.find(r=>r.id===wc.parent_id);wc.x-=p.x;wc.y-=p.y;}
 for(const line of lines){const p=units.find(r=>r.id===line.unitId);line.x-=p.x;line.y-=p.y;}
 return {schemaVersion:1,coordinateMode:'parent-relative',sites,units,lines,workcenters,seats,workers,machines,bags};
};
