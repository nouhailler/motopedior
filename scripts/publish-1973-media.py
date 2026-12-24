#!/usr/bin/env python3
"""Publish reviewed 1973 images, optionally using already downloaded API thumbnails.
Offline mode never contacts Commons or invents missing metadata. It uses the editorial
archive and identified local previews, preserving their URLs and their actual resolution.
"""
import argparse,json,sys,hashlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--offline-previews',type=Path,help='Staging with commons-inventory.json and the downloaded candidate-N.jpg files');args=parser.parse_args()
c.ROOT=args.offline_previews or Path('/tmp/mp1973-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1973.json').read_text())['models']
picks={
 '1973-bmw-r90s':[
  ('File:BMW R 90 S, Bauzeit 1973-76 (2018-06-30 Sp).jpg','approximate','R90S en livrée Daytona Orange documentée à partir de 1975, autre finition/millésime pour la fiche 1973. Photo de Lothar Spurzem en 2018 ; moto entière de trois quarts arrière, casque sur la selle. Pas une R12S moderne ni une préparation de course, authenticité de chaque accessoire non certifiée.')],
 '1973-yamaha-rd350':[
  ('File:Yamaha RD 350 2011-01-29.jpg','approximate','RD350 routière à air exposée au musée, badge 350 Torque Induction visible, photographiée en 2011. Millésime individuel et marché non certifiés ; pas une RD350LC ni une Rajdoot indienne à tambour avant. Configuration des pièces restaurées non certifiée.'),
  ('File:Yamaha RD 350 Detail 2011-01-29.jpg','approximate','Détail droit du moteur et du badge 350 Torque Induction du même exemplaire. Réservé à la galerie ; millésime et configuration de livraison 1973 non certifiés.'),
  ('File:Yamaha RD350 01.jpg','approximate','Autre RD350 routière à air en rassemblement, photographiée par k.ivoutin. Année individuelle inconnue, public et motos voisines visibles ; illustration de famille, pas preuve de finition initiale 1973.')],
 '1973-honda-cr250m':[
  ('File:Honda ELSINORE CR250M in the honda collection hall.JPG','approximate','Première famille Elsinore CR250M au Honda Collection Hall, photo Rainmaker47 de 2014. Millésime individuel non indiqué par la légende Commons ; ne prouve pas une première vente en 1973. Pas la CR moderne de 1996 malgré une autre légende Commons employant aussi CR250M.')]
}
reviews={m['id']:dict(reviewedAt='2026-12-24',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
reviews['1973-bmw-r90s']['photos'].append(dict(fileTitle='File:BMW R 90-S 1973 Würgau-20190922-RM-110754.jpg',approved=False,match='none',note='Préparation de course sans carénage et avec plaque de numéro ; le titre 1973 ne certifie pas la configuration routière initiale.'))
reviews['1973-honda-cr250m']['photos'].append(dict(fileTitle='File:Honda 1996 CR250M in the Honda Collection Hall.JPG',approved=False,match='none',note='Motocross moderne 1996, pas l’Elsinore initiale malgré le titre CR250M ; aucun équipement moderne transféré.'))
archive=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
if args.offline_previews:
 metadata=archive['finalistMetadata'];indexed={c.key(p['fileTitle']):(i,p)for i,p in enumerate(metadata)}
 selected=[]
 for mid,r in reviews.items():
  for choice in r['photos']:
   if not choice['approved']:continue
   i,p=indexed[c.key(choice['fileTitle'])];local=c.ROOT/f'candidate-{i}.jpg'
   if p['license']['status']!='allowed'or not p.get('metadata')or not p.get('thumbnailUrl')or not local.is_file():raise ValueError('Métadonnées ou aperçu autorisé manquant : '+choice['fileTitle'])
   # Re-evaluate recorded extmetadata; do not refresh or fabricate its check date.
   if c.license_policy(p['metadata'])!=p['license']:raise ValueError('Politique de licence incohérente')
   cache=c.ROOT/'data/.downloads'/hashlib.sha256((p['originalUrl']+str(p.get('sourceSha1',''))).encode()).hexdigest();cache.parent.mkdir(parents=True,exist_ok=True);cache.write_bytes(local.read_bytes());c.write(cache.with_suffix('.json'),dict(downloadUrl=p['thumbnailUrl']));selected.append(p['fileTitle'])
 c.info=lambda titles:[indexed[c.key(t)][1]for t in titles if c.key(t)in indexed]
 # Block any attempted network operation; all publication inputs must be local.
 def no_network(*a,**k):raise RuntimeError('Publication locale : données distantes manquantes')
 c.request=no_network;c.subprocess.check_output=no_network
 archive['publicationMode']='Existing API metadata and downloaded previews; no network refresh, no upscaling'
 archive['previewFiles']={p['fileTitle']:f'candidate-{i}.jpg'for i,p in enumerate(metadata)if p['fileTitle']in selected}
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
archive['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']]
for mid,title,note in [('1973-yamaha-rd250','File:1978 Yamaha RD 250 (8154011279).jpg','Préparation entièrement carénée, roues et équipements modifiés : pas une illustration routière initiale.'),('1973-yamaha-rd250','File:Yamaha RD250.jpg','Modèle refroidi par liquide de génération ultérieure ; titre générique RD250 insuffisant pour le modèle à air.'),('1973-yamaha-rd250','File:Yamaha RD 250 1976 (14306766622).jpg','Version donnée 1976, classement également RDX125 et identification de sous-version à clarifier ; ne pas forcer une correspondance initiale 1973.')]:archive['editorialDecisions'].append(dict(modelId=mid,fileTitle=title,approved=False,note=note))
c.write(repo/'data/photo-candidates-1973.json',archive)
