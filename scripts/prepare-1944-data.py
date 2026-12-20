#!/usr/bin/env python3
"""Build a bounded 1944 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-250-before-1944.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-19',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1944-2026-12-19',previous_source_id=old['id'],notes='Notice historique réévaluée pour1944 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1944,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1944',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-19'))
k=source('cushman53','https://stfrancismotorcyclemuseum.org/1944-military-airborne-53','Cushman Military Airborne 53 — exemplaire de 1944 et début de fabrication','St. Francis Motorcycle Museum')
add('1944-cushman-53','Cushman','Model 53 Airborne','États-Unis',k,'Le musée de St. Francis conserve un Cushman Airborne 53 de 1944 et situe le début de fabrication militaire cette même année. Ce scooter était conçu pour le transport par planeur ou le largage sous parachute. L’attelage à une remorque ne le transforme pas en tricycle ; les équipements d’un exemplaire restauré ne définissent pas toutes les livraisons.',dict(cylinders=1),maker='Cushman Motor Works',dates=dict(production_start_year=1944))
k=source('nz350-1','https://dkw-nz.net/en/dkw-history','DKW NZ350-1 — modifications de production au début de 1944','DKW NZ — archives techniques spécialisées','B','archive')
add('1944-dkw-nz350-1','DKW','NZ 350-1 — série militaire','Allemagne',k,'Les archives techniques DKW NZ situent au début de 1944 la transformation de la NZ350/1943 en NZ350-1, avec carter en fonte et d’autres modifications. Cette version reste distincte de la NZ350 initiale de 1939 déjà inventoriée et de la RT125-1 militaire. Les légendes photographiques donnant une période plus large ne remplacent pas la chronologie technique.',dates=dict(production_start_year=1944))
k=source('nz-identification','https://dkw-nz.net/sites/default/files/10.how_to_identify_your_dkw_nz.pdf','Identifier une DKW NZ — numéros de cadre NZ350-1 pour 1944 et référence à la notice usine 328','DKW NZ — guide d’identification','B','archive')
c['models'][-1]['sources'].append(k)
k=source('chief1944','https://www.americanswedish.org/sites/default/files/PR/2015_Indian_Motorcycles_PR.pdf','Exposition Indian Motorcycles — Chief militaire de 1944 avec side-car','American Swedish Historical Museum')
add('1944-indian-chief','Indian','Chief — famille de 1944','États-Unis',k,'L’American Swedish Historical Museum documente une Indian Military Chief de 1944 avec side-car dans son exposition de 2015. La fiche représente la famille Chief pour cette année, distincte des Scout, 741 et Four déjà présentes. La photo d’une Chief en configuration civile illustre une autre configuration de la famille et ne certifie pas les équipements de la machine militaire du musée.')
for m in c['models']:m['specializations']=['military']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1944-'+v['id'],vehicle_id=v['id'],year=1944,sources=keys,historical_status='production',specializations=list(v.get('specializations',[])),note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1944',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-19'))
# Exact museum examples or an official published vehicle entry, without creating duplicates.
for mid,k,url,title,org,note in [
 ('1940-bsa-wm20','m20-1944','https://en.rcamuseum.com/wp-content/uploads/2019/04/Barrage-Apr-2019.pdf','Barrage avril 2019 — BSA M20 de 1944 dans la collection','Royal Canadian Artillery Museum','Le musée de l’Artillerie canadienne identifie une BSA M20 de 1944 dans sa collection. La famille militaire existante est réutilisée sans remplacer ses caractéristiques.'),
 ('1942-triumph-3hw','3hw-1944','https://www.nationalmotorcyclemuseum.co.uk/bike-of-the-month-the-1944-triumph-3hw/','Triumph 3HW — exemplaire livré entre juin et décembre 1944','National Motorcycle Museum, Royaume-Uni','Le musée décrit une 3HW du contrat S5340, livré entre juin et décembre 1944. Les équipements de ce survivant ne sont pas transposés aux premières séries de 1942.'),
 ('1941-matchless-g3l','g3l-1944','https://media.goodwood.com/globalassets/pdfs/motorsport/revival/entry-list-31.8.23.pdf','Goodwood Revival 2023 — liste officielle, Matchless G3L de 1944, Colin Ellis, p.37','Goodwood','La liste officielle Goodwood attribue 1944 à la G3L de Colin Ellis. Attestation limitée à cette datation publiée ; elle ne définit ni le premier prototype ni les équipements des G3L de 1941.')]:
 source(k,url,title,org,'B','archive' if k=='g3l-1944' else 'museum')
 annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note)
 c['attestations'][-1]['specializations']=['military']
k=source('wla1944','https://smworld.us/motorcycles/','Collection Motorworld — Harley-Davidson WLA de 1944','Sheianov’s Motorworld')
annual(next(v for v in before['vehicles'] if v['id']=='1940-harley-wla'),[k],'L’inventaire du musée Motorworld présente une WLA de 1944. Attestation annuelle de la famille existante ; le préfixe 42WLA ne constitue pas à lui seul une preuve de fabrication en 1942.')
c['attestations'][-1]['specializations']=['military']
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1944<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend 1944. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1944.json',c);write('data/research-1944.json',dict(id='historical-1944-v1',title='Inventaire annuel 1944',start=1944,end=1944,consulted_at='2026-12-19',references=refs))
print('1944:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
