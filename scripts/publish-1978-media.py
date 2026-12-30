#!/usr/bin/env python3
"""Publish six inspected 1978-family views only in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1978-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1978.json').read_text())['models']
picks={'1978-honda-cbx': [('File:CBX 1000 arg.jpg',
                     'exact',
                     'Honda CBX donnée 1978, par Andrés Teixidó à Buenos Aires, domaine public expressément déclaré par l’auteur. Vue '
                     'entière de la première famille six cylindres à deux amortisseurs, sans carénage Pro-Link. Pas une CBX400/550 ; année '
                     'et authenticité de chaque pièce de restauration non certifiées indépendamment de la notice.'),
                    ('File:1978 Honda CBX 1047cc.jpg',
                     'exact',
                     'Autre CBX donnée 1978, par Calreyn88, exposée sur une estrade dans un musée. Moteur six cylindres visible, objets et '
                     'motos voisines en arrière-plan ; pas une preuve de la puissance ou de chaque accessoire de livraison.')],
 '1978-yamaha-sr500': [('File:Yamaha SR500.jpg',
                        'approximate',
                        'Yamaha SR500 par Addvisor, vue entière de profil trois quarts, roues à rayons et disque avant visibles. Millésime '
                        'individuel non précisé : illustration de famille, pas certification de la configuration 1978 ni de chaque '
                        'accessoire. Pas une SR400 ni une XT500 tout-terrain ; équipements de freinage non généralisés entre marchés.')],
 '1978-suzuki-gs1000': [('File:Suzuki GS1000S 01.jpg',
                         'approximate',
                         'Suzuki GS1000S au Barber Motorcycle Museum, par Mike Schinkel en 2006. Illustration de famille par une version S '
                         'à tête de fourche et décoration bleu/blanc, différente de la GS1000 routière initiale de 1978. Aucun carénage, '
                         'millésime précis, puissance de course, transmission à arbre ou équipement S n’est attribué à la configuration '
                         'initiale.')],
 '1978-kawasaki-z1r': [('File:Kawasaki Z1-R.jpg',
                        'exact',
                        'Z1-R donnée 1978 au musée, par Rikita. Vue de trois quarts avant, panneau et décor d’exposition visibles ; même '
                        'famille D1 atmosphérique, pas une préparation turbo. Restauration et chaque équipement de livraison non '
                        'certifiés.'),
                       ('File:KAWASAKI Z1-R（KZ1000-D1.jpg',
                        'exact',
                        'Kawasaki Z1-R identifiée KZ1000-D1 par Massabossa, vue latérale entière. Première famille atmosphérique à petit '
                        'carénage, roues moulées et échappement quatre-en-un ; pas la Z1R-TC turbo. Millésime de l’exemplaire et '
                        'authenticité de chaque pièce non certifiés indépendamment du type D1.')]}
reviews={m['id']:dict(reviewedAt='2026-12-30',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1978-honda-cbx','File:CBX 1000arg3.jpg','Vue plongeante incomplète : ne montre pas la moto entière ; vue latérale privilégiée, pas un rejet de licence.'),
 ('1978-yamaha-sr500','File:Yamaha SR 500, left view.jpg','SR500 modifiée, selle bleue et réservoir/équipements personnalisés : pas une preuve de configuration initiale, vue plus standard privilégiée.'),
 ('1978-yamaha-sr500','File:Yamaha (49556771562).jpg','Préparation café racer exposée à Bremen, selle et arrière modifiés ; ne prouve pas la configuration de série 1978.'),
 ('1978-suzuki-gs1000','File:1983 Suzuki GS1000R.JPG','GS1000R de compétition donnée 1983, pas la GS1000 routière initiale de 1978 ; performances et équipements non transférés.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1978.json',a)
