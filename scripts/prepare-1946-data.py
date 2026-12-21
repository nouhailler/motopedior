#!/usr/bin/env python3
"""Build a bounded 1946 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-257-before-1946.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-20',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1946-2026-12-20',previous_source_id=old['id'],notes='Notice historique réévaluée pour1946 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1946,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1946',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-20'))
k=source('vespa98','https://www.museopiaggio.it/en/models/1-vespa/3-98-mp6','Vespa 98 — premières machines produites à Pontedera en avril 1946','Museo Piaggio','A','museum')
add('1946-piaggio-vespa98','Piaggio','Vespa 98 — première série','Italie',k,'Le musée Piaggio documente la fabrication des cinquante premières Vespa de série à Pontedera lors de leur présentation en avril 1946. Cette famille commerciale reste distincte du prototype MP6 de 1945 déjà inventorié. Certains véhicules d’exportation avaient un moteur125 : la cylindrée98 n’est pas généralisée à tous les véhicules produits cette année.',dict(displacement_cc=98,cylinders=1,engine_type='Monocylindre deux-temps'),dates=dict(production_start_year=1946))
k=source('rapide-b','https://www.moto-collection.org/moto-collection/fmd-moto-Vincent-HRD-10207.htm','Vincent-HRD Rapide série B — début de fabrication en septembre 1946','Moto Collection / Hugues Desceliers','B','archive')
add('1946-vincent-rapide-b','Vincent','Rapide — Series B','Royaume-Uni',k,'L’étude de Moto Collection situe le début de fabrication de la Rapide série B en septembre 1946. Le bicylindre en V et sa boîte forment un ensemble profondément remanié par rapport à la série A d’avant-guerre. La fourche Brampton de la série B ne doit pas être remplacée dans les illustrations par la fourche Girdraulic d’une série C ; les machines de compétition sont signalées comme telles.',dict(cylinders=2,engine_type='Bicylindre en V quatre-temps',gears=4),dates=dict(production_start_year=1946))
k=source('perak','https://motomuseum-hostalek.cz/index.php?grhead=2&id_art=449&id_group=15&nav=01&t=_art_print','Jawa 250 Pérák — machine présentée au salon de Paris en octobre 1946','Jihočeské motocyklové museum / Petr Hošťálek')
add('1946-jawa-perak250','JAWA','250 Pérák — premières séries','Tchécoslovaquie',k,'Le musée de České Budějovice documente la Jawa 250 Pérák présentée au salon de Paris en octobre 1946. Son monocylindre deux-temps est associé à une boîte à quatre rapports et à la suspension des deux roues. Cette250 reste distincte des350 bicylindres ultérieures et de la 350OHV d’avant-guerre déjà présente.',dict(displacement_cc=248.5,cylinders=1,engine_type='Monocylindre deux-temps',gears=4))
k=source('perak-production','https://jawa-moto.ch/about-jawa/','Jawa 250 Pérák — période de production commençant en 1946','Jawa Motorcycles Switzerland','B','archive')
c['models'][-1]['sources'].append(k);c['models'][-1]['dates']={'production_start_year':1946};c['models'][-1]['date_sources']={'production_start_year':k}
k=source('izh350','https://motomuseum.su/izh-350','IZH-350 — fabrication à l’usine d’Ijevsk de 1946 à 1951','Musée des motocyclettes d’Ijevsk')
add('1946-izh350','IZH','350 — première série d’après-guerre','URSS',k,'Le musée d’Ijevsk documente la production de l’IZH-350 de 1946 à 1951, dérivée de la DKW NZ350. Cette routière à fourche à parallélogramme reste distincte de la 350S sportive apparue en 1948 et de l’IZH49 ultérieure. La période de famille ne redéfinit pas la date individuelle d’un autre exemplaire photographié.',dict(displacement_cc=346),maker='Usine mécanique d’Ijevsk (Izhmash)',dates=dict(production_start_year=1946,production_end_year=1951))
k=source('izh-museum','https://nmur.ru/afisha/vstrecha-yubilejnaya-moto-letopis-2021-na-vystavke-izhevskie-motoczikly','IZH-350 — 75e anniversaire de la première série d’après-guerre en 2021','Musée national de la République d’Oudmourtie, K. Gerd')
c['models'][-1]['sources'].append(k)
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1946-'+v['id'],vehicle_id=v['id'],year=1946,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1946',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-20'))
# Reuse the 16M family for the actual dated museum specimen.
k=source('16m-1946','https://nationalmotormuseum.org.uk/collections/vehicles/ajs-model-16m/','AJS16M — exemplaire de 1946 conservé à Beaulieu','National Motor Museum, Beaulieu')
annual(next(v for v in before['vehicles'] if v['id']=='1945-ajs-16m'),[k],'Le musée de Beaulieu conserve une AJS16M de 1946. La famille de 1945 est réutilisée, sans créer de doublon ni recopier les équipements de cet exemplaire.')
c['attestations'][-1]['specializations']=['road']
# The B31 family has published production covering 1946; keep its 1945 specimen intact.
k=source('b31-1946','https://www.moto-collection.org/moto-collection/fmd-moto-BSA-7102.htm','BSA B31 — période de fabrication débutant en 1945 et comprenant 1946','François-Marie Dumas / Moto Collection','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1945-bsa-b31'),[k],'La période de fabrication publiée pour la B31 comprend 1946. Cette attestation porte sur la famille, et non sur une fabrication en 1946 de la XB31.1221 de 1945 livrée en 1946.')
c['attestations'][-1]['specializations']=['road']
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1946<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1946. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1946.json',c);write('data/research-1946.json',dict(id='historical-1946-v1',title='Inventaire annuel 1946',start=1946,end=1946,consulted_at='2026-12-20',references=refs))
print('1946:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
