import React from 'react';
import type { CanvasObject } from '../builder/builderTypes';
import { cellRects, childType, gridChildren, gridGeometry, gridParams, effectiveCellSize } from '../../utils/machineGrid';
import { MACHINE_SHORT_NAME } from '../../utils/machineTypes';
import type { PhysicalElementType } from '../../types/mes';

/** Object Library tile: an empty Flexible Machine Grid (Cells with "+"). No machine SVG is duplicated. */
export const MachineGridPreview: React.FC<{ width?: number; height?: number }> = ({ width = 96, height = 64 }) => {
  const cols = 3, rows = 2, pad = 4, gap = 4;
  const cw = (width - pad * 2 - gap * (cols - 1)) / cols, ch = (height - pad * 2 - gap * (rows - 1)) / rows;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} data-machine-grid-preview="" aria-label="Cụm máy (Flexible Grid)">
      <rect x={0.5} y={0.5} width={width - 1} height={height - 1} rx={3} fill="#f8fafc" stroke="#94a3b8" strokeDasharray="4 3" />
      {Array.from({ length: rows * cols }, (_, i) => {
        const x = pad + (i % cols) * (cw + gap), y = pad + Math.floor(i / cols) * (ch + gap);
        return (
          <g key={i}>
            <rect x={x} y={y} width={cw} height={ch} rx={2} fill={i === 0 ? '#e2e8f0' : '#fff'} stroke="#cbd5e1" strokeDasharray={i === 0 ? undefined : '3 2'} />
            {i === 0 ? <rect x={x + cw * 0.22} y={y + ch * 0.22} width={cw * 0.56} height={ch * 0.56} rx={2} fill="#64798b" />
              : <path d={`M${x + cw / 2 - 4} ${y + ch / 2}h8M${x + cw / 2} ${y + ch / 2 - 4}v8`} stroke="#94a3b8" strokeWidth={1.4} />}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Edit-mode grid structure, drawn in the Parent's local (unrotated) frame: Cell outlines,
 * empty Cells with "+", walkways and the Cell selection. Machines are separate Child
 * objects drawn on top. Never rendered in Monitor / Dispatch.
 */
export const MachineGridFrame: React.FC<{
  parent: CanvasObject;
  objects: CanvasObject[];
  selectedCellIds?: string[];
  showName?: boolean;
  onCellPointerDown?: (cellId: string, e: React.PointerEvent) => void;
  onCellClick?: (cellId: string, e: React.MouseEvent) => void;
}> = ({ parent, objects, selectedCellIds = [], showName = true, onCellPointerDown, onCellClick }) => {
  const p = gridParams(parent);
  const kids = gridChildren(objects, parent.id);
  const size = effectiveCellSize(p, kids), g = gridGeometry(p, size);
  const filled = new Map(kids.map((k) => [k.cellId, k]));
  const selected = new Set(selectedCellIds);
  const walkways: { x: number; y: number; w: number; h: number }[] = [];
  if (p.walkway.axis !== 'none') {
    const every = Math.max(1, p.walkway.every);
    if (p.walkway.axis === 'row') for (let r = every - 1; r < p.rows - 1; r += every) walkways.push({ x: 2, y: g.rowY[r] + size.h + p.gapY / 2 + (p.rowGaps[r] ?? 0) / 2, w: g.w - 4, h: p.walkway.width });
    else for (let c = every - 1; c < p.cols - 1; c += every) walkways.push({ x: g.colX[c] + size.w + p.gapX / 2 + (p.colGaps[c] ?? 0) / 2, y: 2, w: p.walkway.width, h: g.h - 4 });
  }
  return (
    <div style={{ position: 'relative', width: parent.w, height: parent.h }} data-machine-grid={parent.id}
      data-grid-rows={p.rows} data-grid-cols={p.cols}>
      <div style={{ position: 'absolute', inset: 0, border: '1px dashed #94a3b8', borderRadius: 4, background: 'rgba(248,250,252,0.55)' }} />
      {walkways.map((w, i) => (
        <div key={i} data-grid-walkway="" style={{ position: 'absolute', left: w.x, top: w.y, width: w.w, height: w.h, pointerEvents: 'none',
          background: 'repeating-linear-gradient(45deg, rgba(250,204,21,0.10) 0 6px, transparent 6px 12px)', borderTop: p.walkway.axis === 'row' ? '1px dashed #eab308' : undefined,
          borderBottom: p.walkway.axis === 'row' ? '1px dashed #eab308' : undefined, borderLeft: p.walkway.axis === 'col' ? '1px dashed #eab308' : undefined, borderRight: p.walkway.axis === 'col' ? '1px dashed #eab308' : undefined }} />
      ))}
      {cellRects(parent, objects).map((c) => {
        const child = filled.get(c.id), isSel = selected.has(c.id);
        const t = child ? childType(child) : undefined;
        return (
          <div key={c.id} data-grid-cell={c.id} data-grid-cell-rc={`${c.r}:${c.c}`} data-grid-cell-filled={child ? 'true' : 'false'}
            title={`Ô hàng ${c.r + 1} · cột ${c.c + 1}${t ? ` · ${MACHINE_SHORT_NAME[t as PhysicalElementType] ?? t}` : ' · trống'}`}
            onPointerDown={onCellPointerDown ? (e) => onCellPointerDown(c.id, e) : undefined}
            onClick={onCellClick ? (e) => onCellClick(c.id, e) : undefined}
            style={{ position: 'absolute', left: c.x, top: c.y, width: c.w, height: c.h, borderRadius: 3, boxSizing: 'border-box',
              border: isSel ? '2px solid #2563eb' : child ? '1px solid #cbd5e1' : '1px dashed #94a3b8',
              background: isSel ? 'rgba(37,99,235,0.12)' : child ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.85)',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {!child && <span aria-hidden="true" style={{ fontSize: Math.max(10, Math.min(c.w, c.h) * 0.35), lineHeight: 1, color: '#94a3b8', fontWeight: 300 }}>+</span>}
          </div>
        );
      })}
      {showName && (
        <span style={{ position: 'absolute', left: 0, top: -14, fontSize: 10, lineHeight: '12px', color: '#475569', whiteSpace: 'nowrap', pointerEvents: 'none' }}>
          {parent.displayName ?? 'Cụm máy'} · {p.rows}×{p.cols}
        </span>
      )}
    </div>
  );
};
