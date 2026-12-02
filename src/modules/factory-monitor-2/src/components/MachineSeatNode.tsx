import React from 'react';
import {MachineComponent} from './MachineComponent';
import {operatorSide} from '../utils/machineComponent';
import { DisplayMode, Machine, PhysicalElement, PhysicalElementType, Seat, SemanticZoomTier, Worker } from '../types/mes';
import { machineOnOff, variantForElementType } from '../utils/machineTypes';
import { machineDisplayName } from '../utils/displayNames';

/** Compatibility adapter; the shared MachineComponent owns the visual and operator. */
export const MachineSeatNode: React.FC<{
  el: PhysicalElement;
  type: PhysicalElementType;
  seat: Seat;
  worker: Worker | undefined;
  machine: Machine | undefined;
  zoomTier: SemanticZoomTier;
  scale: number;
  displayMode: DisplayMode;
  motionEnabled: boolean;
  companion?: boolean;
  isSelected: boolean;
  isDimmed: boolean;
  isPulsing: boolean;
  isDispatchMode: boolean;
  isDispatchHighlighted: boolean;
  dispatchHint?: string;
  onSelect: (seat: Seat) => void;
  onDropOnSeat?: (seat: Seat, e: React.DragEvent<HTMLDivElement>) => void;
}> = React.memo(({ el, type, seat, worker, machine, zoomTier, scale, motionEnabled,
  isSelected, isDimmed, isPulsing, isDispatchMode, isDispatchHighlighted, dispatchHint, onSelect, onDropOnSeat }) => {
  const status=machineOnOff(machine?.runtimeStatus),variant=variantForElementType(type),name=machineDisplayName(type,seat.code,el.label);
  return <MachineComponent id={el.id} variant={variant} x={el.x} y={el.y} w={el.w} h={el.h} rotation={el.rotation}
    seatId={seat.id} machineId={machine?.id} worker={worker} bagCount={seat.bags.length} status={status} scale={scale} zoomTier={zoomTier}
    side={operatorSide(el as any)} motionEnabled={motionEnabled} mode={isDispatchMode?'DISPATCH':'MONITOR'}
    name={name} title={`${name} · Máy ${status} · ${worker?.fullName??'Chưa có người vận hành'} · ${seat.bags.length} Bag`}
    selected={isSelected} dimmed={isDimmed} pulsing={isPulsing} highlighted={isDispatchHighlighted}
    onSelect={()=>onSelect(seat)} onDrop={onDropOnSeat?e=>onDropOnSeat(seat,e):undefined}/>;
});
