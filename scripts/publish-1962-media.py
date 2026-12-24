"""Publish individually reviewed Commons files in an isolated staging directory."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1962-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1962.json').read_text())['models']
picks={
 '1962-yamaha-yds2':[
  ('File:Yamaha YD2 - Yamaha YDS2 (23031013531).jpg','approximate','Vue de musée réunissant une YD2 de 1959 au premier plan et une YDS2 donnée comme 1962 derrière elle, réservoir blanc et bleu. La YDS2 est partiellement masquée : la YD2 au premier plan n’est pas présentée comme la YDS2. Illustration de groupe, sans certification de chaque équipement de livraison.')],
 '1962-norton-650ss':[
  ('File:Norton 650SS.JPG','exact','650SS donnée comme 1962 au National Motor Museum de Beaulieu. Exemplaire de musée ; les accessoires, pièces restaurées et équipements ne certifient pas chaque machine de série.'),
  ('File:1962 Norton 650 SS Dominator.jpg','exact','Vue de profil d’une 650SS donnée comme 1962 par Yesterdays Antique Motorcycles. Original de 631 pixels de large, sans agrandissement artificiel ; restauration et équipements non généralisés à la gamme.'),
  ('File:1965 Norton 650ss 01.jpg','approximate','650SS donnée comme 1965 : autre millésime. Les équipements et la finition de cet exemplaire ne sont pas attribués à la version 1962.')],
 '1962-honda-cl72':[
  ('File:Honda CL72.jpg','exact','CL72 Scrambler donnée comme 1962 au Honda Collection Hall. La CL77 et la CL250 ne sont pas substituées ; l’état de musée ne certifie pas chaque équipement d’origine.')],
 '1962-honda-cr93':[
  ('File:Honda CR93.jpg','exact','CR93 Benly Racing donnée comme 1962 au Honda Collection Hall, en configuration de compétition. Cette vue ne documente pas l’équipement de la version routière munie de composants de sécurité, également lancée en 1962.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]} for m in models}
reviews['1962-yamaha-yds2']['photos'].append(dict(fileTitle='File:Yamaha Sports 250S YDS-1.jpg',approved=False,match='none',note='YDS-1 déjà cataloguée, pas la YDS-2 recherchée ; aucune substitution par le modèle précédent.'))
reviews['1962-norton-650ss']['photos'].append(dict(fileTitle='File:Mike Crick, Best Norton. 1969 Norton Mercury.jpg',approved=False,match='none',note='Mercury 1969, modèle différent malgré sa présence dans la catégorie Commons 650SS.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
