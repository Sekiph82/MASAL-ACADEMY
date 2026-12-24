(() => {
 'use strict';
 const {levels:LEVELS,tasks,planets,repairs}=window.ORBIT_DATA;
 const ERROR_TO_LEVEL=Object.fromEntries(Object.entries(repairs).map(([k,n])=>[k,LEVELS[n-1].id]));
 const metrics=['surface','moon','ring','distance','size'];
 const level=s=>LEVELS[s.li],task=s=>tasks.find(q=>q.id===s.queue[s.ti]);
 const phase=s=>level(s).id;
 const exam=s=>level(s).phase==='exam';
 const clone=s=>JSON.parse(JSON.stringify(s));
 const emit=(s,type,data)=>s.events.push({type,payload:{levelId:phase(s),...data}});
 const variants=(li,slot)=>tasks.filter(q=>q.levelId===LEVELS[li].id&&q.slot===slot);
 function begin(s){
   const q=task(s),demo=s.li===0;
   Object.assign(s,{step:exam(s)?'paper':'plan',order:q.planets.slice(),route:demo?q.answer.slice():[],
     sensor:demo?'surface':null,selected:null,pair:[],prediction:null,err:null,attempted:false,
     dirty:false,help:false,hint:demo?3:s.li===1?2:0,repair:null,moved:false,find:null});
 }
 function enter(s,i){
   s.li=i;s.ti=0;s.done=false;s.queue=[];s.unlocked=Math.max(s.unlocked,i);
   s.visits[i]=(s.visits[i]||0)+1;
   for(let j=0;j<(i<4?1:2);j++){
     const vs=variants(i,j);
     s.queue.push(vs[(s.seed+s.visits[i]-2)%vs.length].id);
   }
   s.round=[]; begin(s);emit(s,'level_started',{phase:level(s).phase});
 }
 function init(seed=1){
   const s={seed:seed>>>0||1,version:1,visits:{},mastery:{},cleanEvidence:{},unlocked:0,events:[],records:[],network:[],log:[],find:null};
   enter(s,0);return s;
 }
 function jumpTo(s,i){
   if(!LEVELS[i]||s.unlocked<i)return false;
   s.events=[];enter(s,i);return true;
 }
 function outcome(s){
   const q=task(s);
   if(q.group)return q.planets.every(p=>s.route.includes(p)===q.answer.includes(p));
   return s.order.every((p,i)=>p===q.answer[i]);
 }
 function pairValid(s){
   const q=task(s),[a,b]=s.pair;
   return s.pair.length===2&&(q.group?q.answer.includes(a)!==q.answer.includes(b):
     [a,b].includes(q.answer[0])&&[a,b].includes(q.answer[2]));
 }
 function check(s,stepId,response,code){
   emit(s,'attempt',{taskId:task(s).id,stepId,response:String(response),correct:!code,errorCode:code||null,hintLevel:s.hint});
   if(code){
     s.dirty=true;
     if(!s.err){s.err=code;s.repair={levelId:ERROR_TO_LEVEL[code],code};}
   }
 }
 function assess(s,predict){
   const q=task(s),prefix=predict?'claim-':'proof-';
   s.err=null;
   // An unrelated tool cannot confirm or refute the claim, so it is reported first.
   check(s,prefix+'method',s.sensor,s.sensor===q.metric?null:'E_METHOD');
   check(s,prefix+'model',(q.group?s.route:s.order).join('.'),outcome(s)?null:'E_'+q.metric.toUpperCase());
   if(!predict&&!exam(s))check(s,'proof-pair',s.pair.join('.'),pairValid(s)?null:'E_PAIR');
   if(s.err&&!exam(s))s.hint=Math.max(s.hint,1);
 }
 function actions(s){
   if(s.done)return [];
   const q=task(s),demo=s.li===0;
   const ids=[];
   if(s.step==='linked')ids.push('next');
   else if(demo)ids.push(s.step==='plan'?'launch':'confirm');
   else {
     for(const m of metrics)if(m!==s.sensor)ids.push('tool-'+m);
     for(const p of s.order)ids.push('body-'+p);
     if(s.step==='scan'||s.step==='wire')ids.push(s.step==='wire'?'edit':'wire');
     const ready=s.sensor&&(q.group?s.route.length:s.moved)&&s.selected===null;
     if(ready&&s.step==='plan')ids.push('launch');
     if(ready&&(exam(s)||s.step==='wire'&&s.pair.length===2))ids.push('confirm');
     if(!s.help&&s.li<4)ids.push('hint');
   }
   return [...ids.map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
 }
 function finish(s){
   const q=task(s),clean=!s.dirty&&!s.help,independent=s.li>=4&&clean&&!s.hint;
   const rec={id:q.id,levelId:phase(s),clean,independent,claim:s.prediction,method:s.sensor,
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
   if(s.li===LEVELS.length-1)s.done=true;else enter(s,s.li+1);
 }
 function apply(s,a){
   const k=a.id,q=task(s);
   s.events=[];
   if(!actions(s).some(x=>x.id===k)||k==='listen')return;
   if(k==='next'){finish(s);return;}
   if(k==='hint'){s.help=true;s.hint=Math.max(1,s.hint);emit(s,'hint_used',{taskId:q.id,hintLevel:s.hint});return;}
   if(k.startsWith('tool-')){
     s.sensor=k.slice(5);
     s.pair=[];s.err=null;return;
   }
   if(k==='edit'||k==='wire'){
     s.selected=null;s.pair=[];s.err=null;s.step=k==='edit'?'scan':'wire';return;
   }
   if(k.startsWith('body-')){
     const p=Number(k.slice(5));s.err=null;
     if(s.step==='wire'){
       if(s.pair.includes(p))s.pair=s.pair.filter(x=>x!==p);
       else s.pair=s.pair.length===2?[p]:[...s.pair,p];
     }else if(q.group){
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
     if(s.li===0)s.pair=[3,4];
   }
   if(k==='confirm'){
     assess(s,false);s.attempted=true;
     if(!s.err){
       s.step='linked';
       if(!exam(s)){
         // Each repaired relay adds one planet to the captain's log.
         s.find=q.planets.find(p=>!s.log.includes(p))??q.planets[0];
         if(!s.log.includes(s.find))s.log.push(s.find);
       }
     }
     else if(!exam(s)){s.pair=[];s.step=s.err==='E_PAIR'?'wire':'scan';}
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
   if(s.step==='linked')return 'next';
   if(s.li===0)return s.step==='plan'?'launch':'confirm';
   const q=task(s);
   if(s.sensor!==q.metric)return 'tool-'+q.metric;
   if(s.step==='wire'){
     if(!outcome(s))return 'edit';
     if(pairValid(s))return 'confirm';
     const want=q.group?[q.answer[0],s.order.find(p=>!q.answer.includes(p))]:[q.answer[0],q.answer[2]];
     return 'body-'+(s.pair.find(p=>!want.includes(p))??want.find(p=>!s.pair.includes(p)));
   }
   if(!q.group&&s.selected!==null){
     const p=s.selected; return 'body-'+s.order[q.answer.indexOf(p)];
   }
   if(!outcome(s))return 'body-'+(q.group?s.order.find(p=>q.answer.includes(p)!==s.route.includes(p)):s.order.find((p,i)=>p!==q.answer[i]));
   return exam(s)?'confirm':s.step==='plan'?'launch':'wire';
 }
 function solve(state){
   const s=clone(state),route=[];
   while(!s.done&&route.length<450){const id=expected(s);apply(s,{id});route.push(id);}
   if(!s.done)throw Error('Eksik rota '+task(s).id);
   return route;
 }
 function tags(s,a){
   if(a.idle||a.id==='hint')return [];
   const q=task(s),k=a.id;
   const key=k.startsWith('tool-')||s.step==='wire'?3:q.group?1:2;
   let ok=k===expected(s);
   if(k==='launch'||k==='confirm')ok=outcome(s)&&s.sensor===q.metric&&(k==='launch'||exam(s)||pairValid(s));
   if(k.startsWith('body-')){
     const p=+k.slice(5);
     if(s.step==='wire')ok=s.pair.length===0?(q.group||p!==q.answer[1]):pairValid({...s,pair:[s.pair[0],p]});
     else if(q.group)ok=s.route.includes(p)!==q.answer.includes(p);
     else if(s.selected===null)ok=q.answer.indexOf(p)!==s.order.indexOf(p);
     else ok=s.order.indexOf(p)===q.answer.indexOf(s.selected)||s.order.indexOf(s.selected)===q.answer.indexOf(p);
   }
   return ['K'+key+':'+(ok?'follow':'violate')];
 }
 window.GAME_RULES={LEVELS,ERROR_TO_LEVEL,planets,metrics,level,task,init,phase,jumpTo,actions,apply,solve,tags,exam,outcome,pairValid,clue,
   goodActions:s=>new Set([expected(s)]),status:s=>s.done?'won':'playing',
   step:s=>({kind:s.step+(task(s).group?'-route':'-swap')}),
   progress:s=>s.done?1:(s.li+(s.ti+(s.step==='linked'?1:s.prediction?.5:0))/s.queue.length)/LEVELS.length};
})();
