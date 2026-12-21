#!/usr/bin/env python3
"""Build a bounded 1948 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-265-before-1948.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1948-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1948 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1948,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1948',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('r24','https://www.bmwgroup.com/en/company/history.html','BMW R24 — début de fabrication de série en décembre 1948','BMW Group','A','archive')
add('1948-bmw-r24','BMW','R 24','Allemagne',k,'BMW situe la reprise de sa production de motocyclettes avec la R 24 en décembre 1948. Sa présentation de mars précède donc la fabrication de série. Ce monocylindre reste distinct de la R 23 d’avant-guerre et des R 25 ultérieures.',dict(cylinders=1),dates=dict(production_start_year=1948))
k=source('vespa125','https://www.museopiaggio.it/en/models/1-vespa/4-125','Vespa125 — nouvelle série lancée en 1948','Museo Piaggio','A')
add('1948-piaggio-vespa125','Piaggio','Vespa 125 — première série','Italie',k,'Le musée Piaggio documente la nouvelle Vespa 125 de 1948, distincte de la 98 et du prototype MP6. Les suspensions évoluent pour améliorer le confort. Le véhicule conservé au musée est une version 1949 modifiée : ses détails de refroidissement et de commande ne sont pas attribués à 1948.',dict(displacement_cc=125,cylinders=1,engine_type='Monocylindre deux-temps'),dates=dict(production_start_year=1948))
k=source('lambretta-b','https://nationalmotormuseum.org.uk/collections/vehicles/lambretta-model-b/','Lambretta Model B — exemplaire de 1948','National Motor Museum, Beaulieu')
add('1948-lambretta125b','Lambretta','125 B','Italie',k,'Le musée de Beaulieu conserve une Lambretta B de 1948, parmi les deux premières importées en Grande-Bretagne. Ce scooter Innocenti succède au modèle A sans se confondre avec lui. La date d’importation de cet exemplaire ne définit pas à elle seule le début de toute la production.',dict(displacement_cc=123,cylinders=1),maker='Innocenti')
k=source('bantam','https://coachhousemuseum.nz/cms_files/general/history%20of%20the%20bsa%20bantam.pdf','History of the BSA Bantam — D1 de 1948 à cadre rigide','Coach House Museum')
add('1948-bsa-bantam-d1','BSA','Bantam D1 — première série à cadre rigide','Royaume-Uni',k,'L’historique conservé par le Coach House Museum décrit la D1 de 1948, à cadre rigide et moteur deux-temps de 123 cm³ associé à trois rapports. Elle reste distincte des D1 à suspension arrière ultérieures et des Bantam de cylindrée supérieure. Sa filiation technique avec DKW ne fusionne pas les constructeurs.',dict(displacement_cc=123,cylinders=1,engine_type='Monocylindre deux-temps',gears=3),maker='Birmingham Small Arms Company',dates=dict(production_start_year=1948))
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1948-'+v['id'],vehicle_id=v['id'],year=1948,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1948',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('b31-1948','https://www.moto-collection.org/moto-collection/fmd-moto-BSA-7102.htm','BSA B31 — période de fabrication comprenant1948','François-Marie Dumas / Moto Collection','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1945-bsa-b31'),[k],'La période de fabrication publiée pour la B31 comprend1948. Continuité de famille sans nouvelle fiche et sans redater l’exemplaire de1945.')
k=source('lambretta-a-1948','https://www.museonicolis.com/en/innocenti-1948-lambretta-a/','Innocenti Lambretta125 A — exemplaire de 1948','Museo Nicolis')
annual(next(v for v in before['vehicles'] if v['id']=='1947-lambretta125a'),[k],'Le musée Nicolis conserve une Lambretta A de 1948. La fiche de famille de 1947 est réutilisée, distinctement de la nouvelle B.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1948<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1948. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1948.json',c);write('data/research-1948.json',dict(id='historical-1948-v1',title='Inventaire annuel 1948',start=1948,end=1948,consulted_at='2026-12-21',references=refs))
print('1948:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
