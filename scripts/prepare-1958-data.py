#!/usr/bin/env python3
"""Build a bounded 1958 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-308-before-1958.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-22',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1958-2026-12-22',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1958 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1958,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1958',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-22'))
k=source('cub-release','https://global.honda/en/newsroom/news/2017/c171019aeng.html','Honda — production et vente de la première Super Cub C100 en août 1958','Honda','A','archive')
add('1958-honda-supercub-c100','Honda','Super Cub C100 — première génération','Japon',k,'La première Super Cub C100 est fabriquée et commercialisée au Japon en août 1958. Son monocylindre quatre-temps de 49 cm³, son cadre ouvert et ses grands protège-jambes répondent à un usage quotidien. Elle reste distincte des Cub F auxiliaires, des C50 à arbre à cames en tête et des Super Cub modernes.',dict(displacement_cc=49,cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête',cooling='Air'),dates=dict(production_start_year=1958,commercialization_year=1958))
k=source('cub-model','https://global.honda/jp/Cub/models/1958_super-cub-c100/','Honda — Super Cub C100 de 1958, moteur OHV et boîte trois rapports','Honda','A','archive')
m=c['models'][-1];m['sources'].append(k);m['technical'].update(gears=3,transmission='Boîte trois rapports et embrayage centrifuge automatique');m['technical_sources']={f:k for f in ['engine_type','cooling','gears','transmission']}
m['technical_notes']='Spécifications limitées à la C100 OHV initiale. Les équipements, cylindrées et l’injection des Super Cub plus récentes ne sont pas transférés sur cette première génération. La production au Japon en 1958 reste distincte des premières exportations américaines en 1959.'
k=source('leader-museum','https://collection.sciencemuseumgroup.org.uk/objects/co25262/ariel-leader-motorcycle','Science Museum Group — Ariel Leader, début de fabrication en juillet 1958','Science Museum Group','A','museum')
add('1958-ariel-leader','Ariel','Leader','Royaume-Uni',k,'L’Ariel Leader entre en fabrication en juillet 1958, selon l’historique du Science Museum Group. Dessinée par Val Page, elle abrite son bicylindre deux-temps sous une carrosserie enveloppante et privilégie la protection contre les intempéries. L’Arrow à moteur découvert et les équipements des exemplaires plus tardifs ne lui sont pas automatiquement attribués.',dates=dict(production_start_year=1958))
k=source('leader-specs','https://www.hagerty.com/valuation-tools/ariel/leader/1958/1958-ariel-leader','Hagerty — Ariel Leader 1958, bicylindre 247 cm³ et boîte quatre rapports','Hagerty','B','secondary')
m=c['models'][-1];m['sources'].append(k);m['technical']=dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre deux-temps',gears=4);m['technical_sources']={f:k for f in m['technical']}
m['technical_notes']='Le début de série est daté par l’historique muséal, dont l’objet conservé est de 1963. Ses dimensions et sa masse ne sont pas utilisées pour 1958. Les caractéristiques retenues proviennent de la notice de modèle 1958 de Hagerty ; les chiffres de puissance variables et les versions Arrow sont écartés.'
k=source('c15-history','https://british-classic-motorcycles.co.uk/index.php/bsa-c15/','British Classic Motorcycles — C15 Star vendue en 1958, millésime modèle 1959','British Classic Motorcycles','B','technical_publication')
add('1958-bsa-c15','BSA','C15 Star — premières séries','Royaume-Uni',k,'La BSA C15 Star est vendue dès 1958, au début du millésime catalogue 1959 qui commence le 1er août 1958. Cette routière de la classe 250 adopte un monocylindre à soupapes en tête et une boîte intégrée au bloc moteur. Les versions Trials, Scrambles, Sports SS80 et Starfire ultérieures restent distinctes.',dict(cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête',gears=4),dates=dict(commercialization_year=1958))
c['models'][-1]['technical_notes']='1958 est l’année de mise en vente, tandis que 1959 est le premier millésime catalogue. Aucune date de prototype ni de début exact de fabrication n’en est déduite. La source donne la classe nominale 250 ; la cylindrée précise reste inconnue dans ce lot. Les changements mécaniques et équipements ultérieurs ne sont pas rétroactivement attribués aux premières séries.'
k=source('cs71-archive','https://global.honda/jp/pressroom/products/motor/dream-cs/','Honda — archive de gamme DREAM CS, CS71 de 1958','Honda','A','archive')
add('1958-honda-dream-cs71','Honda','Dream CS71','Japon',k,'La Dream CS71 figure dans la gamme Honda de 1958. Cette sportive de la famille Dream reçoit un bicylindre quatre-temps de 247 cm³, des échappements relevés et une selle double. Elle reste distincte de la Dream C70 de 1957, des CS76 et des CB72 Super Sports ultérieures.',dates=dict(commercialization_year=1958))
k=source('cs71-specs','https://www.bikebros.co.jp/catalog/1/999_128/','BikeBros — Honda Dream CS71, modèle japonais commercialisé en juin 1958','BikeBros','B','specialist_press')
m=c['models'][-1];m['sources'].append(k);m['technical']=dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre parallèle quatre-temps à arbre à cames en tête',cooling='Air');m['technical_sources']={f:k for f in m['technical']}
m['technical_notes']='Cylindrée et architecture rattachées à la notice japonaise CS71 de 1958. Les chiffres de puissance et de poids, dont les conventions peuvent différer, ne sont pas généralisés. Aucune date de premier prototype ni de démarrage exact de fabrication n’est déduite de la mise en vente.'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1958-'+v['id'],vehicle_id=v['id'],year=1958,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1958',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-22'))
k=source('bsa1958','https://www.bsaownersclub.co.uk/bsa-1958-2','Gamme BSA 1958 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1958 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1958 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1958 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for mid,url in [('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins'),('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);key='continued-range-'+original['id']
 c['sources'][key]={k:value for k,value in original.items() if k not in ['id','confirmed_fields']}
 annual(v,[key],'La période de fabrication de cette famille, explicitement décrite dans la source déjà vérifiée, comprend 1958. Continuité annuelle sans réécriture de la première série ni copie de ses équipements.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1958<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1958. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1958.json',c);write('data/research-1958.json',dict(id='historical-1958-v1',title='Inventaire annuel 1958',start=1958,end=1958,consulted_at='2026-12-22',references=refs))
print('1958:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
