// Gerçek dokunuşla oynar, ekran alır ve düzeni ölçer.
// bash sira.sh browser node games/grade-06/G06-02-20/qa/play.mjs <1400x876|1280x560|2d> [ilk-iş] [son-iş] [çıkış-klasörü]
// ilk-iş / son-iş: iş kimliği (T1–T8, O1–O12, P1–P4, G1–G10, Q1–Q3). Önceki işler kural motoruyla hızlı geçilir; seçilenler dokunularak oynanır.
// Uzun koşuları parçalara bölün (her koşu ~1-2 dakika).
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const mode = process.argv[2] || '1400x876';
const from = process.argv[3] || 'T1', to = process.argv[4] || 'T8', seed = Number(process.argv[6] ?? 3);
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
const url = `http://127.0.0.1:${server.address().port}/index.html?seed=${seed}&fast=1${mode === '2d' ? '&no3d=1' : ''}`;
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
  const st = () => page.evaluate(() => { const S = window.__GA__.state(); const e = S.queue[S.ti]; return { id: e.id, lv: S.lv, again: e.again, ti: S.ti, step: S.step, done: S.done, build: S.build, err: S.res?.err ?? null, ok: S.res?.ok ?? null }; });
  const log = (what, from) => { const sn = (Date.now() - from) / 1000; process.stderr.write(`${Math.round((Date.now() - t0) / 1000)} ${what} ${sn.toFixed(1)}\n`); };
  const tap = async (id) => { const at = Date.now(); await page.locator(`[data-ga-action="${id}"]`).first().tap({ timeout: 40000 }); await page.waitForTimeout(150); log(`tap ${id}`, at); };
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
      const boxes = [...document.querySelectorAll('#card, #dock > *, .slot, .jobcard, .toolbtn, #feedback, #timebox, #marks > *, .plate, #progress, .tools')].filter(vis).map((e) => [e.id || e.className, e.getBoundingClientRect(), e]);
      for (let i = 0; i < boxes.length; i++) {
        const [n, a] = boxes[i];
        if (a.left < -1 || a.top < -1 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) out.push(`taşan ${n}`);
        for (let j = i + 1; j < boxes.length; j++) {
          const [m, b] = boxes[j];
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 4 && y > 4 && !boxes[i][2].contains(boxes[j][2]) && !boxes[j][2].contains(boxes[i][2])) out.push(`çakışma ${n} / ${m} ${Math.round(x)}x${Math.round(y)}`);
        }
      }
      for (const e of document.querySelectorAll('#card, .pick, .result, .stamp, .hello, #feedback, .why')) if (vis(e) && (e.scrollHeight > e.clientHeight + 3 || e.scrollWidth > e.clientWidth + 3)) out.push(`içten taşıyor ${e.id || e.className}`);
      return out;
    });
    for (const b of bad) problems.push(`${at}: ${b}`);
  };
  const shot = async (name) => { const at = Date.now(); await page.waitForTimeout(700); await check(name); await page.screenshot({ path: join(out, `${mode}-${name}.png`), timeout: 90000 }); log(`shot ${name}`, at); const i = await page.evaluate(() => window.__view?.info()); if (i && /kurulum|dogru|dort|sonuc/.test(name)) perf.push([name, i.calls, i.triangles, i.textures, i.frameMs]); };
  const dayDone = () => page.waitForFunction(() => document.body.dataset.mode !== 'day', null, { timeout: 20000 });
  const num = (x) => Number(x.id.slice(1));
  // Ekrandaki gölge resmi, kuralın aynı soruya verdiği yanıtla karşılaştırılır (10, 12, 14).
  const shadeCheck = async (at) => {
    for (const hour of [10, 12, 14]) {
      const bad = await page.evaluate((hour) => {
        const el = document.getElementById('slider'); el.value = String(hour); el.dispatchEvent(new Event('input', { bubbles: true }));
        const R = window.GAME_RULES, q = R.job(window.__GA__.state());
        return q.spots.filter((p) => !p.roof && window.__view.shadeAt(p.p[0], p.p[2]) === R.lit(q, p, hour)).map((p) => `${p.id}@${hour}`);
      }, hour);
      for (const b of bad) problems.push(`${at}: gölge resmi kuralla uyuşmuyor ${b}`);
      if (hour !== 10) await shot(`${at}-saat${hour}`);
    }
    await page.evaluate(() => { const el = document.getElementById('slider'); el.value = '10'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  };
  if (from !== 'T1') await page.evaluate((from) => { const R = window.GAME_RULES; let n = 0; const there = () => { const s = window.__GA__.state(); return s.queue[s.ti].id === from && s.step !== 'levelend'; }; while (!there() && n++ < 900) window.__GA__.step([...R.goodActions(window.__GA__.state())][0]); }, from);
  else { await shot('00-giris'); await tap('start'); await shot('01-izle'); await tap('run'); await dayDone(); await shot('02-dort-duzenek'); await tap('next'); }
  let s = await st();
  const setBuild = async (w) => {
    const [dev, spot, aku, dr] = w;
    s = await st();
    if (s.build.dev !== dev) await tap(`dev-${dev}`);
    await tap(`spot-${spot}`);
    if ((await st()).build.aku !== !!aku) await tap('aku');
    if (dr) for (let i = 0; i < 3 && (await st()).build.dir !== dr; i++) await tap('turn');
    s = await st();
  };
  const run = async () => { await tap('run'); await dayDone(); s = await st(); };
  const goodStep = () => page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
  const jobNow = () => page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), q = R.job(S); return { kind: q.kind || 'build', faults: q.faults || [], cards: q.day?.cards || [] }; });
  const order = await page.evaluate(() => window.GAME_RULES.JOBS.map((j) => j.id));
  const idea = () => page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(), k = R.job(S).idea; return { k, ...R.IDEAS[k], all: R.VERDICTS }; });
  while (!s.done && order.indexOf(s.id) <= order.indexOf(to)) {
    const id = `${s.id}${s.again ? 'r' + s.again : ''}`;
    if (s.step === 'levelend') { await shot(`bolum${s.lv + 1}-bitti`); await tap('next'); s = await st(); continue; }
    if (s.step === 'intro') { await shot(`bolum${s.lv + 1}-giris`); await tap('start'); s = await st(); continue; }
    if (s.step === 'rest') { await shot(`${id}-mola`); await tap('next'); s = await st(); continue; }
    const job = await jobNow();
    if (job.kind === 'repair') {
      if (s.step === 'look') {
        await shot(`${id}-once`); await tap('run'); await dayDone(); await shot(`${id}-ariza`); await tap('next'); s = await st(); continue;
      }
      if (s.step === 'diagnose') {
        if (!s.again) {
          const bad = await page.evaluate(() => { const R = window.GAME_RULES, q = R.job(window.__GA__.state()); return R.FAULTS.find((f) => !q.faults.includes(f)); });
          await shot(`${id}-tani`); await tap(`cause-${bad}`); await shot(`${id}-tani-yanlis`);
        }
        while ((await st()).step === 'diagnose') await tap(await goodStep());
        await shot(`${id}-alet`); s = await st(); continue;
      }
      if (s.step === 'build') {
        if (!s.again) {
          const wrong = await page.evaluate(() => { const R = window.GAME_RULES, q = R.job(window.__GA__.state()); return Object.values(R.TOOLS).find((t) => !R.neededTools(q).includes(t) && !['tasi', 'degis'].includes(t)); });
          await tap(`tool-${wrong}`); await run(); if (s.ok) problems.push(`${id}: gereksiz parça işi onardı`);
          await shot(`${id}-yanlis-${s.err}`); await tap('fix'); await tap(`tool-${wrong}`).catch(() => {});
          if (await page.evaluate((w) => window.__GA__.state().fix.tools.includes(w), wrong) ) await tap(`tool-${wrong}`);
        }
        for (let n = 0; n < 8; n++) { const a = await goodStep(); if (a === 'run') break; await tap(a); }
        await shot(`${id}-duzeltme`); await run(); if (!s.ok) problems.push(`${id}: doğru onarım başarısız ${s.err}`);
        await shot(`${id}-dogru`); await tap('next'); s = await st(); continue;
      }
    }
    if (job.kind === 'day') {
      if (!s.again) {
        await shot(`${id}-plan`);
        for (const c of job.cards) { await tap(`card-${c}`); await tap('slot-ikindi'); }
        await run(); await shot(`${id}-yanlis-${s.err}`); if (s.ok) problems.push(`${id}: hepsi ikindi geçti`); else await tap('fix');
      }
      for (let n = 0; n < 12; n++) { const a = await goodStep(); if (a === 'run') break; await tap(a); }
      await shot(`${id}-dolu`); await run(); if (!s.ok) problems.push(`${id}: doğru plan başarısız ${s.err}`);
      await shot(`${id}-dogru`); await tap('next'); s = await st(); continue;
    }
    if (s.step === 'verdict') {
      const k = await idea();
      await shot(`${id}-fikir-${k.k}`);
      if (!s.again) { await tap(`idea-${k.all.find((v) => v !== k.verdict)}`); await shot(`${id}-karar-yanlis`); }
      await tap(`idea-${k.verdict}`); await shot(`${id}-neden`);
      await tap(`why-${k.why[0]}`); await shot(`${id}-yarar`);
      await tap(`why-${k.more[0]}`); await shot(`${id}-sonuc`);
      await tap('next'); s = await st(); continue;
    }
    await shot(`${id}-kurulum`);
    if (s.again < 2) await shadeCheck(id);
    const plan = await page.evaluate(() => {
      const R = window.GAME_RULES, q = R.job(window.__GA__.state()), sol = R.solutions(q)[0];
      const device = R.DEVICES.find((d) => d !== sol.dev);
      const places = q.spots.filter((p) => p.id !== sol.spot).map((p) => [sol.dev, p.id, sol.aku, q.turn ? sol.dir : null]);
      if (q.turn) places.unshift([sol.dev, sol.spot, sol.aku, R.DIRS.find((d) => d !== sol.dir)]);
      return { sol: [sol.dev, sol.spot, sol.aku, q.turn ? sol.dir : null], device: [device, sol.spot, false], place: places[q.turn ? 0 : places.length - 1], waste: q.need === 'gece' ? null : [sol.dev, sol.spot, true] };
    });
    if (!s.again) {
      await setBuild(plan.device); await run();
      if (s.ok) problems.push(`${id}: yanlış sanılan düzenek geçti`);
      await shot(`${id}-yanlis1-${s.err}`);
      await tap('fix');
      await setBuild(plan.place); await run();
      if (s.ok) problems.push(`${id}: yanlış sanılan yer geçti ${plan.place}`);
      await shot(`${id}-yanlis2-${s.err}`);
      await tap('fix'); s = await st();
      if (s.again !== 1) problems.push(`${id}: yer yanlışında avlu yeniden dağıtılmadı`);
      continue;
    }
    if (s.again === 1 && plan.waste) {
      await setBuild(plan.waste); await run();
      await shot(`${id}-israf`);
      await tap('fix'); s = await st();
      if (s.build.aku) problems.push(`${id}: Aküsüz kur aküyü sökmedi`);
      await run();
      if (!s.ok) problems.push(`${id}: aküsüz yürütme başarısız ${s.err}`);
    } else { await setBuild(plan.sol); await run(); }
    if (!s.ok) problems.push(`${id}: doğru kurulum başarısız ${s.err}`);
    await shot(`${id}-dogru`);
    if (s.id === 'T2') { await page.evaluate(() => window.__view.time(17.3)); await shot(`${id}-gunbatimi`); await page.evaluate(() => window.__view.time(19.8)); }
    if ((await page.locator('[data-ga-action="ask"]').count())) {
      await tap('ask'); await shot(`${id}-gerekce`);
      const good = await page.evaluate(() => { const R = window.GAME_RULES, S = window.__GA__.state(); return R.WHY[S.queue[S.ti].id]; });
      if (!s.again) { await tap(`why-${good[1]}`); await shot(`${id}-gerekce-yanlis`); }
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
