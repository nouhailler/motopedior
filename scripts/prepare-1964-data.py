#!/usr/bin/env python3
"""Build a bounded 1964 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-332-before-1964.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1964-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1964 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1964,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1964',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('cs90','https://global.honda/en/CB/history/stories/1970/','Honda — introduction de la Benly CS90 en 1964, distincte de la CB90 de 1970','Honda','A','archive')
add('1964-honda-cs90','Honda','Benly CS90 — famille Sport 90','Japon',k,'Honda introduit la Benly CS90 en 1964 pour les jeunes motocyclistes recherchant une machine économique. Son moteur quatre-temps horizontal est monté dans un cadre à épine dorsale en tôle emboutie. Les appellations CS90 et S90 appartiennent à la famille Sport 90 ; les configurations de marché restent distinguées, tout comme la CB90 apparue en 1970.',dict(engine_type='Moteur horizontal quatre-temps',chassis='Cadre à épine dorsale en tôle emboutie'),dates=dict(commercialization_year=1964))
m=c['models'][-1];m['aliases']=['CS90','Sport 90','Super 90','S90'];m['specializations']=['road']
k2=source('cs90-archive','https://global.honda/jp/pressroom/products/motor/benlycs_sportscub/benly-cs90_1964-01/','Honda — nouvelle Benly CS90, annonce janvier 1964','Honda','A','archive');m['sources'].append(k2)
k3=source('sport90-aliases','https://en.wikipedia.org/wiki/Honda_Sport_90','Wikipédia — appellations de la famille Honda Sport 90, complément uniquement','Wikipédia','C','secondary');m['sources'].append(k3)
m['technical_notes']='Existence en 1964 documentée par Honda ; Wikipédia ne sert qu’au rapprochement des appellations. Les photos S90 de 1965 illustrent une variante de marché et un autre millésime, pas tous les détails de la CS90 japonaise initiale. La classe 90 n’est pas une cylindrée précise. Les 8 PS évoqués dans le contexte de la fin des années 1960, les chiffres export et les 10,5 PS de CB90 ne sont pas transférés à la première version.'
k=source('ya6','https://global.yamaha-motor.com/showroom/cp/collection/ya-6/','Yamaha Communication Plaza — YA-6, modèle de série 1964','Yamaha Motor','A','archive')
add('1964-yamaha-ya6','Yamaha','YA-6','Japon',k,'La Yamaha YA-6 est documentée comme un modèle de série de 1964. Son monocylindre deux-temps de 125 cm³ à distributeur rotatif adopte l’Autolube, un système de graissage séparé, et un cadre monocoque en tôle emboutie. Elle associe une vocation pratique à des performances adaptées à sa catégorie.',dict(displacement_cc=125,cylinders=1,engine_type='Monocylindre deux-temps à distributeur rotatif, graissage séparé Autolube',cooling='Air',power_hp=11,power_kw=8.1,torque_nm=12.3,weight_kg=120,chassis='Cadre monocoque en tôle emboutie',brakes='Tambours avant et arrière de 150 mm'),dates=dict(commercialization_year=1964))
m=c['models'][-1];m['aliases']=['YA6'];m['specializations']=['road'];m['technical_notes']='Tableau Yamaha du modèle à sa sortie : 11 PS en chevaux métriques, 8,1 kW. Masse de 120 kg sans qualification à sec ou en ordre de marche. La photo de 1965 ne certifie pas chaque équipement du modèle 1964 ; boîte et vitesse maximale restent inconnues.'
k=source('yds3','https://global.yamaha-motor.com/showroom/cp/collection/yds-3/','Yamaha Communication Plaza — YDS-3, troisième génération routière en 1964','Yamaha Motor','A','archive')
add('1964-yamaha-yds3','Yamaha','Sports YDS-3','Japon',k,'Troisième génération de la famille YDS, la YDS-3 de 1964 adopte le graissage séparé Autolube sur son bicylindre deux-temps de 246 cm³. Yamaha met en avant sa souplesse en ville et ses amortisseurs réglables sur trois positions. Les versions de 1966, les scramblers YDS-3C et les machines de course ne sont pas assimilés à la première série.',dict(displacement_cc=246,cylinders=2,engine_type='Bicylindre en ligne deux-temps, graissage séparé Autolube',cooling='Air',power_hp=24,power_kw=17.6,torque_nm=22.6,weight_kg=159),dates=dict(commercialization_year=1964))
m=c['models'][-1];m['aliases']=['YDS3','YDS 3'];m['specializations']=['road'];m['relationships']=[dict(type='successor_of',target_id='1962-yamaha-yds2',sources=[k],note='Troisième génération de la lignée YDS, distincte des YDS-1 et YDS-2 déjà cataloguées.')]
m['technical_notes']='Chiffres du tableau constructeur pour la sortie 1964 : 24 PS, pas les puissances des versions ultérieures. Masse 159 kg sans qualification inventée. Yamaha précise que l’emblème au diapason du réservoir a cédé la place à l’inscription YAMAHA six mois après la sortie. La photo 1966 est une illustration d’un autre millésime ; sa finition et ses pièces ne certifient pas la première série.'
k=source('bsa1964','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — registre 1964 : A65L Lightning Rocket, D1 Bantam et C15 Star','BSA Owners Club','B','archive')
add('1964-bsa-lightningrocket','BSA','A65L Lightning Rocket','Royaume-Uni',k,'Le registre BSA Owners Club documente l’A65L Lightning Rocket pour 1964, également présente dans la gamme américaine de cette année. Cette désignation reste distincte de la Rocket, de la Thunderbolt et de la Lightning des millésimes ultérieurs. La photo principale montre un exemplaire donné comme 1964 au National Motorcycle Museum.')
m=c['models'][-1];m['aliases']=['A65 Lightning Rocket','A65L'];m['specializations']=['road']
k2=source('bsa-us1964','https://www.bsaownersclub.co.uk/bsa-1964-2-US','BSA Owners Club — gamme américaine 1964, A65 Lightning Rocket','BSA Owners Club','B','archive');m['sources'].append(k2)
m['technical_notes']='Présence de la version Lightning Rocket en 1964, sans prétendre dater le tout premier exemplaire mondial. La classe nominale 650 reste distincte d’une cylindrée mesurée. Aucun chiffre mécanique, équipement ou puissance de Lightning 1965–1972, A10, Rocket ou Thunderbolt n’est transféré sans preuve propre à cette version.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1964-'+v['id'],vehicle_id=v['id'],year=1964,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1964',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
for mid in ['1948-bsa-bantam-d1','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),['bsa1964'],'Le registre BSA documente cette famille pour 1964 ; aucune copie des équipements GPO, SS80, Trials, Police ou Scrambles sur la fiche initiale.')
for mid,url,note in [
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicite 1959–1965 de la famille Elite comprend 1964 ; pas de configuration de musée généralisée.'),
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','La période continue de la famille T120 décrite par le musée comprend 1964. Réutilisation de la fiche 4 sans valider ses anciens chiffres, ni appliquer à 1964 les équipements de l’objet T120R de 1962.'),
 ('1963-honda-cz100','https://global.honda/en/Monkey/history/stories/1963/','Honda situe l’achèvement avant série fin 1963 et le début de production en 1964. Attestation de production en 1964, sans nouvelle fiche ni déplacement de la construction de 1963 ; la vue annuelle ne reprend pas automatiquement son statut de présérie ou ses équipements.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
k=source('3ta-range','https://www.tomcc.org/Triumph/Models','Triumph Owners Motor Cycle Club — Twenty-one T21/3TA, période 1957–1966','Triumph Owners Motor Cycle Club','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1957-triumph-twentyone'),[k],'Le club documente la famille Twenty-one/3TA sur 1957–1966. Continuité pour 1964, sans attribuer les carénages et équipements de la première série à cette année.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1964<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1964. Continuité de famille, sans copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1964.json',c);write('data/research-1964.json',dict(id='historical-1964-v1',title='Inventaire annuel 1964',start=1964,end=1964,consulted_at='2026-12-23',references=refs))
print('1964:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
