#!/usr/bin/env python3
"""Publish only the six visually inspected 1972 photos in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1972-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1972.json').read_text())['models']
picks={
 '1972-honda-cb350four':[
  ('File:Honda CB350F (1972) - 27435753141.jpg','exact','CB350F donnée comme 1972, vue gauche photographiée au rallye Ashley Hall en 2016. Badge 350 Four et moteur contrôlés visuellement ; pas une CB350 Twin ni une CB750 malgré certains classements Commons. État de restauration et chaque pièce de livraison non certifiés.'),
  ('File:Honda CB350F (1972) - 27508054265.jpg','exact','Vue droite de la CB350F donnée 1972 au même rassemblement. Badge 350 Four visible, photo contemporaine et non photographie d’époque. Aucun chiffre de cylindrée déduit de l’image.')],
 '1972-suzuki-gt380':[
  ('File:Suzuki GT380 (1972).jpg','exact','GT380 donnée comme 1972, vue entière à Capesthorne Hall en 2014. Frein avant à disque visible : Suzuki atteste son introduction en avril 1972, il n’est pas traité comme forcément postérieur. Authenticité individuelle des pièces et date de fabrication non certifiées.'),
  ('File:Suzuki GT380 Engine (1972).jpg','exact','Détail du trois-cylindres et de la coiffe Ram Air de la GT380 donnée comme 1972. Réservé à la galerie, refroidissement par air et non liquide ; aucune certification des pièces restaurées.')],
 '1972-kawasaki-h2':[
  ('File:Kawasaki H2 Mach IV 750cc (1972).jpg','exact','Kawasaki 750 H2 Mach IV donnée comme 1972, vue gauche au rassemblement de Burley in Wharfedale en 2014. Trois-cylindres deux-temps historique, pas une Ninja H2 moderne ni une H2R de compétition. Restauration et chaque accessoire de livraison non certifiés.')],
 '1972-yamaha-tx750':[
  ('File:Yamaha tx 750 juin 1973.jpg','approximate','TX750 donnée juin 1973, en cours de rénovation selon l’auteur. Autre millésime explicitement signalé pour la fiche du modèle de série 1972 ; pas une TX650 ni une XS750. Photo prise en 2010, légende incrustée conservée, arrière partiellement hors cadre ; configuration de livraison initiale non certifiée.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1972-kawasaki-h2','File:My 1972 Kawasaki H2 triple..jpg','H2 donnée 1972 et licence permise, mais pilote masquant la selle et une partie du modèle ; vue seule de la moto privilégiée, pas de rejet de licence.'),
 ('1972-yamaha-tx750','File:Kawasaki Z650 FOUR - Yamaha TX750 (23110313245).jpg','Vue sombre de plusieurs motos, TX750 largement masquée et métadonnées 1976 associées à la Kawasaki Z650 voisine. Non retenue comme photo principale ni preuve de millésime de la TX.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
archive=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
archive['editorialDecisions']=[dict(modelId=mid,**p) for mid,r in reviews.items() for p in r['photos']]
c.write(repo/'data/photo-candidates-1972.json',archive)
