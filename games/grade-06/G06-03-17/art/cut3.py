# Üçüncü tur kesimi: sheets3.json sırasıyla ızgara hücrelerini game/assets/<ad>.webp yapar.
import json, os, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','game','assets'); D=os.path.join(HERE,'drafts')
def cuts(profile, size, n):
    """Her beklenen çizginin yakınındaki beyaz şeridin başı ve sonu."""
    edges=[0]
    for k in range(1,n):
        mid=round(size*k/n); idx=[i for i in range(mid-40,mid+40) if profile[i]>0.9]
        edges += [min(idx), max(idx)+1] if idx else [mid, mid]
    edges.append(size)
    return [(edges[2*i], edges[2*i+1]) for i in range(n)]
for name,cells in json.load(open(os.path.join(HERE,'sheets3.json'))).items():
    path=os.path.join(D,name)
    if not os.path.exists(path): print('YOK',name); continue
    im=Image.open(path).convert('RGB'); W,H=im.size; cols=2 if name.startswith('t') else 3
    white=np.asarray(im).min(axis=2)>225
    xs=cuts(white.mean(axis=0),W,cols); ys=cuts(white.mean(axis=1),H,cols)
    size=(900,600) if cols==2 else (600,400)
    for i,nm in enumerate(cells):
        a,c=xs[i%cols]; b,d=ys[i//cols]
        if nm.endswith('-bos'): continue
        im.crop((a+4,b+4,c-4,d-4)).resize(size,Image.LANCZOS).save(os.path.join(OUT,nm+'.webp'),quality=82,method=6)
    print(name,'kesildi')
# 6. işte maç resmi Amerikan futbolu ve forma numarası çizdi; okul bahçesindeki maç kullanılır.
import shutil
shutil.copyfile(os.path.join(OUT,'n-3-okul.webp'), os.path.join(OUT,'n-6-mac.webp'))
# Koro karesi kilise ve cübbe çizdi; oyunda kullanılmaz (16. işte boya ustası sahnesi var).
os.path.exists(os.path.join(OUT,'o-koro.webp')) and os.remove(os.path.join(OUT,'o-koro.webp'))
