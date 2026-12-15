"""Publish reviewed Commons photos in an isolated1941 staging library."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent));import commons_sync as c
c.ROOT=Path('/tmp/mp1941-media');(c.ROOT/'public/images').mkdir(parents=True,exist_ok=True)
models=json.loads((Path(__file__).resolve().parents[1]/'data/verified-1941.json').read_text())['models']
picks={
'1941-bmw-r75':('File:Ebermannstadt BMW R75 military 17RM1329.jpg','BMW R75 militaire avec side-car ; millésime de l’exemplaire photographié non confirmé. Autre exemplaire/configuration restaurée, distinct des R75/5 et des R71.'),
'1941-zundapp-ks750':('File:Zundapp KS750 WH108675 at the War & Peace show 2010.JPG','KS750 photographiée au War & Peace Show2010 ; autre exemplaire restauré, millésime non confirmé. Les accessoires ne certifient pas la configuration des premières séries de1941.'),
'1941-matchless-g3l':('File:Matchless G3L 350 (1941).jpg','G3L donnée comme1941 au rassemblement du Speichenmuseum ; autre exemplaire/configuration restaurée. La fourche télescopique la distingue de la G3/WO.'),
'1941-indian-741':('File:Indian Scout 741-B (1942) - 14525939738.jpg','Indian741-B de1942 : autre millésime/exemplaire de la famille militaire. Ne représente pas l’exemplaire1941 civilisé et modifié à596cm³ décrit par l’essai.'),
'1941-mmz-m72':('File:Bobowa IMZ M-72 (2).jpg','M-72 de production IMZ/Irbit photographiée à Bobowa : production ultérieure à la série moscovite de1941. Illustration de famille uniquement ; usine et millésime1941 ne sont pas attribués à la moto photographiée.'),
'1941-dkw-rt125':('File:DKW RT 125 (1940–1941).jpg','RT125 donnée comme série1940–1941 dans Commons ; autre exemplaire photographié, année individuelle non confirmée. Les versions militaires RT125-1 et les productions d’après-guerre ne sont pas substituées.')}
reviews={m['id']:{'reviewedAt':'2026-12-15','note':picks[m['id']][1],'photos':[{'fileTitle':picks[m['id']][0],'approved':True,'match':'approximate','note':picks[m['id']][1]}]} for m in models}
c.write(c.ROOT/'data/photo-reviews.json',reviews)
p=json.loads((c.ROOT/'data/commons-inventory.json').read_text())
p['models'].append(dict(modelId='reviewed-finalists',queryMethod='imageinfo-by-title',candidates=c.info([p[0] for p in picks.values()])))
c.write(c.ROOT/'data/commons-inventory.json',p)
c.publish([dict(id=m['id'],brand=m['brand'],model=m['name']) for m in models])
