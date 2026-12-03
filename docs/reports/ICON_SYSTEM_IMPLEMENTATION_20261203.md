# SEVAGO Icon System — Material Symbols Rounded, 03/12/2026

**Giai đoạn 1 đã triển khai vào source và Shared Sidebar. Giai đoạn 2 đã audit/lập mapping, chưa thay icon diện rộng.**

[Ứng dụng dev](http://localhost:5173/#/apps/manufacturing-execution/bags).

## Kết quả và phạm vi

Shared Sidebar dùng Material **Symbols Rounded** mới, FILL 0, weight 400, grade 0, optical size 20, màu `currentColor`. Các icon Sidebar là **20px**, gồm icon menu, chevron và collapse. Sidebar giữ **214/56px**, item cấp 1 **202 × 44px**, cấp 2 **202 × 40px**, font Inter 14/13px, padding/gap/radius, màu và tương tác hiện có.

`SEVAGO_ICON` là implementation chung cho generic UI icon. Sidebar không còn helper SVG riêng. Generic icon mới phải dùng component này và registry tập trung; tài liệu component/index đã ghi nhận chuẩn. Header, Button/Form/Table/Modal hiện tại chưa được migration. Helper SVG cũ và dependency `lucide-react` của Factory vẫn được giữ cho các consumer hiện tại.

Machine/Workstation SVG, hình minh họa thiết bị, logo/brand/application assets, avatar và barcode/QR thực để quét không thuộc phạm vi thay thế. Source các Page, business logic, routing, permission configuration và table engine/template không đổi.

## Font chính thức và payload

- Nguồn: [Google Material Symbols guide](https://developers.google.com/fonts/docs/material_symbols) và [official variable-font repository](https://github.com/google/material-design-icons/tree/master/variablefont).
- WOFF2 được lấy qua Google Fonts CSS API, family **Material Symbols Rounded**, subset **70 symbol** có trong registry. Không dùng font Material Icons cũ, Rounded/Sharp/Outlined không bị trộn trong implementation mới.
- Asset: `assets/fonts/material-symbols-rounded/material-symbols-rounded.woff2`, **88.752 byte (~88,8 KB)**. Hash SHA-256: `b93c6263dc2eb4571e27ee3aefe58bcc774c8440f17b53d48cf0025967441170`.
- `manifest.json` giữ URL CSS và WOFF2 gốc, upstream commit của codepoints/license, thời điểm tải, codepoints và checksum. Font metadata và 70/70 codepoint đã được kiểm tra bằng FontTools trong môi trường tạm; không thêm dependency vào ứng dụng/build.
- Font variable thực có FILL 0–1, wght 100–700, GRAD -50–200, opsz 20–48. Component giới hạn opticalSize theo chuẩn SEVAGO ở **20/24**; manifest phân biệt khoảng đã request và khoảng native thực tế Google trả về.
- License Apache 2.0 được giữ trong asset folder và nhúng đầy đủ vào cả hai HTML standalone để giữ license khi phân phối file offline.
- `build.py` nhúng font **một lần mỗi application artifact**. Grid iframe template giữ nguyên và không bị chèn thêm payload font. Runtime không gọi Google, không cần API key/authentication.
- `scripts/update-material-symbols.py` là workflow cập nhật có chủ đích: kiểm tra tên theo codepoints chính thức, tải subset WOFF2 và license. Build chỉ đọc local assets, kiểm tra hash/registry; không tải font tự động.

## Component và registry

[API contract đầy đủ](../components/ICON_SYSTEM.md).

```js
const icon = SEVAGO_ICON.create({
  name: 'search', size: 20, color: 'currentColor',
  fill: 0, weight: 400, grade: 0, opticalSize: 20,
  className: 'optional-class'
});
```

- `src/shared-icon-registry.json`: functional aliases và mapping Sidebar. Alias/canonical name được kiểm tra trước khi tạo DOM; tên chưa bundle hoặc property không hợp lệ phát sinh lỗi rõ ràng.
- `src/shared-icon.js`: trả về một `span.sevago-icon` có box cố định, `flex:none`, `line-height:1`, `aria-hidden=true`. Glyph con dùng font/axes riêng; chữ active/bold của parent không tự đổi weight của icon.
- Hỗ trợ size **16, 20, 24, 32, 48px**. Default opticalSize là 20 cho size ≤20, còn lại 24. Color mặc định kế thừa parent; các trạng thái hover/active/disabled/focus/selected tiếp tục do control cha sở hữu. Fill 1 chỉ dùng khi caller yêu cầu rõ cho trạng thái/design system phù hợp.
- Icon không tạo tab stop hoặc handler. Icon-only button phải có accessible label ở button; toàn bộ button Sidebar được kiểm tra có label đầy đủ.
- `ready()`/`status()` và WeakMap deduplicate FontFace/style theo Document. Application chính chỉ đăng ký một font. Consumer iframe sau này dùng cùng implementation với owner Document; không copy renderer.

## Loading và interaction

Sử dụng private-use codepoint chính thức thay cho tên ligature ASCII. Glyph luôn ẩn cho tới khi font sẵn sàng, còn ô icon luôn giữ kích thước cố định. Font lỗi giữ glyph ẩn và báo trạng thái error qua API/data attribute, không hiển thị tên icon hay ô tofu. Font load/background rejection được xử lý.

Sidebar đổi selector label sang `.ss-label` để tooltip/ellipsis/collapse đọc đúng nhãn nghiệp vụ khi icon cũng dùng span. Tooltip tiếp tục hiển thị tên gốc đầy đủ; không lấy text glyph hoặc tên Material Symbol. Collapse, flyout, 2 cấp menu, aria-controls, focus, active route, loading/ẩn quyền và state của các module giữ nguyên.

## File đã chỉnh sửa/thêm

| File | Nội dung |
| --- | --- |
| `src/shared-icon.js` | Shared component, validation, axes, fixed geometry, loading và per-Document cache. |
| `src/shared-icon-registry.json` | Registry aliases + Sidebar mapping. |
| `src/shared-sidebar.js` | Dùng Shared Icon 20px, bỏ SVG paths riêng, tách selector label khỏi glyph. |
| `assets/fonts/material-symbols-rounded/` | Official WOFF2, manifest, Apache license và provenance README. |
| `scripts/update-material-symbols.py` | Workflow tải/cập nhật subset chính thức có chủ đích. |
| `build.py` | Kiểm tra registry/hash; nhúng font/data/component/license một lần tại application level. |
| `docs/components/ICON_SYSTEM.md`, `SHARED_COMPONENTS.md`, `docs/README.md` | API và chuẩn áp dụng cho generic icon mới. |
| `docs/reports/ICON_SYSTEM_MIGRATION_AUDIT_20261203.md` | Inventory, mapping Sidebar đã áp dụng, 44 mapping Table/Form/Button và đề xuất Header/Modal để review. |
| `tests/shared-icons.cjs` | Font/component/state/loading/offline browser checks. |
| `tests/shared-sidebar-v31.cjs`, `tests/shared-sidebar-v31-size.cjs` | Cập nhật selector label và kỳ vọng icon Sidebar 20px theo chuẩn mới. |
| `tests/shared-icons*-results.json`, `tests/material-symbols-font-results.json`, `tests/shared-icons-artifacts/` | Kết quả mới, logs, ảnh, probe và preservation proof. |
| `index.html`, `SEVAGO_Advanced_Data_Table.html` | Sinh lại bằng build; không chỉnh HTML thủ công. |

## Test mới trên Chrome

| Kiểm tra | Kết quả |
| --- | --- |
| Shared Icon browser suite | **12/12 PASS** |
| Sidebar interaction | **20/20 PASS** |
| Sidebar DevTools size/reference | **7/7 PASS** |
| Factory Layout 2 integration | **8/8 PASS** |
| Matrix shared 11 suite | **100 PASS, 6 assertion legacy FAIL** giống checkpoint trước lượt sửa |
| Font cmap/native metadata | **70/70 glyph hợp lệ**, đúng family Rounded và 4 variable axes |
| Build, JavaScript/Python syntax, whitespace diff | **PASS** |

Các trường hợp thực tế đã kiểm tra:

- Default 0/400/0/20; props size/color/fill/weight/grade/opticalSize/className; tên/properties sai bị chặn.
- Tất cả 70 glyph vẽ được hình hợp lệ trên Canvas, khác missing-glyph/blank; không có tên ligature ASCII trong glyph text.
- Default/Hover/Active/Disabled/Focus/Selected kế thừa đúng màu parent; icon không thêm focus target; icon-only button có label.
- Sidebar expanded/collapsed, chevron/flyout, tooltip dài, active level 1/2, route Back/Forward, quyền loading/hidden/revocation, keyboard, reduced motion và nhiều instance.
- Tạo 100 icon và chuyển module vẫn chỉ có **một FontFace/style** trong application Document.
- Tải font chậm: glyph ẩn, vị trí/kích thước từng item trước/sau bằng nhau; **layout shift do font readiness = 0** trong phép đo.
- Giả lập lỗi font: không ló text/tofu, box và accessible label vẫn giữ nguyên.
- Chặn Google Fonts/Gstatic: ứng dụng vẫn render đủ icon; runtime request tới Google **0**.
- Mở HTML standalone với browser offline: font self-host vẫn render.
- Responsive 320–1440px trong các suite; UI probe tại 375/768/1440px không có horizontal overflow hoặc broken image. Ảnh Sidebar thực đã được mở và kiểm tra.
- Factory regression kiểm tra G/L1/L2, Worker/Bag/Machine dispatch, persistence, iframe identity, Header scope và 24 machine assets/semantic zoom; source các renderer đó không đổi.

Tổng **147 nhóm PASS / 6 assertion legacy FAIL**. Sáu assertion cũ được đối chiếu cùng tên lỗi với checkpoint (kỳ vọng icon/launcher/page count và fixture legacy cũ), không có nhóm lỗi mới. Không báo toàn bộ matrix là xanh. Báo cáo JSON lưu exit code và log riêng từng suite. Matrix dùng test adapter `?legacy=1` có sẵn để khởi động đúng fixture legacy; production bootstrap không thay đổi.

## Bảo toàn và bằng chứng

Checkpoint: `/tmp/sevago-material-symbols-20261203-145826`. Trong các runtime source đã tồn tại, chỉ `src/shared-sidebar.js` thay đổi; **145 source khác và grid iframe template giữ nguyên**. Font component/registry là file mới. Các thay đổi Factory có sẵn và các file result ngoài nhiệm vụ được bảo toàn; bằng chứng test mới được lưu riêng trong `shared-icons-artifacts` trước khi phục hồi artifact cũ.

- [Icon results](../../tests/shared-icons-results.json)
- [Matrix và baseline comparison](../../tests/shared-icons-regression-results.json)
- [Sidebar interaction mới](../../tests/shared-icons-artifacts/shared-sidebar-v31-results.json)
- [DevTools size/reference mới](../../tests/shared-icons-artifacts/shared-sidebar-v31-size-results.json)
- [Font metadata/cmap](../../tests/material-symbols-font-results.json)
- [Ảnh Sidebar Rounded](../../tests/shared-icons-artifacts/sidebar-rounded.png)
- [Source preservation](../../tests/shared-icons-artifacts/preservation.json)
- [Mapping giai đoạn 2 để review](ICON_SYSTEM_MIGRATION_AUDIT_20261203.md)

Không commit, push hoặc deploy. Giai đoạn 2 chưa thay thế icon ở Header, Button/Form/Table/Modal hoặc các Page.
