/** Geometry-only bridge. Never stores or instantiates Workers, Machines or Bags. */
import { BUILDINGS, FLOORS, FLOOR_LAYOUTS, SEATS, WORKCENTERS, PRODUCTION_LINES } from '../../data/mockFactoryData';
import { FloorLayout, Seat } from '../../types/mes';
import { CanvasObject, LayoutDocument } from './builderTypes';
import { layoutStorage } from './layoutStorage';
import { ACTUAL_FLOOR_ID, ACTUAL_PLAN_SEED_VERSION } from '../../data/actualFloorPlans';
import { linkLegacyWorkstations, workstationKind, workstationSeatIds, specialKinds } from '../../utils/functionalWorkstations';
import { syncWorkstationSeats, commitBuilderMasters } from '../../data/builderMasterData';
import { PRODUCTION_UNITS } from '../../data/mockFactoryData';
import { workstationSeatPositions } from '../../utils/workstationSeats';
import { migrateCompositeLayout, projectCompositeChildren } from '../../utils/compositeWorkstations';
import { isComposite, worldFromAnchor } from '../../utils/workstationRegistry';
import {upgradeWorkstationsV32,validateSpecialObject,assignManagementSeating,MANAGEMENT_ANCHOR_VERSION} from '../../utils/specialWorkstations';
import { MACHINE_GRID_VERSION, isMachineGrid, machineGridDelta, migrateMachineGrids, validateMachineGrids } from '../../utils/machineGrid';
import { NAVIGATION_VERSION, isNavObject, migrateNavigation, navigationDelta } from '../../utils/navigation';
import {attachMachineOperators,backupMachineOperators,machineObjectType,operatorSide} from '../../utils/machineComponent';
import {LAYOUT_RESTORATION_VERSION,restoreFactoryLayout,restorationDelta} from '../../utils/layoutRestoration';

/** Floors whose built-in geometry now comes from the digitised PDFs. */
const ACTUAL_FLOORS = new Set(Object.values(ACTUAL_FLOOR_ID));
const BACKUP_LOG_KEY = 'sevago_factory2_layout_backups_v1';
const ACTIVE_KEY = 'sevago_factory2_active_layouts_v1';
const clone = <T,>(v:T):T => JSON.parse(JSON.stringify(v));
export function builtInLayout(floorId:string):LayoutDocument {
  const floor = FLOORS.find(f=>f.id===floorId);
  const source = FLOOR_LAYOUTS[floorId];
  if(!floor||!source){
    const now=new Date().toISOString();
    return {id:`builtin:${floorId}`,name:`Floor ${floorId}`,version:1,status:'PUBLISHED',floorId,buildingId:'',siteId:'',canvasWidth:1800,canvasHeight:900,objects:[],wcMappings:[],history:[],createdAt:now,updatedAt:now};
  }
  const objects:CanvasObject[]=[];
  function add(kind:string,id:string,box:{x:number;y:number;w:number;h:number},label?:string,ref?:CanvasObject['businessRef'],sourceData?:unknown,parentId?:string) {
    objects.push({id,typeId:`existing-${kind}`,...box,rotation:(box as {rotation?:number}).rotation??0,label,locked:false,hidden:false,zIndex:objects.length,layer:kind==='seat'?'RUNTIME':kind==='line'||kind==='wc'?'PRODUCTION':'PHYSICAL',businessRef:ref,config:{sourceKind:kind,source:clone(sourceData??{}),parentId}});
  }
  source.zones.forEach(z=>add('zone',z.id,z,z.name,z.unitId?{type:'UNIT',id:z.unitId}:undefined,z));
  source.elements.forEach(e=>add('element',e.id,e,e.label,undefined,e));
  source.benches.forEach(b=>add('bench',b.id,b,b.label,undefined,b,b.wcId));
  Object.entries(source.lineFrames).forEach(([id,box])=>add('line',`line:${id}`,box,PRODUCTION_LINES.find(l=>l.id===id)?.name,{type:'LINE',id},undefined,PRODUCTION_LINES.find(l=>l.id===id)?.unitId));
  Object.entries(source.wcFrames).forEach(([id,box])=>add('wc',`wc:${id}`,box,WORKCENTERS.find(w=>w.id===id)?.code,{type:'WC',id},undefined,WORKCENTERS.find(w=>w.id===id)?.parentId));
  SEATS.filter(s=>s.floorId===floorId).forEach(s=>{const wc=source.wcFrames[s.wcId];if(wc)add('seat',`seat:${s.id}`,{x:wc.x+s.x,y:wc.y+s.y,w:44,h:44},s.code,{type:'SEAT',id:s.id},undefined,s.wcId);});
  const now='2026-12-01T00:00:00.000Z';
  return linkLegacyWorkstations({id:`builtin:${floorId}`,name:`${BUILDINGS.find(b=>b.id===floor.buildingId)?.name} · ${floor.name}`,version:1,status:'PUBLISHED',floorId,buildingId:floor.buildingId,siteId:floor.siteId,canvasWidth:source.canvasWidth,canvasHeight:source.canvasHeight,objects,wcMappings:objects.filter(o=>o.businessRef?.type==='WC').map(o=>({wcId:o.businessRef!.id,objectId:o.id})),history:[],createdAt:now,updatedAt:now,
    seedVersion:ACTUAL_FLOORS.has(floorId)?ACTUAL_PLAN_SEED_VERSION:1,reference:source.reference}, SEATS);
}
/** Fill formerly unmapped demo production tables without changing any existing identity or runtime. */
function completeWorkstationLayout(input:LayoutDocument):LayoutDocument {
  if(!ACTUAL_FLOORS.has(input.floorId)) return input;
  let doc = linkLegacyWorkstations(input, SEATS);
  for (const o of doc.objects) {
    const kind = workstationKind(o);
    if (!kind || specialKinds.has(kind) || workstationSeatIds(o).length) continue;
    const wc = WORKCENTERS.filter(w => w.floorId === doc.floorId).sort((a,b) => Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
    const unit = PRODUCTION_UNITS.find(u => u.id === wc?.unitId);
    if (!unit) continue;
    // Stable ids make migration repeatable across reloads and independent layouts.
    const positions = workstationSeatPositions(o, {kind:kind==='double'?'double':'single', seatsA:1,seatsB:kind==='double'?1:0});
    const next = syncWorkstationSeats(doc, o, positions, {unit, mode:'HUMAN_ONLY'}, SEATS, {seatsA:1,seatsB:kind==='double'?1:0});
    const created = next.mockMasterData!;
    const newWc = created.workcenters.find(w => !doc.mockMasterData?.workcenters.some(x=>x.id===w.id));
    const replacements = new Map<string,string>(newWc ? [[newWc.id,`wc-builder-workstation-${o.id}`]] : []);
    if(newWc) replacements.set(newWc.code,`MOCK_WS_${o.id.toUpperCase().replace(/[^A-Z0-9]+/g,'_')}`);
    created.seats.filter(s=>!doc.mockMasterData?.seats.some(x=>x.id===s.id)).forEach((s,i)=>replacements.set(s.id,`seat-builder-workstation-${o.id}-${i+1}`));
    // Only UUID tokens generated by this migration are substituted; source ids/mapping are preserved.
    let json = JSON.stringify(next);
    for (const [from,to] of replacements) json=json.split(from).join(to);
    doc=JSON.parse(json);
  }
  commitBuilderMasters(doc);
  return doc;
}
export interface LayoutBackupRecord { floorId:string; backupId:string; fromSeedVersion:number; toSeedVersion:number; at:string }
export function layoutBackups():LayoutBackupRecord[] {try{return JSON.parse(localStorage.getItem(BACKUP_LOG_KEY)??'[]');}catch{return [];}}
/**
 * Registers every floor's built-in layout. When a floor's built-in geometry was
 * replaced by the digitised PDF plan, the previously stored built-in document is
 * first copied to `backup:<floorId>:v<n>` (never deleted), then refreshed. An
 * active pointer that still references the old geometry is moved to the new
 * built-in; user-created layouts stay in the registry untouched.
 */
export function ensureExistingLayouts() {
  FLOORS.forEach(f=>{
    const id=`builtin:${f.id}`;
    const stored=layoutStorage.get(id);
    if(!stored){layoutStorage.save(completeWorkstationLayout(builtInLayout(f.id)));return;}
    if(!ACTUAL_FLOORS.has(f.id)||(stored.seedVersion??1)>=ACTUAL_PLAN_SEED_VERSION){
      if(stored.objects.some(o=>workstationKind(o)&&o.config?.workstationVersion!==2))layoutStorage.save(completeWorkstationLayout(stored));
      return;
    }
    const from=stored.seedVersion??1;
    const backupId=`backup:${f.id}:v${from}`;
    if(!layoutStorage.get(backupId)){
      const now=new Date().toISOString();
      layoutStorage.save({...stored,id:backupId,name:`${stored.name} · Sao lưu trước số hóa PDF (v${from})`,status:'DRAFT',updatedAt:now});
      try{localStorage.setItem(BACKUP_LOG_KEY,JSON.stringify([...layoutBackups(),{floorId:f.id,backupId,fromSeedVersion:from,toSeedVersion:ACTUAL_PLAN_SEED_VERSION,at:now}]));}catch{/* log is informational */}
    }
    layoutStorage.save(completeWorkstationLayout(builtInLayout(f.id)));
    const active=activeIds();
    if(active[f.id]&&active[f.id]!==id){
      const {[f.id]:_old,...rest}=active;
      try{localStorage.setItem(ACTIVE_KEY,JSON.stringify(rest));}catch{/* keep previous pointer */}
    }
  });
  for(const doc of layoutStorage.list()) if(!doc.id.startsWith('backup:') && doc.objects.some(o=>workstationKind(o)&&o.config?.workstationVersion!==2)) layoutStorage.save(completeWorkstationLayout(doc));
  // Backup is written successfully before any Parent–Child migration is saved.
  for(const doc of layoutStorage.list()){
    if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||doc.workstationMigration?.version===3.1)continue;
    const key='sevago_factory2_composite_backups_v31';
    const backups=JSON.parse(localStorage.getItem(key)??'{}');
    backups.__state??={at:new Date().toISOString(),masters:localStorage.getItem('sevago_factory2_master_ext_v1'),runtime:localStorage.getItem('sevago_factory2_runtime_v1'),active:localStorage.getItem(ACTIVE_KEY)};
    if(!backups[doc.id]){backups[doc.id]={at:new Date().toISOString(),layout:doc};localStorage.setItem(key,JSON.stringify(backups));}
    layoutStorage.save(migrateCompositeLayout(doc,SEATS));
  }
  for(const doc of layoutStorage.list()){
    if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||doc.workstationEnhancementVersion===3.2)continue;
    const key='sevago_factory2_workstation_backups_v32',backups=JSON.parse(localStorage.getItem(key)??'{}');
    if(!backups[doc.id]){
      backups.__state??={at:new Date().toISOString(),masters:localStorage.getItem('sevago_factory2_master_ext_v1'),runtime:localStorage.getItem('sevago_factory2_runtime_v1'),active:localStorage.getItem(ACTIVE_KEY)};
      backups[doc.id]={at:new Date().toISOString(),layout:doc};localStorage.setItem(key,JSON.stringify(backups));
    }
    layoutStorage.save(upgradeWorkstationsV32(doc));
  }
  // Machine Grid V3.1 and Navigation V2 migrations are purely additive, so their rollback
  // records are compact deltas (rollbackMachineGrids / rollbackNavigation), written before
  // the migrated document replaces the stored one. Earlier full-document copies are compacted.
  const additive:[string,(d:LayoutDocument)=>boolean,(d:LayoutDocument)=>LayoutDocument,(d:LayoutDocument)=>object][]=[
    ['sevago_factory2_machine_grid_backups_v31',d=>d.machineGridMigration?.version===MACHINE_GRID_VERSION,d=>migrateMachineGrids(d,SEATS).layout,machineGridDelta],
    ['sevago_factory2_navigation_backups_v2',d=>d.navigationVersion===NAVIGATION_VERSION,migrateNavigation,navigationDelta],
  ];
  const runAdditive=([key,done,migrate,delta]:typeof additive[number])=>{
    const backups=JSON.parse(localStorage.getItem(key)??'{}');
    let compacted=false;
    for(const [id,rec] of Object.entries(backups) as [string,{at:string;layout?:LayoutDocument}][]){
      if(id==='__state'||!rec?.layout)continue;
      const current=layoutStorage.get(id);
      backups[id]={at:rec.at,...delta(current&&done(current)?current:migrate(rec.layout))};compacted=true;
    }
    if(compacted)localStorage.setItem(key,JSON.stringify(backups));
    for(const doc of layoutStorage.list()){
      if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||done(doc))continue;
      const next=migrate(doc);
      if(!backups[doc.id]){
        if(key.includes('machine_grid'))backups.__state??={at:new Date().toISOString(),masters:localStorage.getItem('sevago_factory2_master_ext_v1'),runtime:localStorage.getItem('sevago_factory2_runtime_v1'),active:localStorage.getItem(ACTIVE_KEY)};
        backups[doc.id]={at:new Date().toISOString(),...delta(next)};localStorage.setItem(key,JSON.stringify(backups));
      }
      layoutStorage.save(next);
    }
  };
  // Order: Machine Grid → unified Machine Component (operator anchors) → Navigation.
  runAdditive(additive[0]);
  // Machine Component: the operator Seat becomes a presentation child of its machine
  // (Seat entity / ID / mapping unchanged). Compact pre-state record is written first.
  for(const doc of layoutStorage.list()){
    if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||doc.machineComponentVersion===1)continue;
    const key='sevago_factory2_machine_component_backups_v1',backups=JSON.parse(localStorage.getItem(key)??'{}');
    backups.__state??={at:new Date().toISOString(),masters:localStorage.getItem('sevago_factory2_master_ext_v1'),runtime:localStorage.getItem('sevago_factory2_runtime_v1'),active:localStorage.getItem(ACTIVE_KEY)};
    if(!backups[doc.id]){backups[doc.id]={at:new Date().toISOString(),before:backupMachineOperators(doc,SEATS)};localStorage.setItem(key,JSON.stringify(backups));}
    layoutStorage.save(attachMachineOperators(doc,SEATS));
  }
  runAdditive(additive[1]);
  // Supervisor desk User Anchors: choose a free seating side for existing desks (metadata only).
  for(const doc of layoutStorage.list()){
    if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||doc.managementAnchorVersion===MANAGEMENT_ANCHOR_VERSION)continue;
    const {layout,changed}=assignManagementSeating(doc);
    const key='sevago_factory2_management_anchor_backups_v1',backups=JSON.parse(localStorage.getItem(key)??'{}');
    if(!backups[doc.id]){backups[doc.id]={at:new Date().toISOString(),kind:'delta',seatingAddedTo:changed};localStorage.setItem(key,JSON.stringify(backups));}
    layoutStorage.save(layout);
  }
  // Factory Layout Restoration v1: PDF equipment names, G landscape, free operator sides.
  // Compact before-delta (rollbackRestoration) is stored before the document is replaced.
  for(const doc of layoutStorage.list()){
    if(doc.id.startsWith('backup:')||!ACTUAL_FLOORS.has(doc.floorId)||doc.layoutRestorationVersion===LAYOUT_RESTORATION_VERSION)continue;
    const {layout,report}=restoreFactoryLayout(doc,SEATS);
    const key='sevago_factory2_restoration_backups_v1',backups=JSON.parse(localStorage.getItem(key)??'{}');
    // One record per restoration version (an earlier version's record is never overwritten).
    const slot=!backups[doc.id]?doc.id:backups[doc.id].version===LAYOUT_RESTORATION_VERSION?undefined:`${doc.id}#v${LAYOUT_RESTORATION_VERSION}`;
    if(slot&&!backups[slot]){backups[slot]={at:new Date().toISOString(),version:LAYOUT_RESTORATION_VERSION,report:{identified:report.identified.length,rotated:report.rotated,operatorMoves:report.operatorMoves.length,seatMoves:report.seatMoves.length},...restorationDelta(doc,layout)};localStorage.setItem(key,JSON.stringify(backups));}
    layoutStorage.save(layout);
  }
}
function activeIds():Record<string,string> {try{return JSON.parse(localStorage.getItem(ACTIVE_KEY)??'{}');}catch{return {};}}
export function currentLayout(floorId:string):LayoutDocument {
  const doc=layoutStorage.get(activeIds()[floorId]) ?? layoutStorage.get(`builtin:${floorId}`) ?? builtInLayout(floorId);
  return projectCompositeChildren(doc.objects.some(o=>workstationKind(o)&&o.config?.workstationVersion!==2)?linkLegacyWorkstations(doc,SEATS):doc);
}
export function activateLayout(layout:LayoutDocument) {
  localStorage.setItem(ACTIVE_KEY,JSON.stringify({...activeIds(),[layout.floorId]:layout.id}));
}
export function floorFromDocument(doc:LayoutDocument):FloorLayout {
  const base=clone(FLOOR_LAYOUTS[doc.floorId]);
  const result:FloorLayout={...base,canvasWidth:doc.canvasWidth,canvasHeight:doc.canvasHeight,zones:[],elements:[],benches:[],lineFrames:{},wcFrames:{},extraObjects:[],navigation:[],reference:doc.reference??base.reference};
  doc.objects.forEach(o=>{
    if(isMachineGrid(o))return; // grid structure is Builder-only; its machines are ordinary elements
    if(isNavObject(o)){if(!o.hidden)result.navigation!.push(o);return;} // Navigation Layer V2 (own layer)
    const kind=o.config?.sourceKind;
    const box={x:o.x,y:o.y,w:o.w,h:o.h,rotation:o.rotation,hidden:o.hidden};
    const workstationMapping=o.config?.workstationWcId?{wcId:String(o.config.workstationWcId),unmapped:false}:{};
    if(machineObjectType(o)){const seatId=(o.config?.source as any)?.seatId??o.config?.companionSeatId??(o.businessRef?.type==='SEAT'?o.businessRef.id:undefined),seat=[...SEATS,...(doc.mockMasterData?.seats??[])].find(s=>s.id===seatId);result.elements.push({...o.config?.source as any,...box,id:o.id,type:machineObjectType(o)!,seatId,wcId:seat?.wcId??(o.config?.source as any)?.wcId,operatorSide:operatorSide(o),label:o.displayName??o.label});}
    else if(kind==='element')result.elements.push({...o.config!.source as any,...box,...workstationMapping,id:o.id,label:o.displayName??o.label,workstation:{...(o.config!.source as any)?.workstation,...o.config}});
    else if(kind==='bench')result.benches.push({...o.config!.source as any,...box,...workstationMapping,id:o.id,label:o.displayName??o.label,workstation:{...(o.config!.source as any)?.workstation,...o.config}});
    else if(kind==='zone') {if(!o.hidden)result.zones.push({...o.config!.source as any,...box,name:o.displayName??o.label});}
    if(o.businessRef?.type==='LINE')result.lineFrames[o.businessRef.id]=box;
    else if(o.businessRef?.type==='WC')result.wcFrames[o.businessRef.id]=box;
    else if(!machineObjectType(o)&&(!['seat','element','bench','zone','line','wc'].includes(String(kind)) || !o.businessRef && ['seat','line','wc'].includes(String(kind))))result.extraObjects!.push(o);
  });
  // Removed mapped geometry stays hidden; runtime entities themselves remain intact.
  Object.entries(base.lineFrames).forEach(([id,b])=>{if(!result.lineFrames[id])result.lineFrames[id]={...b,hidden:true};});
  Object.entries(base.wcFrames).forEach(([id,b])=>{if(!result.wcFrames[id])result.wcFrames[id]={...b,hidden:true};});
  return result;
}
export function projectSeats(seats:Seat[],documents:LayoutDocument[]):Seat[] {
  const map=new Map<string,{object:CanvasObject,doc:LayoutDocument}>();
  documents.forEach(doc=>doc.objects.forEach(object=>{if(object.businessRef?.type==='SEAT')map.set(object.businessRef.id,{object,doc});}));
  return seats.map(s=>{const found=map.get(s.id);if(!found)return {...s,layoutGeometry:{w:44,h:44,rotation:0,hidden:true}};
    const {object:o,doc}=found;const wc=doc.objects.find(o=>o.businessRef?.type==='WC'&&o.businessRef.id===s.wcId);
    const parent=o.parentId?doc.objects.find(p=>p.id===o.parentId):undefined;
    return {...s,x:o.x-(wc?.x??0),y:o.y-(wc?.y??0),layoutGeometry:{w:o.w,h:o.h,rotation:parent&&isComposite(parent)?0:o.rotation,hidden:Boolean(o.hidden||parent?.hidden)}};
  });
}
export function validateLayout(layout:LayoutDocument):string|null {
  const floor=FLOORS.find(f=>f.id===layout.floorId);
  if(!floor||floor.siteId!==layout.siteId||floor.buildingId!==layout.buildingId)return 'Site / Building / Floor không hợp lệ.';
  if(!layout.name.trim()||![layout.canvasWidth,layout.canvasHeight].every(n=>Number.isFinite(n)&&n>0))return 'Tên hoặc kích thước Layout không hợp lệ.';
  const wcs=[...WORKCENTERS,...(layout.mockMasterData?.workcenters??[])];
  const seats=[...SEATS,...(layout.mockMasterData?.seats??[])];
  const ids=new Set<string>(),refs=new Set<string>();
  for(const o of layout.objects){
    const specialError=validateSpecialObject(o);if(specialError)return specialError;
    if(!o.id||ids.has(o.id))return 'Object ID bị trùng hoặc thiếu.';ids.add(o.id);
    if(![o.x,o.y,o.w,o.h,o.rotation].every(Number.isFinite)||o.w<=0||o.h<=0)return 'Tọa độ hoặc kích thước object không hợp lệ.';
    if(o.businessRef){
      const ref=o.businessRef,key=`${ref.type}:${ref.id}`;
      if(refs.has(key))return 'Business mapping bị trùng. Mỗi entity chỉ có một vị trí trong Layout.';refs.add(key);
      const valid=ref.type==='WC'?wcs.some(w=>w.id===ref.id&&w.floorId===layout.floorId):ref.type==='SEAT'?seats.some(s=>s.id===ref.id&&s.floorId===layout.floorId):ref.type==='LINE'?PRODUCTION_LINES.some(l=>l.id===ref.id&&l.floorId===layout.floorId):floor.unitIds.includes(ref.id);
      if(!valid)return 'Mapping không thuộc tầng hiện tại hoặc không tồn tại.';
    }
  }
  for(const m of layout.wcMappings)if(!layout.objects.some(o=>o.id===m.objectId&&o.businessRef?.type==='WC'&&o.businessRef.id===m.wcId)||!wcs.some(w=>w.id===m.wcId&&w.floorId===layout.floorId))return 'WC mapping không hợp lệ.';
  for(const o of layout.objects.filter(o=>o.businessRef?.type==='SEAT')){
    const seat=seats.find(s=>s.id===o.businessRef!.id);
    if(!layout.objects.some(o=>o.businessRef?.type==='WC'&&o.businessRef.id===seat?.wcId))return 'Seat cần có WC tương ứng trong cùng Layout.';
    if(o.parentId){
      const parent=layout.objects.find(p=>p.id===o.parentId);
      if(!parent||!isComposite(parent)||!o.seatAnchor||![o.seatAnchor.x,o.seatAnchor.y].every(Number.isFinite))return 'Parent / Seat Anchor không hợp lệ.';
      if(!workstationSeatIds(parent).includes(o.businessRef!.id))return 'Seat không nằm trong membership của Parent.';
      const world=worldFromAnchor(parent,o.seatAnchor);if(Math.abs(world.x-o.x)>1e-6||Math.abs(world.y-o.y)>1e-6)return 'Tọa độ Seat không khớp anchor của Parent.';
    }
  }
  const gridError=validateMachineGrids(layout);if(gridError)return gridError;
  for(const parent of layout.objects.filter(isComposite)){
    const children=layout.objects.filter(o=>o.parentId===parent.id),ids=workstationSeatIds(parent);
    if(ids.length!==children.length||new Set(ids).size!==ids.length||children.some(o=>o.businessRef?.type!=='SEAT'||!ids.includes(o.businessRef.id)))return 'Membership Workstation bị trùng hoặc thiếu Seat.';
  }
  return null;
}
