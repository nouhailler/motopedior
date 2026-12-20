#!/usr/bin/env python3
"""Build a bounded 1942 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-242-before-1942.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-19',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1942-2026-12-19',previous_source_id=old['id'],notes='Notice historique réévaluée pour1942 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1942,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1942',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-19'))
k=source('wlc','https://nationalmotormuseum.org.uk/collections/vehicles/1942-harley-davidson-model-42-wlc/','Harley-Davidson Model 42 WLC — exemplaire de 1942','National Motor Museum, Beaulieu')
add('1942-harley-wlc','Harley-Davidson','42 WLC — version canadienne','États-Unis',k,'Le National Motor Museum conserve une 42 WLC datée de 1942, portant des marquages canadiens. Conçue pour l’armée canadienne, cette version fut aussi fournie aux forces du Commonwealth. Elle reste distincte de la WLA américaine déjà inventoriée ; 1942 documente cet exemplaire, sans affirmer la date du premier prototype.',dict(displacement_cc=750,cylinders=2))
k=source('welbike','https://nationalmotormuseum.org.uk/collections/vehicles/welbike/','Welbike — production par Excelsior en 1942 et 1943','National Motor Museum, Beaulieu')
add('1942-excelsior-welbike','Excelsior (Royaume-Uni)','Welbike','Royaume-Uni',k,'Le musée de Beaulieu documente la fabrication du Welbike par Excelsior à Birmingham en 1942 et 1943. Ce petit scooter militaire à guidon et selle repliables était conçu pour être parachuté dans un conteneur. Il est associé à la marque britannique Excelsior, sans confusion avec le constructeur américain homonyme.',maker='Excelsior (Royaume-Uni)',dates=dict(production_start_year=1942,production_end_year=1943))
k=source('xa','https://www.youtube.com/watch?v=BypmwMEx3bs','The Horizontal Harley — XA de 1942, présentation du musée','Dale’s Wheels Through Time Museum')
add('1942-harley-xa','Harley-Davidson','XA — Experimental Army','États-Unis',k,'Le musée Wheels Through Time présente la XA comme une machine militaire construite en 1942. Son bicylindre à cylindres opposés et sa transmission par arbre la distinguent des WLA et WLC à moteur en V. La série expérimentale ne devient pas une production militaire généralisée ; les accessoires des exemplaires restaurés ne définissent pas toute la série.',dict(cylinders=2,engine_type='Bicylindre boxer quatre-temps'))
c['models'][-1]['status']='limited_production'
k=source('3hw','https://www.esercito.difesa.it/comunicazione/editoria/Rivista-Militare/Documents/2024/RM1-2024-%20interattivo.pdf','Rivista Militare 1/2024 — Triumph 3HW en production depuis 1942','Esercito Italiano','A','archive')
add('1942-triumph-3hw','Triumph','3HW — militaire','Royaume-Uni',k,'La revue historique de l’armée italienne situe la mise en production de la Triumph 3HW en 1942. Cette 350 cm³ militaire dérive de la 3H civile. Les machines livrées en 1944 et leurs équipements tardifs ne sont pas redatés en 1942.',dict(displacement_cc=350,cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête'),dates=dict(production_start_year=1942))
k=source('3hw-museum','https://www.nationalmotorcyclemuseum.co.uk/bike-of-the-month-the-1944-triumph-3hw/','Triumph 3HW — développement et exemplaire livré en 1944','National Motorcycle Museum, Royaume-Uni')
c['models'][-1]['sources'].append(k)
for m in c['models']:m['specializations']=['military']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1942-'+v['id'],vehicle_id=v['id'],year=1942,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1942',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-19'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1942<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1942. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1942.json',c);write('data/research-1942.json',dict(id='historical-1942-v1',title='Inventaire annuel 1942',start=1942,end=1942,consulted_at='2026-12-19',references=refs))
print('1942:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
