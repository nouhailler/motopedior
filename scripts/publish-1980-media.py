#!/usr/bin/env python3
"""Publish six inspected 1980 views; preserve existing BMW id 8 and its media."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1980-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1980.json').read_text())['models']
picks={
 '1980-honda-cb250rs':[
 ('File:Honda CB250RS.jpg','exact','Honda CB250RS donnée 1980, par Rikita au musée, vue entière de trois quarts. Première famille à monocylindre et kick ; pas une CB250T bicylindre, une RS-Z à démarreur électrique ou la CB650 Custom voisine. Authenticité de chaque accessoire/restauration non certifiée.'),
 ('File:Honda CB250RS (1980) - 30455646736.jpg','exact','CB250RS donnée 1980, par SG2012 au Cholmondeley Classic Car Show 2016. Vue latérale entière d’un exemplaire rouge, motos et bagages voisins visibles ; millésime annoncé, sans certification indépendante de chaque équipement.')],
 '1980-yamaha-rz250':[
 ('File:Yamaha RZ250 2.jpg','exact','Yamaha RZ250 donnée 1980, par Rikita, vue entière de trois quarts au musée. Première génération 250 cm³, pas une RZ350 ni une RZ250R YPVS ultérieure ; photographie contemporaine, pas photographie prise en 1980.'),
 ('File:1980 Yamaha RZ250.JPG','exact','RZ250 donnée 1980 au Yamaha Communication Plaza, par Rainmaker47, vue latérale entière avec une XT voisine en arrière-plan. La légende RD250 est conservée comme appellation de fichier, sans fusion avec une RD250 à air plus ancienne ni déduction de chiffres export.')],
 '1980-suzuki-gsx1100e':[
 ('File:1981 Suzuki GSX 1100, Deutsches Zweirad- und NSU-Museum Neckarsulm .jpg','approximate','Suzuki GSX1100 donnée 1981 par le Zweiradmuseum Neckarsulm, vue entière sur fond sombre. Illustration de la première famille 16-soupapes, autre millésime que 1980 ; marché et chiffres techniques de cet exemplaire ne règlent pas la contradiction prose/tableau de l’archive. Pas une GS1000 deux soupapes, Katana ou GSX-R.')],
 '1980-yamaha-xt250':[
 ('File:1980 Yamaha XT250.JPG','exact','XT250 donnée 1980 au Yamaha Communication Plaza, par Rainmaker47. Première génération Monocross à monocylindre quatre-temps ; vue entière, autre XT et machines du musée derrière. Pas une XT250/Serow moderne à injection, une XT500 ni une DT deux-temps ; chaque pièce de restauration non certifiée.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-30',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1980-honda-cb250rs','File:Honda cb250rs 1984.jpg','Exemplaire donné 1984, pas une preuve du kick/puissance de la version japonaise initiale ; vues données 1980 privilégiées.'),
 ('1980-yamaha-rz250','File:YAMAHA RZ250R 1987.jpg','RZ250R 1987 à YPVS et partie-cycle différente, pas la première RZ250 1980.'),
 ('1980-suzuki-gsx1100e','File:Suzuki GSX1100ET 1982.jpg','Photo donnée 1982 avec moteur repeint noir et échappement adaptable selon sa notice ; pas une preuve de configuration initiale. Vue de musée 1981 privilégiée.'),
 ('1980-yamaha-xt250','File:Yamaha XT250 2008.jpg','XT250 moderne 2008, pas la première génération 1980 ; ne pas substituer le seul nom de modèle à l’identification de génération.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['editorialDecisions'].append(dict(modelId='8',approved=False,match='none',note='BMW R80 G/S déjà présente sous identifiant 8 : aucun doublon ni nouvel export média ; photo existante donnée 1981 et attestation documentaire 1980 conservées séparément.'));c.write(repo/'data/photo-candidates-1980.json',a)
