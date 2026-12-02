import { PhysicalElementView, PhysicalBenchView } from '../PhysicalLayoutObjects';
/** Maps typeId → actual React SVG component from the Object Library. */
import React from 'react';
import { renderLibraryObject } from '../object-library/renderLibraryObject';
import { WORKCENTERS } from '../../data/mockFactoryData';
import { MACHINE_ELEMENT_LIBRARY, MACHINE_SHORT_NAME, resolveMachineType } from '../../utils/machineTypes';
import { MACHINE_LIBRARY_VARIANT } from '../object-library/MachineV2';
import type { PhysicalElementType } from '../../types/mes';
import { WorkstationBase } from '../object-library/WorkstationBase';

const MachineCaption: React.FC<{ text: string }> = ({ text }) => (
  <span style={{ position: 'absolute', left: '50%', top: '100%', transform: 'translateX(-50%)', marginTop: 2 }}
    className="whitespace-nowrap text-[9px] font-medium text-slate-700 bg-white/85 px-1 rounded pointer-events-none">{text}</span>
);

export function renderObjectSVG(
  typeId: string,
  w: number,
  h: number,
  label?: string,
  config?: Record<string, unknown>
): React.ReactNode {
  if(config?.compositeVersion===3.1||(config?.specialComposite as any)?.version===3.2)return <WorkstationBase object={{id:'visual',typeId,x:0,y:0,w,h,rotation:0,label,config} as any}/>;

  if (config?.sourceKind === 'element') {
    const src = config.source as any;
    const type = resolveMachineType(src.type, src.wcId ? WORKCENTERS.find((w) => w.id === src.wcId) : undefined);
    const view = <PhysicalElementView el={{...src, type, x:0,y:0,w,h,label}} offsetX={0} offsetY={0} showDimensions={false}/>;
    // Edit mode: machine drawing + one short name only (no runtime overlay).
    if (MACHINE_ELEMENT_LIBRARY[type as PhysicalElementType]) {
      const caption = label && label !== 'Chưa xác định' ? label : MACHINE_SHORT_NAME[type as PhysicalElementType];
      return <div style={{ position: 'relative', width: w, height: h }}>{view}{caption && <MachineCaption text={caption} />}</div>;
    }
    return view;
  }
  if (config?.sourceKind === 'bench') return <PhysicalBenchView bench={{...(config.source as any),workstation:config.workstationVersion===2?config:undefined,x:0,y:0,w,h,label}} offsetX={0} offsetY={0}/>;
  // Edit mode: Seat = small position marker with S01…; WC / Line frame = dashed cluster with one short name.
  if (config?.sourceKind === 'seat') return <div style={{width:w,height:h}} className="rounded-full border border-dashed border-slate-400 bg-white/90 flex items-center justify-center text-[9px] font-mono-tabular text-slate-600">{label}</div>;
  if (config?.sourceKind) return <div style={{width:w,height:h,borderColor:String(config.color ?? '#94a3b8')}} className="border border-dashed rounded text-[10px] text-slate-700">{label && <span className="inline-block bg-white/95 px-1 font-medium">{label}</span>}</div>;
  const lib = renderLibraryObject(typeId, w, h, label, config);
  if (lib && MACHINE_LIBRARY_VARIANT[typeId] && label) {
    return <div style={{ position: 'relative', width: w, height: h }}>{lib}<MachineCaption text={label} /></div>;
  }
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
