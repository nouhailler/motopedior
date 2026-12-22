#!/usr/bin/env python3
"""Build a bounded 1956 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-298-before-1956.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-22',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1956-2026-12-22',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1956 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1956,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1956',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-22'))
k=source('r26','https://www.bmwgroup-classic.com/en/models/bmw-motorcycle-classics/product-description-page.md-607-1.bmw-r-26.html','BMW R26 — fabrication 1956–1960','BMW Group Classic','A','archive')
add('1956-bmw-r26','BMW','R 26','Allemagne',k,'Lancée en janvier 1956 pour succéder à la R25/3, la BMW R26 adopte une suspension oscillante à l’avant et à l’arrière. Son monocylindre de 247 cm³ développe 15 ch selon BMW Group Classic. Elle reste distincte de la R27 ultérieure et de son montage moteur modifié.',dict(displacement_cc=247,cylinders=1,engine_type='Monocylindre',power_hp=15,top_speed_kmh=128),dates=dict(production_start_year=1956,production_end_year=1960))
k=source('r60','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-608-1.bmw-r-60.html','BMW R60 — fabrication 1956–1960, modèle distinct de la R60/2','BMW Group Classic','A','archive')
add('1956-bmw-r60','BMW','R 60 — série initiale','Allemagne',k,'La BMW R60 rejoint la gamme en avril 1956 avec un bicylindre à plat de 594 cm³ et une partie-cycle à suspension oscillante aux deux roues. BMW la décrit comme une routière de la classe 600, également adaptée à l’attelage. Les R60/2, R60US et les modèles /5 ultérieurs ne sont pas assimilés à cette première série.',dict(displacement_cc=594,cylinders=2,engine_type='Bicylindre à plat',power_hp=28,power_kw=21,top_speed_kmh=145),dates=dict(production_start_year=1956,production_end_year=1960))
k=source('dominator99','https://www.nortonownersclub.org/models/heavy-twins','Norton Owners Club — Model 99 dans la gamme 1956–1962','Norton Owners Club','B','archive')
add('1956-norton-dominator99','Norton','Dominator Model 99 — premières séries','Royaume-Uni',k,'Le Norton Owners Club documente la Dominator 99 dans la gamme de 1956 à 1962, comme une évolution de plus forte cylindrée que la Model 88. Son bicylindre vertical à soupapes en tête appartient à la classe 600, avec une cylindrée donnée comme 596 cm³ par le club. Les premières séries à cadre Featherbed large ne sont pas assimilées aux versions Slimline et 99SS ultérieures.',dict(displacement_cc=596,cylinders=2,engine_type='Bicylindre vertical à soupapes en tête'))
c['models'][-1]['technical_notes']='La période de gamme 1956–1962 ne fixe pas l’année du premier prototype. Les changements électriques de 1958, le cadre Slimline de 1960 et les performances de la 99SS ne sont pas reportés sur la première série. Les caractéristiques non confirmées restent inconnues.'
k=source('supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm','NSU Supermax — brochure de 1956 et fabrication de fin 1956 à 1963','Archives Sheldons EMU / Cybermotorcycle','B','archive')
add('1956-nsu-supermax','NSU','Supermax 250','Allemagne',k,'La Supermax apparaît à la fin de 1956 dans la famille NSU Max. Elle se distingue notamment par ses deux éléments de suspension arrière apparents, à la place du système dissimulé des versions précédentes. Cette routière monocylindre quatre-temps reste distincte de la Spezial Max, de la Sportmax de course et des variantes à cylindrée augmentée.',{})
k=source('supermax-museum','https://collections.ingenium.ca/en/id/1975.0248.001/','Ingenium — NSU Super Max, exemplaire daté 1956–1963','Ingenium — Canada’s Museums of Science and Innovation','A','museum')
m=c['models'][-1];m['sources'].append(k);m['technical']=dict(cylinders=1,engine_type='Monocylindre quatre-temps',gears=4);m['technical_sources']={field:k for field in m['technical']}
m['relationships']=[dict(type='variant_of',target_id='1952-nsu-max',sources=['supermax'],note='Évolution routière Supermax, à suspension arrière modifiée, conservée séparément de la Max initiale.')]
m['technical_notes']='Le musée classe son exemplaire dans la catégorie 250 cm³, sans cylindrée précise exploitable ici : la valeur numérique reste inconnue. Sa datation 1956–1963 n’est pas transformée en millésime exact ; la présence de la version en 1956 est documentée séparément par l’archive. Aucune photo Ingenium à licence restrictive n’est intégrée.'
k=source('yc1','https://global.yamaha-motor.com/showroom/cp/collection/yc-1/','Yamaha Communication Plaza — YC-1 de série 1956','Yamaha Motor','A','museum')
add('1956-yamaha-yc1','Yamaha','YC-1','Japon',k,'La Yamaha YC-1 de 1956 enrichit la gamme au-dessus de la YA-1, avec un monocylindre deux-temps de 174 cm³. Le Communication Plaza documente sa présentation au salon de Tokyo d’avril 1956 et sa livrée gris-brun. Les caractéristiques de la YA-1 de 123 cm³ ne sont pas recopiées sur ce modèle.',dict(displacement_cc=174,cylinders=1,engine_type='Monocylindre deux-temps',cooling='Air',power_kw=7.6,power_hp=10.3,torque_nm=15.7,weight_kg=118))
c['models'][-1]['presentation_year']=1956
k=source('yc1-production','https://global.yamaha-motor.com/stories/history/yamamomo/009/','Yamaha — démarrage de la fabrication de série de la YC-1 en 1956','Yamaha Motor','A','archive')
m=c['models'][-1];m['sources'].append(k);m['dates']={'production_start_year':1956};m['date_sources']={'production_start_year':k}
m['technical_notes']='Spécifications du modèle de série conservé au Communication Plaza. La présentation publique reste indépendante du début de fabrication ; l’année du tout premier prototype n’est pas déduite du récit des essais.'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1956-'+v['id'],vehicle_id=v['id'],year=1956,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1956',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-22'))
k=source('bsa1956','https://www.bsaownersclub.co.uk/bsa-1956-2','Gamme BSA 1956 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1956 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1956 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1956 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
source('yamaha1956-output','https://global.yamaha-motor.com/stories/history/stories/0007.html','Yamaha — production commune YA-1 et YC-1 en septembre 1956','Yamaha Motor','A','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1955-yamaha-ya1'),['yc1','yamaha1956-output'],'Le Communication Plaza décrit en 1956 l’objectif mensuel atteint conjointement par les YA-1 et YC-1. Continuité de série, sans modifier le prototype et le début de fabrication de 1954 ni copier une configuration technique.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1956<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1956. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1956.json',c);write('data/research-1956.json',dict(id='historical-1956-v1',title='Inventaire annuel 1956',start=1956,end=1956,consulted_at='2026-12-22',references=refs))
print('1956:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
