import * as T from 'three';
import {GLTFLoader} from './assets/three/addons/loaders/GLTFLoader.js';
import {clone} from './assets/three/addons/utils/SkeletonUtils.js';

const rad=Math.PI/180,V=(...v)=>new T.Vector3(...v),R=window.GAME_RULES,O=window.PALACE_OPTICS;
export const SPEED=12;
const Y=.92,UP=V(0,1,0);
const INK={aim:[0xffd98a,.05,.13,.16],ghost:[0xd9a2ff,.05,.3,.17],mine:[0xf0dcff,.045,.16,.13],normal:[0x5ffbea,.045,.24,.12],old:[0xff9d8d,.022,.12,.16],claim:[0xff7fa6,.055,.09,.17],arm:[0xffffff,.05,.6,.02],facet:[0x5ffbea,.03,.14,.05]};
export async function create(host,reduced,lost){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;canvas.id='scene';canvas.setAttribute('aria-hidden','true');
 canvas.addEventListener('webglcontextlost',lost,{once:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.4));renderer.autoClear=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,90);
 const names=['arcade','mosaic','portal','leaf','lamp','prism','silver','astrolabe','gallery','column','stand','character-female-c'];
 const loader=new GLTFLoader(),kit={};
 await Promise.all(names.map(async n=>{
  const gltf=await loader.loadAsync('assets/models/'+n+'.glb');
  gltf.scene.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.normal){o.material.flatShading=true;o.material.needsUpdate=true;}});
  kit[n]=gltf;
 }));
 host.prepend(canvas);
 const group=(parent=scene)=>{const o=new T.Group();parent.add(o);return o;};
 const make=(n,x,y,z,p=scene,k=1)=>{const o=kit[n].scene.clone();o.position.set(x,y,z);o.scale.multiplyScalar(k);p.add(o);return o;};
 const mesh=(geom,mat,p=scene)=>{const o=new T.Mesh(geom,mat);p.add(o);return o;};
 const basic=(color,o={})=>new T.MeshBasicMaterial({color,toneMapped:false,...o});
 function lights(sc){
  sc.add(new T.HemisphereLight(0xfff0ed,0xbaa4ff,1.95));
  const sun=new T.DirectionalLight(0xffe6c6,2.05);sun.position.set(-4,9,4);sc.add(sun);
  const rim=new T.DirectionalLight(0x81deff,1.6);rim.position.set(4,3,-6);sc.add(rim);
 }
 lights(scene);make('mosaic',0,0,1.6);
 const texture=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return {map,ctx:c.getContext('2d')};};
 const glow=texture(128,128),grad=glow.ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [p,c] of [[0,'#ffffff'],[.17,'#ffffff99'],[.54,'#ffffff26'],[1,'#ffffff00']])grad.addColorStop(p,c);
 glow.ctx.fillStyle=grad;glow.ctx.fillRect(0,0,128,128);
 function halo(parent,x,y,z,size,color,alpha=1){
  const s=new T.Sprite(new T.SpriteMaterial({map:glow.map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color,opacity:alpha}));
  s.scale.setScalar(size);s.position.set(x,y,z);parent.add(s);return s;
 }
 for(let i=-3;i<=3;i++){
  const a=i*.448,o=make('arcade',Math.sin(a)*7.95,-.21,1.6-Math.cos(a)*7.95,scene,1.06);o.rotation.y=-a;
  if(i)halo(scene,Math.sin(a)*7.88,2.9,1.6-Math.cos(a)*7.88,4.2,i%2?0xf48a55:0x45acff,.6);
 }
 const stars=group(),dust=new T.BufferGeometry(),xyz=[];
 for(let i=1;i<=240;i++)xyz.push(8*Math.sin(i*122.7),.4+(i*.313%5.6),3-(i*.467%11));
 dust.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 stars.add(new T.Points(dust,new T.PointsMaterial({color:0xffdc93,size:.036,transparent:true,opacity:.82,depthWrite:false})));
 // İlerleme fenerleri kemerlerin dibinde yanar.
 const wicks=Array.from({length:8},(_,i)=>{const a=(i-3.5)*.448,g=make('lamp',Math.sin(a)*6.95,0,1.6-Math.cos(a)*6.95,scene,.5);return halo(g,0,1.13,.3,3.1,0xffb03c);});
 // Kapı ve arkasındaki gün ışığı
 const door=group();door.position.set(0,0,-5.35);make('portal',0,0,0,door,1.24);const leaf=make('leaf',0,0,-.06,door,1.2);
 const sunrise=halo(door,0,1.9,.1,5.6,0xffb84a,0),glowFix=sunrise.material.depthTest=false,doorGlow=mesh(new T.PlaneGeometry(2.25,3.3),basic(0xffd98f,{transparent:true,opacity:.9}),door);doorGlow.position.set(0,1.65,-.5);

 // --- ışık düzeneği
 const chamber=group(),TAU=Math.PI*2;
 const dialGeo=(()=>{ // 10 derecelik kadran, ayna ayağına sabit (aynayla dönmez)
  const p=[];for(let i=0;i<36;i++){const a=i*TAU/36,l=i%3?.1:.2,w=i%3?.016:.028,c=Math.cos(a),s=Math.sin(a);
   const q=(r,t)=>[s*r+c*t,0,c*r-s*t];p.push(...q(1.2,-w),...q(1.2,w),...q(1.2+l,w),...q(1.2,-w),...q(1.2+l,w),...q(1.2+l,-w));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g;
 })();
 const mirrors=Array.from({length:3},()=>{
  const o=group(chamber),turn=group(o);
  make('astrolabe',0,0,0,turn,.88);make('silver',0,0,.012,turn,.88);
  const back=mesh(new T.PlaneGeometry(1.92,.95),basic(0x3b2752),turn);back.position.set(0,.86,-.05);back.rotation.y=Math.PI;
  const dial=mesh(dialGeo,basic(0xb8c5ee,{side:T.DoubleSide}),o);dial.position.y=.27;
  const knob=group(turn),arm=mesh(new T.CylinderGeometry(.035,.035,.62,8),basic(0xffc861),knob);arm.rotation.x=Math.PI/2;arm.position.set(0,.3,1.22);
  const ball=mesh(new T.IcosahedronGeometry(.15,1),basic(0xffd978),knob);ball.position.set(0,.3,1.58);
  const ring=halo(knob,0,.3,1.6,1.1,0xffce63,.9);
  return {o,turn,knob,ring,ball};
 });
 const pads=Array.from({length:3},()=>{const o=group(chamber);
  const a=mesh(new T.RingGeometry(.82,.95,40),basic(0x70f6e8,{transparent:true,opacity:.85,side:T.DoubleSide}),o);a.rotation.x=-Math.PI/2;a.position.y=.04;
  const b=mesh(new T.CircleGeometry(.8,40),basic(0x70f6e8,{transparent:true,opacity:.13,depthWrite:false}),o);b.rotation.x=-Math.PI/2;b.position.y=.035;return o;});
 const columns=Array.from({length:3},()=>make('column',0,0,0,chamber,.72));
 const source=make('lamp',0,0,0,chamber,.9),fire=halo(source,0,1.1,.22,2.5,0xffab2e);
 const stand=group(chamber);make('stand',0,0,0,stand,.92);const gem=make('prism',0,Y,0,stand,.86),aura=halo(stand,0,Y,.2,1.8,0x43ffeb,.85);
 for(const g of [aura,fire])g.material.depthTest=false;
 const rail=group(chamber);rail.position.set(R.PIVOT[0],.035,R.PIVOT[1]);
 {const strip=mesh(new T.RingGeometry(R.RAIL-.07,R.RAIL+.07,96,1,-Math.PI/2-1.52,3.04),basic(0xe8b866,{side:T.DoubleSide}),rail);strip.rotation.x=-Math.PI/2;
  const p=[];for(let d=-80;d<=80;d+=10){const l=d%30?.2:.34,w=.03,s=Math.sin(d*rad),c=Math.cos(d*rad);const q=(r,t)=>[s*r+c*t,.012,c*r-s*t];p.push(...q(R.RAIL-l,-w),...q(R.RAIL-l,w),...q(R.RAIL+l,w),...q(R.RAIL-l,-w),...q(R.RAIL+l,w),...q(R.RAIL+l,-w));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));mesh(g,basic(0xfff0c4,{side:T.DoubleSide}),rail);}
 // Paralel demet: fenerin önündeki yarıklı kutu ışığı yan yana ince ışınlara ayırır.
 const slit=group(chamber);{const p=O.go([0,-1.75],R.FOIL_LAMP,4.62);slit.position.set(p[0],0,p[1]);slit.rotation.y=R.FOIL_LAMP*rad;
  const wood=new T.MeshStandardMaterial({color:0x5d4281,flatShading:true,roughness:.8}),gold=new T.MeshStandardMaterial({color:0xefaf49,flatShading:true,roughness:.7});
  for(const [w,h,d,y,m] of [[3.5,.62,.24,.31,wood],[3.6,.09,.32,.66,gold],[3.6,.09,.32,1.2,gold],[3.6,.12,.4,.06,gold]])mesh(new T.BoxGeometry(w,h,d),m,slit).position.y=y;
  for(let i=0;i<=9;i++)mesh(new T.BoxGeometry(.17,.5,.22),wood,slit).position.set((i-4.5)*.36,.93,0);}
 const sleepers=[[-4.6,.6],[-2.2,2.9],[1.5,3.2],[3.1,2.4],[4.8,.3]].map(([x,z])=>{const g=make('lamp',x,0,z,chamber,.62);return {g,glow:halo(g,0,1.1,.25,3,0xffc04d)};});

 // Bütün kesikli çizgiler tek örneklenmiş ağdır; ışınlar üç katmandır.
 const cyl=new T.CylinderGeometry(1,1,1,7),dashes=new T.InstancedMesh(cyl,basic(0xffffff),420);dashes.frustumCulled=false;chamber.add(dashes);
 const beams=[[.034,1],[.09,.34],[.19,.13]].map(([w,opacity],i)=>{const o=new T.InstancedMesh(cyl,basic(i?0xffb83d:0xfffbd8,{transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}),24);o.userData.w=w;o.frustumCulled=false;o.renderOrder=2;chamber.add(o);return o;});
 const M=new T.Matrix4(),Q=new T.Quaternion(),tint=new T.Color();
 function put(inst,k,a,b,w){const v=b.clone().sub(a),l=v.length();Q.setFromUnitVectors(UP,v.normalize());M.compose(a.clone().add(b).multiplyScalar(.5),Q,V(w,l,w));inst.setMatrixAt(k,M);}
 const at=(p,y=Y)=>V(p[0],y,p[1]);
 let dashN=0;
 function dash(a,b,kind){
  const [color,w,on,off]=INK[kind],u=at(a),v=at(b),len=u.distanceTo(v),dir=v.clone().sub(u).normalize();
  for(let t=.12;t<len-.03&&dashN<420;t+=on+off){put(dashes,dashN,u.clone().addScaledVector(dir,t),u.clone().addScaledVector(dir,Math.min(len,t+on)),w);dashes.setColorAt(dashN++,tint.set(color));}
 }
 const flashes=Array.from({length:9},()=>halo(chamber,0,Y,0,1.3,0xffd77a));
 const arcs=group(chamber),labels=group(chamber),plates=new Map();
 function plate(text,color){
  const k=text+color;if(plates.has(k))return plates.get(k);
  const {map,ctx:c}=texture(192,96);c.fillStyle='#131a3af2';c.beginPath();c.roundRect(4,8,184,80,26);c.fill();c.lineWidth=4;c.strokeStyle=color;c.stroke();
  c.font='bold 58px Atkinson, sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(text,96,69);
  const mat=new T.SpriteMaterial({map,depthTest:false,transparent:true,toneMapped:false});plates.set(k,mat);return mat;
 }
 function label(p,text,color,size=.52,y=Y+.1){const s=new T.Sprite(plate(text,color));s.scale.set(size*2,size,1);s.position.copy(at(p,y));s.renderOrder=9;labels.add(s);return s;}
 function arc(f){
  const p=[],d=O.wrap(f.to-f.from),n=24;
  for(let i=0;i<n;i++){const q=(j,r)=>{const e=O.go(f.at,f.from+d*j/n,r);return [e[0],Y,e[1]];};
   p.push(...q(i,f.r-.045),...q(i,f.r+.045),...q(i+1,f.r+.045),...q(i,f.r-.045),...q(i+1,f.r+.045),...q(i+1,f.r-.045));}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  mesh(g,basic(f.c==='gold'?0xffce63:0x5ffbea,{side:T.DoubleSide}),arcs);
  if(f.text)label(O.go(f.at,f.from+d/2,f.r+.62),f.text,f.c==='gold'?'#ffd67c':'#76fff0');
 }
 const burst=new T.BufferGeometry(),bits=Array.from({length:80},(_,i)=>{const a=i*2.4,k=.6+(i*.37%1);return V(Math.sin(a)*k*1.9,2.2+(i*.61%1)*2.4,Math.cos(a)*k*1.9);});
 burst.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(240),3));
 burst.setAttribute('color',new T.Float32BufferAttribute(bits.flatMap((_,i)=>[[1,.8,.35],[.4,1,.93],[.85,.65,1]][i%3]),3));
 const sparks=new T.Points(burst,new T.PointsMaterial({size:.15,vertexColors:true,transparent:true,depthWrite:false}));sparks.frustumCulled=false;scene.add(sparks);

 // --- Lâl, aynadaki eşiyle aynı anda aynı hareketi yapar
 const kind=s=>s.garden?{kind:'garden',id:'bahce'+s.garden.n}:s.done?{kind:'end'}:R.task(s);
 const lal=kit['character-female-c'].scene,HL=new T.Box3().setFromObject(lal).getSize(V()).y;
 lal.scale.multiplyScalar(2.2/HL);scene.add(lal);
 const twin=clone(lal);
 const clips=kit['character-female-c'].animations,mixer=new T.AnimationMixer(lal),mixer2=new T.AnimationMixer(twin),acts={},acts2={};
 for(const n of ['idle','walk','emote-yes','emote-no']){const c=clips.find(c=>c.name===n);if(c){acts[n]=mixer.clipAction(c);acts2[n]=mixer2.clipAction(c);}}
 let playing='';
 function motion(n){if(n===playing||!acts[n])return;for(const a of [acts,acts2]){a[playing]?.fadeOut(.18);a[n].reset().fadeIn(.18).play();}playing=n;}
 motion('idle');lal.position.set(-2.35,.03,-4.5);
 const SPOTS=[[-2.35,-4.5],[2.35,-4.5],[-4.5,-3.7],[4.5,-3.7]];let spot=SPOTS[0],spotKey='';

 // --- büyük ayna ve folyo
 const lens=group();lens.position.set(0,.01,-1.95);make('gallery',0,0,0,lens,1.64);
 const mirrorWorld=new T.Scene(),eye=new T.OrthographicCamera(-3,3,2,-2,.1,25);
 eye.position.set(0,1.22,7);eye.lookAt(0,1.22,0);mirrorWorld.background=new T.Color(0x3d5a92);lights(mirrorWorld);
 const far=group(mirrorWorld);far.position.y=1.22;
 for(const x of [-6.8,-2.7,2.7,6.8]){make('arcade',x,-2.2,-3,far,1.02);make('lamp',x,-1.15,-1.2,far,1.05);}
 const twinPivot=group(mirrorWorld);twinPivot.position.set(0,1.22,1);
 twin.position.set(0,-1.19,0);twin.rotation.set(0,0,0);twin.scale.copy(lal.scale).multiplyScalar(2.38/2.2);twinPivot.add(twin);
 const rulers=group(mirrorWorld);
 for(const y of [-1,1])for(let i=-6;i<=6;i++){if(Math.abs(i)<1)continue;const b=mesh(new T.PlaneGeometry(.2,.055),basic(0xffffff),rulers);b.position.set(i*.3,1.22+y*1.19,3);}
 const rt=new T.WebGLRenderTarget(960,640,{samples:2});rt.texture.wrapS=T.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;
 const glass=mesh(new T.PlaneGeometry(6,4,48,1),basic(0xffffff,{map:rt.texture,side:T.DoubleSide}),lens);glass.position.set(0,2.48,.015);
 const rim=mesh(new T.PlaneGeometry(6.18,4.18,48,1),basic(0xffc970,{side:T.DoubleSide}),lens);rim.position.set(0,2.48,-.06);
 // Folyo: her üçgen ayrı bir küçük ayna. Buruştukça parçalar farklı yönü gösterir, görüntü parçalanır.
 const NX=22,NY=14,noise=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v);};
 const foilGeo=new T.BufferGeometry(),cells=[];
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)cells.push([[i,j],[i+1,j],[i+1,j+1]],[[i,j],[i+1,j+1],[i,j+1]]);
 for(const [k,n] of [['position',3],['uv',2],['color',3]])foilGeo.setAttribute(k,new T.BufferAttribute(new Float32Array(cells.length*3*n),n));
 const sheet=mesh(foilGeo,basic(0xffffff,{map:rt.texture,vertexColors:true,side:T.DoubleSide}),lens);sheet.position.set(0,2.48,.02);sheet.frustumCulled=false;
 function crumple(k){
  const P=foilGeo.attributes.position,U=foilGeo.attributes.uv,C=foilGeo.attributes.color,g=([i,j])=>{const id=i+j*31,edge=i%NX&&j%NY?1:.25;
   return V((i/NX-.5)*6+(noise(id+500)-.5)*.16*k*edge,(j/NY-.5)*4+(noise(id+900)-.5)*.16*k*edge,(noise(id)-.5)*.42*k*edge);};
  cells.forEach((c,f)=>{
   const v=c.map(g),n=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize(),s=k?T.MathUtils.clamp(.62+n.x*.75*k+n.y*.85+.32*n.z,.34,1.4):1;
   const du=n.x*.62*k+(noise(f)-.5)*.1*k,dv=n.y*.62*k+(noise(f+70)-.5)*.1*k;
   v.forEach((p,m)=>{const q=f*3+m;P.setXYZ(q,p.x,p.y,p.z);U.setXY(q,T.MathUtils.clamp(c[m][0]/NX+du,.01,.99),T.MathUtils.clamp(c[m][1]/NY+dv,.01,.99));C.setXYZ(q,s,s,s*1.03);});
  });
  for(const a of [P,U,C])a.needsUpdate=true;
 }
 let yaw=0,pitch=42,zoom=1,w,h,cur,fig,key='',stamp=0,prev=0,paused=false,disposed=false,frameId,stats={},dirty=true,imageKey='',imageAt=0,bent=9,creased=-1,route=null;
 function resize(){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;orient();}
 function orient(){
  const height=Math.max(10.3,14.4/camera.aspect),d=height/(2*Math.tan(camera.fov*rad/2))/zoom,c=V(0,.75,-.45);
  camera.position.copy(c).add(V(Math.sin(yaw)*Math.cos(pitch*rad),Math.sin(pitch*rad),Math.cos(yaw)*Math.cos(pitch*rad)).multiplyScalar(d));
  camera.lookAt(c);camera.updateProjectionMatrix();camera.updateMatrixWorld();dirty=true;
 }
 function project(x,y,z){const p=V(x,y,z).project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2];}
 function pick(x,y,plane=Y){const p=V(x/w*2-1,1-y/h*2,.5).unproject(camera).sub(camera.position).normalize();const k=camera.position.clone().addScaledVector(p,(plane-camera.position.y)/p.y);return [k.x,k.z];}
 // Işının köşelere varış anları (saniye)
 const times=pts=>{const t=[.15];for(let i=1;i<pts.length;i++)t.push(t[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])/SPEED);return t;};
 function update(s,f){
  cur=s;fig=f;dirty=true;const live=!!s.garden,q=kind(s),big=['lab','lens','foil'].includes(q.kind);
  const shown=['observe','gauge'].includes(s.step),k=live?q.id+s.garden.lit:[q.id,shown?'o'+s.history.length:s.step,s.done].join();
  if(k!==key){stamp=performance.now();key=k;}
  // Lâl, aynaların arkasında kalmayan boş köşede bekler.
  if(q.id!==spotKey){spotKey=q.id;const all=f.sockets.map(x=>x.at),gap=p=>Math.min(9,...all.map(a=>Math.abs(a[0]-p[0])+.4*Math.abs(a[1]-p[1])));spot=SPOTS.reduce((b,p)=>gap(p)>gap(b)+.3?p:b);}
  chamber.visible=(live||!s.done)&&!['lab','lens'].includes(q.kind);lens.visible=big;
  wicks.forEach((g,i)=>{g.visible=s.open.includes(i);});
  dashN=0;for(const g of [arcs,labels]){g.children.forEach(o=>o.geometry!==undefined&&o.isMesh&&o.geometry.dispose());g.clear();}
  mirrors.forEach((m,i)=>{const d=f.mirrors[i];m.o.visible=!!d;if(!d)return;m.o.position.set(d.at[0],0,d.at[1]);m.turn.rotation.y=d.nu*rad;m.knob.visible=d.knob;m.ring.visible=d.sel;m.ball.scale.setScalar(d.sel?1.35:1);});
  pads.forEach((p,i)=>{const d=f.sockets[i];p.visible=!!d&&!f.mirrors.some(m=>m.i===d.i);if(d)p.position.set(d.at[0],0,d.at[1]);});
  columns.forEach((c,i)=>{const d=f.pillars[i];c.visible=!!d;if(d)c.position.set(d[0],0,d[1]);});
  source.visible=!!f.lamp;if(f.lamp){source.position.set(f.lamp[0],0,f.lamp[1]);}
  stand.visible=!!f.gem;if(f.gem)stand.position.set(f.gem[0],0,f.gem[1]);
  rail.visible=!!f.rail;slit.visible=!!f.foil;sleepers.forEach(x=>{x.g.visible=q.kind==='foil'&&q.want===2;});
  for(const l of f.lines)dash(l.a,l.b,l.c);
  for(const a of f.arcs)arc(a);
  if(f.foil&&f.lit&&s.rough)for(const b of f.foil)dash(b.at,O.go(b.at,b.nu,.95),'facet');
  if(f.sockets.length>1)for(const d of f.sockets)if(!f.beam||f.mirrors.some(m=>m.i===d.i))label([d.at[0],d.at[1]],String(d.i+1),'#ffe7b0',.44,1.95);
  dashes.count=dashN;dashes.instanceMatrix.needsUpdate=true;if(dashes.instanceColor)dashes.instanceColor.needsUpdate=true;
  route=f.beam?{pts:f.beam,t:times(f.beam)}:null;
  if(big){
   const foil=q.kind==='foil',form=q.kind==='lab'?q.form:foil?0:s.bend,isFar=q.kind==='lab'?s.far:q.kind==='lens'&&(shown?s.far!==q.far:q.far),on=foil?shown:q.kind==='lab'||shown;
   glass.visible=!foil;sheet.visible=foil;rim.position.z=foil?-.5:-.06;rulers.visible=!foil;
   if(foil&&creased!==s.rough){creased=s.rough;crumple(s.rough/2);}
   if(bent!==form){bent=form;for(const m of [glass,rim]){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-form*p.getX(i)**2*.1);p.needsUpdate=true;}}
   const ik=[form,isFar,on,foil].join();if(ik!==imageKey){imageKey=ik;imageAt=performance.now();}
   lens.userData={form,far:isFar,on,foil,want:R.image(form,isFar)};
  }
 }
 function image(now){
  const u=lens.userData,age=reduced.matches?9:(now-imageAt)/1000,m=u.foil?sheet:glass;
  const on=u.on&&(!u.foil||age>.75);
  if(m.material.map!==(on?rt.texture:null)){m.material.map=on?rt.texture:null;m.material.needsUpdate=true;}
  if(!on){m.material.color.set(u.foil?0x8aa0c8:0x2b4370);return false;}
  m.material.color.setScalar(Math.min(1,.1+Math.max(0,age-(u.foil?.75:.12))*2.2));
  const i=u.want;twinPivot.scale.setScalar(i.scale);twinPivot.rotation.z=i.flip?Math.PI:0;far.scale.setScalar([1.7,1,.6][i.view]);far.rotation.z=i.flip?Math.PI:0;
  return true;
 }
 const home=()=>lens.visible&&lens.userData.foil?V(R.VIEWER[0],.03,R.VIEWER[1]):lens.visible?V(-2.5,.03,lens.userData.far?3:.35):cur.done&&!cur.garden?V(0,.03,.9):V(spot[0],.03,spot[1]);
 function draw(now){
  if(disposed)return;
  frameId=requestAnimationFrame(draw);
  if(!cur||paused||!w||!h||host.hidden||(!dirty&&(reduced.matches||now-prev<30)))return;
  const dt=Math.min(.08,(now-prev)/1000);prev=now;dirty=false;
  const s=cur,live=!!s.garden,done=s.done&&!live,still=reduced.matches,t=still?0:now*.001,age=still?9:(now-stamp)/1000,clamp=n=>Math.min(1,Math.max(0,n));
  const shown=live||['observe','gauge'].includes(s.step)&&!s.done,ok=live?s.garden.lit:shown&&!s.err,arrive=live?0:route?route.t[route.t.length-1]:fig.foil?1.1:.5;
  const lift=done?1:ok?clamp((age-arrive-.15)/.8):0;
  leaf.position.y=lift*3.5;leaf.visible=lift<.98;doorGlow.visible=lift>.02;sunrise.visible=!lens.visible;sunrise.material.opacity=lift*(.6+.08*Math.cos(t*3));
  if(!still)stars.position.y=.22*Math.sin(t*.7);
  // Lâl yürür, sevinir, başını sallar
  const goal=home(),gap=goal.clone().sub(lal.position),dist=gap.length();
  if(dist>.05&&dist<5.5&&!still){lal.position.addScaledVector(gap.normalize(),Math.min(dist,dt*3));lal.rotation.y=Math.atan2(gap.x,gap.z);motion('walk');dirty=true;}
  else{lal.position.copy(goal);lal.rotation.y=lens.visible?lens.userData.foil?Math.PI:2.62:done?0:spot[0]<0?.35:-.35;motion(live?(ok&&age<2?'emote-yes':'idle'):shown&&age>arrive&&age<arrive+2?(s.err?'emote-no':'emote-yes'):done&&acts['emote-yes']?'emote-yes':'idle');}
  if(!still){mixer.update(dt);mixer2.update(dt);}
  fire.material.opacity=(s.step==='intro'?.45:1)+Math.sin(t*4)*.1;
  flashes.forEach(f=>f.visible=false);
  let n=0;
  const seg=(a,b,k,dim=1)=>{if(k<=0)return;const u=at(a),v=u.clone().lerp(at(b),Math.min(1,k));if(u.distanceTo(v)<.02)return;for(const inst of beams){put(inst,n,u,v,inst.userData.w*dim);}n++;};
  if(shown&&route){
   for(let i=1;i<route.pts.length;i++){const k=live?1:(age-route.t[i-1])/(route.t[i]-route.t[i-1]);seg(route.pts[i-1],route.pts[i],k);
    if(k>=1){const f=flashes[i-1];f.visible=true;f.position.copy(at(route.pts[i]));f.material.color.set(i<route.pts.length-1?0xffd77a:live&&!ok?0xffd77a:!live&&s.err?0xff8f7a:0x7dfff0);f.scale.setScalar(1.05+.14*Math.sin(t*6+i));}}
  }
  if(shown&&fig.foil)fig.foil.forEach((b,i)=>{seg(b.from,b.at,age/.45,.55);seg(b.at,b.to,(age-.45)/.5,b.dim);if(age>.45){const f=flashes[i];f.visible=true;f.position.copy(at(b.at));f.material.color.set(0xffd77a);f.scale.setScalar(.6);}});
  for(const inst of beams){inst.count=n;inst.instanceMatrix.needsUpdate=true;}
  const lateLabels=!shown||age>arrive;arcs.visible=labels.visible=lateLabels||!!fig.sockets.length&&!fig.beam;
  sleepers.forEach((x,i)=>{x.glow.visible=shown&&age>1&&(s.rough===2||(s.rough===1&&i===2)||i===3);});
  gem.rotation.y=t*1.5;aura.material.color.set(!live&&shown&&age>arrive&&s.err?0xff779a:0x43ffe2);aura.scale.setScalar(1.7+.2*Math.cos(t*3)+(ok?clamp(age-arrive)*1.5:0));
  mirrors.forEach(m=>{if(m.ring.visible)m.ring.scale.setScalar(1.15+.25*Math.sin(t*5));});
  const e=age-arrive;sparks.visible=!still&&(ok&&e>0&&e<1.7||done);
  if(sparks.visible){const p=burst.attributes.position,c=fig.gem?at(fig.gem):done?V(0,1.8,-3.6):V(0,2.2,-4.6),u=done?(t%2.4)*.75:e;bits.forEach((b,i)=>p.setXYZ(i,c.x+b.x*u,Math.max(.05,c.y+b.y*u-2.6*u*u),c.z+b.z*u));p.needsUpdate=true;sparks.material.opacity=clamp(1.7-u);}
  let calls=0,tris=0;
  if(lens.visible&&image(now)){
   renderer.setRenderTarget(rt);renderer.clear();renderer.render(mirrorWorld,eye);calls=renderer.info.render.calls;tris=renderer.info.render.triangles;renderer.setRenderTarget(null);
   if((now-imageAt)<1700)dirty=true;
  }
  renderer.clear();renderer.render(scene,camera);
  stats={calls:calls+renderer.info.render.calls,triangles:tris+renderer.info.render.triangles,models:names.length};
 }
 resize();frameId=requestAnimationFrame(draw);
 return {update,resize,project,pick,stats:()=>stats,Y,camera:()=>({perspective:true,pitch,fov:camera.fov,position:camera.position.toArray(),yaw,zoom}),
  orbit(dx,dy,ratio){yaw=T.MathUtils.clamp(yaw+dx*.004,-.31,.31);pitch=T.MathUtils.clamp(pitch+dy*.08,34,58);zoom=T.MathUtils.clamp(zoom*ratio,.84,1.3);orient();},
  center(){yaw=0;pitch=42;zoom=1;orient();},stop(v){paused=v;dirty=true;},dispose(){disposed=true;cancelAnimationFrame(frameId);rt.dispose();renderer.dispose();canvas.remove();}};
}
