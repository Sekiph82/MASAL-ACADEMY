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
    if (s === 'para') { const o = Math.sqrt(Math.max(0, p.s * p.s - p.h * p.h)); return { poly: [[o, 0], [o + p.b, 0], [p.b, p.h], [0, p.h]], bw: p.b + o, bh: p.h, o, heightAt: o }; }
    if (s === 'tri') { const s1 = Array.isArray(p.s) ? p.s[0] : null; const ax = s1 != null ? Math.sqrt(Math.max(0, s1 * s1 - p.h * p.h)) : p.b / 2; return { poly: [[0, p.h], [p.b, p.h], [ax, 0]], bw: p.b, bh: p.h, apex: ax }; }
    return { poly: [[0, 0], [1, 0], [1, 1], [0, 1]], bw: 1, bh: 1 };
  }
  // Açılan parselde öğrencinin süs koyabileceği noktalar: parselin içinde, kenardan ve sudan uzak, birbirine dokunmayacak aralıkta
  const inPoly = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const DECO = 5; const SPOTS = 8;
  function decoSpots(p) {
    const sh = shapeOf(p); const ext = Math.max(sh.bw, sh.bh * 1.25); const q = ext / 24; const m = ext / 26; const all = [];
    for (let y = m * 1.2; y < sh.bh - m; y += q) for (let x = m * 1.2; x < sh.bw - m; x += q) if ([[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]].every(([a, b]) => inPoly(sh.poly, x + a, y + b) && !(sh.hole && inPoly(sh.hole, x + a, y + b)))) all.push([x, y]);
    const far = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.62); const out = all.length ? [all[0]] : [];
    while (out.length < SPOTS) { let best = null, bd = 0; for (const c of all) { const d = Math.min(...out.map((o) => far(c, o))); if (d > bd) { bd = d; best = c; } } if (!best || bd < ext / 7) break; out.push(best); }
    return out;
  }
  // Öğrencinin uzattığı parsel son ölçüsüyle görünür; süs noktaları da o ölçüden hesaplanır
  const shownPlot = (S, T, p) => { const d = S.stretched && S.stretched.tid === T.id ? S.stretched.dim : null; return !p || !d ? p : p.shape === 'rect' ? { ...p, w: d[0], h: d[1] } : { ...p, b: d[0], h: d[1], s: undefined }; };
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
  const opt = (o) => ({ id: o.id, text: o.text, correct: !!o.correct, error: o.error || null });

  function buildSteps(c) {
    const steps = [];
    const P = c.plots || {};
    flat(c.interaction).forEach((x, i) => {
      const base = { id: `s${i}`, label: x.label || '', prompt: x.prompt || '', role: x.role || null, src: x.type, act: x.act || null, obj: x.obj || null, plot: x.plot || null, does: x.does || '' };
      const traps = (x.traps || []).map((t) => ({ value: String(t.value), error: t.error }));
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
        case 'donusum': steps.push({ ...base, kind: 'number', value: x.value, from: x.from, to: x.to, expect: String(conv(x.value, x.from, x.to)), traps }); break;
        case 'secim': case 'kesim': {
          const st = { ...base, kind: 'choice', cut: x.type === 'kesim', options: x.options.map(opt) };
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
        case 'yazma': steps.push({ ...base, kind: 'write', example: x.example, rubric: c.rubric || [], want: x.order.length, // yöntem adımlarını seçip sırala (boş kayıt yok)
          cards: [...x.order.map((text, k) => ({ id: `k${k}`, text })), { id: `k${x.order.length}`, text: x.wrong.text, error: x.wrong.error }] }); break;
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
    for (const st of T.steps) if (st.kind === 'sort') st.items = shuffle(t, st.items);
    for (const st of T.steps) if (st.kind === 'write') { st.cards = shuffle(t, st.cards); // ekrandaki sıra hiçbir zaman çözümün sırası değildir
      if (st.cards.filter((q) => !q.error).map((q) => q.id).join() === 'k0,k1,k2') st.cards.reverse(); }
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
    const wrong = []; for (const q of [...shuffle(t, st.traps).slice(0, 2), ...near.map((v) => ({ value: String(v), error: null }))]) if (wrong.length < 3 && q.value !== st.expect && !wrong.some((w) => w.value === String(q.value))) wrong.push({ value: String(q.value), error: q.error });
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
    const traps = (answer, ...list) => { const seen = new Set([answer]); return list.filter(([v]) => Number.isInteger(v) && v > 0 && !seen.has(v) && seen.add(v)).map(([value, error]) => ({ value, error })); };
    return {
      ri, one, traps,
      kur: (key, extra = {}) => ({ type: 'islem', label: 'Yöntemini kur', act: 'stamp', plot: 'p1', goal: 'area', errors: { ...GEN_ERR[key], '*': 'E_SETUP' }, ...extra }),
      alan: (label, A, tr = [], extra = {}) => ({ type: 'alan', label, act: 'order', plot: 'p1', traps: traps(A, ...tr), ...extra }),
      sayi: (label, act, expr, answer, tr = [], extra = {}) => ({ type: 'sayi', label, act, expr, answer, traps: traps(answer, ...tr), ...extra }),
      sec: (label, act, right, ...wrong) => ({ type: 'secim', label, act, role: 'gerekce', options: [{ id: 'a', text: right, correct: true }, ...wrong.map(([text, error], i) => ({ id: 'bcd'[i], text, error }))] }),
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
          : [g.alan('Paralelkenar (m²)', A, [[b * s, 'E_SLANT_SIDE']]), kur, g.alan('Üçgen (m²)', T, [[2 * T, 'E_NO_HALF']], { plot: 'p2' }), g.sec('Karşılaştır', 'walk', fark(A, T), [fark(A, 2 * T), 'E_NO_HALF'], [fark(b * s, T), 'E_SLANT_SIDE'])],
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
          g.sec('Neden uyuyor?', 'walk', 'Bütün köşeler dik; şekil bir dikdörtgenden küçük bir dikdörtgen çıkarılarak oluşur.', ['Her şekilde yarısını almak işe yarar.', 'E_STRATEGY_SCOPE'], ['Eksik köşe de zemine katılır; bu yüzden eklenir.', 'E_HOLE_ADDED'])],
        hints: ['Şeklin bütün köşeleri dik: dikdörtgenlerle düşün.', 'Bütün dikdörtgenden boş köşeyi çıkar ya da iki parçaya ayır.', `Bütün ${w} × ${h}, boş köşe ${nw} × ${nh}.`], sol: `${w} × ${h} − ${nw} × ${nh} = ${A} m².` };
    },
    katla(g) {
      const w = g.ri(2, 6); let h = g.ri(3, 8); if (h === w || h === 2 * w) h += 1;
      return { plots: { p1: { shape: 'rect', w, h, unit: 'm' } }, q: `kulede kart: "Dikdörtgenin yalnız bir kenarı 2 katına çıkarsa alanı da 2 katına çıkar." ${w} m × ${h} m'lik parselin ${w} m'lik kenarını ${2 * w} m'ye uzat, yeni alanı yaz, kartı rafa koy.`,
        steps: [{ type: 'uzat', label: `${w} m'lik kenarı uzat`, act: 'resize', plot: 'p1', to: { w: 2 * w, h } }, g.sayi('Yeni alan (m²)', 'order', `rect(${2 * w},${h})`, 2 * w * h, [[w * h, 'E_ONE_EXAMPLE']]), { type: 'genelleme', label: 'Kule rafı', act: 'lamp', claim: 'G_ONE_SIDE_DOUBLE', verdict: 'her_zaman' }],
        hints: ['Uzayan kenar yanına eski parselin aynısı eklenir.', 'Öbür kenar değişmediği için sıra sayısı aynı kalır.', `Yeni parsel ${2 * w} × ${h}; eskisi ${w} × ${h}.`], sol: `${2 * w} × ${h} = ${2 * w * h}, eski alanın 2 katı. Öbür kenar aynı kaldıkça her zaman böyledir.` };
    },
    artir(g) {
      const a = g.ri(3, 6), b = a + g.ri(1, 3), x = g.ri(2, 4), y = x + g.ri(1, 3), u = g.ri(2, 5), v = g.ri(6, 9); const from = [[a, 1], [u, x], [b, 1], [v, y]]; if (g.ri(0, 1)) from.reverse();
      return { plots: {}, q: `kulede kart: "Dikdörtgenin bir kenarı 1 m uzatılırsa alanı 1 m² artar." Örnekler (uzatılan kenar × sabit kenar): ${from.map((q) => q.join(' × ')).join(', ')}. Kartı çürüten karşı örnekleri seç, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Karşı örnekler ve raf', act: 'lamp', claim: 'G_ADD_ONE', verdict: 'bazen', pick: { from, answer: from.filter((q) => q[1] !== 1), want: 'counter' } },
          g.sec('Gerekçe', 'lamp', `Eklenen şerit sabit kenar kadar kare taşır; ${u} × ${x} için artış ${x} m² olur.`, [`${a} × 1 ve ${b} × 1'de tuttu; demek ki her zaman doğru.`, 'E_ONE_EXAMPLE'], ['Hiçbir zaman doğru değil; uzatınca alan hep 2 katına çıkar.', 'E_ONE_EXAMPLE'])],
        hints: ['Kenarı 1 m uzatınca yeni bir şerit eklenir.', 'Şeritteki kare sayısı sabit kenarın uzunluğu kadardır.', 'Sabit kenarı 1 olmayan örnekler kartı çürütür.'], sol: 'Artış, sabit kenarın uzunluğu kadardır. Kart yalnız sabit kenar 1 m iken tutar: bazen.' };
    },
    toplam(g) {
      const n = g.ri(4, 9), a = g.ri(3, 5), b = g.ri(4, 8), c = g.ri(5, 9); const from = [[a, b], [1, n], [2, c], g.ri(0, 1) ? [2, 2] : [1, n + 2]]; const bad = from.filter(([p, q]) => p * q <= p + q); const r = g.ri(0, 3); const list = [...from.slice(r), ...from.slice(0, r)];
      return { plots: {}, q: `bir arkadaşın diyor ki: "Bir dikdörtgenin alanının sayı değeri, iki kenarının toplamından her zaman büyüktür." Şu dikdörtgenleri dene: ${list.map((q) => q.join(' × ')).join(', ')}. Karşı örnekleri seç, genellemeyi değerlendir ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Karşı örnekler', act: 'lamp', claim: 'G_AREA_GT_SIDES', verdict: 'bazen', pick: { from: list, answer: list.filter((q) => bad.includes(q)), want: 'counter' } },
          g.sec('Gerekçe', 'lamp', `1 × ${n} için ${n}, ${n + 1} sayısından küçüktür; tek karşı örnek "her zaman" sözünü çürütür.`, [`${a} × ${b} için ${a * b} > ${a + b} çıktı; bir örnek genellemeyi kanıtlar.`, 'E_ONE_EXAMPLE'], ['Hiçbir dikdörtgende doğru değil; alan hep kenar toplamından küçüktür.', 'E_ONE_EXAMPLE'])],
        hints: ['Her örnekte iki sayıyı hem çarp hem topla.', 'Çarpım toplamdan büyük değilse o örnek kartı çürütür.', `1 × ${n}: çarpım ${n}, toplam ${n + 1}.`], sol: `Karşı örnekler: ${bad.map((q) => q.join(' × ')).join(' ve ')}. Genelleme bazen doğrudur.` };
    },
    ucgenkart(g) {
      const dik = [[g.ri(5, 9) * 2, g.ri(4, 8)], [g.ri(3, 4) * 2, g.ri(3, 9)]]; const eg = [[4, 5], [3, 5], [6, 10], [8, 10]]; const i = g.ri(0, 1); const E1 = eg[i], E2 = eg[2 + i]; const b1 = 2 * g.ri(3, 7), b2 = 2 * g.ri(4, 9);
      const from = [[dik[0][0], dik[0][1], dik[0][1]], [b1, ...E1], [dik[1][0], dik[1][1], dik[1][1]], [b2, ...E2]]; const r = g.ri(0, 3); const list = [...from.slice(r), ...from.slice(0, r)];
      return { plots: {}, q: `kart: "Bir üçgenin alanı, iki kenarının uzunluklarının çarpımının yarısıdır." Örnek üçgenler (taban, yükseklik, tabanla birleşen kenar): ${list.map((q) => q.join(', ')).join(' · ')}. Kartın tuttuğu örnekleri seç, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'genelleme', label: 'Tutan örnekler ve raf', act: 'lamp', claim: 'G_TRI_SIDES', verdict: 'bazen', pick: { from: list, answer: list.filter((q) => q[1] === q[2]), want: 'support' } },
          g.sec('Gerekçe', 'lamp', `Yalnız dik üçgenlerde o kenar yüksekliktir; ${b1}, ${E1[0]}, ${E1[1]} için ${(b1 * E1[0]) / 2} ≠ ${(b1 * E1[1]) / 2}.`, ['İki örnekte tuttuğu için kart her üçgende doğrudur.', 'E_ONE_EXAMPLE'], ['Kart hiçbir üçgende tutmaz; üçgenin alanı hep taban × yüksekliktir.', 'E_NO_HALF'])],
        hints: ['Üçgenin alanı taban × yükseklik ÷ 2 ile bulunur.', 'Kenar ile yükseklik aynıysa kart tutar.', 'İkinci ve üçüncü sayısı eşit olan örnekleri seç.'], sol: 'Kart yalnız kenar aynı zamanda yükseklikse, yani üçgen dik üçgense tutar: bazen.' };
    },
    yarim(g) {
      const b = 2 * g.ri(4, 10), h = 2 * g.ri(3, 6), A = (b * h) / 4;
      return { plots: { p1: { shape: 'tri', b, h, unit: 'm' } }, q: `kulede kart: "Tabanı aynı kalan bir üçgenin yüksekliği yarıya inerse alanı da yarıya iner." ${b} m tabanlı, ${h} m yüksekliğindeki bayrağın yüksekliğini ${h / 2} m'ye indir; yeni alanı yaz, kartı rafa koy ve gerekçeni seç.`,
        steps: [{ type: 'uzat', label: 'Yüksekliği yarıya indir', act: 'resize', plot: 'p1', to: { b, h: h / 2 } }, g.sayi('Yeni alan (m²)', 'order', `tri(${b},${h / 2})`, A, [[2 * A, 'E_ONE_EXAMPLE']]), { type: 'genelleme', label: 'Kule rafı', act: 'lamp', claim: 'G_TRI_HALF_HEIGHT', verdict: 'her_zaman' },
          g.sec('Gerekçe', 'lamp', 'Taban aynı kalırken yükseklik yarıya inince çarpım da yarıya iner; her üçgende.', ['Bu örnekte tuttu; başka üçgende tutmayabilir, kart bazen doğrudur.', 'E_ONE_EXAMPLE'], ['Yükseklik yarıya inince taban da kısalır; alan dörtte birine iner.', 'E_ONE_EXAMPLE'])],
        hints: ['Taban değişmiyor, yalnız yükseklik değişiyor.', 'Alan = taban × yükseklik ÷ 2.', `Eski alan ${2 * A} m²; yeni yükseklik ${h / 2} m.`], sol: `${b} × ${h / 2} ÷ 2 = ${A} m²; eski alanın yarısı.` };
    },
  };
  // Sınavın yeniden ölçümü: 12 soru, ilk sınavla aynı beceriler, yeni bağlam ve sayılar. Hepsi yalnız soru sayfasında çözülür:
  // dünya eylemi isteyen adım türü (kesim, kaydırma, ikiz, işlem, uzatma, döşeme) burada kullanılmaz.
  const EXAM_GEN = [
    (g) => { const w = g.ri(12, 19), h = g.ri(6, 11), A = w * h, P = 2 * (w + h); return { p: { shape: 'rect', w, h, unit: 'm' }, q: `Bir ${g.one(['kreşin oyun alanı', 'spor kulübünün antrenman alanı', 'hayvan barınağının avlusu'])} ${w} m × ${h} m boyutlarında dikdörtgendir. Çevresine ${P} m tel çekilmiştir. Zeminin tamamı kauçukla kaplanacaktır. Kaç m² kauçuk gerekir? Sonra çözümünü açıklayan ifadeyi seç.`,
      s: [g.alan('Kauçuk (m²)', A, [[P, 'E_PERIMETER'], [w + h, 'E_ADD_SIDES']]), g.sec('Açıklama', null, `Kauçuk yüzeyi kaplar; alan ${h} × ${w} = ${A} m².`, ['Kauçuk telin içinde kaldığı için telin uzunluğu kullanılır.', 'E_PERIMETER'], ['Alan bulmak için uzun ve kısa kenar toplanır.', 'E_ADD_SIDES'])], sol: `${w} × ${h} = ${A} m².` }; },
    (g, k) => { const n = g.ri(2, 9); const [b, s, B, S2] = k % 2 ? ['dm²', 'mm²', 'dm', 'mm'] : ['m²', 'cm²', 'm', 'cm']; return { q: `Bir ${k % 2 ? 'gümüş levha' : 'masa örtüsü'} ${n} ${b}'dir. ${k % 2 ? 'Kaplama' : 'Kumaş'} ${s} ile hesaplanmaktadır. ${k % 2 ? 'Levha' : 'Örtü'} kaç ${s}'dir? Sonra 1 ${b}'nin neden 10000 ${s} olduğunu açıklayan ifadeyi seç.`,
      s: [{ type: 'donusum', label: `Alan (${s})`, value: n, from: b, to: s, answer: n * 10000, traps: g.traps(n * 10000, [n * 100, 'E_UNIT_LENGTH'], [n * 1000, 'E_UNIT_LENGTH']) }, g.sec('Açıklama', null, `1 ${b}, kenarı 100 ${S2} olan karedir: 100 × 100 = 10000 ${s}.`, [`1 ${B} = 100 ${S2} olduğundan 1 ${b} = 100 ${s}.`, 'E_UNIT_LENGTH'], [`1 ${b} = 1000 ${s}; çünkü arada üç basamak vardır.`, 'E_UNIT_LENGTH'])], sol: `${n} × 10000 = ${n * 10000} ${s}.` }; },
    (g) => { const a = g.ri(2, 7), c = g.ri(3, 17) * 50000, A = a * 1000000 + c; return { q: `Bir ilçenin barajı ${a} km², sulama göletleri ise ${c} m²'dir. İkisinin toplam alanı kaç m²'dir? Sonra yaptığın işlemi açıklayan ifadeyi seç.`,
      s: [g.sayi('Toplam (m²)', null, `conv(${a},'km2','m2') + ${c}`, A, [[a + c, 'E_UNIT_MIX'], [a * 1000 + c, 'E_UNIT_LENGTH']]), g.sec('Açıklama', null, `${a} km² = ${a * 1000000} m²; sonra ${c} m² eklenir.`, [`${a} km² = ${a * 1000} m²; çünkü 1 km = 1000 m.`, 'E_UNIT_LENGTH'], ['Sayılar doğrudan toplanır, birim sonra yazılır.', 'E_UNIT_MIX'])], sol: `${a * 1000000} + ${c} = ${A} m².` }; },
    (g) => { const [h, s] = g.one(SLANT), b = g.ri(14, 24), A = b * h; return { p: { shape: 'para', b, h, s, unit: 'm' }, q: `Paralelkenar biçimindeki bir ${g.one(['zeytinlik', 'lavanta tarlası', 'tekne parkı'])} için tabanı ${b} m, eğik kenarı ${s} m ve tabana ait yüksekliği ${h} m ölçülmüştür. Alanı kaç m²'dir? Sonra alanın neden böyle hesaplandığını açıklayan ifadeyi seç.`,
      s: [g.alan('Alan (m²)', A, [[b * s, 'E_SLANT_SIDE'], [A / 2, 'E_NO_HALF']]), g.sec('Açıklama', null, `Bir ucu kesilip öbür uca taşınınca ${b} × ${h} dikdörtgen olur.`, ['Paralelkenarın alanı iki komşu kenarın çarpımıdır.', 'E_SLANT_SIDE'], ['Paralelkenar, aynı taban ve yükseklikli dikdörtgenin yarısıdır.', 'E_NO_HALF'])], sol: `${b} × ${h} = ${A} m².` }; },
    (g) => { const [b, h, s] = g.one(ISO), A = (b * h) / 2, x = 2 * g.ri(3, 8), y = g.ri(3, 9); return { p: { shape: 'tri', b, h, unit: 'm', s: [s, s] }, q: `Bir ${g.one(['yelkenlinin reklam bezi', 'çatının ön yüzü', 'gölgelik'])} üçgen biçimindedir: tabanı ${b} m, eş kenarları ${s} m, tabana ait yüksekliği ${h} m. Alanı kaç m²'dir? Sonra "Üçgenin alanı, aynı taban ve yükseklikli paralelkenarın alanının yarısıdır." çıkarımını başka bir örnekle değerlendiren ifadeyi seç.`,
      s: [g.alan('Alan (m²)', A, [[b * h, 'E_NO_HALF'], [(b * s) / 2, 'E_SLANT_SIDE']]), g.sec('Değerlendirme', null, `${x} m tabanlı, ${y} m yükseklikli üçgen ${(x * y) / 2} m²; paralelkenar ${x * y} m². Çıkarım tutar.`, [`Çıkarım yalnız eşkenar üçgenlerde tutar; ${x} ile ${y} için üçgen ${x * y} m² olur.`, 'E_NO_HALF'], [`Çıkarım yanlış; üçgenin alanı eğik kenarla bulunur, ${x} × ${y + 2} ÷ 2 = ${(x * (y + 2)) / 2} m² olur.`, 'E_SLANT_SIDE'])], sol: `${b} × ${h} ÷ 2 = ${A} m².` }; },
    (g) => { const w = g.ri(11, 16), h = g.ri(6, 10), A = w * h; return { p: { shape: 'rect', w, h, unit: 'm' }, q: `Alanı ${A} m² olan dikdörtgen bir ${g.one(['seranın', 'atölyenin', 'sergi salonunun'])} bir kenarı ${w} m'dir. Öbür kenarı kaç metredir? Sonra kullandığın ilişkiyi seç.`,
      s: [g.sayi('Kenar (m)', null, `${A} // ${w}`, h, [[A - w, 'E_INVERSE'], [A / 2, 'E_INVERSE']]), g.sec('İlişki', null, `${w} × ? = ${A} olduğundan öbür kenar = ${A} ÷ ${w}.`, ['Alan − bilinen kenar = öbür kenar.', 'E_INVERSE'], ['Alan ÷ 2 = öbür kenar, çünkü dikdörtgenin iki kenarı vardır.', 'E_INVERSE'])], sol: `${A} ÷ ${w} = ${h} m.` }; },
    (g) => { const w = g.ri(12, 18), h = g.ri(8, 12), nw = g.ri(3, 7), nh = g.ri(2, 5), A = w * h - nw * nh; return { p: { shape: 'L', w, h, nw, nh, unit: 'm' }, q: `Bir ${g.one(['kütüphanenin okuma salonu', 'yüzme kulübünün giriş salonu', 'müzenin alt katı'])} L biçimindedir: ${w} m × ${h} m'lik dikdörtgenin bir köşesinden ${nw} m × ${nh} m'lik bölüm çıkarılmıştır. Zeminin alanını bul. Sonra tahminden kontrole çözüm yolunu adım adım sırala.`,
      s: [g.sayi('Alan (m²)', null, `rect(${w},${h}) - rect(${nw},${nh})`, A, [[w * h, 'E_BOUNDING_BOX'], [w * h + nw * nh, 'E_HOLE_ADDED']]), { type: 'yazma', label: 'Yöntemini sırala', role: 'gerekce', order: [`Tahmin et: ${w} × ${h} = ${w * h} sayısından biraz küçük olmalı.`, `Boş köşeyi bütünden çıkar: ${w * h} − ${nw * nh} = ${A}.`, `Kontrol et: ${A} + ${nw * nh} yine ${w * h} eder; zemin ${A} m².`], wrong: { text: `Boş köşeyi bütüne ekle: ${w * h} + ${nw * nh} = ${w * h + nw * nh}.`, error: 'E_HOLE_ADDED' } }], sol: `${w * h} − ${nw * nh} = ${A} m².` }; },
    (g) => { const w = g.ri(18, 26), h = g.ri(11, 15), nw = g.ri(4, 9), nh = g.ri(3, 6), W = w * h, H = nw * nh, A = W - H; return { p: { shape: 'pool', w, h, nw, nh, unit: 'm' }, q: `Bir ${g.one(['fuar salonunun zemini', 'spor salonunun zemini', 'tören alanı'])} ${w} m × ${h} m'dir; ortasında ${nw} m × ${nh} m'lik bir sahne vardır. Sahnenin dışında kalan yer halıyla kaplanacaktır. Kaç m² halı gerekir? Sonra sonucunu kontrol eden ifadeyi seç.`,
      s: [g.alan('Halı (m²)', A, [[W, 'E_HOLE_IGNORED'], [W + H, 'E_HOLE_ADDED']]), g.sec('Kontrol', null, `${A} + ${H} = ${W} = ${w} × ${h}; halı ve sahne bütün zemini verir.`, [`${A} − ${H} = ${A - H} zeminin tamamıdır.`, 'E_HOLE_ADDED'], [`${A}, ${W} sayısından küçük olduğu için kesin doğrudur.`, 'E_HOLE_IGNORED'])], sol: `${W} − ${H} = ${A} m².` }; },
    (g) => { const nx = g.ri(4, 7), nw = g.ri(4, 8), h = g.ri(9, 13), nh = g.ri(3, h - 4), w = 2 * nx + nw, W = w * h, H = nw * nh, A = W - H; return { p: { shape: 'U', w, h, nx, nw, nh, unit: 'm' }, q: `Bir ${g.one(['hastane bahçesi', 'çarşının avlusu', 'yurdun terası'])} U biçimindedir: ${w} m × ${h} m'lik dikdörtgenin üst kenarının ortasından ${nw} m genişliğinde, ${nh} m derinliğinde bir bölüm çıkarılmıştır. Alanını bul. Sonra iki öğrencinin çözüm yolu için doğru değerlendirmeyi seç: Mert: ${w} × ${h} − ${nw} × ${nh}. Elif: ${nx} × ${h} + ${nw} × ${h - nh} + ${nx} × ${h}.`,
      s: [g.sayi('Alan (m²)', null, `rect(${w},${h}) - rect(${nw},${nh})`, A, [[W, 'E_BOUNDING_BOX'], [2 * nx * h, 'E_PIECE_ONLY']]), g.sec('Değerlendirme', null, `İki yol da ${A} verir; Mert bütünden çıkarmış, Elif üç dikdörtgene ayırmış.`, ['Yalnız Mert\'in yolu doğrudur; parçalara ayırmak bu şekilde işe yaramaz.', 'E_ONE_WAY'], [`Elif'in yolu doğrudur; Mert çıkardığı bölümü eklemeliydi, ${W + H} m².`, 'E_HOLE_ADDED'])], sol: `${W} − ${H} = ${A} m².` }; },
    (g) => { const pick = (bin, arr, n) => { const a = arr.slice(); const out = []; while (out.length < n) out.push({ text: a.splice(g.ri(0, a.length - 1), 1)[0], value: bin, bin }); return out; };
      return { q: 'Aşağıdaki alan problemlerini, çözümlerinde kullanılabilecek stratejiyle eşleştir. Sonra eşleştirmeni açıklayan ifadeyi seç.', s: [{ type: 'siniflama', label: 'Strateji', bins: [{ id: 'kay', label: 'Kes, kaydır, dikdörtgen yap' }, { id: 'dik', label: 'Dikdörtgenlere ayır ya da bütünden çıkar' }, { id: 'ikiz', label: 'Eşini ekle, yarısını al' }],
        items: [...pick('kay', ['Paralelkenar biçimli tente', 'Karşılıklı kenarları paralel, yana yatık duvar panosu', 'Yola eğik yerleşmiş, karşılıklı kenarları paralel park yeri'], 1), ...pick('dik', ['Ortasında dikdörtgen sahne olan dikdörtgen salon', 'U biçimli balkon', 'Bir köşesi asansöre ayrılmış dikdörtgen koridor'], 2), ...pick('ikiz', ['Üç köşeli yelken', 'Çatının üçgen ön yüzü', 'Üç yolun arasında kalan üç kenarlı çiçeklik'], 2)] },
      g.sec('Açıklama', null, 'Strateji, şeklin özelliğine göre seçilir: dik köşeli parçalar, paralel kenarlar ya da eş üçgen.', ['Her probleme aynı strateji uygulanır: iki kenarı çarp.', 'E_STRATEGY_SCOPE'], ['Üçgende de kaydırma yeter; yarıya bölmek gerekmez.', 'E_NO_HALF'])], sol: 'Paralelkenar: kes ve kaydır. Dik köşeli şekiller: ayır ya da çıkar. Üçgen: eşini ekle, yarısını al.' }; },
    (g, k) => { const yes = k % 2 === 1; const [a, b] = yes ? ['dm²', 'cm²'] : ['cm²', 'mm²']; return { q: yes ? 'Bir öğrenci şöyle diyor: "m², dm², cm², mm² sırasında her alan birimi, bir sonraki küçük birimin 100 katıdır." Bu genellemeyi değerlendir; sonra nedenini adım adım sırala.' : 'Bir öğrenci cm² ile mm² arasında şöyle bir kural yazıyor: "Uzunlukta olduğu gibi alanda da her birim, bir sonraki küçük birimin 10 katıdır." Bu genellemeyi değerlendir; sonra nedenini adım adım sırala.',
      s: [{ type: 'genelleme', label: 'Değerlendirme', claim: yes ? 'G_UNIT_100' : 'G_UNIT_10', verdict: yes ? 'her_zaman' : 'hicbir_zaman' }, { type: 'yazma', label: 'Nedenini sırala', role: 'gerekce', order: [`1 ${a}, kenarı 10 küçük birim olan bir karedir.`, `Kareyi say: 10 sıra × 10 kare = 100 ${b}.`, 'Karar ver: alanda her basamak 10 değil 100 kattır.'], wrong: { text: `Uzunluk gibi say: 1 ${a} içinde 10 tane ${b} vardır.`, error: 'E_UNIT_LENGTH' } },
        g.sec('Kararını gösteren örnek', null, `1 ${a} = 100 ${b}`, [`1 ${a} = 10 ${b}`, 'E_UNIT_LENGTH'], [`1 ${a} = 1000 ${b}`, 'E_UNIT_LENGTH'])], sol: `Alanda her basamak 10 × 10 = 100 kattır: 1 ${a} = 100 ${b}.` }; },
    (g) => { let w, h, q; do { w = g.ri(11, 18); h = g.ri(5, 9); q = g.ri(3, 7); } while ((w * h) % q === 0); const A = w * h, N = cdiv(A, q), P = 2 * (w + h); return { p: { shape: 'rect', w, h, unit: 'm' }, q: `${w} m × ${h} m'lik bir ${g.one(['yemekhane', 'laboratuvar', 'kiler'])} zemini döşemeyle kaplanacaktır. Bir kutu döşeme ${q} m² kaplar. Kaç kutu gerekir? Sonra cevabını açıklayan ifadeyi seç.`,
      s: [g.sayi('Kutu', null, `cdiv(A('p1'), ${q})`, N, [[N - 1, 'E_ROUND_DOWN'], [P, 'E_PERIMETER']]), g.sec('Açıklama', null, `${A} ÷ ${q} = ${N - 1} kalan ${A - (N - 1) * q}; kalan yer için ${N}. kutu gerekir.`, [`${A} ÷ ${q} = ${N - 1}; kalan küçük olduğu için ${N - 1} kutu yeter.`, 'E_ROUND_DOWN'], [`Zeminin çevresi ${P} m; her metreye bir kutu, ${P} kutu.`, 'E_PERIMETER'])], sol: `${A} ÷ ${q} = ${N - 1} ve kalan var; ${N} kutu.` }; },
  ];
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
    return { id, gen: true, kind, level: L.content, phase: basic ? 'model' : learn ? 'guided' : 'independent', title: `${tag} ${n + 1}: ${x.q.startsWith(place) ? cap(place) : 'Genelleme Kulesi'}`, question: `${tag}: ${x.q}`, plots: x.plots, context: 'kasaba',
      interaction: { type: 'adimli', steps: x.steps }, help: base.help, hints: learn ? x.hints : [], feedback: {}, solution: x.sol, source: { kind: 'generated' } };
  }
  function retakeTasks(S, li) { // hatadan sonra aynı seviyeye dönüşte aynı beceriyi ölçen, görülmemiş görevler
    const L = LEVELS[li]; const k = S.retake[L.id];
    let seed = ((S.seed0 || 1) * 31 + k * 7919 + li * 104729) >>> 0;
    const t = { rand: () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } };
    S.gen = S.gen || {}; const out = []; const seen = new Set();
    const basic = S.basic === li;
    for (let i = 0; i < (basic ? 2 : L.taskIds.length); i++) {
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
    if (st.kind === 'stretch') S.w.dim = st.from.slice();
  }
  function resetTask(S) { S.si = 0; S.taskHint = 0; S.taskWrong = false; S.made = null; S.est = null; S.stretched = null; S.deco = null; resetStep(S); }
  function startLevel(S, li) {
    if (S.retake && S.retake[LEVELS[li].id]) retakeTasks(S, li);
    S.li = li; S.ti = 0; S.levelRun = { total: 0, correct: 0, independent: 0, errors: {} };
    resetTask(S);
    S.feedback = { key: `intro.${level(S).part}`, tone: 'info' };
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
    const own = extra.generic ? null : content(S).feedback?.[c];
    S.feedback = extra.fb ? { ...extra.fb, tone: 'warn', code: c } : own ? { text: own, tone: 'warn', code: c } : { key: `why.${c}`, tone: 'warn', code: c };
    S.w.miss = (S.w.miss || 0) + 1; // aynı adımda ikinci yanlışta anlatım değişir, ön koşula dönüş açılır
    if (S.w.miss >= 2) S.feedback = { key: `again.${c}`, tone: 'warn', code: c };
    S.lastError = { code: c, step: st.id, response: extra.response ?? '', n: (S.lastError?.n || 0) + 1 };
    S.flash = { kind: 'warn', code: c, n: S.flash?.n + 1 || 1 };
  }
  // Tuzak dışı yanlış sayı: geri bildirim görevin neyi sorduğuna uyar (alan dili yalnız alan sorusunda)
  function missFb(st, value) {
    const v = Number(value); const kind = st.karo ? 'karo' : st.from || st.act === 'ladder' ? 'unit' : st.act === 'crate' ? 'crate' : st.act === 'resize' ? 'side' : st.act === 'count' ? 'count' : st.src === 'alan' ? 'area' : 'calc';
    return { key: `fb.${kind}${v < Number(st.expect) ? 'Small' : 'Big'}`, vars: { v } };
  }
  function ok(S, st, response, msg) {
    attempt(S, st.id, true, null, response);
    S.feedback = msg || { key: 'fb.stepOk', tone: 'ok' };
    S.flash = { kind: 'ok', n: S.flash?.n + 1 || 1 };
    S.okSteps = (S.okSteps || 0) + 1;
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
    const run = S.levelRun; S.reveal = false;
    // öğrencinin süsleri o seviyenin binasının bahçesine taşınır (kasaba dışı maketlerin süsü taşınmaz)
    if (S.deco && content(S).context === 'kasaba') { const own = Object.values(S.deco.at); if (own.length) S.garden[level(S).id] = [...(S.garden[level(S).id] || []), ...own].slice(-6); }
    if (S.ti + 1 < S.tasks[level(S).id].length) { S.ti += 1; resetTask(S); S.feedback = { key: level(S).part === 'exam' ? 'fb.nextExam' : 'fb.nextTask', tone: 'ok' }; return; }
    const lv = level(S);
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.part === 'learn') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    // Ustalık: bağımsız ve hatasız iki farklı görev. Hata varsa onarım önerisi (en sık hata → öğretici seviye), sonra farklı görevlerle yeniden ölçüm.
    const errs = Object.entries(run.errors).sort((a, b) => b[1] - a[1]);
    S.mastery[lv.id] = INDEPENDENT.has(lv.phase) ? (run.independent === run.total && run.total >= 2 ? 'mastered' : 'needs_repair') : S.mastery[lv.id] || null;
    S.repair = INDEPENDENT.has(lv.phase) && errs.length ? { code: errs[0][0], levelId: repairLevel(S, errs[0][0]) } : null;
    if (S.pre != null && S.li === S.pre + 1) { // ön test: yanlışsız geçen öğretimi atlar; hata varsa ceza yok, birlikte öğrenilir
      const li = S.pre; S.pre = null;
      if (S.mastery[lv.id] === 'needs_repair') { delete S.mastery[lv.id]; delete S.completed[lv.id]; S.repair = null; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1; startLevel(S, li); S.feedback = { key: 'fb.pretestBack', tone: 'info' }; return; }
      S.completed[LEVELS[li].id] = true;
    }
    if (S.mastery[lv.id] === 'needs_repair') {
      S.retake = S.retake || {}; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1;
      // Onarım zorunlu: sonraki seviye açılmaz. Önce hatanın öğretici seviyesi, sonra aynı seviye yeni ölçülerle.
      let ri = S.repair ? LEVELS.findIndex((l) => l.id === S.repair.levelId) : -1;
      const again = S.retake[lv.id] >= 2 && S.repair; const code = S.repair?.code; // aynı ölçüm yine tutmadı: aynı atölyeye dönmek yerine ön koşula in, başka anlat
      let tg = null; if (again && lv.part !== 'exam') { tg = preTarget(S); ri = tg.li; }
      if (ri >= 0 && ri !== S.li && !S.after) {
        S.after = { retake: S.li };
        if (tg) toPre(S, tg); else { S.retake[LEVELS[ri].id] = (S.retake[LEVELS[ri].id] || 0) + 1; startLevel(S, ri); } // onarım da yeni ölçülerle
        S.feedback = again ? { key: 'fb.repairAgain', tone: 'info', vars: { title: LEVELS[ri].title }, why2: code } : { key: 'fb.repairNow', tone: 'info', vars: { title: LEVELS[ri].title }, why: code }; return;
      }
      startLevel(S, S.li); S.feedback = again ? { key: 'fb.retakeNow', tone: 'info', why2: code } : { key: 'fb.retakeNow', tone: 'info' }; return;
    }
    if (returnAfter(S)) return;
    // Kasaba hedefi: biten seviyenin binasını öğrenci kasaba haritasında boş bir arsaya kendisi yerleştirir (kalıcı)
    if (lv.part !== 'exam' && S.li + 1 < LEVELS.length && !S.town.some((b) => b.levelId === lv.id)) {
      S.unlocked = Math.max(S.unlocked, S.li + 1); S.placing = { levelId: lv.id, next: S.li + 1, model: 0, opened: lv.part === 'case' ? lv.section : null };
      S.feedback = { key: 'fb.placeBuilding', tone: 'ok' }; return;
    }
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = S.repair ? { key: 'fb.levelUpRepair', tone: 'info', vars: { title: LEVELS.find((l) => l.id === S.repair.levelId).title } } : { key: 'fb.levelUp', tone: 'ok' }; }
    else { S.done = true; S.feedback = { key: 'ending.won', tone: 'ok' }; }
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
  const canBack = (S) => !S.done && !S.reveal && level(S).part !== 'exam' && (S.w.miss || 0) >= 2 && S.basic !== S.li;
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
    S.feedback = { key: 'fb.retakeNow', tone: 'info' }; return true;
  }
  // "Biliyorum": öğretim seviyesinde iki bağımsız soruyla kendini gösteren atlar; onarım atölyesi açığı olmayana zorunlu değildir
  function canSkip(S) {
    const L = level(S); if (S.after || (S.retake && S.retake[L.id]) || S.ti !== 0 || S.si !== 0) return false;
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
      case 'stretch': { const k = [0, 1].find((q) => w.dim[q] !== st.to[q]); good.add(k == null ? 'pos-go' : `d${k}-${w.dim[k] < st.to[k] ? 'more' : 'less'}`); break; }
      case 'choice': {
        if (st.drag) {
          const [na, , nc, nd] = st.drag.notch; const c = w.cut; const txt = st.options.find((o) => o.correct).text;
          const tg = parseCut(txt, { h: st.drag.h }) || (/yatay/i.test(txt) ? { dir: 'h', at: nd } : { dir: 'v', at: w.cuts.some((q) => q.at === na) ? nc : na });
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
      case 'write': { const at = w.order.findIndex((q, k) => q !== `k${k}`); good.add(at >= 0 ? `line-${w.order[at]}` : w.order.length < st.want ? `line-k${w.order.length}` : 'save-note'); break; }
      default: break;
    }
    return good;
  }

  const DECISIVE = new Set(['pick', 'tog', 'key', 'check', 'bin', 'ver', 'lay', 'twin', 'line', 'send']);
  // Eski sürümün kaydı: görev düzeni değişti; ilerleme (açılan/biten seviye, ustalık, kasaba) korunur, seviye baştan kurulur
  function migrate(fresh, old) {
    if (!old || old.ver === fresh.ver) return old;
    if (old.ver === 7) return upgrade7(fresh, old);
    for (const k of ['completed', 'mastery', 'town', 'garden']) if (old[k] && typeof old[k] === 'object') fresh[k] = old[k];
    fresh.unlocked = Math.min(LEVELS.length - 1, Math.max(0, Number(old.unlocked) || 0));
    startLevel(fresh, Math.min(fresh.unlocked, Math.max(0, Number(old.li) || 0))); return fresh;
  }
  // Canlı sürümün (ver 7) kaydı: kaldığı görev ve adım, açılanlar, kasaba, süsler aynen; yalnız görev tanımları yenilenir
  function upgrade7(fresh, old) {
    const S = { ...old, ver: fresh.ver, gen: old.gen || {}, retake: old.retake || {}, tasks: { ...fresh.tasks } };
    LEVELS.forEach((L, li) => { if (old.tasks?.[L.id]?.[0]?.id?.startsWith('y')) retakeTasks(S, li); });
    S.li = Math.min(LEVELS.length - 1, Math.max(0, Number(S.li) || 0)); const list = S.tasks[LEVELS[S.li].id];
    S.ti = Math.min(list.length - 1, Math.max(0, Number(S.ti) || 0)); S.si = Math.min(list[S.ti].steps.length - 1, Math.max(0, Number(S.si) || 0));
    const fb = S.feedback; resetStep(S); S.feedback = fb; return S;
  }
  // Final sonrası: öğrenci kendi kasabasını süslemeyi sürdürür (kind < 0 son süsü kaldırır)
  function decorateHome(S, lot, kind) {
    const b = S.town.find((q) => q.lot === lot); if (!b || !S.done) return false;
    const list = (S.garden[b.levelId] || []).slice();
    if (kind < 0) { if (!list.length) return false; list.pop(); } else if (list.length >= 6) return false; else list.push(kind);
    S.garden[b.levelId] = list; return true;
  }
  const RULES = {
    migrate, decorateHome, preTarget,
    LEVELS, ERROR_TO_LEVEL, CONTENT: C, LEN_MM, AREA_UNITS, rect, para, tri, per, cdiv, conv, plotArea, shapeOf, parseCut, cutValid, cutsDone, cutPieces, decoSpots, shownPlot, evalExpr, exprTokens, exprJudge, exprText, wantsOperand, OP_TR,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, solved: {}, mastery: {}, retake: {}, notes: {}, built: [], done: false, events: [], hintsUsed: 0, repair: null, flash: null, okSteps: 0, seed0: seed, gen: {}, after: null, town: [], garden: {}, deco: null, placing: null, parade: null, pre: null, basic: null, ver: 8, reveal: false, made: null, est: null, stretched: null };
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
        if (S.repair && S.repair.levelId && LEVELS.findIndex((l) => l.id === S.repair.levelId) <= S.unlocked) acts.push({ id: 'repair', type: 'repair' });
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
        if (D.at[k] === D.kind) { delete D.at[k]; D.last = null; S.feedback = { key: 'fb.decoOff', tone: 'info' }; return; } // aynı süse ikinci dokunuş kaldırır
        D.at[k] = D.kind; D.last = k; S.feedback = { key: Object.keys(D.at).length === D.n ? 'fb.decoFull' : 'fb.decoOn', tone: 'info' }; return;
      }
      if (S.parade) { if (id === 'town-go') { const nx = S.parade.next; S.parade = null; startLevel(S, nx); } return; }
      if (S.placing) {
        if (/^bld-[0-2]$/.test(id)) { S.placing.model = Number(id.slice(4)); S.feedback = { key: 'fb.bld', tone: 'info' }; return; }
        if (!id.startsWith('lot-')) return;
        const k = Number(id.slice(4)); if (!(k >= 0 && k < LOTS) || !lotOpen(S, k)) return;
        const P2 = S.placing; S.town.push({ lot: k, levelId: P2.levelId, n: LEVELS.findIndex((l) => l.id === P2.levelId), m: P2.model });
        S.placing = null; S.parade = { next: P2.next, lot: k, opened: P2.opened, levelId: P2.levelId }; emit(S, { type: 'building_placed', payload: { levelId: P2.levelId, lot: k } });
        S.feedback = P2.opened ? { key: `fb.open${P2.opened}`, tone: 'ok' } : { key: 'fb.placed', tone: 'ok', vars: { n: S.town.length } }; return;
      }
      const st = step(S); const w = S.w; const T = task(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: `${GAME}-${T.id}`, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { text: content(S).hints[Math.min(S.taskHint, 3) - 1], tone: 'hint' };
        return;
      }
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
          return fail(S, st, o.error, { response: o.id });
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
          return fail(S, st, code, { response: resp, fb: !wrong && miss ? { key: 'fb.missing', vars: {} } : undefined });
        }
        case 'number': {
          if (st.rotate && !w.rot) { if (id !== 'rotate') return; w.rot = true; S.lastError = null; S.feedback = { key: 'fb.rotated', tone: 'info' }; return; }
          if (st.end === 'send') { const k = Number(id.slice(5)); const q = id.startsWith('send-') ? st.sends[k] : null; if (!q) return;
            if (q.value === st.expect) return ok(S, st, q.value, { key: 'fb.sent', tone: 'ok', vars: { v: q.value } });
            w.off.push(k); return fail(S, st, q.error, { response: q.value, generic: !q.error, fb: q.error ? undefined : missFb(st, q.value) }); }
          if (id !== 'check') return;
          if (w.value === '') { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
          if (w.value === st.expect) {
            const e0 = S.est && S.est.tid === T.id && S.est.v !== Number(w.value) && !task(S).steps.slice(S.si + 1).some((x) => x.kind === 'number') ? S.est : null;
            const m = st.rotate ? { key: 'fb.rotSame', vars: { v: w.value } } : e0 ? { key: 'fb.numberEst', vars: { v: w.value, e: e0.v, d: Math.abs(e0.v - Number(w.value)) } } : { key: 'fb.numberOk', vars: { v: w.value } };
            return ok(S, st, w.value, { ...m, tone: 'ok' });
          }
          const trap = st.traps.find((x) => x.value === w.value);
          if (trap) return fail(S, st, trap.error, { response: w.value });
          return fail(S, st, null, { response: w.value, generic: true, fb: missFb(st, w.value) });
        }
        case 'sort': {
          const bin = id.slice(4); const it = st.items[w.idx];
          if (bin === it.bin) { w.idx += 1; if (w.idx >= st.items.length) return ok(S, st, 'sorted'); S.feedback = { key: 'fb.sortOk', tone: 'ok' }; return; }
          return fail(S, st, null, { response: `${it.value}:${bin}`, pref: PREF.sort });
        }
        case 'verdict': {
          const v = id.slice(4);
          if (v === st.expect) return ok(S, st, v);
          w.off.push(v);
          return fail(S, st, null, { response: v, pref: PREF.verdict });
        }
        case 'write': {
          // Yöntem açıklaması: adım kartlarını seç ve sırala. Boş ya da eksik sıralama gönderilemez; karttaki yanılgı kendi koduyla döner.
          if (id.startsWith('line-')) { const k = id.slice(5); if (!st.cards.some((q) => q.id === k)) return; if (w.order.includes(k)) w.order = w.order.filter((q) => q !== k); else if (w.order.length < st.want) w.order = [...w.order, k]; S.lastError = null; return; }
          if (id !== 'save-note' || w.order.length !== st.want) return;
          const resp = w.order.join(','); const bad = st.cards.find((q) => q.error && w.order.includes(q.id));
          if (bad) { w.order = w.order.filter((q) => q !== bad.id); return fail(S, st, bad.error, { response: resp }); }
          if (w.order.some((q, k) => q !== `k${k}`)) return fail(S, st, null, { response: resp, generic: true, fb: { key: 'fb.order' } });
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
