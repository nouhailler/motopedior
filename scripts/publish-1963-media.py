"""Publish reviewed Commons photos in isolation, preserving the old library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1963-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1963.json').read_text())['models']
picks={
 '1963-honda-cz100':[
  ('File:Cz100 mk2 800x600.jpg','approximate','CZ100 Mk2 identifiée ; version de série ultérieure, pas la preuve de l’équipement de la construction achevée fin 1963. Original de 800 × 600 pixels, sans agrandissement artificiel. Z100 et Z50 ne sont pas substituées.')],
 '1963-honda-c200':[
  ('File:Honda C200 "90" (1965).jpg','approximate','C200 donnée comme 1965, photographiée au Capesthorne Hall Classic Car Show. Autre millésime : couleur, restauration et accessoires ne certifient pas la configuration de lancement 1963 ; CA200, CT200 et C201 restent distinctes.')],
 '1963-yamaha-yg1':[
  ('File:1963 Yamaha YG-1.JPG','exact','YG-1 donnée comme 1963 au Yamaha Communication Plaza. Modèle et année de la notice identifiés ; l’état de musée ne certifie pas chaque pièce d’origine.'),
  ('File:YAMAHA YG-1 1963 Yamaha Communication Plaza.jpg','exact','Autre vue de la YG-1 donnée comme 1963 au Yamaha Communication Plaza. Les éventuelles restaurations ne sont pas transférées comme spécifications de sortie.')],
 '1963-triumph-tiger90':[
  ('File:Triumph Tiger 90 (ERE 56E) - 10 August 2025.jpg','approximate','Tiger 90 bicylindre photographiée à Ilkeston en 2025. Millésime individuel non certifié ; clignotants, pneus et absence du carénage initial ne décrivent pas l’équipement 1963. La plaque ne devient pas une date certaine de construction.'),
  ('File:Triumph Tiger 90.jpg','approximate','Tiger 90 bicylindre de la famille 350 identifiée. Millésime individuel et équipements non certifiés ; cette vue illustre la famille sans prouver une configuration de livraison 1963.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]} for m in models}
reviews['1963-honda-cz100']['photos'].append(dict(fileTitle='File:Honda Z100 Neckarsulm.jpg',approved=False,match='none',note='Z100 de parc avec phare de CZ100 ajouté ; ce phare ne transforme pas la moto en CZ100. La photo reste conservée sur la fiche Z100 existante.'))
reviews['1963-triumph-tiger90']['photos'].append(dict(fileTitle='File:Triumph Tiger 90 1937 Barber.jpg',approved=False,match='none',note='Tiger 90 monocylindre d’avant-guerre, pas la T90 bicylindre de la gamme 1963.'))
reviews['1963-triumph-tiger90']['photos'].append(dict(fileTitle='File:Triumph Tiger 90 i.jpg',approved=False,match='none',note='Machine présentant une préparation de compétition ; ne pas l’utiliser pour certifier les équipements de la routière de série.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
