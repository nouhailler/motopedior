#!/usr/bin/env python3
"""Build a bounded 1935 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-201-before-1935.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-09',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1935-2026-12-09',previous_source_id=old['id'],notes='Notice historique réévaluée pour1935 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1935,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1935',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-09'))
key=source('r12','https://www.press.bmwgroup.com/deutschland/tv-footage/detail/PF0004252/bmw-motorrad-classic/2?forceSitePreference=DESKTOP','BMW Motorrad Classic — R12, fabrication 1935–1942','BMW Group PressClub','A','archive')
add('1935-bmw-r12','BMW','R 12','Allemagne',key,'Les archives BMW situent la fabrication de la R12 de 1935 à 1942. Cette routière à moteur boxer et cadre en tôle emboutie succède à la R11. Les versions à un ou deux carburateurs ne deviennent pas deux familles et leurs puissances ne sont pas mélangées.',dict(displacement_cc=745,cylinders=2,engine_type='Bicylindre boxer à quatre temps'),dates=dict(production_start_year=1935,production_end_year=1942))
key=source('r17','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-583-1.bmw-r-17.html','BMW R17 — fabrication 1935–1937','BMW Group Classic','A','museum')
add('1935-bmw-r17','BMW','R 17','Allemagne',key,'BMW documente la fabrication de la R17 de 1935 à 1937. Version sportive à soupapes en tête, elle reste distincte de la R12 à soupapes latérales et de la R16 antérieure. La cylindrée de 736 cm³ suit la fiche constructeur plutôt qu’une assimilation à celle de la R12.',dict(displacement_cc=736,cylinders=2,engine_type='Bicylindre boxer à quatre temps, soupapes en tête',power_hp=33),dates=dict(production_start_year=1935,production_end_year=1937))
key=source('mss','https://velocetteowners.com/velocette-models/','MSS à moteur fonte — fabrication à partir de 1935','Velocette Owners Club / Dave Masters','B','historical_book')
add('1935-velocette-mss','Velocette','MSS — moteur fonte','Royaume-Uni',key,'Le livre reproduit par le VOC décrit une première fabrication en 1935, à partir du moteur MSS1000. Ce monocylindre de 495 cm³ complète les MOV et MAC dans une partie-cycle renforcée. Il ne se confond pas avec les MSS à suspension arrière et moteur remanié des années 1950.',dict(displacement_cc=495,cylinders=1,engine_type='Quatre-temps à soupapes en tête',gears=4),maker='Veloce Ltd',dates=dict(production_start_year=1935))
key=source('jawa-ohv','https://www.mladejov.cz/jawa-350-ohv','JAWA 350 OHV — fabrication 1935–1946','Průmyslové muzeum Mladějov')
add('1935-jawa-350ohv','JAWA','350 OHV','Tchécoslovaquie',key,'Le musée de Mladějov situe la fabrication de la 350 OHV de 1935 à 1946 et distingue les versions Standard et Special. Cette famille à soupapes en tête est séparée de la 350 SV déjà enregistrée. Les finitions et millésimes ne créent pas de nouvelles familles.',dict(engine_type='Quatre-temps à soupapes en tête'),dates=dict(production_start_year=1935,production_end_year=1946))
key=source('guzzi-s','https://www.collezioneguzzibrunelli.it/modello/s-500cc-1935/','S 500cc — exemplaire de 1935','Museo Moto Storiche — Collezioni Guzzi Brunelli','B','museum')
add('1935-guzzi-s','Moto Guzzi','S 500','Italie',key,'Le musée Brunelli identifie une Moto Guzzi S 500 de 1935 dans sa collection. Cette notice atteste un exemplaire daté, sans fixer ici le premier jour de fabrication ni une période complète de production. Les caractéristiques absentes de la notice consultée restent inconnues.')
key=source('gr-x','https://www.amicalegnomerhone.net/motos/x.htm','Gnome & Rhône X — production 1935–1939','Amicale des Motos Gnome & Rhône','B','archive')
add('1935-gnome-rhone-x','Gnome & Rhône','X 750','France',key,'L’Amicale documente la fabrication de la X de 1935 à 1939. Ce bicylindre culbuté de 750 cm³ utilise une boîte à quatre rapports commandée à la main. La X reste distincte des XA et AX2 ; les préparations de records ne sont pas assimilées à un nouveau modèle de série.',dict(displacement_cc=750,cylinders=2,engine_type='Quatre-temps à soupapes en tête',gears=4),dates=dict(production_start_year=1935,production_end_year=1939))
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1935-'+v['id'],vehicle_id=v['id'],year=1935,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1935',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-09'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1935<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1935. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1935.json',c);write('data/research-1935.json',dict(id='historical-1935-v1',title='Inventaire annuel 1935',start=1935,end=1935,consulted_at='2026-12-09',references=refs))
print('1935:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
