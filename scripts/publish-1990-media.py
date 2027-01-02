#!/usr/bin/env python3
"""Publish only reviewed 1990-family images in an isolated staging library."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1990-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1990.json').read_text())['models']
picks={
 '1990-honda-nsr250r':[
  ('File:1991年式 NSR250R SE.JPG','NSR250R MC21 SE donnée 1991 par Y Sekiai. Vue de la même génération routière mais version SE à embrayage sec et autre année : ne représente pas les équipements de la standard japonaise 1990 à embrayage humide. Pas MC18, MC28 ou NSR250 de Grand Prix.'),
  ('File:MC21.jpg','NSR250R MC21 par mekadon3xvtzr. Décoration Pentax, échappement et accessoires adaptés visibles ; sous-version et année non certifiées, pas garantie d’une standard japonaise 1990. Original limité à 692 × 519 px, sans agrandissement.')],
 '1990-suzuki-vx800':[
  ('File:VX800-01.jpg','Suzuki VX800 par Shotgun, vue latérale du V-twin à transmission par arbre. Millésime, marché et état de chaque équipement non certifiés ; illustration de famille, pas preuve du tableau japonais 1990. Original 1024 × 768 px, sans agrandissement.')],
 '1990-yamaha-r1z':[
  ('File:Yamaha R1-Z.jpg','Yamaha R1-Z au musée, par Rikita. Famille routière deux-temps avec cadre treillis, pas YZF-R1 quatre-temps. Année, sous-version, marché et accessoires non certifiés ; ne prouve ni un premier exemplaire 1990 ni la qualification des 133 kg. Original 1024 × 750 px, sans agrandissement.')],
 '1990-kawasaki-zzr1100':[
  ('File:Kawasaki Ninja ZX-11 1990 2007KGTW.jpg','ZZR1100 donnée 1990, appellation nord-américaine Ninja ZX-11, au Kawasaki Good Times World, par PekePON. Famille C identifiée ; équipements, restauration et homologation de cet exemplaire ne certifient pas le marché correspondant aux 97 kW de la notice européenne. Pas génération D ou ZZR1200/1400.'),
  ('File:1992ZX11C3.jpg','Ninja ZX-11 C3 donnée 1992 ; Jonathan Harvey (Autobahn jon), domaine public explicitement déclaré. Autre millésime de la famille C que 1990, sans transfert de caractéristiques. Petite vue complémentaire native 384 × 288 px conservée sans agrandissement ; aucun droit déduit de son âge.')]
}
reviews={m['id']:dict(reviewedAt='2027-01-02',note=picks[m['id']][0][1],photos=[dict(fileTitle=t,approved=True,match='approximate',note=n)for t,n in picks[m['id']]])for m in models}
for mid,t,n in [
 ('1990-honda-nsr250r','File:Honda NSR250R 1988.jpg','MC18 de 1988, autre génération que MC21.'),
 ('1990-honda-nsr250r','File:MC28-2.jpg','MC28 à monobras, génération ultérieure.'),
 ('1990-honda-nsr250r','File:Honda NSR250 MC21-28 Crankshaft Assembly.pdf','Schéma de vilebrequin PDF, pas photographie de la moto complète et format exclu du publisher.'),
 ('1990-suzuki-vx800','File:Suzuki VX 800.jpg','Peinture modifiée ; vue latérale Shotgun plus neutre retenue.'),
 ('1990-yamaha-r1z','File:1991 Yamaha R1-Z.jpg','Exemplaire 1991 explicitement modifié : échappements inox et train avant ; vue Rikita retenue.'),
 ('1990-kawasaki-zzr1100','File:Kawasaki ZZR1100 01.jpg','Attribution à clarifier : champ Artist/uploader Mombas, description Peter Terry. Exclu en faveur de PekePON identifié.')]:
 reviews[mid]['photos'].append(dict(fileTitle=t,approved=False,match='none',note=n))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['additionalLookups']=[dict(method='categorymembers',category=t)for t in ['Honda NSR 250','Suzuki VX800','Yamaha R1-Z','Kawasaki ZZR 1100']];c.write(repo/'data/photo-candidates-1990.json',a)
