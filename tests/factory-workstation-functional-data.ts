import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FLOOR_LAYOUTS, SEATS, WORKCENTERS } from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import { builtInLayout, ensureExistingLayouts, currentLayout, validateLayout, floorFromDocument } from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {rollbackRestoration} from '../src/modules/factory-monitor-2/src/utils/layoutRestoration';
import { workstationKind, workstationSeatIds, specialKinds, transformWorkstationSeats, detachedWorkstationConfig } from '../src/modules/factory-monitor-2/src/utils/functionalWorkstations';
import { evaluateWorkstationExecution } from '../src/modules/factory-monitor-2/src/utils/workstationExecution';
import { updateCompositeGeometry } from '../src/modules/factory-monitor-2/src/utils/compositeWorkstations';
import { isComposite, worldFromAnchor } from '../src/modules/factory-monitor-2/src/utils/workstationRegistry';
import { syncWorkstationSeats } from '../src/modules/factory-monitor-2/src/data/builderMasterData';
const storage=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>storage.get(k)??null,setItem:(k:string,v:string)=>storage.set(k,v),removeItem:(k:string)=>storage.delete(k)}});
const results:any[]=[];const test=(name:string,fn:()=>void)=>{fn();results.push({name,status:'PASS'});console.log('PASS',name);};
const floorIds=['fl-hcm-a-g','fl-hcm-a-1','fl-hcm-a-l2'];
const originals=floorIds.map(id=>builtInLayout(id));const originalSeats=JSON.stringify(SEATS),originalWcs=JSON.stringify(WORKCENTERS);const originalCount=SEATS.length;
ensureExistingLayouts();
// Factory Layout Restoration v1 turns G to landscape on purpose: geometry is compared with the pre-restoration state (compact rollback delta).
const preRestoration=(d:any,s:{get(k:string):string|null|undefined})=>{const b=JSON.parse(s.get('sevago_factory2_restoration_backups_v1')??'{}')[d.id];return b?rollbackRestoration(d,b):d;};
const docs=floorIds.map(currentLayout);
test('Migrate every G/L1/L2 workstation; preserve every original position, identity, mapping and runtime',()=>{
 for(let i=0;i<docs.length;i++){
  const doc=docs[i];assert.equal(validateLayout(doc),null);
  const projected=floorFromDocument(doc);for(const object of doc.objects.filter(o=>o.config?.workstationWcId)){const shape=[...projected.elements,...projected.benches].find(e=>e.id===object.id);if(shape)assert.equal(shape.wcId,object.config!.workstationWcId);}
  const g=preRestoration(doc,storage);for(const original of originals[i].objects){const o=g.objects.find(o=>o.id===original.id)!;assert(o);for(const k of ['x','y','w','h','rotation','businessRef'] as const)assert.deepEqual(o[k],original[k]);}
  const owners=new Set<string>();for(const o of doc.objects){const k=workstationKind(o);if(!k)continue;assert.equal(o.config?.workstationVersion,2);const ids=workstationSeatIds(o);
   if(specialKinds.has(k)){assert.equal(ids.length,0);continue;}assert(ids.length>0,`no Seat: ${doc.floorId}/${o.id}`);
   for(const id of ids){assert(!owners.has(id),'Seat belongs to two workstations');owners.add(id);assert(doc.objects.some(o=>o.businessRef?.type==='SEAT'&&o.businessRef.id===id));assert(SEATS.some(s=>s.id===id));}
  }
 }
 assert.equal(JSON.stringify(SEATS.slice(0,originalCount)),originalSeats);assert.equal(JSON.stringify(WORKCENTERS.slice(0,JSON.parse(originalWcs).length)),originalWcs);
});
test('Repeated migration/reload does not duplicate Seats or change ids',()=>{const ids=SEATS.map(s=>s.id);const stored=storage.get('sevago_layout_builder_v1');ensureExistingLayouts();assert.deepEqual(SEATS.map(s=>s.id),ids);assert.equal(storage.get('sevago_layout_builder_v1'),stored);});
test('Legacy V2 transforms still move/resize/rotate independent Seats and respect explicitly moved children',()=>{
 const table={...docs[0].objects.find(o=>workstationSeatIds(o).length>1)!,id:'qa-legacy-table',x:100,y:200,w:120,h:80,rotation:0,
  config:{sourceKind:'bench',workstationKind:'double',workstationVersion:2,workstationSeatIds:['qa-legacy-seat']}};
 const seat={id:'qa-legacy-position',typeId:'existing-seat',x:90,y:190,w:20,h:20,rotation:0,locked:false,hidden:false,zIndex:2,layer:'RUNTIME' as const,businessRef:{type:'SEAT' as const,id:'qa-legacy-seat'}};
 const doc={...docs[0],objects:[table,seat]},before=JSON.stringify(doc),runtime=JSON.stringify(SEATS);
 const moved=transformWorkstationSeats(doc,{...doc,objects:[{...table,x:150,y:220},seat]}).objects[1];assert.equal(moved.x,140);assert.equal(moved.y,210);
 const rotated=transformWorkstationSeats(doc,{...doc,objects:[{...table,rotation:90,w:240},seat]}).objects[1];assert(Math.abs(rotated.x-250)<1e-7);assert(Math.abs(rotated.y-110)<1e-7);assert.equal(rotated.rotation,90);assert.deepEqual(rotated.businessRef,seat.businessRef);
 const explicit={...seat,x:420,y:430},kept=transformWorkstationSeats(doc,{...doc,objects:[{...table,x:150,y:220},explicit]}).objects[1];assert.deepEqual(kept,explicit);
 assert.equal(JSON.stringify(doc),before);assert.equal(JSON.stringify(SEATS),runtime);
});
test('Current Composite transform path moves whole clusters on G/L1/L2, preserves child anchors/ids/custody and never double-transforms',()=>{
 const runtime=JSON.stringify(SEATS);
 for(const doc of docs){
  const table=doc.objects.find(o=>isComposite(o)&&workstationSeatIds(o).length>1&&workstationSeatIds(o).every(id=>SEATS.find(s=>s.id===id)?.executionMode==='HUMAN_ONLY'))!;assert(table,doc.floorId);
  const children=doc.objects.filter(o=>o.parentId===table.id);assert(children.length>1);const before=JSON.stringify(doc);
  const moved=transformWorkstationSeats(doc,updateCompositeGeometry(doc,[{id:table.id,x:table.x+50,y:table.y+20}]));
  for(const child of children){const next=moved.objects.find(o=>o.id===child.id)!;assert(Math.abs(next.x-child.x-50)<1e-7);assert(Math.abs(next.y-child.y-20)<1e-7);assert.deepEqual(next.seatAnchor,child.seatAnchor);assert.deepEqual(next.businessRef,child.businessRef);}
  const rotated=transformWorkstationSeats(doc,updateCompositeGeometry(doc,[{id:table.id,rotation:(table.rotation+90)%360,w:table.w*2}]));
  const parent=rotated.objects.find(o=>o.id===table.id)!;assert.equal(parent.rotation,(table.rotation+90)%360);assert.notEqual(parent.w,table.w);
  for(const child of children){const next=rotated.objects.find(o=>o.id===child.id)!,world=worldFromAnchor(parent,next.seatAnchor!);assert(Math.abs(next.x-world.x)<1e-7);assert(Math.abs(next.y-world.y)<1e-7);assert.equal(next.rotation,child.rotation);assert.equal(next.parentId,table.id);assert.deepEqual(next.businessRef,child.businessRef);}
  const owned=new Set([table.id,...children.map(o=>o.id)]);for(const o of doc.objects.filter(o=>!owned.has(o.id)))assert.deepEqual(rotated.objects.find(n=>n.id===o.id),o);
  assert.equal(rotated.objects.length,doc.objects.length);assert.equal(JSON.stringify(doc),before);
 }
 assert.equal(JSON.stringify(SEATS),runtime);
});
test('Duplicate/paste detach all Seat, WC, worker responsibility and WIP identities',()=>{const o=docs[1].objects.find(o=>workstationSeatIds(o).length)!;const cfg=detachedWorkstationConfig({...o,config:{...o.config,supervisorId:'person',storageBags:[{id:'a'}]}});assert.equal(cfg.workstationSeatIds,undefined);assert.equal(cfg.workstationWcId,undefined);assert.equal(cfg.supervisorId,undefined);assert.equal(cfg.storageBags,undefined);assert.equal((cfg.source as any).wcId,'');});
test('Existing-table Seat reduction blocks Worker, Machine and Bag custody; repeated sync keeps unique Seats',()=>{
 const doc=docs[0],o=doc.objects.find(o=>workstationSeatIds(o).some(id=>SEATS.find(s=>s.id===id)?.workerId))!;const ids=workstationSeatIds(o),wcId=String(o.config!.workstationWcId);
 assert.throws(()=>syncWorkstationSeats(doc,o,[],{wcId},SEATS,{seatsA:0}),/Không thể bỏ/);
 const ps=ids.map(id=>{const s=doc.objects.find(o=>o.businessRef?.id===id)!;return {x:s.x,y:s.y};});const next=syncWorkstationSeats(doc,o,ps,{wcId},SEATS,{seatsA:ids.length});const twice=syncWorkstationSeats(next,next.objects.find(x=>x.id===o.id)!,ps,{wcId},SEATS,{seatsA:ids.length});assert.deepEqual(workstationSeatIds(twice.objects.find(x=>x.id===o.id)!),ids);assert.equal(twice.objects.length,next.objects.length);
});
test('Per-side Seat identities survive A-side count changes without shifting B-side mapping',()=>{
 const doc=docs[1],table=doc.objects.find(o=>o.config?.workstationKind==='double'&&workstationSeatIds(o).length>=4)!;
 const ids=workstationSeatIds(table),wcId=String(table.config!.workstationWcId);const free=SEATS.map(s=>({...s,workerId:null,overlayWorkerId:null,machineId:null,bags:[]}));
 const a=syncWorkstationSeats(doc,table,[{x:0,y:0,side:'A',index:0},{x:50,y:0,side:'A',index:1},{x:0,y:100,side:'B',index:0},{x:50,y:100,side:'B',index:1}],{wcId},free,{seatsA:2,seatsB:2});const o=a.objects.find(o=>o.id===table.id)!;const aIds=workstationSeatIds(o);
 const c=syncWorkstationSeats(a,o,[{x:0,y:0,side:'A',index:0},{x:0,y:100,side:'B',index:0},{x:50,y:100,side:'B',index:1}],{wcId},free,{seatsA:1,seatsB:2});assert.deepEqual(workstationSeatIds(c.objects.find(x=>x.id===table.id)!),[aIds[0],aIds[2],aIds[3]]);
});
test('IN/ON/OFF/OUT state machine guards individual Bag custody, active sibling, absence and invalid mapping',()=>{
 const base=SEATS.find(s=>s.executionMode==='HUMAN_ONLY'&&s.workerId&&s.bags.length)!;const bag={...base.bags[0],status:'IN' as const};const seat={...base,bags:[bag]};const wc=WORKCENTERS.find(w=>w.id===seat.wcId)!;const worker={id:seat.workerId,status:'WORKING',isAbsentToday:false} as any;
 assert(evaluateWorkstationExecution(seat,wc,worker,undefined,bag.id,'ON').eligible);assert(!evaluateWorkstationExecution(seat,wc,worker,undefined,bag.id,'IN').eligible);
 const running={...seat,bags:[{...bag,status:'ON' as const}]};assert(!evaluateWorkstationExecution(running,wc,worker,undefined,bag.id,'OUT').eligible);assert(evaluateWorkstationExecution(running,wc,worker,undefined,bag.id,'OFF').eligible);
 assert(!evaluateWorkstationExecution(seat,wc,undefined,undefined,bag.id,'ON').eligible);assert(!evaluateWorkstationExecution(seat,wc,{...worker,isAbsentToday:true},undefined,bag.id,'ON').eligible);assert(!evaluateWorkstationExecution(seat,undefined,worker,undefined,bag.id,'ON').eligible);assert(!evaluateWorkstationExecution(seat,wc,worker,undefined,'missing','ON').eligible);
 assert(!evaluateWorkstationExecution({...seat,bags:[bag,{...bag,id:'sibling',status:'ON'}]},wc,worker,undefined,bag.id,'ON').eligible);
});
const counts=docs.map(d=>({floor:d.floorId,workstations:d.objects.filter(o=>workstationKind(o)).length,production:d.objects.filter(o=>{const k=workstationKind(o);return k&&!specialKinds.has(k)}).length,linkedSeats:d.objects.reduce((n,o)=>n+workstationSeatIds(o).length,0),seats:SEATS.filter(s=>s.floorId===d.floorId).length}));console.log(JSON.stringify(counts,null,2));
fs.writeFileSync('tests/factory-workstation-functional-data-results.json',JSON.stringify({at:new Date().toISOString(),results,counts},null,2));
