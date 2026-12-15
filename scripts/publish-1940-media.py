"""Publish reviewed Commons photos in an isolated1940 staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1940-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1940.json').read_text())['models']
picks={
'1940-harley-wla':('File:Harley Davidson 1940 WLA 1.jpg','WLA donnée comme 1940 dans Commons ; autre exemplaire restauré. Les accessoires visibles ne certifient pas la configuration des premières séries et ne représentent pas le prototype de 1939.'),
'1940-bsa-wm20':('File:C4197997 1940 BSA M20.jpg','M20 militaire donnée comme 1940 à la Shuttleworth Collection ; autre exemplaire restauré. La cylindrée nominale ne fixe pas une valeur précise importée.'),
'1940-royal-enfield-wdc':('File:Royal Enfield WD C.JPG','WD/C à soupapes latérales ; millésime de la moto photographiée non confirmé. Autre exemplaire restauré, distinct de la WD/CO à soupapes en tête.'),
'1940-matchless-g3wo':('File:1940 Matchless G3.jpg','G3 en configuration civile, donnée comme circa 1940, à fourche à parallélogramme : variante proche, pas la G3/WO militaire du musée. Ne représente pas la G3L à fourche télescopique.'),
'1940-ariel-wng':('File:Ariel W NG 350.JPG','Ariel W/NG militaire, millésime photographié non confirmé. Autre exemplaire restauré ; ne certifie pas la configuration de l’exemplaire de 1940 documenté.'),
'1940-moto-guzzi-alce':('File:Moto Guzzi Alce 500 1939.jpg','Alce de 1939 : autre millésime/exemplaire de la famille, sans certifier la livrée ni la configuration de l’Alce de 1940 documentée.')}
reviews={m['id']:{'reviewedAt':'2026-12-15','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=c.info([p[0] for p in picks.values()])))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
