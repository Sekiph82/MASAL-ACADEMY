// Yaşam Bahçesi (G06-02-09) — arayüz. Kurallar rules.js'te, dünya assets/motor/yasam.js'te (kaynağı ../engine).
// Bu dosya ikisini bağlar: kural durumunu dünyaya verir, dünyadaki organların üstüne dokunma işaretlerini yerleştirir.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const ui = $('ui'), marks = $('marks'), tags = $('tags'), lines = $('lines'), say = $('feedback'), menu = $('menu'), root = document.documentElement;
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const PREF = 'masal.G06-02-09.ayar', SAVE = 'masal.G06-02-09.kayit';
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama kapalı: oyun sürer */ } };
  const pref = { muted: false, quality: 'auto', calm: matchMedia('(prefers-reduced-motion: reduce)').matches, ...read(PREF) };
  const setPref = (o) => { Object.assign(pref, o); write(PREF, pref); };
  const h = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) if (k === 'on') e.addEventListener('click', v); else if (v !== null && v !== false && v !== undefined) e.setAttribute(k, v === true ? '' : v);
    e.append(...kids.filter((x) => x !== null && x !== false && x !== undefined)); return e;
  };
  const act = (id, cls, ...kids) => h('button', { type: 'button', class: cls, 'data-ga-action': id }, ...kids);
  const ICON = {
    su: '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>', isi: '<path d="M10 4a2 2 0 0 1 4 0v9a4.5 4.5 0 1 1-4 0z"/><path d="M12 9v8"/>',
    isik: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    hava: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>', polen: '<circle cx="12" cy="12" r="3.5"/><circle cx="6" cy="7" r="2"/><circle cx="18" cy="7" r="2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
    ruzgar: '<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7"/>', hayvan: '<path d="M5 13c0-5 4-8 9-7l3-2 1 3c2 1 3 3 3 5l-4 2c-1 4-4 6-8 6-3 0-4-3-4-7z"/><circle cx="16" cy="9" r=".8"/>',
    kurk: '<path d="M6 15a3.5 3.5 0 0 1 0-7 4 4 0 0 1 7-2 4 4 0 0 1 6 4 3.5 3.5 0 0 1-1 6 4 4 0 0 1-6 2 4 4 0 0 1-6-3z"/><path d="M8 19v2M16 19v2"/>',
  };
  const icon = (k) => { const e = document.createElement('span'); e.className = 'ic'; e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`; return e; };

  // ------------------------------------------------------------ dünya (hazır olunca bağlanır; oyun onsuz da işler)
  let W = null, muted = params.has('mute') || pref.muted, touched = false;
  const muteBtn = $('mute');
  function syncMute() { muteBtn.setAttribute('aria-pressed', String(muted)); muteBtn.setAttribute('aria-label', t(muted ? 'ui.soundOff' : 'ui.soundOn')); if (W) W.ses(!muted); }
  muteBtn.addEventListener('click', () => { muted = !muted; setPref({ muted }); wake(); syncMute(); });
  const wake = () => { touched = true; if (W) W.uyan(); };
  function software() {
    try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return true; const e = g.getExtension('WEBGL_debug_renderer_info'); const n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; g.getExtension('WEBGL_lose_context')?.loseContext(); return /SwiftShader|llvmpipe|softpipe|Basic Render/i.test(n); } catch { return true; }
  }
  const ready = () => { $('loading').classList.add('gone'); setTimeout(() => $('loading').remove(), 700); };
  const flat = () => { W = null; root.dataset.view = 'sade'; ready(); place(); };
  function connect() {
    if (W || root.dataset.view) return;
    if (params.get('view') === '2d' || (params.get('view') !== '3d' && software())) { flat(); return; }
    // Çizim başlamadan bir kare bırak: yükleme ekranı görünsün.
    requestAnimationFrame(() => setTimeout(() => {
      try { W = window.YasamDunya($('stage'), { kalite: params.get('q') || pref.quality, azHareket: pref.calm }); } catch (e) { console.warn('3B dünya açılamadı', e); }
      if (!W) { flat(); return; }
      W.hata((e) => { console.warn('3B dünya durdu', e); flat(); });
      let n = 0; W.herKare(() => { place(); if (++n === 2) { root.dataset.view = '3d'; ready(); } });
      W.goster(K.S); W.basla(); if (touched) W.uyan(); syncMute(); window.__YASAM__ = W;
    }, 60));
  }

  // ------------------------------------------------------------ sözler
  const lit = (s) => ({ su: t(s.su ? 'kosul.su.1' : 'kosul.su.0'), isi: t(s.isi ? 'kosul.isi.1' : 'kosul.isi.0'), isik: t(s.isik ? 'kosul.isik.1' : 'kosul.isik.0') });
  const condText = (s) => { const c = lit(s); return `${c.su} · ${c.isi} · ${c.isik}`; };
  const flowerName = (S, i) => t(`tur.${R.task(S).flowers[i]}`);
  const named = (S) => S.li < 2; // organ adları yalnız öğretim bölümlerinde işaretin üstünde yazar
  function speech(S) {
    const f = S.fb, T = R.task(S);
    if (S.step === 'intro' || S.step === 'end') return ['', ''];
    if (f) {
      if (f.k === 'hint') return ['hint', hintText(S)];
      if (f.k === 'al') return f.err ? ['warn', t(`yanlis.al.${f.part}`)] : ['ok', t('ok.al', { tur: flowerName(S, f.flower) })];
      if (f.k === 'kon') return f.err === 'E_SPECIES' ? ['warn', t('yanlis.tur', { gelen: flowerName(S, f.flower), hedef: flowerName(S, 0) })] : f.err ? ['warn', t(`yanlis.kon.${f.part}`)] : ['ok', t('ok.kon')];
      if (f.k === 'tup') return f.err ? ['warn', t(`yanlis.tup.${f.part}`)] : ['ok', t('ok.tup')];
      if (f.k === 'ac') return ['ok', t('ok.ac')];
      if (f.k === 'yay') return f.err ? ['warn', t(`yanlis.yay.${f.seed}.${f.carrier}`)] : ['ok', t(`ok.yay.${f.seed}`)];
      if (f.k === 'baslat' && f.err) return ['warn', t(f.err === 'E_VARIABLE' ? 'yanlis.degisken' : f.diff.length ? 'yanlis.cok' : 'yanlis.ayni', { v: t(`v.${T.v}`), d: f.diff.map((x) => t(`v.${x}`)).join(t('ui.and')) })];
      if (f.k === 'baslat') return ['', t('say.gozle')];
      if (f.k === 'sonuc') return f.err ? ['warn', t(`yanlis.sonuc.${f.v}`)] : ['ok', `${t((S.run.b === S.run.guess) ? 'say.tuttu' : 'say.tutmadi')} ${t(`ok.sonuc.${f.v}`)}`];
      if (f.k === 'kapak') return ['ok', t('ok.kapak')];
      if (f.k === 'onar') return f.err ? ['warn', `${t(`arac.oldu.${f.tool}`)} ${t(`yanlis.yer.${f.place}`)}`] : ['ok', t(`ok.yer.${f.place}`)];
    }
    if (S.li === 0 && S.step === 'topla') return ['', t('say.topla')];
    if (S.step === 'deney' && S.li === 2 && S.guess === null && !S.set.su) return ['', t('say.tahmin')];
    if (S.step === 'deney' && S.li === 2) return ['', t('say.deney')];
    if (S.step === 'gosteri') return ['', t('say.gosteri')];
    return ['', ''];
  }
  function hintText(S) {
    const T = R.task(S);
    if (S.step === 'kondur' && T.flowers[S.pollen] !== T.flowers[0]) return t('hint.tur');
    if (S.step === 'yay') return t(`hint.yay.${T.seed}`);
    if (S.step === 'onar') return t('hint.onar');
    if (S.step === 'deney') return t(R.VARS.some((v) => v !== T.v && !S.set[v]) ? 'hint.esitle' : 'hint.deney', { v: t(`v.${T.v}`) });
    return t(`hint.${S.step}`);
  }
  function goalText(S) {
    const T = R.task(S);
    if (S.step === 'topla') return t('goal.topla', { tur: flowerName(S, 0) });
    if (S.step === 'kondur') return t('goal.kondur', { tur: flowerName(S, 0) });
    if (S.step === 'yay') return t(`goal.yay.${T.seed}`);
    if (S.step === 'deney' || S.step === 'sonuc') return t(`goal.deney.${T.v}`);
    if (S.step === 'onar') return t(`goal.yer.${T.place}`);
    if (S.step === 'bitti') return t('goal.bitti');
    return t(`goal.${S.step}`);
  }

  // ------------------------------------------------------------ ekranlar
  function introView(S) {
    const go = act('start', 'go', t('ui.start')); if (S.li === 0 && !S.turn) go.dataset.gaPrompt = 'start';
    return h('section', { class: `card ${S.li ? '' : 'poster'}` }, h('p', { class: 'over' }, `${t('ui.chapter', { n: S.li + 1 })} · ${t(`phase.${R.LEVELS[S.li].phase}`)}`),
      h('h2', {}, S.li ? t(`story.${S.li}.t`) : t('title')), h('p', { class: 'body' }, t(`story.${S.li}.b`)), S.li ? null : h('p', { class: 'body aim', 'data-ga-goal': true }, t('story.goal')), h('div', { class: 'row' }, go));
  }
  function endView(S) {
    const r = S.result, L = R.actions(S).map((a) => a.id), row = h('div', { class: 'row' });
    if (S.done) row.append(h('button', { type: 'button', class: 'go', 'data-ga-restart': true, 'data-ga-ui': 'restart' }, t('ui.restart')));
    else {
      if (L.includes('ileri')) row.append(act('ileri', 'go', t('ui.next')));
      if (L.includes('onarim')) row.append(act('onarim', L.includes('ileri') ? 'minor' : 'go', t('ui.repair')));
      if (L.includes('tekrar')) row.append(act('tekrar', 'minor', t('ui.again')));
    }
    return h('section', { class: `card end ${S.done ? 'win' : ''}` }, h('p', { class: 'over' }, t('ui.chapter', { n: S.li + 1 })), h('h2', {}, t(S.done ? 'end.win' : 'end.done')),
      h('p', { class: 'body' }, t(r.pass ? `end.${S.li}` : 'end.retry')), h('p', { class: 'score' }, h('span', { class: 'dots' }, ...Array.from({ length: r.total }, (_, i) => h('i', { class: i < r.right ? 'full' : '' }))), t('ui.score', { r: r.right, t: r.total })),
      S.mastered[R.level(S).id] ? h('p', { class: 'mastery' }, t('ui.mastery')) : null, row);
  }
  const hintBtn = (S) => (R.actions(S).some((a) => a.id === 'ipucu') ? act('ipucu', 'minor hint', t('ui.hint')) : null);
  function dock(S) {
    const T = R.task(S), box = h('div', { class: 'dock' });
    if (S.step === 'deney') {
      const g = (id, on, k) => { const b = act(id, `seg ${on ? 'on' : ''}`, t(k)); b.setAttribute('aria-pressed', String(on)); return b; };
      box.append(h('div', { class: 'guess' }, h('span', { class: 'ask' }, t('ui.guess')), g('tahmin-evet', S.guess === true, 'ui.yes'), g('tahmin-hayir', S.guess === false, 'ui.no')));
      if (S.guess !== null) box.append(act('baslat', 'go', t('ui.run')));
    }
    if (S.step === 'sonuc') box.append(h('div', { class: 'guess' }, h('span', { class: 'ask' }, t(`ui.ask.${T.v}`)), act('sonuc-gerekli', 'seg', t('ui.need')), act('sonuc-degil', 'seg', t('ui.noNeed'))));
    if (S.step === 'gosteri') box.append(act('kapak', 'go', t('ui.watch')));
    if (S.step === 'onar') { const r = h('div', { class: 'kit' }); for (const x of T.tools) r.append(act(`onar-${x}`, 'tool-card', icon(x), h('span', {}, t(`arac.${x}`)))); box.append(r); }
    if (S.step === 'meyve') box.append(act('ac', 'go', t('ui.open')));
    if (S.step === 'bitti') box.append(act('sonraki', 'go', t('ui.continue')));
    const hb = hintBtn(S); if (hb) box.append(hb);
    return h('section', { class: 'bottom' }, S.step === 'onar' ? h('p', { class: 'clue' }, h('b', {}, t('ui.clue')), ` ${t(`yer.${T.place}`)}`) : null, box);
  }
  // İşaretler: dünyadaki organa ince bir çizgiyle bağlı, en az 56 px düğme.
  function markViews(S) {
    const T = R.task(S), out = [];
    for (const { id } of R.actions(S)) {
      const [a, b, c] = id.split('-');
      if (a === 'al' || a === 'kon' || a === 'tup') {
        const o = c || b, label = named(S) ? t(`organ.${o}`) : null, m = act(id, `mark organ ${label ? 'named' : ''}`, h('i', { class: 'dot' }), label ? h('span', {}, label) : null);
        if (!label) m.setAttribute('aria-label', t('ui.mark', { n: out.length + 1 }));
        if (S.li === 0 && id === R.expected(S)) m.classList.add('lead');
        out.push(m);
      }
      if (a === 'yay') out.push(act(id, 'mark named carrier', icon(b), h('span', {}, t(`tasiyici.${b}`))));
      if (a === 'kur') { const on = S.set[b], m = act(id, `mark named cond ${on ? 'on' : 'off'}`, icon(b), h('span', {}, t(`kosul.${b}.${on ? 1 : 0}`))); m.setAttribute('aria-pressed', String(on)); if (S.li === 2 && !S.hint && b === T.v && S.set[b]) m.classList.add('lead'); out.push(m); }
    }
    return out;
  }
  function tagViews(S) {
    const T = R.task(S);
    if (S.step === 'intro' || S.step === 'end') return [];
    if (T.kind === 'deney') { const all = { su: true, isi: true, isik: true }; return [['yatak-0', 'A', condText(all)], ['yatak-1', 'B', condText(S.set)]].map(([id, n, x]) => h('p', { class: 'tag', 'data-at': id }, h('b', {}, t('ui.bed', { n })), h('span', {}, x))); }
    if (T.kind === 'gosteri') return [['yatak-0', 'A', t('gosteri.a')], ['yatak-1', 'B', t('gosteri.b')]].map(([id, n, x]) => h('p', { class: 'tag', 'data-at': id }, h('b', {}, t('ui.bed', { n })), h('span', {}, x)));
    return [];
  }

  let lastAction = null;
  function render() {
    const S = K.S; if (!S) return;
    const card = S.step === 'intro' || S.step === 'end';
    document.body.dataset.step = S.step; document.body.dataset.kind = R.task(S).kind;
    $('level').textContent = `${t('ui.chapter', { n: S.li + 1 })} · ${t(`phase.${R.LEVELS[S.li].phase}`)}`;
    const goal = $('goal'); goal.hidden = card; goal.toggleAttribute('data-ga-goal', !card); goal.textContent = card ? '' : goalText(S);
    ui.replaceChildren(S.step === 'intro' ? introView(S) : S.step === 'end' ? endView(S) : dock(S));
    marks.replaceChildren(...(card ? [] : markViews(S))); tags.replaceChildren(...tagViews(S));
    lines.replaceChildren(...[...marks.children].map(() => { const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.innerHTML = '<line/><circle r="6"/>'; return g; }));
    const [tone, text] = speech(S); say.className = tone; say.textContent = text; say.hidden = !text; say.dataset.gaConfirmed = lastAction || '';
    if (W) W.goster(S);
    place();
  }

  // ------------------------------------------------------------ işaretlerin yeri
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function fallback(id, i, n) { // 3B yoksa: düzenli sıra
    if (id.startsWith('yatak')) return [innerWidth * (id.endsWith('0') ? 0.27 : 0.73), innerHeight * 0.55];
    return [innerWidth * (0.5 + (i - (n - 1) / 2) * Math.min(0.2, 0.86 / n)), innerHeight * (0.4 + (i % 2) * 0.1)];
  }
  function place() {
    const list = [...marks.children], n = list.length;
    const low = ui.firstElementChild; say.style.setProperty('--alt', `${low && low.classList.contains('bottom') ? innerHeight - low.getBoundingClientRect().top + (low.offsetHeight ? 12 : 0) : 24}px`);
    const bot = ui.firstElementChild && ui.firstElementChild.classList.contains('bottom') ? ui.firstElementChild.getBoundingClientRect().top : innerHeight - 20;
    const top = $('bar').getBoundingClientRect().bottom + 8, floor = Math.min(bot, say.hidden ? bot : say.getBoundingClientRect().top) - 8;
    const at = list.map((e, i) => { const id = e.dataset.gaAction, p = (W && W.yer(id)) || fallback(id, i, n), w = e.offsetWidth, hh = e.offsetHeight; return { e, ax: p[0], ay: p[1], x: p[0], y: p[1], w, h: hh }; });
    const fit = (p) => { p.x = clamp(p.x, p.w / 2 + 10, innerWidth - p.w / 2 - 10); p.y = clamp(p.y, top + p.h / 2, Math.max(top + p.h / 2, floor - p.h / 2)); };
    at.forEach(fit);
    for (let k = 0; k < 14; k++) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const a = at[i], b = at[j], dx = a.x - b.x, dy = a.y - b.y, ox = (a.w + b.w) / 2 + 8 - Math.abs(dx), oy = (a.h + b.h) / 2 + 8 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { const s = (dx >= 0 ? 1 : -1) * ox / 2; a.x += s; b.x -= s; } else { const s = (dy >= 0 ? 1 : -1) * oy / 2; a.y += s; b.y -= s; }
      fit(a); fit(b);
    }
    at.forEach((p, i) => {
      p.e.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px, ${(p.y - p.h / 2).toFixed(1)}px)`;
      const g = lines.children[i]; if (!g) return; const far = W && Math.hypot(p.x - p.ax, p.y - p.ay) > 22; g.style.display = far ? '' : 'none';
      if (far) { const l = g.firstChild, c = g.lastChild; l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', p.ax); l.setAttribute('y2', p.ay); c.setAttribute('cx', p.ax); c.setAttribute('cy', p.ay); }
    });
    [...tags.children].forEach((e, i) => { const p = (W && W.yer(e.dataset.at)) || fallback(e.dataset.at, i, 2), w = e.offsetWidth, hh = e.offsetHeight; e.style.transform = `translate(${clamp(p[0] - w / 2, 8, innerWidth - w - 8).toFixed(1)}px, ${clamp(p[1], top, floor - hh).toFixed(1)}px)`; });
  }
  addEventListener('resize', () => place());

  // ------------------------------------------------------------ ayarlar
  function openMenu() {
    const seg = (on, k, f) => h('button', { type: 'button', class: `seg ${on ? 'on' : ''}`, 'aria-pressed': String(on), on: () => { f(); openMenu(); } }, t(k));
    const q = (v, k) => seg(pref.quality === v, k, () => { setPref({ quality: v }); if (W) W.kalite(v); });
    const chapters = h('div', { class: 'chapters' }, ...R.LEVELS.map((l, i) => h('button', { type: 'button', class: `seg ${i === K.S.li ? 'on' : ''}`, disabled: i > K.S.unlocked, on: () => { menu.close(); jump(i); } }, String(i + 1), K.S.mastered[l.id] ? h('span', { class: 'star', 'aria-label': t('ui.mastery') }, '★') : null)));
    menu.replaceChildren(h('h2', { id: 'menu-title' }, t('ui.settings')), h('h3', {}, t('ui.chapters')), chapters,
      h('h3', {}, t('ui.quality')), h('div', { class: 'segs' }, q('auto', 'ui.qAuto'), q('fine', 'ui.qFull'), q('light', 'ui.qLite')),
      h('h3', {}, t('ui.motion')), h('div', { class: 'segs' }, seg(!pref.calm, 'ui.motionFull', () => { setPref({ calm: false }); if (W) W.azHareket(false); }), seg(pref.calm, 'ui.motionCalm', () => { setPref({ calm: true }); if (W) W.azHareket(true); })),
      h('p', { class: 'small' }, t('ui.roam')), h('p', { class: 'small' }, t('ui.credits')), h('div', { class: 'row' }, h('button', { type: 'button', class: 'go', on: () => menu.close() }, t('ui.close'))));
    if (!menu.open) menu.showModal();
  }
  $('set').addEventListener('click', openMenu);

  // ------------------------------------------------------------ köprü ve kayıt
  const relay = (events) => { for (const ev of events || []) if (ev.payload) bridge.emit(ev.type, ev.payload); };
  const keep = !bridge.embedded && !params.has('seed'); let saveTimer = 0;
  const store = () => { const snapshot = K.api.snapshot(); if (bridge.embedded) bridge.emit('save', { snapshot }); else if (keep) write(SAVE, snapshot); };
  const save = () => { clearTimeout(saveTimer); saveTimer = setTimeout(store, 250); };
  const usable = (s) => s && Array.isArray(s.tasks) && R.LEVELS[s.li] && s.tasks[s.li] && s.tasks[s.li][s.ti] && typeof s.step === 'string';
  function jump(li) { const snap = K.api.snapshot(); if (R.jumpTo(snap, li)) { K.api.restore(snap); relay(snap.events); save(); } }
  bridge.on('init', (p) => {
    muted = !!p.muted; syncMute();
    if (usable(p.savedSnapshot)) { try { K.api.restore(p.savedSnapshot); } catch { /* bozuk kayıt: baştan */ } }
    if (p.startLevelId) { const li = R.LEVELS.findIndex((l) => l.id === p.startLevelId); if (li >= 0) jump(li); }
  });
  bridge.on('set_muted', (p) => { muted = !!p.muted; syncMute(); });
  bridge.on('pause', store);
  document.addEventListener('click', (e) => {
    wake();
    if (e.target.closest('[data-ga-restart]')) { K.api.reset((K.S.seed % 997) + 1); save(); return; }
    const b = e.target.closest('[data-ga-action]'); if (!b || b.disabled) return;
    if (W && W.serbest) W.don();
    K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ------------------------------------------------------------ başlat
  let queued = false;
  const later = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { if (ev === 'step') { lastAction = action.id; relay(K.S.events); save(); } else { lastAction = null; if (menu.open) menu.close(); } later(); });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-09', routes: [{ seed, actions: R.solve(H.S) }] }; };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  const old = keep && read(SAVE); if (usable(old) && old.turn) K.api.restore(old);
  syncMute(); render(); document.fonts.ready.then(place);
  if (window.YasamDunya) connect(); else addEventListener('yasam-hazir', connect, { once: true });
  setTimeout(() => { if (!window.YasamDunya) flat(); }, 25000);
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
})();
