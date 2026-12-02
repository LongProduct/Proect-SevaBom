import type {CanvasObject,LayoutDocument} from '../components/builder/builderTypes';
import type {Seat,PhysicalElementType} from '../types/mes';
import {MACHINE_ELEMENT_TYPES,variantForElementType} from './machineTypes';
import {MACHINE_LIBRARY_VARIANT} from '../components/object-library/MachineV2';
import {machineDrawnRect,type MachineVariant} from '../components/object-library/machineV2Assets';
import {anchorFromWorld} from './workstationRegistry';

export type OperatorAnchorSide='bottom-right'|'left'|'right'|'top'|'bottom';
export const OPERATOR_SIDES:OperatorAnchorSide[]=['bottom-right','left','right','top','bottom'];
export function machineObjectType(o:CanvasObject):PhysicalElementType|undefined {
 const t=(o.config?.source as any)?.type;
 if(o.config?.sourceKind==='element'&&MACHINE_ELEMENT_TYPES.includes(t))return t;
 const v=MACHINE_LIBRARY_VARIANT[o.typeId];return v?MACHINE_ELEMENT_TYPES.find(t=>variantForElementType(t)===v):undefined;
}
export function operatorSide(o:{config?:Record<string,unknown>;operatorSide?:string}):OperatorAnchorSide {
 const value=(o.config?.operatorAnchor as {side?:OperatorAnchorSide})?.side??o.operatorSide??(o.config?.source as any)?.operatorSide;
 return OPERATOR_SIDES.includes(value as OperatorAnchorSide)?value as OperatorAnchorSide:'bottom-right';
}
export function rotatedPoint(box:{w:number;h:number;rotation?:number},x:number,y:number){
 const r=(box.rotation??0)*Math.PI/180,dx=x-box.w/2,dy=y-box.h/2;
 return {x:box.w/2+dx*Math.cos(r)-dy*Math.sin(r),y:box.h/2+dx*Math.sin(r)+dy*Math.cos(r)};
}
/** Same unrotated meet rectangle as the SVG; never swap footprint axes before rotation. */
export function machinePresentation(variant:MachineVariant,box:{w:number;h:number;rotation?:number},side:OperatorAnchorSide='bottom-right',scale=1){
 const drawn=machineDrawnRect(variant,box.w,box.h),inv=1/Math.max(scale,.05),distance=17*inv;
 const direction=side==='left'?{x:-1,y:0}:side==='right'?{x:1,y:0}:side==='top'?{x:0,y:-1}:side==='bottom'?{x:0,y:1}:{x:Math.SQRT1_2,y:Math.SQRT1_2};
 const x=side==='left'?drawn.x-distance:side==='right'||side==='bottom-right'?drawn.x+drawn.w+distance:box.w/2;
 const y=side==='top'?drawn.y-distance:side==='bottom'||side==='bottom-right'?drawn.y+drawn.h+distance:box.h/2;
 const anchor=rotatedPoint(box,x,y),r=(box.rotation??0)*Math.PI/180;
 const normal={x:direction.x*Math.cos(r)-direction.y*Math.sin(r),y:direction.x*Math.sin(r)+direction.y*Math.cos(r)};
 const corners=[[drawn.x,drawn.y],[drawn.x+drawn.w,drawn.y],[drawn.x+drawn.w,drawn.y+drawn.h],[drawn.x,drawn.y+drawn.h]].map(([x,y])=>rotatedPoint(box,x,y));
 const left=Math.min(...corners.map(c=>c.x)),top=Math.min(...corners.map(c=>c.y));
 return {drawn,anchor,normal,inv,bounds:{x:left,y:top,w:Math.max(...corners.map(c=>c.x))-left,h:Math.max(...corners.map(c=>c.y))-top}};
}

/** Explicit own/companion mapping is authoritative, including after the grid moves. */
export function machineBindings(objects:CanvasObject[],seats:Seat[],inferLegacy=false){
 const machines=objects.filter(o=>machineObjectType(o)),entities=new Map(seats.map(s=>[s.id,s]));
 const byMachine=new Map<string,string>(),bySeat=new Map<string,string>(),conflicts:string[]=[];
 const claims=new Map<string,CanvasObject[]>();
 for(const o of machines){const src=o.config?.source as any,id=src?.seatId??o.config?.companionSeatId??(o.businessRef?.type==='SEAT'?o.businessRef.id:undefined);
  if(id&&entities.has(String(id)))claims.set(String(id),[...(claims.get(String(id))??[]),o]);
 }
 for(const [id,list] of claims){if(list.length!==1){conflicts.push(id);continue;}byMachine.set(list[0].id,id);bySeat.set(id,list[0].id);}
 const pairs:{machine:CanvasObject;seat:CanvasObject;distance:number}[]=[];
 for(const o of inferLegacy?machines:[]){if(byMachine.has(o.id)||(o.config?.source as any)?.seatId||o.config?.companionSeatId)continue;
  const wc=(o.config?.source as any)?.wcId;if(!wc)continue;
  for(const so of objects){const id=so.businessRef?.type==='SEAT'?so.businessRef.id:undefined,entity=id?entities.get(id):undefined;
   if(!entity||entity.executionMode!=='HUMAN_MACHINE'||entity.wcId!==wc||bySeat.has(id!)||conflicts.includes(id!))continue;
   const d=Math.hypot(so.x+so.w/2-o.x-o.w/2,so.y+so.h/2-o.y-o.h/2);if(d<=160)pairs.push({machine:o,seat:so,distance:d});
  }
 }
 for(const pair of pairs.sort((a,b)=>a.distance-b.distance)){
  const id=pair.seat.businessRef!.id;if(byMachine.has(pair.machine.id)||bySeat.has(id))continue;
  byMachine.set(pair.machine.id,id);bySeat.set(id,pair.machine.id);
 }
 return {byMachine,bySeat,conflicts};
}
/** Metadata-only migration: no source coordinates, entities or business data are changed. */
export function attachMachineOperators(doc:LayoutDocument,seats:Seat[]):LayoutDocument {
 const binding=machineBindings(doc.objects,seats,doc.machineComponentVersion!==1);
 return {...doc,machineComponentVersion:1,objects:doc.objects.map(o=>{
  if(machineObjectType(o))return {...o,config:{...o.config,operatorAnchor:{...(o.config?.operatorAnchor as object??{}),side:operatorSide(o)},...(!(o.config?.source as any)?.seatId&&binding.byMachine.has(o.id)?{companionSeatId:binding.byMachine.get(o.id)}:{})}};
  const parent=o.businessRef?.type==='SEAT'?binding.bySeat.get(o.businessRef.id):undefined;
  return parent?{...o,operatorMachineId:parent}:o;
 })};
}
/** Compatibility Seat geometry follows machine transforms; runtime identity/custody stays independent. */
export function projectOperatorChanges(previous:LayoutDocument,next:LayoutDocument,forceIds:ReadonlySet<string>=new Set()):LayoutDocument {
 const before=new Map(previous.objects.map(o=>[o.id,o])),out=new Map(next.objects.map(o=>[o.id,o]));
 for(const machine of next.objects.filter(o=>machineObjectType(o))){
  const old=before.get(machine.id),force=forceIds.has(machine.id);if(!force&&(!old||!['x','y','w','h','rotation','config'].some(k=>(old as any)[k] !== (machine as any)[k])))continue;
  const seatId=(machine.config?.source as any)?.seatId??machine.config?.companionSeatId??(machine.businessRef?.type==='SEAT'?machine.businessRef.id:undefined);
  const seat=next.objects.find(o=>o.id!==machine.id&&!machineObjectType(o)&&o.businessRef?.type==='SEAT'&&o.businessRef.id===seatId);if(!seat)continue;
  const oldSide=old?operatorSide(old):undefined,newSide=operatorSide(machine);
  const oldMapping=(old?.config?.source as any)?.seatId??old?.config?.companionSeatId??(old?.businessRef?.type==='SEAT'?old.businessRef.id:undefined);
  if(!force&&old&&['x','y','w','h','rotation'].every(k=>(old as any)[k]===(machine as any)[k])&&oldSide===newSide&&oldMapping===seatId)continue;
  const p=machinePresentation(variantForElementType(machineObjectType(machine)!),machine,newSide,1).anchor;
  const moved={...seat,x:machine.x+p.x-seat.w/2,y:machine.y+p.y-seat.h/2,operatorMachineId:machine.id};
  const table=seat.parentId?out.get(seat.parentId):undefined;
  out.set(seat.id,table&&seat.seatAnchor?{...moved,seatAnchor:{...seat.seatAnchor,...anchorFromWorld(table,moved),custom:true}}:moved);
 }
 return {...next,objects:next.objects.map(o=>out.get(o.id)!)};
}

export interface MachineOperatorBackup {
 format:'operator-metadata-v1';layoutId:string;machineComponentVersion?:number;
 objects:{id:string;machine:boolean;hadConfig:boolean;operatorAnchor?:unknown;companionSeatId?:unknown;operatorMachineId?:string}[];
}
/** Reversible metadata journal; copying a fourth full floor snapshot exhausts localStorage. */
export function backupMachineOperators(doc:LayoutDocument,seats:Seat[]):MachineOperatorBackup {
 const binding=machineBindings(doc.objects,seats,doc.machineComponentVersion!==1);
 return {format:'operator-metadata-v1',layoutId:doc.id,machineComponentVersion:doc.machineComponentVersion,
  objects:doc.objects.filter(o=>machineObjectType(o)||o.businessRef?.type==='SEAT'&&binding.bySeat.has(o.businessRef.id)).map(o=>({id:o.id,machine:Boolean(machineObjectType(o)),hadConfig:Boolean(o.config),operatorAnchor:o.config?.operatorAnchor,companionSeatId:o.config?.companionSeatId,operatorMachineId:o.operatorMachineId}))};
}
export function restoreMachineOperators(doc:LayoutDocument,backup:MachineOperatorBackup):LayoutDocument {
 if(backup.layoutId!==doc.id||backup.format!=='operator-metadata-v1')throw new Error('Backup Operator không thuộc Layout này.');
 const before=new Map(backup.objects.map(o=>[o.id,o]));
 return {...doc,machineComponentVersion:backup.machineComponentVersion,objects:doc.objects.map(o=>{
  const prior=before.get(o.id);if(!prior)return o;const restored={...o};
  if(prior.machine){const config={...o.config};delete config.operatorAnchor;delete config.companionSeatId;
   if(prior.operatorAnchor!==undefined)config.operatorAnchor=prior.operatorAnchor;if(prior.companionSeatId!==undefined)config.companionSeatId=prior.companionSeatId;
   if(prior.hadConfig||Object.keys(config).length)restored.config=config;else delete restored.config;
  }else if(prior.operatorMachineId===undefined)delete restored.operatorMachineId;else restored.operatorMachineId=prior.operatorMachineId;
  return restored;
 })};
}

/** Generic Builder copy/paste must detach persisted operator ownership as well as source Seat refs. */
export function detachedMachineConfig(o:CanvasObject,config=o.config) {
 return machineObjectType(o)?{...config,companionSeatId:undefined,source:config?.source?{...(config.source as object),seatId:undefined,wcId:'',unmapped:true}:undefined}:config;
}
