#!/usr/bin/env python3
"""Synchronize only Primary Tabs/Sidebar geometry in an existing Component Handoff.

Preserves the delivery's embedded app version and unrelated catalog/measurements.
Usage: python3 sync_layout_hotfix.py FILE [--measurements measured.json]
This is a targeted generator, not a full handoff rebuild. Measure the affected demo
sections in a browser, then rerun with --measurements before publishing.
"""
from pathlib import Path
import argparse, base64, gzip, hashlib, json, re

HERE = Path(__file__).resolve().parent
MEASURE_IDS = ('A-01', 'A-12', 'B-04', 'B-05', 'B-06', 'B-07', 'B-08')

def unpack(html):
    start = html.index('const META=') + len('const META=')
    meta, length = json.JSONDecoder().raw_decode(html[start:])
    app_match = re.search(r"\bAPP='([A-Za-z0-9+/=]+)'", html)
    if not app_match:
        raise ValueError('Embedded gzip application not found')
    app = gzip.decompress(base64.b64decode(app_match[1])).decode()
    return meta, app, (start, start + length), app_match.span(1)

def catalog(filename):
    result = {}
    for line in (HERE / filename).read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        if line.startswith('@'):
            key = line[1:].split('|')[0]
            result[key] = {}
        else:
            field, text = line.split(' ', 1)
            result[key][field] = [v.strip() for v in text.split(';;') if v.strip()]
    return result

def patch_app(app):
    old_tabs = 'gap:0;padding:0 24px 0 12px;background:#fff;border-radius:8px 8px 0 0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none'
    new_tabs = old_tabs.replace('padding:0 24px 0 12px', 'padding:0 12px')
    old_side = '.sevago-shared-sidebar[data-sidebar-version="3.1"]{box-sizing:border-box;width:214px;height:100%;'
    new_side = old_side.replace('width:214px;', 'width:220px;max-width:220px;min-width:0;')
    for old, new in [(old_tabs, new_tabs), (old_side, new_side)]:
        if old not in app and new not in app:
            raise ValueError('Unexpected demo source: refusing to modify unknown CSS')
        app = app.replace(old, new)
    return app

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('file', type=Path)
    parser.add_argument('--measurements', type=Path)
    args = parser.parse_args()
    html = args.file.read_text()
    meta, original_app, meta_span, app_span = unpack(html)
    ids = [item['id'] for item in meta['components'] + meta['features']]
    assert len(ids) == len(set(ids)), 'Duplicate existing IDs'
    app = patch_app(original_app)
    components, features = catalog('components.txt'), catalog('features.txt')
    for item in meta['components']:
        fields = {'A-12': ('accept',), 'B-04': ('variants', 'rules', 'accept')}.get(item['id'], ())
        for field in fields:
            item[field] = components[item['id']][{'accept': 'a', 'variants': 'v', 'rules': 'r'}[field]]
    for item in meta['features']:
        if item['id'] == 'LAY-03':
            item['accept'] = features['LAY-03']['a']
    for row in meta.get('diffs', []):
        row[2] = row[2].replace('214px / 56px', '220px / 56px').replace('214 / 56px', '220 / 56px')
    meta['hash'] = hashlib.sha256(app.encode()).hexdigest()
    if args.measurements:
        measured = json.loads(args.measurements.read_text())
        assert measured['hash'] == meta['hash'], 'Measurements belong to another app snapshot'
        assert set(measured['items']) == set(MEASURE_IDS), 'Only affected sections may be remeasured'
        for key in MEASURE_IDS:
            meta['measurements'][key] = measured['items'][key]
    # Preserve bytes outside the two generated payloads (including all anchors and UI scripts).
    replacements = [(meta_span, json.dumps(meta, ensure_ascii=False).replace('</', '<\\/')),
                    (app_span, base64.b64encode(gzip.compress(app.encode(), 9, mtime=0)).decode())]
    for (start, end), value in sorted(replacements, reverse=True):
        html = html[:start] + value + html[end:]
    args.file.write_text(html)
    print(json.dumps({'file': str(args.file), 'hash': meta['hash'], 'ids_preserved': len(ids),
                      'remeasured': list(MEASURE_IDS) if args.measurements else []}))

if __name__ == '__main__':
    main()
