"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
c.ROOT=Path('/tmp/mp1956-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1956.json').read_text())['models']
picks={
 '1956-bmw-r26':[
  ('File:Motorrad von BMW R26.JPG','exact','BMW R26 identifiée par le titre Commons. Le millésime individuel et tous les équipements ne sont pas confirmés ; la photo ne certifie pas chaque détail de livraison de 1956.')],
 '1956-bmw-r60':[
  ('File:Motorrad BMW R60.JPG','approximate','Photo intitulée BMW R60. Le millésime et la distinction R60/R60-2 ne sont pas confirmés : illustration apparentée, pas une preuve de la configuration initiale de 1956. Les caractéristiques de la fiche viennent de BMW Group Classic.')],
 '1956-norton-dominator99':[
  ('File:1959 Norton Dominator Model 99 motorcycle left hand side.jpg','approximate','Dominator99 donnée comme 1959 : même famille, autre millésime. Les évolutions de boîte et d’équipement électrique postérieures à 1956 ne sont pas projetées sur la fiche. Ce n’est pas une preuve de la configuration de première série.'),
  ('File:1959 Norton Dominator Model 99 motorcycle right hand side.jpg','approximate','Vue droite du modèle99 donné comme 1959. Autre millésime ; état restauré et équipements ne certifient pas la livraison de 1956. Les 88, 99SS et Dominator650 restent distinctes.')],
 '1956-nsu-supermax':[
  ('File:NSU Supermax 1957 02.jpg','approximate','Supermax donnée comme 1957, photographiée au Speichenmuseum : autre millésime. La couleur, les accessoires et la restauration de cet exemplaire ne certifient pas la configuration de 1956. Les versions Sport ou 300 ne sont pas assimilées.'),
  ('File:NSU Supermax, Bj. 1957, Hinterradschwinge (2011-09-24 Mayen).JPG','approximate','Détail de la suspension arrière d’une Supermax donnée comme 1957. Vue de détail d’un autre millésime ; la datation historique et les caractéristiques de la fiche sont établies indépendamment de cette photo.')],
 '1956-yamaha-yc1':[]
}
missing='Aucune photo réutilisable identifiée avec certitude comme Yamaha YC-1 n’a été validée. Les YA-1, YD-1 et les résultats portant sur des instruments de musique ne sont pas utilisés à sa place.'
reviews={m['id']:{'reviewedAt':'2026-12-22','note':picks[m['id']][0][2] if picks[m['id']] else missing,
 'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
p['researchNotes']='Recherches par noms, catégories et préfixes. Commons a répondu too busy et HTTP429 ; reprise à cadence réduite après pause. Certains parcours ont été interrompus. Les résultats ne constituent pas un inventaire exhaustif et les candidats ne sont pas approuvés automatiquement.'
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
