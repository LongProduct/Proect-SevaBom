import React from 'react';
import { ObjectFrame } from './ObjectFrame';
import { FactoryObjectBaseProps, ObjectLayerCategory, OBJECT_TOKENS } from './types';

/**
 * Object Library additions for the digitised factory floor plans
 * (Tầng trệt / Lầu 1 / Lầu 2). Same visual language as the existing library:
 * flat 2D top-down, light grey surface, hairline slate border, no shadows.
 */
const P = OBJECT_TOKENS.physical;

type LabelProps = { label?: string };

interface ShellOpts {
  defaultWidth: number;
  defaultHeight: number;
  layer?: ObjectLayerCategory;
  name: string;
  dashed?: boolean;
  fill?: string;
  radius?: number;
  motif?: (w: number, h: number, stroke: string) => React.ReactNode;
}

function fitFont(w: number, h: number, text: string, max = 11) {
  const byWidth = (w - 6) / Math.max(3, text.length * 0.56);
  return Math.max(5, Math.min(max, byWidth, h * 0.42));
}

function makeObject(opts: ShellOpts): React.FC<FactoryObjectBaseProps & LabelProps> {
  const C: React.FC<FactoryObjectBaseProps & LabelProps> = ({ label, ...base }) => (
    <ObjectFrame
      defaultWidth={opts.defaultWidth}
      defaultHeight={opts.defaultHeight}
      layer={opts.layer ?? 'PRODUCTION'}
      ariaLabel={base.ariaLabel ?? label ?? opts.name}
      {...base}
    >
      {({ w, h, isDisabled }) => {
        const stroke = isDisabled ? '#CBD5E1' : P.strokeStrong;
        const vertical = h > w * 1.6 && w < 60;
        const text = label ?? '';
        const fs = text ? fitFont(vertical ? h : w, vertical ? w : h, text) : 0;
        return (
          <g>
            <rect
              x={0.6}
              y={0.6}
              width={Math.max(2, w - 1.2)}
              height={Math.max(2, h - 1.2)}
              rx={opts.radius ?? 2}
              fill={isDisabled ? '#F8FAFC' : opts.fill ?? P.surfaceMuted}
              stroke={isDisabled ? '#CBD5E1' : P.stroke}
              strokeWidth={1.1}
              strokeDasharray={opts.dashed ? '3 2.5' : undefined}
            />
            {opts.motif?.(w, h, stroke)}
            {text && fs >= 5 && (
              <text
                x={w / 2}
                y={h / 2}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fs}
                fontWeight={500}
                fill={P.label}
                transform={vertical ? `rotate(-90 ${w / 2} ${h / 2})` : undefined}
                style={{ paintOrder: 'stroke', stroke: '#FFFFFF', strokeWidth: 2.5 }}
              >
                {text}
              </text>
            )}
          </g>
        );
      }}
    </ObjectFrame>
  );
  C.displayName = opts.name.replace(/\s+/g, '') + 'Object';
  return C;
}

const m = Math.min;

// ── Architecture ────────────────────────────────────────────────────────────
export const RoomContainerObject: React.FC<FactoryObjectBaseProps & LabelProps> = ({ label, ...base }) => (
  <ObjectFrame defaultWidth={220} defaultHeight={140} layer="PHYSICAL" ariaLabel={base.ariaLabel ?? label ?? 'Room'} {...base}>
    {({ w, h, isDisabled }) => {
      const fs = label ? Math.max(9, m(30, h / 4, (w - 16) / Math.max(3, label.length * 0.6))) : 0;
      return (
        <g>
          <rect x={1} y={1} width={w - 2} height={h - 2} fill="rgba(248,250,252,0.72)"
            stroke={isDisabled ? '#CBD5E1' : '#334155'} strokeWidth={2.2} />
          {label && (
            <text x={w / 2} y={h / 2} textAnchor="middle" dominantBaseline="central" fontSize={fs}
              fontWeight={700} letterSpacing={0.5} fill="#334155">{label}</text>
          )}
        </g>
      );
    }}
  </ObjectFrame>
);

export const EmergencyExitObject = makeObject({
  name: 'Emergency Exit', layer: 'PHYSICAL', defaultWidth: 24, defaultHeight: 80, fill: '#ECFDF5',
  motif: (w, h) => {
    const cx = w / 2, cy = h / 2, s = m(w, h) * 0.32;
    return <path d={`M ${cx - s} ${cy} H ${cx + s} M ${cx + s * 0.35} ${cy - s * 0.6} L ${cx + s} ${cy} L ${cx + s * 0.35} ${cy + s * 0.6}`}
      stroke="#15803D" strokeWidth={1.6} fill="none" strokeLinecap="round" />;
  },
});

export const RestroomObject = makeObject({
  name: 'Restroom', layer: 'PHYSICAL', defaultWidth: 120, defaultHeight: 56, fill: '#F1F5F9',
  motif: (w, h, stroke) => {
    const n = Math.max(1, Math.min(8, Math.round((w > h ? w / h : h / w) * 1.4)));
    const horiz = w >= h;
    return (
      <g stroke={P.stroke} strokeWidth={1}>
        {Array.from({ length: n - 1 }).map((_, i) => horiz
          ? <line key={i} x1={(w / n) * (i + 1)} y1={2} x2={(w / n) * (i + 1)} y2={h - 2} />
          : <line key={i} x1={2} y1={(h / n) * (i + 1)} x2={w - 2} y2={(h / n) * (i + 1)} />)}
        {Array.from({ length: n }).map((_, i) => {
          const cx = horiz ? (w / n) * (i + 0.5) : w / 2;
          const cy = horiz ? h * 0.42 : (h / n) * (i + 0.5);
          const r = m(horiz ? w / n : w, horiz ? h : h / n) * 0.18;
          return <ellipse key={`t${i}`} cx={cx} cy={cy} rx={r * 0.8} ry={r} fill="#FFFFFF" stroke={stroke} strokeWidth={0.9} />;
        })}
      </g>
    );
  },
});

export const DirectionalAisleObject: React.FC<FactoryObjectBaseProps> = (base) => (
  <ObjectFrame defaultWidth={28} defaultHeight={100} layer="PHYSICAL" ariaLabel={base.ariaLabel ?? 'Directional Aisle'} {...base}>
    {({ w, h, isDisabled }) => {
      const cx = w / 2, head = m(w * 0.9, h * 0.3);
      return (
        <path d={`M ${cx} ${h - 2} V ${2 + head * 0.4} M ${cx - head / 2} ${2 + head * 0.75} L ${cx} 2 L ${cx + head / 2} ${2 + head * 0.75}`}
          fill="none" stroke={isDisabled ? '#CBD5E1' : '#334155'} strokeWidth={m(2.4, Math.max(1.2, w * 0.12))}
          strokeLinecap="round" strokeLinejoin="round" />
      );
    }}
  </ObjectFrame>
);

// ── Equipment ───────────────────────────────────────────────────────────────
export const AmanoObject = makeObject({
  name: 'Amano', defaultWidth: 72, defaultHeight: 40, fill: '#FFFFFF',
  motif: (w, h, stroke) => <circle cx={w / 2} cy={h / 2} r={m(w, h) * 0.24} fill={stroke} opacity={0.85} />,
});

export const FurnaceObject = makeObject({
  name: 'Furnace', defaultWidth: 64, defaultHeight: 64, fill: '#FEF2F2',
  motif: (w, h) => (
    <g stroke="#B91C1C" strokeWidth={1} fill="none">
      <rect x={w * 0.2} y={h * 0.2} width={w * 0.6} height={h * 0.6} rx={2} />
      <path d={`M ${w * 0.38} ${h * 0.68} q ${w * 0.04} ${-h * 0.18} ${w * 0.12} ${-h * 0.3} q ${w * 0.08} ${h * 0.12} ${w * 0.12} ${h * 0.3}`} />
    </g>
  ),
});

export const DryingUnitObject = makeObject({
  name: 'Drying Unit', defaultWidth: 70, defaultHeight: 56, fill: '#FFFBEB',
  motif: (w, h) => (
    <g stroke="#B45309" strokeWidth={1} fill="none">
      {[0.3, 0.5, 0.7].map((f) => <path key={f} d={`M ${w * f} ${h * 0.78} c ${-w * 0.06} ${-h * 0.14} ${w * 0.06} ${-h * 0.28} 0 ${-h * 0.5}`} />)}
    </g>
  ),
});

export const UltrasonicUnitObject = makeObject({
  name: 'Ultrasonic Unit', defaultWidth: 64, defaultHeight: 48, fill: '#EFF6FF',
  motif: (w, h) => (
    <g stroke="#1D4ED8" strokeWidth={1} fill="none">
      <rect x={w * 0.14} y={h * 0.18} width={w * 0.72} height={h * 0.64} rx={3} fill="#DBEAFE" />
      {[0.22, 0.32].map((r) => <path key={r} d={`M ${w * (0.5 - r)} ${h * 0.5} a ${w * r} ${h * r} 0 0 1 ${w * r * 2} 0`} />)}
    </g>
  ),
});

export const SprayStationObject = makeObject({
  name: 'Spray Station', defaultWidth: 72, defaultHeight: 72, fill: '#F0FDFA',
  motif: (w, h) => (
    <g stroke="#0F766E" strokeWidth={1} fill="none">
      <circle cx={w * 0.3} cy={h * 0.5} r={m(w, h) * 0.08} fill="#0F766E" />
      {[-0.18, 0, 0.18].map((d) => <line key={d} x1={w * 0.38} y1={h * 0.5} x2={w * 0.78} y2={h * (0.5 + d)} strokeDasharray="2 2" />)}
    </g>
  ),
});

export const MixingUnitObject = makeObject({
  name: 'Mixing Unit', defaultWidth: 60, defaultHeight: 60, fill: '#F5F3FF',
  motif: (w, h) => {
    const r = m(w, h) * 0.3;
    return (
      <g stroke="#6D28D9" strokeWidth={1} fill="none">
        <circle cx={w / 2} cy={h / 2} r={r} />
        <path d={`M ${w / 2 - r * 0.7} ${h / 2} L ${w / 2 + r * 0.7} ${h / 2} M ${w / 2} ${h / 2 - r * 0.7} L ${w / 2} ${h / 2 + r * 0.7}`} />
      </g>
    );
  },
});

const tank = (name: string, fill: string, ink: string, extra?: (w: number, h: number) => React.ReactNode) =>
  makeObject({
    name, defaultWidth: 52, defaultHeight: 52, fill, radius: 6,
    motif: (w, h) => (
      <g stroke={ink} strokeWidth={1} fill="none">
        <ellipse cx={w / 2} cy={h / 2} rx={w * 0.34} ry={h * 0.34} />
        {extra?.(w, h)}
      </g>
    ),
  });
export const HotWaterTankObject = tank('Hot Water Tank', '#FFF1F2', '#BE123C', (w, h) => (
  <path d={`M ${w * 0.38} ${h * 0.58} q ${w * 0.06} ${-h * 0.1} ${w * 0.12} 0 t ${w * 0.12} 0`} />
));
export const OverflowTankObject = tank('Overflow Tank', '#F0F9FF', '#0369A1', (w, h) => (
  <path d={`M ${w * 0.3} ${h * 0.5} H ${w * 0.7} M ${w * 0.6} ${h * 0.4} L ${w * 0.7} ${h * 0.5} L ${w * 0.6} ${h * 0.6}`} />
));
export const StorageTankObject = tank('Storage Tank', '#F8FAFC', '#475569', (w, h) => (
  <ellipse cx={w / 2} cy={h / 2} rx={w * 0.18} ry={h * 0.18} />
));

export const BombCageObject = makeObject({
  name: 'Lồng bom', defaultWidth: 56, defaultHeight: 90, fill: '#F8FAFC',
  motif: (w, h, stroke) => (
    <g stroke={stroke} strokeWidth={0.8} opacity={0.6}>
      {Array.from({ length: 5 }).map((_, i) => <line key={`v${i}`} x1={(w / 6) * (i + 1)} y1={3} x2={(w / 6) * (i + 1)} y2={h - 3} />)}
      {Array.from({ length: 3 }).map((_, i) => <line key={`h${i}`} x1={3} y1={(h / 4) * (i + 1)} x2={w - 3} y2={(h / 4) * (i + 1)} />)}
    </g>
  ),
});

export const CuttingStationObject = makeObject({
  name: 'Cutting Station', defaultWidth: 96, defaultHeight: 40, fill: '#FFFFFF',
  motif: (w, h) => (
    <g stroke="#475569" strokeWidth={1} fill="none">
      <circle cx={w * 0.2} cy={h * 0.5} r={m(w, h) * 0.18} />
      <line x1={w * 0.2 - m(w, h) * 0.26} y1={h * 0.5} x2={w * 0.2 + m(w, h) * 0.26} y2={h * 0.5} />
    </g>
  ),
});

export const GenericMachineObject: React.FC<FactoryObjectBaseProps & LabelProps & { unmapped?: boolean }> = ({
  label, unmapped = true, ...base
}) => (
  <ObjectFrame defaultWidth={64} defaultHeight={48} layer="PRODUCTION" ariaLabel={base.ariaLabel ?? label ?? 'Generic Machine'} {...base}>
    {({ w, h, isDisabled }) => {
      const s = m(w, h);
      return (
        <g>
          <rect x={0.6} y={0.6} width={w - 1.2} height={h - 1.2} rx={2} fill={isDisabled ? '#F8FAFC' : P.surfaceMuted}
            stroke={isDisabled ? '#CBD5E1' : P.strokeStrong} strokeWidth={1.1} />
          <rect x={w * 0.2} y={h * 0.2} width={w * 0.6} height={h * 0.6} rx={1.5} fill="none" stroke={P.stroke} strokeWidth={0.8} strokeDasharray="2.5 2" />
          {s >= 14 && <text x={w / 2} y={h / 2} textAnchor="middle" dominantBaseline="central" fontSize={m(14, s * 0.42)} fontWeight={600} fill={P.label}>?</text>}
          {unmapped && s >= 18 && <circle cx={w - 4} cy={4} r={2.6} fill="#F59E0B" stroke="#FFFFFF" strokeWidth={0.8} />}
        </g>
      );
    }}
  </ObjectFrame>
);

// ── Furniture ───────────────────────────────────────────────────────────────
export const TransferTableObject = makeObject({ name: 'Transfer Table', defaultWidth: 52, defaultHeight: 130, fill: '#F8FAFC' });
export const SortingTableObject = makeObject({ name: 'Sorting Table SA/B4', defaultWidth: 176, defaultHeight: 52, fill: '#FFFFFF' });
export const QCWorkbenchObject = makeObject({
  name: 'QC Workbench', defaultWidth: 150, defaultHeight: 40, fill: '#F0FDF4',
  motif: (w, h) => <circle cx={w - m(w, h) * 0.45} cy={h / 2} r={m(w, h) * 0.2} fill="none" stroke="#15803D" strokeWidth={1} />,
});
export const PackingTableObject = makeObject({
  name: 'Packing Table', defaultWidth: 140, defaultHeight: 70, fill: '#FFFBEB',
  motif: (w, h) => (
    <g stroke="#92400E" strokeWidth={0.9} fill="none">
      <rect x={w * 0.12} y={h * 0.25} width={w * 0.22} height={h * 0.5} />
      <line x1={w * 0.12} y1={h * 0.5} x2={w * 0.34} y2={h * 0.5} />
    </g>
  ),
});
