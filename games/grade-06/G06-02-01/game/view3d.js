import * as T from 'three';
import {GLTFLoader} from './assets/three/addons/loaders/GLTFLoader.js';

const R=window.GAME_RULES,P=R.planets,tau=Math.PI*2;
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
// Sector view and closing map keep the true size order, not the true ratios.
const sizes=[.62,.84,.89,.74,1.32,1.12,1.04,.99],mini=[.18,.265,.285,.215,.52,.43,.37,.345];
const tilts=[0,3,23,25,3,27,98,28],au=[.387,.723,1,1.524,5.203,9.58,19.2,30.07];
const orbits=[1.19,1.72,2.29,2.82,3.86,4.66,5.35,5.95],airs=[0xb9a68f,0xffdf9a,0x6fc0ff,0xff9a66,0xffd2a0,0xffe2a0,0x9ffcff,0x6a9dff];
const rock=i=>i<4;

export async function create(box,reduced,layout,fail){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.08,180);
 const loader=new GLTFLoader(),lib={},tex={},canvas=renderer.domElement;
 const names=['dock','kivilcim','probe','character-female-c'],skins=['sun','saturn-ring',...P.map(p=>p.model)];
 try{
   const packed=navigator.serviceWorker?.controller?(await import('./assets/models.js')).default:null;
   const images=new T.TextureLoader();
   await Promise.all([
     ...names.map(async n=>lib[n]=packed?await loader.parseAsync(Uint8Array.from(atob(packed[n]),c=>c.charCodeAt(0)).buffer,''):await loader.loadAsync('assets/models/'+n+'.glb')),
     ...skins.map(async n=>{const x=tex[n]=await images.loadAsync('assets/textures/'+n+'.webp');x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;})]);
 }
 catch(e){renderer.dispose();throw e;}
 canvas.id='space';canvas.setAttribute('aria-hidden','true');box.prepend(canvas);
 const ambient=new T.HemisphereLight(0xdfe9ff,0x6a62c8,1.15);scene.add(ambient);
 const sunlight=new T.PointLight(0xfff0dc,2.9,0,0);scene.add(sunlight);
 const key=new T.DirectionalLight(0xffffff,.75);key.position.set(-3,9,9);scene.add(key);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.26,.69],[.5,.24],[.73,.08],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const dot=new T.CanvasTexture(c);
 function glow(color,size,opacity){
   const m=new T.SpriteMaterial({map:dot,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
   const o=new T.Sprite(m);o.scale.setScalar(size);scene.add(o);return o;
 }
 function model(n,k){const o=lib[n].scene.clone();o.scale.setScalar(k);scene.add(o);return o;}
 const add=(geo,mat,parent=scene)=>{const m=new T.Mesh(geo,mat);parent.add(m);return m;};
 const flatRing=(a,b,n=96)=>new T.RingGeometry(a,b,n).rotateX(-Math.PI/2);
 const lit=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
 const globe=new T.SphereGeometry(1,56,36);
 // Thin rim of light. Shared shader, one colour per planet.
 const air=color=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{c:{value:new T.Color(color)}},
   vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',
   fragmentShader:'uniform vec3 c;varying float f;void main(){gl_FragColor=vec4(c,pow(f,3.2)*.85);}'});
 const sun=add(globe,new T.MeshBasicMaterial({map:tex.sun})),corona=glow(0xff7a1c,10,.95),flare=glow(0xffc94d,5,.75);
 add(globe,air(0xffb040),sun).scale.setScalar(1.015);
 const bodies=P.map((p,i)=>{
   const o=new T.Group(),axis=new T.Group();scene.add(o);o.add(axis);axis.rotation.z=-tilts[i]*Math.PI/180;
   if(i===6)axis.rotation.y=.5;
   const ball=add(globe,new T.MeshStandardMaterial({map:tex[p.model],roughness:.95,metalness:0}),axis);ball.rotation.y=[.4,1,-2.1,-1.7,-1.2,0,0,-.7][i];
   add(globe,air(airs[i]),axis).scale.setScalar(1.025);
   let ring=null;
   if(i===5){
     const geo=flatRing(1.26,2.2,128),pos=geo.attributes.position,uv=geo.attributes.uv;
     for(let k=0;k<pos.count;k++)uv.setXY(k,(Math.hypot(pos.getX(k),pos.getZ(k))-1.26)/.94,.5);
     ring=add(geo,new T.MeshBasicMaterial({map:tex['saturn-ring'],transparent:true,side:T.DoubleSide,depthWrite:false}),axis);
   }else if(i>3){
     ring=new T.Group();axis.add(ring);
     for(const [a,b] of i===6?[[1.5,1.515],[1.58,1.59],[1.68,1.72]]:i===4?[[1.42,1.52]]:[[1.44,1.455],[1.62,1.65]])add(flatRing(a,b,120),lit(0xcfe4ff,0),ring);
   }
   return {o,ball,ring,halo:glow(airs[i],sizes[i]*4,.3),r:sizes[i]};
 });
 const dock=model('dock',.57),ship=model('kivilcim',.56),jets=[glow(0x46edff,1,.7),glow(0x46edff,1,.7)];
 const relays=P.map(()=>model('probe',.11)),char=lib['character-female-c'],ada=char.scene;
 const actorHeight=new T.Box3().setFromObject(ada).getSize(V()).y/ada.scale.x;scene.add(ada);
 const mixer=new T.AnimationMixer(ada);
 function gesture(name){mixer.stopAllAction();mixer.clipAction(char.animations.find(a=>a.name===name)).reset().play();}
 gesture('idle');
 let rand=318;
 const random=()=>((rand=Math.imul(1664525,rand)+1013904223>>>0)/4294967296);
 for(const [count,size,opacity] of [[2600,.19,.75],[420,.4,.95]]){
   const a=[];
   for(let i=0;i<count;i++)a.push((random()-.5)*104,-12-random()*26,(random()-.69)*100);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
   scene.add(new T.Points(geo,new T.PointsMaterial({size,color:0xdcefff,map:dot,transparent:true,opacity,depthWrite:false})));
 }
 // Energy beads read far better than one-pixel lines on a dense tablet screen.
 function beads(color,n,size){
   const m=new T.InstancedMesh(new T.SphereGeometry(size,8,6),new T.MeshBasicMaterial({color,transparent:true}),n),o=new T.Object3D();
   m.frustumCulled=false;scene.add(m);
   return {m,draw(path,pulse,count=n){
     m.count=count;
     for(let i=0;i<count;i++){path.getPoint((i+.5)/n,o.position);o.scale.setScalar(pulse==null?1:.75+.85*Math.pow(.5+.5*Math.cos((i/n*2-pulse)*tau),4));o.updateMatrix();m.setMatrixAt(i,o.matrix);}
     m.instanceMatrix.needsUpdate=true;}};
 }
 const cable=beads(0x7dffee,30,.06),forecast=beads(0xffac57,34,.045);
 const tracks=P.map(()=>add(flatRing(1,1.01),new T.MeshBasicMaterial({color:0x8fcaff,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false})));
 const marks=P.map(()=>add(flatRing(1.32,1.44),new T.MeshBasicMaterial({color:0x5afcf4,transparent:true,side:T.DoubleSide,depthWrite:false})));
 const wave=add(flatRing(.965,1,160),lit(0xfff0b0,.9)),pulse=add(flatRing(.975,1),lit(0x7dffff));
 // Museum plinths, one per slot.
 const hall=new T.MeshStandardMaterial({color:0x24466f,roughness:.5}),trim=new T.MeshBasicMaterial({color:0x7ff5e6});
 const fc=document.createElement('canvas');fc.width=2;fc.height=128;const fx=fc.getContext('2d'),fg=fx.createLinearGradient(0,0,0,128);fg.addColorStop(0,'rgba(255,255,255,0)');fg.addColorStop(1,'rgba(255,255,255,.55)');fx.fillStyle=fg;fx.fillRect(0,0,2,128);const fade=new T.CanvasTexture(fc);
 const stands=[0,1,2].map(()=>{
   const o=new T.Group();scene.add(o);
   add(new T.CylinderGeometry(1,1.16,.5,40),hall,o).position.y=-.25;add(new T.TorusGeometry(1.01,.028,8,56).rotateX(Math.PI/2),trim,o);
   const beam=add(new T.CylinderGeometry(.6,1.05,4.2,40,1,true),lit(0x8fd8ff,.3),o);beam.material.map=fade;beam.position.y=2.1;return o;
 });
 // One rig per slot: lander, moon with its orbit, radar rings, scan plane.
 const gold=new T.MeshStandardMaterial({color:0xffb347,roughness:.45}),white=new T.MeshStandardMaterial({color:0xf4f8ff,roughness:.6}),dark=new T.MeshStandardMaterial({color:0x2b3b66});
 const rigs=[0,1,2].map(()=>{
   const lander=new T.Group();scene.add(lander);
   add(new T.CylinderGeometry(.16,.24,.2,8),gold,lander).position.y=.24;add(new T.CylinderGeometry(.1,.15,.13,8),white,lander).position.y=.4;
   const mast=add(new T.CylinderGeometry(.012,.012,.2,5),dark,lander);mast.position.y=.55;add(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:0x7dffee}),lander).position.y=.66;
   for(let k=0;k<4;k++){const a=k*tau/4+.4,leg=add(new T.CylinderGeometry(.018,.018,.32,5),white,lander);leg.position.set(.24*Math.cos(a),.12,.24*Math.sin(a));leg.rotation.set(-.6*Math.sin(a),0,.6*Math.cos(a));add(new T.CylinderGeometry(.06,.06,.02,8),dark,lander).position.set(.32*Math.cos(a),0,.32*Math.sin(a));}
   const orbit=new T.Group();scene.add(orbit);orbit.rotation.set(.12,0,.16);
   add(flatRing(1.7,1.725),lit(0xcfe4ff,.55),orbit);
   const moon=add(globe,new T.MeshStandardMaterial({map:tex.mercury,roughness:1}),orbit);
   return {lander,orbit,moon,radar:[0,1].map(()=>add(flatRing(.95,1),lit(0x74f7ff))),scan:add(flatRing(1.2,2.3),lit(0x6ff5ff)),dust:Array.from({length:9},()=>glow(0xffd9a8,.4,0)),lamp:glow(0xffa24a,1,0)};
 });
 // Render the belt as a single instanced draw of small, uneven rocky fragments.
 const stone=new T.IcosahedronGeometry(1,1),sp=stone.attributes.position;
 for(let i=0;i<sp.count;i++){const x=sp.getX(i),y=sp.getY(i),z=sp.getZ(i),k=1+.2*Math.sin(x*5+y*3)+.16*Math.cos(z*7-x*4);sp.setXYZ(i,x*k,y*k,z*k);}
 stone.computeVertexNormals();
 const belt=new T.InstancedMesh(stone,new T.MeshStandardMaterial({color:0xb3a08f,roughness:1,flatShading:true}),90);
 belt.frustumCulled=false;scene.add(belt);
 const sparks=Array.from({length:30},(_,i)=>glow(i%3?0x5fffff:0xffb74d,.43,1));
 let w,h,s,yaw=0,zoom=1,tilt=38,raf,paused=false,last=0,time=0,epoch=0,start=0,shipStart=V(),destination=null;
 let base=38,home,station,scale=1,arcs=[],from={},flight=null,flash=0,active=false,measured=0,gap=1,lead=.8,wide=0,wideTo=0,cheer=-9;
 const project=v=>{const p=v.clone().project(cam);return [(p.x+1)*w/2,(1-p.y)*h/2];};
 function place(x,y){
   const dir=V(x*2-1,1-y*2,.5).unproject(cam).sub(cam.position).normalize();
   return cam.position.clone().addScaledVector(dir,-cam.position.y/dir.y);
 }
 function pose(reset=false,near=0,focus=null){
   const pitch=(reset?base:tilt+base-38)*Math.PI/180,a=reset?0:yaw,d=(18-1.5*near)/(reset?1:zoom);
   cam.position.set(d*Math.sin(a)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(a)*Math.cos(pitch));
   const aim=focus?focus.clone().multiplyScalar(.1*near):V();cam.position.add(aim);cam.lookAt(aim);cam.updateMatrixWorld();
 }
 const isMuseum=()=>!!s&&!s.done&&R.task(s).metric==='size';
 function spread(){
   // Closing map: 0 is the readable order model, 1 uses true distance ratios.
   const m=smooth(wide);arcs=P.map((_,i)=>V(lerp(orbits[i],orbits[7]*au[i]/au[7],m)*(w/h>1.5?.97:1.06),0,0).applyAxisAngle(up,i*2.32+.4));
   sun.scale.setScalar(lerp(.62,.05,m));
 }
 function rails(){
   tracks.forEach((t,i)=>{
     t.visible=!isMuseum()&&i<arcs.length;if(!t.visible)return;
     const r=arcs[i].length(),k=s?.done?lerp(.014,.009,wide):.017;
     t.geometry.dispose();t.geometry=flatRing(r-k,r+k,200);t.position.copy(sun.position);
   });
   belt.visible=!!s&&(s.li===0||s.done);
   if(belt.visible){
     const m=new T.Object3D(),mid=s.done?(arcs[3].length()+arcs[4].length())/2-.1*(1-wide):(arcs[1].length()+arcs[2].length())/2,band=s.done?lerp(.12,.06,wide):.24;
     for(let i=0;i<90;i++){
       const a=s.done?i*tau/90:(i-45)*.0135;
       m.position.copy(sun.position).add(V(mid+band*Math.cos(i*1.7),.1*Math.sin(i*3)*(1-wide),0).applyAxisAngle(up,a));
       const k=(.02+.05*(i%5)/4)*(s.done?lerp(.62,.2,wide):1);m.scale.set(k*1.4,k,k*.82);m.rotation.set(i,i*2,i);m.updateMatrix();belt.setMatrixAt(i,m.matrix);
     }belt.instanceMatrix.needsUpdate=true;
   }
 }
 function position(){
   base=s?.done?(w/h>1.5?43:50):38;pose(true);scale=Math.min(1.23,w/h/1.49);
   station=place(.115,.8);home=isMuseum()?place(.29,.75):place(.29,.66);
   dock.scale.setScalar(.46*scale);ada.scale.setScalar(1.45*scale/actorHeight);
   dock.position.copy(station);ada.position.copy(station);ada.position.y+=.17;ada.rotation.set(-.3,.35,0);
   const museum=isMuseum(),end=!!s?.done;
   sun.visible=corona.visible=flare.visible=!museum;
   if(end){sun.position.copy(place(.575,w/h>1.5?.46:.48));home=place(.22,.9);spread();}
   else {
     sun.position.copy(place(.045,.33));sun.scale.setScalar(1.7*scale);
     const slots=museum?[[.31,.44],[.555,.44],[.81,.44]]:[[.32,.25],[.555,.44],[.81,.27]];
     arcs=slots.map(([x,y])=>place(x,y).sub(sun.position));
   }
   dock.visible=ada.visible=true;
   if(museum)sunlight.position.set(-2,9,9);else sunlight.position.copy(sun.position).add(V(0,1.2,end?0:1.6));
   ambient.intensity=end?1.5:1.15;
   rails();pose();
 }
 function resize(){
   w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h,false);
   cam.aspect=w/h;cam.updateProjectionMatrix();position();if(!s)ship.position.copy(home);
 }
 function center(){yaw=0;zoom=1;tilt=38;pose();}
 function rotate(x,y){yaw=clamp(yaw-x*.003,-.19,.19);tilt=clamp(tilt+y*.07,33,44);}
 function magnify(f){zoom=clamp(zoom*f,.9,1.1);}
 function truth(on){wideTo=on?1:0;if(reduced.matches)wide=wideTo;}
 // Yeni bölümler için ayrı, düz bakışlı bir sahne: birim = ekran pikseli, böylece düğmelerle tam örtüşür.
 const desk=new T.Scene(),front=new T.OrthographicCamera(0,1,0,-1,-2000,2000),pool=new Map();front.position.z=1000;
 desk.add(new T.HemisphereLight(0xe6efff,0x5a54b0,1.5));
 const beam=new T.DirectionalLight(0xfff0dc,1.6);beam.position.set(-1,.6,.9);desk.add(beam);
 const stars=[];for(let i=0;i<260;i++)stars.push(random(),-random(),-900);
 const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
 const sky=new T.Points(starGeo,new T.PointsMaterial({size:3.2,color:0xdcefff,map:dot,transparent:true,opacity:.75,depthWrite:false,sizeAttenuation:false}));desk.add(sky);
 let wanted=[],crew=null,mood='';
 // Görev sahnesinde Ada ile gemisi: aynı modeller geçici olarak düz sahneye taşınır.
 const shipSpan=(()=>{const v=new T.Box3().setFromObject(ship).getSize(V());return Math.max(v.x,v.y,v.z)/ship.scale.x;})();
 function seat(next){
   if(next){crew=next;if(ship.parent!==desk)desk.add(ship,ada);}
   else if(crew){crew=null;scene.add(ship,ada);ship.rotation.set(0,-1.05,0);resize();ship.position.copy(home);}
 }
 const tint={mercury:0xb9a68f,venus:0xffdf9a,earth:0x6fc0ff,mars:0xff9a66,jupiter:0xffd2a0,saturn:0xffe2a0,uranus:0x9ffcff,neptune:0x6a9dff,sun:0xff9a2c,unknown:0x35d7c4,moonball:0xcfd4e0};
 function piece(it){
   const o=new T.Group();desk.add(o);
   const mat=it.tex==='sun'?new T.MeshBasicMaterial({map:tex.sun,transparent:true}):
     it.tex==='unknown'?new T.MeshStandardMaterial({color:0x22365f,roughness:.7,emissive:0x0c3040,transparent:true}):
     new T.MeshStandardMaterial({map:tex[it.tex==='moonball'?'mercury':it.tex],roughness:.95,transparent:true});
   const ball=add(globe,mat,o);add(globe,air(tint[it.tex]||0x9fbfe0),o).scale.setScalar(1.035);
   const halo=new T.Sprite(new T.SpriteMaterial({map:dot,color:tint[it.tex]||0x9fbfe0,transparent:true,opacity:it.tex==='sun'?.9:.3,depthWrite:false,blending:T.AdditiveBlending}));
   halo.scale.setScalar(it.tex==='sun'?4.6:3.4);halo.position.z=-1.5;o.add(halo);
   let ring=null;
   if(it.ring){
     ring=new T.Group();o.add(ring);ring.rotation.set(.42,0,it.ring==='tilt'?1.75:.3);
     if(it.ring==='big'){
       const geo=flatRing(1.28,2.05,128),p=geo.attributes.position,uv=geo.attributes.uv;
       for(let k=0;k<p.count;k++)uv.setXY(k,(Math.hypot(p.getX(k),p.getZ(k))-1.28)/.77,.5);
       add(geo,new T.MeshBasicMaterial({map:tex['saturn-ring'],transparent:true,side:T.DoubleSide,depthWrite:false}),ring);
     }else add(flatRing(1.42,1.52,120),lit(0xcfe4ff,.7),ring);
   }
   o.position.set(it.x,-it.y,0);o.scale.setScalar(it.r);
   return {o,ball,halo,mat};
 }
 function board(items,mates){
   seat(items.length?mates:null);wanted=items;const live=new Set();
   for(const it of items){const id=it.key+'|'+it.tex+'|'+it.ring;live.add(id);if(!pool.has(id))pool.set(id,piece(it));}
   // Her parçanın kendi gölgelendiricisi, ışığı ve halkası vardır; hepsi bırakılır (küre ve dokular ortaktır).
   for(const [id,p] of pool)if(!live.has(id)){desk.remove(p.o);p.o.traverse(c=>{c.material?.dispose();if(c.isMesh&&c.geometry!==globe)c.geometry.dispose();});pool.delete(id);}
 }
 function paintBoard(dt){
   front.right=w;front.bottom=-h;front.updateProjectionMatrix();sky.scale.set(w,h,1);
   const k=reduced.matches?1:1-Math.exp(-dt*9);
   for(const it of wanted){
     const p=pool.get(it.key+'|'+it.tex+'|'+it.ring);if(!p)continue;
     p.o.position.x+=(it.x-p.o.position.x)*k;p.o.position.y+=(-it.y-p.o.position.y)*k;
     p.o.scale.setScalar(p.o.scale.x+(it.r-p.o.scale.x)*k);
     if(!reduced.matches)p.ball.rotation.y+=dt*(it.tex==='sun'?.06:.14);
     p.mat.opacity=it.dim?.22:1;p.halo.material.opacity=it.dim?.04:it.tex==='sun'?.9:.3;
   }
   if(crew){
     const bob=reduced.matches?0:Math.sin(time*2)*crew.size*.04;
     ship.scale.setScalar(crew.size*1.15/shipSpan);ship.position.set(crew.ship.x,-crew.ship.y+bob,60);ship.rotation.set(.5,-1.25,.12);
     ada.scale.setScalar(crew.size*1.15/actorHeight);ada.position.set(crew.x-crew.size*.36,-crew.y,40);ada.rotation.set(0,.45,0);
   }
   renderer.render(desk,front);
 }
 function update(state,k){
   if(state.m&&!state.done){
     const judged=state.step==='linked'?'emote-yes':state.err?'emote-no':'idle';
     // İki alanda Ada her yerleştirmede uzanıp yardım eder.
     if(judged==='idle'&&/^(zone|name)-/.test(k)){mood='';gesture('interact-right');}
     else if(mood!==judged+state.ti){mood=judged+state.ti;gesture(judged);}
     s=JSON.parse(JSON.stringify(state));flight=null;return;
   }
   mood='';
   const q=R.task(state),swap=s&&s.order.join()!==state.order.join(),old=s;
   const fresh=!s||R.task(s).id!==q.id||s.queue!==state.queue&&s.li!==state.li||!k&&!old?.done||state.done!==s.done;
   if(fresh){epoch=time;center();destination=null;from={};flight=null;wide=wideTo=0;measured=-99;gap=0;lead=0;}
   if(swap&&!fresh)from=Object.fromEntries(s.order.map(i=>[i,bodies[i].o.position.clone()]));
   s=JSON.parse(JSON.stringify(state));
   if(fresh){resize();ship.position.copy(home);ship.rotation.y=-1.05;}
   if(k==='launch'){
     measured=time;lead=.8;gap=1;destination=null;shipStart=ship.position.clone();
     const stops=s.order.map((_,n)=>arcs[n].clone().add(sun.position).add(V(-.6*scale,2.6*scale,-.5)));
     flight=new T.CatmullRomCurve3([shipStart,...stops,home.clone()]);start=time;
   }else if(k?.startsWith('tool-')&&s.prediction){measured=time;lead=0;gap=.25;}
   if(k?.startsWith('body-')||k==='confirm'){
     flight=null;start=time;shipStart=ship.position.clone();
     destination=k.startsWith('body-')&&!isMuseum()?+k.slice(5):null;
     if(!swap)from={};
   }
   if(k==='confirm'||k==='launch'||fresh){
     gesture(s.step==='linked'||s.done?'emote-yes':s.err&&k==='confirm'?'emote-no':k==='launch'?'interact-right':'idle');
     flash=time;active=k==='confirm'||s.done;if(k==='confirm'&&s.step==='linked')cheer=time;
   }
 }
 const point=i=>bodies[i].o.position;
 function curve(ids,lift){
   const pts=ids.map(i=>point(i).clone().add(V(0,lift,0)));
   if(pts.length<2)pts.unshift(home);
   for(let i=pts.length-1;i>0;i--)pts.splice(i,0,pts[i-1].clone().lerp(pts[i],.5).add(V(0,pts[i-1].distanceTo(pts[i])*.2,0)));
   return new T.CatmullRomCurve3(pts);
 }
 // Each instrument shows its result on the planet itself. u runs 0..1 per planet.
 function rig(slot,i,u,pos,r,metric){
   const {lander,orbit,moon,radar,scan,dust,lamp}=rigs[slot],on=u>0,solid=rock(i);
   lander.visible=on&&metric==='surface'&&(solid||u<.86);
   lamp.visible=on&&metric==='surface'&&!solid&&u>.45;
   dust.forEach(d=>d.visible=on&&metric==='surface'&&solid&&u>.62&&u<1);
   if(metric==='surface'&&on){
     const n=V(-.22,.72,.66).normalize(),far=3.1,depth=solid?1:.35;
     const d=solid?lerp(far,depth,1-Math.pow(1-clamp(u/.66),2)):lerp(far,depth,u/.86);
     lander.position.copy(pos).addScaledVector(n,r*d);lander.quaternion.setFromUnitVectors(up,n);lander.scale.setScalar(r*1.2*(solid?1:clamp((.9-u)*3,.35,1)));
     if(!solid){lamp.position.copy(pos).addScaledVector(n,r*1.02);lamp.scale.setScalar(r*(.8+.35*Math.sin(time*4)));lamp.material.opacity=.75*clamp((u-.45)*4);}
     dust.forEach((d,k)=>{const a=k*tau/9,b=clamp((u-.62)/.38);d.position.copy(pos).addScaledVector(n,r*1.04).add(V(Math.cos(a)*r*.6*b,r*.12*b,Math.sin(a)*r*.4*b));d.material.opacity=.8*(1-b);d.scale.setScalar(r*(.25+.5*b));});
   }
   orbit.visible=on&&metric==='moon'&&i>=2&&u>.45;
   if(orbit.visible){const k=smooth(clamp((u-.45)/.4)),a=time*.8+slot*2;orbit.position.copy(pos);orbit.scale.setScalar(r*lerp(.6,1,k));moon.scale.setScalar(.2*k);moon.position.set(1.71*Math.cos(a),0,-1.71*Math.sin(a));}
   radar.forEach((o,k)=>{const v=(u*1.7-k*.35);o.visible=on&&metric==='moon'&&v>0&&v<1;if(o.visible){o.position.copy(pos);o.scale.setScalar(r*(1+1.6*v));o.material.opacity=.9*(1-v);}});
   scan.visible=on&&metric==='ring'&&u<1;
   if(scan.visible){scan.position.copy(pos);scan.rotation.z=-tilts[i]*Math.PI/180;scan.scale.setScalar(r*(.8+.25*u));scan.material.opacity=.5*Math.sin(u*Math.PI);}
 }
 function frame(now){
   raf=requestAnimationFrame(frame);
   if(!s||paused||!w||!h||R.exam(s)&&!s.done){last=now;return;}
   const dt=Math.min(.4,(now-last)/1000);last=now;
   const still=reduced.matches;
   if(!still){time+=dt;mixer.update(dt);}
   if(s.m&&!s.done){paintBoard(dt);return;}
   const q=R.task(s),ids=s.done?P.map((_,i)=>i):s.order;
   const passed=s.step==='linked'||s.done,scanned=!!s.prediction,museum=isMuseum();
   const live=passed&&!s.done?s.pair:q.group?s.route:s.step==='scan'||s.step==='plan'?[]:s.pair;
   if(s.done&&wide!==wideTo){wide=clamp(wide+Math.sign(wideTo-wide)*dt/1.8);spread();rails();}
   // Işık saati gerçek süreye göre çalışır: ışık önce Güneş'e gerçekten yakın olana varır, öğrenci onu nereye koymuş olursa olsun.
   const byLight=s.sensor==='distance'&&!s.done?ids.slice().sort((a,b)=>P[a].light-P[b].light):ids,true_=byLight.join()===ids.join();
   const reach=k=>still?1:clamp((time-measured-lead-k*gap)/.95);
   // Gentle push-in while the probes work.
   const run=flight?clamp((time-start)/4.4):1,near=flight&&!still?Math.sin(run*Math.PI):0;
   pose(false,near,flight?flight.getPoint(run):null);
   stands.forEach(o=>o.visible=museum);
   const labels=[],t=still?1:clamp((time-start)/.55);
   sun.rotation.y=time*.05;const beat=1+.02*Math.sin(time*1.7),dim=s.done?lerp(1,.16,wide):1;
   corona.position.copy(sun.position);flare.position.copy(sun.position);corona.scale.setScalar((s.done?5.2:8.2*scale)*beat*dim);flare.scale.setScalar((s.done?2.7:5.6*scale)*dim);
   const halt=scanned&&s.sensor==='surface'&&!s.done;
   bodies.forEach((b,i)=>{
     const {o,ball,ring,halo}=b,slot=ids.indexOf(i);o.visible=halo.visible=slot>=0;marks[i].visible=false;
     if(slot<0)return;
     const u=scanned&&!s.done?reach(byLight.indexOf(i)):0;
     let goal=sizes[i]*scale;
     if(s.done)goal=mini[i]*Math.min(1,scale)*lerp(1,i<4?.16:.42,wide);
     if(museum)goal=scale*(scanned&&s.sensor==='size'&&(u>0||still)?1.75*P[i].diameter/143000:.98);
     b.r=still||!b.seen||time-epoch<.05||s.done?goal:b.r+(goal-b.r)*(1-Math.exp(-dt*4));b.seen=true;
     const radius=b.r;o.scale.setScalar(radius);
     const a=still||museum?0:s.done?(time-epoch)*.3/(1+slot*.4):0;
     const pos=arcs[slot].clone().applyAxisAngle(up,a).add(sun.position);
     if(museum){const stand=stands[slot];stand.position.copy(pos);stand.position.y-=1.05*scale;stand.scale.setScalar(.8*scale);pos.y+=radius-1*scale;}
     o.position.copy(pos);
     if(from[i]&&t<1){o.position.lerpVectors(from[i],pos,smooth(t));o.position.y+=Math.sin(t*Math.PI)*(slot%2?1.4:-.55);}
     if(!halt)ball.rotation.y+=still?0:dt*(i===1?-.05:.12);
     // Thin rings stay unseen until the scanner has found them.
     if(ring&&i!==5){const seen=s.done?.75:scanned&&s.sensor==='ring'?clamp(u*1.6-.5)*(.9+.1*Math.sin(time*3)):0;ring.visible=seen>0;ring.children.forEach(m=>m.material.opacity=seen);}
     halo.position.copy(o.position);
     let flashUp=scanned&&s.sensor==='distance'&&!s.done?Math.sin(clamp(u*1.2)*Math.PI):0;
     if(passed&&!s.done)flashUp=.35+.35*Math.sin(time*2.4+slot);
     halo.scale.setScalar(radius*(4+1.6*flashUp));halo.material.opacity=(s.done&&wide>.5?.7:.27)+.5*flashUp;
     const mark=marks[i],paired=s.pair.includes(i),sel=s.selected===i||paired||!!q.group&&s.route.includes(i);
     if(!s.done&&sel){
       mark.visible=true;mark.position.copy(o.position);mark.position.y-=radius*(museum?.98:.78);mark.scale.setScalar(Math.max(radius,museum?.8*scale:0)*(1+.03*Math.sin(time*3)));
       mark.material.color.set(passed?0x58ffb9:0x5afcf4);
     }
     if(!s.done)rig(slot,i,u,pos,radius,s.sensor);
     const [x,y]=project(o.position),r=Math.abs(project(o.position.clone().add(V(radius,0,0)))[0]-x);
     const floor=museum?project(pos.clone().setY(pos.y-radius-.42*scale))[1]-y:0;
     labels.push({i,x,y,r:museum?Math.max(r,floor/1.1):r,slot,pad:i===5&&!museum?1.4:s.sensor==='moon'&&scanned&&!s.done&&i>1?1.35:1.12});
   });
   if(s.done)rigs.forEach(r=>{[r.lander,r.orbit,r.scan,r.lamp,...r.radar,...r.dust].forEach(o=>o.visible=false);});
   // Light clock: one flash leaves the Sun and reaches the slots in turn.
   wave.visible=scanned&&!s.done&&s.sensor==='distance'&&!still&&!museum&&true_;
   if(wave.visible){
     const v=time-measured-lead+.35,stop=[0,...arcs.slice(0,3).map(a=>a.length())],k=clamp(v/Math.max(gap,.25),0,3.6),n=Math.min(2,Math.floor(k));
     wave.visible=v>0&&k<3.6;wave.position.copy(sun.position);wave.scale.setScalar(Math.max(.1,lerp(stop[n],stop[n+1],k-n)));wave.material.opacity=.9*(1-clamp((k-3)/.6));
   }
   const bob=Math.sin(time*2)*.06,before=ship.position.clone();
   if(flight&&!still){
     const e=smooth(run);ship.position.copy(flight.getPoint(e));
     if(run>=1){flight=null;shipStart=home.clone();destination=null;start=-9;}
   }else {
     const aim=destination==null?home:point(destination).clone().add(V(-1.5*scale,1.35*scale,.5*scale));
     ship.position.lerpVectors(shipStart,aim,smooth(t));ship.position.y+=Math.sin(t*Math.PI)*.8+bob;
   }
   const move=ship.position.clone().sub(before);
   if(move.length()>.02&&!still){const target=Math.atan2(-move.x,-move.z);let d=target-ship.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));ship.rotation.y+=d*Math.min(1,dt*6);ship.rotation.z=lerp(ship.rotation.z,clamp(d,-.7,.7),.1);}
   else {let d=-1.05-ship.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));ship.rotation.y+=still?d:d*Math.min(1,dt*4);ship.rotation.z=.14*Math.sin(time*1.5);}
   if(time-cheer<1.1&&!still)ship.rotation.z=smooth((time-cheer)/1.1)*tau;
   ship.scale.setScalar((s.done?.24:flight||destination!=null?.3:.42)*scale);ship.updateMatrixWorld();
   jets.forEach((j,k)=>{j.position.copy(ship.localToWorld(V(k?.88:-.88,0,2)));j.scale.setScalar(ship.scale.x*(flight?3.6:2.4));j.material.opacity=flight?.95:.55;});
   relays.forEach((r,i)=>{
     r.visible=i<s.log.length;const a=time*(still?0:.16)+i*tau/8;
     r.position.copy(station).add(V(1.55*scale*Math.cos(a),.75+.1*Math.sin(a*2),1.05*scale*Math.sin(a)));
     r.rotation.y=.36;r.scale.setScalar(.1*scale);
   });
   const revise=scanned&&!passed&&(q.group?s.prediction.route.slice().sort().join()!==s.route.slice().sort().join():s.prediction.order.join()!==s.order.join());
   forecast.m.visible=revise;if(revise)forecast.draw(curve(q.group?s.prediction.route:s.prediction.order,.2));
   cable.m.visible=!s.done&&live.length>0;
   if(cable.m.visible){cable.m.material.color.set(passed?0x7dffc4:0x7dffee);cable.draw(curve(live,.1),time*.7);}
   const u=still?1:clamp((time-flash)/1.9);
   pulse.visible=active&&u<1&&!s.err;
   if(pulse.visible){pulse.position.copy(s.done?sun.position:home);pulse.scale.setScalar(u*9+.1);pulse.material.opacity=.5*(1-u);}
   sparks.forEach((sp,i)=>{
     sp.visible=active&&u<1&&!s.err;if(!sp.visible)return;
     const a=i*2.4,b=1+i%6;
     sp.position.copy(point(ids[i%ids.length])).add(V(Math.cos(a)*b*u*.6,u*(i%5-1),Math.sin(a)*b*u*.6));
     sp.material.opacity=1-u;sp.material.color.set(i%3?0x8fffff:0xffdc77);
   });
   renderer.render(scene,cam);layout(labels,project(ship.position));
 }
 resize();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL');});
 raf=requestAnimationFrame(frame);
 return {update,board,resize,rotate,magnify,center,truth,camera:()=>cam,stop:v=>{paused=v;},
   stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,models:names.length,textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,programs:renderer.info.programs?.length,pitch:tilt,zoom,yaw}),
   dispose(){cancelAnimationFrame(raf);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});board([]);Object.values(tex).forEach(x=>x.dispose());dot.dispose();renderer.dispose();canvas.remove();}};
}
