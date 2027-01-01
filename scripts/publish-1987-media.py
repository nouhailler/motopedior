#!/usr/bin/env python3
"""Publish six individually reviewed 1987-family photos in isolated staging."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1987-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1987.json').read_text())['models']
picks={
 '1987-honda-vfr750r':[('File:Honda VFR750R RC30.JPG','approximate','Honda VFR750R RC30 au Honda Collection Hall, par Rainmaker47, vue de trois quarts. Millésime et marché précis non fournis par Commons ; ne certifie pas les 77 PS ni tous les équipements japonais de 1987. Pas VFR750F RC24, RVF750 de course ou RC45.')],
 '1987-suzuki-gsxr250':[('File:GSX‐R２５０.JPG','approximate','GSX-R250 donnée 1987 par Anagoman. Vue latérale de première famille GJ72A ; casque sur le réservoir, bord arrière de la roue tronqué, échappement d’aspect adapté. Modèle/millésime déclaré, état et équipements de série non certifiés : approximation pour configuration initiale. Pas GSX-R250R 1989 ni GSX250R moderne bicylindre.'),('File:Gj72a.jpg','approximate','Suzuki GSX-R250 GJ72A-1st par ukki, vue latérale noire de la première famille, 768 × 576 px maximum. Année et état de chaque pièce non certifiés ; galerie uniquement, sans agrandissement ni transfert d’équipement vers 1987.')],
 '1987-yamaha-fzr1000':[('File:FZR 1000 Genesis 1988.jpg','approximate','FZR1000 Genesis 2LA donnée 1988 par Turbochris400, vue latérale entière. Autre millésime que 1987, restauration et marché précis non certifiés ; image d’origine 1322 × 845 px, non agrandie. Pas FZR1000 EXUP 1989, fourche inversée 1991 ou FZR750.')],
 '1987-kawasaki-klr650':[('File:Kawasaki klr 650a.jpg','approximate','Kawasaki KLR650A rouge par Tam, première famille, vue entière de trois quarts. Année et marché précis non certifiés ; casque et bagages/accessoires visibles, ne prouvent pas équipement initial 1987. Licence CC BY-SA 3.0 DE conservée avec sa juridiction. Pas Tengai B, C, diesel ou génération à injection.'),('File:Kawasaki KLR 650 01.jpg','approximate','KLR650 de première famille A par avidd, vue entière de trois quarts. Millésime, couleur et équipement initiaux non certifiés, photo de famille pour galerie. Pas preuve d’une version 1987, Tengai ou génération 2008/2022.')]
}
reviews={m['id']:dict(reviewedAt='2027-01-01',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,t,n in [
 ('1987-honda-vfr750r','File:Honda VFR750R (RC30).jpg','RC30 préparée de piste, échappement et équipements adaptés ; pas retenue comme version routière japonaise initiale.'),
 ('1987-honda-vfr750r','File:HondaVFR750R.jpg','Crédit Artist HONDA RC30 et description attribuant à Nobu : identité du photographe à clarifier, non retenue.'),
 ('1987-suzuki-gsxr250','File:My GSX-R250.JPG','Description identifie GSX-R250R au Japon, génération différente ; ne pas confondre avec GJ72A initiale.'),
 ('1987-yamaha-fzr1000','File:YAMAHA FZR1000 1991.JPG','Version 3GM donnée 1991, autre génération.'),
 ('1987-yamaha-fzr1000','File:Yamaha FZR1000 "EXUP" (1989).jpg','EXUP 1989, autre génération que Genesis initiale.'),
 ('1987-yamaha-fzr1000','File:Yamaha FZR1000 01.jpg','Carénage/face avant de génération ultérieure, pas première Genesis 1987–1988.'),
 ('1987-kawasaki-klr650','File:Klr650.jpg','Attribution manquante dans extmetadata ; droits à clarifier, exclue.'),
 ('1987-kawasaki-klr650','File:KLR650C.jpg','KLR650C, variante différente de A ; attribution automatique supposée, non retenue.'),
 ('1987-kawasaki-klr650','File:Tengai 1 gr.jpg','Tengai carénée, variante B différente.'),
 ('1987-kawasaki-klr650','File:2009 black Kawasaki KLR 650.jpg','Refonte 2009, pas famille A initiale.')]:reviews[mid]['photos'].append(dict(fileTitle=t,approved=False,match='none',note=n))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['additionalLookups']=[dict(method='categorymembers',category='Kawasaki KLR 650',note='Catégorie effective avec espace ; tri A, C, Tengai et générations modernes, contrôle d’attribution.')];c.write(repo/'data/photo-candidates-1987.json',a)
