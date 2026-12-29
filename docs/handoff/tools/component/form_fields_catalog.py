"""Form Fields catalog: 60 samples with stable IDs. States come from the running demo (form_fields_states.json)."""
import json
from pathlib import Path
STATES=json.loads((Path(__file__).resolve().parent/'form_fields_states.json').read_text())
COMMON='label, placeholder, help, tooltip, required, disabled, readOnly, validate'
# control -> anatomy, properties, interaction, overflow
CONTROL={
'text':('Icon / Prefix → Input → Suffix → Clear','maxLength, minLength, pattern, prefix, suffix, prefixIcon','Gõ, dán, Clear; kiểm tra khi rời trường','Cuộn ngang khi nhập; … khi rời trường; Tooltip và copy đủ'),
'textarea':('Textarea → Bộ đếm','maxLength, rows, autoResize, maxHeight, plain, counter','Enter xuống dòng; kéo góc để tăng chiều cao (autoResize: tự giãn theo nội dung)','Xuống dòng, cuộn bên trong (autoResize: cuộn khi vượt maxHeight)'),
'richtext':('Thanh định dạng → Vùng soạn thảo','maxLength','Đậm, nghiêng, gạch chân, danh sách; dán được làm sạch','Xuống dòng, tự cao theo nội dung'),
'number':('Input căn phải → Đơn vị','numberFormat, min, max, step','↑ ↓ tăng giảm; định dạng khi rời trường; không làm tròn','Không cắt số: hiện #### và dòng Giá trị đầy đủ'),
'numberrange':('Từ → Đến → Đơn vị','numberFormat, min, max','Kiểm tra đủ hai đầu và Từ ≤ Đến','Hai ô xuống hàng khi hẹp; không cắt số'),
'picker':('Icon / Avatar → Giá trị → Clear → Chevron; Dropdown','options, load, selectedOptions, searchable, clearable, emptyText','↑ ↓ Home End Enter Esc; tìm không dấu; bấm ngoài để đóng','Một dòng, …; Tooltip, Dropdown và copy đủ'),
'cascader':('Trigger → Các cột theo cấp','options (children), clearable','← → đổi cấp; Enter chọn; chọn cấp cuối thì đóng','Compact Path giữ cấp cuối'),
'choice':('Ô chọn → Nhãn','options, multiple','Tab vào nhóm; mũi tên hoặc Space để chọn','Nhãn xuống dòng, ô chọn không co'),
'toggle':('Ô chọn / Switch → Nhãn trạng thái','onLabel, offLabel','Space bật hoặc tắt','Nhãn xuống dòng'),
'date':('Input → Clear → Icon lịch; Calendar','clearable','Gõ hoặc chọn lịch; mũi tên, PageUp / PageDown trong lịch','Giá trị ngắn, luôn hiện đủ'),
'daterange':('Từ ngày → Đến ngày','—','Như Date; kiểm tra Từ ≤ Đến','Hai ô xuống hàng khi hẹp'),
'time':('Input → Icon đồng hồ; Bảng giờ','—','Gõ 0830 hoặc chọn giờ và phút','Giá trị ngắn, luôn hiện đủ'),
'datetime':('Ngày → Giờ','—','Như Date và Time; phải đủ cả hai','Hai ô xuống hàng khi hẹp'),
'period':('Trigger → Clear → Icon lịch; Bảng 12 ô','clearable','Mũi tên di chuyển, Enter chọn, Esc đóng','Giá trị ngắn, luôn hiện đủ'),
'duration':('Giờ → Phút','—','Gõ số nguyên; phút từ 0 đến 59','Thiếu chỗ thì hiện dòng Giá trị đầy đủ'),
'scope':('Icon → Đường dẫn → Chevron; Bảng phạm vi','scope','Chọn lần lượt các cấp rồi Áp dụng','Compact Path giữ cấp cuối'),
'upload':('Nút chọn → Tệp / Ảnh → Giới hạn → Lỗi','maxFiles, maxBytes, accept','Bấm hoặc kéo thả; xem; xóa','Rút gọn giữa tên, giữ phần mở rộng'),
'computed':('Icon → Giá trị chỉ đọc → Copy','numberFormat, compute, generate','Không nhập tay; copy được','Chữ có …; số hiện #### và dòng Giá trị đầy đủ'),
'color':('Ô màu → Input; Bảng màu','—','Gõ #RRGGBB hoặc chọn màu','Giá trị ngắn, luôn hiện đủ'),
'unit':('Số → Đơn vị','units, numberFormat, min, max','Nhập số, chọn đơn vị; không tự quy đổi','Không cắt số; đơn vị luôn hiện'),
'signature':('Vùng ký → Gõ tên → Ký lại','—','Vẽ bằng chuột, bút, cảm ứng hoặc gõ tên','Ảnh co theo khung'),
'group':('Control → Control','fields','Tab qua từng control','Từng control theo quy tắc riêng; dưới 240px xếp dọc'),
'multivalue':('Chip → +N → Input → Clear','maxItems','Enter, dấu phẩy hoặc dán danh sách; Backspace xóa cuối','Chip vừa chỗ và +N'),
'fieldset':('Khung → Các trường con','fields, visible, dependsOn, compute','Đổi trường cha thì trường con cập nhật','Từng trường con theo quy tắc riêng'),
'repeatable':('Dòng → Trường con → Xóa; Thêm','fields, minItems, maxItems, itemLabel','Thêm, xóa; giữ số dòng tối thiểu','Từng trường con theo quy tắc riêng'),
'table':('Tiêu đề → Dòng nhập → Tổng','lines (columns, createRow, summary)','Thêm, xóa dòng; tính lại tổng','Bảng cuộn ngang bên trong'),
}
# id, name, demo key(s), usage, extra properties, limit
F=[
('F-03',[('Text','text','Tên, tiêu đề, nội dung một dòng','',''),('Textarea','textarea','Ghi chú nhiều dòng','',''),('Password','password','Mật khẩu; không dùng cho mã thường','autocomplete',''),('Email','email','Địa chỉ email','',''),('Phone','phone','Số điện thoại; lưu số, hiển thị theo nhóm','',''),('Search','search','Từ khóa lọc trong Form hoặc Picker; bảng dùng Table Search','',''),('Code','code','Mã nhập tay; tự viết hoa, giữ số 0 đầu','patternMessage',''),('Rich Text','richtext','Mô tả cần định dạng','','')]),
('F-04',[('Integer','integer','Số đếm nguyên','',''),('Decimal','decimal','Số thập phân không có đơn vị','',''),('Currency','currency','Tiền, mặc định VND','',''),('Percentage','percentage','Tỷ lệ phần trăm','percentageScale',''),('Quantity','quantity','Số lượng có nút tăng giảm','stepper',''),('Weight','weight','Khối lượng, đơn vị cố định','numberFormat.unit',''),('Number Range','numberrange','Khoảng giá trị khi lọc hoặc đặt dung sai','',''),('Gold Weight','goldweight','Trọng lượng vàng theo Lượng (STD-NUM-001)','numberFormat.semanticType','4 chữ số thập phân; đơn vị TL/L. Quy tắc làm tròn chờ BA'),('Gold Purity','goldpurity','Tuổi vàng, thang 0–100 (STD-NUM-001)','percentageScale','2 chữ số thập phân; thang 0–1 hay 0–100 chờ BA theo từng API'),('Custom Number','customnumber','Hệ số có độ chính xác khai báo rõ','numberFormat.decimalPlaces','Phải khai báo decimalPlaces 0–20')]),
('F-05',[('Single Select','select','Một lựa chọn, danh sách ngắn','',''),('Multi Select','multiselect','Nhiều lựa chọn có sẵn','multiple, maxItems',''),('Searchable Select','searchselect','Danh sách dài hoặc tải từ máy chủ','load(q)',''),('Radio','radio','2–5 lựa chọn, cần thấy hết','',''),('Checkbox','checkbox','Một xác nhận','',''),('Checkbox Group','checkboxgroup','Vài lựa chọn, cần thấy hết','',''),('Switch','switch','Bật hoặc tắt có hiệu lực ngay','',''),('Tree Select','treeselect','Chọn một nút trong cây','tree, leafOnly',''),('Cascading Select','cascader','Chọn lần lượt từng cấp đến cấp cuối','','')]),
('F-06',[('Date Picker','date','Một ngày','','Thứ tự ngày và tháng theo ngôn ngữ trình duyệt'),('Date Range','daterange','Khoảng ngày','','Thứ tự ngày và tháng theo ngôn ngữ trình duyệt'),('Time Picker','time','Giờ trong ngày','',''),('DateTime','datetime','Thời điểm chính xác','','Thứ tự ngày và tháng theo ngôn ngữ trình duyệt'),('Month / Year Picker','month,year','Kỳ báo cáo theo tháng hoặc năm','unitOf',''),('Duration','duration','Thời lượng; lưu tổng số phút','','')]),
('F-07',[('Record','record','Chứng từ hoặc bản ghi liên quan','load(q)',''),('Person','person','Một nhân viên','person',''),('Multi Person','persons','Nhiều nhân viên','person, multiple',''),('Department','department','Phòng ban, tổ, xưởng theo cây','tree',''),('Product','product','Sản phẩm có ảnh','image, description',''),('Bag','bag','Bag kèm trạng thái','status, tone',''),('Production Scope','scope','Cơ sở → Xưởng → Chuyền → Workcenter','','')]),
('F-08',[('Single File','file','Đúng một tệp','',''),('Multiple Files','files','Nhiều tệp, cần thấy danh sách','',''),('Single Image','image','Ảnh đại diện','',''),('Multiple Images','images','Bộ ảnh','',''),('Camera Capture','camera','Chụp tại hiện trường','','Cần HTTPS hoặc localhost và quyền Camera'),('Attachment','attachment','Đính kèm phụ, hiển thị gọn một dòng','','')]),
('F-09',[('Barcode','barcode','Mã Code 128','symbology','Dùng máy quét gõ phím; chưa quét bằng Camera'),('QR Code','qrcode','Mã QR','symbology','Dùng máy quét gõ phím; chưa quét bằng Camera'),('Color Picker','color','Màu nhận diện','',''),('Auto-generated Code','autocode','Mã do hệ thống sinh','','Quy tắc sinh mã do module cung cấp'),('Unit Input','unit','Số kèm đơn vị thay đổi được','','Không tự quy đổi đơn vị'),('Calculated Field','calculated','Giá trị tính từ trường khác','',''),('Signature','signature','Chữ ký xác nhận','','Không phải chữ ký số có giá trị pháp lý')]),
('F-10',[('Input Group','inputgroup','Vài control tạo thành một giá trị','',''),('Prefix / Suffix','affix','Phần cố định trước hoặc sau Text','',''),('Dependent Fields','dependent','Danh sách con phụ thuộc trường cha','',''),('Repeatable Fields','repeatable','Lặp một nhóm ít trường','',''),('Multi-value Fields','multivalue','Nhiều mã tự nhập','',''),('Editable Detail Table','table','Nhiều dòng, nhiều cột, có tổng','',''),('Dynamic Form Section','dynamic','Nhóm trường ẩn hiện theo điều kiện','','')])]
SPECIAL={'password':'Cuộn ngang; không hiện nội dung trong Tooltip','multiselect':'Chip vừa chỗ và +N, không có +0; copy đủ','persons':'Chip vừa chỗ và +N, không có +0; copy đủ','treeselect':'Đủ chỗ hiện cả đường dẫn; thiếu chỗ giữ cấp cuối','department':'Đủ chỗ hiện cả đường dẫn; thiếu chỗ giữ cấp cuối','person':'Avatar cố định, mã và tên một dòng, …; Tooltip và copy đủ'}
OPENABLE={'picker','cascader','date','daterange','time','datetime','period','scope','color'}
def fields():
 out=[]
 for page,items in F:
  for i,(name,keys,usage,extra,limit) in enumerate(items,1):
   keys=keys.split(',');s=STATES[keys[0]];anatomy,props,interaction,overflow=CONTROL[s['control']]
   out.append(dict(id=f'{page}.{i:02d}',page=page,name=name,tab=s['tab'],key=keys[0],keys=keys,types=[STATES[k]['type'] for k in keys],control=s['control'],usage=usage,anatomy=anatomy,properties=COMMON+''.join(', '+x for x in (props,extra) if x and x!='—'),interaction=interaction,overflow=SPECIAL.get(keys[0],overflow),states=s['states']+(['Open'] if s['control'] in OPENABLE else []),hasOverflow=s['overflow'],limit=limit,status='Đã có'))
 assert len(out)==60 and {k for x in out for k in x['keys']}==set(STATES)
 return out
