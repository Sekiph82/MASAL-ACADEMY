# Macenta zeminli çizim sayfalarını keser -> game/assets/*.webp
import os, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','game','assets'); os.makedirs(OUT,exist_ok=True)

def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32)
    r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g                      # macentalık
    alpha=np.clip((150-m)/90,0,1)
    # kenardaki macenta taşmasını bastır
    spill=np.clip(np.minimum(r,b)-g-40,0,None)*((alpha<1)|(b>r*0.9))
    edge=alpha<0.999
    r=np.where(edge,r-spill,r); b=np.where(edge,b-spill,b)
    return Image.fromarray(np.dstack([r,g,b,alpha*255]).clip(0,255).astype(np.uint8),'RGBA')

def sheet(name,cols,rows,names,height):
    p=os.path.join(HERE,'drafts',name)
    if not os.path.exists(p): return
    im=key(Image.open(p)); A=np.asarray(im)[...,3]>40
    from scipy import ndimage
    lab,n=ndimage.label(A)
    objs=ndimage.find_objects(lab); W,H=im.size
    cells={}
    for i,sl in enumerate(objs,1):
        ys,xs=sl; cy,cx=(ys.start+ys.stop)/2,(xs.start+xs.stop)/2
        if (ys.stop-ys.start)*(xs.stop-xs.start)<60: continue
        cells.setdefault((min(rows-1,int(cy*rows/H)),min(cols-1,int(cx*cols/W))),[]).append(i)
    for k,nm in enumerate(names):
        if not nm: continue
        ids=cells[(k//cols,k%cols)]
        mask=np.isin(lab,ids)
        arr=np.asarray(im).copy(); arr[...,3]=np.where(mask,arr[...,3],0)
        c=Image.fromarray(arr,'RGBA'); c=c.crop(c.getbbox())
        h=height.get(nm,height['_']) if isinstance(height,dict) else height
        c=c.resize((max(1,round(c.width*h/c.height)),h),Image.LANCZOS)
        c.save(os.path.join(OUT,nm+'.webp'),quality=88,method=6)

sheet('hero.png',4,2,['run1','run2','jump','fall','f1','f2','f3','f4'],{'_':260,'f1':150,'f2':200})
sheet('props.png',3,2,['sock','sockjump','star','door','dooropen','plank'],{'_':300,'star':128,'plank':64})
sheet('customers.png',3,2,['rifki','nevin','pitir','rifki-no','nevin-no','pitir-no'],260)
for name,size,out in (('world.png',(960,540),'world'),('studio.png',(1400,876),'studio')):
    p=os.path.join(HERE,'drafts',name)
    if os.path.exists(p): Image.open(p).convert('RGB').resize(size,Image.LANCZOS).save(os.path.join(OUT,out+'.webp'),quality=80,method=6)
# Her müşterinin kendi manzarası
for n in ('rifki','nevin','pitir'):
    p=os.path.join(HERE,'drafts','bg-'+n+'.png')
    if os.path.exists(p): Image.open(p).convert('RGB').resize((1080,1080),Image.LANCZOS).save(os.path.join(OUT,'bg-'+n+'.webp'),quality=80,method=6)
# Büyüme turu 1 (yeni üç bölüm)
sheet('customers2.png',4,2,['paytak','baykus','kirpi','robi','paytak-no','baykus-no','kirpi-no','robi-no'],260)
sheet('fruits.png',4,2,['it-elmaK','it-elmaY','it-elmaS','it-domates','it-topK','it-armutY','it-armutS','it-topY'],150)
sheet('fruits2.png',4,1,['it-domatesY','it-domatesS','it-armutK','it-topS'],150)
for n in ('paytak','baykus','kirpi'):
    p=os.path.join(HERE,'drafts','bg-'+n+'.png')
    if os.path.exists(p): Image.open(p).convert('RGB').resize((1080,1080),Image.LANCZOS).save(os.path.join(OUT,'bg-'+n+'.webp'),quality=80,method=6)
print(sorted(os.listdir(OUT)))

# Film kareleri aynı tuvalde, tabana hizalı ve aynı ölçekte
if os.path.exists(os.path.join(HERE,'drafts','hero.png')):
    im=key(Image.open(os.path.join(HERE,'drafts','hero.png'))); W,H=im.size
    for i in range(4):
        cell=im.crop((i*W//4,H//2,(i+1)*W//4,H)); box=cell.getbbox()
        c=Image.new('RGBA',(W//4,H//2)); part=cell.crop(box)
        c.paste(part,((c.width-part.width)//2,c.height-part.height-8),part)
        c.resize((300,round(300*c.height/c.width)),Image.LANCZOS).save(os.path.join(OUT,f'f{i+1}.webp'),quality=88,method=6)
