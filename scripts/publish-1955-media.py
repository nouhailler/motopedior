"""Publish individually reviewed Commons files in isolation, preserving the existing library."""
import json,shutil,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
c.ROOT=Path('/tmp/mp1955-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1955.json').read_text())['models']
picks={
 '1955-bmw-r50':[
  ('File:Motorrad BMW R50.JPG','approximate','BMW R50 photographiée de profil. Le millésime individuel et tous les équipements ne sont pas confirmés ; cette illustration ne certifie pas la configuration de livraison de 1955. Les R50/2 et R50S ultérieures restent distinctes.')],
 '1955-bmw-r69':[
  ('File:1960 BMW R69 Petersen Automotive Museum.jpg','approximate','BMW R69 donnée comme 1960, au Petersen Automotive Museum : même modèle, autre millésime. Cette vue ne certifie pas les équipements exacts de 1955 ; ne pas la confondre avec la R69S.'),
  ('File:BMW R69 1955 and Sidecar LSideFront Lake Mirror Cassic 16Oct2010 (14874088671).jpg','approximate','Attelage présenté comme BMW R69 de 1955. Le side-car et les accessoires caractérisent cet exemplaire exposé ; les valeurs techniques de la fiche ne sont pas celles de cet attelage.')],
 '1955-yamaha-ya1':[
  ('File:Yamaha YA-1.jpg','exact','Yamaha YA-1 exposée au Communication Plaza. Le modèle est identifié ; la photographie du véhicule conservé ne certifie pas chaque équipement ni la configuration du prototype de 1954.')],
 '1955-piaggio-vespa150gs':[
  ('File:Vespa GS 150 VS1.jpg','approximate','Vespa GS150 VS1, décrite sur Commons comme destinée au marché allemand. Le millésime individuel et la conformité à la première configuration italienne ne sont pas certifiés. Original de 770 × 589 pixels, sans agrandissement artificiel.'),
  ('File:Vespa 150 GS.jpg','approximate','Autre Vespa150 GS, avec accessoires. La série VS et le millésime individuel ne sont pas confirmés ; cette vue ne constitue pas une preuve des équipements de 1955.')],
 '1955-suzuki-colleda-cox':[
  ('File:Suzuki Colleda CO.JPG','approximate','Photo apparentée : Colleda CO 90 de 1954, pas une COX 123 de 1955. Cette image illustre uniquement la famille ; le moteur et les caractéristiques de la COX ne sont pas déduits de la photo. Aucune photo réutilisable identifiée avec certitude comme COX n’a été validée.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][0][2],
 'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
# Reuse the already imported CO illustration rather than ship duplicate image bytes.
if not (c.ROOT/'public/motos.json').exists():
 co=next(m for m in json.loads((repo/'public/motos.json').read_text()) if m['id']=='1954-suzuki-colleda-co')
 for asset in co['photo']['local'].values():shutil.copyfile(repo/('public'+asset),c.ROOT/('public'+asset))
 c.write(c.ROOT/'public/motos.json',[dict(co,id='1955-suzuki-colleda-cox')])
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists));c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
