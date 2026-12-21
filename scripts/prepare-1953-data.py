#!/usr/bin/env python3
"""Build a bounded 1953 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-285-before-1953.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1953-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1953 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1953,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1953',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('r253','https://bmbikes.bmw-club.org.uk/specpages/R25-3.htm','BMW R25/3 — fabrication1953–1956','Phil Hawksley / BMW Club UK','B','archive')
add('1953-bmw-r25-3','BMW','R 25/3','Allemagne',k,'Le BMW Club UK documente la R25/3 produite de 1953 à 1956, avec un monocylindre de 247 cm³ et quatre rapports. Cette évolution reste distincte des R25 et R25/2 précédentes. Les spécifications et performances d’une génération ne sont pas attribuées à l’autre.',dict(displacement_cc=247,cylinders=1,engine_type='Monocylindre quatre-temps',gears=4),dates=dict(production_start_year=1953,production_end_year=1956))
k=source('vespa-u','https://www.museopiaggio.it/en/models/1-vespa/6-125-u','Vespa125 U — lancement du modèle utilitaire en1953','Museo Piaggio','A','museum')
add('1953-piaggio-vespa125u','Piaggio','Vespa 125 U — Utilitaria','Italie',k,'Le musée Piaggio situe en 1953 le lancement de la Vespa125 U, modèle économique destiné à concurrencer la Lambretta. La décision de développer une Vespa utilitaire en 1952 n’est pas assimilée à une construction de série cette année-là. La U reste distincte des Allstate d’exportation et des autres Vespa125.',dict(displacement_cc=125),dates=dict(production_start_year=1953))
k=source('ducati98sport','https://www.museovehiculosguadalest.com/en/list-of-vehicles/','Ducati98 Sport — période1953–1959 dans l’inventaire du musée','Museo Vehículos Antiguos de Guadalest','B','museum')
add('1953-ducati98sport','Ducati','98 Sport','Italie',k,'L’inventaire du musée de Guadalest documente la Ducati98 Sport pour la période 1953–1959. Elle reste distincte des 98T, 98TL et Super Sport. Cette désignation ne permet pas de reporter les équipements d’un exemplaire tardif sur les premières machines.',dict(displacement_cc=98),dates=dict(production_start_year=1953))
k=source('dkw-rt175','https://www.moto-collection.org/moto-collection/fmd-moto-DKW-10294.htm','Généalogie DKW — RT175 présentée en1953, versions S et VS ultérieures','François-Marie Dumas / Moto Collection','B','archive')
add('1953-dkw-rt175','DKW','RT 175 — première série','Allemagne',k,'L’étude de Moto Collection distingue la RT175 présentée en 1953 des RT175 S de 1955 et VS de 1956. Cette première famille possède une suspension arrière coulissante ; les parties-cycle oscillantes ultérieures ne définissent pas sa configuration. Les données techniques détaillées de la VS ne sont pas recopiées ici.')
k=source('dkw-praxis1953','https://www.greiner-oldtimerteile.de/out/media/MotorradAusstellung_S._1-25.pdf','DKW Praxis, octobre1953 — nouvelle RT175 exposée à Francfort','Auto Union / DKW, fac-similé diffusé par Greiner','B','archive')
c['models'][-1]['sources'].append(k)
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1953-'+v['id'],vehicle_id=v['id'],year=1953,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1953',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('bsa1953','https://www.bsaownersclub.co.uk/bsa-1953-2','Gamme BSA1953 — B31 et Bantam D1 standard et Spring Frame','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA1953 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA1953 comporte la D1 standard et la variante à suspension arrière. La famille existante est réutilisée sans recopier les équipements de cette variante.'),('1950-bsa-a10-golden-flash','La gamme BSA1953 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
k=source('max-series','https://www.nsu24.de/download/1953%20NSU%20Max%20wienochnie.pdf','NSU Max — début de production de série au début de1953','Archives NSU reproduites par NSU24','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1952-nsu-max'),[k],'La brochure distingue la présérie de septembre1952 de la production de série début1953. La fiche de1952 reste intacte ; cette attestation1953 porte le statut de production commerciale, sans recopier de caractéristiques.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1953<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1953. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1953.json',c);write('data/research-1953.json',dict(id='historical-1953-v1',title='Inventaire annuel 1953',start=1953,end=1953,consulted_at='2026-12-21',references=refs))
print('1953:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
