#!/usr/bin/env python3
"""Build a bounded 1954 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-289-before-1954.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1954-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1954 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1954,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1954',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('juno-k','https://global.honda/en/heritage/episodes/1953manttrace-declaration.html','Honda Juno K-Type — lancement en janvier 1954','Honda','A','archive')
add('1954-honda-juno-k','Honda','Juno K-Type','Japon',k,'Honda situe le lancement du Juno K-Type en janvier 1954. Ce scooter expérimente notamment une carrosserie en plastique renforcé et un équipement de protection important. Il reste distinct des KA, KB et des Juno M ultérieurs ; leurs cylindrées et mécaniques ne sont pas reportées sur cette fiche.',dates=dict(production_start_year=1954))
k=source('colleda-co','https://www.globalsuzuki.com/motorcycle/smgs/digital-archive/2_bike/ss2_010.php','Suzuki Colleda CO 1954 — moteur 90 cm³ quatre-temps, COX 1955 distincte','Suzuki Digital Library','A','archive')
add('1954-suzuki-colleda-co','Suzuki','Colleda CO — CO-L','Japon',k,'L’archive Suzuki documente la Colleda CO de 1954 à moteur quatre-temps de 90 cm³ et trois rapports. La version CO-L utilise un cadre en tôle emboutie ; une CO-K à cadre tubulaire est également décrite. La COX de 1955 et les Colleda deux-temps ultérieures ne sont pas assimilées à cette machine.',dict(displacement_cc=90,cylinders=1,engine_type='Monocylindre quatre-temps',gears=3),dates=dict(production_start_year=1954))
k=source('tiger-cub','https://www.nationalmotorcyclemuseum.co.uk/product/triumph-1954-sales-brochure-tiger-cub-and-terrier-models-only/','Catalogue Triumph 1954 — Tiger Cub 199 cm³ et Terrier 149 cm³','National Motorcycle Museum / archives Bruce Main-Smith','B','archive')
add('1954-triumph-tiger-cub','Triumph','T20 Tiger Cub — premières séries','Royaume-Uni',k,'Le catalogue Triumph de 1954 conservé dans les archives Bruce Main-Smith du National Motorcycle Museum recense la Tiger Cub à soupapes en tête de 199 cm³. Elle reste distincte de la Terrier 149 et des Cub tout-terrain ou de compétition ultérieures. Sa présence dans la gamme 1954 ne date pas à elle seule le tout premier prototype.',dict(displacement_cc=199,engine_type='Moteur quatre-temps à soupapes en tête'))
k=source('tiger-cub-versions','https://www.tigercubandterrier.com/195455.html','Tiger Cub T20 — description des versions 1954/1955','Archives spécialisées Tiger Cub and Terrier','B','archive')
c['models'][-1]['sources'].append(k);c['models'][-1]['technical']['cylinders']=1;c['models'][-1]['technical_sources']={'cylinders':k}
k=source('zigolo','https://www.lombardiabeniculturali.it/scienza-tecnologia/schede/ST120-00251/','Moto Guzzi Zigolo 98 — exemplaire daté vers 1954','Lombardia Beni Culturali / Museo Nazionale della Scienza e della Tecnologia','A','museum')
add('1954-moto-guzzi-zigolo98','Moto Guzzi','Zigolo 98','Italie',k,'La notice patrimoniale lombarde décrit une Zigolo 98 datée vers 1954, avec monocylindre horizontal deux-temps et boîte à trois rapports. Elle situe la présentation du modèle en 1953. La datation approximative de cet exemplaire n’est pas transformée en année certaine de première production ; les Zigolo 110 et variantes sportives restent distinctes.',dict(displacement_cc=98,cylinders=1,engine_type='Monocylindre horizontal deux-temps',gears=3))
c['models'][-1]['construction']['precision']='approximate';c['models'][-1]['presentation_year']=1953
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1954-'+v['id'],vehicle_id=v['id'],year=1954,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1954',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
k=source('bsa1954','https://www.bsaownersclub.co.uk/bsa-1954-2','Gamme BSA 1954 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1954 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1954 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la nouvelle D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1954 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1954<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1954. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1954.json',c);write('data/research-1954.json',dict(id='historical-1954-v1',title='Inventaire annuel 1954',start=1954,end=1954,consulted_at='2026-12-21',references=refs))
print('1954:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
