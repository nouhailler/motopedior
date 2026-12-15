import sys,json
from pathlib import Path
sys.path.insert(0,'scripts');import commons_sync as c
c.ROOT=Path('/tmp/mp1937-media')
models=json.load(open('data/verified-1937.json'))['models']
picks={
'1937-bmw-r20':('File:BMW R 20 1937.jpg','BMW R20 de 1937 au musée d’Ibbenbüren. Auteur Stahlkocher vérifié dans la description et l’historique original Commons (Own image, téléversement du 20 juillet 2006) ; champ Artist absent de extmetadata, attribution réconciliée manuellement. CC BY-SA 3.0.'),
'1937-bmw-r35':('File:BMW R35 1938.jpg','BMW R35 de 1938, au musée de Suhl : autre millésime de la série d’avant-guerre, pas une EMW d’après-guerre.'),
'1937-indian-four437':('File:Indian four 437M.jpg','Indian Four 437M donnée comme 1937 dans Commons ; autre exemplaire/configuration que celui documenté par le musée britannique.'),
'1937-gnome-rhone-junior':('File:Gnome et Rhone - Moto junior 3 points (1934).jpg','Junior 3 points de 1934 au musée de Colombes : autre millésime, illustration de famille, sans certifier une configuration 1937.')}
reviews={}
for m in models:
 p=picks.get(m['id']);note=p[1] if p else 'Aucune photo de BMW R6 identifiée avec correspondance et droits suffisamment vérifiés ; les R5, R61 et moteurs composites ne sont pas substitués.'
 reviews[m['id']]={'reviewedAt':'2026-12-15','note':note,'photos':[{'fileTitle':p[0],'approved':True,'match':'approximate','note':note}] if p else []}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
original_info=c.info
def reconciled_info(titles):
 photos=original_info(titles)
 for p in photos:
  if p['fileTitle']=='File:BMW R 20 1937.jpg' and not p['author']:
   p['author']='Stahlkocher';p['creditLine']='Own image — attribution vérifiée manuellement dans la page originale et son historique du 20 juillet 2006.'
   meta={**p['metadata'],'Artist':{'value':'Stahlkocher','source':'editorial-original-page-review'}}
   p['license']=c.license_policy(meta)
   p['metadata']['MotoPediaAuthorReview']={'value':reviews['1937-bmw-r20']['note'],'source':'editorial-original-page-review'}
 return photos
c.info=reconciled_info
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
