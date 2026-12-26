// Kargo seferi: rotanın tamamı önce planlanır, sonra gemi uçar. Saf kurallar: DOM yok.
(() => {
 'use strict';
 const P=window.ORBIT_DATA.planets,HOME=2,ALL=[0,1,2,3,4,5,6,7];
 // Harita ölçüsü (mantıksal): Güneş ortada, sekiz elips yörünge. Ekranda tek ölçekle çizilir: görünen uzaklık yakıtla orantılıdır.
 const MAP={w:1000,h:500,cx:500,cy:250,rx:k=>96+56*k,ry:k=>52+27*k,size:[26,39,42,32,78,64,54,50]};
 const at=(angles,i)=>{const a=angles[i]*Math.PI/180;return {x:MAP.cx+MAP.rx(i)*Math.cos(a),y:MAP.cy+MAP.ry(i)*Math.sin(a)};};
 const leg=(angles,a,b)=>{const p=at(angles,a),q=at(angles,b);return Math.round(Math.hypot(p.x-q.x,p.y-q.y)/10);};
 const rocky=i=>i!==HOME&&P[i].surface==='Karasal',moon=i=>i!==HOME&&P[i].moon==='Uydulu';
 // Sandığın ihtiyacı → uyan gezegenler. Kaynak tablosu: design/BUYUTME_PLANI.md (NASA gezegen sayfaları).
 const RULES={
   solid:rocky,gas:i=>P[i].surface==='Gazsal',moon,nomoon:i=>i!==HOME&&P[i].moon!=='Uydulu',
   ring:i=>P[i].ring==='Halkalı',icering:i=>i===5,sunniest:i=>i===0,hottest:i=>i===1,farthest:i=>i===7,
   biggest:i=>i===4,second:i=>i===5,smallest:i=>i===0,beltnext:i=>i===4,observer:i=>rocky(i)&&moon(i)};
 const need=c=>c.pick?2:1;
 const count=(legs,c)=>legs.filter(l=>l.c===c).length;
 const complete=(V,legs)=>V.crates.every((c,k)=>count(legs,k)===need(c));
 // Planın görünen yanı: her ayağın yakıtı ve sonrasında kalan. Doğru olup olmadığı söylenmez.
 function view(q,v,legs){
   const V=q.variants[v];let from=HOME,left=V.budget;const seen=[];
   const out=legs.map(l=>{const pick=!!V.crates[l.c].pick&&!seen.includes(l.c);seen.push(l.c);const cost=leg(V.angles,from,l.p),r={...l,from,cost,after:left-cost,pick};from=l.p;left-=cost;return r;});
   if(q.twist==='return'&&legs.length){const cost=leg(V.angles,from,HOME);out.push({back:true,p:HOME,from,cost,after:left-cost});}
   return out;
 }
 // Uçuş: plan baştan sona oynanır; ilk aksayan yerde durur.
 // Bilim ve kurallar yakıttan önce denetlenir: yanlış gezegen her zaman kendi nedenini söyler. Yakıt yalnız doğru planda biter.
 function fly(q,v,legs){
   const free=run(q,v,legs,1e9),V=q.variants[v];
   if(!free.fail)return run(q,v,legs,V.budget);
   let fuel=V.budget;const events=free.events.map(e=>{const x={...e,left:Math.max(0,fuel)};fuel-=e.cost;return x;});
   return {...free,events,fail:events.at(-1),fuel:Math.max(0,fuel)};
 }
 function run(q,v,legs,budget){
   const V=q.variants[v],events=[],picked=[],done={};let at_=HOME,fuel=budget,cross=0;
   for(const {c,p} of legs){
     const crate=V.crates[c],cost=leg(V.angles,at_,p),base={c,p,from:at_,cost,left:fuel};
     const stop=(k,extra={})=>({events:[...events,{k,...base,...extra}],fail:{k,...base,...extra},fuel,done,solved:false});
     if(cost>fuel)return stop('fuel');
     const crossing=(at_<4)!==(p<4);
     if(q.twist==='permit'&&crossing&&cross)return stop('permit');
     if(q.twist==='melt'&&p<HOME&&V.crates.some((x,i)=>x.ice&&done[i]===undefined)){fuel-=cost;return stop('melt');}
     fuel-=cost;at_=p;cross+=crossing?1:0;
     if(crate.pick&&!picked.includes(c)){
       if(!RULES[crate.pick](p))return stop('bad',{rule:crate.pick,pick:true});
       picked.push(c);events.push({k:'picked',...base});continue;
     }
     if(Object.values(done).includes(p))return stop('pad');
     const rule=crate.rules.find(r=>!RULES[r](p));
     if(rule)return stop('bad',{rule});
     done[c]=p;events.push({k:'landed',...base});
   }
   const solved=V.crates.every((_,i)=>done[i]!==undefined);
   if(solved&&q.twist==='return'){
     const cost=leg(V.angles,at_,HOME),base={p:HOME,from:at_,cost,left:fuel};
     if(cost>fuel){const f={k:'home',...base};return {events:[...events,f],fail:f,fuel,done,solved:false};}
     fuel-=cost;events.push({k:'home',...base,ok:true});
   }
   return {events,fail:null,fuel,done,solved};
 }
 // Sahne: bir uçuş olayında ne gösterilir. Saf veri; çizim board.js’te, sınaması birim testinde.
 const FATE={solid:'sink',gas:'crash',moon:'drift',nomoon:'glare',ring:'drift',icering:'nosample',sunniest:'dim',hottest:'cool',farthest:'near',biggest:'size',second:'size',smallest:'size',beltnext:'near',observer:'drift'};
 const WHEELED=['rover','sampler'];
 // Halkalar: eğiklik view3d.js’teki gezegen eğiklikleriyle aynı; kalınlık Satürn’de belirgin, ötekilerde ince.
 const RINGS={4:{tilt:3,width:.4,color:'#d8c6a8aa'},5:{tilt:27,width:4,color:'#e5c98fdd'},6:{tilt:98,width:.9,color:'#cfe4ffcc'},7:{tilt:28,width:.4,color:'#cfe4ff99'}};
 // Yanlış gezegenin nedeni: yalnız o gezegenin verisinden tek cümle; aranan gezegenin adı geçmez.
 function why(rule,p){
   const g=P[p],vars={n:g.distance,rank:9-g.size};
   const key=rule==='icering'?(g.ring==='Halkalı'?'icering-faint':'icering-none'):rule==='hottest'&&p===0?'hottest-first':rule==='beltnext'?(p<4?'beltnext-in':'beltnext-out'):rule==='observer'?(g.moon==='Uydulu'?'observer-gas':'observer-nomoon'):rule;
   return {key:'why-'+key,vars};
 }
 function scene(q,v,e){
   const V=q.variants[v];let c=e.c??null,fate;
   if(e.k==='home')fate=e.ok?'return':'homefail';
   else if(e.k==='landed')fate=V.crates[c].pick?'delivered':'ok';
   else if(e.k==='picked')fate='sample';
   else if(e.k==='bad')fate=e.pick?'nosample':FATE[e.rule];
   else fate=e.k;
   // Eriyen, o sırada indirilen sandık değil, gemideki buzdur.
   if(fate==='melt')c=V.crates.findIndex(x=>x.ice);
   const crate=c===null?null:V.crates[c],art=['fuel','permit','return','homefail'].includes(fate)?'ship':crate.art;
   const where=fate==='fuel'||fate==='permit'?null:e.p,gas=where!==null&&P[where].surface==='Gazsal';
   let place='space';
   if(['ok','delivered','sample'].includes(fate))
     place=crate.art==='diver'?'dive':crate.art==='ringprobe'||fate==='sample'&&crate.pick==='icering'?'ring':fate==='ok'&&crate.rules.join()==='moon'?'moon':gas?'orbit':'ground';
   else if(['dim','cool','glare','melt','size','near'].includes(fate))place=gas?'orbit':'ground';
   const reason=e.k==='bad'?why(e.rule,e.p):null;
   return {fate,art,where,gas,place,ring:where===null?null:RINGS[where]??null,title:'fx-'+fate,say:reason?'say-bad':'say-'+fate,why:reason?.key??null,
     vars:{p:e.p,c:crate?crate.title:'',cost:e.cost,left:e.left,...reason?.vars}};
 }
 // En az yakıtlı tam plan (yakıt yetmese de yapı doğruysa bulunur). Yoksa null.
 const cache=new Map();
 function best(q,v){
   const key=q.id+':'+v+':'+JSON.stringify(q.variants[v]);if(cache.has(key))return cache.get(key);
   const V=q.variants[v],free={...q,variants:{[v]:{...V,budget:1e9}}};let out=null;
   (function walk(legs){
     if(complete(V,legs)){const r=fly(free,v,legs);if(r.solved){const cost=1e9-r.fuel;if(!out||cost<out.cost)out={cost,plan:legs.slice()};}return;}
     V.crates.forEach((c,k)=>{if(count(legs,k)===need(c))return;for(const p of ALL){
       if(p===HOME||p===(legs.length?legs.at(-1).p:HOME))continue;
       const next=[...legs,{c:k,p}],r=fly(free,v,next);if(!r.fail)walk(next);}});
   })([]);
   cache.set(key,out);return out;
 }
 function load(m,v){Object.assign(m,{v,legs:[],warned:false,sel:null,fail:null,events:null,solved:false,fuel:null});}
 function start(q,m){load(m,0);return m;}
 const end=m=>m.legs.length?m.legs.at(-1).p:HOME;
 function actions(q,m){
   if(m.solved)return ['next'];
   if(m.fail)return ['retry'];
   const V=q.variants[m.v],out=V.crates.map((_,c)=>'crate-'+c);
   if(m.sel!==null)out.push(...ALL.filter(p=>p!==HOME&&p!==end(m)).map(p=>'body-'+p));
   if(m.legs.length)out.push('undo');
   if(complete(V,m.legs))out.push('depart');
   return out;
 }
 // Dönen değer: uçulan bir sefer varsa {code,response}, yoksa null (plan kurmak denetlenmez).
 function apply(q,m,k){
   const n=+k.slice(k.indexOf('-')+1),V=q.variants[m.v];
   if(k!=='depart')m.warned=false;
   // Yakıt yetmeyen planda ilk dokunuş yalnız uyarır; yanlış sayılmaz.
   else if(!m.warned&&!run(q,m.v,m.legs,1e9).fail&&view(q,m.v,m.legs).some(l=>l.after<0)){m.warned=true;m.sel=null;m.msg={k:'c-short',bad:true};return null;}
   if(k==='retry'){load(m,(m.v+1)%q.variants.length);m.msg={k:'c-again'};return null;}
   if(k==='undo'){m.legs.pop();m.sel=null;m.msg=null;return null;}
   if(k.startsWith('crate-')){
     if(m.sel===n)m.sel=null;
     else{if(count(m.legs,n)===need(V.crates[n]))m.legs=m.legs.filter(l=>l.c!==n);m.sel=n;}
     m.msg=null;return null;
   }
   if(k.startsWith('body-')){
     m.legs.push({c:m.sel,p:n});
     if(count(m.legs,m.sel)===need(V.crates[m.sel]))m.sel=null;
     m.msg=null;return null;
   }
   const r=fly(q,m.v,m.legs),response=m.legs.map(l=>l.c+':'+l.p).join(',');
   m.sel=null;m.events=r.events;m.fuel=r.fuel;
   if(!r.solved){
     m.fail=r.fail;m.wrong++;m.msg={k:'c-fail',bad:true};
     return {code:r.fail.k==='bad'?'E_ROUTE':'E_PLAN',stepId:'cargo',response};
   }
   m.solved=true;m.msg={k:'c-done'};return {code:null,stepId:'cargo',response};
 }
 function expected(q,m){
   if(m.solved)return 'next';
   const plan=!m.fail&&best(q,m.v);
   if(!plan)return 'retry';
   const prefix=m.legs.every((l,i)=>plan.plan[i]&&plan.plan[i].c===l.c&&plan.plan[i].p===l.p);
   if(!prefix)return 'undo';
   const next=plan.plan[m.legs.length];
   if(!next)return 'depart';
   return m.sel===next.c?'body-'+next.p:'crate-'+next.c;
 }
 window.ORBIT_ROUTE={HOME,MAP,RULES,at,leg,need,count,complete,view,fly,why,scene,WHEELED,RINGS,best,start,actions,apply,expected};
})();
