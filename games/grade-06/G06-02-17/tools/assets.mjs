import {readFileSync as read,writeFileSync as write,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const root=join(import.meta.dirname,'..'), src=join(root,'art/source'), dir=join(root,'game/assets');
const hash=b=>createHash('sha256').update(b).digest('hex');
const data=JSON.parse(read(join(src,'models.json')));
const prior=JSON.parse(execFileSync('git',['show','9af5ffb:games/grade-06/G06-01-17/game/assets/manifest.json'],{encoding:'utf8'}));
const assets=[], packed={};
let md='# Kıyı laboratuvarı • Varlık kaydı\n\n2026-12-19. OpenGameArt yükleyicisi kenney, CC0-1.0. Lisans metinleri aşağıda. Karakter, 9af5ffb içindeki glTF Transform 4.5.1 ile küçültülmüş yerel kopya. Diğer paketler doğrudan indirildi. Arşivlerden yalnız model, renk haritası ve lisans okundu. tools/pack.py kullanılmayan teğetleri atar, tamponları yeniden paketler ve renk haritasını gömer. Özgün dosya, arşiv özetleri ve üye yolları models.json içinde. Buz için doğa kitinin kayası buz malzemesiyle gösterilir.\n\n| Model | Paket | Bayt | SHA-256 |\n|---|---|---:|---|\n';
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
// The controlled PWA loads this copy. A standalone session loads the individual local files.
const code='export default '+JSON.stringify(packed)+';\n';
write(join(dir,'models.js'),code);
assets.push({path:'models.js',kind:'code',source:{kind:'reuse',url:'https://opengameart.org/users/kenney',license:'CC0-1.0',author:'Kenney',at:'2026-12-19T00:00:00Z',sha256:hash(code),derivation:'Base64 of the listed GLBs, for offline Workbox.'}});
write(join(dir,'manifest.json'),JSON.stringify({version:1,assets},null,2)+'\n');
write(join(src,'PROVENANCE.md'),md);
console.log('assets',assets.length,'missing',assets.filter(x=>!x.source.license).map(x=>x.path));
