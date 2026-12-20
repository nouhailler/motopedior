"""Publish licensed and reviewed road-bike illustrations; keep the MP6 fallback explicit."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1945-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1945.json').read_text())['models']
picks={
'1945-ajs-16m':('File:AJS 16M 350cc (1947).jpg','AJS16M donnée comme 1947 au Cholmondeley Classic Car Show. Autre millésime/exemplaire à cadre rigide ; les 16MS à suspension arrière ne sont pas substituées à la configuration de 1945.'),
'1945-bsa-b31':('File:BSA B31 350cc (1948) - 15776401865.jpg','B31 donnée comme 1948, photographiée au Lytham Hall Classic Car Show. Autre millésime à cadre arrière rigide ; ne représente pas la B31 XB31.1221 fabriquée en 1945, livrée en 1946, ni une version ultérieure à suspension arrière.'),
'1945-harley-u':('File:Harley Davidson U Series 1947 LSideFront Lake Mirror Cassic 16Oct2010 (14690577019).jpg','Harley-Davidson U de 1947, vue avant gauche. Autre millésime et autre configuration de la famille U ; ne représente pas l’exemplaire civil gris de 1945 conservé par Motorworld ni une EL à soupapes en tête.')}
reviews={m['id']:{'reviewedAt':'2026-12-20','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models if m['id'] in picks}
reviews['1945-piaggio-mp6']={'reviewedAt':'2026-12-20','note':'Aucune photo du prototype MP6 avec identification et droits de réutilisation suffisamment établis n’a été validée. Les vues génériques du musée montrent d’autres Vespa ; le MP5 Paperino et la Vespa98 de série ne sont pas substitués au MP6. Les illustrations du constructeur ne sont pas copiées sans licence explicite.','photos':[]}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
