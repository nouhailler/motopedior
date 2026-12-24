"""Publish reviewed Commons photos in isolation from the existing library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1961-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1961.json').read_text())['models']
picks={
 '1961-honda-monkey-z100':[
  ('File:1961 Honda Z100, Deutsches Zweirad- und NSU-Museum Neckarsulm.jpg','approximate','Z100 donnée comme 1961 au musée de Neckarsulm. Le même exemplaire est décrit avec un phare de CZ100 ajouté : cette vue n’atteste pas chaque équipement des machines de parc de 1961.'),
  ('File:Honda Z100 Neckarsulm.jpg','approximate','Z100 du musée de Neckarsulm, offerte par Honda en 1964 selon la description, avec phare avant de CZ100. La date du don n’est pas la première construction ; les équipements ajoutés ne sont pas transférés à la fiche 1961.')],
 '1961-honda-cb77':[
  ('File:Honda CB77 Blue.jpg','exact','CB77 identifiée au Barber Vintage Museum. Millésime individuel, marché de livraison et chaque équipement non certifiés ; la photo illustre le modèle sans prouver la configuration américaine initiale de 1961.'),
  ('File:1963 Honda CB77 305 Superhawk (17297158948).jpg','approximate','CB77 donnée comme 1963 : autre millésime. Selle, accessoires, restauration et performances de cet exemplaire ne certifient pas la version américaine de 1961.')],
 '1961-honda-rc162':[
  ('File:Honda RC162 National Motor Museum, Beaulieu.jpg','exact','RC162 identifiée au National Motor Museum de Beaulieu. L’exemplaire exposé ne certifie pas chaque pièce ou réglage de la machine engagée en 1961 ; les RC161, RC163 et RC166 ne sont pas substituées.'),
  ('File:Honda RC162.jpg','exact','RC162 donnée comme 1961 et associée à Mike Hailwood. Vue d’un exemplaire de musée, sans certification de chaque élément d’origine ou des réglages de course.')],
 '1961-ariel-supersports':[
  ('File:Ariel Golden Arrow.jpg','exact','Golden Arrow identifiée comme la version Super Sports de la famille Arrow. Millésime individuel et accessoires non certifiés ; la version standard reste distincte.'),
  ('File:Ariel Golden Arrow 1961 - Flickr - mick - Lumix.jpg','approximate','Golden Arrow donnée comme 1961, équipée d’un carénage et d’un pare-brise. Les accessoires de cet exemplaire ne sont pas présentés comme l’équipement standard livré par Ariel.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=t,approved=True,match=match,note=note) for t,match,note in picks[m['id']]]} for m in models}
reviews['1961-honda-monkey-z100']['photos'].append(dict(fileTitle='File:Honda Monkey Z100 1961 in Honda Collection Hall.jpg',approved=False,match='none',note='Licence CC BY-SA 2.1 Japon non prise en charge automatiquement par la chaîne actuelle ; une autre vue sous CC BY-SA 4.0 est retenue. Ce refus technique ne qualifie pas la licence de restrictive.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());ps=c.info([t for choices in picks.values() for t,_,_ in choices]);a['models'].append(dict(modelId='published-finalists',queryMethod='imageinfo-by-title',candidates=ps));c.write(c.ROOT/'data/commons-inventory.json',a)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
