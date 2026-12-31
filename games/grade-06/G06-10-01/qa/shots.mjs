// Gerçek dokunuşla bölümü baştan sona oynar, kare alır, düzeni ve kaydı denetler.
// node qa/shots.mjs [1400x876|1280x560] [tohum]   (tarayıcı: sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game'), out = join(import.meta.dirname, 'shots');
mkdirSync(out, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.ogg': 'audio/ogg' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const size = process.argv[2] || '1400x876', seed = Number(process.argv[3]) || 3;
const [width, height] = size.split('x').map(Number);
const url = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const problems = [], errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  let page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(`${url}?seed=${seed}`);
  await page.waitForFunction(() => window.__ready && document.fonts.status === 'loaded', null, { timeout: 60000 });
  const S = () => page.evaluate(() => window.__GA__.state());
  const shot = async (name, wait = 1500) => {
    await page.waitForTimeout(wait);
    await page.screenshot({ path: join(out, `${size}-${name}.png`) });
    const bad = await page.evaluate(() => {
      const out = [], bs = [...document.querySelectorAll('button')].filter((b) => b.offsetWidth && getComputedStyle(b).visibility !== 'hidden');
      const card = !document.getElementById('card').hidden;
      for (const b of bs) {
        if (card && !b.closest('#card, #bar, #deck')) continue;
        const r = b.getBoundingClientRect(), id = b.dataset.gaAction || b.id;
        if (r.width < 47.5 || r.height < 47.5) out.push(`küçük ${id} ${Math.round(r.width)}x${Math.round(r.height)}`);
        if (r.left < -0.5 || r.top < -0.5 || r.right > innerWidth + 0.5 || r.bottom > innerHeight + 0.5) out.push(`ekran dışı ${id}`);
        else if (!b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))) out.push(`örtülü ${id}`);
      }
      for (const id of ['bar']) { const e = document.getElementById(id); if (e.scrollHeight > e.clientHeight + 1) out.push(`${id} taşıyor`); }
      const sheet = document.querySelector('#card .sheet');
      if (sheet && sheet.scrollHeight > sheet.clientHeight + 1) out.push(`kart taşıyor ${sheet.scrollHeight - sheet.clientHeight}`);
      const st = document.getElementById('world').getBoundingClientRect();
      if (st.height < innerHeight * 0.8) out.push(`sahne küçük ${Math.round(st.height)}`);
      const rs = [...document.querySelectorAll('#spots button, #menu button, #ctrl button, #feedback, #caption')].filter((e) => e.offsetWidth && getComputedStyle(e).visibility !== 'hidden').map((e) => [e.dataset.gaAction || e.id, e.getBoundingClientRect()]);
      for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const [a, p] = rs[i], [b, q] = rs[j]; if (p.left < q.right - 2 && p.right > q.left + 2 && p.top < q.bottom - 2 && p.bottom > q.top + 2) out.push(`üst üste ${a}/${b}`); }
      return out;
    });
    if (bad.length) problems.push(`${name}: ${bad.join(', ')}`);
  };
  const tap = async (id) => { await page.locator(`[data-ga-action="${id}"]`).first().click({ timeout: 8000 }); };
  const good = () => page.evaluate(() => [...window.GAME_RULES.goodActions(window.__GA__.state())][0]);
  const seen = new Set(), probed = new Set();
  const once = async (name, wait) => { if (!seen.has(name)) { seen.add(name); await shot(name, wait); } };

  await once('00-intro');
  let wrongT1 = false, wrongT3 = false, wrongT4 = false;
  for (let i = 0; i < 1200; i++) {
    const s = await S();
    if (s.done) break;
    const task = `T${s.ti + 1}`;
    let id = await good();
    if (s.step === 'gen') {
      const k = `${task}-${s.si}`, q = s.sc.steps[s.si], n = String(s.ti + 1).padStart(2, '0');
      if (!seen.has(`t${n}-${s.si}a`)) await once(`t${n}-${s.si}a`, 2200);
      if (q.type === 'menu' && s.focus) await once(`t${n}-${s.si}b-secenek`, 1200);
      if (['pair', 'sort'].includes(q.type) && s.held) await once(`t${n}-${s.si}b-elde`, 700);
      if (q.type === 'clip' && s.moment === q.from) await once(`t${n}-${s.si}b-an`, 1800);
      if (!probed.has(k)) {
        if (q.type === 'dial' && !s.typed) { probed.add(k); await tap('key-2'); await tap('call'); await once(`t${n}-${s.si}c-yanlis`, 1000); continue; }
        const wrong = await page.evaluate(() => { const st = window.__GA__.state(), g = window.GAME_RULES.goodActions(st); const step = st.sc.steps[st.si]; return window.__GA__.legalActions().map((a) => a.id).find((a) => (/^opt-|^(ok|stop)step$|^mv-/.test(a) || (step.type !== 'menu' && step.type !== 'mark' && step.type !== 'clip' && /^pick-/.test(a) && (!['pair', 'sort'].includes(step.type) || st.held) && !step.sources?.includes(a.slice(5)) && !(step.look && !st.seen.includes(a.slice(5)))) || (step.type === 'clip' && a === 'whistle' && st.moment === 0)) && !g.has(a)); });
        if (wrong) { probed.add(k); await tap(wrong); await once(`t${n}-${s.si}c-yanlis`, 1000); continue; }
      }
      if (q.type === 'clip' && id === 'tick') { if (await page.locator('#play.on').count()) await page.locator('#play').click(); await tap('tick'); await page.waitForTimeout(150); continue; }
      await tap(id);
      await page.waitForTimeout(160);
      continue;
    }
    if (task === 'T1' && s.step === 'walk') await once('01-saha', 2500);
    if (task === 'T1' && s.step === 'judge') {
      await once('02-esya', 2200);
      if (!wrongT1) { wrongT1 = true; await tap(id === 'do-keep' ? 'do-move' : 'do-keep'); await once('03-yanlis', 1200); continue; }
    }
    if (s.step === 'kickoff') await once('04-saha-hazir', 2500);
    if (task === 'T2' && s.step === 'clip') {
      if (s.moment === 0) await once(`05-top-basla-${s.ci}`, 1800);
      if (s.moment === s.sc.clips[s.ci].enter) await once(`06-top-giriyor-${s.ci}`, 900);
    }
    if (task === 'T3' && s.step === 'result') {
      const kind = s.sc.clips[s.ci].foul ? 'faul' : 'temiz';
      if (!seen.has(`19-yakin-${kind}`)) { for (let k = 0; k < 4; k++) await shot(`19-yakin-${kind}-${k}`, 800); seen.add(`19-yakin-${kind}`); }
    }
    if (s.step === 'result') await once(s.ti < 4 ? `${task}-${s.ci}-sonuc` : `t${String(s.ti + 1).padStart(2, '0')}-z-sonuc`, 1800);
    if (s.step === 'spot') await once(`07-nokta-${s.ci}`, 2200);
    if (task === 'T3' && s.step === 'clip') {
      const clip = s.sc.clips[s.ci];
      if (s.ci === 0 && !wrongT3 && s.moment === 0) {
        // kapalı ve uzak noktadan bak
        const view = (kind) => Object.keys(clip.views).find((v) => clip.views[v] === kind);
        await tap('move'); await tap(`view-${view('far')}`);
        if (await page.locator('#play.on').count()) await page.locator('#play').click();
        for (let k = (await S()).moment; k < 9; k++) await tap('tick');
        await once('08-uzak-gorus', 1500);
        await tap('move'); await tap(`view-${view('blocked')}`);
        if (await page.locator('#play.on').count()) await page.locator('#play').click();
        for (let k = (await S()).moment; k < 9; k++) await tap('tick');
        await once('08-kapali-gorus', 1500);
        await tap('whistle'); await tap('sig-kirmizi'); await once('09-goremedin', 1200);
        wrongT3 = true; continue;
      }
      // görünüm seçilince kendiliğinden oynar: kare kare ilerlemek için durdur
      if (await page.locator('#play.on').count()) await page.locator('#play').click();
      if (s.moment === clip.contact) await once(`10-an6-${clip.foul ? 'faul' : 'temiz'}`, 3500);
      if (s.moment === clip.contact + 1) await once(`10-temas-${clip.foul ? 'faul' : 'temiz'}`, 2500);
    }
    if (s.step === 'signal') await once('11-isaret', 1400);
    if (task === 'T4') {
      if (s.aid.length === 0 && !s.focus) await once('12-dustu', 2600);
      if (s.aid.length === 0 && s.focus === 'ref') {
        await once('12-duduk-secenek', 1400);
        if (!wrongT4) { wrongT4 = true; await tap(await page.evaluate(() => window.__GA__.legalActions().map((a) => a.id).find((a) => a.startsWith('aid-') && a !== 'aid-whistle'))); await once('13-kaldirma-yanlis', 500); continue; }
      }
      if (s.focus === 'bag' && s.aid.includes('ask')) await once('14-canta', 2000);
      if (s.aid.length === 4 && !s.focus) await once('14-alan', 2600);
      if (s.aid.length === 7 && !s.focus) await once('16-bakim', 1800);
    }
    if (s.step === 'clip' && id === 'tick' && task === 'T2') { await tap('tick'); await page.waitForTimeout(120); continue; }
    await tap(id);
    await page.waitForTimeout(140);
  }
  await shot('17-rapor', 2000);
  const end = await S();
  if (!end.done) problems.push('bölüm bitmedi');
  console.log('perf', JSON.stringify(await page.evaluate(() => window.__perf())));

  // Kayıt: yarıda yeniden yükle, aynı yerden sürmeli (tohumsuz adres).
  const ctx2 = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true, locale: 'tr-TR' });
  await page.close();
  page = await ctx2.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  await tap('start'); await tap(await good()); await tap(await good()); await tap(await good());
  const before = await S();
  await page.reload();
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  const after = await S();
  const same = JSON.stringify([before.step, before.resolved, before.sel, before.sc, before.seed]) === JSON.stringify([after.step, after.resolved, after.sel, after.sc, after.seed]);
  if (!same) problems.push(`kayıt geri gelmedi ${before.step}/${after.step}`);
  await shot('18-kayittan', 1500);
  // Bozuk kayıt oyunu çökertmemeli.
  const ctx3 = await browser.newContext({ viewport: { width, height } });
  await ctx3.addInitScript(() => localStorage.setItem('masal:G06-10-01', '{"v":9'));
  page = await ctx3.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 });
  if ((await S()).step !== 'intro') problems.push('bozuk kayıtta baştan başlamadı');
} catch (e) {
  problems.push(`koşu durdu: ${e.message.split('\n').slice(0, 4).join(' | ')}`);
} finally {
  await browser.close(); server.close();
}
console.log(problems.length ? problems.join('\n') : 'düzen ve kayıt: sorun yok');
console.log(errors.length ? `HATA\n${[...new Set(errors)].join('\n')}` : 'sayfa hatası yok');
process.exit(problems.length || errors.length ? 1 : 0);
