// Renk Laboratuvarı arayüzü. Kural rules.js'te; 3B dünya world.js'te; ışın çizimi draw.js'te.
(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, D = window.RENK_DRAW, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const params = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), KEY = 'renk-laboratuvari-v2', LITE = 'renk-laboratuvari-hafif';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let openFor = '', asList = false, world = null, loading = false, sound = null, busy = false, gen = 0, muted = false, mapOpen = false, queued = false, hand = null, aim = null, saveTimer = 0, seeds = 0, lite = false, chosen = false, tooSlow = false, slow = { n: 0, t: 0 }, last = 0;
  // Hafif görüntü: önce çocuğun seçimi; seçim yoksa az bellekli ya da az çekirdekli cihazda kendiliğinden açılır.
  try { const v = localStorage.getItem(LITE); chosen = v !== null; lite = chosen ? v === '1' : (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4; } catch { /* depolama kapalı olabilir */ }
  if (params.get('q')) { chosen = true; lite = params.get('q') === 'lite'; }
  const el = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; p.append(e); return e; };
  const btn = (p, id, text, cls) => { const b = el(p, 'button', cls, text); b.type = 'button'; if (id) b.dataset.gaAction = id; else b.setAttribute('aria-disabled', 'true'); return b; };
  const legal = () => new Set(api.legalActions().map((a) => a.id));
  const cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
  const lc = (c) => t('color.' + c), uc = (c) => { const s = lc(c); return s[0].toLocaleUpperCase('tr') + s.slice(1); };
  const uc0 = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);

  // ---- metinler
  // Amaç ve sonuç cümleleri say.js'tedir: sonuç o görevde olanlardan kurulur.
  const SAY = window.RENK_SAY(t), { why, words, list } = SAY;
  const card = (surface, lamp) => D.rays(surface, lamp, t(R.seen(surface, lamp) ? 'card.back' : 'card.none', { Surface: uc(surface), lamp: lc(lamp) }));
  const INTRO = { white: [['kirmizi', 'beyaz'], ['siyah', 'beyaz']], red: [['kirmizi', 'kirmizi'], ['yesil', 'kirmizi'], ['beyaz', 'kirmizi']], rays: [['beyaz', 'beyaz'], ['yesil', 'beyaz']], prism: [null, null], ice: [['siyah', 'beyaz'], null], sign: [['yesil', 'yesil'], ['kirmizi', 'beyaz']], sneak: [['siyah', 'mavi'], ['beyaz', 'mavi']], four: [null], window: [null, null], camp: [['kirmizi', 'kirmizi'], ['yesil', 'kirmizi']], test: [['siyah', 'beyaz'], ['beyaz', 'beyaz']], claim: [['beyaz', 'kirmizi'], ['yesil', 'kirmizi']], race: [['siyah', 'beyaz'], ['siyah', 'kirmizi']] };
  function goal(S) {
    if (S.step === 'report') return t(S.done ? 'goal.party' : 'goal.report');
    if (S.step === 'round') return t('goal.round');
    if (S.step === 'stopped') return t('goal.stopped');
    if (S.step === 'rest') return t('goal.rest');
    return SAY.goal(S.tasks[S.ti]);
  }
  // Rehberli ilk örnekte yardım kendiliğinden görünür, ikinci adımda çekilir.
  function coach(k) {
    if (!k.coach) return '';
    if (k.kind === 'prism') return t(k.lamp === 'beyaz' ? 'coach.prism' : 'coach.prism.color', { Held: SAY.uc(k.filters[0]), held: SAY.lc(k.filters[0]), Lamp: SAY.uc(k.lamp), lamp: SAY.lc(k.lamp) });
    if (k.kind === 'sign') return t(k.picks[0] === null ? 'coach.sign' : 'coach.sign.alone');
    const r = k.picks.indexOf(null); return r < 0 ? '' : t(r ? 'coach.sneak.alone' : 'coach.sneak.' + k.want[0], { lamp: lc(k.lamps[0]) });
  }
  function hint(k) {
    const w = words(null, k), n = k.hinted; if (!n) return coach(k);
    const base = k.kind === 'path' ? (k.sneak ? 'sneak' : k.note ? 'note' : k.lamp === 'beyaz' ? 'path.white' : 'path') : k.kind === 'lamp' ? (k.hide ? 'lamp.only' : 'lamp.mix') : k.kind === 'rays' && k.reverse ? 'rays.rev' : k.kind === 'prism' ? (k.mode === 'choose' ? 'choose' : 'prism') : k.kind;
    return t(`hint.${base}.${Math.min(n, 3)}`, { ...w, need: t('need.' + (k.target || 'mavi')) });
  }

  // ---- görünüm
  // Sonuç paneli yanda durur: kanıt (taşlar, kalaslar, tabelalar) hiçbir boyutta altında kalmaz.
  let lastBottom = 0;
  function spotsOf(S) {
    if (world) { $('plain').hidden = true; return world.rects(); }
    const k = S.tasks[S.ti], settled = S.step === 'missed' || S.step === 'crossed', night = settled ? (shown !== null && k.sneak ? k.lamps[shown] : S.result?.lamp) : null, dock = !$('dock').hidden ? $('dock') : null, side = settled && !$('panel').hidden;
    const column = document.body.classList.contains('side');
    // Vitrin ve kamp, sonuçta da seçim anındaki yerinde durur.
    if (dock && !column) lastBottom = dock.offsetTop - 22;
    const still = ['window', 'camp', ...R.LABS].includes(k.kind) && !dock && lastBottom;
    const view = { top: $('goal').offsetTop + $('goal').offsetHeight + 16, bottom: dock && !column ? dock.offsetTop - 22 : still || innerHeight - 24, width: side ? $('panel').offsetLeft - 8 : column && dock ? dock.offsetLeft - 8 : innerWidth };
    const p = D.plain(S, innerWidth, innerHeight, k.kind === 'rays' ? null : night, view, shown);
    $('plain').hidden = false; $('plain').innerHTML = p.svg; return p.spots;
  }
  // Yol taşında ışığın başına gelen, büyük ve açık: fenerden gelir; taştan göze döner ya da taşta biter.
  const BEAMC = { kirmizi: '#ff4a3d', yesil: '#35e06f', mavi: '#4f86ff', beyaz: '#ffffff', sari: '#ffe14d', camgobegi: '#4de8ff', eflatun: '#ff63e0' };
  function fromLantern() {
    if (world) { const [x0, y0, x1, y1] = world.hero(); return [Math.min(innerWidth - 30, x1 - (x1 - x0) * .2), Math.min(innerHeight - 30, y0 + (y1 - y0) * .62)]; }
    const c = [...document.querySelectorAll('#plain .piril circle')].pop(), r = c?.getBoundingClientRect();
    return r && r.width ? [r.x + r.width / 2, r.y + r.height / 2] : [innerWidth * .16, innerHeight - 40];
  }
  const lap = (p, q) => Math.max(0, Math.min(p[2], q[2]) - Math.max(p[0], q[0])) * Math.max(0, Math.min(p[3], q[3]) - Math.max(p[1], q[1]));
  const rectOf = (o) => [o.x - o.w / 2, o.y - o.h / 2, o.x + o.w / 2, o.y + o.h / 2];
  // Fener Pırıl'dan seçilen taşın üstüne uçar ve aşağı tutulur: ışık yolu taşın kendi alanında kalır, başka taşın üstünden geçmez.
  function beam(spots, hit, from, named = true) {
    const box = $('beam'), at = spots[`stone-${hit.row}-${hit.col}`]; if (!at) return;
    const v = D.verdict(hit.surface, hit.lamp), inn = BEAMC[hit.lamp], { x, y, w, h } = at;
    const size = Math.max(22, Math.min(40, h * .55)), top = y - h / 2 - size * .3, mouth = top + size * .8, foot = y + h * .08;
    const line = (d, c, wide) => `<path d="${d}" stroke="#12101f" stroke-width="${wide + 4}" stroke-opacity=".75"/><path d="${d}" stroke="${c}" stroke-width="${wide}"/>`;
    let s = `<g class="in"><path d="M${x - size * .22} ${mouth}L${x - w * .3} ${foot}Q${x} ${foot + h * .16} ${x + w * .3} ${foot}L${x + size * .22} ${mouth}Z" fill="${inn}" fill-opacity=".5"/><g fill="none" stroke-linecap="round">${line(`M${x} ${mouth}L${x} ${foot - 4}`, inn, 5)}</g></g>`;
    s += '<g class="out" fill="none" stroke-linecap="round" stroke-linejoin="round">';
    if (v.arrows.length) {
      // Yansıyan ışık göze gider: taşın üstünden bize, aşağıya doğru üç ok; uçları taşın hemen altında kalır.
      v.arrows.forEach((c, i) => { const e = i - 1, x0 = x + e * w * .12, y0 = foot + 2, x1 = x + e * w * .42, y1 = y + h / 2 + 9, a = Math.atan2(y1 - y0, x1 - x0), tip = (d) => `L${x1 - 9 * Math.cos(a + d)} ${y1 - 9 * Math.sin(a + d)}`; s += line(`M${x0} ${y0}L${x1} ${y1}M${x1} ${y1}${tip(.6)}M${x1} ${y1}${tip(-.6)}`, BEAMC[c], 4); });
    } else s += `<ellipse cx="${x}" cy="${foot}" rx="${w * .34}" ry="${h * .2}" fill="#050309" stroke="${inn}" stroke-width="3" stroke-dasharray="7 6"/>`;
    s += '</g>';
    // Uçan fener: Pırıl'ın elinden taşın üstüne.
    const lantern = `<g class="fly" style="--dx:${from[0] - x}px;--dy:${from[1] - (top + size / 2)}px"><svg x="${x - size * .4}" y="${top}" width="${size * .8}" height="${size}" viewBox="0 0 48 60">${lampIcon(hit.lamp).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
    box.innerHTML = `<svg width="${innerWidth}" height="${innerHeight}" viewBox="0 0 ${innerWidth} ${innerHeight}">${s}${lantern}</svg>`;
    if (!named) return;
    const tag = el(box, 'span', v.arrows.length ? 'say' : 'say eaten', t(v.key, { Color: uc(v.color), color: lc(v.color) }));
    // Cümle taşların ve Pırıl'ın dışında durur: en az örten yer seçilir.
    const all = Object.entries(spots).filter(([id]) => id.startsWith('stone')).map(([, o]) => rectOf(o)), floor = $('goal').offsetTop + $('goal').offsetHeight + 8;
    const tw = tag.offsetWidth, th = tag.offsetHeight, x0 = Math.min(...all.map((r) => r[0])), x1 = Math.max(...all.map((r) => r[2])), y0 = Math.min(...all.map((r) => r[1])), y1 = Math.max(...all.map((r) => r[3]));
    const hero = world ? world.hero() : [from[0] - 50, from[1] - 80, from[0] + 50, from[1] + 40], avoid = [...all, hero, [0, 0, 225, 130]];
    let best = null;
    for (const [left, up] of [[x1 + 26, y - th / 2], [x0 - 26 - tw, y - th / 2], [x - tw / 2, y1 + 22], [x - tw / 2, y0 - th - 40], [x1 + 26, y1 + 22], [x0 - 26 - tw, y1 + 22]]) {
      const l = Math.max(8, Math.min(innerWidth - tw - 8, left)), u = Math.max(floor, Math.min(innerHeight - th - 8, up)), area = [l, u, l + tw, u + th], cost = avoid.reduce((n, r) => n + lap(area, r), 0);
      if (!best || cost < best.cost) best = { cost, l, u };
    }
    Object.assign(tag.style, { left: `${best.l}px`, top: `${best.u}px` });
  }
  const unbeam = () => { $('beam').innerHTML = ''; };
  const hitOf = (S) => { const r = S.result, k = S.tasks[S.ti]; return r && k.kind === 'path' ? { row: r.row, col: r.col, surface: r.surface, lamp: r.lamp } : null; };
  // Zıplamadan önce fener taşa vurur; kısa bir an durulur.
  async function shine() {
    const hit = hitOf(K.S), id = gen; if (!hit) return;
    beam(world.rects(), hit, fromLantern()); await pause(1500); if (id === gen) unbeam();
  }
  function drawHot(S, L) {
    const hot = $('hot'); hot.replaceChildren(); if (['report', 'round', 'stopped', 'rest'].includes(S.step)) { if (!world) spotsOf(S); return; } const spots = spotsOf(S), k = S.tasks[S.ti]; placeWish(spots); const after = S.step === 'crossed' || S.step === 'missed';
    // Deneyde hangisinin hazır, hangisinin çocuğun kurduğu eşya olduğu üstünde yazar.
    if (k.kind === 'test' && S.step !== 'intro') for (const i of [0, 1]) { const o = spots['obj-' + i]; if (o) { const tag = el(hot, 'span', 'pottag', t('lab.tag.' + i)); tag.style.left = `${o.x - o.w * .1}px`; tag.style.top = `${o.y + o.h / 2}px`; } }
    // Anlatım kartı açıkken taş etiketi yazılmaz; kartın ya da amaç satırının altında yarım kalırdı.
    if (S.step === 'intro') return;
    // Geçildikten sonra taşların üstüne yazı konmaz: gizlen-görün yolunda yalnız o an ekranda gösterilen sıra, taşın yanında adlanır.
    if (S.step === 'crossed' && k.kind === 'path') { if (k.sneak && shown !== null) mark(hot, spots, k, shown); return; }
    if (S.step === 'crossed' && R.ROWS.includes(k.kind)) { memos(hot, spots, k, [0, 1]); return; }
    if (world && S.step === 'crossed') return;
    drawObjects(S, hot, spots);
    // Yanlış taşta ışın açıklama boyunca sahnede kalır; cümlesi karttadır. Pelerinli geçitte Pırıl taşın üstündedir: kanıtın üstüne çizilmez.
    if (S.step === 'missed' && !k.sneak && hitOf(S)) beam(spots, hitOf(S), fromLantern(), false);
    for (const [id, r] of Object.entries(spots)) {
      if (id === 'name-stone' || R.ROWS.includes(k.kind)) continue;
      const act = L.has(id), label = id.startsWith('name'); if (id.startsWith('src-')) { prop(hot, id, r, k, L); continue; } if (!label && !/^(stone|plank)/.test(id) && !(id.startsWith('cloth') && k.kind === 'ice')) continue;
      const [, i, j] = id.split('-'), c = r.c || (id.startsWith('stone') ? k.rows[+i][+j] : id.startsWith('cloth') ? id.slice(6) : null);
      const on = id.startsWith('stone') ? k.picks[+i] === +j : id.startsWith('plank') ? !!k.on?.includes(+id.slice(6)) : k.choice === c && id.startsWith('cloth');
      const name = id.startsWith('plank') ? t('tag.plank', { color: uc(R.BASIC[+id.slice(6)]) }) : uc(c);
      const b = act ? btn(hot, id, undefined, 'spot') : el(hot, 'span', 'spot still'); b.classList.add(id.split('-')[0]); if (on) b.classList.add('on'); if (act) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', name); }
      // Ad etiketi taşın üstünü örtmez: yan şeritlerde yana, ortada alta yazılır.
      const lane = id.startsWith('stone') ? +j : k.kind === 'lamp' && label ? 0 : null;
      if (lane !== null) b.classList.add(['left', 'below', 'right'][lane]);
      const h = act ? Math.max(48, r.h) : r.h; Object.assign(b.style, { left: `${r.x - r.w / 2}px`, top: `${r.y - h / 2}px`, width: `${r.w}px`, height: `${h}px` });
      el(b, 'i', 'tag', name); if (after) b.classList.add('after');
    }
  }
  // Prizma düzeneğinin parçaları adlarıyla yazılır: fener, süzgeç camı, prizma.
  // Bir rengin ışığının nerede kaldığı sorulurken bu parçalar düğmedir: cevap nesneye dokunarak verilir.
  function prop(hot, id, r, k, L) {
    const glass = k.mode === 'choose' ? (k.choice && k.choice !== 'yok' ? [k.choice] : []) : k.filters;
    const name = id === 'src-prism' ? t('tag.prism') : id === 'src-lamp' ? (k.lamp ? t('chip.fener', { color: uc(k.lamp) }) : t('tag.lamp.none')) : glass.length ? t('tag.glass', { color: uc(glass[0]) }) : '';
    if (!name) return;
    const where = { 'src-lamp': 'lamp', 'src-prism': 'prism', 'src-glass0': 'glass' }[id], act = !!k.gap && L.has('gap-' + where);
    const b = act ? btn(hot, 'gap-' + where, undefined, 'spot src ask' + (k.why === where ? ' on' : '')) : el(hot, 'span', 'spot still src');
    if (act) { b.setAttribute('aria-pressed', String(k.why === where)); b.setAttribute('aria-label', t('gap.tap', { Gap: uc(k.gap), where: name })); }
    // Dokunma alanı nesnenin kendisini de kapsar: fener ve prizma etiketinin üstünde, cam etiketinin altındadır.
    const h = act ? r.h + 80 : r.h, top = !act ? r.y - r.h / 2 : where === 'glass' ? r.y - r.h / 2 : r.y + r.h / 2 - h; Object.assign(b.style, { left: `${r.x - r.w / 2}px`, top: `${top}px`, width: `${r.w}px`, height: `${h}px` }); el(b, 'i', 'tag', name);
  }
  // Etiket taşların dışında durur, ince bir çizgiyle gösterdiği taşa bağlanır: ne taşı ne Pırıl'ı örter.
  function mark(hot, spots, k, r) {
    const c = k.picks[r], row = [0, 1, 2].map((i) => spots[`stone-${r}-${i}`]), at = row[c]; if (!at || !row.every(Boolean)) return;
    const tag = el(hot, 'span', 'mark-label', t('mark.' + k.want[r], { n: r + 1, lamp: t('color.' + k.lamps[r]) })), line = el(hot, 'span', 'mark-line');
    const right = c === 2, w = tag.offsetWidth, far = right ? Math.max(...row.map((o) => o.x + o.w / 2)) : Math.min(...row.map((o) => o.x - o.w / 2));
    const x = Math.max(8, Math.min(innerWidth - w - 8, right ? far + 34 : far - 34 - w)), y = at.y - tag.offsetHeight / 2;
    Object.assign(tag.style, { left: `${x}px`, top: `${y}px` });
    const from = right ? at.x + at.w / 2 : x + w, to = right ? x : at.x - at.w / 2;
    Object.assign(line.style, { left: `${from}px`, top: `${at.y - 1}px`, width: `${Math.max(0, to - from)}px` });
  }
  // Gece hatırası taşın kendisinde, okun istenen hâli tabelanın kendisinde durur. `mark`: ışık yandıktan sonra o satır tutuyor mu.
  function memos(box, spots, k, lit = []) {
    const ys = k.rows.map((_, r) => spots[`name-${r}-0`]?.y ?? 0);
    k.rows.forEach((row, r) => {
      const pick = k.picks[r], check = lit.includes(r) && pick;
      const chip = (at, up, head, body, ok) => { const c = el(box, 'span', 'memo' + (ok === undefined ? '' : ok ? ' yes' : ' no')); el(c, 'b', '', head); if (body) body(c); if (ok !== undefined) el(c, 'em', '', ok ? '✓' : '✗'); Object.assign(c.style, { left: `${Math.max(4, Math.min(innerWidth - c.offsetWidth - 4, at.x - c.offsetWidth / 2))}px`, top: `${up ? at.y - at.h / 2 - c.offsetHeight - 4 : at.y + at.h / 2 + 6}px` }); return c; };
      if (k.kind === 'clue') {
        // Üstteki sıranın hatırası üstte, alttakinin altta: sıralar birbirine karışmaz, taşlar açıkta kalır.
        const up = ys[r] < ys[1 - r];
        row.stones.forEach((c, i) => {
          const at = spots[`name-${r}-${i}`]; if (!at) return; const clue = row.clues.find(([s]) => s === c);
          chip(at, up, uc(c), clue && ((p) => { const v = el(p, 'span', 'was'); el(v, 'i').style.background = D.paintOf(clue[1]); el(v, 'span', '', t('memo.was', { color: lc(clue[1]) })); }), check && clue ? R.nameOf(R.look(c, pick)) === clue[1] : undefined);
        });
        const all = row.stones.map((_, i) => spots[`name-${r}-${i}`]).filter(Boolean); if (!all.length) return;
        const night = el(box, 'span', 'night', lit.includes(r) && pick ? t('memo.lit', { n: r + 1, color: uc(pick) }) : t('row.clue', { n: r + 1 }));
        Object.assign(night.style, { left: `${Math.max(4, Math.min(...all.map((o) => o.x - o.w / 2)) - night.offsetWidth - 10)}px`, top: `${all[0].y - night.offsetHeight / 2}px` });
      } else {
        row.arrows.forEach((c, i) => {
          const at = spots[`name-${r}-${i}`]; if (!at) return;
          chip({ ...at, h: 8 }, true, t('memo.arrow', { color: uc(c) }), (p) => el(p, 'span', 'was', t('arrow.' + row.want[i])), check ? R.signSeen(c, pick) === row.want[i] : undefined);
        });
        const at = spots[`name-${r}-t`]; if (at) { const n = el(box, 'span', 'night', t('tag.sign', { n: r + 1 })); Object.assign(n.style, { left: `${at.x - n.offsetWidth / 2}px`, top: `${at.y - n.offsetHeight / 2}px` }); }
      }
    });
  }
  // Işık yanarken (düğmeler gizliyken) hatıralar sahnede kalır ve karşılaştırılır.
  async function compare(rows) {
    const id = gen, k = K.S.tasks[K.S.ti], box = $('beam'); box.innerHTML = ''; memos(box, world.rects(), k, rows);
    await pause(1600); if (id === gen) box.innerHTML = '';
  }
  // Fener asılan yer: gece sırası ya da tabela direği. Elde fener varken dokunmak onu asar.
  function hangs(S, hot, spots, boxOf, put) {
    const k = S.tasks[S.ti], gate = S.step === 'gate';
    if (!gate && k.kind === 'clue') return; // yanınca fenerin adı sıranın yanındaki gece etiketindedir
    const all = R.objects(k).map(boxOf), mid = all.reduce((n, b) => n + (b ? (b[0] + b[2]) / 2 : 0), 0) / all.length;
    for (const o of R.objects(k)) {
      const box = boxOf(o); if (!box) continue; const [x0, y0, x1, y1] = box;
      const name = t(`row.${k.kind}`, { n: o.row + 1 }), label = o.value ? t('ui.hung', { where: name, color: uc(o.value) }) : t('ui.hang', { where: name });
      const id = hand ? `pick-${o.row}-${hand}` : null;
      const make = (cls) => { const b = el(hot, 'button', cls); b.type = 'button'; b.dataset.hang = o.row; if (id) b.dataset.gaAction = id; return b; };
      if (gate) {
        const area = make('object' + (aim === o.row ? ' aim' : '')); area.setAttribute('aria-label', `${name}: ${label}`);
        Object.assign(area.style, { left: `${x0}px`, top: `${y0}px`, width: `${x1 - x0}px`, height: `${Math.max(48, y1 - y0)}px` });
      }
      const badge = gate ? make('badge') : el(hot, 'span', 'badge'); badge.classList.toggle('set', !!o.value);
      if (o.value) el(badge, 'i', 'lamp').innerHTML = lampIcon(o.value);
      el(badge, 'span', '', label);
      if (k.kind === 'sign') { const x = (x0 + x1) / 2 - badge.offsetWidth / 2; put(badge, o.row ? Math.max(x, mid + 6) : Math.min(x, mid - badge.offsetWidth - 6), y1 + 14); }
      else put(badge, x1 + 16, (y0 + y1) / 2 - badge.offsetHeight / 2);
    }
    if (gate && hand && world) { const [x0, y0, x1, y1] = world.hero(), h = el(hot, 'span', 'held-lamp'); h.innerHTML = lampIcon(hand); put(h, x1 - (x1 - x0) * .3, y0 + (y1 - y0) * .35); }
  }
  function drawObjects(S, hot, spots) {
    const k = S.tasks[S.ti], gate = S.step === 'gate'; if (!gate && S.step !== 'missed') return;
    const W = innerWidth, top = $('goal').offsetTop + $('goal').offsetHeight + 6, floor = !$('dock').hidden ? $('dock').offsetTop - 4 : innerHeight - 8;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const put = (e, x, y) => { e.style.left = `${clamp(x, 8, W - e.offsetWidth - 8)}px`; e.style.top = `${clamp(y, top, floor - e.offsetHeight)}px`; };
    const boxOf = (o) => { const rs = o.spots.map((id) => spots[id]).filter(Boolean); if (!rs.length) return null; return [Math.min(...rs.map((r) => r.x - r.w / 2)), Math.min(...rs.map((r) => r.y - r.h / 2)), Math.max(...rs.map((r) => r.x + r.w / 2)), Math.max(...rs.map((r) => r.y + r.h / 2))]; };
    if (R.ROWS.includes(k.kind)) { hangs(S, hot, spots, boxOf, put); memos(hot, spots, k, S.step === 'missed' ? [0, 1] : []); return; }
    for (const o of R.objects(k)) {
      const box = boxOf(o); if (!box) continue; const [x0, y0, x1, y1] = box;
      {
        const [c, name] = D.RAY[o.ray], b = gate ? btn(hot, o.next, undefined, 'ray-chip') : el(hot, 'span', 'ray-chip');
        b.style.setProperty('--c', c); el(b, 'b', '', t('ray.name', { Color: uc(name) })); el(b, 'span', o.value === null ? 'unset' : '', t(o.value === null ? 'ray.unset' : o.value ? 'ray.back' : 'ray.in'));
        put(b, (x0 + x1) / 2 + (o.ray - 1) * 128 - b.offsetWidth / 2, y1 + 14);
      }
    }
  }
  const lampIcon = (c) => `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M17 9q7-11 14 0" fill="none" stroke="#f0c56a" stroke-width="4"/><rect x="10" y="10" width="28" height="7" rx="3" fill="#d9a441"/><rect x="13" y="18" width="22" height="28" rx="9" fill="${D.paintOf(c)}"/><rect x="9" y="47" width="30" height="8" rx="3" fill="#d9a441"/></svg>`;
  // Süzgeç camı geçirdiği renktedir: kırmızı cam kırmızı görünür.
  const glassIcon = (c) => `<svg viewBox="0 0 48 60" aria-hidden="true"><rect x="8" y="6" width="32" height="48" rx="6" fill="${c === 'yok' ? '#cfe6ff33' : D.paintOf(c)}" stroke="#fff" stroke-width="3"/>${c === 'yok' ? '<path d="M14 48L34 12" stroke="#dbe9ff" stroke-width="3"/>' : '<path d="M16 16v18" stroke="#fff9" stroke-width="5" stroke-linecap="round"/>'}</svg>`;
  // Gece notu: karanlıkta görülen ne ise taşın yanında yazar.
  const chip = (p, label, seenAs, surface) => { const c = el(p, 'span', 'chip'), i = el(c, 'i'); i.style.background = D.paintOf(surface); el(c, 'span', '', cap(label)); const v = el(c, 'b', seenAs === 'siyah' ? 'dark' : '', uc(seenAs)); v.style.setProperty('--c', D.paintOf(seenAs)); };
  // Yol kartları: gece notu ya da sıra sıra değişen fener ve istek.
  function drawCards(box, k) {
    if (k.note) { const ev = el(el(box, 'div', 'note-row'), 'div', 'evidence'); el(ev, 'strong', '', t('row.note')); for (const [s, v] of k.note) chip(ev, t('chip.stone', { color: lc(s) }), v, s); return; }
    const at = k.picks.indexOf(null);
    k.lamps.forEach((l, r) => { const c = el(box, 'span', 'chip card' + (r === at ? ' now' : r < at ? ' past' : '')), sw = el(c, 'i'); sw.style.background = D.paintOf(l); el(c, 'span', '', `${t('row.path', { n: r + 1 })}: ${t('chip.fener', { color: lc(l) })}`); el(c, 'strong', 'want', t('want.' + k.want[r])); });
  }
  // Pırıl'ın fener askısı: birini al, gecenin taşlarına tut ya da tabela direğine as.
  const clothIcon = (c) => `<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M8 7q16-9 32 0l-3 25q-6-6-9 2q-4-8-9 0q-3-8-8-2z" fill="${D.paintOf(c)}" stroke="#fff" stroke-width="3"/></svg>`;
  // İstenen görüntü bir resimdir: altın kareler parlamalı, koyu kareler karanlık kalmalı. Renk adı söylenmez.
  const picture = (shape, label, seen) => `<svg viewBox="0 0 66 66" role="img" aria-label="${label}">${shape.map((on, i) => `<rect x="${2 + (i % 5) * 12.6}" y="${2 + Math.floor(i / 5) * 12.6}" width="11.2" height="11.2" rx="3" fill="${seen ? (on ? D.paintOf(seen[i]) : '#07050c') : on ? '#ffd35a' : '#14101f'}" stroke="${on ? '#fff' : '#6d649c'}" stroke-width="2"/>`).join('')}</svg>`;
  // Bir seçim kümesi: başlık ve düğmeler. Düğme kimliği kural motorunun eylemidir.
  function pickSet(box, key, title, list, chosen, icon, name, label) {
    const set = el(box, 'div', 'pickset'); el(set, 'strong', '', title); const line = el(set, 'div', 'choices mini');
    for (const c of list) { const b = btn(line, `${key}-${c}`, undefined, chosen === c ? 'on' : ''); b.innerHTML = icon(c); b.setAttribute('aria-pressed', String(chosen === c)); b.setAttribute('aria-label', label(c)); el(b, 'span', '', name(c)); }
    return set;
  }
  const lampSet = (box, k) => { if (k.lamp) { const c = el(box, 'div', 'pickset fixed'); el(c, 'strong', '', t('vit.lamp')); const f = el(c, 'span', 'fixedpart'); f.innerHTML = lampIcon(k.lamp); el(f, 'span', '', uc(k.lamp)); return; } pickSet(box, 'lamp', t('vit.lamp'), R.choices(k, 'lamp'), k.choice.lamp, lampIcon, uc, (c) => t('chip.fener', { color: uc(c) })); };
  const glassName = (c) => (c === 'yok' ? t('ui.glass.none') : t('ui.glass', { color: uc(c) }));
  // İstenen resim vitrinin yanında durur (kamera ona yer bırakır); iki kanatta her resim kendi kanadının yanındadır.
  function drawWish(S) {
    const box = $('wish'), k = S.tasks?.[S.ti]; box.replaceChildren(); box.hidden = !!busy || S.done || k?.kind !== 'window' || !['gate', 'missed', 'crossed'].includes(S.step); if (box.hidden) return;
    k.panes.forEach((p, i) => {
      const f = el(box, 'figure'), two = k.panes.length > 1; el(f, 'figcaption', '', t(p.photo ? 'vit.seen.pane' : two ? 'vit.want.pane' : 'vit.want', { pane: t(paneName(k, i)) }));
      f.insertAdjacentHTML('beforeend', picture(p.shape, t(p.photo ? 'vit.seen.pane' : 'vit.picture', { pane: t(paneName(k, i)) }), p.photo));
      if (!i && R.blind(k)) el(f, 'p', 'moves', t('vit.blind'));
      else if (!i) el(f, 'p', 'moves' + (k.moves > R.moveLimit(k) ? ' over' : ''), t(k.moves > R.moveLimit(k) ? 'vit.moves.over' : 'vit.moves', { n: k.moves, max: R.moveLimit(k) }));
    });
  }
  function placeWish(spots) {
    [...$('wish').children].forEach((f, i, all) => {
      const o = spots['obj-' + i]; if (!o) return; const w = f.offsetWidth, h = f.offsetHeight, x = i ? o.x + o.w / 2 + 8 : o.x - o.w / 2 - w - 8;
      f.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, x))}px`; f.style.top = `${Math.max($('goal').offsetTop + $('goal').offsetHeight + 6, o.y - h / 2)}px`;
    });
  }
  function drawVitrine(row, k) {
    const box = el(row, 'div', 'bench');
    lampSet(box, k);
    k.panes.forEach((p, i) => {
      const title = t(k.panes.length > 1 ? `vit.glass.${i}` : 'vit.glass');
      if (p.glass) { const c = el(box, 'div', 'pickset fixed'); el(c, 'strong', '', title); const f = el(c, 'span', 'fixedpart'); f.innerHTML = glassIcon(p.glass); el(f, 'span', '', t(p.glass === 'yok' ? 'vit.noglass' : k.mode === 'photo' ? 'vit.known' : 'vit.stuck', { color: lc(p.glass === 'yok' ? 'beyaz' : p.glass) })); }
      else pickSet(box, 'g' + i, title, R.choices(k, 'g' + i), k.choice['g' + i], glassIcon, (c) => (c === 'yok' ? t('ui.glass.none') : uc(c)), glassName);
    });
  }
  const paneName = (k, i) => (k.panes.length > 1 ? `vit.pane.${i}` : 'vit.pane');
  function drawCamp(row, k) {
    const box = el(row, 'div', 'bench');
    lampSet(box, k);
    k.items.forEach((item, i) => {
      const title = t(k.mode === 'which' ? 'camp.seen' : 'camp.want', { Thing: t('thing.' + item.thing), want: t('heat.' + item.want) });
      if (item.cover) { const c = el(box, 'div', 'pickset fixed'); el(c, 'strong', '', title); const f = el(c, 'span', 'fixedpart'); f.innerHTML = clothIcon(item.cover); el(f, 'span', '', t('camp.fixed', { color: lc(item.cover) })); }
      else pickSet(box, 'c' + i, title, R.choices(k, 'c' + i), k.choice['c' + i], clothIcon, uc, (c) => t('ui.cloth', { color: uc(c) }));
    });
    if (k.items.filter((x) => !x.cover).length > 1) el(box, 'p', 'moves', t('camp.once'));
  }
  const swatch = (c) => `<svg viewBox="0 0 48 40" aria-hidden="true"><rect x="6" y="5" width="36" height="30" rx="10" fill="${D.paintOf(c)}" stroke="${c === 'siyah' ? '#8d83c8' : '#fff'}" stroke-width="3"/></svg>`;
  const distIcon = (d) => `<svg viewBox="0 0 48 40" aria-hidden="true"><circle cx="${d === 'yakin' ? 26 : 9}" cy="20" r="7" fill="#ffd35a"/><path d="M34 8h9v24h-9z" fill="#8d86a8" stroke="#fff" stroke-width="2"/></svg>`;
  const fixedSet = (box, title, icon, name) => { const c = el(box, 'div', 'pickset fixed'); el(c, 'strong', '', title); const f = el(c, 'span', 'fixedpart'); f.innerHTML = icon; el(f, 'span', '', name); };
  function drawLab(row, k) {
    const box = el(row, 'div', 'bench lab');
    if (k.kind === 'test') {
      fixedSet(box, t('lab.a', { thing: t('thing.' + k.thing).toLocaleLowerCase('tr') }), clothIcon(k.a.c) + lampIcon(k.a.l) + distIcon(k.a.d), t('lab.setup', { color: lc(k.a.c), lamp: lc(k.a.l), dist: t('lab.' + k.a.d) }));
      pickSet(box, 'c', t('lab.b.c'), R.choices(k, 'c'), k.choice.c, clothIcon, uc, (c) => t('ui.cloth', { color: uc(c) }));
      pickSet(box, 'l', t('lab.b.l'), R.choices(k, 'l'), k.choice.l, lampIcon, uc, (c) => t('chip.fener', { color: uc(c) }));
      pickSet(box, 'd', t('lab.b.d'), R.DIST, k.choice.d, distIcon, (d) => uc0(t('lab.' + d)), (d) => t('lab.' + d));
    } else if (k.kind === 'claim') {
      const seenName = (c) => (c === 'siyah' ? uc0(t('lab.kara')) : uc(c));
      pickSet(box, 's', t('lab.s'), R.choices(k, 's'), k.choice.s, swatch, uc, (c) => `${uc(c)} ${t('lab.s').toLocaleLowerCase('tr')}`);
      pickSet(box, 'l', t('lab.l'), R.choices(k, 'l'), k.choice.l, lampIcon, uc, (c) => t('chip.fener', { color: uc(c) }));
      pickSet(box, 'p', t('lab.p'), R.choices(k, 'p'), k.choice.p, swatch, seenName, seenName);
    } else {
      k.pots.forEach((v, i) => { const at = k.order.indexOf(i), label = t('lab.pot', { Thing: t('thing.' + v.thing), color: lc(v.cover), lamp: lc(v.lamp) }), b = btn(box, `pot-${i}`, undefined, 'pot' + (at >= 0 ? ' on' : '')); b.innerHTML = clothIcon(v.cover) + lampIcon(v.lamp); el(b, 'span', '', label); el(b, 'i', 'rank', at >= 0 ? `${at + 1}.` : ''); b.setAttribute('aria-pressed', String(at >= 0)); });
      el(box, 'p', 'moves', k.order.length === k.pots.length ? t('lab.full') : k.order.length ? t(k.cool ? 'lab.order.cool' : 'lab.order', { n: k.order.length + 1 }) : t(k.cool ? 'lab.first.cool' : 'lab.first'));
    }
  }
  function drawRack(box) {
    el(box, 'strong', '', t('rack.title'));
    for (const c of ['kirmizi', 'yesil', 'mavi', 'beyaz']) { const b = el(box, 'button', 'take' + (hand === c ? ' on' : '')); b.type = 'button'; b.dataset.take = c; b.setAttribute('aria-pressed', String(hand === c)); b.innerHTML = lampIcon(c); el(b, 'span', '', uc(c)); }
  }
  function drawDock(S, L) {
    const d = $('dock'), k = S.tasks[S.ti]; d.replaceChildren(); d.hidden = S.step !== 'gate'; if (d.hidden) return;
    const h = hint(k); if (h) el(d, 'p', 'hint', h);
    const row = el(d, 'div', 'row');
    if (k.kind === 'path' && (k.note || k.sneak)) drawCards(el(row, 'div', k.sneak ? 'notes cards' : 'notes'), k);
    const onObject = R.objects(k).length > 0;
    if (onObject && !asList && !h) d.insertBefore(el(d, 'p', 'cue', t('cue.' + k.kind)), row);
    if (R.ROWS.includes(k.kind)) drawRack(el(row, 'div', 'rack'));
    else if (k.kind === 'rays') { if (asList) {
      const box = el(row, 'div', 'workshop'); D.RAY.forEach(([c, name], i) => { const line = el(box, 'div', 'ray'); line.style.setProperty('--c', c); el(line, 'b', '', t('ray.name', { Color: uc(name) })); for (const v of [1, 0]) { const b = btn(line, `ray-${i}-${v}`, t(v ? 'ray.back' : 'ray.in'), k.rays[i] === v ? 'on' : ''); b.setAttribute('aria-pressed', String(k.rays[i] === v)); } });
    } } else if (k.kind === 'prism') {
      if (k.mode === 'choose') {
        // Bozuk parça yerinde durur ama seçilemez: neden seçilemediği üstünde yazar.
        const pickRow = (cls, ids, all, chosenId, icon, label) => { const box = el(row, 'div', 'choices ' + cls); for (const c of all) { const ok = ids.includes(c), on = chosenId === c; if (!ok) { const d = el(box, 'span', 'broken'); d.innerHTML = icon(c); el(d, 'span', '', t('ui.broken')); d.setAttribute('aria-label', `${label(c)}: ${t('ui.broken')}`); continue; } const b = btn(box, `${cls === 'lamps' ? 'source' : 'glass'}-${c}`, undefined, on ? 'on' : ''); b.innerHTML = icon(c); b.setAttribute('aria-pressed', String(on)); el(b, 'span', '', label(c)); } };
        const lampName = (c) => t('chip.fener', { color: uc(c) });
        if (k.lamps.length > 1) pickRow('lamps', k.lamps, ['kirmizi', 'yesil', 'mavi', 'beyaz'], k.lamp, lampIcon, lampName);
        pickRow('glasses', k.options, ['yok', ...R.BASIC], k.choice, glassIcon, (c) => (c === 'yok' ? t('ui.glass.none') : t('ui.glass', { color: uc(c) })));
      } else {
        if (k.gap) el(row, 'p', 'ask-gap', t(k.why ? 'cue.gap.set' : 'cue.gap', { Gap: uc(k.gap), where: k.why ? t('where.' + k.why) : '' }));
        const b = btn(el(row, 'div', 'choices'), 'plank-none', t('ui.none'), k.none ? 'on' : ''); b.setAttribute('aria-pressed', String(!!k.none));
      }
    } else if (k.kind === 'window') drawVitrine(row, k);
    else if (k.kind === 'camp') drawCamp(row, k);
    else if (R.LABS.includes(k.kind)) drawLab(row, k);
    else if (!['path', 'ice'].includes(k.kind)) {
      const box = el(row, 'div', 'choices'); for (const c of k.options) { const on = k.choice === c, b = btn(box, `lamp-${c}`, undefined, on ? 'on' : ''); b.innerHTML = lampIcon(c); b.setAttribute('aria-pressed', String(on)); el(b, 'span', '', uc(c)); }
    }
    const go = el(row, 'div', 'go'); if (onObject && k.kind === 'rays') { const b = el(go, 'button', 'soft', t(asList ? 'ui.objects' : 'ui.list')); b.type = 'button'; b.id = 'list'; }
    if (L.has('hint')) btn(go, 'hint', t('ui.hint'), 'soft');
    if (k.kind !== 'path') { const b = btn(go, L.has('submit') ? 'submit' : null, t(k.kind === 'rays' ? 'ui.place' : R.ROWS.includes(k.kind) ? 'ui.lightall' : 'ui.light'), 'main'); if (!L.has('submit')) b.classList.add('wait'); }
    d.hidden = !d.textContent;
  }
  function drawPanel(S) {
    const p = $('panel'), k = S.tasks[S.ti]; p.replaceChildren(); p.hidden = S.step === 'gate'; p.className = S.step + (S.done ? ' done' : ''); if (p.hidden) return;
    const pic = (html) => { if (html) { const f = el(p, 'figure'); f.innerHTML = html; } }, body = () => el(p, 'div', 'body');
    if (S.step === 'intro') { const c = INTRO[k.intro][S.intro]; pic(c ? card(...c) : k.intro === 'window' ? D.order(S.intro, ['lamp', 'stone', 'glass', 'eye'].map((x) => t('order.' + x))) : k.intro === 'prism' ? D.split('beyaz', S.intro ? ['mavi'] : [], t('card.split')) : ''); const b = body(), line = el(b, 'p', '', t(`intro.${k.intro}.${S.intro}`)), go = btn(b, 'next', t(S.intro + 1 < R.INTRO[k.intro] ? 'ui.next' : 'ui.try'), 'main'); if (S.intro) line.dataset.gaConfirmed = 'next'; else go.dataset.gaPrompt = 'next'; }
    if (S.step === 'missed' || S.step === 'crossed') {
      const r = S.result; let lamp = k.kind === 'rays' ? 'beyaz' : r.lamp, surf = k.kind === 'rays' ? r.got : r.surface;
      if (r.ok && !R.ROWS.includes(k.kind)) [surf, lamp] = [{ claim: r.surface, path: r.surface, lamp: k.stones?.find((c) => c !== k.hide && c !== 'beyaz') || 'beyaz', rays: k.target, ice: k.choice }[k.kind], lamp];
      if (!(r.ok && k.sneak) && !R.ROWS.includes(k.kind)) pic(k.kind === 'prism' ? D.split(r.lamp, r.filters, t('card.split')) : surf && lamp ? card(surf, lamp) : ''); const b = body(); el(b, 'h2', '', t(r.ok ? 'ok.title' : k.sneak ? `fell.sneak.${r.want}` : k.kind === 'path' ? 'fell.title' : 'why.title')); el(b, 'p', '', why(S));
      if (r.ok && k.sneak && S.step === 'crossed') { const ol = el(b, 'div', 'recap'); k.want.forEach((v, i) => el(ol, 'span', '', t('mark.' + v, { n: i + 1, lamp: t('color.' + k.lamps[i]) }).replace('\n', ' '))); }
      if (r.ok) el(b, 'p', 'gain', t('ok.lantern', { n: S.lanterns })); if (r.ok && !k.second && (k.owe || k.over)) el(b, 'p', 'gain', t(k.over ? 'ok.over' : 'ok.owe'));
      if (r.ok && k.second && !k.over && !k.owe) el(b, 'p', 'gain', t('ok.second'));
      const strict = R.level(S).strict;
      if (r.ok && k.kind === 'path' && (world || k.sneak)) { const x = el(b, 'button', 'soft replay', t('ui.replay')); x.type = 'button'; x.id = 'replay'; }
      btn(b, r.ok ? 'run' : 'retry', t(r.ok ? (k.owe || k.over || k.second ? 'ui.newgate' : S.ti + 1 < S.tasks.length ? 'ui.run' : R.enough(S) ? 'ui.finish' : 'ui.result') : strict && !(k.kind === 'camp' && !k.second) ? 'ui.newgate' : 'ui.retry'), 'main');
    }
    if (S.step === 'stopped') { const b = body(), f = el(b, 'div', 'foot'); el(b, 'h2', '', t('stopped.title')); el(b, 'p', '', t('stopped.text')); b.append(f); btn(f, 'more', t('ui.more'), 'soft'); }
    if (S.step === 'rest') { const b = body(), f = el(b, 'div', 'foot'); el(b, 'h2', '', t('rest.title')); el(b, 'p', '', t('rest.text', { n: S.tasks.length - S.ti })); b.append(f); btn(f, 'resume', t('rest.more'), 'main'); }
    if (S.step === 'report' || S.step === 'round') {
      const r = S.report, b = body(), L = legal(), strict = R.level(S).strict, round = S.step === 'round';
      el(b, 'h2', '', t(round ? 'round.title' : S.done ? 'report.end' : 'report.title'));
      el(b, 'p', '', round ? t('round.text', { first: r.clean, total: r.of, need: r.need }) : S.done ? t('report.party', { n: S.lanterns + blooms(S).length }) : strict ? t(S.mastered[R.level(S).id] ? 'report.master' : 'report.some', { first: r.first, total: r.total }) : t('report.taught.' + S.li));
      if (S.done && colours(S) === 3) el(b, 'p', 'note', t('report.firework'));
      if (r.repair) el(b, 'p', 'note', t('report.repair.' + r.code)); const f = el(b, 'div', 'foot');
      const to = R.LEVELS.findIndex((l) => l.id === r.repair), name = to >= 0 && t('ui.repair', { name: t('level.' + to) });
      if (S.done) {
        // Oyun bitti: kural motoru hamle kabul etmez, bölümler doğrudan açılır.
        const jumpBtn = (i, text, cls) => { const x = el(f, 'button', cls, text); x.type = 'button'; x.dataset.jump = i; };
        if (to >= 0 && to !== S.li) jumpBtn(to, name, 'soft'); jumpBtn(S.li, t('ui.again'), 'soft');
        const x = el(f, 'button', 'main', t('ui.restart')); x.type = 'button'; x.id = 'restart';
      }
      else for (const [id, x] of [['repair', name], ['again', t('ui.again')], ['onward', t('ui.onward')], ['stop', t('ui.stop')], ['more', t('ui.more')]]) if (L.has(id)) btn(f, id, x, ['onward', 'more'].includes(id) || (id === 'again' && !L.has('onward')) ? 'main' : 'soft');
    }
  }
  function render() {
    queued = false; if (busy !== 'run') flags.replaceChildren(); const S = K.S, L = legal(); document.body.classList.toggle('busy', busy); document.body.classList.toggle('flat', !world); document.body.dataset.step = S.step; document.body.dataset.kind = S.tasks[S.ti].kind;
    // Kısa ekranda yol ve kalas geçitlerinde düğmeler yan sütunda durur.
    document.body.classList.toggle('side', innerHeight <= 700 && S.step === 'gate' && ['path', 'prism'].includes(S.tasks[S.ti].kind));
    $('phase').textContent = `${S.li + 1}. ${t('level.' + S.li)}`; $('goal').textContent = busy === 'run' && !S.tasks[S.ti].rep ? t('goal.run', { lamp: lc(runLamp()) }) : S.step === 'intro' && S.li === 0 && S.intro ? t('goal.intro') : goal(S);
    $('seeds').textContent = world ? `✦ ${seeds}` : ''; $('seeds').setAttribute('aria-label', t('ui.seeds', { n: seeds })); drawLanterns(S); fireworks(S);
    // Dünya hazırlanırken anlatım okunur; geçide gelinirse sade görünümle başlanır.
    $('load').hidden = !loading || S.step !== 'intro';
    if (openFor !== S.tasks[S.ti].id || S.step !== 'gate') { hand = aim = null; openFor = S.tasks[S.ti].id; }
    $('dock').hidden = $('panel').hidden = true; $('hot').replaceChildren();
    if (!busy) unbeam(); $('plain').hidden = !!world; $('music').hidden = !makeMusic || !world; drawWish(S); if (!busy) { drawDock(S, L); drawPanel(S); drawHot(S, L); }
    $('feedback').textContent = S.result ? why(S) : S.step === 'gate' ? hint(S.tasks[S.ti]) : '';
    const n = $('levels'); n.hidden = !mapOpen; n.replaceChildren(); $('map').setAttribute('aria-expanded', String(mapOpen));
    if (mapOpen) { R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), b = btn(n, on ? 'level-' + i : null, `${i + 1}. ${t('level.' + i)}${S.mastered[l.id] ? ' ★' : S.completed[l.id] ? ' ✓' : ''}`, on || i === S.li || S.done ? '' : 'lock'); if (i === S.li) b.setAttribute('aria-current', 'true'); if (S.done) { b.removeAttribute('aria-disabled'); b.dataset.jump = i; } }); if (world || lite) { const q = el(n, 'button', 'soft', t(lite ? 'ui.lite.on' : 'ui.lite.off')); q.type = 'button'; q.id = 'quality'; q.setAttribute('aria-pressed', String(lite)); } }
  }
  // Şenlik fenerleri: her geçitte bir tane artar; koşuda yakılan çiçekler kendi ışık renginde eklenir.
  // Kırmızı, yeşil ve mavi fenerde birer çiçek yakmak şenlikte havai fişek açar: süre yok, kayıp yok.
  const blooms = (S) => S.blooms || [], colours = (S) => new Set(blooms(S)).size;
  function drawLanterns(S) {
    const box = $('lanterns'), own = blooms(S), n = S.lanterns + own.length, tones = ['#ff5a4d', '#ffb13d', '#ffe95a', '#45d36f', '#4d7bff', '#b05cf5']; box.replaceChildren(); box.hidden = !n && busy !== 'run'; if (box.hidden) return;
    el(box, 'span', '', t('ui.lanterns', { n }));
    const row = el(box, 'span', 'dots'); for (let i = 0; i < Math.min(n, 16); i++) el(row, 'i').style.background = tones[i % 6];
    if (!world) return; // çiçekler yalnız koşuda yanar
    const goals = el(box, 'span', 'goals'); goals.setAttribute('aria-label', t('ui.blooms', { n: colours(S) }));
    for (const c of ['kirmizi', 'yesil', 'mavi']) el(goals, 'i', own.includes(c) ? 'on' : '').style.color = `rgb(${R.COLORS[c].map((x) => x * 255)})`;
  }
  // Havai fişek: şenlikte, üç renk de toplandıysa.
  function fireworks(S) {
    const show = !!(S.done && S.step === 'report' && colours(S) === 3), box = $('fx'); if (box.hidden !== show) return; box.hidden = !show; box.replaceChildren(); if (!show) return;
    ['kirmizi', 'yesil', 'mavi', 'kirmizi', 'mavi', 'yesil'].forEach((c, i) => { const b = el(box, 'i'); Object.assign(b.style, { left: `${8 + i * 11}%`, top: `${16 + (i % 3) * 14}%`, color: `rgb(${R.COLORS[c].map((x) => x * 255)})`, animationDelay: `${i * .35}s` }); for (let k = 0; k < 12; k++) el(b, 'b').style.rotate = `${k * 30}deg`; });
  }
  function jumpTo(i) { const s = api.snapshot(); if (!R.jumpTo(s, i)) return; mapOpen = false; api.restore(s); for (const e of s.events) bridge.emit(e.type, e.payload); save(); }
  // Sade görünümde hareket yoktur: tutan taşta ışın bir an gösterilir.
  let flashing = 0;
  function flash() { const me = ++flashing, hit = hitOf(K.S); queueMicrotask(() => setTimeout(() => { if (!hit || me !== flashing || world) return; beam(spotsOf(K.S), hit, fromLantern()); setTimeout(() => { if (me === flashing && K.S.step !== 'missed') unbeam(); }, 1500); }, 30)); }
  // Gizlen-görün sonucu: her zıplama kendi fenerinde, Pırıl o taşta, etiket yanında gösterilir.
  let shown = null, showing = 0;
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));
  async function recap() {
    const me = ++showing, S = K.S, k = S.tasks[S.ti], live = () => me === showing && K.S.step === 'crossed' && K.S.tasks[K.S.ti].id === k.id;
    for (let r = 0; r < k.rows.length && live(); r++) {
      shown = null; refresh();
      if (world) await world.showRow(K.S, r);
      if (!live()) return; shown = r; refresh(); await pause(r + 1 < k.rows.length ? 1800 : 0);
    }
  }
  const sneaked = (S) => S.step === 'crossed' && S.tasks[S.ti].kind === 'path' && S.tasks[S.ti].sneak;
  const unshow = () => { showing++; shown = null; };
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  // Hareket oynarken düğmeler gizlenir. Programla ilerletilirse sahne son duruma yerleşir.
  async function act(kind, job) { const me = ++gen; busy = kind; render(); await job(); if (me !== gen) return; busy = false; drawFlags(); if ($('tip').className === 'flower') $('tip').hidden = true; refresh();
    // Koşu yavaş aktıysa hafif görüntüye koşu bittikten sonra, geçitte geçilir.
    if (tooSlow && !lite) { tooSlow = false; lite = true; await open3d(); say(t('ui.autolite')); } }

  // ---- koşu çiçekleri: yalnız o anki fenerin ışığını yansıtan parlar; toplanan şenlik fenerine katılır, puan sayılmaz.
  const runLamp = () => ['kirmizi', 'yesil', 'mavi', 'beyaz'][(K.S.ti + K.S.li) % 4];
  function onFlower(c, lit) {
    const lamp = runLamp(); if (!lit) return;
    seeds += 1; if (lamp !== 'beyaz') (K.S.blooms ||= []).push(lamp); drawLanterns(K.S); $('seeds').textContent = `✦ ${seeds}`; sound?.gem(seeds); save();
  }
  // Seçilen çiçeğin sonucu nedeniyle birlikte söylenir: parlayan da kara kalan da.
  function onReveal(list) {
    const lamp = runLamp(), f = list.find((x) => x.mine); if (!f) return;
    const key = !f.lit ? (f.c === 'siyah' ? 'black' : 'dark') : f.c === 'beyaz' ? 'white' : lamp === 'beyaz' ? 'sun' : 'lit';
    say(t('flower.' + key, { Surface: uc(f.c), surface: lc(f.c), lamp: lc(lamp) }), true);
  }
  // Çiçek adları: karanlıkta rengini etiketten bilir, dokununca Pırıl o şeride geçer. Yalnız sıradaki sıra yazılır.
  const flags = el(document.body, 'div'); flags.id = 'flags';
  function drawFlags() {
    const all = world && busy === 'run' ? world.flowerSpots().filter((f) => f.ahead < 30) : [], row = all.length ? Math.min(...all.map((f) => f.row)) : -1, list = all.filter((f) => f.row === row).sort((a, b) => a.x - b.x);
    for (const b of [...flags.children]) if (!list.some((f) => f.key === b.dataset.key)) b.remove();
    const mid = list.length ? list.reduce((n, f) => n + f.sx, 0) / list.length : 0, tags = [];
    for (const f of list) {
      let b = flags.querySelector(`[data-key="${f.key}"]`); if (!b) { b = el(flags, 'button', 'flag'); b.type = 'button'; b.dataset.key = f.key; b.dataset.lane = f.x; }
      const text = t(f.shown ? (f.lit ? 'flower.tag.lit' : 'flower.tag.dark') : 'flower.tag', { color: uc(f.c) }); if (b.textContent !== text) b.textContent = text;
      b.classList.toggle('on', !!(f.shown && f.lit)); b.classList.toggle('mine', !!f.mine);
      tags.push([b, f]);
    }
    // Üç etiket yan yana ve üst üste binmeden, çiçeklerin üstünde durur.
    const wide = tags.reduce((n, [b]) => n + b.offsetWidth + 14, -14); let x = Math.max(8, Math.min(innerWidth - wide - 8, mid - wide / 2)); // etiket ekrandan taşmaz
    const top = Math.max($('goal').offsetTop + $('goal').offsetHeight + 62, Math.min(innerHeight - 60, Math.min(...tags.map(([, f]) => f.sy)) - 52));
    for (const [b] of tags) { Object.assign(b.style, { left: `${x}px`, top: `${top}px` }); x += b.offsetWidth + 14; }
  }

  // ---- ses
  let ctx; const tone = (list) => { if (muted) return; try { ctx ||= new AudioContext(); const now = ctx.currentTime; list.forEach(([f, at, len, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, now + at); g.gain.exponentialRampToValueAtTime(v, now + at + .02); g.gain.exponentialRampToValueAtTime(.0001, now + at + len); o.connect(g).connect(ctx.destination); o.start(now + at); o.stop(now + at + len + .02); }); } catch { /* ses yoksa oyun sürer */ } };
  const chime = { tap: () => tone([[520, 0, .09, .07]]), ok: () => tone([[587, 0, .3, .1], [740, .1, .3, .1], [880, .2, .5, .1]]), no: () => tone([[330, 0, .25, .09], [262, .14, .4, .09]]) };
  function setMute(v) { muted = !!v; sound?.toggle(!muted); const b = $('mute'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z${muted ? 'M17 9l5 6M22 9l-5 6' : 'M16.5 9q2.5 3 0 6M19.5 6.500q5 5.500 0 11'}"/></svg>`; b.setAttribute('aria-pressed', String(muted)); b.setAttribute('aria-label', t(muted ? 'ui.unmute' : 'ui.mute')); }
  // Müzik efektlerden ayrıdır: kendi düğmesi ve kendi ses bağlamı vardır. Okuma yalnız Dinle düğmesiyle çalar.
  let music = null, makeMusic = null, musicOff = false, hostMuted = false;
  const playMusic = () => { if (!music || musicOff || document.hidden || world?.paused) return; music.update(); };
  const startMusic = () => { if (musicOff || !makeMusic) return; try { ctx ||= new AudioContext(); music ||= makeMusic(ctx); if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch { /* ses yoksa oyun sürer */ } };
  setInterval(playMusic, 100);
  function setMusic(off) { musicOff = !!off; if (musicOff) music?.pause(); const b = $('music'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V5l10-2v12M9 17a3 3 0 1 1-3-3 3 3 0 0 1 3 3zm10-2a3 3 0 1 1-3-3 3 3 0 0 1 3 3z${musicOff ? 'M3 3l18 18' : ''}"/></svg>`; b.setAttribute('aria-pressed', String(musicOff)); b.setAttribute('aria-label', t(musicOff ? 'ui.music.on' : 'ui.music.off')); }
  // Ebeveyn kabuğu sesi kapatınca efekt, müzik ve okuma birlikte susar.
  const hush = (v) => { hostMuted = !!v; setMute(v); setMusic(v); if (hostMuted) window.speechSynthesis?.cancel(); };
  // Koşu çiçeğinin notu başlığın altında durur ve geçide gelinince kalkar: kartı ve düğmeleri örtmez.
  const say = (text, flower) => { const tip = $('tip'), goalBox = $('goal'); tip.textContent = text; tip.hidden = false; tip.className = flower ? 'flower' : ''; tip.style.top = flower ? `${goalBox.offsetTop + goalBox.offsetHeight + 8}px` : ''; clearTimeout(say.t); say.t = setTimeout(() => { $('tip').hidden = true; }, 6000); };
  function speak() { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { say(t('ui.novoice')); return; } if (hostMuted) { say(t('ui.muted')); return; } const text = [$('goal').textContent, $('panel').hidden ? '' : [...$('panel').querySelectorAll('h2,p')].map((x) => x.textContent).join(' '), $('dock').querySelector('.hint')?.textContent].filter(Boolean).join('. '), u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); }

  // ---- adım
  const save = () => { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } };
  K.on((type, a) => {
    const S = K.S;
    if (type !== 'step') { gen++; busy = false; unshow(); world?.settle(S); refresh(); if (sneaked(S)) queueMicrotask(recap); return; }
    for (const e of S.events) bridge.emit(e.type, e.payload); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260);
    if (a.id === 'listen') return; // ses yalnız Dinle düğmesine dokununca çıkar
    if (/^(level|onward|again|repair)/.test(a.id)) mapOpen = false;
    const settled = S.step === 'missed' || S.step === 'crossed';
    if (!sneaked(S) || a.id.startsWith('stone-')) unshow();
    const jumped = a.id.startsWith('stone-'), judged = a.id === 'submit' || jumped;
    if (!world || busy) { if (busy) { gen++; busy = false; world.settle(S); } if (judged) chime[S.result.ok ? 'ok' : 'no'](); else chime.tap(); refresh(); if (judged && sneaked(S)) recap();
      if (jumped && !world && S.result?.ok && !sneaked(S)) flash(); return; }
    // Yolda her dokunuş bir zıplama: Pırıl taşa atlar, taş tutar ya da yumuşakça çöker.
    if (jumped) { sound?.jump(); act('hop', () => world.step(S, shine).then(() => { chime[S.result?.ok ? 'ok' : 'no'](); if (sneaked(K.S)) queueMicrotask(recap); })); }
    else if (a.id === 'submit' && settled) act('submit', () => world.reveal(S, compare).then(() => chime[S.result?.ok ? 'ok' : 'no']()));
    else if (a.id === 'retry') act('back', () => world.back(S));
    else if (a.id === 'more' || a.id === 'resume' || (a.id === 'run' && !['report', 'round', 'rest'].includes(S.step)) || /^(level|onward|again|repair)/.test(a.id)) act('run', () => { world.runLamp = runLamp(); world.onFlower = onFlower; world.onReveal = onReveal; return world.travel(S); });
    else { chime.tap(); world.show(S); refresh(); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'mute') { setMute(!muted); return; }
    if (b.id === 'music') { setMusic(!musicOff); if (!musicOff) startMusic(); return; }
    if (b.dataset.jump !== undefined) { jumpTo(+b.dataset.jump); return; }
    if (b.id === 'map') { mapOpen = !mapOpen; refresh(); return; }
    if (b.id === 'replay') { if (sneaked(K.S)) recap(); else world?.replay(K.S); return; }
    if (b.id === 'list') { asList = !asList; refresh(); return; }
    if (b.dataset.take) {
      const c = b.dataset.take; chime.tap();
      if (aim !== null) { const id = `pick-${aim}-${c}`; aim = hand = null; if (legal().has(id)) api.step(id); else refresh(); return; }
      hand = hand === c ? null : c; refresh(); return;
    }
    // Elde fener yoksa dokunulan yer beklemeye alınır; sonra alınan fener oraya asılır.
    if (b.dataset.hang !== undefined && !hand) { aim = +b.dataset.hang; chime.tap(); say(t('ui.takefirst')); refresh(); return; }
    if (b.dataset.hang !== undefined) { const id = b.dataset.gaAction; hand = aim = null; if (legal().has(id)) api.step(id); else refresh(); return; }
    if (b.id === 'restart') { api.reset(1 + Math.floor(Math.random() * 1e6)); save(); return; }
    if (b.id === 'quality') { lite = !lite; chosen = true; tooSlow = false; mapOpen = false; try { localStorage.setItem(LITE, lite ? '1' : '0'); } catch { /* yok */ } open3d(); return; }
    if (b.dataset.gaAction) api.step(b.dataset.gaAction);
    if (b.id === 'listen') speak();
  });
  // Fener sürüklenerek de asılır: askıdan tut, sıraya ya da direğe bırak. Dokunarak asmak da sürer.
  let carry = null;
  const drop = () => { carry?.ghost?.remove(); carry = null; };
  document.addEventListener('pointerdown', (e) => { const b = e.target.closest?.('[data-take]'); if (b) carry = { c: b.dataset.take, x: e.clientX, y: e.clientY, ghost: null }; });
  addEventListener('pointermove', (e) => {
    if (!carry) return;
    if (!carry.ghost) { if (Math.hypot(e.clientX - carry.x, e.clientY - carry.y) < 14) return; carry.ghost = el(document.body, 'span', 'held-lamp ghost'); carry.ghost.innerHTML = lampIcon(carry.c); }
    Object.assign(carry.ghost.style, { left: `${e.clientX - 40}px`, top: `${e.clientY - 90}px` });
  });
  addEventListener('pointerup', (e) => {
    if (!carry?.ghost) return drop();
    const at = document.elementsFromPoint(e.clientX, e.clientY).map((n) => n.closest?.('[data-hang]')).find(Boolean), c = carry.c; drop();
    const id = at ? `pick-${at.dataset.hang}-${c}` : null; hand = aim = null;
    if (id && legal().has(id)) api.step(id); else refresh();
  });
  addEventListener('pointercancel', drop);
  // Koşarken sürükle: şerit değiştir; dokun: zıpla.
  let drag = null; const stage = $('world');
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, moved: 0 }; });
  // Etiket dokunarak, tıklayarak ve klavyeyle (Enter, boşluk) seçilir; aynı seçimin iki kez gelmesi sonucu değiştirmez.
  const chooseFlag = (e) => { const b = e.target.closest('[data-lane]'); if (b && world) world.choose(b.dataset.key); };
  flags.addEventListener('pointerdown', chooseFlag); flags.addEventListener('click', chooseFlag);
  addEventListener('pointermove', (e) => { if (!drag || busy !== 'run' || !world) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); world.steer(dx * 10 / innerWidth); });
  addEventListener('pointerup', (e) => { if (drag && drag.moved < 12 && busy === 'run' && world && world.hop()) sound?.jump(); drag = null; });
  addEventListener('keydown', (e) => { if (busy !== 'run' || !world) return; if (e.key === 'ArrowLeft') world.steer(-2.06); if (e.key === 'ArrowRight') world.steer(2.06); if (e.key === ' ' || e.key === 'ArrowUp') { if (world.hop()) sound?.jump(); e.preventDefault(); } });
  addEventListener('pointerdown', () => { if (sound && !sound.on) { sound.on = true; sound.unlock(); sound.start(); } startMusic(); }, { capture: true });

  // ---- 3B
  function hardware() {
    const v = params.get('view'); if (v === '2d') return false; const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; if (v === '3d') return true;
    const x = c.getExtension('WEBGL_debug_renderer_info'), name = x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; c.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  }
  let lost = 0;
  async function open3d() {
    loading = true; gen++; busy = false; const old = world; world = null; render(); if (old) { old.dispose(); const c = $('stage').cloneNode(); $('stage').replaceWith(c); }
    await new Promise((r) => setTimeout(r, 60));
    try {
      const [{ createWorld }, { createSound }, { createMusic }] = await Promise.all([import('./world.js'), import('./assets/pip/sound.js'), import('./assets/pip/music.js')]);
      if (!sound) { sound = createSound(); makeMusic = createMusic; if (muted) sound.toggle(false); }
      world = await createWorld({ canvas: $('stage'), lite, reduced, onFrame: ({ run, step, slide, moving }) => { if (sound.on) sound.frame(run, step, slide); const n = performance.now(), dt = n - last; if (moving && last && dt < 500) { slow.n++; slow.t += dt; if (slow.n === 45) { if (!lite && !chosen && slow.t / 45 > 34) tooSlow = true; slow = { n: 0, t: 0 }; } } last = moving ? n : 0; if (busy === 'run' || flags.firstChild) drawFlags(); } });
      // Tabletin belleği azalınca ekran kartı bağlamı düşebilir: ölü sayfa kalmaz, sahne yeniden kurulur; üçüncüde düz görünüme geçilir.
      const canvas = $('stage'); canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (canvas !== $('stage') || loading) return; save(); if (++lost < 3) { open3d(); return; } const dead = world; world = null; busy = false; gen++; dead?.dispose(); document.documentElement.dataset.view = '2d'; refresh(); }, { once: true });
      document.documentElement.dataset.view = '3d'; window.__RENK__ = { world, get busy() { return busy; } }; loading = false; world.settle(K.S); refresh();
    } catch (e) { console.error(e); world = null; document.documentElement.dataset.view = '2d'; loading = false; refresh(); }
  }
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-02-14', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  const restore = (s) => {
    if (s && s.v === 7) { if (R.LEVELS[s.li] && Array.isArray(s.tasks) && s.tasks[s.ti]?.kind && typeof s.step === 'string') api.restore(R.adopt(s)); return; }
    const u = R.upgrade(s, 1 + Math.floor(Math.random() * 1e6)); if (u) { api.restore(u); save(); }
  };
  const jump = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li && legal().has('level-' + i)) api.step('level-' + i); };
  bridge.on('init', (p) => { hush(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); jump(p.startLevelId); });
  bridge.on('start', (p) => jump(p.levelId));
  bridge.on('set_muted', (p) => hush(p.muted));
  bridge.on('pause', () => { if (world) world.paused = true; if (sound?.on) sound.pause(); music?.pause(); window.speechSynthesis?.cancel(); save(); });
  bridge.on('resume', () => { if (world) world.paused = false; if (sound?.on) { sound.unlock(); sound.start(); } });
  addEventListener('pagehide', save);
  addEventListener('resize', () => { world?.resize(); refresh(); });
  window.__GA__ = api; setMute(false); setMusic(false);
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  const canDraw = hardware(); loading = canDraw; render(); document.documentElement.dataset.view = '2d';
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  for (const e of K.S.events) bridge.emit(e.type, e.payload);
  if (canDraw) open3d();
})();
