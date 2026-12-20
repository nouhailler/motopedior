"""Publish individually reviewed Commons photographs in an isolated library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1944-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1944.json').read_text())['models']
picks={
'1944-cushman-53':('File:Cushman Model 53 Airborne Scooter pic1.JPG','Cushman Model 53 Airborne, autre exemplaire photographié par Alf van Beem. Millésime individuel non confirmé ; ce cliché ne représente pas nécessairement le scooter restauré de 1944 du musée de St. Francis.'),
'1944-dkw-nz350-1':('File:DKW NZ 350-1.JPG','NZ350-1 donnée comme 1944 dans la collection Józef Gucwa, Bobowa. Autre exemplaire restauré ; les accessoires ne certifient pas chaque livraison de la série. Ne représente pas une NZ350 civile de 1939.'),
'1944-indian-chief':('File:1944 Indian Chief CDD.jpg','Indian Chief donnée comme 1944 dans Commons, en configuration civile sans side-car. Autre configuration de la famille : ce cliché ne représente pas l’attelage Military Chief de l’exposition de l’American Swedish Historical Museum.')}
reviews={m['id']:{'reviewedAt':'2026-12-19','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
