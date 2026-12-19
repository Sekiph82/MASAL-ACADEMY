import * as T from 'three';
import {GLTFLoader} from './assets/three/addons/loaders/GLTFLoader.js';
import {clone} from './assets/three/addons/utils/SkeletonUtils.js';

const rad=Math.PI/180,V=(...v)=>new T.Vector3(...v);
const R=window.GAME_RULES;
export async function create(host,reduced,lost){
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;canvas.id='scene';canvas.setAttribute('aria-hidden','true');
 canvas.addEventListener('webglcontextlost',lost,{once:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.autoClear=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.1,90);
 const names=['arcade','mosaic','portal','leaf','lamp','prism','silver','foil','astrolabe','gallery','character-female-c'];
 const loader=new GLTFLoader(),kit={};
 await Promise.all(names.map(async n=>{
  const gltf=await loader.loadAsync('assets/models/'+n+'.glb');
  gltf.scene.traverse(o=>{if(o.isMesh&&!o.geometry.attributes.normal){o.material.flatShading=true;o.material.needsUpdate=true;}});
  kit[n]=gltf;
 }));
 host.prepend(canvas);
 const group=(parent=scene)=>{const o=new T.Group();parent.add(o);return o;};
 function make(n,x,y,z,p=scene,k=1){
  const o=kit[n].scene.clone();o.position.set(x,y,z);o.scale.multiplyScalar(k);p.add(o);return o;
 }
 const mesh=(geom,mat,p=scene)=>{const o=new T.Mesh(geom,mat);p.add(o);return o;};
 function lights(sc){
  sc.add(new T.HemisphereLight(0xfff0ed,0xbaa4ff,1.95));
  const sun=new T.DirectionalLight(0xffe6c6,2.05);sun.position.set(-4,9,4);sc.add(sun);
  const rim=new T.DirectionalLight(0x81deff,1.6);rim.position.set(4,3,-6);sc.add(rim);
 }
 lights(scene);
 make('mosaic',0,0,1.6);
 const courtyard=group(),stars=group();
 for(let i=-3;i<=3;i++){
  const a=i*.448,o=make('arcade',Math.sin(a)*7.95,-.21,1.6-Math.cos(a)*7.95,courtyard,1.06);
  o.rotation.y=-a;
 }
 function texture(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return {map,ctx:c.getContext('2d')};
 }
 const glow=texture(128,128),gradient=glow.ctx.createRadialGradient(64,64,0,64,64,64);
 gradient.addColorStop(0,'white');gradient.addColorStop(.17,'#ffffff99');gradient.addColorStop(.54,'#ffffff26');gradient.addColorStop(1,'#ffffff00');
 glow.ctx.fillStyle=gradient;glow.ctx.fillRect(0,0,128,128);
 function halo(parent,x,y,z,size,color,alpha=1){
  const s=new T.Sprite(new T.SpriteMaterial({map:glow.map,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color,opacity:alpha}));
  s.scale.setScalar(size);s.position.set(x,y,z);parent.add(s);return s;
 }
 for(let i=-3;i<=3;i++){
  const a=i*.448;halo(courtyard,Math.sin(a)*7.88,2.9,1.6-Math.cos(a)*7.88,4.2,i%2?0xf48a55:0x45acff,.6);
 }
 const dust=new T.BufferGeometry(),xyz=[];
 for(let i=1;i<=270;i++)xyz.push(8*Math.sin(i*122.7),.4+(i*.313%5.6),3-(i*.467%11));
 dust.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 stars.add(new T.Points(dust,new T.PointsMaterial({color:0xffdc93,size:.036,transparent:true,opacity:.82,depthWrite:false})));
 const chamber=group(),pivot=group(chamber);pivot.position.set(0,.03,1.6);
 make('astrolabe',0,0,0,pivot);
 const smooth=make('silver',0,0,0,pivot),foil=make('foil',0,0,0,pivot);
 const source=make('lamp',0,0,0,chamber),fire=halo(source,0,1.1,.22,2.55,0xffab2e);
 const gates=[0,1,2].map((_,i)=>{
  const o=group(chamber);make('portal',0,0,0,o);const leaf=make('leaf',0,0,0,o);
  const gem=make('prism',0,1.02,.32,o);const aura=halo(o,0,1.02,.43,1.88,0x43ffeb);
  if(i)o.scale.set(.59,.79,.59);
  return {o,leaf,gem,aura};
 });
 const guide=kit['character-female-c'].scene;
 const H=new T.Box3().setFromObject(guide).getSize(V()).y;
 guide.scale.multiplyScalar(2.38/H);guide.position.set(-3.22,.03,3.22);scene.add(guide);
 const mixer=new T.AnimationMixer(guide),idle=kit['character-female-c'].animations.find(c=>c.name==='idle');
 if(idle)mixer.clipAction(idle).play();
 const gems=[];
 for(let i=0;i<6;i++){
  const a=(i-2.5)*.31;
  const g=make('lamp',Math.sin(a)*6.85,0,1.6+Math.cos(a)*6.85,scene,.49);
  gems.push(halo(g,0,1.13,.22,3,0xffb03c));g.userData.lit=gems[i];
 }
 // Progress lights flank the working arc, outside the optical plane.
 gems.forEach((g,i)=>{const x=i<3?-1:1;g.parent.position.set(x*(5.76-(i%3)*.88),.02,2.53+(i%3)*.72);});
 const table=texture(768,384),board=mesh(new T.PlaneGeometry(4.48,2.24),new T.MeshBasicMaterial({map:table.map}),chamber);
 board.position.set(0,2.17,-4.76);
 const sign=group(chamber);sign.position.set(0,.02,-4.8);make('gallery',0,0,0,sign,1.13);
 const lens=group();lens.position.set(0,.01,1.1);make('gallery',0,0,0,lens,1.64);
 const reflection=new T.Scene(),eye=new T.OrthographicCamera(-3,3,2,-2,.1,25);
 eye.position.set(0,1.22,7);eye.lookAt(0,1.22,0);
 reflection.background=new T.Color(0x344f82);lights(reflection);
 const exitGate=group();make('portal',0,0,0,exitGate,1.38);exitGate.position.set(0,0,-3.22);
 const sunrise=halo(exitGate,0,1.82,-.25,6,0xffc444);
 const copy=clone(guide);copy.position.set(0,0,0);copy.rotation.y=0;reflection.add(copy);
 for(const x of [-4,4])make('arcade',x,-1,-1.6,reflection,1.09);
 for(const x of [-3.46,3.46])make('lamp',x,0,0,reflection,1.28);
 const target=new T.WebGLRenderTarget(768,512,{samples:2});
 const glass=mesh(new T.PlaneGeometry(6,4,48,1),new T.MeshBasicMaterial({map:target.texture,side:T.DoubleSide}),lens);
 glass.position.set(0,2.48,.015);
 const frame=mesh(new T.PlaneGeometry(6.18,4.18,48,1),new T.MeshBasicMaterial({color:0xffc970,side:T.DoubleSide}),lens);
 frame.position.set(0,2.48,-.06);
 
 const rays=Array.from({length:6},()=>{
  const o=group(chamber);
  for(const [thick,opacity] of [[.032,1],[.092,.32],[.18,.13]]){
   const tube=mesh(new T.CylinderGeometry(thick,thick,1,8),new T.MeshBasicMaterial({color:opacity===1?0xfffbd0:0xffb83d,transparent:opacity<1,opacity,depthWrite:false,blending:T.AdditiveBlending}),o);
   tube.position.y=.5;
  }
  return o;
 });
 const flash=halo(chamber,0,1.03,1.6,1.6,0xffc250);
 const up=V(0,1,0);
 function beam(i,a,b,f){
  const o=rays[i],v=b.clone().sub(a);o.visible=f>0;o.position.copy(a);o.scale.y=v.length()*f;o.quaternion.setFromUnitVectors(up,v.normalize());
 }
 const pos=(a,d=5.85,y=1.03)=>V(d*Math.sin(rad*a),y,1.6-d*Math.cos(rad*a));
 let yaw=0,pitch=39,zoom=1,w,h,current,refreshed='',stamp=0,prev=0,paused=false,disposed=false,frameId,stats={},dirty=true;
 function resize(){
  w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;orient();
 }
 function orient(){
  const height=Math.max(9.88,15.8/camera.aspect),d=height/(2*Math.tan(camera.fov*rad/2))/zoom;
  const center=V(0,1.02,-.21);
  camera.position.copy(center).add(V(Math.sin(yaw)*Math.cos(pitch*rad),Math.sin(pitch*rad),Math.cos(yaw)*Math.cos(pitch*rad)).multiplyScalar(d));
  camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld();board.quaternion.copy(camera.quaternion);dirty=true;
 }
 function project(x,y,z){
  const p=V(x,y,z).project(camera);return [(p.x+1)*w/2,(1-p.y)*h/2];
 }
 function angle(x,y){
  const p=V(x/w*2-1,1-y/h*2,.5).unproject(camera).sub(camera.position).normalize();
  const hit=camera.position.clone().addScaledVector(p,(1.03-camera.position.y)/p.y);
  return Math.atan2(hit.x,1.6-hit.z)/rad;
 }
 function paintTable(s){
  const c=table.ctx;
  c.fillStyle='#172441';c.fillRect(0,0,768,384);c.lineWidth=10;c.strokeStyle='#ffcf72';c.strokeRect(6,6,756,372);
  c.fillStyle='#233e5c';c.fillRect(14,14,740,94);c.textAlign='center';c.fillStyle='#ffdd8c';c.font='bold 53px sans-serif';
  c.fillText('GELME     •     YANSIMA',384,81);
  c.fillStyle='#bafcf6';c.font='bold 62px sans-serif';
  const rows=s.board.slice(-3);
  for(let i=0;i<3;i++)c.fillText(rows[i]?rows[i].incoming+'°       │       '+rows[i].outgoing+'°':'·          │          ·',384,180+i*84);
  table.map.needsUpdate=true;
 }
 function update(s){
  current=s;const q=R.task(s),obs=['observe','gauge'].includes(s.step),id=[q.id,obs?'observe':s.step,s.history.length,s.done].join();
  if(id!==refreshed){stamp=performance.now();refreshed=id;}
  dirty=true;chamber.visible=q.kind!=='lens'||s.done;lens.visible=!chamber.visible;
  exitGate.visible=s.done;if(s.done)chamber.visible=false;
  paintTable(s);
  gems.forEach((g,i)=>{g.visible=s.open.includes(i)||(s.li===i&&obs&&!s.err);g.parent.scale.setScalar(g.visible?.59:.4);});
  if(lens.visible){
   const size=R.image(s.bend,s.far);
   eye.zoom=Math.abs(size)/3*(s.far&&s.bend>=0?.77:1);eye.updateProjectionMatrix();
   glass.material.color.set(obs?0xffffff:0x203854);
   glass.material.map=obs?target.texture:null;glass.material.needsUpdate=true;
   for(const m of [glass,frame]){
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++)p.setZ(i,-s.bend*p.getX(i)**2*.048);
    p.needsUpdate=true;
   }
   glass.rotation.z=obs&&size<0?Math.PI:0;
  }
  if(!chamber.visible)return;
  pivot.rotation.y=-s.mirror*rad;
  smooth.visible=!s.rough;foil.visible=!smooth.visible;
  source.position.copy(pos(q.src,5.85,.03));source.rotation.y=-q.src*rad;
  for(const [i,g] of gates.entries()){
   const a=q.gate+[0,20,-20][i];g.o.visible=!i||q.kind==='foil';
   g.o.position.copy(pos(a,6.15,.03));g.o.rotation.y=-a*rad;
  }
 }
 function draw(now){
  if(disposed)return;
  frameId=requestAnimationFrame(draw);
  if(!current||paused||!w||!h||host.hidden||(!dirty&&(reduced.matches||now-prev<30)))return;
  sunrise.material.opacity=reduced.matches?.9:.83+.17*Math.cos(now*.003);
  const stepT=Math.min(.08,(now-prev)/1000);prev=now;dirty=false;
  const s=current,q=R.task(s),obs=['observe','gauge'].includes(s.step),t=reduced.matches?0:now*.001,age=reduced.matches?5:(now-stamp)/1000;
  const clamp=n=>Math.min(1,Math.max(0,n)),flight=clamp((age-.31)/.39),lift=obs&&!s.err?clamp((age-.7)/.66):0;
  if(!reduced.matches){mixer.update(stepT);stars.position.y=.22*Math.sin(t*.7);}
  guide.rotation.y=(s.done?0:.49)+Math.sin(t)*.04;
  guide.position.set(s.done?0:lens.visible?-3.45:-3.22,.035+(reduced.matches?0:.43*Math.sin(lift*Math.PI)),s.done?1.85:lens.visible?(s.far?2.72:1.98):3.18);
  if(chamber.visible){
   const isFoil=q.kind==='foil',out=R.reflect(q.src,s.mirror);
   fire.material.opacity=(s.step==='intro'?.68:1)+Math.sin(t*4)*.1;flash.visible=obs&&age>.3;
   flash.scale.setScalar(1.25+Math.sin(t*6)*.13);
   gates.forEach((g,i)=>{
    g.leaf.scale.y=1-.98*lift;g.gem.rotation.y=t*1.7;
    g.aura.scale.setScalar(1.85+.23*Math.cos(t*3)+lift*1.6);
    g.aura.material.color.set(obs&&flight===1&&s.err?0xff779a:0x43ffe2);
   });
   rays.forEach(o=>o.visible=false);
   if(obs)for(const [i,side] of (isFoil?[0,1,-1]:[0]).entries()){
    const shift=side*.19,origin=pos(0,0);origin.x+=shift;
    const src=pos(q.src);src.x+=shift;
    const dest=pos(out+side*s.rough*10,5.84);dest.x+=shift;
    beam(i,src,origin,clamp(age/.32));beam(i+3,origin,dest,flight);
   }
  }
  let calls=0,tris=0;
  if(lens.visible&&obs){
   renderer.setRenderTarget(target);renderer.clear();renderer.render(reflection,eye);
   calls=renderer.info.render.calls;tris=renderer.info.render.triangles;renderer.setRenderTarget(null);
  }
  renderer.clear();renderer.render(scene,camera);
  stats={calls:calls+renderer.info.render.calls,triangles:tris+renderer.info.render.triangles,models:names.length};
 }
 resize();frameId=requestAnimationFrame(draw);
 return {update,resize,project,angle,stats:()=>stats,camera:()=>({perspective:true,pitch,fov:camera.fov,position:camera.position.toArray(),yaw,zoom}),
   orbit(dx,dy,ratio){yaw=T.MathUtils.clamp(yaw+dx*.004,-.31,.31);pitch=T.MathUtils.clamp(pitch+dy*.08,31,51);zoom=T.MathUtils.clamp(zoom*ratio,.84,1.24);orient();},
   center(){yaw=0;pitch=39;zoom=1;orient();},stop(v){paused=v;dirty=true;},dispose(){disposed=true;cancelAnimationFrame(frameId);target.dispose();renderer.dispose();canvas.remove();}};
}