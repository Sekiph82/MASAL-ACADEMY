// Oyun paketlerini (games/grade-06/<id>) PWA public dizinine kopyalar ve catalog.json üretir.
// Aday katalog: docs/GAME_CATALOG.json (doğrulanmamış). Oynanabilir oyun: masal.json + ga.json olan dizin.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fixFontsIn } from './turkish-fonts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const gamesDir = join(root, 'games', 'grade-06');
const pub = join(root, 'apps', 'academy', 'public');
const outGames = join(pub, 'games');
const bridge = join(root, 'packages', 'game-sdk', 'game', 'masal-bridge.js');

const SUBJECTS = [
  ['01', 'MAT', 'Matematik'], ['02', 'FEN', 'Fen Bilimleri'], ['03', 'TUR', 'Türkçe'], ['04', 'ING', 'İngilizce'],
  ['05', 'SOS', 'Sosyal Bilgiler'], ['06', 'DKAB', 'Din Kültürü ve Ahlak Bilgisi'], ['07', 'BTY', 'Bilişim Teknolojileri ve Yazılım'],
  ['08', 'GOR', 'Görsel Sanatlar'], ['09', 'MUZ', 'Müzik'], ['10', 'BED', 'Beden Eğitimi ve Spor'],
];

const candidates = JSON.parse(readFileSync(join(root, 'docs', 'GAME_CATALOG.json'), 'utf8'));
rmSync(outGames, { recursive: true, force: true });
mkdirSync(outGames, { recursive: true });

const playable = [];
if (existsSync(gamesDir)) {
  for (const id of readdirSync(gamesDir)) {
    const dir = join(gamesDir, id);
    const mPath = join(dir, 'masal.json');
    if (!existsSync(mPath) || !existsSync(join(dir, 'ga.json'))) continue;
    const m = JSON.parse(readFileSync(mPath, 'utf8'));
    if (m.id !== id) throw new Error(`masal.json id (${m.id}) dizin adıyla (${id}) uyuşmuyor`);
    if (m.scaffold) { console.warn(`${id}: iskele içeriği, katalogdan çıkarıldı`); continue; }
    cpSync(join(dir, 'game'), join(outGames, id, 'game'), { recursive: true });
    cpSync(bridge, join(outGames, id, 'game', 'masal-bridge.js'));
    cpSync(join(root, 'packages', 'game-sdk', 'game', 'era-graphics.js'), join(outGames, id, 'game', 'era-graphics.js'));
    fixFontsIn(join(outGames, id, 'game'));
    playable.push(m);
  }
}

const catalog = {
  generated: 'scripts/sync-games.mjs',
  note: 'Aday oyunlar resmi müfredatla doğrulanmamıştır (candidate_unverified).',
  subjects: SUBJECTS.map(([num, code, name]) => ({
    id: code,
    name,
    candidates: candidates.filter((g) => g.id.startsWith(`G06-${num}-`)).map((g) => ({ id: g.id, name: g.name, topic: g.topic, status: g.status })),
    games: playable.filter((g) => g.subjectId === code),
  })),
};
writeFileSync(join(pub, 'catalog.json'), JSON.stringify(catalog, null, 2));
console.log(`catalog.json: ${candidates.length} aday, ${playable.length} oynanabilir oyun`);
