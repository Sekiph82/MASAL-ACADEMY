(() => {
  'use strict';
  const tasks = window.SINK_TASKS;
  const id = 'G06-02-17-L01';
  const LEVELS = [{ id, phase:'model', count:tasks.length, n:1 }];
  const repairs = { E_MASS_ONLY:'compare', E_SIZE_ONLY:'compare', E_READ:'read', E_DIVIDE_ORDER:'divide',
    E_UNIT:'divide', E_CALC:'divide', E_COMPARE:'relate', E_PREDICT:'flag' };
  const ERROR_TO_LEVEL = Object.fromEntries(Object.keys(repairs).map(k=>[k,id]));
  const task = s=>tasks[s.order[s.ti]];
  function density(m,v) {
    if (!Number.isFinite(m)||!Number.isFinite(v)||m<=0||v<=0) throw RangeError('Ölçüm');
    return m/v;
  }
  const position = (m,v)=>density(m,v)<1?'float':m===v?'stay':'sink';
  const relation = q=>q.m<q.v?'lt':q.m>q.v?'gt':'eq';
  const fmt = n=>String(n).replace('.',',');
  const phase = s=>({guided_faded:'partial'})[task(s).phase] || task(s).phase;
  const attemptPhase = s=>phase(s)==='independent';
  const event = (s,type,payload)=>s.events.push({type,payload:{levelId:id,...payload}});
  function begin(s) {
    Object.assign(s,{step:'weigh',input:'',unit:0,reverse:false,flag:null,err:null,dirty:false,
      hint:phase(s)==='model'?3:phase(s)==='guided'?1:0,help:false,observed:false});
    event(s,'level_started',{phase:phase(s)});
    // A diagnostic task opens with an actual suspect claim, never with an answer selected.
  }
  function init(seed) {
    const s={li:0,ti:0,order:[0,1,2,3,4,5],events:[],done:false,records:[],unlocked:0};
    if(seed%2===0) [s.order[4],s.order[5]]=[5,4];
    begin(s); return s;
  }
  function actions(s) {
    if(s.done)return [];
    const pad=['1','2','3','4','5','6','7','8','9','del','0',','].map(k=>'key-'+k);
    const ids={
      weigh:['weigh'],immerse:['immerse'],read:[...pad,'check'],
      divide:['flip','unit',...pad,'check'],compare:['use-m','use-v','use-d'],
      relate:['turn','check'],flag:['flag-float','flag-stay','flag-sink',...(s.flag?['release']:[])],
      observe:[s.err?'retry':'next']
    }[s.step];
    if(!['observe','weigh','immerse'].includes(s.step)&&!s.help&&phase(s)!=='model')ids.push('hint');
    return [...ids.map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
  }
  function check(s,stepId,response,code) {
    event(s,'attempt',{taskId:task(s).id,stepId,response:String(response),correct:!code,errorCode:code||null,hintLevel:s.hint});
    if(code) {
      s.err=code; s.dirty=true;
      s.hint=Math.max(1,s.hint);
      s.repair={levelId:id,step:repairs[code],code};
    }
    return !code;
  }
  const signs=['eq','gt','lt'];
  function apply(s,a) {
    const q=task(s), k=a.id;
    s.events=[];
    if(k==='listen')return;
    if(k==='hint') {
      s.help=true; s.hint=attemptPhase(s)?1:Math.min(3,s.hint+1);
      event(s,'hint_used',{taskId:q.id,hintLevel:s.hint});return;
    }
    const prevError=s.err;
    s.err=null;
    if(k.startsWith('key-')) {
      const ch=k.slice(4);
      if(ch==='del')s.input=s.input.slice(0,-1);
      else if(s.input.length<6 && !(ch===','&&s.input.includes(',')))s.input+=ch;
      return;
    }
    if(k==='weigh')s.step='immerse';
    else if(k==='immerse')s.step='read';
    else if(k==='flip')s.reverse=!s.reverse;
    else if(k==='unit')s.unit=(s.unit+1)%3;
    else if(k==='turn')s.sign=(s.sign+1)%3;
    else if(k==='check' && s.step==='relate') {
      if(check(s,'relation',signs[s.sign],signs[s.sign]!==relation(q)?'E_COMPARE':null))s.step='flag';
    } else if(k==='check') {
      const n=Number(s.input.replace(',','.'));
      const read=s.step==='read';
      const err=read?(n!==q.v?'E_READ':null):s.reverse?'E_DIVIDE_ORDER':s.unit!==2?'E_UNIT':n!==density(q.m,q.v)?'E_CALC':null;
      const response=read?s.input:[s.reverse?'V/m':'m/V',s.input,['g','cm³','g/cm³'][s.unit]].join(' ');
      if(check(s,s.step,response,err)) {
        s.step=read?'divide':'compare';s.input='';if(read)s.reverse=[1,4].includes(s.order[s.ti]);
      } else if(['E_CALC','E_READ'].includes(err))s.input='';
    } else if(k.startsWith('use-')) {
      if(check(s,'evidence',k,k==='use-m'?'E_MASS_ONLY':k==='use-v'?'E_SIZE_ONLY':null)){
        s.step='relate';s.sign=0;
      }
    } else if(k.startsWith('flag-'))s.flag=k.slice(5);
    else if(k==='release') {
      check(s,'prediction',s.flag,s.flag!==position(q.m,q.v)?'E_PREDICT':null);
      s.step='observe';s.observed=true;
    } else if(k==='retry'&&prevError){
      s.step='flag';s.flag=null;s.observed=false;
    } else if(k==='next'&&!prevError) {
      s.records.push({id:q.id,clean:!s.dirty,independent:attemptPhase(s)&&!s.dirty&&!s.hint});
      if(s.ti===1)event(s,'tutorial_completed',{});
      if(s.ti===tasks.length-1){
        s.done=true;
        event(s,'level_completed',{phase:phase(s),tasksTotal:tasks.length,
          tasksCorrect:s.records.filter(x=>x.clean).length,tasksIndependentCorrect:s.records.filter(x=>x.independent).length});
      }else{ s.ti++;begin(s); }
    }
  }
  function expected(s) {
    const q=task(s);
    if(s.step==='read'||s.step==='divide'){
      const goal=fmt(s.step==='read'?q.v:q.d);
      if(s.step==='divide'&&s.reverse)return 'flip';
      if(s.step==='divide'&&s.unit!==2)return 'unit';
      if(Number(s.input.replace(',','.'))===Number(goal.replace(',','.')))return 'check';
      return goal.startsWith(s.input)?'key-'+goal[s.input.length]:'key-del';
    }
    return {weigh:'weigh',immerse:'immerse',compare:'use-d',relate:signs[s.sign]===relation(q)?'check':'turn',
      flag:s.flag===q.result?'release':'flag-'+q.result,observe:s.err?'retry':'next'}[s.step];
  }
  function solve(state){
    const s=JSON.parse(JSON.stringify(state)),route=[];
    while(!s.done&&route.length<240){
      const a=expected(s);if(!actions(s).some(x=>x.id===a))throw Error(s.step);
      route.push(a);apply(s,{id:a});
    }
    return route;
  }
  window.GAME_RULES={LEVELS,ERROR_TO_LEVEL,repairs,task,fmt,density,position,relation,signs,init,actions,apply,
    level:()=>LEVELS[0],step:s=>({kind:s.step}),phase:()=>id,stage:phase,
    jumpTo(s,i){if(i!==0)return false;Object.assign(s,init(s.seed));return true;},
    status:s=>s.done?'won':'playing',progress:s=>s.done?1:(s.ti+['weigh','immerse','read','divide','compare','relate','flag','observe'].indexOf(s.step)/8)/tasks.length,
    goodActions:s=>new Set([expected(s)]),solve,
    tags(s,a){
      if(a.idle||a.id==='hint')return [];
      const key=['weigh','immerse','read'].includes(s.step)?1:s.step==='divide'?2:3;
      const probe=JSON.parse(JSON.stringify(s));apply(probe,a);
      const answer=probe.events.find(e=>e.type==='attempt');
      if(!answer&&['flip','unit','turn','key-del'].includes(a.id))return [];
      return ['K'+key+':'+((answer?answer.payload.correct:expected(s)===a.id)?'follow':'violate')];
    }};
})();
