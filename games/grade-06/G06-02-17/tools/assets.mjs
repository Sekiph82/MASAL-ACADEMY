import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=join(import.meta.dirname,'..'), src=join(root,'art/source'), dir=join(root,'game/assets');
const hash=b=>createHash('sha256').update(b).digest('hex');
const data=JSON.parse(read(join(src,'models.json')));
const prior=JSON.parse(execFileSync('git',['show','9af5ffb:games/grade-06/G06-01-17/game/assets/manifest.json'],{encoding:'utf8'}));
const assets=[], packed={};
let md='# Kıyı laboratuvarı • Varlık kaydı\n\n2026-12-19. OpenGameArt yükleyicisi kenney, CC0-1.0. Lisans metinleri aşağıda. Karakter, 9af5ffb içindeki glTF Transform 4.5.1 ile küçültülmüş yerel kopya. Diğer paketler doğrudan indirildi. Arşivlerden yalnız model, renk haritası ve lisans okundu. tools/pack.py kullanılmayan teğetleri atar, tamponları yeniden paketler ve renk haritasını gömer. Özgün dosya, arşiv özetleri ve üye yolları models.json içinde. Buz, misket, silgi, kapsül, kil taka, terazi, silindir, kıskaç ve fener şamandırası game/view3d.js içinde kodla modellenen özgün geometridir, dış kaynak yoktur.\n\n| Model | Paket | Bayt | SHA-256 |\n|---|---|---:|---|\n';
for(const [name,meta] of Object.entries(data)){
 const path='models/'+name+'.glb', b=read(join(dir,path)), kit=meta.kit;
 const licenseText=read(join(src,kit+'.txt'),'utf8').trim();
 if(!licenseText.includes('CC0'))throw Error(kit);
 const source={kind:'reuse',url:'https://opengameart.org/content/'+kit,author:'Kenney',license:'CC0-1.0',licenseText,at:'2026-12-19T00:00:00Z',sha256:hash(b),...meta};
 assets.push({path,kind:'model',source});
 packed[name]=b.toString('base64');
 md+='| '+name+' | ['+kit+']('+meta.file+') | '+b.length+' | '+hash(b)+' |\n';
}
for(const kit of new Set(Object.values(data).map(x=>x.kit)))md+='\n## ['+kit+'](https://opengameart.org/content/'+kit+')\n\n~~~\n'+read(join(src,kit+'.txt'),'utf8').trim()+'\n~~~\n';
for(const p of readdirSync(dir,{recursive:true})){
 const path=p.replaceAll('\\','/');
 if(!/^(three|style-flat-vector)\/.+\.(?:js|woff2|txt)$|^three\/LICENSE$/.test(path))continue;
 const source=prior.assets.find(a=>a.path===path)?.source??{kind:'reuse',url:'https://github.com/mrdoob/three.js/releases/tag/r187',author:'three.js authors',license:'MIT',at:'2026-12-19T00:00:00Z'};
 const sha256=hash(read(join(dir,path)));
 if(source.sha256&&source.sha256!==sha256)console.log('Byte update',path);
 assets.push({path,kind:path.endsWith('.woff2')?'font':path.endsWith('.js')?'code':'reference',source:{...source,sha256}});
}
// Yerel masal-sfx sentezi: tarif → Opus. Ağ, kayıt kütüphanesi veya üçüncü taraf sesi yok.
const sfx=JSON.parse(read(join(root,'audio/build/audio-manifest.json')));
const recipeHash={game:hash(read(join(root,'audio/recipes.json'))),core:hash(read(join(root,'../../../tools/skills/masal-sfx/presets/core.json')))};
const own=new Set(JSON.parse(read(join(root,'audio/recipes.json'))).sounds.map(x=>x.name));
const slim={version:1,sounds:{}};
md+='\n## Sesler\n\n'+'Yerel sentez, tools/skills/masal-sfx, tohum 1. Üçüncü taraf ses yok. Ölçüldü, insan kulağıyla dinleme incelemesi yapılmadı.\n\n| Dosya | Tarif | Süre s | RMS dBFS | SHA-256 |\n|---|---|---:|---:|---|\n';
for(const [name,x] of Object.entries(sfx.sounds)){
 slim.sounds[name]={category:x.category,caption:x.caption||null,loop:x.loop,variants:x.variants.map(v=>({ogg:{path:v.ogg.path}}))};
 for(const v of x.variants){
  const path='audio/'+v.ogg.path,bytes=read(join(dir,path)),set=own.has(name)?'game':'core',sha256=hash(bytes);
  if(sha256!==v.ogg.sha256)throw Error('Ses özeti uyuşmuyor '+path);
  assets.push({path,kind:'audio',source:{kind:'generated',tool:x.source.tool,seed:x.source.seed,recipe:set==='game'?'audio/recipes.json':'tools/skills/masal-sfx/presets/core.json',recipeName:name,recipeSha:x.recipe_sha,recipeFileSha256:recipeHash[set],author:'MASAL Academy',license:'MASAL-original',licenseText:x.source.license,at:'2026-12-24T00:00:00Z',sha256}});
  md+='| '+v.ogg.path+' | '+(set==='game'?'recipes.json':'core.json')+' · '+name+' | '+v.dur_s+' | '+v.rms_dbfs+' | '+sha256+' |\n';
 }
}
write(join(root,'game/audio-manifest.js'),'// tools/assets.mjs üretir. Kaynak kaydı assets/manifest.json içindedir.\nwindow.SINK_AUDIO = '+JSON.stringify(slim)+';\n');
// The controlled PWA loads this copy. A standalone session loads the individual local files.
const code='export default '+JSON.stringify(packed)+';\n';
write(join(dir,'models.js'),code);
assets.push({path:'models.js',kind:'code',source:{kind:'reuse',url:'https://opengameart.org/users/kenney',license:'CC0-1.0',author:'Kenney',at:'2026-12-19T00:00:00Z',sha256:hash(code),derivation:'Base64 of the listed GLBs, for offline Workbox.'}});
write(join(dir,'manifest.json'),JSON.stringify({version:1,assets},null,2)+'\n');
write(join(src,'PROVENANCE.md'),md);
console.log('assets',assets.length,'missing',assets.filter(x=>!x.source.license).map(x=>x.path));
