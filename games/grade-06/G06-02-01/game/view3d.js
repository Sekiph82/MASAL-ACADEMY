import * as T from 'three';
import {GLTFLoader} from './assets/three/addons/loaders/GLTFLoader.js';

const R=window.GAME_RULES,P=R.planets,tau=Math.PI*2;
const V=(...a)=>new T.Vector3(...a),up=V(0,1,0);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>t*t*(3-2*t);
const sizes=[.67,.87,.93,.76,1.32,1.02,.97,.93];

export async function create(box,reduced,layout,fail){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.08,180);
 const loader=new GLTFLoader(),lib={},canvas=renderer.domElement;
 const names=['sun','dock','kivilcim','probe','character-female-c',...P.map(p=>p.model)];
 try{
   const packed=navigator.serviceWorker?.controller?(await import('./assets/models.js')).default:null;
   await Promise.all(names.map(async n=>lib[n]=packed?await loader.parseAsync(Uint8Array.from(atob(packed[n]),c=>c.charCodeAt(0)).buffer,''):await loader.loadAsync('assets/models/'+n+'.glb')));
 }
 catch(e){renderer.dispose();throw e;}
 canvas.id='space';canvas.setAttribute('aria-hidden','true');box.prepend(canvas);
 scene.add(new T.HemisphereLight(0xfff7f1,0x8981ff,1.32));
 function light(c,n,...xyz){const l=new T.DirectionalLight(c,n);l.position.set(...xyz);scene.add(l);}
 light(0xffeed6,2.7,-8,7,3);light(0x76dfff,1.9,3,1,-5);
 const c=document.createElement('canvas');c.width=c.height=128;
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 for(const [p,a] of [[0,1],[.26,.69],[.5,.24],[.73,.08],[1,0]])g.addColorStop(p,'rgba(255,255,255,'+a+')');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);const tex=new T.CanvasTexture(c);
 function glow(color,size,opacity){
   const m=new T.SpriteMaterial({map:tex,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
   const o=new T.Sprite(m);o.scale.setScalar(size);scene.add(o);return o;
 }
 function model(n,k){const o=lib[n].scene.clone();o.scale.setScalar(k);scene.add(o);return o;}
 const sun=model('sun',1.57),corona=glow(0xff7518,10,1),flare=glow(0xffdd43,5,.9);
 sun.traverse(o=>{if(o.isMesh)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});});
 const bodies=P.map((p,i)=>{
   const o=model(p.model,sizes[i]);o.rotation.z=-.16;
   const halo=glow([0xbaa8ff,0xffb347,0x409fff,0xff6622,0xff9966,0xffd98a,0x63ffff,0x336bff][i],sizes[i]*4,.52);
   return {o,halo};
 });
 const dock=model('dock',.57),ship=model('kivilcim',.56),probe=model('probe',.24),jet=glow(0x46edff,2,.67);
 const relays=P.map(()=>model('probe',.11)),char=lib['character-female-c'],ada=char.scene;
 const actorHeight=new T.Box3().setFromObject(ada).getSize(V()).y/ada.scale.x;scene.add(ada);
 const mixer=new T.AnimationMixer(ada);
 function gesture(name){mixer.stopAllAction();mixer.clipAction(char.animations.find(a=>a.name===name)).reset().play();}
 gesture('idle');
 let rand=318;
 const random=()=>((rand=Math.imul(1664525,rand)+1013904223>>>0)/4294967296);
 for(const [count,size,opacity] of [[4800,.21,.87],[680,.38,.97]]){
   const a=[];
   for(let i=0;i<count;i++)a.push((random()-.5)*104,-12-random()*26,(random()-.69)*100);
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
   scene.add(new T.Points(geo,new T.PointsMaterial({size,color:0xcaeaff,map:tex,transparent:true,opacity,depthWrite:false})));
 }
 function line(color,n=80,opacity=1,dash=false){
   const geo=new T.BufferGeometry(),a=new T.Float32BufferAttribute(new Float32Array((n+1)*3),3);geo.setAttribute('position',a);
   const m={color,transparent:true,opacity,depthWrite:false};
   const l=new T.Line(geo,dash?new T.LineDashedMaterial({...m,dashSize:.16,gapSize:.12}):new T.LineBasicMaterial(m));
   l.frustumCulled=false;scene.add(l);
   return {l,draw(fn){for(let i=0;i<=n;i++){const p=fn(i/n);a.setXYZ(i,p.x,p.y,p.z);}a.needsUpdate=true;if(dash)l.computeLineDistances();}};
 }
 const tracks=P.map(()=>line(0x88ceff,200,.53)),marks=P.map(()=>line(0x59ffed,64));
 const forecast=line(0xffac57,80,1,true),link=line(0x55fff1),ripple=line(0x7dffff);
 const stands=[0,1,2].map(()=>model('dock',.45));
 const moons=[0,1,2].map(()=>model('mercury',.175));
 // Render the belt as a single instanced draw of small, uneven rocky fragments.
 let rock;bodies[0].o.traverse(o=>{if(o.isMesh)rock=o;});
 const belt=new T.InstancedMesh(rock.geometry,rock.material,37);
 belt.frustumCulled=false;scene.add(belt);
 const sparks=Array.from({length:30},(_,i)=>glow(i%3?0x5fffff:0xffb74d,.43,1));
 let w,h,s,yaw=0,zoom=1,tilt=38,raf,paused=false,last=0,time=0,epoch=0,start=0,shipStart=V(),destination=null;
 let home,station,scale=1,arcs=[],from={},flight=false,flash=0,active=false;
 const project=v=>{const p=v.clone().project(cam);return [(p.x+1)*w/2,(1-p.y)*h/2];};
 function place(x,y){
   const dir=V(x*2-1,1-y*2,.5).unproject(cam).sub(cam.position).normalize();
   return cam.position.clone().addScaledVector(dir,-cam.position.y/dir.y);
 }
 function pose(reset=false){
   const pitch=(reset?38:tilt)*Math.PI/180,a=reset?0:yaw,d=18/(reset?1:zoom);
   cam.position.set(d*Math.sin(a)*Math.cos(pitch),d*Math.sin(pitch),d*Math.cos(a)*Math.cos(pitch));
   cam.lookAt(0,0,0);cam.updateMatrixWorld();
 }
 function position(){
   pose(true);scale=Math.min(1.23,w/h/1.49);
   station=place(.145,.819);home=place(.35,.738);
   dock.scale.setScalar(.52*scale);ada.scale.setScalar(1.55*scale/actorHeight);
   sun.position.copy(place(.068,.355));sun.scale.setScalar(1.54*scale);
   dock.position.copy(station);ada.position.copy(station);ada.position.y+=.19;ada.rotation.y=.42;
   const museum=s&&!s.done&&R.task(s).metric==='size';
   sun.visible=corona.visible=flare.visible=!museum;
   const slots=museum?[[.32,.32],[.544,.415],[.8,.32]]:[[.317,.286],[.55,.523],[.806,.3]];
   const spots=slots.map(([x,y])=>place(x,y));
   arcs=spots.map(v=>v.sub(sun.position));
   if(s?.done){
     sun.position.copy(place(.572,.45));sun.scale.setScalar(.63);home=place(.28,.857);
     arcs=P.map((p,i)=>V(1.38+i*.642,0,0).applyAxisAngle(up,i*2.32));
   }
   corona.position.copy(sun.position);flare.position.copy(sun.position);
   belt.visible=!!s&&(s.li===0||s.done);
   if(belt.visible){
     const m=new T.Object3D(),rr=s.done?3.63:(arcs[1].length()+arcs[2].length())/2;
     for(let i=0;i<37;i++){
       const a=s.done?i*tau/37:(i-18)*.031;
       m.position.copy(sun.position).add(V(rr+.2*Math.cos(i*1.7),.1*Math.sin(i*3),0).applyAxisAngle(up,a));
       const k=.029+.052*(i%5)/4;m.scale.set(k*1.4,k,k*.82);m.rotation.z=i;m.updateMatrix();belt.setMatrixAt(i,m.matrix);
     }belt.instanceMatrix.needsUpdate=true;
   }
   tracks.forEach((t,i)=>{
     t.l.visible=!museum&&i<arcs.length;
     if(t.l.visible)t.draw(u=>arcs[i].clone().applyAxisAngle(up,u*tau).add(sun.position));
   });
   pose();
 }
 function resize(){
   w=box.clientWidth;h=box.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.45));renderer.setSize(w,h,false);
   cam.aspect=w/h;cam.updateProjectionMatrix();position();if(!s)ship.position.copy(home);
 }
 function center(){yaw=0;zoom=1;tilt=38;pose();}
 function rotate(x,y){yaw=clamp(yaw-x*.003,-.19,.19);tilt=clamp(tilt+y*.07,33,44);pose();}
 function magnify(f){zoom=clamp(zoom*f,.9,1.1);pose();}
 function update(state,k){
   const q=R.task(state),swap=s&&s.order.join()!==state.order.join();
   const fresh=!s||R.task(s).id!==q.id||!k||state.done!==s.done;
   if(fresh){epoch=time;center();destination=null;from={};}
   if(swap&&!fresh)from=Object.fromEntries(s.order.map(i=>[i,bodies[i].o.position.clone()]));
   s=JSON.parse(JSON.stringify(state));
   if(fresh){resize();ship.position.copy(home);}
   if(k==='launch'||k?.startsWith('body-')||fresh||k==='confirm'){
     start=time;shipStart=ship.position.clone();flight=k==='launch';
     if(k?.startsWith('body-'))destination=+k.slice(5);
     if(flight)destination=s.li===0?3:(q.group?s.route.at(-1):s.order[1]);
     if(k==='confirm'||s.done||q.metric==='size')destination=null;
     if(!swap)from={};
   }
   if(k==='confirm'||k==='launch'||fresh){
     gesture(s.step==='linked'||s.done?'emote-yes':s.err?'emote-no':k==='launch'?'interact-right':'idle');
     flash=time;active=k==='confirm'||k==='launch';
   }
 }
 const point=i=>bodies[i].o.position;
 function curve(c,ids,offset){
   const pts=ids.map(i=>point(i).clone().add(V(0,offset,0)));
   if(pts.length<2)pts.unshift(home);
   const path=new T.CatmullRomCurve3(pts);c.draw(t=>path.getPoint(t));
 }
 function frame(now){
   raf=requestAnimationFrame(frame);
   if(!s||paused||!w||!h||R.exam(s)&&!s.done)return;
   const dt=Math.min(.1,(now-last)/1000);last=now;
   const still=reduced.matches;
   if(!still){time+=dt;mixer.update(dt);}
   const t=still?1:clamp((time-start)/(flight?1.22:.48),0,1);
   const q=R.task(s),ids=s.done?P.map((_,i)=>i):s.order;
   const passed=s.step==='linked'||s.done,scanned=!!s.prediction;
   const live=s.step==='wire'?s.pair:q.group?s.route:ids;
   const museum=q.metric==='size'&&!s.done;
   stands.forEach(o=>o.visible=false);moons.forEach(o=>o.visible=false);
   const labels=[];
   sun.rotation.y=time*.067;flare.material.opacity=.8+.1*Math.sin(time*2.1);
   bodies.forEach(({o,halo},i)=>{
     const slot=ids.indexOf(i);o.visible=halo.visible=marks[i].l.visible=slot>=0;
     if(slot<0)return;
     const radius=s.done?.225+sizes[i]*.16:sizes[i]*scale;
     o.scale.setScalar(radius);
     const a=still||museum?0:s.done?(time-epoch)*.24/(1+slot*.25):.12*(1-Math.exp(-(time-epoch)*.09))/(slot+1);
     const pos=arcs[slot].clone().applyAxisAngle(up,a).add(sun.position);
     o.position.copy(pos);
     if(museum){const stand=stands[slot];stand.visible=true;stand.position.copy(pos);stand.position.y-=radius+.22;stand.scale.setScalar(.49*scale);}
     if(!s.done&&scanned&&s.sensor==='moon'&&i>=2){
       const moon=moons[slot];moon.visible=true;moon.position.copy(pos).add(V(radius*1.55,.38,0).applyAxisAngle(up,time*.6));
     }
     if(from[i]&&t<1){o.position.lerpVectors(from[i],pos,smooth(t));o.position.y+=Math.sin(t*Math.PI)*(slot%2?1.4:-.55);}
     o.rotation.y=.12+time*.09;halo.position.copy(o.position);halo.scale.setScalar(radius*4.5);
     const mark=marks[i],sel=s.selected===i||live.includes(i);
     mark.l.visible=!s.done&&sel&&!museum;
     mark.l.material.color.set(s.err&&scanned?0xff9664:sel?passed?0x58ffb9:0x5afcf4:0x728ebb);
     mark.l.material.opacity=sel?1:.45;
     const rad=radius*(i===5?2.12:1.39);
     if(mark.l.visible)mark.draw(u=>V(rad*Math.cos(u*tau),-radius*.83,rad*Math.sin(u*tau)).add(pos));
     const [x,y]=project(pos),r=Math.abs(project(pos.clone().add(V(radius,0,0)))[0]-x);
     labels.push({i,x,y,r:museum?r*1.24:r,slot});
   });
   const aim=destination==null?home:point(destination).clone().add(V(-1.96*scale,1.6*scale,1.37*scale));
   ship.position.lerpVectors(shipStart,aim,smooth(t));ship.position.y+=Math.sin(t*Math.PI)*(flight?2.4:1)+Math.sin(time*2)*.07;
   ship.rotation.y=-1.05+Math.sin(t*Math.PI)*.45;ship.rotation.z=.18*Math.sin(time*1.5);
   ship.scale.setScalar((s.done?.31:destination==null?.51:.275)*scale);
   jet.position.copy(ship.localToWorld(V(0,0,1.6)));jet.material.opacity=t<1?.93:.38;
   probe.visible=scanned&&!s.done&&!museum;
   if(probe.visible){
     const p=point(destination??s.order[1]);
     probe.position.lerpVectors(ship.position,p.clone().add(V(1.42,1.12,.38)),flight?smooth(clamp((t-.45)*2,0,1)):1);
     probe.rotation.y=time*.65;
   }
   relays.forEach((r,i)=>{
     r.visible=i<s.network.length+(s.step==='linked'&&!R.exam(s)&&!s.network.includes(q.levelId+q.slot)?1:0);
     const a=Math.PI*1.23+i*.29;
     r.position.copy(station).add(V(1.75*scale*Math.cos(a),.64,1.13*scale*Math.sin(a)));
     r.rotation.y=.36;r.scale.setScalar(.102*scale);
   });
   forecast.l.visible=scanned&&!s.done&&!passed;
   if(forecast.l.visible)curve(forecast,q.group?s.prediction.route:s.prediction.order,.35);
   link.l.visible=!s.done&&live.length>0;
   if(link.l.visible){
     curve(link,live,.04);
     link.l.material.color.set(s.err?0xff8764:0x5dffe1);
     link.l.geometry.setDrawRange(0,s.err?36:81);
   }
   const u=still?1:clamp((time-flash)/1.9,0,1);
   ripple.l.visible=active&&u<1;
   if(ripple.l.visible){
     const focus=destination===null?home:point(destination);
     ripple.draw(k=>V(Math.sin(k*tau)*u*8,.12,Math.cos(k*tau)*u*8).add(focus));ripple.l.material.opacity=1-u;
   }
   sparks.forEach((sp,i)=>{
     sp.visible=active&&u<1;if(!sp.visible)return;
     const a=i*2.4,b=1+i%6;
     sp.position.copy(point(ids[i%3])).add(V(Math.cos(a)*b*u,u*(i%5-1),Math.sin(a)*b*u));
     sp.material.opacity=1-u;sp.material.color.set(s.err?0xff9564:i%3?0x8fffff:0xffdc77);
   });
   renderer.render(scene,cam);layout(labels,project(ship.position));
 }
 resize();canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL');});
 raf=requestAnimationFrame(frame);
 return {update,resize,rotate,magnify,center,camera:()=>cam,stop:v=>{paused=v;},
   stats:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,models:names.length,textures:renderer.info.memory.textures,pitch:tilt,zoom,yaw}),
   dispose(){cancelAnimationFrame(raf);scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});tex.dispose();renderer.dispose();canvas.remove();}};
}
