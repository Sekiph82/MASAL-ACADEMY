// G06-01-24 Matematik Adası — görev içeriği (saf veri). Kurallar rules.js'te.
// Ada 1 (Güneşli Kuleler): beş farklı görev. Her görevin tekrarları yalnız sayıları değiştirir.
(() => {
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const lcm = (a, b) => (a / gcd(a, b)) * b;

  // Kalaslar: [santimetre karşılığı, üstünde yazan]. Yazılan birim karışıktır; kurallar santimetreyle hesaplar.
  const P = (s) => s.split('|').map((x) => {
    const [num, unit] = x.split(' ');
    const n = Number(num.replace(',', '.'));
    return [Math.round(unit === 'm' ? n * 100 : unit === 'mm' ? n / 10 : n), x];
  });
  // T01 — boşluk metre, kalaslar santimetre/metre karışık.
  const T01 = [
    { gap: 240, label: '2,4 m', planks: P('1,2 m|60 cm|80 cm|0,4 m|90 cm|70 cm'), solution: [0, 2, 3] },
    { gap: 310, label: '3,1 m', planks: P('1,5 m|0,9 m|70 cm|110 cm|80 cm|40 cm'), solution: [0, 1, 2] },
    { gap: 270, label: '2,7 m', planks: P('110 cm|0,7 m|90 cm|1,3 m|60 cm|0,5 m'), solution: [0, 1, 2] },
    { gap: 320, label: '3,2 m', planks: P('140 cm|0,8 m|1 m|70 cm|0,6 m|50 cm'), solution: [0, 1, 2] },
    { gap: 230, label: '2,3 m', planks: P('0,9 m|80 cm|60 cm|1,1 m|40 cm|70 cm'), solution: [0, 1, 2] },
    { gap: 340, label: '3,4 m', planks: P('1,6 m|110 cm|0,7 m|90 cm|1,2 m|50 cm'), solution: [0, 1, 2] },
    { gap: 260, label: '2,6 m', planks: P('1,2 m|90 cm|0,5 m|70 cm|0,8 m|40 cm'), solution: [0, 1, 2] },
    { gap: 290, label: '2,9 m', planks: P('130 cm|0,9 m|70 cm|1,1 m|0,4 m|60 cm'), solution: [0, 1, 2] },
  ];
  // T05 — yarım köprü: toplam boy ile duran parça farklı birimde; önce eksik bulunur (yeni durum).
  const T05 = [
    { total: '3 m', built: '1350 mm', gap: 165, planks: P('1 m|650 mm|35 cm|0,9 m|400 mm|55 cm'), solution: [0, 1] },
    { total: '4 m', built: '2250 mm', gap: 175, planks: P('1,1 m|650 mm|45 cm|0,8 m|300 mm|70 cm'), solution: [0, 1] },
    { total: '250 cm', built: '0,65 m', gap: 185, planks: P('900 mm|0,6 m|35 cm|1,2 m|500 mm|40 cm'), solution: [0, 1, 2] },
    { total: '3,2 m', built: '1450 mm', gap: 175, planks: P('80 cm|0,7 m|250 mm|1,3 m|600 mm|35 cm'), solution: [0, 1, 2] },
    { total: '2,8 m', built: '950 mm', gap: 185, planks: P('1,2 m|400 mm|25 cm|0,9 m|700 mm|55 cm'), solution: [0, 1, 2] },
  ];
  // T02 — ortak kat: Obur'un karnı iki sepet türüyle de artansız sayılabilmeli, olabildiğince küçük.
  const K = (a, b, sa, sb) => ({ a, b, sa, sb, answer: lcm(a, b) });
  const T02 = [K(6, 8, '6’lık', '8’lik'), K(4, 10, '4’lük', '10’luk'), K(9, 12, '9’luk', '12’lik'), K(8, 12, '8’lik', '12’lik'),
    K(6, 9, '6’lık', '9’luk'), K(10, 15, '10’luk', '15’lik'), K(12, 15, '12’lik', '15’lik'), K(6, 10, '6’lık', '10’luk')];
  // T04 — ortak bölen: iki meyve, aynı sepetler, artan yok; en çok kaç sepet, sonra bir sepette kaç meyve.
  const G = (a, b) => ({ a, b, answer: gcd(a, b), each: a / gcd(a, b) + b / gcd(a, b) });
  const T04 = [G(24, 36), G(18, 30), G(32, 48), G(40, 56), G(27, 45), G(42, 56), G(36, 60), G(45, 75)];

  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const shuffle = (r, a) => { const x = a.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  // T03 — 6 ile bölünebilme: her sırada dört taş; biri 6'ya bölünür, ötekiler çift ama 3'e değil, 3'e ama tek, hiçbiri.
  function stonesItem(seed) {
    const r = rnd(seed), pick = (ok) => { let n; do n = 102 + Math.floor(r() * 880); while (!ok(n)); return n; };
    const rows = [0, 1].map(() => shuffle(r, [pick((n) => n % 6 === 0), pick((n) => n % 2 === 0 && n % 3 !== 0), pick((n) => n % 2 === 1 && n % 3 === 0), pick((n) => n % 2 === 1 && n % 3 !== 0)]));
    return { rows };
  }

  const ISLAND = 'Güneşli Kuleler';
  const TEXT = {
    T01: { title: 'Metre köprüsü', why: 'E_KISA' },
    hintBridge: 'Önce hepsini aynı birime çevir: 1 m = 100 cm. Sonra topla.',
    hintBridge5: 'Üç uzunluğu da santimetre yap: 1 m = 100 cm, 10 mm = 1 cm. Toplam boydan duranı çıkar.',
    hintKat: 'İki sayının katlarını küçükten büyüğe yaz. İki listede de görünen ilk sayıyı ara.',
    hintStones: '6 ile bölünen sayı hem 2 ile hem 3 ile bölünür: son rakamı çift, rakamları toplamı 3’ün katı.',
    hintBol: 'Her iki sayıyı da artansız bölen sayıları yaz. En büyüğü sepet sayısıdır.',
    hintEach: 'Elmaları sepet sayısına böl, armutları da böl. İkisini topla.',
  };
  window.MA_CONTENT = { ISLAND, TEXT, T01, T02, T04, T05, stonesItem, gcd, lcm, rnd, shuffle };
})();
