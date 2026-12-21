#!/usr/bin/env python3
"""Build a bounded 1947 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-261-before-1947.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1947-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1947 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1947,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1947',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('lambretta-a','https://www.lombardiabeniculturali.it/scienza-tecnologia/schede/ST120-00257/','Lambretta125A — production commencée en octobre1947','Lombardia Beni Culturali / Museo Nazionale della Scienza e della Tecnologia','A')
add('1947-lambretta125a','Lambretta','125 A — première série','Italie',k,'Le catalogue patrimonial lombard documente le début de production de la Lambretta125 A en octobre1947. Ce scooter Innocenti est distinct des prototypes antérieurs et des modèles B ultérieurs. Les sources divergent sur la fin de fabrication : aucune date de fin n’est imposée ici.',dict(displacement_cc=125),maker='Innocenti',dates=dict(production_start_year=1947))
k=source('bsa-a7','https://www.carandclassic.com/car/C1896413','BSA A7 de1947 — exemplaire XA7476 et ancien carnet RF60','H&H Classics / Car and Classic','B','documented_private_collection')
add('1947-bsa-a7','BSA','A7 — première série longue course','Royaume-Uni',k,'Une vente documentée recense une BSA A7 de1947, châssis XA7476, avec son ancien carnet RF60. Cette première série bicylindre longue course reste distincte de la refonte de1950 et des Star Twin. L’année de cet exemplaire ne signifie pas que la famille ait été lancée en1947.',dict(cylinders=2,engine_type='Bicylindre parallèle quatre-temps'),maker='Birmingham Small Arms Company')
k=source('saturno','https://www.museonicolis.com/gilera-1947-500-saturno-sport/','Gilera500 Saturno Sport — exemplaire1947','Museo Nicolis','A')
add('1947-gilera-saturno-sport','Gilera','500 Saturno Sport','Italie',k,'Le musée Nicolis conserve une Saturno Sport de1947. Présentée avant-guerre, la famille entre en production de série en1946 ; la version Sport ne doit pas être confondue avec les Turismo, Competizione et Corsa. Le monocylindre à culbuteurs et sa boîte à quatre rapports caractérisent la machine décrite par le musée.',dict(displacement_cc=500,cylinders=1,engine_type='Monocylindre quatre-temps',gears=4),dates=dict(production_start_year=1946))
k=source('guzzino','https://www.moto-collection.org/moto-collection/fmd-moto2-Moto-Guzzi-1512.htm','Moto Guzzi65 Motoleggera — notice1947 et fabrication1946–1953','François-Marie Dumas / Moto Collection','B','archive')
add('1947-moto-guzzi-guzzino','Moto Guzzi','Motoleggera65 — Guzzino','Italie',k,'La notice Moto Collection décrit la Motoleggera65 pour1947, dans une famille produite depuis1946. Cette légère deux-temps, surnommée Guzzino, précède le Cardellino qui lui succède. La date1947 ne désigne ni son premier prototype ni le lancement de la famille.',dict(displacement_cc=65,cylinders=1,engine_type='Monocylindre deux-temps'),dates=dict(production_start_year=1946))
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1947-'+v['id'],vehicle_id=v['id'],year=1947,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1947',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('b31-1947','https://www.moto-collection.org/moto-collection/fmd-moto-BSA-7102.htm','BSA B31 — période de fabrication comprenant1947','François-Marie Dumas / Moto Collection','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1945-bsa-b31'),[k],'La période de fabrication publiée pour la B31 comprend1947. Continuité de famille sans nouvelle fiche et sans redater l’exemplaire de1945.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1947<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1947. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1947.json',c);write('data/research-1947.json',dict(id='historical-1947-v1',title='Inventaire annuel 1947',start=1947,end=1947,consulted_at='2026-12-21',references=refs))
print('1947:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
