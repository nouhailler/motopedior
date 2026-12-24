"""Publish four reviewed Commons photos in isolation from previous annual lots."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1965-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1965.json').read_text())['models']
picks={
 '1965-honda-cb450':('File:Honda Dream CB450.jpg','exact','Dream CB450 donnée comme 1965 au Honda Collection Hall. Première série identifiée ; l’état de musée ne certifie pas chaque pièce d’origine. Les K5, Nighthawk et scramblers ultérieurs ne sont pas substitués.'),
 '1965-yamaha-ym1':('File:Yamaha YM1.jpg','exact','YM1 donnée comme 1965 au Yamaha Communication Plaza. Modèle et année de la notice identifiés, sans garantir chaque pièce d’origine ni généraliser les accessoires d’autres millésimes.'),
 '1965-suzuki-t20':('File:Suzuki T20.JPG','exact','T20 donnée comme 1965 au Suzuki History Museum. Vue de la famille japonaise Colleda 250 T20 ; marchés export et modifications d’exemplaires restaurés non certifiés. La Triumph Tiger Cub T20 est un autre modèle.'),
 '1965-royalenfield-continentalgt':('File:Royal Enfield Continental GT 1966 - Flickr - mick - Lumix.jpg','approximate','Continental GT historique de la classe 250 donnée comme 1966, avec carénage et pare-brise ajoutés. Autre millésime et accessoires non présentés comme équipements de livraison 1965 ; ne pas confondre avec les Continental GT modernes de 535 ou 650 cm³.')
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][2],'photos':[dict(fileTitle=picks[m['id']][0],approved=True,match=picks[m['id']][1],note=picks[m['id']][2])]} for m in models}
reviews['1965-honda-cb450']['photos'].append(dict(fileTitle='File:Paris - Bonhams 2016 - Honda CB 450 - 1966 - 001.jpg',approved=False,match='none',note='Le titre évoque 1966 mais la description identifie une K5 de 1972 ; ne pas substituer cette version à la première série 1965.'))
reviews['1965-royalenfield-continentalgt']['photos'].append(dict(fileTitle='File:Royal Enfield Continental GT-pic1.jpg',approved=False,match='none',note='Continental GT moderne de 535 cm³ à injection, autre génération ; pas la 250 britannique.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
