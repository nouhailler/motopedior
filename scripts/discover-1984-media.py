"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1984-media');rows=[]
for mid,q,cat in [('1984-honda-ns250r','Honda NS250R 1984','Honda NS250R'),('1984-suzuki-gsxr400','Suzuki GSX-R400 1984','Suzuki GSX-R 400'),('1984-suzuki-gsx750s','Suzuki GSX750S Katana 1984','Suzuki GSX750S Katana'),('1984-yamaha-rzv500r','Yamaha RZV500R 1984','Yamaha RZV500R'),('1984-kawasaki-gpz900r','Kawasaki GPz900R 1984','Kawasaki GPZ 900')]:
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

# Case-sensitive title index finds files not returned by the textual search/category.
extra=c.info(['File:YAMAHA RZV500R.jpg'])
for row in rows:
 if row['modelId']=='1984-yamaha-rzv500r':
  found={p['fileTitle']:p for p in row['candidates']};found.update({p['fileTitle']:p for p in extra});row['candidates']=list(found.values())
c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
