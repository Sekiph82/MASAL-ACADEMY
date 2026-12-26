// Takım Menajeri — L06 (antrenman planı) ve L07 (rakip gözlemi) salonda oynanır: oyuncular zeminde durur,
// toplanan veri sahada birikir (başların üstünde atış daireleri, zeminde top yığınları). Yalnız görünüm:
// durum season.js kurallarındadır; dokunuş kimlikleri (sel-, spot-, balls-, note-, rec-, zone-, run) aynıdır.
(() => {
  'use strict';
  window.TM_HALL_DAY = (C) => {
    const { R, K, api, t, el, btn, face, board, controls, world, coach, g, sx, sy, view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick } = C;
    const ZONE = { far: 545, line: 765, near: 985 }, BENCH = { diken: 56, sirik: 155, komur: 254, zipir: 353 };
    const RIM = { x: 1044, y: 294 }, FLY = 480;
    const S = () => K().S;
    const st = () => S().task.steps[S().si];
    const active = () => {
      const s = S();
      if (!s || s.done || !s.task) return false;
      const x = st();
      return !!x && (x.k === 'court' || x.k === 'watch' || x.k === 'guard' || (x.k === 'who' && x.show?.type === 'data'));
    };
    let anim = null, seenData = '', seenShot = '', seenAttack = '';

    function layout(w, h) {
      if (!active()) return null;
      const floorAt = h - 68, s = Math.min((w - 204) / 1140, floorAt / (R.COURT.floorY - 90));
      return { s, ox: Math.max(0, (w - 204 - 1140 * s) / 2), floorAt };
    }

    /**
     * Sahadaki oyuncuların yeri: aynı noktadakiler yan yana durur, kimse kimsenin arkasında kalmaz
     * (her birinin altında kendi top sepeti vardır).
     */
    function spread(entries) {
      const list = entries.slice().sort((a, b) => ZONE[a.z] - ZONE[b.z] || R.IDS.indexOf(a.p) - R.IDS.indexOf(b.p));
      const gap = 138, lo = 455, hi = 1075;
      for (const z of Object.keys(ZONE)) {
        const group = list.filter((e) => e.z === z);
        group.forEach((e, i) => { e.x = ZONE[z] + (i - (group.length - 1) / 2) * gap; });
      }
      list.forEach((e, i) => { e.x = Math.max(e.x, i ? list[i - 1].x + gap : lo); });
      for (let i = list.length - 1; i >= 0; i--) list[i].x = Math.min(list[i].x, i === list.length - 1 ? hi : list[i + 1].x - gap);
      return Object.fromEntries(list.map((e) => [e.p, e]));
    }
    /** Sahada kim nerede: antrenmanda plan, seçimde toplanan veri, savunmada nöbetçiler. */
    function places() {
      const s = S(), x = st();
      let entries = [];
      if (x.k === 'court') entries = R.IDS.filter((p) => s.plan[p]).map((p) => ({ p, z: s.plan[p].spot }));
      else if (x.k === 'who') entries = s.made.data.map((r) => ({ p: r.p, z: r.spot }));
      else if (x.k === 'guard') entries = s.guards.map((z, i) => ({ p: R.IDS[i], z }));
      const on = spread(entries), out = {};
      // savunmacı noktanın sağında bekler: orada atan rakibin üstüne binmez
      const aside = x.k === 'guard' ? 70 : 0;
      for (const p of R.IDS) out[p] = on[p] ? { x: on[p].x + aside, zone: on[p].z, size: 0.9 } : { x: BENCH[p], zone: null, size: 0.8 };
      return out;
    }
    const height = (p, size) => (ART[p]?.ready?.h || 420) * courtK(p) * size;
    const data = () => (S().task && S().made?.data) || null;

    // ---------------------------------------------------------------- canlandırma
    function start(kind, balls) {
      if (quick() || !balls.length) return;
      const a = anim = { kind, balls, t0: null, time: 0, end: Math.max(...balls.map((b) => b.at + FLY)) + 350 };
      sounds.release();
      const tick = (ts) => {
        if (anim !== a) return;
        a.t0 ??= ts; a.time = ts - a.t0;
        for (const b of balls) if (!b.heard && a.time >= b.at + FLY) { b.heard = true; if (b.made) sounds.net(); else sounds.rim(); }
        C.draw();
        if (a.time < a.end) return requestAnimationFrame(tick);
        anim = null; C.render();
      };
      requestAnimationFrame(tick);
    }
    const hand = (x) => ({ x: x + 22, y: R.COURT.floorY - 190 });
    /** Antrenman uygulanır: herkes sırayla atar, dairesi topu yere inince başının üstüne çizilir. */
    function practice() {
      const rows = data(), at = places(), balls = [], most = Math.max(0, ...rows.map((r) => r.shots.length));
      const step = Math.min(230, 4200 / Math.max(1, most * rows.length));
      for (let k = 0; k < most; k++) rows.forEach((row, i) => { if (k < row.shots.length) balls.push({ p: row.p, k, made: !!row.shots[k], from: hand(at[row.p].x), at: (k * rows.length + i) * step }); });
      start('practice', balls);
    }
    function sync() {
      if (!active()) { anim = null; return; }
      const s = S(), x = st();
      if ((x.k === 'who' || (x.k === 'court' && s.waitGo)) && data()) {
        const key = `${s.variant} ${JSON.stringify(data())}`;
        if (seenData !== key) { seenData = key; practice(); }
      }
      if (x.k === 'watch') {
        const key = `${s.variant} ${s.at} ${x.seq.join('')}`;
        if (seenShot !== key && s.at < x.seq.length) { seenShot = key; start('rival', [{ made: s.at % 2 === 0, from: hand(ZONE[x.seq[s.at]]), at: 120 }]); }
      }
      if (x.k === 'guard' && s.waitGo && s.attack) {
        const key = `${s.variant} ${s.guards.join('')} ${x.seq.join('')}`;
        if (seenAttack !== key) {
          seenAttack = key;
          start('attack', x.seq.map((z, i) => ({ z, made: i % 3 !== 1, block: s.guards.includes(z), from: hand(ZONE[z]), at: 150 + i * 430 })));
        }
      }
    }

    function ballAt(b, time) {
      const u = (time - b.at) / FLY;
      if (u < 0 || u > 1.35) return null;
      if (b.block) {
        const hit = { x: ZONE[b.z] + 75, y: R.COURT.floorY - 250 };
        if (u <= 0.5) return { x: b.from.x + (hit.x - b.from.x) * u * 2, y: b.from.y + (hit.y - b.from.y) * u * 2 };
        const k = Math.min(1, (u - 0.5) / 0.7);
        return { x: hit.x - 110 * k, y: hit.y + (R.COURT.floorY - 18 - hit.y) * k * k };
      }
      const end = b.made ? { x: RIM.x, y: RIM.y - 12 } : { x: 982, y: RIM.y - 14 };
      if (u <= 1) {
        const c = { x: (b.from.x + end.x) / 2, y: 30 }, v = 1 - u;
        return { x: v * v * b.from.x + 2 * v * u * c.x + u * u * end.x, y: v * v * b.from.y + 2 * v * u * c.y + u * u * end.y };
      }
      const w = (u - 1) / 0.35, to = b.made ? { x: RIM.x, y: 440 } : { x: 890, y: 430 };
      return { x: end.x + (to.x - end.x) * w, y: end.y + (to.y - end.y) * w };
    }

    // ---------------------------------------------------------------- kanvas
    /** Atış dairesi: giren dolu yeşil ve ✔, kaçan beyaz ve ✕ (renge bağlı değil). */
    function dot(x, y, made, r) {
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = made ? '#1c7c54' : '#fffdf4'; g.fill();
      g.strokeStyle = '#123236'; g.lineWidth = Math.max(1.5, r * 0.22); g.stroke();
      g.strokeStyle = made ? '#fffdf4' : '#9b2c14'; g.lineWidth = Math.max(1.8, r * 0.3); g.beginPath();
      if (made) { g.moveTo(x - r * 0.5, y); g.lineTo(x - r * 0.12, y + r * 0.4); g.lineTo(x + r * 0.52, y - r * 0.38); }
      else { g.moveTo(x - r * 0.4, y - r * 0.4); g.lineTo(x + r * 0.4, y + r * 0.4); g.moveTo(x + r * 0.4, y - r * 0.4); g.lineTo(x - r * 0.4, y + r * 0.4); }
      g.stroke();
    }
    /** Oyuncunun başının üstünde yazıcının yazdıkları; 5’erli sıralar aşağıdan yukarı dolar. */
    function marks(row, px, headY) {
      const s = view().s, r = 10.5 * s, gap = 23 * s, landed = anim?.kind === 'practice' ? anim.balls.filter((b) => b.p === row.p && anim.time >= b.at + FLY).length : row.shots.length;
      const lines = Math.ceil(row.shots.length / 5);
      if (!row.shots.length) return;
      g.fillStyle = 'rgba(255,248,232,.92)'; g.strokeStyle = '#123236'; g.lineWidth = 2 * s;
      g.beginPath(); g.roundRect(px - gap * 2.5 - 4 * s, headY - lines * gap - 6 * s, gap * 5 + 8 * s, lines * gap + 8 * s, 10 * s); g.fill(); g.stroke();
      for (let i = 0; i < Math.min(landed, row.shots.length); i++) dot(px - gap * 2 + (i % 5) * gap, headY - gap / 2 - Math.floor(i / 5) * gap, !!row.shots[i], r);
    }
    /** Zemindeki top yığını: o noktadan deftere yazılan atışlar. */
    function stack(z, n) {
      const s = view().s, r = 17 * s, x = sx(ZONE[z] - 88), floor = view().floor;
      for (let i = 0; i < n; i++) {
        const y = floor - 14 * s - i * r * 1.9;
        g.fillStyle = '#e87b17'; g.strokeStyle = '#5a2905'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#123236'; g.font = `700 ${Math.max(11, 19 * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(i + 1), x, y + 1);
      }
    }
    const count = (list, z) => list.filter((v) => v === z).length;
    function draw() {
      const s = view().s, x = st(), k = S(), floor = view().floor;
      for (const [z, c] of Object.entries(ZONE)) {
        g.fillStyle = x.k === 'guard' && k.guards.includes(z) ? 'rgba(255,209,102,.65)' : 'rgba(255,255,255,.3)';
        g.beginPath(); g.ellipse(sx(c), floor - 4, 80 * s, 13 * s, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * s; g.stroke();
      }
      const at = places();
      if (x.k === 'watch' || x.k === 'guard') for (const z of Object.keys(ZONE)) stack(z, count(k.rec, z));
      const rows = x.k === 'who' || (x.k === 'court' && k.waitGo) ? data() : null;
      for (const p of R.IDS) {
        const q = at[p], throwing = anim?.balls.some((b) => b.p === p && anim.time >= b.at - 60 && anim.time < b.at + 220);
        if (x.k === 'court' && k.sel === p) { g.strokeStyle = '#ffd166'; g.lineWidth = 7 * s; g.beginPath(); g.ellipse(sx(q.x), floor - 3, 62 * s, 16 * s, 0, 0, 7); g.stroke(); }
        drawPlayer(p, sx(q.x), throwing ? 'shoot' : x.k === 'guard' && q.zone ? 'happy' : 'ready', courtK(p) * q.size, 0, x.k === 'court' && k.sel === p ? 12 * s : 0);
      }
      if (x.k === 'watch' && k.at < x.seq.length) sprite('rival-1', sx(ZONE[x.seq[k.at]] + 10), floor - 4, 250 * s);
      if (anim?.kind === 'attack') {
        const now = anim.balls.filter((b) => anim.time >= b.at - 150).at(-1);
        if (now) sprite('rival-1', sx(ZONE[now.z] + 10), floor - 4, 250 * s);
      }
      drawHoop(true);
      if (rows) for (const row of rows) marks(row, sx(at[row.p].x), floor - height(row.p, at[row.p].size) - 6 * s);
      if (anim) for (const b of anim.balls) { const v = ballAt(b, anim.time); if (v) drawBall(v.x, v.y, anim.time / 90); }
    }

    // ---------------------------------------------------------------- dokunma katmanı
    function place(e, left, top, width, ht) { Object.assign(e.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: ht ? `${ht}px` : 'auto' }); return e; }
    function hot(id, css, label) {
      if (id && C.legal().has(id) && !S().waitGo) return btn(board, id, '', css, label);
      const d = el(board, 'div', '', css); if (label) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', label); } return d;
    }
    const below = () => coach.offsetTop + coach.offsetHeight + 6;
    const zoneName = (z) => t(`h.zone.${z}`);
    const said = (row) => t('d.seen', { n: row.shots.length, h: row.shots.filter(Boolean).length });

    function render() {
      const s = S(), x = st(), v = view(), at = places(), floor = v.floor;
      board.classList.add('hall');
      controls.style.visibility = '';
      coach.classList.toggle('unhappy', s.waitGo && !!s.task.failed && !anim);
      coach.classList.toggle('pleased', s.waitGo && !s.task.failed && !anim);
      const free = world.clientWidth - 208;
      const rows = x.k === 'who' || (x.k === 'court' && s.waitGo) ? data() : null;
      for (const p of R.IDS) {
        const q = at[p], w = Math.max(56, (q.zone ? 132 : 98) * v.s), full = Math.max(72, height(p, q.size)), row = rows?.find((r) => r.p === p);
        const where = q.zone ? t('h.at', { z: zoneName(q.zone) }) : t('h.bench');
        let id = null, label = `${nameOf(p)} (${where}${row ? `, ${said(row)}` : ''})`;
        if (x.k === 'court') { id = `sel-${p}`; label = `${t('d.pick', { name: nameOf(p) })} (${where}${row ? `, ${said(row)}` : ''})`; }
        else if (x.k === 'who' && C.legal().has(`line-${p}`)) { id = `line-${p}`; label = `${t('h.send', { name: nameOf(p) })} (${where}, ${said(row)})`; }
        const b = hot(id, `actor${x.k === 'court' && s.sel === p ? ' on' : ''}`, label);
        place(b, sx(q.x) - w / 2, floor - full, w, full);
        if (b.tagName === 'BUTTON') { b.classList.add('drag', 'hallman'); if (x.k === 'court') b.setAttribute('aria-pressed', String(s.sel === p)); }
        el(b, 'span', nameOf(p), 'tagname');
      }
      if (x.k === 'court') court(s, x, at, free);
      else if (x.k === 'watch') {
        for (const [z, c] of Object.entries(ZONE)) {
          const b = hot(`rec-${z}`, 'floortile', t('d.rec', { z: zoneName(z), n: count(s.rec, z) }));
          b.textContent = t('d.recShort', { z: zoneName(z) });
          place(b, sx(c - 105), floor + 8, 210 * v.s, world.clientHeight - floor - 12);
        }
        place(el(board, 'div', t('watchCount', { i: Math.min(s.at + 1, x.seq.length), n: x.seq.length }), 'daycount'), 8, below(), 230);
      } else if (x.k === 'guard') {
        for (const [z, c] of Object.entries(ZONE)) {
          const on = s.guards.includes(z);
          const b = hot(`zone-${z}`, `floortile${on ? ' on' : ''}`, t(on ? 'guardOn' : 'guardOff', { spot: zoneName(z) }));
          if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(on));
          b.textContent = `${on ? '🛡 ' : ''}${zoneName(z)} · ${count(s.rec, z)}`;
          place(b, sx(c - 105), floor + 8, 210 * v.s, world.clientHeight - floor - 12);
        }
        if (!s.waitGo) { btn(controls, 'spread', t('spread'), 'big'); btn(controls, 'run', t('runGuard'), 'big go'); }
      } else {
        for (const [z, c] of Object.entries(ZONE)) place(el(board, 'div', zoneName(z), 'floortile'), sx(c - 85), floor + 8, 170 * v.s, world.clientHeight - floor - 12);
      }
      if (s.task.them !== undefined) el(el(board, 'div', '', 'counter'), 'div', t('score', { a: s.score, b: s.task.them }), 'score');
    }

    /** Antrenman: her oyuncunun ayağında kendi sepeti (yer ve top sayısı); yazıcı üstte ne yazacağını söyler. */
    function court(s, x, at, free) {
      const v = view(), floor = v.floor;
      for (const p of R.IDS) {
        if (!s.plan[p]) continue;
        const w = Math.max(72, Math.min(130, 134 * v.s));
        const label = t('d.rack', { name: nameOf(p), z: zoneName(s.plan[p].spot), n: s.plan[p].balls });
        const b = hot(`balls-${p}`, 'rack', label);
        el(b, 'b', `🏀 ${t('balls', { n: s.plan[p].balls })}`); el(b, 'small', zoneName(s.plan[p].spot));
        place(b, sx(at[p].x) - w / 2, floor - 52, w, 56);
      }
      for (const [z, c] of Object.entries(ZONE)) {
        const b = hot(`spot-${z}`, 'floortile', t('d.toSpot', { z: zoneName(z) }));
        b.textContent = zoneName(z); b.dataset.drop = `spot-${z}`;
        place(b, sx(c - 85), floor + 8, 170 * v.s, world.clientHeight - floor - 12);
      }
      const bench = hot(s.sel && s.plan[s.sel] ? 'spot-bench' : null, 'benchtag', t('toBench'));
      bench.textContent = t(s.sel && s.plan[s.sel] ? 'toBench' : 'h.bench');
      place(bench, sx(10), floor + 8, sx(395) - sx(10), world.clientHeight - floor - 12);
      if (!s.waitGo) {
        const row = el(board, 'div', '', 'scribe'); place(row, 8, below(), Math.min(free, 900));
        el(row, 'b', t('d.scribe'));
        for (const n of R.season.NOTES) {
          const on = s.note === n;
          const b = !on && C.legal().has(`note-${n}`) ? btn(row, `note-${n}`, t(`d.note.${n}`), 'flip') : el(row, 'div', t(`d.note.${n}`), `flip${on ? ' on' : ''}`);
          if (on) b.setAttribute('aria-current', 'true');
        }
        btn(controls, 'run', t('runPractice'), 'big go');
      }
    }

    /** Sürükleme: oyuncu bir noktaya ya da kenara bırakılır; seçimde çizgiye, savunmada bölgeye gider. */
    function drop(id, ex, ey) {
      const [verb, p] = id.split('-'), rect = world.getBoundingClientRect(), v = view(), x = st();
      const wx = (ex - rect.left - v.ox) / v.s;
      if (x.k === 'who') { if (ey < rect.top + v.floor - 160 * v.s) api.step(id); return; }
      if (x.k !== 'court' || verb !== 'sel' || ey < rect.top + v.floor - 330 * v.s) return;
      if (S().sel !== p) api.step(id);
      const z = wx < 420 ? 'bench' : Object.keys(ZONE).reduce((a, b) => (Math.abs(ZONE[b] - wx) < Math.abs(ZONE[a] - wx) ? b : a));
      // kural izin vermiyorsa (zaten o noktada) seçim açık kalır
      api.step(`spot-${z}`);
    }
    /** Koç balonundaki görev cümlesi; null ise genel yönerge yazılır. */
    function goal() {
      const x = st(), s = S();
      if (x.k === 'court' && !s.waitGo) return t('req.fix', { spot: zoneName(x.need.spot), who: x.need.who.map(nameOf).join(', ') });
      if (x.k === 'who') return t('who.data', { spot: zoneName(s.task.steps[0].need.spot).toLocaleLowerCase('tr') });
      return null;
    }
    return { active, layout, draw, render, sync, drop, goal, inIntro: () => false, cheering: () => false, later: () => {}, busy: () => !!anim && active(), busyKey: () => 'goal.flight', places };
  };
})();
