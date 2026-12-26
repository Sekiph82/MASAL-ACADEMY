// Kargo seferi görevleri. Gezegen açıları aranarak bulunur: iki ekran boyunda adlar üst üste binmez ve yakıt,
// sırayı gerçek bir karar yapar. Çalıştır: node tools/route-content.mjs [görev sayısı]  → tasks.json
import fs from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),file=resolve(root,'../../../content/v9/science/solar-captain/tasks.json');
const data=JSON.parse(fs.readFileSync(file,'utf8')),w={ORBIT_DATA:data};
new Function('window',fs.readFileSync(resolve(root,'game/route.js'),'utf8'))(w);
const R=w.ORBIT_ROUTE,{MAP}=R;
const crate=(art,title,need,rules,extra={})=>({art,title,need,rules,...extra});
const rover=crate('rover','Gezgin','Tekerlekli araç: sert zemin ister.',['solid']);
const rings=crate('probe','Halka sondası','Halkaların arasından geçip ölçecek.',['ring']);
const balloon=crate('balloon','Ölçüm balonu','Yere inmez, gazın içinde süzülür.',['gas']);
const panel=crate('panel','Güneş paneli','En güçlü güneş ışığını ister.',['sunniest']);
const camera=crate('camera','Ay kamerası','Bir doğal uyduya konacak.',['moon']);
const antenna=crate('antenna','Dev anten','En büyük gezegenin yanında çalışacak.',['biggest']);
const M=[
 {title:'İlk sefer',goal:'İki sandığı ihtiyacına uyan gezegene ulaştır.',slack:1.15,crates:[rover,rings]},
 {title:'Tek iskele',goal:'Her gezegende yalnız bir sandıklık iskele var.',slack:1.3,crates:[rover,
   crate('camera','Ay gözlemcisi','Sert zeminden bir doğal uyduyu izleyecek.',['solid','moon']),balloon]},
 {title:'Az yakıt',goal:'Yakıt ancak iyi bir sıraya yeter.',slack:1.04,tight:true,crates:[balloon,panel,camera]},
 {title:'Tek kalkan',goal:'Kalkan asteroit kuşağını yalnız bir kez geçer.',slack:1.5,twist:'shield',tight:true,crates:[rover,rings,panel]},
 {title:'Eriyen buz',goal:'Buz, Dünya yörüngesinin içine girerse erir.',slack:1.3,twist:'melt',tight:true,crates:[panel,rover,
   crate('ice','Buz deneyi','Güneş’ten en uzak gezegene gidecek.',['farthest'],{ice:true})]},
 {title:'Önce numune',goal:'Numuneyi önce topla, sonra laboratuvara götür.',slack:1.12,tight:true,crates:[
   crate('sample','Buz numunesi','Halkadan alınır, sert zeminde incelenir.',['solid'],{pick:'ring'}),balloon]},
 {title:'Gidiş dönüş',goal:'Dünya’ya dönecek yakıtı da sakla.',slack:1.04,twist:'return',tight:true,crates:[antenna,
   crate('probe','Minik sonda','En küçük gezegene inecek.',['smallest']),camera]},
 {title:'Yol üstü',goal:'Kamera için yakıtı yetiren uyduyu seç.',slack:1.04,tight:true,crates:[antenna,panel,camera]}];
// ---- ekran denetimi (piksel)
const VIEWS=[[980,496],[1100,797]],TOP=96;
function clear(angles,[W,H]){
  const s=Math.min(W/MAP.w,(H-TOP-4)/MAP.h),ox=(W-MAP.w*s)/2,oy=TOP+(H-TOP-MAP.h*s)/2,boxes=[];
  for(let i=0;i<8;i++){
    const p=R.at(angles,i),x=ox+p.x*s,y=oy+p.y*s,r=Math.max(10,MAP.size[i]*s/2);
    const mine=[[x-r-(i===5||i===6?Math.max(16,r*.6):16),y-r-9,x+r+(i>1?16:0)+(i===5?r*.6:0),y+r],[x-55,y+r+2,x+55,y+r+28]];
    for(const b of mine)if(b[0]<4||b[2]>W-4||b[1]<TOP||b[3]>H-3||(b[0]<112&&b[3]>H-112)||(b[2]>W-240&&b[3]>H-102))return false;
    boxes.push(mine);
  }
  const sun=[[ox+MAP.cx*s-42*s-4,oy+MAP.cy*s-42*s-4,ox+MAP.cx*s+42*s+4,oy+MAP.cy*s+42*s+4]];boxes.push(sun);
  const hit=(a,b)=>a[0]<b[2]+3&&b[0]<a[2]+3&&a[1]<b[3]+2&&b[1]<a[3]+2;
  return boxes.every((m,i)=>boxes.slice(i+1).every(n=>m.every(a=>n.every(b=>!hit(a,b)))));
}
// ---- yakıt denetimi
function plans(q,v){ // ihtiyaç ve kuralların izin verdiği bütün tamamlamalar (yakıtsız)
  const out=[],open={...q,budget:[1e9,1e9,1e9]};
  (function walk(st,plan){
    q.crates.forEach((_,c)=>{if(st.done[c]!==undefined)return;for(let p=0;p<8;p++){
      if(p===2||p===st.at)continue;const r=R.step(open,v,st,c,p);if(r.fail)continue;
      const next=plan.concat([[c,p]]);
      if(r.solved)out.push({plan:next,cost:1e9-r.st.fuel});else walk(r.st,next);}});
  })({...R.fresh(),fuel:1e9},[]);
  return out.sort((a,b)=>a.cost-b.cost);
}
function run(q,v,pick){ // bir bot: her adımda pick ile seçilen uçuş
  let st={...R.fresh(),fuel:q.budget[v]};
  for(let k=0;k<8;k++){const a=pick(st);if(!a)return false;const r=R.step(q,v,st,...a);if(r.fail)return false;if(r.solved)return true;st=r.st;}
  return false;
}
const feasible=(q,v,plan)=>{let k=0;return run(q,v,()=>plan[k++]);};
// İhtiyacı bilen ama hep en yakına uçan bot.
const greedy=(q,v)=>run(q,v,st=>{let out=null;q.crates.forEach((_,c)=>{if(st.done[c]!==undefined)return;for(let p=0;p<8;p++){
  if(p===2||p===st.at)continue;const r=R.step({...q,twist:null},v,{...st,fuel:1e9},c,p);if(r.fail)continue;const cost=R.leg(q.layouts[v],st.at,p);if(!out||cost<out.cost)out={cost,a:[c,p]};}});return out?.a;});
let seed=20261226;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const n=+process.argv[2]||M.length,out=[];
for(const [k,m] of M.slice(0,n).entries()){
  const q={id:'UK-12'+String(k+1).padStart(2,'0'),levelId:'G06-02-01-L12',kind:'route',source:'original_design',title:m.title,goal:m.goal,twist:m.twist||null,crates:m.crates,outcomeIds:['G6-FEN-1'],layouts:[],budget:[]};
  const bests=[];
  for(let v=0;v<3;v++){
    let found=false;
    for(let t=0;t<2000000&&!found;t++){
      const angles=Array.from({length:8},()=>Math.round(rand()*360));
      if(!VIEWS.every(view=>clear(angles,view)))continue;
      q.layouts[v]=angles;
      const all=plans(q,v);if(!all.length)continue;
      q.budget[v]=Math.floor(all[0].cost*m.slack);
      const ok=all.filter(p=>p.cost<=q.budget[v]).length;
      const free=m.twist&&m.twist!=='return'?plans({...q,twist:null},v):all;
      if(m.tight&&(greedy(q,v)||ok>Math.max(1,free.length*.3)))continue;
      if(!m.tight&&ok>all.length*.45)continue;
      // Aynı uçuş dizisi öteki düzenlerde işe yaramasın: yanlıştan sonra yer değiştirmek yetmez.
      // Kuralın sırayı belli ettiği görevlerde (kalkan, buz) en iyi uçuş dizisinin değişmesi yeter.
      if(m.twist==='shield'||m.twist==='melt'?bests.some(b=>String(b)===String(all[0].plan)):bests.some((b,i)=>feasible(q,v,b)||feasible(q,i,all[0].plan)))continue;
      bests[v]=all[0].plan;found=true;
    }
    if(!found)throw Error(q.id+' düzen '+v+' bulunamadı');
  }
  out.push(q);console.log(q.id,q.title,'yakıt',q.budget.join('/'),'en iyi',bests.map(b=>b.map(a=>a.join('>')).join(' ')).join(' | '));
}
data.missions=data.missions.filter(q=>q.kind!=='route').concat(out);
data.repairs.E_PLAN=12;
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
