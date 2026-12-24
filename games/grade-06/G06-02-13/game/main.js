(async()=>{
 'use strict';
 const $=id=>document.getElementById(id),host=$('world'),ink=$('ink'),ctx=ink.getContext('2d'),dock=$('controls'),slate=$('slate'),paper=$('paper');
 const R=window.GAME_RULES,O=window.PALACE_OPTICS,K=window.GAKernel(R),api=K.api,B=window.MasalBridge,params=new URLSearchParams(location.search);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 // 3D modülü ve modeller dil tablosu beklenmeden yüklenmeye başlar.
 const want3d=params.get('view')!=='2d',loading3d=want3d?import('./view3d.js').then(m=>m.create(host,reduce,()=>fallback('context-lost'))).then(v=>({v}),e=>({e})):null;
 const [t,manifest]=await Promise.all([window.GAI18n,fetch('assets/audio/audio-manifest.json').then(r=>r.json())]);
 const audio=MasalAudio.create({manifest,captionEl:$('sound'),volumes:{music:.5,ambience:.5}});
 const key='palace-v4',prefs='palace-sound',rad=Math.PI/180,C={gold:'#ffd67c',purple:'#e1a4ff',mint:'#76fff0',pink:'#ff9dbb'};
 let garden=null,hot,view=null,last='',paused=false,queue=false,timer,sounds=[],arriving=null,anim=0,signature='',stamp=0,w,h;
 const el=(p,tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;p.appendChild(e);return e;};
 const KEYS={left:'ArrowLeft',right:'ArrowRight',lock:'Enter',test:'Enter',check:'Enter',wind:'Enter',next:'Enter',repair:'Enter',measure:'Enter',close:'Enter',back:'Backspace','key-del':'Backspace'};
 function button(p,id,title,cls=''){
  const b=el(p,'button',title,cls);b.dataset.gaAction=id;
  const k=KEYS[id]||(/^key-\d$/.test(id)?id.slice(-1):'');if(k)b.setAttribute('aria-keyshortcuts',k);
  return b;
 }
 // --- ses
 let phrase=0,musicTimer;
 function music(){
  clearTimeout(musicTimer);if(audio.muted||paused)return;
  audio.loop('ambience-palace');audio.play('music-'+(1+phrase++%3));musicTimer=setTimeout(music,8100);
 }
 function muted(m){
  audio.setMuted(m);$('mute').textContent=t(m?'mute':'sound');$('mute').setAttribute('aria-pressed',String(m));
  if(m){window.speechSynthesis?.cancel();clearTimeout(musicTimer);}else if(started)music();
 }
 let started=false;
 muted(params.has('mute'));$('mute').onclick=()=>muted(!audio.muted);
 addEventListener('pointerdown',()=>{started=true;audio.preload();setTimeout(music,500);},{once:true,passive:true});
 try{const v=JSON.parse(localStorage.getItem(prefs));if(v)for(const k of ['music','sfx'])if(v[k]>=0){$('vol-'+k).value=v[k];}}catch{}
 function volumes(){
  const v={};for(const k of ['music','sfx'])v[k]=+$('vol-'+k).value;
  audio.setVolume('music',v.music/100);audio.setVolume('ambience',v.music/100);audio.setVolume('sfx',v.sfx/100);
  try{localStorage.setItem(prefs,JSON.stringify(v));}catch{}
 }
 volumes();for(const k of ['music','sfx'])$('vol-'+k).oninput=volumes;
 $('settings').onclick=()=>{$('mixer').hidden=!$('mixer').hidden;$('settings').setAttribute('aria-expanded',String(!$('mixer').hidden));};
 $('mixer-close').onclick=()=>$('settings').click();
 function read(){
  if(audio.muted){$('sound').textContent='Sesli okuma için sesi aç.';return;}
  const synth=window.speechSynthesis,v=synth?.getVoices().find(x=>x.localService&&x.lang.toLowerCase().startsWith('tr'));
  if(!v){$('sound').textContent='Cihazda çevrimdışı Türkçe ses bulunamadı.';return;}
  synth.cancel();const words=['name','goal','feedback'].map(i=>$(i).textContent);
  for(const p of [paper,slate])if(!p.hidden)words.push(...[...p.querySelectorAll('p,h3,.slot')].map(x=>x.innerText));
  const line=new SpeechSynthesisUtterance(words.join('. '));line.voice=v;line.lang='tr-TR';synth.speak(line);
 }
 function act(id){if(!paused&&api.legalActions().some(a=>a.id===id))api.step(id);}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ga-action]');if(b&&!b.disabled)act(b.dataset.gaAction);});
 document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.closest('button')||e.target.matches('input'))return;
  const id=[...document.querySelectorAll('[data-ga-action][aria-keyshortcuts]')].find(b=>b.getAttribute('aria-keyshortcuts')===e.key&&!b.disabled)?.dataset.gaAction;
  if(id){e.preventDefault();act(id);}
 });
 // --- metin
 const shown=s=>s.step==='observe';
 const travelling=()=>arriving&&performance.now()<arriving;
 function feedback(s,q){
  if(s.step==='gauge')return t(s.wrong.length?'gaugeMiss':'gauge');
  if(s.step==='explain')return s.err?t(s.err):t('explain');
  if(s.step==='report')return t(s.results.some(r=>r.err)?'reportMiss':'report');
  if(s.step==='observe'){
   if(travelling())return t('travel');
   if(s.err)return t(s.err);
   if(q.kind==='catch'){const a=Math.round(Math.abs(O.wrap(q.src-q.nu)));return t(q.measure?'okNoted':q.claim?'okClaim':s.li===0&&s.ti===0?'okFirst':'okCatch',{a});}
   if(q.kind==='route')return t('okRoute',{a:R.result(s).hits.map(x=>Math.round(x.incoming)+'° = '+Math.round(x.outgoing)+'°').join(', ')});
   if(q.kind==='fix')return t('okFix');
   if(q.kind==='foil')return t(q.want?'okRough':'okSmooth');
   if(q.kind==='lab')return q.facts;
   return t('okLens');
  }
  if(s.help)return q.hint;
  if(s.step==='build')return q.kind==='fix'?s.moved!=null?t('fixUsed',{n:s.moved+1}):t('fix'):t(q.sockets.length>q.budget?'buildPlace':'build');
  if(s.step==='lab')return t('lab',{where:s.far?'uzakta':'yakında'});
  if(s.step==='trace'&&s.li===0&&s.ti===0&&last==='wind')return 'Fener kuruldu. '+t('trace');
  return t(s.step);
 }
 const CAPTION={intro:'İlk hareket',reason:'Normali çiz',trace:'Tahminin',build:'Yolu kur',crumple:'Yüzeyi hazırla',foil:'Tahminin',lab:'Gözlem',bend:'Aynayı biçimlendir',lens:'Tahminin',gauge:'Ölçüm',explain:'Yöntemin',draw:'Çiz ve yaz',quiz:'Oku ve seç',report:'Sonuç'};
 function slotRows(p,s){
  const rows=R.slots(s),legal=new Set(api.legalActions().map(a=>a.id));
  rows.forEach((r,i)=>{
   const k=R.slotKey(r,i),box=el(p,'div','','slot');el(box,'span',r.label);const row=el(box,'div','','row');
   for(const j of R.order(s,i)){const id='c'+k+'-'+j,b=button(row,id,r.options[j],s.pick[k]===j?'picked':'');b.setAttribute('aria-pressed',String(s.pick[k]===j));if(!legal.has(id))b.disabled=true;}
   if(s.step==='explain'&&s.wrong.includes(i))box.classList.add('miss');
  });
 }
 function notebook(s,q){
  const p=$('notebook');p.replaceChildren();
  const table=(title,head,rows)=>{el(p,'strong',title);const tb=el(p,'table');const tr=el(tb,'tr');head.forEach(x=>el(tr,'th',x));rows.forEach(r=>{const tr=el(tb,'tr','',r.cls||'');r.forEach(x=>el(tr,'td',x));});};
  if(['catch','route','fix'].includes(q.kind)&&s.board.length&&!s.ret)table('Defterim',['Gelme','Yansıma'],s.board.slice(-3).map(b=>[b.incoming+'°',b.outgoing+'°']));
  else if(q.kind==='lab'||q.kind==='lens'&&s.help){
   const S=['küçük','aynı','büyük'],F=['düz','ters'],cur=q.kind==='lab'&&s.step!=='observe'?s.pick:null,rows=[];
   for(const [f,n] of [[0,'Düz'],[1,'Tümsek'],[-1,'Çukur']]){const v=q.form===f&&cur||s.lab[f]||(q.form===f?s.pick:null);if(!v)continue;const c=k=>(v[k]==null?'…':S[v[k]])+', '+(v[k+1]==null?'…':F[v[k+1]]);rows.push([n,c(0),c(2)]);}
   table('Atölye defteri',['Ayna','Yakın','Uzak'],rows);
  }
  p.hidden=!p.childElementCount;
 }
 // --- kâğıt: sınav ve sonuç
 let drag=null;
 function polar(a,r){return [200+r*Math.sin(a*rad),188-r*Math.cos(a*rad)];}
 function sheet(s,q){
  const v=q.angle,ln=(a,r,c,x='')=>{const [X,Y]=polar(a,r);return `<line x1="200" y1="188" x2="${X}" y2="${Y}" class="${c}" ${x}/>`;};
  const arc=(a,b,r)=>{const [x1,y1]=polar(a,r),[x2,y2]=polar(b,r);return `<path d="M${x1} ${y1}A${r} ${r} 0 0 ${b>a?1:0} ${x2} ${y2}" class="arc"/>`;};
  const hatch=Array.from({length:19},(_,i)=>`<line x1="${30+i*19}" y1="190" x2="${20+i*19}" y2="202" class="hatch"/>`).join('');
  const ticks=Array.from({length:17},(_,i)=>{const a=-80+i*10,[x1,y1]=polar(a,150),[x2,y2]=polar(a,a%30?142:134);return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="tick"/>`;}).join('')+`<path d="M50 188A150 150 0 0 1 350 188" class="rim"/>`;
  const [ax,ay]=polar(-v/2*(q.surface?0:1)-(q.surface?(90+v)/2:0),q.surface?74:88),[mx,my]=polar(-v,84);
  return `<svg id="plot" viewBox="0 0 400 208" role="img" aria-label="Düz ayna ve gelen ışın"><defs><marker id="tip" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#c2571b"/></marker><marker id="tip2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 10 5 0 10Z" fill="#6a3fb5"/></marker></defs>`+
   `<line x1="24" y1="189" x2="376" y2="189" class="mirror"/>${hatch}${ticks}`+(q.surface?'':ln(0,160,'norm')+`<text x="208" y="38">normal</text>`)+
   ln(-v,172,'ray')+`<line x1="${polar(-v,96)[0]}" y1="${polar(-v,96)[1]}" x2="${mx}" y2="${my}" class="ray" marker-end="url(#tip)"/>`+(q.surface?arc(-90,-v,46):arc(-v,0,58))+`<text x="${ax}" y="${ay+6}" text-anchor="middle" class="deg">${q.surface?90-v:v}°</text>`+
   (s.touched?ln(s.trace,166,'mine','marker-end="url(#tip2)"'):`<text x="292" y="110" text-anchor="middle" class="ask">Buraya çiz</text>`)+'</svg>';
 }
 function exam(s,q){
  paper.replaceChildren();
  if(s.step==='report'){
   el(paper,'h3','Sonuç');
   for(const [o,n] of [['G6-FEN-18','Yansıma kuralı ve açılar'],['G6-FEN-17','Düzgün ve dağınık yansıma'],['G6-FEN-19','Ayna türleri']]){
    const rs=s.results.filter(r=>r.outcome===o),bad=rs.filter(r=>r.err),row=el(paper,'div','','result '+(bad.length?'bad':'good'));
    el(row,'b',(bad.length?'↻  ':'✓  ')+n);el(row,'span',bad.length?t(bad[0].err):'Doğru çözüldü.');
   }
   return;
  }
  el(paper,'h3','Fen Bilimleri · Soru '+(s.ti+1)+' / '+R.level(s).count);
  if(q.kind==='quiz'){el(paper,'p',q.text);const box=el(paper,'div','','slots');slotRows(box,s);return;}
  el(paper,'p',q.surface?'Işın, ayna yüzeyiyle '+(90-q.angle)+'° açı yaparak geliyor. Yansıyan ışını çiz. Yansıma açısı kaç derece?':'Işın, normalle '+q.angle+'° açı yaparak geliyor. Yansıyan ışını çiz. Yansıma açısı kaç derece?');
  const cols=el(paper,'div','','cols'),left=el(cols,'div','','plot');left.innerHTML=sheet(s,q);
  const aim=e=>{const b=$('plot').getBoundingClientRect(),x=(e.clientX-b.left)/b.width*400-200,y=188-(e.clientY-b.top)/b.height*208;if(Math.hypot(x,y)>14)setValue(Math.atan2(x,Math.max(1,y))/rad);};
  left.onpointerdown=e=>{drag=e.pointerId;aim(e);};left.onpointermove=e=>{if(drag===e.pointerId)aim(e);};left.onpointerup=left.onpointercancel=()=>{drag=null;};
  const right=el(cols,'div','','entry'),out=el(right,'output',(s.input||'…')+'°');out.setAttribute('aria-label','Yansıma açısı');
  const legal=new Set(api.legalActions().map(a=>a.id)),pad=el(right,'div','','pad');
  for(const n of [1,2,3,4,5,6,7,8,9,0]){const b=button(pad,'key-'+n,String(n));b.disabled=!legal.has('key-'+n);}
  const del=button(pad,'key-del','Sil','wide');del.disabled=!legal.has('key-del');
 }
 // --- düğmeler: sahnedeki sürüklemenin dokunma alternatifi ve onay
 function controls(s,q,legal){
  dock.replaceChildren();
  if(s.done){
   const fresh=el(dock,'button','Yeni düzenlerle oyna','alt');fresh.onclick=()=>api.reset(s.seed+1);
   const free=el(dock,'button','✦  Işık bahçesi','alt nudge');free.onclick=()=>openGarden();
   const r=el(dock,'button','Hatırlama turu','primary');r.onclick=recall;return;
  }
  if(s.step==='intro'){hot??=button(host,'wind','✦   Feneri kur','primary lampHot');hot.dataset.gaPrompt='wind';placeHot();return;}
  if(legal.has('back'))button(dock,'back','Geri al','alt');
  if(s.step==='build'&&q.sockets.length>1){
   for(const [kind,name] of [['pick','Ayna'],['aim','Fener']]){
    if(kind==='aim'&&q.kind==='fix')continue;
    const g=el(dock,'div','','set');el(g,'span',name);
    q.sockets.forEach((_,i)=>{const on=kind==='pick'?s.sel===i:s.aim===i,b=button(g,kind+'-'+i,String(i+1),on?'picked':'');b.setAttribute('aria-label',name+' '+(i+1));if(on||!legal.has(kind+'-'+i))b.disabled=true;});
   }
  }
  if(R.ranges[s.step]||s.step==='build'){
   const g=el(dock,'div','','set'),pair={gauge:['Kapat','Aç'],bend:['İçe','Dışa'],crumple:['Düzleştir','Buruştur']}[s.step]||['◀ Sola','Sağa ▶'];
   ['left','right'].forEach((id,i)=>{const b=button(g,id,pair[i]);b.disabled=!legal.has(id);if(last==='wind'&&id==='right')b.dataset.gaPrompt=id;});
  }
  if(measurable(s,q)){
   const b=el(dock,'button','📐 Açıölçer',tool?'picked':'nudge');b.id='protractor';b.setAttribute('aria-pressed',String(tool));
   b.onclick=()=>{tool=!tool;try{localStorage.setItem('palace-tool',tool?'1':'0');}catch{}refresh();};
  }
  if(legal.has('walk'))button(dock,'walk',(s.step==='observe'?s.far!==q.far:s.far)?'Lâl yaklaşsın':'Lâl uzaklaşsın',s.step==='lab'&&!s.seen[1]?'nudge':'');
  const main={reason:['lock','Normali sabitle'],trace:['test','✦  Işığı yak'],build:['test','✦  Işığı yak'],crumple:['lock','Folyo hazır'],foil:['test','✦  Işığı yak'],bend:['lock','Biçimi seç'],lens:['test','Örtüyü kaldır'],lab:['test','Deftere yaz'],gauge:['close','Deftere yaz'],explain:['check','Lâl’e anlat'],draw:['check','Yanıtla'],quiz:['check','Yanıtla']}[s.step];
  if(main){const b=button(dock,main[0],main[1],'primary');b.disabled=!legal.has(main[0]);}
  const back=R.LEVELS.findIndex(l=>l.id===s.lastError?.levelId);
  if(legal.has('review'))button(dock,'review',s.step==='report'?'Eksiğimi çalış':'Şu salona dön: '+window.PALACE_TASKS[back].name,legal.has('repair')?'alt':'primary');
  if(legal.has('repair'))button(dock,'repair',['route','fix'].includes(q.kind)?'Aynaları düzelt':q.kind==='lab'?'Yeniden bak':'Yeni düzende dene','primary');
  if(legal.has('next'))button(dock,'next',s.step==='report'?(legal.has('review')?'Şimdilik bitir':'Saraya dön'):s.ret?'Kaldığım yere dön':'Devam et',legal.has('review')?'alt':'primary');
 }
 // --- ışık bahçesi: bitişten sonra açılan serbest salon. Işık canlıdır, puan ve kayıt yoktur.
 function openGarden(old=null){garden=R.garden(K.S.seed,old);garden.lit=false;garden.hits=R.gardenTrace(garden).hits.length;last='';$('sound').textContent='';refresh();}
 function turn(change){
  if(!garden||garden.lit||paused)return;change(garden);
  const r=R.gardenTrace(garden);garden.lit=R.gardenLit(garden,r);
  if(garden.lit)audio.play('unlock');else if(r.hits.length>garden.hits)audio.play('prism',{rate:1+r.hits.length*.18});
  garden.hits=r.hits.length;refresh();
 }
 const twist=(g,i,v)=>{g.sel=i;g.set[i]=Math.max(-80,Math.min(80,Math.round(v/5)*5));};
 function gardenPage(){
  const g=garden,t1=R.gardenTrace(g),hits=t1.hits,few=t1.end==='gem'&&!g.lit;dock.replaceChildren();
  const plain=(p,title,cls,fn)=>{const b=el(p,'button',title,cls);b.onclick=fn;return b;};
  plain(dock,'Saraya dön','alt',()=>{garden=null;refresh();});
  if(g.lit)plain(dock,'Sıradaki kristal','primary',()=>openGarden(garden));
  else{
   for(const [name,key] of [['Ayna','sel'],['Fener','aim']]){const set=el(dock,'div','','set');el(set,'span',name);R.GARDEN.forEach((_,i)=>{const b=plain(set,String(i+1),g[key]===i?'picked':'',()=>turn(x=>{x[key]=i;}));b.setAttribute('aria-label',name+' '+(i+1));b.setAttribute('aria-pressed',String(g[key]===i));});}
   const set=el(dock,'div','','set');plain(set,'◀ Sola','',()=>turn(x=>twist(x,x.sel,x.set[x.sel]-5)));plain(set,'Sağa ▶','',()=>turn(x=>twist(x,x.sel,x.set[x.sel]+5)));
  }
  $('phase').textContent='Serbest salon';$('name').textContent='Işık bahçesi';
  $('goal').textContent=g.need>1?'Bu kristal '+(g.need===2?'iki':'üç')+' kez sekmiş ışıkla uyanır. Işığı aynadan aynaya gönder.':'Işık hep açık. Aynaları ve feneri çevir, kristali uyandır.';
  $('caption').textContent=g.lit?'Kristal uyandı!':'Canlı ışık';$('card').classList.remove('error');
  $('feedback').textContent=(few?'Işık kristale vardı ama az sekti.\n':'')+(hits.length?hits.map((h,i)=>(i+1)+'. sekme: '+Math.round(h.incoming)+'° gelme, '+Math.round(h.outgoing)+'° yansıma.').join('\n'):'Işık henüz bir aynadan sekmiyor. Feneri bir aynanın önüne çevir.');
  $('help').hidden=$('notebook').hidden=$('picks').hidden=slate.hidden=true;$('listen').hidden=false;
  const lg=$('legend');lg.replaceChildren();lg.hidden=false;for(const [c,n] of LEGEND.route)el(lg,'span',n,c);
  document.body.dataset.step='garden';
  view?.update({...K.S,garden:g,step:'garden',err:null},R.gardenFigure(g));draw();
 }
 function placeHot(){
  if(!hot||!w)return;const f=R.figure(K.S);if(!f.lamp)return;
  const [x,y]=project(f.lamp[0],1.9,f.lamp[1]);
  hot.style.left=Math.min(w-110,Math.max(x,110))+'px';hot.style.top=Math.max(8,y-66)+'px';
 }
 const LEGEND={catch:[['gold','Gelen ışın'],['purple','Tahminin'],['mint','Normal']],route:[['gold','Işık'],['mint','Normal']],fix:[['pink','Lâl’in ışığı'],['gold','Senin ışığın']],lab:[['white','Lâl’in gerçek boyu']],lens:[['white','Gerçek boy']],foil:[['gold','Örnek ışınlar']]};
 function render(){
  const s=K.S;if(!s)return;
  if(s.step!=='intro'||s.done){hot?.remove();hot=null;}
  const q=R.task(s),onPaper=!s.done&&['draw','quiz','report'].includes(s.step),legal=new Set(api.legalActions().map(a=>a.id));
  document.body.dataset.step=s.done?'end':s.step;document.body.dataset.kind=s.done?'end':q.kind;
  paper.hidden=!onPaper;$('stage').classList.toggle('exam',onPaper);$('center').hidden=!view||onPaper;$('listen').hidden=s.done;
  $('trail').replaceChildren();for(let i=0;i<8;i++)el($('trail'),'i','',s.open.includes(i)?'lit':i===(s.ret?s.ret.li:s.li)?'now':'');
  $('phase').textContent=s.done?'Saray aydınlandı':s.ret?t('return'):t(q.phase)+(R.level(s).count>1?'   '+(s.ti+1)+' / '+R.level(s).count:'');
  $('name').textContent=s.done?'Lâl çıkışı buldu!':s.step==='explain'?q.explain.title:q.name;
  const strong=R.LEVELS.filter(l=>s.mastery[l.id]===true).length;
  $('goal').textContent=s.done?'Sekiz salonu ışıkla açtın. Kapının ardı artık gün ışığı.':s.step==='explain'?q.explain.note||'Lâl yöntemini merak ediyor.':s.step==='report'?'':q.goal;
  $('caption').textContent=s.done?'Ustalık':s.step==='observe'?travelling()?'Bekle':s.err?'Karşılaştır':'Kanıtın':CAPTION[s.step];
  const fb=$('feedback');
  fb.textContent=s.done?(strong===3?'Tek başına, günlük yaşamda ve sınavda ilk denemede başardın.':strong?'Üç ölçümün '+strong+' tanesinde ilk denemede başardın. Kalanı yeni düzenlerle dene.':'Salonları açtın. Ustalık için bölümleri ilk denemede, ipucusuz çözmeyi dene.')+(due(s)?' Hatırlama turun hazır.':' Yarın hatırlama turuna gel.')+(s.recalled!=null?' Son hatırlama: '+s.recalled+' / 4.':''):feedback(s,q);
  $('card').classList.toggle('error',!!(s.err||s.wrong.length)&&!travelling());
  if(last)fb.dataset.gaConfirmed=last;else delete fb.dataset.gaConfirmed;
  controls(s,q,legal);
  const help=$('help');help.replaceChildren();if(legal.has('hint')&&s.step==='lab')dock.prepend(button(dock,'hint','İpucu al','alt'));else if(legal.has('hint'))button(help,'hint',R.isIndep(s)?'İpucu al (ustalık sayılmaz)':'İpucu al','alt');help.hidden=!help.childElementCount;
  slate.replaceChildren();slate.hidden=s.step!=='explain'||s.done;if(!slate.hidden)slotRows(slate,s);
  const picks=$('picks');picks.replaceChildren();if(['foil','lens','lab'].includes(s.step))slotRows(picks,s);picks.hidden=!picks.childElementCount;
  if(s.done)$('notebook').hidden=true;else notebook(s,q);
  if(garden&&s.done){gardenPage();return;}
  const lg=$('legend');lg.replaceChildren();lg.hidden=s.done||onPaper||s.step==='explain';
  for(const [c,n] of LEGEND[q.kind]||[])el(lg,'span',n,c);
  if(onPaper){exam(s,q);dock.classList.add('onpaper');return;}
  dock.classList.remove('onpaper');
  const sig=[q.id,shown(s)?'o'+s.history.length:s.step,s.done].join();if(sig!==signature){signature=sig;stamp=performance.now();}
  if(host.clientWidth!==w||host.clientHeight!==h)resize();
  view?.update(s,R.figure(s));draw();
 }
 function resize(){
  w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
  const d=Math.min(devicePixelRatio,2);ink.width=w*d;ink.height=h*d;ctx.setTransform(d,0,0,d,0,0);view?.resize();placeHot();draw();
 }
 // --- açıölçer: soru sorulurken açılır. Sıfırı normalde durur, iki yana 90 dereceye kadar sayar.
 let tool=true;try{tool=localStorage.getItem('palace-tool')!=='0';}catch{}
 const measurable=(s,q)=>!s.done&&(q.kind==='catch'&&['reason','gauge','trace'].includes(s.step)||s.step==='build'&&s.sel!=null&&s.set[s.sel]!=null);
 function protractor(s,q){
  const build=s.step==='build',at=build?q.sockets[s.sel]:R.PIVOT,zero=build?s.set[s.sel]:s.normal,r=build?2.1:2.7;
  const P=(a,d)=>project(...(([x,z])=>[x,.12,z])(O.go(at,zero+a,d)));
  const path=(d,a=-90,b=90)=>{for(let i=0;i<=36;i++)ctx.lineTo(...P(a+(b-a)*i/36,d));};
  ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
  ctx.beginPath();path(r);path(r*.62,90,-90);ctx.closePath();ctx.fillStyle='#f4f8ffd6';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#1b2550';ctx.stroke();
  for(let a=-90;a<=90;a+=5){const big=a%30===0,mid=a%10===0;ctx.lineWidth=big?3:mid?2:1;ctx.beginPath();ctx.moveTo(...P(a,r));ctx.lineTo(...P(a,r*(big?.86:mid?.9:.94)));ctx.stroke();}
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 15px Atkinson, sans-serif';ctx.fillStyle='#1b2550';
  for(let a=-90;a<=90;a+=30)ctx.fillText(Math.abs(a)+'',...P(a*(Math.abs(a)===90?.93:.97),r*.74));
  const chip=(a,text,c,d=r+.75)=>{const [x,y]=P(a,d);ctx.font='bold 18px Atkinson, sans-serif';const b=ctx.measureText(text).width+18,X=Math.max(b/2+6,Math.min(w-b/2-6,x)),Y=Math.max(22,Math.min(h-22,y));ctx.fillStyle='#131a3a';ctx.beginPath();ctx.roundRect(X-b/2,Y-16,b,32,10);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();ctx.fillStyle=c;ctx.fillText(text,X,Y+1);};
  const off=a=>O.wrap(a-zero),deg=a=>Math.round(Math.abs(off(a)))+'°';
  if(build){if(s.aim===s.sel&&Math.abs(off(O.bearing(at,q.lamp)))<=90)chip(off(O.bearing(at,q.lamp)),'Gelen '+deg(O.bearing(at,q.lamp)),C.gold);}
  else if(s.step==='reason'){const side=Math.round(Math.abs(O.wrap(zero-(q.nu-90))));if(s.touched)chip(0,'Aynayla '+side+'° ve '+(180-side)+'°',C.mint,r+.9);}
  else if(s.step==='gauge')chip(off(q.src)>0?s.probe:-s.probe,'Kol '+s.probe+'°','#ffffff');
  else{chip(off(q.src),'Gelen '+deg(q.src),C.gold);if(s.touched)chip(off(s.trace),'Tahminin '+deg(s.trace),C.purple);}
  ctx.restore();
 }
 let spin=0,seenAt='';
 function follow(){
  cancelAnimationFrame(spin);const s=K.S;if(garden||!s||!w||!tool||!measurable(s,R.task(s)))return;
  const at=view?[project(0,0,0),project(3,0,0),project(0,0,3)].flat().map(v=>v.toFixed(1)).join():'';
  if(view&&at!==seenAt){seenAt=at;ctx.clearRect(0,0,w,h);protractor(s,R.task(s));}
  if(view)spin=requestAnimationFrame(follow);
 }
 // --- 2D yedek: aynı çizim listesinin üstten görünüşü
 const flat=()=>Math.min(w/12.6,h/9);
 const project=(x,y,z)=>view?view.project(x,y,z):[w/2+x*flat(),h*.47+z*flat()-y*6];
 const floor=(x,y)=>view?view.pick(x,y):[(x-w/2)/flat(),(y-h*.47)/flat()];
 function draw(){
  cancelAnimationFrame(anim);placeHot();if(view||!w||!K.S){ctx.clearRect(0,0,w||1,h||1);seenAt='';follow();return;}
  const s=garden?{step:'garden'}:K.S,q=garden?{kind:'garden'}:R.task(s),f=garden?R.gardenFigure(garden):R.figure(s),P=p=>project(p[0],0,p[1]),u=flat();ctx.clearRect(0,0,w,h);
  const line=(a,b,c,wd=3,dash=[])=>{ctx.strokeStyle=c;ctx.lineWidth=wd;ctx.setLineDash(dash);ctx.lineCap='round';ctx.beginPath();ctx.moveTo(...P(a));ctx.lineTo(...P(b));ctx.stroke();ctx.setLineDash([]);};
  const dot=(p,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(...P(p),r,0,7);ctx.fill();};
  const text=(p,x,c='#fff')=>{ctx.font='bold 18px Atkinson, sans-serif';ctx.textAlign='center';const [X,Y]=P(p),b=ctx.measureText(x).width+16;ctx.fillStyle='#131a3a';ctx.beginPath();ctx.roundRect(X-b/2,Y-15,b,30,9);ctx.fill();ctx.fillStyle=c;ctx.fillText(x,X,Y+6);};
  if(!garden&&tool&&measurable(s,q))protractor(s,q);
  if(s.done){text([0,-1],'✦  Saray aydınlandı, kapı açık  ✦',C.gold);return;}
  if(['lab','lens'].includes(q.kind)){
   const form=q.kind==='lab'?q.form:s.bend,far=q.kind==='lab'?s.far:shown(s)?s.far!==q.far:q.far,m=R.image(form,far),on=q.kind==='lab'||shown(s);
   ctx.strokeStyle=C.gold;ctx.lineWidth=6;ctx.beginPath();for(let i=-30;i<=30;i++)ctx.lineTo(w/2+i*u*.12,h*.72-form*i*i*.05);ctx.stroke();
   ctx.setLineDash([9,9]);ctx.strokeStyle='#fff';ctx.lineWidth=2;for(const k of [-1,1]){ctx.beginPath();ctx.moveTo(w*.28,h*.38+k*u*1.1);ctx.lineTo(w*.72,h*.38+k*u*1.1);ctx.stroke();}ctx.setLineDash([]);
   if(on){ctx.save();ctx.translate(w/2,h*.38);ctx.scale(m.scale*u*1.1,m.scale*u*1.1*(m.flip?-1:1));ctx.fillStyle=C.mint;ctx.beginPath();ctx.arc(0,-.68,.32,0,7);ctx.fill();ctx.beginPath();ctx.moveTo(0,-.36);ctx.lineTo(.42,1);ctx.lineTo(-.42,1);ctx.fill();ctx.restore();}
   return;
  }
  for(const p of f.pillars)dot(p,p[2]*u,'#7a5aa8');
  if(f.rail){ctx.strokeStyle='#e8b866';ctx.lineWidth=3;ctx.beginPath();for(let a=-85;a<=85;a+=5)ctx.lineTo(...P(O.go(f.rail.c,a,f.rail.r)));ctx.stroke();for(let a=-80;a<=80;a+=10)line(O.go(f.rail.c,a,f.rail.r-.15),O.go(f.rail.c,a,f.rail.r+.15),'#fff0c4',2);}
  for(const x of f.sockets)dot(x.at,u*.3,'#70f6e844');
  if(f.foil){line([-2.4,-1.75],[2.4,-1.75],'#c9d6f5',8,s.rough?[6,7]:[]);if(f.lit)for(const b of f.foil){line(b.from,b.at,C.gold,2);line(b.at,b.to,C.gold,2);}}
  for(const m of f.mirrors){line(O.go(m.at,m.nu-90,O.HALF),O.go(m.at,m.nu+90,O.HALF),C.mint,8);if(m.knob){line(m.at,O.go(m.at,m.nu,1.4),C.gold,3);dot(O.go(m.at,m.nu,1.4),m.sel?11:7,C.gold);}}
  if(f.lamp)dot(f.lamp,13,C.gold);if(f.gem)dot(f.gem,.45*u,'#58ebdf');
  const col={aim:[C.gold,[3,9]],ghost:[C.purple,[12,8]],mine:['#f0dcff',[7,7]],normal:[C.mint,[10,6]],old:[C.pink,[4,8]],claim:['#ff7fa6',[4,10]],arm:['#fff',[]]};
  for(const l of f.lines)line(l.a,l.b,col[l.c][0],3,col[l.c][1]);
  if(f.beam)for(let i=1;i<f.beam.length;i++)line(f.beam[i-1],f.beam[i],'#fff3b0',5);
  for(const a of f.arcs){const d=O.wrap(a.to-a.from);ctx.strokeStyle=C[a.c];ctx.lineWidth=4;ctx.beginPath();for(let i=0;i<=20;i++)ctx.lineTo(...P(O.go(a.at,a.from+d*i/20,a.r)));ctx.stroke();if(a.text)text(O.go(a.at,a.from+d/2,a.r+.6),a.text,C[a.c]);}
  if(f.sockets.length>1)for(const x of f.sockets)text([x.at[0],x.at[1]-.75],String(x.i+1),'#ffe7b0');
 }
 // --- sahnede sürükleme
 const pointers=new Map(),dist=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);
 const coords=e=>{const b=ink.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];};
 function setValue(v){
  const s=K.S,build=s.step==='build',r=build?[s.sel,-80,80,5]:R.ranges[s.step];if(!r||r[0]==null)return;
  const o=build?s.set:s,[k,min,max,inc]=r,get=()=>(s.step==='build'?K.S.set:K.S)[k];
  v=Math.max(min,Math.min(max,Math.round(v/inc)*inc));
  if(v===o[k]&&!s.touched&&!build){act(v===max?'left':'right');}
  for(let i=0;i<60&&get()!==v;i++){const b=get();act(v<b?'left':'right');if(get()===b)break;}
 }
 // Parmağın tuttuğu şey: 'dial' (normal, pergel), 'rail' (kristal), 'mirror', 'lamp', 'walk', 'slide' ya da boşluk (kamera)
 function grab(p){
  if(garden){
   const near=garden.set.map((nu,i)=>{const at=R.GARDEN[i],k=O.go(at,nu,1.45);return {what:'gmirror',i,d:Math.min(dist(p,project(at[0],.9,at[1])),dist(p,project(k[0],.3,k[1]))*.8)};}).sort((a,b)=>a.d-b.d)[0];
   const d=dist(p,project(garden.lamp[0],.9,garden.lamp[1]));if(d<62&&d<near.d)return {what:'glamp'};
   return near.d<Math.max(74,w*.085)?near:null;
  }
  const s=K.S,q=R.task(s),f=floor(...p);
  if(['reason','trace','gauge'].includes(s.step))return dist(f,R.PIVOT)<8&&f[1]>R.PIVOT[1]-.4?{what:'dial'}:null;
  if(s.step==='build'){
   let best=null;
   q.sockets.forEach((at,i)=>{const [x,y]=project(at[0],.9,at[1]),nu=s.set[i],k=nu!=null?project(...(([a,b])=>[a,.3,b])(O.go(at,nu,1.45))):[x,y];const d=Math.min(dist(p,[x,y]),dist(p,k)*.8);if(!best||d<best.d)best={what:'mirror',i,d};});
   if(q.kind==='route'&&q.sockets.length>1){const [x,y]=project(q.lamp[0],.9,q.lamp[1]),d=dist(p,[x,y]);if(d<62&&d<best.d)return {what:'lamp'};}
   return best.d<Math.max(74,w*.085)?best:null;
  }
  if(['crumple','bend'].includes(s.step))return {what:'slide',v:s[R.ranges[s.step][0]],x:p[0]};
  if(s.step==='lab'||s.step==='observe'&&q.kind==='lens'&&!s.err)return {what:'walk',y:p[1]};
  return null;
 }
 function move(g,p){
  if(garden){
   const f=floor(...p);if(garden.lit)return;
   if(g.what==='gmirror'){const at=R.GARDEN[g.i],a=O.bearing(at,f);if(g.moved&&dist(f,at)>.55&&Math.abs(a)<125){const v=Math.max(-80,Math.min(80,Math.round(a/5)*5));if(v!==garden.set[g.i]||garden.sel!==g.i)turn(x=>twist(x,g.i,v));}else if(!g.moved&&garden.sel!==g.i)turn(x=>{x.sel=g.i;});}
   else if(g.what==='glamp'&&g.moved&&dist(f,garden.lamp)>.6){const a=O.bearing(garden.lamp,f),off=i=>Math.abs(O.wrap(O.bearing(garden.lamp,R.GARDEN[i])-a)),b=[0,1,2].sort((i,j)=>off(i)-off(j))[0];if(b!==garden.aim)turn(x=>{x.aim=b;});}
   return;
  }
  const s=K.S,f=floor(...p);
  if(g.what==='dial'){if(dist(f,R.PIVOT)<.5)return;const a=O.bearing(R.PIVOT,f);setValue(s.step==='gauge'?Math.abs(O.wrap(a-s.normal)):Math.abs(a)>120?0:a);}
  else if(g.what==='mirror'){
   if(s.sel!==g.i)act('pick-'+g.i);if(K.S.sel!==g.i)return;
   const at=R.task(K.S).sockets[g.i];if(g.moved&&dist(f,at)>.55){const a=O.bearing(at,f);if(Math.abs(a)<125)setValue(a);}
  }
  else if(g.what==='lamp'){const q=R.task(s),a=O.bearing(q.lamp,f);if(!g.moved||dist(f,q.lamp)<.6)return;let b=0;q.sockets.forEach((x,i)=>{if(Math.abs(O.wrap(O.bearing(q.lamp,x)-a))<Math.abs(O.wrap(O.bearing(q.lamp,q.sockets[b])-a)))b=i;});act('aim-'+b);}
  else if(g.what==='slide')setValue(g.v+(p[0]-g.x)/75);
  else if(g.what==='walk'){const dy=p[1]-g.y,q=R.task(s),far=q.kind==='lens'?s.far!==q.far:s.far;if(dy>45&&!far||dy<-45&&far){act('walk');g.y=p[1];}}
 }
 ink.addEventListener('pointerdown',e=>{
  if(paused)return;ink.setPointerCapture(e.pointerId);const p=coords(e),g=grab(p);
  pointers.set(e.pointerId,{start:p,p,g});if(pointers.size>1)pointers.forEach(v=>v.g=null);
 });
 ink.addEventListener('pointermove',e=>{
  const a=pointers.get(e.pointerId);if(!a)return;const p=coords(e),old=a.p;a.p=p;
  const other=[...pointers.values()].find(v=>v!==a);
  if(a.g){if(dist(p,a.start)>7)a.g.moved=true;if(a.g.moved)move(a.g,p);}
  else if(view){view.orbit(p[0]-old[0],p[1]-old[1],other?dist(p,other.p)/Math.max(1,dist(old,other.p)):1);placeHot();}
 });
 ink.addEventListener('pointerup',e=>{const a=pointers.get(e.pointerId);pointers.delete(e.pointerId);if(a?.g)move(a.g,coords(e));});
 ink.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
 $('center').onclick=()=>{view?.center();draw();};
 // --- kayıt, gecikmeli ölçüm
 const DAY=20*3600e3,due=s=>!!s.doneAt&&Date.now()-s.doneAt>=DAY;
 function recall(){
  const s=K.S;s.done=false;s.unlocked=R.LEVELS.length-1;R.jumpTo(s,R.LEVELS.length-1);s.recall=true;s.hint=0;emit();save();refresh();
 }
 function save(){
  clearTimeout(timer);if(B.embedded)B.emit('save',{snapshot:api.snapshot()});
  else if(!params.has('seed'))try{localStorage.setItem(key,JSON.stringify(api.snapshot()));}catch{}
 }
 function refresh(){if(!queue){queue=true;queueMicrotask(()=>{queue=false;render();});}}
 function emit(){for(const e of K.S.events)B.emit(e.type,e.payload);}
 function later(ms,fn){sounds.push(setTimeout(fn,ms));}
 function launch(s){
  // Işın her aynaya vardığında bir tını, yolun sonunda sonuç.
  sounds.forEach(clearTimeout);sounds=[];const f=R.figure(s),SPEED=12;let at=.15;const stops=[];
  if(f.beam)for(let i=1;i<f.beam.length;i++){at+=dist(f.beam[i-1],f.beam[i])/SPEED;stops.push(at);}else{at=f.foil?1.1:.5;stops.push(at);}
  const quick=reduce.matches||!view;arriving=quick?null:performance.now()+at*1000;
  stops.slice(0,-1).forEach((x,i)=>later(quick?0:x*1000,()=>audio.play('prism',{rate:1+i*.18})));
  later(quick?60:at*1000,()=>{arriving=null;if(K.S.step==='observe')audio.play(K.S.err?'try-again':'unlock');refresh();});
 }
 K.on((ev,a)=>{
  if(a?.id!=='listen')garden=null;
  last=ev==='step'?a.id:'';
  if(ev==='step'){
   const s=K.S;emit();
   if(s.done&&last==='next'){if(!s.doneAt||due(s))s.doneAt=Date.now();}
   clearTimeout(timer);timer=setTimeout(save,280);
   if(last==='listen')read();
   else{
    $('sound').textContent='';
    if(last==='test')launch(s);
    else{if(s.step!=='observe')arriving=null;
     if(last==='close'||last==='check'&&s.li!==8)audio.play(s.wrong.length?'try-again':'unlock');else audio.play(s.done?'level-complete':['wind','walk'].includes(last)?'whoosh':'select');}
   }
  }else arriving=null;
  refresh();
 });
 api.structureWitness=()=>({version:1,fill:'G06-02-13',routes:[{seed:K.S.seed,actions:R.solve(R.init(K.S.seed))}]});
 function restore(s){if(s&&R.LEVELS[s.li]&&s.visits&&s.mastery&&s.history&&s.board&&s.open&&typeof s.step==='string')api.restore(s);}
 function start(id){
  const i=R.LEVELS.findIndex(l=>l.id===id);if(i<0)return;
  K.S.unlocked=Math.max(K.S.unlocked,i);R.jumpTo(K.S,i);emit();refresh();
 }
 B.on('init',p=>{muted(!!p.muted);if(p.savedSnapshot)restore(p.savedSnapshot);if(p.startLevelId)start(p.startLevelId);});
 B.on('start',p=>start(p.levelId));B.on('set_muted',p=>muted(!!p.muted));
 B.on('pause',()=>{paused=true;clearTimeout(musicTimer);view?.stop(true);audio.setMuted(true);window.speechSynthesis?.cancel();save();});
 B.on('resume',()=>{paused=false;view?.stop(false);muted($('mute').getAttribute('aria-pressed')==='true');draw();});
 addEventListener('pagehide',save);addEventListener('resize',resize);
 function fallback(reason){
  view?.dispose();view=null;document.documentElement.dataset.view='2d';document.documentElement.dataset.reason=String(reason);if(K.S)render();
 }
 if(!want3d)fallback('requested');
 else{const {v,e}=await loading3d;if(e)fallback(e);else{view=v;window.__VIEW3D__={camera:v.camera,stats:v.stats,project:v.project};document.documentElement.dataset.view='3d';}}
 window.__GARDEN__=()=>garden&&{set:[...garden.set],aim:garden.aim,n:garden.n};
 window.__GA__=api;api.reset(Number(params.get('seed'))||1);
 if(!B.embedded&&!params.has('seed'))try{restore(JSON.parse(localStorage.getItem(key)));}catch{}
 resize();render();B.emit('ready',{gaVersion:1,levelIds:R.LEVELS.map(l=>l.id)});B.emit('level_started',{levelId:R.phase(K.S),phase:R.stage(K.S)});
 $('loading').hidden=true;
})();
