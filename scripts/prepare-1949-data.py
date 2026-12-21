#!/usr/bin/env python3
"""Build a bounded 1949 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-269-before-1949.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1949-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1949 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1949,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1949',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('dream-d','https://global.honda/en/heritage/episodes/1949dtype.html','Dream D-Type — production à partir d’août 1949','Honda','A','archive')
add('1949-honda-dream-d','Honda','Dream D-Type','Japon',k,'Honda documente la Dream D-Type apparue en août 1949, première motocyclette complète de la marque. Son cadre en tôle emboutie et sa transmission sans commande manuelle d’embrayage la distinguent des bicyclettes à moteur auxiliaire précédentes. Elle reste distincte de la Dream E quatre-temps ultérieure.',dates=dict(production_start_year=1949))
k=source('thunderbird','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-6t-thunderbird/','Triumph6T Thunderbird — machine de démonstration de septembre 1949','National Motor Museum, Beaulieu')
add('1949-triumph-thunderbird6t','Triumph','6T Thunderbird — premières séries','Royaume-Uni',k,'Le musée de Beaulieu conserve une Thunderbird de 1949, utilisée à Montlhéry en septembre avec deux autres machines de démonstration. Ce bicylindre de 649 cm³ dérive de la Speed Twin, mais constitue une famille distincte. L’année de construction de la machine de démonstration ne doit pas être confondue avec son millésime commercial.',dict(displacement_cc=649,cylinders=2,engine_type='Bicylindre quatre-temps à soupapes en tête'))
k=source('dominator','https://www.nortonownersclub.org/models/heavy-twins','Norton Model7 — production dès 1949, présentation en 1948','Norton Owners Club','B','archive')
add('1949-norton-dominator7','Norton','Dominator Model 7 — premières séries','Royaume-Uni',k,'Le Norton Owners Club situe la fabrication du Model 7 à partir de 1949, après sa présentation au salon de 1948. Le premier bicylindre Dominator possède un cadre à suspension arrière coulissante. Les versions à bras oscillant de fin 1952, les culasses ultérieures et le Model 88 à cadre Featherbed restent distincts.',dict(displacement_cc=500,cylinders=2,engine_type='Bicylindre quatre-temps à soupapes en tête'),dates=dict(production_start_year=1949))
k=source('s8','https://sunbeam-fellowship.org/technical/','Sunbeam S8 — fabrication à partir du printemps 1949','Sunbeam Owners Fellowship','B','archive')
add('1949-sunbeam-s8','Sunbeam','S8','Royaume-Uni',k,'Le Sunbeam Owners Fellowship documente la S8 produite à partir du printemps 1949 par Sunbeam Cycles Limited, filiale du groupe BSA. Sa fourche conventionnelle et ses pneumatiques la distinguent des S7 et S7 Deluxe. Le constructeur d’après-guerre n’est pas assimilé à John Marston ou AMC, anciens détenteurs de la marque.',maker='Sunbeam Cycles Limited',dates=dict(production_start_year=1949,production_end_year=1956))
k=source('s8-museum','https://collection.sciencemuseumgroup.org.uk/objects/co25341/sunbeam-s7-motorcycle','Historique Sunbeam — apparition de la S8 en 1949','Science Museum Group')
c['models'][-1]['sources'].append(k)
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1949-'+v['id'],vehicle_id=v['id'],year=1949,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1949',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('b31-1949','https://www.moto-collection.org/moto-collection/fmd-moto-BSA-7102.htm','BSA B31 — période de fabrication comprenant1949','François-Marie Dumas / Moto Collection','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1945-bsa-b31'),[k],'La période de fabrication publiée pour la B31 comprend1949. Continuité de famille sans nouvelle fiche et sans redater l’exemplaire de1945.')
k=source('bantam-1949','https://nationalmotormuseum.org.uk/collections/vehicles/bsa-bantam-d1/','BSA Bantam D1 — exemplaire de 1949','National Motor Museum, Beaulieu')
annual(next(v for v in before['vehicles'] if v['id']=='1948-bsa-bantam-d1'),[k],'La D1 de 1949 conservée à Beaulieu documente la continuité de cette famille ; aucune nouvelle fiche de millésime n’est créée.')
k=source('vespa-1949','https://www.museopiaggio.it/en/models/1-vespa/4-125','Vespa125 — version de 1949 conservée au musée','Museo Piaggio','A')
annual(next(v for v in before['vehicles'] if v['id']=='1948-piaggio-vespa125'),[k],'Le musée Piaggio conserve la version 1949 de la Vespa125, avec refroidissement et commande modifiés. La famille de 1948 est réutilisée sans recopier les caractéristiques de cet exemplaire.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1949<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1949. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1949.json',c);write('data/research-1949.json',dict(id='historical-1949-v1',title='Inventaire annuel 1949',start=1949,end=1949,consulted_at='2026-12-21',references=refs))
print('1949:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
