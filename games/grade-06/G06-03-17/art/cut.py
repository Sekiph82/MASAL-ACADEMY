# Taslakları keser -> game/assets/*.webp (kullanım: python cut.py)
import os, numpy as np
from PIL import Image
from scipy import ndimage
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','game','assets'); D=os.path.join(HERE,'drafts')

def key(im):
    a=np.asarray(im.convert('RGB')).astype(np.float32); r,g,b=a[...,0],a[...,1],a[...,2]
    m=np.minimum(r,b)-g
    alpha=np.clip((150-m)/90,0,1)
    spill=np.clip(m-30,0,None)*((alpha<0.999)|(b>r*0.85))
    return np.dstack([r-spill,g,b-spill,alpha*255]).clip(0,255).astype(np.uint8)

def sheet(name,names,size):
    arr=key(Image.open(os.path.join(D,name))); H,W=arr.shape[:2]; cols=len(names)
    lab,n=ndimage.label(arr[...,3]>40)
    cells={}
    for i,sl in enumerate(ndimage.find_objects(lab),1):
        ys,xs=sl
        if (ys.stop-ys.start)*(xs.stop-xs.start)<80: continue
        cells.setdefault(min(cols-1,int((xs.start+xs.stop)/2*cols/W)),[]).append(i)
    for k,nm in enumerate(names):
        mask=ndimage.binary_dilation(np.isin(lab,cells[k]),iterations=2)
        a=arr.copy(); a[...,3]=np.where(mask,a[...,3],0)
        c=Image.fromarray(a,'RGBA'); c=c.crop(c.getchannel('A').point(lambda v:255 if v>20 else 0).getbbox())
        s=size/max(c.size); c=c.resize((round(c.width*s),round(c.height*s)),Image.LANCZOS)
        c.save(os.path.join(OUT,nm+'.webp'),quality=88,method=6)

def photos(name,names):
    """2x2 resim sayfası: beyaz artı işaretinin yerini bulur, dört resmi keser."""
    im=Image.open(os.path.join(D,name)).convert('RGB'); W,H=im.size
    white=(np.asarray(im).min(axis=2)>232)
    def band(profile,mid,span):
        idx=[i for i in range(mid-span,mid+span) if profile[i]>0.92]
        return (min(idx),max(idx)+1) if idx else (mid,mid)
    x0,x1=band(white.mean(axis=0),W//2,60); y0,y1=band(white.mean(axis=1),H//2,60)
    boxes=[(0,0,x0,y0),(x1,0,W,y0),(0,y1,x0,H),(x1,y1,W,H)]
    for nm,(a,b,c,d) in zip(names,boxes):
        im.crop((a+4,b+4,c-4,d-4)).resize((720,480),Image.LANCZOS).save(os.path.join(OUT,nm+'.webp'),quality=84,method=6)

sheet('kursun.png',['kursun-idle','kursun-cheer','kursun-puzzled','kursun-point'],460)
photos('photos1.png',['p-araba-ek','p-araba-bag','p-kedi-ek','p-kedi-bag'])
photos('photos2.png',['p-balon-ek','p-balon-bag','p-vapur-ek','p-vapur-bag'])
sheet('parts.png',['press','roller','bell'],420)
os.remove(os.path.join(OUT,'bell.webp'))
Image.open(os.path.join(D,'bg.png')).convert('RGB').resize((1536,1024),Image.LANCZOS).save(os.path.join(OUT,'bg.webp'),quality=80,method=6)
print(sorted(os.listdir(OUT)))
