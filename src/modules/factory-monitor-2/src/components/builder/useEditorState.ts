/** Editor state with undo/redo history. */
import { useCallback, useReducer, useRef } from 'react';
import { CanvasObject, EditorAction, EditorState, LayoutDocument, WcMapping, newObjectId } from './builderTypes';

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
      return { ...state, layout: { ...state.layout, objects }, isDirty: true };
    }

    case 'DELETE_SELECTED': {
      const selSet = new Set(state.selectedIds);
      const objects = state.layout.objects.filter(o => !selSet.has(o.id) || o.locked);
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

export function useEditorState(initialLayout: LayoutDocument) {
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
    act({ type: 'DELETE_SELECTED' }, layout);
  }, [act]);

  const selectIds = useCallback((ids: string[]) => {
    dispatch({ type: 'SELECT', ids });
  }, []);

  const deselectAll = useCallback(() => {
    dispatch({ type: 'DESELECT_ALL' });
  }, []);

  const copySelected = useCallback((objects: CanvasObject[], selectedIds: string[]) => {
    const sel = objects.filter(o => selectedIds.includes(o.id));
    dispatch({ type: 'SET_CLIPBOARD', objects: sel });
  }, []);

  const paste = useCallback((clipboard: CanvasObject[], layout: LayoutDocument) => {
    if (clipboard.length === 0) return;
    const now = Date.now();
    const newObjects = clipboard.map((o, i) => ({
      ...o,
      businessRef: undefined,
      config: {...o.config, mockWcId: undefined, source: o.config?.source ? {...o.config.source as object,wcId:'',seatId:undefined} : undefined},
      id: newObjectId(),
      x: o.x + 20,
      y: o.y + 20,
      zIndex: (layout.objects.reduce((mx, obj) => Math.max(mx, obj.zIndex), 0)) + i + 1,
    }));
    act({type:'REPLACE_LAYOUT',layout:{...layout,objects:[...layout.objects,...newObjects]}},layout);
    dispatch({ type: 'SELECT', ids: newObjects.map(o => o.id) });
  }, [act]);

  const duplicateSelected = useCallback((objects: CanvasObject[], selectedIds: string[], layout: LayoutDocument) => {
    const sel = objects.filter(o => selectedIds.includes(o.id));
    const maxZ = layout.objects.reduce((mx, o) => Math.max(mx, o.zIndex), 0);
    const newObjects = sel.map((o, i) => ({
      ...o,
      businessRef: undefined,
      config: {...o.config, mockWcId: undefined, source: o.config?.source ? {...o.config.source as object,wcId:'',seatId:undefined} : undefined},
      id: newObjectId(),
      x: o.x + 20,
      y: o.y + 20,
      zIndex: maxZ + i + 1,
    }));
    act({type:'REPLACE_LAYOUT',layout:{...layout,objects:[...layout.objects,...newObjects]}},layout);
    dispatch({ type: 'SELECT', ids: newObjects.map(o => o.id) });
  }, [act]);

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
