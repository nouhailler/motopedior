#!/usr/bin/env python3
"""Build a bounded 1940 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-230-before-1940.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-15',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1940-2026-12-15',previous_source_id=old['id'],notes='Notice historique réévaluée pour1940 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1940,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1940',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-15'))
k=source('wla','https://nationalmcmuseum.org/2016/11/11/1942-harley-davidson-wla-the-liberator/','WLA — premières fabrications limitées en 1940','National Motorcycle Museum')
add('1940-harley-wla','Harley-Davidson','WLA — premières séries militaires','États-Unis',k,'Le musée documente le début des fabrications limitées de WLA pour l’armée américaine en 1940, après les essais du prototype de 1939. Cette famille à bicylindre en V à soupapes latérales reste distincte de la WLC canadienne. Les équipements et numéros portant le préfixe 42 ne sont pas assimilés à une configuration exacte de 1940.',dict(cylinders=2,engine_type='Bicylindre en V à soupapes latérales'),dates=dict(prototype_year=1939,production_start_year=1940))
c['models'][-1]['status']='limited_production'
k=source('m20','https://nationalmcmuseum.org/2018/05/25/1941-bsa-w-m20/','BSA W-M20 — production et reprise de fabrication en 1940','National Motorcycle Museum')
add('1940-bsa-wm20','BSA','W-M20 — série militaire','Royaume-Uni',k,'La notice du musée décrit la production de la M20 et sa reprise rapide après le bombardement de l’usine en novembre 1940. La W-M20 militaire emploie un monocylindre à soupapes latérales. Les caractéristiques de l’exemplaire muséal de 1941 ne sont pas recopiées comme spécification exacte du millésime 1940.',dict(cylinders=1,engine_type='Monocylindre quatre-temps à soupapes latérales'),maker='Birmingham Small Arms Company')
k=source('wdc','https://remingtonreynolds.emuseum.com/objects/147004/1941-royal-enfield-wdco','Royal Enfield WD/C — fabrication à partir de 1940, distincte de la WD/CO','Reynolds-Alberta Museum')
add('1940-royal-enfield-wdc','Royal Enfield','WD/C','Royaume-Uni',k,'Le Reynolds-Alberta Museum situe la WD/C à soupapes latérales au début de la production militaire de 1940. Cette famille est distincte de la WD/CO à soupapes en tête illustrée dans la même notice. La commande australienne de 1940 complète la documentation, sans fixer à elle seule la date du premier exemplaire.',dict(cylinders=1,engine_type='Monocylindre à soupapes latérales'))
k=source('wdc-awm','https://collection.awm.gov.au/C195708','WD/C — commande australienne de 1940 et exemplaire photographié en 1941','Australian War Memorial','A','archive')
c['models'][-1]['sources'].append(k)
k=source('g3','https://www.nationalmotorcyclemuseum.co.uk/bike-of-the-month-the-matchless-g3/','Matchless G3 militaire de 1940 — collection John Moore','National Motorcycle Museum (Royaume-Uni)')
add('1940-matchless-g3wo','Matchless','G3/WO — fourche à parallélogramme','Royaume-Uni',k,'Le musée britannique conserve une G3 militaire de 1940 donnée par John Moore. Elle possède une fourche à parallélogramme et un monocylindre à soupapes en tête. La G3L ultérieure à fourche télescopique reste distincte ; le camouflage maltais de l’exemplaire du musée ne caractérise pas toute la production.',dict(cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête'),maker='Matchless Motorcycles (Colliers) Limited')
k=source('wng','https://rmsothebys.com/auctions/mm12/lots/r1015-1940-ariel-wng/','Ariel W/NG de 1940 — collection National Military History Center','RM Sotheby’s / National Military History Center','B','documented_private_collection')
add('1940-ariel-wng','Ariel','W/NG','Royaume-Uni',k,'La collection du National Military History Center documente une Ariel W/NG construite en 1940. Son monocylindre de 348 cm³ à soupapes en tête entraîne une boîte à quatre rapports. L’adaptation militaire se distingue de la NG civile et de la Red Hunter ; les finitions restaurées ne prouvent pas la configuration d’origine.',dict(displacement_cc=348,cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête',gears=4),maker='Ariel Motors Ltd')
k=source('alce','https://www.museosicilia1943.it/site/moto-guzzi-alce-italia-1936/','Moto Guzzi Alce — exemplaire italien de 1940','Museo Sicilia 1943')
add('1940-moto-guzzi-alce','Moto Guzzi','Alce','Italie',k,'Le musée Sicilia 1943 identifie une Alce de 1940 utilisée par l’armée italienne. Ce monocylindre à quatre temps appartient à une famille antérieure à 1940. Il ne se confond pas avec le tricycle TriAlce ni avec la Superalce d’après-guerre ; la livrée Afrique décrite est celle de l’exemplaire conservé.',dict(cylinders=1,engine_type='Monocylindre quatre-temps'))
for m in c['models']:m['specializations']=['military']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1940-'+v['id'],vehicle_id=v['id'],year=1940,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1940',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-15'))
# Keep the dated1939 prototype distinct from the limited1940 series.
c['attestations'].append(dict(id='construction-1940-1940-harley-wla',vehicle_id='1940-harley-wla',year=1940,sources=['wla'],historical_status='limited_production',specializations=['military'],note='Production limitée documentée en 1940, distincte du premier prototype de 1939.'))
# Explicit examples in the museum collection; no duplicate EL millésime.
k=source('el1940','https://nationalmcmuseum.org/2019/07/19/dan-auerbachs-unique-old-harley-davidson-knuckleheads/','Harley-Davidson EL — exemplaires de 1940','National Motorcycle Museum')
annual(next(v for v in before['vehicles'] if v['id']=='1936-harley-el'),[k],'Le musée identifie des EL de 1940 dans la collection Dan Auerbach. La fiche EL existante est réutilisée sans transposer les accessoires de ces exemplaires.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1940<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1940. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1940.json',c);write('data/research-1940.json',dict(id='historical-1940-v1',title='Inventaire annuel 1940',start=1940,end=1940,consulted_at='2026-12-15',references=refs))
print('1940:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
