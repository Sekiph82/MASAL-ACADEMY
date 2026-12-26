// Devre Mühendisi — görünüm. Kurallar rules.js'te; burada yalnız sahne, tezgâh, dokunma, ses, kayıt ve MASAL köprüsü.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R);
  const $ = (id) => document.getElementById(id);
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const params = new URLSearchParams(location.search);
  const SAVE = 'masal.G06-02-21.kayit', PREF = 'masal.G06-02-21.ayar';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  let muted = !!read(PREF)?.muted, seen = null;

  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === null || v === false || v === undefined) continue;
      if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat().filter((x) => x !== null && x !== false && x !== undefined));
    return e;
  };
  const act = (id, cls, attrs, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id, ...attrs }, ...kids);
  const wireName = (id) => { const { m, t: th } = R.spool(id); return `${t('m.' + m)}, ${t('t.' + th)}`; };

  // ---------------------------------------------------------------- ses (kısa bip sesleri; müzik yok)
  let audio = null;
  function tone(freqs, dur = 0.12, type = 'sine') {
    if (muted) return;
    try {
      audio = audio || new AudioContext();
      freqs.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * dur;
        o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.09, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
        o.connect(g).connect(audio.destination); o.start(at); o.stop(at + dur);
      });
    } catch { /* ses yoksa oyun sürer */ }
  }
  function speak(text) {
    if (muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; speechSynthesis.speak(u);
  }
  function syncMute() {
    const b = $('mute'); b.setAttribute('aria-pressed', String(muted)); b.textContent = t(muted ? 'ui.unmute' : 'ui.mute');
  }

  // ---------------------------------------------------------------- lamba ve sahne
  function lamp(b, on, cls = '', label = '') {
    const glow = on ? b : 0;
    const hue = 18 + 34 * b, light = 36 + 58 * b;
    return h('figure', { class: `lamp ${cls} ${on ? 'on' : ''}`, style: `--b:${glow.toFixed(3)};--hot:hsl(${hue} 100% ${light}%)`, 'data-bright': on ? b.toFixed(3) : '0' },
      h('i', { class: 'halo', 'data-ga-world-surface': true }), h('i', { class: 'cap' }), h('i', { class: 'glass' }, h('i', { class: 'coil' })),
      label ? h('figcaption', {}, label) : null);
  }
  const SPRITE = { // cast.webp 4×3: [sütun, satır]
    babySleep: [0, 0], babyCry: [1, 0], cat: [2, 0], catGlasses: [3, 0], catPeer: [0, 1], catCheer: [1, 1], puppHappy: [2, 1], puppPuzzled: [3, 1],
    bakerHappy: [0, 2], bakerDazzled: [1, 2], fisherThumb: [2, 2], fisherShrug: [3, 2],
  };
  const CAST = { // görev → [bekleyen, doğru, yanlış]
    T1: ['babyCry', 'babySleep', 'babyCry'], T2: ['puppPuzzled', 'puppHappy', 'puppPuzzled'], T3: ['catPeer', 'catCheer', 'catGlasses'],
    T4: ['bakerDazzled', 'bakerHappy', 'bakerDazzled'], T5: ['fisherShrug', 'fisherThumb', 'fisherShrug'], T6: ['puppPuzzled', 'puppHappy', 'puppPuzzled'], T7: ['cat', 'catCheer', 'catGlasses'],
  };
  const sprite = (name, cls) => { const [x, y] = SPRITE[name]; return h('i', { class: `sprite ${cls}`, 'data-sprite': name, style: `background-position:${x * 100 / 3}% ${y * 50}%`, 'aria-hidden': 'true' }); };

  const copyKey = (q, part) => (q.goal && (q.id === 'T2' || q.id === 'T4' || q.id === 'T6') ? `${q.id}.${part}.${q.goal}` : `${q.id}.${part}`);
  function feedbackText(q, res, cfg) {
    if (res.ok) return t(q.id === 'T2' || q.id === 'T6' ? `${q.id}.ok.${q.goal}` : `${q.id}.ok`, q.id === 'T4' ? { wire: wireName(cfg.spool).toLocaleLowerCase('tr') } : {});
    if (res.err === 'E_UNCHANGED') return t(`${q.id}.E_UNCHANGED`);
    let key = `${q.id}.${res.err}`;
    if (q.id === 'T2' || q.id === 'T6') key += '.' + q.goal;
    if (['E_KIND', 'E_COMP', 'E_RHEO'].includes(res.err)) key += '.' + res.dir;
    return t(key);
  }

  // Lamba yalnız şalter kapalıyken yanar. Devreye dokunulmamışsa şalter kapalıdır (sorun görünür);
  // tel değiştirilirken açılır. İlk işte kıskaç çalışan devrede kaydırılır: ışık anında değişir.
  function sceneLight(S, q) {
    if (S.step !== 'build') {
      if (q.kind === 'end') return { on: true, b: S.res.to, from: S.res.from };
      return { on: true, b: S.res.b };
    }
    if (q.kind === 'len') return { on: true, b: R.judge(S).b };
    if (S.cfg.dirty || q.kind === 'fair' || q.kind === 'end') return { on: false, b: 0 };
    return { on: true, b: R.judge(S).b };
  }
  const darkness = (b) => (0.84 * (1 - b)).toFixed(3);

  function drawScene(S, q) {
    const L = sceneLight(S, q), res = S.step === 'result' ? S.res : null;
    const box = h('div', { class: `room s-${q.scene} ${res ? (res.ok ? 'good' : 'bad') : ''}`, 'data-ga-world-surface': true });
    box.style.setProperty('--dark', L.on ? darkness(L.b) : '0.780');
    box.style.setProperty('--v', (L.on ? L.b : 0).toFixed(3));
    if (L.from !== undefined) { box.classList.add('sweep'); box.style.setProperty('--dark-from', darkness(L.from)); }
    box.append(h('i', { class: 'shade', 'data-ga-world-surface': true }));
    if (q.kind === 'fair') {
      const row = h('div', { class: 'trio' });
      for (let i = 0; i < 3; i++) {
        const id = S.cfg.slots[i];
        row.append(lamp(res ? res.lamps[i] : 0, !!res, 'small', id ? wireName(id) : t('ui.bench', { n: i + 1 })));
      }
      box.append(row);
    } else {
      const label = res && hasBefore(q) ? t('ui.now') : (q.kind === 'spool' && q.ref) || q.id === 'T7' ? t('ui.new') : '';
      const main = lamp(L.b, L.on, 'main', label);
      if (L.from !== undefined) main.style.setProperty('--b-from', Math.max(0.03, L.from).toFixed(3));
      box.append(main);
    }
    if (q.kind === 'spool') {
      if (q.ref) {
        const { m, t: th } = R.spool(q.ref.wire);
        box.append(h('div', { class: 'sample' }, lamp(R.bright(R.resistance(m, th, q.ref.len)), true, 'small'), sampleWire(q.ref.wire, q.ref.len, t('ui.old', { wire: wireName(q.ref.wire), n: q.ref.len }))));
      } else {
        const { m, t: th } = R.spool(q.want);
        box.append(glimpse(q, R.bright(R.resistance(m, th, q.len)), t('ui.want'), 'sample want'));
      }
    }
    if (q.kind === 'rheo') {
      const { m, t: th } = R.spool(q.wire);
      box.append(h('div', { class: 'sample' }, lamp(R.bright(R.resistance(m, th, q.ref)), true, 'small'), sampleWire(q.wire, q.ref, t('ui.sampleWire', { wire: wireName(q.wire), n: q.ref }))));
    }
    if (q.kind === 'end') {
      const { m, t: th } = R.spool(q.wire), want = R.wantCoil(q).map((n) => R.bright(R.resistance(m, th, n)));
      box.append(h('div', { class: 'sample pair' }, glimpse(q, want[0], t('ui.atStart'), 'want'), glimpse(q, want[1], t('ui.atEnd'), 'want')));
    }
    // Yazı "parladı / loşlaştı" derken önceki hal yanında durur.
    if (res && hasBefore(q)) box.append(glimpse(q, q.kind === 'end' ? res.from : res.was, t('ui.before'), 'before'));
    const [wait, good, bad] = CAST[q.id];
    box.append(sprite(res ? (res.ok ? good : bad) : (q.id === 'T4' && q.goal === 'min' ? 'bakerHappy' : wait), 'who'));
    $('scene').replaceChildren(box);
  }
  const hasBefore = (q) => q.kind === 'len' || q.kind === 'end' || (q.kind === 'spool' && !q.ref);
  // Aynı odanın verilen ışıktaki küçük görüntüsü.
  const glimpse = (q, b, text, cls) => h('figure', { class: `glimpse ${cls}` },
    h('div', { class: `view s-${q.scene}`, style: `--v:${b.toFixed(3)}` }, h('i', { class: 'shade', style: `opacity:${darkness(b)}` }), lamp(b, true, 'mini')),
    h('figcaption', {}, text));
  // Örnek telin boyu aralıklar sayılarak okunur.
  const sampleWire = (id, n, text) => h('div', { class: 'swire' },
    h('div', { class: `marks w-${R.spool(id).m} th-${R.spool(id).t}` }, Array.from({ length: n }, (_, i) => h('i', {}, String(i + 1)))),
    h('small', {}, text));

  // ---------------------------------------------------------------- tezgâh
  const reel = (id) => { const { m, t: th } = R.spool(id); return h('i', { class: `reel w-${m} th-${th}`, 'aria-hidden': 'true' }, h('b', {})); };
  const pct = (n) => `${(n / R.COIL) * 100}%`;

  function wireBoard(S, q) {
    const id = q.kind === 'len' ? q.wire : S.cfg.spool, { m, t: th } = R.spool(id), len = q.kind === 'len' ? S.cfg.len : q.len;
    const movable = q.kind === 'len' && S.step === 'build';
    const closed = sceneLight(S, q).on;
    const clip = h('i', { class: `clip right ${movable ? 'movable' : ''}`, style: `left:${pct(len)}`, 'aria-hidden': 'true' });
    const track = h('div', { class: 'track' },
      h('i', { class: `wire w-${m} th-${th}` }),
      h('i', { class: `wire live w-${m} th-${th} ${closed ? 'flow' : ''}`, style: `width:${pct(len)}` }),
      h('i', { class: 'clip left', style: 'left:0' }), clip,
      h('div', { class: 'ruler' }, Array.from({ length: R.COIL + 1 }, (_, n) => h('span', { style: `left:${pct(n)}` }, String(n)))));
    if (movable) drag(track, clip, 1, (n) => { if (n !== S.cfg.len) K.api.step('len-' + n); }, wires);
    const board = h('div', { class: 'board' }, h('p', { class: 'tag' }, `${wireName(id)} · ${q.kind === 'len' ? t('ui.ruler') : t('ui.fixed', { n: q.len })}`), track);
    // İlk işte tek yönlendirme satırı: ne yapılacağı, sonra neyin olduğu ve sıradaki hareket.
    if (movable && S.ti === 0) board.append(S.cfg.dirty
      ? h('p', { class: 'how', 'data-ga-confirmed': `len-${len}` }, t('ui.moved', { n: len }))
      : h('p', { class: 'how', 'data-ga-prompt': 'len-5', 'data-ga-label-for': 'len-5' }, t('ui.drag')));
    if (movable) board.append(h('div', { class: 'pegs', style: `--n:${R.COIL}` }, Array.from({ length: R.COIL }, (_, i) =>
      act('len-' + (i + 1), `peg ${S.cfg.len === i + 1 ? 'sel' : ''}`, { style: `left:${pct(i + 1)}`, 'aria-label': `${t('ui.ruler')}: ${i + 1}` }, h('i', {})))));
    return board;
  }

  // Kıskaç ve sürgü parmakla sürüklenir; bırakınca en yakın aralığa oturur.
  function drag(track, handle, min, done, moved) {
    handle.addEventListener('pointerdown', (e) => {
      e.preventDefault(); handle.setPointerCapture?.(e.pointerId);
      const box = track.getBoundingClientRect();
      const at = (x) => Math.max(min, Math.min(R.COIL, Math.round(((x - box.left) / box.width) * R.COIL)));
      const move = (ev) => { handle.style.left = pct(at(ev.clientX)); handle.classList.add('held'); moved?.(); };
      const up = (ev) => { handle.removeEventListener('pointermove', move); handle.removeEventListener('pointerup', up); handle.removeEventListener('pointercancel', up); handle.classList.remove('held'); if (ev.type === 'pointerup') done(at(ev.clientX)); };
      handle.addEventListener('pointermove', move); handle.addEventListener('pointerup', up); handle.addEventListener('pointercancel', up);
    });
  }

  function spoolRack(S, q) {
    return h('div', { class: 'rack', 'aria-label': t('ui.rack') }, q.rack.map((id, i) => {
      const on = S.cfg.spool === id;
      return S.step === 'build'
        ? act('spool-' + i, `spool ${on ? 'sel' : ''}`, { 'aria-pressed': String(on) }, reel(id), h('span', {}, wireName(id)), on ? h('small', {}, t('ui.on')) : null)
        : h('div', { class: `spool ${on ? 'sel' : 'off'}` }, reel(id), h('span', {}, wireName(id)));
    }));
  }

  function fairBoard(S, q) {
    const slots = h('div', { class: 'slots' }, [0, 1, 2].map((i) => {
      const id = S.cfg.slots[i];
      const inside = [h('b', {}, t('ui.bench', { n: i + 1 })), id ? reel(id) : null, h('span', {}, id ? `${wireName(id)} · ${q.len} birim` : t('ui.empty.slot'))];
      return id && S.step === 'build' ? act('take-' + i, 'slot full', {}, ...inside) : h('div', { class: `slot ${id ? 'full' : ''}` }, ...inside);
    }));
    const rack = h('div', { class: 'rack six', 'aria-label': t('ui.rack') }, q.rack.map((id, i) => {
      const used = S.cfg.slots.includes(id);
      return S.step === 'build' && !used && S.cfg.slots.length < 3
        ? act('put-' + i, 'spool', {}, reel(id), h('span', {}, wireName(id)))
        : h('div', { class: 'spool off' }, reel(id), h('span', {}, wireName(id)));
    }));
    return h('div', { class: 'fair' }, slots, rack);
  }

  function rheostat(S, q) {
    const build = S.step === 'build', end = S.cfg.end, kindEnd = q.kind === 'end';
    const p0 = S.cfg.pos, p1 = kindEnd && p0 !== null ? R.farEnd(q, p0) : p0;
    const pos = kindEnd && !build ? p1 : p0;
    const knob = pos === null ? null : h('i', { class: `knob ${build && !kindEnd ? 'movable' : ''} ${!build && kindEnd ? 'run' : ''}`, style: `left:${pct(pos)};--from:${pct(p0)};--to:${pct(p1)}`, 'aria-hidden': 'true' }, h('em', {}, t('ui.slider')));
    // Devreye giren sargı şalter kapalıyken boyanır: takılı uçtan sürgüye kadar; gerisi ölü kalır.
    const closed = sceneLight(S, q).on;
    const coil = (p) => R.coilLength(end, p);
    const used = closed && end ? h('i', { class: `used ${kindEnd ? 'run' : ''} ${end}`, style: `--from:${pct(coil(p0))};--to:${pct(coil(p1))};width:${pct(coil(pos))}` }) : null;
    const track = h('div', { class: 'track coiltrack' }, h('i', { class: 'rod' }), h('i', { class: 'turns' }), used, knob);
    if (build && !kindEnd) drag(track, knob, 0, (n) => { if (n !== S.cfg.pos) K.api.step('pos-' + n); }, wires);
    const term = (e) => {
      const inside = [h('b', {}, t('ui.term.' + e)), h('small', {}, end === e ? t('ui.clip') : '')];
      return build && kindEnd ? act('end-' + e, `term ${e} ${end === e ? 'sel' : ''}`, { 'aria-pressed': String(end === e) }, ...inside) : h('div', { class: `term ${e} ${end === e ? 'sel' : ''}` }, ...inside);
    };
    const mid = h('div', { class: 'coilbox' }, track);
    const peg = (n) => act('pos-' + n, `peg ${S.cfg.pos === n ? 'sel' : ''}`, { style: `left:${pct(n)}`, 'aria-label': `${t('ui.slider')}: ${n}` }, h('i', {}));
    if (build) mid.append(h('div', { class: `pegs ${kindEnd ? 'starts' : ''}`, style: `--n:${R.COIL + 1}` }, (kindEnd ? R.startPegs(q) : Array.from({ length: R.COIL + 1 }, (_, n) => n)).map(peg)));
    if (kindEnd) mid.append(h('p', { class: 'arrow' }, t(q.slideRight ? 'ui.slideRight' : 'ui.slideLeft')));
    return h('div', { class: 'board' }, h('p', { class: 'tag' }, t('ui.rheostat')), h('div', { class: 'rheo' }, term('a'), mid, term('b')));
  }

  function lever(S) {
    const sw = () => h('i', { class: 'sw', 'aria-hidden': 'true' });
    if (S.step === 'result') {
      return S.res.ok ? act('next', 'go next', {}, sw(), t(S.ti + 1 < S.tasks.length ? 'ui.next' : 'ui.finish')) : act('fix', 'go fix', {}, sw(), t('ui.fix'));
    }
    const q = R.task(S), ready = R.ready(S);
    return ready ? act('switch', 'go lever', { 'data-ga-prompt': S.ti === 0 ? 'switch' : null }, sw(), t(q.kind === 'len' ? 'ui.keep' : 'ui.switch')) : h('button', { type: 'button', class: 'go lever', disabled: true }, sw(), t('ui.wait.' + q.kind));
  }
  const battery = () => h('div', { class: 'battery', 'aria-hidden': 'true' }, h('b', {}, '+'), h('i', {}), h('b', {}, '−'));

  // ---------------------------------------------------------------- kablolar
  // Ekrandaki parçaların yerinden tek halka çizilir: pil → devredeki tel → şalter → lamba → pil. Adil yarışta üç ayrı halka.
  const NS = 'http://www.w3.org/2000/svg';
  function wires() {
    const svg = $('wires'), S = K.S;
    svg.replaceChildren();
    if (!S || S.step === 'done') return;
    const q = R.task(S), origin = $('world').getBoundingClientRect(), on = sceneLight(S, q).on;
    const at = (sel, root = document) => { const e = typeof sel === 'string' ? root.querySelector(sel) : sel; if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left - origin.left, r: r.right - origin.left, t: r.top - origin.top, b: r.bottom - origin.top, x: r.left - origin.left + r.width / 2, y: r.top - origin.top + r.height / 2 }; };
    const add = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (text) e.textContent = text; svg.append(e); return e; };
    // Akım yalnız kapalı halkada çizilir; her parça kendi halkasının numarasını taşır (qa/circuit.mjs bunu denetler).
    const cable = (pts, live, loop = 0) => {
      const d = 'M' + pts.map((p) => p.map((n) => n.toFixed(1)).join(' ')).join(' L');
      add('path', { d, class: 'cable' });
      if (live) add('path', { d, class: 'current', 'data-loop': loop });
    };
    const knife = (a, b, y, closed, loop = 0) => {
      const w = b - a, tip = closed ? [b, y] : [a + w * 0.82, y - w * 0.55];
      add('path', { d: `M${a} ${y} L${tip[0]} ${tip[1]}`, class: 'knife', 'data-loop': loop, 'data-closed': closed });
      for (const x of [a, b]) add('circle', { cx: x, cy: y, r: 5, class: 'post' });
    };
    if (q.kind === 'fair') {
      const lamps = document.querySelectorAll('.trio .lamp'), slots = document.querySelectorAll('.slots > *');
      lamps.forEach((l, i) => {
        const g = at('.glass', l), s = at(slots[i]);
        if (!g || !s) return;
        const full = !!S.cfg.slots[i], live = on && full, x0 = s.l + 22, x1 = s.r - 22, yl = g.y + 4, ym = (s.t + g.b) / 2 + 14;
        // Sol kolda pil (artı üstte, eksi altta), sağ kolda şalter.
        cable([[g.l, yl], [x0, yl], [x0, ym - 24]], live, i);
        cable([[x0, ym + 24], [x0, s.t]], live, i);
        cable([[g.r, yl], [x1, yl], [x1, ym - 16]], live, i);
        cable([[x1, ym + 16], [x1, s.t]], live, i);
        add('rect', { x: x0 - 11, y: ym - 24, width: 22, height: 24, rx: 3, class: 'cell-plus' });
        add('rect', { x: x0 - 11, y: ym, width: 22, height: 24, rx: 3, class: 'cell-minus' });
        add('text', { x: x0, y: ym - 12, class: 'sign plus' }, '+');
        add('text', { x: x0, y: ym + 12, class: 'sign minus' }, '−');
        const tip = live ? [x1, ym - 16] : [x1 + 20, ym - 9];
        add('path', { d: `M${x1} ${ym + 16} L${tip[0]} ${tip[1]}`, class: 'knife', 'data-loop': i, 'data-closed': live });
        for (const y of [ym - 16, ym + 16]) add('circle', { cx: x1, cy: y, r: 5, class: 'post' });
      });
      // Üç şalteri birlikte indiren büyük kol.
      const big = at('.go .sw');
      if (big) knife(big.l + 8, big.r - 8, big.y + 6, on, 'all');
      return;
    }
    const g = at('.lamp.main .glass'), bat = at('.battery'), sw = at('.go .sw'), bench = at('#bench');
    if (!g || !bat || !sw) return;
    const sy = sw.y + 6, a = sw.l + 8, b = sw.r - 8, cap = at('.lamp.main .cap');
    // Odadaki kablolar tavandan ve duvar kenarından gider: beşiğin, oyuncuların ve örneklerin üstünden geçmez.
    const top = 4, wallL = 6, wallR = bench.r - 6;
    cable([[cap.l + 4, cap.t + 6], [cap.l + 4, top], [wallL, top], [wallL, bat.t - 10], [bat.x, bat.t - 10], [bat.x, bat.t]], on);
    cable([[b, sy], [wallR, sy], [wallR, top], [cap.r - 4, top], [cap.r - 4, cap.t + 6]], on);
    knife(a, b, sy, on);
    if (q.kind === 'end' || q.kind === 'rheo') {
      const end = S.cfg.end, ta = at('.term.a'), tb = at('.term.b'), track = at('.coiltrack'), rodY = track.t + 20, gate = a - 14;
      if (end === 'a') cable([[bat.r, bat.b - 12], [bat.r + 8, bat.b - 12], [bat.r + 8, ta.y], [ta.l, ta.y]], on);
      else if (end === 'b') cable([[bat.x, bat.b], [bat.x, bench.b - 7], [tb.x, bench.b - 7], [tb.x, tb.b]], on);
      else cable([[bat.x, bat.b], [bat.x, bat.b + 18]], false);
      // Akım sürgüden çubuğa, çubuktan şaltere gider. Sürgünün yeri gidiş sonundaki yeridir.
      const k = $('bench').querySelector('.knob'), knob = k && { x: track.l + (track.r - track.l) * parseFloat(k.style.left) / 100 };
      cable([[knob ? knob.x : track.r, rodY], [track.r + 6, rodY], [Math.max(track.r + 6, tb.l - 4), track.t - 2], [gate, track.t - 2], [gate, sy], [a, sy]], on && !!knob);
      return;
    }
    const left = at('.clip.left'), right = at('.clip.right'), over = right.t - 5;
    cable([[bat.r, bat.b - 12], [bat.r + 14, bat.b - 12], [bat.r + 14, left.y], [left.l, left.y]], on);
    cable([[right.x, right.t], [right.x, over], [a - 14, over], [a - 14, sy], [a, sy]], on);
  }
  addEventListener('resize', () => requestAnimationFrame(wires));
  document.fonts.ready.then(() => wires());

  function notebook(S) {
    const items = S.notes.slice().reverse().map((n) => {
      const q = S.tasks.find((x) => x.id === n.id);
      if (n.slots) {
        return h('li', { class: 'data' }, h('span', {}, t('T3.note')), h('div', {}, n.slots
          .map((id) => ({ id, b: R.bright(R.resistance(R.spool(id).m, R.spool(id).t, q.len)) }))
          .map(({ id, b }) => h('figure', {}, lamp(b, true, 'mini'), h('figcaption', {}, t('m.' + R.spool(id).m))))));
      }
      return h('li', {}, t(q.id === 'T2' ? `T2.note.${q.goal}` : `${q.id}.note`));
    });
    // Vardiya bitince defterin yerini özet kartı alır.
    if (S.step === 'done') { $('notebook').replaceChildren(); return; }
    $('notebook').replaceChildren(h('h2', {}, t('ui.notebook')), items.length ? h('ul', {}, items) : h('div', { class: 'none' }, h('p', {}, t('ui.empty')), h('p', { class: 'safety' }, t('ui.safety'))));
  }

  // ---------------------------------------------------------------- çizim
  function render() {
    const S = K.S; if (!S) return;
    const q = R.task(S), res = S.step === 'result' ? S.res : null;
    document.body.dataset.task = q.id; document.body.dataset.step = S.step;
    $('level').textContent = `${t('ui.task', { n: Math.min(S.ti + 1, S.tasks.length), total: S.tasks.length })} · ${t(copyKey(q, 'name'))}`;
    $('progress').replaceChildren(...S.tasks.map((_, i) => h('li', { class: i < S.records.length ? (S.records[i].clean ? 'clean' : 'done') : i === S.ti ? 'now' : '' })));
    $('progress').setAttribute('aria-label', t('ui.task', { n: S.records.length, total: S.tasks.length }));
    $('goal').textContent = t(copyKey(q, 'goal'));
    const fb = $('feedback');
    const msg = res ? feedbackText(q, res, S.cfg) : S.hint ? t(`${q.id}.hint`) : '';
    fb.textContent = msg; fb.className = res ? (res.ok ? 'good' : 'bad') : 'tip'; fb.hidden = !msg;
    if (res) fb.setAttribute('data-ga-confirmed', 'switch'); else fb.removeAttribute('data-ga-confirmed');
    $('hint').hidden = S.step !== 'build' || !!S.hint;
    drawScene(S, q);
    const panel = q.kind === 'fair' ? fairBoard(S, q) : q.kind === 'end' || q.kind === 'rheo' ? rheostat(S, q)
      : q.kind === 'spool' ? h('div', { class: 'two' }, wireBoard(S, q), spoolRack(S, q)) : wireBoard(S, q);
    $('bench').replaceChildren(...(S.step === 'done' ? [] : [q.kind === 'fair' ? null : battery(), panel, lever(S)].filter(Boolean)));
    notebook(S);
    wires();
    const end = $('end');
    end.hidden = S.step !== 'done';
    if (S.step === 'done') {
      const name = (id) => t(copyKey(S.tasks.find((x) => x.id === id), 'name'));
      const rows = [['len', ['T1']], ['thick', ['T2', 'T5']], ['kind', ['T3', 'T4']], ['rheo', ['T6', 'T7']]].map(([key, ids]) => {
        const again = S.records.filter((r) => ids.includes(r.id) && !r.clean).map((r) => name(r.id));
        return h('li', { class: again.length ? 'again' : 'self' }, h('span', {}, t('ui.learn.' + key)), h('em', {}, again.length ? t('ui.retry', { jobs: again.join(', ') }) : t('ui.self')));
      });
      end.replaceChildren(h('div', { class: 'card' }, h('div', { class: 'head' }, sprite('catCheer', 'big'), h('h2', {}, t('ui.done'))),
        h('h3', {}, S.records.every((r) => r.clean) ? t('ui.allClean') : t('ui.learned')), h('ul', {}, rows),
        h('p', { class: 'safety' }, t('ui.safety')), h('p', { class: 'credit' }, t('ui.credit')),
        h('button', { type: 'button', class: 'go', 'data-ga-restart': true }, t('ui.again'))));
    }
  }

  // Sürüklemeden hemen sonraki dokunuşu tarayıcı kaydırma sanıp yutmasın; yalnız defter listesi kayar.
  document.addEventListener('touchmove', (e) => { if (e.cancelable && !e.target.closest?.('#notebook ul, #end')) e.preventDefault(); }, { passive: false, capture: true });

  // ---------------------------------------------------------------- köprü ve kayıt
  const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
  const keep = !bridge.embedded && !params.has('seed');
  const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
  const usable = (s) => !!s && s.v === 1 && Array.isArray(s.tasks) && !!s.tasks[s.ti] && !!s.cfg;
  const load = (snap) => { if (usable(snap)) { try { K.api.restore(snap); } catch { /* bozuk kayıt: baştan */ } } };
  bridge.on('init', (p) => { muted = !!p.muted; syncMute(); load(p.savedSnapshot); });
  bridge.on('set_muted', (p) => { muted = !!p.muted; if (muted) window.speechSynthesis?.cancel(); syncMute(); });
  bridge.on('pause', () => { window.speechSynthesis?.cancel(); store(); });

  function onStep(a) {
    const S = K.S;
    if (a.id === 'listen') { speak(`${$('goal').textContent} ${$('feedback').textContent}`); return; }
    if (a.id === 'switch') { S.res.ok ? tone([523, 659, 784], 0.13) : tone([220, 165], 0.2, 'triangle'); }
    else if (a.id !== 'hint') tone([420], 0.06, 'triangle');
    relay(S.events); store();
  }
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-ga-restart]')) { K.api.reset(K.S.seed + 1); relay(K.S.events); store(); return; }
    const b = e.target.closest('[data-ga-action]');
    if (b && !b.disabled) K.api.step(b.dataset.gaAction);
  });
  $('mute').addEventListener('click', () => { muted = !muted; write(PREF, { muted }); if (muted) window.speechSynthesis?.cancel(); syncMute(); });

  let queued = false;
  K.on((ev, action) => {
    if (ev === 'step') onStep(action);
    if (!queued) { queued = true; queueMicrotask(() => { queued = false; render(); }); }
  });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-21', routes: [{ seed, actions: R.solve(H.S) }] }; };
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  if (keep) load(read(SAVE));
  syncMute(); render();
  window.__GA__ = K.api;
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  relay(K.S.events);
})();
