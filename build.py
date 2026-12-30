from pathlib import Path
import re,base64,mimetypes,json,hashlib
root=Path(__file__).resolve().parent
original=(root/'backups/figma-v1/index.html').read_text()
header=re.search(r'<header.*?</header>',original,re.S).group()
aside=re.search(r'<aside.*?</aside>',original,re.S).group()
tabs=re.search(r'<div class="tabs".*?</div>',original,re.S).group()
statuses=re.search(r'<div class="statuses".*?</div>',original,re.S).group()
# Preserve the original labels; map their existing interactions to ERP business states.
values=['','Mới','Đang xử lý','Đang xử lý','Hoàn thành','Đã huỷ']
i=iter(values)
statuses=re.sub(r'data-status="[^"]+"',lambda m:'data-status='+m.group().split('=',1)[1]+' data-value="'+next(i)+'"',statuses)
html=f'''<!doctype html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>SEVAGO — Advanced Data Table</title><style>__CSS__</style></head><body>
{header}
<div class="workspace">{aside}<main><h1>Quản lý nhân sự</h1><div class="view-row">{tabs}</div><section class="panel">{statuses}<div class="content">
<div class="toolbar" aria-label="Công cụ bảng"><button class="filter" id="filter" data-popup-trigger><img src="assets/29978-21837-942a1.svg" alt=""><span>Bộ lọc</span><b id="filter-count" hidden></b></button><button class="btn" id="sort" data-popup-trigger title="Sắp xếp" aria-label="Sắp xếp"><span data-icon="sort"></span><span class="tool-label">Sắp xếp</span><small class="toolbar-count" id="sort-count"></small></button><button class="btn" id="group" data-popup-trigger title="Nhóm" aria-label="Nhóm"><span data-icon="group"></span><span class="tool-label">Nhóm</span><small class="toolbar-count" id="group-count"></small></button>
<label class="search"><img src="assets/29978-21837-aed8d.svg" alt=""><button id="search-values-chip" class="search-values-chip" type="button" data-popup-trigger aria-haspopup="dialog" aria-expanded="false" hidden><span></span><span data-icon="down"></span></button><input id="search" type="text" placeholder="Tìm trong bảng…" aria-label="Tìm trong bảng" autocomplete="off" spellcheck="false"><span id="search-count" aria-live="polite" hidden></span><button id="search-close" title="Xóa tìm kiếm" aria-label="Xóa tìm kiếm" type="button" hidden><span data-icon="close"></span></button><button id="search-settings" title="Tùy chọn tìm kiếm" aria-label="Tùy chọn tìm kiếm" type="button" data-popup-trigger aria-haspopup="dialog" aria-expanded="false"><span data-icon="more"></span></button></label>
<label class="date quick-filter"><span>Ngày tạo</span><input type="date" id="date" aria-label="Ngày tạo"></label><label class="select-wrap quick-filter"><select id="status" aria-label="Trạng thái"><option value="">Tất cả trạng thái</option><option>Mới</option><option>Đang xử lý</option><option>Hoàn thành</option><option>Đã huỷ</option><option>Nháp</option><option>Đang tiếp nhận</option><option>Đang thực hiện</option><option>Trả hàng</option></select><img src="assets/29978-21837-d29bb.svg" alt=""></label>
<button class="btn" id="columns" title="Tùy chỉnh cột" aria-label="Tùy chỉnh cột" data-popup-trigger><span data-icon="columns"></span><span class="tool-label">Cột</span></button><button class="btn" id="more-tools" title="Công cụ khác" aria-label="Công cụ khác" data-popup-trigger><span data-icon="more"></span></button><div class="toolbar-right"><button class="primary" id="create"><img src="assets/29978-21837-1441d.svg" alt="">Tạo phiếu nhập</button><button class="square" id="quick-create" aria-label="Thêm phiếu nhập"><img src="assets/29978-21837-265f1.svg" alt=""></button></div></div>
<div class="grid-region"><div class="table-scroll" id="table-scroll" tabindex="0" aria-label="Bảng dữ liệu chỉ xem. Phím mũi tên để di chuyển, Enter mở chi tiết."><table id="data-table" role="grid" aria-readonly="true" aria-multiselectable="true"><colgroup id="colgroup"></colgroup><thead><tr id="head-row"></tr></thead><tbody id="body-rows"></tbody></table></div><div class="grid-state" id="grid-state" role="status" hidden></div></div>
<footer class="grid-footer"><div class="footer-summary"><span id="record-summary"></span></div><div class="pagination"><nav aria-label="Phân trang" id="pages"></nav><label class="select-wrap page-size"><select id="page-size" aria-label="Số dòng mỗi trang"><option value="50">50 / trang</option><option value="100">100 / trang</option><option value="all">Show All</option></select><img src="assets/29978-21907-d29bb.svg" alt=""></label></div></footer>
</div></section></main></div>
<div id="selection-toolbar" class="floating-selection" role="toolbar" aria-label="Thao tác bản ghi đã chọn" hidden><span id="selection-count"></span><button id="copy-codes" class="btn"><span data-icon="copy"></span>Copy mã</button><button id="planned-order" class="primary"><span data-icon="plus"></span>Tạo Planned Order</button><button id="clear-selection" aria-label="Bỏ chọn tất cả" title="Bỏ chọn tất cả"><span data-icon="close"></span></button></div>
<dialog id="main-dialog" aria-label="Chi tiết thao tác"></dialog><div class="toast" id="toast" role="status" hidden></div><script>__JS__</script></body></html>'''
CSS_FILES=['backups/figma-v1/styles.css', 'src/grid.css', 'src/shared-number-format.css', 'src/shared-person.css', 'src/shared-column-management.css', 'src/shell.css', 'src/shared-data-page.css', 'src/modules/bags.css', 'src/modules/factory-monitor.css', 'src/modules/factory-monitor-v15.css', 'src/modules/factory-monitor-2.css', 'src/shared-image-preview.css', 'src/shared-modal-portal.css', 'src/shared-barcode-preview.css', 'src/shared-attachments.css', 'src/shared-date-filter.css', 'src/shared-dashboard.css', 'src/shared-record.css', 'src/shared-people.css', 'src/shared-record-layout.css', 'src/shared-embedded-table.css', 'src/shared-toast.css', 'src/shared-form-fields.css', 'src/shared-selection-dialog.css', 'src/shared-master-dialog.css', 'src/shared-record-history.css', 'src/shared-list-overview.css', 'src/modules/list-overview-demo.css', 'src/shared-shortcuts.css', 'src/modules/shortcuts-demo.css', 'src/modules/numeric-demo.css', 'src/modules/embedded-table-demo.css', 'src/modules/selection-dialog-demo.css', 'src/modules/dialog-drawer-demo.css', 'src/modules/hierarchy-demo.css', 'src/modules/attendance.css', 'src/modules/planning.css', 'src/modules/permission.css', 'src/modules/hrm.css', 'src/modules/form-fields-demo.css', 'src/modules/record-layout-demo.css', 'src/shared-workflow.css', 'src/modules/workflow-demo.css']
# Business page CSS (selectors scoped to each module page). Not in the Component Handoff build.
BUSINESS_CSS={'src/modules/factory-monitor-v15.css', 'src/modules/factory-monitor-2.css', 'src/modules/permission.css', 'src/modules/attendance.css', 'src/modules/planning.css', 'src/modules/factory-monitor.css', 'src/modules/hrm.css'}
css_parts=[(f,(root/f).read_text()) for f in CSS_FILES]
css='\n'.join(t for f,t in css_parts)
# Keep original img selectors for initial geometry, then hydrate through the one renderer.
legacy_icon_assets=json.loads((root/'src/shared-icon-registry.json').read_text()).get('legacyAssets',{})
def icon_marker(match):
 tag=match.group();source=re.search(r'src="([^"]+)"',tag);entry=legacy_icon_assets.get(source.group(1)) if source else None
 if not entry:return tag
 return tag.replace(source.group(),f'data-sevago-icon="{entry["name"]}" width="{entry["size"]}" height="{entry["size"]}"')
html=re.sub(r'<img\b[^>]*>',icon_marker,html)
# Header optical assets are derived from approved originals; reject stale artifacts.
header_logos=json.loads((root/'assets/launcher/header/manifest.json').read_text())['entries']
for entry in header_logos:
 for source in entry['sources']:
  assert hashlib.sha256((root/source['path']).read_bytes()).hexdigest()==source['sha256'], 'Header logo source changed; run tools/normalize_header_logos.py'
 if entry['mode']=='normalized-header':
  assert hashlib.sha256((root/entry['asset']).read_bytes()).hexdigest()==entry['sha256'], 'Header logo derivative changed; regenerate assets'
assets={}
for p in (root/'assets').rglob('*'):
 if p.suffix in ['.svg','.png','.jpg','.woff2']:
  mime='font/woff2' if p.suffix=='.woff2' else mimetypes.guess_type(p)[0]
  assets[str(p.relative_to(root))]='data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()
grid_template=html.split('<script>__JS__</script>')[0]+'</body></html>'
# The iframe reuses the exact original Inter source and user portrait from the
# application DOM. Avoid embedding these two large approved assets twice.
grid_template=grid_template.replace('__CSS__',css.replace("url('assets/InterVariable.woff2') format('woff2')",'__SEVAGO_SHARED_INTER_SOURCE__'))
grid_template=grid_template.replace('src="assets/29978-21815-936bd.png"','src="__SEVAGO_SHARED_USER_PORTRAIT__"')
for key,url in assets.items():grid_template=grid_template.replace('src="'+key+'"','src="'+url+'"')
# Keep the engine source intact; the page adapter owns the root bootstrap.
grid_source=(root/'src/grid.js').read_text()
bootstrap='createTableInstance();\n})();'
assert grid_source.count(bootstrap)==1, 'Grid bootstrap changed; review page initialization.'
grid_source=grid_source.replace(bootstrap, '})();')
js="const PRODUCT="+repr(assets['assets/29978-21861-1bd11.png'])+";\nconst AVATAR="+repr(assets['assets/29978-21861-11360.png'])+";\n"+(root/'src/shared-date-filter.js').read_text()+'\n'+(root/'src/shared-attachments.js').read_text()+'\n'+(root/'src/shared-number-format.js').read_text()+'\n'+(root/'src/shared-person.js').read_text()+'\n'+(root/'src/shared-cell-renderer.js').read_text()+'\n'+(root/'src/shared-loading.js').read_text()+'\n'+(root/'src/shared-floating-popover.js').read_text()+'\n'+(root/'src/shared-column-management.js').read_text()+'\n'+grid_source
js+='\nconst SEVAGO_GRID_TEMPLATE='+json.dumps(grid_template)+'''.replace('__SEVAGO_SHARED_INTER_SOURCE__',Array.from(document.styleSheets[0].cssRules).find(rule=>rule.type===CSSRule.FONT_FACE_RULE&&rule.style.fontFamily.replace(/[\"']/g,'')==='Inter').style.src).replace('__SEVAGO_SHARED_USER_PORTRAIT__',document.querySelector('#user img').getAttribute('src'));\n'''+(root/'src/grid-host.js').read_text()+'\n'+(root/'src/vendor/bwip-js-min.js').read_text()+'\n'+(root/'src/shared-modal-portal.js').read_text()+'\n'+(root/'src/shared-image-preview.js').read_text()+'\n'+(root/'src/shared-barcode-preview.js').read_text()+'\n';
# Shared SVG icon source: approved Seva Line first; official Rounded only for documented gaps.
icon_registry=json.loads((root/'src/shared-icon-registry.json').read_text())
assert set(icon_registry['aliases'].values())<=set(icon_registry['icons']), 'Unknown icon alias.'
assert set(icon_registry['sidebar'].values())<=set(icon_registry['aliases']), 'Unknown Sidebar icon alias.'
icon_records=[record for item in icon_registry['icons'].values() for record in [item,*item.get('variants',{}).values()]]
icon_assets={v['asset']:(root/v['asset']).read_text() for v in icon_records}
assert all('<svg' in svg for svg in icon_assets.values()), 'Invalid local icon asset.'
js+='\n/* Material Symbols, Google — Apache-2.0\n'+(root/'assets/icons/material-rounded/LICENSE').read_text().replace('*/','* /')+'\n*/\n'
js+='\nconst SEVAGO_ICON_DATA='+json.dumps({**icon_registry,'svgAssets':icon_assets})+';\n'+(root/'src/shared-icon.js').read_text()+'\n'+(root/'src/shared-toast.js').read_text()+'\n'
js+='\nconst SHELL_ASSETS='+json.dumps({('header-'+p.stem if p.parent.name=='header' else 'v2-'+p.stem if p.parent.name=='v2' else p.stem):assets[str(p.relative_to(root))] for p in (root/'assets/launcher').rglob('*.svg')})+';\n'+(root/'src/application-icons.js').read_text()+'\n'+(root/'src/shared-header.js').read_text()+'\n'+(root/'src/shared-page-actions.js').read_text()+'\n'+(root/'src/shared-data-page.js').read_text()+'\n'+(root/'src/shared-sidebar.js').read_text()+'\n'
js+=(root/'src/shared-shortcuts.js').read_text()+'\n'+(root/'src/shared-dashboard.js').read_text()+'\n'+(root/'src/shared-record-fields.js').read_text()+'\n'+(root/'src/shared-editable-lines.js').read_text()+'\n'+(root/'src/shared-record.js').read_text()+'\n'+(root/'src/shared-embedded-table.js').read_text()+'\n'+(root/'src/shared-hierarchy-table.js').read_text()+'\n'+(root/'src/shared-form-fields.js').read_text()+'\n'+(root/'src/shared-selection-dialog.js').read_text()+'\n'+(root/'src/shared-master-dialog.js').read_text()+'\n'+(root/'src/shared-list-overview.js').read_text()+'\n'+(root/'src/shared-people.js').read_text()+'\n'+(root/'src/shared-record-layout.js').read_text()+'\n'+(root/'src/shared-record-history.js').read_text()+'\n'+(root/'src/shared-workflow.js').read_text()+'\n'
# Small real Attachment Demo fixtures; full file payload is used only by explicit actions.
attachment_mimes={'.pdf':'application/pdf','.xlsx':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document','.webm':'video/webm','.wav':'audio/wav','.zip':'application/zip','.stl':'model/stl','.bin':'application/octet-stream'}
attachment_demo={p.name:{'url':'data:'+attachment_mimes[p.suffix]+';base64,'+base64.b64encode(p.read_bytes()).decode(),'size':p.stat().st_size,'mimeType':attachment_mimes[p.suffix]} for p in (root/'assets/attachments').iterdir() if p.suffix in attachment_mimes}
js+='\nconst SEVAGO_ATTACHMENT_DEMO_ASSETS='+json.dumps(attachment_demo)+';\n'
# Factory Monitor 2 bundle is served as a static file (src/modules/factory-monitor-2-bundle.html).
# Not embedded in the standalone HTML; the page requires HTTP server mode.
MODULE_JS=['src/modules/bags-data.js', 'src/modules/bags-scope.js', 'src/modules/bags-export.js', 'src/modules/bags-page.js', 'src/modules/bag-weighing-page.js', 'src/modules/print-rejections-page.js', 'src/modules/returns-page.js', 'src/modules/factory-monitor-data.js', 'src/modules/factory-monitor-page.js', 'src/modules/factory-monitor-v15-data.js', 'src/modules/factory-monitor-v15-page.js', 'src/modules/factory-monitor-2-data.js', 'src/modules/factory-monitor-2-page.js', 'src/modules/production-overview-data.js', 'src/modules/production-overview-page.js', 'src/modules/manufacturing-execution.js', 'src/modules/attendance-calendar-data.js', 'src/modules/attendance-calendar-page.js', 'src/modules/attendance-config-data.js', 'src/modules/attendance-ops-data.js', 'src/modules/attendance-ops-page.js', 'src/modules/attendance-config-page.js', 'src/modules/attendance.js', 'src/modules/planning-data.js', 'src/modules/planning-page.js', 'src/modules/planning.js', 'src/modules/permission-data.js', 'src/modules/permission-role-create-page.js', 'src/modules/permission.js', 'HRM_SEED', 'src/modules/hrm-data.js', 'src/modules/hrm-page.js', 'src/modules/hrm.js']
# Component fixtures: data and engines read by Shared Components and Component Demos (Production Scope field,
# Excel export, Mock people / calendars / Bags). They register no module, page or sidebar.
COMPONENT_FIXTURES={'src/modules/attendance-ops-data.js', 'src/modules/permission-data.js', 'src/modules/hrm-data.js', 'src/modules/bags-export.js', 'HRM_SEED', 'src/modules/attendance-config-data.js', 'src/modules/bags-data.js', 'src/modules/bags-scope.js', 'src/modules/attendance-calendar-data.js'}
def module_js(names):return '\n'.join('window.SEVAGO_HRM_SEED='+json.dumps(json.loads((root/'src/modules/hrm-seed.json').read_text()),ensure_ascii=False)+';' if p=='HRM_SEED' else (root/p).read_text() for p in names)
js_head=js
js_tail='\nconst SEVAGO_PLAYGROUND_IMAGES='+json.dumps([assets['assets/playground/'+name+'.jpg'] for name in ['square','landscape','portrait']])+';\nconst SEVAGO_PLAYGROUND_AVATARS='+json.dumps([assets['assets/playground/avatar-'+name+'.jpg'] for name in ['craftsman','technician']])+';\n'+(root/'src/modules/playground-data.js').read_text()+'\n'+(root/'src/modules/hierarchy-demo-page.js').read_text()+'\n'+(root/'src/modules/playground-page.js').read_text()+'\n'+(root/'src/modules/record-demo-employee.js').read_text()+'\n'+(root/'src/modules/record-demo-config.js').read_text()+'\n'+(root/'src/modules/record-demo-data.js').read_text()+'\n'+(root/'src/modules/record-layout-demo-data.js').read_text()+'\n'+(root/'src/modules/record-history-demo-data.js').read_text()+'\n'+(root/'src/modules/record-layout-demo-guide.js').read_text()+'\n'+(root/'src/modules/record-history-demo-guide.js').read_text()+'\n'+(root/'src/modules/record-layout-demo-page.js').read_text()+'\n'+(root/'src/modules/record-demo-detail.js').read_text()+'\n'+(root/'src/modules/record-business-demo.js').read_text()+'\n'+(root/'src/modules/record-warehouse-demo.js').read_text()+'\n'+(root/'src/modules/record-demo-page.js').read_text()+'\n'+(root/'src/modules/form-fields-demo-config.js').read_text()+'\n'+(root/'src/modules/form-fields-demo-page.js').read_text()+'\n'+(root/'src/modules/shortcuts-demo-page.js').read_text()+'\n'+(root/'src/modules/numeric-demo-page.js').read_text()+'\n'+(root/'src/modules/embedded-table-demo-page.js').read_text()+'\n'+(root/'src/modules/selection-dialog-demo-page.js').read_text()+'\n'+(root/'src/modules/dialog-drawer-demo-page.js').read_text()+'\n'+(root/'src/modules/list-overview-demo-page.js').read_text()+'\n'+(root/'src/modules/workflow-demo-data.js').read_text()+'\n'+(root/'src/modules/workflow-demo-page.js').read_text()+'\n'+(root/'src/modules/component-record-demo.js').read_text()+'\n'+(root/'src/shell.js').read_text()
template=html
def page(css_text,js_text):
 css_text=css_text.replace("url('assets/InterVariable.woff2')","url('"+assets['assets/InterVariable.woff2']+"')")
 out=template.replace('__CSS__',css_text).replace('__JS__',js_text)
 for key,url in assets.items():out=out.replace('src="'+key+'"','src="'+url+'"')
 return out
# Project website: the whole application (every business module).
html=page(css,js_head+module_js(MODULE_JS)+js_tail)
(root/'index.html').write_text(html)
(root/'SEVAGO_Advanced_Data_Table.html').write_text(html)
print('Built standalone HTML:',len(html),'characters')
# Component Handoff application: Module Component only. The same shared sources and Component Demo pages, the
# component fixtures; no business page, module definition, business Sidebar or launcher catalog.
handoff=page('\n'.join(t for f,t in css_parts if f not in BUSINESS_CSS),"window.SEVAGO_BUILD_PROFILE='component-handoff';\n"+js_head+module_js([p for p in MODULE_JS if p in COMPONENT_FIXTURES])+js_tail)
(root/'build').mkdir(exist_ok=True);(root/'build/component-handoff-app.html').write_text(handoff)
print('Built Component Handoff application:',len(handoff),'characters')
