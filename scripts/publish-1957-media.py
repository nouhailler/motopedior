"""Publish individually reviewed Commons photographs in isolation from the existing library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
c.ROOT=Path('/tmp/mp1957-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1957.json').read_text())['models']
picks={
 '1957-harley-davidson-xl':[
  ('File:Harley-Davidson Museum May 2024 05 (Challenge and Opportunity--1957 XL Sportster--OHV V-Twin).jpg','exact','XL Sportster identifiée comme 1957 au musée Harley-Davidson. La photographie de l’exemplaire conservé ne certifie pas chaque équipement de livraison ; les versions XLCH et Evolution restent distinctes.'),
  ('File:1957 Harley-Davidson XL Sportster.jpg','approximate','Exemplaire intitulé XL1957, photographié à Norfork Lake. Les modifications et équipements individuels ne sont pas certifiés ; cette vue extérieure illustre la famille et ne remplace pas la documentation de la première série.')],
 '1957-honda-dream-c70':[],
 '1957-yamaha-yd1':[
  ('File:YAMAHA 250 YD-1 Yamaha Communication Plaza.jpg','exact','YD-1 identifiée au Yamaha Communication Plaza. Modèle de série illustré, sans certification de tous les détails de restauration ou du millésime individuel.'),
  ('File:Yamaha 250 YD-1.jpg','exact','YD-1 donnée comme 1957, exposée au Honda Collection Hall. La photographie n’est pas utilisée comme preuve de la configuration du premier prototype.')],
 '1957-ducati-175sport':[
  ('File:010 9tes ATM Unter der Bavaria - Oldtimertreffen auf der Theresienwiese Ducatii 175 Sport bj 1957.JPG','approximate','175 Sport donnée comme 1957 à un rassemblement de Munich. Autre exemplaire que celui du Museo Nicolis documenté dans la fiche ; état restauré et équipements ne certifient pas chaque détail de livraison.'),
  ('File:Ducati Sport 175 1957.jpg','approximate','Sport175 donnée comme 1957 au Museo del Motociclo de Rimini. Autre exemplaire que celui du Museo Nicolis ; illustration de la famille, sans assimilation aux T, TS ou Silverstone de compétition.')],
 '1957-triumph-twentyone':[
  ('File:1958 Triumph Twenty One 01.jpg','approximate','Twenty One donnée comme 1958 au Barber Museum : autre millésime. Le carénage et les équipements de cet exemplaire ne certifient pas la configuration initiale de 1957. Les performances de la 3TA de 1962 ne sont pas déduites de la photo.')]
}
missing='Aucune photo réutilisable identifiée avec certitude comme Dream C70 bicylindre de 1957 n’a été validée. Les Cub C70, Dream C72, C77 et CS71 ne sont pas utilisés à sa place.'
reviews={m['id']:{'reviewedAt':'2026-12-22','note':picks[m['id']][0][2] if picks[m['id']] else missing,
 'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
reviews['1957-triumph-twentyone']['photos'].append(dict(fileTitle='File:Triumph Twenty One 1957.JPG',approved=False,match='none',note='Titre trompeur : la moto visible ne correspond pas à la Twenty One carénée. Fichier écarté après contrôle visuel.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists));c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
