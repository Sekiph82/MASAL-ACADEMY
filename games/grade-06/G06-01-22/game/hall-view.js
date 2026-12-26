// Takım Menajeri — L05 sahnesi: oyuncular salonda durur, çocuk onları taşır; pota hep görünür.
// Koşullar sahnededir: kenarda sargılı oturanlar, rakip savunmanın durduğu yerler, forma numaraları,
// elinde top ya da yanında şişe olan, duvardaki iş listesi. Yalnız görünüm: durum hall5.js kurallarındadır.
(() => {
  'use strict';
  window.TM_HALL_VIEW = (C) => {
    const { R, K, api, t, el, btn, face, board, controls, world, coach, g, sx, sy, view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick } = C;
    const BENCH = { diken: 62, sirik: 160, komur: 258, zipir: 356 }, ZONE = { far: 580, line: 768, near: 956 };
    /** Aynı noktadaki oyuncuların dizilişi: [yatay kayma, arka sıra mı]. */
    const SPOTS = [[[0, 0]], [[-62, 0], [62, 0]], [[-106, 0], [0, 1], [106, 0]], [[-122, 0], [-44, 1], [44, 0], [122, 1]]];
    const BACK = 128, RIM = { x: 1044, y: 294 }, FLY = 780, AFTER = 360;
    let anim = null, seenRun = -1, seenShot = -1, seenRival = -1, bookClosed = -1, book = null;

    const S = () => K().S;
    const active = () => !!S() && !S().done && !!S().task.hall;
    const st = () => S().task.steps[0];

    /** Sahne sağda tabela sütununa yer bırakır; zemin alt şeridin hemen üstünde. */
    function layout(w, h) {
      if (!active()) return null;
      const floorAt = h - 68, s = Math.min((w - 204) / 1140, floorAt / (R.COURT.floorY - 90));
      return { s, ox: Math.max(0, (w - 204 - 1140 * s) / 2), floorAt };
    }

    /** Her oyuncunun sahadaki yeri (dünya x), arka sırada olup olmadığı. */
    function places() {
      const h = S().h, plan = h.phase === 'book' || (st().kind === 'book') ? {} : h.plan, out = {};
      for (const p of R.IDS) {
        const z = plan[p];
        if (!z) { out[p] = { x: BENCH[p], back: 0, zone: null, gap: 98, size: 0.84 }; continue; }
        const group = R.IDS.filter((id) => plan[id] === z), [dx, back] = SPOTS[group.length - 1][group.indexOf(p)];
        out[p] = { x: ZONE[z] + dx, back, zone: z, gap: group.length > 1 ? 112 : 150, rows: group.length > 2, size: group.length > 2 ? 0.8 : 1 };
      }
      return out;
    }
    const unit = (p) => courtK(p) / view().s; // sanat pikseli → dünya
    const height = (p, pose = 'ready') => (ART[p]?.[pose]?.h || 420) * courtK(p);

    // ---------------------------------------------------------------- canlandırma
    function start(kind, balls) {
      if (quick() || !balls.length) return;
      const a = anim = { kind, balls, t0: null, time: 0, end: Math.max(...balls.map((b) => b.at)) + FLY + AFTER + 250 };
      sounds.release();
      let loud = true;
      const tick = (ts) => {
        if (anim !== a) return;
        a.t0 ??= ts;
        a.time = ts - a.t0;
        for (const b of balls) if (loud && !b.heard && a.time >= b.at + FLY) { b.heard = true; if (b.r === 2) sounds.net(); else if (b.r === 1) sounds.rim(); else sounds.floor(); }
        C.draw(); tickBook();
        if (a.time < a.end) return requestAnimationFrame(tick);
        // yardımcının antrenmanı durdurulana dek döner
        if (a.kind === 'assist' && active() && S().h.phase === 'run') { a.t0 = null; loud = false; return requestAnimationFrame(tick); }
        anim = null;
        C.render();
      };
      requestAnimationFrame(tick);
    }
    const from = (at, p) => ({ x: at.x + 22, y: R.PLAYERS[p].y - (at.back ? BACK : 0) });
    function practice(kind, rows) {
      const at = places(), balls = [];
      // oyuncular sırayla birer top atar
      for (let k = 0; k < 10; k++) rows.forEach((row, i) => balls.push({ p: row.p, k, r: row.shots[k].r, from: from(at[row.p], row.p), at: (k * rows.length + i) * (rows.length > 2 ? 85 : 130) }));
      start(kind, balls);
    }
    function sync() {
      if (!active()) { anim = null; return; }
      const s = S(), v = s.variant, h = s.h, x = st();
      if (anim?.kind === 'assist' && h.phase !== 'run') anim = null;
      if (s.task.kind === 'hallMatch' && h.phase === 'set' && !Object.keys(h.plan).length && seenRival !== v) {
        seenRival = v;
        // rakip koşar, zıplar, atar
        start('rival', [{ r: 2, from: { x: 800, y: 420 }, at: 1100 }]);
      }
      if (h.phase === 'run' && !anim) {
        const rows = R.IDS.filter((p) => h.plan[p]).map((p) => ({ p, shots: Array.from({ length: 10 }, (_, i) => ({ r: (i * 3 + p.length) % 3 })) }));
        practice('assist', rows);
      }
      if (h.ran && x.kind !== 'book' && seenRun !== v) { seenRun = v; practice('practice', h.ran.rows); }
      if (h.made !== null && seenShot !== v) {
        seenShot = v;
        start('shot', [{ p: h.pick, r: h.made ? 2 : 1, from: from(places()[h.pick], h.pick), at: 300 }]);
      }
    }
    /** Topun o andaki yeri: el → pota; sonra fileden düşer, çemberden sekerek döner ya da boşa düşer. */
    function ballAt(b, time) {
      const u = (time - b.at) / FLY;
      if (u < 0) return null;
      const end = b.r === 2 ? { x: RIM.x, y: RIM.y - 12 } : b.r === 1 ? { x: 982, y: RIM.y - 14 } : { x: 945, y: 380 };
      if (u <= 1) {
        const c = { x: (b.from.x + end.x) / 2, y: b.r ? 20 : 90 }, v = 1 - u;
        return { x: v * v * b.from.x + 2 * v * u * c.x + u * u * end.x, y: v * v * b.from.y + 2 * v * u * c.y + u * u * end.y, a: 1 };
      }
      const w = (time - b.at - FLY) / AFTER;
      if (w > 1) return null;
      const to = b.r === 2 ? { x: RIM.x, y: 470 } : b.r === 1 ? { x: 880, y: 430 } : { x: 915, y: 620 };
      return { x: end.x + (to.x - end.x) * w, y: end.y + (to.y - end.y) * w * w - (b.r === 1 ? Math.sin(w * Math.PI) * 60 : 0), a: 1 - w * 0.5 };
    }

    // ---------------------------------------------------------------- kanvas
    function ring(x, y, colour, s) {
      g.strokeStyle = colour; g.lineWidth = 7 * s; g.beginPath(); g.ellipse(x, y, 62 * s, 16 * s, 0, 0, 7); g.stroke();
    }
    function draw() {
      const s = view().s, h = S().h, at = places(), x = st(), floor = view().floor;
      const marked = h.mark || { bad: [], need: [] };
      // atış bölgeleri ve rakip savunma
      for (const [z, c] of Object.entries(ZONE)) {
        g.fillStyle = 'rgba(255,255,255,.3)';
        g.beginPath(); g.ellipse(sx(c), floor - 4, 80 * s, 13 * s, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * s; g.stroke();
      }
      Object.keys(ZONE).filter((z) => z !== x.open).forEach((z, i) => sprite(`rival-${i + 2}`, sx(ZONE[z] + 12), floor - 46 * s, 232 * s));
      if (anim?.kind === 'rival') {
        const run = Math.min(1, anim.time / 850), jump = Math.max(0, Math.min(1, (anim.time - 850) / 500));
        const bob = run < 1 ? Math.abs(Math.sin(anim.time / 75)) * 16 : Math.sin(jump * Math.PI) * 90;
        const fx = 1010 - 240 * run, fy = floor - 4 - bob * s;
        sprite('rival-1', sx(fx), fy, 250 * s);
        if (anim.time < 1100) drawBall(fx - 40, run < 1 ? 560 - Math.abs(Math.sin(anim.time / 110)) * 110 : 420 - bob, anim.time / 90, 1);
      }
      const order = R.IDS.slice().sort((a, b) => at[b].back - at[a].back || at[a].x - at[b].x);
      for (const p of order) {
        const q = at[p], hurt = x.rest.includes(p), back = q.back ? BACK * s : 0, px = sx(q.x), foot = floor - back;
        const throwing = anim && anim.balls.some((b) => b.p === p && anim.time >= b.at - 60 && anim.time < b.at + 240);
        const happy = h.made && h.pick === p && !anim;
        if (marked.need.includes(p)) { g.fillStyle = 'rgba(255,209,102,.9)'; g.beginPath(); g.ellipse(px, foot - 3, 62 * s, 16 * s, 0, 0, 7); g.fill(); }
        if (marked.bad.includes(p)) ring(px, foot - 3, '#d7261e', s);
        if (h.sel === p) ring(px, foot - 3, '#ffd166', s);
        const pose = hurt ? 'rest' : throwing ? 'shoot' : happy ? 'happy' : 'ready';
        drawPlayer(p, px, pose, courtK(p) * (q.size || 1), 0, h.sel === p ? 14 * s : 0, back);
        if (h.sel === p) { // seçilen oyuncunun başında ok
          const y0 = foot - height(p, pose) * (q.size || 1) - 22 * s;
          g.fillStyle = '#ffd166'; g.strokeStyle = '#123236'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(px - 18, y0 - 22); g.lineTo(px + 18, y0 - 22); g.lineTo(px, y0 + 2); g.closePath(); g.fill(); g.stroke();
        }
        // forma numarası
        const ny = foot - height(p, pose) * (q.size || 1) * (hurt ? 0.5 : 0.43), nx = px - 4 * s, r = 17 * s;
        g.fillStyle = '#fffdf4'; g.strokeStyle = '#123236'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(nx, ny, r, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#123236'; g.font = `700 ${Math.max(13, 24 * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(x.nums[p]), nx, ny + 1);
        if (x.ball === p && !anim) { const m = ART[p]?.ready, u = unit(p) * (q.size || 1); drawBall(q.x + ((m?.hx || 220) - (m?.cx || 110)) * u, R.COURT.floorY - (m?.hy || 370) * u - (q.back ? BACK : 0), 0.4, 1); }
        if (x.bottle === p) { // su şişesi, oyuncunun önünde yerde
          const bx = px + 46 * s, w = 24 * s, tall = 62 * s;
          g.fillStyle = '#3aa7d8'; g.strokeStyle = '#0d3b52'; g.lineWidth = 3 * s;
          g.beginPath(); g.roundRect(bx - w / 2, foot - tall, w, tall, 7 * s); g.fill(); g.stroke();
          g.fillStyle = '#fffdf4'; g.fillRect(bx - w / 2 + 2 * s, foot - tall * 0.6, w - 4 * s, tall * 0.24);
          g.fillStyle = '#d7261e'; g.beginPath(); g.roundRect(bx - w * 0.3, foot - tall - 12 * s, w * 0.6, 13 * s, 3 * s); g.fill(); g.stroke();
        }
      }
      const balls = anim ? anim.balls.map((b) => ({ b, p: ballAt(b, anim.time) })).filter((o) => o.p) : [];
      drawHoop(true);
      for (const { p } of balls) drawBall(p.x, p.y, p.x / 40, p.a);
    }

    // ---------------------------------------------------------------- dokunma katmanı
    function place(e, left, top, width, ht) { Object.assign(e.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: ht ? `${ht}px` : 'auto' }); return e; }
    /** Kural şu an bu işi kabul ediyorsa düğme, etmiyorsa düz kutu. */
    function hot(ids, css, label) {
      const id = ids.find((i) => C.legal().has(i));
      if (id) return btn(board, id, '', css, label);
      const d = el(board, 'div', '', css); if (label) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', label); } return d;
    }
    /** Oyuncuda görünen her şey, ekran okuyucu için de yazılır. */
    const seen = (p) => { const x = st(), z = places()[p].zone; return [z && t('h.at', { z: t(`h.zone.${z}`) }), t('h.number', { n: x.nums[p] }), x.rest.includes(p) && t('h.injured'), x.ball === p && t('h.hasBall'), x.bottle === p && t('h.hasBottle')].filter(Boolean).join(', '); };
    const below = () => coach.offsetTop + coach.offsetHeight + 6;
    const bookWidth = () => Math.max(286, Math.min(330, sx(430)));

    function notebook() {
      const s = S(), h = s.h, ran = h.ran, x = st(), mark = h.mark || { bad: [], need: [] };
      book = el(board, 'div', '', 'nbook');
      place(book, 8, below(), bookWidth());
      const head = el(book, 'div', '', 'nhead');
      el(head, 'b', t('h.bookTitle', { c: t(ran.measure === 'time' ? 'h.sec' : `s.h.count.${ran.measure}`) }), s.task.failed && x.measure && x.measure !== ran.measure ? 'bad' : '');
      if (x.kind !== 'book') {
        const close = el(head, 'button', t('h.bookClose'), 'nclose'); close.type = 'button';
        close.onclick = () => { bookClosed = s.variant; C.render(); };
      }
      for (const r of ran.rows) {
        const line = el(book, 'div', '', `nrow${mark.bad.includes(r.p) ? ' bad' : mark.need.includes(r.p) ? ' need' : ''}`); face(line, r.p);
        el(line, 'span', `${nameOf(r.p)} · ${t(`h.zone.${r.zone}`)}`, 'nwho');
        const box = el(line, 'span', '', 'marks');
        const words = r.shots.map((q) => (ran.measure === 'time' ? q.t : t(ran.measure === 'basket' ? (q.r === 2 ? 'h.hit' : 'h.air') : q.r > 0 ? 'h.rimmed' : 'h.air')));
        box.setAttribute('role', 'img'); box.setAttribute('aria-label', t('h.row', { name: nameOf(r.p), z: t(`h.zone.${r.zone}`), list: words.join(', ') }));
        r.shots.forEach((q, k) => {
          const on = ran.measure === 'basket' ? q.r === 2 : q.r > 0;
          const m = el(box, 'i', ran.measure === 'time' ? String(q.t) : '', ran.measure === 'time' ? 'sec' : `${ran.measure}${on ? ' on' : ''}`);
          m.dataset.p = r.p; m.dataset.k = k;
        });
        // tek oyunculu soruda toplamı hiç yazmayız: işaretleri çocuk sayar
        if (x.kind !== 'one') el(line, 'strong', String(R.season.hall.value(r.shots, ran.measure)), 'total');
      }
      tickBook();
    }
    /** Atışlar sürerken defter kendi dolar: top potaya varınca işareti görünür. */
    function tickBook() {
      if (!book) return;
      const live = anim?.kind === 'practice';
      const done = new Set(live ? anim.balls.filter((b) => anim.time >= b.at + FLY).map((b) => `${b.p}-${b.k}`) : []);
      for (const m of book.querySelectorAll('i[data-p]')) m.style.visibility = !live || done.has(`${m.dataset.p}-${m.dataset.k}`) ? 'visible' : 'hidden';
      for (const n of book.querySelectorAll('.total')) n.style.visibility = live ? 'hidden' : 'visible';
    }

    function render() {
      const s = S(), h = s.h, x = st(), v = view(), at = places();
      board.classList.add('hall');
      book = null;
      const floor = v.floor, step = BACK * v.s;
      const done = h.phase === 'done' && !anim;
      coach.classList.toggle('unhappy', done && !!s.task.failed);
      coach.classList.toggle('pleased', done && !s.task.failed);
      // oyuncular: ayağının altında adı, gövdesi dokunma alanı
      for (const p of R.IDS.slice().sort((a, b) => at[b].back - at[a].back || at[a].x - at[b].x)) {
        const q = at[p], w = Math.max(56, q.gap * v.s), foot = floor - (q.back ? step : 0);
        const full = Math.max(72, height(p, x.rest.includes(p) ? 'rest' : 'ready') * (q.size || 1));
        const tall = q.rows && !q.back ? Math.max(56, step) : full; // ön sıra arkadakinin ortasını örtmez
        const label = `${t(h.phase === 'read' ? 'h.send' : q.zone ? 'h.back' : 'h.put', { name: nameOf(p) })} (${seen(p)})`;
        const b = hot([h.phase === 'read' ? `line-${p}` : `sel-${p}`], `actor${h.sel === p ? ' on' : ''}`, label);
        place(b, sx(q.x) - w / 2, foot - tall, w, tall);
        if (b.tagName === 'BUTTON') { b.classList.add('drag', 'hallman'); if (h.phase === 'set') b.setAttribute('aria-pressed', String(h.sel === p)); }
        el(b, 'span', nameOf(p), 'tagname');
      }
      // rakip savunmanın yeri (görsel kanvasta; adı ekran okuyucuya)
      for (const [z, c] of Object.entries(ZONE)) if (z !== x.open) {
        const d = el(board, 'div', '', 'defender'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', t('h.defense', { z: t(`h.zone.${z}`) }));
        place(d, sx(c - 40), floor - 250 * v.s, 90 * v.s, 80 * v.s);
      }
      // alt şerit: atış bölgeleri ya da (tek oyunculu soruda) sayı topları
      if (h.phase === 'read' && x.kind === 'one') {
        const row = el(board, 'div', '', 'numbers'); place(row, 6, floor + 6, sx(1000) - 12, world.clientHeight - floor - 10);
        el(row, 'span', t('h.count'), 'lbl');
        for (let n = 0; n <= 10; n++) btn(row, `num-${n}`, String(n), 'ballnum');
      } else {
        for (const [z, c] of Object.entries(ZONE)) {
          const b = hot([`spot-${z}`], 'floortile', t('h.spot', { z: t(`h.zone.${z}`) }));
          b.textContent = t(`h.zone.${z}`);
          place(b, sx(c - 85), floor + 8, 170 * v.s, world.clientHeight - floor - 12);
        }
        place(el(board, 'div', t('h.bench'), 'benchtag'), sx(10), floor + 14, sx(395) - sx(10), world.clientHeight - floor - 20);
      }
      // koça göster: yalnız bir oyuncu seçiliyken
      if (C.legal().has('coach')) place(btn(board, 'coach', t('h.coach'), 'tocoach'), 8, below(), 190, 52);
      // tabela: neyin sayılacağı (ve maçta skor)
      const side = el(board, 'div', '', 'counter');
      if (s.task.them !== undefined) el(side, 'div', t('score', { a: s.score, b: anim?.kind === 'rival' ? s.task.them - 2 : s.task.them }), 'score');
      el(side, 'b', t('h.counter'));
      for (const m of R.season.hall.MEASURES) {
        const on = h.measure === m;
        const b = !on && C.legal().has(`m-${m}`) ? btn(side, `m-${m}`, t(`h.m.${m}`), 'flip') : el(side, 'div', t(`h.m.${m}`), `flip${on ? ' on' : ''}`);
        if (on) b.setAttribute('aria-current', 'true');
      }
      const showBook = !!h.ran && (x.kind === 'book' || bookClosed !== s.variant) && anim?.kind !== 'shot';
      // duvardaki iş listesi: her görevde aynı yerde durur
      if (x.kind !== 'book') {
        const sheet = el(board, 'div', '', 'wallist');
        el(sheet, 'b', t('h.listTitle'));
        for (const [job, p] of Object.entries(x.duty)) el(sheet, 'span', `${t(`h.list.${job}`)}: ${nameOf(p)}`);
        const left = Math.min(sx(1000) - 300, showBook ? bookWidth() + 18 : 468);
        place(sheet, left, below(), 300);
        if (C.legal().has('coach') && left < 210) sheet.style.left = '210px';
      }
      if (showBook) notebook();
      if (x.kind === 'book') {
        const wall = el(board, 'div', '', 'notes');
        const left = bookWidth() + 18;
        place(wall, left, below(), sx(1010) - left);
        R.season.hall.scene(s).notes.forEach((n, i) => {
          const text = C.words(n), mine = h.pick === i;
          const b = C.legal().has(`note-${i}`) ? btn(wall, `note-${i}`, text, 'pin', t('h.note', { text })) : el(wall, 'div', text, `pin${mine ? (x.notes[i].code ? ' bad' : ' need') : h.phase === 'done' && !x.notes[i].code ? ' need' : ''}`);
          b.dataset.note = i;
        });
      } else if (!showBook && anim?.kind !== 'rival' && (h.phase === 'set' && !C.legal().has('coach'))) {
        // araştırma sorusu: seçimlerden yazılır, koçun panosuna çocuk asar
        const text = C.words(R.season.hall.question(s)), can = C.legal().has('hang');
        const q = can ? btn(board, 'hang', '', 'question') : el(board, 'div', '', `question${h.hung ? ' pinned' : ''}`);
        el(q, 'span', text);
        if (can || h.hung) el(q, 'em', t(h.hung ? 'h.hung' : 'h.hang'));
        if (can) q.classList.add('drag', 'hallq');
        place(q, 8, below(), Math.min(450, sx(1000) - 320));
      }
      if (h.phase === 'set') btn(controls, 'run', t('h.run'), 'big go');
      if (h.phase === 'run') { btn(controls, 'stop', t('h.stop'), 'big stop'); btn(controls, 'letrun', t('h.letrun'), 'big'); }
      if (h.ran && !showBook) { const b = el(controls, 'button', t('h.book'), 'big bookbtn'); b.type = 'button'; b.onclick = () => { bookClosed = -1; C.render(); }; }
    }

    /** Sürüklenen oyuncunun (ya da sorunun) bırakıldığı yer: koç, bir atış bölgesi ya da kenar. */
    function drop(id, ex, ey) {
      const [verb, p] = id.split('-'), rect = world.getBoundingClientRect(), v = view();
      const bubble = coach.getBoundingClientRect(), target = document.elementFromPoint(ex, ey)?.closest('.tocoach');
      const onCoach = target || (ex >= bubble.left && ex <= bubble.right && ey >= bubble.top && ey <= bubble.bottom + 66);
      const h = S().h;
      if (verb === 'hang') { if (ey <= bubble.bottom + 10) api.step('hang'); return; }
      if (h.phase === 'read') { if (onCoach || ey < rect.top + v.floor - 160 * v.s) api.step(id); return; }
      const select = () => { if (h.plan[p]) api.step(`sel-${p}`); if (S().h.sel !== p) api.step(`sel-${p}`); };
      if (onCoach) { select(); api.step('coach'); return; }
      const wx = (ex - rect.left - v.ox) / v.s;
      if (ey < rect.top + v.floor - 330 * v.s) return;
      if (wx < 420) { if (h.plan[p]) api.step(`sel-${p}`); return; }
      const z = Object.keys(ZONE).reduce((a, b) => (Math.abs(ZONE[b] - wx) < Math.abs(ZONE[a] - wx) ? b : a));
      if (h.plan[p] !== z) { select(); api.step(`spot-${z}`); }
    }
    return { active, layout, draw, render, sync, drop, busy: () => !!anim && anim.kind !== 'assist' && active(), places };
  };
})();
