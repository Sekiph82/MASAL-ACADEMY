import * as T from 'three';
import { GLTFLoader } from './assets/three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from './assets/three/addons/utils/BufferGeometryUtils.js';


const V=(...a)=>new T.Vector3(...a), pi=Math.PI;
const seaVertex=`
 varying vec2 p; uniform float time;
 void main(){p=position.xy; vec3 v=position;v.z+=.025*sin(4.*p.x+time)*cos(5.*p.y-time);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`;
const seaFragment=`
 varying vec2 p; uniform float time; uniform float tank;
 void main(){
 float w=sin(p.x*3.+1.7*sin(p.y*2.2+time)+time)+sin(6.*p.y-time*.8)+cos(2.*p.x+4.*p.y+time);
 float gloss=smoothstep(2.1,2.8,w);
 vec3 c=mix(vec3(.025,.39,.63),vec3(.14,.82,.82),.47+.085*w+.16*sin(p.x*.6+p.y*.5));
 c+=gloss*vec3(.35,.35,.29);
 if(tank>.5)c=mix(c,vec3(.22,.93,1.),.5);
 gl_FragColor=vec4(c,tank>.5?.48:1.);}`;

export async function create(box,reduce,fail,act,relayout) {
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const canvas=renderer.domElement;
 canvas.id='stage3d';canvas.setAttribute('aria-hidden','true');
 renderer.info.autoReset=false;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,100);
 scene.background=new T.Color('#8ee4ea');
 scene.fog=new T.FogExp2('#98e2ea',.012);
 scene.add(new T.HemisphereLight(0xfff9ee,0x9bc7ed,1.86));
 const sun=new T.DirectionalLight(0xfff1d9,2.32);
 sun.position.set(-6,12,7);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:8,bottom:-8,near:.5,far:34});
 sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.00045;sun.shadow.normalBias=.018;scene.add(sun);
 const loader=new GLTFLoader(),library={};
 // Workbox caches JS. Standalone development and the PWA use identical GLB bytes.
 if(navigator.serviceWorker?.controller){
   const packed=(await import('./assets/models.js')).default;
   await Promise.all(Object.entries(packed).map(async ([id,b64])=>{
     const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
     library[id]=await loader.parseAsync(bytes.buffer,'');
   }));
 }else{
   const names=['character-female-c','floor','boat-sail-a','buoy','platform_beach','tree_palmBend','plant_bush','barrel','workbench','grass','fish','buoy-flag',...window.SINK_TASKS.map(q=>q.obj)];
   await Promise.all(names.map(async id=>{library[id]=await loader.loadAsync('assets/models/'+id+'.glb');}));
 }
 function group(parent=scene){const g=new T.Group();parent.add(g);return g;}
 function material(color,opacity=1){
   return new T.MeshStandardMaterial({color,roughness:.57,transparent:opacity<1,opacity,depthWrite:opacity===1});
 }
 function mesh(parent,geo,mat,x,y,z,shadow=false){
   const m=new T.Mesh(geo,mat.isMaterial?mat:material(mat));
   m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=shadow;parent.add(m);return m;
 }
 function model(name,x,y,z,width,angle=0,parent=scene){
   const object=library[name].scene.clone(true),root=group(parent);
   object.rotation.y+=angle;
   const bbox=new T.Box3().setFromObject(object),size=bbox.getSize(V()),center=bbox.getCenter(V());
   const k=width/Math.max(size.x,size.z);
   object.scale.multiplyScalar(k);object.position.add(V(-center.x,-bbox.min.y,-center.z).multiplyScalar(k));
   object.traverse(m=>{if(m.isMesh){m.castShadow=!['grass','platform_beach','tree_palmBend','plant_bush','floor','buoy'].includes(name);m.receiveShadow=true;}});
   root.add(object);root.position.set(x,y,z);root.userData.height=size.y*k;return root;
 }
 // Bevelled instrument housings, glass rims and graduations follow measured dimensions.
 function rim(parent,x,y,z,w,h,d,color,r=.09){
   r=Math.min(r,w*.45,d*.45);
   const s=new T.Shape(),a=w/2-r,b=d/2-r;
   s.moveTo(-a,-d/2);s.lineTo(a,-d/2);s.quadraticCurveTo(w/2,-d/2,w/2,-b);
   s.lineTo(w/2,b);s.quadraticCurveTo(w/2,d/2,a,d/2);s.lineTo(-a,d/2);
   s.quadraticCurveTo(-w/2,d/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-d/2,-a,-d/2);
   const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.018,curveSegments:4});
   g.rotateX(-pi/2);return mesh(parent,g,color,x,y,z,true);
 }
 function lathe(parent,x,y,z,points,mat){
   const m=mesh(parent,new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),40),mat,x,y,z);
   m.material.side=T.DoubleSide;return m;
 }
 function pipe(parent,points,r,color){
   return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>V(...p))),18,r,8,false),color,0,0,0);
 }
 function water(x,y,z,w,d,tank){
   const mat=new T.ShaderMaterial({uniforms:{time:{value:0},tank:{value:tank?1:0}},vertexShader:seaVertex,fragmentShader:seaFragment,transparent:tank,depthWrite:!tank});
   const m=mesh(scene,new T.PlaneGeometry(w,d,tank?32:70,tank?20:70),mat,x,y,z);m.rotation.x=-pi/2;m.renderOrder=2;return mat.uniforms.time;
 }
 const ocean=water(0,-.5,0,90,90,false), navy=0x103d55, teal=0x087c85, gold=0xffb321, white=0xffffed;
 const boat=model('boat-sail-a',-5.8,-.65,-4.5,3.25,-.85);
 model('buoy',6.6,-.64,-2.7,1);
 model('buoy',-6.7,-.62,2.4,.8);
 for(const [x,z] of [[2.4,-7.1],[-8.6,-3.4],[8.9,2.7]]){
   const island=model('platform_beach',x,-1.05,z,5.6,.37);
   island.position.y=-.28-island.userData.height;const shore=-.28;
   model('tree_palmBend',x,shore-.1,z,2.9,.8);
   model('plant_bush',x-1,shore-.05,z+.55,1.55);
 }
 // The quay is a fitted Kenney timber floor with a dark marine frame.
 rim(scene,0,-.45,0,11.85,.36,6.45,navy,.35);
 for(let i=0;i<2;i++){
   const deck=model('floor',i?2.93:-2.93,0,0,5.85,0);
   deck.scale.z=1.08;deck.position.y=-deck.userData.height;
 }
 for(const x of [-5.42,5.42])for(const z of [-2.76,2.76]){
   model('barrel',x,-.24,z,.67);
 }
 const bench=model('workbench',-1.9,.01,-.34,4.64);
 bench.scale.y=.82/bench.userData.height;
 rim(scene,-1.82,.79,-.34,4.6,.04,2.44,0xede0bc,.18);
 rim(scene,-1.67,.03,2.05,6.55,.27,1.35,navy,.2);
 rim(scene,-1.67,.3,2.05,6.38,.065,1.23,0x2a8493,.18);
 const items={},slots={};
 window.SINK_TASKS.forEach((q,i)=>{
   const x=-4.29+i*1.045;slots[q.obj]=V(x,.42,2.05);
   const o=items[q.obj]=model(q.obj,x,.42,2.05,.85,i===2?1.18:.55);
   if(q.obj==='rock_largeB')o.traverse(m=>{if(m.isMesh)m.material=material(0xb1efff);});
   if(q.obj==='carrot')o.rotation.z=.35;
 });
 const hi=mesh(scene,new T.TorusGeometry(.49,.048,8,40),new T.MeshBasicMaterial({color:0xffdf51}),0,.43,2.05);hi.rotation.x=pi/2;
 const guide=library['character-female-c'].scene;
 const charBox=new T.Box3().setFromObject(guide);
 guide.scale.multiplyScalar(2.77/charBox.getSize(V()).y);guide.position.set(-4.7,.01,-.15);guide.rotation.y=.54;
 guide.traverse(m=>{if(m.isMesh)m.castShadow=true;});scene.add(guide);
 const mixer=new T.AnimationMixer(guide),motions={};
 library['character-female-c'].animations.forEach(clip=>motions[clip.name]=mixer.clipAction(clip));
 motions.idle?.play();
 // Two pans hang at equal distances from the fulcrum.
 const scale=group();scale.position.set(-2.69,.83,-.22);
 rim(scale,0,0,0,2.28,.18,1.15,teal);
 rim(scale,0,.18,0,2.12,.08,1.05,white);
 lathe(scale,0,.22,0,[[.36,0],[.36,.13],[.19,.25],[.095,1.14],[.13,1.25],[0,1.28]],navy);
 const beam=group(scale);beam.position.y=1.35;
 rim(beam,0,0,0,1.99,.105,.17,gold);
 const pans=[];
 for(const x of [-.87,.87]){
   const pan=group(beam);pan.position.x=x;pans.push(pan);
   for(const z of [-.39,.39])pipe(pan,[[0,.04,0],[0,-.28,z*.6],[0,-.63,z]],.018,navy);
   lathe(pan,0,-.76,0,[[0,0],[.25,0],[.51,.12],[.51,.18],[.43,.16],[0,.09]],gold);
 }
 const weight=lathe(pans[1],0,-.65,0,[[0,0],[.28,0],[.23,.32],[.1,.35],[.1,.43],[.15,.44],[.15,.52],[0,.52]],navy);
 const jug=group();jug.position.set(-.51,.83,-.29);
 const glass=material(0xc0fafa,.24);
 lathe(jug,0,0,0,[[0,0],[.6,0],[.66,.08],[.66,1.45],[.7,1.53]],glass);
 lathe(jug,0,0,0,[[.64,1.44],[.71,1.46],[.71,1.54],[.64,1.54]],white);
 lathe(jug,0,.03,0,[[.64,.13],[.64,1.36],[0,1.36]],material(0x17cde8,.53));
 lathe(jug,0,0,0,[[0,0],[.72,0],[.72,.1],[.63,.13]],teal);
 pipe(jug,[[.61,1.39,0],[.96,1.39,0],[1.23,1.18,0]],.079,white);
 const cyl=group();cyl.position.set(.76,.05,-.29);
 lathe(cyl,0,0,0,[[0,0],[.35,0],[.35,1.67],[.39,1.73]],glass);
 lathe(cyl,0,0,0,[[0,0],[.44,0],[.44,.11],[.32,.15]],gold);
 lathe(cyl,0,0,0,[[.35,1.66],[.39,1.69],[.39,1.74],[.35,1.74]],white);
 const fluid=lathe(cyl,0,.12,0,[[0,0],[.33,0],[.33,1.48],[0,1.48]],0x08c6ec);
 const marks=[];
 for(let i=0;i<=16;i++){const g=new T.BoxGeometry(i%2?.14:.26,.022,.02);g.translate(.04,.12+i*1.48/16,.35);marks.push(g);}
 const ticks=mesh(cyl,mergeGeometries(marks),navy,0,0,0);
 const clamp=group(jug);
 pipe(clamp,[[-.26,.57,0],[-.33,1.57,0],[0,1.95,0],[.33,1.57,0],[.26,.57,0]],.034,navy);
 rim(clamp,0,1.86,0,.45,.18,.19,gold);
 const stream=pipe(jug,[[1.23,1.17,0],[1.27,.99,0],[1.27,.18,0]],.047,0x3adeff);
 // Tank: open top, separate front glass and top surface, no opaque depth writes.
 const cx=3.32,cz=.02,top=2.77;
 rim(scene,cx,.02,cz,4.04,.34,3.69,navy,.25);
 rim(scene,cx,.36,cz,3.96,.1,3.62,gold,.24);
 rim(scene,cx,.46,cz,3.81,.055,3.46,0x68d9d8,.2);
 const tank=group();tank.position.set(cx,0,cz);
 for(const side of [-1,1]){
   for(const front of [-1,1]){
     const x=side*1.87,z=front*1.67;
     pipe(tank,[[x,.51,z],[x,1.8,z],[x,3.05,z]],.046,0xdafcff);
   }
   rim(tank,0,3.04,side*1.66,3.92,.09,.12,white);
   rim(tank,side*1.87,3.04,0,.12,.09,3.35,white);
   for(const [w,x,z,r] of [[3.74,0,side*1.67,0],[3.34,side*1.87,0,pi/2]]){
     const pane=mesh(tank,new T.PlaneGeometry(w,2.26),material(0x00a6d6,side===1?.26:.73),x,1.64,z);
     pane.material.side=T.DoubleSide;pane.rotation.y=r;pane.renderOrder=1;
   }
 }
 const surface=water(cx,top,cz,3.74,3.34,true);
 for(let i=0;i<4;i++)model('grass',cx+(i<2?-1.43:1.38),.52,1.05-i%2*1.9,.66,.81*i);
 const fish=model('fish',cx,1.1,.9,.92,0);
 const flag=model('buoy-flag',cx-1.16,top,1.16,.61,pi/2);
 const levels={float:top,stay:1.61,sink:.61};
 const halo=mesh(scene,new T.TorusGeometry(.74,.035,8,44),new T.MeshBasicMaterial({color:0xffdd50}),0,0,0);halo.rotation.x=pi/2;
 const burst=new T.InstancedMesh(new T.OctahedronGeometry(.105),new T.MeshBasicMaterial({color:0xffdf58}),18);scene.add(burst);
 const iceSheet=rim(scene,cx,top+.005,cz,3.65,.075,3.25,material(0xc2f3ff,.72),.35);
 iceSheet.renderOrder=4;iceSheet.castShadow=false;
 let state,q,active,from=V(),dest=V(),key='',at=0,celebrate=-1e5,prev=0,lost=false;
 let yaw=.23,pitch=.63,zoom=1,focus=0,mode=0,paused=false;
 let peak=0,triangles=0,calls=0,first=0;
 function cameraPose(){
   const aspect=box.clientWidth/Math.max(1,box.clientHeight);
   const distance=Math.max(14.95,23.75/aspect)/zoom*(1-.33*focus);
   const target=V(-1.83*focus,.83+.48*focus,.1);
   camera.position.copy(target).addScaledVector(V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)),distance);
   camera.lookAt(target);camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function resize(){renderer.setSize(box.clientWidth,box.clientHeight,false);cameraPose();relayout();}
 function project(x,y,z){const p=V(x,y,z).project(camera);return [(1+p.x)*box.clientWidth/2,(1-p.y)*box.clientHeight/2];}
 function update(s){
   state=s;q=window.GAME_RULES.task(s);
   const nextKey=q.id+s.step;
   if(key!==nextKey){
     const changed=active!==items[q.obj];
     if(active&&changed)active.position.copy(slots[active.name]);
     active=items[q.obj];active.name=q.obj;
     from.copy(active.position);at=performance.now();key=nextKey;
     dest.copy(slots[q.obj]);
     if(s.step==='immerse')dest.set(-3.56,1.55,-.22);
     if(s.step==='read')dest.set(-.51,1.02,-.29);
     if(['divide','compare','relate','flag'].includes(s.step))dest.set(cx,3.28,cz);
     if(s.step==='observe'){
       const h=active.userData.height;
       dest.set(cx,q.result==='float'?top-h*q.d:q.result==='sink'?.54:1.62-h/2,cz);
     }
     mode=Number(['immerse','read'].includes(s.step));
     if(s.step==='observe'&&!s.err)celebrate=at+850;
     else celebrate=-1e5;
   }
   flag.visible=!!s.flag;flag.position.y=(levels[s.flag]||top)-.16;
   hi.visible=s.step==='weigh';hi.position.x=slots[q.obj].x;
   weight.visible=s.step!=='weigh';weight.scale.setScalar(.73+q.m/370);
   ticks.material.color.set(s.err==='E_READ'?0xe33311:navy);
   halo.visible=!!s.err;
   const place=s.err==='E_READ' || s.err==='E_SIZE_ONLY'?[.76,.18+q.v/160*1.48,-.29]:
      s.err==='E_MASS_ONLY'||s.err==='E_DIVIDE_ORDER'?[-2.69,1.56,-.22]:[cx,dest.y+.05,cz];
   halo.position.set(...place);halo.scale.setScalar(place[0]===.76?.55:1.05);
   iceSheet.visible=q.id==='SF-06'&&s.step==='observe';
 }
 const pointers=new Map();let hand=null,origin,drag=false,startDist=0,z0=1;
 function gap(){const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y);}
 const coords=e=>({x:e.clientX-canvas.getBoundingClientRect().left,y:e.clientY-canvas.getBoundingClientRect().top});
 canvas.onpointerdown=e=>{
   if(!active)return;
   canvas.setPointerCapture(e.pointerId);const p=coords(e);pointers.set(e.pointerId,p);origin=p;
   if(pointers.size===2){startDist=gap();z0=zoom;drag=false;hand=null;return;}
   const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(p.x/box.clientWidth*2-1,1-p.y/box.clientHeight*2),camera);
   drag=['weigh','immerse','flag'].includes(state.step)&&ray.intersectObject(active,true).length>0;
 };
 canvas.onpointermove=e=>{
   if(!pointers.has(e.pointerId))return;
   const old=pointers.get(e.pointerId),p=coords(e);pointers.set(e.pointerId,p);
   if(pointers.size===2){zoom=T.MathUtils.clamp(z0*gap()/Math.max(1,startDist),.8,1.55);}
   else if(drag){
     // Unproject at the current specimen depth, so the object stays under the finger.
     const z=dest.clone().project(camera).z;
     hand=V(p.x/box.clientWidth*2-1,1-p.y/box.clientHeight*2,z).unproject(camera);
     if(state.step!=='flag')return;
     const near=Object.keys(levels).sort((a,b)=>Math.abs(project(cx,levels[a],cz)[1]-p.y)-Math.abs(project(cx,levels[b],cz)[1]-p.y))[0];
     if(state.flag!==near)act('flag-'+near);
   }else if(!drag){yaw=T.MathUtils.clamp(yaw-(p.x-old.x)*.005,-.6,.75);pitch=T.MathUtils.clamp(pitch+(p.y-old.y)*.003,.38,1);}
   cameraPose();relayout();
 };
 canvas.onpointerup=e=>{
   if(drag&&pointers.size===1&&['weigh','immerse'].includes(state.step)){
     const p=coords(e),[x,y]=state.step==='weigh'?project(-3.56,1.55,-.22):project(-.51,2,-.29);
     if(Math.hypot(p.x-origin.x,p.y-origin.y)<15||Math.hypot(p.x-x,p.y-y)<105)act(state.step);
   }
   pointers.delete(e.pointerId);drag=false;hand=null;
 };
 canvas.onpointercancel=e=>{pointers.delete(e.pointerId);drag=false;hand=null;};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;fail();});
 function loop(now){
   if(lost)return;
   requestAnimationFrame(loop);
   if(!state||paused||document.hidden)return;
   const still=reduce.matches,dt=Math.min(.06,(now-prev)/1000);prev=now;
   const t=still?0:now/1000,a=still?1:Math.min(1,Math.max(0,(now-at)/850)),s=a*a*(3-2*a);
   const h=active.userData.height;
   focus=still||a===1?mode:T.MathUtils.lerp(focus,mode,Math.min(1,dt*6));
   cameraPose();relayout();
   ocean.value=surface.value=t;
   boat.position.y=-.65+.066*Math.sin(t);boat.rotation.z=.04*Math.sin(t);
   fish.position.x=cx+Math.sin(t*.8);fish.rotation.y=Math.cos(t*.8)<0?pi:0;
   active.position.lerpVectors(from,dest,s);
   if(state.step==='observe'){
     if(q.result==='float')active.position.y+=Math.sin(a*pi)*(-.61)+.035*Math.sin(t*2);
     if(q.result==='stay')active.position.y=dest.y+(from.y-dest.y)*(1-s);
   }else active.position.y+=Math.sin(pi*a)*1.36;
   if(['divide','compare','relate','flag'].includes(state.step))active.position.y+=Math.sin(t*2.1)*.055;
   if(hand&&drag)active.position.copy(hand).y-=h/2;
   fluid.scale.y=['weigh','immerse'].includes(state.step)?.001:q.v/160*(state.step==='read'?Math.max(.001,(a-.55)/.45):1);
   clamp.visible=state.step==='read'&&a>.65;
   stream.visible=state.step==='read'&&a>.55&&a<1;
   beam.rotation.z=state.step==='immerse'?.19*Math.sin(a*pi*2)*(1-a):0;
   pans.forEach(p=>p.rotation.z=-beam.rotation.z);
   const k=(now-celebrate)/3100;
   if(!still)mixer.update(dt);else mixer.update(0);
   guide.position.y=still?0:k>0&&k<1?.46*Math.abs(Math.sin(k*2*pi))*(1-k):0;
   burst.visible=!still&&k>0&&k<1;
   if(burst.visible){
     for(let i=0;i<18;i++){
       const b=i*2.4,r=.5+k*1.52;
       burst.setMatrixAt(i,new T.Matrix4().makeScale(1-k,1.8*(1-k),1-k).setPosition(cx+r*Math.cos(b),2.84+Math.sin(pi*k)*(1.1+i%4*.3),cz+r*Math.sin(b)));
     }burst.instanceMatrix.needsUpdate=true;
   }
   if(state.err)halo.rotation.z=t;
   // Sway and nod without moving the measuring tool or the student's chosen height.
   guide.rotation.y=.54+(state.step==='flag'?.35:0)+.045*Math.sin(1.65*t);
   renderer.info.reset();renderer.render(scene,camera);
   calls=renderer.info.render.calls;peak=Math.max(peak,calls);triangles=Math.max(triangles,renderer.info.render.triangles);
   if(!first)first=Math.round(performance.now());
 }
 box.prepend(canvas);resize();requestAnimationFrame(loop);
 return {update,resize,project,specimen(){const center=new T.Box3().setFromObject(active).getCenter(V());return project(center.x,center.y,center.z);},stop:v=>paused=v,center(){yaw=.23;pitch=.63;zoom=1;mode=0;focus=0;cameraPose();relayout();},
  stats:()=>({calls,peak,triangles,firstFrameMs:first,yaw,zoom,pitch,models:Object.keys(library).length}),dispose(){lost=true;renderer.dispose();canvas.remove();}};
}
