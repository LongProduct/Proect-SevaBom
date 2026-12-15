#!/usr/bin/env python3
"""Derive Header-only SVG artboards from approved source artwork; never edit Launcher exports."""
from pathlib import Path
import hashlib,json,re,xml.etree.ElementTree as ET
ROOT=Path(__file__).resolve().parents[1];DEST=ROOT/'assets/launcher/header'
sha=lambda b:hashlib.sha256(b).hexdigest()
def read(key):return (ROOT/f'assets/launcher/v2/{key}.svg').read_text()
def root_attrs(svg,**values):
 m=re.search(r'<svg\b[^>]*>',svg);assert m
 opening=m[0]
 for key,value in values.items():
  if re.search(r'\b'+key+r'="[^"]*"',opening):opening=re.sub(r'\b'+key+r'="[^"]*"',key+'="'+str(value)+'"',opening)
  else:opening=opening[:-1]+f' {key}="{value}">'
 return svg[:m.start()]+opening+svg[m.end():]
def nested(key,prefix,x,y):
 svg=read(key)
 for old in re.findall(r'\bid="([^"]+)"',svg):
  new=prefix+'-'+old;svg=svg.replace('id="'+old+'"','id="'+new+'"').replace('url(#'+old+')','url(#'+new+')').replace('href="#'+old+'"','href="#'+new+'"')
 return root_attrs(svg,x=x,y=y)
def people():
 # Same original six exports and placement as application-icons.js. Masks use
 # alpha (their black pixels are opaque), matching the existing CSS composition.
 masks=[];parts=[]
 for mask,part,w,h,x,y,dx in [('6251d','8bed1',13.522,15.1449,28.539,23.25755,-.052),('6e29c','18306',16.5268,18.1739,17.9466,21.74305,-.063)]:
  id='header-people-mask-'+mask
  masks.append(f'<mask id="{id}" maskUnits="userSpaceOnUse" x="{x}" y="{y}" width="{w}" height="{h}" style="mask-type:alpha">'+nested(mask,'mask-'+mask,x+dx,y)+'</mask>')
  parts.append(f'<g mask="url(#{id})">'+nested(part,'part-'+part,x,y)+'</g>')
 return '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 60 60" preserveAspectRatio="xMidYMid meet" overflow="hidden">\n'+nested('1ff68','background',-12,-12)+nested('4dd09','folder',11,11)+'<defs>'+''.join(masks)+'</defs>'+''.join(parts)+'\n</svg>\n'
def main():
 source=(ROOT/'src/application-icons.js').read_text();a=source.index(' const icons={');b=source.index('\n };',a)
 rows=re.findall(r"(?:'([^']+)'|(\w+)):\['([^']+)',(\d+),'([^']+)'\]",source[a:b]);assert len(rows)==26
 DEST.mkdir(parents=True,exist_ok=True);manifest=[]
 for quoted,id,key,size,node in rows:
  id=quoted or id;size=int(size);originals=['1ff68','4dd09','6251d','8bed1','6e29c','18306'] if key=='people' else [key];files=[f'assets/launcher/v2/{k}.svg' for k in originals]
  record={'id':id,'figmaNodeId':node,'sources':[{'path':f,'sha256':sha((ROOT/f).read_bytes())} for f in files],'headerFrame':[32,32],'logicalArtboard':[0,0,60,60]}
  if size==84 or key=='people':
   raw=read(key) if key!='people' else None
   if raw:
    assert ET.fromstring(raw).get('viewBox')=='0 0 84 84'
    result=root_attrs(raw,width=32,height=32,viewBox='12 12 60 60',preserveAspectRatio='xMidYMid meet',overflow='hidden')
    record['sourceArtboard']=[12,12,60,60]
   else:result=people();record['sourceArtboard']=[0,0,60,60]
   asset=DEST/(id+'.svg');asset.write_text(result);ET.fromstring(result);record.update(mode='normalized-header',asset=str(asset.relative_to(ROOT)),sha256=sha(asset.read_bytes()))
  else:record.update(mode='reuse-original',asset=files[0],sourceArtboard=[0,0,60,60])
  manifest.append(record)
 fallback=ROOT/'assets/launcher/55b80.svg';manifest.append({'id':'logistics','mode':'reuse-original','asset':str(fallback.relative_to(ROOT)),'sources':[{'path':str(fallback.relative_to(ROOT)),'sha256':sha(fallback.read_bytes())}],'headerFrame':[32,32],'sourceArtboard':[0,0,60,60]})
 (DEST/'manifest.json').write_text(json.dumps({'purpose':'Header-only optical normalization; source Launcher exports retained','entries':manifest},ensure_ascii=False,indent=2)+'\n')
 print(f'{sum(x["mode"]=="normalized-header" for x in manifest)} normalized SVGs; {sum(x["mode"]=="reuse-original" for x in manifest)} existing full-frame assets reused')
if __name__=='__main__':main()
