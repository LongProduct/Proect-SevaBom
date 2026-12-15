import { SEATS } from '../../data/mockFactoryData';
import { commitBuilderMasters } from '../../data/builderMasterData';
import { validateLayout } from './existingLayouts';
import React, { useCallback, useEffect, useState } from 'react';
import {
  AlignCenter, Clipboard, Copy, Eye, EyeOff, Grid, Info,
  Layers, Link, Maximize2, Monitor, Redo2, Save, Trash2, Undo2,
} from '../../shared-icons';
import { CanvasObject, LayoutDocument, newObjectId, newLayoutId } from './builderTypes';
import { layoutStorage } from './layoutStorage';
import { useEditorState } from './useEditorState';
import { ObjectLibraryPanel } from './ObjectLibraryPanel';
import { CanvasEditor } from './CanvasEditor';
import {MachineOperatorProperties} from './MachineOperatorProperties';
import {machineObjectType} from '../../utils/machineComponent';
import { PropertiesPanel } from './PropertiesPanel';
import { WorkstationConfigPanel, workstationKindOf } from './WorkstationConfigPanel';
import { BusinessPanel } from './BusinessPanel';
import { LayoutManager } from './LayoutManager';
import { OBJECT_CATALOG } from '../object-library';
import { WORKSTATION_KIND_BY_ID } from '../object-library/WorkstationV2';
import { compositeKind, isComposite,specialWorkstationKind } from '../../utils/workstationRegistry';
import {SpecialWorkstationProperties} from './SpecialWorkstationProperties';
import { createComposite } from '../../data/compositeWorkstationData';
import { MachineGridChildPanel, MachineGridProperties, machineDefaultSize } from './MachineGridProperties';
import { MACHINE_GRID_TYPE, assignMachineToCells, createMachineGridObject, elementTypeForLibrary, isMachineGrid, snapChildToCell } from '../../utils/machineGrid';
import { MACHINE_ELEMENT_LIBRARY } from '../../utils/machineTypes';
import { NavigationProperties } from './NavigationProperties';
import { NAV_KIND_BY_ID, defaultNavParams, isNavObject, snapNavObject } from '../../utils/navigation';
import { componentClassOf, componentClassOfType, newCapabilityErrors } from '../../utils/componentCapabilities';
import { compositeBounds } from '../../utils/compositeWorkstations';
import {
  Building, Floor, ProductionLine, ProductionUnit, Seat, Site, Workcenter,
} from '../../types/mes';

interface Props {
  sites: Site[];
  buildings: Building[];
  floors: Floor[];
  units: ProductionUnit[];
  lines: ProductionLine[];
  workcenters: Workcenter[];
  initialLayout?: LayoutDocument;
  initialObject?: CanvasObject;
  onExitBuilder: () => void;
  onSaved?: (layout:LayoutDocument)=>void;
  registerExitGuard?: (guard:()=>boolean)=>void;
  /** Live runtime Seats: workstation reconfiguration never removes an occupied Seat. */
  liveSeats?: Seat[];
}

type RightTab = 'PROPERTIES' | 'BUSINESS';

export const LayoutEditorPage: React.FC<Props> = ({
  sites, buildings, floors, units, lines, workcenters,
  initialLayout, initialObject, onExitBuilder, onSaved, registerExitGuard, liveSeats = []
}) => {
  const [currentLayout, setCurrentLayout] = useState<LayoutDocument | null>(initialLayout ?? null);
  const [showManager, setShowManager] = useState(!initialLayout);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showReference, setShowReference] = useState(false);
  const [referenceOpacity, setReferenceOpacity] = useState(0.45);
  const [rightTab, setRightTab] = useState<RightTab>('PROPERTIES');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);

  const editor = useEditorState(currentLayout ?? createEmptyLayout(), liveSeats);
  // Flexible Machine Grid: Cell selection of the selected grid (cleared when the selection changes).
  const [gridSel, setGridSel] = useState<{ gridId: string; cellIds: string[] } | null>(null);
  useEffect(() => {
    if (gridSel && !(editor.state.selectedIds.length === 1 && editor.state.selectedIds[0] === gridSel.gridId)) setGridSel(null);
  }, [editor.state.selectedIds, gridSel]);
  const dropOnGridCell = useCallback((gridId: string, cellId: string, typeId: string) => {
    const type = elementTypeForLibrary(MACHINE_ELEMENT_LIBRARY as Record<string, string>, typeId);
    if (!type) return false;
    const layout = editor.state.layout;
    try {
      editor.act({ type: 'REPLACE_LAYOUT', layout: assignMachineToCells(layout, gridId, [cellId], type, machineDefaultSize(type)) }, layout);
      editor.selectIds([gridId]); setGridSel({ gridId, cellIds: [cellId] });
    } catch (e) { notify((e as Error).message); }
    return true;
  }, [editor]);
  const commitMove = useCallback((ids: string[]) => {
    const layout = editor.state.layout;
    const children = ids.filter(id => layout.objects.find(o => o.id === id)?.clusterId);
    // Navigation paths released near another path's end snap to connect.
    const paths = ids.length === 1 ? ids.filter(id => isNavObject(layout.objects.find(o => o.id === id))) : [];
    if (!children.length && !paths.length) return;
    let next = layout;
    for (const id of children) next = snapChildToCell(next, id);
    for (const id of paths) next = snapNavObject(next, id);
    if (next === layout) return;
    editor.act({ type: 'REPLACE_LAYOUT', layout: next }, layout);
  }, [editor]);

  useEffect(()=>{
    const dirty=JSON.stringify(editor.state.layout)!==JSON.stringify(currentLayout);
    registerExitGuard?.(()=>!dirty||confirm('Có thay đổi Layout chưa lưu. Bỏ thay đổi?'));
    const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault();e.returnValue='';}};
    window.addEventListener('beforeunload',warn);
    return ()=>{registerExitGuard?.(()=>true);window.removeEventListener('beforeunload',warn);};
  },[editor.state.layout,currentLayout,registerExitGuard]);

  // Load layout into editor when it changes
  useEffect(() => {
    if (currentLayout) {
      editor.act({ type: 'SET_LAYOUT', layout: currentLayout }, editor.state.layout);
      if(initialObject && !currentLayout.objects.some(o=>o.id===initialObject.id)) {
        if(compositeKind(initialObject)||specialWorkstationKind(initialObject)){const next=createComposite(currentLayout,initialObject,liveSeats);editor.act({type:'REPLACE_LAYOUT',layout:next},currentLayout);editor.selectIds([initialObject.id]);}
        else editor.addObject(initialObject,currentLayout);
      }
    }
  }, [currentLayout?.id]);

  // If the editor was opened with no layout but initialLayout arrives (or was missed by useState),
  // load it immediately without showing the manager
  useEffect(() => {
    if (initialLayout && !currentLayout) {
      setCurrentLayout(initialLayout);
      setShowManager(false);
    }
  }, [initialLayout?.id]);

  function createEmptyLayout(): LayoutDocument {
    const now = new Date().toISOString();
    return {
      id: `temp-${Date.now()}`,
      name: 'New Layout',
      version: 1,
      status: 'DRAFT',
      floorId: floors[0]?.id ?? '',
      buildingId: buildings[0]?.id ?? '',
      siteId: sites[0]?.id ?? '',
      canvasWidth: 1800,
      canvasHeight: 900,
      objects: [],
      wcMappings: [],
      history: [],
      createdAt: now,
      updatedAt: now,
    };
  }

  const notify = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const cancel = () => {
    if (JSON.stringify(editor.state.layout) !== JSON.stringify(currentLayout) && !confirm('Hủy thay đổi chưa lưu?')) return;
    onExitBuilder();
  };
  const handleSave = useCallback((saveAs = false, versionLabel = '') => {
    let layout = editor.state.layout;
    if (saveAs) {
      const name=prompt('Tên Layout mới:', `${layout.name} (bản sao)`);
      if(!name?.trim())return;
      const now=new Date().toISOString();
      layout={...layout,id:newLayoutId(),name:name.trim(),version:1,status:'DRAFT',history:[],createdAt:now,updatedAt:now,publishedAt:undefined};
    }
    const error=validateLayout(layout);
    if(error){notify(error);return;}
    // Capability registry: block new mappings / children that the hosting component does not allow.
    const capabilityErrors=newCapabilityErrors(layout,liveSeats,layoutStorage.get(layout.id)??currentLayout??undefined);
    if(capabilityErrors.length){notify(`Không thể lưu: ${capabilityErrors[0].message}`);return;}
    try {
      let saved = layoutStorage.save(layout);
      commitBuilderMasters(saved);
      if(versionLabel)saved=layoutStorage.saveVersion(saved.id,versionLabel) ?? saved;
      editor.act({ type: 'SET_LAYOUT', layout: saved }, layout);
      editor.selectIds(editor.state.selectedIds.filter(id=>saved.objects.some(o=>o.id===id)));
      setCurrentLayout(saved);
      editor.markClean();
      onSaved?.(saved);
      notify(saveAs ? 'Đã lưu bản mới' : 'Đã lưu');
    } catch {notify('Không thể lưu Layout. Kiểm tra dung lượng lưu trữ trình duyệt và thử lại.');}
  }, [editor,onSaved]);

  // Keyboard shortcut handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        editor.undo(editor.state.layout);
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        editor.redo(editor.state.layout);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
        editor.copySelected(editor.state.layout.objects, editor.state.selectedIds);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'v') {
        editor.paste(editor.state.clipboard, editor.state.layout);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        editor.duplicateSelected(editor.state.layout.objects, editor.state.selectedIds, editor.state.layout);
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        editor.selectIds(editor.state.layout.objects.map(o => o.id));
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [editor, handleSave]);

  // Drop handler: add new object from library
  const handleDropObject = useCallback((typeId: string, x: number, y: number, w: number, h: number) => {
    const catalogItem = OBJECT_CATALOG.find(c => c.id === typeId);
    const maxZ = editor.state.layout.objects.reduce((mx, o) => Math.max(mx, o.zIndex), 0);
    // A machine may never be placed into the seating positions of a production table.
    if (componentClassOfType(typeId) === 'MACHINE') {
      const cx = x + w / 2, cy = y + h / 2;
      const table = editor.state.layout.objects.find(o => !o.hidden && componentClassOf(o) === 'PRODUCTION_WORKSTATION' && isComposite(o) && (() => { const b = compositeBounds(o, editor.state.layout.objects); return cx >= b.x && cx <= b.x + b.w && cy >= b.y && cy <= b.y + b.h; })());
      if (table) { notify('Không thể đặt máy vào bàn sản xuất: vị trí ngồi của bàn chỉ là Worker Seat. Đặt máy ra ngoài bàn hoặc vào Cụm máy.'); return; }
    }
    const navKind = NAV_KIND_BY_ID[typeId];
    if (navKind) {
      // Navigation is drawn under machines / furniture: just above floor zones, rooms and areas.
      const floorZ = editor.state.layout.objects.filter(o => o.config?.sourceKind === 'zone' || ['ROOM', 'AREA'].includes(String((o.config?.source as { type?: string })?.type))).reduce((mx, o) => Math.max(mx, o.zIndex), 0);
      editor.addObject({ id: `nav-user-${crypto.randomUUID()}`, typeId, x, y, w, h, rotation: 0, locked: false, hidden: false, layer: 'PHYSICAL',
        zIndex: floorZ + 0.7, config: { navigationVersion: 2, nav: defaultNavParams(navKind) } }, editor.state.layout);
      return;
    }
    if (typeId === MACHINE_GRID_TYPE) {
      // New grid: structure only, every Cell empty (no machine type required).
      editor.addObject(createMachineGridObject({ id: `grid-${crypto.randomUUID()}`, x, y, zIndex: maxZ + 1 }, { rows: 1, cols: 4 }), editor.state.layout);
      return;
    }
    const obj: CanvasObject = {
      id: newObjectId(),
      typeId,
      x, y, w, h,
      rotation: 0,
      locked: false,
      hidden: false,
      zIndex: maxZ + 1,
      layer: catalogItem?.layer ?? 'PHYSICAL',
      config:WORKSTATION_KIND_BY_ID[typeId]?{workstationVersion:2,workstationSeatIds:[]}:undefined,
    };
    if(compositeKind(obj)||specialWorkstationKind(obj)){
      try{editor.act({type:'REPLACE_LAYOUT',layout:createComposite(editor.state.layout,obj,liveSeats)},editor.state.layout);editor.selectIds([obj.id]);}
      catch(e){notify((e as Error).message);}
    }else editor.addObject(obj, editor.state.layout);
  }, [editor]);

  const handleDragStart = useCallback((typeId: string, defaultW: number, defaultH: number, e: React.DragEvent) => {
    e.dataTransfer.setData('application/x-factory-object', JSON.stringify({ typeId, defaultW, defaultH }));
    e.dataTransfer.effectAllowed = 'copy';
  }, []);

  const selectedObjects = editor.state.layout.objects.filter(o => editor.state.selectedIds.includes(o.id));
  const { canvasWidth, canvasHeight } = editor.state.layout;

  if (!currentLayout) {
    return (
      <>
        {showManager && (
          <LayoutManager
            sites={sites} buildings={buildings} floors={floors}
            onEdit={layout => { setCurrentLayout(layout); setShowManager(false); }}
            onClose={() => { setShowManager(false); onExitBuilder(); }}
          />
        )}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 bg-slate-50">
          <Layers className="w-16 h-16 text-slate-300" />
          <div className="text-slate-500 text-sm">Chọn hoặc tạo Layout để bắt đầu chỉnh sửa</div>
          <button
            type="button"
            onClick={() => setShowManager(true)}
            className="h-9 px-4 rounded bg-blue-600 text-white text-sm font-medium hover:bg-blue-700"
          >
            Mở Quản lý Layout
          </button>
        </div>
      </>
    );
  }

  const layout = editor.state.layout;
  /** Mapping edits pass the capability registry before they reach the draft (shown, never silently saved). */
  const guardedReplace = (next: LayoutDocument) => {
    const errors = newCapabilityErrors(next, liveSeats, layout);
    if (errors.length) { notify(`Mapping không hợp lệ: ${errors[0].message}`); return; }
    editor.act({ type: 'REPLACE_LAYOUT', layout: next }, layout);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-slate-50">
      {/* Editor Header */}
      <div className="bg-white border-b border-slate-200 px-3 py-1.5 flex items-center gap-2 shrink-0">
        {/* Back to Monitor */}
        <button type="button" onClick={cancel}
          className="flex items-center gap-1.5 h-7 px-2 rounded hover:bg-slate-100 text-xs text-slate-600">
          <Monitor className="w-3.5 h-3.5" /> Giám sát
        </button>

        <div className="w-px h-5 bg-slate-200" />

        {/* Layout manager */}
        <button type="button" onClick={() => setShowManager(true)}
          className="flex items-center gap-1.5 h-7 px-2 rounded border border-slate-200 hover:bg-slate-50 text-xs text-slate-700">
          <Layers className="w-3.5 h-3.5" /> Quản lý Layout · {layout.name}
          <span className="text-slate-400 text-[10px]">▾</span>
        </button>

        <button type="button" onClick={()=>{if(JSON.stringify(editor.state.layout)!==JSON.stringify(currentLayout)&&!confirm('Hủy thay đổi chưa lưu?'))return;setCurrentLayout({...createEmptyLayout(),id:newLayoutId(),name:'Layout mới'});}} className="h-7 px-2 rounded border border-slate-200 text-xs">Tạo Layout mới</button>
        {/* Dirty indicator */}
        {editor.state.isDirty && (
          <span className="text-[10px] text-amber-600 font-medium">● Chưa lưu</span>
        )}

        {saveNotice && (
          <span className="text-[10px] text-emerald-600 font-medium">{saveNotice}</span>
        )}

        <div className="flex-1" />

        {/* Edit tools */}
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => editor.undo(layout)} disabled={!editor.canUndo}
            title="Undo (Ctrl+Z)" className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30">
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => editor.redo(layout)} disabled={!editor.canRedo}
            title="Redo (Ctrl+Y)" className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30">
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-5 bg-slate-200 mx-0.5" />

          <button type="button" onClick={() => editor.copySelected(layout.objects, editor.state.selectedIds)}
            disabled={editor.state.selectedIds.length === 0}
            title="Copy (Ctrl+C)" className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30">
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => editor.paste(editor.state.clipboard, layout)}
            disabled={editor.state.clipboard.length === 0}
            title="Paste (Ctrl+V)" className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30">
            <Clipboard className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => editor.duplicateSelected(layout.objects, editor.state.selectedIds, layout)}
            disabled={editor.state.selectedIds.length === 0}
            title="Duplicate (Ctrl+D)" className="h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 text-slate-600 disabled:opacity-30">
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => editor.deleteSelected(layout)}
            disabled={editor.state.selectedIds.length === 0}
            title="Delete" className="h-7 w-7 flex items-center justify-center rounded hover:bg-red-50 text-red-500 disabled:opacity-30">
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          <div className="w-px h-5 bg-slate-200 mx-0.5" />

          <button type="button" onClick={() => setSnapToGrid(v => !v)}
            title="Snap to Grid"
            aria-pressed={snapToGrid}
            className={`h-7 px-2 flex items-center gap-1 rounded text-xs transition-colors ${
              snapToGrid ? 'bg-blue-50 border border-blue-300 text-blue-700' : 'hover:bg-slate-100 text-slate-600 border border-transparent'
            }`}>
            <Grid className="w-3.5 h-3.5" /> Grid
          </button>

          {layout.reference && (
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setShowReference(v => !v)}
                title={`Bản vẽ gốc: ${layout.reference.source}`}
                aria-pressed={showReference}
                className={`h-7 px-2 rounded text-xs whitespace-nowrap transition-colors ${
                  showReference ? 'bg-amber-50 border border-amber-300 text-amber-800' : 'hover:bg-slate-100 text-slate-600 border border-transparent'
                }`}>
                Bản vẽ gốc
              </button>
              {showReference && (
                <input type="range" min={0.1} max={0.9} step={0.05} value={referenceOpacity}
                  aria-label="Độ mờ bản vẽ gốc"
                  onChange={e => setReferenceOpacity(Number(e.target.value))}
                  className="w-16 accent-amber-600" />
              )}
            </div>
          )}

          <div className="w-px h-5 bg-slate-200 mx-0.5" />

          <button type="button" onClick={() => handleSave()}
            className="flex items-center gap-1.5 h-7 px-3 rounded bg-slate-900 hover:bg-slate-700 text-white text-xs font-medium">
            <Save className="w-3.5 h-3.5" /> Lưu
          </button>

          <button type="button" onClick={()=>handleSave(true)} className="h-7 px-2 rounded border border-slate-200 text-xs">Lưu thành bản mới</button>
          <button type="button" onClick={cancel} className="h-7 px-2 rounded border border-slate-200 text-xs">Hủy</button>
          <button type="button"
            onClick={() => {
              const label = prompt('Nhãn version (ví dụ: Trước khi sắp xếp lại):', `Autosave ${new Date().toLocaleTimeString('vi-VN')}`);
              if (label) handleSave(false, label);
            }}
            className="flex items-center gap-1.5 h-7 px-2 rounded border border-slate-200 hover:bg-slate-50 text-xs text-slate-700">
            <Maximize2 className="w-3.5 h-3.5" /> Save Draft
          </button>
        </div>
      </div>

      {/* Main editor workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left: Object Library */}
        <ObjectLibraryPanel onDragStart={handleDragStart} />

        {/* Center: Canvas */}
        <CanvasEditor
          canvasWidth={canvasWidth}
          canvasHeight={canvasHeight}
          objects={layout.objects}
          seats={[...liveSeats,...(layout.mockMasterData?.seats??[])]}
          selectedIds={editor.state.selectedIds}
          snapToGrid={snapToGrid}
          onSelect={ids => editor.selectIds(ids)}
          onUpdateObjects={updates => editor.updateObjects(updates, layout)}
          onBeginInteraction={() => editor.beginInteraction(layout)}
          onEndInteraction={editor.endInteraction}
          onDelete={() => editor.deleteSelected(layout)}
          onDropObject={handleDropObject}
          reference={layout.reference}
          showReference={showReference}
          referenceOpacity={referenceOpacity}
          gridCellSelection={gridSel}
          onSelectGridCells={(gridId, cellIds) => setGridSel({ gridId, cellIds })}
          onDropOnGridCell={dropOnGridCell}
          onCommitMove={commitMove}
        />

        {/* Right: Properties + Business tabs */}
        <div className="w-56 shrink-0 bg-white border-l border-slate-200 flex flex-col overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-slate-200 shrink-0">
            {(['PROPERTIES', 'BUSINESS'] as RightTab[]).map(tab => (
              <button key={tab} type="button" onClick={() => setRightTab(tab)}
                className={`flex-1 flex items-center justify-center gap-1 py-2 text-[10px] font-medium transition-colors ${
                  rightTab === tab ? 'border-b-2 border-blue-500 text-blue-700 bg-blue-50/40' : 'text-slate-500 hover:text-slate-700'
                }`}>
                {tab === 'PROPERTIES' ? <><Layers className="w-3 h-3" /> Thuộc tính</> : <><Link className="w-3 h-3" /> Mapping</>}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-y-auto mes-scroll">
            {rightTab === 'PROPERTIES' ? (
              <><PropertiesPanel
                selected={selectedObjects}
                onUpdate={updates => editor.updateObjects(updates, layout)}
              />
              {selectedObjects.length === 1 && workstationKindOf(selectedObjects[0]) && (
                <WorkstationConfigPanel key={`ws-${selectedObjects[0].id}`} object={selectedObjects[0]} layout={layout}
                  workcenters={workcenters} units={units} lines={lines} liveSeats={liveSeats}
                  onReplace={next => editor.act({type:'REPLACE_LAYOUT',layout:next},layout)}
                  onEditSeat={id=>editor.selectIds([id])}
                  onUpdate={patch => editor.updateObjects([{ ...patch, id: selectedObjects[0].id }], layout)} />
              )}
              {selectedObjects.length === 1 && isNavObject(selectedObjects[0]) && (
                <NavigationProperties key={`nav-${selectedObjects[0].id}`} object={selectedObjects[0]} layout={layout}
                  onUpdate={patch => editor.updateObjects([{ ...patch, id: selectedObjects[0].id }], layout)}
                  onReplace={next => editor.act({ type: 'REPLACE_LAYOUT', layout: next }, layout)} />
              )}
              {selectedObjects.length === 1 && isMachineGrid(selectedObjects[0]) && (
                <MachineGridProperties key={`grid-${selectedObjects[0].id}`} object={selectedObjects[0]} layout={layout} liveSeats={liveSeats}
                  workcenters={workcenters} units={units} lines={lines}
                  selectedCells={gridSel?.gridId === selectedObjects[0].id ? gridSel.cellIds : []}
                  onSelectCells={cellIds => setGridSel({ gridId: selectedObjects[0].id, cellIds })}
                  onReplace={next => editor.act({ type: 'REPLACE_LAYOUT', layout: next }, layout)} />
              )}
              {selectedObjects.length === 1 && selectedObjects[0].clusterId && (
                <MachineGridChildPanel key={`gridchild-${selectedObjects[0].id}`} object={selectedObjects[0]} layout={layout} liveSeats={liveSeats}
                  onReplace={next => editor.act({ type: 'REPLACE_LAYOUT', layout: next }, layout)} onSelectGrid={id => editor.selectIds([id])} />
              )}
              {selectedObjects.length===1&&specialWorkstationKind(selectedObjects[0])&&<SpecialWorkstationProperties object={selectedObjects[0]} onChange={object=>editor.act({type:'REPLACE_LAYOUT',layout:{...layout,objects:layout.objects.map(o=>o.id===object.id?object:o)}},layout)}/>}
              {selectedObjects.length===1&&machineObjectType(selectedObjects[0])&&<MachineOperatorProperties object={selectedObjects[0]} onChange={patch=>editor.updateObjects([{...patch,id:selectedObjects[0].id}],layout)}/>}
              {selectedObjects.length === 1 && (
                <details className="border-t border-slate-100" key={selectedObjects[0].id} data-testid="mapping-collapsible">
                  <summary className="px-3 py-2 cursor-pointer text-[10px] font-semibold text-slate-700 uppercase tracking-wide">Mapping nghiệp vụ</summary>
                  <BusinessPanel selected={selectedObjects} layout={layout} workcenters={workcenters} units={units} lines={lines} seats={liveSeats}
                    onReplace={guardedReplace} />
                </details>
              )}</>
            ) : (
              <BusinessPanel selected={selectedObjects} layout={layout} workcenters={workcenters} units={units} lines={lines} seats={liveSeats}
                onReplace={guardedReplace} />
            )}
          </div>

          {/* Footer info */}
          <div className="px-3 py-2 border-t border-slate-100 text-[9px] text-slate-400 shrink-0">
            {layout.objects.length} objects · {layout.wcMappings.length} WC mapped · {canvasWidth}×{canvasHeight}
            {Boolean(layout.workstationMigration?.unresolved.length)&&<details className="text-amber-700 mt-1" data-testid="migration-unresolved"><summary className="cursor-pointer">{layout.workstationMigration!.unresolved.length} Seat chưa xác định Parent</summary>
              {layout.workstationMigration!.unresolved.map(x=><button key={x.seatId} type="button" className="block text-left py-1" onClick={()=>{const o=layout.objects.find(o=>o.businessRef?.type==='SEAT'&&o.businessRef.id===x.seatId);if(o)editor.selectIds([o.id]);}}>{x.seatId} · {x.reason}</button>)}
            </details>}
          </div>
        </div>
      </div>

      {/* Layout Manager modal */}
      {showManager && (
        <LayoutManager
          sites={sites} buildings={buildings} floors={floors}
          onEdit={newLayout => {
            if (editor.state.isDirty && !confirm('Có thay đổi chưa lưu. Bỏ qua và mở layout mới?')) return;
            setCurrentLayout(newLayout);
            setShowManager(false);
          }}
          onClose={() => setShowManager(false)}
        />
      )}

      {/* Keyboard shortcut hints */}
      {showInfo && (
        <div className="fixed bottom-4 right-4 bg-slate-900 text-white text-[10px] rounded-lg p-4 shadow-2xl z-50 space-y-1 w-56">
          <div className="font-semibold mb-2 text-xs">Phím tắt</div>
          {[
            ['Del', 'Xóa selected'], ['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'],
            ['Ctrl+C', 'Copy'], ['Ctrl+V', 'Paste'], ['Ctrl+D', 'Duplicate'],
            ['Ctrl+A', 'Select All'], ['Ctrl+S', 'Save'],
            ['F', 'Fit View'], ['Alt+drag', 'Pan'], ['Scroll', 'Zoom'],
            ['Arrow', 'Nudge 1px'], ['Shift+Arrow', 'Nudge 10px'], ['Esc', 'Deselect'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3">
              <span className="font-mono text-slate-300">{k}</span><span className="text-slate-400">{v}</span>
            </div>
          ))}
          <button type="button" onClick={() => setShowInfo(false)} className="mt-2 text-slate-400 hover:text-white w-full text-center">Đóng</button>
        </div>
      )}

      <button type="button" onClick={() => setShowInfo(v => !v)}
        className="fixed bottom-4 right-4 w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg hover:bg-slate-700 z-40">
        <Info className="w-4 h-4" />
      </button>
    </div>
  );
};
