// 4 ihtiyaç + 4 komşu dileği, ev yükselene kadar gerçek dokunuşla oynar: yanlış sonuç, yeni durum, ipucu, sürükle-bırak, defter, kabuk olayları, ad ve kayıttan devam,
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
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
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
const good = () => frame.evaluate(() => { const s = window.__GA__.state(); return { s, next: [...window.GAME_RULES.goodActions(s)][0] }; });
const still = async () => { await frame.waitForFunction(() => !window.__IS__.walking(), null, { timeout: 60000 }); await page.waitForTimeout(350); };
const walk = async (x, z) => { await frame.evaluate(([x, z]) => window.__IS__.walkTo(x, z), [x, z]); await still(); };
const CENTERS = [[-4, 2], [-14.5, 7], [2, -9.5], [20, 3.5]];
const HOME = { nermin: [3.4, -11.2], dede: [-9.6, 4.2], deniz: [-12.2, 11.4], sevim: [7.6, 10.6] };
const TREE = { apple: [-2, 12.5], fig: [9, -6], shell: [-2, 28] };
const shot = async (name) => { await page.waitForTimeout(1100); await check(name); await page.screenshot({ timeout: 120000, type: 'jpeg', quality: 72, path: join(shots, `${size}-${name}.jpg`) }); };
async function check(name) {
  const found = await frame.evaluate(() => {
    const out = [];
    const end = !document.getElementById('end').hidden;
    for (const b of document.querySelectorAll('button')) {
      if (!b.getClientRects().length || b.closest('[hidden]') || (end && !b.closest('#end'))) continue;
      const r = b.getBoundingClientRect();
      const label = (b.textContent.trim() || b.getAttribute('aria-label') || '').slice(0, 30);
      if (r.width < 47 || r.height < 47) out.push(`küçük: ${label} ${Math.round(r.width)}x${Math.round(r.height)}`);
      const x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
      if (!b.disabled && (!hit || (hit !== b && !b.contains(hit)))) out.push(`örtülü/taşmış: ${label} (${hit?.id || hit?.className || 'ekran dışı'})`);
    }
    for (const el of document.querySelectorAll('#app *')) {
      if (!el.getClientRects().length || el.closest('[hidden]') || el.closest('svg') || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
      const px = parseFloat(getComputedStyle(el).fontSize);
      if (px < 18) out.push(`küçük yazı ${px}: ${el.textContent.slice(0, 30)}`);
      if (/\b(ui|fb|res|card|goal|ending|toast|start|act|good|thanks)\.[a-zA-Z]/.test(el.textContent)) out.push(`ham anahtar: ${el.textContent.slice(0, 40)}`);
      const r = el.getBoundingClientRect();
      if (!end && (r.left < -2 || r.right > innerWidth + 2 || r.bottom > innerHeight + 2 || r.top < -2)) out.push(`ekran dışında yazı: ${el.textContent.slice(0, 30)}`);
    }
    return out;
  });
  for (const f of found) problems.push(`${name}: ${f}`);
}
/** Kuralların önerdiği eylemi oyuncu gibi yapar: işaret görünmüyorsa oraya yürür, sonra dokunur. */
async function act(id) {
  const before = JSON.stringify((await good()).s);
  const { s } = await good();
  const el = frame.locator(`[data-ga-action="${id}"]:visible`).first();
  const changed = async (ms) => { for (let t = 0; t < ms; t += 250) { if (JSON.stringify((await good()).s) !== before) return true; await page.waitForTimeout(250); } return false; };
  for (let tries = 0; tries < 3; tries++) {
    if (!(await el.count())) {
      const [kind, ...rest] = id.split('-'), r = rest.join('-');
      if (kind === 'get') await walk(TREE[r][0] + 0.4, TREE[r][1] + (r === 'shell' ? -3 : 2.6));
      else if (kind === 'give') await walk(HOME[r][0] + 2.4, HOME[r][1] + 1.6);
      else await walk(CENTERS[s.k][0], CENTERS[s.k][1] + 2.2);
      if (await changed(600)) return;
    }
    if (await el.count()) await el.tap({ force: true, timeout: 5000 }).catch(() => {});
    await still();
    if (await changed(6000)) return;
  }
  problems.push(`ilerlemedi: ${id} (iş ${s.k + 1}, ${s.stage})`);
  throw new Error('stuck');
}
const reload = async () => {
  await page.waitForTimeout(500);
  const snap = await page.evaluate(() => window.log.filter((m) => m.type === 'save').at(-1).payload.snapshot);
  const before = (await good()).s;
  await page.evaluate(() => { document.querySelector('iframe').src = '/index.html?mute&again'; });
  await page.waitForTimeout(900); await ready();
  await page.evaluate((s) => window.send('init', { locale: 'tr', muted: true, profile: { nickname: 'Deneme' }, savedSnapshot: s, startLevelId: null }), snap);
  await page.waitForTimeout(600);
  const after = (await good()).s;
  if (JSON.stringify([after.k, after.stage, after.stones, after.done, after.pocket, after.notes]) !== JSON.stringify([before.k, before.stage, before.stones, before.done, before.pocket, before.notes])) problems.push('kayıttan devam aynı durumu vermedi');
  if (JSON.stringify(snap).includes('Deneme')) problems.push('ad kayda girmiş');
};

try {
  await shot('01-acilis');
  await frame.locator('#start-go').tap();
  await act('look-dede'); await shot('02-balon');
  await act('ask-nasil'); await act('take-torba'); await shot('03-elde');
  await act('put-kapi'); await shot('04-yanlis'); await act('next');
  const seen = {};
  for (let guard = 0; guard < 160; guard++) {
    const { s, next } = await good();
    if (!next) break;
    const k = s.k + 1, key = `${k}-${s.stage}`;
    if (s.stage === 'result' && !seen[key]) { seen[key] = 1; await shot(`${k}-sonuc`); }
    if (s.stage === 'card' && !seen[key]) { seen[key] = 1; await shot(`${k}-soz`); }
    if (s.stage === 'explore' && next.startsWith('put-') && !seen[`${k}-is`]) { seen[`${k}-is`] = 1; await shot(`${k}-is`); }
    if (s.stage === 'explore' && k === 3 && !seen.reload) { seen.reload = 1; await reload(); await shot('3-devam'); }
    if (s.stage === 'free' && !seen.free) {
      seen.free = 1; await shot('5-serbest');
      // Dükkânın içi ve köprü.
      await walk(2, -11); await frame.locator('.mk.door').tap({ force: true }); await page.waitForTimeout(1500); await still(); await shot('5-oda');
      await frame.locator('.mk.door').tap({ force: true }); await page.waitForTimeout(1500); await still();
      await walk(12.9, -1.5); await shot('5-kopru');
    }
    if (s.stage === 'free' && next.startsWith('give-') && !seen.dilek) { seen.dilek = 1; await shot('6-dilek'); }
    await act(next);
  }
  await page.waitForTimeout(2600); await shot('90-ev-yukseliyor');
  await frame.waitForFunction(() => !document.getElementById('end').hidden, null, { timeout: 60000 });
  await shot('91-bitis');
  await frame.locator('#keep').tap(); await page.waitForTimeout(1500); await shot('92-ev');
} catch (e) { problems.push(String(e.message).split('\n')[0]); await shot('99-takildi').catch(() => {}); }
const log = await page.evaluate(() => window.log);
const count = (t) => log.filter((m) => m.type === t).length;
for (const t of ['ready', 'level_started', 'tutorial_completed', 'attempt', 'level_completed', 'save', 'game_completed']) if (!count(t)) problems.push(`olay yok: ${t}`);
if (JSON.stringify(log).includes('Deneme')) problems.push('ad olaylara girmiş');
if (!(await frame.locator('#end-title').textContent()).includes('Deneme')) problems.push('bitişte ad yok');
const stage = (await good()).s.stage; if (stage !== 'done') problems.push(`bitmedi: ${stage}`);
const frames = await frame.evaluate(async () => { window.__IS__.resetFrames(); await new Promise((r) => setTimeout(r, 3000)); return window.__IS__.frames(); });
console.log(JSON.stringify({ size, attempts: count('attempt'), levels: count('level_completed'), frames, problems, errors }, null, 1));
await browser.close(); server.close();
process.exit(problems.length || errors.length ? 1 : 0);
