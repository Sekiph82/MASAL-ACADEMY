// Renk Laboratuvarı arayüzü. Kural rules.js'te; 3B dünya world.js'te; ışın çizimi draw.js'te.
(async () => {
  'use strict';
  const t = await window.GAI18n, R = window.GAME_RULES, D = window.RENK_DRAW, K = window.GAKernel(R), api = K.api, bridge = window.MasalBridge;
  const params = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), KEY = 'renk-laboratuvari-v1', LITE = 'renk-laboratuvari-hafif';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let world = null, loading = false, sound = null, busy = false, gen = 0, muted = false, mapOpen = false, queued = false, saveTimer = 0, seeds = 0, lite = false, slow = { n: 0, t: 0 }, last = 0;
  try { lite = localStorage.getItem(LITE) === '1'; } catch { /* depolama kapalı olabilir */ }
  if (params.get('q')) lite = params.get('q') === 'lite';
  const el = (p, tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; p.append(e); return e; };
  const btn = (p, id, text, cls) => { const b = el(p, 'button', cls, text); b.type = 'button'; if (id) b.dataset.gaAction = id; else b.setAttribute('aria-disabled', 'true'); return b; };
  const legal = () => new Set(api.legalActions().map((a) => a.id));
  const lc = (c) => t('color.' + c), uc = (c) => { const s = lc(c); return s[0].toLocaleUpperCase('tr') + s.slice(1); };

  // ---- metinler
  function words(r, task) { const c = {}; for (const k of ['lamp', 'surface', 'got', 'target', 'bad', 'good']) { const v = r?.[k] || task[k]; if (v) { c[k] = lc(v); c[k[0].toUpperCase() + k.slice(1)] = uc(v); } } return c; }
  function why(S) {
    const r = S.result, k = S.tasks[S.ti], w = words(r, k);
    if (r.ok) return t({ path: r.lamp === 'beyaz' ? 'ok.path.white' : 'ok.path', lamp: r.lamp === 'beyaz' ? 'ok.lamp.white' : 'ok.lamp', rays: 'ok.rays.' + r.target, prism: 'ok.prism', planks: 'ok.planks', ice: k.lamp === 'beyaz' ? 'ok.ice' : 'ok.ice.color', cape: 'ok.cape', sign: 'ok.sign' }[k.kind], w);
    if (k.kind === 'cape') return t('why.cape', w);
    if (k.kind === 'ice') return t(k.lamp === 'beyaz' ? (r.surface === 'beyaz' ? 'why.ice.white' : 'why.ice.some') : 'why.ice.color', w);
    if (k.kind === 'planks') return t(r.missing ? 'why.band.missing' : 'why.band.extra', w);
    if (k.kind === 'rays') return t('why.rays', w) + ' ' + t('need.' + r.target);
    if (k.kind === 'sign') return t(r.lamp === k.good ? 'why.sign.good' : 'why.sign.none', w);
    return t({ E_KEEPS_COLOR: 'why.keeps', E_BLACK: 'why.black', E_ONE_LAMP: 'why.one', E_PRISM_ADDS: 'why.prism' }[r.code], w);
  }
  const card = (surface, lamp) => D.rays(surface, lamp, t(R.seen(surface, lamp) ? 'card.back' : 'card.none', { Surface: uc(surface), lamp: lc(lamp) }));
  const INTRO = { white: [['kirmizi', 'beyaz'], ['siyah', 'beyaz']], red: [['kirmizi', 'kirmizi'], ['yesil', 'kirmizi'], ['beyaz', 'kirmizi']], rays: [['beyaz', 'beyaz'], ['yesil', 'beyaz']], prism: [null], ice: [['siyah', 'beyaz'], null] };
  function goal(S) {
    const k = S.tasks[S.ti], w = words(null, k);
    if (S.step === 'report') return t('goal.report');
    return t('goal.' + (k.kind === 'path' && k.lamp === 'beyaz' ? 'path.white' : k.kind === 'ice' && k.lamp !== 'beyaz' ? 'ice.color' : k.kind), w);
  }
  function hint(k) {
    const w = words(null, k), n = k.hinted; if (!n) return '';
    const base = k.kind === 'path' && k.lamp === 'beyaz' ? 'path.white' : k.kind === 'lamp' && new Set(k.stones.filter((c) => c !== 'beyaz')).size > 1 ? 'lamp.mix' : k.kind;
    return t(`hint.${base}.${Math.min(n, 3)}`, { ...w, need: t('need.' + (k.target || 'mavi')) });
  }

  // ---- görünüm
  function spotsOf(S) {
    if (world) { $('plain').hidden = true; return world.rects(); }
    const night = S.step === 'missed' || S.step === 'crossed' ? S.result?.lamp : null, p = D.plain(S, innerWidth, innerHeight, S.tasks[S.ti].kind === 'rays' ? null : S.tasks[S.ti].kind === 'planks' && S.result?.ok ? 'beyaz' : night);
    $('plain').hidden = false; $('plain').innerHTML = p.svg; return p.spots;
  }
  function drawHot(S, L) {
    const hot = $('hot'); hot.replaceChildren(); if (S.step === 'report') { if (!world) spotsOf(S); return; } const spots = spotsOf(S), k = S.tasks[S.ti], after = S.step === 'crossed' || S.step === 'missed';
    if (S.step === 'intro' && k.kind !== 'path') return;
    for (const [id, r] of Object.entries(spots)) {
      const act = L.has(id), label = id.startsWith('name'); if (!label && !/^(stone|plank)/.test(id) && !(id.startsWith('cloth') && k.kind === 'ice')) continue;
      const c = r.c || (id.startsWith('stone') ? k.rows[+id.split('-')[1]][+id.split('-')[2]] : id.startsWith('cloth') ? id.slice(6) : null), name = id.startsWith('plank') ? t('band.' + R.BAND[+id.slice(6)]) : uc(c);
      const on = id.startsWith('stone') ? k.picks[+id.split('-')[1]] === +id.split('-')[2] : id.startsWith('plank') ? k.kind === 'planks' && k.on.includes(+id.slice(6)) : k.choice === c && id.startsWith('cloth');
      const b = act ? btn(hot, id, undefined, 'spot') : el(hot, 'span', 'spot still'); b.classList.add(id.split('-')[0]); if (on) b.classList.add('on'); if (act) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', name); }
      const h = act ? Math.max(48, r.h) : r.h; Object.assign(b.style, { left: `${r.x - r.w / 2}px`, top: `${r.y - h / 2}px`, width: `${r.w}px`, height: `${h}px` });
      el(b, 'i', 'tag', name); if (after) b.classList.add('after');
    }

  }
  const lampIcon = (c) => `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M17 9q7-11 14 0" fill="none" stroke="#f0c56a" stroke-width="4"/><rect x="10" y="10" width="28" height="7" rx="3" fill="#d9a441"/><rect x="13" y="18" width="22" height="28" rx="9" fill="${D.paintOf(c)}"/><rect x="9" y="47" width="30" height="8" rx="3" fill="#d9a441"/></svg>`;
  const clothIcon = (c) => `<svg viewBox="0 0 48 60" aria-hidden="true"><path d="M24 6q17 6 19 46-9-5-19 0-10-5-19 0Q7 12 24 6z" fill="${D.paintOf(c)}" stroke="#fff9" stroke-width="2"/></svg>`;
  function drawDock(S, L) {
    const d = $('dock'), k = S.tasks[S.ti]; d.replaceChildren(); d.hidden = S.step !== 'gate'; if (d.hidden) return;
    const h = hint(k); if (h) el(d, 'p', 'hint', h);
    const row = el(d, 'div', 'row');
    if (k.kind === 'rays') {
      const box = el(row, 'div', 'workshop'); D.RAY.forEach(([c, name], i) => { const line = el(box, 'div', 'ray'); line.style.setProperty('--c', c); el(line, 'b', '', t('ray.name', { Color: uc(name) })); for (const v of [1, 0]) { const b = btn(line, `ray-${i}-${v}`, t(v ? 'ray.back' : 'ray.in'), k.rays[i] === v ? 'on' : ''); b.setAttribute('aria-pressed', String(k.rays[i] === v)); } });
    } else if (k.kind !== 'path' && k.kind !== 'planks' && k.kind !== 'ice') {
      const ty = R.optType(k), box = el(row, 'div', 'choices'); for (const c of k.options) { const id = `${ty}-${c}`, b = btn(box, id, undefined, k.choice === c ? 'on' : ''); b.innerHTML = ty === 'lamp' ? lampIcon(c) : clothIcon(c); b.setAttribute('aria-pressed', String(k.choice === c)); el(b, 'span', '', uc(c)); }
    }
    const go = el(row, 'div', 'go'); if (L.has('hint')) btn(go, 'hint', t('ui.hint'), 'soft');
    const b = btn(go, L.has('submit') ? 'submit' : null, t(k.kind === 'rays' ? 'ui.place' : 'ui.light'), 'main'); if (!L.has('submit')) b.classList.add('wait');
  }
  function drawPanel(S) {
    const p = $('panel'), k = S.tasks[S.ti]; p.replaceChildren(); p.hidden = S.step === 'gate'; p.className = S.step; if (p.hidden) return;
    const pic = (html) => { if (html) { const f = el(p, 'figure'); f.innerHTML = html; } }, body = () => el(p, 'div', 'body');
    if (S.step === 'intro') { const c = INTRO[k.intro][S.intro]; pic(c && card(...c)); const b = body(); el(b, 'p', '', t(`intro.${k.intro}.${S.intro}`)); btn(b, 'next', t(S.intro + 1 < R.INTRO[k.intro] ? 'ui.next' : 'ui.try'), 'main').dataset.gaPrompt = 'next'; }
    if (S.step === 'missed' || S.step === 'crossed') {
      const r = S.result, lamp = k.kind === 'rays' ? 'beyaz' : r.lamp, surf = r.ok ? { path: r.lamp === 'beyaz' ? k.rows?.[0][k.picks[0]] : 'beyaz', lamp: 'beyaz', rays: k.target, ice: k.choice, cape: k.choice, sign: k.good }[k.kind] : k.kind === 'rays' ? r.got : k.kind === 'sign' ? k.bad : r.surface;
      pic(surf && lamp ? card(surf, lamp) : ''); const b = body(); el(b, 'h2', '', t(r.ok ? 'ok.title' : 'why.title')); el(b, 'p', '', why(S));
      btn(b, r.ok ? 'run' : 'retry', t(r.ok ? (S.ti + 1 < S.tasks.length ? 'ui.run' : 'ui.finish') : 'ui.retry'), 'main');
    }
    if (S.step === 'report') {
      const r = S.report, b = body(), L = legal(), strict = R.level(S).strict; el(b, 'h2', '', t(S.done ? 'report.end' : 'report.title'));
      el(b, 'p', '', strict ? t(S.mastered[R.level(S).id] ? 'report.master' : 'report.some', { first: r.first, total: r.total }) : t('report.taught.' + S.li));
      if (r.repair) el(b, 'p', 'note', t('report.repair.' + r.code)); const f = el(b, 'div', 'foot');
      if (S.done) { const x = el(f, 'button', 'main', t('ui.restart')); x.type = 'button'; x.id = 'restart'; }
      for (const [id, x] of [['repair', L.has('repair') && t('ui.repair', { name: t('level.' + R.LEVELS.findIndex((l) => l.id === r.repair)) })], ['again', t('ui.again')], ['onward', t('ui.onward')]]) if (L.has(id)) btn(f, id, x, id === 'onward' || (id === 'again' && !L.has('onward')) ? 'main' : 'soft');
    }
  }
  function render() {
    queued = false; const S = K.S, L = legal(); document.body.classList.toggle('busy', busy); document.body.classList.toggle('flat', !world); document.body.dataset.step = S.step; document.body.dataset.kind = S.tasks[S.ti].kind;
    $('phase').textContent = `${S.li + 1}. ${t('level.' + S.li)}`; $('goal').textContent = busy === 'run' ? t('goal.run') : goal(S);
    $('seeds').textContent = world ? `✦ ${seeds}` : ''; $('seeds').setAttribute('aria-label', t('ui.seeds', { n: seeds }));
    // Dünya hazırlanırken anlatım okunur; geçide gelinirse sade görünümle başlanır.
    $('load').hidden = !loading || S.step !== 'intro';
    $('dock').hidden = $('panel').hidden = true; $('hot').replaceChildren();
    $('plain').hidden = !!world; if (!busy) { drawHot(S, L); drawDock(S, L); drawPanel(S); }
    $('feedback').textContent = S.result ? why(S) : S.step === 'gate' ? hint(S.tasks[S.ti]) : '';
    const n = $('levels'); n.hidden = !mapOpen; n.replaceChildren(); $('map').setAttribute('aria-expanded', String(mapOpen));
    if (mapOpen) { R.LEVELS.forEach((l, i) => { const on = L.has('level-' + i), b = btn(n, on ? 'level-' + i : null, `${i + 1}. ${t('level.' + i)}${S.mastered[l.id] ? ' ★' : S.completed[l.id] ? ' ✓' : ''}`, on || i === S.li ? '' : 'lock'); if (i === S.li) b.setAttribute('aria-current', 'true'); }); if (world || lite) { const q = el(n, 'button', 'soft', t(lite ? 'ui.full' : 'ui.lite')); q.type = 'button'; q.id = 'quality'; } }
  }
  const refresh = () => { if (!queued) { queued = true; queueMicrotask(render); } };
  // Hareket oynarken düğmeler gizlenir. Programla ilerletilirse sahne son duruma yerleşir.
  async function act(kind, job) { const me = ++gen; busy = kind; render(); await job(); if (me !== gen) return; busy = false; refresh(); }

  // ---- ses
  let ctx; const tone = (list) => { if (muted) return; try { ctx ||= new AudioContext(); const now = ctx.currentTime; list.forEach(([f, at, len, v]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, now + at); g.gain.exponentialRampToValueAtTime(v, now + at + .02); g.gain.exponentialRampToValueAtTime(.0001, now + at + len); o.connect(g).connect(ctx.destination); o.start(now + at); o.stop(now + at + len + .02); }); } catch { /* ses yoksa oyun sürer */ } };
  const chime = { tap: () => tone([[520, 0, .09, .07]]), ok: () => tone([[587, 0, .3, .1], [740, .1, .3, .1], [880, .2, .5, .1]]), no: () => tone([[330, 0, .25, .09], [262, .14, .4, .09]]) };
  function setMute(v) { muted = !!v; sound?.toggle(!muted); if (muted) window.speechSynthesis?.cancel(); const b = $('mute'); b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z${muted ? 'M17 9l5 6M22 9l-5 6' : 'M16.5 9q2.5 3 0 6M19.5 6.500q5 5.500 0 11'}"/></svg>`; b.setAttribute('aria-pressed', String(muted)); b.setAttribute('aria-label', t(muted ? 'ui.unmute' : 'ui.mute')); }
  const say = (text) => { $('tip').textContent = text; $('tip').hidden = false; clearTimeout(say.t); say.t = setTimeout(() => { $('tip').hidden = true; }, 6000); };
  function speak() { if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { say(t('ui.novoice')); return; } if (muted) { say(t('ui.muted')); return; } const text = [$('goal').textContent, $('panel').hidden ? '' : [...$('panel').querySelectorAll('h2,p')].map((x) => x.textContent).join(' '), $('dock').querySelector('.hint')?.textContent].filter(Boolean).join('. '), u = new SpeechSynthesisUtterance(text); u.lang = 'tr-TR'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); }

  // ---- adım
  const save = () => { bridge.emit('save', { snapshot: api.snapshot() }); if (!bridge.embedded && !params.has('seed')) try { localStorage.setItem(KEY, JSON.stringify(api.snapshot())); } catch { /* depolama kapalı olabilir */ } };
  K.on((type, a) => {
    const S = K.S;
    if (type !== 'step') { gen++; busy = false; world?.settle(S); refresh(); return; }
    for (const e of S.events) bridge.emit(e.type, e.payload); clearTimeout(saveTimer); saveTimer = setTimeout(save, 260);
    if (a.id === 'listen') return; // ses yalnız Dinle düğmesine dokununca çıkar
    if (/^(level|onward|again|repair)/.test(a.id)) mapOpen = false;
    const settled = S.step === 'missed' || S.step === 'crossed';
    if (!world || busy) { if (busy) { gen++; busy = false; world.settle(S); } if (a.id === 'submit') chime[S.result.ok ? 'ok' : 'no'](); else chime.tap(); refresh(); return; }
    if (a.id === 'submit' && settled) act('submit', () => world.reveal(S).then(() => chime[S.result?.ok ? 'ok' : 'no']()));
    else if (a.id === 'retry') act('back', () => world.back(S));
    else if ((a.id === 'run' && S.step !== 'report') || /^(level|onward|again|repair)/.test(a.id)) act('run', () => world.travel(S));
    else { chime.tap(); world.show(S); refresh(); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'mute') { setMute(!muted); return; }
    if (b.id === 'map') { mapOpen = !mapOpen; refresh(); return; }
    if (b.id === 'restart') { api.reset(1 + Math.floor(Math.random() * 1e6)); save(); return; }
    if (b.id === 'quality') { lite = !lite; mapOpen = false; try { localStorage.setItem(LITE, lite ? '1' : '0'); } catch { /* yok */ } open3d(); return; }
    if (b.dataset.gaAction) api.step(b.dataset.gaAction);
    if (b.id === 'listen') speak();
  });
  // Koşarken sürükle: şerit değiştir; dokun: zıpla.
  let drag = null; const stage = $('world');
  stage.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, moved: 0 }; });
  addEventListener('pointermove', (e) => { if (!drag || busy !== 'run' || !world) return; const dx = e.clientX - drag.x; drag.x = e.clientX; drag.moved += Math.abs(dx); world.steer(dx * 6.5 / innerWidth); });
  addEventListener('pointerup', () => { if (drag && drag.moved < 12 && busy === 'run' && world?.hop()) sound?.jump(); drag = null; });
  addEventListener('keydown', (e) => { if (busy !== 'run' || !world) return; if (e.key === 'ArrowLeft') world.steer(-2.06); if (e.key === 'ArrowRight') world.steer(2.06); if (e.key === ' ' || e.key === 'ArrowUp') { if (world.hop()) sound?.jump(); e.preventDefault(); } });
  addEventListener('pointerdown', () => { if (sound && !sound.on) { sound.on = true; sound.unlock(); sound.start(); } }, { capture: true });

  // ---- 3B
  function hardware() {
    const v = params.get('view'); if (v === '2d') return false; const c = document.createElement('canvas').getContext('webgl2'); if (!c) return false; if (v === '3d') return true;
    const x = c.getExtension('WEBGL_debug_renderer_info'), name = x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; c.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(name);
  }
  async function open3d() {
    loading = true; gen++; busy = false; const old = world; world = null; render(); if (old) { old.dispose(); const c = $('stage').cloneNode(); $('stage').replaceWith(c); }
    await new Promise((r) => setTimeout(r, 60));
    try {
      const [{ createWorld }, { createSound }, { createMusic }] = await Promise.all([import('./world.js'), import('./assets/pip/sound.js'), import('./assets/pip/music.js')]);
      if (!sound) { sound = createSound(createMusic); if (muted) sound.toggle(false); }
      world = await createWorld({ canvas: $('stage'), lite, reduced, onGem: () => { seeds += 1; $('seeds').textContent = `✦ ${seeds}`; sound.gem(seeds); }, onFrame: ({ run, step, slide, moving }) => { if (sound.on) sound.frame(run, step, slide); const n = performance.now(); if (moving && last) { slow.n++; slow.t += n - last; if (!lite && slow.n === 150 && slow.t / 150 > 34) { say(t('ui.slow')); } } last = moving ? n : 0; } });
      document.documentElement.dataset.view = '3d'; window.__RENK__ = { world, get busy() { return busy; } }; loading = false; world.settle(K.S); refresh();
    } catch (e) { console.error(e); world = null; document.documentElement.dataset.view = '2d'; loading = false; refresh(); }
  }
  api.structureWitness = () => { const seed = K.S.seed; return { version: 1, fill: 'G06-02-14', routes: [{ seed, actions: R.solve(R.init(seed)) }] }; };
  const restore = (s) => { if (s && R.LEVELS[s.li] && Array.isArray(s.tasks) && s.tasks[s.ti]?.kind && typeof s.step === 'string') api.restore(s); };
  const jump = (id) => { const i = R.LEVELS.findIndex((l) => l.id === id); if (i >= 0 && i !== K.S.li && legal().has('level-' + i)) api.step('level-' + i); };
  bridge.on('init', (p) => { setMute(!!p.muted); if (p.savedSnapshot) restore(p.savedSnapshot); jump(p.startLevelId); });
  bridge.on('start', (p) => jump(p.levelId));
  bridge.on('set_muted', (p) => setMute(p.muted));
  bridge.on('pause', () => { if (world) world.paused = true; if (sound?.on) sound.pause(); window.speechSynthesis?.cancel(); save(); });
  bridge.on('resume', () => { if (world) world.paused = false; if (sound?.on) { sound.unlock(); sound.start(); } });
  addEventListener('pagehide', save);
  addEventListener('resize', () => { world?.resize(); refresh(); });
  window.__GA__ = api; setMute(false);
  api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 1e6));
  if (!bridge.embedded && !params.has('seed')) try { restore(JSON.parse(localStorage.getItem(KEY))); } catch { /* kayıt yok */ }
  const canDraw = hardware(); loading = canDraw; render(); document.documentElement.dataset.view = '2d';
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
  for (const e of K.S.events) bridge.emit(e.type, e.payload);
  if (canDraw) open3d();
})();
