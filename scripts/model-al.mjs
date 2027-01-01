// Polyfork'tan hazır 3B model alır (GLB, CC BY 4.0) ve kaynağını yazar. Yalnız gereken modeller tek tek alınır.
// Ara:  node scripts/model-al.mjs ara okul-kelimesi [kelime...]     (İngilizce: school, bench, istanbul ...)
// Al:   node scripts/model-al.mjs al <OYUN_ID> <model-kimliği> [...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const root = join(import.meta.dirname, '..');
const KATALOG = 'https://raw.githubusercontent.com/lucas-martinic/polyfork-catalog/main/catalog.json';
const al = async (u) => { const r = await fetch(u, { headers: { 'user-agent': 'model-al/1.0' } }); if (!r.ok) throw new Error(`${r.status} ${u}`); return r; };
const [is, ...rest] = process.argv.slice(2);
if (!['ara', 'al'].includes(is) || !rest.length) { console.error('kullanım: ara <kelime...> | al <OYUN_ID> <model-kimliği...>'); process.exit(2); }
const { assets } = await (await al(KATALOG)).json();
if (is === 'ara') {
  const w = rest.map((x) => x.toLowerCase());
  for (const a of assets.filter((x) => w.every((k) => `${x.title} ${x.type} ${x.kit}`.toLowerCase().includes(k))).slice(0, 60)) console.log(`${a.id}\t${a.title}\t${a.triangles} üçgen\t${a.thumbnail}`);
} else {
  const [oyun, ...ids] = rest, game = join(root, 'games/grade-06', oyun, 'game');
  if (!/^G06-\d\d-\d\d$/.test(oyun) || !existsSync(game)) throw new Error('oyun klasörü yok: ' + oyun);
  const out = join(game, 'assets/polyfork'), credit = join(out, 'KAYNAK.md'); mkdirSync(out, { recursive: true });
  let text = existsSync(credit) ? readFileSync(credit, 'utf8') : '# Polyfork modelleri\n\nLisans: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/ . Değişiklik yapılırsa satıra yazılır.\n\n';
  for (const id of ids) {
    const a = assets.find((x) => x.id === id); if (!a) throw new Error('katalogda yok: ' + id);
    const url = new URL(a.glb); if (url.hostname !== 'polyfork.dev' || !url.pathname.endsWith('.glb')) throw new Error('beklenmeyen adres: ' + a.glb);
    const b = Buffer.from(await (await al(url)).arrayBuffer());
    if (b.subarray(0, 4).toString() !== 'glTF' || b.readUInt32LE(8) !== b.length) throw new Error('GLB değil: ' + id);
    writeFileSync(join(out, id + '.glb'), b);
    if (!text.includes(a.page)) text += `- ${a.title} by Polyfork (${a.page}), CC BY 4.0\n`;
    console.log(id, `${a.triangles} üçgen`, `${Math.round(b.length / 1024)} KB`);
  }
  writeFileSync(credit, text);
}
