#!/usr/bin/env python3
"""Build a bounded 1950 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-273-before-1950.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-21',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1950-2026-12-21',previous_source_id=old['id'],notes='Notice historique réévaluée pour1950 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1950,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1950',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-21'))
k=source('r25','https://bmbikes.bmw-club.org.uk/specpages/R25.htm','BMW R25 — fabrication 1950–1951','Phil Hawksley / BMW Club UK','B','archive')
add('1950-bmw-r25','BMW','R 25 — première série','Allemagne',k,'La fiche technique du BMW Club UK documente la R25 produite de 1950 à 1951, avec un monocylindre de 247 cm³ et quatre rapports. La suspension arrière la distingue de la R24. Les R25/2 et R25/3, ultérieures, ne sont pas assimilées à cette première série.',dict(displacement_cc=247,cylinders=1,engine_type='Monocylindre quatre-temps',gears=4),dates=dict(production_start_year=1950,production_end_year=1951))
k=source('r25-bmw','https://www.bmwgroup-classic.com/en/services/spare-parts/bmw-motorcycle.html','BMW Classic — remplacement de la R24 par la R25 en 1950','BMW Group Classic','A','archive')
c['models'][-1]['sources'].append(k)
k=source('r512','https://bmbikes.bmw-club.org.uk/specpages/R51-2.htm','BMW R51/2 — fabrication 1950–1951','Phil Hawksley / BMW Club UK','B','archive')
add('1950-bmw-r51-2','BMW','R 51/2','Allemagne',k,'Le BMW Club UK situe la fabrication de la R51/2 entre 1950 et 1951. Ce boxer de 494 cm³ à quatre rapports marque le retour du bicylindre BMW après-guerre. Il demeure distinct de la R51 d’avant-guerre et de la R51/3 ultérieure.',dict(displacement_cc=494,cylinders=2,engine_type='Bicylindre boxer quatre-temps',gears=4),dates=dict(production_start_year=1950,production_end_year=1951))
k=source('r512-archive','https://bmbikes.bmw-club.org.uk/photopages/photosr51-2.htm','R51/2 — courrier des archives BMW : construction du châssis520716 le5 décembre1950','BMW Club UK / courrier des archives BMW','B','archive')
c['models'][-1]['sources'].append(k)
k=source('falcone','https://www.moto-collection.org/moto-collection/fmd-moto-Moto_Guzzi-10056.htm','Moto Guzzi Falcone — première série de 1950','François-Marie Dumas / Moto Collection','B','archive')
add('1950-moto-guzzi-falcone','Moto Guzzi','Falcone — première série','Italie',k,'Moto Collection documente la Falcone apparue en 1950, à monocylindre horizontal quatre-temps et volant moteur extérieur. La première série sportive précède la différenciation des Sport et Turismo. Les spécifications détaillées des versions 1951 et suivantes et le Nuovo Falcone ultérieur ne sont pas attribués à la série initiale.',dict(displacement_cc=500,cylinders=1,engine_type='Monocylindre horizontal quatre-temps'),dates=dict(production_start_year=1950))
k=source('a10','https://www.bsaownersclub.co.uk/bsa-1950-2','Gamme BSA1950 — A10 Golden Flash','BSA Owners Club','B','archive')
add('1950-bsa-a10-golden-flash','BSA','A10 Golden Flash — premières séries','Royaume-Uni',k,'Le catalogue de la gamme BSA1950 conservé par le BSA Owners Club recense l’A10 Golden Flash. Cette famille 650 reste distincte de l’A7 et des A10 sportives ultérieures. Les différentes parties-cycle et équipements des années suivantes ne sont pas généralisés à 1950.',maker='Birmingham Small Arms Company')
k=source('a10-dating','https://www.bsaownersclub.co.uk/machine_dating/year_listings_print.pdf','Registre de datation BSA — A10 Golden Flash650 en 1950','BSA Owners Club','B','archive')
c['models'][-1]['sources'].append(k);c['models'][-1]['technical']={'displacement_cc':650};c['models'][-1]['technical_sources']={'displacement_cc':k}
for m in c['models']:m['specializations']=['road']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1950-'+v['id'],vehicle_id=v['id'],year=1950,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1950',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-21'))
for mid,note in [('1945-bsa-b31','La gamme BSA1950 documente la B31, sans création d’une nouvelle fiche de millésime.'),('1948-bsa-bantam-d1','La gamme BSA1950 comporte la D1 standard et la variante à suspension arrière. La famille existante est réutilisée sans recopier les équipements de cette variante.')]:
 annual(next(v for v in before['vehicles'] if v['id']==mid),['a10'],note)
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1950<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1950. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1950.json',c);write('data/research-1950.json',dict(id='historical-1950-v1',title='Inventaire annuel 1950',start=1950,end=1950,consulted_at='2026-12-21',references=refs))
print('1950:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
