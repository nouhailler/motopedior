"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1951-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1951.json').read_text())['models']
picks={
'1951-honda-dream-e':('File:Honda Dream E.jpg','Honda Dream E donnée comme 1951, conservée au Honda Collection Hall. Photographie d’un exemplaire exposé ; les finitions et accessoires ne certifient pas tous les équipements de livraison. Distincte de la Dream D deux-temps et des E de cylindrée supérieure.'),
'1951-bmw-r25-2':('File:BMW R 25-2, Bj. 1952 (2015-09-12 3694).JPG','BMW R25/2 donnée comme 1952 : autre millésime de la famille 1951–1953. Les accessoires et finitions photographiés ne sont pas attribués à toutes les premières machines de 1951. Les R25 et R25/3 restent distinctes.'),
'1951-bmw-r51-3':('File:Flickr - ronsaunders47 - BMW. R51 1951..jpg','BMW R51/3 donnée comme 1951 dans le titre Commons, photographiée par Ronald Saunders. L’état restauré et les accessoires ne certifient pas chaque détail des premières séries ; freins et équipements des années suivantes restent distingués.'),
'1951-izh49':('File:Izh 49 felújított.jpg','IZH-49 restaurée, photographiée par Papkalaci. Millésime individuel non documenté : illustration de la famille, sans certifier les finitions et équipements de 1951. Distincte de l’IZH-350 et des modèles ultérieurs.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
