// Baş Editör — uçan şeritlerin ölçüsü, uçuşu ve kesiği (DOM yok, saf ve belirlenimci). Kesme işleri.
// Harflerin eni burada belli: görünüm de kesik hesabı da aynı ölçüyü kullanır.
(() => {
  const W = 1000, H = 690, HEIGHT = 80, PAD = 30, FINGER = 30;
  // İki sütun; bir sütunda aynı anda tek şerit vardır (uçuş ≤ 2 × atış aralığı) ve şerit sütununun dışına taşmaz:
  // yazılar hiç üst üste binmez, bir savurma nişan alınmayan şeridi kesmez.
  const UP = 1.9, HANG = 1.9, DOWN = 1.4, STAGGER = 2.6;
  const APEX = [130, 330, 225], COL = W / 2, MAXW = COL - 6;
  // Yazı tipinin (Atkinson) gerçek harf enleri, binde yüz: harfler doğal dizilir, kesik hesabı ekranla birebir tutar.
  const FONT = 43, SPACE = 17;
  const EM = {"a":54,"b":59,"c":50,"ç":50,"d":59,"e":56,"f":35,"g":58,"ğ":58,"h":56,"ı":28,"i":28,"j":26,"k":54,"l":30,"m":87,"n":56,"o":57,"ö":57,"p":59,"r":37,"s":50,"ş":50,"t":36,"u":56,"ü":56,"v":51,"y":50,"z":49,"A":66,"B":63,"C":65,"Ç":65,"D":68,"E":59,"F":56,"G":71,"Ğ":71,"H":70,"I":42,"İ":42,"J":55,"K":65,"L":55,"M":85,"N":71,"O":74,"Ö":74,"P":62,"R":64,"S":60,"Ş":60,"T":59,"U":69,"Ü":69,"V":63,"Y":63,"Z":62,".":25,",":25,"'":20,"’":26,"?":53,"!":30};
  const widthOf = (c) => (c === ' ' ? SPACE : ((EM[c] || 56) * FONT) / 100);
  const cells = (text) => Array.from(text).map(widthOf);
  const width = (text) => cells(text).reduce((a, b) => a + b, PAD * 2);
  const LETTER = /[\p{L}]/u;
  /** Kelime içindeki kesilebilir yerler: k = “k. harften sonra”. */
  const gaps = (text) => { const c = Array.from(text); return c.map((_, k) => k).filter((k) => k && LETTER.test(c[k - 1]) && LETTER.test(c[k])); };
  /** Şeridin ortasına göre k yerinin yatay uzaklığı. */
  const gapX = (text, k) => cells(text).slice(0, k).reduce((a, b) => a + b, PAD) - width(text) / 2;
  const period = (count) => Math.max(count, 2) * STAGGER;
  /** slot numaralı şeridin t anındaki yeri. Yukarı ve aşağı parabol (yerçekimi), tepede kısa duruş. */
  function pose(slot, count, t, text) {
    const P = period(count), local = t - slot * STAGGER, cycle = Math.floor(local / P), s = local - cycle * P;
    const up = s < UP, hang = !up && s < UP + HANG, fall = !up && !hang && s < UP + HANG + DOWN;
    if (local < 0 || !(up || hang || fall)) return { live: false, cycle: local < 0 ? -1 : cycle };
    // Sıradaki atış öbür yandan ve başka yükseklikten: şeritler tepede üst üste binmez.
    const nth = cycle * count + slot, apex = APEX[nth % APEX.length], start = H + HEIGHT;
    const u = up ? 1 - s / UP : fall ? (s - UP - HANG) / DOWN : 0;
    const y = apex + (start - apex) * u * u + (hang ? Math.sin(((s - UP) / HANG) * Math.PI) * -6 : 0);
    const half = width(text) / 2 + 5, col = nth % 2, drift = (s / (UP + HANG + DOWN) - 0.5) * (nth % 2 ? -46 : 46);
    const x = col * COL + Math.min(COL - half, Math.max(half, COL / 2 + drift));
    const angle = (nth % 2 ? -1 : 1) * (up ? u : fall ? -u : 0) * 0.13;
    return { live: true, cycle, x, y, angle };
  }
  /** a→b parmak parçası şeridin orta çizgisini geçtiyse, geçtiği yerin ortaya uzaklığı; geçmediyse null. */
  function crossing(p, text, a, b) {
    const c = Math.cos(-p.angle), s = Math.sin(-p.angle);
    const local = (q) => ({ x: (q.x - p.x) * c - (q.y - p.y) * s, y: (q.x - p.x) * s + (q.y - p.y) * c });
    const m = local(a), n = local(b);
    if ((m.y < 0) === (n.y < 0)) return null;
    const x = m.x + (n.x - m.x) * (m.y / (m.y - n.y));
    return Math.abs(x) <= width(text) / 2 ? x : null;
  }
  /** Kesiğin düştüğü yer: doğru yer bir parmak enindeyse o; değilse en yakın harf arası. */
  function snap(text, x, want) {
    if (want && Math.abs(x - gapX(text, want)) <= FINGER) return want;
    return gaps(text).reduce((best, k) => (Math.abs(gapX(text, k) - x) < Math.abs(gapX(text, best) - x) ? k : best));
  }
  window.KESME = { W, H, MAXW, FONT, HEIGHT, PAD, FINGER, UP, HANG, DOWN, STAGGER, cells, width, gaps, gapX, period, pose, crossing, snap };
})();
