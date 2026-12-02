import React,{useState} from 'react';
import {MachineComponent} from '../MachineComponent';
import {MACHINE_LIBRARY_VARIANT} from './MachineV2';
import {MACHINE_ELEMENT_TYPES,MACHINE_SHORT_NAME,variantForElementType} from '../../utils/machineTypes';
import {OPERATOR_SIDES,type OperatorAnchorSide} from '../../utils/machineComponent';
import {WORKERS} from '../../data/mockFactoryData';
import type {SemanticZoomTier} from '../../types/mes';

/** Isolated mock controls; exactly the renderer used by Builder, Monitor and Grid. */
export const MachinePlayground:React.FC=()=>{
 const [type,setType]=useState('all'),[status,setStatus]=useState<'ON'|'OFF'>('ON'),[mode,setMode]=useState<'MONITOR'|'DISPATCH'|'EDIT'>('MONITOR');
 const [worker,setWorker]=useState(true),[bags,setBags]=useState(0),[motion,setMotion]=useState(true),[side,setSide]=useState<OperatorAnchorSide>('bottom-right');
 const [rotation,setRotation]=useState(0),[width,setWidth]=useState(110),[height,setHeight]=useState(110),[scale,setScale]=useState(1),[tier,setTier]=useState<SemanticZoomTier>('SEAT_DETAIL'),[selected,setSelected]=useState('');
 const control='h-8 px-2 border rounded bg-white text-xs';
 return <section data-testid="machine-playground" className="space-y-3">
  <div><h2 className="font-semibold text-sm">Machine Component · 24 Assets</h2><p className="text-xs text-slate-500">Preview mock độc lập: ON/OFF, Motion, Operator Anchor, Worker và Bag dùng cùng component với Canvas. Các điều khiển ở đây chỉ thay đổi preview.</p></div>
  <div className="flex flex-wrap gap-2 items-center text-xs">
   <select aria-label="Machine preview" className={control} value={type} onChange={e=>setType(e.target.value)}><option value="all">Tất cả 24 máy</option>{MACHINE_ELEMENT_TYPES.map(t=><option key={t} value={variantForElementType(t)}>{MACHINE_SHORT_NAME[t]}</option>)}</select>
   <select aria-label="Machine mode" className={control} value={mode} onChange={e=>setMode(e.target.value as typeof mode)}>{['MONITOR','DISPATCH','EDIT'].map(v=><option key={v}>{v}</option>)}</select>
   <select aria-label="Machine ON/OFF" className={control} value={status} onChange={e=>setStatus(e.target.value as typeof status)}><option>ON</option><option>OFF</option></select>
   <select aria-label="Machine anchor side" className={control} value={side} onChange={e=>setSide(e.target.value as OperatorAnchorSide)}>{OPERATOR_SIDES.map(v=><option key={v}>{v}</option>)}</select>
   <label><input aria-label="Machine worker preview" type="checkbox" checked={worker} onChange={e=>setWorker(e.target.checked)}/> Worker</label>
   <label><input aria-label="Machine motion preview" type="checkbox" checked={motion} onChange={e=>setMotion(e.target.checked)}/> Motion</label>
   <label>Bag <input aria-label="Machine bag count" type="number" min={0} max={99} value={bags} onChange={e=>setBags(Math.max(0,Math.min(99,Number(e.target.value))))} className={`${control} w-16`}/></label>
   <label>Rotation <input aria-label="Machine rotation" type="number" min={0} max={359} value={rotation} onChange={e=>setRotation(Number(e.target.value))} className={`${control} w-16`}/></label>
   <label>W <input aria-label="Machine width" type="number" min={32} max={150} value={width} onChange={e=>setWidth(Math.max(32,Math.min(150,Number(e.target.value))))} className={`${control} w-16`}/></label>
   <label>H <input aria-label="Machine height" type="number" min={32} max={150} value={height} onChange={e=>setHeight(Math.max(32,Math.min(150,Number(e.target.value))))} className={`${control} w-16`}/></label>
   <select aria-label="Machine zoom" className={control} value={scale} onChange={e=>setScale(Number(e.target.value))}>{[.25,.5,1,1.5].map(v=><option key={v} value={v}>{v}×</option>)}</select>
   <select aria-label="Machine semantic zoom" className={control} value={tier} onChange={e=>setTier(e.target.value as SemanticZoomTier)}>{['SITE_OVERVIEW','UNIT_OVERVIEW','LINE_WC','SEAT_DETAIL'].map(v=><option key={v}>{v}</option>)}</select>
  </div>
  {selected&&<p role="status" className="text-xs">Đang xem preview: {selected}</p>}
  <div className="grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-2">
   {Object.values(MACHINE_LIBRARY_VARIANT).filter(v=>type==='all'||type===v).map((variant,i)=>{
    const t=MACHINE_ELEMENT_TYPES.find(t=>variantForElementType(t)===variant)!,name=MACHINE_SHORT_NAME[t]??variant;
    return <article key={variant} data-machine-preview={variant} className="border rounded bg-white overflow-hidden"><h3 className="px-3 pt-2 text-xs font-semibold">{name}</h3>
     <div className="relative" style={{height:320}}><div style={{position:'absolute',left:'50%',top:140,transform:`scale(${scale})`,transformOrigin:'0 0'}}>
      <MachineComponent id={`preview-${variant}`} variant={variant} x={-width/2} y={-height/2} w={width} h={height} rotation={rotation} side={side} scale={scale} zoomTier={tier}
       status={status} mode={mode} worker={worker?WORKERS[i%WORKERS.length]:undefined} bagCount={bags} motionEnabled={motion} name={name} seatId={`preview-seat-${variant}`} onSelect={()=>setSelected(name)}/>
     </div></div>
    </article>;
   })}
  </div>
 </section>;
};
