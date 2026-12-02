# Factory Workstation Library V2 — Functional audit

2026-12-02 · Manufacturing Execution / Layout nhà máy 2 · PAGE_ONLY.

## Audit trước khi sửa

| Yêu cầu | Hiện trạng đầu phiên | Kết quả triển khai |
| --- | --- | --- |
| Seat độc lập | PARTIAL: chỉ bàn 1/2 mặt thêm mới có thao tác tạo Seat | Cả 7 loại bàn sản xuất dùng Seat thật, có ID/mapping/runtime và hit area riêng |
| G/L1/L2 | MISSING: 115 PhysicalBench vẫn là ô lưới cũ | Chuyển cả 202 Workstation hiện hữu; giữ toàn bộ tọa độ/ID/mapping/runtime gốc |
| Worker | EXISTING: gán/gỡ/thay/chuyển qua guard chung | Tái sử dụng luồng Preview → Confirm; avatar độc lập Bag Count |
| Bag execution | MISSING: chưa có nút thực thi từng Bag | IN/ON/OFF/OUT theo Bag, guard và kiểm tra lại lúc xác nhận |
| Edit | PARTIAL: Seat không đi cùng bàn; duplicate giữ ID Seat | Transform bàn/Seat nguyên tử; giữ khóa từng mặt; tách identity khi duplicate/paste; chặn xóa đối tượng đang có custody |
| Playground | PARTIAL: thumbnail và dấu Seat tĩnh | 10 component tương tác; Seat/worker/Bag/status/mode; native drag; đưa cấu hình vào Builder chưa lưu |
| Phụ trợ | MISSING: chưa gán người phụ trách/lưu ngăn Bag | Gán người phụ trách; ngăn/Bag demo riêng cho rack/transfer; không sinh Seat sản xuất |
| Save/reload | PARTIAL: chỉ cấu hình đã có | Migration lặp lại không tạo trùng; giữ hình học, Seat links, custody và dữ liệu phụ trợ |

## Phạm vi dữ liệu

| Tầng | Workstation | Bàn sản xuất | Seat liên kết với bàn | Tổng Seat sau migration |
| --- | ---: | ---: | ---: | ---: |
| G | 42 | 42 | 81 | 330 |
| L1 | 92 | 83 | 381 | 409 |
| L2 | 68 | 57 | 364 | 409 |

20 Seat mock trống được thêm cho bàn chưa có Seat: L1 +12, L2 +8. Không thay thế
1.128 Seat gốc; không đổi Worker/Machine/Bag gốc. Các Seat còn lại thuộc vị trí máy
hoặc các vị trí độc lập. 20 Workstation phụ trợ không sở hữu Seat sản xuất.

ID migration ổn định theo object; migration không chạy thêm Seats trên các tầng
ngoài G/L1/L2. Layout người dùng được nâng cấp tại chỗ, bản sao lịch sử giữ nguyên.
Mặt A/B được suy ra từ vị trí Seat gốc; không xếp lại vị trí để thực hiện migration.
Checkpoint toàn bộ thay đổi có sẵn trước phiên:
`/tmp/sevago-workstation-functional-20261202-112743`.

## Kiểm thử

Kết quả cuối được ghi bằng timestamp thực tế trong các JSON bên dưới. Không dùng
báo cáo visual trước đó làm bằng chứng cho chức năng mới.

PASS toàn bộ: lint, hai build, 7 nhóm data gốc, 7 nhóm functional data, 6 nhóm
functional browser, 7 nhóm Monitor/Dispatch/Machine V2.1, 7 nhóm Builder và 4 nhóm
Layout cũ. Browser ghi nhận 0 JavaScript error. Chrome local; không phải chứng nhận
Safari/Firefox hoặc Production.

- `npm --prefix src/modules/factory-monitor-2 run lint`.
- `python3 scripts/build_factory_monitor_2.py` và `python3 build.py`.
- [Data gốc — 7 nhóm](../../tests/factory-monitor-2-data-results.json).
- [Functional data — 7 nhóm](../../tests/factory-workstation-functional-data-results.json).
- [Functional browser — 6 nhóm](../../tests/factory-workstation-functional-results.json).
- [Monitor/Dispatch/Machine V2.1 — 7 nhóm](../../tests/factory-monitor-2-results.json).
- [Builder — 7 nhóm](../../tests/factory-monitor-2-builder-results.json).
- [Layout nhà máy cũ — 4 nhóm](../../tests/factory-workstation-legacy-results.json).

Browser dùng Chrome headless qua Playwright runtime local, profile riêng và
`SEVAGO_TEST_URL=http://127.0.0.1:6224`.

Source chính: `utils/functionalWorkstations.ts` (ownership/migration/transform),
`utils/workstationExecution.ts` (guard từng Bag), `data/builderMasterData.ts`
(tạo/cập nhật Seat), các panel Builder/Playground và `WorkstationSpecialLayer.tsx`.
`App.tsx` giữ một nguồn runtime cho Canvas, Detail, KPI và Resource List.

Functional browser thực hiện native drag từ thư viện cho đủ 7 loại bàn, tạo Seat
vào WC có sẵn, click từng Seat, gán người với 0 Bag, thay người, giao Bag và chạy
ON/OFF/OUT/chuyển Bag lần lượt qua đủ 7 component. Nó cũng kiểm tra IN, guard
custody, giữ nguyên sibling Bags, holding count, persistence; mouse move/resize/rotate,
chỉnh Seat riêng, undo/redo, duplicate, chặn xóa, liên kết lại Seat có sẵn; preview
10 loại và dữ liệu supervisor/rack/transfer sau reload.

Data audit duyệt mọi Workstation trên 3 tầng, so từng object/Seat gốc, uniqueness,
mapping, migration lặp lại và giữ ID mặt B khi giảm Seat mặt A. Đây là audit toàn
bộ dữ liệu, bổ sung cho các thao tác browser đại diện; không tuyên bố đã click tay
toàn bộ 1.148 Seat. Browser cũng kiểm tra các entry point DataTransfer cũ; test mới
dùng native drag cho thư viện và native pointer cho transform.

## Nghiệp vụ demo và giới hạn

IN chỉ nhận lại Bag OUT; ON từ IN/OFF/PAUSE/PENDING/SETUP; OFF từ ON/SETUP; OUT từ
trạng thái đã dừng. Seat/WC phải ACTIVE, Worker hiện diện/đúng assignment, máy phải
sẵn sàng khi áp dụng. Chỉ một Bag ON/SETUP tại Seat. Các guard này là quy tắc demo,
quyền sản xuất và routing chưa được BA xác minh; trang không nối Production API.

Supervisor responsibility không phải assignment sản xuất. Bag demo trong ngăn rack
và bàn trung chuyển không phải Bag từ hàng đợi sản xuất. UI ghi rõ mock/chưa mapping;
chưa có đặc tả kho WIP, QC, phân loại và đóng gói cho Production. Persist qua
localStorage theo origin, chưa có backend hoặc đồng bộ nhiều người dùng.

MachineV2, machineV2Assets, MachineSeatNode, machineTypes và các source shared đã
được đối chiếu hash với checkpoint; không chỉnh chúng. Trang Layout cũ kiểm tra
hồi quy riêng. Không thêm dependency, commit, push hay deploy trong phiên này.
[Kết quả đối chiếu file](../../tests/factory-workstation-protection-results.json).
