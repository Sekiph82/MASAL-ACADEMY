// 5.–12. bölümlerin tarayıcı denemesi: gerçek düğmelere basar; her durumda eylemlerin ekranda, ≥48 px ve örtülmemiş olduğunu denetler.
// node tools/jobs-smoke.mjs <çıktı klasörü> <genişlik> <yükseklik> [ilk bölüm] [son bölüm]   ·   ayrıca: <klasör> <g> <y> leak
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out = 'qa/jobs', w = 1400, h = 876, a = '5', z = '12'] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [], problems = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1${a === 'leak' ? '' : '&fast=1'}`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  const jump = (li) => p.evaluate((i) => { const G = __GA__, s = G.snapshot(); s.unlocked = i; s.done = false; GAME_RULES.jumpTo(s, i); s.events = []; G.restore(s); }, li);
  const good = () => p.evaluate(() => [...GAME_RULES.goodActions(__GA__.state())][0]);
  const tap = (id) => p.evaluate((x) => { if (x.startsWith('draw-')) return void __GA__.step(x); // düz parça: ekranda düğmesi yoktur (parmakla çizim draw-smoke ve rates ile sınanır)
    const e = document.querySelector(`[data-ga-action="${x}"]`); if (!e) { const S = __GA__.state(); throw new Error('yok ' + x + ' ' + JSON.stringify([S.li, S.qi, S.step, S.demo, S.at, S.there, document.getElementById('card').innerText.slice(0, 80)])); } e.click(); }, id);
  const check = (tag) => p.evaluate((tag) => { const out = []; for (const a of __GA__.legalActions()) { if (a.idle) continue; const el = document.querySelector(`[data-ga-action="${a.id}"]`); if (!el) { out.push(`${tag} ${a.id}: düğme yok`); continue; } el.scrollIntoView({ block: 'nearest' }); const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (Math.min(r.width, r.height) < 47.5) out.push(`${tag} ${a.id}: küçük ${r.width | 0}x${r.height | 0}`); if (document.elementFromPoint(x, y)?.closest('[data-ga-action]') !== el) out.push(`${tag} ${a.id}: örtülü (${x | 0},${y | 0}) ${document.elementFromPoint(x, y)?.outerHTML.slice(0, 80)}`); } const t = document.getElementById('tray'); if (!t.hidden && t.scrollHeight > t.clientHeight + 4) out.push(`${tag} tepsi taşıyor ${t.scrollHeight}>${t.clientHeight}`); const rq = document.getElementById('request'); if (!t.hidden && !rq.hidden && t.firstElementChild && t.firstElementChild.getBoundingClientRect().top < rq.getBoundingClientRect().bottom - 2 && t.firstElementChild.getBoundingClientRect().left < rq.getBoundingClientRect().right) out.push(`${tag} tepsi istek kartına biniyor`); return out; }, tag);
  const shot = async (n) => { await p.waitForTimeout(n.includes('dogru') || n.includes('yanlis') ? 6000 : 1100); await p.screenshot({ path: path.join(out, `${w}x${h}-${n}.png`) }); };
  if (a === 'leak') {
    const mem = () => p.evaluate(() => ({ ...__VIEW3D__.debug.renderer.info.memory, programs: __VIEW3D__.debug.renderer.info.programs.length }));
    // her turda bölüm 5..12 baştan sona oynanır; dünya ve yapılar değişir
    for (let k = 0; k <= 10; k++) { await jump(4 + (k % 9)); await tap('start'); for (let n = 0; n < 80; n++) { const s = await p.evaluate(() => ({ li: __GA__.state().li, qi: __GA__.state().qi })); if (s.li !== 4 + (k % 9) || s.qi >= 3) break; await p.evaluate(() => __GA__.step([...GAME_RULES.goodActions(__GA__.state())][0])); if ((await p.evaluate(() => __GA__.state().step)) === 'landed') await p.waitForTimeout(350); }
      await p.waitForTimeout(1500); console.log('tur', k, 'bölüm', 5 + (k % 9), JSON.stringify(await mem())); }
  } else {
    for (let n = +a; n <= +z; n++) {
      await jump(n - 1); await shot(`L${n}-0-giris`); problems.push(...await check(`L${n} giriş`)); 
      if (n >= 5) { await tap('demo'); let d = 0; while (d++ < 60 && (await p.evaluate(() => !!__GA__.state().demo))) { const g = await good(); if (g === 'arrive') { await p.waitForFunction(() => GAME_RULES.arrived(__GA__.state()), null, { timeout: 30000 }); continue; } if (d === 3 || (await p.evaluate(() => __GA__.state().step)) === 'landed') { await shot(`L${n}-0-ornek-${d}`); problems.push(...await check(`L${n} örnek`)); } await tap(g); } }
      await tap('start');
      let qi = -1, k = 0;
      while (k++ < 200) {
        const s = await p.evaluate(() => { const S = __GA__.state(); return { li: S.li, qi: S.qi, step: S.step, at: S.at, held: S.held }; });
        if (s.li !== n - 1 || (await p.evaluate(() => __GA__.status())) !== 'playing') break;
        if (s.qi !== qi && s.step === 'fly') { qi = s.qi; problems.push(...await check(`L${n}.${qi} başlangıç`)); if (qi === 0) await shot(`L${n}-1-gorev`); 
          if (qi === 1) { await tap('check').catch(() => {}); if ((await p.evaluate(() => __GA__.state().step)) === 'landed') { await shot(`L${n}-2-yanlis`); problems.push(...await check(`L${n} yanlış`)); await tap('next'); } } }
        const g = await good(); if (g === 'arrive') { await p.waitForFunction(() => GAME_RULES.arrived(__GA__.state()), null, { timeout: 30000 }); continue; } if (g === 'check') { problems.push(...await check(`L${n}.${qi} denetim`)); if (qi === 0) await shot(`L${n}-3-hazir`); }
        await tap(g);
        if ((await p.evaluate(() => __GA__.state().step)) === 'landed') { problems.push(...await check(`L${n}.${qi} sonuç`)); if (qi === 0 || qi === 3) await shot(`L${n}-4-dogru-${qi}`); }
      }
      console.log('bölüm', n, 'bitti', k);
    }
  }
} catch (e) { problems.push("durdu: " + String(e.message).slice(0, 500)); } finally { await b.close(); srv.close(); }
console.log('sorun', problems.length); console.log([...new Set(problems)].slice(0, 40).join('\n')); console.log('hata', errors.length, errors.slice(0, 8).join('\n'));
