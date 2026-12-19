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
  // "Dikey kesim (soldan 5 m)" → {dir:'v', at:5}; "Yatay kesim (alttan 3 m)" → {dir:'h', at: h-3} (şekil koordinatı, üst = 0)
  function parseCut(text, p) {
    let m;
    if ((m = String(text).match(/^(?:Tek )?dikey kesim \((?:soldan )?(\d+) m\)$/i))) return { dir: 'v', at: Number(m[1]) };
    if ((m = String(text).match(/^(?:Tek )?yatay kesim \(alttan (\d+) m\)$/i))) return { dir: 'h', at: p.h - Number(m[1]) };
    return null;
  }
  // Kesim her parçayı dikdörtgen yapar mı? (L çentiği sağ üstte: [a,0,c,d])
  function cutValid(d, cut) { const [a, , , nd] = d.notch; return cut.dir === 'v' ? cut.at === a : cut.at === nd; }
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
      if (x.type === 'kaydir') out.add('E_SLANT_SIDE');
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
          if (!nx || !['alan', 'sayi'].includes(nx.type)) steps.push({ ...base, id: `s${i}n`, kind: 'number', label: x.label || '', act: 'order', expect: String(plotArea(P[x.plot])), traps });
          break;
        }
        case 'karo': { // Karo Atölyesi: 1 büyük birim çerçeveyi küçük karo sıralarıyla doldur, sonra say
          const k = LEN_MM[x.big] / LEN_MM[x.small];
          steps.push({ ...base, kind: 'tile', rows: k, perRow: k, big: x.big, small: x.small, count: x.count || 1, karo: true });
          steps.push({ ...base, id: `s${i}n`, kind: 'number', label: x.label, expect: String(k * k * (x.count || 1)), traps, big: x.big, small: x.small, count: x.count || 1, karo: true });
          break;
        }
        case 'alan': steps.push({ ...base, kind: 'number', expect: String(conv(plotArea(P[x.plot]), unitArea(P[x.plot]), x.unit || unitArea(P[x.plot]))), traps }); break;
        case 'sayi': steps.push({ ...base, kind: 'number', expr: x.expr, expect: String(evalExpr(x.expr, { plots: P })), traps }); break;
        case 'donusum': steps.push({ ...base, kind: 'number', value: x.value, from: x.from, to: x.to, expect: String(conv(x.value, x.from, x.to)), traps }); break;
        case 'secim': case 'kesim': {
          const st = { ...base, kind: 'choice', cut: x.type === 'kesim', options: x.options.map(opt) };
          const pl = P[x.plot]; const right = x.options.find((o) => o.correct);
          // Kesim Bandı (sürükleme): L parselde doğru kesim konumsalsa öğrenci şeridi kenar boyunca 1 m adımlarla sürükler; sonuç = cevap
          if (st.cut && pl && pl.shape === 'L' && right && parseCut(right.text, pl)) st.drag = { w: pl.w, h: pl.h, notch: shapeOf(pl).notch, unit: pl.unit, cuts: x.options.map((o) => ({ id: o.id, error: o.error || null, at: parseCut(o.text, pl) })).filter((o) => o.at) };
          // Parseli döndür: önce dünyada gerçekten döndürülür, sonra etkisi seçilir
          if (x.act === 'rotate') st.rotate = true;
          steps.push(st); break;
        }
        case 'coklu_secim': steps.push({ ...base, kind: 'multi', options: x.options.map(opt) }); break;
        case 'tanilama': // Denetim Masası: iki fiş; hatalı olanı seç (doğru fişi hatalı sanmak = aynı yanılgı → içerik kodu)
          steps.push({ ...base, kind: 'choice', inspect: true, expr: x.expr, slips: x.solutions.map((s) => ({ by: s.by, value: s.value, work: s.work })),
            options: x.solutions.map((s) => ({ id: s.by === 'Sarı Kask' ? 'sari' : 'mavi', text: s.by, correct: s.by === x.wrong, error: s.by === x.wrong ? null : x.error })) });
          break;
        case 'kaydir': // Kaydırma Kızağı: tabana DİK kesip kaydır → dikdörtgen b × h; eğik kenar boyunca kesmek dikdörtgen vermez
          steps.push({ ...base, kind: 'choice', shear: true, answer: x.answer, options: [{ id: 'dik', text: 'dik', correct: true, error: null }, { id: 'egik', text: 'egik', correct: false, error: 'E_SLANT_SIDE' }] });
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
        case 'yazma': steps.push({ ...base, kind: 'write', example: x.example, rubric: c.rubric || [] }); break;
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
    for (const st of T.steps) if (st.kind === 'choice' && !st.inspect && !st.shear) st.options = shuffle(t, st.options);
    for (const st of T.steps) if (st.kind === 'sort') st.items = shuffle(t, st.items);
    return T;
  }
  function buildTasks(t) {
    const tasks = {};
    for (const L of LEVELS) tasks[L.id] = L.taskIds.map((tid) => buildTask(t, tid));
    return tasks;
  }
  // Yeniden ölçüm havuzu: aynı içerik seviyesinin öbür oyun seviyelerindeki görevler; yoksa önceki iki ustalık seviyesi.
  function retakePool(li) {
    const L = LEVELS[li]; const own = new Set(L.taskIds);
    let ids = LEVELS.filter((x) => x.id !== L.id && x.content === L.content && x.part !== 'exam').flatMap((x) => x.taskIds);
    if (!ids.length) ids = LEVELS.slice(0, li).filter((x) => x.part === 'master' || x.part === 'case').slice(-3).flatMap((x) => x.taskIds);
    return ids.filter((x) => !own.has(x));
  }
  // ------------------------------------------------------------ yeni ölçüm görevi üreteci
  // Onarımdan sonra seviye, görülmemiş ölçülerle yeniden ölçülür: seviyenin şablonundan (parsel biçimi / ters problem) tohumla
  // yeni boyut üretilir; cevap ve tuzaklar kural motorunda (plotArea / evalExpr) hesaplanır. Özgün içeriktir, MEB sorusu değildir.
  const PLACES = ['fırın bahçesi', 'okul bahçesi', 'oyun parkı', 'pazar yeri', 'otopark', 'kütüphane avlusu', 'spor sahası', 'bostan'];
  function templateOf(L) {
    for (const tid of L.taskIds) {
      const c = C.tasks[tid]; const fl = flat(c.interaction);
      const p = c.plots && Object.values(c.plots)[0];
      if (fl.some((x) => x.act === 'resize') && p && p.shape === 'rect') return 'inverse';
      if (p && ['rect', 'L', 'pool', 'tri', 'para'].includes(p.shape)) return p.shape;
    }
    return null;
  }
  function genTask(rnd, L, k, n) {
    const kind = templateOf(L); if (!kind) return null;
    const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    const place = PLACES[ri(0, PLACES.length - 1)]; const id = `y${L.n}-${k}-${n}`;
    const trap = (value, error, answer) => (value !== answer ? { value, error } : null);
    let plots, steps, question;
    if (kind === 'rect' || kind === 'inverse') {
      let w = ri(6, 14), h = ri(3, 11); if (w === h) h = h > 3 ? h - 1 : h + 2;
      plots = { p1: { shape: 'rect', w, h, unit: 'm' } }; const A = w * h;
      if (kind === 'inverse') {
        question = `Yeni ölçüm: ${place} ${A} m² olacak; bir kenarı ${w} m. Kazığı sürükleyerek diğer kenarı bul.`;
        steps = [{ type: 'sayi', label: 'Eksik kenar (m)', act: 'resize', plot: 'p1', expr: `A('p1') / ${w}`, traps: [trap(A - w, 'E_INVERSE', h), trap(A * w, 'E_INVERSE', h)].filter(Boolean) }];
      } else {
        question = `Yeni ölçüm: ${place} ${w} m × ${h} m. Çim siparişini m² olarak yaz.`;
        steps = [{ type: 'alan', label: 'Çim siparişi (m²)', act: 'order', plot: 'p1', traps: [trap(2 * (w + h), 'E_PERIMETER', A), trap(w + h, 'E_ADD_SIDES', A)].filter(Boolean) }];
      }
    } else if (kind === 'L') {
      const w = ri(8, 14), h = ri(6, 10), nw = ri(2, w - 4), nh = ri(2, h - 3);
      plots = { p1: { shape: 'L', w, h, nw, nh, unit: 'm' } }; const A = w * h - nw * nh;
      const wrong = [1, 2, 3, w - nw - 2, w - nw + 1].find((x) => x > 0 && x < w && x !== w - nw);
      question = `Yeni ölçüm: ${place} L biçiminde: ${w} m × ${h} m'lik dikdörtgenin sağ üst köşesinden ${nw} m × ${nh} m'lik parça yol olmuş. Parseli iki dikdörtgene kes, sonra toplam alanı yaz.`;
      steps = [{ type: 'kesim', label: 'Kesim', act: 'cut', plot: 'p1', options: [{ id: 'a', text: `Dikey kesim (soldan ${w - nw} m)`, correct: true }, { id: 'b', text: `Dikey kesim (soldan ${wrong} m)`, error: 'E_BAD_CUT' }] },
        { type: 'alan', label: 'Toplam alan (m²)', act: 'order', plot: 'p1', traps: [trap(w * h, 'E_BOUNDING_BOX', A), trap((w - nw) * h, 'E_PIECE_ONLY', A), trap((w - nw) * h + w * (h - nh), 'E_OVERLAP', A)].filter(Boolean) }];
    } else if (kind === 'pool') {
      const w = ri(10, 18), h = ri(8, 13), nw = ri(2, w - 6), nh = ri(2, h - 5);
      plots = { p1: { shape: 'pool', w, h, nw, nh, unit: 'm' } }; const A = w * h - nw * nh;
      question = `Yeni ölçüm: ${place} ${w} m × ${h} m; ortasında ${nw} m × ${nh} m havuz var. Havuzun üstüne çim olmaz. Çim alanını yaz.`;
      steps = [{ type: 'alan', label: 'Çim alanı (m²)', act: 'order', plot: 'p1', traps: [trap(w * h, 'E_HOLE_IGNORED', A), trap(w * h + nw * nh, 'E_HOLE_ADDED', A)].filter(Boolean) }];
    } else if (kind === 'tri') {
      let b = ri(4, 14), h = ri(3, 10); if ((b * h) % 2) b += 1;
      plots = { p1: { shape: 'tri', b, h, unit: 'm' } }; const A = (b * h) / 2;
      question = `Yeni ölçüm: ${place} köşesinde üçgen çiçeklik; tabanı ${b} m, yüksekliği ${h} m. Üçgenin alanını yaz.`;
      steps = [{ type: 'alan', label: 'Alan (m²)', act: 'order', plot: 'p1', traps: [trap(b * h, 'E_NO_HALF', A), trap(b + h, 'E_ADD_SIDES', A)].filter(Boolean) }];
    } else if (kind === 'para') {
      const [o, h, s] = [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13]][ri(0, 4)]; const b = ri(6, 14);
      plots = { p1: { shape: 'para', b, h, s, unit: 'm' } }; const A = b * h; void o;
      question = `Yeni ölçüm: ${place} paralelkenar biçiminde; tabanı ${b} m, eğik kenarı ${s} m, yüksekliği ${h} m. Alanını yaz.`;
      steps = [{ type: 'alan', label: 'Alan (m²)', act: 'order', plot: 'p1', traps: [trap(b * s, 'E_SLANT_SIDE', A), trap(2 * (b + s), 'E_PERIMETER', A)].filter(Boolean) }];
    }
    const base = C.tasks[L.taskIds[0]];
    return { id, gen: true, level: L.content, phase: 'independent', title: `Yeni Ölçüm ${n + 1}: ${place[0].toLocaleUpperCase('tr')}${place.slice(1)}`, question, plots,
      interaction: { type: 'adimli', steps }, help: base.help, hints: [], feedback: {}, source: { kind: 'generated' } };
  }
  function retakeTasks(S, li) { // hatadan sonra aynı seviyeye dönüşte farklı görevler: önce şablondan üretilmiş yeni ölçüler, yoksa görülmemiş görev havuzu
    const L = LEVELS[li]; const k = S.retake[L.id]; const pool = retakePool(li); const n = L.taskIds.length;
    let seed = ((S.seed0 || 1) * 31 + k * 7919 + li * 104729) >>> 0;
    const t = { rand: () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; } };
    if (L.part !== 'exam' && templateOf(L)) {
      S.gen = S.gen || {}; const out = [];
      for (let i = 0; i < n; i++) { const c = genTask(t.rand, L, k, i); if (!c) break; S.gen[c.id] = c; out.push(buildTask(t, c.id, c)); }
      if (out.length === n) { S.tasks[L.id] = out; return; }
    }
    if (!pool.length) return;
    const start = ((k - 1) * n) % pool.length; const ids = [];
    for (let i = 0; ids.length < n && i < pool.length; i++) ids.push(pool[(start + i) % pool.length]);
    for (const x of L.taskIds) if (ids.length < n && !ids.includes(x)) ids.push(x);
    S.tasks[L.id] = ids.map((tid) => buildTask(t, tid));
  }

  // ------------------------------------------------------------ motor
  const LOTS = 36; // kasaba haritası: 4 sıra × 9 arsa
  // kasaba merkezden büyür: boş arsa, var olan bir binanın yanındaysa seçilebilir (ilk bina merkezdeki 6 arsadan birine)
  const lotOpen = (S, k) => {
    if (S.town.some((b) => b.lot === k)) return false;
    if (!S.town.length) return [12, 13, 14, 21, 22, 23].includes(k);
    const col = k % 9; const nb = [k - 9, k + 9, col > 0 ? k - 1 : -1, col < 8 ? k + 1 : -1];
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
    if (st && st.drag) S.w.cut = { dir: 'v', at: 1 };
    if (st && st.rotate) S.w.rot = false;
  }
  function resetTask(S) { S.si = 0; S.taskHint = 0; S.taskWrong = false; resetStep(S); }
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
    const own = extra.generic ? null : content(S).feedback?.[c];
    S.feedback = extra.fb ? { ...extra.fb, tone: 'warn', code: c } : own ? { text: own, tone: 'warn', code: c } : { key: `why.${c}`, tone: 'warn', code: c };
    S.lastError = { code: c, step: st.id, response: extra.response ?? '', n: (S.lastError?.n || 0) + 1 };
    S.flash = { kind: 'warn', code: c, n: S.flash?.n + 1 || 1 };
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
    if (S.ti + 1 < S.tasks[level(S).id].length) { S.ti += 1; resetTask(S); S.feedback = { key: 'fb.nextTask', tone: 'ok' }; return; }
    const lv = level(S);
    S.completed[lv.id] = true;
    emit(S, { type: 'level_completed', payload: { levelId: lv.id, phase: lv.phase, tasksTotal: run.total, tasksCorrect: run.correct, tasksIndependentCorrect: run.independent } });
    if (lv.part === 'learn') emit(S, { type: 'tutorial_completed', payload: { levelId: lv.id } });
    // Ustalık: bağımsız ve hatasız iki farklı görev. Hata varsa onarım önerisi (en sık hata → öğretici seviye), sonra farklı görevlerle yeniden ölçüm.
    const errs = Object.entries(run.errors).sort((a, b) => b[1] - a[1]);
    S.mastery[lv.id] = INDEPENDENT.has(lv.phase) ? (run.independent === run.total && run.total >= 2 ? 'mastered' : 'needs_repair') : S.mastery[lv.id] || null;
    S.repair = INDEPENDENT.has(lv.phase) && errs.length ? { code: errs[0][0], levelId: ERROR_TO_LEVEL[errs[0][0]] } : null;
    if (S.mastery[lv.id] === 'needs_repair') {
      S.retake = S.retake || {}; S.retake[lv.id] = (S.retake[lv.id] || 0) + 1;
      // Onarım zorunlu: sonraki seviye açılmaz. Önce hatanın öğretici seviyesi, sonra aynı seviye yeni ölçülerle.
      const ri = S.repair ? LEVELS.findIndex((l) => l.id === S.repair.levelId) : -1;
      if (ri >= 0 && ri !== S.li && !S.after) { S.after = { retake: S.li }; S.retake[LEVELS[ri].id] = (S.retake[LEVELS[ri].id] || 0) + 1; startLevel(S, ri); /* onarım da yeni ölçülerle */ S.feedback = { key: 'fb.repairNow', tone: 'info', vars: { title: LEVELS[ri].title } }; return; }
      startLevel(S, S.li); S.feedback = { key: 'fb.retakeNow', tone: 'info' }; return;
    }
    if (S.after && S.after.retake != null && S.after.retake !== S.li) { const r = S.after.retake; S.after = null; startLevel(S, r); S.feedback = { key: 'fb.retakeNow', tone: 'info' }; return; }
    if (S.after && S.after.retake === S.li) S.after = null;
    // Kasaba hedefi: biten seviyenin binasını öğrenci kasaba haritasında boş bir arsaya kendisi yerleştirir (kalıcı)
    if (lv.part !== 'exam' && S.li + 1 < LEVELS.length && !S.town.some((b) => b.levelId === lv.id)) {
      S.unlocked = Math.max(S.unlocked, S.li + 1); S.placing = { levelId: lv.id, next: S.li + 1 };
      S.feedback = { key: 'fb.placeBuilding', tone: 'ok' }; return;
    }
    if (S.li + 1 < LEVELS.length) { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = S.repair ? { key: 'fb.levelUpRepair', tone: 'info', vars: { title: LEVELS.find((l) => l.id === S.repair.levelId).title } } : { key: 'fb.levelUp', tone: 'ok' }; }
    else { S.done = true; S.feedback = { key: 'ending.won', tone: 'ok' }; }
  }
  function advanceStep(S) {
    if (S.si + 1 < task(S).steps.length) { S.si += 1; resetStep(S); return; }
    finishTask(S);
  }

  // ------------------------------------------------------------ doğru eylemler (tanık, etiket, test)
  function goodActions(S) {
    const good = new Set();
    if (S.done) return good;
    if (S.placing) { for (let k = 0; k < LOTS; k++) if (lotOpen(S, k)) { good.add(`lot-${k}`); break; } return good; }
    const st = step(S); const w = S.w;
    switch (st.kind) {
      case 'tile': good.add('lay-row'); break;
      case 'twin': good.add('twin'); break;
      case 'choice': {
        if (st.rotate && !w.rot) { good.add('rotate'); break; }
        if (st.drag) {
          const tg = parseCut(st.options.find((o) => o.correct).text, { h: st.drag.h }); const c = w.cut;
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
        const v = w.value; const target = st.expect;
        if (v === target) good.add('check'); else good.add(target.startsWith(v) ? `key-${target[v.length]}` : 'key-del');
        break;
      }
      case 'sort': good.add(`bin-${st.items[w.idx].bin}`); break;
      case 'verdict': good.add(`ver-${st.expect}`); break;
      case 'write': good.add('save-note'); break;
      default: break;
    }
    return good;
  }

  const DECISIVE = new Set(['pick', 'tog', 'key', 'check', 'bin', 'ver', 'lay', 'twin']);
  const RULES = {
    LEVELS, ERROR_TO_LEVEL, CONTENT: C, LEN_MM, AREA_UNITS, rect, para, tri, per, cdiv, conv, plotArea, shapeOf, parseCut, cutValid, evalExpr,
    init(seed, t) {
      const S = { tasks: buildTasks(t), li: 0, ti: 0, si: 0, unlocked: 0, served: 0, errors: {}, completed: {}, solved: {}, mastery: {}, retake: {}, notes: {}, built: [], done: false, events: [], hintsUsed: 0, repair: null, flash: null, okSteps: 0, seed0: seed, gen: {}, after: null, town: [], placing: null };
      startLevel(S, 0);
      S.events = [];
      return S;
    },
    actions(S) {
      const acts = [];
      if (S.placing && !S.done) { for (let k = 0; k < LOTS; k++) if (lotOpen(S, k)) acts.push({ id: `lot-${k}`, type: 'lot' }); acts.push({ id: 'listen', type: 'listen', idle: true }); return acts; }
      if (!S.done) {
        const st = step(S); const w = S.w;
        const keypad = () => { for (let k = 0; k <= 9; k++) acts.push({ id: `key-${k}`, type: 'key' }); acts.push({ id: 'key-del', type: 'key' }); };
        switch (st.kind) {
          case 'tile': acts.push({ id: 'lay-row', type: 'lay' }); break;
          case 'twin': acts.push({ id: 'twin', type: 'twin' }); break;
          case 'choice':
            if (st.rotate && !w.rot) { acts.push({ id: 'rotate', type: 'rotate' }); break; }
            if (st.drag) { for (const id of ['cut-less', 'cut-more', 'cut-turn', 'cut-go']) acts.push({ id, type: 'cut' }); break; }
            for (const o of st.options) if (!w.off.includes(o.id)) acts.push({ id: `pick-${o.id}`, type: 'pick' }); break;
          case 'multi': for (const o of st.options) acts.push({ id: `tog-${o.id}`, type: 'tog' }); acts.push({ id: 'check', type: 'check' }); break;
          case 'number': keypad(); if (NUDGE.has(st.act)) { acts.push({ id: 'nudge-up', type: 'nudge' }); acts.push({ id: 'nudge-down', type: 'nudge' }); } acts.push({ id: 'check', type: 'check' }); break;
          case 'sort': for (const b of st.bins) acts.push({ id: `bin-${b.id}`, type: 'bin' }); break;
          case 'verdict': for (const v of ['her_zaman', 'bazen', 'hicbir_zaman']) if (!w.off.includes(v)) acts.push({ id: `ver-${v}`, type: 'ver' }); break;
          case 'write': if (!independent(S)) acts.push({ id: 'example-note', type: 'note' }); acts.push({ id: 'save-note', type: 'note' }); break;
          default: break;
        }
        if (S.taskHint < maxHint(S)) acts.push({ id: 'hint', type: 'hint' });
        const L = level(S);
        if (L.part === 'learn' && !S.after && !(S.retake && S.retake[L.id]) && S.ti === 0 && S.si === 0 && LEVELS[S.li + 1]?.part === 'master') acts.push({ id: 'skip', type: 'skip' });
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
      if (S.placing) {
        if (!id.startsWith('lot-')) return;
        const k = Number(id.slice(4)); if (!(k >= 0 && k < LOTS) || !lotOpen(S, k)) return;
        const P2 = S.placing; S.town.push({ lot: k, levelId: P2.levelId, n: LEVELS.findIndex((l) => l.id === P2.levelId) });
        S.placing = null; emit(S, { type: 'building_placed', payload: { levelId: P2.levelId, lot: k } });
        startLevel(S, P2.next); S.feedback = { key: 'fb.placed', tone: 'ok', vars: { n: S.town.length } }; return;
      }
      const st = step(S); const w = S.w; const T = task(S);
      if (id === 'hint') {
        S.taskHint += 1; S.hintsUsed += 1;
        emit(S, { type: 'hint_used', payload: { levelId: level(S).id, taskId: `${GAME}-${T.id}`, hintLevel: Math.min(3, S.taskHint) } });
        S.feedback = { text: content(S).hints[Math.min(S.taskHint, 3) - 1], tone: 'hint' };
        return;
      }
      if (id === 'skip') { S.unlocked = Math.max(S.unlocked, S.li + 1); startLevel(S, S.li + 1); S.feedback = { key: 'fb.skip', tone: 'info' }; return; }
      if (id === 'repair') { const li = LEVELS.findIndex((l) => l.id === S.repair.levelId); S.repair = null; startLevel(S, li); return; }
      if (id.startsWith('key-')) { w.value = id === 'key-del' ? w.value.slice(0, -1) : (w.value + id.slice(4)).replace(/^0+(?=\d)/, '').slice(0, 9); S.lastError = null; return; }
      if (id === 'nudge-up' || id === 'nudge-down') { const v = Math.max(0, Math.min(999, (Number(w.value) || 0) + (id === 'nudge-up' ? 1 : -1))); w.value = v ? String(v) : ''; S.lastError = null; return; }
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
        case 'twin': if (id === 'twin') return ok(S, st, 'twin', { key: 'fb.twinOk', tone: 'ok', vars: { b: st.answer[0], h: st.answer[1] } }); return;
        case 'choice': {
          if (st.rotate && !w.rot) { if (id !== 'rotate') return; w.rot = true; S.lastError = null; S.feedback = { key: 'fb.rotated', tone: 'info' }; return; }
          if (st.drag) {
            const d = st.drag; const c = w.cut; const max = (c.dir === 'v' ? d.w : d.h) - 1;
            if (id === 'cut-less' || id === 'cut-more') { c.at = Math.max(1, Math.min(max, c.at + (id === 'cut-more' ? 1 : -1))); S.lastError = null; return; }
            if (id === 'cut-turn') { c.dir = c.dir === 'v' ? 'h' : 'v'; c.at = Math.max(1, Math.min((c.dir === 'v' ? d.w : d.h) - 1, c.at)); S.lastError = null; return; }
            if (id !== 'cut-go') return;
            const resp = `${c.dir}${c.at}`;
            if (cutValid(d, c)) { S.cutMade = { tid: task(S).id, dir: c.dir, at: c.at }; return ok(S, st, resp); }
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
          if (id !== 'check') return;
          if (w.value === '') { S.feedback = { key: 'fb.empty', tone: 'info' }; return; }
          if (w.value === st.expect) return ok(S, st, w.value, { key: 'fb.numberOk', tone: 'ok', vars: { v: w.value } });
          const trap = st.traps.find((x) => x.value === w.value);
          if (trap) return fail(S, st, trap.error, { response: w.value });
          const v = Number(w.value); const e = Number(st.expect);
          return fail(S, st, null, { response: w.value, generic: true, fb: { key: v < e ? 'fb.tooSmall' : 'fb.tooBig', vars: { v } } });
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
          // Yazı yalnız cihazda kalır (main.js yerel alan); kurallar metni görmez, köprüye gönderilmez; otomatik puanlanmaz (yetişkin rubriği).
          if (id === 'example-note') { w.example = true; S.feedback = { key: 'fb.example', tone: 'info', vars: { text: st.example } }; return; }
          if (id === 'save-note') { S.notes[`${T.id}:${st.id}`] = 'saved'; S.feedback = { key: 'fb.noteSaved', tone: 'ok' }; advanceStep(S); return; }
          return;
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
    jumpTo(S, li) {
      if (!(li >= 0 && li < LEVELS.length) || li > S.unlocked) return false;
      S.events = []; S.done = false; S.placing = null; startLevel(S, li); return true;
    },
    level, task, step, content, independent, maxHint,
  };
  window.GAME_RULES = RULES;
})();
