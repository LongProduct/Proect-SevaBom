/**
 * Equipment identification read from the three factory PDFs (Layout nhà máy 2).
 *
 * The PDFs draw equipment names as CAD stroke text (no text layer), so the
 * digitiser could not classify these symbols and stored them as Generic
 * Machines. Each label below was read from a thin-stroke re-render of the
 * symbol on the PDF (scripts/factory-floor-plans, reviewed by hand) and mapped to
 * one of the 24 approved Machine Library V2 assets only when the name states the
 * machine kind. Presentation only: Seat / WC / Machine entities and mapping are
 * untouched.
 *
 * Flags (shown in the Detail tooltip and the restoration report):
 *  - NOT_MACHINE: the PDF names a non-machine object (WC fixture, rack, cabinet,
 *    desk, pallet…). Kept as an unidentified machine because a production Seat is
 *    attached; BA must decide whether to remove that Seat.
 *  - UNCLEAR: label not legible / no matching approved asset → kept generic.
 * Xưởng HTJ machines named "Máy …" without a more specific asset use the HTJ Machine.
 */
import type { PhysicalElementType } from '../types/mes';

export type EquipmentFlag = 'NOT_MACHINE' | 'UNCLEAR';
/** [short label, label as written on the PDF, asset type | null, flag?] */
type Entry = [string, string, PhysicalElementType | null, EquipmentFlag?];

const range = (prefix: string, ids: number[], entry: Entry) =>
  Object.fromEntries(ids.map((n) => [`${prefix}${String(n).padStart(3, '0')}`, entry]));
const G = (ids: number[], entry: Entry) => range('g-generic-machine-', ids, entry);
const L1 = (ids: number[], entry: Entry) => range('l1-generic-machine-', ids, entry);
const L2 = (ids: number[], entry: Entry) => range('l2-generic-machine-', ids, entry);

const CHAIN: PhysicalElementType = 'HTJ_WIRE_CHAIN';
/**
 * HTJ Machine (SEVAGO_HTJ_Machine.html): a production machine of Xưởng HTJ that the PDF names
 * as a machine ("Máy …") without a more specific approved asset (model / kind not legible).
 */
const HTJ: PhysicalElementType = 'HTJ_MACHINE';

export const EQUIPMENT_FROM_PDF: Record<string, Entry> = {
  // ---------------------------------------------------------------- Tầng trệt (G)
  ...G([1, 2], ['Lò ủ liên tục', 'Lò ủ liên tục GB-MASTER', 'FURNACE']),
  ...G([3, 4], ['Máy kéo ống', 'Máy kéo ống GB', 'WIRE_DRAWING']),
  ...G([5], ['Bàn máy tính', 'Bàn 2 máy tính (ký hiệu)', null, 'NOT_MACHINE']),
  ...G([6], ['Máy kéo', 'Máy kéo … T10/…/V/B EL', 'WIRE_DRAWING']),
  ...G([7, 20, 40], ['Máy CNC tiện-phay', 'Máy CNC tiện-phay', 'HTJ_CNC']),
  ...G([8], ['Máy kéo bulk block', 'Máy kéo bulk block GB77', 'WIRE_DRAWING']),
  ...G([9, 10, 11], ['Máy cắt bi', 'Máy cắt bi OMPAR DVP/S…', 'CUTTING_MACHINE']),
  ...G([12], ['Máy kéo', 'Máy kéo … GB44', 'WIRE_DRAWING']),
  ...G([13], ['Kệ giày dép', 'Kệ giày dép', null, 'NOT_MACHINE']),
  ...G([14, 15], ['Máy bào dây vàng', 'Máy bào dây vàng OMPAR VRT18', 'WIRE_DRAWING']),
  ...G([16, 17], ['Lò ủ', 'Lò ủ … Synthesis S1.2', 'FURNACE']),
  ...G([18], ['Máy phay', 'Máy phay Simo TWIN E7…', 'HTJ_CNC']),
  ...G([19], ['Máy cán tinh', 'Máy cán tinh AY Rolling M130', 'ROLLING_MILL']),
  ...G([21], ['Máy cắt bi', 'Máy cắt bi FAIMOND ASTRA-X', 'CUTTING_MACHINE']),
  ...G([22, 23, 24, 25, 26], ['Máy cắt bi', 'Máy cắt bi OMPAR DVP/S17', 'CUTTING_MACHINE']),
  ...G([27], ['Máy khắc laser 3D', 'Máy khắc laser 3D 3W-UV30', 'LASER_UNIT']),
  ...G([28], ['Máy cắt CNC', 'Máy cắt CNC MILANKI SF-1', 'HTJ_CNC']),
  ...G([29], ['Máy quấn định hình', 'Máy quấn định hình … AKN-PT…', 'FORMING_MACHINE']),
  ...G([30], ['Máy làm lò xo khóa', 'Máy làm lò xo khóa YHM', 'FORMING_MACHINE']),
  ...G([31], ['Máy đánh bóng', 'Máy đánh bóng EKEMKA', 'POLISHING_MACHINE']),
  ...G([32], ['Máy cán', 'Máy cán Mario Di Maio GL200', 'ROLLING_MILL']),
  ...G([33, 36], ['Máy CNC', 'Máy CNC FARO F1', 'HTJ_CNC']),
  ...G([34, 35], ['Bếp nấu vàng', 'Bếp gia nhiệt nấu vàng IDF/8', 'FURNACE']),
  ...G([37], ['Máy cán', 'Máy cán AY Rolling', 'ROLLING_MILL']),
  ...G([38], ['Bồn', 'Bồn … 300×1300×1700 (tên chưa rõ)', null, 'UNCLEAR']),
  ...G([39, 102, 105], ['Máy kéo dây chuyền', 'Máy kéo dây chuyền OMPAR RA2300', CHAIN]),
  ...G([41], ['Máy cán chỉ', 'Máy cán chỉ Mario Di Maio LF5', 'ROLLING_MILL']),
  ...G([42], ['Pallet phay thu hồi', 'Pallet phay thu hồi', null, 'NOT_MACHINE']),
  ...G([43], ['Máy cắt vàng', 'Máy cắt vàng', 'CUTTING_MACHINE']),
  ...G([44], ['Máy CNC', 'Máy CNC MILANKI SF-4F', 'HTJ_CNC']),
  ...G([45], ['Pallet hóa chất', 'Pallet đặt can hóa chất', null, 'NOT_MACHINE']),
  ...G([46], ['Máy trộn bột hàn', 'Máy trộn bột hàn dây chuyền', 'MIXING_UNIT']),
  ...G([47], ['Máy làm khóa càng cua', 'Máy làm khóa càng cua TEKA', 'FORMING_MACHINE']),
  ...G([48, 49, 51, 53], ['Bồn cầu (WC)', 'Bồn cầu trong WC', null, 'NOT_MACHINE']),
  ...G([50], ['Máy nấu chảy', 'Máy nấu chảy … VT05.5 (chưa đọc rõ)', null, 'UNCLEAR']),
  ...G([52], ['Máy hàn dây rỗng', 'Máy hàn dây rỗng', 'WIRE_WELDER']),
  ...G([54], ['Khung kệ', 'Khung kệ thạch cao', null, 'NOT_MACHINE']),
  ...G([55], ['Máy nấu vàng', 'Máy nấu vàng … SZ-ZX5…', 'FURNACE']),
  ...G([56], ['Bàn phó xưởng', 'Bàn phó xưởng / nhân viên', null, 'NOT_MACHINE']),
  ...G([57], ['Máy sấy Kingsonic', 'Máy sấy Kingsonic', 'DRYING_UNIT']),
  ...G([58], ['Máy dập', 'Máy dập … TEKA', 'FORMING_MACHINE']),
  ...G([59, 60], ['Máy làm dây Omega', 'Máy làm dây Omega Lorenzato ER1', CHAIN]),
  ...G([61], ['Lò sấy Memmert', 'Lò sấy Memmert UF110', 'DRYING_UNIT']),
  ...G([62, 63], ['Máy cắt bi rời', 'Máy cắt bi rời FAIMOND ASTRA-X', 'CUTTING_MACHINE']),
  ...G([64], ['Máy làm băng dây chuyền', 'Máy làm băng dây chuyền AKN…', CHAIN]),
  ...G([65], ['Bàn để khuôn', 'Bàn để khuôn', null, 'NOT_MACHINE']),
  ...G([66, 68, 97, 132], ['Chưa xác định', 'Ký hiệu không có tên', null, 'UNCLEAR']),
  ...G([67], ['Bàn hóa chất', 'Bàn thao tác hóa chất xử lý', null, 'NOT_MACHINE']),
  ...G([69], ['Khu làm nguội', 'Khu làm nguội', null, 'NOT_MACHINE']),
  ...G([70], ['Máy cán chỉ', 'Máy cán chỉ GB17', 'ROLLING_MILL']),
  ...G([71], ['Máy siêu âm', 'Máy siêu âm', 'ULTRASONIC_UNIT']),
  ...G([72], ['SFIL MEE', 'SFIL MEE (chỉ ghi model, không ghi “Máy”)', null, 'UNCLEAR']),
  ...G([73], ['Máy bào GB56', 'Máy bào … GB56', HTJ]),
  ...G([75], ['Máy GB73', 'Máy … GB73', HTJ]),
  ...G([74], ['Thiết bị quạt hút', 'Ký hiệu 2 quạt (không ghi tên)', null, 'UNCLEAR']),
  ...G([76], ['Bồn xả tràn', 'Bồn xả tràn', 'OVERFLOW_TANK']),
  ...G([77], ['Máy đo Gamma', 'Máy đo … Gamma', null, 'UNCLEAR']),
  ...G([78, 79, 80, 81, 82, 83, 84, 85, 86, 87], ['Khung kệ', 'Khung kệ 1200×500×1500', null, 'NOT_MACHINE']),
  ...G([88, 89, 90, 91, 92, 93, 94, 95], ['Máy đan dây chuyền', 'Máy đan dây chuyền (Simone / Omni)', CHAIN]),
  ...G([96], ['Máy mài dao', 'Máy mài dao', HTJ]),
  ...G([98, 99], ['Máy đan dây chuyền', 'Máy đan dây chuyền ATR', CHAIN]),
  ...G([100], ['Máy dập dây', 'Máy dập dây GT16', 'FORMING_MACHINE']),
  ...G([101], ['Máy dập khoen', 'Máy dập khoen SANVITO', 'FORMING_MACHINE']),
  ...G([103, 104], ['Máy hàn ống', 'Máy hàn ống GB.35', 'WIRE_WELDER']),
  ...G([106, 109], ['Máy dập bi', 'Máy dập bi GB.20', 'FORMING_MACHINE']),
  ...G([107, 108], ['Máy vê bi', 'Máy vê bi GB15', 'FORMING_MACHINE']),
  ...G([110], ['Máy cắt vàng dát mỏng', 'Máy cắt vàng dát mỏng SAKM-M…', 'CUTTING_MACHINE']),
  ...G([111, 112, 116, 117, 118, 120], ['Máy đan dây chuyền', 'Máy đan dây chuyền OMGI FVE', CHAIN]),
  ...G([113, 115], ['Máy bện dây chuyền', 'Máy bện dây chuyền OMPAR RA1000', CHAIN]),
  ...G([114], ['Máy bào dây chuyền', 'Máy bào dây chuyền OMPAR FANTASY', CHAIN]),
  ...G([119], ['Tủ hóa chất', 'Tủ hóa chất', null, 'NOT_MACHINE']),
  ...G([121], ['Máy đan dây', 'Máy đan dây …', CHAIN]),
  ...G([122], ['Máy dập dây bi', 'Máy dập dây bi', CHAIN]),
  ...G([123, 124], ['Máy ghép dây bi', 'Máy ghép dây bi', CHAIN]),
  ...G([125, 126, 127, 129], ['Máy đan dây chuyền', 'Máy đan dây chuyền Omni HS_L-NG', CHAIN]),
  ...G([128], ['Máy hàn khóa', 'Máy hàn khóa', 'WIRE_WELDER']),
  ...G([130], ['Máy rung giũ thạch cao', 'Máy rung giũ thạch cao TCXX-…', null, 'UNCLEAR']),
  ...G([131], ['Bàn nguội', 'Bàn nguội', null, 'NOT_MACHINE']),
  ...G([133, 134], ['Máy dệt dây chuyền', 'Máy dệt dây chuyền GAT1', CHAIN]),
  ...G([135], ['Máy cán vàng', 'Máy cán vàng', 'ROLLING_MILL']),
  ...G([136, 137], ['Máy làm đầu dây', 'Máy làm đầu dây AME', 'FORMING_MACHINE']),
  ...G([138, 139, 140, 141], ['Máy đan dây chuyền', 'Máy đan dây chuyền … FZF', CHAIN]),
  ...G([142], ['Máy bện dây chuyền', 'Máy bện dây chuyền AMEI TRC211', CHAIN]),
  ...G([143], ['Máy Lorenzato', 'Máy … PFM-LORENZATO', HTJ]),
  ...G([144], ['Máy cắt PLC', 'Máy cắt dạng PLC', 'CUTTING_MACHINE']),
  ...G([145], ['Khung để cốc', 'Khung để đặt cốc', null, 'NOT_MACHINE']),
  ...G([146], ['Máy xoắn dây', 'Máy xoắn dây F57 CIEMME', CHAIN]),
  ...G([147], ['Máy cán', 'Máy cán Mario Di Maio LN…', 'ROLLING_MILL']),
  ...G([148, 151], ['Máy đan dây chuyền', 'Máy đan dây chuyền Omni Gun', CHAIN]),
  ...G([149, 150, 152, 153], ['Máy đánh bóng từ tính', 'Máy đánh bóng từ tính PM2', 'POLISHING_MACHINE']),
  ...G([154], ['Máy làm dây Omega', 'Máy làm dây Omega SMW', CHAIN]),
  ...G([155, 156, 157, 158, 160], ['Máy đan dây', 'Máy đan dây …', CHAIN]),
  ...G([159], ['Tủ sắt', 'Tủ sắt', null, 'NOT_MACHINE']),
  ...G([161, 162, 163, 164, 165, 166, 167, 178, 185], ['Bồn dụng cụ', 'Bồn dụng cụ 700×700×900', 'STORAGE_TANK']),
  ...G([168, 169, 176], ['Máy ép thạch cao', 'Máy ép bàn thạch cao HX-HZ001', null, 'UNCLEAR']),
  ...G([170, 171, 172, 173, 174, 175], ['Máy nấu kim loại', 'Máy nấu kim loại SF8-H5', 'FURNACE']),
  ...G([177, 179], ['Máy dập bi', 'Máy dập bi GB14', 'FORMING_MACHINE']),
  ...G([180], ['Máy dập đầu ống', 'Máy dập đầu ống Lorenzato MT/S1', 'FORMING_MACHINE']),
  ...G([181], ['Máy cưa vòng', 'Máy cưa vòng', 'CUTTING_MACHINE']),
  ...G([182, 183, 184], ['Tủ đồ nhân viên', 'Tủ đồ nhân viên', null, 'NOT_MACHINE']),
  ...G([186], ['Máy AVA', 'Máy … AVA', HTJ]),
  ...G([187, 188], ['Máy cắt', 'Máy cắt … GB54', 'CUTTING_MACHINE']),
  ...G([189], ['Chiller', 'CHILLER', null, 'NOT_MACHINE']),
  ...G([190, 191, 192, 193, 194, 195, 197, 198, 199], ['Máy quay kim', 'Máy quay kim', 'POLISHING_MACHINE']),
  ...G([196], ['Máy sấy ty hàn', 'Máy sấy ty hàn EK-K01', 'DRYING_UNIT']),
  // ---------------------------------------------------------------- Lầu 1 (no text on these symbols)
  ...L1([1, 2, 4, 5, 6, 7, 8, 9, 10], ['Cụm 3 bồn tròn', 'Ký hiệu 3 bồn tròn (không ghi tên)', null, 'UNCLEAR']),
  ...L1([3, 11], ['Chưa xác định', 'Ký hiệu không có tên', null, 'UNCLEAR']),
  // ---------------------------------------------------------------- Lầu 2
  ...L2([1], ['Chiller', 'CHILLER1 15kW', null, 'NOT_MACHINE']),
  ...L2([2, 8], ['Bàn vật dụng', 'Bàn vật dụng', null, 'NOT_MACHINE']),
  ...L2([3, 4, 9, 10, 14, 15, 21], ['Máy siêu âm', 'Máy siêu âm', 'ULTRASONIC_UNIT']),
  ...L2([5, 11, 16, 22], ['Bồn xả tràn', 'Bồn xả tràn', 'OVERFLOW_TANK']),
  ...L2([6, 12, 17, 19], ['Máy sấy lớn', 'Máy sấy lớn', 'DRYING_UNIT']),
  ...L2([7, 13, 18], ['Máy sấy', 'Máy sấy', 'DRYING_UNIT']),
  ...L2([20, 23], ['Chưa xác định', 'Ký hiệu tròn (không ghi tên)', null, 'UNCLEAR']),
  ...L2([24, 25, 26, 27, 28], ['MF-1400', 'MF-1400 (chỉ ghi model)', null, 'UNCLEAR']),
  ...L2([29, 30, 31, 32, 33], ['Thùng tròn', 'Thùng tròn (không ghi tên)', null, 'UNCLEAR']),
  ...L2([34, 35, 36, 37], ['Bồn cầu (WC)', 'Bồn cầu trong WC', null, 'NOT_MACHINE']),
};

export function equipmentFromPdf(id: string) {
  const e = EQUIPMENT_FROM_PDF[id];
  return e ? { label: e[0], pdfLabel: e[1], type: e[2], flag: e[3] } : undefined;
}
