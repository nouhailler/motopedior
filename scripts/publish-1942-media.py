"""Publish individually reviewed Commons files in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1942-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1942.json').read_text())['models']
picks={
'1942-harley-wlc':('File:Harley-Davidson 42 WLC.JPG','42 WLC de 1942 conservée au National Motor Museum, Beaulieu. Exemplaire muséal photographié en 2008 ; les restaurations éventuelles ne prouvent pas chaque accessoire de livraison.'),
'1942-excelsior-welbike':('File:Welbike at the Treloar Technology Centry September 2012.JPG','Welbike conservé au centre Treloar de l’Australian War Memorial. Autre exemplaire, millésime individuel non confirmé ; ne représente pas un Corgi civil d’après-guerre.'),
'1942-harley-xa':('File:1942 Harley-Davidson XA.jpg','XA de 1942 au California Automobile Museum. Autre exemplaire muséal ; la photo ne représente pas nécessairement la configuration de la machine du musée Wheels Through Time.'),
'1942-triumph-3hw':('File:Military Motorcycles of the Second World War KID5397.jpg','Photographie officielle de la Triumph 3HW, fonds Imperial War Museums KID5397. Date individuelle non précisée ; illustration de la famille militaire, sans attribuer cet exemplaire à la première production de 1942.')}
reviews={m['id']:{'reviewedAt':'2026-12-19','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
