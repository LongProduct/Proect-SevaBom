import React from 'react';
import { NAV_PALETTE, NavParams, isLinear } from '../../utils/navigation';

export type NavDetail = 'bg' | 'line' | 'full';

/** One chevron "›" centred at (x, y) pointing +x (dir 1) or −x (dir −1). */
const Chevron: React.FC<{ x: number; y: number; a: number; dir: 1 | -1; color: string; sw: number }> = ({ x, y, a, dir, color, sw }) => (
  <polyline points={`${x - (dir * a) / 2},${y - a} ${x + (dir * a) / 2},${y} ${x - (dir * a) / 2},${y + a}`}
    fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
);

/**
 * Navigation Layer V2 — Soft Green Walkway drawing (no motion, light strokes only).
 * Local frame: length along +x ("forward"). `detail` follows semantic zoom:
 * bg = walkway background only, line = + dashed centre line, full = + direction arrows.
 */
export const NavigationPath: React.FC<{
  width: number; height: number; params: NavParams; detail?: NavDetail; showDemo?: boolean;
}> = ({ width: w, height: h, params: p, detail = 'full', showDemo = false }) => {
  const c = NAV_PALETTE[p.color] ?? NAV_PALETTE.green;
  const demo = p.source === 'demo';
  const tag = showDemo && demo && detail !== 'bg' && Math.min(w, h) >= 16 ? (
    <text x={6} y={Math.min(11, h - 3)} fontSize={9} fontWeight={600} fill={c.arrow} opacity={0.85} data-nav-demo="">demo</text>
  ) : null;
  const common = { width: w, height: h, viewBox: `0 0 ${w} ${h}`, overflow: 'visible' as const, 'data-nav-path': p.kind, 'data-nav-source': p.source, 'data-nav-detail': detail, 'data-nav-arrow': p.arrow };

  if (p.kind === 'arrow') {
    if (detail === 'bg') return <svg {...common} aria-hidden="true" />;
    const y = h / 2, head = Math.min(h * 0.42, w * 0.3), sw = Math.max(2, h * 0.11);
    const fwd = p.arrow !== 'backward', both = p.arrow === 'both';
    return (
      <svg {...common} aria-label="Mũi tên hướng đi">
        <rect x={0} y={0} width={w} height={h} rx={Math.min(8, h / 3)} fill={c.bg} />
        <line x1={both || !fwd ? head * 0.9 + 4 : 6} y1={y} x2={both || fwd ? w - head * 0.9 - 4 : w - 6} y2={y} stroke={c.arrow} strokeWidth={sw} strokeLinecap="round" />
        {(fwd || both) && <polyline points={`${w - 6 - head},${y - head * 0.8} ${w - 6},${y} ${w - 6 - head},${y + head * 0.8}`} fill="none" stroke={c.arrow} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />}
        {(!fwd || both) && <polyline points={`${6 + head},${y - head * 0.8} 6,${y} ${6 + head},${y + head * 0.8}`} fill="none" stroke={c.arrow} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />}
        {tag}
      </svg>
    );
  }

  if (p.kind === 'entrance') {
    const label = p.entrance === 'in' ? 'LỐI VÀO' : p.entrance === 'out' ? 'LỐI RA' : 'VÀO / RA';
    const fs = Math.max(7, Math.min(12, h * 0.32));
    return (
      <svg {...common} aria-label={`Lối vào / ra: ${label}`}>
        <rect x={0} y={0} width={w} height={h} rx={Math.min(8, h / 3)} fill={c.bg} stroke={c.line} strokeOpacity={0.5} strokeWidth={0.75} />
        {detail !== 'bg' && <>
          <rect x={5} y={h * 0.22} width={Math.min(h * 0.42, 16)} height={h * 0.56} rx={1.5} fill="none" stroke={c.arrow} strokeWidth={1.4} />
          <line x1={5} y1={h * 0.78} x2={5 + Math.min(h * 0.42, 16)} y2={h * 0.78} stroke={c.arrow} strokeWidth={1.4} />
          <text x={(w + Math.min(h * 0.42, 16) + 8) / 2} y={h / 2 + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={700} fill={c.arrow} letterSpacing={0.4}>{label}</text>
        </>}
        {tag}
      </svg>
    );
  }

  if (isLinear(p.kind)) {
    const y = h / 2, sw = Math.max(1.1, h * 0.045), dash = Math.max(6, h * 0.28);
    const spacing = Math.max(90, h * 2.6), n = Math.max(1, Math.floor(w / spacing));
    const a = Math.max(3, h * (p.arrow === 'both' ? 0.13 : 0.2)), asw = Math.max(1.6, h * 0.065);
    const marks = Array.from({ length: n }, (_, k) => ((k + 0.5) * w) / n);
    return (
      <svg {...common} aria-label="Lối đi">
        <rect x={0} y={0} width={w} height={h} rx={Math.min(6, h / 4)} fill={c.bg} stroke={c.line} strokeOpacity={0.35} strokeWidth={0.75} />
        {detail !== 'bg' && p.centerLine && <line x1={Math.min(8, w / 4)} y1={y} x2={w - Math.min(8, w / 4)} y2={y} stroke={c.line} strokeWidth={sw} strokeDasharray={`${dash} ${dash * 0.8}`} strokeLinecap="round" />}
        {detail === 'full' && p.arrow !== 'none' && marks.map((x, i) => (
          <g key={i}>
            {p.arrow === 'both' ? <>
              <Chevron x={x} y={h * 0.27} a={a} dir={-1} color={c.arrow} sw={asw} />
              <Chevron x={x} y={h * 0.73} a={a} dir={1} color={c.arrow} sw={asw} />
            </> : <Chevron x={x} y={y} a={a} dir={p.arrow === 'backward' ? -1 : 1} color={c.arrow} sw={asw} />}
          </g>
        ))}
        {tag}
      </svg>
    );
  }

  // Junctions: Corner / T / Cross
  const t = Math.min(p.thickness, w, h), cx = w / 2, cy = h / 2;
  const arms = [
    p.arms.w && { x: 0, y: cy - t / 2, w: cx, h: t, end: [0, cy] as const },
    p.arms.e && { x: cx, y: cy - t / 2, w: w - cx, h: t, end: [w, cy] as const },
    p.arms.n && { x: cx - t / 2, y: 0, w: t, h: cy, end: [cx, 0] as const },
    p.arms.s && { x: cx - t / 2, y: cy, w: t, h: h - cy, end: [cx, h] as const },
  ].filter(Boolean) as { x: number; y: number; w: number; h: number; end: readonly [number, number] }[];
  const sw = Math.max(1.1, t * 0.045), dash = Math.max(6, t * 0.28);
  return (
    <svg {...common} aria-label="Nút giao lối đi">
      <g fill={c.bg}>
        <rect x={cx - t / 2} y={cy - t / 2} width={t} height={t} rx={Math.min(6, t / 4)} />
        {arms.map((r, i) => <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} />)}
      </g>
      {detail !== 'bg' && p.centerLine && arms.map((r, i) => (
        <line key={i} x1={cx} y1={cy} x2={r.end[0]} y2={r.end[1]} stroke={c.line} strokeWidth={sw} strokeDasharray={`${dash} ${dash * 0.8}`} strokeLinecap="round" />
      ))}
      {detail === 'full' && p.arrow !== 'none' && arms.map((r, i) => {
        const horizontal = r.end[1] === cy && r.end[0] !== cx;
        const mx = (cx + r.end[0]) / 2, my = (cy + r.end[1]) / 2;
        const outward = (horizontal ? r.end[0] - cx : r.end[1] - cy) > 0 ? 1 : -1;
        const dir = (p.arrow === 'backward' ? -outward : outward) as 1 | -1;
        return (
          <g key={`a${i}`} transform={horizontal ? undefined : `rotate(90 ${mx} ${my})`}>
            <Chevron x={mx} y={my} a={Math.max(3, t * 0.18)} dir={dir} color={c.arrow} sw={Math.max(1.6, t * 0.06)} />
          </g>
        );
      })}
      {tag}
    </svg>
  );
};
