// Kargo seferi: sandıkları ihtiyacına uyan gezegene, sınırlı yakıtla ulaştırma. Saf kurallar: DOM yok.
(() => {
 'use strict';
 const P=window.ORBIT_DATA.planets,HOME=2,ALL=[0,1,2,3,4,5,6,7];
 // Harita ölçüsü (mantıksal): Güneş ortada, sekiz elips yörünge. Ekranda tek ölçekle çizilir: görünen uzaklık yakıtla orantılıdır.
 const MAP={w:1000,h:500,cx:500,cy:250,rx:k=>96+56*k,ry:k=>52+27*k,size:[26,39,42,32,78,64,54,50]};
 const at=(angles,i)=>{const a=angles[i]*Math.PI/180;return {x:MAP.cx+MAP.rx(i)*Math.cos(a),y:MAP.cy+MAP.ry(i)*Math.sin(a)};};
 const leg=(angles,a,b)=>{const p=at(angles,a),q=at(angles,b);return Math.round(Math.hypot(p.x-q.x,p.y-q.y)/10);};
 const RULES={
   solid:i=>i!==HOME&&P[i].surface==='Karasal',gas:i=>P[i].surface==='Gazsal',moon:i=>i!==HOME&&P[i].moon==='Uydulu',
   ring:i=>P[i].ring==='Halkalı',nearBelt:i=>i===4,sunniest:i=>i===0,farthest:i=>i===7,biggest:i=>i===4,smallest:i=>i===0};
 const fresh=()=>({at:HOME,done:{},picked:[],cross:0});
 // Bir uçuş: ya yeni durum ya da neden olmadığını söyleyen olay.
 function step(q,v,st,c,p){
   const angles=q.layouts[v],crate=q.crates[c],cost=leg(angles,st.at,p),base={c,p,from:st.at,cost,left:st.fuel};
   const fail=(k,extra={})=>({fail:{k,...base,...extra}});
   if(cost>st.fuel)return fail('fuel');
   const crossing=(st.at<4)!==(p<4);
   if(q.twist==='shield'&&crossing&&st.cross)return fail('shield');
   if(q.twist==='melt'&&p<HOME&&q.crates.some((x,i)=>x.ice&&st.done[i]===undefined))return fail('melt');
   const next={at:p,fuel:st.fuel-cost,done:{...st.done},picked:st.picked.slice(),cross:st.cross+(crossing?1:0)};
   if(crate.pick&&!st.picked.includes(c)){
     if(!RULES[crate.pick](p))return fail('bad',{rule:crate.pick,cost});
     next.picked.push(c);return {st:next,event:{k:'picked',...base}};
   }
   if(Object.values(st.done).includes(p))return fail('pad');
   const rule=crate.rules.find(r=>!RULES[r](p));
   if(rule)return fail('bad',{rule});
   next.done[c]=p;
   const rest=q.crates.map((_,i)=>i).filter(i=>next.done[i]===undefined);
   if(rest.length){
     // Kalan sandıklara uygun boş gezegen kalmadıysa sefer burada biter: hangi sandığın açıkta kaldığı söylenir.
     const used=Object.values(next.done);
     const fit=(i,taken)=>i===rest.length||ALL.some(x=>!taken.includes(x)&&q.crates[rest[i]].rules.every(r=>RULES[r](x))&&fit(i+1,[...taken,x]));
     if(!fit(0,used))return fail('taken',{other:rest.find(i=>!ALL.some(x=>!used.includes(x)&&q.crates[i].rules.every(r=>RULES[r](x))))??rest[0]});
     return {st:next,event:{k:'landed',...base}};
   }
   if(q.twist==='return'){
     const back=leg(angles,p,HOME);if(back>next.fuel)return fail('home',{back,left:next.fuel});
     next.fuel-=back;next.at=HOME;
   }
   return {st:next,event:{k:'landed',...base},solved:true};
 }
 // En az yakıtlı tamamlama (elde kalan yakıtla). Yoksa null.
 function best(q,v,st){
   let out=null;
   q.crates.forEach((_,c)=>{
     if(st.done[c]!==undefined)return;
     for(const p of ALL){
       if(p===HOME||p===st.at)continue;
       const r=step(q,v,st,c,p);if(r.fail)continue;
       let cost=st.fuel-r.st.fuel,plan=[[c,p]];
       if(!r.solved){const tail=best(q,v,r.st);if(!tail)continue;cost+=tail.cost;plan=plan.concat(tail.plan);}
       if(!out||cost<out.cost)out={cost,plan};
     }
   });
   return out;
 }
 const state=m=>({at:m.at,fuel:m.fuel,done:m.done,picked:m.picked,cross:m.cross});
 function load(q,m,v){Object.assign(m,fresh(),{v,fuel:q.budget[v],sel:null,fail:null,event:null});}
 function start(q,m){load(q,m,0);return m;}
 function actions(q,m){
   if(m.solved)return ['next'];
   if(m.fail)return ['retry'];
   const out=q.crates.map((_,c)=>c).filter(c=>m.done[c]===undefined).map(c=>'crate-'+c);
   if(m.sel!==null)out.push(...ALL.filter(p=>p!==HOME&&p!==m.at).map(p=>'body-'+p));
   return out;
 }
 // Dönen değer: denetlenen bir teslimat varsa {code,response}, yoksa null.
 function apply(q,m,k){
   const n=+k.slice(k.indexOf('-')+1);
   if(k==='retry'){load(q,m,(m.v+1)%q.layouts.length);m.msg={k:'c-again'};return null;}
   if(k.startsWith('crate-')){m.sel=m.sel===n?null:n;m.event=null;m.msg=null;return null;}
   const c=m.sel,r=step(q,m.v,state(m),c,n);m.sel=null;
   const response=c+':'+n;
   if(r.fail){
     m.fail=r.fail;m.event=r.fail;m.wrong++;m.msg={k:'c-fail',bad:true};
     return {code:r.fail.k==='bad'?'E_ROUTE':'E_PLAN',stepId:'cargo',response};
   }
   Object.assign(m,r.st);m.event=r.event;m.msg={k:'c-ok'};
   if(!r.solved)return null;
   m.solved=true;return {code:null,stepId:'cargo',response:q.crates.map((_,i)=>m.done[i]).join('.')};
 }
 function expected(q,m){
   if(m.solved)return 'next';
   const plan=!m.fail&&best(q,m.v,state(m));
   if(!plan)return 'retry';
   const [c,p]=plan.plan[0];
   return m.sel===c?'body-'+p:'crate-'+c;
 }
 window.ORBIT_ROUTE={HOME,MAP,RULES,at,leg,step,best,fresh,start,actions,apply,expected};
})();
