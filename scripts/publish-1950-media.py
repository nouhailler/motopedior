"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1950-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1950.json').read_text())['models']
picks={
'1950-bmw-r25':('File:BMW R25 (1950).JPG','BMW R25 donnée comme 1950, restaurée en 2009 puis photographiée en 2012. Les finitions de restauration ne certifient pas tous les équipements de sortie d’usine. Les R25/2 et R25/3 restent distinctes.'),
'1950-bmw-r51-2':('File:BMW R51-2 1950 (8982237139).jpg','BMW R51/2 donnée comme 1950, photographiée au rassemblement Patrimonio sobre ruedas en 2013. Autre exemplaire que les châssis cités par les archives ; les accessoires ne sont pas généralisés à toutes les machines. Distincte des R51 et R51/3.'),
'1950-moto-guzzi-falcone':('File:Moto Guzzi Falcone Sport 500cc (1954).jpg','Falcone Sport donnée comme 1954, avec plaque numérotée : illustration d’une évolution ultérieure et d’un exemplaire équipé pour exposition ou épreuve. Son réservoir, ses chromes et ses équipements ne représentent pas exactement la première série de 1950. Distincte de la Turismo et du Nuovo Falcone.'),
'1950-bsa-a10-golden-flash':('File:BSA Golden Flash 650ccm 1950.jpg','BSA Golden Flash donnée comme 1950 dans Commons, photographiée en 2007. L’auteur y est identifié comme Späth Chr. et ChiemseeMan ; les métadonnées et le lien source sont conservés. Les finitions et accessoires photographiés ne certifient pas chaque équipement de livraison.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
