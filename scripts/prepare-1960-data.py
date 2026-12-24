#!/usr/bin/env python3
"""Build a bounded 1960 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-316-before-1960.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1960-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1960 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1960,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1960',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('r69s','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-613-1.bmw-r-69-s.html','BMW Group Classic — R 69 S, fabrication 1960–1969','BMW Group Archive','A','archive')
add('1960-bmw-r69s','BMW','R 69 S','Allemagne',k,'BMW lance la R 69 S en 1960, avec un bicylindre à plat de 594 cm³ donné pour 42 ch dans son tableau d’archives. Cette sportive reste distincte de la R 69 déjà cataloguée et des versions américaines à fourche télescopique ultérieures. La fiche documente le modèle, sans attribuer à toutes les années les accessoires d’un exemplaire restauré.',dict(displacement_cc=594,cylinders=2,engine_type='Bicylindre à plat',power_hp=42,power_kw=31),dates=dict(production_start_year=1960,production_end_year=1969,commercialization_year=1960))
c['models'][-1]['aliases']=['R69S','R 69S']
c['models'][-1]['technical_notes']='Dates et chiffres du tableau officiel BMW Group Classic. Le site signale un texte d’accompagnement assisté par IA : les affirmations narratives de record et les équipements non rattachés à un millésime précis ne sont pas généralisés. La R 69 de 1955 n’est pas fusionnée avec la R 69 S.'
k=source('r27','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-610-1.bmw-r-27.html','BMW Group Classic — R 27, fabrication 1960–1966','BMW Group Archive','A','archive')
add('1960-bmw-r27','BMW','R 27','Allemagne',k,'La BMW R 27 est présentée en 1960 comme la remplaçante de la R 26. Son moteur monocylindre est monté sur supports élastiques pour limiter les vibrations transmises au cadre. Le tableau constructeur donne une cylindrée de 247 cm³ et une puissance de 18 ch ; la classe 250 ne remplace pas cette valeur documentaire.',dict(displacement_cc=247,cylinders=1,engine_type='Monocylindre',power_hp=18),dates=dict(production_start_year=1960,production_end_year=1966))
m=c['models'][-1];m['aliases']=['R27'];m['presentation_year']=1960;m['relationships']=[dict(type='successor_of',target_id='1956-bmw-r26',sources=[k],note='BMW présente la R 27 comme le modèle remplaçant la R 26 ; les deux fiches historiques sont conservées.')]
m['technical_notes']='247 cm³ et 18 PS sont les valeurs du tableau d’archives constructeur. La date de lancement reste distincte d’un premier prototype, non daté ici. Les équipements militaires, selles ou restaurations des exemplaires photographiés ne sont pas généralisés.'
k=source('cb72','https://global.honda/en/CB/history/stories/1960/','Honda — CB72 présentée en octobre 1960 et fabrication de série en novembre','Honda','A','archive')
add('1960-honda-cb72','Honda','Dream CB72 Super Sport','Japon',k,'La Honda Dream CB72 Super Sport est présentée au salon japonais en octobre 1960, puis entre en fabrication de série en novembre. Son bicylindre quatre-temps à arbre à cames en tête et son nouveau cadre renforcent l’orientation sportive de Honda. Elle reste distincte de la C72 utilitaire, de la CB77 de 305 cm³ et des préparations de course.',dict(cylinders=2,engine_type='Bicylindre quatre-temps à arbre à cames en tête',power_hp=24),dates=dict(production_start_year=1960,commercialization_year=1960))
m=c['models'][-1];m['presentation_year']=1960
k2=source('cb72-collection','https://global.honda/content/dam/site/global-jp/news-new/cq_img/1994/05/c940512b.pdf','Honda Collection Hall — liste d’exposition 1994, CB72 de 1960 à 247 cm³','Honda Collection Hall','A','museum')
m['sources'].append(k2);m['technical']['displacement_cc']=247;m['technical_sources']={'displacement_cc':k2}
k3=source('cb72-release','https://global.honda/en/heritage/episodes/1959dreamsandyouthfulness.html','Honda — mise en vente de la CB72 Super Sports en décembre 1960','Honda','A','archive');m['sources'].append(k3);m['date_sources']={'commercialization_year':k3}
m['technical_notes']='La liste muséale Honda donne 247 cm³ ; 250 désigne la classe. La puissance 24 PS est celle du récit de lancement, sans reprise des chiffres des versions ultérieures. Les moteurs japonais à vilebrequin 360° et américains à 180° ne sont pas confondus. Octobre, novembre et décembre 1960 correspondent respectivement à présentation, série et commercialisation, sans date de premier prototype inventée.'
k=source('arrow-museum','https://collection.sciencemuseumgroup.org.uk/objects/co25262/ariel-leader-motorcycle','Science Museum Group — sortie de l’Ariel Arrow en 1960, distincte de la Leader','Science Museum Group','A','museum')
add('1960-ariel-arrow','Ariel','Arrow — première série','Royaume-Uni',k,'L’Ariel Arrow est commercialisée en 1960 selon l’historique du Science Museum Group. Dérivée de la Leader, elle découvre son bicylindre deux-temps et abandonne une partie de la protection enveloppante. L’Arrow initiale reste distincte de la Super Sports Golden Arrow et des révisions de culasses ultérieures.',dates=dict(commercialization_year=1960))
k2=source('arrow-object','https://carsd.bonhams.com/auction/26978/lot/518/from-the-estate-of-the-late-roy-houghton-1960-ariel-247cc-arrow-frame-no-t15989-engine-no-t15989/','Bonhams — Ariel Arrow de la famille Houghton, achetée neuve en août 1960','Bonhams / collection Roy Houghton','B','documented_private_collection')
k3=source('arrow-history','https://carsd.bonhams.com/auction/25384/lot/264/1965-ariel-247cc-arrow-super-sports-frame-no-t35445g-engine-no-t9459-s/','Bonhams — historique Arrow, annonce fin 1959 et changements de 1961','Bonhams / London Motorcycle Museum','B','documented_private_collection')
m=c['models'][-1];m['sources'] += [k2,k3];m['technical']=dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre deux-temps',cooling='Air');m['technical_sources']={f:k3 for f in m['technical']}
m['technical_notes']='L’historique muséal situe la sortie en 1960 et la notice de l’exemplaire Houghton atteste un achat neuf en août de cette année. Une annonce fin 1959 est rapportée séparément par la notice historique d’une Super Sports de 1965 ; elle n’est pas transformée en première construction. Les culasses révisées, la puissance et les accessoires de la Golden Arrow de 1961 ne sont pas reportés sur l’Arrow initiale.'
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1960-'+v['id'],vehicle_id=v['id'],year=1960,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1960',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1960','https://www.bsaownersclub.co.uk/number-display/5','BSA Owners Club — registres 1960 : B31, D1, A10 Golden Flash et C15 Star','BSA Owners Club','B','archive')
for mid in ['1945-bsa-b31','1948-bsa-bantam-d1','1950-bsa-a10-golden-flash','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Les registres du BSA Owners Club donnent une ligne de fabrication pour ce modèle en 1960. La famille existante est réutilisée sans copier les chiffres de classe nominale ou les équipements d’une autre variante.')
for mid,url,note in [
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','L’historique du musée décrit la période de production continue de la T120 depuis son introduction en 1959 jusqu’au début des années 1970. La fiche 4 est réutilisée pour 1960, sans recopier les spécifications de l’objet 1962 ni les anciennes valeurs non vérifiées.'),
 ('1958-honda-supercub-c100','https://global.honda/en/newsroom/news/2017/c171019aeng.html','La chronologie Honda situe la fabrication de la C100 à l’usine de Suzuka à partir de 1960. Cette preuve ne déplace ni les premières ventes ni la première fabrication de 1958.'),
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicitement documentée de la famille Elite comprend 1960 ; la notice décrit aussi un objet de cette année. Continuité sans nouvelle fiche ni transfert des équipements ultérieurs.'),
 ('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins','La période explicite 1956–1962 de la Dominator 99 couvre 1960. Continuité de famille, sans copie de la configuration d’un autre millésime.'),
 ('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm','La période de fabrication explicitement décrite de la Supermax comprend 1960. Continuité sans modifier la première fiche ni lui attribuer les équipements d’un autre exemplaire.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1960<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1960. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
k=source('r50s','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-609-1.bmw-r-50-s.html','BMW Group Classic — R 50 S, fabrication 1960–1962','BMW Group Archive','A','archive')
k2=source('r50s-object','https://www.bmw-ausstellung.de/galerie','Collection Rudolf Bald — R 50 S donnée comme 1960','BMW Ausstellung Bald','B','documented_private_collection')
refs.append(dict(reference=f'{len(refs)+1:03}',name='BMW R 50 S',requested_year='1960',region='Allemagne',decision='pending',assessment='confirmed',vehicle_id=None,group='motorcycle',source_keys=[k,k2],note='Modèle identifié et daté par BMW et la collection Bald. Intégration différée dans cette sélection visuelle faute de photo réutilisable identifiée avec certitude : les catégories et préfixes Commons ne fournissent pas de R50S validée. Les photos R50 et R50/2 ne sont pas substituées. La candidate reste hors du catalogue des véhicules.',reviewed_at='2026-12-23'))
write('data/verified-1960.json',c);write('data/research-1960.json',dict(id='historical-1960-v1',title='Inventaire annuel 1960',start=1960,end=1960,consulted_at='2026-12-23',references=refs))
print('1960:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
