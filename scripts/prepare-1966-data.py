#!/usr/bin/env python3
"""Build a bounded 1966 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-340-before-1966.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1966-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1966 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1966,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1966',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('c50','https://global.honda/en/Cub/models/1966_super-cub-c50/','Honda — Super Cub C50, modèle 1966 à moteur OHC','Honda','A','archive')
add('1966-honda-c50','Honda','Super Cub C50 — génération OHC','Japon',k,'Honda renouvelle sa petite Super Cub avec la C50 à moteur OHC en 1966. Cette génération conserve l’esprit de la C100 tout en faisant évoluer le dessin et la signalisation. La C50 reste distincte de la C100 à moteur OHV, de la C65 et des Super Cub modernes de plus grosse cylindrée.',dict(engine_type='Moteur à arbre à cames en tête (OHC)',displacement_cc=49),dates=dict(commercialization_year=1966))
m=c['models'][-1];m['aliases']=['C50','Super Cub 50'];m['specializations']=['road']
k2=source('c50-history','https://global.honda/en/about/history-digest/75years-history/chapter3/section1_1/','Honda — C50 OHC de 49 cm³ deux ans après la C65 de 1964','Honda','A','archive');m['sources'].append(k2);m['technical_sources']={'displacement_cc':k2}
k3=source('c50-sales','https://global.honda/en/newsroom/news/2017/c171019aeng.html','Honda — chronologie des ventes, Super Cub C50 en 1966','Honda','A','archive');m['sources'].append(k3);m['date_sources']={'commercialization_year':k3}
m['relationships']=[dict(type='related_to',target_id='1958-honda-supercub-c100',sources=[k],note='Nouvelle génération OHC conservant la filiation C100, sans fusion des modèles ni copie de ses chiffres OHV.')]
m['technical_notes']='Ventes de C50 en 1966 et cylindrée précise 49 cm³ documentées par Honda. Pas de puissance, boîte, masse ou premier prototype déduits des C100/C65 ou d’une C50 ultérieure. La photo néerlandaise illustre la famille C50 : marché, millésime individuel, pièces et éventuelles modifications ne certifient pas la configuration japonaise de 1966.'
k=source('w1','https://www.kawasaki.co.uk/en/about-kawasaki/heritage.html','Kawasaki — W1, lancement 1966, bicylindre parallèle refroidi par air','Kawasaki','A','archive')
add('1966-kawasaki-w1','Kawasaki','650-W1 — routière','Japon',k,'Kawasaki documente le lancement de la W1 en 1966, après une annonce déjà portée à sa chronologie en 1965. Cette routière de la classe 650 utilise un bicylindre parallèle refroidi par air. La première W1 reste distincte des W1SS, W1SA et des W175, W230, W650 ou W800 plus récentes.',dict(cylinders=2,engine_type='Bicylindre parallèle',cooling='Air'),dates=dict(commercialization_year=1966))
m=c['models'][-1];m['aliases']=['W1','650W1','Kawasaki 650-W1'];m['specializations']=['road']
k2=source('w1-announcement','https://global.kawasaki.com/en/corp/profile/division/motorcycle_engine/history.html','Kawasaki — chronologie officielle : annonce W1 en 1965','Kawasaki Heavy Industries','A','archive');m['sources'].append(k2)
m['technical_notes']='Annonce 1965 et lancement 1966 sont distingués, sans dater le tout premier prototype ni imposer une première fabrication mondiale. La classe nominale 650 ne devient pas une cylindrée numérique de 650 cm³. Ni performances, freins à disque ou équipements des versions postérieures ni ceux de la W230 exposée à proximité ne sont transférés. La photo prise en 2025 n’est pas datée comme une photo d’époque 1966.'
k=source('a1','https://content2.kawasaki.com/contentstorage/kmc/newsarticles/media/a72c3b2c-7056-4fe7-9296-0507d66cbede.pdf','Kawasaki — The Legend of the Samurai, A1 de 1966 et tableau comparatif','Kawasaki Motors Corp., U.S.A.','A','archive');c['sources'][k]['published_at']='2016-03-04'
add('1966-kawasaki-a1','Kawasaki','250 A1 Samurai — routière','Japon',k,'Kawasaki décrit un prototype Samurai essayé aux États-Unis en février 1966, suivi quelques mois plus tard de machines de série livrées aux concessionnaires. L’A1 routière possède un bicylindre deux-temps de 247 cm³ à admission par distributeurs rotatifs et une boîte à cinq rapports. L’A1R de course, l’A1SS et la plus grosse A7 Avenger demeurent des versions distinctes.',dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre parallèle deux-temps à distributeurs rotatifs',cooling='Air',gears=5,starting='Kick-starter',brakes='Tambours avant et arrière'),dates=dict(commercialization_year=1966))
m=c['models'][-1];m['aliases']=['A1','250A1','Samurai 250'];m['specializations']=['road']
m['technical_notes']='Le document distingue le prototype essayé en février 1966 des livraisons de série la même année aux États-Unis ; il ne date pas le tout premier prototype mondial. Seule la colonne A1 Samurai 1966 est retenue : 247 cm³ et cinq rapports. A7 de 338 cm³, Ninja 300 de 2016 et A1R ne sont pas copiées. Masse en livres et puissance non transférées dans des champs métriques sans conversion documentée. Le PDF a été rendu et inspecté ; ses photos protégées ne sont pas reprises dans la galerie.'
k=source('yds3c','https://global.yamaha-motor.com/showroom/cp/collection/yds-3c/','Yamaha Communication Plaza — YDS-3C, Big Bear Scrambler de 1966','Yamaha Motor','A','archive')
add('1966-yamaha-yds3c','Yamaha','YDS-3C — Big Bear Scrambler','Japon',k,'La Yamaha YDS-3C est un scrambler de 1966 développé à partir de la YDS-3 pour les marchés d’exportation. Son bicylindre deux-temps Autolube de 246 cm³ reçoit notamment des échappements latéraux relevés et des protections adaptées aux chemins. Cette version Big Bear reste distincte de la YDS-3 routière et des variantes de compétition.',dict(displacement_cc=246,cylinders=2,engine_type='Bicylindre en ligne deux-temps, graissage séparé Autolube',cooling='Air',power_hp=28.8,power_kw=21.2,torque_nm=24.5,weight_kg=159),dates=dict(commercialization_year=1966))
m=c['models'][-1];m['aliases']=['YDS3C','Big Bear Scrambler'];m['specializations']=['road','off_road'];m['relationships']=[dict(type='variant_of',target_id='1964-yamaha-yds3',sources=[k],note='Version scrambler export explicitement dérivée de la famille routière YDS-3 ; ne pas compter deux familles lorsque le parent est présent.')]
m['technical_notes']='Tableau constructeur de la version export : 28,8 PS/21,2 kW, pas les 24 PS de la routière initiale ou les chiffres de sa révision 1966. Masse 159 kg sans qualification inventée. Boîte, vitesse et performances non documentées ici restent inconnues. Les données de cette variante ne sont pas recopiées dans la vue annuelle du parent.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1966-'+v['id'],vehicle_id=v['id'],year=1966,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1966',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1966','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — C15 Star documentée au registre 1966','BSA Owners Club','B','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1958-bsa-c15'),[k],'Le registre BSA documente la C15 Star pour 1966 ; la Sportsman et ses équipements ne sont pas copiés. Les D7 de cette année ne sont pas assimilées à la D1 Bantam antérieure.')
for mid,url,note in [
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','La période continue de la T120 décrite par le musée comprend 1966. La fiche 4 est réutilisée sans valider ses anciens chiffres ni reprendre ceux de l’objet 1962.'),
 ('1957-triumph-twentyone','https://www.tomcc.org/Triumph/Models','La période explicite 1957–1966 de la Twenty-one/3TA comprend 1966 ; cette borne ne sera pas prolongée en 1967 sans nouvelle preuve.'),
 ('1963-honda-cz100','https://global.honda/en/Monkey/history/stories/1963/','Honda situe le début de la production en 1964 avec une durée de trois ans comprenant 1966. Le statut annuel est production ; la fiche de construction avant série de 1963 reste intacte. Aucun total de production propre à 1966 n’est inventé.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
k=source('yds3-1966','https://global.yamaha-motor.com/showroom/cp/collection/yds-3_2/','Yamaha — révision routière YDS-3 de 1966, famille existante','Yamaha Motor','A','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1964-yamaha-yds3'),[k],'Yamaha documente une révision de la YDS-3 routière en 1966. Une attestation réutilise la famille existante sans fiche de millésime supplémentaire ; ni les 24 PS initiaux ni les 28,8 PS de la YDS-3C ne sont copiés dans cette vue annuelle.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1966<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période déjà documentée {a['year']}–{z['year']} comprend 1966. Continuité sans duplication de famille ni copie des équipements d’un autre exemplaire.")
write('data/verified-1966.json',c);write('data/research-1966.json',dict(id='historical-1966-v1',title='Inventaire annuel 1966',start=1966,end=1966,consulted_at='2026-12-23',references=refs))
print('1966:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
