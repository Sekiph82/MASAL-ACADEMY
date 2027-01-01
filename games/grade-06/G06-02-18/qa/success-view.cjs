// Sonuç görünümü denetimi (başsız tarayıcı, sessiz): her seviyede doğru kurulumdan sonra
// değişen nesne ekranda, üstü örtülmemiş ve "önce/sonra" pikselleri farklı mı?
// Kullanım: node games/grade-06/G06-02-18/qa/success-view.cjs [kareKlasörü] [seviye ...]
const { createServer } = require('node:http');
const { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } = require('node:fs');
const { join, extname, resolve, sep } = require('node:path');
const { chromium } = require('@playwright/test');

const dir = resolve(__dirname, '..', 'game');
const out = process.argv[2] ? resolve(process.argv[2]) : null;
const levels = process.argv.slice(3).length ? process.argv.slice(3).map(Number) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const VW = Number(process.env.VW) || 1400, VH = Number(process.env.VH) || 876;
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' };

(async () => {
  const server = createServer((req, res) => {
    const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(dir + sep) || !existsSync(p) || statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' }); res.end(readFileSync(p));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] });
  const page = await (await browser.newContext({ viewport: { width: VW, height: VH }, hasTouch: true })).newPage();
  const errors = [], rows = [];
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
  await page.waitForFunction(() => window.__TM && document.getElementById('loading').hidden, null, { timeout: 45000 });
  if (out) mkdirSync(out, { recursive: true });
  const run = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
  const save = async (name) => { if (out) writeFileSync(join(out, name + '.jpg'), await page.screenshot({ type: 'jpeg', quality: 75 })); };
  /** İki görüntünün verilen kutudaki farklı piksel oranı. */
  const diff = (a, b, box) => run(async ([a, b, box]) => {
    const read = async (src) => { const i = new Image(); i.src = 'data:image/png;base64,' + src; await i.decode(); const c = document.createElement('canvas'); c.width = box[2] - box[0]; c.height = box[3] - box[1]; const g = c.getContext('2d'); g.drawImage(i, -box[0], -box[1]); return g.getImageData(0, 0, c.width, c.height).data; };
    const x = await read(a), y = await read(b); let n = 0;
    for (let i = 0; i < x.length; i += 4) if (Math.abs(x[i] - y[i]) + Math.abs(x[i + 1] - y[i + 1]) + Math.abs(x[i + 2] - y[i + 2]) > 60) n++;
    return n / (x.length / 4);
  }, [a.toString('base64'), b.toString('base64'), box]);
  /** Hedefler ekranda mı, üstünde panel ya da düğme var mı. */
  const targets = () => run(() => __TM.view.targets().map((p) => ({ ...p, free: p.x > 0 && p.y > 0 && p.x < innerWidth && p.y < innerHeight && document.elementFromPoint(p.x, p.y)?.tagName === 'CANVAS' })));
  const boxOf = (p) => {
    const e = p.edge || [p.x - 90, p.y - 60, p.x + 90, p.y + 60];
    return [Math.max(0, Math.floor(e[0] - 12)), Math.max(0, Math.floor(e[1] - 12)), Math.min(VW, Math.ceil(e[2] + 12)), Math.min(VH, Math.ceil(e[3] + 12))];
  };
  const at = async (t, ms) => { await run((t) => __TM.view.set(t), t); await wait(ms); return page.screenshot(); };

  for (const n of levels) {
    await run((n) => { const K = __TM.K; __TM.view.freeze(false); K.api.reset(1); K.S.coached = true; K.S.done = Array(GAME_RULES.LEVELS.length).fill(false).map((_, k) => k < n - 1); __GA__.step(`level-${n}`); }, n);
    await wait(800);
    await run(() => { const S = __TM.K.S; for (let k = 0; k < 4000 && S.screen !== 'shelter'; k++) __GA__.step(GAME_RULES.bot(S)); });
    await wait(700);
    // Kural: hiçbir soru artık ekranda olmayan bir sayıya dayanmaz. Kurma ekranındaki sayılı etiketler soru sorulurken de görünmeli.
    await run(() => { const S = __TM.K.S; __TM.view.freeze(true); for (let k = 0; k < 60 && S.screen === 'shelter' && S.step !== 'ayar' && S.step !== 'rehber'; k++) __GA__.step(GAME_RULES.bot(S)); });
    await wait(900);
    const numbers = () => run(() => [...document.querySelectorAll('#screen .tag')].filter((e) => { const r = e.getBoundingClientRect(), panel = document.querySelector('.panel')?.getBoundingClientRect(); return /\d/.test(e.textContent) && r.width > 0 && r.x >= 0 && r.right <= innerWidth && r.y >= 0 && r.bottom <= innerHeight && !(panel && r.right > panel.left && r.left < panel.right && r.bottom > panel.top && r.top < panel.bottom); }).map((e) => e.textContent));
    const atWork = await numbers();
    await save(`L${n}-is`);
    await run(() => { const S = __TM.K.S; for (let k = 0; k < 200 && S.screen === 'shelter' && S.step !== 'sor'; k++) __GA__.step(GAME_RULES.bot(S)); });
    if (await run(() => __TM.K.S.screen === 'shelter' && __TM.K.S.step === 'sor')) {
      await wait(900);
      const q = await run(() => document.querySelector('#screen .panel .q')?.textContent || ''), now = await numbers();
      await save(`L${n}-soru`);
      // Sayı isteyen soru ("kaç"), kendi metninde geçmeyen her sayıyı ekranda bulmalı.
      const lost = /kaç/i.test(q) ? atWork.filter((x) => !now.includes(x)) : [];
      rows.push({ level: n, name: `soru ekranı: kayıp sayı ${JSON.stringify(lost)}`, ok: !lost.length });
      await run(() => { __GA__.step(GAME_RULES.bot(__TM.K.S)); });
    }
    const id = await run(() => GAME_RULES.job(__TM.K.S).id);
    // Limanda görünüm sırayla üç yere bakar (2,2 s): değişimden önce ve sonra, kamera aynı yerdeyken.
    const steps = id === 'liman' ? [0, 1, 2].map((i) => [0.5 + i * 2.2, 2.4 + i * 2.2]) : [[0.15, 9]];
    for (const [i, [from, to]] of steps.entries()) {
      const a = await at(from, id === 'liman' ? 2600 : 1800), a2 = await (await wait(250), page.screenshot());
      await save(`L${n}-once${steps.length > 1 ? i : ''}`);
      const b = await at(to, 2400);
      await save(`L${n}-basari${steps.length > 1 ? i : ''}`);
      const list = await targets();
      // Limanda kamera yalnız sıradaki yere bakar: o yerin nesnesi denetlenir (levha kirişte, bidon, balon).
      const mine = id === 'liman' ? [list.find((p) => p.name === ['kiriş ucu', 'benzin', 'balloon'][i])] : list;
      for (const p of mine) {
        const box = boxOf(p), noise = await diff(a, a2, box), change = await diff(a, b, box);
        rows.push({ level: n, id, name: p.name, x: Math.round(p.x), y: Math.round(p.y), free: p.free, noise: +noise.toFixed(3), change: +change.toFixed(3), ok: p.free && change > Math.max(0.02, noise * 2) });
      }
    }
    // Geçiş ekranında da nesne kartın yanında görünür kalır.
    await run(() => { __TM.view.freeze(false); __TM.view.set(99); });
    // İnişte araya bekleme girmez: sürücüsüz geçen gerçek zaman, sığınağa yakın bir tehlikede sahte düşüş üretir.
    await wait(100);
    await run(() => { const S = __TM.K.S; for (let k = 0; k < 4000 && S.screen === 'ride'; k++) __GA__.step(GAME_RULES.bot(S)); });
    await wait(2000);
    await save(`L${n}-gecti`);
    const end = await run(() => __TM.K.S.screen), seen = (await targets()).filter((p) => p.free).length;
    rows.push({ level: n, id, name: `bitiş ekranı: ${end}`, free: seen > 0, ok: (end === 'passed' || end === 'done') && seen > 0 });
  }
  for (const r of rows) console.log(JSON.stringify(r));
  const bad = rows.filter((r) => !r.ok).length;
  console.log(`sonuç görünümü: ${rows.length - bad}/${rows.length} geçti; sayfa hatası ${errors.length}`, errors.slice(0, 3).join(' | '));
  await browser.close(); server.close();
  process.exit(bad || errors.length ? 1 : 0);
})();
