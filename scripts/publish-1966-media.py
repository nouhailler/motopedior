"""Publish individually reviewed Commons photos in an isolated annual staging area."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1966-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1966.json').read_text())['models']
picks={
 '1966-honda-c50':[
  ('File:HondaC50.JPG','approximate','C50 identifiée comme modèle néerlandais, photographiée en 2007. Millésime individuel et configuration de marché non certifiés pour la première C50 japonaise de 1966 ; cette vue illustre la famille OHC, pas chaque équipement initial. Licence CC BY-SA 3.0 choisie parmi les licences proposées.')],
 '1966-kawasaki-w1':[
  ('File:Japan-Mobility-Show-2025-RuinDig 2743.jpg','exact','650-W1 identifiée sur le stand Kawasaki au Japan Mobility Show 2025. Date de prise de vue distincte du lancement historique 1966 ; millésime individuel et état de restauration non certifiés. La W230 exposée à proximité n’est pas substituée.'),
  ('File:Japan-Mobility-Show-2025-RuinDig 2744.jpg','exact','Vue de détail du côté droit de la 650-W1 exposée au Japan Mobility Show 2025. Le détail ne remplace pas la photo principale entière et ne certifie pas chaque pièce d’origine.')],
 '1966-kawasaki-a1':[
  ('File:KAWASAKI 250AI SAMURAI.JPG','exact','250 A1 Samurai identifiée au Kawasaki World. Le titre emploie AI au lieu de A1 ; la description et l’étiquette de musée désignent la Samurai routière. Millésime individuel et chaque pièce de livraison non certifiés ; A1R et A1SS restent distinctes.')],
 '1966-yamaha-yds3c':[
  ('File:1966 Yamaha YDS-3C.JPG','exact','YDS-3C donnée comme 1966 au Yamaha Communication Plaza. Scrambler Big Bear identifié, distinct de la YDS-3 routière ; l’état de musée ne certifie pas chaque pièce d’origine.'),
  ('File:Yamaha YDS 3C (1966).jpg','exact','YDS-3C donnée comme 1966 au Hebden Bridge Vintage Weekend. Accessoires et restauration de l’exemplaire non généralisés à toute la production ; les échappements relevés ne sont pas attribués à la YDS-3 routière.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]} for m in models}
for mid,title,note in [
 ('1966-honda-c50','File:1966 Honda CA100 Super Cub instruments.jpg','CA100 et vue d’instruments, pas la C50 OHC recherchée ; une date 1966 ne valide pas la correspondance du modèle.'),
 ('1966-kawasaki-w1','File:Kawasaki W175 SE.jpg','W175 moderne, autre modèle ; le préfixe W1 dans les résultats ne suffit pas à identifier une W1 historique.'),
 ('1966-kawasaki-a1','File:Kawasaki A 1 Samurai Umbau.jpg','A1 modifiée avec carénage ajouté, sans preuve de configuration de livraison ; vue de musée privilégiée.'),
 ('1966-yamaha-yds3c','File:Flickr - ronsaunders47 - THE YAMAHA YDS3 1966. TWO STROKE TWIN..jpg','YDS-3 routière, pas la scrambler YDS-3C. Cette décision ne modifie pas son usage déjà approuvé pour illustrer la famille routière.')]:
 reviews[mid]['photos'].append(dict(fileTitle=title,approved=False,match='none',note=note))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
