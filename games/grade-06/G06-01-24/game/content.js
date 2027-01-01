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
  // Canavar sayıları elle yazılmış kısa listeden değil üreteçten gelir: koşula uyan bütün çiftler, sabit tohumla karıştırılır.
  const pool = (first, all, seed) => [first, ...shuffle(rnd(seed), all.filter((x) => String(x) !== String(first)))].slice(0, 24);
  const pairs = (lo, hi, ok) => { const out = []; for (let a = lo; a <= hi; a++) for (let b = a + 1; b <= hi; b++) if (b % a && ok(a, b)) out.push([a, b]); return out; };
  const T02 = pool([6, 8], pairs(4, 18, (a, b) => lcm(a, b) <= 72 && lcm(a, b) / a <= 6), 2); // yöntem tahtası katları 6. kata kadar yazar
  const T04 = pool([24, 36], pairs(16, 75, (a, b) => gcd(a, b) >= 6 && (a + b) / gcd(a, b) <= 11), 4);
  const T06 = pool([4, 6], pairs(4, 30, (a, b) => lcm(a, b) / a <= 4 && lcm(a, b) <= 90), 6); // tahtadaki kat listeleri kısa kalsın
  const T07 = [[11, 15, 7, 21, 9, 13], [17, 27, 5, 33, 23, 15], [19, 25, 11, 39, 31, 21], [29, 49, 3, 51, 13, 35], [37, 45, 2, 57, 41, 1]];
  const T08 = [[[4, 0], [6, 0]], [[7, 5], [2, 5]], [[3, 5], [8, 0]], [[5, 0], [1, 5]]]; // [yüzler basamağı, birler basamağı]
  // 30 gösterim sayısıdır, soru olmaz: çocuk gösterimi kopyalayamasın.
  const primesOf = (n) => { const out = []; for (const p of [2, 3, 5, 7]) while (n % p === 0) { out.push(p); n /= p; } return n === 1 ? out : []; };
  const T09 = pool(60, Array.from({ length: 161 }, (_, i) => i + 40).filter((n) => { const f = primesOf(n); return f.length >= 3 && f.length <= 5 && new Set(f).size >= 2; }), 9);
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
    task('T06', 4, 'Fener sayacı', 'lantern', T06.length, (v) => {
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
    task('T14', 9, 'Ters işlem kasası', 'scale', T14.length, (v) => { const [k, t] = T14[v]; return [count(t - k, 'Salı dengele: ▢ sandığın ağırlığını koy.', { head: `▢ + ${k} = ${t}`, vals: [20, 10, 5, 1], unit: 'kg', label: (x) => `${x} kg`, look: 'weight', target: 'scale', more: { k, t } })]; }, 'Toplamdan bilinen ağırlığı çıkar.'),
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
  function diagnose(id0, k, st, chosen) {
    const id = st.tid || id0;
    const E = (code, text) => ({ code: `E_${id}_${code}`, text });
    if (st.way === 'dial') { const n = Number(chosen.join('')), hit = st.wrong.find((w) => w[0] === n); return hit ? { code: `E_${id}_${hit[1]}`, text: hit[2] } : { code: `E_${id}_SONUC`, text: `${n} olmaz: ${st.miss}` }; }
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
    const v = value(st, chosen), w = st.want, more = v > w, diff = st.target === 'tower' ? len(Math.abs(w - v), st.unit || 'cm') : show(st, Math.abs(w - v)); // kule: karttaki “Kalan” ile aynı birim
    if (id === 'T01') {
      const raw = chosen.reduce((n, i) => n + num(st.items[i].label.split(' ')[0]), 0);
      if (Math.abs(raw - num(st.head.split(' ')[0])) < 0.001) return E('BIRIM', 'Birimi çevirmeden topladın: 1 m = 100 cm.');
    }
    const mine = st.target === 'tower' ? 'Yaptığın kule' : st.target === 'gap' ? 'Yaptığın köprü' : 'Yaptığın dizi';
    const gone = st.target === 'tower' ? ' Bloklar geri gitti.' : ''; // “Kalan” yeniden baştan sayar; kart bunu söyler // yanlışta parçalar kaldırılır: cümle kaldırılan denemeyi anlatır
    if (id === 'T01' || id === 'T11' || id === 'T17') return E(more ? 'UZUN' : 'KISA', more ? `${mine} ${diff} uzun oldu.${gone}` : `${mine} ${diff} kısa kaldı.${gone}`);
    if (id === 'T05') return E('KALAN', more ? `${mine} gereken boydan ${diff} uzun oldu.${gone}` : `${mine} ${diff} kısa kaldı.${gone}`);
    if (id === 'T06' && st.way === 'carry') {
      const [a, b] = st.times, l = lcm(a, b), one = [a, b].find((x) => v === Math.floor(st.end / x));
      if (one) return E('TEK', `${v}, yalnız ${one} saniyelik fenerin yanma sayısı. İkisinin birlikte yandığı anları say.`);
      if (v === l) return E('AN', `${l} bir saniye: ilk ortak yanış. Soru kaç KEZ: o anları say.`);
      return v > st.want ? E('SIRA', `Fazla: ${v}. ortak yanış ${v * l}. saniyede olur, ${ek(st.end, 'acc')} geçer.`) : E('SIRA', `Eksik: ${v}. ortak yanıştan sonra ${ek(st.end, 'dat')} kadar bir tane daha sığar.`);
    }
    if (id === 'T02') { const [a, b] = st.head.match(/\d+/g).map(Number); if (v && v % a === 0 && v % b === 0) return E('KUCUK', `${v} ikisinin de katı, ama daha küçüğü de var.`); const x = v % a ? a : b; return E('DEGIL', `${v}, ${ek(x, 'gen')} katı değil: ${v} ÷ ${x} işleminde ${v % x} artar.`); }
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
    if (id === 'T19') return E('KM', more ? `${mine} toplam yoldan ${diff} uzun oldu.${gone}` : `${mine} toplam yoldan ${diff} kısa kaldı.${gone}`);
    if (id === 'T31') return E('ADET', more ? `${mine} ${diff} fazla uzadı.${gone}` : `${mine} ${diff} kısa kaldı.${gone}`);
    return E(k ? 'PAY' : 'YUZDE', k ? `${st.k}×${v} = ${st.k * v}; kalanla aynı değil.` : `Ayrılan %${st.p}; kalan bu değil.`);
  }

  TASKS.push({ id: 'T31', code: 'G6-MAT-8', official: 'MAT.6.1.8', title: 'Blok kulesi', scene: 'stop', variants: 24, make: () => [], hint: 'Önce iki uzunluğu aynı birime çevir.' });
  TASKS.push({ id: 'T21', code: 'G6-MAT-3', official: 'MAT.6.1.3', title: 'Asal çarpan duvarı', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T22', code: 'G6-MAT-3', official: 'MAT.6.1.3', title: 'Farklı asallar', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T23', code: 'G6-MAT-2', official: 'MAT.6.1.2', title: '4’e bölünen taşlar', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T24', code: 'G6-MAT-2', official: 'MAT.6.1.2', title: 'Bölünmeyen taş', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T25', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'Örüntü kasası', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T26', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'İfade kasası', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T27', code: 'G6-MAT-7', official: 'MAT.6.1.7', title: 'Kesir kadarı', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T28', code: 'G6-MAT-7', official: 'MAT.6.1.7', title: 'Yüzde sandığı', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T29', code: 'G6-MAT-4', official: 'MAT.6.1.4', title: 'Burpo’nun böleni', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T30', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'Burpo’nun kuralı', scene: 'stop', variants: 24, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  const ERROR_CODES = { T01: ['BIRIM', 'KISA', 'UZUN'], T02: ['DEGIL', 'KUCUK'], T03: ['UC', 'IKI', 'HIC'], T04: ['BOLMEZ', 'BUYUK', 'ICERIK'], T05: ['KALAN'], T06: ['KAT', 'SIRA', 'TEK', 'AN'], T07: ['BILESIK'], T08: ['DOKUZ'], T09: ['BILESIK', 'CARPIM'], T10: ['KARO', 'SAYI'], T11: ['KISA', 'UZUN'], T12: ['KOVA'], T13: ['PAY'], T14: ['CARP', 'DENGE', 'SONUC'], T15: ['GRUP', 'SONUC'], T16: ['INDIRIM', 'UCRET'], T17: ['KISA', 'UZUN'], T18: ['KESIR', 'BOY'], T19: ['KM'], T20: ['YUZDE', 'PAY'], T21: ['ASAL', 'CARPIM'], T22: ['TEKRAR', 'BOLEN', 'SAYI'], T23: ['SON'], T24: ['BOLUNUR'], T25: ['KURAL', 'ADIM', 'SONUC'], T26: ['CARP', 'SIRA', 'CIKAR', 'SONUC'], T27: ['PARCA', 'KALAN', 'PAY'], T28: ['YUZDE', 'KALAN'], T29: ['BUYUK', 'BOLMEZ', 'KAT'], T30: ['KURAL'], T31: ['ADET'] };
  // ---- Canavar soruları: ada parçası 1'de T02, T09, T04 canavarların başının üstünde sorulur ----
  /** Seçenekler yanlış yöntemlerin sonuçlarıdır; rastgele seçim 1/6. */
  const choices = (want, wrong) => { const out = [want]; for (const x of wrong) if (Number.isInteger(x) && x > 0 && !out.includes(x) && out.length < 6) out.push(x); for (let k = 1; out.length < 6; k++) if (!out.includes(want + k)) out.push(want + k); return out.sort((a, b) => a - b); };
  const one = (want, wrong, o) => { const list = choices(want, wrong); return { way: 'feed', mode: 'one', items: list.map((v) => ({ v, label: String(v), inf: 1 })), want, solution: [list.indexOf(want)], unit: '', ...o }; };
  const MONSTER = {
    T02: (v) => { const [a, b] = T02[v], l = lcm(a, b); return [one(l, [a * b, a + b, gcd(a, b), 2 * l, l - Math.min(a, b)], { head: `${a} ve ${b}`, big: `${a} ve ${b}`, ask: 'İkisinin de katı olan en küçük sayı', expl: 'Kat: sayının 1, 2, 3… ile çarpımı. 6’nın katları: 6, 12, 18.' })]; },
    T04: (v) => { const [a, b] = T04[v], g = gcd(a, b); return [one(g, [g / 2, lcm(a, b), b - a, g * 2, 2], { head: `${a} elma, ${b} armut`, tag: `${a} ve ${b}`, big: `${a} elma, ${b} armut`, ask: 'En çok kaç sepete eşit dağıtılır?', expl: 'Her sepette aynı sayıda meyve olur, hiç meyve artmaz.' }), one(a / g + b / g, [a / g, b / g, g, a + b, b / g - a / g], { head: `${g} sepet`, big: `${a} elma, ${b} armut, ${g} sepet`, ask: 'Bir sepette toplam kaç meyve olur?', pair: [a, b], sets: g })]; },
    T09: (v) => { const n = T09[v], vals = [2, 3, 4, 5, 6, 7], sol = []; let m = n; for (const p of [2, 3, 5, 7]) while (m % p === 0) { sol.push(vals.indexOf(p)); m /= p; } return [{ way: 'feed', mode: 'multi', product: true, items: supply(vals), want: n, solution: sol, unit: '', head: String(n), big: `Çarpımı ${n} yap!`, ask: 'Yalnız asal sayılar ver.', expl: 'Asal sayı: yalnız 1’e ve kendisine bölünür. 2, 3, 5, 7 gibi.' }]; },
    T06: (v) => { const [a, b] = T06[v], l = lcm(a, b), k = 2 + (v % 2), end = l * k + a; /* son an ortak yanışa denk gelmez */ return [one(k, [k + 1, Math.floor(end / a), Math.floor(end / b), l, k - 1], { head: `${a} sn ve ${b} sn`, tag: `${a} sn, ${b} sn`, big: `Fenerler ${a} ve ${b} saniyede bir yanıyor`, ask: `0’dan sonra ${end}. saniyeye kadar kaç kez birlikte yanar?`, expl: 'Sayaç 0’da başlar, 0. saniye sayılmaz. Birlikte yandıkları anlar ortak katlardır.', end, times: [a, b] })]; },
  };
  const monster = (id, v) => MONSTER[id](v).map((s, k) => ({ ...(s.product ? { ...s, mode: 'multi' } : s), tid: id, n: v, part: k + 1, hint: s.hint || MONSTER_HINT[id](s, k) }));
  const MONSTER_HINT = { T02: (s) => `${s.head.replace(' ve ', ' ile ')}: büyük sayının katlarını say, ötekine bölünen ilkini bul.`, T04: (s, k) => (k ? 'Elmayı ve armudu sepet sayısına ayrı ayrı böl, sonra topla.' : 'İki sayıyı da artansız bölen sayıları dene; en büyüğünü al.'), T09: (s) => `${ek(s.want, 'acc')} önce 2’ye, sonra 3’e, 5’e bölmeyi dene.`, T06: () => 'Birlikte yandıkları ilk anı bul, sonra o aralıkla say.' };
  /** Kule kartındaki çubuk: hazır duran parça da kulenin boyudur; "Kalan" hep hedeften kule boyu çıkınca kalandır. */
  const towerBar = (st, bag, showLeft) => { const built = st.built || 0, total = built + st.want, now = built + value(st, bag), u = st.unit || 'cm'; return { pct: Math.min(100, (now / total) * 100), now: `Kulen: ${len(now, u)}${built ? ` (${len(built, u)} hazırdı)` : ''}`, left: `Kalan: ${showLeft ? len(Math.max(0, total - now), u) : 'sen hesapla'}` }; };
  /** Doğru cevaptan sonraki başlık: çarpımda çocuğun kurduğu işlem yazar (“60 → 60” boş bir satırdır). */
  const flash = (st, chosen) => {
    if (st.product) return `${chosen.map((i) => st.items[i].v).join(' × ')} = ${st.want}`;
    const h = st.head || '', v = show(st, st.want); // çıplak sayı kopuk kalır: neyin sayısı olduğu yazılır
    return `${h} → ${/elma/.test(h) ? `${v} sepet` : /sepet$/.test(h) ? `her sepette ${v} meyve` : / sn/.test(h) ? `${v} kez` : v}`;
  };
  const value2 = (st, bag) => (st.product ? bag.reduce((n, i) => n * st.items[i].v, bag.length ? 1 : 0) : value(st, bag));
  // ---- Türkçe ekler: sayının okunuşundaki son sözcüğe göre (40’ı, 42’yi, 56’yı, %20’si, 6’nın). ----
  const ONES = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz'], TENS = ['', 'on', 'yirmi', 'otuz', 'kırk', 'elli', 'altmış', 'yetmiş', 'seksen', 'doksan'];
  const lastWord = (n) => (n % 10 ? ONES[n % 10] : n % 100 ? TENS[(n % 100) / 10] : n === 0 ? 'sıfır' : n % 1000 ? 'yüz' : 'bin');
  /** kind: acc (-i), poss (-si), dat (-e), gen (-in), loc (-de), abl (-den). Kesme işaretiyle döner. */
  function ek(n, kind) {
    const w = lastWord(Math.abs(Number(n))), vs = w.match(/[aeıioöuü]/g), v = vs[vs.length - 1], open = /[aeıioöuü]$/.test(w);
    const i = { a: 'ı', ı: 'ı', o: 'u', u: 'u', e: 'i', i: 'i', ö: 'ü', ü: 'ü' }[v], a = 'aıou'.includes(v) ? 'a' : 'e', d = /[çfhkpsşt]$/.test(w) ? 't' : 'd';
    const s = kind === 'acc' ? (open ? 'y' : '') + i : kind === 'poss' ? (open ? 's' : '') + i : kind === 'dat' ? (open ? 'y' : '') + a : kind === 'gen' ? (open ? 'n' : '') + i + 'n' : kind === 'loc' ? d + a : d + a + 'n';
    return `${n}’${s}`;
  }
  // ---- Uzunluk yazımı tek yerden: değer kendi biriminde verilir (mm, cm, m, km). ----
  const MM = { mm: 1, cm: 10, m: 1000, km: 1000000 };
  function len(v, unit) {
    const x = Math.round(v * MM[unit]);
    const to = unit === 'cm' && x >= 1000 ? 'm' : unit === 'm' && x >= MM.km ? 'km' : unit;
    return `${tr(x / MM[to])} ${to}`;
  }

  // ---- Soru havuzları: her tekrar yeni sayı ve yeni söz. n. soru hep aynıdır (sabit tohum). ----
  const range = (a, b, step = 1) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, k) => a + k * step);
  const factors = (n) => { const f = []; let m = n; for (let p = 2; m > 1; p++) while (m % p === 0) { f.push(p); m /= p; } return f; };
  const digits = (n) => String(n).split('').reduce((a, d) => a + Number(d), 0);
  const seedOf = (id, n) => [...id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) + n * 7919;
  const pools = {};
  const from = (id, make) => (n) => { const p = (pools[id] ||= shuffle(rnd(seedOf(id, 0)), make())); return p[n % p.length]; };
  const some = (r, list, k) => shuffle(r, list).slice(0, k);
  const say3 = (n, list) => list[n % list.length];
  /** Üç yanlış: doğruyla ve birbiriyle aynı olan atılır. */
  const three = (right, list) => { const out = []; for (const w of list) if (w && out.length < 3 && String(w[0]) !== String(right) && !out.some((o) => String(o[0]) === String(w[0]))) out.push(w); return out; };
  const choose = (title, ask, expl, right, wrong, hint, r) => {
    const list = shuffle(r, [{ label: String(right) }, ...three(right, wrong).map(([l, code, text]) => ({ label: String(l), err: [code, text] }))]);
    const at = list.findIndex((x) => !x.err);
    return { way: 'kick', items: list, answer: at, title, big: title, ask, expl, head: title, unit: '', solution: [at], want: at, hint };
  };
  const pairsOf = (gs, ms) => gs.flatMap((g) => ms.flatMap((m) => ms.filter((k) => k > m && gcd(m, k) === 1).map((k) => [g * m, g * k, g])));

  const PRIMES = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  const COMPOSITE = [21, 27, 33, 35, 39, 45, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95];
  const p07 = from('T07', () => PRIMES), p21 = from('T21', () => range(40, 220).filter((n) => factors(n).length >= 3 && factors(n).length <= 5 && factors(n).some((p) => p > 2)));
  const p10 = from('T10', () => pairsOf([4, 6, 8, 9, 10, 12, 15], [2, 3, 4, 5])), p22 = from('T22', () => range(30, 210).filter((n) => factors(n).length >= 3));
  const div = (w, k) => w % k === 0;
  const TNT = {
    T07: (n) => { const p = p07(n), r = rnd(seedOf('a07', n)); return choose(say3(n, ['Hangi sayıda blok yalnız tek sıra olur?', 'Hangi sayıdaki bloklar yalnız tek sıra olur?', 'Bunlardan hangisi asal sayı?']), 'Asal sayıyı bul ve onun TNT’sini patlat.', 'Asal sayı: yalnız 1’e ve kendisine bölünür.', p, some(r, COMPOSITE, 3).map((w) => { const d = [3, 5, 7].find((x) => w % x === 0); return [w, 'BILESIK', `${w} = ${d} × ${w / d}: ${d} eş sıra da olur.`]; }), `Her sayıyı 3’e, 5’e ve 7’ye bölmeyi dene.`, r); },
    T21: (n) => {
      const x = p21(n), r = rnd(seedOf('a21', n)), f = factors(x), show = (a) => a.join(' × '), prod = (a) => a.reduce((p, q) => p * q, 1);
      const why = (a) => { const c = a.find((v) => factors(v).length !== 1); return c ? [show(a), 'ASAL', `${c} asal değil: ${factors(c).join(' × ')}.`] : [show(a), 'CARPIM', `${show(a)} = ${prod(a)}, ${x} etmez.`]; };
      const merged = [f[0] * f[1], ...f.slice(2)], fewer = f.slice(1), other = [...f.slice(0, -1), f[f.length - 1] === 3 ? 5 : 3].sort((a, b) => a - b), extra = [...f, 2].sort((a, b) => a - b);
      return choose(say3(n, [`${x} sayısının asal çarpanları`, `Hangi çarpım ${x} eder ve hepsi asaldır?`, `${x} = asal × asal × …`]), 'Doğru çarpımın TNT’sini patlat.', 'Sayıyı en küçük asaldan başlayarak böl: 2, 3, 5, 7.', show(f), some(r, [merged, fewer, other, extra], 4).map(why), `${x} sayısını önce ${ek(f[0], 'dat')} böl, kalanı yine böl.`, r);
    },
    T10: (n) => { const [a, b, g] = p10(n), r = rnd(seedOf('a10', n)), low = g / factors(g)[0]; return choose(say3(n, [`Zemin ${a} m × ${b} m. En büyük kare taş?`, `${a} m ve ${b} m’lik zemine en büyük kare karo`, `${a} × ${b} metrelik avlu: karo kenarı en çok kaç?`]), 'Boşluk kalmayacak. Kenar kaç metre olmalı?', 'Kenar, iki uzunluğu da tam bölen en büyük sayıdır.', `${g} m`, [[`${low} m`, 'KARO', `${low} m de tam böler, ama daha büyüğü var.`], [`${a} m`, 'SAYI', `${b}, ${ek(a, 'dat')} tam bölünmez.`], [`${g + 1} m`, 'SAYI', `${g + 1}, iki kenarı birden tam bölmez.`], [`${2 * g} m`, 'SAYI', `${2 * g}, iki kenarı birden tam bölmez.`]], `${a} ve ${ek(b, 'acc')} bölen sayıları yaz; ortak olanların en büyüğünü al.`, r); },
    T22: (n) => {
      const x = p22(n), r = rnd(seedOf('a22', n)), f = factors(x), u = [...new Set(f)], d = u.length, tau = range(1, x).filter((k) => x % k === 0).length, list = `${ek(x, 'gen')} asal çarpanları: ${u.join(', ')}.`;
      return choose(say3(n, [`${x} sayısının kaç farklı asal çarpanı var?`, `${x} kaç farklı asal sayıya bölünür?`, `${x}: farklı asal çarpanları say`]), 'Sayının yazdığı TNT’yi patlat.', 'Aynı asal tekrar ederse bir kez sayılır.', d, [f.length > d && [f.length, 'TEKRAR', `${f.length}, tekrar edenlerle sayılmış. ${list}`], [tau, 'BOLEN', `${tau}, bütün bölenlerin sayısı. ${list}`], [d + 1, 'SAYI', list], d > 1 && [d - 1, 'SAYI', list], [d + 2, 'SAYI', list]], `${x} = ${f.join(' × ')}. Farklı olanları say.`, r);
    },
  };
  const near = (r, x, ok, k = 40) => { const c = range(x - k, x + k).filter((w) => w > 9 && w !== x && ok(w)); return c[Math.floor(r() * c.length)]; };
  const p03 = from('T03', () => range(402, 2400, 6)), p23 = from('T23', () => range(104, 996, 4)), p08 = from('T08', () => range(315, 4995, 45));
  const DIVS = [2, 3, 4, 5, 6, 9, 10]; // bölünebilme kuralı olan sayılar (8 yok)
  const PAIRS = [[3, 4], [3, 5], [4, 9], [2, 9], [5, 6], [3, 10], [4, 5]];
  const p24 = from('T24', () => PAIRS.flatMap(([a, b]) => range(300, 960).filter((n) => n % a === 0 && n % b === 0 && DIVS.filter((k) => n % k === 0).length >= 3 && DIVS.some((k) => n % k !== 0)).filter((_, k) => k % 3 === 1).map((x) => [a, b, x])));
  const STONES = {
    T03: (n) => { const x = p03(n), r = rnd(seedOf('a03', n)); const why = (w) => [w, w % 2 === 0 ? 'IKI' : w % 3 === 0 ? 'UC' : 'HIC', w % 2 === 0 ? `${w} çift ama rakam toplamı ${digits(w)}: 3’e bölünmez.` : w % 3 === 0 ? `${w} 3’e bölünür ama tek sayı.` : `${w} ne 2’ye ne 3’e bölünür.`]; return choose(say3(n, ['6’ya tam bölünen taşa zıpla', 'Hangi sayı 6’ya kalansız bölünür?', '6 ile bölünebilen taşı bul']), 'Yanlış taş batar.', 'Sayı hem 2’ye hem 3’e bölünüyorsa 6’ya bölünür.', x, [why(near(r, x, (w) => w % 2 === 0 && w % 3 !== 0)), why(near(r, x, (w) => w % 2 === 1 && w % 3 === 0)), why(near(r, x, (w) => w % 2 === 1 && w % 3 !== 0))], 'Önce son rakam çift mi bak, sonra rakamları topla.', r); },
    T23: (n) => { const x = p23(n), r = rnd(seedOf('a23', n)); return choose(say3(n, ['4’e tam bölünen taşa zıpla', 'Hangi sayı 4’e kalansız bölünür?', '4 ile bölünebilen taşı bul']), 'Yanlış taş batar.', 'Son iki rakam 4’e bölünüyorsa sayı 4’e bölünür.', x, some(r, [-10, -6, -2, 2, 6, 10], 3).map((k) => x + k).map((w) => [w, 'SON', `Son iki rakam ${String(w).slice(-2)}: 4’e bölünmez.`]), 'Yalnız son iki rakama bak.', r); },
    T08: (n) => { const x = p08(n), r = rnd(seedOf('a08', n)); const why = (w) => [w, 'DOKUZ', w % 5 ? `${w}, 0 ya da 5 ile bitmiyor.` : `${w}: rakam toplamı ${digits(w)}, 9’un katı değil.`]; return choose(say3(n, ['9’a ve 5’e bölünen taşa zıpla', 'Hangi sayı hem 9’a hem 5’e bölünür?', '45’in iki kuralı: 9’a ve 5’e bölünen taş']), 'İki kurala birden uyan taş.', '5: son rakam 0 ya da 5. 9: rakam toplamı 9’un katı.', x, [why(near(r, x, (w) => w % 5 === 0 && w % 9 !== 0)), why(near(r, x, (w) => w % 9 === 0 && w % 5 !== 0)), why(near(r, x, (w) => w % 9 !== 0 && w % 5 !== 0))], 'Önce son rakama bak, sonra rakamları topla.', r); },
    T24: (n) => { const [a, b, x] = p24(n), r = rnd(seedOf('a24', n)), all = DIVS, yes = some(r, all.filter((k) => x % k === 0), 3), no = some(r, all.filter((k) => x % k !== 0), 1)[0]; return choose(say3(n, [`${x} sayısı hangisine kalansız bölünmez?`, `${x}: hangi bölmede artan kalır?`, `${x} hangisiyle tam bölünemez?`]), 'O sayının yazdığı taşa zıpla.', 'Kalansız bölünme: artan olmaz.', no, yes.map((k) => [k, 'BOLUNUR', `${x} ÷ ${k} = ${x / k}, artan yok.`]), `Her seçenekle ${ek(x, 'acc')} böl; artan kalanı ara.`, r); },
  };
  const p12 = from('T12', () => range(3, 8).flatMap((n) => range(3, 8).filter((d) => d !== n).map((d) => [n, d])));
  const p18 = from('T18', () => range(2, 9).flatMap((m) => range(m + 1, 12).filter((k) => gcd(m, k) === 1).map((k) => [m, k])));
  const p27 = from('T27', () => range(3, 8).flatMap((b) => range(2, b - 1).filter((a) => gcd(a, b) === 1).flatMap((a) => [9, 12, 15, 18].map((t) => [b * t, a, b]))));
  const p28 = from('T28', () => [120, 150, 200, 250, 300, 360, 400, 500, 600].flatMap((n) => [12, 15, 20, 25, 30, 35, 40, 45].filter((p) => Number.isInteger((n * p) / 100) && (n * p) / 100 !== p && p !== 50).map((p) => [n, p])));
  const HUNT = {
    T12: (n) => { const [l, d] = p12(n), r = rnd(seedOf('a12', n)); return choose(say3(n, [`${l} litre süt, 1/${d} litrelik bardaklar`, `${l} L ayran 1/${d} L’lik bardaklara dolacak`, `Her bardak 1/${d} L. ${l} L kaç bardak eder?`]), 'Kaç bardak dolar? O sandığı aç.', `1 litreden ${d} bardak çıkar.`, l * d, [[l + d, 'KOVA', `Toplama değil: her litreden ${d} bardak çıkar.`], [l, 'KOVA', 'Her litreden birden çok bardak çıkar.'], [d, 'KOVA', `${d} bardak yalnız 1 litreden.`], [l * d - d, 'KOVA', `${l * d - d} bardak ${l - 1} litre eder.`]], `1 litre ${d} bardak. ${l} litre için ${ek(d, 'acc')} ${l} kez say.`, r); },
    T18: (n) => { const [m, k] = p18(n), r = rnd(seedOf('a18', n)); return choose(say3(n, [`${m} m halat, ${k} eş parça`, `${m} metrelik ip ${k} eşit parçaya kesildi`, `${k} kişi ${m} m kurdeleyi eşit paylaştı`]), 'Bir parça kaç metre?', 'Bölünen üste, bölen alta yazılır.', `${m}/${k} m`, [[`${k}/${m} m`, 'KESIR', `Bölünen ${m}, bölen ${k}: ${m} ÷ ${k}.`], [`1/${k} m`, 'BOY', `1/${k} m, 1 metre bölünseydi olurdu.`], [`${m} m`, 'BOY', 'Parça bütünden kısa olur.'], [`1/${m} m`, 'BOY', `Parça sayısı ${k}, ${m} değil.`]], `${ek(m, 'acc')} ${ek(k, 'dat')} bölüyorsun.`, r); },
    T27: (n) => { const [t, a, b] = p27(n), r = rnd(seedOf('a27', n)), one = t / b; return choose(say3(n, [`${t} altının ${a}/${b} kadarı`, `Sandıktaki ${t} altının ${a}/${b}’${ek(b, 'poss').split('’')[1]} kaç altın?`, `${t} elmanın ${a}/${b} kadarı satıldı. Kaç elma?`]), 'Sayının yazdığı sandığı aç.', `Önce ${b} eş parçaya böl, sonra ${a} parçasını al.`, one * a, [[one, 'PARCA', `${one} yalnız bir parça. ${a} parça isteniyor.`], [t - one * a, 'KALAN', `${t - one * a} geriye kalan.`], [t - a, 'PAY', 'Payı çıkarmak olmaz: önce eş parçalara böl.'], [t + a, 'PAY', 'Parça bütünden büyük olamaz.']], `Bir parça: ${t} ÷ ${b} = ${one}. Kaç parça isteniyor?`, r); },
    T28: (n) => { const [t, p] = p28(n), r = rnd(seedOf('a28', n)), w = (t * p) / 100; return choose(say3(n, [`${t} altının %${ek(p, 'poss')}`, `${t} kişilik okulun %${ek(p, 'poss')} kaç kişi?`, `${t} sayısının %${ek(p, 'poss')}`]), 'Sayının yazdığı sandığı aç.', `%${p}: her 100’de ${p} tane.`, w, [[p, 'YUZDE', `${p} yalnız 100’de ${p} demektir; bütün ${t}.`], [t - w, 'KALAN', `${t - w} geriye kalan.`], [t - p, 'YUZDE', 'Yüzdeyi çıkarma; yüzdesini bul.'], [t / 10, 'YUZDE', `${t / 10} yalnız %10.`]], `%1: ${String(t / 100).replace('.', ',')}. Bunu ${p} ile çarp.`, r); },
  };
  const p29 = from('T29', () => pairsOf([6, 8, 12, 14, 15, 16, 18, 24], [2, 3, 4, 5, 7]).filter(([a, b]) => b < 100));
  const p30 = from('T30', () => range(2, 8).flatMap((d) => range(-1, 6).filter((c) => c !== 0 && d + c > 0).map((c) => [d, c])));
  const rule = (a, b) => `${a === 1 ? '' : a}n${b > 0 ? ` + ${b}` : b < 0 ? ` − ${-b}` : ''}`;
  const BOSS = {
    T29: (n) => { const [a, b, x] = p29(n), r = rnd(seedOf('a29', n)), low = x / factors(x)[0]; return choose(say3(n, [`${a} ve ${ek(b, 'acc')} birden bölen en büyük sayı`, `${a} fındık, ${b} ceviz: en çok kaç eş torba?`, `${a} ile ${ek(b, 'gen')} en büyük ortak böleni`]), 'O sayıyı Burpo’ya ver.', 'Bölen: sayıyı kalansız bölen sayı.', x, [[low, 'BUYUK', `${low} de böler, ama daha büyüğü var.`], [b - x, 'BOLMEZ', `${b - x}, iki sayıyı birden tam bölmez.`], [2 * a, 'KAT', `${2 * a}, ${ek(a, 'abl')} büyük: ${ek(a, 'acc')} bölemez.`], [x + 1, 'BOLMEZ', `${x + 1}, iki sayıyı birden tam bölmez.`]], `İki sayının bölenlerini yaz; en büyük ortağı seç.`, r); },
    T30: (n) => {
      const [d, c] = p30(n), r = rnd(seedOf('a30', n)), v = (k) => d * k + c, row = [1, 2, 3].map(v);
      const why = ([a, b]) => { const k = [1, 2, 3].find((i) => a * i + b !== v(i)); return k ? [rule(a, b), 'KURAL', `n = ${k} için ${rule(a, b)} = ${a * k + b}, tabloda ${v(k)}.`] : null; };
      return { ...choose(say3(n, [`n: 1, 2, 3 → taş: ${row.join(', ')}`, `1., 2., 3. adımdaki taş: ${row.join(', ')}`, `Tablo (adım→taş): 1→${row[0]}, 2→${row[1]}, 3→${row[2]}`]), 'n. adımda kaç taş olur? Kuralını Burpo’ya ver.', 'Kural, her n için tablodaki sayıyı vermeli.', rule(d, c), [why([1, d]), why([d + c, 0]), why([d, c + 1]), why([d + 1, c - 1]), why([d, -c])], `Artış her adımda ${d}. n = 1 için ${row[0]} çıkmalı.`, r), stones: row };
    },
  };
  // ---- Kasa: seçenek yok, sayı tuşlanır. İki level cebirsel ifade ve örüntü (MAT.6.2.1). ----
  const dial = (title, ask, expl, want, wrong, hint, miss = 'yerine koy, eşitlik tutmuyor.') => ({ way: 'dial', items: [], want, miss, title, big: title, ask, expl, head: title, unit: '', wrong: wrong.filter((w) => w[0] !== want && w[0] > 0), solution: String(want).split('').map(Number), hint });
  const p14 = from('T14', () => range(3, 9).flatMap((a) => range(12, 27, 3).flatMap((q) => [[a, a * q, 6 + ((a * 7 + q) % 31)]])));
  const p15 = from('T15', () => range(3, 9).flatMap((k) => range(13, 37, 4).map((x) => [k, 8 + ((k * 11 + x) % 39), x])));
  const p25 = from('T25', () => range(3, 9).flatMap((d) => [-2, -1, 2, 4, 7].flatMap((c) => [12, 17, 23].map((m) => [d, c, m]))));
  const p26 = from('T26', () => range(3, 9).flatMap((a) => [2, 3, 5, 8].flatMap((b) => [11, 14, 19].map((m) => [a, b, m]))));
  const VAULT = {
    T14: (n) => { const [a, x, b] = p14(n), t = x / a + b; return dial(say3(n, [`? ÷ ${a} + ${b} = ${t}`, `Bir sayıyı ${ek(a, 'dat')} böldüm, ${b} ekledim: ${t}`, `Sayı ÷ ${a}, sonra + ${b}, sonuç ${t}`]), '? kaç? Sayıyı tuşla.', 'Sondan başa git: önce toplananı çıkar, sonra çarp.', x, [[t - b, 'CARP', `${t - b}, sayının ${ek(a, 'dat')} bölümü; bir de ${a} ile çarp.`], [(t + b) * a, 'DENGE', `Toplananı çıkar: ${t} − ${b}.`], [t * a, 'DENGE', `Önce ${b} çıkarılmalı.`]], `Önce ${t} − ${b}. Sonra ${a} ile çarp.`); },
    T15: (n) => { const [k, e, x] = p15(n), t = k * x + e; return dial(say3(n, [`${k} eş kutu ve ${e} top: hepsi ${t} top`, `${k} × ? + ${e} = ${t}`, `${k} eş poşet, ${e} fındık daha: toplam ${t}`]), 'Bir tanesinde kaç tane var? Tuşla.', 'Önce fazla olanı çıkar, sonra eşit paylaştır.', x, [[t - e, 'GRUP', `${t - e} hepsinin toplamı; ${ek(k, 'dat')} böl.`]], `Önce ${t} − ${e}. Sonra ${ek(k, 'dat')} böl.`); },
    T25: (n) => { const [d, c, m] = p25(n), v = (k) => d * k + c, row = [1, 2, 3, 4].map(v); return dial(say3(n, [`Adım 1, 2, 3, 4 → taş sayısı ${row.join(', ')}. ${m}. adımda kaç taş?`, `Örüntü (taş sayısı): ${row.join(', ')}, … ${m}. adımda kaç?`, `Tablo (adım→taş): 1→${row[0]}, 2→${row[1]}, 3→${row[2]}, 4→${row[3]}, ${m}→?`]), `${m}. adımda kaç taş olur? Tuşla.`, 'Her adımda aynı sayı artar: artış × n, sonra baştaki fark.', v(m), [[d * m, 'KURAL', `${d} × ${m} = ${d * m}; 1. adım ${d} değil ${row[0]}, farkı ekle.`], [row[3] + d, 'ADIM', `${row[3] + d} yalnız 5. adım.`]], `Artış ${d}. n’inci adım: ${rule(d, c)}.`, `her adımda taş sayısı aynı kadar artıyor; ${m}. adıma kadar hesapla.`); },
    T26: (n) => { const [a, b, m] = p26(n), t = a * m + b; return n % 2 === 0 ? dial(say3(n / 2, [`${rule(a, b)} ifadesinde n = ${m}. Değeri?`, `n = ${m} olunca ${rule(a, b)} kaç eder?`]), 'n yerine sayıyı koy, sonucu tuşla.', 'Önce çarp, sonra ekle.', t, [[a + m + b, 'CARP', `${a}n, ${a} ile n’nin çarpımıdır.`], [a * (m + b), 'SIRA', `Önce ${a} × ${m}, sonra + ${b}.`]], `${a} × ${m} kaç? Üstüne ${b} ekle.`, 'n yerine sayıyı koyup yeniden hesapla.') : dial(say3((n - 1) / 2, [`${rule(a, b)} = ${t} ise n kaç?`, `n’inci sırada ${rule(a, b)} koltuk var. ${t} koltuk kaçıncı sırada?`]), 'n’yi bul ve tuşla.', 'Sondan başa git: önce çıkar, sonra böl.', m, [[t - b, 'CIKAR', `${t - b}, ${a}n’nin değeri; n için ${ek(a, 'dat')} böl.`]], `${t} − ${b} = ${t - b}. Bunu ${ek(a, 'dat')} böl.`); },
  };
  // ---- Sayı Kulesi: farklı boyda bloklar; çocuk “Kule tamam” der. Fazlası devrilir. ----
  const LENGTHS = [25, 30, 35, 40, 45, 55, 60, 65, 70, 75, 80, 90, 110, 120];
  const spell = (v, k) => (k % 3 === 0 ? `${v} cm` : k % 3 === 1 ? `${tr(v / 100)} m` : `${v * 10} mm`);
  const stack = (r, k) => { const picked = some(r, LENGTHS, 3), other = some(r, LENGTHS.filter((v) => !picked.includes(v)), 3); const all = shuffle(r, [...picked, ...other]); return { want: picked.reduce((a, b) => a + b, 0), items: all.map((v, i) => ({ v, label: spell(v, k + i) })), solution: picked.map((v) => all.indexOf(v)) }; };
  const tower = (o) => ({ way: 'carry', target: 'tower', mode: '', title: o.title, big: o.title, head: o.goal, ask: o.ask, expl: 'Önce aynı birime çevir: 1 m = 100 cm = 1000 mm; 1 km = 1000 m.', ...o });
  const TOWER = {
    T05: (n) => { const r = rnd(seedOf('a05', n)), s = stack(r, n), built = 100 + 5 * Math.floor(r() * 25), total = built + s.want; return tower({ ...s, built, builtLabel: spell(built, n + 1), unit: 'cm', goal: len(total, 'cm'), title: say3(n, [`Kulenin boyu ${len(total, 'cm')} olacak`, `Hedef: ${len(total, 'cm')} yükseklik`, `${len(total, 'cm')}’lik kule yapılacak`]).replace('cm’lik', 'cm’lik').replace('m’lik', 'm’lik'), ask: `${spell(built, n + 1)} hazır. Kalanı koy, “Kule tamam” de.`, hint: `Önce ${spell(built, n + 1)} uzunluğunu ${len(total, 'cm')} ile aynı birimde yaz.` }); },
    T31: (n) => { const r = rnd(seedOf('a31', n)), s = stack(r, n + 1); return tower({ ...s, unit: 'cm', goal: len(s.want, 'cm'), title: say3(n, [`Kule ${len(s.want, 'cm')} olacak`, `Bloklarla ${len(s.want, 'cm')} yükselt`, `Tam ${len(s.want, 'cm')}’lik kule`]), ask: 'Uygun blokları koy, sonra “Kule tamam” de.', hint: 'Bütün blokları santimetre yap, sonra topla.' }); },
    T17: (n) => { const r = rnd(seedOf('a17', n)), s = stack(r, n + 2), mmv = s.items.map((i) => ({ ...i, v: i.v * 10 })); return tower({ items: mmv, solution: s.solution, want: s.want * 10, unit: 'mm', goal: `${s.want * 10} mm`, title: say3(n, [`Kule ${s.want * 10} mm olacak`, `Milimetre ustası: ${s.want * 10} mm`, `Boyu ${s.want * 10} mm olan kule`]), ask: 'Uygun blokları koy, sonra “Kule tamam” de.', hint: 'Her bloğu milimetreye çevir: 1 cm = 10 mm.' }); },
    T19: (n) => { const r = rnd(seedOf('a19', n)), km = [6, 8, 9, 11, 12, 13, 14, 15][Math.floor(r() * 8)] * 100, m = 10 * (18 + Math.floor(r() * 30)), vals = [500, 100, 50, 10], want = km + m, a = `${tr(km / 1000)} km`, b = `${m} m`, sol = []; let left = want; vals.forEach((v, i) => { while (left >= v) { sol.push(i); left -= v; } }); return tower({ items: vals.map((v) => ({ v, label: v === 500 ? '0,5 km' : `${v} m`, inf: 1 })), solution: sol, want, unit: 'm', goal: `${a} + ${b}`, title: say3(n, [`İki yolun toplamı kadar kule: ${a} ve ${b}`, `${a} yürüdün, sonra ${b}. Toplam yol kulesi`, `${a} + ${b} kaç metre? O kadar kule yap`]), ask: 'Metreye çevir, blok koy; tam olunca “Kule tamam” de.', hint: `${a} kaç metre eder? Sonra ${m} ekle.` }); },
  };
  // ---- Futbol durağı: dört farklı görev, her biri üç şut. Yanlış kaleler yanlış yöntemin sonucudur. ----
  const tl = (n) => `${n} ₺`;
  const kick = (title, ask, expl, right, wrong) => { const list = [{ label: right }, ...wrong.map(([label, code, text]) => ({ label, err: [code, text] }))]; const at = (right.length * 7 + title.length) % 3; [list[0], list[at]] = [list[at], list[0]]; return { way: 'kick', items: list, answer: at, title, big: title, ask, expl, head: title, unit: '', solution: [at], want: at }; };
  /** Üç kale de farklı olsun; çakışan yanlış yerine yedek yazılır. */
  const two = (right, list, spare) => { const out = []; for (const w of [...list, ...spare]) if (w && out.length < 2 && w[0] !== right && !out.some((o) => o[0] === w[0])) out.push(w); return out; };
  const whole = (x) => Number.isInteger(x) && x > 0;
  /** n. sorudaki yiyecek: ad, -in, -den, -i hâli. */
  const ek0 = (thing) => ({ elmas: 'elması', bilet: 'bileti', 'çıkartma': 'çıkartmayı' })[thing];
  const food = (n) => (n % 3 === 2 ? ['simit', 'simidin', 'simitten', 'simidi'] : ['pide', 'pidenin', 'pideden', 'pideyi']);
  const q13 = from('T13', () => range(2, 7).flatMap((a) => range(a + 1, 11).filter((b) => gcd(a, b) === 1).map((b) => [a, b])));
  const q11 = from('T11', () => [120, 160, 240, 280, 320, 360, 440, 480, 520, 600].flatMap((l) => [15, 25, 30, 35, 40, 45].filter((p) => Number.isInteger((l * p) / 100)).map((p) => [l, p])));
  const q16 = from('T16', () => [60, 80, 120, 160, 200, 240, 260, 300, 360, 400].flatMap((c) => [15, 20, 25, 30, 35, 40, 45].map((p) => [c, p])));
  const q20 = from('T20', () => range(80, 300, 20).flatMap((n) => [10, 20, 25, 30, 40].flatMap((p) => [4, 5, 6, 8].filter((k) => Number.isInteger((n - (n * p) / 100) / k)).map((k) => [n, p, k]))));
  const SOCCER = {
    T13: (n) => { const [a, b] = q13(n), r = `${a}/${b}`, [x, , abl, acc] = food(n); return { hint: `Önce bir ${acc} ${b} parçaya böl. Bir kişi ${a} ${x === 'pide' ? 'pidenin' : 'simidin'} her birinden bir parça alır.`, ...kick(say3(n, [`${a} pide, ${b} kişi`, `${b} arkadaş ${a} pideyi eşit paylaşıyor`, `${a} simit ${b} kişiye eşit bölünecek`]), 'Bir kişiye ne kadar düşer?', `Her ${acc} ${b} eş parçaya böl. Bir kişi her ${abl} 1/${b} alır.`, r, two(r, [[`${b}/${a}`, 'PAY', `Paylaşılan ${x} üste yazılır: ${a} ÷ ${b} = ${r}.`], [`1/${b}`, 'PAY', `1/${b} yalnız bir ${abl}. ${a} ${x} var.`]], [[`${a}/${b + 1}`, 'PAY', `${b} kişi paylaşıyor: payda ${b}.`]])) }; },
    T11: (n) => { const [len, p] = q11(n), w = len * p / 100, r = `${w} cm`; return { hint: `${len} cm’nin %10’u ${len / 10} cm. %${p} için bunu kullan.`, ...kick(say3(n, [`${len} cm’nin %${ek(p, 'poss')} kaç cm?`, `${len} cm’lik kurdelenin %${ek(p, 'poss')}`, `%${p}: ${len} cm’nin ne kadarı?`]), 'Doğru uzunluğun kalesine şut at.', `%${p}: 100 eş parçanın ${p} tanesi. Önce %10’u bul: ${len / 10} cm.`, r, two(r, [[`${p} cm`, 'KISA', `%${p}, ${p} cm demek değil.`], [`${len - w} cm`, 'UZUN', `${len - w} cm kalan kısım. Sorulan %${p}.`]], [[`${len / 10} cm`, 'KISA', `${len / 10} cm yalnız %10.`]])) }; },
    T16: (n) => { const [price, p] = q16(n), off = price * p / 100, r = tl(price - off); return { hint: `${tl(price)}’nın %10’u ${tl(price / 10)}. İndirimi bul, fiyattan çıkar.`, ...kick(say3(n, [`${tl(price)} top, %${p} indirimli`, `${tl(price)} forma %${p} ucuzladı`, `%${p} indirim: fiyat ${tl(price)} idi`]), 'İndirimden sonra kaça satılır?', 'İndirim: fiyatın o yüzdesi kadar az ödersin.', r, two(r, [[tl(off), 'INDIRIM', `${tl(off)} indirimin kendisi. Fiyattan çıkar.`], [tl(price - p), 'UCRET', `%${p}, ${p} ₺ değil: fiyatın yüzdesi.`]], [[tl(price + off), 'UCRET', 'İndirim fiyatı azaltır.']])) }; },
    T20: (m) => { const [n, p, k] = q20(m), left = n - n * p / 100, r = String(left / k), [thing, first, who, ask] = [['elmas', 'kaleciye', 'oyuncu', 'Bir oyuncu kaç elmas alır?'], ['bilet', 'öğretmenlere', 'sınıf', 'Bir sınıf kaç bilet alır?'], ['çıkartma', 'albüme', 'kişi', 'Bir kişi kaç çıkartma alır?']][m % 3]; return { hint: `Önce ${ek(n, 'abl')} ayrılan ${n - left} tanesini çıkar, kalanı ${ek(k, 'dat')} böl.`, ...kick(say3(m, [`${n} elmas: %${ek(p, 'poss')} kaleciye, kalanı ${k} oyuncuya`, `${n} bilet: %${ek(p, 'poss')} öğretmenlere, kalanı ${k} sınıfa`, `${n} çıkartmanın %${ek(p, 'poss')} albüme, kalanı ${k} kişiye`]), ask, `İki adım: önce ${first} gideni çıkar, sonra kalanı eşit böl.`, r, two(r, [whole(n / k) && [String(n / k), 'PAY', `Önce ${first} giden ${n - left} ${ek0(thing)} çıkar.`], whole((n - left) / k) && [String((n - left) / k), 'PAY', `Paylaşılan kalandır, ${first} giden değil.`], [String(left), 'PAY', `${left} kalan. Onu ${ek(k, 'dat')} böl.`]], [[String(left / k + k), 'YUZDE', 'Kalanı bulup eşit böl.']])) }; },
  };
  // ---- Yöntem: örnekte ve ikinci yanlıştan sonra açılan küçük tahta. Son adımı hep çocuk yapar. ----
  const list = (a) => a.join(', ');
  const divisors = (n) => range(1, n).filter((d) => n % d === 0);
  const multiples = (n, k = 6) => range(1, k).map((i) => n * i);
  const ladder = (x) => { const out = []; let m = x; for (const p of factors(x).slice(0, -1)) { out.push(`${m} ÷ ${p} = ${m / p}`); m /= p; } return out; };
  const M_ = (steps, vis) => ({ steps, vis });
  const METHOD = {
    T07: () => M_(['Sayı eş sıralara dizilebiliyorsa asal değildir: 21 = 3 sıra 7.', 'Sıra sıra dizilemeyen sayı asaldır.', 'Şimdi sen: seçenekleri 3’e, 5’e, 7’ye böl.'], { k: 'rows', r: 3, c: 7 }),
    T21: (n) => M_([...ladder(p21(n)).slice(0, -1), 'Kalanı da asal olana kadar böl.', 'Şimdi sen: bu asalların çarpımını seç.'].slice(-4)),
    T10: (n) => { const [a, b] = p10(n); return M_([`${ek(a, 'gen')} bölenleri: ${list(divisors(a))}`, `${ek(b, 'gen')} bölenleri: ${list(divisors(b))}`, 'Şimdi sen: ikisinde de olan en büyüğünü seç.']); },
    T22: (n) => { const x = p22(n); return M_([`${x} = ${factors(x).join(' × ')}`, 'Aynı asalı bir kez say.', 'Şimdi sen: kaç farklı asal var?']); },
    T03: () => M_(['6 için iki kural birden: 2 ve 3.', '132: son rakam çift ✓, 1 + 3 + 2 = 6, 3’e bölünür ✓', 'Şimdi sen: taşları aynı yolla sına.']),
    T23: () => M_(['Yalnız son iki rakama bak.', '716: son iki rakam 16, 16 ÷ 4 = 4 ✓', 'Şimdi sen: taşların son iki rakamını böl.']),
    T08: () => M_(['5 için son rakam 0 ya da 5.', '9 için rakam toplamı: 675 → 6 + 7 + 5 = 18 ✓', 'Şimdi sen: iki kuralı da geçen taşı bul.']),
    T24: (n) => { const [a, b] = p24(n); return M_([`Sayıyı sırayla böl. Artan yoksa bölünür.`, `Her seçeneği aynı sayıda dene: kalan var mı?`, 'Şimdi sen: kalan bırakan seçeneğe zıpla.']); },
    T13: (n) => { const [a, b] = q13(n), [x, xGen, xAbl] = food(n); return M_([`${a} ${xGen} her birini ${b} eş parçaya böl.`, `Bir kişi her ${xAbl} 1 parça alır.`, 'Şimdi sen: aldığı parçaları kesirle yaz.'], { k: 'pie', n: b, pies: a }); },
    T11: (n) => { const [l, p] = q11(n); return M_([`Bütün ${l} cm, %100 demek.`, `%10 = ${l} ÷ 10 = ${l / 10} cm.`, `Şimdi sen: %${ek(p, 'acc').replace('’', '’')} bul.`], { k: 'bar', part: p }); },
    T16: (n) => { const [c, p] = q16(n); return M_([`Fiyat ${c} ₺, %100 demek.`, `%10 = ${c / 10} ₺.`, `Şimdi sen: %${p} indirimi bul, fiyattan çıkar.`], { k: 'bar', part: p }); },
    T20: (m) => { const [n, p, k] = q20(m); return M_([`Önce ayrılan: ${n} sayısının %${ek(p, 'poss')} = ${(n * p) / 100}.`, `Kalanı bul: ${n} − ${(n * p) / 100}.`, `Şimdi sen: kalanı ${ek(k, 'dat')} böl.`], { k: 'bar', part: p }); },
    T12: (n) => { const [l, d] = p12(n); return M_([`1 litre = ${d} bardak.`, `${l} litre: her litreden ${d} bardak.`, 'Şimdi sen: hepsini say.'], { k: 'rows', r: l, c: d }); },
    T18: (n) => { const [m, k] = p18(n); return M_([`Her metreyi ${k} eş parçaya böl: her parça 1/${k} m.`, `Bir parçaya her metreden bir tane düşer; ${m} metre var.`, 'Şimdi sen: o küçük parçaları topla.'], { k: 'strips', n: k, strips: m }); },
    T27: (n) => { const [t, a, b] = p27(n); return M_([`Bütünü ${b} eş parçaya böl.`, `Bir parça: ${t} ÷ ${b} = ${t / b}.`, `Şimdi sen: ${a} parçayı al.`], { k: 'bar', of: b, part: a }); },
    T28: (n) => { const [t, p] = p28(n); return M_([`%100 = ${t}.`, `%10 = ${String(t / 10).replace('.', ',')}.`, `Şimdi sen: %${p} kaç eder?`], { k: 'bar', part: p }); },
    T14: (n) => { const [a, x, b] = p14(n), t = x / a + b; return M_([`Son işlem “+ ${b}”. Geri al: ${t} − ${b} = ${t - b}.`, `Demek ? ÷ ${a} = ${t - b}.`, `Şimdi sen: bölmeyi geri al.`], { k: 'scale', l: `? ÷ ${a} + ${b}`, r: String(t) }); },
    T15: (n) => { const [k, e, x] = p15(n), t = k * x + e; return M_([`Terazide ${k} eş grup ve ${e} fazla, karşıda ${t}.`, `İki yandan ${e} al: ${k} grup = ${t - e}.`, `Şimdi sen: bir grupta kaç tane var?`], { k: 'scale', l: `${k} × ? + ${e}`, r: String(t) }); },
    T25: (n) => { const [d, c] = p25(n), row = [1, 2, 3, 4].map((i) => d * i + c); return M_([`Artış: ${row[1]} − ${row[0]} = ${d}.`, `n’inci adım: ${d} × n ve baştaki fark: ${row[0]} − ${d} = ${String(row[0] - d).replace('-', '−')}.`, 'Şimdi sen: sorulan adımı yerine koy.'], { k: 'table', row }); },
    T26: (n) => { const [a, b] = p26(n); return M_(n % 2 === 0 ? [`${a}n demek ${a} × n.`, 'Önce n yerine sayıyı koyup çarp.', `Şimdi sen: üstüne ${b} ekle.`] : [`${a}n + ${b}: önce çarpma, sonra ekleme yapılmış.`, `Geri al: sonuçtan ${b} çıkar.`, `Şimdi sen: kalanı ${ek(a, 'dat')} böl.`]); },
    T29: (n) => { const [a, b] = p29(n); return M_([`${ek(a, 'gen')} bölenleri: ${list(divisors(a))}`, `${ek(b, 'gen')} bölenleri: ${list(divisors(b))}`, 'Şimdi sen: ortakların en büyüğünü seç.']); },
    T30: (n) => { const [d, c] = p30(n), row = [1, 2, 3].map((i) => d * i + c); return M_([`Artış her adımda ${row[1] - row[0]}: n’in yanında bu sayı durur.`, 'Kuralda n = 1 yaz, tablodaki ilk sayı çıkmalı.', 'Şimdi sen: üç adımı da tutan kuralı seç.'], { k: 'table', row }); },
  };
  /** Bir sorunun yöntemi: soru sırası (n) havuzdaki sayıları yeniden verir. */
  function method(q) {
    if (q.way === 'feed') { const [a, b] = (q.head.match(/\d+/g) || []).map(Number); if (q.product) return M_([`${q.want} ÷ 2 ile başla: bölünüyorsa 2 bir asal parçadır.`, 'Kalanı yine en küçük asala böl.', 'Şimdi sen: asal blokları canavara ver.']); if (q.tid === 'T06') { const [x, y] = q.times, upto = (n) => list(multiples(n, Math.floor(q.end / n))); return M_([`${x} sn’lik fener: ${upto(x)}`, `${y} sn’lik fener: ${upto(y)}`, 'Şimdi sen: iki listede de olanları say.']); } if (q.part === 2) return M_([`Bir sepete düşen elma: ${a0(q)} ÷ ${q.sets}.`, `Armut: ${b0(q)} ÷ ${q.sets}.`, 'Şimdi sen: ikisini topla.']); if (q.tid === 'T04') return M_([`${ek(a, 'gen')} bölenleri: ${list(divisors(a))}`, `${ek(b, 'gen')} bölenleri: ${list(divisors(b))}`, 'Şimdi sen: ortakların en büyüğünü ver.']); return M_([`${ek(a, 'gen')} katları: ${list(multiples(a))}`, `${ek(b, 'gen')} katları: ${list(multiples(b))}`, 'Şimdi sen: iki listede de olan ilk sayıyı ver.']); }
    if (q.target === 'tower') return M_([`Hepsini aynı birime çevir: ${q.items.map((i) => [i.label, len(i.v, q.unit)]).filter(([a, b]) => a.split(' ')[1] !== b.split(' ')[1]).slice(0, 3).map((p) => p.join(' = ')).join(' · ')}`, `Hedef: ${q.goal}.`, 'Şimdi sen: blokları koy, “Kule tamam” de.']);
    return METHOD[q.tid]?.(q.n) || null;
  }
  /** İkinci yanlıştan sonra gerçekten küçük bir adım: sorunun tek parçası, kendi küçük sorusuyla. Sonra asıl soruya dönülür. */
  function mini(q) {
    const spf = (n) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n; };
    const make = (ask, ans, w1, w2, why) => {
      const list = [String(ans)]; for (const w of [w1, w2]) { let v = String(w), k = 1; while (list.includes(v)) v = String(Number(w) + k++); list.push(v); }
      const order = shuffle(rnd([...ask].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)), list);
      return { ask, options: order, answer: order.indexOf(String(ans)), why };
    };
    const div = (n, d, lead = '') => make(`${lead}${n} ÷ ${d} = ?`, n / d, n / d + 1, Math.max(1, n / d - 1), `${n} sayısını ${d} eş gruba ayır: her grupta kaç tane var?`);
    const half = (n) => div(n, spf(n));
    const count3 = (k) => make(`${ek(k, 'gen')} katlarını say: ${k}, ${2 * k}, ?`, 3 * k, 2 * k + 1, 4 * k, `Her adımda ${k} ekle: ${2 * k} + ${k}.`);
    const minus = (t, b) => make(`${t} − ${b} = ?`, t - b, t + b, t - b + 1, `${t} sayısından ${b} geri say.`);
    const ten = (n) => make(`${n} sayısının %10’u kaç? (10’a böl)`, tr(n / 10), tr(n / 100), tr(n / 10 + 10), `%10, ${n} ÷ 10 demek.`);
    const digits = (x) => { const d = String(x).split('').map(Number), t = d.reduce((a, b) => a + b, 0); return make(`${x}: rakamlarını topla. ${d.join(' + ')} = ?`, t, t + 1, t + 3, 'Rakamları tek tek topla.'); };
    const frac = (k, unit) => make(`1 ${unit} ${k} eş parçaya bölündü. Bir parça kaçta kaç?`, `1/${k}`, `${k}/1`, `1/${k + 1}`, `Alta parça sayısı (${k}), üste aldığın 1 parça yazılır.`);
    if (q.way === 'feed') {
      const [a, b] = (q.head.match(/\d+/g) || []).map(Number);
      if (q.product) return half(q.want);
      if (q.part === 2) return div(a0(q), q.sets);
      if (q.tid === 'T04') { const p = spf(gcd(a, b)); return div(a, p, 'Elmaları gruplayalım: '); }
      if (q.tid === 'T06') { const l = lcm(...q.times), m = q.want === 3 ? 2 : 3; return make(`Birlikte yanışlar: ${range(1, m).map((i) => i * l).join(', ')}. Kaç KEZ yandılar?`, m, m + 1, m * l, 'Listedeki her sayı bir yanış: tek tek say.'); }
      return count3(Math.max(a, b));
    }
    if (q.target === 'tower' || q.target === 'gap' || q.way === 'carry' && q.items.some((i) => /[a-z]m$| m$/.test(i.label))) {
      const u = q.unit || 'cm', other_ = q.items.find((i) => !String(i.label).endsWith(` ${u}`)), it = other_ || q.items[0];
      if (!other_) { const [to, k] = u === 'mm' ? ['cm', 0.1] : u === 'm' ? ['cm', 100] : ['mm', 10]; return make(`${it.label} kaç ${to} eder?`, tr(it.v * k), tr(it.v * k * 10), tr(it.v * k + 10), '1 m = 100 cm = 1000 mm, 1 cm = 10 mm.'); }
      return make(`${it.label} kaç ${u} eder?`, it.v, it.v * 10, Math.max(1, Math.round(it.v / 10)), '1 m = 100 cm = 1000 mm, 1 km = 1000 m, 1 cm = 10 mm.');
    }
    const n = q.n, other = () => Number(q.items[(q.answer + 1) % q.items.length].label);
    const M = {
      T07: () => { const c = q.items.map((i) => Number(i.label)).find((x) => x > 3 && spf(x) < x) || 21; return div(c, spf(c), `${c} taşı ${spf(c)} sıraya diz: `); },
      T21: () => half(p21(n)), T22: () => half(p22(n)),
      T10: () => half(p10(n)[0]), T29: () => half(p29(n)[0]),
      T03: () => digits(other()), T08: () => digits(other()),
      T23: () => { const x = other(), l = x % 100; return make(`${x} sayısının son iki rakamının oluşturduğu sayı hangisi?`, l, Math.floor(x / 10), l + 10, 'En sağdaki iki rakama bak.'); },
      T24: () => { const x = p24(n)[0]; return half(x % 2 && x % 3 && x % 5 ? x * 2 : x); },
      T13: () => frac(q13(n)[1], food(n)[0]),
      T11: () => ten(q11(n)[0]), T16: () => ten(q16(n)[0]), T20: () => ten(q20(n)[0]), T28: () => ten(p28(n)[0]),
      T14: () => { const [a, x, b] = p14(n); return minus(x / a + b, b); },
      T15: () => { const [k, e, x] = p15(n); return minus(k * x + e, e); },
      T25: () => { const [d, c] = p25(n); return minus(2 * d + c, d + c); },
      T30: () => { const [d, c] = p30(n); return minus(2 * d + c, d + c); },
      T26: () => { const [a, b, m] = p26(n); return n % 2 === 0 ? make(`${a} × ${m} = ?`, a * m, a + m, a * m + a, `${a} tane ${m} topla.`) : minus(a * m + b, b); },
      T12: () => { const d = p12(n)[1]; return make(`1 litre ${d} bardaksa 2 litre kaç bardak?`, 2 * d, d + 2, 3 * d, `${d} + ${d}.`); },
      T18: () => frac(p18(n)[1], 'metre'),
      T27: () => { const [t, , d] = p27(n); return div(t, d); },
    };
    return M[q.tid]?.() || null;
  }
  const a0 = (q) => q.pair[0], b0 = (q) => q.pair[1];
  const STOPS = {
    F: { name: 'Futbol', ids: ['T13', 'T11', 'T16', 'T20'], make: SOCCER, rounds: 3 },
    M: { name: 'TNT Duvarı', ids: ['T07', 'T21', 'T10', 'T22'], make: TNT, rounds: 3 },
    S: { name: 'Batan Taşlar', ids: ['T03', 'T23', 'T08', 'T24'], make: STONES, rounds: 3 },
    V: { name: 'Kasa', ids: ['T14', 'T15', 'T25', 'T26'], make: VAULT, rounds: 2 },
    C: { name: 'Sandık Avı', ids: ['T12', 'T18', 'T27', 'T28'], make: HUNT, rounds: 3 },
    N: { name: 'Sayı Kulesi', ids: ['T05', 'T31', 'T17', 'T19'], make: TOWER, rounds: 1 },
    P: { name: 'Big Burpo', ids: ['T29', 'T30'], make: BOSS, rounds: 3 },
  };
  const tagged = (make, id, n) => ({ ...make[id](n), tid: id, n });
  /** Patronun her levelinde üç aşama: kendi sorusu ve öteki küçük oyunlardan iki soru; her tekrarda sırayla değişir. */
  const BOSS_MIX = { T29: [[HUNT, 'T27'], [TNT, 'T21'], [SOCCER, 'T11'], [STONES, 'T23']], T30: [[HUNT, 'T28'], [STONES, 'T08'], [SOCCER, 'T16'], [TNT, 'T07']] };
  const noStone = (t) => (/^n: /.test(t) ? t : t.replace(/taşa zıpla/, 'sayıyı ver').replace(/taşı(?![a-zçğıöşü])/, 'sayıyı').replace(/taş(?![a-zçğıöşü:])/, 'sayı'));
  const stop = (key, id, v) => {
    const k = STOPS[key].rounds;
    if (key === 'P') { const mix = BOSS_MIX[id]; return [tagged(BOSS, id, v * 3), ...[0, 1].map((r) => { const [make, t] = mix[(v + r) % mix.length], q = tagged(make, t, 1000 + v * 3 + r); /* ödünç soruda da iş aynıdır: küp Burpo’ya verilir (taş yok) */ return { ...q, title: noStone(q.title), big: q.big && noStone(q.big), ask: 'Cevabın yazdığı küpü Burpo’ya ver.' }; }), ]; }
    return Array.from({ length: k }, (_, r) => ({ ...STOPS[key].make[id](v * k + r), tid: id, n: v * k + r }));
  };
  window.MA_CONTENT = { towerBar, mini, method, TASKS, monster, value2, stop, STOPS, MONSTERS: ['T02', 'T09', 'T04'], ERROR_CODES, ek, len, factors, ISLANDS: ['Güneşli Kuleler', 'Şapır Koyu'], gcd, lcm, rnd, shuffle, mm, cm, value, show, flash, sumLine, diagnose };
})();
