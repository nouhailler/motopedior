#!/usr/bin/env python3
"""Publish six reviewed 1986-family views in isolated staging only."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1986-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1986.json').read_text())['models']
picks={
 '1986-honda-vfr750f':[('File:Honda VFR750F in the Honda Collection Hall..JPG','approximate','Honda VFR750F de première famille RC24 au Honda Collection Hall, par Rainmaker47. Vue entière de trois quarts, autres machines en bordure ; millésime et marché précis non certifiés par la description Commons. Ne prouve pas la configuration japonaise 1986 ni ses 77 PS. Pas VFR400, RC30 ou RC36 à monobras.'),('File:Honda VFR 750 F 1987.JPG','approximate','VFR750F RC24 donnée 1987, par Heineken, vue latérale entière. Clignotants et échappements adaptables déclarés ; autre millésime que 1986, marché non certifié. Galerie familiale, sans transférer cet équipement à la version initiale japonaise.')],
 '1986-suzuki-gsxr1100':[('File:Suzuki GSX-R1100.JPG','approximate','GSX-R1100 donnée 1987 au Suzuki History Museum, par Rainmaker47 ; vue de trois quarts avec panneau devant la bulle et petite barrière basse. Première famille SACS, autre millésime que 1986 ; chaque détail de restauration et marché non certifiés. Pas génération 1127 de 1989, GSX-R1100W à liquide ou GSX-R1000.')],
 '1986-yamaha-fzx750':[('File:YAMAHA FZX750 1987.JPG','approximate','Yamaha FZX750 2AK donnée 1987, par Kuro8124, vue latérale entière. Autre millésime que 1986 ; ne certifie ni chiffres de la notice export, ni rapports internes de l’exemplaire. Pas FZX700, FZ750 sportive, V-Max ou tableau du modèle exposé 1990.'),('File:Yamaha FZX Fazer.JPG','approximate','FZX750 Fazer par User:Dédélembrouille, vue entière de trois quarts. Millésime, marché, peinture et équipement précis non certifiés ; galerie de la famille, sans prétendre prouver la première version 1986 ni boîte six rapports.')],
 '1986-kawasaki-gtr1000':[('File:Kawasaki GTR 1000.jpg','approximate','Kawasaki GTR1000 par Wolfram Tege, vue latérale entière, valises absentes de leurs supports. Millésime et marché non fournis : illustration de famille, pas preuve des équipements ou performances initiaux 1986. Pas GPz1000RX ni 1400GTR/Concours14 ; évolutions de roues/freins et accessoires non projetés sur la fiche.')]
}
reviews={m['id']:dict(reviewedAt='2027-01-01',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,t,n in [
 ('1986-honda-vfr750f','File:1991 VFR 750 in red.jpg','VFR750 de 1991 RC36, autre génération que RC24 initiale.'),
 ('1986-honda-vfr750f','File:Honda VFR 750 blue v.jpg','Métadonnées de licence et attribution absentes dans la réponse API : exclue.'),
 ('1986-suzuki-gsxr1100','File:SuzukiGSXR.jpg','GSX-R1100W à liquide, autre génération.'),
 ('1986-suzuki-gsxr1100','File:Suzuki GSX-R1000 police.jpg','GSX-R1000 policière, autre modèle et génération.'),
 ('1986-suzuki-gsxr1100','File:91GSXR1100A.jpg','GSX-R1100 1991 avec couleurs Yoshimura, autre génération que première 1052.'),
 ('1986-yamaha-fzx750','File:CB400 and FZX750 Motor Cycle001.JPG','Groupe CB400 et FZX750 moins lisible que vues dédiées ; non sélectionné.'),
 ('1986-kawasaki-gtr1000','File:2004Concours.jpg','Concours donnée 2004 : illustration possible de famille mais tardive, non retenue pour la première version.'),
 ('1986-kawasaki-gtr1000','File:Kofferset02.JPG','Vue des seules valises, ne montre pas la moto entière ; non retenue.')]:reviews[mid]['photos'].append(dict(fileTitle=t,approved=False,match='none',note=n))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['additionalLookups']=[dict(method='allcategories',prefix=p)for p in ['Honda VFR','Yamaha FZX','Kawasaki GTR','Kawasaki 1000','Kawasaki Concours']]+[dict(method='categorymembers',category='Kawasaki 1000 GTR',note='Catégorie de fichiers effective ; GTR 1000 et Concours sans résultats directs.')];c.write(repo/'data/photo-candidates-1986.json',a)
