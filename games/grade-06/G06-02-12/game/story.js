// İzler arasındaki sahneler: liman haritası, mantar kanıt panosu, karar ve kapanış.
// Oyun durumunu değiştirmez; yalnız çizer. Seçimler data-ga-action düğmeleriyle kurallara gider.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  /** Harita resmindeki (1536×1024) yerler, iz sırasıyla. */
  const PLACES = [[1325, 735], [300, 690], [1418, 555], [695, 585], [1050, 455], [135, 480], [385, 455], [615, 425], [825, 465], [1300, 125],
    [1300, 455], [800, 265], [1040, 265], [1240, 290], [1440, 325], [170, 150], [215, 300], [900, 120], [525, 95], [575, 240]];
  /** Her izin ipucu resmi (assets/art/ic_<n>.png). */
  const ICON = [0, 1, 2, 3, 4, 2, 0, 6, 5, 0, 1, 3, 11, 8, 9, 5, 11, 10, 7, 7];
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

  /** Şüpheli sorusu: gelen ışın ve normal çizili; yansıyan ışının gideceği yeri çocuk seçer. */
  function question(S, c, parent) {
    const R = window.GAME_RULES, q = R.susOf(S), open = S.sus.open;
    const card = el('div', parent, undefined, 'paper ask');
    el('h3', card, c.t('see.title', { who: c.t(`sus.${q.who}`) }));
    el('p', card, open ? c.t('see.ask', { who: c.t(`sus.${q.who}`) }) : c.t('see.done', { who: c.t(`sus.${q.who}`) }));
    const stage = el('div', card, undefined, 'seen');
    const s = svg('svg', stage, { viewBox: '0 0 400 200' });
    const at = (angle, r) => [200 + Math.sin((angle * Math.PI) / 180) * r, 180 - Math.cos((angle * Math.PI) / 180) * r];
    const path = (a, b, cls) => svg('path', s, { d: `M${a[0]} ${a[1]} L${b[0]} ${b[1]}`, class: cls });
    svg('rect', s, { x: 120, y: 180, width: 160, height: 10, class: 'glass' });
    path([200, 180], [200, 22], 'normal');
    path(at(-q.i, 168), [200, 180], 'ray');
    svg('text', s, { x: 206, y: 34 }).textContent = c.t('ui.normal');
    const lamp = at(-q.i, 182);
    svg('image', s, { href: 'assets/art/lamp_on.png', x: lamp[0] - 17, y: lamp[1] - 17, width: 34, height: 34 });
    const mid = at(-q.i / 2, 56);
    svg('text', s, { x: mid[0] - 14, y: mid[1] }).textContent = `${q.i}°`;
    q.spots.forEach((spot, n) => {
      const p = at(spot.angle, spot.kind === 'incoming' ? 128 : 150), letter = 'ABC'[n];
      const place = (e) => { e.style.left = `${(p[0] / 400) * 100}%`; e.style.top = `${(p[1] / 200) * 100}%`; };
      if (!open && spot.kind === 'out') path([200, 180], p, 'ray out');
      if (n === q.at) { const who = pic(`sus_${q.who}`, stage, 'here'); place(who); }
      if (open) place(c.button(`see-${n}`, `place${n === q.at ? ' has' : ''}`, letter, stage));
      else place(el('span', stage, letter, `place${spot.kind === 'out' ? ' right' : ''}${n === q.at ? ' has' : ''}`));
    });
  }

  function board(S, c, box) {
    const R = window.GAME_RULES, cork = el('div', box); cork.id = 'cork';
    const who = el('div', cork, undefined, 'suspects');
    for (const s of R.SUSPECTS) portrait(c, who, s, S.cleared.includes(s) ? 'out' : '');
    const solved = solvedOf(S);
    if (S.sus) { question(S, c, cork); return; }
    const show = solved.includes(picked) ? picked : S.level;
    const lower = el('div', cork, undefined, 'lower');
    const strings = svg('svg', lower, { class: 'strings' });
    const big = el('div', lower, undefined, `paper big${show === S.level ? ' new' : ''}`);
    el('h3', big, c.t(show === S.level ? 'clue.new' : 'clue.old', { n: show + 1 }));
    pic(`ic_${ICON[show]}`, big);
    el('p', big, c.t(`clue.${show + 1}`));
    if (show === S.level && S.clues[show]) el('p', big, c.t('board.measure', { i: S.clues[show] }), 'small');
    const small = el('div', lower, undefined, 'cards');
    for (const n of solved) {
      if (n === show) continue;
      const b = el('button', small, undefined, 'card'); b.type = 'button'; b.setAttribute('aria-label', c.t('clue.old', { n: n + 1 }));
      pic(`ic_${ICON[n]}`, b); el('span', b, String(n + 1));
      b.addEventListener('click', () => { picked = n; c.redraw(); });
    }
    requestAnimationFrame(() => {
      const home = lower.getBoundingClientRect(), from = big.getBoundingClientRect();
      for (const k of small.children) {
        const to = k.getBoundingClientRect();
        svg('path', strings, { d: `M${from.right - home.left - 14} ${from.top - home.top + 14} Q${(from.right + to.left) / 2 - home.left} ${to.top - home.top + 40} ${to.left - home.left + to.width / 2} ${to.top - home.top + 7}` });
      }
    });
  }

  function verdict(S, c, box) {
    const R = window.GAME_RULES, cork = el('div', box); cork.id = 'cork';
    if (S.vstep === 'who') {
      el('h2', cork, c.t('verdict.who'));
      const row = el('div', cork, undefined, 'suspects choose');
      for (const k of R.SUSPECTS.keys()) {
        const n = (k + 1 + S.order.lay) % R.SUSPECTS.length, s = R.SUSPECTS[n];
        const b = c.button(`who-${n}`, 'who', '', row); pic(`sus_${s}`, b); el('span', b, c.t(`sus.${s}`));
      }
      return;
    }
    el('h2', cork, c.t('verdict.proof'));
    const lower = el('div', cork, undefined, 'pins');
    portrait(c, lower, 'cirak', 'accused');
    const cards = el('div', lower, undefined, 'choices');
    const shift = S.order.lay % R.PINS.length;
    for (const n of R.PINS.map((_, k) => R.PINS[(k + shift) % R.PINS.length])) {
      const b = c.button(`pin-${n}`, `paper pincard${S.pins.includes(n) ? ' pinned' : ''}`, '', cards);
      b.setAttribute('aria-pressed', String(S.pins.includes(n)));
      pic(`ic_${ICON[n]}`, b); el('span', b, c.t(`pin.${n + 1}`));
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
    const flip = (key) => { const b = el('button', acts, c.t(key), 'btn'); b.type = 'button'; b.addEventListener('click', () => { tab = tab === 'map' ? 'board' : 'map'; c.redraw(); }); };
    if (S.stage === 'level-done') {
      if (!S.sus?.open) { primary('next-level', 'ui.nextLevel'); flip(tab === 'map' ? 'ui.showBoard' : 'ui.showMap'); }
    } else if (S.stage === 'done') {
      const m = el('button', acts, c.t('ui.toMap'), 'btn go'); m.type = 'button'; m.id = 'tomap'; m.addEventListener('click', c.toMap);
    }
  }

  /** Sahne değişince görünümü başa alır: önce harita; şüpheli sorusu varsa pano. */
  function sync(S) {
    const key = `${S.stage}.${S.level}`;
    if (key === seen) return;
    seen = key; picked = null; tab = S.stage === 'level-done' && S.sus?.open ? 'board' : 'map';
  }

  function render(S, c) {
    const box = c.box, open = ['level-done', 'verdict', 'done', 'free'].includes(S.stage);
    box.hidden = !open; box.replaceChildren();
    if (!open) return;
    if (S.stage === 'verdict') verdict(S, c, box);
    else if (S.stage === 'done') ending(S, c, box);
    else if (S.stage === 'free') map(S, c, box, 'free');
    else if (tab === 'board') board(S, c, box);
    else map(S, c, box, 'step');
  }

  window.ISIK_STORY = { render, controls, sync, PLACES };
})();
