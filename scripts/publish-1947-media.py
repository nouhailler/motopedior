"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1947-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1947.json').read_text())['models']
picks={
'1947-lambretta125a':('File:Motocicletta tipo scooter - Museo scienza tecnologia Milano 06016 dia.jpg','Lambretta125 A du Museo Nazionale della Scienza e della Tecnologia. Millésime individuel non confirmé. Commons attribue la notice au constructeur Innocenti et au concepteur Pier Luigi Torre ; le nom du photographe n’est pas fourni séparément. Crédit institutionnel et licence CC BY-SA4.0 conservés, sans présenter les concepteurs comme photographes.'),
'1947-bsa-a7':('File:BSA A7 (1947) - 29843844571.jpg','BSA A7 donnée comme1947 dans Commons. Autre exemplaire que le châssis XA7476 de la source historique ; les accessoires et la restauration photographiés ne certifient pas sa configuration de sortie d’usine.'),
'1947-gilera-saturno-sport':('File:Gilera500Saturno1947aR01.JPG','Gilera500 Saturno Sport donnée comme1947 par Commons. Autre exemplaire photographié ; les finitions et accessoires ne sont pas une preuve de configuration d’origine. Les versions Turismo et compétition restent distinctes.'),
'1947-moto-guzzi-guzzino':('File:Moto Guzzi Motoleggera 65 Guzzino.jpg','Moto Guzzi Motoleggera65 Guzzino. Millésime individuel non documenté : illustration de la famille, sans certifier les finitions et accessoires de1947. Le Cardellino ultérieur et la fabrication Hispania ne sont pas assimilés.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
