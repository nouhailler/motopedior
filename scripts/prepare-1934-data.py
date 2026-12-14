#!/usr/bin/env python3
"""Build a bounded 1934 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-195-before-1934.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-09',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1934-2026-12-09',previous_source_id=old['id'],notes='Notice historique réévaluée pour1934 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1934,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1934',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-09'))
key=source('r7','https://www.press.bmwgroup.com/spain/article/detail/T0031386ES/tesoro-art-dec%C3%B3?language=es','BMW R7 — prototype construit en 1934 et restauré','BMW Group PressClub','A','archive')
add('1934-bmw-r7','BMW','R 7','Allemagne',key,'BMW confirme que la R7 a été construite en 1934, sans entrer en production de série. Ce prototype au dessin Art déco a ensuite été conservé puis restauré. Sa date de construction reste distincte de celle de la restauration ; aucune commercialisation n’est supposée.')
c['models'][-1]['status']='prototype'
key=source('nimbus-c','https://nimbus.dk/historie/','Nimbus modèle C de 1934 — machine n°1492','Danmarks Nimbus Touring / Jens Bisbjerg Andersen','B','historical_book')
add('1934-nimbus-c','Nimbus','Type C — Humlebien','Danemark',key,'L’histoire patrimoniale du club présente une machine de 1934, numéro de production 1492, documentée dans l’ouvrage de Jens Bisbjerg Andersen. La Type C constitue une nouvelle génération après les Nimbus des années 1910–1920 déjà enregistrées. Les équipements des versions tardives ne sont pas transposés à cette fiche.',maker='Fisker & Nielsen')
key=source('mac','https://velocetteowners.com/velocette-models/','Velocette MAC à cadre rigide — fabrication et prix 1934','Velocette Owners Club / Dave Masters','B','historical_book')
add('1934-velocette-mac','Velocette','MAC — cadre rigide','Royaume-Uni',key,'Le livre reproduit par le VOC décrit la fabrication de la MAC dès fin 1933 et donne un prix pour 1934. La fiche atteste sa présence en 1934 sans prétendre que le premier exemplaire date de cette année. Son moteur de 349 cm³ allonge la course de la MOV ; la MAC à suspension arrière des années 1950 reste distincte.',dict(displacement_cc=349,cylinders=1,engine_type='Quatre-temps à soupapes en tête',gears=4),maker='Veloce Ltd')
key=source('p515','https://peugeot-motocycles.com/fr/success-story/','Peugeot P515 — records et Bol d’Or de 1934','Peugeot Motocycles','A','archive')
add('1934-peugeot-p515','Peugeot','P515','France',key,'L’histoire du constructeur documente la P515 en 1934, notamment sa participation victorieuse au Bol d’Or avec Camille Narcy et ses records. Ce monocylindre culbuté appartient à la classe 500 cm³. Les machines préparées pour les records ne deviennent pas des modèles routiers supplémentaires ; la date exacte du premier exemplaire reste inconnue.',dict(engine_type='Quatre-temps à soupapes en tête',cylinders=1))
key=source('sport-scout','https://nationalmcmuseum.org/2022/09/02/1940-indian-sport-scout-racer/','Indian Sport Scout — production de 1934 à 1942','National Motorcycle Museum')
add('1934-indian-sport-scout','Indian','Sport Scout','États-Unis',key,'Le musée situe la production de la Sport Scout de 1934 à 1942 et distingue son cadre ouvert de celui des anciennes Scout. La famille reste séparée de la Motoplane et de la 101 Scout déjà présentes. La préparation de course de l’exemplaire muséal de 1940 n’est pas attribuée aux machines de série de 1934.',dict(cylinders=2),dates=dict(production_start_year=1934,production_end_year=1942))
key=source('jawa350','https://www.jawa.eu/historicke-mezniky','JAWA 350 SV — jalon industriel 1934','JAWA Moto','A','archive')
add('1934-jawa-350sv','JAWA','350 SV','Tchécoslovaquie',key,'Les archives du constructeur rattachent la 350 SV à 1934 et la décrivent comme la première JAWA dotée d’un moteur de conception propre. Elle ne se confond pas avec la 350 OHV introduite en 1935 dans le même cadre. Les caractéristiques non précisées par cette chronologie restent inconnues.')
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1934-'+v['id'],vehicle_id=v['id'],year=1934,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1934',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-09'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1934<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1934. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1934.json',c);write('data/research-1934.json',dict(id='historical-1934-v1',title='Inventaire annuel 1934',start=1934,end=1934,consulted_at='2026-12-09',references=refs))
print('1934:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
