// Kristal Madeni — saf kurallar (DOM ve Phaser yok). Tahta: 6 satır × 7 sütun.
// Kaynak tahta mantığı: Phaser 4.3 örneği "Match 3" (MatchFinder.js, Board.js), © Phaser Studio Inc., MIT.
// Değişen: eşleşme "üç eş taş" değil, soldan sağa ya da yukarıdan aşağıya örüntüyü sürdüren en az üç komşudur.
(() => {
  'use strict';
  const ROWS = 6, COLS = 7, SHOWN = 3, DEPTH = 80, P = 'G06-01-13-L0';   // DEPTH: kuyu ölçeği her görevde aynı, cevaba dair iz vermez
  const VEIN = ['E_RULE', 'E_STEP', 'E_START', 'E_SKIP', 'E_REVERSE', 'E_MULT', 'E_FIRST_DIFF'], FAR = ['E_JUMPS', 'E_PROPORTION', 'E_NO_START', 'E_CALC'];
  const LEVELS = [
    { id: P + 1, phase: 'model', kind: 'vein', n: 2, need: 0, errors: VEIN },
    { id: P + 2, phase: 'guided', kind: 'vein', n: 2, need: 0, errors: VEIN },
    { id: P + 3, phase: 'independent', kind: 'vein', n: 3, need: 2, errors: [...VEIN, 'E_CLAIM'] },
    { id: P + 4, phase: 'guided', kind: 'well', n: 3, need: 0, errors: FAR },
    { id: P + 5, phase: 'transfer', kind: 'tunnel', n: 2, need: 2, errors: FAR },
  ];
  const ERROR_TO_LEVEL = { E_RULE: P + 1, E_STEP: P + 1, E_START: P + 1, E_SKIP: P + 1, E_REVERSE: P + 1, E_CLAIM: P + 1, E_MULT: P + 2, E_FIRST_DIFF: P + 2, E_JUMPS: P + 4, E_PROPORTION: P + 4, E_NO_START: P + 4, E_CALC: P + 4 };
  const INDEP = new Set(['independent', 'transfer']);
  const level = (s) => LEVELS[s.li], indep = (s) => INDEP.has(level(s).phase);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });

  // ---- tohumlu rastgelelik durumun içindedir: aynı tohum, aynı oyun
  function rnd(s) {
    s.rng = (s.rng + 0x6d2b79f5) >>> 0; let t = s.rng;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const pick = (s, a) => a[Math.floor(rnd(s) * a.length)];
  const shuffle = (s, a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rnd(s) * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  // ---- örüntü
  const term = (v, i) => (v.op === '+' ? v.a + v.n * i : v.a * v.n ** i);
  const A = (a, n) => ({ op: '+', a, n }), M = (a, n) => ({ op: '×', a, n });
  const BANK = {
    second: [A(5, 4), A(2, 5), A(6, 4), A(7, 5), A(3, 4), A(9, 4)],
    mulGuided: [M(3, 2), M(5, 2), M(2, 3)],
    twin: [A(6, 6), A(4, 4), A(5, 5), A(8, 8), A(7, 7), A(9, 9)],          // ilk aralık ×2 gibi görünür: 6, 12, 18
    mul: [M(4, 2), M(1, 3), M(7, 2), M(6, 2), M(3, 3), M(9, 2)],           // ilk aralık toplama gibi görünür: 4, 8, 16
    plain: [A(11, 6), A(9, 7), A(13, 8), A(8, 6), A(12, 9), A(15, 7), A(10, 8)],
    well: [{ a: 4, n: 3, k: 10 }, { a: 7, n: 5, k: 8 }, { a: 3, n: 6, k: 9 }, { a: 10, n: 4, k: 12 }, { a: 8, n: 7, k: 7 }, { a: 6, n: 8, k: 9 }, { a: 9, n: 5, k: 11 }],
    tunnel: [{ shape: 'square', a: 4, n: 3 }, { shape: 'triangle', a: 3, n: 2 }, { shape: 'hex', a: 6, n: 5 }, { shape: 'house', a: 5, n: 4 }],
  };
  const vid = (v) => (v.shape && v.k ? `${v.shape}-${v.k}` : v.k ? `${v.a}a${v.n}-${v.k}` : `${v.fig ? 'f' : ''}${v.a}${v.op === '+' ? 'a' : 'm'}${v.n}`);
  function fresh(s, list, li) {
    const free = list.filter((v) => !s.seen.includes(`${LEVELS[li].id}-${vid(v)}`));
    return { ...pick(s, free.length ? free : list) };
  }
  // Görevler sırayla kurulur; yanlış yapılan görevin yerine aynı becerinin başka sayılarla yenisi eklenir.
  function makeTask(s, i, like) {
    const li = s.li; let v;
    if (li === 0) v = i === 0 ? A(4, 3) : fresh(s, BANK.second, li);
    else if (li === 1) v = i === 0 ? { ...A(3, 2), fig: true } : fresh(s, BANK.mulGuided, li);
    else if (li === 2) v = { ...fresh(s, BANK[like || s.order[i]], li), bank: like || s.order[i] };
    else if (li === 3) v = i === 0 ? { a: 5, n: 4, k: 6 } : fresh(s, BANK.well, li);
    else {
      const used = s.tasks.map((t) => t.shape), l = BANK.tunnel.filter((x) => !used.includes(x.shape)).flatMap((x) => [7, 8, 9, 10, 11, 12].map((k) => ({ ...x, k })));
      v = fresh(s, l.length ? l : BANK.tunnel.flatMap((x) => [7, 8, 9, 10, 11, 12].map((k) => ({ ...x, k }))), li);
    }
    v.id = `${LEVELS[li].id}-${vid(v)}`; s.seen.push(v.id);
    if (LEVELS[li].kind === 'vein') prepVein(s, v);
    else if (LEVELS[li].kind === 'well') prepWell(s, v);
    else v.ans = v.a + v.n * (v.k - 1);
    return v;
  }
  function prepVein(s, v) {
    v.load = 9;                       // vagonun alacağı kristal sayısı
    v.goal = v.op === '×' || v.fig ? 2 : 3;
    v.terms = Array.from({ length: SHOWN + v.goal + (v.op === '+' && !v.fig ? 1 : 0) }, (_, i) => term(v, i));
    const bad = [], T = v.terms, all = Array.from({ length: 14 }, (_, i) => term(v, i)), put = (x) => { if (x > 0 && !all.includes(x) && !bad.includes(x) && !fits(x)) bad.push(x); };
    // Çeldiriciler kurala uyan bir üçlü kuramaz: 4, 7, 10 damarında tahtada 12, 15, 18 dizilirse kurala uyduğu hâlde sayılmaz ve oyun yanlış görünür.
    const step = (x, i) => (v.op === '×' ? x * v.n ** i : x + v.n * i), has = (x) => all.includes(x) || bad.includes(x);
    const fits = (x) => [-2, -1, 0].some((o) => [0, 1, 2].every((i) => i + o === 0 || has(step(x, i + o))));
    if (v.fig) { /* şekil görevinde her taş gerçek bir L: dizi dışı sayı yok, biçim cevabı ele vermez */ }
    else if (v.op === '+') {                                              // başka yerden başlayan aynı adım + bir eksik/fazla sayanlar
      const d = v.n > 2 ? 1 + Math.floor(rnd(s) * (v.n - 1)) : 1; [2, 3, 4].forEach((j) => put(v.a + d + v.n * (j - (d > v.n / 2 ? 1 : 0))));
      put(T[3] + (rnd(s) < .5 ? 1 : -1)); put(T[4] + (rnd(s) < .5 ? 1 : -1)); put(T[5] - 1);
    } else {                                                              // yalnız ilk farka bakanın dizisi: 4, 8, 12, 16, 20
      const d = T[1] - T[0]; [2, 3, 4, 5].forEach((j) => put(v.a + d * j)); put(T[2] + (T[2] - T[1])); put(T[3] + (T[2] - T[1]));
    }
    v.bad = bad.slice(0, 5);
    const g = shuffle(s, [0, 1, 2, 3, 4, 5, 6]); v.gem = {};              // renk/kesim yalnız değeri tanıtır; doğruluğu ele vermez
    shuffle(s, [...T, ...v.bad]).forEach((x, i) => { v.gem[x] = g[i % 7]; });
  }
  // Kuyu: çocuk matkabın ineceği derinliği kendi ayarlar; seçenek listesi yoktur.
  function prepWell(s, v) { v.ans = v.a + v.n * (v.k - 1); v.tried = []; }

  // ---- tahta (MatchFinder.js uyarlaması: "aynı mı" yerine "bir sonraki terim mi")
  const at = (T, x) => T.indexOf(x);
  function findRuns(grid, T) {
    const runs = [];
    const scan = (cells) => {
      let from = 0;
      for (let i = 1; i <= cells.length; i++) {
        const p = cells[i - 1], c = cells[i], pv = grid[p[0]][p[1]]?.v, cv = c && grid[c[0]][c[1]]?.v, k = c ? at(T, pv) : -1;
        const next = k >= 0 && at(T, cv) === k + 1;
        if (!next) { if (i - from >= 3) runs.push(cells.slice(from, i)); from = i; }
      }
    };
    for (let r = 0; r < ROWS; r++) scan(Array.from({ length: COLS }, (_, c) => [r, c]));
    for (let c = 0; c < COLS; c++) scan(Array.from({ length: ROWS }, (_, r) => [r, c]));
    return runs;
  }
  // Ters duran damar üçlüsü (soldan sağa ya da yukarıdan aşağıya 10, 7, 4) sayılmaz; tahta onu hazır sunmamaya çalışır.
  function backward(grid, T) {
    const X = grid.map((row) => row.map((q) => at(T, q.v)));
    return X.some((row, r) => row.some((k, c) => k >= 2 && ((row[c + 1] === k - 1 && row[c + 2] === k - 2) || (X[r + 1]?.[c] === k - 1 && X[r + 2]?.[c] === k - 2))));
  }
  const flip = (g, a, b) => { const t = g[a[0]][a[1]]; g[a[0]][a[1]] = g[b[0]][b[1]]; g[b[0]][b[1]] = t; };
  // hasValidMoves uyarlaması: önce sönük bir yuvayı yakan hamleler; yuvalar yanınca vagonu dolduran her dizi "işe yarar".
  // Durulmuş tahtada (hazır dizi yok) yeni dizi ancak takas edilen iki kareden geçer; yalnız o satır ve sütunlara bakılır.
  function usefulMoves(grid, v, lit, first) {
    const out = [], full = lit.every(Boolean), X = grid.map((row) => row.map((q) => at(v.terms, q.v)));
    const line = (r, c, dr, dc, got) => {
      let k = X[r][c], n = 1, a = 1, z = 1; if (k < 0) return 0;
      while (X[r - a * dr]?.[c - a * dc] === k - a && k - a >= 0) a++; while (X[r + z * dr]?.[c + z * dc] === k + z) z++;
      n = a + z - 1; if (n < 3) return 0;
      for (let i = k - a + 1; i < k + z; i++) if (i >= SHOWN && i < SHOWN + v.goal && !lit[i - SHOWN]) got.add(i);
      return n;
    };
    const probe = (a, b) => {
      const x = X[a[0]][a[1]], y = X[b[0]][b[1]]; if (x === y) return;
      X[a[0]][a[1]] = y; X[b[0]][b[1]] = x; const row = new Set(), col = new Set(); let h = 0, d = 0;
      for (const [r, c] of [a, b]) { h += line(r, c, 0, 1, row); d += line(r, c, 1, 0, col); }
      X[a[0]][a[1]] = x; X[b[0]][b[1]] = y;
      const gain = full ? h + d : new Set([...row, ...col]).size;
      if (gain) out.push({ a, b, gain, h: full ? h > 0 : row.size > 0, d: full ? d > 0 : col.size > 0 });
    };
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      if (c + 1 < COLS) probe([r, c], [r, c + 1]);
      if (r + 1 < ROWS) probe([r, c], [r + 1, c]);
      if (first && out.length >= first) return out;
    }
    return out;
  }
  // Tahtada hem yan yana hem alt alta kurulabilen dizi olsun: tek yön kalırsa çocuk oyunun yalnız o yöne baktığını sanır.
  // Yuva yakılırken hamle azdır (en çok 2): çok hamle, bakmadan takas edeni de geçirir.
  const bothWays = (m, s) => m.some((x) => x.h) && m.some((x) => x.d) && (m.length <= 2 || s.lit.every(Boolean));
  const gemOf = (s, v) => ({ id: s.nid++, v });
  const off = (v) => (v.bad.length ? v.bad : v.terms.slice(0, 2));
  const draw = (s, v) => (rnd(s) < .64 ? pick(s, v.terms) : pick(s, off(v)));
  function newBoard(s) {
    const v = s.tasks[s.ti];
    for (let n = 0; ; n++) {
      const g = Array.from({ length: ROWS }, () => Array.from({ length: COLS }, () => ({ id: 0, v: draw(s, v) })));
      if (n > 60) plant(s, g, v);
      const trap = v.op === '×' ? v.a + 3 * (v.terms[1] - v.terms[0]) : 0;        // "ilk farkı hep ekle" yolunun dördüncü sayısı
      if (trap && n < 200 && !g.some((row) => row.some((c) => c.v === trap))) continue;
      if (findRuns(g, v.terms).length) continue;
      const moves = usefulMoves(g, v, s.lit); if (moves.length < (n < 200 ? 2 : 1) || (n < 200 && (!bothWays(moves, s) || backward(g, v.terms)))) continue;
      for (const row of g) for (const c of row) c.id = s.nid++;
      s.grid = g; return;
    }
  }
  // Rastgele dolum çözüm vermezse sönük yuvanın üç terimi, biri bir kare kaymış olarak konur.
  function plant(s, g, v) {
    const dark = s.lit.indexOf(false), k = dark < 0 ? 2 : SHOWN + dark, r = 1 + Math.floor(rnd(s) * (ROWS - 1)), c = Math.floor(rnd(s) * (COLS - 2)), T = v.terms;
    g[r][c].v = T[k - 2]; g[r][c + 1].v = T[k - 1]; g[r - 1][c + 2].v = T[k]; g[r][c + 2].v = pick(s, off(v));
  }
  function refill(s, combo, end) {
    const v = s.tasks[s.ti], g = s.grid;
    for (let c = 0; c < COLS; c++) {                                      // Board.collapseAndRefill: önce sütunu sıkıştır
      const col = []; for (let r = ROWS - 1; r >= 0; r--) if (g[r][c]) col.push(g[r][c]);
      for (let r = ROWS - 1; r >= 0; r--) g[r][c] = col[ROWS - 1 - r] || null;
    }
    const holes = []; for (let r = ROWS - 1; r >= 0; r--) for (let c = 0; c < COLS; c++) if (!g[r][c]) holes.push([r, c]);
    const chain = !end && combo < 4 && rnd(s) < .4; let keep = null, one = null;   // one: aranan tahta çıkmazsa en iyi dolum
    for (let n = 0; n < 160; n++) {
      for (const [r, c] of holes) {
        let x = draw(s, v);
        if (chain && rnd(s) < .6) {                                       // düşen kristal bazen komşusunun devamıdır: zincir doğar
          const L = c > 0 && g[r][c - 1] ? at(v.terms, g[r][c - 1].v) : -1, B = r + 1 < ROWS && g[r + 1][c] ? at(v.terms, g[r + 1][c].v) : -1;
          if (L >= 0 && L + 1 < v.terms.length) x = v.terms[L + 1]; else if (B > 0) x = v.terms[B - 1];
        }
        g[r][c] = { id: 0, v: x };
      }
      const runs = findRuns(g, v.terms).length, moves = end || runs ? [] : usefulMoves(g, v, s.lit);
      if (moves.length) { const q = (backward(g, v.terms) ? 0 : 2) + (bothWays(moves, s) ? 1 : 0); if (!one || q > one.q) one = { q, x: holes.map(([r, c]) => g[r][c].v) }; }
      const ok = end ? !runs : runs ? chain : bothWays(moves, s) && !backward(g, v.terms);
      if (ok && (!chain || runs || n > 20)) { keep = true; break; }
      for (const [r, c] of holes) g[r][c] = null;
    }
    if (!keep && one) { holes.forEach(([r, c], i) => { g[r][c] = { id: 0, v: one.x[i] }; }); keep = true; }
    if (!keep && end) { for (const [r, c] of holes) g[r][c] = { id: 0, v: pick(s, off(v)) }; keep = true; }
    if (!keep) return false;
    for (const [r, c] of holes) g[r][c].id = s.nid++;
    return true;
  }
  const shot = (g) => g.map((row) => row.map((c) => [c.id, c.v]));
  const full = (s) => s.lit.every(Boolean) && s.cargo >= s.tasks[s.ti].load;   // yuvalar yandı ve vagon doldu
  function resolve(s) {
    const v = s.tasks[s.ti]; let combo = 0;
    for (;;) {
      const runs = findRuns(s.grid, v.terms); if (!runs.length) break;
      combo += 1;
      const cells = [...new Map(runs.flat().map((p) => [p.join(), p])).values()], vals = runs.map((r) => r.map(([y, x]) => s.grid[y][x].v)), lit = [];
      for (const [r, c] of cells) { const i = at(v.terms, s.grid[r][c].v) - SHOWN; if (i >= 0 && i < v.goal && !s.lit[i]) { s.lit[i] = true; lit.push({ i, r, c }); } }
      const gain = cells.length * 25 * combo; s.cargo += cells.length; s.light += gain; s.best = Math.max(s.best, combo);
      const f = { k: 'clear', ids: cells.map(([r, c]) => s.grid[r][c].id), runs, vals, lit, combo, gain, cargo: s.cargo };
      for (const [r, c] of cells) s.grid[r][c] = null;
      const end = full(s);
      if (!refill(s, combo, end)) { newBoard(s); f.shake = true; }
      f.grid = shot(s.grid); s.fx.push(f);
      if (end) break;
    }
    return combo;
  }

  // ---- yanlış hamle: kristaller arasındaki gerçek ilişkiye bakılır
  function judgeTriple(v, x) {
    const T = v.terms, i = x.map((y) => at(T, y)), d = [x[1] - x[0], x[2] - x[1]], add = v.op === '+';
    const ok = [0, 1].map((j) => (add ? d[j] === v.n : x[j + 1] === x[j] * v.n)), ratio = x[1] % x[0] === 0 && x[2] % x[1] === 0 && x[1] / x[0] === x[2] / x[1] && x[1] > x[0];
    const links = [0, 1].map((j) => ({ ok: ok[j], t: !add && ok[j] ? `×${v.n}` : d[j] < 0 ? `−${-d[j]}` : `+${d[j]}` }));
    let err = 'E_LOOSE', w = 0;
    if (ok[0] && ok[1]) { err = 'E_START'; w = 4; }
    else if (i.every((y) => y >= 0) && i[1] === i[0] - 1 && i[2] === i[1] - 1) { err = 'E_REVERSE'; w = 4; }
    else if (add && ratio) { err = 'E_MULT'; w = 4; }
    else if (!add && d[0] === d[1] && d[0] > 0) { err = 'E_FIRST_DIFF'; w = 4; }
    else if (i.every((y) => y >= 0) && i[0] < i[1] && i[1] < i[2]) { err = 'E_SKIP'; w = 3; }
    else if (d[0] === d[1] && d[0] > 0) { err = 'E_STEP'; w = 3; }
    else if (ok[0] || ok[1]) { err = 'E_STEP'; w = 2; }
    return { err, w, links };
  }
  function diagnose(s, a, b) {
    const v = s.tasks[s.ti]; let best = null;
    for (const [r, c] of [b, a]) for (const [dr, dc] of [[0, 1], [1, 0]]) for (let o = -2; o <= 0; o++) {
      const cells = [0, 1, 2].map((j) => [r + dr * (o + j), c + dc * (o + j)]);
      if (cells.some(([y, x]) => y < 0 || x < 0 || y >= ROWS || x >= COLS)) continue;
      const vals = cells.map(([y, x]) => s.grid[y][x].v), j = judgeTriple(v, vals);
      // Tek uyan bağ taşınan kristale değmiyorsa o bağ zaten oradaydı: çocuk onunla bir şey kurmadı.
      const moved = cells.map(([y, x]) => [a, b].some((p) => p[0] === y && p[1] === x));
      if (j.w === 2 && !j.links.some((l, i) => l.ok && (moved[i] || moved[i + 1]))) Object.assign(j, { err: 'E_LOOSE', w: 0 });
      if (!best || j.w > best.w) best = { ...j, cells, vals };
    }
    return best;
  }

  // ---- akış
  function begin(s, li) {
    Object.assign(s, { li, ti: 0, tasks: [], extra: [], done: false, result: null, log: [], right: 0, clean: 0, indepRight: 0 });
    s.visits[LEVELS[li].id] = (s.visits[LEVELS[li].id] || 0) + 1;
    Object.assign(s, { slips: [], mulClean: false, claimMiss: 0 });
    s.order = shuffle(s, ['twin', 'mul', 'plain']);
    ev(s, 'level_started', { phase: LEVELS[li].phase });
    addTask(s); enter(s, 0);
  }
  function addTask(s, like) { s.tasks.push(makeTask(s, s.tasks.length, like)); }
  const model = (s) => s.li === 0 && s.ti === 0;
  // Yorumlama: Fener bir kural söyler; çocuk ona uymayan ilk kristale dokunur.
  function makeClaim(s) {
    let d, seq, ans;
    if (rnd(s) < 1 / 3) { d = pick(s, [2, 3, 4, 5]); seq = [0, 1, 2, 3, 4].map((i) => d * 2 ** i); ans = 2; }      // yalnız ilk aralığa bakan kural
    else { const a = pick(s, [3, 4, 5, 7]); d = pick(s, [3, 4, 6]); ans = pick(s, [1, 3, 4]); seq = [0, 1, 2, 3, 4].map((i) => a + d * i + (i === ans ? pick(s, [1, -1]) : 0)); }
    return { id: `${level(s).id}-claim-${seq.join('.')}`, d, seq, ans, tried: [] };
  }
  function enter(s, ti) {
    const v = s.tasks[ti], k = level(s).kind;
    Object.assign(s, { ti, wrong: [], own: false, claim: null, hinted: 0, hint: 0, sel: null, bad: null, point: null, grid: null, lit: null, cargo: 0, dial: null, beam: null, planks: 0, built: null, note: null });
    if (k === 'vein') { s.lit = Array(v.goal).fill(false); newBoard(s); s.dial = { op: '+', n: 1 }; s.step = model(s) ? 'intro' : 'tune'; if (model(s)) s.dial = { op: v.op, n: v.n }; }
    else s.step = k;
  }
  function aim(s) { const m = usefulMoves(s.grid, s.tasks[s.ti], s.lit).sort((x, y) => y.gain - x.gain)[0]; return m ? [m.a, m.b] : null; }
  function init(seed) {
    const s = { seed: seed || 1, rng: Math.imul(seed || 1, 2654435761) >>> 0, nid: 1, visits: {}, seen: [], completed: {}, mastered: {}, unlocked: 0, light: 0, best: 0, events: [], fx: [] };
    begin(s, 0); return s;
  }
  function actions(s) {
    const ids = [];
    if (s.step === 'claim') s.claim.seq.forEach((x, i) => { if (!s.claim.tried.includes(i)) ids.push('claim-' + i); });
    if (s.step === 'intro') ids.push('go');
    if (s.step === 'tune') { ids.push(s.dial.op === '+' ? 'op-mul' : 'op-add'); if (s.dial.n < 12) ids.push('n-up'); if (s.dial.n > 1) ids.push('n-down'); ids.push('lamp'); }
    if (s.step === 'mine') for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) ids.push(`tap-${r}-${c}`);
    // planks: kuyuda matkabın derinliği (m), tünelde arabadaki kalas sayısı
    if (s.step === 'well' || s.step === 'tunnel') { const max = s.step === 'well' ? DEPTH : 99; if (s.planks <= max - 10) ids.push('more-10'); if (s.planks < max) ids.push('more-1'); if (s.planks >= 10) ids.push('less-10'); if (s.planks >= 1) ids.push('less-1'); }
    if (s.step === 'well' && s.planks >= 1 && !s.tasks[s.ti].tried.includes(s.planks)) ids.push('dig');
    if (s.step === 'tunnel' && s.planks >= 1) ids.push('build');
    if (canHint(s)) ids.push('hint');
    if (s.step === 'cleared') ids.push('next');
    if (s.step === 'end') { if (s.unlocked > s.li) ids.push('onward'); if (s.result.repair) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];   // sesli okuma: durumu değiştirmez
  }
  const canHint = (s) => ['tune', 'mine', 'well', 'tunnel'].includes(s.step) && !s.hint && !(model(s) && s.point);
  function attempt(s, stepId, err, response) {
    const h = level(s).phase === 'model' ? Math.max(1, s.hinted) : s.hinted;
    ev(s, 'attempt', { taskId: s.tasks[s.ti].id, stepId, correct: !err, errorCode: err || null, hintLevel: h, response: String(response) });
    if (err) { s.wrong.push(err); s.log.push(err); }
  }
  function solved(s) {
    s.right += 1; s.step = 'cleared'; s.sel = null; s.point = null; s.hint = 0;
    const v = s.tasks[s.ti], worked = level(s).kind !== 'vein' || s.own;          // en az bir görünmeyen terimi çocuğun kendi takası bulmalı
    const clean = !s.wrong.length && !s.hinted && worked; s.wasClean = clean;
    if (clean) { s.clean += 1; if (indep(s)) s.indepRight += 1; if (v.op === '×') s.mulClean = true; }
    else if (indep(s) && (s.extra.length < 2 || v.bank === 'mul' && !s.extra.includes('mul'))) s.extra.push(v.bank || null);
    const more = s.tasks.length - level(s).n; if (more < 0) addTask(s); else if (more < s.extra.length) addTask(s, s.extra[more]);
  }
  function finish(s) {
    const lv = level(s), count = {}; for (const e of s.log) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    const weak = Object.keys(count).filter((x) => x !== lv.id).sort((a, b) => count[b] - count[a])[0], prev = s.completed[lv.id];
    const mul = s.li !== 2 || s.mulClean || !!prev?.mul;                              // katlanan damar bir kez temiz çözülmeden kapı açılmaz
    const pass = mul && (s.clean >= lv.need || (!!prev && prev.clean + s.clean >= 1 && s.li < LEVELS.length - 1));  // ikinci turda en az bir temiz görev yolu açar; ustalık vermez
    s.result = { total: s.tasks.length, clean: s.clean, need: lv.need, pass, needMul: !mul, slips: s.slips.length, repair: !pass || s.log.length > 2 ? weak || null : null };
    if (s.result.repair && LEVELS.findIndex((l) => l.id === s.result.repair) > s.unlocked) s.result.repair = null;
    s.completed[lv.id] = { clean: Math.max(s.clean, prev?.clean || 0), total: s.tasks.length, mul: s.li === 2 && mul };
    if (indep(s) && s.clean === s.tasks.length && !s.claimMiss) s.mastered[lv.id] = true;
    if (pass && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (['model', 'guided'].includes(lv.phase)) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: s.tasks.length, tasksCorrect: s.right, tasksIndependentCorrect: s.indepRight });
    s.step = 'end'; if (pass && s.li === LEVELS.length - 1) s.done = true;
  }
  function lamp(s) {
    const v = s.tasks[s.ti], d = s.dial, links = [0, 1].map((i) => { const from = v.terms[i], got = d.op === '+' ? from + d.n : from * d.n; return { from, got, want: v.terms[i + 1], ok: got === v.terms[i + 1] }; });
    const err = links.every((l) => l.ok) ? null : d.op !== v.op && v.op === '+' ? 'E_MULT' : links.some((l) => l.ok) ? 'E_FIRST_DIFF' : 'E_RULE';
    s.beam = { links, err }; s.fx = [{ k: 'beam', links, ok: !err }];
    attempt(s, 'rule', err, `${d.op}${d.n}`);
    if (!err) { s.step = 'mine'; s.hint = 0; s.beam = null; }
  }
  function swap(s, a, b) {
    s.bad = null; s.sel = null; const before = [s.grid[a[0]][a[1]].v, s.grid[b[0]][b[1]].v];
    flip(s.grid, a, b); s.fx.push({ k: 'swap', a, b });
    if (!findRuns(s.grid, s.tasks[s.ti].terms).length) {
      const d = diagnose(s, a, b); flip(s.grid, a, b);
      s.bad = d; s.fx.push({ k: 'back', a, b, cells: d.cells, links: d.links, vals: d.vals });
      // Geri dönen her takas iz bırakır. Taşınan kristal hiçbir komşusuyla dizi ilişkisi kurmadıysa kazadır (cevap değil, ceza yok);
      // kurduysa yanlış bir cevaptır: hata koduyla yazılır ve görev ilk denemede çözülmüş sayılmaz.
      if (d.err === 'E_LOOSE') s.slips.push({ taskId: s.tasks[s.ti].id, vals: d.vals }); else attempt(s, 'swap', d.err, d.vals.join(',')); return;
    }
    resolve(s); const f = s.fx.find((x) => x.k === 'clear');
    // Kanıt yalnız çocuğun takasıyla yanan yeni terimdir: vagonda yazan üçlüyü dizmek ve kendiliğinden gelen zincir puan verir, kanıt değil.
    if (f.lit.length) { s.own = true; attempt(s, 'swap', null, f.vals[0].join(',')); }
    s.hint = 0; s.point = null;
    if (full(s)) solved(s);
  }
  function apply(s, act) {
    const k = act.id; s.events = []; s.fx = [];
    if (k === 'listen') return;
    if (k.startsWith('level-')) return again(s, Number(k.slice(6)));
    if (k === 'onward') return again(s, s.li + 1);
    if (k === 'again') return again(s, s.li);
    if (k === 'repair') return again(s, LEVELS.findIndex((l) => l.id === s.result.repair));
    if (k === 'go') { s.step = 'mine'; s.point = aim(s); s.fx = [{ k: 'beam', ok: true, links: [0, 1].map((i) => ({ from: term(s.tasks[0], i), got: term(s.tasks[0], i + 1), want: term(s.tasks[0], i + 1), ok: true })) }]; return; }
    if (k === 'hint') {
      s.hint = indep(s) ? 1 : 2; s.hinted = Math.max(s.hinted, s.hint); s.bad = null;
      if (s.step === 'mine') { const m = aim(s); s.point = indep(s) ? m.slice(0, 1) : m; }
      ev(s, 'hint_used', { taskId: s.tasks[s.ti].id, hintLevel: s.hint }); return;
    }
    if (k === 'op-add' || k === 'op-mul') { s.dial.op = k === 'op-add' ? '+' : '×'; s.beam = null; return; }
    if (k === 'n-up' || k === 'n-down') { s.dial.n += k === 'n-up' ? 1 : -1; s.beam = null; return; }
    if (k === 'lamp') return lamp(s);
    if (k.startsWith('tap-')) {
      const p = k.slice(4).split('-').map(Number), q = s.sel; s.bad = null;
      if (!q) s.sel = p;
      else if (q[0] === p[0] && q[1] === p[1]) s.sel = null;
      else if (Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]) === 1) swap(s, q, p);
      else s.sel = p;
      return;
    }
    if (k === 'dig') {
      const v = s.tasks[s.ti], x = s.planks, path = []; for (let i = 0; term({ ...v, op: '+' }, i) <= x; i++) path.push(term({ ...v, op: '+' }, i));
      const on = path[path.length - 1] === x, err = x === v.ans ? null : Math.abs(x - v.ans) === v.n ? 'E_JUMPS' : x === v.a * v.k ? 'E_PROPORTION' : x === v.n * v.k ? 'E_NO_START' : on ? 'E_JUMPS' : 'E_CALC';
      s.note = { x, on, order: path.length, err, prev: path[path.length - 1] ?? 0, next: (path[path.length - 1] ?? v.a - v.n) + v.n };
      s.fx.push({ k: 'drill', x, path, on, ok: !err });
      attempt(s, 'drill', err, x); if (err) v.tried.push(x); else { s.light += 200; solved(s); }
      return;
    }
    if (/^(more|less)-/.test(k)) { s.planks += (k[0] === 'm' ? 1 : -1) * Number(k.split('-')[1]); s.built = null; s.note = null; return; }
    if (k === 'build') {
      const v = s.tasks[s.ti], p = s.planks, full = p < v.a ? 0 : Math.min(v.k, Math.floor((p - v.a) / v.n) + 1), used = full ? v.a + v.n * (full - 1) : 0;
      const err = p === v.ans ? null : p === v.a * v.k ? 'E_PROPORTION' : p === v.n * v.k ? 'E_NO_START' : Math.abs(p - v.ans) === v.n ? 'E_JUMPS' : 'E_CALC';
      s.built = { full, left: p - used, err, p }; s.fx.push({ k: 'build', ...s.built });
      attempt(s, 'planks', err, p); if (!err) { s.light += 300; solved(s); }
      // ilk yanlış kurala yönlendirir, ikincisi kuralı söyler
      else s.built.tip = `${p > v.ans ? 'over' : full ? 'under' : 'none'}.${s.wrong.length > 1 ? 2 : 1}`;
      return;
    }
    if (k.startsWith('claim-')) {
      const c = s.claim, i = Number(k.slice(6)), ok = i === c.ans;
      ev(s, 'attempt', { taskId: c.id, stepId: 'claim', correct: ok, errorCode: ok ? null : 'E_CLAIM', hintLevel: 0, response: String(c.seq[i]) });
      s.fx.push({ k: 'claim', i, ok }); c.last = i;
      if (ok) { s.step = 'cleared'; s.light += 100; } else { c.tried.push(i); s.claimMiss += 1; s.log.push('E_CLAIM'); }
      return;
    }
    if (k === 'next') {
      if (s.ti + 1 < s.tasks.length) enter(s, s.ti + 1);
      else if (s.li === 2 && !s.claim) Object.assign(s, { claim: makeClaim(s), step: 'claim', grid: null, sel: null, bad: null, point: null, hint: 0 });
      else finish(s);
    }
  }
  const again = (s, li) => { const keep = s.events; begin(s, li); s.events = keep.concat(s.events.filter((e) => !keep.includes(e))); };

  // ---- çözücü (yalnız testler ve `ga validate` için; oyuncuya gösterilmez)
  function expected(s) {
    const v = s.tasks[s.ti];
    if (s.step === 'intro') return 'go';
    if (s.step === 'claim') return 'claim-' + s.claim.ans;
    if (s.step === 'tune') return s.dial.op !== v.op ? (v.op === '+' ? 'op-add' : 'op-mul') : s.dial.n < v.n ? 'n-up' : s.dial.n > v.n ? 'n-down' : 'lamp';
    if (s.step === 'mine') {
      const same = (x, y) => x[0] === y[0] && x[1] === y[1];
      if (!s.sel) return 'tap-' + aim(s)[0].join('-');
      const m = usefulMoves(s.grid, v, s.lit).find((x) => same(x.a, s.sel) || same(x.b, s.sel));
      return 'tap-' + (m ? (same(m.a, s.sel) ? m.b : m.a) : s.sel).join('-');
    }
    if (s.step === 'well' || s.step === 'tunnel') { const d = v.ans - s.planks; return d >= 10 ? 'more-10' : d > 0 ? 'more-1' : d <= -10 ? 'less-10' : d < 0 ? 'less-1' : s.step === 'well' ? 'dig' : 'build'; }
    if (s.step === 'cleared') return 'next';
    return s.unlocked > s.li ? 'onward' : 'again';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 900) { const a = expected(s); route.push(a); apply(s, { id: a }); }
    return route;
  }
  function tags(s, a) {
    const v = s.tasks[s.ti], id = a.id;
    if (id === 'lamp') return [`K1:${s.dial.op === v.op && s.dial.n === v.n ? 'follow' : 'violate'}`];
    if (id.startsWith('tap-') && s.sel) {
      const p = id.slice(4).split('-').map(Number); if (Math.abs(p[0] - s.sel[0]) + Math.abs(p[1] - s.sel[1]) !== 1) return [];
      flip(s.grid, s.sel, p); const ok = findRuns(s.grid, v.terms).length > 0; flip(s.grid, s.sel, p); return [`K2:${ok ? 'follow' : 'violate'}`];
    }
    if (id === 'dig') return [`K3:${s.planks === v.ans ? 'follow' : 'violate'}`];
    if (id.startsWith('claim-')) return [`K1:${Number(id.slice(6)) === s.claim.ans ? 'follow' : 'violate'}`];
    if (id === 'build') return [`K4:${s.planks === v.ans ? 'follow' : 'violate'}`];
    return [];
  }
  window.GAME_RULES = {
    ROWS, COLS, SHOWN, DEPTH, LEVELS, ERROR_TO_LEVEL, BANK, init, actions, apply, level, indep, model, expected, solve, tags, term, findRuns, usefulMoves, judgeTriple, shot,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(.99, (s.li + (s.step === 'end' ? .95 : s.ti / s.tasks.length)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i] || i > s.unlocked) return false; s.events = []; again(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
  };
})();
