// Takım Menajeri — L05 sahnesi: oyuncular salonda durur, çocuk onları taşır; pota hep görünür.
// Koşullar sahnededir: kenarda sargılı oturanlar, rakip savunmanın durduğu yerler, forma numaraları,
// elinde top ya da yanında şişe olan, duvardaki iş listesi. Yalnız görünüm: durum hall5.js kurallarındadır.
(() => {
  'use strict';
  window.TM_HALL_VIEW = (C) => {
    const { R, K, api, t, el, btn, face, board, controls, world, coach, g, sx, sy, view, drawPlayer, drawBall, drawHoop, sprite, courtK, ART, nameOf, sounds, quick, still } = C;
    const BENCH = { diken: 56, sirik: 155, komur: 254, zipir: 353 }, ZONE = { far: 545, line: 765, near: 985 };
    /**
     * Aynı noktadaki oyuncuların dizilişi: [yatay kayma, arka sıra mı]. Arka sıra zeminde bir adım geridedir
     * (ayaklar yerde); grup komşu noktadaki savunmacıya uzanmaz.
     */
    const SPOTS = [[[0, 0]], [[-55, 0], [55, 0]], [[-88, 0], [0, 1], [88, 0]], [[-105, 0], [-40, 1], [40, 0], [105, 1]]];
    const BACK = 60, RIM = { x: 1044, y: 294 }, FLY = 780, AFTER = 360, FRONT = 104;
    let anim = null, seenRun = -1, seenShot = -1, seenRival = -1, seenDemo = -1, bookClosed = -1, book = null;
    let intro = null, seenIntro = -1, seenRace = -1, bookOpen = -1, lift = 0;
    let actSeen = -1, actAt = 0;
    let listOpen = -1, party = null, seenParty = -1, pending = false, lastDraw = 0, voice = null;
    const later = (tone) => { voice = tone; };
    const shown = {}; // ekrandaki konum: hedefe doğru koşar
    function again() { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; C.draw(); }); } }
    /** Konum hedefe yumuşakça yaklaşır; hareket azaltılmışsa doğrudan hedeftedir. */
    function glide(key, x, y, dt) {
      const c = shown[key];
      if (!c || quick() || Math.abs(c.x - x) > 700) { shown[key] = { x, y }; return { x, y, moving: false }; }
      const k = Math.min(1, dt / 120);
      c.x += (x - c.x) * k; c.y += (y - c.y) * k;
      const moving = Math.abs(x - c.x) + Math.abs(y - c.y) > 3;
      if (moving) again(); else { c.x = x; c.y = y; }
      return { x: c.x, y: c.y, moving };
    }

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
      const h = S().h, out = {};
      const line = h.proof && h.phase === 'done' ? h.proof.ids : null;
      for (const p of R.IDS) {
        if (line?.includes(p)) { const k = line.indexOf(p), gap = 170; out[p] = { x: 700 - (gap * (line.length - 1)) / 2 + k * gap, back: 0, zone: null, gap: 150, size: 0.92, proof: true }; continue; }
        if (intro) {
          const i = intro.lines.findIndex((l) => l.p === p);
          if (i >= 0) { const xs = intro.lines.length > 2 ? [500, 750, 990] : [580, 860]; out[p] = { x: xs[i], back: 0, zone: null, gap: 160, size: intro.size, flip: i === intro.lines.length - 1 }; continue; }
        }
        if (anim?.demo?.p === p) { out[p] = { x: ZONE[anim.demo.z] - 100, back: 0, zone: null, gap: 98, size: 0.84 }; continue; }
        const z = h.plan[p];
        if (!z) { out[p] = { x: BENCH[p], back: 0, zone: null, gap: 98, size: 0.84 }; continue; }
        const group = R.IDS.filter((id) => h.plan[id] === z), [dx, back] = SPOTS[group.length - 1][group.indexOf(p)];
        out[p] = { x: ZONE[z] + dx, back, zone: z, gap: group.length > 1 ? 108 : 150, rows: group.length > 2, size: group.length > 2 ? 0.78 : 1 };
      }
      return out;
    }
    const unit = (p) => courtK(p) / view().s; // sanat pikseli → dünya
    const height = (p, pose = 'ready') => (ART[p]?.[pose]?.h || 420) * courtK(p);

    // ---------------------------------------------------------------- canlandırma
    function start(kind, balls, opts = {}) {
      if ((quick() && !(kind === 'race' && still())) || !balls.length) return;
      const a = anim = { kind, balls, demo: kind === 'demo' ? { p: balls[0].p, z: balls[0].z } : null, t0: null, time: opts.at || 0, skipTo: opts.at || 0, paused: !!opts.paused, half: opts.half,
        end: Math.max(...balls.map((b) => b.at + (b.fly || FLY))) + AFTER + (kind === 'demo' ? 700 : 250) };
      for (const b of balls) if (a.time >= b.at + (b.fly || FLY)) b.heard = true;
      sounds.release();
      const tick = (ts) => {
        if (anim !== a || a.paused) return;
        a.t0 ??= ts - a.skipTo;
        // “Hızlandır”: sahne atlanmaz, saati hızlanır; her atış ve sonuç görülür
        if (a.rate && a.last) a.t0 -= (ts - a.last) * (a.rate - 1);
        a.last = ts;
        a.time = ts - a.t0;
        // yarı yolda durur: “kim kazanır?” tahmini
        if (a.half && !S().h.half && a.time >= a.half) { a.time = a.half; a.paused = true; api.step('halftime'); return; }
        for (const b of balls) if (!b.heard && a.time >= b.at + (b.fly || FLY)) { b.heard = true; if (b.r === 2) sounds.net(); else if (b.r === 1 || b.r === 'block') sounds.rim(); else sounds.floor(); }
        C.draw(); tickBook();
        if (a.time < a.end) return requestAnimationFrame(tick);
        anim = null;
        if (a.kind === 'race') { api.step('raced'); return; }
        // tepki ve ses ancak sonuç görüldükten sonra
        if (voice === 'ok') sounds.ok(); else if (voice === 'warn') sounds.warn();
        voice = null;
        C.render();
      };
      a.resume = () => { a.paused = false; a.t0 = null; a.last = 0; a.skipTo = a.time; requestAnimationFrame(tick); };
      if (!a.paused) requestAnimationFrame(tick);
    }
    /** Atışma: ikisi sırayla atar; skor adım adım büyür, yarıda tahmin sorulur. */
    function race() {
      const x = st(), h = S().h, at = places(), [a, b] = x.who, balls = [];
      // ilk atışma ağırdan, sonrakiler hızlı; hareket azaltıldıysa top uçmaz, sayaç adım adım artar
      const calm = still(), turn = calm ? 450 : S().duels > 1 ? 340 : 600, fly = calm ? 1 : Math.round(turn * 0.85);
      for (let k = 0; k < x.data[a][x.open].length; k++) [a, b].forEach((p, i) => { const q = x.data[p][x.open][k]; balls.push({ p, k, r: q.r, fly, from: from(at[p], p), at: 300 + (k * 2 + i) * turn }); });
      const half = 300 + x.data[a][x.open].length * turn - 20;
      start('race', balls, { half, at: h.guess || h.half ? half : 0, paused: h.half && !h.guess });
    }
    function startIntro() {
      const x = st(), long = S().ti === 0, gap = long ? 1700 : 800;
      const it = intro = { lines: x.claims, gap, time: 0, end: gap * (x.claims.length - 1) + (long ? 2600 : 1400), size: 1 };
      const who = x.claims.map((l) => l.p), room = view().floor - (coach.offsetTop + coach.offsetHeight) - 2 * Math.max(70, 110 * view().s);
      it.size = Math.max(1, Math.min(1.4, room / Math.max(...who.map((p) => height(p, 'shoot')))));
      if (still()) { it.time = it.end; return; }
      const tick = (ts) => { if (intro !== it) return; it.time += (ts - (it.last ?? ts)) * (it.rate || 1); it.last = ts; C.draw(); if (it.time < it.end) return requestAnimationFrame(tick); intro = null; C.render(); };
      requestAnimationFrame(tick);
    }
    const from = (at, p) => ({ x: at.x + 22, y: R.PLAYERS[p].y - (at.back ? BACK : 0) });
    function practice(kind, rows) {
      const at = places(), balls = [];
      // oyuncular sırayla birer top atar
      for (let k = 0; k < rows[0].shots.length; k++) rows.forEach((row, i) => balls.push({ p: row.p, k, r: row.shots[k].r, from: from(at[row.p], row.p), at: (k * rows.length + i) * Math.max(120, Math.ceil(580 / rows.length)) }));
      start(kind, balls);
    }
    function sync() {
      if (!active()) { anim = null; party = null; intro = null; return; }
      const s = S(), v = s.variant, h = s.h, x = st();
      if (h.phase !== 'done') party = null;
      if (anim?.kind === 'race' && h.phase !== 'race') anim = null;
      if (h.phase !== 'set' || x.kind === 'match') intro = null;
      // her iddia tartışmayla açılır; açılış türünü belli etmez
      if (h.pin !== null && actSeen !== v) { actSeen = v; actAt = quick() ? -1e9 : performance.now(); }
      if (x.kind !== 'match' && h.phase === 'set' && seenIntro !== v) { seenIntro = v; bookOpen = -1; if (!quick() || still()) startIntro(); }
      if (intro) return;
      // bölümün ilk görevi: savunmanın durduğu yerden atılan top bloklanır (bir kez, kısa)
      if (h.demo && seenDemo !== v && h.phase === 'set') {
        seenDemo = v;
        const z = x.guard[0];
        start('demo', [{ p: x.ball, z, r: 'block', from: from({ x: ZONE[z] - 100 }, x.ball), at: 500 }]);
      }
      if (anim?.kind === 'demo') return;
      if (s.task.kind === 'hallMatch' && h.phase === 'set' && !Object.keys(h.plan).length && seenRival !== v) {
        seenRival = v;
        // rakip koşar, zıplar, atar
        start('rival', [{ r: 2, from: { x: 800, y: 420 }, at: 1100 }]);
      }
      if (h.ran && seenRun !== v) { seenRun = v; if (!fair()) practice('practice', h.ran.rows); else bookClosed = v; }
      if (h.phase === 'race') {
        if (anim?.kind !== 'race' && seenRace !== v) { seenRace = v; race(); }
        else if (anim?.paused && h.guess) anim.resume();
      } else seenRace = -1;
      if (h.made !== null && seenShot !== v) {
        seenShot = v;
        // son hücum: seçim sahada görülür — blok, çemberden dönen top ya da sepet
        const z = h.plan[h.pick], blocked = z !== x.open;
        start('attack', [{ p: h.pick, z, r: blocked ? 'block' : h.made ? 2 : 1, from: from(places()[h.pick], h.pick), at: 400 }]);
      }
      // doğru çözülen görevde takım kısa bir sevinç yaşar; top havadayken ya da boşa gittiyse değil
      if (h.phase === 'done' && !s.task.failed && h.made !== false && !anim && seenParty !== v && !quick()) {
        seenParty = v; party = performance.now();
      }
    }
    /** Kurulum kavgaya uydu mu (skor yalnız o zaman sahaya yazılır). */
    const fair = () => { const x = st(), h = S().h; return (x.kind === 'duel' || h.dup) && h.pin === null && !!h.ran && (h.phase === 'race' || h.phase === 'read' || (h.phase === 'done' && (!h.code || h.code === 'E_ASK_PICK'))); };
    /** Panoya asılan sayfa: iki oyuncu o noktada sayfadaki sayıyı canlandırır. */
    const pinned = () => { const h = S().h; return h.pin === null ? null : st().pages[h.pin]; };
    /** Sahadaki sayaç potanın ve filenin üstüne binmez. */
    function scoreDisc(p, i, text, label, done, at, floor, s, unit_) {
      const c = shown[p] || { x: at[p].x }, r = (28 + done * 1.4) * s;
      let bx = sx(c.x) + (i ? 1 : -1) * 30 * s; const by = floor - height(p, 'shoot') * (at[p].size || 1) - r - 34 * s;
      // pota dibinde iki sayaç birlikte sola, yan yana çekilir (potaya ve birbirine binmez)
      if (at[p].zone === 'near') bx = sx(955) - r - (i ? 0 : 2 * r + 6 * s);
      g.fillStyle = '#123236'; g.strokeStyle = '#ffd166'; g.lineWidth = 4 * s; g.beginPath(); g.arc(bx, by, r, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ffd166'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.max(18, (30 + done) * s)}px Masal, system-ui`;
      g.fillText(text, bx, by - 3 * s);
      g.font = `700 ${Math.max(10, 13 * s)}px Masal, system-ui`; g.fillStyle = '#fffdf4';
      g.fillText(label, bx, by + r * 0.68);
      if (unit_) g.fillText(unit_, bx, by - r * 0.68);
    }
    /** Topun o andaki yeri: el → pota; sonra fileden düşer, çemberden sekerek döner ya da boşa düşer. */
    function ballAt(b, time) {
      const fly = b.fly || FLY, u = (time - b.at) / fly;
      if (u < 0) return null;
      if (b.r === 'block') { // savunmacının eline çarpar, geri düşer
        const hit = { x: ZONE[b.z] - 20, y: R.COURT.floorY - 215 };
        if (u <= 0.5) { const k = u * 2; return { x: b.from.x + (hit.x - b.from.x) * k, y: b.from.y + (hit.y - b.from.y) * k - Math.sin(k * Math.PI) * 50, a: 1 }; }
        const k = Math.min(1, (u - 0.5) / 0.75);
        return { x: hit.x - 130 * k, y: hit.y + (R.COURT.floorY - 18 - hit.y) * k * k, a: 1 };
      }
      const end = b.r === 2 ? { x: RIM.x, y: RIM.y - 12 } : b.r === 1 ? { x: 982, y: RIM.y - 14 } : { x: 945, y: 380 };
      if (u <= 1) {
        const c = { x: (b.from.x + end.x) / 2, y: b.r ? 20 : 90 }, v = 1 - u;
        return { x: v * v * b.from.x + 2 * v * u * c.x + u * u * end.x, y: v * v * b.from.y + 2 * v * u * c.y + u * u * end.y, a: 1 };
      }
      const w = (time - b.at - fly) / (b.fly ? 220 : AFTER);
      if (w > 1) return null;
      const to = b.r === 2 ? { x: RIM.x, y: 470 } : b.r === 1 ? { x: 880, y: 430 } : { x: 915, y: 620 };
      return { x: end.x + (to.x - end.x) * w, y: end.y + (to.y - end.y) * w * w - (b.r === 1 ? Math.sin(w * Math.PI) * 60 : 0), a: 1 - w * 0.5 };
    }

    // ---------------------------------------------------------------- kanvas
    function ring(x, y, colour, s) {
      g.strokeStyle = colour; g.lineWidth = 7 * s; g.beginPath(); g.ellipse(x, y, 62 * s, 16 * s, 0, 0, 7); g.stroke();
    }
    /** Son yarım saniyede fileden geçen top var mı (tribün ve kenar sevinir). */
    const cheering = () => active() && ((!!anim && anim.balls.some((b) => b.r === 2 && anim.time >= b.at + FLY && anim.time < b.at + FLY + 500)) || (!!party && performance.now() - party < 1700));
    function bubble(x, y, text, s, colour = '#fffdf4') {
      g.font = `700 ${Math.max(15, 27 * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const w = g.measureText(text).width + 22 * s, h = 38 * s;
      g.fillStyle = colour; g.strokeStyle = '#123236'; g.lineWidth = 2.5 * s;
      g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, 14 * s); g.fill(); g.stroke();
      g.fillStyle = '#123236'; g.fillText(text, x, y + 1);
    }
    function draw() {
      const s = view().s, h = S().h, at = places(), x = st(), floor = view().floor;
      const now = performance.now(), dt = Math.min(60, now - lastDraw || 16); lastDraw = now;
      const marked = (anim?.kind !== 'attack' && h.mark) || { bad: [], need: [] };
      const cheer = cheering(), joy = !!party && now - party < 1700;
      if (joy) again();
      // atış bölgeleri
      for (const [z, c] of Object.entries(ZONE)) {
        g.fillStyle = h.zone === z ? 'rgba(255,209,102,.65)' : 'rgba(255,255,255,.3)';
        g.beginPath(); g.ellipse(sx(c), floor - 4, 80 * s, 13 * s, 0, 0, 7); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3 * s; g.stroke();
      }
      if (anim?.kind === 'rival') {
        const run = Math.min(1, anim.time / 850), jump = Math.max(0, Math.min(1, (anim.time - 850) / 500));
        const bob = run < 1 ? Math.abs(Math.sin(anim.time / 75)) * 16 : Math.sin(jump * Math.PI) * 90;
        const fx = 1010 - 240 * run, fy = floor - 4 - bob * s;
        sprite('rival-1', sx(fx), fy, 250 * s);
        if (anim.time < 1100) drawBall(fx - 40, run < 1 ? 560 - Math.abs(Math.sin(anim.time / 110)) * 110 : 420 - bob, anim.time / 90, 1);
      }
      // rakip savunma: oyuncu gelince yarım adım geri ve yana çekilir; oyuncu önde kalır
      const blocks = [];
      (intro || (h.proof && h.phase === 'done') ? [] : guarded()).forEach((z, i) => {
        const blocker = anim?.balls.find((b) => b.r === 'block' && b.z === z);
        const up = blocker ? Math.sin(Math.max(0, Math.min(1, (anim.time - blocker.at) / FLY)) * Math.PI) * 75 : 0;
        const spots = R.IDS.filter((p) => at[p].zone === z).map((p) => at[p].x - ZONE[z]), here = spots.length > 0;
        // yüzü açık kalsın: en sağdaki oyuncunun da yanına çekilir
        const d = glide(`def${z}`, ZONE[z] + (here ? Math.min(156, Math.max(...spots) + 128) : 12), here ? 62 : 20, dt);
        sprite(`rival-${i + 2}`, sx(d.x), floor - (d.y + up) * s, 232 * s);
        if (blocker && anim.time >= blocker.at + FLY / 2 && anim.time < blocker.at + FLY / 2 + 900) blocks.push([sx(d.x), floor - (d.y + up + 262) * s]);
      });
      const order = R.IDS.slice().sort((a, b) => at[b].back - at[a].back || at[a].x - at[b].x);
      const badges = [], says = [];
      order.forEach((p, i) => {
        const q = at[p], hurt = x.rest.includes(p), c = glide(p, q.x, q.back ? BACK : 0, dt), back = c.y * s, px = sx(c.x), foot = floor - back;
        const chosen = !intro && h.who.includes(p) && !q.zone && h.phase === 'set';
        const throwing = anim && anim.balls.some((b) => b.p === p && anim.time >= b.at - 60 && anim.time < b.at + 240);
        const fan = !hurt && !throwing && !q.zone && cheer;
        const settled = fair() && h.phase === 'done' && !anim && !S().task.failed;
        const happy = !hurt && !throwing && (settled ? x.who.includes(p) && (!x.best || x.best === p) : fan || joy || (h.made && h.pick === p && !anim));
        if (marked.need.includes(p)) { g.fillStyle = 'rgba(255,209,102,.9)'; g.beginPath(); g.ellipse(px, foot - 3, 62 * s, 16 * s, 0, 0, 7); g.fill(); }
        if (marked.bad.includes(p)) ring(px, foot - 3, '#d7261e', s);
        if (chosen) ring(px, foot - 3, '#ffd166', s);
        const pose = hurt && !intro ? 'rest' : throwing ? 'shoot' : happy ? 'happy' : 'ready';
        const hop = c.moving ? Math.abs(Math.sin(now / 65 + i)) * 18 * s : (fan || joy) && !hurt && !quick() ? Math.abs(Math.sin(now / 95 + i * 1.9)) * 30 * s : chosen ? 12 * s : 0;
        drawPlayer(p, px, pose, courtK(p) * (q.size || 1), 0, hop, back, !!q.flip);
        // forma numarası
        let ny = foot - hop - height(p, pose) * (q.size || 1) * (hurt ? 0.5 : 0.43); const nx = px - 4 * s, r = 17 * s;
        if (x.bottle === p) ny = Math.min(ny, foot - 22 - 58 * s * (q.size || 1) - r); // forma sayısı şişenin üstünde kalır
        badges.push({ nx, ny, r, n: x.nums[p] });
        if (x.ball === p && !anim && !intro && !c.moving) { const m = ART[p]?.ready, u = unit(p) * (q.size || 1); drawBall(c.x + ((m?.hx || 220) - (m?.cx || 110)) * u, R.COURT.floorY - (m?.hy || 370) * u - c.y - hop / s, 0.4, 1); }
        // atışa hayvanın tepkisi
        const last = anim?.balls.filter((b) => b.p === p && b.r !== 'block' && anim.time >= b.at + FLY).at(-1);
        if (last && anim.kind !== 'race' && anim.time < last.at + FLY + 520) says.push([px, bubbleAt(at, p) - floor + foot, t(`h.react.${last.r}`), last.r === 2 ? '#ffd166' : '#fffdf4']);
      });
      // forma sayıları oyunculardan sonra çizilir: yanındaki oyuncu sayıyı örtmez
      for (const { nx, ny, r, n } of badges) {
        g.fillStyle = '#fffdf4'; g.strokeStyle = '#123236'; g.lineWidth = 2.5 * s; g.beginPath(); g.arc(nx, ny, r, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#123236'; g.font = `700 ${Math.max(13, 24 * s)}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), nx, ny + 1);
      }
      // su şişesi: sahibinin ayağının tam önünde, her şeyin üstünde
      if (!intro && (!anim || anim.kind === 'rival')) { const b = bottleAt(), c = shown[x.bottle], w = 26 * s * b.size, tall = 46 * s * b.size, bx = sx(c.x), foot = floor - c.y * s - 22;
        g.fillStyle = '#3aa7d8'; g.strokeStyle = '#0d3b52'; g.lineWidth = 3 * s;
        g.beginPath(); g.roundRect(bx - w / 2, foot - tall, w, tall, 7 * s); g.fill(); g.stroke();
        g.fillStyle = '#fffdf4'; g.fillRect(bx - w / 2 + 2 * s, foot - tall * 0.6, w - 4 * s, tall * 0.24);
        g.fillStyle = '#d7261e'; g.beginPath(); g.roundRect(bx - w * 0.3, foot - tall - 12 * s * b.size, w * 0.6, 13 * s * b.size, 3 * s); g.fill(); g.stroke();
      }
      const balls = anim ? anim.balls.map((b) => ({ b, p: ballAt(b, anim.time) })).filter((o) => o.p) : [];
      drawHoop(true);
      for (const { p } of balls) drawBall(p.x, p.y, p.x / 40, p.a);
      for (const [bx, by, text, colour] of says) bubble(bx, by, text, s, colour);
      for (const [bx, by] of blocks) bubble(bx, by, t('h.react.block'), s, '#ffb4a8');
      if (x.kind !== 'match') talkLayer(at, s, floor);
      // doğru karar, kaçan top: takım küsmez
      if (h.phase === 'done' && h.made === false && !S().task.failed && !anim) {
        const q = at[h.pick];
        if (q) bubble(sx(q.x), bubbleAt(at, h.pick), t('h.react.sorry'), s, '#cdeed4');
      }
    }

    /** Tepki balonunun yüksekliği: o noktadaki en uzun başın ve ad etiketinin üstünde; yan yana olanlar kademeli. */
    function bubbleAt(at, p) {
      const s = view().s, floor = view().floor, q = at[p];
      const near = R.IDS.filter((id) => at[id].zone === q.zone);
      const top = Math.min(...near.map((id) => floor - (at[id].back ? BACK * s : 0) - height(id, 'shoot') * (at[id].size || 1) - (at[id].back ? 26 : 0)));
      return top - 24 * s - (near.indexOf(p) % 2) * Math.max(24, 40 * s);
    }
    const guarded = () => (st().kind === 'match' ? Object.keys(ZONE).filter((z) => z !== st().open) : st().guard);
    /** Sözü satırlara böler. */
    function wrapText(text, max) {
      const out = [''];
      for (const word of text.split(' ')) {
        const next = out.at(-1) ? `${out.at(-1)} ${word}` : word;
        if (out.at(-1) && g.measureText(next).width > max) out.push(word); else out[out.length - 1] = next;
      }
      return out;
    }
    /** Atışmanın sahadaki her şeyi: tartışma sözleri, canlı skor, sonuca tepkiler. */
    function talkLayer(at, s, floor) {
      const h = S().h, x = st(), placed = [], wide = world.clientWidth;
      const say = (p, text, side, big = false, fixed = 0) => {
        const q = at[p], c = shown[p] || { x: q.x }, size = Math.max(14, (big ? 26 : 22) * s), line = size * 1.15;
        g.font = `700 ${size}px Masal, system-ui`; g.textAlign = 'center'; g.textBaseline = 'middle';
        const rows = wrapText(text, Math.max(150, 250 * s)), w = Math.max(...rows.map((r) => g.measureText(r).width)) + 22 * s, hh = rows.length * line + 14 * s;
        let bx = side < 0 ? sx(c.x) - w / 2 + 40 * s : side > 0 ? sx(c.x) + w / 2 - 40 * s : sx(c.x);
        bx = Math.min(wide - 6 - w / 2, Math.max(w / 2 + 6, bx));
        let y = fixed || floor - height(p, 'shoot') * (q.size || 1) - 22 * s - hh / 2;
        const hits = () => placed.some((o) => Math.abs(o.x - bx) < (o.w + w) / 2 + 4 && Math.abs(o.y - y) < (o.h + hh) / 2 + 4);
        for (let n = 0; n < 5 && hits(); n++) y -= hh / 2 + 6;
        placed.push({ x: bx, y, w, h: hh });
        g.fillStyle = '#fffdf4'; g.strokeStyle = '#123236'; g.lineWidth = 3 * s;
        g.beginPath(); g.moveTo(sx(c.x) - 9 * s, y + hh / 2 - 1); g.lineTo(sx(c.x), y + hh / 2 + 16 * s); g.lineTo(sx(c.x) + 9 * s, y + hh / 2 - 1); g.fill(); g.stroke();
        g.beginPath(); g.roundRect(bx - w / 2, y - hh / 2, w, hh, 14 * s); g.fill(); g.stroke();
        g.fillStyle = '#123236'; rows.forEach((r, i) => g.fillText(r, bx, y - ((rows.length - 1) * line) / 2 + i * line + 1));
      };
      if (intro) {
        const n = intro.lines.length;
        intro.lines.forEach((l, i) => { if (intro.time >= 200 + i * intro.gap) say(l.p, C.words(l), i === 0 ? -1 : i === n - 1 ? 1 : 0, true); });
        return;
      }
      const racing = anim?.kind === 'race', pg = pinned();
      if (fair()) {
        x.who.forEach((p, i) => {
          const total = x.data[p][x.open].length;
          const done = racing ? anim.balls.filter((q) => q.p === p && anim.time >= q.at + q.fly).length : h.phase === 'race' ? (h.half ? Math.floor(total / 2) : 0) : total;
          const score = R.season.hall.disc(x.data[p][x.open].slice(0, done), x.measure).v;
          scoreDisc(p, i, String(score), `${done}/${total}`, done, at, floor, s, x.measure === 'time' ? t('h.sec.short') : '');
        });
      }
      if (pg) {
        const k = Math.min(1, (performance.now() - actAt) / 1500);
        if (k < 1) again();
        pg.rows.forEach((r, i) => { const d = R.season.hall.pageDisc(r); scoreDisc(r.p, i, String(Math.round(d.v * k)), t('h.disc.shots', { n: d.n }), 10, at, floor, s, pg.m === 'time' ? t('h.sec.short') : ''); });
      }
      proofLayer(at, s, floor);
      if (h.phase !== 'done' || anim || h.pin !== null || (x.kind !== 'duel' && !h.dup)) return;
      if (fair()) {
        x.who.forEach((p, i) => say(p, t(!x.best ? 'h.duel.even' : p === x.best ? 'h.duel.win' : 'h.duel.lose'), i ? 1 : -1, false, floor - height(p, 'shoot') - 150 * s));
        return;
      }
      const out = x.who.filter((p) => !h.plan[p]), extra = R.IDS.filter((p) => h.plan[p] && !x.who.includes(p));
      if (h.code === 'E_GROUP' || h.code === 'E_ONE') { if (extra.length) say(extra[0], t('h.duel.extra'), 1); out.forEach((p) => say(p, t('h.duel.left'), -1)); }
      else if (h.code === 'E_OFF_TOPIC') say(x.a, t('h.duel.zone'), -1);
      else if (h.code === 'E_MEASURE') say(x.b, t('h.duel.measure'), 1);
    }

    /** Söylenen sahada denendi: herkes yan yana; boyda başların hizası ve sıra, bilgide her birinin kendi yazısı. */
    function proofLayer(at, s, floor) {
      const h = S().h, x = st();
      if (!h.proof || h.phase !== 'done') return;
      const tall = h.proof.variant === 'tall' || h.proof.variant === 'small';
      const order = R.season.hall.HEIGHT.filter((p) => h.proof.ids.includes(p));
      for (const p of h.proof.ids) {
        const c = shown[p] || { x: at[p].x };
        if (c.moving) continue;
        const bx = sx(c.x), top = floor - height(p, x.rest.includes(p) ? 'rest' : 'ready') * at[p].size;
        if (tall) { g.setLineDash([9 * s, 7 * s]); g.strokeStyle = '#123236'; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(bx - 78 * s, top); g.lineTo(bx + 78 * s, top); g.stroke(); g.setLineDash([]); }
        const v = h.proof.variant, job = Object.keys(x.duty).find((j) => x.duty[j] === p);
        const text = tall ? t('h.proof.height', { n: order.indexOf(p) + 1 }) : v === 'num' ? t('h.proof.number', { n: x.nums[p] }) : job ? t(`h.list.${job}`) : t('h.proof.none');
        bubble(bx, top - 30 * s, text, s, p === x.target ? '#ffd166' : p === h.pick ? '#ffb4a8' : '#fffdf4');
      }
    }

    /** Şişenin sahibi ve yatay yeri (dünya). */
    function bottleAt() {
      const p = st().bottle, q = places()[p];
      return { p, x: q.x, back: q.back, size: q.size || 1 };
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
    const seen = (p) => { const x = st(), h = S().h, z = places()[p].zone, row = fair() && h.phase !== 'race' && h.ran.rows.find((r) => r.p === p), pv = pinned()?.rows.find((r) => r.p === p); return [pv && t('h.score', { n: pv.v }), z && t('h.at', { z: t(`h.zone.${z}`) }), t('h.number', { n: x.nums[p] }), x.rest.includes(p) && t('h.injured'), x.ball === p && t('h.hasBall'), x.bottle === p && t('h.hasBottle'), row && t('h.score', { n: R.season.hall.value(row.shots, h.ran.measure) })].filter(Boolean).join(', '); };
    const below = () => coach.offsetTop + coach.offsetHeight + 6 + lift;
    const bookWidth = () => Math.max(286, Math.min(330, sx(430)));
    /** Son hücum tablosu üç sütunda “N atışta” yazar: defterden geniştir. */
    const tableWidth = () => Math.max(372, bookWidth());

    function notebook() {
      const s = S(), h = s.h, ran = h.ran, x = st(), mark = h.mark || { bad: [], need: [] };
      book = el(board, 'div', '', 'nbook');
      const landed = !anim;
      place(book, 8, below(), bookWidth());
      const head = el(book, 'div', '', 'nhead');
      el(head, 'b', t('h.bookTitle', { c: t(ran.measure === 'time' ? 'h.sec' : `s.h.count.${ran.measure}`) }), s.task.failed && x.measure && x.measure !== ran.measure ? 'bad' : '');
      const close = el(head, 'button', t('h.bookClose'), 'nclose'); close.type = 'button';
      close.onclick = () => { bookClosed = s.variant; C.render(); };
      for (const r of ran.rows) {
        const line = el(book, 'div', '', `nrow${!landed ? '' : mark.bad.includes(r.p) ? ' bad' : mark.need.includes(r.p) ? ' need' : ''}`); face(line, r.p);
        el(line, 'span', `${nameOf(r.p)} · ${t(`h.zone.${r.zone}`)}`, 'nwho');
        const box = el(line, 'span', '', 'marks');
        const words = r.shots.map((q) => (ran.measure === 'time' ? q.t : t(ran.measure === 'basket' ? (q.r === 2 ? 'h.hit' : 'h.air') : q.r > 0 ? 'h.rimmed' : 'h.air')));
        box.setAttribute('role', 'img'); box.setAttribute('aria-label', t('h.row', { name: nameOf(r.p), z: t(`h.zone.${r.zone}`), list: words.join(', ') }));
        r.shots.forEach((q, k) => {
          const on = ran.measure === 'basket' ? q.r === 2 : q.r > 0;
          const m = el(box, 'i', ran.measure === 'time' ? String(q.t) : '', ran.measure === 'time' ? 'sec' : `${ran.measure}${on ? ' on' : ''}`);
          m.dataset.p = r.p; m.dataset.k = k;
        });
        el(line, 'strong', String(R.season.hall.value(r.shots, ran.measure)), 'total');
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

    /** Dolu defter: eski atış sayfaları. Her sayfada iki oyuncunun sayısı; doğru adı ya da “eşit”i seçilir. */
    function pages(width) {
      const h = S().h, x = st(), box = el(board, 'div', '', 'nbook pages');
      place(box, 8, below(), width);
      el(box, 'b', t('h.bookPages'), 'nhead');
      R.season.hall.scene(S()).pages.forEach((pg, i) => {
        const picked = h.phase === 'done' && h.pick === i;
        const css = `page${picked ? (S().task.failed ? ' bad' : ' need') : h.phase === 'done' && S().task.failed && x.kind === 'page' && !pg.code ? ' need' : ''}`;
        const z = t(`h.zone.${pg.z}`), m = t(`h.m.${pg.m}`), words = pg.rows.map((r) => `${nameOf(r.p)} ${r.n && r.n !== 10 ? `${r.n} atışta ` : ''}${r.v}${pg.m === 'time' ? ` ${t('h.sec.short')}` : ''}`);
        const id = `note-${i}`;
        const card = C.legal().has(id) ? btn(box, id, '', css, t('h.pagePick', { z, m, name: words.join(', ') })) : el(box, 'div', '', css);
        card.dataset.page = i;
        el(card, 'span', t('h.page', { z, m }), 'ptitle');
        const row = el(card, 'span', '', 'prow');
        pg.rows.forEach((r, k) => { const b = el(row, 'span', '', 'pbtn'); face(b, r.p); el(b, 'span', words[k]); });
        if (C.legal().has(id)) el(card, 'span', t('h.pin'), 'pin');
      });
    }

    /** Koçun panosuna asılan sayfanın başlığı. */
    function pinCard() {
      const pg = pinned(), d = el(board, 'div', t('h.pinned', { z: t(`h.zone.${pg.z}`), m: t(`h.m.${pg.m}`) }), 'pincard');
      place(d, 8, below(), Math.min(420, world.clientWidth - 224));
    }

    /** Yeniden atılan soruda eski ve yeni satır yan yana kalır; karar toplamdan verilir. */
    function sumCard() {
      const h = S().h, d = el(board, 'div', '', 'pincard sumcard');
      el(d, 'b', t('h.sum.title'));
      for (const r of h.sum.rows) el(d, 'span', t(st().measure === 'time' ? 'h.sum.row.time' : 'h.sum.row', { name: nameOf(r.p), o: r.old, on: r.oldN, a: r.add, t: r.total, n: r.n })).dataset.p = r.p;
      place(d, 8, below(), Math.min(520, world.clientWidth - 224));
    }

    /** Son hücum: antrenmanda toplanmış defter (oyuncu × atış yeri). */
    function table() {
      const tb = el(board, 'div', '', 'nbook ntable');
      place(tb, 8, below(), tableWidth());
      el(tb, 'b', t('h.tableTitle'), 'nhead');
      const head = el(tb, 'div', '', 'trow thead'); el(head, 'span', '');
      for (const z of Object.keys(ZONE)) el(head, 'span', t(`h.zone.${z}`));
      const mark = (!anim && S().h.mark) || { bad: [], need: [] };
      for (const r of R.season.hall.scene(S()).table) {
        const row = el(tb, 'div', '', `trow${mark.bad.includes(r.p) ? ' bad' : mark.need.includes(r.p) ? ' need' : ''}`);
        row.setAttribute('role', 'img'); row.setAttribute('aria-label', t('h.tableRow', { name: nameOf(r.p), a: r.counts[0], b: r.counts[1], c: r.counts[2] }));
        row.dataset.p = r.p;
        el(row, 'span', nameOf(r.p));
        r.counts.forEach((n, i) => { const c = el(row, 'strong', `${n}${r.seen[i] ? '★' : ''}`); if (r.shots[i] !== 10) el(c, 'small', ` ${r.shots[i]} atışta`); });
      }
      if (st().seen.length) el(tb, 'span', t('h.table.seen'), 'tseen');
    }
    /**
     * Koçun panosu: araştırma sorusu üç parçadan kurulur. Kim = sahaya çağrılan oyuncular, nereden = dokunulan
     * yer, ne sayılsın = buradaki düğme. Maçta ölçü yoktur.
     */
    function coachBoard(width, match) {
      const h = S().h, pb = el(board, 'div', '', 'qboard'); place(pb, 8, below(), width);
      const slot = (title, value, empty) => { const d = el(pb, 'div', '', `qslot${value ? ' on' : ''}`); el(d, 'b', t(title)); el(d, 'span', value || t(empty)); return d; };
      const who = R.IDS.filter((p) => h.who.includes(p)).map(nameOf);
      slot('h.who', who.join(', '), 'h.whoEmpty').dataset.part = 'who';
      slot('h.where', h.zone ? t(`s.h.q.${h.zone}`) : '', 'h.whereEmpty').dataset.part = 'where';
      if (match) return;
      const what = el(pb, 'div', '', `qslot what${h.measure ? ' on' : ''}`); el(what, 'b', t('h.what'));
      const row = el(what, 'div', '', 'flips');
      for (const m of R.season.hall.MEASURES) {
        const on = h.measure === m;
        const b = !on && C.legal().has(`m-${m}`) ? btn(row, `m-${m}`, t(`h.m.${m}`), 'flip') : el(row, 'div', t(`h.m.${m}`), `flip${on ? ' on' : ''}`);
        if (on) b.setAttribute('aria-current', 'true');
      }
      const q = R.season.hall.scene(S()).question;
      if (q) el(pb, 'p', C.words(q), 'qline');
    }
    /** Defter açıkken pano yalnız kurulan soruyu gösterir. */
    function sentence(left, width) {
      const q = R.season.hall.scene(S()).question;
      if (!q) return;
      const pb = el(board, 'div', '', 'pboard'); place(pb, left, below(), width);
      el(pb, 'b', t('h.boardTitle')); el(pb, 'span', C.words(q));
    }

    function render() {
      const s = S(), h = s.h, x = st(), v = view(), at = places(), match = x.kind === 'match';
      board.classList.add('hall');
      book = null; lift = 0;
      controls.style.visibility = intro ? 'hidden' : '';
      const floor = v.floor, step = BACK * v.s;
      const done = h.phase === 'done' && !anim;
      coach.classList.toggle('unhappy', done && !!s.task.failed);
      coach.classList.toggle('pleased', done && !s.task.failed);
      if (intro) {
        const go = el(board, 'button', t('h.intro.go'), 'big skipper'); go.type = 'button'; go.onclick = () => { intro.rate = 5; go.disabled = true; };
        place(go, world.clientWidth - 210, floor + 8, 196, Math.min(60, world.clientHeight - floor - 12));
        for (const [z, c] of Object.entries(ZONE)) place(el(board, 'div', t(`h.sign.${z}`), 'floortile'), sx(c - 105), floor + 8, 210 * v.s, world.clientHeight - floor - 12);
        return;
      }
      // oyuncular: ayağının altında adı, gövdesi dokunma alanı. Üç dört kişilik grupta ön sıra ayağın,
      // arka sıra başın hizasındaki bölümünden tutulur; alanlar birbirini örtmez.
      for (const p of R.IDS.slice().sort((a, b) => at[b].back - at[a].back || at[a].x - at[b].x)) {
        const q = at[p], w = Math.max(56, q.gap * v.s), foot = floor - (q.back ? step : 0);
        const full = Math.max(72, height(p, x.rest.includes(p) ? 'rest' : 'ready') * (q.size || 1));
        const cut = Math.max(52, FRONT * v.s);
        const top = q.rows && !q.back ? floor - cut : foot - full, bottom = q.back ? floor - cut - 2 : foot;
        const chosen = h.who.includes(p);
        const label = `${t(h.phase === 'read' ? 'h.send' : chosen ? 'h.back' : 'h.put', { name: nameOf(p) })} (${seen(p)})`;
        const b = hot([h.phase === 'read' ? `line-${p}` : `sel-${p}`], `actor${chosen && h.phase === 'set' ? ' on' : ''}${q.back ? ' backrow' : ''}`, label);
        place(b, sx(q.x) - w / 2, Math.min(top, bottom - 52), w, Math.max(52, bottom - top));
        if (b.tagName === 'BUTTON') { b.classList.add('drag', 'hallman'); if (h.phase === 'set') b.setAttribute('aria-pressed', String(chosen)); }
        el(b, 'span', nameOf(p), 'tagname');
      }
      // rakip savunmanın yeri (görsel kanvasta; adı ekran okuyucuya)
      for (const z of guarded()) {
        const d = el(board, 'div', '', 'defender'); d.setAttribute('role', 'img'); d.setAttribute('aria-label', t('h.defense', { z: t(`h.zone.${z}`) }));
        place(d, sx(ZONE[z] - 40), floor - 250 * v.s, 90 * v.s, 80 * v.s);
      }
      // alt şerit: atış bölgeleri; atışlar sürerken sahanın adları
      for (const [z, c] of Object.entries(ZONE)) {
        const sign = h.phase === 'race';
        const b = sign ? el(board, 'div', '', 'floortile') : hot([`spot-${z}`], 'floortile', t('h.spot', { z: t(`h.zone.${z}`) }));
        b.textContent = t(sign ? `h.sign.${z}` : `h.zone.${z}`);
        place(b, sx(c - (sign ? 105 : 85)), floor + 8, (sign ? 210 : 170) * v.s, world.clientHeight - floor - 12);
      }
      place(el(board, 'div', t('h.bench'), 'benchtag'), sx(10), floor + 14, sx(395) - sx(10), world.clientHeight - floor - 20);
      // maçta skor sağ üstte; iş listesi her görevde aynı yerde, kapalı bir kâğıttır
      if (s.task.them !== undefined) el(el(board, 'div', '', 'counter'), 'div', t('score', { a: anim?.kind === 'attack' ? s.score - (h.made ? 2 : 0) : s.score, b: anim?.kind === 'rival' ? s.task.them - 2 : s.task.them }), 'score');
      if (h.phase !== 'race') {
        const open = listOpen === s.variant;
        const sheet = el(board, 'div', '', `wallist${open ? ' open' : ''}`);
        const flap = el(sheet, 'button', t(open ? 'h.listOpen' : 'h.listClosed'), 'flap'); flap.type = 'button'; flap.setAttribute('aria-expanded', String(open));
        flap.onclick = () => { listOpen = open ? -1 : s.variant; C.render(); };
        if (open) for (const [job, p] of Object.entries(x.duty)) el(sheet, 'span', `${t(`h.list.${job}`)}: ${nameOf(p)}`);
        place(sheet, world.clientWidth - 196, 64, 190);
      }
      const free = world.clientWidth - 208;
      // tartışanların sözleri (lafa karışan da): kim bu kavganın tarafı, çocuk seçer
      if (!match && h.phase === 'set') {
        const row = el(board, 'div', '', 'claims'); place(row, 8, below(), free);
        for (const l of x.claims) { const c = el(row, 'div', '', 'claim'); face(c, l.p); el(c, 'span', `${nameOf(l.p)}: “${C.words(l)}”`); }
        lift = row.offsetHeight + 6;
      }
      const reading = h.phase === 'set' && bookOpen === s.variant, showRan = !!h.ran && !fair() && bookClosed !== s.variant;
      if (showRan) notebook();
      if (match && anim?.kind !== 'rival') table();
      if (!match) {
        if (reading || (h.phase === 'done' && typeof h.pick === 'number' && h.pin === null)) pages(world.clientHeight < 640 ? free - 14 : Math.min(free, 760));
        else if (h.sum && h.phase !== 'set' && h.phase !== 'race') sumCard();
        else if (pinned()) pinCard();
        else if (showRan) sentence(bookWidth() + 18, Math.min(300, free - bookWidth() - 18));
        else if (h.phase === 'set') coachBoard(Math.min(free, 760), false);
      } else if (h.phase === 'set' && anim?.kind !== 'rival') {
        const t2 = board.querySelector('.ntable');
        const wide = t2 ? tableWidth() : bookWidth();
        coachBoard(Math.min(free - wide - 18, 360), true);
        if (t2) board.querySelector('.qboard').style.left = `${wide + 18}px`;
      }
      if (h.phase === 'race') {
        btn(controls, 'raced', t('h.duel.skip'), 'big');
        if (h.half && !h.guess) {
          const q = el(board, 'div', t('h.duel.guess'), 'guessq'); place(q, Math.max(8, free / 2 - 240), below(), 480);
          for (const p of x.who) { const b = btn(board, `guess-${p}`, '', 'guess', t('h.duel.guessName', { p: nameOf(p) })); el(b, 'span', nameOf(p)); const w = Math.max(52, Math.min(132, (at[p].gap - 6) * v.s)); place(b, sx(at[p].x) - w / 2, floor - 240 * v.s, w, 240 * v.s + 4); }
        }
      }
      if (h.guess && h.phase !== 'set') { const m = el(board, 'div', t('h.duel.yours', { p: nameOf(h.guess) }), 'mine'); place(m, world.clientWidth - 208, 132, 196); }
      if (h.phase === 'read') btn(controls, 'tie', t('h.duel.tie'), 'big');
      // haklı olanı söyle: düğme her iddiada baştan görünür (cevabı ele vermez), bir oyuncu seçilmeden soluktur
      const one = R.IDS.filter((p) => h.who.includes(p));
      if (!match && h.phase === 'set') {
        if (C.legal().has('coach')) btn(controls, 'coach', t(h.none ? 'h.coachNone' : 'h.coachName', { name: nameOf(one[0]) }), 'big tocoach');
        else el(controls, 'div', t('h.coachHint'), 'tocoach dim');
        if (C.legal().has('none')) { const n = btn(controls, 'none', t('h.none'), `big nonebtn${h.none ? ' on' : ''}`); n.setAttribute('aria-pressed', String(h.none)); }
        const b = el(controls, 'button', t(reading ? 'h.bookClose' : 'h.book'), 'big bookbtn'); b.type = 'button'; b.setAttribute('aria-expanded', String(reading));
        b.onclick = () => { bookOpen = reading ? -1 : s.variant; C.render(); };
      }
      if (h.phase === 'set') btn(controls, 'run', t(match ? 'h.attack' : 'h.run'), 'big go');
      if (h.ran && !fair() && !showRan && h.phase === 'done') { const b = el(controls, 'button', t('h.book'), 'big bookbtn'); b.type = 'button'; b.onclick = () => { bookClosed = -1; C.render(); }; }
    }

    /** Sürüklenen oyuncunun (ya da sorunun) bırakıldığı yer: koç, bir atış bölgesi ya da kenar. */
    function drop(id, ex, ey) {
      const [verb, p] = id.split('-'), rect = world.getBoundingClientRect(), v = view();
      const bubble = coach.getBoundingClientRect(), target = document.elementFromPoint(ex, ey)?.closest('.tocoach');
      const onCoach = target || (ex >= bubble.left && ex <= bubble.right && ey >= bubble.top && ey <= bubble.bottom + 66);
      const h = S().h;
      if (h.phase === 'read') { if (onCoach || ey < rect.top + v.floor - 160 * v.s) api.step(id); return; }
      const select = () => { if (!S().h.who.includes(p)) api.step(`sel-${p}`); };
      const remove = () => { if (S().h.who.includes(p)) api.step(`sel-${p}`); };
      if (onCoach) { for (const id2 of [...h.who]) if (id2 !== p) api.step(`sel-${id2}`); select(); api.step('coach'); return; }
      const wx = (ex - rect.left - v.ox) / v.s;
      if (ey < rect.top + v.floor - 330 * v.s) return;
      if (wx < 420) { remove(); return; }
      const z = Object.keys(ZONE).reduce((a, b) => (Math.abs(ZONE[b] - wx) < Math.abs(ZONE[a] - wx) ? b : a));
      select(); if (S().h.zone !== z) api.step(`spot-${z}`);
    }
    /** Süren atışmayı hızlandırır; sonuna kadar oynar. Oynayan bir şey yoksa false. */
    function hurry() {
      if (anim?.kind !== 'race') return false;
      anim.rate = 8;
      if (anim.paused) anim.resume();
      return true;
    }
    return { active, layout, draw, render, sync, drop, hurry, inIntro: () => !!intro, cheering, later, busy: () => !!anim && anim.kind !== 'race' && active(), busyKey: () => (anim?.kind === 'demo' ? 'h.demo' : 'goal.flight'), places, bottleAt };
  };
})();
