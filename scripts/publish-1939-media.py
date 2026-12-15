"""Publish reviewed Commons photos to an isolated1939 staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1939-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1939.json').read_text())['models']
picks={
'1939-triumph-tiger100':('File:1939 Triumph Tiger 100 right side.jpg','Tiger100 donnée comme1939, autre exemplaire photographié. La version d’avant-guerre est distincte des Tiger100 à fourche télescopique ultérieures.'),
'1939-indian-junior-scout':('File:1940 Indian Junior Scout Petersen Automotive Museum.jpg','Junior Scout de1940 au Petersen Automotive Museum : autre millésime, avec garde-boue enveloppants. Ces garde-boue ne correspondent pas à l’exemplaire1939 documenté ; illustration de famille uniquement.'),
'1939-sunbeam-b24s':('File:Sunbeam High Camshaft Model B 24 350 cc 1939.jpg','Sunbeam B24 350 de1939 : famille proche, finition Sports B24S non confirmée pour la moto photographiée. Ne certifie pas la configuration exacte de l’exemplaire BMCT.'),
'1939-dkw-nz350':('File:DKW NZ 350, Bj. 1939 (museum mobile 2013-09-03).JPG','NZ350 donnée comme1939 au museum mobile d’Ingolstadt ; autre exemplaire muséal, distinct d’une NZ350-1 militaire tardive.'),
'1939-vincent-rapide-a':('File:Vincent Rapide Series A (1939).JPG','Rapide Series A donnée comme1939 ; autre exemplaire que le lot Bonhams DV1699/V1060. Les Series B et C ne sont pas substituées.')}
reviews={}
for m in models:
 p=picks.get(m['id']);note=p[1] if p else 'Aucune photo de Red Hunter250 d’avant-guerre validée avec identification et licence suffisantes. Les Red Hunter350,500 et versions d’après-guerre ne sont pas substituées.'
 reviews[m['id']]={'reviewedAt':'2026-12-15','note':note,'photos':[{'fileTitle':p[0],'approved':True,'match':'approximate','note':note}] if p else []}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
# Archive finalists and their raw imageinfo/extmetadata alongside search candidates.
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=c.info([p[0] for p in picks.values()])))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
