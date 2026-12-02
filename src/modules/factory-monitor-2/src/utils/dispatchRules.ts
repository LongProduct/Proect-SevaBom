import { capabilityCheck } from './componentCapabilities';
import {
  DispatchPendingBag,
  DispatchTargetEligibility,
  Machine,
  Seat,
  Workcenter,
  Worker,
} from '../types/mes';
import { MANUFACTURING_ORDERS, PRODUCTION_UNITS, WORKCENTERS } from '../data/mockFactoryData';

/**
 * Generate Demo Pending Bags waiting for Dispatch across all Sites/Units/Operations.
 * Kept strictly separate from the 2,400 parent / 1,200 child Bags already on Seats.
 */
export function buildInitialDispatchQueue(): DispatchPendingBag[] {
  const specs: Array<{
    unitId: string;
    operationName: string;
    requiredMode: 'HUMAN_ONLY' | 'HUMAN_MACHINE';
    priority: 'URGENT' | 'HIGH' | 'NORMAL';
    qty: number;
    targetQty: number;
    waitMin: number;
    type: 'STANDARD' | 'REWORK' | 'SAMPLE';
  }> = [
    // Floor 1 CAD (Unit 1 KTCT) operations - Laser, Setting, Filling, Polish, PUK, MM, STAMP
    { unitId: 'unit-ktct', operationName: 'Laser · Hàn & Khắc Laser', requiredMode: 'HUMAN_MACHINE', priority: 'URGENT', qty: 18, targetQty: 24, waitMin: 42, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'Setting · Gắn đá & Chấu', requiredMode: 'HUMAN_ONLY', priority: 'URGENT', qty: 24, targetQty: 30, waitMin: 38, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'Filling · Giũa & Nguội tinh', requiredMode: 'HUMAN_ONLY', priority: 'HIGH', qty: 16, targetQty: 20, waitMin: 27, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'Polish · Đánh bóng hoàn thiện', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 22, targetQty: 28, waitMin: 24, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'PUK · Hàn vi điểm PUK', requiredMode: 'HUMAN_MACHINE', priority: 'NORMAL', qty: 10, targetQty: 12, waitMin: 19, type: 'REWORK' },
    { unitId: 'unit-ktct', operationName: 'MM · Gia công MM & Tạo dáng', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 20, targetQty: 25, waitMin: 31, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'STAMP · Đóng dấu tuổi & Logo', requiredMode: 'HUMAN_ONLY', priority: 'NORMAL', qty: 35, targetQty: 40, waitMin: 15, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'Setting · Gắn đá & Chấu', requiredMode: 'HUMAN_ONLY', priority: 'HIGH', qty: 14, targetQty: 18, waitMin: 22, type: 'SAMPLE' },
    { unitId: 'unit-ktct', operationName: 'Laser · Hàn & Khắc Laser', requiredMode: 'HUMAN_MACHINE', priority: 'NORMAL', qty: 12, targetQty: 16, waitMin: 14, type: 'STANDARD' },
    { unitId: 'unit-ktct', operationName: 'Polish · Đánh bóng hoàn thiện', requiredMode: 'HUMAN_MACHINE', priority: 'URGENT', qty: 28, targetQty: 32, waitMin: 47, type: 'STANDARD' },
    // Other HCM Units
    { unitId: 'unit-sx', operationName: 'Setting · Gắn đá & Chấu', requiredMode: 'HUMAN_ONLY', priority: 'URGENT', qty: 30, targetQty: 36, waitMin: 35, type: 'STANDARD' },
    { unitId: 'unit-sx', operationName: 'Filling · Giũa & Nguội tinh', requiredMode: 'HUMAN_ONLY', priority: 'HIGH', qty: 25, targetQty: 30, waitMin: 29, type: 'STANDARD' },
    { unitId: 'unit-sx', operationName: 'Polish · Đánh bóng hoàn thiện', requiredMode: 'HUMAN_MACHINE', priority: 'NORMAL', qty: 18, targetQty: 24, waitMin: 16, type: 'STANDARD' },
    { unitId: 'unit-htj', operationName: 'Laser · Hàn & Khắc Laser', requiredMode: 'HUMAN_MACHINE', priority: 'URGENT', qty: 15, targetQty: 20, waitMin: 41, type: 'STANDARD' },
    { unitId: 'unit-htj', operationName: 'MM · Gia công MM & Tạo dáng', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 20, targetQty: 25, waitMin: 21, type: 'SAMPLE' },
    { unitId: 'unit-duc', operationName: 'Đúc chân không & Cắt ti', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 24, targetQty: 30, waitMin: 33, type: 'STANDARD' },
    { unitId: 'unit-qc', operationName: 'Kiểm định Quang phổ XRF & QC', requiredMode: 'HUMAN_ONLY', priority: 'URGENT', qty: 40, targetQty: 45, waitMin: 50, type: 'STANDARD' },
    { unitId: 'unit-kho', operationName: 'Đóng gói & Niêm phong', requiredMode: 'HUMAN_ONLY', priority: 'NORMAL', qty: 50, targetQty: 60, waitMin: 18, type: 'STANDARD' },
    // Binh Duong & Ha Noi Units
    { unitId: 'unit-xu', operationName: 'Polish · Đánh bóng hoàn thiện', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 26, targetQty: 30, waitMin: 28, type: 'STANDARD' },
    { unitId: 'unit-xm', operationName: 'Xi mạ điện phân Rhodium', requiredMode: 'HUMAN_MACHINE', priority: 'URGENT', qty: 32, targetQty: 40, waitMin: 37, type: 'STANDARD' },
    { unitId: 'unit-gd', operationName: 'Setting · Gắn đá & Chấu', requiredMode: 'HUMAN_ONLY', priority: 'URGENT', qty: 18, targetQty: 22, waitMin: 44, type: 'STANDARD' },
    { unitId: 'unit-tm3d', operationName: 'In Sáp 3D & Tạo khuôn', requiredMode: 'HUMAN_MACHINE', priority: 'HIGH', qty: 16, targetQty: 20, waitMin: 25, type: 'SAMPLE' },
  ];

  const unitMap = new Map(PRODUCTION_UNITS.map((u) => [u.id, u]));
  const wcByUnit = new Map<string, Workcenter[]>();
  for (const wc of WORKCENTERS) {
    const arr = wcByUnit.get(wc.unitId);
    if (arr) arr.push(wc);
    else wcByUnit.set(wc.unitId, [wc]);
  }

  const base = specs.map((sp, idx) => {
    const unit = unitMap.get(sp.unitId);
    const matchingWc = (wcByUnit.get(sp.unitId) ?? []).find(
      (w) => w.operationName === sp.operationName
    );
    const mo = MANUFACTURING_ORDERS[(idx * 11) % MANUFACTURING_ORDERS.length];
    return {
      id: `qbag-${idx + 1}`,
      code: `BAG-DSP-${String(idx + 101).padStart(4, '0')}`,
      moCode: mo.code,
      group: mo.productCategory,
      type: sp.type,
      productName: mo.productName,
      quantity: sp.qty,
      targetQty: sp.targetQty,
      operationName: matchingWc?.operationName ?? sp.operationName,
      requiredMode: matchingWc?.executionMode ?? sp.requiredMode,
      priority: sp.priority,
      siteId: unit?.siteId ?? 'site-svg-hcm',
      unitId: sp.unitId,
      waitingMinutes: sp.waitMin,
    };
  });
  return [...base, ...buildActualFloorQueueSpecs(base.length + 1)];
}

/**
 * Evaluate whether a Seat is eligible to receive selected DispatchPendingBag(s) (Demo flow).
 * Protects MES executionMode, resource readiness, and Worker manual custody constraints.
 */
export function evaluateBagDispatchTarget(params: {
  seat: Seat;
  wc: Workcenter | undefined;
  selectedBags: DispatchPendingBag[];
  worker: Worker | undefined;
  machine: Machine | undefined;
  allSeats: Seat[];
}): DispatchTargetEligibility {
  const { seat, wc, selectedBags, worker, machine, allSeats } = params;
  // Component capability (shared registry): the hosting component decides what may be assigned here.
  const capability = capabilityCheck(params.seat.id, 'BAG');
  if (!capability.ok) return { eligible: false, reason: capability.reason };

  if (selectedBags.length === 0) {
    return { eligible: false, reason: 'Chưa chọn Bag chờ điều phối.' };
  }
  if (seat.configStatus !== 'ACTIVE' || !wc || wc.configStatus !== 'ACTIVE') {
    return {
      eligible: false,
      reason: `Seat hoặc Workcenter đang ở trạng thái ${seat.configStatus} (không thể nhận Bag).`,
    };
  }

  // Check operation & execution mode match for every selected bag
  for (const bag of selectedBags) {
    if (bag.siteId !== seat.siteId || bag.unitId !== seat.unitId) {
      return { eligible: false, reason: 'Bag và Seat phải thuộc cùng Site / Unit (quy tắc demo).' };
    }
    if (allSeats.some(s => s.bags.some(b => b.id === bag.id))) {
      return { eligible: false, reason: `Bag ${bag.code} đã được giao cho Seat khác.` };
    }
    if (wc.operationName !== bag.operationName) {
      return {
        eligible: false,
        reason: `Sai công đoạn: Bag ${bag.code} yêu cầu "${bag.operationName}", Seat thuộc "${wc.operationName}".`,
      };
    }
    if (seat.executionMode !== bag.requiredMode) {
      return {
        eligible: false,
        reason: `Sai chế độ thực thi: yêu cầu ${bag.requiredMode}, Seat là ${seat.executionMode}.`,
      };
    }
  }

  // Resource mapping validation
  if (seat.executionMode === 'HUMAN_ONLY') {
    if (!seat.workerId || !worker) {
      return {
        eligible: false,
        reason: 'Seat HUMAN_ONLY chưa được gán Công nhân thực thi.',
      };
    }
    if (worker.isAbsentToday || worker.status === 'ABSENT') {
      return {
        eligible: false,
        reason: `Công nhân ${worker.code} đang vắng mặt hôm nay.`,
      };
    }
    // Single manual execution rule: worker cannot hold ON/SETUP on another seat
    const hasOtherActiveManual = allSeats.some(
      (s) =>
        s.id !== seat.id &&
        s.executionMode === 'HUMAN_ONLY' &&
        s.workerId === worker.id &&
        s.bags.some((b) => b.status === 'ON' || b.status === 'SETUP')
    );
    if (hasOtherActiveManual) {
      return {
        eligible: false,
        reason: `${worker.code} đang thao tác ON/SETUP tại Seat khác (giới hạn 1 execution thao tác tay).`,
      };
    }
  } else {
    // HUMAN_MACHINE
    if (!seat.machineId || !machine) {
      return {
        eligible: false,
        reason: 'Seat HUMAN_MACHINE chưa được gán Máy 1:1.',
      };
    }
    if (machine.runtimeStatus === 'MAINTENANCE' || machine.runtimeStatus === 'OFFLINE') {
      return {
        eligible: false,
        reason: `Máy ${machine.assetCode} đang ${machine.runtimeStatus}, không thể nhận Bag.`,
      };
    }
    const warning = !worker
      ? 'Máy chưa có Worker runtime overlay (có thể bổ sung người vận hành sau).'
      : undefined;
    return {
      eligible: true,
      reason: `Hợp lệ · Máy ${machine.assetCode} sẵn sàng tiếp nhận ${selectedBags.length} Bag.`,
      warning,
    };
  }

  const warning =
    seat.bags.length >= 12
      ? `Seat đang có ${seat.bags.length} Bag (tải cao).`
      : undefined;

  return {
    eligible: true,
    reason: `Hợp lệ · ${worker?.code ?? seat.code} sẵn sàng tiếp nhận ${selectedBags.length} Bag.`,
    warning,
  };
}

/**
 * Evaluate MES UC-05 rules for assigning/replacing a Worker on a Seat
 * (Distinct from Bag Production Dispatch!).
 */
export function evaluateWorkerAssignment(params: {
  seat: Seat;
  wc: Workcenter | undefined;
  worker: Worker;
  allSeats: Seat[];
}): DispatchTargetEligibility {
  const { seat, wc, worker, allSeats } = params;
  // Component capability (shared registry): the hosting component decides what may be assigned here.
  const capability = capabilityCheck(params.seat.id, 'WORKER');
  if (!capability.ok) return { eligible: false, reason: capability.reason };

  if (worker.siteId !== seat.siteId || worker.unitId !== seat.unitId) {
    return { eligible: false, reason: 'Nhân viên và Seat phải thuộc cùng Site / Unit (quy tắc demo).' };
  }

  if (seat.configStatus !== 'ACTIVE' || !wc || wc.configStatus !== 'ACTIVE') {
    return { eligible: false, reason: 'Seat/Workcenter không ở trạng thái ACTIVE.' };
  }
  if (worker.isAbsentToday || worker.status === 'ABSENT') {
    return { eligible: false, reason: `${worker.code} đang nghỉ phép/vắng mặt hôm nay.` };
  }

  // If Seat already has a different HUMAN_ONLY worker with locked Bags (ON, PAUSE, PENDING, OFF)
  if (
    (seat.overlayWorkerId ?? seat.workerId) &&
    (seat.overlayWorkerId ?? seat.workerId) !== worker.id
  ) {
    const lockedBag = seat.bags.find(
      (b) =>
        b.status === 'SETUP' || (seat.executionMode === 'HUMAN_ONLY' && (b.status === 'IN' || b.status === 'ON' ||
        b.status === 'PAUSE' ||
        b.status === 'PENDING' ||
        b.status === 'OFF'))
    );
    if (lockedBag) {
      return {
        eligible: false,
        reason: `Chặn thay thế theo UC-05: Seat đang giữ Bag ${lockedBag.code} ở trạng thái ${lockedBag.status} (chỉ rời khi OUT).`,
      };
    }
  }

  // Check if worker is currently locked on another Seat
  const currentSeat = worker.assignedSeatId
    ? allSeats.find((s) => s.id === worker.assignedSeatId)
    : undefined;

  if (currentSeat && currentSeat.id !== seat.id) {
    const blockingBag = currentSeat.bags.find((b) => {
      if (currentSeat.executionMode === 'HUMAN_ONLY') {
        return (
          b.status === 'SETUP' || b.status === 'ON' ||
          b.status === 'PAUSE' ||
          b.status === 'PENDING' ||
          b.status === 'OFF'
        );
      }
      // HUMAN_MACHINE worker can leave during PLUGIN/PAUSE/PENDING/OFF, blocked during SETUP
      return b.status === 'SETUP';
    });
    if (blockingBag) {
      return {
        eligible: false,
        reason: `${worker.code} đang bị khóa custody tại ${currentSeat.code} (${blockingBag.code} · ${blockingBag.status}).`,
      };
    }
    const inBag = currentSeat.bags.find((b) => b.status === 'IN');
    if (inBag && (currentSeat.executionMode === 'HUMAN_ONLY' || currentSeat.wcId !== seat.wcId)) {
      return {
        eligible: false,
        reason: `${worker.code} đang giữ Bag IN (${inBag.code}): cần điều chuyển Bag trước khi chuyển nhân viên khỏi vị trí đang giữ custody.`,
      };
    }
  }

  if (seat.executionMode === 'HUMAN_MACHINE' && !seat.machineId) {
    return {
      eligible: true,
      reason: `Có thể gán Worker Runtime Overlay ${worker.code}.`,
      warning: 'Seat HUMAN_MACHINE chưa có máy chính; nên gán Máy trước khi chạy sản xuất.',
    };
  }

  return {
    eligible: true,
    reason:
      seat.executionMode === 'HUMAN_MACHINE'
        ? `Hợp lệ · Gán ${worker.code} làm Worker Runtime Overlay cho máy.`
        : `Hợp lệ · Gán ${worker.code} vào Seat HUMAN_ONLY (1:1).`,
  };
}

/**
 * Evaluate MES UC-05 rules for assigning/replacing a Machine 1:1 on a HUMAN_MACHINE Seat.
 */
export function evaluateMachineAssignment(params: {
  seat: Seat;
  wc: Workcenter | undefined;
  machine: Machine;
  allSeats: Seat[];
}): DispatchTargetEligibility {
  const { seat, wc, machine, allSeats } = params;
  // Component capability (shared registry): the hosting component decides what may be assigned here.
  const capability = capabilityCheck(params.seat.id, 'MACHINE');
  if (!capability.ok) return { eligible: false, reason: capability.reason };

  if (machine.siteId !== seat.siteId || machine.unitId !== seat.unitId) {
    return { eligible: false, reason: 'Máy và Seat phải thuộc cùng Site / Unit (quy tắc demo).' };
  }

  if (seat.configStatus !== 'ACTIVE' || !wc || wc.configStatus !== 'ACTIVE') {
    return { eligible: false, reason: 'Seat/Workcenter không ở trạng thái ACTIVE.' };
  }
  if (seat.executionMode !== 'HUMAN_MACHINE') {
    return {
      eligible: false,
      reason: 'Seat HUMAN_ONLY không được gán Máy theo quy tắc UC-05.',
    };
  }
  if (machine.runtimeStatus === 'MAINTENANCE' || machine.runtimeStatus === 'OFFLINE') {
    return {
      eligible: false,
      reason: `Máy ${machine.assetCode} đang ${machine.runtimeStatus}.`,
    };
  }

  // Machine custody lock on current Seat: "Máy chỉ gỡ/thay thế khi mọi Bag đã OUT"
  if (seat.machineId && seat.machineId !== machine.id) {
    const nonOutBag = seat.bags.find((b) => b.status !== 'OUT');
    if (nonOutBag) {
      return {
        eligible: false,
        reason: `Chặn thay máy theo UC-05: Seat còn Bag ${nonOutBag.code} (${nonOutBag.status} ≠ OUT).`,
      };
    }
  }

  // Machine uniqueness across factory: a machine may be MOVED (điều chuyển) only when its
  // current Seat has no Bag left in a non-OUT state (demo rule, mirrors UC-05 custody).
  let moveWarning: string | undefined;
  if (machine.assignedSeatId && machine.assignedSeatId !== seat.id) {
    const sourceSeat = allSeats.find((s) => s.id === machine.assignedSeatId);
    const nonOut = sourceSeat?.bags.find((b) => b.status !== 'OUT');
    if (nonOut) {
      return {
        eligible: false,
        reason: `Máy ${machine.assetCode} đang gán tại ${sourceSeat?.code ?? 'Seat khác'} và còn Bag ${nonOut.code} (${nonOut.status}) chưa OUT.`,
      };
    }
    moveWarning = `Điều chuyển máy từ ${sourceSeat?.code ?? 'Seat khác'} (Seat nguồn sẽ trống máy).`;
  }

  const eligibleWc =
    machine.eligibleWcIds.includes(wc.id) || machine.unitId === wc.unitId;
  if (!eligibleWc) {
    return {
      eligible: false,
      reason: `Máy ${machine.assetCode} (${machine.machineGroup}) không thuộc cấu hình Workcenter ${wc.code}.`,
    };
  }

  return {
    eligible: true,
    reason: `Hợp lệ · Gán Máy ${machine.assetCode} (${machine.machineGroup}) 1:1 vào ${seat.code}.`,
    warning: moveWarning,
  };
}

/** Demo rule: a Worker leaves a Seat only when he holds no Bag in custody there (UC-05 lock states). */
export function evaluateWorkerUnassign(seat: Seat, worker: Worker | undefined): DispatchTargetEligibility {
  if (!worker) return { eligible: false, reason: 'Seat chưa có nhân viên để gỡ.' };
  const locked = seat.bags.find((b) =>
    seat.executionMode === 'HUMAN_ONLY'
      ? b.status === 'SETUP' || b.status === 'ON' || b.status === 'PAUSE' || b.status === 'PENDING' || b.status === 'OFF' || b.status === 'IN'
      : b.status === 'SETUP'
  );
  if (locked) {
    return {
      eligible: false,
      reason: `${worker.code} đang giữ custody Bag ${locked.code} (${locked.status}) tại ${seat.code}; chỉ gỡ khi Bag rời trạng thái khóa.`,
    };
  }
  return { eligible: true, reason: `Hợp lệ · Gỡ ${worker.code} khỏi ${seat.code}, nhân viên chuyển sang trạng thái sẵn sàng.` };
}

/** UC-05: a Machine is removed only when every Bag on the Seat is OUT. */
export function evaluateMachineUnassign(seat: Seat, machine: Machine | undefined): DispatchTargetEligibility {
  if (!machine) return { eligible: false, reason: 'Seat chưa có máy để gỡ.' };
  const nonOut = seat.bags.find((b) => b.status !== 'OUT');
  if (nonOut) {
    return { eligible: false, reason: `Chặn gỡ máy theo UC-05: Seat còn Bag ${nonOut.code} (${nonOut.status} ≠ OUT).` };
  }
  return { eligible: true, reason: `Hợp lệ · Gỡ máy ${machine.assetCode} khỏi ${seat.code}.` };
}

/**
 * Demo rule for moving Bags between Seats: Bags under active execution (ON / SETUP)
 * cannot move; the target Seat must be ACTIVE and resourced for its execution mode.
 * Routing between operations is not verified, so any operation is allowed (warning shown).
 */
export function evaluateBagTransfer(params: {
  fromSeat: Seat;
  toSeat: Seat;
  toWc: Workcenter | undefined;
  bagIds: string[];
  toWorker: Worker | undefined;
  toMachine: Machine | undefined;
  fromWc: Workcenter | undefined;
}): DispatchTargetEligibility {
  const { fromSeat, toSeat, toWc, bagIds, toWorker, toMachine, fromWc } = params;
  if (bagIds.length === 0) return { eligible: false, reason: 'Chưa chọn Bag cần điều chuyển.' };
  if (fromSeat.id === toSeat.id) return { eligible: false, reason: 'Seat đích trùng Seat nguồn.' };
  if (fromSeat.siteId !== toSeat.siteId) return { eligible: false, reason: 'Điều chuyển demo chỉ hỗ trợ trong cùng Site.' };
  if (toSeat.bags.some(b => bagIds.includes(b.id))) return { eligible: false, reason: 'Bag đã tồn tại tại Seat đích.' };
  const bags = fromSeat.bags.filter((b) => bagIds.includes(b.id));
  if (bags.length !== bagIds.length) return { eligible: false, reason: 'Bag không còn nằm tại Seat nguồn.' };
  const running = bags.find((b) => b.status === 'ON' || b.status === 'SETUP');
  if (running) {
    return { eligible: false, reason: `Bag ${running.code} đang ${running.status}: cần dừng (OFF/OUT/PAUSE) trước khi điều chuyển.` };
  }
  if (toSeat.configStatus !== 'ACTIVE' || !toWc || toWc.configStatus !== 'ACTIVE') {
    return { eligible: false, reason: `Seat/Workcenter đích ${toSeat.code} không ở trạng thái ACTIVE.` };
  }
  if (toSeat.executionMode === 'HUMAN_ONLY') {
    if (!toWorker) return { eligible: false, reason: `Seat đích ${toSeat.code} (HUMAN_ONLY) chưa có nhân viên nhận Bag.` };
    if (toWorker.isAbsentToday || toWorker.status === 'ABSENT') return { eligible: false, reason: `${toWorker.code} vắng mặt hôm nay.` };
  } else {
    if (!toMachine) return { eligible: false, reason: `Seat đích ${toSeat.code} (HUMAN_MACHINE) chưa gán máy.` };
    if (toMachine.runtimeStatus === 'MAINTENANCE' || toMachine.runtimeStatus === 'OFFLINE') {
      return { eligible: false, reason: `Máy ${toMachine.assetCode} đang ${toMachine.runtimeStatus}.` };
    }
  }
  const warnings: string[] = [];
  if (fromWc && toWc.operationName !== fromWc.operationName) warnings.push(`Đổi công đoạn: ${fromWc.operationName} → ${toWc.operationName} (quy tắc routing chưa xác minh).`);
  if (toSeat.bags.length + bags.length >= 12) warnings.push(`Seat đích sẽ giữ ${toSeat.bags.length + bags.length} Bag (tải cao).`);
  return {
    eligible: true,
    reason: `Hợp lệ · Chuyển ${bags.length} Bag ${fromSeat.code} → ${toSeat.code}; Bag nhận trạng thái IN tại Seat đích.`,
    warning: warnings.join(' ') || undefined,
  };
}

/** Queue bags for every operation of the mock master data units (so each new WC can receive work). */
export function buildActualFloorQueueSpecs(startIdx: number): DispatchPendingBag[] {
  const seen = new Map<string, Workcenter>();
  for (const wc of WORKCENTERS) {
    if (!wc.id.startsWith('wc-af-') && !wc.id.startsWith('wc-builder-')) continue;
    const k = `${wc.unitId}|${wc.operationName}`;
    if (!seen.has(k)) seen.set(k, wc);
  }
  const out: DispatchPendingBag[] = [];
  let i = startIdx;
  for (const wc of seen.values()) {
    for (let n = 0; n < 2; n++) {
      const mo = MANUFACTURING_ORDERS[(i * 7) % MANUFACTURING_ORDERS.length];
      out.push({
        id: `qbag-af-${i}`, code: `BAG-DSP-${String(i + 101).padStart(4, '0')}`, moCode: mo.code, group: mo.productCategory,
        type: n === 1 && i % 3 === 0 ? 'REWORK' : 'STANDARD', productName: mo.productName, quantity: 8 + (i % 7) * 3,
        targetQty: 12 + (i % 7) * 3, operationName: wc.operationName, requiredMode: wc.executionMode,
        priority: i % 5 === 0 ? 'URGENT' : i % 3 === 0 ? 'HIGH' : 'NORMAL', siteId: wc.siteId, unitId: wc.unitId,
        waitingMinutes: 6 + ((i * 13) % 50),
      });
      i++;
    }
  }
  return out;
}
