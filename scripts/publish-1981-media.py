#!/usr/bin/env python3
"""Export five inspected Commons photographs into an isolated staging library."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1981-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1981.json').read_text())['models']
picks={
 '1981-honda-cbx400f':[
 ('File:Honda CBX400F.jpg','exact','Honda CBX400F donnée 1981 par Rikita, vue entière de trois quarts au musée. NC07 sans carénage, freins inboard ; la moto voisine n’est pas la moto décrite. Pas une CBX six cylindres, CBX550 ou Integra ; chaque pièce/restauration non certifiée.'),
 ('File:Honda CBX400F in the Honda Collection Hall..JPG','approximate','CBX400F sans carénage au Honda Collection Hall, vue de trois quarts par Rainmaker47. Millésime non certifié dans la légende : illustration de famille, pas preuve d’équipement 1981 ; autres modèles de musée en arrière-plan.')],
 '1981-suzuki-katana':[
 ('File:Suzuki GSX-1100S Katana.JPG','exact','GSX1100S Katana donnée 1981 au Suzuki History Museum par Rainmaker47. Première famille 1100, vue de trois quarts ; panneau de musée devant une partie de la roue. Pas une 750 à phare escamotable, 1000 SZ, Yoshimura GSX1135R ou Katana moderne 2019 ; authenticité de chaque pièce non certifiée.')],
 '1981-yamaha-xv750':[
 ('File:Yamaha XV 750SE 1.jpg','approximate','Yamaha XV750SE Special par MenowinXXL, vue latérale entière de première génération à arbre et Monocross. Millésime précis non fourni ; sacoches/accessoires et état actuel ne prouvent pas la configuration japonaise 1981. Pas de XV535/920/1100 ou de version ultérieure à deux amortisseurs.')],
 '1981-kawasaki-gpz1100':[
 ('File:Kawasaki Z 1100 GP B1, Bj. 1981.webp','exact','Kawasaki Z1100GP B1 donnée 1981, par Ritzel, première GPz1100 sans petit carénage de phare. Vue entière de trois quarts ; environnement extérieur conservé. Pas une B2 carénée 1982, une ZX1100A Unitrak 1983 ni la GPZ1100 à liquide des années 1990 ; équipements/restauration non certifiés.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-30',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,title,note in [
 ('1981-honda-cbx400f','File:Honda CBX400F Integra.jpg','Integra donnée 1985 avec carénage : pas la première NC07 nue 1981.'),
 ('1981-honda-cbx400f','File:Illegal Vehicle 001.jpg','Machine fortement personnalisée ; ne pas illustrer la configuration de série initiale.'),
 ('1981-suzuki-katana','File:Suzuki GSX1135R Katana.jpg','Préparation Yoshimura GSX1135R, pas la GSX1100S initiale.'),
 ('1981-kawasaki-gpz1100','File:GPZ 1100 ZX A2.jpg','Génération ZX1100A à demi-carénage et Unitrak, pas la B1 1981.'),
 ('1981-kawasaki-gpz1100','File:Kawa gpz-1100.jpg','Licence non autorisée par la politique de métadonnées ; ne pas publier sans clarification.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1981.json',a)
