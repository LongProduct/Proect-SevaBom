import React,{useEffect,useState} from 'react';
import type {CanvasObject} from './builderTypes';
import {specialParameters,specialWorkstationKind,type SpecialParameters,type ManagementSeating} from '../../utils/workstationRegistry';
import {configureSpecialObject} from '../../utils/specialWorkstations';

export const SpecialWorkstationProperties:React.FC<{object:CanvasObject;onChange:(object:CanvasObject)=>void}>=({object,onChange})=>{
 const [form,setForm]=useState(specialParameters(object)),[error,setError]=useState('');
 useEffect(()=>setForm(specialParameters(object)),[object]);const kind=specialWorkstationKind(object);
 const apply=(p:SpecialParameters)=>{setForm(p);try{onChange(configureSpecialObject(object,p));setError('');}catch(e){setError((e as Error).message);}};
 const control='w-full h-7 rounded border border-slate-200 px-1.5 bg-white text-[11px]';
 const number=(label:string,key:'rows'|'columns'|'length'|'depth'|'spacing',max:number,disabled=false)=><label className="block">{label}<input aria-label={label} className={control} type="number" min={1} max={max} value={form[key]} disabled={disabled} onChange={e=>setForm({...form,[key]:Number(e.target.value)})} onBlur={()=>apply(form)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label>;
 return <section data-testid="special-properties" className="p-3 space-y-2 border-t text-[11px]">
  <h3 className="font-semibold">Composite Workstation V3.2</h3>
  {number(kind==='supervisor'?'Vị trí quản lý':kind==='transfer'?'Số khay trung chuyển':'Số ngăn mỗi hàng','columns',kind==='supervisor'?12:60)}
  {kind==='rack'&&number('Số hàng ngăn','rows',10)}
  <label className="block">Kích thước<select aria-label="Chế độ kích thước phụ trợ" className={control} value={form.sizing} onChange={e=>apply({...form,sizing:e.target.value as 'auto'|'fixed'})}><option value="auto">Auto Size</option><option value="fixed">Fixed Size</option></select></label>
  {kind==='supervisor'&&<label className="block">Hướng ngồi quản lý<select aria-label="Hướng ngồi quản lý" className={control} value={form.seating??'bottom'} onChange={e=>apply({...form,seating:e.target.value as ManagementSeating})}>
   <option value="bottom">Dưới (Bottom)</option><option value="top">Trên (Top)</option><option value="left">Trái (Left)</option><option value="right">Phải (Right)</option></select></label>}
  <label className="block">Hướng bàn<select aria-label="Hướng bàn phụ trợ" className={control} value={form.orientation} onChange={e=>apply({...form,orientation:e.target.value as 'horizontal'|'vertical'})}><option value="horizontal">Ngang</option><option value="vertical">Dọc</option></select></label>
  <div className="grid grid-cols-2 gap-2">{number('Chiều dài phụ trợ','length',5000,form.sizing==='auto')}{number('Chiều rộng phụ trợ','depth',2000,form.sizing==='auto')}</div>
  {number('Khoảng cách vị trí phụ trợ','spacing',600)}
  <p className="text-slate-500">{form.rows*form.columns} vị trí{kind==='supervisor'?` · User Anchor M01${form.columns>1?`–M${String(form.columns).padStart(2,'0')}`:''}`:''} · không tạo Seat sản xuất. Gán người phụ trách / Bag demo tại Điều phối. Giảm vị trí có nguồn lực sẽ bị chặn.</p>
  {error&&<p role="alert" className="text-red-700">{error}</p>}
 </section>;
};
