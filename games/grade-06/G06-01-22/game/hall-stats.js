// Takım Menajeri — L08 (top kuleleri), L09 (top rafı) ve L10 (tahterevalli) salonda oynanır. Yalnız görünüm:
// durum season.js kurallarındadır; dokunuş kimlikleri (col-, tool-, undo-, stem-, mark-, at-, line-, run) aynıdır.
(() => {
  'use strict';
  window.TM_HALL_STATS = (C) => {
    const { R, K, api, t, el, btn, face, board, controls, world, coach, g, sx, sy, view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick } = C;
    const FLOOR = R.COURT.floorY, S = () => K().S, st = () => S().task.steps[S().si];
    const active = () => {
      const s = S();
      if (!s || s.done || !s.task) return false;
      const x = st();
      return !!x && (x.k === 'wall' || x.k === 'stem' || x.k === 'beam' || (x.k === 'who' && ['walls', 'stems', 'pivots'].includes(x.show?.type)));
    };
    const now = () => performance.now();
    let flights = [], seen = null, endAt = 0, endKey = '';
    const FLY = 420;

    function layout(w, h) {
      if (!active()) return null;
      const floorAt = h - 68, s = Math.min((w - 204) / 1140, floorAt / (FLOOR - 90), (floorAt - 92) / (FLOOR - 154));
      return { s, ox: Math.max(0, (w - 204 - 1140 * s) / 2), floorAt };
    }
    const free = () => world.clientWidth - 208;
    const below = () => coach.offsetTop + coach.offsetHeight + 6;

    // ---------------------------------------------------------------- yerleşim (dünya)
    /** Kule sahası: tek seri ortada; iki seri yan yana, her birinin atıcısı solunda. */
    const lane = (i, n) => (n === 1 ? { player: 185, x0: 340, gap: 122 } : { player: 70 + i * 565, x0: 168 + i * 565, gap: 76 });
    const cone = (i, n, v) => lane(i, n).x0 + v * lane(i, n).gap;
    const R_BALL = 14, ballY = (k) => FLOOR - 34 - k * (R_BALL * 2 + 1);
    /** Raf dolabı: kök 0 en üstte, beş göz. */
    const cabinet = (i, n) => (n === 1 ? { x: 330, w: 640 } : { x: 20 + i * 565, w: 545 });
    const ROW = 64, RACK = 5 * ROW / 0.859, TOP = FLOOR - RACK + 0.066 * RACK, rowY = (s) => TOP + s * ROW;
    /** Tahterevalli: ekrandaki düğme ızgarasıyla aynı hizada (yarım adım başına bir göz). */
    function scale(i, n) {
      const v = view(), span = (free() - 16) / n, cell = (span - (n > 1 ? 36 : 0)) / 21, left = 8 + i * span + (n > 1 ? 18 : 0);
      const x = (val) => (left + (val * 2 + 0.5) * cell - v.ox) / v.s;
      return { x, cell, left };
    }
    const PLANK = FLOOR - 120;

    // ---------------------------------------------------------------- neler var
    const walls = () => S().made.walls;
    /** Bu adımda sahada duran kurulum: [{p, ...}] ve türü. */
    function sets() {
      const x = st(), s = S(), type = x.k === 'who' ? x.show.type : x.k;
      if (type === 'wall' || type === 'walls') return { type: 'wall', list: walls().map((w) => ({ p: w.p, w })) };
      if (type === 'stem' || type === 'stems') {
        const step = s.task.steps.find((y) => y.k === 'stem');
        return { type: 'stem', list: step.sets.map((d, i) => ({ p: d.p, data: d.v, w: s.made.stems[i] })) };
      }
      if (x.k === 'beam') return { type: 'beam', list: [{ p: x.p, step: x }] };
      return { type: 'beam', list: s.task.steps.filter((y) => y.k === 'beam').map((y) => ({ p: y.p, step: y })) };
    }

    /** Yeni konan top atıcıdan hedefe uçar (düğmeler beklemez). */
    function sync() {
      if (!active()) { flights = []; seen = null; return; }
      const s = S(), { type, list } = sets();
      const sizes = type === 'wall' ? list.map((l) => l.w.placed.length) : type === 'stem' ? list.map((l) => l.w.hung.length) : [s.pivot === null ? 0 : 1];
      const key = `${s.variant} ${s.si}`;
      if (seen?.key === key && !quick()) sizes.forEach((n, i) => {
        if (n === seen.sizes[i] + 1 && type !== 'beam') flights.push({ i, k: n - 1, t0: now() });
        if (type === 'beam' && st().mode === 'add' && s.pivot !== seen.pivot) flights = [{ i: 0, k: 0, t0: now() }];
      });
      seen = { key, sizes, pivot: s.pivot };
      const done = s.waitGo || st().k === 'who';
      if (done && endKey !== key) { endKey = key; endAt = now(); if (s.waitGo) { if (s.task.failed) sounds.warn?.(); else sounds.ok?.(); } }
      if (!done) { endKey = ''; endAt = 0; }
    }
    const age = () => (endAt ? (quick() ? 5000 : now() - endAt) : 0);
    const good = () => S().waitGo && !S().task.failed;
    const bad = () => S().waitGo && !!S().task.failed;
    const wobble = (i) => (bad() && age() < 900 ? Math.sin(age() / 45 + i) * 7 * (1 - age() / 900) : 0);

    // ---------------------------------------------------------------- kanvas
    const flight = (from, to, u) => ({ x: from.x + (to.x - from.x) * u, y: from.y + (to.y - from.y) * u - Math.sin(Math.PI * u) * 130 });
    const flying = (i, k) => flights.find((f) => f.i === i && f.k === k && now() - f.t0 < FLY);
    function plate(text, x, y, fill, ink, size = 26) {
      const s = view().s;
      g.save(); g.font = `700 ${Math.max(14, size * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(text).width + 22 * s, h = size * 1.5 * s;
      g.fillStyle = fill; g.strokeStyle = '#123236'; g.lineWidth = 3 * s; g.beginPath(); g.roundRect(sx(x) - w / 2, sy(y) - h / 2, w, h, 9 * s); g.fill(); g.stroke();
      g.fillStyle = ink; g.fillText(text, sx(x), sy(y) + 1); g.restore();
    }
    function athlete(p, x, pose, lift = 0, size = 0.7) {
      drawPlayer(p || 'diken', sx(x), pose, courtK(p || 'diken') * size, 0, lift * view().s);
    }
    const hop = (i) => (good() && age() < 1600 ? Math.abs(Math.sin(age() / 110 + i)) * 45 : 0);

    function drawCone(x) {
      const s = view().s, px = sx(x), py = sy(FLOOR - 2);
      g.fillStyle = '#e2560f'; g.strokeStyle = '#4a2c12'; g.lineWidth = 3 * s;
      g.beginPath(); g.moveTo(px - 27 * s, py); g.lineTo(px - 19 * s, py - 8 * s); g.lineTo(px - 7 * s, py - 48 * s); g.lineTo(px + 7 * s, py - 48 * s); g.lineTo(px + 19 * s, py - 8 * s); g.lineTo(px + 27 * s, py); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#fff8e8'; g.lineWidth = 6 * s; g.beginPath(); g.moveTo(px - 13 * s, py - 24 * s); g.lineTo(px + 13 * s, py - 24 * s); g.stroke();
    }
    function drawWalls(list) {
      const s = view().s, x = st(), n = list.length;
      list.forEach(({ p, w }, i) => {
        const data = x.k === 'wall' ? x.walls[i].v : w.placed;
        const thrown = flights.some((f) => f.i === i && now() - f.t0 < 200);
        athlete(p, lane(i, n).player, thrown ? 'shoot' : good() ? 'happy' : 'ready', hop(i));
        const count = (v) => w.placed.filter((y) => y === v).length;
        for (let v = 0; v <= 5; v++) {
          const cx = cone(i, n, v) + (bad() && count(v) !== data.filter((y) => y === v).length ? wobble(v) * 2 : 0);
          drawCone(cx);
          let k = 0;
          w.placed.forEach((y, idx) => {
            if (y !== v) return;
            const level = k++, f = flying(i, idx);
            const at = f ? flight({ x: lane(i, n).player, y: FLOOR - 190 }, { x: cx, y: ballY(level) }, (now() - f.t0) / FLY) : { x: cx + wobble(level), y: ballY(level) };
            drawBall(at.x, at.y, f ? now() / 90 : 0, 1, 0.62);
          });
          if (w.crown.includes(v)) { g.font = `${Math.max(20, 40 * s)}px system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#123236'; g.fillText('👑', sx(cx), sy(ballY(k) - 16 - (good() ? hop(v) / 3 : 0))); }
        }
        // ip: işaretlenen en soldaki koniden en sağdakine gerilir
        if (w.tape.length) {
          const xs = w.tape.map((v) => cone(i, n, v)).sort((a, b) => a - b);
          g.strokeStyle = '#123236'; g.lineWidth = 11 * s; g.lineCap = 'round';
          g.beginPath(); g.moveTo(sx(xs[0]), sy(FLOOR - 16)); g.lineTo(sx(xs.at(-1)), sy(FLOOR - 16)); g.stroke();
          g.strokeStyle = '#ffd166'; g.lineWidth = 6 * s; g.stroke();
          for (const px of xs) { g.fillStyle = '#ffd166'; g.beginPath(); g.arc(sx(px), sy(FLOOR - 16), 10 * s, 0, 7); g.fill(); g.strokeStyle = '#123236'; g.lineWidth = 3 * s; g.stroke(); }
        }
      });
    }

    function drawShelves(list) {
      const s = view().s, x = st(), n = list.length;
      list.forEach(({ p }, i) => {
        const c = cabinet(i, n), shake = wobble(i);
        const img = C.art.rack;
        if (img.complete && img.naturalWidth) g.drawImage(img, sx(c.x + shake), sy(FLOOR - RACK), c.w * s, RACK * s);
        if (n === 1) athlete(p, 185, flights.some((f) => now() - f.t0 < 200) ? 'shoot' : good() ? 'happy' : 'ready', hop(i), 0.85);
      });
      if (x.k === 'stem' && n === 1 && !S().waitGo) {
        const next = list[0].data[list[0].w.hung.length];
        if (next !== undefined) { drawBall(185, 372, 0, 1, 1.5); plate(String(next), 185, 372, '#fffdf4', '#123236', 40); }
      }
    }

    function drawSeesaws(list) {
      const s = view().s, x = st(), n = list.length;
      list.forEach(({ p, step }, i) => {
        const sc = scale(i, n), add = step.mode === 'add', k = S();
        const pivot = x.k === 'who' ? k.made.pivots[p] ?? null : add ? step.target : k.pivot;
        const extra = add ? k.pivot : null, tip = x.k === 'beam' && k.waitGo ? k.tip : 0;
        const lean = x.k === 'beam' && k.waitGo ? Math.min(1, age() / 700) : 0;
        const a = sc.x(0) - 22, b = sc.x(10) + 22, mid = pivot === null ? sc.x(5) : sc.x(pivot);
        const reach = Math.max(mid - a, b - mid, 1), angle = tip * Math.min(0.13, Math.asin(Math.min(1, 92 / reach))) * lean;
        if (pivot !== null) sprite('wedge', sx(mid), sy(FLOOR - 2), 112 * s);
        g.save(); g.translate(sx(mid), sy(PLANK)); g.rotate(angle); g.translate(-sx(mid), -sy(PLANK));
        const img = C.art.plank;
        if (img.complete && img.naturalWidth) g.drawImage(img, sx(a), sy(PLANK - 5), (b - a) * s, 26 * s);
        const stacks = {};
        const put = (val, added) => {
          const level = (stacks[val] = (stacks[val] || 0) + 1) - 1, r = n === 1 ? 19 : 15;
          // devrilen tahtada ağır olmayan uçtaki toplar aşağı yuvarlanır
          const roll = tip && lean ? tip * Math.max(0, age() - 500) / 14 : 0;
          const bx = sc.x(val) + Math.max(-40, Math.min(40, roll)), by = PLANK - 6 - r - level * (r * 2 - 2);
          const f = added && flying(0, 0);
          if (f) { const at = flight({ x: 185, y: 300 }, { x: bx, y: by }, (now() - f.t0) / FLY); drawBall(at.x, at.y, now() / 90, 1, r / 23); return; }
          drawBall(bx, by - (good() ? hop(level) / 4 : 0), 0, 1, r / 23);
          if (added) { g.strokeStyle = '#ffd166'; g.lineWidth = 5 * s; g.beginPath(); g.arc(sx(bx), sy(by), (r + 4) * s, 0, 7); g.stroke(); }
        };
        for (const val of step.values) put(val, false);
        if (extra !== null && extra !== undefined && x.k === 'beam') put(extra, true);
        g.restore();
        // cetvel: tahtayla dönmez, düğmelerle aynı hizada okunur
        g.fillStyle = 'rgba(255,248,232,.95)'; g.fillRect(sx(a), sy(PLANK + 30), (b - a) * s, 24 * s);
        g.fillStyle = '#123236'; g.font = `700 ${Math.max(14, 22 * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (let val = 0; val <= 10; val++) g.fillText(String(val), sx(sc.x(val)), sy(PLANK + 43));
      });
      if (list.length === 1 && good()) { athlete('komur', 70, 'happy', hop(1), 0.55); athlete('sirik', 1090, 'happy', hop(2), 0.45); }
    }

    function draw() {
      const { type, list } = sets();
      drawHoop(true);
      if (type === 'wall') drawWalls(list); else if (type === 'stem') drawShelves(list); else drawSeesaws(list);
      // sonuç tabelada da görünür
      const x = st(), k = S();
      if (good() && age() > 300 && x.k !== 'who') {
        const text = x.k === 'wall' ? (x.ask === 'mode' ? t('st.board.mode', { v: R.season.modes(x.walls[0].v).join(' ve ') }) : x.ask === 'range' ? t('st.board.range', { v: R.season.range(x.walls[0].v) }) : t('st.board.built'))
          : x.k === 'stem' ? (x.ask === 'median' ? t('st.board.median', { v: String(R.season.median(x.sets[0].v)).replace('.', ',') }) : x.ask === 'mode' ? t('st.board.mode', { v: R.season.modes(x.sets[0].v).join(' ve ') }) : t('st.board.range', { v: R.season.range(x.sets[0].v) }))
            : t('st.board.mean', { v: String(k.pivot === null ? '' : x.mode === 'add' ? x.target : k.pivot).replace('.', ',') });
        plate(text, 1000, 285, '#123236', '#ffd166', 30);
      }
    }

    // ---------------------------------------------------------------- dokunma katmanı
    function place(e, left, top, width, ht) { Object.assign(e.style, { left: `${left}px`, top: `${top}px`, width: `${width}px`, height: ht ? `${ht}px` : 'auto' }); return e; }
    /** Kural şu an bu işi kabul ediyorsa düğme, etmiyorsa düz kutu. */
    function hot(id, css, label) {
      if (id && C.legal().has(id) && !S().waitGo) return btn(board, id, '', css, label);
      const d = el(board, 'div', '', css); if (label) { d.setAttribute('role', 'img'); d.setAttribute('aria-label', label); } return d;
    }
    const col = (i, n) => ({ left: (i * free()) / n + 4, width: free() / n - 8 });

    /** Üst şerit: oyuncunun maç kâğıdı (sıradaki sayı işaretli) ya da “çizgiye gönder” düğmesi. */
    function header(i, n, p, data, used, label) {
      const x = st();
      // rafta üst şerit dolabın ilk gözünü örtmez
      const top = Math.max(below(), sets().type === 'stem' ? Math.min(sy(264), sy(TOP) - (x.k === 'who' ? 60 : 46)) : sy(264));
      const span = col(i, n);
      if (x.k === 'who') {
        const can = R.season.candidates(S()).includes(p);
        const b = hot(can ? `line-${p}` : null, 'sendcard', t('st.send', { name: nameOf(p) }));
        face(b, p); el(b, 'span', t('st.send', { name: nameOf(p) }));
        if (b.tagName === 'BUTTON') { b.classList.add('drag', 'hallman'); }
        place(b, span.left + span.width / 2 - 130, top, 260, 56);
        return;
      }
      if (!data) return;
      const row = el(board, 'div', '', 'tickets'); row.setAttribute('role', 'img'); row.setAttribute('aria-label', t('seriesList', { list: data.join(' · ') }));
      if (p) face(row, p);
      el(row, 'b', label);
      data.forEach((val, k) => el(row, 'span', String(val), k < used ? 'used' : k === used ? 'next' : ''));
      place(row, span.left, top, n === 1 ? Math.min(span.width, 640) : span.width, 0);
    }

    function render() {
      const s = S(), x = st(), v = view(), { type, list } = sets(), n = list.length, floor = v.floor;
      board.classList.add('hall');
      controls.style.visibility = '';
      coach.classList.toggle('unhappy', bad());
      coach.classList.toggle('pleased', good());
      const live = !s.waitGo && x.k !== 'who';
      if (type === 'wall') {
        list.forEach(({ p, w }, i) => {
          header(i, n, p, x.k === 'wall' ? x.walls[i].v : null, w.placed.length, t('st.tickets'));
          for (let val = 0; val <= 5; val++) {
            const count = w.placed.filter((y) => y === val).length, wide = lane(i, n).gap * v.s;
            const b = hot(live ? `col-${i}-${val}` : null, `conecol${w.tape.includes(val) ? ' taped' : ''}`, t('dotCol', { v: val, n: count }));
            el(b, 'b', String(val));
            place(b, sx(cone(i, n, val)) - wide / 2 + 1, sy(TOP + 40), wide - 2, floor + 62 - sy(TOP + 40));
          }
          if (live && C.legal().has(`undo-${i}`)) { const b = btn(board, `undo-${i}`, t('undo'), 'undoball'); place(b, sx(lane(i, n).player) - 52, floor + 8, 104, 56); }
        });
        if (x.k === 'wall' && x.ask && !s.waitGo) for (const tool of ['dot', x.ask === 'mode' ? 'crown' : 'tape']) {
          if (s.tool === tool) { const b = el(controls, 'button', t(`tool.${tool}`), 'big on'); b.type = 'button'; b.disabled = true; b.setAttribute('aria-pressed', 'true'); }
          else btn(controls, `tool-${tool}`, t(`tool.${tool}`), 'big');
        }
        if (live) btn(controls, 'run', t('runWall'), 'big go');
      } else if (type === 'stem') {
        list.forEach(({ p, data, w }, i) => {
          const c = cabinet(i, n), next = data[w.hung.length];
          header(i, n, p, x.k === 'stem' && (n > 1 || data.length) ? data : null, w.hung.length, next === undefined ? t('markNow') : t('nextScore', { v: next }));
          for (let row = 0; row < 5; row++) {
            const b = hot(live && w.hung.length < data.length ? `stem-${i}-${row}` : null, 'stemtag', t('stemKeyLabel', { s: row }));
            b.textContent = `${row} |`;
            place(b, sx(c.x + 6), sy(rowY(row)) + 1, 76 * v.s, ROW * v.s - 3);
            const leaves = w.hung.map((h, k) => ({ h, k, leaf: data[k] % 10 })).filter((y) => y.h === row).sort((m, o) => m.leaf - o.leaf);
            const shelf = el(board, 'div', '', 'shelf'); place(shelf, sx(c.x + 88), sy(rowY(row)) + 1, (c.w - 98) * v.s, ROW * v.s - 3);
            for (const y of leaves) {
              if (flying(i, y.k)) continue;
              const on = w.marks.includes(y.k), can = live && C.legal().has(`mark-${i}-${y.k}`);
              const leaf = can ? btn(shelf, `mark-${i}-${y.k}`, String(y.leaf), `leafball${on ? ' on' : ''}`, t('leafLabel', { s: row, y: y.leaf })) : el(shelf, 'div', String(y.leaf), `leafball${on ? ' on' : ''}`);
              if (can) leaf.setAttribute('aria-pressed', String(on));
            }
          }
          if (live && C.legal().has(`undo-${i}`)) btn(controls, `undo-${i}`, n > 1 ? `${t('undo')} · ${nameOf(p)}` : t('undo'), 'big');
        });
        // uçuş bitince raf yeniden çizilir
        if (flights.some((f) => now() - f.t0 < FLY)) setTimeout(() => { if (active()) C.render(); }, FLY);
        if (live) btn(controls, 'run', t('runStem'), 'big go');
      } else {
        if (x.k === 'who') list.forEach(({ p }, i) => header(i, n, p));
        else {
          const add = x.mode === 'add';
          const card = el(board, 'div', '', 'tickets'); if (x.p) face(card, x.p);
          el(card, 'b', add ? t('st.beamAdd', { t: String(x.target).replace('.', ',') }) : t('st.beamData'));
          x.values.forEach((val) => el(card, 'span', String(val)));
          place(card, 8, Math.max(below(), sy(264)), Math.min(free(), 700), 0);
          if (live) {
            const sc = scale(0, 1);
            for (let h = 0; h <= 20; h += add ? 2 : 1) {
              const b = btn(board, `at-${h}`, String(h / 2).replace('.', ','), `stopper${s.pivot === h / 2 ? ' on' : ''}`, t(add ? 'ballAt' : 'pivotAt', { v: String(h / 2).replace('.', ',') }));
              b.setAttribute('aria-pressed', String(s.pivot === h / 2));
              place(b, sc.left + h * sc.cell + 1, floor + 8, sc.cell * (add ? 1.6 : 1) - 2, 56);
              if (add) b.style.left = `${Math.max(2, sc.left + h * sc.cell + sc.cell / 2 - sc.cell * 0.8)}px`;
            }
            btn(controls, 'run', t('runBeam'), 'big go');
          }
        }
      }
      if (s.task.them !== undefined) el(el(board, 'div', '', 'counter'), 'div', t('score', { a: s.score, b: s.task.them }), 'score');
    }

    function drop(id) { if (st().k === 'who') api.step(id); }
    function goal() {
      const x = st(), s = S();
      if (s.waitGo) return null;
      if (x.k === 'who') return x.rule ? t(`s.rule.${x.rule}`, { n: x.need }) : t(`who.${x.show.type}`);
      const pick = s.task.steps.find((y) => y.k === 'who');
      const rule = pick?.rule ? ` ${t(`s.rule.${pick.rule}`, { n: pick.need })}` : '';
      if (x.k === 'wall') return `${t(`wallAsk.${x.ask || 'hang'}`)}${rule}`;
      if (x.k === 'stem') return t(`stemAsk.${x.ask}`);
      return x.mode === 'add' ? t('beamAddAsk', { t: String(x.target).replace('.', ',') }) : t('beamAsk');
    }
    return { active, layout, draw, render, sync, drop, goal, inIntro: () => false, cheering: () => active() && good() && age() < 1600, later: () => {}, busy: () => false, busyKey: () => 'goal.flight', places: () => ({}), hurry: () => false };
  };
})();
