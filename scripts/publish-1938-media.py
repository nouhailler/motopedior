"""Publish the reviewed 1938 selection in isolated staging, never the complete library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1938-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1938.json').read_text())['models']
picks={
'1938-bmw-r23':('File:BMW R23 1938.jpg','R23 donnée comme 1938 ; autre exemplaire photographié, configuration restaurée possible.'),
'1938-bmw-r51':('File:BMW R 51 1938 500 ccm.jpg','R51 donnée comme 1938, distincte des R51/2 et R51/3 d’après-guerre. Autre exemplaire photographié ; la légende nominale 500 cm³ ne remplace pas les 494 cm³ documentés.'),
'1938-bmw-r61':('File:BMW 1938 R61 600cc 2 cyl sv.jpg','R61 donnée comme 1938 ; autre exemplaire photographié. La légende nominale 600 cm³ ne fixe pas une cylindrée précise dans la fiche.'),
'1938-bmw-r66':('File:1940 BMW R66 right hand side.jpg','R66 de 1940 : autre millésime de la série d’avant-guerre ; illustration de famille, sans certifier la configuration 1938.'),
'1938-bmw-r71':('File:BMW R71 (1938).jpg','BMW R71 donnée comme 1938 au Veteran Rallye Křivonoska : autre exemplaire/configuration que la notice constructeur.'),
'1938-triumph-speed-twin':('File:1939 Triumph Speed Twin 5T right side.jpg','Speed Twin 5T de 1939 : autre millésime de la série d’avant-guerre à fourche à parallélogramme. Illustration de famille ; ne représente pas une version d’après-guerre à fourche télescopique.')}
reviews={m['id']:{'reviewedAt':'2026-12-15','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
