#!/usr/bin/env python3
"""Publish only reviewed Commons files in isolated 1968 staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1968-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1968.json').read_text())['models']
picks={
 '1968-honda-cb250':[
  ('File:Honda CB250 K.jpg','approximate','CB250 K3 ou K4 selon l’auteur, donc évolution ultérieure de la famille K ; pas la configuration japonaise initiale de 1968. Version Export, couleurs, équipements et millésime individuel non certifiés. Aucune CB350, Nighthawk, RS ou Super Dream substituée.')],
 '1968-yamaha-dt1':[
  ('File:1968 Yamaha DT-1.JPG','exact','DT-1 donnée comme 1968 au Yamaha Communication Plaza. Vue entière du modèle trail ; accessoires, restauration et chaque pièce de livraison non certifiés.'),
  ('File:YAMAHA DT-1 1968 Yamaha Communication Plaza.jpg','exact','Autre vue du modèle DT-1 donné comme 1968 au Yamaha Communication Plaza. Moto visible dans un environnement de musée ; aucune DT ultérieure ou préparation de course substituée.')],
 '1968-yamaha-hs1':[
  ('File:1968 Yamaha HS-1.JPG','exact','HS-1 donnée comme 1968 au Yamaha Communication Plaza. Bicylindre de la classe 90 identifié, distinct de l’AS1 125 ; état de musée sans certification de chaque pièce d’origine.')],
 '1968-suzuki-t500':[
  ('File:Suzuki T500.JPG','approximate','T500 au Suzuki History Museum, légendée par le photographe « 1968 Suzuki Scrambler T500 ». Le modèle de famille est identifié, mais cette légende et l’état exposé ne certifient pas la configuration routière japonaise initiale de 1968. La mention Scrambler n’est pas une preuve de nouvelle variante : réserve conservée sans transférer ses équipements.'),
  ("File:Suzuki T500 - 1972 - Mondial de l'Automobile de Paris 2018 - 001.jpg",'approximate','T500 donnée comme 1972, exposée à Paris en 2018. Évolution ultérieure explicitement signalée, pas une photo de la livraison initiale 1968 ; les équipements et la masse de ce millésime ne remplacent pas les chiffres de la rubrique constructeur 1968.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1968-honda-cb250','File:Honda CB250 Nighthawk drum.jpg','Nighthawk postérieure, pas la génération Dream CB250 de 1968.'),
 ('1968-yamaha-hs1','File:1967 Yamaha AS1-DX.JPG','AS1 125, pas HS1 90 ; la décision d’usage pour sa propre famille en 1967 reste conservée.'),
 ('1968-suzuki-t500','File:Suzuki TL1000S, red.jpg','TL1000S moderne quatre-temps, pas T500 historique.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
