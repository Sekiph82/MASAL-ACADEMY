// Ekrandaki devre tutarlılığı: her işte, her ara durumda ve her sonuçta "akım çiziliyor", "lamba yanıyor" ve "şalter kapalı"
// ya üçü birden doğrudur ya hiçbiri. Kurallardan değil çizilen sayfadan okunur. Odadaki kablonun oyuncuya değip değmediği de ölçülür.
// node games/grade-06/G06-02-21/qa/circuit.mjs  (sira.sh browser ile)
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';

const dir = join(import.meta.dirname, '../game');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp' };
const server = createServer((req, res) => {
  const p = join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(dir + sep) || !existsSync(p)) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': (MIME[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({ args: ['--mute-audio'] });
const problems = new Set();
let total = 0;
try {
  for (const [width, height] of [[1400, 876], [1280, 560]]) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' });
    page.on('pageerror', (e) => problems.add(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?seed=1`);
    await page.waitForFunction(() => window.__GA__ && document.fonts.status === 'loaded');
    await page.waitForTimeout(600);
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !process.argv[2] || process.argv[2].split(',').includes(String(x)))) {
      const r = await page.evaluate(async (seed) => {
        const R = window.GAME_RULES, GA = window.__GA__, bad = [];
        let count = 0;
        const frame = () => Promise.resolve().then(() => null);
        // Çizilen parçalar uç uca değiyor mu? Kablo, reosta ucu, yuva köprüsü ve kapalı şalter iletkendir; yerleri sayfadan ölçülür.
        const geometry = (S, q, at, loops) => {
          if (q.kind === 'log') return; // ölçüm defterinde devre çizilmez
          const origin = document.getElementById('world').getBoundingClientRect();
          const rect = (e, grow = 3) => { const b = e.getBoundingClientRect(); return { l: b.left - origin.left - grow, r: b.right - origin.left + grow, t: b.top - origin.top - grow, b: b.bottom - origin.top + grow }; };
          const inside = (p, o) => p.x >= o.l && p.x <= o.r && p.y >= o.t && p.y <= o.b;
          const ends = (path) => { const n = path.getTotalLength(), a = path.getPointAtLength(0), b = path.getPointAtLength(n); return [a, b]; };
          const conductors = [...document.querySelectorAll('#wires .cable, #wires .lead, #wires .jumper:not(.open), #wires .knife[data-closed="true"]:not([data-loop="all"])')];
          const open = [...document.querySelectorAll('#wires .knife[data-closed="false"], #wires .jumper.open')];
          const $ = (s) => document.querySelector(s);
          const trio = q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid', rheo = q.kind === 'end' || q.kind === 'rheo';
          // devre: iki pil ucu arasında yol var mı? parts: içinden akım geçen parçalar; drop: o parça yokmuş gibi bak.
          const path = (from, to, parts, drop) => {
            const nodes = conductors.map((c) => ({ pts: ends(c) }));
            const used = parts.filter((p) => p.name !== drop);
            const touch = (i, j) => nodes[i].pts.some((a) => nodes[j].pts.some((b) => Math.hypot(a.x - b.x, a.y - b.y) < 2.6));
            const inPart = (i, p) => nodes[i].pts.some((a) => inside(a, p.box));
            const seenN = new Set(), seenP = new Set(), queue = [];
            nodes.forEach((n, i) => { if (n.pts.some((a) => inside(a, from))) { seenN.add(i); queue.push(['n', i]); } });
            const over = (a, b) => a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
            while (queue.length) {
              const [kind, i] = queue.pop();
              if (kind === 'n') {
                if (nodes[i].pts.some((a) => inside(a, to))) return true;
                nodes.forEach((_, j) => { if (!seenN.has(j) && touch(i, j)) { seenN.add(j); queue.push(['n', j]); } });
                used.forEach((p, j) => { if (!seenP.has(j) && inPart(i, p)) { seenP.add(j); queue.push(['p', j]); } });
              } else {
                nodes.forEach((_, j) => { if (!seenN.has(j) && inPart(j, used[i])) { seenN.add(j); queue.push(['n', j]); } });
                // Sargı, sürgü ve çubuk birbirine değdikleri yerde iletir.
                used.forEach((p, j) => { if (!seenP.has(j) && used[i].slide && p.slide && over(used[i].box, p.box)) { seenP.add(j); queue.push(['p', j]); } });
              }
            }
            return false;
          };
          const bad2 = (m) => bad.push(`${q.id} ${S.step}: ${m}`);
          if (trio) {
            for (const i of loops) {
              const cap = document.querySelectorAll('.trio .lamp .cap')[i];
              const signs = [...document.querySelectorAll('#wires .cell-plus')][i], minus = [...document.querySelectorAll('#wires .cell-minus')][i];
              const parts = [{ name: 'lamba', box: rect(cap) }];
              const full = q.kind === 'hid' ? i === 0 || (S.cfg.now ?? null) !== null : S.cfg.slots[i] !== undefined, on = document.querySelectorAll('.trio .lamp')[i].classList.contains('on');
              const got = path(rect(signs, 1), rect(minus, 1), parts);
              if (got !== (full && on)) bad2(`yuva ${i}: kopuksuz yol=${got}, dolu=${full}, yanıyor=${on}`);
              if (got && path(rect(signs, 1), rect(minus, 1), parts, 'lamba')) bad2(`yuva ${i}: lamba devre dışı kalmış (kısa devre)`);
            }
          } else {
            const bat = rect($('.battery'), 0), plus = { l: bat.l, r: bat.r, t: bat.t - 16, b: bat.t + 8 }, minus = { l: bat.l, r: bat.r + 4, t: bat.b - 18, b: bat.b + 4 };
            const on = $('.lamp.main').classList.contains('on');
            const parts = [{ name: 'lamba', box: rect($('.lamp.main .cap')) }];
            let want = on;
            if (q.kind === 'seg') {
              document.querySelectorAll('.chain > *').forEach((e, i) => parts.push({ name: 'parça ' + (i + 1), box: rect(e) }));
              if (parts.length !== 5) bad2('hatta dört parça yok');
            } else if (q.kind === 'knob') {
              const two = S.cfg.posts.map((p) => rect($('.knob-board .term.' + p)));
              if (two.length === 2) parts.push({ name: 'sargı', box: { l: Math.min(two[0].l, two[1].l), r: Math.max(two[0].r, two[1].r), t: Math.min(two[0].t, two[1].t), b: Math.max(two[0].b, two[1].b) } });
              want = on && two.length === 2;
            } else if (rheo) {
              const knob = $('#bench .knob');
              parts.push({ name: 'uç a', box: rect($('.term.a')) }, { name: 'uç b', box: rect($('.term.b')) }, { name: 'sargı', box: rect($('.coiltrack .turns')), slide: true }, { name: 'çubuk', box: rect($('.coiltrack .rod')), slide: true });
              if (knob) parts.push({ name: 'sürgü', box: rect(knob), slide: true });
              want = on && !!S.cfg.end && !!knob;
              const free = ['a', 'b'].filter((e) => e !== S.cfg.end);
              for (const e of free) { const box = rect($('.term.' + e), 2); if ([...document.querySelectorAll('#wires .cable')].some((c) => ends(c).some((p) => inside(p, box)))) bad2(`boş ${e} ucuna kablo gidiyor`); }
              if (document.querySelectorAll('#wires .lead').length !== 2) bad2('sargının uçları bağlantılara çizilmemiş');
              for (const l of document.querySelectorAll('#wires .lead')) { const [p1, p2] = ends(l), turns = rect($('.coiltrack .turns')), a = rect($('.term.a')), b = rect($('.term.b')); if (!((inside(p1, a) && inside(p2, turns)) || (inside(p1, turns) && inside(p2, b)))) bad2('sargı ucu kutuya ya da sargıya değmiyor'); }
            } else {
              const c = [...document.querySelectorAll('#bench .clip')].map((e) => rect(e));
              parts.push({ name: 'tel', box: { l: Math.min(...c.map((x) => x.l)), r: Math.min(...c.map((x) => x.r)), t: c[0].t, b: c[0].b }, slide: true }, { name: 'tel', box: { l: Math.max(...c.map((x) => x.l)), r: Math.max(...c.map((x) => x.r)), t: c[0].t, b: c[0].b }, slide: true });
              // İki kıskaç aradaki telle tek parçadır.
              const span = { l: Math.min(...c.map((x) => x.l)), r: Math.max(...c.map((x) => x.r)), t: c[0].t, b: c[0].b };
              parts.splice(1, 2, { name: 'tel', box: c[0], slide: true }, { name: 'tel', box: { ...span, t: span.t + 20, b: span.t + 32 }, slide: true }, { name: 'tel', box: c[1], slide: true });
            }
            const got = path(plus, minus, parts);
            if (got !== want) bad2(`pilden pile kopuksuz yol=${got}, beklenen=${want} (uç ${S.cfg.end}, delik ${S.cfg.pos ?? S.cfg.len})`);
            // Sürgü takılı uca dayalıysa devreye sargı girmez: o zaman yol sargısız da tamamdır.
            const pos = rheo && S.cfg.end && S.cfg.pos !== null ? (S.step === 'result' && q.kind === 'end' ? window.GAME_RULES.farEnd(q, S.cfg.pos) : S.cfg.pos) : null;
            const coiled = pos !== null && window.GAME_RULES.coilLength(S.cfg.end, pos) > 0;
            if (got && (q.kind === 'seg' || q.kind === 'knob')) for (const p of parts) if (path(plus, minus, parts, p.name)) bad2(`"${p.name}" olmadan da devre tamam görünüyor`);
            if (got && q.kind !== 'seg' && q.kind !== 'knob') for (const name of rheo ? ['lamba', 'uç ' + S.cfg.end, ...(coiled ? ['sargı'] : []), 'sürgü'] : ['lamba', 'tel']) if (path(plus, minus, parts, name)) bad2(`"${name}" olmadan da devre tamam görünüyor`);
          }
          // Hiçbir kablo, bağlı olmadığı bir parçanın üstünden geçmesin.
          const things = [...document.querySelectorAll('.term, .lamp .cap, .lamp .glass, .battery, #bench .spool, #bench .slot, #bench .clip, #bench .knob, .coiltrack .turns, .sample, .glimpse.before, .predict, #notebook')].filter((e) => !e.closest('#notebook') || e.id === 'notebook').map((e) => ({ e, box: rect(e, -2) }));
          for (const c of [...document.querySelectorAll('#wires .cable, #wires .lead')]) {
            const [a, b] = ends(c), n = c.getTotalLength();
            for (const { e, box } of things) {
              if (e.closest('.sample, .glimpse') && !e.matches('.sample, .glimpse')) continue;
              const near = { l: box.l - 6, r: box.r + 6, t: box.t - 6, b: box.b + 6 };
              if (inside(a, near) || inside(b, near)) continue;
              for (let d = 0; d <= n; d += 4) if (inside(c.getPointAtLength(d), box)) { bad2(`kablo bağlı olmadığı parçadan geçiyor: ${e.className} (${Math.round(c.getPointAtLength(d).x)},${Math.round(c.getPointAtLength(d).y)}) pos=${S.cfg.pos} uç=${S.cfg.end}`); d = n; }
            }
          }
          void open;
        };
        // Yön: noktalar pilin eksi ucundan çıkar, halkayı bir kez dolaşır, artı ucuna girer. Kesik çizgi yolun başından
        // sonuna, teldeki yükler (charges) soldan sağa yürür; iki akım karşılaşırsa ya da bir parça ters çizilirse yakalanır.
        const direction = (S, q, loops) => {
          if (q.kind === 'log') return;
          const origin = document.getElementById('world').getBoundingClientRect();
          const rect = (e, grow = 3) => { const b = e.getBoundingClientRect(); return { l: b.left - origin.left - grow, r: b.right - origin.left + grow, t: b.top - origin.top - grow, b: b.bottom - origin.top + grow }; };
          const inside = (p, o) => p.x >= o.l && p.x <= o.r && p.y >= o.t && p.y <= o.b;
          const ends = (path) => { const n = path.getTotalLength(), a = path.getPointAtLength(0), b = path.getPointAtLength(n); return [a, b]; };
          const bad2 = (m) => bad.push(`${q.id} ${S.step}: yön: ${m}`);
          const trio = q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid';
          for (const i of loops) {
            const flows = [...document.querySelectorAll(`#wires .current[data-loop="${i}"]`)];
            if (!flows.length) continue;
            const seg = flows.map((f) => { const [a, b] = ends(f); return { from: (p) => Math.hypot(p.x - a.x, p.y - a.y) < 2.6, a, b }; });
            // Üstünden kesik çizgi geçen iletken (köprü, sargı ucu) ayrıca yol sayılmaz: yönü o çizgi belirler.
            const along = flows.map((f) => { const n = f.getTotalLength(), pts = []; for (let d = 0; d < n; d += 2) pts.push(f.getPointAtLength(d)); pts.push(f.getPointAtLength(n)); return pts; });
            const covered = (br) => along.some((line) => br.pts.every((e) => line.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < 3)));
            const bridges = [...document.querySelectorAll('#wires .lead, #wires .jumper:not(.open), #wires .knife[data-closed="true"]:not([data-loop="all"])')].map((c) => ({ pts: ends(c) })).filter((br) => !covered(br));
            const boxes = [...document.querySelectorAll(trio ? '.trio .lamp .cap' : q.kind === 'knob' ? '.lamp.main .cap' : '.lamp.main .cap, .term, .chain > *')].map((e) => rect(e));
            if (q.kind === 'knob' && S.cfg.posts.length === 2) { const [x, y] = S.cfg.posts.map((p) => rect(document.querySelector('.knob-board .term.' + p))); boxes.push({ l: Math.min(x.l, y.l), r: Math.max(x.r, y.r), t: Math.min(x.t, y.t), b: Math.max(x.b, y.b) }); }
            let minus, plus;
            if (trio) { minus = rect(document.querySelectorAll('#wires .cell-minus')[i], 2); plus = rect(document.querySelectorAll('#wires .cell-plus')[i], 2); }
            else {
              const bat = rect(document.querySelector('.battery'), 0);
              plus = { l: bat.l, r: bat.r, t: bat.t - 16, b: bat.t + 8 }; minus = { l: bat.l, r: bat.r + 4, t: bat.b - 18, b: bat.b + 4 };
              const wire = document.querySelector('#bench .wire.flow');
              if (wire) {
                if (getComputedStyle(wire).animationName !== 'charges' || getComputedStyle(wire).animationDirection !== 'normal') bad2('teldeki yüklerin yürüyüşü beklenenden farklı');
                const [lo, hi] = [...document.querySelectorAll('#bench .clip')].map((e) => rect(e)).sort((x, y) => x.l - y.l);
                const mid = (o) => ({ x: (o.l + o.r) / 2, y: (o.t + o.b) / 2 });
                seg.push({ from: (p) => inside(p, lo), a: mid(lo), b: mid(hi), wire: true });
                boxes.push(hi);
              }
            }
            // Bir noktadan akım taşımayan iletkenlerle (uç, lamba, kol, sargı ucu) varılabilen noktalar.
            const reach = (start) => {
              const pts = [...start];
              for (let grew = true; grew;) {
                grew = false;
                const add = (p) => { if (!pts.some((x) => Math.hypot(x.x - p.x, x.y - p.y) < 0.5)) { pts.push(p); grew = true; } };
                for (const br of bridges) if (br.pts.some((a) => pts.some((p) => Math.hypot(a.x - p.x, a.y - p.y) < 2.6))) br.pts.forEach(add);
                for (const box of boxes) if (pts.some((p) => inside(p, box))) { seg.forEach((g) => [g.a, g.b].forEach((p) => { if (inside(p, box)) add(p); })); bridges.forEach((br) => br.pts.forEach((p) => { if (inside(p, box)) add(p); })); }
              }
              return pts;
            };
            const all = [...seg.flatMap((g) => [g.a, g.b]), ...bridges.flatMap((b) => b.pts)];
            const used = new Set();
            let here = reach(all.filter((p) => inside(p, minus)));
            for (let step = 0; step < seg.length; step++) {
              const next = seg.map((g, j) => j).filter((j) => !used.has(j) && here.some((p) => seg[j].from(p)));
              if (next.length !== 1) break;
              used.add(next[0]);
              here = reach([seg[next[0]].b]);
            }
            if (used.size !== seg.length || !here.some((p) => inside(p, plus))) bad2(`halka ${i}: eksi uçtan artı uca tek yönde dolaşılamıyor (${used.size}/${seg.length} parça) ${JSON.stringify(seg.map((g, j) => [used.has(j) ? 1 : 0, Math.round(g.a.x), Math.round(g.a.y), Math.round(g.b.x), Math.round(g.b.y)]))} br=${JSON.stringify(bridges.map((b) => b.pts.map((p) => [Math.round(p.x), Math.round(p.y)])))} m=${Math.round(minus.t)}-${Math.round(minus.b)}`);
          }
        };
        // Hatırlatma çizimi: lamba ancak çizilen parçalar pilin iki ucunu lambanın üstünden birleştiriyorsa yanar ve
        // kesik çizgi eksi uçtan (solda) artı uca (sağda) yürür.
        const dark = (at) => {
          const svg = document.querySelector('.dboard'), bad2 = (m) => bad.push(`${at}: ${m}`);
          if (!svg) return bad2('devre çizilmemiş');
          const lit = svg.dataset.lit === '1', flow = svg.querySelector('.dcur'), bulbs = svg.querySelectorAll('.dbulb');
          if (!!flow !== lit || [...bulbs].some((b) => b.classList.contains('on') !== lit)) bad2('akım ile lamba uyuşmuyor');
          const cells = [...svg.querySelectorAll('.dcell')].map((c) => Number(c.dataset.way));
          const slots = cells.length + svg.querySelectorAll('.dspring').length;
          const sw = svg.querySelector('.dsw'), n = sw.getAttribute('d').match(/-?[\d.]+/g).map(Number);
          if ((n[0] === n[2]) !== (sw.dataset.closed === 'true')) bad2('şalterin çizimi durumuyla uyuşmuyor');
          const ends = (p) => { const l = p.getTotalLength(), a = p.getPointAtLength(0), b = p.getPointAtLength(l); return [a, b]; };
          const edges = [...svg.querySelectorAll('.dw')].map(ends);
          if (sw.dataset.closed === 'true') edges.push(ends(sw));
          const near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) < 3;
          // Duyuna oturan lamba iki yanındaki teli birleştirir.
          for (const socket of svg.querySelectorAll('.dsocket')) {
            const bulb = socket.nextElementSibling?.getAttribute('transform') === null;
            const x = Number(socket.getAttribute('x')), y = Number(socket.getAttribute('y')) + 12;
            if (bulb || !svg.querySelector('.dbulb[transform]')) edges.push([{ x, y }, { x: x + 52, y }]);
          }
          const reach = [{ x: 390, y: 240 }];
          for (let grew = true; grew;) { grew = false; for (const [a, b] of edges) for (const [p, q] of [[a, b], [b, a]]) if (reach.some((r) => near(r, p)) && !reach.some((r) => near(r, q))) { reach.push(q); grew = true; } }
          const whole = reach.some((r) => near(r, { x: 610, y: 240 })) && cells.length === slots && cells.reduce((s, c) => s + c, 0) === slots;
          if (lit !== whole) bad2(`çizime göre yol tam=${whole}, lamba=${lit}`);
          if (flow) { const [a, b] = ends(flow); if (!near(a, { x: 390, y: 240 }) || !near(b, { x: 610, y: 240 }) || cells.some((c) => c !== 1)) bad2('akımın yönü eksi uçtan artı uca değil'); }
        };
        const look = async (path) => {
          await frame();
          const S = GA.state();
          if (S.done || S.step === 'rest') return;
          count++;
          // Sürgü kayarken ölçülmez: kayma bitirilir, kablolar yeni yere göre çizilir.
          const sliding = document.querySelector('#bench .knob.run');
          if (sliding) {
            sliding.getAnimations().forEach((a) => a.finish());
            document.querySelector('#bench .used.run')?.getAnimations().forEach((a) => a.finish());
            dispatchEvent(new Event('resize'));
            await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
          }
          const q = S.tasks[S.ti], at = `${q.id} ${S.step} [${path}]`;
          if (q.kind === 'dark') { dark(at); return; }
          if (q.kind === 'log') return; // ölçüm defterinde devre ve şalter yoktur
          const knives = [...document.querySelectorAll('#wires .knife')], flows = [...document.querySelectorAll('#wires .current')];
          const trio = q.kind === 'fair' || q.kind === 'order' || q.kind === 'hid', loops = q.kind === 'hid' ? [0, 1] : trio ? [0, 1, 2] : [0];
          const lamps = trio ? [...document.querySelectorAll('.trio .lamp')] : [document.querySelector('.lamp.main')];
          for (const i of loops) {
            const lit = lamps[i].classList.contains('on'), flow = flows.some((f) => f.dataset.loop === String(i));
            const knife = knives.find((k) => k.dataset.loop === String(i)), closed = knife?.dataset.closed === 'true';
            if (!knife) bad.push(`${at}: halka ${i} şalteri çizilmemiş`);
            else if (lit !== flow || lit !== closed) bad.push(`${at}: halka ${i} lamba=${lit} akım=${flow} şalter=${closed}`);
            // Çizgi gerçekten kapalı mı: kapalı şalter yataydır (üçlü deneyde dikey).
            else { const n = knife.getAttribute('d').match(/-?[\d.]+/g).map(Number); const straight = trio ? Math.abs(n[0] - n[2]) < 0.5 : Math.abs(n[1] - n[3]) < 0.5; if (straight !== closed) bad.push(`${at}: şalterin çizimi durumuyla uyuşmuyor`); }
          }
          const any = lamps.some((l) => l.classList.contains('on'));
          if (trio && q.kind !== 'hid') { const big = knives.find((k) => k.dataset.loop === 'all'); if (!big || (big.dataset.closed === 'true') !== any) bad.push(`${at}: büyük kol lambalarla uyuşmuyor`); }
          if (!!document.querySelector('.wire.flow, .used') && !any) bad.push(`${at}: lamba sönükken telde akım`);
          // Düğmenin içinde ikinci bir şalter resmi kalmasın.
          const sw = document.querySelector('.go .sw'), css = sw && getComputedStyle(sw);
          if (css && (css.transform !== 'none' || css.backgroundImage !== 'none')) bad.push(`${at}: düğmede ayrı şalter resmi`);
          geometry(S, q, at, loops);
          direction(S, q, loops);
          // Kablolar odadaki oyuncunun ve örnek kartlarının üstünden geçmesin.
          const things = [...document.querySelectorAll('.sprite.who, .sample, .glimpse.before')].map((e) => { const b = e.getBoundingClientRect(); return e.matches('.sprite') ? { l: b.left + b.width * 0.12, r: b.right - b.width * 0.12, t: b.top + b.height * 0.1, b: b.bottom } : { l: b.left, r: b.right, t: b.top, b: b.bottom }; });
          const origin = document.getElementById('world').getBoundingClientRect(), scene = document.getElementById('scene').getBoundingClientRect();
          for (const path of document.querySelectorAll('#wires .cable')) for (let d = 0, n = path.getTotalLength(); d <= n; d += 9) {
            const p = path.getPointAtLength(d), x = p.x + origin.left, y = p.y + origin.top;
            if (y < scene.bottom && things.some((o) => x > o.l && x < o.r && y > o.t && y < o.b)) { bad.push(`${at}: kablo oyuncunun ya da kartın üstünden geçiyor (${Math.round(x)},${Math.round(y)})`); break; }
          }
        };
        const restart = GA.snapshot.bind(GA);
        GA.reset(seed);
        let guard = 0;
        while (!GA.state().done && guard++ < 80) {
          if (GA.state().step === 'rest') { GA.step('resume'); continue; }
          const base = restart(), legal = () => GA.legalActions().map((a) => a.id).filter((id) => !['listen', 'hint', 'switch', 'next', 'fix'].includes(id) && !id.startsWith('guess-'));
          await look('başlangıç');
          // Her seçim, ardından gelen ikinci ve üçüncü seçimler ve şalter.
          const walk = async (path, depth) => {
            for (const id of legal()) {
              if (depth > 0 && id.startsWith('take-')) continue;
              // Sınavda her sütundan bir seçim yeter: cins, kalınlık, boy sırasıyla.
              const col = (x) => ['m', 't', 'len'].indexOf(x.split('-')[1]);
              if (id.startsWith('pick-') && path.length && (col(id) <= col(path[path.length - 1]) || id.split('-')[2] !== path[0].split('-')[2])) continue;
              // Büfede sıra: iki bağlantı (sırası fark etmez), sonra sargı.
              const rank = (x) => ['post-a', 'post-b', 'post-c'].indexOf(x);
              if (path.length && rank(id) >= 0 && (rank(path[path.length - 1]) < 0 || rank(id) <= rank(path[path.length - 1]))) continue;
              const snap = GA.snapshot();
              GA.step(id); await look([...path, id].join(' '));
              const q = GA.state().tasks[GA.state().ti];
              const guess = GA.legalActions().map((a) => a.id).find((x) => x.startsWith('guess-'));
              const unguessed = GA.snapshot();
              if (guess) { GA.step(guess); await look([...path, id, guess].join(' ')); }
              if (GA.legalActions().some((a) => a.id === 'switch')) {
                const before = GA.snapshot();
                GA.step('switch'); await look([...path, id, 'switch'].join(' '));
                if (!GA.state().res.ok && GA.legalActions().some((a) => a.id === 'fix')) { GA.step('fix'); await look([...path, id, 'switch', 'fix'].join(' ')); }
                GA.restore(before);
              }
              GA.restore(unguessed);
              const more = q.kind === 'fair' || q.kind === 'order' || q.kind === 'exam' || q.kind === 'knob' ? depth < 2 : q.kind === 'end' || q.kind === 'hid' || q.kind === 'seg' || q.kind === 'log' ? depth < 1 : false;
              if (more) await walk([...path, id], depth + 1);
              GA.restore(snap);
            }
          };
          await walk([], 0);
          GA.restore(base);
          for (let i = 0; i < 10; i++) { const id = [...R.goodActions(GA.state())][0]; const last = id === 'next'; GA.step(id); await look('doğru yol'); if (last) break; }
        }
        return { bad, count };
      }, seed);
      total += r.count;
      r.bad.forEach((b) => problems.add(`${width}x${height} tohum ${seed} ${b}`));
    }
    await page.close();
  }
} finally { await browser.close(); server.close(); }
console.log(problems.size ? `SORUN ${problems.size}\n${[...problems].slice(0, 30).join('\n')}` : `devre tutarlı: ${total} çizilmiş durum`);
if (problems.size) process.exitCode = 1;
