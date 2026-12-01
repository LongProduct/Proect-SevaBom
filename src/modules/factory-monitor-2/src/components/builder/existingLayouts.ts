/** Geometry-only bridge. Never stores or instantiates Workers, Machines or Bags. */
import { BUILDINGS, FLOORS, FLOOR_LAYOUTS, SEATS, WORKCENTERS, PRODUCTION_LINES } from '../../data/mockFactoryData';
import { FloorLayout, Seat } from '../../types/mes';
import { CanvasObject, LayoutDocument } from './builderTypes';
import { layoutStorage } from './layoutStorage';
import { ACTUAL_FLOOR_ID, ACTUAL_PLAN_SEED_VERSION } from '../../data/actualFloorPlans';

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
  return {id:`builtin:${floorId}`,name:`${BUILDINGS.find(b=>b.id===floor.buildingId)?.name} · ${floor.name}`,version:1,status:'PUBLISHED',floorId,buildingId:floor.buildingId,siteId:floor.siteId,canvasWidth:source.canvasWidth,canvasHeight:source.canvasHeight,objects,wcMappings:objects.filter(o=>o.businessRef?.type==='WC').map(o=>({wcId:o.businessRef!.id,objectId:o.id})),history:[],createdAt:now,updatedAt:now,
    seedVersion:ACTUAL_FLOORS.has(floorId)?ACTUAL_PLAN_SEED_VERSION:1,reference:source.reference};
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
    if(!stored){layoutStorage.save(builtInLayout(f.id));return;}
    if(!ACTUAL_FLOORS.has(f.id)||(stored.seedVersion??1)>=ACTUAL_PLAN_SEED_VERSION)return;
    const from=stored.seedVersion??1;
    const backupId=`backup:${f.id}:v${from}`;
    if(!layoutStorage.get(backupId)){
      const now=new Date().toISOString();
      layoutStorage.save({...stored,id:backupId,name:`${stored.name} · Sao lưu trước số hóa PDF (v${from})`,status:'DRAFT',updatedAt:now});
      try{localStorage.setItem(BACKUP_LOG_KEY,JSON.stringify([...layoutBackups(),{floorId:f.id,backupId,fromSeedVersion:from,toSeedVersion:ACTUAL_PLAN_SEED_VERSION,at:now}]));}catch{/* log is informational */}
    }
    layoutStorage.save(builtInLayout(f.id));
    const active=activeIds();
    if(active[f.id]&&active[f.id]!==id){
      const {[f.id]:_old,...rest}=active;
      try{localStorage.setItem(ACTIVE_KEY,JSON.stringify(rest));}catch{/* keep previous pointer */}
    }
  });
}
function activeIds():Record<string,string> {try{return JSON.parse(localStorage.getItem(ACTIVE_KEY)??'{}');}catch{return {};}}
export function currentLayout(floorId:string):LayoutDocument {
  return layoutStorage.get(activeIds()[floorId]) ?? layoutStorage.get(`builtin:${floorId}`) ?? builtInLayout(floorId);
}
export function activateLayout(layout:LayoutDocument) {
  localStorage.setItem(ACTIVE_KEY,JSON.stringify({...activeIds(),[layout.floorId]:layout.id}));
}
export function floorFromDocument(doc:LayoutDocument):FloorLayout {
  const base=clone(FLOOR_LAYOUTS[doc.floorId]);
  const result:FloorLayout={...base,canvasWidth:doc.canvasWidth,canvasHeight:doc.canvasHeight,zones:[],elements:[],benches:[],lineFrames:{},wcFrames:{},extraObjects:[],reference:doc.reference??base.reference};
  doc.objects.forEach(o=>{
    const kind=o.config?.sourceKind;
    const box={x:o.x,y:o.y,w:o.w,h:o.h,rotation:o.rotation,hidden:o.hidden};
    if(kind==='element')result.elements.push({...o.config!.source as any,...box,id:o.id,label:o.label});
    else if(kind==='bench')result.benches.push({...o.config!.source as any,...box,id:o.id,label:o.label});
    else if(kind==='zone') {if(!o.hidden)result.zones.push({...o.config!.source as any,...box,name:o.label});}
    if(o.businessRef?.type==='LINE')result.lineFrames[o.businessRef.id]=box;
    else if(o.businessRef?.type==='WC')result.wcFrames[o.businessRef.id]=box;
    else if(!['seat','element','bench','zone','line','wc'].includes(String(kind)) || !o.businessRef && ['seat','line','wc'].includes(String(kind)))result.extraObjects!.push(o);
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
    return {...s,x:o.x-(wc?.x??0),y:o.y-(wc?.y??0),layoutGeometry:{w:o.w,h:o.h,rotation:o.rotation,hidden:o.hidden}};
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
  }
  return null;
}
