import React, { useEffect, useMemo, useState } from 'react';
import { CanvasObject, LayoutDocument } from './builderTypes';
import { ExecutionMode, ProductionLine, ProductionUnit, Seat, Workcenter } from '../../types/mes';
import { syncWorkstationSeats } from '../../data/builderMasterData';
import { workstationSeatPositions } from '../../utils/workstationSeats';
import { workstationKind, workstationConfig, specialKinds } from '../../utils/functionalWorkstations';
import { isComposite } from '../../utils/workstationRegistry';
import { CompositeWorkstationProperties } from './CompositeWorkstationProperties';

export function workstationKindOf(o: CanvasObject): 'single' | 'double' | undefined {
  const kind = workstationKind(o);
  return kind && !specialKinds.has(kind) ? kind === 'double' ? 'double' : 'single' : undefined;
}

/**
 * Builder: all production workstations — seats per side, spacing, facing,
 * process name, then create / update the matching Seats mapped into a Workcenter of
 * this floor. Legacy Seat identity/runtime is preserved.
 */
export const WorkstationConfigPanel: React.FC<{
  object: CanvasObject;
  layout: LayoutDocument;
  workcenters: Workcenter[];
  units: ProductionUnit[];
  lines: ProductionLine[];
  liveSeats: Seat[];
  onReplace: (layout: LayoutDocument) => void;
  onUpdate: (patch: Partial<CanvasObject>) => void;
  onEditSeat?: (id:string)=>void;
}> = (props) => {
  if(isComposite(props.object))return <CompositeWorkstationProperties object={props.object} layout={props.layout} liveSeats={props.liveSeats} onReplace={props.onReplace} onEditSeat={props.onEditSeat}/>;
  return <LegacyWorkstationConfigPanel {...props}/>;
};
const LegacyWorkstationConfigPanel:React.FC<Omit<React.ComponentProps<typeof WorkstationConfigPanel>,'onEditSeat'>>=({ object, layout, workcenters, units, lines, liveSeats, onReplace, onUpdate })=>{
  const kind = workstationKindOf(object)!;
  const src = (object.config?.sourceKind === 'element' ? (object.config.source as { workstation?: Record<string, unknown>; wcId?: string }) : undefined);
  const cfg = workstationConfig(object);
  const generated = (object.config?.workstationSeatIds as string[] | undefined) ?? [];
  const [seatsA, setSeatsA] = useState<number>(Number(cfg.seatsA ?? 2));
  const [seatsB, setSeatsB] = useState<number>(Number(cfg.seatsB ?? (kind === 'double' ? 2 : 0)));
  const [facing, setFacing] = useState<'A' | 'B'>(cfg.facing === 'B' ? 'B' : 'A');
  const [spacing, setSpacing] = useState<number>(Number(cfg.spacing ?? 0));
  const [name, setName] = useState(object.displayName ?? object.label ?? '');
  const [wcId, setWcId] = useState<string>((object.config?.workstationWcId as string) ?? src?.wcId ?? '');
  const [unitId, setUnitId] = useState('');
  const [lineId, setLineId] = useState('');
  const [mode, setMode] = useState<ExecutionMode>('HUMAN_ONLY');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [linkIds,setLinkIds]=useState<string[]>([]);
  useEffect(() => { setMsg(null); }, [object.id]);
  useEffect(()=>{if(object.config?.workstationWcId)setWcId(String(object.config.workstationWcId));},[object.config?.workstationWcId]);

  const floorWcs = useMemo(() => [...new Map([...workcenters, ...(layout.mockMasterData?.workcenters ?? [])].filter((w) => w.floorId === layout.floorId).map(w=>[w.id,w])).values()], [workcenters, layout]);
  const floorLines = lines.filter((l) => l.floorId === layout.floorId);
  const floorUnits = units.filter((u) => u.siteId === layout.siteId && (floorWcs.some((w) => w.unitId === u.id) || floorLines.some((l) => l.unitId === u.id)));
  const params = { seatsA: Math.max(0, Math.min(20, Math.floor(seatsA || 0))), seatsB: kind === 'double' ? Math.max(0, Math.min(20, Math.floor(seatsB || 0))) : undefined, facing: kind === 'single' ? facing : undefined, spacing: spacing > 0 ? spacing : undefined };
  const positions = workstationSeatPositions(object, { kind, seatsA: params.seatsA, seatsB: params.seatsB, facing: params.facing, spacing: params.spacing });
  const control = 'w-full h-7 rounded border border-slate-200 bg-white px-1.5 text-[11px]';
  const claimed=new Set(layout.objects.filter(o=>o.id!==object.id).flatMap(o=>(o.config?.workstationSeatIds as string[])??[]));
  layout.objects.filter(o=>!workstationKind(o)).forEach(o=>{const id=(o.config?.source as {seatId?:string})?.seatId;if(id)claimed.add(id);});
  const linkable=liveSeats.filter(s=>s.floorId===layout.floorId&&(!wcId||s.wcId===wcId)&&!claimed.has(s.id)&&!generated.includes(s.id)&&layout.objects.some(o=>o.businessRef?.type==='SEAT'&&o.businessRef.id===s.id));

  const applySeats = () => {
    try {
      const target = wcId ? { wcId } : (() => {
        const unit = floorUnits.find((u) => u.id === unitId);
        if (!unit) throw new Error('Chọn Workcenter có sẵn hoặc Unit để tạo Workcenter mock.');
        return { unit, line: floorLines.find((l) => l.id === lineId), mode };
      })();
      const named = { ...object, displayName: name || object.displayName };
      const next = syncWorkstationSeats(
        { ...layout, objects: layout.objects.map((o) => (o.id === object.id ? named : o)) },
        named, positions, target, liveSeats,
        { seatsA: params.seatsA, seatsB: params.seatsB, facing: params.facing, spacing: params.spacing },
      );
      onReplace(next);
      setMsg({ ok: true, text: `${positions.length} Seat đã đồng bộ (lưu Layout để ghi master data).` });
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : String(e) });
    }
  };

  return (
    <section className="p-3 space-y-2 text-[11px] border-t border-slate-100" data-testid="workstation-config">
      <h3 className="font-semibold text-slate-700">Cấu hình bàn làm việc</h3>
      <label className="block">Tên công đoạn<input aria-label="Tên công đoạn" className={control} value={name} onChange={(e) => setName(e.target.value)} /></label>
      <div className="grid grid-cols-2 gap-1.5">
        <label className="block">{kind === 'double' ? 'Seat mặt A' : 'Số Seat'}
          <input aria-label="Số Seat mặt A" type="number" min={0} max={20} className={control} value={seatsA} onChange={(e) => setSeatsA(Number(e.target.value))} /></label>
        {kind === 'double' ? (
          <label className="block">Seat mặt B
            <input aria-label="Số Seat mặt B" type="number" min={0} max={20} className={control} value={seatsB} onChange={(e) => setSeatsB(Number(e.target.value))} /></label>
        ) : (
          <label className="block">Hướng ngồi
            <select aria-label="Hướng ngồi" className={control} value={facing} onChange={(e) => setFacing(e.target.value as 'A' | 'B')}>
              <option value="A">Mặt A (trước)</option><option value="B">Mặt B (sau)</option>
            </select></label>
        )}
      </div>
      <label className="block">Khoảng cách Seat (px, 0 = chia đều)
        <input aria-label="Khoảng cách Seat" type="number" min={0} className={control} value={spacing} onChange={(e) => setSpacing(Number(e.target.value))} /></label>
      <p className="text-[10px] text-slate-500">Kích thước & góc xoay chỉnh ở mục trên; vị trí Seat tính theo kích thước và hướng hiện tại.</p>
      {
        <div className="space-y-1.5 pt-1 border-t border-slate-100">
          <div className="font-semibold text-slate-700">Seat sản xuất ({positions.length}{generated.length ? ` · đang có ${generated.length}` : ''})</div>
          <label className="block">Workcenter
            <select aria-label="Workcenter của bàn" className={control} value={wcId} onChange={(e) => setWcId(e.target.value)} disabled={Boolean(object.config?.workstationWcId)}>
              <option value="">Tạo Workcenter mock mới…</option>
              {floorWcs.map((w) => <option key={w.id} value={w.id}>{w.name} · {w.code}</option>)}
            </select></label>
          {!wcId && (
            <>
              <label className="block">Unit<select aria-label="Unit của Workcenter mới" className={control} value={unitId} onChange={(e) => { setUnitId(e.target.value); setLineId(''); }}>
                <option value="">Chọn Unit…</option>{floorUnits.map((u) => <option key={u.id} value={u.id}>{u.name} · {u.code}</option>)}</select></label>
              <label className="block">Line<select aria-label="Line của Workcenter mới" className={control} value={lineId} onChange={(e) => setLineId(e.target.value)}>
                <option value="">Ngoài Line</option>{floorLines.filter((l) => l.unitId === unitId).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}</select></label>
              <label className="block">Chế độ thực thi<select aria-label="Chế độ thực thi WC mới" className={control} value={mode} onChange={(e) => setMode(e.target.value as ExecutionMode)}>
                <option value="HUMAN_ONLY">Thao tác tay (HUMAN_ONLY)</option><option value="HUMAN_MACHINE">Có máy (HUMAN_MACHINE)</option></select></label>
            </>
          )}
          <button type="button" className={`${control} bg-slate-900 text-white border-slate-900`} onClick={applySeats}>Tạo / cập nhật Seat</button>
          <details><summary className="cursor-pointer">Liên kết Seat hiện có</summary>
            <div className="max-h-36 overflow-y-auto space-y-1">{linkable.map(s=><label className="block" key={s.id}>
              <input type="checkbox" checked={linkIds.includes(s.id)} onChange={e=>setLinkIds(ids=>e.target.checked?[...ids,s.id]:ids.filter(id=>id!==s.id))}/> {s.code}
            </label>)}</div>
            <button type="button" disabled={!linkIds.length} className={`${control} disabled:opacity-40`} onClick={()=>{
              const ids=[...new Set([...generated,...linkIds])];const seats=liveSeats.filter(s=>ids.includes(s.id));
              if(new Set(seats.map(s=>s.wcId)).size>1){setMsg({ok:false,text:'Liên kết từng nhóm Seat cùng Workcenter.'});return;}
              onUpdate({config:{...object.config,workstationSeatIds:ids,workstationSeatKeys:undefined,workstationWcId:seats[0]?.wcId,seatsA:kind==='double'?Math.ceil(ids.length/2):ids.length,seatsB:kind==='double'?Math.floor(ids.length/2):0}});
              setSeatsA(kind==='double'?Math.ceil(ids.length/2):ids.length);setSeatsB(kind==='double'?Math.floor(ids.length/2):0);setWcId(seats[0]?.wcId??'');setLinkIds([]);setMsg({ok:true,text:'Đã liên kết Seat, giữ nguyên vị trí và runtime.'});
            }}>Liên kết Seat đã chọn</button>
          </details>
          <p className="text-[10px] text-slate-500">Không tạo trùng Seat; Seat đang có nhân viên, máy hoặc Bag không bị xóa. Nhân viên gán vào Seat qua Điều phối.</p>
        </div>
      }
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={msg.ok ? 'text-emerald-700' : 'text-red-700'}>{msg.text}</p>}
    </section>
  );
};
