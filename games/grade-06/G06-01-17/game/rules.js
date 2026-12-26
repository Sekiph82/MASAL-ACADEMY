// Şehir Mimarı (G06-01-17) — saf kurallar (DOM yok). GAME_CONTRACT.md v1.
// İçerik: window.CA_CONTENT (content-v9.js, tools/sync-content.mjs ile content/v9/math/city-architect/tasks.json'dan üretilir).
// Motor iskeleti G06-01-01 rules.js'ten (aynı içerik şeması: adimli adımlar, tuzaklar, hata→onarım, öğren/ustalık bölünmesi).
// Doğruluk burada YENİDEN HESAPLANIR (parsel alanı, birim dönüşümü, karo sayısı, ifade); içerikteki cevap anahtarı birim testinde bununla eşitlenir.
(() => {
  const C = window.CA_CONTENT;
  if (!C) throw new Error('CA_CONTENT yok: content-v9.js rules.js\'ten önce yüklenmeli');
  const LEVELS = C.levels;
  const ERROR_TO_LEVEL = C.errorToLevel;
  const GAME = 'G06-01-17';

  // ------------------------------------------------------------ matematik (content/v9/math/city-architect/validate.py ile aynı)
  const LEN_MM = { mm: 1, cm: 10, dm: 100, m: 1000, km: 1000000 };
  const AREA_UNITS = { 'mm²': 'mm', 'cm²': 'cm', 'dm²': 'dm', 'm²': 'm', 'km²': 'km' };
  const rect = (w, h) => w * h;
  const para = (b, h) => b * h;
  const tri = (b, h) => { if ((b * h) % 2) throw new Error(`tri(${b},${h}) tam sayı değil`); return (b * h) / 2; };
  const per = (w, h) => 2 * (w + h);
  const cdiv = (a, b) => Math.ceil(a / b);
  function conv(v, frm, to) {
    const f = LEN_MM[String(frm).replace(/[2²]$/, '')] ** 2; const t = LEN_MM[String(to).replace(/[2²]$/, '')] ** 2;
    if ((v * f) % t) throw new Error(`conv(${v},${frm},${to}) tam sayı değil`);
    return (v * f) / t;
  }
  // Parsel geometrisi (dünya bunu çizer; birim testi alan/boyut tutarlılığını bununla denetler)
  function shapeOf(p) {
    const s = p.shape;
    if (s === 'rect') return { poly: [[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]], bw: p.w, bh: p.h };
    if (s === 'L') return { poly: [[0, 0], [p.w - p.nw, 0], [p.w - p.nw, p.nh], [p.w, p.nh], [p.w, p.h], [0, p.h]], bw: p.w, bh: p.h, notch: [p.w - p.nw, 0, p.w, p.nh] };
    if (s === 'U') { const a = p.nx, b = p.nx + p.nw; return { poly: [[0, 0], [a, 0], [a, p.nh], [b, p.nh], [b, 0], [p.w, 0], [p.w, p.h], [0, p.h]], bw: p.w, bh: p.h, notch: [a, 0, b, p.nh] }; }
    if (s === 'pool') { const px = Math.floor((p.w - p.nw) / 2), py = Math.floor((p.h - p.nh) / 2); return { poly: [[0, 0], [p.w, 0], [p.w, p.h], [0, p.h]], hole: [[px, py], [px + p.nw, py], [px + p.nw, py + p.nh], [px, py + p.nh]], bw: p.w, bh: p.h }; }
    if (p.o !== undefined && (s === 'tri' || s === 'para')) { // çizim tahtasında çizilen biçim: tepe tabanın dışına taşabilir
      const lo = Math.min(0, p.o); const hi = s === 'para' ? Math.max(p.b, p.o + p.b) : Math.max(p.b, p.o); const poly = (s === 'para' ? [[p.o, 0], [p.o + p.b, 0], [p.b, p.h], [0, p.h]] : [[0, p.h], [p.b, p.h], [p.o, 0]]).map(([x, y]) => [x - lo, y]);
      return { poly, bw: hi - lo, bh: p.h, o: s === 'para' ? p.o - lo : undefined, apex: s === 'tri' ? p.o - lo : undefined, heightAt: p.o - lo };
    }
    if (s === 'para') { const o = Math.sqrt(Math.max(0, p.s * p.s - p.h * p.h)); return { poly: [[o, 0], [o + p.b, 0], [p.b, p.h], [0, p.h]], bw: p.b + o, bh: p.h, o, heightAt: o }; }
    if (s === 'tri') { const s1 = Array.isArray(p.s) ? p.s[0] : null; const ax = s1 != null ? Math.sqrt(Math.max(0, s1 * s1 - p.h * p.h)) : p.b / 2; return { poly: [[0, p.h], [p.b, p.h], [ax, 0]], bw: p.b, bh: p.h, apex: ax }; }
    return { poly: [[0, 0], [1, 0], [1, 1], [0, 1]], bw: 1, bh: 1 };
  }
  // Açılan parselde öğrencinin süs koyabileceği noktalar: parselin içinde, kenardan ve sudan uzak, birbirine dokunmayacak aralıkta
  const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const DECO = 5; const SPOTS = 8;
  // Süs temaları: görevin anlattığı yer (içerikte `theme` alanı) → o yere ait beş model. Adlar 3D model adlarıdır (glb ya da decor3d.js).
  const THEMES = {
    park: ['tree-large', 'tree-small', 'bench', 'planter', 'light-square'], square: ['fountain', 'bench', 'flag', 'planter', 'light-square'],
    court: ['ball-rack', 'bench', 'scoreboard', 'construction-cone', 'flag'], stadium: ['goal', 'ball-rack', 'bench', 'scoreboard', 'flag'],
    gym: ['mat-stack', 'vault', 'ball-rack', 'bench', 'construction-cone'], playground: ['slide', 'swing', 'seesaw', 'sandbox', 'bench'],
    garden: ['veg-bed', 'watering-can', 'wheelbarrow', 'scarecrow', 'planter'], farm: ['hay', 'scarecrow', 'tractor-shovel', 'fence-low', 'wheelbarrow'],
    parking: ['car', 'van', 'bike-rack', 'barrier', 'sign'], market: ['stall', 'fruit-crate', 'scales', 'barrel', 'sunshade'],
    classroom: ['desk', 'bookshelf', 'board', 'planter', 'rug'], home: ['armchair', 'bookshelf', 'floor-lamp', 'planter', 'rug'],
    pool: ['duck', 'reeds', 'lifebuoy', 'sunshade', 'bench'], harbour: ['crate', 'barrel', 'anchor', 'lifebuoy', 'net'],
    festival: ['speaker', 'bunting', 'tent', 'spotlight', 'balloons'], culture: ['bookshelf', 'easel', 'statue', 'bench', 'planter'],
    cafe: ['cafe-table', 'chair', 'sunshade', 'menu', 'planter'], camp: ['tent', 'campfire', 'backpack', 'log', 'tree-small'],
    build: ['bricks', 'crate', 'wheelbarrow', 'tractor-shovel', 'construction-cone'],
    // yere yatırılmış cam panel ve pano: üstlerine bahçe ya da mobilya değil, levhaya yapışan şeyler konur
    glasshouse: ['suction', 'spray-bottle', 'sticker-sun', 'sticker-leaf', 'sticker-flower'],
    exhibit: ['photo-card', 'poster', 'pin-note', 'rosette', 'sticker-sun'],
  };
  // Biten parselin zemini; görev başka bir malzeme söylüyorsa içerikteki `surface` alanı bunu ezer
  const THEME_SURFACE = { park: 'grass', square: 'tiles', court: 'court', stadium: 'pitch', gym: 'parquet', playground: 'grass', garden: 'grass', farm: 'grass', parking: 'asphalt', market: 'tiles', classroom: 'carpet', home: 'parquet', pool: 'grass', harbour: 'parquet', festival: 'grass', culture: 'tiles', cafe: 'tiles', camp: 'grass', build: 'grass', glasshouse: 'glass', exhibit: 'panel' };
  const HOME_OF = { glasshouse: 'garden', exhibit: 'culture' }; // kasabadaki evin bahçesine cam ya da pano süsü önerilmez
  const themeOf = (c) => (c && THEMES[c.theme] ? c.theme : 'park');
  const surfaceOf = (c) => (c && c.surface) || THEME_SURFACE[themeOf(c)];
  // ver ≤ 9 kayıtları süsü sıra numarasıyla tutuyordu: kasabada ve görev maketinde görünen model adlarıyla aynen korunur
  const OLD_TOWN = ['tree-large', 'tree-small', 'planter', 'light-square', 'flag']; const OLD_DESK = ['planter', 'crate', 'light-square', 'flag', 'barrel'];
  const named = (v, set) => (typeof v === 'number' ? set[v] || set[1] : v);
  const namedGarden = (g) => Object.fromEntries(Object.entries(g || {}).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => named(x, OLD_TOWN)) : v]));
  function decoSpots(p) {
    const sh = shapeOf(p); const ext = Math.max(sh.bw, sh.bh * 1.25); const q = ext / 24; const m = ext / 26; const all = [];
    for (let y = m * 1.2; y < sh.bh - m; y += q) for (let x = m * 1.2; x < sh.bw - m; x += q) if ([[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inPoly(sh.poly, x + a, y + b) && !(sh.hole && inPoly(sh.hole, x + a, y + b)))) all.push([x, y]);
    const far = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.62); const out = all.length ? [all[0]] : [];
    while (out.length < SPOTS) { let best = null, bd = 0; for (const c of all) { const d = Math.min(...out.map((o) => far(c, o))); if (d > bd) { bd = d; best = c; } } if (!best || bd < ext / 7) break; out.push(best); }
    return out;
  }
  // Öğrencinin uzattığı parsel son ölçüsüyle görünür; süs noktaları da o ölçüden hesaplanır
  // eğik kenarlı parselin boyu değişince eğimi korunur
  const resized = (p, d) => (p.shape === 'rect' ? { ...p, w: d[0], h: d[1] } : { ...p, b: d[0], h: d[1], o: d[2] ?? undefined, s: p.shape === 'para' ? Math.hypot(d[2] ?? Math.sqrt(Math.max(0, p.s * p.s - p.h * p.h)), d[1]) : undefined });
  const shownPlot = (S, T, p) => { const d = S.stretched && S.stretched.tid === T.id ? S.stretched.dim : null; return !p || !d ? p : resized(p, d); };
  // ---- Çizim masası: öğrenci parseli kareli tahtada köşelerinden sürükleyerek çizer. Çizim = [taban, yükseklik, tepe kayması].
  // Dikdörtgende kayma 0; üçgende tepenin, paralelkenarda üst kenarın sol ucunun tabanın sol ucuna göre yatay yeri (eksi = dışarıda).
  const BOARD = [16, 10]; const BOARD_X0 = { rect: 0, tri: 4, para: 4 }; // tabanın sol ucu: tepe sola da taşabilsin
  const dimKeys = (shape) => (shape === 'rect' ? ['w', 'h'] : ['b', 'h']);
  const dimArea = (shape, [a, b]) => (shape === 'tri' ? (a * b) / 2 : a * b);
  function bounds(shape, d) { // her tutamağın gidebileceği en küçük ve en büyük değer (şekil tahtadan taşmaz)
    const [W, H] = BOARD; const x0 = BOARD_X0[shape];
    return [[1, W - x0 - (shape === 'para' ? Math.max(0, d[2]) : 0)], [1, H], shape === 'rect' ? [0, 0] : [-x0, W - x0 - (shape === 'para' ? d[0] : 0)]];
  }
  const corners = (shape, [b, h, s = 0]) => (shape === 'rect' ? [[0, 0], [b, 0], [b, h], [0, h]] : shape === 'tri' ? [[0, 0], [b, 0], [s, h]] : [[0, 0], [b, 0], [s + b, h], [s, h]]);
  const sameSet = (a, b) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);
  const CONS = {
    square: ([a, b]) => a === b, twice: ([a, b]) => Math.max(a, b) === 2 * Math.min(a, b), maxSide: ([a, b], n) => Math.max(a, b) <= n,
    minSide: ([a, b], n) => Math.min(a, b) >= n, maxDiff: ([a, b], n) => Math.abs(a - b) <= n, notSame: ([a, b], o) => !sameSet([a, b], o),
    right: ([b, h, s]) => s === 0 || s === b || s * (s - b) + h * h === 0, obtuse: ([b, , s]) => s < 0 || s > b, slanted: ([, , s]) => s !== 0,
  };
  // null = tamam; {area} = alan tutmadı; {cons} = alan tamam, koşul eksik
  function designCheck(st, S, d) {
    if (dimArea(st.shape, d) !== st.area) return { area: dimArea(st.shape, d) };
    for (const [k, v] of Object.entries(st.cons)) if (CONS[k] && !CONS[k](d, v)) return { cons: k, v };
    if (st.cons.differ && S.designPrev && S.designPrev.tid === st.tid && sameSet(S.designPrev.dim, d)) return { cons: 'differ' };
    return null;
  }
  function designTarget(st, S) { // taslağa en yakın doğru çizim (tanık ve test)
    let best = null; let cost = Infinity; const lock = st.cons.lock === undefined ? -1 : dimKeys(st.shape).indexOf(st.cons.lock);
    for (let b = 1; b <= BOARD[0]; b++) for (let h = 1; h <= BOARD[1]; h++) for (let o = -BOARD_X0[st.shape]; o <= BOARD[0]; o++) {
      const d = [b, h, o]; if (lock >= 0 && d[lock] !== st.from[lock]) continue;
      if (bounds(st.shape, d).some(([lo, hi], k) => d[k] < lo || d[k] > hi) || designCheck(st, S, d)) continue;
      const c = d.reduce((n, v, k) => n + Math.abs(v - st.from[k]), 0); if (c < cost) { cost = c; best = d; }
    }
    return best;
  }
  // Alanı görmeden önce öğrenci gerekçesini söyler: hangi işlem, kaç m². Kartların biri doğru yöntemdir.
  const METHODS = {
    rect: [['m.rect', null], ['m.sum', 'E_ADD_SIDES'], ['m.per', 'E_PERIMETER'], ['m.rectHalf', 'E_CALC']],
    tri: [['m.tri', null], ['m.triFull', 'E_NO_HALF'], ['m.triSum', 'E_ADD_SIDES'], ['m.triSlant', 'E_SLANT_SIDE']],
    para: [['m.para', null], ['m.paraSlant', 'E_SLANT_SIDE'], ['m.paraHalf', 'E_NO_HALF'], ['m.paraPer', 'E_PERIMETER']],
  };
  const SPLIT_METHOD = { rect: 'rect', para: 'para', tri: 'tri' }; // L ve U parçaları birden çok dikdörtgendir: yalnız sayı sorulur
  // Sınır ipinin ayırdığı ilk parçanın (sol ya da alt) alanı: birim sütunlar/sıralar sayılır; eğik iplerde bağıntı
  function partArea(p, line, at) {
    if (line === 'slant') return at * p.h;
    if (line === 'apex') return (at * p.h) / 2;
    let sum = 0;
    for (let i = 0; i < at; i++) {
      if (line === 'v') sum += p.shape === 'L' && i >= p.w - p.nw ? p.h - p.nh : p.shape === 'U' && i >= p.nx && i < p.nx + p.nw ? p.h - p.nh : p.h;
      else sum += p.shape === 'rect' || i < p.h - p.nh ? p.w : p.w - p.nw;
    }
    return sum;
  }
  const splitSpan = (p, line) => (line === 'h' ? p.h : p.w ?? p.b);
  // "Dikey kesim (soldan 5 m)" → {dir:'v', at:5}; "Yatay kesim (alttan 3 m)" → {dir:'h', at: h-3} (şekil koordinatı, üst = 0)
  function parseCut(text, p) {
    let m;
    if ((m = String(text).match(/^(?:Tek )?dikey kesim \((?:soldan )?(\d+) m\)$/i))) return { dir: 'v', at: Number(m[1]) };
    if ((m = String(text).match(/^(?:Tek )?yatay kesim \(alttan (\d+) m\)$/i))) return { dir: 'h', at: p.h - Number(m[1]) };
    return null;
  }
  // Kesim çizgisi çentiğin bir kenarı boyunca mı? (L çentiği sağ üstte, U çentiği üst ortada: [a,0,c,d])
  function cutValid(d, cut) { const [a, , c, nd] = d.notch; return cut.dir === 'v' ? cut.at === a || (c < d.w && cut.at === c) : cut.at === nd; }
  // Yapılan kesimler parselin tamamını dikdörtgenlere ayırıyor mu? L: 1 kesim; U: çentik dibinden 1 yatay ya da 2 dikey kesim
  function cutsDone(d, cuts) { const [a, , c, nd] = d.notch; if (cuts.some((q) => q.dir === 'h' && q.at === nd)) return true; const v = cuts.filter((q) => q.dir === 'v').map((q) => q.at); return c < d.w ? v.includes(a) && v.includes(c) : v.includes(a); }
  // Kesimle oluşan dikdörtgen parçalar [x0,y0,x1,y1]; eksik köşe/girinti hiçbir parçaya girmez
  function cutPieces(p, cuts) {
    const sh = shapeOf(p); const [a, , c, d] = sh.notch; const right = c < p.w;
    if (cuts.some((q) => q.dir === 'h' && q.at === d)) return [[0, d, p.w, p.h], [0, 0, a, d], ...(right ? [[c, 0, p.w, d]] : [])];
    const out = []; const cut1 = cuts.some((q) => q.dir === 'v' && q.at === a), cut2 = right && cuts.some((q) => q.dir === 'v' && q.at === c);
    if (cut1) out.push([0, 0, a, p.h]); if (cut2 || !right) out.push([a, d, c, p.h]); if (cut2) out.push([c, 0, p.w, p.h]);
    return out;
  }
  // ---- İşlem kurma: öğrenci parselin kenar etiketlerine dokunup araya işlem koyar. Doğruluk simgesel denetlenir: aynı işlem
  // başka ölçülerle de alan bağıntısını veriyorsa yöntem doğrudur (sayının rastlantıyla tutması yetmez).
  const OPS = { x: '*', p: '+', m: '-', h: '/2', d: '/' };
  const OP_TR = { x: '×', p: '+', m: '−', h: '÷ 2', d: '÷' };
  function exprTokens(S, st, plots) { // [{id, v, edge?}] — id = simge adı
    const p = plots[st.plot];
    if (st.goal === 'side') return [{ id: 'A', v: plotArea(p) }, { id: 'k', v: p[st.known] }];
    const out = [];
    if (st.pieces) {
      const cuts = S.cutMade && S.cutMade.tid === st.tid ? S.cutMade.cuts : [{ dir: 'h', at: p.nh }];
      cutPieces(p, cuts).forEach((q, i) => out.push({ id: `p${i}w`, v: q[2] - q[0] }, { id: `p${i}h`, v: q[3] - q[1] }));
    } else {
      for (const k of ['w', 'h', 'nw', 'nh', 'b']) if (p[k] != null && !(k === 'h' && p.b != null)) out.push({ id: k, v: p[k] });
      if (p.b != null) { out.push({ id: 'h', v: p.h }); if (Array.isArray(p.s)) p.s.forEach((v, i) => out.push({ id: `s${i}`, v })); else if (p.s) out.push({ id: 's', v: p.s }); }
    }
    (st.extra || []).forEach((x, i) => out.push({ id: `x${i}`, v: x.value, name: x.name, error: x.error }));
    return out;
  }
  function exprFormula(st, p, toks) {
    if (st.goal === 'side') return ['A', '/', 'k'];
    if (st.pieces) { const n = toks.filter((q) => /^p\dw$/.test(q.id)).length; return Array.from({ length: n }, (_, i) => [`p${i}w`, 'x', `p${i}h`]).reduce((a, b) => [...a, ...(a.length ? ['p'] : []), ...b], []); }
    if (p.shape === 'rect') return ['w', 'x', 'h'];
    if (p.shape === 'para') return ['b', 'x', 'h'];
    if (p.shape === 'tri') return ['b', 'x', 'h', 'h2'];
    return ['w', 'x', 'h', 'm', 'nw', 'x', 'nh'];
  }
  const isOp = (q) => q[0] === ':';
  const exprSrc = (ex) => ex.map((q) => (isOp(q) ? OPS[q.slice(1)] : q)).join('');
  // doğru işlemin eylem dizisi (tanık yolu)
  const exprWant = (st, p, toks) => exprFormula(st, p, toks).map((q) => (q === 'h2' ? ':h' : q === '/' ? ':d' : q === 'x' || q === 'p' || q === 'm' ? `:${q}` : q));
  const wantsOperand = (ex) => !ex.length || (isOp(ex.at(-1)) && ex.at(-1) !== ':h');
  const exprText = (ex, toks) => ex.map((q) => (isOp(q) ? OP_TR[q.slice(1)] : String(toks.find((t) => t.id === q)?.v ?? '?'))).join(' ');
  function exprJudge(S, st, plots, ex) {
    const p = plots[st.plot]; const toks = exprTokens(S, st, plots); const val = Object.fromEntries(toks.map((q) => [q.id, q.v]));
    const src = exprSrc(ex); const value = evalExpr(src, { vars: val });
    const alt = [3, 7, 11].map((k) => Object.fromEntries(toks.map((q, i) => [q.id, 13 + k * (i + 2) + ((i * k) % 5)])));
    const same = (f) => alt.every((a) => { try { return Math.abs(evalExpr(src, { vars: a }) - evalExpr(f, { vars: a })) < 1e-6; } catch { return false; } });
    const nums = ex.filter((q) => !isOp(q));
    const repeated = nums.length > 1 && ex.filter(isOp).every((q) => q === ':p') && nums.every((q) => q === nums[0]); // 8 + 8 + 8 + 8 + 8
    if (same(exprSrc(exprWant(st, p, toks))) || (value === Number(st.expect) && repeated)) return { ok: true, value };
    if ((st.accept || []).some(same)) return { ok: true, value }; // eşdeğer doğru yol (ör. öbür kenar × ona ait yükseklik)
    const bad = toks.find((q) => q.error && nums.includes(q.id));
    if (bad) return { ok: false, value, code: bad.error };
    for (const [f, c] of Object.entries(st.errors || {})) if (f !== '*' && same(f)) return { ok: false, value, code: c };
    return { ok: false, value, code: 'E_SETUP' };
  }
  function plotArea(p) {
    switch (p.shape) {
      case 'rect': return rect(p.w, p.h);
      case 'L': case 'U': case 'pool': return p.w * p.h - p.nw * p.nh;
      case 'para': return para(p.b, p.h);
      case 'tri': return tri(p.b, p.h);
      default: throw new Error(`şekil ${p.shape}`);
    }
  }
  const unitArea = (p) => `${p.unit || 'm'}²`;

  // Küçük, güvenli ifade değerlendirici (eval yok): sayılar, 'metin', + - * / // %, ( ), karşılaştırma, and/or/not, x if c else y,
  // izinli fonksiyonlar. İçerik ifadeleri Python sözdizimindedir (validate.py ile aynı kaynak).
  function evalExpr(src, env = {}) {
    const toks = []; const re = /\s*(\d+|'[^']*'|\/\/|==|!=|<=|>=|[A-Za-z_][A-Za-z_0-9]*|[-+*/%(),<>\[\]])/y; let m; re.lastIndex = 0;
    while (re.lastIndex < src.length) { const at = re.lastIndex; m = re.exec(src); if (!m) { if (/^\s*$/.test(src.slice(at))) break; throw new Error(`ifade çözülemedi: ${src}`); } toks.push(m[1]); }
    let i = 0; const peek = () => toks[i]; const eat = (t) => { if (t && toks[i] !== t) throw new Error(`beklenen ${t}: ${src}`); return toks[i++]; };
    const FN = { rect, tri, para, per, cdiv, conv, abs: Math.abs, min: Math.min, max: Math.max, A: (pid) => plotArea(env.plots[pid]) };
    function ternary() { const a = or(); if (peek() === 'if') { eat('if'); const c = or(); eat('else'); const b = ternary(); return c ? a : b; } return a; }
    function or() { let a = and(); while (peek() === 'or') { eat(); const b = and(); a = a || b; } return a; }
    function and() { let a = not(); while (peek() === 'and') { eat(); const b = not(); a = a && b; } return a; }
    function not() { if (peek() === 'not') { eat(); return !not(); } return cmp(); }
    // Python zincirli karşılaştırma: a < b <= c ⇔ (a < b) and (b <= c)
    function cmp() { let a = add(); let res = true; let chained = false; while (['==', '!=', '<', '>', '<=', '>='].includes(peek())) { const op = eat(); const b = add(); chained = true; res = res && (op === '==' ? a === b : op === '!=' ? a !== b : op === '<' ? a < b : op === '>' ? a > b : op === '<=' ? a <= b : a >= b); a = b; } return chained ? res : a; }
    function add() { let a = mul(); while (peek() === '+' || peek() === '-') { const op = eat(); const b = mul(); a = op === '+' ? a + b : a - b; } return a; }
    function mul() { let a = unary(); while (['*', '/', '//', '%'].includes(peek())) { const op = eat(); const b = unary(); a = op === '*' ? a * b : op === '/' ? a / b : op === '//' ? Math.floor(a / b) : ((a % b) + b) % b; } return a; }
    function unary() { if (peek() === '-') { eat(); return -unary(); } return atom(); }
    function atom() {
      const t = eat();
      if (/^\d+$/.test(t)) return Number(t);
      if (t[0] === "'") return t.slice(1, -1);
      if (t === '(') { const v = ternary(); eat(')'); return v; }
      if (t === 'True') return true; if (t === 'False') return false;
      if (FN[t] && peek() === '(') { eat('('); const args = []; while (peek() !== ')') { args.push(ternary()); if (peek() === ',') eat(','); } eat(')'); return FN[t](...args); }
      if (Object.prototype.hasOwnProperty.call(env.vars || {}, t)) return env.vars[t];
      throw new Error(`izinsiz ad ${t} (${src})`);
    }
    const v = ternary(); if (i !== toks.length) throw new Error(`fazla simge: ${src}`); return v;
  }

  // ------------------------------------------------------------ görev → adımlar
  const flat = (inter) => (inter.type === 'adimli' ? inter.steps : [inter]);
  const HELPFUL = { full: 3, on_request: 3, none: 0 };
  function codesOf(x, out = new Set()) {
    if (Array.isArray(x)) { for (const v of x) codesOf(v, out); return out; }
    if (x && typeof x === 'object') {
      if (x.type === 'kaydir' || x.drag) out.add('E_SLANT_SIDE');
      if (x.type === 'islem') { out.add('E_SETUP'); for (const c of Object.values(x.errors || {})) out.add(c); }
      if (x.type === 'tasarla' || x.type === 'bol') { for (const c of Object.values(x.errors)) out.add(c); out.add('E_SLANT_SIDE'); out.add('E_PERIMETER'); out.add('E_ADD_SIDES'); }
      for (const [k, v] of Object.entries(x)) {
        if (k === 'error' && typeof v === 'string') out.add(v);
        else if (k === 'traps') for (const tr of v) out.add(tr.error);
        else codesOf(v, out);
      }
    }
    return out;
  }
  const PREF = {
    number: ['E_CALC', 'E_PERIMETER', 'E_ADD_SIDES', 'E_UNIT_LENGTH', 'E_UNIT_DIRECTION', 'E_INVERSE', 'E_NO_HALF', 'E_ROUND_DOWN'],
    verdict: ['E_ONE_EXAMPLE', 'E_STRATEGY_SCOPE'], pick: ['E_ONE_EXAMPLE'], sort: ['E_STRATEGY_SCOPE', 'E_ONE_EXAMPLE'],
    multi: ['E_EXTRA_DATA', 'E_UNIT_NAME'], tile: ['E_UNIT_LENGTH', 'E_CALC'],
  };
  function pickCode(T, L, preferred) {
    for (const c of [].concat(preferred || [])) if (c && T.codes.includes(c)) return c;
    return T.codes[0] || L.fallback;
  }
  const opt = (o) => ({ id: o.id, text: o.text, correct: !!o.correct, error: o.error || null, fb: o.fb || null });
  // yöntem kartlarının kabul edilen sıraları: ilk iki hesap birbirinden bağımsızsa (swap) yer değiştirebilir
  const orders = (st) => { const base = Array.from({ length: st.want }, (_, k) => `k${k}`); return st.swap ? [base, ['k1', 'k0', ...base.slice(2)]] : [base]; };

  function buildSteps(c) {
    const steps = [];
    const P = c.plots || {};
    flat(c.interaction).forEach((x, i) => {
      const base = { id: `s${i}`, label: x.label || '', prompt: x.prompt || '', role: x.role || null, src: x.type, act: x.act || null, obj: x.obj || null, plot: x.plot || null, does: x.does || '' };
      const traps = (x.traps || []).map((t) => ({ value: String(t.value), error: t.error, fb: t.fb || null }));
      switch (x.type) {
        case 'doseme': // sıra döşe (Döşeme Arabası): her dokunuş bir sıra; son sırada parsel tamamlanır
        { // Ayla'nın önceden döşediği sıralar (model) dünyada dolu başlar; sayaç toplamı yalnız model/rehberli aşamada gösterir
          const nx = flat(c.interaction)[i + 1];
          steps.push({ ...base, kind: 'tile', rows: x.rows, perRow: x.perRow, pre: x.pre || 0, count: c.phase === 'model', expect: String(plotArea(P[x.plot])) });
          // döşemenin ardından sayı adımı yoksa alan girişi zorunlu: sonucu oyun söylemez, öğrenci hesaplar
          if (!nx || !['alan', 'sayi', 'islem'].includes(nx.type)) steps.push({ ...base, id: `s${i}n`, kind: 'number', label: x.label || '', act: 'order', expect: String(plotArea(P[x.plot])), traps });
          break;
        }
        case 'karo': { // Karo Atölyesi: 1 büyük birim çerçeveyi küçük karo sıralarıyla doldur, sonra say
          const k = LEN_MM[x.big] / LEN_MM[x.small];
          steps.push({ ...base, kind: 'tile', rows: k, perRow: k, big: x.big, small: x.small, count: x.count || 1, karo: true });
          steps.push({ ...base, id: `s${i}n`, kind: 'number', label: x.label, expect: String(k * k * (x.count || 1)), traps, big: x.big, small: x.small, count: x.count || 1, karo: true });
          break;
        }
        case 'alan': steps.push({ ...base, kind: 'number', expect: String(conv(plotArea(P[x.plot]), unitArea(P[x.plot]), x.unit || unitArea(P[x.plot]))), traps }); break;
        case 'sayi': steps.push({ ...base, kind: 'number', expr: x.expr, expect: String(evalExpr(x.expr, { plots: P })), traps, ...(x.act === 'rotate' ? { rotate: true } : {}) }); break;
        case 'islem': steps.push({ ...base, kind: 'expr', tid: c.id, goal: x.goal, pieces: !!x.pieces, known: x.known || null, extra: x.extra || [], errors: x.errors || {}, accept: x.accept || [], expect: String(x.goal === 'side' ? plotArea(P[x.plot]) / P[x.plot][x.known] : plotArea(P[x.plot])) }); break;
        case 'uzat': steps.push({ ...base, kind: 'stretch', from: P[x.plot].shape === 'rect' ? [P[x.plot].w, P[x.plot].h] : [P[x.plot].b, P[x.plot].h], to: P[x.plot].shape === 'rect' ? [x.to.w, x.to.h] : [x.to.b, x.to.h] }); break;
        case 'tasarla': { const shape = P[x.plot].shape; const [k0, k1] = dimKeys(shape); steps.push({ ...base, kind: 'design', tid: c.id, shape, from: [P[x.plot][k0], P[x.plot][k1], shape === 'tri' ? 1 : shape === 'para' ? 2 : 0], area: x.area, cons: x.cons || {}, errors: x.errors, methods: METHODS[shape].map(([key, error]) => ({ key, error })) }); break; }
        case 'bol': { const m = METHODS[SPLIT_METHOD[P[x.plot].shape]]; steps.push({ ...base, kind: 'split', tid: c.id, line: x.line, area: x.area, total: plotArea(P[x.plot]), span: splitSpan(P[x.plot], x.line), errors: x.errors, methods: m ? m.map(([key, error]) => ({ key, error })) : null }); break; }
        case 'donusum': steps.push({ ...base, kind: 'number', value: x.value, from: x.from, to: x.to, expect: String(conv(x.value, x.from, x.to)), traps }); break;
        case 'secim': case 'kesim': {
          const st = { ...base, kind: 'choice', cut: x.type === 'kesim', options: x.options.map(opt), ...(x.other ? { other: true, tid: c.id } : {}) };
          const pl = P[x.plot] || P.p1; const right = x.options.find((o) => o.correct);
          // Tahmin şeridi: seçenekler sayı aralığıysa kart yerine bayrak sayı şeridinde sürüklenir
          const rg = x.act === 'flag' ? x.options.map((o) => ({ m: String(o.text).match(/^(\d+)–(\d+)(?: (.+))?$/), o })) : [];
          if (rg.length && rg.every((q) => q.m)) {
            const next = flat(c.interaction).slice(i + 1).reverse().find((q) => ['alan', 'sayi'].includes(q.type)); const [lo, hi] = [Number(rg.find((q) => q.o.correct).m[1]), Number(rg.find((q) => q.o.correct).m[2])];
            const top = Math.max(...rg.map((q) => Number(q.m[2]))); const stepV = Math.max(1, Math.round((hi - lo) / 4));
            steps.push({ ...base, kind: 'est', truth: next ? next.answer ?? null : null, lo, hi, unit: rg[0].m[3] || '', stepV, max: Math.ceil((top * 1.15) / stepV) * stepV, cap: pl && ['L', 'U', 'pool'].includes(pl.shape) && /m²/.test(rg[0].m[3] || '') ? pl.w * pl.h : null,
              ranges: rg.map((q) => ({ lo: Number(q.m[1]), hi: Number(q.m[2]), error: q.o.error || null })) });
            break;
          }
          // Yükseklik kazığı: tepeden inen ipin ucu taban boyunca sürüklenir; tabana dik olduğu yerde çakılır
          if (x.drag && pl && (pl.shape === 'para' || pl.shape === 'tri')) { const sh = shapeOf(pl); steps.push({ ...base, kind: 'foot', base: pl.b, apex: pl.shape === 'para' ? sh.o : sh.apex }); break; }
          // Kesim Bandı (sürükleme): L parselde doğru kesim konumsalsa öğrenci şeridi kenar boyunca 1 m adımlarla sürükler; sonuç = cevap
          if (st.cut && pl && (pl.shape === 'L' || pl.shape === 'U')) st.drag = { w: pl.w, h: pl.h, notch: shapeOf(pl).notch, unit: pl.unit, cuts: x.options.map((o) => ({ id: o.id, error: o.error || null, at: parseCut(o.text, pl) })).filter((o) => o.at) };
          steps.push(st); break;
        }
        case 'coklu_secim': steps.push({ ...base, kind: 'multi', options: x.options.map(opt) }); break;
        case 'tanilama': // Denetim Masası: iki fiş; hatalı olanı seç (doğru fişi hatalı sanmak = aynı yanılgı → içerik kodu)
          steps.push({ ...base, kind: 'choice', inspect: true, expr: x.expr, slips: x.solutions.map((s) => ({ by: s.by, value: s.value, work: s.work })),
            options: x.solutions.map((s) => ({ id: s.by === 'Sarı Kask' ? 'sari' : 'mavi', text: s.by, correct: s.by === x.wrong, error: s.by === x.wrong ? null : x.error })) });
          break;
        case 'kaydir': // Kaydırma Kızağı: tabana DİK kesip kaydır → dikdörtgen b × h; eğik kenar boyunca kesmek dikdörtgen vermez
          steps.push({ ...base, kind: 'shear', answer: x.answer, base: P[x.plot].b, apex: shapeOf(P[x.plot]).o });
          break;
        case 'ikiz': steps.push({ ...base, kind: 'twin', answer: x.answer }); break;
        case 'genelleme':
          steps.push({ ...base, id: `s${i}v`, kind: 'verdict', claim: x.claim, text: C.claims[x.claim], expect: x.verdict });
          if (x.pick) {
            const key = (v) => v.join('x'); const want = new Set(x.pick.answer.map(key));
            steps.push({ ...base, id: `s${i}p`, kind: 'multi', claim: x.claim, want: x.pick.want, label: x.pick.want === 'counter' ? 'Karşı örnekleri seç' : 'Destekleyen örnekleri seç',
              options: x.pick.from.map((v) => ({ id: `v${key(v)}`, text: v.join(' × '), value: v, correct: want.has(key(v)), error: want.has(key(v)) ? null : 'PICK' })), missErr: 'PICK' });
          }
          break;
        case 'siniflama': steps.push({ ...base, kind: 'sort', bins: x.bins, items: x.items.map((it) => ({ text: it.text, bin: it.bin, value: it.value })), rule: x.rule }); break;
        case 'yazma': steps.push({ ...base, kind: 'write', example: x.example, rubric: c.rubric || [], want: x.order.length, swap: !!x.swap, // yöntem adımlarını seçip sırala (boş kayıt yok)
          cards: [...x.order.map((text, k) => ({ id: `k${k}`, text })), { id: `k${x.order.length}`, text: x.wrong.text, error: x.wrong.error, fb: x.wrong.fb || null }] }); break;
        default: throw new Error(`bilinmeyen etkileşim ${x.type}`);
      }
    });
    return steps;
  }
  function shuffle(t, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(t.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function buildTask(t, tid, cc) {
    const c = cc || C.tasks[tid];
    const T = { id: tid, unit: c.level, help: c.help, codes: [...codesOf(c.interaction)].sort(), steps: buildSteps(c) };
    for (const st of T.steps) if (st.kind === 'choice' && !st.inspect) st.options = shuffle(t, st.options);
    for (const st of T.steps) if (st.methods) st.methods = shuffle(t, st.methods).map((m, k) => ({ ...m, id: `how-${k}` }));
    for (const st of T.steps) if (st.kind === 'sort') st.items = shuffle(t, st.items);
    for (const st of T.steps) if (st.kind === 'write') { st.cards = shuffle(t, st.cards); // ekrandaki sıra hiçbir zaman çözümün sırası değildir
      const shown = st.cards.filter((q) => !q.error).map((q) => q.id).join(); if (orders(st).some((o) => o.join() === shown)) st.cards.reverse(); }
    if (c.phase !== 'exam' && c.phase !== 'model') endings(t, T, tid);
    return T;
  }
  // Görevlerin sonu hep sayı tuşu olmasın: kurma adımından sonra doğru teslimatı yollamak ya da kamyonu tek tek yüklemek
  const BUILDS = new Set(['expr', 'tile', 'shear', 'twin']);
  function endings(t, T, tid) {
    for (const st of T.steps) if (st.kind === 'number' && st.act === 'crate' && Number(st.expect) <= 60) st.end = 'load';
    if (Number(String(tid).replace(/\D/g, '')) % 2) return;
    const at = T.steps.map((st, i) => (st.kind === 'number' && st.act === 'order' && !st.karo && !st.from && !st.rotate && T.steps.slice(0, i).some((q) => BUILDS.has(q.kind) || q.cut) ? i : -1)).filter((i) => i >= 0).at(-1);
    if (at == null) return;
    const st = T.steps[at]; const e = Number(st.expect); const step = Math.max(2, Math.round(e / 9));
    const near = shuffle(t, [e + step, e - step, e + 10, e - 10, e + 2 * step]).filter((v) => v > 0);
    const wrong = []; for (const q of [...shuffle(t, st.traps).slice(0, 2), ...near.map((v) => ({ value: String(v), error: null }))]) if (wrong.length < 3 && q.value !== st.expect && !wrong.some((w) => w.value === String(q.value))) wrong.push({ value: String(q.value), error: q.error, fb: q.fb || null });
    st.end = 'send'; st.sends = shuffle(t, [{ value: st.expect, error: null }, ...wrong]);
  }
  function buildTasks(t) {
    const tasks = {};
    for (const L of LEVELS) tasks[L.id] = L.taskIds.map((tid) => buildTask(t, tid));
    return tasks;
  }
  // Yeniden ölçüm (ve onarım) görevleri: her seviye KENDİ becerisiyle, görülmemiş ölçülerle ölçülür. KINDS sırayla görev türünü verir;
  // vakalarda beş ayrı tür korunur. Cevap ve tuzaklar kural motorunda hesaplanır. Özgün içeriktir, MEB sorusu değildir.
  const PLACES = ['fırın bahçesi', 'okul bahçesi', 'oyun parkı', 'pazar yeri', 'otopark', 'kütüphane avlusu', 'spor sahası', 'bostan'];
  const KINDS = {
    1: ['rect'], 2: ['rect'], 3: ['tags'], 4: ['tags'], 5: ['inverse'], 6: ['inverse'], 7: ['L'], 8: ['L'], 9: ['pool'], 10: ['pool'], 11: ['tags', 'inverse', 'L', 'pool', 'U'],
    12: ['karo'], 13: ['karo'], 14: ['fark'], 15: ['fark'], 16: ['para'], 17: ['para'], 18: ['tri'], 19: ['tri'], 20: ['yol'], 21: ['yol'], 22: ['karo', 'karma', 'para', 'tri', 'yoltop'],
    23: ['ikiyol', 'ikiyolU'], 24: ['ikiyol', 'ikiyolU'], 25: ['kutu', 'kutudm'], 26: ['kutuhavuz', 'kutu'], 27: ['tersL', 'stratL'], 28: ['tersL', 'stratL'],
    29: ['katla', 'artir', 'toplam', 'artir'], 30: ['ucgenkart', 'toplam'], 31: ['ikiyol', 'kutudmhavuz', 'tri', 'yarim', 'bilgi'],
  };
  const GEN_ERR = {
    rect: { 'w+h': 'E_ADD_SIDES', 'w+h+w+h': 'E_PERIMETER' }, side: { 'A-k': 'E_INVERSE', 'A*k': 'E_INVERSE', 'A+k': 'E_INVERSE' }, bilgi: { 'w+h+w+h': 'E_PERIMETER' },
    L: { 'p0w*p0h': 'E_PIECE_ONLY', 'p1w*p1h': 'E_PIECE_ONLY' }, pool: { 'w*h': 'E_HOLE_IGNORED', 'w*h+nw*nh': 'E_HOLE_ADDED' }, cikar: { 'w*h': 'E_BOUNDING_BOX', 'w*h+nw*nh': 'E_HOLE_ADDED' },
    tri: { 'b*h': 'E_NO_HALF', 'b*s0/2': 'E_SLANT_SIDE', 'b*s1/2': 'E_SLANT_SIDE' }, para: { 'b*s': 'E_SLANT_SIDE', 'b+s+b+s': 'E_PERIMETER' },
  };
  const SLANT = [[3, 5], [4, 5], [6, 10], [8, 10], [5, 13], [12, 13], [9, 15]]; // yükseklik, eğik kenar (kayma payı tam sayı)
  const ISO = [[10, 12, 13], [24, 5, 13], [12, 8, 10], [16, 6, 10], [30, 8, 17], [18, 12, 15], [14, 24, 25]]; // ikizkenar üçgen: taban, yükseklik, eş kenar
  function genTools(rnd) {
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1)); const one = (arr) => arr[ri(0, arr.length - 1)];
    const traps = (answer, ...list) => { const seen = new Set([answer]); return list.filter(([v]) => Number.isInteger(v) && v > 0 && !seen.has(v) && seen.add(v)).map(([value, error, fb]) => ({ value, error, fb })); };
    return {
      ri, one, traps,
      kur: (key, extra = {}) => ({ type: 'islem', label: 'Yöntemini kur', act: 'stamp', plot: 'p1', goal: 'area', errors: { ...GEN_ERR[key], '*': 'E_SETUP' }, ...extra }),
      alan: (label, A, tr = [], extra = {}) => ({ type: 'alan', label, act: 'order', plot: 'p1', traps: traps(A, ...tr), ...extra }),
      sayi: (label, act, expr, answer, tr = [], extra = {}) => ({ type: 'sayi', label, act, expr, answer, traps: traps(answer, ...tr), ...extra }),
      sec: (label, act, right, ...wrong) => ({ type: 'secim', label, act, role: 'gerekce', options: [{ id: 'a', text: right, correct: true }, ...wrong.map(([text, error, fb], i) => ({ id: 'bcd'[i], text, error, fb }))] }),
      cutL: (p) => ({ type: 'kesim', label: 'Kesim', act: 'cut', plot: 'p1', options: [{ id: 'a', text: `Dikey kesim (soldan ${p.w - p.nw} m)`, correct: true }, { id: 'b', text: 'Başka yerden kesim', error: 'E_BAD_CUT' }] }),
      cutU: (p) => ({ type: 'kesim', label: 'Kesim', act: 'cut', plot: 'p1', options: [{ id: 'a', text: `Yatay kesim (alttan ${p.h - p.nh} m)`, correct: true }, { id: 'b', text: 'Başka yerden kesim', error: 'E_BAD_CUT' }] }),
    };
  }
  const plotL = (g) => { const w = g.ri(8, 14), h = g.ri(6, 11), nw = g.ri(2, w - 4), nh = g.ri(2, h - 3); return { shape: 'L', w, h, nw, nh, unit: 'm' }; };
  const plotU = (g) => { const nx = g.ri(3, 5), nw = g.ri(3, 6), h = g.ri(7, 11); return { shape: 'U', w: nx * 2 + nw, h, nx, nw, nh: g.ri(2, h - 3), unit: 'm' }; };
  const plotPool = (g) => { const w = g.ri(10, 18), h = g.ri(8, 13); return { shape: 'pool', w, h, nw: g.ri(2, w - 6), nh: g.ri(2, h - 5), unit: 'm' }; };
  const plotRect = (g) => { const w = g.ri(6, 15); let h = g.ri(4, 11); if (w === h) h += 1; return { shape: 'rect', w, h, unit: 'm' }; };
  // Her tür: { plots, q (yer adından sonraki soru), steps, hints (3), sol }
  const GEN = {
    temel(g, pl) { // ön koşul: birim kareleri sıra sıra saymak
      const w = g.ri(3, 5); let h = g.ri(2, 4); if (w === h) h -= 1; const A = w * h;
      return { plots: { p1: { shape: 'rect', w, h, unit: 'm' } }, q: `${pl} küçük bir parsel: ${w} m × ${h} m. Bir adım geri gidip kareleri sayalım: sıraları ser, sonra üç soruyu sırayla yanıtla.`,
        steps: [{ type: 'doseme', label: 'Sıraları ser', act: 'lay_rows', plot: 'p1', rows: h, perRow: w }, g.sayi('Bir sırada kaç kare var?', 'count', `${w}`, w), g.sayi('Kaç sıra var?', 'count', `${h}`, h), g.alan('Toplam kare (m²)', A, [[w + h, 'E_ADD_SIDES'], [2 * (w + h), 'E_PERIMETER']])],
        hints: ['Her küçük kare 1 m²\'dir.', 'Yan yana duran kareler bir sıradır.', `${h} sıra var, her sırada ${w} kare.`], sol: `${h} sıra × ${w} kare = ${A} kare = ${A} m².` };
    },
    rect(g, pl, learn) {
      let w = g.ri(6, learn ? 10 : 14), h = g.ri(3, learn ? 7 : 11); if (w === h) h = h > 3 ? h - 1 : h + 2; const A = w * h;
      return { plots: { p1: { shape: 'rect', w, h, unit: 'm' } }, q: learn ? `${pl} ${w} m × ${h} m. Sıraları ser, işlemi parselin kenarlarıyla kur, sonra çim siparişini yaz.` : `${pl} ${w} m × ${h} m. Yöntemini işlem olarak kur, sonra çim siparişini m² olarak yaz.`,
        steps: [...(learn ? [{ type: 'doseme', label: 'Sıraları ser', act: 'lay_rows', plot: 'p1', rows: h, perRow: w, pre: 1 }] : []), g.kur('rect'), g.alan('Çim siparişi (m²)', A, [[2 * (w + h), 'E_PERIMETER'], [w + h, 'E_ADD_SIDES']])],
        hints: ['Parselin içini kaplayan 1 m²\'lik kareleri düşün.', 'Bir sıradaki kare sayısını sıra sayısıyla çarp.', `${h} sıra var, her sırada ${w} kare: ${h} × ${w}.`], sol: `${w} × ${h} = ${A} m².` };
    },
    tags(g, pl, learn, key = 'rect') {
      const p = plotRect(g); const { w, h } = p; const A = w * h; const per2 = 2 * (w + h);
      const [name, v] = g.one([['kaydırak', 3], ['fıskiye', 2], ['duvar', 3], ['ağaç', 5]].filter(([, x]) => x !== w && x !== h)); const Name = name[0].toLocaleUpperCase('tr') + name.slice(1);
      const cards = [{ text: `${w} m`, correct: true }, { text: `Eski çit ${per2} m`, error: 'E_EXTRA_DATA' }, { text: `${h} m`, correct: true }, { text: `${Name} ${v} m`, error: 'E_EXTRA_DATA' }]; const r = g.ri(0, 3);
      return { plots: { p1: p }, q: `${pl} çimle kaplanacak. Etiketler: ${w} m, ${h} m, eski çit ${per2} m, ${name} yüksekliği ${v} m. Gerekli etiketleri seç, yöntemini kur ve çim alanını yaz.`,
        steps: [{ type: 'coklu_secim', label: 'Gerekli etiketler', act: 'tag', options: [...cards.slice(r), ...cards.slice(0, r)].map((o, i) => ({ ...o, id: 'abcd'[i] })) },
          g.kur(key, { extra: [{ value: per2, name: 'eski çit', error: 'E_PERIMETER' }, { value: v, name, error: 'E_EXTRA_DATA' }] }), g.alan('Çim (m²)', A, [[per2, 'E_PERIMETER'], [A * v, 'E_EXTRA_DATA']])],
        hints: ['Alan için yalnız zemini kaplayan iki kenar gerekir.', 'Çit çevredir, yükseklik ise zemini kaplamaz.', `Kenarlar ${w} m ve ${h} m; bu ikisini çarp.`], sol: `Gerekli ölçüler ${w} m ve ${h} m: ${w} × ${h} = ${A} m². Çit ve ${name} alanı değiştirmez.` };
    },
    bilgi(g, pl, learn) { return GEN.tags(g, pl, learn, 'bilgi'); },
    inverse(g, pl) {
      const p = plotRect(g); const { w, h } = p; const A = w * h;
      return { plots: { p1: p }, q: `${pl} ${A} m² olacak; bir kenarı ${w} m. Diğer kenarı veren işlemi kur, sonra kazığı o uzunluğa sürükle.`,
        steps: [g.kur('side', { label: 'Eksik kenarı veren işlem', goal: 'side', known: 'w' }), g.sayi('Eksik kenar (m)', 'resize', `A('p1') / ${w}`, h, [[A - w, 'E_INVERSE'], [A * w, 'E_INVERSE']])],
        hints: ['Alan = bilinen kenar × eksik kenar.', 'Çarpmanın tersi bölmedir: alanı bilinen kenara böl.', `${w} × ? = ${A} sorusunu çöz.`], sol: `${A} ÷ ${w} = ${h} m; kontrol: ${w} × ${h} = ${A} m².` };
    },
    L(g, pl) {
      const p = plotL(g); const { w, h, nw, nh } = p; const A = plotArea(p);
      return { plots: { p1: p }, q: `${pl} L biçiminde: ${w} m × ${h} m'lik dikdörtgenin sağ üst köşesinden ${nw} m × ${nh} m'lik parça yol olmuş. Parseli iki dikdörtgene kes, parçaların işlemini kur ve toplam alanı yaz.`,
        steps: [g.cutL(p), g.kur('L', { pieces: true, label: 'Parçaların işlemini kur' }), g.alan('Toplam alan (m²)', A, [[w * h, 'E_BOUNDING_BOX'], [(w - nw) * h, 'E_PIECE_ONLY'], [(w - nw) * h + w * (h - nh), 'E_OVERLAP']])],
        hints: ['Parseli iki dikdörtgene ayır.', 'Kesim, eksik köşenin kenarı boyunca gider.', `Soldan ${w - nw} m ya da alttan ${h - nh} m'den kes; iki parçayı topla.`], sol: `${w - nw} × ${h} + ${nw} × ${h - nh} = ${(w - nw) * h} + ${nw * (h - nh)} = ${A} m².` };
    },
    U(g, pl) {
      const p = plotU(g); const { w, h, nx, nw, nh } = p; const A = plotArea(p); const b = h - nh;
      return { plots: { p1: p }, q: `${pl} U biçiminde: ${w} m × ${h} m'lik dikdörtgenin üst kenarında, soldan ${nx} m sonra başlayan ${nw} m genişliğinde ve ${nh} m derinliğinde bir girinti var. Parseli kes ve alanını yaz.`,
        steps: [g.cutU(p), g.sayi('Alan (m²)', 'order', `rect(${w},${b}) + rect(${nx},${nh}) + rect(${nx},${nh})`, A, [[w * h, 'E_BOUNDING_BOX'], [w * b, 'E_PIECE_ONLY']])],
        hints: ['U biçimi üç dikdörtgene ayrılabilir.', 'Girintinin dibinden yatay kesersen altta uzun, üstte iki kısa parça kalır.', `Alttan ${b} m'den kes; ${w} × ${b} ile iki tane ${nx} × ${nh} topla.`], sol: `${w} × ${b} + ${nx} × ${nh} + ${nx} × ${nh} = ${A} m².` };
    },
    pool(g, pl) {
      const p = plotPool(g); const { w, h, nw, nh } = p; const A = plotArea(p);
      return { plots: { p1: p }, q: `${pl} ${w} m × ${h} m; ortasında ${nw} m × ${nh} m havuz var. Havuzun üstüne çim olmaz. Yöntemini kur ve çim alanını yaz.`,
        steps: [g.kur('pool'), g.alan('Çim alanı (m²)', A, [[w * h, 'E_HOLE_IGNORED'], [w * h + nw * nh, 'E_HOLE_ADDED']])],
        hints: ['Havuzun üstüne çim serilmez.', 'Bütün parkın alanından havuzun alanını çıkar.', `Bütün park ${w} × ${h}, havuz ${nw} × ${nh}.`], sol: `${w} × ${h} − ${nw} × ${nh} = ${w * h} − ${nw * nh} = ${A} m².` };
    },
    karo(g, pl) {
      const [big, small] = g.one([['m', 'dm'], ['dm', 'cm'], ['cm', 'mm']]); const n = g.ri(2, 9); const thing = { m: 'zemininde', dm: 'duvar süsünde', cm: 'tabelasında' }[big];
      return { plots: {}, q: `${pl} ${thing} ${n} tane 1 ${big} × 1 ${big}'lik bölüm var. Hepsi 1 ${small} × 1 ${small} karolarla kaplanacak. Önce her bölümden birer sıra al: bu sıralarda toplam kaç karo var? Sonra çerçeveyi doldur ve karo sayısını yaz.`,
        steps: [g.sayi('Her bölümden birer sıra: kaç karo?', 'order', `${n} * 10`, n * 10), { type: 'karo', label: 'Karo sayısı', act: 'lay_tiles', big, small, perSide: 10, count: n, answer: n * 100, traps: g.traps(n * 100, [n * 10, 'E_UNIT_LENGTH'], [n * 1000, 'E_UNIT_LENGTH']) }],
        hints: [`1 ${big} = 10 ${small}; bir kenara 10 karo sığar.`, 'Bir bölümde 10 sıra, her sırada 10 karo vardır.', `Bir bölüm 100 karo; ${n} bölüm var.`], sol: `Bir bölüm 10 × 10 = 100 karo; ${n} × 100 = ${n * 100} karo. Yani 1 ${big}² = 100 ${small}².` };
    },
    fark(g, pl) {
      const [s, m, b] = g.one([['mm²', 'cm²', 'dm²'], ['cm²', 'dm²', 'm²']]); const y = g.ri(3, 9); const d = g.one([50, 100, 150, 200]); const up = g.ri(0, 1); const a = y * 100 + (up ? d : -d);
      return { plots: {}, q: `${pl} için iki levha hazırlandı: biri ${a * 100} ${s}, öteki ${y} ${b}. İkisini de ${m} birimine çevir, sonra büyük levhanın kaç ${m} fazla olduğunu yaz.`,
        steps: [{ type: 'donusum', label: `${a * 100} ${s} (${m})`, act: 'ladder', value: a * 100, from: s, to: m, answer: a, traps: g.traps(a, [a * 10, 'E_UNIT_LENGTH'], [a * 10000, 'E_UNIT_DIRECTION']) },
          { type: 'donusum', label: `${y} ${b} (${m})`, act: 'ladder', value: y, from: b, to: m, answer: y * 100, traps: g.traps(y * 100, [y * 10, 'E_UNIT_LENGTH']) },
          g.sayi(`Fark (${m})`, 'ladder', up ? `${a} - ${y * 100}` : `${y * 100} - ${a}`, d, [[Math.abs(a * 100 - y), 'E_UNIT_MIX']])],
        hints: ['Karşılaştırmak için iki alan aynı birimde olmalı.', 'Bir basamakta 100 kat vardır: büyük birime geçerken böl, küçük birime geçerken çarp.', `${a * 100} ÷ 100 ve ${y} × 100 işlemlerini yap, sonra farkı bul.`], sol: `${a * 100} ${s} = ${a} ${m}; ${y} ${b} = ${y * 100} ${m}; fark ${d} ${m}.` };
    },
    karma(g, pl) {
      const a = g.ri(2, 8); const c = g.ri(3, 19) * 500; const A = a * 10000 + c;
      return { plots: {}, q: `${pl} sahnesinin zemini ${a} m², yanındaki basamak ${c} cm². İkisi aynı boyayla boyanacak ve boya cm² ile hesaplanıyor. Önce zemini cm²'ye çevir, sonra toplam alanı yaz.`,
        steps: [{ type: 'donusum', label: 'Zemin (cm²)', act: 'ladder', value: a, from: 'm²', to: 'cm²', answer: a * 10000, traps: g.traps(a * 10000, [a * 100, 'E_UNIT_LENGTH']) }, g.sayi('Toplam (cm²)', 'ladder', `conv(${a},'m2','cm2') + ${c}`, A, [[a + c, 'E_UNIT_MIX'], [a * 100 + c, 'E_UNIT_LENGTH']])],
        hints: ['Farklı birimler doğrudan toplanmaz.', '1 m² = 100 cm × 100 cm = 10000 cm².', `${a} × 10000, sonra ${c} ekle.`], sol: `${a} m² = ${a * 10000} cm²; ${a * 10000} + ${c} = ${A} cm².` };
    },
    para(g, pl) {
      const [h, s] = g.one(SLANT.filter(([y]) => y <= 9)); const o = Math.round(Math.sqrt(s * s - h * h)); const b = g.ri(o + 2, o + 9); const p = { shape: 'para', b, h, s, unit: 'm' }; const A = b * h;
      return { plots: { p1: p }, q: `${pl} paralelkenar biçiminde; tabanı ${b} m, eğik kenarı ${s} m, yüksekliği ${h} m. Kes, kaydır, işlemi kur ve alanını yaz.`,
        steps: [{ type: 'kaydir', label: 'Kes ve kaydır', act: 'shear', plot: 'p1', answer: [b, h] }, g.kur('para'), g.alan('Alan (m²)', A, [[b * s, 'E_SLANT_SIDE'], [2 * (b + s), 'E_PERIMETER']])],
        hints: ['Eğik ucu kesip öbür uca kaydır.', 'Dikdörtgenin kenarları taban ve dik yüksekliktir.', `Eğik kenar ${s} m değil, yükseklik ${h} m kullanılır.`], sol: `${b} × ${h} = ${A} m².` };
    },
    tri(g, pl) {
      const b = 2 * g.ri(3, 9), h = g.ri(3, 10); const A = (b * h) / 2;
      return { plots: { p1: { shape: 'tri', b, h, unit: 'm' } }, q: `${pl} köşesinde üçgen çiçeklik; tabanı ${b} m, yüksekliği ${h} m. İkizini ekle, işlemi kur ve üçgenin alanını yaz.`,
        steps: [{ type: 'ikiz', label: 'İkiz üçgen', act: 'twin', plot: 'p1', answer: [b, h] }, g.kur('tri'), g.alan('Alan (m²)', A, [[b * h, 'E_NO_HALF']])],
        hints: ['Üçgenin ikizini eklersen paralelkenar olur.', 'Taban × yükseklik paralelkenarı verir; üçgen onun yarısıdır.', `${b} × ${h} çarpımının yarısını al.`], sol: `${b} × ${h} ÷ 2 = ${A} m².` };
    },
    yol(g, pl, learn, sum) {
      const [h, s] = g.one(SLANT.filter(([y]) => y <= 9)); const o = Math.round(Math.sqrt(s * s - h * h)); const b = g.ri(Math.max(6, o + 1), o + 7); let c = 2 * g.ri(4, 11); if (c === 2 * b && !g.ri(0, 2)) c += 2; const A = b * h, T = (c * h) / 2;
      const fark = (x, y) => (x === y ? 'İki parselin alanı eşittir.' : `${x > y ? 'Paralelkenar' : 'Üçgen'} ${Math.abs(x - y)} m² daha büyüktür.`);
      const kur = g.kur('tri', { plot: 'p2', act: 'stake', label: 'Üçgenin işlemini kur' });
      return { plots: { p1: { shape: 'para', b, h, s, unit: 'm' }, p2: { shape: 'tri', b: c, h, unit: 'm' } }, q: `${pl} yanındaki iki paralel yol arası ${h} m. Aralarında ${b} m tabanlı paralelkenar (eğik kenar ${s} m) ve ${c} m tabanlı üçgen parsel var. ${sum ? 'Üçgenin işlemini kur, sonra iki parselin toplam alanını yaz.' : 'Paralelkenarın alanını yaz; üçgenin işlemini kur, alanını yaz ve iki parseli karşılaştır.'}`,
        steps: sum ? [kur, g.sayi('Toplam (m²)', 'order', "A('p1') + A('p2')", A + T, [[A + 2 * T, 'E_NO_HALF'], [b * s + T, 'E_SLANT_SIDE']])]
          : [g.alan('Paralelkenar (m²)', A, [[b * s, 'E_SLANT_SIDE']]), kur, g.alan('Üçgen (m²)', T, [[2 * T, 'E_NO_HALF']], { plot: 'p2' }), g.sec('Karşılaştır', 'walk', fark(A, T), [fark(A, 2 * T), 'E_NO_HALF', 'Üçgeni yarıya bölmeden karşılaştırdın: üçgenin alanı taban × yüksekliğin yarısıdır.'], [fark(b * s, T), 'E_SLANT_SIDE', 'Paralelkenarda eğik kenarı yükseklik saydın; karşılaştırmada dik yüksekliği kullan.'])],
        hints: ['Paralel yollar arasındaki uzaklık iki parselin de yüksekliğidir.', 'Paralelkenar taban × yükseklik; üçgen bunun yarısıdır.', `Yükseklik ikisinde de ${h} m; eğik kenar ${s} m kullanılmaz.`], sol: `Paralelkenar ${b} × ${h} = ${A} m²; üçgen ${c} × ${h} ÷ 2 = ${T} m²${sum ? `; toplam ${A + T} m²` : ''}.` };
    },
    yoltop(g, pl) { return GEN.yol(g, pl, false, true); },
    ikiyol(g, pl) {
      const p = plotL(g); const { w, h, nw, nh } = p; const A = plotArea(p);
      return { plots: { p1: p }, q: `${pl} L biçiminde: ${w} m × ${h} m'lik dikdörtgenin sağ üst köşesinden ${nw} m × ${nh} m eksik. Kes ve parçaları topla. Sonra ikinci yolu işlem olarak kur ve iki sonucu karşılaştır.`,
        steps: [g.cutL(p), g.sayi('Parçala-topla (m²)', 'order', `rect(${w - nw},${h}) + rect(${nw},${h - nh})`, A, [[(w - nw) * h, 'E_PIECE_ONLY']]), g.kur('cikar', { act: 'walk', label: 'İkinci yolu kur: bütünden çıkar' }), g.sayi('Bütünden çıkar (m²)', 'order', `rect(${w},${h}) - rect(${nw},${nh})`, A, [[w * h + nw * nh, 'E_HOLE_ADDED']])],
        hints: ['Aynı parselin alanı iki yolla da aynı çıkmalı.', 'Birinci yol: kes ve topla. İkinci yol: bütünden eksik köşeyi çıkar.', `Bütün ${w} × ${h}, eksik köşe ${nw} × ${nh}.`], sol: `${(w - nw) * h} + ${nw * (h - nh)} = ${A} ve ${w * h} − ${nw * nh} = ${A}; iki yol aynı alanı verir.` };
    },
    ikiyolU(g, pl) {
      const p = plotU(g); const { w, h, nx, nw, nh } = p; const A = plotArea(p); const b = h - nh;
      return { plots: { p1: p }, q: `${pl} U biçiminde: ${w} m × ${h} m'lik dikdörtgenin üst kenarında, soldan ${nx} m sonra başlayan ${nw} m genişliğinde, ${nh} m derinliğinde bir avlu var; avlu taş kalacak. Kes ve parçaları topla. Sonra ikinci yolu işlem olarak kur ve iki sonucu karşılaştır.`,
        steps: [g.cutU(p), g.sayi('Parçala-topla (m²)', 'order', `rect(${w},${b}) + rect(${nx},${nh}) + rect(${nx},${nh})`, A, [[w * h, 'E_BOUNDING_BOX'], [w * b, 'E_PIECE_ONLY']]), g.kur('cikar', { act: 'walk', label: 'İkinci yolu kur: bütünden çıkar' }), g.sayi('Bütünden çıkar (m²)', 'order', `rect(${w},${h}) - rect(${nw},${nh})`, A, [[w * h + nw * nh, 'E_HOLE_ADDED']])],
        hints: ['Aynı parselin alanı iki yolla da aynı çıkmalı.', 'Birinci yol: üç dikdörtgene ayır. İkinci yol: bütünden avluyu çıkar.', `Bütün ${w} × ${h}, avlu ${nw} × ${nh}.`], sol: `${w * b} + ${nx * nh} + ${nx * nh} = ${A} ve ${w * h} − ${nw * nh} = ${A}.` };
    },
    kutu(g, pl, learn, hole) {
      let p, A, q; do { p = hole ? plotPool(g) : plotRect(g); A = plotArea(p); q = g.ri(4, 9); } while (A % q === 0); const { w, h, nw, nh } = p; const N = cdiv(A, q);
      return { plots: { p1: p }, q: `${pl} ${w} m × ${h} m${hole ? `; ortasındaki ${nw} m × ${nh} m havuzun üstü taş olmayacak` : ''}. Bir paket taş ${q} m² kaplıyor. Alanı ve gereken paket sayısını yaz. Son açılan paket kaç m²'yi kaplar?`,
        steps: [g.alan('Alan (m²)', A, hole ? [[w * h, 'E_HOLE_IGNORED']] : [[2 * (w + h), 'E_PERIMETER']]), g.sayi('Paket', 'crate', `cdiv(A('p1'), ${q})`, N, [[N - 1, 'E_ROUND_DOWN'], ...(hole ? [[cdiv(w * h, q), 'E_HOLE_IGNORED']] : [])]), g.sayi('Son paketin kapladığı alan (m²)', 'load', `A('p1') - (cdiv(A('p1'), ${q}) - 1) * ${q}`, A - (N - 1) * q)],
        hints: ['Önce kaplanacak alanı bul.', 'Alanı bir paketin kapladığı alana böl; kalan varsa bir paket daha gerekir.', `${A} ÷ ${q} = ${N - 1}, kalan ${A - (N - 1) * q}.`], sol: `Alan ${A} m²; ${A} ÷ ${q} = ${N - 1} kalan ${A - (N - 1) * q}; ${N} paket gerekir ve son paket ${A - (N - 1) * q} m² kaplar.` };
    },
    kutuhavuz(g, pl, learn) { return GEN.kutu(g, pl, learn, true); },
    kutudm(g, pl, learn, hole) {
      let p, A, q; do { p = hole ? plotPool(g) : plotRect(g); A = plotArea(p); q = g.one([500, 1500, 2500]); } while ((A * 100) % q === 0 || A * 100 < 2 * q); const { w, h, nw, nh } = p; const D = A * 100, N = cdiv(D, q);
      return { plots: { p1: p }, q: `${pl} ${w} m × ${h} m${hole ? `; ortasında ${nw} m × ${nh} m gölet var` : ''}. Bir çim rulosu ${q} dm² kaplıyor. Çim alanını bul, dm²'ye çevir ve gereken rulo sayısını yaz.`,
        steps: [g.alan('Çim alanı (m²)', A, hole ? [[w * h, 'E_HOLE_IGNORED']] : [[2 * (w + h), 'E_PERIMETER']]), g.sayi('Aynı alan (dm²)', 'order', "conv(A('p1'),'m2','dm2')", D, [[A * 10, 'E_UNIT_LENGTH']]), g.sayi('Rulo', 'crate', `cdiv(conv(A('p1'),'m2','dm2'), ${q})`, N, [[N - 1, 'E_ROUND_DOWN'], [cdiv(A, q), 'E_UNIT_MIX']])],
        hints: ['Alan ile rulonun birimi aynı olmalı.', '1 m² = 100 dm². Çevirdikten sonra böl.', `${D} dm² alanı ${q} dm²'lik rulolarla kapla; kalan için bir rulo daha al.`], sol: `${A} m² = ${D} dm²; ${D} ÷ ${q} = ${N - 1} ve kalan var; ${N} rulo.` };
    },
    kutudmhavuz(g, pl, learn) { return GEN.kutudm(g, pl, learn, true); },
    tersL(g, pl) {
      let p, A; do { p = plotL(g); A = plotArea(p); } while ([p.w, p.h, p.nw, A].includes(p.nh)); const { w, h, nw, nh } = p; const cut = nw * nh;
      return { plots: { p1: p }, q: `${pl} L biçiminde ve alanı ${A} m². Parseli çevreleyen dikdörtgen ${w} m × ${h} m; eksik köşenin genişliği ${nw} m. Eksik köşenin derinliği kaç metre? Önce eksik köşenin alanını, sonra derinliğini bul; en son parselin alanını kontrol et.`,
        steps: [g.sayi('Eksik köşenin alanı (m²)', 'fly', `rect(${w},${h}) - ${A}`, cut), g.sayi('Derinlik (m)', 'resize', `(rect(${w},${h}) - ${A}) // ${nw}`, nh, [[Math.floor(A / w), 'E_STRATEGY_SCOPE'], [Math.floor(A / nw), 'E_INVERSE']]), g.alan('Kontrol (m²)', A)],
        hints: ['Bütün dikdörtgen ile parsel arasındaki fark eksik köşedir.', 'Köşenin alanını genişliğine bölersen derinliği bulursun.', `${w} × ${h} − ${A}, sonra sonucu ${nw} sayısına böl.`], sol: `${w * h} − ${A} = ${cut} m²; ${cut} ÷ ${nw} = ${nh} m.` };
    },
    stratL(g, pl) {
      const p = plotL(g); const { w, h, nw, nh } = p; const A = plotArea(p);
      return { plots: { p1: p }, q: `${pl} L biçiminde: ${w} m × ${h} m'lik dikdörtgenin bir köşesinden ${nw} m × ${nh} m'lik bölüm boş kalacak. Uygun stratejiyi işlem olarak kur, alanı yaz ve stratejinin neden uyduğunu seç.`,
        steps: [g.kur('cikar', { act: 'walk', label: 'Stratejini işlem olarak kur' }), g.sayi('Alan (m²)', 'order', `rect(${w},${h}) - rect(${nw},${nh})`, A, [[(w * h) / 2, 'E_STRATEGY_SCOPE'], [w * h + nw * nh, 'E_HOLE_ADDED']]),
          g.sec('Neden uyuyor?', 'walk', 'Bütün köşeler dik; şekil bir dikdörtgenden küçük bir dikdörtgen çıkarılarak oluşur.', ['Her şekilde yarısını almak işe yarar.', 'E_STRATEGY_SCOPE', 'Yarısını almak üçgene özgüdür: iki eş üçgen bir paralelkenar yapar. Bu parsel üçgen değil.'], ['Eksik köşe de zemine katılır; bu yüzden eklenir.', 'E_HOLE_ADDED', 'Boş kalacak bölüm zemin değildir; bütünden çıkarılır, eklenmez.'])],
        hints: ['Şeklin bütün köşeleri dik: dikdörtgenlerle düşün.', 'Bütün dikdörtgenden boş köşeyi çıkar ya da iki parçaya ayır.', `Bütün ${w} × ${h}, boş köşe ${nw} × ${nh}.`], sol: `${w} × ${h} − ${nw} × ${nh} = ${A} m².` };
    },
    katla(g) {
      const w = g.ri(2, 6); let h = g.ri(3, 8); if (h === w || h === 2 * w) h += 1;
      return { plots: { p1: { shape: 'rect', w, h, unit: 'm' } }, q: `kulede kart: "Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar." ${w} m × ${h} m'lik parselin ${w} m'lik kenarını ${2 * w} m'ye uzat, yeni alanı yaz, kartı rafa koy.`,
        steps: [{ type: 'uzat', label: `${w} m'lik kenarı uzat`, act: 'resize', plot: 'p1', to: { w: 2 * w, h } }, g.sayi('Yeni alan (m²)', 'order', `rect(${2 * w},${h})`, 2 * w * h, [[w * h, 'E_ONE_EXAMPLE', 'Bu, eski parselin alanı. Kenar uzayınca yeni kareler eklendi; yeni parselin iki kenarını çarp.']]), { type: 'genelleme', label: 'Kule rafı', act: 'lamp', claim: 'G_ONE_SIDE_DOUBLE', verdict: 'her_zaman' }],
        hints: ['Uzayan kenar yanına eski parselin aynısı eklenir.', 'Öbür kenar değişmediği için sıra sayısı aynı kalır.', `Yeni parsel ${2 * w} × ${h}; eskisi ${w} × ${h}.`], sol: `${2 * w} × ${h} = ${2 * w * h}, eski alanın 2 katı. Öbür kenar aynı kaldıkça her zaman böyledir.` };
    },
    artir(g) {
      const a = g.ri(3, 6), b = a + g.ri(1, 3), x = g.ri(2, 4), y = x + g.ri(1, 3), u = g.ri(2, 5), v = g.ri(6, 9); const from = [[a, 1], [u, x], [b, 1], [v, y]]; if (g.ri(0, 1)) from.reverse();
      return { plots: {}, q: `kulede kart: "Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar." Örnekler (uzatılan kenar × sabit kenar): ${from.map((q) => q.join(' × ')).join(', ')}. Kartı çürüten karşı örnekleri seç, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Karşı örnekler ve raf', act: 'lamp', claim: 'G_ADD_ONE', verdict: 'bazen', pick: { from, answer: from.filter((q) => q[1] !== 1), want: 'counter' } },
          g.sec('Gerekçe', 'lamp', `Eklenen şerit sabit kenar kadar kare taşır; ${u} × ${x} için artış ${x} m² olur.`, [`${a} × 1 ve ${b} × 1'de tuttu; demek ki her zaman doğru.`, 'E_ONE_EXAMPLE', 'Sabit kenarı 1 olan iki örnek seçtin. Sabit kenar başka olunca artış da başka olur.'], ['Eklenen şerit alanı hep 2 katına çıkarır; kart hiçbir parselde tutmaz.', 'E_ONE_EXAMPLE', 'Sabit kenar 1 m iken kart tutuyor; ayrıca 1 m uzatmak alanı 2 katına çıkarmaz.'])],
        hints: ['Kenarı 1 m uzatınca yeni bir şerit eklenir.', 'Şeritteki kare sayısı sabit kenarın uzunluğu kadardır.', 'Sabit kenarı 1 olmayan örnekler kartı çürütür.'], sol: 'Artış, sabit kenarın uzunluğu kadardır. Kart yalnız sabit kenar 1 m iken tutar: bazen.' };
    },
    toplam(g) {
      const n = g.ri(4, 9), a = g.ri(3, 5), b = g.ri(4, 8), c = g.ri(5, 9); const from = [[a, b], [1, n], [2, c], g.ri(0, 1) ? [2, 2] : [1, n + 2]]; const bad = from.filter(([p, q]) => p * q <= p + q); const r = g.ri(0, 3); const list = [...from.slice(r), ...from.slice(0, r)];
      return { plots: {}, q: `bir arkadaşın diyor ki: "Bir dikdörtgenin alanının sayı değeri, iki kenarının toplamından her zaman büyüktür." Şu dikdörtgenleri dene: ${list.map((q) => q.join(' × ')).join(', ')}. Karşı örnekleri seç, genellemeyi değerlendir ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Karşı örnekler', act: 'lamp', claim: 'G_AREA_GT_SIDES', verdict: 'bazen', pick: { from: list, answer: list.filter((q) => bad.includes(q)), want: 'counter' } },
          g.sec('Gerekçe', 'lamp', `1 × ${n} için ${n}, ${n + 1} sayısından küçüktür; tek karşı örnek "her zaman" sözünü çürütür.`, [`${a} × ${b} için ${a * b} > ${a + b} çıktı; bir örnek genellemeyi kanıtlar.`, 'E_ONE_EXAMPLE', 'Tutan bir örnek kanıt olmaz; kartı bozan küçük ya da 1 kenarlı örnekler var.'], ['Alan her dikdörtgende kenar toplamından küçüktür; kart hiçbir örnekte tutmaz.', 'E_ONE_EXAMPLE', 'Büyük örneklerde çarpım toplamdan büyük çıktı; “hiçbirinde” denemez.'])],
        hints: ['Her örnekte iki sayıyı hem çarp hem topla.', 'Çarpım toplamdan büyük değilse o örnek kartı çürütür.', `1 × ${n}: çarpım ${n}, toplam ${n + 1}.`], sol: `Karşı örnekler: ${bad.map((q) => q.join(' × ')).join(' ve ')}. Genelleme bazen doğrudur.` };
    },
    ucgenkart(g) {
      const dik = [[g.ri(5, 9) * 2, g.ri(4, 8)], [g.ri(3, 4) * 2, g.ri(3, 9)]]; const eg = [[4, 5], [3, 5], [6, 10], [8, 10]]; const i = g.ri(0, 1); const E1 = eg[i], E2 = eg[2 + i]; const b1 = 2 * g.ri(3, 7), b2 = 2 * g.ri(4, 9);
      const from = [[dik[0][0], dik[0][1], dik[0][1]], [b1, ...E1], [dik[1][0], dik[1][1], dik[1][1]], [b2, ...E2]]; const r = g.ri(0, 3); const list = [...from.slice(r), ...from.slice(0, r)];
      return { plots: {}, q: `kart: "Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır." Örnek üçgenler (taban, yükseklik, tabanla birleşen kenar): ${list.map((q) => q.join(', ')).join(' · ')}. Kartın tuttuğu örnekleri seç, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Tutan örnekler ve raf', act: 'lamp', claim: 'G_TRI_SIDES', verdict: 'bazen', pick: { from: list, answer: list.filter((q) => q[1] === q[2]), want: 'support' } },
          g.sec('Gerekçe', 'lamp', `Dik üçgende o kenar yüksekliktir; ${b1}, ${E1[0]}, ${E1[1]} için ${(b1 * E1[0]) / 2} ≠ ${(b1 * E1[1]) / 2}.`, ['İki örnekte tuttuğu için kart her üçgende doğrudur.', 'E_ONE_EXAMPLE', 'Tutan örnekler kartı kanıtlamaz: öbür üçgenlerde kenar, yükseklikle aynı değil.'], ['Kart hiçbir üçgende tutmaz; üçgenin alanı hep taban × yüksekliktir.', 'E_NO_HALF', 'Dik üçgende kenar yükseklikle aynı olur ve kart tutar. Üstelik üçgende yarım alınır.'])],
        hints: ['Üçgenin alanı taban × yükseklik ÷ 2 ile bulunur.', 'Kenar ile yükseklik aynıysa kart tutar.', 'İkinci ve üçüncü sayısı eşit olan örnekleri seç.'], sol: 'Kart yalnız kenar aynı zamanda yükseklikse, yani üçgen dik üçgense tutar: bazen.' };
    },
    yarim(g) {
      const b = 2 * g.ri(4, 10), h = 2 * g.ri(3, 6), A = (b * h) / 4;
      return { plots: { p1: { shape: 'tri', b, h, unit: 'm' } }, q: `kulede kart: "Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner." ${b} m tabanlı, ${h} m yüksekliğindeki bayrağın yüksekliğini ${h / 2} m'ye indir; yeni alanı yaz, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'uzat', label: 'Yüksekliği yarıya indir', act: 'resize', plot: 'p1', to: { b, h: h / 2 } }, g.sayi('Yeni alan (m²)', 'order', `tri(${b},${h / 2})`, A, [[2 * A, 'E_ONE_EXAMPLE', 'Bu, eski bayrağın alanı. Yükseklik indi; yeni yükseklikle yeniden hesapla.']]), { type: 'genelleme', label: 'Kule rafı', act: 'lamp', claim: 'G_TRI_HALF_HEIGHT', verdict: 'her_zaman' },
          g.sec('Gerekçe', 'lamp', 'Taban aynı kalırken yükseklik yarıya inince çarpım da yarıya iner; her üçgende.', ['Bu örnekte tuttu; başka üçgende tutmayabilir, kart bazen doğrudur.', 'E_ONE_EXAMPLE', 'Bu yalnız bu bayrağa özgü değil: her üçgende taban aynı kalırsa alan yükseklikle birlikte değişir.'], ['Yükseklik yarıya inince taban da kısalır; alan dörtte birine iner.', 'E_ONE_EXAMPLE', 'Soruda taban aynı kalıyor; yalnız yükseklik değişiyor, bu yüzden dörtte bir olmaz.'])],
        hints: ['Taban değişmiyor, yalnız yükseklik değişiyor.', 'Alan = taban × yükseklik ÷ 2.', `Eski alan ${2 * A} m²; yeni yükseklik ${h / 2} m.`], sol: `${b} × ${h / 2} ÷ 2 = ${A} m²; eski alanın yarısı.` };
    },
  };
  // Sınavın yeniden ölçümü: 12 soru, ilk sınavla aynı beceriler, yeni bağlam ve sayılar. Hepsi yalnız soru sayfasında çözülür:
  // dünya eylemi isteyen adım türü (kesim, kaydırma, ikiz, işlem, uzatma, döşeme) burada kullanılmaz.
  const EXAM_GEN = [
    (g) => { const w = g.ri(12, 19), h = g.ri(6, 11), A = w * h, P = 2 * (w + h); return { p: { shape: 'rect', w, h, unit: 'm' }, q: `Bir ${g.one(['kreşin oyun alanı', 'spor kulübünün antrenman alanı', 'hayvan barınağının avlusu'])} ${w} m × ${h} m boyutlarında dikdörtgendir. Çevresine ${P} m tel çekilmiştir. Zeminin tamamı kauçukla kaplanacaktır. Kaç m² kauçuk gerekir? Sonra çözümünü açıklayan ifadeyi seç.`,
      s: [g.alan('Kauçuk (m²)', A, [[P, 'E_PERIMETER'], [w + h, 'E_ADD_SIDES']]), g.sec('Açıklama', null, `${w} ile ${h} çarpılır; çünkü zemine ${w} karelik ${h} sıra yan yana dizilir.`,
        [`${w} ile ${h} toplanıp iki katı alınır; çünkü zemini, kenarını saran tel belirler.`, 'E_PERIMETER', 'Bu, çevrenin hesabı: tel alanın kenarında döner. Kauçuk ise içerideki bütün zemini kaplar.'],
        [`${w} ile ${h} toplanır; çünkü bir uzun, bir kısa kenar zemini verir.`, 'E_ADD_SIDES', 'İki kenarı toplamak yalnız bir sıra ile bir sütunu sayar; öbür sıralar boş kalır.'])], sol: `${w} × ${h} = ${A} m².` }; },
    (g, k) => { const n = g.ri(2, 9); const [b, s, S2] = k % 2 ? ['dm²', 'mm²', 'mm'] : ['m²', 'cm²', 'cm']; return { q: `Bir ${k % 2 ? 'gümüş levha' : 'masa örtüsü'} ${n} ${b}'dir. ${k % 2 ? 'Kaplama' : 'Kumaş'} ${s} ile hesaplanmaktadır. ${k % 2 ? 'Levha' : 'Örtü'} kaç ${s}'dir? Sonra iki birim arasındaki ilişkinin nedenini seç.`,
      s: [{ type: 'donusum', label: `Alan (${s})`, value: n, from: b, to: s, answer: n * 10000, traps: g.traps(n * 10000, [n * 100, 'E_UNIT_LENGTH'], [n * 1000, 'E_UNIT_LENGTH']) }, g.sec('Açıklama', null, `Kenara 100 kare dizilir; içini doldurmak için bu sıradan 100 tane gerekir.`,
        [`Kenara 100 kare dizilir; eni ve boyu için bu sıradan iki tane gerekir.`, 'E_UNIT_LENGTH', 'En ile boyu toplamak yalnız bir sıra ile bir sütunu sayar. Karenin içi, sıranın alt alta yinelenmesiyle dolar.'],
        [`Kenara 100 kare dizilir; çevresini dolanmak için bu sıradan dört tane gerekir.`, 'E_PERIMETER', 'Kenarları dolanan kareler çevreyi gösterir; alan karenin içini de sayar.'])], sol: `${n} × 10000 = ${n * 10000} ${s}.` }; },
    (g) => { const a = g.ri(2, 7), c = g.ri(3, 17) * 50000, A = a * 1000000 + c; return { q: `Bir ilçenin barajı ${a} km², sulama göletleri ise ${c} m²'dir. İkisinin toplam alanı kaç m²'dir? Sonra yaptığın işlemi açıklayan ifadeyi seç.`,
      s: [g.sayi('Toplam (m²)', null, `conv(${a},'km2','m2') + ${c}`, A, [[a + c, 'E_UNIT_MIX'], [a * 1000 + c, 'E_UNIT_LENGTH']]), g.sec('Açıklama', null, `${a} km² için sayı 1000 × 1000 katına çıkar; karenin eni de boyu da çevrilir.`,
        [`${a} km² için sayı 1000 katına çıkar; km ile m arasındaki katsayı 1000'dir.`, 'E_UNIT_LENGTH', 'Tek kenarı çevirdin. 1 km² bir karedir; iki kenarı da metreye çevrilir.'],
        [`${a} km² için sayı 1000 × 1000'e bölünür; küçük birimde sayı da küçülür.`, 'E_UNIT_DIRECTION', 'Yönü ters kurdun: m² küçük birimdir, aynı alanı saymak için daha çok m² gerekir.'])], sol: `${a * 1000000} + ${c} = ${A} m².` }; },
    (g) => { const [h, s] = g.one(SLANT), b = g.ri(16, 24), A = b * h; return { p: { shape: 'para', b, h, s, unit: 'm' }, q: `Paralelkenar biçimindeki bir ${g.one(['zeytinlik', 'lavanta tarlası', 'tekne parkı'])} için tabanı ${b} m, eğik kenarı ${s} m ve tabana ait yüksekliği ${h} m ölçülmüştür. Alanı kaç m²'dir? Sonra alanın neden böyle hesaplandığını açıklayan ifadeyi seç.`,
      s: [g.alan('Alan (m²)', A, [[b * s, 'E_SLANT_SIDE'], [A / 2, 'E_NO_HALF']]), g.sec('Açıklama', null, `${b} ile ${h} çarpılır; çünkü yükseklik tabana dik uzanır, ${s} ise eğik durur.`,
        [`${b} ile ${s} çarpılır; çünkü alanı komşu iki kenar verir, ${h} içeride kalır.`, 'E_SLANT_SIDE', `${s} m eğik kenardır. Kesip kaydırınca oluşan dikdörtgenin öbür kenarı eğik kenar değil, dik yüksekliktir.`],
        [`${b} ile ${h} çarpılıp yarılanır; çünkü yan kenarlar ${s} m ile eğik durur.`, 'E_NO_HALF', 'Yarım yalnız üçgende alınır. Paralelkenar kesip kaydırınca bütün bir dikdörtgen olur.'])], sol: `${b} × ${h} = ${A} m².` }; },
    (g) => { const [b, h, s] = g.one(ISO), A = (b * h) / 2, x = 2 * g.ri(3, 8), y = g.ri(3, 9); return { p: { shape: 'tri', b, h, unit: 'm', s: [s, s] }, q: `Bir ${g.one(['yelkenlinin reklam bezi', 'çatının ön yüzü', 'gölgelik'])} üçgen biçimindedir: tabanı ${b} m, eş kenarları ${s} m, tabana ait yüksekliği ${h} m. Alanı kaç m²'dir? Sonra "Üçgenin alanı, aynı taban ve yükseklikli paralelkenarın alanının yarısıdır." kuralını başka bir örnekte deneyen cümleyi seç.`,
      s: [g.alan('Alan (m²)', A, [[b * h, 'E_NO_HALF'], [(b * s) / 2, 'E_SLANT_SIDE']]), g.sec('Değerlendirme', null, `${x} m × ${y} m: paralelkenar ${x * y} m², üçgen ${(x * y) / 2} m². Yine yarısı; bu örnekte de tuttu.`,
        [`${x} m × ${y} m: üçgen de paralelkenar kadar ${x * y} m² olur; ${(x * y) / 2} m² bunun eksiğidir.`, 'E_NO_HALF', 'İki eş üçgen birleşince bir paralelkenar olur; bu yüzden tek üçgen onun yarısıdır.'],
        [`${x} m × ${y} m: dik üçgen ${(x * y) / 2} m², eğik üçgen ${x * y} m²; yarı olma dik üçgende işler.`, 'E_STRATEGY_SCOPE', 'Eğik üçgenin ikizi de paralelkenar yapar; yarı olma her üçgende geçerlidir.'])], sol: `${b} × ${h} ÷ 2 = ${A} m².` }; },
    (g) => { const w = g.ri(11, 16), h = g.ri(6, 10), A = w * h; return { p: { shape: 'rect', w, h, unit: 'm' }, q: `Alanı ${A} m² olan dikdörtgen bir ${g.one(['seranın', 'atölyenin', 'sergi salonunun'])} bir kenarı ${w} m'dir. Öbür kenarı kaç metredir? Sonra kullandığın ilişkiyi seç.`,
      s: [g.sayi('Kenar (m)', null, `${A} // ${w}`, h, [[A - w, 'E_INVERSE'], [A / 2, 'E_INVERSE']]), g.sec('İlişki', null, `${A} ÷ ${w} işlemi yapılır; çünkü ${w} ile öbür kenarın çarpımı ${A} eder.`,
        [`${A} − ${w} işlemi yapılır; çünkü ${w} ile öbür kenar toplanınca ${A} eder.`, 'E_INVERSE', 'Alan iki kenarın toplamı değil çarpımıdır; çıkarmak kenarı vermez.'],
        [`${A} × ${w} işlemi yapılır; çünkü öbür kenar ${w} ile ${A} çarpımıdır.`, 'E_INVERSE', 'Çarparsan alandan çok büyük bir sayı çıkar. Kenar için alan bilinen kenara bölünür.'])], sol: `${A} ÷ ${w} = ${h} m.` }; },
    (g) => { const w = g.ri(12, 18), h = g.ri(8, 12), nw = g.ri(3, 7), nh = g.ri(2, 5), W = w * h, H = nw * nh, A = W - H; return { p: { shape: 'L', w, h, nw, nh, unit: 'm' }, q: `Bir ${g.one(['kütüphanenin okuma salonu', 'yüzme kulübünün giriş salonu', 'müzenin alt katı'])} L biçimindedir: ${w} m × ${h} m'lik dikdörtgenin bir köşesinden ${nw} m × ${nh} m'lik bölüm çıkarılmıştır. Zeminin alanını bul. Sonra hesabının adımlarını sırala.`,
      s: [g.sayi('Alan (m²)', null, `rect(${w},${h}) - rect(${nw},${nh})`, A, [[W, 'E_BOUNDING_BOX'], [W + H, 'E_HOLE_ADDED']]), { type: 'yazma', label: 'Yöntemini sırala', role: 'gerekce', swap: true, order: [`Bütün dikdörtgen: ${w} × ${h} = ${W}`, `Boş köşe: ${nw} × ${nh} = ${H}`, `${W} m²'nin ${H} m²'lik köşesinde zemin yok`, `${H} m² köşeyi çıkar, zemin: ${A} m²`], wrong: { text: `${H} m² köşeyi ekle, zemin: ${A} m²`, error: 'E_HOLE_ADDED', fb: 'Köşe eklenmez: o bölümde zemin yok, bütün dikdörtgenden çıkarılır.' } }], sol: `${W} − ${H} = ${A} m².` }; },
    (g) => { const w = g.ri(18, 26), h = g.ri(11, 15), nw = g.ri(4, 9), nh = g.ri(3, 6), W = w * h, H = nw * nh, A = W - H; return { p: { shape: 'pool', w, h, nw, nh, unit: 'm' }, q: `Bir ${g.one(['fuar salonunun zemini', 'spor salonunun zemini', 'tören alanı'])} ${w} m × ${h} m'dir; ortasında ${nw} m × ${nh} m'lik bir sahne vardır. Sahnenin dışında kalan yer halıyla kaplanacaktır. Kaç m² halı gerekir? Sonra sonucunu kontrol eden ifadeyi seç.`,
      s: [g.alan('Halı (m²)', A, [[W, 'E_HOLE_IGNORED'], [W + H, 'E_HOLE_ADDED']]), g.sec('Kontrol', null, `${A} + ${H} toplamı ${W} ediyor mu diye bakılır: halı ile sahne salonu doldurur.`,
        [`${A} − ${H} farkı ${W} ediyor mu diye bakılır: sahne de halının bir parçasıdır.`, 'E_HOLE_ADDED', 'Sahne halının parçası değil, yanındaki boşluktur; salon halı ile sahnenin toplamıdır.'],
        [`${A} sayısı ${W}'den küçük mü diye bakılır: küçükse ${H} m² hesaba katılmıştır.`, 'E_HOLE_IGNORED', 'Küçük olan her sayı doğru sayılmaz; sahnenin alanını da hesaba katmak gerekir.'])], sol: `${W} − ${H} = ${A} m².` }; },
    (g) => { const nx = g.ri(4, 7), nw = g.ri(4, 8), h = g.ri(9, 13), nh = g.ri(3, h - 4), w = 2 * nx + nw, W = w * h, H = nw * nh, A = W - H; return { p: { shape: 'U', w, h, nx, nw, nh, unit: 'm' }, q: `Bir ${g.one(['hastane bahçesi', 'çarşının avlusu', 'yurdun terası'])} U biçimindedir: ${w} m × ${h} m'lik dikdörtgenin üst kenarının ortasından ${nw} m genişliğinde, ${nh} m derinliğinde bir bölüm çıkarılmıştır. Alanını bul. Sonra iki öğrencinin çözüm yolu için doğru değerlendirmeyi seç: Mert: ${w} × ${h} − ${nw} × ${nh}. Elif: ${nx} × ${h} + ${nw} × ${h - nh} + ${nx} × ${h}.`,
      s: [g.sayi('Alan (m²)', null, `rect(${w},${h}) - rect(${nw},${nh})`, A, [[W, 'E_BOUNDING_BOX'], [2 * nx * h, 'E_PIECE_ONLY']]), g.sec('Değerlendirme', null, `İkisi de ${A} m² verir; aynı zemini iki ayrı yoldan baştan sona ölçmüşlerdir.`,
        [`İkisi de ${A} m² verir; sayılar bu ölçülerde denk gelmiştir, asıl yol Mert'inkidir.`, 'E_ONE_WAY', 'İki yol da zeminin her karesini bir kez sayıyor; ikisi de geçerlidir, eşitlik rastlantı değildir.'],
        [`İkisi de ${A} m² verir; Mert çıkardığı bölümü en sonda geri eklemiş olmalıdır.`, 'E_HOLE_ADDED', 'Çıkarılan bölüm zemin değildir; bir kez çıkarılır, geri eklenmez.'])], sol: `${W} − ${H} = ${A} m².` }; },
    (g) => { const pick = (bin, arr, n) => { const a = arr.slice(); const out = []; while (out.length < n) out.push({ text: a.splice(g.ri(0, a.length - 1), 1)[0], value: bin, bin, error: 'E_STRATEGY_SCOPE' }); return out; };
      return { q: 'Aşağıdaki alan problemlerini, çözümlerinde kullanılabilecek stratejiyle eşleştir. Sonra eşleştirmeni açıklayan ifadeyi seç.', s: [{ type: 'siniflama', label: 'Strateji', bins: [{ id: 'kay', label: 'Kes, kaydır, dikdörtgen yap' }, { id: 'dik', label: 'Dikdörtgenlere ayır ya da bütünden çıkar' }, { id: 'ikiz', label: 'Eşini ekle, yarısını al' }],
        items: [...pick('kay', ['Paralelkenar biçimli tente', 'Karşılıklı kenarları paralel, yana yatık duvar panosu', 'Yola eğik yerleşmiş, karşılıklı kenarları paralel park yeri'], 1), ...pick('dik', ['Ortasında dikdörtgen sahne olan dikdörtgen salon', 'U biçimli balkon', 'Bir köşesi asansöre ayrılmış dikdörtgen koridor'], 2), ...pick('ikiz', ['Üç köşeli yelken', 'Çatının üçgen ön yüzü', 'Üç yolun arasında kalan üç kenarlı çiçeklik'], 2)] },
      g.sec('Açıklama', null, 'Stratejiyi şeklin özelliği belirler: dik köşe, paralel kenar ya da üç kenar.',
        ['Stratejiyi şeklin büyüklüğü belirler: küçük, orta boy ya da çok geniş bir alan.', 'E_STRATEGY_SCOPE', 'Büyüklük yöntemi değiştirmez: küçük ve büyük paralelkenar aynı yolla ölçülür.'],
        ['Stratejiyi köşe sayısı belirler: dörtgenler aynı yolla, üçgenler başka yolla.', 'E_STRATEGY_SCOPE', 'Dört kenarlılar aynı değildir: köşesi eksik şekil parçalara ayrılır, yana yatık şekil kesilip kaydırılır.'])], sol: 'Paralelkenar: kes ve kaydır. Dik köşeli şekiller: ayır ya da çıkar. Üçgen: eşini ekle, yarısını al.' }; },
    (g, k) => { const yes = k % 2 === 1; const [a, b, B, S2] = yes ? ['dm²', 'cm²', 'dm', 'cm'] : ['cm²', 'mm²', 'cm', 'mm']; const n = g.ri(2, 9); return { q: yes ? 'Bir öğrenci şöyle diyor: "m², dm², cm², mm² sırasında her alan birimi, bir sonraki küçük birimin 100 katıdır." Bu genellemeyi değerlendir; sonra nedenini adım adım sırala.' : 'Bir öğrenci cm² ile mm² arasında şöyle bir kural yazıyor: "Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır." Bu genellemeyi değerlendir; sonra nedenini adım adım sırala.',
      s: [{ type: 'genelleme', label: 'Değerlendirme', claim: yes ? 'G_UNIT_100' : 'G_UNIT_10', verdict: yes ? 'her_zaman' : 'hicbir_zaman' }, { type: 'yazma', label: 'Nedenini sırala', role: 'gerekce', order: [`1 ${B} = 10 ${S2}: kenara 10 küçük kare dizilir`, 'Karenin içine bu sıradan 10 tane sığar', `10 × 10 = 100, yani 1 ${a} = 100 ${b}`], wrong: { text: 'Karenin öbür üç kenarına da birer sıra dizilir', error: 'E_UNIT_LENGTH', fb: 'Kenarlara dizilen sıralar çevreyi dolanır; alan karenin içini de doldurur.' } },
        g.sec('Örneğin nedeni', null, `${n} ${a} = ${n * 100} ${b}: bir ${B} karesine 10 sıra, bir sıraya 10 küçük kare girer.`,
          [`${n} ${a} = ${n * 100} ${b}: bir ${B} karesinde 10 ${S2} uzunluğundaki en ile boy birbirine toplanır.`, 'E_UNIT_LENGTH', '10 ile 10 toplanınca 20 çıkar; karenin içi 10 sıra × 10 karedir.'],
          [`${n} ${a} = ${n * 100} ${b}: bir ${B} karesinin dört yanına 10'ar küçük kare dizilir.`, 'E_UNIT_LENGTH', 'Yanlara dizilen kareler 40 eder ve ortası boş kalır; içini de saymak gerekir.'])], sol: `Alanda her basamak 10 × 10 = 100 kattır: 1 ${a} = 100 ${b}.` }; },
    (g) => { let w, h, q; do { w = g.ri(11, 18); h = g.ri(5, 9); q = g.ri(3, 7); } while ((w * h) % q === 0 || [w, h, q].includes(cdiv(w * h, q))); const A = w * h, N = cdiv(A, q), r = A - (N - 1) * q; return { p: { shape: 'rect', w, h, unit: 'm' }, q: `${w} m × ${h} m'lik bir ${g.one(['yemekhane', 'laboratuvar', 'kiler'])} zemini döşemeyle kaplanacaktır. Bir kutu döşeme ${q} m² kaplar. Kaç kutu gerekir? Sonra cevabını açıklayan ifadeyi seç.`,
      s: [g.sayi('Kutu', null, `cdiv(A('p1'), ${q})`, N, [[N - 1, 'E_ROUND_DOWN'], [2 * (w + h), 'E_PERIMETER']]), g.sec('Açıklama', null, `${A} ÷ ${q} = ${N - 1}, kalan ${r}; açıkta yer kalmasın diye ${N} kutu alınır.`,
        [`${A} ÷ ${q} = ${N - 1}, kalan ${r}; küçük kalan atılır, ${N - 1} kutu alınır, ${N} fazla olur.`, 'E_ROUND_DOWN', `Kalan ${r} m² de zemindir; açıkta kalmaması için bir kutu daha açılır.`],
        [`${A} ÷ ${q} = ${N - 1}, kalan ${r}; kalan ${r} kutu sayılır, ${N} + ${r} kutu alınır.`, 'E_UNIT_MIX', `Kalan ${r} kutu değil ${r} m²'lik yerdir; onu bir tek kutu daha kapatır.`])], sol: `${A} ÷ ${q} = ${N - 1} ve kalan var; ${N} kutu.` }; },
  ];
  // sınav sorusu (sırası) → ölçtüğü becerinin içerik seviyesi: yanlışta o seviyenin atölyesine dönülür
  // Üretilen görevin yeri → süs teması (PLACES ile aynı yerler)
  const PLACE_THEME = { 'fırın bahçesi': 'cafe', 'okul bahçesi': 'playground', 'oyun parkı': 'playground', 'pazar yeri': 'market', otopark: 'parking', 'kütüphane avlusu': 'culture', 'spor sahası': 'stadium', bostan: 'garden' };
  const EXAM_SKILL = [2, 7, 8, 9, 10, 3, 4, 5, 13, 15, 8, 14];
  const cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
  function genTask(rnd, L, k, n, basic) {
    const g = genTools(rnd); const base = C.tasks[L.taskIds[0]]; const id = `y${L.n}-${k}-${n}`;
    if (L.part === 'exam') {
      const x = EXAM_GEN[n](g, k);
      return { id, gen: true, level: L.content, phase: 'exam', title: `Yeniden ölçüm ${n + 1}`, question: x.q, plots: x.p ? { p1: x.p } : {}, context: 'okul', interaction: { type: 'adimli', steps: x.s.map((st) => ({ ...st, act: null })) }, help: base.help, hints: [], feedback: {}, solution: x.sol, source: { kind: 'generated' } };
    }
    const kinds = basic ? ['temel'] : KINDS[L.n]; if (!kinds) return null;
    const learn = L.part === 'learn'; const kind = kinds[n % kinds.length]; const place = PLACES[(k * 3 + L.n + n) % PLACES.length];
    const x = GEN[kind](g, place, learn); const tag = learn ? 'Onarım' : 'Yeni ölçüm';
    return { id, gen: true, kind, level: L.content, phase: basic ? 'model' : learn ? 'guided' : 'independent', title: `${tag} ${n + 1}: ${x.q.startsWith(place) ? cap(place) : 'Genelleme Kulesi'}`, question: `${tag}: ${x.q}`, plots: x.plots, context: 'kasaba', theme: x.q.startsWith(place) ? PLACE_THEME[place] : 'build', surface: kind === 'kutu' || kind === 'kutuhavuz' ? 'tiles' : 'grass',
      interaction: { type: 'adimli', steps: x.steps }, help: base.help, hints: learn ? x.hints : [], feedback: {}, solution: x.sol, source: { kind: 'generated' } };
  }
  // Atölye görevinin başka ölçülü eşi (aynı iş): içerikte yazılmış varyantlar sırayla gelir, hepsi bitince ilk soru döner
  const baseId = (tid) => String(tid).split('~')[0];
  function variantOf(S, tid) {
    const base = baseId(tid); const list = C.tasks[base].variants || [];
    S.vi = { ...(S.vi || {}) }; const n = ((S.vi[base] || 0) + 1) % (list.length + 1); S.vi[base] = (S.vi[base] || 0) + 1;
    if (!n) return C.tasks[base];
    const c = { ...C.tasks[base], ...list[n - 1], id: `${base}~${n}` }; delete c.variants; S.gen = { ...(S.gen || {}), [c.id]: c }; return c;
  }
  const rng = (seed0) => { let seed = seed0 >>> 0; return { rand: () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } }; };
  // Yanlış gönderimden sonra aynı iş yeni siparişle gelir: deneyerek bulunamaz. Görev temiz sayılmaz, ipucu sayacı korunur.
  function swapTask(S) {
    const L = level(S); const c = variantOf(S, task(S).id); const list = S.tasks[L.id].slice(); const fb = S.feedback; const hint = S.taskHint;
    list[S.ti] = buildTask(rng((S.seed0 || 1) * 17 + S.ti * 131 + Object.keys(S.vi).length + S.vi[baseId(c.id)]), c.id, c);
    S.tasks = { ...S.tasks, [L.id]: list }; resetTask(S); S.taskWrong = true; S.taskHint = hint; S.feedback = { ...fb, fresh: true };
  }
  function retakeTasks(S, li) { // hatadan sonra aynı seviyeye dönüşte aynı beceriyi ölçen, görülmemiş görevler
    const L = LEVELS[li]; const k = S.retake[L.id];
    let seed = ((S.seed0 || 1) * 31 + k * 7919 + li * 104729) >>> 0;
    const t = { rand: () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } };
    S.gen = S.gen || {}; const out = []; const seen = new Set();
    if (L.part === 'atelier') { // yalnız kaçırılan işler, aynı işin başka ölçüleriyle
      const miss = S.atMiss?.[L.id]; for (const i of miss?.length ? miss : L.taskIds.map((_, q) => q)) { const c = variantOf(S, L.taskIds[i]); out.push(buildTask(t, c.id, c)); }
      S.tasks[L.id] = out; return;
    }
    const basic = S.basic === li;
    const miss = L.part === 'exam' ? S.examMiss : null;
    const slots = basic ? [0, 1] : miss?.length ? miss : L.taskIds.map((_, i) => i); // sınavda yalnız kaçırılan sorular yeniden ölçülür
    for (const i of slots) {
      let c = null; for (let j = 0; j < 20 && (!c || seen.has(JSON.stringify([c.plots, c.interaction.steps]))); j++) c = genTask(t.rand, L, k, i, basic);
      if (!c) return; seen.add(JSON.stringify([c.plots, c.interaction.steps])); S.gen[c.id] = c; out.push(buildTask(t, c.id, c));
    }
    S.tasks[L.id] = out;
  }

  // ------------------------------------------------------------ motor
  const LOTS = 36; const COLS = 6; // kasaba haritası: 6 × 6 arsa, iki ana cadde ortada kesişir
  // kasaba merkezden büyür: boş arsa, var olan bir binanın yanındaysa seçilebilir (ilk bina merkezdeki 4 arsadan birine)
  const lotOpen = (S, k) => {
    if (S.town.some((b) => b.lot === k)) return false;
    if (!S.town.length) return [14, 15, 20, 21].includes(k);
    const col = k % COLS; const nb = [k - COLS, k + COLS, col > 0 ? k - 1 : -1, col < COLS - 1 ? k + 1 : -1];
    return nb.some((q) => S.town.some((b) => b.lot === q));
  };
  const level = (S) => LEVELS[S.li];
  const task = (S) => S.tasks[level(S).id][S.ti];
  const step = (S) => task(S).steps[S.si];
  const content = (S) => (S.gen && S.gen[task(S).id]) || C.tasks[task(S).id];
  const INDEPENDENT = new Set(['independent', 'exam', 'advanced']);
  const independent = (S) => INDEPENDENT.has(level(S).phase);
  const maxHint = (S) => (independent(S) ? 0 : HELPFUL[task(S).help] ?? 0);
  const emit = (S, ev) => S.events.push(ev);
  const NUDGE = new Set(['resize', 'crate']); // sürüklenen kazık / kutu yığını: ± ile değer değişir (tuş takımıyla aynı alan)

  function resetStep(S) {
    const st = S.tasks && S.tasks[LEVELS[S.li].id] && step(S);
    S.w = { value: '', sel: [], idx: 0, off: [], rows: (st && st.kind === 'tile' && st.pre) || 0, done: false }; S.lastError = null;
    if (!st) return;
    if (st.drag) { S.w.cut = { dir: 'v', at: 1 }; S.w.cuts = []; }
    if (st.rotate) S.w.rot = false;
    if (st.kind === 'expr') S.w.ex = [];
    if (st.kind === 'write') S.w.order = [];
    if (st.kind === 'est') S.w.pos = 0;
    if (st.kind === 'foot' || st.kind === 'shear') { S.w.pos = 0; S.w.cutDone = false; }
    if (st.kind === 'twin') S.w.turn = 0;
    if (st.kind === 'stretch' || st.kind === 'design') S.w.dim = st.from.slice();
    if (st.kind === 'split') S.w.pos = 1;
    S.w.commit = null; S.w.how = null;
  }
  function resetTask(S) { S.si = 0; S.taskHint = 0; S.taskWrong = false; S.made = null; S.est = null; S.stretched = null; S.designPrev = null; S.splitMade = null; S.deco = null; resetStep(S); }
  function startLevel(S, li) {
    if (S.retake && S.retake[LEVELS[li].id]) retakeTasks(S, li);
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0, errors: {} };
    if (LEVELS[li].part === 'exam') { S.examErr = {}; S.examHalf = {}; }
    const left = S.skipped?.[LEVELS[li].id]; // "Biliyorum" ile geçilmiş atölye yeniden açılınca geçilen işlerden sürer
    if (left?.length && !S.retake?.[LEVELS[li].id]) {
      const list = S.tasks[LEVELS[li].id]; const seen = list.map((q, i) => (left.includes(baseId(q.id)) ? -1 : i)).filter((i) => i >= 0);
      if (seen.length < list.length) { S.levelRun.seen = seen; S.ti = list.findIndex((q) => left.includes(baseId(q.id))); }
    }
    resetTask(S);
    S.feedback = { key: level(S).part === 'exam' && S.examMiss?.length ? 'fb.examRetake' : `intro.${level(S).part}`, tone: 'info' };
    emit(S, { type: 'level_started', payload: { levelId: level(S).id, phase: level(S).phase } });
  }
  function attempt(S, stepId, correct, errorCode, response) {
    if (!correct) { S.errors[errorCode] = (S.errors[errorCode] || 0) + 1; S.levelRun.errors[errorCode] = (S.levelRun.errors[errorCode] || 0) + 1; S.taskWrong = true; }
    emit(S, { type: 'attempt', payload: { levelId: level(S).id, taskId: `${GAME}-${task(S).id}`, stepId, correct, errorCode: correct ? null : errorCode, hintLevel: Math.min(3, S.taskHint), response: String(response).slice(0, 60) } });
  }
  function fail(S, st, code, extra = {}) {
    const T = task(S); const L = level(S);
    // tuzak dışı yanlış sayı bir kavram yanılgısına atanmaz: işlem hatası (E_CALC) sayılır, dünya yalnız gerçek hatayı gösterir
    const c = code && T.codes.includes(code) ? code : extra.generic && !code ? 'E_CALC' : pickCode(T, L, extra.pref || PREF[st.kind]);
    attempt(S, st.id, false, c, extra.response ?? '');
    if (S.w.value) S.w.value = ''; // yanlış sayı kutuda kalmaz: bir sonraki deneme temiz başlar
    // birim hatasında katsayı birim çiftine göre söylenir (1 m² = 10000 cm², 1 km² = 1000000 m²); karo adımında görevin kendi metni kalır
    const pair = !st.karo && /^E_UNIT_(LENGTH|DIRECTION)$/.test(c) ? unitPair(st, T) : null;
    if (/^E_UNIT_/.test(c)) { S.unitPairs = S.unitPairs || {}; if (pair) S.unitPairs[c] = pair; else delete S.unitPairs[c]; }
    // hata cümlesi yalnız bilineni söyler: paralelkenarı yarıya bölmek ayrı anlatılır; "yöntem doğru" yalnız işlem bu görevde doğru kurulduysa denir
    const paraOnly = Object.values(content(S).plots || {}).every((p) => p.shape === 'para') && Object.keys(content(S).plots || {}).length > 0;
    const halved = c === 'E_NO_HALF' && (paraOnly || Number(extra.response) * 2 === Number(st.expect));
    if (c === 'E_NO_HALF') S.halved = halved;
    const vk = halved ? `${c}_half` : c === 'E_CALC' && S.made?.tid === T.id ? `${c}_ok` : c;
    const own = extra.generic || pair || halved ? null : content(S).feedback?.[c];
    // sınavda her adım bir kez yanıtlanır: yanlış kaydedilir, aynı soru yeniden denenmez, sonuç sınav sonunda söylenir
    if (L.part === 'exam') { S.examErr = S.examErr || {}; S.examErr[examSlot(S, T.id)] ??= c; if (halved) { S.examHalf = S.examHalf || {}; S.examHalf[examSlot(S, T.id)] = true; } examNext(S, st); return; }
    // text / keep: seçilen yanlışı adıyla söyleyen geri bildirim; ikinci yanlışta genel anlatımla değiştirilmez
    S.feedback = extra.text ? { text: extra.text, tone: 'warn', code: c } : extra.fb ? { ...extra.fb, tone: 'warn', code: c } : own ? { text: own, tone: 'warn', code: c } : { key: `why.${pair ? `${c}_pair` : vk}`, ...(pair ? { vars: pair } : {}), tone: 'warn', code: c };
    S.w.miss = (S.w.miss || 0) + 1; // aynı adımda ikinci yanlışta anlatım değişir, ön koşula dönüş açılır
    if (S.w.miss >= 2 && !extra.text && !extra.keep) { const again = pair && c === 'E_UNIT_LENGTH'; S.feedback = { key: `again.${again ? `${c}_pair` : halved ? vk : c}`, ...(again ? { vars: pair } : {}), tone: 'warn', code: c }; }
    S.lastError = { code: c, step: st.id, response: extra.response ?? '', n: (S.lastError?.n || 0) + 1 };
    S.flash = { kind: 'warn', code: c, n: S.flash?.n + 1 || 1 };
  }
  // Adımın (yoksa görevin) birim çifti: büyük birim, küçük birim, uzunluk katsayısı k ve alan katsayısı k × k
  const UNIT_RE = /conv\(\s*[^,]+,\s*'([a-z]+)2'\s*,\s*'([a-z]+)2'\s*\)/;
  function unitPair(st, T) {
    const read = (s) => {
      if (s?.from && s?.to && /[2²]$/.test(s.from)) return [s.from, s.to];
      if (s?.big && s?.small) return [s.big, s.small];
      const m = UNIT_RE.exec([s?.expr, ...(s?.options || []).map((o) => o.expr)].filter(Boolean).join(' ; '));
      return m ? [m[1], m[2]] : null;
    };
    const found = [st, ...(T?.steps || [])].map(read).find(Boolean);
    if (!found) return null;
    const [a, b] = found.map((u) => String(u).replace(/[2²]$/, ''));
    const [big, small] = LEN_MM[a] > LEN_MM[b] ? [a, b] : [b, a];
    const k = LEN_MM[big] / LEN_MM[small];
    return k > 1 ? { big, small, k, kk: k * k } : null;
  }
  // tekrar/yeniden ölçme uyarısına eklenen hata cümlesi: birim çifti biliniyorsa onun katsayısıyla
  const whyOf = (S, code, part) => {
    const pair = S.unitPairs?.[code];
    const ok = pair && (code === 'E_UNIT_LENGTH' || (part === 'why' && code === 'E_UNIT_DIRECTION'));
    return { [part === 'why' ? 'why' : 'why2']: ok ? `${code}_pair` : code === 'E_NO_HALF' && S.halved ? `${code}_half` : code, pair: ok ? pair : null };
  };
  const examSlot = (S, tid) => { const i = level(S).taskIds.indexOf(baseId(tid)); return i >= 0 ? i : Number(tid.split('-')[2]); };
  // Tuzak dışı yanlış sayı: geri bildirim görevin neyi sorduğuna uyar (alan dili yalnız alan sorusunda)
  function missFb(st, value) {
    const v = Number(value); const kind = st.karo ? 'karo' : st.from || st.act === 'ladder' ? 'unit' : st.act === 'crate' ? 'crate' : st.act === 'resize' ? 'side' : st.act === 'count' ? 'count' : st.src === 'alan' ? 'area' : 'calc';
    return { key: `fb.${kind}${v < Number(st.expect) ? 'Small' : 'Big'}`, vars: { v } };
  }
  function ok(S, st, response, msg) {
    attempt(S, st.id, true, null, response);
    if (level(S).part === 'exam') { S.okSteps = (S.okSteps || 0) + 1; examNext(S, st); return; }
    S.feedback = msg || { key: 'fb.stepOk', tone: 'ok' };
    S.flash = { kind: 'ok', n: S.flash?.n + 1 || 1 };
    S.okSteps = (S.okSteps || 0) + 1;
    advanceStep(S);
  }
  // Sınavda doğru ve yanlış yanıt ekranda aynı görünür: kaydedilir ve sıradakine geçilir
  function examNext(S, st) {
    S.feedback = { key: 'fb.examSaved', tone: 'info' }; S.flash = null; S.lastError = null;
    if (st.kind === 'sort' && S.w.idx < st.items.length - 1) { S.w.idx += 1; return; }
    advanceStep(S);
  }
  function finishTask(S) {
    const run = S.levelRun;
    run.total += 1;
    if (!S.taskWrong) { run.correct += 1; if (S.taskHint === 0) run.independent += 1; }
    S.served += 1;
    S.solved[task(S).id] = !S.taskWrong && S.taskHint === 0 ? 'clean' : 'done';
    if (level(S).part !== 'exam') S.built.push(task(S).id); // biten parsel kasabaya bir bina olarak eklenir
    emit(S, { type: 'served', payload: null });
    if (level(S).part !== 'exam') { const pl = shownPlot(S, task(S), Object.values(content(S).plots || {})[0]); S.reveal = true; S.w.value = ''; S.deco = { kind: 0, at: {}, last: null, n: pl ? decoSpots(pl).length : 0 }; return; } // parsel açılışı: öğrenci bitirdiği yeri görür, sonra kendisi devam eder
    leaveTask(S);
  }
  function leaveTask(S) {
    const run = S.levelRun; const exam = level(S).part === 'exam';
    closeTask(S);
    // sınav bittiyse sonuç tek seferde, sınavın sonunda söylenir
    if (exam && S.events.some((e) => e.type === 'level_completed')) S.feedback = { ...S.feedback, res: { n: run.correct, total: run.total } };
  }
  function closeTask(S) {
    const run = S.levelRun; S.reveal = false;
    // öğrencinin süsleri o seviyenin binasının bahçesine taşınır (kasaba dışı maketlerin süsü taşınmaz)
    if (S.deco && content(S).context === 'kasaba') { const own = Object.values(S.deco.at); if (own.length) S.garden[level(S).id] = [...(S.garden[level(S).id] || []), ...own].slice(-6); }
    let known = false; let todo = S.ti + 1; if (S.pretest === level(S).id && !run.seen) run.seen = Array.from({ length: S.ti }, (_, i) => i); // eski sınamanın ortasında kalan kayıt
    const seen = run.seen; // seen: sırayla gidilmeyen atölyede (ön test ya da atlanan işler) bitenler
    if (seen) seen.push(S.ti);
    if (S.pretest === level(S).id) { // atölye ön testi: her tür işten biri hatasız çıkmalı
      const reps = kindReps(S.tasks[S.pretest]); const more = reps.find((i) => !seen.includes(i));
      if (S.solved[task(S).id] !== 'clean') S.pretest = null; else if (more !== undefined) todo = more; else { known = true; S.pretest = null; }
    }
    if (seen && !known && S.pretest !== level(S).id) todo = S.tasks[level(S).id].findIndex((_, i) => !seen.includes(i));
    if (!known && todo >= 0 && todo < S.tasks[level(S).id].length) { S.ti = todo; resetTask(S); S.feedback = { key: level(S).part === 'exam' ? 'fb.nextExam' : 'fb.nextTask', tone: 'ok' }; return; }
    if (level(S).part === 'atelier') { // geçilen işler haritada açık kalır
      const left = known ? S.tasks[level(S).id].filter((_, i) => !seen.includes(i)).map((q) => baseId(q.id)) : [];
      S.skipped = { ...(S.skipped || {}) }; if (left.length) S.skipped[level(S).id] = left; else delete S.skipped[level(S).id];
    }
    const lv = level(S);
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.part === 'learn') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    // Ustalık: bağımsız ve hatasız iki farklı görev. Hata varsa onarım önerisi (en sık hata → öğretici seviye), sonra farklı görevlerle yeniden ölçüm.
    const errs = Object.entries(run.errors).sort((a, b) => b[1] - a[1]);
    S.mastery[lv.id] = INDEPENDENT.has(lv.phase) ? (run.independent === run.total && run.total >= 2 ? 'mastered' : 'needs_repair') : S.mastery[lv.id] || null;
    S.repair = INDEPENDENT.has(lv.phase) && errs.length ? { code: errs[0][0], levelId: repairLevel(S, errs[0][0]) } : null;
    if (lv.part === 'exam') { // sınav: yalnız kaçırılan sorular yeniden ölçülür, onarım o sorunun becerisinin atölyesidir
      const miss = S.tasks[lv.id].filter((q) => S.solved[q.id] !== 'clean').map((q) => examSlot(S, q.id));
      S.mastery[lv.id] = miss.length ? 'needs_repair' : 'mastered';
      if (miss.length) { S.examMiss = miss; S.repair = { code: S.examErr?.[miss[0]] || errs[0]?.[0] || 'E_CALC', levelId: LEVELS[learnIndex(EXAM_SKILL[miss[0]])].id }; if (S.repair.code === 'E_NO_HALF') S.halved = !!S.examHalf?.[miss[0]]; }
      else { delete S.examMiss; S.repair = null; }
      delete S.examErr; delete S.examHalf;
    }
    if (lv.part === 'atelier') { // atölye: yıldız yalnız hatasız işte; hata varsa yalnız o işler yeni ölçülerle, onarım dolambacı olmadan
      const miss = known ? [] : S.tasks[lv.id].filter((q, i) => (!seen || seen.includes(i)) && S.solved[q.id] !== 'clean').map((q) => examSlot(S, q.id));
      S.mastery[lv.id] = miss.length ? 'needs_repair' : 'mastered'; S.atMiss = S.atMiss || {}; delete S.atMiss[lv.id];
      if (miss.length && (S.retake?.[lv.id] || 0) < 2) { // iki denemeden sonra yol açılır (kilitlenme yok)
        S.atMiss[lv.id] = miss; S.retake = S.retake || {}; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1;
        startLevel(S, S.li); S.feedback = { key: 'fb.examRetake', tone: 'info' }; return;
      }
    }
    if (S.pre != null && S.li === S.pre + 1) { // ön test: yanlışsız geçen öğretimi atlar; hata varsa ceza yok, birlikte öğrenilir
      const li = S.pre; S.pre = null;
      if (S.mastery[lv.id] === 'needs_repair') { delete S.mastery[lv.id]; delete S.completed[lv.id]; S.repair = null; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1; startLevel(S, li); S.feedback = { key: 'fb.pretestBack', tone: 'info' }; return; }
      S.completed[LEVELS[li].id] = true;
    }
    if (lv.part !== 'atelier' && S.mastery[lv.id] === 'needs_repair') {
      S.retake = S.retake || {}; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1;
      // Onarım zorunlu: sonraki seviye açılmaz. Önce hatanın öğretici seviyesi, sonra aynı seviye yeni ölçülerle.
      let ri = S.repair ? LEVELS.findIndex((l) => l.id === S.repair.levelId) : -1;
      const again = S.retake[lv.id] >= 2 && S.repair; const code = S.repair?.code; // aynı ölçüm yine tutmadı: aynı atölyeye dönmek yerine ön koşula in, başka anlat
      let tg = null; if (again && lv.part !== 'exam') { tg = preTarget(S); ri = tg.li; }
      if (ri >= 0 && ri !== S.li && !S.after) {
        S.after = { retake: S.li };
        if (tg) toPre(S, tg); else { S.retake[LEVELS[ri].id] = (S.retake[LEVELS[ri].id] || 0) + 1; startLevel(S, ri); } // onarım da yeni ölçülerle
        const { pair, ...why } = whyOf(S, code, again ? 'why2' : 'why'); S.feedback = { key: again ? 'fb.repairAgain' : 'fb.repairNow', tone: 'info', vars: { title: LEVELS[ri].title, ...pair }, ...why }; return;
      }
      startLevel(S, S.li); const key = lv.part === 'exam' ? 'fb.examRetake' : 'fb.retakeNow'; const { pair, ...why } = whyOf(S, code, 'why2'); S.feedback = again ? { key, tone: 'info', ...why, ...(pair ? { vars: pair } : {}) } : { key, tone: 'info' }; return;
    }
    if (returnAfter(S)) return;
    const nx = nextIndex(S); const next = LEVELS[nx]; const passed = next?.part === 'exam' && lv.part === 'atelier' && S.mastery[next.id] === 'mastered';
    // Kasaba hedefi: biten seviyenin binasını öğrenci kasaba haritasında boş bir arsaya kendisi yerleştirir (kalıcı)
    if (lv.part !== 'exam' && lv.part !== 'atelier' && next && !S.town.some((b) => b.levelId === lv.id)) { // atölyede çizilen parsellerin kendisi kasabaya eklenir
      S.unlocked = Math.max(S.unlocked, nx); S.placing = { levelId: lv.id, next: nx, model: 0, opened: lv.part === 'case' ? lv.section : null, ...(passed ? { end: true } : {}) };
      S.feedback = { key: 'fb.placeBuilding', tone: 'ok' }; return;
    }
    if (next && !passed) { S.unlocked = Math.max(S.unlocked, nx); startLevel(S, nx); S.feedback = S.repair ? { key: 'fb.levelUpRepair', tone: 'info', vars: { title: LEVELS.find((l) => l.id === S.repair.levelId).title } } : { key: 'fb.levelUp', tone: 'ok' }; }
    else {
      // sınavın içindeyken taşınan eski kayıt: final, yeni atölyeler oynandıktan sonra gelir
      const open = lv.part === 'exam' ? LEVELS.findIndex((l) => l.part === 'atelier' && !S.completed[l.id]) : -1;
      if (open >= 0) { S.unlocked = LEVELS.indexOf(lv); startLevel(S, open); S.feedback = { key: 'fb.newAtelier', tone: 'ok' }; return; }
      S.done = true; S.feedback = { key: 'fb.finale', tone: 'ok' };
    }
  }
  // Atölyedeki iş türleri: her türün ilk işi (adım türü + biçim + ip + çizim koşulu); ön test bunların hepsini sorar
  const kindOf = (T) => T.steps.filter((st) => st.kind !== 'number' && st.kind !== 'choice').map((st) => `${st.kind}:${st.shape || ''}:${st.line || ''}:${Object.keys(st.cons || {}).sort()}`).join('+') || 'say';
  const kindReps = (list) => list.map((T, i) => [kindOf(T), i]).filter(([k, i]) => list.findIndex((q) => kindOf(q) === k) === i).map(([, i]) => i);
  // Sıradaki seviye: sınavdan önce yapılmamış atölye kalmaz; geriye dönülmüş atölyeden sonra bitmiş seviyeler yeniden oynatılmaz
  function nextIndex(S) {
    const open = LEVELS.findIndex((l) => l.part === 'atelier' && !S.completed[l.id]); const exam = LEVELS.findIndex((l) => l.part === 'exam');
    let n = S.li + 1;
    if (level(S).part === 'atelier' && LEVELS[n] && S.completed[LEVELS[n].id]) n = open >= 0 ? open : exam;
    if (n === exam && open >= 0) n = open;
    return n;
  }
  // İşlem ve kurma hataları (E_CALC, E_SETUP) her konuda olabilir: önce bu konunun kendi öğretici seviyesine dönülür
  function repairLevel(S, code) {
    if (code === 'E_CALC' || code === 'E_SETUP') { const own = LEVELS.find((l) => l.content === level(S).content && l.part === 'learn'); if (own) return own.id; }
    return ERROR_TO_LEVEL[code];
  }
  // Her konunun ön koşulu (içerik seviyesi → daha önceki konu); ilk konunun ön koşulu birim kare saymaktır ('temel')
  const PRE = { 1: 0, 2: 1, 3: 1, 4: 1, 5: 4, 6: 4, 7: 1, 8: 7, 9: 1, 10: 9, 11: 10, 12: 10, 13: 5, 14: 8, 15: 13, 16: 10, 17: 13, 19: 1 };
  const learnIndex = (content) => LEVELS.findIndex((l) => l.content === content && l.part === 'learn');
  function preTarget(S) {
    const L = level(S); let c = PRE[L.content];
    if (L.part === 'repair') { const own = LEVELS.find((l) => l.id === ERROR_TO_LEVEL[S.lastError?.code]); c = own ? PRE[own.content] : 0; }
    return c ? { li: learnIndex(c), basic: false } : { li: 0, basic: true };
  }
  // MEB masası: oyunda soru metni yoktur; numara, cevap harfi ve tekrar seviyesi vardır. Sonuç soru bazındadır.
  const MEB = () => (typeof window !== 'undefined' && window.CA_MEB) || [];
  const mebOpen = (S) => !!S.done || LEVELS.some((l) => l.part === 'exam' && S.completed[l.id]);
  function mebResult(set, ans) {
    const rows = MEB()[set].map((q, k) => ({ k, id: q.id, given: ans[k], ok: ans[k] === q.answer, answer: q.answer, li: LEVELS.findIndex((l) => l.id === q.repair) }));
    return { rows, right: rows.filter((r) => r.ok).length, repair: [...new Set(rows.filter((r) => !r.ok).map((r) => r.li))].sort((a, b) => a - b) };
  }
  const canBack = (S) => !S.done && !S.reveal && level(S).part !== 'exam' && level(S).part !== 'atelier' && (S.w.miss || 0) >= 2 && S.basic !== S.li;
  function toPre(S, tg) { S.repair = null; if (tg.basic) S.basic = tg.li; S.retake[LEVELS[tg.li].id] = (S.retake[LEVELS[tg.li].id] || 0) + 1; startLevel(S, tg.li); }
  function goBack(S) {
    const L = level(S); const tg = preTarget(S); const learn = L.part === 'learn';
    S.after = { retake: S.li, ti: learn ? S.ti : 0, then: S.after || null }; S.pre = null;
    if (!learn) S.retake[L.id] = (S.retake[L.id] || 0) + 1; // bağımsız seviyeye dönüş yeni ölçülerle, baştan
    toPre(S, tg); S.feedback = { key: 'fb.back', tone: 'info' };
  }
  function returnAfter(S) { // onarım ya da ön koşul bitti: kalınan yere dön
    const a = S.after; if (!a || a.retake == null) return false;
    const basic = S.basic === S.li; if (basic) S.basic = null;
    S.after = a.then || null;
    if (a.retake === S.li && !basic) return false;
    const L = LEVELS[a.retake];
    if (basic && a.retake === S.li && a.ti != null) { delete S.retake[L.id]; let n = (S.seed0 || 1) >>> 0; const t = { rand: () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; } }; S.tasks[L.id] = L.taskIds.map((tid) => buildTask(t, tid)); }
    startLevel(S, a.retake); if (a.ti && a.ti < S.tasks[L.id].length) { S.ti = a.ti; resetTask(S); }
    S.feedback = { key: L.part === 'exam' ? 'fb.examRetake' : 'fb.retakeNow', tone: 'info' }; return true;
  }
  // "Biliyorum": öğretim seviyesinde iki bağımsız soruyla kendini gösteren atlar; onarım atölyesi açığı olmayana zorunlu değildir
  function canSkip(S) {
    const L = level(S); if (S.after || (S.retake && S.retake[L.id]) || S.ti !== 0 || S.si !== 0) return false;
    if (L.part === 'atelier') return S.pretest !== L.id && !S.completed[L.id];
    if (L.part === 'learn') return LEVELS[S.li + 1]?.part === 'master';
    return L.part === 'repair' && LEVELS.slice(0, S.li).every((l) => S.mastery[l.id] !== 'needs_repair');
  }
  const canFinishCase = (S) => level(S).part === 'case' && S.ti >= 2 && S.si === 0 && !S.reveal && S.levelRun.total >= 2 && S.levelRun.independent === S.levelRun.total;
  function advanceStep(S) {
    if (S.si + 1 < task(S).steps.length) { S.si += 1; resetStep(S); return; }
    finishTask(S);
  }

  // ------------------------------------------------------------ doğru eylemler (tanık, etiket, test)
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    if (S.reveal) { good.add('next-plot'); return good; }
    if (S.parade) { good.add('town-go'); return good; }
    if (S.placing) { for (let k = 0; k < LOTS; k++) if (lotOpen(S, k)) { good.add(`lot-${k}`); break; } return good; }
    const st = step(S); const w = S.w;
    switch (st.kind) {
      case 'tile': good.add('lay-row'); break;
      case 'twin': good.add(w.turn === 180 ? 'twin' : 'twin-turn'); break;
      case 'expr': {
        const P = content(S).plots; const toks = exprTokens(S, st, P); const want = exprWant(st, P[st.plot], toks);
        if (!wantsOperand(w.ex) && exprJudge(S, st, P, w.ex).ok) { good.add('check'); break; }
        const at = w.ex.findIndex((q, k) => q !== want[k]);
        if (at >= 0 || w.ex.length > want.length) good.add('tok-del'); else { const q = want[w.ex.length]; good.add(isOp(q) ? `op-${q.slice(1)}` : `tok-${q}`); }
        break;
      }
      case 'est': { const tv = Math.round((st.truth != null && st.truth >= st.lo && st.truth <= st.hi ? st.truth : (st.lo + st.hi) / 2) / st.stepV) * st.stepV; good.add(w.pos < tv ? 'pos-more' : w.pos > tv ? 'pos-less' : 'pos-go'); break; }
      case 'foot': good.add(w.pos < st.apex ? 'pos-more' : w.pos > st.apex ? 'pos-less' : 'pos-go'); break;
      case 'shear': { const tg = w.cutDone ? st.base : st.apex; good.add(w.pos < tg ? 'pos-more' : w.pos > tg ? 'pos-less' : 'pos-go'); break; }
      case 'design': case 'split': if (w.commit) {
        if (w.commit === 'how') { good.add(st.methods.find((m) => !m.error).id); break; }
        const target = String(st.kind === 'design' ? dimArea(st.shape, w.dim) : partArea(Object.values(content(S).plots)[0], st.line, w.pos));
        if (w.value === target) good.add('check'); else good.add(target.startsWith(w.value) ? `key-${target[w.value.length]}` : 'key-del');
        break;
      }
      if (st.kind === 'design') { const tg = designTarget(st, S); const k = [1, 0, 2].find((q) => w.dim[q] !== tg[q] && (() => { const [lo, hi] = bounds(st.shape, w.dim)[q]; return tg[q] >= lo && tg[q] <= hi; })()); good.add(k === undefined ? 'pos-go' : `d${k}-${w.dim[k] < tg[k] ? 'more' : 'less'}`); break; }
      { const p = Object.values(content(S).plots)[0]; const tg = Array.from({ length: st.span - 1 }, (_, i) => i + 1).find((q) => partArea(p, st.line, q) === st.area); good.add(w.pos < tg ? 'pos-more' : w.pos > tg ? 'pos-less' : 'pos-go'); break; }
      case 'stretch': { const k = [0, 1].find((q) => w.dim[q] !== st.to[q]); good.add(k == null ? 'pos-go' : `d${k}-${w.dim[k] < st.to[k] ? 'more' : 'less'}`); break; }
      case 'choice': {
        if (st.drag) {
          const [na, , nc, nd] = st.drag.notch; const c = w.cut; const txt = st.options.find((o) => o.correct).text;
          const done = st.other && S.cutMade?.tid === task(S).id ? S.cutMade.cuts[0].dir : null; // ikinci yol öbür doğrultuda
          const tg = done ? (done === 'v' ? { dir: 'h', at: nd } : { dir: 'v', at: w.cuts.some((q) => q.at === na) ? nc : na }) : parseCut(txt, { h: st.drag.h }) || (/yatay/i.test(txt) ? { dir: 'h', at: nd } : { dir: 'v', at: w.cuts.some((q) => q.at === na) ? nc : na });
          if (tg.dir === 'v' && w.cuts.some((q) => q.dir === 'v' && q.at === tg.at)) tg.at = nc; // U parselde dik yol iki kesimdir
          good.add(c.dir !== tg.dir ? 'cut-turn' : c.at < tg.at ? 'cut-more' : c.at > tg.at ? 'cut-less' : 'cut-go'); break;
        }
        good.add(`pick-${st.options.find((o) => o.correct).id}`); break;
      }
      case 'multi': {
        const want = st.options.filter((o) => o.correct).map((o) => o.id);
        const wrongSel = w.sel.find((id) => !want.includes(id));
        const miss = want.find((id) => !w.sel.includes(id));
        if (wrongSel) good.add(`tog-${wrongSel}`); else if (miss) good.add(`tog-${miss}`); else good.add('check');
        break;
      }
      case 'number': {
        if (st.rotate && !w.rot) { good.add('rotate'); break; }
        if (st.end === 'send') { good.add(`send-${st.sends.findIndex((q) => q.value === st.expect)}`); break; }
        if (st.end === 'load') { const d = Number(st.expect) - (Number(w.value) || 0); good.add(d >= 5 ? 'load-5' : d > 0 ? 'nudge-up' : d < 0 ? 'nudge-down' : 'check'); break; }
        const v = w.value; const target = st.expect;
        if (v === target) good.add('check'); else good.add(target.startsWith(v) ? `key-${target[v.length]}` : 'key-del');
        break;
      }
      case 'sort': good.add(`bin-${st.items[w.idx].bin}`); break;
      case 'verdict': good.add(`ver-${st.expect}`); break;
      case 'write': { const want = orders(st).at(w.order[0] === 'k1' ? -1 : 0); const at = w.order.findIndex((q, k) => q !== want[k]); good.add(at >= 0 ? `line-${w.order[at]}` : w.order.length < st.want ? `line-${want[w.order.length]}` : 'save-note'); break; }
      default: break;
    }
    return good;
  }

  // Bir eylemin sesi: yalnız o eylemde doğan olaylardan okunur. 'saved' = sınav yanıtı alındı (doğru/yanlış belli edilmez).
  function cue(S, id) {
    const ev = S.events || []; const done = ev.find((e) => e.type === 'level_completed');
    if (done) return S.mastery[done.payload.levelId] === 'needs_repair' ? null : 'bell'; // "Seviye tamamlandı!" yalnız hatasız bölümde
    const tries = ev.filter((e) => e.type === 'attempt');
    if (tries.some((e) => LEVELS.find((l) => l.id === e.payload.levelId)?.part === 'exam')) return 'saved';
    if (!S.done && level(S).part === 'exam') return String(id).startsWith('bin-') && S.feedback?.key === 'fb.examSaved' ? 'saved' : null;
    if (tries.some((e) => !e.payload.correct)) return 'warn';
    if (tries.length || (String(id).startsWith('bin-') && S.feedback?.key === 'fb.sortOk')) return 'ok';
    return null;
  }

  const DECISIVE = new Set(['pick', 'tog', 'key', 'check', 'bin', 'ver', 'lay', 'twin', 'line', 'send']);
  // Eski sürümün kaydı: seviye sırası değişti; kayıt seviye KİMLİĞİYLE taşınır. İlerleme, kasaba ve süsler korunur.
  // ver ≤ 10: atölye yok, sınav 33. sırada. ver 11: sınavdan önce dört atölye (12'şer iş). ver 12: sekiz karışık atölye (6'şar iş) aralara dağıtıldı.
  const lid = (n) => `${GAME}-L${String(n).padStart(2, '0')}`;
  const oldIds = (ver) => [...Array.from({ length: 32 }, (_, i) => lid(i + 1)), ...(ver === 11 ? [34, 35, 36, 37].map(lid) : []), lid(33)];
  function migrate(fresh, old) {
    if (!old || old.ver === fresh.ver) return old;
    const ver = Number(old.ver) || 0; const ids = oldIds(ver); const exam = LEVELS.findIndex((l) => l.part === 'exam'); const examId = LEVELS[exam].id;
    const oldAt = (i) => ids[Number(i)] ?? ids[0];
    const wasAtelier = (id) => ver === 11 && /-L3[4-7]$/.test(id);
    const at = (i) => (i == null ? i : oldAt(i) === examId || wasAtelier(oldAt(i)) ? exam : Math.max(0, LEVELS.findIndex((l) => l.id === oldAt(i))));
    const S = ver >= 7 && ver <= 11 ? { ...old, ver: fresh.ver } : { ...fresh };
    for (const k of ['completed', 'mastery', 'town', 'garden', 'solved', 'retake']) if (old[k] && typeof old[k] === 'object') S[k] = Array.isArray(old[k]) ? old[k].slice() : { ...old[k] };
    S.completed = S.completed || {}; S.mastery = S.mastery || {};
    delete S.atMiss; delete S.pretest;
    for (const L of LEVELS.filter((l) => l.part === 'atelier')) { // atölyelerin içi değişti: biten işlere bakılır
      delete S.completed[L.id]; delete S.mastery[L.id]; delete S.retake[L.id];
      if (L.taskIds.every((q) => S.solved?.[q])) { S.completed[L.id] = true; S.mastery[L.id] = L.taskIds.every((q) => S.solved[q] === 'clean') ? 'mastered' : 'needs_repair'; }
    }
    S.town = (S.town || []).map((b) => ({ ...b, n: LEVELS.findIndex((l) => l.id === b.levelId) }));
    S.garden = namedGarden(S.garden);
    const open = () => LEVELS.findIndex((l) => l.part === 'atelier' && !S.completed[l.id]);
    const liId = oldAt(old.li ?? 0);
    const inExam = liId === examId && !old.done && !!(old.ti > 0 || old.si > 0 || old.reveal || old.examMiss?.length || old.retake?.[examId]);
    S.unlocked = at(old.unlocked ?? 0);
    if (ver >= 7 && ver <= 11) {
      S.gen = { ...(old.gen || {}) }; S.tasks = { ...fresh.tasks }; S.pre = old.pre == null ? old.pre : at(old.pre); S.basic = old.basic == null ? old.basic : at(old.basic);
      const chain = (a) => (a && a.retake != null ? { ...a, retake: at(a.retake), then: chain(a.then) } : a); S.after = chain(old.after);
      // sınavdan önce duran her ekran (arsa seçimi, geçit töreni) açık atölyeye yönlenir
      const redirect = (q) => { const x = { ...q, next: at(q.next) }; if ((x.next === exam || x.end) && open() >= 0) { x.next = open(); delete x.end; } return x; };
      if (old.placing) S.placing = redirect(old.placing);
      if (old.parade) S.parade = redirect(old.parade);
      // üretilmiş yeniden ölçüm görevleri güncel metinle yeniden kurulur
      LEVELS.forEach((L, li) => { if (L.part !== 'atelier' && old.tasks?.[L.id]?.[0]?.id?.startsWith('y')) retakeTasks(S, li); });
    }
    let restart = !(ver >= 7 && ver <= 11); let gate = false;
    if (wasAtelier(liId) && !old.done) { // yarım kalan atölye: kalınan iş yeni atölyesinde bulunur
      const q = old.tasks?.[liId]?.[old.ti || 0]?.id || ''; const n = Number(liId.slice(-2)) - 34;
      const tid = q.startsWith('y') ? String(133 + n * 12 + Number(q.split('-')[2] || 0)) : q.split('~')[0];
      const li = LEVELS.findIndex((l) => l.part === 'atelier' && l.taskIds.includes(tid));
      S.li = li >= 0 ? li : open(); S.ti = li >= 0 ? LEVELS[li].taskIds.indexOf(tid) : 0; S.si = 0; restart = true; S.unlocked = Math.max(S.unlocked, S.li);
    } else if ((old.done || (liId === examId && !inExam && !old.placing && !old.parade)) && open() >= 0) {
      S.done = false; S.li = open(); S.ti = 0; S.si = 0; S.unlocked = exam; restart = true; gate = true;
    } else S.li = at(old.li ?? 0);
    S.unlocked = Math.min(LEVELS.length - 1, Math.max(0, S.unlocked, S.li));
    if (restart) {
      const ti = ver >= 7 ? S.ti : 0; S.reveal = false; S.deco = null; S.placing = null; S.parade = null; S.after = null; S.pre = null;
      startLevel(S, S.li); if (ti > 0 && ti < S.tasks[LEVELS[S.li].id].length) { S.ti = ti; resetTask(S); }
      S.events = []; if (LEVELS[S.li].part === 'atelier') S.feedback = { key: gate ? 'fb.newAtelier' : 'fb.movedAtelier', tone: 'ok' };
      return S;
    }
    const list = S.tasks[LEVELS[S.li].id];
    S.ti = Math.min(list.length - 1, Math.max(0, Number(S.ti) || 0)); S.si = Math.min(list[S.ti].steps.length - 1, Math.max(0, Number(S.si) || 0));
    const fb = S.feedback; resetStep(S); S.feedback = fb;
    if (S.deco && S.deco.at) { const set = content(S).context === 'kasaba' ? OLD_TOWN : OLD_DESK; S.deco = { ...S.deco, at: Object.fromEntries(Object.entries(S.deco.at).map(([k, v]) => [k, named(v, set)])) }; }
    return S;
  }
  // Bir seviyenin binasının teması: kasabada görünen parsel, seviyenin parselli son görevinindir
  function homeTheme(levelId) {
    const L = LEVELS.find((l) => l.id === levelId);
    for (const id of [...(L ? L.taskIds : [])].reverse()) if (Object.keys(C.tasks[id].plots || {}).length) return HOME_OF[themeOf(C.tasks[id])] || themeOf(C.tasks[id]);
    return 'park';
  }
  // Final sonrası: öğrenci kendi kasabasını süslemeyi sürdürür (piece = o evin temasından model adı; boşsa son süsü kaldırır)
  function decorateHome(S, lot, piece) {
    const b = S.town.find((q) => q.lot === lot); if (!b || !S.done) return false;
    const list = (S.garden[b.levelId] || []).slice();
    if (!piece) { if (!list.length) return false; list.pop(); } else if (list.length >= 6 || !THEMES[homeTheme(b.levelId)].includes(piece)) return false; else list.push(piece);
    S.garden[b.levelId] = list; return true;
  }
  const RULES = {
    resized, partArea, BOARD, BOARD_X0, bounds, corners, designCheck, designTarget, dimArea, MEB, mebOpen, mebResult, migrate, cue, decorateHome, preTarget, THEMES, THEME_SURFACE, PLACE_THEME, themeOf, surfaceOf, homeTheme,
    LEVELS, ERROR_TO_LEVEL, CONTENT: C, LEN_MM, AREA_UNITS, rect, para, tri, per, cdiv, conv, plotArea, shapeOf, parseCut, cutValid, cutsDone, cutPieces, decoSpots, shownPlot, evalExpr, exprTokens, exprJudge, exprText, wantsOperand, OP_TR,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, solved: {}, mastery: {}, retake: {}, notes: {}, built: [], done: false, events: [], hintsUsed: 0, repair: null, flash: null, okSteps: 0, seed0: seed, gen: {}, after: null, town: [], garden: {}, deco: null, placing: null, parade: null, pre: null, basic: null, ver: 12, drawn: [], vi: {}, reveal: false, made: null, est: null, stretched: null };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.reveal && !S.done) { // açılış: parseli süslemek isteğe bağlı (idle), devam her an açık
        acts.push({ id: 'next-plot', type: 'next' }, { id: 'listen', type: 'listen', idle: true });
        if (S.deco && S.deco.n) { for (let k = 0; k < DECO; k++) if (k !== S.deco.kind) acts.push({ id: `deco-${k}`, type: 'deco', idle: true }); for (let k = 0; k < S.deco.n; k++) acts.push({ id: `spot-${k}`, type: 'spot', idle: true }); }
        return acts;
      }
      if (S.parade && !S.done) return [{ id: 'town-go', type: 'next' }, { id: 'listen', type: 'listen', idle: true }];
      if (S.placing && !S.done) { for (let k = 0; k < 3; k++) if (k !== S.placing.model) acts.push({ id: `bld-${k}`, type: 'bld' }); for (let k = 0; k < LOTS; k++) if (lotOpen(S, k)) acts.push({ id: `lot-${k}`, type: 'lot' }); acts.push({ id: 'listen', type: 'listen', idle: true }); return acts; }
      if (!S.done) {
        const st = step(S); const w = S.w;
        const keypad = () => { for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'key' }); acts.push({ id: 'key-del', type: 'key' }); };
        switch (st.kind) {
          case 'tile': acts.push({ id: 'lay-row', type: 'lay' }); break;
          case 'twin': acts.push({ id: 'twin-turn', type: 'turn' }, { id: 'twin', type: 'twin' }); break;
          case 'expr': {
            const need = wantsOperand(w.ex);
            if (need && w.ex.length < 15) for (const q of exprTokens(S, st, content(S).plots)) acts.push({ id: `tok-${q.id}`, type: 'tok' });
            if (!need && w.ex.length < 15) for (const o of st.goal === 'side' ? ['x', 'p', 'm', 'd'] : ['x', 'p', 'm', 'h']) acts.push({ id: `op-${o}`, type: 'op' });
            if (w.ex.length) acts.push({ id: 'tok-del', type: 'tok' });
            if (!need && w.ex.length > 1) acts.push({ id: 'check', type: 'check' });
            break;
          }
          case 'est': case 'foot': case 'shear': for (const q of ['pos-less', 'pos-more', 'pos-go']) acts.push({ id: q, type: 'pos' }); break;
          case 'design': case 'split':
            if (w.commit === 'how') { for (const m of st.methods) acts.push({ id: m.id, type: 'how' }); acts.push({ id: 'redraw', type: 'redraw' }); break; }
            if (w.commit) { keypad(); acts.push({ id: 'check', type: 'check' }, { id: 'redraw', type: 'redraw' }); break; }
            if (st.kind === 'split') { for (const q of ['pos-less', 'pos-more', 'pos-go']) acts.push({ id: q, type: 'pos' }); break; }
            for (const q of (st.shape === 'rect' ? [0, 1] : [0, 1, 2])) if (q === 2 || st.cons.lock !== dimKeys(st.shape)[q]) acts.push({ id: `d${q}-less`, type: 'pos' }, { id: `d${q}-more`, type: 'pos' });
            acts.push({ id: 'pos-go', type: 'pos' }); break;
          case 'stretch': for (const q of [0, 1]) if (st.from[q] !== st.to[q]) acts.push({ id: `d${q}-less`, type: 'pos' }, { id: `d${q}-more`, type: 'pos' }); acts.push({ id: 'pos-go', type: 'pos' }); break;
          case 'choice':
            if (st.drag) { for (const id of ['cut-less', 'cut-more', 'cut-turn', 'cut-go']) acts.push({ id, type: 'cut' }); break; }
            for (const o of st.options) if (!w.off.includes(o.id)) acts.push({ id: `pick-${o.id}`, type: 'pick' }); break;
          case 'multi': for (const o of st.options) acts.push({ id: `tog-${o.id}`, type: 'tog' }); acts.push({ id: 'check', type: 'check' }); break;
          case 'number': if (st.rotate && !w.rot) { acts.push({ id: 'rotate', type: 'rotate' }); break; }
            if (st.end === 'send') { st.sends.forEach((q, k) => { if (!w.off.includes(k)) acts.push({ id: `send-${k}`, type: 'send' }); }); break; }
            if (st.end === 'load') { for (const id of ['load-5', 'nudge-up', 'nudge-down']) acts.push({ id, type: 'nudge' }); acts.push({ id: 'check', type: 'check' }); break; }
            keypad(); if (NUDGE.has(st.act)) { acts.push({ id: 'nudge-up', type: 'nudge' }); acts.push({ id: 'nudge-down', type: 'nudge' }); } acts.push({ id: 'check', type: 'check' }); break;
          case 'sort': for (const b of st.bins) acts.push({ id: `bin-${b.id}`, type: 'bin' }); break;
          case 'verdict': for (const v of ['her_zaman', 'bazen', 'hicbir_zaman']) if (!w.off.includes(v)) acts.push({ id: `ver-${v}`, type: 'ver' }); break;
          case 'write': for (const q of st.cards) acts.push({ id: `line-${q.id}`, type: 'line' }); if (w.order.length === st.want) acts.push({ id: 'save-note', type: 'note' }); break;
          default: break;
        }
        if (S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
        if (canSkip(S)) acts.push({ id: 'skip', type: 'skip' });
        if (canFinishCase(S)) acts.push({ id: 'finish-case', type: 'skip' });
        if (canBack(S)) acts.push({ id: 'back', type: 'back' });
        if (S.repair && S.repair.levelId && LEVELS.findIndex((l) => l.id === S.repair.levelId) <= S.unlocked && S.repair.levelId !== level(S).id) acts.push({ id: 'repair', type: 'repair' });
      }
      acts.push({ id: 'listen', idle: true });
      return acts;
    },
    apply(S, a) {
      S.events = [];
      const id = a.id;
      if (id === 'listen') { S.feedback = { key: 'fb.listen', tone: 'info' }; return; }
      if (S.done) return;
      if (S.reveal) {
        if (id === 'next-plot') { leaveTask(S); return; }
        const D = S.deco; if (!D) return;
        if (/^deco-[0-4]$/.test(id)) { D.kind = Number(id.slice(5)); S.feedback = { key: 'fb.decoKind', tone: 'info' }; return; }
        const k = /^spot-\d$/.test(id) ? Number(id.slice(5)) : -1; if (k < 0 || k >= D.n) return;
        const piece = THEMES[themeOf(content(S))][D.kind];
        if (D.at[k] === piece) { delete D.at[k]; D.last = null; S.feedback = { key: 'fb.decoOff', tone: 'info' }; return; } // aynı süse ikinci dokunuş kaldırır
        D.at[k] = piece; D.last = k; S.feedback = { key: Object.keys(D.at).length === D.n ? 'fb.decoFull' : 'fb.decoOn', tone: 'info' }; return;
      }
      if (S.parade) { if (id === 'town-go') { const { next: nx, end } = S.parade; S.parade = null; if (end) { S.done = true; S.feedback = { key: 'fb.finale', tone: 'ok' }; } else startLevel(S, nx); } return; }
      if (S.placing) {
        if (/^bld-[0-2]$/.test(id)) { S.placing.model = Number(id.slice(4)); S.feedback = { key: 'fb.bld', tone: 'info' }; return; }
        if (!id.startsWith('lot-')) return;
        const k = Number(id.slice(4)); if (!(k >= 0 && k < LOTS) || !lotOpen(S, k)) return;
        const P2 = S.placing; S.town.push({ lot: k, levelId: P2.levelId, n: LEVELS.findIndex((l) => l.id === P2.levelId), m: P2.model });
        S.placing = null; S.parade = { next: P2.next, lot: k, opened: P2.opened, levelId: P2.levelId, ...(P2.end ? { end: true } : {}) }; emit(S, { type: 'building_placed', payload: { levelId: P2.levelId, lot: k } });
        S.feedback = P2.opened ? { key: `fb.open${P2.opened}`, tone: 'ok' } : { key: `fb.moment${S.town.length % 6}`, tone: 'ok', vars: { n: S.town.length } }; return;
      }
      const st = step(S); const w = S.w; const T = task(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: `${GAME}-${T.id}`, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { text: content(S).hints[Math.min(S.taskHint, 3) - 1], tone: 'hint' };
        return;
      }
      if (id === 'skip' && level(S).part === 'atelier') { if (!canSkip(S)) return; S.pretest = level(S).id; S.levelRun.seen = []; S.feedback = { key: 'fb.atPretest', tone: 'info' }; return; }
      if (id === 'skip') { if (!canSkip(S)) return; const test = level(S).part === 'learn'; if (test) S.pre = S.li; S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = { key: test ? 'fb.pretest' : 'fb.skip', tone: 'info' }; return; }
      if (id === 'finish-case') { if (!canFinishCase(S)) return; S.ti = S.tasks[level(S).id].length - 1; leaveTask(S); return; }
      if (id === 'back') { if (canBack(S)) goBack(S); return; }
      if (id === 'repair') { const li = LEVELS.findIndex((l) => l.id === S.repair.levelId); S.repair = null; S.pre = null; startLevel(S, li); return; }
      if (id.startsWith('key-')) { w.value = id === 'key-del' ? w.value.slice(0, -1) : (w.value + id.slice(4)).replace(/^0+(?=\d)/, '').slice(0, 9); S.lastError = null; return; }
      if (id === 'nudge-up' || id === 'nudge-down' || id === 'load-5') { const v = Math.max(0, Math.min(999, (Number(w.value) || 0) + (id === 'load-5' ? 5 : id === 'nudge-up' ? 1 : -1))); w.value = v ? String(v) : ''; S.lastError = null; return; }
      switch (st.kind) {
        case 'tile': {
          if (id !== 'lay-row') return;
          w.rows += 1;
          if (w.rows >= st.rows) {
            if (st.karo) { S.feedback = { key: 'fb.karoFull', tone: 'ok', vars: { k: st.rows, big: st.big, small: st.small } }; attempt(S, st.id, true, null, `rows:${w.rows}`); advanceStep(S); return; }
            return ok(S, st, `rows:${w.rows}`, { key: st.count ? 'fb.tileDoneModel' : 'fb.tileDone', tone: 'ok', vars: { r: st.rows, c: st.perRow, a: st.expect } });
          }
          S.feedback = { key: st.karo ? 'fb.karoRow' : st.count ? 'fb.tileRow' : 'fb.tileRowPlain', tone: 'info', vars: { r: w.rows, n: st.rows, c: st.perRow, a: w.rows * st.perRow } };
          return;
        }
        case 'twin': if (id === 'twin-turn') { w.turn = (w.turn + 90) % 360; S.feedback = { key: 'fb.twinTurn', tone: 'info' }; return; }
          if (id === 'twin' && w.turn !== 180) { S.feedback = { key: 'fb.twinNoFit', tone: 'info' }; return; }
          if (id === 'twin') return ok(S, st, 'twin', { key: 'fb.twinOk', tone: 'ok', vars: { b: st.answer[0], h: st.answer[1] } }); return;
        case 'expr': {
          const P = content(S).plots;
          if (id === 'tok-del') { w.ex = w.ex.slice(0, -1); S.lastError = null; return; }
          if (id.startsWith('tok-')) { if (wantsOperand(w.ex)) w.ex = [...w.ex, id.slice(4)]; S.lastError = null; return; }
          if (id.startsWith('op-')) { if (!wantsOperand(w.ex)) w.ex = [...w.ex, `:${id.slice(3)}`]; S.lastError = null; return; }
          if (id !== 'check' || wantsOperand(w.ex)) return;
          const j = exprJudge(S, st, P, w.ex); const text = exprText(w.ex, exprTokens(S, st, P));
          if (j.ok) { S.made = { tid: T.id, text, goal: st.goal }; return ok(S, st, text, { key: 'fb.exprOk', tone: 'ok', vars: { x: text } }); }
          return fail(S, st, j.code, { response: text });
        }
        case 'est': {
          if (id === 'pos-less' || id === 'pos-more') { w.pos = Math.max(0, Math.min(st.max, w.pos + (id === 'pos-more' ? st.stepV : -st.stepV))); S.lastError = null; return; }
          if (id !== 'pos-go') return;
          if (!w.pos) { S.feedback = { key: 'fb.estEmpty', tone: 'info' }; return; }
          const v = w.pos; const near = st.truth != null && Math.abs(v - st.truth) <= st.truth * 0.2;
          if ((v >= st.lo && v <= st.hi) || (near && !(st.cap && v >= st.cap))) { S.est = { tid: T.id, v, unit: st.unit }; return ok(S, st, String(v), { key: 'fb.estOk', tone: 'ok', vars: { v, u: st.unit } }); }
          const rg = st.ranges.find((q) => q.error && v >= q.lo && v <= q.hi);
          return fail(S, st, rg ? rg.error : 'E_ESTIMATE', { response: String(v) });
        }
        case 'foot': case 'shear': {
          const max = w.cutDone ? st.base : st.kind === 'foot' ? Math.max(st.base, st.apex) : st.base;
          if (id === 'pos-less' || id === 'pos-more') {
            w.pos = Math.max(0, Math.min(max, w.pos + (id === 'pos-more' ? 1 : -1))); S.lastError = null;
            if (w.cutDone && w.pos === st.base) return ok(S, st, 'kaydir', { key: 'fb.shearOk', tone: 'ok', vars: { b: st.answer[0], h: st.answer[1] } });
            return;
          }
          if (id !== 'pos-go') return;
          if (w.cutDone) { S.feedback = { key: 'fb.shearSlide', tone: 'info' }; return; }
          if (w.pos !== st.apex) return fail(S, st, 'E_SLANT_SIDE', { response: `ayak:${w.pos}` });
          if (st.kind === 'foot') return ok(S, st, `ayak:${w.pos}`, { key: 'fb.footOk', tone: 'ok' });
          w.cutDone = true; w.pos = 0; S.feedback = { key: 'fb.shearCut', tone: 'ok' }; return;
        }
        case 'design': case 'split': {
          const plot = Object.values(content(S).plots)[0];
          if (!w.commit) {
            if (st.kind === 'design') {
              const m = id.match(/^d([012])-(less|more)$/);
              if (m) { const k = Number(m[1]); const [lo, hi] = bounds(st.shape, w.dim)[k]; const d = w.dim.slice(); d[k] = Math.max(lo, Math.min(hi, d[k] + (m[2] === 'more' ? 1 : -1))); w.dim = d; S.lastError = null; return; }
            } else if (id === 'pos-less' || id === 'pos-more') { w.pos = Math.max(1, Math.min(st.span - 1, w.pos + (id === 'pos-more' ? 1 : -1))); S.lastError = null; return; }
            if (id !== 'pos-go') return;
            w.commit = st.methods ? 'how' : 'sum'; w.value = ''; S.lastError = null; S.feedback = { key: st.methods ? `fb.how_${st.kind}` : 'fb.howSum', tone: 'info' }; return;
          }
          if (id === 'redraw') { w.commit = null; w.how = null; w.value = ''; S.feedback = { key: 'fb.redraw', tone: 'info' }; return; }
          if (w.commit === 'how') { const m = st.methods.find((q) => q.id === id); if (!m) return; w.how = m.id; w.commit = 'sum'; S.feedback = { key: `fb.sum_${st.kind}`, tone: 'info' }; return; }
          if (id !== 'check') return;
          if (w.value === '') { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
          const method = st.methods && st.methods.find((q) => q.id === w.how); const said = Number(w.value);
          const own = st.kind === 'design' ? dimArea(st.shape, w.dim) : partArea(plot, st.line, w.pos);
          const [a, b] = st.kind === 'design' ? w.dim : [w.pos, 0];
          const resp = st.kind === 'design' ? `${w.dim.join('x')}:${w.how}:${said}` : `${st.line}${w.pos}:${w.how}:${said}`;
          const miss = (code, key, vars) => { fail(S, st, code, { response: resp, keep: true, fb: { key, vars } }); swapTask(S); };
          if (method?.error) return miss(method.error, `fb.method_${method.key.slice(2)}`, {});
          if (said !== own) return miss('E_CALC', st.kind === 'design' ? 'fb.ownArea' : 'fb.ownPart', { got: own, said });
          if (st.kind === 'split') {
            if (own !== st.area) return miss('E_CALC', 'fb.splitArea', { got: own, want: st.area });
            S.splitMade = { tid: T.id, line: st.line, at: w.pos }; return ok(S, st, resp, { key: 'fb.splitOk', tone: 'ok', vars: { got: own, rest: st.total - own } });
          }
          const r = designCheck(st, S, w.dim);
          if (r && !r.cons) {
            const code = st.shape === 'rect' && 2 * (a + b) === st.area ? 'E_PERIMETER' : st.shape === 'rect' && a + b === st.area ? 'E_ADD_SIDES' : st.shape !== 'rect' && dimArea(st.shape === 'tri' ? 'para' : 'tri', w.dim) === st.area ? 'E_NO_HALF' : 'E_CALC';
            return miss(code, 'fb.designArea', { got: own, want: st.area });
          }
          if (r) { w.commit = null; w.how = null; w.value = ''; S.feedback = { key: `fb.cons.${r.cons}`, vars: { a, b, n: r.v, got: st.area }, tone: 'info' }; return; }
          S.stretched = { tid: T.id, dim: w.dim.slice() }; S.designPrev = { tid: T.id, dim: w.dim.slice() };
          S.drawn = [...(S.drawn || []).filter((q) => !(q.tid === baseId(T.id) && q.step === st.id)), { tid: baseId(T.id), step: st.id, shape: st.shape, dim: w.dim.slice(), theme: themeOf(content(S)), surface: surfaceOf(content(S)) }];
          return ok(S, st, resp, { key: st.shape === 'rect' ? 'fb.designOk' : `fb.designOk_${st.shape}`, tone: 'ok', vars: { a, b, got: st.area } });
        }
        case 'stretch': {
          const m = id.match(/^d([01])-(less|more)$/);
          if (m) { const k = Number(m[1]); w.dim[k] = Math.max(1, Math.min(Math.max(st.from[k], st.to[k]) + 3, w.dim[k] + (m[2] === 'more' ? 1 : -1))); return; }
          if (id !== 'pos-go') return;
          if (w.dim[0] !== st.to[0] || w.dim[1] !== st.to[1]) { S.feedback = { key: 'fb.stretchNo', tone: 'info' }; return; }
          S.stretched = { tid: T.id, dim: w.dim.slice() }; return ok(S, st, w.dim.join('x'), { key: 'fb.stretchOk', tone: 'ok' });
        }
        case 'choice': {
          if (st.drag) {
            const d = st.drag; const c = w.cut; const max = (c.dir === 'v' ? d.w : d.h) - 1;
            if (id === 'cut-less' || id === 'cut-more') { c.at = Math.max(1, Math.min(max, c.at + (id === 'cut-more' ? 1 : -1))); S.lastError = null; return; }
            if (id === 'cut-turn') { c.dir = c.dir === 'v' ? 'h' : 'v'; c.at = Math.max(1, Math.min((c.dir === 'v' ? d.w : d.h) - 1, c.at)); S.lastError = null; return; }
            if (id !== 'cut-go') return;
            const resp = `${c.dir}${c.at}`;
            if (st.other && S.cutMade?.tid === T.id && S.cutMade.cuts.some((q) => q.dir === c.dir)) { S.feedback = { key: 'fb.cutSame', tone: 'info' }; return; }
            if (cutValid(d, c)) {
              if (!w.cuts.some((q) => q.dir === c.dir && q.at === c.at)) w.cuts.push({ dir: c.dir, at: c.at });
              if (!cutsDone(d, w.cuts)) { S.lastError = null; S.feedback = { key: 'fb.cutMoreNeeded', tone: 'info' }; return; }
              S.cutMade = { tid: task(S).id, cuts: w.cuts.slice() }; return ok(S, st, resp, { key: 'fb.cutOk', tone: 'ok' });
            }
            const same = d.cuts.find((o) => o.at.dir === c.dir && o.at.at === c.at);
            return fail(S, st, (same && same.error) || 'E_BAD_CUT', { response: resp });
          }
          const o = st.options.find((x) => `pick-${x.id}` === id); if (!o) return;
          if (o.correct) return ok(S, st, o.id);
          w.off.push(o.id);
          return fail(S, st, o.error, { response: o.id, text: o.fb });
        }
        case 'multi': {
          if (id.startsWith('tog-')) { const oid = id.slice(4); w.sel = w.sel.includes(oid) ? w.sel.filter((x) => x !== oid) : [...w.sel, oid]; S.lastError = null; return; }
          if (id !== 'check') return;
          if (!w.sel.length) { S.feedback = { key: 'fb.emptySel', tone: 'info' }; return; }
          const wrong = st.options.find((o) => w.sel.includes(o.id) && !o.correct);
          const miss = st.options.find((o) => !w.sel.includes(o.id) && o.correct);
          const resp = st.options.filter((o) => w.sel.includes(o.id)).map((o) => o.text).join(',');
          if (!wrong && !miss) return ok(S, st, resp);
          const raw = wrong ? wrong.error : st.missErr;
          const code = raw === 'PICK' || !raw ? pickCode(T, level(S), raw === 'PICK' ? PREF.pick : PREF.multi) : raw;
          // karşı/destek örneği seçiminde yanlış seçilen örnek adıyla söylenir
          const picked = wrong && st.claim ? { key: st.want === 'counter' ? 'fb.pickCounter' : 'fb.pickSupport', vars: { x: wrong.text } } : null;
          return fail(S, st, code, { response: resp, keep: true, fb: picked || (!wrong && miss ? { key: 'fb.missing', vars: {} } : undefined) });
        }
        case 'number': {
          if (st.rotate && !w.rot) { if (id !== 'rotate') return; w.rot = true; S.lastError = null; S.feedback = { key: 'fb.rotated', tone: 'info' }; return; }
          if (st.end === 'send') { const k = Number(id.slice(5)); const q = id.startsWith('send-') ? st.sends[k] : null; if (!q) return;
            if (q.value === st.expect) return ok(S, st, q.value, { key: 'fb.sent', tone: 'ok', vars: { v: q.value } });
            w.off.push(k); return fail(S, st, q.error, { response: q.value, text: q.fb, generic: !q.error, fb: q.error ? undefined : missFb(st, q.value) }); }
          if (id !== 'check') return;
          if (w.value === '') { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
          if (w.value === st.expect) {
            const e0 = S.est && S.est.tid === T.id && S.est.v !== Number(w.value) && !task(S).steps.slice(S.si + 1).some((x) => x.kind === 'number') ? S.est : null;
            const m = st.rotate ? { key: 'fb.rotSame', vars: { v: w.value } } : e0 ? { key: 'fb.numberEst', vars: { v: w.value, e: e0.v, d: Math.abs(e0.v - Number(w.value)) } } : { key: 'fb.numberOk', vars: { v: w.value } };
            return ok(S, st, w.value, { ...m, tone: 'ok' });
          }
          const trap = st.traps.find((x) => x.value === w.value);
          if (trap) return fail(S, st, trap.error, { response: w.value, text: trap.fb });
          return fail(S, st, null, { response: w.value, generic: true, fb: missFb(st, w.value) });
        }
        case 'sort': {
          const bin = id.slice(4); const it = st.items[w.idx];
          if (bin === it.bin) { w.idx += 1; if (w.idx >= st.items.length) return ok(S, st, 'sorted'); S.feedback = level(S).part === 'exam' ? { key: 'fb.examSaved', tone: 'info' } : { key: 'fb.sortOk', tone: 'ok' }; return; }
          return fail(S, st, null, { response: `${it.value}:${bin}`, pref: PREF.sort, keep: true, fb: { key: `fb.sort_${bin}`, vars: { x: it.text } } });
        }
        case 'verdict': {
          const v = id.slice(4);
          if (v === st.expect) return ok(S, st, v);
          w.off.push(v);
          // hangi karar verildiyse o yanlışın nedeni (birim kartlarında birimin kendi açıklaması)
          const key = /^G_UNIT/.test(st.claim) ? `fb.${st.claim}` : `fb.ver_${st.expect}_${v}`;
          return fail(S, st, null, { response: v, pref: PREF.verdict, keep: true, fb: { key } });
        }
        case 'write': {
          // Yöntem açıklaması: adım kartlarını seç ve sırala. Boş ya da eksik sıralama gönderilemez; karttaki yanılgı kendi koduyla döner.
          if (id.startsWith('line-')) { const k = id.slice(5); if (!st.cards.some((q) => q.id === k)) return; if (w.order.includes(k)) w.order = w.order.filter((q) => q !== k); else if (w.order.length < st.want) w.order = [...w.order, k]; S.lastError = null; return; }
          if (id !== 'save-note' || w.order.length !== st.want) return;
          const resp = w.order.join(','); const bad = st.cards.find((q) => q.error && w.order.includes(q.id));
          if (bad) { w.order = w.order.filter((q) => q !== bad.id); return fail(S, st, bad.error, { response: resp, text: bad.fb }); }
          if (!orders(st).some((o) => o.join() === resp)) return fail(S, st, null, { response: resp, generic: true, keep: true, fb: { key: 'fb.order' } });
          S.notes[`${T.id}:${st.id}`] = 'saved'; return ok(S, st, resp, { key: 'fb.noteSaved', tone: 'ok' });
        }
        default: return;
      }
    },
    status(S) { return S.done ? 'won' : 'playing'; },
    phase(S) { return level(S).id; },
    progress(S) {
      const total = LEVELS.reduce((n, l) => n + l.taskIds.length, 0);
      const part = S.done ? 0 : Math.min(0.99, S.si / Math.max(1, task(S).steps.length));
      return Math.min(1, (S.served + part) / total);
    },
    tags(S, a) {
      const kind = a.type || a.id.split('-')[0];
      if (!DECISIVE.has(kind)) return [];
      return [`K1:${goodActions(S).has(a.id) ? 'follow' : 'violate'}`];
    },
    goodActions,
    solve(S0, limit = 40000) {
      const S = JSON.parse(JSON.stringify(S0));
      const out = [];
      while (!S.done && out.length < limit) {
        const good = goodActions(S);
        const a = this.actions(S).find((x) => good.has(x.id));
        if (!a) break;
        this.apply(S, a); out.push(a.id);
      }
      return out;
    },
    jumpTo(S, li, ti = 0) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.after = null; S.pre = null; S.basic = null; S.done = false; S.placing = null; S.parade = null; S.reveal = false; startLevel(S, li); if (ti > 0 && ti < S.tasks[LEVELS[li].id].length) { S.ti = ti; resetTask(S); } return true;
    },
    level, task, step, content, independent, maxHint,
  };
  window.GAME_RULES = RULES;
})();
