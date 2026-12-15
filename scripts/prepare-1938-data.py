#!/usr/bin/env python3
"""Build a bounded 1938 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-218-before-1938.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-15',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1938-2026-12-15',previous_source_id=old['id'],notes='Notice historique réévaluée pour1938 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1938,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1938',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-15'))
# Official production tables, with a separate prewar Speed Twin exemplar.
for number,index,cc,end in [(23,589,247,1940),(51,590,494,1940),(61,591,None,1941),(66,592,597,1941),(71,593,746,1941)]:
 k=source('r'+str(number),f'https://www.bmwgroup-classic.com/en/models/bmw-motorcycle-classics/product-description-page.md-{index}-1.bmw-r-{number}.html',f'BMW R{number} — fabrication 1938–{end}','BMW Group Classic','A','museum')
 notes={23:'La R23 monocylindre succède à la R20 et sa fabrication est documentée de 1938 à 1940. Elle reprend un cadre rigide de petite cylindrée. Elle reste distincte de la R24 apparue après la guerre.',51:'BMW documente la R51 de 1938 à 1940. Ce boxer sportif de 494 cm³ reprend le moteur à deux arbres à cames de la R5 et adopte une suspension arrière coulissante. La R51/2 d’après-guerre reste une famille distincte.',61:'La R61 remplace la R6 dans la gamme BMW de 1938 à 1941. Ce boxer à soupapes latérales associe une vocation routière à la nouvelle suspension arrière coulissante. La valeur nominale 600 cm³ ne fixe pas ici une cylindrée précise vérifiée.',66:'BMW documente la fabrication de la R66 de 1938 à 1941. Ce boxer de 597 cm³ occupe le sommet sportif de la gamme d’avant-guerre et reçoit la suspension arrière coulissante. Elle ne se confond pas avec la R61 à soupapes latérales.',71:'La R71 est produite par BMW de 1938 à 1941. Son boxer à soupapes latérales de 746 cm³ et sa suspension arrière coulissante répondent à un usage routier, avec attelage possible. Les dérivés soviétiques et les répliques ultérieures ne sont pas assimilés à une BMW originale.'}
 tech=dict(cylinders=1 if number==23 else 2,engine_type='Monocylindre' if number==23 else 'Bicylindre boxer')
 if cc is not None:tech['displacement_cc']=cc
 add('1938-bmw-r'+str(number),'BMW','R '+str(number),'Allemagne',k,notes[number],tech,dates=dict(production_start_year=1938,production_end_year=end))
k=source('speedtwin','https://nationalmcmuseum.org/2023/06/09/1938-triumph-speed-twin/','1938 Triumph Speed Twin — exemplaire et caractéristiques','National Motorcycle Museum')
add('1938-triumph-speed-twin','Triumph','Speed Twin 5T — série d’avant-guerre','Royaume-Uni',k,'Le National Motorcycle Museum documente une Speed Twin de 1938, conçue sous la direction d’Edward Turner. Son bicylindre parallèle à quatre temps inaugure une famille majeure de Triumph. La présentation en 1937 et les évolutions d’après-guerre restent distinctes de cet exemplaire, qui conserve une fourche à parallélogramme.',dict(displacement_cc=497,cylinders=2,engine_type='Bicylindre parallèle à quatre temps',gears=4))
k=source('speedtwin-presentation','https://nationalmcmuseum.org/2021/11/12/1939-triumph-t100-tiger/','Triumph Speed Twin — présentation en 1937 comme modèle 1938','National Motorcycle Museum')
c['models'][-1]['sources'].append(k)
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1938-'+v['id'],vehicle_id=v['id'],year=1938,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1938',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-15'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1938<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1938. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1938.json',c);write('data/research-1938.json',dict(id='historical-1938-v1',title='Inventaire annuel 1938',start=1938,end=1938,consulted_at='2026-12-15',references=refs))
print('1938:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
