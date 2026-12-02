/**
 * Parametric workstation → Seat positions. Shared by the Workstation Playground
 * (preview) and the Builder (seat generation), so both always agree.
 * Geometry follows the Workstation V2 drawing: the long axis is the bench length,
 * side A is the front edge (bottom in horizontal frame), side B the back edge.
 */
export interface WorkstationSeatConfig {
  kind: 'single' | 'double';
  seatsA: number;
  seatsB?: number;
  /** single bench: side the operators sit on */
  facing?: 'A' | 'B';
  /** centre-to-centre distance between Seats (canvas px); default = even spread */
  spacing?: number;
  /** gap between bench edge and Seat node */
  gap?: number;
}
export interface SeatPosition { x: number; y: number; side: 'A' | 'B'; index: number }
const NODE = 44;

export function workstationSeatPositions(
  box: { x: number; y: number; w: number; h: number; rotation?: number },
  cfg: WorkstationSeatConfig,
): SeatPosition[] {
  const vertical = box.h > box.w * 1.15;
  const L = vertical ? box.h : box.w, D = vertical ? box.w : box.h;
  const gap = cfg.gap ?? 4;
  const sides: { side: 'A' | 'B'; n: number }[] = cfg.kind === 'double'
    ? [{ side: 'A', n: cfg.seatsA }, { side: 'B', n: cfg.seatsB ?? 0 }]
    : [{ side: cfg.facing ?? 'A', n: cfg.seatsA }];
  const out: SeatPosition[] = [];
  const rad = ((box.rotation ?? 0) * Math.PI) / 180;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  for (const { side, n } of sides) {
    const count = Math.max(0, Math.floor(n));
    const pitch = cfg.spacing && cfg.spacing > 0 ? cfg.spacing : L / Math.max(1, count);
    for (let i = 0; i < count; i++) {
      // local (u along length, v across depth); seat centre outside the edge
      const u = L / 2 + (i - (count - 1) / 2) * pitch;
      const v = side === 'A' ? D + gap + NODE / 2 : -gap - NODE / 2;
      // horizontal frame → box coords (vertical benches are drawn rotated +90°)
      let px = vertical ? box.x + (box.w - v) : box.x + u;
      let py = vertical ? box.y + u : box.y + v;
      if (rad) {
        const dx = px - cx, dy = py - cy;
        px = cx + dx * Math.cos(rad) - dy * Math.sin(rad);
        py = cy + dx * Math.sin(rad) + dy * Math.cos(rad);
      }
      out.push({ x: Math.round(px - NODE / 2), y: Math.round(py - NODE / 2), side, index: i });
    }
  }
  return out;
}
