import React from 'react';
import type { CanvasObject } from '../builder/builderTypes';
import { WorkstationV2Object } from './WorkstationV2';
import { compositeParameters, compositeVisualKind, worldFromAnchor,equipmentZones,specialWorkstationKind,specialParameters,specialLayoutSlots,managementAnchors } from '../../utils/workstationRegistry';

export type ManagementAnchor = ReturnType<typeof managementAnchors>[number];

/** Shared composite view: unchanged table asset, local Seat groups/anchors and caller-owned runtime slots. */
export const WorkstationBase:React.FC<{
  object:CanvasObject; seats?:CanvasObject[]; renderSeat?:(seat:CanvasObject)=>React.ReactNode;
  equipmentSeats?:CanvasObject[];
  /** Supervisor desk: the caller draws each management User Anchor (same 44px anchor slot as Worker Seats). */
  renderManagementAnchor?:(anchor:ManagementAnchor)=>React.ReactNode;
  mode?:'EDIT'|'MONITOR'|'DISPATCH';
  showTable?:boolean;
}> = ({object,seats=[],equipmentSeats,renderSeat,renderManagementAnchor,mode='EDIT',showTable=true}) => {
  const special=specialWorkstationKind(object),cfg=special?specialParameters(object):compositeParameters(object),kind=special??compositeVisualKind(object);
  const production=compositeParameters(object),a=production.flipped?production.seatsB:production.seatsA,b=production.flipped?production.seatsA:production.seatsB;
  const units=['assembly','cutting','sorting','qc','packing'].includes(kind)?equipmentZones(object,equipmentSeats??seats):undefined;
  const bags=(object.config?.storageBags as {slotId?:string;slot:number}[])??[];
  const specialVisual=special?specialLayoutSlots(object).map(slot=>({...slot,x:slot.along,y:slot.across,
    filled:mode!=='EDIT'&&bags.some(b=>b.slotId?b.slotId===slot.id:b.slot===slot.index)})):undefined;
  return <div data-workstation-component="3.2" data-workstation-parent={object.id} data-placement={special?undefined:production.placement}
    style={{position:'relative',width:object.w,height:object.h,pointerEvents:'none'}}>
    {showTable&&<div data-workstation-table style={{position:'absolute',left:0,top:0,width:object.w,height:object.h,transform:`rotate(${object.rotation}deg)`}}>
      <div style={cfg.orientation==='vertical'?{position:'absolute',transform:`translate(${object.w}px, 0) rotate(90deg)`,transformOrigin:'0 0'}:undefined}>
      <WorkstationV2Object kind={kind} width={cfg.orientation==='vertical'?object.h:object.w} height={cfg.orientation==='vertical'?object.w:object.h} label={object.displayName??object.label}
        seatsA={kind==='single'?production.seatsA+production.seatsB:a} seatsB={b}
        facing={((production.placement==='right')!==production.flipped)?'B':'A'}
        equipmentZones={units} bothSides={production.seatsA>0&&production.seatsB>0} specialVisualSlots={specialVisual}/>
      </div>
    </div>}
    {(['A','B'] as const).map(side=><div key={side} data-seat-group={side}>
      {seats.filter(s=>s.seatAnchor?.side===side).map(seat=>{
        const pos=seat.seatAnchor?worldFromAnchor(object,seat.seatAnchor):seat;
        return <div key={seat.id} data-seat-anchor={seat.id} data-composite-runtime={mode==='EDIT'?undefined:seat.businessRef?.id}
          style={{position:'absolute',left:pos.x-object.x,top:pos.y-object.y,width:seat.w,height:seat.h,pointerEvents:'auto'}}>{renderSeat?.(seat)}</div>;
      })}
    </div>)}
    {renderManagementAnchor&&<div data-management-group={object.id}>{managementAnchors(object).map(a=>{
      const pos=worldFromAnchor(object,a);
      return <div key={a.id} data-management-anchor={a.id} data-management-label={a.label} data-management-side={a.side}
        style={{position:'absolute',left:pos.x-object.x,top:pos.y-object.y,width:44,height:44,pointerEvents:'auto'}}>{renderManagementAnchor(a)}</div>;
    })}</div>}
  </div>;
};
