"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1953-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1953.json').read_text())['models']
picks={
'1953-bmw-r25-3':('File:BMW R25-3.jpg','BMW R25/3 donnée comme 1955 : autre millésime de la famille 1953–1956. Les accessoires et finitions de l’exemplaire photographié ne certifient pas la configuration des premières machines. Distincte des R25 et R25/2.'),
'1953-piaggio-vespa125u':('', 'Aucune photo réutilisable de la Vespa125 U n’a été identifiée et validée dans Commons. Les Vespa125 standard et Allstate ne sont pas utilisées comme illustrations du modèle U.'),
'1953-ducati98sport':('File:Ducati 98 ccm (1953).JPG','Ducati98 donnée comme 1953 dans Commons. La variante Sport n’est pas identifiée explicitement : illustration de la famille98, sans certifier les équipements, la boîte ni la préparation Sport. Ne pas considérer cette photo comme une correspondance exacte de version.'),
'1953-dkw-rt175':('File:DKW RT 175, Bj. 1954, u. NSU Max (2015-09-12 3635 d).jpg','DKW RT175 donnée comme 1954 : autre millésime de la famille initiale à suspension arrière coulissante. Le carénage de carburateur est retiré et l’image a été retouchée selon Commons ; la configuration ne certifie pas tous les équipements de 1953. Distincte des RT175 S et VS ultérieures.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':([{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}] if picks[m['id']][0] else [])} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values() if v[0]])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
