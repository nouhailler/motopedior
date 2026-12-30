#!/usr/bin/env python3
"""Publish seven inspected 1977-family views only in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1977-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1977.json').read_text())['models']
picks={
 '1977-honda-cb400t':[
 ('File:Honda Hawk 01.jpg','approximate','Honda CB400T par joel, vue latérale avec pilote et porte-bagages. Photo de famille Hawk à boîte manuelle, millésime et marché non certifiés : illustration approximative de la Hawk II japonaise 1977. Pas une CB400 Four quatre-cylindres ni une CB400A automatique ; accessoires et puissance export non attribués au modèle japonais.'),
 ('File:Honda Hawk 02.jpg','approximate','Honda Hawk CB400T par Maestro_AU, vue latérale avec sacoches, roues Comstar et échappement visibles. Autre exemplaire, millésime non certifié, scan au contraste limité ; pas une preuve de tous les équipements de livraison de mai 1977 au Japon.')],
 '1977-suzuki-gs550':[
 ('File:GS550 Suzuki (17575228978).jpg','approximate','GS550 par NESR, moto entière avec roues à rayons et groupe en arrière-plan. Millésime individuel non précisé : illustration de famille, sans certifier la première version 1977 ou chaque accessoire. La date numérique 2015 dans la notice ne prouve pas la date de prise de vue de ce tirage.'),
 ('File:Suzuki-GS550-DOHC.jpg','exact','Détail de culasse/moteur de GS550 donnée 1977, auteur crédité dans Commons : Matthew Newton. Vue technique de galerie seulement, pas une photo de moto entière ; ne remplace pas la vue principale. Source de 800 pixels, variantes locales sans agrandissement.')],
 '1977-kawasaki-z650':[
 ('File:KZ650-B1 from 2008.jpg','exact','Kawasaki KZ650-B1 donnée 1976/1977, photographiée par Daveymat en 2008 à Mequon. Moto entière à roues à rayons, porte-bagages et selle/accessoires visibles. B1 historique quatre-cylindres identifiée ; année exacte de fabrication et authenticité de chaque pièce non certifiées. Pas la Z650 bicylindre moderne ni une variante SR/Custom à roues moulées.')],
 '1977-yamaha-passol':[
 ('File:Yamaha passol YCP.JPG','exact','Passol S50 thermique donné 1977 au Yamaha Communication Plaza, par Rainmaker47. Scooter jaune au premier plan, autres deux-roues du musée derrière ; pas le Passola SA50 ni un Passol électrique des années 2000.'),
 ('File:YAMAHA PASSOL S50 1977.jpg','exact','Passol S50 donné 1977 photographié par baku13 au Honda Collection Hall. Scooter orange et plaque de musée visibles, sans certification de chaque restauration ; pas un Passola ni un modèle électrique.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-30',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1977-honda-cb400t','File:Honda Hawk III.jpg','CB400N Hawk III donnée 1978, autre carrosserie et évolution : pas la Hawk II CB400T japonaise initiale.'),
 ('1977-honda-cb400t','File:Honda CB 400 DSCF1210.jpg','Honda CB400 Super Four moderne à quatre cylindres, différente de la CB400T bicylindre ; nom générique insuffisant.'),
 ('1977-suzuki-gs550','File:Cory GS550 (17677888341).jpg','Image très floue avec pilote, moto partiellement masquée : qualité insuffisante pour la vue principale.'),
 ('1977-kawasaki-z650','File:Kawasaki Z650 S 2026.jpg','Z650 S moderne bicylindre, pas la quatre-cylindres B1 historique ; cylindrée et caractéristiques non transférées.'),
 ('1977-yamaha-passol','File:YAMAHA Passol-L.jpg','Passol-L électrique au salon de Tokyo 2005, pas le S50 thermique de 1977.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1977.json',a)
