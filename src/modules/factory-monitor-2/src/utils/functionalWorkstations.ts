import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { Seat } from '../types/mes';
import { WORKSTATION_KIND_BY_ID, WorkstationKind } from '../components/object-library/WorkstationV2';

const ELEMENT_KINDS: Record<string, WorkstationKind> = {
  SINGLE_BENCH: 'single', DOUBLE_BENCH: 'double', ASSEMBLY_BENCH: 'assembly',
  CUTTING_STATION: 'cutting', SORTING_TABLE: 'sorting', QC_WORKBENCH: 'qc', PACKING_TABLE: 'packing',
  SUPERVISOR_DESK: 'supervisor', RACK: 'rack', TRANSFER_TABLE: 'transfer',
};
export const specialKinds = new Set<WorkstationKind>(['supervisor', 'rack', 'transfer']);
export function workstationKind(o: CanvasObject): WorkstationKind | undefined {
  if (o.config?.sourceKind === 'bench') return (o.config.workstationKind as WorkstationKind) ?? ((o.config.source as any)?.cols > 1 ? 'double' : 'single');
  if (o.config?.sourceKind === 'element') return ELEMENT_KINDS[(o.config.source as any)?.type];
  return WORKSTATION_KIND_BY_ID[o.typeId];
}
export function workstationConfig(o: CanvasObject): Record<string, any> {
  return { ...((o.config?.source as any)?.workstation ?? {}), ...o.config };
}
export const workstationSeatIds = (o: CanvasObject): string[] => (o.config?.workstationSeatIds as string[]) ?? [];
export const seatOccupied = (s?: Seat) => Boolean(s && (s.workerId || s.overlayWorkerId || s.machineId || s.bags.length));

export function pruneWorkstationLinks(objects: CanvasObject[]):CanvasObject[] {
  const placed=new Set(objects.filter(o=>o.businessRef?.type==='SEAT').map(o=>o.businessRef!.id));
  return objects.map(o=>{
    const before=workstationSeatIds(o),ids=before.filter(id=>placed.has(id));if(ids.length===before.length)return o;
    const keys=(o.config?.workstationSeatKeys as string[]|undefined)?.filter((_,i)=>placed.has(before[i]));
    const double=workstationKind(o)==='double';
    return {...o,config:{...o.config,workstationSeatIds:ids,workstationSeatKeys:keys,
      seatsA:double?(keys?keys.filter(k=>k.startsWith('A')).length:Math.ceil(ids.length/2)):ids.length,
      seatsB:double?(keys?keys.filter(k=>k.startsWith('B')).length:Math.floor(ids.length/2)):0}};
  });
}

/** A Seat remains an independent object. This ownership only makes furniture transforms atomic. */
export function transformWorkstationSeats(previous: LayoutDocument, next: LayoutDocument): LayoutDocument {
  const before = new Map(previous.objects.map(o => [o.id, o]));
  const explicit = new Set(next.objects.filter(o => { const p = before.get(o.id); return p && (p.x !== o.x || p.y !== o.y); }).map(o => o.id));
  const transformed = new Map<string, CanvasObject>();
  for (const o of next.objects) {
    const p = before.get(o.id);
    if (!p || o.config?.compositeVersion===3.1 || !workstationKind(o) || !['x','y','w','h','rotation'].some(k => (p as any)[k] !== (o as any)[k])) continue;
    const a = -p.rotation * Math.PI / 180, b = o.rotation * Math.PI / 180;
    for (const id of workstationSeatIds(o)) {
      const s = previous.objects.find(s => s.businessRef?.type === 'SEAT' && s.businessRef.id === id);
      if (!s || explicit.has(s.id)) continue;
      const dx = s.x + s.w / 2 - p.x - p.w / 2, dy = s.y + s.h / 2 - p.y - p.h / 2;
      const ux = (dx * Math.cos(a) - dy * Math.sin(a)) * o.w / p.w;
      const uy = (dx * Math.sin(a) + dy * Math.cos(a)) * o.h / p.h;
      transformed.set(s.id, { ...s, x: o.x + o.w / 2 + ux * Math.cos(b) - uy * Math.sin(b) - s.w / 2,
        y: o.y + o.h / 2 + ux * Math.sin(b) + uy * Math.cos(b) - s.h / 2,
        rotation: s.rotation + o.rotation - p.rotation });
    }
  }
  return { ...next, objects: next.objects.map(o => transformed.get(o.id) ?? o) };
}

/** Attach existing positions to the nearest table in their own WC; never move or recreate master Seats. */
export function linkLegacyWorkstations(doc: LayoutDocument, seats: Seat[]): LayoutDocument {
  const tables = doc.objects.filter(o => { const k = workstationKind(o); return k && !specialKinds.has(k); });
  const claimed = new Set(tables.flatMap(workstationSeatIds));
  const byTable = new Map(tables.map(o => [o.id, [...workstationSeatIds(o)]]));
  const seatMap = new Map(seats.map(s => [s.id, s]));
  const wcIdOf = (o: CanvasObject) => String(o.config?.workstationWcId || o.config?.mockWcId || (o.config?.source as any)?.wcId || (o.businessRef?.type==='WC'?o.businessRef.id:'') || '');
  for (const s of doc.objects.filter(o => o.businessRef?.type === 'SEAT')) {
    const seat = seatMap.get(s.businessRef!.id);
    if (!seat || claimed.has(seat.id)) continue;
    // A machine's own seat belongs to the machine, never to nearby furniture.
    if (doc.objects.some(o => (o.config?.source as any)?.seatId === seat.id && !workstationKind(o))) continue;
    const candidates = tables.filter(o => wcIdOf(o) === seat.wcId);
    const distance = (o: CanvasObject) => Math.hypot(Math.max(o.x - (s.x + 22), 0, s.x + 22 - o.x - o.w), Math.max(o.y - (s.y + 22), 0, s.y + 22 - o.y - o.h));
    const owner = candidates.sort((a,b) => distance(a) - distance(b))[0];
    if (owner) { byTable.get(owner.id)!.push(seat.id); claimed.add(seat.id); }
  }
  return { ...doc, objects: doc.objects.map(o => {
    const k = workstationKind(o); if (!k) return o;
    let ids = byTable.get(o.id) ?? [];
    const cfg = workstationConfig(o);
    let keys=o.config?.workstationSeatKeys as string[]|undefined;
    let seatsA=cfg.seatsA, seatsB=cfg.seatsB, facing=cfg.facing;
    if(!o.config?.workstationSeatIds && ids.length){
      const vertical=o.h>o.w*1.15,rad=-o.rotation*Math.PI/180;
      const position=(id:string)=>{
        const s=doc.objects.find(s=>s.businessRef?.type==='SEAT'&&s.businessRef.id===id)!;
        const dx=s.x+s.w/2-o.x-o.w/2,dy=s.y+s.h/2-o.y-o.h/2;
        const x=dx*Math.cos(rad)-dy*Math.sin(rad),y=dx*Math.sin(rad)+dy*Math.cos(rad);
        return {side:(vertical?x<=0:y>=0)?'A':'B',along:vertical?y:x};
      };
      if(k==='double'){
        ids=[...ids].sort((a,b)=>position(a).side.localeCompare(position(b).side)||position(a).along-position(b).along);
        seatsA=ids.filter(id=>position(id).side==='A').length;seatsB=ids.length-seatsA;
        let a=0,b=0;keys=ids.map(id=>position(id).side==='A'?`A${a++}`:`B${b++}`);
      }else{ids=[...ids].sort((a,b)=>position(a).along-position(b).along);seatsA=ids.length;seatsB=0;keys=ids.map((_,i)=>`S${i}`);facing=ids.filter(id=>position(id).side==='B').length>ids.length/2?'B':'A';}
    }
    return { ...o, config: { ...o.config, workstationVersion: 2, workstationKind: k,
      ...(specialKinds.has(k) ? {} : { workstationSeatIds: ids, workstationWcId: wcIdOf(o) || undefined,
        workstationSeatKeys:keys,facing,
        seatsA: seatsA ?? (k === 'double' ? Math.ceil(ids.length / 2) : ids.length),
        seatsB: seatsB ?? (k === 'double' ? Math.floor(ids.length / 2) : 0) }) } };
  }) };
}

/** Copies geometry/configuration only. New furniture must create/link its own Seats explicitly. */
export function detachedWorkstationConfig(o: CanvasObject) {
  return { ...o.config, mockWcId: undefined, workstationSeatIds: undefined, workstationWcId: undefined,
    ...(workstationKind(o)?{workstationVersion:2}:{}),
    workstationSeatKeys:undefined,
    supervisorId: undefined, storageBags: undefined,
    specialSlots:(o.config?.specialSlots as {id:string;supervisorId?:string}[]|undefined)?.map(s=>({...s,id:`slot-${crypto.randomUUID()}`,supervisorId:undefined})),
    source: o.config?.source ? { ...(o.config.source as object), wcId: '', seatId: undefined } : undefined };
}
