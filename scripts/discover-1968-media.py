"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1968-media');rows=[]
for mid,q,cat in [('1968-honda-cb250','Honda CB250 1968','Honda CB250'),('1968-yamaha-dt1','Yamaha DT1 1968','Yamaha DT-1'),('1968-yamaha-hs1','Yamaha HS1 1968','1960s motorcycles in the Yamaha Communication Plaza'),('1968-suzuki-t500','Suzuki T500 1968','Suzuki T500')]:
 try:
  r=c.request(dict(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=8,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800))
  if not r.get('query',{}).get('pages'):raise RuntimeError('Aucun résultat de recherche ; consulter la catégorie.')
  method='search'
 except RuntimeError as e:
  print(mid,str(e),flush=True)
  r=c.request(dict(generator='categorymembers',gcmtitle='Category:'+cat,gcmtype='file',gcmlimit=30,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800));method='categorymembers'
 candidates=[c.normalize(p,q) for p in r.get('query',{}).get('pages',[]) if p.get('imageinfo')]
 rows.append(dict(modelId=mid,queries=[q],queryMethod=method,candidates=candidates))
 c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
 for p in candidates:print(mid,p['fileTitle'],p['license'].get('name'),p['author'][:70],p['description'][:150],flush=True)
