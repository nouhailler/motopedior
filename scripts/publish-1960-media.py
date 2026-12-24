"""Publish reviewed Commons photographs in isolation, preserving the existing image library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1960-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1960.json').read_text())['models']
picks={
 '1960-bmw-r69s':[
  ('File:2007-07-22 BMW R 69 S, Bj. 1966 (kl).jpg','approximate','R 69 S donnée comme 1966, appartenant à BMW Mobile Tradition : autre millésime. Selle, coloris et accessoires ne certifient pas la configuration de livraison des premières R 69 S de 1960.'),
  ('File:BMW R69 S, Bj. 1963 am 10.06.2007.jpg','approximate','R 69 S donnée comme 1963 : autre millésime, avec selle Schorsch-Meier ajoutée ultérieurement selon la description. Les accessoires et chiffres iconographiques ne remplacent pas la documentation de la première série.')],
 '1960-bmw-r27':[
  ('File:Beuel-classics-22032015-085.jpg','exact','BMW R 27 identifiée au rassemblement Beuel Classics 2015. Modèle reconnu, mais millésime individuel, restauration et chaque équipement ne sont pas certifiés. La R 26 reste distincte.'),
  ('File:Classic Days Berlin 2026 BMW R27.jpg','exact','BMW R 27 aux Classic Days Berlin 2026. Année de construction individuelle non certifiée ; la selle et les accessoires de cet exemplaire ne sont pas généralisés à la série de 1960.')],
 '1960-honda-cb72':[
  ('File:Honda Dream C72 Super Sports.jpg','exact','La description du fichier identifie une Dream CB72 Super Sports de 1960 malgré le titre abrégé C72. La C72 utilitaire et la CB77 de 305 cm³ ne sont pas substituées. Marché et vilebrequin de l’exemplaire exposé non certifiés.')],
 '1960-ariel-arrow':[
  ('File:Ariel Arrow 250cc (1961).jpg','approximate','Arrow donnée comme 1961 : autre millésime et variante proche. La sous-version standard ou Super Sports/Golden Arrow de cette machine à finition dorée n’est pas certifiée. Elle illustre la famille, sans être présentée comme une Arrow standard de 1960 ni valider ses culasses, sa puissance ou ses accessoires.')]
}
reviews={m['id']:{'reviewedAt':'2026-12-23','note':picks[m['id']][0][2],'photos':[dict(fileTitle=title,approved=True,match=match,note=note) for title,match,note in picks[m['id']]]} for m in models}
reviews['1960-bmw-r69s']['photos'].append(dict(fileTitle='File:BMW R69S (1960) Solitude Revival 2022 1X7A0018.jpg',approved=False,match='none',note='Attelage transformé en configuration de compétition. Malgré le millésime 1960 du titre, ce n’est pas une vue de la R 69 S routière de série retenue ici.'))
reviews['1960-bmw-r27']['photos'].append(dict(fileTitle='File:BMW R27 Athens.jpg',approved=False,match='none',note='La page du fichier signale une identification contestée ; restauration et modifications possibles. Fichier exclu malgré sa licence réutilisable.'))
reviews['1960-ariel-arrow']['photos'].append(dict(fileTitle='File:Ariel Arrow 250 Special (1959).jpg',approved=False,match='none',note='Machine spéciale ou transformée, datation 1959 non établie par la seule photo. Ne certifie pas la configuration de l’Arrow initiale de 1960.'))
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([title for choices in picks.values() for title,_,_ in choices])
p['models'].append(dict(modelId='published-finalists',queryMethod='imageinfo-by-title',candidates=finalists));c.write(c.ROOT/'data/commons-inventory.json',p)
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
