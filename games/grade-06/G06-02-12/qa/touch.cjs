// Yirmi izin gerçek dokunuşla oynanışı. Kullanım: node qa/touch.cjs <klasör> <1400|1280> [ilk] [son]
// Düğmeler parmakla dokunulur; ışın ve normal çizimleri tahtada sürüklenir. Her izin başı (a) ve yanmış hali (b) kaydedilir.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', 'game');
const OUT = process.argv[2] || path.join(__dirname, 'shots');
const [W, H] = process.argv[3] === '1280' ? [1280, 560] : [1400, 876];
const FROM = Number(process.argv[4] || 1), TO = Number(process.argv[5] || 20);
const MIME = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(fs.readFileSync(p)); });
srv.listen(0, async () => {
  const b = await chromium.launch({ args: ['--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: W, height: H }, hasTouch: true }); const errs = [];
  pg.on('pageerror', (e) => errs.push(e.message)); pg.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await pg.goto(`http://127.0.0.1:${srv.address().port}/index.html?mute&seed=1`);
  await pg.waitForSelector('#loading', { state: 'hidden' });
  if (FROM > 1) await pg.evaluate((n) => { const K = window.__GA__; while (K.state().level < n - 1) K.step(window.GAME_RULES.goodAction(K.state())); }, FROM);
  const audit = async (n) => {
    const bad = await pg.evaluate(() => {
      const out = [], inside = (r) => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
      const panel = document.getElementById('panel');
      if (panel.scrollHeight > panel.clientHeight + 1) out.push(`panel tasiyor ${panel.scrollHeight}>${panel.clientHeight}`);
      for (const e of [...document.querySelectorAll('button:not([hidden])')].filter((x) => x.getBoundingClientRect().width)) {
        const r = e.getBoundingClientRect();
        if (!inside(r)) out.push('disarida ' + (e.dataset.gaAction || e.id));
        if (r.height < 47.5 || r.width < 47.5) out.push('kucuk hedef ' + e.dataset.gaAction);
      }
      const boxes = [...document.querySelectorAll('#spots button:not(.lampspot), #spots small, #spots .lampspot span')].map((e) => [e.textContent, e.getBoundingClientRect(), e.parentElement]);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, p, pa] = boxes[i], [c, q, qa] = boxes[j];
        if (pa !== qa && p.left < q.right - 4 && q.left < p.right - 4 && p.top < q.bottom - 4 && q.top < p.bottom - 4) out.push(`ust uste "${a}" "${c}"`);
      }
      // Düğme, sahnedeki adlı nesnenin merkezini örtmesin.
      const S = window.__GA__.state(), sc = window.GAME_RULES.scene(S);
      const things = [...sc.lamps, ...sc.tiles.filter((t) => t.id !== 'long'), ...sc.items.filter((t) => t.p).map((t) => ({ x: t.p[0], y: t.p[1] }))];
      for (const t of things) { const p = window.__ID__.point(t.x, t.y); const hit = document.elementFromPoint(p.x, p.y); if (hit && hit.closest('#spots button:not(.lampspot), #spots .lampspot span, #spots small')) out.push(`ortulu nesne ${t.x.toFixed(1)},${t.y.toFixed(1)} <- ${hit.textContent}`); }
      for (const e of document.querySelectorAll('body *')) if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) < 17) out.push('kucuk yazi ' + e.textContent.slice(0, 30));
      for (const i of document.images) if (i.getBoundingClientRect().width && !i.naturalWidth) out.push('resim yok ' + i.src.split('/').pop());
      return out;
    });
    if (bad.length) console.log(W, n, bad.join(' | '));
  };
  const shot = async (n, wait) => { await pg.waitForTimeout(wait); await audit(n); await pg.screenshot({ path: `${OUT}/${W}-${n}.jpg`, type: 'jpeg', quality: 72, timeout: 90000 }); };
  const info = () => pg.evaluate(() => {
    const R = window.GAME_RULES, S = window.__GA__.state(), id = R.goodAction(S);
    let drag = null;
    let m = /^c-(r\d?|ray)-[lr]$/.exec(id || '');
    if (m) { const cs = R.caseOf(S), q = cs.controls(R.variant(S), S.c).find((x) => x.id === m[1]); if (q && q.type === 'ray') drag = { from: q.pivot, a: cs.goal(R.variant(S), S.c)[q.id] }; }
    if (/^(ray|normal)-[lr]$/.test(id || '')) {
      const p = S.stage === 'evidence' ? R.proof(S) : null, v = p ? null : R.variant(S);
      drag = { from: p ? p.H : v.H, a: p ? p.normal : id.startsWith('normal') ? v.normal : v.out };
    }
    return { id, drag, level: S.level + 1, round: S.round, stage: S.stage, done: S.done };
  });
  let taps = 0, drags = 0, seen = new Set(); const fails = [];
  for (let i = 0; i < 1500; i++) {
    const s = await info();
    if (s.done || s.level > TO) break;
    if (!seen.has(`a${s.level}`) && ['ex-dark', 'aim', 'case'].includes(s.stage)) { seen.add(`a${s.level}`); await shot(`iz${String(s.level).padStart(2, '0')}-a`, 700); }
    if (!seen.has(`b${s.level}`) && s.stage === 'shown') { seen.add(`b${s.level}`); await shot(`iz${String(s.level).padStart(2, '0')}-b`, 3200); }
    try {
      if (s.drag) {
        const [from, to] = await pg.evaluate(({ from, a }) => { const d = window.ISIK_OPTICS.vec(a); return [window.__ID__.point(from[0] + d.x * 0.3, from[1] + d.y * 0.3), window.__ID__.point(from[0] + d.x * 1.5, from[1] + d.y * 1.5)]; }, s.drag);
        await pg.mouse.move(from.x, from.y); await pg.mouse.down(); await pg.mouse.move(to.x, to.y, { steps: 4 }); await pg.mouse.up(); drags += 1;
        if ((await info()).id === s.id) { fails.push(`${s.level}.${s.round} surukleme olmadi ${s.id}`); await pg.evaluate((id) => window.__GA__.step(id), s.id); }
      } else {
        await pg.locator(`[data-ga-action="${s.id}"]`).first().tap({ timeout: 4000 }); taps += 1;
      }
    } catch (e) { fails.push(`${s.level}.${s.round} ${s.stage} ${s.id} dokunulamadi: ${String(e.message).split('\n')[0]}`); await pg.evaluate((id) => window.__GA__.step(id), s.id); }
    await pg.waitForTimeout(60);
  }
  const end = await info();
  console.log(W, `iz ${FROM}-${TO}: son iz ${end.level}, bitti ${end.done}, dokunus ${taps}, surukleme ${drags}, takilan ${fails.length}`);
  for (const f of [...new Set(fails)].slice(0, 15)) console.log(' ', f);
  console.log(W, 'kare', JSON.stringify(await pg.evaluate(() => window.__ID__.frames())));
  console.log(W, 'hatalar', errs.slice(0, 8));
  await b.close(); srv.close();
});
