#!/usr/bin/env python3
"""Build a bounded 1959 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-312-before-1959.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1959-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1959 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1959,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1959',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('cb92','https://global.honda/en/CB/history/stories/1959/','Honda — Benly CB92 Super Sports de 1959, bicylindre 124 cm³','Honda','A','archive')
add('1959-honda-cb92','Honda','Benly CB92 Super Sports','Japon',k,'La Benly CB92 Super Sports apparaît en 1959 et inaugure la lignée CB de Honda. Son bicylindre quatre-temps de 124 cm³ à arbre à cames en tête équipe une petite sportive routière également engagée en compétition. Elle reste distincte des Benly C92 utilitaires et de la RC142 d’usine.',dict(displacement_cc=124,cylinders=2,engine_type='Bicylindre quatre-temps à arbre à cames en tête',cooling='Air',power_hp=15),dates=dict(commercialization_year=1959))
c['models'][-1]['technical_notes']='124 cm³ est la cylindrée précise du récit constructeur ; 125 désigne la classe dans la fiche de modèle. Aucun équipement de C92, de CB92 modifiée pour la course ou de RC142 n’est automatiquement transféré à la routière.'
k=source('yds1','https://global.yamaha-motor.com/showroom/cp/collection/yds-1/','Yamaha Communication Plaza — YDS-1 de série 1959','Yamaha Motor','A','museum')
add('1959-yamaha-yds1','Yamaha','Sports 250S YDS-1','Japon',k,'La Yamaha YDS-1 de série est documentée en 1959 au Communication Plaza. Son bicylindre deux-temps de 246 cm³ et sa boîte à cinq rapports renforcent l’orientation sportive de la marque. La version de course Asama et les YDS-2 ou YDS-3 ultérieures restent distinctes.',dict(displacement_cc=246,cylinders=2,engine_type='Bicylindre en ligne deux-temps',cooling='Air',gears=5,power_kw=14.7,power_hp=20,torque_nm=18.6,weight_kg=138),dates=dict(commercialization_year=1959))
c['models'][-1]['technical_notes']='Chiffres du modèle de série exposé, présentés par Yamaha comme ceux de sa commercialisation. La puissance supérieure à 25 PS de l’Asama Spec n’est pas utilisée pour cette routière ; les kits de compétition ne deviennent pas des équipements de série.'
k=source('elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','Moto Collection — Ducati 200 Elite, gamme 1959–1965 et versions','Hugues Desceliers / Moto Collection François-Marie Dumas','B','specialist_press')
add('1959-ducati-200elite','Ducati','200 Elite — premières séries','Italie',k,'La Ducati 200 Elite appartient à la gamme documentée à partir de 1959. Son monocylindre quatre-temps de 204 cm³ à arbre à cames en tête et son réservoir sculpté prolongent la famille 175 Sport. Les variantes Super Sport, Americano, Mototrans et les évolutions de moteur ultérieures ne sont pas assimilées à cette première série.',dict(displacement_cc=204,cylinders=1,engine_type='Monocylindre quatre-temps à simple arbre à cames en tête'),dates=dict(production_start_year=1959))
c['models'][-1]['technical_notes']='La source décrit la famille 1959–1965 et un objet 1960 : ce dernier ne devient pas un exemplaire construit en 1959. Les variantes de garde-boues et de réservoir de la première année sont conservées dans la documentation ; masse, puissance et vitesse ne sont pas généralisées.'
k=source('rc142-history','https://global.honda/en/heritage/episodes/1958manttrace.html','Honda — construction de la RC142 et participation au TT en 1959','Honda','A','archive')
add('1959-honda-rc142','Honda','RC142 — machine d’usine du TT','Japon',k,'Honda engage la RC142 au Tourist Trophy de l’île de Man en 1959. Cette machine d’usine à bicylindre quatre-temps accompagne la première participation de la marque et son prix d’équipe constructeur. Elle est conservée comme moto de compétition, sans la confondre avec la RC141 initiale, la RC143 ultérieure ou la CB92 routière.')
k=source('rc142-specs','https://global.honda/en/goodwood/2019/news01/','Honda — fiche historique RC142 1959 présentée à Goodwood 2019','Honda','A','archive')
m=c['models'][-1];m['sources'].append(k);m['status']='limited_production';m['technical']=dict(displacement_cc=124,cylinders=2,engine_type='Bicylindre quatre-temps à double arbre à cames en tête',cooling='Air');m['technical_sources']={f:k for f in m['technical']}
m['technical_notes']='Machine d’usine de compétition construite en petit nombre, sans commercialisation routière ni effectif total déduit. Le récit de développement et la fiche rétrospective donnent des puissances différentes ; aucun chiffre unique n’est imposé. Les machines exposées peuvent être restaurées ou reconstituées : leurs photos ne prouvent pas la survivance d’un original intact.'
for m in c['models']:m['specializations']=['competition'] if m['id']=='1959-honda-rc142' else ['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1959-'+v['id'],vehicle_id=v['id'],year=1959,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1959',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1959','https://www.bsaownersclub.co.uk/bsa-1959-2','Gamme BSA 1959 — B31, Bantam D1 et A10 Golden Flash','BSA Owners Club','B','archive')
for mid,note in [('1945-bsa-b31','La gamme BSA 1959 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA 1959 documente la Bantam D1. La famille existante est réutilisée sans créer une fiche par année ni lui attribuer les équipements de la D3.'),('1950-bsa-a10-golden-flash','La gamme BSA 1959 documente l’A10 Golden Flash ; la famille existante est réutilisée sans créer une fiche par année.'),('1958-bsa-c15','La gamme BSA 1959 distingue C15 Star, OHV et Scrambles. Continuité de la routière Star déjà vendue en 1958 ; les équipements de la Scrambles ne sont pas copiés.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
k=source('bonneville-museum','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','National Motor Museum — Bonneville introduite en 1959, objet T120R de 1962','National Motor Museum Trust','B','museum')
k2=source('bonneville-catalogue','https://www.trojanclassics.com/assets/files/01_Triumph/01%20Triumph%20Pre-Unit/Triumph%20Pre-Unit-1959.pdf','Triumph — catalogue de pièces no 15 pour la gamme 1959, Bonneville 120 T120','Triumph Engineering Co. Ltd / archive Trojan Classics','A','manufacturer_catalog')
annual(next(v for v in before['vehicles'] if v['id']=='4'),[k,k2],'La T120 Bonneville est documentée dans la gamme 1959 par son catalogue constructeur et l’historique muséal. La fiche 4 déjà présente est réutilisée sans doublon ni écrasement. Cette preuve annuelle ne valide pas les chiffres anciens ni les équipements de la T120R de 1962 ; la photo existante d’un autre millésime reste signalée.')
original=next(s for s in before['sources'] if s['url']=='https://global.honda/en/newsroom/news/2017/c171019aeng.html');k='cub-us-1959';c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']}
annual(next(v for v in before['vehicles'] if v['id']=='1958-honda-supercub-c100'),[k],'La chronologie Honda atteste le début des exportations de la Super Cub C100 aux États-Unis en 1959. Continuité du modèle, sans déplacer le début de fabrication et les premières ventes japonaises de 1958 ni copier les caractéristiques des variantes ultérieures.')
for mid,url in [('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins'),('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);key='continued-range-'+original['id']
 c['sources'][key]={k:value for k,value in original.items() if k not in ['id','confirmed_fields']}
 annual(v,[key],'La période de fabrication de cette famille, explicitement décrite dans la source déjà vérifiée, comprend 1959. Continuité annuelle sans réécriture de la première série ni copie de ses équipements.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1959<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1959. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1959.json',c);write('data/research-1959.json',dict(id='historical-1959-v1',title='Inventaire annuel 1959',start=1959,end=1959,consulted_at='2026-12-23',references=refs))
print('1959:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
