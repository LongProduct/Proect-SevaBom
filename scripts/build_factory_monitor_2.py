#!/usr/bin/env python3
"""Build the existing isolated Factory Monitor 2 React source into its iframe bundle.
Run npm ci in src/modules/factory-monitor-2 once, then this script. No shared engine changes.
"""
from pathlib import Path
import subprocess, re, base64, mimetypes
root=Path(__file__).resolve().parents[1]
app=root/'src/modules/factory-monitor-2'
subprocess.run(['npm','run','build'],cwd=app,check=True)
dist=app/'dist'
html=(dist/'index.html').read_text()
def inline_js(match):
    js=(dist/match[1].lstrip('/')).read_text()
    for asset in (dist/'assets').iterdir():
        if asset.suffix not in ('.jpg','.jpeg','.png','.svg','.webp'):continue
        data='data:'+mimetypes.guess_type(asset.name)[0]+';base64,'+base64.b64encode(asset.read_bytes()).decode()
        js=js.replace('/assets/'+asset.name,data)
    return '<script type="module">'+js.replace('</script','<\\/script')+'</script>'
html=re.sub(r'<script type="module" crossorigin src="([^"]+)"></script>',inline_js,html)
html=re.sub(r'<link rel="stylesheet" crossorigin href="([^"]+)">',lambda m:'<style>'+ (dist/m[1].lstrip('/')).read_text()+'</style>',html)
(root/'src/modules/factory-monitor-2-bundle.html').write_text(html)
print('Generated src/modules/factory-monitor-2-bundle.html')
