import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PRODUCTION_UNITS,PRODUCTION_LINES,WORKCENTERS,SEATS,WORKERS,MACHINES,FLOORS,FLOOR_LAYOUTS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ACTUAL_FLOOR_ID} from '../src/modules/factory-monitor-2/src/data/actualFloorPlans';
import {builtInLayout,floorFromDocument,validateLayout} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {addMockPosition,syncWorkstationSeats} from '../src/modules/factory-monitor-2/src/data/builderMasterData';
import {workstationSeatPositions} from '../src/modules/factory-monitor-2/src/utils/workstationSeats';
import {createMachineGridObject,updateGridStructure,assignMachineToCells,clearCells,moveCell,duplicateMachineGrid,applyGridUpdates,gridParams,createMachineSeats,migrateMachineGrids,projectMachineGrid,validateMachineGrids,cellRects,toLocal,machineGridDelta,rollbackMachineGrids} from '../src/modules/factory-monitor-2/src/utils/machineGrid';
import {navigationDelta,rollbackNavigation,migrateNavigation,navCollisions,isNavObject,navParams,snapNavObject,navConnected,navPorts,NAV_LIBRARY} from '../src/modules/factory-monitor-2/src/utils/navigation';
import {evaluateWorkerAssignment,evaluateMachineAssignment,evaluateBagTransfer,evaluateBagDispatchTarget,buildInitialDispatchQueue} from '../src/modules/factory-monitor-2/src/utils/dispatchRules';
const data=new Map<string,string>();
Object.assign(globalThis,{localStorage:{getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>data.set(k,v),removeItem:(k:string)=>data.delete(k)}});
const checks:string[]=[];
function check(name:string,fn:()=>void){fn();checks.push(name);console.log('PASS',name);}
check('Unique IDs/codes and complete Seat/WC/Unit hierarchy',()=>{
 for(const [items,code] of [[PRODUCTION_UNITS,'code'],[PRODUCTION_LINES,'code'],[WORKCENTERS,'code'],[SEATS,'code'],[WORKERS,'code'],[MACHINES,'assetCode']] as const){assert.equal(new Set(items.map(x=>x.id)).size,items.length);assert.equal(new Set(items.map(x=>(x as any)[code])).size,items.length);}
 for(const seat of SEATS){const wc=WORKCENTERS.find(w=>w.id===seat.wcId);assert(wc);assert.equal(wc.unitId,seat.unitId);assert.equal(wc.executionMode,seat.executionMode);assert(PRODUCTION_UNITS.some(u=>u.id===seat.unitId));}
});
check('Every production anchor on all three floors maps to valid mock master data',()=>{
 const types=new Set(['LASER_UNIT','POLISHING_MACHINE','CASTING_MACHINE','GENERIC_MACHINE','FURNACE','DRYING_UNIT','ULTRASONIC_UNIT','SPRAY_STATION','MIXING_UNIT','CUTTING_STATION','SINGLE_BENCH','DOUBLE_BENCH','QC_WORKBENCH','PACKING_TABLE']);
 for(const fid of Object.values(ACTUAL_FLOOR_ID)){
  const floor=FLOOR_LAYOUTS[fid];
  for(const o of [...floor.benches,...floor.elements.filter(e=>types.has(e.type))])assert(WORKCENTERS.some(w=>w.id===o.wcId&&w.floorId===fid),`Unmapped: ${o.id}`);
  assert(!floor.elements.some(e=>e.type==='SEAT_SLOT'||e.type==='LINE_AREA'));
  assert(WORKCENTERS.filter(w=>w.floorId===fid).every(w=>SEATS.some(s=>s.wcId===w.id)));
  const doc=builtInLayout(fid);assert.equal(validateLayout(doc),null);
  const round=floorFromDocument(doc);
  for(const key of ['elements','benches'] as const)assert.deepEqual(round[key].map(o=>[o.id,o.x,o.y,o.w,o.h,o.rotation??0]),floor[key].map(o=>[o.id,o.x,o.y,o.w,o.h,o.rotation??0]));
 }
 assert.deepEqual(PRODUCTION_LINES.filter(l=>l.floorId===ACTUAL_FLOOR_ID.L1).map(l=>l.name).sort(),['LINE 1','LINE 2','LINE 3','LINE 4','LINE 5','LINE 6']);
 assert.deepEqual(PRODUCTION_LINES.filter(l=>l.floorId===ACTUAL_FLOOR_ID.L2).map(l=>l.name).sort(),['LINE 10','LINE 11','LINE 12','LINE 13','LINE 14','LINE 8','LINE 9']);
});
check('Resources and Bags have unique custody and matching reverse assignments',()=>{
 const workers=new Set(),machines=new Set(),bags=new Set();
 for(const s of SEATS){
  const wid=s.executionMode==='HUMAN_MACHINE'?s.overlayWorkerId??s.workerId:s.workerId;
  if(wid){assert(!workers.has(wid),`Worker repeated ${wid}`);workers.add(wid);assert.equal(WORKERS.find(w=>w.id===wid)?.assignedSeatId,s.id);}
  if(s.machineId){assert(!machines.has(s.machineId));machines.add(s.machineId);assert.equal(MACHINES.find(m=>m.id===s.machineId)?.assignedSeatId,s.id);}
  for(const b of s.bags){assert(!bags.has(b.id));bags.add(b.id);for(const c of b.childBags){assert(!bags.has(c.id));bags.add(c.id);}}
 }
});
check('Assignment/dispatch guards reject cross scope, active custody, missing and duplicated Bags',()=>{
 const q=buildInitialDispatchQueue();
 for(const fid of Object.values(ACTUAL_FLOOR_ID))assert(q.some(b=>WORKCENTERS.some(w=>w.floorId===fid&&w.unitId===b.unitId&&w.operationName===b.operationName)));
 const seat=SEATS.find(s=>s.executionMode==='HUMAN_ONLY'&&s.workerId&&s.bags.some(b=>b.status==='ON'))!;
 const wc=WORKCENTERS.find(w=>w.id===seat.wcId)!;
 const worker=WORKERS.find(w=>w.unitId!==seat.unitId)!;
 assert(!evaluateWorkerAssignment({seat,wc,worker,allSeats:SEATS}).eligible);
 const replacement=WORKERS.find(w=>w.unitId===seat.unitId&&!w.assignedSeatId&&!w.isAbsentToday)!;
 assert(!evaluateWorkerAssignment({seat:{...seat,bags:seat.bags.map(b=>({...b,status:'IN' as const}))},wc,worker:replacement,allSeats:SEATS}).eligible);
 const hm=SEATS.find(s=>s.executionMode==='HUMAN_MACHINE'&&s.machineId)!;
 assert(!evaluateMachineAssignment({seat,wc,machine:MACHINES.find(m=>m.id===hm.machineId)!,allSeats:SEATS}).eligible);
 assert(!evaluateBagTransfer({fromSeat:seat,toSeat:hm,bagIds:[seat.bags.find(b=>b.status==='ON')!.id],fromWc:wc,toWc:WORKCENTERS.find(w=>w.id===hm.wcId),toWorker:undefined,toMachine:MACHINES.find(m=>m.id===hm.machineId)}).eligible);
 assert(!evaluateBagDispatchTarget({seat,wc,selectedBags:[],worker:WORKERS.find(w=>w.id===seat.workerId),machine:undefined,allSeats:SEATS}).eligible);
});
check('Builder creates independent draft WC/Seats without changing existing master data or coordinates',()=>{
 const doc=builtInLayout(ACTUAL_FLOOR_ID.G),obj=doc.objects.find(o=>o.config?.sourceKind==='element')!;
 const unit=PRODUCTION_UNITS.find(u=>u.id===WORKCENTERS.find(w=>w.floorId===doc.floorId)!.unitId)!;
 const before=SEATS.length;
 const next=addMockPosition(doc,obj,unit,undefined,'HUMAN_ONLY',3);
 assert.equal(SEATS.length,before);assert.equal(next.mockMasterData?.seats.length,3);assert.equal(validateLayout(next),null);
 assert(doc.objects.every(o=>{const n=next.objects.find(x=>x.id===o.id)!;return n.x===o.x&&n.y===o.y&&n.w===o.w&&n.h===o.h;}));
});
check('Workstation V2 Seat sync: positions per side, no duplicates, occupied Seats are never removed',()=>{
 const fid=ACTUAL_FLOOR_ID.G,doc=builtInLayout(fid);const unit=PRODUCTION_UNITS.find(u=>u.id===WORKCENTERS.find(w=>w.floorId===fid)!.unitId)!;
 const bench={id:'qa-bench',typeId:'double-workbench',x:4000,y:4000,w:220,h:90,rotation:0,label:'Bàn QA',layer:'PHYSICAL',zIndex:1,locked:false,hidden:false} as any;
 const pos=(a:number,b:number)=>workstationSeatPositions(bench,{kind:'double',seatsA:a,seatsB:b});
 assert.equal(pos(3,2).filter(p=>p.side==='A').length,3);assert(pos(3,2).filter(p=>p.side==='A').every(p=>p.y>bench.y+bench.h-1));assert(pos(3,2).filter(p=>p.side==='B').every(p=>p.y<bench.y));
 const r90=workstationSeatPositions({...bench,rotation:90},{kind:'single',seatsA:2});assert(r90.every(p=>Math.abs(p.y+22-(bench.y+45))>40||Math.abs(p.x+22-(bench.x+110))>40));
 let d=syncWorkstationSeats({...doc,objects:[...doc.objects,bench]},bench,pos(3,3),{unit,mode:'HUMAN_ONLY'},[],{});
 const ids=()=>(d.objects.find(o=>o.id==='qa-bench')!.config!.workstationSeatIds as string[]);
 assert.equal(ids().length,6);const first=[...ids()];
 d=syncWorkstationSeats(d,d.objects.find(o=>o.id==='qa-bench')!,pos(3,3),{unit,mode:'HUMAN_ONLY'},[],{});
 assert.deepEqual(ids(),first);assert.equal(d.mockMasterData!.seats.length,6);assert.equal(d.mockMasterData!.workcenters.length,1);
 const live=d.mockMasterData!.seats.map(x=>x.id===first[5]?{...x,workerId:WORKERS[0].id}:x);
 assert.throws(()=>syncWorkstationSeats(d,d.objects.find(o=>o.id==='qa-bench')!,pos(3,2),{unit,mode:'HUMAN_ONLY'},live,{}),/Không thể bỏ 1 Seat/);
 d=syncWorkstationSeats(d,d.objects.find(o=>o.id==='qa-bench')!,pos(3,2),{unit,mode:'HUMAN_ONLY'},d.mockMasterData!.seats,{});
 assert.equal(ids().length,5);assert(!d.objects.some(o=>o.id===`seat:${first[5]}`));assert.equal(new Set(d.mockMasterData!.seats.map(x=>x.code)).size,5);
});
check('Machine Grid V3.1: stable Cell ids, independent machine Children, guarded shrink/clear, duplicate without runtime',()=>{
 const fid=ACTUAL_FLOOR_ID.G,doc=builtInLayout(fid);
 let d={...doc,objects:[...doc.objects,createMachineGridObject({id:'qa-grid',x:5200,y:5200,zIndex:9999},{rows:1,cols:4})]};
 const grid=()=>d.objects.find(o=>o.id==='qa-grid')!,cells=()=>gridParams(grid()).cells,kids=()=>d.objects.filter(o=>o.clusterId==='qa-grid');
 const ids0=cells().map(c=>c.id);assert.equal(kids().length,0,'new grid: every Cell empty, no machine type required');
 d=updateGridStructure(d,'qa-grid',{rows:2,cols:5},[]);assert.equal(cells().length,10);assert(ids0.every(id=>cells().some(c=>c.id===id)),'growing keeps existing Cell ids');
 const at=(r:number,c:number)=>cells().find(x=>x.r===r&&x.c===c)!.id;
 d=assignMachineToCells(d,'qa-grid',[0,1,2,3,4].map(c=>at(0,c)),'HTJ_CNC',{w:72,h:75});
 d=assignMachineToCells(d,'qa-grid',[at(1,0)],'LASER_UNIT',{w:128,h:41});
 assert.equal(kids().length,6);assert.equal(new Set(kids().map(k=>k.id)).size,6);
 assert.deepEqual([...new Set(kids().map(k=>(k.config!.source as any).type))].sort(),['HTJ_CNC','LASER_UNIT'],'mixed machine types in one grid');
 const first=kids().find(k=>k.cellId===at(0,0))!;d=assignMachineToCells(d,'qa-grid',[at(0,0)],'POLISHING_MACHINE',{w:72,h:75});
 const replaced=kids().find(k=>k.cellId===at(0,0))!;assert.equal(replaced.id,first.id);assert.equal((replaced.config!.source as any).type,'POLISHING_MACHINE');
 const rects=cellRects(grid(),d.objects);
 for(const k of kids()){const l=toLocal(grid(),k.x+k.w/2,k.y+k.h/2),r=rects.find(c=>c.id===k.cellId)!;assert(l.x>=r.x&&l.x<=r.x+r.w&&l.y>=r.y&&l.y<=r.y+r.h,'machine centred in its Cell');assert(k.w===72&&k.h===75||k.w===128&&k.h===41,'machine keeps its size (no stretch)');}
 // move + rotate the Parent: Children follow, keep relative geometry
 const g0=grid(),before=kids().map(k=>({id:k.id,cx:k.x+k.w/2,cy:k.y+k.h/2}));
 d=applyGridUpdates(d,{...d,objects:d.objects.map(o=>o.id==='qa-grid'?{...o,x:o.x+100}:o)},[{id:'qa-grid',x:g0.x+100}]);
 for(const b of before){const k=kids().find(x=>x.id===b.id)!;assert(Math.abs(k.x+k.w/2-b.cx-100)<1e-6&&Math.abs(k.y+k.h/2-b.cy)<1e-6);}
 d=applyGridUpdates(d,{...d,objects:d.objects.map(o=>o.id==='qa-grid'?{...o,rotation:90}:o)},[{id:'qa-grid',rotation:90}]);
 assert(kids().every(k=>k.rotation===90));const gc={x:grid().x+grid().w/2,y:grid().y+grid().h/2};
 for(const b of before){const k=kids().find(x=>x.id===b.id)!;assert(Math.abs(Math.hypot(k.x+k.w/2-gc.x,k.y+k.h/2-gc.y)-Math.hypot(b.cx+100-gc.x,b.cy-gc.y))<1e-6,'rotation around the cluster centre');}
 // swap keeps identities
 const a=kids().find(k=>k.cellId===at(0,1))!,b=kids().find(k=>k.cellId===at(1,0))!;d=moveCell(d,'qa-grid',at(0,1),at(1,0));
 assert.equal(kids().find(k=>k.id===a.id)!.cellId,at(1,0));assert.equal(kids().find(k=>k.id===b.id)!.cellId,at(0,1));
 // Seat for a machine, then guards
 const wc=WORKCENTERS.find(w=>w.floorId===fid&&w.executionMode==='HUMAN_MACHINE')!;
 d=createMachineSeats(d,'qa-grid',[at(0,4)],{wcId:wc.id},WORKCENTERS,SEATS);
 const mapped=kids().find(k=>k.cellId===at(0,4))!,seatId=(mapped.config!.source as any).seatId;assert(seatId?.startsWith('seat-builder-'));assert.equal((mapped.config!.source as any).wcId,wc.id);
 assert(d.objects.some(o=>o.businessRef?.type==='SEAT'&&o.businessRef.id===seatId));assert.equal(validateLayout(d),null);
 const live=[...SEATS,...d.mockMasterData!.seats.map(x=>x.id===seatId?{...x,workerId:WORKERS[0].id}:x)];
 assert.throws(()=>clearCells(d,'qa-grid',[at(0,4)],live),/Không thể xóa ô/);
 assert.throws(()=>updateGridStructure(d,'qa-grid',{cols:4},live),/Không thể giảm lưới/);
 const shrunk=updateGridStructure(d,'qa-grid',{rows:1},live);assert.equal(shrunk.objects.filter(o=>o.clusterId==='qa-grid').length,5,'removed row: only its unmapped machine drawing goes');
 d=clearCells(d,'qa-grid',[at(0,2)],live);assert.equal(kids().length,5);
 // duplicate: structure + types only
 const dup=duplicateMachineGrid(d,'qa-grid');const dk=dup.layout.objects.filter(o=>o.clusterId===dup.id);
 assert.equal(dk.length,5);assert(dk.every(k=>!(k.config!.source as any).seatId&&!(k.config!.source as any).wcId&&!kids().some(x=>x.id===k.id)));
 assert(gridParams(dup.layout.objects.find(o=>o.id===dup.id)!).cells.every(c=>!cells().some(x=>x.id===c.id)));
 assert.equal(validateMachineGrids(dup.layout),null);assert.equal(validateLayout(dup.layout),null);
});
check('Machine Grid migration (G/L1/L2) preserves coordinates, ids, mapping and Monitor elements; idempotent',()=>{
 const totals:Record<string,number>={};
 for(const [key,fid] of Object.entries(ACTUAL_FLOOR_ID)){
  const doc=builtInLayout(fid),{layout,report}=migrateMachineGrids(doc,SEATS);totals[key]=report.grids;
  for(const o of doc.objects){const m=layout.objects.find(x=>x.id===o.id)!;assert.deepEqual([m.x,m.y,m.w,m.h,m.rotation,(m.config?.source as any)?.seatId,(m.config?.source as any)?.wcId,m.businessRef?.id],[o.x,o.y,o.w,o.h,o.rotation,(o.config?.source as any)?.seatId,(o.config?.source as any)?.wcId,o.businessRef?.id]);}
  const grids=layout.objects.filter(o=>o.typeId==='machine-grid');
  for(const g of grids){const kids=layout.objects.filter(o=>o.clusterId===g.id);assert(kids.length>=3);assert(new Set(kids.map(k=>(k.config!.source as any).type)).size===1);
   const p=projectMachineGrid(layout,g.id);for(const k of kids){const n=p.objects.find(o=>o.id===k.id)!;assert(Math.abs(n.x-k.x)<1e-6&&Math.abs(n.y-k.y)<1e-6,'re-projection without change keeps coordinates');}}
  assert.equal(validateLayout(layout),null);
  const a=floorFromDocument(doc).elements,b=floorFromDocument(layout).elements;
  assert.deepEqual(b.map(e=>[e.id,e.x,e.y,e.w,e.h,e.seatId,e.wcId]),a.map(e=>[e.id,e.x,e.y,e.w,e.h,e.seatId??layout.objects.find(o=>o.id===e.id)?.config?.companionSeatId,e.wcId]),'Monitor geometry and explicit mappings unchanged; persisted companion ownership is projected' );
  assert.equal(migrateMachineGrids(layout,SEATS).report.grids,0,'idempotent');
 }
 assert(totals.G>0,'HTJ / same-type machine rows on G become grids');assert.equal(totals.L1,0);assert(totals.L2>0);
 console.log('   grids per floor',JSON.stringify(totals));
});
check('Navigation Layer V2: PDF arrows → walkways on G/L1/L2 without moving anything, no wall/object crossing, demo marked, idempotent',()=>{
 assert.equal(NAV_LIBRARY.length,8);const per:Record<string,string>={};
 for(const [key,fid] of Object.entries(ACTUAL_FLOOR_ID)){
  const doc=builtInLayout(fid),nav0=doc.objects.filter(o=>(o.config?.source as any)?.type==='DIRECTIONAL_AISLE');
  const m=migrateNavigation(doc),nav=m.objects.filter(isNavObject);
  for(const o of doc.objects){const n=m.objects.find(x=>x.id===o.id)!;assert.deepEqual([n.x,n.y,n.w,n.h,n.rotation,n.businessRef?.id,(n.config?.source as any)?.seatId],[o.x,o.y,o.w,o.h,o.rotation,o.businessRef?.id,(o.config?.source as any)?.seatId],'no table / machine / Seat / room moves');
   assert.equal(n.hidden,nav0.some(a=>a.id===o.id)?true:o.hidden,'only the replaced PDF arrow drawings are hidden');}
  const arrows=nav.filter(o=>navParams(o).kind==='arrow');assert.equal(arrows.length,nav0.length,'one Direction Arrow per PDF arrow');
  assert(arrows.every(o=>navParams(o).source==='pdf'));
  const routes=nav.filter(o=>navParams(o).kind!=='arrow');assert(routes.length>0);assert(routes.every(o=>navParams(o).source==='demo'),'inferred routes are marked demo');
  assert.deepEqual(navCollisions(m),[],'walkways never cross walls, room walls (except doors) or objects');
  assert.equal(JSON.stringify(migrateNavigation(m)),JSON.stringify(m),'idempotent');
  const fl=floorFromDocument(m);assert.equal(fl.navigation!.length,nav.length);assert(!fl.extraObjects!.some(isNavObject),'navigation has its own layer');
  assert.equal(validateLayout(m),null);per[key]=`${routes.length} tuyến/${arrows.length} mũi tên`;
 }
 assert(Object.values(per).every(Boolean));console.log('   navigation',JSON.stringify(per));
});
check('Navigation Layer V2: ports follow rotation; nearby paths snap end-to-end',()=>{
 const doc=builtInLayout(ACTUAL_FLOOR_ID.G);const mk=(id:string,x:number,y:number,rotation=0)=>({id,typeId:'nav-straight-path',x,y,w:200,h:44,rotation,locked:false,hidden:false,zIndex:1,layer:'PHYSICAL' as const,config:{nav:{}}});
 const a=mk('qa-a',100,100),b=mk('qa-b',312,110);let d={...doc,objects:[...doc.objects,a,b]};
 assert.deepEqual(navPorts(a).map(p=>[p.x,p.y]),[[100,122],[300,122]]);
 const r=navPorts(mk('qa-r',100,100,90)).map(p=>[Math.round(p.x),Math.round(p.y)]);assert.deepEqual(r,[[200,22],[200,222]]);
 d=snapNavObject(d,'qa-b');const nb=d.objects.find(o=>o.id==='qa-b')!;assert.deepEqual([nb.x,nb.y],[300,100]);assert.equal(navConnected(d,'qa-b'),1);
 assert.equal(snapNavObject(d,'qa-b'),d,'already connected: unchanged');
});
check('Compact rollback records restore the exact pre-migration documents (Machine Grid, Navigation)',()=>{
 for(const fid of Object.values(ACTUAL_FLOOR_ID)){
  const doc=builtInLayout(fid),g=migrateMachineGrids(doc,SEATS).layout,gd=machineGridDelta(g);
  assert.deepStrictEqual(rollbackMachineGrids(g,gd),doc);assert(JSON.stringify(gd).length<JSON.stringify(doc).length/20,'delta is compact');
  const n=migrateNavigation(g),nd=navigationDelta(n);assert.deepStrictEqual(rollbackNavigation(n,nd),g);
 }
});
check('Unmapped duplicate frames/Seats remain visible geometry without cloning runtime entities',()=>{
 const doc=builtInLayout(ACTUAL_FLOOR_ID.G);
 const original=doc.objects.find(o=>o.businessRef?.type==='WC')!;
 const copy={...original,id:'duplicate-unmapped-frame',businessRef:undefined,x:original.x+20};
 const next={...doc,objects:[...doc.objects,copy]};
 assert.equal(validateLayout(next),null);assert(floorFromDocument(next).extraObjects?.some(o=>o.id===copy.id));
});
const floors=Object.entries(ACTUAL_FLOOR_ID).map(([key,id])=>{
 const wcs=WORKCENTERS.filter(w=>w.floorId===id),ids=new Set(wcs.map(w=>w.id)),seats=SEATS.filter(s=>s.floorId===id),bags=seats.flatMap(s=>s.bags);
 return {floor:key,units:new Set(wcs.map(w=>w.unitId)).size,lines:PRODUCTION_LINES.filter(l=>l.floorId===id).length,workcenters:wcs.length,seats:seats.length,workers:WORKERS.filter(w=>w.assignedWcId&&ids.has(w.assignedWcId)).length,machines:MACHINES.filter(m=>m.eligibleWcIds.some(w=>ids.has(w))).length,parentBags:bags.length,childBags:bags.reduce((a,b)=>a+b.childBags.length,0)};
});
fs.writeFileSync('tests/factory-monitor-2-data-results.json',JSON.stringify({at:new Date().toISOString(),checks,floors},null,2));
console.log(JSON.stringify(floors,null,2));
