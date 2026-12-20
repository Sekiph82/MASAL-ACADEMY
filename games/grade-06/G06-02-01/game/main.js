(async()=>{
 'use strict';
 const $=id=>document.getElementById(id),R=window.GAME_RULES,P=R.planets,K=window.GAKernel(R),api=K.api,bridge=window.MasalBridge;
 const [t,manifest]=await Promise.all([window.GAI18n,fetch('assets/audio/audio-manifest.json').then(r=>r.json())]);
 const world=$('world'),hot=$('hot'),params=new URLSearchParams(location.search),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const key='solar-captain-v1',volumes={sfx:.85,music:.38,ambience:.25};
 const audio=MasalAudio.create({manifest,captionEl:$('caption'),volumes});
 let view,paused=false,muted=false,last='',queued=false,timer,labels=[],ship=[],started=false,lastCaption=0;
 const node=(parent,tag,text,cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;};
 function button(parent,id,text,cls=''){
   const e=node(parent,'button',text,cls);e.type='button';e.dataset.gaAction=id;
   if(id==='launch'||K.S.li===0&&id==='confirm')e.dataset.gaPrompt=id;
   return e;
 }
 function mute(value){
   muted=!!value;audio.setMuted(muted||paused);$('mute').textContent=t(muted?'muted':'mute');
   $('mute').setAttribute('aria-pressed',String(muted));if(muted)window.speechSynthesis?.cancel();
 }
 $('mute').onclick=()=>mute(!muted);mute(params.has('mute'));
 $('settings').onclick=()=>$('sound').showModal();
 for(const bus of Object.keys(volumes))$(bus).oninput=()=>audio.setVolume(bus,+$(bus).value/100);
 $('center').onclick=()=>view?.center();
 function speak(){
   if(muted){$('caption').textContent=t('noSound');return;}
   const synth=window.speechSynthesis,voice=synth?.getVoices().find(v=>v.localService&&/^tr/i.test(v.lang));
   if(!voice){$('caption').textContent=t('off');return;}
   synth.cancel();const u=new SpeechSynthesisUtterance(['goal','feedback','console',R.exam(K.S)?'paper':'hot'].map(id=>$(id).innerText).join('. '));
   u.lang='tr-TR';u.voice=voice;synth.speak(u);
 }
 window.speechSynthesis?.getVoices();
 function startAudio(){
   if(started||muted||paused)return;
   started=true;audio.loop('orbit');audio.loop('drive');
 }
 addEventListener('pointerdown',startAudio);
 function act(id){if(!paused&&api.legalActions().some(a=>a.id===id))api.step(id);}
 document.addEventListener('click',e=>{const el=e.target.closest('[data-ga-action]');if(el&&!(el.hasAttribute('data-planet')&&e.detail>0))act(el.dataset.gaAction);});
 const name=i=>P[i].name,names=ids=>ids.map(name).join(' · ');
 function value(i,m){
   const v=P[i][m];
   return typeof v==='number'?t(m==='size'?'rank':m)+' '+v:v;
 }
 function msg(s,q){
   if(s.done)return t('final');
   if(s.err)return t(s.err);
   if(s.step==='linked')return t(s.dirty||s.help?'fixed':R.exam(s)?'paperOk':!s.li?'belt':s.li===3?'v1':'recap');
   if(!s.li)return t(s.prediction?'report':'demo');
   if(s.help&&!s.prediction)return t(q.group?'hintGroup':'hintSort');
   if(R.exam(s))return t('paperGoal');
   if(s.step==='wire')return t(s.pair.length===2?'pairReady':q.group?'wireGroup':'wireSort');
   if(s.selected!==null)return t('choose');
   if(s.prediction)return t('scan');
   if(!s.sensor&&(s.route.length||s.moved))return t('turn');
   return t(q.group?'route':'swap');
 }
 function instrument(s,q){
   const con=$('console');
   if(s.done){node(con,'small',t('extra'));if(s.mastery[R.LEVELS[4].id])node(con,'p',t('master'));return;}
   const ids=q.group?s.route:s.order;
   const locked=s.li===0||s.step==='linked';
   node(con,'small',t(R.exam(s)?'metric':s.li===0?'model':'reason'));
   const dial=node(con,'div','');dial.id='dial';
   if(!locked)button(dial,'dial-left','‹').setAttribute('aria-label',t('dialPrev'));
   node(dial,'strong',t(s.sensor||'na'));
   if(!locked)button(dial,'dial-right','›').setAttribute('aria-label',t('dialNext'));
   if(s.prediction&&!R.exam(s)){
     const before=s.prediction;
     node(con,'small',t('claim')+' • '+t(before.sensor)+' / '+names(q.group?before.route:before.order)).id='reason';
   }
   if(s.pair.length===2&&s.sensor){
     node(con,'small',s.pair.map(i=>name(i)+' · '+value(i,s.sensor)).join(' ↔ '));
   }else node(con,'small',q.group?(ids.length?q.group+' → '+names(ids):t('none')):t(q.metric==='distance'?'near':'small')+' → '+names(ids));
 }
 function drawPaper(s,q){
   const paper=$('paper');paper.replaceChildren();
   node(paper,'h2',t('paper'));node(paper,'p',t('schedule'));
   const table=node(paper,'table',''),head=node(table,'tr','');
   for(const v of ['name','surface','moon','ring','index','volume'])node(head,'th',t(v));
   for(const i of q.planets){
     const row=node(table,'tr','');
     for(const v of ['name',...R.metrics])node(row,'td',P[i][v]);
   }
   node(paper,'p',t('examText'));
   const wrap=node(paper,'div','');
   for(const i of s.order){
     const on=s.route.includes(i)||s.selected===i;
     const label=(q.group?on?'✓ ':'○ ':s.order.indexOf(i)+1+'. ')+name(i);
     if(s.step==='linked')node(wrap,'span',label+'  ');
     else button(wrap,'body-'+i,label,on?'set':'').setAttribute('aria-pressed',String(on));
   }
 }
 function tags(s,q){
   if(s.done)return;
   s.order.forEach((i,slot)=>{
     const on=s.route.includes(i)||s.selected===i,paired=s.pair.includes(i);
     const cls=paired?'pair':on?'set':'';
     const label=(q.group?(on?'⚑ ':''):slot+1+' · ')+name(i);
     const el=s.step==='linked'||!s.li?node(hot,'div',label,'tag '+cls):button(hot,'body-'+i,label,cls);
     el.dataset.planet=i;
     if(s.sensor&&s.prediction)node(el,'small',value(i,s.sensor));
     if(el.tagName==='BUTTON')el.setAttribute('aria-pressed',String(s.step==='wire'?paired:on));
     if(s.prediction&&s.step!=='linked'&&(q.group?s.prediction.route.includes(i):true)){
       const a=node(hot,'div',q.group?'⚑ '+t('claim'):t('shadow')+' '+(s.prediction.order.indexOf(i)+1),'ghostmark');
       a.dataset.old=i;
     }
   });
 }
 const limit=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 function layout(points,vehicle){
   labels=points;ship=vehicle;
   const w=world.clientWidth,h=world.clientHeight;
   for(const el of hot.children){
     const old=el.hasAttribute('data-old'),i=+(old?el.dataset.old:el.dataset.planet);
     const p=points.find(v=>v.i===i);if(!p)continue;
     const off=(i===5?1.56:1.1)*p.r+el.offsetHeight/2+9;
     el.style.left=limit(p.x,el.offsetWidth/2+5,w-el.offsetWidth/2-5)+'px';
     el.style.top=limit(p.y+(old?-off:off),el.offsetHeight/2+5,h-el.offsetHeight/2-30)+'px';
   }
 }
 function flat(s){
   const c=$('flat'),ctx=c.getContext('2d'),w=c.width=world.clientWidth,h=c.height=world.clientHeight;
   const pts=[],items=s.done?P.map((_,i)=>i):s.order;
   const dot=(x,y,r,col)=>{ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();};
   dot(w*.075,h*.37,h*.115,'#ffbe4e');
   items.forEach((i,j)=>{
     const x=w*(s.done?.2+j*.1:[.31,.55,.8][j]),y=h*(s.done?.4+.12*(j%2):[.29,.51,.3][j]),r=h*(s.done?.038:i>3?.09:.067);
     pts.push({i,x,y,r,slot:j});ctx.strokeStyle='#6798bd';ctx.beginPath();ctx.ellipse(.075*w,.37*h,x-.075*w,(x-.075*w)*.68,0,0,7);ctx.stroke();
     dot(x,y,r,['#ae9bb1','#fcbd76','#3487fe','#ed7544','#efb06e','#ffdd95','#44d4e7','#358aff'][i]);
     if(i>3){ctx.beginPath();ctx.ellipse(x,y,r*1.54,r*.45,-.25,0,7);ctx.strokeStyle='#ffce86';ctx.stroke();}
   });
   ctx.fillStyle='#78ffeb';ctx.font='38px system-ui';ctx.fillText('➤',w*.29,h*.74);
   layout(pts,[w*.29,h*.74]);
 }
 function render(){
   queued=false;const s=K.S,q=R.task(s),paper=R.exam(s)&&!s.done;
   document.body.classList.toggle('paper',paper);$('paper').hidden=!paper;
   for(const id of ['hot','console','work','listen','network','radio','helm'])$(id).replaceChildren();
   $('network').textContent=t('station')+'  ';
   for(let i=0;i<8;i++)node($('network'),'i','',i<s.network.length?'on':'');
   const museum=!s.done&&q.metric==='size';
   document.body.classList.toggle('museum',museum);
   $('scale').textContent=t(museum?'scaleExhibit':'scale');
   $('sector').textContent=s.done?t('opens'):museum?t('exhibit'):t('sector')+String(s.li+1).padStart(2,'0');
   $('progress').textContent=s.done?t('guide'):s.ti>=(s.li<4?1:2)?t('retry'):'0'+(s.li+1)+'   /   '+t('phase'+s.li);
   $('task').textContent=s.done?t('end'):q.title;$('goal').textContent=s.done?t('paperDone')+' • '+s.round.map(r=>r.clean?'✓':'↻').join('  '):q.goal;
   $('feedback').textContent=msg(s,q);$('feedback').className=s.err?'alert':s.step==='linked'?'success':'';
   if(last)$('feedback').dataset.gaConfirmed=last;else delete $('feedback').dataset.gaConfirmed;
   $('center').hidden=paper||!view;
   instrument(s,q);
   if(paper)drawPaper(s,q);else tags(s,q);
   const work=$('work');
   for(const {id} of api.legalActions()){
     if(id.startsWith('body-')||id.startsWith('dial-'))continue;
     if(id==='listen'){button($(paper?'listen':'radio'),id,t(id));continue;}
     const key=id==='launch'&&!s.li?'first':id==='confirm'&&paper?'submit':id==='next'&&paper?(s.ti+1===s.queue.length?'finish':'examNext'):id;
     const utility=id==='hint'||id==='edit';
     button(paper||utility?work:$('helm'),id,t(key),utility?'':'prime');
   }
   if(s.done)node(work,'button',t('reset'),'prime').onclick=()=>api.reset(s.seed+1);
   if(view){view.update(s,last);layout(labels,ship);}else if(!paper)flat(s);
 }
 const touches=new Map();let drag,pinch=0;
 function hit(x,y){
   const b=world.getBoundingClientRect(),el=document.elementFromPoint(x,y)?.closest('[data-planet]');
   if(el)return +el.dataset.planet;
   return labels.find(p=>Math.hypot(x-b.left-p.x,y-b.top-p.y)<=Math.max(p.r*1.1,28))?.i;
 }
 const spacing=()=>{const [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y);};
 world.addEventListener('pointerdown',e=>{
   if(R.exam(K.S)&&!K.S.done||e.target.closest('#radio,#helm'))return;
   const x=e.clientX,y=e.clientY;
   touches.set(e.pointerId,{x,y});world.setPointerCapture(e.pointerId);
   drag={x,y,source:hit(x,y),moving:false};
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
   if(drag.source===undefined&&!courier&&drag.moving)view?.rotate(x-a.x,y-a.y);
   else if(drag.moving){
     if(!$('drag')){const ghost=node(world,'div',drag.source==null?'➤':name(drag.source));ghost.id='drag';}
     $('drag').style.cssText='position:fixed;pointer-events:none;color:#ffe186;background:#15254c;border:2px solid #66ffe8;padding:9px;border-radius:16px;transform:translate(-50%,-50%);left:'+x+'px;top:'+y+'px';
   }
 });
 function release(e){
   const d=drag;touches.delete(e.pointerId);drag=null;$('drag')?.remove();
   if(!d||e.type==='pointercancel'||K.S.done)return;
   const i=d.moving?hit(e.clientX,e.clientY):d.source;if(i==null)return;
   const s=K.S;
   if(d.moving&&d.source!=null&&d.source!==i&&(s.step==='wire'||!R.task(s).group)){
     if(s.step==='wire'&&s.pair.length){act('edit');act('wire');}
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
 function restore(s){if(s?.version===1&&s.queue&&R.task(s)&&s.mastery&&s.network)api.restore(s);}
 function relay(){for(const e of K.S.events)bridge.emit(e.type,e.payload);}
 function refresh(){if(!queued){queued=true;queueMicrotask(render);}}
 K.on((ev,a)=>{
   last=ev==='step'?a.id:'';
   if(ev==='step'||ev==='reset'&&window.__GA__){
     relay();clearTimeout(timer);timer=setTimeout(save,260);
     if(last==='listen')speak();
     else if(last&&!paused){
       audio.play(K.S.done?'level-complete':K.S.err?'try-again':last==='launch'?'reveal':last==='confirm'?'correct-big':last.startsWith('body-')?'whoosh':'select');
       clearTimeout(lastCaption);lastCaption=setTimeout(()=>{$('caption').textContent='';},2300);
     }
   }
   refresh();
 });
 api.structureWitness=()=>({version:1,fill:'G06-02-01',routes:[{seed:K.S.seed,actions:R.solve(R.init(K.S.seed))}]});
 function jump(id){
   const i=R.LEVELS.findIndex(l=>l.id===id);if(i<0)return;
   K.S.unlocked=Math.max(i,K.S.unlocked);R.jumpTo(K.S,i);relay();last='';refresh();
 }
 bridge.on('init',p=>{mute(p.muted);if(p.savedSnapshot)restore(p.savedSnapshot);if(p.startLevelId)jump(p.startLevelId);});
 bridge.on('start',p=>{if(p.levelId)jump(p.levelId);});
 bridge.on('set_muted',p=>mute(p.muted));bridge.on('pause',()=>{paused=true;audio.setMuted(true);window.speechSynthesis?.cancel();view?.stop(true);save();});
 bridge.on('resume',()=>{paused=false;mute(muted);view?.stop(false);});
 addEventListener('pagehide',save);addEventListener('resize',()=>view?view.resize():render());
 api.reset(+params.get('seed')||1);
 if(!bridge.embedded&&!params.has('seed'))try{restore(JSON.parse(localStorage.getItem(key)));}catch{}
 window.__GA__=api;window.__VIEW3D__={camera:()=>view?.camera(),stats:()=>view?.stats(),points:()=>({labels,ship})};
 bridge.emit('ready',{gaVersion:1,levelIds:R.LEVELS.map(l=>l.id)});
 bridge.emit('level_started',{levelId:R.phase(K.S),phase:R.level(K.S).phase});
 function fallback(why){view?.dispose();view=null;$('flat').hidden=false;document.documentElement.dataset.view='2d';document.documentElement.dataset.viewReason=String(why);render();}
 if(params.get('view')==='2d')fallback('2d');
 else try{
   const m=await import('./view3d.js');view=await m.create(world,reduced,layout,fallback);
   $('flat').hidden=true;document.documentElement.dataset.view='3d';view.stop(paused);render();
 }catch(e){fallback(e);}
})();
