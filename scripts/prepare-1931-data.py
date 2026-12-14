#!/usr/bin/env python3
"""Compile reviewed research notes, preserving the pre-1931 catalogue and assessments."""
import json,re,unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def read(p):return json.loads((ROOT/p).read_text())
def write(p,d):(ROOT/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def slug(s):return re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip('-')
before=read('data/migrations/catalogue-145-before-1931.json');old={s['url']:s for s in before['sources']}
rows=sum([read('data/research-notes-1931-'+a+'.json') for a in ['de','uk-us','fr-be','world']],[])
curated=dict(sources={},models=[],attestations=[]);refs=[];keys={};ids={}
collapse={'Terrot HL':'Terrot HST','Terrot HSSL':'Terrot HSST'}
override={'BMW R2 Series 1':'1931-bmw-r2','DKW Block 200':'1931-dkw-block200','DKW Block 300':'1931-dkw-block300','Ardie':'1931-ardie-ss31'}
for r in rows:
 if r['decision']=='confirmed' and r['name'] not in collapse:
  m=r['model'];ids[r['name']]=override.get(r['name'],'1931-'+slug(m['brand']+' '+m['name']))
for name,parent in collapse.items():ids[name]=ids[parent]
def source(r):
 url=r['url'];grade=r.get('reliability','C');kind=r.get('type','secondary');oldsource=old.get(url)
 k=(url,grade,kind)
 if k in keys:return keys[k]
 key='s'+str(len(keys)+1);keys[k]=key
 s=dict(url=url,title=r['title'],organization=r.get('organization'),author=r.get('author'),published_at=r.get('published_at'),consulted_at=r.get('consulted_at','2026-11-25'),reliability=grade,type=kind)
 if oldsource and oldsource['reliability']>grade:
  s.update(review_revision='1931-2026-12-09',previous_source_id=oldsource['id'],notes='Réévaluation documentée pour le lot1931. La notice complète et ses faits identifiés justifient ce niveau ; l’évaluation antérieure et ses assertions sont conservées sous leur identifiant initial.')
 curated['sources'][key]=s;return key
for r in rows:
 key=source(r);decision=r['decision'];mid=None;assessment=decision;note=r['note'];rkeys=[key]
 for extra in r.get('additional_sources',r.get('extra_sources',[])):
  if extra.get('url'):
   rr={**extra,'title':extra.get('title',extra.get('note','Source complémentaire')[:150]),'organization':extra.get('organization','Document complémentaire'), 'reliability':extra.get('reliability','C'),'type':extra.get('type','secondary')};rkeys.append(source(rr))
 if decision=='confirmed':
  mid=ids[r['name']]
  if r['name'] in collapse:
   assessment='variant';decision='existing';note+=' Finition rattachée à la famille '+collapse[r['name']]+', sans fiche supplémentaire.'
  else:
   m=r['model'];item=dict(id=mid,manufacturer=m['manufacturer'],brand=m['brand'],name=m['name'],origin_country=r['country'],status=m.get('status','production'),description=note,construction=dict(year=1931,precision=m.get('construction_precision','exact'),note=note),sources=list(dict.fromkeys(rkeys)),technical=m.get('technical',{}))
   dates={k:v for k,v in [('production_start_year',m.get('production_start')),('production_end_year',m.get('production_end'))] if v is not None}
   if dates:item['dates']=dates
   for field in ['mechanical_details','specializations','aliases']:
    if m.get(field):item[field]=m[field]
   parent=m.get('variant_of');target=ids.get(parent) if parent else m.get('relationship_to')
   if target:
    item['relationships']=[dict(type=m.get('relationship_type','variant_of'),target_id=target,note='Déclinaison documentée, reliée à sa famille ; non recomptée comme modèle indépendant.',sources=[key])];assessment='variant'
   if r['name']=='URSS — L-300':item['brand']='Krasny Oktyabr'
   curated['models'].append(item);decision='added'
 elif decision=='existing':
  mid=r['vehicle_id']
  if not any(a['vehicle_id']==mid for a in curated['attestations']):
   curated['attestations'].append(dict(id='construction-1931-'+mid,vehicle_id=mid,year=1931,sources=[key],historical_status='production',specializations=['competition'] if 'KTT' in r['name'] else [],note=note+' Cette attestation ne transpose pas les caractéristiques d’un autre millésime et ne redéfinit pas le premier exemplaire.'))
  else:
   a=next(a for a in curated['attestations'] if a['vehicle_id']==mid)
   a['sources']=list(dict.fromkeys(a['sources']+[key]))
 else:
  decision='pending'
 ref=dict(reference=f'{len(refs)+1:03}',name=r['name'],requested_year='1931',region=r['country'],decision=decision,assessment=assessment,vehicle_id=mid,group='motorcycle',source_keys=list(dict.fromkeys(rkeys)),note=note,reviewed_at='2026-12-09')
 if r.get('vehicle_id') and mid is None:ref['proposed_vehicle_id']=r['vehicle_id']
 refs.append(ref)
write('data/verified-1931.json',curated)
write('data/research-1931.json',dict(id='historical-1931-v1',title='Inventaire annuel1931',start=1931,end=1931,consulted_at='2026-11-25',restored_at='2026-12-09',references=refs))
print(json.dumps(dict(models=len(curated['models']),annual=len(curated['attestations']),references=len(refs)),ensure_ascii=False))
