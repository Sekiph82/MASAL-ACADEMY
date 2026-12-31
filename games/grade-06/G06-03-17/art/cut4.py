# Kesme işlerinin görselleri: arka plan küçültülür; macenta zeminli dörtlü sayfa saydam parçalara kesilir.
import os, numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(HERE,'drafts'); OUT=os.path.join(HERE,'..','game','assets')
Image.open(os.path.join(D,'k-bg.png')).convert('RGB').resize((1536,1024),Image.LANCZOS).save(os.path.join(OUT,'k-bg.webp'),quality=80,method=6)
a=np.asarray(Image.open(os.path.join(D,'k-parts.png')).convert('RGB')).astype(np.float32)
r,g,b=a[...,0],a[...,1],a[...,2]
m=np.clip(np.minimum(r,b)-g,0,255)                      # macenta miktarı
alpha=np.clip((200-m)/150,0,1)
# kenardaki macenta taşmasını sil
spill=np.clip(np.minimum(r,b)-g-20,0,None)*(alpha<1)
rgba=np.dstack([r-spill,g,b-spill,alpha*255]).clip(0,255).astype(np.uint8)
H,W=alpha.shape
for i,(name,size) in enumerate([('k-throw',(420,420)),('k-splash-ink',(360,360)),('k-splash-gold',(360,360)),('k-slip',(900,None))]):
    cell=rgba[(i//2)*H//2:(i//2+1)*H//2,(i%2)*W//2:(i%2+1)*W//2]
    ys,xs=np.where(cell[...,3]>40); im=Image.fromarray(cell[ys.min():ys.max()+1,xs.min():xs.max()+1],'RGBA')
    if size[1] is None: im=im.resize((size[0],round(im.height*size[0]/im.width)),Image.LANCZOS)
    else: im.thumbnail(size,Image.LANCZOS)
    im.save(os.path.join(OUT,name+'.webp'),quality=85,method=6); print(name,im.size)
