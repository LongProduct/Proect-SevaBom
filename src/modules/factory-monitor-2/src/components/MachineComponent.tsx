import React from 'react';
import type {Worker,SemanticZoomTier} from '../types/mes';
import {MachineV2Object,type MachineRuntimeOverlay} from './object-library/MachineV2';
import {getWorkerInitials} from './ResourceVisuals';
import {MACHINE_STATUS_COLOR,MACHINE_VISUAL_BOUNDS,type MachineVariant} from './object-library/machineV2Assets';
import {machinePresentation,type OperatorAnchorSide} from '../utils/machineComponent';

export interface MachineComponentProps {
 id:string;variant:MachineVariant;x:number;y:number;w:number;h:number;rotation?:number;
 mode?:'EDIT'|'MONITOR'|'DISPATCH';status?:'ON'|'OFF';worker?:Worker;bagCount?:number;seatId?:string;machineId?:string;
 side?:OperatorAnchorSide;scale?:number;zoomTier?:SemanticZoomTier;motionEnabled?:boolean;showVisual?:boolean;showRuntime?:boolean;
 name?:string;title?:string;selected?:boolean;dimmed?:boolean;pulsing?:boolean;highlighted?:boolean;
 onSelect?:()=>void;onSelectWorker?:()=>void;onDrop?:(e:React.DragEvent<HTMLDivElement>)=>void;
}
/** One machine Parent, one small Operator Anchor child. All callers share the approved SVG/motion. */
export const MachineComponent:React.FC<MachineComponentProps>=React.memo(({id,variant,x,y,w,h,rotation=0,mode='MONITOR',status='OFF',worker,bagCount=0,seatId,machineId,
 side='bottom-right',scale=1,zoomTier='SEAT_DETAIL',motionEnabled=true,showVisual=true,showRuntime=true,name,title,selected=false,dimmed=false,pulsing=false,highlighted=false,onSelect,onSelectWorker,onDrop})=>{
 const [drag,setDrag]=React.useState(false),edit=mode==='EDIT',far=zoomTier==='SITE_OVERVIEW';
 const p=machinePresentation(variant,{w,h,rotation},side,scale),{drawn:d,anchor:a,inv}=p;
 const running=!edit&&showVisual&&status==='ON'&&motionEnabled;
 const runtime=!edit&&showRuntime,avatar=runtime&&!far&&Boolean(worker),badge=runtime&&!far&&bagCount>0,labels=runtime&&zoomTier==='SEAT_DETAIL';
 // Approved Library V2 overlay inside the machine SVG (dot top-right, avatar bottom-right, Bag bottom-left of the body).
 // u = screen px per asset unit; overlays never shrink below a readable screen size (semantic zoom).
 const u=(d.w/MACHINE_VISUAL_BOUNDS[variant][2])*Math.max(scale,.05),grow=(px:number,units:number)=>Math.max(1,px/(units*u));
 const initials=worker?getWorkerInitials(worker.fullName):undefined;
 const overlay:MachineRuntimeOverlay|undefined=runtime?{status,showDot:true,initials:avatar?initials:undefined,workerName:worker?.fullName,bagCount:badge?bagCount:0,upright:rotation,
  scales:{dot:grow(9,11.2),avatar:grow(18,24),bag:grow(14,17)},onAvatarClick:avatar&&onSelect?(onSelectWorker??onSelect):undefined}:undefined;
 const html=(point:{x:number;y:number},child:React.ReactNode,key:string)=> <div key={key} style={{position:'absolute',left:point.x,top:point.y,transform:`translate(-50%, -50%) scale(${inv})`,transformOrigin:'center',pointerEvents:'none'}}>{child}</div>;
 return <div data-machine-component={id} data-machine-mode={mode} data-machine-owner-seat={seatId} style={{position:'absolute',left:x,top:y,width:w,height:h,pointerEvents:'none',opacity:dimmed ? 0.25 : 1,zIndex:10}}>
  <div role={onSelect?'button':undefined} tabIndex={onSelect?0:undefined} data-machine-node="" data-layout-object={id} data-seat-id={seatId} data-machine-for-seat={seatId}
   data-machine-id={machineId} data-machine-status={status} data-machine-running={running?'true':'false'} data-overlay={[avatar&&'avatar',badge&&'bags',labels&&'labels'].filter(Boolean).join(' ')}
   aria-label={`${name??'Máy'} – Máy ${status}`} title={title??name}
   style={{position:'absolute',left:d.x,top:d.y,width:d.w,height:d.h,transform:`rotate(${rotation}deg)`,transformOrigin:`${w/2-d.x}px ${h/2-d.y}px`,outlineWidth:2*inv,outlineOffset:2*inv,pointerEvents:onSelect||onDrop?'auto':'none'}}
   className={`${onSelect?'cursor-pointer':''} ${selected?'outline outline-blue-600':drag?'outline outline-sky-500':highlighted?'outline outline-emerald-500':onSelect?'hover:outline hover:outline-slate-400':''} ${pulsing?'animate-search-pulse-twice':''}`}
   onClick={e=>{if(onSelect){e.stopPropagation();onSelect();}}} onKeyDown={e=>{if(onSelect&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onSelect();}}}
   onDragOver={e=>{if(onDrop){e.preventDefault();setDrag(true);}}} onDragLeave={()=>setDrag(false)} onDrop={e=>{if(onDrop){e.preventDefault();e.stopPropagation();setDrag(false);onDrop(e);}}}/>
  {showVisual&&<div data-machine-visual="" style={{position:'absolute',left:-4,top:-4,lineHeight:0,pointerEvents:'none',transform:`rotate(${rotation}deg)`,transformOrigin:`${w/2+4}px ${h/2+4}px`}}>
   <MachineV2Object variant={variant} width={w} height={h} running={running} runtime={overlay}/>
  </div>}
  {!showVisual&&runtime&&html({x:p.bounds.x+p.bounds.w,y:p.bounds.y},<span data-machine-dot="" className="block rounded-full border-2 border-white" style={{width:10,height:10,background:MACHINE_STATUS_COLOR[status]}}/>,'status')}
  {edit&&html(a,<span data-operator-anchor={side} className="block border border-slate-400 rounded bg-white" style={{width:10,height:10}} title="Operator Anchor"/>,'operator')}
  {labels&&name&&html({x:p.bounds.x+p.bounds.w/2,y:p.bounds.y+p.bounds.h+12*inv},<span data-machine-labels="" className="block text-center whitespace-nowrap text-[10px] font-semibold text-slate-800 bg-white/90 px-1 rounded leading-4">{name}</span>,'labels')}
 </div>;
});
