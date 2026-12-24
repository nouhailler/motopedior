#!/usr/bin/env python3
"""Prepare a sourced 1968 selection; never infer a continuation from an open range."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
before=json.loads((R/'data/migrations/catalogue-348-before-1968.json').read_text())
c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-24',reliability='A',type='archive');return key
def add(mid,brand,name,key,description,technical,aliases,notes,specializations=None):
 c['models'].append(dict(id=mid,manufacturer=brand,brand=brand,name=name,origin_country='Japon',status='production',description=description,construction=dict(year=1968,precision='exact',note='Modèle de série documenté pour 1968 ; ne date pas le premier prototype.'),sources=[key],technical=technical,aliases=aliases,specializations=specializations or ['road'],technical_notes=notes))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1968',region='Japon',decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=description,reviewed_at='2026-12-24'))
k=source('cb250','https://global.honda/en/CB/history/stories/1968/','Honda — Dream CB250, nouvelle génération lancée en 1968','Honda')
add('1968-honda-cb250','Honda','Dream CB250 — génération 1968',k,'La Honda Dream CB250 lancée en 1968 succède à la CB72 avec un moteur redressé et un nouveau cadre semi-double berceau. La marque annonce 30 PS pour cette routière de la classe 250. Les CB350 visuellement proches, CB250T de 1973, Super Dream, RS et Nighthawk restent distinctes.',dict(cylinders=2,engine_type='Bicylindre vertical',power_hp=30),['Dream CB250','CB250K'],'Classe 250 nominale ; cylindrée précise, boîte, masse et puissance en kW non déduites d’un autre modèle. Les détails et chiffres de la version Export diffèrent légèrement selon Honda. La photo K3/K4 illustre une évolution ultérieure de la famille, pas la configuration japonaise initiale.')
m=c['models'][-1];m['dates']={'commercialization_year':1968};m['relationships']=[dict(type='related_to',target_id='1960-honda-cb72',sources=[k],note='Succession CB72/CB250 explicitée par Honda ; pas de fusion des modèles.')]
k2=source('cb250-export','https://global.honda/en/CB/history/stories/1968_2/','Honda — CB250 Export 1968 et évolutions ultérieures','Honda');m['sources'].append(k2)
k=source('dt1','https://global.yamaha-motor.com/showroom/cp/collection/dt-1/','Yamaha Communication Plaza — DT-1, modèle de série 1968','Yamaha Motor')
add('1968-yamaha-dt1','Yamaha','DT-1 — première génération',k,'La Yamaha DT-1 de 1968 est conçue pour les chemins tout en conservant une utilisation routière. Son monocylindre deux-temps de 246 cm³ accompagne un équipement adapté au tout-terrain. Elle participe à l’essor du trail et reste distincte des DT ultérieures et des préparations de motocross.',dict(displacement_cc=246,cylinders=1,engine_type='Monocylindre deux-temps',cooling='Air',power_hp=18.5,power_kw=13.6,torque_nm=22.6,weight_kg=112),['DT1','DT-1'],'Tableau de la collection pour le modèle 1968 : 18,5 PS et 22,6 Nm, sans mélange avec les valeurs de publications export ou de kits course. Masse sans qualification sèche ou en ordre de marche inventée ; boîte et vitesse inconnues dans le lot. Pas de revendication absolue de première moto tout-terrain mondiale.',['road','off_road'])
k=source('hs1','https://global.yamaha-motor.com/showroom/cp/collection/hs1/','Yamaha Communication Plaza — HS1, modèle de série 1968','Yamaha Motor')
add('1968-yamaha-hs1','Yamaha','HS1 — bicylindre 90',k,'La HS1 est une petite sportive Yamaha de 1968 issue de la lignée AT90. Son bicylindre deux-temps de 89 cm³ utilise le graissage séparé Autolube, deux carburateurs et une boîte à cinq rapports. Elle reste distincte de la 125 AS1 et des HS ultérieures.',dict(displacement_cc=89,cylinders=2,engine_type='Bicylindre en ligne deux-temps, Autolube',cooling='Air',gears=5,power_hp=10.5,power_kw=7.7,torque_nm=5.9,weight_kg=89),['HS-1','HS1'],'La classe commerciale 90 correspond ici à 89 cm³ selon le tableau Yamaha. Masse sans qualification inventée ; pas de valeurs AS1 124 cm³ ou de performances extrapolées.')
k=source('t500','https://www.globalsuzuki.com/motorcycle/smgs/digital-archive/2_bike/ss2_004.php','Suzuki Digital Library — rubrique 1968 T500 et tableau initial','Suzuki Motor Corporation')
add('1968-suzuki-t500','Suzuki','T500 — génération 1968',k,'La Suzuki T500 documentée en 1968 est une routière à bicylindre deux-temps de 492 cm³ refroidi par air. Sa boîte à cinq rapports accompagne les 47 PS annoncés dans l’archive constructeur. Elle reste distincte de la révision de 1969, de la GT500 et de la TR500 de compétition.',dict(displacement_cc=492,cylinders=2,engine_type='Bicylindre deux-temps',cooling='Air',gears=5,power_hp=47,power_kw=34.6,torque_nm=53.9,weight_kg=193),['T500','T-500'],'Seuls le texte et le tableau 1968 sont retenus : masse 193 kg sans qualification inventée, couple arrondi du tableau 53,9 Nm. Les 190 kg de 1969, GT500 et GT550 figurant sur la même page ne sont pas copiés. Pas de première construction mondiale ou de première vente datées à partir du seul millésime ; photo d’une évolution 1972 explicitement approximate.')
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1968-'+v['id'],vehicle_id=v['id'],year=1968,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=v['name'],requested_year='1968',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-24'))
v=next(v for v in before['vehicles'] if v['id']=='4');s=next(s for s in before['sources'] if s['url']=='https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/');k='bonneville';c['sources'][k]={f:x for f,x in s.items() if f not in ['id','confirmed_fields']};annual(v,[k],'La période de famille T120 décrite par le musée comprend 1968 ; fiche 4 réutilisée sans valider globalement ses anciens chiffres.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1968<=z['year']):continue
 ss=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not ss or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in ss):continue
 keys=[]
 for s in ss:
  k='continued-'+s['id'];c['sources'][k]={f:x for f,x in s.items() if f not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période vérifiée {a['year']}–{z['year']} comprend 1968 ; aucune duplication ni copie des spécifications initiales dans la vue annuelle.")
for p,d in [('data/verified-1968.json',c),('data/research-1968.json',dict(id='historical-1968-v1',title='Inventaire annuel 1968',start=1968,end=1968,consulted_at='2026-12-24',references=refs))]:(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
print('1968 :',len(c['models']),'fiches et',len(c['attestations']),'attestations')
