// Dört işi gerçek dokunuşla oynar: yanlış sonuç, yeni durum, ipucu, geri bırakma, kabuk olayları, ad ve kayıttan devam,
// yerleşim denetimi (örtülen düğme, taşma, 17 px altı yazı, ham anahtar) ve kareler. Ses kapalıdır.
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
const tap = async (action) => { await frame.locator(`[data-ga-action="${action}"]:visible`).first().tap(); await page.waitForTimeout(90); };
const shot = async (name) => { await page.waitForTimeout(950); await check(name); await page.screenshot({ timeout: 120000, path: join(shots, `${size}-${name}.png`) }); };
async function check(name) {
  const found = await frame.evaluate(() => {
    const out = [];
    const vis = (e) => e.offsetParent !== null || e.getClientRects().length;
    const buttons = [...document.querySelectorAll('button')].filter((e) => vis(e) && !e.closest('[hidden]'));
    const end = !document.getElementById('end').hidden;
    for (const b of buttons) {
      if (end && !b.closest('#end')) continue;
      b.scrollIntoView({ block: 'nearest' });
      const r = b.getBoundingClientRect();
      const label = b.textContent.trim().slice(0, 30);
      if (r.width < 47 || r.height < 47) out.push(`küçük: ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      for (const [x, y] of [[r.left + 6, r.top + r.height / 2], [r.right - 6, r.top + r.height / 2], [r.left + r.width / 2, r.top + 6], [r.left + r.width / 2, r.bottom - 6]]) {
        const hit = document.elementFromPoint(x, y);
        if (!b.disabled && (!hit || (hit !== b && !b.contains(hit)))) { out.push(`örtülü/taşmış: ${label} (${hit?.id || hit?.className || 'ekran dışı'})`); break; }
      }
    }
    for (const el of document.querySelectorAll('#app *')) {
      if (!vis(el) || el.closest('[hidden]') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 17) out.push(`küçük yazı ${px}: ${el.textContent.slice(0, 30)}`);
      if (/\b(ui|fb|res|card|goal|ending)\.[a-zA-Z]/.test(el.textContent)) out.push(`ham anahtar: ${el.textContent.slice(0, 40)}`);
    }
    const say = document.getElementById('say').firstElementChild.getBoundingClientRect();
    for (const b of document.querySelectorAll('#spots button')) {
      const r = b.getBoundingClientRect();
      if (r.top < say.bottom && r.bottom > say.top && r.left < say.right && r.right > say.left) out.push(`balon örtüyor: ${b.textContent}`);
    }
    return out;
  });
  for (const f of found) problems.push(`${name}: ${f}`);
}
const gather = async () => { const s = await S(); const st = s; const v = await frame.evaluate(([k, vi]) => { const x = window.IS_CONTENT.TASKS[k].variants[vi]; return { spots: x.spots.map((p) => p.id), asks: x.asks.map((a) => a.id), accept: x.accept, key: x.key }; }, [st.k, st.vi]); return v; };

await shot('01-acilis');
await tap('ask-nasil'); await shot('02-sordu');
await tap('look-yer'); await tap('take-araba'); await tap('drop'); await tap('take-torba'); await shot('03-elde-hedefler');
await tap('give-kapi'); await shot('04-dayanak');
await tap('why-a-nasil'); await shot('05-onur-sonucu');
await tap('next'); await tap('ask-nasil'); await tap('look-yer'); await tap('take-torba'); await tap('give-kisi'); await tap('why-a-nasil'); await shot('06-dogru');
await tap('next'); await shot('07-kart'); await tap('turn');
await shot('08-is2');
await tap('ask-bagir'); await shot('09-uzaktan-soru');
await tap('look-yer'); await tap('hint'); await shot('10-ipucu');
// iş 2: önce yanlış (uzaktan), sonra yeni durumda doğru
await tap('ask-otur'); await tap('take-simit'); await shot('11-is2-hedefler'); await tap('give-orta'); await tap('why-a-otur'); await shot('12-utandirdi');
await tap('next'); await shot('13-yeni-durum');
for (const k of [1, 2, 3]) {
  if (k > 1) { await shot(`${k}0-is${k + 1}`); }
  const v = await gather();
  for (const id of v.spots) await tap(`look-${id}`);
  await shot(`${k}1-is${k + 1}-incelendi`);
  for (const id of v.asks) await tap(`ask-${id}`);
  const [item, target] = v.accept[0].split('@');
  await tap(`take-${item}`); await shot(`${k}2-is${k + 1}-hedefler`);
  await tap(`give-${target}`); await tap(`why-${v.key[0]}`); await shot(`${k}3-is${k + 1}-sonuc`);
  await tap('next');
  await shot(`${k}4-is${k + 1}-kart`);
  if (k === 2) {
    // kayıttan devam: kabuk son kaydı geri verir
    const snap = await page.evaluate(() => window.log.filter((m) => m.type === 'save').at(-1).payload.snapshot);
    const before = await S();
    await page.evaluate(() => { document.querySelector('iframe').src = '/index.html?mute&again'; });
    await page.waitForTimeout(600); await ready();
    await page.evaluate((s) => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: s, startLevelId: null }), snap);
    await page.waitForTimeout(400);
    if (JSON.stringify(await S()) !== JSON.stringify(before)) problems.push('kayıttan devam aynı durumu vermedi');
    if (JSON.stringify(snap).includes('Deneme')) problems.push('ad kayda girmiş');
  }
  await tap('turn');
}
await shot('90-bitis');
const log = await page.evaluate(() => window.log);
const count = (t) => log.filter((m) => m.type === t).length;
for (const t of ['ready', 'level_started', 'tutorial_completed', 'attempt', 'hint_used', 'level_completed', 'save', 'game_completed']) if (!count(t)) problems.push(`olay yok: ${t}`);
if (JSON.stringify(log).includes('Deneme')) problems.push('ad olaylara girmiş');
if (!(await frame.locator('#end-title').textContent()).includes('Deneme')) problems.push('bitişte ad yok');
const frames = await frame.evaluate(async () => { window.__IS__.resetFrames(); await new Promise((r) => setTimeout(r, 2500)); return window.__IS__.frames(); });
console.log(JSON.stringify({ size, attempts: count('attempt'), frames, problems, errors }, null, 1));
await browser.close(); server.close();
process.exit(problems.length || errors.length ? 1 : 0);
