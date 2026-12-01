import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CanvasObject, ResizeHandle, ViewState, newObjectId } from './builderTypes';
import { renderObjectSVG } from './objectRenderer';
import { OBJECT_CATALOG } from '../object-library';

const MIN_ZOOM = 0.2;
const MAX_ZOOM = 4.0;
const GRID_SIZE = 8;
const MIN_OBJ_SIZE = 16;

type InteractionMode =
  | { kind: 'idle' }
  | { kind: 'panning'; sx: number; sy: number; spx: number; spy: number }
  | { kind: 'moving'; sx: number; sy: number; snapshots: { id: string; ox: number; oy: number }[] }
  | { kind: 'resizing'; handle: ResizeHandle; objId: string; sx: number; sy: number; snapshot: CanvasObject }
  | { kind: 'box'; sx: number; sy: number; cx: number; cy: number }
  | { kind: 'rotating'; objId: string; cx: number; cy: number };

interface Props {
  canvasWidth: number;
  canvasHeight: number;
  objects: CanvasObject[];
  selectedIds: string[];
  snapToGrid: boolean;
  onSelect: (ids: string[]) => void;
  onUpdateObjects: (updates: (Partial<CanvasObject> & { id: string })[]) => void;
  onBeginInteraction?: () => void;
  onEndInteraction?: () => void;
  onDelete: () => void;
  onDropObject: (typeId: string, x: number, y: number, w: number, h: number) => void;
  /** Optional source drawing (PDF render) shown under the objects for checking. */
  reference?: { src: string; x: number; y: number; w: number; h: number; source: string };
  showReference?: boolean;
  referenceOpacity?: number;
}

function snap(v: number, grid: number, enabled: boolean) {
  return enabled ? Math.round(v / grid) * grid : Math.round(v);
}

function resizeCursor(handle: ResizeHandle): string {
  const map: Record<ResizeHandle, string> = {
    n: 'ns-resize', s: 'ns-resize',
    e: 'ew-resize', w: 'ew-resize',
    nw: 'nwse-resize', se: 'nwse-resize',
    ne: 'nesw-resize', sw: 'nesw-resize',
  };
  return map[handle];
}

function getHandlePositions(obj: CanvasObject, zoom: number, panX: number, panY: number) {
  const sx = obj.x * zoom + panX;
  const sy = obj.y * zoom + panY;
  const sw = obj.w * zoom;
  const sh = obj.h * zoom;
  const hs = 7;
  return {
    nw: { x: sx - hs, y: sy - hs, handle: 'nw' as ResizeHandle },
    n:  { x: sx + sw / 2 - hs, y: sy - hs, handle: 'n' as ResizeHandle },
    ne: { x: sx + sw - hs, y: sy - hs, handle: 'ne' as ResizeHandle },
    e:  { x: sx + sw - hs, y: sy + sh / 2 - hs, handle: 'e' as ResizeHandle },
    se: { x: sx + sw - hs, y: sy + sh - hs, handle: 'se' as ResizeHandle },
    s:  { x: sx + sw / 2 - hs, y: sy + sh - hs, handle: 's' as ResizeHandle },
    sw: { x: sx - hs, y: sy + sh - hs, handle: 'sw' as ResizeHandle },
    w:  { x: sx - hs, y: sy + sh / 2 - hs, handle: 'w' as ResizeHandle },
  };
}

export const CanvasEditor: React.FC<Props> = ({
  canvasWidth, canvasHeight, objects, selectedIds,
  snapToGrid, onSelect, onUpdateObjects, onDelete, onDropObject, onBeginInteraction, onEndInteraction,
  reference, showReference = false, referenceOpacity = 0.45,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewState>({ zoom: 1, panX: 20, panY: 20 });
  const viewRef = useRef(view);
  viewRef.current = view;
  const interRef = useRef<InteractionMode>({ kind: 'idle' });
  const [boxSel, setBoxSel] = useState<{ sx: number; sy: number; cx: number; cy: number } | null>(null);

  // Sync view ref
  useEffect(() => { viewRef.current = view; }, [view]);

  // ── Wheel zoom ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const handler = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { zoom, panX, panY } = viewRef.current;
      const delta = e.deltaY < 0 ? 1.1 : 0.9;
      const nz = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom * delta));
      setView({ zoom: nz, panX: mx - (mx - panX) * (nz / zoom), panY: my - (my - panY) * (nz / zoom) });
    };
    el.addEventListener('wheel', handler, { passive: false });
    return () => el.removeEventListener('wheel', handler);
  }, []);

  // ── Keyboard ────────────────────────────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable=true]')) return;
      if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); onDelete(); }
      if (e.key === 'Escape') onSelect([]);
      if (e.key === 'f' || e.key === 'F') fitView();
      if (e.key === 'ArrowLeft') nudge(-1, 0, e.shiftKey);
      if (e.key === 'ArrowRight') nudge(1, 0, e.shiftKey);
      if (e.key === 'ArrowUp') nudge(0, -1, e.shiftKey);
      if (e.key === 'ArrowDown') nudge(0, 1, e.shiftKey);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [selectedIds, objects, onDelete, onSelect]);

  const nudge = (dx: number, dy: number, big: boolean) => {
    if (selectedIds.length === 0) return;
    const d = big ? 10 : 1;
    onUpdateObjects(selectedIds.map(id => ({ id, x: (objects.find(o => o.id === id)?.x ?? 0) + dx * d, y: (objects.find(o => o.id === id)?.y ?? 0) + dy * d })));
  };

  const fitView = () => {
    const el = containerRef.current;
    if (!el || objects.length === 0) {
      setView({ zoom: 1, panX: 20, panY: 20 });
      return;
    }
    const { width, height } = el.getBoundingClientRect();
    const pad = 40;
    const nz = Math.min((width - pad * 2) / canvasWidth, (height - pad * 2) / canvasHeight, 2);
    const z = Math.max(MIN_ZOOM, nz);
    setView({ zoom: z, panX: (width - canvasWidth * z) / 2, panY: (height - canvasHeight * z) / 2 });
  };

  // Open an existing layout fitted to the viewport (large digitised floors exceed the screen at 100%).
  const didInitialFit = useRef(false);
  useEffect(() => {
    if (didInitialFit.current || objects.length === 0) return;
    didInitialFit.current = true;
    const id = requestAnimationFrame(() => fitView());
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [objects.length]);

  // ── Coordinate helpers ──────────────────────────────────────────────────────
  const toCanvas = (clientX: number, clientY: number): { x: number; y: number } => {
    const rect = containerRef.current!.getBoundingClientRect();
    const { zoom, panX, panY } = viewRef.current;
    return { x: (clientX - rect.left - panX) / zoom, y: (clientY - rect.top - panY) / zoom };
  };

  // ── Pointer events ──────────────────────────────────────────────────────────
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>, objId?: string, resizeHandle?: ResizeHandle) => {
    if (e.button !== 0) return;
    e.preventDefault();
    (e.target as HTMLDivElement).setPointerCapture(e.pointerId);
    const { zoom, panX, panY } = viewRef.current;

    if (resizeHandle && objId) {
      const obj = objects.find(o => o.id === objId);
      if (!obj || obj.locked) return;
      onBeginInteraction?.();
      interRef.current = { kind: 'resizing', handle: resizeHandle, objId, sx: e.clientX, sy: e.clientY, snapshot: { ...obj } };
      return;
    }

    if (objId) {
      const obj = objects.find(o => o.id === objId);
      if (obj?.locked) return;
      if (!selectedIds.includes(objId)) {
        onSelect(e.shiftKey ? [...selectedIds, objId] : [objId]);
      } else if (e.shiftKey) {
        onSelect(selectedIds.filter(id => id !== objId));
        return;
      }
      const idsToMove = e.shiftKey ? selectedIds : (selectedIds.includes(objId) ? selectedIds : [objId]);
      onBeginInteraction?.();
      interRef.current = {
        kind: 'moving',
        sx: e.clientX, sy: e.clientY,
        snapshots: objects.filter(o => idsToMove.includes(o.id)).map(o => ({ id: o.id, ox: o.x, oy: o.y })),
      };
      return;
    }

    // Background: pan or box select
    if (e.altKey || e.ctrlKey || e.metaKey) {
      interRef.current = { kind: 'panning', sx: e.clientX, sy: e.clientY, spx: panX, spy: panY };
    } else {
      const cp = toCanvas(e.clientX, e.clientY);
      interRef.current = { kind: 'box', sx: cp.x, sy: cp.y, cx: cp.x, cy: cp.y };
      if (!e.shiftKey) onSelect([]);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const mode = interRef.current;
    const { zoom, panX, panY } = viewRef.current;

    if (mode.kind === 'panning') {
      setView(v => ({ ...v, panX: mode.spx + (e.clientX - mode.sx), panY: mode.spy + (e.clientY - mode.sy) }));
      return;
    }

    if (mode.kind === 'moving') {
      const dx = (e.clientX - mode.sx) / zoom;
      const dy = (e.clientY - mode.sy) / zoom;
      onUpdateObjects(mode.snapshots.map(s => ({
        id: s.id,
        x: Math.max(0, snap(s.ox + dx, GRID_SIZE, snapToGrid)),
        y: Math.max(0, snap(s.oy + dy, GRID_SIZE, snapToGrid)),
      })));
      return;
    }

    if (mode.kind === 'resizing') {
      const dx = (e.clientX - mode.sx) / zoom;
      const dy = (e.clientY - mode.sy) / zoom;
      const s = mode.snapshot;
      let nx = s.x, ny = s.y, nw = s.w, nh = s.h;
      const h = mode.handle;

      if (h.includes('e')) nw = Math.max(MIN_OBJ_SIZE, snap(s.w + dx, GRID_SIZE, snapToGrid));
      if (h.includes('s')) nh = Math.max(MIN_OBJ_SIZE, snap(s.h + dy, GRID_SIZE, snapToGrid));
      if (h.includes('w')) { const newW = Math.max(MIN_OBJ_SIZE, snap(s.w - dx, GRID_SIZE, snapToGrid)); nx = s.x + (s.w - newW); nw = newW; }
      if (h.includes('n')) { const newH = Math.max(MIN_OBJ_SIZE, snap(s.h - dy, GRID_SIZE, snapToGrid)); ny = s.y + (s.h - newH); nh = newH; }

      onUpdateObjects([{ id: mode.objId, x: nx, y: ny, w: nw, h: nh }]);
      return;
    }

    if (mode.kind === 'rotating') {
      const cp = toCanvas(e.clientX, e.clientY);
      // Handle sits above the object: pointing straight up = 0°
      let deg = Math.atan2(cp.y - mode.cy, cp.x - mode.cx) * 180 / Math.PI + 90;
      const step = e.shiftKey ? 15 : (snapToGrid ? 5 : 1);
      deg = ((Math.round(deg / step) * step) % 360 + 360) % 360;
      onUpdateObjects([{ id: mode.objId, rotation: deg }]);
      return;
    }

    if (mode.kind === 'box') {
      const cp = toCanvas(e.clientX, e.clientY);
      interRef.current = { ...mode, cx: cp.x, cy: cp.y };
      setBoxSel({ ...mode, cx: cp.x, cy: cp.y });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const mode = interRef.current;
    if (mode.kind === 'box') {
      const minX = Math.min(mode.sx, mode.cx);
      const maxX = Math.max(mode.sx, mode.cx);
      const minY = Math.min(mode.sy, mode.cy);
      const maxY = Math.max(mode.sy, mode.cy);
      if (maxX - minX > 4 || maxY - minY > 4) {
        const inBox = objects.filter(o => o.x < maxX && o.x + o.w > minX && o.y < maxY && o.y + o.h > minY).map(o => o.id);
        onSelect(e.shiftKey ? [...new Set([...selectedIds, ...inBox])] : inBox);
      }
      setBoxSel(null);
    }
    interRef.current = { kind: 'idle' };
    onEndInteraction?.();
  };

  // ── Drag & Drop from library ────────────────────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('application/x-factory-object');
    if (!data) return;
    const { typeId, defaultW, defaultH } = JSON.parse(data);
    const cp = toCanvas(e.clientX, e.clientY);
    const x = Math.max(0, snap(cp.x - defaultW / 2, GRID_SIZE, snapToGrid));
    const y = Math.max(0, snap(cp.y - defaultH / 2, GRID_SIZE, snapToGrid));
    onDropObject(typeId, x, y, defaultW, defaultH);
  };

  // ── Render ──────────────────────────────────────────────────────────────────
  const { zoom, panX, panY } = view;
  const sortedObjects = [...objects].sort((a, b) => a.zIndex - b.zIndex);
  const selectedSet = new Set(selectedIds);

  return (
    <div
      ref={containerRef}
      className="flex-1 relative overflow-hidden bg-slate-100 cursor-crosshair select-none"
      style={{ backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)', backgroundSize: `${GRID_SIZE * zoom}px ${GRID_SIZE * zoom}px`, backgroundPosition: `${panX % (GRID_SIZE * zoom)}px ${panY % (GRID_SIZE * zoom)}px` }}
      onPointerDown={e => handlePointerDown(e)}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Canvas boundary */}
      <div
        style={{
          position: 'absolute', left: panX, top: panY,
          width: canvasWidth * zoom, height: canvasHeight * zoom,
          background: 'white', boxShadow: '0 2px 12px rgba(0,0,0,0.12)',
          border: '1px solid #CBD5E1',
          transformOrigin: '0 0',
        }}
        onPointerDown={e => { e.stopPropagation(); handlePointerDown(e); }}
      >
        {/* Reference layer: rendered PDF drawing, aligned to canvas coordinates */}
        {reference && showReference && (
          <img
            src={reference.src}
            alt={`Bản vẽ gốc: ${reference.source}`}
            data-builder-reference=""
            draggable={false}
            style={{
              position: 'absolute', left: reference.x * zoom, top: reference.y * zoom,
              width: reference.w * zoom, height: reference.h * zoom,
              opacity: referenceOpacity, pointerEvents: 'none', zIndex: 0, mixBlendMode: 'multiply',
            }}
          />
        )}
        {/* Objects */}
        {sortedObjects.map(obj => {
          if (obj.hidden) return null;
          const isSelected = selectedSet.has(obj.id);
          return (
            <div
              key={obj.id}
              data-builder-object={obj.id}
              aria-label={obj.label ?? obj.typeId}
              style={{
                position: 'absolute',
                left: obj.x * zoom,
                top: obj.y * zoom,
                width: obj.w * zoom,
                height: obj.h * zoom,
                transform: `rotate(${obj.rotation}deg)`,
                transformOrigin: 'center',
                cursor: obj.locked ? 'not-allowed' : 'move',
                outline: isSelected ? '2px solid #2563EB' : undefined,
                outlineOffset: isSelected ? '1px' : undefined,
                opacity: obj.locked ? 0.7 : 1,
                boxSizing: 'border-box',
                pointerEvents: 'all',
              }}
              onPointerDown={e => { e.stopPropagation(); handlePointerDown(e, obj.id); }}
              onClick={e => { e.stopPropagation(); if (!e.shiftKey) onSelect([obj.id]); }}
            >
              {/* Scale down the SVG component to fit the zoomed box */}
              <div style={{ transform: `scale(${zoom})`, transformOrigin: '0 0', width: obj.w, height: obj.h }}>
                {renderObjectSVG(obj.typeId, obj.w, obj.h, obj.label, obj.config)}
              </div>
              {/* Label overlay */}
              {obj.label && (
                <div style={{
                  position: 'absolute', bottom: 2, left: 0, right: 0,
                  textAlign: 'center', fontSize: 9 * zoom, lineHeight: 1.2,
                  color: '#334155', fontFamily: 'var(--font-mono)',
                  pointerEvents: 'none', overflow: 'hidden',
                  textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {obj.label}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selection handles */}
      {selectedIds.length === 1 && (() => {
        const obj = objects.find(o => o.id === selectedIds[0]);
        if (!obj || obj.hidden) return null;
        const handles = getHandlePositions(obj, zoom, panX, panY);
        const hs = 7;
        return (
          <>
            {(Object.values(handles) as { x: number; y: number; handle: ResizeHandle }[]).map(({ x, y, handle }) => (
              <div
                key={handle}
                style={{
                  position: 'absolute', left: x, top: y, width: hs * 2, height: hs * 2,
                  background: 'white', border: '1.5px solid #2563EB', borderRadius: 2,
                  cursor: resizeCursor(handle), zIndex: 100, pointerEvents: 'all',
                }}
                onPointerDown={e => { e.stopPropagation(); handlePointerDown(e, obj.id, handle); }}
              />
            ))}
            {/* Rotation handle */}
            {!obj.locked && (() => {
              const cx = obj.x * zoom + panX + (obj.w * zoom) / 2;
              const cy = obj.y * zoom + panY - 20;
              return (
                <div
                  style={{
                    position: 'absolute', left: cx - 7, top: cy - 7,
                    width: 14, height: 14, borderRadius: '50%',
                    background: '#2563EB', border: '2px solid white',
                    cursor: 'grab', zIndex: 101, pointerEvents: 'all',
                  }}
                  title={`Rotation: ${obj.rotation}° — kéo để xoay (Shift: bước 15°)`}
                  data-builder-rotate={obj.id}
                  onPointerDown={e => {
                    if (e.button !== 0) return;
                    e.stopPropagation();
                    e.preventDefault();
                    (e.target as HTMLDivElement).setPointerCapture(e.pointerId);
                    onBeginInteraction?.();
                    interRef.current = { kind: 'rotating', objId: obj.id, cx: obj.x + obj.w / 2, cy: obj.y + obj.h / 2 };
                  }}
                />
              );
            })()}
          </>
        );
      })()}

      {/* Multi-select bounding box */}
      {selectedIds.length > 1 && (() => {
        const sel = objects.filter(o => selectedSet.has(o.id));
        if (sel.length === 0) return null;
        const sx = Math.min(...sel.map(o => o.x)) * zoom + panX - 4;
        const sy = Math.min(...sel.map(o => o.y)) * zoom + panY - 4;
        const ex = Math.max(...sel.map(o => o.x + o.w)) * zoom + panX + 4;
        const ey = Math.max(...sel.map(o => o.y + o.h)) * zoom + panY + 4;
        return (
          <div style={{
            position: 'absolute', left: sx, top: sy, width: ex - sx, height: ey - sy,
            border: '1.5px dashed #2563EB', borderRadius: 3, pointerEvents: 'none', zIndex: 99,
          }} />
        );
      })()}

      {/* Box select rectangle */}
      {boxSel && (() => {
        const { zoom, panX, panY } = viewRef.current;
        const sx = Math.min(boxSel.sx, boxSel.cx) * zoom + panX;
        const sy = Math.min(boxSel.sy, boxSel.cy) * zoom + panY;
        const w = Math.abs(boxSel.cx - boxSel.sx) * zoom;
        const h = Math.abs(boxSel.cy - boxSel.sy) * zoom;
        return (
          <div style={{
            position: 'absolute', left: sx, top: sy, width: w, height: h,
            border: '1px solid #3B82F6', background: 'rgba(59,130,246,0.08)', pointerEvents: 'none', zIndex: 200,
          }} />
        );
      })()}

      {/* HUD */}
      <div className="absolute bottom-3 left-3 flex items-center gap-2 text-[10px] text-slate-500 bg-white/80 px-2 py-1 rounded border border-slate-200">
        <span>{Math.round(zoom * 100)}%</span>
        <span>|</span>
        <button type="button" onClick={fitView} className="hover:text-slate-800">Fit [F]</button>
        <span>|</span>
        <button type="button" onClick={() => setView(v => ({ ...v, zoom: Math.min(MAX_ZOOM, v.zoom * 1.25) }))} className="hover:text-slate-800">+</button>
        <button type="button" onClick={() => setView(v => ({ ...v, zoom: Math.max(MIN_ZOOM, v.zoom * 0.8) }))} className="hover:text-slate-800">−</button>
      </div>

      {/* Selection info */}
      {selectedIds.length > 0 && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 text-[10px] bg-slate-900 text-white px-2.5 py-1 rounded-full pointer-events-none">
          {selectedIds.length} selected · Del to delete · Alt+drag to pan
        </div>
      )}
    </div>
  );
};
