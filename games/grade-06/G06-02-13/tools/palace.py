"""Original low-poly palace kit. Positions in metres, Y up, +Z front. CC0-1.0."""
import math as m, struct, json, pathlib
out=pathlib.Path(__file__).resolve().parents[1]/'game/assets/models'
gold='efaf49'; light='ffda80'; bronze='9e5440'; dark='201f49'; blue='36467c'; plum='5d4281'; mint='58ebdf'; teal='167d91'; cream='ffe6b3'
vertices=[]; indices=[]; lookup={}
def point(p,c):
 k=(*p,c)
 if k not in lookup:
  lookup[k]=len(vertices)
  vertices.append(struct.pack('<3f4B',*p,*[round((v/255)**2.2*255) for v in bytes.fromhex(c)],255))
 return lookup[k]
def face(p,c):
 ids=[point(v,c) for v in p]
 for i in range(1,len(ids)-1):indices.extend([ids[0],ids[i],ids[i+1]])
def save(name):
 b=b''.join(vertices); raw=b+struct.pack('<%dH'%len(indices),*indices)
 xyz=list(zip(*[k[:3] for k in lookup]))
 doc={'asset':{'version':'2.0','copyright':'MASAL Academy • CC0-1.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':name}],
 'meshes':[{'primitives':[{'attributes':{'POSITION':0,'COLOR_0':1},'indices':2,'material':0}]}],
 'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.83}}],
 'buffers':[{'byteLength':len(raw)}],'bufferViews':[{'buffer':0,'byteLength':len(b),'byteStride':16,'target':34962},{'buffer':0,'byteOffset':len(b),'byteLength':len(raw)-len(b),'target':34963}],
 'accessors':[{'bufferView':0,'componentType':5126,'type':'VEC3','count':len(vertices),'min':list(map(min,xyz)),'max':list(map(max,xyz))},
 {'bufferView':0,'byteOffset':12,'componentType':5121,'type':'VEC4','normalized':True,'count':len(vertices)},
 {'bufferView':1,'componentType':5123,'type':'SCALAR','count':len(indices)}]}
 j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4);raw+=bytes(-len(raw)%4)
 (out/(name+'.glb')).write_bytes(struct.pack('<4s4I',b'glTF',2,28+len(j)+len(raw),len(j),0x4e4f534a)+j+struct.pack('<2I',len(raw),0x004e4942)+raw)
 vertices.clear();indices.clear();lookup.clear()
def ring(x,z,profile,n=12,sx=1,sz=1):
 for (y,r,_),(h,t,c) in zip(profile,profile[1:]):
  for i in range(n):
   a,b=[(j+.5)*m.tau/n for j in (i,i+1)]
   def P(a,r,y):return (x+sx*r*m.sin(a),y,z+sz*r*m.cos(a))
   face([P(a,r,y),P(b,r,y),P(b,t,h),P(a,t,h)],c if type(c)==str else c[i%len(c)])
def slab(points,z,d,c,side=bronze):
 a=[(x,y,z) for x,y in points]; b=[(x,y,z-d) for x,y in points]
 face(a,c);face(b[::-1],c)
 for i in range(len(a)):face([a[i-1],a[i],b[i],b[i-1]],side)
def jewel(x,y,z,r,h,c):
 ring(x,z,[(y-h,0,c),(y,r,c),(y+h,0,c)],6)
def star(x,y,z,r,c):
 for i in range(8):
  a=i*m.pi/4
  def p(t,l):return x+m.cos(t)*r*l,y+m.sin(t)*r*l
  slab([(x,y),p(a-.393,.5),p(a,1),p(a+.393,.5)],z,.025,c)
def band(w,y,h,th,z,d,c):
 for i in range(18):
  def P(j,k):
   a=m.pi*j/18
   return (w+k)*m.cos(a),y+(h+k)*m.sin(a)**1.45
  slab([P(i,0),P(i+1,0),P(i+1,th),P(i,th)],z,d,c if type(c)==str else c[i%len(c)],bronze)
def pillar(x,h,r):
 ring(x,0,[(0,0,dark),(0,.62,dark),(.16,.62,blue),(.21,.55,gold),(.32,.49,plum),(.6,.47,blue),(.68,.49,light),(.76,.36,gold),(h-.45,.32,[blue,plum]),(h-.36,.38,gold),(h-.28,.44,light),(h-.08,.57,blue),(h,.57,gold),(h,0,gold)],10,r,r)
 for y in [1,h-.72]:jewel(x,y,.35*r,.09,.23,mint)
for x in [-1.6,1.6]:pillar(x,3.65,.89)
band(1.34,3.56,1.93,.48,.25,.58,[blue,plum]);band(1.32,3.56,1.9,.075,.31,.12,gold)
band(1.67,3.56,1.99,.075,.33,.1,light);star(0,5.51,.38,.37,light)
for x in [-1.6,1.6]:
 ring(x,0,[(3.6,.46,blue),(5.45,.32,blue),(5.55,.42,gold),(5.74,.45,teal),(6.25,0,mint)],8)
save('arcade')
# The gate opens by lifting the inner leaf.
for x in [-1.08,1.08]:pillar(x,2.03,.57)
band(.88,1.98,.92,.34,.23,.43,[gold,light]);band(.85,1.98,.88,.08,.26,.15,teal)
star(0,3.04,.38,.37,light)
for x in [-1.07,1.07]:jewel(x,2.29,0,.2,.49,mint)
save('portal')
slab([(-.92,0),(.92,0),(.92,2),(.7,2.4),(0,3),(-.7,2.4),(-.92,2)],0,.15,plum)
for x in [-.73,-.4,0,.4,.73]:
 h=2.82-abs(x)
 slab([(x-.03,0),(x+.03,0),(x+.03,h),(x-.03,h)],.05,.06,gold)
star(0,1.02,.13,.76,gold);star(0,1.02,.17,.63,dark)
save('leaf')
ring(0,0,[(0,0,dark),(0,.77,dark),(.12,.77,blue),(.18,.73,light),(.25,.62,bronze),(.37,.44,teal),(.52,.39,gold),(.6,.48,light),(.68,.39,bronze),(.68,0,teal)],10)
jewel(0,1.02,0,.36,.54,[cream,gold,light])
for i in range(6):
 a=i*m.pi/3
 ring(.47*m.cos(a),.47*m.sin(a),[(.47,.06,bronze),(1.38,.035,gold),(1.58,0,light)],5)
ring(0,0,[(1.38,0,gold),(1.38,.53,gold),(1.47,.56,light),(1.57,.38,teal),(1.72,.24,teal),(1.91,0,gold)],12)
jewel(0,1.97,0,.09,.2,light);save('lamp')
ring(0,0,[(0,0,dark),(0,1.33,blue),(.11,1.33,plum),(.15,1.27,light),(.24,1.1,teal),(.27,0,dark)],32)
for x in [-1.19,1.19]:
 pillar(x,1.64,.44);jewel(x,1.8,0,.18,.32,mint)
for y in [.39,1.57]:
 slab([(-1.14,y-.07),(1.14,y-.07),(1.14,y+.07),(-1.14,y+.07)],.085,.17,light)
band(1.12,1.6,.29,.08,.07,.14,gold);star(0,1.86,.12,.28,light)
save('astrolabe')
# Mildly corrugated and polished inserts share a pivot.
for rough in [0,1]:
 for i in range(18):
  def P(i,h):return (-1.08+i*.12,h,.032*(i%2)*rough)
  face([P(i,.45),P(i+1,.45),P(i+1,1.51),P(i,1.51)],(['7d99bd','e1efff'] if rough else ['7addf0'])[i%(rough+1)])
  if not rough and i in [2,4,11,12,13]:
   for z in [-.01,.01]:face([(-1+i*.1,.45,z),(-.92+i*.1,.45,z),(-.48+i*.1,1.51,z),(-.56+i*.1,1.51,z)],'cbffff')
 save('foil' if rough else 'silver')
ring(0,0,[(-1,0,blue),(-1,8.3,blue),(-.67,8.35,dark),(-.58,8.4,gold),(-.45,8.43,plum),(-.12,8.4,blue),(0,8.28,gold),(0,7.94,teal),(0,7.86,gold),(0,0,dark)],64)
for j in range(5):
 for i in range(32):
  def P(a,r):return m.sin(a*m.pi/16)*r,.009,-r*m.cos(a*m.pi/16)
  r=1.36+j*1.3
  face([P(i+.02,r),P(i+.98,r),P(i+.98,r+1.277),P(i+.02,r+1.277)],['2e3969','313d70','344373','293866'][(i+j*3)%4])
for i in range(16):
 a=m.pi*i/8
 def p(r,t):return m.sin(a+t)*r,.017,-m.cos(a+t)*r
 for r,w,c in [(1.8,.137,teal),(6.95,.059,gold)]:
  face([p(r-.42,0),p(r,w),p(r+(.42 if r>4 else 1.5),0),p(r,-w)],c if i%2==0 else '506294')
for i in range(16):
 a=m.pi*i/8;k=1.2 if i%2==0 else .82
 def s(r,t,y):return m.sin(a+t)*r,y,-m.cos(a+t)*r
 face([s(0,0,.02),s(.46,-.19,.02),s(k,0,.02)],gold if i%2==0 else teal);face([s(0,0,.02),s(k,0,.02),s(.46,.19,.02)],bronze if i%2==0 else '1f6f88')
for i in range(8):
 a=m.pi*i/4+m.pi/8
 face([(m.sin(a+t)*r,.021,-m.cos(a+t)*r) for r,t in [(1.05,0),(1.17,.07),(1.29,0),(1.17,-.07)]],light)
for r in [1.41,1.51,3.45,6.2,6.33,7.58]:
 ring(0,0,[(.02,r,dark),(.02,r+.025,gold if r<2 or r>6.3 else '6194b8')],80)
save('mosaic')
jewel(0,0,0,.34,.46,[mint,teal,'c9fff9']);save('prism')
ring(0,0,[(0,0,dark),(0,.82,blue),(.15,.82,gold),(.24,.65,plum),(.28,0,blue)],12)
for x in [-1.95,1.95]:pillar(x,2.85,.48)
band(1.92,2.8,.59,.12,.09,.14,gold);star(0,3.45,.19,.27,light)
save('gallery')
# Tur 2: ışığı kesen sütun ve ray üstünde kayan kristal ayağı.
ring(0,0,[(0,0,dark),(0,.62,dark),(.14,.62,blue),(.2,.54,gold),(.3,.44,plum),(.42,.42,gold),(1.95,.36,[blue,'2b3868']),(2.03,.46,gold),(2.13,.46,plum),(2.3,.58,blue),(2.42,.6,gold),(2.46,.5,light),(2.46,0,plum)],10)
for i in range(5):
 a=(i*2+.5)*m.pi/5
 jewel(.4*m.sin(a),1.62,.4*m.cos(a),.07,.17,mint)
save('column')
ring(0,0,[(0,0,dark),(0,.56,dark),(.1,.56,blue),(.15,.5,gold),(.24,.3,plum),(.42,.2,blue),(.5,.3,gold),(.58,.36,light),(.58,0,teal)],10)
for i in range(4):
 a=i*m.pi/2+m.pi/4
 ring(.31*m.sin(a),.31*m.cos(a),[(.55,.06,gold),(.86,.03,light),(.98,0,mint)],5)
save('stand')
