#!/usr/bin/env python3
"""Build a bounded 1939 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-224-before-1939.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-15',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1939-2026-12-15',previous_source_id=old['id'],notes='Notice historique réévaluée pour1939 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1939,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1939',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-15'))
k=source('tiger100','https://nationalmcmuseum.org/2021/11/12/1939-triumph-t100-tiger/','Triumph Tiger100 — exemplaire de1939','National Motorcycle Museum')
add('1939-triumph-tiger100','Triumph','Tiger 100 — série d’avant-guerre','Royaume-Uni',k,'Le musée documente une Tiger100 de 1939, version sportive à bicylindre parallèle de 497 cm³. Elle complète la Speed Twin et conserve une fourche à parallélogramme. Les modèles d’après-guerre à fourche télescopique restent distincts de cette fiche.',dict(displacement_cc=497,cylinders=2,engine_type='Bicylindre parallèle à quatre temps',gears=4))
k=source('junior-scout','https://nationalmcmuseum.org/2021/08/06/1939-indian-junior-scout/','Indian Junior Scout — exemplaire original de1939','National Motorcycle Museum')
add('1939-indian-junior-scout','Indian','Junior Scout','États-Unis',k,'Le musée présente une Junior Scout de 1939 non restaurée, issue de la collection John et Jill Parham. Cette petite Indian à bicylindre en V de 493 cm³ est distincte de la Sport Scout et de la 101. Le nom Junior Scout apparaît en 1938 après la Scout Pony ; les garde-boue enveloppants ultérieurs ne sont pas attribués à cet exemplaire.',dict(displacement_cc=493,cylinders=2,engine_type='Bicylindre en V à soupapes latérales',gears=3))
k=source('redhunter','https://nationalmcmuseum.org/2018/04/13/1939-ariel-250-red-hunter/','Ariel 250 Red Hunter — exemplaire de1939','National Motorcycle Museum')
add('1939-ariel-red-hunter250','Ariel','Red Hunter 250','Royaume-Uni',k,'Le musée documente une Red Hunter 250 de 1939, monocylindre sportif à soupapes en tête. Son moteur de 248 cm³ entraîne une boîte Burman à quatre rapports. Cette fiche reste distincte des Red Hunter 350 et 500, ainsi que des versions d’après-guerre à fourche télescopique.',dict(displacement_cc=248,cylinders=1,engine_type='Monocylindre à quatre temps et soupapes en tête',gears=4),maker='Ariel Motors Ltd')
k=source('sunbeam','https://www.bmct.org/the-collection','Sunbeam B24S de1939 — collection BMCT','British Motorcycle Charitable Trust')
add('1939-sunbeam-b24s','Sunbeam','B24S — 350 Sports','Royaume-Uni',k,'Le BMCT conserve une Sunbeam B24 Sports de 1939, exposée au Grampian Transport Museum. Cette 350 à soupapes en tête appartient à la période Associated Motor Cycles, après la reprise de la marque en 1937. Elle ne se confond pas avec les anciennes Sunbeam de John Marston ni avec les S7 et S8 d’après-guerre.',dict(displacement_cc=350,cylinders=1,engine_type='Monocylindre à soupapes en tête'),maker='Associated Motor Cycles Ltd')
k=source('dkw','https://www.motomuseum-hostalek.cz/index.php?art=1&grhead=2&id_art=730&id_group=8&nav=01&t=_art_print&t_source=_art_sel_alphabet','DKW NZ350 — fabrication1938–1943 et améliorations1939','Jihočeské motocyklové museum','B','archive')
add('1939-dkw-nz350','DKW','NZ 350 — série initiale','Allemagne',k,'Le musée de České Budějovice décrit la NZ350 produite à partir de 1938 et documente les améliorations de 1939. Ce monocylindre deux-temps dispose d’une boîte à quatre rapports en bloc avec le moteur. La série initiale est distinguée ici de la NZ350-1 militaire tardive, sans transposer les caractéristiques de cette dernière.',dict(cylinders=1,engine_type='Monocylindre deux-temps',gears=4))
k=source('vincent','https://images1.bonhams.com/original?src=Images%2Flive%2F2016-03%2F29%2FS-23600-0-2.pdf#page=88','Vincent-HRD Rapide Series-A1939 — lot313, DV1699/V1060, p.86','Bonhams — The Spring Stafford Sale2016','B','documented_private_collection')
add('1939-vincent-rapide-a','Vincent','Rapide — Series A','Royaume-Uni',k,'Le catalogue Bonhams identifie une Vincent-HRD Rapide Series A de 1939 par ses numéros de cadre et de moteur. Son bicylindre en V de 998 cm³ reste distinct des Rapide B et C d’après-guerre et de la Black Shadow. L’année de cet exemplaire ne fixe ni le premier prototype ni le début exact de la série.',dict(displacement_cc=998,cylinders=2,engine_type='Bicylindre en V à quatre temps',gears=4))
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1939-'+v['id'],vehicle_id=v['id'],year=1939,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1939',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-15'))
# Physical museum examples and the documented1939 demonstration, without creating another model.
for mid,k,url,title,org,note in [
 ('1936-harley-el','continued-el','https://nationalmcmuseum.org/featured-bikes/bike-feature-1939-harley-davidson-el-piston-splitter/','Harley EL Piston Splitter — exemplaire1939','National Motorcycle Museum','Le musée documente physiquement une EL de1939. La famille EL existante est réutilisée ; les accessoires et caractéristiques de cet exemplaire ne remplacent pas les données de1936.'),
 ('1938-triumph-speed-twin','tiger100','https://nationalmcmuseum.org/2021/11/12/1939-triumph-t100-tiger/','Speed Twin — démonstration routière de1939','National Motorcycle Museum','La notice du musée documente la participation d’une Speed Twin à la démonstration routière et à Brooklands avec la nouvelle Tiger100 en1939. Attestation annuelle distincte, sans nouvelle fiche ni recopie de caractéristiques.')]:
 if k not in c['sources']:source(k,url,title,org)
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1939<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1939. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1939.json',c);write('data/research-1939.json',dict(id='historical-1939-v1',title='Inventaire annuel 1939',start=1939,end=1939,consulted_at='2026-12-15',references=refs))
print('1939:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
