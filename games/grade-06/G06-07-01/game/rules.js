// Buluş Atölyesi / Bilgisayar Toplama (G06-07-01) — saf kurallar. DOM yok, saat yok, süre baskısı yok.
// Çocuk tezgâhta modülleri yuvalara takar; "dene" deyince cihaz kendi dünyasında, takıldığı gibi davranır.
// Sonuç metni ve sahne yalnız simulate() çıktısından üretilir: yazı, olmayan bir şeyi söyleyemez.
(() => {
  'use strict';
  const LID = 'G06-07-01-L01';
  const LEVELS = [{ id: LID, phase: 'guided' }];
  const SLOTS = ['govde', 'algilayici', 'beyin', 'guc', 'baglanti', 'hafiza', 'cikti'];
  const MODULES = {
    govde: ['kutu', 'bileklik', 'gozluk', 'baslik', 'tasma'],
    algilayici: ['nem', 'isi', 'isik', 'mesafe', 'hareket', 'ses', 'kamera', 'konum'],
    beyin: ['kural', 'yz'],
    guc: ['pilk', 'pilb', 'gunes', 'priz'],
    baglanti: ['yok', 'kisa', 'ag'],
    hafiza: ['hyok', 'kart', 'bulut'],
    cikti: ['pompa', 'lamba', 'hoparlor', 'mesaj', 'ekran', 'ar', 'vr'],
  };
  const SLOT_OF = Object.fromEntries(Object.entries(MODULES).flatMap(([s, l]) => l.map((m) => [m, s])));
  const AREAS = ['saglik', 'egitim', 'uretim', 'ulasim', 'iletisim', 'eglence'];
  // Her iş: olaylar (day: kaçıncı gün, want: cihazın bir şey yapması gerekiyor mu, away: sabit kutunun olmadığı yer)
  // ve algılayıcının o olayda ne verdiği: on = tetikler, vague = bir şey sezer ama ne olduğunu bilemez.
  // kural / yz ayrı yazılır; yz yazılmamışsa kural ile aynıdır.
  const JOBS = [
    { id: 'T1', phase: 'guided', scene: 'balcony', who: 'nermin', area: ['uretim'],
      open: ['algilayici', 'cikti'], fixed: { govde: 'kutu', beyin: 'kural', guc: 'pilb', baglanti: 'yok' },
      tray: { algilayici: ['nem', 'isi', 'isik'], cikti: ['pompa', 'hoparlor', 'lamba'] },
      events: [
        { id: 'hotwet', day: 1, want: false }, { id: 'cooldry', day: 3, want: true },
        { id: 'rain', day: 6, want: false }, { id: 'hotdry', day: 9, want: true },
      ],
      sense: {
        nem: { kural: { on: ['cooldry', 'hotdry'] } },
        isi: { kural: { on: ['hotwet', 'hotdry'] } },
        isik: { kural: { on: ['hotwet', 'cooldry', 'hotdry'] } },
      },
      reach: { pompa: true } },
    { id: 'T2', phase: 'guided', scene: 'balcony', who: 'nermin', area: ['uretim'],
      open: ['baglanti', 'cikti'], fixed: { govde: 'kutu', algilayici: 'mesafe', beyin: 'kural', guc: 'pilb' },
      tray: { baglanti: ['yok', 'kisa', 'ag'], cikti: ['mesaj', 'hoparlor', 'lamba'] },
      events: [{ id: 'full', day: 1, want: false }, { id: 'low', day: 4, want: true }, { id: 'empty', day: 8, want: true }],
      sense: { mesafe: { kural: { on: ['low', 'empty'] } } },
      reach: { mesaj: true }, far: true },
    { id: 'T3', phase: 'guided', scene: 'home', who: 'dede', area: ['saglik'],
      open: ['govde', 'algilayici', 'beyin'], fixed: { guc: 'pilk', baglanti: 'ag', cikti: 'mesaj' },
      tray: { govde: ['bileklik', 'kutu'], algilayici: ['hareket', 'kamera', 'ses'], beyin: ['kural', 'yz'] },
      events: [{ id: 'sit', day: 1, want: false }, { id: 'cup', day: 1, want: false }, { id: 'fallhome', day: 1, want: true }, { id: 'fallyard', day: 1, want: true, away: true }],
      sense: {
        hareket: { kural: { on: ['sit', 'fallhome', 'fallyard'] }, yz: { on: ['fallhome', 'fallyard'] } },
        kamera: { kural: { on: ['sit', 'fallhome', 'fallyard'] }, yz: { on: ['fallhome', 'fallyard'] } },
        ses: { kural: { on: ['cup', 'fallhome'] }, yz: { on: ['fallhome'] } },
      },
      reach: { mesaj: true }, far: true, private: true, worn: true },
    { id: 'T4', phase: 'independent', scene: 'stop', who: 'sevda', area: ['ulasim'],
      open: ['algilayici', 'beyin', 'cikti'], fixed: { govde: 'kutu', guc: 'gunes', baglanti: 'yok' },
      tray: { algilayici: ['kamera', 'mesafe', 'isik'], beyin: ['kural', 'yz'], cikti: ['hoparlor', 'lamba', 'ekran'] },
      events: [{ id: 'bus7', day: 1, want: true }, { id: 'truck', day: 1, want: false }, { id: 'bus12', day: 1, want: true }],
      sense: {
        kamera: { kural: { vague: ['bus7', 'bus12', 'truck'] }, yz: { on: ['bus7', 'bus12'] } },
        mesafe: { kural: { vague: ['bus7', 'bus12', 'truck'] } },
      },
      reach: { hoparlor: true }, sun: true },
    { id: 'T5', phase: 'independent', scene: 'school', who: 'cemal', area: ['ulasim'],
      open: ['algilayici', 'beyin', 'guc', 'baglanti'], fixed: { govde: 'kutu', cikti: 'mesaj' },
      tray: { algilayici: ['mesafe', 'isi', 'kamera'], beyin: ['kural', 'yz'], guc: ['pilk', 'pilb', 'gunes', 'priz'], baglanti: ['yok', 'kisa', 'ag'] },
      events: [{ id: 'low', day: 1, want: false }, { id: 'half', day: 5, want: false }, { id: 'full', day: 9, want: true }, { id: 'again', day: 14, want: true }],
      sense: {
        mesafe: { kural: { on: ['full', 'again'] } },
        kamera: { kural: {}, yz: { on: ['full', 'again'] } },
      },
      reach: { mesaj: true }, far: true, private: true },
    { id: 'T6', phase: 'independent', scene: 'museum', who: 'efe', area: ['egitim', 'eglence'],
      open: ['govde', 'algilayici', 'cikti'], fixed: { beyin: 'yz', guc: 'pilk', baglanti: 'yok' },
      tray: { govde: ['gozluk', 'baslik', 'kutu'], algilayici: ['kamera', 'hareket', 'isi'], cikti: ['ar', 'vr', 'hoparlor'] },
      events: [{ id: 'look', day: 1, want: true, away: true }, { id: 'window', day: 1, want: false, away: true }, { id: 'walk', day: 1, want: false, away: true, walk: true }, { id: 'lookagain', day: 1, want: true, away: true }],
      sense: {
        kamera: { kural: { vague: ['look', 'window', 'lookagain'] }, yz: { on: ['look', 'lookagain'] } },
        hareket: { kural: { vague: ['look', 'window', 'lookagain'] } },
      },
      reach: { ar: true, vr: true } },
    { id: 'T7', phase: 'transfer', scene: 'field', who: 'hatice', area: ['uretim'],
      open: ['govde', 'algilayici', 'guc', 'baglanti', 'hafiza'], fixed: { beyin: 'kural', cikti: 'mesaj' },
      tray: { govde: ['tasma', 'kutu'], algilayici: ['konum', 'mesafe', 'hareket'], guc: ['pilk', 'pilb', 'gunes', 'priz'], baglanti: ['kisa', 'ag', 'yok'], hafiza: ['kart', 'bulut', 'hyok'] },
      events: [{ id: 'near', day: 1, want: false, away: true }, { id: 'over', day: 8, want: true, away: true }, { id: 'far', day: 20, want: true, away: true }, { id: 'vet', day: 21, want: true, memory: 'bulut' }],
      sense: {
        konum: { kural: { on: ['over', 'far'] } },
        hareket: { kural: { on: ['near', 'over', 'far'] } },
      },
      reach: { mesaj: true }, far: true, sun: true },
    // Buluş Fuarı: kurduğu cihazları ziyaretçinin ihtiyacına göre verir (kavram ve tür).
    { id: 'T8', phase: 'transfer', kind: 'fair', scene: 'museum', visitors: [
      { id: 'saglik', ok: ['T3'] }, { id: 'ar', ok: ['T6'] }, { id: 'bulut', ok: ['T7'] }, { id: 'ogrenen', ok: ['T3', 'T4', 'T6'] }, { id: 'giyilen', ok: ['T3', 'T6'] },
    ] },
  ];
  const DEVICES = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

  // Günde harcanan enerji: akıllı beyin, kamera, konum ve internet daha çok harcar.
  const drain = (b) => (b.beyin === 'yz' ? 3 : 1) + (b.baglanti === 'ag' ? 1 : 0) + (b.algilayici === 'kamera' ? 2 : 0) + (b.algilayici === 'konum' ? 1 : 0);
  function capacity(job, b) {
    if (b.guc === 'pilk') return 6;
    if (b.guc === 'pilb') return 30;
    if (b.guc === 'gunes') return job.sun ? Infinity : 4;
    return job.socket ? Infinity : 0;
  }
  // Takılan parçalar bu gövdeye ya da bu yere uymuyorsa cihaz hiç denenmeden sorun çıkar.
  function misfit(job, b) {
    if ((b.cikti === 'ar' && b.govde !== 'gozluk') || (b.cikti === 'vr' && b.govde !== 'baslik')) return 'E_MERCEK';
    if (job.private && b.algilayici === 'kamera') return 'E_GIZLI';
    return null;
  }
  const reading = (job, b, evId) => {
    const s = job.sense[b.algilayici];
    if (!s) return 'off';
    const r = (b.beyin === 'yz' && s.yz) || s.kural || {};
    return (r.on || []).includes(evId) ? 'on' : (r.vague || []).includes(evId) ? 'vague' : 'off';
  };
  // Aynı algılayıcı yapay zekâ ile bu olayı doğru ayırırdı: suç beyindedir, değilse algılayıcıdadır.
  const brainFault = (job, b, ev) => {
    const s = job.sense[b.algilayici];
    if (b.beyin !== 'kural' || !s || !s.yz) return false;
    return (s.yz.on || []).includes(ev.id) === ev.want && !(s.yz.vague || []).includes(ev.id);
  };
  function one(job, b, ev) {
    const out = (r, code = null) => ({ id: ev.id, day: ev.day, r, code });
    if (ev.day * drain(b) > capacity(job, b)) return out('dead', b.guc === 'priz' ? 'E_PRIZ' : 'E_PIL');
    if (ev.memory) return b.hafiza !== ev.memory ? out('nomemory', 'E_HAFIZA') : b.baglanti !== 'ag' ? out('nomemory', 'E_HAFIZA') : out('right');
    // Üstte taşınmayan hareket algılayıcısı kimsenin düşüşünü sezemez.
    if (b.govde === 'kutu' && job.worn && b.algilayici === 'hareket') return ev.want ? out('away', 'E_YER') : out('quiet');
    if (b.govde === 'kutu' && ev.away) return ev.want ? out('away', 'E_YER') : out('quiet');
    // Sanal gerçeklik başlığı gerçek salonu kapatır: yürürken sıraya toslar, iskelet de görünmez.
    if (b.cikti === 'vr' && ev.walk) return out('covered', 'E_VR');
    const read = reading(job, b, ev.id), fault = () => (brainFault(job, b, ev) ? 'E_KARAR' : 'E_ALGI');
    if (read === 'vague') return out('vague', fault());
    if (read === 'off') return ev.want ? out('missed', fault()) : out('quiet');
    if (!ev.want) return out('false', fault());
    if (b.cikti === 'vr') return out('covered', 'E_VR');
    if (b.cikti === 'mesaj' && b.baglanti === 'yok') return out('nolink', 'E_BAG');
    if (b.cikti === 'mesaj' && job.far && b.baglanti !== 'ag') return out('range', 'E_MENZIL');
    if (!job.reach[b.cikti]) return out('unheard', 'E_CIKTI');
    return out('right');
  }
  function simulate(job, b) {
    const fit = misfit(job, b);
    if (fit) return { ok: false, err: fit, events: [], fit: true };
    // arrived: cihazın yaptığı şey yerine ulaştı mı (ulaşmayan mesaj sahnede telefona düşmez).
    const linked = b.cikti !== 'mesaj' || b.baglanti === 'ag' || (b.baglanti === 'kisa' && !job.far);
    const events = job.events.map((ev) => { const e = one(job, b, ev); return { ...e, arrived: e.r === 'right' || (e.r === 'false' && linked) }; });
    const bad = events.find((e) => e.code);
    return { ok: !bad, err: bad ? bad.code : null, at: bad ? bad.id : null, events, fit: false };
  }

  const CODES = ['E_MERCEK', 'E_GIZLI', 'E_PRIZ', 'E_PIL', 'E_YER', 'E_ALGI', 'E_KARAR', 'E_VR', 'E_CIKTI', 'E_BAG', 'E_MENZIL', 'E_HAFIZA', 'E_ALAN', 'E_KAVRAM'];
  const ERROR_TO_LEVEL = Object.fromEntries(CODES.map((c) => [c, LID]));

  // Tohumlu karıştırma: tepsideki doğru parça hep aynı yerde durmasın.
  function shuffle(list, seed, salt) {
    const a = list.slice();
    let x = (Math.imul((seed >>> 0) + 1, 2654435761) ^ Math.imul(salt + 1, 1597334677)) >>> 0;
    for (let i = a.length - 1; i > 0; i--) {
      x = (Math.imul(x ^ (x >>> 15), 2246822519) + 0x9e3779b9) >>> 0;
      const j = (x >>> 7) % (i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const salt = (q, slot) => Number(q.id.slice(1)) * 16 + SLOTS.indexOf(slot);
  const tray = (s, slot) => shuffle(JOBS[s.ti].tray[slot], s.seed, salt(JOBS[s.ti], slot));
  const shelf = (s) => shuffle(DEVICES, s.seed, 201);
  const visitors = (s) => shuffle(JOBS[7].visitors, s.seed, 202);
  const job = (s) => JOBS[s.ti];
  const event = (s, type, payload) => s.events.push({ type, payload: { levelId: LID, ...payload } });

  function begin(s) {
    const q = job(s);
    s.step = 'build'; s.res = null; s.tries = 0; s.hint = 0; s.dirty = false;
    s.build = q.kind === 'fair' ? {} : { ...q.fixed };
    s.bay = q.kind === 'fair' ? null : q.open[0];
    s.visit = 0; s.last = null; s.visitTries = 0;
  }
  function init(seed) {
    const s = { v: 1, seed: seed || 1, ti: 0, records: [], events: [], done: false };
    begin(s);
    s.step = 'intro';
    event(s, 'level_started', { phase: LEVELS[0].phase });
    return s;
  }
  const filled = (s) => job(s).open.every((k) => s.build[k]);
  // İpucu: rehberli işlerde hep, bağımsız işlerde iki başarısız denemeden sonra, transfer işinde hiç.
  const hintable = (s) => { const q = job(s); return !s.hint && q.kind !== 'fair' && (q.phase === 'guided' || (q.phase === 'independent' && s.tries >= 2)); };

  function actions(s) {
    const ids = [];
    if (s.done) return [];
    const q = job(s);
    if (s.step === 'intro') ids.push('start');
    else if (s.step === 'build' && q.kind === 'fair') shelf(s).forEach((d) => ids.push('give-' + d));
    else if (s.step === 'build') {
      q.open.forEach((k) => ids.push('bay-' + k));
      tray(s, s.bay).forEach((m) => { if (s.build[s.bay] !== m) ids.push('put-' + m); });
      if (hintable(s)) ids.push('hint');
      if (filled(s) && s.dirty) ids.push('test');
    } else if (s.step === 'result') ids.push(s.res.ok ? 'deliver' : 'fix');
    else if (s.step === 'shelf') AREAS.forEach((a) => ids.push('area-' + a));
    else if (s.step === 'placed') ids.push('next');
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  function finishTask(s) {
    const q = job(s);
    if (s.ti + 1 < JOBS.length) { s.ti += 1; begin(s); return; }
    s.step = 'done'; s.done = true;
    const clean = s.records.filter((r) => r.clean && r.phase !== 'guided').length;
    event(s, 'level_completed', { phase: q.phase, tasksTotal: JOBS.length, tasksCorrect: s.records.length, tasksIndependentCorrect: clean });
  }
  const answer = (s) => job(s).open.map((k) => `${k}=${s.build[k]}`).join(',');

  function apply(s, a) {
    s.events = [];
    const id = a.id, cut = id.indexOf('-'), head = cut < 0 ? id : id.slice(0, cut), arg = cut < 0 ? '' : id.slice(cut + 1);
    if (id === 'listen' || s.done) return;
    const q = job(s);
    if (id === 'start') { s.step = 'build'; return; }
    if (head === 'bay') { s.bay = arg; return; }
    if (head === 'put') {
      const slot = SLOT_OF[arg];
      s.build[slot] = arg; s.dirty = true;
      // Sıradaki boş yuvanın tepsisi kendiliğinden açılır; hepsi doluysa aynı yerde kalır.
      s.bay = q.open.find((k) => !s.build[k]) || slot;
      return;
    }
    if (id === 'hint') { s.hint = 1; event(s, 'hint_used', { taskId: q.id, hintLevel: 1 }); return; }
    if (id === 'test') {
      s.res = simulate(q, s.build); s.step = 'result'; s.tries += 1; s.dirty = false;
      event(s, 'attempt', { taskId: q.id, stepId: 'test', correct: s.res.ok, errorCode: s.res.err, hintLevel: s.hint, response: answer(s) });
      return;
    }
    if (id === 'fix') { s.step = 'build'; s.bay = q.open[0]; s.last = s.res.err; s.res = null; return; }
    if (id === 'deliver') { s.step = 'shelf'; s.last = null; return; }
    if (head === 'area') {
      const ok = q.area.includes(arg);
      event(s, 'attempt', { taskId: q.id, stepId: 'area', correct: ok, errorCode: ok ? null : 'E_ALAN', hintLevel: s.hint, response: arg });
      if (!ok) { s.last = 'E_ALAN'; s.areaMiss = true; return; }
      s.records.push({ id: q.id, phase: q.phase, clean: s.tries === 1 && !s.hint && !s.areaMiss, area: arg });
      s.areaMiss = false; s.last = null; s.step = 'placed';
      return;
    }
    if (id === 'next') { finishTask(s); return; }
    if (head === 'give') {
      const v = visitors(s)[s.visit], ok = v.ok.includes(arg);
      event(s, 'attempt', { taskId: q.id, stepId: v.id, correct: ok, errorCode: ok ? null : 'E_KAVRAM', hintLevel: 0, response: arg });
      if (!ok) { s.last = { v: v.id, d: arg, ok: false }; s.visitTries += 1; return; }
      s.last = { v: v.id, d: arg, ok: true }; s.visit += 1;
      if (s.visit < q.visitors.length) return;
      s.records.push({ id: q.id, phase: q.phase, clean: !s.visitTries });
      finishTask(s);
    }
  }

  // Doğrulama için: açık yuvaların bütün birleşimleri.
  function combos(q) {
    return q.open.reduce((list, k) => list.flatMap((b) => q.tray[k].map((m) => ({ ...b, [k]: m }))), [{ ...q.fixed }]);
  }
  const solutions = (q) => combos(q).filter((b) => simulate(q, b).ok);
  function goodList(s) {
    const q = job(s);
    if (s.done) return [];
    if (s.step === 'intro') return ['start'];
    if (s.step === 'result') return [s.res.ok ? 'deliver' : 'fix'];
    if (s.step === 'shelf') return q.area.map((a) => 'area-' + a);
    if (s.step === 'placed') return ['next'];
    if (q.kind === 'fair') return visitors(s)[s.visit].ok.map((d) => 'give-' + d);
    const sol = solutions(q)[0];
    const wrong = q.open.find((k) => s.build[k] !== sol[k]);
    if (wrong) return s.bay === wrong ? ['put-' + sol[wrong]] : ['bay-' + wrong];
    if (s.dirty) return ['test'];
    // Doğru kurulu ama denenmemiş duruma ulaşılamaz; yine de çıkış yolu olsun.
    const other = q.tray[s.bay].find((m) => m !== s.build[s.bay]);
    return ['put-' + other];
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 300) { const id = goodList(s)[0]; if (!actions(s).some((x) => x.id === id)) throw new Error(`${job(s).id} ${s.step}: ${id}`); route.push(id); apply(s, { id }); }
    return route;
  }
  // Eski ya da bozuk kayıt: oyun çökmesin, baştan başlasın.
  function validSave(s) {
    if (!s || s.v !== 1 || !Number.isInteger(s.ti) || !JOBS[s.ti] || !Array.isArray(s.records) || typeof s.build !== 'object') return false;
    if (!['intro', 'build', 'result', 'shelf', 'placed', 'done'].includes(s.step)) return false;
    const q = JOBS[s.ti];
    if (q.kind === 'fair') return s.visit >= 0 && s.visit <= q.visitors.length;
    return q.open.includes(s.bay) && Object.entries(s.build).every(([k, m]) => SLOT_OF[m] === k) && (s.step !== 'result' || !!s.res);
  }

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, CODES, SLOTS, MODULES, SLOT_OF, AREAS, JOBS, DEVICES, drain, capacity, misfit, simulate, combos, solutions,
    tray, shelf, visitors, job, filled, hintable, validSave, init, actions, apply, solve,
    goodActions: (s) => new Set(goodList(s)),
    phase: () => LID, step: (s) => ({ kind: s.step }), status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : (s.ti + (s.step === 'shelf' || s.step === 'placed' ? 0.6 : 0)) / JOBS.length),
    // Yalnız karar eylemleri etiketlenir.
    tags(s, a) {
      const q = job(s);
      if (a.id === 'test') return [`K1:${simulate(q, s.build).ok ? 'follow' : 'violate'}`];
      if (a.id.startsWith('area-')) return [`K2:${q.area.includes(a.id.slice(5)) ? 'follow' : 'violate'}`];
      if (a.id.startsWith('give-')) return [`K3:${visitors(s)[s.visit].ok.includes(a.id.slice(5)) ? 'follow' : 'violate'}`];
      return [];
    },
  };
})();
