(() => {
 'use strict';
 const {levels:LEVELS,tasks,planets,repairs}=window.ORBIT_DATA,X=window.ORBIT_MISSIONS;
 // Oyun sırası kimliklerden ayrıdır: eski bölümlerin numarası (ve eski kayıtlar) değişmez.
 const ORDER=window.ORBIT_DATA.order.map(n=>LEVELS.findIndex(l=>l.n===n)),LAST=ORDER.length-1;
 const ERROR_TO_LEVEL=Object.fromEntries(Object.entries(repairs).map(([k,n])=>[k,LEVELS[n-1].id]));
 const metrics=['surface','moon','ring','distance','size'];
 const level=s=>LEVELS[s.li],task=s=>tasks.find(q=>q.id===s.queue[s.ti])||X.byId(s.queue[s.ti]);
 const phase=s=>level(s).id;
 const exam=s=>level(s).phase==='exam';
 const clone=s=>JSON.parse(JSON.stringify(s));
 const emit=(s,type,data)=>s.events.push({type,payload:{levelId:phase(s),...data}});
 const variants=(li,slot)=>tasks.filter(q=>q.levelId===LEVELS[li].id&&q.slot===slot);
 function begin(s){
   const q=task(s),demo=s.li===0;
   s.slip=false;
   if(q.kind){
     s.m=X.start(q.id,s.ti);s.seen.push(q.id);
     // Kargo seferi yinelenince her görev sıradaki düzeniyle gelir.
     if(q.kind==='route')s.m.v=((s.visits[s.li]||1)-1)%X.byId(q.id).variants.length;
     Object.assign(s,{step:'mission',order:[],route:[],sensor:null,selected:null,pair:[],prediction:null,err:null,attempted:false,dirty:false,help:false,hint:s.ti===0?2:0,repair:null,moved:false,find:null});
     return;
   }
   s.m=null;
   Object.assign(s,{step:exam(s)?'paper':'plan',order:q.planets.slice(),route:demo?q.answer.slice():[],
     sensor:demo?'surface':null,selected:null,pair:[],prediction:null,err:null,attempted:false,
     dirty:false,help:false,hint:demo?3:s.li===1?2:0,repair:null,moved:false,find:null});
 }
 // avoid: az önce çözülen görevler. Yineleme turu cevabı yeni gösterilmiş bir görevle başlamaz.
 function enter(s,i,avoid=[]){
   s.li=i;s.ti=0;s.done=false;s.queue=[];s.again=false;s.marked=null;
   if(!LEVELS[i].kind)s.unlocked=Math.max(s.unlocked,i);
   s.far=Math.max(s.far,ORDER.indexOf(i));
   s.visits[i]=(s.visits[i]||0)+1;
   if(LEVELS[i].kind)s.queue=X.draw(LEVELS[i].id,(s.seed+s.visits[i]-1)>>>0,s.seen);
   else for(let j=0;j<(i<4?1:2);j++){
     const vs=variants(i,j);
     const turn=vs.map((_,k)=>vs[(s.seed+s.visits[i]-2+k)%vs.length].id);
     s.queue.push(turn.find(id=>!avoid.includes(id))??turn[0]);
   }
   s.round=[]; begin(s);emit(s,'level_started',{phase:level(s).phase});
 }
 function init(seed=1){
   const s={seed:seed>>>0||1,version:1,visits:{},mastery:{},cleanEvidence:{},unlocked:0,far:0,seen:[],passed:{},review:{},shaky:{},ov:2,events:[],records:[],network:[],log:[],find:null};
   enter(s,0);return s;
 }
 // Eski (7 bölümlük) kayıt: ulaşılan yere kadarki her bölüm, aradaki yeni bölümlerle birlikte açılır.
 function upgrade(s){
   // 11 bölümlük kayıt: Kargo seferi oyun sırasında İki alandan sonraya (7. konum) girdi; ulaşılan yer kaymasın.
   if(s.ov!==2){if(s.far>=7)s.far++;s.ov=2;}
   s.seen??=[];s.passed??={};s.review??={};s.shaky??={};s.m??=null;
   // Sıralama biçimindeki yarım Kargo görevi yeni biçimde baştan kurulur.
   // Yayımlanmamış ara biçimlerden kalan Kargo görevi yeni biçimde baştan kurulur.
   if(s.m&&LEVELS[s.li]?.kind==='route'&&(!s.m.legs||s.queue.some(id=>!X.byId(id)))){s.queue=X.draw(LEVELS[s.li].id,s.seed,[]);s.ti=0;s.round=[];s.m=X.start(s.queue[0],0);}
   s.far??=s.done?LAST:Math.max(...ORDER.map((li,pos)=>!LEVELS[li].kind&&li<=s.unlocked?pos:0));
   return s;
 }
 const open=(s,i)=>ORDER.indexOf(i)<=s.far||i<=s.unlocked;
 function advance(s){
   const pos=ORDER.indexOf(s.li);
   if(pos===LAST)s.done=true;else enter(s,ORDER[pos+1]);
 }
 function jumpTo(s,i){
   if(!LEVELS[i]||!open(s,i))return false;
   s.events=[];enter(s,i);return true;
 }
 function outcome(s){
   const q=task(s);
   if(q.group)return q.planets.every(p=>s.route.includes(p)===q.answer.includes(p));
   return s.order.every((p,i)=>p===q.answer[i]);
 }
 // Doğru cevaptan sonra yan yana gösterilen iki gezegen: gruptan biriyle dışından biri ya da sıranın iki ucu.
 const contrast=q=>q.group?[q.answer[0],q.planets.find(p=>!q.answer.includes(p))]:[q.answer[0],q.answer[2]];
 function check(s,stepId,response,code){
   emit(s,'attempt',{taskId:task(s).id,stepId,response:String(response),correct:!code,errorCode:code||null,hintLevel:s.hint});
   if(code){
     s.dirty=true;
     // Ölçümden önceki tahmin tutmayabilir: bölümü yineleten “yanlış” sayılmaz.
     if(stepId!=='claim-model')s.slip=true;
     if(!s.err){s.err=code;s.repair={levelId:ERROR_TO_LEVEL[code],code};}
   }
 }
 function assess(s,predict){
   const q=task(s),prefix=predict?'claim-':'proof-';
   s.err=null;
   // An unrelated tool cannot confirm or refute the claim, so it is reported first.
   check(s,prefix+'method',s.sensor,s.sensor===q.metric?null:'E_METHOD');
   check(s,prefix+'model',(q.group?s.route:s.order).join('.'),outcome(s)?null:'E_'+q.metric.toUpperCase());
   if(s.err&&!exam(s))s.hint=Math.max(s.hint,1);
 }
 function actions(s){
   if(s.done)return [];
   if(s.m)return [...X.actions(s.m).concat(logHint(s)?['log']:[]).map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
   const q=task(s),demo=s.li===0;
   const ids=[];
   if(s.step==='linked')ids.push('next');
   else if(demo)ids.push(s.step==='plan'?'launch':'confirm');
   else {
     for(const m of metrics)if(m!==s.sensor)ids.push('tool-'+m);
     for(const p of s.order)ids.push('body-'+p);
     const ready=s.sensor&&(q.group?s.route.length:s.moved)&&s.selected===null;
     if(ready&&s.step==='plan')ids.push('launch');
     if(ready&&(exam(s)||s.step==='scan'))ids.push('confirm');
     if(!s.help&&s.li<4)ids.push('hint');
   }
   return [...ids.map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
 }
 function finish(s){
   const q=task(s),clean=!s.dirty&&!s.help,independent=s.li>=4&&clean&&!s.hint;
   const rec={id:q.id,levelId:phase(s),clean,independent,wrong:!!s.slip,claim:s.prediction,method:s.sensor,
     product:(q.group?s.route:s.order).slice(),pair:s.pair.slice(),repair:s.repair};
   s.round.push(rec);s.records.push(rec);
   if(!exam(s)&&!s.network.includes(q.levelId+q.slot))s.network.push(q.levelId+q.slot);
   const count=s.li<4?1:2;
   if(!clean&&s.li>0&&s.ti<count){
     const pool=variants(s.li,q.slot);
     const alt=pool[(q.variant+1)%pool.length];
     s.queue.push(alt.id);
   }
   if(s.ti+1<s.queue.length){s.ti++;begin(s);return;}
   const n=s.round.filter(r=>r.independent).length;
   s.cleanEvidence[phase(s)]=s.round.filter(r=>r.independent).map(r=>r.id);
   if(s.li===4&&n===2&&s.round.length===2)s.mastery[phase(s)]=true;
   if(s.li===1)emit(s,'tutorial_completed',{});
   emit(s,'level_completed',{phase:level(s).phase,tasksTotal:s.round.length,
      tasksCorrect:s.round.filter(r=>r.clean).length,tasksIndependentCorrect:n});
   // Yineleme: L02–L04’te hiçbir görev yanlışsız, L05–L07’de hiçbir görev temiz çözülmediyse (bir kez).
   leave(s,s.li===0||(s.li<4?!s.round.every(r=>r.wrong):s.round.some(r=>r.clean)));
 }
 // Bir bölüm en çok bir kez yinelenir. Yine olmazsa “tekrar bakılacak” diye işaretlenir ve geçilmiş sayılmaz.
 function leave(s,ok){
   const id=phase(s),title=level(s).title;
   if(!ok&&!s.again){enter(s,s.li,s.round.map(r=>r.id));s.again=true;return;}
   // Rehberli bölüm temiz çözüm olmadan geçildiyse (tahmin tutmadı, sonuç ölçümden alındı) haritada belli olur.
   if(ok&&s.li>0&&s.li<4&&s.round.every(r=>!r.clean))s.shaky[id]=true;else if(ok)delete s.shaky[id];
   if(ok){s.passed[id]=true;delete s.review[id];}else if(!s.passed[id])s.review[id]=true;
   const marked=!ok&&s.review[id]?title:null;
   advance(s);s.marked=marked;
 }
 // Yeni bölümlerde dört görevin en az üçü ilk seferde ve istenen ipucu olmadan doğru olmalı.
 function finishMission(s){
   const m=s.m,clean=!m.wrong&&!m.help;
   // Kayıp sondada defter açıktır: sonuç, akılda tutulan bilgi için bağımsız kanıt sayılmaz.
   const rec={id:m.id,levelId:phase(s),clean,independent:clean&&m.k>0&&level(s).kind!=='mystery',method:level(s).kind,repair:s.repair};
   s.round.push(rec);s.records.push(rec);
   if(s.ti+1<s.queue.length){s.ti++;begin(s);return;}
   const good=s.round.filter(r=>r.clean).length;
   emit(s,'level_completed',{phase:level(s).phase,tasksTotal:s.round.length,tasksCorrect:good,tasksIndependentCorrect:s.round.filter(r=>r.independent).length});
   // Defteri ilk iki görevde açan çocuk en çok 2 temiz toplar; son iki görev ipucusuz doğruysa yineletilmez.
   // Kargo seferinde bütün seferler tek turda gelir: dörtte üçü temiz olmalı ya da son üçü yardımsız doğru.
   const all=s.round.length,late=level(s).kind==='route'?all>=4&&s.round.slice(-3).every(r=>r.clean):['refute','venn'].includes(level(s).kind)&&all===4&&s.round[2].clean&&s.round[3].clean;
   leave(s,good>=Math.ceil(all*.7)||late);
 }
 // Kayıt defteri Kural avı ile İki alanda bir ipucudur: ilk iki görevde açılır ve açmak kaydedilir.
 const logHint=s=>!!s.m&&!s.m.solved&&!s.m.help&&s.m.k<=1&&['refute','venn','route'].includes(X.byId(s.m.id).kind);
 function apply(s,a){
   const k=a.id,q=task(s);
   s.events=[];
   if(!actions(s).some(x=>x.id===k)||k==='listen')return;
   if(s.m){
     if(k==='next'){finishMission(s);return;}
     if(k==='hint'||k==='log'){s.help=true;s.hint=1;emit(s,'hint_used',{taskId:q.id,hintLevel:1});}
     if(k==='log'){s.m.help=true;return;}
     const res=X.apply(s.m,k);
     if(!res)return;
     emit(s,'attempt',{taskId:q.id,stepId:res.stepId,response:res.response,correct:!res.code,errorCode:res.code,hintLevel:level(s).kind==='mystery'?Math.max(1,s.hint):s.hint});
     if(res.code){s.err=res.code;s.dirty=true;s.repair={levelId:ERROR_TO_LEVEL[res.code],code:res.code};s.hint=Math.max(s.hint,1);}else s.err=null;
     if(s.m.solved)s.step='linked';
     return;
   }
   if(k==='next'){finish(s);return;}
   if(k==='hint'){s.help=true;s.hint=Math.max(1,s.hint);emit(s,'hint_used',{taskId:q.id,hintLevel:s.hint});return;}
   if(k.startsWith('tool-')){
     s.sensor=k.slice(5);
     s.pair=[];s.err=null;return;
   }
   if(k.startsWith('body-')){
     const p=Number(k.slice(5));s.err=null;
     if(q.group){
       if(s.route.includes(p))s.route=s.route.filter(x=>x!==p);else s.route.push(p);
     }else if(s.selected===null)s.selected=p;
     else {
       const i=s.order.indexOf(s.selected),j=s.order.indexOf(p);
       if(i!==j){[s.order[i],s.order[j]]=[p,s.selected];s.moved=true;}
       s.selected=null;
     }
     return;
   }
   if(k==='launch'){
     assess(s,true);
     s.prediction={order:s.order.slice(),route:s.route.slice(),sensor:s.sensor,error:s.err};
     s.step='scan';
   }
   if(k==='confirm'){
     assess(s,false);s.attempted=true;
     if(!s.err){
       s.step='linked';s.pair=contrast(q);
       if(!exam(s)){
         // Each repaired relay adds one planet to the captain's log.
         s.find=q.planets.find(p=>!s.log.includes(p))??q.planets[0];
         if(!s.log.includes(s.find))s.log.push(s.find);
       }
     }
     else if(!exam(s)){s.pair=[];s.step='scan';}
   }
 }
 // What the instruments showed about the first planet (or pair) that contradicts the model.
 function clue(s){
   const q=task(s);
   if(q.group){
     const wrong=q.planets.filter(i=>s.route.includes(i)!==q.answer.includes(i)),p=wrong.find(i=>s.route.includes(i))??wrong[0];
     return p===undefined?null:{p,chosen:s.route.includes(p)};
   }
   const key=q.metric==='size'?'diameter':'light';
   const i=s.order.findIndex((p,n)=>n&&planets[s.order[n-1]][key]>planets[p][key]);
   return i<0?null:{a:s.order[i-1],b:s.order[i]};
 }
 function expected(s){
   if(s.done)return null;
   if(s.m)return X.expected(s.m);
   if(s.step==='linked')return 'next';
   if(s.li===0)return s.step==='plan'?'launch':'confirm';
   const q=task(s);
   if(s.sensor!==q.metric)return 'tool-'+q.metric;
   if(!q.group&&s.selected!==null){
     const p=s.selected; return 'body-'+s.order[q.answer.indexOf(p)];
   }
   if(!outcome(s))return 'body-'+(q.group?s.order.find(p=>q.answer.includes(p)!==s.route.includes(p)):s.order.find((p,i)=>p!==q.answer[i]));
   return !exam(s)&&s.step==='plan'?'launch':'confirm';
 }
 function solve(state){
   const s=clone(state),route=[];
   while(!s.done&&route.length<450){const id=expected(s);apply(s,{id});route.push(id);}
   if(!s.done)throw Error('Eksik rota '+task(s).id);
   return route;
 }
 function tags(s,a){
   if(a.idle||a.id==='hint')return [];
   if(s.m)return ['K'+(level(s).kind==='model'?2:1)+':'+(a.id===expected(s)?'follow':'violate')];
   const q=task(s),k=a.id;
   const key=k.startsWith('tool-')?3:q.group?1:2;
   let ok=k===expected(s);
   if(k==='launch'||k==='confirm')ok=outcome(s)&&s.sensor===q.metric;
   if(k.startsWith('body-')){
     const p=+k.slice(5);
     if(q.group)ok=s.route.includes(p)!==q.answer.includes(p);
     else if(s.selected===null)ok=q.answer.indexOf(p)!==s.order.indexOf(p);
     else ok=s.order.indexOf(p)===q.answer.indexOf(s.selected)||s.order.indexOf(s.selected)===q.answer.indexOf(p);
   }
   return ['K'+key+':'+(ok?'follow':'violate')];
 }
 window.GAME_RULES={LEVELS,ORDER,open,upgrade,ERROR_TO_LEVEL,planets,metrics,level,task,init,phase,jumpTo,actions,apply,solve,tags,exam,outcome,clue,
   goodActions:s=>new Set([expected(s)]),status:s=>s.done?'won':'playing',
   step:s=>({kind:s.m?'mission-'+level(s).kind:s.step+(task(s).group?'-route':'-swap')}),
   progress:s=>s.done?1:(ORDER.indexOf(s.li)+(s.ti+(s.step==='linked'?1:s.prediction?.5:0))/s.queue.length)/ORDER.length};
})();
