"""Publish only reviewed Commons files in an isolated staging directory."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1964-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1964.json').read_text())['models']
picks={
 '1964-honda-cs90':[
  ('File:Honda S90 (1965) - 18467946601.jpg','approximate','S90 donnée comme 1965, photographiée à Ashley Hall en 2015. Illustration de la famille Sport 90 : autre millésime et configuration de marché, sans certifier les équipements de la CS90 japonaise initiale de 1964.'),
  ('File:1965 Honda S90.jpg','approximate','S90 donnée comme 1965 au Barber Motorsports Museum. Variante de la famille et autre millésime ; accessoires, couleur et restauration non transférés à la CS90 de 1964.')],
 '1964-yamaha-ya6':[
  ('File:Yamaha YA-6 125cc (1965) - 27408946352.jpg','approximate','YA-6 donnée comme 1965 au rassemblement d’Ashley Hall en 2016. Autre millésime ; coffre arrière, accessoires et état de restauration ne certifient pas l’équipement livré en 1964.')],
 '1964-yamaha-yds3':[
  ('File:Flickr - ronsaunders47 - THE YAMAHA YDS3 1966. TWO STROKE TWIN..jpg','approximate','YDS-3 routière donnée comme 1966. Autre millésime : emblèmes, finition, équipements et performances ne certifient pas la première série de 1964. La YDS-3C scrambler et les préparations Batcycle ne sont pas substituées.')],
 '1964-bsa-lightningrocket':[
  ('File:BSA Lightning Rocket 1964.JPG','exact','Lightning Rocket donnée comme 1964 au National Motorcycle Museum. L’exemplaire exposé ne certifie pas toutes les pièces ou restaurations de la version de livraison.'),
  ('File:BSA Lightning Rocket.JPG','exact','Vue de détail d’une Lightning Rocket donnée comme 1964 au National Motorcycle Museum. Cette vue ne remplace pas la photo principale de la machine et ne certifie pas chaque pièce d’origine.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]} for m in models}
reviews['1964-honda-cs90']['photos'].append(dict(fileTitle='File:Honda S90 1960 LSideFront Lake Mirror Cassic 16Oct2010 (14854230696).jpg',approved=False,match='none',note='Titre portant 1960 incompatible avec le repère constructeur 1964 ; identification et datation insuffisantes pour illustrer cette configuration.'))
reviews['1964-yamaha-yds3']['photos'].append(dict(fileTitle='File:1966 Yamaha YDS-3C.JPG',approved=False,match='none',note='YDS-3C scrambler, autre version ; pas la YDS-3 routière initiale.'))
reviews['1964-bsa-lightningrocket']['photos'].append(dict(fileTitle='File:BSA Lightning.JPG',approved=False,match='none',note='Lightning donnée comme 1970, version ultérieure ; la correspondance avec la Lightning Rocket 1964 n’est pas certifiée.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
