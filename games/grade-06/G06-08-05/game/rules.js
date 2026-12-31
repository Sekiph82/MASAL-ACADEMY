// Gölge Atölyesi (G06-08-05) — saf kurallar (DOM yok). Gölge doğruluğu shapes.js'teki ışık geometrisinden,
// kompozisyon kuralı buradaki ölçülerden hesaplanır. Seviye verisi levels.js'te.
(() => {
  const G = window.GOLGE_SHAPES, D = window.GOLGE_LEVELS;
  const STEP = 4;          // bir çevirme adımı (derece)
  const MOVE = 0.08;       // duvarda bir kaydırma adımı
  const SIZE = 0.08;       // bir boy adımı
  const THRESH = 0.76;     // tek parçanın gölgesi hedefle bu kadar örtüşünce duruşu doğru
  const DOTS = [0.42, 0.52, 0.6, 0.68, THRESH];
  const ANGLE = 4;        // duruşta parmak payı (derece)
  const SPOT = 0.17;       // yeri belli parçalarda kabul payı (duvar birimi)
  const SOLO = new Set(['solo', 'new']);
  const AXES = { y: 'yaw', p: 'pitch', r: 'roll' };
  const LEVELS = D.LEVELS.map((l, i) => ({ id: l.id, phase: i < 5 ? 'guided' : i < 10 ? 'transfer' : 'independent' }));
  const L = (n) => D.LEVELS[n - 1].id;
  const WALK = 0.4;      // yürüyen gölgeyi durdurma payı (duvar birimi)
  const ERROR_TO_LEVEL = {
    E_BICIM: L(3), E_ISIK: L(7), E_TEPE: L(5), E_ARALIK: L(5), E_SAYI: L(5), E_BOSLUK: L(9), E_ORTME: L(10), E_CAKISMA: L(10), E_RITIM: L(12),
    E_DENGE: L(5), E_TABAN: L(5), E_YER: L(11), E_IKI: L(13), E_DERINLIK: L(15), E_ORAN: L(16), E_EKSEN: L(17), E_AYNA: L(17), E_YARIM: L(18), E_PLAN: L(19), E_GALERI: L(20),
  };

  const r2 = (v) => Math.round(v * 100) / 100;
  const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const task = (S) => S.task;
  const def = (S) => D.LEVELS[S.lv];
  const id = (S) => def(S).id;
  const taskId = (S) => `${id(S)}-T${S.ti + 1}`;
  const maxHint = () => 2; // önce nereye bakılacağı, sonra hareket

  // ---- duvardaki gölgelerin ölçüleri
  function bounds(shape, roll = 0) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const flip = Math.abs(roll) === 180 ? -1 : 1;
    for (const poly of G.SILHOUETTES[shape]) for (const [a, b] of poly) { const x = a * flip, y = b * flip; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { x0, x1, y0, y1 };
  }
  /** Parçanın gölgesi: orta x, taban ve tepe yüksekliği, en (duvar birimi). */
  function shadow(q, o) {
    const b = bounds(q.shape, q.target?.roll), k = q.k * (o.s || 1);
    const y = q.at[1] + (o.v || 0);
    return { shape: q.shape, x: r2(q.at[0] + (o.u || 0)), y: r2(y), base: r2(y + b.y0 * k), top: r2(y + b.y1 * k), w: r2((b.x1 - b.x0) * k), s: o.s || 1 };
  }
  const wallList = (S) => task(S).pieces.map((q, i) => shadow(q, S.pose[i]));
  /** Simetrik üçgen: üçgen kendi içinde ölçülür (tepe kendi tabanının ortasında, yanlar aynı hizada). */
  function judge(list, rule = {}, axisX = 0) {
    if (rule.type) return KINDS[rule.type](list, rule, axisX);
    if (list.length !== 3) return 'E_SAYI';
    const l = [...list].sort((a, b) => a.x - b.x);
    for (let i = 0; i < 2; i++) if (l[i + 1].x - l[i].x < ((l[i].w + l[i + 1].w) / 2) * 0.72) return 'E_CAKISMA';
    // Tepe, en uzun nesnedir (boylar seviyelerde açıkça farklıdır).
    const apex = rule.focus ? list.find((o) => o.shape === rule.focus) : [...list].sort((a, b) => (b.top - b.base) - (a.top - a.base))[0];
    const sides = list.filter((o) => o !== apex).sort((a, b) => a.x - b.x);
    if (apex.x <= sides[0].x || apex.x >= sides[1].x) return 'E_DENGE';
    if (Math.abs(sides[0].base - sides[1].base) > 0.2 || apex.base < Math.max(sides[0].base, sides[1].base) - 0.17) return 'E_TABAN';
    if (apex.top - Math.max(sides[0].top, sides[1].top) < 0.1) return 'E_TEPE';
    if (Math.abs(apex.x - (sides[0].x + sides[1].x) / 2) > 0.18) return 'E_ARALIK';
    if (rule.twins && sides[0].shape !== sides[1].shape) return 'E_ESIT';
    if (rule.ratio && sides.some((o) => Math.abs(o.s / apex.s - 1) > 0.11)) return 'E_ORAN';
    if (rule.axis && Math.abs(axisX - apex.x) > 0.1) return 'E_EKSEN';
    return null;
  }

  // Üçgen dışındaki kompozisyon kuralları. list, parça sırasıyla gelir.
  const byX = (list) => [...list].sort((a, b) => a.x - b.x);
  const clash = (l) => l.slice(1).some((o, i) => o.x - l[i].x < ((o.w + l[i].w) / 2) * 0.72);
  const level = (list, tol = 0.16) => Math.max(...list.map((o) => o.base)) - Math.min(...list.map((o) => o.base)) <= tol;
  const KINDS = {
    // Boşluk: iki parça aynı hizada ve tam aralıkta; arada vazo kalır.
    gap(list) { const [a, b] = list; return Math.abs(b.x - a.x - 0.88) > 0.12 ? 'E_BOSLUK' : level(list, 0.12) ? null : 'E_TABAN'; },
    // Örtme: öndeki, arkadakinin bir bölümünü kapatır; tabanı daha aşağıdadır.
    overlap(list, rule) {
      const front = list.find((o) => o.shape === rule.front), back = list.find((o) => o !== front), d = Math.abs(front.x - back.x), half = (front.w + back.w) / 2;
      if (d > half * 0.75 || d < half * 0.25) return 'E_ORTME';
      return back.base - front.base < 0.12 ? 'E_DERINLIK' : null;
    },
    // Ritim: eşit aralık, aynı hiza, boylar sırayla büyür.
    rhythm(list) {
      const l = byX(list), up = l[2].s > l[0].s ? 1 : -1;
      if ((l[1].s - l[0].s) * up < 0.14 || (l[2].s - l[1].s) * up < 0.14) return 'E_RITIM';
      if (clash(l)) return 'E_CAKISMA';
      if (Math.abs(l[1].x - l[0].x - (l[2].x - l[1].x)) > 0.18) return 'E_ARALIK';
      return level(l) ? null : 'E_TABAN';
    },
    // Derinlik: öndeki iri ve aşağıda, arkadakiler küçük ve yukarıda.
    depth(list, rule) {
      const front = list.find((o) => o.shape === rule.front), back = list.filter((o) => o !== front);
      if (back.some((o) => front.s < o.s * 1.2 || o.base - front.base < 0.22)) return 'E_DERINLIK';
      return clash(byX(back)) ? 'E_CAKISMA' : null;
    },
    // Boy oranı: aynı hizada, eskizdeki gibi (boy katsayıları eşit).
    line(list) {
      if (clash(byX(list))) return 'E_CAKISMA';
      if (!level(list)) return 'E_TABAN';
      return list.some((o) => Math.abs(o.s - 1) > 0.09) ? 'E_ORAN' : null;
    },
    // Ayna simetrisi: kulplar dışa bakar, eksene uzaklık eşit.
    mirror(list, rule, axisX) {
      const l = byX(list);
      if (l[0].shape !== 'testiAyna' || l[1].shape !== 'testi') return 'E_AYNA';
      if (clash(l)) return 'E_CAKISMA';
      if (!level(l)) return 'E_TABAN';
      return Math.abs((l[0].x + l[1].x) / 2 - axisX) > 0.12 ? 'E_EKSEN' : null;
    },
    // Yarım: iki yarım aynı noktada buluşur.
    join(list) { const [a, b] = list; return Math.abs(a.x - b.x) > 0.12 || Math.abs(a.base - b.base) > 0.14 ? 'E_YARIM' : null; },
    // Taslak: her gölge taslaktaki yerine.
    plan(list, rule) { return list.some((o, i) => Math.hypot(o.x - rule.spots[i][0], o.y - rule.spots[i][1]) > 0.2) ? 'E_PLAN' : null; },
  };

  /** Boyama sırası (indisler): arkadaki (tabanı yukarıda) önce, öndeki en son. */
  function paintOrder(list, rule = {}) {
    const front = (o) => (o.shape === rule.front ? 1 : 0);
    return list.map((_, i) => i).sort((a, b) => front(list[a]) - front(list[b]) || list[b].base - list[a].base);
  }

  // ---- gölge ölçüleri
  const axesOf = (q) => [...q.axes].map((c) => AXES[c]);
  const aim = (q, a) => q.target?.[a] || 0;
  const posed = (S, i) => {
    const q = task(S).pieces[i], o = S.pose[i];
    if (!axesOf(q).length) return true;
    const v = G.pose(q, o);
    return v >= 0.93 || (v >= THRESH - 0.1 && axesOf(q).every((a) => Math.abs(wrap(o[a] - aim(q, a))) <= ANGLE));
  };
  const spotted = (S, i) => Math.hypot(S.pose[i].u, S.pose[i].v) <= SPOT && Math.abs(S.pose[i].s - 1) <= 0.11;
  const lampKeys = (t) => [...(t.lamp.includes('x') ? ['x', 'y'] : []), ...(t.lamp.includes('d') ? ['d'] : [])];
  const lampOff = (S) => lampKeys(task(S)).some((k) => Math.abs(S.lamp[k]) > 0.5);
  const unpicked = (t) => !!t.choose && !!t.pieces[t.choose.i].none;
  const wrongPick = (S) => { const c = task(S).choose; return !!c && !c.free && (unpicked(task(S)) || task(S).pieces[c.i].shape !== S.queue[S.ti].pieces[c.i].shape); };
  /** Şimdiki durum hedefi tutuyor mu? null = tuttu, yoksa neden. */
  function verdict(S) {
    const t = task(S);
    if (t.lamp) return lampOff(S) ? 'E_ISIK' : null;
    if (unpicked(t)) return 'E_SEC'; // parça henüz seçilmedi
    if (t.walk) return !posed(S, 0) ? 'E_BICIM' : S.walking || Math.abs(S.pose[0].u) > WALK || Math.abs(S.pose[0].s - 1) > 0.11 ? 'E_YER' : null;
    if (t.twin) return !posed(S, 0) ? 'E_BICIM' : S.seen[0] && S.seen[1] ? null : 'E_IKI';
    if (wrongPick(S)) return t.rule ? 'E_YARIM' : 'E_BICIM';
    for (let i = 0; i < t.pieces.length; i++) if (!posed(S, i)) return 'E_BICIM';
    if (t.rule) return judge(wallList(S), t.rule, S.axis) || (t.frame && !S.frame ? 'E_GALERI' : null);
    for (let i = 0; i < t.pieces.length; i++) if ((t.pieces[i].move || t.pieces[i].size) && !spotted(S, i)) return 'E_BICIM';
    return null;
  }
  const near = (S) => verdict(S) === null;
  // Beş ışık: en uzak parçaya göre. Üçgen kurulmadan en çok iki ışık yanar.
  function score(S) {
    const t = task(S);
    if (near(S)) return 1;
    if (wrongPick(S)) return 0.3;
    if (t.lamp) {
      const far = lampKeys(t).reduce((n, k) => n + Math.abs(S.lamp[k]), 0);
      return Math.max(0, THRESH - 0.01 - far * 0.04);
    }
    let worst = 1;
    t.pieces.forEach((q, i) => {
      let s = axesOf(q).length ? G.pose(q, S.pose[i]) : 1;
      if (q.move && !t.rule) s *= Math.max(0.3, 1 - Math.hypot(S.pose[i].u, S.pose[i].v) * 0.45);
      worst = Math.min(worst, s);
    });
    return Math.min(worst, t.rule ? 0.55 : THRESH - 0.01);
  }
  const dots = (v) => DOTS.filter((d) => v >= d).length;
  // Yardımsız görevde ışıklar ancak ipucuyla ya da birkaç denemeden sonra görünür.
  const lit = (S) => !SOLO.has(task(S).kind) || S.hint > 0 || S.releases >= 5;
  // Kurallı görevde oyuncu "Bak" der; tek gölgede bırakıp beklemek yeter.
  const needsLook = (t) => !!t.rule;

  // ---- görev kurma (tohumlu)
  /** Üçgenin bir çözümü: her parçanın (u,v,s) hedefi. İpucu oku ve kilitli parçalar bunu kullanır. */
  function solution(q) {
    if (q.rule.type) return arrange(q);
    const tall = (p) => { const b = bounds(p.shape, p.target?.roll); return (b.y1 - b.y0) * p.k; };
    const order = q.pieces.map((_, i) => i).sort((a, b) => tall(q.pieces[b]) - tall(q.pieces[a]));
    const apex = order[0];
    const sides = [0, 1, 2].filter((i) => i !== apex);
    const BASE = -0.75, lift = Math.max(0, Math.max(...sides.map((i) => tall(q.pieces[i]))) + 0.26 - tall(q.pieces[apex]));
    const w = (i) => { const b = bounds(q.pieces[i].shape); return (b.x1 - b.x0) * q.pieces[i].k; };
    const gap = Math.max(1.04, ...sides.map((i) => Math.ceil(((w(i) + w(apex)) / 2) * 0.78 / 0.08) * 0.08));
    const at = (i, x, base) => { const p = q.pieces[i], b = bounds(p.shape, p.target?.roll); return { u: r2(Math.round((x - p.at[0]) / MOVE) * MOVE), v: r2(Math.round((base - b.y0 * p.k - p.at[1]) / MOVE) * MOVE), s: 1 }; };
    const sol = [];
    sol[apex] = at(apex, 0, BASE + lift);
    sol[sides[0]] = at(sides[0], -gap, BASE);
    sol[sides[1]] = at(sides[1], gap, BASE);
    return { apex, sol };
  }
  /** Üçgen dışındaki kuralların tanık yerleşimi. */
  function arrange(q) {
    const kind = q.rule.type;
    const put = (i, x, y, s = 1) => { const p = q.pieces[i]; return { u: r2(Math.round((x - p.at[0]) / MOVE) * MOVE), v: r2(Math.round((y - p.at[1]) / MOVE) * MOVE), s }; };
    const foot = (i, x, base, s = 1) => put(i, x, base - bounds(q.pieces[i].shape).y0 * q.pieces[i].k * s, s);
    const at = q.pieces.findIndex((p) => p.shape === q.rule.front);
    let sol;
    if (kind === 'gap') sol = [put(0, -0.44, 0), put(1, 0.44, 0)];
    else if (kind === 'overlap') { sol = []; const back = 1 - at; sol[back] = foot(back, 0.3, -0.45); const d = ((shadow(q.pieces[at], {}).w + shadow(q.pieces[back], {}).w) / 2) * 0.5; sol[at] = foot(at, 0.3 - d, -0.75); }
    else if (kind === 'rhythm') sol = [foot(0, -1.2, -0.65, 0.76), foot(1, 0, -0.65, 1), foot(2, 1.28, -0.65, 1.24)];
    else if (kind === 'depth') { sol = []; const back = [0, 1, 2].filter((i) => i !== at); sol[at] = foot(at, 0, -0.95, 1.24); sol[back[0]] = foot(back[0], -0.9, -0.3, 0.84); sol[back[1]] = foot(back[1], 0.9, -0.3, 0.84); }
    else if (kind === 'line') sol = [foot(0, -1.2, -0.65), foot(1, 0, -0.65), foot(2, 1.2, -0.65)];
    else if (kind === 'mirror') { const l = q.pieces.findIndex((p) => p.shape === 'testiAyna'); sol = []; sol[l] = foot(l, -0.88, -0.6); sol[1 - l] = foot(1 - l, 0.88, -0.6); }
    else if (kind === 'join') sol = [put(0, 0, 0), put(1, 0, 0)];
    else sol = q.rule.spots.map(([x, y], i) => put(i, x, y));
    return { apex: 0, sol };
  }

  const far = (t, lo = 16, hi = 34) => (t.chance(0.5) ? 1 : -1) * STEP * t.int(lo, hi);
  function open(S, t) {
    const q = copy(S.queue[S.ti]);
    S.task = q; S.hint = 0; S.releases = 0; S.pick = null; S.frame = 0; S.axis = 0; S.walking = !!q.walk; S.side = 0; S.seen = [0, 0]; S.told = null;
    if (q.choose) {
      const c = q.choose, list = c.options;
      if (c.blind) { // sıra tohuma göre karışır; hiçbiri önceden seçili değildir
        for (let i = list.length - 1; i > 0; i--) { const j = t.int(0, i); [list[i], list[j]] = [list[j], list[i]]; }
        q.pieces[c.i].none = true;
        q.pieces[c.i].shape = list.find((o) => o !== q.pieces[c.i].shape); // gizli yer tutucu cevap değildir
      } else q.pieces[c.i].shape = list.find((o) => o !== q.pieces[c.i].shape) || list[0];
    }
    let plan = null;
    if (q.rule) {
      // Seçmeli görevde hedef, doğru parça takılıymış gibi hesaplanır.
      const want = copy(q);
      if (q.choose) want.pieces[q.choose.i].shape = S.queue[S.ti].pieces[q.choose.i].shape;
      plan = solution(want);
      q.sol = plan.sol;
    }
    S.pose = q.pieces.map((pc) => {
      const o = { yaw: 0, pitch: 0, roll: 0, u: 0, v: 0, s: 1 };
      if (pc.lock) { for (const a of axesOf(pc)) o[a] = aim(pc, a); return o; } // hazır parça: doğru duruşta, yerinde
      for (const a of axesOf(pc)) o[a] = aim(pc, a) + (a === 'roll' ? (t.chance(0.5) ? 1 : -1) * STEP * t.int(14, 30) : far(t));
      for (const a of Object.values(AXES)) o[a] = wrap(o[a]);
      if (pc.size) o.s = r2(1 + (t.chance(0.5) ? 1 : -1) * SIZE * t.int(3, 4));
      return o;
    });
    const movers = q.pieces.map((pc, i) => i).filter((i) => q.pieces[i].move && !q.pieces[i].lock);
    if (q.rule) {
      // Dağınık başlangıç: kural tutmayan bir yerleşim.
      // Seçmeli görevde sağ taraf asılı adaylarındır: parça solda başlar.
      const up = t.chance(0.5), slots = q.choose?.blind ? [[-1.75, up ? 0.6 : -0.45]] : up ? [[-1.75, 0.6], [1.75, 0.5], [0, -0.75]] : [[1.75, 0.65], [-1.75, -0.45], [0, -0.75]];
      movers.forEach((i, n) => { const pc = q.pieces[i]; S.pose[i].u = r2(Math.round((slots[n % 3][0] - pc.at[0]) / MOVE) * MOVE); S.pose[i].v = r2(Math.round((slots[n % 3][1] - pc.at[1]) / MOVE) * MOVE); });
      if (q.rule.axis) S.axis = t.chance(0.5) ? 1.6 : -1.6;
      // Rastlantıyla tutan bir başlangıç olmaz.
      if (!judge(q.pieces.map((pc, i) => shadow(pc, S.pose[i])), q.rule, S.axis)) S.pose[movers[0]].u = r2(S.pose[movers[0]].u + 10 * MOVE);
    } else {
      const slots = t.chance(0.5) ? [[-0.9, 0.45], [0.9, 0.45], [0, -0.7]] : [[0.9, -0.55], [-0.9, -0.55], [0, 0.65]];
      movers.forEach((i, n) => { const pc = q.pieces[i], o = S.pose[i]; o.u = r2(Math.round((slots[n][0] - pc.at[0]) / MOVE) * MOVE); o.v = r2(Math.round((slots[n][1] - pc.at[1]) / MOVE) * MOVE); if (Math.hypot(o.u, o.v) < 0.4) o.u = r2(o.u + 8 * MOVE); });
    }
    S.lamp = { x: 0, y: 0, d: 0 };
    if (q.lamp) {
      const one = () => (t.chance(0.5) ? 1 : -1) * t.int(5, 8);
      if (q.lamp.includes('x')) { S.lamp.x = one(); S.lamp.y = t.int(3, 6); }
      if (q.lamp.includes('d')) S.lamp.d = one();
    }
    S.msg = { key: `say.L${S.lv + 1}.${SOLO.has(q.kind) ? 'solo' : q.kind}`, tone: 'info' };
  }
  function enter(S, lv, t) {
    S.lv = lv; S.ti = 0; S.stage = 'intro'; S.records = []; S.errors = 0;
    S.queue = copy(D.LEVELS[lv].tasks);
    open(S, t);
    S.events.push({ type: 'level_started', payload: { levelId: id(S), phase: LEVELS[lv].phase } });
  }
  /** Sıradaki seviye: bitmemiş ilk seviye (eski seviyeyi yeniden oynamak ilerlemeyi silmez). */
  const front = (S) => D.LEVELS.findIndex((_, i) => !S.done.includes(i));

  // ---- tanığın bir sonraki doğru hamlesi (ipucu yönü de buradan)
  function nextMove(S) {
    const t = task(S);
    if (t.choose && !t.choose.free && (unpicked(t) || t.pieces[t.choose.i].shape !== S.queue[S.ti].pieces[t.choose.i].shape)) return `pick:${S.queue[S.ti].pieces[t.choose.i].shape}`;
    if (t.lamp) { for (const k of lampKeys(t)) if (Math.abs(S.lamp[k]) > 0.5) return `l${k}${S.lamp[k] < 0 ? '+' : '-'}`; return 'settle'; }
    for (let i = 0; i < t.pieces.length; i++) {
      const q = t.pieces[i], o = S.pose[i];
      if (q.lock) continue;
      // Sürükleyip bırakınca açı küsuratlı kalabilir; parça doğru duruştaysa dokunulmaz.
      if (!posed(S, i)) for (const c of q.axes) { const d = wrap(o[AXES[c]] - aim(q, AXES[c])); if (Math.abs(d) >= STEP / 2) return `${c}${d > 0 ? '-' : '+'}:${i}`; }
    }
    if (t.walk) return S.walking ? 'stop:0' : verdict(S) ? 'walk:0' : 'settle';
    if (t.twin) return S.seen[S.side] ? `side:${1 - S.side}` : 'settle';
    for (let i = 0; i < t.pieces.length; i++) {
      const q = t.pieces[i], o = S.pose[i];
      if (q.lock) continue;
      const want = t.sol ? t.sol[i] : { u: 0, v: 0, s: 1 };
      if (q.size && Math.abs(o.s - want.s) > SIZE / 2) return `${want.s > o.s ? 'big' : 'small'}:${i}`;
      if (q.move) {
        if (Math.abs(o.u - want.u) > MOVE / 2) return `m${o.u > want.u ? 'l' : 'r'}:${i}`;
        if (Math.abs(o.v - want.v) > MOVE / 2) return `m${o.v > want.v ? 'd' : 'u'}:${i}`;
      }
    }
    if (t.rule?.axis) { const l = wallList(S), x = t.rule.type === 'mirror' ? (l[0].x + l[1].x) / 2 : l[solution(t).apex].x; if (Math.abs(S.axis - x) > 0.05) return `axis${x > S.axis ? '+' : '-'}`; }
    if (t.frame && !S.frame) return 'frame:1';
    return needsLook(t) ? 'bak' : 'settle';
  }

  function solved(S) {
    const t = task(S);
    const alone = SOLO.has(t.kind) && S.hint === 0;
    const shapes = t.label ? [t.label] : t.twin ? [t.pieces[0].shape, t.pieces[0].twin] : t.pieces.map((q) => q.shape);
    // Çok sayıda bırakışla (deneme yanılma) bulunan duruş bağımsız kanıt sayılmaz.
    const few = S.releases <= t.pieces.length + 1 + (t.twin ? 1 : 0);
    S.records.push({ kind: t.kind, hint: S.hint, errors: S.errors, releases: S.releases, shapes, repeat: !!t.repeat, independent: alone && !S.errors && few });
    S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: taskId(S), stepId: t.lamp ? 'light' : 'turn', correct: true, errorCode: null, hintLevel: S.hint, response: shapes.join('+') } });
    // Yardımsız olması gereken görev ipucuyla çözüldüyse yeni parçalarla bir kez daha gelir.
    if (SOLO.has(t.kind) && S.hint > 0 && !t.repeat) {
      const again = copy(S.queue[S.ti]);
      again.repeat = true;
      const swap = (s) => D.SWAP[s] || s;
      if (again.twin) { const q = again.pieces[0]; [q.shape, q.twin] = [q.twin, q.shape]; }
      else if (!again.label && !again.choose && !again.rule?.type && !again.mural) {
        again.pieces.forEach((q) => { q.shape = swap(q.shape); });
        if (again.rule?.focus) again.rule.focus = swap(again.rule.focus);
      } else again.pieces.forEach((q) => { q.style = q.style === 'shards' ? 'slats' : 'shards'; });
      S.queue.splice(S.ti + 1, 0, again);
    }
    // Duruş tam oturur; yerleri oyuncunun koyduğu gibi kalır (üçgeni oyun düzeltmez).
    t.pieces.forEach((q, i) => { const o = S.pose[i]; for (const a of Object.values(AXES)) o[a] = wrap(aim(q, a)); if (!t.rule) { o.u = 0; o.v = 0; o.s = 1; } });
    if (t.lamp) S.lamp = { x: 0, y: 0, d: 0 };
    // Bulunan resim atölyenin çerçevesine asılır (son iki resim).
    const list = wallList(S).map((o, i) => ({ shape: o.shape, x: r2(t.pieces[i].at[0] + S.pose[i].u), y: r2(t.pieces[i].at[1] + S.pose[i].v), k: r2(t.pieces[i].k * S.pose[i].s), roll: t.pieces[i].target?.roll || 0 }));
    if (t.twin) list.push({ ...list[0], shape: t.pieces[0].twin, x: -list[0].x });
    const order = t.rule ? paintOrder(wallList(S), t.rule) : list.map((_, i) => i); // öndeki en son boyanır
    S.hung = [order.map((i) => list[i]), ...S.hung].slice(0, 2);
    S.stage = 'found';
    S.msg = { key: S.lv ? `found.L${S.lv + 1}` : `found.L1.${shapes[0]}`, tone: 'ok' };
  }

  /** Parmakla sürükleyip bırakma: bırakılan değer aynen yazılır (adımlara yuvarlanmaz). */
  function drop(S, what, value) {
    const t = task(S), num = (v, lo, hi) => (Number.isFinite(v) ? clamp(v, lo, hi) : 0);
    if (value === undefined || value === null) return false;
    if (what === 'lamp') { if (!t.lamp) return false; for (const k of ['x', 'y', 'd']) S.lamp[k] = num(Math.round(value[k] * 4) / 4, -10, 10); return true; }
    if (what === 'axis') { if (!t.rule?.axis) return false; S.axis = r2(num(value, -1.8, 1.8)); return true; }
    const q = t.pieces[+what], o = S.pose[+what];
    if (!q || q.lock || q.none) return false;
    for (const c of q.axes) o[AXES[c]] = r2(wrap(value[AXES[c]] || 0));
    if (q.move) { o.u = r2(num(value.u, -2.4, 2.4)); o.v = r2(num(value.v, -1.6, 1.6)); }
    if (q.size) o.s = r2(num(value.s, 0.68, 1.4));
    return true;
  }
  function step(S, a, value) {
    const t = task(S);
    const [verb, arg] = a.split(':');
    if (verb === 'drag') {
      return drop(S, arg, value);
    }
    if (verb === 'pick') {
      if (!t.choose || !t.choose.options.includes(arg)) return false;
      S.pick = arg; t.pieces[t.choose.i].shape = arg; delete t.pieces[t.choose.i].none;
      S.msg = { key: 'say.picked', tone: 'info' };
      return true;
    }
    if (verb === 'frame') { S.frame = +arg; return true; }
    if (verb === 'side') {
      if (!t.twin) return false;
      S.side = arg === '1' ? 1 : 0;
      if (!S.seen[S.side]) { // öteki lamba yanınca parça döner: o resim ayrıca aranır
        const n = S.seedlings[(S.used + S.side) % S.seedlings.length];
        S.pose[0].yaw = wrap(aim(t.pieces[0], 'yaw') + (n % 2 ? 1 : -1) * STEP * (16 + (n % 19)));
        S.msg = { key: 'twin.turn', tone: 'info' };
      }
      return true;
    }
    if (verb === 'walk') { if (!t.walk) return false; S.walking = true; return true; }
    if (verb === 'stop') { // yürüyen gölge dokunulan yerde durur
      if (!t.walk || !S.walking) return false;
      const at = value || { u: 0, s: 1 };
      S.pose[0].u = r2(clamp(+at.u || 0, -2, 2)); S.pose[0].s = r2(clamp(+at.s || 1, 0.68, 1.4)); S.walking = false;
      return true;
    }
    if (verb === 'axis+' || verb === 'axis-') { S.axis = r2(clamp(S.axis + (verb === 'axis+' ? 0.1 : -0.1), -1.8, 1.8)); return true; }
    const m = /^l([xyd])([+-])$/.exec(a);
    if (m) { S.lamp[m[1]] = clamp(S.lamp[m[1]] + (m[2] === '+' ? 1 : -1), -10, 10); return true; }
    const i = +arg, o = S.pose[i];
    if (!o) return false;
    if (AXES[verb[0]] && verb.length === 2) {
      const d = verb[1] === '+' ? STEP : -STEP, axis = AXES[verb[0]];
      o[axis] = wrap(o[axis] + d);
    } else if (verb === 'big' || verb === 'small') o.s = r2(clamp(o.s + (verb === 'big' ? SIZE : -SIZE), 0.68, 1.4));
    else if (verb === 'ml' || verb === 'mr') o.u = r2(clamp(o.u + (verb === 'mr' ? MOVE : -MOVE), -2.4, 2.4));
    else if (verb === 'mu' || verb === 'md') o.v = r2(clamp(o.v + (verb === 'mu' ? MOVE : -MOVE), -1.6, 1.6));
    else return false;
    return true;
  }

  function moves(S) {
    const t = task(S), out = [];
    const add = (ids) => ids.forEach((i) => out.push({ id: i, type: 'move' }));
    const drag = (what) => out.push({ id: `drag:${what}`, type: 'move', idle: true });
    if (t.lamp) { if (t.lamp.includes('x')) add(['lx+', 'lx-', 'ly+', 'ly-']); if (t.lamp.includes('d')) add(['ld+', 'ld-']); drag('lamp'); return out; }
    if (t.choose) add(t.choose.options.map((c) => `pick:${c}`));
    if (t.walk) add([S.walking ? 'stop:0' : 'walk:0']);
    if (t.twin) add([`side:${1 - S.side}`]);
    t.pieces.forEach((q, i) => {
      if (q.lock || q.none) return;
      for (const c of q.axes) add([`${c}+:${i}`, `${c}-:${i}`]);
      if (q.move) add([`ml:${i}`, `mr:${i}`, `mu:${i}`, `md:${i}`]);
      if (q.size) add([`big:${i}`, `small:${i}`]);
      drag(i);
    });
    if (t.rule?.axis) { add(['axis+', 'axis-']); drag('axis'); }
    if (t.frame) add(['frame:1', 'frame:2', 'frame:3']);
    return out;
  }

  const RULES = {
    LEVELS, ERROR_TO_LEVEL, STEP, MOVE, SIZE, THRESH, DOTS,
    init(seed, t) {
      const S = { v: 6, lv: 0, ti: 0, stage: 'intro', task: null, queue: [], records: [], done: [], hung: [], errors: 0, msg: null, events: [] };
      S.seedlings = Array.from({ length: 400 }, () => t.int(0, 1e9));
      S.used = 0;
      enter(S, 0, dice(S));
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.stage === 'intro') { acts.push({ id: 'start', type: 'go' }); for (const n of S.done) if (n !== S.lv) acts.push({ id: `go:${n}`, type: 'go', idle: true }); }
      if (S.stage === 'play') {
        acts.push(...moves(S));
        acts.push(needsLook(task(S)) ? { id: 'bak', type: 'settle' } : { id: 'settle', type: 'settle' });
        if (S.hint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
      }
      if (S.stage === 'found' || S.stage === 'levelDone') acts.push({ id: 'next', type: 'go' });
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const act = a.id;
      if (act === 'listen') return;
      if (S.stage === 'intro') {
        if (act === 'start') S.stage = 'play';
        else if (act.startsWith('go:')) enter(S, +act.slice(3), dice(S));
        return;
      }
      if (S.stage === 'play') {
        if (act === 'hint') {
          S.hint += 1;
          const [verb, arg] = nextMove(S).split(':'), name = verb.replace(/[+-]$/, ''), way = name !== verb ? (verb.endsWith('+') ? '.on' : '.back') : '';
          const many = task(S).pieces.length > 1 && /^\d+$/.test(arg || '');
          S.msg = { key: S.hint === 1 ? `look.${name}${many ? '.n' : ''}` : `hint.${name}${way}`, tone: 'hint', n: many ? +arg + 1 : 0 };
          S.events.push({ type: 'hint_used', payload: { levelId: id(S), taskId: taskId(S), hintLevel: S.hint } });
          return;
        }
        if (act === 'settle' || act === 'bak') {
          S.releases += 1;
          if (task(S).twin && posed(S, 0)) S.seen[S.side] = 1;
          const why = verdict(S);
          if (!why) { solved(S); return; }
          if (why === 'E_SEC') { S.releases -= 1; S.msg = { key: 'pick.first', tone: 'info' }; return; }
          const c = task(S).choose;
          if (c && !c.free && wrongPick(S) && (act === 'bak' || posed(S, c.i))) { // yanlış seçim: neyin farklı olduğu söylenir
            const shape = task(S).pieces[c.i].shape;
            S.msg = { key: `diff.${shape}`, tone: 'warn' };
            if (S.told !== shape) {
              S.told = shape; S.errors += 1;
              S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: taskId(S), stepId: 'pick', correct: false, errorCode: why, hintLevel: S.hint, response: shape } });
            }
            return;
          }
          if (act === 'settle' && why === 'E_IKI') { S.releases -= 1; S.msg = { key: 'twin.other', tone: 'info' }; return; }
          if (act === 'settle') { S.msg = { key: `far.${dots(score(S)) >= 3 ? 'close' : 'no'}`, tone: 'info' }; return; } // parmak kayması hata sayılmaz
          // "Bak" bilinçli bir cevaptır: neden gösterilir.
          S.errors += 1;
          S.events.push({ type: 'attempt', payload: { levelId: id(S), taskId: taskId(S), stepId: 'bak', correct: false, errorCode: why, hintLevel: S.hint, response: why } });
          S.msg = { key: `why.${why}`, tone: 'warn' };
          return;
        }
        const value = S.pending; delete S.pending;
        if (act === 'stop:0') {
          if (!step(S, act, value)) return;
          if (!verdict(S)) { solved(S); return; }
          S.releases += 1; S.msg = { key: posed(S, 0) ? 'walk.no' : 'walk.turn', tone: 'info' };
          return;
        }
        if (step(S, act, value) && !act.startsWith('pick') && /^(far|why|hint)/.test(S.msg.key)) S.msg = { key: `say.L${S.lv + 1}.${SOLO.has(task(S).kind) ? 'solo' : task(S).kind}`, tone: 'info' };
        return;
      }
      if (act !== 'next') return;
      if (S.stage === 'found') {
        if (S.ti + 1 < S.queue.length) { S.ti += 1; S.stage = 'play'; open(S, dice(S)); return; }
        S.stage = 'levelDone';
        if (!S.done.includes(S.lv)) S.done.push(S.lv);
        S.msg = { key: `end.L${S.lv + 1}`, tone: 'ok' };
        const r = S.records;
        S.events.push({ type: 'level_completed', payload: { levelId: id(S), phase: LEVELS[S.lv].phase, tasksTotal: r.length, tasksCorrect: r.length, tasksIndependentCorrect: r.filter((x) => x.independent).length } });
        if (S.lv === 0) S.events.push({ type: 'tutorial_completed', payload: { levelId: id(S) } });
        return;
      }
      if (S.stage === 'levelDone') {
        const n = front(S);
        if (n >= 0) enter(S, n, dice(S));
        else S.stage = 'done';
      }
    },
    status(S) { return S.stage === 'done' ? 'won' : 'playing'; },
    phase(S) { return `unit-${Math.floor(S.lv / 5) + 1}`; },
    progress(S) { return S.stage === 'done' ? 1 : Math.min(0.99, (S.done.length + (S.stage === 'levelDone' ? 0 : S.ti / S.queue.length)) / D.LEVELS.length); },
    tags(S, a) {
      if (S.stage !== 'play' || a.type === 'hint' || a.id.startsWith('drag:')) return [];
      const k = `K${Math.floor(S.lv / 5) + 1}`;
      if (a.type === 'settle') return [`${k}:${near(S) ? 'follow' : 'violate'}`];
      return a.type === 'move' ? [`${k}:${this.goodActions(S).has(a.id) ? 'follow' : 'violate'}`] : [];
    },
    goodActions(S) {
      if (S.stage === 'intro') return new Set(['start']);
      if (S.stage === 'found' || S.stage === 'levelDone') return new Set(['next']);
      return S.stage === 'play' ? new Set([nextMove(S)]) : new Set();
    },
    solve(S0, limit = 12000) {
      const S = copy(S0);
      const out = [];
      while (S.stage !== 'done' && out.length < limit) {
        const [good] = this.goodActions(S);
        const a = this.actions(S).find((x) => x.id === good);
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    paintOrder, WALK, task, def, score, dots, lit, near, verdict, maxHint, nextMove, needsLook, judge, wallList, shadow, bounds, posed, spotted, open, front,
    /** Kayıt bu sürümün ve eksiksiz mi? Değilse açılmaya çalışılmaz; seviye baştan kurulur. */
    restorable(s) {
      const shapes = (list) => Array.isArray(list) && list.length > 0 && list.every((q) => q && G.SILHOUETTES[q.shape]);
      const nums = (o, keys) => !!o && keys.every((k) => Number.isFinite(o[k]));
      const level = !!s && s.v === 6 && Number.isInteger(s.lv) && D.LEVELS[s.lv];
      if (!level || !['intro', 'play', 'found', 'levelDone', 'done'].includes(s.stage)) return false;
      if (![s.queue, s.records, s.done, s.seedlings, s.hung, s.seen].every(Array.isArray) || !s.seedlings.length || !Number.isInteger(s.used)) return false;
      if (s.queue.length < level.tasks.length || s.queue.length > level.tasks.length * 2 || !s.queue.every((q) => q && shapes(q.pieces))) return false;
      if (!Number.isInteger(s.ti) || s.ti < 0 || s.ti >= s.queue.length || !s.task || !shapes(s.task.pieces) || s.task.pieces.length !== s.queue[s.ti].pieces.length) return false;
      return Array.isArray(s.pose) && s.pose.length === s.task.pieces.length && s.pose.every((o) => nums(o, ['yaw', 'pitch', 'roll', 'u', 'v', 's']))
        && nums(s.lamp, ['x', 'y', 'd']) && typeof s.msg?.key === 'string' && s.hung.every(shapes);
    },
    /** Başka sürümden ya da bozuk kayıt: bitmiş seviyeler bitmiş kalır, bulunulan seviye baştan açılır. */
    migrate(s) {
      if (RULES.restorable(s)) return { ...s, events: [] };
      if (!s || ![1, 2, 3, 4, 5, 6].includes(s.v) || !Array.isArray(s.done) || !Array.isArray(s.seedlings) || !s.seedlings.length) return null;
      const done = [...new Set(s.done.filter((n) => Number.isInteger(n) && D.LEVELS[n]))];
      const hung = (Array.isArray(s.hung) ? s.hung : []).filter((list) => Array.isArray(list) && list.every((o) => o && G.SILHOUETTES[o.shape] && [o.x, o.y, o.k].every(Number.isFinite)));
      const S = { v: 6, lv: 0, ti: 0, stage: 'intro', task: null, queue: [], records: [], done, hung, errors: 0, msg: null, events: [], seedlings: s.seedlings, used: Number.isInteger(s.used) ? s.used : 0, turn: s.turn, log: s.log, seed: s.seed, _rng: s._rng };
      const here = Number.isInteger(s.lv) && D.LEVELS[s.lv] && s.stage !== 'done' && !(s.stage === 'levelDone' && done.includes(s.lv));
      const n = here ? s.lv : front(S);
      enter(S, n < 0 ? D.LEVELS.length - 1 : n, dice(S));
      if (n < 0) S.stage = 'done';
      S.events = [];
      return S;
    },
    cleanNickname: (v) => (typeof v === 'string' ? v.replace(/[<>{}]/g, '').trim().slice(0, 24) : ''),
  };
  // Tohumdan türeyen küçük zar: görev kurulumu kayıttan sonra da aynı kalır.
  function dice(S) {
    let n = (S.seedlings[S.used++ % S.seedlings.length] ^ (S.used * 2654435761)) >>> 0;
    const rand = () => { n = (n + 0x6d2b79f5) >>> 0; let x = Math.imul(n ^ (n >>> 15), n | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    return { int: (a, b) => a + Math.floor(rand() * (b - a + 1)), chance: (p) => rand() < p };
  }
  window.GAME_RULES = RULES;
})();
