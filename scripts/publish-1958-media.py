"""Publish individually reviewed Commons photographs in isolation from the existing library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
c.ROOT=Path('/tmp/mp1958-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1958.json').read_text())['models']
picks={
 '1958-honda-supercub-c100':[
  ('File:Honda super cub, 1st Gen. 1958, Left side.jpg','exact','Super Cub de première génération donnée comme 1958. Modèle C100 OHV identifié ; l’état exposé ne certifie pas chaque équipement de livraison. Les C50 OHC et les modèles modernes ne sont pas substitués.'),
  ('File:Honda super cub, 1st Gen. 1958, Front Perspective View.jpg','exact','Vue avant du même modèle de première génération donné comme 1958. La photo complète la vue latérale, sans établir la date du premier prototype.')],
 '1958-ariel-leader':[
  ('File:Ariel Leader 1961 - Flickr - mick - Lumix.jpg','approximate','Ariel Leader donnée comme 1961 : autre millésime que le début de fabrication de 1958. Carénage, pare-brise, clignotants et accessoires de cet exemplaire ne certifient pas l’équipement des premières séries. L’Arrow est un modèle distinct.')],
 '1958-bsa-c15':[
  ('File:C15 rh.JPG','approximate','C15 Star donnée comme 1959. Cette appellation de millésime ne prouve pas une construction individuelle en 1958, année des premières ventes. Les accessoires et la restauration ne sont pas certifiés ; les C15T et SS80 sont écartées.'),
  ('File:C15 lh.JPG','approximate','Vue gauche de la C15 Star donnée comme 1959. Autre millésime explicite ; l’année de fabrication exacte de l’exemplaire et les équipements de première livraison ne sont pas déduits de la photo.')],
 '1958-honda-dream-cs71':[
  ('File:Honda Dream CS71.jpg','exact','Dream CS71 donnée comme 1958 au Honda Collection Hall. Les échappements relevés correspondent au modèle ; la photo ne certifie pas chaque équipement d’origine ni la toute première construction. Les C70, CS76 et CB72 restent distinctes.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-22','note':picks[m['id']][0][2],
 'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='published-finalists',queryMethod='imageinfo-by-title',candidates=finalists));c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
