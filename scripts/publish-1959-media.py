"""Publish individually reviewed Commons photographs in isolation from the existing library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
c.ROOT=Path('/tmp/mp1959-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1959.json').read_text())['models']
picks={
 '1959-honda-cb92':[
  ('File:Benry cb92 super sports honda collection hall.JPG','exact','CB92 Super Sports identifiée au Honda Collection Hall. Le modèle est identifié mais le millésime individuel et chaque équipement ne sont pas certifiés ; la C92 utilitaire n’est pas utilisée à sa place.'),
  ('File:Honda CB92 Benly Supersport 125cc.JPG','approximate','CB92 donnée comme 1961 : autre millésime. Les accessoires et la restauration de cet exemplaire ne prouvent pas la configuration des premières machines de 1959.')],
 '1959-yamaha-yds1':[
  ('File:Yamaha Sports 250S YDS-1.jpg','exact','Sports 250S YDS-1 donnée comme 1959 au Honda Collection Hall. Vue du modèle routier avec phare ; elle n’est pas assimilée à la version de course Asama ni aux YDS-2 et YDS-3.')],
 '1959-ducati-200elite':[
  ('File:Ducati Elite 200cc (1960) f164.jpg','approximate','Elite 200 donnée comme 1960 à Zamora : autre millésime. Version précise et origine de fabrication de cet exemplaire non certifiées ; le réservoir, les garde-boues et la restauration ne prouvent pas la configuration italienne initiale de 1959.'),
  ('File:Ducati Elite 200cc 1960 (4155855533).jpg','approximate','Elite 200 donnée comme 1960 : autre millésime et autre exemplaire. La photo illustre la famille, sans certifier la provenance industrielle ni les équipements de la première série ; les Mototrans explicitement identifiées restent distinctes.')],
 '1959-honda-rc142':[
  ('File:Honda RC142.jpg','approximate','RC142 de musée décrite comme restaurée, représentant la machine de 1959 de Naomi Taniguchi. Cette présentation peut comporter une restauration ou une reconstitution ; elle ne prouve pas la survivance d’un original intact. La CB92 routière et la RC143 restent distinctes.'),
  ('File:Honda RC142 rear-right Honda Collection Hall.jpg','approximate','Vue arrière d’une RC142 exposée au Honda Collection Hall et donnée comme 1959. Exemplaire restauré ou reconstitué, sans certification de toutes les pièces d’origine ni des performances de la machine engagée au TT.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],
 'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
reviews['1959-yamaha-yds1']['photos'].append(dict(fileTitle='File:YAMAHA YDS-1 1959 Yamaha Communication Plaza.jpg',approved=False,match='none',note='Configuration de course visible : plaque numéro 1 et absence du phare routier. Malgré le titre YDS-1, cette vue ne certifie pas le modèle de série et n’est pas substituée à la routière.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='published-finalists',queryMethod='imageinfo-by-title',candidates=finalists));c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
