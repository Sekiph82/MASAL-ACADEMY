// 20 işi gerçek dokunuşla oynar: yanlış sonuç, yeni durum, ipucu, sürükle-bırak, defter, kabuk olayları, ad ve kayıttan devam,
// yerleşim denetimi (örtülen düğme, taşma, 18 px altı yazı, ham anahtar) ve kareler. Ses kapalıdır.
// Kullanım (depo kökünden, tarayıcı sırasıyla): node games/grade-06/G06-06-07/qa/smoke.mjs <1400x876|1280x560>
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const shots = fileURLToPath(new URL('./shots', import.meta.url)); mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ogg': 'audio/ogg' };
const HOST = `<!doctype html><meta charset="utf-8"><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style>
<script>window.log=[];let seq=0;addEventListener('message',e=>{if(e.data?.channel==='masal-sdk')log.push(e.data)});
window.send=(type,payload)=>document.querySelector('iframe').contentWindow.postMessage({channel:'masal-sdk',v:1,gameId:'G06-06-07',seq:seq++,type,payload},location.origin);</script>
<iframe src="/index.html?mute"></iframe>`;
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (path === '/host') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end(HOST); }
  const p = normalize(join(game, path));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const pad = (n) => String(n).padStart(2, '0');
const size = process.argv[2] || '1400x876';
const [width, height] = size.split('x').map(Number);
const browser = await chromium.launch({ args: ['--mute-audio'] });
const page = await browser.newPage({ viewport: { width, height }, hasTouch: true });
const problems = [], errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
// giris/meb-oyun.js yalnız sitede vardır (ortak MEB durağı); burada bulunmaması beklenir.
page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('/meb-oyun.js')) errors.push(`${r.status()} ${r.url().split('/').slice(3).join('/')}`); });
await page.goto(`http://127.0.0.1:${server.address().port}/host`);
let frame = page.frames()[1];
const ready = async () => { frame = page.frames()[1]; await frame.waitForSelector('html[data-ready]'); };
await ready();
await page.evaluate(() => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: null, startLevelId: null }));
await page.waitForTimeout(300);
const S = () => frame.evaluate(() => JSON.parse(JSON.stringify(window.GAME_RULES && window.__GA__.snapshot())));
const good = () => frame.evaluate(() => { const s = window.__GA__.snapshot(); return { s, next: [...window.GAME_RULES.goodActions(s)][0] }; });
const tap = async (action) => {
  const before = JSON.stringify((await good()).s);
  await frame.locator(`[data-ga-action="${action}"]:visible`).first().tap({ force: true });
  await page.waitForTimeout(120);
  if (JSON.stringify((await good()).s) === before) problems.push(`dokunuş işlemedi: ${action}`);
};
const shot = async (name) => { await page.waitForTimeout(1100); await check(name); await page.screenshot({ timeout: 120000, type: 'jpeg', quality: 72, path: join(shots, `${size}-${name}.jpg`) }); };
async function check(name) {
  const found = await frame.evaluate(() => {
    const out = [];
    const end = !document.getElementById('end').hidden;
    const book = !document.getElementById('book').hidden;
    for (const b of document.querySelectorAll('button')) {
      if (!b.getClientRects().length || b.closest('[hidden]') || (end && !b.closest('#end')) || (book && !b.closest('header'))) continue;
      if (end) b.scrollIntoView({ block: 'nearest' });
      const r = b.getBoundingClientRect();
      const label = (b.textContent.trim() || b.getAttribute('aria-label') || '').slice(0, 30);
      if (r.width < 47 || r.height < 47) out.push(`küçük: ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      if (!b.disabled && (!hit || (hit !== b && !b.contains(hit)))) out.push(`örtülü/taşmış: ${label} (${hit?.id || hit?.className || 'ekran dışı'})`);
    }
    for (const el of document.querySelectorAll('#app *')) {
      if (!el.getClientRects().length || el.closest('[hidden]') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 18) out.push(`küçük yazı ${px}: ${el.textContent.slice(0, 30)}`);
      if (/\b(ui|fb|res|card|goal|ending|map)\.[a-zA-Z]/.test(el.textContent)) out.push(`ham anahtar: ${el.textContent.slice(0, 40)}`);
      const r = el.getBoundingClientRect();
      if (!end && !book && (r.left < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.top < -2)) out.push(`ekran dışında yazı: ${el.textContent.slice(0, 30)}`);
    }
    return out;
  });
  for (const f of found) problems.push(`${name}: ${f}`);
}
const reload = async () => {
  const snap = await page.evaluate(() => window.log.filter((m) => m.type === 'save').at(-1).payload.snapshot);
  const before = (await good()).s;
  await page.evaluate(() => { document.querySelector('iframe').src = '/index.html?mute&again'; });
  await page.waitForTimeout(700); await ready();
  await page.evaluate((s) => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: s, startLevelId: null }), snap);
  await page.waitForTimeout(500);
  if (JSON.stringify((await good()).s) !== JSON.stringify(before)) problems.push('kayıttan devam aynı durumu vermedi');
  if (JSON.stringify(snap).includes('Deneme')) problems.push('ad kayda girmiş');
};
const dragTo = async (item, spot) => {
  const a = await frame.locator(`#items [data-item="${item}"]`).boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
  await page.mouse.move(a.x + a.width / 2, a.y - 60, { steps: 4 });
  const b = await frame.locator(`[data-ga-action="put-${spot}"]`).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 }); await page.mouse.up();
  await page.waitForTimeout(200);
};

await shot('01-acilis');
await tap('look-dede'); await shot('01-balon');
await tap('ask-nasil'); await tap('look-yer'); await tap('take-torba'); await shot('01-elde');
await frame.locator('#book-btn').tap(); await shot('01-defter'); await frame.locator('#book-btn').tap();
await tap('put-kapi'); await shot('01-yanlis'); await tap('next');
let dragged = false;
const seen = {};
for (let guard = 0; guard < 900; guard++) {
  const { s, next } = await good();
  if (!next) break;
  const k = s.k + 1, key = `${k}-${s.stage}`;
  if (s.stage === 'result' && !seen[key]) { seen[key] = 1; await shot(`${pad(k)}-sonuc`); }
  if (s.stage === 'card' && k <= 2) await shot(`${pad(k)}-kart`);
  if (s.stage === 'map' && !seen[key]) { seen[key] = 1; if (k === 1 || k % 5 === 0) await shot(`${pad(k)}-harita`); }
  if (s.stage === 'explore' && k === 2 && s.tries === 0 && !seen.wrong) {
    // ikinci işte: ipucu, sonra bilerek yanlış
    seen.wrong = 1;
    for (const a of ['look-yer', 'look-yuz', 'ask-otur', 'hint']) await tap(a);
    await shot('02-ipucu'); await tap('take-simit'); await tap('put-orta'); await shot('02-yanlis'); await tap('next'); await shot('02-yeni-durum');
    continue;
  }
  if (s.stage === 'explore' && next.startsWith('put-') && s.hold && k === 3 && !dragged) {
    dragged = true; await tap('drop'); await dragTo(s.hold, next.slice(4));
    if ((await good()).s.stage !== 'result') problems.push('sürükle-bırak yerine koymadı');
    continue;
  }
  if (s.stage === 'explore' && !seen[`${key}-play`] && (next === 'try' || (next.startsWith('put-') && ['merdiven', 'teneffus', 'yagmur', 'fidan'].length && k <= 4))) { seen[`${key}-play`] = 1; await shot(`${pad(k)}-is`); }
  if (s.stage === 'explore' && k === 9 && next === 'try') await reload();
  await tap(next);
}
await shot('90-bitis');
const log = await page.evaluate(() => window.log);
const count = (t) => log.filter((m) => m.type === t).length;
for (const t of ['ready', 'level_started', 'tutorial_completed', 'attempt', 'hint_used', 'level_completed', 'save', 'game_completed']) if (!count(t)) problems.push(`olay yok: ${t}`);
if (JSON.stringify(log).includes('Deneme')) problems.push('ad olaylara girmiş');
if (!(await frame.locator('#end-title').textContent()).includes('Deneme')) problems.push('bitişte ad yok');
const stage = (await good()).s.stage; if (stage !== 'done') problems.push(`bitmedi: ${stage}`);
const frames = await frame.evaluate(async () => { window.__IS__.resetFrames(); await new Promise((r) => setTimeout(r, 2500)); return window.__IS__.frames(); });
console.log(JSON.stringify({ size, attempts: count('attempt'), levels: count('level_completed'), frames, problems, errors }, null, 1));
await browser.close(); server.close();
process.exit(problems.length || errors.length ? 1 : 0);
