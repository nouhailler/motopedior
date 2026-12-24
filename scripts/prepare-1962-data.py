#!/usr/bin/env python3
"""Build a bounded 1962 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-324-before-1962.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1962-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1962 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1962,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1962',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('yds2','https://global.yamaha-motor.com/showroom/cp/collection/yds-2/','Yamaha Communication Plaza — YDS-2, modèle de série 1962','Yamaha Motor','A','archive')
add('1962-yamaha-yds2','Yamaha','Sports YDS-2','Japon',k,'La Yamaha YDS-2 figure dans la collection du constructeur comme un modèle de série de 1962, successeur de la YDS-1. Son bicylindre deux-temps de 246 cm³ gagne en puissance et reçoit notamment un frein avant à double came. La TD-1 de compétition et les YDS-3 ultérieures restent des modèles distincts.',dict(displacement_cc=246,cylinders=2,engine_type='Bicylindre parallèle deux-temps',cooling='Air',power_hp=23,power_kw=16.9,torque_nm=21,weight_kg=156,brakes='Tambour avant à double came'),dates=dict(commercialization_year=1962))
m=c['models'][-1];m['aliases']=['YDS2','YDS-2'];m['specializations']=['road'];m['relationships']=[dict(type='successor_of',target_id='1959-yamaha-yds1',sources=[k],note='Succession explicitement décrite par Yamaha ; la YDS-1 reste une fiche indépendante.')]
m['technical_notes']='Chiffres du tableau Yamaha pour le modèle présenté à sa sortie ; la masse est donnée sans qualification à sec ou en ordre de marche. Les PS sont des chevaux métriques. Ne pas transférer les cylindres, échappements ou réglages de la TD-1 ni les équipements des YDS-3.'
k=source('650ss','https://www.nortonownersclub.org/models/heavy-twins','Norton Owners Club — 650SS, période de production 1962–1968','Norton Owners Club','B','archive')
add('1962-norton-650ss','Norton','Dominator 650SS','Royaume-Uni',k,'La Norton 650SS est documentée par le Norton Owners Club dans la gamme produite de 1962 à 1968. Cette sportive de la classe 650 se distingue par ses deux carburateurs et sa culasse spécifique. La Manxman, les 650 Standard et De Luxe, l’Atlas et la Mercury ne sont pas assimilées à cette version.',dict(engine_type='Bicylindre quatre-temps à soupapes en tête',cylinders=2),dates=dict(production_start_year=1962,production_end_year=1968))
m=c['models'][-1];m['aliases']=['650 SS','650 Sports Special'];m['specializations']=['road']
m['technical_notes']='La période 1962–1968 est celle de la gamme selon le club, pas la date certaine du tout premier assemblage : des témoignages de propriétaires évoquent des machines assemblées en 1961. La classe nominale 650 ne devient pas une cylindrée numérique précise sans preuve retenue. Pas de puissance en chevaux métriques déduite de bhp ; les versions 99SS ou Manxman ne sont pas copiées.'
k=source('cl72','https://global.honda/en/Monkey/history/stories/1991/','Honda — lancement de la Dream CL72 Scrambler en 1962','Honda','A','archive')
add('1962-honda-cl72','Honda','Dream CL72 Scrambler','Japon',k,'Honda introduit la Dream CL72 Scrambler en 1962 pour la pratique hors route. Le constructeur décrit un moteur issu de la CB72 de la classe 250, associé à un nouveau cadre semi-double berceau et à des suspensions adaptées. Elle reste distincte de la CL77 de plus grosse cylindrée et des scramblers ultérieurs.',dict(chassis='Cadre semi-double berceau et suspensions adaptés au hors-route'),dates=dict(commercialization_year=1962))
m=c['models'][-1];m['aliases']=['CL72'];m['specializations']=['off_road'];m['relationships']=[dict(type='related_to',target_id='1960-honda-cb72',sources=[k],note='Honda décrit un moteur issu de la CB72, mais un cadre et des suspensions spécifiques ; pas de fusion des fiches.')]
m['technical_notes']='La classe 250 n’est pas une cylindrée précise. Les valeurs de puissance, masse, cylindrée exacte ou distribution de la CB72 ne sont pas recopiées sans preuve propre à cette configuration. La traversée de la Basse-Californie en 1962 précède la course Baja 1000 créée en 1967 ; ces événements restent distincts.'
k=source('cr93','https://global.honda/en/about/history-digest/75years-history/pdf/chapter4.pdf#page=4','Honda — chronologie des produits lancés en 1962 : CR93 Benly Racing, course et version équipée sécurité','Honda','A','archive')
add('1962-honda-cr93','Honda','CR93 Benly Racing','Japon',k,'La chronologie Honda recense la CR93 Benly Racing parmi les produits lancés en 1962, en version de course et en version munie d’équipements de sécurité. Cette famille de machines de compétition reste distincte des racers d’usine RC et de la CB92 routière. La photo retenue montre la configuration de compétition ; ses équipements ne sont pas ceux de la variante routière.',{},dates=dict(commercialization_year=1962))
m=c['models'][-1];m['aliases']=['Benly Racing CR93'];m['specializations']=['competition']
k2=source('cr93-road','https://global.honda/jp/pressroom/products/motor/benlycs_sportscub/benly-cr_1962-03-01/','Honda — archive produit CR93 Benly Racing, version routière annoncée en mars 1962','Honda','A','archive');m['sources'].append(k2)
m['technical_notes']='Une seule fiche de famille, sans fusion avec CB92 ou RC143. L’annonce de mars concerne explicitement la version routière ; elle ne date pas le premier prototype de course. La chronologie officielle classe les deux configurations parmi les produits lancés en 1962. Cylindrée, puissance, boîte et quantité totale restent inconnues dans ce lot plutôt que de mélanger course et route.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1962-'+v['id'],vehicle_id=v['id'],year=1962,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1962',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1962','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — registres 1962 : D1 Bantam, A10 Golden Flash et C15 Star','BSA Owners Club','B','archive')
for mid in ['1948-bsa-bantam-d1','1950-bsa-a10-golden-flash','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Le registre du BSA Owners Club documente cette famille pour 1962. Pas de doublon ni transfert des équipements SS80, Scrambles ou Trials ; les anciennes spécifications ne sont pas certifiées pour ce millésime.')
for mid,url,note in [
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','Le National Motor Museum conserve une T120R de 1962 et documente la continuité de la famille Bonneville. La fiche 4 est réutilisée sans valider sa revue globale ou généraliser les performances et équipements de l’objet T120R.'),
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicite 1959–1965 de la famille Elite comprend 1962. Continuité sans attribuer à toute la série la configuration d’un objet restauré.'),
 ('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins','La période explicite 1956–1962 de la Dominator 99 comprend 1962. La 99SS, la Manxman et la nouvelle 650SS restent distinctes ; aucun transfert de leurs caractéristiques.'),
 ('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm','La période explicite de fabrication 1956–1963 de la Supermax comprend 1962. Aucun nouveau millésime ni équipement ajouté sans preuve.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
k=source('c1001962','https://global.honda/en/about/history-digest/75years-history/chapter3/section1_1/','Honda — Super Cub C100, production à Suzuka et ventes de 1962 avant les modèles OHC','Honda','A','archive')
annual(next(v for v in before['vehicles'] if v['id']=='1958-honda-supercub-c100'),[k],'L’historique Honda documente la production de la génération Super Cub C100 et ses ventes en 1962, avant la C65 OHC de 1964 et la C50 de 1966. La classe C100 reste distincte des CA100, C240 et générations OHC ; aucun chiffre global de ventes n’est traité comme quantité de C100 d’une configuration donnée.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1962<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1962. Continuité de famille, sans copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1962.json',c);write('data/research-1962.json',dict(id='historical-1962-v1',title='Inventaire annuel 1962',start=1962,end=1962,consulted_at='2026-12-23',references=refs))
print('1962:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
