#!/usr/bin/env python3
"""Publish seven visually reviewed 1979-family views in isolated staging only."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1979-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1979.json').read_text())['models']
picks={
 '1979-honda-cb900f':[
 ('File:Honda CB900F 01.jpg','approximate','Honda CB900F par Reg Mckenna, vue entière de trois quarts, moteur et échappements visibles. Année et marché de cet exemplaire non précisés : illustration de la première famille, pas certification de chaque équipement de la version européenne 1979. Pas une Hornet 900 moderne.'),
 ('File:1982 Honda CB900F Super Sport in Silver, front right.jpg','approximate','CB900F Super Sport donnée 1982, par Mr.choppers au Greenwich Concours 2026. Autre millésime et marché, moteur noir et équipements visibles non généralisés à la configuration européenne initiale 1979 ; vue secondaire de famille.')],
 '1979-kawasaki-z1300':[
 ('File:1979 Kawasaki Z 1300, Deutsches Zweirad- und NSU-Museum Neckarsulm .jpg','exact','Kawasaki Z1300 donnée 1979 par le Zweiradmuseum Neckarsulm, profil entier sur fond sombre. Le musée documente une moto reçue neuve et jamais roulée ; chiffres spécifiques au marché allemand non généralisés aux autres marchés. Pas une injection ultérieure, une Voyager carénée ou une préparation turbo.')],
 '1979-ducati-pantah500':[
 ('File:Ducati 500 Pantah.jpg','approximate','Ducati 500 Pantah par elenchos from Seattle, USA, vue entière de trois quarts. Livrée bleu clair, apparue en 1980 selon MOTORRAD, et millésime individuel non certifié : illustration de famille, pas de la livrée rouge de 1979. Pas une 600/650 ou TT2 de course ; accessoires non certifiés.'),
 ('File:Ducati 500 Pantah dx.jpg','approximate','Autre vue de la 500 Pantah bleue par elenchos seattle ; notice couvrant 1979–1983, sans datation individuelle. La plage de la notice ne certifie pas un exemplaire 1979. Livrée et accessoires non attribués à la première version rouge.')],
 '1979-yamaha-tz350':[
 ('File:Yamaha 350 TZ side.JPG','approximate','Yamaha TZ350 donnée 1977 par Neozoon, vue de moto entière au musée, barrière et plaque visibles. Autre millésime que la version documentée 1979 : les 349 cm³ et 63 HP de sa légende ne remplacent pas les 347 cm³ et 58 PS de la notice Yamaha 1979. Cadre et équipements de 1977 non certifiés pour 1979.'),
 ('File:Yamaha 350 TZ - 1978 - Mondial de l\'Automobile de Paris 2018 - 001.jpg','approximate','TZ350 donnée 1978 exposée à Paris en 2018, par Thesupermat. Livrée de compétition, autres machines et panneaux visibles ; autre millésime et préparation individuelle non assimilés à la configuration client Yamaha 1979. Pas une YZR350 usine, une TZ250 ou TZ750.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-30',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1979-honda-cb900f','File:Honda IMG 3332.jpg','Planche composite de plusieurs vues, pas une grande photo unique ; autre vue entière privilégiée.'),
 ('1979-kawasaki-z1300','File:Kawasaki Z1300 (KZ1300 US).jpg','Notice donnant 1984, marché américain et version ultérieure : ne certifie pas la configuration initiale à carburateurs ; vue musée 1979 privilégiée.'),
 ('1979-ducati-pantah500','File:Ducati Pantah 600 silver.jpg','600 SL de 1984, cylindrée/version distincte de la 500 documentée ; pas de substitution pour remplir la fiche.'),
 ('1979-ducati-pantah500','File:1980 Ducati 600 TT2.JPG','TT2 de compétition 600, pas la 500 SL routière ; équipements et chiffres non transférés.'),
 ('1979-yamaha-tz350','File:Yamaha Classic TZ 6.jpg','Identification de la notice incertaine, TZ250 avec point d’interrogation ; aucune validation TZ350.'),
 ('1979-yamaha-tz350','File:Giacomo Agostini Yamaha YZR350 (6395535383).jpg','YZR350 OW16 usine 1974, pas la TZ350 de compétition-client 1979 ; différence conservée malgré la cylindrée nominale commune.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1979.json',a)
