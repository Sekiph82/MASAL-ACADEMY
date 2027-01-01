// Termal Mühendis (G06-02-18) — öğrenme ve oyun akışı. DOM yok. Sürüş surus.js'te, yamaç dunya.js'te.
// Kazanım: FB.6.5.1 (ısının maddeleri genleştirip büzdüğüne dair gözleme dayalı tahmin).
(() => {
  'use strict';
  const ID = 'G06-02-18';
  const SU = () => window.SURUS;
  const FREE_SECONDS = 600; // her biten seviyeden sonra 10 dakika serbest iniş
  const I = () => window.ISLER;
  const lid = (no) => `${ID}-L${String(no).padStart(2, '0')}`;
  const JOBS = window.ISLER.JOBS;
  const LEVELS = JOBS.map((j, i) => ({ id: lid(i + 1), no: i + 1, phase: j.phase, errors: j.errors, job: j.id }));
  const ERROR_TO_LEVEL = Object.fromEntries(LEVELS.flatMap((l) => l.errors.map((e) => [e, l.id])));
  const TICKS = 8; // doğrulayıcı/klavye için bir eylem adımı (saniyenin yaklaşık yedide biri)

  const emit = (S, type, payload) => { S.events.push({ type, payload }); if (S.events.length > 40) S.events.shift(); };
  const level = (S) => LEVELS[S.li];
  const job = (S) => JOBS[S.li];
  const cond = (S) => job(S).conds[S.q % job(S).conds.length];
  // Sınav seviyesinde ilk deneme yardımsızdır.
  // Sınavda yardım yalnız iki başarısız denemeden sonra gelir (ve o tur sayılmaz).
  // Üç tur: 2 = deneme kaydı ve ipucu görünür, 1 = yalnız kısa hatırlatma, 0 = tek başına. Yanlış cevap yardımı geri getirir.
  const help = (S) => (job(S).phase === 'exam' ? (S.fails >= 2 ? 1 : 0) : Math.min(2, Math.max(0, 2 - S.round) + S.fails));
  // Görev kimliği koşulu gösterir; yeniden açılan seviye kaldığı yerden sonraki koşulla başlar.
  const SAVE_V = 7;
  const int = (x, lo, hi, other) => (Number.isInteger(x) && x >= lo && x <= hi ? x : other);
  const ROUNDS = 8;
  /** Kayıttaki tur bilgisi: yalnız tutarlı sayılar kabul edilir. */
  function progressOf(p) {
    const round = int(p?.round, 1, ROUNDS, 0), st = p?.stats;
    if (!round) return null;
    const tasks = int(st?.tasks, 0, 999, round), ok = int(st?.ok, 0, tasks, 0);
    return { round, stats: { tasks, ok, alone: int(st?.alone, 0, ok, 0) } };
  }
  /**
   * Cihazdan gelen kayıt: her alan tek tek doğrulanır, bozuk alan atılır ve oyun her zaman menüden açılır
   * (sürüş ya da sığınak durumu geri yüklenmez; biten seviyeler, tur sayısı ve serbest süre korunur).
   */
  function migrate(snap) {
    if (!snap || typeof snap !== 'object' || !Array.isArray(snap.done)) return null;
    const seed = int(snap.seedNo, 1, 4294967295, 1), S = init(seed);
    S.done = LEVELS.map((_, i) => snap.done[i] === true);
    S.used = LEVELS.map((_, i) => int(snap.used?.[i], 0, 1e6, S.used[i]));
    for (let i = 0; i < LEVELS.length; i++) { const p = !S.done[i] && progressOf(snap.prog?.[i]); if (p) S.prog[i] = p; }
    // Eski yapıların kaydı: yarım kalan seviyenin turu buradan alınır.
    const li = int(snap.li, 0, LEVELS.length - 1, -1);
    if (snap.screen !== 'menu' && li >= 0 && !S.done[li] && !S.prog[li]) { const p = progressOf(snap); if (p) S.prog[li] = p; }
    S.free = Number.isFinite(snap.free) ? Math.max(0, Math.min(FREE_SECONDS, snap.free)) : 0;
    S.coached = snap.coached === true || S.done[0] || !!S.prog[0];
    S.best = int(snap.best, 0, 1e9, 0); S.runs = int(snap.runs, 0, 1e9, 0);
    return { _rng: int(snap._rng, 0, 4294967295, seed), seed: int(snap.seed, 1, 4294967295, seed), turn: int(snap.turn, 0, 1e9, 0), log: [], ...S };
  }
  const taskId = (S) => `${level(S).id}-T${(S.q % job(S).conds.length) + 1}`;
  const unlocked = (S) => Math.min(LEVELS.length, S.done.lastIndexOf(true) + 2);
  const answer = (S) => {
    const j = job(S), v = S.gap;
    if (j.type === 'order') return I().digits(v, 4, 3).filter(Boolean).map((d) => cond(S).set[d - 1]).join('-');
    if (j.type === 'sec') return I().digits(v, 5, 2).join('-');
    if (j.type === 'uc') return I().digits(v, 32, 3).join('-');
    if (j.type === 'esle') return I().digits(v, 5, 3).join('-');
    if (j.type === 'istasyon') return I().digits(v, 4, 2).join('-');
    if (j.type === 'ocak') return I().digits(v, 4, 3).join('-');
    if (j.type === 'boru') return I().digits(v, 3, 8).join('');
    if (j.type === 'ciz') return I().digits(v, 16, 2).map((x) => x - 4).join('-');
    if (j.type === 'onar' || j.type === 'kanit') return I().digits(v, 2, 6).join('');
    if (j.type === 'mesale') return I().digits(v, 13, 2).join('-');
    if (j.type === 'tek') return I().digits(v, 12, 2).join('-');
    if (j.type === 'son') return I().digits(v, 4, 4).join('');
    return String(v);
  };

  function init(seed) {
    return { v: SAVE_V, prog: {}, falls: 0, coached: false, screen: 'menu', li: 0, round: 0, q: 0, fails: 0, step: 'tahmin', sample: 0, gap: 0, guess: null, w: null, built: null, rideFails: 0, set: 0, miss: false, g: 0, done: LEVELS.map(() => false), used: LEVELS.map(() => seed - 1), asked: false, place: 0, tried: 0, hand: -1, stats: { tasks: 0, ok: 0, alone: 0 }, free: 0, runs: 0, best: 0, seedNo: seed, events: [], note: null, why: null, wrong: null, finished: false };
  }

  function startLevel(S, li) {
    const p = S.prog[li];
    S.li = li; S.round = p ? p.round : 0; S.q = S.used[li]; S.fails = 0; S.sample = 0; S.rideFails = 0; S.falls = 0; S.built = null; S.wrong = null; S.stats = p ? { ...p.stats } : { tasks: 0, ok: 0, alone: 0 }; S.note = null;
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
    S.screen = 'ride'; S.w = li === 0 && !S.coached ? SU().make('okul', { coach: true }) : SU().make(job(S).course);
  }
  function toShelter(S) {
    const j = job(S);
    S.used[S.li] = S.q + 1;
    if (S.round) S.prog[S.li] = { round: S.round, stats: { ...S.stats } };
    S.screen = 'shelter'; S.w = null; S.built = null; S.rideFails = 0; S.gap = j.start(); S.look = 0; S.tried = 0; S.asked = false; S.place = 0; S.tried = 0; S.hand = -1; S.guess = null; S.note = null; S.wrong = null; S.wrongAsk = null;
    S.set = 0; S.miss = false;
    S.step = S.round === 0 && j.predict && S.sample < j.observe[j.observe.length - 1] ? 'tahmin' : 'ayar';
    // Art arda yanlışta önce küçük yönlendirmeli adım.
    if (j.guide && S.fails >= 2 && S.step === 'ayar') { S.step = 'rehber'; S.g = S.q; }
  }
  const guideCase = (S) => job(S).guide.cases[S.g % job(S).guide.cases.length];
  /** Kurulanlar hazır mı: limanda üç işin üçü de ayarlanmış olmalı. */
  const ready = (S) => job(S).ready(S.gap) && (job(S).type !== 'tek' || S.tried === 3) && (job(S).type !== 'uc' || S.set === 7) && (job(S).type !== 'istasyon' || S.set >= job(S).hits);
  function build(S) {
    const j = job(S), c = cond(S), code = j.judge(c, S.gap), ok = code === null;
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'kur', correct: ok, errorCode: code, hintLevel: help(S), response: answer(S) });
    // Doğru da yanlış da yola çıkılır: sonucu iniş gösterir.
    S.built = { built: S.gap, ok, hint: help(S), code, why: ok ? null : j.fault(c, S.gap) };
    cross(S);
  }
  // Aynı seviyede üç düşüşten sonra sürüş kolaylaşır: yavaşlar, pencereler genişler, güvenli yol çizilir. Kül kalkmaz.
  const ease = (S) => S.falls >= 3;
  const carried = (S) => S.falls >= 5;
  const cross = (S) => {
    const C = window.DUNYA.COURSES[job(S).course], why = S.built.why;
    S.screen = 'ride';
    S.w = SU().make(C.id, { ease: ease(S), s: C.shelter + 1, v: 19, gap: 34, heat: job(S).id === 'bidon' ? 2 : 0, built: true, fault: why, bridge: C.bridge ? { ok: S.built.ok, under: why !== 'aralik' && why !== 'ray_genis' && why !== 'tel_sarkik', why } : null });
  };

  /** Doğru kurulan yapıdan geçiş (ya da üç düşüşten sonra ders sayılır). */
  function passed(S) {
    S.stats.tasks += 1; S.stats.ok += 1;
    const alone = S.built.hint === 0;
    if (alone) S.stats.alone += 1;
    if (S.round === 0) emit(S, 'tutorial_completed', { levelId: level(S).id });
    S.w = null;
    // Ustalık: yardımsız ve farklı koşullu ikinci görev de gerekir (sınavda da). Şansla bulunabilen işlerde iki yardımsız görev.
    if (alone && (job(S).phase === 'exam' || job(S).twice ? S.stats.alone >= 2 : true) && (job(S).phase === 'exam' || S.round >= 2)) {
      S.done[S.li] = true; delete S.prog[S.li]; S.free = FREE_SECONDS; S.screen = 'done';
      emit(S, 'level_completed', { levelId: level(S).id, phase: level(S).phase, tasksTotal: S.stats.tasks, tasksCorrect: S.stats.ok, tasksIndependentCorrect: S.stats.alone });
      return;
    }
    S.screen = 'passed';
  }

  function settle(S) {
    const w = S.w;
    if (!w) return;
    if (S.screen === 'free') {
      if (w.crash || w.end) { S.best = Math.max(S.best, Math.round(w.score)); S.why = w.crash; S.screen = 'freeOver'; }
      return;
    }
    const C = window.DUNYA.COURSES[w.c];
    // Alıştırma yamacı bitince gerçek iniş başlar.
    if (w.coach) { if (w.end) { S.coached = true; S.w = SU().make(job(S).course); } return; }
    if (w.crash) {
      S.why = w.crash; S.falls += 1;
      if (S.built && S.built.ok) S.rideFails += 1;
      S.screen = 'crash';
    } else if (!S.built && w.s >= C.shelter) toShelter(S);
    else if (S.built && w.end) {
      // Yanlış kurulan yapı hiçbir yoldan geçilmiş sayılmaz.
      if (S.built.ok) passed(S); else { S.why = S.built.why; S.screen = 'crash'; }
    }
  }

  function tik(S, input) {
    if (!S.w || (S.screen !== 'ride' && S.screen !== 'free')) return;
    SU().tick(S.w, input);
    if (S.screen === 'free') { S.free = Math.max(0, S.free - SU().DT); if (S.free === 0 && !S.w.crash) S.w.end = true; }
    settle(S);
  }

  /** Düşüşten sonra: nereden devam edilir. Her zaman son sığınaktan, hemen. */
  function resume(S) {
    if (S.built && !S.built.ok) {
      // Yapı yanlış kurulmuştu: koşul değişir, yeniden kurulur.
      S.fails += 1; S.q += 1; if (!S.built.ok) S.stats.tasks += 1; // yanlış kurulan görev de denenen görevdir
      return toShelter(S);
    }
    if (!S.built) {
      // Sığınaktan önceki yamaçta art arda düşen çocuk beşinci düşüşten sonra sığınağa götürülür.
      if (carried(S)) { toShelter(S); S.note = 'tasindi'; return; }
      S.screen = 'ride'; S.w = SU().make(job(S).course, { ease: ease(S) }); return;
    }
    // Kurulum doğruydu, sürüşte düşüldü: üçüncü düşüşte ders sayılır, ilerleme kaybolmaz.
    if (S.rideFails >= 3) { S.note = 'sayildi'; return passed(S); }
    cross(S);
  }
  function nextRound(S) { S.round += 1; S.q += 1; S.fails = 0; toShelter(S); }

  const RIDE = ['sol', 'sag', 'egil', 'zipla', 'hiz', 'tut'];
  /** Deneyin son gözlemi ekranda: çocuk okuyup kendisi geçer. */
  const seen = (S) => S.sample === job(S).observe[job(S).observe.length - 1];
  function ids(S) {
    switch (S.screen) {
      case 'menu': return [...LEVELS.slice(0, unlocked(S)).map((l) => `level-${l.no}`), ...(S.free > 0 ? ['serbest'] : []), ...(S.done[0] ? ['bitir'] : []), 'bekle'];
      case 'ride': case 'free': return [...RIDE, 'geri', 'bekle'];
      case 'shelter': {
        if (S.step === 'tahmin') return ['tahmin-uzar', 'tahmin-kisalir', 'tahmin-ayni', 'geri', 'bekle'];
        if (S.step === 'deney') return [seen(S) ? 'anladim' : 'isit', 'geri', 'bekle'];
        if (S.step === 'yanlis') return ['yeniden', 'geri', 'bekle'];
        if (S.step === 'sor') return [...Array.from({ length: job(S).ask.n }, (_, i) => `sor-${i}`), 'geri', 'bekle'];
        if (S.step === 'rehber') return [...Array.from({ length: job(S).guide.n }, (_, i) => `rehber-${i}`), 'geri', 'bekle'];
        return [...builds(S), ...(ready(S) ? ['yola-cik'] : job(S).type === 'uc' ? ['eksik'] : []), 'geri', 'bekle'];
      }
      case 'crash': return ['devam', 'geri', 'bekle'];
      case 'passed': return ['devam', 'geri', 'bekle'];
      case 'done': return ['serbest', ...(S.li + 1 < LEVELS.length ? [`level-${S.li + 2}`] : []), 'geri', 'bekle'];
      // Süre bitince yeni 10 dakika ancak bir seviye oynanarak açılır.
      case 'freeOver': return [...(S.free > 0 ? ['serbest'] : [`level-${S.li + 1}`]), ...(unlocked(S) !== S.li + 1 || S.free > 0 ? [`level-${unlocked(S)}`] : []), 'geri', 'bekle'];
      default: return [];
    }
  }
  /** Kurduktan sonraki "neden / hangisi" sorusu. Seçenek sırası koşulla döner; doğru metin işe ve koşula göredir. */
  const askForm = (S) => (job(S).ask.variants ? S.q % job(S).ask.variants : 0);
  const askRight = (S) => { const a = job(S).ask; return a.keys ? a.keys[askForm(S)] : a.right ? a.right(cond(S)) : 0; };
  const askText = (S, i) => (i + S.q) % job(S).ask.n;
  function answerWhy(S, i) {
    const text = askText(S, i), ok = text === askRight(S), code = [].concat(job(S).ask.code)[askForm(S) % [].concat(job(S).ask.code).length];
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'neden', correct: ok, errorCode: ok ? null : code, hintLevel: help(S), response: String(text) });
    if (ok) { S.asked = true; S.step = 'ayar'; return build(S); }
    S.wrong = code; S.wrongAsk = job(S).ask.keys ? askForm(S) : null; S.step = 'yanlis'; S.fails += 1; S.stats.tasks += 1;
  }
  /** Elde olan araçlar: 0 sıcak su, 1 buz. */
  const tools = (S) => (cond(S).only === undefined ? [0, 1] : [cond(S).only]);
  /** Sığınakta cevabı değiştiren eylemler: her iş türünün kendi dokunuşu. */
  function builds(S) {
    const j = job(S), v = S.gap;
    if (j.type === 'mark') return [...(v < j.max ? ['aralik-arti'] : []), ...(v > j.min ? ['aralik-eksi'] : [])];
    if (j.type === 'pick') return ['pick-0', 'pick-1', 'pick-2'];
    if (j.type === 'order') { const d = I().digits(v, 4, 3); return [...[0, 1, 2].filter((i) => !d.includes(i + 1)).map((i) => `sira-${i}`), ...(v ? ['sil'] : [])]; }
    // Önce ibrik ya da buz ele alınır, sonra bir parçaya bırakılır.
    if (j.type === 'nokta') return Array.from({ length: j.max }, (_, i) => `yer-${i + 1}`);
    if (j.type === 'esle') return ['al-0', 'al-1', 'al-2', ...(S.hand < 0 ? [] : [0, 1, 2, 3].map((k) => `koy-${k}`))];
    // İstasyon: parçayı al, yerine götür; ikisi de yerindeyse çekiçle.
    if (j.type === 'istasyon') return ['al-0', 'al-1', ...(S.hand < 0 ? [] : [0, 1, 2].map((k) => `koy-${k}`)), ...(j.ready(v) && S.set < j.hits ? ['cak'] : [])];
    if (j.type === 'ocak') return ['al-0', 'al-1', 'al-2', ...(S.hand < 0 ? [] : ['koy-0', 'koy-1']), 'ocak-1', 'ocak-2', 'ocak-3'];
    if (j.type === 'boru') return Array.from({ length: 8 }, (_, i) => `parca-${i}`);
    if (j.type === 'ciz') return I().digits(v, 16, 2).flatMap((x, i) => [...(x - 4 < j.hi ? [`uz-${i}-arti`] : []), ...(x - 4 > j.lo ? [`uz-${i}-eksi`] : [])]);
    if (j.type === 'onar') return Array.from({ length: 6 }, (_, i) => `onar-${i}`);
    if (j.type === 'kanit') return Array.from({ length: 6 }, (_, i) => i).filter((i) => v & (1 << i) || I().digits(v, 2, 6).reduce((a, b) => a + b, 0) < 2).map((i) => `kart-${i}`);
    // Önce araç ele alınır, sonra bir parçada basılı tutulur: her saniye bir adım.
    if (j.type === 'mesale') return [...mTools(S).map((k) => `al-${k}`), ...(S.hand < 0 ? [] : [0, 1].flatMap((i) => (cond(S).items[i].only === undefined || cond(S).items[i].only === S.hand ? [`isla-${i}-0`, `isla-${i}-1`] : [])))];
    if (j.type === 'tek') return [...I().digits(v, 12, 2).flatMap((x, i) => [...(x < j.hi ? [`ara-${i}-arti`] : []), ...(x > 0 ? [`ara-${i}-eksi`] : [])]), 'bak-0', 'bak-1'];
    if (j.type === 'son') return [0, 1, 2, 3].flatMap((i) => [1, 2, 3].map((d) => `yon-${i}-${d}`));
    if (j.type === 'sec') return [...tools(S).map((k) => `al-${k}`), ...(S.hand < 0 ? [] : [0, 1].flatMap((i) => [0, 1].map((p) => `sec-${i}-${p + 2 * S.hand}`)))];
    // Liman: üç ayrı yer; yalnız yanında durulan nesne ayarlanır ve denenir.
    const d = I().digits(v, 32, 3), i = S.place, [lo, hi] = j.limits[i];
    return [...(d[i] < hi ? [`uc-${i}-arti`] : []), ...(d[i] > lo ? [`uc-${i}-eksi`] : []), ...[0, 1, 2].filter((p) => p !== i).map((p) => `git-${p}`), ...(S.tried >> i & 1 ? [] : ['dene'])];
  }
  const mTools = (S) => [0, 1].filter((k) => cond(S).items.some((x) => x.only === undefined || x.only === k));
  /** Bir kurma eyleminden sonraki cevap değeri. */
  function change(S, id) {
    const j = job(S), [kind, a, b] = id.split('-'), n = Number(a);
    if (kind === 'yer') return n;
    if (kind === 'uz') { const d = I().digits(S.gap, 16, 2); d[n] = Math.max(j.lo + 4, Math.min(j.hi + 4, d[n] + (b === 'arti' ? 1 : -1))); return I().pack(d, 16); }
    if (kind === 'onar' || kind === 'kart') return S.gap ^ (1 << n);
    // Aynı parçada aynı araçla tutmayı sürdürmek saniyeyi artırır; üçten sonra baştan.
    if (kind === 'isla') { const d = I().digits(S.gap, 13, 2), base = 1 + Number(b) * 6 + S.hand * 3; d[n] = d[n] >= base && d[n] < base + 2 ? d[n] + 1 : base; return I().pack(d, 13); }
    if (kind === 'ara') { const d = I().digits(S.gap, 12, 2); d[n] = Math.max(0, Math.min(j.hi, d[n] + (b === 'arti' ? 1 : -1))); return I().pack(d, 12); }
    if (kind === 'yon') { const d = I().digits(S.gap, 4, 4); d[n] = Number(b); return I().pack(d, 4); }
    // Elde tutulan kiriş, parça ya da çubuk yerine konur.
    if (kind === 'koy') {
      if (j.type === 'esle') { const d = I().digits(S.gap, 5, 3); d.forEach((x, i) => { if (x === n) d[i] = 4; }); d[S.hand] = n; return I().pack(d, 5); }
      if (j.type === 'istasyon') { const d = I().digits(S.gap, 4, 2); d[S.hand] = n; return I().pack(d, 4); }
      const d = I().digits(S.gap, 4, 3); d[n] = S.hand; return I().pack(d, 4);
    }
    // Aynı sayıya yeniden dokunmak son ocağı söndürür.
    if (kind === 'ocak') { const d = I().digits(S.gap, 4, 3); d[2] = d[2] === n ? n - 1 : n; return I().pack(d, 4); }
    if (kind === 'parca') { const d = I().digits(S.gap, 3, 8); d[n] = (d[n] + 1) % 3; return I().pack(d, 3); }
    if (kind === 'aralik') return Math.max(j.min, Math.min(j.max, S.gap + (a === 'arti' ? 1 : -1)));
    if (kind === 'pick') return Number(a);
    if (kind === 'sil') return 0;
    if (kind === 'sira') { const d = I().digits(S.gap, 4, 3); d[d.indexOf(0)] = Number(a) + 1; return I().pack(d, 4); }
    if (kind === 'sec') { const d = I().digits(S.gap, 5, 2); d[a] = Number(b); return I().pack(d, 5); }
    const d = I().digits(S.gap, 32, 3), [lo, hi] = j.limits[a];
    d[a] = Math.max(lo, Math.min(hi, d[a] + (b === 'arti' ? 1 : -1)));
    return I().pack(d, 32);
  }
  const actions = (S) => ids(S).map((id) => (id === 'bekle' ? { id, idle: true } : { id }));

  function apply(S, act) {
    const id = act.id;
    if (S.screen === 'ride' || S.screen === 'free') {
      if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
      const input = { x: id === 'sol' ? -0.7 : id === 'sag' ? 0.7 : 0, egil: id === 'egil', zipla: id === 'zipla', hiz: id === 'hiz', tut: id === 'tut' };
      for (let i = 0; i < TICKS && (S.screen === 'ride' || S.screen === 'free'); i++) tik(S, input);
      return;
    }
    if (id === 'bekle') return;
    if (id === 'geri') { S.screen = 'menu'; S.w = null; return; }
    if (id === 'bitir') { S.finished = true; return; }
    if (id.startsWith('level-')) return startLevel(S, Number(id.slice(6)) - 1);
    if (id === 'serbest') { S.runs += 1; S.screen = 'free'; S.w = SU().make('serbest'); return; }
    if (id === 'devam') return S.screen === 'passed' ? nextRound(S) : resume(S);
    if (id === 'yeniden') { S.q += 1; const f = S.fails; toShelter(S); S.fails = f; return; }
    if (id.startsWith('tahmin-')) {
      const ok = id.slice(7) === job(S).predict;
      emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'yon', correct: ok, errorCode: ok ? null : level(S).errors[0], hintLevel: help(S), response: id.slice(7) });
      S.guess = id.slice(7); S.step = 'deney';
      if (!ok) S.fails += 1;
      return;
    }
    if (id === 'isit') { const steps = job(S).observe; S.sample = steps[Math.min(steps.length - 1, steps.indexOf(S.sample) + 1)]; return; }
    if (id === 'anladim') { S.step = 'ayar'; return; }
    if (id === 'eksik') { S.miss = true; return; }
    if (id.startsWith('rehber-')) {
      const ok = Number(id.slice(7)) === job(S).guide.right(guideCase(S));
      emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId: 'rehber', correct: ok, errorCode: ok ? null : job(S).ask.code, hintLevel: help(S), response: id.slice(7) });
      if (ok) { S.step = 'ayar'; S.miss = false; } else { S.miss = true; S.g += 1; }
      return;
    }
    if (id === 'yola-cik') {
      if (job(S).ask && !S.asked) { S.step = 'sor'; return; }
      return build(S);
    }
    if (id.startsWith('al-')) { S.hand = Number(id.slice(3)); return; }
    if (id.startsWith('git-')) { S.place = Number(id.slice(4)); return; }
    if (id === 'dene') { S.tried |= 1 << S.place; return; }
    if (id.startsWith('bak-')) { S.look = Number(id.slice(4)) + 1; S.tried |= S.look; return; }
    if (id === 'cak') { S.set += 1; return; }
    if (id.startsWith('sor-')) return answerWhy(S, Number(id.slice(4)));
    if (id.startsWith('uc-')) S.set |= 1 << Number(id.split('-')[1]);
    S.gap = change(S, id);
    // Konan parça elden çıkar; yeri değişen parçanın çekiçlemesi yeniden yapılır.
    if (id.startsWith('koy-')) { S.hand = -1; if (job(S).type === 'istasyon') S.set = 0; }
  }

  /** Doğru cevaba götüren sıradaki kurma eylemi. */
  function solve(S) {
    const j = job(S), want = j.right(cond(S)), D = I().digits;
    if (S.step === 'sor') return `sor-${(askRight(S) - (S.q % j.ask.n) + j.ask.n) % j.ask.n}`;
    if (S.step === 'rehber') return `rehber-${j.guide.right(guideCase(S))}`;
    if (S.gap === want && ready(S)) return 'yola-cik';
    // Limanda doğru değerde olsa bile her iş bir kez ayarlanmış sayılmalı.
    const apart = (base, n) => { const d = D(S.gap, base, n), w = D(want, base, n), i = d.findIndex((x, k) => x !== w[k]); return { i, d: d[i], w: w[i] }; };
    if (j.type === 'ciz') { const a = apart(16, 2); return `uz-${a.i}-${a.d < a.w ? 'arti' : 'eksi'}`; }
    if (j.type === 'onar') return `onar-${apart(2, 6).i}`;
    if (j.type === 'kanit') { const d = D(S.gap, 2, 6), w = D(want, 2, 6), drop = d.findIndex((x, k) => x && !w[k]); return `kart-${drop >= 0 ? drop : d.findIndex((x, k) => !x && w[k])}`; }
    if (j.type === 'mesale') { const a = apart(13, 2), tool = Math.floor((a.w - 1) / 3) % 2; return S.hand === tool ? `isla-${a.i}-${Math.floor((a.w - 1) / 6)}` : `al-${tool}`; }
    if (j.type === 'tek') { if (S.gap === want) return S.tried & 1 ? 'bak-1' : 'bak-0'; const a = apart(12, 2); return `ara-${a.i}-${a.d < a.w ? 'arti' : 'eksi'}`; }
    if (j.type === 'son') { const a = apart(4, 4); return `yon-${a.i}-${a.w}`; }
    if (j.type === 'mark') return S.gap < want ? 'aralik-arti' : 'aralik-eksi';
    if (j.type === 'pick') return `pick-${want}`;
    if (j.type === 'nokta') return `yer-${want}`;
    if (j.type === 'esle' || j.type === 'istasyon') {
      const base = j.type === 'esle' ? 5 : 4, n = j.type === 'esle' ? 3 : 2, d = D(S.gap, base, n), w = D(want, base, n), i = d.findIndex((x, k) => x !== w[k]);
      return i < 0 ? 'cak' : S.hand === i ? `koy-${w[i]}` : `al-${i}`;
    }
    if (j.type === 'ocak') {
      const d = D(S.gap, 4, 3), w = D(want, 4, 3), i = [0, 1].find((k) => d[k] !== w[k]);
      return i === undefined ? `ocak-${w[2]}` : S.hand === w[i] ? `koy-${i}` : `al-${w[i]}`;
    }
    if (j.type === 'boru') { const d = D(S.gap, 3, 8), w = D(want, 3, 8); return `parca-${d.findIndex((x, k) => x !== w[k])}`; }
    if (j.type === 'order') { const d = D(S.gap, 4, 3), w = D(want, 4, 3); return d.some((x, k) => x && x !== w[k]) ? 'sil' : `sira-${w[d.indexOf(0)] - 1}`; }
    if (j.type === 'sec') { const i = D(S.gap, 5, 2).findIndex((d, k) => d !== D(want, 5, 2)[k]); const o = D(want, 5, 2)[i]; return S.hand === o >> 1 ? `sec-${i}-${o}` : `al-${o >> 1}`; }
    const d = D(S.gap, 32, 3), w = D(want, 32, 3), off = (k) => d[k] !== w[k] || !(S.set >> k & 1), i = off(S.place) ? S.place : [0, 1, 2].find(off);
    if (i !== S.place) return `git-${i}`;
    return `uc-${i}-${d[i] < w[i] ? 'arti' : 'eksi'}`;
  }

  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    if (S.screen === 'menu') { const n = S.done.indexOf(false); return n < 0 ? 'bitir' : `level-${n + 1}`; }
    if (S.screen === 'shelter') {
      if (S.step === 'tahmin') return `tahmin-${job(S).predict}`;
      if (S.step === 'deney') return seen(S) ? 'anladim' : 'isit';
      if (S.step === 'yanlis') return 'yeniden';
      return solve(S);
    }
    if (S.screen === 'ride' || S.screen === 'free') {
      const a = SU().pilot(S.w);
      if (a.zipla) return 'zipla';
      if (a.duck) return 'egil';
      if (a.hiz) return 'hiz';
      // Kesikli adımda yön: istenen dönüşle şimdiki yön arasındaki fark.
      const d = a.x * 0.58 - S.w.head;
      return d > 0.16 ? 'sag' : d < -0.16 ? 'sol' : !S.w.air && Math.abs(a.x) < 0.35 ? 'egil' : 'bekle';
    }
    if (S.screen === 'done' || S.screen === 'freeOver') return 'geri';
    return 'devam';
  }

  const RULES = {
    id: ID, LEVELS, ERROR_TO_LEVEL,
    init, actions, apply, seen, migrate, tools, tik, help, job, cond, solve, unlocked, askText, askForm, askRight, ready, carried, guideCase,
    status: (S) => (S.finished ? 'won' : 'playing'),
    progress: (S) => (S.done.filter(Boolean).length + (S.done[S.li] || S.screen === 'menu' ? 0 : Math.min(0.9, (S.round * 2 + (S.built ? 1.5 : S.screen === 'shelter' ? 1 : 0)) / 4))) / LEVELS.length,
    phase: (S) => (S.screen === 'free' || S.screen === 'freeOver' ? 'serbest' : level(S).id),
    level,
    step: (S) => ({ kind: S.screen === 'ride' || S.screen === 'free' ? 'move' : S.screen === 'shelter' ? 'choice' : 'menu' }),
    jumpTo: (S, id) => { const i = typeof id === 'number' ? id : Math.max(0, LEVELS.findIndex((l) => l.id === id)); S.done = LEVELS.map((_, k) => k < i); startLevel(S, i); return true; },
    goodActions: (S) => new Set([bot(S)]),
    bot,
    tags: (S, a) => (S.screen === 'shelter' && a.id.startsWith('tahmin-') ? [a.id === `tahmin-${job(S).predict}` ? 'K1:follow' : 'K1:violate']
      : S.screen === 'shelter' && a.id === 'yola-cik' ? [job(S).judge(cond(S), S.gap) === null ? 'K2:follow' : 'K2:violate'] : []),
    structureWitness() {
      const seed = 1;
      const H = window.GAKernel(RULES);
      H.api.reset(seed);
      const route = [];
      for (let i = 0; i < 20000 && H.api.status() === 'playing'; i++) { const a = bot(H.S); route.push(a); H.api.step(a); }
      return { version: 1, fill: ID, routes: [{ seed, actions: route }] };
    },
  };
  window.GAME_RULES = RULES;
})();
