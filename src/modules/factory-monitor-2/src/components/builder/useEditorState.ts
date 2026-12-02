/** Editor state with undo/redo history. */
import { useCallback, useReducer, useRef } from 'react';
import { CanvasObject, EditorAction, EditorState, LayoutDocument, WcMapping, newObjectId } from './builderTypes';
import { detachedWorkstationConfig, pruneWorkstationLinks, seatOccupied, transformWorkstationSeats, workstationSeatIds } from '../../utils/functionalWorkstations';
import type { Seat } from '../../types/mes';
import { updateCompositeGeometry } from '../../utils/compositeWorkstations';
import { isComposite } from '../../utils/workstationRegistry';
import { duplicateComposites } from '../../data/compositeWorkstationData';
import { specialOccupied } from '../../utils/specialWorkstations';
import { applyGridUpdates, clearCells, duplicateMachineGrid, gridDeleteError, isMachineGrid } from '../../utils/machineGrid';
import {projectOperatorChanges,detachedMachineConfig} from '../../utils/machineComponent';

const MAX_UNDO = 50;

function applyAction(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'SET_LAYOUT':
      return { ...state, layout: action.layout, selectedIds: [], isDirty: false };

    case 'REPLACE_LAYOUT':
      return {...state,layout:action.layout,isDirty:true};

    case 'ADD_OBJECT': {
      const objects = [...state.layout.objects, action.object];
      return {
        ...state,
        layout: { ...state.layout, objects },
        selectedIds: [action.object.id],
        isDirty: true,
      };
    }

    case 'UPDATE_OBJECTS': {
      const updateMap = new Map(action.updates.map(u => [u.id, u]));
      const objects = state.layout.objects.map(o => {
        const upd = updateMap.get(o.id);
        return upd ? { ...o, ...upd } : o;
      });
      const next=updateCompositeGeometry(state.layout,action.updates);
      // Machine Grid Parents re-project their machine Children (move / resize / rotate).
      return { ...state, layout: projectOperatorChanges(state.layout,applyGridUpdates(state.layout, transformWorkstationSeats(state.layout, next), action.updates)), isDirty: true };
    }

    case 'DELETE_SELECTED': {
      const selSet = new Set(state.selectedIds);
      state.layout.objects.filter(o=>o.parentId&&selSet.has(o.parentId)).forEach(o=>selSet.add(o.id));
      state.layout.objects.filter(o=>o.clusterId&&selSet.has(o.clusterId)).forEach(o=>selSet.add(o.id));
      const objects = pruneWorkstationLinks(state.layout.objects.filter(o => !selSet.has(o.id) || o.locked));
      return { ...state, layout: { ...state.layout, objects, wcMappings:state.layout.wcMappings.filter(m=>objects.some(o=>o.id===m.objectId)) }, selectedIds: [], isDirty: true };
    }

    case 'SELECT':
      return { ...state, selectedIds: action.ids };

    case 'DESELECT_ALL':
      return { ...state, selectedIds: [] };

    case 'SET_CLIPBOARD':
      return { ...state, clipboard: action.objects };

    case 'SET_WC_MAPPING': {
      const existing = state.layout.wcMappings.filter(m => m.wcId !== action.mapping.wcId && m.objectId !== action.mapping.objectId);
      return { ...state, layout: { ...state.layout, wcMappings: [...existing, action.mapping] }, isDirty: true };
    }

    case 'REMOVE_WC_MAPPING': {
      const wcMappings = state.layout.wcMappings.filter(m => m.wcId !== action.wcId);
      return { ...state, layout: { ...state.layout, wcMappings }, isDirty: true };
    }

    case 'MARK_CLEAN':
      return { ...state, isDirty: false };

    default:
      return state;
  }
}

export function useEditorState(initialLayout: LayoutDocument, liveSeats: Seat[] = []) {
  const [state, dispatch] = useReducer(
    (s: EditorState, a: EditorAction) => applyAction(s, a),
    {
      layout: initialLayout,
      selectedIds: [],
      clipboard: [],
      isDirty: false,
    }
  );

  // Undo/Redo stacks (store layout snapshots)
  const pastRef = useRef<LayoutDocument[]>([]);
  const futureRef = useRef<LayoutDocument[]>([]);
  const transactionRef = useRef(false);

  const pushHistory = useCallback((prevLayout: LayoutDocument) => {
    pastRef.current = [...pastRef.current.slice(-MAX_UNDO), prevLayout];
    futureRef.current = [];
  }, []);

  // Wrapped dispatch that pushes history for mutating actions
  const act = useCallback((action: EditorAction, currentLayout: LayoutDocument) => {
    const mutating: EditorAction['type'][] = ['REPLACE_LAYOUT', 'ADD_OBJECT', 'UPDATE_OBJECTS', 'DELETE_SELECTED', 'SET_WC_MAPPING', 'REMOVE_WC_MAPPING'];
    if (action.type === 'SET_LAYOUT') {pastRef.current=[];futureRef.current=[];transactionRef.current=false;}
    if (mutating.includes(action.type) && !transactionRef.current) {
      pushHistory(currentLayout);
    }
    dispatch(action);
  }, [pushHistory]);

  const undo = useCallback((currentLayout: LayoutDocument) => {
    const prev = pastRef.current[pastRef.current.length - 1];
    if (!prev) return;
    pastRef.current = pastRef.current.slice(0, -1);
    futureRef.current = [currentLayout, ...futureRef.current.slice(0, MAX_UNDO - 1)];
    dispatch({ type: 'REPLACE_LAYOUT', layout: prev });
  }, []);

  const redo = useCallback((currentLayout: LayoutDocument) => {
    const next = futureRef.current[0];
    if (!next) return;
    futureRef.current = futureRef.current.slice(1);
    pastRef.current = [...pastRef.current.slice(-MAX_UNDO), currentLayout];
    dispatch({ type: 'REPLACE_LAYOUT', layout: next });
  }, []);

  const canUndo = pastRef.current.length > 0;
  const canRedo = futureRef.current.length > 0;

  // High-level operations
  const addObject = useCallback((obj: CanvasObject, layout: LayoutDocument) => {
    act({ type: 'ADD_OBJECT', object: obj }, layout);
  }, [act]);

  const updateObjects = useCallback((updates: (Partial<CanvasObject> & { id: string })[], layout: LayoutDocument) => {
    act({ type: 'UPDATE_OBJECTS', updates }, layout);
  }, [act]);

  const deleteSelected = useCallback((layout: LayoutDocument) => {
    const selected = layout.objects.filter(o => state.selectedIds.includes(o.id));
    const gridError=gridDeleteError(layout,state.selectedIds,liveSeats);
    if(gridError){alert(gridError);return;}
    // Machine Grid children selected without their Parent: clear their Cells (structure is kept).
    const orphans=selected.filter(o=>o.clusterId&&!state.selectedIds.includes(o.clusterId));
    if(orphans.length&&orphans.length===selected.length){
      let next=layout;
      for(const gridId of new Set(orphans.map(o=>o.clusterId!)))next=clearCells(next,gridId,orphans.filter(o=>o.clusterId===gridId).map(o=>o.cellId!),liveSeats);
      act({type:'REPLACE_LAYOUT',layout:next},layout);dispatch({type:'SELECT',ids:[]});return;
    }
    if(selected.some(specialOccupied)){alert('Không thể xóa vị trí đang có người phụ trách hoặc Bag demo. Gỡ người / lấy Bag trước.');return;}
    if(selected.some(o=>isComposite(o)&&(o.locked||layout.objects.some(c=>c.parentId===o.id&&c.locked)))){alert('Mở khóa Workstation và các Seat con trước khi xóa cả cụm.');return;}
    if(selected.some(o=>o.parentId&&!state.selectedIds.includes(o.parentId))){alert('Đổi Seat Count tại Parent để giảm Seat. Double-click chỉ chỉnh vị trí Seat con.');return;}
    const ids = new Set(selected.flatMap(o => [...workstationSeatIds(o), ...(o.businessRef?.type === 'SEAT' ? [o.businessRef.id] : [])]));
    const wcIds=new Set(selected.filter(o=>o.businessRef?.type==='WC').map(o=>o.businessRef!.id));
    liveSeats.filter(s=>wcIds.has(s.wcId)).forEach(s=>ids.add(s.id));
    if (liveSeats.some(s => ids.has(s.id) && seatOccupied(s))) {
      alert('Không thể xóa bàn / Seat đang có nhân viên, máy hoặc Bag. Gỡ nguồn lực và chuyển Bag trước.'); return;
    }
    // Furniture removal preserves independent empty Seats for remapping. It never deletes master/runtime entities.
    act({ type: 'DELETE_SELECTED' }, layout);
  }, [act, state.selectedIds, liveSeats]);

  const selectIds = useCallback((ids: string[]) => {
    dispatch({ type: 'SELECT', ids });
  }, []);

  const deselectAll = useCallback(() => {
    dispatch({ type: 'DESELECT_ALL' });
  }, []);

  const copySelected = useCallback((objects: CanvasObject[], selectedIds: string[]) => {
    const sel = objects.filter(o => selectedIds.includes(o.id)||o.parentId&&selectedIds.includes(o.parentId)||o.clusterId&&selectedIds.includes(o.clusterId));
    dispatch({ type: 'SET_CLIPBOARD', objects: sel });
  }, []);

  /** Machine Grids: new Parent / Cell / Child ids, structure and machine types only (no runtime). */
  const duplicateGrids = (layout: LayoutDocument, source: CanvasObject[]) => {
    const grids = source.filter(isMachineGrid);
    if (!grids.length) return null;
    const missing = source.filter(o => !layout.objects.some(x => x.id === o.id));
    let next: LayoutDocument = { ...layout, objects: [...layout.objects, ...missing] };
    const ids: string[] = [];
    for (const g of grids) { const r = duplicateMachineGrid(next, g.id); next = r.layout; ids.push(r.id); }
    const temp = new Set(missing.map(o => o.id));
    next = { ...next, objects: next.objects.filter(o => !temp.has(o.id)) };
    const rest = source.filter(o => !isMachineGrid(o) && !o.clusterId && !o.parentId && !isComposite(o));
    const maxZ = Math.max(0, ...next.objects.map(o => o.zIndex));
    const others = rest.map((o, i) => ({ ...o, id: newObjectId(), businessRef: undefined, config: detachedMachineConfig(o,detachedWorkstationConfig(o)), x: o.x + 24, y: o.y + 24, zIndex: maxZ + i + 1 }));
    return { layout: { ...next, objects: [...next.objects, ...others] }, ids: [...ids, ...others.map(o => o.id)] };
  };

  const paste = useCallback((clipboard: CanvasObject[], layout: LayoutDocument) => {
    if (clipboard.length === 0) return;
    if (clipboard.some(o => o.clusterId) && !clipboard.some(isMachineGrid)) { alert('Chọn cụm máy để sao chép cả cụm (máy con dùng ID mới, không sao chép nguồn lực).'); return; }
    const grid = !clipboard.some(isComposite) ? duplicateGrids(layout, clipboard) : null;
    if (grid) { act({ type: 'REPLACE_LAYOUT', layout: grid.layout }, layout); dispatch({ type: 'SELECT', ids: grid.ids }); return; }
    if(clipboard.some(o=>o.parentId)&&!clipboard.some(isComposite)){alert('Chọn Parent để sao chép cả cụm và tạo Seat ID mới.');return;}
    const composites=clipboard.filter(isComposite);
    if(composites.length){
      const result=duplicateComposites(layout,composites,liveSeats,clipboard);
      const others=clipboard.filter(o=>!isComposite(o)&&!o.parentId).map((o,i)=>({...o,id:newObjectId(),businessRef:undefined,config:detachedMachineConfig(o,detachedWorkstationConfig(o)),x:o.x+24,y:o.y+24,zIndex:Math.max(...result.layout.objects.map(x=>x.zIndex))+i+1}));
      result.layout={...result.layout,objects:[...result.layout.objects,...others]};result.selectedIds.push(...others.map(o=>o.id));
      act({type:'REPLACE_LAYOUT',layout:result.layout},layout);dispatch({type:'SELECT',ids:result.selectedIds});return;
    }
    const now = Date.now();
    const newObjects = clipboard.map((o, i) => ({
      ...o,
      businessRef: undefined,
      config: detachedMachineConfig(o,detachedWorkstationConfig(o)),
      id: newObjectId(),
      x: o.x + 20,
      y: o.y + 20,
      zIndex: (layout.objects.reduce((mx, obj) => Math.max(mx, obj.zIndex), 0)) + i + 1,
    }));
    act({type:'REPLACE_LAYOUT',layout:{...layout,objects:[...layout.objects,...newObjects]}},layout);
    dispatch({ type: 'SELECT', ids: newObjects.map(o => o.id) });
  }, [act,liveSeats]);

  const duplicateSelected = useCallback((objects: CanvasObject[], selectedIds: string[], layout: LayoutDocument) => {
    const sel = objects.filter(o => selectedIds.includes(o.id));
    if (sel.some(o => o.clusterId) && !sel.some(isMachineGrid)) { alert('Chọn cụm máy để nhân bản (máy con dùng ID mới, không sao chép nguồn lực).'); return; }
    const grid = !sel.some(isComposite) ? duplicateGrids(layout, sel.filter(o => !o.clusterId)) : null;
    if (grid) { act({ type: 'REPLACE_LAYOUT', layout: grid.layout }, layout); dispatch({ type: 'SELECT', ids: grid.ids }); return; }
    if(sel.some(o=>o.parentId)&&!sel.some(isComposite)){alert('Chọn Parent để duplicate cả cụm với Seat ID mới.');return;}
    if(sel.some(isComposite)){
      const result=duplicateComposites(layout,sel,liveSeats);
      const others=sel.filter(o=>!isComposite(o)&&!o.parentId).map((o,i)=>({...o,id:newObjectId(),businessRef:undefined,config:detachedMachineConfig(o,detachedWorkstationConfig(o)),x:o.x+24,y:o.y+24,zIndex:Math.max(...result.layout.objects.map(x=>x.zIndex))+i+1}));
      result.layout={...result.layout,objects:[...result.layout.objects,...others]};result.selectedIds.push(...others.map(o=>o.id));
      act({type:'REPLACE_LAYOUT',layout:result.layout},layout);dispatch({type:'SELECT',ids:result.selectedIds});return;
    }
    const maxZ = layout.objects.reduce((mx, o) => Math.max(mx, o.zIndex), 0);
    const newObjects = sel.map((o, i) => ({
      ...o,
      businessRef: undefined,
      config: detachedMachineConfig(o,detachedWorkstationConfig(o)),
      id: newObjectId(),
      x: o.x + 20,
      y: o.y + 20,
      zIndex: maxZ + i + 1,
    }));
    act({type:'REPLACE_LAYOUT',layout:{...layout,objects:[...layout.objects,...newObjects]}},layout);
    dispatch({ type: 'SELECT', ids: newObjects.map(o => o.id) });
  }, [act,liveSeats]);

  const setWcMapping = useCallback((mapping: WcMapping, layout: LayoutDocument) => {
    act({ type: 'SET_WC_MAPPING', mapping }, layout);
  }, [act]);

  const removeWcMapping = useCallback((wcId: string, layout: LayoutDocument) => {
    act({ type: 'REMOVE_WC_MAPPING', wcId }, layout);
  }, [act]);

  const markClean = useCallback(() => {
    dispatch({ type: 'MARK_CLEAN' });
  }, []);

  return {
    state,
    beginInteraction: (layout:LayoutDocument) => {if(!transactionRef.current){pushHistory(layout);transactionRef.current=true;}},
    endInteraction: () => {transactionRef.current=false;},
    dispatch,
    act,
    undo,
    redo,
    canUndo,
    canRedo,
    addObject,
    updateObjects,
    deleteSelected,
    selectIds,
    deselectAll,
    copySelected,
    paste,
    duplicateSelected,
    setWcMapping,
    removeWcMapping,
    markClean,
  };
}
