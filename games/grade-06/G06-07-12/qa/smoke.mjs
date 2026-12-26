// Gerçek dokunuşla uçtan uca deneme. Kullanım (depo kökünden, tarayıcı sırasıyla):
//   node games/grade-06/G06-07-12/qa/smoke.mjs [1400x876|1280x560]
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync, mkdirSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const { chromium } = await import('@playwright/test');
const game = fileURLToPath(new URL('../game', import.meta.url));
const shots = fileURLToPath(new URL('./shots', import.meta.url)); mkdirSync(shots, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer((q, r) => {
  const p = normalize(join(game, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
  if (!p.startsWith(game + sep) || !existsSync(p) || statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); r.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const sizes = process.argv[2] ? [process.argv[2]] : ['1400x876', '1280x560'];
const browser = await chromium.launch({ args: ['--mute-audio'] });
let fail = 0;
const check = (ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${msg}`); if (!ok) fail++; };
for (const size of sizes) {
  const [w, h] = size.split('x').map(Number);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); const errors = [], outside = [], missing = [];
  page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1') && !r.url().startsWith('data:')) outside.push(r.url()); });
  page.on('response', (r) => { if (r.status() >= 400) missing.push(r.url()); });
  await page.addInitScript(() => { window.__audio = 0; const s = AudioScheduledSourceNode.prototype.start; AudioScheduledSourceNode.prototype.start = function (...a) { window.__audio++; return s.apply(this, a); }; });
  await page.goto(url); await page.waitForFunction(() => document.documentElement.dataset.ready);
  const cdp = await ctx.newCDPSession(page);
  // "dünya" payı: ölçüm aracının kabaca aynısı (büyük resim/tuval/svg ya da dünya yüzeyi ilk boyalı katman mı)
  const world = () => page.evaluate(() => {
    const painted = (el) => { const cs = getComputedStyle(el); const m = cs.backgroundColor.match(/rgba?\(([^)]+)\)/); const a = m ? (m[1].split(/[ ,/]+/).filter(Boolean)[3] ?? 1) : 0; return Number(a) > 0.5 || cs.backgroundImage !== 'none'; };
    const isWorld = (el) => { const root = el instanceof SVGElement && !(el instanceof SVGSVGElement) ? el.ownerSVGElement : el; const r = root.getBoundingClientRect(); return (['canvas', 'svg', 'IMG', 'img'].includes(root.tagName.toLowerCase()) || (root.hasAttribute('data-ga-world-surface') && painted(root))) && r.width * r.height >= 0.04 * innerWidth * innerHeight; };
    const layer = (x, y) => { for (const el of document.elementsFromPoint(x, y)) { if (isWorld(el)) return 1; if (el === document.body || painted(el)) return 0; } return 0; };
    let n = 0; for (let i = 0; i < 48; i++) for (let j = 0; j < 27; j++) n += layer((i + 0.5) * innerWidth / 48, (j + 0.5) * innerHeight / 27);
    return Math.round(100 * n / 1296);
  });
  const shot = async (n) => { const w = await world(); if (w < 45) console.log(`ok? dünya %${w} @ ${size}-${n}`); await page.screenshot({ path: join(shots, `${size}-${n}.png`) }); };
  const st = () => page.evaluate(() => { const s = window.__GA__.state(), R = window.GAME_RULES; return { key: s.done ? 'done' : R.keyOf(s), stage: s.stage, next: R.nextGood(s), prog: s.prog, err: s.fb?.err || null, done: s.done, li: s.li }; });
  const center = async (sel) => { const b = await page.locator(sel).first().boundingBox(); return b && { x: b.x + Math.min(b.width / 2, 40), y: b.y + Math.min(b.height / 2, 22), box: b }; };
  const tap = async (id) => {
    if (/^(bas|son)-/.test(id)) await page.getByRole('button', { name: id.startsWith('bas') ? /Baş makası/ : /Son makası/ }).tap();
    const sel = `[data-ga-action="${id}"]:visible`;
    const p = await center(sel); if (!p) throw new Error(`görünür denetim yok: ${id}`);
    const x = /^(add|sel)-/.test(id) ? p.x : p.box.x + p.box.width / 2, y = /^(add|sel)-/.test(id) ? p.y : p.box.y + p.box.height / 2;
    await page.touchscreen.tap(x, y); await page.waitForTimeout(90);
  };
  const drag = async (a, b) => {
    const t = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
    await t('touchStart', a.x, a.y); for (let i = 1; i <= 14; i++) { await t('touchMove', a.x + (b.x - a.x) * i / 14, a.y + (b.y - a.y) * i / 14); await page.waitForTimeout(16); } await t('touchEnd'); await page.waitForTimeout(250);
  };
  await page.waitForTimeout(1500); await shot('01-ilk-ekran');
  // 1. görev: yanlış yere sürükle (oyun başlayınca) → komik yanlış → teslim → baştan al
  const block = await center('[data-ga-action="add-jump"]');
  const hat = await page.locator('[data-ga-action="sel-hat_start"]').boundingBox();
  await drag(block, { x: hat.x + 56, y: hat.y + 70 });
  let s = await st(); check(s.prog.hat_start?.[0]?.k === 'jump', `${size} sürükle-bırak ile blok başlığa takıldı: ${JSON.stringify(s.prog)}`);
  await page.evaluate(() => { window.__ev = []; for (const type of ['pointerdown', 'pointerup', 'pointercancel', 'click']) window.addEventListener(type, (e) => window.__ev.push(`${type}:${e.target.id || e.target.tagName}`), true); });
  await tap('teslim'); await page.waitForTimeout(1200); await shot('02-musteri-oynuyor');
  const after = await page.evaluate(() => ({ ev: window.__ev.join(' '), disabled: document.querySelector('#deliver').disabled, fb: window.__GA__.state().fb }));
  if (!after.fb) console.log(`not: ilk dokunuş teslim etmedi ${JSON.stringify(after)}`);
  if (!after.fb) await tap('teslim');
  await page.waitForFunction(() => !document.querySelector('#feedback').hidden, null, { timeout: 30000 });
  s = await st(); check(s.err === 'E_OLAY', `${size} yanlış olay → ${s.err}`); await shot('03-yanlis-tepki');
  await tap('reset');
  // tekrarlanan doğru yol, yalnız dokunarak
  const seen = new Set(); let n = 0;
  while (!(s = await st()).done && n++ < 120) {
    if (!seen.has(s.key)) { seen.add(s.key); await page.waitForTimeout(900); await shot(`10-${seen.size}-${s.key}`); }
    if (s.next === 'teslim') {
      if (s.key === 'zipla') {
        await tap('play'); const c = await page.locator('#screen').boundingBox(); const mid = { x: c.x + c.width / 2, y: c.y + c.height / 2 };
        await page.touchscreen.tap(mid.x, mid.y); await page.waitForTimeout(700); await page.touchscreen.tap(mid.x, mid.y); await page.waitForTimeout(250); await shot('11-kendim-oynuyorum');
      }
      await shot(`20-${s.key}-hazir`);
      await tap('teslim');
      await page.waitForFunction(() => !document.querySelector('#next').hidden || !document.querySelector('#card').hidden, null, { timeout: 30000 });
      await shot(`21-${s.key}-teslim`);
    } else await tap(s.next);
  }
  check(s.done, `${size} yalnız dokunarak sekiz görev bitti (${[...seen].join(',')})`);
  await page.waitForTimeout(400); await shot('30-son');
  check(await page.evaluate(() => window.__audio > 0), `${size} ses çalındı`);
  // kayıt ve sessiz
  await page.goto(url + '?seed=1'); await page.evaluate(() => localStorage.clear()); await page.goto(url); await page.waitForFunction(() => document.documentElement.dataset.ready);
  await tap('add-jump'); await page.waitForTimeout(500); await page.locator('#mute').tap(); await page.reload(); await page.waitForFunction(() => document.documentElement.dataset.ready);
  s = await st(); check(Object.values(s.prog).flat().some((n) => n.k === 'jump'), `${size} yeniden açınca kayıt geri geldi`);
  check(await page.locator('#mute').getAttribute('aria-pressed') === 'true', `${size} ses kapalı ayarı kaldı`);
  await tap('teslim'); await page.waitForTimeout(3000); check(await page.evaluate(() => window.__audio === 0), `${size} ses kapalıyken ses kaynağı başlamadı`);
  // fareyle de çalışsın (ayrı sayfa; dokunma ile karışmasın)
  await page.goto(url + '?seed=1'); await page.evaluate(() => localStorage.clear()); await page.goto(url); await page.waitForFunction(() => document.documentElement.dataset.ready);
  await page.locator('[data-ga-action="sel-hat_tap"]').click(); await page.locator('[data-ga-action="add-jump"]').click(); await page.waitForTimeout(200);
  check((await st()).prog.hat_tap?.[0]?.k === 'jump', `${size} fare tıklamasıyla blok seçili başlığa eklendi`);
  await page.locator('[data-ga-action="reset"]').click();
  check(!outside.length, `${size} dış istek yok ${outside.join(' ')}`);
  check(!missing.length, `${size} eksik dosya yok ${missing.join(' ')}`);
  check(!errors.length, `${size} sayfa hatası/uyarısı yok ${errors.slice(0, 4).join(' | ')}`);
  await ctx.close();
}
await browser.close(); server.close();
console.log(fail ? `${fail} HATA` : 'TAMAM'); process.exit(fail ? 1 : 0);
