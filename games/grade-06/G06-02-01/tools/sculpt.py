"""Original CC0 orbital miniatures. Mesh coordinates, vertex colours and indexed GLB output."""
from pathlib import Path
from math import sin, cos, pi, asin, atan2, sqrt
import json, struct, random
import numpy as np
out=Path(__file__).resolve().parents[1]/'game/assets/models'
rng=random.Random(6101)
points=[]; colors=[]; indices=[]
def facet(poly,hexcol,light=1):
    base=len(points)
    color=[min(1, (k/255)**2.2*light) for k in bytes.fromhex(hexcol)]
    points.extend(poly); colors.extend([color]*len(poly))
    for j in range(1,len(poly)-1): indices.extend((base,base+j,base+j+1))
def save(name):
    buf=b''; views=[]; acc=[]
    for i,arr in enumerate((points,colors,indices)):
        a=np.array(arr,dtype='<u2' if i==2 else '<f4')
        assert len(points)<65536
        blob=a.tobytes()
        views.append(dict(buffer=0,byteOffset=len(buf),byteLength=len(blob)))
        acc.append(dict(bufferView=i,componentType=5123 if i==2 else 5126,count=len(arr),type='SCALAR' if i==2 else 'VEC3'))
        if not i: acc[-1].update(min=a.min(0).tolist(),max=a.max(0).tolist())
        buf+=blob+b'\0'*(-len(blob)%4)
    m=dict(asset=dict(version='2.0',copyright='CC0-1.0 • Solar Captain'),scene=0,scenes=[dict(nodes=[0])],
      nodes=[dict(name=name,mesh=0)],meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,COLOR_0=1),indices=2,material=0)])],
      materials=[dict(doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.78))],
      buffers=[dict(byteLength=len(buf))],bufferViews=views,accessors=acc)
    h=json.dumps(m).encode(); h+=b' '*(-len(h)%4)
    (out/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(buf),len(h),b'JSON')+h+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    points.clear();colors.clear();indices.clear()
def ring(r,w,y,col,tilt=.0,n=72):
    def p(a,t):return (t*cos(a),y+t*sin(a)*sin(tilt),t*sin(a)*cos(tilt))
    for j in range(n):
        a,b=2*pi*j/n,2*pi*(j+1)/n
        facet([p(a,r),p(a,w),p(b,w),p(b,r)],col)
def loft(sections,palette,axis=2,n=8):
    prev=None
    for k,(z,x,y,a,b) in enumerate(sections):
        pts=[]
        for j in range(n):
            t=(j+.5)*2*pi/n
            p=(x+a*cos(t),y+b*sin(t),z);pts.append(p if axis==2 else (p[0],p[2],p[1]))
        if not prev: facet(pts,palette[0])
        else:
            for j in range(n):facet([prev[j-1],prev[j],pts[j],pts[j-1]],palette[k-1],1-.06*(j%3))
        prev=pts
    facet(prev,palette[-1])
white='f2f8ff'; navy='26355c'; blue='3684ee'; ice='78ffff'; gold='ff9442'
def tube(x,z,y,r,h,c,n=12):
    loft([(y,x,z,r,r),(y+h,x,z,r,r)],[c],1,n)
def slab(x,z,y,w,l,h,c):
    loft([(y,x,z,w*.7071,l*.7071),(y+h,x,z,w*.7071,l*.7071)],[c],1,4)
# Swept delta-wing courier, twin recessed ion engines, glass canopy.
loft([(-1.9,0,0,.06,.04),(-1.47,0,0,.32,.22),(-.6,0,0,.58,.43),(.68,0,0,.66,.44),(1.32,0,0,.42,.31)],[gold,white,white,navy])
loft([(-1.26,0,.17,.07,.04),(-.48,0,.39,.4,.32),(.15,0,.33,.46,.39),(.48,0,.32,.35,.18)],[ice,'25accf',navy])
for side in (-1,1):
    loft([(-.61,.39*side,0,.09,.08),(.74,1.15*side,0,1,.14),(1.13,1.22*side,0,.87,.11)],[white,blue])
    loft([(.36,1.72*side,.03,.1,.07),(1.15,2.02*side,.2,.14,.52),(1.37,2.08*side,.21,.09,.49)],[gold,white])
    loft([(-.27,.74*side,0,.12,.13),(.38,.85*side,0,.33,.34),(1.19,.88*side,0,.32,.32),(1.33,.88*side,0,.29,.29),(1.48,.88*side,0,.21,.21)],[blue,white,gold,navy,ice])
    loft([(1.49,.88*side,0,.19,.19),(1.88,.88*side,0,.08,.08),(2.15,.88*side,0,.01,.01)],[ice,blue])
save('kivilcim')
def panel(x,z,y):
    slab(x,z,y,1.18,.92,.08,white)
    for i in range(4):
        for j in range(3):slab(x-.428+i*.285,z-.29+j*.29,y+.08,.248,.26,.035,('3751a8','5199ff')[(i+j)%2])
for side in (-1,1):panel(1.22*side,0,0)
slab(0,0,-.05,3,.12,.12,navy);tube(0,0,-.5,.53,1,gold,8);tube(0,0,.48,.56,.12,white);tube(0,0,.6,.28,.2,navy);tube(0,0,.8,.2,.05,ice)
save('probe')
for y,r,h,c in [(-.62,1.36,.22,blue),(-.4,1.64,.34,navy),(-.06,1.68,.12,ice),(.06,1.61,.18,white),(.24,1.43,.06,navy)]:tube(0,0,y,r,h,c,16)
ring(1.12,1.21,.31,gold)
for s in (-1,1):
    slab(2*s,0,0,1.8,.3,.18,navy);panel(2.32*s,0,.08)
save('dock')
