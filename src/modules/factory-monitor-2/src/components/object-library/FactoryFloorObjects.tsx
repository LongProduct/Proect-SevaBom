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
/* Machines & auxiliary equipment (Amano, Furnace, Dryer, Ultrasonic, Spray, Mixing, tanks, Lồng bom,
   Generic) are drawn by the V2 Machine Base Component — see MachineV2.tsx. */

// ── Furniture: Cutting Station, Transfer / Sorting / QC / Packing tables → WorkstationV2.tsx ──
