import { WORKSTATION_V2_CATALOG, WORKSTATION_KIND_BY_ID, type WorkstationKind } from '../components/object-library/WorkstationV2';
import type { CanvasObject } from '../components/builder/builderTypes';

export type SeatPlacement = 'left'|'right'|'both';
export interface CompositeParameters {
  placement:SeatPlacement; seatsA:number; seatsB:number; flipped:boolean;
  orientation:'vertical'|'horizontal'; sizing:'auto'|'fixed';
  length:number; depth:number; spacing:number; gap:number;
}
/** One registration per asset family, one shared composite implementation for every placement. */
export const WORKSTATION_REGISTRY = Object.fromEntries(WORKSTATION_V2_CATALOG.filter(x=>x.capability==='PRODUCTION_WORKSTATION').map(x=>[x.id,{
  ...x, version:3.1, defaults:{placement:x.kind==='double'?'both':'left',seatsA:2,seatsB:x.kind==='double'?2:0,flipped:false,
    orientation:'vertical',sizing:'auto',length:128,depth:72,spacing:64,gap:8} as CompositeParameters,
}]));
const sourceKinds:Record<string,WorkstationKind>={SINGLE_BENCH:'single',DOUBLE_BENCH:'double',ASSEMBLY_BENCH:'assembly',QC_WORKBENCH:'qc',PACKING_TABLE:'packing',SORTING_TABLE:'sorting',CUTTING_STATION:'cutting'};
export type SpecialWorkstationKind='supervisor'|'transfer'|'rack';
export type ManagementSeating='left'|'right'|'top'|'bottom';
export interface SpecialParameters {
  version:3.2; rows:number; columns:number; sizing:'auto'|'fixed';
  orientation:'horizontal'|'vertical'; length:number; depth:number; spacing:number;
  /** Supervisor desk: side on which the management User Anchors sit (default bottom). */
  seating?:ManagementSeating;
}
export interface WorkstationSlot {id:string;index:number;row:number;column:number;supervisorId?:string}
const specialDefaults:Record<SpecialWorkstationKind,SpecialParameters>={
 supervisor:{version:3.2,rows:1,columns:1,sizing:'auto',orientation:'horizontal',length:104,depth:58,spacing:104},
 transfer:{version:3.2,rows:1,columns:3,sizing:'auto',orientation:'horizontal',length:192,depth:64,spacing:64},
 rack:{version:3.2,rows:2,columns:4,sizing:'auto',orientation:'horizontal',length:252,depth:112,spacing:64},
};
/** Central registry of all ten families; production entries retain the V3.1 engine. */
export const WORKSTATION_COMPONENT_REGISTRY=Object.fromEntries(WORKSTATION_V2_CATALOG.map(info=>[info.id,{
 ...info,version:3.2,production:info.capability==='PRODUCTION_WORKSTATION',
 defaults:info.capability==='PRODUCTION_WORKSTATION'?WORKSTATION_REGISTRY[info.id].defaults:specialDefaults[info.kind as SpecialWorkstationKind],
}]));
export function specialWorkstationKind(o:CanvasObject):SpecialWorkstationKind|undefined {
 const kind=WORKSTATION_KIND_BY_ID[o.typeId]??({RACK:'rack',SUPERVISOR_DESK:'supervisor',TRANSFER_TABLE:'transfer',BAG_RACK:'rack',BAG_STORAGE_RACK:'rack'} as Record<string,string>)[(o.config?.source as any)?.type]??o.config?.workstationKind;
 return kind==='supervisor'||kind==='transfer'||kind==='rack'?kind:undefined;
}
export const isSpecialComposite=(o:CanvasObject)=>Boolean(specialWorkstationKind(o)&&(o.config?.specialComposite as SpecialParameters)?.version===3.2);
export const isWorkstationComposite=(o:CanvasObject)=>isComposite(o)||isSpecialComposite(o);
/** Common parametric axis used by production Seats and special equipment/storage grids. */
function parametricAxis(count:number,pitch:number,cell:number,edge=8){
 const minimum=Math.max(cell+2*edge,(Math.max(1,count)-1)*pitch+cell+2*edge);
 return {minimum,centres:(extent:number)=>Array.from({length:count},(_,i)=>extent/2+(i-(count-1)/2)*pitch)};
}
export function specialParameters(o:CanvasObject):SpecialParameters {
 const k=specialWorkstationKind(o)??'transfer';return {...specialDefaults[k],...o.config?.specialComposite as Partial<SpecialParameters>};
}
export function specialGeometry(input:SpecialParameters,kind:SpecialWorkstationKind){
 const rows=kind==='rack'?Math.max(1,Math.min(10,Math.floor(input.rows)||1)):1,columns=Math.max(1,Math.min(kind==='supervisor'?12:60,Math.floor(input.columns)||1));
 const spacing=Math.max(kind==='supervisor'?104:64,Number(input.spacing)||64),cell=kind==='supervisor'?88:44;
 const along=parametricAxis(columns,spacing,cell),across=parametricAxis(rows,48,kind==='supervisor'?42:40);
 // Supervisor: the edge carrying the User Anchors must hold them (Auto Size grows the desk, Fixed is clamped).
 const seating=input.seating??'bottom',anchorEdge=kind==='supervisor'&&((input.orientation==='vertical')===(seating==='top'||seating==='bottom'))?columns*MANAGER_PITCH+2*EDGE:0;
 const length=input.sizing==='auto'?along.minimum:Math.max(along.minimum,Number(input.length)||0),depth=Math.max(anchorEdge,input.sizing==='auto'?across.minimum:Math.max(across.minimum,Number(input.depth)||0));
 const parameters={...input,version:3.2 as const,rows,columns,spacing,length,depth};
 return {parameters,w:input.orientation==='vertical'?depth:length,h:input.orientation==='vertical'?length:depth,
  slots:across.centres(depth).flatMap((y,row)=>along.centres(length).map((x,column)=>({x,y,row,column,index:row*columns+column+1}))),minimum:along.minimum};
}
/** Supervisor desk User Anchors (management positions): one per specialSlot, beside the desk on the seating side. */
export const MANAGER_PITCH=56, MANAGER_GAP=6;
export function managementSeating(o:CanvasObject):ManagementSeating{const s=(o.config?.specialComposite as Partial<SpecialParameters>|undefined)?.seating;return s==='left'||s==='right'||s==='top'?s:'bottom';}
export function managementAnchors(o:CanvasObject){
 if(specialWorkstationKind(o)!=='supervisor')return [];
 const seating=managementSeating(o),slots=specialLayoutSlots(o).sort((a,b)=>a.index-b.index),n=slots.length;
 const edge=seating==='top'||seating==='bottom'?o.w:o.h,pitch=n>1?Math.max(SEAT_SIZE,Math.min(104,(edge-2*EDGE)/n)):0,off=SEAT_SIZE/2+MANAGER_GAP;
 return slots.map((s,i)=>{const t=edge/2+(i-(n-1)/2)*pitch;
  const local=seating==='bottom'?{x:t,y:o.h+off}:seating==='top'?{x:t,y:-off}:seating==='left'?{x:-off,y:t}:{x:o.w+off,y:t};
  return {id:s.id,index:s.index,supervisorId:(s as WorkstationSlot).supervisorId,label:`M${String(s.index).padStart(2,'0')}`,side:seating,...local};});
}
export function specialSlots(o:CanvasObject):WorkstationSlot[]{return (o.config?.specialSlots as WorkstationSlot[])??[];}
/** Local projections shared by the drawing and upright management overlays. */
export function specialLayoutSlots(o:CanvasObject){
 const kind=specialWorkstationKind(o)??'transfer',p=specialParameters(o),g=specialGeometry(p,kind),slots=specialSlots(o);
 const L=p.orientation==='vertical'?o.h:o.w,D=p.orientation==='vertical'?o.w:o.h,fit=L>=g.minimum&&D>=(p.rows-1)*48+(kind==='supervisor'?58:56);
 return g.slots.map(s=>{
  const stored=slots.find(slot=>slot.row===s.row&&slot.column===s.column),along=fit?L/2+(s.column-(p.columns-1)/2)*g.parameters.spacing:(s.column+.5)*L/p.columns;
  const across=fit?D/2+(s.row-(p.rows-1)/2)*48:(s.row+.5)*D/p.rows;
  return {...s,...stored,id:stored?.id??`${o.id}:slot:${s.row}:${s.column}`,along,across,
   x:p.orientation==='vertical'?o.w-across:along,y:p.orientation==='vertical'?along:across,
   width:Math.max(2,Math.min(kind==='supervisor'?88:44,L/p.columns-6)),height:Math.max(2,Math.min(kind==='supervisor'?42:40,D/p.rows-6))};
 });
}
export function compositeKind(o:CanvasObject):WorkstationKind|undefined {
  if(o.config?.sourceKind==='bench')return (o.config.workstationKind as WorkstationKind)??((o.config.source as any)?.cols>1?'double':'single');
  if(o.config?.sourceKind==='element')return sourceKinds[(o.config.source as any)?.type];
  return WORKSTATION_REGISTRY[o.typeId]?.kind;
}
export const isComposite = (o:CanvasObject) => Boolean(compositeKind(o) && o.config?.compositeVersion===3.1);
export function compositeParameters(o:CanvasObject):CompositeParameters {
  const defaults=WORKSTATION_REGISTRY[Object.keys(WORKSTATION_KIND_BY_ID).find(id=>WORKSTATION_KIND_BY_ID[id]===compositeKind(o))??'single-workbench']?.defaults??WORKSTATION_REGISTRY['single-workbench'].defaults;
  return {...defaults,...o.config?.composite as Partial<CompositeParameters>};
}
// >= 44*sqrt(2): upright 44px hit areas remain disjoint even at a 45° parent rotation.
export const SEAT_SIZE=44, MIN_PITCH=64, EDGE=8;
export function normalizeParameters(p:CompositeParameters):CompositeParameters {
  const count=(n:number)=>Math.max(0,Math.min(20,Math.floor(Number(n)||0)));
  return {...p,seatsA:p.placement==='right'?0:count(p.seatsA),seatsB:p.placement==='left'?0:count(p.seatsB),
    length:Math.max(40,Number(p.length)||40),depth:Math.max(40,Number(p.depth)||40),spacing:Math.max(MIN_PITCH,Number(p.spacing)||56),gap:Math.max(0,Math.min(300,Number(p.gap)||0))};
}
export function compositeGeometry(input:CompositeParameters) {
  const p=normalizeParameters(input), n=Math.max(p.seatsA,p.seatsB);
  const minimum=Math.max(72,parametricAxis(n,p.spacing,SEAT_SIZE,EDGE).minimum);
  const length=p.sizing==='auto'?minimum:Math.max(minimum,p.length), depth=p.depth;
  const w=p.orientation==='vertical'?depth:length,h=p.orientation==='vertical'?length:depth;
  const anchors:{x:number;y:number;side:'A'|'B';index:number}[]=[];
  for(const side of ['A','B'] as const){const count=side==='A'?p.seatsA:p.seatsB;
    const front=(side==='A')!==p.flipped;
    for(let i=0;i<count;i++){
      const u=length/2+(i-(count-1)/2)*p.spacing,v=front?depth+p.gap+SEAT_SIZE/2:-p.gap-SEAT_SIZE/2;
      anchors.push({x:p.orientation==='vertical'?w-v:u,y:p.orientation==='vertical'?u:v,side,index:i});
    }
  }
  return {parameters:{...p,length},w,h,anchors,minimum};
}
export function worldFromAnchor(parent:CanvasObject,anchor:{x:number;y:number}) {
  const r=parent.rotation*Math.PI/180,dx=anchor.x-parent.w/2,dy=anchor.y-parent.h/2;
  return {x:parent.x+parent.w/2+dx*Math.cos(r)-dy*Math.sin(r)-SEAT_SIZE/2,
    y:parent.y+parent.h/2+dx*Math.sin(r)+dy*Math.cos(r)-SEAT_SIZE/2};
}
export function anchorFromWorld(parent:CanvasObject,seat:CanvasObject) {
  const r=-parent.rotation*Math.PI/180,dx=seat.x+SEAT_SIZE/2-parent.x-parent.w/2,dy=seat.y+SEAT_SIZE/2-parent.y-parent.h/2;
  return {x:parent.w/2+dx*Math.cos(r)-dy*Math.sin(r),y:parent.h/2+dx*Math.sin(r)+dy*Math.cos(r)};
}
export function compositeVisualKind(o:CanvasObject):WorkstationKind {
  const k=compositeKind(o)??'single';return k==='single'||k==='double'?(compositeParameters(o).placement==='both'?'double':'single'):k;
}
/** Equipment zones follow the very same local Seat anchors, including custom overrides. */
export function equipmentZones(o:CanvasObject,children:CanvasObject[]=[]){
 const cfg=compositeParameters(o),actual=children.filter(c=>c.parentId===o.id&&c.seatAnchor);
 const anchors=actual.length?actual.map(c=>({...c.seatAnchor!,id:c.businessRef?.id??c.id})):compositeGeometry(cfg).anchors.map(a=>({...a,id:`${o.id}:${a.side}${a.index}`}));
 return anchors.map(a=>({id:a.id,side:a.side,front:(a.side==='A')!==cfg.flipped,
  along:cfg.orientation==='vertical'?a.y:a.x,pitch:Math.max(24,Math.min(56,cfg.spacing-8))}));
}
