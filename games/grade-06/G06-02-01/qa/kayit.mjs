// Canlı sürüm 96f337a’da alınan kayıtlar son kurallarla sürüyor mu? (tarayıcısız)
import {execSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve(import.meta.dirname,'../../../..'),dir='games/grade-06/G06-02-01/game/';
const load=(read,files=['content-v9.js','missions.js','rules.js'])=>{const w={};for(const f of files)new Function('window',read(f))(w);return w.GAME_RULES;};
const Old=load(f=>execSync('git show 96f337a:'+dir+f,{cwd:root,maxBuffer:1e8}).toString());
const New=load(f=>readFileSync(resolve(root,dir+f),'utf8'),['content-v9.js','route.js','sling.js','missions.js','rules.js']);
const step=(R,s)=>{const id=[...R.goodActions(s)][0];R.apply(s,R.actions(s).find(a=>a.id===id));};
let saves=0,finished=0;
for(const seed of [1,2,7,19]){
  const old=Old.init(seed);
  for(let n=0;n<2000;n++){
    if(n%3===0||old.done){
      const s=JSON.parse(JSON.stringify(old)),li=s.li,task=s.queue[s.ti],openBefore=Old.LEVELS.map((_,i)=>i).filter(i=>Old.open(old,i));
      New.upgrade(s);New.upgrade(s);saves++;
      assert.equal(s.li,li);assert.equal(s.queue[s.ti],task);
      for(const i of openBefore)assert(New.open(s,i),`seed ${seed} adım ${n}: ${New.LEVELS[i].id} kapandı`);
      if(!s.done)assert(New.actions(s).some(a=>!a.idle),'hamle yok');
      if(!s.done)assert(New.open(s,s.li));
      // Kayıttan devam: oyun biter ve Kargo seferi oynanır ya da açılabilir.
      if(n%60===0&&!s.done){let played=false,k=0;for(;k<900&&!s.done;k++){played||=s.li===11;step(New,s);}assert(s.done,'bitmedi');finished++;if(!played)assert(New.open(s,11),'Kargo seferi kapalı');}
      if(old.done){assert(New.open(s,11));assert(!s.passed['G06-02-01-L12']);break;}
    }
    step(Old,old);
  }
  assert(old.done);
}
console.log('KAYIT 96f337a:',saves,'kayıt yüklendi,',finished,'tanesi sona kadar oynandı');
