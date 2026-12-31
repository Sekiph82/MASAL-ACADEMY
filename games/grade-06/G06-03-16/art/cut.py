# Macenta zeminli çizim sayfalarını keser -> game/assets/*.webp (kullanım: python cut.py)
import os, numpy as np
from PIL import Image
from scipy import ndimage
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','game','assets'); os.makedirs(OUT,exist_ok=True)

def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g
    alpha=np.clip((150-m)/90,0,1)
    edge=alpha<0.999
    spill=np.clip(m-30,0,None)*(edge|(b>r*0.85))
    r=r-spill; b=b-spill
    return np.dstack([r,g,b,alpha*255]).clip(0,255).astype(np.uint8)

def sheet(name,cols,rows,names,size):
    p=os.path.join(HERE,'drafts',name)
    if not os.path.exists(p): print('yok',name); return
    arr=key(Image.open(p)); H,W=arr.shape[:2]
    lab,n=ndimage.label(arr[...,3]>40)
    cells={}
    for i,sl in enumerate(ndimage.find_objects(lab),1):
        ys,xs=sl
        if (ys.stop-ys.start)*(xs.stop-xs.start)<80: continue
        cy,cx=(ys.start+ys.stop)/2,(xs.start+xs.stop)/2
        cells.setdefault((min(rows-1,int(cy*rows/H)),min(cols-1,int(cx*cols/W))),[]).append(i)
    for k,nm in enumerate(names):
        if not nm: continue
        mask=ndimage.binary_dilation(np.isin(lab,cells[(k//cols,k%cols)]),iterations=2)
        a=arr.copy(); a[...,3]=np.where(mask,a[...,3],0)
        c=Image.fromarray(a,'RGBA'); c=c.crop(c.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox())
        s=size.get(nm,size['_']) if isinstance(size,dict) else size
        k2=s/max(c.size); c=c.resize((max(1,round(c.width*k2)),max(1,round(c.height*k2))),Image.LANCZOS)
        c.save(os.path.join(OUT,nm+'.webp'),quality=88,method=6)

sheet('civi.png',4,1,['civi-idle','civi-cheer','civi-puzzled','civi-point'],420)
sheet('icons1.png',4,3,['p-goz','p-gozluk','p-sut','p-sutcu','p-dis','p-disci','p-tuz','p-tuzluk','p-simit','p-simitci','p-boya','p-boyaci'],300)
sheet('icons2.png',4,3,['p-kulak','p-kulaklik','p-balik','p-bal','p-balikci','p-pasta','p-pastaci','p-kazak','p-kaz','p-pas','p-masal','p-masa'],300)
sheet('icons3.png',3,2,['p-kitaplar','p-ev','p-yol',None,'p-corba','p-kapilar'],300)
sheet('parts.png',3,1,['machine','block','crate'],{'_':700,'block':192,'machine':800})
sheet('icons4.png',3,1,['p-gozlukcu','p-kitapci','p-kitaplik'],300)
sheet('icons5.png',4,3,['p-kar','p-su','p-at','p-kitap','p-agac','p-kanat','p-top','p-kopek','p-corap','p-sepet','p-cocuk'],300)
sheet('icons6b.png',4,2,['yutak-bekle','yutak-ac','yutak-cigne','yutak-red','koruk','p-yolcu','p-kase',None],{'_':300,'yutak-bekle':420,'yutak-ac':420,'yutak-cigne':420,'yutak-red':420})
for nm in ['bg','bg-paint','bg-store','bg-roof','bg-night']:
    p=os.path.join(HERE,'drafts',nm+'.png')
    if os.path.exists(p): Image.open(p).convert('RGB').resize((1536,1024),Image.LANCZOS).save(os.path.join(OUT,nm+'.webp'),quality=80,method=6)
# iki resimde macenta kenar kaldı: kenarı bir tık içeri al
from PIL import ImageFilter
for nm in ['p-goz','p-kulak']:
    f=os.path.join(OUT,nm+'.webp'); c=Image.open(f).convert('RGBA'); c.putalpha(c.getchannel('A').filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(0.8))); c.save(f,quality=88,method=6)
print(sorted(os.listdir(OUT)))
# yolcu resmi ayrı sayfadan (insan yolcu); kazanlı yolcunun yerine geçer
p=os.path.join(HERE,'drafts','yolcu.png')
if os.path.exists(p):
    a=key(Image.open(p)); c=Image.fromarray(a,'RGBA'); c=c.crop(c.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox()); k=300/max(c.size); c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS).save(os.path.join(OUT,'p-yolcu.webp'),quality=88,method=6)
