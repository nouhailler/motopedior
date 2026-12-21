#!/usr/bin/env python3
"""Build a bounded 1951 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-277-before-1951.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1951-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1951 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1951,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1951',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('dream-e','https://global.honda/en/about/history-digest/75years-history/chapter1/section1/','Honda Dream E-Type — lancement en octobre 1951','Honda','A','archive')
add('1951-honda-dream-e','Honda','Dream E-Type — première série','Japon',k,'Honda documente le lancement de la Dream E-Type en octobre 1951 avec un moteur quatre-temps de 146 cm³. Elle succède à la Dream D deux-temps, sans se confondre avec les Dream E ultérieures de cylindrée supérieure. L’essai du col de Hakone en juillet précède la commercialisation et ne fixe pas à lui seul la date du tout premier prototype.',dict(displacement_cc=146,engine_type='Moteur quatre-temps'),dates=dict(production_start_year=1951))
k=source('dream-e-hakone','https://global.honda/en/heritage/episodes/1951dreametype.html','Dream E-Type — essai de Hakone en juillet 1951','Honda','A','archive')
c['models'][-1]['sources'].append(k)
k=source('r252','https://www.bmbikes.bmw-club.org.uk/specpages/R25-2.htm','BMW R25/2 — fabrication 1951–1953','Phil Hawksley / BMW Club UK','B','archive')
add('1951-bmw-r25-2','BMW','R 25/2','Allemagne',k,'Le BMW Club UK situe la fabrication de la R25/2 de 1951 à 1953. Son monocylindre de 247 cm³ est associé à quatre rapports. Cette évolution demeure distincte de la première R25 et de la R25/3, dont les équipements et les performances ne sont pas reportés sur cette fiche.',dict(displacement_cc=247,cylinders=1,engine_type='Monocylindre quatre-temps',gears=4),dates=dict(production_start_year=1951,production_end_year=1953))
k=source('r513','https://www.bmbikes.bmw-club.org.uk/specpages/R51-3.htm','BMW R51/3 — fabrication 1951–1954, évolutions annuelles distinguées','Phil Hawksley / BMW Club UK','B','archive')
add('1951-bmw-r51-3','BMW','R 51/3 — premières séries','Allemagne',k,'La fiche technique du BMW Club UK documente la R51/3 produite à partir de 1951, à moteur boxer de 494 cm³ et quatre rapports. Les freins et plusieurs équipements évoluent pendant la fabrication : les versions de 1952 à 1954 ne définissent pas la configuration initiale. La R51/2 précédente reste une famille distincte.',dict(displacement_cc=494,cylinders=2,engine_type='Bicylindre boxer quatre-temps',gears=4),dates=dict(production_start_year=1951,production_end_year=1954))
k=source('izh49','https://motomuseum.su/exposition','IZH-49 — exemplaire de 1951 dans l’exposition','Musée des motocyclettes d’Ijevsk, collection Kojouchkov','B','museum')
add('1951-izh49','IZH','49 — première série','URSS',k,'Le musée d’Ijevsk présente une IZH-49 de 1951. Son historique situe cette même année la relève de l’IZH-350 par l’IZH-49. Les deux familles restent distinctes ; les caractéristiques non établies par les notices retenues restent inconnues.',maker='Usine mécanique d’Ijevsk (Izhmash)')
k=source('izh49-history','https://motomuseum.su/page24296573.html','Histoire des motocyclettes d’Ijevsk — remplacement de l’IZH-350 en 1951','Musée des motocyclettes d’Ijevsk','B','museum')
c['models'][-1]['sources'].append(k)
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1951-'+v['id'],vehicle_id=v['id'],year=1951,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1951',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('bsa1951','https://www.bsaownersclub.co.uk/bsa-1951-2','Gamme BSA1951 — B31 et Bantam D1 standard et Spring Frame','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA1951 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA1951 comporte la D1 standard et la variante à suspension arrière. La famille existante est réutilisée sans recopier les équipements de cette variante.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1951<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1951. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1951.json',c);write('data/research-1951.json',dict(id='historical-1951-v1',title='Inventaire annuel 1951',start=1951,end=1951,consulted_at='2026-12-21',references=refs))
print('1951:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
