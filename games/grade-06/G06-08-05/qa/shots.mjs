// Gerçek dokunuşla odayı baştan sona oynar, kare alır; düzeni, metin boyunu, kaydı ve geometri sayısını denetler.
// node qa/shots.mjs [1400x876|1280x560] [tohum]   (tarayıcı: sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const url = new URL(req.url, 'http://x').pathname;
  if (url === '/giris/meb-oyun.js') { // sitede var; burada boş durak
    res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end('export const hazirla=()=>{};export const mebDuragi=async()=>({shown:0,first:0});'); return;
  }
  if (url === '/host.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!doctype html><style>html,body,iframe{margin:0;width:100%;height:100%;border:0;display:block}</style><iframe src="index.html?seed=5"></iframe><script>
      window.got=[];let seq=0;addEventListener('message',e=>{const m=e.data;if(m?.channel!=='masal-sdk')return;window.got.push(m);
      if(m.type==='ready')e.source.postMessage({channel:'masal-sdk',v:1,gameId:'G06-08-05',seq:seq++,type:'init',payload:{locale:'tr',muted:false,savedSnapshot:JSON.parse(localStorage.getItem('qa-snap')||'null'),startLevelId:null,profile:{nickname:'Deniz'}}},location.origin);});</script>`);
    return;
  }
  const p = join(dir, decodeURIComponent(url));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const size = process.argv[2] || '1400x876', seed = Number(process.argv[3]) || 5;
const [width, height] = size.split('x').map(Number);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const problems = [], errors = [], note = [];
try {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, locale: 'tr-TR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${base}/host.html`);
  const frame = page.frames()[1] || (await page.waitForEvent('frameattached'));
  await frame.waitForFunction(() => window.__ready && document.fonts.status === 'loaded', null, { timeout: 60000 });
  const S = () => frame.evaluate(() => window.__GA__.state());
  const shot = async (name, wait = 1500) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: join(out, `${size}-${name}.png`), timeout: 120000 });
    const bad = await frame.evaluate(() => {
      const out = [], shown = (e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
      const rects = [];
      for (const b of document.querySelectorAll('button')) {
        if (!shown(b)) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id;
        rects.push([id, r]);
        if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id}`);
        if (r.left < 0 || r.top < 0 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
        else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) out.push(`örtülü ${id}`);
      }
      for (const id of ['feedback', 'goal', 'caption']) { const e = document.getElementById(id); if (shown(e) && e.textContent) rects.push([id, e.getBoundingClientRect()]); }
      for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const [a, p] = rects[i], [b, q] = rects[j]; if (p.left < q.right - 2 && p.right > q.left + 2 && p.top < q.bottom - 2 && p.bottom > q.top + 2) out.push(`üst üste ${a}/${b}`); }
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const e = n.parentElement; if (n.textContent.trim() && !['SCRIPT', 'STYLE'].includes(e.tagName) && shown(e) && parseFloat(getComputedStyle(e).fontSize) < 17) out.push(`küçük yazı "${n.textContent.trim().slice(0, 20)}"`); }
      if (/\b(ui|say|goal|found|name|end|intro|hint|far)\.[a-z]/.test(document.body.innerText)) out.push('ham anahtar');
      return out;
    });
    if (bad.length) problems.push(`${name}: ${bad.join(', ')}`);
  };
  const tap = (id) => frame.locator(`[data-ga-action="${id}"]`).first().click({ timeout: 8000 });
  // Parmakla sürükleme (gerçek işaretçi olayları): derece → piksel (0,36°/px).
  const drag = async (deg, hold) => {
    const axis = await frame.evaluate(() => window.GAME_RULES.task(window.__GA__.state()).axis);
    const x0 = width * 0.42, y0 = height * 0.55, d = deg / 0.36;
    await page.mouse.move(x0, y0); await page.mouse.down();
    const n = 14;
    for (let i = 1; i <= n; i++) { await page.mouse.move(x0 + (axis === 'y' ? (d * i) / n : 0), y0 + (axis === 'x' ? (d * i) / n : 0)); await page.waitForTimeout(30); }
    if (hold) await hold();
    await page.mouse.up();
  };

  await shot('00-giris', 2500);
  await tap('start');
  await shot('01-ornek', 2500);
  for (let task = 1; task <= 6; task++) {
    let s = await S();
    if (s.stage !== 'play') break;
    const off = await frame.evaluate(() => window.GAME_RULES.off(window.__GA__.state().angle));
    // Önce yarıya kadar (yaklaşma), sonra hedefe.
    await drag(-off * 0.62);
    await shot(`${task}1-yari`, 700);
    if (task === 1) { await tap('settle'); await shot('12-uzak', 400); }
    if (task === 3) { await tap('hint'); await shot('32-ipucu', 1200); }
    s = await S();
    let rest = await frame.evaluate(() => window.GAME_RULES.off(window.__GA__.state().angle));
    if (rest !== 0) {
      await drag(-rest * 0.86);
      s = await S();
      if (s.stage === 'play') { await shot(`${task}2-yakin`, 700); rest = await frame.evaluate(() => window.GAME_RULES.off(window.__GA__.state().angle)); await drag(-rest); }
    }
    await page.waitForTimeout(200);
    s = await S();
    if (s.stage !== 'found') { problems.push(`görev ${task}: sürükleme ile bulunamadı (açı ${s.angle})`); break; }
    await shot(`${task}3-bulundu`, 3600);
    const info = await frame.evaluate(() => window.__perf());
    note.push(`kare p95 ${info.p95Ms ?? info.p95}ms; görev ${task}: ${s.queue[s.ti].shape} geometri ${info.geometries} doku ${info.textures} çizim ${info.calls}`);
    if (task === 2) {
      // Kayıt: kabuğun son anlık görüntüsüyle yeniden açılış.
      const snap = await page.evaluate(() => window.got.filter((m) => m.type === 'save').at(-1).payload.snapshot);
      const before = await S();
      const p2 = await ctx.newPage();
      await page.evaluate((x) => localStorage.setItem('qa-snap', JSON.stringify(x)), snap);
      await p2.goto(`${base}/host.html`);
      const f2 = p2.frames()[1] || (await p2.waitForEvent('frameattached'));
      await f2.waitForFunction(() => window.__ready, null, { timeout: 60000 });
      await p2.waitForTimeout(1500);
      const after = await f2.evaluate(() => window.__GA__.state());
      if (after.ti !== before.ti || after.stage !== before.stage || after.records.length !== before.records.length) problems.push(`kayıt geri gelmedi: ${after.ti}/${after.stage} beklenen ${before.ti}/${before.stage}`);
      else note.push('kayıt geri yüklendi (kabuk init savedSnapshot)');
      await p2.screenshot({ path: join(out, `${size}-24-kayit-donus.png`), timeout: 120000 });
      await p2.close();
      await page.evaluate(() => localStorage.removeItem('qa-snap'));
    }
    await tap('next');
    await page.waitForTimeout(500);
  }
  await shot('90-son', 3500);
  const got = await page.evaluate(() => window.got);
  const count = {};
  for (const m of got) count[m.type] = (count[m.type] || 0) + 1;
  note.push(`kabuğa giden olaylar ${JSON.stringify(count)}`);
  if (JSON.stringify(got).includes('Deniz')) problems.push('ad olaylara/kayda girdi');
  for (const t of ['ready', 'level_started', 'attempt', 'level_completed', 'hint_used', 'save']) if (!count[t]) problems.push(`olay yok: ${t}`);
  // Bellek: odayı üç kez baştan oynamak geometri sayısını büyütmemeli.
  const mem = [];
  for (let run = 0; run < 3; run++) {
    await frame.locator('[data-ga-restart]').click();
    await page.waitForTimeout(400);
    await tap('start');
    mem.push(await frame.evaluate(async () => {
      const K = window.__GA__, R = window.GAME_RULES;
      for (let i = 0; i < 400 && K.state().stage !== 'done'; i++) { K.step([...R.goodActions(K.state())][0]); if (K.state().stage !== 'play') await new Promise((ok) => setTimeout(ok, 250)); }
      await new Promise((ok) => setTimeout(ok, 2000));
      return window.__perf().geometries;
    }));
  }
  note.push(`geometri sayısı üç oyunda: ${mem.join(', ')}`);
  if (mem[2] > mem[0]) problems.push(`geometri büyüyor ${mem}`);
} finally {
  await browser.close();
  server.close();
}
console.log(note.join('\n'));
console.log(errors.length ? `HATA:\n${[...new Set(errors)].join('\n')}` : 'sayfa hatası yok');
console.log(problems.length ? `SORUN:\n${problems.join('\n')}` : 'düzen/akış sorunu yok');
process.exit(errors.length || problems.length ? 1 : 0);
