import type { CanvasObject, LayoutDocument } from '../components/builder/builderTypes';
import type { Seat } from '../types/mes';
import { anchorFromWorld, compositeGeometry, compositeKind, compositeParameters, isComposite, worldFromAnchor, type CompositeParameters,isSpecialComposite,specialParameters,managementAnchors } from './workstationRegistry';
import {configureSpecialObject} from './specialWorkstations';
import { workstationSeatIds } from './functionalWorkstations';

/** Preserve geometry on migration. Explicit V2 membership outranks proximity; ambiguous unowned Seats stay unparented. */
export function migrateCompositeLayout(input:LayoutDocument,seats:Seat[]):LayoutDocument {
  if(input.workstationMigration?.version===3.1)return input;
  const tables=input.objects.filter(o=>compositeKind(o)),byId=new Map(input.objects.map(o=>[o.id,o]));
  const entities=new Map(seats.map(s=>[s.id,s]));
  const owners=new Map<string,CanvasObject[]>();
  for(const table of tables)for(const id of workstationSeatIds(table))owners.set(id,[...(owners.get(id)??[]),table]);
  const groups=new Map(tables.map(t=>[t.id,[] as CanvasObject[]]));
  const unresolved:NonNullable<LayoutDocument['workstationMigration']>['unresolved']=[];
  const machineSeats=new Set(input.objects.filter(o=>!compositeKind(o)).map(o=>(o.config?.source as any)?.seatId).filter(Boolean));
  for(const seat of input.objects.filter(o=>o.businessRef?.type==='SEAT')){
    const id=seat.businessRef!.id,entity=entities.get(id);if(!entity)continue;
    const linked=owners.get(id)??[];
    let parent=linked.length===1?linked[0]:undefined;
    if(linked.length>1){unresolved.push({seatId:id,reason:'Seat được liên kết với nhiều bàn; cần xác định Parent.',candidates:linked.map(o=>o.id)});continue;}
    if(parent && String(parent.config?.workstationWcId??(parent.config?.source as any)?.wcId??'')!==entity.wcId){unresolved.push({seatId:id,reason:'Workcenter của bàn và Seat khác nhau.',candidates:[parent.id]});continue;}
    if(!parent){
      if(machineSeats.has(id)||entity.executionMode==='HUMAN_MACHINE')continue;
      const candidates=tables.filter(t=>String(t.config?.workstationWcId??(t.config?.source as any)?.wcId??'')===entity.wcId).map(t=>{
        const a=anchorFromWorld(t,seat);return {t,d:Math.hypot(Math.max(-a.x,0,a.x-t.w),Math.max(-a.y,0,a.y-t.h))};
      }).filter(x=>x.d<=80).sort((a,b)=>a.d-b.d);
      if(candidates.length===1||(candidates.length>1&&candidates[1].d-candidates[0].d>12))parent=candidates[0]?.t;
      else{unresolved.push({seatId:id,reason:candidates.length?'Khoảng cách tới các bàn gần bằng nhau; không tự gom.':'Không có bàn cùng WC đủ gần.',candidates:candidates.map(x=>x.t.id)});continue;}
    }
    groups.get(parent!.id)!.push(seat);
  }
  const patches=new Map<string,CanvasObject>();
  for(const table of tables){
    const group=groups.get(table.id)!,oldKeys=(table.config?.workstationSeatKeys as string[])??[];
    const previousIds=workstationSeatIds(table);let a=0,b=0;
    const vertical=table.h>table.w*1.15;
    for(const seat of group){const local=anchorFromWorld(table,seat),key=oldKeys[previousIds.indexOf(seat.businessRef!.id)];
      const side:keyof {A:1;B:1}=key?.startsWith('B')?'B':key?.startsWith('A')?'A':(vertical?local.x<=table.w/2:local.y>=table.h/2)?'A':'B';
      const index=side==='A'?a++:b++;
      patches.set(seat.id,{...seat,parentId:table.id,seatAnchor:{...local,side,index,custom:true}});
    }
    const parameters:CompositeParameters={placement:a&&b?'both':b?'right':'left',seatsA:a,seatsB:b,flipped:false,orientation:vertical?'vertical':'horizontal',sizing:'fixed',length:vertical?table.h:table.w,depth:vertical?table.w:table.h,spacing:56,gap:8};
    patches.set(table.id,{...table,config:{...table.config,compositeVersion:3.1,composite:parameters,
      workstationSeatIds:group.map(s=>s.businessRef!.id),workstationSeatKeys:group.map(s=>{const anchor=patches.get(s.id)!.seatAnchor!;return `${anchor.side}${anchor.index}`;})}});
  }
  return {...input,objects:input.objects.map(o=>patches.get(o.id)??o),workstationMigration:{version:3.1,unresolved}};
}

/** Anchors are authoritative. Absolute Seat x/y is only a compatibility projection for existing MES APIs. */
export function projectCompositeChildren(layout:LayoutDocument):LayoutDocument {
  const parents=new Map(layout.objects.filter(isComposite).map(o=>[o.id,o]));
  return {...layout,objects:layout.objects.map(o=>{
    const parent=o.parentId?parents.get(o.parentId):undefined;
    return parent&&o.seatAnchor?{...o,...worldFromAnchor(parent,o.seatAnchor)}:o;
  })};
}

export function updateCompositeGeometry(previous:LayoutDocument,updates:(Partial<CanvasObject>&{id:string})[]):LayoutDocument {
  const patches=new Map(updates.map(u=>[u.id,u])),parents=new Map(previous.objects.filter(isComposite).map(o=>[o.id,o]));
  const anchorUpdates=new Map<string,CanvasObject['seatAnchor']>();
  const objects=previous.objects.map(o=>{
    const patch=patches.get(o.id);if(!patch)return o;
    let next={...o,...patch};
    if(isSpecialComposite(o)&&(patch.w!==undefined||patch.h!==undefined)){
      const p=specialParameters(o);next=configureSpecialObject(next,{...p,sizing:'fixed',length:p.orientation==='vertical'?next.h:next.w,depth:p.orientation==='vertical'?next.w:next.h});
    }
    if(isComposite(o)){
      if(patch.w!==undefined||patch.h!==undefined){
        const cfg=compositeParameters(o),vertical=cfg.orientation==='vertical';
        const g=compositeGeometry({...cfg,sizing:'fixed',length:vertical?next.h:next.w,depth:vertical?next.w:next.h});
        next={...next,w:g.w,h:g.h,config:{...next.config,composite:g.parameters}};
        const ids=workstationSeatIds(o),keys=(o.config?.workstationSeatKeys as string[])??[];
        for(const child of previous.objects.filter(c=>c.parentId===o.id)){
          const i=ids.indexOf(child.businessRef?.id??''),key=keys[i];
          const a=g.anchors.find(a=>`${a.side}${a.index}`===key);
          if(a)anchorUpdates.set(child.id,a);
        }
      }
      parents.set(next.id,next);
    }
    return next;
  });
  const next={...previous,objects:objects.map(o=>{
    const parent=o.parentId?parents.get(o.parentId):undefined;if(!parent)return o;
    const explicit=patches.get(o.id);
    const anchor=explicit&&(explicit.x!==undefined||explicit.y!==undefined)?{...o.seatAnchor!,...anchorFromWorld(parent,o),custom:true}:anchorUpdates.get(o.id)??o.seatAnchor;
    return anchor?{...o,seatAnchor:anchor,...worldFromAnchor(parent,anchor)}:o;
  })};
  return next;
}
export function compositeBounds(parent:CanvasObject,objects:CanvasObject[]) {
  const r=parent.rotation*Math.PI/180,cx=parent.x+parent.w/2,cy=parent.y+parent.h/2;
  const points=[[-parent.w/2,-parent.h/2],[parent.w/2,-parent.h/2],[parent.w/2,parent.h/2],[-parent.w/2,parent.h/2]].map(([x,y])=>({x:cx+x*Math.cos(r)-y*Math.sin(r),y:cy+x*Math.sin(r)+y*Math.cos(r)}));
  // Supervisor desk User Anchors belong to the desk: selection bounds include them.
  const boxes=[...points.map(p=>({...p,w:0,h:0})),...objects.filter(o=>o.parentId===parent.id&&!o.hidden),...managementAnchors(parent).map(a=>({...worldFromAnchor(parent,a),w:44,h:44}))];
  const x=Math.min(...boxes.map(o=>o.x)),y=Math.min(...boxes.map(o=>o.y));return {x,y,w:Math.max(...boxes.map(o=>o.x+o.w))-x,h:Math.max(...boxes.map(o=>o.y+o.h))-y};
}
