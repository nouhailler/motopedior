#!/usr/bin/env python3
"""Publish five inspected 1975 views in isolated staging, never over the library."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1975-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1975.json').read_text())['models']
picks={
 '1975-honda-gl1000':[
  ('File:Honda Gold Wing GL1000 1975 Barber.jpg','exact','GL1000 donnée 1975 au Barber Vintage Motorsports Museum, photographiée par Silosarg en 2011. Quatre-cylindres de première génération sans grand carénage ; pas une GL1100 ni une Gold Wing six-cylindres. Restauration et authenticité de chaque accessoire non certifiées.'),
  ('File:1975 Honda GL1000 Gold Wing.JPG','exact','Autre vue de GL1000 donnée 1975, photographiée par Dennis Bratland au salon de Seattle en 2014. Moto entière privilégiée, visiteurs et machines voisines visibles ; photo contemporaine, pas photographie d’époque 1975.')],
 '1975-suzuki-re5':[
  ('File:Suzuki RE5 M2.JPG','exact','RE5 M donnée 1975, vue droite par Gtregs75. Premier type avec instrumentation caractéristique sous capot ouvrant ; pas le type A ultérieur à compteurs conventionnels. État de restauration et chaque pièce de livraison non certifiés.'),
  ('File:Suzuki RE5 M.JPG','exact','Vue avant de la RE5 M donnée 1975 du même photographe. Instrumentation et radiateur visibles ; monorotor Wankel, pas un monocylindre à piston. Le miroir et les accessoires de cet exemplaire ne certifient pas tous les marchés.')],
 '1975-ducati-900ss':[
  ('File:1975 Ducati 900 Super Sport Desmo.jpg','exact','900 Super Sport Desmo donnée 1975, vue extérieure de trois quarts avant par Calreyn88. Moteur à carters carrés et famille 900 identifiés ; pas une 750 Green Frame ni une moderne 900 Superlight. Numéros et authenticité de chaque pièce de restauration non certifiés.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1975-honda-gl1000','File:Flickr - ronsaunders47 - The Honda Gold Wing. GL 1000. 1974-79..jpg','Légende mêlant GL1000 et spécifications de Gold Wing six-cylindres/ABS modernes : pas une preuve technique. Vues identifiées 1975 au musée et à Seattle privilégiées.'),
 ('1975-suzuki-re5','File:1976 Suzuki RE-5 (type A), front left at Hershey 2019.jpg','Type A de 1976 à compteurs conventionnels, pas la première RE5 M de 1975 retenue.'),
 ('1975-suzuki-re5','File:1975SuzukiRE5.jpg','RE5 donnée 1975 mais stockage encombré et vue moins nette ; les deux vues M plus définies sont privilégiées, pas un rejet de licence.'),
 ('1975-ducati-900ss','File:1978 Ducati 900 NCR F1, front right, Greenwich 2019.jpg','Préparation NCR de compétition 1978, distincte de la 900 SS routière de 1975 ; données et équipements non transférés.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['editorialDecisions'].append(dict(modelId='1975-yamaha-tt500',approved=False,note='TT500 confirmée dans Yamaha Off-road Mania pour 1975, mais aucune photo correspondante validée dans recherches et catégories inspectées ; XT500/TT600 non substituées.'));c.write(repo/'data/photo-candidates-1975.json',a)
