// Saf kurallar (DOM ve Phaser yok). Bütün ağırlıklar binde birlik kg cinsinden TAM SAYIDIR: 0,3 kg = 300.
// Kural tek cümle: aynı ağırlıktaki iki meyve birleşir. Yeni meyve, aynı ağırlıkta bir meyve varsa ona
// kendiliğinden yuvarlanıp onunla da birleşir (zincir; ödül, kanıt değil). Sipariş ağırlığı doğunca zincir durur.
// Sipariş her zaman kasada hazır OLMAYAN bir ağırlıktır: meyveleri tek tek teraziye denemek satış yaptırmaz.
(() => {
  'use strict';
  const FILL = 14, LIGHT = 10, MAX = 18; // kasa dolu başlar; dolunca yeni meyve atılamaz (yenilgi yok)
  const LEVELS = [
    { id: 'G06-01-09-L01', phase: 'model', cards: 2, help: 2, kinds: ['d', 'z', 'f'], rungs: [1, 1, 2], distinct: true, n: 2, need: 0, slips: 5, fixed: true, pool: [[400, 'd'], [60, 'f'], [200, 'd'], [80, 'f'], [600, 'd'], [120, 'f']] },
    { id: 'G06-01-09-L02', phase: 'guided', cards: 1, help: 1, kinds: ['d', 'z', 'f', 'w'], rungs: [1, 1, 2, 4], n: 3, need: 0, slips: 5, dials: true, fixed: true, pool: [[800, 'w'], [400, 'h'], [120, 'f'], [240, 'w'], [40, 'f'], [360, 'h'], [1200, 'w'], [640, 'd']] },
    { id: 'G06-01-09-L03', phase: 'independent', cards: 1, help: 0, kinds: ['d', 'z', 'f', 'w'], basket: true, line: true, n: 4, need: 3, slips: 2 },
    { id: 'G06-01-09-L04', phase: 'transfer', cards: 1, help: 0, kinds: ['d', 'z', 'f', 'w'], basket: true, tally: true, n: 4, need: 3, slips: 2 },
  ];
  // Aktarım sepetleri: tek meyve yetmez, birkaç meyve tartıda toplanır. Her listede istenen toplama giden TEK yol vardır (test denetler).
  const BASKETS = [
    { v: 305, k: 'w', sol: [300, 5], extra: [30, 50, 2, 4, 20, 40, 7, 6, 70, 45] },
    { v: 1040, k: 'd', sol: [1000, 40], extra: [100, 400, 5, 9, 7, 4, 200, 45, 50, 70] },
    { v: 620, k: 'f', sol: [600, 20], extra: [60, 200, 8, 70, 9, 6, 100, 30, 90, 45] },
    { v: 235, k: 'w', sol: [200, 30, 5], extra: [20, 300, 50, 7, 70, 2, 4, 100, 350, 400] },
    { v: 508, k: 'f', sol: [500, 8], extra: [50, 80, 400, 1000, 5, 14, 200, 4, 70, 800] },
    { v: 1203, k: 'w', sol: [1000, 200, 3], extra: [100, 20, 30, 400, 4, 35, 9, 350, 7] },
    { v: 450, k: 'd', sol: [400, 50], extra: [40, 5, 80, 20, 14, 8, 9, 90, 200, 1000] },
    { v: 72, k: 'f', sol: [70, 2], extra: [7, 20, 6, 80, 15, 8, 200, 4, 90, 100] },
    { v: 1006, k: 'z', sol: [1000, 6], extra: [100, 60, 40, 30, 350, 400, 7, 70, 45, 2] },
    { v: 830, k: 'w', sol: [800, 30], extra: [80, 300, 60, 14, 350, 1000, 6, 8, 45, 7] },
    // Basamak devirli sepetler: on yüzde birlik bir onda birlik eder (10/100 = 1/10).
    { v: 100, k: 'f', sol: [60, 40], extra: [6, 4, 600, 400, 1000, 10, 5, 7, 200, 300] },
    { v: 1000, k: 'd', sol: [600, 400], extra: [60, 40, 100, 20, 30, 5, 7, 9, 90, 45] },
    { v: 10, k: 'd', sol: [6, 4], extra: [60, 40, 100, 1, 20, 30, 7, 200, 300, 90] },
    { v: 300, k: 'w', sol: [250, 50], extra: [25, 5, 500, 30, 7, 200, 9, 90, 800, 600] },
    { v: 420, k: 'd', sol: [350, 70], extra: [35, 7, 700, 42, 20, 30, 200, 9, 90, 800] },
    { v: 1100, k: 'd', sol: [700, 400], extra: [70, 40, 110, 20, 30, 5, 7, 9, 90, 45] },
    { v: 500, k: 'f', sol: [380, 120], extra: [38, 12, 1200, 50, 30, 5, 7, 200, 9, 800] },
    { v: 1050, k: 'd', sol: [980, 70], extra: [98, 7, 700, 105, 20, 30, 5, 200, 9, 600] },
    { v: 201, k: 'd', sol: [195, 6], extra: [1950, 60, 20, 30, 5, 7, 200, 300, 9, 45] },
    { v: 800, k: 'd', sol: [450, 350], extra: [45, 35, 80, 20, 30, 5, 7, 9, 90, 15] },
  ];
  // Vitrin dizileri: her dizide aynı rakamlar başka basamaklarda durur; yazılışlar karışıktır.
  const LINES = [
    [[300, 'f'], [250, 'd'], [30, 'z'], [209, 'd'], [1200, 'w']],
    [[500, 'w'], [45, 'd'], [405, 'f'], [450, 'z'], [54, 'f']],
    [[70, 'f'], [700, 'd'], [7, 'w'], [170, 'z'], [107, 'd']],
    [[1040, 'd'], [1004, 'f'], [140, 'z'], [1400, 'w'], [104, 'd']],
    [[80, 'z'], [8, 'f'], [808, 'd'], [88, 'w'], [800, 'f']],
    [[250, 'f'], [205, 'd'], [25, 'w'], [520, 'z'], [52, 'f']],
    [[900, 'w'], [99, 'd'], [909, 'f'], [9, 'd'], [990, 'z']],
    [[600, 'f'], [66, 'd'], [606, 'd'], [660, 'w'], [6, 'f']],
  ];
  // Bir sepetin doğru çözümünde herhangi bir basamağın toplamı 10'u geçiyor mu (devir var mı)?
  // Basamak bozma: hangi basamaklarda on birlik birikip bir üst basamağa geçer (3 binde, 2 yüzde, 1 onda).
  function exchanges(weights) {
    const d = [0, 0, 0, 0], out = [];
    for (const w of weights) digits(w).forEach((v, i) => { d[i] += v; });
    for (let i = 3; i > 0; i--) if (d[i] >= 10) { out.push(i); d[i - 1] += Math.floor(d[i] / 10); }
    return out;
  }
  const carries = (b) => exchanges(b.sol).length > 0;
  // Soldan okununca iki sayının ilk ayrıldığı basamak (0 tam … 3 binde); eşitse -1.
  const firstDiff = (a, b) => { const x = digits(a), y = digits(b); return x.findIndex((v, i) => v !== y[i]); };
  const INDEP = new Set(['independent', 'transfer']);
  const ERROR_TO_LEVEL = { E_PLACE: 'G06-01-09-L01', E_OTHER: 'G06-01-09-L01', E_PART: 'G06-01-09-L02', E_SUM: 'G06-01-09-L04', E_ORDER: 'G06-01-09-L01' };

  // --- sayı yazımları (yalnız tam sayı aritmetiği)
  const dec = (t, places = 0) => {
    let f = String(t % 1000).padStart(3, '0').replace(/0+$/, '');
    while (f.length < places) f += '0';
    return String(Math.floor(t / 1000)) + (f ? ',' + f : '');
  };
  const den = (t) => (t % 100 === 0 ? 10 : t % 10 === 0 ? 100 : 1000);
  const PLACE = { 10: 'onda', 100: 'yüzde', 1000: 'binde' };
  const fraction = (t) => ({ n: t / (1000 / den(t)), d: den(t) });
  // Ders dilindeki okunuş: 0,05 → "yüzde beş", 1,04 → "bir tam yüzde dört".
  const ONE = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], TEN = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const say = (n) => [n >= 200 ? ONE[Math.floor(n / 100)] : '', n >= 100 ? 'yüz' : '', TEN[Math.floor(n / 10) % 10], ONE[n % 10]].filter(Boolean).join(' ') || 'sıfır';
  const words = (t) => {
    if (t >= 1000) return `${say(Math.floor(t / 1000))} tam` + (t % 1000 ? ` ${words(t % 1000)}` : '');
    const q = fraction(t);
    return `${PLACE[q.d]} ${say(q.n)}`;
  };
  // [birler, onda birler, yüzde birler, binde birler]
  const digits = (t) => [Math.floor(t / 1000), Math.floor(t / 100) % 10, Math.floor(t / 10) % 10, t % 10];
  // Meyve etiketi: k = yazım türü. 'h' yüzlük kart (görünüm kareleri boyar).
  function write(t, k) {
    const places = dec(t).split(',')[1]?.length || 0;
    if (k === 'z') return dec(t, Math.min(3, places + 1));
    if (k === 'zz') return dec(t, 3);
    if (k === 'f') { const q = fraction(t); return `${q.n}/${q.d}`; }
    if (k === 'w') return words(t);
    if (k === 'h') return `${t / 10}/100`;
    return dec(t);
  }
  const fits = (t, k) => (k === 'h' ? t < 1000 && t % 10 === 0 : k === 'z' ? (dec(t).split(',')[1]?.length || 0) < 3 : k === 'zz' ? t % 100 === 0 : true);

  function hash(...n) { let a = n.reduce((h, x) => Math.imul(h ^ (x + 0x9e3779b9), 0x85ebca6b) >>> 0, 11) >>> 0; a ^= a >>> 15; a = Math.imul(a, 0x2c1b3c6d) >>> 0; a ^= a >>> 13; return (Math.imul(a, 0x297a2d39) >>> 0); }
  const roll = (s, n) => hash(s.seed, s.li, s.visits[LEVELS[s.li].id] || 0, ++s.rolls) % n;
  const shuffle = (s, list) => { const o = list.slice(); for (let i = o.length - 1; i > 0; i--) { const j = roll(s, i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };

  const level = (s) => LEVELS[s.li];
  const order = (s) => s.tasks[s.ti] || null;
  const item = (s, id) => s.items.find((x) => x.id === id);
  const held = (s) => s.items.find((x) => x.held);
  const inCrate = (s) => s.items.filter((x) => !x.held);
  const ev = (s, type, payload) => s.events.push({ type, payload: { levelId: level(s).id, ...payload } });
  const taskId = (s) => `${level(s).id}-${order(s).v}-${order(s).k}-${s.ti}-${s.tries}`;

  // Yazım türü seç: siparişin yazımı ile aynı görünmesin, aynı ağırlıktaki meyvelerle de mümkünse aynı olmasın.
  function kindFor(s, t) {
    const lv = level(s), o = order(s);
    let ks = lv.kinds.filter((k) => fits(t, k) && (k !== 'w' || (t < 1000 && t % 10 === 0)));
    if (o && ks.length > 1) ks = ks.filter((k) => write(t, k) !== write(o.v, o.k));
    const used = new Set([...s.items, ...(s.next ? [s.next] : [])].filter((x) => x.t === t).map((x) => write(t, x.k)));
    const fresh = ks.filter((k) => !used.has(write(t, k)));
    // Model bölümde yazılış tükenirse sözle okunuş da kullanılır: her ağırlığın en az üç ayrı görünüşü olur.
    const list = fresh.length ? fresh : lv.distinct && t < 1000 && !used.has(words(t)) && (!o || words(t) !== write(o.v, o.k)) ? ['w'] : ks.length ? ks : ['d'];
    return list[roll(s, list.length)];
  }
  // Cins (sp) ve boy (sz) ağırlıktan tamamen bağımsızdır: ikisi de ayrı kura.
  const looks = (s, t) => ({ t, k: kindFor(s, t), sp: roll(s, 8), sz: roll(s, 3) });
  function make(s, t, extra) {
    const x = { id: s.nextId++, ...looks(s, t), ...extra };
    s.items.push(x);
    return x;
  }
  // Tahterevalli ikizi: aynı rakam, başka basamak (0,3 ↔ 0,03).
  const twin = (w) => (w % 10 === 0 && w / 10 >= 5 ? w / 10 : w * 10);
  // Kasadaki üç aile (biri sipariş, ikisi çeldirici). Aile: birim u ve basamaklar (L1: u, u, 2u; L2: u, u, 2u, 4u).
  // Sipariş ailesinin birimi sipariş/çeyrek ya da sipariş/sekizdir. Üçü birbirine karışmaz.
  const unit = (s) => order(s).v / (2 * level(s).rungs[level(s).rungs.length - 1]);
  function families(s, v) {
    const r = level(s).rungs, u0 = v / (2 * r[r.length - 1]), members = (u) => r.map((m) => u * m);
    const out = [u0], taken = new Set([...members(u0), v]);
    for (const u of shuffle(s, [twin(u0), 5, 15, 25, 35, 45, 55, 65, 85, 7, 9])) {
      if (out.length === 3) break;
      if (members(u).some((w) => taken.has(w))) continue;
      out.push(u); members(u).forEach((w) => taken.add(w));
    }
    return out;
  }
  const family = (s, u) => level(s).rungs.map((m) => u * m);
  // Aileleri tamamlayan karışık meyveler: hiçbiri bir ailenin ağırlığında değildir.
  const fillers = (s, v) => [twin(v / 4), twin(v / 2), twin(v), 30, 70, 7, 35, 350, 3, 9, 600].filter((w, i, l) => w !== v && l.indexOf(w) === i && !s.families.some((u) => family(s, u).includes(w)));
  const pool = (s) => [...s.families.flatMap((u) => family(s, u)), ...fillers(s, order(s).v)];

  // Manavın elindeki ve sıradaki meyve: kasadaki ağırlıklardan rastgele biri; sipariş ailesi ötekilerden sık gelmez.
  function nextFruit(s) {
    const list = pool(s);
    let n = looks(s, list[roll(s, list.length)]);
    // Model bölümde aynı yazılışlı iki meyve olmaz: eş, görüntüden değil değerden bulunur.
    for (let i = 0; level(s).distinct && i < 30 && shownText(s, write(n.t, n.k)); i++) n = looks(s, list[roll(s, list.length)]);
    return n;
  }
  const shownText = (s, text) => s.items.some((x) => write(x.t, x.k) === text) || (!!s.next && write(s.next.t, s.next.k) === text);
  function deal(s) {
    const v = order(s).v;
    let n = s.next;
    if (!n || n.t === v) n = nextFruit(s);
    if (write(n.t, n.k) === write(v, order(s).k)) n.k = kindFor(s, n.t);
    s.items.push({ id: s.nextId++, ...n, held: true });
    s.next = nextFruit(s);
  }
  // Her siparişte kasa baştan dizilir. Yer, cins ve boy rastgeledir: hiçbiri ağırlığı ele vermez.
  function stock(s) {
    const v = order(s).v;
    s.items = []; s.next = null; s.families = families(s, v);
    const list = s.families.flatMap((u) => family(s, u)), rest = shuffle(s, fillers(s, v));
    for (const t of shuffle(s, list)) make(s, t);
    // 1. bölümün ikinci müşterisi hafif kasayla başlar; atılan meyvelerle kasa yeniden büyür.
    const fill = s.li === 0 && s.ti === 1 ? LIGHT : FILL;
    for (let i = 0; s.items.length < fill && i < 60; i++) {
      const x = { id: s.nextId, ...looks(s, rest[i % rest.length]) };
      if (level(s).distinct && shownText(s, write(x.t, x.k))) continue;
      s.nextId += 1; s.items.push(x);
    }
    s.deck = roll(s, 1000000000);
    const u = unit(s), q = shuffle(s, s.items.filter((x) => x.t === u)), c = s.items.find((x) => x.t === 2 * u);
    s.plan = { a: q[0].id, b: q[1].id, c: c.id };
    deal(s);
  }
  // Model bölümün ilk kasasında zincir gösterilir: [birinci, ikinci] meyve.
  function guide(s) {
    const p = s.plan;
    return s.li === 0 && s.ti === 0 && !s.tries && s.step === 'play' && p && item(s, p.a) && item(s, p.b) && item(s, p.c) ? [p.a, p.b] : null;
  }
  function think(s) {
    if (s.step !== 'play' || (s.li === 1 && !s.armed)) return null;
    const t = order(s).v, m = t % 100 === 0 ? 100 : t % 10 === 0 ? 10 : 1;
    const say = { v: write(t, order(s).k) + (order(s).k === 'w' ? ' kilo' : ' kg'), n: t / m, p: { 100: 'onda birlik', 10: 'yüzde birlik', 1: 'binde birlik' }[m] };
    if (s.li === 0 && (s.ti > 0 || s.tries > 0)) return { key: 'goal.think.full', ...say };
    return s.li === 1 && (s.ti === 0 || s.hinted) ? { key: 'goal.think.short', ...say } : null;
  }
  // Alt şeritteki cümle. Yanlışın açıklaması her şeyden önce gelir ve ekranda kalır.
  function message(s) {
    if (s.note) return { key: 'goal.wrong.' + (s.note.again ? 'again' : s.note.type), cls: 'bad' };
    if (s.said) return { key: 'goal.said.' + (s.said.ok ? 'ok' : 'no'), v: dec(s.said.t), cls: s.said.ok ? 'good' : 'bad' };
    if (s.lit) return { key: 'goal.lantern', cls: 'good' };
    // Yeni müşteri gelince teşekkürün yerine manavın düşüncesi görünür (teşekkürü müşterinin sevinci anlatır).
    if (s.praise?.type === 'serve' && think(s)) return think(s);
    if (s.praise) return { key: s.praise.type === 'serve' ? 'thanks' : 'goal.good.' + s.praise.type, cls: 'good' };
    if (s.step === 'basket' && s.full) return { key: 'goal.trayfull' };
    if (s.step === 'basket') return { key: level(s).line ? (order(s).down ? 'goal.line.down' : 'goal.line.up') : !s.scale.length ? 'goal.basket' : s.armed ? 'goal.bell' : 'goal.tally' };
    if (s.step === 'play') {
      if (s.full) return { key: 'goal.full' };
      if (guide(s)) return { key: s.sel === null ? 'goal.chain1' : 'goal.chain2' };
      if (level(s).dials && !s.armed) return { key: 'goal.dial' };
      if (s.sel !== null) return { key: s.hint || level(s).help === 2 ? 'goal.partner.help' : 'goal.partner' };
      // Manav ilk kılavuzlu müşteriden sonra sesli düşünür; yardım azalır: L1'de tam, L2'nin ilk müşterisinde kısa, sonra yok.
      if (think(s)) return think(s);
      return { key: s.li === 0 && !s.right ? 'goal.first' : 'goal.play' };
    }
    return { key: s.step === 'end' ? 'goal.end' : s.li0 ? 'goal.lesson2' : 'goal.lesson' };
  }

  // --- kasa geometrisi (piksel; kural değil, ama tek yerde ve sınanabilir). Koordinatlar kasanın sol üst köşesine göre.
  const SIZES = [0.9, 1, 1.1];
  const radius = (x, base) => Math.round(base * SIZES[x.sz]);
  // Dolu kasada bile yığının üstünde bir meyvelik boşluk kalacak en büyük taban yarıçap.
  function fit(w, h) {
    for (let r = 66; r > 40; r--) if (Math.ceil((MAX + 1) / Math.floor(w / (2.15 * r))) * 1.95 * r + 2.2 * r <= h) return r;
    return 40;
  }
  // Alttan yukarı dizilim; hangi meyvenin nereye geleceği yalnız kasa sayısı ve meyve numarasının karmasına bağlıdır.
  // Kasanın üstündeki raf: vitrinde yükselen (ya da alçalan) beş basamak, akşam pazarında düz tartı tepsisi.
  function shelf(i, count, w, h, down) {
    const n = Math.max(5, count), x = (w * (i + 0.5)) / n;
    if (down === undefined) return { x, y: h * 0.27 };
    return { x, y: h * (0.46 - 0.075 * (down ? 4 - i : i)) };
  }
  function layout(list, deck, w, h, base) {
    const out = {};
    // Az meyve (vitrin): genişliğe eşit aralıklarla, etiketler üst üste binmesin.
    if (list.length <= 6) {
      list.slice().sort((a, b) => hash(deck, a.id, 7) - hash(deck, b.id, 7)).forEach((it, i) => { const r = radius(it, base); out[it.id] = { x: (w * (i + 0.5)) / list.length, y: h - r, r }; });
      return out;
    }
    let x = 0, row = 0;
    for (const it of list.slice().sort((a, b) => hash(deck, a.id, 7) - hash(deck, b.id, 7))) {
      const r = radius(it, base);
      if (x + 2 * r > w + 0.5) { row += 1; x = row % 2 ? base * 0.5 : 0; }
      out[it.id] = { x: x + r, y: row ? h - row * 2.05 * base - r : h - r, r };
      x += 2 * r;
    }
    return out;
  }
  // x'ten bırakılan r yarıçaplı meyve nerede durur: düşer, değdiklerinden kayar.
  function land(x, r, others, w, h) {
    let px = Math.max(r, Math.min(w - r, x)), py = r;
    for (let i = 0; i < 600; i++) {
      const ox = px, oy = py; py = Math.min(h - r, py + 3);
      for (let k = 0; k < 6; k++) {
        for (const o of others) {
          let dx = px - o.x, dy = py - o.y; const min = r + o.r; let d = Math.hypot(dx, dy);
          if (d >= min) continue;
          if (Math.abs(dx) < 0.5) { dx = o.x > w / 2 ? -0.5 : 0.5; d = Math.hypot(dx, dy); }
          px = o.x + (dx / d) * min; py = o.y + (dy / d) * min;
        }
        px = Math.max(r, Math.min(w - r, px)); py = Math.min(h - r, py);
      }
      if (i > 3 && Math.abs(px - ox) < 0.15 && Math.abs(py - oy) < 0.15) break;
    }
    return { x: px, y: py };
  }

  function basket(s) {
    const o = order(s), lv = level(s);
    s.items = []; s.scale = []; s.next = null; s.plan = null; s.deck = roll(s, 1000000000);
    if (lv.line) { for (const [t, k] of shuffle(s, LINES[o.v])) make(s, t, { k }); return; }
    const b = BASKETS.find((x) => x.v === o.v);
    for (const t of shuffle(s, [...b.sol, ...b.extra])) make(s, t);
  }
  // Yeni sipariş: kasada hazır bulunmayan ve bu bölümde daha istenmemiş bir ağırlık (vitrinde: yeni bir dizi).
  function pickOrder(s) {
    const lv = level(s);
    const list = lv.line ? LINES.map((_, v) => ({ v, k: 'line' })) : lv.basket ? BASKETS.map((b) => ({ v: b.v, k: b.k })) : lv.pool.map(([v, k]) => ({ v, k }));
    const ready = (o) => !lv.basket && o.v === order(s)?.v;
    const past = s.history?.[lv.id] || []; // bir önceki oynayışta istenenler yeniden istenmez
    let c = list.filter((o) => !s.asked.includes(o.v) && !past.includes(o.v) && !ready(o));
    if (!c.length) c = list.filter((o) => !s.asked.includes(o.v) && !ready(o));
    if (!c.length) c = list.filter((o) => o.v !== order(s)?.v && !ready(o));
    if (!c.length) c = list.filter((o) => o.v !== order(s)?.v);
    if (lv.tally) { // 2. ve 4. sepet basamak devri ister
      const want = s.asked.length % 2 === 1, f = c.filter((o) => carries(BASKETS.find((b) => b.v === o.v)) === want);
      if (f.length) c = f;
    }
    const o = { ...(lv.fixed && s.visits[lv.id] === 1 ? c[0] : c[roll(s, c.length)]) };
    if (lv.line) o.down = roll(s, 2) === 1; // ağırdan hafife mi
    s.asked.push(o.v);
    return o;
  }

  function begin(s, li) {
    const lv = LEVELS[li];
    s.li = li; s.visits[lv.id] = (s.visits[lv.id] || 0) + 1; s.rolls = 0;
    Object.assign(s, { tasks: [], asked: [], ti: 0, tries: 0, li0: 0, step: 'lesson', items: [], next: null, scale: [], sel: null, born: null, links: [], plan: null, bounces: 0, dial: [0, 0, 0, 0], armed: false, full: false, families: [], merges: 0, quiz: null, said: null, lit: false, lanterns: 0, deck: 0, note: null, praise: null, last: null, hint: 0, hinted: false, missed: false, clean: 0, right: 0, indep: 0, wrong: [], result: null });
    open(s); s.step = 'lesson';
    ev(s, 'level_started', { phase: lv.phase });
  }
  function open(s) {
    s.sel = null; s.born = null; s.links = []; s.quiz = null; s.hint = 0; s.hinted = false; s.missed = false; s.bounces = 0; s.dial = [0, 0, 0, 0]; s.armed = false;
    s.tasks[s.ti] = pickOrder(s);
    if (level(s).basket) { s.step = 'basket'; basket(s); } else { s.step = 'play'; stock(s); }
  }
  // Yanlış tartı ya da yanlış sepet: müşteri fikrini değiştirir, başka bir ağırlık ister.
  function reorder(s) {
    s.tries += 1; s.born = null; s.links = []; s.quiz = null; s.bounces = 0; s.dial = [0, 0, 0, 0]; s.armed = false; s.sel = null;
    s.tasks[s.ti] = pickOrder(s);
    if (level(s).basket) basket(s); else stock(s);
  }
  function init(seed) {
    const s = { seed: seed || 1, visits: {}, history: {}, completed: {}, mastered: {}, unlocked: 0, events: [], done: false, nextId: 1 };
    begin(s, 0);
    return s;
  }
  // Zincir: yeni doğan meyve, aynı ağırlıktaki meyveye yuvarlanır. Sipariş ağırlığı doğunca durur.
  function chainable(s) {
    const b = s.born === null ? null : item(s, s.born);
    return b && s.step === 'play' && b.t !== order(s).v ? inCrate(s).filter((x) => x.id !== b.id && x.t === b.t) : [];
  }

  function actions(s) {
    const ids = [];
    if (s.step === 'lesson') ids.push('learn');
    if (s.step === 'play') {
      for (const x of s.items) ids.push('f-' + x.id);
      if (held(s)) ids.push('crate');
      if (s.sel !== null && (!level(s).dials || s.armed)) ids.push('scale');
      if (level(s).dials && !s.armed) { for (let i = 0; i < 4; i++) ids.push('up-' + i, 'down-' + i); ids.push('arm'); }
      for (const x of chainable(s)) ids.push('chain-' + x.id);
      if (s.quiz) s.quiz.options.forEach((_, i) => ids.push('say-' + i));
    }
    if (s.step === 'basket') {
      for (const x of s.items) ids.push('f-' + x.id);
      // Akşam pazarında toplamı önce çocuk çarklara yazar; terazi ancak o zaman gösterir ve zil çalınabilir.
      const tally = level(s).tally;
      if (tally && s.scale.length && !s.armed) { for (let i = 0; i < 4; i++) ids.push('up-' + i, 'down-' + i); ids.push('arm'); }
      if (level(s).line ? s.scale.length === s.items.length : s.scale.length && (!tally || s.armed)) ids.push('bell');
    }
    if ((s.step === 'play') && level(s).help === 1 && !s.hint) ids.push('hint');
    if (s.step === 'end') { if (s.unlocked > s.li && s.li + 1 < LEVELS.length) ids.push('onward'); if (s.result.repair && s.result.repair !== level(s).id) ids.push('repair'); ids.push('again'); }
    for (let i = 0; i <= s.unlocked; i++) if (i !== s.li) ids.push('level-' + i);
    return [...ids.map((id) => ({ id, type: id.split('-')[0] })), { id: 'listen', idle: true }];
  }

  // Yanlışın türü: aynı rakamlar başka basamakta mı, yoksa başka bir ağırlık mı?
  const total = (s) => s.scale.reduce((n, id) => n + item(s, id).t, 0);
  const shifted = (a, b) => a !== b && [10, 100, 1000].some((m) => a * m === b || b * m === a);
  const TRAY = 5; // tepside en çok beş meyve: etiketler üst üste binmez
  const judgeMerge = (a, b) => (a === b ? null : shifted(a, b) ? 'E_PLACE' : 'E_OTHER');
  const judgeScale = (t, v) => (t === v ? null : shifted(t, v) ? 'E_PLACE' : t === v / 2 || t === v / 4 || t === v / 8 ? 'E_PART' : 'E_OTHER');
  function judgeBasket(s) {
    const o = order(s), sol = BASKETS.find((b) => b.v === o.v).sol, on = s.scale.map((id) => item(s, id).t);
    if (on.reduce((a, b) => a + b, 0) === o.v) return null;
    return on.some((t) => !sol.includes(t) && sol.some((w) => shifted(t, w) && !on.includes(w))) ? 'E_PLACE' : 'E_SUM';
  }

  const dialValue = (s) => s.dial[0] * 1000 + s.dial[1] * 100 + s.dial[2] * 10 + s.dial[3];
  // Vitrin: ilk yanlış komşu çiftin sırası; yoksa -1.
  const badPair = (s) => { const t = s.scale.map((id) => item(s, id).t), down = order(s).down; return t.findIndex((v, i) => i > 0 && (down ? v >= t[i - 1] : v <= t[i - 1])); };
  const judgeLine = (s) => { const i = badPair(s); if (i < 0) return null; const a = item(s, s.scale[i - 1]).t, b = item(s, s.scale[i]).t; return shifted(a, b) ? 'E_PLACE' : 'E_ORDER'; };
  const hintLevel = (s) => (level(s).help === 2 || s.hinted ? 1 : 0);
  function attempt(s, stepId, err, response) {
    ev(s, 'attempt', { taskId: taskId(s), stepId, correct: !err, errorCode: err, hintLevel: hintLevel(s), response });
    if (!err) return;
    s.wrong.push(err);
    s.missed = true;
  }
  function served(s) {
    s.right += 1;
    if (!s.missed) s.clean += 1;
    if (!s.missed && !hintLevel(s)) s.indep += 1;
    s.ti += 1; s.tries = 0;
    if (s.ti < level(s).n) open(s); else finish(s);
  }
  function finish(s) {
    const lv = level(s), n = lv.n, indep = INDEP.has(lv.phase);
    const pass = s.clean >= lv.need && s.wrong.length <= lv.slips, count = {};
    for (const e of s.wrong) count[ERROR_TO_LEVEL[e]] = (count[ERROR_TO_LEVEL[e]] || 0) + 1;
    s.step = 'end'; s.items = []; s.next = null; s.scale = []; s.sel = null; s.born = null;
    s.result = { clean: s.clean, total: n, pass, repair: Object.keys(count).sort((a, b) => count[b] - count[a])[0] || null };
    s.completed[lv.id] = { clean: s.clean, total: n };
    if (indep && !s.wrong.length && s.indep === n) s.mastered[lv.id] = true;
    // Üçüncü gelişte yol açılır: kimse kilitli kalmaz; ustalık yıldızı yine hatasız bağımsız çözüm ister.
    if ((pass || s.visits[lv.id] >= 3) && s.li + 1 < LEVELS.length) s.unlocked = Math.max(s.unlocked, s.li + 1);
    if (!indep) ev(s, 'tutorial_completed', {});
    ev(s, 'level_completed', { phase: lv.phase, tasksTotal: n, tasksCorrect: s.right, tasksIndependentCorrect: indep ? s.indep : 0 });
    if (lv.phase === 'transfer' && pass) s.done = true;
  }
  function start(s, li) { if (s.asked?.length) (s.history ||= {})[level(s).id] = s.asked.slice(); const e = s.events; s.done = false; s.events = []; begin(s, li); s.events = e.concat(s.events); }

  // İki eşit meyve tek meyve olur; yeni meyve `at` olanın yerinde doğar.
  function melt(s, a, b, at) {
    s.items = s.items.filter((x) => x !== a && x !== b);
    const x = make(s, a.t + b.t, { sz: at.sz });
    s.born = x.id;
    s.links.push({ a: { t: a.t, k: a.k }, b: { t: b.t, k: b.k }, t: x.t });
    s.last = { type: 'merge', ids: [a.id, b.id], at: at.id, born: x.id, chain: s.links.length - 1 };
    s.praise = { type: s.links.length > 1 ? 'chain' : 'merge', links: s.links.slice() };
  }
  // Zincir bitince: üçlü zincir pazara fener asar; arada bir (iki birleşimde bir) yeni meyvenin ağırlığı sorulur.
  // Soru hiçbir şeyi kilitlemez: başka bir yere dokunmak soruyu kapatır. Sipariş ağırlığı doğunca sorulmaz.
  function settle(s) {
    if (chainable(s).length) return;
    if (level(s).rungs?.length === 4 && s.links.length === 3) { s.lanterns += 1; s.lit = true; }
    const last = s.links[s.links.length - 1];
    if (last.t === order(s).v) return;
    // Yanlış seçenekler gerçek basamak kaymalarıdır: virgül bir basamak kayar ya da toplananlar kaymış yazılır.
    // Doğru seçeneğin büyüklük sırası da yeri de kuradır; ikisi de ipucu vermez. İki küçük yanlış yazılamayan ağırlıkta sorulmaz.
    const a = last.a.t;
    if (a % 10) return;
    s.merges += 1;
    if (s.merges % 2 !== 1) return;
    const small = shuffle(s, [last.t / 10, a + a / 10]), big = shuffle(s, [last.t * 10, a + a * 10]), rank = roll(s, 3);
    const wrong = [...small.slice(0, rank), ...big.slice(0, 2 - rank)];
    s.quiz = { t: last.t, a: last.a, b: last.b, options: shuffle(s, [last.t, ...wrong]) };
  }
  function merge(s, a, b) {
    const err = judgeMerge(a.t, b.t);
    attempt(s, 'merge', err, `${a.t}+${b.t}`);
    s.sel = null;
    if (err) {
      s.note = { type: 'merge', err, a: { t: a.t, k: a.k }, b: { t: b.t, k: b.k } }; s.last = { type: 'bounce', ids: [a.id, b.id] };
      // Deneyerek eleme bedava değildir: aynı müşteride üçüncü sekmede kasa yeniden dizilir, başka ağırlık istenir.
      if (++s.bounces >= 3) { s.note.again = true; reorder(s); }
      return;
    }
    const usedHeld = a.held || b.held;
    s.links = [];
    melt(s, a, b, b.held ? a : b);
    if (usedHeld) deal(s);
    settle(s);
  }

  function apply(s, act) {
    const id = act.id, n = Number(id.split('-')[1]);
    s.events = []; s.last = null; s.full = false;
    if (id === 'listen') return;
    if (id.startsWith('chain-')) {
      const x = chainable(s).find((y) => y.id === n); if (!x) return;
      const b = item(s, s.born);
      melt(s, b, x, x); settle(s); return;
    }
    if (id.startsWith('say-')) {
      const q = s.quiz; if (!q) return;
      s.said = { ok: q.options[n] === q.t, t: q.t }; s.quiz = null; return;
    }
    s.born = null; s.praise = null; s.quiz = null; s.said = null; s.lit = false;
    if (id !== 'hint') s.note = null;
    if (id === 'learn') { s.li0 += 1; if (s.li0 >= level(s).cards) s.step = level(s).basket ? 'basket' : 'play'; return; }
    if (id === 'hint') { s.hint = 1; s.hinted = true; ev(s, 'hint_used', { taskId: taskId(s), hintLevel: 1 }); return; }
    if (id.startsWith('up-') || id.startsWith('down-')) { s.dial[n] = (s.dial[n] + (id[0] === 'u' ? 1 : 9)) % 10; return; }
    if (id === 'arm' && s.step === 'basket') {
      const sum = total(s), t = dialValue(s), err = t === sum ? null : shifted(t, sum) ? 'E_PLACE' : 'E_SUM';
      attempt(s, 'tally', err, String(t));
      if (err) s.note = { type: 'tally', err, a: { t, k: 'd' } };
      else s.armed = true;
      return;
    }
    if (id === 'arm') {
      const o = order(s), t = dialValue(s), err = t === o.v ? null : shifted(t, o.v) ? 'E_PLACE' : 'E_OTHER';
      attempt(s, 'dial', err, String(t));
      if (err) s.note = { type: 'dial', err, a: { t, k: 'd' }, b: { t: o.v, k: o.k } };
      else s.armed = true;
      return;
    }
    if (id === 'crate') {
      const h = held(s); if (!h) return;
      // Dolu kasaya meyve atılmaz: manav elinde tutar, önce birleştirmeyi ister.
      if (inCrate(s).length >= MAX) { s.full = true; return; }
      h.held = false; if (s.sel === h.id) s.sel = null;
      s.last = { type: 'park', ids: [h.id] };
      deal(s); return;
    }
    if (id === 'scale') {
      const x = item(s, s.sel); if (!x) return;
      const o = order(s), err = judgeScale(x.t, o.v);
      attempt(s, 'scale', err, String(x.t)); s.sel = null;
      if (err) {
        s.note = { type: 'scale', err, a: { t: x.t, k: x.k }, b: { t: o.v, k: o.k } }; s.last = { type: 'refuse', ids: [x.id] };
        reorder(s); return;
      }
      s.items = s.items.filter((y) => y !== x);
      s.praise = { type: 'serve', a: { t: x.t, k: x.k }, b: { t: o.v, k: o.k } };
      s.last = { type: 'serve', ids: [x.id] };
      served(s); return;
    }
    if (id === 'bell' && level(s).line) {
      const i = badPair(s), err = judgeLine(s), parts = s.scale.map((x) => ({ t: item(s, x).t, k: item(s, x).k })), down = order(s).down;
      attempt(s, 'order', err, parts.map((x) => x.t).join(down ? '>' : '<'));
      if (err) { s.note = { type: 'order', err, parts, i, down }; s.last = { type: 'refuse', ids: s.scale.slice() }; s.scale = []; reorder(s); return; }
      s.praise = { type: 'order', parts, down }; s.last = { type: 'serve', ids: s.scale.slice() };
      served(s); return;
    }
    if (id === 'bell') {
      const o = order(s), err = judgeBasket(s), on = s.scale.map((i) => item(s, i)), total = on.reduce((a, x) => a + x.t, 0);
      attempt(s, 'basket', err, on.map((x) => x.t).join('+'));
      const parts = on.map((x) => ({ t: x.t, k: x.k }));
      if (err) { s.note = { type: 'sum', err, parts, total, b: { t: o.v, k: o.k } }; s.scale = []; s.last = { type: 'refuse', ids: on.map((x) => x.id) }; reorder(s); return; }
      s.praise = { type: 'basket', parts, b: { t: o.v, k: o.k } };
      s.last = { type: 'serve', ids: on.map((x) => x.id) };
      served(s); return;
    }
    if (id.startsWith('f-')) {
      const x = item(s, n); if (!x) return;
      if (s.step === 'basket') {
        if (!level(s).line && !s.scale.includes(n) && s.scale.length >= TRAY) { s.full = true; return; }
        s.scale = s.scale.includes(n) ? s.scale.filter((i) => i !== n) : [...s.scale, n]; s.armed = false; return;
      }
      if (s.sel === null) s.sel = n;
      else if (s.sel === n) s.sel = null;
      else merge(s, item(s, s.sel), x);
      return;
    }
    if (id.startsWith('level-')) return start(s, n);
    if (id === 'onward') return start(s, s.li + 1);
    if (id === 'again') return start(s, s.li);
    if (id === 'repair') return start(s, LEVELS.findIndex((l) => l.id === s.result.repair));
  }

  const dialStep = (s, t) => {
    const want = digits(t), i = want.findIndex((d, k) => d !== s.dial[k]);
    return i < 0 ? 'arm' : ((want[i] - s.dial[i] + 10) % 10 <= 5 ? 'up-' : 'down-') + i;
  };
  // Bilen oyuncunun sıradaki hamlesi (tanık, ön kontrol ve test için).
  function expected(s) {
    if (s.step === 'lesson') return 'learn';
    if (s.step === 'end') return s.unlocked > s.li && s.li + 1 < LEVELS.length ? 'onward' : 'again';
    if (s.step === 'basket' && level(s).line) {
      const want = s.items.slice().sort((a, b) => (order(s).down ? b.t - a.t : a.t - b.t));
      const i = s.scale.findIndex((id, k) => id !== want[k].id);
      if (i >= 0) return 'f-' + s.scale[i];
      return s.scale.length < want.length ? 'f-' + want[s.scale.length].id : 'bell';
    }
    if (s.step === 'basket') {
      const want = BASKETS.find((b) => b.v === order(s).v).sol;
      const extra = s.scale.find((i) => !want.includes(item(s, i).t));
      if (extra !== undefined) return 'f-' + extra;
      for (const t of want) if (!s.scale.some((i) => item(s, i).t === t)) return 'f-' + s.items.find((x) => x.t === t).id;
      if (level(s).tally && !s.armed) return dialStep(s, total(s));
      return 'bell';
    }
    const v = order(s).v, sel = s.sel === null ? null : item(s, s.sel);
    if (level(s).dials && !s.armed) {
      return dialStep(s, v);
    }
    const done = s.items.find((x) => x.t === v);
    if (done) return sel?.id === done.id ? 'scale' : 'f-' + (sel ? sel.id : done.id);
    const p = s.plan, a = p && item(s, p.a), b = p && item(s, p.b);
    if (a && b && !a.held && !b.held && a.t === b.t && a.t === unit(s)) return 'f-' + (!sel ? a.id : sel.id === a.id ? b.id : sel.id);
    for (const w of [v / 2, v / 4, v / 8]) {
      const two = s.items.filter((x) => x.t === w);
      if (two.length < 2) continue;
      if (!sel) return 'f-' + two[0].id;
      if (sel.t === w) return 'f-' + two.find((x) => x.id !== sel.id).id;
      return 'f-' + sel.id;
    }
    return sel ? 'f-' + sel.id : 'crate';
  }
  function solve(state) {
    const s = JSON.parse(JSON.stringify(state)), route = [];
    while (!s.done && route.length < 400) { const a = expected(s); if (!actions(s).some((x) => x.id === a)) throw new Error(`${s.step}: ${a}`); route.push(a); apply(s, { id: a }); }
    return route;
  }

  window.GAME_RULES = {
    LEVELS, BASKETS, LINES, TRAY, LIGHT, carries, exchanges, firstDiff, family, total, dialValue, judgeLine, ERROR_TO_LEVEL, FILL, MAX, chainable, guide, message, radius, fit, layout, shelf, land, say, dec, write, words, fraction, digits, den, fits, twin,
    init, actions, apply, level, order, item, held, expected, solve, judgeMerge, judgeScale, judgeBasket, taskId,
    step: (s) => ({ kind: s.step }), phase: (s) => level(s).id, status: (s) => (s.done ? 'won' : 'playing'),
    progress: (s) => (s.done ? 1 : Math.min(0.99, (s.li + (s.step === 'end' ? 0.95 : s.ti / level(s).n)) / LEVELS.length)),
    jumpTo(s, i) { if (!LEVELS[i]) return false; s.events = []; s.unlocked = Math.max(s.unlocked, i); start(s, i); return true; },
    goodActions: (s) => new Set([expected(s)]),
    tags(s, a) {
      const lv = level(s), K = lv.basket ? 3 : null;
      if (a.id === 'bell') return [`K3:${(level(s).line ? judgeLine(s) : judgeBasket(s)) ? 'violate' : 'follow'}`];
      if (a.id === 'arm') return [`K2:${dialValue(s) === (s.step === 'basket' ? total(s) : order(s).v) ? 'follow' : 'violate'}`];
      if (a.id === 'scale') { const x = item(s, s.sel); return x ? [`K2:${judgeScale(x.t, order(s).v) ? 'violate' : 'follow'}`] : []; }
      if (!K && s.step === 'play' && a.id.startsWith('f-') && s.sel !== null) {
        const b = item(s, Number(a.id.slice(2)));
        if (b && b.id !== s.sel) return [`K1:${judgeMerge(item(s, s.sel).t, b.t) ? 'violate' : 'follow'}`];
      }
      return [];
    },
  };
})();
