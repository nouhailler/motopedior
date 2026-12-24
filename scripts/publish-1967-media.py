#!/usr/bin/env python3
"""Publish visually reviewed 1967 files in isolation; merge separately."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1967-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1967.json').read_text())['models']
picks={
 '1967-honda-z50m':[
  ('File:Honda Z50M.jpg','exact','Z50M identifiée par son auteur Holger Sahlmann. Photo de 2008, pas une photo d’époque ; millésime individuel, marché et chaque pièce non certifiés. Domaine public déclaré par le titulaire, pas déduit de l’âge du véhicule.'),
  ('File:Honda Z50M F 1968 01.jpg','approximate','Z50M F donnée comme 1968, photographiée en 2018. Variante et millésime ultérieurs signalés ; le grand phare et les autres équipements ne sont pas présentés comme universels en 1967.')],
 '1967-yamaha-ds5e':[
  ('File:1967 Yamaha DS5E.JPG','exact','DS5-E donnée comme 1967 au Yamaha Communication Plaza. Modèle identifié ; restauration et chaque pièce d’origine non certifiées, aucune DS6 substituée.')],
 '1967-yamaha-as1d':[
  ('File:1967 Yamaha AS1-DX.JPG','approximate','Photo de musée légendée AS1-DX 1967, tandis que la notice constructeur est intitulée AS1-D. Elle illustre la famille sportive 125 ; l’équivalence exacte de finition D/DX n’est pas certifiée. Ni scrambler ni préparation Racing substituées.'),
  ('File:YAMAHA AS1-DX 1967 Yamaha Communication Plaza.jpg','approximate','Autre vue AS1-DX donnée 1967 au Communication Plaza. Même réserve de finition par rapport à la notice AS1-D, aucun équipement spécifique de DX généralisé.')],
 '1967-kawasaki-a7ss':[
  ('File:1968 Kawasaki Avenger (A7) KGTW.jpg','approximate','Avenger donnée comme A7 de 1968 au Kawasaki Good Times World ; échappements relevés de Street Scrambler compatibles avec A7SS. Sous-version, numéros et configuration de 1967 non certifiés par la seule légende générique : réserve explicitement conservée. Ce n’est pas une A7RS de course.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]) for m in models}
for mid,title,note in [
 ('1967-honda-z50m','File:Honda-Monkey-125-ABS-byRundvald.jpg','Monkey 125 ABS moderne, pas Z50M malgré la même famille commerciale.'),
 ('1967-yamaha-as1d','File:Yamaha 125 AS1 Racing de 1967, Helsinki, Finlandia, 2012-08-14, DD 01.JPG','Machine de course, pas la configuration sportive routière documentée.'),
 ('1967-kawasaki-a7ss','File:Kawasaki A7RS mid-year 1969.jpg','A7RS de compétition de 1969, pas A7SS Street Scrambler de 1967.')]:reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
