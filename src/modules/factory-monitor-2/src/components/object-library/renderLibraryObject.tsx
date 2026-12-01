import React from 'react';
import { FactoryObjectBaseProps } from './types';
import {
  WallObject, DoorObject, ColumnObject, StairsObject, ElevatorObject, WashBasinObject, CabinetObject,
  WalkwayObject, ZoneObject,
} from './PhysicalObjects';
import {
  SingleWorkbenchObject, DoubleWorkbenchObject, AssemblyBenchObject, LaserMachineObject, PUKMachineObject,
  PolishingMachineObject, CastingMachineObject, SupervisorDeskObject, BagStorageRackObject,
} from './ProductionObjects';
import {
  WorkerAvatarObject, MachineMarkerObject, EmptySeatObject, BagCounterObject, StatusMarkerObject,
  WorkerRuntimeOverlayObject, TransferBagObject,
} from './RuntimeObjects';
import {
  RoomContainerObject, EmergencyExitObject, RestroomObject, DirectionalAisleObject, AmanoObject, FurnaceObject,
  DryingUnitObject, UltrasonicUnitObject, SprayStationObject, MixingUnitObject, HotWaterTankObject,
  OverflowTankObject, StorageTankObject, BombCageObject, CuttingStationObject, GenericMachineObject,
  TransferTableObject, SortingTableObject, QCWorkbenchObject, PackingTableObject,
} from './FactoryFloorObjects';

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
    case 'single-workbench': return <SingleWorkbenchObject {...base} label={label} slotCount={(config?.slotCount as number) ?? 2} />;
    case 'double-workbench': return <DoubleWorkbenchObject {...base} label={label} />;
    case 'assembly-bench': return <AssemblyBenchObject {...base} label={label} />;
    case 'laser-machine': return <LaserMachineObject {...base} machineCode={label} />;
    case 'puk-machine': return <PUKMachineObject {...base} machineCode={label} />;
    case 'polishing-machine': return <PolishingMachineObject {...base} machineCode={label} />;
    case 'casting-machine': return <CastingMachineObject {...base} machineCode={label} />;
    case 'supervisor-desk': return <SupervisorDeskObject {...base} label={label} />;
    case 'bag-storage-rack': return <BagStorageRackObject {...base} />;
    case 'amano': return <AmanoObject {...base} label={label ?? 'Amano'} />;
    case 'furnace': return <FurnaceObject {...base} label={label} />;
    case 'drying-unit': return <DryingUnitObject {...base} label={label} />;
    case 'ultrasonic-unit': return <UltrasonicUnitObject {...base} label={label} />;
    case 'spray-station': return <SprayStationObject {...base} label={label} />;
    case 'mixing-unit': return <MixingUnitObject {...base} label={label} />;
    case 'hot-water-tank': return <HotWaterTankObject {...base} label={label} />;
    case 'overflow-tank': return <OverflowTankObject {...base} label={label} />;
    case 'storage-tank': return <StorageTankObject {...base} label={label} />;
    case 'bomb-cage': return <BombCageObject {...base} label={label ?? 'Lồng bom'} />;
    case 'cutting-station': return <CuttingStationObject {...base} label={label} />;
    case 'generic-machine': return <GenericMachineObject {...base} label={label} unmapped={config?.unmapped !== false} />;
    case 'transfer-table': return <TransferTableObject {...base} label={label ?? 'Bàn trung chuyển'} />;
    case 'sorting-table': return <SortingTableObject {...base} label={label ?? 'Bàn lựa hàng SA/B4'} />;
    case 'qc-workbench': return <QCWorkbenchObject {...base} label={label ?? 'Bàn QC'} />;
    case 'packing-table': return <PackingTableObject {...base} label={label ?? 'Bàn đóng gói'} />;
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
