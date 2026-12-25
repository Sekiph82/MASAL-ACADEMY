// MEB durağı ve eski kayıt denemesi: köprü, giris/meb-oyun.js yerine sahte bir durakla (yalnız çağrıyı yazar) sınanır.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const root = path.join(import.meta.dirname, '..'), bridge = path.join(root, '..', '..', '..', 'packages', 'game-sdk', 'game', 'masal-bridge.js');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const stub = 'export const mebDuragi = async (o) => { (window.__meb ||= []).push(o); };';
const srv = http.createServer((q, r) => { const u = new URL(q.url, 'http://x').pathname; if (u === '/kabuk') { r.writeHead(200, { 'content-type': 'text/html' }).end('<style>body{margin:0}iframe{border:0;width:1280px;height:560px}</style><iframe src="/game/index.html?seed=1&fast=1"></iframe>'); return; } if (u.endsWith('meb-oyun.js')) { r.writeHead(200, { 'content-type': 'text/javascript' }).end(stub); return; } const f = u === '/game/masal-bridge.js' ? bridge : path.join(root, decodeURIComponent(u)); if (!fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r));
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 560 } }), errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  const ready = () => p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  const base = `http://localhost:${srv.address().port}`, errs = (e) => errors.push(e.message);
  // 1) site içinde (iframe): durak çağrıları üst pencerenin kökündeki sahte dosyaya düşer
  await p.goto(base + '/kabuk'); const f = await (await p.waitForSelector('iframe')).contentFrame();
  await f.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  const play = (until) => f.evaluate(async (until) => { for (let n = 0; n < 900; n++) { if (__GA__.state().li === until || __GA__.status() !== 'playing') break; __GA__.step([...GAME_RULES.goodActions(__GA__.state())][0]); if (n % 10 === 0) await new Promise((r) => setTimeout(r, 20)); } }, until);
  await f.evaluate(() => { const G = __GA__, s = G.snapshot(); s.unlocked = 10; GAME_RULES.jumpTo(s, 10); s.events = []; G.restore(s); });
  await play(11); await f.evaluate(() => __GA__.step('start')); await p.waitForTimeout(2600);
  console.log('bölüm arası durak', JSON.stringify(await f.evaluate(() => window.__meb || [])));
  await play(99); await p.waitForTimeout(2600);
  console.log('oyun sonu durak', JSON.stringify(await f.evaluate(() => window.__meb || [])), await f.evaluate(() => __GA__.status()));
  // 2) eski kayıt: tek başına açılışta yerel kayıt 4 bölümlük bitmiş oyuna çevrilir
  await p.goto(base + '/game/index.html'); await ready();
  await p.evaluate(() => __GA__.step('start')); await p.evaluate(() => dispatchEvent(new Event('pagehide')));
  const key = await p.evaluate(() => Object.keys(localStorage).find((k) => localStorage[k].includes('"unlocked"')));
  await p.addInitScript((key) => { if (sessionStorage.eski || !key) return; sessionStorage.eski = 1; const s = JSON.parse(localStorage.getItem(key)), L = (n) => 'G06-05-10-L0' + n; Object.assign(s, { li: 3, qi: 0, unlocked: 3, step: 'end', done: true, q: ['t-vadi1'], w: 1, sites: ['vadi'], completed: { [L(1)]: true, [L(2)]: true, [L(3)]: true, [L(4)]: true }, mastered: { [L(3)]: true }, built: [{ w: 0, site: 'vadi', build: 'yol' }] }); delete s.ans; delete s.toks; delete s.why; delete s.held; localStorage.setItem(key, JSON.stringify(s)); }, key);
  // sayfadan çıkarken oyunun kendi kaydı eskisinin üstüne yazılmasın diye dönüştürme açılışta yapılır
  await p.reload(); await ready(); await p.waitForTimeout(1500);
  console.log('eski kayıt', key, JSON.stringify(await p.evaluate(() => { const S = __GA__.state(); return { li: S.li, step: S.step, unlocked: S.unlocked, built: S.built.length, mastered: Object.keys(S.mastered).length, note: document.body.innerText.includes('Yeni bölümler'), card: document.getElementById('card').innerText.slice(0, 60) }; })));
  await p.screenshot({ path: (process.argv[2] || "qa/station") + '/eski-kayit.png' });
  await p.click('#map-btn'); await p.waitForTimeout(500); await p.screenshot({ path: (process.argv[2] || "qa/station") + '/bolumler.png' });
  console.log('hata', errors.length, errors.slice(0, 5).join('\n'));
} finally { await b.close(); srv.close(); }
