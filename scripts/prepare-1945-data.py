#!/usr/bin/env python3
"""Build a bounded 1945 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-253-before-1945.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-20',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1945-2026-12-20',previous_source_id=old['id'],notes='Notice historique réévaluée pour1945 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1945,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1945',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-20'))
k=source('mp6','https://www.museopiaggio.it/en/models/1-vespa/2-vespa-sperimentale-mp6','MP6 — prototype construit présenté en septembre 1945','Museo Piaggio','A','museum')
add('1945-piaggio-mp6','Piaggio','MP6 — prototype de la Vespa','Italie',k,'Le musée Piaggio décrit le MP6 conçu par Corradino d’Ascanio et présenté à Enrico Piaggio en septembre 1945. Ce scooter expérimental construit précède la Vespa de série. La fiche ne transforme ni le brevet ni le lancement commercial de 1946 en date de fabrication du prototype.',dates=dict(prototype_year=1945))
c['models'][-1]['status']='prototype'
k=source('16m','https://www.jampot.com/h_hsingles.asp','AJS 16M — monocylindre de la reprise de production de 1945','AJS & Matchless Owners Club','B','archive')
add('1945-ajs-16m','AJS','16M — cadre rigide','Royaume-Uni',k,'Le club AJS et Matchless documente les monocylindres de la reprise de 1945, dont la 16M à cadre rigide. La 16M est une routière civile de l’ensemble AMC, apparentée à la Matchless G3L militaire. Les versions 16MS à suspension arrière et les variantes de compétition ne sont pas confondues avec cette première configuration.',dict(cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête'),maker='Associated Motor Cycles Ltd',dates=dict(production_start_year=1945))
k=source('16m-museum','https://nationalmotormuseum.org.uk/collections/vehicles/ajs-model-16m/','AJS 16M — introduction en 1945, exemplaire muséal de 1946','National Motor Museum, Beaulieu')
c['models'][-1]['sources'].append(k)
k=source('b31','https://bsamuseum.wordpress.com/1946-bsa-b31/','1945 BSA B31 — modèle ancien à cadre rigide','The BSA & Military Bicycle Museum','B','documented_private_collection')
add('1945-bsa-b31','BSA','B31 — première série à cadre rigide','Royaume-Uni',k,'La collection BSA & Military Bicycle Museum documente la fabrication en 1945 de la B31 XB31.1221, livrée et immatriculée en 1946. Cette routière de la reprise civile conserve un cadre arrière rigide et reçoit une fourche télescopique. Elle reste distincte des M20 militaires et des B31 à suspension arrière apparues ultérieurement ; les caractéristiques de ces dernières ne sont pas recopiées.',maker='Birmingham Small Arms Company',dates=dict(production_start_year=1945))
k=source('b31-history','https://www.moto-collection.org/moto-collection/fmd-moto-BSA-7102.htm','BSA B31 — présentation en août 1945, cadre rigide initial','François-Marie Dumas / Moto Collection','B','archive')
c['models'][-1]['sources'].append(k)
c['models'][-1]['date_sources']={'production_start_year':k}
k=source('u1945','https://smworld.us/motorcycles/harley-davidson-u/','Harley-Davidson U — exemplaire civil de 1945','Sheianov’s Motorworld')
add('1945-harley-u','Harley-Davidson','U — exemplaire civil de 1945','États-Unis',k,'Le musée Motorworld conserve une Harley-Davidson U civile de 1945, proposée cette année dans la teinte grise de la production civile autorisée. Cette famille est distincte des EL à soupapes en tête, des WLA/WLC et de la XA expérimentale. L’année documente l’exemplaire, sans fixer la première fabrication de la famille U ni transposer les équipements d’un autre modèle.')
for m in c['models']:m['specializations']=['experimental'] if m['id']=='1945-piaggio-mp6' else ['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1945-'+v['id'],vehicle_id=v['id'],year=1945,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1945',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-20'))
# Source-bound annual continuities; closed date ranges are handled below.
k=source('rovereto1945','https://www.raci-club.it/Pubblicazioni/Sfogliabili/RdM_3_2020.pdf','Motos militaires du musée de Rovereto — périodes M20 et 3HW jusqu’en 1945','Davide Zendri / Automotoclub Storico Italiano','B','archive')
for mid,period in [('1940-bsa-wm20','1939–1945'),('1942-triumph-3hw','1942–1945')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Le dossier de la collection de Rovereto documente la période '+period+', comprenant 1945. Attestation de continuité de famille, sans création d’un nouveau véhicule ni changement des caractéristiques antérieures.')
 c['attestations'][-1]['specializations']=['military']
k=source('wdre1945','https://remingtonreynolds.emuseum.com/objects/147014/1945-royal-enfield-wdre-flying-flea-motorcycle','Royal Enfield WD/RE — exemplaire de 1945','Reynolds-Alberta Museum')
annual(next(v for v in before['vehicles'] if v['id']=='1943-enfield-wdre'),[k],'Le musée Reynolds-Alberta inventorie une WD/RE Flying Flea de 1945. La famille déjà présente est réutilisée ; l’exemplaire de musée ne modifie pas les dates des essais de 1942 ou du début de production de 1943.')
c['attestations'][-1]['specializations']=['military']
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1945<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1945. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1945.json',c);write('data/research-1945.json',dict(id='historical-1945-v1',title='Inventaire annuel 1945',start=1945,end=1945,consulted_at='2026-12-20',references=refs))
print('1945:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
