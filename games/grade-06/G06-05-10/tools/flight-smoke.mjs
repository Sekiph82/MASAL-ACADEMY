// Parmakla uçuş denemesi (gerçek dokunuş sürükleme): bir yeri seçer, Alaz'ı oraya sürer, yolda denetim düğmesi olmadığını ve
// varışın uçarak sayıldığını ölçer; kolay uçuşta da varır. node tools/flight-smoke.mjs <klasör> <g> <y> [bölümler]  (yol işi 5. bölüm draw-smoke ile denenir: çizerken uçuş düğmeleri yoktur)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out = 'qa/flight', w = 1400, h = 876, a = '6,7,8'] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errors = [], problems = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  const jump = (li) => p.evaluate((i) => { const G = __GA__, s = G.snapshot(); s.unlocked = i; s.done = false; GAME_RULES.jumpTo(s, i); s.events = []; G.restore(s); }, li);
  const view = () => p.evaluate(() => { const v = __VIEW3D__.state(), S = __GA__.state(), at = S.at && GAME_LAND.at(S.w, S.at); return { ...v, arrived: GAME_RULES.arrived(S), at: S.at, d: at ? Math.hypot(at[0] - v.x, at[1] - v.z) : 0, turn: at ? Math.atan2(Math.sin(Math.atan2(v.x - at[0], v.z - at[1]) - v.yaw), Math.cos(Math.atan2(v.x - at[0], v.z - at[1]) - v.yaw)) : 0 }; });
  const pick = () => p.evaluate(() => { const S = __GA__.state(), v = __VIEW3D__.state(), q = GAME_RULES.cur(S); let best = null, d = 0; S.sites.forEach((s, i) => { const [x, z] = GAME_LAND.at(S.w, s), l = Math.hypot(x - v.x, z - v.z); if (!q.ends?.includes(s) && l > d && l > 60) { d = l; best = i + 1; } }); return best; });
  const press = (id) => p.locator(`[data-ga-action="${id}"]`).first().click();
  const cx = +w / 2, cy = +h * 0.45;
  for (const n of a.split(',').map(Number)) {
    await jump(n - 1); await p.locator('[data-ga-action="start"]').click(); await p.waitForTimeout(1800); await p.screenshot({ path: path.join(out, `${w}x${h}-L${n}-0-bekler.png`) });
    const i = await pick(); await press('fly-' + i); await p.waitForTimeout(400);
    let v = await view(), t0 = Date.now(), shot = 0, winds = new Set(), midCheck = 0;
    await p.mouse.move(cx, cy); await p.mouse.down();
    while (!v.arrived && Date.now() - t0 < 60000) {
      await p.mouse.move(cx + Math.max(-130, Math.min(130, -v.turn * 160 || 16)), cy - 16); await p.waitForTimeout(120); v = await view(); if (v.wind) winds.add(v.wind);
      if (!v.arrived && (await p.locator('[data-ga-action="check"],[data-ga-action="put"]').count())) midCheck++;
      if (!shot && Date.now() - t0 > 2500) { shot = 1; await p.screenshot({ path: path.join(out, `${w}x${h}-L${n}-1-ucus.png`) }); }
    }
    await p.mouse.up(); await p.waitForTimeout(1500); await p.screenshot({ path: path.join(out, `${w}x${h}-L${n}-2-vardi.png`) });
    console.log('bölüm', n, 'parmakla varış', v.arrived, ((Date.now() - t0) / 1000).toFixed(1) + ' sn', 'hava', [...winds].join(), 'yolda düğme', midCheck);
    if (!v.arrived || midCheck) problems.push(`L${n} parmakla uçuş`);
    // kolay uçuş: yalnız dokunarak varılır
    await p.locator('#pilot button[aria-pressed]').click(); const j = await pick(); await press('fly-' + j); t0 = Date.now(); v = await view();
    while (!v.arrived && Date.now() - t0 < 60000) { await p.waitForTimeout(300); v = await view(); }
    console.log('bölüm', n, 'kolay uçuş varış', v.arrived, ((Date.now() - t0) / 1000).toFixed(1) + ' sn'); if (!v.arrived) problems.push(`L${n} kolay uçuş`);
    await p.locator('#pilot button[aria-pressed]').click();
  }
} catch (e) { problems.push("durdu: " + String(e.message).slice(0, 500)); } finally { await b.close(); srv.close(); }
console.log('sorun', problems.length); console.log([...new Set(problems)].slice(0, 40).join('\n')); console.log('hata', errors.length, errors.slice(0, 8).join('\n'));
