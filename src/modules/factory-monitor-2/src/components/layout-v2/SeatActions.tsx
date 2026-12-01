import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRightLeft, Cpu, PackagePlus, Truck, UserMinus, UserPlus } from 'lucide-react';
import { DispatchPendingBag, Machine, Seat, Workcenter, Worker } from '../../types/mes';
import {
  evaluateBagDispatchTarget, evaluateBagTransfer, evaluateMachineAssignment, evaluateWorkerAssignment,
} from '../../utils/dispatchRules';
import { normalizeVietnamese } from '../../utils/vietnameseSearch';

export type DispatchRequest =
  | { kind: 'ASSIGN_WORKER'; seatId: string; workerId: string }
  | { kind: 'UNASSIGN_WORKER'; seatId: string }
  | { kind: 'ASSIGN_MACHINE'; seatId: string; machineId: string }
  | { kind: 'UNASSIGN_MACHINE'; seatId: string }
  | { kind: 'TRANSFER_BAGS'; fromSeatId: string; toSeatId: string; bagIds: string[] }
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

/** Monitor-side dispatch actions for one Seat. Every action goes through Preview → Confirm. */
export const SeatActions: React.FC<Props> = ({ seat, wc, worker, machine, workers, machines, floorSeats, allSeats, wcById, queue, onRequest }) => {
  const [picker, setPicker] = useState<Picker>(null);
  const [q, setQ] = useState('');
  const [bagSel, setBagSel] = useState<string[]>([]);
  const isHM = seat.executionMode === 'HUMAN_MACHINE';
  useEffect(() => {setPicker(null);setQ('');setBagSel([]);}, [seat.id, worker?.id, machine?.id]);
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

  return (
    <div className="rounded-md border border-slate-200 p-2 space-y-2" data-testid="seat-actions">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Điều phối tại Seat</div>
      <div className="flex flex-wrap gap-1.5">
        {worker ? (
          <>
            <button type="button" className={btn} onClick={() => onRequest({ kind: 'UNASSIGN_WORKER', seatId: seat.id })}><UserMinus className="w-3 h-3" />Gỡ nhân viên</button>
            <button type="button" className={btn} onClick={() => toggle('MOVE_WORKER')}><ArrowRightLeft className="w-3 h-3" />Chuyển NV sang Seat…</button>
          </>
        ) : (
          <button type="button" className={btn} onClick={() => toggle('WORKER')}><UserPlus className="w-3 h-3" />{isHM ? 'Gán người vận hành…' : 'Gán nhân viên…'}</button>
        )}
        {isHM && (machine ? (
          <>
            <button type="button" className={btn} onClick={() => onRequest({ kind: 'UNASSIGN_MACHINE', seatId: seat.id })}><Cpu className="w-3 h-3" />Gỡ máy</button>
            <button type="button" className={btn} onClick={() => toggle('MOVE_MACHINE')}><ArrowRightLeft className="w-3 h-3" />Chuyển máy sang Seat…</button>
          </>
        ) : (
          <button type="button" className={btn} onClick={() => toggle('MACHINE')}><Cpu className="w-3 h-3" />Gán máy…</button>
        ))}
        <button type="button" className={btn} onClick={() => toggle('QUEUE')}><PackagePlus className="w-3 h-3" />Giao Bag chờ…</button>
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
