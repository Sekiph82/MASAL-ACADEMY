"""Original CC0 planet surfaces, ring bands and nebula. Procedural noise and hand-placed outlines, no third-party images."""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter
out=Path(__file__).resolve().parents[1]/'game/assets/textures'; out.mkdir(exist_ok=True)
W,H=1024,512
lon,lat=np.meshgrid((np.arange(W)+.5)/W*2*np.pi-np.pi,np.pi/2-(np.arange(H)+.5)/H*np.pi)
S=np.stack([np.cos(lat)*np.cos(lon),np.sin(lat),np.cos(lat)*np.sin(lon)],-1)
def noise(p,seed):
    tab=np.random.default_rng(seed).random((64,64,64))
    i=np.floor(p).astype(int); f=p-i; f=f*f*f*(f*(f*6-15)+10); r=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1):
                w=(f[...,0] if a else 1-f[...,0])*(f[...,1] if b else 1-f[...,1])*(f[...,2] if c else 1-f[...,2])
                r=r+w*tab[(i[...,0]+a)%64,(i[...,1]+b)%64,(i[...,2]+c)%64]
    return r
def fbm(p,seed,n=6):
    r=0;a=.5
    for k in range(n): r=r+a*noise(p*2**k+k*7.3,seed+k);a/=2
    return r/(1-.5**n)
def ramp(v,stops):
    pos=[s[0] for s in stops]; cols=np.array([list(bytes.fromhex(s[1])) for s in stops],float)
    return np.stack([np.interp(v,pos,cols[:,k]) for k in range(3)],-1)
def mix(a,b,t): t=np.clip(t,0,1)[...,None]; return a*(1-t)+b*t
def rgb(h): return np.array(list(bytes.fromhex(h)),float)
def save(name,a,q=86): Image.fromarray(np.clip(a,0,255).astype('uint8')).save(out/(name+'.webp'),quality=q,method=6)
def craters(col,seed,n,lo,hi,depth):
    r=np.random.default_rng(seed)
    for _ in range(n):
        v=r.normal(size=3); v/=np.linalg.norm(v); s=lo*(hi/lo)**(r.random()**2.2)
        d=np.arccos(np.clip(S@v,-1,1))/s
        side=(S@np.cross(v,[.3,1,.2]))/s
        floor=np.clip(1.05-d,0,1)*2.5; rim=np.exp(-((d-1)/.17)**2)
        col=col*(1-depth*np.clip(floor,0,1)*(.75-.35*side)[...])[...,None]+(rim*depth*95*(1+.5*side))[...,None]
    return col
# rocky worlds
n=fbm(S*3+5,1); f=fbm(S*13,9)
c=ramp(n*.75+f*.25,[(.28,'5d5654'),(.45,'8f8580'),(.58,'b3a79c'),(.75,'d9ccbb')]); save('mercury',craters(c,3,150,.025,.24,.33))
n=fbm(S*3.4+2,21); f=fbm(S*15,29)
c=ramp(n*.72+f*.28,[(.27,'6d2a1c'),(.42,'a8432a'),(.52,'d1643a'),(.63,'e8905a'),(.78,'f5b98a')]); c=craters(c,5,55,.02,.13,.2)
# canyon scar and polar ice
path=np.abs(lat+.16-.07*np.sin(lon*5+1)+(f-.5)*.12); m=np.exp(-(path/.028)**2)*(np.abs(lon-.35)<.72)*np.clip((.72-np.abs(lon-.35))*5,0,1)
c=mix(c,rgb('5a1f17'),m*.8); ice=np.clip((np.abs(lat)-(1.27-.2*(n-.5)-.14*(f-.5)))*18,0,1); save('mars',mix(c,rgb('fff4ec'),ice))
# Venus: an even cream cloud deck with soft V-shaped streaks, visibly unlike the banded giants
q=S.copy(); warp=fbm(S*2,31)
v=fbm(np.stack([S[...,0]*1.6+warp*2,(lat+.42*np.abs(np.sin(lon/2)))*4.2,S[...,2]*1.6],-1),37)
save('venus',ramp(v,[(.25,'c98d43'),(.42,'e4b468'),(.55,'f3d294'),(.7,'fbe9bf'),(.8,'fff6dc')]))
# Earth: hand-placed coastlines in degrees, roughened by noise
land=[[(-168,66),(-156,71),(-128,70),(-95,72),(-82,68),(-94,60),(-82,54),(-78,61),(-64,60),(-56,52),(-66,45),(-75,38),(-81,31),(-81,25),(-85,30),(-97,27),(-96,19),(-88,21),(-88,16),(-83,10),(-78,8),(-86,12),(-105,20),(-113,30),(-124,40),(-124,49),(-135,58),(-152,59),(-165,55)],
[(-78,8),(-62,10),(-50,1),(-35,-6),(-39,-16),(-48,-27),(-58,-36),(-65,-43),(-70,-54),(-74,-48),(-71,-30),(-71,-18),(-81,-5)],
[(-17,15),(-16,24),(-6,35),(10,37),(20,31),(32,31),(43,12),(51,11),(40,-5),(40,-16),(34,-26),(27,-34),(18,-34),(12,-17),(9,1),(6,5),(-8,5)],
[(-9,37),(-9,43),(-1,44),(-4,48),(8,54),(10,58),(5,60),(14,68),(28,71),(44,67),(68,69),(80,73),(105,77),(130,72),(160,70),(180,68),(178,63),(163,60),(157,52),(155,60),(140,58),(136,48),(128,39),(127,35),(122,40),(120,34),(121,27),(109,20),(107,10),(104,2),(99,10),(94,17),(88,22),(80,14),(77,8),(72,20),(62,25),(56,27),(58,21),(52,16),(43,13),(35,29),(36,37),(27,37),(26,41),(40,42),(30,46),(23,37),(14,44),(18,40),(12,43),(5,43),(-1,37)],
[(114,-22),(122,-17),(131,-12),(141,-13),(146,-19),(153,-27),(150,-37),(140,-38),(130,-32),(116,-35)],[(-52,82),(-20,82),(-20,71),(-42,60),(-54,68)],
[(130,-1),(142,-3),(150,-10),(139,-8)],[(109,1),(117,6),(118,-3),(111,-3)],[(96,5),(104,-3),(105,-6)],[(44,-16),(50,-15),(47,-25),(44,-22)],[(-6,50),(1,51),(-3,58),(-6,56)],[(131,32),(140,36),(142,44),(138,37)],[(173,-35),(177,-39),(168,-46),(171,-42)],[(-24,64),(-14,66),(-18,63)]]
im=Image.new('L',(W*2,H*2)); d=ImageDraw.Draw(im)
for p in land: d.polygon([((x+180)/360*W*2,(90-y)/180*H*2) for x,y in p],fill=255)
mask=gaussian_filter(np.asarray(im.resize((W,H)),float)/255,2.2,mode=('nearest','wrap'))
f=fbm(S*17,41); L=np.clip((mask+(f-.5)*.55-.5)*14,0,1); dry=fbm(S*4,47); deg=np.abs(np.degrees(lat))
arid=np.exp(-((deg-23)/11)**2)*1.15+(dry-.5)*1.6
green=ramp(f,[(.3,'2f7d3c'),(.55,'4fa84f'),(.75,'85c863')]); ground=mix(green,rgb('e2bf7a'),arid); ground=mix(ground,rgb('b9b58a'),(deg-52)/16)
sea=mix(ramp(fbm(S*5,51),[(.3,'0c4aa0'),(.7,'1a6fcf')])*1.0,rgb('41b4e6'),np.clip(gaussian_filter(mask,7,mode=('nearest','wrap'))*1.5,0,.8))
c=mix(sea,ground,L); ice=np.clip((deg-(71+(f-.5)*18))/3,0,1); ice=np.where((lat>0)&(L<.5),np.clip((deg-80)/3,0,1),ice)
ice=np.maximum(ice,np.clip((-np.degrees(lat)-(67+(f-.5)*12))/2,0,1)); ice=np.maximum(ice,L*(lon>-.95)*(lon<-.35)*(deg>63)*(lat>0))
c=mix(c,rgb('f7fcff'),ice); w=fbm(np.stack([S[...,0]*3+warp*2,S[...,1]*7,S[...,2]*3],-1),61); save('earth',mix(c,rgb('ffffff'),np.clip((w-.565)*7,0,.85)))
# banded giants
def giant(name,stops,freq,turb,seed,spot=None):
    t=fbm(np.stack([S[...,0]*5,lat*9,S[...,2]*5],-1),seed); t2=fbm(np.stack([S[...,0]*11+t*4,lat*34,S[...,2]*11],-1),seed+9)
    y=lat+(t-.5)*turb*np.cos(lat)
    prof=np.random.default_rng(seed).random(64); prof=gaussian_filter(prof,.7)
    prof=(prof-prof.min())/np.ptp(prof); band=np.interp((y/np.pi+.5)*freq,np.arange(64),prof)
    v=band*.78+t2*.22; dark=0
    if spot:
        x,yy,rx,ry,col,ringc=spot; dd=np.sqrt(((lon-x)/rx)**2+((lat-yy)/ry)**2); ang=np.arctan2((lat-yy)/ry,(lon-x)/rx)
    c=ramp(v,stops)
    if spot:
        c=mix(c,rgb(ringc),np.exp(-((dd-1.12)/.22)**2)*.75); sw=.5+.5*np.sin(dd*13+ang*2+t*5); c=mix(c,rgb(col)*(1-.16*sw[...,None]),np.clip((1.05-dd)*8,0,1))
    save(name,c)
giant('jupiter',[(.08,'8f4a2f'),(.3,'c57a4c'),(.48,'e9b582'),(.66,'f8dfb9'),(.9,'fff5e2')],19,.16,71,(.35,-.38,.3,.145,'cf4f2e','fff0d6'))
giant('saturn',[(.1,'c29a5e'),(.4,'dfbc7f'),(.65,'f1d9a4'),(.9,'fdf0cf')],24,.04,85)
giant('uranus',[(.05,'7ed3dc'),(.5,'93e1e6'),(.95,'b5f0ef')],8,.04,95)
giant('neptune',[(.08,'1f3fae'),(.4,'2f62d8'),(.7,'4886f0'),(.95,'8fbcff')],15,.12,107,(-.2,-.35,.24,.11,'1c3590','76a6f4'))
a=np.abs(fbm(S*7,121)-.5)*2; b=fbm(S*20,131); save('sun',ramp(.97-a*1.1+(b-.5)*.4,[(.2,'d94800'),(.5,'ff8411'),(.72,'ffb52a'),(.9,'ffdf62'),(1.1,'fff7bd')]))
# Saturn ring strip (radius along x), alpha carries the gaps
x=np.linspace(0,1,512); r=np.random.default_rng(6); g=gaussian_filter(r.random(512),1.6); g=(g-g.min())/np.ptp(g)
al=np.clip(x/.05,0,1)*np.clip((1-x)/.03,0,1)*(.3+.7*np.clip((x-.22)*9,0,1))*(.72+.28*g); al*=1-.93*np.exp(-((x-.72)/.022)**2); al*=1-.6*np.exp(-((x-.92)/.008)**2)
strip=np.dstack([ramp((g*.6+.4*np.sin(x*9)**2)[None],[(0,'a98556'),(.5,'e0c08b'),(1,'fff0cf')]),al[None]*255]); Image.fromarray(np.clip(np.repeat(strip,4,0),0,255).astype('uint8'),'RGBA').save(out/'saturn-ring.webp',quality=90,method=6)
# deep-sky backdrop
X,Y=np.meshgrid(np.arange(1400)/280,np.arange(876)/280); P=np.stack([X,Y,X*0+3.3],-1)
u=fbm(P+fbm(P*1.3,141)[...,None]*1.7,151); z=fbm(P*.7+9,161); s=fbm(P*3,171)
c=ramp(z,[(.3,'060b22'),(.55,'0b1637'),(.75,'141a48')]); c=mix(c,rgb('5a2f9e'),np.clip((u-.5)*3.2,0,.62)); c=mix(c,rgb('16808f'),np.clip((fbm(P*.9+30,181)-.53)*3.4,0,.5)); c=mix(c,rgb('e07aa8'),np.clip((u-.62)*3.5,0,.4)); c=c*(.72+.5*s[...,None])
save('nebula',c,82)
