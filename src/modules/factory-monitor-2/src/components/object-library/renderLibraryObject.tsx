import React from 'react';
import { FactoryObjectBaseProps } from './types';
import {
  WallObject, DoorObject, ColumnObject, StairsObject, ElevatorObject, WashBasinObject, CabinetObject,
  WalkwayObject, ZoneObject,
} from './PhysicalObjects';
import {
  WorkerAvatarObject, MachineMarkerObject, EmptySeatObject, BagCounterObject, StatusMarkerObject,
  WorkerRuntimeOverlayObject, TransferBagObject,
} from './RuntimeObjects';
import { RoomContainerObject, EmergencyExitObject, RestroomObject, DirectionalAisleObject } from './FactoryFloorObjects';
import { WorkstationV2Object, WORKSTATION_KIND_BY_ID } from './WorkstationV2';
import { WorkstationBase } from './WorkstationBase';
import { WORKSTATION_REGISTRY,WORKSTATION_COMPONENT_REGISTRY } from '../../utils/workstationRegistry';
import { MachineV2Object, MACHINE_LIBRARY_VARIANT } from './MachineV2';
import { MachineGridPreview } from './MachineGridFrame';
import { NavigationPath } from './NavigationObjects';
import { NAV_KIND_BY_ID, navParams } from '../../utils/navigation';

/**
 * Single typeId → component switch for the whole Object Library. Used by the
 * Builder canvas, the Object Library panel/playground and the Monitor
 * (PhysicalElementView), so every surface draws an object identically.
 */
export function renderLibraryObject(
  typeId: string,
  w: number,
  h: number,
  label?: string,
  config?: Record<string, unknown>,
  state: FactoryObjectBaseProps['state'] = 'default',
): React.ReactNode {
  const base: FactoryObjectBaseProps = { width: w, height: h, state };
  // All 24 machine components share the V2 Machine Base Component (static in library / Builder).
  // Flexible Machine Grid V3.1: library tile only (the grid itself is a Builder structure).
  if (typeId === 'machine-grid') return <MachineGridPreview width={w} height={h} />;
  // Navigation Layer V2 (Soft Green Walkway): parametric paths, junctions, arrows, entrances.
  if (NAV_KIND_BY_ID[typeId]) return <NavigationPath width={w} height={h} params={navParams({ typeId, h, config })} detail={(config?.navDetail as 'bg' | 'line' | 'full') ?? 'full'} showDemo={config?.navShowDemo !== false} />;
  const variant = MACHINE_LIBRARY_VARIANT[typeId];
  if (variant) return <MachineV2Object {...base} variant={variant} running={state === 'active'} ariaLabel={label ?? typeId} />;
  // The 10 production furniture components share the parametric Workstation V2 base.
  const kind = WORKSTATION_KIND_BY_ID[typeId];
  if(kind&&config?.compositeVersion===3.1)return <WorkstationBase object={{id:'library',typeId,x:0,y:0,w,h,rotation:0,label,config} as any}/>;
  if(WORKSTATION_REGISTRY[typeId])return <WorkstationBase object={{id:'library',typeId,x:0,y:0,w,h,rotation:0,label,config:{compositeVersion:3.1,composite:{...WORKSTATION_REGISTRY[typeId].defaults,orientation:h>w*1.15?'vertical':'horizontal'}}} as any}/>;
  if(WORKSTATION_COMPONENT_REGISTRY[typeId])return <WorkstationBase object={{id:'library',typeId,x:0,y:0,w,h,rotation:0,label,config:{specialComposite:{...WORKSTATION_COMPONENT_REGISTRY[typeId].defaults,orientation:h>w*1.15?'vertical':'horizontal'},...config}} as any}/>;
  if (kind) {
    const num = (k: string) => (typeof config?.[k] === 'number' ? (config[k] as number) : undefined);
    return <WorkstationV2Object {...base} kind={kind} label={label} seatsA={num('seatsA') ?? num('slotCount')} seatsB={num('seatsB')}
      facing={config?.facing === 'B' ? 'B' : config?.facing === 'A' ? 'A' : undefined} capacity={num('capacity')} bagCount={num('bagCount')} />;
  }
  switch (typeId) {
    case 'wall': return <WallObject {...base} variant={(config?.variant as 'EXTERIOR' | 'PARTITION') ?? 'EXTERIOR'} />;
    case 'partition-wall': return <WallObject {...base} variant="PARTITION" />;
    case 'door': return <DoorObject {...base} isDouble={!!config?.isDouble} />;
    case 'column': return <ColumnObject {...base} />;
    case 'stairs': return <StairsObject {...base} />;
    case 'elevator': return <ElevatorObject {...base} label={label} />;
    case 'wash-basin': return <WashBasinObject {...base} />;
    case 'cabinet': return <CabinetObject {...base} />;
    case 'walkway': return <WalkwayObject {...base} />;
    case 'directional-aisle': return <DirectionalAisleObject {...base} />;
    case 'zone': return <ZoneObject {...base} zoneLabel={label} />;
    case 'room-container': return <RoomContainerObject {...base} label={label} />;
    case 'emergency-exit': return <EmergencyExitObject {...base} label={label} />;
    case 'restroom': return <RestroomObject {...base} label={label} />;
    case 'worker-avatar': return <WorkerAvatarObject {...base} fullName={label ?? 'Worker'} />;
    case 'machine-marker': return <MachineMarkerObject {...base} machineCode={label ?? 'Machine'} />;
    case 'empty-seat': return <EmptySeatObject {...base} slotLabel={label} />;
    case 'bag-counter': return <BagCounterObject {...base} count={(config?.count as number) ?? 0} />;
    case 'status-marker': return <StatusMarkerObject {...base} statusCode={(config?.statusCode as string) ?? 'ON'} />;
    case 'worker-runtime-overlay': return <WorkerRuntimeOverlayObject {...base} fullName={label ?? 'Worker'} />;
    case 'transfer-bag': return <TransferBagObject {...base} bagCode={label ?? 'BAG-001'} />;
    default: return null;
  }
}

/**
 * Library SVGs carry a 4 px safety pad (ObjectFrame). This wrapper cancels it
 * so the drawing sits exactly on the object's x/y/w/h box.
 */
export const LibraryObjectBox: React.FC<{
  typeId: string; w: number; h: number; label?: string; config?: Record<string, unknown>; title?: string;
}> = ({ typeId, w, h, label, config, title }) => (
  <div style={{ position: 'relative', width: w, height: h }} title={title}>
    <div style={{ position: 'absolute', left: -4, top: -4, lineHeight: 0 }}>
      {renderLibraryObject(typeId, w, h, label, config)}
    </div>
  </div>
);
