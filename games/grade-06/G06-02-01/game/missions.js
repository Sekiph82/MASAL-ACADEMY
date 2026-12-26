// Dört yeni bölümün kuralları: Kural avı, Model atölyesi, İki alan, Kayıp sonda.
// Saf kurallar: DOM yok. Yazılar tr.json’da; burada yalnız anahtar ve değişken üretilir.
(() => {
 'use strict';
 const {planets:P,missions:M}=window.ORBIT_DATA;
 const ALL=[0,1,2,3,4,5,6,7],NAMES=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
 const EARTH=P[2],MARS=P[3];
 const TESTS={
   all:i=>i>0,rocky:i=>P[i].surface==='Karasal',rockyNotMars:i=>i!==3&&P[i].surface==='Karasal',gas:i=>P[i].surface==='Gazsal',
   moon:i=>P[i].moon==='Uydulu',nomoon:i=>P[i].moon==='Uydusuz',ring:i=>P[i].ring==='Halkalı',noring:i=>P[i].ring==='Halkasız',
   gasNotSaturn:i=>i!==5&&P[i].surface==='Gazsal',smallSaturn:i=>P[i].diameter<P[5].diameter,
   big:i=>P[i].diameter>EARTH.diameter,small:i=>P[i].diameter<EARTH.diameter,
   far:i=>P[i].light>EARTH.light,near:i=>P[i].light<EARTH.light,
   beyondBelt:i=>P[i].light>MARS.light,nearMars:i=>P[i].light<MARS.light,bigMars:i=>P[i].diameter>MARS.diameter,smallMars:i=>P[i].diameter<MARS.diameter,
   innerSmaller:i=>i>0&&P[i].diameter>P[i-1].diameter,shrinks:i=>i<5||P[i].diameter<P[i-1].diameter};
 const has=(i,c)=>TESTS[c](i);
 const must=(q,i)=>has(i,q.must);
 const counters=q=>ALL.filter(i=>has(i,q.who)&&!must(q,i));
 const byId=id=>M.find(q=>q.id===id);
 const region=(q,i,a=q.a,b=q.b)=>has(i,a)?has(i,b)?'ab':'a':has(i,b)?'b':'none';

 // Bozan gezegen bulununca: dört doğru bilgiden hangisi kuralı bozuyor?
 const FAMILY={rocky:'type',gas:'type',rockyNotMars:'type',gasNotSaturn:'type',moon:'moon',nomoon:'moon',ring:'ring',noring:'ring',
   big:'size',small:'size',bigMars:'size',smallMars:'size',smallSaturn:'size',innerSmaller:'size',shrinks:'size',far:'dist',near:'dist',beyondBelt:'dist',nearMars:'dist',all:'all'};
 const BASE={moon:'moon',type:'rocky',dist:'far',ring:'ring',size:'big'};
 function whyChips(q,p){
   const fact=c=>(has(p,c)?'is-':'not-')+c;
   const list=[{key:'not-'+q.must,ok:true},{key:'is-'+q.who,ok:false}];
   // Dünya kendisiyle karşılaştırılamaz.
   for(const [f,c] of Object.entries(p===2?{...BASE,dist:'beyondBelt',size:'bigMars'}:BASE))if(list.length<4&&f!==FAMILY[q.who]&&f!==FAMILY[q.must])list.push({key:fact(c),ok:false});
   const turn=[...q.id].reduce((n,c)=>n+c.charCodeAt(0),p)%4;
   return list.slice(turn).concat(list.slice(0,turn));
 }

 // ---- Model atölyesi
 const perfect={center:'sun',belt:3,moon:2};
 const clone=x=>JSON.parse(JSON.stringify(x));
 function freshModel(q){const m=clone(q.start);m.slots=m.slots.slice();return m;}
 const sizeOf=(m,body)=>m.sizes[body]||body;
 const slotIndex=id=>/^s\d$/.test(id)?+id.slice(1):-1;
 const bodyAt=(m,id)=>id==='center'?m.center:slotIndex(id)>=0?m.slots[slotIndex(id)]||'':id.startsWith('t-')?id.slice(2):id;
 function setBody(m,id,v){
   if(id==='center')m.center=v;else if(slotIndex(id)>=0)m.slots[slotIndex(id)]=v;
   else if(id.startsWith('t-')){const i=m.tray.indexOf(id.slice(2));if(v)m.tray[i]=v;else m.tray.splice(i,1);}
 }
 function partOk(m,id){
   if(id==='belt')return m.belt===perfect.belt;
   if(id==='moon')return m.moon===perfect.moon;
   if(id==='center')return m.center==='sun'&&sizeOf(m,'sun')==='sun';
   const i=slotIndex(id);if(i<0)return true;
   const b=m.slots[i]||'';return b===(NAMES[i]||'')&&m.ring.includes(i)===(i===5)&&(!b||sizeOf(m,b)===b);
 }
 // Modelde kalan yanlışların ağırlığı: boş yer 1, yanlış cisim 2. Bir hamle bunu azaltıyorsa geçerli bir onarımdır;
 // böylece aynı sonuca giden her yol (ör. önce Plüton’u çıkarıp sonra Neptün’ü koymak) kabul edilir.
 function faults(m){
   const at=(b,want)=>b===want?0:b?2:1;
   let n=at(m.center,'sun')+(m.belt!==perfect.belt)+(m.moon!==perfect.moon);
   NAMES.forEach((want,i)=>n+=at(m.slots[i]||'',want));
   n+=2*Math.max(0,m.slots.length-8);
   n+=m.ring.filter(i=>i!==5).length+!m.ring.includes(5);
   return n+Object.entries(m.sizes).filter(([b,v])=>b!==v).length;
 }
 function tried(model,verb,a,b){
   const next=clone(model);move(next,verb,a,b);
   return faults(next)<faults(model)?next:null;
 }
 function move(m,verb,a,b){
   if(verb==='remove'){const i=slotIndex(a);if(m.slots[i]!=='pluto')return; // Gezegen modelden çıkarılmaz; yalnız fazlalık çıkar.
     if(i>=8)m.slots.splice(i,1);else if(i>=0)m.slots[i]='';return;}
   if(verb==='ring'){const i=slotIndex(a),j=slotIndex(b);if(i<0||j<0||m.ring.includes(i)===m.ring.includes(j))return;
     const from=m.ring.includes(i)?i:j,to=from===i?j:i;m.ring=m.ring.filter(x=>x!==from).concat(to);return;}
   if(verb==='size'){const x=bodyAt(m,a),y=bodyAt(m,b),sx=sizeOf(m,x),sy=sizeOf(m,y);m.sizes[x]=sy;m.sizes[y]=sx;return;}
   if(a==='belt'||b==='belt'){m.belt=+(a==='belt'?b:a).slice(3);return;}
   if(a==='moon'||b==='moon'){m.moon=slotIndex(a==='moon'?b:a);return;}
   const x=bodyAt(m,a),y=bodyAt(m,b);setBody(m,a,y);setBody(m,b,x);
 }
 function parts(q,m){
   const out=['center',...m.slots.map((_,i)=>'s'+i),'belt','moon',...m.tray.map(n=>'t-'+n)];
   if(m.sel==='belt')for(let i=0;i<7;i++)if(i!==m.model.belt)out.push('gap'+i);
   return out;
 }

 // ---- Kayıp sonda
 const BOOL={surface:i=>has(i,'gas'),moon:i=>has(i,'moon'),ring:i=>has(i,'ring')},COMPARE={distance:'light',size:'diameter'};
 function answerFor(target,tool,ref){
   if(BOOL[tool])return BOOL[tool](target)?'yes':'no';
   const k=COMPARE[tool];return P[target][k]>P[ref][k]?'more':'notmore';
 }
 const fits=(i,reads)=>reads.every(r=>answerFor(i,r.tool,r.ref)===r.value);
 const suspects=m=>ALL.filter(i=>fits(i,m.reads));
 const tools=(q,m)=>['surface','moon','ring','distance','size'].filter(t=>!q.off.includes(t)&&!(BOOL[t]&&m.reads.some(r=>r.tool===t)));
 function bestScan(q,m){
   let best=null;const left=suspects(m);
   for(const tool of tools(q,m))for(const ref of BOOL[tool]?[null]:ALL){
     const groups={};for(const i of left){const v=answerFor(i,tool,ref);groups[v]=(groups[v]||0)+1;}
     const worst=Math.max(...Object.values(groups));
     if(worst<left.length&&(!best||worst<best.worst))best={tool,ref,worst};
   }
   return best;
 }

 function start(id,k){
   const q=byId(id),m={id,k,solved:false,sel:null,wrong:0,help:false,msg:null};
   if(q.kind==='refute')Object.assign(m,{picks:[],why:null});
   if(q.kind==='model')Object.assign(m,{model:freshModel(q),verb:'swap'});
   if(q.kind==='venn')Object.assign(m,{place:{},names:q.mode==='place'?[q.a,q.b]:['','']});
   if(q.kind==='mystery')Object.assign(m,{reads:[],out:[],arm:null});
   if(q.kind==='route')Object.assign(m,{drops:[]});
   return m;
 }
 // Seçilebilecek görevler: önce hiç görülmeyenler. İlk gelişte sabit ve kolay görevle başlanır.
 function draw(levelId,seed,seen,count=4){
   const hash=id=>{let h=seed>>>0;for(const c of id)h=Math.imul(h^c.charCodeAt(0),2654435761)>>>0;return h;};
   const times=id=>seen.filter(x=>x===id).length;
   const pool=M.filter(q=>q.levelId===levelId).sort((a,b)=>times(a.id)-times(b.id)||hash(a.id)-hash(b.id));
   const first=M.find(q=>q.levelId===levelId);
   if(!times(first.id)){pool.splice(pool.indexOf(first),1);pool.unshift(first);}
   const out=[];
   for(const q of pool){if(out.length<count&&!(q.mode==='label'&&out.filter(id=>byId(id).mode==='label').length>1))out.push(q.id);}
   return out;
 }
 function actions(m){
   const q=byId(m.id);if(m.solved)return ['next'];
   const out=[];
   if(q.kind==='refute'){
     if(m.why!==null)out.push('why-0','why-1','why-2','why-3');
     else{out.push(...ALL.map(i=>'body-'+i));if(m.picks.length===1)out.push('fire');if(m.picks.length>1)out.push('holds');}
   }
   if(q.kind==='model'){
     for(const v of ['swap','ring','size','remove'])if(v!==m.verb)out.push('verb-'+v);
     out.push(...parts(q,{sel:m.sel,model:m.model,slots:m.model.slots,tray:m.model.tray}).map(p=>'part-'+p),'sound');
   }
   if(q.kind==='venn'){
     if(q.mode==='place'){out.push(...q.planets.map(i=>'body-'+i));if(m.sel!==null)out.push('zone-a','zone-ab','zone-b','zone-none');if(q.planets.every(i=>m.place[i]))out.push('lock');}
     else{for(const c of q.options)if(!m.names.includes(c)&&m.names.includes(''))out.push('name-'+c);m.names.forEach((n,i)=>{if(n)out.push('clear-'+i);});if(!m.names.includes(''))out.push('lock');}
   }
   if(q.kind==='mystery'){
     if(m.arm)out.push(...ALL.map(i=>'ref-'+i),'scan-'+m.arm);
     else{if(m.reads.length<q.scans)out.push(...tools(q,m).map(t=>'scan-'+t));out.push(...ALL.map(i=>'out-'+i),'send');
       if(m.reads.length>=q.scans&&suspects(m).length>1)out.push('again');}
   }
   if(q.kind==='route'){out.push(...ALL.filter(i=>!m.drops.includes(i)).map(i=>'drop-'+i));if(m.drops.length)out.push('undo');}
   // Kural avı, İki alan ve Kargo seferinde ipucu kayıt defteridir (rules.js).
   if(m.k===1&&!m.help&&!['refute','venn','route'].includes(q.kind))out.push('hint');
   return out;
 }
 // Yanıtı denetler. Dönen değer: {code, stepId, response} ya da denetim yoksa null.
 function apply(m,k){
   const q=byId(m.id),arg=k.slice(k.indexOf('-')+1);
   const verdict=(code,stepId,response,msg)=>{m.msg=msg;if(code){m.wrong++;msg.bad=true;}else m.solved=true;return {code,stepId,response:String(response)};};
   if(k==='hint'){m.help=true;return null;}
   if(q.kind==='refute'){
     const c=counters(q);
     if(k.startsWith('body-')){const i=+arg;m.picks=m.picks.includes(i)?m.picks.filter(x=>x!==i):m.picks.concat(i);m.msg=null;}
     else if(k==='fire'){
       const p=m.picks[0];
       if(c.includes(p)){m.why=p;m.msg={k:'r-why',p};return {code:null,stepId:'counterexample',response:String(p)};}
       m.picks=[];
       return verdict('E_RULE','counterexample',p,!has(p,q.who)?{k:'r-outside',p,who:q.who}:{k:'r-fits',p,who:q.who,must:q.must});
     }else if(k.startsWith('why-')){
       const chip=whyChips(q,m.why)[+arg];
       return chip.ok?verdict(null,'reason',chip.key,{k:'r-broke',p:m.why,who:q.who,must:q.must}):verdict('E_RULE','reason',chip.key,{k:chip.key==='is-'+q.who?'r-whyCondition':'r-whyOther',p:m.why});
     }else if(k==='holds'){
       // Kural sağlam demek için söz ettiği gezegenlerin tam olarak hepsi denetlenmiş olmalı.
       const members=ALL.filter(i=>has(i,q.who)),response=m.picks.slice().sort().join('.');
       if(c.length){m.picks=[];return verdict('E_RULE','checked',response,{k:'r-hasCounter'});}
       const extra=m.picks.find(i=>!members.includes(i));
       if(extra!==undefined)return verdict('E_RULE','checked',response,{k:'r-extra',p:extra,who:q.who});
       if(members.some(i=>!m.picks.includes(i)))return verdict('E_RULE','checked',response,{k:'r-missing'});
       return verdict(null,'checked',response,{k:'r-held'});
     }
     return null;
   }
   if(q.kind==='model'){
     if(k.startsWith('verb-')){m.verb=arg;m.sel=null;m.msg=null;return null;}
     if(k==='sound')return faults(m.model)?verdict('E_MODEL','verdict','sound',{k:'m-hidden'}):verdict(null,'verdict','sound',{k:'fix-none'});
     const id=k.slice(5);
     if(m.verb!=='remove'){
       if(m.sel===null){m.sel=id;m.msg=null;return null;}
       if(m.sel===id){m.sel=null;return null;}
     }
     const a=m.verb==='remove'?id:m.sel,b=m.verb==='remove'?undefined:id;m.sel=null;
     const next=tried(m.model,m.verb,a,b),response=[m.verb,a,b].filter(Boolean).join(':');
     if(!next){
       const bad=[a,b].filter(Boolean).find(x=>x.startsWith('gap')?false:!partOk(m.model,x));
       const good=[a,b].find(x=>x&&!x.startsWith('gap')&&!x.startsWith('t-'))||a;
       const name=x=>({part:x,body:x.startsWith('gap')?'':bodyAt(m.model,x)});
       return verdict('E_MODEL','repair',response,bad?{k:'m-half',...name(bad)}:{k:q.fix.length?'m-right':'m-wasFine',...name(good)});
     }
     m.model=next;
     if(!faults(m.model))return verdict(null,'repair',response,{k:'fix-'+q.flaw});
     m.msg={k:'m-more'};return {code:null,stepId:'repair',response};
   }
   if(q.kind==='venn'){
     if(k.startsWith('body-')){m.sel=m.sel===+arg?null:+arg;m.msg=null;}
     else if(k.startsWith('zone-')){m.place[m.sel]=arg;m.sel=null;m.msg=null;}
     else if(k.startsWith('name-')){m.names[m.names.indexOf('')]=arg;m.msg=null;}
     else if(k.startsWith('clear-')){m.names[+arg]='';m.msg=null;}
     else if(k==='lock'){
       if(q.mode==='place'){
         const p=q.planets.find(i=>m.place[i]!==region(q,i));
         return p===undefined?verdict(null,'fields',q.planets.map(i=>m.place[i]).join('.'),{k:'v-done',a:q.a,b:q.b})
           :verdict('E_GROUP','fields',p+':'+m.place[p],{k:'v-wrong',p,a:q.a,b:q.b,region:region(q,p),chosen:m.place[p]});
       }
       const [a,b]=m.names;
       const p=q.planets.find(i=>region(q,i,a,b)!==region(q,i));
       if(p===undefined)return verdict(null,'labels',a+'.'+b,{k:'v-named',a,b});
       const side=has(p,a)!==has(p,q.a)?0:1,crit=m.names[side];
       return verdict('E_GROUP','labels',a+'.'+b,{k:has(p,crit)?'v-labelOut':'v-labelIn',p,crit});
     }
     return null;
   }
   if(q.kind==='route'){
     if(k==='undo'){m.drops.pop();m.msg=null;return null;}
     m.drops.push(+arg);
     const left=q.answer.length-m.drops.length;
     if(left){m.msg={k:'c-next',n:left};return null;}
     const got=m.drops.slice(),response=got.join('.'),p=got.find(i=>!q.answer.includes(i));
     const ok=p===undefined&&(!q.ordered||got.every((v,i)=>v===q.answer[i]));
     if(ok)return verdict(null,'cargo',response,{k:'c-done',got});
     m.drops=[];
     return verdict('E_ROUTE','cargo',response,p===undefined?{k:'c-order',got}:{k:'c-wrong',got,p});
   }
   // Kayıp sonda
   if(k.startsWith('scan-')){
     if(m.arm){m.arm=null;return null;}
     if(BOOL[arg]){m.reads.push({tool:arg,ref:null,value:answerFor(q.target,arg)});m.msg={k:'q-read'};}
     else{m.arm=arg;m.msg=null;}
   }else if(k.startsWith('ref-')){
     m.reads.push({tool:m.arm,ref:+arg,value:answerFor(q.target,m.arm,+arg)});m.arm=null;m.msg={k:'q-read'};
   }else if(k.startsWith('out-')){
     const i=+arg;m.out=m.out.includes(i)?m.out.filter(x=>x!==i):m.out.concat(i);m.msg=null;
   }else if(k==='again'){
     m.reads=[];m.out=[];m.wrong++;m.msg={k:'q-again'};return {code:'E_CLUE',stepId:'scan',response:'again'};
   }else if(k==='send'){
     const left=ALL.filter(i=>!m.out.includes(i));
     if(left.length!==1){m.msg={k:left.length?'q-many':'q-none',n:left.length};return null;}
     const p=left[0],no=m.reads.find(r=>answerFor(p,r.tool,r.ref)!==r.value);
     if(no)return verdict('E_CLUE','send',p,{k:'q-contradict',p,read:no});
     const also=suspects(m).find(i=>i!==p);
     if(also!==undefined)return verdict('E_CLUE','send',p,{k:'q-weak',p:also});
     return verdict(null,'send',p,{k:'q-found',p});
   }
   return null;
 }
 function expected(m){
   const q=byId(m.id);if(m.solved)return 'next';
   if(q.kind==='refute'){
     if(m.why!==null)return 'why-'+whyChips(q,m.why).findIndex(x=>x.ok);
     const c=counters(q),want=c.length?[c.includes(m.picks[0])&&m.picks.length===1?m.picks[0]:c[0]]:ALL.filter(i=>has(i,q.who));
     const off=m.picks.find(i=>!want.includes(i));if(off!==undefined)return 'body-'+off;
     const add=want.find(i=>!m.picks.includes(i));if(add!==undefined)return 'body-'+add;
     return c.length?'fire':'holds';
   }
   if(q.kind==='model'){
     if(!faults(m.model))return 'sound';
     const [v,a,b]=q.fix.find(([v,a,b])=>tried(m.model,v,a,b));
     if(m.verb!==v)return 'verb-'+v;
     if(v==='remove')return 'part-'+a;
     return 'part-'+(m.sel===null?a:m.sel===a?b:m.sel);
   }
   if(q.kind==='venn'){
     if(q.mode==='place'){
       const p=q.planets.find(i=>m.place[i]!==region(q,i));
       if(p===undefined)return 'lock';
       return m.sel===p?'zone-'+region(q,p):'body-'+p;
     }
     const answer=[q.a,q.b];
     const bad=m.names.findIndex((n,i)=>n&&n!==answer[i]);if(bad>=0)return 'clear-'+bad;
     const empty=m.names.indexOf('');return empty<0?'lock':'name-'+answer[empty];
   }
   if(q.kind==='route'){
     const off=m.drops.some((v,i)=>q.ordered?v!==q.answer[i]:!q.answer.includes(v));
     return off?'undo':'drop-'+(q.ordered?q.answer[m.drops.length]:q.answer.find(i=>!m.drops.includes(i)));
   }
   const left=suspects(m);
   if(left.length>1){
     const best=bestScan(q,m);
     if(m.arm)return best&&best.tool===m.arm?'ref-'+best.ref:'scan-'+m.arm;
     return m.reads.length<q.scans&&best?'scan-'+best.tool:'again';
   }
   if(m.arm)return 'scan-'+m.arm;
   const i=ALL.find(x=>m.out.includes(x)===left.includes(x));
   return i===undefined?'send':'out-'+i;
 }
 window.ORBIT_MISSIONS={all:M,byId,has,must,counters,whyChips,region,partOk,faults,fits,suspects,tools,answerFor,start,draw,actions,apply,expected,NAMES};
})();
