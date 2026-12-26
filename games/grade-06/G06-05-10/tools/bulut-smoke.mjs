// Bulut bölümünün (14) tarayıcı denemesi: gerçek düğmelere basar ve kare alır.
// node tools/bulut-smoke.mjs <çıktı klasörü> <genişlik> <yükseklik>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out = 'qa/bulut', w = 1400, h = 876] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [], problems = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  await p.evaluate(() => { const G = __GA__, s = G.snapshot(); s.unlocked = 13; s.done = false; GAME_RULES.jumpTo(s, 13); s.events = []; G.restore(s); });
  const state = () => p.evaluate(() => { const S = __GA__.state(); return { li: S.li, qi: S.qi, step: S.step, sites: S.sites, toks: S.toks, cur: GAME_RULES.cur(S), demo: S.demo, err: S.err }; });
  const tap = async (id) => { const e = p.locator(`[data-ga-action="${id}"]`).first(); await e.click({ timeout: 15000 }); };
  const check = async (tag) => problems.push(...await p.evaluate((tag) => { const out = []; for (const a of __GA__.legalActions()) { if (a.idle) continue; const el = document.querySelector(`[data-ga-action="${a.id}"]`); if (!el) { out.push(`${tag} ${a.id} ekranda yok`); continue; } const r = el.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (r.width < 47.5 || r.height < 47.5) out.push(`${tag} ${a.id} küçük ${r.width}x${r.height}`); else if (!el.contains(t) && !el.closest('dialog')) out.push(`${tag} ${a.id} örtülü`); } return out; }, tag));
  const shot = async (n, ms = 1200) => { await p.waitForTimeout(ms); await p.screenshot({ path: path.join(out, `${w}x${h}-${n}.png`) }); };
  const arrive = () => p.waitForFunction(() => GAME_RULES.arrived(__GA__.state()), null, { timeout: 40000 });
  const fly = async (place) => { const s = await state(); await tap('fly-' + (s.sites.indexOf(place) + 1)); await arrive(); };
  const place = async (tok, at) => { const s = await state(); await tap('tok-' + (s.toks.indexOf(tok) + 1)); await fly(at); await tap('put'); };
  await shot('0-giris'); await check('giriş'); await tap('start'); await p.locator('#pilot button[aria-pressed]').click(); await shot('1-gorev'); await check('görev'); // kendiliğinden uçuş açık
  let s = await state();
  // deneme bulutu: bol yağışlı yere gider
  const wet = s.cur.put['u.bahce'][0], dryKey = s.cur.tok.find((t) => t !== 'u.bahce'), dry = s.cur.put[dryKey][0];
  await fly(wet); await check('vardı'); await tap('cloud'); await shot('2a-bulut', 3000); await shot('2b-bulut', 2000); await shot('2c-bulut', 2000); await shot('2d-sonra', 9000);
  // yanlış: kartlar ters yerde
  await place('u.bahce', dry); await place(dryKey, wet); await check('denetim öncesi'); await tap('check'); await shot('3-yanlis', 7000); await check('yanlış'); await tap('next');
  for (let q = 0; q < 6; q++) {
    s = await state(); if (s.li !== 13 || s.step !== 'fly') break;
    const k = s.cur.tok.find((t) => t !== 'u.bahce'); await place('u.bahce', s.cur.put['u.bahce'][0]); await place(k, s.cur.put[k][0]); if (q < 2) await shot(`4-${s.cur.id}-kartlar`); await tap('check');
    await shot(`5-${s.cur.id}-dogru-bulut`, 2500); await shot(`6-${s.cur.id}-dogru`, 7000); await check('doğru ' + s.cur.id); await tap('next');
  }
  s = await state(); console.log('son', s.li, s.step);
  await p.evaluate(() => { const G = __GA__, s = G.snapshot(); s.unlocked = 13; s.done = false; GAME_RULES.jumpTo(s, 13); s.events = []; G.restore(s); });
  await tap('demo'); for (let n = 0; n < 20 && (await state()).demo; n++) { const x = await p.evaluate(() => [...GAME_RULES.goodActions(__GA__.state())][0]); if (x === 'arrive') { await arrive(); continue; } await tap('demo-next'); await shot('7-ornek-' + n, 1800); }
} catch (e) { problems.push('durdu: ' + String(e.message).slice(0, 500)); } finally { await b.close(); srv.close(); }
console.log('sorun', problems.length); console.log([...new Set(problems)].slice(0, 30).join('\n')); console.log('hata', errors.length, errors.slice(0, 8).join('\n'));
