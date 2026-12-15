#!/usr/bin/env python3
"""Build a bounded 1937 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-213-before-1937.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-15',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1937-2026-12-15',previous_source_id=old['id'],notes='Notice historique réévaluée pour1937 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1937,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1937',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-15'))
key=source('r6','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-586-1.bmw-r-6.html','BMW R6 — fabrication en 1937','BMW Group Classic','A','museum')
add('1937-bmw-r6','BMW','R 6','Allemagne',key,'BMW documente la fabrication de la R6 pendant la seule année 1937. Ce bicylindre boxer de la classe 600 cm³ reste distinct de la R5 sportive et de la R61 à suspension arrière ultérieure. La date exacte du premier exemplaire demeure inconnue.',dict(cylinders=2,engine_type='Bicylindre boxer à quatre temps'),dates=dict(production_start_year=1937,production_end_year=1937))
key=source('r20','https://www.bmwgroup-classic.com/en/models/bmw-motorcycle-classics/product-description-page.md-587-1.bmw-r-20.html','BMW R20 — fabrication 1937–1938','BMW Group Classic','A','museum')
add('1937-bmw-r20','BMW','R 20','Allemagne',key,'La R20 historique remplace la R2 en 1937, avec un nouveau cadre tubulaire assemblé par boulons. Sa fabrication est documentée jusqu’en 1938. Ce monocylindre de petite cylindrée ne se confond pas avec les réinterprétations modernes portant le même nom.',dict(displacement_cc=192,cylinders=1),dates=dict(production_start_year=1937,production_end_year=1938))
key=source('r35','https://www.bmwgroup-classic.com/en/models/bmw-motorcycle-classics/product-description-page.md-588-1.bmw-r-35.html','BMW R35 — fabrication d’avant-guerre 1937–1940','BMW Group Classic','A','museum')
add('1937-bmw-r35','BMW','R 35 — série d’avant-guerre','Allemagne',key,'BMW situe la fabrication de cette R35 de 1937 à 1940. Elle associe un monocylindre et un cadre en tôle emboutie avec une fourche télescopique. La reprise d’après-guerre à Eisenach et les EMW ultérieures ne sont pas assimilées à cette période de production.',dict(cylinders=1),dates=dict(production_start_year=1937,production_end_year=1940))
key=source('indian437','https://www.nationalmotorcyclemuseum.co.uk/239292-2/','Indian Four 437 de 1937 — provenance et restauration documentées','National Motorcycle Museum (Royaume-Uni)','B','documented_private_collection')
add('1937-indian-four437','Indian','Four — Model 437','États-Unis',key,'Le musée britannique documente une Indian Four437 de 1937, immatriculée au Royaume-Uni dès l’origine, conservée par le même propriétaire depuis 1967 et restaurée dans les années 1980. Il s’agit d’une année attestée de la famille Four, pas de son premier exemplaire. Les caractéristiques des Four de 1940–1941 ne sont pas transposées à cette machine.',dict(cylinders=4))
key=source('junior','https://www.amicalegnomerhone.net/motos/junior.htm','Gnome & Rhône Junior — production 1934–1939','Amicale des Motos Gnome & Rhône','B','archive')
add('1937-gnome-rhone-junior','Gnome & Rhône','Junior 250','France',key,'L’Amicale documente la fabrication de la Junior de 1934 à 1939, période comprenant 1937. La fiche ne présente donc pas 1937 comme sa première année. Ce monocylindre à soupapes latérales reste distinct des Major et Super-Major, ainsi que des bicylindres X.',dict(displacement_cc=250,cylinders=1,engine_type='Quatre-temps à soupapes latérales',gears=3),dates=dict(production_start_year=1934,production_end_year=1939))
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1937-'+v['id'],vehicle_id=v['id'],year=1937,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1937',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-15'))
# Explicit museum objects, reusing existing families rather than duplicating millésimes.
for mid,url,title,org,note in [
 ('1930-brough-ss80','https://www.bmct.org/the-collection','Brough Superior SS80 de 1937','British Motorcycle Charitable Trust','Le BMCT documente une SS80 de 1937 à moteur Matchless, exposée au Haynes Motor Museum. La fiche de famille est réutilisée ; le moteur de cet exemplaire ne remplace pas les caractéristiques de la machine de 1930.'),
 ('1936-harley-el','https://nationalmcmuseum.org/2019/07/19/dan-auerbachs-unique-old-harley-davidson-knuckleheads/','Collection Dan Auerbach — EL de 1937','National Motorcycle Museum','Le musée identifie explicitement une EL de 1937 parmi les cinq exemplaires de cette collection. Attestation annuelle distincte, sans nouvelle fiche de millésime ni transposition des accessoires.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);k=source('object-'+mid,url,title,org);annual(v,[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1937<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1937. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1937.json',c);write('data/research-1937.json',dict(id='historical-1937-v1',title='Inventaire annuel 1937',start=1937,end=1937,consulted_at='2026-12-15',references=refs))
print('1937:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
