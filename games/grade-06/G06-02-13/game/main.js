(async()=>{
 'use strict';
 const $=id=>document.getElementById(id),host=$('world'),ink=$('ink'),ctx=ink.getContext('2d'),panel=$('controls');
 const R=window.GAME_RULES,K=window.GAKernel(R),api=K.api,B=window.MasalBridge,params=new URLSearchParams(location.search);
 const t=await window.GAI18n,reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const audio=MasalAudio.create({manifest:await (await fetch('assets/audio/audio-manifest.json')).json(),captionEl:$('sound')});
 // Prime packaged variants only on a user gesture, so later trials also work offline.
 addEventListener('pointerdown',()=>audio.preload(),{once:true,passive:true});
 const key='palace-v3',rad=Math.PI/180,gold='#ffd67c',purple='#e1a4ff',mint='#76fff0';
 let hot,view,last='',paused=false,queue=false,timer,delayed,anim=0,stamp=0,signature='',w,h,scale;
 const el=(p,tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;p.appendChild(e);return e;};
 function button(p,id,title,style=''){
  const b=el(p,'button',title,style);b.dataset.gaAction=id;
  const shortcut={left:'ArrowLeft',right:'ArrowRight',lock:'Enter',test:'Enter',back:'Backspace',check:'Enter',wind:'Enter',next:'Enter',repair:'Enter'}[id];
  if(shortcut)b.setAttribute('aria-keyshortcuts',shortcut);
  if(/^key-/.test(id))b.setAttribute('aria-keyshortcuts',id==='key-del'?'Backspace':id.slice(-1));
  return b;
 }
 function muted(m){
  audio.setMuted(m);$('mute').textContent=t(m?'mute':'sound');$('mute').setAttribute('aria-pressed',String(m));
  if(m)window.speechSynthesis?.cancel();
 }
 muted(params.has('mute'));$('mute').onclick=()=>muted(!audio.muted);
 function read(){
  if(audio.muted){$('sound').textContent='Sesli okuma için sesi aç.';return;}
  const synth=window.speechSynthesis,v=synth?.getVoices().find(x=>x.localService&&x.lang.toLowerCase().startsWith('tr'));
  if(!v){$('sound').textContent='Cihazda çevrimdışı Türkçe ses bulunamadı.';return;}
  synth.cancel();const words=['name','goal','feedback'].map(i=>$(i).textContent);
  if(!$('paper').hidden)words.splice(1,0,$('paper').querySelector('p').textContent);
  const line=new SpeechSynthesisUtterance(words.join('. '));
  line.voice=v;line.lang='tr-TR';synth.speak(line);
 }
 function act(id){if(!paused)api.step(id);}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ga-action]');if(b)act(b.dataset.gaAction);});
 document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.closest('button'))return;
  const id=[...document.querySelectorAll('[data-ga-action][aria-keyshortcuts]')].find(b=>b.getAttribute('aria-keyshortcuts')===e.key)?.dataset.gaAction;
  if(id&&api.legalActions().some(a=>a.id===id)){e.preventDefault();act(id);}
 });
 const measure=(s,q)=>Math.abs(q.src-s.mirror);
 function fact(s,q){
  if(s.err)return t(s.err)+(q.kind==='ray'&&R.reflect(q.src,s.mirror)===q.gate?' Elmas ışık aldı. Kilit için çizimini de düzelt.':'');
  if(q.kind==='foil')return 'Üç kilit de ışık aldı! Düz folyoda paralel kalan ışınlar, farklı yönlere bakan kıvrımlarda dağınık yansıdı.';
  if(q.kind==='lens')return s.bend>0?'Tümsek ayna daha geniş alanı gösterir. Görüntü düz ve küçüktür. İki yandaki fenerlere bak.':s.bend<0?'Çukur aynada yakında büyük ve düz görünürsün. Uzaklaşınca görüntü ters ve küçük de olabilir.':'Düz aynada görüntü düz ve seninle aynı boydadır. Uzaklık arttığında daha küçük görünmesi boyunu değiştirmez.';
  if(q.kind==='paper')return 'Ölçüm çizgin ve yansıma açın tutarlı.';
  const angle=measure(s,q);
  return s.li===0?'Işık aynadan sekerek yön değiştirdi. Normal aynaya diktir. İki yayı izle. Gelen ışın da yansıyan ışın da normalle '+angle+'° yapıyor.':s.li===1?'Son iki farklı ölçüme bak. Aynayı çevirince hangi iki değer birlikte değişti? Pergeli açıp yayları üst üste getir.':s.li===3?'Işın fenere dönmedi! Normalin iki yanında '+angle+'° ölçtün. Lâl’in iddiası yalnız dik gelişte doğru.':'Kilit açıldı. Normalin iki yanındaki yayların her biri '+angle+'°. Tahminin ve ölçümün uyuştu.';
 }
 function exam(s,q){
  const p=$('paper');p.replaceChildren();
  el(p,'h3','Fen Bilimleri  /  Yansıma');
  el(p,'p',q.surface?'Bir vitrinde gelen ışın ile düz aynanın yüzeyi arasındaki açı '+(90-q.angle)+'° ölçülüyor.':'Bir deneyde düz aynaya gelen ışının normalle yaptığı açı '+q.angle+'° ölçülüyor.');
  el(p,'output',(s.input||'…')+'°');
  if(s.step==='observe'){el(p,'p','Ölçüm başlangıcın • '+(s.ref==='normal'?'Normal':'Ayna yüzeyi'));return;}
  const pad=el(p,'div','','pad');
  for(let n=0;n<10;n++)if(s.input.length<2)button(pad,'key-'+n,String(n));
  if(s.input)button(pad,'key-del','Sil');
  const row=el(p,'div','','row');
  for(const [id,name] of [['normal','Normal'],['surface','Yüzey']])button(row,'ref-'+id,name,s.ref===id?'selected':'');
 }
 function placeHot(){
  if(!hot||!w)return;
  // Keep the live target in the same screen position during asynchronous GLB loading.
  let [x,y]=point(-50);
  if(!view&&document.documentElement.dataset.view!=='2d'){
   const half=Math.tan(39*rad/2),f=h/(2*half),d=Math.max(9.88,15.8*h/w)/(2*half);
   const dz=1.81-5.85*Math.cos(-50*rad),cs=Math.cos(39*rad),sn=Math.sin(39*rad);
   const unit=f/(d-dz*cs-.01*sn);
   x=w/2+unit*5.85*Math.sin(-50*rad);y=h/2-unit*(.01*cs-dz*sn);
  }
  hot.style.left=Math.min(w-105,Math.max(x,105))+'px';
  hot.style.top=Math.max(6,y-Math.min(h*.225,167))+'px';
 }
 function render(){
  if(K.S.step!=='intro'){hot?.remove();hot=null;}
  const s=K.S,q=R.task(s),step=s.step,obs=step==='observe',paper=q.kind==='paper'&&!s.done;
  const legal=new Set(api.legalActions().map(a=>a.id));
  document.body.dataset.step=s.done?'end':step;
  $('center').hidden=!view||paper;$('listen').hidden=s.done;
  host.hidden=paper;$('paper').hidden=!paper;
  $('trail').replaceChildren();
  for(let i=0;i<6;i++)el($('trail'),'i','',s.open.includes(i)?'lit':i===s.li?'now':'');
  $('phase').textContent=s.done?'Saray • Açık':t(q.phase)+(s.li>=4?'   '+(s.ti+1)+' / '+R.level(s).count:'');
  $('name').textContent=s.done?'Lâl özgür!':q.name;
  $('goal').textContent=s.done?'Altı fener de yanıyor. Işık yolunu, yüzeyi ve görüntüyü değiştirerek geçitleri açtın.':q.kind==='lens'?q.use:q.goal;
  const messages={gauge:'Ölçüm • '+s.probe+'°',intro:'İlk hareket',turn:'Aynayı yönlendir',trace:'İddian • Hayalet ışın',reason:'Gerekçen • Normal',crumple:'Yüzeyi değiştir',fan:'İddian • Işık demeti',bend:'Aynaya biçim ver',size:'Gerekçen • Görüntü boyu',exam:'Bağımsız yanıt'};
  $('caption').textContent=s.done?'Gözlem kaydı':obs?(s.err?'İzleri karşılaştır':'Kanıtın'):messages[step];
  $('card').classList.toggle('error',!!s.err);
  const fb=$('feedback');
  fb.textContent=s.done?(s.mastery[R.LEVELS[4].id]?'İkiz geçidi iki farklı düzende yardımsız açtın.':'İkiz geçitte destek aldın. Yeni bir düzenle yardımsız yeniden deneyebilirsin.'):
   step==='gauge'?(s.probe===measure(s,q)?'İki kol da ışınlarla çakıştı. Aynı açıklık, iki açıyı da ölçüyor!':'Aynadan ışına doğru sürükle. Turkuaz normalin iki yanına aynı açıklıkta birer kol uzat.'):obs?fact(s,q):s.help?q.hint:step==='exam'?'Yardım yok. Sayıyı ve ölçüm başlangıcını birlikte gönder.':
   (step==='trace'&&s.li===0?'Fener kuruldu. ':'')+t(step);
  if(last)fb.dataset.gaConfirmed=last;else delete fb.dataset.gaConfirmed;
  panel.replaceChildren();$('legend').replaceChildren();
  const legend=s.done?['✦  Saray aydınlandı']:q.kind==='lens'?[s.bend<0?'Çukur ayna':s.bend>0?'Tümsek ayna':'Düz ayna',obs?s.far?'Uzak':'Yakın':'┄  Boy tahmini']:q.kind==='foil'?[['Düz folyo','Az kıvrım','Çok kıvrım'][s.rough],s.fan<0?'İz yok':'┄  Tahmin','◆  Kilit']:['➜  Gelen ışın','┄  Tahmin',obs?'┊  Normal':step==='reason'?'┊  Eksenin':'◆  Kilit'];
  for(const line of legend)el($('legend'),'span',line);
  if(s.done){
   const b=el(panel,'button','Yeni düzenek','primary');b.onclick=()=>api.reset(s.seed+1);
  }else if(step==='intro'){
   hot??=button(host,'wind','✦   Feneri kur','primary lampHot');hot.dataset.gaPrompt='wind';placeHot();
  }else if(obs){
   if(legal.has('measure'))button(panel,'measure','Açı pergeli');
   if(legal.has('distance'))button(panel,'distance',s.far?'Aynaya yaklaş':'Aynadan uzaklaş');
   button(panel,s.err?'repair':'next',s.err?'Yeni düzenle onar':s.li===6&&s.ti===1?'Saraya dön':s.li===5&&s.ti===2?'Sınava geç':'Devam et  →','primary');
  }else{
   if(R.ranges[step]){
    const row=el(panel,'div','','row');
    const pair={gauge:['Daralt','Genişlet'],bend:['İçe bük','Dışa bük'],size:['Küçült','Büyüt'],crumple:['Düzleştir','Buruştur'],fan:['Daralt','Yay']}[step]||['←  Sola','Sağa  →'];
    ['left','right'].forEach((id,i)=>{const b=button(row,id,pair[i]);b.disabled=!legal.has(id);if(last==='wind'&&id==='right')b.dataset.gaPrompt=id;});
    const id=legal.has('close')?'close':legal.has('lock')?'lock':'test';
    const b=button(panel,id,{gauge:'Ölçümü bitir',turn:'Aynayı sabitle',trace:'İzi sabitle',crumple:'Yüzeyi sabitle',bend:'Biçimi sabitle',size:'Aynaya bak'}[step]||'✦   Işığı yak','primary');
    if(!legal.has(id)){b.disabled=true;b.removeAttribute('data-ga-action');}
   }
   if(legal.has('check'))button(panel,'check','Yanıtı gönder','primary');
   const secondary=el(panel,'div','','row');
   if(legal.has('back'))button(secondary,'back','Geri al','alt');
   if(legal.has('hint'))button(secondary,'hint',s.li>=4?'İpucu · ustalık dışı':'İpucu','alt');
  }
  if(paper){exam(s,q);return;}
  const sig=[q.id,step==='gauge'?'observe':step,s.history.length,s.done].join();
  if(sig!==signature){signature=sig;stamp=performance.now();}
  if(host.clientWidth!==w||host.clientHeight!==h)resize();
  view?.update(s);draw();
 }
 function resize(){
  w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
  scale=Math.min(w/15,h/10);const d=Math.min(devicePixelRatio,2);
  ink.width=w*d;ink.height=h*d;ctx.setTransform(d,0,0,d,0,0);view?.resize();placeHot();draw();
 }
 function project(x,y,z){return view?view.project(x,y,z):[w/2+x*scale,h*.48+z*scale*.86];}
 function point(a,d=5.85,shift=0){return project(Math.sin(rad*a)*d+shift,1.03,1.6-Math.cos(rad*a)*d);}
 function stroke(p,color,width=3,dash=[],blur=0){
  ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin=ctx.lineCap='round';ctx.setLineDash(dash);ctx.shadowColor=color;ctx.shadowBlur=blur;
  ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.restore();
 }
 function dot([x,y],color,r=6){
  ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=12;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.restore();
 }
 function label([x,y],text,color){
  ctx.save();ctx.font='bold 17px Atkinson, sans-serif';ctx.textAlign='center';ctx.fillStyle='#161f41';const b=ctx.measureText(text).width+20;
  ctx.beginPath();ctx.roundRect(x-b/2,y-15,b,30,10);ctx.fill();ctx.fillStyle=color;ctx.fillText(text,x,y+6);ctx.restore();
 }
 function draw(){
  placeHot();cancelAnimationFrame(anim);if(!w||!K.S||paused||host.hidden)return;
  const s=K.S,q=R.task(s),gauge=s.step==='gauge',obs=s.step==='observe'||gauge,o=point(0,0),age=reduce.matches?5:(performance.now()-stamp)/1000;
  ctx.clearRect(0,0,w,h);
  if(s.done){if(view){
   const rays=Array.from({length:6},(_,i)=>{const side=i<3?-1:1;return project(side*(5.76-(i%3)*.88),.73,2.53+(i%3)*.72);});
   for(const [i,p] of rays.entries()){
    const a=project(0,3.45,1.85),b=[(p[0]+a[0])/2,Math.min(a[1],p[1])-45-i%3*18];
    const path=Array.from({length:40},(_,j)=>{const u=j/39;return p.map((v,k)=>v*(1-u)**2+2*u*(1-u)*b[k]+a[k]*u*u);});
    stroke(path,i%2?mint:gold,2,[2,8],6);dot(a,gold,10);
   }
  }if(!view)label([w/2,h*.45],'✦   ✦   ✦   Lâl özgür   ✦   ✦   ✦',gold);return;}
  if(q.kind==='lens'){
   if(!view){
    label([w/2,h*.12],s.bend>0?'Tümsek':s.bend<0?'Çukur':'Düz',mint);
    stroke(Array.from({length:61},(_,i)=>[w/2+(i-30)*scale/10,h*.78-s.bend*(i-30)**2*.06]),gold,6);
    if(obs){const size=R.image(s.bend,s.far);label([w/2,h*.23],(size<0?'Ters':'Düz')+' • '+(Math.abs(size)>3?'büyük':size===3?'aynı boy':'küçük'),mint);}
   }
   if(s.step==='size'||obs&&!s.far){
    const [x,y]=view?project(0,2.48,1.1):[w/2,h*.5];
    for(const [n,c] of [[3,'#ffffff'],[s.size,purple]]){
     const hh=scale*.34*n,ww=hh*.7;
     stroke([[x-ww,y-hh],[x+ww,y-hh],[x+ww,y+hh],[x-ww,y+hh],[x-ww,y-hh]],c,n===3&&c!==purple?2:4,c===purple?[8,6]:[]);
    }
   }
   return;
  }
  const rough=q.kind==='foil',ray=R.reflect(q.src,s.mirror);
  if(!view){
   for(let i=1;i<=6;i++)stroke(Array.from({length:81},(_,k)=>point(k*4.5,i)),'#7085ad',1);
   stroke([point(s.mirror-90,1.4),point(s.mirror+90,1.4)],mint,9);
   label(point(q.src),'Fener',gold);for(const a of rough?[0,20,-20]:[0])label(point(q.gate+a),'◆',mint);
   label([w/2,h*.09],'Gelme / Yansıma   '+s.board.slice(-3).map(v=>v.incoming+'° / '+v.outgoing+'°').join('   '),mint);
  }
  if(s.li===3)stroke([o,point(q.src)],'#ff829d',9,[4,13]);
  for(const side of rough?[0,-1,1]:[0]){
   const b=point(0,0,side*.19),start=point(q.src,5.85,side*.19);
   stroke([start,b],gold,obs?2.8:2.4,obs?[]:[5,8],5);
   if(!obs){const k=reduce.matches?.6:(age*.48)%1;dot(start.map((v,i)=>v+(b[i]-v)*k),gold,4);}
   if(obs){
    const path=point(ray+side*s.rough*10,5.85,side*.19),k=Math.min(1,Math.max(0,(age-.31)/.39));
    const tip=path.map((v,i)=>b[i]+(v-b[i])*k);
    if(k>0){stroke([b,tip],'#fff6bb',3,[],11);dot(tip,gold,7);}
   }
   if(rough?s.fan>=0&&s.step!=='crumple':['trace','reason','observe'].includes(s.step)&&(s.step!=='trace'||s.touched)){
    const end=point(rough?q.gate+side*s.fan:s.trace,5.85,side*.19);
    stroke([b,end],purple,3.5,[10,8],6);dot(end,purple,5);
   }
  }
  if(s.step==='turn'||s.step==='reason'){
   stroke([point(s.mirror-90,1.93),point(s.mirror+90,1.93)],gold,2.5,[4,4]);
   for(let i=-4;i<=4;i++)for(const sign of [-1,1])dot(point(i*5+sign*90,1.73),i*5===s.mirror?gold:'#aab4d7',i*5===s.mirror?5:2);
  }
  if(s.step==='turn'){
   for(const side of [-1,1]){const p=point(s.mirror+side*90,1.23);dot(p,gold,11);dot(p,'#574271',5);}
  }
  if(!rough&&(s.step==='reason'||obs)){
   const end=point(s.normal,3.74);stroke([o,end],purple,3,[4,7]);dot(end,purple,7);
   if(obs&&age>.62){
    stroke([o,point(s.mirror,3.58)],mint,4,[9,6],4);
    for(const [i,a] of [q.src,ray].entries()){
     const arc=Array.from({length:31},(_,j)=>point(s.mirror+(a-s.mirror)*j/30,1.73));
     stroke(arc,i?mint:gold,4);
     label(point((a+s.mirror)/2,2.55),measure(s,q)+'°',i?mint:gold);
    }
   }
  }
  dot(o,'#fffcdf',7);
  if(gauge){
   for(const sign of [-1,1]){
    const end=point(s.mirror+sign*s.probe,3.75);
    stroke([o,end],s.probe===measure(s,q)?mint:purple,5,[8,5],7);dot(end,purple,11);
   }
  }
  if(obs&&!s.err&&age>.7&&age<2.2){
   const [x,y]=point(q.gate),f=(age-.7)/1.5;ctx.globalAlpha=1-f;
   for(let i=0;i<34;i++){const a=i*2.4;dot([x+Math.cos(a)*f*(65+i*2),y+Math.sin(a)*f*112-68*f+f*f*91],i%2?mint:gold,3+i%3);}
   ctx.globalAlpha=1;
  }
  if(!reduce.matches&&(!obs||age<2.3))anim=requestAnimationFrame(draw);
 }
 const pointers=new Map();
 function coords(e){const b=ink.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
 const dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);
 function setValue(v){
  const s=K.S,r=R.ranges[s.step];if(!r)return;
  const [key,min,max,inc]=r;v=Math.max(min,Math.min(max,Math.round(v/inc)*inc));
  if(v===s[key]&&!s.touched){const dir=v===max?'left':'right';act(dir);}
  for(let i=0;i<50&&s[key]!==v;i++)act(v<s[key]?'left':'right');
 }
 function manipulate(p,entry){
  const s=K.S,q=R.task(s),x=p[0],y=p[1],o=point(0,0);
  const a=view?view.angle(x,y):Math.atan2(x-o[0],(o[1]-y)/.86)/rad;
  if(s.step==='gauge'){if(dist(p,o)>22)setValue(Math.abs(a-s.mirror));}
  else if(['trace','reason'].includes(s.step)){if(dist(p,o)>22)setValue(a);}
  else if(s.step==='turn')setValue(entry.value+(x-entry.start[0])*.21);
  else if(s.step==='crumple')setValue(entry.value+(x-entry.start[0])/65);
  else if(s.step==='fan')setValue(Math.abs(a-q.gate));
  else if(s.step==='bend')setValue(entry.value+(x-entry.start[0])/60);
  else if(s.step==='size')setValue(entry.value+(entry.start[1]-y)/36);
 }
 ink.addEventListener('pointerdown',e=>{
  if(paused)return;ink.setPointerCapture(e.pointerId);const p=coords(e),s=K.S,r=R.ranges[s.step];
  const edit=!!r&&(dist(p,point(0,0))<Math.max(110,scale*2.1)||['bend','size','fan','crumple','gauge'].includes(s.step));
  pointers.set(e.pointerId,{start:p,p,edit,value:r?s[r[0]]:0});
  if(pointers.size>1)pointers.forEach(v=>v.edit=false);
 });
 ink.addEventListener('pointermove',e=>{
  const entry=pointers.get(e.pointerId);if(!entry)return;
  const p=coords(e),old=entry.p;entry.p=p;
  const other=[...pointers.values()].find(v=>v!==entry);
  if(entry.edit)manipulate(p,entry);
  else if(view){view.orbit(p[0]-old[0],p[1]-old[1],other?dist(p,other.p)/Math.max(1,dist(old,other.p)):1);draw();}
 });
 ink.addEventListener('pointerup',e=>{
  const a=pointers.get(e.pointerId),p=coords(e);pointers.delete(e.pointerId);
  if(!a)return;
  if(a.edit||dist(a.start,p)<6&&['trace','reason'].includes(K.S.step))manipulate(p,a);
 });
 ink.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
 $('center').onclick=()=>{view?.center();draw();};
 function save(){
  clearTimeout(timer);if(B.embedded)B.emit('save',{snapshot:api.snapshot()});
  else if(!params.has('seed'))try{localStorage.setItem(key,JSON.stringify(api.snapshot()));}catch{}
 }
 function refresh(){if(!queue){queue=true;queueMicrotask(()=>{queue=false;render();});}}
 function emit(){for(const e of K.S.events)B.emit(e.type,e.payload);}
 K.on((ev,a)=>{
  last=ev==='step'?a.id:'';
  if(ev==='step'){
   emit();clearTimeout(timer);timer=setTimeout(save,280);
   if(last==='listen')read();
   else{
    $('sound').textContent='';
    if(last==='test'){
     audio.play('prism');clearTimeout(delayed);
     delayed=setTimeout(()=>{if(!paused&&K.S.step==='observe')audio.play(K.S.err?'try-again':'unlock');},reduce.matches?100:745);
    }else audio.play(K.S.done?'level-complete':last==='wind'?'whoosh':'select');
   }
  }
  refresh();
 });
 api.structureWitness=()=>({version:1,fill:'G06-02-13',routes:[{seed:K.S.seed,actions:R.solve(R.init(K.S.seed))}]});
 function restore(s){if(s&&R.LEVELS[s.li]&&s.mastery&&s.history&&s.board&&s.open&&typeof s.step==='string')api.restore(s);}
 function start(id){
  const i=R.LEVELS.findIndex(l=>l.id===id);if(i<0)return;
  K.S.unlocked=Math.max(K.S.unlocked,i);R.jumpTo(K.S,i);emit();refresh();
 }
 B.on('init',p=>{muted(!!p.muted);if(p.savedSnapshot)restore(p.savedSnapshot);if(p.startLevelId)start(p.startLevelId);});
 B.on('start',p=>start(p.levelId));B.on('set_muted',p=>muted(!!p.muted));
 B.on('pause',()=>{paused=true;view?.stop(true);audio.setMuted(true);window.speechSynthesis?.cancel();save();});
 B.on('resume',()=>{paused=false;view?.stop(false);muted($('mute').getAttribute('aria-pressed')==='true');draw();});
 addEventListener('pagehide',save);addEventListener('resize',resize);
 function ready(){
  window.__GA__=api;api.reset(Number(params.get('seed'))||1);
 if(!B.embedded&&!params.has('seed'))try{restore(JSON.parse(localStorage.getItem(key)));}catch{}
 resize();render();B.emit('ready',{gaVersion:1,levelIds:R.LEVELS.map(l=>l.id)});B.emit('level_started',{levelId:R.phase(K.S),phase:R.stage(K.S)});
  $('loading').hidden=true;
 }
 function fallback(reason){
  view?.dispose();view=null;document.documentElement.dataset.view='2d';document.documentElement.dataset.reason=String(reason);if(K.S)render();
 }
 if(params.get('view')==='2d')fallback('requested');
 else try{
  const m=await import('./view3d.js');
  view=await m.create(host,reduce,()=>fallback('context-lost'));
  window.__VIEW3D__={camera:view.camera,stats:view.stats,project:view.project};
  document.documentElement.dataset.view='3d';
 }catch(e){fallback(e);}
 ready();
})();