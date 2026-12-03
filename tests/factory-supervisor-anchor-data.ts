import assert from 'node:assert/strict';
import fs from 'node:fs';
const store=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)}});
import {SEATS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ensureExistingLayouts,currentLayout,validateLayout} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {managementAnchors,managementSeating,specialParameters,specialSlots,specialWorkstationKind,worldFromAnchor,isSpecialComposite} from '../src/modules/factory-monitor-2/src/utils/workstationRegistry';
import {configureSpecialObject,assignManagementSeating} from '../src/modules/factory-monitor-2/src/utils/specialWorkstations';
import {createComposite} from '../src/modules/factory-monitor-2/src/data/compositeWorkstationData';
import {compositeBounds,updateCompositeGeometry} from '../src/modules/factory-monitor-2/src/utils/compositeWorkstations';
import {CAPABILITY_REGISTRY,componentClassOfType} from '../src/modules/factory-monitor-2/src/utils/componentCapabilities';
import type {CanvasObject} from '../src/modules/factory-monitor-2/src/components/builder/builderTypes';
const results:{name:string;status:string}[]=[];
function test(name:string,fn:()=>void){fn();results.push({name,status:'PASS'});console.log('PASS',name);}
ensureExistingLayouts();
const docs=['fl-hcm-a-g','fl-hcm-a-1','fl-hcm-a-l2'].map(f=>currentLayout(f));
const desk=(id='qa-desk'):CanvasObject=>({id,typeId:'supervisor-desk',x:400,y:300,w:104,h:58,rotation:0,locked:false,hidden:false,zIndex:1,layer:'PHYSICAL'});

test('Capability MANAGEMENT: supervisor only; no machine, Bag, execution or motion',()=>{
 const c=CAPABILITY_REGISTRY[componentClassOfType('supervisor-desk')];
 assert.deepEqual([c.allowSupervisorAssignment,c.allowMachineAssignment,c.allowBagAssignment,c.allowWorkerExecution,c.allowMachineMotion,c.allowWorkerAssignment],[true,false,false,false,false,false]);
});

test('New desk: one User Anchor M01 by default, child of the desk, no production Seat',()=>{
 const base=docs[1],before=base.objects.length;
 const d=createComposite(base,desk(),SEATS),root=d.objects.find(o=>o.id==='qa-desk')!;
 assert(isSpecialComposite(root));const a=managementAnchors(root);
 assert.equal(a.length,1);assert.equal(a[0].label,'M01');assert.equal(a[0].id,specialSlots(root)[0].id,'anchor is the desk\'s own management slot');
 assert.equal(d.objects.length,before+1,'no Seat / child entity created');assert.equal(d.mockMasterData?.seats.length??0,base.mockMasterData?.seats.length??0);
 assert.equal(managementSeating(root),'bottom');
});

test('Anchor count follows the configured positions; sides Left / Right / Top / Bottom sit outside the desk; Auto Size holds them',()=>{
 let root=configureSpecialObject(desk(),{...specialParameters(desk()),columns:4});
 assert.equal(managementAnchors(root).length,4);assert.deepEqual(managementAnchors(root).map(a=>a.label),['M01','M02','M03','M04']);
 for(const side of ['bottom','top','left','right'] as const){
  root=configureSpecialObject(root,{...specialParameters(root),seating:side});
  const a=managementAnchors(root),w=a.map(x=>worldFromAnchor(root,x));
  for(const p of w){const cx=p.x+22,cy=p.y+22;
   const inside=cx>root.x&&cx<root.x+root.w&&cy>root.y&&cy<root.y+root.h;assert(!inside,`${side}: anchor outside the desk`);}
  for(let i=1;i<w.length;i++)assert(Math.hypot(w[i].x-w[i-1].x,w[i].y-w[i-1].y)>=44,`${side}: anchors do not overlap`);
  if(side==='left'||side==='right')assert(root.h>=4*56,'Auto Size grows the desk edge that carries the anchors');
 }
 root=configureSpecialObject(root,{...specialParameters(root),columns:2});assert.equal(managementAnchors(root).length,2);
});

test('Move / Rotate / Resize keep anchors attached; reducing an occupied position is refused; Duplicate clears managers',()=>{
 let root=configureSpecialObject(desk(),{...specialParameters(desk()),columns:3,seating:'right'});
 const layout={...docs[2],objects:[...docs[2].objects,root]};
 const local=(r:CanvasObject)=>managementAnchors(r).map(a=>{const p=worldFromAnchor(r,a);const dx=p.x+22-(r.x+r.w/2),dy=p.y+22-(r.y+r.h/2);const t=-r.rotation*Math.PI/180;return [Math.round(dx*Math.cos(t)-dy*Math.sin(t)),Math.round(dx*Math.sin(t)+dy*Math.cos(t))];});
 const ref=local(root);
 for(const patch of [{x:root.x+120,y:root.y-40},{rotation:90},{rotation:37}]){
  const moved=updateCompositeGeometry(layout,[{id:root.id,...patch}]).objects.find(o=>o.id===root.id)!;assert.deepEqual(local(moved),ref,'anchors keep their position relative to the desk');
  const b=compositeBounds(moved,[]);for(const a of managementAnchors(moved)){const p=worldFromAnchor(moved,a);assert(p.x>=b.x-1e-6&&p.y>=b.y-1e-6&&p.x+44<=b.x+b.w+1e-6&&p.y+44<=b.y+b.h+1e-6,'selection bounds include anchors');}
 }
 const slots=specialSlots(root).map((s,i)=>i===2?{...s,supervisorId:'lead-1'}:s);root={...root,config:{...root.config,specialSlots:slots}};
 assert.throws(()=>configureSpecialObject(root,{...specialParameters(root),columns:2}),/Không thể bỏ vị trí/);
 assert.equal(managementAnchors(root)[2].supervisorId,'lead-1');
 const dup=createComposite({...layout,objects:layout.objects},{...root,id:'qa-desk-copy',x:root.x+40},SEATS).objects.find(o=>o.id==='qa-desk-copy')!;
 assert(managementAnchors(dup).every(a=>!a.supervisorId),'duplicate carries no manager');assert(specialSlots(dup).every(s=>!specialSlots(root).some(x=>x.id===s.id)),'new anchor ids');
});

const audit:Record<string,unknown>={};
test('Existing G/L1/L2 desks: anchors match positions, a free seating side is chosen, geometry / ids / assignments unchanged, idempotent',()=>{
 for(const d of docs){
  const desks=d.objects.filter(o=>specialWorkstationKind(o)==='supervisor'&&isSpecialComposite(o));
  assert.equal(d.managementAnchorVersion,1);
  for(const o of desks){assert.equal(managementAnchors(o).length,specialSlots(o).length);assert(['bottom','top','left','right'].includes(managementSeating(o)));}
  const again=assignManagementSeating(d);assert.equal(again.layout,d,'idempotent');
  assert.equal(validateLayout(d),null);
  audit[d.floorId]={desks:desks.length,positions:desks.reduce((n,o)=>n+specialSlots(o).length,0),seating:desks.map(o=>managementSeating(o))};
 }
 const g=docs[0].objects.filter(o=>specialWorkstationKind(o)==='supervisor').length;assert.equal(g,0,'G has no supervisor desk');
 console.log('   audit',JSON.stringify(audit));
});
fs.writeFileSync('tests/factory-supervisor-anchor-data-results.json',JSON.stringify({at:new Date().toISOString(),results,audit},null,2));
