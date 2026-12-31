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
    if (st.way === 'dial') { const n = Number(chosen.join('')), hit = st.wrong.find((w) => w[0] === n); return hit ? { code: `E_${id}_${hit[1]}`, text: hit[2] } : { code: `E_${id}_SONUC`, text: `${n} olmaz: yerine koy, eşitlik tutmuyor.` }; }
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
    if (id === 'T05') return E('KALAN', more ? `Gereken boydan ${diff} uzun oldu.` : `${diff} daha gerek.`);
    if (id === 'T06' && st.way === 'carry') { const [a, b] = st.head.match(/\d+/g).map(Number), bad = v % a ? a : v % b ? b : 0; return bad ? E('KAT', `${v}, ${bad} sayısının katı değil.`) : E('SIRA', `${v} ikisinin de katı, ama daha küçüğü var.`); }
    if (id === 'T02') { const [a, b] = st.head.match(/\d+/g).map(Number); if (v && v % a === 0 && v % b === 0) return E('KUCUK', `${v} ikisinin de katı, ama daha küçüğü de var.`); const x = v % a ? a : b; return E('DEGIL', `${v} meyve ${x}'${LI(x)} sepette ${v % x} artırır.`); }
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
    if (id === 'T19') return E('KM', more ? `Toplam yoldan ${diff} fazla.` : `Toplam yoldan ${diff} eksik.`);
    if (id === 'T31') return E('ADET', more ? `Kule ${diff} fazla uzadı.` : `Kule ${diff} kısa kaldı.`);
    return E(k ? 'PAY' : 'YUZDE', k ? `${st.k}×${v} = ${st.k * v}; kalanla aynı değil.` : `Ayrılan %${st.p}; kalan bu değil.`);
  }

  TASKS.push({ id: 'T31', code: 'G6-MAT-8', official: 'MAT.6.1.8', title: 'Blok kulesi', scene: 'stop', variants: 5, make: () => [], hint: 'Önce iki uzunluğu aynı birime çevir.' });
  TASKS.push({ id: 'T21', code: 'G6-MAT-3', official: 'MAT.6.1.3', title: 'Duvar blokları', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T22', code: 'G6-MAT-3', official: 'MAT.6.1.3', title: 'Eksik çarpan', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T23', code: 'G6-MAT-2', official: 'MAT.6.1.2', title: '4’e bölünen taşlar', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T24', code: 'G6-MAT-2', official: 'MAT.6.1.2', title: 'Kalansız taş', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T25', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'Eksik çarpan kasası', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T26', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'Ortak kumbara', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T27', code: 'G6-MAT-7', official: 'MAT.6.1.7', title: 'Kesir kadarı', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T28', code: 'G6-MAT-7', official: 'MAT.6.1.7', title: 'Yüzde sandığı', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T29', code: 'G6-MAT-4', official: 'MAT.6.1.4', title: 'Burpo’nun böleni', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  TASKS.push({ id: 'T30', code: 'G6-MAT-9', official: 'MAT.6.2.1', title: 'Burpo’nun eşitliği', scene: 'stop', variants: 5, make: () => [], hint: 'Ne isteniyor? Verilen sayılara bak.' });
  const ERROR_CODES = { T01: ['BIRIM', 'KISA', 'UZUN'], T02: ['DEGIL', 'KUCUK'], T03: ['UC', 'IKI', 'HIC'], T04: ['BOLMEZ', 'BUYUK', 'ICERIK'], T05: ['KALAN'], T06: ['KAT', 'SIRA'], T07: ['BILESIK'], T08: ['DOKUZ'], T09: ['BILESIK', 'CARPIM'], T10: ['KARO', 'SAYI'], T11: ['KISA', 'UZUN'], T12: ['KOVA'], T13: ['PAY'], T14: ['DENGE', 'SONUC'], T15: ['GRUP', 'SONUC'], T16: ['INDIRIM', 'UCRET'], T17: ['KISA', 'UZUN'], T18: ['KESIR', 'BOY'], T19: ['KM'], T20: ['YUZDE', 'PAY'], T21: ['TOPLA', 'EKSIK', 'CEVRE'], T22: ['CIKAR', 'CARPAN'], T23: ['SON'], T24: ['KALAN'], T25: ['CIKAR', 'SONUC'], T26: ['ARTI', 'SONUC'], T27: ['PARCA', 'KALAN', 'PAY'], T28: ['YUZDE', 'KALAN'], T29: ['BUYUK', 'BOLMEZ', 'KAT'], T30: ['TOPLA', 'YAKIN'], T31: ['ADET'] };
  // ---- Canavar soruları: ada parçası 1'de T02, T09, T04 canavarların başının üstünde sorulur ----
  /** Seçenekler yanlış yöntemlerin sonuçlarıdır; rastgele seçim 1/6. */
  const choices = (want, wrong) => { const out = [want]; for (const x of wrong) if (Number.isInteger(x) && x > 0 && !out.includes(x) && out.length < 6) out.push(x); for (let k = 1; out.length < 6; k++) if (!out.includes(want + k)) out.push(want + k); return out.sort((a, b) => a - b); };
  const one = (want, wrong, o) => { const list = choices(want, wrong); return { way: 'feed', mode: 'one', items: list.map((v) => ({ v, label: String(v), inf: 1 })), want, solution: [list.indexOf(want)], unit: '', ...o }; };
  const MONSTER = {
    T02: (v) => { const [a, b] = T02[v], l = lcm(a, b); return [one(l, [a * b, a + b, gcd(a, b), 2 * l, l - Math.min(a, b)], { head: `${a} ve ${b}`, big: `${a} ve ${b}`, ask: 'İkisinin de katı olan en küçük sayı', expl: 'Kat: sayının 1, 2, 3… ile çarpımı. 6’nın katları: 6, 12, 18.' })]; },
    T04: (v) => { const [a, b] = T04[v], g = gcd(a, b); return [one(g, [g / 2, lcm(a, b), b - a, g * 2, 2], { head: `${a} elma, ${b} armut`, tag: `${a} ve ${b}`, big: `${a} elma, ${b} armut`, ask: 'En çok kaç sepete eşit dağıtılır?', expl: 'Her sepette aynı sayıda meyve olur, hiç meyve artmaz.' }), one(a / g + b / g, [a / g, b / g, g, a + b, b / g - a / g], { head: `${g} sepet`, big: `${g} sepet`, ask: 'Bir sepette toplam kaç meyve var?' })]; },
    T09: (v) => { const n = T09[v], vals = [2, 3, 4, 5, 6, 7], sol = []; let m = n; for (const p of [2, 3, 5, 7]) while (m % p === 0) { sol.push(vals.indexOf(p)); m /= p; } return [{ way: 'feed', mode: 'multi', product: true, items: supply(vals), want: n, solution: sol, unit: '', head: String(n), big: `Çarpımı ${n} yap!`, ask: 'Yalnız asal sayılar ver.', expl: 'Asal sayı: yalnız 1’e ve kendisine bölünür. 2, 3, 5, 7 gibi.' }]; },
    T06: (v) => { const [a, b] = T06[v], l = lcm(a, b); return [one(l, [a + b, a * b, gcd(a, b), 2 * l, Math.abs(a - b)], { head: `${a} sn ve ${b} sn`, tag: `${a} sn, ${b} sn`, big: `İki fener: ${a} ve ${b} saniyede bir`, ask: 'İlk kez kaçıncı saniyede birlikte yanar?', expl: 'Birlikte yandıkları an iki sayının da katıdır.' })]; },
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
  // ---- Seçmeli duraklar: TNT duvarı, batan taşlar, sandık avı, patron. Her görev üç tur; yanlışlar yanlış yöntemin sonucu. ----
  const pickRows = (rows) => (v) => { const [title, ask, expl, right, wrong, extra] = rows[v % rows.length]; const list = [{ label: String(right) }, ...wrong.map(([l, code, text]) => ({ label: String(l), err: [code, text] }))]; const at = (title.length + String(right).length * 3 + v) % list.length; [list[0], list[at]] = [list[at], list[0]]; return { way: 'kick', items: list, answer: at, title, big: title, ask, expl, head: title, unit: '', solution: [at], want: at, ...extra }; };
  const ASAL = 'Asal sayı: yalnız 1’e ve kendisine bölünür.';
  const TNT = {
    T07: pickRows([[7, [9, 15, 21]], [11, [15, 27, 33]], [13, [25, 39, 51]], [5, [49, 57, 35]], [17, [63, 45, 55]]].map(([p, ws]) => ['Hangi sayıdaki bloklar yalnız tek sıra dizilir?', 'Asal sayıyı bul: öteki sayılar eşit sıralara da dizilir.', ASAL, p, ws.map((w) => { const d = [3, 5, 7].find((x) => w % x === 0); return [w, 'BILESIK', `${w} = ${d} × ${w / d}: ${d} sıra da olur.`]; })])),
    T21: pickRows([[4, 6, 24], [6, 7, 42], [5, 8, 40], [7, 8, 56], [6, 9, 54]].map(([r, c, n]) => [`Duvar: ${r} sıra, her sırada ${c} blok`, 'Kaç blok var? O TNT’yi patlat.', 'Sıra sayısı × bir sıradaki blok = bütün bloklar.', n, [[r + c, 'TOPLA', `Toplama değil: ${r} sıra, her biri ${c} blok.`], [n - c, 'EKSIK', `${n - c} eksik sayım: ${r} sıra var.`], [2 * (r + c), 'CEVRE', 'O yalnız kenar ölçüsü; içteki bloklar da sayılır.']], { wall: [r, c] }])),
    T10: pickRows([[12, 18, 6], [16, 24, 8], [20, 30, 10], [18, 27, 9], [24, 32, 8]].map(([a, b, x]) => [`Zemin ${a} m × ${b} m. En büyük kare taş?`, 'Boşluk kalmayacak. Taşın kenarı kaç metre?', 'Kenar, iki uzunluğu da tam bölen en büyük sayıdır.', `${x} m`, [[`${x / 2} m`, 'KARO', 'Bu da tam böler, ama daha büyüğü var.'], [`${a} m`, 'SAYI', `${a}, ${b}’yi tam bölmez.`], [`${x + 1} m`, 'SAYI', `${x + 1}, iki kenarı birden tam bölmez.`]]])),
    T22: pickRows([[36, 4, 9], [48, 6, 8], [60, 5, 12], [72, 8, 9], [84, 7, 12]].map(([n, r, c]) => [`${n} blok, ${r} eş sıra`, 'Bir sırada kaç blok olur?', `${r} × ? = ${n}`, c, [[n - r, 'CIKAR', `Çıkarma değil: ${r} eş sıraya böl.`], [c + 1, 'CARPAN', `${r} × ${c + 1}, ${n} etmez.`], [c - 2, 'CARPAN', `${r} × ${c - 2}, ${n} etmez.`]], { wall: [r, c] }])),
  };
  const STONES = {
    T03: pickRows([[24, [16, 15, 22]], [36, [26, 33, 28]], [42, [44, 39, 20]], [54, [52, 57, 34]], [66, [62, 63, 46]]].map(([r, ws]) => ['6’ya tam bölünen taşa zıpla', 'Yanlış taş batar.', 'Sayı hem 2’ye hem 3’e bölünüyorsa 6’ya bölünür.', r, ws.map((w) => [w, w % 2 === 0 ? 'IKI' : w % 3 === 0 ? 'UC' : 'HIC', w % 2 === 0 ? `${w} çift ama rakam toplamı 3’e bölünmez.` : w % 3 === 0 ? `${w} 3’e bölünür ama tek sayı.` : `${w} ne 2’ye ne 3’e bölünür.`])])),
    T23: pickRows([[124, [134, 142, 150]], [316, [310, 322, 326]], [528, [522, 534, 510]], [732, [730, 742, 718]], [908, [906, 914, 918]]].map(([r, ws]) => ['4’e tam bölünen taşa zıpla', 'Yanlış taş batar.', 'Son iki rakam 4’e bölünüyorsa sayı 4’e bölünür.', r, ws.map((w) => [w, 'SON', `Son iki rakam ${String(w).slice(-2)}: 4’e bölünmez.`])])),
    T08: pickRows([[450, [454, 459, 405]], [720, [721, 715, 702]], [855, [850, 846, 585 + 1]], [990, [909, 995, 980]], [315, [310, 325, 306]]].map(([r, ws]) => ['9’a ve 5’e bölünen taşa zıpla', 'İki kurala birden uyan taş.', '5: son rakam 0 ya da 5. 9: rakam toplamı 9’un katı.', r, ws.map((w) => [w, 'DOKUZ', w % 5 ? `${w}, 0 ya da 5 ile bitmiyor.` : `${w}: rakam toplamı 9’un katı değil.`])])),
    T24: pickRows([[96, '6’ya', 6, [92, 94, 100]], [104, '8’e', 8, [100, 108, 110]], [105, '7’ye', 7, [100, 110, 115]], [99, '9’a', 9, [100, 97, 101]], [88, '8’e', 8, [86, 90, 92]]].map(([r, say, k, ws]) => [`${say} kalansız bölünen taşa zıpla`, 'Yanlış taş batar.', 'Kalansız: bölünce artan olmaz.', r, ws.map((w) => [w, 'KALAN', `${w} ÷ ${k}: ${w % k} artar.`])])),
  };
  const HUNT = {
    T12: pickRows([[6, 4], [4, 5], [9, 5], [8, 3], [10, 6]].map(([n, d]) => [`${n} litre süt, 1/${d} litrelik bardaklar`, 'Kaç bardak dolar? O sandığı aç.', `1 litreden ${d} bardak çıkar.`, n * d, [[n + d, 'KOVA', `Toplama değil: her litreden ${d} bardak çıkar.`], [n, 'KOVA', 'Bardak sayısı litreden çok olur.'], [d, 'KOVA', `${d} bardak yalnız 1 litreden.`]]])),
    T18: pickRows([[2, 5], [3, 7], [4, 9], [3, 4], [5, 8]].map(([m, k]) => [`${m} m halat, ${k} eş parça`, 'Bir parça kaç metre?', 'Bölünen üste, bölen alta yazılır.', `${m}/${k} m`, [[`${k}/${m} m`, 'KESIR', `Halat ${m} m, parça ${k} tane: ${m} ÷ ${k}.`], [`1/${k} m`, 'BOY', `1/${k} m, 1 metrelik halatta olurdu.`], [`${m} m`, 'BOY', 'Parça halattan kısa olur.']]])),
    T27: pickRows([[60, 3, 4], [80, 3, 5], [45, 2, 5], [90, 2, 3], [70, 3, 7]].map(([n, a, b]) => [`${n} altının ${a}/${b} kadarı`, 'Kaç altın eder? O sandığı aç.', `Önce ${b} eş parçaya böl, sonra ${a} parçasını al.`, (n / b) * a, [[n / b, 'PARCA', `${n / b} yalnız bir parça. ${a} parça isteniyor.`], n - (n / b) * a === n / b ? [n - a, 'PAY', 'Payı çıkarmak olmaz: önce eş parçalara böl.'] : [n - (n / b) * a, 'KALAN', 'O geriye kalan altın.'], [n + a, 'PAY', 'Parça bütünden büyük olamaz.']]])),
    T28: pickRows([[200, 30, 60], [150, 20, 30], [400, 15, 60], [500, 14, 70], [300, 25, 75]].map(([n, p, w]) => [`${n} altının %${p}’i`, 'Kaç altın eder? O sandığı aç.', `%${p}: her 100 altından ${p} tanesi.`, w, [[p, 'YUZDE', `%${p}, ${p} altın demek değil.`], [n - w, 'KALAN', 'O geriye kalan.'], [n - p, 'YUZDE', 'Yüzdeyi çıkarma; yüzdesini bul.']]])),
  };
  const BOSS = {
    T29: pickRows([[36, 48, 12], [24, 40, 8], [45, 60, 15], [28, 42, 14], [32, 56, 8]].map(([a, b, x]) => [`${a} ve ${b}’i birden bölen en büyük sayı`, 'O sayıyı Burpo’ya ver.', 'Bölen: sayıyı kalansız bölen sayı.', x, [[x / 2, 'BUYUK', 'Bu da böler, ama daha büyüğü var.'], [b - x, 'BOLMEZ', 'İki sayıyı birden tam bölmüyor.'], [a * 2, 'KAT', 'Bu bir kat; bölen isteniyor.']]])),
    T30: pickRows([[14, 5, 9], [23, 8, 15], [31, 17, 14], [42, 26, 16], [55, 19, 36]].map(([t, k, x]) => [`? + ${k} = ${t}`, 'Soru işareti kaç? Onu Burpo’ya ver.', 'Toplamdan bilinen sayıyı çıkar.', x, [[t + k, 'TOPLA', `Toplama değil: ${t} − ${k}.`], [x + 2, 'YAKIN', `${x + 2} + ${k}, ${t} etmez.`], [x - 1, 'YAKIN', `${x - 1} + ${k}, ${t} etmez.`]]])),
  };
  // ---- Kasa: seçenek yok, sayı tuşlanır. ----
  const dial = (title, ask, expl, want, wrong) => ({ way: 'dial', items: [], want, title, big: title, ask, expl, head: title, unit: '', wrong, solution: String(want).split('').map(Number) });
  const VAULT = {
    T14: (v) => { const [a, t] = T14[v]; return dial(`${a} + ? = ${t}`, 'Soru işareti kaç? Sayıyı tuşla.', 'Toplamdan bilinen sayıyı çıkar.', t - a, [[t + a, 'DENGE', `Toplama değil: ${t} − ${a}.`]]); },
    T15: (v) => { const [n, k, t] = T15[v]; return dial(`${n} eş kutu ve ${k} top: hepsi ${t} top`, 'Bir kutuda kaç top var? Tuşla.', `Önce ${k} topu çıkar, sonra ${n} kutuya böl.`, (t - k) / n, [[t - k, 'GRUP', `${t - k} bütün kutulardaki toplam; ${n}’e böl.`]]); },
    T25: (v) => { const [a, t] = [[6, 42], [7, 63], [8, 96], [9, 108], [12, 144]][v % 5]; return dial(`${a} × ? = ${t}`, 'Soru işareti kaç? Sayıyı tuşla.', 'Çarpımı bilinen çarpana böl.', t / a, [[t - a, 'CIKAR', `Çarpmanın tersi bölmedir: ${t} ÷ ${a}.`]]); },
    T26: (v) => { const [x, k, t] = [[4, 12, 40], [3, 15, 39], [5, 8, 48], [6, 10, 64], [7, 9, 58]][v % 5]; return dial(`${x} kişi eşit para koydu, ${k} ₺ vardı: ${t} ₺ oldu`, 'Bir kişi kaç ₺ koydu? Tuşla.', `Önce hazır ${k} ₺’yi çıkar, sonra ${x}’e böl.`, (t - k) / x, [[t - k, 'ARTI', `${t - k} ₺ hepsinin koyduğu; ${x}’e böl.`]]); },
  };
  // ---- Sayı Kulesi: uzunluk blokları üst üste, tam yüksekliğe. ----
  const tower = (id, title) => (v) => { const t = TASKS.find((x) => x.id === id), s = t.make(v % t.variants, 1)[0]; return { ...s, way: 'carry', target: 'tower', mode: '', title: title(s), big: title(s), ask: 'Blokları üst üste koy: kulenin boyu tam bu kadar olsun.', expl: 'Önce aynı birime çevir: 1 m = 100 cm, 1 km = 1000 m.' }; };
  const T31 = (v) => { const [each, total] = [[40, 240], [30, 180], [50, 350], [25, 150], [60, 300]][v % 5], k = total / each; return { way: 'carry', target: 'tower', mode: '', items: Array.from({ length: k + 2 }, () => ({ v: each, label: `${each} cm` })), want: total, solution: Array.from({ length: k }, (_, i) => i), unit: 'cm', head: `${String(total / 100).replace('.', ',')} m`, title: `Kule ${String(total / 100).replace('.', ',')} metre olacak`, big: `Kule ${String(total / 100).replace('.', ',')} metre olacak`, ask: `Her blok ${each} cm. Kaç blok gerekirse o kadar koy.`, expl: '1 metre = 100 santimetre.' }; };
  const TOWER = { T31, T01: tower('T01', (s) => `Kule ${s.head.replace(/ m$/, ' metre')} olacak`), T05: (v) => { const o = tower('T05', (s) => `Kulenin boyu ${s.head.split(' − ')[0].replace(/ m$/, ' metre')} olacak`)(v); return { ...o, ask: `${o.head.split(' − ')[1]} parça hazır. Kalan boyu bloklarla tamamla.` }; }, T17: tower('T17', (s) => `Kule ${s.head} olacak`), T19: tower('T19', (s) => `İki yolun toplamı kadar kule yap: ${s.head.replace(' + ', ' ve ')}`) };
  const STOPS = {
    F: { name: 'Futbol', ids: ['T13', 'T11', 'T16', 'T20'], make: SOCCER, rounds: 3 },
    M: { name: 'TNT Duvarı', ids: ['T07', 'T21', 'T10', 'T22'], make: TNT, rounds: 3 },
    S: { name: 'Batan Taşlar', ids: ['T03', 'T23', 'T08', 'T24'], make: STONES, rounds: 3 },
    V: { name: 'Kasa', ids: ['T14', 'T15', 'T25', 'T26'], make: VAULT, rounds: 2 },
    C: { name: 'Sandık Avı', ids: ['T12', 'T18', 'T27', 'T28'], make: HUNT, rounds: 3 },
    N: { name: 'Sayı Kulesi', ids: ['T05', 'T31', 'T17', 'T19'], make: TOWER, rounds: 1 },
    P: { name: 'Big Burpo', ids: ['T29', 'T30'], make: BOSS, rounds: 3 },
  };
  const stop = (key, id, v) => Array.from({ length: STOPS[key].rounds }, (_, r) => STOPS[key].make[id]((v + r) % TASKS.find((t) => t.id === id).variants));
  window.MA_CONTENT = { TASKS, monster, value2, stop, STOPS, MONSTERS: ['T02', 'T09', 'T04'], ERROR_CODES, ISLANDS: ['Güneşli Kuleler', 'Şapır Koyu'], gcd, lcm, rnd, shuffle, mm, cm, value, show, sumLine, diagnose };
})();
