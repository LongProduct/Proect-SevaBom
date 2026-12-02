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
  // Only Builder-created, unoccupied Seats are ever removed (checked before staging).
  const removed = new Set((layout.mockMasterData.removedSeatIds ?? []).filter(id => id.startsWith('seat-builder-')));
  const data = {workcenters:merge(stored.workcenters,layout.mockMasterData.workcenters),seats:merge(stored.seats,layout.mockMasterData.seats).filter(s => !removed.has(s.id))};
  localStorage.setItem(KEY, JSON.stringify(data));
  for (let i = SEATS.length - 1; i >= 0; i--) if (removed.has(SEATS[i].id)) SEATS.splice(i, 1);
  install(data);
}

const occupied = (s: Seat | undefined) => Boolean(s && (s.workerId || s.overlayWorkerId || s.machineId || s.bags.length));

/**
 * Parametric workstation: create / update the Seats of one Single or Double workbench.
 * - Seats already generated for this bench are kept (re-positioned), never duplicated.
 * - Surplus Seats are removed only when they hold no Worker, Machine or Bag (live runtime).
 * - New Seats map into the chosen Workcenter of this floor, or a new mock Workcenter.
 * Staged in the layout; becomes master data on Save (like other Builder positions).
 */
export function syncWorkstationSeats(
  layout: LayoutDocument,
  object: CanvasObject,
  positions: { x: number; y: number; side?: 'A'|'B'; index?:number }[],
  target: { wcId: string } | { unit: ProductionUnit; line?: ProductionLine; mode: ExecutionMode },
  liveSeats: Seat[],
  workstation: Record<string, unknown>,
): LayoutDocument {
  const existingIds = (object.config?.workstationSeatIds as string[] | undefined) ?? [];
  if (positions.length > 40 || !positions.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) throw new Error('Cấu hình Seat không hợp lệ (tối đa 20 Seat mỗi mặt).');
  const liveById = new Map(liveSeats.map(s => [s.id, s]));
  const staged = layout.mockMasterData ?? { workcenters: [], seats: [] };
  const allWcs = [...WORKCENTERS, ...staged.workcenters];
  const keyed=positions.every(p=>p.side!==undefined&&p.index!==undefined);
  const double=workstation.compositeVersion===3.1||object.typeId==='double-workbench'||object.config?.workstationKind==='double'||(object.config?.source as any)?.type==='DOUBLE_BENCH';
  const previousKeys=(object.config?.workstationSeatKeys as string[])??existingIds.map((_,i)=>double?(i<Number(object.config?.seatsA??Math.ceil(existingIds.length/2))?`A${i}`:`B${i-Number(object.config?.seatsA??Math.ceil(existingIds.length/2))}`):`S${i}`);
  const keys=positions.map((p,i)=>keyed?(double?`${p.side}${p.index}`:`S${p.index}`):previousKeys[i]??`S${i}`);
  const byKey=new Map(previousKeys.map((key,i)=>[key,existingIds[i]]));
  const retained=keyed?keys.map(k=>byKey.get(k)):positions.map((_,i)=>existingIds[i]);
  if(workstation.compositeVersion===3.1){
    const unused=existingIds.filter(id=>!retained.includes(id));
    for(let i=0;i<retained.length;i++)if(!retained[i]&&unused.length)retained[i]=unused.shift();
  }
  const surplus = existingIds.filter(id=>!retained.includes(id));
  const busy = surplus.filter(id => occupied(liveById.get(id)));
  if (busy.length) throw new Error(`Không thể bỏ ${busy.length} Seat đang có nhân viên, máy hoặc Bag. Gỡ nguồn lực / chuyển Bag trước.`);
  // Original master identities remain available for remapping even when their empty geometry is removed.

  let wc: Workcenter | undefined;
  let newWc: Workcenter | undefined;
  const existingWcId = object.config?.workstationWcId as string | undefined;
  if (existingWcId) wc = allWcs.find(w => w.id === existingWcId);
  if (!wc && 'wcId' in target) wc = allWcs.find(w => w.id === target.wcId && w.floorId === layout.floorId);
  if (!wc && 'unit' in target) {
    const { unit, line, mode } = target;
    if (unit.siteId !== layout.siteId || (line && (line.floorId !== layout.floorId || line.unitId !== unit.id))) throw new Error('Unit / Line không thuộc tầng hiện tại.');
    const suffix = crypto.randomUUID();
    newWc = {id:`wc-builder-${suffix}`,code:`MOCK_WC_${suffix.slice(0,8)}`,name:`${object.displayName ?? object.label ?? 'Bàn thao tác'} (mock)`,parentType:line?'LINE':'UNIT',parentId:line?.id??unit.id,unitId:unit.id,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,executionMode:mode,configStatus:'ACTIVE',x:object.x,y:object.y,w:object.w,h:object.h,columns:2,operationName:`${object.displayName ?? object.label ?? 'Bàn thao tác'} (demo)`};
    wc = newWc;
  }
  if (!wc) throw new Error('Chọn Workcenter của tầng hiện tại hoặc tạo Workcenter mock.');

  const keep = retained.filter((id):id is string=>Boolean(id));
  const used = new Set([...SEATS, ...staged.seats].filter(s => s.wcId === wc!.id).map(s => s.code));
  const newSeats: Seat[] = [];
  for (let i = keep.length; i < positions.length; i++) {
    let k = used.size + newSeats.length + 1, code = `${wc.code}_W${String(k).padStart(2, '0')}`;
    while (used.has(code)) code = `${wc.code}_W${String(++k).padStart(2, '0')}`;
    used.add(code);
    const now = new Date().toISOString();
    newSeats.push({id:`seat-builder-${crypto.randomUUID()}`,code,name:`${object.displayName ?? object.label ?? 'Bàn thao tác'} · ${i + 1}`,wcId:wc.id,unitId:wc.unitId,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,configStatus:'ACTIVE',executionMode:wc.executionMode,x:0,y:0,row:i,col:0,workerId:null,machineId:null,overlayWorkerId:null,bags:[],audit:{createdAt:now,updatedAt:now,createdBy:'Demo Builder',updatedBy:'Demo Builder'}});
  }
  let newIndex=0;
  const seatIds = retained.map(id=>id??newSeats[newIndex++].id);
  const seatObjIds = new Set(seatIds.map(id => `seat:${id}`));
  const removedObj = new Set(surplus.map(id => `seat:${id}`));
  const z = Math.max(0, ...layout.objects.map(o => o.zIndex)) + 1;
  // WC frame covers bench + its seats
  const boxes = [{ x: object.x, y: object.y, w: object.w, h: object.h }, ...positions.map(p => ({ x: p.x, y: p.y, w: 44, h: 44 }))];
  const fx = Math.min(...boxes.map(b => b.x)) - 6, fy = Math.min(...boxes.map(b => b.y)) - 6;
  const fw = Math.max(...boxes.map(b => b.x + b.w)) + 6 - fx, fh = Math.max(...boxes.map(b => b.y + b.h)) + 6 - fy;
  let objects = layout.objects.filter(o => !removedObj.has(o.id)).map(o => {
    if (o.id === object.id) {
      const cfg = { ...o.config, ...workstation, workstationSeatIds: seatIds, workstationSeatKeys:keys, workstationWcId: wc!.id };
      return o.config?.sourceKind === 'element'
        ? { ...o, config: { ...cfg, source: { ...(o.config?.source as object), workstation } } }
        : { ...o, config: { ...cfg, ...workstation } };
    }
    const idx = seatIds.findIndex(id => o.id === `seat:${id}`);
    if (idx >= 0) return { ...o, x: positions[idx].x, y: positions[idx].y };
    if (o.businessRef?.type === 'WC' && o.businessRef.id === wc!.id && newWc) return { ...o, x: fx, y: fy, w: fw, h: fh };
    return o;
  });
  if (newWc) objects.push({id:`wc:${newWc.id}`,typeId:'existing-wc',x:fx,y:fy,w:fw,h:fh,rotation:0,label:newWc.code,layer:'PRODUCTION',zIndex:z,locked:false,hidden:false,businessRef:{type:'WC',id:newWc.id},config:{sourceKind:'wc',parentId:newWc.parentId}});
  else if (!objects.some(o => o.businessRef?.type === 'WC' && o.businessRef.id === wc!.id)) {
    objects.push({id:`wc:${wc.id}`,typeId:'existing-wc',x:fx,y:fy,w:fw,h:fh,rotation:0,label:wc.code,layer:'PRODUCTION',zIndex:z,locked:false,hidden:false,businessRef:{type:'WC',id:wc.id},config:{sourceKind:'wc',parentId:wc.parentId}});
  }
  newSeats.forEach((s, i) => {
    const p = positions[seatIds.indexOf(s.id)];
    objects.push({id:`seat:${s.id}`,typeId:'existing-seat',x:p.x,y:p.y,w:44,h:44,rotation:0,label:s.code,layer:'RUNTIME',zIndex:z+1+i,locked:false,hidden:false,businessRef:{type:'SEAT',id:s.id},config:{sourceKind:'seat',parentId:wc!.id}});
  });
  objects = objects.filter(o => !(o.businessRef?.type === 'SEAT' && removedObj.has(o.id)));
  const wcMappings = newWc ? [...layout.wcMappings, { wcId: newWc.id, objectId: `wc:${newWc.id}` }] : layout.wcMappings;
  return {
    ...layout, objects, wcMappings,
    mockMasterData: {
      workcenters: newWc ? [...staged.workcenters, newWc] : staged.workcenters,
      seats: [...staged.seats.filter(s => !surplus.includes(s.id)), ...newSeats],
      removedSeatIds: [...(staged.removedSeatIds ?? []), ...surplus.filter(id => id.startsWith('seat-builder-'))],
    },
  };
}

export function addMockPosition(layout: LayoutDocument, object: CanvasObject, unit: ProductionUnit, line: ProductionLine | undefined, mode: ExecutionMode, count: number): LayoutDocument {
  if (unit.siteId !== layout.siteId || line && (line.floorId !== layout.floorId || line.unitId !== unit.id)) throw new Error('Unit / Line không thuộc tầng hiện tại.');
  const suffix = crypto.randomUUID();
  const wcId = `wc-builder-${suffix}`;
  const wc: Workcenter = {id:wcId,code:`MOCK_WC_${suffix.slice(0,8)}`,name:`${object.displayName ?? object.label ?? 'Vị trí mới'} (mock)`,parentType:line?'LINE':'UNIT',parentId:line?.id??unit.id,unitId:unit.id,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,executionMode:mode,configStatus:'ACTIVE',x:object.x,y:object.y,w:Math.max(60,object.w),h:Math.max(60,object.h),columns:Math.min(count,4),operationName:'Vị trí bổ sung (demo)'};
  const seats:Seat[] = Array.from({length:Math.max(1,Math.min(24,Math.floor(count)))},(_,i)=>({id:`seat-builder-${suffix}-${i+1}`,code:`${wc.code}_S${i+1}`,name:`${wc.name} · ${i+1}`,wcId,unitId:unit.id,siteId:layout.siteId,buildingId:layout.buildingId,floorId:layout.floorId,configStatus:'ACTIVE',executionMode:mode,x:8+(i%4)*48,y:24+Math.floor(i/4)*48,row:Math.floor(i/4),col:i%4,workerId:null,machineId:null,overlayWorkerId:null,bags:[],audit:{createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),createdBy:'Demo Builder',updatedBy:'Demo Builder'}}));
  wc.w=Math.max(wc.w,16+Math.min(seats.length,4)*48);wc.h=Math.max(wc.h,32+Math.ceil(seats.length/4)*48);
  const z = Math.max(0,...layout.objects.map(o=>o.zIndex))+1;
  const frame:CanvasObject={id:`wc:${wcId}`,typeId:'existing-wc',x:wc.x,y:wc.y,w:wc.w,h:wc.h,rotation:0,label:wc.code,layer:'PRODUCTION',zIndex:z,locked:false,hidden:false,businessRef:{type:'WC',id:wc.id},config:{sourceKind:'wc',parentId:wc.parentId}};
  const nodes:CanvasObject[]=seats.map((s,i)=>({id:`seat:${s.id}`,typeId:'existing-seat',x:wc.x+s.x,y:wc.y+s.y,w:44,h:44,rotation:0,label:s.code,layer:'RUNTIME',zIndex:z+i+1,locked:false,hidden:false,businessRef:{type:'SEAT',id:s.id},config:{sourceKind:'seat',parentId:wc.id}}));
  return {...layout,mockMasterData:{workcenters:[...(layout.mockMasterData?.workcenters??[]),wc],seats:[...(layout.mockMasterData?.seats??[]),...seats]},objects:[...layout.objects.map(o=>o.id===object.id?{...o,config:{...o.config,mockWcId:wc.id}}:o),frame,...nodes],wcMappings:[...layout.wcMappings,{wcId:wc.id,objectId:frame.id}]};
}
