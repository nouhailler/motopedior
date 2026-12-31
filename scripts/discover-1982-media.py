"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1982-media');rows=[]
for mid,q,cat in [('1982-honda-vf750s','Honda VF750S Sabre 1982','Honda VF750S'),('1982-honda-cx500turbo','Honda CX500 Turbo 1982','Honda CX500 Turbo'),('1982-yamaha-xj650turbo','Yamaha XJ650 Turbo 1982','Yamaha XJ650 Turbo'),('1982-bmw-r80st','BMW R80ST 1982','BMW R80ST')]:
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
