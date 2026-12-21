"""Publish individually reviewed Commons photographs in an isolated staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1949-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1949.json').read_text())['models']
picks={
'1949-honda-dream-d':('File:Honda Dream D.jpg','Honda Dream D donnée comme 1949 dans Commons. Autre exemplaire photographié ; les finitions et accessoires restaurés ne certifient pas chaque détail de la production initiale. Ne pas confondre avec la Dream E quatre-temps.'),
'1949-triumph-thunderbird6t':('File:1949 Triumph 6T Thunderbird motorcycle (5956780455).jpg','Triumph6T Thunderbird de 1949 au National Motor Museum de Beaulieu. Photographie d’un exemplaire conservé ; son état d’exposition ne certifie pas tous les équipements employés lors de la démonstration de Montlhéry.'),
'1949-norton-dominator7':('File:1950 Norton Dominator Model 7 left hand side.jpg','Norton Dominator Model7 donnée comme 1950 : autre millésime de la famille initiale à suspension arrière coulissante. Ce cliché ne certifie pas chaque équipement de 1949. Les versions à bras oscillant et le Model88 Featherbed sont distincts.'),
'1949-sunbeam-s8':('File:Classic Show Brno 2011 (047).jpg','Sunbeam S8 donnée comme 1949 dans Commons, photographiée au Classic Show de Brno en 2011. Autre exemplaire restauré ; les accessoires et finitions ne certifient pas tous les détails de sortie d’usine. Distincte de la S7 et de la S7 Deluxe.')}

reviews={m['id']:{'reviewedAt':'2026-12-21','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text());finalists=c.info([v[0] for v in picks.values()])
for f in finalists:print(f['fileTitle'],f['author'],f['license'],flush=True)
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=finalists))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
