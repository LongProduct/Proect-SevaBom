# SEVAGO — Gold Weight & Numeric Formatting Guidelines

**ID:** STD-NUM-001  
**Version:** 1.1 | **Date:** 22/12/2026  
**Scope:** GLOBAL_SHARED — ERP / MES / Product Design System / Common Business Rules  
**Status:** Đã triển khai Common Numeric Components trong source (SEVAGO_NUMBER 2.0) và trang Component → Numeric Components; 24 test case PASS. Chưa áp dụng cho field nghiệp vụ vì đơn vị / độ chính xác chưa được BA xác nhận (xem §11).  
**Path:** `docs/standards/SEVAGO_Gold_Weight_and_Numeric_Formatting_Guidelines.md` (source of truth trong dự án).  
**Consumers:** Product Design, BA, Frontend, Backend, QA/QC, AI Coding.

> Dùng tài liệu này làm nguồn tham chiếu lâu dài cho mọi tính năng nhập, hiển thị, sao chép, lọc, tính toán và xuất dữ liệu số. Không xây một demo độc lập thay cho tích hợp dự án. Các quy tắc đã chốt được áp dụng theo schema đúng; quy tắc nghiệp vụ chưa có căn cứ phải được xác minh trước khi thay đổi dữ liệu hoặc phép tính.

## 1. Nguồn và thứ tự ưu tiên

Tài liệu đầu vào: yêu cầu Common Numeric Components và 5 ảnh tổng hợp quy chuẩn do Product Design cung cấp ngày 22/12/2026. Các ảnh nêu các tham chiếu BA trên Confluence:
- Danh mục Đơn vị tính — Master Data: TL là Lượng, nhóm Weight.
- Phụ lục C — UoM: Lượng, Gram, Kg, Carat.
- CS1.E2.US-04 — Nhập nguyên liệu thu hồi: trọng lượng 4 số thập phân, tuổi vàng 2 số thập phân, bổ sung số 0 khi blur.
- CS1.E3.US-08 — In phiếu kiểm hàng Repair: Lượng, ký hiệu L, căn phải, đủ 4 chữ số thập phân.

Các nguồn trên được ghi nhận theo ảnh người dùng gửi, **chưa được mở Confluence và xác minh độc lập trong lần lập tài liệu này**. Trước khi code, BA/Dev đối chiếu phiên bản đang hiệu lực, API/schema thực tế và các exception nghiệp vụ.

Nguồn UI bắt buộc: AGENTS.md, PAGE_REDESIGN_STANDARD.md, Form Fields Demo, Master Table Demo, Master Record Demo và [SEVAGO Component Handoff](https://longproduct.github.io/sevago-component-handoff/). Kế thừa token, font Be Vietnam Pro khi dự án đang dùng, Field Wrapper, control M 32px và cấu hình row 36px hiện hành; không đổi kích cỡ hay theme tùy tiện.

Thứ tự: nghiệp vụ/API được BA xác nhận → quy chuẩn numeric này → cấu hình component dùng chung. Khi phát hiện mâu thuẫn, không tự sửa API, dữ liệu hoặc phép tính; ghi exception và xin xác nhận đúng field.

## 2. Phạm vi

Manufacturing Planning; Manufacturing Execution; Material Control; Quality Control; Kho thành phẩm; Quản lý thu hồi; Bán hàng; Tài chính–Kế toán; các Form, Detail, Dashboard, Report, Excel, biểu mẫu in, Advanced Data Table và Editable Detail Table trong toàn hệ thống.

Không mặc định mọi số liệu là trọng lượng vàng. Mã nhân viên, Bag, PO, barcode, mã có số 0 đầu là **string/reference**, không format số. Chiều dài, trọng lượng đá Carat, khối lượng Gram/Kg, hệ số và các đơn vị khác tuân thủ precision/schema riêng. Số lượng sản phẩm rời dùng số nguyên; lượng mua theo đơn vị có thể chia nhỏ cần preset theo nghiệp vụ. Không chuyển đổi đơn vị vì lý do UI.

## 3. Numeric Format Matrix

| Semantic type / preset | Display decimals | Input precision mặc định | Unit | Ví dụ |
|---|---:|---:|---|---|
| goldWeight | 4 cố định | 4 | TL / L | 1,250.1234 L |
| metalWeight (đã xác nhận đơn vị Lượng) | 4 cố định | 4 | TL / L | 12.3500 L |
| convertedStoneWeight (đã quy Lượng) | 4 cố định | 4 | TL / L | 0.1250 L |
| goldEquivalent9999 | 4 cố định | 4 | TL / L | 9.1134 L |
| materialLoss (Lượng) | 4 cố định | 4 | TL / L | 0.0025 L |
| recoveryWeight (Lượng) | 4 cố định | 4 | TL / L | 0.0350 L |
| goldPurity | 2 cố định | 2 | % nếu schema xác nhận tuổi vàng theo phần trăm | 75.00% |
| percentage | 2 mặc định, cấu hình | theo schema | % | 2.50% |
| quantity (sản phẩm rời) | 0 | 0 | pcs hoặc label nghiệp vụ | 1,250 |
| currencyVND | 0 | 0 theo nghiệp vụ | VND / ₫ | 12,500,000 |
| customNumber | cấu hình rõ | theo schema | theo Master Data | 12.345678 |

Quy tắc chung:
- Phân cách hàng nghìn bằng dấu phẩy **,**; dấu thập phân là dấu chấm **.**. Không để locale của OS thay đổi format hiển thị chuẩn SEVAGO.
- Hiển thị đủ số lẻ quy định (không cắt các số 0 ở cuối): 0 → 0.0000, 1.5 → 1.5000 với goldWeight.
- Null/undefined → dấu em dash — ở NumberDisplay. Field chưa có giá trị để trống với placeholder; không tự gán 0. Giá trị 0 là dữ liệu hợp lệ khi business rule cho phép.
- Chỉ hỗ trợ số âm cho các field được bật **allowNegative** theo nghiệp vụ. Giá trị âm từ backend của field chưa cho phép số âm phải được báo audit, không tự đổi dấu hoặc ép 0.
- Dữ liệu numeric không hợp lệ, NaN, Infinity hoặc vi phạm schema không được biến thành null/zero âm thầm. Hiển thị trạng thái lỗi/không hợp lệ theo UI hiện có, không ghi đè giá trị gốc.
- Tuổi vàng không phải lúc nào cũng là chuỗi % tự suy; nếu API lưu tỷ lệ 0–1 thay vì 0–100 hoặc mã tuổi vàng, adapter/schema phải xác nhận scale trước. Không tự nhân/chia 100 dựa trên độ lớn số.
- Precision hiển thị không đồng nghĩa precision lưu trữ, input hoặc tính toán. Xem mục 7.

## 4. Đơn vị đo lường (UoM)

| Master Data code | Label | Short symbol | Quy định |
|---|---|---|---|
| TL (theo tài liệu BA được dẫn trong ảnh) | Lượng | L | Preset goldWeight mặc định |
| Theo Master Data thực tế | Gram | g | Precision theo nghiệp vụ |
| Theo Master Data thực tế | Kilogram | kg | Precision theo nghiệp vụ |
| Theo Master Data thực tế | Carat | ct | Precision theo nghiệp vụ |
| Theo Master Data thực tế | Piece | pcs | Số nguyên nếu là sản phẩm rời |
| Theo Master Data thực tế | Meter | m | Precision theo nghiệp vụ |
| Theo Master Data thực tế | Đơn vị khác | theo danh mục | Cấu hình từ schema |

- Numeric value và unit là hai dữ liệu độc lập; không lưu chuỗi "12.3500 L" vào trường số.
- Định nghĩa cấu hình unit code / label / symbol và display mode (none / short / full). Không tự đặt code cho các UoM chưa xác minh.
- GoldWeightInput mặc định TL, “Lượng”, “L”. Label hiển thị tùy ngữ cảnh: field suffix L hoặc Lượng, chứng từ dùng ký hiệu L theo nguồn đã dẫn; tránh lặp cả hai nếu đã rõ.
- Table cột chung một unit: đưa ký hiệu lên header như Tổng TL (L), không lặp suffix từng cell. Nếu mixed-unit, hiển thị unit ở từng dòng/cột riêng; không cộng trực tiếp giá trị khác đơn vị.
- Không tự chuyển đổi gram/carat/kg sang Lượng. Chỉ tính chuyển đổi khi bảng quy đổi được BA xác nhận, giữ source value, source unit, target unit và quy tắc làm tròn/phiên bản. Không coi 99.99 tương đương hệ số tự suy.
- Không đổi đơn vị sau khi user nhập nếu không có quy trình nghiệp vụ/cảnh báo và phép quy đổi hợp lệ.

## 5. Shared component architecture

Configure, Don't Rebuild — mở rộng component hiện tại; API dưới đây là contract mục tiêu, tên file/import tùy kiến trúc dự án.

| Layer | Component / Utility | Trách nhiệm |
|---|---|---|
| Domain config | NumericPreset / NumericSchema | semantic type, displayPrecision, inputPrecision, unit, min/max, step, allowNegative, required, rounding policy, scale |
| Utility | parseNumber, validateNumber | strict parse và kiểm tra theo schema |
| Utility | formatNumber, formatGoldWeight, formatGoldPurity, formatCurrency | formatter chung, wrapper theo preset |
| Utility | calculateDecimal | cộng/trừ/nhân/chia/so sánh decimal-safe theo nghiệp vụ; chia cần precision và rounding policy đã duyệt |
| Core control | NumberInput | edit buffer, validation, format-on-blur, unit suffix, giao tiếp Field Wrapper |
| Core renderer | NumberDisplay | giá trị đọc, format thống nhất, unit mode, full-value access |
| Domain presets | GoldWeightInput / GoldWeightDisplay | wrapper của core, không duplicate logic |
| Table integration | numeric column adapter | render, numeric sort/filter, aggregate, paste, inline edit nếu cho phép |

### NumberInput — properties

- value: decimal string hoặc kiểu số theo API adapter đã xác nhận; null biểu thị missing.
- onChange: chỉ emit canonical value hợp lệ hoặc null hợp lệ; draft invalid riêng (onValidationChange hoặc cơ chế form error hiện hành). Lưu form phải bị chặn khi draft invalid, không âm thầm submit giá trị hợp lệ cũ.
- preset / semanticType; precision (mặc định input/display cùng số chữ số theo preset, có thể tách displayPrecision / inputPrecision theo schema); min, max, step, allowNegative.
- unit, unitDisplay, required, disabled, readOnly, error, placeholder, thousandSeparator, decimalSeparator, formatOnBlur.
- thousandSeparator/decimalSeparator mặc định theo chuẩn chung; không cho page override tùy ý, chỉ adapter đặc thù được duyệt.
- min/max/step biểu diễn theo decimal chính xác. Step là bước tăng/giảm, không mặc định áp dụng kiểm tra bội số nếu BA không yêu cầu.
- Required chỉ kiểm tra missing, không đồng nhất 0 với empty. Disabled/readOnly không thay đổi raw value.

### NumberDisplay — properties

value, preset / semanticType, precision / displayPrecision, unit, unitDisplay (none/short/full), align (numeric default right), emptyText (—), roundingPolicy (nếu cần), fullValue / preview raw theo quyền và component hiện tại.

### GoldWeightInput

Preset goldWeight: unitCode TL, label Lượng, symbol L, inputPrecision/displayPrecision 4, min 0, step 0.0001, allowNegative false. Chỉ override min/negative nếu nghiệp vụ duyệt (chênh lệch/điều chỉnh). Không tạo engine input riêng.

### GoldWeightDisplay

Preset goldWeight: căn phải, tabular numerals, 4 số lẻ, unit mode none/short/full. Giá trị gốc không bị làm tròn hoặc chuyển đổi chỉ để hiển thị.

### Figma / Component naming (đề xuất)

- Form/Number Input — properties: Preset, State, Unit, Required.
- Form/Gold Weight Input — instance/preset, không master logic riêng.
- Table/Cell/Number — properties: Preset, Unit Mode, State, Alignment.
- Numeric/Display — detail, dashboard, total row dùng chung.

## 6. Interaction, states và accessibility

### Default / Focus / Blur

1. Default filled: hiển thị format đủ precision, suffix ngoài vùng text nhập. Empty để trống, label/placeholder rõ.
2. Focus: edit buffer canonical, có thể bỏ grouping dấu phẩy khi bắt đầu edit; không chèn dấu hàng nghìn/move caret mỗi lần gõ. Giữ vị trí con trỏ hợp lý, hỗ trợ IME, clipboard, phím Tab/Shift+Tab, Enter theo Field Guideline. Cho phép draft trung gian "-"/"1." khi đang gõ nếu cấu hình cho phép; không coi là giá trị đã commit.
3. Blur hoặc Enter theo component: strict parse, validate min/max/negative/scale; hợp lệ thì group và pad zeros; không hợp lệ giữ draft + báo lỗi, không im lặng reset, truncate hoặc round. Esc xử lý đúng scope hiện có, không hủy cả page khi đang edit.
4. Strict parse nhận giá trị canonical hoặc grouped đúng chuẩn như 1,250.1234. Không xóa dấu phẩy bừa bãi: "12,34" không hợp lệ. Không tự đoán locale dấu thập phân. Nếu cần Excel locale khác, BA duyệt explicit import preset / mapping, có preview.
5. Trim khoảng trắng ngoài chuỗi khi paste, giữ decimal chính xác; không nhận chữ, nhiều dấu chấm, exponent, currency suffix hoặc unit lẫn trong số trừ adapter import được duyệt. Không dùng parseFloat để nhận phần hợp lệ của chuỗi lỗi.
6. Negative disabled: báo lỗi, không bỏ dấu âm. Max decimals vượt cấu hình: báo lỗi khi commit, không cắt/làm tròn âm thầm. Paste Excel hàng loạt báo lỗi theo ô, có preview và chính sách atomic/partial được nghiệp vụ duyệt, không giả định tất cả paste đều hợp lệ.

### State inventory

Default, Hover, Focus, Filled, Empty, Error, Disabled, Read-only; Required là property kết hợp, không trạng thái tách biệt; Loading khi schema/nghiệp vụ cần. Kế thừa Field Wrapper và token hiện có.

- Control M 32px (theo Form Fields Guideline), compact table theo shared component, row 36px; không tăng row height vì validation, dùng inline error tại field và cơ chế cell error/preview đã có.
- Text align right, font-variant-numeric: tabular-nums; suffix không co; control không tăng chiều ngang bất thường.
- Số dài: ưu tiên đủ giá trị, unit, precision; mở preview/tooltip/focus tương tác phù hợp cảm ứng, copy đầy đủ raw, không dùng rút gọn k/M gây sai nghĩa.
- Keyboard không xung đột shortcut page (F8/Esc/Enter) khi đang edit. Label liên kết input, báo lỗi aria-describedby / aria-invalid; readOnly vẫn đọc/copy được.
- Kiểm thử desktop, tablet, MES 1024×600, zoom, bàn phím thật/ảo, clipboard Excel, blur qua Tab, cảm ứng. Không hardcode layout mới.

## 7. Data integrity & decimal arithmetic

**Phân biệt 4 lớp:** input precision, display precision, storage precision, calculation precision.

- API contract là nguồn chính xác. Ưu tiên decimal strings/canonical transport hoặc kiểu decimal hiện hữu; chuyển đổi ở adapter, không đổi schema/backend chỉ vì UI.
- Canonical value không grouping, không unit, dấu chấm decimal, ví dụ "1250.1234". Không mất độ chính xác vì cast sang Number/parseFloat, phép cộng/trừ JavaScript float hoặc toFixed dùng như storage.
- Dùng thư viện decimal-safe hiện có hoặc giải pháp được Tech Lead duyệt. Không tự viết phép tính float cho trọng lượng vàng; không tự đổi dependency nếu không cần. Nếu backend trả JSON number đã mất precision, báo Tech Lead để xác nhận contract; formatter không khôi phục được chữ số đã mất.
- Không round intermediate calculation; dùng raw precision, lượng hóa/round tại điểm nghiệp vụ được duyệt (ví dụ posting, chứng từ hoặc display). Cùng rule cho total/subtotal/difference. Phép chia vô hạn phải có precision/rounding policy; không mặc định half-up/half-even.
- Nếu raw backend có nhiều chữ số hơn displayPrecision: sau khi BA duyệt rounding display, formatter có thể show 4/2 số lẻ theo rule đó nhưng raw giữ nguyên và có cách xem/copy giá trị đầy đủ. Nếu chưa có rule, ghi exception và tạm giữ renderer gốc/hiển thị raw có cảnh báo, không tự round/truncate để đạt visual.
- Tổng cộng trên raw decimal, rồi format tổng. Tổng có thể khác tổng các số đã làm tròn hiển thị: cần rule đối soát BA, không tự điều chỉnh số để “khớp UI”.
- Null không phải 0. Aggregate: bỏ qua missing chỉ khi rule cho phép, hiển thị thiếu dữ liệu nếu cần; nếu toàn null thì — (trừ rule khác đã duyệt). Không ép invalid thành 0. Đơn vị hoặc purity khác nhau không cộng nếu schema không cho phép; không tự cộng purity/percentage (chọn weighted average hay rule khác do BA).
- Không thay đổi số liệu thật, DB migration, quantity, formula, quyền, API hoặc workflow do đợt redesign này.

## 8. Advanced Data Table / Editable Detail Table

- Dùng NumberDisplay trong renderer numeric; cấu hình column theo semantic type/unit/precision, tuyệt đối không dựa tên cột như "TL" để đoán đơn vị.
- Căn phải numeric header/cell, tabular numerals, cùng decimal places trong cột; bảo toàn grid, row 36px, pin, resize, group, scroll, sắc màu và conditional formatting.
- Master Table **read-only**, giữ selection, copy, keyboard navigation và rule chặn edit/paste hiện có. Chỉ Editable Detail Table ở nghiệp vụ đã cho phép mới dùng NumberInput/inline edit/paste. Không mở quyền sửa hoặc đổi engine chỉ vì tích hợp numeric.
- Sort/filter/group/compare theo numeric raw decimal, không theo formatted string; null ordering và filter operators theo table engine đã có; backend sorting/filtering theo API contract hiện hành.
- Copy raw đầy đủ (không ellipsis, grouping/suffix theo chế độ export được duyệt); giữ mapping đơn vị bằng header/cột unit khi cần. Excel numeric cells ưu tiên value numeric chính xác theo giới hạn Excel và number format tương ứng; nếu value vượt độ chính xác Excel cần xuất text có đánh dấu/metadata hoặc phương án BA duyệt, không làm mất digit. CSV delimiter/quote theo contract. In/report áp dụng same format và unit được xác nhận.
- Total Row dùng cùng formatter, cùng aggregation scope (toàn dataset hoặc trang/selection theo nghiệp vụ, phải có label rõ). Không cộng các dòng thuộc page chưa tải nếu không có server aggregate.

Ví dụ dữ liệu mock, không phải công thức nghiệp vụ được phê duyệt:

| Mã Bag | Tổng TL (L) | TL đá quy đổi (L) | TL kim loại (L) |
|---|---:|---:|---:|
| BAG001 | 12.3500 | 0.2000 | 12.1500 |
| BAG002 | 8.1200 | 0.0100 | 8.1100 |
| Tổng cộng | 20.4700 | 0.2100 | 20.2600 |

## 9. QA examples / Acceptance matrix

| ID | Input / tình huống | Expected |
|---|---|---|
| NUM-01 | goldWeight 0, 1, 1.5 | 0.0000; 1.0000; 1.5000 |
| NUM-02 | 1250.1234 hoặc 1,250.1234 | display 1,250.1234, canonical 1250.1234 |
| NUM-03 | null, undefined, empty optional | display —, field trống, không biến 0 |
| NUM-04 | required empty; required zero (min=0) | empty lỗi; zero hợp lệ |
| NUM-05 | goldWeight -0.0012 | default lỗi; field adjustment allowNegative và min phù hợp thì -0.0012 |
| NUM-06 | 1.12345 ở inputPrecision 4 | báo lỗi, giữ draft; không emit raw mới/truncate/round |
| NUM-07 | 12,34; 1..2; abc; 1e3; NaN; Infinity | invalid; không commit |
| NUM-08 | 1,234.0000 paste Excel | đúng canonical; không phá clipboard/caret |
| NUM-09 | goldPurity 75 (API scale 0–100 được xác nhận) | 75.00% khi unit hiển thị; scale 0–1 cần adapter riêng |
| NUM-10 | quantity 1250 / 1.5; currency 12500000 | 1,250 / lỗi nếu integer; 12,500,000 |
| NUM-11 | min, max, required, disabled, readOnly | đúng validation/permission; không đổi raw ngoài ý muốn |
| NUM-12 | 0.1 + 0.2 ở goldWeight | 0.3000 (decimal-safe) |
| NUM-13 | 12.3500 + 8.1200 | 20.4700 |
| NUM-14 | sort 2, 10, 100; filter > 2 | 2, 10, 100; lọc 10, 100 |
| NUM-15 | aggregate mixed UoM | không tự cộng/convert |
| NUM-16 | raw 1.123456, display 4 | giữ raw; display theo policy được duyệt, nếu chưa có thì exception |
| NUM-17 | Excel range copy/paste, invalid cell, read-only | đúng raw; lỗi theo cell; Master Table không sửa |
| NUM-18 | 000123 là mã Bag/NV | giữ string 000123 |
| NUM-19 | nhiều rows null, toàn bộ null | aggregation theo chính sách, không biến missing thành 0 |
| NUM-20 | viewport 1024×600, resize, pin, long value, tooltip, tab | đọc đủ số/unit; không phá layout hoặc keyboard |
| NUM-21 | nhập nhanh, Tab/Enter/Esc, paste/IME, submit draft invalid | caret ổn định; đúng scope; không submit giá trị cũ |
| NUM-22 | report/print/export Excel | precision, unit, raw và display đúng contract; không mất số |
| NUM-23 | loading/submit thất bại, thay đổi external value | giữ state/validation đúng shared form, không ghi đè draft âm thầm |
| NUM-24 | legacy module UI trước/sau | không đổi workflow, quyền hoặc dữ liệu nghiệp vụ |

Tất cả là **expected test cases**, không phải kết quả test source thực tế.

## 10. Lệnh triển khai cho AI Coding (đọc trực tiếp file này)

ROLE: Senior Frontend Architect + Product Designer + Design System Engineer cho SEVAGO.

TASK: Implement Common Numeric Components trực tiếp trong repository đang mở, scope GLOBAL_SHARED, thực hiện theo toàn bộ tài liệu STD-NUM-001. Không chỉ viết lại prompt, không build standalone demo, không tạo project mới. Đọc AGENTS.md và các file quy chuẩn liên quan trước, giữ nguyên thay đổi đang có trong Git; tuyệt đối không reset/clean/force push hoặc tự commit nếu chưa được phép.

### Phase 1 — Audit

- Xác định stack, đường dẫn, shared field/cell/table/form utilities, decimal dependency, API/schema, tests, existing Component playground và Handoff build/publish workflow.
- Tìm mọi site formatting numeric riêng lẻ (Intl.NumberFormat, toLocaleString, toFixed, custom formatter, parseFloat/Number, Math.round, phép tính weight); phân biệt date/string ID/layout không liên quan.
- Audit theo field ID thực, module/page, semantic type, raw type, UoM, input/display/storage precision, min/max, negative, percentage scale, calculation/rounding policy, renderer/editor, API binding, copy/export, permission. Ghi BA exception nếu không chắc, không đoán. Lập inventory + migration plan; bảo toàn existing contracts. Chỉ đọc source cần thiết, mở rộng khi có dependency.
- Kiểm tra tài liệu BA thực tế từ các tham chiếu mục 1. Nếu không có quyền Confluence, ghi status “chưa xác minh”, không bịa nguồn.

### Phase 2 — Shared utilities / base components

- Reuse thư viện decimal-safe, centralized NumericPreset/Schema và utilities mục 5; write unit tests.
- Extend existing NumberInput, NumberDisplay và shared Field Wrapper; preserve props/backward compatibility. Form validation và edit buffer không mất dữ liệu.
- Không hardcode format/units trong screen. Không tạo duplicate component riêng từng module.

### Phase 3 — Domain presets

- GoldWeight, GoldPurity, Quantity, VND Currency, Percentage, Custom và các semantic weight variants theo mục 3–4. Reuse base core. Unknown units/scale/rounding → giữ nguyên field, log exception cho BA.
- Chỉ áp dụng TL mặc định cho field được xác nhận là goldWeight theo Lượng, không ép mọi weight.

### Phase 4 — Shared table integration

- Tích hợp NumberDisplay vào renderer numeric hiện có; Numeric sort/filter/aggregation theo canonical raw. Giữ Master Table read-only, chỉ tích hợp NumberInput vào Editable Detail Table được nghiệp vụ cho phép.
- Không làm hỏng pin/resize/group/selection/keyboard/copy/paste/conditional format/pagination/export.
- Giữ số đầy đủ, đơn vị đặt ở header nếu cột homogeneous.

### Phase 5 — Component playground và migration

- Trong module Component hiện có, thêm menu “Numeric Components” hoặc mở rộng nhóm numeric đang có (không tạo menu trùng).
- Trình bày Number Format Guidelines, Gold Weight Input/Display, Gold Purity, Quantity, Currency, Percentage, Custom Precision, all states, validation, editable/read-only table integration, copy/paste, calculation & precision examples.
- Tất cả examples dùng shared source components thực, chạy tương tác thật và dữ liệu mock. Không tạo demo rời thay thế source.
- Migrate module theo inventory, ưu tiên Material Control/Nhập kho, rồi module đã phân loại dữ liệu an toàn. Chỉ sửa các field đã xác minh; giữ nghiệp vụ, layout/UI và API hiện có.
- Cấu hình page bằng semantic preset, không CSS override hoặc inline formatter. Các module chưa migrate ghi rõ lý do.

### Phase 6 — Test, documentation, publish

- Chạy lint/build/unit/component/integration/regression theo toolchain; test checklist mục 9 và viewport Desktop, Tablet, MES 1024×600. Nếu không thể test, ghi Not tested và lý do; không báo PASS giả.
- Đặt bản này vào docs/standards/ hoặc đường dẫn standards thật (tên tệp đề xuất giữ nguyên); cập nhật AGENTS.md/PAGE_REDESIGN_STANDARD.md/Shared Components docs bằng link tham chiếu, tránh sao chép nội dung thành nhiều bản. Nếu đã có standard numeric tương đương thì merge có kiểm soát, giữ một source of truth.
- Cập nhật SEVAGO Component Handoff (từ 22/12/2026: chuẩn bị và đưa vào [Weekly Release](../handoff/WEEKLY_RELEASE.md); chỉ publish khi Product Design Lead yêu cầu phát hành): https://longproduct.github.io/sevago-component-handoff/ — mục Numeric Components / Form Fields / Table Cell / Number Format. Show preview từ component thật, inventory, states, anatomy, spacing, API, Interaction, QA, migration status và version. Giữ tài liệu Table/Form/Shortcut cũ. Build/publish theo workflow có quyền; xác minh link/commit sau publish, không báo thành công nếu 403 hoặc chưa kiểm tra.
- Cập nhật **chính file quy chuẩn này**, không tạo V2 rời chỉ vì thay trạng thái: ghi version/changelog và bảng Implementation Record dưới đây. Chỉ chốt business rules sau khi BA/Tech xác nhận kèm nguồn. Ghi ngày, commit/PR, người review, remaining gaps. Nếu source triển khai chưa hoàn thành, giữ status tương ứng.

## 11. Implementation Record — cập nhật sau mỗi lần triển khai

Lần triển khai: 22/12/2026, AI Coding (Claude), scope GLOBAL_SHARED. Main project: chưa commit (chờ người dùng yêu cầu); checkpoint trước khi sửa: `backups/checkpoint-numeric-20261222`. Người review: chưa có.

| Work item | Trạng thái hiện tại | Evidence / kết quả |
|---|---|---|
| Quy chuẩn Common numeric | SPEC_READY | Tài liệu này, v1.1 |
| BA source / schema / Master Data audit | NOT_VERIFIED | Audit source đã làm (bảng field inventory dưới đây); Confluence và API thực chưa được mở |
| Shared utilities + base components | DONE | `src/shared-number-format.js` (SEVAGO_NUMBER 2.0: parseInput, validate, calc, display, column, aggregate exact), `src/shared-number-format.css`; `tests/numeric-std-unit.cjs` 25/25 PASS |
| Domain presets | DONE | GOLD_WEIGHT, METAL_WEIGHT, CONVERTED_STONE_WEIGHT, GOLD_EQUIVALENT_9999, MATERIAL_LOSS, RECOVERY_WEIGHT, GOLD_PURITY, QUANTITY, CURRENCY_VND, PERCENTAGE, CUSTOM; khai báo bằng `numberFormat.semanticType`. Preset UPDATE30 giữ nguyên hành vi |
| Advanced Data Table integration | DONE | `src/grid.js` (SUM chính xác cho cột có semantic type), `src/shared-cell-renderer.js` (đánh dấu giá trị thừa chữ số); sort / filter / copy / Excel theo raw: NUM-14, 16, 17, 22 PASS |
| Editable Detail Table integration | DONE | `src/shared-editable-lines.js`: ô số dùng Number Input dùng chung, lưu chuỗi canonical, `drafts()` chặn Lưu, lỗi dán chỉ ở ô đó. Sửa lỗi có sẵn: nhập vào ô số làm mất ô nhập (handler xóa nhầm phần tử kế tiếp) |
| Numeric Components playground | DONE | `#/apps/component/numeric-demo` (`src/modules/numeric-demo-page.js`, `numeric-demo.css`); 6 tab Guidelines / Input & Display / States / Table / Calculation / QA |
| Module migration | NOT_STARTED | Không field nghiệp vụ nào có đơn vị / scale / precision đã được BA xác nhận; giữ định dạng hiện tại (xem field inventory) |
| Report / Excel / Print | PARTIAL | Excel của Master Table: DONE (NUM-22). Report / Print: chưa có màn hình trong dự án |
| QA desktop/tablet/MES | PASS (Chrome macOS) | `tests/numeric-components.cjs` 23/23 (NUM-01…24, NUM-12/13 gộp), Desktop 1440 và MES 1024×600; Tablet 768 trong Handoff test. Safari / Edge / Windows / IME thật / cảm ứng thật: NOT_TESTED |
| AGENTS/docs references | DONE | AGENTS.md, docs/README.md, PAGE_REDESIGN_STANDARD.md, FORM_FIELDS_GUIDELINE.md, UI_SPECIFICATIONS.md, SHARED_COMPONENTS.md (STD-NUM-001 v2.0), docs/modules/component/README.md + numeric-demo/PAGE_SPECIFICATION.md |
| Component Handoff online | PUBLISHED | https://longproduct.github.io/sevago-component-handoff/ · repo LongProduct/sevago-component-handoff commit e094670; SHA-256 live đã đối chiếu; `tests/numeric-std-handoff.cjs` 10/10 PASS trên URL live. Thêm H-01…H-03, F-04 thêm F-04.08–10; ID cũ giữ nguyên. Master Table trong Handoff dùng engine bảng cũ nên thẻ bảng chỉ dẫn về ứng dụng |
| Production rollout | NOT_STARTED | Cần release được duyệt |

**Changed files (so với checkpoint):** `src/shared-number-format.js`, `src/shared-number-format.css` (mới), `src/shared-form-fields.js` (type goldweight / goldpurity / customnumber; quantity dùng preset QUANTITY và vẫn trả về số; parse chặt + giữ bản nháp chỉ cho field có semantic type; `setValue` không ghi đè bản nháp), `src/shared-record-fields.js`, `src/shared-record.js` (chặn Lưu khi có bản nháp lỗi), `src/shared-editable-lines.js`, `src/shared-cell-renderer.js`, `src/grid.js`, `src/modules/numeric-demo-page.js` + `numeric-demo.css` (mới), `src/modules/component-record-demo.js`, `src/modules/playground-page.js` (menu; Master Table Demo giữ 14 preset UPDATE30), `src/modules/playground-data.js`, `src/modules/form-fields-demo-config.js` (3 trường mới trong Number Input), `src/shared-icon-registry.json`, `build.py`; tests `numeric-std-unit.cjs`, `numeric-components.cjs`, `numeric-std-handoff.cjs` (mới) và cập nhật kỳ vọng của `form-fields-demo.cjs`, `form-fields-standard.cjs`, `master-record-update391.cjs`, `master-table-cell-types-update35.cjs`; Handoff tools `sync_numeric_std.py`, `measure-numeric-std.cjs`, `numeric_demo.js`, `components.txt`, `form_fields_catalog.py`, `form_fields_states.json`.

**Test results (22/12/2026, chạy mới):** unit 25/25 PASS; E2E NUM-01…NUM-24 23/23 PASS (NUM-24 so sánh trực tiếp với checkpoint); Handoff 10/10 PASS; regression 92 suite: 48 PASS, 44 FAIL. Cả 44 suite này đều lỗi y hệt trên checkpoint trước khi sửa (đã chạy lại để đối chiếu): không có lỗi mới.

### Field inventory (audit 22/12/2026)

| Module / Page | Field key | Semantic type | UoM / scale | Raw type | Input / Display / Storage precision | Rule / exception | Migration status | Evidence |
|---|---|---|---|---|---|---|---|---|
| Bag (`bags-data.js`) | TL IN, TL metal, TL đá, TL OUT | goldWeight / metalWeight / convertedStoneWeight (dự kiến) | Chưa có đơn vị trong source | number (mock `toFixed(2)`) | Chưa xác minh | Mock 2 chữ số; không đổi khi chưa có BA | NOT_MIGRATED | NUM-24 so với checkpoint: không đổi |
| Bag (`bags-data.js`) | goldContent (Hàm lượng vàng) | goldPurity (dự kiến) | Thang chưa xác minh | number | Chưa xác minh | 0–1 hay 0–100 chờ BA | NOT_MIGRATED | — |
| Bag Weighing | weight | goldWeight (dự kiến) | Ghi rõ "chưa xác minh" | number | sourcePrecision | Giữ nguyên | NOT_MIGRATED | — |
| Print Rejections | weight, length | — | Chưa xác minh | number | sourcePrecision | Giữ nguyên | NOT_MIGRATED | — |
| Returns | purity | goldPurity (dự kiến) | Chuỗi 0–1 hoặc "Không áp dụng" | text | — | Không chuyển chuỗi thành số | NOT_MIGRATED | — |
| Master Record Demo | weight (g), công thức Mock | — | Gram (Mock) | number | — | Không quy đổi sang Lượng | NOT_MIGRATED | NUM-24 |
| Các module | Số lượng | quantity | — | number | INTEGER | Hiển thị đã giống preset QUANTITY | NO_CHANGE_NEEDED | — |
| Component → Numeric Components | goldWeight, goldPurity, quantity, currencyVND, percentage, customNumber | Tất cả | TL / %, ₫ | decimal string | Theo §3 | Mock | DONE | `tests/numeric-components.cjs` |

### Các rule cần BA/Tech xác nhận trước khi áp dụng

| Rule | Câu hỏi | Trạng thái 22/12/2026 |
|---|---|---|
| Round mode | Half-up, half-even hay rule khác? Điểm round lúc display, posting hay export? | OPEN — engine có half-up / half-even; mặc định không làm tròn, hiện đủ và đánh dấu |
| Storage / API precision | Decimal string, JSON number, DB decimal(p,s)? Giới hạn min/max/magnitude? | OPEN — engine dùng chuỗi decimal; Record engine vẫn chuyển JS Number qua mock adapter |
| Tuổi vàng và tỷ lệ | 0–1 hay 0–100, theo mã hay số, unit display, độ chính xác tính toán? | OPEN — demo dùng thang 0–100 |
| Quy đổi UoM | Hệ số/phiên bản, source và target, trường đá quy đổi/carat, công thức 99.99? | OPEN — không quy đổi |
| Số âm / Zero | Field nào cho âm, min/max, zero hợp lệ với required? | OPEN — mặc định không cho âm; 0 hợp lệ với required |
| Aggregate | Null/invalid handling, mixed UoM, weighted ratios, scope tổng báo cáo? | PARTIAL — SUM bỏ qua null, khác đơn vị không cộng; AVG của cột semantic có thể hiện thừa chữ số |
| Clipboard / Excel | Locale import, decimal scale, export số lớn, chính sách paste partial/atomic? | OPEN — chưa có bulk paste nhiều ô vào Editable Lines |
| VND và quantity | Field nào có precision khác mặc định do nghiệp vụ (giá đơn vị, lượng chia nhỏ)? | OPEN |
### Final implementation report (AI Coding phải trả về)

1. Tổng kết audit và kiến trúc thật.
2. Changed files: paths, giải thích, component APIs/presets/formatters.
3. Migration scope: module/page/field đã chuyển; chưa chuyển và lý do.
4. Tests: lệnh, kết quả PASS/FAIL/NOT_TESTED; regression và responsive.
5. Unresolved business rules, tác động và người xác nhận; không bịa số liệu.
6. Docs/AGENTS/Handoff: path, version, commit/PR và URL publish đã xác minh.
7. Cập nhật Implementation Record + changelog trong chính file này.

## 12. Changelog

| Version | Date | Change |
|---|---|---|
| 1.0 | 22/12/2026 | Tổng hợp quy chuẩn do Product Design cung cấp, phân tách precision và UoM, bổ sung scope protection, kế hoạch triển khai, checklist QA và Implementation Record. Source project chưa được triển khai hoặc audit thực tế trong lần soạn file. |
| 1.1 | 22/12/2026 | Triển khai trong dự án: SEVAGO_NUMBER 2.0, Form Fields, Editable Lines, Master Table, trang Numeric Components; audit field; 24 test case PASS; tài liệu và Handoff (H-01…H-03, F-04). Quy tắc nghiệp vụ vẫn mở. |
