import React from 'react';
import type {Worker,SemanticZoomTier} from '../types/mes';
import {MachineV2Object} from './object-library/MachineV2';
import {MACHINE_STATUS_COLOR,type MachineVariant} from './object-library/machineV2Assets';
import {machinePresentation,type OperatorAnchorSide} from '../utils/machineComponent';
import {WorkerAvatar} from './ResourceVisuals';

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
 const p=machinePresentation(variant,{w,h,rotation},side,scale),{drawn:d,anchor:a,normal:n,inv}=p;
 const running=!edit&&showVisual&&status==='ON'&&motionEnabled;
 const runtime=!edit&&showRuntime,avatar=runtime&&!far&&Boolean(worker),badge=runtime&&!far&&bagCount>0,labels=runtime&&zoomTier==='SEAT_DETAIL';
 const badgeWidth=Math.max(16,String(bagCount).length*6+8),bagPosition={x:a.x+n.x*(18+badgeWidth/2)*inv,y:a.y+n.y*(18+badgeWidth/2)*inv};
 const overlay=(point:{x:number;y:number},child:React.ReactNode,key:string)=> <div key={key} style={{position:'absolute',left:point.x,top:point.y,transform:`translate(-50%, -50%) scale(${inv})`,transformOrigin:'center',pointerEvents:'auto'}}>{child}</div>;
 return <div data-machine-component={id} data-machine-mode={mode} data-machine-owner-seat={seatId} style={{position:'absolute',left:x,top:y,width:w,height:h,pointerEvents:'none',opacity:dimmed ? 0.25 : 1,zIndex:10}}>
  {showVisual&&<div data-machine-visual="" style={{position:'absolute',left:-4,top:-4,lineHeight:0,transform:`rotate(${rotation}deg)`,transformOrigin:`${w/2+4}px ${h/2+4}px`}}>
   <MachineV2Object variant={variant} width={w} height={h} running={running}/>
  </div>}
  <div role={onSelect?'button':undefined} tabIndex={onSelect?0:undefined} data-machine-node="" data-layout-object={id} data-seat-id={seatId} data-machine-for-seat={seatId}
   data-machine-id={machineId} data-machine-status={status} data-machine-running={running?'true':'false'} data-overlay={[avatar&&'avatar',badge&&'bags',labels&&'labels'].filter(Boolean).join(' ')}
   aria-label={`${name??'Máy'} – Máy ${status}`} title={title??name}
   style={{position:'absolute',left:d.x,top:d.y,width:d.w,height:d.h,transform:`rotate(${rotation}deg)`,transformOrigin:`${w/2-d.x}px ${h/2-d.y}px`,outlineWidth:2*inv,outlineOffset:2*inv,pointerEvents:onSelect||onDrop?'auto':'none'}}
   className={`${onSelect?'cursor-pointer':''} ${selected?'outline outline-blue-600':drag?'outline outline-sky-500':highlighted?'outline outline-emerald-500':onSelect?'hover:outline hover:outline-slate-400':''} ${pulsing?'animate-search-pulse-twice':''}`}
   onClick={e=>{if(onSelect){e.stopPropagation();onSelect();}}} onKeyDown={e=>{if(onSelect&&(e.key==='Enter'||e.key===' ')){e.preventDefault();onSelect();}}}
   onDragOver={e=>{if(onDrop){e.preventDefault();setDrag(true);}}} onDragLeave={()=>setDrag(false)} onDrop={e=>{if(onDrop){e.preventDefault();e.stopPropagation();setDrag(false);onDrop(e);}}}/>
  {runtime&&overlay({x:p.bounds.x+p.bounds.w+4*inv,y:p.bounds.y-4*inv},<span data-machine-dot="" className={`block rounded-full border-2 border-white ${variant==='generic'&&running?'mv2-heat':''}`} style={{width:10,height:10,background:MACHINE_STATUS_COLOR[status]}}/>,'status')}
  {(edit||runtime&&!far)&&overlay(a,edit?<span data-operator-anchor={side} className="block border border-slate-400 rounded bg-white" style={{width:10,height:10}} title="Operator Anchor"/>:
   <button type="button" data-operator-anchor={side} data-resource-kind={avatar?'WORKER':undefined} data-machine-avatar={avatar?'':undefined} aria-label={worker?`Người vận hành: ${worker.fullName}`:'Chưa có người vận hành'} title={worker?.fullName??'Chưa gán nhân viên'}
    className="block rounded-full" style={{width:20,height:20,pointerEvents:onSelect?'auto':'none'}} onClick={e=>{if(onSelect){e.stopPropagation();(onSelectWorker??onSelect)();}}}>
    {worker?<WorkerAvatar worker={worker} size="sm" className="!w-5 !h-5 border-white"/>:<span className="block w-3 h-3 m-1 border border-dashed rounded border-slate-400 bg-white"/>}
   </button>,'operator')}
  {badge&&overlay(bagPosition,<span data-machine-bags="" className="flex items-center justify-center rounded-full bg-slate-800 text-white text-[9px] border border-white" style={{minWidth:badgeWidth,height:16,padding:'0 3px'}}>{bagCount}</span>,'bags')}
  {labels&&name&&overlay({x:p.bounds.x+p.bounds.w/2,y:p.bounds.y+p.bounds.h+34*inv},<span data-machine-labels="" className="block text-center leading-tight" style={{maxWidth:Math.max(64,p.bounds.w*scale)}}>
   <span className="block truncate text-[10px] font-semibold bg-white/90 px-1 rounded">{name}</span>{worker&&<span className="block truncate text-[9px] text-slate-600 bg-white/80">{worker.fullName}</span>}
  </span>,'labels')}
 </div>;
});
