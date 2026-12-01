import React, { useEffect, useState } from 'react';
import { CanvasObject, LayoutDocument } from './builderTypes';
import { ProductionLine, ProductionUnit, Seat, Workcenter, ExecutionMode } from '../../types/mes';
import { addMockPosition } from '../../data/builderMasterData';

interface Props {
  selected: CanvasObject[]; layout: LayoutDocument;
  workcenters: Workcenter[]; units: ProductionUnit[]; lines: ProductionLine[]; seats: Seat[];
  onReplace: (layout: LayoutDocument) => void;
}
/** Scoped business mapping, shared by Properties and Business tabs. */
export const BusinessPanel: React.FC<Props> = ({selected,layout,workcenters,units,lines,seats,onReplace}) => {
  const obj=selected.length===1?selected[0]:undefined;
  const [type,setType]=useState<NonNullable<CanvasObject['businessRef']>['type']>('WC');
  const [entity,setEntity]=useState('');
  const [unitId,setUnitId]=useState('');
  const [lineId,setLineId]=useState('');
  const [mode,setMode]=useState<ExecutionMode>('HUMAN_ONLY');
  const [count,setCount]=useState(1);
  const [error,setError]=useState('');
  const floorWcs=[...new Map([...workcenters,...(layout.mockMasterData?.workcenters??[])].filter(w=>w.floorId===layout.floorId).map(w=>[w.id,w])).values()];
  const floorSeats=[...new Map([...seats,...(layout.mockMasterData?.seats??[])].filter(s=>s.floorId===layout.floorId).map(s=>[s.id,s])).values()];
  const floorLines=lines.filter(l=>l.floorId===layout.floorId);
  const floorUnits=units.filter(u=>u.siteId===layout.siteId && (floorWcs.some(w=>w.unitId===u.id) || floorLines.some(l=>l.unitId===u.id)));
  const availableUnits=floorUnits.length?floorUnits:units.filter(u=>u.siteId===layout.siteId);
  useEffect(()=>{setType(obj?.businessRef?.type??'WC');setEntity(obj?.businessRef?.id??'');setError('');},[obj?.id,obj?.businessRef?.type,obj?.businessRef?.id]);
  if(!obj)return <div className="p-3 text-xs text-slate-500">Chọn một vật thể để sửa mapping nghiệp vụ.</div>;
  const used=new Set(layout.objects.filter(o=>o.id!==obj.id&&o.businessRef?.type===type).map(o=>o.businessRef!.id));
  const options=(type==='UNIT'?availableUnits:type==='LINE'?floorLines:type==='WC'?floorWcs:floorSeats).filter(e=>!used.has(e.id));
  const apply=(ref:CanvasObject['businessRef'])=>{
    const mappings=layout.wcMappings.filter(m=>m.objectId!==obj.id);
    if(ref?.type==='WC')mappings.push({wcId:ref.id,objectId:obj.id});
    onReplace({...layout,wcMappings:mappings,objects:layout.objects.map(o=>o.id===obj.id?{...o,businessRef:ref}:o)});
  };
  const control='w-full h-7 rounded border border-slate-200 bg-white px-1 text-[11px]';
  return <section className="p-3 space-y-2 text-[11px] border-t border-slate-100" data-testid="business-mapping">
    <h3 className="font-semibold text-slate-700">Mapping nghiệp vụ</h3>
    <p className="text-[10px] text-slate-500">Chỉ chọn entity của tầng hiện tại; mỗi WC / Seat có một vị trí. Dữ liệu demo, chưa xác minh với BA.</p>
    {obj.businessRef&&<div className="break-all text-slate-600">{obj.businessRef.type}: {obj.businessRef.id}</div>}
    <label className="block">Loại mapping<select aria-label="Loại mapping" className={control} value={type} onChange={e=>{setType(e.target.value as typeof type);setEntity('');}}>{['UNIT','LINE','WC','SEAT'].map(t=><option key={t}>{t}</option>)}</select></label>
    <label className="block">Entity<select aria-label="Entity mapping" className={control} value={entity} onChange={e=>setEntity(e.target.value)}><option value="">Chọn entity…</option>{options.map(e=><option key={e.id} value={e.id}>{e.code} · {e.name}</option>)}</select></label>
    <div className="flex gap-1"><button type="button" disabled={!entity} className={`${control} disabled:opacity-40`} onClick={()=>apply({type,id:entity})}>Áp dụng mapping</button><button type="button" disabled={!obj.businessRef} className={`${control} disabled:opacity-40`} onClick={()=>apply(undefined)}>Bỏ mapping</button></div>
    <details className="pt-2" key={obj.id}>
      <summary className="cursor-pointer font-semibold">Tạo vị trí sản xuất mock</summary>
      <div className="mt-2 space-y-2">
        <p className="text-[10px] text-slate-500">Tạo WC và Seat riêng; chỉ ghi master data khi Lưu Layout. Gán nguồn lực qua Điều phối.</p>
        <label className="block">Unit<select aria-label="Unit của vị trí mới" className={control} value={unitId} onChange={e=>{setUnitId(e.target.value);setLineId('');}}><option value="">Chọn Unit…</option>{availableUnits.map(u=><option key={u.id} value={u.id}>{u.code}</option>)}</select></label>
        <label className="block">Line<select aria-label="Line của vị trí mới" className={control} value={lineId} onChange={e=>setLineId(e.target.value)}><option value="">Ngoài Line</option>{floorLines.filter(l=>l.unitId===unitId).map(l=><option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
        <label className="block">Execution mode<select aria-label="Execution mode mới" className={control} value={mode} onChange={e=>setMode(e.target.value as ExecutionMode)}><option>HUMAN_ONLY</option><option>HUMAN_MACHINE</option></select></label>
        <label className="block">Số Seat<input aria-label="Số Seat mới" className={control} type="number" min={1} max={24} value={count} onChange={e=>setCount(Number(e.target.value))}/></label>
        <button type="button" disabled={!unitId||!Number.isInteger(count)||count<1||count>24||Boolean(obj.config?.mockWcId)} className={`${control} disabled:opacity-40`} onClick={()=>{
          try {onReplace(addMockPosition(layout,obj,availableUnits.find(u=>u.id===unitId)!,floorLines.find(l=>l.id===lineId),mode,count));setError('');}catch(e){setError(String(e));}
        }}>Tạo WC + Seat riêng</button>
        {Boolean(obj.config?.mockWcId)&&<p>Đã tạo WC cho vật thể này.</p>}
        {error&&<p role="alert" className="text-red-700">{error}</p>}
      </div>
    </details>
  </section>;
};
