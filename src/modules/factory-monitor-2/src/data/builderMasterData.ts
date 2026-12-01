/** Page-local, synthetic master definitions. Never connects to a Production API. */
import { FLOORS, SEATS, WORKCENTERS } from './mockFactoryData';
import type { LayoutDocument, CanvasObject } from '../components/builder/builderTypes';
import type { ProductionLine, ProductionUnit, Seat, Workcenter, ExecutionMode } from '../types/mes';

const KEY = 'sevago_factory2_master_ext_v1';
type Masters = NonNullable<LayoutDocument['mockMasterData']>;
const empty = (): Masters => ({ workcenters: [], seats: [] });
function read(): Masters {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    return raw && Array.isArray(raw.workcenters) && Array.isArray(raw.seats) ? raw : empty();
  } catch { return empty(); }
}
function install(data: Masters) {
  for (const wc of data.workcenters) {
    const floor = FLOORS.find(f => f.id === wc.floorId && f.siteId === wc.siteId && f.buildingId === wc.buildingId);
    if (!floor || WORKCENTERS.some(w => w.id === wc.id)) continue;
    WORKCENTERS.push(wc);
    floor.unitIds = [...new Set([...floor.unitIds, wc.unitId])];
  }
  for (const seat of data.seats) {
    if (!SEATS.some(s => s.id === seat.id) && WORKCENTERS.some(w => w.id === seat.wcId && w.floorId === seat.floorId)) SEATS.push(seat);
  }
}
export function restoreBuilderMasters() { install(read()); }
export function commitBuilderMasters(layout: LayoutDocument) {
  if (!layout.mockMasterData) return;
  const stored = read();
  const merge = <T extends {id:string}>(a:T[],b:T[]) => [...new Map([...a,...b].map(x => [x.id,x])).values()];
  const data = {workcenters:merge(stored.workcenters,layout.mockMasterData.workcenters),seats:merge(stored.seats,layout.mockMasterData.seats)};
  localStorage.setItem(KEY, JSON.stringify(data));
  install(data);
}

export function addMockPosition(layout: LayoutDocument, object: CanvasObject, unit: ProductionUnit, line: ProductionLine | undefined, mode: ExecutionMode, count: number): LayoutDocument {
  if (unit.siteId !== layout.siteId || line && (line.floorId !== layout.floorId || line.unitId !== unit.id)) throw new Error('Unit / Line không thuộc tầng hiện tại.');
  const suffix = crypto.randomUUID();
  const wcId = `wc-builder-${suffix}`;
  const wc: Workcenter = {id:wcId,code:`MOCK_WC_${suffix.slice(0,8)}`,name:`${object.label ?? 'Vị trí mới'} (mock)`,parentType:line?'LINE':'UNIT',parentId:line?.id??unit.id,unitId:unit.id,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,executionMode:mode,configStatus:'ACTIVE',x:object.x,y:object.y,w:Math.max(60,object.w),h:Math.max(60,object.h),columns:Math.min(count,4),operationName:'Vị trí bổ sung (demo)'};
  const seats:Seat[] = Array.from({length:Math.max(1,Math.min(24,Math.floor(count)))},(_,i)=>({id:`seat-builder-${suffix}-${i+1}`,code:`${wc.code}_S${i+1}`,name:`${wc.name} · ${i+1}`,wcId,unitId:unit.id,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,configStatus:'ACTIVE',executionMode:mode,x:8+(i%4)*48,y:24+Math.floor(i/4)*48,row:Math.floor(i/4),col:i%4,workerId:null,machineId:null,overlayWorkerId:null,bags:[],audit:{createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),createdBy:'Demo Builder',updatedBy:'Demo Builder'}}));
  wc.w=Math.max(wc.w,16+Math.min(seats.length,4)*48);wc.h=Math.max(wc.h,32+Math.ceil(seats.length/4)*48);
  const z = Math.max(0,...layout.objects.map(o=>o.zIndex))+1;
  const frame:CanvasObject={id:`wc:${wcId}`,typeId:'existing-wc',x:wc.x,y:wc.y,w:wc.w,h:wc.h,rotation:0,label:wc.code,layer:'PRODUCTION',zIndex:z,locked:false,hidden:false,businessRef:{type:'WC',id:wc.id},config:{sourceKind:'wc',parentId:wc.parentId}};
  const nodes:CanvasObject[]=seats.map((s,i)=>({id:`seat:${s.id}`,typeId:'existing-seat',x:wc.x+s.x,y:wc.y+s.y,w:44,h:44,rotation:0,label:s.code,layer:'RUNTIME',zIndex:z+i+1,locked:false,hidden:false,businessRef:{type:'SEAT',id:s.id},config:{sourceKind:'seat',parentId:wc.id}}));
  return {...layout,mockMasterData:{workcenters:[...(layout.mockMasterData?.workcenters??[]),wc],seats:[...(layout.mockMasterData?.seats??[]),...seats]},objects:[...layout.objects.map(o=>o.id===object.id?{...o,config:{...o.config,mockWcId:wc.id}}:o),frame,...nodes],wcMappings:[...layout.wcMappings,{wcId:wc.id,objectId:frame.id}]};
}
