"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1946-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1946.json').read_text())['models']
picks={
'1946-piaggio-vespa98':('File:1947 Vespa 98 100cc.jpg','Vespa 98 donnée comme 1947 dans Commons, autre millésime de la famille. Le titre du fichier emploie100cc comme désignation ; les98cm³ de la fiche viennent du musée Piaggio. Ce cliché ne représente pas le prototype MP6 de 1945.'),
'1946-vincent-rapide-b':('File:1947 Vincent Series B Rapide Special "Gunga Din" (3828478887).jpg','Special de compétition Gunga Din, série B donnée comme 1947. Illustration d’une variante modifiée et d’un autre millésime ; elle ne certifie ni la configuration routière, ni la fourche, ni les accessoires des premières Rapide B de 1946. Distincte de la sérieA.'),
'1946-jawa-perak250':('File:Jawa 250 Pérák.jpg','Jawa 250 Pérák photographiée lors du Veteran Rallye Křivonoska. Autre exemplaire, millésime individuel non confirmé ; les logos, finitions et accessoires ne sont pas attribués aux premières séries de 1946. Ce n’est pas une 350 bicylindre.'),
'1946-izh350':('File:I 350.jpg','IZH-350 de 1951 dans la collection Oleg Zavgorodniy à Kharkiv, photographiée par Viktor Khodyeyev. Autre millésime de la famille 1946–1951 ; ne représente pas une 350S sportive ni uneIZH49 à fourche télescopique.')}
reviews={m['id']:{'reviewedAt':'2026-12-20','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
