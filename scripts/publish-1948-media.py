"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1948-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1948.json').read_text())['models']
picks={
'1948-bmw-r24':('File:BMW R24 motorcycle 2.jpg','BMW R 24 photographiée par Jeffrey M Dean. Millésime individuel non confirmé ; illustration de la famille, sans attester une fabrication en décembre 1948 ni les finitions d’origine.'),
'1948-piaggio-vespa125':('File:Vespa 125 Scooter, 1948 - Science Museum, London - DSC05675.jpg','Vespa 125 donnée comme 1948, exposée au Science Museum de Londres. Autre exemplaire que la version 1949 conservée au musée Piaggio ; l’illustration ne certifie pas chaque détail de sortie d’usine.'),
'1948-lambretta125b':('File:1948 Lambretta B scooter (5957287960).jpg','Lambretta B de 1948 photographiée à Beaulieu. Le modèle A reste distinct ; l’état restauré, les accessoires et finitions photographiés ne certifient pas tous les équipements de livraison.'),
'1948-bsa-bantam-d1':('File:BSA Bantam D1 (1949) - 8963226678.jpg','BSA Bantam D1 donnée comme 1949 dans Commons : autre millésime de la première famille. La photo ne date pas l’exemplaire de 1948 et ne généralise pas les accessoires ou la restauration à la première série.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
