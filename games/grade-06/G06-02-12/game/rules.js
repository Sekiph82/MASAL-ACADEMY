// Işık Dedektifi (G06-02-12) — saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// Işın hesabı optics.js'tedir (Solstice Crypt'ten taşındı). Açılar: derece, 0 = sağ, saat yönünün tersine.
// Ölçme kuralı: lamba yakılmadan önce öğrenci yolu çizer, aynayı ya da lambayı kurar. Yanlış yakıştan sonra nedeni
// bulur (1. izde cümle, sonraki izlerde doğru normali kendisi çizer) ve aynı beceri yeni bir düzenle gelir.
(() => {
  const O = window.ISIK_OPTICS;
  const GAME = 'G06-02-12';
  const C = window.ISIK_CASES;
  const COLS = 8, ROWS = 6;
  const RAY_STEP = 5, MIRROR_STEP = 15, TOL = 6, NORMAL_TOL = 10;
  // 2-20. izlerin sırası; her biri başka bir iş ister.
  const ORDER = ['back', 'gap', 'chalk', 'note', 'pair', 'rail', 'peri', 'path', 'repair', 'witness', 'data', 'fair', 'foil', 'water', 'guards', 'glare', 'hunt', 'casefile', 'lab'];
  const PHASES = ['guided', 'independent', 'independent', 'independent', 'independent', 'transfer', ...Array(12).fill('independent'), 'transfer', 'independent'];
  const LEVELS = PHASES.map((phase, i) => ({ id: `${GAME}-L${String(i + 1).padStart(2, '0')}`, n: i + 1, phase }));
  const at = (n) => LEVELS[n - 1].id;
  const ERROR_TO_LEVEL = {
    E_NORMAL: at(1), E_SURFACE: at(1), E_SAME_SIDE: at(1), E_BEHIND: at(1), E_ANGLE: at(2), E_MIRROR: at(3), E_CHECK: at(4),
    E_PATH: at(7), E_WHICH: at(10), E_DATA: at(12), E_FAIR: at(13), E_SCATTER: at(14), E_WHO: at(16), E_SORT: at(18),
  };

  // ============================================================ İÇERİK
  // help: turun baştan açık yardımı (normal ya da açıölçer görünür). Vaka izlerinde ikinci tur durumu değiştirir.
  const PLAN = [
    [{ k: 'ornek', task: 'IZ-ORNEK' }, { k: 'tahmin', task: 'IZ-TAHMIN', place: 'firin' }, { k: 'normal', task: 'IZ-NORMAL', place: 'saat' }, { k: 'kur', task: 'IZ-KUR', place: 'kediler' }],
    ...ORDER.map((k) => [{ k, task: C.CASES[k].task, help: 1 }, { k, task: C.CASES[k].task }]),
  ];
  const AIM = ['tahmin', 'normal'];
  const BUILD = ['kur'];

  const along = (p, a, d) => [p[0] + O.vec(a).x * d, p[1] + O.vec(a).y * d];
  // Tek ayna: in = ışığın gidiş yönü, i = gelme açısı, s = gelen ışının normalin hangi yanında olduğu, H = aynadaki nokta.
  const single = (dirIn, i, s, H) => {
    const normal = O.norm(dirIn + 180 + s * i);
    return { in: dirIn, i, theta: O.norm(normal - 90) % 180, normal, out: O.norm(dirIn + 180 + 2 * s * i), H };
  };
  const VARIANTS = {
    tahmin: [single(0, 30, -1, [4, 3]), single(270, 60, 1, [4.6, 2.6]), single(180, 35, -1, [3, 2]), single(0, 60, 1, [3, 1.5])],
    normal: [single(90, 25, -1, [4, 1.6]), single(0, 65, 1, [3, 1.2]), single(180, 40, 1, [3.4, 3.6]), single(270, 55, -1, [2.4, 3])],
    kur: [
      { lamps: [[0, 4, 0]], m: [[3, 4], [4.73, 1]], targets: [[6.98, 2.3]], walls: [[5, 3.2]], sol: [30, 15], start: [90, 135] },
      { lamps: [[1, 0, 270]], m: [[1, 3], [3.6, 1.5]], targets: [[5.1, 4.1]], walls: [[3.05, 3.55]], sol: [150, 165], start: [60, 45] },
      { lamps: [[7, 0.8, 180]], m: [[3.8, 0.8], [1.95, 4]], targets: [[4.95, 4]], walls: [[4.4, 2.4]], sol: [30, 120], start: [120, 45] },
      { lamps: [[6, 5, 90]], m: [[6, 1.8], [3.4, 0.3]], targets: [[1.9, 2.9]], walls: [[3.95, 2.35]], sol: [120, 15], start: [30, 105] },
    ],
  };

  // Kurala göre üretilmiş ve denetlenmiş ek düzenler (design/make-layouts.cjs → layouts.js).
  for (const k of Object.keys(VARIANTS)) VARIANTS[k].push(...((window.ISIK_LAYOUTS || {})[k] || []));

  // ============================================================ MOTOR
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const round = (S) => PLAN[S.level][S.round];
  const levelOf = (S) => LEVELS[S.level];
  const caseOf = (S) => C.CASES[round(S).k] || null;
  const variant = (S) => {
    const k = round(S).k;
    if (k === 'ornek') return null;
    return C.CASES[k] ? C.CASES[k].variants[S.cv] : VARIANTS[k][S.order[k][S.vi % S.order[k].length]];
  };
  /**
   * Görev kimliği: değişen durum ayrı görevdir (IZ-SIL, IZ-SIL-A, IZ-SIL-B). Yanlıştan ya da yardımlı çözümden sonraki
   * tekrar ölçüm yeni bir düzende sorulan yeni bir sorudur: düzen numarası eklenir (IZ-SIL-A-T7).
   */
  const taskOf = (S) => {
    if (!caseOf(S)) return round(S).task;
    const sit = variant(S).sit, base = sit === 'g' ? round(S).task : `${round(S).task}-${sit.toUpperCase()}`;
    return S.slips[S.level] ? `${base}-T${S.cv}` : base;
  };
  const emit = (S, type, payload) => S.events.push({ type, payload });
  /** Çizim turlarında doğru cevap: hit noktasında normal, i, verilen ışın yönü (in) ve çizilecek yön (out). */
  const answer = (S) => (AIM.includes(round(S).k) ? variant(S) : null);
  const mirrorOk = (v, k, a) => (a - v.sol[k] + 360) % 180 === 0;
  /** Kanıt adımında normali çizilecek nokta ve doğru normal. */
  function proof(S) {
    if (S.stage === 'exam') return examOf(S);
    const v = variant(S), k = round(S).k;
    if (caseOf(S)) return caseOf(S).proof(v, S.c);
    if (AIM.includes(k)) return { H: v.H, normal: v.normal, i: v.i, in: v.in, mat: null };
    const m = v.m.length > 1 && mirrorOk(v, 0, S.mirrors[0]) ? 1 : 0;
    const inDir = m === 0 ? v.lamps[0][2] : O.reflect(v.lamps[0][2], v.sol[0]);
    return { H: v.m[m], normal: O.facingNormal(inDir, v.sol[m]), i: O.incidence(inDir, v.sol[m]), in: inDir, mat: null, m };
  }

  /** Sahnenin optik tarifi: lambalar ve karolar. */
  function scene(S) {
    const k = round(S).k, base = { cols: COLS, rows: ROWS };
    const lamp = (p, dir) => ({ x: p[0], y: p[1], dir: O.norm(dir) });
    const mirror = (id, H, angle) => ({ type: 'mirror', id, x: H[0], y: H[1], angle });
    const target = (id, p, look) => ({ type: 'target', id, x: p[0], y: p[1], look });
    let lamps = [], tiles = [], hit = null, reveal = null, extra = {};
    if (caseOf(S)) {
      const s = caseOf(S).scene(variant(S), S.c);
      ({ lamps, tiles, hit, reveal = null } = s);
      // Göletin yardımsız turunda normaller çizili gelmez: çocuk eğimden kendisi düşünür.
      const items = (s.items || []).filter((it) => !(round(S).k === 'water' && !round(S).help && it.kind === 'normal'));
      extra = { items, beams: s.beams ?? null, after: s.after || [], alwaysOn: !!s.alwaysOn, keepBeams: !!s.keepBeams, preview: s.preview || [], normals: s.normals || [], revealLook: s.revealLook };
    } else if (k === 'ornek') {
      lamps = [lamp(along([4, 3], 180, 2.7), 0)];
      tiles = [mirror('m1', [4, 3], S.exTheta)];
    } else if (BUILD.includes(k)) {
      const v = variant(S);
      lamps = v.lamps.map((l) => lamp(l, l[2]));
      tiles = [...v.m.map((H, i) => mirror(`m${i + 1}`, H, S.mirrors[i])), ...v.walls.map((w, i) => ({ type: 'wall', id: `w${i}`, x: w[0], y: w[1] })),
        ...v.targets.map((p, i) => target(i ? `goal${i + 1}` : 'goal', p, 'kediler'))];
    } else {
      const v = variant(S);
      lamps = [lamp(along(v.H, v.in + 180, 2.6), v.in)];
      tiles = [mirror('m1', v.H, v.theta)];
      hit = v.H;
      reveal = along(v.H, v.out, 2.2);
      extra = { revealLook: round(S).place };
    }
    if (!hit) { const m = tiles.find((x) => x.type === 'mirror'); hit = [m.x, m.y]; }
    if (S.stage === 'evidence' || S.stage === 'explained') hit = proof(S).H;
    if (reveal) reveal = [Math.min(7, Math.max(0, reveal[0])), Math.min(5, Math.max(0, reveal[1]))];
    return { items: [], beams: null, after: [], alwaysOn: false, keepBeams: false, preview: [], normals: [], ...extra, ...base, lamps, lamp: lamps[0] ?? null, tiles, hit: { x: hit[0], y: hit[1] }, reveal: reveal ? { x: reveal[0], y: reveal[1] } : null };
  }
  /** Bütün lambaların izi birlikte. */
  function traceAll(sc) {
    const out = { traces: [], bounces: [], lit: [] };
    for (const l of sc.lamps) {
      if (l.off) continue;
      const t = O.trace({ ...sc, lamp: l });
      out.traces.push(t); out.bounces.push(...t.bounces);
      for (const id of t.lit) if (!out.lit.includes(id)) out.lit.push(id);
    }
    return out;
  }
  const solvedBuild = (S) => { const sc = scene(S), lit = traceAll(sc).lit; return sc.tiles.filter((x) => x.type === 'target').every((x) => lit.includes(x.id)); };

  const rayOk = (v, ray) => ray !== null && O.diff(ray, v.out) <= TOL;
  const normalOk = (v, n) => n !== null && Math.min(O.diff(n, v.normal), O.diff(n + 180, v.normal)) <= NORMAL_TOL;
  /** Çizilen ışın için hangi cümleler doğru? (neden sorusu ve hata kodu buradan) */
  function rayFacts(v, ray) {
    const n = O.vec(v.normal), r = O.vec(ray);
    const fromNormal = O.diff(ray, v.normal);
    const back = O.vec(v.in + 180);
    const side = (u) => { const k = n.x * u.y - n.y * u.x; return Math.abs(k) < 1e-6 ? 0 : Math.sign(k); };
    const front = n.x * r.x + n.y * r.y > 0;
    return {
      behind: !front,
      side: front && side(back) !== 0 && side(r) === side(back) && fromNormal > 0.5,
      surface: front && Math.abs(fromNormal - (90 - v.i)) <= TOL && side(r) !== side(back),
      unequal: Math.abs(fromNormal - v.i) > TOL,
    };
  }
  const primaryReason = (f) => (f.behind ? 'behind' : f.side ? 'side' : f.surface ? 'surface' : 'unequal');
  const CODE = { surface: 'E_SURFACE', side: 'E_SAME_SIDE', behind: 'E_BEHIND', unequal: 'E_ANGLE' };

  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
    emit(S, 'attempt', { levelId: levelOf(S).id, taskId: taskOf(S), stepId, correct, errorCode: correct ? null : errorCode, hintLevel: S.hint, response: String(response).slice(0, 60) });
  }

  /** Büyüteçteki gelme açısı seçenekleri: doğrusu, yüzeyden ölçülmüşü ve bir komşusu (küçükten büyüğe). */
  function degChoices(i) {
    const set = new Set([i]);
    for (const x of [90 - i, i >= 45 ? i - 15 : i + 15, i + 30, i - 30]) if (set.size < 3 && x >= 0 && x <= 90) set.add(x);
    return [...set].sort((a, b) => a - b);
  }
  /** Büyüteçteki yansıyan ışının doğru yönü. */
  const evOut = (p) => O.reflect(p.in, O.norm(p.normal - 90));
  const evRayOk = (S) => S.evRay !== null && O.diff(S.evRay, evOut(proof(S))) <= TOL;

  /** Çözümlü örnek (14–18. izler, yardımlı tur): ilk parça yapılmış gelir, kalanını çocuk bitirir. */
  const mark = (c, key) => { (c.touched ||= {})[key] = 1; };
  const DEMO = {
    foil: (k, v, c) => { if (v.mode === 'match') c.s0 = k.goal(v, c).s0; else { c.a0 = k.goal(v, c).a0; mark(c, 'a0'); } },
    water: (k, v, c) => { c.s0 = k.goal(v, c).s0; mark(c, 's0'); },
    guards: (k, v, c) => { c.surf = k.goal(v, c).surf; mark(c, 'surf'); },
    glare: (k, v, c) => { if (v.fixed) { c.glass = 1; mark(c, 'glass'); } else { c.a = k.goal(v, c).a; mark(c, 'a'); } },
    hunt: (k, v, c) => { c.test = 0; c.b0 = C.SMOOTH[v.items[0]] ? 1 : 2; mark(c, 'b0'); },
  };
  const hasDemo = (S) => S.stage === 'case' && !!round(S).help && !!DEMO[round(S).k];

  function setup(S, extra) {
    S.ray = null; S.normal = null; S.turns = 0; S.last = null; S.ev = null; S.evRay = null;
    const r = round(S), k = r.k, cs = C.CASES[k];
    S.hint = (r.help || 0) + (extra ? 1 : 0);
    if (cs) {
      // Turun sorusu sabittir (yardımlı 'g', yardımsız 'a' ya da 'b'); yanlıştan sonra aynı soru başka bir düzende gelir.
      const sit = r.help ? 'g' : ['a', 'b'][S.order.base];
      const pool = cs.variants.map((v, i) => i).filter((i) => cs.variants[i].sit === sit);
      S.cv = pool[((S.order.lay || 0) + (S.slips[S.level] || 0)) % pool.length];
      S.c = JSON.parse(JSON.stringify(cs.init(cs.variants[S.cv])));
      S.stage = 'case';
      if (r.help && DEMO[k]) DEMO[k](cs, cs.variants[S.cv], S.c);
    } else {
      S.stage = k === 'ornek' ? 'ex-dark' : BUILD.includes(k) ? 'build' : 'aim';
      S.tool = k === 'normal' ? 'normal' : 'ray';
      if (BUILD.includes(k)) S.mirrors = variant(S).start.slice();
    }
    if (extra) emit(S, 'hint_used', { levelId: levelOf(S).id, taskId: taskOf(S), hintLevel: S.hint });
  }

  const canLight = (S) => {
    const k = round(S).k;
    if (caseOf(S)) return C.ready(caseOf(S), variant(S), S.c);
    if (BUILD.includes(k)) return S.turns > 0;
    if (S.ray === null) return false;
    return k !== 'normal' || S.normal !== null;
  };

  /** Şu anki kurulum doğru mu? Yanlışsa ilk yanlışın nedeni. */
  function judge(S) {
    const v = variant(S), k = round(S).k;
    if (caseOf(S)) {
      const { parts } = caseOf(S).judge(v, S.c), bad = parts.find((p) => !p.ok);
      return { ok: !bad, why: bad ? bad.step.replace(/\d+$/, '') : null, parts };
    }
    if (BUILD.includes(k)) return { ok: solvedBuild(S), why: 'kur' };
    const nOk = k !== 'normal' || normalOk(v, S.normal), rOk = rayOk(v, S.ray);
    const facts = rayFacts(v, S.ray);
    return { ok: nOk && rOk, why: !nOk ? 'normal' : primaryReason(facts), nOk, rOk, facts, w: v };
  }

  function light(S) {
    const r = round(S), k = r.k, v = variant(S), j = judge(S);
    if (caseOf(S)) for (const p of j.parts) attempt(S, p.step, p.ok, p.code, JSON.stringify({ ...S.c, touched: undefined }));
    else if (BUILD.includes(k)) attempt(S, 'ayna', j.ok, 'E_MIRROR', `a=${S.mirrors.join('/')}`);
    else {
      if (k === 'normal') attempt(S, 'normal', j.nOk, 'E_NORMAL', `n=${S.normal};g=${j.w.normal}`);
      attempt(S, 'yansiyan', j.rOk, j.rOk ? null : CODE[primaryReason(j.facts)], `ray=${S.ray};i=${j.w.i}`);
    }
    // Kanıt defteri: her yakışta ölçülen açılar yazılır (FB.6.4.2 veri kaydı).
    for (const b of traceAll(scene(S)).bounces) S.records.push({ i: Math.round(b.incidence), r: Math.round(b.incidence) });
    S.records = S.records.slice(-12);
    const key = `${S.level}.${S.round}`;
    if (!S.stats[key]) S.stats[key] = { correct: j.ok, independent: j.ok && S.hint === 0 };
    S.last = { ok: j.ok, why: j.ok ? null : j.why, nOk: j.nOk !== false };
    S.lit += 1;
    if (j.ok) {
      S.stage = 'shown';
      S.feedback = { key: S.hint > (r.help || 0) ? 'fb.okHelp' : `fb.ok.${k}`, vars: { i: j.w?.i ?? 0 }, tone: 'ok' };
    } else {
      S.stage = 'evidence'; S.ev = 'normal'; S.normal = null; S.evRay = null;
      S.slips[S.level] = (S.slips[S.level] || 0) + 1;
      S.feedback = { key: caseOf(S) ? `fb.miss.${k}.${j.why}` : BUILD.includes(k) ? 'fb.miss.kur' : `fb.miss.${j.why}`, vars: { i: j.w?.i ?? 0, s: 90 - (j.w?.i ?? 0) }, tone: 'warn' };
    }
  }

  function nextStep(S) {
    const r = round(S), k = r.k;
    if (k === 'ornek') {
      emit(S, 'tutorial_completed', { levelId: levelOf(S).id });
      S.round = 1; S.vi = 0; setup(S, false);
      S.feedback = { key: 'fb.start.tahmin', tone: 'info' };
      return;
    }
    const ok = S.last.ok, helped = S.hint > (r.help || 0);
    if (ok && !helped) {
      S.solved.push(`${S.level}.${S.round}`);
      if (S.round + 1 < PLAN[S.level].length) {
        S.round += 1; S.vi = PLAN[S.level][S.round].k === k ? S.vi + 1 : 0; setup(S, false);
        S.feedback = { key: PLAN[S.level][S.round].k === k ? 'fb.again.alone' : 'fb.start.next', tone: 'info' };
        return;
      }
      const st = Object.entries(S.stats).filter(([key]) => Number(key.split('.')[0]) === S.level).map(([, x]) => x);
      emit(S, 'level_completed', {
        levelId: levelOf(S).id, phase: levelOf(S).phase, tasksTotal: st.length,
        tasksCorrect: st.filter((x) => x.correct).length, tasksIndependentCorrect: st.filter((x) => x.independent).length,
      });
      // Her izde yapılan ölçüm kanıt panosuna yazılır.
      S.clues[S.level] = Math.round(proof(S).i) || 0;
      if (S.free) { S.stage = 'free'; S.feedback = { key: 'fb.free.back', tone: 'ok' }; return; }
      const who = S.order.seq[CHECK_AT.indexOf(S.level + 1)];
      if (who) susStart(S, who); else S.sus = null;
      S.stage = 'level-done'; S.feedback = { key: 'ending.level', tone: 'ok' };
      return;
    }
    // Yardımla çözülen tur yeni durumla, yardımsız yinelenir; yanlışta yardımla.
    if (ok) S.slips[S.level] = (S.slips[S.level] || 0) + 1;
    S.vi += 1; setup(S, !ok);
    S.feedback = { key: ok ? 'fb.again.alone' : 'fb.again.help', tone: 'info' };
    if (hasDemo(S)) S.feedback = { key: `demo.${round(S).k}`, tone: 'info' };
  }

  function startLevel(S, n) {
    S.level = n; S.round = 0; S.vi = 0; S.records = []; S.stats = Object.fromEntries(Object.entries(S.stats).filter(([k]) => Number(k.split('.')[0]) !== n)); setup(S, false);
    S.feedback = hasDemo(S) ? { key: `demo.${round(S).k}`, tone: 'info' } : { key: `fb.start.${n ? 'next' : 'ornek'}`, tone: 'info' };
    emit(S, 'level_started', { levelId: levelOf(S).id, phase: levelOf(S).phase });
  }

  // ------------------------------------------------------------ dosyanın sonu: suçlu, en güçlü kanıt, yazılı yoklama
  const SUSPECTS = ['cirak', 'camci', 'saatci', 'balikci'];
  /** Söz sınaması şu izlerden sonra gelir; dördüncüsü dosya sonundadır. Kimin sırasının ne olacağı kayda göre değişir (order.seq). */
  const CHECK_AT = [6, 11, 18];
  const REASONS = 4;
  /** Kanıt panosundaki altı kart (0 uymayan söz, 1 çekmece, 2 levhanın eşi, 3 ve 4 uyan sözler, 5 anahtar) ve fenerdekini gösteren üçü. */
  const PINS = [0, 1, 2, 3, 4, 5], PIN_NEED = [0, 1, 2];
  /**
   * Dört söz, dört ışık sınaması. `at` o yerin aynasının limandaki yeri, `saw` kişinin “parıltıyı gördüm” deyip demediği,
   * `hit` ışığın kişinin durduğu yere gerçekten gidip gitmediği. `sets`: her denemede [yansıyan yön, gelme açısı, yan];
   * art arda iki denemede el lambasının yeri, aynanın eğimi ve yansıyan yön üçü de değişir.
   */
  const CHECKS = {
    saatci: { at: [385, 450], saw: false, hit: false, sets: [[50, 40, 1], [200, 30, -1], [320, 55, 1], [110, 20, -1]] },
    balikci: { at: [700, 660], saw: true, hit: true, sets: [[195, 65, 1], [40, 30, -1], [300, 55, -1], [120, 25, 1]] },
    camci: { at: [1045, 280], saw: true, hit: true, sets: [[235, 40, -1], [30, 25, 1], [160, 55, -1], [320, 20, 1]] },
    cirak: { at: [575, 300], saw: false, hit: true, sets: [[180, 25, -1], [330, 40, -1], [80, 20, 1], [225, 35, -1]] },
  };
  /** Aynanın çevresindeki duraklar: hepsi aynı görünür; kişi birindedir ve yeri ancak ışın gönderilince açılır. */
  const RING_FAR = 190, RING_ANG = 13, LAMP_FAR = 200, SHIFT = [[0, 0], [55, 30], [-55, 35], [30, -30]];
  const step2 = (p, a, d) => { const u = O.vec(a); return [p[0] + u.x * d, p[1] + u.y * d]; };
  const noise = (n) => ((Math.imul(n + 1, 2654435761) >>> 0) / 4294967296);
  function susOf(S) {
    const { who, v } = S.sus, q = CHECKS[who], n = (v + S.order.lay) % q.sets.length, [out, i, side] = q.sets[n];
    const normal = O.norm(out - side * i), back = O.norm(normal - side * i);
    const m = [q.at[0] + SHIFT[n][0], q.at[1] + SHIFT[n][1]];
    const seed = S.order.lay * 31 + v * 7 + SUSPECTS.indexOf(who) * 13;
    const pick = (k) => noise(seed * 5 + k);
    const gap = 36 + Math.floor(pick(0) * 3) * 4, lean = pick(1) < 0.5 ? -1 : 1;
    // Işık oraya gidiyorsa bir durak doğru yönün 6° yanında durur (durağın içinden geçer, tam ortasından değil);
    // gitmiyorsa doğru yön iki durağın arasında kalır. Durağın ortasına nişan almak hiçbir zaman tam açı vermez.
    const starts = q.hit ? [[O.norm(out + lean * 6), 1], [O.norm(out + lean * 6), -1]]
      : [[O.norm(out + 24 + Math.floor(pick(2) * 7)), 1], [O.norm(out - 24 - Math.floor(pick(3) * 7)), -1]];
    const dirs = [];
    for (const [from, way] of starts) {
      for (let k = 0; k < 4; k++) {
        const d = O.norm(from + way * gap * k);
        if (O.diff(d, normal) <= 125 && O.diff(d, back) >= 28 && !dirs.some((x) => O.diff(x, d) < 29)) dirs.push(d);
      }
    }
    dirs.sort((x, y) => O.diff(x, out) - O.diff(y, out));
    dirs.length = Math.min(dirs.length, 5);
    const mine = q.hit ? dirs[0] : dirs[Math.floor(pick(4) * dirs.length)];
    const spots = dirs.sort((x, y) => x - y).map((dir) => ({ dir, p: step2(m, dir, RING_FAR), person: dir === mine }));
    const reaches = O.diff(mine, out) <= RING_ANG;
    return { who, v, i, side, out, normal, back, theta: O.norm(normal + 90) % 180, m, spots, spot: step2(m, mine, RING_FAR), lamp: step2(m, back, LAMP_FAR), dist: RING_FAR, ring: RING_FAR * Math.sin((RING_ANG * Math.PI) / 180), saw: q.saw, reaches, fits: q.saw === reaches };
  }
  const susStart = (S, who) => { S.sus = { who, v: 0, open: !S.cleared.includes(who), step: 'ray', ray: null }; };
  const susTask = (q) => `IZ-SOZ-${q.who}-V${q.v}`;
  function susAttempt(S, q, stepId, correct, errorCode, response) {
    if (!correct) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
    emit(S, 'attempt', { levelId: levelOf(S).id, taskId: susTask(q), stepId, correct, errorCode: correct ? null : errorCode, hintLevel: 0, response });
  }
  /** Yanlış çizginin nedeni (doğru yönü söylemeden). */
  // Söz sınamasında çizgi tam açıda olmalı (5° adım, açıölçerde 5° çizgileri): yaklaşık atış geçmez.
  const SUS_TOL = 2;
  function rayWhy(q, ray) {
    if (O.diff(ray, q.back) <= TOL) return 'back';
    if (Math.sign(((ray - q.normal + 540) % 360) - 180) !== q.side && O.diff(ray, q.out) <= 12) return 'unequal';
    const a = ((ray - q.normal + 540) % 360) - 180;
    if (Math.abs(a) <= TOL) return 'normal';
    if (Math.sign(a) === q.side) return 'same';
    return Math.abs(Math.abs(a) - (90 - q.i)) <= TOL ? 'surface' : 'unequal';
  }
  /** Söz sınaması: önce yansıyan ışın çizilir, sonra sözün ışığa uyup uymadığı söylenir. */
  function suspect(S, id) {
    const q = susOf(S);
    // Yanlışta aynı yerin başka aynası sınanır: lamba, ayna ve yön birlikte değişir.
    const again = (key) => { S.sus = { ...S.sus, v: S.sus.v + 1, step: 'ray', ray: null }; S.feedback = { key, vars: { who: q.who }, tone: 'warn' }; };
    if (id === 'sray-l' || id === 'sray-r') {
      const base = S.sus.ray ?? q.normal;
      S.sus = { ...S.sus, ray: O.norm(base + (id === 'sray-l' ? RAY_STEP : -RAY_STEP)) };
    } else if (id === 'send' && S.sus.step === 'ray' && S.sus.ray !== null) {
      const right = O.diff(S.sus.ray, q.out) <= SUS_TOL, why = right ? null : rayWhy(q, S.sus.ray);
      susAttempt(S, q, 'soz-isin', right, why === 'surface' ? 'E_SURFACE' : why === 'normal' ? 'E_NORMAL' : 'E_ANGLE', `ray=${S.sus.ray};g=${q.out};i=${q.i}`);
      if (right) { S.sus = { ...S.sus, step: 'say' }; S.feedback = { key: 'fb.see.ray', vars: { who: q.who }, tone: 'ok' }; }
      else again(`fb.see.${why}`);
    } else if ((id === 'stmt-yes' || id === 'stmt-no') && S.sus.step === 'say') {
      const right = (id === 'stmt-yes') === q.fits;
      susAttempt(S, q, 'soz-karar', right, 'E_ANGLE', `${id};fits=${q.fits}`);
      if (!right) { again(q.reaches ? 'fb.see.reads.on' : 'fb.see.reads.off'); return; }
      S.cleared = q.fits ? [...S.cleared, q.who] : S.cleared;
      S.sus = { ...S.sus, open: false, step: 'done' };
      S.feedback = { key: `fb.see.done.${q.who}`, tone: 'ok' };
    }
  }
  /**
   * Kâğıt üstünde üç çizim: düz yüzey, eğik yüzey, pürüzlü yüzey. Yardım ve ipucu yok.
   * Pürüzlü çizimde üç paralel ışın ve üç normal verilir; 45° gelme açısı yoktur (yüzeyden ölçmek de aynı ışını verirdi).
   */
  const EXAM = [
    [{ in: 290, theta: 0 }, { in: 240, theta: 0 }, { in: 300, theta: 0 }, { in: 210, theta: 0 }],
    [{ in: 270, theta: 30 }, { in: 300, theta: 150 }, { in: 255, theta: 45 }, { in: 270, theta: 165 }],
    [{ in: 270, normals: [60, 100, 115] }, { in: 285, normals: [80, 125, 95] }, { in: 255, normals: [100, 60, 85] }],
  ];
  const ROUGH_X = [1.9, 3.5, 5.1];
  function examOf(S) {
    const list = EXAM[S.exam.n], v = list[(S.exam.v + S.exam.base) % list.length];
    if (v.normals) {
      const k = Math.min(2, S.exam.k), normal = v.normals[k];
      const rays = v.normals.map((n) => ({ normal: n, i: Math.round(O.diff(O.norm(v.in + 180), n)) }));
      return { H: [ROUGH_X[k], 3], normal, i: rays[k].i, in: v.in, mat: null, rough: rays, k };
    }
    return { H: [3.5, 3], normal: O.facingNormal(v.in, v.theta), i: O.incidence(v.in, v.theta), in: v.in, mat: null };
  }
  const examTask = (S) => `IZ-SINAV${S.exam.n + 1}-V${(S.exam.v + S.exam.base) % EXAM[S.exam.n].length}`;
  function examStart(S, n, v) {
    S.exam = { n, v, k: 0, base: S.exam?.base ?? S.order.base, order: S.exam?.order ?? [0, 1, 2, 3].map((k) => (k + S.order.lay) % 4) };
    S.stage = 'exam'; S.ev = 'normal'; S.normal = null; S.evRay = null;
  }
  function examAttempt(S, stepId, correct, errorCode, response) {
    if (!correct) S.errors[errorCode] = (S.errors[errorCode] || 0) + 1;
    emit(S, 'attempt', { levelId: levelOf(S).id, taskId: examTask(S), stepId, correct, errorCode: correct ? null : errorCode, hintLevel: 0, response: String(response).slice(0, 60) });
  }
  function finish(S) { S.done = true; S.stage = 'done'; S.feedback = { key: 'ending.won', tone: 'ok' }; }
  /** Dosya sonu eylemleri (çırağın sözü, kanıt, çırağın anlatması, yoklama). */
  function closing(S, id) {
    // Önce kişi seçilir, sonra kanıt. Yanlış kişide nedeni ışıktan söylenir.
    if (S.stage === 'verdict' && id === 'to-who') { S.vstep = 'who'; S.sus = null; S.pins = []; S.feedback = { key: 'fb.who.start', tone: 'info' }; }
    else if (S.stage === 'verdict' && id.startsWith('who-')) {
      const who = SUSPECTS[Number(id.slice(4))];
      emit(S, 'attempt', { levelId: levelOf(S).id, taskId: 'IZ-KIM', stepId: 'kisi', correct: who === CULPRIT, errorCode: who === CULPRIT ? null : 'E_WHO', hintLevel: 0, response: id });
      if (who === CULPRIT) { S.vstep = 'pins'; S.feedback = { key: 'fb.pin.start', tone: 'ok' }; }
      else { S.errors.E_WHO = (S.errors.E_WHO || 0) + 1; S.feedback = { key: `fb.who.${who}`, tone: 'warn' }; }
    }
    else if (S.stage === 'verdict' && id.startsWith('pin-')) {
      const n = Number(id.slice(4));
      S.pins = S.pins.includes(n) ? S.pins.filter((x) => x !== n) : S.pins.length < PIN_NEED.length ? [...S.pins, n] : S.pins;
      S.feedback = { key: 'fb.pin.count', vars: { n: S.pins.length }, tone: 'info' };
    } else if (S.stage === 'verdict' && id === 'accuse' && S.pins.length === PIN_NEED.length) {
      const bad = S.pins.find((x) => !PIN_NEED.includes(x));
      // Yanlış iğne kendiliğinden çıkmaz: nedeni söylenir, çocuk kendisi değiştirir.
      if (bad === undefined) { S.vstep = 'words'; S.feedback = { key: 'fb.words', tone: 'ok' }; }
      else S.feedback = { key: `fb.pin.${bad}`, tone: 'warn' };
    } else if (S.stage === 'verdict' && id === 'mend') { examStart(S, 0, 0); S.feedback = { key: 'fb.why.right', tone: 'ok' }; }
    else if (S.stage === 'exam') {
      const p = examOf(S);
      // Yanlışta nedeni söylenir ve aynı çizim başka açıyla, baştan gelir.
      const retry = (key, vars) => { examStart(S, S.exam.n, S.exam.v + 1); if (EXAM[S.exam.n][0].normals) S.ev = 'ray'; S.feedback = { key, vars, tone: 'warn' }; };
      const begin = (n) => { examStart(S, n, 0); if (EXAM[n][0].normals) S.ev = 'ray'; };
      if (id === 'check' && S.ev === 'normal') {
        const right = normalOk(p, S.normal);
        examAttempt(S, 'sinav-normal', right, 'E_NORMAL', `n=${S.normal};g=${p.normal}`);
        if (right) { S.ev = 'ray'; S.feedback = { key: 'fb.exam.ray', tone: 'info' }; } else retry('fb.exam.normalWrong');
      } else if (id === 'check' && S.ev === 'ray') {
        const right = evRayOk(S);
        examAttempt(S, p.rough ? `sinav-puruzlu-${p.k + 1}` : 'sinav-isin', right, 'E_ANGLE', `ray=${S.evRay};g=${evOut(p)}`);
        if (!right) retry('fb.exam.rayWrong', { i: Math.round(p.i) });
        else if (p.rough && p.k < 2) { S.exam = { ...S.exam, k: p.k + 1 }; S.evRay = null; S.feedback = { key: 'fb.exam.more', vars: { n: p.k + 2 }, tone: 'ok' }; }
        else { S.ev = 'reason'; S.feedback = { key: 'fb.exam.reason', tone: 'info' }; }
      } else if (id.startsWith('reason-')) {
        const r = Number(id.slice(7)), right = r === 0, rough = !!p.rough;
        examAttempt(S, rough ? 'sinav-dagilma' : 'sinav-neden', right, rough ? 'E_SCATTER' : r === 1 ? 'E_SURFACE' : 'E_ANGLE', `r=${r}`);
        // Yanlış nedende yeni bir durum gelir: başka açı, baştan çizim, sonra yine neden.
        if (!right) { retry(rough ? `fb.exam.rough${r}` : `fb.exam.reason${r}`); S.exam = { ...S.exam, order: [...S.exam.order.slice(1), S.exam.order[0]] }; }
        else if (S.exam.n + 1 < EXAM.length) { begin(S.exam.n + 1); S.feedback = { key: S.exam.n === 1 ? 'fb.exam.next' : 'fb.exam.rough', tone: 'ok' }; }
        else finish(S);
      }
    }
  }

  /** Açılışın üç resmi, her birinin kendi düğmesi vardır. */
  const INTRO = ['intro-next', 'intro-who', 'intro-start'];
  /** Son parlama anında fenerde olan: sözü ışığa uymayan. */
  const CULPRIT = 'cirak';
  const DECISIVE = /^(light|check)$/;

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, PLAN, VARIANTS, ORDER, COLS, ROWS, RAY_STEP, MIRROR_STEP, TOL, NORMAL_TOL, AIM, BUILD,
    degChoices, evOut, hasDemo, SUSPECTS, CHECKS, CHECK_AT, CULPRIT, RING_ANG, PINS, PIN_NEED, susOf, rayWhy, SUS_TOL, REASONS, EXAM,
    round, variant, taskOf, caseOf, scene, traceAll, answer, proof, judge, rayFacts, rayOk, normalOk,
    /** 6 ve 7 numaralı eski kayıtlar: biten izler kalır, açılış bir kez gösterilir, aynı yerden sürülür. */
    migrate(snap) {
      if (snap?.v === 8) return snap;
      if (snap?.v !== 6 && snap?.v !== 7) return null;
      const S = JSON.parse(JSON.stringify(snap));
      S.v = 8; S.order.seq = ['saatci', 'balikci', 'camci', 'cirak'];
      S.cleared = S.cleared || []; S.events = [];
      if (S.sus) S.sus = { who: S.sus.who, v: 0, open: !!S.sus.open, step: S.sus.open ? 'ray' : 'done', ray: null };
      if (S.stage === 'verdict') {
        if (S.vstep === 'check' && !S.sus) susStart(S, 'cirak');
        if (S.vstep === 'pins') S.vstep = 'who';
      }
      S.pins = [];
      if (S.exam) S.exam.k = S.exam.k || 0;
      if (S.stage !== 'intro') { S.resume = { stage: S.stage, feedback: S.feedback, done: !!S.done }; S.done = false; S.stage = 'intro'; S.feedback = { key: 'fb.start.ornek', tone: 'info' }; }
      S.intro = 0;
      return S;
    },
    jumpTo(S, n) { if (!LEVELS[n]) return false; S.done = false; startLevel(S, n); return true; },
    goodActions: (S) => new Set([RULES.goodAction(S)].filter(Boolean)),
    init(seed, t) {
      const order = {};
      for (const k of Object.keys(VARIANTS)) order[k] = shuffle(t, VARIANTS[k].map((_, i) => i));
      order.base = Math.floor(t.rand() * 2);
      order.lay = Math.floor(t.rand() * 60);
      order.seq = shuffle(t, [0, 1, 2, 3]).map((i) => SUSPECTS[i]);
      const S = {
        v: 8, intro: 0, sus: null, cleared: [], pins: [], free: false, order, level: 0, round: 0, vi: 0, exTheta: 60, records: [], solved: [], stats: {}, slips: {}, made: [],
        errors: {}, events: [], clues: {}, replay: false, vstep: 'check', exam: null, done: false, lit: 0, served: 0, mirrors: [0, 0], cv: 0, c: {},
      };
      startLevel(S, 0);
      // Oyun olayın anlatıldığı üç resimle açılır.
      S.stage = 'intro';
      return S;
    },
    actions(S) {
      const acts = [];
      const add = (id, extra = {}) => acts.push({ id, ...extra });
      if (S.done) return acts;
      const k = round(S).k;
      const hint = () => { if (S.hint < (round(S).help || 0) + 1) add('hint'); };
      const check = () => {
        if (S.sus.step === 'say') { add('stmt-yes'); add('stmt-no'); } else { add('sray-l'); add('sray-r'); if (S.sus.ray !== null) add('send'); }
      };
      if (S.stage === 'intro') add(INTRO[S.intro]);
      else if (S.stage === 'ex-dark') add('light');
      else if (S.stage === 'ex-lit') {
        add('turn1-l'); add('turn1-r');
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) add('record');
        if (S.records.length >= 3) add('next');
      } else if (S.stage === 'case') {
        for (const id of C.actions(caseOf(S), variant(S), S.c)) add(id);
        if (canLight(S)) add('light');
        hint();
      } else if (S.stage === 'aim') {
        if (k === 'normal') { add('tool-normal'); add('tool-ray'); add('normal-l'); add('normal-r'); }
        add('ray-l'); add('ray-r');
        if (canLight(S)) add('light');
        hint();
      } else if (S.stage === 'build') {
        for (let m = 1; m <= variant(S).m.length; m++) { add(`turn${m}-l`); add(`turn${m}-r`); }
        if (canLight(S)) add('light');
        hint();
      } else if (S.stage === 'shown') add('next');
      else if (S.stage === 'evidence') {
        // Küçük adımlar: önce normal, sonra gelme açısı, sonra yansıyan ışın.
        if (S.ev === 'angle') for (const d of degChoices(Math.round(proof(S).i))) add(`deg-${d}`);
        else if (S.ev === 'ray') { add('evray-l'); add('evray-r'); if (S.evRay !== null) add('check'); }
        else { add('normal-l'); add('normal-r'); if (S.normal !== null) add('check'); }
      } else if (S.stage === 'explained') add('next');
      else if (S.stage === 'level-done') {
        if (S.sus?.open) check();
        else add('next-level');
        if (S.level === LEVELS.length - 1) S.made.forEach((_, n) => add(`open-${n}`));
      } else if (S.stage === 'free') LEVELS.forEach((_, n) => add(`go-${n}`));
      else if (S.stage === 'verdict') {
        if (S.vstep === 'check') { if (S.sus.open) check(); else add('to-who'); }
        else if (S.vstep === 'who') SUSPECTS.forEach((_, n) => add(`who-${n}`));
        else if (S.vstep === 'words') add('mend');
        else { PINS.forEach((n) => add(`pin-${n}`)); if (S.pins.length === PIN_NEED.length) add('accuse'); }
      } else if (S.stage === 'exam') {
        if (S.ev === 'reason') for (const n of S.exam.order) add(`reason-${n}`);
        else if (S.ev === 'ray') { add('evray-l'); add('evray-r'); if (S.evRay !== null) add('check'); }
        else { add('normal-l'); add('normal-r'); if (S.normal !== null) add('check'); }
      }
      add('listen', { idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') return;
      // Kaydedilen bulmaca yeniden açılır: yer aynı, aynalar sıfır; çözülünce pano geri gelir.
      if (S.stage === 'level-done' && id.startsWith('open-')) {
        const made = S.made[Number(id.slice(5))];
        S.cv = made.cv; S.c = { ...made.c, m1: 90, m2: 90, built: 1, touched: { built: 1 } };
        S.stage = 'case'; S.replay = true; S.hint = 0; S.last = null;
        S.feedback = { key: 'fb.open', tone: 'info' };
        return;
      }
      if (S.stage === 'intro') {
        if (id === INTRO[S.intro]) {
          if (S.intro < 2) { S.intro += 1; S.feedback = { key: `fb.intro.${S.intro}`, tone: 'info' }; }
          // Eski kayıt: açılış bir kez gösterilir, sonra kalınan yerden sürer.
          else if (S.resume) { S.stage = S.resume.stage; S.feedback = S.resume.feedback; S.done = S.resume.done; delete S.resume; }
          else { S.stage = 'ex-dark'; S.feedback = { key: 'fb.start.ornek', tone: 'info' }; }
        }
        return;
      }
      if (S.replay && id === 'next') { S.replay = false; S.stage = 'level-done'; S.feedback = { key: 'ending.level', tone: 'ok' }; return; }
      if (id === 'next-level') {
        if (S.level + 1 < LEVELS.length) startLevel(S, S.level + 1);
        else { S.stage = 'verdict'; S.vstep = 'check'; susStart(S, S.order.seq[3]); S.feedback = { key: 'fb.see.last', tone: 'info' }; }
        return;
      }
      if (/^(pin|reason|who)-/.test(id) || id === 'accuse' || id === 'to-who' || id === 'mend' || (S.stage === 'exam' && id === 'check')) { closing(S, id); return; }
      if (/^(sray|stmt)-/.test(id) || id === 'send') { suspect(S, id); return; }
      if (S.stage === 'free' && id.startsWith('go-')) { S.free = true; startLevel(S, Number(id.slice(3))); return; }
      const k = round(S).k;
      if (id === 'hint') {
        S.hint = (round(S).help || 0) + 1;
        emit(S, 'hint_used', { levelId: levelOf(S).id, taskId: taskOf(S), hintLevel: S.hint });
        S.feedback = { key: `hint.${k}`, vars: { i: AIM.includes(k) ? answer(S).i : 0 }, tone: 'info' };
      } else if (id === 'light') {
        if (k === 'ornek') { S.stage = 'ex-lit'; S.lit += 1; S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' }; return; }
        light(S);
      } else if (id === 'record') {
        const i = O.incidence(0, S.exTheta);
        S.records.push({ i, r: O.diff(O.reflect(0, S.exTheta), O.facingNormal(0, S.exTheta)) });
        S.feedback = { key: S.records.length >= 3 ? 'fb.ex.done' : 'fb.ex.recorded', vars: { i, n: S.records.length }, tone: 'ok' };
      } else if (id === 'next') {
        // Laboratuvarda kurulan bulmaca yalnız bu cihazın kaydında kalır (ad ve paylaşım yok).
        if (k === 'lab' && S.last.ok) S.made = [...S.made, { cv: S.cv, c: { t: S.c.t, x: S.c.x, m1: S.c.m1, m2: S.c.m2, wx: S.c.wx, wy: S.c.wy } }].slice(-3);
        nextStep(S);
      } else if (id === 'check' && S.ev === 'ray') {
        const p = proof(S), right = evRayOk(S);
        attempt(S, 'kanit-isin', right, 'E_ANGLE', `ray=${S.evRay};g=${evOut(p)}`);
        if (right) { S.stage = 'explained'; S.feedback = { key: `explain.${k}`, vars: { i: Math.round(p.i) }, tone: 'ok' }; }
        else S.feedback = { key: 'fb.ev.rayWrong', vars: { i: Math.round(p.i) }, tone: 'warn' };
      } else if (id === 'check') {
        const p = proof(S), right = normalOk(p, S.normal);
        attempt(S, 'kanit', right, 'E_NORMAL', `n=${S.normal};g=${p.normal}`);
        if (right) { S.ev = 'angle'; S.feedback = { key: 'fb.ev.angle', tone: 'info' }; }
        else S.feedback = { key: 'fb.proofWrong', tone: 'warn' };
      } else if (id.startsWith('deg-')) {
        const i = Math.round(proof(S).i), d = Number(id.slice(4)), right = d === i;
        attempt(S, 'kanit-aci', right, d === 90 - i ? 'E_SURFACE' : 'E_ANGLE', `d=${d};g=${i}`);
        if (right) { S.ev = 'ray'; S.feedback = { key: 'fb.ev.ray', vars: { i }, tone: 'info' }; }
        else S.feedback = { key: d === 90 - i ? 'fb.ev.angleSurface' : 'fb.ev.angleWrong', vars: { d }, tone: 'warn' };
      } else if (id.startsWith('evray-')) {
        const base = S.evRay ?? proof(S).normal;
        S.evRay = O.norm(base + (id === 'evray-l' ? RAY_STEP : -RAY_STEP));
      } else if (id.startsWith('c-')) {
        C.act(caseOf(S), variant(S), S.c, id);
      } else if (id === 'tool-normal' || id === 'tool-ray') {
        S.tool = id.slice(5);
      } else if (id.startsWith('ray-')) {
        const base = S.ray ?? O.norm(answer(S).in + 180);
        S.ray = O.norm(base + (id === 'ray-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'ray';
      } else if (id.startsWith('normal-')) {
        const base = S.normal ?? (S.stage === 'evidence' || S.stage === 'exam' ? O.norm(proof(S).normal + 90) : O.norm(variant(S).in + 180));
        S.normal = O.norm(base + (id === 'normal-l' ? RAY_STEP : -RAY_STEP)); S.tool = 'normal';
      } else if (id.startsWith('turn')) {
        const m = Number(id[4]) - 1, d = id.endsWith('-l') ? MIRROR_STEP : -MIRROR_STEP;
        if (k === 'ornek') {
          S.exTheta = Math.min(150, Math.max(30, S.exTheta + d));
          S.feedback = { key: 'fb.ex.lit', vars: { i: O.incidence(0, S.exTheta) }, tone: 'info' };
        } else { S.mirrors[m] = (S.mirrors[m] + d + 180) % 180; S.turns += 1; }
      }
    },
    status: (S) => (S.done ? 'won' : 'playing'),
    progress: (S) => (S.done ? 1 : (S.level + S.round / PLAN[S.level].length) / LEVELS.length),
    phase: (S) => LEVELS[S?.level ?? 0].id,
    tags(S, a) {
      if (!DECISIVE.test(a.id)) return [];
      if (a.id === 'check' && S.stage !== 'exam') return [`K1:${(S.ev === 'ray' ? evRayOk(S) : normalOk(proof(S), S.normal)) ? 'follow' : 'violate'}`];
      if (!['aim', 'build', 'case'].includes(S.stage)) return [];
      return [`K1:${judge(S).ok ? 'follow' : 'violate'}`];
    },
    /** Doğru çözüme götüren bir sonraki eylem (doğrulama tanığı ve testler). */
    goodAction(S) {
      if (S.done) return null;
      const check = () => {
        const q = susOf(S);
        if (S.sus.step === 'say') return q.fits ? 'stmt-yes' : 'stmt-no';
        const cur = S.sus.ray;
        if (cur !== null && O.diff(cur, q.out) < 1) return 'send';
        return O.norm(q.out - (cur ?? q.normal)) <= 180 ? 'sray-l' : 'sray-r';
      };
      if (S.stage === 'intro') return INTRO[S.intro];
      if (S.stage === 'level-done') return S.sus?.open ? check() : 'next-level';
      if (S.stage === 'free') return 'go-0';
      if (S.stage === 'verdict') {
        if (S.vstep === 'check') return S.sus.open ? check() : 'to-who';
        if (S.vstep === 'who') return `who-${SUSPECTS.indexOf(CULPRIT)}`;
        if (S.vstep === 'words') return 'mend';
        const bad = S.pins.find((x) => !PIN_NEED.includes(x)), missing = PIN_NEED.find((x) => !S.pins.includes(x));
        return bad !== undefined ? `pin-${bad}` : missing !== undefined ? `pin-${missing}` : 'accuse';
      }
      if (S.stage === 'exam' && S.ev === 'reason') return 'reason-0';
      if (S.stage === 'ex-dark') return 'light';
      if (S.stage === 'ex-lit') {
        if (S.records.length >= 3) return 'next';
        if (!S.records.some((r) => r.i === O.incidence(0, S.exTheta))) return 'record';
        return S.records.length % 2 ? 'turn1-l' : 'turn1-r';
      }
      if (S.stage === 'shown' || S.stage === 'explained') return 'next';
      const toward = (cur, goal, start, name) => {
        const base = cur ?? O.norm(start);
        if (base === goal) return cur === null ? `${name}-l` : null;
        return O.norm(goal - base) <= 180 ? `${name}-l` : `${name}-r`;
      };
      if (S.stage === 'evidence' || S.stage === 'exam') {
        const p = proof(S);
        if (S.ev === 'angle') return `deg-${Math.round(p.i)}`;
        if (S.ev === 'ray') return toward(S.evRay, evOut(p), p.normal, 'evray') || 'check';
        return toward(S.normal, p.normal, p.normal + 90, 'normal') || 'check';
      }
      const v = variant(S);
      if (S.stage === 'case') return C.next(caseOf(S), v, S.c);
      if (S.stage === 'build') {
        for (let m = 0; m < v.sol.length; m++) {
          const d = (v.sol[m] - S.mirrors[m] + 180) % 180;
          if (d) return `turn${m + 1}-${d <= 90 ? 'l' : 'r'}`;
        }
        return 'light';
      }
      if (round(S).k === 'normal') { const s = toward(S.normal, v.normal, v.in + 180, 'normal'); if (s) return s; }
      return toward(S.ray, v.out, v.in + 180, 'ray') || 'light';
    },
    solve(S, limit = 6000) {
      const c = JSON.parse(JSON.stringify(S)), path = [];
      while (path.length < limit && !c.done) {
        const id = RULES.goodAction(c);
        RULES.apply(c, { id });
        path.push(id);
      }
      return path;
    },
  };
  window.GAME_RULES = RULES;
})();
