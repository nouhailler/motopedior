#!/usr/bin/env python3
"""Build a bounded 1955 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-293-before-1955.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1955-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1955 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1955,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1955',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('r50','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-605-1.bmw-r-50.html','BMW R 50 — fabrication 1955–1960','BMW Group Classic','A','archive')
add('1955-bmw-r50','BMW','R 50 — série initiale','Allemagne',k,'Présentée à Bruxelles en janvier 1955, la BMW R50 inaugure avec la R69 la génération à suspension oscillante avant et arrière. Son bicylindre à plat de 494 cm³ et sa transmission par arbre caractérisent cette routière. La R50/2 et la sportive R50S ultérieures ne sont pas assimilées à cette première série.',dict(displacement_cc=494,cylinders=2,engine_type='Bicylindre à plat',power_hp=26,power_kw=19,top_speed_kmh=140),dates=dict(production_start_year=1955,production_end_year=1960))
c['models'][-1]['presentation_year']=1955
k=source('r69','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-606-1.bmw-r-69.html','BMW R 69 — fabrication 1955–1960, distincte de la R69S','BMW Group Classic','A','archive')
add('1955-bmw-r69','BMW','R 69','Allemagne',k,'La BMW R69 appartient à la nouvelle génération présentée en 1955, avec suspension oscillante aux deux roues et arbre de transmission enfermé dans le bras arrière. Son bicylindre à plat de 594 cm³ développe 35 ch selon BMW Group Classic. Elle reste distincte de la R69S plus puissante des années 1960.',dict(displacement_cc=594,cylinders=2,engine_type='Bicylindre à plat',power_hp=35,power_kw=26,top_speed_kmh=165),dates=dict(production_start_year=1955,production_end_year=1960))
c['models'][-1]['presentation_year']=1955
k=source('ya1-museum','https://global.yamaha-motor.com/showroom/cp/collection/ya-1/','Yamaha Communication Plaza — YA-1 de série 1955, 123 cm³','Yamaha Motor','A','museum')
add('1955-yamaha-ya1','Yamaha','YA-1 — modèle de série','Japon',k,'La YA-1 commercialisée en 1955 est la première motocyclette de Yamaha, surnommée « libellule rouge » pour sa livrée marron rouge. Le modèle de série conservé au Communication Plaza possède un monocylindre deux-temps de 123 cm³. Le prototype achevé en août 1954 et le démarrage de fabrication en décembre 1954 restent distincts de sa mise en vente en février 1955.',dict(displacement_cc=123,cylinders=1,engine_type='Monocylindre deux-temps',cooling='Air',power_kw=4.1,power_hp=5.6,torque_nm=9.4,weight_kg=94))
k=source('ya1-development','https://global.yamaha-motor.com/design_technology/technology/spread/001/','Yamaha — prototype en août 1954, fabrication en décembre 1954, vente en février 1955','Yamaha Motor','A','archive')
m=c['models'][-1];m['sources'].append(k);m['dates']=dict(prototype_year=1954,production_start_year=1954,commercialization_year=1955);m['date_sources']={key:k for key in m['dates']};m['technical']['gears']=4;m['technical_sources']={'gears':k}
m['technical_notes']='Les caractéristiques techniques viennent du modèle de série 1955 du Communication Plaza ; elles ne certifient pas la configuration du prototype 1954. La fabrication et le prototype commencent avant la constitution de Yamaha Motor en juillet 1955 : l’activité relève alors de Nippon Gakki. La cylindrée précise de la notice de collection est 123 cm³, dans la classe nominale 125.'
k=source('vespa-gs','https://wide.piaggiogroup.com/en/articles/corporate/vespa-150-gs-and-vespa-90-ss/','Piaggio Wide — Vespa 150 GS, lancement en 1955 et caractéristiques de la famille','Piaggio Group','A','archive')
add('1955-piaggio-vespa150gs','Piaggio','Vespa 150 GS — premières séries','Italie',k,'Lancée en 1955, la Vespa 150 GS est une évolution sportive de la gamme Piaggio, avec selle longue, roues de dix pouces et boîte à quatre rapports. Son monocylindre deux-temps de 145,6 cm³ appartient à la classe commerciale 150. Les séries VS1 à VS5 évoluent ensuite ; la GS160 des années 1960 reste une autre famille.',dict(displacement_cc=145.6,cylinders=1,engine_type='Monocylindre deux-temps',gears=4),dates=dict(production_start_year=1955,commercialization_year=1955))
k=source('vespa-moma','https://www.moma.org/collection/works/90009','MoMA — Vespa GS 150, 1955, fabriquée par Piaggio','Museum of Modern Art','A','museum');c['models'][-1]['sources'].append(k)
c['models'][-1]['technical_notes']='Valeurs de famille données par Piaggio. Les évolutions VS2 à VS5 ne sont pas projetées sur chaque équipement du premier millésime. Les formulations promotionnelles de supériorité esthétique et les traductions ambiguës sur l’admission ne sont pas reprises.'
k=source('colleda-cox','https://www.globalsuzuki.com/motorcycle/smgs/digital-archive/2_bike/ss2_010.php','Suzuki Colleda CO et COX — version COX 1955 de classe 125','Suzuki Digital Library','A','archive')
add('1955-suzuki-colleda-cox','Suzuki','Colleda COX','Japon',k,'La Colleda COX de 1955 fait évoluer la CO de 90 cm³ avec une cylindrée accrue, dans la classe commerciale 125. L’archive Suzuki donne précisément 123 cm³, un monocylindre quatre-temps à soupapes en tête et trois rapports. Cette évolution mécanique reste une variante distincte de la CO de 1954 et des Colleda deux-temps.',dict(displacement_cc=123,cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête',cooling='Air',gears=3,power_hp=4,power_kw=2.9,top_speed_kmh=75),dates=dict(production_start_year=1955))
c['models'][-1]['relationships']=[dict(type='variant_of',target_id='1954-suzuki-colleda-co',sources=[k],note='Évolution à cylindrée accrue décrite par Suzuki, distincte de la CO 90 de 1954.')]
c['models'][-1]['technical_notes']='125 est la classe nominale dans le texte Suzuki ; le tableau technique indique 123 cm³. Les données de la CO 90 ne sont pas recopiées sur cette version.'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1955-'+v['id'],vehicle_id=v['id'],year=1955,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1955',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('bsa1955','https://www.bsaownersclub.co.uk/bsa-1955-2','Gamme BSA 1955 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1955 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1955 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1955 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
annual(c['models'][2],['ya1-museum'],'Le Communication Plaza conserve la YA-1 de série de 1955. Cette attestation de série reste indépendante du prototype et du début de fabrication de 1954.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1955<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1955. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1955.json',c);write('data/research-1955.json',dict(id='historical-1955-v1',title='Inventaire annuel 1955',start=1955,end=1955,consulted_at='2026-12-21',references=refs))
print('1955:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
