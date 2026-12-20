#!/usr/bin/env python3
"""Build a bounded 1943 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-246-before-1943.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-19',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1943-2026-12-19',previous_source_id=old['id'],notes='Notice historique réévaluée pour1943 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1943,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1943',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-19'))
k=source('flea-production','https://www.military-history.org/back-to-the-drawing-board/back-to-the-drawing-board-the-royal-enfield-flying-flea.htm','Flying Flea — début de production WD/RE en 1943','Military History Matters','B','archive')
add('1943-enfield-wdre','Royal Enfield','WD/RE — Flying Flea','Royaume-Uni',k,'La revue Military History Matters situe le début de production de la WD/RE en 1943, après les essais militaires de 1942. Cette légère machine aéroportée se distingue de la Royal Baby civile et du Welbike d’Excelsior. Les essais antérieurs ne sont pas présentés comme la première livraison de série ; les modèles électriques contemporains ne sont pas associés à cette fiche.',dates=dict(production_start_year=1943))
k=source('flea-museum','https://paradata.org.uk/content/4663916','Royal Enfield WD/RE — essais de 1942 et commandes du début 1943','Airborne Assault Museum / ParaData')
c['models'][-1]['sources'].append(k)
k=source('haas1943','https://haasmotomuseum.com/list-of-bikes/','Inventaire Haas — Norton 16H et Zündapp KS750 de 1943','Haas Moto Museum')
add('1943-norton-16h-wd','Norton','16H — version militaire','Royaume-Uni',k,'L’inventaire du Haas Moto Museum recense une Norton 16H de 1943, de 500 cm³. Cette fiche représente la version militaire routière, distincte de la 16H Works Race de Jimmy Shaw au TT 1921. Les commandes annuelles du War Office sont documentées par le National Army Museum, dont l’exemplaire de 1938 n’est pas redaté en 1943.',dict(displacement_cc=500))
k=source('norton-army','https://collection.nam.ac.uk/detail.php?acc=2001-07-1160-1','Norton 16H militaire — commandes du War Office de 1936 à 1945','National Army Museum')
c['models'][-1]['sources'].append(k)
c['models'][-1]['technical']['cylinders']=1
c['models'][-1]['technical_sources']={'cylinders':k}
k=source('rt125-1','https://www.zschopau.de/sites/default/files/downloads/2022-04/Zschopau_April_2022%20internet.pdf','Objet du mois : DKW RT125-1 WH, fabriquée en 1943 et 1944 — Stadtkurier avril 2022','Museum Schloss Wildeck / Ville de Zschopau','B','archive')
add('1943-dkw-rt125-1','DKW','RT 125-1 WH — série militaire','Allemagne',k,'Le musée Schloss Wildeck documente la fabrication de la RT125-1 WH en 1943 et 1944 pour les forces armées allemandes. Il relève notamment son carter en fonte et sa béquille latérale. Cette version militaire reste distincte de la RT125 civile de 1940–1941 et des RT125/1 d’après-guerre ; les caractéristiques de ces dernières ne sont pas transposées.',dates=dict(production_start_year=1943,production_end_year=1944))
k=source('rovereto','https://www.raci-club.it/Pubblicazioni/Sfogliabili/RdM_3_2020.pdf','Les motos militaires du musée de Rovereto — Gilera Marte 1941–1943, revue ASI août 2020','Davide Zendri / Automotoclub Storico Italiano','B','archive')
add('1943-gilera-marte','Gilera','Marte — attelage militaire','Italie',k,'L’article consacré à la collection du musée de la Guerre de Rovereto donne la période 1941–1943 pour la Gilera Marte. Cet attelage militaire est ajouté au millésime 1943 sur la base de cette période, sans prétendre dater le premier exemplaire. Les versions solo ultérieures et les accessoires d’un autre exemplaire ne définissent pas toute la configuration militaire d’origine.',dates=dict(production_start_year=1941,production_end_year=1943))
k=source('marte-annali','https://museodellaguerra.it/wp-content/uploads/2022/02/11.-Davide-Zendri_La-collezione-di-motocicli-militari-del-Museo-Storico-Italiano_MSIG.pdf','Gilera Marte — début de production en 1941 et versions civiles après-guerre, Annali 27/2019 p. 309–310','Museo Storico Italiano della Guerra / Davide Zendri')
c['models'][-1]['sources'].append(k)
c['models'][-1]['date_sources']={'production_start_year':k}
c['models'][-1]['technical_notes']='La période 1941–1943 borne ici la version militaire décrite par le tableau ASI ; elle ne borne pas les assemblages civils d’après-guerre. La notice Annali décrit un exemplaire privé de son side-car : ses accessoires ne définissent pas toute la série.'
for m in c['models']:m['specializations']=['military']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1943-'+v['id'],vehicle_id=v['id'],year=1943,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1943',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-19'))
# Direct museum specimen and bounded periods for existing families, without rewriting them.
annual(next(v for v in before['vehicles'] if v['id']=='1941-zundapp-ks750'),['haas1943'],'Le Haas Moto Museum inventorie une KS750 de 1943 avec un side-car Steib BW43. Continuité de la famille existante ; les accessoires ne sont pas attribués aux premières séries de 1941.')
c['attestations'][-1]['specializations']=['military']
for mid,note in [('1942-triumph-3hw','La collection de Rovereto situe la famille 3HW en 1942–1945, période comprenant 1943. Aucun exemplaire supplémentaire ni équipement de 1944 n’est inventé.'),('1940-bsa-wm20','L’article sur la collection de Rovereto documente la période 1939–1945 pour la M20 militaire. Attestation de continuité en 1943, sans redater la fiche antérieure.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),['rovereto'],note)
 c['attestations'][-1]['specializations']=['military']
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1943<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1943. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1943.json',c);write('data/research-1943.json',dict(id='historical-1943-v1',title='Inventaire annuel 1943',start=1943,end=1943,consulted_at='2026-12-19',references=refs))
print('1943:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
