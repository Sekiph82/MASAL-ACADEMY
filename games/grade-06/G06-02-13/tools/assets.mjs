import {readdirSync,readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const base=join(import.meta.dirname,'..'),dir=join(base,'game/assets');
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const upstream='https://github.com/HKUDS/Game-Anything/tree/6f511d44e692e95e66f89361a54db726387dbc5b';
const original='https://github.com/Sekiph82/MASAL-ACADEMY/blob/kuvvet-arenasi/games/grade-06/G06-02-13/';
const animation='https://opengameart.org/sites/default/files/kenney_mini-characters_2.0.zip';
const at='2026-12-24',assets=[];
for(const file of readdirSync(dir,{recursive:true,withFileTypes:true})){
 if(!file.isFile()||file.name==='manifest.json')continue;
 const full=join(file.parentPath,file.name),path=full.slice(dir.length+1).replaceAll('\\','/');
 const type=path.split('/')[0],sha256=hash(full);
 let source={kind:'reuse',url:upstream,author:'Game-Anything',license:'MIT',at,sha256};
 if(type==='models'){
  source=file.name.startsWith('character-')?{...source,url:animation,author:'Kenney',license:'CC0-1.0',licenseText:readFileSync(join(base,'art/source/mini-characters.txt'),'utf8'),packSha256:'add348e98ab9e23d9973c4740ef2c5cceb229c742106aca2d56b30a8f1241bb7',derivation:'9af5ffb Mini Characters 2.0, glTF Transform 4.5.1'}:
   {...source,kind:'generated',author:'MASAL Academy',url:original+'tools/palace.py',license:'CC0-1.0',toolSha256:hash(join(base,'tools/palace.py'))};
 }else if(type==='audio'){
  source={...source,kind:'generated',author:'MASAL Academy',url:original+'audio/recipes.json',license:'CC0-1.0',seed:613,tool:'masal-sfx 0.2',toolSha256:hash('tools/skills/masal-sfx/scripts/sfxgen.py'),recipeSha256:hash(join(base,'audio/recipes.json'))};
 }else if(type==='three'){source.author='Three.js contributors';source.url=upstream+'/modes/guided/starters/3d/'+(path.includes('addons/')?'game/vendor/three/addons':'renderer-min');}
 else if(type==='style-flat-vector'){source.author='The Atkinson Hyperlegible Next Project Authors';source.url='https://github.com/googlefonts/atkinson-hyperlegible-next';source.license='OFL-1.1';}
 assets.push({path,kind:type==='models'?'model':type,bytes:readFileSync(full).length,source});
}
assets.sort((a,b)=>a.path.localeCompare(b.path));
writeFileSync(join(dir,'manifest.json'),JSON.stringify({version:1,assets},null,2)+'\n');
writeFileSync(join(base,'art/source/PROVENANCE.md'),`# Aynalar Sarayı • Varlık kaydı

Paketleme tarihi 2026-12-24. Kenney Mini Characters 2.0 karakteri, depoda bulunan 9af5ffb kökenli CC0 kopyadan alındı. Kaynak [Kenney / OpenGameArt](https://opengameart.org/content/mini-characters), [arşiv](${animation}). Arşiv özeti önceki kaynak kaydından, GLB özeti bu paket üzerinden. Yeni indirme, arşiv açma veya dış betik çalıştırma yapılmadı. Doku GLB içinde. Lisans metni mini-characters.txt. Çalışma zamanında başka oyuna bağlı değildir.

Özgün saray kitinin kaynak dosyası tools/palace.py. Modellemede profil, kemer şeridi, kıvrım, kakma ve renkli yüzey ağı kullanılır. Özgün modeller ve sentez ses çıktıları [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Yerel kaynak bağlantıları depo konumunu gösterir, uzaktan yayın kanıtı değildir. Oyun betikleri bu listede varlık sayılmaz. Kernel lisansı Game-Anything-LICENSE.txt, Three.js lisansı game/assets/three/LICENSE, yazı lisansı game/assets/style-flat-vector/OFL.txt. Ses tarifleri audio/recipes.json, tohum 613. Ogg ölçümleri audio/audio-manifest.json içinde.

| Dosya | Bayt | Tarih | Lisans | SHA-256 | Kaynak |
|---|---:|---|---|---|---|
${assets.map(a=>'| '+[a.path,a.bytes,at,a.source.license,a.source.sha256,'['+a.source.author+']('+a.source.url+')'].join(' | ')+' |').join('\n')}
`);
for(const type of ['models','audio','three'])console.log(type,assets.filter(a=>a.path.startsWith(type+'/')).reduce((n,a)=>n+a.bytes,0));