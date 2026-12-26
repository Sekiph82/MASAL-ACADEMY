# Kargo seferi görselleri: magenta zeminli 4x3 sayfayı keser. Çalıştır: python art/cut_cargo.py
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent.parent
out=root/'game/assets/art';out.mkdir(parents=True,exist_ok=True)
def key(im):
    im=im.convert('RGBA');px=im.load()
    for y in range(im.height):
        for x in range(im.width):
            r,g,b,a=px[x,y];m=min(r,b)-g  # magentalık
            if m>60:
                a=max(0,255-int((m-60)*255/120))
                spill=min(r,b)-g;r-=spill;b-=spill
                px[x,y]=(max(0,r),g,max(0,b),a)
    return im
def save(im,name):
    box=im.getchannel('A').point(lambda a:255 if a>24 else 0).getbbox();im=im.crop(box);im.thumbnail((360,360));im.save(out/(name+'.webp'),quality=90);print(name,im.size)
sheet=key(Image.open(root/'art/source/codex/cargo-sheet.png'))
names=['rover','diver','ringprobe','sampler','camera','telescope','panel','thermometer','antenna','lander','icebox','station']
w,h=sheet.width/4,sheet.height/3
for i,n in enumerate(names):n=='sampler' or save(sheet.crop((int(i%4*w),int(i//4*h),int((i%4+1)*w),int((i//4+1)*h))),n)
scoop=root/'art/source/codex/scoop.png'
if scoop.exists():save(key(Image.open(scoop)),'scoop')
melt=root/'art/source/codex/icemelt.png'
if melt.exists():save(key(Image.open(melt)),'icemelt')
ship=root/'art/source/codex/ship.png'
if ship.exists():save(key(Image.open(ship)),'ship')
