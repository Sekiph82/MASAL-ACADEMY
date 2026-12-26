// WebGL yokken tezgâh bölümleri: çocuk burada da bakıp akıl yürütebilsin diye her istasyonun
// kanıtı (yüzüyor mu, su nerede, halka nerede) düz çizimle gösterilir. Yalnız çizim; karar yok.
(() => {
  'use strict';
  const ink = '#10364b', water = '#37bfe0', paper = '#fffced', gold = '#ffc13a';
  window.SINK_2D = ({ g, W, H, s, q, R }) => {
    const J = window.SINK_JOBS, B = window.SINK_BENCH;
    const at = key => [B[key][3] * W, B[key][4] * H];
    const rect = (x, y, w, h, fill, line = ink) => { g.fillStyle = fill; g.fillRect(x, y, w, h); if (line) { g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(x, y, w, h); } };
    const text = (str, x, y, size = 17, color = ink) => { g.fillStyle = color; g.font = 'bold ' + size + 'px system-ui'; g.textAlign = 'center'; g.fillText(str, x, y); g.textAlign = 'left'; };
    const ball = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = fill; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); };
    const line = (x1, y1, x2, y2, color = ink, width = 4) => { g.strokeStyle = color; g.lineWidth = width; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
    // Üstü açık kap; level 0..1 sıvı yüksekliği.
    const vessel = (x, y, w, h, level, fill = water) => {
      if (level > 0) rect(x - w / 2, y + h * (1 - level), w, h * level, fill, null);
      line(x - w / 2, y, x - w / 2, y + h); line(x - w / 2, y + h, x + w / 2, y + h); line(x + w / 2, y + h, x + w / 2, y);
    };
    // Koyu sıvının üstünde de okunan etiket: açık zemin, koyu yazı.
    const tag = (str, x, y) => { g.font = 'bold 17px system-ui'; const w = g.measureText(str).width + 14; rect(x - w / 2, y - 18, w, 24, paper, null); text(str, x, y); };
    const flagY = { float: .08, stay: .5, sink: .9 };
    const PAINT = ['#2f9e8f', '#d9754c', '#6f78c9', '#c9a13b', '#b35c8d'];
    const base = H - 135;
    // tank ve içindeki cisim: where null ise cisim yukarıda bekler
    const tank = (cx, top, w, h, where, label, fill = water) => {
      vessel(cx, top, w, h, .88, fill);
      const y = where ? top + h * (.12 + .84 * flagY[where]) : top - 30;
      rect(cx - 28, y - 18, 56, 36, gold); if (label) text(label, cx, y - 26);
    };

    switch (q.kind) {
      case 'site': { // kavanozun kapalı olduğu ekranlar: sayı yazarken ve sonuç tablosunda
        const x = W * .42, top = H * .2, h = base - top, shown = s.step === 'observe';
        vessel(x, top, 260, h, .88); text(q.liquid.name, x, top - 14);
        const here = shown ? -1 : Number(s.step[1]);
        q.objects.forEach((o, i) => {
          if (!shown && i !== here) return;
          const px = shown ? x - 80 + i * 80 : x, py = shown ? top + h * (.12 + .84 * flagY[o.result]) : top - 52;
          rect(px - 24, py - 24, 48, 48, PAINT[i]); text(String(i + 1), px, py + 7, 19, '#fff');
        });
        break;
      }
      case 'cut': {
        const y = H * .2, x0 = at('mark1')[0] - W * .09, x1 = at('mark9')[0] + W * .09, mark = s.mark || s.gone;
        if (s.step === 'saw') {
          rect(x0, y, x1 - x0, 46, '#c9864a');
          if (mark) rect(x0, y, at('mark' + mark)[0] - x0, 46, gold);
          for (let n = 1; n < 10; n++) { const x = at('mark' + n)[0]; line(x, y, x, at('mark' + n)[1] - 26, mark === n ? '#d8402b' : ink, mark === n ? 5 : 2); }
          text(q.name + ' · ' + q.barV + ' cm³', (x0 + x1) / 2, y - 12);
        } else tank(W * .45, H * .2, 240, base - H * .2, s.step === 'observe' ? q.result : null, q.name);
        break;
      }
      case 'sort': {
        q.bins.forEach((b, i) => { const [x, y] = at('bin' + i); rect(x - 62, y - 66, 124, 40, '#b98552'); text(b.name, x, y - 74); });
        q.parcels.forEach((p, i) => {
          const home = at('parcel' + i), bin = s.placed[i] === null ? null : at('bin' + s.placed[i]);
          const [x, y] = bin ? [bin[0] + (i - 1) * 34, bin[1] - 46] : [home[0], home[1] - 62];
          const size = bin ? 30 : 56;
          rect(x - size / 2, y - size / 2, size, size, PAINT[i]);
          text(String(i + 1), x, y + 6, 18, '#fff');
          if (s.sel === i && !bin) { g.strokeStyle = '#d8402b'; g.lineWidth = 4; g.strokeRect(x - 34, y - 34, 68, 68); }
        });
        break;
      }
      case 'layer': {
        const tx = s.step === 'layer' ? at('slot0')[0] : W * .46, top = H * .12, h = base - top, third = h / 3;
        const shown = s.step === 'layer' ? s.slots : q.order;
        vessel(tx - (s.step === 'layer' ? 110 : 0), top, 120, h, 0);
        for (const n of [1, 2]) line(tx - (s.step === 'layer' ? 170 : 60), top + n * third, tx - (s.step === 'layer' ? 50 : -60), top + n * third, ink, 1);
        const cx = tx - (s.step === 'layer' ? 110 : 0);
        shown.forEach((li, n) => { if (li === null) return; rect(cx - 58, top + n * third, 116, third, q.liquids[li].color, null); tag(q.liquids[li].name, cx, top + n * third + third / 2 + 6); });
        if (s.step === 'layer') q.liquids.forEach((l, i) => { if (s.slots.includes(i)) return; const [x, y] = at('cup' + i); vessel(x, y - 110, 62, 78, .7, l.color); if (s.sel === i) { g.strokeStyle = '#d8402b'; g.lineWidth = 4; g.strokeRect(x - 40, y - 118, 80, 92); } });
        else { const where = s.step === 'observe' ? q.rest : null; const y = where === null ? top - 20 : [top + 16, top + third, top + 2 * third, top + h - 16][where]; ball(cx, y, 15, '#c9864a'); }
        break;
      }
      case 'proof': {
        const tankStep = s.step !== 'proof';
        if (tankStep) { tank(W * .45, H * .2, 240, base - H * .2, s.step === 'observe' ? q.result : null, q.samples[s.sample ?? q.answer].letter); break; }
        q.samples.forEach((x, i) => { const [px, py] = at('sample' + i), side = 24 + Math.cbrt(x.v) * 9; rect(px - side / 2, py - 40 - side, side, side, PAINT[i]); text(x.letter, px, py - 40 - side / 2 + 6, 20, '#fff'); });
        break;
      }
      case 'tool': {
        const p = J.piece(s, q);
        if (s.step === 'tvessel') q.vessels.forEach((v, i) => { const [x, y] = at('vessel' + i), w = 30 + v.width * 14, h = 50 + v.cap * .4; vessel(x, y + 40, w, h, 0); });
        else if (s.step === 'twater') q.waters.forEach((w, i) => { const [x, y] = at('water' + i); vessel(x, y - 150, 80, 110, Math.min(.95, .12 + w / 260)); });
        else {
          const x = W * .5, top = H * .22, h = base - top, poured = q.waters[s.job.water ?? q.water];
          const floating = p.result === 'float' && s.job.push !== 'rod';
          const dipped = s.step !== 'tdip';
          vessel(x, top, 170, h, Math.min(.85, .25 + poured / 500 + (dipped ? .1 : 0)));
          const surface = top + h * (1 - Math.min(.85, .25 + poured / 500 + .1)), r = 14 + p.width * 3;
          const y = !dipped ? top - r - 14 : floating ? surface : s.job.push === 'rod' ? surface + r + 16 : top + h - r - 3;
          ball(x, y, r, p.result === 'float' ? '#c9864a' : '#6b6f78');
          if (s.job.push === 'rod') line(x, top - 46, x, y - r, '#8a5a30', 7);
          if (!dipped) line(x, top - 46 - r, x, y - r, ink, 2);
          if (dipped) text(s.step === 'observe' ? p.name : floating ? p.name + ': yüzüyor' : p.name + ': suyun altında', x, top - 14);
        }
        break;
      }
      case 'audit': {
        if (s.step === 'arow' || s.step === 'acell' || s.step === 'afix') {
          q.rows.forEach((r, i) => { const [x, y] = at('row' + i), side = 26 + Math.cbrt(r.after - r.before) * 9; rect(x - side / 2, y - 36 - side, side, side, PAINT[i]); text(String(i + 1), x, y - 36 - side / 2 + 6, 18, '#fff'); });
          break;
        }
        const r = q.rows[q.row], x = W * .4, top = H * .16, h = base - top, done = s.step === 'observe', tested = done || !!s.job.tested;
        const said = done ? q.fix : s.job.fix, max = Math.max(r.after, r.before + (q.cell === 'v' ? Number(said) || 0 : 0)) * 1.15;
        const seat = { float: .24, stay: .55, sink: .9 };
        let level = .74, ring, obj = null;
        if (q.cell === 'v') { level = (tested ? r.after : r.before) / max; ring = top + h * (1 - (r.before + Number(said)) / max); if (tested) obj = top + h - 20; }
        else {
          const go = q.cell === 'place' ? q.result : said > q.d ? 'float' : said < q.d ? 'sink' : 'stay';
          ring = top + h * seat[q.cell === 'place' ? said : 'stay'];
          if (tested && !(q.cell === 'place' && !done)) obj = top + h * seat[go];
        }
        vessel(x, top, 150, h, level, q.cell === 'd' ? '#a86cc4' : water);
        line(x - 88, ring, x + 88, ring, gold, 6); text('beklenen', x + 132, ring + 5);
        const side = 34;
        rect(x - side / 2, (obj ?? top - 30) - side / 2, side, side, PAINT[q.row]);
        break;
      }
      case 'crane': {
        const blocks = s.job.blocks || [], up = s.step === 'observe' || !!s.job.lifted;
        const got = J.total(s), want = q.answer, tilt = up ? Math.max(-1, Math.min(1, (got - want) / want)) * 40 : 0;
        const x = W * .42, y = H * .34;
        line(x - 190, y - tilt, x + 190, y + tilt, '#8a5a30', 14); line(x, y, x, y + 130); rect(x - 40, y + 128, 80, 14, ink);
        rect(x - 180, y - tilt - 62, 90, 56, '#6f78c9'); text('etiket', x - 135, y - tilt - 70);
        blocks.forEach((b, i) => { const side = 18 + Math.cbrt(b) * 6; rect(x + 80 + (i % 3) * 44, y + tilt - 8 - side - Math.floor(i / 3) * 42, side, side, gold); text(String(b), x + 80 + (i % 3) * 44 + side / 2, y + tilt - 12 - Math.floor(i / 3) * 42 - side / 2 + 8, 13); });
        break;
      }
      case 'equal': {
        const d = J.doubled(s, q), filling = s.step === 'fill' || s.step === 'erank';
        q.liquids.forEach((l, i) => {
          const [x] = at('cyl' + i), top = H * .3, h = H * .32;
          const v = s.step === 'fill' ? J.fills(s)[i] : s.step === 'eplace' || s.step === 'observe' ? (i === d ? q.line * 2 : q.line) : q.line;
          vessel(x, top, 70, h, v / 80 > 1 ? 1 : v / 80, l.color || water);
          if (filling) line(x - 45, top + h * (1 - q.line / 80), x + 45, top + h * (1 - q.line / 80), '#d8402b', 3);
          text(l.name + (s.step === 'fill' ? '' : ' · ' + (s.step === 'eplace' && i === d ? l.m * 2 : l.m) + ' g'), x, top - 8);
        });
        break;
      }
      case 'bath': {
        if (s.step === 'bath') q.liquids.forEach((l, i) => { const [x, y] = at('can' + i); vessel(x, y - 100, 56, 68, s.job.poured === i ? .15 : .75, l.color); });
        const l = q.liquids[s.job.poured ?? q.answer], poured = s.step !== 'bath' || (s.job.poured !== null && s.job.poured !== undefined);
        const x = W * .42, top = H * .45, h = base - top;
        vessel(x, top, 300, h, poured ? .85 : 0, l.color);
        [q.a, q.b, q.c].forEach((o, i) => {
          const shown = poured && (i < 2 || s.step !== 'bath'), answered = i < 2 || s.step === 'observe' || s.err === 'E_BATH_THIRD';
          if (i === 2 && !shown) return;
          const where = o.d < l.d ? 'float' : o.d === l.d ? 'stay' : 'sink';
          const px = x - 100 + i * 100, py = !shown || !answered ? top - 22 : top + h * (.15 + .8 * flagY[where]);
          ball(px, py, 17, PAINT[i]); text(String(i + 1), px, py + 6, 16, '#fff');
        });
        break;
      }
      case 'box': {
        const box = J.boxOf(s, q), seen = q.way === 'bpredict' && s.job.seen, test = s.job.test;
        const tried = s.step === 'observe' || seen, past = test && s.step === 'bbuild';
        const note = (lines, x, y, w) => { rect(x - w / 2, y, w, lines.length * 20 + 6, paper); lines.forEach((t, i) => text(t, x, y + 20 + i * 20, 16)); };
        const skin = (p, x, y, w, hh) => {
          if (p.mat === 'iron') { rect(x, y, w, hh, '#3f464f'); rect(x + w * .2, y - 5, w * .15, 5, '#9aa4ad', null); rect(x + w * .65, y - 5, w * .15, 5, '#9aa4ad', null); return; }
          rect(x, y, w, hh, p.mat === 'air' ? '#e9fbff' : p.mat === 'frame' ? '#dfe5ea' : p.mat === 'water' ? '#2f8fe0' : p.color);
          if (p.mat === 'wood') for (const f of [.3, .6, .82]) line(x + 3, y + hh * f, x + w - 3, y + hh * (f - .08), '#6e3f18', 2);
          if (p.mat === 'cork') for (let i = 0; i < w / 5; i++) rect(x + 4 + i * 5, y + 5 + (i * 13) % (hh - 12), 3, 3, i % 2 ? '#8a6030' : '#fff0cc', null);
          if (p.mat === 'sand') for (let i = 8; i < w; i += 9) line(x + i, y, x + i, y + hh, '#a8823f', 1);
          if (p.mat === 'gravel') for (let i = 0; i < w / 7; i++) ball(x + 7 + i * 7, y + 8 + (i * 11) % (hh - 14), 3, '#c8c9cc');
          if (p.mat === 'air') rect(x + 5, y + 5, w - 10, hh - 10, '#bfeaf6', null);
        };
        const u = W * .13, unit = p => J.wide(p) * u;
        // Kutu: x merkez, y taban
        const crate = (cx, bottom, list, sealed, scale = 1) => {
          const w = 2 * u * scale, h2 = 44 * scale;
          rect(cx - w / 2, bottom - 10 * scale, w, 10 * scale, '#8a5a30');
          J.layout(q, list).forEach(g2 => { const p = q.parts[g2.i]; for (let k = 0; k < g2.n; k++) skin(p, cx + (g2.from + k * J.wide(p)) * u * scale + 1, bottom - 10 * scale - h2, unit(p) * scale - 2, h2); });
          if (q.cargo) { rect(cx - w / 2 + 4, bottom - 10 * scale - h2 - 20 * scale, 40 * scale, 20 * scale, ink); ball(cx - w / 2 + 4 + 20 * scale, bottom - 10 * scale - h2 - 10 * scale, 6 * scale, '#8fd3e8'); }
          if (sealed) { line(cx - w / 2, bottom, cx - w / 2, bottom - h2 - 22 * scale, '#6e4a22', 4); line(cx + w / 2, bottom, cx + w / 2, bottom - h2 - 22 * scale, '#6e4a22', 4); line(cx - w / 2, bottom - h2 - 22 * scale, cx + w / 2, bottom - h2 - 22 * scale, '#6e4a22', 6); }
        };
        const shell = () => (q.cargo ? 'gövde + kamera ' : 'gövde ') + (q.base.m + (q.cargo?.m || 0)) + ' g · ' + (q.base.v + (q.cargo?.v || 0)) + ' cm³';
        const notes = (cx, y, list) => J.layout(q, list).forEach((g2, n, all) => { const p = q.parts[g2.i], times = g2.n > 1 ? g2.n + '×' : ''; note([times + p.m + ' g', times + p.v + ' cm³'], cx + (n - (all.length - 1) / 2) * 84, y, 76); });
        const list = seen ? seen.box : box, bx = W * .27, by = H * .42;
        if (!tried) { crate(bx, by, box, s.step !== 'bbuild'); note([shell()], bx, by + 6, 230); notes(bx, by - 118, box); }
        const two = !!q.also;
        [q.liquid, ...(two ? [q.also.liquid] : [])].forEach((l, i) => {
          const cx = W * (two ? .6 + i * .22 : .66), top = H * .2, w = two ? W * .2 : W * .34, h = H * .42, r = seen ? seen.r : test && (i ? test.r2 : test.r);
          vessel(cx, top, w, h, .82, l.color); note([l.name, l.m + ' g · ' + l.v + ' cm³'], cx, top - 54, Math.min(170, w));
          if ((tried || past) && r) { const sc = past ? .45 : two ? .55 : .9, y = top + h * { float: .34, stay: .66, sink: .98 }[r]; crate(cx, y, list, true, sc); if (past) tag('son deneme', cx, y - 52 * sc - 12); else if (!i) { if (two) { note([shell()], bx, by + 6, 230); notes(bx, by - 60, list); } else { note([shell()], cx, top + h + 6, 230); notes(cx, top + h + 40, list); } } }
        });
        if (q.way !== 'bpredict') q.parts.forEach((p, i) => { if (box.filter(x => x === i).length >= p.n) return; const [x, y] = at('part' + i), w = Math.max(14, unit(p) * .8); skin(p, x - w / 2, y - 96, w, 30); note([p.m + ' g', p.v + ' cm³'], x, y - 62, 76); });
        break;
      }
      case 'sieve': {
        const plan = q.way === 'splan', ask = q.way === 'spick', view = s.job.seen;
        let l = J.sieveLiquid(s, q), rest = J.left(s, q), picked = [];
        if (ask) { l = view ? q.liquids[view.set % q.liquids.length] : null; picked = view ? view.picked : s.job.picked || []; }
        if (plan) { l = view ? q.liquids[view.plan[view.fail === 'ok' ? view.plan.length - 1 : view.fail]] : null; if (view) for (let n = 0; n < (view.fail === 'ok' ? view.plan.length - 1 : view.fail); n++) rest = rest.filter(i => !J.floating(q, rest, q.liquids[view.plan[n]]).includes(i)); }
        const x = W * .55, top = H * .16, w = W * .3, h = H * .46, up = l ? J.floating(q, rest, l) : [];
        vessel(x, top, w, h, l ? .84 : 0, l?.color);
        tag(l ? l.name : 'kova boş', x, top - 8);
        const piece = (i, px, py, r = 11) => { if (i === 1) ball(px, py, r, q.kinds[i].color); else if (i === 2) { g.beginPath(); g.moveTo(px, py - r - 2); g.lineTo(px + r + 2, py); g.lineTo(px, py + r + 2); g.lineTo(px - r - 2, py); g.closePath(); g.fillStyle = q.kinds[i].color; g.fill(); g.lineWidth = 2; g.strokeStyle = ink; g.stroke(); } else rect(px - r, py - r, 2 * r, 2 * r, q.kinds[i].color); };
        rest.forEach((i, n) => {
          const k = q.kinds[i], same = l && k.m * l.v === l.m * k.v;
          let y = up.includes(i) ? top + h * .2 : same ? top + h * .58 : top + h - 16;
          if (ask && !l && picked.includes(i)) y = top - 34;
          if (s.job.next && (s.job.mark || []).includes(i)) y = top - 34;
          for (let j = 0; j < k.n; j++) piece(i, x - w / 2 + 24 + (n * k.n + j) * ((w - 48) / Math.max(1, rest.length * k.n - 1)), y + (j % 2) * 3);
        });
        // Tekneler: her türün adı ve sayıları
        q.kinds.forEach((k, i) => { const cx = W * .86, cy = H * (.14 + i * .21); rect(cx - 78, cy, 156, 84, paper); piece(i, cx - 58, cy + 22); text(k.name, cx + 10, cy + 22, 14); text(k.m + ' g · ' + k.v + ' cm³', cx, cy + 46, 15); if (!rest.includes(i)) for (let j = 0; j < k.n; j++) piece(i, cx - 26 + j * 26, cy + 68, 9); });
        const jug = (li, key, no) => { const [px, py] = at(key), lq = q.liquids[li]; vessel(px, py - 120, 66, 90, .86, lq.color); rect(px - 29, py - 74, 58, 40, paper); text(lq.m + ' g', px, py - 58, 15); text(lq.v + ' cm³', px, py - 40, 15); };
        if (plan) (view && s.step === 'observe' ? view.plan : J.planOf(s, q)).forEach((li, n) => jug(li, 'step' + n, n + 1));
        else if (ask) { const li = q.liquids.indexOf(J.askOf(s, q)); jug(li, 'jug0'); tag(q.liquids[li].name, at('jug0')[0], at('jug0')[1] - 128); }
        else q.liquids.forEach((lq, i) => jug(i, 'jug' + i));
        if (ask) q.kinds.forEach((k, i) => { if (picked.includes(i)) return; const [px, py] = at('kind' + i); piece(i, px, py - 56, 16); });
        if (s.job.full) for (let n = 0; n < 14; n++) rect(x + w * .2 + (n % 5) * 9, top + h - 10 - (n % 3) * 5, 7, 7, '#fff');
        if (q.salt) { const [px, py] = at('salt0'); rect(px - 22, py - 80, 44, 46, paper); text('tuz', px, py - 52, 16); }
        break;
      }
      case 'cold': { // donma tezgâhı: düğmelerin yerleriyle aynı düzende düz çizim
        const seen = s.job.seen, pick = seen ? seen.pick : J.coldPick(s, q), ice = J.ICE, floor = H * .8, hh = H * .42;
        const px = x => (x + 4.65) / 6.2 * W, frost = '#eaf6ff';
        const jar = (x, w, level, max, fill, label) => { const h = level / max * hh; rect(px(x) - w / 2, floor - h, w, h, fill, null); vessel(px(x), floor - hh, w, hh, 0); if (label) tag(label, px(x), floor + 26); };
        if (q.ask === 'fill' || q.ask === 'mark' || q.ask === 'melt') {
          const max = q.ask === 'fill' ? q.cap : q.ask === 'mark' ? 120 : 180, water = q.ask === 'fill' ? (pick === null ? 0 : q.opts[pick]) : q.water;
          const level = q.ask === 'melt' ? (seen ? q.ice * ice : q.ice) : seen ? water / ice : water, solid = q.ask === 'melt' ? !seen : !!seen;
          jar(-2.3, W * .16, level, max, solid ? frost : '#37bfe0', solid ? 'buz' : 'su');
          if (pick !== null) { const y = floor - q.opts[pick] / max * hh; line(px(-2.3) - W * .1, y, px(-2.3) + W * .1, y, '#e0562b', 5); }
          if (q.ask === 'fill') tag('şişe ' + q.cap + ' cm³', px(-3.6), floor - hh);
        } else if (q.ask === 'mass') {
          jar(-3.3, W * .09, seen ? q.water / ice : q.water, 60, seen ? frost : '#37bfe0', seen ? 'buz' : 'su ' + q.water + ' g');
          tag('kefe: ' + (seen ? pick : pick ?? 0) + ' g', px(-1.4), floor + 26);
          line(px(-3.3), floor + 40, px(-1.4), floor + 40 + (seen ? Math.max(-20, Math.min(20, (pick - q.answer) * 3)) : 0), ink, 7);
        } else if (q.ask === 'tank') {
          jar(-2.9, W * .1, q.water, q.water, seen ? frost : '#37bfe0', 'boru ' + q.water + ' cm³');
          if (pick !== null) { const v = q.opts[pick], need = q.water / ice - q.water, h = 12 + v * 2.4, top = floor - hh - h; if (seen) rect(px(-2.9) - 30, top + h * (1 - Math.min(1, need / v)), 60, h * Math.min(1, need / v), frost, null); vessel(px(-2.9), top, 60, h, 0); if (seen && v < need) rect(px(-2.9) - 14, top - 16, 28, 14, frost); }
        } else if (q.ask === 'jars' || q.ask === 'nets') {
          q.jars.forEach((j, i) => {
            const jars = q.ask === 'jars', x = jars ? -3.6 + i * 1.35 : -3.9 + i * 1.75, grows = j.solid < j.liquid;
            const fill = jars ? ((pick || []).includes(i) ? .84 : 1) : .92, level = jars && seen ? fill * j.liquid / j.solid : fill, w = W * (jars ? .1 : .14);
            jar(x, w, level, 1.1, j.color, j.name);
            if (jars && seen && level > 1.02) rect(px(x) - w / 2 - 10, floor - hh, w + 20, 16, j.color);
            if (!jars) { const n = (seen ? pick : s.job.net)?.[i]; if (n !== undefined) { const y = floor - hh * (n === 0 ? .75 : .08); line(px(x) - w / 2, y, px(x) + w / 2, y, ink, 6); } if (seen) for (let k = 0; k < 4; k++) rect(px(x) - 34 + k * 18, grows ? floor - hh * fill / 1.1 : floor - 16, 14, 14, frost); }
          });
        } else {
          const x = px(-1.65), w = W * .5, ys = [floor - hh + 14, floor - hh * .52, floor - 18];
          rect(x - w / 2, floor - hh, w, hh, water);
          const slab = seen ? 0 : s.job.ice, fish = seen ? pick[1] : s.job.fish;
          if (slab !== undefined) rect(x - w / 2, ys[slab] - 16, w, 32, frost);
          if (fish !== undefined) { ball(x + 50, ys[fish], 15, '#f08a2a'); rect(x + 18, ys[fish] - 9, 18, 18, '#f08a2a', null); }
        }
        break;
      }
      case 'drop': {
        const x = W * .36, top = H * .1, h = H * .72 - top - 46, third = h / 3, y = [top + 14, top + third, top + 2 * third, top + h - 14];
        q.liquids.forEach((l, i) => { rect(x - 80, top + i * third, 160, third, l.color, null); tag(l.name, x, top + i * third + third / 2 + 6); });
        vessel(x, top - 6, 160, h + 6, 0);
        const set = J.beadsOf(s, q), size = b => 7 + Math.cbrt(b.v) * 3.4;
        if (s.step !== 'observe') { const ry = y[q.targets[s.step === 'drop' ? 0 : 1]]; line(x - 104, ry, x + 104, ry, gold, 7); text('halka', x - 134, ry + 5); }
        (s.job.placed || []).forEach((i, n) => ball(x - 44 + n * 88, y[set[i].rest], size(set[i]), set[i].color));
        const gone = s.job.fell;
        if (gone && s.step === 'drop') { ball(x + 112, y[gone.rest], size(gone), gone.color); text('düşen', x + 160, y[gone.rest] + 5); }
        set.forEach((b, i) => { if ((s.job.placed || []).includes(i)) return; const [px, py] = at('item' + i); ball(px, py - 40, size(b), b.color); });
        break;
      }
    }
  };
})();
