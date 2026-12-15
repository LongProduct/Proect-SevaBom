import { evaluateWorkstationExecution, WorkerExecutionAction } from '../../utils/workstationExecution';
import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Cpu, MoreHorizontal, PackagePlus, Truck, UserMinus, UserPlus } from '../../shared-icons';
import { DispatchPendingBag, Machine, Seat, Workcenter, Worker } from '../../types/mes';
import {
  evaluateBagDispatchTarget, evaluateBagTransfer, evaluateMachineAssignment, evaluateWorkerAssignment,
} from '../../utils/dispatchRules';
import { normalizeVietnamese } from '../../utils/vietnameseSearch';
import { isMachinePosition, machineMappingConflict } from '../../utils/componentCapabilities';

export type DispatchRequest =
  | { kind: 'ASSIGN_WORKER'; seatId: string; workerId: string }
  | { kind: 'UNASSIGN_WORKER'; seatId: string }
  | { kind: 'ASSIGN_MACHINE'; seatId: string; machineId: string }
  | { kind: 'UNASSIGN_MACHINE'; seatId: string }
  | { kind: 'TRANSFER_BAGS'; fromSeatId: string; toSeatId: string; bagIds: string[] }
  | { kind: 'EXECUTE_BAG'; seatId: string; bagId:string; action:import('../../utils/workstationExecution').WorkerExecutionAction }
  | { kind: 'DISPATCH_QUEUE_BAGS'; seatId: string; bagIds: string[] };

type Picker = null | 'WORKER' | 'MACHINE' | 'MOVE_WORKER' | 'MOVE_MACHINE' | 'MOVE_BAGS' | 'QUEUE';

interface Props {
  seat: Seat;
  wc: Workcenter | undefined;
  worker: Worker | undefined;
  machine: Machine | undefined;
  workers: Worker[];
  machines: Machine[];
  floorSeats: Seat[];
  allSeats: Seat[];
  wcById: Map<string, Workcenter>;
  queue: DispatchPendingBag[];
  onRequest: (req: DispatchRequest) => void;
}

const btn = 'inline-flex items-center gap-1 h-7 px-2 rounded border border-slate-200 bg-white hover:bg-slate-50 text-[11px] text-slate-700 whitespace-nowrap';

/** Dispatch-mode actions for one Seat (per-resource menus + primary Giao Bag). Every action goes through Preview → Confirm. */
export const SeatActions: React.FC<Props> = ({ seat, wc, worker, machine, workers, machines, floorSeats, allSeats, wcById, queue, onRequest }) => {
  const [picker, setPicker] = useState<Picker>(null);
  const [q, setQ] = useState('');
  const [bagSel, setBagSel] = useState<string[]>([]);
  const [menu, setMenu] = useState<null | 'WORKER' | 'MACHINE'>(null);
  // Capability registry: only a Machine-hosted position offers machine actions (not the WC execution mode).
  const isHM = isMachinePosition(seat);
  const conflict = machineMappingConflict(seat);
  useEffect(() => {setPicker(null);setQ('');setBagSel([]);setMenu(null);}, [seat.id, worker?.id, machine?.id]);
  const workerById = useMemo(() => new Map(workers.map((w) => [w.id, w])), [workers]);
  const machineById = useMemo(() => new Map(machines.map((m) => [m.id, m])), [machines]);
  const nq = normalizeVietnamese(q);
  const match = (...t: (string | undefined)[]) => !nq || t.some((x) => x && normalizeVietnamese(x).includes(nq));

  const toggle = (p: Picker) => { setPicker((cur) => (cur === p ? null : p)); setQ(''); };

  type Row = { id: string; title: string; sub: string; ok: boolean; reason: string; onPick: () => void };
  let rows: Row[] = [];
  if (picker === 'WORKER') {
    rows = workers
      .filter((w) => w.id !== worker?.id && match(w.code, w.fullName, w.orgUnit))
      .map((w) => {
        const r = evaluateWorkerAssignment({ seat, wc, worker: w, allSeats });
        return { id: w.id, title: `${w.code} · ${w.fullName}`, sub: `${w.status}${w.assignedSeatId ? ' · đang ở Seat khác' : ''}`, ok: r.eligible, reason: r.reason,
          onPick: () => onRequest({ kind: 'ASSIGN_WORKER', seatId: seat.id, workerId: w.id }) };
      });
  } else if (picker === 'MACHINE') {
    rows = machines
      .filter((m) => m.id !== machine?.id && match(m.assetCode, m.name, m.machineGroup))
      .map((m) => {
        const r = evaluateMachineAssignment({ seat, wc, machine: m, allSeats });
        return { id: m.id, title: `${m.assetCode} · ${m.name}`, sub: `${m.runtimeStatus}${m.assignedSeatId ? ' · đang gán Seat khác' : ' · chưa gán'}`, ok: r.eligible, reason: r.reason,
          onPick: () => onRequest({ kind: 'ASSIGN_MACHINE', seatId: seat.id, machineId: m.id }) };
      });
  } else if (picker === 'MOVE_WORKER' && worker || picker === 'MOVE_MACHINE' && machine || picker === 'MOVE_BAGS') {
    rows = floorSeats
      .filter((s) => s.id !== seat.id && match(s.code, wcById.get(s.wcId)?.name))
      .map((s) => {
        const twc = wcById.get(s.wcId);
        const tw = (s.executionMode === 'HUMAN_MACHINE' ? s.overlayWorkerId ?? s.workerId : s.workerId) ?? undefined;
        let r;
        let onPick: () => void;
        if (picker === 'MOVE_WORKER') {
          r = evaluateWorkerAssignment({ seat: s, wc: twc, worker: worker!, allSeats });
          onPick = () => onRequest({ kind: 'ASSIGN_WORKER', seatId: s.id, workerId: worker!.id });
        } else if (picker === 'MOVE_MACHINE') {
          r = evaluateMachineAssignment({ seat: s, wc: twc, machine: machine!, allSeats });
          onPick = () => onRequest({ kind: 'ASSIGN_MACHINE', seatId: s.id, machineId: machine!.id });
        } else {
          r = evaluateBagTransfer({ fromSeat: seat, toSeat: s, toWc: twc, fromWc: wc, bagIds: bagSel,
            toWorker: tw ? workerById.get(tw) : undefined, toMachine: s.machineId ? machineById.get(s.machineId) : undefined });
          onPick = () => onRequest({ kind: 'TRANSFER_BAGS', fromSeatId: seat.id, toSeatId: s.id, bagIds: bagSel });
        }
        return { id: s.id, title: s.code, sub: `${twc?.name ?? ''} · ${s.bags.length} Bag`, ok: r.eligible, reason: r.reason, onPick };
      });
  } else if (picker === 'QUEUE') {
    const tw = (isHM ? seat.overlayWorkerId ?? seat.workerId : seat.workerId) ?? undefined;
    rows = queue
      .filter((b) => match(b.code, b.moCode, b.productName, b.operationName))
      .map((b) => {
        const r = evaluateBagDispatchTarget({ seat, wc, selectedBags: [b], worker: tw ? workerById.get(tw) : undefined,
          machine: seat.machineId ? machineById.get(seat.machineId) : undefined, allSeats });
        return { id: b.id, title: `${b.code} · ${b.quantity}/${b.targetQty}`, sub: `${b.operationName} · ${b.priority}`, ok: r.eligible, reason: r.reason,
          onPick: () => onRequest({ kind: 'DISPATCH_QUEUE_BAGS', seatId: seat.id, bagIds: [b.id] }) };
      });
  }
  rows.sort((a, b) => Number(b.ok) - Number(a.ok));

  const menuItem = 'w-full text-left px-2.5 py-1.5 text-[11px] text-slate-700 hover:bg-slate-50 flex items-center gap-1.5';
  const renderResourceRow = (kind: 'WORKER' | 'MACHINE') => {
    const isW = kind === 'WORKER';
    const has = isW ? worker : machine;
    const title = isW ? (isHM ? 'Người vận hành' : 'Nhân viên') : 'Máy';
    const name = isW ? worker?.fullName : machine?.name;
    const code = isW ? worker?.code : machine?.assetCode;
    return (
      <div key={kind} className="relative flex items-center gap-2 px-2 py-1.5 rounded border border-slate-100 bg-slate-50/60">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] text-slate-500">{title}</div>
          {has ? (
            <div className="text-[11px] text-slate-900 truncate">{name} <span className="font-mono-tabular text-slate-400">· {code}</span></div>
          ) : (
            <div className="text-[11px] text-slate-400">Chưa gán</div>
          )}
        </div>
        {has ? (
          <button type="button" aria-label={isW ? 'Thao tác nhân viên' : 'Thao tác máy'} aria-haspopup="menu" aria-expanded={menu === kind}
            onClick={() => setMenu((m) => (m === kind ? null : kind))}
            className="h-6 w-6 rounded hover:bg-white border border-transparent hover:border-slate-200 text-slate-500 flex items-center justify-center">
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button type="button" className={btn} onClick={() => toggle(isW ? 'WORKER' : 'MACHINE')}>
            {isW ? <UserPlus className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}
            {isW ? (isHM ? 'Gán người vận hành…' : 'Gán nhân viên…') : 'Gán máy…'}
          </button>
        )}
        {menu === kind && has && (
          <div role="menu" className="absolute right-1 top-full mt-1 z-20 w-48 py-1 rounded-md border border-slate-200 bg-white shadow-lg">
            <button type="button" role="menuitem" className={menuItem} onClick={() => { setMenu(null); toggle(isW ? 'WORKER' : 'MACHINE'); }}>
              <ArrowRightLeft className="w-3 h-3" />{isW ? 'Thay thế nhân viên…' : 'Thay máy…'}
            </button>
            <button type="button" role="menuitem" className={menuItem} onClick={() => { setMenu(null); toggle(isW ? 'MOVE_WORKER' : 'MOVE_MACHINE'); }}>
              <Truck className="w-3 h-3" />{isW ? 'Chuyển NV sang Seat…' : 'Chuyển máy sang Seat…'}
            </button>
            <button type="button" role="menuitem" className={`${menuItem} text-red-700`}
              onClick={() => { setMenu(null); onRequest(isW ? { kind: 'UNASSIGN_WORKER', seatId: seat.id } : { kind: 'UNASSIGN_MACHINE', seatId: seat.id }); }}>
              {isW ? <UserMinus className="w-3 h-3" /> : <Cpu className="w-3 h-3" />}{isW ? 'Gỡ nhân viên' : 'Gỡ máy'}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="rounded-md border border-slate-200 p-2 space-y-2" data-testid="seat-actions">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Điều phối tại Seat</div>
      {renderResourceRow('WORKER')}
      {isHM && renderResourceRow('MACHINE')}
      {conflict && (
        <div role="alert" data-testid="capability-conflict" className="px-2 py-1.5 rounded border border-amber-200 bg-amber-50 text-[11px] text-amber-900 space-y-1">
          <div>Mapping cần xử lý: Worker Seat của bàn đang gán máy {machine?.assetCode ?? seat.machineId}. Bàn sản xuất chỉ nhận User; máy được gán tại Machine Component.</div>
          <button type="button" className={btn} onClick={() => onRequest({ kind: 'UNASSIGN_MACHINE', seatId: seat.id })}>
            <Cpu className="w-3 h-3" />Gỡ máy khỏi Worker Seat
          </button>
        </div>
      )}
      {seat.bags.length>0 && <div className="space-y-1 max-h-52 overflow-y-auto" data-testid="workstation-execution">
        <p className="text-[10px] text-slate-500">Thực thi từng Bag · quy tắc demo</p>
        {seat.bags.map(b=><div key={b.id} data-bag-execution={b.id} className="border rounded p-1.5">
          <div className="text-[10px] mb-1">{b.code} · {b.status}</div>
          <div className="flex gap-1">{(['IN','ON','OFF','OUT'] as WorkerExecutionAction[]).map(action=>{
            const check=evaluateWorkstationExecution(seat,wc,worker,machine,b.id,action);
            return <button type="button" key={action} className="text-[10px] border rounded px-2 py-1 disabled:opacity-35" disabled={!check.eligible} title={check.reason}
              onClick={()=>onRequest({kind:'EXECUTE_BAG',seatId:seat.id,bagId:b.id,action})}>{action}</button>;
          })}</div>
        </div>)}
      </div>}

      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={() => toggle('QUEUE')}
          className="inline-flex items-center gap-1 h-7 px-2.5 rounded bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-medium whitespace-nowrap">
          <PackagePlus className="w-3 h-3" />Giao Bag
        </button>
        {seat.bags.length > 0 && (
          <button type="button" className={btn} onClick={() => { toggle('MOVE_BAGS'); setBagSel([]); }}><Truck className="w-3 h-3" />Chuyển Bag…</button>
        )}
      </div>

      {picker === 'MOVE_BAGS' && (
        <div className="max-h-28 overflow-y-auto mes-scroll border border-slate-100 rounded p-1 space-y-0.5">
          {seat.bags.map((b) => (
            <label key={b.id} className="flex items-center gap-1.5 text-[11px] px-1 py-0.5 rounded hover:bg-slate-50">
              <input type="checkbox" checked={bagSel.includes(b.id)}
                onChange={() => setBagSel((cur) => (cur.includes(b.id) ? cur.filter((x) => x !== b.id) : [...cur, b.id]))} />
              <span className="font-mono-tabular">{b.code}</span>
              <span className="text-slate-500">{b.status}</span>
            </label>
          ))}
        </div>
      )}

      {picker && (picker !== 'MOVE_BAGS' || bagSel.length > 0) && (
        <div className="space-y-1">
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Lọc danh sách"
            placeholder={picker === 'WORKER' ? 'Tìm mã / tên nhân viên…' : picker === 'MACHINE' ? 'Tìm mã máy…' : picker === 'QUEUE' ? 'Tìm Bag chờ…' : 'Tìm Seat đích…'}
            className="w-full h-7 px-2 text-[11px] bg-slate-50 border border-slate-200 rounded" />
          <ul className="max-h-52 overflow-y-auto mes-scroll divide-y divide-slate-100 border border-slate-100 rounded" data-testid="seat-action-candidates">
            {rows.slice(0, 40).map((r) => (
              <li key={r.id}>
                <button type="button" onClick={r.onPick} title={r.reason}
                  className={`w-full text-left px-2 py-1.5 hover:bg-slate-50 ${r.ok ? '' : 'opacity-60'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tabular text-[11px] text-slate-900 truncate">{r.title}</span>
                    <span className={`text-[10px] shrink-0 ${r.ok ? 'text-emerald-700' : 'text-red-600'}`}>{r.ok ? 'Hợp lệ' : 'Không hợp lệ'}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">{r.sub}</div>
                </button>
              </li>
            ))}
            {rows.length === 0 && <li className="px-2 py-2 text-[11px] text-slate-500">Không có ứng viên phù hợp.</li>}
          </ul>
          <div className="text-[10px] text-slate-400">Chọn một dòng để xem trước và xác nhận. Ứng viên không hợp lệ vẫn xem được lý do.</div>
        </div>
      )}
    </div>
  );
};
