import { evaluateWorkstationExecution } from './utils/workstationExecution';
import { restoreBuilderMasters } from './data/builderMasterData';
import { ensureExistingLayouts, currentLayout, activateLayout, floorFromDocument, projectSeats } from './components/builder/existingLayouts';
import { buildSeatHostRegistry, registerSeatHosts } from './utils/componentCapabilities';
import type { LayoutDocument } from './components/builder/builderTypes';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BUILDINGS,
  FLOORS,
  FLOOR_LAYOUTS,
  MACHINES,
  PRODUCTION_LINES,
  PRODUCTION_UNITS,
  SEATS,
  SITES,
  WORKCENTERS,
  WORKERS,
} from './data/mockFactoryData';
import {
  BagExecutionStatus,
  BagItem,
  BagTransferEvent,
  DemoScenario,
  DispatchPendingBag,
  DisplayMode,
  Machine,
  PageMode,
  PhysicalViewMode,
  ProductionLine,
  ProductionUnit,
  RuntimeActivityEvent,
  SearchResultItem,
  Seat,
  Workcenter,
  Worker,
} from './types/mes';
import {
  getSeatStatusVisual,
  getStatusVisualByCode,
  searchFactoryLayout,
} from './utils/vietnameseSearch';
import {
  buildInitialDispatchQueue,
  evaluateBagDispatchTarget,
  evaluateMachineAssignment,
  evaluateWorkerAssignment,
} from './utils/dispatchRules';
import {
  evaluateBagTransfer,
  evaluateMachineUnassign,
  evaluateWorkerUnassign,
} from './utils/dispatchRules';
import {
  hydrateActivity,
  hydrateMachines,
  hydrateQueue,
  hydrateSeats,
  hydrateWorkers,
  resetDemoData,
  saveRuntime,
} from './data/runtimeStore';
import { DispatchConfirmDialog, DispatchPreview } from './components/layout-v2/DispatchConfirmDialog';
import { DispatchRequest, SeatActions } from './components/layout-v2/SeatActions';
import { MasterLayout } from './components/MasterLayout';
import { FactoryHeader } from './components/FactoryHeader';
import { KpiOverviewBar } from './components/KpiOverviewBar';
import {
  ModeFilterValue,
  SearchToolbar,
  StatusFilterValue,
} from './components/SearchToolbar';
import { LayoutExplorer } from './components/LayoutExplorer';
import { CanvasFocusRequest, FactoryCanvas2D } from './components/FactoryCanvas2D';
import { DetailPanel } from './components/DetailPanel';
import { ResourcePanel } from './components/ResourcePanel';
import { BuilderPreviewMode } from './components/BuilderPreviewMode';
import { DispatchBagQueuePanel } from './components/DispatchBagQueuePanel';
import { DispatchTargetPanel } from './components/DispatchTargetPanel';
import { ObjectLibraryPlayground } from './components/object-library/ObjectLibraryPlayground';
import { FactoryV2Page } from './components/layout-v2/FactoryV2Page';
import { LayoutEditorPage } from './components/builder/LayoutEditorPage';

function formatClockTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/** Generated dispatch queue (baseline for persistence diffs). */
restoreBuilderMasters();
const INITIAL_QUEUE = buildInitialDispatchQueue();

/** Default floor of a building: the lowest floor that has runtime Workcenters, else the lowest floor. */
function defaultFloorOf(buildingId: string) {
  const fl = FLOORS.filter((f) => f.buildingId === buildingId).sort((a, b) => a.levelIndex - b.levelIndex);
  return fl.find((f) => f.unitIds.length > 0) ?? fl[0];
}

export default function App() {
  const [layoutRevision,setLayoutRevision]=useState(0);
  const [migrationError,setMigrationError]=useState('');
  useEffect(()=>{
    try{ensureExistingLayouts();}catch{setMigrationError('Chưa thể hoàn tất migration / backup Layout. Kiểm tra dung lượng localStorage rồi tải lại. Dữ liệu đã lưu vẫn được giữ.');}
    setLiveSeats(prev=>[...prev,...SEATS.filter(s=>!prev.some(p=>p.id===s.id))]);
    const fresh=buildInitialDispatchQueue().filter(b=>!INITIAL_QUEUE.some(q=>q.id===b.id));
    INITIAL_QUEUE.push(...fresh);setPendingDispatchBags(prev=>[...prev,...fresh]);
    setLayoutRevision(v=>v+1);
  },[]);
  const documents=useMemo(()=>FLOORS.map(f=>currentLayout(f.id)),[layoutRevision]);
  const effectiveLayouts=useMemo(()=>Object.fromEntries(documents.map(d=>[d.floorId,floorFromDocument(d)])),[documents]);
  const handleLayoutSaved = (layout:LayoutDocument) => {
    activateLayout(layout);
    const freshQueue=buildInitialDispatchQueue().filter(b=>!INITIAL_QUEUE.some(q=>q.id===b.id));
    INITIAL_QUEUE.push(...freshQueue);
    setPendingDispatchBags(prev=>[...prev,...freshQueue]);
    // add Seats created in Builder; drop Builder Seats removed by a workstation reconfiguration (only free ones are removable)
    setLiveSeats(prev=>[...prev.filter(s=>!s.id.startsWith('seat-builder-')||SEATS.some(x=>x.id===s.id)),...SEATS.filter(s=>!prev.some(p=>p.id===s.id))]);
    setLayoutRevision(v=>v+1);
    setSelectedSiteId(layout.siteId);setSelectedBuildingId(layout.buildingId);setSelectedFloorId(layout.floorId);setPhysicalViewMode('FLOOR_LAYOUT');
  };
  // Scope state: Site -> Building -> Floor (Physical) + Unit -> Line (Business)
  const [selectedSiteId, setSelectedSiteId] = useState<string>(SITES[0].id);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string>(BUILDINGS[0].id);
  const [selectedFloorId, setSelectedFloorId] = useState<string>(defaultFloorOf(BUILDINGS[0].id)?.id ?? FLOORS[0].id);
  const [physicalViewMode, setPhysicalViewMode] =
    useState<PhysicalViewMode>('FLOOR_LAYOUT');
  const [selectedUnitId, setSelectedUnitId] = useState<string>('ALL_IN_SITE');
  const [selectedLineFilter, setSelectedLineFilter] = useState<string>('ALL');

  // Mode & UI layout toggles
  const [pageMode, setPageMode] = useState<PageMode>('MONITOR');
  const [displayMode, setDisplayMode] = useState<DisplayMode>('EXECUTION_STATUS');
  const [demoScenario, setDemoScenario] = useState<DemoScenario>('LIVE');
  const [isSimulationPlaying, setIsSimulationPlaying] = useState(false);
  const [animationsPaused, setAnimationsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [activeLayoutPage, setActiveLayoutPage] = useState<'mes-layout' | 'mes-layout-2'>(
    'mes-layout-2'
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [explorerOpen, setExplorerOpen] = useState(false);
  const [resourcePanelOpen, setResourcePanelOpen] = useState(false);
  const [isObjectLibraryOpen, setIsObjectLibraryOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const motionEnabled = !animationsPaused && !prefersReducedMotion;

  // Live Seat, Worker & Machine state: granular updates keep unaffected Seat references strictly identical
  const [baseLiveSeats, setLiveSeats] = useState<Seat[]>(() => hydrateSeats(SEATS));
  const liveSeats=useMemo(()=>projectSeats(baseLiveSeats,documents),[baseLiveSeats,documents]);
  // Component Capability Registry: which component hosts each Seat (machine / table / standalone), all floors.
  // Shared by renderer, Detail Panel, Dispatch, Resource Picker and drag & drop through dispatchRules.
  const seatHostRegistry=useMemo(()=>{const index=buildSeatHostRegistry(documents,baseLiveSeats);registerSeatHosts(index);return index;},[documents,baseLiveSeats.length]);
  const [liveWorkers, setLiveWorkers] = useState<Worker[]>(() => hydrateWorkers(WORKERS));
  const [liveMachines, setLiveMachines] = useState<Machine[]>(() => hydrateMachines(MACHINES));
  const [activeTransfer, setActiveTransfer] = useState<BagTransferEvent | null>(null);
  const [activityEvents, setActivityEvents] = useState<RuntimeActivityEvent[]>(hydrateActivity);
  const [arrivalPulseMap, setArrivalPulseMap] = useState<Record<string, number>>({});
  const [updatePulseMap, setUpdatePulseMap] = useState<Record<string, number>>({});
  const [badgePulseMap, setBadgePulseMap] = useState<Record<string, number>>({});
  const [resourcePulseMap, setResourcePulseMap] = useState<Record<string, number>>({});

  useEffect(() => {
    const held = new Map<string, number>();
    for (const seat of baseLiveSeats) {
      const id = seat.executionMode === 'HUMAN_MACHINE' ? seat.overlayWorkerId ?? seat.workerId : seat.workerId;
      if (id) held.set(id, (held.get(id) ?? 0) + seat.bags.filter(b => b.status !== 'OUT').length);
    }
    setLiveWorkers(prev => {
      let changed = false;
      const next = prev.map(w => {
        const count = held.get(w.id) ?? 0;
        if (w.holdingBagCount === count) return w;
        changed = true; return {...w,holdingBagCount:count};
      });
      return changed ? next : prev;
    });
  }, [baseLiveSeats]);

  // Dispatch Mode state (Demo Bag Queue + Resource Assignment)
  const [pendingDispatchBags, setPendingDispatchBags] = useState<DispatchPendingBag[]>(() =>
    hydrateQueue(INITIAL_QUEUE)
  );
  const [dispatchPreview, setDispatchPreview] = useState<DispatchPreview | null>(null);
  const resettingDemoRef = useRef(false);
  const [resourceDetailSeatId,setResourceDetailSeatId] = useState<string|null>(null);

  // Persist runtime (assignments, Bag custody, queue, activity) — debounced, diff-only.
  useEffect(() => {
    const persist = () => {
      if (resettingDemoRef.current) return;
      const saved = saveRuntime({
        baseSeats: SEATS, seats: baseLiveSeats, baseWorkers: WORKERS, workers: liveWorkers,
        baseMachines: MACHINES, machines: liveMachines, baseQueue: INITIAL_QUEUE, queue: pendingDispatchBags,
        activity: activityEvents,
      });
      if (!saved) setDispatchNotice({ kind: 'error', text: 'Không lưu được dữ liệu demo trong trình duyệt. Kiểm tra dung lượng lưu trữ.' });
    };
    const t = window.setTimeout(persist, 300);
    window.addEventListener('pagehide', persist);
    return () => { window.clearTimeout(t); window.removeEventListener('pagehide', persist); };
  }, [baseLiveSeats, liveWorkers, liveMachines, pendingDispatchBags, activityEvents]);
  const [selectedDispatchBagIds, setSelectedDispatchBagIds] = useState<string[]>([]);
  const [selectedDispatchResource, setSelectedDispatchResource] = useState<{
    kind: 'WORKER' | 'MACHINE';
    id: string;
  } | null>(null);
  const [dispatchNotice, setDispatchNotice] = useState<{
    kind: 'success' | 'error';
    text: string;
  } | null>(null);

  const tickCursorRef = useRef(0);
  const eventCursorRef = useRef(0);
  const transferClearRef = useRef<number | null>(null);
  const pulseTimeoutRef = useRef<number | null>(null);
  const dispatchNoticeTimerRef = useRef<number | null>(null);
  const liveSeatsRef = useRef(liveSeats);
  const liveWorkersRef = useRef(liveWorkers);
  const liveMachinesRef = useRef(liveMachines);
  liveSeatsRef.current = liveSeats;
  liveWorkersRef.current = liveWorkers;
  liveMachinesRef.current = liveMachines;

  const showDispatchNotice = useCallback((kind: 'success' | 'error', text: string) => {
    setDispatchNotice({ kind, text });
    if (dispatchNoticeTimerRef.current) {
      window.clearTimeout(dispatchNoticeTimerRef.current);
    }
    dispatchNoticeTimerRef.current = window.setTimeout(() => {
      setDispatchNotice(null);
    }, 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (transferClearRef.current) window.clearTimeout(transferClearRef.current);
      if (pulseTimeoutRef.current) window.clearTimeout(pulseTimeoutRef.current);
      if (dispatchNoticeTimerRef.current) window.clearTimeout(dispatchNoticeTimerRef.current);
    };
  }, []);

  // 1s granular elapsed timer tick (max 4 seats per second)
  useEffect(() => {
    if (demoScenario !== 'LIVE' || !isSimulationPlaying || pageMode === 'BUILDER' || dispatchPreview) return;
    const startedAt=Date.now();
    const lastTick=new Map<string,number>();
    const timer = window.setInterval(() => {
      setLiveSeats((prev) => {
        const activeIndices: number[] = [];
        for (let i = 0; i < prev.length; i++) {
          const s = prev[i];
          if (
            s.bags.some(
              (b) =>
                b.status === 'ON' ||
                b.status === 'SETUP' ||
                b.status === 'PAUSE' ||
                b.status === 'PENDING'
            )
          ) {
            activeIndices.push(i);
          }
        }
        if (activeIndices.length === 0) return prev;

        const batchSize = Math.min(4, activeIndices.length);
        const targetIndexSet = new Set<number>();
        for (let k = 0; k < batchSize; k++) {
          const idx = activeIndices[(tickCursorRef.current + k) % activeIndices.length];
          targetIndexSet.add(idx);
        }
        tickCursorRef.current = (tickCursorRef.current + batchSize) % activeIndices.length;

        const next = prev.slice();
        for (const idx of targetIndexSet) {
          const seat = prev[idx];
          const now=Date.now();
          const seconds=Math.max(0,Math.floor((now-(lastTick.get(seat.id)??startedAt))/1000));
          lastTick.set(seat.id,now);
          next[idx] = {
            ...seat,
            bags: seat.bags.map((bag) => {
              if (bag.status === 'ON' || bag.status === 'SETUP') {
                return { ...bag, onSetupSeconds: bag.onSetupSeconds + seconds };
              }
              if (bag.status === 'PAUSE') {
                return { ...bag, pauseSeconds: bag.pauseSeconds + seconds };
              }
              if (bag.status === 'PENDING') {
                return { ...bag, pendingSeconds: bag.pendingSeconds + seconds };
              }
              return bag;
            }),
          };
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [demoScenario, isSimulationPlaying, pageMode, dispatchPreview]);

  // Selection state (closed by default in Layout nhà máy 2 for Maximum Canvas)
  const [selectedSeatId, setSelectedSeatId] = useState<string | null>(null);
  const [selectedWcId, setSelectedWcId] = useState<string | null>(null);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);

  // Search & Filter state (US-MS-03)
  const [rawSearchQuery, setRawSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [hasActiveSearchHighlight, setHasActiveSearchHighlight] = useState(false);
  const [activeResultIndex, setActiveResultIndex] = useState(0);
  const [pulsingTargetId, setPulsingTargetId] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>('ALL');
  const [modeFilter, setModeFilter] = useState<ModeFilterValue>('ALL');

  const [focusRequest, setFocusRequest] = useState<CanvasFocusRequest | null>(null);

  // 300ms debounce for Layout Search (US-MS-03)
  useEffect(() => {
    const id = window.setTimeout(() => {
      setDebouncedQuery(rawSearchQuery);
    }, 300);
    return () => window.clearTimeout(id);
  }, [rawSearchQuery]);

  // Static lookups for Buildings & Floors
  const buildingMap = useMemo(() => new Map(BUILDINGS.map((b) => [b.id, b])), []);
  const floorMap = useMemo(() => new Map(FLOORS.map((f) => [f.id, f])), []);

  // Derived Physical Hierarchy in Site
  const buildingsInSite = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? BUILDINGS
        : BUILDINGS.filter((b) => b.siteId === selectedSiteId),
    [selectedSiteId]
  );

  const activeBuilding = useMemo(
    () =>
      buildingsInSite.find((b) => b.id === selectedBuildingId) ??
      buildingsInSite[0],
    [buildingsInSite, selectedBuildingId]
  );

  const buildingFloors = useMemo(
    () =>
      activeBuilding
        ? FLOORS.filter((f) => f.buildingId === activeBuilding.id)
        : [],
    [activeBuilding]
  );

  const allFloorsInScope = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? FLOORS
        : FLOORS.filter((f) => f.siteId === selectedSiteId),
    [selectedSiteId]
  );

  const activeFloor = useMemo(
    () =>
      buildingFloors.find((f) => f.id === selectedFloorId) ?? buildingFloors[0],
    [buildingFloors, selectedFloorId]
  );

  const activeFloorLayout = activeFloor ? effectiveLayouts[activeFloor.id] : undefined;

  const currentSite = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? undefined
        : SITES.find((s) => s.id === selectedSiteId),
    [selectedSiteId]
  );

  // Site-wide collections (for cross-floor search & overview)
  const siteUnits = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? PRODUCTION_UNITS
        : PRODUCTION_UNITS.filter((u) => u.siteId === selectedSiteId),
    [selectedSiteId, layoutRevision]
  );

  const siteLines = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? PRODUCTION_LINES
        : PRODUCTION_LINES.filter((l) => l.siteId === selectedSiteId),
    [selectedSiteId, layoutRevision]
  );

  const siteWcs = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? WORKCENTERS
        : WORKCENTERS.filter((w) => w.siteId === selectedSiteId),
    [selectedSiteId, layoutRevision]
  );

  const siteSeats = useMemo(
    () =>
      liveSeats.filter(s=>!s.layoutGeometry?.hidden && (selectedSiteId==='ALL_SITES'||s.siteId===selectedSiteId)),
    [liveSeats, selectedSiteId]
  );

  const siteWorkers = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? liveWorkers
        : liveWorkers.filter((w) => w.siteId === selectedSiteId),
    [liveWorkers, selectedSiteId]
  );

  const siteMachines = useMemo(
    () =>
      selectedSiteId === 'ALL_SITES'
        ? liveMachines
        : liveMachines.filter((m) => m.siteId === selectedSiteId),
    [liveMachines, selectedSiteId]
  );

  // Units selectable in Header dropdown (synced to current physical view)
  const headerUnits: ProductionUnit[] = useMemo(() => {
    if (physicalViewMode === 'FLOOR_LAYOUT' && activeFloor) {
      const fSet = new Set(activeFloor.unitIds);
      const filtered = siteUnits.filter((u) => fSet.has(u.id));
      return filtered.length > 0 ? filtered : siteUnits;
    }
    if (physicalViewMode === 'BUILDING_OVERVIEW' && activeBuilding) {
      const bUnitIds = new Set(buildingFloors.flatMap((f) => f.unitIds));
      const filtered = siteUnits.filter((u) => bUnitIds.has(u.id));
      return filtered.length > 0 ? filtered : siteUnits;
    }
    return siteUnits;
  }, [physicalViewMode, activeFloor, activeBuilding, buildingFloors, siteUnits]);

  // Viewed-Scope Entities (Synced across KPI, Explorer, Canvas, Resource Panel)
  const scopeEntities = useMemo(() => {
    const filterByPhysical = <
      T extends { siteId: string; buildingId?: string; floorId?: string; unitId: string }
    >(
      items: T[]
    ) =>
      items.filter((item) => {
        if (selectedUnitId !== 'ALL_IN_SITE' && item.unitId !== selectedUnitId) {
          return false;
        }
        if (physicalViewMode === 'FLOOR_LAYOUT' && activeFloor) {
          return item.floorId === activeFloor.id;
        }
        if (physicalViewMode === 'BUILDING_OVERVIEW' && activeBuilding) {
          return item.buildingId === activeBuilding.id;
        }
        return true;
      });

    const allScopeLines = filterByPhysical(siteLines);
    const allScopeWcs = filterByPhysical(siteWcs);
    const allScopeSeats = filterByPhysical(siteSeats);

    const scopeSeatIdSet = new Set(allScopeSeats.map((s) => s.id));
    const scopeWcIdSet = new Set(allScopeWcs.map((w) => w.id));
    const scopeUnitIdSet = new Set(allScopeWcs.map((w) => w.unitId));

    const activeUnits = headerUnits.filter((u) =>
      selectedUnitId === 'ALL_IN_SITE'
        ? scopeUnitIdSet.size > 0
          ? scopeUnitIdSet.has(u.id)
          : true
        : u.id === selectedUnitId
    );

    const scopeWorkers = siteWorkers.filter((w) => {
      if (selectedUnitId !== 'ALL_IN_SITE' && w.unitId !== selectedUnitId) return false;
      if (physicalViewMode === 'SITE_OVERVIEW') return true;
      if (w.assignedSeatId) return scopeSeatIdSet.has(w.assignedSeatId);
      if (w.assignedWcId) return scopeWcIdSet.has(w.assignedWcId);
      return scopeUnitIdSet.has(w.unitId);
    });

    const scopeMachines = siteMachines.filter((m) => {
      if (selectedUnitId !== 'ALL_IN_SITE' && m.unitId !== selectedUnitId) return false;
      if (physicalViewMode === 'SITE_OVERVIEW') return true;
      if (m.assignedSeatId) return scopeSeatIdSet.has(m.assignedSeatId);
      if (m.eligibleWcIds.some((wcId) => scopeWcIdSet.has(wcId))) return true;
      return scopeUnitIdSet.has(m.unitId);
    });

    return {
      activeUnits,
      allScopeLines,
      allScopeWcs,
      allScopeSeats,
      scopeWorkers,
      scopeMachines,
    };
  }, [
    physicalViewMode,
    activeFloor,
    activeBuilding,
    selectedUnitId,
    siteLines,
    siteWcs,
    siteSeats,
    siteWorkers,
    siteMachines,
    headerUnits,
  ]);

  const {
    activeUnits,
    allScopeLines,
    allScopeWcs,
    allScopeSeats,
    scopeWorkers,
    scopeMachines,
  } = scopeEntities;

  // Live Bag & Seat counts per Floor (for Floor Switcher & Overviews)
  const { bagCountByFloor, seatCountByFloor } = useMemo(() => {
    const bags: Record<string, number> = {};
    const seatsMap: Record<string, number> = {};
    for (const s of liveSeats) {
      if (!s.floorId) continue;
      bags[s.floorId] = (bags[s.floorId] ?? 0) + s.bags.length;
      seatsMap[s.floorId] = (seatsMap[s.floorId] ?? 0) + 1;
    }
    return { bagCountByFloor: bags, seatCountByFloor: seatsMap };
  }, [liveSeats]);

  // Optional demo simulation uses the same guarded actions as manual dispatch.
  // No random Bags/resources are created or removed outside the shared state.
  const simulationRequestRef = useRef<(step: number) => void>(() => {});
  useEffect(() => {
    if (demoScenario !== 'LIVE' || !isSimulationPlaying || pageMode === 'BUILDER' || dispatchPreview) return;
    const timer = window.setInterval(() => simulationRequestRef.current(eventCursorRef.current++), 3200);
    return () => window.clearInterval(timer);
  }, [demoScenario, isSimulationPlaying, pageMode, dispatchPreview]);

  // Apply Line Scope Filter (ALL | NO_LINE | lineId)
  const scopedLines = useMemo(() => {
    if (selectedLineFilter === 'ALL') return allScopeLines;
    if (selectedLineFilter === 'NO_LINE') return [];
    return allScopeLines.filter((l) => l.id === selectedLineFilter);
  }, [allScopeLines, selectedLineFilter]);

  const scopedWcs = useMemo(() => {
    if (selectedLineFilter === 'ALL') return allScopeWcs;
    if (selectedLineFilter === 'NO_LINE') {
      return allScopeWcs.filter((w) => w.parentType === 'UNIT');
    }
    return allScopeWcs.filter(
      (w) => w.parentType === 'LINE' && w.parentId === selectedLineFilter
    );
  }, [allScopeWcs, selectedLineFilter]);

  const scopedSeats = useMemo(() => {
    if (selectedLineFilter === 'ALL') return allScopeSeats;
    const wcIds = new Set(scopedWcs.map((w) => w.id));
    return allScopeSeats.filter((s) => wcIds.has(s.wcId));
  }, [allScopeSeats, scopedWcs, selectedLineFilter]);

  const canvasWidth =
    activeFloorLayout?.canvasWidth ?? activeFloor?.canvasWidth ?? 1200;
  const canvasHeight =
    activeFloorLayout?.canvasHeight ?? activeFloor?.canvasHeight ?? 700;

  const isEmptyScenario =
    demoScenario === 'EMPTY_LAYOUT' ||
    (physicalViewMode === 'FLOOR_LAYOUT' && scopedWcs.length === 0);

  // Dispatch Mode computed compatibility highlights & hints
  const selectedDispatchBags = useMemo(() => {
    const idSet = new Set(selectedDispatchBagIds);
    return pendingDispatchBags.filter((b) => idSet.has(b.id));
  }, [pendingDispatchBags, selectedDispatchBagIds]);

  const {
    dispatchHasActiveSelection,
    dispatchMatchedSeatIds,
    dispatchHintMap,
  } = useMemo(() => {
    const matched = new Set<string>();
    const hints: Record<string, string> = {};
    if (pageMode !== 'DISPATCH') {
      return {
        dispatchHasActiveSelection: false,
        dispatchMatchedSeatIds: matched,
        dispatchHintMap: hints,
      };
    }

    const wcLookup = new Map(scopedWcs.map((w) => [w.id, w]));
    const workerLookup = new Map(liveWorkers.map((w) => [w.id, w]));
    const machineLookup = new Map(liveMachines.map((m) => [m.id, m]));

    if (selectedDispatchResource) {
      const targetWorker =
        selectedDispatchResource.kind === 'WORKER'
          ? workerLookup.get(selectedDispatchResource.id)
          : undefined;
      const targetMachine =
        selectedDispatchResource.kind === 'MACHINE'
          ? machineLookup.get(selectedDispatchResource.id)
          : undefined;

      for (const s of scopedSeats) {
        const wc = wcLookup.get(s.wcId);
        const res = targetWorker
          ? evaluateWorkerAssignment({ seat: s, wc, worker: targetWorker, allSeats: liveSeats })
          : targetMachine
          ? evaluateMachineAssignment({ seat: s, wc, machine: targetMachine, allSeats: liveSeats })
          : null;
        if (res) {
          hints[s.id] = res.reason;
          if (res.eligible) matched.add(s.id);
        }
      }
      return {
        dispatchHasActiveSelection: true,
        dispatchMatchedSeatIds: matched,
        dispatchHintMap: hints,
      };
    }

    if (selectedDispatchBags.length > 0) {
      for (const s of scopedSeats) {
        const wc = wcLookup.get(s.wcId);
        const effWorkerId =
          s.executionMode === 'HUMAN_MACHINE' ? s.overlayWorkerId ?? s.workerId : s.workerId;
        const w = effWorkerId ? workerLookup.get(effWorkerId) : undefined;
        const m = s.machineId ? machineLookup.get(s.machineId) : undefined;
        const res = evaluateBagDispatchTarget({
          seat: s,
          wc,
          selectedBags: selectedDispatchBags,
          worker: w,
          machine: m,
          allSeats: liveSeats,
        });
        hints[s.id] = res.reason;
        if (res.eligible) matched.add(s.id);
      }
      return {
        dispatchHasActiveSelection: true,
        dispatchMatchedSeatIds: matched,
        dispatchHintMap: hints,
      };
    }

    return {
      dispatchHasActiveSelection: false,
      dispatchMatchedSeatIds: matched,
      dispatchHintMap: hints,
    };
  }, [
    pageMode,
    scopedSeats,
    scopedWcs,
    liveWorkers,
    liveMachines,
    liveSeats,
    selectedDispatchResource,
    selectedDispatchBags,
  ]);

  const handleConfirmBagDispatch = useCallback(
    (seatId: string, bagIds: string[]) => {
      const targetSeat = liveSeatsRef.current.find((s) => s.id === seatId);
      if (!targetSeat) return;
      const wc = WORKCENTERS.find((w) => w.id === targetSeat.wcId);
      const effWorkerId =
        targetSeat.executionMode === 'HUMAN_MACHINE'
          ? targetSeat.overlayWorkerId ?? targetSeat.workerId
          : targetSeat.workerId;
      const worker = effWorkerId
        ? liveWorkersRef.current.find((w) => w.id === effWorkerId)
        : undefined;
      const machine = targetSeat.machineId
        ? liveMachinesRef.current.find((m) => m.id === targetSeat.machineId)
        : undefined;

      const bagsToDispatch = pendingDispatchBags.filter((b) => bagIds.includes(b.id));
      if (bagsToDispatch.length !== new Set(bagIds).size) { showDispatchNotice('error','Một số Bag không còn trong hàng đợi. Chọn lại trước khi giao.'); return; }
      const check = evaluateBagDispatchTarget({
        seat: targetSeat,
        wc,
        selectedBags: bagsToDispatch,
        worker,
        machine,
        allSeats: liveSeatsRef.current,
      });

      if (!check.eligible) {
        showDispatchNotice('error', check.reason);
        return;
      }

      const now = new Date();
      const newBagItems: BagItem[] = bagsToDispatch.map((b) => ({
        id: b.id,
        code: b.code,
        moCode: b.moCode,
        group: b.group,
        type: b.type,
        productName: b.productName,
        quantity: b.quantity,
        targetQty: b.targetQty,
        status: 'IN',
        onSetupSeconds: 0,
        pauseSeconds: 0,
        pendingSeconds: 0,
        startedBy: worker ? `${worker.code} · ${worker.fullName}` : undefined,
        childBags: [], source: 'Hàng đợi điều phối demo',
      }));

      setLiveSeats((prev) =>
        prev.map((s) =>
          s.id === seatId ? { ...s, bags: [...newBagItems, ...s.bags] } : s
        )
      );

      if (worker) {
        setLiveWorkers((prev) =>
          prev.map((w) =>
            w.id === worker.id
              ? { ...w, holdingBagCount: w.holdingBagCount + newBagItems.length }
              : w
          )
        );
      }

      const dispatchedSet = new Set(bagIds);
      setPendingDispatchBags((prev) => prev.filter((b) => !dispatchedSet.has(b.id)));
      setSelectedDispatchBagIds((prev) => prev.filter((id) => !dispatchedSet.has(id)));

      setArrivalPulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setBadgePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setUpdatePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));

      const totalQty = bagsToDispatch.reduce((sum, b) => sum + b.quantity, 0);
      setActivityEvents((prev) => [
        {
          id: `dsp-${now.getTime()}`,
          type: 'BAG_COUNT',
          title: `Điều phối (Demo) · ${targetSeat.code}`,
          detail: `Giao ${newBagItems.length} Bag (${totalQty} SP) → ${wc?.code ?? ''}`,
          seatId: targetSeat.id,
          wcId: targetSeat.wcId,
          unitId: targetSeat.unitId,
          buildingId: targetSeat.buildingId,
          floorId: targetSeat.floorId,
          statusColor: '#EAB308',
          timestampLabel: formatClockTime(now),
          createdAt: now.getTime(),
        },
        ...prev.slice(0, 35),
      ]);

      showDispatchNotice(
        'success',
        `Đã điều phối ${newBagItems.length} Bag (${totalQty} SP) vào ${targetSeat.code}.`
      );
    },
    [pendingDispatchBags, showDispatchNotice]
  );

  const handleConfirmAssignWorker = useCallback(
    (seatId: string, workerId: string) => {
      const targetSeat = liveSeatsRef.current.find((s) => s.id === seatId);
      const worker = liveWorkersRef.current.find((w) => w.id === workerId);
      if (!targetSeat || !worker) return;
      const wc = WORKCENTERS.find((w) => w.id === targetSeat.wcId);

      const check = evaluateWorkerAssignment({
        seat: targetSeat,
        wc,
        worker,
        allSeats: liveSeatsRef.current,
      });
      if (!check.eligible) {
        showDispatchNotice('error', check.reason);
        return;
      }

      const previousWorkerId =
        targetSeat.executionMode === 'HUMAN_MACHINE'
          ? targetSeat.overlayWorkerId ?? null
          : targetSeat.workerId;
      const oldSeatId = worker.assignedSeatId;

      setLiveSeats((prev) =>
        prev.map((s) => {
          if (s.id === seatId) {
            return s.executionMode === 'HUMAN_MACHINE'
              ? { ...s, overlayWorkerId: worker.id }
              : { ...s, workerId: worker.id };
          }
          if (oldSeatId && s.id === oldSeatId) {
            return s.executionMode === 'HUMAN_MACHINE'
              ? { ...s, overlayWorkerId: null }
              : { ...s, workerId: null };
          }
          return s;
        })
      );

      setLiveWorkers((prev) =>
        prev.map((w) => {
          if (w.id === worker.id) {
            return {
              ...w,
              status: 'WORKING',
              assignedSeatId: targetSeat.id,
              assignedWcId: targetSeat.wcId,
              assignedLineId: wc?.parentType === 'LINE' ? wc.parentId : null,
            };
          }
          if (previousWorkerId && w.id === previousWorkerId) {
            return {
              ...w,
              status: 'AVAILABLE',
              assignedSeatId: null,
              assignedWcId: null,
              assignedLineId: null,
            };
          }
          return w;
        })
      );

      setResourcePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setUpdatePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setSelectedDispatchResource(null);

      const now = new Date();
      setActivityEvents((prev) => [
        {
          id: `res-w-${now.getTime()}`,
          type: 'RESOURCE_ASSIGN',
          title:
            targetSeat.executionMode === 'HUMAN_MACHINE'
              ? `Gán Overlay · ${targetSeat.code}`
              : `Gán nhân sự (UC-05) · ${targetSeat.code}`,
          detail: `${worker.code} · ${worker.fullName}`,
          seatId: targetSeat.id,
          wcId: targetSeat.wcId,
          unitId: targetSeat.unitId,
          buildingId: targetSeat.buildingId,
          floorId: targetSeat.floorId,
          statusColor: '#2563EB',
          timestampLabel: formatClockTime(now),
          createdAt: now.getTime(),
        },
        ...prev.slice(0, 35),
      ]);

      showDispatchNotice(
        'success',
        `Đã gán ${worker.code} (${worker.fullName}) vào ${targetSeat.code}.`
      );
    },
    [showDispatchNotice]
  );

  const handleConfirmAssignMachine = useCallback(
    (seatId: string, machineId: string) => {
      const targetSeat = liveSeatsRef.current.find((s) => s.id === seatId);
      const machine = liveMachinesRef.current.find((m) => m.id === machineId);
      if (!targetSeat || !machine) return;
      const wc = WORKCENTERS.find((w) => w.id === targetSeat.wcId);

      const check = evaluateMachineAssignment({
        seat: targetSeat,
        wc,
        machine,
        allSeats: liveSeatsRef.current,
      });
      if (!check.eligible) {
        showDispatchNotice('error', check.reason);
        return;
      }

      const previousMachineId = targetSeat.machineId;
      const sourceSeatId = machine.assignedSeatId && machine.assignedSeatId !== seatId ? machine.assignedSeatId : null;
      setLiveSeats((prev) =>
        prev.map((s) =>
          s.id === seatId
            ? { ...s, machineId: machine.id }
            : sourceSeatId && s.id === sourceSeatId
            ? { ...s, machineId: null }
            : s
        )
      );

      setLiveMachines((prev) =>
        prev.map((m) => {
          if (m.id === machine.id) {
            return { ...m, assignedSeatId: seatId, runtimeStatus: 'AVAILABLE' };
          }
          if (previousMachineId && m.id === previousMachineId) {
            return { ...m, assignedSeatId: null, runtimeStatus: 'AVAILABLE' };
          }
          return m;
        })
      );

      setResourcePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setUpdatePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
      setSelectedDispatchResource(null);

      const now = new Date();
      setActivityEvents((prev) => [
        {
          id: `res-m-${now.getTime()}`,
          type: 'RESOURCE_ASSIGN',
          title: `Gán máy 1:1 (UC-05) · ${targetSeat.code}`,
          detail: `${machine.assetCode} · ${machine.name}`,
          seatId: targetSeat.id,
          wcId: targetSeat.wcId,
          unitId: targetSeat.unitId,
          buildingId: targetSeat.buildingId,
          floorId: targetSeat.floorId,
          statusColor: '#0284C7',
          timestampLabel: formatClockTime(now),
          createdAt: now.getTime(),
        },
        ...prev.slice(0, 35),
      ]);

      showDispatchNotice(
        'success',
        `Đã gán máy ${machine.assetCode} vào ${targetSeat.code}.`
      );
    },
    [showDispatchNotice]
  );

  const pushActivity = useCallback((ev: Omit<RuntimeActivityEvent, 'id' | 'timestampLabel' | 'createdAt'>) => {
    const now = new Date();
    setActivityEvents((prev) => [
      { ...ev, id: `act-${now.getTime()}-${Math.round(Math.random() * 1e4)}`, timestampLabel: formatClockTime(now), createdAt: now.getTime() },
      ...prev.slice(0, 35),
    ]);
  }, []);

  const effectiveWorkerIdOf = (s: Seat) => (s.executionMode === 'HUMAN_MACHINE' ? s.overlayWorkerId ?? null : s.workerId);

  const execUnassignWorker = useCallback((seatId: string) => {
    const seat = liveSeatsRef.current.find((s) => s.id === seatId);
    if (!seat) return;
    const wid = effectiveWorkerIdOf(seat);
    const worker = wid ? liveWorkersRef.current.find((w) => w.id === wid) : undefined;
    const check = evaluateWorkerUnassign(seat, worker);
    if (!check.eligible || !worker) { showDispatchNotice('error', check.reason); return; }
    setLiveSeats((prev) => prev.map((s) => (s.id !== seatId ? s : s.executionMode === 'HUMAN_MACHINE' ? { ...s, overlayWorkerId: null } : { ...s, workerId: null })));
    setLiveWorkers((prev) => prev.map((w) => (w.id === worker.id ? { ...w, status: 'AVAILABLE', assignedSeatId: null, idleMinutes: 0, idleSince: formatClockTime(new Date()) } : w)));
    setResourcePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
    pushActivity({ type: 'RESOURCE_ASSIGN', title: `Gỡ nhân viên · ${seat.code}`, detail: `${worker.code} · ${worker.fullName} → sẵn sàng`, seatId, wcId: seat.wcId, unitId: seat.unitId, buildingId: seat.buildingId, floorId: seat.floorId, statusColor: '#64748B' });
    showDispatchNotice('success', `Đã gỡ ${worker.code} khỏi ${seat.code}.`);
  }, [pushActivity, showDispatchNotice]);

  const execUnassignMachine = useCallback((seatId: string) => {
    const seat = liveSeatsRef.current.find((s) => s.id === seatId);
    if (!seat) return;
    const machine = seat.machineId ? liveMachinesRef.current.find((m) => m.id === seat.machineId) : undefined;
    const check = evaluateMachineUnassign(seat, machine);
    if (!check.eligible || !machine) { showDispatchNotice('error', check.reason); return; }
    setLiveSeats((prev) => prev.map((s) => (s.id === seatId ? { ...s, machineId: null } : s)));
    setLiveMachines((prev) => prev.map((m) => (m.id === machine.id ? { ...m, assignedSeatId: null, runtimeStatus: 'AVAILABLE' } : m)));
    setResourcePulseMap((prev) => ({ ...prev, [seatId]: (prev[seatId] ?? 0) + 1 }));
    pushActivity({ type: 'RESOURCE_ASSIGN', title: `Gỡ máy · ${seat.code}`, detail: `${machine.assetCode} → kho máy sẵn sàng`, seatId, wcId: seat.wcId, unitId: seat.unitId, buildingId: seat.buildingId, floorId: seat.floorId, statusColor: '#64748B' });
    showDispatchNotice('success', `Đã gỡ máy ${machine.assetCode} khỏi ${seat.code}.`);
  }, [pushActivity, showDispatchNotice]);

  const evalTransfer = (fromSeatId: string, toSeatId: string, bagIds: string[]) => {
    const fromSeat = liveSeatsRef.current.find((s) => s.id === fromSeatId);
    const toSeat = liveSeatsRef.current.find((s) => s.id === toSeatId);
    if (!fromSeat || !toSeat) return { fromSeat, toSeat, check: { eligible: false, reason: 'Không tìm thấy Seat.' } };
    const twid = effectiveWorkerIdOf(toSeat) ?? (toSeat.executionMode === 'HUMAN_MACHINE' ? toSeat.workerId : null);
    const check = evaluateBagTransfer({
      fromSeat, toSeat, bagIds,
      fromWc: WORKCENTERS.find((w) => w.id === fromSeat.wcId), toWc: WORKCENTERS.find((w) => w.id === toSeat.wcId),
      toWorker: twid ? liveWorkersRef.current.find((w) => w.id === twid) : undefined,
      toMachine: toSeat.machineId ? liveMachinesRef.current.find((m) => m.id === toSeat.machineId) : undefined,
    });
    return { fromSeat, toSeat, check };
  };

  const execTransferBags = useCallback((fromSeatId: string, toSeatId: string, bagIds: string[]) => {
    const { fromSeat, toSeat, check } = evalTransfer(fromSeatId, toSeatId, bagIds);
    if (!check.eligible || !fromSeat || !toSeat) { showDispatchNotice('error', check.reason); return; }
    const moving = fromSeat.bags.filter((b) => bagIds.includes(b.id));
    const ids = new Set(bagIds);
    const fromActor = effectiveWorkerIdOf(fromSeat);
    const toActor = effectiveWorkerIdOf(toSeat);
    const toWorker = toActor ? liveWorkersRef.current.find((w) => w.id === toActor) : undefined;
    const arrived = moving.map((b) => ({ ...b, status: 'IN' as const, onSetupSeconds: 0, pauseSeconds: 0, pendingSeconds: 0,
      startedBy: undefined, stoppedBy: undefined, source: `Điều chuyển từ ${fromSeat.code}` }));
    setLiveSeats((prev) => prev.map((s) => (s.id === fromSeatId ? { ...s, bags: s.bags.filter((b) => !ids.has(b.id)) } : s.id === toSeatId ? { ...s, bags: [...arrived, ...s.bags] } : s)));
    const heldMoving = moving.filter((b) => b.status !== 'OUT').length;
    setLiveWorkers((prev) => prev.map((w) => (w.id === fromActor ? { ...w, holdingBagCount: Math.max(0, w.holdingBagCount - heldMoving) } : w.id === toActor ? { ...w, holdingBagCount: w.holdingBagCount + arrived.length } : w)));
    const fromWc = WORKCENTERS.find((w) => w.id === fromSeat.wcId);
    const toWc = WORKCENTERS.find((w) => w.id === toSeat.wcId);
    const flLabel = (fid?: string) => { const f = FLOORS.find((x) => x.id === fid); return f ? f.shortLabel : undefined; };
    setActiveTransfer({
      id: `tr-${Date.now()}`, bagCode: moving[0].code + (moving.length > 1 ? ` +${moving.length - 1}` : ''),
      fromSeatId, toSeatId, fromSeatCode: fromSeat.code, toSeatCode: toSeat.code, fromWcId: fromSeat.wcId, toWcId: toSeat.wcId,
      unitId: toSeat.unitId, isCrossFloor: fromSeat.floorId !== toSeat.floorId, fromFloorId: fromSeat.floorId, toFloorId: toSeat.floorId,
      fromFloorCode: flLabel(fromSeat.floorId), toFloorCode: flLabel(toSeat.floorId), timestamp: Date.now(),
    });
    if (transferClearRef.current) window.clearTimeout(transferClearRef.current);
    transferClearRef.current = window.setTimeout(() => setActiveTransfer(null), 2600);
    setArrivalPulseMap((prev) => ({ ...prev, [toSeatId]: (prev[toSeatId] ?? 0) + 1 }));
    setBadgePulseMap((prev) => ({ ...prev, [toSeatId]: (prev[toSeatId] ?? 0) + 1, [fromSeatId]: (prev[fromSeatId] ?? 0) + 1 }));
    pushActivity({ type: 'BAG_TRANSFER', title: `Điều chuyển Bag · ${fromSeat.code} → ${toSeat.code}`,
      detail: `${moving.map((b) => b.code).join(', ')} · ${fromWc?.code ?? ''} → ${toWc?.code ?? ''}${toWorker ? ` · nhận: ${toWorker.code}` : ''}`,
      seatId: toSeatId, wcId: toSeat.wcId, unitId: toSeat.unitId, buildingId: toSeat.buildingId, floorId: toSeat.floorId,
      fromFloorLabel: flLabel(fromSeat.floorId), toFloorLabel: flLabel(toSeat.floorId), statusColor: '#EAB308' });
    showDispatchNotice('success', `Đã chuyển ${moving.length} Bag sang ${toSeat.code}.`);
  }, [pushActivity, showDispatchNotice]);

  /** Every dispatch request goes through Preview → Confirm (click, drag & drop, detail actions). */
  const requestDispatch = useCallback((req: DispatchRequest) => {
    const seats = liveSeatsRef.current;
    const seatOf = (id: string) => seats.find((s) => s.id === id);
    const wcOf = (s?: Seat) => (s ? WORKCENTERS.find((w) => w.id === s.wcId) : undefined);
    const workerOf = (id?: string | null) => (id ? liveWorkersRef.current.find((w) => w.id === id) : undefined);
    const machineOf = (id?: string | null) => (id ? liveMachinesRef.current.find((m) => m.id === id) : undefined);
    let preview: DispatchPreview | null = null;
    if (pageMode !== 'DISPATCH') { showDispatchNotice('error','Chuyển sang Điều phối để thực hiện thao tác.'); return; }
    if (req.kind === 'EXECUTE_BAG') {
      const evaluate = () => { const seat=liveSeatsRef.current.find(s=>s.id===req.seatId);
        return {seat,check:evaluateWorkstationExecution(seat,wcOf(seat),workerOf(seat && effectiveWorkerIdOf(seat)),machineOf(seat?.machineId),req.bagId,req.action)}; };
      const {seat,check}=evaluate(); if(!seat)return;
      const bag=seat.bags.find(b=>b.id===req.bagId);
      preview={title:`Thực thi Bag · ${req.action}`,lines:[{label:'Bag',value:bag?.code??req.bagId},{label:'Seat',value:seat.code}],check,confirmLabel:`Xác nhận ${req.action}`,
        run:()=>{const current=evaluate();if(!current.check.eligible){showDispatchNotice('error',current.check.reason);return;}
          const actor=workerOf(effectiveWorkerIdOf(current.seat!));
          setLiveSeats(prev=>prev.map(s=>s.id!==req.seatId?s:{...s,bags:s.bags.map(b=>b.id!==req.bagId?b:{...b,status:req.action,
            ...(req.action==='ON'?{startedBy:actor?.fullName}:req.action==='OFF'||req.action==='OUT'?{stoppedBy:actor?.fullName}:{})})}));
          pushActivity({type:'STATUS_CHANGE',title:`${bag?.code} · ${req.action}`,detail:current.check.reason,seatId:seat.id,wcId:seat.wcId,unitId:seat.unitId,floorId:seat.floorId,buildingId:seat.buildingId,statusColor:getStatusVisualByCode(req.action).dotColor});
          showDispatchNotice('success',`Đã ${req.action} Bag ${bag?.code}.`);
        }};
    } else if (req.kind === 'ASSIGN_WORKER') {
      const seat = seatOf(req.seatId); const worker = workerOf(req.workerId);
      if (!seat || !worker) return;
      const check = evaluateWorkerAssignment({ seat, wc: wcOf(seat), worker, allSeats: seats });
      const from = worker.assignedSeatId && worker.assignedSeatId !== seat.id ? seatOf(worker.assignedSeatId) : undefined;
      preview = { title: from ? 'Điều chuyển nhân viên' : seat.executionMode === 'HUMAN_MACHINE' ? 'Gán người vận hành máy' : 'Gán nhân viên vào Seat',
        lines: [{ label: 'Nhân viên', value: `${worker.code} · ${worker.fullName}` }, ...(from ? [{ label: 'Từ Seat', value: from.code }] : []),
          { label: 'Seat đích', value: `${seat.code} · ${seat.executionMode}` }, { label: 'Workcenter', value: wcOf(seat)?.code ?? '—' }],
        check, confirmLabel: 'Xác nhận gán', run: () => handleConfirmAssignWorker(seat.id, worker.id) };
    } else if (req.kind === 'ASSIGN_MACHINE') {
      const seat = seatOf(req.seatId); const machine = machineOf(req.machineId);
      if (!seat || !machine) return;
      const check = evaluateMachineAssignment({ seat, wc: wcOf(seat), machine, allSeats: seats });
      preview = { title: machine.assignedSeatId && machine.assignedSeatId !== seat.id ? 'Điều chuyển máy' : 'Gán máy 1:1',
        lines: [{ label: 'Máy', value: `${machine.assetCode} · ${machine.machineGroup}` }, { label: 'Seat đích', value: seat.code }, { label: 'Workcenter', value: wcOf(seat)?.code ?? '—' }],
        check, confirmLabel: 'Xác nhận gán máy', run: () => handleConfirmAssignMachine(seat.id, machine.id) };
    } else if (req.kind === 'UNASSIGN_WORKER') {
      const seat = seatOf(req.seatId); if (!seat) return;
      const worker = workerOf(effectiveWorkerIdOf(seat));
      preview = { title: 'Gỡ nhân viên khỏi Seat', lines: [{ label: 'Seat', value: seat.code }, { label: 'Nhân viên', value: worker ? `${worker.code} · ${worker.fullName}` : '—' }, { label: 'Bag tại Seat', value: String(seat.bags.length) }],
        check: evaluateWorkerUnassign(seat, worker), confirmLabel: 'Xác nhận gỡ', tone: 'danger', run: () => execUnassignWorker(seat.id) };
    } else if (req.kind === 'UNASSIGN_MACHINE') {
      const seat = seatOf(req.seatId); if (!seat) return;
      const machine = machineOf(seat.machineId);
      preview = { title: 'Gỡ máy khỏi Seat', lines: [{ label: 'Seat', value: seat.code }, { label: 'Máy', value: machine ? machine.assetCode : '—' }, { label: 'Bag tại Seat', value: String(seat.bags.length) }],
        check: evaluateMachineUnassign(seat, machine), confirmLabel: 'Xác nhận gỡ máy', tone: 'danger', run: () => execUnassignMachine(seat.id) };
    } else if (req.kind === 'TRANSFER_BAGS') {
      const { fromSeat, toSeat, check } = evalTransfer(req.fromSeatId, req.toSeatId, req.bagIds);
      if (!fromSeat || !toSeat) return;
      const bags = fromSeat.bags.filter((b) => req.bagIds.includes(b.id));
      preview = { title: 'Điều chuyển Bag giữa Seat', lines: [{ label: 'Bag', value: bags.map((b) => `${b.code} (${b.status})`).join(', ') },
        { label: 'Từ', value: `${fromSeat.code} · ${wcOf(fromSeat)?.code ?? ''}` }, { label: 'Đến', value: `${toSeat.code} · ${wcOf(toSeat)?.code ?? ''}` },
        { label: 'Số lượng SP', value: String(bags.reduce((a, b) => a + b.quantity, 0)) }],
        check, confirmLabel: 'Xác nhận điều chuyển', run: () => execTransferBags(fromSeat.id, toSeat.id, req.bagIds) };
    } else if (req.kind === 'DISPATCH_QUEUE_BAGS') {
      const seat = seatOf(req.seatId); if (!seat) return;
      const bags = pendingDispatchBags.filter((b) => req.bagIds.includes(b.id));
      const check = evaluateBagDispatchTarget({ seat, wc: wcOf(seat), selectedBags: bags,
        worker: workerOf(seat.executionMode === 'HUMAN_MACHINE' ? seat.overlayWorkerId ?? seat.workerId : seat.workerId), machine: machineOf(seat.machineId), allSeats: seats });
      preview = { title: 'Giao Bag cho Seat', lines: [{ label: 'Bag', value: bags.map((b) => b.code).join(', ') }, { label: 'Công đoạn', value: bags[0]?.operationName ?? '—' },
        { label: 'Seat đích', value: `${seat.code} · ${wcOf(seat)?.code ?? ''}` }],
        check, confirmLabel: 'Xác nhận giao Bag', run: () => handleConfirmBagDispatch(seat.id, req.bagIds) };
    }
    if (preview) setDispatchPreview(preview);
  }, [execTransferBags, execUnassignMachine, execUnassignWorker, handleConfirmAssignMachine, handleConfirmAssignWorker, handleConfirmBagDispatch, pendingDispatchBags, pageMode, showDispatchNotice, pushActivity]);

  simulationRequestRef.current = (step) => {
    const pool = liveSeatsRef.current.filter(s => s.floorId === activeFloor?.id && s.configStatus === 'ACTIVE');
    if (step % 2 === 0) {
      for (const source of pool) {
        const bag = source.bags.find(b => b.status !== 'ON' && b.status !== 'SETUP');
        if (!bag) continue;
        const target = pool.find(s => s.id !== source.id && s.wcId === source.wcId && evalTransfer(source.id, s.id, [bag.id]).check.eligible);
        if (target) { execTransferBags(source.id, target.id, [bag.id]); return; }
      }
    }
    const target = pool.find(s => s.bags.length && (s.executionMode === 'HUMAN_ONLY' ? s.workerId : s.machineId));
    if (!target) return;
    const bag = target.bags[step % target.bags.length];
    const status: BagExecutionStatus = bag.status === 'IN' || bag.status === 'OFF'
      ? target.executionMode === 'HUMAN_ONLY' ? 'ON' : 'SETUP'
      : bag.status === 'SETUP' ? 'ON' : bag.status === 'ON' ? 'OFF' : 'IN';
    if ((status === 'ON' || status === 'SETUP') && target.bags.some(b => b.id !== bag.id && (b.status === 'ON' || b.status === 'SETUP'))) return;
    setLiveSeats(prev => prev.map(s => s.id === target.id ? {...s, bags: s.bags.map(b => b.id === bag.id ? {...b,status} : b)} : s));
    setUpdatePulseMap(prev => ({...prev,[target.id]:(prev[target.id]??0)+1}));
    pushActivity({type:'STATUS_CHANGE',title:`Mô phỏng demo · ${target.code}`,detail:`${bag.code}: ${bag.status} → ${status}`,seatId:target.id,wcId:target.wcId,unitId:target.unitId,floorId:target.floorId,buildingId:target.buildingId,statusColor:getStatusVisualByCode(status).dotColor});
  };

  const handleResetDemoData = useCallback(() => {
    setDispatchPreview({
      title: 'Reset Demo Data',
      lines: [{ label: 'Sẽ xóa', value: 'Phân công nhân viên / máy, Bag đã điều phối, hàng đợi, nhật ký hoạt động' }, { label: 'Giữ lại', value: 'Layout và mock master data của vị trí đã tạo' }],
      check: { eligible: true, reason: 'Dữ liệu demo trở về trạng thái sinh ban đầu; trang sẽ tải lại.' },
      confirmLabel: 'Reset dữ liệu demo', tone: 'danger',
      run: () => { resettingDemoRef.current=true; resetDemoData(); window.location.reload(); },
    });
  }, []);

  const handleDropOnSeat = useCallback(
    (seat: Seat, e: React.DragEvent<HTMLDivElement>) => {
      setSelectedSeatId(seat.id);
      setSelectedWcId(seat.wcId);
      setSelectedLineId(null);

      const raw = e.dataTransfer.getData('application/x-sevago-dispatch');
      if (!raw) return;
      try {
        const payload = JSON.parse(raw) as {
          kind: 'BAG' | 'WORKER' | 'MACHINE' | 'SEAT_BAG';
          bagIds?: string[];
          resourceId?: string;
          fromSeatId?: string;
        };
        if (payload.kind === 'BAG' && payload.bagIds && payload.bagIds.length > 0) {
          requestDispatch({ kind: 'DISPATCH_QUEUE_BAGS', seatId: seat.id, bagIds: payload.bagIds });
        } else if (payload.kind === 'WORKER' && payload.resourceId) {
          requestDispatch({ kind: 'ASSIGN_WORKER', seatId: seat.id, workerId: payload.resourceId });
        } else if (payload.kind === 'MACHINE' && payload.resourceId) {
          requestDispatch({ kind: 'ASSIGN_MACHINE', seatId: seat.id, machineId: payload.resourceId });
        } else if (payload.kind === 'SEAT_BAG' && payload.fromSeatId && payload.bagIds?.length) {
          requestDispatch({ kind: 'TRANSFER_BAGS', fromSeatId: payload.fromSeatId, toSeatId: seat.id, bagIds: payload.bagIds });
        }
      } catch {
        // Ignore malformed drag payload
      }
    },
    [requestDispatch]
  );

  // Cross-Floor Search Results (searches across ALL Buildings & Floors in active Site or all 3 Sites)
  const searchResults = useMemo(() => {
    if (demoScenario === 'EMPTY_LAYOUT' || !debouncedQuery.trim()) return [];
    return searchFactoryLayout(debouncedQuery, {
      lines: siteLines,
      workcenters: siteWcs,
      seats: siteSeats,
      workers: siteWorkers,
      machines: siteMachines,
      buildings: BUILDINGS,
      floors: FLOORS,
      floorLayouts: effectiveLayouts,
    });
  }, [
    demoScenario,
    debouncedQuery,
    siteLines,
    siteWcs,
    siteSeats,
    siteWorkers,
    siteMachines,
    effectiveLayouts,
  ]);

  const triggerPulse = useCallback((targetKey: string, delayMs = 0) => {
    if (pulseTimeoutRef.current) {
      window.clearTimeout(pulseTimeoutRef.current);
    }
    setPulsingTargetId(null);
    const fire = () => {
      window.requestAnimationFrame(() => {
        setPulsingTargetId(targetKey);
        pulseTimeoutRef.current = window.setTimeout(() => {
          setPulsingTargetId(null);
        }, 1600);
      });
    };
    if (delayMs > 0) {
      window.setTimeout(fire, delayMs);
    } else {
      fire();
    }
  }, []);

  // Cross-floor Search Selection -> Auto switches Building/Floor, enters FLOOR_LAYOUT, focuses & pulses
  const handleSelectSearchResult = useCallback(
    (item: SearchResultItem, index: number) => {
      const willSwitchFloor =
        physicalViewMode !== 'FLOOR_LAYOUT' ||
        (item.floorId && item.floorId !== activeFloor?.id);

      setActiveResultIndex(index);
      setHasActiveSearchHighlight(true);

      if (selectedSiteId !== 'ALL_SITES' && item.siteId !== selectedSiteId) {
        setSelectedSiteId(item.siteId);
      }
      if (item.buildingId) setSelectedBuildingId(item.buildingId);
      if (item.floorId) setSelectedFloorId(item.floorId);
      setPhysicalViewMode('FLOOR_LAYOUT');
      setSelectedUnitId('ALL_IN_SITE');
      setSelectedLineFilter('ALL');

      setFocusRequest({
        ...item.focusBox,
        floorId: item.floorId,
        targetSeatId: item.targetSeatId,
        targetWcId: item.targetWcId,
        targetLineId: item.targetLineId,
        timestamp: Date.now(),
      });

      const pulseDelay = willSwitchFloor ? 210 : 0;
      if (item.targetSeatId) {
        setSelectedSeatId(item.targetSeatId);
        setSelectedWcId(item.targetWcId ?? null);
        setSelectedLineId(null);
        triggerPulse(`seat:${item.targetSeatId}`, pulseDelay);
      } else if (item.targetWcId) {
        setSelectedSeatId(null);
        setSelectedWcId(item.targetWcId);
        setSelectedLineId(null);
        triggerPulse(`wc:${item.targetWcId}`, pulseDelay);
      } else if (item.targetLineId) {
        setSelectedSeatId(null);
        setSelectedWcId(null);
        setSelectedLineId(item.targetLineId);
        triggerPulse(`line:${item.targetLineId}`, pulseDelay);
      }
    },
    [physicalViewMode, activeFloor?.id, selectedSiteId, triggerPulse]
  );

  const handleStepSearchResult = (dir: -1 | 1) => {
    if (searchResults.length === 0) return;
    const nextIndex =
      (activeResultIndex + dir + searchResults.length) % searchResults.length;
    handleSelectSearchResult(searchResults[nextIndex], nextIndex);
  };

  const handleClearSearch = useCallback(() => {
    setRawSearchQuery('');
    setDebouncedQuery('');
    setHasActiveSearchHighlight(false);
    setActiveResultIndex(0);
    setPulsingTargetId(null);
  }, []);

  // Compute match sets for Search Highlight & Status/Mode Filters
  const {
    matchedSeatIds,
    matchedWcIds,
    matchedLineIds,
    hasActiveHighlightOrFilter,
  } = useMemo(() => {
    const hasFilter = statusFilter !== 'ALL' || modeFilter !== 'ALL';
    const hasSearch = hasActiveSearchHighlight && searchResults.length > 0;
    const active = hasFilter || hasSearch;

    const seatSet = new Set<string>();
    const wcSet = new Set<string>();
    const lineSet = new Set<string>();

    if (!active) {
      return {
        matchedSeatIds: seatSet,
        matchedWcIds: wcSet,
        matchedLineIds: lineSet,
        hasActiveHighlightOrFilter: false,
      };
    }

    const searchSeatIds = new Set<string>();
    const searchWcIds = new Set<string>();
    const searchLineIds = new Set<string>();
    if (hasSearch) {
      for (const r of searchResults) {
        if (r.targetSeatId) searchSeatIds.add(r.targetSeatId);
        else if (r.targetWcId) searchWcIds.add(r.targetWcId);
        else if (r.targetLineId) searchLineIds.add(r.targetLineId);
      }
    }

    const wcLookup = new Map(scopedWcs.map((w) => [w.id, w]));

    for (const seat of scopedSeats) {
      let matchesFilter = true;
      if (modeFilter !== 'ALL' && seat.executionMode !== modeFilter) {
        matchesFilter = false;
      }
      if (statusFilter !== 'ALL') {
        if (statusFilter === 'EMPTY') {
          matchesFilter = matchesFilter && seat.bags.length === 0;
        } else if (statusFilter === 'UNVERIFIED') {
          const { visual, hasMixedUnverifiedRule } = getSeatStatusVisual(seat.bags);
          matchesFilter =
            matchesFilter &&
            seat.bags.length > 0 &&
            (!visual.isVerified || hasMixedUnverifiedRule);
        } else {
          matchesFilter =
            matchesFilter && seat.bags.some((b) => b.status === statusFilter);
        }
      }

      const wc = wcLookup.get(seat.wcId);
      const matchesSearch =
        !hasSearch ||
        searchSeatIds.has(seat.id) ||
        (wc ? searchWcIds.has(wc.id) : false) ||
        (wc?.parentType === 'LINE' ? searchLineIds.has(wc.parentId) : false);

      if (matchesFilter && matchesSearch) {
        seatSet.add(seat.id);
      }
    }

    if (hasSearch) {
      searchWcIds.forEach((id) => wcSet.add(id));
      searchLineIds.forEach((id) => lineSet.add(id));
    }

    return {
      matchedSeatIds: seatSet,
      matchedWcIds: wcSet,
      matchedLineIds: lineSet,
      hasActiveHighlightOrFilter: true,
    };
  }, [
    statusFilter,
    modeFilter,
    hasActiveSearchHighlight,
    searchResults,
    scopedSeats,
    scopedWcs,
  ]);

  // Scope Change Handlers
  const handleChangeSite = (siteId: string) => {
    setSelectedSiteId(siteId);
    const firstBld =
      siteId === 'ALL_SITES'
        ? BUILDINGS[0]
        : BUILDINGS.find((b) => b.siteId === siteId) ?? BUILDINGS[0];
    setSelectedBuildingId(firstBld.id);
    const firstFl = defaultFloorOf(firstBld.id);
    if (firstFl) setSelectedFloorId(firstFl.id);
    setPhysicalViewMode(siteId === 'ALL_SITES' ? 'SITE_OVERVIEW' : 'FLOOR_LAYOUT');
    setSelectedUnitId('ALL_IN_SITE');
    setSelectedLineFilter('ALL');
    setSelectedSeatId(null);
    setSelectedWcId(null);
    setSelectedLineId(null);
    setActiveTransfer(null);
    handleClearSearch();
  };

  const handleChangeBuilding = useCallback((buildingId: string) => {
    setSelectedBuildingId(buildingId);
    const firstFl = defaultFloorOf(buildingId);
    if (firstFl) setSelectedFloorId(firstFl.id);
    setSelectedUnitId('ALL_IN_SITE');
    setSelectedLineFilter('ALL');
    setSelectedSeatId(null);
    setSelectedWcId(null);
    setSelectedLineId(null);
    setActiveTransfer(null);
    handleClearSearch();
  }, [handleClearSearch]);

  const handleSelectFloor = useCallback(
    (floorId: string, buildingId?: string) => {
      const targetFloor = floorMap.get(floorId);
      const targetBldId = buildingId ?? targetFloor?.buildingId;
      if (targetBldId) setSelectedBuildingId(targetBldId);
      setSelectedFloorId(floorId);
      setPhysicalViewMode('FLOOR_LAYOUT');
      if (
        selectedUnitId !== 'ALL_IN_SITE' &&
        targetFloor &&
        !targetFloor.unitIds.includes(selectedUnitId)
      ) {
        setSelectedUnitId('ALL_IN_SITE');
      }
      setSelectedLineFilter('ALL');
      setSelectedSeatId(null);
      setSelectedWcId(null);
      setSelectedLineId(null);
    },
    [floorMap, selectedUnitId]
  );

  const handleChangeUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    setSelectedLineFilter('ALL');
    setSelectedSeatId(null);
    setSelectedWcId(null);
    setSelectedLineId(null);
    setActiveTransfer(null);
    handleClearSearch();

    if (unitId !== 'ALL_IN_SITE') {
      const targetFloor =
        (activeFloor && activeFloor.unitIds.includes(unitId)
          ? activeFloor
          : FLOORS.find((f) => f.unitIds.includes(unitId))) ?? activeFloor;
      if (targetFloor) {
        setSelectedBuildingId(targetFloor.buildingId);
        setSelectedFloorId(targetFloor.id);
        setPhysicalViewMode('FLOOR_LAYOUT');
      }
    }
  };

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Stable callbacks for React.memo children
  const handleCanvasSelectSeat = useCallback((seat: Seat) => {
    setResourceDetailSeatId(null);
    setSelectedSeatId(seat.id);
    setSelectedWcId(seat.wcId);
    setSelectedLineId(null);
  }, []);

  const handleCanvasSelectWc = useCallback((wc: Workcenter) => {
    setSelectedSeatId(null);
    setSelectedWcId(wc.id);
    setSelectedLineId(null);
  }, []);

  const handleCanvasSelectLine = useCallback((line: ProductionLine) => {
    setSelectedSeatId(null);
    setSelectedWcId(null);
    setSelectedLineId(line.id);
  }, []);

  // Focus helpers for Explorer, Resource Panel & Activity Feed (auto-switch Floor if needed)
  const handleFocusSeat = useCallback(
    (seat: Seat) => {
      const wc = WORKCENTERS.find((w) => w.id === seat.wcId);
      const targetFloorId = seat.floorId ?? wc?.floorId;
      const targetBuildingId = seat.buildingId ?? wc?.buildingId;
      const willSwitch =
        physicalViewMode !== 'FLOOR_LAYOUT' ||
        (targetFloorId && targetFloorId !== activeFloor?.id);

      if (selectedSiteId !== 'ALL_SITES' && seat.siteId !== selectedSiteId) {
        setSelectedSiteId(seat.siteId);
      }
      if (targetBuildingId) setSelectedBuildingId(targetBuildingId);
      if (targetFloorId) setSelectedFloorId(targetFloorId);
      setPhysicalViewMode('FLOOR_LAYOUT');
      setSelectedLineFilter('ALL');

      setSelectedSeatId(seat.id);
      setSelectedWcId(seat.wcId);
      setSelectedLineId(null);

      if (wc && targetFloorId) {
        const wcBox = effectiveLayouts[targetFloorId]?.wcFrames[wc.id] ?? {
          x: wc.x,
          y: wc.y,
          w: wc.w,
          h: wc.h,
        };
        setFocusRequest({
          x: wcBox.x + seat.x,
          y: wcBox.y + seat.y,
          w: 64,
          h: 64,
          floorId: targetFloorId,
          targetSeatId: seat.id,
          targetWcId: seat.wcId,
          timestamp: Date.now(),
        });
        triggerPulse(`seat:${seat.id}`, willSwitch ? 210 : 0);
      }
    },
    [physicalViewMode, activeFloor?.id, selectedSiteId, triggerPulse, effectiveLayouts]
  );

  const handleFocusWc = useCallback(
    (wc: Workcenter) => {
      const targetFloorId = wc.floorId;
      const willSwitch =
        physicalViewMode !== 'FLOOR_LAYOUT' ||
        (targetFloorId && targetFloorId !== activeFloor?.id);

      if (wc.buildingId) setSelectedBuildingId(wc.buildingId);
      if (targetFloorId) setSelectedFloorId(targetFloorId);
      setPhysicalViewMode('FLOOR_LAYOUT');
      setSelectedSeatId(null);
      setSelectedWcId(wc.id);
      setSelectedLineId(null);

      const wcBox =
        (targetFloorId ? effectiveLayouts[targetFloorId]?.wcFrames[wc.id] : undefined) ?? {
          x: wc.x,
          y: wc.y,
          w: wc.w,
          h: wc.h,
        };
      setFocusRequest({
        ...wcBox,
        floorId: targetFloorId,
        targetWcId: wc.id,
        timestamp: Date.now(),
      });
      triggerPulse(`wc:${wc.id}`, willSwitch ? 210 : 0);
    },
    [physicalViewMode, activeFloor?.id, triggerPulse, effectiveLayouts]
  );

  const handleFocusLine = useCallback(
    (line: ProductionLine) => {
      const targetFloorId = line.floorId;
      const willSwitch =
        physicalViewMode !== 'FLOOR_LAYOUT' ||
        (targetFloorId && targetFloorId !== activeFloor?.id);

      if (line.buildingId) setSelectedBuildingId(line.buildingId);
      if (targetFloorId) setSelectedFloorId(targetFloorId);
      setPhysicalViewMode('FLOOR_LAYOUT');
      setSelectedSeatId(null);
      setSelectedWcId(null);
      setSelectedLineId(line.id);

      const lineBox =
        (targetFloorId ? effectiveLayouts[targetFloorId]?.lineFrames[line.id] : undefined) ?? {
          x: line.x,
          y: line.y,
          w: line.w,
          h: line.h,
        };
      setFocusRequest({
        ...lineBox,
        floorId: targetFloorId,
        targetLineId: line.id,
        timestamp: Date.now(),
      });
      triggerPulse(`line:${line.id}`, willSwitch ? 210 : 0);
    },
    [physicalViewMode, activeFloor?.id, triggerPulse, effectiveLayouts]
  );

  const handleLocateSeatById = useCallback(
    (seatId: string) => {
      const seat = liveSeatsRef.current.find((s) => s.id === seatId);
      if (!seat) return;
      setSelectedUnitId('ALL_IN_SITE');
      handleFocusSeat(seat);
    },
    [handleFocusSeat]
  );

  const handleFocusActivityEvent = useCallback(
    (ev: RuntimeActivityEvent) => {
      if (ev.seatId) {
        handleLocateSeatById(ev.seatId);
        return;
      }
      if (ev.wcId) {
        const wc = WORKCENTERS.find((w) => w.id === ev.wcId);
        if (wc) handleFocusWc(wc);
      }
    },
    [handleLocateSeatById, handleFocusWc]
  );

  const handleJumpToTransferDest = useCallback(
    (transfer: BagTransferEvent) => {
      handleLocateSeatById(transfer.toSeatId);
    },
    [handleLocateSeatById]
  );

  // Detail Panel resolution across active floors/units
  const selectedSeat = useMemo(
    () =>
      selectedSeatId && !isEmptyScenario
        ? liveSeats.find((s) => s.id === selectedSeatId) ?? null
        : null,
    [selectedSeatId, liveSeats, isEmptyScenario]
  );

  const detailWc = useMemo(() => {
    if (selectedSeat) return WORKCENTERS.find((w) => w.id === selectedSeat.wcId);
    if (selectedWcId && !isEmptyScenario) return WORKCENTERS.find((w) => w.id === selectedWcId);
    return undefined;
  }, [selectedSeat, selectedWcId, isEmptyScenario]);

  const detailLine = useMemo(() => {
    if (detailWc && detailWc.parentType === 'LINE') {
      return PRODUCTION_LINES.find((l) => l.id === detailWc.parentId);
    }
    if (selectedLineId && !isEmptyScenario) {
      return PRODUCTION_LINES.find((l) => l.id === selectedLineId);
    }
    return undefined;
  }, [detailWc, selectedLineId, isEmptyScenario]);

  const detailUnit = useMemo(() => {
    const unitId = selectedSeat?.unitId ?? detailWc?.unitId ?? detailLine?.unitId;
    return unitId ? PRODUCTION_UNITS.find((u) => u.id === unitId) : activeUnits[0];
  }, [selectedSeat, detailWc, detailLine, activeUnits]);

  const detailSite = useMemo(() => {
    const siteId = detailUnit?.siteId ?? selectedSiteId;
    return SITES.find((s) => s.id === siteId);
  }, [detailUnit, selectedSiteId]);

  const detailBuilding = useMemo(() => {
    const bId = selectedSeat?.buildingId ?? detailWc?.buildingId ?? detailLine?.buildingId;
    return bId ? buildingMap.get(bId) : activeBuilding;
  }, [selectedSeat, detailWc, detailLine, buildingMap, activeBuilding]);

  const detailFloor = useMemo(() => {
    const fId = selectedSeat?.floorId ?? detailWc?.floorId ?? detailLine?.floorId;
    return fId ? floorMap.get(fId) : activeFloor;
  }, [selectedSeat, detailWc, detailLine, floorMap, activeFloor]);

  const detailWorker = useMemo(() => {
    if (!selectedSeat) return undefined;
    const wId =
      selectedSeat.executionMode === 'HUMAN_MACHINE'
        ? selectedSeat.overlayWorkerId ?? selectedSeat.workerId
        : selectedSeat.workerId;
    return wId ? liveWorkers.find((w) => w.id === wId) : undefined;
  }, [selectedSeat, liveWorkers]);

  const detailMachine = useMemo(() => {
    if (!selectedSeat?.machineId) return undefined;
    return liveMachines.find((m) => m.id === selectedSeat.machineId);
  }, [selectedSeat, liveMachines]);

  const siteDisplayName =
    selectedSiteId === 'ALL_SITES'
      ? 'Tất cả Site SEVAGO (3 Site)'
      : currentSite?.name ?? '';

  const physicalScopeLabel = useMemo(() => {
    if (physicalViewMode === 'SITE_OVERVIEW') {
      return selectedSiteId === 'ALL_SITES'
        ? 'Tổng quan Toàn hệ thống (4 Tòa nhà · 11 Tầng)'
        : `Tổng quan Site (${buildingsInSite.length} Tòa nhà)`;
    }
    if (physicalViewMode === 'BUILDING_OVERVIEW' && activeBuilding) {
      return `${activeBuilding.code} · ${activeBuilding.name} (${buildingFloors.length} tầng)`;
    }
    if (activeBuilding && activeFloor) {
      return `${activeBuilding.code} · ${activeFloor.shortLabel} (${activeFloor.name})`;
    }
    return undefined;
  }, [
    physicalViewMode,
    selectedSiteId,
    buildingsInSite.length,
    activeBuilding,
    buildingFloors.length,
    activeFloor,
  ]);

  const unitDisplayName =
    selectedUnitId === 'ALL_IN_SITE'
      ? physicalViewMode === 'FLOOR_LAYOUT' && activeFloor
        ? `${activeBuilding?.code} · ${activeFloor.shortLabel}`
        : `${activeUnits.length} Phân xưởng`
      : activeUnits[0]?.name ?? '';

  const handleSelectNavId = useCallback((navId: string) => {
    if (navId !== 'mes-layout' && navId !== 'mes-layout-2') return;
    setActiveLayoutPage(navId);
    setIsObjectLibraryOpen(false);
    if (navId === 'mes-layout-2') {
      setExplorerOpen(false);
      setSelectedSeatId(null);
      setSelectedWcId(null);
      setSelectedLineId(null);
    } else {
      setExplorerOpen(true);
    }
  }, []);

  // Read-only diagnostic snapshot used by page-level regression checks.
  useEffect(() => {
    const host=window as unknown as {SEVAGO_FM2_INSPECT?:()=>unknown};
    host.SEVAGO_FM2_INSPECT=()=>JSON.parse(JSON.stringify({
      selectedFloorId, physicalViewMode, pageMode, selectedSeatId, units:PRODUCTION_UNITS, lines:PRODUCTION_LINES,
      workcenters:WORKCENTERS,seats:liveSeats,workers:liveWorkers,machines:liveMachines,
      seatHosts:Object.fromEntries([...seatHostRegistry].map(([id,h])=>[id,h.cls])),
      queue:pendingDispatchBags,activity:activityEvents,layouts:effectiveLayouts,
      counts:{seats:scopedSeats.length,bags:scopedSeats.reduce((n,s)=>n+s.bags.length,0)},
    }));
    return ()=>{delete host.SEVAGO_FM2_INSPECT;};
  },[selectedFloorId,physicalViewMode,pageMode,selectedSeatId,liveSeats,liveWorkers,liveMachines,pendingDispatchBags,activityEvents,effectiveLayouts,scopedSeats]);

  return (
    <div className="h-full w-full overflow-hidden bg-slate-50 flex flex-col">
        <FactoryV2Page
          resourceDetailSeatId={resourceDetailSeatId}
          onSelectSeatResource={seat=>{handleCanvasSelectSeat(seat);setResourceDetailSeatId(seat.id);}}
          onResetDemoData={handleResetDemoData}
          overlayNode={<>{migrationError&&<div role="alert" className="fixed bottom-4 left-4 z-[70] max-w-lg border border-amber-300 bg-white rounded p-3 text-xs text-amber-800">{migrationError}<button type="button" className="ml-3 underline" onClick={()=>setMigrationError('')}>Đóng</button></div>}{dispatchPreview && <DispatchConfirmDialog preview={dispatchPreview} onClose={() => setDispatchPreview(null)} />}</>}
          seatActionsNode={selectedSeat && <SeatActions key={selectedSeat.id}
            seat={selectedSeat} wc={detailWc} worker={detailWorker} machine={detailMachine}
            workers={siteWorkers} machines={siteMachines} floorSeats={siteSeats}
            allSeats={liveSeats} wcById={new Map(WORKCENTERS.map(w => [w.id, w]))}
            queue={pendingDispatchBags} onRequest={requestDispatch} />}
          currentLayout={activeFloor ? currentLayout(activeFloor.id) : undefined}
          onLayoutSaved={handleLayoutSaved}
          sites={SITES}
          buildingsInSite={buildingsInSite}
          buildingFloors={buildingFloors}
          allFloorsInScope={allFloorsInScope}
          floorLayouts={effectiveLayouts}
          activeBuilding={activeBuilding}
          activeFloor={activeFloor}
          activeFloorLayout={activeFloorLayout}
          headerUnits={headerUnits}
          siteUnits={siteUnits}
          activeUnits={activeUnits}
          allScopeLines={allScopeLines}
          siteLines={siteLines}
          scopedLines={scopedLines}
          siteWcs={siteWcs}
          allScopeWcs={allScopeWcs}
          scopedWcs={scopedWcs}
          liveSeats={liveSeats}
          allScopeSeats={allScopeSeats}
          siteSeats={siteSeats}
          scopedSeats={scopedSeats}
          siteWorkers={siteWorkers}
          scopeWorkers={scopeWorkers}
          siteMachines={siteMachines}
          scopeMachines={scopeMachines}
          bagCountByFloor={bagCountByFloor}
          seatCountByFloor={seatCountByFloor}
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          selectedSiteId={selectedSiteId}
          selectedUnitId={selectedUnitId}
          selectedLineFilter={selectedLineFilter}
          physicalViewMode={physicalViewMode}
          pageMode={pageMode}
          displayMode={displayMode}
          demoScenario={demoScenario}
          isFullscreen={isFullscreen}
          explorerOpen={explorerOpen}
          resourcePanelOpen={resourcePanelOpen}
          isObjectLibraryOpen={isObjectLibraryOpen}
          isSimulationPlaying={isSimulationPlaying}
          animationsPaused={animationsPaused}
          prefersReducedMotion={prefersReducedMotion}
          motionEnabled={motionEnabled}
          isEmptyScenario={isEmptyScenario}
          siteDisplayName={siteDisplayName}
          physicalScopeLabel={physicalScopeLabel}
          selectedSeatId={selectedSeatId}
          selectedWcId={selectedWcId}
          selectedLineId={selectedLineId}
          selectedSeat={selectedSeat}
          detailSite={detailSite}
          detailBuilding={detailBuilding}
          detailFloor={detailFloor}
          detailUnit={detailUnit}
          detailLine={detailLine}
          detailWc={detailWc}
          detailWorker={detailWorker}
          detailMachine={detailMachine}
          rawSearchQuery={rawSearchQuery}
          searchResults={searchResults}
          activeResultIndex={activeResultIndex}
          hasActiveSearchHighlight={hasActiveSearchHighlight}
          statusFilter={statusFilter}
          modeFilter={modeFilter}
          matchedSeatIds={matchedSeatIds}
          matchedWcIds={matchedWcIds}
          matchedLineIds={matchedLineIds}
          pulsingTargetId={pulsingTargetId}
          hasActiveHighlightOrFilter={hasActiveHighlightOrFilter}
          focusRequest={focusRequest}
          activeTransfer={activeTransfer}
          arrivalPulseMap={arrivalPulseMap}
          updatePulseMap={updatePulseMap}
          badgePulseMap={badgePulseMap}
          resourcePulseMap={resourcePulseMap}
          activityEvents={activityEvents}
          pendingDispatchBags={pendingDispatchBags}
          selectedDispatchBagIds={selectedDispatchBagIds}
          selectedDispatchBags={selectedDispatchBags}
          selectedDispatchResource={selectedDispatchResource}
          dispatchNotice={dispatchNotice}
          dispatchHasActiveSelection={dispatchHasActiveSelection}
          dispatchMatchedSeatIds={dispatchMatchedSeatIds}
          dispatchHintMap={dispatchHintMap}
          onChangeSite={handleChangeSite}
          onChangeBuilding={handleChangeBuilding}
          onSelectFloor={handleSelectFloor}
          onChangePhysicalViewMode={setPhysicalViewMode}
          onChangeUnit={handleChangeUnit}
          onChangeLineFilter={(val) => {
            setSelectedLineFilter(val);
            setSelectedSeatId(null);
            setSelectedWcId(null);
            setSelectedLineId(null);
            setActiveTransfer(null);
          }}
          onChangePageMode={(mode) => {
            setIsObjectLibraryOpen(false);
            setPageMode(mode);
          }}
          onChangeDisplayMode={setDisplayMode}
          onChangeDemoScenario={(scenario) => {
            setDemoScenario(scenario);
            if (scenario !== 'LIVE') setActiveTransfer(null);
          }}
          onToggleFullscreen={handleToggleFullscreen}
          onToggleExplorer={() => setExplorerOpen((v) => !v)}
          onToggleResourcePanel={() => setResourcePanelOpen((v) => !v)}
          onToggleObjectLibrary={() => setIsObjectLibraryOpen((v) => !v)}
          onCloseObjectLibrary={() => setIsObjectLibraryOpen(false)}
          onToggleSimulation={() => setIsSimulationPlaying((v) => !v)}
          onToggleAnimationsPaused={() => setAnimationsPaused((v) => !v)}
          onQueryChange={setRawSearchQuery}
          onSelectSearchResult={handleSelectSearchResult}
          onStepSearchResult={handleStepSearchResult}
          onClearSearch={handleClearSearch}
          onChangeStatusFilter={setStatusFilter}
          onChangeModeFilter={setModeFilter}
          onResetAllFilters={() => {
            setSelectedUnitId('ALL_IN_SITE');
            setSelectedLineFilter('ALL');
            setStatusFilter('ALL');
            setModeFilter('ALL');
            handleClearSearch();
          }}
          onFocusLine={handleFocusLine}
          onFocusWorkcenter={handleFocusWc}
          onFocusSeat={handleFocusSeat}
          onLocateSeatById={handleLocateSeatById}
          onSelectSeat={handleCanvasSelectSeat}
          onSelectWc={handleCanvasSelectWc}
          onSelectLine={handleCanvasSelectLine}
          onClearSelection={() => {
            setSelectedSeatId(null);
            setSelectedWcId(null);
            setSelectedLineId(null);
          }}
          onSelectTargetSeatDispatch={(seat) => {
            setSelectedSeatId(seat.id);
            setSelectedWcId(seat.wcId);
            setSelectedLineId(null);
            handleFocusSeat(seat);
          }}
          onFocusActivityEvent={handleFocusActivityEvent}
          onJumpToTransferDest={handleJumpToTransferDest}
          onResetEmptyFilter={() => {
            setDemoScenario('LIVE');
            setSelectedSiteId(SITES[0].id);
            setSelectedBuildingId(BUILDINGS[0].id);
            setSelectedFloorId(defaultFloorOf(BUILDINGS[0].id)?.id ?? FLOORS[0].id);
            setPhysicalViewMode('FLOOR_LAYOUT');
            setSelectedUnitId('ALL_IN_SITE');
            setSelectedLineFilter('ALL');
          }}
          onToggleDispatchBag={(bagId) => {
            setSelectedDispatchResource(null);
            setSelectedDispatchBagIds((prev) =>
              prev.includes(bagId)
                ? prev.filter((id) => id !== bagId)
                : [...prev, bagId]
            );
          }}
          onSetSelectedDispatchBagIds={(ids) => {
            setSelectedDispatchResource(null);
            setSelectedDispatchBagIds(ids);
          }}
          onSelectResourceForAssign={(res) => {
            setSelectedDispatchResource(res);
            if (res) setSelectedDispatchBagIds([]);
          }}
          onClearDispatchSelection={() => {
            setSelectedDispatchBagIds([]);
            setSelectedDispatchResource(null);
          }}
          onDropOnSeat={handleDropOnSeat}
          onConfirmBagDispatch={(seatId, bagIds) => requestDispatch({kind:'DISPATCH_QUEUE_BAGS', seatId, bagIds})}
          onConfirmAssignWorker={(seatId, workerId) => requestDispatch({kind:'ASSIGN_WORKER', seatId, workerId})}
          onConfirmAssignMachine={(seatId, machineId) => requestDispatch({kind:'ASSIGN_MACHINE', seatId, machineId})}
        />
    </div>
  );
}
