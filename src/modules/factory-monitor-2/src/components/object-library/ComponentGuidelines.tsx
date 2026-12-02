import React from 'react';
import { CAPABILITY_REGISTRY, ComponentCapabilities, ComponentClass, componentClassOfType } from '../../utils/componentCapabilities';
import type { ObjectCatalogItem } from './types';

const FLAGS: [keyof ComponentCapabilities, string][] = [
  ['allowWorkerAssignment', 'Gán User'], ['allowMachineAssignment', 'Gán Máy'], ['allowBagAssignment', 'Bag'],
  ['allowWorkerExecution', 'Thực thi IN/ON/OFF/OUT'], ['allowSupervisorAssignment', 'Người quản lý'],
  ['allowStorage', 'Storage'], ['allowMachineMotion', 'Motion'],
];
const ORDER: ComponentClass[] = ['PRODUCTION_WORKSTATION', 'WORKER_SEAT', 'MACHINE', 'MACHINE_GRID', 'SUPERVISOR_DESK', 'STORAGE', 'TRANSFER_TABLE', 'NAVIGATION', 'ARCHITECTURE', 'FACILITY', 'FRAME', 'RUNTIME_OVERLAY'];

/** One-line capability summary for a library tile tooltip. */
export function capabilitySummary(typeId: string): string {
  const c = CAPABILITY_REGISTRY[componentClassOfType(typeId)];
  return `${c.label}: ${FLAGS.filter(([k]) => c[k]).map(([, l]) => l).join(', ') || 'không gán nguồn lực'}`;
}

/**
 * Component Guidelines — rendered straight from the Capability Registry that the
 * renderer, Builder, Detail Panel, Dispatch and Resource Picker use.
 */
export const ComponentGuidelines: React.FC<{ catalog: ObjectCatalogItem[] }> = ({ catalog }) => (
  <section className="space-y-3" data-testid="component-guidelines">
    <div>
      <h2 className="text-sm font-display font-semibold text-slate-900">Component Guidelines · Capability Registry</h2>
      <p className="text-[11px] text-slate-500">Nguồn kiểm tra chung cho Renderer, Builder, Detail Panel, Dispatch và Resource Picker. Loại component chứa vị trí quyết định cách hiển thị và nguồn lực được gán — không dựa vào chế độ thực thi của Workcenter hay tên công đoạn (PUK, Laser, Polish…).</p>
    </div>
    <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
      <table className="w-full text-[11px]">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="text-left px-2 py-1.5">Component</th>
            {FLAGS.map(([k, l]) => <th key={k} className="px-1.5 py-1.5 whitespace-nowrap">{l}</th>)}
            <th className="text-left px-2 py-1.5">Child hợp lệ</th>
            <th className="text-left px-2 py-1.5">Hiển thị runtime</th>
          </tr>
        </thead>
        <tbody>
          {ORDER.map((cls) => {
            const c = CAPABILITY_REGISTRY[cls];
            const items = catalog.filter((i) => componentClassOfType(i.id) === cls);
            return (
              <tr key={cls} className="border-t border-slate-100 align-top" data-capability-row={cls}>
                <td className="px-2 py-1.5">
                  <div className="font-semibold text-slate-800">{c.label}</div>
                  <div className="text-[10px] text-slate-500 max-w-[360px]">{c.guideline}</div>
                  {items.length > 0 && <div className="text-[10px] text-slate-400 mt-0.5">{items.map((i) => i.name).join(' · ')}</div>}
                </td>
                {FLAGS.map(([k]) => (
                  <td key={k} className="px-1.5 py-1.5 text-center" data-capability={`${cls}:${k}`} data-value={String(c[k])}>
                    {c[k] ? <span className="text-emerald-700 font-semibold">✓</span> : <span className="text-slate-300">—</span>}
                  </td>
                ))}
                <td className="px-2 py-1.5 text-slate-600">{c.allowedChildTypes.join(', ') || '—'}</td>
                <td className="px-2 py-1.5 text-slate-600">{c.runtimeVisual}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </section>
);
