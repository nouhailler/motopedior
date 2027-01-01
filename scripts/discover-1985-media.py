"""Search Commons by maker/model, falling back to the corresponding category."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1985-media');rows=[]
for mid,q,cat in [('1985-honda-rebel','Honda Rebel CMX250 1985','Honda Rebel'),('1985-suzuki-gsxr750','Suzuki GSX-R750 1985','Suzuki GSX-R 750'),('1985-yamaha-vmax','Yamaha V-Max 1200 1985','Yamaha VMax (1st generation)'),('1985-bmw-k75c','BMW K75C 1985','BMW K75')]:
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

# Confirm exact reviewed filenames found while checking broader categories.
extra=c.info(['File:Hondarebel250.JPG','File:Yamaha V-Max .jpg'])
for row in rows:
 wanted=[p for p in extra if (p['fileTitle']=='File:Hondarebel250.JPG' and row['modelId']=='1985-honda-rebel') or (p['fileTitle']=='File:Yamaha V-Max .jpg' and row['modelId']=='1985-yamaha-vmax')]
 found={p['fileTitle']:p for p in row['candidates']};found.update({p['fileTitle']:p for p in wanted});row['candidates']=list(found.values())
c.write(c.ROOT/'data/commons-inventory.json',dict(provider='Wikimedia Commons',generatedAt=c.NOW,models=rows))
