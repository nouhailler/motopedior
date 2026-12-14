#!/usr/bin/env python3
"""Build a bounded 1936 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-207-before-1936.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-14',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1936-2026-12-14',previous_source_id=old['id'],notes='Notice historique réévaluée pour1936 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1936,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1936',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-14'))
key=source('r3','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-584-1.bmw-r-3.html','BMW R3 — fabrication en 1936','BMW Group Classic','A','museum')
add('1936-bmw-r3','BMW','R 3','Allemagne',key,'BMW documente la fabrication de la R3 uniquement en 1936. Ce monocylindre de 305 cm³ complète les R2 et R4 sans constituer un simple millésime de ces modèles. La date précise du premier exemplaire reste inconnue.',dict(displacement_cc=305,cylinders=1,power_hp=11),dates=dict(production_start_year=1936,production_end_year=1936))
key=source('r5','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-585-1.bmw-r-5.html','BMW R5 — fabrication 1936–1937','BMW Group Classic','A','museum')
add('1936-bmw-r5','BMW','R 5','Allemagne',key,'La fiche BMW situe la fabrication de la R5 de 1936 à 1937. Ce nouveau modèle sportif possède un moteur boxer de 494 cm³ et reste distinct de la R17 de plus forte cylindrée. Les transformations et réinterprétations contemporaines ne sont pas assimilées au modèle historique.',dict(displacement_cc=494,cylinders=2,power_hp=24,engine_type='Bicylindre boxer à quatre temps'),dates=dict(production_start_year=1936,production_end_year=1937))
key=source('el','https://nationalmcmuseum.org/2020/08/07/1936-harley-davidson-el-knucklehead/','Harley-Davidson EL Knucklehead — exemplaire de 1936','National Motorcycle Museum')
add('1936-harley-el','Harley-Davidson','EL — Knucklehead','États-Unis',key,'La notice du musée décrit une EL construite en 1936, première année de ce bicylindre de série à soupapes en tête. Les modifications de détail intervenues durant ce millésime sont conservées au sein de la même famille. La fiche reste distincte des Harley V à soupapes latérales déjà enregistrées.',dict(cylinders=2,engine_type='Bicylindre en V à quatre temps, soupapes en tête'))
key=source('tiger80','https://www.bmct.org/the-collection','Triumph Tiger 80 — exemplaire de 1936 au musée de Coventry','British Motorcycle Charitable Trust')
add('1936-triumph-tiger80','Triumph','Tiger 80','Royaume-Uni',key,'Le BMCT documente sa Tiger80 de 1936, exposée au Coventry Transport Museum. Cette première version conserve un cadre à double tube descendant. La Tiger80 monocylindre de 350 cm³ ne se confond pas avec la Tiger100 bicylindre ultérieure.',dict(displacement_cc=350,cylinders=1,engine_type='Quatre-temps à soupapes en tête'))
key=source('y13','https://nationalmcmuseum.org/2022/09/09/1936-bsa-13-v-twin/','BSA Y13 V-Twin — exemplaire de 1936','National Motorcycle Museum')
add('1936-bsa-y13','BSA','Y13','Royaume-Uni',key,'Le musée documente une Y13 de 1936 et sa fabrication jusqu’en 1938. Ce bicylindre de 748 cm³ à soupapes en tête est distinct du ModelJ de 499 cm³ et des gros modèles à soupapes latérales. L’usage possible avec side-car ne crée pas une fiche supplémentaire.',dict(displacement_cc=748,cylinders=2,engine_type='Bicylindre en V à quatre temps, soupapes en tête',gears=4),maker='Birmingham Small Arms Company',dates=dict(production_start_year=1936,production_end_year=1938))
key=source('201zd','https://demomu.de/project/1936-nsu-201-zd-pony/','NSU 201 ZD Pony — exemplaire de 1936','Deutsches Motorrad Museum Neckarsulm')
add('1936-nsu-201zd','NSU','201 ZD Pony','Allemagne',key,'Le musée de Neckarsulm identifie une 201ZD Pony de 1936. Son monocylindre deux-temps de 198 cm³ entraîne une boîte à quatre rapports. La date de cet exemplaire ne fixe pas ici la première construction de la famille ; la fiche ne se confond pas avec les NSU à quatre temps déjà présentes.',dict(displacement_cc=198,cylinders=1,engine_type='Deux-temps',power_hp=7,gears=4))
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1936-'+v['id'],vehicle_id=v['id'],year=1936,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1936',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-14'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1936<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1936. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1936.json',c);write('data/research-1936.json',dict(id='historical-1936-v1',title='Inventaire annuel 1936',start=1936,end=1936,consulted_at='2026-12-14',references=refs))
print('1936:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
