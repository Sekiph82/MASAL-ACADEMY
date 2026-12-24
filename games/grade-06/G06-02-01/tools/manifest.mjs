import fs from 'node:fs';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve(import.meta.dirname,'..'),assets=join(root,'game/assets');
const file=p=>join(assets,p);
const hash=b=>createHash('sha256').update(b).digest('hex');
const inherited=JSON.parse(fs.readFileSync(join(root,'art/source/reuse.json'),'utf8'));
const audio=JSON.parse(fs.readFileSync(file('audio/audio-manifest.json'),'utf8'));
const date='2026-12-24', models=[], audioFiles=[],rows=[];
const packed=Object.fromEntries(fs.readdirSync(file('models')).filter(n=>n.endsWith('.glb')).sort().map(n=>[n.slice(0,-4),fs.readFileSync(file('models/'+n)).toString('base64')]));
fs.writeFileSync(file('models.js'),'export default '+JSON.stringify(packed)+';\n');
for(const path of fs.readdirSync(assets,{recursive:true}).map(p=>p.replaceAll('\\','/')).sort()){
 if(path==='manifest.json'||!fs.statSync(file(path)).isFile())continue;
 const buf=fs.readFileSync(file(path)),sha256=hash(buf);
 const existing=inherited.find(x=>x.path===path);
 if(existing){
   if(existing.source.sha256!==sha256)throw Error('digest '+path);
   rows.push(existing);
 }else{
   const kind=path==='models.js'?'code':path.endsWith('.glb')?'model':path.endsWith('.ogg')?'sound':path.endsWith('.webp')?'texture':'reference';
   const source=kind==='texture'?{kind:'original',author:'Solar Captain',url:'../../tools/textures.py',license:'CC0-1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',generatorSha256:hash(fs.readFileSync(join(root,'tools/textures.py')))}:kind==='model'?{kind:'original',author:'Solar Captain',url:'../../tools/sculpt.py',license:'CC0-1.0',licenseUrl:'https://creativecommons.org/publicdomain/zero/1.0/',generatorSha256:hash(fs.readFileSync(join(root,'tools/sculpt.py')))}:{kind:'generated',url:'../../audio/recipes.json',author:'MASAL',license:'MASAL-original',seed:6101,recipeSha256:hash(fs.readFileSync(join(root,'audio/recipes.json')))};
   if(path==='models.js'){
     delete source.seed;delete source.recipeSha256;
     Object.assign(source,{kind:'reuse',url:'models/',license:'CC0-1.0',author:'Kenney + Solar Captain',derivation:'Identical GLB bytes for Workbox. See model entries.'});
   }
   if(kind==='sound'){
     const snd=Object.values(audio.sounds).find(s=>s.variants.some(v=>v.ogg.sha256===sha256));
     if(!snd)throw Error(path);
     source.tool=snd.source.tool;source.recipe=snd.recipe_sha;
   }
   rows.push({path,kind,source:{...source,sha256,at:date}});
 }
 rows.at(-1).bytes=buf.length;
 if(path.endsWith('.glb'))models.push(rows.at(-1));
 if(path.endsWith('.ogg'))audioFiles.push(rows.at(-1));
}
fs.writeFileSync(file('manifest.json'),JSON.stringify({version:1,assets:rows},null,2)+'\n');
const bytes=xs=>xs.reduce((a,v)=>a+v.bytes,0);
const character=models.find(m=>m.path.includes('character')).source;
fs.writeFileSync(join(root,'art/source/PROVENANCE.md'),[
 '# Uzay Kaptanı • 3D kaynak kaydı', '',
 date+' · '+models.length+' GLB · '+bytes(models)+' bayt. Paket, model ve ses dosyalarının ayrı özetleri game/assets/manifest.json içinde.',
 '', '## Kenney Mini Characters 2.0',
 'Yükleyen [Kenney](https://opengameart.org/users/kenney). [Yükleme]('+character.url+') · [Arşiv]('+character.file+'). Arşiv SHA-256 '+character.packSha256+'.',
 '9af5ffb kökenli yerel küçültülmüş GLB 2026-12-20 tarihinde yeniden kullanıldı. '+character.derivation+'. Yeni bir uzaktan karakter indirmesi yapılmadı. Lisans metni aşağıda.', '', '~~~',character.licenseText,'~~~','',
 '## Özgün modeller',
 'Karakter dışındaki GLB dosyaları için [yerel üretici](../../tools/sculpt.py) ve [CC0-1.0](https://creativecommons.org/publicdomain/zero/1.0/). Bu modellerin üretiminde üçüncü taraf geometri veya yüzey haritası kullanılmadı. Nesneler köşe renkli üçgen ağlardır. Kıvılcım, sonda, platform ve taş gövde bu pakette üretilmiştir. Güneş, sekiz gezegen, halkalar ve arka plan bulutsusu için 24 Aralık 2026 tarihinde [yerel doku üreticisi](../../tools/textures.py) ile özgün WebP yüzeyler üretildi. Dünya kıyıları elle yerleştirilmiş kaba çizgilerdir, harita verisi kopyalanmadı.',
 'Kenney [Space Kit 1.0](https://opengameart.org/content/space-kit) için 2026-12-20 tarihinde [ZIP](https://opengameart.org/sites/default/files/space-kit-1.0.zip) incelendi. SHA-256 9b96df4925fffb1b460d6479766fb977b604d391a7d7f4f074beab1cc9104512. GLB/glTF içermediğinden kullanılmadı. Arşiv çalıştırılmadı ve _dl kaldırıldı.', '',
 '| Yerel model | Bayt | Lisans | SHA-256 |','|---|---:|---|---|',
 ...models.map(r=>'| '+r.path+' | '+r.bytes+' | '+r.source.license+' | '+r.source.sha256+' |'),
 '','## Diğer kaynaklar','Game-Anything 6f511d44e692e95e66f89361a54db726387dbc5b ve Three.js r187 MIT. Yazı tipi Atkinson Hyperlegible Next OFL-1.1. Lisanslar pakette. Ses kaynağı masal-sfx ve yerel audio/recipes.json, tohum 6101. '+audioFiles.length+' Opus dosyası, '+bytes(audioFiles)+' bayt. İnsan dinleme kontrolü bekliyor.',''].join('\n'));
console.log({models:models.length,modelBytes:bytes(models),audioBytes:bytes(audioFiles),assets:rows.length,bytes:bytes(rows)});
