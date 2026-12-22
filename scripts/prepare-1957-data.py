#!/usr/bin/env python3
"""Build a bounded 1957 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-303-before-1957.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-22',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1957-2026-12-22',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1957 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1957,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1957',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-22'))
k=source('xl-history','https://www.harley-davidson.com/us/en/content/expert-advice/harley-davidson-sportster-history.html','Harley-Davidson — naissance de la XL Sportster en 1957','Harley-Davidson','A','archive')
add('1957-harley-davidson-xl','Harley-Davidson','XL Sportster — première série','États-Unis',k,'La XL Sportster apparaît en 1957 comme une évolution de la famille K, avec des soupapes en tête à la place des soupapes latérales. Son bicylindre en V de 883 cm³ appartient à la première génération surnommée Ironhead. Elle reste distincte de la Sportster 1200 moderne déjà cataloguée et des versions XLCH, Evolution ou Sportster S ultérieures.',dates=dict(commercialization_year=1957))
k=source('xl-specs','https://www.motorcycleclassics.com/classic-american-motorcycles/1957-harley-davidson-sportster-2/','1957 Harley-Davidson Sportster XL — moteur 883 cm³ OHV à 45 degrés','Motorcycle Classics / Margie Siegal','B','specialist_press')
m=c['models'][-1];m['sources'].append(k);m['technical']=dict(displacement_cc=883,cylinders=2,engine_type='Bicylindre en V à soupapes en tête',cooling='Air');m['technical_sources']={f:k for f in m['technical']}
m['technical_notes']='Données mécaniques limitées à la première XL. Les performances estimées et les spécifications des Sportster modernes ne sont pas reprises. Les culasses en fonte de la génération Ironhead ne désignent pas le moteur Evolution.'
k=source('dream-c70','https://global.honda/en/heritage/episodes/1957originality.html','Honda — Dream C70 créée et commercialisée en 1957','Honda','A','archive')
add('1957-honda-dream-c70','Honda','Dream C70 — bicylindre 250','Japon',k,'Honda documente la Dream C70 en 1957, avec un bicylindre quatre-temps à arbre à cames en tête de la classe 250. Sa carrosserie anguleuse reçoit le surnom de « temple bouddhiste ». Elle reste distincte du petit Cub C70, de la Dream C71 à démarreur électrique et des C72 ou C77 ultérieures.',dict(cylinders=2,engine_type='Bicylindre quatre-temps à arbre à cames en tête'),dates=dict(commercialization_year=1957))
k=source('dream-archive','https://global.honda/jp/pressroom/products/motor/dream-c/','Honda — archive de gamme DREAM C, C70 datée 1957/10','Honda','A','archive');c['models'][-1]['sources'].append(k)
c['models'][-1]['technical_notes']='250 est la classe nominale citée par l’historique constructeur ; aucune cylindrée précise n’est déduite de ce classement. L’historique mentionne septembre et l’index des produits octobre, tous deux en 1957 : seul le millésime annuel commun est enregistré, sans imposer un mois unique. Les valeurs des Cub70 et des Dream ultérieures ne sont pas recopiées.'
k=source('yd1','https://global.yamaha-motor.com/showroom/cp/collection/yd-1/','Yamaha Communication Plaza — YD-1 de série 1957, 247 cm³','Yamaha Motor','A','museum')
add('1957-yamaha-yd1','Yamaha','YD-1','Japon',k,'La Yamaha YD-1 de 1957 inaugure le bicylindre de la marque, avec un moteur deux-temps de 247 cm³ et une carrosserie compacte au dessin original. Le Communication Plaza conserve et documente ce modèle de série. Les YD2, YD3 et les sportives YDS ultérieures restent des modèles distincts.',dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre en ligne deux-temps',cooling='Air',power_kw=10.8,power_hp=14.7,torque_nm=18.6,weight_kg=140))
k=source('yd1-dates','https://global.yamaha-motor.com/jp/showroom/cp/collection/yd-1/story/','Yamaha — première YD-1 de série et mise en vente en 1957','Yamaha Motor','A','archive')
m=c['models'][-1];m['sources'].append(k);m['dates']=dict(production_start_year=1957,commercialization_year=1957);m['date_sources']={f:k for f in m['dates']}
m['technical_notes']='Spécifications du modèle de série du Communication Plaza. L’année de début de fabrication et de mise en vente est 1957 ; les mois cités dans les différents récits de Yamaha ne sont pas utilisés comme dates de premier prototype.'
k=source('ducati-sport','https://www.museonicolis.com/en/ducati-1957-meccanica-175-cc/','Museo Nicolis — Ducati Sport 175, exemplaire de 1957','Museo Nicolis','A','museum')
add('1957-ducati-175sport','Ducati','175 Sport — exemplaire du Museo Nicolis','Italie',k,'Le Museo Nicolis conserve une Ducati Sport 175 datée de 1957, à monocylindre de 174,5 cm³. Sa notice distingue les versions T, TS et Sport de cette famille. Les équipements de tourisme, les préparations Silverstone et la F3 de course ne sont pas assimilés à cet exemplaire.',dict(displacement_cc=174.5,cylinders=1,engine_type='Monocylindre'))
c['models'][-1]['technical_notes']='Identification et date limitées à l’exemplaire décrit par Nicolis. Les puissances, masses et vitesses publiées pour les différentes T, TS, Sport et F3 ne sont pas généralisées. Le millésime de cet objet ne fixe pas le tout premier prototype de la famille.'
k=source('twentyone','https://triumph-tiger-90.com/#1957','Triumph C Range — registres et description des T21 de 1957','Justin Harvey-James / Triumph C Range','B','archive')
add('1957-triumph-twentyone','Triumph','Twenty One — T21, premières séries','Royaume-Uni',k,'La Triumph Twenty One apparaît en 1957 avec un bicylindre de la classe 350 et une boîte intégrée au bloc moteur. Le carénage enveloppant l’arrière lui vaut le surnom de « bathtub ». Les premières T21 restent distinguées des 3TA de millésimes ultérieurs, des 5TA 500 et des Tiger 90.',dict(displacement_cc=348,cylinders=2,engine_type='Bicylindre quatre-temps à soupapes en tête',gears=4),dates=dict(production_start_year=1957))
k=source('twentyone-museum','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-twin-3ta/','National Motor Museum — annonce de la Twenty One en 1957, exemplaire 3TA de 1962','National Motor Museum Trust','A','museum');c['models'][-1]['sources'].append(k)
c['models'][-1]['aliases']=['T21','Twenty-One','3TA — famille ultérieure']
c['models'][-1]['technical_notes']='La cylindrée 348 est celle donnée par le chapitre 1957 du spécialiste ; la notice muséale décrit un objet de 1962 à 349 cm³. Les performances, prix et équipements de cet objet ultérieur ne sont pas transférés sur la première série. Le changement d’appellation vers 3TA reste documentaire, sans date arbitraire de premier prototype.'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1957-'+v['id'],vehicle_id=v['id'],year=1957,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1957',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-22'))
k=source('bsa1957','https://www.bsaownersclub.co.uk/bsa-1957-2','Gamme BSA 1957 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1957 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1957 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1957 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
for mid,url in [('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins'),('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);key='continued-range-'+original['id']
 c['sources'][key]={k:value for k,value in original.items() if k not in ['id','confirmed_fields']}
 annual(v,[key],'La période de fabrication de cette famille, explicitement décrite dans la source déjà vérifiée, comprend 1957. Continuité annuelle sans réécriture de la première série ni copie de ses équipements.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1957<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1957. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1957.json',c);write('data/research-1957.json',dict(id='historical-1957-v1',title='Inventaire annuel 1957',start=1957,end=1957,consulted_at='2026-12-22',references=refs))
print('1957:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
