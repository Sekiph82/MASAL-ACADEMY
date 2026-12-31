#!/usr/bin/env node
// Yeni oyun iskelesi (GAME_CONTRACT.md v1, MA-T03).
// Kullanım: node scripts/new-game.mjs <GAME_ID> [--owner claude|codex] [--force-owner]
//  1) Game-Anything `ga init --engine plain` ile upstream başlangıç paketini üretir (kernel, style-pack, varlıklar, ga.json).
//  2) Upstream örnek oyun dosyalarını (rules/main/i18n/agents/env-card) MASAL iskelesiyle değiştirir: templates/masal-plain.
//  3) masal-bridge.js, masal.json, design/, RUN.md, tests/unit/games/<ID>.test.ts, tests/e2e/games/<ID>.spec.ts yazar.
// Sahiplik: GAME_OWNERSHIP.json'daki sahip, --owner ile verilen ajanla eşleşmezse durur (MULTI_AGENT_RULES §3).
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fixFontsIn } from './turkish-fonts.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const id = args.find((a) => /^G06-\d{2}-\d{2}$/.test(a));
const ownerArg = args.includes('--owner') ? args[args.indexOf('--owner') + 1] : null;
const outRoot = args.includes('--out') ? args[args.indexOf('--out') + 1] : join(root, 'games', 'grade-06');
if (!id) fail('Kullanım: node scripts/new-game.mjs <G06-SS-NN> --owner claude|codex [--out <dizin>]');

const SUBJECTS = { '01': ['MAT', 'Matematik'], '02': ['FEN', 'Fen Bilimleri'], '03': ['TUR', 'Türkçe'], '04': ['ING', 'İngilizce'], '05': ['SOS', 'Sosyal Bilgiler'], '06': ['DKAB', 'Din Kültürü ve Ahlak Bilgisi'], '07': ['BTY', 'Bilişim Teknolojileri ve Yazılım'], '08': ['GOR', 'Görsel Sanatlar'], '09': ['MUZ', 'Müzik'], '10': ['BED', 'Beden Eğitimi ve Spor'] };
const own = JSON.parse(readFileSync(join(root, 'GAME_OWNERSHIP.json'), 'utf8')).games.find((g) => g.game_id === id);
if (!own) fail(`${id} GAME_OWNERSHIP.json içinde yok`);
if (!ownerArg) fail(`--owner gerekli (${id} sahibi: ${own.owner})`);
if (!['claude','codex'].includes(ownerArg) || own.owner !== ownerArg) fail(`${id} sahibi ${own.owner}; ${ownerArg} bu oyunu oluşturamaz (MULTI_AGENT_RULES §3)`);
const [subjectCode, subjectName] = SUBJECTS[id.slice(4, 6)];
const dir = join(outRoot, id);
if (existsSync(dir)) fail(`${relative(root, dir)} zaten var; iskele var olan oyunun üstüne yazmaz`);

const ga = join(root, 'vendor', 'game-anything', 'harness', 'cli', 'ga.mjs');
if (!existsSync(ga)) fail('vendor/game-anything yok: bash scripts/fetch-upstream.sh');
const slug = `${id.toLowerCase()}`;
execFileSync(process.execPath, [ga, 'init', dir, '--engine', 'plain', '--id', slug, '--title', own.name], { stdio: 'inherit' });

// Upstream örnek oyunu kaldır; kernel, style-pack, varlıklar, ga.json, requirements.json kalır.
for (const f of ['game/rules.js', 'game/main.js', 'game/i18n.js', 'game/index.html', 'game/style.css', 'game/i18n', 'agents', 'env-card.md', 'design', 'RUN.md']) rmSync(join(dir, f), { recursive: true, force: true });

const tpl = join(root, 'templates', 'masal-plain');
const vars = {
  __GAME_ID__: id, __TITLE__: own.name, __TOPIC__: own.topic, __SUBJECT__: subjectCode, __SUBJECT_NAME__: subjectName,
  __TITLE_RE__: own.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
};
const fill = (s) => s.replace(/__[A-Z_]+__/g, (k) => (k in vars ? vars[k] : k));
function copyTpl(src, dst) {
  if (statSync(src).isDirectory()) { mkdirSync(dst, { recursive: true }); for (const f of readdirSync(src)) copyTpl(join(src, f), join(dst, f)); return; }
  writeFileSync(dst, fill(readFileSync(src, 'utf8')));
}
copyTpl(join(tpl, 'game'), join(dir, 'game'));
copyTpl(join(tpl, 'design'), join(dir, 'design'));
copyTpl(join(tpl, 'masal.json'), join(dir, 'masal.json'));
copyFileSync(join(root, 'packages', 'game-sdk', 'game', 'masal-bridge.js'), join(dir, 'game', 'masal-bridge.js'));
copyFileSync(join(root, 'packages', 'game-sdk', 'game', 'era-graphics.js'), join(dir, 'game', 'era-graphics.js'));
// Türkçe harfler (ğ, ş, ı, İ) için latin-ext yazı tipi alt kümesi (OFL-1.1) ve kaynak manifesti girdisi.
copyFileSync(join(tpl, 'assets', 'display-latin-ext.woff2'), join(dir, 'game', 'assets', 'style-flat-vector', 'display-latin-ext.woff2'));
fixFontsIn(join(dir, 'game'));
const am = JSON.parse(readFileSync(join(dir, 'game', 'assets', 'manifest.json'), 'utf8'));
am.assets.push(JSON.parse(readFileSync(join(tpl, 'assets', 'display-latin-ext.manifest.json'), 'utf8')));
writeFileSync(join(dir, 'game', 'assets', 'manifest.json'), JSON.stringify(am, null, 2) + '\n');

// ga.json: MASAL zorunlu alanları (GAME_CONTRACT §2).
const gj = JSON.parse(readFileSync(join(dir, 'ga.json'), 'utf8'));
delete gj.env; delete gj.baselines;
Object.assign(gj, {
  id: slug, title: own.name, tagline: `İSKELE: ${own.topic}`, knowledgeGoal: `İSKELE: ${own.topic} öğrenme hedefi`,
  genre: 'öğretici bulmaca', minutes: 12, entry: 'game/index.html', viewport: { width: 1400, height: 876 },
  playtest: { episodes: 6, randomEpisodes: 12, idleEpisodes: 3, maxSteps: 1200, minWinSteps: 8, rollouts: 2, rolloutDepth: 6 },
  version: '0.0.1', i18n: { locales: ['tr'], default: 'tr', dir: 'game/i18n' },
  onboarding: { firstAction: 'pick-mul' },
  firstlook: { tr: { about: [own.topic], goal: ['görevi çöz'], firstAction: ['doğru yöntemi seç'], confirmed: ['doğru'], nextAction: ['kontrol et'] } },
  life: { cast: 'solo' }, engine: 'plain', style: { pack: 'flat-vector' }, domain: own.topic,
  platforms: ['tablet'], orientation: 'landscape', claims: { knowledge: true, agents: false },
  ux: { loss: 'none', numericMeters: false, turnLimits: false, consequences: 'reaction' },
  notext: { textDriven: true, endings: 'single' },
});
writeFileSync(join(dir, 'ga.json'), JSON.stringify(gj, null, 2) + '\n');
writeFileSync(join(dir, 'RUN.md'), fill(`# __TITLE__ (__GAME_ID__)

Sahip: ${own.owner}. Ders: __SUBJECT_NAME__. Konu: __TOPIC__. Kapsam: ${own.curriculumScope ?? 'doğrulanmadı'}.
İskele: \`node scripts/new-game.mjs __GAME_ID__ --owner ${own.owner}\` (templates/masal-plain, Game-Anything ga init plain).

Durum: İSKELE. rules.js içindeki örnek içerik (eşit gruplar × çarpma) yer tutucudur; konuya özgü seviye, görev, hata kodu,
ipucu ve dünya çizimi yazılmadan oyun yayımlanmaz (GAME_CONTRACT.md §8).

Doğrulama:

- Birim: \`npx vitest run tests/unit/games.test.ts tests/unit/games/__GAME_ID__.test.ts\`
- Game-Anything: \`node scripts/verify-games.mjs __GAME_ID__\`
- Tablet E2E: \`npx playwright test tests/e2e/games/__GAME_ID__.spec.ts\`
`));

// Test dosyaları (ortak test her oyunun özel test dosyasını ister).
if (outRoot === join(root, 'games', 'grade-06')) {
  mkdirSync(join(root, 'tests', 'unit', 'games'), { recursive: true });
  mkdirSync(join(root, 'tests', 'e2e', 'games'), { recursive: true });
  writeFileSync(join(root, 'tests', 'unit', 'games', `${id}.test.ts`), fill(readFileSync(join(tpl, 'tests', 'unit.test.ts'), 'utf8')));
  writeFileSync(join(root, 'tests', 'e2e', 'games', `${id}.spec.ts`), fill(readFileSync(join(tpl, 'tests', 'e2e.spec.ts'), 'utf8')));
}
console.log(`\n${id} iskelesi: ${relative(root, dir)}\nSıradaki: içerik (rules.js İÇERİK bölümü), dünya (main.js drawWorld), masal.json çıktı eşlemesi, tr.json.`);

function fail(msg) { console.error(msg); process.exit(1); }
