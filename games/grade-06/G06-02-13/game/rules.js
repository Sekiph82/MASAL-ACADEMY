(() => {
 'use strict';
 const tasks=window.PALACE_TASKS;
 const LEVELS=tasks.map((q,i)=>({id:q.levelId,n:i+1,phase:q.phase==='guided_faded'?'partial':q.phase,count:i===5?3:i>=4?2:1}));
 const codes={ray:['E_RETURN','E_NORMAL','E_SURFACE','E_PATH','E_TARGET'],foil:['E_NO_REFLECTION','E_SCATTER','E_FAN'],lens:['E_CONVEX','E_BEND','E_SIZE'],paper:['E_SURFACE','E_ANGLE','E_NORMAL']};
 const repairs={E_RETURN:3,E_NORMAL:0,E_SURFACE:0,E_PATH:1,E_TARGET:1,E_NO_REFLECTION:2,E_SCATTER:2,E_FAN:2,E_CONVEX:5,E_BEND:5,E_SIZE:5,E_ANGLE:1};
 const ERROR_TO_LEVEL=Object.fromEntries(Object.entries(repairs).map(([k,i])=>[k,LEVELS[i].id]));
 const level=s=>LEVELS[s.li],phase=s=>level(s).id;
 function task(s){
  const q=tasks[s.li],n=s.variant;
  const pair=q.pairs?.[n];
  const data=pair?{src:pair[0],gate:pair[1],start:0}:q.forms?{use:q.uses[n],form:q.forms[n]}:q.data?{angle:q.data[n],surface:n%2===1}:{};
  return {...q,...data,id:q.id+'-'+(n+1)};
 }
 // Azimuth from the pivot to the emitter, clockwise from north.
 const reflect=(source,normal)=>2*normal-source;
 const image=(bend,far=false)=>bend<0?(far?-2:3-bend):3-bend;
 const event=(s,type,payload)=>s.events.push({type,payload:{levelId:phase(s),...payload}});
 function begin(s,repair=false){
  const i=s.li;
  s.variant=i<4?0:((s.seed%3+2)%3*2+s.ti+(i===5?3:2)*s.revision)%6;
  const q=task(s);
  if(repair&&i<4)s.flip=!s.flip;
  Object.assign(s,{step:i===0&&!repair?'intro':q.kind==='paper'?'exam':q.kind==='lens'?'bend':q.kind==='foil'?'crumple':q.lock?'trace':'turn',
    mirror:q.start||0,trace:0,normal:-30,rough:0,fan:-5,bend:0,size:3,far:false,input:'',ref:'',touched:false,
    probe:0,hint:i===0?3:i===6?0:i===1||repair?1:0,err:null,help:false,dirty:repair,repair});
 }
 function enter(s,i){
  Object.assign(s,{li:i,ti:0,done:false,revision:0,flip:false,records:[],tainted:false});
  begin(s);event(s,'level_started',{phase:level(s).phase});
 }
 function init(seed=1){
  const s={seed,events:[],history:[],board:[],mastery:{},unlocked:0,open:[],lastError:null};
  enter(s,0);return s;
 }
 function jumpTo(s,i){
  if(!LEVELS[i]||i>s.unlocked)return false;
  s.events=[];enter(s,i);return true;
 }
 function setup(s){
  const q=task(s),k=s.flip?-1:1;
  if(q.src==null)return q;
  return {...q,src:q.src*k,gate:q.gate*k};
 }
 const ranges={turn:['mirror',-20,20,5],trace:['trace',-95,95,5],reason:['normal',-90,90,5],crumple:['rough',0,2,1],fan:['fan',-5,35,5],bend:['bend',-2,2,1],size:['size',1,5,1],gauge:['probe',0,90,5]};
 const nextStep={turn:'trace',trace:'reason',crumple:'fan',bend:'size'};
 function actions(s){
  if(s.done)return [];
  let ids=[];
  const r=ranges[s.step];
  if(r){
   if(s[r[0]]>r[1])ids.push('left');
   if(s[r[0]]<r[2])ids.push('right');
   if(s.step==='gauge')ids.push('close');
   else if(s.touched||['turn','bend','size','crumple'].includes(s.step))ids.push(nextStep[s.step]?'lock':'test');
   if(['reason','trace','size','fan'].includes(s.step)&&!(s.li===0&&s.step==='trace'))ids.push('back');
  }else if(s.step==='intro')ids=['wind'];
  else if(s.step==='observe'){
   ids=[s.err?'repair':'next'];
   if(s.li===5)ids.push('distance');
   if(task(s).kind==='ray')ids.push('measure');
  }else if(s.step==='exam'){
   if(s.input.length<2)ids.push(...Array.from({length:10},(_,i)=>'key-'+i));
   if(s.input)ids.push('key-del');
   ids.push('ref-normal','ref-surface');
   if(s.input&&s.ref)ids.push('check');
  }
  if(!['observe','gauge'].includes(s.step)&&s.li>0&&s.li<6&&!s.help)ids.push('hint');
  return [...ids.map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
 }
 function evidence(s){
  const q=setup(s),diff=(a,b)=>Math.abs(a-b);
  if(q.kind==='paper')return [['angle',s.input+'°',Number(s.input)===q.angle?null:Number(s.input)===90-q.angle?'E_SURFACE':'E_ANGLE'],['reference',s.ref,s.ref==='normal'?null:'E_NORMAL']];
  if(q.kind==='lens')return [['shape',s.bend+' bend',Math.sign(s.bend)===Math.sign(q.form)?null:s.bend>0&&q.form<0?'E_CONVEX':'E_BEND'],
    ['scale',s.size+' scale',s.size===image(s.bend)?null:s.bend>0&&s.size>3?'E_CONVEX':'E_SIZE']];
  if(q.kind==='foil')return [['material',s.rough+' folds',s.rough===2?null:'E_SCATTER'],['spread',s.fan+'°',s.fan<0?'E_NO_REFLECTION':s.fan!==s.rough*10?'E_FAN':null]];
  const ray=reflect(q.src,s.mirror);
  const wrong=diff(s.trace,ray)>5;
  return [['direction',s.trace+'°',!wrong?null:diff(s.trace,q.src)<=5?'E_RETURN':'E_PATH'],
    ['reference',s.normal+'°',diff(s.normal,s.mirror)<=5?null:Math.abs(diff(s.normal,s.mirror)-90)<=5?'E_SURFACE':'E_NORMAL'],
    ['gate',s.mirror+'°',ray===q.gate?null:'E_TARGET']];
 }
 function test(s){
  const q=setup(s),ev=evidence(s);
  for(const [stepId,response,errorCode] of ev)event(s,'attempt',{taskId:q.id+(s.flip?'-R':''),stepId,response,correct:!errorCode,errorCode,hintLevel:s.hint});
  s.err=ev.find(x=>x[2])?.[2]||null;
  s.step='observe';
  if(s.err){
   s.lastError={code:s.err,levelId:ERROR_TO_LEVEL[s.err],taskId:q.id};
   s.dirty=s.tainted=true;
  }
  if(q.kind==='ray'){
   const angle=Math.abs(q.src-s.mirror);
   s.board.push({incoming:angle,outgoing:Math.abs(reflect(q.src,s.mirror)-s.mirror)});
   s.board=s.board.slice(-5);
  }
  s.history.push({id:q.id,kind:q.kind,err:s.err,help:s.help,values:ev.map(e=>e[1]),observed:q.kind==='foil'?s.rough*10:q.kind==='lens'?image(s.bend):q.kind==='ray'?reflect(q.src,s.mirror):null});
  s.history=s.history.slice(-30);
 }
 function finish(s){
  const lv=level(s),q=task(s);
  s.records.push({id:q.id,clean:!s.dirty&&!s.help,independent:s.li>=4&&!s.hint&&!s.dirty&&!s.help});
  if(s.ti+1<lv.count){s.ti++;begin(s);return;}
  const clean=s.records.filter(x=>x.independent).length;
  if(s.li>=4&&!(lv.id in s.mastery))s.mastery[lv.id]=false;
  if(s.li>=4&&!s.tainted&&clean===lv.count&&new Set(s.records.map(x=>x.id)).size>=2)s.mastery[lv.id]=true;
  if(!s.open.includes(s.li))s.open.push(s.li);
  if(s.li===1)event(s,'tutorial_completed',{});
  event(s,'level_completed',{phase:lv.phase,tasksTotal:lv.count,tasksCorrect:s.records.filter(x=>x.clean).length,tasksIndependentCorrect:clean});
  if(s.li===LEVELS.length-1){s.done=true;return;}
  s.unlocked=Math.max(s.unlocked,s.li+1);enter(s,s.li+1);
 }
 function apply(s,a){
  const id=a.id;s.events=[];
  if(id==='listen')return;
  if(id==='measure'){s.step='gauge';s.probe=0;return;}
  if(id==='close'){s.step='observe';return;}
  if(id==='wind'){s.step='trace';return;}
  if(id==='hint'){s.help=s.tainted=true;s.hint=1;event(s,'hint_used',{taskId:task(s).id,hintLevel:1});return;}
  if(id==='left'||id==='right'){
   const [key,min,max,step]=ranges[s.step];s[key]=Math.max(min,Math.min(max,s[key]+step*(id==='right'?1:-1)));s.touched=true;
  }else if(id==='lock'){s.step=nextStep[s.step];s.touched=false;}
  else if(id==='back'){s.step={trace:'turn',reason:'trace',fan:'crumple',size:'bend'}[s.step];s.touched=true;}
  else if(id==='test'||id==='check')test(s);
  else if(id==='distance')s.far=!s.far;
  else if(id==='repair'){s.revision++;begin(s,true);}
  else if(id==='next')finish(s);
  else if(id.startsWith('ref-'))s.ref=id.slice(4);
  else if(id.startsWith('key-'))s.input=id==='key-del'?s.input.slice(0,-1):s.input+id.slice(-1);
 }
 function expected(s){
  const q=setup(s);
  if(s.step==='intro')return 'wind';
  if(s.step==='gauge')return 'close';
  if(s.step==='observe')return s.err?'repair':'next';
  if(s.step==='exam'){
   if(String(q.angle)!==s.input)return String(q.angle).startsWith(s.input)?'key-'+String(q.angle)[s.input.length]:'key-del';
   return s.ref==='normal'?'check':'ref-normal';
  }
  const r=ranges[s.step],v=s[r[0]],goal={turn:(q.src+q.gate)/2,trace:q.gate,reason:s.mirror,crumple:2,fan:20,bend:q.form,size:image(q.form)}[s.step];
  if(v!==goal)return v<goal?'right':'left';
  const confirm=nextStep[s.step]?'lock':'test';
  return actions(s).some(a=>a.id===confirm)?confirm:'right';
 }
 function solve(state){
  const s=JSON.parse(JSON.stringify(state)),route=[];
  while(!s.done&&route.length<400){const id=expected(s);if(!actions(s).some(x=>x.id===id))throw Error(s.step+' '+id);route.push(id);apply(s,{id});}
  return route;
 }
 window.GAME_RULES={LEVELS,ERROR_TO_LEVEL,codes,ranges,reflect,image,task:setup,evidence,init,actions,apply,phase,level,jumpTo,solve,expected,
  step:s=>({kind:s.step}),stage:s=>level(s).phase,status:s=>s.done?'won':'playing',progress:s=>s.done?1:(s.li+s.ti/level(s).count)/LEVELS.length,
  goodActions:s=>new Set([expected(s)]),tags(s,a){
   if(a.idle||['hint','back','distance','repair','measure','close'].includes(a.id))return [];
   const ok=['check','test'].includes(a.id)?evidence(s).every(e=>!e[2]):a.id===expected(s);
   return ['K'+(Number(task(s).outcome.slice(-2))-16)+':'+(ok?'follow':'violate')];
  }};
})();