import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { Seat } from '../types/mes';
import { WORKCENTERS } from './mockFactoryData';
import { syncWorkstationSeats } from './builderMasterData';
import { compositeGeometry, compositeKind, compositeParameters, isComposite, WORKSTATION_REGISTRY, worldFromAnchor, type CompositeParameters,specialWorkstationKind,specialParameters,WORKSTATION_COMPONENT_REGISTRY } from '../utils/workstationRegistry';
import {configureSpecialObject} from '../utils/specialWorkstations';
import { detachedWorkstationConfig, workstationSeatIds } from '../utils/functionalWorkstations';

export function configureComposite(layout:LayoutDocument,object:CanvasObject,input:CompositeParameters,liveSeats:Seat[]):LayoutDocument {
  if(isComposite(object)){
    const previous=compositeParameters(object),stable=(Object.keys(previous) as (keyof CompositeParameters)[]).filter(k=>k!=='flipped'&&k!=='orientation').every(k=>previous[k]===input[k]);
    if(stable){
      const w=input.orientation==='vertical'?input.depth:input.length,h=input.orientation==='vertical'?input.length:input.depth;
      const root={...object,w,h,config:{...object.config,composite:input,equipmentVersion:3.2}};
      return {...layout,objects:layout.objects.map(o=>{
        if(o.id===object.id)return root;if(o.parentId!==object.id||!o.seatAnchor)return o;
        let u=previous.orientation==='vertical'?o.seatAnchor.y:o.seatAnchor.x;
        let v=previous.orientation==='vertical'?object.w-o.seatAnchor.x:o.seatAnchor.y;
        if(previous.flipped!==input.flipped)v=input.depth-v;
        const anchor={...o.seatAnchor,x:input.orientation==='vertical'?w-v:u,y:input.orientation==='vertical'?u:v};
        return {...o,seatAnchor:anchor,...worldFromAnchor(root,anchor)};
      })};
    }
  }
  const geometry=compositeGeometry(input),parent={...object,w:geometry.w,h:geometry.h};
  const wcId=String(object.config?.workstationWcId||object.config?.mockWcId||(object.config?.source as any)?.wcId||'');
  if(!wcId)throw new Error('Cần Workcenter cùng tầng để tạo Seat.');
  const parameters=geometry.parameters;
  const positions=geometry.anchors.map(a=>({...worldFromAnchor(parent,a),side:a.side,index:a.index}));
  const base={...layout,objects:layout.objects.map(o=>o.id===parent.id?parent:o)};
  let next=syncWorkstationSeats(base,parent,positions,{wcId},liveSeats,{compositeVersion:3.1,composite:parameters,
    seatsA:parameters.seatsA,seatsB:parameters.seatsB,spacing:parameters.spacing,gap:parameters.gap,equipmentVersion:3.2});
  const root=next.objects.find(o=>o.id===parent.id)!,ids=workstationSeatIds(root);
  return {...next,objects:next.objects.map(o=>{
    if(o.businessRef?.type!=='SEAT')return o;const i=ids.indexOf(o.businessRef.id);if(i<0)return o;
    return {...o,parentId:root.id,seatAnchor:geometry.anchors[i],rotation:0};
  })};
}
export function createComposite(layout:LayoutDocument,object:CanvasObject,liveSeats:Seat[]):LayoutDocument {
  if(specialWorkstationKind(object)){
    const defaults=WORKSTATION_COMPONENT_REGISTRY[object.typeId]?.defaults;
    const parameters={...(defaults??specialParameters(object)),...object.config?.specialComposite as object} as ReturnType<typeof specialParameters>;
    const clean={...object,config:{...object.config,supervisorId:undefined,storageBags:[],specialSlots:[]}};
    return {...layout,objects:[...layout.objects,configureSpecialObject(clean,parameters)]};
  }
  const kind=compositeKind(object);if(!kind)return {...layout,objects:[...layout.objects,object]};
  const registered=WORKSTATION_REGISTRY[object.typeId]??Object.values(WORKSTATION_REGISTRY).find(r=>r.kind===kind)!;
  const cfg={...registered.defaults,...object.config?.composite as Partial<CompositeParameters>};
  const candidates=[...WORKCENTERS,...(layout.mockMasterData?.workcenters??[])].filter(w=>w.floorId===layout.floorId&&w.configStatus==='ACTIVE');
  const wc=candidates.sort((a,b)=>Number(a.executionMode!=='HUMAN_ONLY')-Number(b.executionMode!=='HUMAN_ONLY')||Math.hypot(a.x-object.x,a.y-object.y)-Math.hypot(b.x-object.x,b.y-object.y))[0];
  if(!wc)throw new Error('Tầng chưa có Workcenter hợp lệ; tạo / mapping WC trước.');
  const parent={...object,config:{...object.config,workstationWcId:wc.id}};
  return configureComposite({...layout,objects:[...layout.objects,parent]},parent,cfg,liveSeats);
}

/** Duplicate a complete cluster with fresh object/Seat identities and empty runtime; reuse WC mapping only. */
export function duplicateComposites(layout:LayoutDocument,selected:CanvasObject[],liveSeats:Seat[],sourceObjects=layout.objects) {
  let next=layout;const selectedIds:string[]=[];
  for(const object of selected){
    if(!isComposite(object))continue;
    const clone:CanvasObject={...object,id:`obj-${crypto.randomUUID()}`,x:object.x+24,y:object.y+24,businessRef:undefined,
      config:{...detachedWorkstationConfig(object),compositeVersion:3.1,workstationWcId:object.config?.workstationWcId},zIndex:Math.max(...next.objects.map(o=>o.zIndex),0)+1};
    const oldIds=workstationSeatIds(object),children=oldIds.map(id=>sourceObjects.find(o=>o.parentId===object.id&&o.businessRef?.id===id)).filter((o):o is CanvasObject=>Boolean(o));
    const anchors=children.map(c=>c.seatAnchor!);
    const positions=anchors.map(a=>({...worldFromAnchor(clone,a),side:a.side,index:a.index}));
    next=syncWorkstationSeats({...next,objects:[...next.objects,clone]},clone,positions,{wcId:String(object.config?.workstationWcId)},liveSeats,{composite:compositeParameters(object),compositeVersion:3.1});
    const ids=workstationSeatIds(next.objects.find(o=>o.id===clone.id)!);
    next={...next,objects:next.objects.map(o=>{const i=o.businessRef?.type==='SEAT'?ids.indexOf(o.businessRef.id):-1;return i<0?o:{...o,parentId:clone.id,seatAnchor:anchors[i],rotation:0};})};
    selectedIds.push(clone.id);
  }
  return {layout:next,selectedIds};
}
