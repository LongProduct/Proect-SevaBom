/**
 * SEVAGO Factory Machine Library V2 — SVG assets.
 * Visual Source of Truth: SEVAGO_Machine_Library_V2.html (approved concept).
 * The builder functions and every asset below are ported verbatim from that
 * file; only the CSS motion class names carry an `mv2-` prefix so they cannot
 * collide with the host page (keyframes live in index.css).
 * ViewBox: 0 0 130 136.
 */

export type MachineVariant =
  | 'cnc' | 'chain' | 'htj' | 'wire' | 'rolling' | 'weld' | 'form'
  | 'laser' | 'puk' | 'polish' | 'cut'
  | 'casting' | 'wax' | 'resin'
  | 'ultra' | 'spray' | 'mix'
  | 'furnace' | 'dryer'
  | 'hotwater' | 'overflow' | 'tank' | 'amano' | 'drum'
  | 'generic';

export interface MachineVariantInfo {
  variant: MachineVariant;
  name: string;
  group: string;
  motion: string;
}

/** The approved machine components (V2.1: 24 + HTJ Machine), in catalogue order. */
export const MACHINE_V2_CATALOG: MachineVariantInfo[] = [
  ['HTJ CNC', 'HTJ – Sản xuất vàng', 'cnc', 'Trục gia công quay'],
  ['HTJ Dây', 'HTJ – Sản xuất vàng', 'chain', 'Cuộn dây và luồng dây chuyển động'],
  ['Máy HTJ', 'HTJ – Sản xuất vàng', 'htj', 'Băng dẫn, đầu gia công và luồng dây chuyển động'],
  ['Máy kéo dây', 'HTJ – Sản xuất vàng', 'wire', 'Dây chạy qua con lăn'],
  ['Máy cán vàng', 'HTJ – Sản xuất vàng', 'rolling', 'Hai trục cán quay'],
  ['Máy hàn dây', 'HTJ – Sản xuất vàng', 'weld', 'Xung sáng tại điểm hàn'],
  ['Máy tạo hình', 'HTJ – Sản xuất vàng', 'form', 'Đầu ép chuyển động'],
  ['Máy Laser', 'Gia công', 'laser', 'Đầu gia công dịch chuyển'],
  ['Máy PUK', 'Gia công', 'puk', 'Xung sáng tại đầu hàn'],
  ['Máy đánh bóng', 'Gia công', 'polish', 'Bánh đánh bóng quay'],
  ['Máy cắt ru', 'Gia công', 'cut', 'Lưỡi cắt quay'],
  ['Máy đúc', 'Đúc & tạo hình', 'casting', 'Hiệu ứng buồng gia nhiệt'],
  ['Máy bơm sáp', 'Đúc & tạo hình', 'wax', 'Đầu ép tiến lùi'],
  ['Máy Resin', 'Đúc & tạo hình', 'resin', 'Bàn in chuyển động'],
  ['Máy siêu âm', 'Xử lý bề mặt', 'ultra', 'Sóng nước và bọt nhỏ'],
  ['Thiết bị xịt', 'Xử lý bề mặt', 'spray', 'Các hạt phun chuyển động'],
  ['Máy khuấy', 'Xử lý bề mặt', 'mix', 'Cánh khuấy quay'],
  ['Lò nung', 'Xử lý nhiệt', 'furnace', 'Ánh nhiệt thay đổi nhẹ'],
  ['Máy sấy', 'Xử lý nhiệt', 'dryer', 'Luồng khí nóng'],
  ['Bể nước nóng', 'Thiết bị phụ trợ', 'hotwater', 'Sóng nhiệt nhẹ'],
  ['Bồn tràn', 'Thiết bị phụ trợ', 'overflow', 'Luồng nước qua bồn'],
  ['Bồn chứa', 'Thiết bị phụ trợ', 'tank', 'Mức chất lỏng minh họa'],
  ['Amano', 'Thiết bị phụ trợ', 'amano', 'Quạt hút quay'],
  ['Lồng bom', 'Thiết bị phụ trợ', 'drum', 'Lồng quay'],
  ['Máy tùy chỉnh', 'Khác', 'generic', 'Đèn trạng thái'],
].map(([name, group, variant, motion]) => ({ name, group, variant: variant as MachineVariant, motion }));

/** Machine status colours (V2): machines are only ON or OFF. */
export const MACHINE_STATUS_COLOR = { ON: '#16a34a', OFF: '#ea580c' } as const;

// ── verbatim V2 primitives ────────────────────────────────────────────────────
const rect = (x: number, y: number, w: number, h: number, f = '#dce3e8', r = 3, stroke = '#8797a6') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${stroke}" stroke-width=".8"/>`;
const circle = (x: number, y: number, r: number, f: string, s = '#8797a6', cl = '') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" class="${cl}" stroke-width=".8"/>`;
const path = (d: string, s = '#64748b', w = 1.5, cl = '') =>
  `<path d="${d}" stroke="${s}" stroke-width="${w}" class="${cl}" fill="none" stroke-linecap="round"/>`;
const casing = (x = 15, y = 12, w = 100, h = 100) =>
  rect(x + 3, y + 4, w, h, '#bec9d2', 5) + rect(x, y, w, h, '#e4e9ed', 5) + rect(x + 5, y + 5, w - 10, h - 12, '#f1f4f6', 3, '#b9c4cd');
const panel = (x: number, y: number, w = 14, h = 28) =>
  rect(x, y, w, h, '#34485a', 2, '#34485a') + rect(x + 3, y + 3, w - 6, h * 0.35, '#a6d9c0', 1, 'none') +
  circle(x + w / 2, y + h * 0.65, 2, '#8ed0a2', 'none') + circle(x + w / 2, y + h * 0.86, 1.6, '#d6a771', 'none');
const rotor = (x: number, y: number, r: number, gold = false, cl = 'mv2-rot') =>
  `<g class="${cl}">${circle(x, y, r, '#64798b')}${circle(x, y, r - 4, gold ? '#d9ba69' : '#b7c5cf')}${[0, 1, 2, 3]
    .map((k) => `<path d="M${x} ${y - r + 5} L${x} ${y - 4}" stroke="${gold ? '#f2dca1' : '#eef2f5'}" stroke-width="4" transform="rotate(${k * 90} ${x} ${y})"/>`)
    .join('')}${circle(x, y, 4, '#425668')}</g>`;
const vent = (x: number, y: number, w: number, n = 5) =>
  Array.from({ length: n }, (_, i) => path(`M${x + (i * w) / n} ${y} v7`, '#8b9ba9', 2)).join('');
const water = (x: number, y: number, w: number, h: number, hot = false) =>
  rect(x, y, w, h, '#60798b', 4) + rect(x + 5, y + 5, w - 10, h - 10, hot ? '#d9b6a0' : '#b4dce6', 3) +
  Array.from({ length: 4 }, (_, i) =>
    path(`M${x + 10} ${y + 12 + (i * (h - 20)) / 4} q6 -4 12 0 t12 0 t12 0 t12 0`, hot ? '#c77d49' : '#6eaebf', 1.2, 'mv2-wave')).join('');

/** Static SVG markup (inner content of a 130×136 viewBox) for one machine variant. */
/**
 * HTJ Machine — verbatim body of SEVAGO_HTJ_Machine.html (viewBox 0 0 240 280), without its
 * demo runtime group / caption. Only the motion classes carry the `mv2-htj-` prefix and the
 * screen's element id became a class (ids would repeat on the canvas). The drawing is placed
 * in the V2 frame at uniform scale 0.5 so the shared runtime overlay keeps the V2.1 proportions.
 */
export const HTJ_MACHINE_SVG = "<rect x=\"24\" y=\"18\" width=\"196\" height=\"218\" rx=\"11\" fill=\"#aebdc5\" stroke=\"#94a3b8\"/><rect x=\"20\" y=\"13\" width=\"196\" height=\"218\" rx=\"11\" fill=\"#edf1ee\" stroke=\"#82938b\" stroke-width=\"1.5\"/><rect x=\"27\" y=\"20\" width=\"182\" height=\"204\" rx=\"8\" fill=\"#c7d9ac\" stroke=\"#91a580\"/><rect x=\"45\" y=\"43\" width=\"128\" height=\"135\" rx=\"5\" fill=\"#9eb47d\" stroke=\"#6f8565\" stroke-width=\"1.5\"/><rect x=\"50\" y=\"50\" width=\"64\" height=\"79\" rx=\"4\" fill=\"#b9cd94\" stroke=\"#81966e\"/><path d=\"M50 104 H114\" stroke=\"#81966e\"/><circle cx=\"91\" cy=\"114\" r=\"3.5\" fill=\"#52665e\"/><path d=\"M72 18 H119 V43\" stroke=\"#394d51\" stroke-width=\"9\" fill=\"none\" stroke-linejoin=\"round\"/><rect x=\"65\" y=\"9\" width=\"9\" height=\"21\" rx=\"3\" fill=\"#52666c\" stroke=\"#34474c\"/><rect x=\"116\" y=\"13\" width=\"10\" height=\"36\" rx=\"2\" fill=\"#52666c\" stroke=\"#34474c\"/><rect x=\"150\" y=\"28\" width=\"11\" height=\"19\" rx=\"2\" fill=\"#52666c\" stroke=\"#34474c\"/><rect x=\"111\" y=\"43\" width=\"58\" height=\"17\" rx=\"3\" fill=\"#394e54\"/><rect x=\"111\" y=\"59\" width=\"15\" height=\"51\" rx=\"2\" fill=\"#52666c\"/><rect x=\"135\" y=\"62\" width=\"24\" height=\"26\" rx=\"2\" fill=\"#cbd5d9\" stroke=\"#82949c\"/><circle cx=\"147\" cy=\"72\" r=\"3.5\" fill=\"#647780\"/><path d=\"M147 88 V105\" stroke=\"#475b62\" stroke-width=\"9\"/><path d=\"M161 104 H187\" stroke=\"#34474c\" stroke-width=\"13\"/><rect x=\"157\" y=\"88\" width=\"15\" height=\"31\" rx=\"2\" fill=\"#b9c7ce\" stroke=\"#82949c\"/><circle cx=\"164\" cy=\"96\" r=\"2\" fill=\"#647780\"/><circle cx=\"164\" cy=\"111\" r=\"2\" fill=\"#647780\"/><rect x=\"183\" y=\"54\" width=\"20\" height=\"91\" rx=\"5\" fill=\"#8297a4\" stroke=\"#52666c\"/><rect x=\"186\" y=\"57\" width=\"14\" height=\"85\" rx=\"4\" fill=\"#c5d3dc\"/><path class=\"mv2-htj-wheel\" d=\"M193 61 V138\" stroke=\"#f5f8fa\" stroke-width=\"9\" stroke-dasharray=\"8 4\" opacity=\".8\"/><path d=\"M41 93 H61\" stroke=\"#52666c\" stroke-width=\"8\" stroke-linecap=\"round\"/><path d=\"M89 145 C90 126 57 95 64 66 C71 43 102 47 112 66 L130 94\" stroke=\"#7f9696\" stroke-width=\"10\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M89 145 C90 126 57 95 64 66 C71 43 102 47 112 66 L130 94\" stroke=\"#e6eded\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/><g class=\"mv2-htj-head\"><rect x=\"124\" y=\"91\" width=\"17\" height=\"11\" rx=\"2\" fill=\"#8297a4\" stroke=\"#475b62\" transform=\"rotate(35 132 97)\"/><circle cx=\"143\" cy=\"107\" r=\"6\" fill=\"#62767d\" stroke=\"#34474c\"/><rect x=\"118\" y=\"115\" width=\"39\" height=\"15\" rx=\"3\" fill=\"#b9cd94\" stroke=\"#6f8565\"/><rect x=\"108\" y=\"133\" width=\"49\" height=\"10\" rx=\"2\" fill=\"#71867d\" stroke=\"#475b62\"/></g><rect x=\"81\" y=\"140\" width=\"12\" height=\"12\" rx=\"2\" fill=\"#647780\" stroke=\"#475b62\"/><path class=\"mv2-htj-wire\" d=\"M94 145 Q106 142 121 131 L143 111\" stroke=\"#c5a35a\" stroke-width=\"2.5\" stroke-dasharray=\"4 2\" fill=\"none\"/><rect x=\"81\" y=\"158\" width=\"68\" height=\"17\" rx=\"2\" fill=\"#71867d\" stroke=\"#475b62\"/><path d=\"M32 155 H47 L66 177 H168 L190 155 H204 V204 H32 Z\" fill=\"#4c6069\" stroke=\"#34474c\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M39 195 L66 177 H168 L197 195 Z\" fill=\"#5f737b\"/><rect x=\"45\" y=\"207\" width=\"146\" height=\"17\" rx=\"4\" fill=\"#dce3df\" stroke=\"#81966e\"/><circle cx=\"56\" cy=\"215\" r=\"4\" fill=\"#ad6965\" stroke=\"#647780\"/><circle cx=\"68\" cy=\"215\" r=\"4\" fill=\"#bf7470\" stroke=\"#647780\"/><circle cx=\"80\" cy=\"215\" r=\"3\" fill=\"#647780\"/><rect x=\"99\" y=\"210\" width=\"43\" height=\"10\" rx=\"2\" fill=\"#475b62\"/><rect class=\"mv2-htj-glow mv2-htj-screen\" x=\"102\" y=\"213\" width=\"37\" height=\"4\" rx=\"1\" fill=\"#a6d9b9\"/><circle cx=\"175\" cy=\"215\" r=\"4\" fill=\"#ad6965\" stroke=\"#647780\"/>";
export const HTJ_MACHINE_TRANSFORM = 'translate(5 3) scale(0.5)';

export function machineAssetMarkup(t: MachineVariant): string {
  switch (t) {
    case 'htj': return `<g transform="${HTJ_MACHINE_TRANSFORM}">${HTJ_MACHINE_SVG}</g>`;
    case 'cnc': return casing() + rect(23, 21, 65, 69, '#354b5b', 4) + rect(28, 26, 55, 59, '#aec5cd', 3) + rotor(55, 55, 21, true) + path('M30 36 H79 V74', '#e6f0f1', 2) + panel(94, 25) + vent(29, 99, 70, 8);
    case 'chain': return casing() + rect(22, 22, 86, 67, '#c8d4dc') + rotor(43, 43, 19, true) + rect(71, 22, 31, 47, '#758a99') + rotor(86, 36, 10, false, 'mv2-fastrot') + rotor(86, 57, 9) + path('M43 62 V79 H86 V65', '#b58b39', 3, 'mv2-flow') + panel(25, 91, 31, 16);
    case 'wire': return casing(10, 22, 110, 82) + rect(17, 30, 96, 49, '#c3cfd7') + [0, 1, 2, 3].map((i) => rotor(29 + i * 24, 53, 11, i === 0)).join('') + path('M17 53 H113', '#d5af57', 2.5, 'mv2-flow') + panel(78, 83, 32, 15);
    case 'rolling': return casing(10, 18, 110, 91) + rect(20, 28, 90, 54, '#3e5667') + [0, 1].map((i) => `<g>${rect(27 + i * 44, 33, 33, 44, '#c6d1d9', 7)}${[0, 1, 2, 3, 4].map((j) => path(`M${31 + i * 44} ${39 + j * 7} h25`, '#8295a5', 1.5, 'mv2-flow')).join('')}</g>`).join('') + rect(60, 39, 9, 33, '#d9b45e', 1) + rotor(29, 94, 8) + panel(84, 86, 24, 16);
    case 'weld': return casing(12, 16, 106, 96) + rect(20, 23, 84, 60, '#b3c9d2') + rotor(40, 49, 16, true) + rect(65, 30, 30, 22, '#546c7c') + path('M40 65 H80 V52', '#c59d4f', 3, 'mv2-flow') + circle(80, 65, 7, '#f4bd4d', 'none', 'mv2-flash') + panel(76, 88, 27, 17);
    case 'form': return casing() + rect(26, 23, 78, 69, '#91a5b3') + rect(36, 68, 58, 18, '#4a6476') + `<g class="mv2-press">${rect(42, 33, 46, 22, '#d7e0e7')}${rect(58, 49, 14, 17, '#64798b')}</g>` + rect(43, 69, 44, 5, '#d8b45b') + panel(27, 94, 30, 13);
    case 'laser': return casing() + rect(23, 20, 68, 71, '#354b5b') + rect(29, 26, 56, 59, '#a9c5d1') + path('M34 37 H79', '#64798b', 4) + `<g class="mv2-scan">${rect(35, 31, 17, 17, '#657b8c')}${path('M43 48 V69', '#d4a44f', 1.5)}${circle(43, 69, 4, '#ffd35b', 'none', 'mv2-flash')}</g>` + rect(37, 72, 40, 6, '#d4bd82') + panel(96, 25) + vent(27, 99, 74, 7);
    case 'puk': return casing(9, 22, 112, 79) + rect(16, 29, 39, 42, '#d1dce4') + panel(22, 34, 26, 29) + rect(64, 32, 48, 42, '#8da3b1') + path('M55 60 Q72 78 85 52', '#546d7c', 3) + path('M90 33 L85 52', '#334155', 5) + circle(85, 56, 5, '#f7c24d', 'none', 'mv2-flash') + rect(64, 63, 43, 5, '#d8b872');
    case 'polish': return casing(8, 30, 114, 66) + rect(16, 39, 98, 45, '#8195a4') + rect(48, 43, 34, 37, '#4c6577', 5) + rotor(29, 62, 18, false, 'mv2-fastrot') + rotor(101, 62, 18, false, 'mv2-fastrot') + rect(56, 88, 18, 4, '#34485a');
    case 'cut': return casing(12, 17, 106, 93) + rect(20, 25, 90, 63, '#a5b8c4') + rotor(79, 56, 25, false, 'mv2-fastrot') + rect(27, 37, 24, 40, '#687e8e') + path('M32 57 H59', '#c5a052', 5, 'mv2-slide') + panel(26, 91, 28, 13);
    case 'casting': return casing() + rect(23, 20, 72, 76, '#34485a', 5) + circle(59, 57, 29, '#b2c1cc') + circle(59, 57, 23, '#6b6259') + circle(59, 57, 17, '#d39756', 'none', 'mv2-heat') + circle(59, 57, 9, '#f2c877', 'none', 'mv2-heat') + panel(99, 23, 11, 31);
    case 'wax': return casing(12, 19, 106, 90) + rect(22, 26, 86, 32, '#859baa') + rect(28, 33, 74, 17, '#d7e1e8') + `<g class="mv2-press">${rect(53, 48, 24, 26, '#64798b')}${rect(61, 70, 8, 10, '#b9c6ce')}</g>` + rect(36, 85, 58, 11, '#c5a887') + panel(95, 63, 14, 30);
    case 'resin': return casing() + rect(25, 20, 80, 78, '#d5aa57', 5) + rect(32, 27, 66, 64, '#e8c77d', 4) + rect(39, 63, 52, 21, '#8b7857') + `<g class="mv2-press">${rect(42, 41, 46, 13, '#5b6f7c')}${rect(56, 24, 18, 19, '#a4b2b9')}</g>` + panel(44, 99, 43, 12);
    case 'ultra': return casing(8, 25, 114, 82) + water(15, 32, 100, 51) + circle(36, 58, 3, '#e9f7fa', 'none', 'mv2-bubble') + circle(62, 66, 3, '#e9f7fa', 'none', 'mv2-bubble2') + circle(94, 56, 2.5, '#e9f7fa', 'none', 'mv2-bubble') + panel(21, 88, 34, 13) + circle(102, 94, 5, '#64798b');
    case 'spray': return casing() + rect(23, 23, 84, 67, '#9eb2bf') + rect(28, 30, 74, 52, '#d9e3e9') + path('M41 36 L56 49', '#536f80', 5) + [0, 1, 2, 3, 4].map((i) => circle(58 + i * 7, 52 + i * 3, 2, '#8fc9d6', 'none', 'mv2-flash')).join('') + rect(37, 68, 55, 7, '#9cadb8') + vent(30, 99, 75, 8);
    case 'mix': return casing(17, 10, 96, 104) + circle(65, 57, 40, '#9aafbd') + circle(65, 57, 34, '#abc8d2') + rotor(65, 57, 27, false) + circle(65, 57, 8, '#425668') + panel(49, 99, 33, 12);
    case 'furnace': return casing() + rect(23, 21, 73, 78, '#4f5d66', 4) + rect(31, 29, 57, 62, '#72685f', 3) + rect(37, 35, 45, 50, '#d48c4e', 3) + [0, 1, 2].map((i) => path(`M${47 + i * 12} 45 q-7 8 0 16 t0 16`, '#ffd88a', 3, 'mv2-heat')).join('') + panel(99, 25, 12, 32);
    case 'dryer': return casing() + rect(23, 20, 84, 78, '#adbcc7') + rect(29, 26, 72, 66, '#d6dde2') + [0, 1, 2, 3].map((i) => rect(35, 32 + i * 15, 60, 6, '#8297a5', 1)).join('') + rotor(65, 60, 19, false, 'mv2-fastrot') + vent(30, 100, 75, 7);
    case 'hotwater': return casing(9, 22, 112, 88) + water(17, 30, 96, 66, true) + [0, 1, 2].map((i) => path(`M${40 + i * 23} 33 q-6 -8 0 -16`, '#aebec9', 2, 'mv2-heat')).join('') + panel(39, 99, 44, 9);
    case 'overflow': return casing(8, 24, 114, 84) + water(15, 31, 66, 64) + water(85, 31, 30, 64) + path('M27 43 H101 V78', '#58a5bc', 2.5, 'mv2-flow') + rect(34, 99, 62, 5, '#8297a5');
    case 'tank': return casing(17, 11, 96, 106) + circle(65, 59, 40, '#9eafbb') + circle(65, 59, 33, '#b8dce4') + circle(65, 59, 23, '#cbe8ec') + rect(60, 14, 10, 20, '#64798b') + rect(60, 87, 10, 25, '#64798b') + path('M43 61 Q65 48 87 61', '#87b5c7', 1.5, 'mv2-wave');
    case 'amano': return casing() + rect(23, 22, 83, 75, '#9bafbd') + rotor(65, 59, 31, false, 'mv2-fastrot') + Array.from({ length: 8 }, (_, i) => path(`M29 ${28 + i * 9} H101`, '#e4e9ed', 2)).join('') + vent(30, 101, 75, 7);
    case 'drum': return casing() + rect(23, 25, 84, 67, '#758b9b') + `<g class="mv2-rot">${circle(65, 58, 32, '#b5c5cf')}${circle(65, 58, 26, '#7b919f')}${Array.from({ length: 12 }, (_, i) => circle(65 + 20 * Math.cos((i * Math.PI) / 6), 58 + 20 * Math.sin((i * Math.PI) / 6), 3, '#cbd8e0')).join('')}${path('M65 32 V84 M39 58 H91', '#c4d1da', 3)}${circle(65, 58, 7, '#536c7c')}</g>` + panel(37, 99, 56, 12);
    default: return casing() + rect(26, 24, 78, 73, '#d2dbe2', 4) + rect(35, 33, 60, 55, '#e7edf1', 3) + `<text x="65" y="68" text-anchor="middle" font-size="25" fill="#869bab">?</text>` + vent(28, 103, 75, 7);
  }
}

/**
 * Visual bounds of each asset (SVG getBBox of the approved drawing, +1 unit for
 * strokes). Used as the viewBox so every machine fills its footprint with
 * `xMidYMid meet`: never stretched, no hidden padding, same type + same
 * physical size ⇒ same displayed scale.
 */
export const MACHINE_VISUAL_BOUNDS: Record<MachineVariant, [number, number, number, number]> = {
  cnc: [14, 11, 105, 106],
  chain: [14, 11, 105, 106],
  htj: [14, 6.5, 102, 115.5], // getBBox 20 9 200 227 × 0.5 + translate(5 3), +1 unit
  wire: [9, 21, 115, 88],
  rolling: [9, 17, 115, 97],
  weld: [11, 15, 111, 102],
  form: [14, 11, 105, 106],
  laser: [14, 11, 105, 106],
  puk: [8, 21, 117, 85],
  polish: [7, 29, 119, 72],
  cut: [11, 16, 111, 99],
  casting: [14, 11, 105, 106],
  wax: [11, 18, 111, 96],
  resin: [14, 11, 105, 106],
  ultra: [7, 24, 119, 88],
  spray: [14, 11, 105, 106],
  mix: [16, 9, 101, 110],
  furnace: [14, 11, 105, 106],
  dryer: [14, 11, 105, 106],
  hotwater: [8, 16, 117, 99],
  overflow: [7, 23, 137, 90],
  tank: [16, 10, 101, 112],
  amano: [14, 11, 105, 106],
  drum: [14, 11, 105, 106],
  generic: [14, 11, 105, 106],
};

export const machineViewBox = (v: MachineVariant) => MACHINE_VISUAL_BOUNDS[v].join(' ');

/** Rect actually covered by the drawing inside a w×h box (meet, centred). */
export function machineDrawnRect(v: MachineVariant, w: number, h: number) {
  const [, , bw, bh] = MACHINE_VISUAL_BOUNDS[v];
  const s = Math.min(w / bw, h / bh);
  const dw = bw * s, dh = bh * s;
  return { x: (w - dw) / 2, y: (h - dh) / 2, w: dw, h: dh };
}
