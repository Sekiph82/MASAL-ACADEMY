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
      const boxes = [...document.querySelectorAll('#spots button:not(.lampspot):not(.hit), #spots small, #spots .lampspot span, #dock button, #dock small, #dock p')].map((e) => [e.textContent, e.getBoundingClientRect(), e.parentElement]);
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const [a, p, pa] = boxes[i], [c, q, qa] = boxes[j];
        if (pa !== qa && p.left < q.right - 4 && q.left < p.right - 4 && p.top < q.bottom - 4 && q.top < p.bottom - 4) out.push(`ust uste "${a}" "${c}"`);
      }
      // Düğme, sahnedeki adlı nesnenin merkezini örtmesin.
      const S = window.__GA__.state(), sc = window.GAME_RULES.scene(S);
      const things = [...sc.lamps, ...sc.tiles.filter((t) => t.id !== 'long'), ...sc.items.filter((t) => t.p).map((t) => ({ x: t.p[0], y: t.p[1] }))];
      for (const t of things) { const p = window.__ID__.point(t.x, t.y); const hit = document.elementFromPoint(p.x, p.y); if (hit && hit.closest('#spots button:not(.lampspot):not(.hit), #spots .lampspot span, #spots small')) out.push(`ortulu nesne ${t.x.toFixed(1)},${t.y.toFixed(1)} <- ${hit.textContent}`); }
      for (const e of document.querySelectorAll('body *')) if ([...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()) && e.getBoundingClientRect().width && parseFloat(getComputedStyle(e).fontSize) < 17) out.push('kucuk yazi ' + e.textContent.slice(0, 30));
      for (const i of document.images) if (i.getBoundingClientRect().width && !i.naturalWidth) out.push('resim yok ' + i.src.split('/').pop());
      // Ad etiketleri birbirini ve nesneleri örtmesin.
      const { labels, things: th } = window.__ID__.boxes();
      const cut = (a, b) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2));
      labels.forEach((a, i) => { for (const b of labels.slice(i + 1)) if (cut(a, b) > 20) out.push(`etiket ust uste "${a.text}" "${b.text}"`); const hidden = th.reduce((n, b) => n + cut(a, b), 0); if (hidden > a.w * a.h * 0.15) out.push(`etiket nesnede "${a.text}"`); });
      return out;
    });
    if (bad.length) console.log(W, n, bad.join(' | '));
  };
  const shot = async (n, wait) => { await pg.waitForTimeout(wait); await audit(n); await pg.screenshot({ path: `${OUT}/${W}-${n}.jpg`, type: 'jpeg', quality: 72, timeout: 90000 }); };
  const info = () => pg.evaluate(() => {
    const R = window.GAME_RULES, S = window.__GA__.state(), id = R.goodAction(S);
    let drag = null;
    let m = /^c-(r\d?|ray)-[lr]$/.exec(id || '');
    // Söz sınaması: ışın aynadan dışarı parmakla sürüklenir.
    const sus = /^sray-/.test(id || '') ? R.susOf(S) : null;
    if (m) { const cs = R.caseOf(S), q = cs.controls(R.variant(S), S.c).find((x) => x.id === m[1]); if (q && q.type === 'ray') drag = { from: q.pivot, a: cs.goal(R.variant(S), S.c)[q.id] }; }
    // Büyüteçte (kanıt ve dosya çizimi) normal ve ışın parmakla sürüklenir.
    const lensed = ['evidence', 'exam'].includes(S.stage);
    if (lensed && /^(normal|evray)-[lr]$/.test(id || '')) drag = { lens: true, a: id.startsWith('normal') ? R.proof(S).normal : R.evOut(R.proof(S)) };
    else if (/^(ray|normal)-[lr]$/.test(id || '')) {
      const p = null, v = R.variant(S);
      drag = { from: p ? p.H : v.H, a: p ? p.normal : id.startsWith('normal') ? v.normal : v.out };
    }
    return { id, drag, sus: sus && { m: sus.m, a: sus.out }, sk: S.sus?.open ? `${S.sus.who}-${S.sus.step}` : S.stage === 'verdict' ? S.vstep : S.stage === 'intro' ? `intro${S.intro}` : S.stage === 'exam' ? `sinav${S.exam.n}-${S.ev}` : null, level: S.level + 1, round: S.round, stage: S.stage, done: S.done };
  });
  let picks = 0, moved = 0, taps = 0, drags = 0, seen = new Set(); const fails = [];
  for (let i = 0; i < 1500; i++) {
    const s = await info();
    if (s.done || s.level > TO) break;
    if (!seen.has(`a${s.level}`) && ['ex-dark', 'aim', 'case', 'verdict', 'exam', 'level-done'].includes(s.stage)) { seen.add(`a${s.level}`); await shot(`iz${String(s.level).padStart(2, '0')}-a`, 700); }
    if (!seen.has(`b${s.level}`) && s.stage === 'shown') { seen.add(`b${s.level}`); await shot(`iz${String(s.level).padStart(2, '0')}-b`, 3200); }
    if (s.sk && !seen.has(s.sk)) { seen.add(s.sk); await shot(`s-${String(s.level).padStart(2, '0')}-${s.sk}`, 500); }
    try {
      if (s.sus) {
        const [from, to] = await pg.evaluate(({ m, a }) => {
          const svg = document.querySelector('.checkstage svg'), r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, d = window.ISIK_OPTICS.vec(a), k = v.width / 700;
          return [40, 150].map((len) => ({ x: r.left + ((m[0] + d.x * len * k - v.x) / v.width) * r.width, y: r.top + ((m[1] + d.y * len * k - v.y) / v.height) * r.height }));
        }, s.sus);
        await pg.mouse.move(from.x, from.y); await pg.mouse.down(); await pg.mouse.move(to.x, to.y, { steps: 4 }); await pg.mouse.up(); drags += 1;
        await pg.waitForTimeout(40);
        if ((await info()).id === s.id) { fails.push(`${s.level} isin suruklenmedi ${s.id}`); await pg.evaluate((id) => window.__GA__.step(id), s.id); }
      } else if (s.drag) {
        const [from, to] = await pg.evaluate(({ from, a, lens }) => { const d = window.ISIK_OPTICS.vec(a); if (lens) { const L = window.__ID__.lens(); return [0.3, 0.7].map((k) => ({ x: L.x + d.x * L.r * k, y: L.y + d.y * L.r * k })); } return [window.__ID__.point(from[0] + d.x * 0.3, from[1] + d.y * 0.3), window.__ID__.point(from[0] + d.x * 1.5, from[1] + d.y * 1.5)]; }, s.drag);
        await pg.mouse.move(from.x, from.y); await pg.mouse.down(); await pg.mouse.move(to.x, to.y, { steps: 4 }); await pg.mouse.up(); drags += 1;
        if ((await info()).id === s.id) { fails.push(`${s.level}.${s.round} surukleme olmadi ${s.id}`); await pg.evaluate((id) => window.__GA__.step(id), s.id); }
      } else {
        const m1 = /^turn(\d)-[lr]$/.exec(s.id);
        if (m1 && !(await pg.locator(`[data-ga-action="${s.id}"]`).count())) {
          // Kurma turunda öteki aynaya dokunulur, düğmeler ona geçer.
          const p = await pg.evaluate((n) => { const R = window.GAME_RULES, m = R.scene(window.__GA__.state()).tiles.filter((x) => x.type === 'mirror')[n]; return window.__ID__.point(m.x, m.y); }, Number(m1[1]) - 1);
          await pg.mouse.click(p.x, p.y); picks += 1; await pg.waitForTimeout(40);
        }
        const m2 = /^c-(\w+)-(\w+)$/.exec(s.id);
        if (m2 && !(await pg.locator(`[data-ga-action="${s.id}"]`).count())) {
          // Başka nesne: önce nesnenin kendisine dokunulur, düğmeleri alt kenara gelir.
          const p = await pg.evaluate((id) => { const t = window.__ID__.thingOf(id); return t && window.__ID__.point(t[0], t[1]); }, m2[1]);
          if (p) { await pg.mouse.click(p.x, p.y); picks += 1; await pg.waitForTimeout(40); }
        }
        if (m2 && !seen.has(`d${s.level}`) && /^[lr]$/.test(m2[2])) {
          // Her izde bir kez asıl yol da denenir: nesneyi tutup sürüklemek.
          const g = await pg.evaluate((id) => {
            const R = window.GAME_RULES, S = window.__GA__.state(), list = R.caseOf(S).controls(R.variant(S), S.c), q = list.find((x) => x.id === id);
            if (!q || !q.thing) return null;
            const both = list.some((x) => x.id !== id && x.thing && x.type !== 'pick' && x.type !== 'toggle' && Math.hypot(x.thing[0] - q.thing[0], x.thing[1] - q.thing[1]) < 0.05);
            const at = (x, y) => window.__ID__.point(x, y), [x, y] = q.thing;
            if (q.type === 'turn') { const d = window.ISIK_OPTICS.vec(q.pivot || q.drag ? 70 : 0); return { from: at(x + (both ? 0.6 : 0.3), y), to: at(x + d.x * 1.2, y + d.y * 1.2) }; }
            return { from: at(x, y), to: q.icons && q.icons[0] === '◀' ? at(x > 4 ? x - 1.5 : x + 1.5, y) : q.icons && q.icons[0] === '▲' ? at(x, y > 2.5 ? y - 1.5 : y + 1.5) : at(x + 1.5, y + 0.8) };
          }, m2[1]);
          if (g) {
            seen.add(`d${s.level}`);
            const before = await pg.evaluate(() => JSON.stringify(window.__GA__.state().c));
            await pg.mouse.move(g.from.x, g.from.y); await pg.mouse.down(); await pg.mouse.move(g.to.x, g.to.y, { steps: 6 }); await pg.mouse.up();
            if ((await pg.evaluate(() => JSON.stringify(window.__GA__.state().c))) === before) fails.push(`${s.level}.${s.round} nesne surukleme etkisiz ${s.id}`);
            else moved += 1;
            continue;
          }
        }
        await pg.locator(`[data-ga-action="${s.id}"]`).first().tap({ timeout: 4000 }); taps += 1;
      }
    } catch (e) { fails.push(`${s.level}.${s.round} ${s.stage} ${s.id} dokunulamadi: ${String(e.message).split('\n')[0]}`); await pg.evaluate((id) => window.__GA__.step(id), s.id); }
    await pg.waitForTimeout(60);
  }
  const end = await info();
  console.log(W, `iz ${FROM}-${TO}: son iz ${end.level}, bitti ${end.done}, dokunus ${taps}, surukleme ${drags}, nesne secme ${picks}, nesne surukleme ${moved}, takilan ${fails.length}`);
  for (const f of [...new Set(fails)].slice(0, 15)) console.log(' ', f);
  console.log(W, 'kare', JSON.stringify(await pg.evaluate(() => window.__ID__.frames())));
  console.log(W, 'hatalar', errs.slice(0, 8));
  await b.close(); srv.close();
});
