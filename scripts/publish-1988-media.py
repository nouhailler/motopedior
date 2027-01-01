#!/usr/bin/env python3
"""Publish six reviewed 1988-family views in isolated staging only."""
import json,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
repo=Path(__file__).resolve().parents[1];c.ROOT=Path('/tmp/mp1988-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((repo/'data/verified-1988.json').read_text())['models']
picks={
 '1988-honda-xrv650':[('File:Honda Africatwin.jpg','approximate','Africa Twin XRV650 donnée 1988 par Rikita, vue entière en exposition. Grille de phares de type export visible, marché précis non certifié : ne prouve pas l’équipement japonais RD03 de la fiche. Pas XRV750 id12 ni NXR750 de rallye ; les accessoires ne deviennent pas des données de série.')],
 '1988-honda-gl1500':[('File:Honda GL1500 Gold Wing.jpg','approximate','Gold Wing GL1500 donnée 1988 au Honda Collection Hall, par Rikita, vue entière de trois quarts. Millésime déclaré mais marché précis et tous équipements non certifiés ; illustration de la famille SC22, pas preuve de tous les chiffres de l’import japonais. Pas GL1200 quatre cylindres, SE tardive, GL1800 ou tricycle.')],
 '1988-suzuki-rgv250':[('File:SUZUKI Γ VJ21A.JPG','approximate','RGV250 Gamma VJ21A par Shohei ninomiya, vue latérale entière noire. Millésime, marché et état de chaque pièce non certifiés ; bulle et autocollants/équipement actuels ne prouvent pas configuration japonaise de série 1988. Pas VJ22/23, Wolf nue ou RG250 parallèle.'),('File:Suzuki RGV250Γ 01.jpg','approximate','RGV250 Gamma au Barber Motorcycle Museum, par Mike Schinkel, vue latérale entière de première allure avec fourche conventionnelle et deux échappements à droite. Année/marché précis non fournis ; galerie familiale sans transfert de chiffres ou d’équipement vers la VJ21 initiale japonaise.')],
 '1988-yamaha-tdr250':[('File:Motodays 2015 105.JPG','approximate','Yamaha TDR250 bleue en exposition Motodays 2015, par Nicholas Gemini, vue entière de trois quarts et catégorie Commons TDR250. Millésime et marché non certifiés ; ne prouve pas la configuration japonaise initiale, les chiffres de masse ou les rapports. Pas TDR125/50, TZR carénée ou prototype de rallye.'),('File:Yamaha TDR250.jpg','approximate','TDR250 donnée 1990 par Il cacciatore, propriétaire et photographe déclaré. Autre millésime que 1988 ; vue entière de trois quarts, équipement et pneumatiques actuels non certifiés comme originaux. Galerie de famille, image 1103 × 965 px non agrandie.')]
}
reviews={m['id']:dict(reviewedAt='2027-01-01',note=picks[m['id']][0][2],photos=[dict(fileTitle=t,approved=True,match=match,note=note)for t,match,note in picks[m['id']]])for m in models}
for mid,t,n in [
 ('1988-honda-xrv650','File:Honda AfricaTwinMarathon-r.jpg','Marathon de compétition donnée 1989, pas RD03 routière japonaise initiale.'),
 ('1988-honda-xrv650','File:Honda Africa Twin 650.jpg','Exemplaire 1989, faible définition 531 px ; autre vue plus lisible retenue, droits non remis en cause.'),
 ('1988-honda-gl1500','File:Honda Gold Wing GL1500 JM 2023 06 04.jpg','Métadonnées GFDL 1.2 seule, licence non prise en charge : exclue.'),
 ('1988-honda-gl1500','File:Honda GoldWing GL 1200 DSC00076.JPG','Titre GL1200 contre description GL1500 : identification contradictoire, non retenue.'),
 ('1988-honda-gl1500','File:Honda SC22, Goldwing GL 1500 SE-US, 1998.jpg','SE américaine donnée 1998, équipements tardifs, non retenue pour la fiche initiale.'),
 ('1988-suzuki-rgv250','File:Suzuki RGV250Γ VJ22A.jpg','VJ22A, génération différente de la VJ21 initiale.'),
 ('1988-suzuki-rgv250','File:RGV 250 1993.jpg','VJ22 donnée 1993, autre génération.'),
 ('1988-suzuki-rgv250','File:RGV VJ21.jpg','Modèle VJ21 déclaré, domaine public explicite mais définition 902 px et qualité moins nette que les vues retenues ; non sélectionnée, droits non remis en cause.')]:reviews[mid]['photos'].append(dict(fileTitle=t,approved=False,match='none',note=n))
c.write(c.ROOT/'data/photo-reviews.json',reviews);c.publish([dict(id=m['id'],brand=m['brand'],model=m['name'])for m in models])
a=json.loads((c.ROOT/'data/commons-inventory.json').read_text());a['editorialDecisions']=[dict(modelId=mid,**p)for mid,r in reviews.items()for p in r['photos']];a['additionalLookups']=[dict(method='allcategories',prefix=p)for p in ['Honda Africa','Honda Gold','Honda XRV','Suzuki RGV','Yamaha TDR']]+[dict(method='categorymembers',category=p)for p in ['Honda XRV650','Honda Gold Wing GL 1500','Suzuki RGV250']];c.write(repo/'data/photo-candidates-1988.json',a)
