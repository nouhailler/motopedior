#!/usr/bin/env python3
"""Build a bounded 1933 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-189-before-1933.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-09',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1933-2026-12-09',previous_source_id=old['id'],notes='Notice historique réévaluée pour1933 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1933,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1933',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-09'))
key=source('k800','https://artsandculture.google.com/story/legenden-in-chrom-und-stahl-%E2%80%93-die-motorradhochburg-n%C3%BCrnberg-museum-for-industrial-culture-nuremberg/LAVxyFEdYeKLIA?hl=de','Zündapp K800 — exemplaire construit en 1933','Museum Industriekultur, Museen der Stadt Nürnberg')
add('1933-zundapp-k800','Zündapp','K 800','Allemagne',key,'Le musée de Nuremberg identifie une K800 construite en 1933. Ce quatre-cylindres appartient à la nouvelle gamme à transmission par arbre ; l’attelage éventuel ne constitue pas un modèle supplémentaire.',dict(cylinders=4))
key=source('mov','https://velocetteowners.com/velocette-models/','MOV — histoire et fabrication','Velocette Owners Club / Dave Masters','B','historical_book')
add('1933-velocette-mov','Velocette','MOV','Royaume-Uni',key,'Le club documente la fabrication de la MOV à partir de 1933 et la vente du premier moteur M1 en octobre de cette année. Cette 248 cm³ à soupapes en tête ouvre la série M ; elle reste distincte de la GTP à deux temps. La production a connu une interruption pendant la guerre.',dict(displacement_cc=248,cylinders=1,engine_type='Quatre-temps à soupapes en tête',gears=4),maker='Veloce Ltd',dates=dict(production_start_year=1933))
key=source('1150','https://nationalmcmuseum.org/2021/06/04/1933-brough-superior-11-50/','1933 Brough-Superior 11/50','National Motorcycle Museum')
add('1933-brough-1150','Brough Superior','11/50','Royaume-Uni',key,'Le National Motorcycle Museum documente une 11/50 de 1933 dotée d’un moteur JAP à soupapes latérales. Cette grande routière est distincte de la SS80 déjà présente. La notice décrit l’exemplaire conservé, sans fixer la date exacte du premier modèle.',dict(displacement_cc=1096,cylinders=2,engine_type='Bicylindre en V à 60°, quatre-temps à soupapes latérales',gears=4))
c['models'][-1]['mechanical_details']=dict(engine_manufacturer='JAP')
key=source('marvel','https://www.magacin.dk/wp-content/uploads/2021/06/S-26514-0-4.pdf#page=151','The Summer Sale 2021 — lot 714, Excelsior 1933, collection NMM','Bonhams / collection National Motorcycle Museum','B','documented_private_collection')
add('1933-excelsior-mechanical-marvel','Excelsior (Royaume-Uni)','Mechanical Marvel 250','Royaume-Uni',key,'Le dossier décrit les machines d’usine engagées au TT 1933 et leur moteur Blackburne à quatre soupapes radiales. L’exemplaire de musée TT22 / BTD104 est un remontage restauré à partir de pièces d’époque, pas une machine de 1933 restée intacte. La famille de compétition ne se confond pas avec la Manxman ultérieure.',dict(displacement_cc=250),maker='Excelsior (Royaume-Uni)')
c['models'][-1]['specializations']=['competition'];c['models'][-1]['status']='limited_production';c['models'][-1]['mechanical_details']=dict(engine_manufacturer='Blackburne')
key=source('motoplane','https://amklassiek.nl/indian-motoplane-1933-schepping-van-volmaaktheid-voor-jelle/2022/05/16/','Indian Motoplane (1933) — collection De Veteraan','Auto Motor Klassiek / Dirk de Jong','B','specialist_press')
add('1933-indian-motoplane','Indian','Motoplane','États-Unis',key,'Le reportage présente la Motoplane de 1933 conservée dans la collection De Veteraan, aux Pays-Bas. Ce bicylindre sportif doit être distingué de la Standard Scout et de la Sport Scout ultérieure. Les quantités produites et le jour de première construction restent non renseignés.',dict(cylinders=2))
key=source('bicilindrica','https://guzzitek.org/guzzistoire/presse/MotoGuzzi-VehiculesHistoriques_I-F-GB-D.pdf#page=13','Museo Moto Guzzi — 500 Bicilindrica, dossier du centenaire','Museo Moto Guzzi / communiqué Piaggio reproduit par Guzzitek','B','museum')
add('1933-guzzi-bicilindrica','Moto Guzzi','500 Bicilindrica','Italie',key,'Le dossier du musée situe les débuts en course de la Bicilindrica à Rome le 15 octobre 1933 avec Omobono Tenni, puis une victoire à Naples en décembre. Cette machine de compétition évoluera jusqu’en 1951. Les caractéristiques des versions tardives ne sont pas attribuées à l’exemplaire initial.',dict(cylinders=2))
c['models'][-1]['specializations']=['competition'];c['models'][-1]['status']='limited_production'
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1933-'+v['id'],vehicle_id=v['id'],year=1933,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1933',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-09'))
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1933<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1933. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1933.json',c);write('data/research-1933.json',dict(id='historical-1933-v1',title='Inventaire annuel1933',start=1933,end=1933,consulted_at='2026-12-09',references=refs))
print('1933:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
