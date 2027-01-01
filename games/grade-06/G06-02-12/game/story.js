// İzler arasındaki sahneler: liman haritası, mantar kanıt panosu, karar ve kapanış.
// Oyun durumunu değiştirmez; yalnız çizer. Seçimler data-ga-action düğmeleriyle kurallara gider.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  /** Harita resmindeki (1536×1024) yerler, iz sırasıyla. */
  const PLACES = [[1325, 735], [300, 690], [1418, 555], [695, 585], [1050, 455], [135, 480], [385, 455], [615, 425], [825, 465], [1300, 125],
    [1300, 455], [800, 265], [1040, 265], [1240, 290], [1440, 325], [170, 150], [215, 300], [900, 120], [525, 95], [575, 240]];
  /** Her izin ipucu resmi (assets/art/ic_<n>.png). */
  const ICON = [10, 12, 12, 7, 13, 13, 10, 5, 4, 0, 4, 11, 10, 8, 5, 4, 11, 13, 7, 7];
  /** Karar panosundaki altı ipucunun resimleri (rules.js PINS sırasıyla). */
  const PINICON = [0, 7, 10, 0, 0, 12];
  let tab = 'map', picked = null, seen = '';

  const el = (tag, parent, text, cls) => { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; parent?.append(e); return e; };
  const svg = (tag, parent, attrs = {}) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); parent?.append(e); return e; };
  const pic = (name, parent, cls, ext = 'png') => { const i = el('img', parent, undefined, cls); i.src = `assets/art/${name}.${ext}`; i.alt = ''; i.draggable = false; return i; };
  const solvedOf = (S) => Object.keys(S.clues).map(Number).sort((a, b) => a - b);

  function map(S, c, box, mode) {
    const wrap = el('div', box, undefined, 'mapwrap'), m = el('div', wrap); m.id = 'map';
    pic('harbourmap', m, 'sea', 'jpg');
    const s = svg('svg', m, { viewBox: '0 0 1536 1024', preserveAspectRatio: 'none' });
    const defs = svg('defs', s), grad = svg('radialGradient', defs, { id: 'warm' });
    svg('stop', grad, { offset: '0', 'stop-color': '#fff1c4', 'stop-opacity': '0.95' });
    svg('stop', grad, { offset: '0.45', 'stop-color': '#ffb347', 'stop-opacity': '0.55' });
    svg('stop', grad, { offset: '1', 'stop-color': '#ff9a1f', 'stop-opacity': '0' });
    const solved = mode === 'end' ? PLACES.map((_, n) => n) : solvedOf(S);
    const beam = (a, b, cls) => { const d = `M${PLACES[a][0]} ${PLACES[a][1]} L${PLACES[b][0]} ${PLACES[b][1]}`; svg('path', s, { d, class: `${cls} halo` }); svg('path', s, { d, class: cls }); };
    // Eski ışınlar soluk kalır; parlak olan yalnız sıradaki yere yürüyendir.
    if (mode !== 'free') for (const n of solved) if (solved.includes(n - 1)) beam(n - 1, n, 'beam');
    // Işık, biten yerden sıradaki yere yürür.
    if (mode === 'step' && S.level + 1 < PLACES.length) beam(S.level, S.level + 1, 'beam go');
    for (const n of solved) svg('circle', s, { cx: PLACES[n][0], cy: PLACES[n][1], r: mode === 'step' && n === S.level ? 105 : 72, fill: 'url(#warm)', class: mode === 'step' && n === S.level ? 'lit fresh' : 'lit' });
    PLACES.forEach(([x, y], n) => {
      const on = solved.includes(n), next = mode === 'step' && n === S.level + 1;
      if (mode === 'free') {
        const b = c.button(`go-${n}`, `pin${on ? ' on' : ''}`, String(n + 1), m);
        b.style.left = `${(x / 1536) * 100}%`; b.style.top = `${(y / 1024) * 100}%`; b.setAttribute('aria-label', c.t(`level.${n + 1}`));
      } else if (mode !== 'end') {
        const i = el('i', m, String(n + 1), on ? 'on' : next ? 'next' : '');
        i.style.left = `${((x + 46) / 1536) * 100}%`; i.style.top = `${((y + 34) / 1024) * 100}%`;
      }
    });
    if (mode === 'step') { const name = el('b', wrap, c.t(S.level + 1 < PLACES.length ? 'map.next' : 'map.last', { name: c.t(`level.${Math.min(S.level + 2, PLACES.length)}`) }), 'mapnote'); name.setAttribute('role', 'note'); }
    if (mode === 'free') el('b', wrap, c.t('map.free'), 'mapnote');
    return { wrap, m, s };
  }

  function portrait(c, parent, who, cls = '') {
    const f = el('figure', parent, undefined, cls);
    pic(`sus_${who}`, f);
    el('figcaption', f, c.t(`sus.${who}`));
    return f;
  }
  /** Bir kişinin resmi, adı ve sözü; sınandıysa sonucu. */
  /** Sözü sınanmış ama ışığa uymamış kişi: sınandığı iz çözülmüş ve sınama ekranı kapanmıştır. */
  function misfit(S, who) {
    const R = window.GAME_RULES, at = R.CHECK_AT[S.order.seq.indexOf(who)];
    return at !== undefined && !S.cleared.includes(who) && solvedOf(S).includes(at - 1) && !(S.sus?.open && S.sus.who === who);
  }

  function person(S, c, parent, who) {
    const done = S.cleared.includes(who);
    const f = portrait(c, parent, who, done ? 'person out' : 'person');
    el('q', f, c.t(`stmt.${who}`));
    if (done) el('em', f, c.t('board.cleared'));
    else if (misfit(S, who)) { f.classList.add('no'); el('em', f, c.t('board.misfit')); }
    return f;
  }

  /**
   * Söz sınaması: limanın bir parçası üstünde fener, o izin aynası, normal, açıölçer ve kişinin yeri.
   * Yansıyan ışını çocuk aynadan dışarı sürükleyerek (ya da yan paneldeki oklarla) çizer.
   */
  function check(S, c, parent) {
    const q = window.GAME_RULES.susOf(S), step = S.sus.open ? S.sus.step : 'done';
    const who = c.t(`sus.${q.who}`), place = c.t(`spot.${q.who}`);
    const card = el('div', parent, undefined, 'paper check');
    const top = el('div', card, undefined, 'claim');
    el('h3', top, c.t('see.title', { who }));
    el('q', top, c.t(`stmt.${q.who}`));
    el('p', card, c.t(step === 'done' ? `see.done.${q.who}` : `see.${step}.${q.who}`));
    const box = el('div', card, undefined, 'checkbox'), stage = el('div', box, undefined, 'checkstage');
    // Görünen parça: ayna, el lambası ve bütün duraklar birlikte sığar. Hangi durağın kişiye ait olduğu kırpmayı etkilemez.
    const u = (a) => [Math.cos((a * Math.PI) / 180), -Math.sin((a * Math.PI) / 180)];
    const at = (p, a, d) => [p[0] + u(a)[0] * d, p[1] + u(a)[1] * d];
    const sent = step !== 'ray';
    const pts = [at(q.m, q.normal, 190), q.lamp, ...q.spots.map((x) => x.p), [q.m[0] - 130, q.m[1] - 130], [q.m[0] + 130, q.m[1] + 130]];
    const x0 = Math.min(...pts.map((p) => p[0])) - 75, x1 = Math.max(...pts.map((p) => p[0])) + 75;
    const y0 = Math.min(...pts.map((p) => p[1])) - 65, y1 = Math.max(...pts.map((p) => p[1])) + 75;
    const w = Math.max(x1 - x0, (y1 - y0) * 1.6), h = w / 1.6;
    // Parça resmin dışına taşmaz.
    const fit = (v, room) => (room < 0 ? room / 2 : Math.min(room, Math.max(0, v)));
    const vx = fit((x0 + x1 - w) / 2, 1536 - w), vy = fit((y0 + y1 - h) / 2, 1024 - h);
    const s = svg('svg', stage, { viewBox: `${vx} ${vy} ${w} ${h}` });
    const k = w / 700; // çizgi ve resimler parça büyüdükçe aynı boyda görünür
    svg('image', s, { href: 'assets/art/harbourmap.jpg', x: 0, y: 0, width: 1536, height: 1024 });
    svg('rect', s, { x: vx, y: vy, width: w, height: h, class: 'dim' });
    const path = (d, cls, width) => svg('path', s, { d, class: cls, 'stroke-width': width * k });
    const line = (a, b, cls, width) => path(`M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, cls, width);
    const head = (tip, a, cls) => path(`M${at(tip, a + 150, 20 * k)[0]} ${at(tip, a + 150, 20 * k)[1]} L${tip[0]} ${tip[1]} L${at(tip, a - 150, 20 * k)[0]} ${at(tip, a - 150, 20 * k)[1]}`, cls, 5);
    const R = 100 * k;
    // Açıölçer: sıfırı normalde, iki yanda.
    for (let d = -90; d <= 90; d += 5) line(at(q.m, q.normal + d, R - (d % 30 ? (d % 10 ? 6 : 11) : 18) * k), at(q.m, q.normal + d, R), 'tick', d % 30 ? 2 : 3.5);
    // Duraklar: hepsi aynı; gönderdikten sonra kişinin durağı belli olur.
    for (const x of q.spots) svg('circle', s, { cx: x.p[0], cy: x.p[1], r: q.ring, class: sent && x.person ? 'ring mineplace' : 'ring', 'stroke-width': (sent && x.person ? 6 : 4) * k });
    // Limanın aynası ayağının üstünde durur.
    line(q.m, [q.m[0], q.m[1] + 46 * k], 'post', 7); line([q.m[0] - 20 * k, q.m[1] + 46 * k], [q.m[0] + 20 * k, q.m[1] + 46 * k], 'post', 7);
    line(at(q.m, q.theta, 62 * k), at(q.m, q.theta + 180, 62 * k), 'mirror', 12);
    line(q.m, at(q.m, q.normal, 168 * k), 'normal', 4);
    line(q.lamp, q.m, 'ray', 7); head(at(q.m, q.back, 140 * k), q.back + 180, 'ray');
    svg('image', s, { href: 'assets/art/lamp_on.png', x: q.lamp[0] - 34 * k, y: q.lamp[1] - 34 * k, width: 68 * k, height: 68 * k });
    const drawn = path('', sent ? 'sent' : 'mine', sent ? 7 : 6);
    const far = q.dist + 110 * k;
    const draw = (a) => { const len = sent ? far : 150 * k; drawn.setAttribute('d', a === null ? '' : `M${q.m[0]} ${q.m[1]} L${at(q.m, a, len)[0]} ${at(q.m, a, len)[1]}`); };
    draw(sent ? q.out : S.sus.ray);
    if (sent) head(at(q.m, q.out, q.dist * 0.72), q.out, 'sent');
    svg('circle', s, { cx: q.m[0], cy: q.m[1], r: 7 * k, class: 'dot' });

    // Yazılar ve resim çizgilerin, durakların ve birbirinin üstüne gelmez.
    const size = stage.getBoundingClientRect(), px = size.width / w; // tahta birimi → ekran noktası
    const P = (p) => [(p[0] - vx) * px, (p[1] - vy) * px];
    const taken = [], dots = [];
    const trace = (a, b) => { const A = P(a), B = P(b), n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 4); for (let i = 0; i <= n; i++) dots.push([A[0] + ((B[0] - A[0]) * i) / n, A[1] + ((B[1] - A[1]) * i) / n]); };
    { const tip = at(q.m, q.back, 140 * k); for (const t of [150, -150]) trace(tip, at(tip, q.back + 180 + t, 22 * k)); }
    trace(q.lamp, q.m); trace(q.m, at(q.m, q.normal, 168 * k)); trace(at(q.m, q.theta, 62 * k), at(q.m, q.theta + 180, 62 * k));
    if (sent) { trace(q.m, at(q.m, q.out, far)); const tip = at(q.m, q.out, q.dist * 0.72); for (const t of [150, -150]) trace(tip, at(tip, q.out + t, 22 * k)); }
    const L = P(q.lamp); taken.push({ x: L[0], y: L[1], w: 68 * k * px, h: 68 * k * px });
    for (const x of q.spots) { const c2 = P(x.p); taken.push({ x: c2[0], y: c2[1], w: q.ring * 2 * px, h: q.ring * 2 * px }); }
    const lap = (a, b) => Math.max(0, Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2)) * Math.max(0, Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2));
    const put = (e, spots) => {
      const bw = e.offsetWidth + 4, bh = e.offsetHeight + 4;
      let best = null;
      spots.forEach(([x, y], n) => {
        const box = { x: Math.min(size.width - bw / 2, Math.max(bw / 2, x)), y: Math.min(size.height - bh / 2, Math.max(bh / 2, y)), w: bw, h: bh };
        const cost = taken.reduce((c2, o) => c2 + lap(box, o), 0) + 150 * dots.filter((d) => Math.abs(d[0] - box.x) < bw / 2 + 2 && Math.abs(d[1] - box.y) < bh / 2 + 2).length + n * 0.05;
        if (!best || cost < best.cost) best = { ...box, cost };
      });
      taken.push(best);
      e.style.left = `${(best.x / size.width) * 100}%`; e.style.top = `${(best.y / size.height) * 100}%`;
      // Yer kalmayan açı yazısı çizginin üstüne yazılmaz, atlanır.
      if (e.classList.contains('deg') && best.cost >= 30) { e.remove(); taken.pop(); }
    };
    const around = (c2, from, to, step2) => { const list = []; for (let d = from; d <= to; d += step2) for (let a = 0; a < 360; a += 15) list.push([c2[0] + Math.cos(((a + 90) * Math.PI) / 180) * d, c2[1] + Math.sin(((a + 90) * Math.PI) / 180) * d]); return list; };
    const label = (text, cls = '') => el('span', stage, text, `tag ${cls}`);
    if (sent) {
      // Kişi, ışın gönderildikten sonra kendi durağında görünür.
      const img = pic(`sus_${q.who}`, stage, 'here'), spot = P(q.spot), rr = q.ring * px;
      put(img, around(spot, rr + img.offsetWidth * 0.5, rr + img.offsetWidth * 2.4, 8));
      const shown = [(parseFloat(img.style.left) / 100) * size.width, (parseFloat(img.style.top) / 100) * size.height];
      put(label(place, 'place'), around(shown, img.offsetWidth / 2 + 12, img.offsetWidth * 2.4, 6));
    }
    put(label(c.t('ui.normal')), [...[180, 192, 204, 150, 125, 100, 80].flatMap((d) => [0, 5, -5, 11, -11, 18, -18, 27, -27].map((j) => P(at(q.m, q.normal + j, d * k)))), ...around(P(at(q.m, q.normal, 168 * k)), 18, 162, 9), ...around(P(at(q.m, q.normal, 90 * k)), 27, 108, 9)]);
    for (const d of [-60, -30, 30, 60]) put(label(`${Math.abs(d)}°`, 'deg'), [18, 26, 34, 44, -34, -44].flatMap((r) => [0, 4, -4, 8, -8].map((j) => { const t = at(q.m, q.normal + d + j, R + r * k); return P(t); })));
    put(label(c.t('ui.lamp')), around(L, 34 * k * px + 10, 34 * k * px + 60, 6));
    if (sent) return;
    // Aynadan dışarı sürükleyince çizgi parmağı izler; parmak kalkınca yön kaydedilir.
    let a = null;
    const angle = (e) => { const r = s.getBoundingClientRect(), x = vx + ((e.clientX - r.left) / r.width) * w, y = vy + ((e.clientY - r.top) / r.height) * h;
      if (Math.hypot(x - q.m[0], y - q.m[1]) < 40 * k) return null;
      return ((Math.round((Math.atan2(q.m[1] - y, x - q.m[0]) * 180) / Math.PI / 5) * 5) % 360 + 360) % 360; };
    let down = false;
    stage.addEventListener('pointerdown', (e) => { down = true; a = null; stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => { if (!down) return; const n = angle(e); if (n !== null) { a = n; draw(a); } });
    stage.addEventListener('pointerup', (e) => { if (!down) return; down = false; const n = angle(e) ?? a; if (n !== null) c.aim(n); });
    stage.addEventListener('pointercancel', () => { down = false; draw(S.sus.ray); });
  }

  /** Açılış: üç kısa resim. Her biri ağır ağır yakınlaşan liman üstünde; yazı altta durur. */
  function intro(S, c, box) {
    const scene = el('div', box, undefined, `intro i${S.intro}`);
    pic('harbourmap', scene, 'sea', 'jpg');
    if (S.intro === 0) pic('ic_7', scene, 'thing');
    if (S.intro === 1) pic('ic_10', scene, 'thing');
    if (S.intro === 2) { const row = el('div', scene, undefined, 'suspects four'); for (const s of window.GAME_RULES.SUSPECTS) person(S, c, row, s); }
    const cap = el('div', scene, undefined, 'paper cap');
    el('h3', cap, c.t(`intro.${S.intro}.title`));
    el('p', cap, c.t(`intro.${S.intro}.text`));
  }

  function board(S, c, box) {
    const R = window.GAME_RULES, cork = el('div', box); cork.id = 'cork';
    if (S.sus?.open) { check(S, c, cork); return; }
    const who = el('div', cork, undefined, 'suspects');
    for (const s of R.SUSPECTS) person(S, c, who, s);
    const solved = solvedOf(S);
    const show = solved.includes(picked) ? picked : S.level;
    const lower = el('div', cork, undefined, 'lower');
    const big = el('div', lower, undefined, `paper big${show === S.level ? ' new' : ''}`);
    el('h3', big, c.t(show === S.level ? 'clue.new' : 'clue.old', { n: show + 1 }));
    pic(`ic_${ICON[show]}`, big);
    el('p', big, c.t(`clue.${show + 1}`));
    const small = el('div', lower, undefined, `cards n${solved.length > 10 ? 'many' : 'few'}`);
    for (const n of solved) {
      if (n === show) continue;
      const b = el('button', small, undefined, 'card'); b.type = 'button'; b.setAttribute('aria-label', c.t('clue.old', { n: n + 1 }));
      pic(`ic_${ICON[n]}`, b); el('span', b, c.t(`short.${n + 1}`));
      b.addEventListener('click', () => { picked = n; c.redraw(); });
    }
  }

  function verdict(S, c, box) {
    const R = window.GAME_RULES, cork = el('div', box); cork.id = 'cork';
    if (S.vstep === 'check') { check(S, c, cork); return; }
    if (S.vstep === 'words') {
      el('h2', cork, c.t('words.title'));
      const list = el('div', cork, undefined, 'words');
      for (const [face, name, key] of [['sus_cirak', 'sus.cirak', 'words.cirak'], ['lodos_smile', 'who.lodos', 'words.lodos'], ['reis_smile', 'who.reis', 'words.reis']]) {
        const row = el('div', list, undefined, 'paper said');
        pic(face, row);
        const p = el('p', row); el('b', p, `${c.t(name)}: `); p.append(c.t(key));
      }
      return;
    }
    if (S.vstep === 'who') {
      el('h2', cork, c.t('verdict.who'));
      const row = el('div', cork, undefined, 'suspects four pick');
      // Kartların yeri oyundan oyuna değişir; düğme kimliği kişiye bağlı kalır.
      const turn = (S.order.lay || 0) % R.SUSPECTS.length;
      R.SUSPECTS.map((_, k) => (k + turn) % R.SUSPECTS.length).forEach((n) => {
        const who = R.SUSPECTS[n];
        const b = c.button(`who-${n}`, 'paper whocard', '', row);
        pic(`sus_${who}`, b); el('b', b, c.t(`sus.${who}`)); el('q', b, c.t(`stmt.${who}`));
      });
      return;
    }
    el('h2', cork, c.t('verdict.proof'));
    const lower = el('div', cork, undefined, 'pins');
    portrait(c, lower, R.CULPRIT, 'accused');
    const cards = el('div', lower, undefined, 'choices');
    const shift = S.order.lay % R.PINS.length;
    for (const n of R.PINS.map((_, k) => R.PINS[(k + shift) % R.PINS.length])) {
      const b = c.button(`pin-${n}`, `paper pincard${S.pins.includes(n) ? ' pinned' : ''}`, '', cards);
      b.setAttribute('aria-pressed', String(S.pins.includes(n)));
      pic(`ic_${PINICON[n]}`, b); el('span', b, c.t(`pin.${n}`));
    }
    const done = c.button('accuse', 'btn go', c.t('verdict.accuse', { n: S.pins.length }), cork);
    done.disabled = S.pins.length !== R.PIN_NEED.length;
  }

  function ending(S, c, box) {
    const { wrap, s } = map(S, c, box, 'end');
    const home = PLACES[2], angle = S.made.at(-1)?.c.m1 ?? 45;
    // Fenerin ışığı limanı tarar; yanında çocuğun son aynası, onun açısıyla.
    const sweep = svg('g', s, { class: 'sweep', style: `transform-origin:${home[0]}px ${home[1]}px` });
    svg('path', sweep, { d: `M${home[0]} ${home[1]} L${home[0] - 1700} ${home[1] - 130} L${home[0] - 1700} ${home[1] + 130} Z`, class: 'cone' });
    const k = svg('g', s, { transform: `translate(${home[0]} ${home[1]}) rotate(${-angle})` });
    svg('circle', k, { r: 46, class: 'frame' });
    svg('path', k, { d: 'M-38 0 L38 0', class: 'lastmirror' });
    const cast = el('div', wrap, undefined, 'party');
    for (const n of ['cirak_mirror', 'fig_lodos', 'cirak_joy', 'fig_reis', 'fig_leap']) pic(n, cast);
    el('p', wrap, c.t('board.end', { a: angle }), 'endnote');
  }

  /** Panelde sahneye göre görünüm düğmeleri. */
  function controls(S, c, acts, primary) {
    const flip = (key) => { const b = el('button', acts, c.t(key), 'btn'); b.type = 'button'; b.addEventListener('click', () => { tab = tab === 'board' ? 'map' : 'board'; c.redraw(); }); };
    if (S.stage === 'level-done') {
      // Sınanan söz çizimiyle birlikte ekranda kalır; pano ve harita düğmesi ondan sonra gelir.
      if (!S.sus?.open) { primary('next-level', 'ui.nextLevel'); flip(tab === 'board' ? 'ui.showMap' : 'ui.showBoard'); }
    } else if (S.stage === 'done') {
      const m = el('button', acts, c.t('ui.toMap'), 'btn go'); m.type = 'button'; m.id = 'tomap'; m.addEventListener('click', c.toMap);
    }
  }

  /** Sahne değişince görünümü başa alır: önce harita; şüpheli sorusu varsa pano. */
  function sync(S) {
    const key = `${S.stage}.${S.level}.${S.sus?.open ? 'q' : ''}`;
    if (key === seen) return;
    const proved = seen === `level-done.${S.level}.q`;
    seen = key; picked = null; tab = S.stage === 'level-done' && S.sus?.open ? 'board' : proved ? 'proof' : 'map';
  }

  function render(S, c) {
    const box = c.box, open = ['intro', 'level-done', 'verdict', 'done', 'free'].includes(S.stage);
    box.hidden = !open; box.replaceChildren();
    if (!open) return;
    if (S.stage === 'intro') intro(S, c, box);
    else if (S.stage === 'verdict') verdict(S, c, box);
    else if (S.stage === 'done') ending(S, c, box);
    else if (S.stage === 'free') map(S, c, box, 'free');
    else if (tab === 'proof') { const cork = el('div', box); cork.id = 'cork'; check(S, c, cork); }
    else if (tab === 'board') board(S, c, box);
    else map(S, c, box, 'step');
  }

  window.ISIK_STORY = { render, controls, sync, PLACES };
})();
