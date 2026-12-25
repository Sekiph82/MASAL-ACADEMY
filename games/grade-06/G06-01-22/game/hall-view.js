// Takım Menajeri — L05 sahnesi: oyuncular salonda durur, çocuk onları taşır; pota hep görünür.
// Yalnız görünüm: durum hall5.js kurallarındadır, buradaki atışlar o sonuçların canlandırmasıdır.
(() => {
  'use strict';
  window.TM_HALL_VIEW = (C) => {
    const { R, K, api, t, el, btn, face, board, controls, world, coach, g, sx, sy, view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick } = C;
    const BENCH = { diken: 72, sirik: 198, komur: 324, zipir: 450 }, ZONE = { far: 624, line: 768, near: 912 }, SPREAD = 92, BENCH_GAP = 124;
    const RIM = { x: 1044, y: 294 }, FLY = 780, AFTER = 360;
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

    /** Her oyuncunun sahadaki yeri (dünya x) ve dokunma genişliği. */
    function places() {
      const plan = S().h.plan, out = {};
      for (const p of R.IDS) {
        const z = plan[p];
        if (!z) { out[p] = { x: BENCH[p], gap: BENCH_GAP, zone: null, i: R.IDS.indexOf(p) }; continue; }
        const group = R.IDS.filter((id) => plan[id] === z), i = group.indexOf(p);
        out[p] = { x: ZONE[z] + (i - (group.length - 1) / 2) * SPREAD, gap: SPREAD, zone: z, i };
      }
      return out;
    }
    const height = (p) => (ART[p]?.ready.h || 420) * courtK(p);

    // ---------------------------------------------------------------- canlandırma
    function start(kind, balls, extra = {}) {
      if (quick() || !balls.length) return;
      const a = anim = { kind, balls, t0: null, time: 0, end: Math.max(...balls.map((b) => b.at)) + FLY + AFTER + 250, ...extra };
      sounds.release();
      const tick = (ts) => {
        if (anim !== a) return;
        a.t0 ??= ts;
        a.time = ts - a.t0;
        for (const b of balls) if (!b.heard && a.time >= b.at + FLY) { b.heard = true; if (b.r === 2) sounds.net(); else if (b.r === 1) sounds.rim(); else sounds.floor(); }
        C.draw(); tickBook();
        if (a.time < a.end) return requestAnimationFrame(tick);
        anim = null;
        C.render();
      };
      requestAnimationFrame(tick);
    }
    const from = (x, p) => ({ x: x + 22, y: R.PLAYERS[p].y });
    function practice() {
      const ran = S().h.ran, at = places(), balls = [];
      // oyuncular sırayla birer top atar
      for (let k = 0; k < 10; k++) ran.rows.forEach((row, i) => balls.push({ p: row.p, k, r: row.shots[k].r, from: from(at[row.p].x, row.p), at: (k * ran.rows.length + i) * (ran.rows.length > 2 ? 85 : 130) }));
      start('practice', balls);
    }
    function sync() {
      if (!active()) { anim = null; return; }
      const s = S(), v = s.variant, h = s.h;
      if (s.task.kind === 'hallMatch' && h.phase === 'set' && !Object.keys(h.plan).length && seenRival !== v) {
        seenRival = v;
        // rakip koşar, zıplar, atar
        start('rival', [{ r: 2, from: { x: 800, y: 420 }, at: 1100 }]);
      }
      if (h.ran && seenRun !== v) { seenRun = v; practice(); }
      if (h.made !== null && seenShot !== v) {
        seenShot = v;
        const at = places()[h.pick];
        start('shot', [{ p: h.pick, r: h.made ? 2 : 1, from: from(at.x, h.pick), at: 300 }]);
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
    function draw() {
      const s = view().s, h = S().h, at = places(), x = st();
      // zemindeki atış bölgeleri
      for (const [z, c] of Object.entries(ZONE)) {
        const chosen = Object.values(h.plan).includes(z);
        g.fillStyle = chosen ? 'rgba(255,209,102,.55)' : 'rgba(255,255,255,.28)';
        g.beginPath(); g.ellipse(sx(c), view().floor - 4, 76 * s, 13 * s, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * s; g.stroke();
      }
      if (anim?.kind === 'rival') {
        const run = Math.min(1, anim.time / 850), jump = Math.max(0, Math.min(1, (anim.time - 850) / 500));
        const bob = run < 1 ? Math.abs(Math.sin(anim.time / 75)) * 16 : Math.sin(jump * Math.PI) * 90;
        const fx = 1010 - 240 * run, fy = view().floor - 4 - bob * s;
        sprite('rival-1', sx(fx), fy, 250 * s);
        if (anim.time < 1100) drawBall(fx - 40, run < 1 ? 560 - Math.abs(Math.sin(anim.time / 110)) * 110 : 420 - bob, anim.time / 90, 1);
      }
      const order = R.IDS.slice().sort((a, b) => at[a].x - at[b].x);
      for (const p of order) {
        if (anim?.kind === 'rival' && at[p].x > 500) continue;
        const throwing = anim && anim.balls.some((b) => b.p === p && anim.time >= b.at - 60 && anim.time < b.at + 240);
        const happy = (x.kind === 'glance' && x.variant === 'fist' && x.target === p) || (h.made && h.pick === p && !anim);
        const chosen = h.sel === p || h.pick === p;
        if (chosen) { g.fillStyle = 'rgba(255,209,102,.95)'; g.beginPath(); g.ellipse(sx(at[p].x), view().floor - 4, 40 * s, 12 * s, 0, 0, 7); g.fill(); }
        drawPlayer(p, sx(at[p].x), throwing ? 'shoot' : happy ? 'happy' : 'ready', courtK(p), 0, h.sel === p ? 14 * s : 0);
        if (h.sel === p) { // seçilen oyuncunun başında ok
          const x0 = sx(at[p].x), y0 = view().floor - height(p) - 22 * s;
          g.fillStyle = '#ffd166'; g.strokeStyle = '#123236'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(x0 - 18, y0 - 22); g.lineTo(x0 + 18, y0 - 22); g.lineTo(x0, y0 + 2); g.closePath(); g.fill(); g.stroke();
        }
      }
      const balls = anim ? anim.balls.map((b) => ({ b, p: ballAt(b, anim.time) })).filter((o) => o.p) : [];
      drawHoop(true);
      for (const { p } of balls) drawBall(p.x, p.y, p.x / 40, p.a);
    }

    // ---------------------------------------------------------------- dokunma katmanı
    function place(e, left, top, width, ht) { Object.assign(e.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: `${ht}px` }); return e; }
    /** Kural şu an bu işi kabul ediyorsa düğme, etmiyorsa düz kutu. */
    function hot(ids, css, label) {
      const id = ids.find((i) => C.legal().has(i));
      if (id) return btn(board, id, '', css, label);
      const d = el(board, 'div', '', css); if (label) d.setAttribute('aria-label', label); return d;
    }
    function notebook() {
      const h = S().h, ran = h.ran;
      book = el(board, 'div', '', `nbook${ran.rows.length > 1 ? ' two' : ''}`);
      place(book, 8, coach.offsetTop + coach.offsetHeight + 6, Math.min(ran.rows.length > 1 ? 640 : 330, sx(1000)), 'auto').style.height = 'auto';
      const x = st(), wrong = S().task.failed && x.measure && x.measure !== ran.measure;
      const head = el(book, 'div', '', 'nhead');
      el(head, 'b', t('h.bookTitle', { c: t(`s.h.count.${ran.measure}`) }), wrong ? 'bad' : '');
      const close = el(head, 'button', t('h.bookClose'), 'nclose'); close.type = 'button';
      close.onclick = () => { bookClosed = S().variant; C.render(); };
      for (const r of ran.rows) {
        const line = el(book, 'div', '', 'nrow'); face(line, r.p);
        el(line, 'span', `${nameOf(r.p)} · ${t(`h.zone.${r.zone}`)}`, 'nwho');
        const box = el(line, 'span', '', 'marks');
        const words = r.shots.map((q) => (ran.measure === 'time' ? q.t : t(ran.measure === 'basket' ? (q.r === 2 ? 'h.hit' : 'h.air') : q.r > 0 ? 'h.rimmed' : 'h.air')));
        box.setAttribute('role', 'img'); box.setAttribute('aria-label', t('h.row', { name: nameOf(r.p), z: t(`h.zone.${r.zone}`), list: words.join(', ') }));
        r.shots.forEach((q, k) => {
          const on = ran.measure === 'basket' ? q.r === 2 : q.r > 0;
          const m = el(box, 'i', ran.measure === 'time' ? String(q.t) : '', ran.measure === 'time' ? 'sec' : `${ran.measure}${on ? ' on' : ''}`);
          m.dataset.p = r.p; m.dataset.k = k;
        });
        // tek oyunculu soruda toplamı çocuk sayar
        if (x.kind !== 'one' || h.phase !== 'read') el(line, 'strong', String(R.season.hall.value(r.shots, ran.measure)), 'total');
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
      const floor = v.floor;
      // oyuncular: ayağının altında adı, gövdesi dokunma alanı
      // soldan sağa eklenir: komşunun kutusu sıradakinin ortasını örtmez
      for (const p of R.IDS.slice().sort((a, b) => at[a].x - at[b].x)) {
        const q = at[p], w = Math.max(50, q.gap * v.s), tall = Math.max(96, height(p));
        const label = t(h.phase === 'read' ? 'h.send' : q.zone ? 'h.back' : 'h.put', { name: nameOf(p) });
        const b = hot([h.phase === 'read' ? `line-${p}` : `sel-${p}`], `actor${h.sel === p ? ' on' : ''}`, label);
        place(b, sx(q.x) - w / 2, floor - tall, w, tall);
        if (h.phase === 'set' && b.tagName === 'BUTTON') { b.classList.add('drag', 'hallman'); b.setAttribute('aria-pressed', String(h.sel === p)); }
        if (h.phase === 'read' && b.tagName === 'BUTTON') b.classList.add('drag', 'hallman');
        el(b, 'span', nameOf(p), `tagname${q.zone && q.i % 2 ? ' up' : ''}`);
      }
      // alt şerit: atış bölgeleri ya da (tek oyunculu soruda) sayı topları
      if (h.phase === 'read' && x.kind === 'one') {
        const row = el(board, 'div', '', 'numbers'); place(row, 6, floor + 6, sx(980) - 12, world.clientHeight - floor - 10);
        el(row, 'span', t('h.count'), 'lbl');
        for (let n = 0; n <= 10; n++) btn(row, `num-${n}`, String(n), 'ballnum');
      } else {
        for (const [z, c] of Object.entries(ZONE)) {
          const b = hot([`spot-${z}`], 'floortile', t('h.spot', { z: t(`h.zone.${z}`) }));
          b.textContent = t(`h.zone.${z}`);
          place(b, sx(c - 70), floor + 8, 140 * v.s, world.clientHeight - floor - 12);
        }
        place(el(board, 'div', t('h.bench'), 'benchtag'), sx(20), floor + 14, sx(470) - sx(20), world.clientHeight - floor - 20);
      }
      // koça göster: yalnız bir oyuncu seçiliyken
      if (C.legal().has('coach')) {
        const b = btn(board, 'coach', t('h.coach'), 'tocoach');
        place(b, 8, coach.offsetTop + coach.offsetHeight + 6, 190, 52);
      }
      // tabela: neyin sayılacağı (ve maçta skor)
      const side = el(board, 'div', '', 'counter');
      if (s.task.them !== undefined) el(side, 'div', t('score', { a: s.score, b: anim?.kind === 'rival' ? s.task.them - 2 : s.task.them }), 'score');
      el(side, 'b', t('h.counter'));
      for (const m of R.season.hall.MEASURES) {
        const on = h.measure === m;
        const b = !on && C.legal().has(`m-${m}`) ? btn(side, `m-${m}`, t(`h.m.${m}`), 'flip') : el(side, 'div', t(`h.m.${m}`), `flip${on ? ' on' : ''}`);
        if (on) b.setAttribute('aria-current', 'true');
      }
      const showBook = h.ran && bookClosed !== s.variant && anim?.kind !== 'shot';
      if (showBook) notebook();
      else if (h.phase === 'set' && !C.legal().has('coach') && anim?.kind !== 'rival') {
        const q = R.season.hall.question(s);
        const ribbon = el(board, 'div', C.words(q), 'question');
        place(ribbon, 8, coach.offsetTop + coach.offsetHeight + 6, Math.min(620, sx(1010)), 0).style.height = 'auto';
      }
      if (h.phase === 'set') btn(controls, 'run', t('h.run'), 'big go');
      if (h.ran && !showBook) { const b = el(controls, 'button', t('h.book'), 'big bookbtn'); b.type = 'button'; b.onclick = () => { bookClosed = -1; C.render(); }; }
    }

    /** Sürüklenen oyuncunun bırakıldığı yer: koç, bir atış bölgesi ya da kulübe. */
    function drop(id, ex, ey) {
      const p = id.split('-')[1], rect = world.getBoundingClientRect(), v = view();
      const bubble = coach.getBoundingClientRect(), target = document.elementFromPoint(ex, ey)?.closest('.tocoach');
      const onCoach = target || (ex >= bubble.left && ex <= bubble.right && ey >= bubble.top && ey <= bubble.bottom + 66);
      const h = S().h;
      if (h.phase === 'read') { if (onCoach || ey < rect.top + v.floor - 160 * v.s) api.step(id); return; }
      const select = () => { if (h.plan[p]) api.step(`sel-${p}`); if (S().h.sel !== p) api.step(`sel-${p}`); };
      if (onCoach) { select(); api.step('coach'); return; }
      const wx = (ex - rect.left - v.ox) / v.s;
      if (ey < rect.top + v.floor - 330 * v.s) return;
      if (wx < 480) { if (h.plan[p]) api.step(`sel-${p}`); return; }
      const z = Object.keys(ZONE).reduce((a, b) => (Math.abs(ZONE[b] - wx) < Math.abs(ZONE[a] - wx) ? b : a));
      if (h.plan[p] !== z) { select(); api.step(`spot-${z}`); }
    }
    return { active, layout, draw, render, sync, drop, busy: () => !!anim && active(), places };
  };
})();
