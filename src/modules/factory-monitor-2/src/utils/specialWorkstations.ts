import type {CanvasObject,LayoutDocument} from '../components/builder/builderTypes';
import {isComposite,isSpecialComposite,specialGeometry,specialParameters,specialSlots,specialWorkstationKind,managementAnchors,worldFromAnchor,type SpecialParameters,type WorkstationSlot,type ManagementSeating} from './workstationRegistry';

export interface StoredDemoBag {id:string;code:string;slot:number;slotId?:string}
export function specialOccupied(o:CanvasObject){return Boolean(o.config?.supervisorId||specialSlots(o).some(s=>s.supervisorId)||((o.config?.storageBags as StoredDemoBag[])??[]).length);}

/** Configuration only: no production Seat, Worker reverse assignment or production Bag mutation. */
export function configureSpecialObject(o:CanvasObject,input:SpecialParameters,preserveGeometry=false):CanvasObject {
 const kind=specialWorkstationKind(o);if(!kind)return o;
 const g=specialGeometry(input,kind),cfg=o.config??{},old=specialSlots(o),bags=(cfg.storageBags as StoredDemoBag[])??[];
 const slots:WorkstationSlot[]=g.slots.map(p=>{
  const before=old.find(s=>s.row===p.row&&s.column===p.column);
  return {id:before?.id??`${o.id}:slot:${p.row}:${p.column}`,index:p.index,row:p.row,column:p.column,
   ...(before?.supervisorId?{supervisorId:before.supervisorId}:p.index===1&&cfg.supervisorId?{supervisorId:String(cfg.supervisorId)}:{})};
 });
 const removed=old.filter(s=>!slots.some(n=>n.id===s.id));
 if(removed.some(s=>s.supervisorId)||bags.some(b=>!slots.some(s=>b.slotId?s.id===b.slotId:s.index===b.slot)))throw new Error('Không thể bỏ vị trí đang có người phụ trách hoặc Bag demo. Gỡ người / lấy Bag trước.');
 return {...o,...(preserveGeometry?{}:{w:g.w,h:g.h}),config:{...cfg,specialComposite:preserveGeometry?input:g.parameters,specialSlots:slots,
  ...(kind==='supervisor'?{supervisorId:slots[0]?.supervisorId}: {capacity:slots.length,storageBags:bags.map(b=>{const slot=slots.find(s=>b.slotId?s.id===b.slotId:s.index===b.slot)!;return {...b,slot:slot.index,slotId:slot.id};})})}};
}

/** Add slot metadata only; preserve every existing footprint, mapping and runtime record. */
export function upgradeWorkstationsV32(doc:LayoutDocument):LayoutDocument {
 if(doc.workstationEnhancementVersion===3.2)return doc;
 return {...doc,workstationEnhancementVersion:3.2,objects:doc.objects.map(o=>{
  if(isComposite(o))return {...o,config:{...o.config,equipmentVersion:3.2}};
  const kind=specialWorkstationKind(o);if(!kind||isSpecialComposite(o))return o;
  const capacity=Math.max(1,Number(o.config?.capacity??(o.config?.source as any)?.workstation?.capacity)||12),vertical=o.h>o.w*1.15;
  const rows=kind==='rack'&&capacity%2===0?2:1,columns=kind==='supervisor'?1:capacity/rows;
  return configureSpecialObject(o,{...specialParameters(o),rows,columns,sizing:'fixed',orientation:vertical?'vertical':'horizontal',length:vertical?o.h:o.w,depth:vertical?o.w:o.h},true);
 })};
}

/**
 * Existing supervisor desks get a seating side for their User Anchors: the first of
 * bottom → top → left → right whose anchors touch no other placed object (bottom if none is free).
 * Only `specialComposite.seating` is written — geometry, ids, slots and assignments are unchanged.
 */
export const MANAGEMENT_ANCHOR_VERSION=1;
export function assignManagementSeating(doc:LayoutDocument):{layout:LayoutDocument;changed:string[]}{
 if(doc.managementAnchorVersion===MANAGEMENT_ANCHOR_VERSION)return {layout:doc,changed:[]};
 const skip=(o:CanvasObject)=>o.hidden||['zone','line','wc'].includes(String(o.config?.sourceKind))||o.typeId.startsWith('nav-')||o.typeId==='machine-grid'||['AREA','ROOM','DIRECTIONAL_AISLE'].includes(String((o.config?.source as {type?:string})?.type));
 const boxes=doc.objects.filter(o=>!skip(o)).map(o=>({id:o.id,parentId:o.parentId,x:o.x,y:o.y,w:o.w,h:o.h}));
 const changed:string[]=[];
 const objects=doc.objects.map(o=>{
  if(specialWorkstationKind(o)!=='supervisor'||!isSpecialComposite(o)||(o.config?.specialComposite as Partial<SpecialParameters>)?.seating)return o;
  const pick=(['bottom','top','left','right'] as ManagementSeating[]).find(side=>{
   const probe={...o,config:{...o.config,specialComposite:{...specialParameters(o),seating:side}}};
   return managementAnchors(probe).every(a=>{const p=worldFromAnchor(probe,a);return !boxes.some(b=>b.id!==o.id&&b.parentId!==o.id&&p.x<b.x+b.w&&p.x+44>b.x&&p.y<b.y+b.h&&p.y+44>b.y);});
  })??'bottom';
  changed.push(o.id);
  return {...o,config:{...o.config,specialComposite:{...specialParameters(o),seating:pick}}};
 });
 return {layout:{...doc,objects,managementAnchorVersion:MANAGEMENT_ANCHOR_VERSION},changed};
}

export function validateSpecialObject(o:CanvasObject):string|null {
 if(!isSpecialComposite(o))return null;
 const slots=specialSlots(o),cfg=specialParameters(o),bags=(o.config?.storageBags as StoredDemoBag[])??[],kind=specialWorkstationKind(o);
 if(slots.length!==cfg.rows*cfg.columns||new Set(slots.map(s=>s.id)).size!==slots.length||slots.some(s=>!s.id))return 'Slot phụ trợ bị trùng hoặc thiếu.';
 if(kind==='supervisor'&&bags.length)return 'Vị trí quản lý không nhận Bag sản xuất / lưu kho.';
 if(kind!=='supervisor'&&slots.some(s=>s.supervisorId))return 'Storage Slot không gán nhân viên thực thi.';
 if(bags.some(b=>!slots.some(s=>b.slotId?s.id===b.slotId:s.index===b.slot))||new Set(bags.map(b=>b.slotId??b.slot)).size!==bags.length)return 'Bag demo cần ngăn lưu riêng hợp lệ.';
 return null;
}
