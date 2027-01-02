"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1990-media');rows=[]
for mid,q,cat in [('1990-honda-nsr250r','Honda NSR250R MC21 1990','Honda NSR 250'),('1990-suzuki-vx800','Suzuki VX800 1990','Suzuki VX800'),('1990-yamaha-r1z','Yamaha R1-Z 1990','Yamaha R1-Z'),('1990-kawasaki-zzr1100','Kawasaki ZZR1100 1990','Kawasaki ZZR 1100')]:
 try:
  r=c.request(dict(generator='search',gsrsearch=q+' filetype:bitmap',gsrnamespace=6,gsrlimit=8,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800))
  if not r.get('query',{}).get('pages'):raise RuntimeError('Aucun résultat de recherche ; consulter la catégorie.')
  method='search'
 except RuntimeError as e:
  print(mid,str(e),flush=True)
  r=c.request(dict(generator='categorymembers',gcmtitle='Category:'+cat,gcmtype='file',gcmlimit=30,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800));method='categorymembers'
 candidates=[c.normalize(p,q) for p in r.get('query',{}).get('pages',[]) if p.get('imageinfo')]
 # Text matches may only find an old generation or a diagram. Review the road-model category too.
 if method=='search':
  extra=c.request(dict(generator='categorymembers',gcmtitle='Category:'+cat,gcmtype='file',gcmlimit=100,prop='imageinfo',iiprop='url|size|mime|sha1|extmetadata',iiurlwidth=800))
  candidates += [c.normalize(p,'category:'+cat) for p in extra.get('query',{}).get('pages',[]) if p.get('imageinfo')]
  candidates=list({c.key(p['fileTitle']):p for p in candidates}.values());method='search+categorymembers'
 rows.append(dict(modelId=mid,queries=[q],queryMethod=method,candidates=candidates))
 c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
 for p in candidates:print(mid,p['fileTitle'],p['license'].get('name'),p['author'][:70],p['description'][:150],flush=True)
