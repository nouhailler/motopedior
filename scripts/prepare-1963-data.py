#!/usr/bin/env python3
"""Build a bounded 1963 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-328-before-1963.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1963-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1963 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1963,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1963',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('cz100','https://global.honda/en/Monkey/history/stories/1963/','Honda — CZ100 achevée fin 1963, production à partir de 1964','Honda','A','archive')
add('1963-honda-cz100','Honda','Monkey CZ100 — construction avant série','Japon',k,'Honda situe l’achèvement de la CZ100 vers décembre 1963, avant sa mise en production en 1964. Succédant à la Z100 de parc, cette Monkey reçoit un cadre renforcé et un nouveau réservoir pour son développement à l’exportation. Sa construction de 1963 et la production des années suivantes restent deux repères distincts.',dict(cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête'),dates=dict(production_start_year=1964))
m=c['models'][-1];m['status']='pre_production';m['aliases']=['CZ 100','CZ100'];m['specializations']=['road'];m['relationships']=[dict(type='successor_of',target_id='1961-honda-monkey-z100',sources=[k],note='Succession décrite par Honda ; Z100 de parc et CZ100 restent deux modèles distincts.')]
k2=source('cz100-display','https://global.honda/jp/welcome-plaza/contents/event/2017/20170822/','Honda — exposition 2017 : CZ100 portant une année d’annonce 1962','Honda','A','archive');m['sources'].append(k2)
m['technical_notes']='Le récit détaillé distingue achèvement vers décembre 1963 et production 1964. Un tableau d’exposition de 2017 donne 1962 dans sa colonne année d’annonce : ce repère divergent ne certifie pas une première construction ni une vente. Premier prototype et commercialisation restent inconnus ; la classe 50 ne devient pas une cylindrée précise. La photo Mk2 ne prouve pas l’équipement de la construction initiale.'
k=source('c200','https://global.honda/jp/pressroom/products/motor/90c200/scub-c200_1963-05-20/','Honda — 90 C200, nouveau modèle annoncé le 20 mai 1963','Honda','A','archive')
add('1963-honda-c200','Honda','90 C200','Japon',k,'La 90 C200 apparaît dans les archives produit Honda avec une annonce datée du 20 mai 1963. Cette petite moto utilitaire à réservoir sur le cadre reste distincte de la Super Cub et de la CT200 Trail. La photographie retenue montre un exemplaire de 1965, signalé comme illustration d’un autre millésime.')
m=c['models'][-1];m['aliases']=['C200','Honda 90 C200'];m['specializations']=['road'];m['presentation_year']=1963
m['technical_notes']='Le 90 du nom est une classe commerciale, pas une cylindrée mesurée. Les chiffres de moteur, puissance, boîte et embrayage des CA200, CT200 ou modèles 1965 ne sont pas recopiés sur la configuration 1963. L’annonce n’est pas assimilée à une date exacte de première fabrication ou de vente.'
k=source('yg1','https://global.yamaha-motor.com/showroom/cp/collection/yg-1/','Yamaha Communication Plaza — YG-1, modèle de série 1963','Yamaha Motor','A','archive')
add('1963-yamaha-yg1','Yamaha','YG-1','Japon',k,'Yamaha présente la YG-1 comme un modèle de série de 1963, associant usage pratique et caractère sportif. Son monocylindre deux-temps de 75 cm³ adopte une admission par distributeur rotatif et un cadre monocoque à épine dorsale. Les évolutions YG ultérieures ne sont pas confondues avec cette version.',dict(displacement_cc=75,cylinders=1,engine_type='Monocylindre deux-temps à distributeur rotatif',cooling='Air',power_hp=6.5,power_kw=4.8,torque_nm=6.9,weight_kg=70,chassis='Cadre monocoque à épine dorsale'),dates=dict(commercialization_year=1963))
m=c['models'][-1];m['aliases']=['YG1','YG 1'];m['specializations']=['road']
m['technical_notes']='Chiffres du tableau constructeur à la sortie du modèle ; 6,5 PS sont des chevaux métriques. La masse de 70 kg n’est pas qualifiée à sec ou en ordre de marche. Les équipements restaurés et les variantes YG ultérieures ne sont pas généralisés.'
k=source('triumph1963','https://www.nationalmotorcyclemuseum.co.uk/product/triumph-1963-annual-sales-catalogue-all-models/','National Motorcycle Museum — catalogue annuel Triumph 1963, Tiger 90 T90 et 3TA','National Motorcycle Museum','B','museum')
add('1963-triumph-tiger90','Triumph','Tiger 90 — T90 bicylindre','Royaume-Uni',k,'La Tiger 90 bicylindre figure dans la gamme Triumph du millésime 1963, dont la fabrication a commencé dès septembre 1962. Cette sportive de 349 cm³ dérive de la Twenty One/3TA et demeure distincte de la Tiger 90 monocylindre d’avant-guerre. Le repère 1963 documente sa présence dans la gamme, sans déplacer le début réel de production.',dict(displacement_cc=349,cylinders=2,engine_type='Bicylindre quatre-temps à soupapes en tête',cooling='Air',gears=4),dates=dict(production_start_year=1962,production_end_year=1968))
m=c['models'][-1];m['aliases']=['T90','Tiger 90 350'];m['specializations']=['road']
k2=source('t90-club','https://www.tomcc.org/Triumph/Model/18','Triumph Owners Motor Cycle Club — T90 : fabrication septembre 1962, millésime 1963','Triumph Owners Motor Cycle Club','B','archive');m['sources'].append(k2);m['date_sources']={f:k2 for f in ['production_start_year','production_end_year']};m['technical_sources']={f:k2 for f in m['technical']};m['relationships']=[dict(type='related_to',target_id='1957-triumph-twentyone',sources=[k2],note='Développement sportif de la 3TA ; identités séparées, sans recopier les spécifications de la première Twenty One.')]
k3=source('triumph-catalog','https://www.motos-anglaises.com/catalogues/Triumph/catalogue_triumph_1963_anglais-2.pdf','Triumph — catalogue de gamme 1963, pages 4 et 11 inspectées','Triumph, copie conservée par Motos Anglaises','A','manufacturer_catalog');m['sources'].append(k3)
for f in ['displacement_cc','cylinders','engine_type']:m['technical_sources'][f]=k3
m['technical_notes']='Le club documente un début de fabrication le 24 septembre 1962 pour le millésime 1963 ; pas de premier prototype 1963 ni de nouvelle date de commercialisation inventée. Le catalogue confirme OHV, deux cylindres et 349 cm³. Puissance en bhp laissée hors du champ métrique. Valeurs nulles ou zéro issues des tableaux web incomplets non reprises. Ni T90SC de compétition ni équipement électrique plus tardif transférés.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1963-'+v['id'],vehicle_id=v['id'],year=1963,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1963',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1963','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — registres 1963 : D1 Bantam, A10 Golden Flash et C15 Star','BSA Owners Club','B','archive')
for mid in ['1948-bsa-bantam-d1','1950-bsa-a10-golden-flash','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Registre 1963 du BSA Owners Club. Continuité de la famille existante, sans copie des configurations SS80, Trials, Scrambles ou Rocket Gold Star.')
for mid,url,note in [
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicite 1959–1965 de la famille Elite comprend 1963 ; aucun équipement d’un exemplaire n’est généralisé.'),
 ('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm','La période explicite 1956–1963 de la Supermax comprend 1963 ; cette borne ne sera pas prolongée automatiquement.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
for mid in ['4','1957-triumph-twentyone']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),['triumph1963'],'La gamme Triumph 1963 recense cette famille. La fiche existante est réutilisée, sans valider ses anciens chiffres ni attribuer au millésime 1963 les équipements des premières séries. La présence de T120 et 3TA dans le catalogue ne certifie pas toutes leurs variantes.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1963<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1963. Continuité de famille, sans copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1963.json',c);write('data/research-1963.json',dict(id='historical-1963-v1',title='Inventaire annuel 1963',start=1963,end=1963,consulted_at='2026-12-23',references=refs))
print('1963:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
