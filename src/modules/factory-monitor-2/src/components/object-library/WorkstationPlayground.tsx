import React,{useState} from 'react';
import {CAPABILITY_LABEL,WORKSTATION_V2_CATALOG,WorkstationKind} from './WorkstationV2';
import {WorkstationBase} from './WorkstationBase';
import {CompositeWorkstationProperties} from '../builder/CompositeWorkstationProperties';
import {SpecialWorkstationControls} from '../WorkstationSpecialLayer';
import {WORKSTATION_REGISTRY,compositeParameters,specialParameters} from '../../utils/workstationRegistry';
import {configureComposite} from '../../data/compositeWorkstationData';
import {updateCompositeGeometry,compositeBounds} from '../../utils/compositeWorkstations';
import type {CanvasObject,LayoutDocument} from '../builder/builderTypes';
import {configureSpecialObject} from '../../utils/specialWorkstations';
import {SpecialWorkstationProperties} from '../builder/SpecialWorkstationProperties';
import {renderLibraryObject} from './renderLibraryObject';
import {WorkerAvatar} from '../ResourceVisuals';
import type {Worker} from '../../types/mes';
export interface WorkstationPreviewConfig {typeId:string;w:number;h:number;rotation:number;label:string;config:Record<string,unknown>}
function sandbox(typeId:string):LayoutDocument{
 const root={id:'preview-parent',typeId,x:130,y:130,w:72,h:116,rotation:0,locked:false,hidden:false,zIndex:1,layer:'PHYSICAL',label:'Workstation Demo',config:{workstationWcId:'wc-preview'}} as CanvasObject;
 const wc={id:'wc-preview',code:'DEMO_WC',name:'Workcenter preview',floorId:'preview',siteId:'preview',unitId:'preview',executionMode:'HUMAN_ONLY',configStatus:'ACTIVE'} as any;
 const doc={id:'preview',name:'Sandbox',floorId:'preview',siteId:'preview',buildingId:'preview',objects:[root],wcMappings:[],history:[],canvasWidth:1000,canvasHeight:1000,mockMasterData:{workcenters:[wc],seats:[]}} as unknown as LayoutDocument;
 return WORKSTATION_REGISTRY[typeId]?configureComposite(doc,root,WORKSTATION_REGISTRY[typeId].defaults,[]):{...doc,objects:[configureSpecialObject(root,specialParameters(root))]};
}
export const WorkstationPlayground:React.FC<{onAdd?:(value:WorkstationPreviewConfig)=>void}>=({onAdd})=>{
 const [kind,setKind]=useState<WorkstationKind>('double'),[layout,setLayout]=useState(()=>sandbox('double-workbench'));
 const [mode,setMode]=useState<'EDIT'|'MONITOR'|'DISPATCH'>('EDIT'),[selected,setSelected]=useState<string|null>(null);
 const [runtime,setRuntime]=useState<Record<string,{worker:boolean;bags:number;status:string}>>({});
 const [dragged,setDragged]=useState(false);
 const info=WORKSTATION_V2_CATALOG.find(x=>x.kind===kind)!,production=Boolean(WORKSTATION_REGISTRY[info.id]);
 const root=layout.objects.find(o=>o.id==='preview-parent')!,children=layout.objects.filter(o=>o.parentId===root.id),params=compositeParameters(root);
 const chosen=selected?runtime[selected]??{worker:false,bags:0,status:'OUT'}:undefined;
 const change=(patch:Partial<NonNullable<typeof chosen>>)=>selected&&setRuntime(r=>({...r,[selected]:{...(r[selected]??{worker:false,bags:0,status:'OUT'}),...patch}}));
 const bounds=compositeBounds(root,layout.objects),stage=Math.max(600,bounds.x+bounds.w+100,bounds.y+bounds.h+100);
 const live=(layout.mockMasterData?.seats??[]).map(s=>({...s,workerId:runtime[s.id]?.worker?'demo-worker':null,bags:Array.from({length:runtime[s.id]?.bags??0},(_,i)=>({id:`preview-bag-${i}`,status:runtime[s.id].status})) as any}));
 const sample={typeId:info.id,w:root.w,h:root.h,rotation:root.rotation,label:root.displayName??root.label??info.name,config:production?{compositeVersion:3.1,composite:params}:{specialComposite:specialParameters(root)}};
 return <section className="space-y-4" data-testid="workstation-playground">
  <div><h2 className="text-sm font-semibold">Composite Workstation V3.2</h2><p className="text-[11px] text-slate-500">Registry chung · Parent / Child · Left / Right / Both · dụng cụ theo từng vị trí.</p></div>
  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">{WORKSTATION_V2_CATALOG.map(c=><button key={c.kind} type="button" data-workstation-card={c.kind} className={`border rounded p-2 text-left ${kind===c.kind?'border-blue-500 bg-blue-50/40':'border-slate-200'}`} onClick={()=>{setKind(c.kind);setSelected(null);setRuntime({});setDragged(false);setLayout(sandbox(c.id));}}>
   <div className="h-16 flex items-center justify-center">{renderLibraryObject(c.id,110,c.kind==='double'?48:34)}</div>
   <div className="text-[11px] font-medium truncate">{c.name}</div><span className="text-[9px] text-slate-500">{CAPABILITY_LABEL[c.capability]}</span>
  </button>)}</div>
  <div className="grid md:grid-cols-[260px_minmax(0,1fr)] gap-4">
   <div className="space-y-3 border rounded bg-white p-3">
    <label className="text-xs block">Chế độ preview<select aria-label="Chế độ preview" value={mode} className="border rounded p-1 ml-2" onChange={e=>setMode(e.target.value as typeof mode)}><option value="EDIT">Edit</option><option value="MONITOR">Monitor</option><option value="DISPATCH">Dispatch</option></select></label>
    <p className="text-[10px] text-amber-700">Sandbox mock độc lập. Worker/Bag preview không ghi vào dữ liệu nhà máy.</p>
    <label className="text-xs block">Rotation<input aria-label="Rotation preview" type="number" className="w-20 border rounded ml-2" value={root.rotation} onChange={e=>setLayout(updateCompositeGeometry(layout,[{id:root.id,rotation:Number(e.target.value)||0}]))}/></label>
    <div className="grid grid-cols-2 gap-2 text-xs">{(['w','h'] as const).map(key=><label key={key}>{key==='w'?'Rộng':'Cao'}<input className="border rounded w-full" type="number" aria-label={key==='w'?'Rộng preview':'Cao preview'} value={Math.round(root[key])} onChange={e=>setLayout(updateCompositeGeometry(layout,[{id:root.id,[key]:Number(e.target.value)||1}]))}/></label>)}</div>
    {production?<>
     <CompositeWorkstationProperties object={root} layout={layout} liveSeats={live} onReplace={setLayout} onEditSeat={id=>setSelected(layout.objects.find(o=>o.id===id)?.businessRef?.id??null)}/>
     {chosen&&<div className="space-y-2 border-t pt-2 text-xs" data-testid="preview-seat-detail">
      <strong>{children.find(o=>o.businessRef?.id===selected)?.label} · {chosen.worker?'Nhân viên Demo':'Chưa gán'} · {chosen.bags} Bag · {chosen.status}</strong>
      {mode==='DISPATCH'&&<>
       <label className="block"><input aria-label="Preview nhân viên" type="checkbox" checked={chosen.worker} disabled={chosen.worker&&chosen.bags>0&&chosen.status!=='OUT'} onChange={e=>change({worker:e.target.checked})}/> Preview nhân viên</label>
       <label className="block">Bag Count<input aria-label="Preview Bag Count" type="number" min={0} max={20} value={chosen.bags} onChange={e=>change({bags:Math.max(0,Math.min(20,Number(e.target.value)||0))})} className="w-16 border rounded ml-2"/></label>
       <div className="flex gap-1">{['IN','ON','OFF','OUT'].map(s=><button type="button" key={s} className="border rounded px-2 py-1 disabled:opacity-30" disabled={!chosen.worker||!chosen.bags} onClick={()=>change({status:s})}>{s}</button>)}</div>
      </>}
     </div>}
    </>:<>
      <SpecialWorkstationProperties object={root} onChange={object=>setLayout({...layout,objects:[object]})}/>
      <SpecialWorkstationControls object={root} workers={[{id:'demo',fullName:'Tổ trưởng Demo',code:'DEMO'} as any]} editable={mode==='DISPATCH'} onChange={config=>setLayout({...layout,objects:[{...root,config}]})}/>
    </>}
    {onAdd&&<button type="button" className="border rounded bg-slate-900 text-white px-2 py-1.5 text-xs" onClick={()=>onAdd(sample)}>Đưa cấu hình vào Canvas</button>}
   </div>
   <div className="border rounded overflow-auto bg-white md:self-start md:sticky md:top-4 max-h-[72vh]" style={{backgroundImage:'radial-gradient(#CBD5E1 1px,transparent 1px)',backgroundSize:'16px 16px'}}>
    <div data-workstation-preview style={{position:'relative',width:stage,height:stage}} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();if(!e.dataTransfer.getData('application/x-factory-object'))return;const r=e.currentTarget.getBoundingClientRect();setLayout(updateCompositeGeometry(layout,[{id:root.id,x:Math.max(80,e.clientX-r.left-root.w/2),y:Math.max(80,e.clientY-r.top-root.h/2)}]));setDragged(true);}}>
     {dragged&&<span className="absolute top-2 left-2 text-xs text-emerald-700">Đã di chuyển cả Workstation</span>}
     <div draggable data-preview-drag style={{position:'absolute',left:root.x,top:root.y,width:root.w,height:root.h}} onDragStart={e=>{e.dataTransfer.setData('application/x-factory-object',JSON.stringify({...sample,defaultW:root.w,defaultH:root.h}));}}>
      {<WorkstationBase object={root} seats={children} mode={mode} renderSeat={child=>{
       const data=runtime[child.businessRef!.id];const worker={id:'demo',fullName:'Nhân viên Demo',code:'DEMO',avatarInitials:'NV'} as unknown as Worker;
       return <button type="button" data-seat-preview={child.seatAnchor?.side} data-preview-seat-id={child.businessRef?.id} className="relative rounded-full border-2 border-sky-400 bg-sky-50 flex flex-col items-center justify-center text-[9px]" style={{width:44,height:44}} onClick={e=>{e.stopPropagation();setSelected(child.businessRef!.id);}}>
        {mode!=='EDIT'&&data?.worker?<><WorkerAvatar worker={worker} className="w-7 h-7"/><span className="absolute top-full whitespace-nowrap">Nhân viên Demo</span></>:child.label?.split('_').pop()}
        {mode!=='EDIT'&&data?.bags>0&&<b data-preview-bag-count className="absolute -right-3 -top-3 bg-white border rounded px-1">{data.bags} · {data.status}</b>}
       </button>;
      }} renderManagementAnchor={a=>{const worker={id:'demo',fullName:'Tổ trưởng Demo',code:'DEMO',avatarInitials:'TT'} as unknown as Worker;
       return <span data-preview-management-anchor={a.label} className={`relative rounded-full flex items-center justify-center text-[9px] ${mode!=='EDIT'&&a.supervisorId?'border-2 border-sky-500 bg-white':'border-2 border-dashed border-sky-400 bg-sky-50'}`} style={{width:44,height:44}}>
        {mode!=='EDIT'&&a.supervisorId?<WorkerAvatar worker={worker} className="w-8 h-8"/>:mode==='EDIT'?a.label:'+'}
       </span>;}}/>}
     </div>
    </div>
   </div>
  </div>
 </section>;
};
