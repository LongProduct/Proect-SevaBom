import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import type { CanvasObject, LayoutDocument } from './builder/builderTypes';
import type { Worker } from '../types/mes';
import { specialKinds, workstationKind } from '../utils/functionalWorkstations';
import { layoutStorage } from './builder/layoutStorage';
import {specialSlots,worldFromAnchor,managementAnchors} from '../utils/workstationRegistry';
import type {StoredDemoBag} from '../utils/specialWorkstations';
import {WorkerAvatar} from './ResourceVisuals';

export type DemoStoredBag=StoredDemoBag;
/** Explicitly separate management/WIP demo records from production Seats and Bag custody. */
export const SpecialWorkstationControls: React.FC<{object:CanvasObject; workers:Worker[]; editable:boolean; onChange:(config:Record<string,unknown>)=>void}> = ({object,workers,editable,onChange}) => {
  const kind=workstationKind(object), cfg=object.config??{};
  const bags=(cfg.storageBags as DemoStoredBag[])??[];
  const capacity=Math.max(1,Number(cfg.capacity)||12);
  const slots=specialSlots(object);
  return <div className="space-y-3 text-xs" data-testid="special-workstation-controls">
    <p className="text-amber-700">Mock demo · Chưa có đặc tả / mapping kho WIP và quyền sản xuất. Dữ liệu tại đây lưu riêng, không nhận Bag sản xuất.</p>
    {kind==='supervisor' ? (slots.length?slots:[{id:'legacy',index:1,supervisorId:String(cfg.supervisorId??'')}]).map(slot=><label key={slot.id} className="block">Người quản lý · M{String(slot.index).padStart(2,'0')}
      <select aria-label={slot.index===1?'Người phụ trách':`Người phụ trách ${slot.index}`} disabled={!editable} value={slot.supervisorId??''} className="block w-full border rounded p-2 mt-1"
        onChange={e=>{const next=slots.map(s=>s.id===slot.id?{...s,supervisorId:e.target.value||undefined}:s);onChange({...cfg,specialSlots:next,supervisorId:slot.index===1?e.target.value||undefined:cfg.supervisorId});}}>
        <option value="">Chưa gán</option>{workers.filter(w=>w.siteId===object.config?.siteId||!object.config?.siteId).map(w=><option key={w.id} value={w.id} disabled={w.isAbsentToday}>{w.fullName} · {w.code}</option>)}
      </select></label>) : <>
      <p>Số ngăn / sức chứa: {capacity}. Cấu hình hàng / ngăn tại Chỉnh sửa.</p>
      <p>{kind==='transfer'?'Bag chờ trung chuyển':'Bag trong ngăn'}: {bags.length}/{capacity}</p>
      <div className="grid grid-cols-3 gap-2">{Array.from({length:capacity},(_,i)=>{
        const slot=slots.find(s=>s.index===i+1),b=bags.find(b=>b.slotId?b.slotId===slot?.id:b.slot===i+1);
        return <div key={slot?.id??i} className="border rounded p-2" data-storage-slot={i+1} data-storage-slot-id={slot?.id}>
          <div className="text-slate-500">Ngăn {i+1}</div><div className="text-[10px]">{b?.code??'Trống'}</div>
          {editable && <button type="button" className="mt-1 text-blue-700" onClick={()=>onChange({...cfg,storageBags:b?bags.filter(x=>x.id!==b.id):[...bags,{id:`demo-wip-${crypto.randomUUID()}`,code:`DEMO-${i+1}`,slot:i+1,slotId:slot?.id}]})}>{b?'Lấy Bag demo':'Thêm Bag demo'}</button>}
        </div>;
      })}</div>
    </>}
  </div>;
};

export const WorkstationSpecialLayer: React.FC<{layout:LayoutDocument; workers:Worker[]; dispatch:boolean; onSaved?:(doc:LayoutDocument)=>void}> = ({layout,workers,dispatch,onSaved}) => {
  const [selected,setSelected]=useState<string|null>(null);
  const [anchorId,setAnchorId]=useState<string|null>(null);
  const objects=layout.objects.filter(o=>!o.hidden&&specialKinds.has(workstationKind(o)!));
  const object=objects.find(o=>o.id===selected);
  const save=(id:string,config:Record<string,unknown>)=>{const next={...layout,objects:layout.objects.map(o=>o.id===id?{...o,config}:o)};try{layoutStorage.save(next);onSaved?.(next);}catch{alert('Không thể lưu dữ liệu demo. Kiểm tra dung lượng lưu trữ.');}};
  const anchor=object?managementAnchors(object).find(a=>a.id===anchorId):undefined;
  const manager=anchor?workers.find(w=>w.id===anchor.supervisorId):undefined;
  const src=(object?.config?.source??{}) as {lineLabel?:string;areaLabel?:string};
  return <>
    {objects.flatMap(o=>{const kind=workstationKind(o),cfg=o.config??{};
      // Supervisor desk: management User Anchors (Worker-anchor size, beside the desk, follow move / rotate).
      // Only the manager avatar or an empty anchor — no execution status, no Bag count, no machine.
      if(kind==='supervisor'&&specialSlots(o).length)return managementAnchors(o).map(a=>{
        const position=worldFromAnchor(o,a),worker=workers.find(w=>w.id===a.supervisorId);
        return <button key={a.id} type="button" data-special-workstation={o.id} data-management-position={a.id} data-management-anchor-runtime={a.label}
          data-manager-id={worker?.id??''} aria-label={`${a.label} · ${worker?`Người quản lý ${worker.fullName}`:'Vị trí quản lý trống'}`}
          title={`${o.displayName??o.label??'Bàn tổ trưởng'} · ${a.label} · ${worker?.fullName??'Chưa gán người quản lý'}`}
          className={`absolute z-[15] w-11 h-11 rounded-full pointer-events-auto flex items-center justify-center shadow-xs ${worker?'bg-white border-2 border-sky-500':'bg-white/90 border-2 border-dashed border-slate-300 text-slate-400 hover:border-sky-400'}`}
          style={{left:position.x,top:position.y}}
          onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setSelected(o.id);setAnchorId(a.id);}}>
          {worker?<WorkerAvatar worker={worker} className="w-9 h-9"/>:<span className="text-lg leading-none" aria-hidden="true">+</span>}
          <span className="absolute -bottom-1 -right-1 px-1 rounded bg-slate-700 text-white text-[8px] font-mono-tabular leading-3">{a.label}</span>
        </button>;
      });
      const worker=workers.find(w=>w.id===cfg.supervisorId);
      return <button key={o.id} type="button" data-special-workstation={o.id} title={o.displayName??o.label??o.typeId}
        style={{position:'absolute',left:o.x,top:o.y-18,zIndex:15}} className="text-[9px] bg-white/95 border border-slate-300 rounded px-1 pointer-events-auto"
        onPointerDown={e=>e.stopPropagation()} onClick={e=>{e.stopPropagation();setSelected(o.id);setAnchorId(null);}}>
        {kind==='supervisor'?worker?.fullName??'Người phụ trách +':`${((cfg.storageBags as DemoStoredBag[])??[]).length} Bag demo`}
      </button>;
    })}
    {object && createPortal(<div role="dialog" aria-modal="true" aria-label="Workstation phụ trợ" className="fixed inset-0 z-[55] bg-slate-900/30 flex items-center justify-center p-4" onClick={()=>setSelected(null)}>
      <div className="bg-white rounded-lg border p-4 w-[500px] max-h-[80vh] overflow-auto space-y-3" onClick={e=>e.stopPropagation()}>
        <div className="flex justify-between"><strong>{object.displayName??object.label??'Workstation phụ trợ'}</strong><button type="button" aria-label="Đóng Workstation phụ trợ" onClick={()=>setSelected(null)}>✕</button></div>
        {anchor&&<div className="rounded border border-slate-200 p-3 space-y-2 text-xs" data-testid="management-anchor-detail">
          <div className="flex items-center gap-2">
            {manager?<WorkerAvatar worker={manager} className="w-10 h-10"/>:<span className="w-10 h-10 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center text-slate-400">+</span>}
            <div className="min-w-0"><div className="font-semibold text-slate-900">{manager?.fullName??'Chưa gán người quản lý'}</div>
              <div className="text-slate-500">{anchor.label} · {manager?manager.code:'Vị trí quản lý trống'}</div></div>
          </div>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
            <dt className="text-slate-500">Bàn</dt><dd>{object.displayName??object.label??'Bàn tổ trưởng'}</dd>
            <dt className="text-slate-500">Phạm vi phụ trách</dt><dd data-testid="management-scope">{[src.lineLabel,src.areaLabel].filter(Boolean).join(' · ')||'Khu vực quanh bàn (chưa mapping)'} · {layout.name}</dd>
          </dl>
          {dispatch&&manager&&<button type="button" className="border rounded px-2 py-1 text-red-700" onClick={()=>{const cfg=object.config??{};const slots=specialSlots(object).map(s=>s.id===anchor.id?{...s,supervisorId:undefined}:s);save(object.id,{...cfg,specialSlots:slots,supervisorId:slots[0]?.supervisorId});}}>Gỡ người quản lý {anchor.label}</button>}
          <p className="text-[10px] text-slate-500">Chỉ gán người quản lý (User). Không gán Máy, không tạo Seat sản xuất, không có trạng thái thực thi / Bag.</p>
        </div>}
        <SpecialWorkstationControls object={{...object,config:{...object.config,siteId:layout.siteId}}} workers={workers} editable={dispatch}
          onChange={config=>save(object.id,config)} />
        {!dispatch&&<p className="text-slate-500 text-xs">Chuyển sang Điều phối để cập nhật dữ liệu demo.</p>}
      </div>
    </div>,document.body)}
  </>;
};
