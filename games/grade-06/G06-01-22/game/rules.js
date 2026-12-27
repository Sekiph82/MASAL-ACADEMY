// Takım Menajeri (G06-01-22) — saf kurallar, DOM yok.
// Atış benzetimi Mint Hoops'tan uyarlandı (mintdotgg/mint-playground @6d6f979, experiences/mint-hoops/src/game/
// Physics.js ve Scoring.js; MIT). Lisans metni: game/LICENSE-mint-playground.txt
//
// Dürüstlük kuralı: hiçbir atış sonucu ya da "eski kayıt" sonradan uydurulmaz. Eski kayıtlar görev kurulurken
// sabitlenir ve çocuk atmadan önce ekrandadır; çocuğun atışı neyse o yazılır.
(() => {
  'use strict';
  const G = 'G06-01-22';
  const LV = (n) => `${G}-L${String(n).padStart(2, '0')}`;

  // ------------------------------------------------------------------ atış benzetimi (Mint Hoops'tan uyarlama)
  const COURT = { floorY: 646, hoop: { rimY: 294, rimLeft: 979, rimRight: 1109, rimRadius: 9, backboard: { x: 1109, y: 142, width: 18, height: 212 } } };
  const BALL = { radius: 24, gravity: 1020, floorRestitution: 0.46, rimRestitution: 0.6, boardRestitution: 0.8, horizontalDamping: 0.985, airDamping: 0.09, step: 1 / 120, maxSeconds: 4 };
  const ANGLES = [40, 46, 52, 58, 64];
  // Her oyuncunun çıkış noktası, en rahat açısı/gücü (best, mid) ve el titremesi (da: derece, dv: güç oranı).
  const PLAYERS = {
    diken: { name: 'Diken', x: 235, y: 450, best: 3, mid: 6, da: 4.5, dv: 0.062 },
    sirik: { name: 'Sırık', x: 250, y: 400, best: 2, mid: 5, da: 3.0, dv: 0.042 },
    komur: { name: 'Kömür', x: 225, y: 430, best: 4, mid: 5, da: 5.6, dv: 0.078 },
    zipir: { name: 'Zıpır', x: 240, y: 478, best: 2, mid: 7, da: 6.8, dv: 0.094 },
  };
  const IDS = Object.keys(PLAYERS);
  const OTHERS = { kumlu: 'Kumlu toprak', killi: 'Killi toprak' }; // yeni bağlam görevi
  const nameOf = (id) => PLAYERS[id]?.name || OTHERS[id];
  const PULLS = 9, PULL_STEP = 0.032;
  /** Özel ada gelen ek (ünlü uyumu): gen -in, acc -i, dat -e, loc -de. */
  function ek(name, kind) {
    const text = String(name), low = text.toLocaleLowerCase('tr'), v = [...low].reverse().find((c) => 'aeıioöuü'.includes(c)) || 'e';
    const four = { a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' }[v], two = 'aıou'.includes(v) ? 'a' : 'e';
    const open = 'aeıioöuü'.includes(low.at(-1));
    const tail = kind === 'gen' ? `${open ? 'n' : ''}${four}n` : kind === 'acc' ? `${open ? 'y' : ''}${four}` : kind === 'dat' ? `${open ? 'y' : ''}${two}` : `${'fstkçşhp'.includes(low.at(-1)) ? 't' : 'd'}${two}`;
    return `${text}’${tail}`;
  }

  function collideCircle(b, c, e) {
    const dx = b.x - c.x, dy = b.y - c.y, min = BALL.radius + c.r, d2 = dx * dx + dy * dy;
    if (d2 >= min * min) return false;
    const d = Math.sqrt(d2) || 0.0001, nx = dx / d, ny = dy / d;
    b.x += nx * (min - d); b.y += ny * (min - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    return Math.abs(vn) > 28;
  }
  function collideRect(b, r, e) {
    const cx = Math.max(r.x, Math.min(b.x, r.x + r.width)), cy = Math.max(r.y, Math.min(b.y, r.y + r.height));
    const dx = b.x - cx, dy = b.y - cy, d2 = dx * dx + dy * dy;
    if (d2 >= BALL.radius * BALL.radius) return false;
    let d = Math.sqrt(d2), nx, ny;
    if (d < 0.0001) { nx = -1; ny = 0; d = 0; } else { nx = dx / d; ny = dy / d; }
    b.x += nx * (BALL.radius - d); b.y += ny * (BALL.radius - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; }
    return Math.abs(vn) > 28;
  }
  /** Sepet: top çember düzlemini yukarıdan aşağı, iki çember ucunun arasından geçer (Scoring.js uyarlaması). */
  function crossed(b, px, py) {
    const h = COURT.hoop;
    if (py > h.rimY || b.y <= h.rimY || b.vy <= 0 || b.y - py <= 0) return false;
    const x = px + (b.x - px) * ((h.rimY - py) / (b.y - py));
    const clear = BALL.radius + h.rimRadius - 4;
    return x > h.rimLeft + clear && x < h.rimRight - clear;
  }
  /** Belirlenimci benzetim. Döner: { made, path: [[x,y]…] (1/60 sn), events: [[örnek, tür]] } */
  function fly(x, y, angleDeg, speed) {
    const a = angleDeg * Math.PI / 180, h = COURT.hoop;
    const b = { x, y, vx: Math.cos(a) * speed, vy: -Math.sin(a) * speed };
    const path = [[Math.round(x), Math.round(y)]], events = [];
    let made = false, floor = 0;
    const damp = Math.exp(-BALL.airDamping * BALL.step);
    for (let i = 1; i <= BALL.maxSeconds / BALL.step; i++) {
      const px = b.x, py = b.y;
      b.vx *= damp; b.vy = b.vy * damp + BALL.gravity * BALL.step;
      b.x += b.vx * BALL.step; b.y += b.vy * BALL.step;
      const rim = collideCircle(b, { x: h.rimLeft, y: h.rimY, r: h.rimRadius }, BALL.rimRestitution) | collideCircle(b, { x: h.rimRight, y: h.rimY, r: h.rimRadius }, BALL.rimRestitution);
      const board = collideRect(b, h.backboard, BALL.boardRestitution);
      if (rim) events.push([path.length, 'rim']); else if (board) events.push([path.length, 'board']);
      if (!made && crossed(b, px, py)) { made = true; events.push([path.length, 'net']); b.vx *= 0.25; b.vy *= 0.5; }
      if (b.y + BALL.radius >= COURT.floorY && b.vy > 0) {
        b.y = COURT.floorY - BALL.radius; b.vy *= -BALL.floorRestitution; b.vx *= BALL.horizontalDamping;
        events.push([path.length, 'floor']); floor += 1;
      }
      if (i % 2 === 0) path.push([Math.round(b.x), Math.round(b.y)]);
      if (floor >= 2 || b.x > 1340 || b.x < -60) break;
    }
    return { made, path, events };
  }
  // Rahat açıda temiz giren hız aralığının ortası, açılışta bir kez aranır. Açı değişince gereken güç de değişir.
  for (const id of IDS) {
    const p = PLAYERS[id];
    let best = [0, 0], start = null;
    for (let v = 700; v <= 1500; v += 2) {
      const r = fly(p.x, p.y, ANGLES[p.best - 1], v);
      const clean = r.made && !r.events.some((e) => e[1] !== 'net' && e[1] !== 'floor' && e[0] < r.events.find((q) => q[1] === 'net')[0]);
      if (clean && start === null) start = v;
      if (!clean && start !== null) { if (v - start > best[1] - best[0]) best = [start, v]; start = null; }
    }
    p.v0 = (best[0] + best[1]) / 2;
  }
  const speedOf = (id, pull, wobble = 0) => PLAYERS[id].v0 * (1 + (pull - PLAYERS[id].mid) * PULL_STEP + wobble);
  /** dev: el titremesinden gelen [açı sapması (derece), güç sapması (oran)]. */
  const simulate = (id, aim, pull, dev = [0, 0]) => { const p = PLAYERS[id]; return fly(p.x, p.y, ANGLES[aim - 1] + dev[0], speedOf(id, pull, dev[1])); };

  // ------------------------------------------------------------------ yardımcılar
  const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (list) => list.reduce((a, b) => a * b / gcd(a, b), 1);
  const fmt = (n) => String(Math.round(n * 100) / 100).replace('.', ',');
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function rnd(S) {
    S.rs = (S.rs + 0x6d2b79f5) >>> 0;
    let t = S.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  const int = (S, a, b) => a + Math.floor(rnd(S) * (b - a + 1));
  const pickOne = (S, a) => a[Math.floor(rnd(S) * a.length)];
  function shuffle(S, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /** h isabet, n atışlık kayıt şeridi (1 = isabet). */
  const strip = (S, h, n) => shuffle(S, Array.from({ length: n }, (_, i) => (i < h ? 1 : 0)));

  // ------------------------------------------------------------------ seviyeler ve görevler
  const BASE_LEVELS = [
    { n: 1, phase: 'model', count: 3 },
    { n: 2, phase: 'guided', count: 3 },
    { n: 3, phase: 'guided', count: 3 },
    { n: 4, phase: 'independent', count: 3 },
  ];

  const season = window.TM_SEASON({ int, shuffle, pickOne, strip, sum, attempt, say, next, emit, resetStep, level: (S) => LEVELS[S.li], step: (S) => S.task.steps[S.si], nameOf, IDS, fmt, parse: (v) => (/^\d+(,\d+)?$/.test(v || '') ? Number(v.replace(',', '.')) : NaN) });
  const LEVELS = [...BASE_LEVELS, ...season.LEVELS].map((l) => ({ ...l, id: LV(l.n) }));

  const ERROR_TO_LEVEL = {
    ...Object.fromEntries(Object.entries(season.ERRORS).map(([code, n]) => [code, LV(n)])),
    E_RECORD: LV(1), E_COUNT: LV(1), E_LESS: LV(1), E_TIE: LV(1),
    E_UNEQUAL: LV(2), E_RAW_HITS: LV(2), E_SCALE_PICK: LV(2),
    E_TALLY: LV(3), E_UNLEVEL: LV(3), E_MEAN_TOTAL: LV(3), E_MEAN_MAX: LV(3), E_MEAN_COUNT: LV(3), E_MEAN: LV(3), E_MEAN_PICK: LV(3),
    E_BASE: LV(4), E_CONVERT_ADD: LV(4), E_CONVERT: LV(4), E_ATTEMPTS: LV(4), E_LAST_SHOT: LV(4), E_ONE_SHOT: LV(4), E_SURE: LV(4), E_AUDIT: LV(4), E_LENGTH: LV(4), E_MISS: LV(4),
  };

  // Görev üreticileri. again = yanlıştan sonra: yeni kayıtlar gelir ve hepsi baştan ekrandadır (atış istenmez).
  const TASKS = {
    // L01: at, sonucu gördüğün gibi yaz, say.
    record() {
      return { kind: 'record', rows: [{ p: 'diken', shots: [] }], steps: [{ k: 'shoot', p: 'diken', n: 4, record: 'each' }, { k: 'count', p: 'diken' }] };
    },
    duel(S, prev, again) {
      const [other] = shuffle(S, IDS.filter((x) => x !== 'diken'));
      const first = prev && !again ? prev.slice() : strip(S, int(S, 1, 3), 4);
      const rows = [{ p: 'diken', shots: first, live: !!prev && !again }, { p: other, shots: again ? strip(S, int(S, 1, 3), 4) : [] }];
      const compare = { k: 'compare', p: shuffle(S, ['diken', other]) };
      return { kind: 'duel', rows, steps: again ? [compare] : [{ k: 'shoot', p: other, n: 4, record: 'each' }, compare] };
    },
    // L02: atış sayıları farklı. Canlı oyuncunun eski kaydı öyle seçilir ki sonucu çocuğun attığı toplar belirler.
    pagesTrap(S, prev, again) {
      const [live, rival] = shuffle(S, IDS);
      const set = pickOne(S, [{ total: 10, old: [8, 5], rival: [5, 3] }, { total: 10, old: [8, 4], rival: [4, 2] }, { total: 10, old: [8, 4], rival: [20, 11] }, { total: 5, old: [3, 2], rival: [15, 9] }]);
      const [on, oh] = set.old, k = set.total - on;
      const shots = strip(S, oh, on);
      if (again) shots.push(...strip(S, int(S, 0, k), k));
      const rows = [{ p: live, shots, old: on, total: set.total }, { p: rival, shots: strip(S, set.rival[1], set.rival[0]) }];
      const order = shuffle(S, [live, rival]);
      const steps = [{ k: 'pages', p: order }, { k: 'compare', p: order, scaled: true }];
      if (!again) steps.unshift({ k: 'shoot', p: live, n: k, record: 'each' });
      return { kind: 'pagesTrap', rows, steps };
    },
    pagesFair(S) {
      // Çok isabetli olan gerçekten daha iyi: "az isabet daha iyidir" diye bir kural yok.
      const set = pickOne(S, [{ a: [10, 8], b: [5, 3] }, { a: [8, 6], b: [4, 2] }, { a: [12, 9], b: [6, 4] }, { a: [10, 7], b: [4, 2] }, { a: [9, 6], b: [6, 3] }]);
      const [p, q] = shuffle(S, IDS), order = shuffle(S, [p, q]);
      return { kind: 'pagesFair', rows: [{ p, shots: strip(S, set.a[1], set.a[0]) }, { p: q, shots: strip(S, set.b[1], set.b[0]) }],
        steps: [{ k: 'pages', p: order }, { k: 'compare', p: order, scaled: true }] };
    },
    // L03: seri kuleleri; eşit paylaşım = aritmetik ortalama.
    meanLive(S, prev, again) {
      // Eski seri atıştan önce bellidir. İki seri: ortalama her sonuçta tam ya da buçuk çıkar.
      const [p] = shuffle(S, IDS), old = int(S, 1, 4);
      const series = again ? [old, int(S, 0, 5)] : [old];
      // Karşılaştırılacak ikinci oyuncunun serileri de atıştan önce bellidir.
      const q = pickOne(S, IDS.filter((x) => x !== p)), other = pickOne(S, [[2, 4], [1, 3], [3, 3], [4, 5], [2, 3], [1, 4], [5, 2]]);
      const order = shuffle(S, [p, q]);
      const steps = [{ k: 'level', p }, { k: 'mean', p }, { k: 'level', p: q }, { k: 'compare', p: order, mean: true }];
      if (!again) steps.unshift({ k: 'shoot', p, n: 5, record: 'count' });
      return { kind: 'meanLive', rows: [{ p, series }, { p: q, series: other.slice() }], steps };
    },
    meanHalf(S) {
      const [p, q] = shuffle(S, IDS);
      const half = shuffle(S, pickOne(S, [[1, 4, 2, 3], [5, 2, 4, 3], [5, 1, 3, 1], [4, 1, 5, 4], [2, 0, 5, 3]])); // 2,5 · 3,5 · 2,5 · 3,5 · 2,5
      const whole = shuffle(S, pickOne(S, [[1, 3, 2, 2], [4, 5, 3, 4], [3, 2, 4, 3], [5, 4, 3, 4], [1, 2, 3, 2]])); // 2 · 4 · 3 · 4 · 2
      const order = shuffle(S, [p, q]);
      return { kind: 'meanHalf', rows: [{ p, series: half }, { p: q, series: whole }],
        steps: [{ k: 'level', p }, { k: 'mean', p }, { k: 'level', p: q }, { k: 'compare', p: order, mean: true }] };
    },
    // ---- maçlar: tabelayı bir kez yaz, atacak oyuncuyu seç, kanıtını göster, atışları kendin at.
    // Her bölümün maçı kendi durumunda: farkı kapat, iki atıcı seç, yorulan oyuncuyu dinlendir, son saniye.
    match1(S) {
      const who = shuffle(S, IDS).slice(0, 3), h = shuffle(S, [3, 4, 5, 6, 7]).slice(0, 3);
      const rows = who.map((p, i) => ({ p, shots: strip(S, h[i], 8) }));
      return matchTask(S, 'match1', rows, 'count', { n: 3, us: 0, them: 3 });
    },
    match2(S) {
      const set = pickOne(S, [[[5, 4], [10, 7], [20, 13]], [[10, 9], [5, 3], [20, 15]], [[4, 2], [10, 7], [20, 12]], [[5, 3], [4, 2], [20, 16]], [[10, 6], [5, 4], [20, 14]]]);
      const who = shuffle(S, IDS).slice(0, 3);
      const rows = who.map((p, i) => ({ p, shots: strip(S, set[i][1], set[i][0]) }));
      return matchTask(S, 'match2', rows, 'at', { n: 4, us: 0, them: 4, team: 2 });
    },
    match3(S) {
      const set = pickOne(S, [[[4, 3, 5], [3, 2, 4, 3, 3], [2, 3], [1, 3]], [[5, 4], [3, 2, 4, 3], [2, 3, 1], [1, 2, 3, 2]], [[2, 3, 1], [4, 5, 3, 4], [3, 3], [1, 2]], [[3, 4], [2, 4, 3, 4, 2], [5, 4, 3, 4], [2, 3]], [[4, 5], [5, 2, 4, 3], [3, 1, 2], [3, 2, 1, 2]]]);
      const who = shuffle(S, IDS);
      const rows = who.map((p, i) => ({ p, series: shuffle(S, set[i]) }));
      rows.sort((a, b) => IDS.indexOf(a.p) - IDS.indexOf(b.p));
      return matchTask(S, 'match3', rows, 'mean', { n: 3, us: 0, them: 3, rest: true });
    },
    // L04: bağımsız karar. Dört oyuncu, farklı atış sayıları.
    lastBuild(S) { return lastTask(S, false); },
    lastAudit(S) { return lastTask(S, true); },
    // Yeni bağlam, yardımsız: fidan tutma kayıtları.
    field(S) {
      const set = pickOne(S, [{ a: [5, 4], b: [20, 13] }, { a: [4, 3], b: [20, 12] }, { a: [5, 4], b: [20, 15] }, { a: [20, 17], b: [5, 3] }, { a: [5, 3], b: [20, 16] }, { a: [4, 2], b: [20, 14] }]);
      const [p, q] = shuffle(S, ['kumlu', 'killi']), order = shuffle(S, [p, q]);
      const rows = [{ p, shots: strip(S, set.a[1], set.a[0]) }, { p: q, shots: strip(S, set.b[1], set.b[0]) }];
      const best = rows.reduce((m, r) => (rate(r) > rate(m) ? r : m));
      return { kind: 'field', nohint: true, rows, best: best.p, ...claims(S, rows),
        steps: [{ k: 'pages', p: order }, { k: 'compare', p: order, scaled: true }, { k: 'limit' }] };
    },
  };
  /** En güçlü k oyuncu (dinlenen oyuncu dışında). */
  const topOf = (task, k) => task.rows.filter((r) => r.p !== task.tired).sort((a, b) => strength(b) - strength(a)).slice(0, k).map((r) => r.p);
  /** Kısa maç: tabela (tek yazma), atıcı seçimi, kanıt kartı, atışlar. Kayıp durumu yoktur; maç biter, bölüm sürer. */
  function matchTask(S, kind, rows, mode, sit) {
    const t = { kind, rows, us: sit.us, them: sit.them, team: sit.team || 1 };
    if (sit.rest) t.tired = rows.reduce((m, r) => (strength(r) > strength(m) ? r : m)).p;
    t.best = topOf(t, 1)[0];
    t.steps = [{ k: 'table', mode, fields: rows.map((r) => r.p) }, { k: 'choose' }, { k: 'proof' }, { k: 'play', n: sit.n }];
    if (mode === 'at') t.base = lcm(rows.map((r) => r.shots.length));
    return t;
  }
  function lastTask(S, audit) {
    // [atış, isabet] takımları. En yüksek oranlının kaydı bazen kısa (4–5), bazen uzundur (20).
    const sets = audit
      ? [[[5, 4], [8, 5], [10, 7], [20, 13]], [[5, 3], [8, 5], [10, 6], [20, 17]], [[5, 4], [10, 7], [8, 5], [20, 14]], [[4, 3], [10, 6], [5, 3], [20, 18]]]
      : [[[5, 4], [10, 7], [20, 13], [4, 2]], [[5, 3], [10, 7], [20, 12], [4, 3]], [[5, 3], [10, 6], [20, 16], [40, 24]], [[4, 2], [5, 3], [20, 17], [40, 28]]];
    const set = pickOne(S, sets), who = shuffle(S, IDS);
    const rows = set.map(([n, h], i) => ({ p: who[i], shots: strip(S, h, n) }));
    rows.sort((a, b) => IDS.indexOf(a.p) - IDS.indexOf(b.p));
    const best = rows.reduce((m, r) => (rate(r) > rate(m) ? r : m));
    const t = { kind: audit ? 'lastAudit' : 'lastBuild', rows, best: best.p, team: 1, ...(audit ? { us: 0, them: 2 } : { us: 20, them: 21 }) };
    const steps = [];
    if (audit) {
      const base = lcm(rows.map((r) => r.shots.length));
      const bad = pickOne(S, rows.filter((r) => r.shots.length < base));
      const filled = {};
      for (const r of rows) filled[r.p] = hits(r) * base / r.shots.length;
      // Yanlış sayı öteki satırların aralığında kalır: en büyük ya da en küçük olduğu için seçilemez.
      const good = filled[bad.p], h = hits(bad), others = rows.filter((r) => r !== bad).map((r) => filled[r.p]);
      const all = [good - 1, good + 1, good - 2, good + 2, good - h, good + h, h + base - bad.shots.length].filter((v) => v > 0 && v <= base && v !== good);
      const inside = all.filter((v) => v >= Math.min(...others) - 1 && v <= Math.max(...others) + 1);
      filled[bad.p] = pickOne(S, inside.length ? inside : all);
      Object.assign(t, { base, filled, bad: bad.p });
      steps.push({ k: 'audit' }, { k: 'pages', p: [bad.p], target: base }, { k: 'line' }, { k: 'proof' }, { k: 'play', n: 2 });
    } else steps.push({ k: 'table', mode: 'base', fields: ['base', ...rows.map((r) => r.p)] }, { k: 'line' }, { k: 'proof' }, { k: 'limit' }, { k: 'play', n: 1 }, { k: 'say' });
    t.steps = steps;
    Object.assign(t, claims(S, rows));
    t.says = shuffle(S, ['ok', 'one', 'sure']);
    return t;
  }
  /** Üç cümle aynı kalıptadır: biri defterle tutar, ikisi tutmaz. Doğruluğu yalnız sayılar belirler. */
  function claims(S, rows) {
    const pairs = rows.flatMap((a) => rows.filter((b) => b.shots.length !== a.shots.length).map((b) => [a, b]));
    const missed = rows.filter((x) => hits(x) < x.shots.length);
    const kind = pairs.length && (!missed.length || int(S, 0, 1)) ? 'rel' : 'miss';
    let list;
    if (kind === 'rel') {
      // “daha çok / daha az” rastgele: büyük sayıyı seçmek yetmez
      const every = shuffle(S, pairs.flatMap(([a, b]) => [false, true].map((less) => ({
        kind, ok: a.shots.length > b.shots.length ? !less : less, a: a.p, m: a.shots.length, b: b.p, n: b.shots.length, less }))));
      list = [every.find((c) => c.ok), ...every.filter((c) => !c.ok).slice(0, 2)];
    } else {
      const who = shuffle(S, missed);
      list = [true, false, false].map((ok, n) => {
        const r = who[n % who.length], miss = r.shots.length - hits(r);
        const used = [miss];
        const k = ok ? miss : pickOne(S, [miss - 2, miss - 1, miss + 1, miss + 2, hits(r) + n].filter((v) => v > 0 && !used.includes(v)));
        return { kind, ok, name: r.p, k };
      });
    }
    const ids = ['t', 'f1', 'f2'];
    return { claims: Object.fromEntries(ids.map((id, n) => [id, list[n]])), limits: shuffle(S, ids) };
  }
  /** Ekrandaki ve iletideki cümlenin parçaları. */
  function claimVars(c) {
    return c.kind === 'rel' ? { ...c, a: nameOf(c.a), b: nameOf(c.b), how: c.less ? 'daha az' : 'daha çok' } : { ...c, name: nameOf(c.name) };
  }
  const PLAN = { [LV(1)]: ['record', 'duel', 'match1'], [LV(2)]: ['pagesTrap', 'pagesFair', 'match2'], [LV(3)]: ['meanLive', 'meanHalf', 'match3'], [LV(4)]: ['field', 'lastAudit', 'lastBuild'],
    ...Object.fromEntries(Object.entries(season.PLAN).map(([n, names]) => [LV(Number(n)), names])) };
  Object.assign(TASKS, season.tasks);

  // ------------------------------------------------------------------ durum yardımcıları
  const hits = (r) => sum(r.shots);
  const rate = (r) => sum(r.shots) / r.shots.length;
  const level = (S) => LEVELS[S.li];
  const step = (S) => S.task.steps[S.si];
  const row = (S, p) => S.task.rows.find((r) => r.p === p);
  const INDEPENDENT = new Set(['independent', 'transfer', 'exam', 'assessment']);
  const independent = (S) => INDEPENDENT.has(level(S).phase);
  const maxHint = (S) => (S.task.nohint ? 0 : independent(S) ? 1 : 3);
  const meanOf = (r) => sum(r.series) / r.series.length;
  const taskId = (S) => `${level(S).id}-T${S.ti + 1}-v${S.variant}`;
  /** Atış sayısı; kaydı henüz tamamlanmamış satırda planlanan toplam. */
  const shotsOf = (r) => r.shots.length;
  /** Oyuncunun kayıttaki gücü (0–1): isabet oranı ya da seri ortalaması / 5. */
  const strength = (r) => r.power ?? (r.series ? meanOf(r) / 5 : rate(r));
  /** Maç atışında el titremesi kayda bağlıdır: kaydı güçlü olanın yelpazesi dardır. */
  function spreadOf(S, p) {
    if (step(S).k !== 'play') return [PLAYERS[p].da, PLAYERS[p].dv];
    const f = (0.3 + 2.4 * (1 - strength(row(S, p)))) * (S.guard ? 1.7 : 1);
    return [4.5 * f, 0.062 * f];
  }
  /** İki yanlış kart: doğru değerin üç kart içindeki büyüklük sırası her seferinde rastgele olur. */
  function pickWrong(S, right, pool) {
    const seen = new Set([String(right)]);
    const list = shuffle(S, pool).filter((c) => !seen.has(String(c.v[0])) && seen.add(String(c.v[0])));
    // basamak sayısı da ele vermesin: yeterliyse aynı yazılış uzunluğundaki yanlışlar
    const width = (v) => v.join('|').length, gap = (c) => Math.abs(width(c.v) - width(right));
    // büyüklük sırası önce seçilir; sonra o taraftan yazılış uzunluğu doğruya en yakın olanlar alınır
    const below = list.filter((c) => c.v[0] < right[0]).sort((a, b) => gap(a) - gap(b)), above = list.filter((c) => c.v[0] > right[0]).sort((a, b) => gap(a) - gap(b));
    const k = pickOne(S, [0, 1, 2].filter((n) => n <= below.length && 2 - n <= above.length));
    return k === undefined ? list.slice(0, 2) : [...below.slice(0, k), ...above.slice(0, 2 - k)];
  }
  /** Kanıt adımı: seçilen oyuncu(lar) ile kalan en güçlü oyuncu, aynı ölçüyle. */
  function makeCards(S) {
    const task = S.task, mode = task.steps[0].mode || 'base', team = S.team.length ? S.team : [S.chosen];
    const others = task.rows.filter((r) => !team.includes(r.p) && r.p !== task.tired).sort((a, b) => strength(b) - strength(a));
    const ids = [...team, others[0].p];
    const N = mode === 'count' ? 8 : mode === 'mean' ? null : task.base;
    const value = (p) => { const r = row(S, p); return mode === 'mean' ? meanOf(r) : mode === 'count' ? hits(r) : hits(r) * N / r.shots.length; };
    const right = ids.map(value), max = mode === 'mean' ? 5 : N;
    const pool = [];
    const add = (code, f) => { const v = ids.map((p, i) => f(row(S, p), right[i])); if (v.every((x) => x >= 0 && x <= max)) pool.push({ code, v }); };
    if (mode === 'mean') {
      add('E_MEAN_TOTAL', (r) => Math.min(5, sum(r.series)));
      add('E_MEAN_MAX', (r) => Math.max(...r.series));
      add('E_MEAN', (r) => Math.min(...r.series));
      for (const d of [-3, -2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3]) add('E_MEAN', (r, x) => x + d);
    } else {
      if (mode !== 'count') {
        add('E_RAW_HITS', (r) => hits(r));
        add('E_ATTEMPTS', (r) => Math.min(N, r.shots.length));
        add('E_CONVERT_ADD', (r) => Math.min(N, hits(r) + N - r.shots.length));
      } else add('E_COUNT', (r) => r.shots.length - hits(r));
      for (const d of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) add(mode === 'count' ? 'E_COUNT' : 'E_CONVERT', (r, x) => x + d);
    }
    // seçim doğruysa her kart seçimi destekler görünür; hangisinin doğru olduğunu yalnız hesap söyler
    const top = team.every((p, i) => right[i] >= right.at(-1));
    const wrong = pickWrong(S, right, top ? pool.filter((c) => c.v.slice(0, -1).every((x) => x >= c.v.at(-1))) : pool);
    task.cards = { rate: right, w1: wrong[0].v, w2: wrong[1].v };
    task.cardCodes = { w1: wrong[0].code, w2: wrong[1].code };
    task.cardIds = ids; task.cardN = N;
    task.proofs = shuffle(S, ['rate', 'w1', 'w2']);
  }
  /** Spikere cevap: “20 atışta kaç sepet beklenir?” — üç kart aynı kalıpta, yalnız sayı farklı. */
  function makeSays(S) {
    const m = S.match, right = [Math.round(20 * m.h / m.n)];
    const pool = [];
    const add = (code, k) => { if (k >= 0 && k <= 20 && Math.abs(k - right[0]) > 1) pool.push({ code, v: [k] }); };
    add('E_SURE', 20); add('E_SURE', m.h); add('E_ONE_SHOT', m.made ? 20 : 0); add('E_ONE_SHOT', 20 - right[0]);
    for (const d of [-6, -4, -3, 3, 4, 6]) add(d > 0 ? 'E_SURE' : 'E_ONE_SHOT', right[0] + d);
    const wrong = pickWrong(S, right, pool);
    S.task.sayCards = { ok: right[0], one: wrong[0].v[0], sure: wrong[1].v[0] };
    S.task.sayCodes = { one: wrong[0].code, sure: wrong[1].code };
    S.task.says = shuffle(S, ['ok', 'one', 'sure']);
  }
  function emit(S, type, payload) { S.events.push({ type, payload }); }

  function say(S, key, tone = 'info', vars) { S.feedback = { key, tone, vars: vars || {} }; }

  function buildTask(S, again = false) {
    const name = PLAN[level(S).id][S.ti];
    const prev = name === 'duel' ? S.carry : null;
    S.variant += 1;
    S.task = TASKS[name](S, prev, again);
    S.match = null;
    if (!again) { S.taskHint = 0; S.taskWrong = false; }
    S.guide = false;
    S.si = 0; S.common = 0; S.waitGo = false; S.cols = {}; S.picked = false; S.proved = false;
    for (const r of S.task.rows) if (r.series) S.cols[r.p] = r.series.map((x) => x * 2); // yarım top birimi
    S.guard = false; S.score = S.task.us || 0; S.team = [];
    resetStep(S);
  }
  function resetStep(S) {
    const st = step(S);
    if (season.KINDS.has(st.k)) { S.values = {}; S.focus = null; season.reset(S, st); return; }
    S.sub = null; S.values = {}; S.fieldOk = {}; S.focus = null; S.held = null; S.unit = 2;
    if (st.k === 'shoot') {
      S.sub = 'aim'; S.shotsDone = 0; S.seriesNow = [];
      // ilk atışta rahat açı hazır gelir; sonraki oyuncularda açıyı çocuk bulur
      S.aim = S.shotSeq ? 3 : PLAYERS[st.p].best;
    }
    if (st.k === 'table') S.focus = st.fields[0];
    if (st.k === 'proof') makeCards(S);
    if (st.k === 'say') makeSays(S);
    if (st.k === 'play') { S.sub = 'aim'; S.shotsDone = 0; S.aim = 3; }
    if (st.k === 'pages') S.copies = Object.fromEntries(st.p.map((p) => [p, 1]));
    // kuleye dökülen seri sayıları kayıttan gelir (canlı seri dahil)
    if (st.k === 'level') S.cols[st.p] = row(S, st.p).series.map((x) => x * 2);
  }
  // ------------------------------------------------------------ L05–L07: öğrenilene dek aynı bölümde
  // Ustalık = her iş türü yardımsız çözülmüş VE son işlerin çoğu yardımsız (L05: son 8 işte 6 puan,
  // L06–L07: son 5 işte 4; yardımsız 1, koçla yapılan yarım).
  // Yanlışta koç nedeni söyler ve sıradaki iş başka bir durumdan gelir; iki yanlış üst üste olunca bir iş
  // birlikte yapılır. Atlama yoktur; bir turda en çok CAP iş, puan ve kalan işler sonraki tura taşınır.
  // [gereken puan, bakılan son iş]: L05'te tahminle geçmek daha kolay olduğu için pencere daha uzundur
  const CAP = 10, WINDOW = { 4: [6, 8], 5: [4, 5], 6: [4, 5] };
  /** Son işlerin yardımsız puanı: yardımsız 1, koçla birlikte yarım, yanlış ya da ipucu 0. */
  const score = (o) => o.win.reduce((a, b) => a + b, 0);
  const mark = (o, v, li) => { o.win = [...o.win, v].slice(-WINDOW[li][1]); };
  const learns = (li) => li >= 4 && li <= 6;
  /** Bölümün kalan işleri (plan sırası). Eski kayıtta yoksa bulunulan yerden kurulur. */
  function owedOf(S) {
    const lv = LEVELS[S.li];
    S.owed ??= {};
    if (!S.owed[lv.id]) {
      const all = Array.from({ length: lv.count }, (_, i) => i), from = Math.min(S.ti, lv.count - 1);
      // eski turda yanlış yapılan işin hangisi olduğu bilinmiyorsa öncekiler de yeniden istenir
      const missed = S.run.correct < S.run.total;
      S.owed[lv.id] = { todo: missed ? [...all.slice(from), ...all.slice(0, from)] : all.slice(from), missed: {}, tries: 1 };
    }
    const o = S.owed[lv.id];
    o.win ??= Array(Math.min(WINDOW[S.li][1], o.streak || 0)).fill(1); delete o.streak; o.errs ??= 0;
    return o;
  }
  /** Seri henüz yetmiyorsa bölümün öteki durumlarından yeni işler eklenir (önce kaçırılanlar). */
  function refill(S, o, n) {
    const count = LEVELS[S.li].count, rest = Array.from({ length: count - 1 }, (_, i) => (S.ti + 1 + i) % count).filter((i) => !o.todo.includes(i));
    o.todo.push(...[...rest.filter((i) => o.missed[i]), ...rest.filter((i) => !o.missed[i])].slice(0, Math.max(0, n)));
  }
  /** Bozuk planı bir kez kaçıran, sağlam plana “bozuk yok” diyerek geçemez: bozuğunu da düzeltmelidir. */
  const soundAgain = (S, o) => { const x = S.task.steps[0]; return !!o.missed[S.ti] && x.k === 'court' && x.level6 && !season.planFault(x, x.init, x.note); };
  /** Sıradaki iş: hep başka bir durum. */
  function deal(S, o, key, vars) {
    if (o.tries >= CAP) return rest(S);
    o.tries += 1;
    o.todo = [...o.todo.filter((i) => i !== S.ti), ...o.todo.filter((i) => i === S.ti)];
    S.ti = o.todo[0]; buildTask(S);
    S.guide = o.errs >= 2;
    const id = level(S).id.slice(-3);
    if (S.guide) say(S, `fb.guide.${id}`, 'info'); else say(S, key || `task.${S.task.kind}`, key ? 'info' : undefined, vars);
    return true;
  }
  /** Yanlışla biten iş: seri sıfırlanır, yardım edilir, başka bir durum gelir. */
  function learnMiss(S) {
    const o = owedOf(S);
    o.missed[S.ti] = 1; mark(o, 0, S.li); o.errs += 1;
    o.todo = [...o.todo.filter((i) => i !== S.ti), S.ti];
    if (o.todo.length < 2) refill(S, o, 1);
    deal(S, o, 'fb.another');
  }
  function learnNext(S) {
    const lv = level(S), o = owedOf(S), guided = !!S.guide, clean = !guided && !S.taskWrong && !S.taskHint;
    const why = guided ? 'fb.why.guided' : S.taskHint ? 'fb.why.hint' : S.taskWrong ? 'fb.why.needless' : null;
    o.todo = o.todo.filter((i) => i !== S.ti);
    S.run.total += 1;
    if (clean) {
      S.run.correct += 1; S.run.independent += 1; mark(o, 1, S.li); o.errs = 0;
      if (soundAgain(S, o)) o.todo.push(S.ti); else { S.served += 1; emit(S, 'served', null); }
    } else {
      if (!S.taskWrong) S.run.correct += 1;
      // koçla yapılan iş yarım sayılır; ipuçlu iş sayılmaz (0); gereksiz atış hesaba girmez
      if (guided) { mark(o, 0.5, S.li); o.errs = 0; } else if (S.taskHint) mark(o, 0, S.li);
      o.missed[S.ti] = 1; o.todo.push(S.ti);
    }
    if (o.todo.length === 1 && o.todo[0] === S.ti) refill(S, o, 1);
    if (!o.todo.length) {
      if (score(o) >= WINDOW[S.li][0]) { delete S.owed[lv.id]; return false; }
      refill(S, o, 1);
    }
    const sound = clean && o.todo.includes(S.ti) && soundAgain(S, o);
    return deal(S, o, sound ? 'fb.why.sound' : why);
  }
  /** Tur doldu: koç kuralı söyler, kalan işlerle yeni tur açılır. */
  function rest(S) {
    const o = owedOf(S), id = level(S).id.slice(-3);
    o.tries = 1;
    startLevel(S, S.li);
    say(S, `fb.rest.${id}`, 'info', { n: Math.max(1, o.todo.length) });
    return true;
  }
  function startLevel(S, li) {
    // başka bölüme geçerken yanlış yapılmış açık iş unutulmaz
    const was = S.task && LEVELS[S.li] && S.owed?.[LEVELS[S.li].id];
    if (was && (S.taskWrong || S.taskHint) && !S.waitGo) { was.missed[S.ti] = 1; if (was.win) mark(was, 0, S.li); }
    S.li = li; S.ti = 0; S.run = { total: 0, correct: 0, independent: 0 }; S.carry = null; S.task = null; S.taskHint = 0; S.taskWrong = false;
    if (learns(li)) {
      const id = LEVELS[li].id;
      S.owed ??= {};
      S.newRun = !S.owed[id];
      if (S.newRun) S.owed[id] = { todo: Array.from({ length: LEVELS[li].count }, (_, i) => i), missed: {}, tries: 1 };
      else S.owed[id].tries = 1;
      S.ti = S.owed[id].todo[0];
    }
    buildTask(S);
    S.guide = learns(li) && owedOf(S).errs >= 2;
    say(S, `intro.${level(S).id.slice(-3)}`);
    emit(S, 'level_started', { levelId: level(S).id, phase: level(S).phase });
  }
  function attempt(S, stepId, correct, code, response) {
    if (!correct) { S.errors[code] = (S.errors[code] || 0) + 1; S.taskWrong = true; }
    emit(S, 'attempt', { levelId: level(S).id, taskId: taskId(S), stepId, correct, errorCode: correct ? null : code, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 40) });
  }
  /** Hata kodu yinelenecek bölüme yazılır: maçtaki aynı yanılgı o bölümün becerisine bağlanır. */
  const codeAt = (S, code) => (S.li === 1 && code === 'E_ATTEMPTS' ? 'E_RAW_HITS' : S.li === 1 && code?.startsWith('E_CONVERT') ? 'E_UNEQUAL' : code);
  /** Seçmeli adımda yanlış: yalnız o adım, yeni kayıtlarla yinelenir; önceki işler yeniden istenmez. */
  /** Çocuğun attığı kayıtlar durur; üstüne yeni atışlar (ya da yeni bir seri) eklenir. Sonuç her yöne çıkabilir. */
  function grow(S) {
    const task = JSON.parse(JSON.stringify(S.task)), want = int(S, 0, 2);
    const [p, q] = task.steps.find((st) => st.k === 'compare').p;
    const series = !!task.rows[0].series, a = task.rows.find((r) => r.p === p), b = task.rows.find((r) => r.p === q);
    let x, y;
    for (let i = 0; i < 80; i++) {
      x = series ? [...a.series, int(S, 0, 5)] : [...a.shots, ...strip(S, int(S, 0, 4), 4)];
      y = series ? [...b.series, int(S, 0, 5)] : [...b.shots, ...strip(S, int(S, 0, 4), 4)];
      const va = sum(x) / x.length, vb = sum(y) / y.length;
      const got = Math.abs(va - vb) < 1e-9 ? 2 : va > vb ? 0 : 1;
      if (got === want || (i > 60 && series)) break;
    }
    if (series) { a.series = x; b.series = y; } else { a.shots = x; b.shots = y; }
    return task;
  }
  function retryFresh(S, key, vars) {
    S.taskWrong = true;
    const name = PLAN[level(S).id][S.ti], kind = step(S).k, chosen = S.chosen, old = S.task.rows;
    const keep = kind === 'proof' || kind === 'limit'; // seçim doğruydu: aynı oyuncu yine en iyi olsun
    const data = (rows) => JSON.stringify(rows.map((r) => [r.p, r.shots || r.series]).sort());
    S.variant += 1;
    let task;
    for (let tries = 0; tries < 40; tries++) {
      if (name === 'duel' || name === 'meanLive') { task = grow(S); break; }
      task = TASKS[name](S, null, true);
      // Ekranda aynı oyuncular kalır. Hangisinin yeni hangi kaydı alacağı rastgeledir (seçim doğruysa güç sırası korunur).
      const rank = (rows) => [...rows].sort((a, b) => strength(b) - strength(a));
      const from = keep && name.startsWith('last') ? rank(task.rows) : task.rows;
      let target = keep && name.startsWith('last') ? rank(old) : shuffle(S, old);
      const live = old.find((o) => o.live);
      if (live) target = [live, ...old.filter((o) => o !== live)];
      const to = {};
      from.forEach((r, i) => { to[r.p] = target[i].p; });
      task = JSON.parse(JSON.stringify(task).replace(/"(diken|sirik|komur|zipir|kumlu|killi)"(:?)/g, (m, id, colon) => `"${to[id] || id}"${colon}`));
      // Çocuğun kendi attığı atışlar silinmez.
      task.rows = task.rows.map((r) => (live && r.p === live.p ? JSON.parse(JSON.stringify(live)) : r));
      if (live) task.best = task.rows.reduce((m, r) => (strength(r) > strength(m) ? r : m)).p;
      if (name.startsWith('last')) task.rows.sort((a, b) => IDS.indexOf(a.p) - IDS.indexOf(b.p));
      if (data(task.rows) !== data(old)) break;
    }
    S.task = task; S.match = null; S.cols = {};
    S.si = task.steps.findIndex((s) => s.k === kind);
    // atlanan adımların sonucu hazır gelir
    for (const r of task.rows) if (r.series) S.cols[r.p] = r.series.map(() => meanOf(r) * 2);
    for (const done of task.steps.slice(0, S.si)) {
      if (done.k === 'pages' && done.target) task.filled[task.bad] = hits(row(S, task.bad)) * task.base / row(S, task.bad).shots.length;
      else if (done.k === 'pages') {
        const common = lcm(done.p.map((p) => row(S, p).shots.length));
        S.copies = Object.fromEntries(done.p.map((p) => [p, common / row(S, p).shots.length]));
        S.common = common;
      } else if (done.k === 'table') {
        task.base = lcm(task.rows.map((r) => r.shots.length));
        task.filled = Object.fromEntries(task.rows.map((r) => [r.p, hits(r) * task.base / r.shots.length]));
      } else if (done.k === 'line') S.chosen = task.best;
    }
    S.team = S.chosen ? [S.chosen] : [];
    if (kind === 'proof' || kind === 'limit') S.chosen = chosen;
    const copies = S.copies;
    resetStep(S);
    S.copies = copies;
    S.fresh = (S.fresh || 0) + 1;
    say(S, key, 'warn', { ...vars, again: 1 });
  }
  function finishTask(S) {
    // L05–L10: yanlışlı görev sayılmaz; aynı görev yeni verilerle gelir (ceza ve süre yok)
    if (S.task.failed) {
      if (learns(S.li)) { S.fresh = (S.fresh || 0) + 1; learnMiss(S); return; }
      S.fresh = (S.fresh || 0) + 1;
      // görev bir kez yanlış yapıldıysa bu turda bağımsız sayılmaz; ustalık bölüm yeni verilerle temiz oynanınca gelir
      buildTask(S, true);
      say(S, 'fb.again', 'info');
      return;
    }
    const run = S.run, lv = level(S), learning = learns(S.li);
    if (learning) { if (learnNext(S)) return; }
    else {
      run.total += 1;
      if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
      S.served += 1;
      emit(S, 'served', null);
      if (S.task.kind === 'record') S.carry = row(S, 'diken').shots.slice();
      if (S.ti + 1 < lv.count) { S.ti += 1; buildTask(S); say(S, `task.${S.task.kind}`); return; }
    }
    S.completed[lv.id] = true;
    // öğrenmeli bölüm ancak her iş türü yardımsız çözülünce biter
    S.mastery[lv.id] = S.mastery[lv.id] || learning || run.independent === run.total;
    emit(S, 'level_completed', { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent });
    if (lv.phase === 'model' || lv.phase === 'guided') emit(S, 'tutorial_completed', { levelId: lv.id });
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); }
    else { S.done = true; say(S, S.mastery[lv.id] ? 'ending.mastered' : 'ending.done', 'ok'); }
  }
  /** Sonraki adım. Görevin son adımında sonuç ekranda kalır; yeni görev ancak "Devam" ile gelir. */
  function next(S, key, vars) {
    // yanlış bir kararın ardından ilerlense de ileti onay işaretiyle gösterilmez
    if (key) say(S, key, /^why\.|^fb\.(chosenWide|lose\.again)$/.test(key) ? 'warn' : 'ok', vars);
    if (S.si + 1 < S.task.steps.length) { S.si += 1; resetStep(S); return; }
    S.waitGo = true;
  }

  // ------------------------------------------------------------------ doğru cevaplar
  const pageTotals = (S) => step(S).p.map((p) => row(S, p).shots.length * S.copies[p]);
  const pageTarget = (S) => step(S).target || lcm(step(S).p.map((p) => row(S, p).shots.length));
  function compareInfo(S) {
    const st = step(S), [p, q] = st.p, a = row(S, p), b = row(S, q);
    const va = st.mean ? meanOf(a) : rate(a), vb = st.mean ? meanOf(b) : rate(b);
    const best = Math.abs(va - vb) < 1e-9 ? 'tie' : va > vb ? p : q;
    return { p, q, a, b, va, vb, best };
  }
  const parse = (v) => (/^\d+(,\d+)?$/.test(v || '') ? Number(v.replace(',', '.')) : NaN);
  const baseOk = (S, v) => { const n = parse(v); return Number.isInteger(n) && n > 0 && n <= 200 && S.task.rows.every((r) => n % r.shots.length === 0); };
  function fieldExpect(S, f) {
    const st = step(S), r = row(S, f);
    if (st.mode === 'count') return hits(r);
    if (st.mode === 'mean') return meanOf(r);
    return hits(r) * (st.mode === 'at' ? S.task.base : parse(S.values.base)) / r.shots.length;
  }
  function goodValue(S, f) {
    if (f === 'base') return baseOk(S, S.values.base) ? S.values.base : String(lcm(S.task.rows.map((r) => r.shots.length)));
    return fmt(fieldExpect(S, f));
  }
  const fieldRight = (S, f) => (f === 'base' ? baseOk(S, S.values.base) : parse(S.values[f]) === Math.round(fieldExpect(S, f) * 100) / 100);
  const levelled = (cols) => cols.every((c) => c === cols[0]);

  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    if (S.waitGo) return good.add('go');
    const st = step(S);
    if (season.KINDS.has(st.k)) good.add(season.good(S));
    else if (st.k === 'choose') good.add(`line-${topOf(S.task, S.task.team).find((p) => !S.team.includes(p))}`);
    else if (st.k === 'play') {
      const pl = PLAYERS[S.chosen], want = topOf(S.task, S.task.team);
      const swap = S.shotsDone === 0 && S.task.steps.some((s) => s.k === 'choose') && !S.team.every((p) => want.includes(p));
      good.add(swap ? 'swap' : S.aim === pl.best ? `pull-${pl.mid}` : `aim-${pl.best}`);
    } else if (st.k === 'shoot') {
      const pl = PLAYERS[st.p];
      if (S.sub === 'aim') good.add(S.aim === pl.best ? `pull-${pl.mid}` : `aim-${pl.best}`);
      else if (S.sub === 'mark') good.add(S.lastShot.made ? 'mark-hit' : 'mark-miss');
      else good.add(`count-${sum(S.seriesNow)}`);
    } else if (st.k === 'count') good.add(`count-${hits(row(S, st.p))}`);
    else if (st.k === 'compare') good.add(`pick-${compareInfo(S).best}`);
    else if (st.k === 'pages') {
      const target = pageTarget(S), totals = pageTotals(S), i = totals.findIndex((v) => v !== target);
      good.add(i < 0 ? 'check' : totals[i] > target ? `unpage-${st.p[i]}` : `page-${st.p[i]}`);
    } else if (st.k === 'level') {
      const cols = S.cols[st.p];
      if (S.held !== null) good.add(`put-${cols.indexOf(Math.min(...cols))}`);
      else if (levelled(cols)) good.add('check');
      else if (S.unit === 2 && sum(cols) % (cols.length * 2)) good.add('unit');
      else good.add(`take-${cols.indexOf(Math.max(...cols))}`);
    } else if (st.k === 'mean' || st.k === 'table') {
      const list = st.k === 'mean' ? ['mean'] : st.fields.filter((f) => !S.fieldOk[f]);
      const want = (f) => (f === 'mean' ? fmt(meanOf(row(S, st.p))) : goodValue(S, f));
      const cur = S.focus || (st.k === 'mean' ? 'mean' : null);
      const ready = (f) => (f === 'base' ? baseOk(S, S.values.base) : (S.values[f] || '') === want(f));
      const needBase = list.includes('base') && !ready('base'); // ortak sayı yazılmadan dönüşüm hesaplanamaz
      if (cur && list.includes(cur) && !ready(cur) && (!needBase || cur === 'base')) {
        const v = S.values[cur] || '', w = want(cur);
        good.add(w.startsWith(v) && v !== w ? (w[v.length] === ',' ? 'key-comma' : `key-${w[v.length]}`) : 'key-del');
      } else {
        const todo = list.find((f) => !ready(f));
        good.add(todo ? `focus-${todo}` : 'check');
      }
    } else if (st.k === 'audit') good.add(`row-${S.task.bad}`);
    else if (st.k === 'line') good.add(`line-${S.task.best}`);
    else if (st.k === 'proof') good.add('proof-rate');
    else if (st.k === 'limit') good.add('limit-t');
    else if (st.k === 'say') good.add('say-ok');
    return good;
  }

  function actions(S) {
    const out = [];
    const add = (id) => out.push({ id, type: id.split('-')[0] });
    if (!S.done && S.waitGo) add('go');
    else if (!S.done) {
      const st = step(S);
      const keys = () => { for (let k = 0; k <= 9; k++) add(`key-${k}`); add('key-comma'); add('key-del'); add('check'); };
      const aims = () => { for (let k = 1; k <= ANGLES.length; k++) if (k !== S.aim) add(`aim-${k}`); for (let k = 1; k <= PULLS; k++) add(`pull-${k}`); };
      if (season.KINDS.has(st.k)) season.actions(S, add);
      else if (st.k === 'choose') for (const r of S.task.rows) { if (r.p !== S.task.tired && !S.team.includes(r.p)) add(`line-${r.p}`); }
      else if (st.k === 'play') { aims(); if (S.shotsDone === 0 && S.task.steps.some((s) => s.k === 'choose')) add('swap'); }
      else if (st.k === 'shoot') {
        if (S.sub === 'aim') aims();
        else if (S.sub === 'mark') { add('mark-hit'); add('mark-miss'); }
        else for (let k = 0; k <= st.n; k++) add(`count-${k}`);
      } else if (st.k === 'count') for (let k = 0; k <= row(S, st.p).shots.length; k++) add(`count-${k}`);
      else if (st.k === 'compare') { for (const p of st.p) add(`pick-${p}`); add('pick-tie'); }
      else if (st.k === 'pages') {
        for (const p of st.p) {
          if (row(S, p).shots.length * (S.copies[p] + 1) <= 60) add(`page-${p}`);
          if (S.copies[p] > 1) add(`unpage-${p}`);
        }
        add('check');
      } else if (st.k === 'level') {
        S.cols[st.p].forEach((c, i) => {
          if (S.held === null) { if (c >= S.unit) add(`take-${i}`); }
          else add(`put-${i}`);
        });
        if (S.held === null) { add('unit'); add('check'); }
      } else if (st.k === 'mean') keys();
      else if (st.k === 'table') { for (const f of st.fields) if (f !== S.focus && !S.fieldOk[f]) add(`focus-${f}`); keys(); }
      else if (st.k === 'audit') for (const r of S.task.rows) add(`row-${r.p}`);
      else if (st.k === 'line') for (const r of S.task.rows) add(`line-${r.p}`);
      else if (st.k === 'proof') for (const k of S.task.proofs) add(`proof-${k}`);
      else if (st.k === 'limit') for (const k of S.task.limits) add(`limit-${k}`);
      else if (st.k === 'say') for (const k of S.task.says) add(`say-${k}`);
      if (S.taskHint < maxHint(S)) add('hint');
    }
    out.push({ id: 'listen', idle: true });
    return out;
  }

  /** Ekrandaki yönerge metninin anahtarı. Uçuş sırasında görünüm kendi metnini yazar. */
  function goalKey(S) {
    if (S.done) return S.mastery[LEVELS.at(-1).id] ? 'goal.mastered' : 'goal.done';
    if (S.waitGo) return 'goal.go';
    const st = step(S);
    if (st.k === 'shoot') return S.sub === 'aim' ? (st.record === 'each' ? 'goal.aim' : 'goal.aimSeries') : S.sub === 'mark' ? 'goal.mark' : 'goal.tally';
    if (S.task.kind === 'field') return `goal.field.${st.k}`;
    if (st.review) return `goal.review.${st.k}`;
    if (st.k === 'hall') return season.hall.worry(S).key;
    if (st.k === 'compare') return st.mean ? 'goal.compareMean' : st.scaled ? 'goal.compareScaled' : 'goal.compare';
    if (st.k === 'table') return `goal.table.${st.mode}`;
    if (st.k === 'pages') return st.target ? 'goal.rebuild' : 'goal.pages';
    if (st.k === 'choose' && S.task.team > 1) return 'goal.line2';
    if (st.k === 'line' || st.k === 'choose') return 'goal.line';
    if (st.k === 'balance') return st.mode === 'add' ? 'goal.balanceAdd' : 'goal.balance';
    return `goal.${st.k}`;
  }
  function hintKey(S) {
    const st = step(S), n = Math.max(1, Math.min(S.taskHint, 3));
    if (st.k === 'hall') return st.kind === 'match' ? `hint.match.${n}` : `hint.${S.h.phase === 'set' || S.h.phase === 'done' ? 'hall' : S.h.phase}.${n}`;
    const k = st.k === 'shoot' ? (S.sub === 'aim' ? 'aim' : S.sub === 'mark' ? 'mark' : 'count')
      : st.k === 'table' ? `table.${st.mode}` : st.k;
    return `hint.${st.k === 'table' && st.mode !== 'base' ? `board.${st.mode}` : k}.${n}`;
  }

  /** Nişanın niteliği (0–1): rahat açı ve güçte 1; hiçbir nişan kaydın üstüne çıkaramaz. */
  const aimQuality = (p, aim, pull) => ([1, 0.9, 0.7][Math.abs(pull - PLAYERS[p].mid)] || 0) * [1, 0.95, 0.85, 0.7, 0.6][Math.abs(aim - PLAYERS[p].best)];
  /** Maç nişanı önizlemesi: yalnız çıkış yönü ve yayılma. Potaya varmaz; sonucu olasılık belirler. */
  function previewPaths(S, p, aim, pull) {
    const [da, dv] = spreadOf(S, p);
    return [[1, 1], [0, 0], [-1, -1]].map(([sa, sv]) => simulate(p, aim, pull, [sa * da, sv * dv]).path.slice(0, 30).filter((pt) => pt[0] < 700));
  }
  /** Maçta sepet olasılığı: kayıttaki oran × nişan niteliği (savunma dipteyse daha az). */
  const chanceOf = (S, p, aim, pull) => strength(row(S, p)) * aimQuality(p, aim, pull) * (S.guard ? 0.7 : 1);
  /**
   * Antrenman atışı: açı + güç + el titremesi; sonuç benzetimden çıkar.
   * Maç atışı: sonuç kayda göre belirlenir, el titremesi o sonuca uyan bir uçuştan seçilir.
   */
  function takeShot(S, p, pull) {
    const [da, dv] = spreadOf(S, p);
    const jitter = (w) => [(rnd(S) + rnd(S) - 1) * da * w, (rnd(S) + rnd(S) - 1) * dv * w];
    let dev, made, chance = null;
    if (step(S).k === 'play') {
      chance = chanceOf(S, p, S.aim, pull);
      const want = rnd(S) < chance;
      for (let i = 0; i < 120 && made !== want; i++) { dev = jitter(1 + i / 20); made = simulate(p, S.aim, pull, dev).made; }
    } else { dev = jitter(1); made = simulate(p, S.aim, pull, dev).made; }
    S.shotSeq = (S.shotSeq || 0) + 1;
    S.lastShot = { seq: S.shotSeq, p, aim: S.aim, pull, dev, made, chance };
  }

  /** "Defter böyle sürerse": 20 atış, maçtaki atışla aynı olasılıkla. */
  const replay = (S, chance) => Array.from({ length: 20 }, () => (rnd(S) < chance ? 1 : 0));

  function apply(S, a) {
    S.events = [];
    const id = a.id;
    if (id === 'listen') { say(S, 'fb.listen'); return; }
    if (S.done) return;
    if (id === 'go') { if (S.waitGo) { S.waitGo = false; finishTask(S); } return; }
    if (S.waitGo) return;
    const st = step(S);
    if (id === 'hint') {
      if (S.taskHint >= maxHint(S)) return;
      S.taskHint += 1;
      emit(S, 'hint_used', { levelId: level(S).id, taskId: taskId(S), hintLevel: Math.min(3, S.taskHint) });
      say(S, hintKey(S), 'hint');
      return;
    }
    const arg = id.slice(id.indexOf('-') + 1);
    if (season.KINDS.has(st.k)) return season.apply(S, id);
    if (st.k === 'choose') {
      if (S.task.tired === arg || S.team.includes(arg)) return;
      S.team.push(arg);
      if (S.team.length < S.task.team) { say(S, 'fb.first', 'ok', { name: nameOf(arg) }); return; }
      // Seçim kabul edilir ve sahada görünür: yelpazenin genişliği seçilen kayda bağlıdır.
      const want = topOf(S.task, S.task.team), ok = S.team.every((p) => want.includes(p));
      const worst = row(S, S.team.find((p) => !want.includes(p)) || arg);
      const most = Math.max(...S.task.rows.map((x) => (x.series ? sum(x.series) : hits(x))));
      const code = ok ? null : S.task.kind === 'match3' ? 'E_MEAN_PICK' : S.task.kind === 'match1' ? 'E_LESS' : (hits(worst) === most ? 'E_RAW_HITS' : 'E_SCALE_PICK');
      if (st.review && !ok) { S.team = []; say(S, 'why.review.pick', 'warn'); return; }
      if (!st.review) {
        if (!S.picked) attempt(S, 'choose', ok, code, S.team.join('+'));
        else if (!ok) S.taskWrong = true;
        S.picked = true;
      }
      S.chosen = S.team[0];
      return next(S, ok ? 'fb.chosen' : 'fb.chosenWide', { name: S.team.map(nameOf).join(' ve ') });
    }
    if (st.k === 'play') {
      if (id === 'swap') { S.si = S.task.steps.findIndex((s) => s.k === 'choose'); S.team = []; resetStep(S); say(S, 'fb.swap'); return; }
      if (id.startsWith('aim-')) { S.aim = Number(arg); say(S, 'fb.aim', 'info', { deg: ANGLES[S.aim - 1] }); return; }
      if (!id.startsWith('pull-')) return;
      takeShot(S, S.chosen, Number(arg));
      S.shotsDone += 1;
      if (S.lastShot.made) S.score += 2;
      if (S.task.steps.some((s) => s.k === 'say')) {
        const r = row(S, S.chosen), c = S.lastShot.chance;
        S.match = { p: S.chosen, made: S.lastShot.made, h: hits(r), n: r.shots.length, ball: S.shotSeq, chance: c, again: replay(S, c) };
      }
      const vars = { name: nameOf(S.chosen), left: st.n - S.shotsDone, score: S.score, them: S.task.them };
      if (S.shotsDone < st.n) {
        S.chosen = S.team[S.shotsDone % S.team.length];
        S.aim = 3;
        say(S, S.lastShot.made ? 'fb.playIn' : 'fb.playOut', 'ok', vars);
        return;
      }
      // Kanıt ya da seçim tutmadıysa antrenör arada yeniden sorar.
      const who = S.task.steps.find((x) => x.k === 'who');
      if (S.guard && !who) {
        const want = topOf(S.task, S.task.team);
        const again = [{ k: 'proof', review: true }];
        if (!S.team.every((p) => want.includes(p))) again.unshift({ k: 'choose', review: true });
        S.task.steps.splice(S.si + 1, 0, ...again);
      }
      const end = S.score > S.task.them ? 'fb.win' : S.score === S.task.them ? 'fb.draw' : S.taskWrong ? 'fb.lose.again' : 'fb.lose.good';
      if (who) return season.afterPlay(S, end, vars);
      next(S, end, vars);
      if (step(S).review && step(S).k === 'choose') S.team = [];
      return;
    }
    if (st.k === 'shoot') {
      const name = nameOf(st.p);
      if (id.startsWith('aim-')) { S.aim = Number(arg); say(S, 'fb.aim', 'info', { deg: ANGLES[S.aim - 1] }); return; }
      if (id.startsWith('pull-')) {
        takeShot(S, st.p, Number(arg));
        if (st.record === 'each') { S.sub = 'mark'; say(S, 'fb.watch', 'info', { name }); return; }
        S.seriesNow.push(S.lastShot.made ? 1 : 0); S.shotsDone += 1;
        if (S.shotsDone >= st.n) { S.sub = 'count'; say(S, 'fb.countSeries', 'info', { name }); }
        else say(S, 'fb.seriesShot', 'info', { left: st.n - S.shotsDone });
        return;
      }
      if (id.startsWith('mark-')) {
        const want = S.lastShot.made ? 'hit' : 'miss';
        if (arg !== want) { attempt(S, 'record', false, 'E_RECORD', arg); S.replay = (S.replay || 0) + 1; say(S, `why.E_RECORD.${want}`, 'warn'); return; }
        attempt(S, 'record', true, null, arg);
        row(S, st.p).live = true;
        row(S, st.p).shots.push(S.lastShot.made ? 1 : 0);
        S.shotsDone += 1;
        if (S.shotsDone < st.n) { S.sub = 'aim'; say(S, want === 'hit' ? 'fb.markedHit' : 'fb.markedMiss', 'ok', { left: st.n - S.shotsDone }); return; }
        return next(S, 'fb.recorded', { name });
      }
      if (id.startsWith('count-')) {
        const k = Number(arg), real = sum(S.seriesNow);
        attempt(S, 'tally', k === real, 'E_TALLY', k);
        if (k !== real) { say(S, 'why.E_TALLY', 'warn', { real: st.n }); return; }
        row(S, st.p).live = true;
        row(S, st.p).series.push(k);
        return next(S, 'fb.seriesSaved', { name });
      }
    }
    if (st.k === 'count') {
      const r = row(S, st.p), k = Number(arg), real = hits(r);
      attempt(S, 'count', k === real, 'E_COUNT', k);
      if (k !== real) { say(S, 'why.E_COUNT', 'warn'); return; }
      return next(S, 'fb.counted', { name: nameOf(st.p), h: real, n: r.shots.length });
    }
    if (st.k === 'compare') {
      const c = compareInfo(S), correct = arg === c.best;
      let code = null;
      if (!correct) {
        if (st.mean) code = 'E_MEAN_PICK';
        else if (arg === 'tie' || c.best === 'tie') code = st.scaled ? 'E_SCALE_PICK' : 'E_TIE';
        else if (st.scaled) code = hits(row(S, arg)) > hits(row(S, c.best)) ? 'E_RAW_HITS' : 'E_SCALE_PICK';
        else code = 'E_LESS';
      }
      attempt(S, 'compare', correct, code, arg);
      const n = st.scaled ? S.common : c.a.shots?.length;
      const vars = st.mean
        ? { a: nameOf(c.p), x: fmt(c.va), b: nameOf(c.q), y: fmt(c.vb) }
        : { a: nameOf(c.p), x: fmt(c.va * n), b: nameOf(c.q), y: fmt(c.vb * n), n };
      // doğru cevap "eşit" iken bir oyuncu seçildiyse açıklama ters yönde olmalı
      const fld = S.task.kind === 'field' ? 'field.' : '';
      if (!correct) return retryFresh(S, code === 'E_TIE' && c.best === 'tie' ? 'why.E_TIE.missed' : `why.${fld}${code}`, vars);
      return next(S, st.mean ? 'fb.meanPick' : c.best === 'tie' ? `fb.${fld}tie` : `fb.${fld}pick`, { ...vars, w: c.best === 'tie' ? '' : nameOf(c.best) });
    }
    if (st.k === 'pages') {
      if (id.startsWith('page-')) { S.copies[arg] += 1; say(S, 'fb.page', 'info', { name: nameOf(arg), c: S.copies[arg] }); return; }
      if (id.startsWith('unpage-')) { S.copies[arg] -= 1; say(S, 'fb.page', 'info', { name: nameOf(arg), c: S.copies[arg] }); return; }
      const totals = pageTotals(S), target = st.target;
      const ok = target ? totals[0] === target : totals[0] === totals[1];
      attempt(S, 'pages', ok, target ? 'E_CONVERT' : 'E_UNEQUAL', totals.join('-'));
      if (!ok) { say(S, target ? 'why.E_CONVERT' : S.task.kind === 'field' ? 'why.field.E_UNEQUAL' : 'why.E_UNEQUAL', 'warn', { x: totals[0], y: totals[1], N: target, name: nameOf(st.p[0]) }); return; }
      S.common = totals[0];
      if (target) { const p = st.p[0]; S.task.filled[p] = hits(row(S, p)) * S.copies[p]; return next(S, 'fb.rebuilt', { name: nameOf(p), v: S.task.filled[p], N: target }); }
      const copies = { ...S.copies };
      next(S, S.task.kind === 'field' ? 'fb.field.equal' : 'fb.equal');
      S.copies = copies;
      return;
    }
    if (st.k === 'level') {
      const cols = S.cols[st.p];
      if (id === 'unit') { S.unit = S.unit === 2 ? 1 : 2; say(S, S.unit === 1 ? 'fb.halfOn' : 'fb.halfOff'); return; }
      if (id.startsWith('take-')) { const i = Number(arg); cols[i] -= S.unit; S.held = i; say(S, 'fb.held'); return; }
      if (id.startsWith('put-')) { const i = Number(arg); cols[i] += S.unit; S.held = null; say(S, 'fb.moved'); return; }
      const ok = levelled(cols);
      attempt(S, 'level', ok, 'E_UNLEVEL', cols.join('-'));
      if (!ok) { say(S, sum(cols) % (cols.length * 2) ? 'why.E_UNLEVEL.half' : 'why.E_UNLEVEL', 'warn'); return; }
      return next(S, 'fb.levelled', { name: nameOf(st.p), c: cols.length });
    }
    if (st.k === 'mean' || st.k === 'table') {
      if (id.startsWith('focus-')) { S.focus = arg; return; }
      const f = st.k === 'mean' ? 'mean' : S.focus;
      if (id.startsWith('key-')) {
        if (!f) return;
        const cur = S.values[f] || '';
        S.values[f] = arg === 'del' ? cur.slice(0, -1) : arg === 'comma' ? (cur && !cur.includes(',') ? cur + ',' : cur) : (cur + arg).slice(0, 4);
        return;
      }
      if (st.k === 'mean') {
        const r = row(S, st.p), v = parse(S.values.mean), m = meanOf(r);
        if (Number.isNaN(v)) { say(S, 'fb.empty', 'warn'); return; }
        const code = v === m ? null : v === sum(r.series) ? 'E_MEAN_TOTAL' : v === Math.max(...r.series) ? 'E_MEAN_MAX' : v === r.series.length ? 'E_MEAN_COUNT' : 'E_MEAN';
        attempt(S, 'mean', !code, code, S.values.mean);
        if (code) { say(S, `why.${code}`, 'warn', { t: sum(r.series), c: r.series.length }); return; }
        return next(S, 'fb.mean', { name: nameOf(st.p), m: fmt(m), t: sum(r.series), c: r.series.length });
      }
      const board = st.mode !== 'base', wrong = [];
      for (const g of st.fields) {
        if (S.fieldOk[g]) continue;
        const raw = S.values[g] || '';
        if (Number.isNaN(parse(raw))) { S.focus = g; say(S, 'fb.empty', 'warn'); return; }
        if (fieldRight(S, g)) { if (!board) { S.fieldOk[g] = true; attempt(S, `${st.mode}-${g}`, true, null, raw); } continue; }
        let code, vars;
        if (g === 'base') { code = 'E_BASE'; vars = { n: raw }; }
        else {
          const r = row(S, g), v = parse(raw);
          if (st.mode === 'count') { code = 'E_COUNT'; vars = { name: nameOf(g) }; }
          else if (st.mode === 'mean') {
            code = v === sum(r.series) ? 'E_MEAN_TOTAL' : v === Math.max(...r.series) ? 'E_MEAN_MAX' : v === r.series.length ? 'E_MEAN_COUNT' : 'E_MEAN';
            vars = { t: sum(r.series), c: r.series.length, name: nameOf(g) };
          } else {
            const N = (st.mode === 'at' ? S.task.base : parse(S.values.base));
            code = v === hits(r) + N - r.shots.length ? 'E_CONVERT_ADD' : 'E_CONVERT';
            vars = { name: nameOf(g), h: hits(r), n: r.shots.length, N };
          }
        }
        if (!board) {
          attempt(S, `${st.mode}-${g}`, false, code, raw);
          S.focus = g; say(S, g === 'base' ? `why.${code}` : `why.table.${code}`, 'warn', vars);
          return;
        }
        wrong.push({ g, code, vars, raw });
      }
      if (board) {
        const w = wrong[0];
        attempt(S, st.mode, !w, w ? codeAt(S, w.code) : null, w?.raw ?? 'ok');
        if (w) {
          // tek hata: yalnız o kutu boşalır; birden çok hata: tabela baştan
          for (const g of wrong.length > 1 ? st.fields : [w.g]) S.values[g] = '';
          S.focus = wrong.length > 1 ? st.fields[0] : w.g;
          say(S, st.mode === 'count' ? 'why.board.count' : st.mode === 'mean' ? `why.${w.code}` : `why.table.${w.code}`, 'warn', w.vars);
          return;
        }
        return next(S, 'fb.board');
      }
      S.task.base = parse(S.values.base);
      S.task.filled = Object.fromEntries(S.task.rows.map((r) => [r.p, hits(r) * S.task.base / r.shots.length]));
      return next(S, 'fb.table');
    }
    if (st.k === 'audit') {
      const ok = arg === S.task.bad;
      attempt(S, 'audit', ok, 'E_AUDIT', arg);
      if (!ok) { const r = row(S, arg); return retryFresh(S, 'why.E_AUDIT', { name: nameOf(arg), h: hits(r), n: r.shots.length, v: hits(r) * S.task.base / r.shots.length, N: S.task.base }); }
      return next(S, 'fb.audit', { name: nameOf(arg) });
    }
    if (st.k === 'line') {
      const ok = arg === S.task.best;
      const r = row(S, arg), most = Math.max(...S.task.rows.map(hits)), shots = Math.max(...S.task.rows.map(shotsOf));
      const code = ok ? null : hits(r) === most ? 'E_RAW_HITS' : r.shots.length === shots ? 'E_ATTEMPTS' : r.shots[r.shots.length - 1] ? 'E_LAST_SHOT' : 'E_SCALE_PICK';
      attempt(S, 'line', ok, code, arg);
      if (!ok) return retryFresh(S, `why.line.${code}`, { name: nameOf(arg) });
      S.chosen = arg; S.team = [arg];
      return next(S, 'fb.line', { name: nameOf(arg) });
    }
    if (st.k === 'proof') {
      const match = S.task.kind.startsWith('match');
      const raw = arg === 'rate' ? null : S.task.cardCodes[arg];
      const code = !match && raw === 'E_COUNT' ? 'E_CONVERT' : raw;
      const vars = { name: nameOf(S.chosen) };
      // antrenörün ikinci sorusu: doğru kart gelene kadar kartlar karışır
      if (st.review) {
        if (code) { S.task.proofs = shuffle(S, S.task.proofs); say(S, `why.proof.${code}`, 'warn', vars); makeCards(S); return; }
        return next(S, `fb.coach.${S.task.steps[0].mode}`, { ...vars, N: S.task.base });
      }
      // maçta yanlış karar oyunda görünür: rakip savunmacı atıcının dibine gelir, atış şansı düşer
      if (match) {
        const wrongPick = !S.team.every((p) => topOf(S.task, S.task.team).includes(p)), ok = !code && !wrongPick;
        if (!S.proved) attempt(S, 'proof', !code, codeAt(S, code), arg); else if (code) S.taskWrong = true;
        S.proved = true;
        S.guard = !ok;
        return next(S, ok ? 'fb.guardBack' : code ? `why.proof.${code}` : 'why.proof.pick', vars);
      }
      attempt(S, 'proof', !code, code, arg);
      if (code) return retryFresh(S, `why.proof.${code}`, vars);
      return next(S, 'fb.proof', vars);
    }
    if (st.k === 'limit') {
      const claim = S.task.claims[arg];
      const code = claim.ok ? null : claim.kind === 'rel' ? 'E_LENGTH' : 'E_MISS';
      const r = row(S, S.task.best);
      const vars = { name: nameOf(S.task.best), n: r.shots.length, h: hits(r), x: r.shots.length - hits(r) };
      attempt(S, 'limit', !code, code, arg);
      if (code) return retryFresh(S, `why.${code}${S.task.kind === 'field' ? '.field' : ''}`, claimVars(claim));
      return next(S, S.task.kind === 'field' ? 'fb.field.done' : 'fb.limit', vars);
    }
    if (st.k === 'say') {
      const code = arg === 'ok' ? null : S.task.sayCodes[arg];
      const m = S.match, vars = { name: nameOf(m.p), h: m.h, n: m.n, x: m.n - m.h, a: sum(m.again) };
      attempt(S, 'say', !code, code, arg);
      if (code) {
        // yalnız cevap yinelenir; 20 tekrar aynı torbadan yeniden çekilir
        m.again = replay(S, m.chance);
        makeSays(S);
        say(S, `why.${code}`, 'warn', vars);
        return;
      }
      return next(S, 'fb.say', vars);
    }
  }

  const DECISIVE = new Set(['swap', 'mark', 'count', 'pick', 'page', 'unpage', 'check', 'take', 'put', 'unit', 'key', 'focus', 'row', 'line', 'proof', 'limit', 'say', 'bin', 'sel', 'spot', 'balls', 'note', 'run', 'rec', 'zone', 'spread', 'col', 'tool', 'undo', 'stem', 'mark', 'at', 'coach', 'none', 'm', 'num']);

  window.GAME_RULES = {
    LEVELS, ERROR_TO_LEVEL, season, PLAYERS, IDS, ANGLES, PULLS, COURT, BALL,
    simulate, fly, speedOf, fmt, lcm, nameOf,
    learns, streak: (S) => ({ a: Math.min(WINDOW[S.li]?.[0] || 0, Math.floor(score({ win: S.owed?.[level(S).id]?.win || [] }))), b: WINDOW[S.li]?.[0] || 0 }), level, step, row, hits, rate, meanOf, strength, spreadOf, aimQuality, chanceOf, topOf, ek, previewPaths, claimVars, independent, maxHint, goalKey, hintKey, goodActions, pageTotals, pageTarget, compareInfo, taskId,
    ORDER: LEVELS.map((l) => l.id),
    init(seed, t) {
      const S = { rs: (t.int(0, 0x7fffffff) ^ Math.imul(seed, 2654435761)) >>> 0, li: 0, ti: 0, si: 0, v: 9, unlocked: 0, served: 0, variant: 0, errors: {}, completed: {}, mastery: {}, done: false, events: [], aim: 3, waitGo: false };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions,
    apply,
    /** Eski kayıt (v1): aynı bölüm ve görev yeni biçimle yeniden kurulur; bitirilmiş dört bölümlük kayıt 5. bölümden sürer. */
    upgrade(S0) {
      const S = JSON.parse(JSON.stringify(S0));
      if (S.v === 9) return S;
      // L05 yeniden kuruldu (v9): yarım kalan L05 ilk görevden başlar (atlanan görevlerle ustalık verilmez)
      if (!S.done && S.li === 4) { S.v = 9; S.blockShown = false; S.nb = null; S.served = Math.max(0, S.served - S.ti); S.lastShot = null; S.match = null; S.order5 = null; S.seen5 = {}; S.duels = 0; startLevel(S, 4); S.events = []; return S; }
      // v3’ten sonra öteki bölümler aynıdır; v2 kaydında yalnız ilk dört bölüm
      if (!S.done && (S.v >= 3 || (S.v === 2 && S.li < 4))) { S.v = 9; return S; }
      S.v = 9; S.events = []; S.lastShot = null; S.match = null; S.chosen = null;
      if (S.done && S.li < LEVELS.length - 1) { S.done = false; S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); }
      else if (!S.done) { S.ti = Math.min(S.ti, LEVELS[S.li].count - 1); buildTask(S); say(S, `task.${S.task.kind}`); }
      S.events = [];
      return S;
    },
    status: (S) => (S.done ? 'won' : 'playing'),
    phase: (S) => level(S).id.slice(-3),
    progress(S) {
      const total = LEVELS.reduce((n, l) => n + l.count, 0);
      const part = S.done ? 0 : Math.min(0.99, (S.si + (S.waitGo ? 1 : 0)) / Math.max(1, S.task.steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    solve(S0, limit = 5000) {
      const S = JSON.parse(JSON.stringify(S0)), out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S);
        const a = actions(S).find((x) => good.has(x.id));
        if (!a) break;
        apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; startLevel(S, li); return true;
    },
    structureWitness() {
      const K = window.GAKernel?.(this);
      if (!K) return { version: 1, fill: [], routes: [] };
      return { version: 1, fill: [], routes: [1, 7].map((seed) => { K.api.reset(seed); return { seed, actions: this.solve(K.S) }; }) };
    },
  };
})();
