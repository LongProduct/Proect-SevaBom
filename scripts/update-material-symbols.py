"""Explicit, developer-invoked font update. Build/runtime never contact Google.
Fetch Google's Rounded WOFF2 subset + pinned official codepoints and Apache license.
"""
from pathlib import Path
import datetime, hashlib, json, re, urllib.request, urllib.parse
ROOT=Path(__file__).resolve().parents[1]
ASSETS=ROOT/'assets/fonts/material-symbols-rounded'
HEADERS={'User-Agent':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'}
def fetch(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers=HEADERS),timeout=60).read()
def main():
    registry=json.loads((ROOT/'src/shared-icon-registry.json').read_text())
    names=sorted(set(registry['aliases'].values()))
    commit=json.loads(fetch('https://api.github.com/repos/google/material-design-icons/commits/master'))['sha']
    base=f'https://raw.githubusercontent.com/google/material-design-icons/{commit}/'
    codepoint_url=base+'variablefont/MaterialSymbolsRounded%5BFILL%2CGRAD%2Copsz%2Cwght%5D.codepoints'
    codepoints=dict(line.split() for line in fetch(codepoint_url).decode().splitlines())
    missing=set(names)-codepoints.keys()
    if missing:raise ValueError('Invalid official Material Symbols names: '+str(sorted(missing)))
    css_url='https://fonts.googleapis.com/css2?'+urllib.parse.urlencode({'family':'Material Symbols Rounded:opsz,wght,FILL,GRAD@20..24,100..700,0..1,-50..200','icon_names':','.join(names),'display':'block'})
    css=fetch(css_url).decode();urls=re.findall(r'url\((https://fonts\.gstatic\.com/[^)]+)\)',css)
    if len(urls)!=1:raise ValueError('Expected exactly one official WOFF2 subset: '+css)
    font=fetch(urls[0])
    if not font.startswith(b'wOF2'):raise ValueError('Response is not WOFF2')
    license_bytes=fetch(base+'LICENSE')
    if b'Apache License' not in license_bytes:raise ValueError('Review upstream license before changing asset')
    ASSETS.mkdir(parents=True,exist_ok=True)
    (ASSETS/'material-symbols-rounded.woff2').write_bytes(font)
    (ASSETS/'LICENSE').write_bytes(license_bytes)
    manifest={'family':registry['family'],'style':'Rounded','license':'Apache-2.0','downloadedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cssSource':css_url,'fontSource':urls[0],'upstreamCommit':commit,'codepointsSource':codepoint_url,'licenseSource':base+'LICENSE','sha256':hashlib.sha256(font).hexdigest(),'bytes':len(font),'requestedAxes':{'FILL':[0,1],'wght':[100,700],'GRAD':[-50,200],'opsz':[20,24]},'axes':{'FILL':[0,1],'wght':[100,700],'GRAD':[-50,200],'opsz':[20,48]},'glyphs':{name:codepoints[name] for name in names}}
    (ASSETS/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
    print(f'Official Rounded subset: {len(names)} symbols, {len(font):,} bytes; SHA-256 {manifest["sha256"]}')
if __name__=='__main__':main()
