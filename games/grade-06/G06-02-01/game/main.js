(async()=>{
 'use strict';
 const $=id=>document.getElementById(id),R=window.GAME_RULES,P=R.planets,K=window.GAKernel(R),api=K.api,bridge=window.MasalBridge;
 const [t,manifest]=await Promise.all([window.GAI18n,fetch('assets/audio/audio-manifest.json').then(r=>r.json())]);
 const world=$('world'),hot=$('hot'),params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='solar-captain-v2',volumes={sfx:.85,music:.38,ambience:.25};
 const audio=MasalAudio.create({manifest,captionEl:$('caption'),volumes});
 let view,paused=false,muted=false,last='',queued=false,timer,labels=[],ship=[],started=false,lastCaption=0;
 // Instrument results are uncovered one planet at a time while the ship passes by.
 let revealAt=-1e9,revealTimers=[],picked=null,far=false;
 const SHOW=1550,GAP=1000,flying=()=>performance.now()<revealAt+SHOW+2*GAP;
 const fmt=n=>n.toLocaleString('tr-TR');
 const node=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;};
 function button(parent,id,text,cls=''){
   const e=node(parent,'button',text,cls);e.type='button';e.dataset.gaAction=id;
   if(id==='launch'||id==='confirm'&&!R.exam(K.S))e.dataset.gaPrompt=id;
   return e;
 }
 function mute(value){
   muted=!!value;audio.setMuted(muted||paused);$('mute').textContent=t(muted?'muted':'mute');
   $('mute').setAttribute('aria-pressed',String(muted));if(muted)window.speechSynthesis?.cancel();
 }
 // Her ses kendi altyazısını yazar; altyazı yeni hamlede ve görevde silinir, kendiliğinden de kaybolur.
 function sound(id){
   clearTimeout(lastCaption);$('caption').textContent='';
   if(id){audio.play(id);lastCaption=setTimeout(()=>{$('caption').textContent='';},2300);}
 }
 $('mute').onclick=()=>mute(!muted);mute(params.has('mute'));
 $('settings').onclick=()=>$('sound').showModal();
 // Oyun sitede form izni olmayan korumalı çerçevede açılır: pencere form göndererek değil, doğrudan kapanır. Dışına dokunmak da kapatır.
 $('sound-close').onclick=()=>$('sound').close();
 $('sound').onclick=(e)=>{if(e.target===$('sound')){const r=$('sound').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('sound').close();}};
 for(const bus of Object.keys(volumes))$(bus).oninput=()=>audio.setVolume(bus,+$(bus).value/100);
 $('center').onclick=()=>view?.center();
 function speak(){
   if(muted){$('caption').textContent=t('noSound');return;}
   const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>v.localService&&/^tr/i.test(v.lang));
   if(!voice){$('caption').textContent=t('off');return;}
   synth.cancel();const u=new SpeechSynthesisUtterance(['task','goal','feedback',R.exam(K.S)?'paper':'hot'].map(id=>$(id).innerText).join('. '));
   u.lang='tr-TR';u.voice=voice;synth.speak(u);
 }
 window.speechSynthesis?.getVoices();
 function startAudio(){
   if(started||muted||paused)return;
   started=true;audio.loop('orbit');audio.loop('drive');
 }
 addEventListener('pointerdown',startAudio);
 function act(id){if(!paused&&api.legalActions().some(a=>a.id===id))api.step(id);}
 document.addEventListener('click',e=>{const el=e.target.closest('[data-ga-action]');if(el&&!((el.hasAttribute('data-planet')||el.hasAttribute('data-tool'))&&e.detail>0))act(el.dataset.gaAction);});
 const name=i=>P[i].name,names=ids=>ids.map(name).join(' · ');
 function value(i,m){
   return m==='distance'?t('val-distance',{v:fmt(P[i].light)}):m==='size'?t('val-size',{v:fmt(P[i].diameter)}):P[i][m];
 }
 const ICONS={
   surface:'<path d="M16 5h8l4 11H12z"/><path d="M14 16v5h12v-5M14 21l-6 12M26 21l6 12M5 34h6M29 34h6"/>',
   moon:'<circle cx="15" cy="25" r="8"/><circle cx="31" cy="10" r="4"/><path d="M21 6a17 17 0 0 0-11 4M35 18a17 17 0 0 1-5 14"/>',
   ring:'<circle cx="20" cy="20" r="8"/><path d="M12.500 23C5 27 3 30 4.500 31.500 8 35 34 14 35.500 9.500 36 7 32 8 27 12"/>',
   distance:'<circle cx="9" cy="20" r="5"/><path d="M9 8v3M9 29v3M18 14a9 9 0 0 1 0 12M24 10a15 15 0 0 1 0 20M30 6a21 21 0 0 1 0 28"/>',
   size:'<circle cx="20" cy="17" r="10"/><path d="M6 6v29M34 6v29M6 31h28M10 28l-4 3 4 3M30 28l4 3-4 3"/>'};
 window.ORBIT_ICONS=Object.fromEntries(Object.entries(ICONS).map(([k,d])=>[k,'<svg viewBox="0 0 40 40" aria-hidden="true">'+d+'</svg>']));
 act.refresh=()=>refresh();
 const board=window.ORBIT_BOARD({R,t,$,node,button,reduced,still:()=>paused,act});
 const pos=i=>R.ORDER.indexOf(i)+1,LOGGED=['refute','venn','route'];
 function reasonFor(s){
   if(s.sensor!==R.task(s).metric)return t('E_METHOD')+' '+t('what-'+s.sensor);
   const c=R.clue(s);if(!c)return t(s.err);
   if(c.p!==undefined)return t('obs-'+P[c.p][s.sensor],{p:name(c.p)})+' '+t(c.chosen?'isIn':'isOut');
   const k=s.sensor==='size'?'diameter':'light';
   return t('clash-'+s.sensor,{a:name(c.a),b:name(c.b),x:fmt(P[c.a][k]),y:fmt(P[c.b][k])});
 }
 function because(s,q){
   let [a,b]=s.pair;const m=q.metric,k=m==='size'?'diameter':'light';
   const first=m==='distance'||m==='size'?P[a][k]<P[b][k]:['Karasal','Uydulu','Halkalı'].includes(P[a][m]);
   if(!first)[a,b]=[b,a];
   return t('because-'+m,{a:name(a),b:name(b),x:fmt(P[a][k]),y:fmt(P[b][k])});
 }
 function msg(s,q){
   if(s.done)return t(far?'farText':'final');
   if(flying())return t('flying');
   if(s.err)return R.exam(s)?t('examWrong'):reasonFor(s);
   if(s.step==='linked'){
     if(R.exam(s))return t(s.dirty?'examFixed':'paperOk');
     return because(s,q)+' '+(s.dirty?t('fixed'):s.help?t('helped'):s.li?'':t('belt'));
   }
   if(s.marked&&s.ti===0&&!s.prediction&&!s.route.length&&!s.moved)return t('marked',{level:s.marked});
   if(!s.li)return t(s.prediction?'report':'demo');
   if(s.again&&s.ti===0&&!s.prediction&&!s.route.length&&!s.moved)return t('again-old');
   if(R.exam(s))return t('paperGoal');
   if(s.help&&!s.prediction&&s.sensor!==q.metric)return t(q.group?'hintGroup':'hintSort');
   if(s.selected!==null)return t('choose');
   if(last.startsWith('tool-'))return t('what-'+s.sensor)+(s.prediction||(q.group?s.route.length:s.moved)?'':' '+t(q.group?'thenRoute':'thenMove'));
   if(s.prediction)return t(last==='launch'||last===''?'scan':'review');
   if(!s.sensor&&(s.route.length||s.moved))return t('pick');
   return t(q.group?'route':'swap');
 }
 function row(con,label,text,cls=''){const r=node(con,'div','','row '+cls);node(r,'small',t(label));node(r,'strong',text);}
 // Kargo planı: her ayağın yakıtı ve sonrasında kalan yan panelde durur; hangisinin doğru olduğu söylenmez.
 function planList(s,q){
   const con=$('console'),m=s.m,RT=window.ORBIT_ROUTE,V=q.variants[m.v],legs=RT.view(q,m.v,m.legs);
   node(con,'small',t('plan'));
   if(!legs.length)node(con,'div',t('noPlan'),'leg empty');
   legs.forEach((l,n)=>node(con,'div',(n+1)+'. '+(l.back?t('backLeg'):V.crates[l.c].title+(l.pick?' ('+t('pickLeg')+')':''))+' → '+name(l.p)+' · '+t('legFuel',{c:l.cost,n:l.after}),'leg'+(l.after<0?' short':'')));
 }
 function card(con,i,label){
   const c=node(con,'div','','card'),ball=node(c,'i','');ball.style.backgroundImage='url(assets/textures/'+P[i].model+'.webp)';
   const d=node(c,'div','');node(d,'small',label);node(d,'strong',name(i));node(con,'p',P[i].fact,'fact');
 }
 function instrument(s,q){
   const con=$('console');
   if(s.done){
     if(picked===null)node(con,'p',t('touch'),'fact');else card(con,picked,t('journal'));
     return;
   }
   if(R.exam(s)){
     node(con,'small',t('metric'));
     const pick=node(con,'div','','picker');
     for(const m of R.metrics){
       if(s.step==='linked'){if(m===s.sensor)node(pick,'strong',t('col-'+m));continue;}
       const e=m===s.sensor?node(pick,'div','✓ '+t('col-'+m),'chosen'):button(pick,'tool-'+m,t('col-'+m));if(m==='distance')e.classList.add('wide');
     }
     return;
   }
   if(s.step==='linked'){card(con,s.find,t('logged'));return;}
   const ids=q.group?s.route:s.order,now=ids.length?names(ids):t('none');
   row(con,q.group?'routeRow':'orderRow',now);
   if(s.prediction){
     const old=names(q.group?s.prediction.route:s.prediction.order);
     if(old!==now)row(con,'firstRow',old,'old');
   }
 }
 // Her görev aynı üç adımdır; öğrenci hangi adımda olduğunu hep görür.
 function steps(s,q){
   const el=$('steps');el.replaceChildren();el.hidden=s.done||R.exam(s);if(el.hidden)return;
   // İkinci adım yalnız ölçüm doğru aletle yapılmışsa tiklenir.
   const chosen=q.group?s.route.length:s.moved,now=s.step==='linked'?4:s.prediction?(s.sensor===q.metric?3:2):s.li===0||chosen&&s.selected===null?2:1;
   [q.group?'step1g':'step1s','step2','step3'].forEach((k,i)=>{const e=node(el,'div',i+1<now?'✓ '+t(k):i+1+'. '+t(k),i+1<now?'past':i+1===now?'now':'');if(i+1===now)e.setAttribute('aria-current','step');});
   $('rack').classList.toggle('call',now===2&&!s.sensor);
 }
 function rack(s){
   const el=$('rack');el.hidden=s.done||s.step==='linked'||R.exam(s);if(el.hidden)return;
   for(const m of R.metrics){
     const on=m===s.sensor,b=s.li===0||on?node(el,'div','','tool '+(on?'on':'idle')):button(el,'tool-'+m,'','tool');
     b.dataset.tool=m;b.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true">'+ICONS[m]+'</svg>';node(b,'span',t('tool-'+m));
   }
 }
 function drawPaper(s,q){
   const paper=$('paper');paper.replaceChildren();
   node(paper,'h2',t('paper'));
   const table=node(paper,'table',''),head=node(table,'tr','');
   node(head,'th',t('name'));for(const m of R.metrics)node(head,'th',t('col-'+m));
   for(const i of q.planets){
     const line=node(table,'tr','');node(line,'td',name(i));
     for(const m of R.metrics)node(line,'td',m==='distance'?'≈ '+fmt(P[i].light)+' dk':m==='size'?'≈ '+fmt(P[i].diameter)+' km':P[i][m]);
   }
   node(paper,'p',t('schedule'),'note');node(paper,'p',t(q.group?'examGroup':'examSwap'));
   const wrap=node(paper,'div','','answers');
   for(const i of s.order){
     const on=s.route.includes(i)||s.selected===i;
     const label=(q.group?on?'✓ ':'○ ':s.order.indexOf(i)+1+'. ')+name(i);
     if(s.step==='linked')node(wrap,'span',label+'  ');
     else button(wrap,'body-'+i,label,on?'set':'').setAttribute('aria-pressed',String(on));
   }
 }
 function openLog(){
   const box=$('log-table');box.replaceChildren();
   const table=node(box,'table',''),head=node(table,'tr','');
   for(const k of ['name','col-surface','col-moon','col-ring','col-distance','col-size'])node(head,'th',t(k));
   P.forEach((p,i)=>{
     if(i===4){const gap=node(table,'tr','','belt');node(gap,'td',t('belt-name')).colSpan=6;}
     const line=node(table,'tr','',i===2?'home':'');
     for(const v of [p.name,p.surface,p.moon,p.ring,'≈ '+fmt(p.light)+' dk','≈ '+fmt(p.diameter)+' km'])node(line,'td',v);
   });
   // Pencere, telsizden gelen kuralın altına açılır: cümle defter açıkken de okunur.
   const claim=hot.querySelector('.claim'),dialog=$('logbook'),top=claim?Math.ceil(claim.getBoundingClientRect().bottom)+6:0;
   dialog.style.margin=top?top+'px auto auto':'';dialog.style.maxHeight=top?'calc(100dvh - '+(top+4)+'px)':'';
   $('logbook').querySelector('p').textContent=t(K.S.m?.id&&window.ORBIT_MISSIONS.byId(K.S.m.id).kind==='mystery'?'logHelp-probe':'logHelp');
   $('logbook').classList.toggle('probe',!!K.S.m&&window.ORBIT_MISSIONS.byId(K.S.m.id).kind==='mystery');
   dialog.showModal();
 }
 $('log-close').onclick=()=>$('logbook').close();
 function tags(s,q){
   if(s.done){P.forEach((p,i)=>{const e=node(hot,'div',p.name,'star'+(i===picked?' set':'')+(far&&i<4?' gone':''));e.dataset.planet=i;});return;}
   s.order.forEach((i,slot)=>{
     const on=s.route.includes(i)||s.selected===i,paired=s.pair.includes(i);
     const cls=paired?'pair':on?'set':'';
     const label=(q.group?(on?'✓ ':''):slot+1+'. ')+name(i);
     const el=s.step==='linked'||!s.li?node(hot,'div',label,'tag '+cls):button(hot,'body-'+i,label,cls);
     el.dataset.planet=i;
     if(s.sensor&&s.prediction){
       const v=node(el,'small',value(i,s.sensor)),wait=revealAt+SHOW+(s.sensor==='distance'?s.order.filter(x=>P[x].light<P[i].light).length:slot)*GAP-600-performance.now();
       if(wait>0){v.className='late';v.style.animationDelay=wait+'ms';}
     }
     if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(on));
     const was=s.prediction&&(q.group?s.prediction.route.includes(i)&&!s.route.includes(i):s.prediction.order.indexOf(i)!==slot);
     if(was&&s.step!=='linked'){
       const a=node(hot,'div',q.group?t('claim'):t('shadow')+' '+(s.prediction.order.indexOf(i)+1),'ghostmark');
       a.dataset.old=i;
     }
   });
 }
 const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 function layout(points,vehicle){
   labels=points;ship=vehicle;if(K.S.m&&!K.S.done)return;
   const w=world.clientWidth,h=world.clientHeight,floor=$('rack').hidden?12:$('rack').offsetHeight+16;
   for(const el of hot.children){
     const old=el.hasAttribute('data-old'),i=+(old?el.dataset.old:el.dataset.planet);
     const p=points.find(v=>v.i===i);if(!p)continue;
     const off=(p.pad||1.1)*p.r+el.offsetHeight/2+(el.classList.contains('star')?3:9);
     el.style.left=limit(p.x,el.offsetWidth/2+5,w-el.offsetWidth/2-5)+'px';
     el.style.top=limit(p.y+(old?-off:off),el.offsetHeight/2+5,h-el.offsetHeight/2-(el.classList.contains('star')?4:floor))+'px';
   }
 }
 function flat(s){
   const c=$('flat'),ctx=c.getContext('2d'),w=c.width=world.clientWidth,h=c.height=world.clientHeight;
   const pts=[],items=s.done?P.map((_,i)=>i):s.order;
   const dot=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();};
   dot(w*.075,h*.37,h*.115,'#ffbe4e');
   items.forEach((i,j)=>{
     const x=w*(s.done?.2+j*.1:[.31,.55,.8][j]),y=h*(s.done?.4+.12*(j%2):[.29,.51,.3][j]),r=h*(s.done?.038:R.task(s).metric==='size'?.075:i>3?.09:.067);
     pts.push({i,x,y,r,slot:j});ctx.strokeStyle='#6798bd';ctx.beginPath();ctx.ellipse(.075*w,.37*h,x-.075*w,(x-.075*w)*.68,0,0,7);ctx.stroke();
     dot(x,y,r,['#ae9bb1','#fcbd76','#3487fe','#ed7544','#efb06e','#ffdd95','#44d4e7','#358aff'][i]);
     if(i===5||i>3&&(s.done||s.prediction&&s.sensor==='ring')){ctx.beginPath();ctx.ellipse(x,y,r*1.54,r*.45,-.25,0,7);ctx.strokeStyle='#ffce86';ctx.stroke();}
   });
   ctx.fillStyle='#78ffeb';ctx.font='38px system-ui';ctx.fillText('➤',w*.29,h*.68);
   layout(pts,[w*.29,h*.68]);
 }
 function render(){
   queued=false;const s=K.S,q=R.task(s),paper=R.exam(s)&&!s.done;
   document.body.classList.toggle('paper',paper);$('paper').hidden=!paper;
   for(const id of ['hot','console','work','listen','network','radio','helm','rack'])$(id).replaceChildren();
   node($('network'),'span',t('station'));
   P.forEach((p,i)=>{
     const e=node($('network'),'i','',s.log.includes(i)?'on':'');e.title=p.name;
     if(s.log.includes(i))e.style.backgroundImage='url(assets/textures/'+p.model+'.webp)';
   });
   const mission=!s.done&&s.m;
   const museum=!s.done&&q.metric==='size';
   document.body.classList.toggle('museum',museum);document.body.classList.toggle('ended',s.done);
   $('scale').textContent=t(s.done?far?'scaleFar':'scaleFinal':museum?s.prediction&&s.sensor==='size'?'scaleTrue':'scaleExhibit':'scale');
   if(mission){board.rack(s);$('steps').hidden=true;}else{board.clear();rack(s);steps(s,q);}
   $('sector').textContent=s.done?t('opens'):museum?t('exhibit'):t('sector')+pos(s.li)+' / '+R.LEVELS.length;
   $('progress').textContent=s.done?t('guide'):mission?R.level(s).title+' • '+t('missionCount',{n:s.ti+1,all:s.queue.length}):s.ti>=(s.li<4?1:2)?t('retry'):t('phase'+s.li);
   $('task').textContent=s.done?t('end'):q.title;$('goal').textContent=s.done?t('paperDone')+' • '+s.round.map(r=>r.clean?'✓':'↻').join('  '):q.goal;
   $('feedback').textContent=mission?(s.marked&&!s.ti&&!s.m.msg&&s.m.sel===null&&!s.m.picks?.length?t('marked',{level:s.marked}):board.message(s)):msg(s,q);$('feedback').className=flying()?'':(mission?s.m.msg?.bad:s.err)?'alert':s.step==='linked'?'success':'';
   if(last)$('feedback').dataset.gaConfirmed=last;else delete $('feedback').dataset.gaConfirmed;
   $('center').hidden=paper||!view||!!mission;
   if(mission){
     const good=s.round.filter(r=>r.clean).length;
     if(q.kind==='mystery')board.readings(s);else if(q.kind==='route')planList(s,q);else node($('console'),'p',t(LOGGED.includes(q.kind)?'cleanCount-log':'cleanCount',{n:good}),'tally');
     // Kayıt defteri: Kural avı ve İki alanda ilk iki görevde ipucu (açmak kaydedilir); Kayıp sondada görevin verisi.
     const probe=q.kind==='mystery',hinted=LOGGED.includes(q.kind);
     if(!s.m.solved&&(probe||hinted&&(s.m.k<=1||s.m.help))){
       const unused=hinted&&!s.m.help,cls=s.m.wrong?'call':'';
       const b=unused?button($('work'),'log',t('hintLog'),cls):node($('work'),'button',t('logbook'),cls);
       b.type='button';b.id='log-open';b.onclick=openLog;
     }else if($('logbook').open)$('logbook').close();
     board.render(s,view);
   }else{instrument(s,q);if(paper)drawPaper(s,q);else tags(s,q);}
   const work=$('work');
   for(const {id} of api.legalActions()){
     if(id==='listen'){button($('listen'),id,t(id));continue;}
     if(mission){
       if(!['next','hint','fire','holds','sound','lock','send','again','retry','undo','depart'].includes(id)&&!id.startsWith('name-'))continue;
       const label=id.startsWith('name-')?t('crit-'+id.slice(5)):t(id==='hint'&&LOGGED.includes(q.kind)?'hintLog':id==='next'&&q.kind==='route'?'next-route':id);
       button(id==='hint'||q.kind==='route'?work:$('helm'),id,label,id==='hint'?'':id==='undo'||id==='holds'||id.startsWith('name-')?'plain':'prime');continue;
     }
     if(id.startsWith('body-')||id.startsWith('tool-'))continue;
     const key=id==='confirm'&&!s.li?'gotIt':id==='confirm'&&paper?'submit':id==='next'&&paper?(s.ti+1===s.queue.length?'finish':'examNext'):id;
     const utility=id==='hint';
     button(paper||utility?work:$('helm'),id,t(key),utility?'':'prime');
   }
   if(s.done){
     if(view){const b=node($('helm'),'button',t(far?'truthBack':'truth'),'plain');b.id='truth';b.onclick=()=>{far=!far;view.truth(far);refresh();};}
     // Oyunu bitirmiş çocuk (eski kısa sürümün kaydı da) hiç oynamadığı bölümü buradan bulur.
     const fresh=R.ORDER.find(li=>R.LEVELS[li].kind&&!s.passed[R.LEVELS[li].id]&&!s.review[R.LEVELS[li].id]);
     if(fresh!=null)node(work,'button',t('newLevel',{name:R.LEVELS[fresh].title}),'prime').onclick=()=>{far=false;view?.truth(false);picked=null;jump(R.LEVELS[fresh].id);save();};
     node(work,'button',t('reset'),fresh!=null?'plain':'prime').onclick=()=>api.reset(s.seed+1);
   }
   if(mission){if(view)view.update(s,last);else $('flat').getContext('2d').clearRect(0,0,9999,9999);}
   else if(view){view.update(s,last);layout(labels,ship);}else if(!paper)flat(s);
 }
 const touches=new Map(),toolAt=(x,y)=>document.elementFromPoint(x,y)?.closest('button[data-tool]')?.dataset.tool;let drag,pinch=0;
 function hit(x,y){
   const b=world.getBoundingClientRect(),el=document.elementFromPoint(x,y)?.closest('[data-planet]');
   if(el)return +el.dataset.planet;
   return labels.find(p=>Math.hypot(x-b.left-p.x,y-b.top-p.y)<=Math.max(p.r*1.1,28))?.i;
 }
 const spacing=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 world.addEventListener('pointerdown',e=>{
   if((R.exam(K.S)||K.S.m)&&!K.S.done||e.target.closest('#radio,#helm'))return;
   const x=e.clientX,y=e.clientY;
   touches.set(e.pointerId,{x,y});world.setPointerCapture(e.pointerId);
   const tool=toolAt(x,y);if(e.target.closest('#rack')&&!tool){touches.delete(e.pointerId);return;}
   drag={x,y,tool,source:tool?undefined:hit(x,y),moving:false};
   if(touches.size>1){pinch=spacing();drag=null;}
 });
 world.addEventListener('pointermove',e=>{
   const a=touches.get(e.pointerId);if(!a)return;
   const x=e.clientX,y=e.clientY;
   touches.set(e.pointerId,{x,y});
   if(touches.size>1){const d=spacing();if(pinch)view?.magnify(d/pinch);pinch=d;return;}
   if(!drag)return;
   drag.moving||=Math.hypot(x-drag.x,y-drag.y)>9;
   const b=world.getBoundingClientRect();
   const courier=Math.hypot(drag.x-b.left-ship[0],drag.y-b.top-ship[1])<78;
   if(drag.source===undefined&&!drag.tool&&!courier&&drag.moving)view?.rotate(x-a.x,y-a.y);
   else if(drag.moving){
     if(!$('drag')){const ghost=node(world,'div',drag.tool?t('tool-'+drag.tool):drag.source==null?'➤':name(drag.source));ghost.id='drag';}
     $('drag').style.cssText='position:fixed;pointer-events:none;color:#ffe186;background:#15254c;border:2px solid #66ffe8;padding:9px;border-radius:16px;transform:translate(-50%,-50%);left:'+x+'px;top:'+y+'px';
   }
 });
 function release(e){
   const d=drag;touches.delete(e.pointerId);drag=null;$('drag')?.remove();
   if(!d||e.type==='pointercancel')return;
   if(d.tool){act('tool-'+d.tool);return;}
   if(K.S.done){const i=d.moving?null:hit(e.clientX,e.clientY);if(i!=null){picked=i;audio.play('select');refresh();}return;}
   const i=d.moving?hit(e.clientX,e.clientY):d.source;if(i==null)return;
   const s=K.S;
   if(d.moving&&d.source!=null&&d.source!==i&&!R.task(s).group){
     if(s.selected!==null&&s.selected!==d.source)act('body-'+s.selected);
     if(K.S.selected!==d.source)act('body-'+d.source);
   }
   act('body-'+i);
 }
 world.addEventListener('pointerup',release);world.addEventListener('pointercancel',release);
 world.addEventListener('wheel',e=>view?.magnify(Math.exp(-e.deltaY*.001)),{passive:true});
 function save(){
   clearTimeout(timer);
   if(bridge.embedded)bridge.emit('save',{snapshot:api.snapshot()});
   else if(!params.has('seed'))try{localStorage.setItem(key,JSON.stringify(api.snapshot()));}catch{}
 }
 function restore(s){if(s?.version===1&&s.queue&&R.task(s)&&s.mastery&&s.network&&s.log){R.upgrade(s);if(s.step==='wire'){s.step='scan';s.pair=[];}if(s.err==='E_PAIR')s.err=null;api.restore(s);}}
 function relay(){for(const e of K.S.events)bridge.emit(e.type,e.payload);}
 function refresh(){if(!queued){queued=true;queueMicrotask(render);}}
 K.on((ev,a)=>{
   last=ev==='step'?a.id:'';
   if(ev==='step'||ev==='reset'&&window.__GA__){
     relay();clearTimeout(timer);timer=setTimeout(save,260);
     revealTimers.forEach(clearTimeout);revealTimers=[];
     if(ev==='reset'){picked=null;far=false;view?.truth(false);}
     if(last==='launch'&&view&&!reduced.matches){
       revealAt=performance.now();
       for(let i=0;i<3;i++)revealTimers.push(setTimeout(()=>{if(!paused)sound(i<2?'select':K.S.err?'try-again':'reveal');if(i===2)refresh();},SHOW+i*GAP+20));
     }else if(last!=='listen')revealAt=-1e9;
     if(last==='listen'){sound(null);speak();}
     else if(last&&!paused){
       const judged=K.S.events.find(e=>e.type==='attempt');
       // “Harika!” yalnız görev çözülünce söylenir; yarım adım doğruysa sade bir tık sesi çalar.
       sound(K.S.done?'level-complete':K.S.m&&judged?(!judged.payload.correct?'try-again':K.S.m.solved?'correct-big':'select'):last==='launch'?'whoosh':K.S.err&&last==='confirm'?'try-again':last==='confirm'&&K.S.step==='linked'?'correct-big':last.startsWith('body-')?'whoosh':'select');
     }else sound(null);
   }
   refresh();
 });
 api.structureWitness=()=>({version:1,fill:'G06-02-01',routes:[{seed:K.S.seed,actions:R.solve(R.init(K.S.seed))}]});
 function jump(id){
   const i=R.LEVELS.findIndex(l=>l.id===id);if(i<0)return;
   K.S.far=Math.max(K.S.far,R.ORDER.indexOf(i));R.jumpTo(K.S,i);relay();last='';refresh();
 }
 $('levels').onclick=()=>{
   const list=$('map-list');list.replaceChildren();
   R.ORDER.forEach((li,n)=>{
     const l=R.LEVELS[li],open=R.open(K.S,li),b=node(list,'button','',!K.S.done&&li===K.S.li?'current':'');b.type='button';b.disabled=!open;
     node(b,'i',String(n+1));node(b,'span',l.title);node(b,'small',open?K.S.passed[l.id]?t(K.S.shaky[l.id]?'passedShaky':'passed'):K.S.review[l.id]?t('revisit'):'':t('locked'));
     b.onclick=()=>{$('map').close();if(R.jumpTo(K.S,li)){K.S.again=false;relay();last='';picked=null;far=false;view?.truth(false);save();refresh();}};
   });
   // Yarım kalan uçuş planı başka bölüme geçince silinir: önce söylenir.
   if(K.S.m?.legs?.length&&!K.S.m.solved)node(list,'p',t('planLost'),'plan-lost');
   $('map').showModal();
 };
 $('map-close').onclick=()=>$('map').close();
 bridge.on('init',p=>{mute(p.muted);if(p.savedSnapshot)restore(p.savedSnapshot);if(p.startLevelId)jump(p.startLevelId);});
 bridge.on('start',p=>{if(p.levelId)jump(p.levelId);});
 bridge.on('set_muted',p=>mute(p.muted));bridge.on('pause',()=>{paused=true;audio.setMuted(true);window.speechSynthesis?.cancel();view?.stop(true);save();});
 bridge.on('resume',()=>{paused=false;mute(muted);view?.stop(false);});
 addEventListener('pagehide',save);addEventListener('resize',()=>view?view.resize():render());
 api.reset(+params.get('seed')||1);
 const wanted=R.LEVELS.findIndex(l=>l.id===params.get('level'));
 if(!bridge.embedded&&!params.has('seed'))try{restore(JSON.parse(localStorage.getItem(key)));}catch{}
 // Yerel deneme: ?level=G06-02-01-L09 bölümü doğrudan açar.
 if(!bridge.embedded&&wanted>=0)jump(params.get('level'));
 window.__GA__=api;window.__VIEW3D__={camera:()=>view?.camera(),scene:()=>view?.stats(),stats:()=>view?.stats(),points:()=>({labels,ship})};
 bridge.emit('ready',{gaVersion:1,levelIds:R.LEVELS.map(l=>l.id)});
 bridge.emit('level_started',{levelId:R.phase(K.S),phase:R.level(K.S).phase});
 function fallback(why){view?.dispose();view=null;$('flat').hidden=false;document.documentElement.dataset.view='2d';document.documentElement.dataset.viewReason=String(why);render();}
 if(params.get('view')==='2d')fallback('2d');
 else try{
   const m=await import('./view3d.js');view=await m.create(world,reduced,layout,fallback);
   $('flat').hidden=true;document.documentElement.dataset.view='3d';view.stop(paused);render();
 }catch(e){fallback(e);}
})();
