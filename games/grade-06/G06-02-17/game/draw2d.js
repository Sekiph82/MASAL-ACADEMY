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
        const box = J.boxOf(s, q), slot = k => [at('in' + k)[0], at('in' + k)[1] - 42];
        const piece = (x, y, p, size = 46) => { if (/Demir/.test(p.name)) rect(x - size * .34, y - size / 2, size * .68, size, p.color); else if (/hazne|boş/i.test(p.name)) { rect(x - size / 2, y - size / 2, size, size, paper); rect(x - size / 2 + 9, y - size / 2 + 9, size - 18, size - 18, p.color, null); } else rect(x - size / 2, y - size / 2, size, size, p.color); };
        // Gövde ve yuvalar
        const x0 = slot(0)[0] - 40, x1 = slot(1)[0] + 40, y0 = Math.min(...[...Array(q.slots).keys()].map(k => slot(k)[1])) - 34, y1 = slot(0)[1] + 34;
        for (let k = 0; k < q.slots; k++) { const [x, y] = slot(k); rect(x - 30, y - 30, 60, 60, box[k] === undefined ? '#e7f3f6' : paper); if (box[k] !== undefined) piece(x, y, q.parts[box[k]]); }
        rect(x0, y1, x1 - x0, 30, '#b98552'); text(q.cargo ? 'gövde + ' + q.cargo.name.toLowerCase() : 'gövde', x1 - (q.cargo ? 62 : 32), y1 + 21, 16);
        line(x0, y0, x0, y1); line(x1, y0, x1, y1);
        q.parts.forEach((p, i) => { if (box.filter(x => x === i).length >= p.n) return; const [x, y] = at('part' + i); piece(x, y - 52, p, 40); });
        // Deneme kavanozları
        const test = s.job.test;
        [q.liquid, ...(q.also ? [q.also.liquid] : [])].forEach((l, i) => {
          const cx = W * (q.also ? .62 + i * .2 : .72), top = H * .2, w = q.also ? W * .15 : W * .24, h = H * .4, r = test && (i ? test.r2 : test.r);
          vessel(cx, top, w, h, .86, l.color); tag(l.name, cx, top - 10);
          const y = r ? top + h * { float: .16, stay: .55, sink: .9 }[r] : top - 62;
          if (r) { rect(cx - 30, y - 20, 60, 40, '#8a5a30'); line(cx - 30, y - 6, cx + 30, y - 6, gold); line(cx - 30, y + 7, cx + 30, y + 7, gold); }
        });
        break;
      }
      case 'sieve': {
        const x = W * .36, top = H * .12, w = W * .34, h = H * .35, l = J.sieveLiquid(s, q), rest = J.left(s, q), up = l ? J.floating(q, rest, l) : [];
        vessel(x, top, w, h, l ? .86 : 0, l?.color);
        tag(l ? l.name : 'kova boş', x, top - 8);
        const piece = (i, px, py) => { if (i % 2) ball(px, py, 11, q.kinds[i].color); else rect(px - 11, py - 11, 22, 22, q.kinds[i].color); };
        rest.forEach((i, n) => {
          const k = q.kinds[i], same = l && k.m * l.v === l.m * k.v, y = up.includes(i) ? top + h * .15 : same ? top + h * .55 : top + h - 15;
          for (let j = 0; j < k.n; j++) piece(i, x - w / 2 + 24 + (n * k.n + j) * ((w - 48) / Math.max(1, rest.length * k.n - 1)), y + (j % 2) * 3);
        });
        (s.job.out || []).forEach((i, t) => { const cx = W * .7, cy = H * (.2 + t * .15); rect(cx - 62, cy - 10, 124, 30, paper); for (let j = 0; j < q.kinds[i].n; j++) piece(i, cx - 30 + j * 30, cy + 2); text(q.kinds[i].name, cx, cy + 38, 15); });
        q.liquids.forEach((lq, i) => { const [px, py] = at('jug' + i); vessel(px, py - 98, 46, 66, .7, lq.color); tag(String.fromCharCode(65 + i), px, py - 62); });
        if (q.salt) { const [px, py] = at('salt0'); rect(px - 22, py - 80, 44, 50, paper); text('tuz', px, py - 50, 16); }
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
