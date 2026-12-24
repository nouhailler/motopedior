#!/usr/bin/env python3
"""Build a bounded 1961 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-320-before-1961.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-23',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1961-2026-12-23',previous_source_id=old['id'],notes='Notice historique réévaluée pour 1961 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1961,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1961',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-23'))
k=source('monkey-model','https://global.honda/en/Monkey/models/1961_monkey-z100/','Honda — Monkey Z100 construite pour les parcs en 1961','Honda','A','archive')
add('1961-honda-monkey-z100','Honda','Monkey Z100 — machine de parc','Japon',k,'La Honda Monkey Z100 est construite pour les attractions motorisées des parcs Tama Tech et Ikoma Tech ouverts en 1961. Son moteur quatre-temps OHV de la classe 50, ses petites roues et ses trois rapports à embrayage centrifuge lui donnent une silhouette singulière. Cette machine de parc précède la CZ100 et les Monkey routières ultérieures ; elle n’est pas présentée comme une moto déjà commercialisée au grand public.',dict(engine_type='Quatre-temps à soupapes en tête',gears=3,transmission='Boîte trois rapports et embrayage centrifuge automatique'))
m=c['models'][-1];m['status']='limited_production';m['specializations']=['off_road'];m['aliases']=['Z100','Monkey Auto']
k2=source('monkey-history','https://global.honda/en/Monkey/history/stories/1961/','Honda — création de la Z100 en 1961, expositions et envoi européen distincts en 1962','Honda','A','archive');m['sources'].append(k2)
m['technical_notes']='Machine construite pour les parcs ; pas de date de vente routière ou de quantité produite en 1961 déduite des envois de 1962. La classe nominale 50 ne devient pas une cylindrée précise sans preuve retenue. Les phares, réservoirs et équipements des CZ100 ou Z50 ultérieures ne sont pas attribués à la première Z100.'
k=source('cb77-us','https://global.honda/en/CB/history/stories/1965/','Honda — Dream CB77 déjà décrite en 1960, début des ventes américaines en 1961','Honda','A','archive')
add('1961-honda-cb77','Honda','CB77 Super Hawk 305 — gamme américaine','Japon',k,'Honda documente le début des ventes américaines de la CB77 Super Hawk en 1961. La sportive de 305 cm³ reste distincte de la CB72 de la classe 250. Le repère 1961 concerne ici sa présence dans la gamme américaine : le même historique montre une Dream CB77 dès 1960, sans faire de 1961 la toute première construction mondiale.',dict(displacement_cc=305),dates=dict(commercialization_year=1961))
m=c['models'][-1];m['aliases']=['Dream CB77','Super Hawk 305','HAWK305']
k2=source('hawk-us','https://global.honda/en/CB/history/stories/1977/','Honda — appellations CB72 HAWK250 et CB77 HAWK305 lancées aux États-Unis en 1961','Honda','A','archive');m['sources'].append(k2)
m['technical_notes']='Le champ de commercialisation désigne explicitement le marché américain, pas un lancement mondial. La première fabrication et le premier prototype ne sont pas déduits de cette mise en vente. Les performances et configurations d’objets plus tardifs restent inconnues dans ce lot ; ni la cylindrée ni la puissance de la CB72 ne sont copiées.'
k=source('rc162','https://global.honda/en/goodwood/2006/vol3/','Honda — RC162 de 1961, quatre cylindres DOHC 249 cm³','Honda','A','archive')
add('1961-honda-rc162','Honda','RC162 — Grand Prix 250','Japon',k,'La Honda RC162 est engagée en Grand Prix 250 en 1961 et participe aux premiers titres mondiaux de la marque dans cette catégorie. Son quatre-cylindres quatre-temps de 249 cm³ à double arbre à cames en tête distingue cette machine d’usine des routières de la famille CB. Les RC160, RC161, RC163 et les six-cylindres ultérieures ne sont pas assimilées à la RC162.',dict(displacement_cc=249,cylinders=4,engine_type='Quatre-cylindres en ligne quatre-temps à double arbre à cames en tête',cooling='Air'))
m=c['models'][-1];m['status']='limited_production';m['specializations']=['competition']
m['technical_notes']='Construction et engagement en 1961 documentés par Honda. Pas de commercialisation routière ni de quantité totale inventée. La classe 250 et le chiffre précis 249 restent distingués. Les puissances, masses, réglages ou restaurations montrés lors de démonstrations tardives ne sont pas généralisés aux machines engagées en 1961.'
k=source('ariel-ss','https://sump-publishing.co.uk/ariel%20arrow.htm','Sump — Arrow Super Sports de 1961, dite Golden Arrow','Sump Publishing','B','specialist_press')
add('1961-ariel-supersports','Ariel','Arrow Super Sports — Golden Arrow','Royaume-Uni',k,'L’Arrow Super Sports, surnommée Golden Arrow, apparaît en 1961 comme une version plus sportive de l’Ariel Arrow. Son bicylindre deux-temps de 247 cm³ et sa présentation spécifique la distinguent de la version standard déjà cataloguée. Les préparations de course et les carénages ajoutés par les propriétaires ne deviennent pas des équipements de livraison.',dict(displacement_cc=247,cylinders=2,engine_type='Bicylindre parallèle deux-temps',cooling='Air',gears=4),dates=dict(commercialization_year=1961))
m=c['models'][-1];m['aliases']=['Golden Arrow','Arrow SS'];m['specializations']=['road'];m['relationships']=[dict(type='variant_of',target_id='1960-ariel-arrow',sources=[k],note='Version Super Sports distincte de l’Arrow standard ; la famille n’est comptée qu’une fois lorsque les deux versions sont documentées dans une même période.')]
m['technical_notes']='Données limitées à la rubrique Super Sports 1961. La puissance publiée en bhp n’est pas transférée dans un champ en chevaux métriques sans conversion documentée. Masses, vitesses et accessoires de préparations ne sont pas généralisés. Les données de la Leader ou de l’Arrow standard ne sont pas écrasées.'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1961-'+v['id'],vehicle_id=v['id'],year=1961,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 existing=next((r for r in refs if r['vehicle_id']==v['id']),None)
 if existing:
  existing['note']+=' '+note;existing['source_keys']=list(dict.fromkeys(existing['source_keys']+keys));return
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v.get('manufacturer_id')),v.get('manufacturer',''))+' '+v['name'],requested_year='1961',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-23'))
k=source('bsa1961','https://www.bsaownersclub.co.uk/number-display/6','BSA Owners Club — registres 1961 : D1 Bantam, A10 Golden Flash et C15 Star','BSA Owners Club','B','archive')
for mid in ['1948-bsa-bantam-d1','1950-bsa-a10-golden-flash','1958-bsa-c15']:
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],'Le registre du BSA Owners Club documente ce modèle pour 1961. Continuité de la famille existante ; les variantes SS80, Scrambles, Trials et leurs équipements ne sont pas copiés.')
for mid,url,note in [
 ('4','https://nationalmotormuseum.org.uk/collections/vehicles/triumph-bonneville-t120r/','La période de production de la T120 décrite par le musée comprend 1961. La fiche 4 est réutilisée sans recopier les chiffres de l’objet 1962 ou les anciennes valeurs non vérifiées.'),
 ('1958-honda-supercub-c100','https://global.honda/en/newsroom/news/2017/c171019aeng.html','La chronologie Honda documente la production de C100 par composants à Taïwan en 1961, distincte du lancement japonais de 1958 et des générations OHC ultérieures.'),
 ('1959-ducati-200elite','https://www.moto-collection.org/moto-collection/fmd-moto-Ducati-10363.htm','La période explicite 1959–1965 de la famille Elite comprend 1961. Continuité annuelle sans supposer que tous les millésimes ont la configuration de la première série.'),
 ('1956-norton-dominator99','https://www.nortonownersclub.org/models/heavy-twins','La période explicite 1956–1962 de la Dominator 99 comprend 1961. Les versions SS et leurs modifications de culasse ne sont pas copiées sur la fiche initiale.'),
 ('1956-nsu-supermax','https://cybermotorcycle.com/gallery/nsu-supermax/NSU-1956-Supermax-Cat-02.htm','La période de fabrication explicitement décrite de la Supermax comprend 1961. Continuité sans nouvelle fiche ni transfert de spécifications d’un autre exemplaire.'),
 ('1960-ariel-arrow','https://carsd.bonhams.com/auction/25384/lot/264/1965-ariel-247cc-arrow-super-sports-frame-no-t35445g-engine-no-t9459-s/','L’historique distingue la révision de l’Arrow standard pour 1961 et l’ajout de la Super Sports. Une attestation conserve l’Arrow standard sans lui attribuer les caractéristiques de la Golden Arrow.')]:
 v=next(v for v in before['vehicles'] if v['id']==mid);original=next(s for s in before['sources'] if s['url']==url);k='continued-range-'+original['id'];c['sources'][k]={f:value for f,value in original.items() if f not in ['id','confirmed_fields']};annual(v,[k],note)
k='hawk-us';annual(next(v for v in before['vehicles'] if v['id']=='1960-honda-cb72'),[k],'Honda documente la CB72 HAWK250 dans la gamme américaine de 1961. Continuité de la famille présentée et fabriquée au Japon en 1960 ; les spécifications japonaises et américaines ne sont pas automatiquement assimilées.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1961<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1961. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1961.json',c);write('data/research-1961.json',dict(id='historical-1961-v1',title='Inventaire annuel 1961',start=1961,end=1961,consulted_at='2026-12-23',references=refs))
print('1961:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
