// G06-01-24 Matematik Adası — 20 farklı görev (saf veri + yanlışın nedeni). Kurallar rules.js'te, dünya js/ içinde.
// Her görevde cevap dünyada bir eylemdir: taşı (carry), sandık kır (smash), taşa zıpla (jump), kol çek (lever).
// ask: kartta görünen tek cümle (en çok 60 karakter). Tekrarlar yalnız sayıları değiştirir.
(() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (r, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const num = (s) => Number(String(s).replace(',', '.'));
  const tr = (n) => String(Math.round(n * 1000) / 1000).replace('.', ',');
  /** "1,2 m" → milimetre */
  const mm = (x) => { const [n, u] = x.split(' '); return Math.round(num(n) * (u === 'km' ? 1e6 : u === 'm' ? 1000 : u === 'cm' ? 10 : 1)); };
  const cm = (x) => mm(x) / 10;

  // Sayı küpleri: istenen kadar alınır (yığın). Çözüm en büyükten başlayarak kurulur.
  const supply = (vals, label = (v) => String(v)) => vals.map((v) => ({ v, label: label(v), inf: 1 }));
  const greedy = (items, want) => { const out = []; let left = want; for (;;) { let best = -1; items.forEach((it, i) => { if (it.v <= left + 1e-9 && (best < 0 || it.v > items[best].v)) best = i; }); if (best < 0) return out; out.push(best); left -= items[best].v; } };
  const count = (want, ask, o = {}) => { const items = supply(o.vals || [10, 5, 1], o.label); return { way: 'carry', look: o.look || 'crate', target: o.target || 'obur', ask, items, want, solution: greedy(items, want), unit: o.unit || '', head: o.head || '', ...o.more }; };
  const pieces = (list, want, ask, solution, o = {}) => ({ way: 'carry', look: o.look || 'plank', target: o.target || 'gap', ask, items: list, want, solution, unit: o.unit ?? 'cm', head: o.head || '', ...o.more });
  const lengths = (s, f) => s.split('|').map((x) => ({ v: f(x), label: x }));
  const pick = (way, labels, answer, ask, o = {}) => ({ way, look: o.look || way, ask, items: labels.map((label, i) => ({ v: o.values ? o.values[i] : i, label })), answer, head: o.head || '', ...o.more });

  /** Verilen boylardan hedefi tam veren en kısa seçim (repeat: aynı parça yine alınabilir). */
  function subset(vals, want, repeat = false) {
    let best = null;
    const go = (from, left, picked) => { if (left === 0) { if (!best || picked.length < best.length) best = picked.slice(); return; } if (picked.length >= 6) return; for (let i = from; i < vals.length; i++) if (vals[i] <= left) { picked.push(i); go(repeat ? i : i + 1, left - vals[i], picked); picked.pop(); } };
    go(0, want, []);
    return best || [];
  }

  // ---- T01, T05: kalas köprüsü ----
  const T01 = [['2,4 m', '1,2 m|60 cm|80 cm|0,4 m|90 cm|70 cm', [0, 2, 3]], ['3,1 m', '1,5 m|0,9 m|70 cm|110 cm|80 cm|40 cm', [0, 1, 2]], ['2,7 m', '110 cm|0,7 m|90 cm|1,3 m|60 cm|0,5 m', [0, 1, 2]], ['3,2 m', '140 cm|0,8 m|1 m|70 cm|0,6 m|50 cm', [0, 1, 2]], ['2,3 m', '0,9 m|80 cm|60 cm|1,1 m|40 cm|70 cm', [0, 1, 2]], ['3,4 m', '1,6 m|110 cm|0,7 m|90 cm|1,2 m|50 cm', [0, 1, 2]]];
  const T05 = [['3 m', '1350 mm', '1 m|650 mm|35 cm|0,9 m|400 mm|55 cm', [0, 1]], ['4 m', '2250 mm', '1,1 m|650 mm|45 cm|0,8 m|300 mm|70 cm', [0, 1]], ['250 cm', '0,65 m', '900 mm|0,6 m|35 cm|1,2 m|500 mm|40 cm', [0, 1, 2]], ['3,2 m', '1450 mm', '80 cm|0,7 m|250 mm|1,3 m|600 mm|35 cm', [0, 1, 2]], ['2,8 m', '950 mm', '1,2 m|400 mm|25 cm|0,9 m|700 mm|55 cm', [0, 1, 2]]];
  const T02 = [[6, 8], [4, 10], [9, 12], [8, 12], [6, 9], [10, 15], [12, 15], [6, 10]];
  const T04 = [[24, 36], [18, 30], [32, 48], [40, 56], [27, 45], [42, 56], [36, 60], [45, 75]];
  const T06 = [[4, 6], [6, 9], [8, 12], [6, 10], [9, 12], [10, 15]];
  const T07 = [[11, 15, 7, 21, 9, 13], [17, 27, 5, 33, 23, 15], [19, 25, 11, 39, 31, 21], [29, 49, 3, 51, 13, 35], [37, 45, 2, 57, 41, 1]];
  const T08 = [[[4, 0], [6, 0]], [[7, 5], [2, 5]], [[3, 5], [8, 0]], [[5, 0], [1, 5]]]; // [yüzler basamağı, birler basamağı]
  const T09 = [60, 84, 90, 126, 72, 150];
  const T10 = [[12, 18], [16, 24], [20, 30], [18, 27], [24, 32]];
  // ---- Ada 2 ----
  const T11 = [[240, 35, '50 cm|0,3 m|4 cm|0,2 m|60 cm|10 cm'], [360, 25, '40 cm|0,5 m|7 cm|0,3 m|20 cm|15 cm'], [180, 45, '0,6 m|20 cm|1 cm|0,4 m|30 cm|5 cm'], [320, 15, '30 cm|0,1 m|8 cm|0,2 m|25 cm|12 cm'], [500, 22, '0,5 m|40 cm|20 cm|0,7 m|10 cm|35 cm']];
  const T12 = [[6, 3, 4], [4, 2, 5], [9, 3, 5], [8, 2, 3], [10, 5, 6]];
  const T13 = [[3, 4], [2, 3], [3, 5], [5, 6], [4, 7]];
  const T14 = [[14, 50], [23, 61], [18, 44], [35, 72], [27, 80]];
  const T15 = [[3, 6, 27], [4, 5, 37], [5, 3, 48], [6, 7, 49], [3, 8, 44]];
  const T16 = [[80, 25, 65], [60, 30, 45], [120, 15, 100], [50, 20, 42], [90, 40, 58]];
  const T17 = [[950, '0,25 m|40 cm|15 cm|0,3 m|10 cm|35 cm'], [1100, '0,5 m|35 cm|25 cm|0,2 m|45 cm|5 cm'], [850, '0,4 m|30 cm|15 cm|0,6 m|20 cm|55 cm'], [1250, '0,45 m|60 cm|20 cm|0,7 m|15 cm|35 cm']];
  const T18 = [[2, 5], [3, 6], [4, 8], [3, 4], [6, 8]]; // [halat boyu m, parça sayısı]
  const T19 = [['1,2 km', '350 m'], ['0,8 km', '460 m'], ['1,5 km', '270 m'], ['0,6 km', '1530 m']];
  const T20 = [[80, 25, 5], [120, 40, 8], [90, 30, 7], [150, 20, 6], [200, 35, 10]];

  const div6 = (r) => { const p = (ok) => { let n; do n = 102 + Math.floor(r() * 880); while (!ok(n)); return n; }; return shuffle(r, [p((n) => n % 6 === 0), p((n) => n % 2 === 0 && n % 3 !== 0), p((n) => n % 2 === 1 && n % 3 === 0), p((n) => n % 2 === 1 && n % 3 !== 0)]); };
  const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };

  const task = (id, code, title, scene, n, make, hint) => ({ id, code: `G6-MAT-${code}`, official: code === 9 ? 'MAT.6.2.1' : `MAT.6.1.${code}`, title, scene, variants: n, make, hint });
  const bridge = (v) => { const [label, spec, sol] = T01[v]; return pieces(lengths(spec, cm), cm(label), `Kalasları taşı: boşluk tam ${label}.`, sol, { head: label }); };
  const half = (v) => { const [total, built, spec, sol] = T05[v]; return pieces(lengths(spec, cm), cm(total) - cm(built), `Tamamı ${total}, duran ${built}. Kalanı kur.`, sol, { head: `${total} − ${built}` }); };

  const TASKS = [
    task('T01', 8, 'Metre köprüsü', 'bridge', T01.length, (v) => [bridge(v)], 'Önce aynı birime çevir: 1 m = 100 cm.'),
    task('T02', 4, "Obur'un ortak katı", 'obur', T02.length, (v) => { const [a, b] = T02[v]; return [count(lcm(a, b), `Obur'a ${a} ve ${b}'${LI(b)} sepete sığan en az meyve.`, { head: `${a} · ${b}`, vals: [10, 1] })]; }, 'İki sayının katlarını yaz; ilk ortak olanı bul.'),
    task('T03', 2, "6'ya bölünen taşlar", 'stones', 8, (v, seed) => { const r = rnd((seed + v * 7919) >>> 0); return [0, 1].map(() => { const row = div6(r); return pick('jump', row.map(String), row.findIndex((n) => n % 6 === 0), 'Yalnız 6 ile bölünen taşa zıpla.', { values: row }); }); }, 'Hem çift olmalı hem rakam toplamı 3’ün katı.'),
    task('T04', 4, 'Ortak sepetler', 'obur', T04.length, (v) => { const [a, b] = T04[v], g = gcd(a, b); return [count(g, `${a} elma, ${b} armut: en çok kaç sepet?`, { head: `${a} elma · ${b} armut` }), count(a / g + b / g, `${g} sepet hazır. Bir sepette kaç meyve?`, { head: `${g} sepet` })]; }, 'İki sayıyı da artansız bölen en büyük sayıyı ara.'),
    task('T05', 8, 'Yarım köprü', 'bridge', T05.length, (v) => [half(v)], 'Hepsini santimetre yap: 10 mm = 1 cm.'),
    task('T06', 4, 'İki fener', 'lantern', T06.length, (v) => {
      const [a, b] = T06[v], l = lcm(a, b);
      const row = (ans, wrong, ask) => { const all = shuffle(rnd(a * 31 + b + ans), [...new Set([ans, ...wrong])].slice(0, 4)); return pick('lever', all.map((n) => `${n}. sn`), all.indexOf(ans), ask, { values: all, head: `${a} sn · ${b} sn`, more: { a, b } }); };
      return [row(l, [a + b, l + a, a * b === l ? l + b : a * b, l - a], 'İki fener ilk kaçıncı saniyede birlikte yanar?'), row(2 * l, [l + a, l + b, 3 * l, 2 * l - a], 'İkinci kez birlikte ne zaman yanarlar?')];
    }, 'Her fenerin yandığı saniyeleri sırayla yaz.'),
    task('T07', 3, 'Asal kapı', 'chests', T07.length, (v) => { const ns = T07[v], primes = ns.map((n, i) => (isPrime(n) ? i : -1)).filter((i) => i >= 0), sum = primes.reduce((s, i) => s + ns[i], 0); return [{ way: 'smash', look: 'chest', target: 'door', ask: 'Yalnız asal sayılı sandıkları kır, kolu çek.', items: ns.map((n) => ({ v: n, label: String(n) })), solution: primes, head: 'ASAL' }, count(sum, 'Kapı şifresi: kırdığın asalların toplamı.', { head: 'ŞİFRE', vals: [20, 10, 1], target: 'door' })]; }, 'Asal sayı yalnız 1’e ve kendine bölünür.'),
    task('T08', 2, 'Eksik rakam taşı', 'digit', T08.length, (v) => T08[v].map(([h, u]) => { const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => (h + x + u) % 9 === 0); const opts = [...new Set([d, (d + 1) % 10, (d + 3) % 10, (d + 6) % 10, (d + 8) % 10])].sort((p, q) => p - q); return pieces(opts.map((x) => ({ v: x + 1, label: String(x) })), d + 1, `${h}▢${u} 9 ve 5'e bölünsün: rakamı tak.`, [opts.indexOf(d)], { look: 'cube', target: 'slot', unit: '', head: `${h}▢${u}`, more: { h, u, max: 1 } }); }), '9 için rakamların toplamına bak.'),
    task('T09', 3, 'Asal parça makinesi', 'machine', T09.length, (v) => { const n = T09[v], vals = [2, 3, 4, 5, 6, 7], sol = []; let m = n; for (const p of [2, 3, 5, 7]) while (m % p === 0) { sol.push(vals.indexOf(p)); m /= p; } return [{ way: 'carry', look: 'cube', target: 'machine', mode: 'product', ask: `Asal küplerle çarpımı ${n} olanı kur.`, items: supply(vals), want: n, solution: sol, unit: '', head: String(n) }]; }, 'En küçük asaldan başlayıp sayıyı böl.'),
    task('T10', 4, 'Döşeme avlusu', 'tiles', T10.length, (v) => { const [a, b] = T10[v], g = gcd(a, b), opts = [...new Set([g, g / 2, g + 1, b - a + 1, 2, g * 2])].filter((x) => Number.isInteger(x) && x > 0).slice(0, 5); opts.sort((p, q) => p - q); return [pieces(opts.map((x) => ({ v: x, label: `${x} m` })), g, `${a}×${b} avlu: artansız en büyük kare karo?`, [opts.indexOf(g)], { look: 'tile', target: 'court', unit: 'm', head: `${a} × ${b}`, more: { a, b, max: 1 } }), count((a / g) * (b / g), 'Avluya kaç karo gerekir? O kadar getir.', { head: `${g} m karo`, vals: [5, 1], look: 'tile', target: 'court', more: { a, b } })]; }, 'Karonun kenarı iki kenarı da tam bölmeli.'),
    task('T11', 7, 'Yüzdelik iskele', 'pier', T11.length, (v) => { const [len, p, spec] = T11[v], list = lengths(spec, cm), want = len * p / 100; return [pieces(list, want, `İskele ${len} cm. %${p}'i kadar ek kalas koy.`, subset(list.map((x) => x.v), want), { head: `${len} cm × %${p}`, more: { len, p } })]; }, 'Önce %1’i ya da %10’u bul.'),
    task('T12', 7, 'Fıçı doldurma', 'barrel', T12.length, (v) => { const [L, a, b] = T12[v]; const one = (l, x, y) => count(l * y / x, `${l} L su, ${x}/${y} L'lik kova: kaç kova?`, { head: `${l} L ÷ ${x}/${y}`, vals: [5, 1], look: 'bucket', target: 'barrel', more: { l, x, y } }); return [one(L, a, b), one(a * 2, 2, b)]; }, 'Bir litreye kaç kova sığar, onu düşün.'),
    task('T13', 6, 'Balık paylaşımı', 'fish', T13.length, (v) => { const [a, b] = T13[v], U = 420; const dens = [...new Set([2, b, b - 1, b + 1, 6, 3])].filter((d) => d > 1 && U % d === 0).slice(0, 5).sort((x, y) => x - y); const items = dens.map((d) => ({ v: U / d, label: `1/${d}`, inf: 1 })); return [pieces(items, a * U / b, `${a} balık ${b} martıya: birine düşeni koy.`, Array(a).fill(dens.indexOf(b)), { look: 'fish', target: 'plate', unit: 'frac', head: `${a} ÷ ${b}`, more: { a, b, U } })]; }, 'Her balığı martı sayısı kadar parçaya böl.'),
    task('T14', 9, 'Dengeli sal', 'scale', T14.length, (v) => { const [k, t] = T14[v]; return [count(t - k, 'Salı dengele: ▢ sandığın ağırlığını koy.', { head: `▢ + ${k} = ${t}`, vals: [20, 10, 5, 1], unit: 'kg', label: (x) => `${x} kg`, look: 'weight', target: 'scale', more: { k, t } })]; }, 'Toplamdan bilinen ağırlığı çıkar.'),
    task('T15', 9, 'Gizli sandıklar', 'scale', T15.length, (v) => { const [n, k, t] = T15[v], x = (t - k) / n; return [count(x, `${n} eş sandık ve ${k} kg, ${t} kg. Biri kaç kg?`, { head: `${n}×▢ + ${k} = ${t}`, vals: [10, 5, 1], unit: 'kg', label: (z) => `${z} kg`, look: 'weight', target: 'scale', more: { n, k, t } })]; }, 'Önce ek ağırlığı çıkar, sonra paylaştır.'),
    task('T16', 7, 'İndirimli tekne', 'boat', T16.length, (v) => { const [price, p, other] = T16[v], sale = price - price * p / 100; return [pick('jump', [`${price} · %${p} az`, `${other}`], sale < other ? 0 : 1, 'Ucuz teknenin taşına zıpla.', { head: 'ÜCRET', more: { price, p, other } }), count(Math.min(sale, other), 'O teknenin ücretini güverteye taşı.', { head: 'ÜCRET', vals: [20, 10, 1], look: 'gem', target: 'boat', more: { price, p, other } })]; }, 'İndirim tutarını bul, fiyattan çıkar.'),
    task('T17', 8, 'Gelgit merdiveni', 'stairs', T17.length, (v) => { const [h, spec] = T17[v], list = lengths(spec, mm).map((x) => ({ ...x, inf: 1 })); return [pieces(list, h, `Basamakları diz: yükseklik tam ${h} mm.`, subset(list.map((x) => x.v), h, true), { target: 'stairs', unit: 'mm', head: `${h} mm` })]; }, '1 m = 1000 mm, 1 cm = 10 mm.'),
    task('T18', 6, 'Halat düğümü', 'rope', T18.length, (v) => { const [L, n] = T18[v], labels = [`1/${n}`, `1/${n - 1}`, `${L}/${n + 1}`, `${n}/${L}`], order = shuffle(rnd(L * 100 + n), [0, 1, 2, 3]); return [pick('jump', order.map((i) => labels[i]), order.indexOf(0), `Halat ${n} eşit parça: biri halatın kaçta kaçı?`, { head: `${L} m ÷ ${n}`, more: { L, n } }), count(L * 100 / n, 'Bir parçanın boyu kaç cm? O kadar getir.', { head: `${L} m ÷ ${n}`, vals: [50, 10, 5, 1], unit: 'cm', label: (z) => `${z} cm`, look: 'rope', target: 'rope', more: { L, n } })]; }, 'Halatın boyunu parça sayısına böl.'),
    task('T19', 8, 'Top mesafesi', 'cannon', T19.length, (v) => { const [p, q] = T19[v], want = (mm(p) + mm(q)) / 1000; return [count(want, `Gemi ${p} + ${q} uzakta. Topu ayarla.`, { head: `${p} + ${q}`, vals: [500, 100, 50, 10], unit: 'm', label: (z) => (z === 500 ? '0,5 km' : `${z} m`), look: 'ring', target: 'cannon' })]; }, '1 km = 1000 m.'),
    task('T20', 7, 'Kaptanın hazinesi', 'treasure', T20.length, (v) => { const [n, p, k] = T20[v], left = n - n * p / 100; return [count(left, `${n} altının %${p}'i adaya. Kalanı sandığa.`, { head: `${n} · %${p}`, vals: [50, 10, 1], look: 'gem', target: 'chest', more: { n, p, k } }), count(left / k, `${left} altın ${k} kişiye: bir pay kaç?`, { head: `${left} ÷ ${k}`, vals: [10, 5, 1], look: 'gem', target: 'chest', more: { n, p, k } })]; }, 'Önce ayrılanı bul, sonra kalanı böl.'),
  ];

  const value = (st, bag) => (st.mode === 'product' ? bag.reduce((n, i) => n * st.items[i].v, bag.length ? 1 : 0) : bag.reduce((n, i) => n + st.items[i].v, 0));
  const show = (st, v) => { if (st.unit === 'frac') { if (!v) return '0'; const U = st.U || 420, g = gcd(v, U); return U === g ? String(v / g) : `${v / g}/${U / g}`; } return `${tr(v)}${st.unit ? ` ${st.unit}` : ''}`; };
  /** Örnek görevde hedefin üstünde yazan hesap: konan parçalar toplanarak büyür. */
  function sumLine(st, bag) {
    if (!bag.length) return '';
    const sign = st.mode === 'product' ? ' × ' : ' + ';
    const parts = bag.map((i) => { const it = st.items[i]; if (st.unit === 'cm' && / (m|mm)$/.test(it.label)) return `${it.label}=${tr(it.v)}`; if (st.unit === 'frac') return it.label; return tr(it.v); });
    return `${parts.join(sign)} = ${show(st, value(st, bag))}`;
  }

  /** Yanlışın adı ve tek cümlelik nedeni. chosen: taşınan/kırılan sıra numaraları ya da seçilen numara. */
  const LI = (n) => (n % 10 ? ['li', 'li', 'lü', 'lü', 'li', 'lı', 'li', 'li', 'lu'][(n % 10) - 1] : n % 100 ? ['lu', 'li', 'lu', 'lı', 'li', 'lı', 'li', 'li', 'lı'][((n % 100) / 10) - 1] : 'lü');
  function diagnose(id, k, st, chosen) {
    const E = (code, text) => ({ code: `E_${id}_${code}`, text });
    if (st.way === 'kick') { const [c, text] = st.items[chosen].err; return { code: `E_${id}_${c}`, text }; }
    if (st.way === 'feed') st = { ...st, way: 'carry', mode: st.product ? 'product' : '' };
    if (st.way === 'jump' || st.way === 'lever') {
      const it = st.items[chosen];
      if (id === 'T03') { const n = it.v; return n % 2 === 0 ? E('UC', `${n} çift ama 3'e bölünmez.`) : n % 3 === 0 ? E('IKI', `${n} 3'e bölünür ama tek.`) : E('HIC', `${n} ne 2'ye ne 3'e bölünür.`); }
      if (id === 'T06') { const bad = it.v % st.a ? st.a : it.v % st.b ? st.b : 0; return bad ? E('KAT', `${it.v}. saniyede ${bad} saniyelik fener sönük.`) : E('SIRA', `${it.v} ortak kat, ama sorulan sıradaki değil.`); }
      if (id === 'T16') return E('INDIRIM', `İndirimli ücret ${st.price - st.price * st.p / 100}, öteki ${st.other}.`);
      return E('KESIR', `${st.n} eş parçanın biri 1/${st.n} eder.`);
    }
    if (st.way === 'smash') {
      const wrong = chosen.find((i) => !st.solution.includes(i));
      if (wrong !== undefined) { const n = st.items[wrong].v, d = [2, 3, 5, 7].find((x) => n % x === 0 && n !== x); return E('BILESIK', d ? `${n} asal değil: ${d}'e bölünür.` : `${n} asal sayı değildir.`); }
      return E('EKSIK', `${st.items[st.solution.find((i) => !chosen.includes(i))].v} de asal; sandığı kapalı kaldı.`);
    }
    const v = value(st, chosen), w = st.want, more = v > w, diff = show(st, Math.abs(w - v));
    if (id === 'T01') {
      const raw = chosen.reduce((n, i) => n + num(st.items[i].label.split(' ')[0]), 0);
      if (Math.abs(raw - num(st.head.split(' ')[0])) < 0.001) return E('BIRIM', 'Birimi çevirmeden topladın: 1 m = 100 cm.');
    }
    if (id === 'T01' || id === 'T11' || id === 'T17') return E(more ? 'UZUN' : 'KISA', more ? `${diff} taştı.` : `${diff} kısa kaldı.`);
    if (id === 'T05') return E('KALAN', more ? `Boşluktan ${diff} uzun oldu.` : `Boşluk için ${diff} daha gerek.`);
    if (id === 'T02') { const [a, b] = st.head.split(' · ').map(Number); if (v && v % a === 0 && v % b === 0) return E('KUCUK', `${v} sığar, ama daha küçüğü de var.`); const x = v % a ? a : b; return E('DEGIL', `${v} meyve ${x}'${LI(x)} sepette ${v % x} artırır.`); }
    if (id === 'T04') { if (k) return E('ICERIK', 'Elmayı da armudu da sepete böl, topla.'); const [a, b] = st.head.match(/\d+/g).map(Number); return v && a % v === 0 && b % v === 0 ? E('BUYUK', `${v} sepet olur, ama daha çoğu da olur.`) : E('BOLMEZ', `${v} sepete eşit paylaşılmıyor.`); }
    if (id === 'T07') return E('TOPLAM', `Toplam ${v} oldu; asalları yeniden topla.`);
    if (id === 'T08') { const d = v - 1; return E('DOKUZ', `${st.h}+${d}+${st.u}=${st.h + st.u + d}; 9'a bölünmez.`); }
    if (id === 'T09') { const comp = chosen.map((i) => st.items[i].v).find((x) => x === 4 || x === 6); if (v === w && comp) return E('BILESIK', `${comp} asal değil; onu da böl.`); return E('CARPIM', `Çarpım ${v} oldu, ${w} gerekli.`); }
    if (id === 'T10') return k ? E('SAYI', `${more ? 'Fazla' : 'Eksik'} karo: iki kenarı da say.`) : E('KARO', st.a % v || st.b % v ? `${v} m karo kenarda boşluk bırakır.` : `${v} m sığar, ama daha büyüğü de var.`);
    if (id === 'T12') return E('KOVA', `${v} kova ${tr(v * st.x / st.y)} L eder; ${st.l} L gerek.`);
    if (id === 'T13') return E('PAY', `Koyduğun ${show(st, v)}; bir martıya ${st.a}/${st.b}.`);
    if (id === 'T14') return E('DENGE', more ? `Sol taraf ${diff} ağır bastı.` : `Sol taraf ${diff} hafif kaldı.`);
    if (id === 'T15') return E('GRUP', `${st.n}×${v}+${st.k} = ${st.n * v + st.k} kg, ${st.t} değil.`);
    if (id === 'T16') return E('UCRET', more ? `${diff} mücevher fazla.` : `${diff} mücevher eksik.`);
    if (id === 'T18') return E('BOY', `${st.n} parça × ${v} cm = ${st.n * v} cm eder.`);
    if (id === 'T19') return E('KM', more ? `Gülle ${diff} ileri düştü.` : `Gülle ${diff} geride kaldı.`);
    return E(k ? 'PAY' : 'YUZDE', k ? `${st.k}×${v} = ${st.k * v}; kalanla aynı değil.` : `Ayrılan %${st.p}; kalan bu değil.`);
  }

  const ERROR_CODES = { T01: ['BIRIM', 'KISA', 'UZUN'], T02: ['DEGIL', 'KUCUK'], T03: ['UC', 'IKI', 'HIC'], T04: ['BOLMEZ', 'BUYUK', 'ICERIK'], T05: ['KALAN'], T06: ['KAT', 'SIRA'], T07: ['BILESIK', 'EKSIK', 'TOPLAM'], T08: ['DOKUZ'], T09: ['BILESIK', 'CARPIM'], T10: ['KARO', 'SAYI'], T11: ['KISA', 'UZUN'], T12: ['KOVA'], T13: ['PAY'], T14: ['DENGE'], T15: ['GRUP'], T16: ['INDIRIM', 'UCRET'], T17: ['KISA', 'UZUN'], T18: ['KESIR', 'BOY'], T19: ['KM'], T20: ['YUZDE', 'PAY'] };
  // ---- Canavar soruları: ada parçası 1'de T02, T09, T04 canavarların başının üstünde sorulur ----
  /** Seçenekler yanlış yöntemlerin sonuçlarıdır; rastgele seçim 1/6. */
  const choices = (want, wrong) => { const out = [want]; for (const x of wrong) if (Number.isInteger(x) && x > 0 && !out.includes(x) && out.length < 6) out.push(x); for (let k = 1; out.length < 6; k++) if (!out.includes(want + k)) out.push(want + k); return out.sort((a, b) => a - b); };
  const one = (want, wrong, o) => { const list = choices(want, wrong); return { way: 'feed', mode: 'one', items: list.map((v) => ({ v, label: String(v), inf: 1 })), want, solution: [list.indexOf(want)], unit: '', ...o }; };
  const MONSTER = {
    T02: (v) => { const [a, b] = T02[v], l = lcm(a, b); return [one(l, [a * b, a + b, gcd(a, b), 2 * l, l - Math.min(a, b)], { head: `${a} ve ${b}`, big: `${a} ve ${b}`, ask: 'İkisinin de katı olan en küçük sayı', expl: 'Kat: sayının 1, 2, 3… ile çarpımı. 6’nın katları: 6, 12, 18.' })]; },
    T04: (v) => { const [a, b] = T04[v], g = gcd(a, b); return [one(g, [g / 2, lcm(a, b), b - a, g * 2, 2], { head: `${a} elma, ${b} armut`, tag: `${a} ve ${b}`, big: `${a} elma, ${b} armut`, ask: 'En çok kaç sepete eşit dağıtılır?', expl: 'Her sepette aynı sayıda meyve olur, hiç meyve artmaz.' }), one(a / g + b / g, [a / g, b / g, g, a + b, b / g - a / g], { head: `${g} sepet`, big: `${g} sepet`, ask: 'Bir sepette toplam kaç meyve var?' })]; },
    T09: (v) => { const n = T09[v], vals = [2, 3, 4, 5, 6, 7], sol = []; let m = n; for (const p of [2, 3, 5, 7]) while (m % p === 0) { sol.push(vals.indexOf(p)); m /= p; } return [{ way: 'feed', mode: 'multi', product: true, items: supply(vals), want: n, solution: sol, unit: '', head: String(n), big: `Çarpımı ${n} yap!`, ask: 'Yalnız asal sayılar ver.', expl: 'Asal sayı: yalnız 1’e ve kendisine bölünür. 2, 3, 5, 7 gibi.' }]; },
  };
  const monster = (id, v) => MONSTER[id](v).map((s) => (s.product ? { ...s, mode: 'multi' } : s));
  const value2 = (st, bag) => (st.product ? bag.reduce((n, i) => n * st.items[i].v, bag.length ? 1 : 0) : value(st, bag));
  // ---- Futbol durağı: dört farklı görev, her biri üç şut. Yanlış kaleler yanlış yöntemin sonucudur. ----
  const tl = (n) => `${n} ₺`;
  const kick = (title, ask, expl, right, wrong) => { const list = [{ label: right }, ...wrong.map(([label, code, text]) => ({ label, err: [code, text] }))]; const at = (right.length * 7 + title.length) % 3; [list[0], list[at]] = [list[at], list[0]]; return { way: 'kick', items: list, answer: at, title, big: title, ask, expl, head: title, unit: '', solution: [at], want: at }; };
  /** Üç kale de farklı olsun; çakışan yanlış yerine yedek yazılır. */
  const two = (right, list, spare) => { const out = []; for (const w of [...list, ...spare]) if (w && out.length < 2 && w[0] !== right && !out.some((o) => o[0] === w[0])) out.push(w); return out; };
  const whole = (x) => Number.isInteger(x) && x > 0;
  const SOCCER = {
    T13: (v) => { const [a, b] = T13[v], r = `${a}/${b}`; return kick(`${a} pide, ${b} kişi`, 'Bir kişiye ne kadar pide düşer?', `Her pideyi ${b} eş parçaya böl. Bir kişi her pideden 1/${b} alır.`, r, two(r, [[`${b}/${a}`, 'PAY', `Paylaşılan pide üste yazılır: ${a} ÷ ${b} = ${r}.`], [`1/${b}`, 'PAY', `1/${b} yalnız bir pideden. ${a} pide var.`]], [[`${a}/${b + 1}`, 'PAY', `${b} kişi paylaşıyor: payda ${b}.`]])); },
    T11: (v) => { const [len, p] = T11[v], w = len * p / 100, r = `${w} cm`; return kick(`${len} cm’nin %${p}’i kaç cm?`, 'Doğru uzunluğun kalesine şut at.', `%${p}: 100 eş parçanın ${p} tanesi. Önce %10’u bul: ${len / 10} cm.`, r, two(r, [[`${p} cm`, 'KISA', `%${p}, ${p} cm demek değil.`], [`${len - w} cm`, 'UZUN', `${len - w} cm kalan kısım. Sorulan %${p}.`]], [[`${len / 10} cm`, 'KISA', `${len / 10} cm yalnız %10.`]])); },
    T16: (v) => { const [price, p] = T16[v], off = price * p / 100, r = tl(price - off); return kick(`${tl(price)} top, %${p} indirimli`, 'İndirimden sonra kaça satılır?', 'İndirim: fiyatın o yüzdesi kadar az ödersin.', r, two(r, [[tl(off), 'INDIRIM', `${tl(off)} indirimin kendisi. Fiyattan çıkar.`], [tl(price - p), 'UCRET', `%${p}, ${p} ₺ değil: fiyatın yüzdesi.`]], [[tl(price + off), 'UCRET', 'İndirim fiyatı azaltır.']])); },
    T20: (v) => { const [n, p, k] = T20[v], left = n - n * p / 100, r = String(left / k); return kick(`${n} elmas: %${p}’i kaleciye, kalanı ${k} oyuncuya`, 'Bir oyuncu kaç elmas alır?', 'İki adım: önce kaleciye gideni çıkar, sonra kalanı eşit böl.', r, two(r, [whole(n / k) && [String(n / k), 'PAY', `Önce kaleciye giden ${n - left} elması çıkar.`], whole((n - left) / k) && [String((n - left) / k), 'PAY', 'Oyuncular kalanı paylaşır, kalecininkini değil.'], [String(left), 'PAY', `${left} kalan elmas. ${k} oyuncuya böl.`]], [[String(left / k + k), 'YUZDE', 'Kalanı bulup eşit böl.']])); },
  };
  const STOPS = { F: { name: 'Futbol', ids: ['T13', 'T11', 'T16', 'T20'], make: SOCCER } };
  const stop = (key, id, v) => { const n = TASKS.find((t) => t.id === id).variants; return [0, 1, 2].map((r) => STOPS[key].make[id]((v + r) % n)); };
  window.MA_CONTENT = { TASKS, monster, value2, stop, STOPS, MONSTERS: ['T02', 'T09', 'T04'], ERROR_CODES, ISLANDS: ['Güneşli Kuleler', 'Şapır Koyu'], gcd, lcm, rnd, shuffle, mm, cm, value, show, sumLine, diagnose };
})();
