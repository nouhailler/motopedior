"""Publish reviewed photographs in staging, with an explicit fallback for missing rights."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1943-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1943.json').read_text())['models']
picks={
'1943-enfield-wdre':('File:RE "Flying Flea" (1943).jpg','WD/RE donnée comme 1943 au Cholmondeley Classic Car Show en 2014. Autre exemplaire restauré ; les accessoires et la datation fournie par Commons ne certifient pas chaque détail des premières livraisons.'),
'1943-norton-16h-wd':('File:1939 Norton WD 16H.jpg','Norton WD16H militaire de 1939, collection Yesterdays. Autre millésime de la famille militaire ; ne représente pas l’exemplaire Haas de 1943 ni la Works Race du TT 1921.'),
'1943-dkw-rt125-1':('File:DKW RT 125-1.JPG','RT125-1 militaire exposée au musée de Schloss Augustusburg ; exemplaire de la série 1943–1944, millésime individuel non confirmé. Distincte de la RT125 civile et des productions d’après-guerre.')}
reviews={m['id']:{'reviewedAt':'2026-12-19','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models if m['id'] in picks}
reviews['1943-gilera-marte']={'reviewedAt':'2026-12-19','note':'Aucune photo de Marte militaire avec droits de réutilisation et identification suffisants validée. Recherche Commons par constructeur/modèle et catégorie sans résultat exploitable ; la Gilera Saturno militaire de 1946 est écartée car elle représente un autre modèle. Les photos de musées et collections privées ne sont pas copiées sans licence explicite.','photos':[]}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
