#!/usr/bin/env python3
"""Publish reviewed 1969 files in isolation, retaining exact and variant decisions."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1969-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1969.json').read_text())['models']
picks={
 '1969-kawasaki-h1':[
  ('File:1969 Kawasaki 500 H1 MachIII.jpg','exact','H1 Mach III donnée comme 1969 au Barber Motorcycle Museum, photo de Mike Schinkel prise en 2006. Modèle identifié ; restauration, numéros et chaque pièce de livraison non certifiés. H1R de compétition et KH500 restent distinctes.')],
 '1969-yamaha-ds6':[
  ('File:1969 Yamaha DS-6.JPG','exact','DS6 routière donnée comme 1969 au Yamaha Communication Plaza. Les échappements bas correspondent à la routière, pas à la DS6-C scrambler ; état de musée sans certification de chaque pièce d’origine.'),
  ('File:Yamaha DS6 Hill End left.jpg','exact','Autre DS6 donnée comme 1969, photographiée à Hill End. Top-case, bagages et autres accessoires de l’exemplaire ne sont pas présentés comme équipements de livraison ; aucune DS6-C substituée.')],
 '1969-yamaha-at1':[
  ('File:1969 Yamaha AT-1.JPG','exact','AT-1 donnée comme 1969 au Yamaha Communication Plaza. Trail 125 identifié, distinct de la DT-1 250 ; les deux motos présentes dans le cadre ne sont pas confondues. Restauration et chaque pièce d’origine non certifiées.')],
 '1969-yamaha-fs1':[
  ('File:1969 Yamaha FS-1.JPG','exact','FS-1 donnée comme 1969 au Yamaha Communication Plaza. Petite sportive 50 identifiée, distincte de la HS1 90 et des FS1-E export ultérieures ; état de musée sans certification de chaque pièce d’origine.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1969-kawasaki-h1','File:Kawasaki 500 Mach III H1.jpg','Recadrage de la même photographie de Mike Schinkel, avec attribution de Ligabo pour le dérivé. Pas une photo indépendante ; original entier privilégié, dérivé non ajouté comme galerie supplémentaire.'),
 ('1969-yamaha-ds6','File:1966 Yamaha YDS-3C.JPG','YDS-3C scrambler, pas DS6 routière. Son usage pour sa propre fiche 1966 reste conservé.'),
 ('1969-yamaha-at1','File:1968 Yamaha DT-1.JPG','DT-1 250, pas AT-1 125, même si les deux modèles partagent un concept de trail.'),
 ('1969-yamaha-fs1','File:1968 Yamaha HS-1.JPG','HS1 90 bicylindre, pas FS-1 50 monocylindre ; décisions par modèle conservées.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
