#!/usr/bin/env python3
"""Publish the six visually inspected 1974 files in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1974-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1974.json').read_text())['models']
picks={
 '1974-honda-cb400four':[
  ('File:Honda Dream CB400 Four.jpg','exact','Dream CB400 Four donnée comme 1974 au musée, vue entière par Rikita. Première famille à échappement quatre-en-un, pas une CB400F2 ni une CB400 Super Four moderne. Authenticité individuelle des pièces et numéros non certifiée.'),
  ('File:Honda Dream CB400 Four honda collection hall.JPG','approximate','Autre vue de CB400F au Honda Collection Hall par Rainmaker47. Millésime de l’exemplaire non indiqué dans la légende, panneau d’exposition et motos voisines visibles ; réservée à la galerie, pas une preuve de date exacte.')],
 '1974-ducati-750ss':[
  ('File:1974 Ducati 750 Super Sport.jpg','exact','750 Super Sport donnée comme 1974, vue extérieure de trois quarts avant par Calreyn88. Cadre vert et carénage de première famille contrôlés visuellement ; pas une 750 GT ni une Formula 750 de course, numéros et restauration non certifiés.'),
  ('File:Autostadt Wolfsburg - motorrad ikonen - Ducati 750 Super Sport Desmo 1974 2 - Flickr - KlausNahr.jpg','exact','Détail du réservoir et du marquage Ducati Desmo de la 750 Super Sport donnée 1974 à l’Autostadt de Wolfsburg. Réservé à la galerie, pas une vue entière ni une preuve autonome des spécifications.')],
 '1974-yamaha-tz750':[
  ('File:Paris - Bonhams 2016 - Yamaha TZ 750 A course - 1974 - 001.jpg','exact','TZ750 A donnée comme 1974 à la vente Bonhams Paris 2016, vue entière par Thesupermat. Modèle de compétition client distingué de la 0W19 usine et des TZ750F/OW31 ultérieures ; authenticité de chaque pièce de course non certifiée.')],
 '1974-kawasaki-z400':[
  ('File:1974 Kawasaki KZ400 (USA) (cropped).jpg','exact','KZ400 personnelle de Zshutterbug donnée et photographiée en 1974 dans le Michigan. Recadrage du même tirage pour isoler la moto ; domaine public déclaré par l’auteur, pas déduit de l’âge. Lieu de prise de vue sans preuve du lieu d’assemblage ; pas une Z400J quatre cylindres ni une Z400 moderne.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1974-honda-cb400four','File:Honda CB Four 400 1971.JPG','Titre 1971 incompatible avec le lancement documenté de CB400 Four en décembre 1974 ; identification/millésime insuffisants pour la fiche initiale.'),
 ('1974-ducati-750ss','File:Paris - Bonhams 2017 - Ducati Formula 750 SS Course - 1974 - 001.jpg','Formula 750 SS de compétition préparée, distincte de la Green Frame routière ; aucun équipement de course transféré.'),
 ('1974-yamaha-tz750','File:1974 Yamaha TZ750.JPG','0W19 usine explicitée dans les métadonnées, pas une preuve de la configuration client et de sa puissance de série ; photo TZ750 A privilégiée.'),
 ('1974-kawasaki-z400','File:Kawasaki Z400J.jpg','Z400J quatre cylindres des années 1980, pas la KZ400 bicylindre de 1974.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['editorialDecisions'].append({'modelId': '1974-kawasaki-z400', 'fileTitle': 'File:Kawasaki KZ400 Twin.jpg', 'approved': False, 'note': 'Autre exemplaire de millésime inconnu, peinture/accessoires modifiés et original de 691 px seulement : pas d’amélioration suffisante face au document personnel daté 1974.'});c.write(repo/'data/photo-candidates-1974.json',a)
