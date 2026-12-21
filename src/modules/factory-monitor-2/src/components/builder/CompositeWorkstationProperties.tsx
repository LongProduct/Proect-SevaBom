import { TextBox } from '../../shared-fields';
import React,{useEffect,useState} from 'react';
import type {CanvasObject,LayoutDocument} from './builderTypes';
import type {Seat} from '../../types/mes';
import {configureComposite} from '../../data/compositeWorkstationData';
import {compositeGeometry,compositeParameters,type CompositeParameters,type SeatPlacement} from '../../utils/workstationRegistry';
import {seatShortName} from '../../utils/displayNames';

export const CompositeWorkstationProperties:React.FC<{object:CanvasObject;layout:LayoutDocument;liveSeats:Seat[];onReplace:(layout:LayoutDocument)=>void;onEditSeat?:(id:string)=>void}>=({object,layout,liveSeats,onReplace,onEditSeat})=>{
  const [form,setForm]=useState(compositeParameters(object)),[name,setName]=useState(object.displayName??object.label??''),[message,setMessage]=useState('');
  useEffect(()=>{setForm(compositeParameters(object));setName(object.displayName??object.label??'');},[object]);
  const apply=(next:CompositeParameters)=>{setForm(next);try{const named={...object,displayName:name};const result=configureComposite(layout,named,next,liveSeats);onReplace(result);setMessage('');}catch(e){setMessage((e as Error).message);}};
  const placement=(p:SeatPlacement)=>{
    const total=form.seatsA+form.seatsB;
    apply({...form,placement:p,seatsA:p==='right'?0:p==='both'?Math.ceil(total/2):total,seatsB:p==='left'?0:p==='both'?Math.floor(total/2):total});
  };
  const control='w-full h-7 rounded border border-slate-200 px-1.5 bg-white text-[11px]';
  const number=(label:string,key:'seatsA'|'seatsB'|'length'|'depth'|'spacing'|'gap',min:number,max:number,disabled=false)=><label className="block">{label}<input className="w-full" aria-label={label} type="number" min={min} max={max} disabled={disabled} value={form[key]}
    onChange={e=>setForm({...form,[key]:Number(e.target.value)})} onBlur={()=>apply(form)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur();}}/></label>;
  const children=layout.objects.filter(o=>o.parentId===object.id);
  return <section className="p-3 space-y-2 border-t border-slate-100 text-[11px]" data-testid="composite-properties">
    <h3 className="font-semibold text-slate-700">Composite Workstation V3.2</h3>
    <label className="block">Tên bàn<TextBox aria-label="Tên bàn" value={name} onChange={e=>setName(e.target.value)} onBlur={()=>apply(form)}/></label>
    <label className="block">Seat Placement<select className="w-full" aria-label="Seat Placement" value={form.placement} onChange={e=>placement(e.target.value as SeatPlacement)}>
      <option value="left">Left · Một mặt</option><option value="right">Right · Một mặt</option><option value="both">Both · Hai mặt</option>
    </select></label>
    <div className="grid grid-cols-2 gap-2">{number('Seat bên A', 'seatsA',0,20,form.placement==='right')}{number('Seat bên B','seatsB',0,20,form.placement==='left')}</div>
    <div className="flex gap-1">{[4,6,8,10].map(n=><button key={n} type="button" className="border rounded px-1 py-1" onClick={()=>apply({...form,placement:'both',seatsA:n/2,seatsB:n/2})}>{n} ({n/2}+{n/2})</button>)}</div>
    <label className="block">Kích thước<select aria-label="Chế độ kích thước" className="w-full" value={form.sizing} onChange={e=>apply({...form,sizing:e.target.value as 'auto'|'fixed'})}><option value="auto">Auto Size</option><option value="fixed">Fixed Size</option></select></label>
    <label className="block">Hướng bàn<select aria-label="Hướng bàn" className="w-full" value={form.orientation} onChange={e=>apply({...form,orientation:e.target.value as 'horizontal'|'vertical'})}><option value="vertical">Dọc</option><option value="horizontal">Ngang</option></select></label>
    <div className="grid grid-cols-2 gap-2">{number('Chiều dài bàn','length',40,5000,form.sizing==='auto')}{number('Chiều rộng bàn','depth',40,800)}</div>
    {number('Khoảng cách tâm Seat','spacing',64,600)}{number('Khoảng cách Seat với bàn','gap',0,300)}
    <button type="button" className={control} onClick={()=>apply({...form,flipped:!form.flipped})}>Flip Seats</button>
    <p className="text-[10px] text-slate-500">{form.seatsA+form.seatsB} Seat · chiều dài tối thiểu {compositeGeometry(form).minimum}px. Auto Size cập nhật theo Seat; kéo resize chuyển sang Fixed Size và giữ giới hạn chống chồng lấn.</p>
    {message&&<p role="alert" className="text-red-700">{message}</p>}
    <details><summary className="cursor-pointer font-medium">Edit Seat ({children.length})</summary>
      <div className="grid grid-cols-2 gap-1 pt-2">{children.map(c=><button type="button" className={control} key={c.id} onClick={()=>onEditSeat?.(c.id)}>{seatShortName(c.label)} · {c.seatAnchor?.side}</button>)}</div>
    </details>
  </section>;
};
