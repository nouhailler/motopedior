#!/usr/bin/env python3
"""Publish inspected 1982 photographs in staging, with scoped year reservations."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1982-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1982.json').read_text())['models']
picks={
 '1982-honda-vf750s':[('File:Honda VF750 saber.jpg','exact','VF750 Sabre donnée 1982 au Honda Collection Hall, par Rikita, vue entière. V4 routière sans carénage ; la moto voisine n’est pas le modèle décrit. Éclairage de musée en contre-jour, authenticité de chaque pièce non certifiée. Pas une V65, Magna ou Interceptor.')],
 '1982-honda-cx500turbo':[('File:1981-1982 Honda CX 500 Turbo.jpg','approximate','CX500 Turbo donnée 1981–1982 au Deutsches Zweiradmuseum Neckarsulm, vue latérale entière sur fond sombre. Plage de millésime et configuration de musée signalées ; ne prouve pas une première construction en 1982. Pas une CX650 Turbo ni une CX atmosphérique.'),('File:Honda CX500 Turbo.jpg','approximate','CX500 Turbo donnée 1981 au Honda Collection Hall, par Rikita, vue entière de trois quarts. Autre date annoncée que l’exemplaire 1982 documenté ; la légende n’est pas convertie en prototype ni en début de série. Pas de chiffres CX650 transférés.')],
 '1982-yamaha-xj650turbo':[('File:1983 Yamaha XJ650L Seca Turbo at Greenwich, front right.jpg','approximate','XJ650L Seca Turbo export donnée 1983, par Mr.choppers, vue entière de trois quarts. Autre millésime ; 90 horsepower/255 kg de sa notice non transférés aux chiffres Yamaha export 1982. Casque sur la selle et CX650 Turbo voisine conservés ; pas une preuve de configuration initiale.')],
 '1982-bmw-r80st':[('File:000 1983 OGAR5 BMW 80ST.jpg','exact','BMW R80 ST donnée modèle 1982 photographié en juin 1983, par Jimmykreislauf. Vue latérale avec porte-bagages proche du bord, aspect photographique d’époque ; année de prise de vue séparée du millésime annoncé. Pas une G/S id8, GS Paralever ou R80 Monolever ultérieure ; chaque accessoire non certifié.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-31',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,t,n in [('1982-honda-vf750s','File:Honda Sabre V4.JPG','V65 de plus grosse cylindrée avec carénage adaptable, pas la VF750S 1982.'),('1982-honda-cx500turbo','File:Honda CX 500 turbo.JPG','Licence non autorisée par les métadonnées, pas de publication sans clarification.'),('1982-bmw-r80st','File:R80st seitel.jpg','Exemplaire donné 1984 ; vue du modèle 1982 privilégiée.')]:reviews[mid]['photos'].append(dict(fileTitle=t,approved=False,match='none',note=n))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];c.write(repo/'data/photo-candidates-1982.json',a)
