import assert from 'node:assert/strict';
import fs from 'node:fs';
const store=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)}});
import {SEATS,WORKCENTERS,MACHINES,WORKERS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ensureExistingLayouts,currentLayout} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {CAPABILITY_REGISTRY,componentClassOfType,componentClassOf,buildSeatHostRegistry,registerSeatHosts,seatHostIndex,capabilityIssues,newCapabilityErrors,runtimeCapabilityAudit,machineOperatorSeats} from '../src/modules/factory-monitor-2/src/utils/componentCapabilities';
import {evaluateMachineAssignment,evaluateWorkerAssignment} from '../src/modules/factory-monitor-2/src/utils/dispatchRules';
import {MACHINE_ELEMENT_LIBRARY} from '../src/modules/factory-monitor-2/src/utils/machineTypes';
import {NAV_LIBRARY} from '../src/modules/factory-monitor-2/src/utils/navigation';
import {createMachineGridObject} from '../src/modules/factory-monitor-2/src/utils/machineGrid';
import {isWorkstationComposite} from '../src/modules/factory-monitor-2/src/utils/workstationRegistry';
const results:{name:string;status:string}[]=[];
function test(name:string,fn:()=>void){fn();results.push({name,status:'PASS'});console.log('PASS',name);}
const snapshot=(s:any)=>JSON.stringify([s.workerId,s.machineId,s.overlayWorkerId,s.bags.length,s.executionMode]);
const before=new Map(SEATS.map(s=>[s.id,snapshot(s)]));
ensureExistingLayouts();
const floors=['fl-hcm-a-g','fl-hcm-a-1','fl-hcm-a-l2'],docs=floors.map(f=>currentLayout(f));
registerSeatHosts(buildSeatHostRegistry(docs,SEATS));

test('Registry: production tables allow Users/Bags/execution only; machines allow device + operator + motion; specials / navigation / architecture restricted',()=>{
 for(const id of ['single-workbench','double-workbench','assembly-bench','cutting-station','sorting-table','qc-workbench','packing-table']){
  const c=CAPABILITY_REGISTRY[componentClassOfType(id)];assert.equal(componentClassOfType(id),'PRODUCTION_WORKSTATION',id);
  assert.deepEqual([c.allowWorkerAssignment,c.allowMachineAssignment,c.allowBagAssignment,c.allowWorkerExecution,c.allowMachineMotion],[true,false,true,true,false]);
  assert.deepEqual(c.allowedChildTypes.filter(t=>t!=='EQUIPMENT_ZONE'),['WORKER_SEAT']);
 }
 for(const id of Object.values(MACHINE_ELEMENT_LIBRARY)){const c=CAPABILITY_REGISTRY[componentClassOfType(id!)];assert.equal(componentClassOfType(id!),'MACHINE');assert(c.allowMachineAssignment&&c.allowWorkerAssignment&&c.allowMachineMotion);}
 assert.equal(Object.values(MACHINE_ELEMENT_LIBRARY).length,25,'Machine Library V2.1: 24 V2 assets + HTJ Machine');
 const g=CAPABILITY_REGISTRY[componentClassOfType('machine-grid')];assert.deepEqual([g.allowWorkerAssignment,g.allowMachineAssignment,g.allowBagAssignment],[false,false,false]);assert.deepEqual(g.allowedChildTypes,['MACHINE']);
 const sup=CAPABILITY_REGISTRY[componentClassOfType('supervisor-desk')];assert.deepEqual([sup.allowSupervisorAssignment,sup.allowWorkerAssignment,sup.allowMachineAssignment,sup.allowWorkerExecution],[true,false,false,false]);
 for(const id of ['bag-storage-rack','transfer-table']){const c=CAPABILITY_REGISTRY[componentClassOfType(id)];assert(c.allowBagAssignment&&c.allowStorage&&!c.allowWorkerAssignment&&!c.allowMachineAssignment);}
 for(const id of [...NAV_LIBRARY.map(n=>n.id),'wall','door','column','stairs','restroom','wash-basin']){const c=CAPABILITY_REGISTRY[componentClassOfType(id)];assert(!c.allowWorkerAssignment&&!c.allowMachineAssignment&&!c.allowBagAssignment,id);}
});

const audit:Record<string,unknown>={};
test('Actual G/L1/L2: every table Seat is a Worker Seat; machines host only their own operator positions; renderer data unchanged',()=>{
 for(const d of docs){
  const hosts=seatHostIndex(d,SEATS),roots=new Set(d.objects.filter(isWorkstationComposite).filter(o=>componentClassOf(o)==='PRODUCTION_WORKSTATION').map(o=>o.id));
  const tableSeats=d.objects.filter(o=>o.businessRef?.type==='SEAT'&&o.parentId&&roots.has(o.parentId));
  assert(tableSeats.length>0);assert(tableSeats.every(o=>hosts.get(o.businessRef!.id)?.cls==='PRODUCTION_WORKSTATION'),'table wins over any machine claim');
  const op=machineOperatorSeats(d,SEATS);assert([...op.byMachine.values()].every(id=>hosts.get(id)?.cls==='MACHINE'));
  const rows=runtimeCapabilityAudit(d,SEATS);const count=(c:string)=>rows.filter(r=>r.code===c).length;
  audit[d.floorId]={tableSeats:tableSeats.length,machineHosted:op.byMachine.size,machineLinkedToTableSeat:op.linkedOnly.size,
   machineAssignedToWorkerSeat:count('MACHINE_ASSIGNED_TO_WORKER_SEAT'),humanMachineWorkerSeatsWithoutMachine:count('HUMAN_MACHINE_WORKER_SEAT'),
   layoutIssues:capabilityIssues(d,SEATS).map(i=>i.code).reduce((m:Record<string,number>,c)=>(m[c]=(m[c]??0)+1,m),{})};
 }
 for(const [id,v] of before)assert.equal(snapshot(SEATS.find(s=>s.id===id)),v,`Seat ${id}: no Worker / Machine / Bag / execution mode changed`);
 console.log('   audit',JSON.stringify(audit));
});

test('Shared assignment guard: a table Worker Seat accepts Users but never a Machine; a machine-hosted position still accepts a Machine',()=>{
 const doc=docs[1],hosts=seatHostIndex(doc,SEATS);
 const table=SEATS.find(s=>hosts.get(s.id)?.cls==='PRODUCTION_WORKSTATION'&&s.executionMode==='HUMAN_MACHINE')!;const wc=WORKCENTERS.find(w=>w.id===table.wcId);
 const machine=MACHINES.find(m=>m.unitId===table.unitId&&m.siteId===table.siteId)!;
 const r=evaluateMachineAssignment({seat:{...table,machineId:null},wc,machine,allSeats:SEATS});assert.equal(r.eligible,false);assert.match(r.reason,/không cho phép gán máy/);
 const worker=WORKERS.find(w=>w.unitId===table.unitId&&w.siteId===table.siteId&&!w.assignedSeatId);
 if(worker)assert.doesNotMatch(evaluateWorkerAssignment({seat:{...table,workerId:null,overlayWorkerId:null},wc,worker,allSeats:SEATS}).reason,/không cho phép/);
 const all=buildSeatHostRegistry(docs,SEATS);const hosted=SEATS.find(s=>all.get(s.id)?.cls==='MACHINE'&&!s.machineId)!;
 const m2=MACHINES.find(m=>m.unitId===hosted.unitId&&m.siteId===hosted.siteId)!;
 assert.doesNotMatch(evaluateMachineAssignment({seat:hosted,wc:WORKCENTERS.find(w=>w.id===hosted.wcId),machine:m2,allSeats:SEATS}).reason,/không cho phép/);
});

test('Save guard: new wrong mappings are blocked; pre-existing reported issues do not block saving',()=>{
 for(const d of docs)assert.deepEqual(newCapabilityErrors(d,SEATS,d),[]);
 const doc=docs[2],hosts=seatHostIndex(doc,SEATS);
 const tableSeat=[...hosts].find(([,h])=>h.cls==='PRODUCTION_WORKSTATION')![0];
 const machine=doc.objects.find(o=>componentClassOf(o)==='MACHINE'&&!(o.config?.source as any)?.seatId)!;
 const wrong={...doc,objects:doc.objects.map(o=>o.id===machine.id?{...o,config:{...o.config,source:{...(o.config!.source as object),seatId:tableSeat}}}:o)};
 assert.deepEqual(newCapabilityErrors(wrong,SEATS,doc).map(i=>i.code),['MACHINE_ON_TABLE_SEAT']);
 const grid={...createMachineGridObject({id:'qa-grid',x:10,y:10,zIndex:1}),businessRef:{type:'SEAT' as const,id:tableSeat}};
 assert(newCapabilityErrors({...doc,objects:[...doc.objects,grid]},SEATS,doc).some(i=>i.code==='SEAT_ON_NON_SEAT_COMPONENT'));
});

fs.writeFileSync('tests/factory-component-capabilities-data-results.json',JSON.stringify({at:new Date().toISOString(),results,audit},null,2));
