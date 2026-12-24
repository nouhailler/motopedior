#!/usr/bin/env python3
"""Publish only reviewed 1970 files in isolated staging; merge separately."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1970-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1970.json').read_text())['models']
picks={
 '1970-yamaha-xs1':[
  ('File:1970 Yamaha XS-1.JPG','exact','XS1 donnée comme 1970 au Yamaha Communication Plaza. Première série identifiée, distincte des XS650 Special et TX650 ultérieures. État de musée sans certification des numéros ni de chaque pièce de livraison.')],
 '1970-yamaha-rt1':[
  ('File:1970 Yamaha RT-1.JPG','exact','RT-1 donnée comme 1970 au Yamaha Communication Plaza. Trail de série de la classe 360 identifié ; pas une DT-1 250 ou une machine à kit motocross. État de musée sans certification de chaque pièce d’origine.')],
 '1970-bmw-r75-5':[
  ('File:BMW R75 type 5 (02).jpg','approximate','BMW R75/5 identifiée, photographiée en 2017. Millésime individuel et configuration de réservoir non certifiés pour 1970 ; bagages, protections et autres accessoires ne sont pas généralisés à la livraison initiale. Le suffixe /5 la distingue de la R75 militaire et des /6 ou /7.'),
  ('File:BMW Motorrad.jpg','approximate','Détail avant de R75/5, photographié en 2006 par Hendrike et déclaré dans le domaine public par le titulaire. Cadrage partiel réservé à la galerie ; marché, millésime et accessoires non certifiés pour 1970. Le domaine public n’est pas déduit de l’âge du véhicule.')],
 '1970-bmw-r60-5':[
  ('File:BMW-R-60-5.jpg','approximate','R60/5 identifiée par son auteur, photographiée en juin 2017. Millésime individuel et équipements non certifiés pour 1970 ; état de l’exemplaire non généralisé à toute la série. R60/2 et R60/6 restent distinctes.'),
  ('File:W7760 BMW R60-5 20170514-154356L930.jpg','approximate','Vue de détail du poste de conduite d’une R60/5, photographiée en 2017. Instruments et équipements visibles ne certifient pas chaque pièce de livraison 1970 ; cadrage de détail réservé à la galerie.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1970-yamaha-xs1','File:1978 Yamaha XS650 Special.JPG','XS650 Special de 1978, pas XS1 initiale de 1970 ; équipements et génération distincts.'),
 ('1970-yamaha-rt1','File:1968 Yamaha DT-1.JPG','DT-1 de la classe 250, pas RT-1 360 ; la décision positive pour sa propre fiche reste conservée.'),
 ('1970-bmw-r75-5','File:BMW R 75 Gespann 1942 - Flickr - KlausNahr.jpg','R75 militaire avec side-car de 1942, pas R75/5 routière ; le nom sans suffixe ne suffit pas.'),
 ('1970-bmw-r60-5','File:BMW R60 right.jpg','Légende R60/6 de 1975, pas R60/5 documentée pour 1970.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
