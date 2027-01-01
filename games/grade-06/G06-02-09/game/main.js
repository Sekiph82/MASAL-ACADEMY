// Yaşam Bahçesi (G06-02-09) — arayüz. Kurallar rules.js'te, dünya assets/motor/yasam.js'te (kaynağı ../engine).
// Bu dosya ikisini bağlar: kural durumunu dünyaya verir, dünyadaki organların üstüne dokunma işaretlerini yerleştirir.
(async function () {
  const t = await window.GAI18n;
  const R = window.GAME_RULES, K = window.GAKernel(R);
  const params = new URLSearchParams(location.search);
  const $ = (id) => document.getElementById(id);
  const ui = $('ui'), marks = $('marks'), tags = $('tags'), lines = $('lines'), say = $('feedback'), menu = $('menu'), root = document.documentElement;
  const bridge = window.MasalBridge || { embedded: false, emit() {}, on() {} };
  const PREF = 'masal.G06-02-09.ayar', SAVE = 'masal.G06-02-09.kayit2';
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
  // Ekran kartını önce bir yan iş parçacığında uyandır: ilk bağlantı ana iş parçacığını yarım saniyeyi aşkın tutuyordu.
  function warm(then) {
    let w, u, done = false;
    const fin = () => { if (done) return; done = true; if (w) { w.terminate(); URL.revokeObjectURL(u); } then(); };
    try {
      u = URL.createObjectURL(new Blob(['const g = new OffscreenCanvas(1, 1).getContext("webgl2"); if (g) g.getParameter(g.VERSION); postMessage(1);'], { type: 'text/javascript' }));
      w = new Worker(u); w.onmessage = w.onerror = fin; setTimeout(fin, 3000);
    } catch { fin(); }
  }
  // Bahçe görünmeden görev başlamaz: çocuk çiçeği görmeden cevap veremesin. Bahçe çok gecikirse oyun yine de açılır.
  let waiting = true;
  const open = () => { if (!waiting) return; waiting = false; document.body.classList.remove('bekle'); render(); };
  const ready = () => { const l = $('loading'); if (l) { l.classList.add('gone'); setTimeout(() => l.remove(), 700); } open(); };
  const flat = () => { W = null; root.dataset.view = 'sade'; ready(); place(); };
  function connect() {
    if (W || root.dataset.view) return;
    if (params.get('view') === '2d') { flat(); return; }
    // Çizim başlamadan bir kare bırak: yükleme ekranı görünsün.
    requestAnimationFrame(() => setTimeout(() => warm(() => {
      try { W = window.YasamDunya($('stage'), { kalite: params.get('q') || pref.quality, azHareket: pref.calm, yazilim: params.get('view') === '3d' }); } catch (e) { console.warn('3B dünya açılamadı', e); }
      if (!W) { flat(); return; }
      W.hata((e) => { console.warn('3B dünya durdu', e); flat(); });
      let n = 0; W.herKare(() => { place(); if (++n === 2) { root.dataset.view = '3d'; ready(); } });
      W.goster(K.S); W.basla(); if (touched) W.uyan(); syncMute(); window.__YASAM__ = W;
    }), 60));
  }

  // ------------------------------------------------------------ sözler
  const lit = (s) => ({ su: t(s.su ? 'kosul.su.1' : 'kosul.su.0'), isi: t(s.isi ? 'kosul.isi.1' : 'kosul.isi.0'), isik: t(s.isik ? 'kosul.isik.1' : 'kosul.isik.0') });
  const claim = (S) => t('onerme', { e: t(`eger.${S.v}`), s: t(S.guess ? 'onerme.evet' : 'onerme.hayir') });
  const condText = (s) => { const c = lit(s); return `${c.su} · ${c.isi} · ${c.isik}`; };
  const flowerName = (S, i) => t(`tur.${R.task(S).flowers[i]}`);
  const named = (S) => S.li < 2; // organ adları yalnız öğretim bölümlerinde işaretin üstünde yazar
  function speech(S) {
    const f = S.fb, T = R.task(S);
    if (nudge) return ['hint', t('say.iki')];
    if (S.step === 'intro' || S.step === 'end') return ['', ''];
    if (f) {
      if (f.k === 'hint') return ['hint', hintText(S)];
      if (f.k === 'al') return f.err ? ['warn', t(`yanlis.al.${f.part}`)] : ['ok', `${t('ok.al', { tur: flowerName(S, f.flower) })}${S.li ? '' : ` ${t('say.kondur')}`}`];
      if (f.k === 'kon') return f.err === 'E_SPECIES' ? ['warn', t('yanlis.tur', { gelen: flowerName(S, f.flower), hedef: flowerName(S, 0) })] : f.err ? ['warn', t(`yanlis.kon.${f.part}`)] : ['ok', `${t('ok.kon')}${S.li ? '' : ` ${t('say.tup')}`}`];
      if (f.k === 'tup') return f.err ? ['warn', t(`yanlis.tup.${f.part}`)] : ['ok', t('ok.tup')];
      if (f.k === 'ac') return ['ok', t('ok.ac')];
      if (f.k === 'yay') return f.err ? ['warn', t(`yanlis.yay.${f.seed}.${f.carrier}`)] : ['ok', t(`ok.yay.${f.seed}`)];
      if (f.k === 'baslat' && f.err) return ['warn', t(f.err === 'E_VARIABLE' ? 'yanlis.degisken' : f.diff.length ? 'yanlis.cok' : 'yanlis.ayni', { v: t(`v.${S.v}`), d: f.diff.map((x) => t(`v.${x}`)).join(t('ui.and')) })];
      if (f.k === 'baslat') return ['', t('say.gozle')];
      if (f.k === 'sonuc') return f.err ? ['warn', t(`yanlis.sonuc.${f.v}`)] : ['ok', `${t(f.held ? 'say.destek' : 'say.degil')} ${t(`ok.sonuc.${f.v}`)}`];
      if (f.k === 'kapak') return ['ok', t('ok.kapak')];
      if (f.k === 'onar') return f.err ? ['warn', `${t(`arac.oldu.${f.tool}`)} ${t(`yanlis.yer.${f.place}`)}`] : ['ok', t(`ok.yer.${f.place}`)];
    }
    if (S.li === 0 && S.step === 'topla') return ['', t('say.topla')];
    if (S.step === 'hipotez' && !S.v && S.guess === null) return ['', t('say.hipotez')];
    if (S.step === 'deney' && S.li === 2) return ['', t('say.deney')];
    if (S.step === 'yay' && S.ti === 1) return ['', t('say.yay')];
    if (S.step === 'onar' && S.ti === 0) return ['', t('say.onar')];
    if (S.step === 'gosteri') return ['', t('say.gosteri')];
    return ['', ''];
  }
  function hintText(S) {
    const T = R.task(S);
    if (S.step === 'kondur' && T.flowers[S.pollen] !== T.flowers[0]) return t('hint.tur');
    if (S.step === 'yay') return t(`hint.yay.${T.seed}`);
    if (S.step === 'onar') return t('hint.onar');
    if (S.step === 'deney') return t(R.VARS.some((v) => v !== S.v && !S.set[v]) ? 'hint.esitle' : 'hint.deney', { v: t(`v.${S.v}`) });
    return t(`hint.${S.step}`);
  }
  function goalText(S) {
    const T = R.task(S);
    if (S.step === 'topla') return t('goal.topla', { tur: flowerName(S, 0) });
    if (S.step === 'kondur') return t('goal.kondur', { tur: flowerName(S, 0) });
    if (S.step === 'yay') return t(`goal.yay.${T.seed}`);
    if (S.step === 'deney' || S.step === 'sonuc') return t(`goal.${S.step}`, { o: claim(S) });
    if (S.step === 'onar') return t(`goal.yer.${T.place}`);
    if (S.step === 'bitti') return t('goal.bitti');
    return t(`goal.${S.step}`);
  }

  // ------------------------------------------------------------ ekranlar
  function introView(S) {
    const go = act('start', 'go', t(waiting ? 'ui.loading' : 'ui.start')); go.disabled = waiting; if (S.li === 0 && !S.turn) go.dataset.gaPrompt = 'start';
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
    return h('section', { class: `card end ${S.done ? 'win' : ''}` }, h('p', { class: 'over' }, t('ui.chapter', { n: S.li + 1 })), h('h2', {}, t(S.done ? 'end.win' : r.pass ? 'end.done' : S.li === 4 ? 'end.failLast' : 'end.fail')),
      h('p', { class: 'body' }, t(r.pass ? `end.${S.li}` : L.includes('ileri') ? 'end.retryOpen' : 'end.retry')), h('p', { class: 'score' }, h('span', { class: 'dots' }, ...Array.from({ length: r.total }, (_, i) => h('i', { class: i < r.right ? 'full' : '' }))), t('ui.score', { r: r.right, t: r.total })),
      S.mastered[R.level(S).id] ? h('p', { class: 'mastery' }, t('ui.mastery')) : null, row);
  }
  const hintBtn = (S) => (R.actions(S).some((a) => a.id === 'ipucu') ? act('ipucu', 'minor hint', t('ui.hint')) : null);
  function dock(S) {
    const T = R.task(S), box = h('div', { class: 'dock' });
    if (S.step === 'deney') box.append(act('baslat', 'go', t('ui.run')));
    if (S.step === 'hipotez') { // önermeyi öğrenci kurar: koşulu dünyadan, sonucu buradan seçer
      const g = (id, on, k) => { const b = act(id, `seg ${on ? 'on' : ''}`, t(k)); b.setAttribute('aria-pressed', String(on)); return b; };
      box.append(h('div', { class: 'guess' }, h('span', { class: 'ask' }, t('ui.mine')), h('b', { class: `slot ${S.v ? 'full' : ''}` }, S.v ? t(`eger.${S.v}`) : t('ui.pick')), h('span', { class: 'ask' }, t('ui.bean')), g('tahmin-hayir', S.guess === false, 'ui.no'), g('tahmin-evet', S.guess === true, 'ui.yes')));
      if (R.actions(S).some((a) => a.id === 'kurdum')) box.append(act('kurdum', 'go', t('ui.test')));
    }
    if (S.step === 'sonuc') box.append(h('div', { class: 'guess' }, h('span', { class: 'ask' }, t('ui.ask')), act('sonuc-destek', 'seg', t('ui.support')), act('sonuc-yok', 'seg', t('ui.noSupport'))));
    if (S.step === 'gosteri') box.append(act('kapak', 'go', t('ui.watch')));
    if (S.step === 'onar') { const r = h('div', { class: 'kit' }); for (const x of T.tools) r.append(act(`onar-${x}`, 'tool-card', icon(x), h('span', {}, t(`arac.${x}`)))); box.append(r); }
    if (S.step === 'meyve') { const b = act('ac', 'go', t('ui.open')); fruitAt = performance.now(); if (W && !W.meyve) b.classList.add('wait'); box.append(b); } // meyve oluşmadan görünmez
    if (S.step === 'bitti') box.append(act('sonraki', 'go', t('ui.continue')));
    const hb = hintBtn(S); if (hb) box.append(hb);
    return h('section', { class: 'bottom' }, S.step === 'onar' ? h('p', { class: 'clue' }, h('b', {}, t('ui.clue')), ` ${t(`yer.${T.place}`)}`) : null, box);
  }
  // İşaretler: dünyadaki organa ince bir çizgiyle bağlı, en az 56 px düğme.
  const POLEN = { mercan: '#ffb02e', mavi: '#f3e04a', sari: '#f2603c' };
  const mix = (S, e) => { let a = S.seed * 31 + S.ti * 7; for (const c of e.dataset.gaAction) a = Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0; return a; };
  function markViews(S) {
    const T = R.task(S), out = [];
    for (const { id } of R.actions(S)) {
      const [a, b, c] = id.split('-');
      if (a === 'al' || a === 'kon' || a === 'tup') {
        const o = c || b, label = named(S) ? t(`organ.${o}`) : null, m = act(id, `mark organ ${label ? 'named' : ''}`, label ? null : h('i', { class: 'dot' }), label ? h('span', {}, label) : null);
        if (S.li === 0 && id === R.expected(S)) m.classList.add('lead');
        out.push(m);
      }
      if (a === 'yay') out.push(act(id, 'mark named carrier', icon(b), h('span', {}, t(`tasiyici.${b}`))));
      if (a === 'kur') { const on = S.set[b], m = act(id, `mark named cond ${on ? 'on' : 'off'}`, icon(b), h('span', {}, t(`kosul.${b}.${on ? 1 : 0}`))); m.setAttribute('aria-pressed', String(on)); if (S.li === 2 && !S.hint && b === S.v && S.set[b]) m.classList.add('lead'); out.push(m); }
      if (a === 'sor') { const m = act(id, `mark named cond ${S.v === b ? 'off' : ''}`, icon(b), h('span', {}, t(`sec.${b}`))); m.setAttribute('aria-pressed', String(S.v === b)); out.push(m); }
    }
    if (S.step === 'hipotez') for (const v of S.tested) out.push(h('p', { class: 'mark named cond past', 'data-at': `sor-${v}` }, icon(v), h('span', {}, `${t(`sec.${v}`)}: ${t('ui.tested')}`)));
    // Adsız bölümde işaretlerin sırası da organı ele vermez.
    if (!named(S) && ['topla', 'kondur', 'tup'].includes(S.step)) { out.sort((x, y) => mix(S, x) - mix(S, y)); out.forEach((m, i) => m.setAttribute('aria-label', t('ui.mark', { n: i + 1 }))); }
    const grip = { kondur: 'polen', tup: 'tup', yay: 'tohum' }[S.step]; // sürüklenecek şey
    if (grip) { const g = h('button', { type: 'button', class: `tut ${grip}`, 'data-tut': grip, 'data-at': { polen: 'ari', tup: 'tup-uc', tohum: 'tohum' }[grip], 'aria-label': t(`ui.handle.${grip}`) }, h('i', {})); g.style.setProperty('--polen', POLEN[T.flowers ? T.flowers[S.pollen ?? 0] : 'mavi']); out.push(g); }
    return out;
  }
  function tagViews(S) {
    const T = R.task(S);
    if (S.step === 'intro' || S.step === 'end') return [];
    if (S.step === 'hipotez') return [];
    if (T.kind === 'deney') { const all = { su: true, isi: true, isik: true }; return [['yatak-0', 'A', condText(all)], ['yatak-1', 'B', condText(S.set)]].map(([id, n, x]) => h('p', { class: 'tag', 'data-at': id }, h('b', {}, t('ui.bed', { n })), h('span', {}, x))); }
    if (T.kind === 'gosteri') return [['yatak-0', 'A', t('gosteri.a')], ['yatak-1', 'B', t('gosteri.b')]].map(([id, n, x]) => h('p', { class: 'tag', 'data-at': id }, h('b', {}, t('ui.bed', { n })), h('span', {}, x)));
    return [];
  }

  let lastAction = null, nudge = false, fruitAt = 0;
  function render() {
    const S = K.S; if (!S) return;
    const card = S.step === 'intro' || S.step === 'end';
    document.body.dataset.step = S.step; document.body.dataset.kind = R.task(S).kind;
    $('level').textContent = `${t('ui.chapter', { n: S.li + 1 })} · ${t(`phase.${R.LEVELS[S.li].phase}`)}`;
    const goal = $('goal'); goal.hidden = card; goal.toggleAttribute('data-ga-goal', !card); goal.textContent = card ? '' : goalText(S);
    ui.replaceChildren(S.step === 'intro' ? introView(S) : S.step === 'end' ? endView(S) : dock(S));
    marks.replaceChildren(...(card ? [] : markViews(S))); tags.replaceChildren(...tagViews(S));
    document.body.dataset.li = S.li;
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
    const wait = ui.querySelector('.wait'); if (wait && (!W || W.meyve || performance.now() - fruitAt > 12000)) wait.classList.remove('wait');
    document.body.classList.toggle('yerde', !!(W && W.tohumYerde)); // tohum düşerken tutulamaz
    document.body.classList.toggle('gezi', !!(W && W.serbest));
    const list = [...marks.children], n = list.length, tasi = !!document.body.dataset.tasi;
    const low = ui.firstElementChild; say.style.setProperty('--alt', `${low && low.classList.contains('bottom') ? innerHeight - low.getBoundingClientRect().top + (low.offsetHeight ? 12 : 0) : 24}px`);
    const bot = ui.firstElementChild && ui.firstElementChild.classList.contains('bottom') ? ui.firstElementChild.getBoundingClientRect().top : innerHeight - 20;
    const top = $('bar').getBoundingClientRect().bottom + 8, floor = Math.min(bot, say.hidden ? bot : say.getBoundingClientRect().top) - 8;
    const at = list.map((e, i) => { const id = e.dataset.gaAction || e.dataset.at, p = (W && W.yer(id)) || fallback(id, i, n), w = e.offsetWidth, hh = e.offsetHeight, d = W && W.yan(id), far = clamp(innerHeight * 0.125, 74, 104);
      return { e, ax: p[0], ay: p[1], x: p[0] + (d ? d[0] * (far + w * 0.3) : 0), y: p[1] + (d ? d[1] * far : 0), w, h: hh, fix: !!e.dataset.tut, line: !!d }; });
    const fit = (p) => { p.x = clamp(p.x, p.w / 2 + 10, innerWidth - p.w / 2 - 10); p.y = clamp(p.y, top + p.h / 2, Math.max(top + p.h / 2, floor - p.h / 2)); };
    at.forEach(fit);
    for (let k = 0; k < 14; k++) for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) {
      const a = at[i], b = at[j], dx = a.x - b.x, dy = a.y - b.y, ox = (a.w + b.w) / 2 + 8 - Math.abs(dx), oy = (a.h + b.h) / 2 + 8 - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      const skip = tasi && (a.fix || b.fix), ka = a.fix ? 0 : b.fix ? 1 : 0.5, kb = b.fix ? 0 : a.fix ? 1 : 0.5;
      if (skip) continue; // eldeki şey işaretleri itmez
      if (ox < oy) { const s = (dx >= 0 ? 1 : -1) * ox; a.x += s * ka; b.x -= s * kb; } else { const s = (dy >= 0 ? 1 : -1) * oy; a.y += s * ka; b.y -= s * kb; }
      fit(a); fit(b);
    }
    at.forEach((p, i) => {
      p.e.style.transform = `translate(${(p.x - p.w / 2).toFixed(1)}px, ${(p.y - p.h / 2).toFixed(1)}px)`;
      const g = lines.children[i]; if (!g) return; const far = W && !p.fix && (p.line || Math.hypot(p.x - p.ax, p.y - p.ay) > 22); g.style.display = far ? '' : 'none';
      if (far) { const l = g.firstChild, c = g.lastChild; l.setAttribute('x1', p.x); l.setAttribute('y1', p.y); l.setAttribute('x2', p.ax); l.setAttribute('y2', p.ay); c.setAttribute('cx', p.ax); c.setAttribute('cy', p.ay); }
    });
    [...tags.children].forEach((e, i) => { const p = (W && W.yer(e.dataset.at)) || fallback(e.dataset.at, i, 2), w = e.offsetWidth, hh = e.offsetHeight; e.style.transform = `translate(${clamp(p[0] - w / 2, 8, innerWidth - w - 8).toFixed(1)}px, ${clamp(p[1], top, floor - hh).toFixed(1)}px)`; });
  }
  addEventListener('resize', () => place());

  // ------------------------------------------------------------ sürükleme: polen, polen tüpü, tohum ve araçlar elle taşınır
  // Bırakılan yer kararı verir; organın kendisine de işaretine de bırakılabilir. Sürüklerken doğru yanlış belli olmaz.
  const svg = (tag, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const thread = svg('path', { id: 'cek', d: '' }), sheet = svg('svg', { id: 'cekim', 'aria-hidden': 'true' }), ghost = h('div', { id: 'elde', hidden: true }), ring = h('div', { id: 'birak', hidden: true });
  sheet.append(thread); document.body.insertBefore(sheet, marks); document.body.append(ghost, ring);
  let D = null, draggedAt = -1e9;
  const targets = (S) => { const pre = { polen: 'kon-', tup: 'tup-', tohum: 'yay-' }[D.kind]; return R.actions(S).filter((a) => pre && a.id.startsWith(pre)).map((a) => a.id); };
  const zone = () => (W && W.yer('onar-hedef')) || [innerWidth / 2, innerHeight * 0.45];
  function under(x, y) {
    if (D.kind === 'arac') { const p = zone(), r = innerHeight * 0.3; return Math.hypot((x - p[0]) * 0.8, y - p[1]) < r ? D.id : null; }
    let best = null, far = 1;
    for (const id of targets(K.S)) {
      const e = marks.querySelector(`[data-ga-action="${id}"]`); if (!e) continue; const r = e.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right), dy = Math.max(r.top - y, 0, y - r.bottom); let q = Math.hypot(dx, dy) / 48;
      const p = W && (D.kind === 'tohum' ? W.yer(`hedef-${id}`) : W.yer(id)); if (p) q = Math.min(q, Math.hypot(p[0] - x, p[1] - y) / (D.kind === 'tohum' ? innerHeight * 0.24 : 46));
      if (q < far) { far = q; best = id; }
    }
    return best;
  }
  function follow(x, y) {
    ghost.style.transform = `translate(${x}px, ${y}px)`;
    if (D.kind === 'tup') { const a = (W && W.yer('tup-uc')) || D.from, dx = x - a[0], dy = y - a[1]; thread.setAttribute('d', `M${a[0]} ${a[1]} C${a[0] + dx * 0.1 + 14} ${a[1] + dy * 0.4}, ${a[0] + dx * 0.6 - 14} ${a[1] + dy * 0.7}, ${x} ${y}`); }
    if (W && (D.kind === 'polen' || D.kind === 'tohum')) W.parmak(x, y, D.kind === 'tohum' ? 0.95 : 0.5);
    const over = under(x, y); if (over !== D.over) { D.over = over; for (const e of marks.children) e.classList.toggle('over', !!over && e.dataset.gaAction === over); ring.classList.toggle('over', !!over); }
  }
  function lift(x, y) {
    D.on = true; nudge = false; wake(); if (W && W.serbest) W.don();
    if (D.source) { K.api.step(D.source); if (K.S.step !== 'kondur') { D = null; draggedAt = performance.now(); return; } }
    const el = D.el; ghost.className = D.kind; ghost.replaceChildren(...(D.kind === 'arac' ? [...el.cloneNode(true).childNodes] : [h('i', {})]));
    if (K.S.pollen !== null || D.kind === 'tup') ghost.style.setProperty('--polen', POLEN[R.task(K.S).flowers[K.S.pollen ?? 0]]);
    ghost.hidden = false; document.body.dataset.tasi = D.kind;
    if (D.kind === 'arac') { const p = zone(); ring.hidden = false; ring.style.transform = `translate(${p[0]}px, ${p[1]}px)`; }
    follow(x, y);
  }
  function drop(e) {
    if (!D || e.pointerId !== D.pid) return;
    const d = D, id = d.on && e.type === 'pointerup' ? under(e.clientX, e.clientY) : null; D = null;
    if (!d.on) return;
    draggedAt = performance.now(); ghost.hidden = ring.hidden = true; thread.setAttribute('d', ''); delete document.body.dataset.tasi; for (const m of marks.children) m.classList.remove('over');
    if (id) K.api.step(id); else if (W) W.birak();
  }
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('[data-tut],[data-ga-action^="al-"],[data-ga-action^="onar-"]'); if (!el || D || e.button) return;
    const id = el.dataset.gaAction || '', r = el.getBoundingClientRect();
    D = { pid: e.pointerId, el, id, kind: el.dataset.tut || (id.startsWith('al-') ? 'polen' : 'arac'), source: id.startsWith('al-') ? id : null, x: e.clientX, y: e.clientY, from: [r.x + r.width / 2, r.y + r.height / 2], on: false };
    if (e.target.hasPointerCapture && e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId); // işaret yeniden çizilince parmak kaybolmasın
  });
  addEventListener('pointermove', (e) => { if (!D || e.pointerId !== D.pid) return; if (!D.on) { if (Math.hypot(e.clientX - D.x, e.clientY - D.y) > 12) lift(e.clientX, e.clientY); } else follow(e.clientX, e.clientY); });
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  // Hızlı sürüklemeden sonra Chrome ilk dokunuşun click'ini yutuyordu: hareketi oyun üstlenir; gerçekten kayan kutular serbest.
  const kayar = (el) => { for (let n = el instanceof Element ? el : null; n && n !== document.body; n = n.parentElement) { if ((n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) || (n.scrollWidth > n.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(n).overflowX)) || n.matches('input[type=range]')) return true; } return false; };
  let birak = false;
  document.addEventListener('touchstart', (e) => { birak = kayar(e.target); }, { passive: true, capture: true });
  document.addEventListener('touchmove', (e) => { if (!birak && e.cancelable) e.preventDefault(); }, { passive: false, capture: true });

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
  const usable = (s) => s && s.ver === 2 && Array.isArray(s.tasks) && R.LEVELS[s.li] && s.tasks[s.li] && s.tasks[s.li][s.ti] && typeof s.step === 'string';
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
    if (performance.now() - draggedAt < 350) return; // sürüklemenin ardından gelen dokunuş sayılmaz
    if (e.target.closest('[data-tut]')) { nudge = true; render(); return; }
    if (e.target.closest('#don')) { if (W) W.don(); return; }
    const b = e.target.closest('[data-ga-action]'); if (!b || b.disabled) return;
    // Taşıma işleri sürüklenir; sürükleyemeyen çocuk bırakılacak yere dokunarak da aynı işi yapar.
    if (W && W.serbest) W.don();
    K.api.step(b.dataset.gaAction);
  });
  document.addEventListener('contextmenu', (e) => e.preventDefault());

  // ------------------------------------------------------------ başlat
  let queued = false;
  const later = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); }); };
  K.on((ev, action) => { nudge = false; if (ev === 'step') { lastAction = action.id; relay(K.S.events); save(); } else { lastAction = null; if (menu.open) menu.close(); } later(); });
  K.api.structureWitness = () => { const seed = K.S.seed, H = window.GAKernel(R); H.api.reset(seed); return { version: 1, fill: 'G06-02-09', routes: [{ seed, actions: R.solve(H.S) }] }; };
  window.__GA__ = K.api;
  K.api.reset(Number(params.get('seed')) || 1 + Math.floor(Math.random() * 900));
  const old = keep && read(SAVE); if (usable(old) && old.turn) K.api.restore(old);
  document.body.classList.add('bekle'); setTimeout(open, 40000);
  syncMute(); render(); document.fonts.ready.then(place);
  if (window.YasamDunya) connect(); else addEventListener('yasam-hazir', connect, { once: true });
  setTimeout(() => { if (!window.YasamDunya) flat(); }, 25000);
  bridge.emit('ready', { gaVersion: 1, levelIds: R.LEVELS.map((l) => l.id) });
})();
