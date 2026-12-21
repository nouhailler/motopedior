"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1952-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1952.json').read_text())['models']
picks={
'1952-bmw-r68':('File:BMW R68 l TCE.jpg','BMW R68 photographiée au salon Techno-Classica. Millésime individuel non confirmé : illustration de la famille. L’état d’exposition, les accessoires et restaurations éventuelles ne certifient pas tous les équipements initiaux ; les moyeux de 1954 ne sont pas généralisés à 1952.'),
'1952-norton-dominator88':('File:1953 Norton Dominator Model 88 motorcycle left hand side.jpg','Norton Dominator Model88 donnée comme 1953 : autre millésime de la première famille Featherbed. Les équipements photographiés ne sont pas attribués à chaque machine de 1952. Distincte du Model7, du Model99 et des 88SS et Slimline ultérieures.'),
'1952-ducati-cruiser175':('File:Scooters.Assisi026.jpg','Ducati175 Cruiser donné comme 1952 dans la description Commons, photographié au musée privé des scooters d’Assise. Les éléments d’autres scooters à proximité ne doivent pas être attribués au Cruiser. Les finitions de l’exemplaire exposé ne certifient pas tous les équipements d’origine.'),
'1952-nsu-max':('File:NSU Max, Bj. 1956 (2014-09-13 7015).JPG','NSU Max de série donnée comme 1956 : illustration d’une évolution postérieure, et non photographie de la présérie de 1952. Ses finitions, freins et caractéristiques commerciales ne documentent pas la configuration des premières machines. Les Supermax et machines de compétition restent distinctes.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
