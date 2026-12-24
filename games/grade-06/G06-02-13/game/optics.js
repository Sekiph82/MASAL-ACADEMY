// Aynalar Sarayı ışın motoru. Bütün çizimler, sayılar ve isabetler buradaki tek hesaptan gelir.
// Düzlem: x doğu, z güney (kameraya doğru). Yönler güneyden doğuya derece: 0 = kameraya, +90 = sağa.
(() => {
 'use strict';
 const rad=Math.PI/180;
 const dir=a=>[Math.sin(a*rad),Math.cos(a*rad)];
 const go=(p,a,d)=>{const v=dir(a);return [p[0]+v[0]*d,p[1]+v[1]*d];};
 const wrap=a=>{a=((a+180)%360+360)%360-180;return a===-180?180:a;};
 const bearing=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1])/rad;
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 const HALF=.95,WALL={c:[0,1.6],r:7.2};
 // Yansıma kanunu, vektörle: r = d - 2(d·n)n. Yalnız d·n < 0 iken (ışın camın önünden gelirken) geçerli.
 const bounce=(d,n)=>{const k=2*dot(d,n);return [d[0]-k*n[0],d[1]-k*n[1]];};
 // Aynı kanunun açı biçimi: kaynağın yönü ile yansıyan ışının yönü normalin iki yanında eşit açıda.
 const reflect=(source,normal)=>wrap(2*normal-source);
 function circle(p,d,c,r){
  const w=[p[0]-c[0],p[1]-c[1]],b=dot(w,d),q=b*b-(dot(w,w)-r*r);
  if(q<0)return null;
  const t=-b-Math.sqrt(q);return t>1e-6?t:null;
 }
 // scene: {lamp:[x,z], aim:derece, mirrors:[{i,at,nu}], pillars:[[x,z,r]], gem:[x,z]|null, gemR}
 function trace(scene,max=8){
  let p=scene.lamp.slice(),d=dir(scene.aim),end='wall',from=null;
  const points=[p],hits=[];
  for(let n=0;n<=max;n++){
   let best={t:Infinity};
   const put=(t,o)=>{if(t!=null&&t>1e-6&&t<best.t)best={t,...o};};
   for(const m of scene.mirrors){
    if(m===from)continue;
    const nv=dir(m.nu),k=dot(d,nv);if(Math.abs(k)<1e-9)continue;
    const t=dot([m.at[0]-p[0],m.at[1]-p[1]],nv)/k,x=[p[0]+d[0]*t,p[1]+d[1]*t];
    if(Math.hypot(x[0]-m.at[0],x[1]-m.at[1])<=HALF)put(t,{kind:k<0?'mirror':'back',m,nv});
   }
   for(const c of scene.pillars||[])put(circle(p,d,c,c[2]||.42),{kind:'pillar'});
   if(scene.gem)put(circle(p,d,scene.gem,scene.gemR||.5),{kind:'gem'});
   if(n)put(circle(p,d,scene.lamp,.5),{kind:'lamp'});
   const w=[p[0]-WALL.c[0],p[1]-WALL.c[1]],b=dot(w,d);
   put(-b+Math.sqrt(Math.max(0,b*b-dot(w,w)+WALL.r**2)),{kind:'wall'});
   // Elmasta ışın yüzeyde değil, merkeze en yakın noktada biter.
   const t=best.kind==='gem'?best.t+(scene.gemR||.5)*.8:best.t;
   p=[p[0]+d[0]*t,p[1]+d[1]*t];points.push(p);end=best.kind;
   if(end!=='mirror'||n===max)break;
   const out=bounce(d,best.nv),deg=v=>Math.acos(Math.max(-1,Math.min(1,v)))/rad;
   hits.push({i:best.m.i,at:p,nu:best.m.nu,facing:dot(d,best.nv),
    from:Math.atan2(-d[0],-d[1])/rad,to:Math.atan2(out[0],out[1])/rad,incoming:deg(-dot(d,best.nv)),outgoing:deg(dot(out,best.nv))});
   d=out;from=best.m;
  }
  return {points,hits,end};
 }
 window.PALACE_OPTICS={dir,go,wrap,bearing,bounce,reflect,trace,HALF,WALL};
})();
