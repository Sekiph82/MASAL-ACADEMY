// Parmakla yol çizme denemesi: hiçbir numaraya dokunmadan, sürükleyerek uçulur; hattın yol olarak geçtiği ölçülür.
// node tools/road-smoke.mjs <klasör> <g> <y> [bölüm sırası] [görev sayısı]   (5 = yol, 13 = kervan)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { chromium } from '@playwright/test';
const [out = 'qa/road', w = 1400, h = 876, a = '5,13', count = '2'] = process.argv.slice(2), root = path.join(import.meta.dirname, '..');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root) || !fs.existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); }).listen(0);
await new Promise((r) => srv.once('listening', r)); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const errors = [], problems = [];
try {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, hasTouch: true });
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text())); p.on('pageerror', (e) => errors.push(e.message));
  await p.goto(`http://localhost:${srv.address().port}/game/index.html?seed=1`); await p.waitForFunction(() => document.documentElement.dataset.view, null, { timeout: 90000 });
  const jump = (li) => p.evaluate((i) => { const G = __GA__, s = G.snapshot(); s.unlocked = i; s.done = false; GAME_RULES.jumpTo(s, i); s.events = []; G.restore(s); }, li);
  const press = (id) => p.locator(`[data-ga-action="${id}"]`).first().click();
  const shot = (n) => p.screenshot({ path: path.join(out, `${w}x${h}-${n}.png`) });
  const cx = +w / 2, cy = +h * 0.45;
  // Alaz'ı bir yere parmakla sürer; yaklaşınca parmağı kaldırır.
  async function drive(place, mid) {
    const state = () => p.evaluate((pl) => { const v = __VIEW3D__.state(), S = __GA__.state(), [x, z] = GAME_LAND.at(S.w, pl), want = Math.atan2(v.x - x, v.z - z); return { d: Math.hypot(x - v.x, z - v.z), turn: Math.atan2(Math.sin(want - v.yaw), Math.cos(want - v.yaw)), n: S.ans.track?.length || 0 }; }, place);
    let v = await state(), t0 = Date.now(), seen = 0; await p.mouse.move(cx, cy); await p.mouse.down();
    while (v.d > 30 && Date.now() - t0 < 60000) { await p.mouse.move(cx + Math.max(-130, Math.min(130, -v.turn * 170 || 15)), cy - 15); await p.waitForTimeout(90); v = await state(); if (mid && !seen && Date.now() - t0 > 3000) { seen = 1; await shot(mid); } }
    await p.mouse.up(); await p.waitForTimeout(900); return v;
  }
  for (const n of a.split(',').map(Number)) {
    await jump(n - 1); await p.waitForTimeout(800); await shot(`L${n}-0-giris`); await press('start');
    for (let k = 0; k < +count; k++) {
      await p.waitForTimeout(2200); await shot(`L${n}-${k}-1-basla`);
      // çözüm durakları: kuralın tanığı kopya bir durumda oynatılır
      const plan = await p.evaluate(() => { const R = GAME_RULES, S = __GA__.snapshot(), q = R.cur(S), stops = []; let i = 0; while (S.step === 'fly' && i++ < 40) { const id = [...R.goodActions(S)][0]; if (id.startsWith('fly-')) stops.push(S.sites[Number(id.slice(4)) - 1]); if (id === 'load') stops.push('load'); R.apply(S, { id }); } return { id: q.id, job: q.job, ends: q.ends, stops }; });
      // önce düz gidiş: kusur görünmeli (yalnız ilk görevde denenir)
      if (plan.job === 'kervan') { await drive(plan.ends[0]); await press('load'); await p.waitForTimeout(700); await shot(`L${n}-${k}-2-yuk`); }
      if (k === 0) {
        await drive(plan.ends[1], `L${n}-${k}-3-duz-ucus`); await p.waitForTimeout(900);
        if (await p.locator('[data-ga-action="check"]').count()) { await press('check'); await p.waitForTimeout(5000); await shot(`L${n}-${k}-4-duz-sonuc`); const e = await p.evaluate(() => __GA__.state().err); console.log('L' + n, plan.id, 'düz gidiş sonucu', e); if (!e) problems.push(`L${n} ${plan.id} düz hat geçti`); await press('next'); await p.waitForTimeout(2500); }
        else problems.push(`L${n} ${plan.id} düz gidişte teslim düğmesi çıkmadı`);
      }
      const now = await p.evaluate(() => { const R = GAME_RULES, S = __GA__.snapshot(), q = R.cur(S), stops = []; let i = 0; while (S.step === 'fly' && i++ < 40) { const id = [...R.goodActions(S)][0]; if (id.startsWith('fly-')) stops.push(S.sites[Number(id.slice(4)) - 1]); R.apply(S, { id }); } return { id: q.id, job: q.job, ends: q.ends, stops }; });
      let stops = now.stops;
      if (now.job === 'kervan') { if (await p.evaluate(() => !__GA__.state().ans.load)) { await drive(now.ends[0]); await press('load'); await p.waitForTimeout(700); } stops = stops.filter((s, i) => !(i === 0 && s === now.ends[0])); }
      for (const [i, s] of stops.entries()) await drive(s, i === 0 ? `L${n}-${k}-5-dolan` : null);
      const st = await p.evaluate(() => { const S = __GA__.state(); return { check: !!document.querySelector('[data-ga-action="check"]'), pts: S.ans.track.length, flaw: GAME_RULES.flaw(S.w, S.ans.track)?.code || null, tip: document.getElementById('tip').innerText }; });
      await shot(`L${n}-${k}-6-teslimden-once`);
      if (st.check) { await press('check'); await p.waitForTimeout(6000); await shot(`L${n}-${k}-7-sonuc`); }
      const err = await p.evaluate(() => __GA__.state().err);
      console.log('L' + n, now.id, 'parmakla çizilen nokta', st.pts, 'kusur', st.flaw, 'düğme', st.check, 'sonuç', st.check ? err || 'doğru' : '-');
      if (!st.check || err) problems.push(`L${n} ${now.id} parmakla yol ${st.flaw || err || 'düğme yok'}`);
      if (st.check) await press('next'); else break;
    }
  }
} catch (e) { problems.push('durdu: ' + String(e.message).slice(0, 500)); } finally { await b.close(); srv.close(); }
console.log('sorun', problems.length); console.log([...new Set(problems)].join('\n')); console.log('hata', errors.length, errors.slice(0, 8).join('\n'));
