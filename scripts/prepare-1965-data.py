#!/usr/bin/env python3
"""Build a bounded 1965 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-336-before-1965.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1965-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1965 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1965,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1965',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('cb450','https://global.honda/en/CB/history/stories/1965/','Honda — lancement de la Dream CB450 en 1965','Honda','A','archive')
add('1965-honda-cb450','Honda','Dream CB450 — première série','Japon',k,'La Honda Dream CB450 est lancée en 1965 avec un bicylindre quatre-temps à double arbre à cames en tête. Honda annonce 43 PS pour cette routière de la classe 450, destinée à concurrencer des machines de plus grosse cylindrée. La première série reste distincte de la refonte de 1968, des CB450 ultérieures et de la Nighthawk.',dict(cylinders=2,engine_type='Bicylindre quatre-temps à double arbre à cames en tête',cooling='Air',power_hp=43),dates=dict(commercialization_year=1965))
m=c['models'][-1];m['aliases']=['CB450 première série','CB450 K0','Black Bomber'];m['specializations']=['road']
m['technical_notes']='Le récit constructeur documente 1965 et 43 PS, en chevaux métriques. La classe commerciale 450 ne devient pas une cylindrée précise de 450 cm³. Les chiffres de versions postérieures, de la CB77 ou de la Nighthawk ne sont pas copiés. Pas de premier prototype ou de quantité totale inventée ; aucune prétention de première moto DOHC mondiale.'
k=source('ym1','https://global.yamaha-motor.com/showroom/cp/collection/ym1/','Yamaha Communication Plaza — YM1, modèle de série 1965','Yamaha Motor','A','archive')
add('1965-yamaha-ym1','Yamaha','YM1','Japon',k,'La Yamaha YM1 figure dans la collection du constructeur comme un modèle de série de 1965. Son bicylindre deux-temps de 305 cm³ reçoit le graissage séparé Autolube, deux carburateurs et une boîte à cinq rapports. Elle élargit la gamme sportive sans être assimilée aux YDS de la classe 250 ou à la YM2 ultérieure.',dict(displacement_cc=305,cylinders=2,engine_type='Bicylindre en ligne deux-temps, graissage séparé Autolube',cooling='Air',gears=5,power_hp=27,power_kw=19.9,torque_nm=27.5,weight_kg=163),dates=dict(commercialization_year=1965))
m=c['models'][-1];m['aliases']=['YM-1'];m['specializations']=['road'];m['technical_notes']='Chiffres du tableau constructeur à la sortie du modèle : 27 PS/19,9 kW, cinq rapports. La masse de 163 kg n’est pas qualifiée à sec ou en ordre de marche. Les records, essais de vitesse et valeurs de la YM2 ne sont pas généralisés aux exemplaires de 1965.'
k=source('t20','https://www.globalsuzuki.com/motorcycle/smgs/digital-archive/2_bike/ss2_008.php','Suzuki Digital Library — Colleda 250T20, rubrique 1965','Suzuki','A','archive')
add('1965-suzuki-t20','Suzuki','Colleda 250 T20','Japon',k,'La Suzuki Colleda 250 T20 est documentée dans les archives du constructeur pour 1965. Son bicylindre deux-temps de 247 cm³ est associé à une boîte à six rapports, un élément marquant de cette sportive. Les Colleda T10 précédentes, les appellations commerciales selon les marchés et la GT250 ultérieure ne sont pas confondues avec sa configuration japonaise.',dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre deux-temps',cooling='Air',gears=6,power_hp=25,power_kw=18.4,torque_nm=23.7,weight_kg=145),dates=dict(commercialization_year=1965))
m=c['models'][-1];m['aliases']=['T20','250T20'];m['specializations']=['road'];m['technical_notes']='Seule la rubrique Colleda 250T20 de 1965 est utilisée : 247 cm³, 25 PS/18,4 kW et six rapports. Les tableaux T10, TA, TB et GT250 de la même page ne sont pas mélangés ; les 30,5 PS de GT250 ne sont pas transférés. La masse de 145 kg reste sans qualification non donnée. Les revendications publicitaires de records ou de première mondiale ne sont pas reprises comme faits universels.'
k=source('gt250','https://www.royalenfield.com/us/en/goodwoodrevival/blog/goodwood-revival-2015-on-day-two/','Royal Enfield — Continental GT britannique 250 du modèle 1965 exposée à Goodwood','Royal Enfield','A','archive')
add('1965-royalenfield-continentalgt','Royal Enfield','Continental GT 250 — gamme britannique','Royaume-Uni',k,'Royal Enfield documente la Continental GT de la classe 250 du modèle 1965, héritière du mouvement café racer britannique. Cette machine de l’époque de Redditch reste distincte des Continental GT modernes de 535 et 650 cm³. Le repère 1965 désigne ici sa présence dans la gamme : le constructeur décrit aussi un lancement promotionnel en 1964.')
m=c['models'][-1];m['aliases']=['Continental GT 250','Cafe Racer 250'];m['specializations']=['road'];m['historical_manufacturer']='The Enfield Cycle Co. Ltd., Redditch, Royaume-Uni'
k2=source('enfield-history','https://www.royalenfield.com/uk/en/our-world/since-1901/','Royal Enfield — chronologie, lancement Continental GT en 1964 et histoire de Redditch','Royal Enfield','A','archive');m['sources'].append(k2)
m['technical_notes']='Lancement promotionnel en 1964 et modèle documenté en 1965 sont distingués ; pas de première construction mondiale ou de commercialisation 1965 inventée. La classe 250 n’est pas une cylindrée précise. Le constructeur historique britannique est indiqué au niveau de cette fiche, sans réécrire le constructeur Royal Enfield de la démo, attribué à l’Inde. Les moteurs, freins, cadre et puissance des modernes 535/650 ne sont pas copiés ; la photo de 1966 avec carénage ajouté ne certifie pas la livraison 1965.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1965-'+v['id'],vehicle_id=v['id'],year=1965,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1965',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1965','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — registre 1965 : D1 Bantam et C15 Star','BSA Owners Club','B','archive')
for mid in ['1948-bsa-bantam-d1','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Le registre BSA documente cette famille pour 1965. Les configurations GPO, Police, Starfire, Trials et Scrambles ne sont pas transférées à la première fiche.')
for mid,url,note in [
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicite 1959–1965 de l’Elite comprend 1965. La borne retenue n’est pas prolongée en 1966 sans nouvelle preuve.'),
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','La période continue documentée de la T120 comprend 1965. Réutilisation de la fiche 4 sans valider ses anciens chiffres ni reprendre les équipements de l’objet 1962.'),
 ('1957-triumph-twentyone','https://www.tomcc.org/Triumph/Models','La période 1957–1966 de la Twenty-one/3TA décrite par le club comprend 1965. Les carénages et réglages des premières séries ne sont pas projetés sur cette année.'),
 ('1963-honda-cz100','https://global.honda/en/Monkey/history/stories/1963/','Honda décrit une production commençant en 1964 et durant trois ans, période comprenant 1965. La fiche de construction avant série 1963 est réutilisée avec un statut annuel de production ; ni quantité exacte de 1965 ni équipement de Mk2 inventés.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1965<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1965. Continuité sans duplication du modèle ni copie des équipements d’un autre exemplaire.")
write('data/verified-1965.json',c);write('data/research-1965.json',dict(id='historical-1965-v1',title='Inventaire annuel 1965',start=1965,end=1965,consulted_at='2026-12-23',references=refs))
print('1965:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
