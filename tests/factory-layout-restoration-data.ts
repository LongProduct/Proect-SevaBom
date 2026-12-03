import assert from 'node:assert/strict';
import fs from 'node:fs';
const store=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)}});
import {SEATS,FLOORS,BUILDINGS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ensureExistingLayouts,currentLayout,validateLayout} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {restorationAudit,restoreFactoryLayout,rollbackRestoration,restorationDelta,LAYOUT_RESTORATION_VERSION,EQUIPMENT_TABLE_SIZE} from '../src/modules/factory-monitor-2/src/utils/layoutRestoration';
import {EQUIPMENT_FROM_PDF} from '../src/modules/factory-monitor-2/src/data/actualEquipmentLabels';
import {machineObjectType} from '../src/modules/factory-monitor-2/src/utils/machineComponent';
import {MACHINE_ELEMENT_TYPES} from '../src/modules/factory-monitor-2/src/utils/machineTypes';
import {createMachineGridObject,gridParams,gridChildren,assignMachineToCells,validateMachineGrids} from '../src/modules/factory-monitor-2/src/utils/machineGrid';
import {isComposite,worldFromAnchor} from '../src/modules/factory-monitor-2/src/utils/workstationRegistry';
import type {LayoutDocument} from '../src/modules/factory-monitor-2/src/components/builder/builderTypes';
const results:{name:string;status:string}[]=[];
function test(name:string,fn:()=>void){fn();results.push({name,status:'PASS'});console.log('PASS',name);}
const snapshot=(s:any)=>JSON.stringify([s.workerId,s.machineId,s.overlayWorkerId,s.bags.map((b:any)=>b.id),s.executionMode,s.wcId,s.code]);
const runtimeBefore=new Map(SEATS.map(s=>[s.id,snapshot(s)]));
ensureExistingLayouts();
const floors=['fl-hcm-a-g','fl-hcm-a-1','fl-hcm-a-l2'];
const after=Object.fromEntries(floors.map(f=>[f,currentLayout(f)])) as Record<string,LayoutDocument>;
const backups=JSON.parse(localStorage.getItem('sevago_factory2_restoration_backups_v1')??'{}');
const before=Object.fromEntries(floors.map(f=>[f,rollbackRestoration(after[f],backups[after[f].id])])) as Record<string,LayoutDocument>;
const audit:Record<string,unknown>={};

test('Backup written before restore; rollback delta rebuilds the pre-restoration document exactly',()=>{
 for(const f of floors){
  const b=backups[after[f].id];assert(b&&b.kind==='restoration-delta-v1',`${f}: backup`);
  assert.equal(after[f].layoutRestorationVersion,LAYOUT_RESTORATION_VERSION);assert.equal(b.version,LAYOUT_RESTORATION_VERSION);assert.equal(before[f].layoutRestorationVersion,undefined);
  const again=restoreFactoryLayout(before[f],SEATS).layout;assert.equal(JSON.stringify(again),JSON.stringify(after[f]),`${f}: restoration is deterministic from the backed-up state`);
  assert.equal(JSON.stringify(rollbackRestoration(again,restorationDelta(before[f],again))),JSON.stringify(before[f]),`${f}: rollback`);
  assert(JSON.stringify(b).length<160000,`${f}: compact backup (${JSON.stringify(b).length} chars)`);
 }
});

test('Only G, L1, L2 in building A; demo floors T2–T4 are not restored',()=>{
 const a=BUILDINGS.find(b=>b.id==='bld-hcm-a')!;assert.deepEqual(a.floorIds,floors);
 assert.deepEqual(FLOORS.filter(f=>f.buildingId==='bld-hcm-a').map(f=>f.shortLabel),['G','L1','L2']);
 assert(!SEATS.some(s=>['fl-hcm-a-2','fl-hcm-a-3','fl-hcm-a-4'].includes(s.floorId)),'no Seat of the archived demo floors is projected');
});

test('Tầng trệt is landscape (90° CCW); L1 / L2 keep their orientation',()=>{
 const g=after['fl-hcm-a-g'],g0=before['fl-hcm-a-g'];
 assert.deepEqual([g.canvasWidth,g.canvasHeight],[g0.canvasHeight,g0.canvasWidth]);assert(g.canvasWidth>g.canvasHeight);
 assert.equal(g.reference?.rotation,270);
 // rigid: room centres map (x,y) → (y, W − x); Phòng xử (bottom-left in portrait) is bottom-right in landscape
 const W=g0.canvasWidth,room=(d:LayoutDocument,l:string)=>d.objects.find(o=>o.label===l)!;
 for(const l of ['Phòng xử','Khu lò nung','Xưởng HTJ','Phòng máy siêu âm']){
  const a=room(g0,l),b=room(g,l);
  assert(Math.abs(b.x+b.w/2-(a.y+a.h/2))<1e-6&&Math.abs(b.y+b.h/2-(W-(a.x+a.w/2)))<1e-6,`${l} centre`);
  assert.deepEqual([b.w,b.h],[a.h,a.w],`${l} size swapped`);
 }
 const px=room(g,'Phòng xử');assert(px.x+px.w/2>g.canvasWidth*0.6&&px.y+px.h/2>g.canvasHeight*0.6,'Phòng xử bottom-right');
 for(const f of ['fl-hcm-a-1','fl-hcm-a-l2']){assert.deepEqual([after[f].canvasWidth,after[f].canvasHeight],[before[f].canvasWidth,before[f].canvasHeight]);}
});

test('Ids, business mapping, Seats and WCs preserved; Seats stay on their tables; layout valid',()=>{
 for(const f of floors){
  const a=after[f],b=before[f];
  assert.deepEqual(a.objects.map(o=>o.id),b.objects.map(o=>o.id));
  assert.deepEqual(a.objects.map(o=>JSON.stringify(o.businessRef??null)),b.objects.map(o=>JSON.stringify(o.businessRef??null)));
  assert.deepEqual(a.wcMappings,b.wcMappings);assert.equal(JSON.stringify(a.mockMasterData??null),JSON.stringify(b.mockMasterData??null));
  assert.equal(validateLayout(a),null,`${f}: ${validateLayout(a)}`);
  const parents=new Map(a.objects.filter(isComposite).map(o=>[o.id,o]));
  for(const o of a.objects.filter(o=>o.parentId&&parents.has(o.parentId)&&o.seatAnchor)){const w=worldFromAnchor(parents.get(o.parentId!)!,o.seatAnchor!);assert(Math.abs(w.x-o.x)<1e-6&&Math.abs(w.y-o.y)<1e-6);}
  // composite seat anchors (local) never change: tables keep their Seat count / side / order
  const pb=new Map(b.objects.map(o=>[o.id,o]));
  // only demo Seats (no chair on the PDF) that sat on a neighbour move, to a free edge of their own table
  for(const o of a.objects.filter(o=>o.parentId)){const prev=pb.get(o.id)!;if(JSON.stringify(o.seatAnchor)===JSON.stringify(prev.seatAnchor))continue;
   assert.match(o.businessRef!.id,/^seat-builder-workstation-/,`${o.id}: PDF Seat anchor must not move`);assert.equal(o.parentId,prev.parentId);assert.equal(o.seatAnchor!.side,prev.seatAnchor!.side);}
 }
 for(const [id,v] of runtimeBefore)if(SEATS.some(s=>s.id===id))assert.equal(snapshot(SEATS.find(s=>s.id===id)),v,`Seat ${id}: runtime unchanged`);
});

test('Generic machines use the approved asset named on the PDF; unverifiable ones are flagged, not guessed',()=>{
 const ids=Object.keys(EQUIPMENT_FROM_PDF);assert.equal(ids.length,EQUIPMENT_TABLE_SIZE);assert.equal(ids.length,199+11+37);assert.equal(MACHINE_ELEMENT_TYPES.length,25);
 for(const f of floors){
  for(const o of after[f].objects.filter(o=>EQUIPMENT_FROM_PDF[o.id])){
   const [label,pdf,type,flag]=EQUIPMENT_FROM_PDF[o.id],s=o.config!.source as any;
   assert.equal(o.label,label);assert.equal(s.pdfLabel,pdf);assert.equal(machineObjectType(o),type??'GENERIC_MACHINE');
   assert(MACHINE_ELEMENT_TYPES.includes(machineObjectType(o)!));assert.equal(s.verify,flag);
   if(!type)assert(flag,`${o.id}: generic must be flagged`);
  }
  const ra=restorationAudit(after[f],SEATS),rb=restorationAudit(before[f],SEATS);
  assert(ra.generic<rb.generic||rb.generic===0||f==='fl-hcm-a-1');assert.equal(ra.machines,rb.machines,'no machine added / removed');
  assert(ra.operatorOnMachine<=rb.operatorOnMachine,`${f}: operator overlaps ${rb.operatorOnMachine} → ${ra.operatorOnMachine}`);
  assert(ra.tableSeatOnOther<=rb.tableSeatOnOther,`${f}: table Seat overlaps ${rb.tableSeatOnOther} → ${ra.tableSeatOnOther}`);assert.equal(ra.demoSeatOnOther,0,`${f}: no demo Seat left on a neighbour`);
  audit[f]={before:rb,after:ra};
 }
 console.log('   audit',JSON.stringify(audit));
});

test('HTJ Machine: replaces only still-Generic Xưởng HTJ machines named "Máy …"; box, ids, mapping kept; v2 documents upgrade; Single + Grid',()=>{
 const g=after['fl-hcm-a-g'],htj=g.objects.filter(o=>machineObjectType(o)==='HTJ_MACHINE');
 assert.deepEqual(htj.map(o=>o.id).sort(),[73,75,96,143,186].map(n=>`g-generic-machine-${String(n).padStart(3,'0')}`));
 for(const o of htj){const s=o.config!.source as any;assert.equal(s.areaLabel,'Xưởng HTJ');assert.match(s.pdfLabel,/^Máy /);assert.equal(s.verify,undefined);}
 // a v2 document (same machines still Generic) upgrades: only type / label / flags change
 const ids=new Set(['056','059','060','072','073','075','096','143','186'].map(n=>`g-generic-machine-${n}`));
 const v2={...g,layoutRestorationVersion:2,objects:g.objects.map(o=>ids.has(o.id)?{...o,label:'Chưa xác định',config:{...o.config,source:{...(o.config!.source as any),type:'GENERIC_MACHINE',pdfLabel:'(v2)',verify:'UNCLEAR'}}}:o)};
 const up=restoreFactoryLayout(v2,SEATS);assert.deepEqual(up.report.identified.sort(),[...ids].sort());
 const keep=(o:any)=>JSON.stringify([o.x,o.y,o.w,o.h,o.rotation,o.businessRef,o.parentId,o.clusterId,o.cellId,o.config?.source?.seatId,o.config?.companionSeatId,o.config?.source?.wcId]);
 const by=new Map(up.layout.objects.map(o=>[o.id,o]));for(const o of g.objects.filter(o=>ids.has(o.id)))assert.equal(keep(by.get(o.id)),keep(o),o.id);
 assert.equal(JSON.stringify(up.layout.objects.map(o=>[o.id,o.config?.source&&(o.config.source as any).type])),JSON.stringify(g.objects.map(o=>[o.id,o.config?.source&&(o.config.source as any).type])));
 // a typed machine is never re-typed by the table (user / earlier identification wins)
 const typed={...g,objects:g.objects.map(o=>o.id==='g-generic-machine-007'?{...o,config:{...o.config,source:{...(o.config!.source as any),type:'POLISHING_MACHINE'}}}:o)};
 assert.equal(machineObjectType(restoreFactoryLayout(typed,SEATS).layout.objects.find(o=>o.id==='g-generic-machine-007')!),'POLISHING_MACHINE');
 // Flexible Machine Grid accepts the HTJ Machine as a cell type
 let d={...g,objects:[...g.objects,createMachineGridObject({id:'qa-htj-grid',x:200,y:200,zIndex:999},{rows:1,cols:3})]};
 const cells=gridParams(d.objects.find(o=>o.id==='qa-htj-grid')!).cells.map(c=>c.id);
 d=assignMachineToCells(d,'qa-htj-grid',cells,'HTJ_MACHINE',{w:60,h:68});
 const kids=gridChildren(d.objects,'qa-htj-grid');assert.equal(kids.length,3);assert(kids.every(k=>machineObjectType(k)==='HTJ_MACHINE'));assert.equal(validateMachineGrids(d),null);assert.equal(validateLayout(d),null);
});
test('Idempotent: a second run changes nothing',()=>{
 for(const f of floors){const r=restoreFactoryLayout(after[f],SEATS);assert.equal(r.report.identified.length,0);assert.equal(r.report.rotated,false);assert.equal(JSON.stringify(r.layout),JSON.stringify(after[f]));}
});
fs.writeFileSync('tests/factory-layout-restoration-data-results.json',JSON.stringify({at:new Date().toISOString(),results,audit},null,2));
