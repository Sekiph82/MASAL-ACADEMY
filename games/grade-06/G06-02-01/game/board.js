// Yeni bölümlerin sahnesi: gezegenleri 3B olarak yerleştirir, üstüne dokunulacak düğmeleri koyar.
(() => {
 'use strict';
 window.ORBIT_BOARD=({R,t,$,node,button,reduced,still,act})=>{
   const X=window.ORBIT_MISSIONS,P=R.planets,N=X.NAMES,world=$('world'),hot=$('hot');
   const MINI=[.18,.265,.285,.215,.52,.43,.37,.345];
   const BODY={sun:{tex:'sun',rel:.62},pluto:{tex:'mercury',rel:.14},moonball:{tex:'moonball',rel:.14}};
   N.forEach((n,i)=>BODY[n]={tex:n,rel:MINI[i]});
   const NS='http://www.w3.org/2000/svg';
   const svg=document.createElementNS(NS,'svg');svg.id='board';svg.setAttribute('aria-hidden','true');
   let view=null,w=0,h=0,items=[],flat=false,crew=null,fresh=false,played='',anim=0,clock=0,clockId='';
   // Sahne hareketi: cisimler ve adları her karede birlikte yer değiştirir. Yeni çizimde eski döngü durur.
   function stop(){cancelAnimationFrame(anim);anim=0;}
   function run(step){
     let prev=performance.now();
     const tick=now=>{const dt=Math.min(.1,(now-prev)/1000);prev=now;anim=requestAnimationFrame(tick);if(still())return;clock+=dt;if(step(clock)===false)stop();};
     step(clock);anim=requestAnimationFrame(tick);
   }
   const move=(part,x,y)=>{
     const {it,el,dy}=part;if(it){it.x=x;it.y=y;if(it.el){it.el.style.left=x-it.r+'px';it.el.style.top=y-it.r+'px';}}
     if(el){el.style.left=x+'px';el.style.top=y+dy+'px';}
   };
   const shape=(tag,attrs,parent=svg)=>{const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;};
   const words=(x,y,text,cls)=>{const e=shape('text',{x,y,class:cls,'text-anchor':'middle'});e.textContent=text;return e;};
   const bodyName=b=>b==='sun'?t('sun'):b==='pluto'?t('pluto'):b==='moonball'?t('moon'):b?P[N.indexOf(b)].name:t('empty');
   const name=i=>P[i].name;
   const hash=s=>{let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619)>>>0;return n;};
   const shuffled=id=>[0,1,2,3,4,5,6,7].sort((a,b)=>hash(id+a)-hash(id+b));
   // Ada ile gemisi her görevde sahnede durur; atış gemiden çıkar, bulunan sonda gemiye döner.
   function place(x,bottom){const z=Math.min(88,Math.max(56,w*.085));crew={x,y:bottom,size:z,ship:{x:x+z*.72,y:bottom-z*1.02}};return crew.ship;}
   const layer=(cls,x,y)=>{const e=node(hot,'div','','fx '+cls+(fresh?' play':''));e.style.left=x+'px';e.style.top=y+'px';return e;};
   function beamTo(from,x,y,r){
     const dx=x-from.x,dy=y-from.y,len=Math.max(0,Math.hypot(dx,dy)-r),e=layer('beam',from.x,from.y);
     e.style.width=len+'px';e.style.setProperty('--turn',Math.atan2(dy,dx)+'rad');
   }
   // Kalkanlar 3B gezegenin ÖNÜNDE çizilir; arkadaki #board katmanı gezegenin altında kalır.
   let over=null;
   function shield(x,y,r,cls){
     if(!over){over=shape('svg',{class:'over',viewBox:'0 0 '+w+' '+h,'aria-hidden':'true'},hot);hot.prepend(over);}
     const g=shape('g',{class:'shield '+cls+(fresh?' play':'')},over);
     shape('circle',{cx:x,cy:y,r:r+13},g);
     if(cls==='broken')for(const [a,k] of [[-2.3,1],[-.5,-1],[1.5,1]]){
       const at=(d,o)=>(x+Math.cos(a+o)*d)+','+(y+Math.sin(a+o)*d);
       shape('polyline',{points:[at(r+13,0),at(r+2,.2*k),at(r-r*.2,-.08*k),at(r*.45,.16*k)].join(' '),class:'crack'},g);
     }
   }
   // Bir düğme: içinde (gerekirse) gezegenin yeri ve adı. Gezegenin kendisi 3B sahnede aynı noktaya çizilir.
   function spot(id,x,y,d,label,o={}){
     const height=Math.max(48,d+(label?28:0)),top=y-d/2-(label?0:(height-d)/2);
     const el=id&&!o.still?button(hot,id,'','spot '+(o.cls||'')):node(hot,'div','','spot '+(o.cls||''));
     el.style.cssText='left:'+x+'px;top:'+top+'px;height:'+height+'px;min-width:'+Math.max(48,Math.min(d+8,o.max||999))+'px';
     const room=node(el,'i','');room.style.height=d+'px';
     if(label)node(el,'b',label);
     if(o.press!==undefined)el.setAttribute('aria-pressed',String(o.press));
     if(o.aria)el.setAttribute('aria-label',o.aria);
     return el;
   }
   function body(key,b,x,y,d,o={}){
     if(!b)return;
     items.push({key,tex:o.tex||BODY[b].tex,x,y,r:d/2,ring:o.ring||null,dim:!!o.dim});
   }
   const size=(b,base,min=26)=>Math.max(min,base*BODY[b].rel/MINI[4]);

   function refute(s,q){
     const m=s.m,H=h-(h<620?86:112),base=Math.min(H*.2,w*.12);
     const banner=node(hot,'div','',"claim"+(m.solved?' broken':''));node(banner,'small',t('transmission'));node(banner,'strong',q.claim);
     if(m.solved)node(banner,'em',t(X.counters(q).length?'claimBroken':'claimHeld'));
     const counter=X.counters(q);
     if(m.why!==null&&!m.solved){
       const p=m.why,d=Math.min(H*.3,w*.2),gun=place(w*.1,H*.66);
       spot(null,w*.5,H*.52,d,name(p),{cls:'pair',still:true});body('p'+p,N[p],w*.5,H*.52,d,{ring:p===5?'big':null});
       shield(w*.5,H*.52,d/2,'broken');beamTo(gun,w*.5,H*.52,d/2);
       const box=node(hot,'div','','reasons');node(box,'p',t('whyAsk',{p:name(p)}));
       X.whyChips(q,p).forEach((c,k)=>button(box,'why-'+k,t(c.key,fill(p))));
       return;
     }
     const gun=place(w*.075,h-6),order=shuffled(q.id),missed=m.msg&&(m.msg.k==='r-fits'||m.msg.k==='r-outside')?m.msg.p:null;
     order.forEach((i,k)=>{
       const x=w*(.14+.24*(k%4)),y=H*(k<4?.46:.78),d=size(N[i],base,30);
       const sel=m.picks.includes(i),hit=m.solved&&m.why===i,proof=m.solved&&counter.includes(i);
       spot(m.solved?null:'body-'+i,x,y,d,name(i),{cls:(hit?'pair':proof?'proof':sel?'set':''),press:m.solved?undefined:sel,max:w*.2});
       body('p'+i,N[i],x,y,d,{ring:i===5?'big':null});
       if(sel&&!m.solved)shape('circle',{cx:x,cy:y,r:d/2+11,class:'aim'});
       // Atış sonrası: tutmayan atışta kalkan parlar, çatlayan kalkan çatlak kalır, sağlam kural yeşil kalkanla korunur.
       if(missed===i){shield(x,y,d/2,'held');beamTo(gun,x,y,d/2);}
       if(hit){shield(x,y,d/2,'broken');beamTo(gun,x,y,d/2);}
       if(m.solved&&m.why===null&&X.has(i,q.who))shield(x,y,d/2,'sound');
     });
   }
   // Onarılan model: Güneş ortada, gezegenler yörüngelerinde döner (içtekiler daha hızlı). Hareket azaltmada durur.
   function orrery(m){
     const mo=m.model,cx=w*.5,cy=h*.52,rx=w*.44,ry=h*.36,sun=Math.min(h*.17,w*.1),base=Math.min(h*.2,w*.1);
     const reach=k=>.27+.73*k/7,movers=[];
     const ring=(f,cls)=>shape('ellipse',{cx,cy,rx:rx*f,ry:ry*f,class:cls});
     for(let k=0;k<8;k++)ring(reach(k),'orbit alive'+(fresh?' play':'')).style.animationDelay=(k*.12)+'s';
     const belt=(reach(mo.belt)+reach(mo.belt+1))/2,rocks=[];
     for(let k=0;k<96;k++)rocks.push({a:k/96*Math.PI*2,f:belt+((k*37)%11-5)*.004,e:shape('circle',{r:1.4+(k*13)%3,class:'rock'})});
     spot(null,cx,cy,sun,'');body('center','sun',cx,cy,sun);
     const sunName=node(hot,'div',t('sun'),'spot orbit-sun');sunName.style.left=cx+'px';sunName.style.top=cy+'px';
     // Kuşağın adı yörüngelerin dışında, köşede durur: gezegenlerin önünü kapatmaz.
     words(w*.86,h-14,'• • • '+t('belt-name'),'cap rocks');
     words(cx,18,t('notScale'),'cap');
     const phase=[2.73,5.34,4.15,1.82,.86,5.67,3.62,4.22]; // durağan hâlde adlar üst üste binmez
     mo.slots.forEach((b,k)=>{
       const d=size(b,base*.6,16),el=spot(null,cx,cy,d,bodyName(b),{cls:'small'});
       body('s'+k,b,cx,cy,d,{ring:mo.ring.includes(k)?'big':['jupiter','uranus','neptune'].includes(b)?'faint':null});
       movers.push({k,el,d,name:el.querySelector('b'),it:items[items.length-1],dy:-d/2});
     });
     const moon={it:null};body('moon','moonball',cx,cy,Math.max(9,sun*.11));moon.it=items[items.length-1];
     const place8=time=>{
       for(const o of movers){
         const a=phase[o.k]+time*.55/(1+o.k*.45),x=cx+rx*reach(o.k)*Math.cos(a),y=cy+ry*reach(o.k)*Math.sin(a);move(o,x,y);
         if(o.k===mo.moon){const r=o.it.r+9;move(moon,x+r*Math.cos(time*2.2-.9),y+r*.7*Math.sin(time*2.2-.9));}
       }
       for(const r of rocks){const a=r.a+time*.1;r.e.setAttribute('cx',cx+rx*r.f*Math.cos(a));r.e.setAttribute('cy',cy+ry*r.f*Math.sin(a));}
     };
     if(reduced.matches){place8(0);spread();}else run(time=>{place8(time);spread();});
     // Her ad gezegeninin altında durur; orası doluysa üstüne ya da yanına geçer.
     function spread(){
       const box=(x,y,bw,bh)=>[x-bw/2,y-bh/2,x+bw/2,y+bh/2];
       const over=(a,b)=>Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0])+3)*Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1])+3);
       const used=[box(cx,cy,sunName.offsetWidth,sunName.offsetHeight)];
       for(const o of movers){
         const x=o.it.x,y=o.it.y,bw=o.name.offsetWidth,bh=o.name.offsetHeight,r=o.d/2,below=y+r+3+bh/2;
         let best=null;
         for(const [px,py] of [[x,below],[x,y-r-3-bh/2],[x+r+4+bw/2,y],[x-r-4-bw/2,y],[x+r+bw/2,below+bh*.6],[x-r-bw/2,below+bh*.6],[x+r+bw/2,y-r-bh],[x-r-bw/2,y-r-bh],[x,below+bh+4],[x,y-r-bh*1.5-7]]){
           const b=box(px,py,bw,bh),out=b[0]<2||b[2]>w-2||b[1]<28||b[3]>h-2;
           const cost=used.reduce((n,u)=>n+over(b,u),out?1e6:0);
           if(!best||cost<best.cost)best={cost,px,py,b};
           if(!cost)break;
         }
         used.push(best.b);o.name.style.transform='translate('+(best.px-x)+'px,'+(best.py-below)+'px)';
       }
     }
   }
   function model(s,q){
     const m=s.m;if(m.solved){place(w*.075,h-6);orrery(m);return;}
     const mo=m.model,H=h-(h<620?86:112),n=mo.slots.length,base=Math.min(H*.2,w*.1);
     const xs=n>8?[.21,.29,.37,.45,.575,.665,.755,.845,.935]:[.215,.30,.385,.47,.625,.73,.84,.93];
     const sy=H*.53,at=k=>({x:w*xs[k],y:H*(k%2?.68:.42)});
     // Güneş ortadaysa belirgin biçimde en büyük cisimdir; sahne kenarından taşmaz, ilk gezegene değmez.
     const centre=mo.center,cd=centre?size(mo.sizes[centre]||centre,base,30):size('sun',base),sunny=(mo.sizes[centre]||centre)==='sun';
     const shown=sunny?Math.min(cd*1.75,w*xs[0]-base*.2-16):cd,sx=Math.max(w*.065,shown/2+4);
     place(w*.075,h-6);
     for(let k=0;k<n;k++){const p=at(k);shape('circle',{cx:sx,cy:sy,r:Math.hypot(p.x-sx,p.y-sy),class:'orbit'});}
     const gapX=g=>g<0?w*.12:w*(xs[g]+xs[g+1])/2;
     // Asteroit kuşağı: iki yörünge arasında kaya yayı.
     const beltR=Math.hypot(gapX(mo.belt)-sx,H*.55-sy);
     for(let k=0;k<70;k++){const a=(k/69-.5)*Math.min(2.2,H*1.05/beltR),r=beltR+((k*37)%17-8);
       shape('circle',{cx:sx+r*Math.cos(a),cy:sy+r*Math.sin(a),r:1.6+(k*13)%4,class:'rock'+(m.sel==='belt'?' on':'')});}
     const part=(id,x,y,d,label,extra={})=>{
       const sel=m.sel===id,el=spot(m.solved?null:'part-'+id,x,y,d,label,{...extra,cls:(extra.cls||'')+(sel?' set':''),press:m.solved?undefined:sel,max:w*.1});
       if(sel)shape('circle',{cx:x,cy:y,r:d/2+10,class:'aim'});
       return el;
     };
     const drawn=b=>mo.sizes[b]||b;
     part('center',sx,sy,cd,bodyName(centre),{cls:centre?'':'hole'});body('center',centre,sx,sy,shown);
     words(w*.66,18,t('notScale'),'cap');
     if(!centre)shape('circle',{cx:sx,cy:sy,r:cd/2,class:'gapring'});
     mo.slots.forEach((b,k)=>{
       const p=at(k),d=b?size(drawn(b),base):base*.4,ringed=mo.ring.includes(k);
       part('s'+k,p.x,p.y,d,bodyName(b));
       body('s'+k,b,p.x,p.y,d,{ring:ringed?'big':['jupiter','uranus','neptune'].includes(b)?'faint':null});
       if(!b)shape('circle',{cx:p.x,cy:p.y,r:d/2,class:'gapring'});
     });
     // Ay: çevresinde dolandığı gezegenin yanında; başıboşsa kendi yörüngesinde.
     const host=mo.moon==='own'?null:at(mo.moon),hostBody=host?mo.slots[mo.moon]:'';
     // Ay'ın dokunma kutusu, altındaki gezegenin kutusuyla çakışmaz.
     const lift=host?(hostBody?size(drawn(hostBody),base):base*.4)/2+46:0;
     const mx=host?host.x+w*.012:gapX(2),my=host?host.y-lift:H*.19;
     if(host)shape('ellipse',{cx:host.x,cy:host.y,rx:Math.max(base*.62,lift*.75),ry:lift,class:'moonpath'});
     else shape('circle',{cx:sx,cy:sy,r:Math.hypot(mx-sx,my-sy),class:'moonpath'});
     part('moon',mx,my,18,t('moon'),{cls:'small'});body('moon','moonball',mx,my,18);
     const moving=m.sel==='belt'&&!m.solved;
     part('belt',gapX(mo.belt),Math.min(H*.93,h-128),22,t(moving?'belt-short':'belt-name'),{cls:'chip'});
     // Gidilebilecek aralıklar küçük “＋” düğmeleridir: tek sırada durur, yazıları ve düğmeleri örtmez.
     if(moving)for(let g=0;g<7;g++)if(g!==mo.belt)part('gap'+g,gapX(g),Math.min(H*.93,h-128),22,'＋',{cls:'chip gapchip'}).setAttribute('aria-label',t('here'));
     mo.tray.forEach((b,k)=>{
       const x=w*(.1+.13*k),y=H*.125,d=b==='sun'?size('sun',base):size(b,base,30);
       part('t-'+b,x,y,d,bodyName(b),{cls:'tray'});body('t-'+b,b,x,y,d);
     });
     if(mo.tray.length)words(w*(.1+.065*(mo.tray.length-1)),18,t('depot'),'cap');
   }
   function venn(s,q){
     const m=s.m,H=h-(q.mode==='place'?84:h<620?86:112),base=Math.min(H*.15,w*.085),rx=w*.215,ry=H*.34,cy=H*.43;
     const lit=m.solved?(fresh?' lit play':' lit'):'';
     shape('ellipse',{cx:w*.3,cy,rx,ry,class:'field a'+lit});shape('ellipse',{cx:w*.54,cy,rx,ry,class:'field b'+lit});
     const ada=place(w*.065,h-6)&&crew;
     if(m.solved){
       // Kilitlenme: iki halkanın çevresinde ışık döner, yıldızlar saçılır, damga basılır.
       for(const [ox,cls] of [[w*.3,'a'],[w*.54,'b']])shape('ellipse',{cx:ox,cy,rx,ry,pathLength:100,class:'comet '+cls+(fresh?' play':'')});
       for(let k=0;k<14;k++){
         const a=k/14*Math.PI*2+.2,far=k%2?1:.72,e=layer('star',w*.42+Math.cos(a)*w*.36*far,cy+Math.sin(a)*(ry+14)*far);
         e.style.setProperty('--dx',-Math.cos(a)*w*.36*far+'px');e.style.setProperty('--dy',-Math.sin(a)*(ry+14)*far+'px');e.textContent='★';
       }
       const stamp=layer('stamp',w*.42,cy+ry);stamp.textContent=t('lockedIn');
     }
     const mood=m.msg?.bad?'again':m.solved?'done':Object.keys(m.place).length||q.mode==='label'&&m.names.some(Boolean)?'placed':null;
     if(mood){const e=node(hot,'div',t('ada-'+mood),'bubble '+mood+(fresh?' play':''));e.style.left='6px';e.style.top=ada.y-ada.size*1.2-4+'px';}
     shape('rect',{x:w*.785,y:cy-ry,width:w*.19,height:ry*2,rx:22,class:'field none'});
     const [a,b]=m.names,label=c=>c?t('crit-'+c):t('noName');
     for(const [c,x,cls,k] of [[a,.22,'a',0],[b,.62,'b',1]]){
       if(q.mode==='label'&&c&&!m.solved){const e=button(hot,'clear-'+k,label(c)+'  ✕','plate '+cls);e.style.left=w*x+'px';e.style.top='8px';}
       else{const e=node(hot,'div',(m.solved?'✓ ':'')+label(c),'plate '+cls+(c?'':' blank')+(m.solved?' locked':''));e.style.left=w*x+'px';e.style.top='8px';}
     }
     words(w*.88,cy-ry+24,t('outside'),'cap');
     const cx={a:.19,ab:.42,b:.65,none:.88};
     const groups={a:[],ab:[],b:[],none:[]},tray=[];
     for(const i of q.planets){
       const r=q.mode==='label'?X.region(q,i):m.place[i];
       if(r)groups[r].push(i);else tray.push(i);
     }
     const put=(i,x,y)=>{
       const d=size(N[i],base),can=q.mode==='place'&&!m.solved;
       const el=spot(can?'body-'+i:null,x,y-d/2,d,name(i),{cls:m.sel===i?'set':m.solved?'proof':'',press:can?m.sel===i:undefined,max:w*.09});
       body('p'+i,N[i],x,y-d/2,d,{ring:i===5?'big':null});
       hops.push({el,it:items[items.length-1],x,y:y-d/2,dy:-d/2});
     };
     const hops=[];
     for(const [r,list] of Object.entries(groups)){
       // En çok iki sıra: kalabalık alanda yana doğru açılır, adlar birbirine binmez.
       const cols=list.length<=2?1:list.length<=4||r==='ab'?2:3,rows=Math.ceil(list.length/cols),step=Math.max(92,H*.21);
       list.forEach((i,k)=>{
         const col=cols===1?0:cols===2?(k%2?.05:-.05):(k%3-1)*.082;
         put(i,w*(cx[r]+col),cy+(Math.floor(k/cols)-(rows-1)/2)*step-4);
       });
     }
     // Bekleyen gezegenler Ada’nın sağında dizilir.
     tray.forEach((i,k)=>put(i,w*(.57+(k-(tray.length-1)/2)*.1),H*.945));
     if(q.mode==='place'&&m.sel!==null&&!m.solved)
       for(const r of ['a','ab','b','none']){const e=button(hot,'zone-'+r,t('zone-'+r),'zone');e.style.left=w*cx[r]+'px';e.style.top=cy+ry-18+'px';}
     // Sonuçta gezegenler sırayla zıplar, Ada sevinçle iki kez sıçrar.
     if(m.solved&&fresh){
       const floor=ada.y,shipY=ada.ship.y;clock=0;
       run(time=>{
         hops.forEach((o,k)=>move(o,o.x,o.y-34*Math.sin(Math.PI*Math.min(1,Math.max(0,(time-.2-k*.1)/.55)))));
         const jump=time<1.4?Math.abs(Math.sin(time*Math.PI/.7))*26:0;ada.y=floor-jump;ada.ship.y=shipY-jump*1.5;
         return time<2.2;
       });
     }
   }
   function mystery(s,q){
     const m=s.m,H=h-(h<620?86:112),base=Math.min(H*.16,w*.1),ud=H*.25,uy=H*.16;
     const known=m.solved?q.target:null;
     body('unknown',N[q.target],w*.5,uy,ud,known===null?{tex:'unknown'}:{ring:q.target===5?'big':null});
     shape('circle',{cx:w*.5,cy:uy,r:ud/2+14,class:'signal'});shape('circle',{cx:w*.5,cy:uy,r:ud/2+30,class:'signal late'});
     const mark=node(hot,'div',known===null?'?':name(known),'unknown'+(known===null?'':' found'));
     mark.style.left=w*.5+'px';mark.style.top=(known===null?uy:uy+ud/2+14)+'px';
     if(m.arm){const e=node(hot,'div',t('pickRef-'+m.arm),'ask');e.style.top=H*.34+'px';}
     const dock=place(w*.075,h-6);
     if(known!==null){
       const e=layer('probe',w*.5,uy);e.style.setProperty('--dx',(dock.x-w*.5)+'px');e.style.setProperty('--dy',(dock.y-uy-34)+'px');
       e.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 12h8v14h-8z"/><path d="M3 15h11v8H3zM26 15h11v8H26zM20 12V5M17 5h6M17 26l-3 7M23 26l3 7"/></svg>';
     }
     shuffled(q.id).forEach((i,k)=>{
       const x=w*(.14+.24*(k%4)),y=H*(k<4?.54:.82),d=size(N[i],base),out=m.out.includes(i);
       const id=m.solved?null:m.arm?'ref-'+i:'out-'+i;
       // Karşılaştırırken sekiz gezegen de parlak; elenen yalnız ✕ rozetiyle ayrılır.
       spot(id,x,y,d,(out?'✕ ':'')+name(i),{cls:(out&&!m.arm?'gone':'')+(m.solved&&i===q.target?' pair':'')+(m.arm?' ref':''),press:m.arm||m.solved?undefined:out,max:w*.2});
       body('p'+i,N[i],x,y,d,{ring:i===5?'big':null,dim:out&&!m.arm});
     });
   }
   // Kargo seferi: sandığı gezegene sürükle (ya da sandığa, sonra gezegene dokun); gemi kendi uçar, sonucu gezegende görünür.
   const ART={rover:'<rect x="6" y="14" width="26" height="12" rx="3"/><circle cx="11" cy="30" r="4"/><circle cx="27" cy="30" r="4"/><path d="M24 14V6h6"/>',
     probe:'<circle cx="20" cy="20" r="6"/><ellipse cx="20" cy="20" rx="16" ry="6" transform="rotate(-20 20 20)"/>',
     balloon:'<ellipse cx="20" cy="15" rx="12" ry="11"/><path d="M14 24l4 7M26 24l-4 7"/><rect x="16" y="31" width="8" height="6"/>',
     panel:'<path d="M5 9h30v18H5zM15 9v18M25 9v18M5 18h30M20 27v9M13 36h14"/>',
     camera:'<rect x="5" y="13" width="30" height="21" rx="4"/><circle cx="20" cy="24" r="7"/><path d="M13 13l3-6h8l3 6"/>',
     ice:'<path d="M20 4v32M6 12l28 16M34 12L6 28M15 6l5 5 5-5M15 34l5-5 5 5"/>',
     sample:'<path d="M15 5h10M17 5v10L8 32a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-17V5M13 24h14"/>',
     antenna:'<path d="M8 8a17 17 0 0 0 24 24zM20 20l9-11M20 26v11M12 37h16"/><circle cx="30" cy="8" r="3"/>'};
   const art=a=>'<svg viewBox="0 0 40 40" aria-hidden="true">'+ART[a]+'</svg>';
   // Yanlış teslimatta sandığın gezegende yaptığı şey.
   const FATE={solid:'sink',gas:'flat',moon:'drift',ring:'drift',sunniest:'dim',farthest:'drift',biggest:'drift',smallest:'flat'};
   function route(s,q){
     const RT=window.ORBIT_ROUTE,{MAP,HOME}=RT,m=s.m,angles=q.layouts[m.v],TOP=96;
     const sc=Math.min(w/MAP.w,(h-TOP-4)/MAP.h),ox=(w-MAP.w*sc)/2,oy=TOP+(h-TOP-MAP.h*sc)/2;
     const px=p=>({x:ox+p.x*sc,y:oy+p.y*sc}),c0=px({x:MAP.cx,y:MAP.cy});
     const spots=[...Array(8).keys()].map(i=>({i,...px(RT.at(angles,i)),d:Math.max(20,MAP.size[i]*sc)}));
     for(let i=0;i<8;i++)shape('ellipse',{cx:c0.x,cy:c0.y,rx:MAP.rx(i)*sc,ry:MAP.ry(i)*sc,class:'orbit'});
     for(let k=0;k<150;k++){const a=k*Math.PI*2/150,j=((k*37)%19-9)*.9;
       shape('circle',{cx:c0.x+(MAP.rx(3.5)+j)*sc*Math.cos(a),cy:c0.y+(MAP.ry(3.5)+j*.6)*sc*Math.sin(a),r:1+(k*13)%3*.7,class:'rock'});}
     body('center','sun',c0.x,c0.y,84*sc);
     const sunName=node(hot,'div',t('sun'),'spot orbit-sun');sunName.style.left=c0.x+'px';sunName.style.top=c0.y+'px';
     const open=!m.solved&&!m.fail,aiming=open&&m.sel!==null;
     const marks={};
     for(const p of spots){
       const here=p.i===m.at,cost=aiming&&!here&&p.i!==HOME?RT.leg(angles,m.at,p.i):null;
       const el=spot(cost!=null?'body-'+p.i:null,p.x,p.y,p.d,name(p.i)+(p.i===HOME?' · '+t('base'):cost!=null?' · '+cost:''),
         {cls:(cost!=null&&cost>m.fuel?'far':'')+(Object.values(m.done).includes(p.i)?' proof':''),max:w*.12});
       if(cost!=null)el.setAttribute('aria-label',t('flyTo',{p:name(p.i),n:cost}));
       marks[p.i]=el;
       body('p'+p.i,N[p.i],p.x,p.y,p.d,{ring:p.i===5?'big':p.i===6?'tilt':p.i===4||p.i===7?'faint':null});
       if(p.i>1)body('m'+p.i,'moonball',p.x+p.d*(p.i===5?.62:.54)+6,p.y-p.d*.46-3,Math.max(10,13*sc));
     }
     for(const [c,p] of Object.entries(m.done)){
       const e=node(hot,'div','','crate-mark');e.innerHTML=art(q.crates[c].art);e.style.left=spots[p].x-spots[p].d*.5-5+'px';e.style.top=spots[p].y-spots[p].d*.45+'px';
     }
     // Sandık rafı
     const bay=node(hot,'div','','bay');bay.dataset.n=q.crates.length;
     const cards=q.crates.map((c,k)=>{
       const at=m.done[k],able=open&&at===undefined;
       const el=able?button(bay,'crate-'+k,'','crate'):node(bay,'div','','crate'+(at!==undefined?' gone':''));
       el.innerHTML=art(c.art);const d=node(el,'span','');node(d,'b',c.title);
       node(d,'small',at!==undefined?t('delivered',{p:name(at)}):m.picked.includes(k)?t('aboard'):c.need);
       if(able)el.setAttribute('aria-pressed',String(m.sel===k));
       return el;
     });
     // Yakıt göstergesi
     const tank=node(hot,'div','','fuel'),budget=q.budget[m.v],word=node(tank,'b',t('fuel',{n:m.fuel,all:budget})),bar=node(tank,'i','');
     const fill=node(bar,'u',''),eat=node(bar,'s','');
     node(tank,'small',t('routeNote'));
     const preview=cost=>{
       const left=cost==null?m.fuel:Math.max(0,m.fuel-cost);fill.style.width=left/budget*100+'%';
       eat.style.width=(m.fuel-left)/budget*100+'%';word.textContent=t(cost==null?'fuel':cost>m.fuel?'fuelShort':'fuelCost',{n:m.fuel,all:budget,c:cost});
       tank.classList.toggle('short',cost!=null&&cost>m.fuel);
     };
     preview(null);
     // Ada limanda, gemi bulunduğu durakta.
     const z=Math.min(76,Math.max(54,w*.06));
     const park=i=>({x:spots[i].x-spots[i].d/2-z*.3,y:spots[i].y-spots[i].d*.3});
     crew={x:z*.7,y:h-8,size:z,ship:park(m.at)};
     for(const p of spots){const el=marks[p.i];
       el.addEventListener('pointerenter',()=>{if(aiming&&el.dataset.gaAction)preview(RT.leg(angles,m.at,p.i));});
       el.addEventListener('pointerleave',()=>preview(null));}
     if(open)cards.forEach((el,k)=>{if(el.dataset.gaAction)drag(el,k);});
     function drag(el,k){
       let from=null,line=null,ring=null,moved=false,over=null;
       const point=e=>{const b=world.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top};};
       const under=p=>spots.filter(o=>o.i!==HOME&&o.i!==m.at&&Math.hypot(o.x-p.x,o.y-p.y)<=Math.max(o.d/2+20,34)).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
       const end=()=>{line?.remove();ring?.remove();line=ring=from=null;preview(null);};
       el.addEventListener('pointerdown',e=>{end();moved=false;from={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);});
       el.addEventListener('pointermove',e=>{
         if(!from)return;
         if(!moved&&Math.hypot(e.clientX-from.x,e.clientY-from.y)<14)return;
         const p=point(e),a=park(m.at);moved=true;
         if(!line){line=shape('line',{x1:a.x,y1:a.y,class:'trail live'});ring=shape('circle',{class:'aim'});}
         line.setAttribute('x2',p.x);line.setAttribute('y2',p.y);over=under(p);
         for(const [key,v] of Object.entries(over?{cx:over.x,cy:over.y,r:over.d/2+11}:{cx:-99,cy:-99,r:0}))ring.setAttribute(key,v);
         preview(over?RT.leg(angles,m.at,over.i):null);
       });
       el.addEventListener('pointerup',e=>{
         if(!from)return;const target=moved?under(point(e)):null;end();
         if(target){if(s.m.sel!==k)act('crate-'+k);act('body-'+target.i);}
       });
       el.addEventListener('pointercancel',end);
       el.addEventListener('click',e=>{if(moved){e.preventDefault();e.stopPropagation();}});
     }
     const ev=m.event;if(ev)outcome(q,m,ev,spots,park,fill);
   }
   // Uçuş ve sonucu: gemi durağa uçar; sandık iner, gazda batar, uydusuz gezegende boşa düşer... Başarısız sefer üste döner.
   function outcome(q,m,ev,spots,park,fill){
     const HOME=window.ORBIT_ROUTE.HOME,to=spots[ev.p],bad=!!m.fail,a=park(ev.from),b=park(ev.p),home=park(HOME);
     const reach=ev.k==='fuel'?Math.min(.9,ev.left/ev.cost):ev.k==='shield'?.55:1;
     const end={x:a.x+(b.x-a.x)*reach,y:a.y+(b.y-a.y)*reach};
     const trail=shape('line',{x1:a.x,y1:a.y,x2:end.x,y2:end.y,class:'trail'+(bad?' failed':'')});
     const fate=!bad?'ok':ev.k==='bad'?FATE[ev.rule]:ev.k==='pad'||ev.k==='taken'?'bounce':ev.k;
     const where=fate==='fuel'||fate==='shield'?end:to,word=bad?node(hot,'div',t('fx-'+fate),'fate '+fate+(fresh?' play':'')):null;
     if(word){word.classList.remove('play');settle(word,where.x,where.y,fate==='fuel'||fate==='shield'?24:to.d);if(fresh)word.classList.add('play');}
     if(ev.k==='bad'||ev.k==='pad'||ev.k==='taken'||ev.k==='melt'){
       const e=node(hot,'div','','payload '+fate+(fresh?' play':''));e.innerHTML=art(q.crates[ev.c].art);e.style.left=to.x+'px';e.style.top=to.y+'px';
     }else if(!bad){const g=layer('halo',to.x,to.y);g.style.width=g.style.height=to.d+22+'px';}
     const rest=bad?home:b;
     if(!fresh){crew.ship={...rest};return;}
     crew.ship={...a};let start=null;
     const mix=(p,n,u)=>({x:p.x+(n.x-p.x)*u,y:p.y+(n.y-p.y)*u-Math.sin(u*Math.PI)*26});
     const fly=p=>{Object.assign(crew.ship,p);view?.board(items,crew);const flatShip=hot.querySelector('.crew-flat');if(flatShip){flatShip.style.left=p.x+'px';flatShip.style.top=p.y+'px';}};
     run(c=>{
       start??=c;const u=(c-start)/1.1;
       if(u<1)fly(mix(a,end,u));
       else if(!bad||u<2.4)fly(end);
       else fly(mix(end,home,Math.min(1,u-2.4)));
       return u<(bad?3.5:1.05);
     });
   }
   // Sonuç yazısı hiçbir adın, Güneş'in, sandık rafının ve yeni sefer düğmesinin üstüne binmeyen yere konur.
   function settle(word,x,y,d){
     const box=world.getBoundingClientRect(),taken=[...hot.querySelectorAll('.spot b,.orbit-sun,.bay .crate,.fuel,.orbit-chip')].map(e=>e.getBoundingClientRect());
     taken.push({left:box.right-240,right:box.right,top:box.top,bottom:box.top+80});
     for(const it of items)taken.push({left:box.left+it.x-it.r,right:box.left+it.x+it.r,top:box.top+it.y-it.r,bottom:box.top+it.y+it.r});
     for(const [a,c] of [[x,y-d/2-22],[x,y+d/2+44],[x-d/2-74,y],[x+d/2+74,y],[x,y-d/2-58],[x,y+d/2+78],[x-90,y-d/2-30],[x+90,y-d/2-30]]){
       word.style.left=a+'px';word.style.top=c+'px';const r=word.getBoundingClientRect();
       if(r.left>=box.left+2&&r.right<=box.right-2&&r.top>=box.top+2&&r.bottom<=box.bottom-2&&!taken.some(o=>r.left<o.right&&o.left<r.right&&r.top<o.bottom&&o.top<r.bottom))return;
     }
   }
   // Sapanla kur: adsız gezegeni seç, sapanı geriye çek (çektikçe hedef yörünge yanar) ve bırak; yörüngeye dokunmak da olur.
   function sling(s,q){
     const m=s.m,S=window.ORBIT_SLING,lay=q.layouts[m.v];
     const sc=Math.min((w-48)/1000,(h-104)/500),ox=(w-1000*sc)/2,oy=8+(h-104-500*sc)/2,cx=ox+500*sc,cy=oy+250*sc;
     const rx=i=>(96+56*i)*sc,ry=i=>(52+27*i)*sc,size=i=>Math.max(20,[26,39,42,32,78,64,54,50][i]*sc);
     const on=(i,a)=>({x:cx+rx(i)*Math.cos(a*Math.PI/180),y:cy+ry(i)*Math.sin(a*Math.PI/180)});
     const open=!m.solved&&!m.fail,aiming=open&&m.sel!==null,letters='ABC';
     const label=i=>letters[lay.tray.indexOf(i)];
     const rings=[...Array(8).keys()].map(i=>shape('ellipse',{cx,cy,rx:rx(i),ry:ry(i),class:'orbit'+(q.missing.includes(i)&&!m.placed.includes(i)?' hollow':'')}));
     for(let k=0;k<150;k++){const a=k*Math.PI*2/150,j=((k*37)%19-9)*.9;
       shape('circle',{cx:cx+(rx(3.5)+j*sc)*Math.cos(a),cy:cy+(ry(3.5)+j*.6*sc)*Math.sin(a),r:1+(k*13)%3*.7,class:'rock'});}
     body('center','sun',cx,cy,84*sc);
     const sunName=node(hot,'div',t('sun'),'spot orbit-sun');sunName.style.left=cx+'px';sunName.style.top=cy+'px';
     const world=(i,p,d,el)=>{body('p'+i,N[i],p.x,p.y,d,{ring:i===5?'big':i===6?'tilt':i===4||i===7?'faint':null});if(i>1)body('m'+i,'moonball',p.x+d*(i===5?.62:.54)+6,p.y-d*.46-3,Math.max(10,13*sc));};
     for(let i=0;i<8;i++){
       if(q.missing.includes(i)&&!m.placed.includes(i))continue;
       const a=q.missing.includes(i)?[140,215,40][q.missing.indexOf(i)]:lay.angles[i],p=on(i,a);
       spot(null,p.x,p.y,size(i),name(i),{cls:m.placed.includes(i)?'proof':'',still:true});world(i,p,size(i));
     }
     // Yörünge düğmeleri (sağ uçta): sapan yerine dokunmak isteyen için; nişanı da gösterir.
     const chips=aiming?[...Array(8).keys()].map(i=>{const c=button(hot,'orbit-'+i,String(i+1),'orbit-chip'),t2=Math.asin(Math.min(.8,26/ry(i)))*(i%2?1:-1);c.style.left=cx+rx(i)*Math.cos(t2)+'px';c.style.top=cy+ry(i)*Math.sin(t2)+'px';c.setAttribute('aria-label',t('orbitN',{n:i+1}));return c;}):[];
     const light=k=>{rings.forEach((r,i)=>r.classList.toggle('aimed',i===k));chips.forEach((c,i)=>c.classList.toggle('aimed',i===k));};
     // Tepsi: adsız gezegenler
     const anchor={x:w*.62,y:h-46},tray=S.waiting(q,m);
     lay.tray.forEach((i,n)=>{
       if(m.placed.includes(i))return;
       const loaded=m.sel===i,d=Math.max(34,Math.min(58,size(i)*.82)),p=loaded?anchor:{x:62+n*114,y:h-32-d/2};
       if(m.fail&&m.fail.p===i)return;
       const el=spot(open&&!loaded?'world-'+i:null,p.x,p.y,d,loaded?'':t('worldX',{x:label(i)}),{cls:'tray'});
       if(open&&!loaded)el.setAttribute('aria-pressed','false');
       world(i,p,d);
     });
     place(-200,h);crew=null;
     // Sapan
     const fork=shape('path',{d:`M${anchor.x-26} ${h-6}L${anchor.x} ${anchor.y+26}L${anchor.x+26} ${h-6}M${anchor.x-30} ${anchor.y-14}Q${anchor.x} ${anchor.y+44} ${anchor.x+30} ${anchor.y-14}`,class:'fork'});void fork;
     if(aiming){
       words(anchor.x-190,h-14,t('pull'),'cap');
       const pad=node(hot,'div','','pouch');pad.style.left=anchor.x+'px';pad.style.top=anchor.y+'px';
       const step=Math.max(22,Math.min(34,(anchor.x-330)/8));
       for(let k=0;k<8;k++){const x=anchor.x-(k+1)*step-12;shape('line',{x1:x,y1:anchor.y-9,x2:x,y2:anchor.y+9,class:'notch'});words(x,anchor.y-15,String(k+1),'cap tick');}
       let from=null,k=null,band=null;
       const pick=e=>{const b=$('world').getBoundingClientRect(),dx=anchor.x-(e.clientX-b.left);return dx<step*.6?null:Math.max(0,Math.min(7,Math.round((dx-12)/step)-1));};
       const drop=()=>{band?.remove();band=null;from=null;light(null);pad.style.left=anchor.x+'px';};
       pad.addEventListener('pointerdown',e=>{from=true;pad.setPointerCapture(e.pointerId);band=shape('line',{x1:anchor.x,y1:anchor.y,x2:anchor.x,y2:anchor.y,class:'band'});});
       pad.addEventListener('pointermove',e=>{if(!from)return;k=pick(e);light(k);const x=anchor.x-(k===null?0:(k+1)*step+12);band.setAttribute('x2',x);pad.style.left=x+'px';
         const part=items.find(it=>it.key==='p'+m.sel),moon=items.find(it=>it.key==='m'+m.sel);if(part){const off=x-part.x;part.x=x;if(moon)moon.x+=off;view?.board(items,crew);}});
       pad.addEventListener('pointerup',e=>{if(!from)return;const to=pick(e);drop();if(to!==null)act('orbit-'+to);else{const part=items.find(it=>it.key==='p'+m.sel);if(part){part.x=anchor.x;view?.board(items,crew);}}});
       pad.addEventListener('pointercancel',drop);
     }
     // Yanlış atış: gezegen gittiği yörüngede görünür, neden orada kalamadığı yazılır; doğru atış parlar.
     const ev=m.event;if(!ev)return;
     const room=a=>{const p=on(ev.k,a);return Math.min(Math.hypot(p.x-cx,p.y-cy),...[...Array(8).keys()].filter(i=>!q.missing.includes(i)||m.placed.includes(i)).map(i=>{const o=on(i,q.missing.includes(i)?[140,215,40][q.missing.indexOf(i)]:lay.angles[i]);return Math.hypot(p.x-o.x,p.y-o.y)-size(i)/2;}));};
     const at=on(ev.k,m.fail?[60,90,120,240,270,300,20,160,200,340].sort((a,b)=>room(b)-room(a))[0]:[140,215,40][q.missing.indexOf(ev.p)]),d=size(ev.p);
     // Fırlatma: gezegen sapandan yörüngesine uçar.
     const launch=()=>{
       if(!fresh)return;const parts=items.filter(it=>it.key==='p'+ev.p||it.key==='m'+ev.p).map(it=>({it,x:it.x,y:it.y,dx:anchor.x-at.x,dy:anchor.y-at.y}));let start=null;
       run(c=>{start??=c;const u=Math.min(1,(c-start)/.8),back=1-u;for(const p of parts){p.it.x=p.x+p.dx*back;p.it.y=p.y+p.dy*back-Math.sin(u*Math.PI)*40;}view?.board(items,crew);return u<1;});
     };
     if(m.fail){
       world(ev.p,at,d);launch();light(ev.k);
       const word=node(hot,'div',t('sfx-'+ev.why),'fate'+(fresh?' play':''));word.classList.remove('play');settle(word,at.x,at.y,d);if(fresh)word.classList.add('play');
     }else{const g=layer('halo',at.x,at.y);g.style.width=g.style.height=d+22+'px';launch();}
   }
   const painters={refute,model,venn,mystery,route,sling};
   function clear(){stop();items=[];crew=null;view?.board([],null);svg.remove();document.body.removeAttribute('data-mission');}
   function render(s,shownView){
     const q=X.byId(s.m.id);stop();items=[];flat=!shownView;
     const turn=s.ti+'|'+s.m.id+'|'+s.m.solved;if(turn!==clockId){clockId=turn;clock=0;}view=shownView;
     // Bir olayın hareketi yalnız ilk çizimde oynar; yeniden çizimde son hâli görünür.
     const event=[s.ti,s.m.id,s.m.msg?.k,s.m.msg?.p,s.m.wrong,s.m.why,s.m.solved].join('|');fresh=event!==played&&!reduced.matches;played=event;
     w=world.clientWidth;h=world.clientHeight;
     over=null;svg.replaceChildren();svg.setAttribute('viewBox','0 0 '+w+' '+h);world.prepend(svg);
     document.body.dataset.mission=q.kind;
     painters[q.kind](s,q);
     // 3B yoksa aynı yerlere dairesel kaplamalar çizilir.
     if(flat)for(const it of items){
       const e=it.el=node(hot,'div','','orb'+(it.dim?' dim':''));e.style.cssText='left:'+(it.x-it.r)+'px;top:'+(it.y-it.r)+'px;width:'+it.r*2+'px;height:'+it.r*2+'px';
       if(it.tex==='unknown'||it.tex==='moonball')e.classList.add(it.tex);else e.style.backgroundImage='url(assets/textures/'+it.tex+'.webp)';
       if(it.ring==='big')e.classList.add('ringed');
     }
     if(flat&&crew){const e=node(hot,'div','➤','crew-flat');e.style.left=crew.ship.x+'px';e.style.top=crew.ship.y+'px';}
     view?.board(items,crew);
   }
   function readings(s){
     const m=s.m,q=X.byId(m.id),con=$('console');
     node(con,'small',t('readings',{n:q.scans-m.reads.length}));
     for(const r of m.reads)node(con,'div',readText(r),'read');
     if(!m.reads.length)node(con,'div',t('noReadings'),'read empty');
     if(q.off.length)node(con,'div',t('broken',{list:q.off.map(o=>t('tool-'+o)).join(', ')}),'broken-tools');
   }
   const readText=r=>t('rd-'+r.tool+'-'+r.value,{r:r.ref===null?'':name(r.ref)});
   // Geri bildirim: kuralların ürettiği anahtarı gezegen adlarıyla cümleye çevirir.
   function message(s){
     const m=s.m,q=X.byId(m.id),v=m.msg;
     if(!v){
       if(m.sel!==null&&q.kind==='route')return t('sel-route');
       if(m.sel!==null&&q.kind==='sling')return t('sel-sling');
       if(m.sel!==null&&q.kind!=='refute')return t(q.kind==='model'?'sel-'+m.verb:'sel-venn');
       if(q.kind==='refute'&&m.picks.length)return m.picks.length===1?t('readyFire',{p:name(m.picks[0])}):t('readyHold',{n:m.picks.length});
       if(s.again&&s.ti===0&&!m.wrong)return t(q.kind==='refute'||q.kind==='venn'?'again-level-log':'again-level');
       if(s.hint)return t('coach-'+q.kind+(q.mode==='label'?'-label':''));
       return t('idle-'+q.kind+(q.mode==='label'?'-label':''));
     }
     if(v.k.startsWith('c-'))return cargoText(m,q,v);
     if(v.k.startsWith('s-'))return v.k==='s-again'?t(v.k):v.k==='s-fail'?t('sling-'+m.fail.why,{p:name(m.fail.k),n:m.fail.k+1}):t(m.solved?'s-done':'s-ok',{p:name(m.event.p),n:m.event.k+1});
     const who=c=>q.who&&c;
     if(v.k==='r-broke')return t(v.k,{fact:t('is-'+v.who,fill(v.p)),but:t('not-'+v.must,fill(v.p))});
     if(v.k==='r-fits')return t(v.k,{fact:t('is-'+who(v.who),fill(v.p)),also:t('is-'+v.must,fill(v.p))});
     if(v.k==='r-outside')return t(v.k,{fact:t('not-'+v.who,fill(v.p))});
     if(v.k==='r-why'||v.k==='r-whyCondition'||v.k==='r-whyOther')return t(v.k,{p:name(v.p)});
     if(v.k==='r-extra')return t(v.k,{fact:t('not-'+v.who,fill(v.p))});
     if(v.k==='r-held')return t(v.k,{why:t('held-'+q.must)});
     if(v.k==='m-half'||v.k==='m-right'||v.k==='m-wasFine')return t(v.k,{p:v.part==='belt'?t('belt-name'):v.part==='moon'?t('moon'):v.body?bodyName(v.body):t('thatPlace')});
     if(v.k==='v-wrong')return t(v.k,{fa:fact(v.p,v.a),fb:fact(v.p,v.b),right:t('zone-'+v.region),chosen:t('zone-'+v.chosen)});
     if(v.k==='v-done'||v.k==='v-named')return t(v.k,{a:t('crit-'+v.a),b:t('crit-'+v.b)});
     if(v.k==='v-labelIn'||v.k==='v-labelOut')return t(v.k,{fact:fact(v.p,v.crit),crit:t('crit-'+v.crit)});
     if(v.k==='q-read')return readText(m.reads[m.reads.length-1])+' '+t('q-next');
     if(v.k==='q-contradict')return t(v.k,{p:name(v.p),read:readText(v.read)});
     if(v.k==='q-found'||v.k==='q-weak')return t(v.k,{p:name(v.p)});
     return t(v.k,{n:v.n});
   }
   function cargoText(m,q,v){
     if(v.k==='c-again')return t(v.k);
     const e=m.event,vars={p:name(e.p),c:q.crates[e.c].title,n:m.fuel,cost:e.cost,left:e.left,back:e.back,o:e.other===undefined?'':q.crates[e.other].title};
     if(v.k==='c-fail')return t(e.k==='bad'?'bad-'+e.rule:'lost-'+e.k,vars);
     return t(m.solved?'c-done':e.k==='picked'?'c-picked':'c-landed',vars);
   }
   const fill=i=>({p:name(i),q:i?name(i-1):''});
   const fact=(i,c)=>t((X.has(i,c)?'is-':'not-')+c,fill(i));
   function rack(s){
     const m=s.m,q=X.byId(m.id),el=$('rack');
     el.hidden=m.solved||!(q.kind==='model'||q.kind==='mystery');if(el.hidden)return;
     const legal=new Set(X.actions(m));
     if(q.kind==='model')for(const v of ['swap','ring','size','remove']){
       const b=m.verb===v?node(el,'div','','tool on'):button(el,'verb-'+v,'','tool');b.innerHTML=ICON[v];node(b,'span',t('verb-'+v));
     }else for(const k of ['surface','moon','ring','distance','size']){
       const can=legal.has('scan-'+k),b=can?button(el,'scan-'+k,'','tool'+(m.arm===k?' armed':'')):node(el,'div','','tool idle');
       b.innerHTML=window.ORBIT_ICONS[k];node(b,'span',t(q.off.includes(k)?'brokenTool':'tool-'+k,{tool:t('tool-'+k)}));
     }
   }
   const icon=d=>'<svg viewBox="0 0 40 40" aria-hidden="true">'+d+'</svg>';
   const ICON={swap:icon('<path d="M8 14h23l-6-6M32 26H9l6 6"/>'),ring:icon('<circle cx="20" cy="20" r="8"/><path d="M13 23C5 27 3 30 5 31c4 4 29-17 30-22 1-2-3-1-8 3"/>'),
     size:icon('<circle cx="14" cy="24" r="9"/><circle cx="31" cy="12" r="5"/><path d="M22 34h11v-11M18 6H7v11"/>'),remove:icon('<path d="M10 13h20l-2 21H12zM7 13h26M15 13V7h10v6M17 19v9M23 19v9"/>')};
   return {render,readings,message,rack,clear};
 };
})();
