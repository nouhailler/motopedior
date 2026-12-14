#!/usr/bin/env python3
"""Build a bounded 1932 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-183-before-1932.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-09',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1932-2026-12-09',previous_source_id=old['id'],notes='Notice historique réévaluée pour1932 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1932,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1932',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-09'))
key=source('r4','https://www.bmwgroup-classic.com/de/modelle/bmw-motorrad-klassiker/product-description-page.md-581-1.bmw-r-4.html','BMW R4 — Bauzeit1932–1937','BMW Group Classic','A')
add('1932-bmw-r4','BMW','R 4','Allemagne',key,'BMW documente la fabrication de la R4 de1932 à1937. Les séries annuelles ne créent pas de modèles supplémentaires ; les12ch initiaux ne sont pas remplacés par les14ch de1934.',dict(displacement_cc=398,cylinders=1,power_hp=12),dates=dict(production_start_year=1932,production_end_year=1937))
key=source('sport500','https://fahrzeugmuseum-chemnitz.de/sonderausstellungen/vom-arschwaermer-zum-stachelschwein-100-jahre-dkw-motorradbau/','100 JahreDKW — Sport500de1932','Museum für sächsische Fahrzeuge Chemnitz')
add('1932-dkw-sport500','DKW','Sport 500','Allemagne',key,'Le musée identifie une Sport500 de1932 dans son exposition2022. Les caractéristiques non données par cette notice restent inconnues ; la SB200de1937 présentée à côté est un autre modèle.')
key=source('bullet','https://www.royalenfield.org.uk/wp-content/uploads/2023/01/1933-Bullets-review.pdf','Motor Cycling,28septembre1932 — Bullet','Motor Cycling / Royal Enfield Owners Club','A','technical_publication')
add('1932-enfield-bullet','Royal Enfield','Bullet — première famille britannique','Royaume-Uni',key,'La revue contemporaine de septembre1932 documente les nouvelles Bullet destinées au millésime1933 et leur essai. Construction physique1932 et millésime1933 sont distincts. Les versions250/350/500 ne sont pas créées comme trois familles ; pas de transposition des Bullet modernes.',{})
key=source('sertum','https://www2.regione.sicilia.it/beniculturali/dirbenicult/info/pubblicazioni/ilruggitodellavelocita.pdf#page=147','Il ruggito della velocità — histoireSertum','Regione Sicilia — Beni culturali','B','historical_book')
add('1932-sertum-175vl','Sertum','175 VL','Italie',key,'La publication patrimoniale situe le début de fabricationSertum en1932 et décrit la175VL comme premier modèle. La Batua arrive ensuite : elle n’est pas assimilée à cette175. La date exacte du premier exemplaire demeure inconnue.',dict(displacement_cc=175,engine_type='Quatre-temps à soupapes latérales',gears=3),maker='Officine Meccaniche Fausto Alberti')
key=source('cv2','https://www.amicalegnomerhone.net/infoamic/ian11.htm','Recensement — CV2,années de construction1932–1938','Amicale Gnome & Rhône','B','archive')
add('1932-gnome-rhone-cv2','Gnome & Rhône','CV2','France',key,'Le recensement patrimonial distingue laCV2, construite de1932 à1938, des V2 et CM1 déjà enregistrées. Les22machines recensées ne sont pas un chiffre de production totale.',{},dates=dict(production_start_year=1932,production_end_year=1938))
key=source('minor','https://www.nationalmotorcyclemuseum.co.uk/product/roadtests-republished-volume-one-1930-1940-waltz-3408/','Roadtests Republished,vol1 — CalthorpeMinor,27juillet1932','National Motorcycle Museum / Bruce Main-Smith','B','historical_book')
add('1932-calthorpe-minor','Calthorpe','Ivory Minor','Royaume-Uni',key,'Le musée répertorie la reproduction d’un essai routier du27juillet1932 consacré à la250IvoryCalthorpeMinor. La bibliographie atteste ce modèle essayé en1932 ; elle ne fixe ni son premier exemplaire ni sa période complète de production.',dict(displacement_cc=250))
# Date-specific museum objects support two additional existing families.
explicit=[('1930-harley-v','https://www.youtube.com/watch?v=1xZFg7DRVF8','1932Harley-DavidsonV','Owls Head Transportation Museum','Le conservateur et le régisseur présentent la ModelV1932 de la collection ; fiche de famille conservée.'),('1930-harley-vl','https://nationalmcmuseum.org/2021/02/19/1932-harley-davidson-vl-jimmy-washburn-stunt-bike/','1932Harley-DavidsonVL — JimmyWashburn','National Motorcycle Museum','Exemplaire1932 modifié ultérieurement pour les cascades ; la préparation n’est pas un nouveau modèle usine.'),('1925-scott-flying-squirrel','https://www.dovertransportmuseum.org.uk/march-bike-of-the-month/','ScottFlyingSquirrel1932','Dover Transport Museum','Exemplaire de1932 conservé au musée ; les600cm³ de sa désignation ne remplacent pas les498cm³ de la fiche historique précédente.')]
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1932-'+v['id'],vehicle_id=v['id'],year=1932,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1932',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-09'))
for mid,url,title,org,note in explicit:
 v=next(v for v in before['vehicles'] if v['id']==mid);k=source('object-'+mid,url,title,org);annual(v,[k],note+' Attestation annuelle ; caractéristiques antérieures conservées.')
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1932<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1932. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1932.json',c);write('data/research-1932.json',dict(id='historical-1932-v1',title='Inventaire annuel1932',start=1932,end=1932,consulted_at='2026-12-09',references=refs))
print('1932:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
