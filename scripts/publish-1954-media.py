"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1954-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1954.json').read_text())['models']
picks={
'1954-honda-juno-k':('File:Honda JYNO Honda Collection Hall 03.JPG','Honda Juno de la catégorie Commons Juno K, photographié au Honda Collection Hall. Le titre du fichier porte la graphie JYNO. L’exemplaire exposé et ses accessoires ne certifient pas tous les équipements initiaux ; la sous-variante K/KA n’est pas établie par le titre seul.'),
'1954-suzuki-colleda-co':('File:Suzuki Colleda CO.JPG','Colleda CO donnée comme 1954, photographiée au Suzuki History Museum. Les équipements d’exposition et restaurations éventuelles ne certifient pas chaque détail de livraison ; ne pas la confondre avec la COX de 1955.'),
'1954-triumph-tiger-cub':('File:Triumph Tiger Cub (1963) - 7160772983.jpg','Tiger Cub routière donnée comme 1963 : autre millésime, avec partie-cycle ultérieure. Elle illustre la famille et ne représente pas exactement les premières T20 à suspension arrière coulissante de 1954. Les variantes Trials et militaires restent distinctes.'),
'1954-moto-guzzi-zigolo98':('File:Moto Guzzi Zigolo Museo Guzzi.jpg','Zigolo exposée au musée Moto Guzzi. Millésime individuel et configuration détaillée non confirmés : illustration de la famille. Les caractéristiques de la fiche viennent de l’exemplaire 98 du musée de Milan, daté vers 1954, et ne sont pas déduites de cette photo.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':([{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}] if picks[m['id']][0] else [])} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values() if v[0]])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
