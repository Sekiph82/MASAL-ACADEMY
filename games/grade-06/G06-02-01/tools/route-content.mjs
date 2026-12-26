// Kargo seferi görevleri. Her görevin üç düzeni vardır: ihtiyaçlar, uyan gezegenler ve gezegen yerleri değişir.
// Açılar aranarak bulunur: adlar üst üste binmez, yakıt sırayı karar yapar. Çalıştır: node tools/route-content.mjs
import fs from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..'),file=resolve(root,'../../../content/v9/science/solar-captain/tasks.json');
const data=JSON.parse(fs.readFileSync(file,'utf8')),w={ORBIT_DATA:data};
new Function('window',fs.readFileSync(resolve(root,'game/route.js'),'utf8'))(w);
const R=w.ORBIT_ROUTE,{MAP}=R;
const crate=(art,title,need,rules,extra={})=>({art,title,need,rules,...extra});
const rover=crate('rover','Gezgin','Tekerlekli araç: basacak sert zemin ister.',['solid']);
const diver=crate('diver','Gaz sondası','Sert zemini olmayan bir gezegenin içine dalacak.',['gas']);
const ring=crate('ringprobe','Halka sondası','Halkaların arasından geçip ölçecek.',['ring']);
const camera=crate('camera','Ay kamerası','Bir gezegenin doğal uydusuna konacak.',['moon']);
const observer=crate('telescope','Ay gözlemcisi','Sert zeminde durup bir doğal uyduyu izleyecek.',['solid','moon']);
const dark=crate('telescope','Gece teleskobu','Sert zemin ve uydusuz bir gökyüzü ister.',['solid','nomoon']);
const panel=crate('panel','Güneş paneli','Güneş’e en yakın gezegende çalışacak.',['sunniest']);
const thermo=crate('thermometer','Isı ölçer','En sıcak gezegeni ölçecek.',['hottest']);
const antenna=crate('antenna','Dev anten','En büyük gezegenin yanında çalışacak.',['biggest']);
const scope=crate('station','İkinci dev istasyonu','Büyüklükte ikinci sıradaki gezegene gidecek.',['second']);
const gate=crate('station','Kuşak istasyonu','Asteroit kuşağının hemen dışındaki gezegende duracak.',['beltnext']);
const tiny=crate('lander','Minik iniş aracı','Ayakları en küçük gezegene göre yapıldı.',['smallest']);
const beacon=crate('antenna','Sınır feneri','Güneş’e en uzak gezegende yanacak.',['farthest']);
const ice=(where,rules)=>crate('icebox','Buz deneyi',where,rules,{ice:true});
const M=[
 {title:'İlk sefer',goal:'Her sandığın işine yarayacağı gezegeni bul, rotanı kur.',slack:1.15,sets:[[rover,ring],[diver,dark],[camera,panel]]},
 {title:'Tek iskele',goal:'Her gezegende yalnız bir sandıklık iskele var.',slack:1.2,tight:true,sets:[[rover,observer,diver],[gate,scope,ring],[rover,panel,dark]]},
 {title:'Az yakıt',goal:'Yakıt ancak iyi bir sıraya yeter.',slack:1.04,tight:true,sets:[[diver,panel,camera],[antenna,dark,camera],[thermo,ring,rover]]},
 {title:'Tek geçiş izni',goal:'Asteroit kuşağının öbür yanına yalnız bir kez geçme iznin var.',slack:1.5,twist:'permit',tight:true,sets:[[rover,ring,tiny],[diver,thermo,camera],[dark,beacon,scope]]},
 {title:'Soğuk yük',goal:'Buz varken soğutucu, Dünya yörüngesinin içine yetmez.',slack:1.3,twist:'melt',tight:true,sets:[
   [ice('Güneş’e en uzak gezegende incelenecek.',['farthest']),thermo,rover],
   [ice('Büyüklükte ikinci gezegende incelenecek.',['second']),dark,camera],
   [ice('En büyük gezegenin yanında incelenecek.',['biggest']),panel,ring]]},
 {title:'Önce numune',goal:'Numuneyi önce al, sonra teslim yerine götür.',slack:1.15,tight:true,sets:[
   [crate('sampler','Halka numunesi','Buz ve kaya parçalarından oluşan parlak halkadan alınır; sert zeminde incelenir.',['solid'],{pick:'icering'}),diver],
   [crate('sampler','Toprak numunesi','Uydusu olan karasal gezegenden alınır; en büyük gezegenin yanında incelenir.',['biggest'],{pick:'observer'}),dark],
   [crate('sampler','Gaz numunesi','Bir gaz devinden alınır; Güneş’e en yakın gezegende incelenir.',['sunniest'],{pick:'gas'}),observer]]},
 {title:'Gidiş dönüş',goal:'Teslimattan sonra Dünya’ya dönecek yakıtı da sakla.',slack:1.04,twist:'return',tight:true,sets:[[antenna,tiny,camera],[diver,thermo,dark],[scope,dark,beacon]]}];
// ---- ekran denetimi (piksel)
const VIEWS=[[890,496],[976,797]],TOP=100;
function clear(angles,[W,H]){
  const s=Math.min(W/MAP.w,(H-TOP-4)/MAP.h),ox=(W-MAP.w*s)/2,oy=TOP+(H-TOP-MAP.h*s)/2,boxes=[];
  for(let i=0;i<8;i++){
    const p=R.at(angles,i),x=ox+p.x*s,y=oy+p.y*s,r=Math.max(10,MAP.size[i]*s/2);
    const mine=[[x-r-(i===5||i===6?Math.max(14,r*.6):14),y-r-9,x+r+(i>1?16:0)+(i===5?r*.6:0),y+r],[x-52,y+r+2,x+52,y+r+28]];
    for(const b of mine)if(b[0]<4||b[2]>W-4||b[1]<TOP||b[3]>H-3||(b[0]<112&&b[3]>H-112)||(b[2]>W-232&&b[3]>H-80))return false;
    boxes.push(mine);
  }
  boxes.push([[ox+MAP.cx*s-42*s-4,oy+MAP.cy*s-42*s-4,ox+MAP.cx*s+42*s+4,oy+MAP.cy*s+42*s+4]]);
  const hit=(a,b)=>a[0]<b[2]+3&&b[0]<a[2]+3&&a[1]<b[3]+2&&b[1]<a[3]+2;
  return boxes.every((m,i)=>boxes.slice(i+1).every(n=>m.every(a=>n.every(b=>!hit(a,b)))));
}
function plans(q){ // yapıca doğru bütün tam planlar (yakıtsız)
  const V=q.variants[0],free={...q,variants:[{...V,budget:1e9}]},out=[];
  (function walk(legs){
    if(R.complete(V,legs)){const r=R.fly(free,0,legs);if(r.solved)out.push({plan:legs,cost:1e9-r.fuel});return;}
    V.crates.forEach((c,k)=>{if(R.count(legs,k)===R.need(c))return;for(let p=0;p<8;p++){
      if(p===2||p===(legs.length?legs.at(-1).p:2))continue;const next=[...legs,{c:k,p}];if(!R.fly(free,0,next).fail)walk(next);}});
  })([]);
  return out.sort((a,b)=>a.cost-b.cost);
}
// İhtiyacı bilen ama her adımda en yakına uçan bot.
function greedy(q){
  const V=q.variants[0],loose={...q,twist:null,variants:[{...V,budget:1e9}]},legs=[];
  while(!R.complete(V,legs)){
    let out=null;const from=legs.length?legs.at(-1).p:2;
    V.crates.forEach((c,k)=>{if(R.count(legs,k)===R.need(c))return;for(let p=0;p<8;p++){
      if(p===2||p===from||R.fly(loose,0,[...legs,{c:k,p}]).fail)continue;const cost=R.leg(V.angles,from,p);if(!out||cost<out.cost)out={cost,l:{c:k,p}};}});
    if(!out)return false;legs.push(out.l);
  }
  return R.fly(q,0,legs).solved;
}
let seed=20261227;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const out=[];
for(const [k,m] of M.entries()){
  const q={id:'UK-12'+String(k+1).padStart(2,'0'),levelId:'G06-02-01-L12',kind:'route',source:'original_design',title:m.title,goal:m.goal,twist:m.twist||null,outcomeIds:['G6-FEN-1'],variants:[]};
  const bests=[];
  for(const [v,crates] of m.sets.entries()){
    let found=null;
    for(let t=0;t<900000&&!found;t++){
      const angles=Array.from({length:8},()=>Math.round(rand()*360));
      if(!VIEWS.every(view=>clear(angles,view)))continue;
      const trial={...q,variants:[{crates,angles,budget:1e9}]};
      const all=plans(trial);if(!all.length)throw Error(q.id+' düzen '+v+' çözülemez');
      const budget=Math.floor(all[0].cost*m.slack);trial.variants[0].budget=budget;
      const ok=all.filter(p=>p.cost<=budget).length;
      if(m.tight&&t<600000&&(greedy(trial)||ok>Math.max(1,all.length*.3)))continue;
      // Önceki düzenin planı bu düzende işe yaramasın.
      if(bests.some(b=>R.fly(trial,0,b).solved))continue;
      found={crates,angles,budget};bests[v]=all[0].plan;console.log(q.id,v,q.title,'yakıt',budget,'uyan plan',ok+'/'+all.length,'en iyi',all[0].plan.map(l=>l.c+'>'+l.p).join(' '),m.tight&&greedy(trial)?'(yakın bot geçiyor)':'');
    }
    if(!found)throw Error(q.id+' düzen '+v+' bulunamadı');
    q.variants.push(found);
  }
  out.push(q);
}
data.missions=data.missions.filter(q=>q.kind!=='route'&&q.kind!=='sling').concat(out.filter(q=>q.id!=='UK-1203')); // UK-1203 İlk seferle aynı kararı soruyordu (yakıta göre sıra); üretilir ki sonrakilerin düzeni değişmesin.
data.levels=data.levels.filter(l=>l.kind!=='sling');
delete data.repairs.E_SLING;data.repairs.E_PLAN=12;
fs.writeFileSync(file,JSON.stringify(data,null,2)+'\n');
