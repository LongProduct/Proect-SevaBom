import { PhysicalElementView, PhysicalBenchView } from '../PhysicalLayoutObjects';
/** Maps typeId → actual React SVG component from the Object Library. */
import React from 'react';
import { renderLibraryObject } from '../object-library/renderLibraryObject';

export function renderObjectSVG(
  typeId: string,
  w: number,
  h: number,
  label?: string,
  config?: Record<string, unknown>
): React.ReactNode {

  if (config?.sourceKind === 'element') return <PhysicalElementView el={{...(config.source as any), x:0,y:0,w,h,label}} offsetX={0} offsetY={0} showDimensions={false}/>;
  if (config?.sourceKind === 'bench') return <PhysicalBenchView bench={{...(config.source as any),x:0,y:0,w,h,label}} offsetX={0} offsetY={0}/>;
  if (config?.sourceKind === 'seat') return <div style={{width:w,height:h}} className="rounded border border-slate-300 bg-white flex items-center justify-center text-[9px]">{label}</div>;
  if (config?.sourceKind) return <div style={{width:w,height:h,borderColor:String(config.color ?? '#94a3b8')}} className="border border-dashed rounded text-[10px] text-slate-700"><span className="bg-white/95 px-1">{label}</span></div>;
  const lib = renderLibraryObject(typeId, w, h, label, config);
  if (lib) return lib;
  switch (typeId) {
    default: return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <rect x={1} y={1} width={w - 2} height={h - 2} rx={3} fill="#F1F5F9" stroke="#94A3B8" strokeWidth={1.4} strokeDasharray="4 3" />
        <text x={w / 2} y={h / 2 + 4} textAnchor="middle" fontSize={9} fill="#64748B">{typeId}</text>
      </svg>
    );
  }
}
