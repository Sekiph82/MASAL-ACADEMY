(async()=>{
 'use strict';
 const t=await window.GAI18n,R=window.GAME_RULES,K=window.GAKernel(R),api=K.api,bridge=window.MasalBridge;
 const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
 const world=$('world'),hot=$('hot'),work=$('work'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const fmt=R.fmt, sign=q=>({lt:'<',eq:'=',gt:'>'})[R.relation(q)];
 const key='sink-float-v1';let muted=params.has('mute'),paused=false,view=null,last='',queued=false,saveTimer,audio,readAgain=false;
 function tone(f,d=.12,delay=0){
   if(muted||paused||params.has('fast'))return;
   try{audio??=new AudioContext();const osc=audio.createOscillator(),g=audio.createGain(),at=audio.currentTime+delay;
     osc.frequency.value=f;g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.07,at+.012);
     g.gain.exponentialRampToValueAtTime(.0001,at+d);osc.connect(g).connect(audio.destination);osc.start(at);osc.stop(at+d+.015);
   }catch{/* Silent devices retain all visual cues. */}
 }
 function setMute(value){muted=value;$('mute').textContent=t(muted?'muted':'mute');$('mute').setAttribute('aria-pressed',String(muted));if(muted)audio?.suspend();else audio?.resume();}
 $('mute').onclick=()=>setMute(!muted);setMute(muted);
 function el(parent,tag,txt,css=''){
   const e=document.createElement(tag);e.className=css;e.textContent=txt;parent.append(e);return e;
 }
 function btn(parent,id,txt,css='',label){
   const e=el(parent,'button',txt,css);e.type='button';
   if(id?.startsWith('key-'))e.setAttribute('aria-keyshortcuts',id==='key-del'?'Backspace':id.slice(4));
   if(id==='check')e.setAttribute('aria-keyshortcuts','Enter');
   if(id)e.dataset.gaAction=id;if(label)e.setAttribute('aria-label',label);return e;
 }
 function act(id){if(!paused)api.step(id);}
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-ga-action]');if(b)act(b.dataset.gaAction);
 });
 document.addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   const id=/^[0-9]$/.test(e.key)?'key-'+e.key:['.',','].includes(e.key)?'key-,':e.key==='Backspace'?'key-del':e.key==='Enter'?'check':null;
   if(id&&api.legalActions().some(a=>a.id===id)){e.preventDefault();act(id);}
 });
 $('center').onclick=()=>view?.center();
 $('fold').setAttribute('aria-label',t('fold'));
 function fold(v){document.body.classList.toggle('fold',v);$('fold').textContent=v?'❮':'❯';$('fold').setAttribute('aria-expanded',String(!v));resize();}
 $('fold').onclick=()=>fold(!document.body.classList.contains('fold'));
 function annotate(e,x,y,z,dy=0){e.point=[x,y,z,dy];return e;}
 function place(){
   for(const e of hot.children){
     if(!e.point)continue;
     const [x,y,z,dy]=e.point,w=world.clientWidth,h=world.clientHeight;
     let [a,b]=view?view.project(x,y,z):[(x+6)/12*w,(.66-y*.12)*h];
     if(e.classList.contains('flag')){
       const center=view?view.project(3.32,1.65,.02):[w*.73,h*.43];
       a=center[0]+Math.min(155,w*.145);b=Math.max(100,Math.min(h-170,center[1]))+dy*Math.max(54,Math.min(96,h*.115));
     }
     e.style.left=Math.min(w-e.offsetWidth/2-7,Math.max(e.offsetWidth/2+7,a))+'px';
     e.style.top=Math.min(h-e.offsetHeight/2-$('guide').offsetHeight-25,Math.max(e.offsetHeight/2+7,b))+'px';
   }
 }
 function explain(q){
   return t(q.id==='SF-06'?'lake':({float:'whyFloat',stay:'whyStay',sink:'whySink'})[q.result]);
 }
 function feedback(s,q){
   const m=q.phase==='model';
   if(s.done)return t('recapMsg');
   if(s.err)return t(s.err,{why:explain(q),sign:sign(q),d:fmt(q.d)});
   if(s.help&&last==='hint')return q.hint;
   if(readAgain)return q.cue;
   return {weigh:t(m?'intro':'start'),immerse:t(m?'weighed':'weighedShort',{m:q.m}),
     read:t(m?'readM':'read'),divide:t(m?'divideM':q.phase==='independent'?'divideI':'divide'),
     compare:t(m?'evidenceM':'evidence'),relate:t(m?'relateM':'relate'),
     flag:t(s.flag?'pinned':m?'plantM':'plant'),observe:t('observe',{why:explain(q),d:fmt(q.d),sign:sign(q)})}[s.step];
 }
 function line(parent,k,v,id,css=''){
   const row=id?btn(parent,id,'','line '+css):el(parent,'div','','line '+css);
   el(row,'span',({mass:'m · ',volume:'V · ',density:'d · '})[k]?({mass:'m · ',volume:'V · ',density:'d · '})[k]+t(k):t(k));el(row,'b',v);return row;
 }
 function ruler(q){
   const gauge=$('gauge');gauge.hidden=false;gauge.replaceChildren();
   el(gauge,'b',t('meter')+' · cm³');const tube=el(gauge,'div','','tube');
   el(tube,'em','').style.height=q.v/1.6+'%';
   for(let i=0;i<=16;i++){const tick=el(tube,'i','');tick.style.bottom=i*6.25+'%';if(!(i%2))el(tick,'span',i*10);}
 }
 function render(){
   const s=K.S,q=R.task(s),kind=s.step,calc=['read','divide'].includes(kind);
   if(document.body.classList.contains('fold')&&last&&last!=='listen')fold(false);
   document.body.classList.toggle('calc',calc);document.body.dataset.step=kind;
   work.replaceChildren();hot.replaceChildren();$('tools').replaceChildren();$('trail').replaceChildren();$('gauge').hidden=true;
   $('feedback').textContent=feedback(s,q);$('guide').className=s.err?'warn':kind==='observe'?'ok':'';
   if(last)$('feedback').dataset.gaConfirmed=last;else delete $('feedback').dataset.gaConfirmed;
   $('progress').textContent=t('count',{n:s.ti+1,phase:t(q.phase)});
   $('sample').textContent=s.done?t('recap'):q.name;
   $('goal').textContent=s.done?t('done'):kind==='weigh'?q.cue:t(({immerse:'measure',read:'meter',divide:'density',compare:'bind',relate:'bind',flag:'signal',observe:'result'})[kind]);
   for(let i=0;i<6;i++)el($('trail'),'span',i+1,i<s.ti||s.done?'past':i===s.ti?'current':'');
   if(s.done){
     el(work,'p',t('summary',{n:s.records.filter(r=>r.independent).length}),'won');
     const again=btn(work,null,t('restart'),'primary');again.dataset.gaRestart='';again.dataset.gaUi='restart';
     again.onclick=()=>api.reset(Number(params.get('seed'))||1);
   }else{
     if(kind==='weigh'||kind==='immerse'){
       const weigh=kind==='weigh';
       const b=btn(hot,kind,t(kind));b.dataset.gaPrompt=kind;
       if(weigh)annotate(b,-2.86,.92,.72);
       else {annotate(b,-.46,2.94,-.2);annotate(el(hot,'span',q.m+' g','tag'),-3.51,2.66,-.22);}
     }
     if(calc){
       if(kind==='read')ruler(q);
       const f=el(work,'div','','formula');
       if(kind==='divide'){
         btn(f,'flip',s.reverse?q.v+' ÷ '+q.m:q.m+' ÷ '+q.v,'',t('flip'));
         el(f,'span','=');
       }else el(f,'b',t('volume'));
       el(f,'output',s.input||'…');
       if(kind==='read')el(f,'span','cm³');
       else btn(f,'unit',['g','cm³','g/cm³'][s.unit],'',t('unit'));
       const pad=el(work,'div','');pad.id='pad';pad.setAttribute('aria-label',t('keys'));
       for(const k of ['1','2','3','4','5','6','7','8','9','del','0',','])btn(pad,'key-'+k,k==='del'?'⌫':k,'',k==='del'?t('del'):null);
       btn(work,'check',t(kind==='read'?'check':'calculate'),'primary');
       if(kind==='divide')annotate(el(hot,'span',(q.phase==='model'?'d = m / V      ·      ':'')+q.m+' g   •   '+q.v+' cm³','tag'),-1.16,3.04,-.1);
     }else{
       const ledger=el(work,'div','','ledger'),bind=kind==='compare';
       if(bind){
         el(ledger,'p',t('evidenceLabel'));
         for(const [id,letter,label,x,y,z] of [['use-m','m','mass',-2.68,2.85,-.2],['use-v','V','volume',.76,2.26,-.29],['use-d','d','density',3.32,4.46,.02]]){
           annotate(btn(hot,id,letter,'chip',t(label)),x,y,z);
         }
       }
       line(ledger,'mass',kind==='weigh'?'—':q.m+' g',null);
       line(ledger,'volume',['weigh','immerse'].includes(kind)?'—':q.v+' cm³',null);
       line(ledger,'density',['weigh','immerse'].includes(kind)?'—':fmt(q.d)+' g/cm³',null);
       line(ledger,'water','1 g/cm³',null,'sea');
       if(kind==='relate'){
         const rack=el(work,'div','','scale');
         el(rack,'b',fmt(q.d));btn(rack,'turn',['=','>','<'][s.sign],'',t('turn'));el(rack,'b','1');
         btn(work,'check',t('compare'),'primary');
       }
       if(kind==='flag'){
         ['float','stay','sink'].forEach((p,i)=>{
           const b=annotate(btn(hot,'flag-'+p,'⚑  '+t(p),'flag'+(s.flag===p?' picked':'')),3,2,0,i-1);
           b.setAttribute('aria-pressed',String(s.flag===p));
         });
         if(s.flag)btn(work,'release',t('release'),'primary');
       }
       if(kind==='observe'){
         if(!s.err)annotate(el(hot,'span','✦  '+t('written')+'  ✓','cheer'),3.32,3.72,.28);
         el(work,'p',t('flag')+' · '+t(s.flag)+'   /   '+t('result')+' · '+t(q.result),s.err?'':'won');
         btn(work,s.err?'retry':'next',t(s.err?'retry':s.ti===5?'finish':'next'),'primary');
       }
       if(kind==='weigh')el(work,'p',q.id==='SF-02'?t('pair'):t('controls'));
     }
     if(api.legalActions().some(a=>a.id==='hint'))btn($('tools'),'hint',t('hint'));
     btn($('tools'),'listen',t('listen'));
   }
   if(view)view.update(s);else fallback();
   place();
 }
 function fallback(){
   const c=$('stage'),g=c.getContext('2d'),s=K.S,q=R.task(s);
   c.width=1000;c.height=650;
   g.fillStyle='#74d8dc';g.fillRect(0,0,1000,650);
   g.fillStyle='#efa865';g.fillRect(0,400,1000,260);
   function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h);}
   const dark='#10364b';rect(560,190,360,250,'#088abe');rect(565,185,350,12,'#d6ffff');
   rect(175,210,14,190,dark);rect(70,210,225,15,dark);rect(70,225,9,91,dark);rect(288,225,9,91,dark);
   rect(30,310,93,14,'#ffe156');rect(244,310,93,14,'#ffe156');rect(390,233,115,167,'#109bc9');
   g.fillStyle=dark;g.font='bold 24px system-ui';g.fillText(q.name,55,70);g.fillText(t('water'),645,166);
   const [x,y]=s.step==='weigh'?[168,458]:s.step==='immerse'?[77,282]:s.step==='read'?[444,315]:s.step==='observe'?[697,{float:190,stay:308,sink:412}[q.result]]:[697,100];
   g.beginPath();g.ellipse(x,y,47,26,0,0,7);g.fillStyle='#fa9b37';g.fill();g.lineWidth=5;g.strokeStyle=dark;g.stroke();
   if(s.flag){g.fillStyle='#ffe147';g.font='bold 40px system-ui';g.fillText('⚑',600,{float:200,stay:320,sink:430}[s.flag]);}
 }
 function resize(){view?.resize();place();}
 addEventListener('resize',resize);
 function save(){
   clearTimeout(saveTimer);
   if(bridge.embedded)bridge.emit('save',{snapshot:api.snapshot()});
   else if(!params.has('seed'))try{localStorage.setItem(key,JSON.stringify(api.snapshot()));}catch{/* optional storage */}
 }
 function relay(){for(const e of K.S.events)bridge.emit(e.type,e.payload);}
 function refresh(){if(!queued){queued=true;queueMicrotask(()=>{queued=false;render();});}}
 K.on((ev,a)=>{
   last=ev==='step'?a.id:'';readAgain=last==='listen'&&!readAgain;
   if(ev==='step'||(ev==='reset'&&window.__SINK__)){
     relay();clearTimeout(saveTimer);saveTimer=setTimeout(save,260);
     if(last==='release'){tone(311,.13);tone(207,.18,.08);if(!K.S.err){tone(660,.19,.74);tone(990,.26,.88);}}
     else if(last)tone(K.S.err?245:last.startsWith('key-')?510:730,.075);
   }
   refresh();
 });
 api.structureWitness=()=>{const seed=K.S.seed;return {version:1,fill:'G06-02-17',routes:[{seed,actions:R.solve(R.init(seed))}]};};
 function restore(s){if(s&&s.order?.length===6&&R.task(s)&&s.records&&typeof s.step==='string')api.restore(s);}
 bridge.on('init',p=>{setMute(!!p.muted);if(p.savedSnapshot)restore(p.savedSnapshot);if(p.startLevelId===R.LEVELS[0].id)api.reset(K.S.seed);});
 bridge.on('start',p=>{if(p.levelId===R.LEVELS[0].id)api.reset(K.S.seed);});
 bridge.on('set_muted',p=>setMute(p.muted));
 bridge.on('pause',()=>{paused=true;view?.stop(true);audio?.suspend();save();});
 bridge.on('resume',()=>{paused=false;view?.stop(false);if(!muted)audio?.resume();});
 addEventListener('pagehide',save);
 window.__GA__=api;
 api.reset(Number(params.get('seed'))||1);
 if(!bridge.embedded&&!params.has('seed'))try{restore(JSON.parse(localStorage.getItem(key)));}catch{/* no valid save */}
 fold(false);render();
 bridge.emit('ready',{gaVersion:1,levelIds:R.LEVELS.map(l=>l.id)});
 bridge.emit('level_started',{levelId:R.LEVELS[0].id,phase:R.stage(K.S)});
 function backup(why){
   view?.dispose();view=null;$('stage').hidden=false;$('center').hidden=true;
   document.documentElement.dataset.view='2d';document.documentElement.dataset.reason=String(why);render();
 }
 window.__SINK__={stats:()=>view?.stats(),specimen:()=>view?.specimen()};
 if(params.get('view')==='2d')backup('2d');
 else try{
   const m=await import('./view3d.js');
   view=await m.create(world,reduced,()=>backup('context-lost'),act,place);
   $('stage').hidden=true;document.documentElement.dataset.view='3d';view.stop(paused);render();
 }catch(e){backup(e);}
})();
