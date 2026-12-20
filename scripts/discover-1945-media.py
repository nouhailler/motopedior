"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1945-media');rows=[]
for mid,q,cat in [('1945-piaggio-mp6','Piaggio Vespa MP6 prototype','Vespa MP6'),('1945-ajs-16m','AJS 16M rigid','AJS Model 16'),('1945-bsa-b31','BSA B31 1946','BSA B31'),('1945-harley-u','Harley Davidson U 1945','Harley-Davidson U')]:
 try:
  r=c.request(dict(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=8,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800));method='search'
 except RuntimeError as e:
  print(mid,str(e),flush=True)
  r=c.request(dict(generator='categorymembers',gcmtitle='Category:'+cat,gcmtype='file',gcmlimit=30,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800));method='categorymembers'
 candidates=[c.normalize(p,q) for p in r.get('query',{}).get('pages',[]) if p.get('imageinfo')]
 rows.append(dict(modelId=mid,queries=[q],queryMethod=method,candidates=candidates))
 c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
 for p in candidates:print(mid,p['fileTitle'],p['license'].get('name'),p['author'][:70],p['description'][:150],flush=True)

# Museum files have generic titles: keep their metadata for manual visual review.
q='Category:Museo Piaggio Giovanni Alberto Agnelli (Pontedera)'
r=c.request(dict(generator='categorymembers',gcmtitle=q,gcmtype='file',gcmlimit=100,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800))
a=[c.normalize(v,q) for v in r.get('query',{}).get('pages',[]) if v.get('imageinfo')]
rows.append(dict(modelId='1945-piaggio-mp6-museum',queries=[q],queryMethod='categorymembers',candidates=a))
c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
