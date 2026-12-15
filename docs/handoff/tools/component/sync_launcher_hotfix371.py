#!/usr/bin/env python3
"""Patch only the existing App Launcher icon and A-02/D-17 Handoff specifications."""
from pathlib import Path
import argparse, base64, gzip, hashlib, json
from sync_layout_hotfix import unpack, catalog

ROOT = Path(__file__).resolve().parents[4]
IDS = {'A-02', 'D-17'}
RULE = '.sevago-icon[data-icon-style="Solid"] [fill]:not([fill="none"]){fill:currentColor}'

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('file', type=Path)
    p.add_argument('--measurements', type=Path)
    args = p.parse_args()
    html = args.file.read_text()
    meta, app, ms, aps = unpack(html)
    token = 'const SEVAGO_ICON_DATA='
    pos = app.index(token) + len(token)
    data, length = json.JSONDecoder().raw_decode(app[pos:])
    registry = json.loads((ROOT / 'src/shared-icon-registry.json').read_text())
    old = data['icons']['apps']['asset']
    record = registry['icons']['apps']
    assert record['style'] == 'Solid' and record['nodeId'] == '28723:55808'
    data['icons']['apps'] = record
    data['svgAssets'][record['asset']] = (ROOT / record['asset']).read_text()
    if old != record['asset'] and not any(i['asset'] == old for i in data['icons'].values()):
        data['svgAssets'].pop(old, None)
    app = app[:pos] + json.dumps(data, ensure_ascii=False) + app[pos+length:]
    if RULE not in app:
        anchor = '.sevago-icon[data-icon-source="material"] [fill]:not([fill="none"]){fill:currentColor}'
        assert app.count(anchor) == 1
        app = app.replace(anchor, anchor + '\n' + RULE)
    specs = catalog('components.txt')
    for item in meta['components']:
        if item['id'] in IDS:
            item['rules'] = specs[item['id']]['r']
            item['accept'] = specs[item['id']]['a']
    meta['hash'] = hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        measured = json.loads(args.measurements.read_text())
        assert measured['hash'] == meta['hash'] and set(measured['items']) == IDS
        meta['measurements'].update(measured['items'])
    for (start, end), value in sorted([
        (ms, json.dumps(meta, ensure_ascii=False).replace('</', '<\\/')),
        (aps, base64.b64encode(gzip.compress(app.encode(), 9, mtime=0)).decode())
    ], reverse=True):
        html = html[:start] + value + html[end:]
    args.file.write_text(html)
    print(json.dumps({'file': str(args.file), 'hash': meta['hash'], 'sections': sorted(IDS)}))

if __name__ == '__main__':
    main()
