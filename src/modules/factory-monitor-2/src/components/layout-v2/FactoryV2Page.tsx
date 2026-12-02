import { WorkstationSpecialLayer } from '../WorkstationSpecialLayer';
import { BUILDINGS, FLOORS, PRODUCTION_UNITS, PRODUCTION_LINES, WORKCENTERS } from '../../data/mockFactoryData';
import { CanvasObject, LayoutDocument } from '../builder/builderTypes';
import { LayoutManager } from '../builder/LayoutManager';
import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BagTransferEvent,
  Building,
  DemoScenario,
  DispatchPendingBag,
  DisplayMode,
  Floor,
  FloorLayout,
  Machine,
  PageMode,
  PhysicalViewMode,
  ProductionLine,
  ProductionUnit,
  RuntimeActivityEvent,
  SearchResultItem,
  Seat,
  Site,
  Workcenter,
  Worker,
} from '../../types/mes';
import { ModeFilterValue, StatusFilterValue } from '../SearchToolbar';
import { LayoutExplorer } from '../LayoutExplorer';
import { CanvasFocusRequest, FactoryCanvas2D } from '../FactoryCanvas2D';
import { ResourcePanel } from '../ResourcePanel';
import { BuilderPreviewMode } from '../BuilderPreviewMode';
import { DispatchBagQueuePanel } from '../DispatchBagQueuePanel';
import { DispatchTargetPanel } from '../DispatchTargetPanel';
import { ObjectLibraryPlayground } from '../object-library/ObjectLibraryPlayground';
import { FactoryV2Header } from './FactoryV2Header';
import { HostScope, useHostScopeBridge } from './hostScopeBridge';
import { FactoryV2Toolbar } from './FactoryV2Toolbar';
import { FactoryV2DetailPanel } from './FactoryV2DetailPanel';
import { LayoutEditorPage } from '../builder/LayoutEditorPage';

export interface FactoryV2PageProps {
  currentLayout?: LayoutDocument;
  onLayoutSaved:(layout:LayoutDocument)=>void;
  sites: Site[];
  buildingsInSite: Building[];
  buildingFloors: Floor[];
  allFloorsInScope: Floor[];
  floorLayouts: Record<string, FloorLayout>;
  activeBuilding: Building | undefined;
  activeFloor: Floor | undefined;
  activeFloorLayout: FloorLayout | undefined;
  headerUnits: ProductionUnit[];
  siteUnits: ProductionUnit[];
  activeUnits: ProductionUnit[];
  allScopeLines: ProductionLine[];
  siteLines: ProductionLine[];
  scopedLines: ProductionLine[];
  siteWcs: Workcenter[];
  allScopeWcs: Workcenter[];
  scopedWcs: Workcenter[];
  liveSeats: Seat[];
  allScopeSeats: Seat[];
  siteSeats: Seat[];
  scopedSeats: Seat[];
  siteWorkers: Worker[];
  scopeWorkers: Worker[];
  siteMachines: Machine[];
  scopeMachines: Machine[];
  bagCountByFloor: Record<string, number>;
  seatCountByFloor: Record<string, number>;
  canvasWidth: number;
  canvasHeight: number;
  selectedSiteId: string;
  selectedUnitId: string;
  selectedLineFilter: string;
  physicalViewMode: PhysicalViewMode;
  pageMode: PageMode;
  displayMode: DisplayMode;
  demoScenario: DemoScenario;
  isFullscreen: boolean;
  explorerOpen: boolean;
  resourcePanelOpen: boolean;
  isObjectLibraryOpen: boolean;
  isSimulationPlaying: boolean;
  animationsPaused: boolean;
  prefersReducedMotion: boolean;
  motionEnabled: boolean;
  isEmptyScenario: boolean;
  siteDisplayName: string;
  physicalScopeLabel: string | undefined;
  // Selection
  selectedSeatId: string | null;
  selectedWcId: string | null;
  selectedLineId: string | null;
  selectedSeat: Seat | null;
  detailSite: Site | undefined;
  detailBuilding: Building | undefined;
  detailFloor: Floor | undefined;
  detailUnit: ProductionUnit | undefined;
  detailLine: ProductionLine | undefined;
  detailWc: Workcenter | undefined;
  detailWorker: Worker | undefined;
  detailMachine: Machine | undefined;
  // Search & Filter
  rawSearchQuery: string;
  searchResults: SearchResultItem[];
  activeResultIndex: number;
  hasActiveSearchHighlight: boolean;
  statusFilter: StatusFilterValue;
  modeFilter: ModeFilterValue;
  matchedSeatIds: Set<string>;
  matchedWcIds: Set<string>;
  matchedLineIds: Set<string>;
  pulsingTargetId: string | null;
  hasActiveHighlightOrFilter: boolean;
  focusRequest: CanvasFocusRequest | null;
  // Motion / Live overlays
  activeTransfer: BagTransferEvent | null;
  arrivalPulseMap: Record<string, number>;
  updatePulseMap: Record<string, number>;
  badgePulseMap: Record<string, number>;
  resourcePulseMap: Record<string, number>;
  activityEvents: RuntimeActivityEvent[];
  // Dispatch
  pendingDispatchBags: DispatchPendingBag[];
  selectedDispatchBagIds: string[];
  selectedDispatchBags: DispatchPendingBag[];
  selectedDispatchResource: { kind: 'WORKER' | 'MACHINE'; id: string } | null;
  dispatchNotice: { kind: 'success' | 'error'; text: string } | null;
  dispatchHasActiveSelection: boolean;
  dispatchMatchedSeatIds: Set<string>;
  dispatchHintMap: Record<string, string>;
  // Handlers
  onChangeSite: (siteId: string) => void;
  onChangeBuilding: (buildingId: string) => void;
  onSelectFloor: (floorId: string, buildingId?: string) => void;
  onChangePhysicalViewMode: (mode: PhysicalViewMode) => void;
  onChangeUnit: (unitId: string) => void;
  onChangeLineFilter: (val: string) => void;
  onChangePageMode: (mode: PageMode) => void;
  onChangeDisplayMode: (mode: DisplayMode) => void;
  onChangeDemoScenario: (scenario: DemoScenario) => void;
  onToggleFullscreen: () => void;
  onToggleExplorer: () => void;
  onToggleResourcePanel: () => void;
  onToggleObjectLibrary: () => void;
  onCloseObjectLibrary: () => void;
  onToggleSimulation: () => void;
  onToggleAnimationsPaused: () => void;
  onQueryChange: (val: string) => void;
  onSelectSearchResult: (result: SearchResultItem, index: number) => void;
  onStepSearchResult: (dir: -1 | 1) => void;
  onClearSearch: () => void;
  onChangeStatusFilter: (val: StatusFilterValue) => void;
  onChangeModeFilter: (val: ModeFilterValue) => void;
  onResetAllFilters: () => void;
  onFocusLine: (line: ProductionLine) => void;
  onFocusWorkcenter: (wc: Workcenter) => void;
  onFocusSeat: (seat: Seat) => void;
  onLocateSeatById: (seatId: string) => void;
  resourceDetailSeatId?: string | null;
  onSelectSeatResource?: (seat:Seat) => void;
  onSelectSeat: (seat: Seat) => void;
  onSelectWc: (wc: Workcenter) => void;
  onSelectLine: (line: ProductionLine) => void;
  onClearSelection: () => void;
  onSelectTargetSeatDispatch: (seat: Seat) => void;
  onFocusActivityEvent: (event: RuntimeActivityEvent) => void;
  onJumpToTransferDest: (transfer: BagTransferEvent) => void;
  onResetEmptyFilter: () => void;
  onToggleDispatchBag: (bagId: string) => void;
  onSetSelectedDispatchBagIds: (ids: string[]) => void;
  onSelectResourceForAssign: (res: { kind: 'WORKER' | 'MACHINE'; id: string } | null) => void;
  onClearDispatchSelection: () => void;
  onDropOnSeat: (seat: Seat, e: React.DragEvent<HTMLDivElement>) => void;
  onConfirmBagDispatch: (seatId: string, bagIds: string[]) => void;
  onConfirmAssignWorker: (seatId: string, workerId: string) => void;
  onConfirmAssignMachine: (seatId: string, machineId: string) => void;
  /** Monitor dispatch actions for the selected Seat (rendered inside the Seat detail panel). */
  seatActionsNode?: React.ReactNode;
  /** Modal overlays (Preview → Confirm). */
  overlayNode?: React.ReactNode;
  onResetDemoData?: () => void;
}

/**
 * Layout nhà máy 2 — Minimal Control Center, Progressive Disclosure & Maximum Canvas.
 * Reuses all shared MES Canvas, Dispatch, Builder, Object Library, and Data layers untouched.
 */
export const FactoryV2Page: React.FC<FactoryV2PageProps> = (props) => {
  const [managerOpen,setManagerOpen]=React.useState(false);
  const editorExitGuard=React.useRef<()=>boolean>(()=>true);
  const registerExitGuard=React.useCallback((guard:()=>boolean)=>{editorExitGuard.current=guard;},[]);
  const changeScope=(action:()=>void)=>{if(props.pageMode==='BUILDER'){if(!editorExitGuard.current())return;props.onChangePageMode('MONITOR');}action();};
  const [editorLayout,setEditorLayout]=React.useState<LayoutDocument|undefined>();
  // Ref captures the layout synchronously before React re-renders LayoutEditorPage
  const pendingEditorLayout=React.useRef<LayoutDocument|undefined>(undefined);
  const [editorKey,setEditorKey]=React.useState(0);
  const [libraryInsertion,setLibraryInsertion]=React.useState<CanvasObject|undefined>();
  const {
    sites,
    buildingsInSite,
    buildingFloors,
    allFloorsInScope,
    floorLayouts,
    activeBuilding,
    activeFloor,
    activeFloorLayout,
    headerUnits,
    siteUnits,
    activeUnits,
    allScopeLines,
    siteLines,
    scopedLines,
    siteWcs,
    allScopeWcs,
    scopedWcs,
    liveSeats,
    allScopeSeats,
    siteSeats,
    scopedSeats,
    siteWorkers,
    scopeWorkers,
    siteMachines,
    scopeMachines,
    bagCountByFloor,
    seatCountByFloor,
    canvasWidth,
    canvasHeight,
    selectedSiteId,
    selectedUnitId,
    selectedLineFilter,
    physicalViewMode,
    pageMode,
    displayMode,
    demoScenario,
    isFullscreen,
    explorerOpen,
    resourcePanelOpen,
    isObjectLibraryOpen,
    isSimulationPlaying,
    animationsPaused,
    prefersReducedMotion,
    motionEnabled,
    isEmptyScenario,
    siteDisplayName,
    physicalScopeLabel,
    selectedSeatId,
    selectedWcId,
    selectedLineId,
    selectedSeat,
    detailSite,
    detailBuilding,
    detailFloor,
    detailUnit,
    detailLine,
    detailWc,
    detailWorker,
    detailMachine,
    rawSearchQuery,
    searchResults,
    activeResultIndex,
    hasActiveSearchHighlight,
    statusFilter,
    modeFilter,
    matchedSeatIds,
    matchedWcIds,
    matchedLineIds,
    pulsingTargetId,
    hasActiveHighlightOrFilter,
    focusRequest,
    activeTransfer,
    arrivalPulseMap,
    updatePulseMap,
    badgePulseMap,
    resourcePulseMap,
    activityEvents,
    pendingDispatchBags,
    selectedDispatchBagIds,
    selectedDispatchBags,
    selectedDispatchResource,
    dispatchNotice,
    dispatchHasActiveSelection,
    dispatchMatchedSeatIds,
    dispatchHintMap,
  } = props;

  // Production Scope lives in the SEVAGO Global Header when embedded (no duplicate in-page selectors).
  const applyHostScope=(a:HostScope)=>changeScope(()=>{
    const site=a.site||'ALL_SITES';
    props.onChangeSite(site);
    if(site==='ALL_SITES')return;
    if(!a.building){props.onChangePhysicalViewMode('SITE_OVERVIEW');return;}
    props.onChangeBuilding(a.building);
    if(!a.floor){props.onChangePhysicalViewMode('BUILDING_OVERVIEW');return;}
    props.onSelectFloor(a.floor,a.building);
  });
  const hostScope=useHostScopeBridge({sites,buildings:BUILDINGS,floors:FLOORS,selectedSiteId,buildingId:activeBuilding?.id,floorId:activeFloor?.id,physicalViewMode,apply:applyHostScope});

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
      <FactoryV2Header
        hideScopeSelectors={hostScope}
        sites={sites}
        buildings={buildingsInSite}
        buildingFloors={buildingFloors}
        selectedSiteId={selectedSiteId}
        selectedBuildingId={activeBuilding?.id ?? ''}
        selectedFloorId={activeFloor?.id ?? ''}
        physicalViewMode={physicalViewMode}
        pageMode={pageMode}
        demoScenario={demoScenario}
        isFullscreen={isFullscreen}
        explorerOpen={explorerOpen}
        resourcePanelOpen={resourcePanelOpen}
        isSimulationPlaying={isSimulationPlaying}
        animationsPaused={animationsPaused}
        prefersReducedMotion={prefersReducedMotion}
        isObjectLibraryOpen={isObjectLibraryOpen}
        onChangeSite={id=>changeScope(()=>props.onChangeSite(id))}
        onChangeBuilding={id=>changeScope(()=>props.onChangeBuilding(id))}
        onSelectFloor={(fId) => changeScope(()=>props.onSelectFloor(fId, activeBuilding?.id))}
        onChangePhysicalViewMode={mode=>changeScope(()=>props.onChangePhysicalViewMode(mode))}
        onChangePageMode={mode=>{
          if(pageMode==='BUILDER'&&mode!=='BUILDER'&&!editorExitGuard.current())return;
          if(mode==='BUILDER'&&pageMode!=='BUILDER'){
            setLibraryInsertion(undefined);
            // Capture synchronously via ref so LayoutEditorPage always receives
            // the current floor's layout on first mount, even before setState settles
            pendingEditorLayout.current=props.currentLayout;
            setEditorLayout(props.currentLayout);
            setEditorKey(k=>k+1);
          }
          props.onChangePageMode(mode);
        }}
        onManageLayouts={()=>{if(pageMode!=='BUILDER'||editorExitGuard.current())setManagerOpen(true);}}
        onChangeDemoScenario={props.onChangeDemoScenario}
        onResetDemoData={props.onResetDemoData}
        onToggleFullscreen={props.onToggleFullscreen}
        onToggleExplorer={props.onToggleExplorer}
        onToggleResourcePanel={props.onToggleResourcePanel}
        onToggleSimulation={props.onToggleSimulation}
        onToggleAnimationsPaused={props.onToggleAnimationsPaused}
        onToggleObjectLibrary={()=>{if(pageMode!=='BUILDER'||editorExitGuard.current())props.onToggleObjectLibrary();}}
      />

      {managerOpen && <LayoutManager sites={sites} buildings={BUILDINGS} floors={FLOORS} onEdit={layout=>{setLibraryInsertion(undefined);pendingEditorLayout.current=layout;setEditorLayout(layout);setEditorKey(k=>k+1);setManagerOpen(false);props.onChangePageMode('BUILDER');}} onClose={()=>setManagerOpen(false)}/>}
      {isObjectLibraryOpen ? (
        <ObjectLibraryPlayground onExit={props.onCloseObjectLibrary} onAddWorkstation={value=>{
          const base=props.currentLayout;if(!base)return;
          const object={id:`obj-${crypto.randomUUID()}`,typeId:value.typeId,x:base.canvasWidth/2,y:base.canvasHeight/2,w:value.w,h:value.h,rotation:value.rotation,label:value.label,config:{...value.config,workstationVersion:2,workstationSeatIds:[]},locked:false,hidden:false,zIndex:Math.max(0,...base.objects.map(o=>o.zIndex))+1,layer:'PHYSICAL' as const};
          setLibraryInsertion(object);pendingEditorLayout.current=base;setEditorLayout(base);setEditorKey(k=>k+1);props.onCloseObjectLibrary();props.onChangePageMode('BUILDER');
        }} />
      ) : pageMode === 'BUILDER' ? (
        <LayoutEditorPage
          key={editorKey}
          registerExitGuard={registerExitGuard}
          initialLayout={pendingEditorLayout.current ?? editorLayout ?? props.currentLayout}
          initialObject={libraryInsertion}
          onSaved={props.onLayoutSaved}
          sites={sites}
          buildings={BUILDINGS}
          floors={FLOORS}
          units={PRODUCTION_UNITS}
          lines={PRODUCTION_LINES}
          workcenters={WORKCENTERS}
          onExitBuilder={() => props.onChangePageMode('MONITOR')}
          liveSeats={liveSeats}
        />
      ) : (
        <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          <FactoryV2Toolbar
            pageMode={pageMode}
            lines={scopedLines}
            workcenters={scopedWcs}
            seats={scopedSeats}
            workers={scopeWorkers}
            machines={scopeMachines}
            isEmptyScenario={isEmptyScenario}
            query={rawSearchQuery}
            onQueryChange={props.onQueryChange}
            results={searchResults}
            activeResultIndex={activeResultIndex}
            hasActiveSearchHighlight={hasActiveSearchHighlight}
            onSelectResult={props.onSelectSearchResult}
            onStepResult={props.onStepSearchResult}
            onClearSearch={props.onClearSearch}
            statusFilter={statusFilter}
            onChangeStatusFilter={props.onChangeStatusFilter}
            modeFilter={modeFilter}
            onChangeModeFilter={props.onChangeModeFilter}
            units={headerUnits}
            allLines={allScopeLines}
            selectedUnitId={selectedUnitId}
            selectedLineFilter={selectedLineFilter}
            onChangeUnit={props.onChangeUnit}
            onChangeLineFilter={props.onChangeLineFilter}
            onResetAllFilters={props.onResetAllFilters}
            dispatchSelectedCount={
              selectedDispatchBagIds.length + (selectedDispatchResource ? 1 : 0)
            }
            onClearDispatchSelection={props.onClearDispatchSelection}
          />

          {/* Main Workspace: Maximum Canvas */}
          <div className="flex-1 flex min-h-0 overflow-hidden relative">
            {dispatchNotice && (
              <div
                role="status"
                className={`absolute top-3 left-1/2 -translate-x-1/2 z-40 px-3.5 py-2 rounded-md border shadow-md text-xs font-medium flex items-center gap-2 ${
                  dispatchNotice.kind === 'success'
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-red-50 border-red-300 text-red-900'
                }`}
              >
                <span>{dispatchNotice.text}</span>
              </div>
            )}

            {pageMode === 'DISPATCH' ? (
              <DispatchBagQueuePanel
                pendingBags={pendingDispatchBags}
                selectedBagIds={selectedDispatchBagIds}
                workcentersInScope={scopedWcs}
                availableWorkers={siteWorkers}
                availableMachines={siteMachines}
                selectedResourceDrag={selectedDispatchResource}
                onToggleBag={props.onToggleDispatchBag}
                onSetSelectedBagIds={props.onSetSelectedDispatchBagIds}
                onSelectResourceForAssign={props.onSelectResourceForAssign}
              />
            ) : (
              explorerOpen && (
                <LayoutExplorer
                  siteLabel={siteDisplayName}
                  physicalScopeLabel={physicalScopeLabel}
                  units={activeUnits}
                  lines={scopedLines}
                  workcenters={scopedWcs}
                  seats={scopedSeats}
                  selectedLineId={selectedLineId}
                  selectedWcId={selectedWcId}
                  selectedSeatId={selectedSeatId}
                  isEmptyScenario={isEmptyScenario}
                  onFocusLine={props.onFocusLine}
                  onFocusWorkcenter={props.onFocusWorkcenter}
                  onFocusSeat={props.onFocusSeat}
                />
              )
            )}

            <FactoryCanvas2D
              workstationDocument={props.currentLayout}
              workstationOverlay={props.currentLayout && <WorkstationSpecialLayer layout={props.currentLayout} workers={siteWorkers} dispatch={pageMode==='DISPATCH'} onSaved={props.onLayoutSaved} />}
              uiMode="MINIMAL"
              physicalViewMode={physicalViewMode}
              sites={sites}
              buildings={buildingsInSite}
              buildingFloors={buildingFloors}
              allFloorsInScope={allFloorsInScope}
              floorLayouts={floorLayouts}
              activeBuilding={activeBuilding}
              activeFloor={activeFloor}
              activeFloorLayout={activeFloorLayout}
              unitsInScope={siteUnits}
              allScopeWorkcenters={siteWcs}
              allScopeSeats={siteSeats}
              bagCountByFloor={bagCountByFloor}
              seatCountByFloor={seatCountByFloor}
              canvasWidth={canvasWidth}
              canvasHeight={canvasHeight}
              lines={scopedLines}
              workcenters={scopedWcs}
              seats={scopedSeats}
              workers={siteWorkers}
              machines={siteMachines}
              displayMode={displayMode}
              onChangeDisplayMode={props.onChangeDisplayMode}
              onChangePhysicalViewMode={mode=>changeScope(()=>props.onChangePhysicalViewMode(mode))}
              motionEnabled={motionEnabled}
              isSimulationPlaying={demoScenario === 'LIVE' && isSimulationPlaying}
              selectedSeatId={selectedSeatId}
              selectedWcId={selectedWcId}
              selectedLineId={selectedLineId}
              matchedSeatIds={matchedSeatIds}
              matchedWcIds={matchedWcIds}
              matchedLineIds={matchedLineIds}
              pulsingTargetId={pulsingTargetId}
              hasActiveHighlightOrFilter={hasActiveHighlightOrFilter}
              focusRequest={focusRequest}
              demoScenario={demoScenario}
              activeTransfer={activeTransfer}
              arrivalPulseMap={arrivalPulseMap}
              updatePulseMap={updatePulseMap}
              badgePulseMap={badgePulseMap}
              resourcePulseMap={resourcePulseMap}
              activityEvents={activityEvents}
              isDispatchMode={pageMode === 'DISPATCH'}
              dispatchHasActiveSelection={dispatchHasActiveSelection}
              dispatchMatchedSeatIds={dispatchMatchedSeatIds}
              dispatchHintMap={dispatchHintMap}
              onDropOnSeat={props.onDropOnSeat}
              onSelectSeatResource={props.onSelectSeatResource}
              onSelectSeat={props.onSelectSeat}
              onSelectWc={props.onSelectWc}
              onSelectLine={props.onSelectLine}
              onSelectBuildingOverview={() => props.onChangePhysicalViewMode('BUILDING_OVERVIEW')}
              onSelectBuilding={props.onChangeBuilding}
              onSelectFloor={props.onSelectFloor}
              onFocusActivityEvent={props.onFocusActivityEvent}
              onJumpToTransferDest={props.onJumpToTransferDest}
              onReconnectDemo={() => props.onChangeDemoScenario('LIVE')}
              onResetEmptyFilter={props.onResetEmptyFilter}
            />

            {pageMode === 'DISPATCH' ? (
              <DispatchTargetPanel
                selectedSeat={selectedSeat}
                selectedSeatWc={detailWc}
                selectedSeatWorker={detailWorker}
                selectedSeatMachine={detailMachine}
                selectedBags={selectedDispatchBags}
                allSeats={liveSeats}
                scopedSeats={scopedSeats}
                workcenters={scopedWcs}
                workers={siteWorkers}
                machines={siteMachines}
                selectedResourceFromQueue={selectedDispatchResource}
                onSelectTargetSeat={props.onSelectTargetSeatDispatch}
                onConfirmBagDispatch={props.onConfirmBagDispatch}
                onConfirmAssignWorker={props.onConfirmAssignWorker}
                onConfirmAssignMachine={props.onConfirmAssignMachine}
                onClearTarget={props.onClearSelection}
                seatActions={props.seatActionsNode}
              />
            ) : (
              <AnimatePresence>
                {(selectedSeat || detailWc || detailLine) && !isEmptyScenario && (
                  <motion.div
                    key="v2-detail-panel-slide"
                    initial={motionEnabled ? { x: 24, opacity: 0 } : false}
                    animate={{ x: 0, opacity: 1 }}
                    exit={motionEnabled ? { x: 24, opacity: 0 } : { opacity: 0 }}
                    transition={{ duration: motionEnabled ? 0.18 : 0, ease: [0.16, 1, 0.3, 1] }}
                    // Desktop/tablet: right panel (380 / 340 px). Mobile: bottom sheet over the map.
                    className="flex shrink-0 overflow-hidden fixed inset-x-0 bottom-0 z-40 h-[78vh] rounded-t-xl shadow-2xl md:static md:h-full md:rounded-none md:shadow-none"
                  >
                    <FactoryV2DetailPanel
                      site={detailSite}
                      building={detailBuilding}
                      floor={detailFloor}
                      unit={detailUnit}
                      line={detailLine}
                      workcenter={detailWc}
                      initialTab={props.resourceDetailSeatId === selectedSeat?.id ? 'RESOURCE' : 'BAG'}
                      seat={selectedSeat}
                      worker={detailWorker}
                      machine={detailMachine}
                      allSeatsInScope={
                        detailLine && !selectedSeat && !detailWc
                          ? allScopeSeats.filter((s) => {
                              const w = siteWcs.find((wc) => wc.id === s.wcId);
                              return w?.parentType === 'LINE' && w.parentId === detailLine.id;
                            })
                          : scopedSeats
                      }
                      onClose={props.onClearSelection}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>

          {resourcePanelOpen && (
            <ResourcePanel
              lines={allScopeLines}
              workcenters={allScopeWcs}
              seats={allScopeSeats}
              workers={scopeWorkers}
              machines={scopeMachines}
              isEmptyScenario={demoScenario === 'EMPTY_LAYOUT'}
              onLocateSeat={props.onLocateSeatById}
              onClose={props.onToggleResourcePanel}
            />
          )}
        </div>
      )}
      {props.overlayNode}
    </div>
  );
};
