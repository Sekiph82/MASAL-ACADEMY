// Liman görevleri 2–5: kırık rıhtım (koşarak), kaz kovalamacasındaki sayı kapıları, fener direkleri,
// levha iskeleleri. Saf kurallar (DOM yok, rastgelelik yok). Her görev: örnek → birlikte → tek başına.
(() => {
  'use strict';
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const divisors = (n) => { const out = []; for (let d = 1; d <= n; d++) if (n % d === 0) out.push(d); return out; };
  const common = (a, b) => divisors(gcd(a, b));

  // Kapı: [elma, erik, kapıdaki üç sayı]. Üçünden yalnız biri iki miktarı da tam böler.
  const GATE = (a, p, nums) => ({ a, p, nums });
  const CHASES = [
    [GATE(24, 36, [8, 6, 9]), GATE(30, 45, [15, 10, 9]), GATE(28, 42, [4, 21, 14]), GATE(32, 48, [12, 16, 24]), GATE(36, 54, [18, 12, 27])],
    [GATE(40, 60, [8, 15, 20]), GATE(27, 45, [9, 5, 27]), GATE(35, 49, [5, 7, 49]), GATE(48, 72, [24, 16, 18]), GATE(42, 56, [6, 8, 14])],
    [GATE(45, 60, [9, 15, 12]), GATE(26, 39, [2, 3, 13]), GATE(50, 75, [10, 25, 15]), GATE(44, 66, [4, 22, 6]), GATE(54, 72, [27, 8, 18])],
  ];

  // Kırık rıhtım: [1. boşluk, 2. boşluk (dm), yerdeki üç tahta demetinin boyu].
  const GAP = (x, y, nums) => ({ x, y, nums });
  const PLANK_MIN = 3;
  const CROSSINGS = [
    [GAP(24, 36, [8, 6, 9]), GAP(30, 45, [10, 5, 6]), GAP(28, 42, [4, 7, 6]), GAP(20, 30, [2, 5, 4]), GAP(30, 48, [4, 6, 10])],
    [GAP(40, 60, [8, 15, 5]), GAP(27, 45, [9, 5, 6]), GAP(36, 54, [12, 6, 8]), GAP(21, 35, [3, 7, 5]), GAP(33, 44, [3, 4, 11])],
    [GAP(45, 60, [9, 5, 4]), GAP(26, 39, [2, 3, 13]), GAP(42, 56, [6, 14, 8]), GAP(32, 48, [6, 12, 8]), GAP(50, 70, [4, 10, 7])],
  ];
  /** Demet iki boşluğu da kapatıyorsa null, yoksa hata kodu. */
  const plankError = (f, d) => (f.x % d || f.y % d ? 'E_TAHTA_TASTI' : d < PLANK_MIN ? 'E_KISA_TAHTA' : null);

  const SPECS = [
    {
      type: 'quay', phase: 'independent', need: 1, errors: ['E_TAHTA_TASTI', 'E_KISA_TAHTA'],
      example: { forks: [GAP(12, 18, [4, 6, 9])] }, guided: { forks: [GAP(18, 30, [9, 6, 3])] }, alone: CROSSINGS.map((forks) => ({ forks })),
    },
    {
      type: 'gates', phase: 'independent', need: 1, errors: ['E_TEK_SAYIYA_BAKTI', 'E_BOLMEZ'],
      example: { forks: [GATE(12, 18, [4, 6, 9])] }, guided: { forks: [GATE(16, 24, [6, 8, 16]), GATE(20, 30, [4, 15, 10]), GATE(18, 27, [6, 9, 2])] },
      alone: CHASES.map((forks) => ({ forks })),
    },
    {
      type: 'lamps', phase: 'independent', need: 2, errors: ['E_UC_BOS', 'E_SIK_DIZDI', 'E_FENER_SAYISI'],
      example: { x: 12, y: 20 }, guided: { x: 18, y: 30 },
      alone: [{ x: 35, y: 50 }, { x: 24, y: 60 }, { x: 45, y: 75 }, { x: 28, y: 42 }, { x: 40, y: 64 }, { x: 36, y: 54 }],
    },
    {
      type: 'piers', phase: 'independent', need: 2, errors: ['E_ORTAK_DEGIL', 'E_LISTE_EKSIK', 'E_YANLIS_ISKELE'],
      example: { x: 8, y: 12, plates: [1, 8, 4, 3] }, guided: { x: 12, y: 18, plates: [2, 4, 9, 6, 1, 3] },
      alone: [
        { x: 18, y: 24, plates: [4, 1, 9, 6, 12, 2, 8, 3] }, { x: 20, y: 30, plates: [6, 10, 4, 1, 15, 2, 20, 5] },
        { x: 28, y: 42, plates: [6, 14, 1, 28, 7, 4, 21, 2] }, { x: 16, y: 40, plates: [5, 8, 16, 2, 20, 1, 10, 4] },
      ],
    },
  ];
  const MAX = { lamps: 30, count: 30 };
  /** Sahnenin yeniden kurulması gereken her durumda değişen anahtar (aynı sayılarla yeniden deneme dahil). */
  const viewKey = (S) => [S.lv, S.stage, S.q, S.serial].join('|');

  /** Levhanın doğru iskelesi: 0 yalnız ilk sayıyı, 1 yalnız ikinciyi, 2 ikisini de böler. */
  const raftOf = (r, n) => (r.x % n === 0 ? (r.y % n === 0 ? 2 : 0) : 1);
  const lampCount = (r, d) => r.x / d + 1 + r.y / d + 1;

  const spec = (S) => SPECS[S.lv - 1];
  const roundOf = (S) => {
    const p = spec(S);
    return S.stage === 'example' ? p.example : S.stage === 'guided' ? p.guided : p.alone[S.q % p.alone.length];
  };
  /** Yeni tur: seçimler boş. */
  function fresh(S) {
    S.val = 1; S.part = 0; S.d = 0; S.hint = false; S.spoiled = false; S.result = null; S.sel = -1;
    S.put = S.lv && spec(S).type === 'piers' ? roundOf(S).plates.map(() => -1) : [];
    S.fork = 0; S.wrongs = 0; S.shut = []; S.miss = null; S.last = null; S.serial = (S.serial || 0) + 1;
  }
  function enter(S, lv) { S.lv = lv; S.stage = 'example'; S.q = 0; S.streak = 0; S.done = false; S.screen = 'task'; fresh(S); }

  function ids(S) {
    if (S.stage === 'example') return ['anladim'];
    const p = spec(S), hint = S.hint ? [] : ['ipucu'];
    if (p.type === 'quay') return ['tahta0', 'tahta1', 'tahta2'].concat(hint);
    if (p.type === 'gates') return ['kapi0', 'kapi1', 'kapi2'].filter((id) => !S.shut.includes(id)).concat(hint);
    if (p.type === 'piers') {
      const out = S.put.map((_, i) => `lev${i}`);
      if (S.sel >= 0) out.push('isk0', 'isk1', 'isk2');
      if (S.put.every((k) => k >= 0)) out.push('kontrol');
      return out.concat(hint);
    }
    const top = p.type === 'lamps' && S.part ? MAX.count : MAX[p.type];
    return [...(S.val > 1 ? ['az'] : []), ...(S.val < top ? ['cok'] : []), S.part ? 'getir' : 'dik', ...hint];
  }

  /** Turun gerçek sonucu. ctx: { emit, levelId }. */
  function settle(S, ctx, code, response, extra = {}) {
    const p = spec(S), ok = code === null;
    S.tries += 1;
    ctx.emit(S, 'attempt', { levelId: ctx.levelId, taskId: `${ctx.levelId}-${S.stage === 'alone' ? `T${(S.q % p.alone.length) + 1}` : 'G'}`, stepId: p.type, correct: ok, errorCode: code, hintLevel: S.hint ? 1 : 0, response: String(response) });
    if (ok) S.right += 1;
    const clean = ok && !S.hint && !S.spoiled;
    if (S.stage === 'alone') {
      if (clean) S.alone += 1;
      S.streak = clean ? S.streak + 1 : 0;
      if (S.streak >= p.need && !S.done) { S.done = true; ctx.emit(S, 'level_completed', { levelId: ctx.levelId, phase: p.phase, tasksTotal: S.tries, tasksCorrect: S.right, tasksIndependentCorrect: S.alone }); }
    }
    S.result = { ok, code, tried: S.spoiled || S.hint, ...extra };
    S.screen = 'result';
  }

  function apply(S, id, ctx) {
    if (S.screen === 'result') {
      if (id !== 'devam') return;
      if (S.done) { S.screen = 'done'; return; }
      // Birlikte yapılan tur doğru olana dek aynı kalır; tek başına turda her seferinde yeni sayılar gelir.
      if (S.stage === 'guided') { if (S.result.ok) { S.stage = 'alone'; S.q = 0; } }
      else S.q += 1;
      S.screen = 'task'; fresh(S); return;
    }
    if (S.screen !== 'task' || !ids(S).includes(id)) return;
    if (id === 'anladim') { S.stage = 'guided'; fresh(S); return; }
    if (id === 'ipucu') { S.hint = true; ctx.emit(S, 'hint_used', { levelId: ctx.levelId, taskId: ctx.levelId, hintLevel: 1 }); return; }
    const p = spec(S), r = roundOf(S);
    if (id === 'az') { S.val -= 1; return; }
    if (id === 'cok') { S.val += 1; return; }
    if (id.startsWith('tahta')) {
      const f = r.forks[S.fork], k = Number(id.slice(5)), d = f.nums[k], code = plankError(f, d);
      S.last = { fork: S.fork, k, d };
      // Yanlış demet: tahta devrilir, kaz yetişir; koşu baştan (birlikte aynı sayılar, tek başına yenileri).
      if (code) return settle(S, ctx, code, d, { caught: true, d, x: f.x, y: f.y, fork: S.fork });
      S.fork += 1;
      if (S.fork >= r.forks.length) { S.fork = r.forks.length - 1; return settle(S, ctx, null, d, { d, x: f.x, y: f.y, fork: S.fork, forks: r.forks.length }); }
      return;
    }
    if (id === 'dik') {
      const d = S.val;
      if (r.x % d || r.y % d) return settle(S, ctx, 'E_UC_BOS', d, { d });
      if (d < gcd(r.x, r.y)) return settle(S, ctx, 'E_SIK_DIZDI', d, { d });
      S.d = d; S.part = 1; S.val = 1; return; // Aralık doğru: şimdi fener sayısı.
    }
    if (id === 'getir') return settle(S, ctx, S.val === lampCount(r, S.d) ? null : 'E_FENER_SAYISI', S.val, { d: S.d, n: S.val });
    if (id.startsWith('lev')) { S.sel = Number(id.slice(3)); return; }
    if (id.startsWith('isk')) {
      S.put[S.sel] = Number(id.slice(3));
      S.sel = S.put.indexOf(-1); // sıradaki boş levha hazır seçilir
      return;
    }
    if (id === 'kontrol') {
      const wrong = r.plates.map((n, i) => [n, S.put[i]]).filter(([n, k]) => raftOf(r, n) !== k);
      const code = !wrong.length ? null : wrong.some(([n, k]) => k === 2) ? 'E_ORTAK_DEGIL' : wrong.some(([n]) => raftOf(r, n) === 2) ? 'E_LISTE_EKSIK' : 'E_YANLIS_ISKELE';
      return settle(S, ctx, code, S.put.join(''), { wrong: wrong.map(([n]) => n), list: common(r.x, r.y) });
    }
    if (id.startsWith('kapi')) {
      const f = r.forks[S.fork], n = f.nums[Number(id.slice(4))];
      const ok = f.a % n === 0 && f.p % n === 0;
      if (!ok) {
        const code = f.a % n === 0 || f.p % n === 0 ? 'E_TEK_SAYIYA_BAKTI' : 'E_BOLMEZ';
        S.wrongs += 1; S.spoiled = true; S.streak = 0; S.shut.push(id);
        S.miss = { n, a: f.a, p: f.p, code };
        // İkinci yanlış kapıda kaz yetişir: kovalamaca yeni sayılarla baştan.
        if (S.wrongs >= 2) return settle(S, ctx, code, n, { caught: true, ...S.miss });
        ctx.emit(S, 'attempt', { levelId: ctx.levelId, taskId: `${ctx.levelId}-K${S.fork + 1}`, stepId: 'kapi', correct: false, errorCode: code, hintLevel: S.hint ? 1 : 0, response: String(n) });
        S.tries += 1; return;
      }
      S.fork += 1; S.shut = []; S.miss = null;
      if (S.fork >= r.forks.length) { S.fork = r.forks.length - 1; return settle(S, ctx, null, n, { forks: r.forks.length, wrongs: S.wrongs }); }
    }
  }

  /** Doğrulayıcının doğru oyuncusu. */
  function bot(S) {
    if (S.screen === 'result') return 'devam';
    if (S.stage === 'example') return 'anladim';
    const p = spec(S), r = roundOf(S);
    if (p.type === 'quay') { const f = r.forks[S.fork]; return `tahta${f.nums.findIndex((d) => !plankError(f, d))}`; }
    if (p.type === 'gates') { const f = r.forks[S.fork]; return `kapi${f.nums.findIndex((n) => f.a % n === 0 && f.p % n === 0)}`; }
    if (p.type === 'piers') {
      const bad = r.plates.findIndex((n, i) => S.put[i] !== raftOf(r, n));
      if (bad < 0) return 'kontrol';
      return S.sel === bad ? `isk${raftOf(r, r.plates[bad])}` : `lev${bad}`;
    }
    const want = p.type === 'lamps' && S.part ? lampCount(r, S.d) : gcd(r.x, r.y);
    return S.val < want ? 'cok' : S.val > want ? 'az' : S.part ? 'getir' : 'dik';
  }

  window.GOREV = { SPECS, MAX, CHASES, CROSSINGS, PLANK_MIN, plankError, viewKey, gcd, common, raftOf, lampCount, spec, roundOf, fresh, enter, ids, apply, bot };
})();
