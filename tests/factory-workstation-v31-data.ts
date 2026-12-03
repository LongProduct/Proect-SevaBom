import assert from 'node:assert/strict';import fs from 'node:fs';
import {SEATS,WORKCENTERS,FLOOR_LAYOUTS} from '../src/modules/factory-monitor-2/src/data/mockFactoryData';
import {ensureExistingLayouts,currentLayout,validateLayout,projectSeats} from '../src/modules/factory-monitor-2/src/components/builder/existingLayouts';
import {compositeGeometry,compositeParameters,isComposite,worldFromAnchor,WORKSTATION_REGISTRY} from '../src/modules/factory-monitor-2/src/utils/workstationRegistry';
import {migrateCompositeLayout,updateCompositeGeometry,compositeBounds} from '../src/modules/factory-monitor-2/src/utils/compositeWorkstations';
import {createComposite,configureComposite,duplicateComposites} from '../src/modules/factory-monitor-2/src/data/compositeWorkstationData';
import {workstationSeatIds} from '../src/modules/factory-monitor-2/src/utils/functionalWorkstations';
import {rollbackRestoration} from '../src/modules/factory-monitor-2/src/utils/layoutRestoration';
const store=new Map<string,string>();Object.defineProperty(globalThis,'localStorage',{value:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)}});
const results:any[]=[];function test(name:string,fn:()=>void){fn();results.push({name,status:'PASS'});console.log('PASS',name);}
const original=JSON.stringify(SEATS),plans=JSON.stringify(FLOOR_LAYOUTS);ensureExistingLayouts();const docs=['fl-hcm-a-g','fl-hcm-a-1','fl-hcm-a-l2'].map(currentLayout),snap=JSON.parse(store.get('sevago_factory2_composite_backups_v31')!);
// Factory Layout Restoration v1 turns G to landscape on purpose: geometry is compared with the pre-restoration state (compact rollback delta).
const preRestoration=(d:any,s:{get(k:string):string|null|undefined})=>{const b=JSON.parse(s.get('sevago_factory2_restoration_backups_v1')??'{}')[d.id];return b?rollbackRestoration(d,b):d;};
const close=(a:number,b:number)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
test('Backup before V3 migration; preserve all original geometry, Seat identities/mappings and runtime on G/L1/L2',()=>{
 const prior=JSON.parse(original);for(const s of prior)assert.deepEqual(JSON.parse(JSON.stringify(SEATS.find(x=>x.id===s.id))),s);assert.equal(JSON.stringify(FLOOR_LAYOUTS),plans);
 for(const d of docs){assert.equal(validateLayout(d),null);const old=snap[d.id].layout,g=preRestoration(d,store);for(const o of old.objects){const n=g.objects.find(x=>x.id===o.id)!;assert(n);for(const k of ['x','y','w','h','rotation','businessRef'] as const)assert.deepEqual(n[k],o[k]);}
  const seen=new Set<string>();for(const p of d.objects.filter(isComposite)){for(const id of workstationSeatIds(p)){assert(!seen.has(id));seen.add(id);const c=d.objects.find(c=>c.businessRef?.type==='SEAT'&&c.businessRef.id===id)!;assert.equal(c.parentId,p.id);assert(c.seatAnchor);const world=worldFromAnchor(p,c.seatAnchor!);close(c.x,world.x);close(c.y,world.y);}}
 }
 const ids=SEATS.map(s=>s.id),before=store.get('sevago_layout_builder_v1');ensureExistingLayouts();assert.deepEqual(SEATS.map(s=>s.id),ids);assert.equal(store.get('sevago_layout_builder_v1'),before);
});
let doc=docs[0],parent:any;
test('All seven registry components drop with real empty child Seats; no live master mutation before Save',()=>{
 const count=SEATS.length;for(const [id,entry] of Object.entries(WORKSTATION_REGISTRY)){const object={id:`qa-${id}`,typeId:id,x:800,y:1200,w:100,h:50,rotation:0,locked:false,hidden:false,zIndex:99,layer:'PHYSICAL'} as any;doc=createComposite(doc,object,SEATS);const p=doc.objects.find(x=>x.id===object.id)!;assert(isComposite(p));const children=doc.objects.filter(c=>c.parentId===p.id);assert.equal(children.length,entry.defaults.seatsA+entry.defaults.seatsB);for(const c of children){const model=doc.mockMasterData!.seats.find(s=>s.id===c.businessRef?.id)!;assert.equal(model.workerId,null);assert.deepEqual(model.bags,[]);assert(c.seatAnchor);}}
 assert.equal(SEATS.length,count);parent=doc.objects.find(x=>x.id==='qa-double-workbench')!;
});
const live=()=>[...SEATS,...(doc.mockMasterData?.seats??[])];
test('Auto Size 4 → 6 → 8 → 10, unequal sides, no collisions, Fixed Size minimum and anchor transforms',()=>{
 let last=parent.h;const originalIds=workstationSeatIds(parent);
 for(const n of [6,8,10]){doc=configureComposite(doc,parent,{...compositeParameters(parent),seatsA:n/2,seatsB:n/2},live());parent=doc.objects.find(x=>x.id===parent.id)!;assert.equal(workstationSeatIds(parent).length,n);assert(parent.h>last);last=parent.h;assert(originalIds.every(id=>workstationSeatIds(parent).includes(id)));}
 doc=configureComposite(doc,parent,{...compositeParameters(parent),seatsA:3,seatsB:7},live());parent=doc.objects.find(x=>x.id===parent.id)!;
 for(const side of ['A','B']){const children=doc.objects.filter(c=>c.parentId===parent.id&&c.seatAnchor?.side===side).sort((a,b)=>a.y-b.y);for(let i=1;i<children.length;i++)assert(children[i].y-children[i-1].y>=52);}
 const min=compositeGeometry(compositeParameters(parent)).minimum;doc=updateCompositeGeometry(doc,[{id:parent.id,h:20,w:10}]);parent=doc.objects.find(x=>x.id===parent.id)!;assert(parent.h>=min);assert(parent.w>=40);assert.equal(compositeParameters(parent).sizing,'fixed');
 const before=doc.objects.filter(c=>c.parentId===parent.id);doc=updateCompositeGeometry(doc,[{id:parent.id,x:parent.x+40,y:parent.y+20,rotation:90}]);parent=doc.objects.find(x=>x.id===parent.id)!;for(const c of doc.objects.filter(c=>c.parentId===parent.id)){assert.deepEqual(c.businessRef,before.find(x=>x.id===c.id)!.businessRef);assert.deepEqual(c.seatAnchor,before.find(x=>x.id===c.id)!.seatAnchor);close(c.x,worldFromAnchor(parent,c.seatAnchor!).x);}
 const box=compositeBounds(parent,doc.objects);assert(box.w>=parent.h);assert(box.h>=parent.w);
});
test('Left / Right / Both, Flip and orientation reuse all Seat IDs with occupied runtime and keep overlays upright',()=>{
 const ids=workstationSeatIds(parent),occupied=live().map(s=>ids.includes(s.id)?{...s,workerId:'worker-demo',bags:[{id:'held',status:'ON'}] as any}:s);const runtime=JSON.stringify(occupied);
 for(const placement of ['left','right','both'] as const){const total=ids.length;doc=configureComposite(doc,parent,{...compositeParameters(parent),placement,seatsA:placement==='right'?0:placement==='both'?3:total,seatsB:placement==='left'?0:placement==='both'?7:total},occupied);parent=doc.objects.find(x=>x.id===parent.id)!;assert.deepEqual(workstationSeatIds(parent).slice().sort(),ids.slice().sort());}
 for(const orientation of ['vertical','horizontal'] as const){doc=configureComposite(doc,parent,{...compositeParameters(parent),flipped:!compositeParameters(parent).flipped,orientation},occupied);parent=doc.objects.find(x=>x.id===parent.id)!;assert.deepEqual(workstationSeatIds(parent).slice().sort(),ids.slice().sort());}
 assert.equal(JSON.stringify(occupied),runtime);for(const s of projectSeats(occupied,[doc]).filter(s=>ids.includes(s.id)))assert.equal(s.layoutGeometry!.rotation,0);
 assert.throws(()=>configureComposite(doc,parent,{...compositeParameters(parent),seatsA:0,seatsB:0},occupied),/Không thể bỏ/);
});
test('Duplicate cluster creates fresh Parent/Seat IDs, preserves anchors and WC, never clones Worker/Machine/Bag custody',()=>{
 const ids=workstationSeatIds(parent),occupied=live().map(s=>ids.includes(s.id)?{...s,workerId:'assigned-worker',machineId:'assigned-machine',bags:[{id:'owned-bag',status:'ON'}] as any}:s),runtime=JSON.stringify(occupied),result=duplicateComposites(doc,[parent],occupied),clone=result.layout.objects.find(o=>o.id===result.selectedIds[0])!;assert.notEqual(clone.id,parent.id);const children=result.layout.objects.filter(c=>c.parentId===clone.id);assert.equal(children.length,ids.length);assert(workstationSeatIds(clone).every(id=>!ids.includes(id)));assert.deepEqual(children.map(c=>c.seatAnchor),ids.map(id=>doc.objects.find(c=>c.parentId===parent.id&&c.businessRef?.id===id)!.seatAnchor));for(const c of children){const s=result.layout.mockMasterData!.seats.find(s=>s.id===c.businessRef!.id)!;assert.equal(s.workerId,null);assert.equal(s.machineId,null);assert.deepEqual(s.bags,[]);}assert.equal(validateLayout(result.layout),null);assert.equal(JSON.stringify(occupied),runtime);
});
test('Upright Seat hit areas stay disjoint at 45 degrees; invalid Parent/Anchor/membership cannot save',()=>{
 const rotated=updateCompositeGeometry(doc,[{id:parent.id,rotation:45}]),children=rotated.objects.filter(o=>o.parentId===parent.id);
 for(let i=0;i<children.length;i++)for(let j=i+1;j<children.length;j++)assert(Math.abs(children[i].x-children[j].x)>=44||Math.abs(children[i].y-children[j].y)>=44);
 const child=children[0];
 for(const patch of [{parentId:'missing-parent'},{seatAnchor:{...child.seatAnchor!,x:NaN}},{x:child.x+1}])assert(validateLayout({...rotated,objects:rotated.objects.map(o=>o.id===child.id?{...o,...patch}:o)}));
 assert(validateLayout({...rotated,objects:rotated.objects.map(o=>o.id===parent.id?{...o,config:{...o.config,workstationSeatIds:[]}}:o)}));
});
test('Legacy name and Flip preserve the original table size and manual anchors without reflow',()=>{
 const legacy=docs[0].objects.find(isComposite)!,children=docs[0].objects.filter(o=>o.parentId===legacy.id),cfg=compositeParameters(legacy);
 const renamed=configureComposite(docs[0],{...legacy,displayName:'Tên mới'},cfg,SEATS),root=renamed.objects.find(o=>o.id===legacy.id)!;
 assert.equal(root.w,legacy.w);assert.equal(root.h,legacy.h);
 for(const c of children){const n=renamed.objects.find(o=>o.id===c.id)!;assert.deepEqual(n.seatAnchor,c.seatAnchor);close(n.x,c.x);close(n.y,c.y);}
 const flipped=configureComposite(renamed,root,{...cfg,flipped:!cfg.flipped},SEATS),restored=configureComposite(flipped,flipped.objects.find(o=>o.id===root.id)!,cfg,SEATS);
 for(const c of children){const n=restored.objects.find(o=>o.id===c.id)!;close(n.x,c.x);close(n.y,c.y);}assert.equal(flipped.objects.find(o=>o.id===root.id)!.w,legacy.w);
});
test('Ambiguous unowned Seat remains unresolved; never grouped to the neighbouring table by a tie',()=>{
 const source=docs[0],p=source.objects.find(isComposite)!,entity=SEATS.find(s=>s.wcId===p.config!.workstationWcId)!;const a={...p,id:'ambiguous-a',x:0,y:0,w:100,h:100,config:{...p.config,workstationSeatIds:[]}},b={...a,id:'ambiguous-b'};const s={id:'seat-ambiguous',typeId:'existing-seat',x:28,y:28,w:44,h:44,rotation:0,layer:'RUNTIME',locked:false,hidden:false,zIndex:3,businessRef:{type:'SEAT',id:entity.id}} as any;
 const input={...source,workstationMigration:undefined,objects:[a,b,s]};const next=migrateCompositeLayout(input,[{...entity,executionMode:'HUMAN_ONLY'}]);assert.equal(next.objects.find(o=>o.id===s.id)!.parentId,undefined);assert.equal(next.workstationMigration!.unresolved.length,1);assert.equal(next.workstationMigration!.unresolved[0].candidates.length,2);
});
test('Backup write failure stops migration before replacing a V2 document',()=>{
 const saved=new Map(store),key='sevago_layout_builder_v1',backupKey='sevago_factory2_composite_backups_v31';
 const old=[snap[docs[0].id].layout];store.set(key,JSON.stringify(old));store.delete(backupKey);const before=store.get(key),write=localStorage.setItem;
 try{localStorage.setItem=(k,v)=>{if(k===backupKey)throw new Error('backup quota');write(k,v);};assert.throws(()=>ensureExistingLayouts(),/backup quota/);assert.deepEqual(JSON.parse(store.get(key)!).find((d:any)=>d.id===old[0].id),JSON.parse(before!)[0]);}
 finally{localStorage.setItem=write;store.clear();for(const [k,v] of saved)store.set(k,v);}
});
const migration=docs.map(d=>({floor:d.floorId,parents:d.objects.filter(isComposite).length,children:d.objects.filter(o=>o.parentId).length,unresolved:d.workstationMigration!.unresolved}));console.log(JSON.stringify(migration.map(x=>({...x,unresolved:x.unresolved.length})),null,2));fs.writeFileSync('tests/factory-workstation-v31-data-results.json',JSON.stringify({at:new Date().toISOString(),results,migration},null,2));
