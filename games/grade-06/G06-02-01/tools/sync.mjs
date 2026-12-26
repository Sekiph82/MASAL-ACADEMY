import fs from 'node:fs';
import {resolve} from 'node:path';
const root=resolve(import.meta.dirname,'..');
const data=JSON.parse(fs.readFileSync(resolve(root,'../../../content/v9/science/solar-captain/tasks.json'),'utf8'));
const write=(p,o)=>fs.writeFileSync(resolve(root,p),JSON.stringify(o,null,2)+'\n');
const {gameId:id,levels,repairs}=data;
const outcomeIds=['G6-FEN-1','G6-FEN-2'];
const payload={...data,levels:levels.map(l=>({...l,phase:l.phase==='guided_faded'?'partial':l.phase}))};
fs.writeFileSync(resolve(root,'game/content-v9.js'),'window.ORBIT_DATA = '+JSON.stringify(payload,null,2)+';\n');
write('masal.json',{id,title:'Uzay Kaptanı',topic:'Güneş sistemi',subjectId:'FEN',entry:'games/'+id+'/game/index.html',
 status:'in_development',curriculumStatus:'partially_verified',curriculumNote:'TYMM 2026–2027 s.112–114. İki çıktının ilk dilimi. Öğretmen ve kullanım hakkı incelemesi açık.',
 outcomeIds,rulesDeps:['content-v9.js','route.js','sling.js','missions.js'],levels:payload.levels.filter(l=>!l.draft).map(({id:levelId,title,phase,n,outcomeIds:own})=>({levelId,title,phase,outcomeIds:own??(n<4?[outcomeIds[0]]:outcomeIds),errorCodes:Object.keys(repairs)})),
 errorToLevel:Object.fromEntries(Object.entries(repairs).filter(([,n])=>!levels[n-1].draft).map(([k,n])=>[k,levels[n-1].id])),
 upstream:{commit:'6f511d44e692e95e66f89361a54db726387dbc5b',components:['plain / ga-kernel.js','modes/guided/starters/3d/renderer-min r187','3d/game/vendor/three/addons/GLTFLoader','flat-vector','ga validate'],
 customCodeRationale:'balance-3d ve traffic-3d, sonda kanıtı ile bilimsel model yenileme ve gezegenleri gruplama işlemlerini kapsamıyor.'},assetLicenses:['CC0-1.0','MIT','OFL-1.1','MASAL-original']});
const goal='Gezegenleri ortak özellikleriyle grupla ve modelini sonda verileriyle yenile.';
const rules=[['Gezegenleri ortak niteliklerine göre gruplarız.','Her gezegenin katı yüzeyi vardır.','İniş rotası ve karşıt ölçüm'],['Hacim sırası ile uzaklık sırası farklıdır.','En büyük gezegen en uzaktır.','Yörüngeleri takas et'],['Gerekçe ölçülen özelliği kullanır.','Halka doğal uyduyla aynı şeydir.','Tarayıcı ve kanıt bağı']].map(([statement,misconception,mechanic],i)=>({id:'K'+(i+1),kind:'skill',statement,misconception,mechanic,boundary:'exact',source:'TYMM Fen 2026–27 s.112–113 FB.6.1.1–2',misconceptionSource:'SPEC §2',verification:'tests/unit/games/'+id+'.test.ts'}));
write('design/knowledge.json',{version:1,goal,learner:'6. sınıf',rules});
write('design/levels.json',{version:1,beats:levels.filter(l=>!l.draft).map((l,i)=>({id:l.id,kind:i<2?'teach':'practice',intendedDifficulty:Math.min(5,2+Math.floor(payload.order.indexOf(l.n)/3)),rules:rules.map(r=>r.id),newConcepts:[l.title],goal:(data.tasks.find(t=>t.levelId===l.id)??data.missions.find(t=>t.levelId===l.id)).goal,minutes:i<4?1:i<7?2:4}))});
write('ga.json',{id:id.toLowerCase(),title:'Uzay Kaptanı',tagline:'Yankı istasyonuna dönüş yolunu aç',knowledgeGoal:goal,genre:'keşif',minutes:20,entry:'game/index.html',viewport:{width:1400,height:876},
 playtest:{episodes:6,randomEpisodes:12,idleEpisodes:3,maxSteps:1200,minWinSteps:8,rollouts:2,rolloutDepth:6},version:'0.1.0',i18n:{locales:['tr'],default:'tr',dir:'game/i18n'},onboarding:{firstAction:'launch'},
 firstlook:{tr:{about:['mars'],goal:['karasal'],firstAction:['uç'],confirmed:['sonda'],nextAction:['bağla']}},
 anim:{cases:[{id:'flight',seed:1,prefix:[],action:'launch'}]},art:{line:'open',staging:{cases:[{id:'flight',actor:'captain',seed:1,prefix:[],action:'launch'}]}},life:{cast:'solo'},engine:'plain',style:{pack:'flat-vector'},look:{dimension:'3d',style:'low-poly',stylisation:'Faceted planetary observatory',palette:['#071128','#213564','#71f5e3','#ffb74d','#fb8960','#e9f7ff'],camera:'Tilted perspective orbit',conceit:'Orbital relay station'},domain:'Güneş sistemi',platforms:['tablet'],orientation:'landscape',claims:{knowledge:true,agents:false},ux:{loss:'none',numericMeters:false,turnLimits:false,consequences:'reaction'},notext:{textDriven:true,endings:'single'}});
