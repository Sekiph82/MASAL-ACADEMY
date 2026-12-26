// Gerçek dokunuşla oynar, ekran alır ve düzeni ölçer.
// bash sira.sh browser node games/grade-06/G06-02-20/qa/play.mjs <1400x876|1280x560|2d> [ilk-iş] [son-iş] [çıkış-klasörü]
// İşler 0–6 (T1–T7). Önceki işler kural motoruyla hızlı geçilir; seçilen işler dokunularak oynanır.
// Uzun koşuları parçalara bölün (her koşu ~1-2 dakika).
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const mode = process.argv[2] || '1400x876';
const from = Number(process.argv[3] ?? 0), to = Number(process.argv[4] ?? 6);
const out = process.argv[5] || join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.glb': 'model/gltf-binary' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const [width, height] = (mode === '2d' ? '1280x560' : mode).split('x').map(Number);
const url = `http://127.0.0.1:${server.address().port}/index.html?seed=3&fast=1${mode === '2d' ? '&no3d=1' : ''}`;
// İşlerde gösterilecek öğretici yanlışlar: [düzenek, yer, akü, yön]
const WRONG = {
  T2: [['panel', 'cati', false], ['isitici', 'cinar', false]],
  T3: [['panel', 'bahce', false], ['panel', 'sacak', true]],
  T4: [['ocak', 'cati', false], ['ocak', 'asma', false]],
  T5: [['panel', 'cati', true]],
  T6: [],
  T7: [['panel', 'dam', true, 'guney']],
};
const browser = await chromium.launch({ args: ['--mute-audio', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const problems = [], errors = [], perf = [];
const t0 = Date.now();
try {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(url);
  await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded', null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  const st = () => page.evaluate(() => { const S = window.__GA__.state(); const e = S.queue[S.ti]; return { id: e.id, again: e.again, ti: S.ti, step: S.step, done: S.done, build: S.build, err: S.res?.err ?? null, ok: S.res?.ok ?? null }; });
  const tap = async (id) => { await page.locator(`[data-ga-action="${id}"]`).first().tap({ timeout: 25000 }); await page.waitForTimeout(150); };
  const check = async (at) => {
    const bad = await page.evaluate(() => {
      const out = [];
      const vis = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 0;
      for (const b of document.querySelectorAll('button, input')) {
        if (!vis(b) || b.disabled) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id || b.className;
        if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
        else { const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); if (!b.contains(top)) out.push(`örtülü ${id} <- ${top?.className || top?.id}`); }
      }
      const boxes = [...document.querySelectorAll('#card, #dock > *, #feedback, #timebox, #marks > *, .plate, #progress, .tools')].filter(vis).map((e) => [e.id || e.className, e.getBoundingClientRect(), e]);
      for (let i = 0; i < boxes.length; i++) {
        const [n, a] = boxes[i];
        if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push(`taşan ${n}`);
        for (let j = i + 1; j < boxes.length; j++) {
          const [m, b] = boxes[j];
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 4 && y > 4) out.push(`çakışma ${n} / ${m} ${Math.round(x)}x${Math.round(y)}`);
        }
      }
      for (const e of document.querySelectorAll('#card, .pick, .result, .stamp, .hello, #feedback')) if (vis(e) && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 3)) out.push(`içten taşıyor ${e.id || e.className}`);
      return out;
    });
    for (const b of bad) problems.push(`${at}: ${b}`);
  };
  const shot = async (name) => { await page.waitForTimeout(700); await check(name); await page.screenshot({ path: join(out, `${mode}-${name}.png`), timeout: 90000 }); const i = await page.evaluate(() => window.__view?.info()); if (i && /kurulum|dogru|dort/.test(name)) perf.push([name, i.calls, i.triangles, i.textures, i.frameMs]); };
  const dayDone = () => page.waitForFunction(() => document.body.dataset.mode !== 'day', null, { timeout: 20000 });
  // Önceki işleri kural motoruyla geç.
  if (from > 0) await page.evaluate((from) => { const R = window.GAME_RULES; let n = 0; while (window.__GA__.state().ti < from && n++ < 200) { const s = window.__GA__.state(); window.__GA__.step([...R.goodActions(s)][0]); } }, from);
  else { await shot('00-giris'); await tap('start'); await shot('01-izle'); await tap('run'); await dayDone(); await shot('02-dort-duzenek'); await tap('next'); }
  let s = await st();
  const setBuild = async (w) => {
    const [dev, spot, aku, dr] = w;
    if (s.build.dev !== dev) await tap(`dev-${dev}`);
    await tap(`spot-${spot}`);
    if ((await st()).build.aku !== !!aku) await tap('aku');
    if (dr) for (let i = 0; i < 3 && (await st()).build.dir !== dr; i++) await tap('turn');
    s = await st();
  };
  while (!s.done && s.ti <= to) {
    const id = `${s.ti}-${s.id}${s.again ? 'r' + s.again : ''}`;
    if (s.step === 'verdict') { await shot(`${id}-fikir`); await tap('idea-no'); s = await st(); }
    await shot(`${id}-kurulum`);
    let n = 0;
    for (const w of s.again ? [] : WRONG[s.id] || []) {
      await setBuild(w);
      await tap('run'); await dayDone(); s = await st();
      await shot(`${id}-yanlis${++n}-${s.err}`);
      await tap('fix'); s = await st();
    }
    const sol = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(); return R.solutions(R.job(S))[0]; });
    await setBuild([sol.dev, sol.spot, sol.aku, sol.dir]);
    if (!n) { await shot(`${id}-secili`); }
    await tap('run'); await dayDone(); s = await st();
    if (!s.ok) problems.push(`${id}: doğru kurulum başarısız ${s.err}`);
    await shot(`${id}-dogru`);
    if (s.id === 'T2' || s.id === 'T3') { // gün batımı karesi
      const night = await page.evaluate(() => window.__GA__.state().res && (window.__view.time(17.3), true));
      if (night) { await shot(`${id}-gunbatimi`); await page.evaluate(() => window.__view.time(19.8)); }
    }
    if ((await page.locator('[data-ga-action="ask"]').count())) {
      await tap('ask'); await shot(`${id}-gerekce`);
      const good = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(); return R.WHY[S.queue[S.ti].id]; });
      await tap(`why-${good[1]}`); await shot(`${id}-gerekce-yanlis`);
      await tap(`why-${good[0]}`); await shot(`${id}-gerekce-dogru`);
    }
    await tap('next'); s = await st();
  }
  if (s.done) await shot('99-bitis');
} catch (e) {
  problems.push(String(e.stack || e).slice(0, 600));
} finally {
  await browser.close(); server.close();
}
console.log(JSON.stringify({ mode, from, to, sn: Math.round((Date.now() - t0) / 1000), problems: [...new Set(problems)], errors: [...new Set(errors)], perf }));
