import type { BagExecutionStatus, Machine, Seat, Workcenter, Worker } from '../types/mes';
export type WorkerExecutionAction = 'IN' | 'ON' | 'OFF' | 'OUT';
const transitions: Record<WorkerExecutionAction, BagExecutionStatus[]> = {
  IN: ['OUT'], ON: ['IN','OFF','PAUSE','PENDING','SETUP'], OFF: ['ON','SETUP'], OUT: ['IN','OFF','PAUSE','PENDING'],
};
/** Page-owned demo state machine; production routing/authorization remains unverified. */
export function evaluateWorkstationExecution(seat: Seat | undefined, wc: Workcenter | undefined, worker: Worker | undefined,
  machine: Machine | undefined, bagId: string, action: WorkerExecutionAction) {
  const fail = (reason: string) => ({eligible:false,reason});
  if (!seat || !wc || seat.wcId !== wc.id || seat.configStatus !== 'ACTIVE' || wc.configStatus !== 'ACTIVE') return fail('Seat / Workcenter không còn hợp lệ.');
  const bag = seat.bags.find(b=>b.id===bagId);
  if (!bag) return fail('Bag không còn tại Seat này.');
  if (!worker || worker.isAbsentToday || worker.status === 'ABSENT') return fail('Cần nhân viên hiện diện tại Seat để thực thi.');
  if (![seat.workerId,seat.overlayWorkerId].includes(worker.id)) return fail('Nhân viên không thuộc Seat.');
  if (seat.executionMode === 'HUMAN_MACHINE' && (!machine || machine.id!==seat.machineId || ['MAINTENANCE','OFFLINE'].includes(machine.runtimeStatus))) return fail('Máy chưa sẵn sàng.');
  if (!transitions[action].includes(bag.status)) return fail(`Không thể ${action} khi Bag đang ${bag.status}. Dừng ON trước khi OUT.`);
  if (action==='ON' && seat.bags.some(b=>b.id!==bagId && (b.status==='ON'||b.status==='SETUP'))) return fail('Seat đang thực thi Bag khác. Dừng Bag đó trước khi ON Bag đã chọn (quy tắc demo).');
  return {eligible:true,reason:`${bag.code}: ${bag.status} → ${action}. Chỉ cập nhật Bag này; giữ nguyên Bag khác và Bag con.`};
}
