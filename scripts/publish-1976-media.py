#!/usr/bin/env python3
"""Publish six inspected 1976-family views in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1976-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1976.json').read_text())['models']
picks={
 '1976-yamaha-xt500':[
 ('File:1976 Yamaha XT500.JPG','exact','XT500 donnée 1976 au Yamaha Communication Plaza, par Rainmaker47. Moto entière de première génération ; photographie contemporaine de musée, pas photographie de 1976. Authenticité de chaque pièce de restauration non certifiée.'),
 ('File:YAMAHA XT500 1976 Yamaha Communication Plaza.jpg','exact','Autre vue de XT500 donnée 1976 au Yamaha Communication Plaza, par PekePON. Plaque et décor de musée visibles ; pas une TT500 ni une préparation de rallye ultérieure.')],
 '1976-suzuki-gs750':[
 ('File:SUZUKI GS750E (Front).JPG','approximate','GS750E au musée Suzuki, par Coup final, déclarée dans le domaine public par son auteur. Illustration de la famille, millésime non certifié : version E et double disque visibles ne prouvent pas la configuration de la GS750 initiale de 1976. Suzuki date le double disque de janvier 1978 et les roues moulées GS750E de juillet 1978 ; aucun équipement ultérieur transféré aux données 1976.')],
 '1976-bmw-r100rs':[
 ('File:BMW R100RS.jpg','approximate','R100RS donnée explicitement 1977 par JanH015, avec carénage intégral et roues à rayons. Illustration de la première série, autre millésime que la fiche 1976. Pas une Monolever ni une machine de record Nardò ; authenticité de chaque équipement non certifiée.')],
 '1976-yamaha-gx750':[
 ('File:Yamaha XS 750.jpg','approximate','XS750 d’export par Piero at Dutch Wikipedia, millésime non précisé. Jantes moulées, échappement 3-en-2 et accessoires visibles : illustration de famille GX/XS750, pas preuve de la configuration japonaise initiale GX750 de 1976 à rayons. Puissance et équipements export ou GX750II non transférés.'),
 ('File:Yamaha GX750 - Kawasaki 650 W1 SA (23110313250).jpg','approximate','Vue de groupe au musée de Komatsu par 先従隗始, sous CC0 : GX750 donnée 1976 à GAUCHE, partiellement masquée, Kawasaki W1 SA donnée 1971 à DROITE. Cette dernière n’est pas une GX750 ; sa date et ses caractéristiques ne sont pas transférées. Vue secondaire de contexte, identification et composition moins lisibles que la vue principale XS750.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1976-suzuki-gs750','File:GS750 IMG 20141123 123957b.jpg','GS750E fortement modifiée : freinage, échappement, bras oscillant et amortisseurs non originaux selon métadonnées. Ne prouve pas la configuration initiale de 1976 ; vue de musée privilégiée.'),
 ('1976-suzuki-gs750','File:SUZUKI GS 750D vor Startturm Solitude Glemseck Aug 2020.jpg','Moto occupant une petite partie du cadrage dominé par le bâtiment ; millésime individuel non établi. Vue de musée plus lisible privilégiée.'),
 ('1976-yamaha-gx750','File:Yamaha XS 750 (re.) u. Kreidler-Eigenbau (Foto Sp) (cropped).JPG','Recadrage incomplet montrant surtout la moitié arrière, exemplaire donné 1977–1980. Pas une vue entière de la GX750 japonaise initiale.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1976.json',a)
