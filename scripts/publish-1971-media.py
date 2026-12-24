#!/usr/bin/env python3
"""Publish the reviewed 1971 selection in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1971-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1971.json').read_text())['models']
picks={
 '1971-honda-cb500four':[
  ('File:Honda CB 500 K2 Four-001.jpg','approximate','CB500 Four K2 identifiée par le titre, évolution ultérieure de la famille. Photo de profil entier privilégiée ; millésime individuel et configuration japonaise initiale de 1971 non certifiés. Licence CC0 déclarée par le titulaire, pas déduite de l’âge du véhicule.'),
  ('File:Honda CB 500 Four (5).jpg','approximate','Détail du tableau de bord d’une CB500 Four donnée comme 1971. L’exemplaire associé aux autres vues du photographe porte des disques ajourés ajoutés et un guidon plus haut : équipements non généralisés à la livraison initiale. Détail réservé à la galerie.')],
 '1971-suzuki-gt750':[
  ('File:1971 Suzuki GT750 at Suzuki Plaza.jpg','exact','GT750 donnée comme 1971 au Suzuki History Museum. Première génération identifiée ; état de musée sans certification des numéros ni de chaque pièce de livraison.'),
  ('File:1971 Suzuki GT750 in Candy Bright Red, front left side.jpg','exact','Autre photo de la GT750 donnée 1971 au Suzuki Plaza, premier modèle à frein avant à tambour décrit dans les métadonnées. Pas de disques d’une évolution ultérieure transférés ; restauration de chaque pièce non certifiée.')],
 '1971-ducati-750gt':[
  ('File:1972 Ducati GT 750 right.JPG','approximate','Ducati 750 GT donnée comme 1972, photographiée au salon de Seattle en 2014. Autre millésime explicitement signalé pour la fiche de série 1971 ; pas une 750 SS Desmo, aucun équipement de course transféré.'),
  ('File:1972 Ducati GT 750 left.JPG','approximate','Vue gauche du même exemplaire de 750 GT donné 1972. Panneau d’exposition masquant une partie du bas de la moto ; millésime ultérieur et contexte du salon explicités, pas une photographie d’époque 1971.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1971-honda-cb500four','File:Honda CB 500 Four (3).jpg','Vue entière avec double disque ajouré et guidon plus haut ajoutés ; non retenue comme configuration extérieure de série initiale. Le détail de tableau de bord du même photographe reste utilisable avec sa réserve explicite.'),
 ('1971-suzuki-gt750','File:Suzuki GT750.jpg','Exemplaire à disques avant d’une évolution ultérieure ; vues de musée identifiées 1971 privilégiées, sans transférer son freinage.'),
 ('1971-ducati-750gt','File:Ducati V2 750cc Round Engine.jpg','Description identifiant une 750 Super Sport, pas la GT routière malgré son classement dans la catégorie Commons GT.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
