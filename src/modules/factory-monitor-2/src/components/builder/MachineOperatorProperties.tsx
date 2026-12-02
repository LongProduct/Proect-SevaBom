import React from 'react';
import type {CanvasObject} from './builderTypes';
import {OPERATOR_SIDES,operatorSide,type OperatorAnchorSide} from '../../utils/machineComponent';
export const MachineOperatorProperties:React.FC<{object:CanvasObject;onChange:(patch:Partial<CanvasObject>)=>void}>=({object,onChange})=><section className="p-3 border-t space-y-2 text-[11px]" data-testid="machine-operator-properties">
 <h3 className="font-semibold">Operator Anchor</h3>
 <label className="block">Vị trí người vận hành<select aria-label="Operator Anchor" className="block w-full h-7 rounded border px-1.5 bg-white" value={operatorSide(object)} onChange={e=>onChange({config:{...object.config,operatorAnchor:{side:e.target.value as OperatorAnchorSide}}})}>
  {OPERATOR_SIDES.map(side=><option key={side} value={side}>{({'bottom-right':'Góc dưới bên phải',left:'Left · Trái',right:'Right · Phải',top:'Top · Trên',bottom:'Bottom · Dưới'})[side]}</option>)}
 </select></label>
 <p className="text-slate-500">Anchor đi theo máy. Nhân viên / Bag gán qua Điều phối; hình ghế riêng không được vẽ chồng.</p>
</section>;
