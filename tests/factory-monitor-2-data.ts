import assert from 'node:assert/strict';
import fs from 'node:fs';
import {PRODUCTION_UNITS,PRODUCTION_LINES,WORKCENTERS,SEATS,WORKERS,MACHINES,FLOORS,FLOOR_LAYOUTS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ACTUAL_FLOOR_ID} from '../src/modules/factory-monitor-2/src/data/actualFloorPlans';
import {builtInLayout,floorFromDocument,validateLayout} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {addMockPosition} from '../src/modules/factory-monitor-2/src/data/builderMasterData';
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
