#!/usr/bin/env python3
"""Build a bounded 1941 batch plus sourced continuities, without copying old specifications."""
import json
from pathlib import Path
R=Path(__file__).resolve().parents[1]
def read(p):return json.loads((R/p).read_text())
def write(p,d):(R/p).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
before=read('data/migrations/catalogue-236-before-1941.json');c=dict(sources={},models=[],attestations=[]);refs=[]
def source(key,url,title,org,grade='B',kind='museum'):
 c['sources'][key]=dict(url=url,title=title,organization=org,author=None,published_at=None,consulted_at='2026-12-15',reliability=grade,type=kind)
 old=next((s for s in before['sources'] if s['url']==url),None)
 if old and old['reliability']>grade:c['sources'][key].update(review_revision='1941-2026-12-15',previous_source_id=old['id'],notes='Notice historique réévaluée pour1941 ; appréciation antérieure conservée sans écrasement.')
 return key
def add(mid,brand,name,country,key,note,technical=None,maker=None,dates=None):
 c['models'].append(dict(id=mid,manufacturer=maker or brand,brand=brand,name=name,origin_country=country,status='production',description=note,construction=dict(year=1941,precision='exact',note=note),sources=[key],technical=technical or {},**({'dates':dates} if dates else {})))
 refs.append(dict(reference=f'{len(refs)+1:03}',name=brand+' '+name,requested_year='1941',region=country,decision='added',assessment='confirmed',vehicle_id=mid,group='motorcycle',source_keys=[key],note=note,reviewed_at='2026-12-15'))
k=source('r75','https://bmbikes.bmw-club.org.uk/PDF%20Downloads/R75sidecarunitSpec.pdf','BMW R75 Sidecar Unit — fabrication à partir de 1941','BM Bikes / BMW Club','B','archive')
add('1941-bmw-r75','BMW','R 75 — attelage militaire','Allemagne',k,'La documentation BMW Club situe le début de fabrication de la R75 militaire en 1941. Ce boxer de 745 cm³ entraîne un attelage avec roue de side-car motrice. Cette R75 reste distincte de la R71 et des R75/5, R75/6 et R75/7 d’après-guerre ; le side-car ne constitue pas un modèle de tricycle indépendant.',dict(displacement_cc=745,cylinders=2,engine_type='Bicylindre boxer quatre-temps à soupapes en tête'),dates=dict(production_start_year=1941))
k=source('ks750','https://www.wehrmachtsgespann.de/news/merkbl/GB-Merkbl/097-Fgst-Nr-KS750-gb.htm','Zündapp KS750 — numéros de châssis et fabrication de 1941','Hans-Peter Hommes — archives techniques de restauration','B','archive')
add('1941-zundapp-ks750','Zündapp','KS 750','Allemagne',k,'L’archive technique de Hans-Peter Hommes documente 288 KS750 construites en 1941 et leurs plages de numéros. Cet attelage à bicylindre opposé reste distinct de la KS600 et de la BMW R75. La fabrication de 1941 ne fixe pas la date exacte du premier prototype ; les assemblages d’après-guerre ne sont pas ajoutés à une période continue supposée.',dict(cylinders=2,engine_type='Bicylindre opposé quatre-temps'),dates=dict(production_start_year=1941))
k=source('g3l','https://collection.nam.ac.uk/detail.php?acc=1998-09-54-1','Matchless G3L — entrée en service en 1941, exemplaire muséal circa1942','National Army Museum')
add('1941-matchless-g3l','Matchless','G3L — fourche télescopique','Royaume-Uni',k,'Le National Army Museum documente l’entrée en service de la G3L en 1941 après le projet de 1940. Son monocylindre de 347 cm³ est associé à une fourche Teledraulic. Cette évolution est distincte de la G3/WO à fourche à parallélogramme ; l’exemplaire du musée est daté circa1942 et n’est pas redaté en 1941.',dict(displacement_cc=347,cylinders=1,engine_type='Monocylindre quatre-temps à soupapes en tête'),maker='Matchless Motorcycles (Colliers) Limited')
k=source('741','https://www.classicmotorcycle.co.uk/indian-model-741/','Indian741 — exemplaire de Paul Preston daté 1941 par le préfixe GDA','The Classic MotorCycle','B','documented_private_collection')
add('1941-indian-741','Indian','741 — Scout militaire','États-Unis',k,'L’essai spécialisé identifie une Indian741 de 1941 par le préfixe moteur GDA. Cette famille militaire à bicylindre en V est distincte de la Junior Scout et de la Sport Scout. L’exemplaire de Paul Preston a été civilisé et son moteur modifié à 596 cm³ : cette cylindrée n’est pas importée comme caractéristique d’origine.',dict(cylinders=2,engine_type='Bicylindre en V à soupapes latérales'))
k=source('m72','https://www.vhu.sk/motocykel-m-72-s-postrannym-vozikom/','M-72 — prototype et premières livraisons militaires en 1941','Vojenský historický ústav / VHM Piešťany','A','museum')
add('1941-mmz-m72','MMZ','M-72 — premières productions soviétiques','URSS',k,'L’institut historique militaire slovaque documente le prototype au printemps 1941 et les premières livraisons de série en août. La production initiale est moscovite ; la reprise à Irbit date de 1942. Cette M-72 reste distincte de la BMW R71 et des M-72M de 1956–1960, dont les caractéristiques ne sont pas transposées à 1941.',dict(cylinders=2,engine_type='Bicylindre boxer quatre-temps'),maker='Usine motocycliste de Moscou (MMZ)',dates=dict(prototype_year=1941,production_start_year=1941))
k=source('m72-gryf','https://muzeumgryf.pl/eksponaty/motocykl-m-72/','M-72 — assemblages à Moscou durant l’été 1941','Muzeum Techniki Wojskowej GRYF')
c['models'][-1]['sources'].append(k)
k=source('rt125','https://motomuseum-hostalek.cz/index.php?grhead=2&id_art=944&id_group=8&nav=01&t=_art_print','DKW RT125 — première série de 1940–1941','Jihočeské motocyklové museum','B','archive')
add('1941-dkw-rt125','DKW','RT 125 — première série','Allemagne',k,'Le musée de České Budějovice situe cette première série de RT125 en 1940–1941. Ce monocylindre deux-temps dispose d’une boîte à trois rapports. La présentation de 1940 reste distincte de la construction documentée pour 1941 ; les RT125-1 militaires et les versions d’après-guerre ne sont pas confondues avec cette série civile.',dict(cylinders=1,engine_type='Monocylindre deux-temps',gears=3),dates=dict(production_start_year=1940,production_end_year=1941))
for m in c['models']:m['specializations']=['road'] if m['id']=='1941-dkw-rt125' else ['military']
handled=set()
def annual(v,keys,note):
 c['attestations'].append(dict(id='construction-1941-'+v['id'],vehicle_id=v['id'],year=1941,sources=keys,historical_status='production',specializations=[],note=note));handled.add(v['id'])
 refs.append(dict(reference=f'{len(refs)+1:03}',name=next((m['name'] for m in before['manufacturers'] if m['id']==v['manufacturer_id']),'')+' '+v['name'],requested_year='1941',region=v['origin_country'],decision='existing',assessment='existing',vehicle_id=v['id'],group='motorcycle',source_keys=keys,note=note,reviewed_at='2026-12-15'))
# Reuse existing families for explicit1941 examples and verified model chronology.
for mid,k,url,title,org,note,uses in [
 ('1936-harley-el','el1941','https://nationalmcmuseum.org/2019/07/19/dan-auerbachs-unique-old-harley-davidson-knuckleheads/','EL — exemplaire de1941 dans la collection Dan Auerbach','National Motorcycle Museum','Le musée identifie une EL de1941 dans la collection Dan Auerbach. La fiche existante est réutilisée sans transposer les accessoires.',['road']),
 ('1940-bsa-wm20','m20-1941','https://nationalmcmuseum.org/2018/05/25/1941-bsa-w-m20/','BSA W-M20 — exemplaire muséal de1941','National Motorcycle Museum','Le musée conserve une W-M20 de1941. Attestation annuelle pour la famille existante, sans remplacer les spécifications antérieures.',['military']),
 ('1940-royal-enfield-wdc','wdc-1941','https://remingtonreynolds.emuseum.com/objects/147004/1941-royal-enfield-wdco','WD/C — chronologie de production1940–1941 distincte de la WD/CO','Reynolds-Alberta Museum','La notice du musée situe la production de la WD/C pendant les deux années suivant son introduction en1940, avant son remplacement en1942. La date1941 de la WD/CO du musée est contradictoire avec ce texte et ne crée pas de nouvelle fiche WD/CO vérifiée.',['military'])]:
 source(k,url,title,org);annual(next(v for v in before['vehicles'] if v['id']==mid),[k],note);c['attestations'][-1]['specializations']=uses
for v in before['vehicles']:
 a=v['dates']['production_start_year'];z=v['dates']['production_end_year']
 if v['id'] in handled or not v['existence_verified'] or v['review']['status']!='verified' or not(a.get('verified') and z.get('verified')) or a.get('year') is None or z.get('year') is None or not(a['year']<=1941<=z['year']):continue
 sources=[next((s for s in before['sources'] if s['id']==sid),None) for sid in dict.fromkeys(a['source_ids']+z['source_ids'])]
 if not sources or any(not s or s['reliability']not in ['A','B'] or s['type']in ['patent','iconographic'] for s in sources):continue
 keys=[]
 for s in sources:
  k='continued-'+s['id'];c['sources'][k]={key:value for key,value in s.items() if key not in ['id','confirmed_fields']};keys.append(k)
 annual(v,keys,f"La période de fabrication déjà documentée {a['year']}–{z['year']} comprend1941. Continuité de famille, sans création d’un millésime ni copie des caractéristiques d’un autre exemplaire.")
write('data/verified-1941.json',c);write('data/research-1941.json',dict(id='historical-1941-v1',title='Inventaire annuel 1941',start=1941,end=1941,consulted_at='2026-12-15',references=refs))
print('1941:',len(c['models']),'fiches et',len(c['attestations']),'continuités')
