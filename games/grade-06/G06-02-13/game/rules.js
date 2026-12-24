(() => {
 'use strict';
 const tasks=window.PALACE_TASKS,O=window.PALACE_OPTICS;
 const LEVELS=tasks.map((q,i)=>({id:q.levelId,n:i+1,phase:q.phase,count:q.items.length}));
 const L=n=>LEVELS[n-1].id;
 // Hata -> onu öğreten seviye. Bağımsız bölümlerde öğrenci gerçekten bu seviyeye döner.
 const ERROR_TO_LEVEL={E_RETURN:L(5),E_NORMAL:L(2),E_SURFACE:L(2),E_PATH:L(2),E_ANGLE:L(2),E_RULE:L(2),
  E_TARGET:L(3),E_BLOCK:L(3),E_EMPTY:L(3),E_SCATTER:L(4),E_NO_REFLECTION:L(4),E_IMAGE:L(4),
  E_BEND:L(7),E_SIZE:L(7),E_FLIP:L(7),E_VIEW:L(7)};
 const PIVOT=[0,-2.3],RAIL=5.4;
 // Küçük folyo parçalarının yerel normalleri. Her parçada gelme açısı = yansıma açısı.
 const FACETS=[6,-14,14,-38,16,-27,2,-49,-8],FOIL_LAMP=-45;
 // Lâl folyoya iki demetin arasındaki boşluktan bakar, dağılan ışın ona çarpınca durur.
 const VIEWER=[0,1.9];
 const foilNormals=rough=>FACETS.map(v=>v*rough/2);
 const SIZES=['küçük','aynı','büyük'],FLIPS=['düz','ters'];
 // Nitel görüntü: size 0 küçük, 1 aynı, 2 büyük. Çukurda "uzak", odağın epey ötesindeki tek örnek konumdur.
 const image=(form,far)=>form>0?{size:0,flip:0,view:2,scale:far?.42:.6}:form<0?(far?{size:0,flip:1,view:0,scale:.56}:{size:2,flip:0,view:0,scale:1.45}):{size:1,flip:0,view:1,scale:1};
 const level=s=>LEVELS[s.li],phase=s=>level(s).id;
 const event=(s,type,payload)=>s.events.push({type,payload:{levelId:phase(s),...payload}});
 const isIndep=s=>['independent','transfer','exam'].includes(level(s).phase)&&!s.ret;

 const cache=new Map();
 function build(key,z,flip){
  if(cache.has(key))return cache.get(key);
  const f=flip?-1:1,at=p=>[p[0]*f,p[1]];
  const chain=[z.first];z.legs.forEach(([b,d])=>chain.push(O.go(chain[chain.length-1],b,d)));
  const gem=at(chain.pop()),lamp=at(O.go(z.first,...z.lamp));
  // Yuvalar soldan sağa numaralanır, çözüm sırası numaradan okunmaz.
  const sockets=[...chain.map(at),...(z.decoys||[]).map(at)].map((p,k)=>({p,k})).sort((a,b)=>a.p[0]-b.p[0]);
  const place=k=>sockets.findIndex(s=>s.k===k),nus={};
  let back=z.lamp[0];
  z.legs.forEach(([b],k)=>{const nu=O.wrap(back+O.wrap(b-back)/2);nus[place(k)]=f*nu;back=O.wrap(b+180);});
  const out={lamp,gem,sockets:sockets.map(s=>s.p),pillars:(z.pillars||[]).map(p=>[...at(p),.42]),budget:chain.length,sol:{aim:place(0),set:nus}};
  if(z.wrong){const i=place(z.wrong[0]);out.start={...nus,[i]:nus[i]+f*z.wrong[1]};out.bad=i;}
  cache.set(key,out);return out;
 }
 function item(s,li=s.li,ti=s.ti,variant=s.variant){
  const q=tasks[li],it=q.items[ti],n=it.pool.length,kind=it.kind||q.kind,data=it.pool[variant%n];
  const o={id:q.id+String.fromCharCode(97+ti)+'-'+(variant+1),kind,phase:q.phase,name:q.name,goal:it.goal||q.goal,hint:q.hint,outcome:it.outcome||q.outcome,explain:q.explain};
  if(kind==='catch')return {...o,src:data[0],nu:data[1],given:!!it.normal,claim:!!it.claim,measure:!!q.measure};
  if(kind==='route'||kind==='fix')return {...o,...build(o.id,data,variant>=n)};
  if(kind==='foil')return {...o,goal:data,want:it.want};
  if(kind==='lab')return {...o,form:data,facts:it.facts};
  if(kind==='lens')return {...o,name:data[0],goal:data[1],form:it.form,far:it.far};
  if(kind==='draw')return {...o,angle:data,surface:it.surface};
  return {...o,...data};
 }
 const variants=(li,ti)=>{const q=tasks[li],it=q.items[ti],n=it.pool.length;return ['route','fix'].includes(it.kind||q.kind)?n*2:n;};
 const task=s=>item(s);
 const FOIL_SLOTS=[{label:'Folyoda ne göreceksin?',options:['Net yüz','Seçilmeyen yüz','Ters duran yüz']},{label:'Yan yana gelen ışınlar',options:['paralel kalır','dağılır','söner']}];
 const LENS_SLOTS=[{label:'Görüntünün boyu',options:['Küçük','Aynı','Büyük']},{label:'Görüntünün duruşu',options:['Düz','Ters']},{label:'Sığan alan, düz aynaya göre',options:['Dar','Aynı','Geniş']}];
 // Ekrandaki seçim satırları: her satır {label, options, good, error}. Doğru cevap yalnız burada tutulur.
 function slots(s){
  const q=task(s);
  if(s.step==='explain')return q.explain.slots;
  if(s.step==='foil')return FOIL_SLOTS.map((r,i)=>({...r,good:s.rough?1:0,error:null}));
  if(s.step==='lens'){const m=image(s.bend,q.far);return LENS_SLOTS.map((r,i)=>({...r,good:[m.size,m.flip,m.view][i],error:['E_SIZE','E_FLIP','E_VIEW'][i]}));}
  if(s.step==='lab'){const m=image(q.form,s.far),k=s.far?2:0;return LENS_SLOTS.slice(0,2).map((r,i)=>({...r,key:k+i,good:[m.size,m.flip][i],error:['E_SIZE','E_FLIP'][i]}));}
  if(s.step==='quiz')return q.slots;
  return [];
 }
 const slotKey=(r,i)=>r.key??i;
 // Seçenek sırası cevabı ele vermesin diye satır satır döner.
 const order=(s,i)=>{const n=slots(s)[i].options.length,k=n===3&&['foil','quiz','explain'].includes(s.step)?(s.variant+i+s.li)%n:0;return Array.from({length:n},(_,j)=>(j+k)%n);};
 const filled=s=>slots(s).every((r,i)=>s.pick[slotKey(r,i)]!=null);

 function begin(s,keep=false){
  const q0=tasks[s.li],n=variants(s.li,s.ti);
  if(!keep)s.variant=((s.seed+s.visits[s.li]+s.ti-2+s.revision)%n+n)%n;
  const q=task(s);
  const step={catch:q.given?'trace':'reason',route:'build',fix:'build',foil:'crumple',lab:'lab',lens:'bend',draw:'draw',quiz:'quiz'}[q.kind];
  Object.assign(s,{step:s.li===0&&s.ti===0&&!s.revision&&!s.ret&&s.visits[0]===1?'intro':step,
   trace:0,normal:q.given?q.nu:q.nu>0?-30:30,touched:false,probe:0,measured:false,rough:1,bend:0,far:false,seen:[true,false],pick:{},input:'',
   set:{},sel:null,aim:0,moved:null,ghost:null,miss:0,err:null,wrong:[],hint:s.li===0?3:s.li===8?0:q0.phase==='guided'?1:0,help:false,dirty:false});
  if(q.kind==='route'){
   if(q.sockets.length===q.budget)q.sockets.forEach((_,i)=>{s.set[i]=0;});
   s.sel=q.sockets.length===1?0:null;
  }
  if(q.kind==='fix')Object.assign(s,{set:{...q.start},aim:q.sol.aim,ghost:shoot(s,q.start,q.sol.aim)});
 }
 function enter(s,i){
  s.visits[i]=(s.visits[i]||0)+1;
  Object.assign(s,{li:i,ti:0,done:false,revision:0,records:[],tainted:false,results:[]});
  begin(s);event(s,'level_started',{phase:level(s).phase});
 }
 function init(seed=1){
  const s={seed,events:[],history:[],board:[],lab:{},mastery:{},visits:{},unlocked:0,open:[],lastError:null,ret:null,recall:false};
  enter(s,0);return s;
 }
 function jumpTo(s,i){
  if(!LEVELS[i]||i>s.unlocked)return false;
  s.events=[];s.ret=null;enter(s,i);return true;
 }
 // --- ışık
 function sceneOf(s,set=s.set,aim=s.aim){
  const q=task(s);
  if(q.kind==='catch'){
   const lamp=O.go(PIVOT,q.src,RAIL);
   return {lamp,aim:O.bearing(lamp,PIVOT),mirrors:[{i:0,at:PIVOT,nu:q.nu}],pillars:[],gem:O.go(PIVOT,s.trace,RAIL),gemR:.56};
  }
  return {lamp:q.lamp,aim:O.bearing(q.lamp,q.sockets[aim]),pillars:q.pillars,gem:q.gem,gemR:.5,
   mirrors:Object.keys(set).map(i=>({i:+i,at:q.sockets[i],nu:set[i]}))};
 }
 const shoot=(s,set,aim)=>O.trace(sceneOf(s,set,aim));
 const result=s=>O.trace(sceneOf(s));

 const ranges={trace:['trace',-85,85,5],reason:['normal',-85,85,5],crumple:['rough',0,2,1],bend:['bend',-1,1,1],gauge:['probe',0,175,5],draw:['trace',-85,85,5]};
 const nextStep={reason:'trace',crumple:'foil',bend:'lens'};
 function actions(s){
  if(s.done)return [];
  const ids=[],q=task(s),r=ranges[s.step];
  if(r){if(s[r[0]]>r[1])ids.push('left');if(s[r[0]]<r[2])ids.push('right');}
  const pads=()=>slots(s).forEach((x,i)=>x.options.forEach((_,k)=>ids.push('c'+slotKey(x,i)+'-'+k)));
  if(s.step==='intro')ids.push('wind');
  else if(s.step==='reason'){if(s.touched)ids.push('lock');}
  else if(s.step==='trace'){if(s.touched)ids.push('test');if(!q.given)ids.push('back');}
  else if(s.step==='crumple'||s.step==='bend')ids.push('lock');
  else if(s.step==='foil'||s.step==='lens'){pads();ids.push('back');if(filled(s))ids.push('test');}
  else if(s.step==='build'){
   if(s.sel!=null&&(s.moved==null||s.moved===s.sel)){if(s.set[s.sel]>-80)ids.push('left');if(s.set[s.sel]<80)ids.push('right');}
   if(q.sockets.length>1)q.sockets.forEach((_,i)=>{
    if(i!==s.sel&&(s.set[i]!=null||q.kind==='route'))ids.push('pick-'+i);
    if(q.kind==='route'&&i!==s.aim)ids.push('aim-'+i);
   });
   if(s.moved!=null)ids.push('back');
   if(Object.keys(s.set).length===q.budget)ids.push('test');
  }
  else if(s.step==='lab'){pads();ids.push('walk');if([0,1,2,3].every(k=>s.pick[k]!=null))ids.push('test');}
  else if(s.step==='gauge')ids.push('back','close');
  else if(s.step==='explain'||s.step==='quiz'){pads();if(filled(s))ids.push('check');}
  else if(s.step==='draw'){
   if(s.input.length<2)for(let i=0;i<10;i++)ids.push('key-'+i);
   if(s.input)ids.push('key-del');
   if(s.input&&s.touched)ids.push('check');
  }
  else if(s.step==='observe'){
   if(s.err){
    if(s.miss<3||!isIndep(s))ids.push('repair');
    if(isIndep(s))ids.push('review');
   }else ids.push('next');
   if(['lens','foil'].includes(q.kind)&&!s.err&&q.kind==='lens')ids.push('walk');
  }
  else if(s.step==='report'){if(s.results.some(r=>r.err)){ids.push('review');if(s.tries>0)ids.push('next');}else ids.push('next');}
  if(['reason','gauge','trace','crumple','foil','build','lab','bend','lens'].includes(s.step)&&s.li>0&&!s.help)ids.push('hint');
  return [...ids.map(id=>({id,type:id.split('-')[0]})),{id:'listen',idle:true}];
 }
 const near=(a,b,t=5)=>Math.abs(O.wrap(a-b))<=t;
 // Her kritik adım: [ad, yanıt, hata kodu | null]
 function evidence(s){
  const q=task(s);
  if(s.step==='explain'||q.kind==='quiz')return slots(s).map((r,i)=>['slot'+i,r.options[s.pick[slotKey(r,i)]]??'',s.pick[slotKey(r,i)]===r.good?null:r.error]);
  if(q.kind==='draw'){
   const v=Number(s.input),bad=n=>n===90-q.angle?'E_SURFACE':'E_ANGLE';
   return [['ray',s.trace+'°',s.trace===q.angle?null:s.trace===-q.angle?'E_RETURN':bad(s.trace)],['angle',s.input+'°',v===q.angle?null:bad(v)]];
  }
  if(q.kind==='catch'){
   const out=O.reflect(q.src,q.nu),ev=[['catch',s.trace+'°',result(s).end==='gem'&&near(s.trace,out)?null:near(s.trace,q.src)?'E_RETURN':'E_PATH']];
   if(!q.given)ev.unshift(['normal',s.normal+'°',near(s.normal,q.nu)?null:near(Math.abs(O.wrap(s.normal-q.nu)),90)?'E_SURFACE':'E_NORMAL']);
   return ev;
  }
  if(q.kind==='route'||q.kind==='fix'){
   const r=result(s),aimed=s.set[s.aim]!=null,code=r.end==='gem'?null:!aimed||!r.hits.length?'E_EMPTY':r.end==='lamp'?'E_RETURN':['pillar','back'].includes(r.end)?'E_BLOCK':'E_TARGET';
   return [['route',Object.entries(s.set).map(([i,v])=>(+i+1)+':'+v+'°').join(' '),code]];
  }
  if(q.kind==='foil')return [['surface',['düz','az buruşuk','buruşuk'][s.rough],s.rough===q.want?null:q.want?'E_SCATTER':'E_IMAGE'],
   ['image',FOIL_SLOTS[0].options[s.pick[0]],s.pick[0]===(s.rough?1:0)?null:'E_IMAGE'],
   ['rays',FOIL_SLOTS[1].options[s.pick[1]],s.pick[1]===(s.rough?1:0)?null:s.pick[1]===2?'E_NO_REFLECTION':'E_SCATTER']];
  if(q.kind==='lab')return [false,true].flatMap((far,d)=>{const m=image(q.form,far);return [['size'+d,SIZES[s.pick[d*2]],s.pick[d*2]===m.size?null:'E_SIZE'],['flip'+d,FLIPS[s.pick[d*2+1]],s.pick[d*2+1]===m.flip?null:'E_FLIP']];});
  const m=image(s.bend,q.far);
  return [['shape',['çukur','düz','tümsek'][s.bend+1],s.bend===q.form?null:'E_BEND'],['size',SIZES[s.pick[0]],s.pick[0]===m.size?null:'E_SIZE'],
   ['flip',FLIPS[s.pick[1]],s.pick[1]===m.flip?null:'E_FLIP'],['view',LENS_SLOTS[2].options[s.pick[2]],s.pick[2]===m.view?null:'E_VIEW']];
 }
 function judge(s){
  const q=task(s),ev=evidence(s),exp=s.step==='explain';
  for(const [stepId,response,errorCode] of ev)event(s,'attempt',{taskId:q.id+(exp?'-Y':''),stepId,response,correct:!errorCode,errorCode,hintLevel:s.help?1:s.hint});
  s.wrong=ev.map((e,i)=>e[2]?i:-1).filter(i=>i>=0);
  s.err=ev.find(e=>e[2])?.[2]||null;
  if(s.err){s.lastError={code:s.err,levelId:ERROR_TO_LEVEL[s.err],taskId:q.id};s.dirty=s.tainted=true;s.miss++;}
  s.history.push({id:q.id+(exp?'-Y':''),kind:q.kind,err:s.err,help:s.help,values:ev.map(e=>String(e[1]))});
  s.history=s.history.slice(-40);
 }
 // Ölçüm cevaptan önce yapılır: gelen ışının, öğrencinin çizdiği normalle açısı.
 const measured=s=>Math.round(Math.abs(O.wrap(task(s).src-s.normal)));
 function test(s){
  const q=task(s);judge(s);
  if(q.kind==='route'||q.kind==='fix')s.ghost=null;
  if(q.kind==='lab'){if(!s.err)s.lab[q.form]={...s.pick};}
  if(q.measure&&!s.err){const a=measured(s);s.board.push({incoming:a,outgoing:a});s.board=s.board.slice(-4);}
  s.step='observe';
 }
 function check(s){
  const q=task(s);judge(s);
  if(s.step==='explain'){if(!s.err)leave(s);return;}
  // Sınav: sonuç söylenmeden sonraki soruya geçilir, çözümleme en sonda.
  s.results.push({outcome:q.outcome,id:q.id,err:s.err});
  record(s);
  if(s.ti+1<level(s).count){s.ti++;begin(s);}else{s.step='report';s.err=null;}
 }
 const record=s=>s.records.push({id:task(s).id,clean:!s.dirty&&!s.help,independent:isIndep(s)&&!s.dirty&&!s.help&&!(level(s).phase==='exam'&&s.tries>0)});
 function finish(s){
  if(s.ret){back(s);return;}
  const lv=level(s),q=task(s);
  if(s.step!=='report')record(s);
  if(s.ti+1<lv.count){s.ti++;s.revision=0;begin(s);return;}
  if(q.explain){s.step='explain';s.pick={};s.err=null;s.wrong=[];return;}
  leave(s);
 }
 function leave(s){
  if(s.ret){back(s);return;}
  const lv=level(s),clean=s.records.filter(x=>x.independent).length;
  if(isIndep(s)&&!(lv.id in s.mastery))s.mastery[lv.id]=false;
  if(isIndep(s)&&!s.tainted&&clean===lv.count&&new Set(s.records.map(x=>x.id)).size>=2)s.mastery[lv.id]=true;
  if(!s.open.includes(s.li))s.open.push(s.li);
  if(s.li===1)event(s,'tutorial_completed',{});
  event(s,'level_completed',{phase:lv.phase,tasksTotal:lv.count,tasksCorrect:s.records.filter(x=>x.clean).length,tasksIndependentCorrect:clean});
  s.tries=0;
  if(s.li===LEVELS.length-1){if(s.recall)s.recalled=s.results.filter(r=>!r.err).length;s.done=true;s.recall=false;return;}
  s.unlocked=Math.max(s.unlocked,s.li+1);enter(s,s.li+1);
 }
 // Hatanın öğretildiği seviyeden tek görev çalışılır, sonra kalınan yere yeni düzenle dönülür.
 function review(s){
  const code=s.step==='report'?s.results.find(r=>r.err).err:s.err,id=ERROR_TO_LEVEL[code],li=LEVELS.findIndex(l=>l.id===id);
  const keep={li:s.li,ti:s.ti,revision:s.revision,records:s.records,exam:s.step==='report',code};
  s.ret=keep;s.li=li;s.visits[li]=(s.visits[li]||0)+1;
  const q=tasks[li];
  s.ti={E_SCATTER:1,E_NO_REFLECTION:1,E_BLOCK:1,E_EMPTY:1,E_VIEW:1,E_FLIP:2,E_SIZE:2,E_BEND:1}[code]||0;
  s.revision=0;if(s.ti>=q.items.length)s.ti=0;
  begin(s);event(s,'level_started',{phase:level(s).phase});
 }
 function back(s){
  const r=s.ret;s.ret=null;s.li=r.li;
  if(r.exam){const n=(s.tries||0)+1;enter(s,r.li);s.tries=n;s.tainted=true;return;}
  s.ti=r.ti;s.revision=r.revision+1;s.records=r.records;s.tainted=true;begin(s);s.dirty=true;
  event(s,'level_started',{phase:level(s).phase});
 }
 function apply(s,a){
  const id=a.id,q=s.done?null:task(s);s.events=[];
  if(id==='listen'||!q)return;
  const n=+id.split('-')[1];
  if(id==='wind')s.step='trace';
  else if(id==='hint'){s.help=s.tainted=true;event(s,'hint_used',{taskId:q.id,hintLevel:1});}
  else if(id==='left'||id==='right'){
   const d=id==='right'?1:-1;
   if(s.step==='build'){s.set[s.sel]=Math.max(-80,Math.min(80,s.set[s.sel]+5*d));if(q.kind==='fix')s.moved=s.sel;}
   else{const [key,min,max,inc]=ranges[s.step];s[key]=Math.max(min,Math.min(max,s[key]+inc*d));}
   s.touched=true;
  }
  else if(id==='lock'){const m=s.step==='reason'&&q.measure;s.step=m?'gauge':nextStep[s.step];s.touched=false;s.pick={};if(m)s.probe=0;}
  else if(id==='back'){
   if(s.step==='build'){s.set={...q.start};s.moved=null;}
   else{s.step={trace:'reason',gauge:'reason',foil:'crumple',lens:'bend'}[s.step];s.measured=false;s.wrong=[];}
   s.touched=true;
  }
  else if(id.startsWith('pick-')){
   if(s.set[n]==null){
    if(Object.keys(s.set).length>=q.budget){const drop=s.sel??+Object.keys(s.set)[0];delete s.set[drop];}
    s.set[n]=0;
   }
   s.sel=n;
  }
  else if(id.startsWith('aim-'))s.aim=n;
  else if(id==='test')test(s);
  else if(id==='check')check(s);
  else if(id==='close'){
   const real=measured(s);
   event(s,'attempt',{taskId:q.id,stepId:'measure',response:s.probe+'°',correct:s.probe===real,errorCode:s.probe===real?null:'E_ANGLE',hintLevel:s.hint});
   if(s.probe===real){s.measured=true;s.touched=false;s.step='trace';s.wrong=[];}
   else{s.wrong=[0];s.dirty=s.tainted=true;}
  }
  else if(id==='walk'){s.far=!s.far;s.seen[+s.far]=true;}
  else if(id==='repair'){
   if(q.kind==='route'||q.kind==='fix'){s.ghost=result(s);s.step='build';s.err=null;s.wrong=[];}
   else if(q.kind==='lab'){s.step='lab';for(const k of s.wrong)delete s.pick[k];s.far=s.wrong[0]>1;s.err=null;s.wrong=[];}
   else{const d=s.miss;s.revision++;begin(s);s.dirty=true;s.miss=d;}
  }
  else if(id==='review')review(s);
  else if(id==='next')finish(s);
  else if(id.startsWith('key-'))s.input=id==='key-del'?s.input.slice(0,-1):s.input+id.slice(-1);
  else if(/^c\d-/.test(id)){s.pick[+id[1]]=n;s.err=null;s.wrong=[];}
  if(s.step==='gauge'&&(id==='left'||id==='right'))s.wrong=[];
 }
 function expected(s){
  const q=task(s);
  const toward=(v,g)=>v<g?'right':'left',can=id=>actions(s).some(a=>a.id===id);
  const choose=()=>{const rows=slots(s);for(const [i,r] of rows.entries()){const k=slotKey(r,i);if(s.pick[k]!==r.good)return 'c'+k+'-'+r.good;}return null;};
  if(s.step==='intro')return 'wind';
  if(s.step==='observe')return s.err?(can('repair')?'repair':'review'):'next';
  if(s.step==='report')return can('review')?'review':'next';
  if(s.step==='explain'||s.step==='quiz')return choose()||'check';
  if(s.step==='foil'||s.step==='lens'){if(s.step==='foil'&&s.rough!==q.want||s.step==='lens'&&s.bend!==q.form)return 'back';return choose()||'test';}
  if(s.step==='lab'){const c=choose();if(c)return c;return [0,1,2,3].every(k=>s.pick[k]===[image(q.form,false).size,image(q.form,false).flip,image(q.form,true).size,image(q.form,true).flip][k])?'test':'walk';}
  if(s.step==='build'){
   const {aim,set}=q.sol;
   if(q.kind==='fix'){
    if(s.moved!=null&&s.moved!==q.bad)return 'back';
    if(s.set[q.bad]===set[q.bad])return 'test';
    return s.sel!==q.bad?'pick-'+q.bad:toward(s.set[q.bad],set[q.bad]);
   }
   if(s.aim!==aim)return 'aim-'+aim;
   const want=Object.keys(set).map(Number),extra=Object.keys(s.set).map(Number).find(i=>!want.includes(i));
   const free=want.find(i=>s.set[i]==null);
   if(free!=null){if(extra!=null&&Object.keys(s.set).length>=q.budget&&s.sel!==extra&&q.sockets.length>1)return 'pick-'+extra;return 'pick-'+free;}
   const i=want.find(i=>s.set[i]!==set[i]);
   if(i==null)return 'test';
   return s.sel!==i?'pick-'+i:toward(s.set[i],set[i]);
  }
  if(s.step==='draw'){
   if(s.trace!==q.angle)return toward(s.trace,q.angle);
   const g=String(q.angle);if(s.input!==g)return g.startsWith(s.input)?'key-'+g[s.input.length]:'key-del';
   return 'check';
  }
  const v=s[ranges[s.step][0]],goal={trace:O.reflect(q.src??0,q.nu??0),reason:q.nu,crumple:q.want,bend:q.form,gauge:measured(s)}[s.step];
  if(v!==goal)return toward(v,goal);
  const done={trace:'test',gauge:'close'}[s.step]||'lock';
  return can(done)?done:can('right')?'right':'left';
 }
 function solve(state){
  const s=JSON.parse(JSON.stringify(state)),route=[];
  while(!s.done&&route.length<1500){const id=expected(s);if(!actions(s).some(x=>x.id===id))throw Error([phase(s),s.step,id].join(' '));route.push(id);apply(s,{id});}
  return route;
 }
 // Çizim listesi. 3D sahne ve 2D yedek aynı listeyi çizer, sayı ile çizgi ayrışamaz.
 function figure(s){
  const f={lamp:null,mirrors:[],sockets:[],pillars:[],gem:null,rail:null,beam:null,lines:[],arcs:[],labels:[],lit:false};
  if(s.done)return f;
  const q=task(s),obs=s.step==='observe';
  if(q.kind==='foil'){
   f.lamp=O.go([0,-1.75],FOIL_LAMP,5);
   const side=O.dir(FOIL_LAMP+90),nus=foilNormals(s.rough);
   f.foil=nus.map((nu,i)=>{
    const k=(i-4)*.36,x=k/Math.abs(side[0]),at=[x,-1.75],a=O.reflect(FOIL_LAMP,nu),far=O.trace({lamp:at,aim:a,mirrors:[],pillars:[[...VIEWER,.45]]}).points[1];
    return {from:O.go(at,FOIL_LAMP,4.5-x*O.dir(FOIL_LAMP)[0]),at,nu,to:O.go(at,a,Math.min(s.rough?4.6-Math.abs(i-4)*.25:5.4,Math.hypot(far[0]-at[0],far[1]-at[1]))),out:a,dim:s.rough?.5:1};
   });
   f.lit=obs;return f;
  }
  if(!['catch','route','fix'].includes(q.kind))return f;
  const sc=sceneOf(s),r=O.trace(sc);
  f.lamp=sc.lamp;f.aim=sc.aim;f.gem=sc.gem;f.pillars=sc.pillars;f.lit=obs;
  if(q.kind==='catch'){
   f.sockets=[{at:PIVOT,i:0}];f.mirrors=[{at:PIVOT,nu:q.nu,i:0,sel:false,knob:false}];
   f.rail={c:PIVOT,r:RAIL};
   const v=(a,d)=>O.go(PIVOT,a,d);
   if(s.step!=='intro'&&!obs)f.lines.push({a:sc.lamp,b:PIVOT,c:'aim'});
   if(q.given||s.step!=='intro'&&(s.step!=='reason'||s.touched))f.lines.push({a:PIVOT,b:v(s.normal,3.3),c:q.given?'normal':'mine'});
   if(s.step==='gauge')f.lines.push({a:PIVOT,b:v(s.normal+Math.sign(O.wrap(q.src-s.normal)||1)*s.probe,3.6),c:'arm'});
   if(q.claim)f.lines.push({a:PIVOT,b:v(q.src,RAIL),c:'claim'});
   if(!obs&&s.step==='trace'&&s.touched)f.lines.push({a:PIVOT,b:v(s.trace,RAIL-.5),c:'ghost'});
   if(obs&&!near(s.trace,O.reflect(q.src,q.nu)))f.lines.push({a:PIVOT,b:v(s.trace,RAIL-.5),c:'ghost'});
   if(q.given&&!obs)f.arcs.push({at:PIVOT,from:q.nu,to:q.src,r:1.75,c:'gold',text:null});
  }else{
   f.sockets=q.sockets.map((at,i)=>({at,i}));
   f.mirrors=Object.keys(s.set).map(i=>({at:q.sockets[i],nu:s.set[i],i:+i,sel:s.step==='build'&&s.sel===+i,knob:true}));
   if(!obs)f.lines.push({a:q.lamp,b:q.sockets[s.aim],c:'aim'});
   if(s.ghost&&!obs)s.ghost.points.slice(1).forEach((p,i)=>f.lines.push({a:s.ghost.points[i],b:p,c:'old'}));
  }
  if(obs){
   f.beam=r.points;f.end=r.end;
   for(const h of r.hits){
    if(q.kind!=='catch'||!q.given)f.lines.push({a:h.at,b:O.go(h.at,h.nu,q.kind==='catch'?3.3:1.9),c:'normal'});
    const text=Math.round(h.incoming)+'°',text2=Math.round(h.outgoing)+'°',R0=q.kind==='catch'?1.75:1.15;
    f.arcs.push({at:h.at,from:h.nu,to:h.from,r:R0,c:'gold',text});f.arcs.push({at:h.at,from:h.nu,to:h.to,r:R0,c:'mint',text:text2});
   }
  }
  return f;
 }
 // --- Işık bahçesi: oyun bittikten sonraki serbest salon. Işık hep yanar, üç ayna elle çevrilir.
 // Her kristal aynı ışın hesabıyla üretilir, bu yüzden hep çözülür. Kristal, istediği sayıda sekmiş ışıkla uyanır.
 const GARDEN=[[-3.4,-2],[0,-3],[3.4,-2]];
 const gardenScene=g=>({lamp:g.lamp,aim:O.bearing(g.lamp,GARDEN[g.aim]),mirrors:GARDEN.map((at,i)=>({i,at,nu:g.set[i]})),pillars:g.pillars,gem:g.gem,gemR:.5});
 const gardenTrace=g=>O.trace(gardenScene(g));
 const gardenLit=(g,t=gardenTrace(g))=>t.end==='gem'&&t.hits.length>=g.need;
 function garden(seed,old=null){
  let r=(seed*7919+(old?old.n+1:1)*104729)>>>0;
  const rnd=()=>(r=(Math.imul(r,1664525)+1013904223)>>>0)/2**32,pick=(a,b)=>a+(b-a)*rnd(),dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const n=old?old.n+1:1,want=n===1?1:n%4===0?3:2;
  const away=(p,a,b)=>{const t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/(dist(a,b)**2||1)));return dist(p,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]);};
  for(let k=0;k<20000;k++){
   const need=want,g={n,lamp:[pick(-3.6,3.6),pick(1.4,2.8)],aim:Math.floor(rnd()*3),set:[0,0,0].map(()=>Math.round(pick(-14,14))*5),pillars:[],gem:null,sel:1,need};
   // Aynalar sırayla birbirine bakacak biçimde kurulur, son aynanın yönü serbesttir.
   const chain=[0,1,2].sort(()=>rnd()-.5).slice(0,need);g.aim=chain[0];
   chain.forEach((i,j)=>{const back=O.bearing(GARDEN[i],j?GARDEN[chain[j-1]]:g.lamp),out=j+1<need?O.bearing(GARDEN[i],GARDEN[chain[j+1]]):pick(-60,60);
    g.set[i]=Math.max(-80,Math.min(80,Math.round((back+O.wrap(out-back)/2)/5)*5));});
   if(n>2)g.pillars=[[pick(-2.6,2.6),pick(-.8,1),.42]];
   if(g.pillars.some(p=>dist(p,g.lamp)<1.4))continue;
   const t=gardenTrace(g),p=t.points;if(t.hits.length!==need||t.end!=='wall')continue;
   const a=p[p.length-2],b=p[p.length-1],u=pick(1.8,5)/dist(a,b);if(u>.95)continue;
   const gem=[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])].map(v=>Math.round(v*1e6)/1e6);
   if(Math.abs(gem[0])>4.3||gem[1]<-.2||gem[1]>3||dist(gem,g.lamp)<1.7||g.pillars.some(q=>dist(q,gem)<1.2))continue;
   if(p.slice(1,-1).some((q,i)=>away(gem,p[i],q)<.75))continue;
   g.gem=gem;const sol={aim:g.aim,set:g.set};if(gardenTrace(g).end!=='gem')continue;
   g.set=old?old.set.slice():[0,0,0];g.aim=old?old.aim:1;if(gardenLit(g))continue;
   g.sol=sol;return g;
  }
  throw Error('bahçe düzeni bulunamadı');
 }
 function gardenFigure(g){
  const t=gardenTrace(g),f={lamp:g.lamp,mirrors:GARDEN.map((at,i)=>({at,nu:g.set[i],i,sel:g.sel===i,knob:true})),sockets:GARDEN.map((at,i)=>({at,i})),pillars:g.pillars,gem:g.gem,rail:null,beam:t.points,end:t.end,hits:t.hits,lines:[],arcs:[],labels:[],lit:true};
  for(const h of t.hits){
   f.lines.push({a:h.at,b:O.go(h.at,h.nu,1.9),c:'normal'});
   f.arcs.push({at:h.at,from:h.nu,to:h.from,r:1.15,c:'gold',text:Math.round(h.incoming)+'°'},{at:h.at,from:h.nu,to:h.to,r:1.15,c:'mint',text:Math.round(h.outgoing)+'°'});
  }
  return f;
 }
 window.GAME_RULES={GARDEN,garden,gardenLit,gardenTrace,gardenFigure,VIEWER,LEVELS,ERROR_TO_LEVEL,PIVOT,RAIL,ranges,image,slots,slotKey,order,filled,task,item,variants,sceneOf,result,evidence,figure,foilNormals,FOIL_LAMP,init,actions,apply,phase,level,jumpTo,solve,expected,isIndep,
  step:s=>({kind:s.step}),stage:s=>level(s).phase,status:s=>s.done?'won':'playing',progress:s=>s.done?1:((s.ret?s.ret.li:s.li)+(s.ret?0:s.ti/level(s).count))/LEVELS.length,
  goodActions:s=>s.done?new Set():new Set([expected(s)]),tags(s,a){
   if(s.done||a.idle||['hint','back','walk','repair','review','next'].includes(a.id))return [];
   const ok=['check','test'].includes(a.id)?evidence(s).every(e=>!e[2]):a.id===expected(s);
   return ['K'+(Number(task(s).outcome.slice(-2))-16)+':'+(ok?'follow':'violate')];
  }};
})();
