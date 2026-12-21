#!/usr/bin/env python3
"""Build a bounded 1952 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-281-before-1952.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1952-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1952 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1952,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1952',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('r68','https://bmbikes.bmw-club.org.uk/specpages/R68.htm','BMW R68 — fabrication 1952–1954','Phil Hawksley / BMW Club UK','B','archive')
add('1952-bmw-r68','BMW','R 68','Allemagne',k,'Le BMW Club UK documente la R68 produite de 1952 à 1954. Son boxer de 594 cm³ est associé à quatre rapports. Les freins et moyeux modifiés en 1954 ne sont pas attribués aux premières machines ; la date de production ne prétend pas dater le premier prototype.',dict(displacement_cc=594,cylinders=2,engine_type='Bicylindre boxer quatre-temps',gears=4),dates=dict(production_start_year=1952,production_end_year=1954))
k=source('dominator88','https://www.nortonownersclub.org/history/dominator','Norton Dominator — Model88 à cadre Featherbed dans la chronologie1952','Norton Owners Club','B','archive')
add('1952-norton-dominator88','Norton','Dominator Model 88 — premières séries','Royaume-Uni',k,'La chronologie du Norton Owners Club documente le Model88 à cadre Featherbed pour 1952. Une autre notice du club situe sa présentation au salon de 1951 : aucune date de première construction n’est déduite de ce seul lancement. Il reste distinct du Model7 et des versions SS ou Slimline ultérieures.')
k=source('dominator88-show','https://www.nortonownersclub.org/models/heavy-twins','Norton Model88 — présentation de 1951 et évolutions annuelles','Norton Owners Club','B','archive')
c['models'][-1]['sources'].append(k);c['models'][-1]['technical']={'displacement_cc':500,'cylinders':2};c['models'][-1]['technical_sources']={x:k for x in c['models'][-1]['technical']}
k=source('cruiser','https://www.ducati.com/ww/en/heritage/1926-1945/gian-luigi-capellino','Ducati Heritage — lancement du Cruiser175 en 1952','Ducati','A','archive')
add('1952-ducati-cruiser175','Ducati','Cruiser 175','Italie',k,'Ducati situe le lancement du Cruiser175 en 1952. Ce scooter quatre-temps à transmission automatique reste distinct des petites motos et moteurs Cucciolo antérieurs. Les caractéristiques inconnues des premiers exemplaires ne sont pas complétées avec celles d’une autre version.',dates=dict(production_start_year=1952))
k=source('cruiser-technical','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-3315.htm','Ducati175 Cruiser — fabrication1952–1954 et description mécanique','François-Marie Dumas / Didier Ganneau, Moto Collection','B','archive')
c['models'][-1]['sources'].append(k);c['models'][-1]['technical']={'displacement_cc':175,'cylinders':1,'engine_type':'Monocylindre quatre-temps'};c['models'][-1]['technical_sources']={x:k for x in c['models'][-1]['technical']}
k=source('nsu-max','https://www.nsu24.de/download/1953%20NSU%20Max%20wienochnie.pdf','NSU Max wie noch nie — présérie de septembre1952, série début1953','Archives NSU reproduites par NSU24','B','archive')
add('1952-nsu-max','NSU','Max — présérie','Allemagne',k,'La brochure historique reproduite par NSU24 distingue la présérie de septembre 1952 de la production de série commencée au début de 1953. La fiche de 1952 décrit donc une présérie construite, sans présenter les caractéristiques commerciales de 1953 comme une mesure de chaque exemplaire initial. Les Spezialmax, Supermax et machines de compétition ultérieures restent distinctes.',dates=dict(production_start_year=1953))
c['models'][-1]['status']='pre_production'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1952-'+v['id'],vehicle_id=v['id'],year=1952,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1952',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('bsa1952','https://www.bsaownersclub.co.uk/bsa-1952-2','Gamme BSA1952 — B31 et Bantam D1 standard et Spring Frame','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA1952 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA1952 comporte la D1 standard et la variante à suspension arrière. La famille existante est réutilisée sans recopier les équipements de cette variante.'),('1950-bsa-a10-golden-flash','La gamme BSA1952 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1952<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1952. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1952.json',c);write('data/research-1952.json',dict(id='historical-1952-v1',title='Inventaire annuel 1952',start=1952,end=1952,consulted_at='2026-12-21',references=refs))
print('1952:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
